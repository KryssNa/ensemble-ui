'use client'

import * as React from 'react'
import { Button, Theme } from 'ensemble-ui/react'
import 'ensemble-ui/style.css'

const tracks = [
  ['A1', 'Night ferry', '5:42'],
  ['A2', 'Half a horizon', '6:18'],
  ['B1', 'Signal Drift', '8:04'],
  ['B2', 'Salt air', '4:56'],
]

function Sleeve() {
  return (
    <svg className="ens-ed-sleeve" viewBox="0 0 500 500" fill="currentColor">
      <rect width="500" height="500" fill="var(--ens-ed-paper)" />
      <text x="22" y="92" fontSize="94" fontWeight="650" letterSpacing="-6" textLength="450" lengthAdjust="spacingAndGlyphs">Signal Drift</text>
      <g fontSize="21" fontWeight="600">
        <text x="27" y="126">Tidal Array</text>
        <text x="472" y="126" textAnchor="end">Edition 01</text>
      </g>
      <circle cx="350" cy="250" r="93" />
      {Array.from({ length: 44 }, (_, i) => (
        <path key={i} stroke="currentColor" strokeWidth={2 + i * .075} fill="var(--ens-ed-paper)"
          d={`M-10 ${265 + i * 3} C105 ${292 + i * 3} ${112 + i * 4} ${80 + i * 9} 251 ${245 + i * 4}
            S410 ${307 + i * 2} 510 ${213 + i * 4} V510 H-10 Z`} />
      ))}
      <path d="M26 441H474" stroke="currentColor" strokeWidth="2" />
      <g fontSize="16" fontWeight="550">
        <text x="26" y="474">Coast Records</text>
        <text x="250" y="474" textAnchor="middle">Stereo</text>
        <text x="474" y="474" textAnchor="end">33 ⅓ rpm</text>
      </g>
    </svg>
  )
}

export default function Edition({ theme = 'dark' }: { theme?: 'dark' | 'light' } = {}) {
  const [vinyl, setVinyl] = React.useState('Black')
  const [out, setOut] = React.useState(false)
  const [bag, setBag] = React.useState<string[]>([])
  const added = bag.includes(vinyl)

  return (
    <Theme className="ens-edition" theme={theme}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <main className="ens-ed-grid" data-golden="wide" data-vinyl={vinyl} data-out={out}>
        <div className="ens-ed-studio">
          <div className="ens-ed-scene" role="img"
            aria-label={vinyl + ' vinyl ' + (out ? 'beside' : 'peeking out of') + ' a mint sleeve with a black sun over waves'}>
            <div className="ens-ed-object" aria-hidden="true">
              <div className="ens-ed-record">
                <svg viewBox="0 0 100 100" fill="currentColor">
                  <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth=".6" />
                  <text x="50" y="34" textAnchor="middle" fontSize="18" fontWeight="700">01</text>
                  <circle cx="50" cy="50" r="3" fill="var(--ens-ed-ink)" stroke="var(--ens-ed-paper)" />
                  <path d="M9 60Q18 49 30 60T51 60T72 60T91 60V64Q82 52 72 64T51 64T30 64T9 64Z" />
                  <text x="50" y="81" textAnchor="middle" fontSize="10" fontWeight="600">Side A</text>
                </svg>
              </div>
              <Sleeve />
            </div>
          </div>
          <Button kind="secondary" onClick={() => setOut(!out)}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d={out ? 'M18 10H2m6-6-6 6 6 6' : 'M2 10h16m-6-6 6 6-6 6'} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {out ? 'Slide back' : 'Slide out'}
          </Button>
        </div>
        <article className="ens-stack">
          <header>
            <div className="ens-ed-meta">Edition 01 · 500 copies</div>
            <h1>Signal Drift</h1>
            <div className="ens-row"><span>Tidal Array</span><strong>$32</strong></div>
          </header>
          <div className="ens-stack" role="group" aria-label="Vinyl color">
            <span className="ens-muted">12-inch vinyl · 180 g</span>
            <div className="ens-row">
              {['Black', 'Mint'].map(color =>
                <Button key={color} kind="secondary" aria-pressed={vinyl === color} onClick={() => setVinyl(color)}>
                  <i aria-hidden="true" />{color}
                </Button>
              )}
            </div>
          </div>
          <div className="ens-stack">
            <Button onClick={() => setBag(added ? bag.filter(item => item !== vinyl) : [...bag, vinyl])}>
              {added ? 'Remove from bag' : 'Add to bag'}
            </Button>
            <div className="ens-muted" role="status">
              {bag.length ? 'In bag · ' + bag.join(' + ') + ' · $' + bag.length * 32 : 'Bag empty'}
            </div>
          </div>
          <section className="ens-stack">
            <h2>Track list</h2>
            {tracks.map(([side, name, time]) =>
              <div className="ens-row" key={side}>
                <span className="ens-muted">{side}</span>{name}<span className="ens-muted">{time}</span>
              </div>
            )}
          </section>
        </article>
      </main>
    </Theme>
  )
}

