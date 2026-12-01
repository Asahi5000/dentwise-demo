import { useMemo, useState } from 'react'
import { Save, Search, Stethoscope } from 'lucide-react'
import { toast } from 'sonner'
import { developmentData } from '../data/developmentData'

const toothNumbers = [
  '18','17','16','15','14','13','12','11','21','22','23','24','25','26','27','28',
  '48','47','46','45','44','43','42','41','31','32','33','34','35','36','37','38',
]

const statuses = [
  { name: 'Healthy', color: 'bg-slate-100 border-slate-300 text-slate-700' },
  { name: 'Cavity', color: 'bg-rose-100 border-rose-300 text-rose-700' },
  { name: 'Filling', color: 'bg-blue-100 border-blue-300 text-blue-700' },
  { name: 'Crown', color: 'bg-amber-100 border-amber-300 text-amber-700' },
  { name: 'Missing', color: 'bg-slate-300 border-slate-400 text-slate-700' },
  { name: 'Root Canal', color: 'bg-violet-100 border-violet-300 text-violet-700' },
  { name: 'Extraction', color: 'bg-black border-black text-white' },
]

export default function Odontogram() {
  const data = useMemo(() => developmentData(), [])
  const [patients] = useState(() => data.getPatients())
  const [patientId, setPatientId] = useState(patients[0]?.id || '')
  const existing = useMemo(() => patientId ? data.getOdontogram(patientId) : null, [data, patientId])
  const [teeth, setTeeth] = useState(() => existing?.teeth || {})
  const [notes, setNotes] = useState(() => existing?.notes || '')
  const [selectedStatus, setSelectedStatus] = useState('Cavity')
  const [search, setSearch] = useState('')

  function choosePatient(id) {
    setPatientId(id)
    const chart = data.getOdontogram(id)
    setTeeth(chart?.teeth || {})
    setNotes(chart?.notes || '')
  }

  function setToothStatus(number) {
    setTeeth((current) => ({
      ...current,
      [number]: current[number] === selectedStatus ? 'Healthy' : selectedStatus,
    }))
  }

  function save() {
    if (!patientId) return toast.error('Select a patient')
    data.saveOdontogram(patientId, teeth, notes)
    toast.success('Dental chart saved')
  }

  const filteredPatients = patients.filter((patient) =>
    patient.name.toLowerCase().includes(search.toLowerCase())
  )
  const patient = patients.find((item) => item.id === patientId)

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-xl font-bold text-slate-900">Digital Dental Chart</h2><p className="mt-1 text-sm text-slate-500">Interactive odontogram and clinical observations</p></div>
        <button type="button" onClick={save} className="flex h-10 items-center justify-center gap-2 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white"><Save size={16} />Save chart</button>
      </div>

      <section className="grid gap-5 xl:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-slate-200/80 bg-white p-4">
          <label className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3"><Search size={15} className="text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find patient..." className="w-full bg-transparent text-sm outline-none" /></label>
          <div className="mt-3 max-h-[350px] space-y-1 overflow-y-auto">
            {filteredPatients.map((item) => (
              <button key={item.id} type="button" onClick={() => choosePatient(item.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left ${patientId === item.id ? 'bg-blue-50' : 'hover:bg-slate-50'}`}>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#dce8f7] text-xs font-bold text-[#315b91]">{item.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span>
                <span><span className="block text-sm font-semibold text-slate-800">{item.name}</span><span className="text-xs text-slate-400">{item.patientCode || 'Patient'}</span></span>
              </button>
            ))}
          </div>
        </aside>

        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 md:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Selected patient</p><p className="mt-1 text-sm font-bold text-slate-900">{patient?.name || 'No patient selected'}</p></div>
              <div className="flex flex-wrap gap-2">
                {statuses.map((status) => (
                  <button key={status.name} type="button" onClick={() => setSelectedStatus(status.name)} className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${selectedStatus === status.name ? 'ring-2 ring-blue-500 ring-offset-1 ' : ''}${status.color}`}>{status.name}</button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto pb-2">
              <div className="mx-auto min-w-[720px] max-w-[900px]">
                <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(16, minmax(0, 1fr))' }}>
                  {toothNumbers.slice(0, 16).map((number) => <Tooth key={number} number={number} status={teeth[number] || 'Healthy'} onClick={() => setToothStatus(number)} />)}
                </div>
                <div className="my-4 border-t border-dashed border-slate-300">
                  <div className="-mt-2 flex justify-center"><span className="bg-white px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-300">Midline</span></div>
                </div>
                <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(16, minmax(0, 1fr))' }}>
                  {toothNumbers.slice(16).map((number) => <Tooth key={number} number={number} status={teeth[number] || 'Healthy'} onClick={() => setToothStatus(number)} />)}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <label className="block"><span className="mb-2 block text-sm font-bold text-slate-800">Clinical notes</span><textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows="5" placeholder="Document findings, treatment notes, and recommendations..." className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400" /></label>
          </div>
        </section>
      </section>
    </div>
  )
}

function Tooth({ number, status, onClick }) {
  const statusClass = statuses.find((item) => item.name === status)?.color || statuses[0].color
  return (
    <button type="button" onClick={onClick} className="group flex flex-col items-center gap-1" aria-label={`Tooth ${number}: ${status}`}>
      <span className={`grid h-10 w-full max-w-11 place-items-center rounded-[45%_45%_55%_55%] border-2 text-xs font-bold transition group-hover:-translate-y-0.5 ${statusClass}`}>
        <Stethoscope size={13} strokeWidth={1.8} />
      </span>
      <span className="text-[10px] font-semibold text-slate-500">{number}</span>
    </button>
  )
}
