import { useState } from 'react'
import Header from './Header'
import Sidebar from './Sidebar'

export default function DashboardLayout({ activeItem, onNavigate, children }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#f4f7fb]">
      <div className="flex min-h-screen">
        <Sidebar activeItem={activeItem} onNavigate={onNavigate} collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
        <div className="min-w-0 flex-1">
          <Header activeItem={activeItem} onMenuOpen={() => setMobileOpen(true)} />
          <main className="p-4 md:p-7">{children}</main>
        </div>
      </div>
    </div>
  )
}
