import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, CalendarDays, Check, Clock3, SkipForward, UserPlus, X } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { developmentData } from '../data/developmentData'

const statusStyles = {
  Waiting: 'bg-amber-50 text-amber-700',
  Called: 'bg-blue-50 text-blue-700',
  Serving: 'bg-violet-50 text-violet-700',
  Completed: 'bg-emerald-50 text-emerald-700',
  Skipped: 'bg-slate-100 text-slate-700',
  Cancelled: 'bg-rose-50 text-rose-700',
}

function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

function StatusBadge({ status }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status] || statusStyles.Waiting}`}>{status}</span>
}

export default function Queue() {
  const data = useMemo(() => developmentData(), [])
  const [entries, setEntries] = useState(() => data.getQueueEntries())
  const [dentists, setDentists] = useState(() => data.getDentists())
  const [patients, setPatients] = useState(() => data.getPatients())
  const [appointments, setAppointments] = useState(() => data.getAppointments())
  const [dentistFilter, setDentistFilter] = useState('All')
  const [dateFilter, setDateFilter] = useState(todayKey())
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('Live')
  const [modal, setModal] = useState(null)
  const [trackingNumber, setTrackingNumber] = useState('')
  const [now, setNow] = useState(0)

  const refresh = useCallback(() => {
    setEntries(data.getQueueEntries())
    setDentists(data.getDentists())
    setPatients(data.getPatients())
    setAppointments(data.getAppointments())
  }, [data])

  useEffect(() => {
    const channel = 'BroadcastChannel' in window ? new BroadcastChannel('dentwise-queue') : null
    const receive = () => refresh()
    channel?.addEventListener('message', receive)
    window.addEventListener('storage', receive)
    const interval = window.setInterval(() => {
      refresh()
      setNow(Date.now())
    }, 5000)
    const initialClock = window.setTimeout(() => setNow(Date.now()), 0)
    return () => {
      channel?.close()
      window.removeEventListener('storage', receive)
      window.clearInterval(interval)
      window.clearTimeout(initialClock)
    }
  }, [refresh])

  function broadcast() {
    if ('BroadcastChannel' in window) {
      const channel = new BroadcastChannel('dentwise-queue')
      channel.postMessage({ type: 'queue-updated', at: Date.now() })
      channel.close()
    }
  }

  function applyAction(id, status, message) {
    try {
      data.updateQueueEntry(id, status, message)
      refresh()
      broadcast()
      toast.success(message)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const todayEntries = entries.filter((entry) => entry.date === todayKey())
  const dentistEntries = todayEntries.filter((entry) => dentistFilter === 'All' || entry.dentistId === dentistFilter)
  const waiting = dentistEntries.filter((entry) => ['Waiting', 'Called'].includes(entry.status))
  const serving = dentistEntries.filter((entry) => entry.status === 'Serving')
  const completed = dentistEntries.filter((entry) => entry.status === 'Completed')
  const skipped = dentistEntries.filter((entry) => entry.status === 'Skipped')

  const historyEntries = entries.filter((entry) => {
    if (entry.date !== dateFilter) return false
    if (dentistFilter !== 'All' && entry.dentistId !== dentistFilter) return false
    const patient = patients.find((item) => item.id === entry.patientId)
    return !search || patient?.name.toLowerCase().includes(search.toLowerCase())
  }).filter((entry) => ['Completed', 'Cancelled'].includes(entry.status))

  function patientFor(entry) {
    return patients.find((item) => item.id === entry.patientId)
  }

  function dentistFor(entry) {
    return dentists.find((item) => item.id === entry.dentistId)
  }

  function serviceNames(entry) {
    return entry.serviceIds
      .map((id) => data.services.find((item) => item.id === id)?.name)
      .filter(Boolean)
      .join(', ')
  }

  function waitingMinutes(entry) {
    if (!entry.checkedInAt || !now) return 0
    return Math.max(0, Math.floor((now - new Date(entry.checkedInAt).getTime()) / 60000))
  }

  function trackedEntry() {
    return todayEntries.find((entry) => entry.queueNumber.toLowerCase() === trackingNumber.trim().toLowerCase()) ||
      todayEntries.find((entry) => entry.id === trackingNumber.trim())
  }

  function callNext(dentistId) {
    try {
      data.callNextForDentist(dentistId)
      refresh()
      broadcast()
      toast.success('Next patient called')
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div><h2 className="text-xl font-bold text-slate-900">Queue Management</h2><p className="mt-1 text-sm text-slate-500">{todayEntries.length} entries today</p></div>
        <div className="flex gap-2">
          <button type="button" onClick={() => setModal('track')} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-600">Track patient</button>
          <button type="button" onClick={() => setModal('checkin')} className="flex h-10 items-center gap-2 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white"><UserPlus size={17} />Check in patient</button>
        </div>
      </div>

      <div className="flex rounded-xl border border-slate-200 bg-white p-1">
        {['Live', 'History'].map((item) => <button key={item} type="button" onClick={() => setTab(item)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${tab === item ? 'bg-[#10233b] text-white' : 'text-slate-500'}`}>{item}</button>)}
      </div>

      {tab === 'Live' ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <Metric label="Now serving" value={serving[0]?.queueNumber || '—'} icon={<Activity size={20} />} color="bg-violet-50 text-violet-600" />
            <Metric label="Waiting" value={waiting.length} icon={<Clock3 size={20} />} color="bg-amber-50 text-amber-600" />
            <Metric label="Completed" value={completed.length} icon={<Check size={20} />} color="bg-emerald-50 text-emerald-600" />
            <Metric label="Skipped" value={skipped.length} icon={<SkipForward size={20} />} color="bg-slate-100 text-slate-600" />
            <Metric label="Est. wait" value={`${waiting.length * 30} min`} icon={<CalendarDays size={20} />} color="bg-blue-50 text-blue-600" />
          </section>

          <section className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Dentist queue</p>
              <select value={dentistFilter} onChange={(event) => setDentistFilter(event.target.value)} className="mt-2 h-10 w-full max-w-xs rounded-xl border border-slate-200 px-3 text-sm"><option value="All">All dentists</option>{dentists.map((dentist) => <option key={dentist.id} value={dentist.id}>{dentist.name}</option>)}</select>
            </div>
            {dentistFilter !== 'All' && <button type="button" onClick={() => callNext(dentistFilter)} className="h-10 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white">Call next patient</button>}
            {dentistFilter === 'All' && <div className="flex flex-wrap gap-2">{dentists.map((dentist) => <button key={dentist.id} type="button" onClick={() => callNext(dentist.id)} className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600">Call: {dentist.name.replace('Dr. ', '')}</button>)}</div>}
          </section>

          <section className="grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_320px]">
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.03)]">
              <div className="border-b border-slate-100 px-5 py-4"><h3 className="font-bold text-slate-900">Active Queue</h3><p className="mt-1 text-xs text-slate-400">{waiting.length + serving.length} active patients</p></div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead><tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400"><th className="px-5 py-3">Queue</th><th className="px-5 py-3">Patient</th><th className="px-5 py-3">Dentist / service</th><th className="px-5 py-3">Wait</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead>
                  <tbody>
                    {dentistEntries.filter((entry) => ['Waiting', 'Called', 'Serving', 'Skipped'].includes(entry.status)).sort((a, b) => a.queueNumber.localeCompare(b.queueNumber)).map((entry) => {
                      const patient = patientFor(entry)
                      const dentist = dentistFor(entry)
                      return (
                        <tr key={entry.id} className="border-b border-slate-100/80 last:border-0">
                          <td className="px-5 py-4"><span className="grid h-10 w-10 place-items-center rounded-lg bg-blue-50 text-xs font-bold text-blue-700">{entry.queueNumber}</span></td>
                          <td className="px-5 py-4"><p className="text-sm font-semibold text-slate-800">{patient?.name || 'Unknown patient'}</p><p className="mt-1 text-xs text-slate-400">{entry.walkIn ? 'Walk-in' : `Appointment ${entry.appointmentTime || 'N/A'}`}</p></td>
                          <td className="px-5 py-4"><p className="text-sm text-slate-700">{dentist?.name}</p><p className="mt-1 max-w-[220px] truncate text-xs text-slate-400">{serviceNames(entry)}</p></td>
                          <td className="px-5 py-4 text-sm text-slate-600">{waitingMinutes(entry)} min</td>
                          <td className="px-5 py-4"><StatusBadge status={entry.status} /></td>
                          <td className="px-5 py-4">
                            <div className="flex justify-end gap-1">
                              {entry.status === 'Waiting' && <button type="button" onClick={() => applyAction(entry.id, 'Called', `${entry.queueNumber} called`)} className="h-8 rounded-lg border border-blue-200 px-2 text-xs font-semibold text-blue-600">Call</button>}
                              {entry.status === 'Called' && <button type="button" onClick={() => applyAction(entry.id, 'Serving', `${entry.queueNumber} is now serving`)} className="h-8 rounded-lg bg-violet-600 px-2 text-xs font-semibold text-white">Serve</button>}
                              {entry.status === 'Serving' && <button type="button" onClick={() => applyAction(entry.id, 'Completed', `${entry.queueNumber} treatment completed`)} className="h-8 rounded-lg bg-emerald-600 px-2 text-xs font-semibold text-white">Complete</button>}
                              {!['Serving', 'Completed', 'Cancelled'].includes(entry.status) && <button type="button" onClick={() => applyAction(entry.id, 'Skipped', `${entry.queueNumber} skipped`)} className="h-8 rounded-lg border border-slate-200 px-2 text-xs font-semibold text-slate-600">Skip</button>}
                              {entry.status === 'Skipped' && <button type="button" onClick={() => applyAction(entry.id, 'Waiting', `${entry.queueNumber} recalled`)} className="h-8 rounded-lg border border-blue-200 px-2 text-xs font-semibold text-blue-600">Recall</button>}
                              {entry.status !== 'Completed' && <button type="button" onClick={() => { if (window.confirm(`Cancel ${entry.queueNumber}?`)) applyAction(entry.id, 'Cancelled', `${entry.queueNumber} cancelled`) }} className="grid h-8 w-8 place-items-center rounded-lg text-slate-400" aria-label={`Cancel ${entry.queueNumber}`}><X size={15} /></button>}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <aside className="space-y-4">
              {serving[0] ? <NowServing entry={serving[0]} patient={patientFor(serving[0])} dentist={dentistFor(serving[0])} /> : (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5"><p className="text-sm font-bold text-slate-900">Now serving</p><p className="mt-3 text-sm text-slate-400">No patient is currently serving.</p></div>
              )}
              <div className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="mb-3 flex items-center justify-between"><p className="text-sm font-bold text-slate-900">Queue activity</p><Activity size={16} className="text-slate-400" /></div><div className="space-y-3">{dentistEntries.slice().sort((a, b) => (b.history.at?.localeCompare?.(a.history.at) || 0)).slice(0, 5).map((entry) => {
                const latest = entry.history[entry.history.length - 1]
                return <div key={entry.id} className="border-l-2 border-slate-200 pl-3"><p className="text-xs font-semibold text-slate-700">{entry.queueNumber} · {latest.status}</p><p className="mt-1 text-[11px] text-slate-400">{latest.note}</p></div>
              })}</div></div>
            </aside>
          </section>
        </>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
          <div className="grid gap-3 border-b border-slate-100 p-4 md:grid-cols-3">
            <input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
            <select value={dentistFilter} onChange={(event) => setDentistFilter(event.target.value)} className="h-10 rounded-xl border border-slate-200 px-3 text-sm"><option value="All">All dentists</option>{dentists.map((dentist) => <option key={dentist.id} value={dentist.id}>{dentist.name}</option>)}</select>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search patient name..." className="h-10 rounded-xl border border-slate-200 px-3 text-sm" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead><tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400"><th className="px-5 py-3">Queue</th><th className="px-5 py-3">Patient</th><th className="px-5 py-3">Dentist</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Status</th></tr></thead>
              <tbody>{historyEntries.map((entry) => <tr key={entry.id} className="border-b border-slate-100/80"><td className="px-5 py-4 text-sm font-bold text-slate-700">{entry.queueNumber}</td><td className="px-5 py-4 text-sm font-semibold text-slate-700">{patientFor(entry)?.name}</td><td className="px-5 py-4 text-sm text-slate-600">{dentistFor(entry)?.name}</td><td className="px-5 py-4 text-sm text-slate-600">{format(new Date(`${entry.date}T12:00:00`), 'MMM d, yyyy')}</td><td className="px-5 py-4"><StatusBadge status={entry.status} /></td></tr>)}</tbody>
            </table>
          </div>
        </section>
      )}

      {modal === 'checkin' && <CheckInModal data={data} dentists={dentists} patients={patients} appointments={appointments} onClose={() => setModal(null)} onSaved={() => { refresh(); broadcast(); setModal(null); toast.success('Patient checked in') }} />}
      {modal === 'track' && <TrackingModal trackingNumber={trackingNumber} setTrackingNumber={setTrackingNumber} entry={trackedEntry()} patient={trackedEntry() ? patientFor(trackedEntry()) : null} dentist={trackedEntry() ? dentistFor(trackedEntry()) : null} todayEntries={todayEntries} onClose={() => setModal(null)} />}
    </div>
  )
}

function Metric({ label, value, icon, color }) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
      <div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value}</p></div><span className={`grid h-10 w-10 place-items-center rounded-xl ${color}`}>{icon}</span></div>
    </article>
  )
}

