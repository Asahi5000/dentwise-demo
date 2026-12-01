import { useMemo, useState } from 'react'
import { AlertTriangle, Archive, ArrowDownToLine, ArrowUpFromLine, Boxes, CalendarClock, ClipboardList, FileText, Package, Pencil, Plus, Search, ShieldCheck, X } from 'lucide-react'
import { toast } from 'sonner'
import { developmentData } from '../data/developmentData'

const staffRoles = ['Admin', 'Receptionist', 'Dentist', 'Dental Assistant', 'Patient']
const today = () => new Date().toISOString().slice(0, 10)
const money = (amount) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(Number(amount || 0))
const number = (amount) => new Intl.NumberFormat('en-PH').format(Number(amount || 0))
const emptyItem = () => ({ sku: '', name: '', category: 'Dental Materials', description: '', unit: 'piece', minimumStock: 0, purchaseCost: 0, supplierId: '', storageLocation: '', status: 'Active' })
const emptySupplier = () => ({ name: '', contactPerson: '', phone: '', email: '', address: '', status: 'Active' })
const emptyStock = (type, item = null) => ({
  type, itemId: item?.id || '', quantity: '', date: today(), staffMember: 'Clinic Staff',
  reason: '', notes: '', lotNumber: '', purchaseDate: today(), expirationDate: '',
  supplierId: item?.supplierId || '', patientId: '', procedureId: '', batchId: '',
})

const badgeStyle = {
  Active: 'bg-emerald-50 text-emerald-700',
  Inactive: 'bg-slate-100 text-slate-600',
  Expired: 'bg-rose-50 text-rose-700',
  Depleted: 'bg-slate-100 text-slate-500',
  Pending: 'bg-amber-50 text-amber-700',
  Authorized: 'bg-blue-50 text-blue-700',
  Fulfilled: 'bg-emerald-50 text-emerald-700',
}

