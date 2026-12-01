import { useMemo, useState } from 'react'
import { ArrowDownLeft, Banknote, CalendarDays, Check, CreditCard, FileText, Plus, Printer, Search, Wallet, X } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { developmentData } from '../data/developmentData'
import { formatPeso, printPaymentReceipt } from '../utils/paymentReceipt'

const paymentMethods = ['Cash', 'Bank Transfer', 'E-wallet', 'Card', 'Other']
const paymentStatuses = ['Completed', 'Pending', 'Failed', 'Refunded', 'Cancelled']
const initialStatuses = ['Completed', 'Pending', 'Failed', 'Cancelled']
const today = () => format(new Date(), 'yyyy-MM-dd')
const toCents = (value) => {
  const match = String(value).trim().match(/^(\d+)(?:\.(\d{1,2}))?$/)
  if (!match) return null
  const cents = Number(match[1]) * 100 + Number((match[2] || '').padEnd(2, '0'))
  return Number.isSafeInteger(cents) ? cents : null
}
const planTotalCents = (plan) => (plan?.procedures || []).reduce((sum, item) => sum + Math.round(Number(item.cost || 0) * 100), 0)

const statusStyles = {
  Completed: 'bg-emerald-50 text-emerald-700',
  Pending: 'bg-amber-50 text-amber-700',
  Failed: 'bg-rose-50 text-rose-700',
  Refunded: 'bg-violet-50 text-violet-700',
  Cancelled: 'bg-slate-100 text-slate-600',
}

function readPaymentData(data, role, patientId) {
  try {
    if (role === 'Admin' || role === 'Receptionist') {
      return {
        payments: data.getPayments(),
        invoices: data.getPaymentInvoices(),
        dashboard: data.getPaymentDashboardSummary(),
        refunds: role === 'Admin' ? data.getAllPaymentRefunds() : [],
        patientSummary: null,
        error: '',
      }
    }
    if (role === 'Dentist') {
      return { payments: [], invoices: [], dashboard: null, refunds: [], patientSummary: data.getPatientPaymentSummary(patientId), error: '' }
    }
    if (role === 'Patient') {
      const ownPatientId = data.getPaymentPatientId()
      return {
        payments: data.getPayments(),
        invoices: data.getPaymentInvoices(),
        dashboard: null,
        refunds: [],
        patientSummary: data.getPatientPaymentSummary(ownPatientId),
        error: '',
      }
    }
    return { payments: [], invoices: [], dashboard: null, refunds: [], patientSummary: null, error: '' }
  } catch (error) {
    return { payments: [], invoices: [], dashboard: null, refunds: [], patientSummary: null, error: error.message }
  }
}

