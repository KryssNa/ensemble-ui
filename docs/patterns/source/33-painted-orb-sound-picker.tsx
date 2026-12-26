/** Adapted from Cue · MIT. See THIRD_PARTY.md. */
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react"

export type WheelItem = {
  name: string
  /** Small text after the name (a category, a year). */
  meta?: string
  /** Orb colours: deep, base, light, accent (hex). */
  colors: [string, string, string, string]

  play?: () => void
}
export type WheelColors = { card: string; page: string; ink: string; muted: string; border: string; button: string; buttonIcon: string }
export type WheelLabels = { list: string; play: string; hint: string }

export type SoundWheelProps = {
  items?: WheelItem[]
  /** Controlled selected index; leave out and the wheel keeps its own. */
  index?: number
  defaultIndex?: number
  /** Card look (true): white fill, hairline, blurred edges. false = transparent, for a section of your page. */
  card?: boolean
  width?: number
  height?: number
  /** Orb diameter, px (330); never more than 56% of the card width. */
  orbSize?: number
  /** Name size of the selected item, px (28). */
  nameSize?: number
  colors?: Partial<WheelColors>
  labels?: Partial<WheelLabels>
  /** Play a sound on change and on the play button (true). */
  sound?: boolean
  /** Volume of the built-in note, 0..1 (0.6). */
  volume?: number
  edgeBlur?: boolean
  /** Demo tour while nobody touches it. Default: on when `backdrop` is on. */
  autoplay?: boolean
  /** ms without a touch before the tour comes back (6000; 0 = never). */
  autoplayIdle?: number
  /** Demo backdrop page (true). false = just the card. */
  backdrop?: boolean
  fontFamily?: string
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
  onChange?: (index: number, item: WheelItem) => void
  onPlay?: (index: number, item: WheelItem) => void
}

export const DEFAULT_ITEMS: WheelItem[] = [
  { name: "Soft pop", meta: "Tap", colors: ["#7a1f0c", "#ff6a3d", "#ffd8c4", "#ffb347"] },
  { name: "Swish", meta: "Move", colors: ["#0d1f7a", "#3b6dff", "#d6e3ff", "#7fd0ff"] },
  { name: "Tiny tick", meta: "Tick", colors: ["#3a3a38", "#9a9a96", "#f1f1ee", "#c9c3b8"] },
  { name: "Dial tick", meta: "Tick", colors: ["#2a1470", "#7a5cff", "#e6ddff", "#ff9ad5"] },
  { name: "Copied", meta: "Success", colors: ["#0b4a2a", "#1fb763", "#d4f7e2", "#b8f04a"] },
  { name: "Sparkle", meta: "Success", colors: ["#7a4b00", "#f2b400", "#fff3c4", "#ff7a3d"] },
  { name: "Droplet", meta: "Drop", colors: ["#063a5a", "#1aa7e0", "#d4f3ff", "#5ef0d8"] },
  { name: "Water touch", meta: "Drop", colors: ["#0b2a6a", "#4a8dff", "#dcecff", "#9b7bff"] },
  { name: "Radio select", meta: "Select", colors: ["#6a0a3c", "#ff4fa0", "#ffdcee", "#ffb36b"] },
  { name: "Glass note", meta: "Note", colors: ["#063f3a", "#20b5a6", "#d8f7f2", "#7ab8ff"] },
  { name: "Marimba", meta: "Note", colors: ["#5a2a06", "#e9822a", "#ffe6cc", "#ff4f6a"] },
  { name: "Soft landing", meta: "Welcome", colors: ["#2e1466", "#9a6bff", "#eee5ff", "#ff8fc4"] },
]
const COLORS: WheelColors = { card: "#ffffff", page: "#f3f3f1", ink: "#141414", muted: "#9b9b97", border: "#efefed", button: "#3a3a3a", buttonIcon: "#ffffff" }
const LABELS: WheelLabels = { list: "Sounds", play: "Play sound", hint: "Click anywhere for sound" }
const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches
const hex = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255)