export default function Inventory() {
  const data = useMemo(() => developmentData(), [])
  const [role, setRole] = useState(() => data.getInventoryRole())
  const [tab, setTab] = useState('Overview')
  const [items, setItems] = useState(() => role === 'Patient' ? [] : data.getInventoryItems())
  const [dashboard, setDashboard] = useState(() => role === 'Patient' ? null : data.getInventoryDashboard())
  const [batches, setBatches] = useState(() => ['Admin', 'Dentist', 'Dental Assistant'].includes(role) ? data.getInventoryBatches() : [])
  const [movements, setMovements] = useState(() => ['Admin', 'Dental Assistant'].includes(role) ? data.getInventoryMovements() : [])
  const [requests, setRequests] = useState(() => ['Admin', 'Dentist', 'Dental Assistant'].includes(role) ? data.getInventoryRequests() : [])
  const [suppliers, setSuppliers] = useState(() => ['Admin', 'Dental Assistant'].includes(role) ? data.getInventorySuppliers() : [])
  const [reports, setReports] = useState(() => role === 'Admin' ? data.getInventoryReports() : null)
  const [patients, setPatients] = useState(() => ['Admin', 'Dentist', 'Dental Assistant'].includes(role) ? data.getPatients() : [])
  const [treatmentPlans, setTreatmentPlans] = useState(() => ['Admin', 'Dentist', 'Dental Assistant'].includes(role) ? data.getTreatmentPlans() : [])
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('Active')
  const [sortBy, setSortBy] = useState('name')
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null)
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')

  const isAdmin = role === 'Admin'
  const canReceive = isAdmin || role === 'Dental Assistant'
  const canRequest = isAdmin || role === 'Dentist'
  const canUse = isAdmin
  const canSeeMovement = isAdmin || role === 'Dental Assistant'
  const categories = data.inventoryCategories

  function refresh() {
    try {
      setItems(data.getInventoryItems())
      setDashboard(data.getInventoryDashboard())
      const currentRole = data.getInventoryRole()
      setPatients(['Admin', 'Dentist', 'Dental Assistant'].includes(currentRole) ? data.getPatients() : [])
      setTreatmentPlans(['Admin', 'Dentist', 'Dental Assistant'].includes(currentRole) ? data.getTreatmentPlans() : [])
      setBatches(['Admin', 'Dentist', 'Dental Assistant'].includes(currentRole) ? data.getInventoryBatches() : [])
      setMovements(['Admin', 'Dental Assistant'].includes(currentRole) ? data.getInventoryMovements() : [])
      setRequests(['Admin', 'Dentist', 'Dental Assistant'].includes(currentRole) ? data.getInventoryRequests() : [])
      setSuppliers(['Admin', 'Dental Assistant'].includes(currentRole) ? data.getInventorySuppliers() : [])
      setReports(currentRole === 'Admin' ? data.getInventoryReports() : [])
      setError('')
    } catch (readError) {
      setError(readError.message)
      toast.error(readError.message)
    }
  }

  function changeRole(nextRole) {
    try {
      data.setInventoryRole(nextRole)
      setRole(nextRole)
      setTab('Overview')
      setPage(1)
      if (nextRole === 'Patient') {
        setItems([])
        setDashboard(null)
        setBatches([])
        setMovements([])
        setRequests([])
        setSuppliers([])
        setReports(null)
        setPatients([])
        setTreatmentPlans([])
        setError('')
        return
      }
      refresh()
    } catch (roleError) {
      toast.error(roleError.message)
    }
  }

  function saveItem(item) {
    try {
      data.saveInventoryItem(item)
      refresh()
      setModal(null)
      toast.success(item.id ? 'Inventory item updated' : 'Inventory item created')
    } catch (saveError) { toast.error(saveError.message) }
  }

  function changeItemStatus(item) {
    const next = item.status === 'Active' ? 'Inactive' : 'Active'
    if (!window.confirm(`${next === 'Inactive' ? 'Deactivate' : 'Reactivate'} ${item.name}? Existing batch and movement history will be preserved.`)) return
    try {
      data.setInventoryItemStatus(item.id, next)
      refresh()
      toast.success(`Item ${next.toLowerCase()}`)
    } catch (saveError) { toast.error(saveError.message) }
  }

  function saveStock(payload) {
    try {
      if (payload.type === 'Received') data.receiveInventoryStock(payload)
      else if (payload.type === 'Return') data.returnInventoryStock(payload)
      else if (payload.type === 'Adjustment') data.adjustInventoryStock({ ...payload, quantity: Number(payload.quantity) })
      else if (payload.type === 'Usage') data.recordInventoryUsage({ ...payload, quantity: Number(payload.quantity) })
      else if (payload.type === 'Damaged' || payload.type === 'Expired') data.recordInventoryDamage({ ...payload, quantity: Number(payload.quantity) })
      else if (payload.type === 'Request') data.requestInventoryUsage({ ...payload, quantity: Number(payload.quantity) })
      refresh()
      setModal(null)
      toast.success(payload.type === 'Request' ? 'Stock usage request sent for authorization' : `${payload.type} recorded in stock history`)
    } catch (saveError) { toast.error(saveError.message) }
  }

  function saveSupplier(supplier) {
    try {
      data.saveInventorySupplier(supplier)
      refresh()
      setModal(null)
      toast.success(supplier.id ? 'Supplier updated' : 'Supplier registered')
    } catch (saveError) { toast.error(saveError.message) }
  }

  function changeSupplierStatus(supplier) {
    const next = supplier.status === 'Active' ? 'Inactive' : 'Active'
    if (!window.confirm(`${next === 'Inactive' ? 'Deactivate' : 'Reactivate'} ${supplier.name}?`)) return
    try { data.setInventorySupplierStatus(supplier.id, next); refresh() } catch (saveError) { toast.error(saveError.message) }
  }

  function authorizeRequest(request) {
    try { data.authorizeInventoryRequest(request.id); refresh(); toast.success('Stock request authorized') } catch (requestError) { toast.error(requestError.message) }
  }

  function fulfillRequest(request) {
    const staffMember = window.prompt('Name of staff member recording this authorized usage:', 'Dental Assistant')
    if (!staffMember?.trim()) return
    if (!window.confirm(`Deduct ${request.quantity} unit(s) from valid batches using FEFO for this authorized request?`)) return
    try { data.fulfillInventoryRequest(request.id, staffMember); refresh(); toast.success('Authorized usage recorded') } catch (requestError) { toast.error(requestError.message) }
  }

  const filteredItems = items
    .filter((item) => (!search || `${item.name} ${item.sku} ${item.category}`.toLowerCase().includes(search.toLowerCase())) &&
      (categoryFilter === 'All' || item.category === categoryFilter) &&
      (statusFilter === 'All' || item.status === statusFilter))
    .sort((a, b) => sortBy === 'stock-low' ? a.availableQuantity - b.availableQuantity :
      sortBy === 'stock-high' ? b.availableQuantity - a.availableQuantity :
      sortBy === 'category' ? a.category.localeCompare(b.category) : a.name.localeCompare(b.name))
  const pageSize = 8
  const pageCount = Math.max(1, Math.ceil(filteredItems.length / pageSize))
  const visibleItems = filteredItems.slice((page - 1) * pageSize, page * pageSize)

  if (role === 'Patient') {
    return <div className="space-y-4"><div className="flex justify-end"><select value={role} onChange={(event) => changeRole(event.target.value)} aria-label="Demo inventory role" className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600">{staffRoles.map((item) => <option key={item}>{item}</option>)}</select></div><AccessMessage title="Inventory access unavailable" message="Patient accounts cannot view clinic inventory." /></div>
  }

  return <div className="space-y-5">
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div><h2 className="text-xl font-bold text-slate-900">Inventory Management</h2><p className="mt-1 text-sm text-slate-500">Fictional demo stock ledger · quantities tracked by batch · PHP valuation</p></div>
      <div className="flex flex-wrap gap-2">
        <select value={role} onChange={(event) => changeRole(event.target.value)} aria-label="Demo inventory role" className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-600">{staffRoles.map((item) => <option key={item}>{item}</option>)}</select>
        {isAdmin && <button type="button" onClick={() => { setSelected(null); setModal('item') }} className="flex h-10 items-center gap-2 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white"><Plus size={16} />New item</button>}
        {canReceive && <button type="button" onClick={() => { setSelected(null); setModal('Received') }} className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700"><ArrowDownToLine size={15} />Receive</button>}
        {(isAdmin || role === 'Dental Assistant') && <button type="button" onClick={() => { setSelected(null); setModal('Return') }} className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700"><ArrowUpFromLine size={15} />Return</button>}
        {isAdmin && <button type="button" onClick={() => { setSelected(null); setModal('Adjustment') }} className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700">Adjust</button>}
        {(isAdmin || role === 'Dental Assistant') && <><button type="button" onClick={() => { setSelected(null); setModal('Damaged') }} className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700">Damaged</button><button type="button" onClick={() => { setSelected(null); setModal('Expired') }} className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700">Expired</button></>}
      </div>
    </div>
    <p className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800">Role selection simulates local development permissions only. It is not production security; deployed access must be enforced by authenticated server-side authorization.</p>
    {error && <AccessMessage title="Inventory data could not be loaded" message={error} />}

    <nav className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1" aria-label="Inventory sections">
      {['Overview', 'Items', ...(canSeeMovement ? ['Movements'] : []), ...(canRequest || role === 'Dental Assistant' ? ['Usage requests'] : []), ...(isAdmin ? ['Suppliers', 'Reports'] : [])].map((section) =>
        <button key={section} type="button" onClick={() => { setTab(section); setPage(1) }} className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition ${tab === section ? 'bg-[#286fc7] text-white' : 'text-slate-600 hover:bg-slate-50'}`}>{section}</button>)}
    </nav>

    {tab === 'Overview' && <Overview dashboard={dashboard} items={items} movements={canSeeMovement ? movements : []} onSelect={(item) => { setSelected(item); setModal('details') }} />}
    {tab === 'Items' && <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
      <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 xl:grid-cols-5">
        <label className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 xl:col-span-2"><Search size={15} className="text-slate-400" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search SKU, item, category..." className="w-full bg-transparent text-sm outline-none" /></label>
        <select aria-label="Filter by category" value={categoryFilter} onChange={(event) => { setCategoryFilter(event.target.value); setPage(1) }} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"><option>All</option>{categories.map((category) => <option key={category}>{category}</option>)}</select>
        <select aria-label="Filter by status" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1) }} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"><option>All</option><option>Active</option><option>Inactive</option></select>
        <select aria-label="Sort inventory" value={sortBy} onChange={(event) => setSortBy(event.target.value)} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"><option value="name">Name A–Z</option><option value="category">Category</option><option value="stock-low">Stock: low to high</option><option value="stock-high">Stock: high to low</option></select>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[780px] text-left"><thead><tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400"><th className="px-5 py-3">Item</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Available</th><th className="px-5 py-3">Threshold</th><th className="px-5 py-3">Batches</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead>
        <tbody>{visibleItems.map((item) => <tr key={item.id} className="border-b border-slate-100/80 last:border-0"><td className="px-5 py-4"><p className="text-sm font-semibold text-slate-800">{item.name}</p><p className="text-xs text-slate-400">{item.sku} · {item.unit}</p></td><td className="px-5 py-4 text-sm text-slate-600">{item.category}</td><td className="px-5 py-4"><span className={`text-sm font-bold ${item.availableQuantity <= item.minimumStock ? 'text-rose-600' : 'text-slate-800'}`}>{number(item.availableQuantity)} {item.unit}</span>{item.availableQuantity <= item.minimumStock && <span className="ml-2 text-[11px] font-semibold text-rose-600">Low stock</span>}</td><td className="px-5 py-4 text-sm text-slate-600">{number(item.minimumStock)} {item.unit}</td><td className="px-5 py-4 text-sm text-slate-600">{item.batchCount}</td><td className="px-5 py-4"><Badge status={item.status} /></td><td className="px-5 py-4 text-right"><button type="button" onClick={() => { setSelected(item); setModal('details') }} className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600">Details</button></td></tr>)}
          {!visibleItems.length && <tr><td colSpan="7"><EmptyState title="No inventory items found" message="Try a different search or filter, or add an inventory item." /></td></tr>}</tbody>
      </table></div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-xs text-slate-500"><span>{filteredItems.length ? `Showing ${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, filteredItems.length)} of ${filteredItems.length}` : 'No items'}</span><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="h-8 rounded-lg border border-slate-200 px-3 disabled:opacity-40">Previous</button><span className="px-2 py-2">Page {page} of {pageCount}</span><button type="button" disabled={page >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))} className="h-8 rounded-lg border border-slate-200 px-3 disabled:opacity-40">Next</button></div></div>
    </section>}

    {tab === 'Movements' && <MovementTable movements={movements} items={items} patients={patients} />}
    {tab === 'Usage requests' && <RequestsTable requests={requests} items={items} patients={patients} canAuthorize={isAdmin} canFulfill={canUse} onAuthorize={authorizeRequest} onFulfill={fulfillRequest} />}
    {tab === 'Suppliers' && <SupplierDirectory suppliers={suppliers} onNew={() => { setSelected(null); setModal('supplier') }} onEdit={(supplier) => { setSelected(supplier); setModal('supplier') }} onStatus={changeSupplierStatus} />}
    {tab === 'Reports' && <ReportCenter reports={reports} items={items} patients={patients} suppliers={suppliers} />}

    {modal === 'item' && isAdmin && <ItemForm item={selected} categories={categories} suppliers={suppliers} onClose={() => setModal(null)} onSave={saveItem} />}
    {modal === 'supplier' && isAdmin && <SupplierForm supplier={selected} onClose={() => setModal(null)} onSave={saveSupplier} />}
    {modal === 'details' && selected && <ItemDetails item={items.find((item) => item.id === selected.id) || selected} batches={batches.filter((batch) => batch.itemId === selected.id)} movements={movements.filter((movement) => movement.itemId === selected.id)} canManage={isAdmin} canReceive={canReceive} canUse={canUse} canRequest={canRequest} onClose={() => setModal(null)} onEdit={() => setModal('item')} onStatus={() => changeItemStatus(items.find((item) => item.id === selected.id) || selected)} onStock={(type) => { setSelected(items.find((item) => item.id === selected.id) || selected); setModal(type) }} />}
    {['Received', 'Return', 'Adjustment', 'Usage', 'Request', 'Damaged', 'Expired'].includes(modal) && <StockForm type={modal} item={selected} items={items.filter((item) => item.status === 'Active')} batches={batches} patients={patients} treatmentPlans={treatmentPlans} suppliers={suppliers} onClose={() => setModal(null)} onSave={saveStock} />}
  </div>
}

function Overview({ dashboard = {}, items, movements, onSelect }) {
  const metrics = [
    { label: 'Inventory items', value: number(dashboard.itemCount), icon: Package, color: 'blue' },
    { label: 'Total stock quantity', value: number(dashboard.stockQuantity), icon: Boxes, color: 'violet' },
    { label: 'Low-stock items', value: number(dashboard.lowStockCount), icon: AlertTriangle, color: 'amber' },
    { label: 'Out of stock', value: number(dashboard.outOfStockCount), icon: Archive, color: 'rose' },
    { label: 'Expiring within 30 days', value: number(dashboard.expiringSoonCount), icon: CalendarClock, color: 'amber' },
    { label: 'Expiring in 31–60 days', value: number(dashboard.expiring60Count), icon: CalendarClock, color: 'amber' },
    { label: 'Expired batches', value: number(dashboard.expiredCount), icon: AlertTriangle, color: 'rose' },
  ]
  return <div className="space-y-5">
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{metrics.map((metric) => <Metric key={metric.label} {...metric} />)}</section>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(300px,.8fr)]">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="flex items-center justify-between"><div><h3 className="font-bold text-slate-900">Category overview</h3><p className="mt-1 text-xs text-slate-400">Active items grouped by inventory category</p></div><Boxes size={20} className="text-blue-500" /></div><div className="mt-4 grid gap-2 sm:grid-cols-2">{(dashboard.categories || []).map((category) => <div key={category.category} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5"><span className="truncate text-xs font-medium text-slate-600">{category.category}</span><span className="rounded-lg bg-white px-2 py-1 text-xs font-bold text-slate-800">{category.count}</span></div>)}</div></section>
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="flex items-center justify-between"><div><h3 className="font-bold text-slate-900">Expiry watch</h3><p className="mt-1 text-xs text-slate-400">30-day and 60-day batch warnings</p></div><CalendarClock size={20} className="text-amber-500" /></div><div className="mt-4 space-y-3">{(dashboard.expiringSoon || []).slice(0, 3).map((batch) => <ExpiryRow key={batch.id} batch={batch} items={items} label="Within 30 days" />)}{(dashboard.expiring60 || []).slice(0, 3).map((batch) => <ExpiryRow key={batch.id} batch={batch} items={items} label="Within 60 days" />)}{(dashboard.expired || []).slice(0, 2).map((batch) => <ExpiryRow key={batch.id} batch={batch} items={items} label="Expired" expired />)}{!(dashboard.expiringSoon?.length || dashboard.expiring60?.length || dashboard.expired?.length) && (dashboard.expiringSoonCount || dashboard.expiring60Count || dashboard.expiredCount) ? <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Expiry warnings are present; batch details are restricted for this role.</p> : null}{!(dashboard.expiringSoon?.length || dashboard.expiring60?.length || dashboard.expired?.length || dashboard.expiringSoonCount || dashboard.expiring60Count || dashboard.expiredCount) && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">No expiry warnings right now.</p>}</div></section>
    </div>
    {movements.length > 0 && <section className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="flex items-center justify-between"><div><h3 className="font-bold text-slate-900">Recent inventory transactions</h3><p className="mt-1 text-xs text-slate-400">Latest recorded stock movements</p></div><ClipboardList size={20} className="text-blue-500" /></div><div className="mt-3 divide-y divide-slate-100">{movements.slice(0, 5).map((movement) => <MovementRow key={movement.id} movement={movement} items={items} onSelect={onSelect} />)}</div></section>}
  </div>
}

function ExpiryRow({ batch, items, label, expired = false }) {
  const item = items.find((entry) => entry.id === batch.itemId)
  return <div className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${expired ? 'border-rose-100 bg-rose-50/60' : 'border-slate-100 bg-white'}`}><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-800">{item?.name || 'Inventory item'}</p><p className="text-xs text-slate-400">{batch.lotNumber} · {batch.expirationDate}</p></div><span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${expired ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'}`}>{label}</span></div>
}

function Metric({ label, value, icon: Icon, color }) {
  const colors = { blue: 'bg-blue-50 text-blue-600', violet: 'bg-violet-50 text-violet-600', amber: 'bg-amber-50 text-amber-600', rose: 'bg-rose-50 text-rose-600' }
  return <article className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4"><div><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold text-slate-900">{value}</p></div><span className={`grid h-10 w-10 place-items-center rounded-xl ${colors[color]}`}><Icon size={19} /></span></article>
}

function MovementTable({ movements, items, patients }) {
  const [type, setType] = useState('All')
  const rows = movements.filter((movement) => type === 'All' || movement.type === type)
  return <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4"><div><h3 className="font-bold text-slate-900">Stock movement history</h3><p className="mt-1 text-xs text-slate-400">Every posted movement remains in the audit trail.</p></div><select value={type} onChange={(event) => setType(event.target.value)} className="h-10 rounded-xl border border-slate-200 px-3 text-sm"><option>All</option>{['Received', 'Return', 'Adjustment', 'Usage', 'Damaged', 'Expired'].map((item) => <option key={item}>{item}</option>)}</select></div><div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left"><thead><tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400"><th className="px-5 py-3">Item / batch</th><th className="px-5 py-3">Movement</th><th className="px-5 py-3">Quantity</th><th className="px-5 py-3">Date / staff</th><th className="px-5 py-3">Reason / related record</th></tr></thead><tbody>{rows.map((movement) => <tr key={movement.id} className="border-b border-slate-100 last:border-0"><td className="px-5 py-4"><p className="text-sm font-semibold text-slate-800">{items.find((item) => item.id === movement.itemId)?.name || 'Unknown item'}</p><p className="text-xs text-slate-400">{movement.batchId ? `Batch ${movement.batchId.replace(/^batch-/, '')}` : ''}</p></td><td className="px-5 py-4"><Badge status={movement.type} /></td><td className="px-5 py-4 text-sm font-bold text-slate-800">{number(movement.quantity)}</td><td className="px-5 py-4 text-sm text-slate-600">{movement.date}<span className="mt-1 block text-xs text-slate-400">{movement.staffMember}</span></td><td className="px-5 py-4 text-sm text-slate-600">{movement.reason}<span className="mt-1 block text-xs text-slate-400">{patients.find((patient) => patient.id === movement.patientId)?.name || movement.procedureId || ''}</span></td></tr>)}{!rows.length && <tr><td colSpan="5"><EmptyState title="No stock movements yet" message="Receiving, usage, returns and adjustments will be recorded here." /></td></tr>}</tbody></table></div></section>
}

function MovementRow({ movement, items }) {
  return <div className="flex items-center gap-3 py-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600"><ArrowUpFromLine size={16} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-800">{items.find((item) => item.id === movement.itemId)?.name || 'Inventory item'} · {movement.type}</span><span className="text-xs text-slate-400">{movement.date} · {movement.staffMember} · {movement.reason}</span></span><span className="text-sm font-bold text-slate-800">{number(movement.quantity)}</span></div>
}

function ItemDetails({ item, batches, movements, canManage, canReceive, canUse, canRequest, onClose, onEdit, onStatus, onStock }) {
  return <Modal title="Inventory item details" onClose={onClose} wide><div className="space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Item SKU</p><p className="mt-1 text-xl font-bold text-slate-900">{item.sku}</p><p className="mt-1 text-sm text-slate-500">{item.name} · {item.category}</p></div><Badge status={item.status} /></div>
    <div className="grid gap-3 sm:grid-cols-3"><Info label="Available quantity" value={`${number(item.availableQuantity)} ${item.unit}`} /><Info label="Physical quantity" value={`${number(item.stockQuantity)} ${item.unit}`} /><Info label="Minimum stock" value={`${number(item.minimumStock)} ${item.unit}`} />{item.purchaseCost !== undefined && <Info label="Purchase cost" value={money(item.purchaseCost)} />}<Info label="Storage location" value={item.storageLocation || 'Not specified'} /><Info label="Supplier" value={item.supplierName || 'Restricted'} /></div>
    {item.description && <Info label="Description" value={item.description} />}
    <div><h4 className="mb-2 text-sm font-bold text-slate-800">Batch and expiration tracking</h4>{batches.length ? <div className="overflow-x-auto rounded-xl border border-slate-100"><table className="w-full min-w-[620px] text-left text-sm"><thead><tr className="bg-slate-50 text-xs text-slate-400"><th className="px-3 py-2">Lot</th><th className="px-3 py-2">Quantity</th><th className="px-3 py-2">Purchased</th><th className="px-3 py-2">Expires</th><th className="px-3 py-2">Status</th></tr></thead><tbody>{batches.map((batch) => <tr key={batch.id} className="border-t border-slate-100"><td className="px-3 py-2 font-semibold">{batch.lotNumber}</td><td className="px-3 py-2">{number(batch.quantity)} {item.unit}</td><td className="px-3 py-2">{batch.purchaseDate}</td><td className="px-3 py-2">{batch.expirationDate || 'No expiry'}</td><td className="px-3 py-2"><Badge status={batch.batchStatus} /></td></tr>)}</tbody></table></div> : <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-500">No batches received yet.</p>}</div>
    {movements.length > 0 && <div><h4 className="mb-2 text-sm font-bold text-slate-800">Recent item history</h4><div className="space-y-2">{movements.slice(0, 4).map((movement) => <div key={movement.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-slate-50 p-3 text-xs"><span className="font-semibold text-slate-700">{movement.type} · {movement.quantity} {item.unit} · {movement.reason}</span><span className="text-slate-400">{movement.date} · {movement.staffMember}</span></div>)}</div></div>}
    <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">{canManage && <><button type="button" onClick={onEdit} className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600"><Pencil size={14} />Edit item</button><button type="button" onClick={onStatus} className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600">{item.status === 'Active' ? 'Deactivate' : 'Reactivate'}</button></>}{canReceive && <button type="button" onClick={() => onStock('Received')} className="h-9 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white">Receive stock</button>}{canUse && <button type="button" onClick={() => onStock('Usage')} className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700">Record usage</button>}{canRequest && <button type="button" onClick={() => onStock('Request')} className="h-9 rounded-lg border border-blue-200 px-3 text-xs font-semibold text-blue-700">Request usage</button>}</div>
  </div></Modal>
}

function ItemForm({ item, categories, suppliers, onClose, onSave }) {
  const [form, setForm] = useState(item ? { ...item } : emptyItem())
  function update(field, value) { setForm((current) => ({ ...current, [field]: value })) }
  return <Modal title={item ? 'Edit inventory item' : 'Add inventory item'} onClose={onClose} wide><form onSubmit={(event) => { event.preventDefault(); onSave({ ...form, minimumStock: Number(form.minimumStock), purchaseCost: Number(form.purchaseCost) }) }} className="space-y-4">
    <div className="grid gap-4 sm:grid-cols-2"><Field label="Unique SKU" value={form.sku} onChange={(value) => update('sku', value)} required /><Field label="Item name" value={form.name} onChange={(value) => update('name', value)} required /><SelectField label="Category" value={form.category} onChange={(value) => update('category', value)} options={categories} /><Field label="Unit of measurement" value={form.unit} onChange={(value) => update('unit', value)} required /><Field label="Minimum stock threshold" type="number" min="0" value={form.minimumStock} onChange={(value) => update('minimumStock', value)} required /><Field label="Purchase cost (PHP per unit)" type="number" min="0" step="0.01" value={form.purchaseCost} onChange={(value) => update('purchaseCost', value)} required /><SelectField label="Supplier" value={form.supplierId} onChange={(value) => update('supplierId', value)} options={suppliers.filter((supplier) => supplier.status === 'Active').map((supplier) => ({ value: supplier.id, label: supplier.name }))} allowEmpty="Unassigned" /><Field label="Storage location" value={form.storageLocation} onChange={(value) => update('storageLocation', value)} /><SelectField label="Item status" value={form.status} onChange={(value) => update('status', value)} options={['Active', 'Inactive']} /></div>
    <TextAreaField label="Description" value={form.description} onChange={(value) => update('description', value)} />
    <ModalActions onClose={onClose} submitLabel={item ? 'Save changes' : 'Create item'} />
  </form></Modal>
}

function StockForm({ type, item, items, batches, patients, treatmentPlans, suppliers, onClose, onSave }) {
  const [form, setForm] = useState(() => emptyStock(type, item))
  const [confirm, setConfirm] = useState(false)
  const selectedItem = items.find((entry) => entry.id === form.itemId)
  const itemBatches = batches.filter((batch) => batch.itemId === form.itemId && batch.quantity > 0)
  const patientPlans = treatmentPlans.filter((plan) => plan.patientId === form.patientId)
  const selectedPlan = patientPlans.find((plan) => plan.id === form.treatmentPlanId)
  const requiresBatch = ['Damaged', 'Expired'].includes(type)
  function update(field, value) { setForm((current) => ({ ...current, [field]: value })) }
  function submit(event) {
    event.preventDefault()
    if (['Adjustment', 'Usage', 'Damaged', 'Expired'].includes(type)) setConfirm(true)
    else onSave({ ...form, type, quantity: Number(form.quantity) })
  }
  const confirmDescription = type === 'Adjustment'
    ? 'This manual change will be added to the permanent stock movement history.'
    : type === 'Usage'
      ? 'Valid stock will be deducted by FEFO (earliest-expiring batch first). Expired stock cannot be used.'
      : `This ${type.toLowerCase()} record will reduce the selected batch and preserve the movement history.`
  if (confirm) return <Modal title={`Confirm ${type.toLowerCase()}`} onClose={() => setConfirm(false)}><div className="space-y-4"><div className="rounded-xl border border-amber-200 bg-amber-50 p-4"><p className="text-sm font-bold text-amber-900">{type} · {form.quantity} {selectedItem?.unit || 'units'}</p><p className="mt-1 text-sm text-amber-800">{confirmDescription}</p><p className="mt-2 text-xs text-amber-700">Reason: {form.reason}</p></div><div className="flex justify-end gap-2"><button type="button" onClick={() => setConfirm(false)} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Go back</button><button type="button" onClick={() => onSave({ ...form, type, quantity: Number(form.quantity) })} className="h-10 rounded-xl bg-amber-700 px-4 text-sm font-semibold text-white">Confirm {type.toLowerCase()}</button></div></div></Modal>
  return <Modal title={stockTitle[type]} onClose={onClose} wide><form onSubmit={submit} className="space-y-4">
    {type === 'Adjustment' && <p className="rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs text-amber-800">Positive adjustments add stock to a new batch. Negative adjustments remove available stock across batches; stock cannot go below zero.</p>}
    {type === 'Usage' && <p className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-800">Usage follows FEFO automatically and rejects expired batches. Dentists must submit a usage request for authorization instead of deducting stock directly.</p>}
    <div className="grid gap-4 sm:grid-cols-2">
      <SelectField label="Inventory item" value={form.itemId} onChange={(value) => { update('itemId', value); update('supplierId', items.find((entry) => entry.id === value)?.supplierId || '') }} options={items.map((entry) => ({ value: entry.id, label: `${entry.name} · ${entry.availableQuantity} ${entry.unit} available` }))} required />
      {requiresBatch && <SelectField label="Batch / lot" value={form.batchId} onChange={(value) => update('batchId', value)} options={itemBatches.map((batch) => ({ value: batch.id, label: `${batch.lotNumber} · ${batch.quantity} available${batch.expirationDate ? ` · exp ${batch.expirationDate}` : ''}` }))} required />}
      <Field label="Quantity" type="number" min={type === 'Adjustment' ? '-999999' : '1'} step="1" value={form.quantity} onChange={(value) => update('quantity', value)} required />
      <Field label="Transaction date" type="date" value={form.date} onChange={(value) => update('date', value)} required />
      <Field label="Responsible staff member" value={form.staffMember} onChange={(value) => update('staffMember', value)} required />
      {['Received', 'Return'].includes(type) && <><Field label="Batch / lot number" value={form.lotNumber} onChange={(value) => update('lotNumber', value)} required /><Field label="Purchase date" type="date" value={form.purchaseDate} onChange={(value) => update('purchaseDate', value)} required /><Field label="Expiration date (optional)" type="date" value={form.expirationDate} onChange={(value) => update('expirationDate', value)} /><SelectField label="Supplier" value={form.supplierId} onChange={(value) => update('supplierId', value)} options={suppliers.filter((supplier) => supplier.status === 'Active').map((supplier) => ({ value: supplier.id, label: supplier.name }))} allowEmpty="Use item's supplier" /></>}
      {type === 'Adjustment' && Number(form.quantity) > 0 && <><Field label="New batch / lot number" value={form.lotNumber} onChange={(value) => update('lotNumber', value)} required /><Field label="Purchase date" type="date" value={form.purchaseDate} onChange={(value) => update('purchaseDate', value)} required /><Field label="Expiration date (optional)" type="date" value={form.expirationDate} onChange={(value) => update('expirationDate', value)} /></>}
      {['Usage', 'Request'].includes(type) && <><SelectField label="Related patient (optional)" value={form.patientId} onChange={(value) => { update('patientId', value); update('treatmentPlanId', ''); update('procedureId', '') }} options={patients.map((patient) => ({ value: patient.id, label: patient.name }))} allowEmpty="Not linked" /><SelectField label="Treatment plan (optional)" value={form.treatmentPlanId} onChange={(value) => { update('treatmentPlanId', value); update('procedureId', '') }} options={patientPlans.map((plan) => ({ value: plan.id, label: plan.title }))} allowEmpty="Select patient first" /><SelectField label="Related procedure (optional)" value={form.procedureId} onChange={(value) => update('procedureId', value)} options={(selectedPlan?.procedures || []).map((procedure) => ({ value: procedure.id, label: `${procedure.description}${procedure.tooth ? ` · Tooth ${procedure.tooth}` : ''}` }))} allowEmpty="Select treatment plan first" /></>}
    </div>
    <TextAreaField label={type === 'Adjustment' ? 'Required adjustment reason' : type === 'Usage' || type === 'Request' ? 'Usage reason' : 'Reason / notes'} value={form.reason} onChange={(value) => update('reason', value)} required={!['Received', 'Return'].includes(type)} />
    <TextAreaField label="Additional notes (optional)" value={form.notes} onChange={(value) => update('notes', value)} />
    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Cancel</button><button type="submit" className="h-10 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white">{type === 'Request' ? 'Submit request' : `Continue ${type.toLowerCase()}`}</button></div>
  </form></Modal>
}

const stockTitle = { Received: 'Receive stock', Return: 'Record stock return', Adjustment: 'Adjust stock', Usage: 'Record stock usage', Request: 'Request stock usage', Damaged: 'Record damaged stock', Expired: 'Record expired stock' }

function SupplierDirectory({ suppliers, onNew, onEdit, onStatus }) {
  return <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4"><div><h3 className="font-bold text-slate-900">Supplier directory</h3><p className="mt-1 text-xs text-slate-400">Fictional suppliers and associated receipt history</p></div><button type="button" onClick={onNew} className="flex h-9 items-center gap-2 rounded-lg bg-[#286fc7] px-3 text-xs font-semibold text-white"><Plus size={14} />Add supplier</button></div><div className="grid gap-3 p-4 md:grid-cols-2">{suppliers.map((supplier) => <article key={supplier.id} className="rounded-xl border border-slate-100 p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h4 className="truncate font-bold text-slate-900">{supplier.name}</h4><p className="mt-1 text-xs text-slate-500">{supplier.contactPerson} · {supplier.phone}</p><p className="mt-1 truncate text-xs text-slate-500">{supplier.email}</p><p className="mt-1 text-xs text-slate-500">{supplier.address}</p></div><Badge status={supplier.status} /></div><div className="mt-3 border-t border-slate-100 pt-3"><p className="text-[11px] font-semibold text-slate-400">SUPPLIED ITEMS</p><p className="mt-1 text-xs text-slate-600">{supplier.suppliedItems.join(', ') || 'No items assigned'}</p><p className="mt-2 text-xs text-slate-500">Purchase / receiving transactions: {supplier.receivingCount}</p></div><div className="mt-3 flex justify-end gap-2"><button type="button" onClick={() => onEdit(supplier)} className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600">Edit</button><button type="button" onClick={() => onStatus(supplier)} className="h-8 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600">{supplier.status === 'Active' ? 'Deactivate' : 'Reactivate'}</button></div></article>)}{!suppliers.length && <EmptyState title="No suppliers registered" message="Add a supplier to connect deliveries to inventory items." />}</div></section>
}

function SupplierForm({ supplier, onClose, onSave }) {
  const [form, setForm] = useState(supplier ? { ...supplier } : emptySupplier())
  function update(field, value) { setForm((current) => ({ ...current, [field]: value })) }
  return <Modal title={supplier ? 'Edit supplier' : 'Register supplier'} onClose={onClose}><form onSubmit={(event) => { event.preventDefault(); onSave(form) }} className="space-y-4"><Field label="Supplier name" value={form.name} onChange={(value) => update('name', value)} required /><Field label="Contact person" value={form.contactPerson} onChange={(value) => update('contactPerson', value)} required /><Field label="Phone number" type="tel" value={form.phone} onChange={(value) => update('phone', value)} required /><Field label="Email" type="email" value={form.email} onChange={(value) => update('email', value)} required /><Field label="Address" value={form.address} onChange={(value) => update('address', value)} required /><SelectField label="Status" value={form.status} onChange={(value) => update('status', value)} options={['Active', 'Inactive']} /><ModalActions onClose={onClose} submitLabel={supplier ? 'Save changes' : 'Register supplier'} /></form></Modal>
}

function RequestsTable({ requests, items, patients, canAuthorize, canFulfill, onAuthorize, onFulfill }) {
  return <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white"><div className="border-b border-slate-100 p-4"><h3 className="font-bold text-slate-900">Stock usage requests</h3><p className="mt-1 text-xs text-slate-400">Dentist requests do not deduct stock. Admin authorization is required before fulfillment.</p></div><div className="divide-y divide-slate-100">{requests.map((request) => <div key={request.id} className="flex flex-wrap items-center gap-3 p-4"><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-800">{items.find((item) => item.id === request.itemId)?.name || 'Inventory item'} · {request.quantity} unit(s)</p><p className="mt-1 text-xs text-slate-500">{request.reason} · {request.staffMember}</p><p className="mt-1 text-xs text-slate-400">{request.date}{request.patientId ? ` · ${patients.find((patient) => patient.id === request.patientId)?.name || 'Patient'}` : ''}{request.procedureId ? ` · ${request.procedureId}` : ''}</p></div><Badge status={request.status} />{canAuthorize && request.status === 'Pending' && <button type="button" onClick={() => onAuthorize(request)} className="h-9 rounded-lg border border-blue-200 px-3 text-xs font-semibold text-blue-700">Authorize</button>}{canFulfill && request.status === 'Authorized' && <button type="button" onClick={() => onFulfill(request)} className="h-9 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white">Fulfill usage</button>}</div>)}{!requests.length && <EmptyState title="No usage requests" message="Dentist supply requests will appear here for authorization." />}</div></section>
}

function ReportCenter({ reports, items, patients, suppliers }) {
  const [report, setReport] = useState('Current stock')
  if (!reports || !reports.stock) return <AccessMessage title="Reports unavailable" message="Inventory reports are restricted to Admin." />
  let rows = []
  if (report === 'Current stock') rows = reports.stock
  if (report === 'Low stock') rows = reports.lowStock
  if (report === 'Expirations') rows = reports.expirations
  if (report === 'Stock movements') rows = reports.movements
  if (report === 'Stock usage') rows = reports.usage
  if (report === 'Supplier history') rows = reports.supplierHistory
  return <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4"><div><h3 className="font-bold text-slate-900">Inventory reports</h3><p className="mt-1 text-xs text-slate-400">Valuation at purchase cost: <strong className="text-slate-700">{money(reports.valuation)}</strong></p></div><select value={report} onChange={(event) => setReport(event.target.value)} className="h-10 rounded-xl border border-slate-200 px-3 text-sm">{['Current stock', 'Low stock', 'Expirations', 'Stock movements', 'Stock usage', 'Supplier history'].map((item) => <option key={item}>{item}</option>)}</select></div>
    {['Current stock', 'Low stock'].includes(report) && <div className="overflow-x-auto"><table className="w-full min-w-[780px] text-left text-sm"><thead><tr className="border-b border-slate-100 text-xs text-slate-400"><th className="px-4 py-3">SKU / item</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Physical on hand</th><th className="px-4 py-3">Available</th><th className="px-4 py-3">Threshold</th><th className="px-4 py-3">Valuation</th></tr></thead><tbody>{rows.map((item) => <tr key={item.id} className="border-b border-slate-100"><td className="px-4 py-3"><strong>{item.sku}</strong><span className="block text-xs text-slate-500">{item.name}</span></td><td className="px-4 py-3">{item.category}</td><td className="px-4 py-3">{item.stockQuantity} {item.unit}</td><td className="px-4 py-3">{item.availableQuantity} {item.unit}</td><td className="px-4 py-3">{item.minimumStock}</td><td className="px-4 py-3">{money(item.stockQuantity * item.purchaseCost)}</td></tr>)}</tbody></table></div>}
    {report === 'Expirations' && <div className="divide-y divide-slate-100">{rows.map((batch) => <div key={batch.id} className="flex flex-wrap justify-between gap-2 p-4 text-sm"><span><strong>{items.find((item) => item.id === batch.itemId)?.name}</strong> · {batch.lotNumber} · {batch.quantity} on hand</span><span>{batch.expirationDate} · <Badge status={batch.batchStatus} /></span></div>)}</div>}
    {['Stock movements', 'Stock usage', 'Supplier history'].includes(report) && <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead><tr className="border-b border-slate-100 text-xs text-slate-400"><th className="px-4 py-3">Date / type</th><th className="px-4 py-3">Item</th><th className="px-4 py-3">Quantity</th><th className="px-4 py-3">Staff / supplier</th><th className="px-4 py-3">Reason / patient</th></tr></thead><tbody>{rows.map((movement) => <tr key={movement.id} className="border-b border-slate-100"><td className="px-4 py-3">{movement.date}<span className="block text-xs text-slate-500">{movement.type}</span></td><td className="px-4 py-3">{items.find((item) => item.id === movement.itemId)?.name || 'Inventory item'}</td><td className="px-4 py-3">{movement.quantity}</td><td className="px-4 py-3">{movement.staffMember}<span className="block text-xs text-slate-500">{suppliers.find((supplier) => supplier.id === movement.supplierId)?.name || ''}</span></td><td className="px-4 py-3">{movement.reason}<span className="block text-xs text-slate-500">{patients.find((patient) => patient.id === movement.patientId)?.name || movement.procedureId || ''}</span></td></tr>)}</tbody></table></div>}
    {!rows.length && <EmptyState title="No matching report records" message="Records will appear when inventory transactions are recorded." />}
  </section>
}

function Badge({ status }) {
  const style = badgeStyle[status] || 'bg-blue-50 text-blue-700'
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${style}`}>{status}</span>
}

function Info({ label, value }) {
  return <div className="min-w-0 rounded-xl border border-slate-100 p-3"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-semibold text-slate-700">{value}</p></div>
}

function Field({ label, value, onChange, type = 'text', required = false, ...props }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}{required ? ' *' : ''}</span><input type={type} value={value ?? ''} onChange={(event) => onChange(event.target.value)} required={required} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-400" {...props} /></label>
}

function SelectField({ label, value, onChange, options, allowEmpty, required = false }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}{required ? ' *' : ''}</span><select value={value ?? ''} onChange={(event) => onChange(event.target.value)} required={required} className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"><option value="">{allowEmpty || 'Select...'}</option>{options.map((option) => typeof option === 'string' ? <option key={option}>{option}</option> : <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
}

function TextAreaField({ label, value, onChange, required = false }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}{required ? ' *' : ''}</span><textarea rows="2" value={value ?? ''} onChange={(event) => onChange(event.target.value)} required={required} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400" /></label>
}

function ModalActions({ onClose, submitLabel }) {
  return <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={onClose} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600">Cancel</button><button type="submit" className="h-10 rounded-xl bg-[#286fc7] px-4 text-sm font-semibold text-white">{submitLabel}</button></div>
}

function Modal({ title, onClose, children, wide = false }) {
  return <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4"><div className={`max-h-[94vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl ${wide ? 'max-w-3xl' : 'max-w-xl'}`}><div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4"><h3 className="font-bold text-slate-900">{title}</h3><button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400" aria-label="Close"><X size={18} /></button></div><div className="p-5">{children}</div></div></div>
}

function AccessMessage({ title, message }) {
  return <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-5"><div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 shrink-0 text-amber-700" size={20} /><div><h2 className="font-bold text-amber-900">{title}</h2><p className="mt-1 text-sm text-amber-800">{message}</p></div></div></div>
}

function EmptyState({ title, message }) {
  return <div className="px-4 py-9 text-center"><FileText className="mx-auto text-slate-300" size={26} /><p className="mt-2 text-sm font-semibold text-slate-600">{title}</p><p className="mt-1 text-xs text-slate-400">{message}</p></div>
}