function NowServing({ entry, patient, dentist }) {
  return (
    <div className="rounded-2xl bg-[#10233b] p-5 text-white">
      <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">Now serving</p>
      <p className="mt-3 text-4xl font-bold">{entry.queueNumber}</p>
      <p className="mt-3 text-sm font-semibold">{patient?.name}</p>
      <p className="mt-1 text-xs text-slate-300">{dentist?.name}</p>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-3/4 rounded-full bg-blue-400" /></div>
    </div>
  )
}

function Modal({ title, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4">
      <div className={`max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl ${wide ? 'max-w-2xl' : 'max-w-xl'}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4"><h3 className="font-bold text-slate-900">{title}</h3><button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400" aria-label="Close"><X size={18} /></button></div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

function CheckInModal({ data, dentists, patients, appointments, onClose, onSaved }) {
  const [type, setType] = useState('appointment')
  const [appointmentId, setAppointmentId] = useState('')
  const [patientId, setPatientId] = useState('')
  const [dentistId, setDentistId] = useState(dentists[0]?.id || '')
  const [serviceIds, setServiceIds] = useState([])
  const eligibleAppointments = appointments.filter((appointment) =>
    ['Pending', 'Confirmed', 'Checked In'].includes(appointment.status) &&
    appointment.date === todayKey()
  )

  function submit(event) {
    event.preventDefault()
    try {
      if (type === 'appointment') {
        if (!appointmentId) throw new Error('Select an appointment')
        data.checkInAppointment(appointmentId)
      } else {
        if (!patientId || !dentistId || !serviceIds.length) throw new Error('Select a patient, dentist, and service')
        data.checkInWalkIn({ patientId, dentistId, serviceIds })
      }
      onSaved()
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <Modal title="Check in patient" onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <div className="flex rounded-xl border border-slate-200 p-1">
          <button type="button" onClick={() => setType('appointment')} className={`flex-1 rounded-lg py-2 text-sm font-semibold ${type === 'appointment' ? 'bg-slate-900 text-white' : 'text-slate-500'}`}>Confirmed appointment</button>
          <button type="button" onClick={() => setType('walkin')} className={`flex-1 rounded-lg py-2 text-sm font-semibold ${type === 'walkin' ? 'bg-slate-900 text-white' : 'text-slate-500'}`}>Walk-in patient</button>
        </div>
        {type === 'appointment' ? (
          <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Today's appointment</span><select value={appointmentId} onChange={(event) => setAppointmentId(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"><option value="">Select appointment</option>{eligibleAppointments.map((appointment) => {
            const patient = patients.find((item) => item.id === appointment.patientId)
            const dentist = dentists.find((item) => item.id === appointment.dentistId)
            return <option key={appointment.id} value={appointment.id}>{appointment.startTime} · {patient?.name} · {dentist?.name}</option>
          })}</select>{eligibleAppointments.length === 0 && <p className="mt-2 text-xs text-slate-400">No eligible appointments remain for check-in today.</p>}</label>
        ) : (
          <div className="space-y-4">
            <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Patient</span><select value={patientId} onChange={(event) => setPatientId(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm"><option value="">Select patient</option>{patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.name}</option>)}</select></label>
            <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Dentist</span><select value={dentistId} onChange={(event) => setDentistId(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm">{dentists.map((dentist) => <option key={dentist.id} value={dentist.id}>{dentist.name}</option>)}</select></label>
            <div><p className="mb-2 text-sm font-semibold text-slate-700">Dental services</p><div className="grid gap-2 sm:grid-cols-2">{data.services.map((service) => <label key={service.id} className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 ${serviceIds.includes(service.id) ? 'border-blue-400 bg-blue-50' : 'border-slate-200'}`}><input type="checkbox" checked={serviceIds.includes(service.id)} onChange={(event) => setServiceIds((current) => event.target.checked ? [...current, service.id] : current.filter((id) => id !== service.id))} /><span className="text-sm font-semibold text-slate-700">{service.name}</span></label>)}</div></div>
          </div>
        )}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Cancel</button><button type="submit" className="h-10 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white">Generate queue number</button></div>
      </form>
    </Modal>
  )
}

