import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Box, ChevronDown, ChevronRight, CircleCheck, CreditCard,
  LayoutDashboard, PackageCheck, RefreshCcw, Search, ShoppingBag,
  Store, Truck, UserRound, Warehouse, Barcode, AlertTriangle, Mail,
  Check, MapPin, Phone
} from 'lucide-react';
import './styles.css';

const statusMap = {
  'Packed': 'Zabaleno', 'Ready for pick-up': 'Připraveno k výdeji', 'In transit': 'Na cestě',
  'Returned to warehouse': 'Vráceno na sklad', 'Dispatched': 'Předáno dopravci', 'Scheduled': 'Naplánováno',
  'Completed': 'Dokončeno', 'Refunded': 'Refundováno', 'Cancelled': 'Stornováno'
};

const nowTime = () => new Date().toLocaleTimeString('cs-CZ', { hour: '2-digit', minute: '2-digit' });

const initialHistory = (status, time) => [
  { status: 'New', label: 'Objednávka přijata', time, actor: 'E-shop systém' },
  { status: 'Validated', label: 'Údaje zákazníka ověřeny', time, actor: 'E-shop systém' },
  { status, label: statusMap[status] || status, time, actor: 'E-shop systém' }
];

const ordersSeed = [
  { id:'10248', customer:'Jan Novák', email:'jan.novak@email.cz', phone:'+420 602 123 456', city:'Praha 4', address:'Vinohradská 42', items:3, amount:4290, payment:'Karta', status:'Packed', parcel:'Z123456789', carrier:'Zásilkovna', time:'08:42', priority:'Vysoká', history:initialHistory('Packed', nowTime()) },
  { id:'10247', customer:'Petra Svobodová', email:'petra.s@email.cz', phone:'+420 731 882 100', city:'Brno', address:'Dvorek 15', items:2, amount:1780, payment:'Dobírka', status:'Ready for pick-up', parcel:'Z123456788', carrier:'PPL', time:'08:38', priority:'Normální', history:initialHistory('Ready for pick-up', nowTime()) },
  { id:'10246', customer:'Martin Dvořák', email:'martin.d@email.cz', phone:'+420 777 200 310', city:'Ostrava', address:'Nádražní 8', items:5, amount:8640, payment:'Karta', status:'In transit', parcel:'Z123456787', carrier:'GLS', time:'08:25', priority:'Normální', history:initialHistory('In transit', nowTime()) },
  { id:'10245', customer:'Lucie Horáková', email:'lucie.h@email.cz', phone:'+420 603 400 220', city:'Plzeň', address:'Americká 12', items:1, amount:990, payment:'Dobírka', status:'Returned to warehouse', parcel:'Z123456786', carrier:'Zásilkovna', time:'08:12', priority:'Vyšší', history:initialHistory('Returned to warehouse', nowTime()) },
  { id:'10244', customer:'Tomáš Král', email:'tomas.kral@email.cz', phone:'+420 724 111 900', city:'Praha 2', address:'Ječná 30', items:4, amount:6230, payment:'Karta', status:'Dispatched', parcel:'Z123456785', carrier:'DPD', time:'07:58', priority:'Normální', history:initialHistory('Dispatched', nowTime()) },
  { id:'10243', customer:'Eva Benešová', email:'eva.b@email.cz', phone:'+420 605 778 660', city:'Hradec Králové', address:'Česká 21', items:2, amount:2150, payment:'Karta', status:'Scheduled', parcel:'—', carrier:'PPL', time:'07:44', priority:'Normální', history:initialHistory('Scheduled', nowTime()) },
];

function statusClass(status) {
  if (['Packed','Scheduled','In transit','Dispatched'].includes(status)) return 'blue';
  if (status === 'Ready for pick-up') return 'amber';
  if (status === 'Returned to warehouse') return 'red';
  return 'green';
}

