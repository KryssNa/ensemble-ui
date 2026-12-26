/** Adapted from Cue · MIT. See THIRD_PARTY.md. */
"use client";
import { art } from './art'
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"


export type Crop = { zoom?: number; x?: number; y?: number }
export type Article = {
  id: string

  title: string[]
  by: string
  date: string

  kind?: string[]
  minutes: number

  image: string

  imageColor?: string
  imageCrop?: Crop
  imageAlt?: string

  detail?: Crop & { image?: string }

  intro: string

  lead: string
  body: string[]

  quote?: string[]
  after?: string[]
}
const TEXT = {
  wordsBy: "Words by", by: "by", subscribe: "Subscribe", subscribed: "Subscribed", subscribeFailed: "Did not work, try again", left: (n: number) => `${n} min left`, finished: "Finished",
  next: "Next reading", release: "Let go to open", copied: "Saved for this session", like: "Like", share: "Save article", read: (t: string) => `Read ${t}`, region: "Magazine reader. Arrow keys scroll",
}
const COLORS = {
  light: { page: "#f3f3f1", paper: "#ffffff", ink: "#0b0b0c", muted: "#6b6b70", line: "#d9d9dc", soft: "#ececee" },
  dark: { page: "#1a1a1c", paper: "#0c0c0d", ink: "#f5f5f6", muted: "#9a9aa1", line: "#2b2b2f", soft: "#26262a" },
}
export type EditorialReaderProps = {
  articles?: Article[]

  defaultIndex?: number

  text?: Partial<typeof TEXT>
  theme?: "light" | "dark"
  colors?: { light?: Partial<typeof COLORS.light>; dark?: Partial<typeof COLORS.dark> }

  width?: number
  height?: number

  fill?: boolean

  radius?: number

  topInset?: number

  parallax?: number

  pullToOpen?: number
  defaultSubscribed?: boolean
  showSubscribe?: boolean

  titleFont?: string
  titleSqueeze?: number
  fontFamily?: string

  loadFont?: boolean
  autoplay?: boolean
  autoplayIdle?: number

  backdrop?: boolean
  className?: string
  style?: React.CSSProperties

  shareUrl?: (article: Article) => string
  onSubscribe?: (subscribed: boolean) => void | Promise<unknown>
  onLike?: (article: Article, liked: boolean) => void

  onShare?: (article: Article) => void | boolean
  onArticleChange?: (article: Article, index: number) => void

  onFinish?: (article: Article, index: number) => void
}

