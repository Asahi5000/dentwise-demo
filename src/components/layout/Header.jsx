import { Bell, ChevronDown, Menu, Search } from 'lucide-react'

export default function Header({ activeItem, onMenuOpen }) {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center border-b border-slate-200/70 bg-white/95 px-4 backdrop-blur md:px-7">
      <button type="button" onClick={onMenuOpen} className="mr-3 grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600 lg:hidden" aria-label="Open menu"><Menu size={20} /></button>
      <div><p className="text-xs font-medium text-slate-400">Pages / {activeItem}</p><h1 className="mt-0.5 text-xl font-bold text-slate-900">{activeItem}</h1></div>
      <div className="ml-auto flex items-center gap-2 md:gap-3">
        <label className="hidden h-10 w-64 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 md:flex">
          <Search size={16} className="text-slate-400" />
          <input className="w-full border-0 bg-transparent text-sm outline-none placeholder:text-slate-400" placeholder="Search patients..." />
          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">⌘K</kbd>
        </label>
        <button type="button" className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600" aria-label="Notifications">
          <Bell size={18} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500" />
        </button>
        <button type="button" className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-50">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#dce8f7] text-sm font-bold text-[#315b91]">AM</span>
          <span className="hidden text-left sm:block"><span className="block text-sm font-semibold text-slate-800">Dr. Amelia</span><span className="block text-xs text-slate-400">Administrator</span></span>
          <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
        </button>
      </div>
    </header>
  )
}
