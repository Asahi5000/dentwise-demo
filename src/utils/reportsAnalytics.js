import {
  addDays,
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
  subWeeks,
  subYears,
} from 'date-fns'

export const reportPresets = [
  'Today', 'Yesterday', 'This Week', 'Last Week', 'This Month', 'Last Month',
  'This Year', 'Last Year', 'Custom Date Range',
]

export const appointmentStatuses = [
  'Pending', 'Confirmed', 'Checked In', 'In Progress', 'Completed', 'Cancelled', 'No Show',
]

export function localDateKey(date) {
  return format(date, 'yyyy-MM-dd')
}

export function presetDateRange(preset, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (preset === 'Today') return { start: localDateKey(today), end: localDateKey(today) }
  if (preset === 'Yesterday') {
    const yesterday = subDays(today, 1)
    return { start: localDateKey(yesterday), end: localDateKey(yesterday) }
  }
  if (preset === 'This Week') return { start: localDateKey(startOfWeek(today, { weekStartsOn: 1 })), end: localDateKey(endOfWeek(today, { weekStartsOn: 1 })) }
  if (preset === 'Last Week') {
    const lastWeek = subWeeks(today, 1)
    return { start: localDateKey(startOfWeek(lastWeek, { weekStartsOn: 1 })), end: localDateKey(endOfWeek(lastWeek, { weekStartsOn: 1 })) }
  }
  if (preset === 'This Month') return { start: localDateKey(startOfMonth(today)), end: localDateKey(endOfMonth(today)) }
  if (preset === 'Last Month') {
    const lastMonth = subMonths(today, 1)
    return { start: localDateKey(startOfMonth(lastMonth)), end: localDateKey(endOfMonth(lastMonth)) }
  }
  if (preset === 'This Year') return { start: localDateKey(startOfYear(today)), end: localDateKey(endOfYear(today)) }
  if (preset === 'Last Year') {
    const lastYear = subYears(today, 1)
    return { start: localDateKey(startOfYear(lastYear)), end: localDateKey(endOfYear(lastYear)) }
  }
  return null
}

export function isValidDateRange(start, end) {
  const validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || '') &&
    !Number.isNaN(new Date(`${value}T12:00:00`).getTime()) &&
    localDateKey(new Date(`${value}T12:00:00`)) === value
  return validDate(start) && validDate(end) && start <= end
}

export function isInDateRange(value, range) {
  const date = String(value || '').slice(0, 10)
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= range.start && date <= range.end
}

export function dateRangeLabel(range) {
  if (!range?.start || !range?.end) return 'All dates'
  return range.start === range.end ? range.start : `${range.start} – ${range.end}`
}

function safeCents(value) {
  const amount = Number(value)
  return Number.isSafeInteger(amount) ? amount : 0
}

function safeQuantity(value) {
  const quantity = Number(value)
  return Number.isFinite(quantity) && quantity > 0 ? quantity : 0
}

function paymentIsCollected(payment) {
  return ['Completed', 'Refunded'].includes(payment.status)
}

function groupBy(rows, getKey, getValue) {
  const groups = new Map()
  rows.forEach((row) => {
    const key = getKey(row)
    if (!key) return
    groups.set(key, (groups.get(key) || 0) + getValue(row))
  })
  return groups
}

function trendBucket(date, range, frequency = 'Auto') {
  if (!date) return ''
  if (frequency === 'Yearly') return date.slice(0, 4)
  if (frequency === 'Monthly') return date.slice(0, 7)
  if (frequency === 'Weekly') return localDateKey(startOfWeek(new Date(`${date}T12:00:00`), { weekStartsOn: 1 }))
  if (frequency === 'Daily') return date.slice(0, 10)
  const start = new Date(`${range.start}T12:00:00`)
  const end = new Date(`${range.end}T12:00:00`)
  const days = Math.round((end - start) / 86400000) + 1
  if (days > 120) return date.slice(0, 7)
  return date.slice(0, 10)
}