const ARTICLES: Article[] = [
{"id": "field-0", "title": ["Early", "Light"], "by": "Field Desk", "date": "12 May", "kind": ["Field notes", "Short read"], "minutes": 1, "image": art(7,"landscape"), "imageColor": "#17252a", "imageAlt": "Landscape study", "detail": {"zoom": 1.7, "x": 0.5, "y": 0.5}, "intro": "Six mornings on the same ridge, waiting for the sun to cross the river.", "lead": "The only way to see the first light here is to leave home in the dark.", "body": ["The path begins behind the last house. A short climb brings us to a ledge with room for two chairs and a flask.", "For most of the hour the valley is still. Then the far bank lights up, one bend at a time."], "quote": ["The river", "turns to", "silver"], "after": ["We fold the chairs and take the long path home."]},
{"id": "field-1", "title": ["Low", "Water"], "by": "Field Desk", "date": "11 May", "kind": ["Field notes", "Short read"], "minutes": 1, "image": art(10,"landscape"), "imageColor": "#17252a", "imageAlt": "Landscape study", "detail": {"zoom": 1.7, "x": 0.5, "y": 0.5}, "intro": "A month without rain draws a second map along the shore.", "lead": "The old road is visible again.", "body": ["A line of stones curves from the reeds to the middle of the reservoir. It ends at a pair of steps.", "A neighbour remembers walking here before the dam was built. He points out the lower orchard and the school."], "quote": ["A road", "under", "water"], "after": ["We turn back at the steps."]},
{"id": "field-2", "title": ["High", "Pass"], "by": "Field Desk", "date": "10 May", "kind": ["Field notes", "Short read"], "minutes": 1, "image": art(13,"landscape"), "imageColor": "#17252a", "imageAlt": "Landscape study", "detail": {"zoom": 1.7, "x": 0.5, "y": 0.5}, "intro": "Our route follows a row of wooden posts across a narrow saddle.", "lead": "From the village the pass looks like a shallow notch.", "body": ["Up close the trail switches from grass to gravel. A line of clouds hides the way down.", "We wait by the last marker and share an apple. The wind shifts and the next valley comes into view."], "quote": ["A window", "in the", "clouds"], "after": ["Below us, a bus winds up the road."]}
]
const CSS = `
:where(.edr) *,:where(.edr) *::before,:where(.edr) *::after{box-sizing:border-box;border:0 solid;margin:0;padding:0}
:where(.edr) button{font:inherit;letter-spacing:inherit;color:inherit;background:none;border-radius:0;text-align:inherit;appearance:none;cursor:pointer}
:where(.edr) :is(svg,img){display:block;max-width:none}:where(.edr) :is(h2,p){font:inherit}
.edr{color:var(--ink);font:400 17px/1.5 var(--ff);letter-spacing:-.011em;text-align:left;-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent}
.edr.edr-demo{position:relative;width:100%;height:100dvh;min-height:420px;background:var(--page);overflow:hidden}
.edr.edr-fill{width:100%;height:100%}
.edr .edr-st{position:relative;overflow:hidden;background:var(--paper);touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;outline:0;isolation:isolate}
.edr.edr-demo .edr-st{position:absolute;left:50%;top:50%}
.edr .edr-st:active{cursor:grabbing}.edr .edr-st:focus-visible{box-shadow:inset 0 0 0 2px var(--ink)}
.edr .edr-pg{position:absolute;left:0;top:0;width:100%;will-change:transform}
.edr button:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.edr .edr-cv{position:relative;overflow:hidden}
.edr .edr-ti{margin-left:20px;font-family:var(--tf);font-weight:400;line-height:.86;font-variation-settings:"opsz" 30;letter-spacing:-.045em;white-space:nowrap;text-transform:uppercase}.edr .edr-ti span{display:block;width:max-content;transform-origin:0 50%}
.edr .edr-mt{margin:36px 20px 0;display:grid;grid-template-columns:minmax(0,150fr) minmax(0,180fr);gap:20px}
.edr .edr-a{font-size:17px;line-height:21px;letter-spacing:-.018em}.edr .edr-a p,.edr .edr-end p{overflow-wrap:anywhere}.edr .edr-b{font-size:14px;line-height:18px;letter-spacing:-.004em}
.edr .edr-sub{margin-top:16px;height:36px;padding:0 17px;border-radius:99px;background:var(--ink);color:var(--paper);font-size:14px;line-height:20px;font-weight:500;letter-spacing:-.01em;display:inline-grid;place-items:center;white-space:nowrap;transition: background 300ms cubic-bezier(0.22, 1, 0.36, 1), color 300ms cubic-bezier(0.22, 1, 0.36, 1), transform 200ms cubic-bezier(0.22, 1, 0.36, 1)}
.edr .edr-sub:active,.edr .edr-ro:active{transform:scale(0.95)}.edr .edr-sub>span{grid-area:1/1;transition: opacity 200ms cubic-bezier(0.22, 1, 0.36, 1);opacity:0}.edr .edr-sub>.edr-now{opacity:1}.edr .edr-sub.edr-ok{background:var(--soft);color:var(--ink)}
.edr .edr-er{margin-top:8px;font-size:14px;line-height:18px;color:var(--muted)}
.edr .edr-sp{width:16px;height:16px;animation:edr-sp .8s steps(8) infinite}@keyframes edr-sp{to{transform:rotate(360deg)}}
.edr .edr-ph{position:relative;margin-top:25px;width:100%;border-radius:22px;overflow:hidden;display:block}.edr button.edr-ph:focus-visible{outline-offset:-6px}
.edr .edr-im{position:absolute;object-fit:cover;pointer-events:none;will-change:transform}
.edr .edr-bd{padding:30px 20px 0}.edr .edr-bd>p{margin-bottom:20px}.edr .edr-bd>.edr-ld{font-size:23px;line-height:30px;letter-spacing:-.022em;margin-bottom:26px}
.edr .edr-qt{font-family:var(--tf);font-size:50px;line-height:.92;font-variation-settings:"opsz" 24;letter-spacing:-.04em;text-transform:uppercase;transform-origin:0 0;width:max-content;white-space:nowrap;margin:40px 0 38px}
.edr .edr-fg{position:relative;height:292px;margin:14px -20px 0;border-radius:22px;overflow:hidden}
.edr .edr-end{position:relative;padding:30px 72px 46px 0;font-size:25px;line-height:30px;letter-spacing:-.026em}
.edr .edr-act{position:absolute;right:0;bottom:46px;display:grid;gap:10px}.edr .edr-ro{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), background 200ms cubic-bezier(0.22, 1, 0.36, 1), color 200ms cubic-bezier(0.22, 1, 0.36, 1);box-shadow:inset 0 0 0 1px var(--ink)}.edr .edr-ro.edr-on{background:var(--ink);color:var(--paper)}.edr .edr-ro svg{width:20px;height:20px}
.edr .edr-lk.edr-on svg{animation:edr-pop .45s cubic-bezier(.34,1.56,.64,1)}@keyframes edr-pop{0%{transform:scale(.6)}60%{transform:scale(1.2)}}
.edr .edr-sy{position:absolute;right:56px;bottom:57px;padding-left:8px;background:var(--paper);font-size:14px;line-height:22px;letter-spacing:0;opacity:0;transition: opacity 200ms cubic-bezier(0.22, 1, 0.36, 1);white-space:nowrap;color:var(--muted);pointer-events:none}.edr .edr-sy.edr-on{opacity:1}
.edr .edr-nx{border-top:1px solid var(--line);width:100%;height:64px;display:flex;align-items:flex-end;justify-content:space-between;padding:0 20px;font-size:14px;line-height:20px;color:var(--muted);letter-spacing:-.006em}.edr .edr-nx svg{width:16px;height:16px;margin-bottom:2px;transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1)}.edr .edr-nx.edr-go svg{transform:rotate(180deg)}
.edr .edr-hd{position:absolute;left:0;top:0;width:100%;padding:0 20px 13px;display:flex;align-items:flex-end;justify-content:space-between;gap:16px;background:var(--paper);font-size:14px;line-height:20px;letter-spacing:-.01em;transform:translateY(-102%);transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1);z-index:5}.edr .edr-hd.edr-on{transform:none}.edr .edr-hd b{font-weight:500;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.edr .edr-hd span{color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap}.edr .edr-hd i{position:absolute;left:0;bottom:0;height:2px;width:100%;background:var(--ink);transform-origin:0 0;transform:scaleX(0)}
@media(prefers-reduced-motion:reduce){.edr *{animation:none!important;transition:none!important}}`

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect
const calm = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion:reduce)").matches
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms))
const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n))
const out4 = (k: number) => 1 - Math.pow(1 - k, 4)
const inOut = (k: number) => (k < 0.5 ? 8 * k ** 4 : 1 - Math.pow(-2 * k + 2, 4) / 2)
const ICONS = {
  like: "M7 10.5V20H4a.6.6 0 0 1-.6-.6v-8.300a.6.6 0 0 1 .6-.6zM7 10.500l4-7.300c1.400 0 2.500 1.100 2.500 2.500V9h5.300a1.800 1.800 0 0 1 1.800 2.100l-1.200 7.400a1.800 1.800 0 0 1-1.800 1.500H7",
  share: "M6 3H18V21L12 17L6 21Z",
  tick: "M5 12.500l4.700 4.700L19 7.500", up: "M12 19V5M6 11l6-6 6 6",
}
const Icon = ({ name }: { name: keyof typeof ICONS }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]} /></svg>
const Spinner = () => <svg className="edr-sp" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <path key={i} d="M12 3v4.500" opacity={(i + 1) / 8} transform={`rotate(${i * 45} 12 12)`} />)}</svg>


