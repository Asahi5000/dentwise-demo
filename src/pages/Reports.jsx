import { useMemo, useState } from 'react'
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import {
  BarChart3, CalendarDays, FileSpreadsheet, Filter, Printer,
  RefreshCw, ShieldCheck, TrendingUp, Users,
} from 'lucide-react'
import { differenceInCalendarDays } from 'date-fns'
import { toast } from 'sonner'
import { developmentData } from '../data/developmentData'
import { calculateReports, dateRangeLabel, isValidDateRange, localDateKey, presetDateRange, reportPresets } from '../utils/reportsAnalytics'
import { downloadReportsWorkbook, printReport } from '../utils/reportExport'

const roles = ['Admin', 'Receptionist', 'Dentist', 'Dental Assistant']
const sectionMap = {
  Admin: ['Overview', 'Financial', 'Appointments', 'Patients', 'Dentists', 'Inventory'],
  Receptionist: ['Overview', 'Appointments', 'Patients'],
  Dentist: ['Overview', 'Appointments', 'My Performance'],
  'Dental Assistant': ['Overview', 'Appointments', 'Inventory'],
}
const chartColors = ['#3976df', '#14b8a6', '#f59e0b', '#8b5cf6', '#f43f5e', '#0ea5e9', '#84cc16']
const currency = (cents) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(Number(cents || 0) / 100)
const number = (value, digits = 0) => new Intl.NumberFormat('en-PH', { maximumFractionDigits: digits }).format(Number(value || 0))

function readReportData(data) {
  try {
    return { data: data.getReportsData(), error: '' }
  } catch (error) {
    return { data: null, error: error.message }
  }
}

