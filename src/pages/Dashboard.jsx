import { ArrowDownRight, ArrowUpRight, CalendarDays, ChevronRight, Clock3, MoreHorizontal, UserRoundCheck, Users } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const revenueData = [
  { month: 'Jan', revenue: 18 }, { month: 'Feb', revenue: 22 },
  { month: 'Mar', revenue: 20 }, { month: 'Apr', revenue: 27 },
  { month: 'May', revenue: 24 }, { month: 'Jun', revenue: 34 },
  { month: 'Jul', revenue: 31 }, { month: 'Aug', revenue: 38 },
  { month: 'Sep', revenue: 35 }, { month: 'Oct', revenue: 43 },
  { month: 'Nov', revenue: 41 }, { month: 'Dec', revenue: 48 },
]

const appointments = [
  { time: '09:00 AM', patient: 'Maria Santos', service: 'Dental Cleaning', doctor: 'Dr. Carter', status: 'Confirmed', initials: 'MS', color: 'bg-sky-100 text-sky-700' },
  { time: '10:30 AM', patient: 'James Wilson', service: 'Root Canal', doctor: 'Dr. Amelia', status: 'Waiting', initials: 'JW', color: 'bg-violet-100 text-violet-700' },
  { time: '11:45 AM', patient: 'Sophia Chen', service: 'Consultation', doctor: 'Dr. Rivera', status: 'Completed', initials: 'SC', color: 'bg-emerald-100 text-emerald-700' },
  { time: '01:15 PM', patient: 'Robert Brown', service: 'Teeth Whitening', doctor: 'Dr. Carter', status: 'Confirmed', initials: 'RB', color: 'bg-amber-100 text-amber-700' },
]

const metrics = [
  { label: 'Appointments', value: '128', change: '+12.5%', up: true, icon: CalendarDays, bg: 'bg-blue-50', color: 'text-blue-600' },
  { label: 'New Patients', value: '42', change: '+8.2%', up: true, icon: Users, bg: 'bg-violet-50', color: 'text-violet-600' },
  { label: 'Queue Waiting', value: '8', change: '-3.1%', up: false, icon: Clock3, bg: 'bg-amber-50', color: 'text-amber-600' },
  { label: 'Completed', value: '96', change: '+15.8%', up: true, icon: UserRoundCheck, bg: 'bg-emerald-50', color: 'text-emerald-600' },
]

function StatusBadge({ status }) {
  const styles = { Confirmed: 'bg-blue-50 text-blue-700', Waiting: 'bg-amber-50 text-amber-700', Completed: 'bg-emerald-50 text-emerald-700' }
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>{status}</span>
}

export default function Dashboard({ activeItem }) {
  if (activeItem !== 'Dashboard') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8">
        <h2 className="text-xl font-bold text-slate-900">{activeItem}</h2>
        <p className="mt-2 text-sm text-slate-500">This module is next in the DentWise implementation plan.</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon
          const Trend = metric.up ? ArrowUpRight : ArrowDownRight
          return (
            <article key={metric.label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_18px_rgba(15,23,42,0.03)]">
              <div className="flex items-start justify-between">
                <div><p className="text-sm font-medium text-slate-500">{metric.label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{metric.value}</p></div>
                <span className={`grid h-11 w-11 place-items-center rounded-xl ${metric.bg} ${metric.color}`}><Icon size={21} /></span>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs">
                <span className={`flex items-center font-semibold ${metric.up ? 'text-emerald-600' : 'text-amber-600'}`}><Trend size={14} />{metric.change}</span>
                <span className="text-slate-400">from last month</span>
              </div>
            </article>
          )
        })}
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(280px,.7fr)]">
        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_18px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between">
            <div><h2 className="font-bold text-slate-900">Revenue Overview</h2><p className="mt-1 text-xs text-slate-400">Monthly income summary</p></div>
            <select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 outline-none"><option>This year</option><option>Last year</option></select>
          </div>
          <div className="mt-5 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs><linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3b82f6" stopOpacity={0.22} /><stop offset="100%" stopColor="#3b82f6" stopOpacity={0.01} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf2f7" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(value) => `$${value}k`} />
                <Tooltip formatter={(value) => [`$${value}k`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2.5} fill="url(#revenueGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_18px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between">
            <div><h2 className="font-bold text-slate-900">Today's Queue</h2><p className="mt-1 text-xs text-slate-400">Live waiting status</p></div>
            <button type="button" className="text-xs font-semibold text-blue-600">View queue</button>
          </div>
          <div className="mt-5 flex items-end justify-between rounded-xl bg-[#10233b] px-5 py-4 text-white">
            <div><p className="text-xs text-slate-300">Now serving</p><p className="mt-1 text-3xl font-bold">A-012</p></div>
            <div className="text-right"><p className="text-xs text-slate-300">Waiting</p><p className="mt-1 text-xl font-bold">8 patients</p></div>
          </div>
          <div className="mt-4 space-y-3">
            {[
              ['A-013', 'Maria Santos', 'Waiting'],
              ['A-014', 'James Wilson', 'Waiting'],
              ['A-015', 'Sophia Chen', 'Next'],
            ].map(([number, name, status]) => (
              <div key={number} className="flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-xs font-bold text-blue-700">{number}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-800">{name}</span><span className="text-xs text-slate-400">{status}</span></span>
                <ChevronRight size={16} className="text-slate-300" />
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_18px_rgba(15,23,42,0.03)]">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div><h2 className="font-bold text-slate-900">Today's Appointments</h2><p className="mt-1 text-xs text-slate-400">Monday, December 1</p></div>
          <button type="button" className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600">View all</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead><tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400"><th className="px-5 py-3">Time</th><th className="px-5 py-3">Patient</th><th className="px-5 py-3">Service</th><th className="px-5 py-3">Doctor</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead>
            <tbody>
              {appointments.map((appointment) => (
                <tr key={appointment.time} className="border-b border-slate-100/80 last:border-0">
                  <td className="px-5 py-3.5 text-sm font-semibold text-slate-700">{appointment.time}</td>
                  <td className="px-5 py-3.5"><div className="flex items-center gap-2.5"><span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${appointment.color}`}>{appointment.initials}</span><span className="text-sm font-semibold text-slate-800">{appointment.patient}</span></div></td>
                  <td className="px-5 py-3.5 text-sm text-slate-600">{appointment.service}</td>
                  <td className="px-5 py-3.5 text-sm text-slate-600">{appointment.doctor}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={appointment.status} /></td>
                  <td className="px-5 py-3.5 text-right"><button type="button" className="text-slate-400" aria-label="More options"><MoreHorizontal size={18} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
