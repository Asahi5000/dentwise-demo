import { useMemo, useState } from 'react'
import { CalendarDays, Mail, Pencil, Phone, Plus, Printer, Search, Trash2, X } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { developmentData } from '../data/developmentData'
import { formatPeso, printPaymentReceipt } from '../utils/paymentReceipt'

export default function Patients() {
  const data = useMemo(() => developmentData(), [])
  const [patients, setPatients] = useState(() => data.getPatients())
  const [appointments] = useState(() => data.getAppointments())
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)

  const filtered = patients.filter((patient) =>
    `${patient.name} ${patient.email} ${patient.phone}`.toLowerCase().includes(search.toLowerCase())
  )

  function refresh() {
    setPatients(data.getPatients())
  }

  function openCreate() {
    setSelected(null)
    setModal('form')
  }

  function openEdit(patient) {
    setSelected(patient)
    setModal('form')
  }

  function openDetails(patient) {
    setSelected(patient)
    setModal('details')
  }

  function removePatient(patient) {
    if (!window.confirm(`Remove ${patient.name}? Their existing appointments will remain in the schedule.`)) return
    data.deletePatient(patient.id)
    refresh()
    setModal(null)
    toast.success('Patient removed')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-xl font-bold text-slate-900">Patient Management</h2><p className="mt-1 text-sm text-slate-500">{patients.length} registered patients</p></div>
        <button type="button" onClick={openCreate} className="flex h-10 items-center justify-center gap-2 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white"><Plus size={17} />Register patient</button>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <Metric label="Total patients" value={patients.length} />
        <Metric label="Appointments today" value={appointments.filter((item) => item.date === format(new Date(), 'yyyy-MM-dd')).length} />
        <Metric label="Active cases" value={appointments.filter((item) => ['Pending', 'Confirmed', 'Checked In', 'In Progress'].includes(item.status)).length} />
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.03)]">
        <div className="border-b border-slate-100 p-4">
          <label className="flex h-10 max-w-md items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3"><Search size={16} className="text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or phone..." className="w-full bg-transparent text-sm outline-none" /></label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left">
            <thead><tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400"><th className="px-5 py-3">Patient</th><th className="px-5 py-3">Contact</th><th className="px-5 py-3">Date of birth</th><th className="px-5 py-3">Appointments</th><th className="px-5 py-3">Last visit</th><th className="px-5 py-3"></th></tr></thead>
            <tbody>
              {filtered.map((patient) => {
                const patientAppointments = appointments.filter((item) => item.patientId === patient.id)
                const lastVisit = patientAppointments
                  .filter((item) => item.status === 'Completed')
                  .sort((a, b) => b.date.localeCompare(a.date))[0]
                return (
                  <tr key={patient.id} className="border-b border-slate-100/80 last:border-0">
                    <td className="px-5 py-4">
                      <button type="button" onClick={() => openDetails(patient)} className="flex items-center gap-3 text-left">
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#dce8f7] text-xs font-bold text-[#315b91]">{patient.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span>
                        <span><span className="block text-sm font-semibold text-slate-800">{patient.name}</span><span className="text-xs text-slate-400">{patient.gender}</span></span>
                      </button>
                    </td>
                    <td className="px-5 py-4"><p className="flex items-center gap-1.5 text-sm text-slate-600"><Mail size={13} />{patient.email || 'No email'}</p><p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400"><Phone size={13} />{patient.phone || 'No phone'}</p></td>
                    <td className="px-5 py-4 text-sm text-slate-600">{patient.birthDate ? format(new Date(`${patient.birthDate}T12:00:00`), 'MMM d, yyyy') : 'Not set'}</td>
                    <td className="px-5 py-4 text-sm font-semibold text-slate-700">{patientAppointments.length}</td>
                    <td className="px-5 py-4 text-sm text-slate-600">{lastVisit ? format(new Date(`${lastVisit.date}T12:00:00`), 'MMM d, yyyy') : 'No visits'}</td>
                    <td className="px-5 py-4"><div className="flex justify-end gap-1"><button type="button" onClick={() => openEdit(patient)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-50" aria-label={`Edit ${patient.name}`}><Pencil size={16} /></button><button type="button" onClick={() => removePatient(patient)} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label={`Remove ${patient.name}`}><Trash2 size={16} /></button></div></td>
                  </tr>
                )
              })}
              {filtered.length === 0 && <tr><td colSpan="6" className="px-5 py-12 text-center text-sm text-slate-400">No patients match your search.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {modal === 'form' && (
        <PatientForm
          patient={selected}
          onClose={() => setModal(null)}
          onSave={(patient) => {
            data.savePatient(patient)
            refresh()
            setModal(null)
            toast.success(selected ? 'Patient updated' : 'Patient registered')
          }}
        />
      )}
      {modal === 'details' && selected && (
        <PatientDetails
          patient={selected}
          appointments={appointments.filter((item) => item.patientId === selected.id)}
          onClose={() => setModal(null)}
          onEdit={() => setModal('form')}
        />
      )}
    </div>
  )
}