function StatCard({ label, value, detail, icon: Icon, tone = 'blue' }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-600',
    teal: 'bg-teal-50 text-teal-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
    violet: 'bg-violet-50 text-violet-600',
  }
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900">{value}</p>
          {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
        </div>
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tones[tone]}`}><Icon size={19} /></span>
      </div>
    </article>
  )
}

function Panel({ title, description, children, className = '' }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
      <div className="mb-4">
        <h2 className="font-semibold text-slate-900">{title}</h2>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {children}
    </section>
  )
}

function ChartFrame({ children, height = 280 }) {
  return <div style={{ height }} className="w-full">{children}</div>
}

function ChartTooltip({ active, payload, label, valueFormatter = (value) => number(value) }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-semibold text-slate-700">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} style={{ color: entry.color || entry.fill }} className="py-0.5">
          {entry.name}: {valueFormatter(entry.value)}
        </p>
      ))}
    </div>
  )
}

function ReportTable({ title, description, columns, rows }) {
  const [sort, setSort] = useState({ key: columns[0]?.key || '', direction: 'asc' })
  const [page, setPage] = useState(1)
  const pageSize = 8
  const sortedRows = useMemo(() => [...rows].sort((a, b) => {
    const left = a[sort.key] ?? ''
    const right = b[sort.key] ?? ''
    const comparison = typeof left === 'number' && typeof right === 'number'
      ? left - right
      : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' })
    return sort.direction === 'asc' ? comparison : -comparison
  }), [rows, sort])
  const pageCount = Math.max(1, Math.ceil(sortedRows.length / pageSize))
  const visiblePage = Math.min(page, pageCount)
  const visibleRows = sortedRows.slice((visiblePage - 1) * pageSize, visiblePage * pageSize)

  function changeSort(key) {
    setPage(1)
    setSort((current) => ({ key, direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc' }))
  }

  return (
    <Panel title={title} description={description} className="overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>{columns.map((column) => (
              <th key={column.key} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">
                <button type="button" onClick={() => changeSort(column.key)} className="inline-flex items-center gap-1 hover:text-slate-900">
                  {column.label}<span aria-hidden="true">{sort.key === column.key ? (sort.direction === 'asc' ? '↑' : '↓') : '↕'}</span>
                </button>
              </th>
            ))}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visibleRows.map((row, index) => (
              <tr key={`${row[columns[0]?.key] || 'row'}-${index}`} className="hover:bg-slate-50/70">
                {columns.map((column) => <td key={column.key} className="max-w-[280px] whitespace-nowrap px-4 py-3 text-slate-600">{row[column.key] ?? '—'}</td>)}
              </tr>
            ))}
            {!visibleRows.length && <tr><td colSpan={columns.length || 1} className="px-4 py-12 text-center text-sm text-slate-400">No report data matches this period and filter.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
        <span>{rows.length ? `${(visiblePage - 1) * pageSize + 1}–${Math.min(visiblePage * pageSize, rows.length)} of ${rows.length} records` : '0 records'}</span>
        <div className="flex items-center gap-2">
          <button type="button" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
          <span>Page {visiblePage} of {pageCount}</span>
          <button type="button" disabled={visiblePage >= pageCount} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium disabled:cursor-not-allowed disabled:opacity-40">Next</button>
        </div>
      </div>
    </Panel>
  )
}

function buildSelectedReport(section, report, analytics, data) {
  const { financial, appointments, patients, dentists, inventory } = analytics
  const services = data.services || []
  const dentistName = (id) => data.dentists.find((dentist) => dentist.id === id)?.name || 'Unassigned'
  const itemName = (id) => inventory.items.find((item) => item.id === id)?.name || 'Unknown item'
  const supplierName = (id) => inventory.suppliers.find((supplier) => supplier.id === id)?.name || 'Unassigned'

  if (section === 'Financial') {
    if (report === 'Payment methods') return {
      title: report,
      columns: [{ key: 'method', label: 'Payment method' }, { key: 'transactions', label: 'Transactions' }, { key: 'amount', label: 'Gross amount' }],
      rows: financial.methodBreakdown.map((row) => ({ method: row.method, transactions: financial.payments.filter((payment) => payment.method === row.method && ['Completed', 'Refunded'].includes(payment.status)).length, amount: currency(row.amountCents) })),
    }
    if (report === 'Payment statuses') return {
      title: report,
      columns: [{ key: 'status', label: 'Status' }, { key: 'count', label: 'Transactions' }],
      rows: financial.statusCounts,
    }
    if (report === 'Outstanding invoices') return {
      title: report,
      columns: [{ key: 'invoice', label: 'Invoice ID' }, { key: 'patient', label: 'Patient ID' }, { key: 'date', label: 'Created' }, { key: 'total', label: 'Invoice total' }, { key: 'balance', label: 'Outstanding' }],
      rows: financial.outstandingInvoices.map((invoice) => ({ invoice: invoice.referenceNumber || invoice.id, patient: invoice.patientId, date: String(invoice.createdAt || invoice.date || '').slice(0, 10), total: currency(invoice.totalCents), balance: currency(invoice.balanceCents) })),
    }
    if (report === 'Refund history') return {
      title: report,
      columns: [{ key: 'reference', label: 'Refund reference' }, { key: 'payment', label: 'Payment ID' }, { key: 'date', label: 'Date' }, { key: 'status', label: 'Status' }, { key: 'amount', label: 'Amount' }],
      rows: financial.refunds.map((refund) => ({ reference: refund.referenceNumber || refund.id, payment: refund.paymentId, date: refund.date, status: refund.status, amount: currency(refund.amountCents) })),
    }
    if (report === 'Patient payment summaries') return {
      title: report,
      columns: [{ key: 'patient', label: 'Patient ID' }, { key: 'transactions', label: 'Transactions' }, { key: 'gross', label: 'Gross collected' }, { key: 'refunds', label: 'Refunded' }, { key: 'net', label: 'Net collected' }],
      rows: financial.patientSummaries.map((summary) => ({ patient: summary.patientId, transactions: summary.transactionCount, gross: currency(summary.grossCents), refunds: currency(summary.refundCents), net: currency(summary.netCents) })),
    }
    if (report === 'Payment transactions') return {
      title: report,
      columns: [{ key: 'payment', label: 'Payment ID' }, { key: 'patient', label: 'Patient ID' }, { key: 'date', label: 'Date' }, { key: 'method', label: 'Method' }, { key: 'status', label: 'Status' }, { key: 'amount', label: 'Amount' }],
      rows: financial.payments.map((payment) => ({ payment: payment.id, patient: payment.patientId, date: payment.date, method: payment.method, status: payment.status, amount: currency(payment.amountCents) })),
    }
    return {
      title: 'Revenue & collections trend',
      columns: [{ key: 'date', label: 'Period' }, { key: 'revenue', label: 'Gross revenue' }, { key: 'collections', label: 'Net collections' }],
      rows: financial.trend.map((row) => ({ date: row.date, revenue: currency(row.revenueCents), collections: currency(row.collectionsCents) })),
    }
  }

  if (section === 'Appointments') {
    if (report === 'Status breakdown') return { title: report, columns: [{ key: 'status', label: 'Appointment status' }, { key: 'count', label: 'Appointments' }], rows: appointments.statusCounts }
    if (report === 'Dentist performance') return {
      title: report,
      columns: [{ key: 'dentist', label: 'Dentist' }, { key: 'appointments', label: 'Appointments' }, { key: 'completed', label: 'Completed' }, { key: 'cancelled', label: 'Cancelled' }, { key: 'noShows', label: 'No shows' }],
      rows: appointments.byDentist,
    }
    if (report === 'Service popularity') return { title: report, columns: [{ key: 'service', label: 'Service' }, { key: 'count', label: 'Appointments' }], rows: appointments.byService }
    if (report === 'Reschedule activity') return {
      title: report,
      columns: [{ key: 'appointment', label: 'Appointment ID' }, { key: 'date', label: 'Rescheduled on' }, { key: 'time', label: 'Current time' }, { key: 'dentist', label: 'Dentist' }, { key: 'status', label: 'Status' }],
      rows: appointments.rescheduleRows
        .map((appointment) => ({ appointment: appointment.id, date: appointment.rescheduledAt, time: appointment.startTime || '—', dentist: dentistName(appointment.dentistId), status: appointment.status })),
    }
    return {
      title: 'Appointment log',
      columns: [{ key: 'appointment', label: 'Appointment ID' }, { key: 'date', label: 'Date' }, { key: 'time', label: 'Time' }, { key: 'dentist', label: 'Dentist' }, { key: 'services', label: 'Services' }, { key: 'status', label: 'Status' }],
      rows: appointments.rows.map((appointment) => ({
        appointment: appointment.id,
        date: appointment.date,
        time: appointment.startTime || '—',
        dentist: dentistName(appointment.dentistId),
        services: (appointment.serviceIds || []).map((id) => services.find((service) => service.id === id)?.name || 'Other').join(', ') || '—',
        status: appointment.status,
      })),
    }
  }

  if (section === 'Patients') {
    if (report === 'Demographics') return { title: report, columns: [{ key: 'gender', label: 'Gender' }, { key: 'count', label: 'Registered patients' }], rows: patients.genderCounts }
    if (report === 'Visit frequency') return {
      title: report,
      columns: [{ key: 'patient', label: 'Anonymous patient' }, { key: 'visits', label: 'Visits in period' }],
      rows: patients.frequent.map((row) => ({ patient: row.patient, visits: row.visitCount })),
    }
    if (report === 'Upcoming appointments') return {
      title: report,
      columns: [{ key: 'appointment', label: 'Appointment ID' }, { key: 'date', label: 'Date' }, { key: 'time', label: 'Time' }, { key: 'dentist', label: 'Dentist' }, { key: 'status', label: 'Status' }],
      rows: analytics.appointments.rows.filter((appointment) => appointment.date >= localDateKey(new Date()) && !['Completed', 'Cancelled', 'No Show'].includes(appointment.status))
        .map((appointment) => ({ appointment: appointment.id, date: appointment.date, time: appointment.startTime || '—', dentist: dentistName(appointment.dentistId), status: appointment.status })),
    }
    return {
      title: 'Patient registrations',
      columns: [{ key: 'date', label: 'Registration period' }, { key: 'registrations', label: 'New registrations' }],
      rows: patients.registrationsByDate.map((row) => ({ date: row.date, registrations: row.count })),
    }
  }

  if (section === 'Dentists' || section === 'My Performance') return {
    title: 'Dentist performance',
    columns: [
      { key: 'dentist', label: 'Dentist' }, { key: 'status', label: 'Status' },
      { key: 'appointments', label: 'Appointments' }, { key: 'completedAppointments', label: 'Completed appts.' },
      { key: 'treatmentPlans', label: 'Treatment plans' }, { key: 'completedProcedures', label: 'Completed procedures' },
      { key: 'treatmentValue', label: 'Planned treatment value' },
    ],
    rows: dentists.map((dentist) => ({
      dentist: dentist.dentist, status: dentist.status, appointments: dentist.appointments,
      completedAppointments: dentist.completedAppointments, treatmentPlans: dentist.treatmentPlans,
      completedProcedures: dentist.completedProcedures, treatmentValue: currency(dentist.treatmentValueCents),
    })),
  }

  if (section === 'Inventory') {
    if (report === 'Low stock') return { title: report, columns: [{ key: 'sku', label: 'SKU' }, { key: 'item', label: 'Item' }, { key: 'available', label: 'Available' }, { key: 'minimum', label: 'Minimum stock' }, { key: 'unit', label: 'Unit' }], rows: inventory.lowStock.map((item) => ({ sku: item.sku, item: item.name, available: item.availableQuantity, minimum: item.minimumStock, unit: item.unit })) }
    if (report === 'Out of stock') return { title: report, columns: [{ key: 'sku', label: 'SKU' }, { key: 'item', label: 'Item' }, { key: 'minimum', label: 'Minimum stock' }, { key: 'unit', label: 'Unit' }], rows: inventory.outOfStock.map((item) => ({ sku: item.sku, item: item.name, minimum: item.minimumStock, unit: item.unit })) }
    if (report === 'Expiration risk') {
      const today = localDateKey(new Date())
      const rows = inventory.batches.filter((batch) => batch.quantity > 0 && batch.expirationDate && (batch.expirationDate < today || inventory.expiring.some((expiring) => expiring.id === batch.id)))
      return { title: report, columns: [{ key: 'item', label: 'Item' }, { key: 'lot', label: 'Lot number' }, { key: 'quantity', label: 'Quantity' }, { key: 'expiration', label: 'Expiration date' }, { key: 'status', label: 'Warning' }], rows: rows.map((batch) => ({ item: itemName(batch.itemId), lot: batch.lotNumber, quantity: batch.quantity, expiration: batch.expirationDate, status: batch.expirationDate < today ? 'Expired' : `${differenceInCalendarDays(new Date(`${batch.expirationDate}T12:00:00`), new Date())} days` })) }
    }
    if (report === 'Stock movements' || report === 'Stock usage' || report === 'Receiving history' || report === 'Adjustments' || report === 'Damaged / expired' || report === 'Supplier transactions') {
      const matching = inventory.movements.filter((movement) => {
        if (report === 'Stock usage') return movement.type === 'Usage'
        if (report === 'Receiving history') return ['Received', 'Return'].includes(movement.type)
        if (report === 'Adjustments') return movement.type === 'Adjustment'
        if (report === 'Damaged / expired') return ['Damaged', 'Expired'].includes(movement.type)
        if (report === 'Supplier transactions') return Boolean(movement.supplierId)
        return true
      })
      return {
        title: report,
        columns: [{ key: 'date', label: 'Date' }, { key: 'item', label: 'Item' }, { key: 'type', label: 'Transaction' }, { key: 'quantity', label: 'Quantity' }, { key: 'staff', label: 'Responsible staff' }, { key: 'supplier', label: 'Supplier' }, { key: 'reason', label: 'Reason / notes' }],
        rows: matching.map((movement) => ({
          date: movement.date, item: itemName(movement.itemId), type: movement.type,
          quantity: movement.quantity, staff: movement.staffMember || '—',
          supplier: movement.supplierId ? supplierName(movement.supplierId) : '—',
          reason: movement.reason || movement.notes || '—',
        })),
      }
    }
    return {
      title: 'Current stock',
      columns: [{ key: 'sku', label: 'SKU' }, { key: 'item', label: 'Item' }, { key: 'category', label: 'Category' }, { key: 'stock', label: 'On hand' }, { key: 'available', label: 'Available' }, { key: 'minimum', label: 'Minimum' }, { key: 'batches', label: 'Batches' }, { key: 'valuation', label: 'Stock value' }],
      rows: inventory.items.map((item) => ({
        sku: item.sku, item: item.name, category: item.category, stock: item.stockQuantity,
        available: item.availableQuantity, minimum: item.minimumStock, batches: item.batchCount,
        valuation: currency(Math.round(Number(item.purchaseCost || 0) * 100 * item.stockQuantity)),
      })),
    }
  }

  return {
    title: 'Report overview',
    columns: [{ key: 'metric', label: 'Metric' }, { key: 'value', label: 'Value' }],
    rows: [
      { metric: 'Reporting period', value: 'See selected date range above' },
      { metric: 'Appointments', value: appointments.total },
      { metric: 'Completed appointments', value: appointments.completed },
      { metric: 'New patient registrations', value: patients.newRegistrations },
    ],
  }
}

export default function Reports() {
  const data = useMemo(() => developmentData(), [])
  const [role, setRole] = useState(() => data.getReportsRole())
  const [pageData, setPageData] = useState(() => readReportData(data))
  const [section, setSection] = useState('Overview')
  const [report, setReport] = useState('')
  const [rangePreset, setRangePreset] = useState('This Month')
  const [range, setRange] = useState(() => presetDateRange('This Month'))
  const [draftRange, setDraftRange] = useState(() => presetDateRange('This Month'))
  const [rangeError, setRangeError] = useState('')
  const [search, setSearch] = useState('')
  const [appointmentFilters, setAppointmentFilters] = useState({ status: 'All', dentistId: 'All', serviceId: 'All' })
  const [trendFrequency, setTrendFrequency] = useState('Daily')

  const safeRole = roles.includes(role) ? role : 'Admin'
  const sections = sectionMap[safeRole] || sectionMap.Admin
  const analytics = useMemo(() => pageData.data ? calculateReports(
    pageData.data,
    range,
    section === 'Appointments' ? appointmentFilters : undefined,
    trendFrequency,
  ) : null, [pageData.data, range, section, appointmentFilters, trendFrequency])
  const selectedReport = report || (section === 'Financial' ? 'Revenue & collections trend' : section === 'Appointments' ? 'Appointment log' : section === 'Patients' ? 'Patient registrations' : section === 'Inventory' ? 'Current stock' : '')
  const reportView = analytics && pageData.data ? buildSelectedReport(section, selectedReport, analytics, pageData.data) : null
  const filteredRows = reportView?.rows.filter((row) => !search || Object.values(row).some((value) => String(value ?? '').toLowerCase().includes(search.toLowerCase()))) || []

  function refresh() {
    setPageData(readReportData(data))
  }

  function changeRole(nextRole) {
    try {
      data.setReportsRole(nextRole)
      setRole(nextRole)
      setSection('Overview')
      setReport('')
      setSearch('')
      setPageData(readReportData(data))
    } catch (roleError) {
      toast.error(roleError.message)
    }
  }

  function chooseSection(nextSection) {
    setSection(nextSection)
    setReport('')
    setSearch('')
    setAppointmentFilters({ status: 'All', dentistId: 'All', serviceId: 'All' })
  }

  function changePreset(nextPreset) {
    setRangePreset(nextPreset)
    setRangeError('')
    if (nextPreset !== 'Custom Date Range') {
      const nextRange = presetDateRange(nextPreset)
      setRange(nextRange)
      setDraftRange(nextRange)
    }
  }

  function applyCustomRange(event) {
    event.preventDefault()
    if (!isValidDateRange(draftRange.start, draftRange.end)) {
      setRangeError('Choose valid start and end dates; the start date must not be later than the end date.')
      return
    }
    setRange(draftRange)
    setRangeError('')
  }

  function clearFilters() {
    const nextRange = presetDateRange('This Month')
    setRangePreset('This Month')
    setRange(nextRange)
    setDraftRange(nextRange)
    setAppointmentFilters({ status: 'All', dentistId: 'All', serviceId: 'All' })
    setSearch('')
    setRangeError('')
  }

  function changeDentistIdentity(dentistId) {
    try {
      data.setReportsDentistId(dentistId)
      refresh()
    } catch (identityError) {
      toast.error(identityError.message)
    }
  }

  function exportWorkbook() {
    try {
      downloadReportsWorkbook({ title: reportView.title, range, rows: filteredRows })
      toast.success(`${reportView.title} exported to Excel`)
    } catch (exportError) {
      toast.error(exportError.message)
    }
  }

  function exportPdf() {
    try {
      printReport({ title: reportView.title, range, rows: filteredRows })
    } catch (exportError) {
      toast.error(exportError.message)
    }
  }

  if (!pageData.data) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-8">
        <h1 className="text-xl font-bold text-slate-900">Reports are unavailable</h1>
        <p className="mt-2 text-sm text-rose-700">{pageData.error || 'The selected demo role cannot access reports.'}</p>
        <p className="mt-3 text-xs text-slate-500">Choose an authorized role in the Reports module to continue.</p>
        <button type="button" onClick={() => changeRole('Admin')} className="mt-4 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700">Switch to Admin demo role</button>
      </div>
    )
  }

  const isFinancialRole = safeRole === 'Admin'
  const reportOptions = section === 'Financial'
    ? ['Revenue & collections trend', 'Payment methods', 'Payment statuses', 'Outstanding invoices', 'Refund history', 'Patient payment summaries', 'Payment transactions']
    : section === 'Appointments'
      ? ['Appointment log', 'Status breakdown', 'Dentist performance', 'Service popularity', 'Reschedule activity']
      : section === 'Patients'
        ? ['Patient registrations', 'Demographics', 'Visit frequency', 'Upcoming appointments']
        : section === 'Inventory'
          ? ['Current stock', 'Low stock', 'Out of stock', 'Expiration risk', 'Stock movements', 'Stock usage', 'Receiving history', 'Adjustments', 'Damaged / expired', 'Supplier transactions']
          : []

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-700"><BarChart3 size={17} /> Clinic insights</div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Reports &amp; Analytics</h1>
          <p className="mt-1 text-sm text-slate-500">Operational, financial, patient, and inventory reports from clinic records.</p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          {safeRole === 'Admin' && pageData.data.dentists?.length > 0 && (
            <label className="min-w-44 text-xs font-medium text-slate-500">
              Demo dentist identity
              <select value={data.getReportsDentistId()} onChange={(event) => changeDentistIdentity(event.target.value)} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700">
                {pageData.data.dentists.map((dentist) => <option key={dentist.id} value={dentist.id}>{dentist.name}</option>)}
              </select>
            </label>
          )}
          <label className="min-w-40 text-xs font-medium text-slate-500">
            Local demo role
            <select value={safeRole} onChange={(event) => changeRole(event.target.value)} className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700">
              {roles.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
            </select>
          </label>
        </div>
      </header>

      <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-sm text-blue-900">
        <div className="flex gap-3"><ShieldCheck size={18} className="mt-0.5 shrink-0" /><p><strong>Development role simulation:</strong> report data is scoped in the local data layer for demonstration. This is not production security; deployed access control must be enforced by an authenticated server.</p></div>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-xs font-medium text-slate-500">
              Reporting period
              <select value={rangePreset} onChange={(event) => changePreset(event.target.value)} className="mt-1 h-10 min-w-44 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700">
                {reportPresets.map((preset) => <option key={preset} value={preset}>{preset}</option>)}
              </select>
            </label>
            {rangePreset === 'Custom Date Range' && (
              <form onSubmit={applyCustomRange} className="flex flex-wrap items-end gap-2">
                <label className="text-xs font-medium text-slate-500">Start date<input type="date" value={draftRange.start} onChange={(event) => setDraftRange((current) => ({ ...current, start: event.target.value }))} className="mt-1 h-10 rounded-xl border border-slate-200 px-3 text-sm text-slate-700" /></label>
                <label className="text-xs font-medium text-slate-500">End date<input type="date" value={draftRange.end} onChange={(event) => setDraftRange((current) => ({ ...current, end: event.target.value }))} className="mt-1 h-10 rounded-xl border border-slate-200 px-3 text-sm text-slate-700" /></label>
                <button type="submit" className="h-10 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-700">Apply</button>
              </form>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs text-slate-500">{dateRangeLabel(range)}</span>
            <button type="button" onClick={clearFilters} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50"><RefreshCw size={15} /> Clear filters</button>
            <button type="button" onClick={refresh} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-600 hover:bg-slate-50"><RefreshCw size={15} /> Refresh</button>
          </div>
        </div>
        {rangeError && <p role="alert" className="mt-2 text-sm text-rose-600">{rangeError}</p>}
      </section>

      <nav aria-label="Report categories" className="flex gap-2 overflow-x-auto pb-1">
        {sections.map((entry) => (
          <button key={entry} type="button" onClick={() => chooseSection(entry)} className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${section === entry ? 'bg-[#10233b] text-white shadow-sm' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>{entry}</button>
        ))}
      </nav>

      {section === 'Overview' && analytics && (
        <Overview analytics={analytics} role={safeRole} data={pageData.data} range={range} />
      )}
      {section === 'Financial' && analytics && isFinancialRole && (
        <FinancialReports analytics={analytics} frequency={trendFrequency} onFrequencyChange={setTrendFrequency} />
      )}
      {section === 'Appointments' && analytics && (
        <AppointmentReports
          analytics={analytics}
          data={pageData.data}
          filters={appointmentFilters}
        />
      )}
      {section === 'Patients' && analytics && (
        <PatientReports analytics={analytics} />
      )}
      {(section === 'Dentists' || section === 'My Performance') && analytics && (
        <DentistReports analytics={analytics} role={safeRole} dentistId={pageData.data.dentistId} />
      )}
      {section === 'Inventory' && analytics && (
        <InventoryReports analytics={analytics} />
      )}

      {reportOptions.length > 0 && reportView && (
        <section className="space-y-3">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-xs font-medium text-slate-500">
                Report
                <select value={selectedReport} onChange={(event) => { setReport(event.target.value); setSearch('') }} className="mt-1 h-10 min-w-52 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700">
                  {reportOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </label>
              {section === 'Appointments' && (
                <div className="flex flex-wrap items-end gap-2">
                  <label className="text-xs font-medium text-slate-500">Status<select value={appointmentFilters.status} onChange={(event) => setAppointmentFilters((current) => ({ ...current, status: event.target.value }))} className="mt-1 h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700"><option>All</option>{['Pending', 'Confirmed', 'Checked In', 'In Progress', 'Completed', 'Cancelled', 'No Show'].map((status) => <option key={status}>{status}</option>)}</select></label>
                  {(safeRole === 'Admin' || safeRole === 'Receptionist') && (
                    <label className="text-xs font-medium text-slate-500">Dentist<select value={appointmentFilters.dentistId} onChange={(event) => setAppointmentFilters((current) => ({ ...current, dentistId: event.target.value }))} className="mt-1 h-10 max-w-48 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700"><option value="All">All dentists</option>{pageData.data.dentists.map((dentist) => <option key={dentist.id} value={dentist.id}>{dentist.name}</option>)}</select></label>
                  )}
                  <label className="text-xs font-medium text-slate-500">Service<select value={appointmentFilters.serviceId} onChange={(event) => setAppointmentFilters((current) => ({ ...current, serviceId: event.target.value }))} className="mt-1 h-10 max-w-48 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700"><option value="All">All services</option>{pageData.data.services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}</select></label>
                </div>
              )}
              <label className="text-xs font-medium text-slate-500">
                Search report
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search rows..." className="mt-1 h-10 w-48 rounded-xl border border-slate-200 px-3 text-sm text-slate-700" />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={exportWorkbook} className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-700 px-3 text-sm font-semibold text-white hover:bg-emerald-800"><FileSpreadsheet size={16} /> Export Excel</button>
              <button type="button" onClick={exportPdf} className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Printer size={16} /> Print / PDF</button>
            </div>
          </div>
          <ReportTable title={reportView.title} description={`Filtered to ${dateRangeLabel(range)}. Select a column heading to sort.`} columns={reportView.columns} rows={filteredRows} />
        </section>
      )}

      <p className="text-xs text-slate-400">Reports use fictional local demo data. Values are derived from saved clinic records and are not a substitute for accounting or clinical review.</p>
    </div>
  )
}

function Overview({ analytics, role, data, range }) {
  const { appointments, patients, financial, inventory } = analytics
  const cards = role === 'Admin'
    ? [
      ['Net collections', currency(financial.collectionsCents), `${number(financial.completedPayments)} completed transactions`, TrendingUp, 'blue'],
      ['Outstanding balances', currency(financial.outstandingCents), 'Invoices created in selected period', FileSpreadsheet, 'amber'],
      ['Appointments', number(appointments.total), `${number(appointments.completed)} completed in period`, CalendarDays, 'teal'],
      ['New patients', number(patients.newRegistrations), `${number(patients.totalRegistered)} registered total`, Users, 'violet'],
      ['Low stock items', number(inventory.lowStock.length), `${number(inventory.expiring.length)} batches expiring within 60 days`, Filter, 'rose'],
    ]
    : role === 'Receptionist'
      ? [
        ['Appointments', number(appointments.total), 'Selected period', CalendarDays, 'blue'],
        ['Completed', number(appointments.completed), 'Completed appointments', TrendingUp, 'teal'],
        ['No shows', number(appointments.noShows), `${number(appointments.cancelled)} cancelled`, Filter, 'amber'],
        ['New registrations', number(patients.newRegistrations), `${number(patients.totalRegistered)} patients registered`, Users, 'violet'],
      ]
      : role === 'Dentist'
        ? [
          ['My appointments', number(appointments.total), 'Selected period', CalendarDays, 'blue'],
          ['Completed', number(appointments.completed), 'Completed appointments', TrendingUp, 'teal'],
          ['My patients seen', number(patients.activePatients), `${number(patients.returningPatients)} returning in period`, Users, 'violet'],
          ['My treatment plans', number((data.treatmentPlans || []).filter((plan) => plan.date >= range.start && plan.date <= range.end).length), 'Created in period', FileSpreadsheet, 'amber'],
        ]
        : [
          ['Appointments', number(appointments.total), 'Selected period', CalendarDays, 'blue'],
          ['Low stock', number(inventory.lowStock.length), `${number(inventory.outOfStock.length)} out of stock`, Filter, 'rose'],
          ['Usage recorded', number(inventory.usageQuantity), 'Units deducted in period', TrendingUp, 'teal'],
          ['Expiring within 30 days', number(inventory.expiringWithin30.length), `${number(inventory.expired.length)} expired batches`, CalendarDays, 'amber'],
        ]

  return (
    <div className="space-y-5">
      <div className={`grid gap-4 sm:grid-cols-2 ${cards.length > 4 ? 'xl:grid-cols-5' : 'xl:grid-cols-4'}`}>
        {cards.map(([label, value, detail, Icon, tone]) => <StatCard key={label} label={label} value={value} detail={detail} icon={Icon} tone={tone} />)}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Appointment status" description="Distribution of appointments in the selected period">
          <ChartFrame>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart><Pie data={appointments.statusCounts} dataKey="count" nameKey="status" innerRadius={58} outerRadius={95} paddingAngle={3}>
                {appointments.statusCounts.map((entry, index) => <Cell key={entry.status} fill={chartColors[index % chartColors.length]} />)}
              </Pie><Tooltip content={<ChartTooltip />} /><Legend verticalAlign="bottom" height={32} /></PieChart>
            </ResponsiveContainer>
          </ChartFrame>
        </Panel>
        {role === 'Admin' ? (
          <Panel title="Collections trend" description="Gross revenue and net collections by day or month">
            <ChartFrame>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={financial.trend} margin={{ top: 8, right: 12, left: 8, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(value) => `${Math.round(value / 1000)}k`} />
                  <Tooltip content={<ChartTooltip valueFormatter={currency} />} />
                  <Legend />
                  <Line type="monotone" dataKey="revenueCents" name="Gross revenue" stroke="#3976df" strokeWidth={2.5} dot={false} />
                  <Line type="monotone" dataKey="collectionsCents" name="Net collections" stroke="#14b8a6" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </ChartFrame>
          </Panel>
        ) : role === 'Dental Assistant' ? (
          <Panel title="Stock by category" description="Current physical inventory units by category">
            <ChartFrame>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={inventory.categoryQuantities} margin={{ top: 8, right: 12, left: 0, bottom: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="category" interval={0} angle={-22} textAnchor="end" height={70} tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="quantity" name="Units" fill="#3976df" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartFrame>
          </Panel>
        ) : (
          <Panel title="Appointments by day" description="Appointment activity in the selected period">
            <ChartFrame>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={appointments.dateCounts} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="count" name="Appointments" fill="#3976df" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartFrame>
          </Panel>
        )}
      </div>
    </div>
  )
}

function FinancialReports({ analytics, frequency, onFrequencyChange }) {
  const { financial } = analytics
  const cards = [
    ['Gross revenue', currency(financial.revenueCents), `${number(financial.completedPayments)} completed payments`, TrendingUp, 'blue'],
    ['Net collections', currency(financial.collectionsCents), 'After completed refunds in this period', FileSpreadsheet, 'teal'],
    ['Refunds', currency(financial.refundedCents), `${number(financial.refunds.length)} completed refunds`, Filter, 'rose'],
    ['Outstanding invoices', currency(financial.outstandingCents), `${number(financial.outstandingInvoices.length)} invoices with balances`, CalendarDays, 'amber'],
  ]
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value, detail, Icon, tone]) => <StatCard key={label} label={label} value={value} detail={detail} icon={Icon} tone={tone} />)}</div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Revenue and collections" description="Completed payments and dated refunds">
          <label className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-slate-500">
            Group by
            <select value={frequency} onChange={(event) => onFrequencyChange(event.target.value)} className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700">
              {['Daily', 'Weekly', 'Monthly', 'Yearly'].map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
          <ChartFrame>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={financial.trend} margin={{ top: 8, right: 12, left: 8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(value) => `${Math.round(value / 1000)}k`} />
                <Tooltip content={<ChartTooltip valueFormatter={currency} />} /><Legend />
                <Line type="monotone" dataKey="revenueCents" name="Gross revenue" stroke="#3976df" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="collectionsCents" name="Net collections" stroke="#14b8a6" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </ChartFrame>
        </Panel>
        <Panel title="Payment method mix" description="Gross collected amount by payment method">
          <ChartFrame>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart><Pie data={financial.methodBreakdown} dataKey="amountCents" nameKey="method" innerRadius={55} outerRadius={92} paddingAngle={3}>
                {financial.methodBreakdown.map((entry, index) => <Cell key={entry.method} fill={chartColors[index % chartColors.length]} />)}
              </Pie><Tooltip content={<ChartTooltip valueFormatter={currency} />} /><Legend verticalAlign="bottom" height={32} /></PieChart>
            </ResponsiveContainer>
          </ChartFrame>
        </Panel>
      </div>
    </div>
  )
}

function AppointmentReports({ analytics, data, filters }) {
  const { appointments } = analytics
  const lineData = appointments.dateCounts
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <Panel title="Appointment volume" description="Matches the current date, status, dentist, and service filters">
        <ChartFrame>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="count" name="Appointments" stroke="#3976df" strokeWidth={2.5} />
            </LineChart>
          </ResponsiveContainer>
        </ChartFrame>
      </Panel>
      <Panel title="Status distribution" description={`${number(appointments.total)} matching appointment records`}>
        <ChartFrame>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart><Pie data={appointments.statusCounts} dataKey="count" nameKey="status" innerRadius={52} outerRadius={92} paddingAngle={3}>
              {appointments.statusCounts.map((entry, index) => <Cell key={entry.status} fill={chartColors[index % chartColors.length]} />)}
            </Pie><Tooltip content={<ChartTooltip />} /><Legend verticalAlign="bottom" height={32} /></PieChart>
          </ResponsiveContainer>
        </ChartFrame>
      </Panel>
      {(filters.dentistId === 'All' && data.dentists.length > 1) && (
        <Panel title="Appointments by dentist" description="Selected period activity">
          <ChartFrame>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={appointments.byDentist} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="dentist" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip content={<ChartTooltip />} /><Legend />
                <Bar dataKey="appointments" name="Appointments" fill="#3976df" radius={[5, 5, 0, 0]} />
                <Bar dataKey="completed" name="Completed" fill="#14b8a6" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </Panel>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Total appointments" value={number(appointments.total)} detail="Matching current filters" icon={CalendarDays} />
        <StatCard label="Rescheduled records" value={number(appointments.rescheduled)} detail="History records tagged as rescheduled" icon={RefreshCw} tone="violet" />
        <StatCard label="Peak weekday" value={appointments.peakDay?.day || '—'} detail={appointments.peakDay ? `${number(appointments.peakDay.count)} appointments` : 'No activity'} icon={TrendingUp} tone="teal" />
        <StatCard label="No-show rate" value={`${number(appointments.total ? appointments.noShows * 100 / appointments.total : 0, 1)}%`} detail={`${number(appointments.noShows)} no-shows`} icon={Filter} tone="amber" />
      </div>
    </div>
  )
}

function PatientReports({ analytics }) {
  const { patients } = analytics
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Registered patients" value={number(patients.totalRegistered)} detail="Current authorized patient count" icon={Users} />
        <StatCard label="New registrations" value={number(patients.newRegistrations)} detail="In selected period" icon={TrendingUp} tone="teal" />
        <StatCard label="Active patients" value={number(patients.activePatients)} detail="At least one appointment in period" icon={CalendarDays} tone="violet" />
        <StatCard label="Returning patients" value={number(patients.returningPatients)} detail="More than one visit in period" icon={RefreshCw} tone="amber" />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Patient registrations" description="New records by day or month">
          <ChartFrame>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={patients.registrationsByDate} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip content={<ChartTooltip />} /><Bar dataKey="count" name="Registrations" fill="#3976df" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </Panel>
        <Panel title="Registration demographics" description="Gender recorded on patient registrations in selected period">
          <ChartFrame>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart><Pie data={patients.genderCounts} dataKey="count" nameKey="gender" innerRadius={55} outerRadius={92} paddingAngle={3}>
                {patients.genderCounts.map((entry, index) => <Cell key={entry.gender} fill={chartColors[index % chartColors.length]} />)}
              </Pie><Tooltip content={<ChartTooltip />} /><Legend verticalAlign="bottom" height={32} /></PieChart>
            </ResponsiveContainer>
          </ChartFrame>
        </Panel>
      </div>
    </div>
  )
}

function DentistReports({ analytics, role, dentistId }) {
  const dentists = role === 'Dentist' ? analytics.dentists.filter((dentist) => dentist.dentistId === dentistId) : analytics.dentists
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Appointments" value={number(dentists.reduce((sum, dentist) => sum + dentist.appointments, 0))} detail="Selected period" icon={CalendarDays} />
        <StatCard label="Completed procedures" value={number(dentists.reduce((sum, dentist) => sum + dentist.completedProcedures, 0))} detail="From treatment plans recorded in period" icon={TrendingUp} tone="teal" />
        <StatCard label="Treatment plans" value={number(dentists.reduce((sum, dentist) => sum + dentist.treatmentPlans, 0))} detail="Plan records created in period" icon={FileSpreadsheet} tone="violet" />
        <StatCard label="Planned treatment value" value={currency(dentists.reduce((sum, dentist) => sum + dentist.treatmentValueCents, 0))} detail="Estimate from planned procedures, not collections" icon={BarChart3} tone="amber" />
      </div>
      <Panel title="Appointment and treatment activity" description="Performance counts, not a clinical quality assessment">
        <ChartFrame height={340}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dentists} margin={{ top: 8, right: 12, left: 0, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="dentist" tick={{ fontSize: 11 }} /><YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip content={<ChartTooltip />} /><Legend />
              <Bar dataKey="appointments" name="Appointments" fill="#3976df" radius={[5, 5, 0, 0]} />
              <Bar dataKey="completedProcedures" name="Completed procedures" fill="#14b8a6" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFrame>
      </Panel>
    </div>
  )
}

function InventoryReports({ analytics }) {
  const { inventory } = analytics
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Active items" value={number(inventory.totalItems)} detail={`${number(inventory.totalQuantity)} units on hand`} icon={BarChart3} />
        <StatCard label="Low stock" value={number(inventory.lowStock.length)} detail={`${number(inventory.outOfStock.length)} out of stock`} icon={Filter} tone="amber" />
        <StatCard label="Expiring within 30 days" value={number(inventory.expiringWithin30.length)} detail={`${number(inventory.expiring.length)} batches within 60 days`} icon={CalendarDays} tone="rose" />
        <StatCard label="Expired batches" value={number(inventory.expired.length)} detail="Excluded from available stock" icon={ShieldCheck} tone="violet" />
        <StatCard label="Inventory valuation" value={currency(inventory.valuation)} detail="Batch quantity × item purchase cost" icon={FileSpreadsheet} tone="teal" />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Stock by category" description="Physical stock units currently on hand">
          <ChartFrame height={330}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventory.categoryQuantities} margin={{ top: 8, right: 12, left: 0, bottom: 55 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="category" interval={0} angle={-25} textAnchor="end" height={88} tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} /><Tooltip content={<ChartTooltip />} /><Bar dataKey="quantity" name="Units" fill="#3976df" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </Panel>
        <Panel title="Net stock movement" description="Receipts and usage in the selected period">
          <ChartFrame height={330}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventory.movementTrend} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<ChartTooltip />} /><Bar dataKey="quantity" name="Net units moved" fill="#14b8a6" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartFrame>
        </Panel>
      </div>
    </div>
  )
}
