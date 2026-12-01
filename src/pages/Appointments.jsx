import { useMemo, useState } from 'react'
import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Plus,
  Search,
  Settings2,
  Stethoscope,
  UserRound,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { developmentData } from '../data/developmentData'
import { getAvailableSlots } from '../utils/appointmentAvailability'

const initialCalendarDate = new Date()
const initialDateKey = initialCalendarDate.toISOString().slice(0, 10)
const statusOptions = ['Pending', 'Confirmed', 'Checked In', 'In Progress', 'Completed', 'Cancelled', 'No Show']
const statusStyles = {
  Pending: 'bg-slate-100 text-slate-700',
  Confirmed: 'bg-blue-50 text-blue-700',
  'Checked In': 'bg-violet-50 text-violet-700',
  'In Progress': 'bg-amber-50 text-amber-700',
  Completed: 'bg-emerald-50 text-emerald-700',
  Cancelled: 'bg-rose-50 text-rose-700',
  'No Show': 'bg-slate-200 text-slate-600',
}

function StatusBadge({ status }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status] || statusStyles.Pending}`}>{status}</span>
}

export default function Appointments() {
  const data = useMemo(() => developmentData(), [])
  const [patients, setPatients] = useState(() => data.getPatients())
  const [appointments, setAppointments] = useState(() => data.getAppointments())
  const [dentists, setDentists] = useState(() => data.getDentists())
  const [services] = useState(() => data.services)
  const [view, setView] = useState('List')
  const [currentDate, setCurrentDate] = useState(initialCalendarDate)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [dentistFilter, setDentistFilter] = useState('All')
  const [modal, setModal] = useState(null)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [patientMode, setPatientMode] = useState('existing')

  const refresh = () => {
    setAppointments(data.getAppointments())
    setPatients(data.getPatients())
    setDentists(data.getDentists())
  }

  const filteredAppointments = appointments.filter((appointment) => {
    const patient = patients.find((item) => item.id === appointment.patientId)
    const dentist = dentists.find((item) => item.id === appointment.dentistId)
    const matchesSearch = !search || `${patient?.name} ${dentist?.name}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch &&
      (statusFilter === 'All' || appointment.status === statusFilter) &&
      (dentistFilter === 'All' || appointment.dentistId === dentistFilter)
  })

  function updateStatus(appointment, status) {
    const historyDelta = { status, at: new Date().toISOString(), note: `Status changed to ${status}` }
    const saved = data.saveAppointment({ ...appointment, status, historyDelta })
    setSelectedAppointment(saved)
    refresh()
    toast.success(`Appointment marked ${status}`)
  }

  function cancelAppointment(appointment) {
    updateStatus(appointment, 'Cancelled')
  }

  function openNewAppointment() {
    setPatientMode('existing')
    setModal('form')
  }

  function navigateDate(direction) {
    if (view === 'Month') setCurrentDate((date) => addMonths(date, direction))
    else setCurrentDate((date) => addDays(date, view === 'Day' ? direction : direction * 7))
  }

  const dateLabel = view === 'Month'
    ? format(currentDate, 'MMMM yyyy')
    : view === 'Week'
      ? `${format(startOfWeek(currentDate), 'MMM d')} - ${format(endOfWeek(currentDate), 'MMM d, yyyy')}`
      : format(currentDate, 'MMMM d, yyyy')

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Appointment Management</h2>
          <p className="mt-1 text-sm text-slate-500">{appointments.length} appointments in the schedule</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setModal('schedules')} className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-600"><Settings2 size={16} />Schedules</button>
          <button type="button" onClick={openNewAppointment} className="flex h-10 items-center gap-2 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/10"><Plus size={17} />New appointment</button>
        </div>
      </div>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_4px_18px_rgba(15,23,42,0.03)] md:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3">
            <Search size={16} className="text-slate-400" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search patient or dentist..." className="w-full bg-transparent text-sm outline-none" />
          </label>
          <div className="flex flex-wrap gap-2">
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-slate-600">
              <option>All</option>{statusOptions.map((status) => <option key={status}>{status}</option>)}
            </select>
            <select value={dentistFilter} onChange={(event) => setDentistFilter(event.target.value)} className="h-10 max-w-[180px] rounded-xl border border-slate-200 px-3 text-sm text-slate-600">
              <option value="All">All dentists</option>{dentists.map((dentist) => <option key={dentist.id} value={dentist.id}>{dentist.name}</option>)}
            </select>
            <div className="flex rounded-xl border border-slate-200 p-1">
              {['Day', 'Week', 'Month', 'List'].map((item) => (
                <button key={item} type="button" onClick={() => setView(item)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${view === item ? 'bg-[#10233b] text-white' : 'text-slate-500 hover:bg-slate-50'}`}>{item}</button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {view !== 'List' && (
        <section className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <button type="button" onClick={() => navigateDate(-1)} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200"><ChevronLeft size={17} /></button>
            <div className="text-center"><p className="font-bold text-slate-900">{dateLabel}</p><button type="button" onClick={() => setCurrentDate(new Date())} className="mt-1 text-xs font-semibold text-blue-600">Today</button></div>
            <button type="button" onClick={() => navigateDate(1)} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200"><ChevronRight size={17} /></button>
          </div>
          {view === 'Month' ? (
            <MonthCalendar date={currentDate} appointments={filteredAppointments} patients={patients} onSelect={(appointment) => { setSelectedAppointment(appointment); setModal('details') }} />
          ) : (
            <TimeGrid view={view} date={currentDate} appointments={filteredAppointments} patients={patients} dentists={dentists} onSelect={(appointment) => { setSelectedAppointment(appointment); setModal('details') }} />
          )}
        </section>
      )}

      {view === 'List' && (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.03)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead><tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400"><th className="px-5 py-3">Date & time</th><th className="px-5 py-3">Patient</th><th className="px-5 py-3">Dentist</th><th className="px-5 py-3">Service</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead>
              <tbody>
                {filteredAppointments.map((appointment) => {
                  const patient = patients.find((item) => item.id === appointment.patientId)
                  const dentist = dentists.find((item) => item.id === appointment.dentistId)
                  const serviceNames = appointment.serviceIds.map((id) => services.find((item) => item.id === id)?.name).filter(Boolean).join(', ')
                  return (
                    <tr key={appointment.id} className="border-b border-slate-100/80 last:border-0">
                      <td className="px-5 py-4"><p className="text-sm font-semibold text-slate-800">{format(new Date(`${appointment.date}T12:00:00`), 'MMM d, yyyy')}</p><p className="mt-1 text-xs text-slate-400">{appointment.startTime} · {appointment.duration} min</p></td>
                      <td className="px-5 py-4"><button type="button" onClick={() => { setSelectedAppointment(appointment); setModal('details') }} className="font-semibold text-slate-800 hover:text-blue-600">{patient?.name || 'Unknown patient'}</button></td>
                      <td className="px-5 py-4 text-sm text-slate-600">{dentist?.name}</td>
                      <td className="px-5 py-4 text-sm text-slate-600">{serviceNames}</td>
                      <td className="px-5 py-4"><StatusBadge status={appointment.status} /></td>
                      <td className="px-5 py-4"><button type="button" onClick={() => { setSelectedAppointment(appointment); setModal('details') }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600">Details</button></td>
                    </tr>
                  )
                })}
                {filteredAppointments.length === 0 && (
                  <tr><td colSpan="6" className="px-5 py-12 text-center text-sm text-slate-400">No appointments match these filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {modal === 'form' && (
        <AppointmentForm
          patients={patients}
          dentists={dentists}
          services={services}
          appointments={appointments}
          patientMode={patientMode}
          setPatientMode={setPatientMode}
          appointment={selectedAppointment}
          onClose={() => { setModal(null); setSelectedAppointment(null) }}
          onSave={(appointment) => {
            let savedAppointment = appointment
            if (appointment.newPatient) {
              const savedPatient = data.savePatient(appointment.newPatient)
              savedAppointment = { ...appointment, patientId: savedPatient.id }
            }
            delete savedAppointment.newPatient
            data.saveAppointment(savedAppointment)
            refresh()
            setModal(null)
            setSelectedAppointment(null)
            toast.success(selectedAppointment ? 'Appointment rescheduled' : 'Appointment registered')
          }}
        />
      )}
      {modal === 'details' && selectedAppointment && (
        <DetailsModal
          appointment={selectedAppointment}
          patients={patients}
          dentists={dentists}
          services={services}
          onClose={() => { setModal(null); setSelectedAppointment(null) }}
          onStatus={(status) => updateStatus(selectedAppointment, status)}
          onCancel={() => cancelAppointment(selectedAppointment)}
          onReschedule={() => setModal('form')}
        />
      )}
      {modal === 'schedules' && (
        <ScheduleModal dentists={dentists} onClose={() => setModal(null)} onSave={(dentistId, schedule, breaks) => {
          data.saveDentistSchedule(dentistId, schedule, breaks)
          refresh()
          setModal(null)
          toast.success('Dentist schedule updated')
        }} />
      )}
    </div>
  )
}

function MonthCalendar({ date, appointments, patients, onSelect }) {
  const start = startOfWeek(startOfMonth(date), { weekStartsOn: 1 })
  const end = endOfWeek(endOfMonth(date), { weekStartsOn: 1 })
  const days = []
  let cursor = start
  while (cursor <= end) {
    days.push(cursor)
    cursor = addDays(cursor, 1)
  }

  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[760px] grid-cols-7">
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
          <div key={day} className="border-b border-r border-slate-100 px-3 py-2 text-xs font-semibold text-slate-400 last:border-r-0">{day}</div>
        ))}
        {days.map((day) => {
          const dateKey = format(day, 'yyyy-MM-dd')
          const dayAppointments = appointments.filter((appointment) => appointment.date === dateKey)
          return (
            <div key={dateKey} className={`min-h-[120px] border-b border-r border-slate-100 p-2 last:border-r-0 ${format(day, 'M') !== format(date, 'M') ? 'bg-slate-50/50' : ''}`}>
              <span className={`grid h-7 w-7 place-items-center rounded-full text-xs ${dateKey === initialDateKey ? 'bg-blue-600 font-bold text-white' : 'text-slate-500'}`}>{format(day, 'd')}</span>
              <div className="mt-1 space-y-1">
                {dayAppointments.slice(0, 3).map((appointment) => {
                  const patient = patients.find((item) => item.id === appointment.patientId)
                  return (
                    <button key={appointment.id} type="button" onClick={() => onSelect(appointment)} className="block w-full truncate rounded-md border-l-2 border-blue-500 bg-blue-50 px-1.5 py-1 text-left text-[10px] font-semibold text-blue-700">
                      {appointment.startTime} {patient?.name}
                    </button>
                  )
                })}
                {dayAppointments.length > 3 && <p className="text-[10px] font-semibold text-slate-400">+{dayAppointments.length - 3} more</p>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function TimeGrid({ view, date, appointments, patients, dentists, onSelect }) {
  const days = view === 'Day' ? [date] : Array.from({ length: 7 }, (_, index) => addDays(startOfWeek(date, { weekStartsOn: 1 }), index))
  return (
    <div className="overflow-x-auto">
      <div className={`grid min-w-[760px] ${view === 'Day' ? 'grid-cols-[70px_1fr]' : 'grid-cols-[70px_repeat(7,minmax(90px,1fr))]'}`}>
        <div className="border-b border-r border-slate-100" />
        {days.map((day) => (
          <div key={format(day, 'yyyy-MM-dd')} className="border-b border-r border-slate-100 px-2 py-3 text-center last:border-r-0">
            <p className="text-xs font-semibold text-slate-400">{format(day, 'EEE')}</p>
            <p className="mt-1 text-sm font-bold text-slate-800">{format(day, 'd')}</p>
          </div>
        ))}
        {Array.from({ length: 10 }, (_, index) => index + 8).map((hour) => (
          <>
            <div key={`time-${hour}`} className="border-b border-r border-slate-100 px-2 py-4 text-right text-[11px] text-slate-400">{String(hour).padStart(2, '0')}:00</div>
            {days.map((day) => {
              const dateKey = format(day, 'yyyy-MM-dd')
              const hourAppointments = appointments.filter((appointment) => appointment.date === dateKey && Number(appointment.startTime.split(':')[0]) === hour)
              return (
                <div key={`${dateKey}-${hour}`} className="min-h-[68px] border-b border-r border-slate-100 p-1 last:border-r-0">
                  {hourAppointments.map((appointment) => {
                    const patient = patients.find((item) => item.id === appointment.patientId)
                    const dentist = dentists.find((item) => item.id === appointment.dentistId)
                    return (
                      <button key={appointment.id} type="button" onClick={() => onSelect(appointment)} className="mb-1 w-full rounded-md border-l-2 border-blue-500 bg-blue-50 px-2 py-1.5 text-left">
                        <span className="block text-[10px] font-bold text-blue-700">{appointment.startTime}</span>
                        <span className="block truncate text-[11px] font-semibold text-slate-700">{patient?.name}</span>
                        <span className="block truncate text-[10px] text-slate-400">{dentist?.name}</span>
                      </button>
                    )
                  })}
                </div>
              )
            })}
          </>
        ))}
      </div>
    </div>
  )
}

function AppointmentForm({ patients, dentists, services, appointments, patientMode, setPatientMode, appointment, onClose, onSave }) {
  const selectableDentists = dentists.filter((item) => item.status !== 'Inactive' || item.id === appointment?.dentistId)
  const [patientId, setPatientId] = useState(appointment?.patientId || '')
  const [newPatient, setNewPatient] = useState({ name: '', phone: '', email: '', birthDate: '', gender: 'Female' })
  const [dentistId, setDentistId] = useState(appointment?.dentistId || selectableDentists[0]?.id || '')
  const [serviceIds, setServiceIds] = useState(appointment?.serviceIds || [])
  const [date, setDate] = useState(appointment?.date || initialDateKey)
  const [startTime, setStartTime] = useState(appointment?.startTime || '')
  const [status, setStatus] = useState(appointment?.status || 'Pending')
  const [notes, setNotes] = useState(appointment?.notes || '')

  const duration = services.filter((service) => serviceIds.includes(service.id)).reduce((sum, service) => sum + service.duration, 0)
  const dentist = dentists.find((item) => item.id === dentistId)
  const slots = getAvailableSlots(dentist, date, duration || 30, appointments, appointment?.id)

  function toggleService(id) {
    setServiceIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
    setStartTime('')
  }

  function submit(event) {
    event.preventDefault()
    if (patientMode === 'existing' && !patientId) return toast.error('Select an existing patient')
    if (patientMode === 'new' && !newPatient.name.trim()) return toast.error('Enter the patient name')
    if (!dentistId) return toast.error('Select a dentist')
    if (!serviceIds.length) return toast.error('Select at least one dental service')
    if (!startTime) return toast.error('Select an available time slot')

    const createdPatient = patientMode === 'new' ? newPatient : null
    onSave({
      ...(appointment?.id ? { id: appointment.id } : {}),
      patientId: patientMode === 'existing' ? patientId : `new:${crypto.randomUUID()}`,
      newPatient: createdPatient ? { ...createdPatient, id: `patient-${crypto.randomUUID()}` } : null,
      dentistId,
      serviceIds,
      date,
      startTime,
      duration,
      status,
      notes,
      historyDelta: appointment?.id ? { status, at: new Date().toISOString(), note: 'Appointment details updated' } : undefined,
    })
  }

  return (
    <Modal title={appointment ? 'Reschedule appointment' : 'Register appointment'} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-5">
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-700">Patient</p>
          <div className="mb-3 flex rounded-xl border border-slate-200 p-1">
            <button type="button" onClick={() => setPatientMode('existing')} className={`flex-1 rounded-lg py-2 text-sm font-semibold ${patientMode === 'existing' ? 'bg-slate-900 text-white' : 'text-slate-500'}`}>Existing patient</button>
            <button type="button" onClick={() => setPatientMode('new')} className={`flex-1 rounded-lg py-2 text-sm font-semibold ${patientMode === 'new' ? 'bg-slate-900 text-white' : 'text-slate-500'}`}>New patient</button>
          </div>
          {patientMode === 'existing' ? (
            <select value={patientId} onChange={(event) => setPatientId(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"><option value="">Select patient</option>{patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}</select>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <input required value={newPatient.name} onChange={(event) => setNewPatient({ ...newPatient, name: event.target.value })} placeholder="Full name" className="h-11 rounded-xl border border-slate-200 px-3 text-sm" />
              <input value={newPatient.phone} onChange={(event) => setNewPatient({ ...newPatient, phone: event.target.value })} placeholder="Phone number" className="h-11 rounded-xl border border-slate-200 px-3 text-sm" />
              <input type="email" value={newPatient.email} onChange={(event) => setNewPatient({ ...newPatient, email: event.target.value })} placeholder="Email address" className="h-11 rounded-xl border border-slate-200 px-3 text-sm" />
              <input type="date" value={newPatient.birthDate} onChange={(event) => setNewPatient({ ...newPatient, birthDate: event.target.value })} className="h-11 rounded-xl border border-slate-200 px-3 text-sm" />
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Dentist</span><select value={dentistId} onChange={(event) => { setDentistId(event.target.value); setStartTime('') }} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"><option value="">Select dentist</option>{selectableDentists.map((dentist) => <option key={dentist.id} value={dentist.id}>{dentist.name}</option>)}</select></label>
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Status</span><select value={status} onChange={(event) => setStatus(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm">{statusOptions.map((item) => <option key={item}>{item}</option>)}</select></label>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold text-slate-700">Dental services</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {services.map((service) => (
              <label key={service.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${serviceIds.includes(service.id) ? 'border-blue-400 bg-blue-50' : 'border-slate-200'}`}>
                <input type="checkbox" checked={serviceIds.includes(service.id)} onChange={() => toggleService(service.id)} />
                <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-700">{service.name}</span><span className="text-xs text-slate-400">{service.duration} min · ₱{service.price.toLocaleString()}</span></span>
              </label>
            ))}
          </div>
          {duration > 0 && <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-blue-600"><Clock3 size={13} />Total duration: {duration} minutes</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
          <label><span className="mb-2 block text-sm font-semibold text-slate-700">Date</span><input type="date" value={date} onChange={(event) => { setDate(event.target.value); setStartTime('') }} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Available time slots</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {slots.map((slot) => <button key={slot} type="button" onClick={() => setStartTime(slot)} className={`h-9 rounded-lg border text-xs font-semibold ${startTime === slot ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 text-slate-600 hover:border-blue-300'}`}>{slot}</button>)}
            </div>
            {slots.length === 0 && <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-400">No available slots for this dentist, date, and duration.</p>}
          </div>
        </div>

        <label><span className="mb-2 block text-sm font-semibold text-slate-700">Notes</span><textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows="3" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none" /></label>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Cancel</button><button type="submit" className="h-10 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white">{appointment ? 'Save changes' : 'Register appointment'}</button></div>
      </form>
    </Modal>
  )
}