function Metric({ label, value }) {
  return <article className="rounded-2xl border border-slate-200/80 bg-white p-5"><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-slate-900">{value}</p></article>
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4"><h3 className="font-bold text-slate-900">{title}</h3><button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400" aria-label="Close"><X size={18} /></button></div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

function PatientForm({ patient, onClose, onSave }) {
  const [form, setForm] = useState(patient || { name: '', email: '', phone: '', birthDate: '', gender: 'Female', address: '', notes: '' })

  function submit(event) {
    event.preventDefault()
    if (!form.name.trim()) return toast.error('Patient name is required')
    onSave(form)
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  return (
    <Modal title={patient ? 'Edit patient' : 'Register patient'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Full name</span><input required value={form.name} onChange={(event) => update('name', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Email</span><input type="email" value={form.email} onChange={(event) => update('email', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Phone</span><input value={form.phone} onChange={(event) => update('phone', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Date of birth</span><input type="date" value={form.birthDate} onChange={(event) => update('birthDate', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Gender</span><select value={form.gender} onChange={(event) => update('gender', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"><option>Female</option><option>Male</option><option>Other</option></select></label>
        </div>
        <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Address</span><input value={form.address} onChange={(event) => update('address', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
        <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Clinical notes</span><textarea rows="3" value={form.notes} onChange={(event) => update('notes', event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Cancel</button><button type="submit" className="h-10 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white">{patient ? 'Save changes' : 'Register patient'}</button></div>
      </form>
    </Modal>
  )
}

function PatientDetails({ patient, appointments, onClose, onEdit }) {
  const data = developmentData()
  const dentalRecords = data.getDentalRecords(patient.id)
  const treatmentPlans = data.getTreatmentPlans(patient.id)
  const odontogram = data.getOdontogram(patient.id)
  const prescriptionRole = data.getPrescriptionRole()
  let paymentSummary = null
  let patientPayments = []
  let patientInvoices = []
  let prescriptions = []
  const paymentRole = data.getPaymentRole()
  if (['Admin', 'Receptionist', 'Dentist', 'Patient'].includes(paymentRole)) {
    const canViewProfilePayment = paymentRole === 'Dentist'
      ? new Set(data.getDentistPatientIds()).has(patient.id)
      : paymentRole !== 'Patient' || patient.id === data.getPaymentPatientId()
    if (canViewProfilePayment) {
      paymentSummary = data.getPatientPaymentSummary(patient.id)
      if (paymentRole !== 'Dentist') {
        patientPayments = data.getPayments(patient.id)
        patientInvoices = data.getPaymentInvoices(patient.id)
      }
    }
  }
  try {
    prescriptions = ['Receptionist'].includes(prescriptionRole)
      ? []
      : data.getPrescriptions(prescriptionRole, patient.id)
  } catch {
    prescriptions = []
  }
  return (
    <Modal title="Patient profile" onClose={onClose}>
      <div className="space-y-5">
        <div className="flex items-center gap-3"><span className="grid h-14 w-14 place-items-center rounded-full bg-[#dce8f7] text-lg font-bold text-[#315b91]">{patient.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span><div><h4 className="text-lg font-bold text-slate-900">{patient.name}</h4><p className="text-sm text-slate-400">{patient.gender} · {patient.birthDate || 'Birth date not set'}</p></div></div>
        <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-slate-100 p-3"><p className="text-xs text-slate-400">Email</p><p className="mt-1 text-sm font-semibold text-slate-700">{patient.email || 'Not set'}</p></div><div className="rounded-xl border border-slate-100 p-3"><p className="text-xs text-slate-400">Phone</p><p className="mt-1 text-sm font-semibold text-slate-700">{patient.phone || 'Not set'}</p></div></div>
        {patient.address && <div className="rounded-xl border border-slate-100 p-3"><p className="text-xs text-slate-400">Address</p><p className="mt-1 text-sm text-slate-700">{patient.address}</p></div>}
        {patient.notes && <div className="rounded-xl bg-amber-50 p-3"><p className="text-xs font-semibold text-amber-700">Clinical notes</p><p className="mt-1 text-sm text-amber-900">{patient.notes}</p></div>}
        <div><p className="mb-3 text-sm font-bold text-slate-800">Appointment history</p><div className="space-y-2">{appointments.length ? appointments.sort((a, b) => b.date.localeCompare(a.date)).map((appointment) => <div key={appointment.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-600"><CalendarDays size={16} /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-700">{format(new Date(`${appointment.date}T12:00:00`), 'MMM d, yyyy')} · {appointment.startTime}</p><p className="text-xs text-slate-400">{appointment.status}</p></div></div>) : <p className="text-sm text-slate-400">No appointment history.</p>}</div></div>
        <div><p className="mb-3 text-sm font-bold text-slate-800">Dental records</p><div className="space-y-2">{dentalRecords.length ? dentalRecords.sort((a, b) => b.date.localeCompare(a.date)).map((record) => <div key={record.id} className="rounded-xl border border-slate-100 p-3"><p className="text-sm font-semibold text-slate-700">{record.chiefComplaint || 'Dental examination'}</p><p className="mt-1 text-xs text-slate-400">{format(new Date(`${record.date}T12:00:00`), 'MMM d, yyyy')} · {record.diagnosis || 'Diagnosis not set'}</p></div>) : <p className="text-sm text-slate-400">No dental records.</p>}</div></div>
        <div><p className="mb-3 text-sm font-bold text-slate-800">Treatment plans</p><div className="space-y-2">{treatmentPlans.length ? treatmentPlans.map((plan) => { const total = plan.procedures.reduce((sum, procedure) => sum + Number(procedure.cost || 0), 0); const completed = plan.procedures.filter((procedure) => procedure.status === 'Completed').length; return <div key={plan.id} className="rounded-xl border border-slate-100 p-3"><div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-700">{plan.title}</p><span className="text-xs font-semibold text-slate-500">{completed}/{plan.procedures.length}</span></div><p className="mt-1 text-xs text-slate-400">₱{total.toLocaleString()} estimated · {plan.status}</p></div> }) : <p className="text-sm text-slate-400">No treatment plans.</p>}</div></div>
        {odontogram && <div><p className="mb-3 text-sm font-bold text-slate-800">Odontogram findings</p><div className="flex flex-wrap gap-2">{Object.entries(odontogram.teeth).filter(([, status]) => status !== 'Healthy').map(([tooth, status]) => <span key={tooth} className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">FDI {tooth}: {status}</span>)}</div></div>}
        {!['Receptionist'].includes(prescriptionRole) && <div><p className="mb-3 text-sm font-bold text-slate-800">Prescription history</p><div className="space-y-2">{prescriptions.length ? prescriptions.sort((a, b) => b.date.localeCompare(a.date)).map((prescription) => <div key={prescription.id} className="rounded-xl border border-slate-100 p-3"><div className="flex items-center justify-between"><p className="text-sm font-semibold text-slate-700">{prescription.referenceNumber}</p><span className="text-xs font-semibold text-slate-500">{prescription.status}</span></div><p className="mt-1 text-xs text-slate-400">{format(new Date(`${prescription.date}T12:00:00`), 'MMM d, yyyy')} · {prescription.medications.map((medication) => medication.name).join(', ')}</p></div>) : <p className="text-sm text-slate-400">No prescriptions.</p>}</div></div>}
        {paymentSummary && <div><p className="mb-3 text-sm font-bold text-slate-800">Payments</p><div className="mb-3 grid grid-cols-2 gap-2"><div className="rounded-xl border border-slate-100 p-3"><p className="text-xs text-slate-400">Total paid</p><p className="mt-1 text-sm font-bold text-slate-800">{formatPeso(paymentSummary.paidCents)}</p></div><div className="rounded-xl border border-slate-100 p-3"><p className="text-xs text-slate-400">Outstanding</p><p className="mt-1 text-sm font-bold text-slate-800">{formatPeso(paymentSummary.outstandingCents)}</p></div></div><div className="space-y-2">{patientPayments.length ? patientPayments.sort((a, b) => b.date.localeCompare(a.date)).map((payment) => <div key={payment.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-700">{payment.referenceNumber} · {formatPeso(payment.amountCents)}</p><p className="mt-1 text-xs text-slate-400">{payment.date} · {payment.method} · {payment.status}{payment.invoiceId ? ` · ${patientInvoices.find((invoice) => invoice.id === payment.invoiceId)?.referenceNumber || 'Invoice'}` : ''}</p></div><button type="button" onClick={() => { const refunds = paymentRole === 'Receptionist' ? [] : data.getPaymentRefunds(payment.id); const invoice = patientInvoices.find((item) => item.id === payment.invoiceId); if (!printPaymentReceipt({ payment, patient, invoice, refunds })) toast.error('Allow pop-ups to print this receipt') }} className="flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-600"><Printer size={14} />Receipt</button></div>) : <p className="text-sm text-slate-400">{paymentRole === 'Dentist' ? 'Payment transactions are not visible for dentist roles.' : 'No payment transactions.'}</p>}</div></div>}
        <div className="flex justify-end"><button type="button" onClick={onEdit} className="flex h-10 items-center gap-2 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white"><Pencil size={15} />Edit patient</button></div>
      </div>
    </Modal>
  )
}
