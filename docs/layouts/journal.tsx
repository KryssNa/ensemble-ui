'use client'

import * as React from 'react'
import { Button, Dialog, Theme } from 'ensemble-ui/react'
import 'ensemble-ui/style.css'

const stories = [
  {
    title: 'First light', time: '05:42',
    lead: 'From the far side of the lake, we watch the sun climb over the ridge.',
    first: 'The boatman lets us off on a strip of gravel just wide enough for the three of us. He takes the oars out of their locks and lays them across his knees.',
    last: 'The first thing the light touches is the tip of an oar. Then a boot, a sleeve, the silver band on his finger. By the time I remember to look up, the whole ridge is shining.',
  },
  {
    title: 'Still water', time: '16:18',
    lead: 'A painter returns to the same stretch of shore every afternoon.',
    first: 'There are two mountains on Leela’s page. The one above the waterline has been finished for weeks. She is still working on the one below.',
    last: 'Today the wind drops early. She puts down a single stroke of green before a string of ducks swims across the peak. She closes her paint box and we walk home together.',
  },
  {
    title: 'Night ferry', time: '20:36',
    lead: 'After the last crossing, a little light stays on at the end of the pier.',
    first: 'We count the lights in the village on the way back. Each bend of the shore takes a few away until there is only the lamp at the landing.',
    last: 'My father used to leave it on for the fishermen. These days the fish come in by road. When I take the keys out of my pocket I can still hear him telling me which switch to leave alone.',
  },
]

