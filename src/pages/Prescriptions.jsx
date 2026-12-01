/* eslint-disable react/static-components */
import { useMemo, useState } from 'react'
import { FileText, Pencil, Plus, Printer, Search, X } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { developmentData } from '../data/developmentData'

const statusStyles = {
  Draft: 'bg-slate-100 text-slate-700',
  Issued: 'bg-emerald-50 text-emerald-700',
  Cancelled: 'bg-rose-50 text-rose-700',
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

function emptyMedication() {
  return { id: `med-${crypto.randomUUID()}`, name: '', strength: '', route: '', dosage: '', frequency: '', duration: '', quantity: '', instructions: '' }
}

export default function Prescriptions() {
  const data = useMemo(() => developmentData(), [])
  const [role, setRole] = useState(() => data.getPrescriptionRole())
  const [prescriptions, setPrescriptions] = useState(() => {
    try { return data.getPrescriptions(data.getPrescriptionRole()) } catch { return [] }
  })
  const [patients] = useState(() => data.getPatients())
  const [dentists] = useState(() => data.getDentists())
  const [records] = useState(() => data.getDentalRecords())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [dentistFilter, setDentistFilter] = useState('All')
  const [dateFilter, setDateFilter] = useState('')
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)
  const [cancelReason, setCancelReason] = useState('')
  const canManage = ['Admin', 'Dentist'].includes(role)

  function changeRole(nextRole) {
    data.setPrescriptionRole(nextRole)
    setRole(nextRole)
    try { setPrescriptions(data.getPrescriptions(nextRole)) } catch { setPrescriptions([]) }
  }

  function refresh() {
    try { setPrescriptions(data.getPrescriptions(role)) } catch { setPrescriptions([]) }
  }

  const filtered = prescriptions.filter((prescription) => {
    const patient = patients.find((item) => item.id === prescription.patientId)
    const medications = prescription.medications.map((item) => item.name).join(' ')
    return (!search || `${patient?.name} ${prescription.referenceNumber} ${medications}`.toLowerCase().includes(search.toLowerCase())) &&
      (statusFilter === 'All' || prescription.status === statusFilter) &&
      (dentistFilter === 'All' || prescription.dentistId === dentistFilter) &&
      (!dateFilter || prescription.date === dateFilter)
  })

  function cancelPrescription(prescription) {
    if (!canManage) return
    setSelected(prescription)
    setCancelReason('')
    setModal('cancel')
  }

  if (role === 'Receptionist') {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-8">
        <h2 className="text-xl font-bold text-slate-900">Prescriptions</h2>
        <p className="mt-2 text-sm text-slate-500">Receptionist access does not include medication details.</p>
        <button type="button" onClick={() => changeRole('Admin')} className="mt-4 h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600">Demo: return to Admin</button>
      </div>
    )
  }

  function PrescriptionDetails({ prescription, patients, dentists, canManage, onClose, onEdit, onCancel }) {
    const patient = patients.find((item) => item.id === prescription.patientId)
    const dentist = dentists.find((item) => item.id === prescription.dentistId)
    function printPrescription() {
      const rows = prescription.medications.map((medication) => `<tr><td><strong>${escapeHtml(medication.name)} ${escapeHtml(medication.strength)}</strong><br/>${escapeHtml(medication.route)} · ${escapeHtml(medication.dosage)}</td><td>${escapeHtml(medication.frequency)} · ${escapeHtml(medication.duration)} · Qty ${escapeHtml(medication.quantity)}<br/>${escapeHtml(medication.instructions)}</td></tr>`).join('')
      const printWindow = window.open('', '_blank', 'width=900,height=700')
      if (!printWindow) return
      printWindow.document.write(`<!doctype html><html><head><title>${escapeHtml(prescription.referenceNumber)}</title><style>body{font-family:Arial;margin:48px;color:#172033}header{border-bottom:2px solid #10233b;padding-bottom:16px}table{width:100%;border-collapse:collapse;margin-top:24px}td{border-bottom:1px solid #ddd;padding:14px 8px}.meta{display:flex;justify-content:space-between;margin-top:16px}.footer{margin-top:36px;border-top:1px solid #ccc;padding-top:12px;font-size:12px}</style></head><body><header><h1>DentWise Dental Clinic</h1><p>Fictional demo prescription</p></header><div class="meta"><div><strong>Patient:</strong> ${escapeHtml(patient?.name)}<br/><strong>Reference:</strong> ${escapeHtml(prescription.referenceNumber)}</div><div><strong>Date:</strong> ${escapeHtml(prescription.date)}<br/><strong>Dentist:</strong> ${escapeHtml(dentist?.name)}</div></div><p><strong>Related diagnosis/treatment:</strong> ${escapeHtml(prescription.diagnosisOrTreatment || 'Not specified')}</p><table>${rows}</table><p><strong>Dentist notes:</strong> ${escapeHtml(prescription.dentistNotes || 'None')}</p><div class="footer">Status: ${escapeHtml(prescription.status)}${prescription.status === 'Cancelled' ? `<br/>Cancellation reason: ${escapeHtml(prescription.cancellationReason)}` : ''}</div></body></html>`)
      printWindow.document.close()
      printWindow.focus()
      printWindow.print()
    }
    return <Modal title="Prescription details" onClose={onClose} wide><div className="space-y-5"><div className="flex justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Prescription reference</p><p className="mt-1 text-xl font-bold text-slate-900">{prescription.referenceNumber}</p></div><span className={`h-fit rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[prescription.status]}`}>{prescription.status}</span></div><div className="grid gap-3 sm:grid-cols-3"><Info label="Patient" value={patient?.name || 'Unknown'} /><Info label="Dentist" value={dentist?.name || 'Unknown'} /><Info label="Date" value={format(new Date(`${prescription.date}T12:00:00`), 'MMM d, yyyy')} /></div>{prescription.diagnosisOrTreatment && <Info label="Related diagnosis or treatment" value={prescription.diagnosisOrTreatment} />}<div><p className="mb-2 text-sm font-bold text-slate-800">Medications</p><div className="space-y-2">{prescription.medications.map((medication) => <div key={medication.id} className="rounded-xl border border-slate-100 p-3"><p className="text-sm font-bold text-slate-800">{medication.name} {medication.strength}</p><p className="mt-1 text-xs text-slate-500">{medication.route} · {medication.dosage}</p><p className="mt-1 text-xs text-slate-500">{medication.frequency} · {medication.duration} · Quantity: {medication.quantity}</p>{medication.instructions && <p className="mt-2 text-sm text-slate-600">{medication.instructions}</p>}</div>)}</div></div>{prescription.dentistNotes && <Info label="Dentist notes" value={prescription.dentistNotes} />}{prescription.status === 'Cancelled' && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3"><p className="text-xs font-semibold text-rose-700">Cancellation reason</p><p className="mt-1 text-sm text-rose-900">{prescription.cancellationReason}</p></div>}<div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">{canManage && prescription.status === 'Draft' && <button type="button" onClick={onEdit} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Edit draft</button>}{canManage && prescription.status !== 'Cancelled' && <button type="button" onClick={onCancel} className="h-10 rounded-xl border border-rose-200 px-4 text-sm font-semibold text-rose-600">Cancel prescription</button>}<button type="button" onClick={printPrescription} className="flex h-10 items-center gap-2 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white"><Printer size={16} />Print</button></div></div></Modal>
  }

  function Info({ label, value }) {
    return <div className="rounded-xl border border-slate-100 p-3"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 text-sm font-semibold text-slate-700">{value}</p></div>
  }

  function CancelModal({ reason, setReason, onClose, onConfirm }) {
    return <Modal title="Cancel prescription" onClose={onClose}><div className="space-y-4"><div className="rounded-xl border border-rose-200 bg-rose-50 p-4"><p className="text-sm font-semibold text-rose-900">This action preserves the prescription history.</p><p className="mt-1 text-sm text-rose-800">The prescription will be marked cancelled and cannot be reissued.</p></div><label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Cancellation reason</span><textarea rows="3" value={reason} onChange={(event) => setReason(event.target.value)} required className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label><div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Keep prescription</button><button type="button" onClick={onConfirm} className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white">Confirm cancellation</button></div></div></Modal>
  }

  function escapeHtml(value) {
    return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;')
  }

  function Modal({ title, onClose, children, wide = false }) {
    return <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4"><div className={`max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl ${wide ? 'max-w-4xl' : 'max-w-xl'}`}><div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4"><h3 className="font-bold text-slate-900">{title}</h3><button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400" aria-label="Close"><X size={18} /></button></div><div className="p-5">{children}</div></div></div>
  }

  function RequiredInput({ label, value, onChange }) {
    return <label className="block"><span className="mb-1 block text-[11px] font-semibold text-slate-400">{label} *</span><input value={value} onChange={(event) => onChange(event.target.value)} required className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm" /></label>
  }

  function PrescriptionModal({ prescription, patients, dentists, records, onClose, onSave }) {
    const [form, setForm] = useState(prescription || { patientId: '', dentistId: dentists[0]?.id || '', recordId: '', date: today(), status: 'Draft', diagnosisOrTreatment: '', dentistNotes: '', medications: [emptyMedication()] })
    const [issueConfirm, setIssueConfirm] = useState(false)
    function update(field, value) { setForm((current) => ({ ...current, [field]: value })) }
    function updateMedication(index, field, value) { setForm((current) => ({ ...current, medications: current.medications.map((medication, medicationIndex) => medicationIndex === index ? { ...medication, [field]: value } : medication) })) }
    function validate(status) {
      if (!form.patientId) return toast.error('Select a patient')
      if (!form.dentistId) return toast.error('Select a prescribing dentist')
      if (!form.medications.length) return toast.error('Add at least one medication')
      if (form.medications.some((medication) => !medication.name.trim() || !medication.strength.trim() || !medication.route.trim() || !medication.dosage.trim() || !medication.frequency.trim() || !medication.duration.trim() || !medication.quantity.trim())) return toast.error('Complete all required medication fields')
      if (status === 'Issued') setIssueConfirm(true)
      else onSave({ ...form, status: 'Draft' })
    }
    if (issueConfirm) return <Modal title="Confirm prescription issue" onClose={() => setIssueConfirm(false)} wide><div className="space-y-4"><div className="rounded-xl border border-amber-200 bg-amber-50 p-4"><p className="text-sm font-bold text-amber-900">Review before issuing</p><p className="mt-1 text-sm text-amber-800">Issued prescriptions become historical records and cannot be silently edited.</p></div><div className="flex justify-end gap-2"><button type="button" onClick={() => setIssueConfirm(false)} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Back</button><button type="button" onClick={() => onSave({ ...form, status: 'Issued' })} className="h-10 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white">Issue prescription</button></div></div></Modal>
    return <Modal title={prescription ? 'Edit prescription draft' : 'Create prescription'} onClose={onClose} wide><form onSubmit={(event) => { event.preventDefault(); validate('Draft') }} className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">Fictional demo module. Enter all medication instructions manually. This interface does not diagnose or recommend medication.</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className="mb-2 block text-sm font-semibold text-slate-700">Patient</span><select value={form.patientId} onChange={(event) => update('patientId', event.target.value)} required className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"><option value="">Select patient</option>{patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}</select></label>
        <label><span className="mb-2 block text-sm font-semibold text-slate-700">Prescribing dentist</span><select value={form.dentistId} onChange={(event) => update('dentistId', event.target.value)} required className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm">{dentists.map((dentist) => <option key={dentist.id} value={dentist.id}>{dentist.name}</option>)}</select></label>
        <label><span className="mb-2 block text-sm font-semibold text-slate-700">Prescription date</span><input type="date" value={form.date} onChange={(event) => update('date', event.target.value)} required className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
        <label><span className="mb-2 block text-sm font-semibold text-slate-700">Linked dental record</span><select value={form.recordId || ''} onChange={(event) => update('recordId', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"><option value="">No linked record</option>{records.filter((record) => record.patientId === form.patientId).map((record) => <option key={record.id} value={record.id}>{record.date} · {record.chiefComplaint}</option>)}</select></label>
      </div>
      <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Related diagnosis or treatment</span><input value={form.diagnosisOrTreatment} onChange={(event) => update('diagnosisOrTreatment', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
      <div><div className="mb-3 flex items-center justify-between"><p className="text-sm font-bold text-slate-800">Medications</p><button type="button" onClick={() => setForm((current) => ({ ...current, medications: [...current.medications, emptyMedication()] }))} className="text-xs font-semibold text-blue-600">Add medication</button></div><div className="space-y-3">{form.medications.map((medication, index) => <div key={medication.id} className="rounded-xl border border-slate-100 p-3"><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4"><RequiredInput label="Medication name" value={medication.name} onChange={(value) => updateMedication(index, 'name', value)} /><RequiredInput label="Strength" value={medication.strength} onChange={(value) => updateMedication(index, 'strength', value)} /><RequiredInput label="Route" value={medication.route} onChange={(value) => updateMedication(index, 'route', value)} /><RequiredInput label="Quantity" value={medication.quantity} onChange={(value) => updateMedication(index, 'quantity', value)} /></div><div className="mt-2 grid gap-2 sm:grid-cols-3"><RequiredInput label="Dosage instructions" value={medication.dosage} onChange={(value) => updateMedication(index, 'dosage', value)} /><RequiredInput label="Frequency" value={medication.frequency} onChange={(value) => updateMedication(index, 'frequency', value)} /><RequiredInput label="Duration" value={medication.duration} onChange={(value) => updateMedication(index, 'duration', value)} /></div><label className="mt-2 block"><span className="mb-1 block text-[11px] font-semibold text-slate-400">Additional instructions</span><textarea rows="2" value={medication.instructions} onChange={(event) => updateMedication(index, 'instructions', event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" /></label>{form.medications.length > 1 && <button type="button" onClick={() => setForm((current) => ({ ...current, medications: current.medications.filter((_, medicationIndex) => medicationIndex !== index) }))} className="mt-2 text-xs font-semibold text-rose-600">Remove medication</button>}</div>)}</div></div>
      <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Dentist notes</span><textarea rows="3" value={form.dentistNotes} onChange={(event) => update('dentistNotes', event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label>
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Cancel</button><button type="submit" className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Save draft</button><button type="button" onClick={() => validate('Issued')} className="h-10 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white">Review & issue</button></div>
    </form></Modal>
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-xl font-bold text-slate-900">Prescriptions</h2><p className="mt-1 text-sm text-slate-500">Fictional demo prescriptions · {prescriptions.length} records</p></div>
        <div className="flex flex-wrap gap-2">
          <select value={role} onChange={(event) => changeRole(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600"><option>Admin</option><option>Dentist</option><option>Dental Assistant</option><option>Receptionist</option><option>Patient</option></select>
          {canManage && <button type="button" onClick={() => { setSelected(null); setModal('form') }} className="flex h-10 items-center gap-2 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white"><Plus size={16} />New prescription</button>}
        </div>
      </div>
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <label className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3"><Search size={15} className="text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Patient, RX number, medication..." className="w-full bg-transparent text-sm outline-none" /></label>
          <input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
          <select value={dentistFilter} onChange={(event) => setDentistFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 px-3 text-sm"><option value="All">All dentists</option>{dentists.map((dentist) => <option key={dentist.id} value={dentist.id}>{dentist.name}</option>)}</select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 px-3 text-sm"><option>All</option><option>Draft</option><option>Issued</option><option>Cancelled</option></select>
        </div>
      </section>
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
        <div className="overflow-x-auto"><table className="w-full min-w-[860px] text-left">
          <thead><tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400"><th className="px-5 py-3">Reference</th><th className="px-5 py-3">Patient</th><th className="px-5 py-3">Dentist</th><th className="px-5 py-3">Medications</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead>
          <tbody>{filtered.map((prescription) => {
            const patient = patients.find((item) => item.id === prescription.patientId)
            const dentist = dentists.find((item) => item.id === prescription.dentistId)
            return <tr key={prescription.id} className="border-b border-slate-100/80 last:border-0">
              <td className="px-5 py-4 text-sm font-bold text-slate-800">{prescription.referenceNumber}</td>
              <td className="px-5 py-4 text-sm font-semibold text-slate-700">{patient?.name || 'Unknown patient'}</td>
              <td className="px-5 py-4 text-sm text-slate-600">{dentist?.name}</td>
              <td className="px-5 py-4 text-sm text-slate-600">{prescription.medications.map((item) => item.name).join(', ')}</td>
              <td className="px-5 py-4 text-sm text-slate-600">{format(new Date(`${prescription.date}T12:00:00`), 'MMM d, yyyy')}</td>
              <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[prescription.status]}`}>{prescription.status}</span></td>
              <td className="px-5 py-4"><div className="flex justify-end gap-1">
                <button type="button" onClick={() => { setSelected(prescription); setModal('details') }} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500" aria-label="View prescription"><FileText size={16} /></button>
                {canManage && prescription.status === 'Draft' && <button type="button" onClick={() => { setSelected(prescription); setModal('form') }} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-500" aria-label="Edit prescription"><Pencil size={16} /></button>}
                {canManage && prescription.status !== 'Cancelled' && <button type="button" onClick={() => cancelPrescription(prescription)} className="h-9 rounded-lg border border-rose-200 px-2 text-xs font-semibold text-rose-600">Cancel</button>}
              </div></td>
            </tr>
          })}{filtered.length === 0 && <tr><td colSpan="7" className="px-5 py-12 text-center text-sm text-slate-400">No prescriptions match these filters.</td></tr>}</tbody>
        </table></div>
      </section>
      {modal === 'form' && <PrescriptionModal prescription={selected} patients={patients} dentists={dentists} records={records} onClose={() => setModal(null)} onSave={(prescription) => {
        try { data.savePrescription(prescription, role); refresh(); setModal(null); toast.success(prescription.status === 'Issued' ? 'Prescription issued' : 'Prescription saved as draft') } catch (error) { toast.error(error.message) }
      }} />}
      {modal === 'details' && selected && <PrescriptionDetails prescription={selected} patients={patients} dentists={dentists} canManage={canManage} onClose={() => setModal(null)} onEdit={() => setModal(selected.status === 'Draft' ? 'form' : 'details')} onCancel={() => cancelPrescription(selected)} />}
      {modal === 'cancel' && selected && <CancelModal reason={cancelReason} setReason={setCancelReason} onClose={() => setModal(null)} onConfirm={() => {
        if (!cancelReason.trim()) return toast.error('A cancellation reason is required')
        try { data.cancelPrescription(selected.id, cancelReason, role); refresh(); setModal(null); toast.success('Prescription cancelled') } catch (error) { toast.error(error.message) }
      }} />}
    </div>
  )
}