function TrackingModal({ trackingNumber, setTrackingNumber, entry, patient, dentist, todayEntries, onClose }) {
  const ahead = entry
    ? todayEntries.filter((item) =>
        item.dentistId === entry.dentistId &&
        ['Waiting', 'Called', 'Serving'].includes(item.status) &&
        item.queueNumber.localeCompare(entry.queueNumber) < 0 &&
        item.status !== 'Serving'
      ).length
    : 0
  const currentServing = entry
    ? todayEntries.find((item) => item.dentistId === entry.dentistId && item.status === 'Serving')
    : null
  return (
    <Modal title="Patient queue tracking" onClose={onClose}>
      <div className="space-y-5">
        <label className="block"><span className="mb-2 block text-sm font-semibold text-slate-700">Queue number</span><input value={trackingNumber} onChange={(event) => setTrackingNumber(event.target.value)} placeholder="Example: DW-001" className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm" /></label>
        {entry ? (
          <div className="rounded-2xl bg-[#10233b] p-5 text-white">
            <div className="flex items-end justify-between"><div><p className="text-xs text-blue-300">Your queue number</p><p className="mt-2 text-4xl font-bold">{entry.queueNumber}</p></div><StatusBadge status={entry.status} /></div>
            <div className="mt-5 grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-white/10 p-3"><p className="text-[11px] text-slate-300">Now serving</p><p className="mt-1 text-sm font-bold">{currentServing?.queueNumber || '—'}</p></div>
              <div className="rounded-xl bg-white/10 p-3"><p className="text-[11px] text-slate-300">People ahead</p><p className="mt-1 text-sm font-bold">{ahead}</p></div>
              <div className="rounded-xl bg-white/10 p-3"><p className="text-[11px] text-slate-300">Estimated wait</p><p className="mt-1 text-sm font-bold">{ahead * 30} min</p></div>
            </div>
            <p className="mt-4 text-sm font-semibold">{patient?.name}</p><p className="mt-1 text-xs text-slate-300">{dentist?.name}</p>
            <p className="mt-3 text-[11px] text-slate-400">Estimated waiting time is an approximation, not a guaranteed time.</p>
          </div>
        ) : trackingNumber ? (
          <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-sm text-slate-400">No active queue entry found for this number today.</p>
        ) : null}
      </div>
    </Modal>
  )
}