function Lake({ scene }: { scene: number }) {
  const id = React.useId()
  const night = scene === 2
  const x = scene === 1 ? 309 : 500
  const y = scene === 0 ? 191 : 115
  const paint = (name: string) => 'url(#' + id + name + ')'
  const ink = 'var(--ens-j-ink)'
  const paper = 'var(--ens-j-paper)'
  const mint = 'var(--ens-ok)'
  const glow = 'color-mix(in srgb,' + mint + ' 38%,' + paper + ')'

  return (
    <svg viewBox="0 0 809 500" className="ens-j-art" role="img"
      aria-label={night ? 'Moonlight on a mountain lake' : 'Sunlight on a mountain lake'}>
      <defs>
        <radialGradient id={id + 'sky'} cx={x} cy={y} r="540" gradientUnits="userSpaceOnUse">
          <stop stopColor={night ? mint : paper} />
          <stop offset=".42" stopColor={night ? ink : scene === 1 ? paper : mint} />
          <stop offset="1" stopColor={scene === 1 ? mint : ink} />
        </radialGradient>
        <linearGradient id={id + 'mist'} x2="0" y2="1">
          <stop stopColor={ink} />
          <stop offset="1" stopColor={glow} />
        </linearGradient>
        <linearGradient id={id + 'lake'} x2="0" y2="1">
          <stop stopColor={night ? mint : glow} />
          <stop offset="1" stopColor={ink} />
        </linearGradient>
        <path id={id + 'pine'} d="M0 0l-4-37-18 2 13-13-21 5 20-20-14 5 17-23-10 6 12-22-7 3 12-38 9 34-5-2 13 26-11-5 17 21-14-4 18 18-18-4 14 14-20-4z" />
      </defs>
      <path fill={paint('sky')} d="M0 0H809V500H0z" />
      {night && Array.from({ length: 60 }, (_, i) =>
        <circle key={i} cx={i * 167 % 809} cy={i * i % 232} r={i % 3 ? 1 : 2} fill={paper} />)}
      <g fill={paper}>
        <circle cx={x} cy={y} r="112" opacity=".1" />
        <circle cx={x} cy={y} r="89" opacity=".22" />
        <circle cx={x} cy={y} r="72" />
        <path opacity=".5" d="M57 88l119-4 16-5 44 2 31-11 43 5 16 6 97 7zm326 79 186-9 39-10 19 3 46-8 33 12 103 5v7z" />
      </g>
      <g transform={scene === 1 ? 'translate(809 0) scale(-1 1)' : undefined}>
        <path fill={paint('mist')} opacity=".62" d="M0 270L224 152l58 34 22-9 55 38 21-8 64 46 31-14 24 10 72-32 15 4 68-55 27 7 79-68 49 34v218H0z" />
        <path fill={paint('mist')} d="M0 113l52 23 28-6 21 14 18-5 35 16 46-32 15 4 45-50 19 26 14 2 29 43 19 9 13 24 39 15 61 58 73 42 72 48H0z" />
        <path fill={glow} opacity={night ? .33 : .85} d="M260 77l19 26 14 2 29 43 19 9 13 24 39 15 61 58-69-43-19-3-36-27 14 24-57-59 12 27-31-38 8 45-26-69-27 31 8-20-58 48 27-47 15 4z" />
        <path fill={ink} opacity=".4" d="M260 77l-24 53-72 102 23-50-79 59 23-30-97 35 120-91 46-32 15 4zM265 148l39 64-20-19 29 51-44-44-23 11z" />
        <path fill={paint('mist')} d="M809 123l-61 26-10 21-21 9-18 23-40 8-15 25-26 5-30 33-81 28-105 49h407z" />
        <path fill={ink} opacity=".48" d="M0 164l85 47 59 6 23 17 64 12 88 43 64 14 86 46H0zM809 218l-65 26-44 5-71 43-51 14-78 44h309z" />
        <path fill={glow} opacity=".46" d="M0 308l263-10 165 23 328-23 53 51H0z" />
        <path fill={ink} opacity=".72" d="M0 256l161 22 106 38 95 10 72 23H0zM809 261l-77 30-31 3-31 20-83 13-40 22h262z" />
      </g>
      <path fill={paint('lake')} d="M0 348H809V500H0z" />
      <g fill={paper} opacity=".8">
        {Array.from({ length: 32 }, (_, i) =>
          <ellipse key={i} cx={x + (i * 37 % 51) - 25} cy={350 + i * 4} rx={10 + i * 19 % 66} ry={i % 3 ? 1 : 2} />)}
      </g>
      <g fill={ink}>
        <path d="M0 274Q92 312 154 348L319 368 0 378zM809 311L707 353 597 365 809 368zM0 399L128 413 205 444 319 460 416 500H0zM809 408L740 430 697 462 600 475 560 500H809z" />
        {Array.from({ length: 54 }, (_, i) => {
          const right = i > 30
          const distance = right ? (i - 31) * 8 : i * 10
          const scale = (330 - distance) * (10 + (i * 73 % 29)) / 5000
          return <use key={i} href={'#' + id + 'pine'}
            transform={'translate(' + (right ? 809 - distance : distance) + ' ' + (445 + distance / 5) + ') scale(' + scale + ')'} />
        })}
        <path d="M434 391h68l-12 6h-46zm35-1v-23l15 20h-14zM376 141q10-3 16 4 5-10 18-10-11 4-17 16-8-8-17-10zm46-22q7-1 12 3 5-7 13-7-9 5-12 12z" />
      </g>
    </svg>
  )
}

export default function Journal({ theme = 'dark' }: { theme?: 'dark' | 'light' } = {}) {
  const [index, setIndex] = React.useState(0)
  const story = stories[index]!
  return (
    <Theme className="ens-journal" theme={theme}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <main className="ens-j-page">
        <header className="ens-row">
          <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true">
            <path d="M1 31 14 8l5 9 4-6 14 20H1Zm7-4h13L14 16Zm18 0h4l-7-10-2 4Z" fill="var(--ens-ok)" fillRule="evenodd" />
          </svg>
          <strong>Field journal</strong>
          <span className="ens-muted">Issue 01</span>
        </header>
        <article data-golden="narrow" key={index}>
          <div className="ens-j-copy">
            <span>Lake Phewa · {story.time}</span>
            <h1 aria-live="polite">{story.title}</h1>
            <p>{story.lead}</p>
            <Dialog title={story.title} trigger={<>Read story <span aria-hidden="true">→</span></>}>
              <p>{story.first}</p>
              <p>{story.last}</p>
            </Dialog>
          </div>
          <Lake scene={index} />
        </article>
        <div role="group" aria-label="Choose a story" className="ens-j-choices">
          {stories.map((item, i) =>
            <Button key={item.time} kind="quiet" aria-pressed={index === i} onClick={() => setIndex(i)}>
              <span>0{i + 1}</span>{item.title}
            </Button>)}
        </div>
      </main>
    </Theme>
  )
}

