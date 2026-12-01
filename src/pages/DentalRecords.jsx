import { useMemo, useState } from 'react'
import { ClipboardList, FileText, Plus, Search, X } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { developmentData } from '../data/developmentData'

const recordStatuses = ['Planned', 'In Progress', 'Completed', 'Cancelled']
const priorities = ['Low', 'Normal', 'High', 'Urgent']
const initialClinicalDate = new Date().toISOString().slice(0, 10)

export default function DentalRecords() {
  const data = useMemo(() => developmentData(), [])
  const [patients] = useState(() => data.getPatients())
  const [dentists] = useState(() => data.getDentists())
  const [records, setRecords] = useState(() => data.getDentalRecords())
  const [plans, setPlans] = useState(() => data.getTreatmentPlans())
  const [patientId, setPatientId] = useState(patients[0]?.id || '')
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('Timeline')
  const [modal, setModal] = useState(null)
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [role, setRole] = useState('Admin')
  const clinicalEditor = ['Admin', 'Dentist'].includes(role)
  const receptionistView = role === 'Receptionist'
  const patientView = role === 'Patient'

  const patient = patients.find((item) => item.id === patientId)
  const patientRecords = records.filter((record) => record.patientId === patientId).sort((a, b) => b.date.localeCompare(a.date))
  const patientPlans = plans.filter((plan) => plan.patientId === patientId)
  const filteredPatients = patients.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()))
  const chart = patientId ? data.getOdontogram(patientId) : null

  function refresh() {
    setRecords(data.getDentalRecords())
    setPlans(data.getTreatmentPlans())
  }

  function openRecord(record = null) {
    setSelectedRecord(record)
    setModal('record')
  }

  function openPlan(plan = null) {
    setSelectedPlan(plan)
    setModal('plan')
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-xl font-bold text-slate-900">Dental Records & Treatment Plans</h2><p className="mt-1 text-sm text-slate-500">Clinical history and planned care</p></div>
        <div className="flex flex-wrap gap-2">
          <select value={role} onChange={(event) => setRole(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600"><option>Admin</option><option>Dentist</option><option>Dental Assistant</option><option>Receptionist</option><option>Patient</option></select>
          {clinicalEditor && <button type="button" onClick={() => openRecord()} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-600">New dental record</button>}
          {clinicalEditor && <button type="button" onClick={() => openPlan()} className="flex h-10 items-center gap-2 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white"><Plus size={16} />New treatment plan</button>}
        </div>
      </div>

      <section className="grid gap-5 xl:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <label className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3"><Search size={15} className="text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find patient..." className="w-full bg-transparent text-sm outline-none" /></label>
          <div className="mt-3 max-h-[420px] space-y-1 overflow-y-auto">
            {filteredPatients.map((item) => (
              <button key={item.id} type="button" onClick={() => setPatientId(item.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left ${patientId === item.id ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#dce8f7] text-xs font-bold text-[#315b91]">{item.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span>
                <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-800">{item.name}</span><span className="text-xs text-slate-400">{item.gender} · {item.birthDate || 'DOB not set'}</span></span>
              </button>
            ))}
          </div>
        </aside>

        <div className="min-w-0 space-y-5">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Selected patient</p><h3 className="mt-1 text-lg font-bold text-slate-900">{patient?.name || 'No patient selected'}</h3></div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">{patientRecords.length} records</span>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{patientPlans.length} treatment plans</span>
              </div>
            </div>
            {chart?.teeth && (
              <div className="mt-4 border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Odontogram findings</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {Object.entries(chart.teeth).filter(([, status]) => status !== 'Healthy').slice(0, 12).map(([tooth, status]) => (
                    <span key={tooth} className="rounded-full border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600">FDI {tooth} · {status}</span>
                  ))}
                  {Object.values(chart.teeth).every((status) => status === 'Healthy') && <span className="text-sm text-slate-400">No abnormal odontogram findings.</span>}
                </div>
              </div>
            )}
          </section>

          <div className="flex rounded-xl border border-slate-200 bg-white p-1">
            {['Timeline', 'Treatment Plans'].map((item) => (
              <button key={item} type="button" onClick={() => setTab(item)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === item ? 'bg-[#10233b] text-white' : 'text-slate-500'}`}>{item}</button>
            ))}
          </div>

          {tab === 'Timeline' ? (
            <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
              {patientRecords.length ? (
                <div className="relative space-y-5 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-slate-200">
                  {patientRecords.map((record) => (
                    <article key={record.id} className="relative pl-8">
                      <span className="absolute left-0 top-1 h-[15px] w-[15px] rounded-full border-4 border-white bg-blue-500 shadow" />
                      <div className="rounded-xl border border-slate-100 p-4">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div><p className="text-sm font-bold text-slate-900">{record.chiefComplaint || 'Dental examination'}</p><p className="mt-1 text-xs text-slate-400">{format(new Date(`${record.date}T12:00:00`), 'MMM d, yyyy')} · {dentists.find((dentist) => dentist.id === record.dentistId)?.name || 'Dentist'}</p></div>
                          <button type="button" onClick={() => openRecord(record)} className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600">View / edit</button>
                        </div>
                        <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                          {!receptionistView && !patientView && <div><p className="text-xs font-semibold text-slate-400">Assessment</p><p className="mt-1 text-slate-700">{record.assessment || 'Not recorded'}</p></div>}
                          {!receptionistView && !patientView && <div><p className="text-xs font-semibold text-slate-400">Diagnosis</p><p className="mt-1 text-slate-700">{record.diagnosis || 'Not recorded'}</p></div>}
                        </div>
                        {record.toothFindings?.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{record.toothFindings.map((finding, index) => <span key={`${finding.tooth}-${index}`} className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700">FDI {finding.tooth}: {finding.finding}</span>)}</div>}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <EmptyState icon={<FileText size={22} />} title="No dental records" text="Create the patient's first clinical record." action="Create record" onAction={() => openRecord()} />
              )}
            </section>
          ) : (
            <section className="space-y-4">
              {patientPlans.length ? patientPlans.map((plan) => (
                <PlanCard key={plan.id} plan={plan} dentist={dentists.find((dentist) => dentist.id === plan.dentistId)} onOpen={() => openPlan(plan)} />
              )) : <div className="rounded-2xl border border-slate-200/80 bg-white"><EmptyState icon={<ClipboardList size={22} />} title="No treatment plans" text="Create a treatment plan for this patient." action="Create plan" onAction={() => openPlan()} /></div>}
            </section>
          )}
        </div>
      </section>

      {modal === 'record' && <RecordModal record={selectedRecord} patientId={patientId} dentists={dentists} chart={chart} onClose={() => setModal(null)} onSave={(record) => { data.saveDentalRecord(record); refresh(); setModal(null); toast.success(selectedRecord ? 'Dental record updated' : 'Dental record created') }} />}
      {modal === 'plan' && <PlanModal plan={selectedPlan} patientId={patientId} dentists={dentists} chart={chart} onClose={() => setModal(null)} onSave={(plan) => { data.saveTreatmentPlan(plan); refresh(); setModal(null); toast.success(selectedPlan ? 'Treatment plan updated' : 'Treatment plan created') }} />}
    </div>
  )
}

function EmptyState({ icon, title, text, action, onAction }) {
  return (
    <div className="flex flex-col items-center px-5 py-12 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-xl bg-slate-50 text-slate-400">{icon}</span>
      <h3 className="mt-3 font-bold text-slate-800">{title}</h3>
      <p className="mt-1 text-sm text-slate-400">{text}</p>
      <button type="button" onClick={onAction} className="mt-4 h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600">{action}</button>
    </div>
  )
}

function Modal({ title, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4">
      <div className={`max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl ${wide ? 'max-w-3xl' : 'max-w-xl'}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4"><h3 className="font-bold text-slate-900">{title}</h3><button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400" aria-label="Close"><X size={18} /></button></div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

function RecordModal({ record, patientId, dentists, chart, onClose, onSave }) {
  const [form, setForm] = useState(record || {
    date: initialClinicalDate,
    dentistId: dentists[0]?.id || '',
    chiefComplaint: '',
    medicalHistory: '',
    allergies: '',
    findings: '',
    assessment: '',
    diagnosis: '',
    toothFindings: [],
    notes: '',
  })

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function submit(event) {
    event.preventDefault()
    if (!form.chiefComplaint.trim()) return toast.error('Chief complaint is required')
    if (!form.diagnosis.trim()) return toast.error('Diagnosis is required')
    onSave({ ...form, patientId })
  }

  function addToothFinding() {
    const abnormal = chart?.teeth ? Object.entries(chart.teeth).find(([, status]) => status !== 'Healthy') : null
    setForm((current) => ({
      ...current,
      toothFindings: [...(current.toothFindings || []), { tooth: abnormal?.[0] || '11', finding: abnormal?.[1] || '', diagnosis: '' }],
    }))
  }

  function updateToothFinding(index, field, value) {
    setForm((current) => ({
      ...current,
      toothFindings: current.toothFindings.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item),
    }))
  }

  return (
    <Modal title={record ? 'View / edit dental record' : 'Create dental record'} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Record date</span><input type="date" value={form.date} onChange={(event) => update('date', event.target.value)} required className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Responsible dentist</span><select value={form.dentistId} onChange={(event) => update('dentistId', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm">{dentists.map((dentist) => <option key={dentist.id} value={dentist.id}>{dentist.name}</option>)}</select></label>
        </div>
        <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Chief complaint</span><input value={form.chiefComplaint} onChange={(event) => update('chiefComplaint', event.target.value)} required placeholder="Patient's main concern" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Medical history</span><textarea rows="3" value={form.medicalHistory} onChange={(event) => update('medicalHistory', event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label>
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Relevant allergies</span><textarea rows="3" value={form.allergies} onChange={(event) => update('allergies', event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label>
        </div>
        <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Clinical findings</span><textarea rows="3" value={form.findings} onChange={(event) => update('findings', event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Dentist assessment</span><textarea rows="3" value={form.assessment} onChange={(event) => update('assessment', event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label>
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Diagnosis</span><textarea rows="3" value={form.diagnosis} onChange={(event) => update('diagnosis', event.target.value)} required className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label>
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between"><p className="text-sm font-semibold text-slate-700">Tooth-specific findings</p><button type="button" onClick={addToothFinding} className="text-xs font-semibold text-blue-600">Add tooth finding</button></div>
          <div className="space-y-2">
            {(form.toothFindings || []).map((finding, index) => (
              <div key={index} className="grid gap-2 rounded-xl border border-slate-100 p-3 sm:grid-cols-[100px_1fr_1fr_32px]">
                <input value={finding.tooth} onChange={(event) => updateToothFinding(index, 'tooth', event.target.value)} placeholder="FDI" className="h-9 rounded-lg border border-slate-200 px-2 text-sm" />
                <input value={finding.finding} onChange={(event) => updateToothFinding(index, 'finding', event.target.value)} placeholder="Finding" className="h-9 rounded-lg border border-slate-200 px-2 text-sm" />
                <input value={finding.diagnosis} onChange={(event) => updateToothFinding(index, 'diagnosis', event.target.value)} placeholder="Diagnosis" className="h-9 rounded-lg border border-slate-200 px-2 text-sm" />
                <button type="button" onClick={() => setForm((current) => ({ ...current, toothFindings: current.toothFindings.filter((_, itemIndex) => itemIndex !== index) }))} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400" aria-label="Remove tooth finding"><X size={15} /></button>
              </div>
            ))}
          </div>
        </div>
        <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Clinical notes</span><textarea rows="3" value={form.notes} onChange={(event) => update('notes', event.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" /></label>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Close</button><button type="submit" className="h-10 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white">{record ? 'Save changes' : 'Create record'}</button></div>
      </form>
    </Modal>
  )
}

function PlanCard({ plan, dentist, onOpen }) {
  const total = plan.procedures.reduce((sum, procedure) => sum + Number(procedure.cost || 0), 0)
  const completed = plan.procedures.filter((procedure) => procedure.status === 'Completed').length
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div><p className="font-bold text-slate-900">{plan.title}</p><p className="mt-1 text-xs text-slate-400">{dentist?.name || 'Dentist'} · Planned {format(new Date(`${plan.date}T12:00:00`), 'MMM d, yyyy')}</p></div>
        <div className="flex items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${plan.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : plan.status === 'Cancelled' ? 'bg-rose-50 text-rose-700' : 'bg-blue-50 text-blue-700'}`}>{plan.status}</span><button type="button" onClick={onOpen} className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600">Manage</button></div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Metric label="Estimated total" value={`₱${total.toLocaleString()}`} />
        <Metric label="Completed" value={`${completed} / ${plan.procedures.length}`} />
        <Metric label="Remaining" value={`${plan.procedures.length - completed} procedures`} />
      </div>
      <div className="mt-4 space-y-2">
        {plan.procedures.map((procedure) => (
          <div key={procedure.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-violet-50 text-xs font-bold text-violet-700">{procedure.tooth}</span>
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-700">{procedure.description}</p><p className="text-xs text-slate-400">{procedure.priority} priority · ₱{Number(procedure.cost || 0).toLocaleString()}</p></div>
            <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${procedure.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : procedure.status === 'Cancelled' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{procedure.status}</span>
          </div>
        ))}
      </div>
    </article>
  )
}

function Metric({ label, value }) {
  return <div className="rounded-xl bg-slate-50 px-3 py-3"><p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 text-sm font-bold text-slate-800">{value}</p></div>
}

function PlanModal({ plan, patientId, dentists, chart, onClose, onSave }) {
  const [form, setForm] = useState(plan || {
    title: '',
    dentistId: dentists[0]?.id || '',
    date: initialClinicalDate,
    status: 'Planned',
    procedures: [],
  })

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function addProcedure() {
    const abnormal = chart?.teeth ? Object.entries(chart.teeth).find(([, status]) => status !== 'Healthy') : null
    setForm((current) => ({
      ...current,
      procedures: [...current.procedures, {
        id: `procedure-${crypto.randomUUID()}`,
        tooth: abnormal?.[0] || '11',
        description: '',
        notes: '',
        cost: 0,
        priority: 'Normal',
        plannedDate: new Date().toISOString().slice(0, 10),
        status: 'Planned',
      }],
    }))
  }

  function updateProcedure(index, field, value) {
    setForm((current) => ({
      ...current,
      procedures: current.procedures.map((procedure, itemIndex) => itemIndex === index ? { ...procedure, [field]: value } : procedure),
    }))
  }

  function submit(event) {
    event.preventDefault()
    if (!form.title.trim()) return toast.error('Treatment plan title is required')
    if (!form.procedures.length) return toast.error('Add at least one treatment procedure')
    if (form.procedures.some((procedure) => !procedure.description.trim())) return toast.error('Every procedure needs a description')
    onSave({ ...form, patientId })
  }

  const total = form.procedures.reduce((sum, procedure) => sum + Number(procedure.cost || 0), 0)

  return (
    <Modal title={plan ? 'Manage treatment plan' : 'Create treatment plan'} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Plan title</span><input value={form.title} onChange={(event) => update('title', event.target.value)} required placeholder="Example: Comprehensive restorative care" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Responsible dentist</span><select value={form.dentistId} onChange={(event) => update('dentistId', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm">{dentists.map((dentist) => <option key={dentist.id} value={dentist.id}>{dentist.name}</option>)}</select></label>
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Planned date</span><input type="date" value={form.date} onChange={(event) => update('date', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Plan status</span><select value={form.status} onChange={(event) => update('status', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm">{recordStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between"><p className="text-sm font-bold text-slate-800">Treatment procedures</p><button type="button" onClick={addProcedure} className="text-xs font-semibold text-blue-600">Add procedure</button></div>
          <div className="space-y-3">
            {form.procedures.map((procedure, index) => (
              <div key={procedure.id} className="rounded-xl border border-slate-100 p-3">
                <div className="grid gap-2 sm:grid-cols-[90px_1fr_130px]">
                  <label><span className="mb-1 block text-[11px] font-semibold text-slate-400">FDI tooth</span><input value={procedure.tooth} onChange={(event) => updateProcedure(index, 'tooth', event.target.value)} placeholder="11" className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm" /></label>
                  <label><span className="mb-1 block text-[11px] font-semibold text-slate-400">Procedure</span><input value={procedure.description} onChange={(event) => updateProcedure(index, 'description', event.target.value)} placeholder="Treatment description" className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm" /></label>
                  <label><span className="mb-1 block text-[11px] font-semibold text-slate-400">Cost</span><input type="number" min="0" value={procedure.cost} onChange={(event) => updateProcedure(index, 'cost', event.target.value)} className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm" /></label>
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_130px_150px_32px]">
                  <input value={procedure.notes} onChange={(event) => updateProcedure(index, 'notes', event.target.value)} placeholder="Clinical notes" className="h-9 rounded-lg border border-slate-200 px-2 text-sm" />
                  <select value={procedure.priority} onChange={(event) => updateProcedure(index, 'priority', event.target.value)} className="h-9 rounded-lg border border-slate-200 px-2 text-sm">{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select>
                  <select value={procedure.status} onChange={(event) => updateProcedure(index, 'status', event.target.value)} className="h-9 rounded-lg border border-slate-200 px-2 text-sm">{recordStatuses.map((status) => <option key={status}>{status}</option>)}</select>
                  <button type="button" onClick={() => setForm((current) => ({ ...current, procedures: current.procedures.filter((_, itemIndex) => itemIndex !== index) }))} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400" aria-label="Remove procedure"><X size={15} /></button>
                </div>
                <label className="mt-2 block"><span className="mb-1 block text-[11px] font-semibold text-slate-400">Planned treatment date</span><input type="date" value={procedure.plannedDate} onChange={(event) => updateProcedure(index, 'plannedDate', event.target.value)} className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm sm:w-[180px]" /></label>
              </div>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"><p className="text-sm font-semibold text-slate-600">Estimated total</p><p className="text-lg font-bold text-slate-900">₱{total.toLocaleString()}</p></div>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Close</button><button type="submit" className="h-10 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white">{plan ? 'Save plan' : 'Create plan'}</button></div>
      </form>
    </Modal>
  )
}
