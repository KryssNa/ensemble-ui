'use client'

import * as React from 'react'
import { Tabs, Theme } from 'ensemble-ui/react'
import 'ensemble-ui/style.css'

const titles = [
  'A morning on the Seti River',
  'Inside a letterpress studio',
  'The last train to Shimla',
  'The night market, after hours',
  'Recording rain in the hills',
]
const metrics = ['Views', 'Likes', 'Shares', 'Follows']
const format = (n: number) => n.toLocaleString('en-US')
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
const date = (day: number) => new Date(Date.UTC(2026, 8, day)).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', timeZone: 'UTC',
})

// Each day holds the totals for each piece of content, in metric order.
const days = Array.from({ length: 56 }, (_, i) => titles.map((_, j) => {
  const views = (5 - j) * (170 + i * 3 + 48 * Math.sin(i / 2) + 70 * Math.sin(i * 1.63 + j / 4)
    + (i % 12 === 0 ? 120 : 0))
  return [1, .042 + .018 * Math.sin(i + j), .008 + .004 * Math.cos(i / 2 - j),
    .012 + .006 * Math.sin(i / 4 + j)].map(rate => Math.round(views * rate))
}))

function Trend({ values, metric }: { values: number[], metric: string }) {
  const gradient = React.useId()
  const [point, setPoint] = React.useState(values.length - 1)
  const start = 29 - values.length
  const step = 10 ** Math.floor(Math.log10(Math.max(...values) / 4))
  const cap = Math.ceil(Math.max(...values) / 4 / step) * step * 4
  const x = (i: number) => i * 100 / (values.length - 1)
  const y = (i: number) => 100 - values[i] * 100 / cap
  const line = values.map((_, i) => {
    if (!i) return 'M0 ' + y(i)
    const mid = (x(i) + x(i - 1)) / 2
    return ['C', mid, y(i - 1), mid, y(i), x(i), y(i)].join(' ')
  }).join(' ')
  const description = date(start + point) + ' · ' + format(values[point]) + ' ' + metric.toLowerCase()

  return (
    <>
      <div className="ens-an-readout"><b>{metric} per day</b><span>{description}</span></div>
      <div className="ens-an-chart">
        <div className="ens-an-scale" aria-hidden="true">
          {[4, 3, 2, 1, 0].map(n => <span key={n}>{format(n * cap / 4)}</span>)}
        </div>
        <div className="ens-an-plot">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="currentColor" stopOpacity=".35" />
                <stop offset="1" stopColor="currentColor" stopOpacity=".02" />
              </linearGradient>
            </defs>
            {[0, 25, 50, 75, 100].map(n =>
              <path key={n} d={'M0 ' + n + 'h100'} stroke="var(--ens-line)" vectorEffect="non-scaling-stroke" />
            )}
            <path d={line + ' V100 H0 Z'} fill={'url(#' + gradient + ')'} />
            <path d={line} fill="none" stroke="currentColor" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
            <path d={'M' + x(point) + ' 0v100'} stroke="currentColor" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
          </svg>
          <i style={{ left: x(point) + '%', top: y(point) + '%' }} />
          <input aria-label={'Inspect daily ' + metric.toLowerCase()} aria-valuetext={description}
            type="range" min="0" max={values.length - 1} value={point}
            onChange={e => setPoint(Number(e.target.value))}
            onPointerMove={e => {
              if (e.pointerType !== 'mouse') return
              const { left, width } = e.currentTarget.getBoundingClientRect()
              const i = Math.round((e.clientX - left) / width * (values.length - 1))
              setPoint(Math.max(0, Math.min(values.length - 1, i)))
            }} />
        </div>
        <div className="ens-an-axis" aria-hidden="true">
          {[0, 1, 2, 3, 4].map(i => <span key={i}>{date(start + Math.round(i * (values.length - 1) / 4))}</span>)}
        </div>
      </div>
    </>
  )
}