function Modal({ title, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className={`max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl ${wide ? 'max-w-3xl' : 'max-w-xl'}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
          <h3 className="font-bold text-slate-900">{title}</h3>
          <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-50" aria-label="Close"><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

function DetailsModal({ appointment, patients, dentists, services, onClose, onStatus, onCancel, onReschedule }) {
  const patient = patients.find((item) => item.id === appointment.patientId)
  const dentist = dentists.find((item) => item.id === appointment.dentistId)
  const serviceNames = appointment.serviceIds.map((id) => services.find((item) => item.id === id)?.name).filter(Boolean)

  return (
    <Modal title="Appointment details" onClose={onClose}>
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <InfoCard icon={<UserRound size={17} />} label="Patient" value={patient?.name || 'Unknown patient'} />
          <InfoCard icon={<Stethoscope size={17} />} label="Dentist" value={dentist?.name || 'Not assigned'} />
          <InfoCard icon={<CalendarDays size={17} />} label="Date" value={format(new Date(`${appointment.date}T12:00:00`), 'MMM d, yyyy')} />
          <InfoCard icon={<Clock3 size={17} />} label="Time" value={`${appointment.startTime} · ${appointment.duration} min`} />
        </div>

        <div className="rounded-xl border border-slate-100 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Services</p>
          <div className="mt-2 flex flex-wrap gap-2">{serviceNames.map((name) => <span key={name} className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{name}</span>)}</div>
          {appointment.notes && <p className="mt-3 text-sm text-slate-600">{appointment.notes}</p>}
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between"><p className="text-sm font-bold text-slate-800">Status</p><StatusBadge status={appointment.status} /></div>
          <select value={appointment.status} onChange={(event) => onStatus(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm">
            {statusOptions.map((status) => <option key={status}>{status}</option>)}
          </select>
        </div>

        <div>
          <p className="mb-3 text-sm font-bold text-slate-800">Status history</p>
          <div className="space-y-3">
            {[...(appointment.history || [])].reverse().map((entry, index) => (
              <div key={`${entry.at}-${index}`} className="flex gap-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                <div><p className="text-sm font-semibold text-slate-700">{entry.status}</p><p className="text-xs text-slate-400">{entry.note} · {format(new Date(entry.at), 'MMM d, h:mm a')}</p></div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
          {appointment.status !== 'Cancelled' && <button type="button" onClick={onCancel} className="h-10 rounded-xl border border-rose-200 px-4 text-sm font-semibold text-rose-600">Cancel appointment</button>}
          <button type="button" onClick={onReschedule} className="h-10 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white">Reschedule</button>
        </div>
      </div>
    </Modal>
  )
}

function InfoCard({ icon, label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 p-3">
      <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-500">{icon}</span>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 truncate text-sm font-semibold text-slate-800">{value}</p>
    </div>
  )
}

function ScheduleModal({ dentists, onClose, onSave }) {
  const [dentistId, setDentistId] = useState(dentists[0]?.id || '')
  const dentist = dentists.find((item) => item.id === dentistId) || dentists[0]
  const [schedule, setSchedule] = useState(() => ({ ...(dentist?.schedule || {}) }))
  const [breaks, setBreaks] = useState(() => (dentist?.breaks || []).map((item) => ({ ...item })))

  function chooseDentist(id) {
    const next = dentists.find((item) => item.id === id)
    setDentistId(id)
    setSchedule({ ...(next?.schedule || {}) })
    setBreaks((next?.breaks || []).map((item) => ({ ...item })))
  }

  function setDay(day, value) {
    setSchedule((current) => {
      const next = { ...current }
      if (value) next[day] = next[day] || ['09:00', '17:00']
      else delete next[day]
      return next
    })
  }

  function setDayTime(day, index, value) {
    setSchedule((current) => {
      const times = [...(current[day] || ['09:00', '17:00'])]
      times[index] = value
      return { ...current, [day]: times }
    })
  }

  return (
    <Modal title="Dentist working schedules" onClose={onClose} wide>
      <div className="space-y-5">
        <label><span className="mb-2 block text-sm font-semibold text-slate-700">Dentist</span><select value={dentistId} onChange={(event) => chooseDentist(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm">{dentists.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
        <div className="space-y-2">
          {[1, 2, 3, 4, 5, 6, 0].map((day) => (
            <div key={day} className="grid items-center gap-2 rounded-xl border border-slate-100 p-3 sm:grid-cols-[140px_1fr]">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={Boolean(schedule[day])} onChange={(event) => setDay(day, event.target.checked)} />{['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][day]}</label>
              {schedule[day] && <div className="flex items-center gap-2"><input type="time" value={schedule[day][0]} onChange={(event) => setDayTime(day, 0, event.target.value)} className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm" /><span className="text-slate-400">to</span><input type="time" value={schedule[day][1]} onChange={(event) => setDayTime(day, 1, event.target.value)} className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm" /></div>}
            </div>
          ))}
        </div>
        <div>
          <div className="mb-2 flex items-center justify-between"><p className="text-sm font-semibold text-slate-700">Breaks</p><button type="button" onClick={() => setBreaks((current) => [...current, { from: '12:00', to: '13:00' }])} className="text-xs font-semibold text-blue-600">Add break</button></div>
          <div className="space-y-2">
            {breaks.map((breakTime, index) => (
              <div key={index} className="flex items-center gap-2">
                <input type="time" value={breakTime.from} onChange={(event) => setBreaks((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, from: event.target.value } : item))} className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm" />
                <span className="text-slate-400">to</span>
                <input type="time" value={breakTime.to} onChange={(event) => setBreaks((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, to: event.target.value } : item))} className="h-9 w-full rounded-lg border border-slate-200 px-2 text-sm" />
                <button type="button" onClick={() => setBreaks((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400"><X size={16} /></button>
              </div>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Close</button><button type="button" onClick={() => onSave(dentistId, schedule, breaks)} className="h-10 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white">Save schedule</button></div>
      </div>
    </Modal>
  )
}