const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`
const FS = `#version 300 es
precision highp float;
uniform vec2 res;uniform float t;uniform float mixk;uniform float pop;uniform vec3 P0[4];uniform vec3 P1[4];out vec4 O;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,s=.5;for(int i=0;i<4;i++){v+=s*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+vec2(1.7,9.2);s*=.5;}return v;}
void main(){
  vec2 fc=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  float R=res.x*.5*(.94+pop*.06);vec2 q=(fc-res*.5)/R;float d=length(q);
  if(d>1.02){O=vec4(0.);return;}
  float an=.42;float ca=cos(an),sa=sin(an);vec2 r=vec2(ca*q.x-sa*q.y,sa*q.x+ca*q.y);
  vec2 w=vec2(fbm(r*1.1+vec2(t*.05,0.)),fbm(r*1.1+vec2(5.2,t*.04)))-.5;vec2 u=r+w*.18;
  float big=fbm(u*vec2(.8,1.3)+vec2(-t*.05,.3));
  float streak=fbm(vec2(u.x*.5-t*.2,u.y*3.4));
  float fine=fbm(vec2(u.x*.9-t*.3,u.y*6.)+3.1);
  vec3 D=mix(P0[0],P1[0],mixk),B=mix(P0[1],P1[1],mixk),L=mix(P0[2],P1[2],mixk),A=mix(P0[3],P1[3],mixk);
  vec3 col=mix(A,B,smoothstep(.32,.62,big-r.y*.22));
  col=mix(col,D,smoothstep(.45,.78,streak)*.55);
  col=mix(col,L,smoothstep(.55,.8,fine)*.45);
  col=mix(col,A,smoothstep(.55,.85,fbm(vec2(u.x*.4-t*.12,u.y*2.6)+7.))*.3);
  float dd=min(d,1.);float z=sqrt(max(0.,1.-dd*dd));
  float dif=clamp(dot(vec3(q,z),normalize(vec3(-.45,-.55,.7))),0.,1.);
  col*=.55+.6*dif;col*=mix(.7,1.,pow(z,.5));
  col+=pop*.18*(1.-d);
  float al=1.-smoothstep(1.-2./R,1.,d);
  O=vec4(col*al,al);
}`

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.swl) { line-height: normal; color: CanvasText; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.swl) :where(*), :where(.swl) :where(*)::before, :where(.swl) :where(*)::after { box-sizing: revert; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.swl) :where(ol, ul, menu) { list-style: revert; }
:where(.swl) :where(h1, h2, h3, h4, h5, h6) { font-size: revert; font-weight: revert; }
:where(.swl) :where(a) { color: revert; text-decoration: revert; }
:where(.swl) :where(b, strong) { font-weight: revert; }
:where(.swl) :where(small, sub, sup) { font-size: revert; }
:where(.swl) :where(code, kbd, samp, pre) { font-family: revert; font-size: revert; font-feature-settings: revert; font-variation-settings: revert; }
:where(.swl) :where(img, svg, video, canvas, audio, iframe, embed, object) { display: revert; vertical-align: revert; }
:where(.swl) :where(img, video) { max-width: revert; height: revert; }
:where(.swl) :where(button, input, select, optgroup, textarea) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; }
:where(.swl) :where(button, input[type="button"], input[type="reset"], input[type="submit"]) { appearance: revert; }
:where(.swl) :where(textarea) { resize: revert; }
:where(.swl) :where(table) { text-indent: revert; border-color: revert; border-collapse: revert; }
:where(.swl) :where(summary) { display: revert; }
:where(.swl) ::placeholder { color: revert; opacity: revert; }
.swl { font-family: var(--swl-font); -webkit-font-smoothing: antialiased; }
.swl.swl-bd { width: 100%; display: flex; align-items: center; justify-content: center; padding: 48px 16px; box-sizing: border-box; background: var(--swl-page); }
.swl-card { position: relative; width: min(var(--swl-w), 100%); height: var(--swl-h); display: flex; align-items: center; user-select: none; -webkit-user-select: none; box-sizing: border-box; overflow: hidden; }
.swl-card.swl-filled { background: var(--swl-card); border: 1px solid var(--swl-border); border-radius: 44px; }
.swl-stage { position: relative; flex: 0 0 52%; height: 100%; cursor: pointer; }
.swl-orb { position: absolute; left: 50%; top: 50%; display: block; width: min(var(--swl-orb), 100%); aspect-ratio: 1; height: auto; transform: translate(-50%, -50%); transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1); }
.swl-orb.swl-ping { transform: translate(-50%, -50%) scale(1.05); transition-duration: .12s; }
.swl-meta { position: absolute; left: 50%; transform: translateX(-50%); bottom: 26px; margin: 0; font-size: 14px; color: var(--swl-muted); white-space: nowrap; }
.swl-hint { position: absolute; left: 26%; transform: translateX(-50%); bottom: 10px; font-size: 14px; color: var(--swl-muted); white-space: nowrap; transition: opacity 300ms cubic-bezier(0.22, 1, 0.36, 1); z-index: 6; }
.swl-wheel { position: relative; flex: 1; height: 100%; overflow: hidden; cursor: grab; outline: none; touch-action: none; -webkit-mask-image: linear-gradient(transparent, #000 22%, #000 78%, transparent); mask-image: linear-gradient(transparent, #000 22%, #000 78%, transparent); }
.swl-wheel:active { cursor: grabbing; }
.swl-wheel:focus-visible .swl-it.swl-sel .swl-t { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 6px; }
.swl-it { position: absolute; left: 40px; top: 50%; display: flex; align-items: baseline; gap: 14px; white-space: nowrap; transform-origin: 0 50%; will-change: transform, opacity; margin: 0; padding: 0; list-style: none; }
.swl-n { font-size: 14px; color: var(--swl-muted); font-variant-numeric: tabular-nums; width: 18px; }
.swl-t { font-size: var(--swl-name); font-weight: 400; letter-spacing: -0.02em; color: var(--swl-muted); transition: color 300ms cubic-bezier(0.22, 1, 0.36, 1); }
.swl-it.swl-sel .swl-t { color: var(--swl-ink); }
.swl-y { font-size: 14px; color: var(--swl-muted); }
.swl-play { appearance: none; -webkit-appearance: none; border: 0; margin: 0 2px 0 6px; padding: 0; align-self: center; flex: none; width: 40px; height: 40px; border-radius: 50%; background: var(--swl-btn); cursor: pointer; display: grid; place-items: center; transition: opacity 300ms cubic-bezier(0.22, 1, 0.36, 1), transform 200ms cubic-bezier(0.22, 1, 0.36, 1); }
.swl-play:hover { transform: scale(1.06); }
.swl-play:focus-visible { outline: 2px solid var(--swl-ink); outline-offset: 3px; }
.swl-play svg { display: block; }
.swl-edge { position: absolute; inset: 0; border-radius: 44px; pointer-events: none; z-index: 5; }
.swl-e1 { backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); -webkit-mask-image: radial-gradient(closest-side, transparent 86%, #000 100%); mask-image: radial-gradient(closest-side, transparent 86%, #000 100%); }
.swl-e2 { backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); -webkit-mask-image: radial-gradient(closest-side, transparent 93%, #000 104%); mask-image: radial-gradient(closest-side, transparent 93%, #000 104%); }
.swl-e3 { box-shadow: inset 0 0 40px 18px var(--swl-card); }
`