const css = `
.ens-journal { --ens-j-ink:var(--ens-bg); --ens-j-paper:var(--ens-fg); background:var(--ens-bg); min-height:100vh }
.ens-journal[data-theme="light"] { --ens-j-ink:var(--ens-fg); --ens-j-paper:var(--ens-bg) }
.ens-j-page { max-width:var(--ens-page); margin:auto; padding:var(--ens-pad) var(--ens-section); overflow-wrap:anywhere }
.ens-j-page header strong { letter-spacing:-.03em; font-size:var(--ens-heading) }
.ens-j-page header span { margin-left:auto }
.ens-j-page article { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,var(--ens-golden-track,1.618034fr)); align-items:center; margin-block:var(--ens-section); gap:var(--ens-section); animation:ens-fade var(--ens-move) var(--ens-ease) }
.ens-j-art { width:100%; border-radius:var(--ens-card); aspect-ratio:809/500 }
.ens-j-copy { display:grid; gap:var(--ens-pad) }
.ens-j-copy>span { color:var(--ens-ok); font-size:var(--ens-small); font-weight:600; font-variant-numeric:tabular-nums }
.ens-j-copy h1 { font-size:var(--ens-display); font-weight:600; line-height:1.05; letter-spacing:-.055em; margin:0 }
.ens-j-copy p { margin:0; color:var(--ens-muted); max-width:34ch; line-height:1.65 }
.ens-j-copy .ens-btn[aria-haspopup] { background:var(--ens-ok); color:var(--ens-bg); font-weight:600; font-size:var(--ens-font-size) }
.ens-j-copy .ens-btn[aria-haspopup]:hover { opacity:var(--ens-hover) }
.ens-j-choices { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:var(--ens-pad) }
.ens-j-choices .ens-btn[aria-pressed] { justify-content:start; text-align:left; padding:var(--ens-gap) 0; border-top:var(--ens-stroke) solid var(--ens-edge); border-radius:0; color:var(--ens-muted); font-size:var(--ens-font-size) }
.ens-j-choices .ens-btn span { font-size:var(--ens-small); font-variant-numeric:tabular-nums }
.ens-j-choices .ens-btn[aria-pressed=true] { color:var(--ens-fg); border-color:var(--ens-ok); font-weight:600 }
.ens-j-choices .ens-btn[aria-pressed=true] span,.ens-j-choices .ens-btn[aria-pressed]:hover { color:var(--ens-ok) }
@media(max-width:960px) {
  .ens-j-page { padding:var(--ens-pad) }
  .ens-j-page article { gap:var(--ens-pad) }
}
@media(max-width:760px) {
  .ens-j-page article { grid-template-columns:minmax(0,1fr); margin-block:var(--ens-pad) }
  .ens-j-art { grid-row:1 }
  .ens-j-copy { gap:var(--ens-gap) }
  .ens-j-copy h1 { font-size:var(--ens-title) }
}
@media(max-width:500px) {
  .ens-j-choices { grid-template-columns:1fr; gap:0 }
  .ens-j-page header strong { font-size:var(--ens-font-size) }
}
@media(prefers-reduced-motion:no-preference) {
  .ens-j-choices .ens-btn[aria-pressed]:active { transform:scale(.98) }
}
@media(forced-colors:active) {
  .ens-j-choices .ens-btn[aria-pressed=true] { text-decoration:underline }
}
`
