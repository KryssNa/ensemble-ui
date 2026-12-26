'use client'

import * as React from 'react'
import { Button, EmptyState, Field, Status, Theme } from 'ensemble-ui/react'
import 'ensemble-ui/style.css'

const rates = { Studio: 120, Team: 60, Solo: 20 }
const customers = [
  ['Noor Abbas', 'Fieldwork', 'Studio', 'Active', 12],
  ['Lena Park', 'Copper Lane', 'Team', 'Active', 5],
  ['Sam Mori', 'Fold Press', 'Solo', 'Trial', 1],
  ['Zoya Rana', 'Kindred', 'Studio', 'Active', 18],
  ['Max Cole', 'Salt House', 'Team', 'Paused', 4],
  ['Alma Ruiz', 'Late Edition', 'Team', 'Active', 6],
  ['Robin Chen', 'Type Bureau', 'Solo', 'Active', 1],
  ['Ben Shah', 'Relay', 'Studio', 'Trial', 10],
  ['Hana Ito', 'Stone & Ink', 'Team', 'Active', 3],
  ['Tara Lee', 'West Pier', 'Solo', 'Paused', 1],
] as const

const initial = customers.map(([name, company, plan, status, seats]) => ({
  name, company, plan, status, seats, email: name.toLowerCase().replace(' ', '.') + '@example.com',
}))
const columns = { name: 'Customer', company: 'Company', plan: 'Plan', seats: 'Seats', status: 'Status', monthly: 'Monthly' }
type Column = keyof typeof columns
type State = typeof initial[number]['status']