function buildFinancial(data, range, frequency) {
  const payments = (data.payments || []).filter((payment) => isInDateRange(payment.date, range))
  const collectedPayments = payments.filter(paymentIsCollected)
  const refunds = (data.refunds || []).filter((refund) => refund.status === 'Completed' && isInDateRange(refund.date, range))
  const grossCents = collectedPayments.reduce((sum, payment) => sum + safeCents(payment.amountCents), 0)
  const refundedCents = refunds.reduce((sum, refund) => sum + safeCents(refund.amountCents), 0)
  const invoices = (data.invoices || []).filter((invoice) => isInDateRange(invoice.createdAt || invoice.date, range))
  const outstandingCents = invoices.reduce((sum, invoice) => sum + safeCents(invoice.balanceCents), 0)
  const methodBreakdown = [...groupBy(collectedPayments, (payment) => payment.method || 'Other', (payment) => safeCents(payment.amountCents))]
    .map(([method, amountCents]) => ({ method, amountCents }))
    .sort((a, b) => b.amountCents - a.amountCents)
  const statusCounts = [...groupBy(payments, (payment) => payment.status || 'Unknown', () => 1)]
    .map(([status, count]) => ({ status, count }))
    .sort((a, b) => b.count - a.count)
  const trendAmounts = new Map()
  collectedPayments.forEach((payment) => {
    const key = trendBucket(payment.date, range, frequency)
    if (!key) return
    const current = trendAmounts.get(key) || { date: key, revenueCents: 0, collectionsCents: 0 }
    const amount = safeCents(payment.amountCents)
    current.revenueCents += amount
    current.collectionsCents += amount
    trendAmounts.set(key, current)
  })
  refunds.forEach((refund) => {
    const key = trendBucket(refund.date, range, frequency)
    if (!key) return
    const current = trendAmounts.get(key) || { date: key, revenueCents: 0, collectionsCents: 0 }
    current.collectionsCents -= safeCents(refund.amountCents)
    trendAmounts.set(key, current)
  })
  const patientPayments = new Map()
  collectedPayments.forEach((payment) => {
    const current = patientPayments.get(payment.patientId) || { patientId: payment.patientId, grossCents: 0, transactionCount: 0 }
    current.grossCents += safeCents(payment.amountCents)
    current.transactionCount += 1
    patientPayments.set(payment.patientId, current)
  })
  const refundByPayment = new Map()
  refunds.forEach((refund) => refundByPayment.set(refund.paymentId, (refundByPayment.get(refund.paymentId) || 0) + safeCents(refund.amountCents)))
  return {
    revenueCents: grossCents,
    collectionsCents: grossCents - refundedCents,
    outstandingCents,
    refundedCents,
    completedPayments: collectedPayments.length,
    pendingPayments: payments.filter((payment) => payment.status === 'Pending').length,
    paymentCount: payments.length,
    payments,
    refunds,
    invoices,
    outstandingInvoices: invoices.filter((invoice) => safeCents(invoice.balanceCents) > 0),
    methodBreakdown,
    statusCounts,
    trend: [...trendAmounts.values()].sort((a, b) => a.date.localeCompare(b.date)),
    patientSummaries: [...patientPayments.values()]
      .map((summary) => ({
        ...summary,
        refundCents: refunds.filter((refund) => refund.paymentId && payments.some((payment) => payment.id === refund.paymentId && payment.patientId === summary.patientId))
          .reduce((sum, refund) => sum + safeCents(refund.amountCents), 0),
      }))
      .map((summary) => ({ ...summary, netCents: summary.grossCents - summary.refundCents }))
      .sort((a, b) => b.netCents - a.netCents),
    refundByPayment,
  }
}

