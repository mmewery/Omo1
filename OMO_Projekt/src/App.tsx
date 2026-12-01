import { useMemo, useState } from 'react'
import './App.css'

type Role = 'Sklad' | 'Výdejní místo' | 'Podpora'
type OrderStatus = 'Nová objednávka' | 'Čeká na platbu' | 'K přípravě' | 'Připraveno k expedici' | 'Na cestě' | 'Na pobočce' | 'Vyzvednuto' | 'Vratka' | 'Refundace' | 'Zrušeno'

type Order = {
  id: string
  customer: string
  city: string
  point: string
  status: OrderStatus
  payment: 'Kartou' | 'Dobírka' | 'Bankovní převod'
  amount: number
  items: number
  storageDays: number
  date: string
}

const initialOrders: Order[] = [
  { id: 'OBJ-10482', customer: 'Nováková Petra', city: 'Praha 4', point: 'Pob. Karlovo náměstí', status: 'Na pobočce', payment: 'Dobírka', amount: 1480, items: 3, storageDays: 5, date: '1. 12. 2026' },
  { id: 'OBJ-10479', customer: 'Jan Dvořák', city: 'Brno', point: 'Pob. Brno–centro', status: 'K přípravě', payment: 'Kartou', amount: 2890, items: 2, storageDays: 0, date: '1. 12. 2026' },
  { id: 'OBJ-10477', customer: 'Kovářová Jana', city: 'Praha 8', point: 'Pob. Černý Most', status: 'Čeká na platbu', payment: 'Bankovní převod', amount: 960, items: 1, storageDays: 0, date: '30. 11. 2026' },
  { id: 'OBJ-10475', customer: 'Martin Veselý', city: 'Ostrava', point: 'Pob. Ostrava–centrum', status: 'Připraveno k expedici', payment: 'Kartou', amount: 1749, items: 4, storageDays: 0, date: '30. 11. 2026' },
  { id: 'OBJ-10471', customer: 'Lucie Hrušková', city: 'Plzeň', point: 'Pob. Plzeň–Jižní Předměstí', status: 'Na cestě', payment: 'Dobírka', amount: 620, items: 1, storageDays: 0, date: '29. 11. 2026' },
  { id: 'OBJ-10468', customer: 'Pavel Král', city: 'Praha 6', point: 'Pob. Bořislavka', status: 'Vratka', payment: 'Kartou', amount: 3290, items: 2, storageDays: 0, date: '28. 11. 2026' },
]