function StatusBadge({ status }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status] || statusStyles.Pending}`}>{status}</span>
}

export default function Payments() {
  const data = useMemo(() => developmentData(), [])
  const [role, setRole] = useState(() => data.getPaymentRole())
  const [patients] = useState(() => data.getPatients())
  const [profilePatientId, setProfilePatientId] = useState(() => data.getPaymentPatientId())
  const [pageData, setPageData] = useState(() => readPaymentData(data, data.getPaymentRole(), data.getPaymentPatientId()))
  const { payments, invoices, refunds, dashboard, patientSummary, error: accessError } = pageData
  const [search, setSearch] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [methodFilter, setMethodFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [sortBy, setSortBy] = useState('date-desc')
  const [patientFilter, setPatientFilter] = useState('All')
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)

  const canManage = role === 'Admin' || role === 'Receptionist'

  function load(nextRole = role, patientId = profilePatientId) {
    setPageData(readPaymentData(data, nextRole, patientId))
  }

  function changeRole(nextRole) {
    try {
      data.setPaymentRole(nextRole)
      setRole(nextRole)
      load(nextRole)
    } catch (error) {
      toast.error(error.message)
    }
  }

  function changePatient(nextPatientId) {
    setProfilePatientId(nextPatientId)
    load(role, nextPatientId)
  }

  function refresh() {
    load(role)
  }

  function openDetails(payment) {
    setSelected(payment)
    setModal('details')
  }

  function savePayment(payment) {
    try {
      const saved = data.savePayment(payment)
      refresh()
      setModal(null)
      toast.success(`${saved.referenceNumber} recorded`)
    } catch (error) {
      toast.error(error.message)
    }
  }

  function saveRefund(refund) {
    try {
      data.refundPayment(refund)
      refresh()
      setModal(null)
      toast.success('Refund recorded and audited')
    } catch (error) {
      toast.error(error.message)
    }
  }

  function updateStatus(payment, status, note) {
    if (!window.confirm(`Confirm changing ${payment.referenceNumber} to ${status}? This action will be added to its audit history.`)) return
    try {
      data.updatePaymentStatus(payment.id, status, note)
      refresh()
      setSelected(data.getPayments().find((item) => item.id === payment.id) || payment)
      toast.success(`Payment marked ${status.toLowerCase()}`)
    } catch (error) {
      toast.error(error.message)
    }
  }

  function printReceipt(payment, paymentRefunds = []) {
    const patient = patients.find((item) => item.id === payment.patientId)
    const invoice = invoices.find((item) => item.id === payment.invoiceId)
    if (!printPaymentReceipt({ payment, patient, invoice, refunds: paymentRefunds })) toast.error('Allow pop-ups to print this receipt')
  }

  const filteredPayments = payments
    .filter((payment) => {
      const patient = patients.find((item) => item.id === payment.patientId)
      const invoice = invoices.find((item) => item.id === payment.invoiceId)
      const query = `${payment.referenceNumber} ${patient?.name || ''} ${invoice?.referenceNumber || ''}`.toLowerCase()
      return (!search || query.includes(search.toLowerCase())) &&
        (!dateFrom || payment.date >= dateFrom) &&
        (!dateTo || payment.date <= dateTo) &&
        (methodFilter === 'All' || payment.method === methodFilter) &&
        (statusFilter === 'All' || payment.status === statusFilter) &&
        (patientFilter === 'All' || payment.patientId === patientFilter)
    })
    .sort((a, b) => sortBy === 'date-asc' ? a.date.localeCompare(b.date) :
      sortBy === 'amount-desc' ? b.amountCents - a.amountCents :
      sortBy === 'amount-asc' ? a.amountCents - b.amountCents : b.date.localeCompare(a.date))

  if (role === 'Dental Assistant') {
    return <AccessMessage title="Payments unavailable" message="Dental Assistant access does not include unrestricted payment or transaction details." />
  }

  const selectedPatient = patients.find((patient) => patient.id === profilePatientId)
  if (role === 'Dentist' || role === 'Patient') {
    const activeProfilePatientId = role === 'Patient' ? data.getPaymentPatientId() : profilePatientId
    const activePatient = patients.find((patient) => patient.id === activeProfilePatientId)
    const ownPayments = role === 'Patient' ? payments : []
    const assignedPatientIds = role === 'Dentist' ? new Set(data.getDentistPatientIds()) : null
    const availablePatients = role === 'Dentist' ? patients.filter((patient) => assignedPatientIds.has(patient.id)) : patients
    return <div className="space-y-5">
      <PageHeading role={role} onRoleChange={changeRole} />
      {role === 'Patient' ? <p className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-sm text-blue-800">Patient identity: {selectedPatient?.name || 'No patient profile assigned'}</p> :
        <label className="block max-w-md"><span className="mb-2 block text-sm font-semibold text-slate-700">Assigned patient</span><select value={profilePatientId} onChange={(event) => changePatient(event.target.value)} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option value="">Select an assigned patient</option>{availablePatients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}</select></label>}
      {accessError && <AccessMessage title="Payment summary unavailable" message={accessError} />}
      {patientSummary && activePatient && <PatientPaymentSummary patient={activePatient} summary={patientSummary} payments={ownPayments} invoices={invoices} onPrint={(payment) => printReceipt(payment, safePatientRefunds(data, payment))} />}
    </div>
  }

  return <div className="space-y-5">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div><h2 className="text-xl font-bold text-slate-900">Payments Management</h2><p className="mt-1 text-sm text-slate-500">Fictional development ledger · PHP currency · No payment gateway connected</p></div>
      <div className="flex flex-wrap gap-2"><select value={role} onChange={(event) => changeRole(event.target.value)} aria-label="Demo payment role" className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600">{['Admin', 'Receptionist', 'Dentist', 'Dental Assistant', 'Patient'].map((item) => <option key={item}>{item}</option>)}</select>{canManage && <button type="button" onClick={() => setModal('payment')} className="flex h-10 items-center gap-2 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white"><Plus size={16} />Record payment</button>}</div>
    </div>
    <p className="text-xs text-slate-400">Role selection simulates local development permissions; production access must be backed by authenticated server-side policies.</p>
    {accessError && <AccessMessage title="Payments could not be loaded" message={accessError} />}
    {dashboard && <>
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Net payments collected" value={formatPeso(dashboard.totalCollectedCents)} icon={Banknote} color="emerald" />
        <Metric label="Today's collections" value={formatPeso(dashboard.todayCollectedCents)} icon={ArrowDownLeft} color="blue" />
        <Metric label="This month's collections" value={formatPeso(dashboard.monthlyCollectedCents)} icon={CalendarDays} color="violet" />
        <Metric label="Outstanding invoices" value={formatPeso(dashboard.outstandingCents)} icon={FileText} color="amber" />
      </section>
      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,.75fr)]">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between"><div><h3 className="font-bold text-slate-900">Recent payment activity</h3><p className="mt-1 text-xs text-slate-400">{dashboard.transactionCount} total transactions</p></div><Wallet className="text-blue-500" size={20} /></div>
          {dashboard.recentPayments.length ? <div className="mt-4 divide-y divide-slate-100">{dashboard.recentPayments.slice(0, 5).map((payment) => <button key={payment.id} type="button" onClick={() => openDetails(payments.find((item) => item.id === payment.id) || payment)} className="flex w-full items-center gap-3 py-3 text-left"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600"><ArrowDownLeft size={17} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-800">{payment.referenceNumber}</span><span className="text-xs text-slate-400">{patients.find((patient) => patient.id === payment.patientId)?.name || 'Unknown patient'} · {payment.date}</span></span><span className="text-sm font-bold text-slate-800">{formatPeso(payment.amountCents)}</span></button>)}</div> : <EmptyState title="No payment activity yet" message="Record a payment to begin the transaction history." />}
        </article>
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between"><div><h3 className="font-bold text-slate-900">Payment methods</h3><p className="mt-1 text-xs text-slate-400">Net collected by method</p></div><CreditCard className="text-violet-500" size={20} /></div>
          <div className="mt-4 space-y-3">{dashboard.methodBreakdown.map((item) => <div key={item.method} className="flex items-center justify-between"><span className="text-sm text-slate-600">{item.method}</span><span className="text-right"><span className="block text-sm font-semibold text-slate-800">{formatPeso(item.amountCents)}</span><span className="text-[11px] text-slate-400">{item.count} transaction{item.count === 1 ? '' : 's'}</span></span></div>)}</div>
          <div className="mt-4 border-t border-slate-100 pt-4"><p className="text-xs text-slate-400">Collected revenue excludes pending, failed, and cancelled payments and subtracts completed refunds.</p></div>
        </article>
      </section>
      {role === 'Receptionist' && <p className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800">Receptionist access supports payment recording and transaction viewing. Refunds and refund reasons are restricted to Admin.</p>}
    </>}

    {canManage && <PaymentHistory
      payments={filteredPayments}
      allPayments={payments}
      patients={patients}
      invoices={invoices}
      search={search}
      onSearch={setSearch}
      dateFrom={dateFrom}
      onDateFrom={setDateFrom}
      dateTo={dateTo}
      onDateTo={setDateTo}
      methodFilter={methodFilter}
      onMethodFilter={setMethodFilter}
      statusFilter={statusFilter}
      onStatusFilter={setStatusFilter}
      sortBy={sortBy}
      onSortBy={setSortBy}
      patientFilter={patientFilter}
      onPatientFilter={setPatientFilter}
      onOpen={openDetails}
    />}

    {modal === 'payment' && <PaymentForm patients={patients} invoices={invoices} data={data} onClose={() => setModal(null)} onSave={savePayment} />}
    {modal === 'details' && selected && <PaymentDetails
      payment={payments.find((payment) => payment.id === selected.id) || selected}
      patient={patients.find((patient) => patient.id === selected.patientId)}
      invoice={invoices.find((item) => item.id === selected.invoiceId)}
      refunds={refunds.filter((refund) => refund.paymentId === selected.id)}
      canRefund={role === 'Admin'}
      canUpdate={canManage}
      onClose={() => setModal(null)}
      onRefund={() => setModal('refund')}
      onPrint={() => printReceipt(payments.find((payment) => payment.id === selected.id) || selected, refunds.filter((refund) => refund.paymentId === selected.id))}
      onStatus={(status, note) => updateStatus(selected, status, note)}
    />}
    {modal === 'refund' && selected && <RefundForm payment={payments.find((payment) => payment.id === selected.id) || selected} onClose={() => setModal('details')} onSave={saveRefund} />}
  </div>
}

function PageHeading({ role, onRoleChange }) {
  return <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-xl font-bold text-slate-900">Payment summary</h2><p className="mt-1 text-sm text-slate-500">{role === 'Patient' ? 'Your payment history and receipts' : 'Only payment summaries for patients assigned to this dentist'}</p></div><select value={role} onChange={(event) => onRoleChange(event.target.value)} aria-label="Demo payment role" className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600">{['Admin', 'Receptionist', 'Dentist', 'Dental Assistant', 'Patient'].map((item) => <option key={item}>{item}</option>)}</select></div>
}

function Metric({ label, value, icon: Icon, color }) {
  const colors = { emerald: 'bg-emerald-50 text-emerald-600', blue: 'bg-blue-50 text-blue-600', violet: 'bg-violet-50 text-violet-600', amber: 'bg-amber-50 text-amber-600' }
  return <article className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value}</p></div><span className={`grid h-11 w-11 place-items-center rounded-xl ${colors[color]}`}><Icon size={20} /></span></article>
}

function PaymentHistory({ payments, allPayments, patients, invoices, search, onSearch, dateFrom, onDateFrom, dateTo, onDateTo, methodFilter, onMethodFilter, statusFilter, onStatusFilter, sortBy, onSortBy, patientFilter, onPatientFilter, onOpen }) {
  return <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.03)]">
    <div className="border-b border-slate-100 p-4"><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
      <label className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 xl:col-span-2"><Search size={15} className="text-slate-400" /><input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search reference, patient, invoice..." className="w-full bg-transparent text-sm outline-none" /></label>
      <input aria-label="From date" type="date" value={dateFrom} onChange={(event) => onDateFrom(event.target.value)} className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
      <input aria-label="To date" type="date" value={dateTo} onChange={(event) => onDateTo(event.target.value)} className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
      <select value={methodFilter} onChange={(event) => onMethodFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"><option>All</option>{paymentMethods.map((method) => <option key={method}>{method}</option>)}</select>
      <select value={statusFilter} onChange={(event) => onStatusFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"><option>All</option>{paymentStatuses.map((status) => <option key={status}>{status}</option>)}</select>
      <select value={patientFilter} onChange={(event) => onPatientFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm sm:col-span-1"><option value="All">All patients</option>{patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}</select>
      <select value={sortBy} onChange={(event) => onSortBy(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm sm:col-span-1"><option value="date-desc">Newest date</option><option value="date-asc">Oldest date</option><option value="amount-desc">Amount: high to low</option><option value="amount-asc">Amount: low to high</option></select>
    </div></div>
    <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left">
      <thead><tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400"><th className="px-5 py-3">Payment</th><th className="px-5 py-3">Patient</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Method</th><th className="px-5 py-3">Amount</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead>
      <tbody>{payments.map((payment) => <tr key={payment.id} className="border-b border-slate-100/80 last:border-0">
        <td className="px-5 py-4"><p className="text-sm font-semibold text-slate-800">{payment.referenceNumber}</p><p className="text-xs text-slate-400">{invoices.find((invoice) => invoice.id === payment.invoiceId)?.referenceNumber || 'Unallocated'}</p></td>
        <td className="px-5 py-4 text-sm text-slate-600">{patients.find((patient) => patient.id === payment.patientId)?.name || 'Unknown patient'}</td>
        <td className="px-5 py-4 text-sm text-slate-600">{payment.date}</td>
        <td className="px-5 py-4 text-sm text-slate-600">{payment.method}</td>
        <td className="px-5 py-4 text-sm font-bold text-slate-800">{formatPeso(payment.amountCents)}{payment.refundedCents > 0 && <span className="mt-1 block text-[11px] font-medium text-violet-600">-{formatPeso(payment.refundedCents)} refunded</span>}</td>
        <td className="px-5 py-4"><StatusBadge status={payment.status} /></td>
        <td className="px-5 py-4 text-right"><button type="button" onClick={() => onOpen(payment)} className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50">Details</button></td>
      </tr>)}
      {!payments.length && <tr><td colSpan="7"><EmptyState title="No payment records match" message={allPayments.length ? 'Adjust the search or filters to find another transaction.' : 'Recorded payments will appear here.'} /></td></tr>}
      </tbody>
    </table></div>
  </section>
}

function PatientPaymentSummary({ patient, summary, payments, invoices, onPrint }) {
  return <div className="space-y-4">
    <div className="grid gap-4 sm:grid-cols-3"><Metric label="Total paid" value={formatPeso(summary.paidCents)} icon={Check} color="emerald" /><Metric label="Outstanding balance" value={formatPeso(summary.outstandingCents)} icon={FileText} color="amber" /><Metric label="Transactions" value={summary.transactionCount} icon={Wallet} color="blue" /></div>
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
      <div className="border-b border-slate-100 p-4"><h3 className="font-bold text-slate-900">{patient.name} · Payment history</h3><p className="mt-1 text-xs text-slate-400">Only transactions and receipts for this patient are shown.</p></div>
      {payments.length ? <div className="divide-y divide-slate-100">{payments.sort((a, b) => b.date.localeCompare(a.date)).map((payment) => <div key={payment.id} className="flex flex-wrap items-center gap-3 px-4 py-3"><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-800">{payment.referenceNumber} · {formatPeso(payment.amountCents)}</p><p className="mt-1 text-xs text-slate-400">{payment.date} · {payment.method} · {payment.status}{payment.invoiceId ? ` · ${invoices.find((invoice) => invoice.id === payment.invoiceId)?.referenceNumber || 'Invoice'}` : ''}</p></div><button type="button" onClick={() => onPrint(payment)} className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600"><Printer size={14} />Receipt</button></div>)}</div> : <EmptyState title="No payment records yet" message="Patient payments will appear here once they have been recorded." />}
    </section>
  </div>
}

function PaymentForm({ patients, invoices, data, onClose, onSave }) {
  const [form, setForm] = useState({ patientId: '', allocation: '', date: today(), amount: '', method: 'Cash', status: 'Completed', transactionReference: '', receivedBy: 'Reception Desk', notes: '' })
  const [showConfirm, setShowConfirm] = useState(false)
  const patientInvoices = invoices.filter((invoice) => invoice.patientId === form.patientId && invoice.balanceCents > 0)
  const plans = form.patientId ? data.getTreatmentPlans(form.patientId) : []
  const billedPlanIds = new Set(invoices.map((invoice) => invoice.treatmentPlanId).filter(Boolean))
  const unbilledPlans = plans.filter((plan) => !billedPlanIds.has(plan.id))

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function choosePatient(patientId) {
    setForm((current) => ({ ...current, patientId, allocation: '', amount: '' }))
  }

  function chooseAllocation(value) {
    setForm((current) => {
      let amount = current.amount
      const invoice = patientInvoices.find((item) => item.id === value)
      const plan = unbilledPlans.find((item) => item.id === value.replace('plan:', ''))
      if (invoice) amount = (invoice.balanceCents / 100).toFixed(2)
      if (plan) amount = (planTotalCents(plan) / 100).toFixed(2)
      return { ...current, allocation: value, amount }
    })
  }

  function submit(event) {
    event.preventDefault()
    if (!form.patientId) return toast.error('Select a patient')
    const amountCents = toCents(form.amount)
    if (!amountCents || amountCents <= 0) return toast.error('Enter a valid payment amount (up to two decimal places)')
    const invoice = patientInvoices.find((item) => item.id === form.allocation)
    const treatmentPlanId = form.allocation.startsWith('plan:') ? form.allocation.slice(5) : ''
    const invoiceId = invoice?.id || ''
    if (form.status === 'Completed') setShowConfirm(true)
    else onSave({ ...form, amountCents, invoiceId, treatmentPlanId })
  }

  if (showConfirm) return <Modal title="Confirm payment" onClose={() => setShowConfirm(false)}><div className="space-y-4"><div className="rounded-xl border border-amber-200 bg-amber-50 p-4"><p className="text-sm font-bold text-amber-900">Confirm recording {formatPeso(toCents(form.amount))}</p><p className="mt-1 text-sm text-amber-800">Completed payments update collection totals and the linked invoice balance.</p></div><div className="flex justify-end gap-2"><button type="button" onClick={() => setShowConfirm(false)} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Back</button><button type="button" onClick={() => {
    const invoice = patientInvoices.find((item) => item.id === form.allocation)
    onSave({ ...form, amountCents: toCents(form.amount), invoiceId: invoice?.id || '', treatmentPlanId: form.allocation.startsWith('plan:') ? form.allocation.slice(5) : '' })
  }} className="h-10 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white">Confirm payment</button></div></div></Modal>

  return <Modal title="Record payment" onClose={onClose} wide><form onSubmit={submit} className="space-y-4">
    <p className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800">Fictional development ledger only. Do not enter real card numbers or payment gateway credentials.</p>
    <div className="grid gap-4 sm:grid-cols-2">
      <label><span className="mb-2 block text-sm font-semibold text-slate-700">Patient</span><select value={form.patientId} onChange={(event) => choosePatient(event.target.value)} required className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"><option value="">Select patient</option>{patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}</select></label>
      <label><span className="mb-2 block text-sm font-semibold text-slate-700">Invoice or treatment plan</span><select value={form.allocation} onChange={(event) => chooseAllocation(event.target.value)} disabled={!form.patientId} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"><option value="">Unallocated payment</option>{patientInvoices.map((invoice) => <option key={invoice.id} value={invoice.id}>{invoice.referenceNumber} · Balance {formatPeso(invoice.balanceCents)}</option>)}{unbilledPlans.map((plan) => <option key={plan.id} value={`plan:${plan.id}`}>{plan.title} · Estimate {formatPeso(planTotalCents(plan))}</option>)}</select></label>
      <label><span className="mb-2 block text-sm font-semibold text-slate-700">Payment date</span><input type="date" value={form.date} onChange={(event) => update('date', event.target.value)} required className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
      <label><span className="mb-2 block text-sm font-semibold text-slate-700">Payment amount (PHP)</span><input inputMode="decimal" value={form.amount} onChange={(event) => update('amount', event.target.value)} placeholder="0.00" required className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /><span className="mt-1 block text-[11px] text-slate-400">Enter pesos and centavos; no more than two decimal places.</span></label>
      <label><span className="mb-2 block text-sm font-semibold text-slate-700">Payment method</span><select value={form.method} onChange={(event) => update('method', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm">{paymentMethods.map((method) => <option key={method}>{method}</option>)}</select></label>
      <label><span className="mb-2 block text-sm font-semibold text-slate-700">Initial status</span><select value={form.status} onChange={(event) => update('status', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm">{initialStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
      <label><span className="mb-2 block text-sm font-semibold text-slate-700">Transaction reference (optional)</span><input value={form.transactionReference} onChange={(event) => update('transactionReference', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
      <label><span className="mb-2 block text-sm font-semibold text-slate-700">Received by</span><input value={form.receivedBy} onChange={(event) => update('receivedBy', event.target.value)} required className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
    </div>
    <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Notes</span><textarea rows="2" value={form.notes} onChange={(event) => update('notes', event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label>
    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Cancel</button><button type="submit" className="h-10 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white">Continue</button></div>
  </form></Modal>
}

function PaymentDetails({ payment, patient, invoice, refunds, canRefund, canUpdate, onClose, onRefund, onPrint, onStatus }) {
  const [nextStatus, setNextStatus] = useState('')
  const [statusNote, setStatusNote] = useState('')
  const refunded = refunds.reduce((sum, item) => sum + item.amountCents, 0)
  const refundable = Math.max(0, payment.amountCents - (payment.refundedCents ?? refunded))
  return <Modal title="Payment details" onClose={onClose} wide><div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Payment reference</p><p className="mt-1 text-xl font-bold text-slate-900">{payment.referenceNumber}</p></div><StatusBadge status={payment.status} /></div>
    <div className="grid gap-3 sm:grid-cols-3"><Info label="Patient" value={patient?.name || 'Unknown'} /><Info label="Payment date" value={payment.date} /><Info label="Amount" value={formatPeso(payment.amountCents)} /><Info label="Method" value={payment.method} /><Info label="Received by" value={payment.receivedBy} /><Info label="Transaction reference" value={payment.transactionReference || 'Not provided'} /><Info label="Invoice" value={invoice?.referenceNumber || 'Unallocated'} /><Info label="Invoice status" value={invoice?.status || 'Not billed'} /><Info label="Refunded" value={formatPeso(payment.refundedCents ?? refunded)} /></div>
    {payment.notes && <Info label="Notes" value={payment.notes} />}
    {canUpdate && payment.status === 'Pending' && <div className="rounded-xl border border-amber-100 bg-amber-50 p-4"><p className="text-sm font-bold text-amber-900">Resolve pending payment</p><div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1.5fr_auto]"><select value={nextStatus} onChange={(event) => setNextStatus(event.target.value)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"><option value="">Select final status</option><option>Completed</option><option>Failed</option><option>Cancelled</option></select><input value={statusNote} onChange={(event) => setStatusNote(event.target.value)} placeholder="Audit note (optional)" className="h-10 rounded-lg border border-slate-200 px-3 text-sm" /><button type="button" disabled={!nextStatus} onClick={() => onStatus(nextStatus, statusNote)} className="h-10 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white disabled:opacity-40">Update status</button></div></div>}
    {refunds.length > 0 && <div><p className="mb-2 text-sm font-bold text-slate-800">Refund records</p><div className="space-y-2">{refunds.map((refund) => <div key={refund.id} className="rounded-xl border border-violet-100 bg-violet-50/50 p-3"><div className="flex flex-wrap justify-between gap-2"><p className="text-sm font-semibold text-violet-900">{refund.referenceNumber} · {formatPeso(refund.amountCents)}</p><span className="text-xs text-violet-700">{refund.date} · {refund.refundedBy}</span></div><p className="mt-1 text-sm text-violet-800">{refund.reason}</p></div>)}</div></div>}
    <div><p className="mb-2 text-sm font-bold text-slate-800">Audit history</p><div className="space-y-2">{payment.history?.map((event, index) => <div key={`${event.at}-${index}`} className="flex gap-3 rounded-lg bg-slate-50 p-3"><span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500" /><div><p className="text-sm font-semibold text-slate-700">{event.action}{event.status ? ` · ${event.status}` : ''}</p><p className="mt-1 text-xs text-slate-400">{new Date(event.at).toLocaleString()} · {event.by || 'System'}{event.note ? ` · ${event.note}` : ''}</p></div></div>)}</div></div>
    <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">{canRefund && refundable > 0 && ['Completed', 'Refunded'].includes(payment.status) && <button type="button" onClick={onRefund} className="h-10 rounded-xl border border-violet-200 px-4 text-sm font-semibold text-violet-700">Record refund</button>}<button type="button" onClick={onPrint} className="flex h-10 items-center gap-2 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white"><Printer size={15} />Print receipt</button></div>
  </div></Modal>
}

function RefundForm({ payment, onClose, onSave }) {
  const [form, setForm] = useState({ amount: '', date: today(), reason: '', refundedBy: 'Clinic Admin' })
  const amountCents = toCents(form.amount)
  const remaining = Math.max(0, payment.amountCents - payment.refundedCents)
  function submit(event) {
    event.preventDefault()
    if (!amountCents || amountCents <= 0 || amountCents > remaining) return toast.error(`Refund must be between ₱0.01 and ${formatPeso(remaining)}`)
    if (!form.reason.trim()) return toast.error('A refund reason is required')
    if (!window.confirm(`Confirm refund of ${formatPeso(amountCents)} for ${payment.referenceNumber}? This cannot be undone.`)) return
    onSave({ paymentId: payment.id, amountCents, date: form.date, reason: form.reason, refundedBy: form.refundedBy })
  }
  return <Modal title="Record refund" onClose={onClose}><form onSubmit={submit} className="space-y-4">
    <div className="rounded-xl border border-violet-200 bg-violet-50 p-4"><p className="text-sm font-bold text-violet-900">Original payment {payment.referenceNumber}</p><p className="mt-1 text-sm text-violet-800">Original: {formatPeso(payment.amountCents)} · Previously refunded: {formatPeso(payment.refundedCents)} · Remaining: {formatPeso(remaining)}</p></div>
    <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Refund amount (PHP)</span><input inputMode="decimal" value={form.amount} onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))} required className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
    <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Refund date</span><input type="date" value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} required className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
    <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Refund reason</span><textarea rows="3" value={form.reason} onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))} required className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label>
    <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Responsible staff member</span><input value={form.refundedBy} onChange={(event) => setForm((current) => ({ ...current, refundedBy: event.target.value }))} required className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Keep payment</button><button type="submit" className="h-10 rounded-xl bg-violet-700 px-4 text-sm font-semibold text-white">Confirm refund</button></div>
  </form></Modal>
}

function Info({ label, value }) {
  return <div className="min-w-0 rounded-xl border border-slate-100 p-3"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-semibold text-slate-700">{value}</p></div>
}

function Modal({ title, onClose, children, wide = false }) {
  return <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4"><div className={`max-h-[94vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl ${wide ? 'max-w-3xl' : 'max-w-xl'}`}><div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4"><h3 className="font-bold text-slate-900">{title}</h3><button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400" aria-label="Close"><X size={18} /></button></div><div className="p-5">{children}</div></div></div>
}

function AccessMessage({ title, message }) {
  return <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-5"><h2 className="font-bold text-amber-900">{title}</h2><p className="mt-1 text-sm text-amber-800">{message}</p></div>
}

function EmptyState({ title, message }) {
  return <div className="px-4 py-9 text-center"><FileText className="mx-auto text-slate-300" size={26} /><p className="mt-2 text-sm font-semibold text-slate-600">{title}</p><p className="mt-1 text-xs text-slate-400">{message}</p></div>
}

function safePatientRefunds(data, payment) {
  try { return data.getPaymentRefunds(payment.id) } catch { return [] }
}