function buildAppointments(data, range, filters = {}) {
  const matchesFilters = (appointment) =>
    (!filters.status || filters.status === 'All' || appointment.status === filters.status) &&
    (!filters.dentistId || filters.dentistId === 'All' || appointment.dentistId === filters.dentistId) &&
    (!filters.serviceId || filters.serviceId === 'All' || appointment.serviceIds?.includes(filters.serviceId))
  const allAppointments = data.appointments || []
  const appointments = allAppointments.filter((appointment) => isInDateRange(appointment.date, range) && matchesFilters(appointment))
  const dentists = data.dentists || []
  const services = data.services || []
  const statusCounts = [...groupBy(appointments, (appointment) => appointment.status || 'Unknown', () => 1)]
    .map(([status, count]) => ({ status, count }))
    .sort((a, b) => b.count - a.count)
  const dateCounts = [...groupBy(appointments, (appointment) => appointment.date, () => 1)]
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date))
  const byDentist = dentists.map((dentist) => {
    const rows = appointments.filter((appointment) => appointment.dentistId === dentist.id)
    return {
      dentist: dentist.name,
      dentistId: dentist.id,
      appointments: rows.length,
      completed: rows.filter((appointment) => appointment.status === 'Completed').length,
      cancelled: rows.filter((appointment) => appointment.status === 'Cancelled').length,
      noShows: rows.filter((appointment) => appointment.status === 'No Show').length,
    }
  }).filter((row) => row.appointments > 0)
  const serviceCounts = new Map()
  appointments.forEach((appointment) => (appointment.serviceIds || []).forEach((serviceId) => {
    serviceCounts.set(serviceId, (serviceCounts.get(serviceId) || 0) + 1)
  }))
  const byService = [...serviceCounts].map(([serviceId, count]) => ({
    service: services.find((service) => service.id === serviceId)?.name || 'Other service',
    serviceId,
    count,
  })).sort((a, b) => b.count - a.count)
  const rescheduleRows = allAppointments.flatMap((appointment) => matchesFilters(appointment)
    ? (appointment.history || [])
      .filter((event) => event.reschedule && isInDateRange(event.at, range))
      .map((event) => ({ ...appointment, rescheduledAt: String(event.at).slice(0, 10) }))
    : [])
  return {
    rows: appointments,
    total: appointments.length,
    completed: appointments.filter((appointment) => appointment.status === 'Completed').length,
    pending: appointments.filter((appointment) => ['Pending', 'Confirmed', 'Checked In', 'In Progress'].includes(appointment.status)).length,
    cancelled: appointments.filter((appointment) => appointment.status === 'Cancelled').length,
    noShows: appointments.filter((appointment) => appointment.status === 'No Show').length,
    rescheduled: rescheduleRows.length,
    rescheduleRows,
    statusCounts,
    dateCounts,
    byDentist,
    byService,
    peakDay: [...groupBy(appointments, (appointment) => format(new Date(`${appointment.date}T12:00:00`), 'EEEE'), () => 1)]
      .map(([day, count]) => ({ day, count }))
      .sort((a, b) => b.count - a.count)[0] || null,
  }
}

function buildPatients(data, range, appointmentRows) {
  const patients = data.patients || []
  const appointments = appointmentRows || []
  const registrationRows = patients.filter((patient) => isInDateRange(patient.createdAt, range))
  const visits = new Map()
  appointments.forEach((appointment) => {
    if (appointment.patientId) visits.set(appointment.patientId, (visits.get(appointment.patientId) || 0) + 1)
  })
  const genderCounts = [...groupBy(registrationRows, (patient) => patient.gender || 'Unspecified', () => 1)]
    .map(([gender, count]) => ({ gender, count }))
  const registrationsByDate = [...groupBy(registrationRows, (patient) => trendBucket(patient.createdAt, range), () => 1)]
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date))
  const frequent = [...visits].map(([patientId, visitCount], index) => ({
    patientId,
    patient: `Patient ${String(index + 1).padStart(2, '0')}`,
    visitCount,
  })).sort((a, b) => b.visitCount - a.visitCount).slice(0, 10)
  const today = localDateKey(new Date())
  const upcoming = appointments.filter((appointment) =>
    appointment.date >= today && !['Completed', 'Cancelled', 'No Show'].includes(appointment.status)
  )
  return {
    totalRegistered: patients.length,
    newRegistrations: registrationRows.length,
    returningPatients: [...visits.values()].filter((count) => count > 1).length,
    activePatients: visits.size,
    registrationRows,
    registrationsByDate,
    genderCounts,
    frequent,
    upcomingCount: upcoming.length,
  }
}