export default function Analytics({ theme = 'dark' }: { theme?: 'dark' | 'light' } = {}) {
  const [range, setRange] = React.useState(28)
  const history = days.slice(-range)
  const items = metrics.map((metric, index) => {
    const daily = days.map(day => sum(day.map(row => row[index])))
    const values = daily.slice(-range)
    const total = sum(values)
    const change = (total / sum(daily.slice(-2 * range, -range)) - 1) * 100
    const ranking = titles.map((title, j) => ({
      title, value: sum(history.map(day => day[j][index])),
    })).sort((a, b) => b.value - a.value)

    return {
      id: metric,
      label: <>
        <span>{metric}</span>
        <strong>{format(total)}</strong>
        <span className="ens-an-delta" data-decline={change < 0}>{change >= 0 ? '+' : ''}{change.toFixed(1)}%</span>
      </>,
      content: <div className="ens-an-split" data-golden="wide">
        <div><Trend key={range} values={values} metric={metric} /></div>
        <section className="ens-an-ranking">
          <div><h2>Top content</h2><span>{metric}</span></div>
          {ranking.map(({ title, value }, i) =>
            <div key={title}>
              <span>{i + 1}</span><b>{title}</b>
              <span className="ens-an-bar" aria-hidden="true"><i style={{ width: value * 100 / ranking[0].value + '%' }} /></span>
              <strong>{format(value)}</strong>
            </div>
          )}
        </section>
      </div>,
    }
  })
  return (
    <Theme theme={theme} className="ens-analytics">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <main className="ens-an-main">
        <header>
          <div>
            <h1>Content analytics</h1>
            <span>{date(29 - range)} – Sep 28, 2026 · vs. prior {range} days</span>
          </div>
          <select className="ens-field" aria-label="Date range" value={range} onChange={e => setRange(Number(e.target.value))}>
            {[7, 14, 28].map(n => <option key={n} value={n}>Last {n} days</option>)}
          </select>
        </header>
        <Tabs label="Content metrics" items={items} />
      </main>
    </Theme>
  )
}