export function SoundWheel({
  items = DEFAULT_ITEMS,
  index: indexProp,
  defaultIndex = 0,
  card = true,
  width = 1040,
  height = 600,
  orbSize = 330,
  nameSize = 28,
  colors,
  labels,
  sound = true,
  volume = 0.6,
  edgeBlur = true,
  autoplay,
  autoplayIdle = 6000,
  backdrop = true,
  fontFamily = "Inter, system-ui, sans-serif",
  loadFont = true,
  className,
  style,
  onChange,
  onPlay,
}: SoundWheelProps) {
  const C = { ...COLORS, ...colors }
  const L = { ...LABELS, ...labels }
  const count = Math.max(1, items.length)
  const [own, setOwn] = useState(Math.min(defaultIndex, count - 1))
  const sel = Math.min(Math.max(0, indexProp ?? own), count - 1)
  const tour = autoplay ?? false
  const [unlocked, setUnlocked] = useState(false)

  const live = useRef({ items, sel, sound, volume, unlocked, onPlay })
  live.current = { items, sel, sound, volume, unlocked, onPlay }
  const orbRef = useRef<HTMLCanvasElement>(null)
  const orbApi = useRef<{ to: (c: string[]) => void; ping: () => void } | null>(null)
  const rows = useRef<(HTMLLIElement | null)[]>([])
  const pos = useRef(sel)

  // the painted orb
  useEffect(() => {
    const cv = orbRef.current; if (!cv) return
    const gl = cv.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: true })
    if (!gl) return
    const sh = (ty: number, src: string) => { const o = gl.createShader(ty)!; gl.shaderSource(o, src); gl.compileShader(o); return o }
    const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return
    gl.useProgram(pr)
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const al = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0)
    const U = (k: string) => gl.getUniformLocation(pr, k)
    const uRes = U("res"), uT = U("t"), uK = U("mixk"), uPop = U("pop"), uP0 = U("P0"), uP1 = U("P1")
    const reduced = reducedMotion()
    let from: number[] = [], to: number[] = [], k = 1, pop = 0, t = 0, last = performance.now(), raf = 0, seen = true
    const flat = (c: string[]) => c.flatMap(hex)
    const io = typeof IntersectionObserver === "function" ? new IntersectionObserver((e) => { seen = e[0]?.isIntersecting ?? true }) : null
    io?.observe(cv)
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      if (!seen || document.hidden || !to.length) return
      if (!reduced) t += dt
      k = Math.min(1, k + dt * 1.6); pop *= Math.pow(0.02, dt)
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.max(1, Math.round(cv.clientWidth * dpr)), H = Math.max(1, Math.round(cv.clientHeight * dpr))
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H) }
      gl.uniform2f(uRes, W, H); gl.uniform1f(uT, t); gl.uniform1f(uK, k * k * (3 - 2 * k)); gl.uniform1f(uPop, pop)
      gl.uniform3fv(uP0, new Float32Array(from)); gl.uniform3fv(uP1, new Float32Array(to)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    raf = requestAnimationFrame(loop)
    orbApi.current = {
      to(c) { const next = flat(c); from = to.length ? to : next; to = next; k = to === from ? 1 : 0 },
      ping() { pop = 1 },
    }
    orbApi.current.to(live.current.items[live.current.sel]?.colors || DEFAULT_ITEMS[0].colors)
    return () => { cancelAnimationFrame(raf); io?.disconnect(); orbApi.current = null }
  }, [])

  // the arc: every row is placed on a big circle each frame, easing toward the selected one
  useEffect(() => {
    const reduced = reducedMotion()
    let raf = 0
    const R = 640
    const loop = () => {
      raf = requestAnimationFrame(loop)
      const target = live.current.sel
      pos.current = reduced ? target : pos.current + (target - pos.current) * 0.16
      rows.current.forEach((el, i) => {
        if (!el) return
        const d = i - pos.current, a = Math.abs(d), th = Math.max(-1.3, Math.min(1.3, d * 0.2))
        const x = R * (1 - Math.cos(th)), y = R * Math.sin(th)
        el.style.transform = `translate(${x.toFixed(1)}px, calc(${y.toFixed(1)}px - 50%)) rotate(${(-th * 57.3 * 0.55).toFixed(2)}deg) scale(${(1 - Math.min(a, 3) * 0.08).toFixed(3)})`
        el.style.opacity = Math.max(0, 1 - a * 0.26).toFixed(3)
        el.style.filter = a > 1.7 ? `blur(${((a - 1.7) * 0.9).toFixed(2)}px)` : "none"
      })
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const [ping, setPing] = useState(false)
  const ring = useCallback((i: number) => {
    const L2 = live.current, it = L2.items[i]; if (!it) return
    setPing(true); setTimeout(() => setPing(false), 160)
    orbApi.current?.ping()
    L2.onPlay?.(i, it)
    if (L2.sound && L2.unlocked) { if (it.play) it.play();  }
  }, [])
  const select = useCallback((i: number, play: boolean) => {
    const k = Math.max(0, Math.min(live.current.items.length - 1, i))
    if (k !== live.current.sel) {
      if (indexProp === undefined) setOwn(k)
      onChange?.(k, live.current.items[k])
      live.current.sel = k
    }
    if (play) ring(k)
  }, [indexProp, onChange, ring])

  useEffect(() => { orbApi.current?.to(items[sel]?.colors || DEFAULT_ITEMS[0].colors) }, [sel, items])

  // input
  const touched = useRef(0)
  const touch = () => { touched.current = Date.now(); if (!live.current.unlocked) { live.current.unlocked = true; setUnlocked(true) } }
  const acc = useRef(0)
  const drag = useRef<{ y: number; start: number; moved: boolean } | null>(null)
  const moved = useRef(false)
  const wheelEl = useRef<HTMLUListElement>(null)
  useEffect(() => {
    const el = wheelEl.current; if (!el) return
    const onWheel = (e: WheelEvent) => { e.preventDefault(); touch(); acc.current += e.deltaY; if (Math.abs(acc.current) > 60) { select(live.current.sel + Math.sign(acc.current), true); acc.current = 0 } }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [select]) // eslint-disable-line react-hooks/exhaustive-deps

  // demo tour
  useEffect(() => {
    if (!tour || indexProp !== undefined || reducedMotion()) return
    let stop = false
    const idle = () => touched.current === 0 || (autoplayIdle > 0 && Date.now() - touched.current >= autoplayIdle)
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
    ;(async () => {
      await wait(1200)
      while (!stop) {
        if (idle()) select((live.current.sel + 1) % live.current.items.length, true)
        await wait(1500)
      }
    })()
    return () => { stop = true }
  }, [tour, autoplayIdle, indexProp, select])

  const vars = {
    "--swl-font": fontFamily, "--swl-w": `${width}px`, "--swl-h": `${height}px`, "--swl-orb": `${orbSize}px`, "--swl-name": `${nameSize}px`,
    "--swl-card": C.card, "--swl-page": C.page, "--swl-ink": C.ink, "--swl-muted": C.muted, "--swl-border": C.border, "--swl-btn": C.button,
  } as React.CSSProperties
  const cur = items[sel]

  return (
    <div className={["swl", backdrop && "swl-bd", className].filter(Boolean).join(" ")} style={{ ...vars, ...style }}
      onPointerDownCapture={touch} onKeyDownCapture={touch}>
      <style>{CSS}</style>
      <div className={["swl-card", card && "swl-filled"].filter(Boolean).join(" ")}>
        <div className="swl-stage" onClick={() => ring(sel)} role="button" tabIndex={-1} aria-label={`${L.play}: ${cur?.name ?? ""}`}>
          <canvas ref={orbRef} className={["swl-orb", ping && "swl-ping"].filter(Boolean).join(" ")} aria-hidden="true" />
          {!!cur?.meta && <p className="swl-meta">{cur.meta}</p>}
        </div>
        <ul ref={wheelEl} className="swl-wheel" role="listbox" aria-label={L.list} tabIndex={0} aria-activedescendant={`swl-opt-${sel}`}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); select(sel + 1, true) }
            else if (e.key === "ArrowUp") { e.preventDefault(); select(sel - 1, true) }
            else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ring(sel) }
          }}
          onPointerDown={(e) => { drag.current = { y: e.clientY, start: sel, moved: false }; moved.current = false; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId) }}
          onPointerMove={(e) => {
            const d = drag.current; if (!d) return
            const k = Math.round((d.y - e.clientY) / 64); if (k) { d.moved = true; moved.current = true }
            if (d.start + k !== live.current.sel) select(d.start + k, true)
          }}
          onPointerUp={() => { drag.current = null; setTimeout(() => { moved.current = false }, 0) }}
          onPointerCancel={() => { drag.current = null }}>
          {items.map((it, i) => (
            <li key={it.name + i} id={`swl-opt-${i}`} ref={(el) => { rows.current[i] = el }} role="option" aria-selected={i === sel}
              className={["swl-it", i === sel && "swl-sel"].filter(Boolean).join(" ")}
              onClick={() => { if (!moved.current) select(i, true) }}>
              <span className="swl-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="swl-t">{it.name}</span>
              {i === sel && (
                <button type="button" className="swl-play" aria-label={`${L.play}: ${it.name}`} tabIndex={-1}
                  onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); ring(i) }}>
                  <svg width="10" height="11" viewBox="0 0 10 11" aria-hidden="true"><path d="M1.5 1.2v8.6L9 5.5z" fill={C.buttonIcon} /></svg>
                </button>
              )}
              {!!it.meta && <span className="swl-y">{it.meta}</span>}
            </li>
          ))}
        </ul>
        {card && edgeBlur && <><div className="swl-edge swl-e1" /><div className="swl-edge swl-e2" /><div className="swl-edge swl-e3" /></>}
        {sound && !unlocked && <div className="swl-hint">{L.hint}</div>}
      </div>
    </div>
  )
}