const css = `
.ens-edition {
  --ens-ed-paper:#a9f3ce; --ens-ed-ink:#0c1516;
  --ens-ed-dark:rgb(0 8 10 / .46); --ens-ed-glint:rgb(240 255 255 / .34);
  background:var(--ens-bg); min-height:100vh
}
.ens-edition .ens-ed-grid {
  display:grid; grid-template-columns:minmax(0,var(--ens-golden-track,1.618034fr)) minmax(0,1fr);
  margin:auto; max-width:var(--ens-page); padding:var(--ens-section); gap:var(--ens-section)
}
.ens-edition .ens-ed-studio {
  display:flex; flex-direction:column; align-items:center; justify-content:center;
  padding-block:var(--ens-pad); border-radius:var(--ens-card); box-shadow:var(--ens-inset);
  background:linear-gradient(135deg,color-mix(in srgb,var(--ens-ed-paper) 22%,var(--ens-raised)),var(--ens-surface) 75%)
}
.ens-edition .ens-ed-studio .ens-btn { min-width:10em }
.ens-edition .ens-ed-scene { width:100%; aspect-ratio:1.5; perspective:1300px; display:grid; place-items:center }
.ens-edition .ens-ed-object {
  width:45%; aspect-ratio:1; position:relative; transform-style:preserve-3d;
  transform:rotateX(13deg) rotateY(9deg) rotateZ(-6deg) translateX(-28%);
  transition:transform var(--ens-stage) var(--ens-glide)
}
.ens-edition [data-out=true] .ens-ed-object { transform:rotateX(13deg) rotateY(9deg) rotateZ(-6deg) translateX(-45%) }
.ens-edition .ens-ed-sleeve {
  position:absolute; inset:0; width:100%; color:var(--ens-ed-ink); transform:translateZ(4px);
  box-shadow:1px 2px 0 #588372,2px 4px 0 #2b5548,6px 8px 10px var(--ens-ed-dark),10px 18px 25px var(--ens-ed-dark)
}
.ens-edition .ens-ed-object::after {
  content:""; position:absolute; inset:0; transform:translateZ(5px);
  background:linear-gradient(95deg,var(--ens-ed-glint),transparent 1%,var(--ens-groove) 1.4%,transparent 2.5%),
    linear-gradient(130deg,var(--ens-ed-glint),transparent 24% 68%,var(--ens-line))
}
.ens-edition .ens-ed-record {
  --ens-ed-wax:var(--ens-ed-ink); --ens-ed-label:var(--ens-ed-paper);
  position:absolute; inset:2%; display:grid; place-items:center; border-radius:50%;
  transform:translateX(58%); transition:transform var(--ens-stage) var(--ens-glide);
  background:
    radial-gradient(circle closest-side,transparent 39%,var(--ens-ed-dark) 40%,transparent 41% 55%,var(--ens-ed-dark) 56%,transparent 57% 72%,var(--ens-ed-dark) 73%,transparent 74% 86%,var(--ens-ed-dark) 87%,transparent 88% 97%,var(--ens-ed-wax) 98%),
    repeating-radial-gradient(circle,transparent 0 1px,var(--ens-ed-dark) 1.3px 2px),
    repeating-conic-gradient(from 4deg,transparent 0deg 25deg,var(--ens-ed-glint) 42deg,transparent 54deg 90deg),
    repeating-conic-gradient(from 70deg,transparent 0deg 32deg,var(--ens-ed-glint) 54deg,transparent 82deg 180deg),
    var(--ens-ed-wax);
  box-shadow:inset 0 0 0 1px var(--ens-ed-glint),0 2px 0 var(--ens-ed-ink),5px 14px 20px var(--ens-ed-dark)
}
.ens-edition [data-vinyl=Mint] .ens-ed-record { --ens-ed-wax:var(--ens-ed-paper); --ens-ed-label:var(--ens-ed-ink) }
.ens-edition [data-out=true] .ens-ed-record { transform:translateX(102%) }
.ens-edition .ens-ed-record svg {
  width:34%; color:var(--ens-ed-wax); background:var(--ens-ed-label); border-radius:50%;
  box-shadow:0 0 0 2px var(--ens-ed-dark),0 0 0 3px var(--ens-ed-glint)
}
.ens-edition article { align-self:center; gap:var(--ens-pad) }
.ens-edition .ens-ed-meta { color:var(--ens-ok); font-size:var(--ens-small); font-weight:600 }
.ens-edition :is(h1,h2) { margin:0; font-weight:600 }
.ens-edition h1 { font-size:var(--ens-display); letter-spacing:-.045em; line-height:1.1; margin-block:var(--ens-gap) }
.ens-edition header .ens-row { font-size:var(--ens-heading); letter-spacing:-.025em; justify-content:space-between }
.ens-edition [aria-pressed] { padding-inline:var(--ens-gap); flex:auto }
.ens-edition [aria-pressed=true] { box-shadow:inset 0 0 0 2px var(--ens-ok) }
.ens-edition i { width:var(--ens-icon); height:var(--ens-icon); border-radius:50%; background:var(--ens-ed-ink); box-shadow:var(--ens-inset) }
.ens-edition .ens-btn:last-child i { background:var(--ens-ed-paper) }
.ens-edition [role=status] { text-align:center }
.ens-edition section { font-size:var(--ens-small); border-top:var(--ens-stroke) solid var(--ens-line); padding-top:var(--ens-pad) }
.ens-edition h2 { font-size:var(--ens-font-size) }
.ens-edition section span { font-variant-numeric:tabular-nums; min-width:2em }
.ens-edition section span:last-child { margin-left:auto }
@media(max-width:960px) {
  .ens-edition .ens-ed-grid { gap:var(--ens-pad); padding:var(--ens-pad) }
  .ens-edition h1 { font-size:var(--ens-title) }
}
@media(max-width:760px) {
  .ens-edition .ens-ed-grid { grid-template-columns:minmax(0,1fr) }
  .ens-edition .ens-ed-scene { max-width:var(--ens-dialog) }
}
@media(prefers-reduced-motion:reduce) {
  .ens-edition :is(.ens-ed-object,.ens-ed-record) { transition-property:opacity }
}
`
