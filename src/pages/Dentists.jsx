import { useMemo, useState } from 'react'
import { CalendarDays, Mail, Pencil, Phone, Plus, Search, Stethoscope, UserRound, X } from 'lucide-react'
import { toast } from 'sonner'
import { developmentData } from '../data/developmentData'

const weekDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function blankDentist() {
  return {
    name: '',
    specialty: '',
    email: '',
    phone: '',
    licenseNumber: '',
    color: '#3b82f6',
    status: 'Active',
    schedule: { 1: ['09:00', '17:00'], 2: ['09:00', '17:00'], 3: ['09:00', '17:00'], 4: ['09:00', '17:00'], 5: ['09:00', '17:00'] },
    breaks: [{ from: '12:00', to: '13:00' }],
  }
}

export default function Dentists() {
  const data = useMemo(() => developmentData(), [])
  const [dentists, setDentists] = useState(() => data.getDentists())
  const [appointments] = useState(() => data.getAppointments())
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)

  const activeCount = dentists.filter((dentist) => dentist.status !== 'Inactive').length
  const filtered = dentists.filter((dentist) =>
    (statusFilter === 'All' || (dentist.status || 'Active') === statusFilter) &&
    `${dentist.name} ${dentist.specialty} ${dentist.email || ''} ${dentist.licenseNumber || ''}`.toLowerCase().includes(search.toLowerCase())
  )

  function refresh() {
    setDentists(data.getDentists())
  }

  function setDentistStatus(dentist) {
    const nextStatus = dentist.status === 'Inactive' ? 'Active' : 'Inactive'
    const action = nextStatus === 'Inactive' ? 'deactivate' : 'reactivate'
    if (!window.confirm(`${action[0].toUpperCase()}${action.slice(1)} ${dentist.name}? Existing appointments and clinical history will be preserved.`)) return
    try {
      data.setDentistStatus(dentist.id, nextStatus)
      refresh()
      toast.success(`${dentist.name} ${nextStatus === 'Active' ? 'reactivated' : 'deactivated'}`)
    } catch (error) {
      toast.error(error.message)
    }
  }

  function save(dentist) {
    try {
      data.saveDentist(dentist)
      refresh()
      setModal(null)
      toast.success(selected ? 'Dentist profile updated' : 'Dentist added')
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-xl font-bold text-slate-900">Dentist Management</h2><p className="mt-1 text-sm text-slate-500">Manage clinician profiles, availability, and status.</p></div>
        <button type="button" onClick={() => { setSelected(null); setModal('form') }} className="flex h-10 items-center justify-center gap-2 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white"><Plus size={17} />Add dentist</button>
      </div>

      <section className="grid gap-4 sm:grid-cols-3">
        <Metric label="Total dentists" value={dentists.length} icon={Stethoscope} />
        <Metric label="Active clinicians" value={activeCount} icon={UserRound} />
        <Metric label="Appointment records" value={appointments.length} icon={CalendarDays} />
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <label className="flex h-10 max-w-md flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3"><Search size={16} className="text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, specialty, email, or license..." className="w-full bg-transparent text-sm outline-none" /></label>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600"><option>All</option><option>Active</option><option>Inactive</option></select>
        </div>
        {filtered.length ? <div className="grid gap-4 p-4 lg:grid-cols-2">
          {filtered.map((dentist) => {
            const dentistAppointments = appointments.filter((appointment) => appointment.dentistId === dentist.id)
            return <article key={dentist.id} className="rounded-2xl border border-slate-200 p-4">
              <div className="flex items-start gap-3">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white" style={{ backgroundColor: dentist.color || '#3b82f6' }}><Stethoscope size={21} /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-slate-900">{dentist.name}</h3><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${(dentist.status || 'Active') === 'Inactive' ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-700'}`}>{dentist.status || 'Active'}</span></div>
                  <p className="mt-1 text-sm text-slate-500">{dentist.specialty}</p>
                </div>
                <button type="button" onClick={() => { setSelected(dentist); setModal('form') }} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-50 hover:text-blue-600" aria-label={`Edit ${dentist.name}`}><Pencil size={16} /></button>
              </div>
              <div className="mt-4 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                <p className="flex min-w-0 items-center gap-2"><Mail size={14} className="shrink-0 text-slate-400" /><span className="truncate">{dentist.email || 'Email not provided'}</span></p>
                <p className="flex items-center gap-2"><Phone size={14} className="shrink-0 text-slate-400" />{dentist.phone || 'Phone not provided'}</p>
                <p className="flex items-center gap-2"><CalendarDays size={14} className="shrink-0 text-slate-400" />{dentistAppointments.length} linked appointments</p>
                <p className="truncate text-slate-400">License: {dentist.licenseNumber || 'Not provided'}</p>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Working days</p>
                <div className="flex flex-wrap gap-1.5">
                  {weekDays.map((day, index) => {
                    const hours = dentist.schedule?.[index]
                    return <span key={day} title={hours ? `${hours[0]}-${hours[1]}` : `${day}: not scheduled`} className={`rounded-md px-2 py-1 text-[11px] font-semibold ${hours ? 'bg-blue-50 text-blue-700' : 'bg-slate-50 text-slate-300'}`}>{dayLabels[index]}{hours ? ` ${hours[0]}–${hours[1]}` : ''}</span>
                  })}
                </div>
                {dentist.breaks?.length > 0 && <p className="mt-2 text-xs text-slate-400">Break{dentist.breaks.length > 1 ? 's' : ''}: {dentist.breaks.map((item) => `${item.from}–${item.to}`).join(', ')}</p>}
              </div>
              <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                <button type="button" onClick={() => setDentistStatus(dentist)} className={`h-9 rounded-lg border px-3 text-xs font-semibold ${dentist.status === 'Inactive' ? 'border-emerald-200 text-emerald-700 hover:bg-emerald-50' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{dentist.status === 'Inactive' ? 'Reactivate' : 'Deactivate'}</button>
              </div>
            </article>
          })}
        </div> : <div className="px-5 py-14 text-center"><Stethoscope className="mx-auto text-slate-300" size={30} /><p className="mt-3 text-sm font-semibold text-slate-600">No dentists found</p><p className="mt-1 text-sm text-slate-400">Change your search or add a dentist profile.</p></div>}
      </section>

      {modal === 'form' && <DentistForm dentist={selected} onClose={() => setModal(null)} onSave={save} />}
    </div>
  )
}

function Metric({ label, value, icon: Icon }) {
  return <article className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold text-slate-900">{value}</p></div><span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600"><Icon size={20} /></span></article>
}

function Modal({ title, onClose, children }) {
  return <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4"><div className="max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"><div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4"><h3 className="font-bold text-slate-900">{title}</h3><button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400" aria-label="Close"><X size={18} /></button></div><div className="p-5">{children}</div></div></div>
}

function DentistForm({ dentist, onClose, onSave }) {
  const [form, setForm] = useState(() => dentist ? { ...dentist, status: dentist.status || 'Active', schedule: dentist.schedule || {}, breaks: dentist.breaks || [] } : blankDentist())

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  function toggleDay(day, enabled) {
    setForm((current) => {
      const schedule = { ...current.schedule }
      if (enabled) schedule[day] = ['09:00', '17:00']
      else delete schedule[day]
      return { ...current, schedule }
    })
  }

  function updateDay(day, index, value) {
    setForm((current) => ({ ...current, schedule: { ...current.schedule, [day]: current.schedule[day].map((time, position) => position === index ? value : time) } }))
  }

  function updateBreak(index, field, value) {
    setForm((current) => ({ ...current, breaks: current.breaks.map((item, breakIndex) => breakIndex === index ? { ...item, [field]: value } : item) }))
  }

  function submit(event) {
    event.preventDefault()
    if (!form.name.trim()) return toast.error('Dentist name is required')
    if (!form.specialty.trim()) return toast.error('Specialty is required')
    if (!Object.keys(form.schedule).length) return toast.error('Set at least one working day')
    if (Object.values(form.schedule).some(([start, end]) => start >= end)) return toast.error('Each workday must end after it starts')
    if (form.breaks.some((item) => !item.from || !item.to || item.from >= item.to)) return toast.error('Each break must have a valid start and end')
    onSave(form)
  }

  return <Modal title={dentist ? 'Edit dentist profile' : 'Add dentist'} onClose={onClose}>
    <form onSubmit={submit} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" required value={form.name} onChange={(value) => update('name', value)} />
        <Field label="Specialty" required value={form.specialty} onChange={(value) => update('specialty', value)} placeholder="e.g. General Dentistry" />
        <Field label="Email" type="email" value={form.email || ''} onChange={(value) => update('email', value)} />
        <Field label="Phone" value={form.phone || ''} onChange={(value) => update('phone', value)} />
        <Field label="Professional license number" value={form.licenseNumber || ''} onChange={(value) => update('licenseNumber', value)} />
        <label><span className="mb-2 block text-sm font-semibold text-slate-700">Profile color</span><input type="color" value={form.color || '#3b82f6'} onChange={(event) => update('color', event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 p-1" /></label>
      </div>
      <div>
        <p className="mb-3 text-sm font-bold text-slate-800">Weekly working schedule</p>
        <div className="space-y-2">{weekDays.map((day, index) => {
          const hours = form.schedule[index]
          return <div key={day} className="grid items-center gap-2 rounded-xl border border-slate-100 p-3 sm:grid-cols-[145px_1fr]">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={Boolean(hours)} onChange={(event) => toggleDay(index, event.target.checked)} />{day}</label>
            {hours ? <div className="flex items-center gap-2"><input aria-label={`${day} start time`} type="time" value={hours[0]} onChange={(event) => updateDay(index, 0, event.target.value)} className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm" /><span className="text-slate-400">to</span><input aria-label={`${day} end time`} type="time" value={hours[1]} onChange={(event) => updateDay(index, 1, event.target.value)} className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm" /></div> : <span className="text-xs text-slate-400">Not scheduled</span>}
          </div>
        })}</div>
      </div>
      <div>
        <div className="mb-3 flex items-center justify-between"><p className="text-sm font-bold text-slate-800">Breaks</p><button type="button" onClick={() => update('breaks', [...form.breaks, { from: '12:00', to: '13:00' }])} className="text-xs font-semibold text-blue-600">Add break</button></div>
        <div className="space-y-2">{form.breaks.map((item, index) => <div key={`${index}-${item.from}`} className="flex items-center gap-2"><input aria-label={`Break ${index + 1} start`} type="time" value={item.from} onChange={(event) => updateBreak(index, 'from', event.target.value)} className="h-10 flex-1 rounded-lg border border-slate-200 px-2 text-sm" /><span className="text-slate-400">to</span><input aria-label={`Break ${index + 1} end`} type="time" value={item.to} onChange={(event) => updateBreak(index, 'to', event.target.value)} className="h-10 flex-1 rounded-lg border border-slate-200 px-2 text-sm" /><button type="button" onClick={() => update('breaks', form.breaks.filter((_, breakIndex) => breakIndex !== index))} className="rounded-lg px-2 py-2 text-xs font-semibold text-rose-600">Remove</button></div>)}</div>
      </div>
      {dentist && <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={form.status !== 'Inactive'} onChange={(event) => update('status', event.target.checked ? 'Active' : 'Inactive')} />Active and bookable</label>}
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Cancel</button><button type="submit" className="h-10 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white">{dentist ? 'Save changes' : 'Add dentist'}</button></div>
    </form>
  </Modal>
}

function Field({ label, value, onChange, type = 'text', required = false, placeholder = '' }) {
  return <label><span className="mb-2 block text-sm font-semibold text-slate-700">{label}{required ? ' *' : ''}</span><input type={type} required={required} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
}