function useLocalAudio() {
  const [files, setFiles] = useState<{name:string,src:string}[]>([])
  const input=useRef<HTMLInputElement>(null)
  const [error,setError] = useState('')
  useEffect(() => () => files.forEach(file => URL.revokeObjectURL(file.src)), [files])
  const picker = <label style={{position:'fixed',bottom:12,left:'50%',transform:'translateX(-50%)',display:'grid',placeContent:'center',background:'#17202a',color:'white',borderRadius:32,padding:'0 20px',minHeight:44,zIndex:100,maxWidth:'90%',whiteSpace:'nowrap',cursor:'pointer',font:'500 14px system-ui'}}>
    {error || (files.length ? 'Change audio' : 'Choose local audio')}
    <input ref={input} style={{position:'absolute',inset:0,opacity:0,width:'100%',cursor:'pointer'}} type="file" accept="audio/*" multiple onChange={e=>{
      const selected = Array.from(e.currentTarget.files || []).filter(f=>f.type.startsWith('audio/')).slice(0,12)
      e.currentTarget.value=''
      if(!selected.length) {setError('Choose an audio file');return}
      setError(''); setFiles(selected.map(file=>({name:file.name,src:URL.createObjectURL(file)})))
    }}/>
  </label>
  return {picker,files,setError,input}
}

export default function SoundPreview(){
  const {picker,files,setError,input}=useLocalAudio()
  const player=useRef<HTMLAudioElement>(null)
  const items=useMemo(()=>files.length?files.map((f,i)=>({...DEFAULT_ITEMS[i],name:f.name.slice(0,24),meta:"Local file",play:()=>{
    const a=player.current
    if(!a)return
    a.src=f.src
    a.play().catch(e=>{if(e.name!=='AbortError')setError("Can't play · choose another")})
  }})):DEFAULT_ITEMS,[files])
  return <div onClickCapture={e=>{if(!files.length&&(e.target as Element).closest(".swl-play,.swl-stage"))input.current?.click()}} onKeyDownCapture={e=>{if(!files.length&&(e.key==="Enter"||e.key===" ")&&(e.target as Element).closest(".swl-wheel"))input.current?.click()}}><SoundWheel key={files[0]?.src} items={items} autoplay={false} labels={{hint:files.length?'Select a sound':'Choose audio below to listen'}}/><audio key={files[0]?.src} ref={player} />{picker}</div>
}