export default function Customers({ theme }: { theme?: 'dark' | 'light' }) {
  const [records, setRecords] = React.useState(initial)
  const [query, setQuery] = React.useState('')
  const [plan, setPlan] = React.useState('')
  const [status, setStatus] = React.useState('')
  const [selected, setSelected] = React.useState<string[]>([])
  const [sort, setSort] = React.useState<{ column: Column; descending: boolean }>({ column: 'name', descending: false })
  const selectAll = React.useRef<HTMLInputElement>(null)
  const total = React.useRef<HTMLSpanElement>(null)
  const rows = records.filter(row =>
    (!plan || row.plan === plan) && (!status || row.status === status) &&
    [row.company, row.name, row.email].some(value => value.toLowerCase().includes(query.trim().toLowerCase()))
  ).map(row => ({ ...row, monthly: row.status === 'Active' ? rates[row.plan] : 0 }))
    .sort((a, b) => {
      const left = a[sort.column], right = b[sort.column]
      return (left < right ? -1 : left > right ? 1 : 0) * (sort.descending ? -1 : 1)
    })

  const all = rows.length > 0 && selected.length === rows.length
  React.useEffect(() => {
    if (selectAll.current) selectAll.current.indeterminate = selected.length > 0 && !all
  }, [all, selected.length])

  function changeSort(column: Column) {
    setSort({ column, descending: sort.column === column && !sort.descending })
  }

  function changeStatus(next: State) {
    setRecords(items => items.map(item => selected.includes(item.email) ? { ...item, status: next } : item))
    setSelected([])
    total.current?.focus()
  }

  function reset() {
    setSelected([])
    setPlan('')
    setStatus('')
    setQuery('')
    total.current?.focus()
  }

  return <Theme theme={theme} className="ens-customers">
    <style dangerouslySetInnerHTML={{ __html: css }} />
    <section>
      <header>
        <h2>Customers</h2>
        <span ref={total} tabIndex={-1} role="status">{rows.length} of {records.length} customers</span>
      </header>
      <div className="ens-cust-filters">
        <Field label="Search" placeholder="Name, email or company" type="search" value={query}
          onChange={event => { setQuery(event.target.value); setSelected([]) }} />
        <label className="ens-stack">Plan
          <select className="ens-field" value={plan} onChange={event => { setPlan(event.target.value); setSelected([]) }}>
            <option value="">All plans</option>
            {Object.keys(rates).map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label className="ens-stack">Status
          <select className="ens-field" value={status} onChange={event => { setStatus(event.target.value); setSelected([]) }}>
            <option value="">All statuses</option>
            {['Active', 'Trial', 'Paused'].map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
      </div>
      <div className="ens-cust-actions">
        <label>
          <input type="checkbox" ref={selectAll} aria-label="Select all visible customers" checked={all}
            disabled={!rows.length} onChange={() => setSelected(all ? [] : rows.map(row => row.email))} />
          {selected.length ? selected.length + ' selected' : 'Select all'}
        </label>
        {selected.length > 0 ? <div className="ens-row">
          {(['Active', 'Paused'] as const).map(value => <Button key={value} kind="secondary"
            disabled={rows.every(row => !selected.includes(row.email) || row.status === value)}
            onClick={() => changeStatus(value)}>{value === 'Active' ? 'Activate' : 'Pause'}</Button>)}
          <Button kind="quiet" onClick={() => { setSelected([]); selectAll.current?.focus() }}>Clear</Button>
        </div> : <span className="ens-muted">Monthly total <strong>${rows.reduce((sum, row) => sum + row.monthly, 0)}</strong></span>}
      </div>
      <div className="ens-cust-mobile">
        <select aria-label="Sort by" className="ens-field" value={sort.column} onChange={event => changeSort(event.target.value as Column)}>
          {Object.entries(columns).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
        </select>
        <Button kind="secondary" onClick={() => changeSort(sort.column)}>{sort.descending ? 'Descending' : 'Ascending'}</Button>
      </div>
      {rows.length ? <table aria-label="Customers">
        <thead>
          <tr>
            <th aria-label="Selection" />
            {(Object.keys(columns) as Column[]).map(column => <th key={column} scope="col"
              aria-sort={sort.column === column ? sort.descending ? 'descending' : 'ascending' : undefined}>
              <Button kind="quiet" onClick={() => changeSort(column)}>{columns[column]}
                <span aria-hidden="true">{sort.column === column ? sort.descending ? '↓' : '↑' : '↕'}</span>
              </Button>
            </th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(row => {
            const checked = selected.includes(row.email)
            return <tr key={row.email} data-selected={checked}>
              <td><label><input type="checkbox" aria-label={'Select ' + row.name} checked={checked}
                onChange={() => setSelected(checked ? selected.filter(id => id !== row.email) : [...selected, row.email])} /></label></td>
              <td><strong>{row.name}</strong><span className="ens-muted">{row.email}</span></td>
              <td>{row.company}</td>
              <td>{row.plan}</td>
              <td>{row.seats}<span className="ens-cust-unit">{row.seats === 1 ? ' seat' : ' seats'}</span></td>
              <td><Status tone={row.status === 'Active' ? 'good' : 'info'}>{row.status}</Status></td>
              <td>${row.monthly}<span className="ens-cust-unit">/mo</span></td>
            </tr>
          })}
        </tbody>
      </table> : <EmptyState title="No matching customers" action={<Button kind="secondary" onClick={reset}>Clear filters</Button>} />}
    </section>
  </Theme>
}

// Static CSS only. React 18 escapes selectors in style text during server rendering.
const css = `
.ens-customers { background:var(--ens-bg); min-height:100dvh; container-type:inline-size; font-variant-numeric:tabular-nums }
.ens-customers section { max-width:var(--ens-page); margin:auto; padding:var(--ens-pad); font-size:var(--ens-small) }
.ens-customers :is(header,.ens-cust-actions) { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap;
  gap:var(--ens-gap); color:var(--ens-muted) }
.ens-customers h2 { font-size:var(--ens-heading); color:var(--ens-fg); margin:0 }
.ens-customers .ens-cust-filters { display:grid; grid-template-columns:2fr 1fr 1fr; gap:var(--ens-gap); margin-top:var(--ens-pad) }
.ens-customers .ens-field { background:var(--ens-surface); font-size:var(--ens-font-size) }
.ens-customers .ens-cust-actions { min-height:var(--ens-height); margin:var(--ens-gap) 0 }
.ens-customers :is(td,.ens-cust-actions) label { display:inline-flex; align-items:center; min-height:var(--ens-hit); cursor:pointer }
.ens-customers input[type=checkbox] { margin:0; width:var(--ens-hit); height:var(--ens-hit); cursor:pointer;
  appearance:none; display:grid; place-items:center; color:var(--ens-bg) }
.ens-customers input[type=checkbox]::before,.ens-customers input[type=checkbox]::after {
  content:''; grid-area:1/1; width:var(--ens-icon); height:var(--ens-icon); box-sizing:border-box;
  border:var(--ens-stroke) solid var(--ens-edge); border-radius:var(--ens-tight) }
.ens-customers input[type=checkbox]:hover::before { border-color:var(--ens-fg) }
.ens-customers input:is(:checked,:indeterminate)::before { background:var(--ens-ok); border-color:var(--ens-ok) }
.ens-customers input[type=checkbox]::after { width:var(--ens-gap); height:var(--ens-tight); border:0; border-radius:0 }
.ens-customers input:checked::after { border:solid currentColor; border-width:0 0 2px 2px; transform:translateY(-1px) rotate(-45deg) }
.ens-customers input:indeterminate::after { border-top:2px solid currentColor; height:0 }
.ens-customers input:focus-visible { outline:var(--ens-ring) solid var(--ens-focus) }
.ens-customers strong { font-size:var(--ens-font-size); color:var(--ens-fg); font-weight:600 }
.ens-customers .ens-cust-actions strong { margin-left:var(--ens-tight) }
.ens-customers table { width:100%; border-spacing:0; background:var(--ens-surface); border-radius:var(--ens-card); box-shadow:var(--ens-inset) }
.ens-customers :is(td,th) { padding:var(--ens-gap); text-align:left; overflow-wrap:anywhere }
.ens-customers :is(td,th):first-child { width:var(--ens-hit); padding:0 }
.ens-customers :is(td,th):last-child { text-align:right; padding-right:var(--ens-pad) }
.ens-customers td { border-top:var(--ens-stroke) solid var(--ens-line) }
.ens-customers td .ens-muted { display:block }
.ens-customers th .ens-btn { padding:0; min-height:var(--ens-hit); color:var(--ens-muted); gap:var(--ens-tight) }
.ens-customers th[aria-sort] .ens-btn span { color:var(--ens-ok) }
.ens-customers tbody tr { transition:background-color var(--ens-quick) var(--ens-ease) }
.ens-customers tbody tr:hover { background:var(--ens-raised) }
.ens-customers tbody tr[data-selected=true] { background:color-mix(in srgb,var(--ens-ok) 10%,transparent) }
.ens-customers :is(.ens-cust-mobile,.ens-cust-unit) { display:none }
@container (max-width:880px) {
  .ens-customers .ens-cust-mobile { display:flex; gap:var(--ens-gap); margin-bottom:var(--ens-gap) }
  .ens-customers .ens-cust-mobile button { flex:none }
  .ens-customers .ens-cust-unit { display:inline }
  .ens-customers thead { display:none }
  .ens-customers :is(table,tbody) { display:block }
  .ens-customers tbody tr { display:grid; grid-template-columns:var(--ens-hit) minmax(0,1fr) auto auto;
    padding:var(--ens-gap) var(--ens-gap) var(--ens-gap) 0; align-items:center; row-gap:var(--ens-tight); column-gap:var(--ens-tight) }
  .ens-customers tbody tr + tr { border-top:var(--ens-stroke) solid var(--ens-line) }
  .ens-customers tbody tr td { padding:0; border:none; grid-column:2 }
  .ens-customers tbody tr td:first-child { grid-area:1/1 }
  .ens-customers tbody tr td:nth-child(2) { grid-column:2/-1 }
  .ens-customers tbody tr td:nth-child(3) { grid-column:2/4 }
  .ens-customers tbody tr td:nth-child(5) { grid-area:3/3; padding-right:var(--ens-tight); text-align:right }
  .ens-customers tbody tr td:nth-child(6) { grid-area:2/4; text-align:right }
  .ens-customers tbody tr td:last-child { grid-area:3/4; padding:0 }
}
@container (max-width:600px) {
  .ens-customers .ens-cust-filters { grid-template-columns:repeat(2,minmax(0,1fr)) }
  .ens-customers .ens-cust-filters > div { grid-column:1/-1 }
  .ens-customers .ens-cust-actions button { padding-inline:var(--ens-gap) }
  .ens-customers select.ens-field { padding-inline:var(--ens-tight) }
}
@media (prefers-reduced-motion:reduce) {
  .ens-customers tbody tr { transition:none }
}
@media (forced-colors:active) {
  .ens-customers input[type=checkbox] { appearance:auto }
  .ens-customers input[type=checkbox]::before,.ens-customers input[type=checkbox]::after { display:none }
}
`