function buildDentists(data, range, appointments) {
  const plans = (data.treatmentPlans || []).filter((plan) => isInDateRange(plan.date, range))
  return (data.dentists || []).map((dentist) => {
    const rows = appointments.rows.filter((appointment) => appointment.dentistId === dentist.id)
    const dentistPlans = plans.filter((plan) => plan.dentistId === dentist.id)
    const appointmentDays = new Set(rows.map((appointment) => appointment.date))
    const completedProcedures = dentistPlans.reduce((sum, plan) =>
      sum + (plan.procedures || []).filter((procedure) => procedure.status === 'Completed').length, 0)
    const treatmentValue = dentistPlans.reduce((sum, plan) =>
      sum + (plan.procedures || []).reduce((procedureSum, procedure) => {
        const cost = Number(procedure.cost)
        return procedureSum + (Number.isFinite(cost) && cost > 0 ? Math.round(cost * 100) : 0)
      }, 0), 0)
    return {
      dentist: dentist.name,
      dentistId: dentist.id,
      status: dentist.status,
      appointments: rows.length,
      completedAppointments: rows.filter((appointment) => appointment.status === 'Completed').length,
      cancelledAppointments: rows.filter((appointment) => appointment.status === 'Cancelled').length,
      treatmentPlans: dentistPlans.length,
      completedPlans: dentistPlans.filter((plan) => plan.status === 'Completed').length,
      completedProcedures,
      treatmentValueCents: treatmentValue,
      averageAppointmentsPerDay: appointmentDays.size ? rows.length / appointmentDays.size : 0,
    }
  })
}

function buildInventory(data, range) {
  const allItems = data.inventoryItems || []
  const batches = data.inventoryBatches || []
  const items = allItems.filter((item) => item.status !== 'Inactive').map((item) => {
    const itemBatches = batches.filter((batch) => batch.itemId === item.id && safeQuantity(batch.quantity) > 0)
    const stockQuantity = itemBatches.reduce((sum, batch) => sum + safeQuantity(batch.quantity), 0)
    const availableQuantity = itemBatches.filter((batch) => batch.batchStatus !== 'Expired')
      .reduce((sum, batch) => sum + safeQuantity(batch.quantity), 0)
    return { ...item, stockQuantity, availableQuantity, batchCount: itemBatches.length }
  })
  const movements = (data.inventoryMovements || []).filter((movement) => isInDateRange(movement.date, range))
  const today = localDateKey(new Date())
  const in30 = localDateKey(addDays(new Date(), 30))
  const in60 = localDateKey(addDays(new Date(), 60))
  const expiring = batches.filter((batch) => batch.quantity > 0 && batch.expirationDate && batch.expirationDate >= today && batch.expirationDate <= in60)
  const expired = batches.filter((batch) => batch.quantity > 0 && batch.expirationDate && batch.expirationDate < today)
  const usage = movements.filter((movement) => movement.type === 'Usage')
  const categoryQuantities = [...groupBy(items, (item) => item.category || 'Uncategorized', (item) => item.stockQuantity)]
    .map(([category, quantity]) => ({ category, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
  const movementTrend = [...groupBy(movements, (movement) => trendBucket(movement.date, range), (movement) => movement.type === 'Usage' ? -safeQuantity(movement.quantity) : safeQuantity(movement.quantity))]
    .map(([date, quantity]) => ({ date, quantity }))
    .sort((a, b) => a.date.localeCompare(b.date))
  return {
    items,
    batches,
    movements,
    usage,
    totalItems: items.length,
    totalQuantity: items.reduce((sum, item) => sum + item.stockQuantity, 0),
    lowStock: items.filter((item) => item.availableQuantity <= safeQuantity(item.minimumStock)),
    outOfStock: items.filter((item) => item.availableQuantity <= 0),
    expired,
    expiring,
    expiringWithin30: expiring.filter((batch) => batch.expirationDate <= in30),
    valuation: items.reduce((sum, item) => {
      const cost = Number(item.purchaseCost)
      return sum + (Number.isFinite(cost) && cost > 0 ? Math.round(cost * 100 * item.stockQuantity) : 0)
    }, 0),
    usageQuantity: usage.reduce((sum, movement) => sum + safeQuantity(movement.quantity), 0),
    categoryQuantities,
    movementTrend,
    suppliers: data.suppliers || [],
  }
}

export function calculateReports(data, range, appointmentFilters = {}, frequency = 'Auto') {
  const appointments = buildAppointments(data, range, appointmentFilters)
  return {
    financial: buildFinancial(data, range, frequency),
    appointments,
    patients: buildPatients(data, range, appointments.rows),
    dentists: buildDentists(data, range, appointments),
    inventory: buildInventory(data, range),
  }
}
