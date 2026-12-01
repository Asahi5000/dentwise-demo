const PREFIX = 'dentwise_dev'
const paymentMethods = ['Cash', 'Bank Transfer', 'E-wallet', 'Card', 'Other']
const paymentRoles = ['Admin', 'Receptionist', 'Dentist', 'Dental Assistant', 'Patient']
const inventoryRoles = ['Admin', 'Receptionist', 'Dentist', 'Dental Assistant', 'Patient']
const reportRoles = ['Admin', 'Receptionist', 'Dentist', 'Dental Assistant', 'Patient']
const inventoryCategories = [
  'Dental Materials',
  'Dental Instruments',
  'PPE and Safety Supplies',
  'Sterilization Supplies',
  'Cleaning Supplies',
  'Office Supplies',
  'Equipment and Accessories',
  'Medicines and Anesthetics',
]

const dentists = [
  { id: 'dentist-1', name: 'Dr. Amelia Carter', specialty: 'General Dentistry', color: '#3b82f6', schedule: { 1: ['09:00', '17:00'], 2: ['09:00', '17:00'], 3: ['09:00', '17:00'], 4: ['09:00', '17:00'], 5: ['09:00', '15:00'], 6: ['09:00', '13:00'] }, breaks: [{ from: '12:00', to: '13:00' }] },
  { id: 'dentist-2', name: 'Dr. Liam Rivera', specialty: 'Orthodontics', color: '#8b5cf6', schedule: { 1: ['08:00', '16:00'], 2: ['08:00', '16:00'], 3: ['08:00', '16:00'], 4: ['08:00', '16:00'], 5: ['08:00', '14:00'] }, breaks: [{ from: '11:30', to: '12:00' }] },
  { id: 'dentist-3', name: 'Dr. Noah Wilson', specialty: 'Oral Surgery', color: '#10b981', schedule: { 1: ['10:00', '18:00'], 2: ['10:00', '18:00'], 3: ['10:00', '18:00'], 4: ['10:00', '18:00'], 5: ['10:00', '16:00'] }, breaks: [{ from: '13:00', to: '14:00' }] },
]

const services = [
  { id: 'service-1', name: 'Dental Cleaning', duration: 45, price: 850 },
  { id: 'service-2', name: 'Root Canal', duration: 90, price: 3200 },
  { id: 'service-3', name: 'Consultation', duration: 30, price: 500 },
  { id: 'service-4', name: 'Teeth Whitening', duration: 60, price: 2400 },
  { id: 'service-5', name: 'Dental Filling', duration: 45, price: 1200 },
  { id: 'service-6', name: 'Tooth Extraction', duration: 60, price: 1800 },
]