// Static CSS only. React 18 escapes selectors in style text during server rendering.
const css = `
.ens-analytics { background:var(--ens-bg); min-height:100vh; font-variant-numeric:tabular-nums }
.ens-analytics .ens-an-main { margin:auto; max-width:var(--ens-page); padding:var(--ens-section); font-size:var(--ens-small); color:var(--ens-muted) }
.ens-analytics :is(header,.ens-an-readout,.ens-an-ranking>div,.ens-an-axis) { display:flex; align-items:center; justify-content:space-between; gap:var(--ens-gap) }
.ens-analytics :is(header,.ens-an-readout) { flex-wrap:wrap; margin-bottom:var(--ens-pad) }
.ens-analytics :is(h1,h2) { margin:0; font-size:var(--ens-heading); letter-spacing:-.035em; line-height:1.3 }
.ens-analytics h1 { font-size:var(--ens-title); margin-bottom:var(--ens-tight) }
.ens-analytics :is(h1,h2,b,strong) { color:var(--ens-fg) }
.ens-analytics .ens-field { width:auto; background:var(--ens-panel); cursor:pointer }
.ens-analytics .ens-tabs { display:grid; width:100%; grid-template-columns:repeat(4,1fr); border-radius:var(--ens-card); padding:0; box-shadow:none; gap:var(--ens-gap) }
.ens-analytics .ens-tab { flex-direction:column; align-items:flex-start; gap:var(--ens-tight); padding:var(--ens-pad); color:var(--ens-muted); background:var(--ens-surface); border-radius:var(--ens-card); text-align:left }
.ens-analytics .ens-tab:hover { background:var(--ens-panel) }
.ens-analytics .ens-tab[aria-selected=true] { background:color-mix(in srgb,var(--ens-ok) 9%,var(--ens-panel)); box-shadow:inset 0 0 0 var(--ens-stroke) var(--ens-ok) }
.ens-analytics .ens-tab strong { font-size:var(--ens-heading); letter-spacing:-.03em }
.ens-analytics .ens-an-delta,.ens-analytics .ens-an-readout span { color:var(--ens-ok) }
.ens-analytics .ens-an-delta[data-decline=true] { color:var(--ens-bad) }
.ens-analytics .ens-panel { margin-top:var(--ens-gap); padding:var(--ens-pad); border-radius:var(--ens-card); background:var(--ens-panel); box-shadow:var(--ens-inset) }
.ens-analytics .ens-an-readout b { font-size:var(--ens-font-size) }
.ens-analytics .ens-an-chart { display:grid; grid-template-columns:auto 1fr; gap:var(--ens-gap) var(--ens-pad); padding:var(--ens-gap) var(--ens-gap) 0 0 }
.ens-analytics .ens-an-scale { display:flex; flex-direction:column; justify-content:space-between; text-align:right; line-height:0 }
.ens-analytics .ens-an-plot { position:relative; height:clamp(180px,23vw,260px); color:var(--ens-ok) }
.ens-analytics .ens-an-plot :is(svg,input) { position:absolute; inset:0; width:100%; height:100%; margin:0 }
.ens-analytics .ens-an-plot input { opacity:0; cursor:crosshair }
.ens-analytics .ens-an-plot:focus-within { outline:var(--ens-ring) solid var(--ens-focus); outline-offset:var(--ens-tight) }
.ens-analytics .ens-an-plot i { position:absolute; width:var(--ens-gap); height:var(--ens-gap); transform:translate(-50%,-50%); border-radius:var(--ens-round); background:currentColor; box-shadow:0 0 0 var(--ens-ring) var(--ens-panel) }
.ens-analytics .ens-an-axis { grid-column:2 }
.ens-analytics .ens-an-ranking { margin-top:var(--ens-section) }
.ens-analytics .ens-an-ranking>div { padding-block:var(--ens-gap); min-height:var(--ens-height) }
.ens-analytics .ens-an-ranking>div+div { border-top:var(--ens-stroke) solid var(--ens-line) }
.ens-analytics .ens-an-ranking b { flex:1; font-weight:500; overflow-wrap:anywhere }
.ens-analytics .ens-an-ranking strong { min-width:7ch; text-align:right }
.ens-analytics .ens-an-bar,.ens-analytics .ens-an-bar i { display:block; height:var(--ens-tight); width:30%; background:var(--ens-raised); border-radius:var(--ens-round) }
.ens-analytics .ens-an-bar i { background:var(--ens-ok) }
@media (min-width:961px) {
  .ens-analytics .ens-an-split { display:grid; grid-template-columns:minmax(0,var(--ens-golden-track,1.618034fr)) minmax(0,1fr); gap:var(--ens-section) }
  .ens-analytics .ens-an-ranking { margin-top:0 }
  .ens-analytics .ens-an-ranking>div { gap:var(--ens-gap); min-height:var(--ens-hit) }
  .ens-analytics .ens-an-bar { width:15% }
  .ens-analytics .ens-an-ranking>div:first-child { padding-top:0 }
}
@media (max-width:700px) {
  .ens-analytics .ens-an-main { padding:var(--ens-pad) var(--ens-gap) }
  .ens-analytics .ens-tabs { grid-template-columns:repeat(2,1fr) }
  .ens-analytics .ens-tab { padding:var(--ens-gap) }
  .ens-analytics h1 { font-size:var(--ens-heading) }
  .ens-analytics .ens-an-axis span:nth-child(even),.ens-analytics .ens-an-bar { display:none }
}
@media (max-width:420px) {
  .ens-analytics .ens-an-axis span:nth-child(3) { display:none }
  .ens-analytics .ens-panel { padding:var(--ens-pad) var(--ens-gap) }
}
`