function App() {
  const [role, setRole] = useState('Sklad');
  const [orders, setOrders] = useState(() => ordersSeed.map(order => ({
    ...order,
    history: initialHistory(order.status, order.time)
  })));
  const [selected, setSelected] = useState(() => {
    const order = ordersSeed[0];
    return { ...order, history: initialHistory(order.status, order.time) };
  });
  const [view, setView] = useState('Objednávky');
  const [query, setQuery] = useState('');
  const [roleOpen, setRoleOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('orders');
    if (saved) {
      const parsed = JSON.parse(saved);
      setOrders(parsed);
      if (parsed.length) setSelected(parsed[0]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [orders]);

  const notify = (text) => { setToast(text); setTimeout(() => setToast(''), 2800); };
  const filtered = useMemo(() => orders.filter(o => `${o.id} ${o.customer} ${o.status}`.toLowerCase().includes(query.toLowerCase())), [orders, query]);

  const updateOrder = (status, extra = {}) => {
    const actorMap = { Sklad: 'Skladník', Pobočka: 'Obsluha pobočky', Podpora: 'Zákaznická podpora' };
    const timestamp = nowTime();
    const change = {
      status,
      label: statusMap[status] || status,
      time: timestamp,
      actor: actorMap[role] || 'E-shop systém'
    };
    const updated = {
      ...selected,
      ...extra,
      status,
      time: timestamp,
      history: [...(selected.history || []), change]
    };
    setOrders(prev => prev.map(o => o.id === selected.id ? updated : o));
    setSelected(updated);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Box size={21} strokeWidth={2.4}/></div><span>Fulfill</span></div>
        <nav>
          <button className={view==='Přehled'?'nav-item active':'nav-item'} onClick={()=>setView('Přehled')}><LayoutDashboard size={19}/> <span>Přehled</span></button>
          <button className={view==='Objednávky'?'nav-item active':'nav-item'} onClick={()=>setView('Objednávky')}><ShoppingBag size={19}/> <span>Objednávky</span><b>24</b></button>
          {role !== 'Podpora' && <button className={view==='Expedice'?'nav-item active':'nav-item'} onClick={()=>setView('Expedice')}><Truck size={19}/> <span>Expedice</span></button>}
          {role === 'Podpora' && <button className={view==='Refundace'?'nav-item active':'nav-item'} onClick={()=>setView('Refundace')}><RefreshCcw size={19}/> <span>Refundace</span><b>3</b></button>}
          {role === 'Pobočka' && <button className={view==='Výdejní místo'?'nav-item active':'nav-item'} onClick={()=>setView('Výdejní místo')}><Store size={19}/> <span>Výdejní místo</span></button>}
        </nav>
        <div className="sidebar-bottom">
          <div className="profile"><div className="avatar">JK</div><div><strong>Jan Kovář</strong><small>{role === 'Sklad' ? 'Skladník' : role === 'Podpora' ? 'Zákaznická podpora' : 'Obsluha pobočky'}</small></div></div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="mobile-brand"><div className="brand-mark"><Box size={19}/></div></div>
          <div className="role-wrap">
            <button className="role-button" onClick={()=>setRoleOpen(!roleOpen)}><Warehouse size={17}/><span>{role}</span><ChevronDown size={15}/></button>
            {roleOpen && <div className="role-menu">
              {[['Sklad',Warehouse],['Pobočka',Store],['Podpora',UserRound]].map(([name,Icon])=><button key={name} onClick={()=>{setRole(name);setRoleOpen(false);setView(name==='Sklad'?'Objednávky':'Objednávky')}}><Icon size={17}/>{name}</button>)}
            </div>}
          </div>
        </header>

        <section className="content">
          {view === 'Přehled' ? <Overview orders={orders}/> : (
            <>
              <div className="page-heading"><div><p className="eyebrow">Úklid e-shopu</p><h1>{view}</h1></div>
                {role==='Sklad' && view==='Objednávky' && <button className="primary-button" onClick={()=>setView('Expedice')}><Barcode size={18}/> Skenovat zásilku</button>}
              </div>

              {view==='Expedice' ? <DispatchView selected={selected} onDispatch={()=>{updateOrder('Dispatched',{time:'09:16'});notify('Zásilka byla předána dopravci')}}/> :
               view==='Refundace' ? <RefundView selected={selected} onRefund={()=>{updateOrder('Refunded');notify('Refundace byla schválena')}}/> :
               view==='Výdejní místo' ? <PickupView selected={selected} onComplete={()=>{updateOrder('Completed');notify('Zásilka byla předána zákazníkovi')}}/> :
               <div className="split-layout">
                 <div className="orders-panel">
                   <div className="search-row"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Hledat objednávku…"/></div></div>
                   <div className="table-head"><span>Objednávka</span><span>Zákazník</span><span>Stav</span><span>Částka</span><span/></div>
                   <div className="order-list">
                    {filtered.map(order=><button key={order.id} className={selected.id===order.id?'order-row selected':'order-row'} onClick={()=>setSelected(order)}>
                      <div className="order-main"><strong># {order.id}</strong><small>{order.time} · {order.items} položky</small></div>
                      <div className="customer-cell"><strong>{order.customer}</strong><small>{order.city}</small></div>
                      <div><span className={`status-pill ${statusClass(order.status)}`}>{statusMap[order.status] || order.status}</span></div>
                      <strong className="amount">{order.amount.toLocaleString('cs-CZ')} Kč</strong>
                      <ChevronRight size={17} className="row-arrow"/>
                    </button>)}
                   </div>
                 </div>
                 <OrderDetail order={selected} role={role} notify={notify} updateOrder={updateOrder} setView={setView}/>
               </div>
              }
            </>
          )}
        </section>
      </main>
      {toast && <div className="toast"><CircleCheck size={18}/>{toast}</div>}
    </div>
  );
}

function Overview({ orders }) {
  const cards = [
    ['Nové objednávky','24', '+12 %','blue',ShoppingBag],['K expedici','18','Dnes','amber',PackageCheck],['Na cestě','42','Včas','green',Truck],['K refundaci','3','Vyžaduje pozornost','red',RefreshCcw]
  ];
  return <><div className="page-heading"><div><p className="eyebrow">Úklid e-shopu</p><h1>Přehled</h1></div></div><div className="metric-grid">{cards.map(([title,value,meta,color,Icon])=><div className="metric-card" key={title}><div className={`metric-icon ${color}`}><Icon size={20}/></div><div><small>{title}</small><strong>{value}</strong><p>{meta}</p></div></div>)}</div><div className="overview-grid"><div className="panel"><h3>Objednávky podle stavu</h3><div className="bar-list">{[['Nové',24,72,'blue'],['Připravené',18,54,'amber'],['V přepravě',42,86,'green'],['Vrácené',3,18,'red']].map(([n,v,w,c])=><div className="bar-item" key={n}><span>{n}</span><div><i className={c} style={{width:`${w}%`}}/></div><b>{v}</b></div>)}</div></div><div className="panel"><h3>Poslední aktivita</h3>{orders.slice(0,4).map((o,i)=><div className="activity" key={o.id}><div className="activity-dot"/><div><strong>#{o.id} · {statusMap[o.status]}</strong><small>{o.customer} · dnes {o.time}</small></div></div>)}</div></div></>;
}

function OrderDetail({ order, role, notify, updateOrder, setView }) {
  const [tab,setTab]=useState('Přehled');
  return <aside className="detail-panel">
    <div className="detail-head"><div><p>Objednávka</p><h2># {order.id}</h2></div></div>
    <div className="detail-status"><span className={`status-pill ${statusClass(order.status)}`}>{statusMap[order.status] || order.status}</span><small>{order.priority} priorita</small></div>
    <div className="tabs">{['Přehled','Historie'].map(t=><button key={t} className={tab===t?'active':''} onClick={()=>setTab(t)}>{t}</button>)}</div>
    {tab==='Přehled' ? <div className="detail-body">
      <DetailSection title="Zákazník"><div className="person-line"><div className="person-avatar">{order.customer.split(' ').map(n=>n[0]).join('')}</div><div><strong>{order.customer}</strong><small><Mail size={13}/>{order.email}</small><small><Phone size={13}/>{order.phone}</small></div></div></DetailSection>
      <DetailSection title="Doručení"><div className="delivery-line"><MapPin size={16}/><div><strong>{order.address}</strong><small>{order.city}, Česká republika</small></div></div></DetailSection>
      <DetailSection title="Platba"><div className="info-line"><span>{order.payment}</span><strong>{order.amount.toLocaleString('cs-CZ')} Kč</strong></div></DetailSection>
      <DetailSection title="Zásilka"><div className="info-line"><span>{order.carrier}</span><strong>{order.parcel}</strong></div></DetailSection>
      {role==='Sklad' && order.status==='Packed' && <button className="wide-action" onClick={()=>setView('Expedice')}><Truck size={18}/> Předat dopravci</button>}
      {role==='Pobočka' && order.status==='Ready for pick-up' && <button className="wide-action" onClick={()=>setView('Výdejní místo')}><Check size={18}/> Předat zákazníkovi</button>}
      {role==='Podpora' && order.status==='Returned to warehouse' && <button className="wide-action" onClick={()=>setView('Refundace')}><RefreshCcw size={18}/> Zpracovat refundaci</button>}
    </div> : <div className="timeline">{(order.history || []).slice().reverse().map((item, index) => <div className="timeline-item" key={`${item.status}-${item.time}-${index}`}><i><Check size={12}/></i><div><strong>{item.label}</strong><small>{item.time} · {item.actor}</small></div></div>)}</div>}
  </aside>
}

function DetailSection({title,children}) { return <div className="detail-section"><h3>{title}</h3>{children}</div> }

function DispatchView({selected,onDispatch}) {
  const [scanned,setScanned]=useState(false);
  const [code,setCode]=useState('');
  return <div className="action-layout"><div className="scanner-card"><div className="scanner-icon"><Barcode size={42}/></div><h2>Naskenujte přepravní štítek</h2><p>Umístěte čárový kód před čtečku nebo zadejte trasovací číslo ručně.</p><div className="scan-input"><Barcode size={19}/><input value={code} onChange={e=>setCode(e.target.value)} placeholder="Trasovací číslo"/><button onClick={()=>setScanned(code.length>3 || true)}>Ověřit</button></div>{scanned && <div className="success-box"><CircleCheck size={20}/><div><strong>Štítek a faktura jsou spárovány</strong><small>Objednávka #{selected.id} · {selected.parcel}</small></div></div>}</div><div className="action-summary"><h3>Údaje o expedici</h3><div className="summary-line"><span>Dopravce</span><strong>{selected.carrier}</strong></div><div className="summary-line"><span>Zásilka</span><strong>{selected.parcel}</strong></div><div className="summary-line"><span>Zákazník</span><strong>{selected.customer}</strong></div><div className="summary-line"><span>Položky</span><strong>{selected.items} ks</strong></div><button className="wide-action" disabled={!scanned} onClick={onDispatch}><Truck size={18}/> Potvrdit předání dopravci</button></div></div>
}

function PickupView({selected,onComplete}) {
  const [pin,setPin]=useState('');
  const [paid,setPaid]=useState(selected.payment==='Karta');
  return <div className="action-layout"><div className="pickup-card"><div className="pickup-header"><div className="scanner-icon small"><Barcode size={28}/></div><div><h2>Výdej zásilky</h2><p>Objednávka #{selected.id}</p></div></div><label>PIN pro vyzvednutí</label><div className="pin-row">{[0,1,2,3].map(i=><input key={i} maxLength={1} value={pin[i]||''} onChange={e=>setPin(pin.substring(0,i)+e.target.value+pin.substring(i+1))}/>)}</div><div className="check-box"><strong>Zákazník</strong><span>{selected.customer}</span></div>{selected.payment==='Dobírka' && <div className="payment-check"><CreditCard size={20}/><div><strong>Dobírka: {selected.amount.toLocaleString('cs-CZ')} Kč</strong><small>Úhradu musí obsluha potvrdit</small></div><label className="switch"><input type="checkbox" checked={paid} onChange={e=>setPaid(e.target.checked)}/><i/></label></div>}</div><div className="action-summary"><h3>Souhrn výdeje</h3><div className="summary-line"><span>Zásilka</span><strong>{selected.parcel}</strong></div><div className="summary-line"><span>Úložní lhůta</span><strong>4 dny</strong></div><div className="summary-line"><span>Platba</span><strong>{selected.payment}</strong></div><button className="wide-action" disabled={!paid || pin.length<4} onClick={onComplete}><Check size={18}/> Potvrdit předání zboží</button></div></div>
}

function RefundView({selected,onRefund}) {
  const [held,setHeld]=useState(false);
  const [note,setNote]=useState('');
  return <div className="action-layout"><div className="refund-card"><div className="warning-head"><div className="warning-icon"><RefreshCcw size={22}/></div><div><h2>Refundace vrácené zásilky</h2><p>Objednávka #{selected.id}</p></div></div><div className="detail-section"><h3>Vrácené zboží</h3><div className="success-line"><CircleCheck size={17}/><span>Přijato na sklad · dnes 08:52</span></div></div><div className="detail-section"><h3>Platba k vrácení</h3><div className="refund-total"><span>Částka</span><strong>{selected.amount.toLocaleString('cs-CZ')} Kč</strong></div><small>Vrácení na bankovní účet zákazníka</small></div><label>Poznámka</label><textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Doplňte poznámku k rozhodnutí…"/><label className="hold-check"><input type="checkbox" checked={held} onChange={e=>setHeld(e.target.checked)}/><span>Poškozené nebo nekompletní zboží – pozastavit výplatu</span></label></div><div className="action-summary"><h3>Rozhodnutí podpory</h3><div className="summary-line"><span>Zákazník</span><strong>{selected.customer}</strong></div><div className="summary-line"><span>Stav vratky</span><strong>Vráceno na sklad</strong></div><div className="summary-line"><span>Částka</span><strong>{selected.amount.toLocaleString('cs-CZ')} Kč</strong></div><button className="wide-action danger-action" disabled={held || !note.trim()} onClick={onRefund}><RefreshCcw size={18}/> Potvrdit refundaci</button>{held && <p className="hold-note"><AlertTriangle size={14}/> Uvedení důvodu je povinné.</p>}</div></div>
}

createRoot(document.getElementById('root')).render(<App/>);