function today(offset = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

function seed() {
  const existing = localStorage.getItem(`${PREFIX}:initialized`)
  if (existing) return
  localStorage.setItem(`${PREFIX}:patients`, JSON.stringify([
    { id: 'patient-1', name: 'Maria Santos', email: 'maria.santos@example.com', phone: '+63 917 555 0101', birthDate: '1992-04-18', gender: 'Female', address: 'Makati City', notes: 'Prefers morning appointments.', createdAt: today(-40) },
    { id: 'patient-2', name: 'James Wilson', email: 'james.wilson@example.com', phone: '+63 917 555 0102', birthDate: '1988-09-03', gender: 'Male', address: 'Taguig City', notes: '', createdAt: today(-25) },
    { id: 'patient-3', name: 'Sophia Chen', email: 'sophia.chen@example.com', phone: '+63 917 555 0103', birthDate: '1995-12-11', gender: 'Female', address: 'Pasig City', notes: 'Sensitive teeth.', createdAt: today(-18) },
    { id: 'patient-4', name: 'Robert Brown', email: 'robert.brown@example.com', phone: '+63 917 555 0104', birthDate: '1979-01-27', gender: 'Male', address: 'Quezon City', notes: '', createdAt: today(-12) },
  ]))
  localStorage.setItem(`${PREFIX}:appointments`, JSON.stringify([
    { id: 'appointment-1', patientId: 'patient-1', dentistId: 'dentist-1', serviceIds: ['service-1'], date: today(), startTime: '09:00', duration: 45, status: 'Confirmed', notes: 'Routine cleaning', history: [{ status: 'Pending', at: new Date().toISOString(), note: 'Appointment created' }, { status: 'Confirmed', at: new Date().toISOString(), note: 'Appointment confirmed' }] },
    { id: 'appointment-2', patientId: 'patient-2', dentistId: 'dentist-1', serviceIds: ['service-2'], date: today(), startTime: '10:30', duration: 90, status: 'Checked In', notes: 'Follow-up', history: [{ status: 'Pending', at: new Date().toISOString(), note: 'Appointment created' }, { status: 'Confirmed', at: new Date().toISOString(), note: 'Appointment confirmed' }, { status: 'Checked In', at: new Date().toISOString(), note: 'Patient checked in' }] },
    { id: 'appointment-3', patientId: 'patient-3', dentistId: 'dentist-2', serviceIds: ['service-3'], date: today(), startTime: '11:30', duration: 30, status: 'In Progress', notes: '', history: [{ status: 'Pending', at: new Date().toISOString(), note: 'Appointment created' }, { status: 'In Progress', at: new Date().toISOString(), note: 'Dentist started the appointment' }] },
    { id: 'appointment-4', patientId: 'patient-4', dentistId: 'dentist-1', serviceIds: ['service-4'], date: today(), startTime: '13:30', duration: 60, status: 'Completed', notes: '', history: [{ status: 'Pending', at: new Date().toISOString(), note: 'Appointment created' }, { status: 'Completed', at: new Date().toISOString(), note: 'Appointment completed' }] },
  ]))
  localStorage.setItem(`${PREFIX}:queue`, JSON.stringify([
    { id: 'queue-1', queueNumber: 'DW-001', date: today(), patientId: 'patient-3', appointmentId: 'appointment-3', dentistId: 'dentist-2', serviceIds: ['service-3'], appointmentTime: '11:30', status: 'Serving', walkIn: false, checkedInAt: new Date().toISOString(), calledAt: new Date().toISOString(), startedAt: new Date().toISOString(), completedAt: null, history: [{ status: 'Waiting', at: new Date().toISOString(), note: 'Patient checked in' }, { status: 'Serving', at: new Date().toISOString(), note: 'Treatment started' }] },
    { id: 'queue-2', queueNumber: 'DW-002', date: today(), patientId: 'patient-1', appointmentId: 'appointment-1', dentistId: 'dentist-1', serviceIds: ['service-1'], appointmentTime: '09:00', status: 'Waiting', walkIn: false, checkedInAt: new Date().toISOString(), calledAt: null, startedAt: null, completedAt: null, history: [{ status: 'Waiting', at: new Date().toISOString(), note: 'Patient checked in' }] },
    { id: 'queue-3', queueNumber: 'DW-003', date: today(), patientId: 'patient-2', appointmentId: 'appointment-2', dentistId: 'dentist-1', serviceIds: ['service-2'], appointmentTime: '10:30', status: 'Waiting', walkIn: false, checkedInAt: new Date().toISOString(), calledAt: null, startedAt: null, completedAt: null, history: [{ status: 'Waiting', at: new Date().toISOString(), note: 'Patient checked in' }] },
  ]))
  localStorage.setItem(`${PREFIX}:initialized`, 'true')
}

function read(key, fallback = []) {
  seed()
  const value = localStorage.getItem(`${PREFIX}:${key}`)
  return value ? JSON.parse(value) : fallback
}

function write(key, value) {
  localStorage.setItem(`${PREFIX}:${key}`, JSON.stringify(value))
  return value
}

function writeQueueEntry(entries, queueId, status, note) {
  const entry = entries.find((item) => item.id === queueId)
  if (!entry) throw new Error('Queue entry not found')
  const now = new Date().toISOString()
  const updated = {
    ...entry,
    status,
    calledAt: status === 'Called' ? now : entry.calledAt,
    startedAt: status === 'Serving' ? now : entry.startedAt,
    completedAt: status === 'Completed' ? now : entry.completedAt,
    history: [...entry.history, { status, at: now, note: note || `Queue status changed to ${status}` }],
  }
  write('queue', entries.map((item) => item.id === queueId ? updated : item))
  return updated
}

function dateKey(date = new Date()) {
  return date.toISOString().slice(0, 10)
}

function isValidDateKey(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

function nextQueueNumber(entries, date) {
  const dateEntries = entries.filter((entry) => entry.date === date)
  const used = new Set(dateEntries.map((entry) => entry.queueNumber))
  for (let number = 1; number < 10000; number += 1) {
    const queueNumber = `DW-${String(number).padStart(3, '0')}`
    if (!used.has(queueNumber)) return queueNumber
  }
  throw new Error('Queue number limit reached')
}

function nextYearlyReference(prefix, year, entries) {
  const used = new Set(entries.map((entry) => entry.referenceNumber))
  for (let number = 1; number <= 9999; number += 1) {
    const referenceNumber = `${prefix}-${year}-${String(number).padStart(4, '0')}`
    if (!used.has(referenceNumber)) return referenceNumber
  }
  throw new Error(`${prefix} reference limit reached for ${year}`)
}

export function developmentData() {
  seed()
  if (!localStorage.getItem(`${PREFIX}:prescriptions`)) {
    localStorage.setItem(`${PREFIX}:prescriptions`, JSON.stringify([
      {
        id: 'prescription-1',
        referenceNumber: 'RX-2026-0001',
        patientId: 'patient-1',
        dentistId: 'dentist-1',
        recordId: 'record-1',
        date: today(),
        status: 'Issued',
        diagnosisOrTreatment: 'Sensitivity review (fictional demo)',
        dentistNotes: 'Fictional demonstration record.',
        cancellationReason: '',
        createdAt: new Date().toISOString(),
        issuedAt: new Date().toISOString(),
        medications: [
          { id: 'med-1', name: 'Fictional Demo Gel', strength: '1%', route: 'Topical', dosage: 'Apply as directed by the dentist', frequency: 'Once daily', duration: '7 days', quantity: '1 tube', instructions: 'Demo instructional text only.' },
        ],
      },
    ]))
  }
  if (!localStorage.getItem(`${PREFIX}:dental_records`)) {
    localStorage.setItem(`${PREFIX}:dental_records`, JSON.stringify([
      {
        id: 'record-1',
        patientId: 'patient-1',
        date: today(),
        dentistId: 'dentist-1',
        chiefComplaint: 'Sensitivity in the upper right molar.',
        medicalHistory: 'No significant medical history.',
        allergies: 'Penicillin',
        findings: 'Localised enamel wear and mild gingival inflammation.',
        assessment: 'Likely dentine hypersensitivity.',
        diagnosis: 'Pulpal health appears normal.',
        toothFindings: [{ tooth: '16', finding: 'Enamel wear', diagnosis: 'Dentine hypersensitivity' }],
        notes: 'Review after desensitising treatment.',
      },
    ]))
  }
  if (!localStorage.getItem(`${PREFIX}:treatment_plans`)) {
    localStorage.setItem(`${PREFIX}:treatment_plans`, JSON.stringify([
      {
        id: 'plan-1',
        patientId: 'patient-1',
        dentistId: 'dentist-1',
        title: 'Upper molar sensitivity care',
        date: today(),
        status: 'In Progress',
        procedures: [
          { id: 'procedure-1', tooth: '16', description: 'Desensitising restoration review', notes: 'Monitor sensitivity', cost: 1800, priority: 'High', plannedDate: today(), status: 'In Progress' },
          { id: 'procedure-2', tooth: '17', description: 'Preventive cleaning', notes: 'Use low-abrasion polish', cost: 850, priority: 'Normal', plannedDate: today(7), status: 'Planned' },
        ],
      },
    ]))
  }
  if (!localStorage.getItem(`${PREFIX}:dentists`)) {
    localStorage.setItem(`${PREFIX}:dentists`, JSON.stringify(dentists))
  }
  if (!localStorage.getItem(`${PREFIX}:queue`)) {
    localStorage.setItem(`${PREFIX}:queue`, JSON.stringify([
      { id: 'queue-1', queueNumber: 'DW-001', date: today(), patientId: 'patient-3', appointmentId: 'appointment-3', dentistId: 'dentist-2', serviceIds: ['service-3'], appointmentTime: '11:30', status: 'Serving', walkIn: false, checkedInAt: new Date().toISOString(), calledAt: new Date().toISOString(), startedAt: new Date().toISOString(), completedAt: null, history: [{ status: 'Waiting', at: new Date().toISOString(), note: 'Patient checked in' }, { status: 'Serving', at: new Date().toISOString(), note: 'Treatment started' }] },
      { id: 'queue-2', queueNumber: 'DW-002', date: today(), patientId: 'patient-1', appointmentId: 'appointment-1', dentistId: 'dentist-1', serviceIds: ['service-1'], appointmentTime: '09:00', status: 'Waiting', walkIn: false, checkedInAt: new Date().toISOString(), calledAt: null, startedAt: null, completedAt: null, history: [{ status: 'Waiting', at: new Date().toISOString(), note: 'Patient checked in' }] },
      { id: 'queue-3', queueNumber: 'DW-003', date: today(), patientId: 'patient-2', appointmentId: 'appointment-2', dentistId: 'dentist-1', serviceIds: ['service-2'], appointmentTime: '10:30', status: 'Waiting', walkIn: false, checkedInAt: new Date().toISOString(), calledAt: null, startedAt: null, completedAt: null, history: [{ status: 'Waiting', at: new Date().toISOString(), note: 'Patient checked in' }] },
    ]))
  }
  for (const key of ['payments', 'payment_refunds', 'invoices']) {
    if (!localStorage.getItem(`${PREFIX}:${key}`)) localStorage.setItem(`${PREFIX}:${key}`, '[]')
  }
  if (!localStorage.getItem(`${PREFIX}:payment_role`)) localStorage.setItem(`${PREFIX}:payment_role`, 'Admin')
  if (!localStorage.getItem(`${PREFIX}:payment_patient_id`)) localStorage.setItem(`${PREFIX}:payment_patient_id`, 'patient-1')
  if (!localStorage.getItem(`${PREFIX}:inventory_suppliers`)) {
    localStorage.setItem(`${PREFIX}:inventory_suppliers`, JSON.stringify([
      { id: 'supplier-1', name: 'Northstar Dental Supply', contactPerson: 'Jamie Santos', phone: '+63 2 8555 0101', email: 'orders@northstar.example', address: 'Makati City', status: 'Active' },
      { id: 'supplier-2', name: 'SafeCare Clinic Goods', contactPerson: 'Taylor Reyes', phone: '+63 2 8555 0102', email: 'support@safecare.example', address: 'Pasig City', status: 'Active' },
    ]))
  }
  if (!localStorage.getItem(`${PREFIX}:inventory_items`)) {
    localStorage.setItem(`${PREFIX}:inventory_items`, JSON.stringify([
      { id: 'item-1', sku: 'MAT-COMP-01', name: 'Universal composite resin', category: 'Dental Materials', description: 'Fictional restorative material for demo use.', unit: 'syringe', minimumStock: 8, purchaseCost: 420, supplierId: 'supplier-1', storageLocation: 'Cabinet A · Shelf 2', status: 'Active' },
      { id: 'item-2', sku: 'PPE-GLV-01', name: 'Nitrile examination gloves', category: 'PPE and Safety Supplies', description: 'Fictional demo supply, medium size.', unit: 'box', minimumStock: 10, purchaseCost: 185, supplierId: 'supplier-2', storageLocation: 'PPE Room · Rack 1', status: 'Active' },
      { id: 'item-3', sku: 'STER-POUCH-01', name: 'Sterilization pouches', category: 'Sterilization Supplies', description: 'Fictional indicator pouch stock.', unit: 'pack', minimumStock: 5, purchaseCost: 260, supplierId: 'supplier-2', storageLocation: 'Sterilization · Shelf 1', status: 'Active' },
      { id: 'item-4', sku: 'MED-GEL-01', name: 'Topical anesthetic gel (demo)', category: 'Medicines and Anesthetics', description: 'Fictional inventory example only; not a prescribing recommendation.', unit: 'tube', minimumStock: 4, purchaseCost: 310, supplierId: 'supplier-1', storageLocation: 'Locked Cabinet · Bin 3', status: 'Active' },
      { id: 'item-5', sku: 'INST-MIR-01', name: 'Mouth mirror set', category: 'Dental Instruments', description: 'Reusable demo instruments.', unit: 'set', minimumStock: 3, purchaseCost: 640, supplierId: 'supplier-1', storageLocation: 'Instrument Room · Drawer 2', status: 'Active' },
    ]))
  }
  if (!localStorage.getItem(`${PREFIX}:inventory_batches`)) {
    localStorage.setItem(`${PREFIX}:inventory_batches`, JSON.stringify([
      { id: 'batch-1a', itemId: 'item-1', lotNumber: 'COMP-2601-A', quantity: 12, purchaseDate: today(-20), expirationDate: today(20), supplierId: 'supplier-1', status: 'Active' },
      { id: 'batch-1b', itemId: 'item-1', lotNumber: 'COMP-2602-B', quantity: 8, purchaseDate: today(-5), expirationDate: today(100), supplierId: 'supplier-1', status: 'Active' },
      { id: 'batch-2a', itemId: 'item-2', lotNumber: 'GLOVE-2602', quantity: 24, purchaseDate: today(-15), expirationDate: '', supplierId: 'supplier-2', status: 'Active' },
      { id: 'batch-3a', itemId: 'item-3', lotNumber: 'POUCH-2601', quantity: 5, purchaseDate: today(-40), expirationDate: today(-2), supplierId: 'supplier-2', status: 'Active' },
      { id: 'batch-4a', itemId: 'item-4', lotNumber: 'GEL-2602-A', quantity: 2, purchaseDate: today(-10), expirationDate: today(50), supplierId: 'supplier-1', status: 'Active' },
      { id: 'batch-5a', itemId: 'item-5', lotNumber: 'MIR-REUSABLE', quantity: 4, purchaseDate: today(-100), expirationDate: '', supplierId: 'supplier-1', status: 'Active' },
    ]))
  }
  if (!localStorage.getItem(`${PREFIX}:inventory_movements`)) {
    const seedMovements = [
      ['batch-1a', 'item-1', 12, today(-20), 'supplier-1'],
      ['batch-1b', 'item-1', 8, today(-5), 'supplier-1'],
      ['batch-2a', 'item-2', 24, today(-15), 'supplier-2'],
      ['batch-3a', 'item-3', 5, today(-40), 'supplier-2'],
      ['batch-4a', 'item-4', 2, today(-10), 'supplier-1'],
      ['batch-5a', 'item-5', 4, today(-100), 'supplier-1'],
    ].map(([batchId, itemId, quantity, date, supplierId], index) => ({
      id: `inventory-seed-movement-${index + 1}`,
      transactionId: `inventory-seed-receipt-${index + 1}`,
      batchId, itemId, quantity, date, supplierId, type: 'Received',
      staffMember: 'Inventory Demo', reason: 'Fictional opening stock for demo',
      patientId: '', procedureId: '', treatmentPlanId: '', requestId: '',
      createdAt: new Date(`${date}T12:00:00.000Z`).toISOString(),
    }))
    localStorage.setItem(`${PREFIX}:inventory_movements`, JSON.stringify(seedMovements))
  }
  if (!localStorage.getItem(`${PREFIX}:inventory_requests`)) localStorage.setItem(`${PREFIX}:inventory_requests`, '[]')
  if (!localStorage.getItem(`${PREFIX}:inventory_role`)) localStorage.setItem(`${PREFIX}:inventory_role`, 'Admin')
  if (!localStorage.getItem(`${PREFIX}:reports_role`)) localStorage.setItem(`${PREFIX}:reports_role`, 'Admin')
  if (!localStorage.getItem(`${PREFIX}:reports_dentist_id`)) localStorage.setItem(`${PREFIX}:reports_dentist_id`, 'dentist-1')

  const getPaymentRole = () => localStorage.getItem(`${PREFIX}:payment_role`) || 'Admin'
  const getPaymentPatientId = () => localStorage.getItem(`${PREFIX}:payment_patient_id`) || 'patient-1'
  const getPaymentDentistId = () => localStorage.getItem(`${PREFIX}:payment_dentist_id`) || 'dentist-1'
  const requirePaymentRole = (allowedRoles, action) => {
    const role = getPaymentRole()
    if (!allowedRoles.includes(role)) throw new Error(`You do not have permission to ${action}`)
    return role
  }
  const getInvoicePaidCents = (invoiceId) => {
    const payments = read('payments').filter((payment) =>
      payment.invoiceId === invoiceId && ['Completed', 'Refunded'].includes(payment.status)
    )
    const gross = payments.reduce((sum, payment) => sum + payment.amountCents, 0)
    const refunded = read('payment_refunds')
      .filter((refund) => refund.status === 'Completed' && payments.some((payment) => payment.id === refund.paymentId))
      .reduce((sum, refund) => sum + refund.amountCents, 0)
    return gross - refunded
  }
  const getInvoiceBalanceCents = (invoice) => Math.max(0, invoice.totalCents - getInvoicePaidCents(invoice.id))
  const updateInvoiceStatus = (invoiceId) => {
    const invoices = read('invoices')
    const invoice = invoices.find((item) => item.id === invoiceId)
    if (!invoice) return
    const balanceCents = getInvoiceBalanceCents(invoice)
    const paidCents = invoice.totalCents - balanceCents
    write('invoices', invoices.map((item) => item.id === invoiceId ? {
      ...item,
      paidCents,
      balanceCents,
      status: balanceCents === 0 ? 'Paid' : paidCents > 0 ? 'Partially Paid' : 'Unpaid',
      updatedAt: new Date().toISOString(),
      history: [...(item.history || []), { action: 'Invoice allocation status updated', status: balanceCents === 0 ? 'Paid' : paidCents > 0 ? 'Partially Paid' : 'Unpaid', at: new Date().toISOString() }],
    } : item))
  }
  const ensureInvoiceForPlan = (planId, patientId) => {
    const plans = read('treatment_plans')
    const plan = plans.find((item) => item.id === planId)
    if (!plan) throw new Error('Treatment plan not found')
    if (plan.patientId !== patientId) throw new Error('Treatment plan does not belong to this patient')
    let invoices = read('invoices')
    const existing = invoices.find((invoice) => invoice.treatmentPlanId === planId)
    if (existing) return existing
    const totalCents = plan.procedures.reduce((sum, procedure) => {
      const cost = Number(procedure.cost || 0)
      if (!Number.isFinite(cost) || cost < 0 || !Number.isSafeInteger(Math.round(cost * 100))) {
        throw new Error('Treatment plan contains an invalid procedure cost')
      }
      return sum + Math.round(cost * 100)
    }, 0)
    if (!Number.isSafeInteger(totalCents) || totalCents <= 0) throw new Error('Treatment plan must have a positive estimated value')
    const year = new Date().getFullYear()
    const referenceNumber = nextYearlyReference('INV', year, invoices)
    const invoice = {
      id: `invoice-${crypto.randomUUID()}`,
      referenceNumber,
      patientId,
      treatmentPlanId: plan.id,
      description: plan.title,
      totalCents,
      paidCents: 0,
      balanceCents: totalCents,
      status: 'Unpaid',
      createdAt: new Date().toISOString(),
      history: [{ action: 'Invoice created from treatment plan estimate', at: new Date().toISOString() }],
    }
    invoices = [...invoices, invoice]
    write('invoices', invoices)
    return invoice
  }
  const getInventoryRole = () => {
    const role = localStorage.getItem(`${PREFIX}:inventory_role`) || 'Admin'
    return inventoryRoles.includes(role) ? role : 'Admin'
  }
  const requireInventoryRole = (allowedRoles, action) => {
    const role = getInventoryRole()
    if (!allowedRoles.includes(role)) throw new Error(`You do not have permission to ${action}`)
    return role
  }
  const inventoryItems = () => read('inventory_items')
  const inventoryBatches = () => read('inventory_batches')
  const inventorySuppliers = () => read('inventory_suppliers')
  const inventoryItemView = (item) => {
    const batches = inventoryBatches().filter((batch) => batch.itemId === item.id && batch.quantity > 0)
    const stockQuantity = batches.reduce((sum, batch) => sum + batch.quantity, 0)
    const availableQuantity = batches.filter((batch) => !batch.expirationDate || batch.expirationDate >= dateKey()).reduce((sum, batch) => sum + batch.quantity, 0)
    return { ...item, stockQuantity, availableQuantity, batchCount: batches.length, supplierName: inventorySuppliers().find((supplier) => supplier.id === item.supplierId)?.name || 'Unassigned' }
  }
  const saveInventoryMovement = (movement) => {
    const movements = read('inventory_movements')
    const saved = { ...movement, id: `movement-${crypto.randomUUID()}`, transactionId: movement.transactionId || `invtx-${crypto.randomUUID()}`, createdAt: new Date().toISOString() }
    return write('inventory_movements', [...movements, saved])
  }
  const validateInventoryQuantity = (quantity, label = 'Quantity') => {
    if (!Number.isSafeInteger(quantity) || quantity <= 0) throw new Error(`${label} must be a positive whole number`)
  }
  const validateInventoryDate = (value, label) => {
    if (!isValidDateKey(value)) throw new Error(`Enter a valid ${label}`)
  }
  const getBatchStatus = (batch) => {
    if (batch.quantity <= 0) return 'Depleted'
    if (batch.expirationDate && batch.expirationDate < dateKey()) return 'Expired'
    return 'Active'
  }
  const deductInventory = (itemId, quantity, details) => {
    validateInventoryQuantity(quantity)
    if (!details.staffMember?.trim()) throw new Error('Responsible staff member is required')
    validateInventoryDate(details.date, 'transaction date')
    const items = inventoryItems()
    const item = items.find((entry) => entry.id === itemId)
    if (!item || item.status !== 'Active') throw new Error('Select an active inventory item')
    let batches = inventoryBatches()
    const candidates = batches
      .filter((batch) => batch.itemId === itemId && batch.quantity > 0 && (!batch.expirationDate || batch.expirationDate >= dateKey()))
      .sort((a, b) => (a.expirationDate || '9999-12-31').localeCompare(b.expirationDate || '9999-12-31') || a.purchaseDate.localeCompare(b.purchaseDate))
    const available = candidates.reduce((sum, batch) => sum + batch.quantity, 0)
    if (available < quantity) throw new Error(`Insufficient unexpired stock. Available: ${available} ${item.unit}`)
    let remaining = quantity
    const transactionId = `invtx-${crypto.randomUUID()}`
    const movements = []
    for (const batch of candidates) {
      if (!remaining) break
      const taken = Math.min(batch.quantity, remaining)
      remaining -= taken
      batches = batches.map((entry) => entry.id === batch.id ? { ...entry, quantity: entry.quantity - taken } : entry)
      movements.push({
        itemId, batchId: batch.id, type: details.type, quantity: taken, date: details.date,
        staffMember: details.staffMember.trim(), reason: details.reason.trim(),
        patientId: details.patientId || '', procedureId: details.procedureId || '',
        treatmentPlanId: details.treatmentPlanId || '',
        requestId: details.requestId || '', transactionId, notes: details.notes?.trim() || '',
        createdAt: new Date().toISOString(),
      })
    }
    write('inventory_batches', batches)
    write('inventory_movements', [...read('inventory_movements'), ...movements.map((movement) => ({ ...movement, id: `movement-${crypto.randomUUID()}` }))])
    return movements
  }
  const validateInventoryBatch = (payload, itemId, quantity) => {
    validateInventoryQuantity(quantity)
    if (!payload.lotNumber?.trim()) throw new Error('Batch or lot number is required')
    validateInventoryDate(payload.purchaseDate, 'purchase date')
    if (payload.expirationDate) validateInventoryDate(payload.expirationDate, 'expiration date')
    if (payload.expirationDate && payload.expirationDate < payload.purchaseDate) throw new Error('Expiration date cannot be before purchase date')
    const duplicate = inventoryBatches().some((batch) =>
      batch.itemId === itemId && batch.lotNumber.toLowerCase() === payload.lotNumber.trim().toLowerCase()
    )
    if (duplicate) throw new Error('That batch or lot number already exists for this item')
  }
  const receiveInventory = (payload, type = 'Received') => {
    const role = requireInventoryRole(['Admin', 'Dental Assistant'], 'receive inventory')
    validateInventoryDate(payload.date || dateKey(), 'transaction date')
    if (!payload.staffMember?.trim()) throw new Error('Responsible staff member is required')
    const item = inventoryItems().find((entry) => entry.id === payload.itemId && entry.status === 'Active')
    if (!item) throw new Error('Select an active inventory item')
    validateInventoryBatch(payload, item.id, payload.quantity)
    const supplierId = payload.supplierId || item.supplierId
    if (supplierId && !inventorySuppliers().some((supplier) => supplier.id === supplierId && supplier.status === 'Active')) throw new Error('Select an active supplier')
    if (!payload.staffMember?.trim()) throw new Error('Responsible staff member is required')
    const batch = {
      id: `batch-${crypto.randomUUID()}`, itemId: item.id, lotNumber: payload.lotNumber.trim(),
      quantity: payload.quantity, purchaseDate: payload.purchaseDate, expirationDate: payload.expirationDate || '',
      supplierId: supplierId || '', status: 'Active',
    }
    write('inventory_batches', [...inventoryBatches(), batch])
    saveInventoryMovement({
      itemId: item.id, batchId: batch.id, type, quantity: payload.quantity, date: payload.date || dateKey(),
      staffMember: payload.staffMember.trim(), reason: payload.reason?.trim() || (type === 'Return' ? 'Returned stock' : 'Stock received'),
      patientId: '', procedureId: '', supplierId: batch.supplierId, notes: payload.notes?.trim() || '', byRole: role,
    })
    return batch
  }
  const getReportsRole = () => {
    const role = localStorage.getItem(`${PREFIX}:reports_role`) || 'Admin'
    return reportRoles.includes(role) ? role : 'Admin'
  }
  const requireReportsRole = (allowedRoles, action) => {
    const role = getReportsRole()
    if (!allowedRoles.includes(role)) throw new Error(`You do not have permission to ${action}`)
    return role
  }
  const getReportsDentistId = () => {
    const id = localStorage.getItem(`${PREFIX}:reports_dentist_id`) || 'dentist-1'
    return read('dentists').some((dentist) => dentist.id === id) ? id : (read('dentists')[0]?.id || '')
  }
  const reportAppointment = (appointment) => ({
    id: appointment.id,
    date: appointment.date,
    status: appointment.status,
    dentistId: appointment.dentistId,
    patientId: appointment.patientId,
    serviceIds: appointment.serviceIds || [],
    startTime: appointment.startTime || '',
    history: (appointment.history || []).map((event) => ({
      status: event.status,
      at: event.at,
      reschedule: /reschedul/i.test(event.note || ''),
    })),
  })
  const getReportsData = () => {
    const role = requireReportsRole(['Admin', 'Receptionist', 'Dentist', 'Dental Assistant'], 'view clinic reports')
    const allAppointments = read('appointments').map(reportAppointment)
    const safePatients = read('patients').map((patient) => ({
      id: patient.id,
      gender: patient.gender || 'Unspecified',
      createdAt: patient.createdAt || '',
    }))
    const safeDentists = read('dentists').map((dentist) => ({
      id: dentist.id,
      name: dentist.name,
      specialty: dentist.specialty || '',
      status: dentist.status || 'Active',
    }))
    const common = {
      role,
      services,
      appointments: allAppointments,
      dentists: safeDentists,
      queue: read('queue').map((entry) => ({
        id: entry.id,
        date: entry.date,
        status: entry.status,
        dentistId: entry.dentistId,
        walkIn: Boolean(entry.walkIn),
      })),
    }

    if (role === 'Receptionist') {
      return { ...common, patients: safePatients }
    }

    if (role === 'Dentist') {
      const dentistId = getReportsDentistId()
      const dentistAppointments = allAppointments.filter((appointment) => appointment.dentistId === dentistId)
      const dentistPlans = read('treatment_plans').filter((plan) => plan.dentistId === dentistId)
      const dentistPatientIds = new Set([
        ...dentistAppointments.map((appointment) => appointment.patientId),
        ...dentistPlans.map((plan) => plan.patientId),
      ])
      return {
        ...common,
        dentistId,
        appointments: dentistAppointments,
        queue: common.queue.filter((entry) => entry.dentistId === dentistId),
        dentists: safeDentists.filter((dentist) => dentist.id === dentistId),
        patients: safePatients.filter((patient) => dentistPatientIds.has(patient.id)),
        treatmentPlans: dentistPlans.map(({ id, patientId, dentistId: planDentistId, title, date, status, procedures }) => ({
            id, patientId, dentistId: planDentistId, title, date, status,
            procedures: (procedures || []).map(({ id: procedureId, description, cost, status: procedureStatus, plannedDate }) => ({
              id: procedureId, description, cost, status: procedureStatus, plannedDate,
            })),
          })),
        dentalRecords: read('dental_records')
          .filter((record) => record.dentistId === dentistId)
          .map(({ id, patientId, dentistId: recordDentistId, date }) => ({ id, patientId, dentistId: recordDentistId, date })),
      }
    }

    if (role === 'Dental Assistant') {
      return {
        ...common,
        appointments: allAppointments.map(({ patientId: _patientId, ...appointment }) => appointment),
        inventoryItems: inventoryItems().map(inventoryItemView),
        inventoryBatches: inventoryBatches().map((batch) => ({ ...batch, batchStatus: getBatchStatus(batch) })),
        inventoryMovements: read('inventory_movements').map((movement) => {
          const { patientId: _patientId, procedureId: _procedureId, treatmentPlanId: _treatmentPlanId, ...safeMovement } = movement
          return safeMovement
        }),
        suppliers: inventorySuppliers().map(({ id, name, status }) => ({ id, name, status })),
      }
    }

    const invoices = read('invoices').map((invoice) => ({
      ...invoice,
      balanceCents: getInvoiceBalanceCents(invoice),
      paidCents: invoice.totalCents - getInvoiceBalanceCents(invoice),
    }))
    return {
      ...common,
      patients: safePatients,
      payments: read('payments').map(({ id, patientId, invoiceId, treatmentPlanId, date, method, amountCents, status, createdAt, refundedCents }) => ({
        id, patientId, invoiceId, treatmentPlanId, date, method, amountCents, status, createdAt, refundedCents,
      })),
      refunds: read('payment_refunds').map(({ id, paymentId, referenceNumber, amountCents, date, status, refundedBy }) => ({
        id, paymentId, referenceNumber, amountCents, date, status, refundedBy,
      })),
      invoices,
      treatmentPlans: read('treatment_plans').map(({ id, patientId, dentistId, title, date, status, procedures }) => ({
        id, patientId, dentistId, title, date, status,
        procedures: (procedures || []).map(({ id: procedureId, description, cost, status: procedureStatus, plannedDate }) => ({
          id: procedureId, description, cost, status: procedureStatus, plannedDate,
        })),
      })),
      prescriptions: read('prescriptions').map(({ id, patientId, dentistId, date, status }) => ({ id, patientId, dentistId, date, status })),
      dentalRecords: read('dental_records').map(({ id, patientId, dentistId, date }) => ({ id, patientId, dentistId, date })),
      inventoryItems: inventoryItems().map(inventoryItemView),
      inventoryBatches: inventoryBatches().map((batch) => ({ ...batch, batchStatus: getBatchStatus(batch) })),
      inventoryMovements: read('inventory_movements'),
      suppliers: inventorySuppliers().map(({ id, name, status }) => ({ id, name, status })),
    }
  }

  return {
    getReportsRole,
    setReportsRole: (role) => {
      if (!reportRoles.includes(role)) throw new Error('Invalid reports role')
      localStorage.setItem(`${PREFIX}:reports_role`, role)
    },
    getReportsDentistId,
    setReportsDentistId: (dentistId) => {
      requireReportsRole(['Admin'], 'change the demo dentist identity')
      if (!read('dentists').some((dentist) => dentist.id === dentistId)) throw new Error('Dentist not found')
      localStorage.setItem(`${PREFIX}:reports_dentist_id`, dentistId)
    },
    getReportsData,
    inventoryCategories,
    getInventoryRole,
    setInventoryRole: (role) => {
      if (!inventoryRoles.includes(role)) throw new Error('Invalid inventory role')
      localStorage.setItem(`${PREFIX}:inventory_role`, role)
    },
    getInventoryItems: () => {
      const role = requireInventoryRole(['Admin', 'Receptionist', 'Dentist', 'Dental Assistant'], 'view inventory availability')
      const items = inventoryItems().map(inventoryItemView)
      return role === 'Admin' || role === 'Dental Assistant' ? items : items.map((item) => ({
        id: item.id,
        sku: item.sku,
        name: item.name,
        category: item.category,
        unit: item.unit,
        minimumStock: item.minimumStock,
        storageLocation: item.storageLocation,
        status: item.status,
        stockQuantity: item.stockQuantity,
        availableQuantity: item.availableQuantity,
        batchCount: item.batchCount,
      }))
    },
    saveInventoryItem: (item) => {
      requireInventoryRole(['Admin'], 'manage inventory items')
      if (!item.sku?.trim() || !item.name?.trim()) throw new Error('SKU and item name are required')
      if (!inventoryCategories.includes(item.category)) throw new Error('Select a valid inventory category')
      if (!item.unit?.trim()) throw new Error('Unit of measurement is required')
      if (!Number.isSafeInteger(item.minimumStock) || item.minimumStock < 0) throw new Error('Minimum stock must be a non-negative whole number')
      if (!Number.isFinite(item.purchaseCost) || item.purchaseCost < 0) throw new Error('Purchase cost must be a non-negative amount')
      if (!['Active', 'Inactive'].includes(item.status || 'Active')) throw new Error('Select a valid item status')
      const allItems = inventoryItems()
      if (allItems.some((entry) => entry.id !== item.id && entry.sku.toLowerCase() === item.sku.trim().toLowerCase())) throw new Error('An item with that SKU already exists')
      if (item.supplierId && !inventorySuppliers().some((supplier) => supplier.id === item.supplierId)) throw new Error('Supplier not found')
      const existing = item.id ? allItems.find((entry) => entry.id === item.id) : null
      if (item.id && !existing) throw new Error('Inventory item not found')
      const saved = {
        ...existing, ...item, id: existing?.id || `item-${crypto.randomUUID()}`,
        sku: item.sku.trim(), name: item.name.trim(), description: item.description?.trim() || '',
        unit: item.unit.trim(), storageLocation: item.storageLocation?.trim() || '',
        supplierId: item.supplierId || '', status: item.status || 'Active',
      }
      write('inventory_items', existing ? allItems.map((entry) => entry.id === saved.id ? saved : entry) : [...allItems, saved])
      return inventoryItemView(saved)
    },
    setInventoryItemStatus: (itemId, status) => {
      requireInventoryRole(['Admin'], 'change inventory item status')
      if (!['Active', 'Inactive'].includes(status)) throw new Error('Invalid inventory item status')
      const items = inventoryItems()
      if (!items.some((item) => item.id === itemId)) throw new Error('Inventory item not found')
      return write('inventory_items', items.map((item) => item.id === itemId ? { ...item, status } : item))
    },
    getInventoryBatches: (itemId) => {
      requireInventoryRole(['Admin', 'Dentist', 'Dental Assistant'], 'view inventory batches')
      return inventoryBatches().filter((batch) => !itemId || batch.itemId === itemId)
        .map((batch) => ({ ...batch, batchStatus: getBatchStatus(batch), supplierName: inventorySuppliers().find((supplier) => supplier.id === batch.supplierId)?.name || 'Unassigned' }))
    },
    receiveInventoryStock: (payload) => receiveInventory(payload),
    returnInventoryStock: (payload) => receiveInventory(payload, 'Return'),
    adjustInventoryStock: (payload) => {
      requireInventoryRole(['Admin'], 'adjust inventory stock')
      if (!Number.isSafeInteger(payload.quantity) || payload.quantity === 0) throw new Error('Adjustment quantity must be a non-zero whole number')
      if (!payload.reason?.trim()) throw new Error('A reason is required for stock adjustments')
      if (!payload.staffMember?.trim()) throw new Error('Responsible staff member is required')
      validateInventoryDate(payload.date, 'transaction date')
      const item = inventoryItems().find((entry) => entry.id === payload.itemId && entry.status === 'Active')
      if (!item) throw new Error('Select an active inventory item')
      if (payload.quantity > 0) {
        return receiveInventory({ ...payload, quantity: payload.quantity, lotNumber: payload.lotNumber, purchaseDate: payload.purchaseDate || payload.date, expirationDate: payload.expirationDate || '' }, 'Adjustment')
      }
      const quantity = Math.abs(payload.quantity)
      let batches = inventoryBatches()
      const candidates = batches.filter((batch) => batch.itemId === item.id && batch.quantity > 0)
        .sort((a, b) => (a.expirationDate || '9999-12-31').localeCompare(b.expirationDate || '9999-12-31'))
      if (candidates.reduce((sum, batch) => sum + batch.quantity, 0) < quantity) throw new Error('Adjustment cannot reduce stock below zero')
      let remaining = quantity
      const transactionId = `invtx-${crypto.randomUUID()}`
      const movements = []
      for (const batch of candidates) {
        if (!remaining) break
        const taken = Math.min(batch.quantity, remaining)
        remaining -= taken
        batches = batches.map((entry) => entry.id === batch.id ? { ...entry, quantity: entry.quantity - taken } : entry)
        movements.push({ id: `movement-${crypto.randomUUID()}`, transactionId, itemId: item.id, batchId: batch.id, type: 'Adjustment', quantity: taken, date: payload.date, staffMember: payload.staffMember.trim(), reason: payload.reason.trim(), patientId: '', procedureId: '', notes: payload.notes?.trim() || '', createdAt: new Date().toISOString() })
      }
      write('inventory_batches', batches)
      write('inventory_movements', [...read('inventory_movements'), ...movements])
      return movements
    },
    recordInventoryUsage: (payload) => {
      requireInventoryRole(['Admin'], 'record direct stock usage')
      if (!payload.reason?.trim()) throw new Error('Usage reason is required')
      validateInventoryDate(payload.date, 'usage date')
      if (payload.patientId && !read('patients').some((patient) => patient.id === payload.patientId)) throw new Error('Patient not found')
      if (payload.treatmentPlanId) {
        const plan = read('treatment_plans').find((entry) => entry.id === payload.treatmentPlanId && entry.patientId === payload.patientId)
        if (!plan) throw new Error('Select a treatment plan belonging to the related patient')
        if (payload.procedureId && !plan.procedures.some((procedure) => procedure.id === payload.procedureId)) throw new Error('Select a procedure belonging to the treatment plan')
      } else if (payload.procedureId) throw new Error('Select a treatment plan before linking a procedure')
      return deductInventory(payload.itemId, payload.quantity, { ...payload, type: 'Usage' })
    },
    recordInventoryDamage: (payload) => {
      requireInventoryRole(['Admin', 'Dental Assistant'], 'record damaged or expired stock')
      if (!['Damaged', 'Expired'].includes(payload.type)) throw new Error('Select damaged or expired stock')
      if (!payload.reason?.trim()) throw new Error('A reason is required')
      validateInventoryDate(payload.date, 'transaction date')
      validateInventoryQuantity(payload.quantity)
      const batches = inventoryBatches()
      const batch = batches.find((entry) => entry.id === payload.batchId && entry.itemId === payload.itemId)
      if (!batch || batch.quantity < payload.quantity) throw new Error('Batch not found or quantity exceeds its stock')
      if (!payload.staffMember?.trim()) throw new Error('Responsible staff member is required')
      if (payload.type === 'Expired' && (!batch.expirationDate || batch.expirationDate > payload.date)) throw new Error('Only batches expired on or before the transaction date can be recorded as expired')
      const item = inventoryItems().find((entry) => entry.id === payload.itemId)
      if (!item) throw new Error('Inventory item not found')
      write('inventory_batches', batches.map((entry) => entry.id === batch.id ? { ...entry, quantity: entry.quantity - payload.quantity } : entry))
      return saveInventoryMovement({ itemId: item.id, batchId: batch.id, type: payload.type, quantity: payload.quantity, date: payload.date, staffMember: payload.staffMember.trim(), reason: payload.reason.trim(), patientId: '', procedureId: '', notes: payload.notes?.trim() || '' })
    },
    getInventoryDashboard: () => {
      const role = requireInventoryRole(['Admin', 'Receptionist', 'Dentist', 'Dental Assistant'], 'view inventory dashboard')
      const items = inventoryItems().filter((item) => item.status === 'Active').map(inventoryItemView)
      const batches = inventoryBatches().filter((batch) => batch.quantity > 0)
      const in30 = dateKey(new Date(Date.now() + 30 * 86400000))
      const in60 = dateKey(new Date(Date.now() + 60 * 86400000))
      const expiringSoon = batches.filter((batch) => batch.expirationDate && batch.expirationDate >= dateKey() && batch.expirationDate <= in30)
      const expiring60 = batches.filter((batch) => batch.expirationDate && batch.expirationDate > in30 && batch.expirationDate <= in60)
      const expired = batches.filter((batch) => batch.expirationDate && batch.expirationDate < dateKey())
      const movements = read('inventory_movements')
      const categories = inventoryCategories.map((category) => ({ category, count: items.filter((item) => item.category === category).length }))
      return {
        itemCount: items.length,
        stockQuantity: items.reduce((sum, item) => sum + item.stockQuantity, 0),
        lowStockCount: items.filter((item) => item.availableQuantity <= item.minimumStock).length,
        outOfStockCount: items.filter((item) => item.availableQuantity === 0).length,
        expiringSoonCount: expiringSoon.length,
        expiring60Count: expiring60.length,
        expiredCount: expired.length,
        expiringSoon: role === 'Receptionist' ? [] : expiringSoon,
        expiring60: role === 'Receptionist' ? [] : expiring60,
        expired: role === 'Receptionist' ? [] : expired,
        categories,
        recentMovements: ['Admin', 'Dental Assistant'].includes(role)
          ? [...movements].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8)
          : [],
      }
    },
    getInventoryMovements: () => {
      requireInventoryRole(['Admin', 'Dental Assistant'], 'view stock movement history')
      return [...read('inventory_movements')].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    },
    getInventoryReports: () => {
      requireInventoryRole(['Admin'], 'view inventory reports')
      const items = inventoryItems().map(inventoryItemView)
      const batches = inventoryBatches().map((batch) => ({ ...batch, batchStatus: getBatchStatus(batch) }))
      return {
        stock: items,
        lowStock: items.filter((item) => item.availableQuantity <= item.minimumStock),
        expirations: batches.filter((batch) => batch.expirationDate).sort((a, b) => a.expirationDate.localeCompare(b.expirationDate)),
        movements: [...read('inventory_movements')].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
        usage: read('inventory_movements').filter((movement) => movement.type === 'Usage'),
        valuation: items.reduce((sum, item) => sum + item.stockQuantity * item.purchaseCost, 0),
        supplierHistory: read('inventory_movements').filter((movement) => movement.supplierId),
      }
    },
    getInventorySuppliers: () => {
      const role = requireInventoryRole(['Admin', 'Dental Assistant'], 'view supplier directory')
      if (role === 'Dental Assistant') {
        return inventorySuppliers().map(({ id, name, status }) => ({ id, name, status }))
      }
      return inventorySuppliers().map((supplier) => ({
        ...supplier,
        suppliedItems: inventoryItems().filter((item) => item.supplierId === supplier.id).map((item) => item.name),
        receivingCount: read('inventory_movements').filter((movement) => movement.supplierId === supplier.id && ['Received', 'Return'].includes(movement.type)).length,
      }))
    },
    saveInventorySupplier: (supplier) => {
      requireInventoryRole(['Admin'], 'manage suppliers')
      if (!supplier.name?.trim() || !supplier.contactPerson?.trim() || !supplier.phone?.trim() || !supplier.email?.trim() || !supplier.address?.trim()) throw new Error('Complete all required supplier details')
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supplier.email.trim())) throw new Error('Enter a valid supplier email address')
      if (!['Active', 'Inactive'].includes(supplier.status || 'Active')) throw new Error('Select a valid supplier status')
      const suppliers = inventorySuppliers()
      const existing = supplier.id ? suppliers.find((entry) => entry.id === supplier.id) : null
      if (supplier.id && !existing) throw new Error('Supplier not found')
      if (suppliers.some((entry) => entry.id !== supplier.id && entry.name.toLowerCase() === supplier.name.trim().toLowerCase())) throw new Error('A supplier with that name already exists')
      const saved = { ...existing, ...supplier, id: existing?.id || `supplier-${crypto.randomUUID()}`, name: supplier.name.trim(), contactPerson: supplier.contactPerson.trim(), phone: supplier.phone.trim(), email: supplier.email.trim(), address: supplier.address.trim(), status: supplier.status || 'Active' }
      write('inventory_suppliers', existing ? suppliers.map((entry) => entry.id === saved.id ? saved : entry) : [...suppliers, saved])
      return saved
    },
    setInventorySupplierStatus: (supplierId, status) => {
      requireInventoryRole(['Admin'], 'change supplier status')
      if (!['Active', 'Inactive'].includes(status)) throw new Error('Invalid supplier status')
      const suppliers = inventorySuppliers()
      if (!suppliers.some((supplier) => supplier.id === supplierId)) throw new Error('Supplier not found')
      return write('inventory_suppliers', suppliers.map((supplier) => supplier.id === supplierId ? { ...supplier, status } : supplier))
    },
    getInventoryRequests: () => {
      const role = requireInventoryRole(['Admin', 'Dentist', 'Dental Assistant'], 'view stock requests')
      const requests = read('inventory_requests')
      return role === 'Dentist' ? requests.filter((request) => request.status === 'Pending' && request.requesterRole === 'Dentist') : requests
    },
    requestInventoryUsage: (request) => {
      const role = requireInventoryRole(['Admin', 'Dentist'], 'request stock usage')
      const item = inventoryItems().find((entry) => entry.id === request.itemId && entry.status === 'Active')
      if (!item) throw new Error('Select an active inventory item')
      validateInventoryQuantity(request.quantity)
      validateInventoryDate(request.date, 'request date')
      if (!request.staffMember?.trim() || !request.reason?.trim()) throw new Error('Staff member and usage reason are required')
      if (request.patientId && !read('patients').some((patient) => patient.id === request.patientId)) throw new Error('Patient not found')
      if (request.treatmentPlanId) {
        const plan = read('treatment_plans').find((entry) => entry.id === request.treatmentPlanId && entry.patientId === request.patientId)
        if (!plan) throw new Error('Select a treatment plan belonging to the related patient')
        if (request.procedureId && !plan.procedures.some((procedure) => procedure.id === request.procedureId)) throw new Error('Select a procedure belonging to the treatment plan')
      } else if (request.procedureId) throw new Error('Select a treatment plan before linking a procedure')
      const all = read('inventory_requests')
      const saved = { ...request, id: `request-${crypto.randomUUID()}`, requesterRole: role, status: 'Pending', staffMember: request.staffMember.trim(), reason: request.reason.trim(), requestedAt: new Date().toISOString() }
      write('inventory_requests', [...all, saved])
      return saved
    },
    authorizeInventoryRequest: (requestId) => {
      requireInventoryRole(['Admin'], 'authorize stock usage requests')
      const requests = read('inventory_requests')
      const request = requests.find((entry) => entry.id === requestId && entry.status === 'Pending')
      if (!request) throw new Error('Pending stock request not found')
      const available = inventoryBatches()
        .filter((batch) => batch.itemId === request.itemId && batch.quantity > 0 && (!batch.expirationDate || batch.expirationDate >= dateKey()))
        .reduce((sum, batch) => sum + batch.quantity, 0)
      if (available < request.quantity) throw new Error(`Insufficient unexpired stock to authorize this request. Available: ${available}`)
      return write('inventory_requests', requests.map((request) => request.id === requestId ? { ...request, status: 'Authorized', authorizedAt: new Date().toISOString() } : request))
    },
    fulfillInventoryRequest: (requestId, staffMember) => {
      requireInventoryRole(['Admin', 'Dental Assistant'], 'fulfill authorized stock requests')
      if (!staffMember?.trim()) throw new Error('Responsible staff member is required')
      const requests = read('inventory_requests')
      const request = requests.find((entry) => entry.id === requestId && entry.status === 'Authorized')
      if (!request) throw new Error('Authorized stock request not found')
      const movements = deductInventory(request.itemId, request.quantity, { type: 'Usage', date: request.date, staffMember: staffMember.trim(), reason: request.reason, patientId: request.patientId, treatmentPlanId: request.treatmentPlanId, procedureId: request.procedureId, requestId: request.id })
      write('inventory_requests', requests.map((entry) => entry.id === request.id ? { ...entry, status: 'Fulfilled', fulfilledAt: new Date().toISOString(), fulfilledBy: staffMember.trim() } : entry))
      return movements
    },
    getPrescriptionRole: () => localStorage.getItem(`${PREFIX}:prescription_role`) || 'Admin',
    setPrescriptionRole: (role) => localStorage.setItem(`${PREFIX}:prescription_role`, role),
    getDentists: () => read('dentists'),
    saveDentist: (dentist) => {
      if (!dentist.name?.trim()) throw new Error('Dentist name is required')
      if (!dentist.specialty?.trim()) throw new Error('Specialty is required')
      const currentDentists = read('dentists')
      const duplicateEmail = dentist.email?.trim() && currentDentists.some((item) =>
        item.id !== dentist.id && item.email?.toLowerCase() === dentist.email.trim().toLowerCase()
      )
      if (duplicateEmail) throw new Error('A dentist with this email already exists')
      const existing = dentist.id ? currentDentists.find((item) => item.id === dentist.id) : null
      const saved = existing
        ? { ...existing, ...dentist, name: dentist.name.trim(), specialty: dentist.specialty.trim(), email: dentist.email?.trim() || '', phone: dentist.phone?.trim() || '', licenseNumber: dentist.licenseNumber?.trim() || '' }
        : { ...dentist, id: `dentist-${crypto.randomUUID()}`, name: dentist.name.trim(), specialty: dentist.specialty.trim(), email: dentist.email?.trim() || '', phone: dentist.phone?.trim() || '', licenseNumber: dentist.licenseNumber?.trim() || '', status: dentist.status || 'Active', schedule: dentist.schedule || {}, breaks: dentist.breaks || [] }
      if (dentist.id && !existing) throw new Error('Dentist not found')
      write('dentists', existing ? currentDentists.map((item) => item.id === saved.id ? saved : item) : [...currentDentists, saved])
      return saved
    },
    setDentistStatus: (dentistId, status) => {
      if (!['Active', 'Inactive'].includes(status)) throw new Error('Invalid dentist status')
      const currentDentists = read('dentists')
      if (!currentDentists.some((item) => item.id === dentistId)) throw new Error('Dentist not found')
      return write('dentists', currentDentists.map((dentist) =>
        dentist.id === dentistId ? { ...dentist, status } : dentist
      ))
    },
    saveDentistSchedule: (dentistId, schedule, breaks) => {
      const currentDentists = read('dentists')
      if (!currentDentists.some((dentist) => dentist.id === dentistId)) throw new Error('Dentist not found')
      const saved = currentDentists.map((dentist) =>
        dentist.id === dentistId ? { ...dentist, schedule, breaks } : dentist
      )
      write('dentists', saved)
      return saved
    },
    services,
    getPatients: () => read('patients'),
    savePatient: (patient) => {
      const patients = read('patients')
      const existing = patient.id ? patients.find((item) => item.id === patient.id) : null
      const saved = existing
        ? { ...existing, ...patient }
        : { ...patient, id: `patient-${crypto.randomUUID()}`, createdAt: today() }
      write('patients', existing ? patients.map((item) => item.id === saved.id ? saved : item) : [...patients, saved])
      return saved
    },
    deletePatient: (id) => write('patients', read('patients').filter((patient) => patient.id !== id)),
    getAppointments: () => read('appointments'),
    getPaymentRole,
    setPaymentRole: (role) => {
      if (!paymentRoles.includes(role)) throw new Error('Invalid payment role')
      localStorage.setItem(`${PREFIX}:payment_role`, role)
    },
    getPaymentPatientId: () => localStorage.getItem(`${PREFIX}:payment_patient_id`) || 'patient-1',
    setPaymentPatientId: (patientId) => {
      requirePaymentRole(['Admin'], 'change the demo patient identity')
      if (!read('patients').some((patient) => patient.id === patientId)) throw new Error('Patient not found')
      localStorage.setItem(`${PREFIX}:payment_patient_id`, patientId)
    },
    getPaymentDentistId,
    setPaymentDentistId: (dentistId) => {
      requirePaymentRole(['Admin'], 'change the demo dentist identity')
      if (!read('dentists').some((dentist) => dentist.id === dentistId)) throw new Error('Dentist not found')
      localStorage.setItem(`${PREFIX}:payment_dentist_id`, dentistId)
    },
    getDentistPatientIds: () => {
      requirePaymentRole(['Dentist'], 'view assigned patients')
      const dentistId = getPaymentDentistId()
      const appointmentPatientIds = read('appointments').filter((appointment) => appointment.dentistId === dentistId).map((appointment) => appointment.patientId)
      const planPatientIds = read('treatment_plans').filter((plan) => plan.dentistId === dentistId).map((plan) => plan.patientId)
      return [...new Set([...appointmentPatientIds, ...planPatientIds])]
    },
    getPaymentInvoices: (patientId = null) => {
      const role = requirePaymentRole(['Admin', 'Receptionist', 'Patient'], 'view invoices')
      const scopedPatientId = role === 'Patient' ? getPaymentPatientId() : patientId
      if (role === 'Patient' && patientId && patientId !== scopedPatientId) throw new Error('You can only view your own invoices')
      return read('invoices')
        .filter((invoice) => !scopedPatientId || invoice.patientId === scopedPatientId)
        .map((invoice) => ({ ...invoice, paidCents: invoice.totalCents - getInvoiceBalanceCents(invoice), balanceCents: getInvoiceBalanceCents(invoice) }))
    },
    getPayments: (patientId = null) => {
      const role = requirePaymentRole(['Admin', 'Receptionist', 'Patient'], 'view payment transactions')
      const scopedPatientId = role === 'Patient' ? getPaymentPatientId() : patientId
      if (role === 'Patient' && patientId && patientId !== scopedPatientId) throw new Error('You can only view your own payment records')
      const refunds = read('payment_refunds')
      return read('payments')
        .filter((payment) => !scopedPatientId || payment.patientId === scopedPatientId)
        .map((payment) => {
          const visibleHistory = role === 'Receptionist'
            ? payment.history.map((event) => {
              const visibleEvent = { ...event }
              delete visibleEvent.reason
              return visibleEvent
            })
            : payment.history
          return {
            ...payment,
            history: visibleHistory,
            refundedCents: refunds.filter((refund) => refund.paymentId === payment.id && refund.status === 'Completed').reduce((sum, refund) => sum + refund.amountCents, 0),
          }
        })
    },
    getPaymentRefunds: (paymentId) => {
      const role = requirePaymentRole(['Admin', 'Patient'], 'view refund details')
      const payment = read('payments').find((item) => item.id === paymentId)
      if (!payment) throw new Error('Payment not found')
      if (role === 'Patient' && payment.patientId !== getPaymentPatientId()) {
        throw new Error('You can only view your own refund details')
      }
      return read('payment_refunds').filter((refund) => refund.paymentId === paymentId)
    },
    getAllPaymentRefunds: () => {
      requirePaymentRole(['Admin'], 'view refund records')
      return read('payment_refunds')
    },
    getPatientPaymentSummary: (patientId) => {
      const role = requirePaymentRole(['Admin', 'Receptionist', 'Dentist', 'Patient'], 'view patient payment summaries')
      if (role === 'Patient' && patientId !== getPaymentPatientId()) {
        throw new Error('You can only view your own payment summary')
      }
      if (role === 'Dentist') {
        const dentistId = getPaymentDentistId()
        const isAssigned = read('appointments').some((appointment) => appointment.patientId === patientId && appointment.dentistId === dentistId) ||
          read('treatment_plans').some((plan) => plan.patientId === patientId && plan.dentistId === dentistId)
        if (!isAssigned) throw new Error('You can only view payment summaries for your patients')
      }
      const payments = read('payments').filter((payment) => payment.patientId === patientId && ['Completed', 'Refunded'].includes(payment.status))
      const grossCents = payments.reduce((sum, payment) => sum + payment.amountCents, 0)
      const refunds = read('payment_refunds').filter((refund) =>
        refund.status === 'Completed' && payments.some((payment) => payment.id === refund.paymentId)
      )
      const refundedCents = refunds.reduce((sum, refund) => sum + refund.amountCents, 0)
      const invoices = read('invoices').filter((invoice) => invoice.patientId === patientId)
      return {
        paidCents: Math.max(0, grossCents - refundedCents),
        outstandingCents: invoices.reduce((sum, invoice) => sum + getInvoiceBalanceCents(invoice), 0),
        transactionCount: read('payments').filter((payment) => payment.patientId === patientId).length,
      }
    },
    getPaymentDashboardSummary: () => {
      requirePaymentRole(['Admin', 'Receptionist'], 'view the payment dashboard')
      const payments = read('payments')
      const refunds = read('payment_refunds').filter((refund) => refund.status === 'Completed')
      const todayDate = dateKey()
      const monthPrefix = todayDate.slice(0, 7)
      const collectionStatuses = ['Completed', 'Refunded']
      const collectedPayments = payments.filter((payment) => collectionStatuses.includes(payment.status))
      const sumPayments = (items) => items.reduce((sum, payment) => sum + payment.amountCents, 0)
      const sumRefunds = (items) => items.reduce((sum, refund) => sum + refund.amountCents, 0)
      const methodBreakdown = paymentMethods.map((method) => {
        const methodPayments = collectedPayments.filter((payment) => payment.method === method)
        const paymentIds = new Set(methodPayments.map((payment) => payment.id))
        return {
          method,
          amountCents: Math.max(0, sumPayments(methodPayments) - sumRefunds(refunds.filter((refund) => paymentIds.has(refund.paymentId)))),
          count: methodPayments.length,
        }
      })
      const invoices = read('invoices')
      return {
        totalCollectedCents: Math.max(0, sumPayments(collectedPayments) - sumRefunds(refunds)),
        todayCollectedCents: Math.max(0, sumPayments(collectedPayments.filter((payment) => payment.date === todayDate)) - sumRefunds(refunds.filter((refund) => refund.date === todayDate))),
        monthlyCollectedCents: Math.max(0, sumPayments(collectedPayments.filter((payment) => payment.date.startsWith(monthPrefix))) - sumRefunds(refunds.filter((refund) => refund.date.startsWith(monthPrefix)))),
        outstandingCents: invoices.reduce((sum, invoice) => sum + getInvoiceBalanceCents(invoice), 0),
        transactionCount: payments.length,
        methodBreakdown,
        recentPayments: [...payments].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8).map((payment) => ({
          id: payment.id,
          referenceNumber: payment.referenceNumber,
          patientId: payment.patientId,
          invoiceId: payment.invoiceId,
          date: payment.date,
          method: payment.method,
          amountCents: payment.amountCents,
          status: payment.status,
        })),
      }
    },
    savePayment: (payment) => {
      requirePaymentRole(['Admin', 'Receptionist'], 'record payments')
      if (!payment.patientId || !read('patients').some((patient) => patient.id === payment.patientId)) throw new Error('Select a valid patient')
      if (!isValidDateKey(payment.date)) throw new Error('Enter a valid payment date')
      if (!Number.isSafeInteger(payment.amountCents) || payment.amountCents <= 0) throw new Error('Payment amount must be a positive amount in centavos')
      if (!paymentMethods.includes(payment.method)) throw new Error('Select a valid payment method')
      if (!['Completed', 'Pending', 'Failed', 'Cancelled'].includes(payment.status || 'Completed')) throw new Error('Select a valid initial payment status')
      if (!payment.receivedBy?.trim()) throw new Error('Enter the staff member who received the payment')

      const payments = read('payments')
      const invoices = read('invoices')
      let invoice = payment.invoiceId ? invoices.find((item) => item.id === payment.invoiceId) : null
      if (payment.invoiceId && !invoice) throw new Error('Invoice not found')
      if (!invoice && payment.treatmentPlanId) invoice = ensureInvoiceForPlan(payment.treatmentPlanId, payment.patientId)
      if (invoice && invoice.patientId !== payment.patientId) throw new Error('Invoice does not belong to this patient')
      if (invoice && payment.treatmentPlanId && invoice.treatmentPlanId !== payment.treatmentPlanId) throw new Error('Invoice and treatment plan do not match')
      if (invoice && (payment.status || 'Completed') === 'Completed' && payment.amountCents > getInvoiceBalanceCents(invoice)) {
        throw new Error('Payment exceeds the invoice balance')
      }
      const year = payment.date.slice(0, 4)
      const referenceNumber = nextYearlyReference('PAY', year, payments)
      const now = new Date().toISOString()
      const saved = {
        ...payment,
        id: `payment-${crypto.randomUUID()}`,
        referenceNumber,
        invoiceId: invoice?.id || null,
        treatmentPlanId: payment.treatmentPlanId || invoice?.treatmentPlanId || null,
        amountCents: payment.amountCents,
        status: payment.status || 'Completed',
        transactionReference: payment.transactionReference?.trim() || '',
        receivedBy: payment.receivedBy.trim(),
        notes: payment.notes?.trim() || '',
        createdAt: now,
        updatedAt: now,
        history: [{ action: 'Payment recorded', status: payment.status || 'Completed', at: now, by: payment.receivedBy.trim() }],
      }
      write('payments', [...payments, saved])
      if (invoice && saved.status === 'Completed') updateInvoiceStatus(invoice.id)
      return saved
    },
    updatePaymentStatus: (paymentId, status, note = '') => {
      requirePaymentRole(['Admin', 'Receptionist'], 'update payment status')
      if (!['Completed', 'Pending', 'Failed', 'Cancelled'].includes(status)) throw new Error('Invalid payment status')
      const payments = read('payments')
      const existing = payments.find((payment) => payment.id === paymentId)
      if (!existing) throw new Error('Payment not found')
      if (existing.status !== 'Pending' || status === 'Pending') throw new Error('Only pending payments can transition to a final status')
      if (status === 'Completed' && existing.invoiceId) {
        const invoice = read('invoices').find((item) => item.id === existing.invoiceId)
        if (!invoice || existing.amountCents > getInvoiceBalanceCents(invoice)) throw new Error('Payment exceeds the remaining invoice balance')
      }
      const at = new Date().toISOString()
      const updated = { ...existing, status, updatedAt: at, history: [...existing.history, { action: 'Payment status changed', status, at, by: localStorage.getItem(`${PREFIX}:payment_received_by`) || 'Authorized staff', note: note.trim() }] }
      write('payments', payments.map((payment) => payment.id === paymentId ? updated : payment))
      if (updated.invoiceId && status === 'Completed') updateInvoiceStatus(updated.invoiceId)
      return updated
    },
    refundPayment: ({ paymentId, amountCents, date, reason, refundedBy }) => {
      requirePaymentRole(['Admin'], 'refund payments')
      if (!Number.isSafeInteger(amountCents) || amountCents <= 0) throw new Error('Refund amount must be a positive amount in centavos')
      if (!isValidDateKey(date)) throw new Error('Enter a valid refund date')
      if (!reason?.trim()) throw new Error('A refund reason is required')
      if (!refundedBy?.trim()) throw new Error('Enter the staff member responsible for the refund')
      const payments = read('payments')
      const existing = payments.find((payment) => payment.id === paymentId)
      if (!existing) throw new Error('Payment not found')
      if (!['Completed', 'Refunded'].includes(existing.status)) throw new Error('Only completed payments can be refunded')
      const refunds = read('payment_refunds')
      const alreadyRefunded = refunds.filter((refund) => refund.paymentId === paymentId && refund.status === 'Completed').reduce((sum, refund) => sum + refund.amountCents, 0)
      if (amountCents > existing.amountCents - alreadyRefunded) throw new Error('Refund exceeds the remaining refundable amount')
      const at = new Date().toISOString()
      const refund = {
        id: `refund-${crypto.randomUUID()}`,
        paymentId,
        referenceNumber: `REF-${existing.referenceNumber}-${String(refunds.filter((item) => item.paymentId === paymentId).length + 1).padStart(2, '0')}`,
        amountCents,
        date,
        reason: reason.trim(),
        refundedBy: refundedBy.trim(),
        status: 'Completed',
        createdAt: at,
      }
      write('payment_refunds', [...refunds, refund])
      const refundedTotal = alreadyRefunded + amountCents
      const updated = {
        ...existing,
        status: refundedTotal === existing.amountCents ? 'Refunded' : existing.status,
        updatedAt: at,
        history: [...existing.history, { action: 'Refund recorded', refundId: refund.id, amountCents, at, by: refundedBy.trim(), reason: reason.trim() }],
      }
      write('payments', payments.map((payment) => payment.id === paymentId ? updated : payment))
      if (existing.invoiceId) updateInvoiceStatus(existing.invoiceId)
      return refund
    },
    getOdontogram: (patientId) => read('odontograms').find((chart) => chart.patientId === patientId) || null,
    getDentalRecords: (patientId) => {
      const records = read('dental_records')
      return patientId ? records.filter((record) => record.patientId === patientId) : records
    },
    saveDentalRecord: (record) => {
      const records = read('dental_records')
      const existing = record.id ? records.find((item) => item.id === record.id) : null
      const saved = existing
        ? { ...existing, ...record, updatedAt: new Date().toISOString() }
        : { ...record, id: `record-${crypto.randomUUID()}`, createdAt: new Date().toISOString() }
      write('dental_records', existing ? records.map((item) => item.id === saved.id ? saved : item) : [...records, saved])
      return saved
    },
    getTreatmentPlans: (patientId) => {
      const plans = read('treatment_plans')
      return patientId ? plans.filter((plan) => plan.patientId === patientId) : plans
    },
    saveTreatmentPlan: (plan) => {
      const plans = read('treatment_plans')
      const existing = plan.id ? plans.find((item) => item.id === plan.id) : null
      const saved = existing
        ? { ...existing, ...plan, updatedAt: new Date().toISOString() }
        : { ...plan, id: `plan-${crypto.randomUUID()}`, createdAt: new Date().toISOString() }
      write('treatment_plans', existing ? plans.map((item) => item.id === saved.id ? saved : item) : [...plans, saved])
      return saved
    },
    getPrescriptions: (role = 'Admin', patientId = null) => {
      const allowedRead = ['Admin', 'Dentist', 'Dental Assistant', 'Patient'].includes(role)
      if (!allowedRead) throw new Error('You do not have permission to view prescriptions')
      const prescriptions = read('prescriptions')
      if (role === 'Patient') {
        return prescriptions.filter((prescription) => prescription.patientId === patientId && prescription.status === 'Issued')
      }
      return patientId ? prescriptions.filter((prescription) => prescription.patientId === patientId) : prescriptions
    },
    savePrescription: (prescription, role = 'Admin') => {
      if (!['Admin', 'Dentist'].includes(role)) throw new Error('You do not have permission to create or edit prescriptions')
      if (!prescription.patientId) throw new Error('A patient is required')
      if (!prescription.dentistId) throw new Error('A prescribing dentist is required')
      if (!prescription.date) throw new Error('A prescription date is required')
      if (!prescription.medications?.length) throw new Error('Add at least one medication')
      if (prescription.medications.some((medication) =>
        !medication.name.trim() ||
        !medication.strength.trim() ||
        !medication.route.trim() ||
        !medication.dosage.trim() ||
        !medication.frequency.trim() ||
        !medication.duration.trim() ||
        !medication.quantity.trim()
      )) throw new Error('Complete all required medication fields')

      const prescriptions = read('prescriptions')
      const existing = prescription.id ? prescriptions.find((item) => item.id === prescription.id) : null
      if (existing?.status === 'Issued' && prescription.status !== 'Cancelled') {
        throw new Error('Issued prescriptions cannot be edited. Preserve the historical record.')
      }
      if (existing?.status === 'Cancelled') {
        throw new Error('Cancelled prescriptions cannot be edited')
      }

      if (!existing) {
        const year = prescription.date.slice(0, 4)
        const referenceNumber = `RX-${year}-${String(prescriptions.length + 1).padStart(4, '0')}`
        const saved = {
          ...prescription,
          id: `prescription-${crypto.randomUUID()}`,
          referenceNumber,
          status: prescription.status || 'Draft',
          createdAt: new Date().toISOString(),
          issuedAt: prescription.status === 'Issued' ? new Date().toISOString() : null,
          medications: prescription.medications.map((medication) => ({
            ...medication,
            id: medication.id || `med-${crypto.randomUUID()}`,
          })),
        }
        write('prescriptions', [...prescriptions, saved])
        return saved
      }

      const saved = {
        ...existing,
        ...prescription,
        status: prescription.status || existing.status,
        medications: prescription.medications,
        issuedAt: prescription.status === 'Issued' && !existing.issuedAt ? new Date().toISOString() : existing.issuedAt,
      }
      write('prescriptions', prescriptions.map((item) => item.id === saved.id ? saved : item))
      return saved
    },
    cancelPrescription: (prescriptionId, reason, role = 'Admin') => {
      if (!['Admin', 'Dentist'].includes(role)) throw new Error('You do not have permission to cancel prescriptions')
      if (!reason?.trim()) throw new Error('A cancellation reason is required')
      const prescriptions = read('prescriptions')
      const existing = prescriptions.find((item) => item.id === prescriptionId)
      if (!existing) throw new Error('Prescription not found')
      if (existing.status === 'Cancelled') throw new Error('Prescription is already cancelled')
      const cancelled = {
        ...existing,
        status: 'Cancelled',
        cancellationReason: reason.trim(),
        cancelledAt: new Date().toISOString(),
      }
      write('prescriptions', prescriptions.map((item) => item.id === prescriptionId ? cancelled : item))
      return cancelled
    },
    saveOdontogram: (patientId, teeth, notes) => {
      const charts = read('odontograms')
      const existing = charts.find((chart) => chart.patientId === patientId)
      const chart = { patientId, teeth, notes, updatedAt: new Date().toISOString() }
      write('odontograms', existing ? charts.map((item) => item.patientId === patientId ? chart : item) : [...charts, chart])
      return chart
    },
    getQueueEntries: () => read('queue'),
    checkInAppointment: (appointmentId) => {
      const entries = read('queue')
      const appointment = read('appointments').find((item) => item.id === appointmentId)
      if (!appointment) throw new Error('Appointment not found')
      if (!['Confirmed', 'Checked In', 'Pending'].includes(appointment.status)) {
        throw new Error('Only confirmed or pending appointments can be checked in')
      }
      if (entries.some((entry) => entry.appointmentId === appointmentId && entry.date === dateKey() && !['Cancelled', 'Completed'].includes(entry.status))) {
        throw new Error('This appointment is already checked in')
      }
      const entry = {
        id: `queue-${crypto.randomUUID()}`,
        queueNumber: nextQueueNumber(entries, dateKey()),
        date: dateKey(),
        patientId: appointment.patientId,
        appointmentId,
        dentistId: appointment.dentistId,
        serviceIds: appointment.serviceIds,
        appointmentTime: appointment.startTime,
        status: 'Waiting',
        walkIn: false,
        checkedInAt: new Date().toISOString(),
        calledAt: null,
        startedAt: null,
        completedAt: null,
        history: [{ status: 'Waiting', at: new Date().toISOString(), note: 'Patient checked in' }],
      }
      write('queue', [...entries, entry])
      const appointments = read('appointments').map((item) =>
        item.id === appointmentId
          ? { ...item, status: 'Checked In', history: [...item.history, { status: 'Checked In', at: new Date().toISOString(), note: 'Patient checked in for queue' }] }
          : item
      )
      write('appointments', appointments)
      return entry
    },
    checkInWalkIn: ({ patientId, dentistId, serviceIds }) => {
      if (!patientId || !dentistId || !serviceIds?.length) throw new Error('Patient, dentist, and service are required')
      const entries = read('queue')
      const entry = {
        id: `queue-${crypto.randomUUID()}`,
        queueNumber: nextQueueNumber(entries, dateKey()),
        date: dateKey(),
        patientId,
        appointmentId: null,
        dentistId,
        serviceIds,
        appointmentTime: null,
        status: 'Waiting',
        walkIn: true,
        checkedInAt: new Date().toISOString(),
        calledAt: null,
        startedAt: null,
        completedAt: null,
        history: [{ status: 'Waiting', at: new Date().toISOString(), note: 'Walk-in patient added to queue' }],
      }
      write('queue', [...entries, entry])
      return entry
    },
    updateQueueEntry: (queueId, status, note) => {
      const entries = read('queue')
      const entry = entries.find((item) => item.id === queueId)
      if (!entry) throw new Error('Queue entry not found')
      if (entry.status === 'Cancelled' && status !== 'Waiting') throw new Error('Cancelled queue entries cannot be resumed')
      if (entry.status === 'Completed' && status !== 'Completed') throw new Error('Completed queue entries cannot be changed')
      const now = new Date().toISOString()
      const updated = {
        ...entry,
        status,
        calledAt: status === 'Called' ? now : entry.calledAt,
        startedAt: status === 'Serving' ? now : entry.startedAt,
        completedAt: status === 'Completed' ? now : entry.completedAt,
        history: [...entry.history, { status, at: now, note: note || `Queue status changed to ${status}` }],
      }
      write('queue', entries.map((item) => item.id === queueId ? updated : item))
      if (status === 'Completed' && entry.appointmentId) {
        const appointments = read('appointments').map((item) =>
          item.id === entry.appointmentId
            ? { ...item, status: 'Completed', history: [...item.history, { status: 'Completed', at: now, note: 'Appointment completed through queue' }] }
            : item
        )
        write('appointments', appointments)
      }
      return updated
    },
    callNextForDentist: (dentistId) => {
      const entries = read('queue')
      const todayEntries = entries.filter((entry) => entry.date === dateKey() && entry.dentistId === dentistId)
      const active = todayEntries
        .filter((entry) => ['Waiting', 'Skipped'].includes(entry.status))
        .sort((a, b) => a.queueNumber.localeCompare(b.queueNumber))
      if (!active.length) throw new Error('No waiting patients for this dentist')
      return writeQueueEntry(entries, active[0].id, 'Called', 'Reception called the next patient')
    },
    saveAppointment: (appointment) => {
      const appointments = read('appointments')
      const existing = appointment.id ? appointments.find((item) => item.id === appointment.id) : null
      const scheduleChanged = existing && (
        existing.date !== appointment.date ||
        existing.startTime !== appointment.startTime ||
        existing.dentistId !== appointment.dentistId
      )
      const historyDelta = scheduleChanged
        ? { ...appointment.historyDelta, status: appointment.status, at: appointment.historyDelta?.at || new Date().toISOString(), note: 'Appointment rescheduled' }
        : appointment.historyDelta
      const saved = existing
        ? { ...existing, ...appointment, history: [...existing.history, ...(historyDelta ? [historyDelta] : [])] }
        : { ...appointment, id: `appointment-${crypto.randomUUID()}`, history: [{ status: appointment.status, at: new Date().toISOString(), note: 'Appointment created' }] }
      delete saved.historyDelta
      write('appointments', existing ? appointments.map((item) => item.id === saved.id ? saved : item) : [...appointments, saved])
      return saved
    },
    deleteAppointment: (id) => write('appointments', read('appointments').filter((appointment) => appointment.id !== id)),
  }
}