const Icon = ({ name, size = 18 }: { name: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {name === 'grid' && <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>}
    {name === 'box' && <><path d="M21 8l-9-5-9 5 9 5 9-5Z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/></>}
    {name === 'pin' && <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>}
    {name === 'support' && <><path d="M4 13v-2a8 8 0 0 1 16 0v2"/><path d="M4 13v5h3v-7H4a2 2 0 0 0-2 2v3M20 13v5h-3v-7h3a2 2 0 0 1 2 2v3"/><path d="M17 18c-1 2-3 3-5 3"/></>}
    {name === 'search' && <><circle cx="11" cy="11" r="6"/><path d="m20 20-5-5"/></>}
    {name === 'bell' && <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>}
    {name === 'scan' && <><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M7 12h10"/></>}
    {name === 'truck' && <><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></>}
    {name === 'clock' && <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>}
    {name === 'check' && <path d="m5 12 4 4L19 6"/>}
    {name === 'arrow' && <><path d="M5 12h14M14 7l5 5-5 5"/></>}
    {name === 'more' && <><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/></>}
  </svg>
)

function App() {
  const [role, setRole] = useState<Role>('Sklad')
  const [section, setSection] = useState('Přehled')
  const [orders, setOrders] = useState(initialOrders)
  const [search, setSearch] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [toast, setToast] = useState('')

  const roleSections: Record<Role, string[]> = {
    Sklad: ['Přehled', 'Objednávky', 'Expedice', 'Vratky'],
    'Výdejní místo': ['Přehled', 'Zásilky na pobočce', 'Příjem zásilek'],
    Podpora: ['Přehled', 'Výjimečné případy', 'Platby', 'Refundace'],
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return orders
    return orders.filter(o => `${o.id} ${o.customer} ${o.point}`.toLowerCase().includes(q))
  }, [orders, search])

  const notify = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  const advance = (order: Order) => {
    if (role === 'Sklad') {
      let next: OrderStatus = order.status
      if (order.status === 'K přípravě') next = 'Připraveno k expedici'
      else if (order.status === 'Připraveno k expedici') next = 'Na cestě'
      setOrders(items => items.map(item => item.id === order.id ? { ...item, status: next } : item))
      setSelectedOrder(null)
      notify(next === 'Připraveno k expedici' ? 'Zásilka byla označena jako připravená.' : 'Zásilka byla předána dopravci.')
    }
    if (role === 'Výdejní místo') {
      if (order.status === 'Na pobočce') {
        setOrders(items => items.map(item => item.id === order.id ? { ...item, status: 'Vyzvednuto' } : item))
        setSelectedOrder(null)
        notify('Zásilka byla předána zákazníkovi.')
      }
    }
  }

  const stats = role === 'Sklad'
    ? [{ label: 'Nové objednávky', value: '18', delta: '+6 dnes', tone: 'blue' }, { label: 'K přípravě', value: '42', delta: 'do 14:00', tone: 'orange' }, { label: 'Připraveno k odeslání', value: '27', delta: '9 balíků čeká', tone: 'green' }, { label: 'Vratky', value: '6', delta: '2 nové', tone: 'purple' }]
    : role === 'Výdejní místo'
      ? [{ label: 'Příjmy dnes', value: '31', delta: '+8 od 8:00', tone: 'blue' }, { label: 'Čeká na výdej', value: '18', delta: '7 expiruje dnes', tone: 'orange' }, { label: 'Vyzvednuto', value: '24', delta: 'dnes', tone: 'green' }, { label: 'Prodloužení', value: '5', delta: 'aktivní', tone: 'purple' }]
      : [{ label: 'Neuhrazené', value: '12', delta: '4 dnes', tone: 'orange' }, { label: 'Výjimečné případy', value: '8', delta: '2 nové', tone: 'blue' }, { label: 'Refundace', value: '3', delta: 'ke zpracování', tone: 'purple' }, { label: 'Vyřízeno dnes', value: '46', delta: '+12%', tone: 'green' }]

  const statusClass = (status: OrderStatus) => status.toLowerCase().replaceAll(' ', '-').normalize('NFD').replace(/[\u0300-\u036f]/g, '')

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><span></span><span></span><span></span></div>
          <strong>Balík</strong>
        </div>

        <nav className="nav" aria-label="Hlavní navigace">
          {roleSections[role].map((item) => (
            <button key={item} className={section === item ? 'nav-item active' : 'nav-item'} onClick={() => setSection(item)}>
              <Icon name={item === 'Přehled' ? 'grid' : item.includes('výdej') || item.includes('Zásil') ? 'pin' : item === 'Expedice' ? 'truck' : item.includes('Plat') || item.includes('Podpor') ? 'support' : 'box'} />
              <span>{item}</span>
            </button>
          ))}
        </nav>

        <div className="role-switcher">
          <span>Režim uživatele</span>
          <select value={role} onChange={(e) => { setRole(e.target.value as Role); setSection('Přehled') }}>
            <option>Sklad</option>
            <option>Výdejní místo</option>
            <option>Podpora</option>
          </select>
        </div>

        <div className="sidebar-user">
          <div className="avatar">JK</div>
          <div><strong>Jan Kovář</strong><small>{role}</small></div>
          <button aria-label="Další možnosti"><Icon name="more" /></button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <p className="eyebrow">OPERACE</p>
            <h1>{section}</h1>
          </div>
          <div className="top-actions">
            <div className="search"><Icon name="search" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Hledat objednávku…" /></div>
            <button className="icon-button" aria-label="Notifikace"><Icon name="bell" /><span className="notification-dot"></span></button>
            {role === 'Sklad' && <button className="primary-button" onClick={() => notify('Čtečka čárových kódů je připravena.')}><Icon name="scan" /> Skenovat zásilku</button>}
            {role === 'Výdejní místo' && <button className="primary-button" onClick={() => notify('Čtečka čárových kódů je připravena.')}><Icon name="scan" /> Přijmout zásilku</button>}
          </div>
        </header>

        <section className="stats-grid">
          {stats.map((stat) => (
            <article className="stat-card" key={stat.label}>
              <div className={`stat-icon ${stat.tone}`}><Icon name={stat.tone === 'orange' ? 'clock' : stat.tone === 'purple' ? 'support' : stat.tone === 'green' ? 'check' : 'box'} /></div>
              <div><p>{stat.label}</p><strong>{stat.value}</strong></div>
              <span className="delta">{stat.delta}</span>
            </article>
          ))}
        </section>

        <section className="workbench">
          <div className="panel-heading">
            <div><h2>{role === 'Sklad' ? 'Aktivní objednávky' : role === 'Výdejní místo' ? 'Zásilky na pobočce' : 'Požadavky k vyřízení'}</h2><p>{filtered.length} položek</p></div>
            <button className="filter-button">Všechny stavy <span>⌄</span></button>
          </div>

          <div className="table-wrap">
            <table>
              <thead><tr><th>Objednávka</th><th>Zákazník</th><th>Platba</th><th>Stav</th><th>Datum</th><th></th></tr></thead>
              <tbody>
                {filtered.map((order) => (
                  <tr key={order.id} onClick={() => setSelectedOrder(order)}>
                    <td><div className="order-id"><div className="package-mini"><Icon name="box" size={16}/></div><div><strong>{order.id}</strong><small>{order.items} položky · {order.amount.toLocaleString('cs-CZ')} Kč</small></div></div></td>
                    <td><strong className="customer-name">{order.customer}</strong><small>{order.point}</small></td>
                    <td><span className={order.payment === 'Dobírka' ? 'payment cod' : 'payment'}>{order.payment}</span></td>
                    <td><span className={`status ${statusClass(order.status)}`}><i></i>{order.status}</span></td>
                    <td className="date-cell">{order.date}</td>
                    <td><button className="row-action" aria-label="Otevřít objednávku"><Icon name="arrow" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="system-status"><span><i></i> Systémové služby v provozu</span><span>Poslední synchronizace před 12 s</span></footer>
      </main>

      {selectedOrder && (
        <div className="modal-backdrop" onMouseDown={() => setSelectedOrder(null)}>
          <aside className="detail-panel" onMouseDown={(e) => e.stopPropagation()}>
            <div className="detail-header"><div><p>Objednávka</p><h2>{selectedOrder.id}</h2></div><button onClick={() => setSelectedOrder(null)}>×</button></div>
            <div className="detail-body">
              <div className="detail-status"><span className={`status ${statusClass(selectedOrder.status)}`}><i></i>{selectedOrder.status}</span><strong>{selectedOrder.amount.toLocaleString('cs-CZ')} Kč</strong></div>
              <div className="detail-section"><p>Zákazník</p><strong>{selectedOrder.customer}</strong><span>{selectedOrder.point}, {selectedOrder.city}</span></div>
              <div className="detail-grid"><div><p>Platba</p><strong>{selectedOrder.payment}</strong></div><div><p>Počet položek</p><strong>{selectedOrder.items}</strong></div></div>
              <div className="timeline">
                <div className="done"><i><Icon name="check" size={12}/></i><span><strong>Objednávka přijata</strong><small>{selectedOrder.date}, 09:14</small></span></div>
                <div className="done"><i><Icon name="check" size={12}/></i><span><strong>Údaje ověřeny</strong><small>Automatická kontrola</small></span></div>
                <div className={selectedOrder.status === 'Na cestě' || selectedOrder.status === 'Na pobočce' || selectedOrder.status === 'Vyzvednuto' ? 'done' : 'current'}><i></i><span><strong>Expedice zásilky</strong><small>V rámci skladového procesu</small></span></div>
              </div>
            </div>
            <div className="detail-actions">
              {role === 'Sklad' && selectedOrder.status === 'K přípravě' && <button className="primary-button full" onClick={() => advance(selectedOrder)}>Označit jako připravené</button>}
              {role === 'Sklad' && selectedOrder.status === 'Připraveno k expedici' && <button className="primary-button full" onClick={() => advance(selectedOrder)}>Předat dopravci</button>}
              {role === 'Výdejní místo' && selectedOrder.status === 'Na pobočce' && <button className="primary-button full" onClick={() => advance(selectedOrder)}>Potvrdit předání zákazníkovi</button>}
              {role === 'Podpora' && <button className="primary-button full" onClick={() => { notify('Požadavek byl předán zákaznické podpře.'); setSelectedOrder(null) }}>Předat podpoře</button>}
            </div>
          </aside>
        </div>
      )}

      {toast && <div className="toast"><Icon name="check" />{toast}</div>}
    </div>
  )
}

export default App
