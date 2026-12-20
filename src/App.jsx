import { useMemo, useState } from 'react'
import { useStore } from './store'

const Donut = ({ data, center }) => {
  const sum = data.reduce((a, d) => a + d.value, 0), r = 38, C = 2 * Math.PI * r
  let off = 0
  return (
    <div className="viz">
      <svg viewBox="0 0 100 100" className="donut" role="img" aria-label={`Total ${center}`}>
        <g transform="rotate(-90 50 50)">
          {data.map((d) => { const len = (d.value / sum) * C, el = <circle key={d.label} cx="50" cy="50" r={r} fill="none" stroke={d.color} strokeWidth="14" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-off} />; off += len; return el })}
        </g>
        <text x="50" y="52" textAnchor="middle" className="dn">{center}</text>
        <text x="50" y="62" textAnchor="middle" className="dl">Total</text>
      </svg>
      <ul className="legend">{data.map((d) => <li key={d.label}><i style={{ background: d.color }} />{d.label} ({d.value})</li>)}</ul>
    </div>
  )
}

const Bars = ({ data, total, caption }) => {
  const sum = data.reduce((a, d) => a + d.value, 0)
  return (
    <div>
      <p className="big">{total} <span>{caption}</span></p>
      <div className="bar">{data.map((d) => <b key={d.label} title={d.label} style={{ width: `${(d.value / sum) * 100}%`, background: d.color }} />)}</div>
      <ul className="legend grid">{data.map((d) => <li key={d.label}><i style={{ background: d.color }} />{d.label} ({d.value})</li>)}</ul>
    </div>
  )
}

const Empty = () => (
  <div className="empty">
    <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#a9b2c7" strokeWidth="1.3"><path d="M3 20h18M6 20v-6M10 20V9M14 20v-8M18 20V5" /></svg>
    <p>No Graph data available!</p>
  </div>
)

const Widget = ({ w, onRemove }) => (
  <article className="card">
    <header><h3>{w.name}</h3><button className="x" aria-label={`Remove ${w.name}`} onClick={onRemove}>×</button></header>
    {w.type === 'donut' && <Donut data={w.data} center={w.center} />}
    {w.type === 'bars' && <Bars {...w} />}
    {w.type === 'empty' && <Empty />}
    {w.type === 'text' && <p className="text">{w.text}</p>}
  </article>
)

function Drawer({ initialTab, onClose }) {
  const { categories, applyChanges } = useStore()
  const [tab, setTab] = useState(initialTab)
  const [q, setQ] = useState('')
  const [added, setAdded] = useState([])
  const [checks, setChecks] = useState(() => Object.fromEntries(categories.flatMap((c) => c.widgets.map((w) => [w.id, w.active]))))
  const [name, setName] = useState(''), [text, setText] = useState('')
  const cat = categories.find((c) => c.tab === tab)
  const all = [...categories.flatMap((c) => c.widgets.map((w) => ({ ...w, cid: c.id, tab: c.tab }))), ...added.map((a) => ({ ...a, tab: categories.find((c) => c.id === a.cid).tab }))]
  const list = all.filter((w) => (q ? w.name.toLowerCase().includes(q.toLowerCase()) : w.tab === tab))
  const add = () => {
    if (!name.trim()) return
    const id = 'w' + Date.now()
    setAdded([...added, { id, cid: cat.id, name: name.trim(), text: text.trim() || 'No description yet.' }])
    setChecks({ ...checks, [id]: true }); setName(''); setText('')
  }
  return (
    <div className="overlay" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Add Widget">
        <div className="dh"><span>Add Widget</span><button onClick={onClose} aria-label="Close">×</button></div>
        <div className="db">
          <p className="sub">Personalise your dashboard by adding the following widget</p>
          <input className="search" placeholder="Search all widgets…" value={q} onChange={(e) => setQ(e.target.value)} />
          {!q && <div className="tabs">{categories.map((c) => <button key={c.id} className={c.tab === tab ? 'on' : ''} onClick={() => setTab(c.tab)}>{c.tab}</button>)}</div>}
          <div className="list">
            {list.map((w) => (
              <label key={w.id} className="row"><input type="checkbox" checked={!!checks[w.id]} onChange={(e) => setChecks({ ...checks, [w.id]: e.target.checked })} />{w.name}{q && <em>{w.tab}</em>}</label>
            ))}
            {!list.length && <p className="none">No widget matches “{q}”.</p>}
          </div>
          {!q && (
            <div className="form">
              <h4>Create a new widget in {cat.tab}</h4>
              <input placeholder="Widget name" value={name} onChange={(e) => setName(e.target.value)} />
              <textarea placeholder="Widget text" rows="2" value={text} onChange={(e) => setText(e.target.value)} />
              <button className="ghost" onClick={add} disabled={!name.trim()}>+ Add to list</button>
            </div>
          )}
        </div>
        <div className="df"><button className="ghost" onClick={onClose}>Cancel</button><button className="solid" onClick={() => { applyChanges(checks, added); onClose() }}>Confirm</button></div>
      </aside>
    </div>
  )
}

export default function App() {
  const { categories, removeWidget, reset } = useStore()
  const [drawer, setDrawer] = useState(null)
  const [q, setQ] = useState('')
  const visible = useMemo(() => categories.map((c) => ({ ...c, shown: c.widgets.filter((w) => w.active && (!q || w.name.toLowerCase().includes(q.toLowerCase()))) })), [categories, q])
  const count = visible.reduce((a, c) => a + c.shown.length, 0)
  return (
    <div className="page">
      <nav className="top"><span>Home › <b>Dashboard V2</b></span><input placeholder="Search widgets on dashboard…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search widgets" /></nav>
      <div className="bar-row">
        <div><h1>CNAPP Dashboard</h1><p className="muted">{count} widgets across {categories.length} sections</p></div>
        <div className="actions">
          <button className="ghost" onClick={() => setDrawer(categories[0].tab)}>Add Widget +</button>
          <button className="ghost icon" title="Reset to default" onClick={() => confirm('Reset dashboard to default?') && reset()}>⟳</button>
          <select aria-label="Time range"><option>Last 2 days</option><option>Last 7 days</option><option>Last 30 days</option></select>
        </div>
      </div>
      {visible.map((c) => (
        <section key={c.id}>
          <h2>{c.name}</h2>
          <div className="grid">
            {c.shown.map((w) => <Widget key={w.id} w={w} onRemove={() => removeWidget(c.id, w.id)} />)}
            {!q && <button className="card add" onClick={() => setDrawer(c.tab)}>+ Add Widget</button>}
            {q && !c.shown.length && <p className="muted">No widgets match in this section.</p>}
          </div>
        </section>
      ))}
      {drawer && <Drawer initialTab={drawer} onClose={() => setDrawer(null)} />}
    </div>
  )
}
