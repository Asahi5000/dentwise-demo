import {
  Activity,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  LayoutDashboard,
  Settings,
  Stethoscope,
  ScanLine,
  ClipboardPlus,
  Pill,
  Users,
  WalletCards,
  Package,
  X,
} from 'lucide-react'

const navigation = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Appointments', icon: CalendarDays },
  { label: 'Queue', icon: Activity, badge: '8' },
  { label: 'Patients', icon: Users },
  { label: 'Dental Chart', icon: ScanLine },
  { label: 'Dental Records', icon: ClipboardPlus },
  { label: 'Prescriptions', icon: Pill },
  { label: 'Doctors', icon: Stethoscope },
  { label: 'Payments', icon: WalletCards },
  { label: 'Inventory', icon: Package },
  { label: 'Reports', icon: CircleDollarSign },
]

export default function Sidebar({ activeItem, onNavigate, collapsed, onToggle, mobileOpen, onMobileClose }) {
  return (
    <>
      {mobileOpen && <button className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden" aria-label="Close navigation" onClick={onMobileClose} />}
      <aside className={[
        'fixed inset-y-0 left-0 z-50 flex flex-col bg-[#10233b] text-white transition-all duration-300 lg:static',
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        collapsed ? 'lg:w-[84px]' : 'lg:w-[248px]',
        'w-[248px]',
      ].join(' ')}>
        <div className="flex h-20 items-center border-b border-white/10 px-5">
          <button type="button" className="flex min-w-0 items-center gap-3" onClick={() => onNavigate('Dashboard')}>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e7f0ff] text-[#2f73dc]"><Stethoscope size={22} strokeWidth={2.4} /></span>
            {!collapsed && <span><span className="block text-left text-lg font-bold tracking-tight">DentWise</span><span className="block text-left text-[11px] text-slate-400">Dental Management</span></span>}
          </button>
          <button type="button" className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-slate-300 lg:hidden" onClick={onMobileClose} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-5">
          {navigation.map((item) => {
            const Icon = item.icon
            const active = activeItem === item.label
            return (
              <button
                key={item.label}
                type="button"
                title={collapsed ? item.label : undefined}
                onClick={() => { onNavigate(item.label); onMobileClose() }}
                className={[
                  'relative flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition',
                  active ? 'bg-[#2f73dc] text-white shadow-lg shadow-blue-950/20' : 'text-slate-300 hover:bg-white/[0.07] hover:text-white',
                ].join(' ')}
              >
                <Icon size={19} strokeWidth={active ? 2.3 : 1.8} className="shrink-0" />
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && item.badge && <span className="ml-auto rounded-md bg-white/15 px-2 py-0.5 text-xs">{item.badge}</span>}
                {collapsed && item.badge && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-sky-400" />}
              </button>
            )
          })}
        </nav>
        <div className="border-t border-white/10 p-3">
          <button type="button" onClick={() => onNavigate('Settings')} className={[
            'flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition',
            activeItem === 'Settings' ? 'bg-[#2f73dc] text-white' : 'text-slate-300 hover:bg-white/[0.07] hover:text-white',
          ].join(' ')}>
            <Settings size={19} className="shrink-0" />{!collapsed && <span>Settings</span>}
          </button>
        </div>
        <button type="button" onClick={onToggle} className="absolute -right-3 top-24 hidden h-7 w-7 place-items-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-md lg:grid" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </aside>
    </>
  )
}