function Picture({ src, color, crop, w, h, room, alt = "" }: { src: string; color?: string; crop?: Crop; w: number; h: number; room: number; alt?: string }) {
  const [ratio, setRatio] = useState(1.25), ref = useRef<HTMLImageElement>(null)
  const size = () => { const i = ref.current; if (i?.naturalWidth) setRatio(i.naturalHeight / i.naturalWidth) }
  useIso(size, [src])
  const { zoom = 1, x = 0.5, y = 0.5 } = crop ?? {}, full = h + room
  const pw = Math.max(w, full / ratio) * Math.max(1, zoom), ph = pw * ratio
  return <img ref={ref} className="edr-im" src={src} alt={alt} draggable={false} onLoad={size} style={{ width: pw, height: ph, left: clamp(w / 2 - x * pw, w - pw, 0), top: clamp(full / 2 - y * ph, full - ph, 0), background: color }} />
}

export default function EditorialReader({
  articles = ARTICLES, defaultIndex = 0, text, theme = "light", colors, width = 390, height = 844, fill = false, radius = 44, topInset = 54, parallax = 100, pullToOpen = 72,
  defaultSubscribed = false, showSubscribe = true, titleFont, titleSqueeze = 0.66, fontFamily, loadFont = false, autoplay, autoplayIdle = 6000, backdrop = true, className = "", style,
  shareUrl, onSubscribe, onLike, onShare, onArticleChange, onFinish,
}: EditorialReaderProps) {
  const T = { ...TEXT, ...text }, C = { ...COLORS[theme], ...colors?.[theme] }, tour = autoplay ?? false, count = articles.length
  const [index, setIndex] = useState(() => clamp(defaultIndex, 0, Math.max(0, count - 1)))
  const [size, setSize] = useState({ w: width, h: height, k: 1, full: fill })
  const [photoH, setPhotoH] = useState(560)
  const [sub, setSub] = useState<"no" | "busy" | "yes" | "failed">(defaultSubscribed ? "yes" : "no")
  const [liked, setLiked] = useState<Record<string, boolean>>({})
  const [copied, setCopied] = useState(false)
  const root = useRef<HTMLDivElement>(null), st = useRef<HTMLDivElement>(null), pg = useRef<HTMLDivElement>(null), hd = useRef<HTMLDivElement>(null), nx = useRef<HTMLButtonElement>(null)
  const at = Math.min(index, Math.max(0, count - 1)), now = articles[at], nextAt = count > 1 ? (at + 1) % count : -1, after = articles[nextAt]
  const room = Math.max(0, parallax), W = size.w, H = size.h
  // the scroll lives outside React: position, limits, the photos that drift
  const S = useRef({ y: 0, v: 0, max: 0, next: 0, raf: 0, lock: false, run: 0, touched: 0, moved: false, byTour: false, ended: false, dead: false, drift: [] as { top: number; h: number; from: number; room: number; el: HTMLElement; next: boolean }[] }).current
  const live = useRef({ T, now, at, onArticleChange, onFinish, count, H, sub, liked, showSubscribe, pullToOpen, topInset }); live.current = { T, now, at, onArticleChange, onFinish, count, H, sub, liked, showSubscribe, pullToOpen, topInset }


  const paint = useCallback(() => {
    if (!pg.current || !hd.current) return
    const { T, now, H, pullToOpen } = live.current, y = S.y
    pg.current.style.transform = `translate3d(0,${-y}px,0)`
    const r = S.max > 0 ? clamp(y / S.max, 0, 1) : 1, [, minutes, bar] = Array.from(hd.current.children) as HTMLElement[]
    hd.current.classList.toggle("edr-on", y > 250 && y < S.max + 30 && !S.lock)
    const label = r > 0.985 ? T.finished : T.left(Math.max(1, Math.ceil(now.minutes * (1 - r)))); if (minutes.textContent !== label) minutes.textContent = label
    bar.style.transform = `scaleX(${r})`
    const o = S.next > S.max ? clamp((y - S.max) / (S.next - S.max), 0, 1) : 0, nc = pg.current.querySelector<HTMLElement>("[data-next]")
    if (nc) { (nc.querySelector(".edr-mt") as HTMLElement).style.opacity = String(Math.max(0, o * 1.8 - 0.8)); (nc.querySelector(".edr-ph") as HTMLElement).style.transform = `translateY(${(1 - o) * 150}px)` }
    // parallax: by where the frame is on the screen, so a cover looks the same before and after it takes over
    for (const f of S.drift) { const t = f.top + (f.next ? (1 - o) * 150 : 0) - y; if (t < H + 20 && t > -f.h - 20) f.el.style.transform = `translate3d(0,${(-f.room * (1 - clamp((f.from - t) / (f.from + f.h), 0, 1))).toFixed(2)}px,0)` }
    const go = y > S.max + pullToOpen
    if (nx.current && !S.lock && nx.current.classList.contains("edr-go") !== go) { nx.current.classList.toggle("edr-go", go); nx.current.firstElementChild!.textContent = go ? T.release : T.next }
    if (r > 0.985 && !S.ended) { S.ended = true; if (!S.byTour && y > 0) live.current.onFinish?.(now, live.current.at) }
  }, [S])

  const measure = useCallback(() => {
    const p = pg.current; if (!p || !st.current) return
    p.querySelectorAll<HTMLElement>(".edr-ti,.edr-qt").forEach(t => {
      const lines = t.matches(".edr-qt") ? [t] : (Array.from(t.children) as HTMLElement[]), w = Math.max(...lines.map(e => e.offsetWidth), 1), k = Math.min(titleSqueeze + (t.matches(".edr-qt") ? 0 : 0.08), (W - 40) / w)
      lines.forEach(e => { e.style.transform = `scaleX(${k})` })
    })
    const cover = p.querySelector<HTMLElement>("[data-now]"), ph = cover?.querySelector<HTMLElement>(".edr-ph"); if (!cover || !ph) return
    setPhotoH(Math.round(Math.max(340, H - ph.offsetTop) + 160))
    const nc = p.querySelector<HTMLElement>("[data-next]"), from = ph.offsetTop
    cover.inert = false; if (nc) nc.inert = true
    S.next = nc ? nc.offsetTop - 40 : 0
    S.max = Math.max(0, nc ? nc.offsetTop - H + 112 : p.offsetHeight - H)
    S.drift = Array.from(p.querySelectorAll<HTMLElement>(".edr-ph,.edr-fg")).map(e => {
      let top = 0, x: HTMLElement | null = e; while (x && x !== p) { top += x.offsetTop; x = x.offsetParent as HTMLElement | null }
      const g = e.matches(".edr-fg"); return { top, h: e.offsetHeight, el: e.querySelector("img") as HTMLElement, next: !!e.closest("[data-next]"), from: g ? H : from, room: g ? room * 0.72 : room }
    })
    if (S.y > S.max && !S.lock && S.y - S.max < 1) S.y = S.max
    paint()
  }, [S, W, H, room, titleSqueeze, paint])
  useIso(measure)
  useEffect(() => { let on = true; const f = document.fonts; f?.ready.then(() => on && measure()); const l = () => on && measure(); f?.addEventListener?.("loadingdone", l); return () => { on = false; f?.removeEventListener?.("loadingdone", l) } }, [measure])
  // size: fixed, or the parent's; on the demo page scaled to fit, and full screen on a real phone
  useIso(() => {
    const el = root.current; if (!el) return
    const fit = () => {
      const b = { w: el.clientWidth, h: el.clientHeight }; let n = { w: width, h: height, k: 1, full: false }
      if (fill || (backdrop && b.w <= 500)) n = { w: b.w || width, h: b.h || height, k: 1, full: true }
      else if (backdrop) n.k = Math.min(1, (b.h - 48) / height)
      setSize(p => (p.w === n.w && p.h === n.h && p.k === n.k && p.full === n.full ? p : n))
    }
    fit(); const ro = new ResizeObserver(fit); ro.observe(el); return () => ro.disconnect()
  }, [fill, backdrop, width, height])
  useEffect(() => { S.dead = false; return () => { S.dead = true; S.run++; cancelAnimationFrame(S.raf) } }, [S])
  useEffect(() => { articles.forEach(a => { new Image().src = a.image }) }, [articles])

  const to = useCallback((t: number, ms: number, ease = out4) => {
    cancelAnimationFrame(S.raf); const f = S.y; if (calm()) ms = 1
    return new Promise<void>(done => { let s = 0; const step = (n: number) => { if (S.dead) return; s ||= n; const k = clamp((n - s) / ms, 0, 1); S.y = f + (t - f) * ease(k); paint(); if (k < 1) S.raf = requestAnimationFrame(step); else done() }; S.raf = requestAnimationFrame(step) })
  }, [S, paint])
  const next = useCallback(async () => {
    if (S.lock) return
    if (live.current.count < 2) return to(S.max, 420)
    S.lock = true; const tourRun = S.byTour
    await to(S.next, 900); if (S.dead) return
    const i = (live.current.at + 1) % live.current.count
    S.y = 0; S.v = 0; S.lock = false; S.ended = false
    flushSync(() => { setIndex(i); setCopied(false) })
    if (!tourRun) live.current.onArticleChange?.(articles[i], i)
  }, [S, to, articles])
  const fling = () => { cancelAnimationFrame(S.raf); let l = 0; const step = (n: number) => { if (S.dead) return; const d = l ? Math.min(40, n - l) : 16; l = n; S.y += S.v * d; S.v *= Math.pow(0.9965, d); if (S.y < 0 || S.y > S.max) { to(S.y < 0 ? 0 : S.max, 420); return } paint(); if (Math.abs(S.v) > 0.02) S.raf = requestAnimationFrame(step) }; S.raf = requestAnimationFrame(step) }
  const touch = () => { S.touched = Date.now(); S.run++; S.byTour = false }

  // drag (finger or mouse), wheel
  const drag = useRef<{ id: number; from: number; base: number; last: number; t: number } | null>(null)
  const down = (e: React.PointerEvent) => { touch(); if (S.lock || drag.current || e.button > 0) return; cancelAnimationFrame(S.raf); drag.current = { id: e.pointerId, from: e.clientY, base: S.y, last: e.clientY, t: e.timeStamp }; S.v = 0; S.moved = false }
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current; if (!d || e.pointerId !== d.id || !st.current) return
      const k = st.current.getBoundingClientRect().height / live.current.H || 1, dy = (d.from - e.clientY) / k
      if (Math.abs(dy) > 5) S.moved = true; if (!S.moved) return
      const t = d.base + dy; S.y = t < 0 ? t * 0.3 : t > S.max ? S.max + (t - S.max) * 0.55 : t
      const dt = e.timeStamp - d.t; if (dt > 0) { S.v = 0.7 * ((d.last - e.clientY) / k / dt) + 0.3 * S.v; d.last = e.clientY; d.t = e.timeStamp } paint()
    }
    const up = (e: PointerEvent) => {
      const d = drag.current; if (!d || e.pointerId !== d.id) return
      drag.current = null; S.touched = Date.now(); if (!S.moved) return
      if (S.y > S.max + live.current.pullToOpen && e.type === "pointerup") { next(); return }
      if (S.y < 0 || S.y > S.max) { to(S.y < 0 ? 0 : S.max, 460); return }
      if (e.timeStamp - d.t > 80) S.v = 0; fling()
    }
    let back = 0
    const wheel = (e: WheelEvent) => {
      if (e.ctrlKey || (S.y <= 0 && e.deltaY < 0)) return   // pinch zoom, and the page behind when already at the top
      e.preventDefault(); touch(); if (S.lock) return
      cancelAnimationFrame(S.raf); const d = e.deltaMode ? e.deltaY * 20 : e.deltaY, over = S.y >= S.max - 1 && d > 0
      S.y = over ? S.y + d * 0.3 : clamp(S.y + d, 0, Math.max(S.max, S.y)); paint()
      if (S.y > S.max + live.current.pullToOpen + 28) { next(); return }
      clearTimeout(back); back = window.setTimeout(() => { if (!S.lock && !S.dead && S.y > S.max) to(S.max, 420) }, 140)
    }
    const el = st.current
    addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up); el?.addEventListener("wheel", wheel, { passive: false })
    return () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); el?.removeEventListener("wheel", wheel); clearTimeout(back) }
  }, [next, to, paint]) // eslint-disable-line react-hooks/exhaustive-deps
  const keys = (e: React.KeyboardEvent) => {
    touch(); const k = ({ ArrowDown: 120, ArrowUp: -120, PageDown: H * 0.7, PageUp: -H * 0.7, Home: -1e6, End: 1e6 } as Record<string, number>)[e.key]
    if (!k || S.lock) return; e.preventDefault(); if (k > 0 && k < 1e6 && S.y >= S.max - 1) { next(); return } to(clamp(S.y + k, 0, S.max), 320)
  }
  // Tab moved the focus to something off the screen: bring it in
  const focus = (e: React.FocusEvent) => {
    if (st.current) st.current.scrollTop = 0
    if (e.target === st.current || !(e.target as HTMLElement).matches(":focus-visible") || S.lock) return
    const b = st.current!.getBoundingClientRect(), r = e.target.getBoundingClientRect(), k = b.height / H || 1, top = (r.top - b.top) / k, bottom = (r.bottom - b.top) / k
    if (top < 100 || bottom > H - 20) to(clamp(S.y + (top < 100 ? top - 120 : Math.min(top - 120, bottom - H + 60)), 0, S.max), 320)
  }

  const subscribe = async (mine = true) => {
    const s = live.current.sub; if (s === "busy") return
    const on = s !== "yes"; setSub("busy")
    try { await Promise.all([mine ? onSubscribe?.(on) : undefined, wait(on ? 900 : 350)]); if (!S.dead) setSub(on ? "yes" : "no") } catch { if (!S.dead) setSub(on ? "failed" : "yes") }
  }
  const like = (mine = true) => { const { now, liked } = live.current, on = !liked[now.id]; setLiked({ ...liked, [now.id]: on }); if (mine) onLike?.(now, on) }
  const readingList = useRef(new Set<string>())
  const copyTimer = useRef(0)
  const share = async (mine = true) => {
    const a = live.current.now
    if (mine && onShare?.(a) === true) return
    readingList.current.add(a.id)
    if (S.dead) return; setCopied(true); clearTimeout(copyTimer.current); copyTimer.current = window.setTimeout(() => !S.dead && setCopied(false), 1700)
  }

  const acts = useRef({ subscribe, like, share, next, to }); acts.current = { subscribe, like, share, next, to }
  useEffect(() => {
    if (!tour || calm()) return
    let dead = false, did = false
    const idle = () => { const b = root.current?.getBoundingClientRect(); return !document.hidden && !!b && b.bottom > 0 && b.top < innerHeight && (!S.touched || Date.now() - S.touched > autoplayIdle) }
    ;(async () => {
      while (!dead) {
        await wait(400); if (dead || !idle() || S.lock) continue
        const run = ++S.run; S.byTour = true
        const go = async (f: () => unknown) => { if (!dead && run === S.run) await f() }, A = () => acts.current, L = () => live.current
        await go(() => (S.y > 4 ? A().to(0, 900, inOut) : undefined))
        await go(() => { if (did && L().at === 0) { did = false; setSub(s => (s === "yes" ? "no" : s)); setLiked({}) } })
        await go(() => wait(1500)); await go(() => { if (L().showSubscribe && L().sub === "no") { did = true; return A().subscribe(false) } }); await go(() => wait(700))
        await go(() => A().to(Math.min(404, S.max), 1300, inOut)); await go(() => wait(900))
        await go(() => A().to(Math.min(980, S.max), 2300, inOut)); await go(() => wait(1000))
        await go(() => A().to(S.max, 2600, inOut)); await go(() => wait(500))
        await go(() => { if (!L().liked[L().now.id]) { did = true; A().like(false) } }); await go(() => wait(700)); await go(() => { A().share(false) }); await go(() => wait(900))
        if (L().count > 1) { await go(() => A().to(S.max + L().pullToOpen + 16, 900, inOut)); await go(() => wait(450)); await go(() => A().next()) } else await go(() => wait(1200))
      }
    })()
    return () => { dead = true; S.run++ }
  }, [tour, autoplayIdle]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!now) return null
  const click = (f: () => void) => () => { if (!S.moved && !S.lock) f() }
  const cover = (a: Article, isNext: boolean) => (
    <section key={a.id} className="edr-cv" {...(isNext ? { "data-next": "", "aria-hidden": true } : { "data-now": "" })} style={{ paddingTop: isNext ? topInset - 40 : topInset, height: isNext ? H + 200 : undefined }}>
      <h2 className="edr-ti" aria-label={a.title.join(" ")} style={{ fontSize: clamp((W / 390) * 100, 72, 132) }}>{a.title.map((l, i) => <span key={i} aria-hidden="true">{l}</span>)}</h2>
      <div className="edr-mt"><div className="edr-a"><p>{T.wordsBy}</p><p>{a.by}</p><p>{a.date}</p>{a.kind?.map(k => <p key={k}>{k}</p>)}
        {showSubscribe && <button type="button" className={`edr-sub${sub === "yes" ? " edr-ok" : ""}`} aria-busy={sub === "busy" || undefined} aria-label={sub === "yes" ? T.subscribed : T.subscribe} aria-pressed={sub === "yes"} onClick={click(() => subscribe())}>
          <span className={sub === "no" || sub === "failed" ? "edr-now" : ""}>{T.subscribe}</span><span className={sub === "busy" ? "edr-now" : ""}><Spinner /></span><span className={sub === "yes" ? "edr-now" : ""}>{T.subscribed}</span></button>}
        {showSubscribe && sub === "failed" && <p className="edr-er" role="alert">{T.subscribeFailed}</p>}</div>
        <p className="edr-b">{a.intro}</p></div>
      <button type="button" className="edr-ph" aria-label={T.read(a.title.join(" "))} style={{ height: photoH, background: a.imageColor ?? C.soft }} onClick={click(() => { const p = pg.current?.querySelector<HTMLElement>("[data-now] .edr-ph"); if (p) to(S.y < p.offsetTop - 60 ? Math.min(S.max, p.offsetTop - topInset + 14) : 0, 900, inOut) })}>
        <Picture src={a.image} alt={a.imageAlt} color={a.imageColor} crop={a.imageCrop} w={W} h={photoH} room={room} /></button>
    </section>)
  const vars = { "--page": C.page, "--paper": C.paper, "--ink": C.ink, "--muted": C.muted, "--line": C.line, "--soft": C.soft, "--ff": fontFamily ?? 'Inter,system-ui,-apple-system,"Segoe UI",sans-serif', "--tf": titleFont ?? '"Bodoni Moda",Didot,"Bodoni 72",serif' }
  return (
    <div ref={root} className={`edr${backdrop ? " edr-demo" : ""}${fill && !backdrop ? " edr-fill" : ""} ${className}`} style={{ ...vars, ...style } as React.CSSProperties}>
      <style>{CSS}</style>
      <div ref={st} className="edr-st" tabIndex={0} role="region" aria-label={T.region} onPointerDown={down} onKeyDown={keys} onFocus={focus}
        style={{ width: size.full ? "100%" : W, height: size.full ? (fill || backdrop ? "100%" : H) : H, borderRadius: size.full ? 0 : radius, transform: backdrop ? `translate(-50%,-50%) scale(${size.k})` : undefined }}>
        <div ref={pg} className="edr-pg" onClick={e => { if (e.target === pg.current && !S.moved) next() }}>{}
          {cover(now, false)}
          <div key={"b-" + now.id} className="edr-bd">
            <p className="edr-ld">{now.lead}</p>{now.body.map((p, i) => <p key={i}>{p}</p>)}
            {!!now.quote?.length && <div className="edr-qt">{now.quote.map((q, i) => <div key={i}>{q}</div>)}</div>}
            {now.after?.map((p, i) => <p key={i}>{p}</p>)}
            {now.detail && <div className="edr-fg" style={{ background: now.imageColor ?? C.soft }}><Picture src={now.detail.image ?? now.image} color={now.imageColor} crop={now.detail} w={W} h={292} room={room * 0.72} /></div>}
            <div className="edr-end"><p>{now.title.join(" ")}</p><p>{T.by} {now.by}</p><p>{now.date}</p>{now.kind?.map(k => <p key={k}>{k}</p>)}
              <div className={`edr-sy${copied ? " edr-on" : ""}`} role="status">{copied ? T.copied : ""}</div>
              <div className="edr-act"><button type="button" className={`edr-ro edr-lk${liked[now.id] ? " edr-on" : ""}`} aria-label={T.like} aria-pressed={!!liked[now.id]} onClick={click(() => like())}><Icon name="like" /></button>
                <button type="button" className="edr-ro edr-on" aria-label={T.share} onClick={click(() => { share() })}><Icon name={copied || readingList.current.has(live.current.now.id) ? "tick" : "share"} /></button></div></div>
          </div>
          {after && <button key={"n-" + now.id} ref={nx} type="button" className="edr-nx" aria-label={`${T.next}: ${after.title.join(" ")}`} onClick={click(() => { next() })}><span>{T.next}</span><Icon name="up" /></button>}
          {after && cover(after, true)}
        </div>
        <div ref={hd} className="edr-hd" aria-hidden="true" style={{ height: topInset + 38 }}><b>{now.title.join(" ")}</b><span /><i /></div>
      </div>
    </div>
  )
}
