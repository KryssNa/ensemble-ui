/** Adapted from Cue · MIT. See THIRD_PARTY.md. */
"use client";
import { art } from './art'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

// ---------------------------------------------------------------- types
export type LightboxImage = {
  src: string;          // the picture
  alt?: string;
  title?: string;       // shown under the open picture
  source?: string;      // small label next to the title, a short credit
  href?: string;        // where the source label and "Open original" go (default: src)
  width?: number;       // natural size, if known (stops the card jumping while it loads)
  height?: number;
};
export type LightboxLabels = {
  share: string; bookmark: string; saved: string; copied: string;
  image: string; copyLink: string; openOriginal: string;
  zoom: string; download: string; shareButton: string; close: string;
  prev: string; next: string; of: string; open: string;
  hint: string;         // small line under the card
};
export type LightboxColors = {
  page: string;      // backdrop only
  tooltip: string;   // tooltip background
  tooltipText: string;
  badge: string;     // the count badge on the card
  focus: string;     // keyboard focus ring
};
export type ImageLightboxProps = {
  images?: LightboxImage[];
  index?: number;                    // which image the card shows (0)
  theme?: "dark" | "light";          // the hover pill ("dark")
  viewerTheme?: "light" | "dark";    // the open view ("light")
  width?: number;                    // card width, px (300)
  radius?: number;                   // card corner, px (16)
  zoomSteps?: number[];              // the zoom menu, percent ([50, 75, 100, 150, 200]); 100 = fits the screen
  showActions?: boolean;             // the Share / Bookmark pill on hover (true)
  showCount?: boolean;               // the count badge on the card when there are several images (true)
  showHint?: boolean;                // the small "Hover or click the image" line under the card (true)
  bookmarked?: boolean[];            // which images start saved
  nativeShare?: boolean;             // use the device's share sheet where there is one, else copy the link (false)
  labels?: Partial<LightboxLabels>;
  colors?: Partial<LightboxColors>;
  fontFamily?: string;
  loadFont?: boolean;
  backdrop?: boolean;                // paint the white demo page (true); false = transparent
  autoplay?: boolean;                // the cursor demo (true); set false on your own page
  simulate?: boolean;                // same as autoplay
  onOpen?: (index: number) => void;
  onClose?: () => void;
  onNavigate?: (index: number) => void;
  onZoom?: (percent: number) => void;
  onShare?: (image: LightboxImage, index: number) => void;
  onBookmark?: (image: LightboxImage, index: number, saved: boolean) => void;
  onDownload?: (image: LightboxImage, index: number) => void;
  onCopyLink?: (image: LightboxImage, index: number) => void;
  className?: string;
  style?: CSSProperties;
};

// ---------------------------------------------------------------- defaults (demo content)
const DEMO: LightboxImage[] = [{
  src: art(6, "landscape"),
  alt:"Landscape study",title:"Winter light",
}, {src:art(10,"landscape"),alt:"Landscape study",title:"Low tide"}, {src:art(5,"landscape"),alt:"Landscape study",title:"Horizon"}];

const LABELS: LightboxLabels = {
  share: "Save to collection", bookmark: "Bookmark", saved: "Saved", copied: "Saved",
  image: "Image", copyLink: "Save to collection", openOriginal: "Open original",
  zoom: "Zoom", download: "Zoom to 150%", shareButton: "Save", close: "Close",
  prev: "Previous image", next: "Next image", of: "of", open: "Open image",
  hint: "Hover or click the image",
};
const COLORS: LightboxColors = { page: "#ffffff", tooltip: "#111111", tooltipText: "#ffffff", badge: "rgba(17,17,17,.62)", focus: "#2f5cff" };
const STEPS = [50, 75, 100, 150, 200];
const BAR = 60, SIDE = 76, SIDE_S = 12, FOOT = 60;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- icons (functional only)
const I = {
  share: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V3M7 8l5-5 5 5" /><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" /></svg>,
  mark: (on: boolean) => <svg viewBox="0 0 24 24" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12v18l-6-4.5L6 21z" /></svg>,
  down: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12M7 10l5 5 5-5" /><path d="M5 21h14" /></svg>,
  close: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>,
  chev: <svg className="lbx-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>,
  left: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>,
  right: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>,
  stack: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="14" height="14" rx="2.5" /><path d="M7 3h11a3 3 0 0 1 3 3v11" /></svg>,
  check: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
};

type Phase = "closed" | "opening" | "open" | "closing";
type Menu = null | "zoom" | "image";

// ---------------------------------------------------------------- component
export default function ImageLightbox({
  images = DEMO,
  index = 0,
  theme = "dark",
  viewerTheme = "light",
  width = 300,
  radius = 16,
  zoomSteps = STEPS,
  showActions = true,
  showCount = true,
  showHint = true,
  bookmarked,
  nativeShare = false,
  labels: labelsIn,
  colors: colorsIn,
  fontFamily = "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  loadFont = true,
  backdrop = true,
  autoplay = false,
  simulate = false,
  onOpen, onClose, onNavigate, onZoom, onShare, onBookmark, onDownload, onCopyLink,
  className, style,
}: ImageLightboxProps) {
  const L = { ...LABELS, ...labelsIn };
  const C = { ...COLORS, ...colorsIn };
  const list = images.length ? images : DEMO;
  const home = Math.max(0, Math.min(list.length - 1, index));
  const zMin = Math.min(...zoomSteps), zMax = Math.max(...zoomSteps);

  const [phase, setPhase] = useState<Phase>("closed");
  const [cur, setCur] = useState(home);
  const [zoom, setZoom] = useState(100);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState(false);
  const [menu, setMenu] = useState<Menu>(null);
  const [saved, setSaved] = useState<boolean[]>(() => list.map((_, i) => !!bookmarked?.[i]));
  const [flash, setFlash] = useState<null | "card" | "bar" | "menu">(null);
  const [ratios, setRatios] = useState<Record<number, number>>({});
  const [vp, setVp] = useState({ W: 0, H: 0 });
  // autoplay
  const [demo, setDemo] = useState(false);
  const [hov, setHov] = useState(false);
  const [tip, setTip] = useState<null | "share" | "mark" | "zoom">(null);
  const [cur$, setCursor] = useState<{ x: number; y: number; down: boolean } | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const cardImg = useRef<HTMLImageElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const dragAt = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const flashT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const live = useRef({ phase, zoom, cur });
  live.current = { phase, zoom, cur };

  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  useEffect(() => { setCur(home); }, [home]);

  const reduced = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const ratioOf = (i: number) => ratios[i] || (list[i]?.width && list[i]?.height ? list[i].width! / list[i].height! : 4 / 5);


  // where the open picture sits (fits between the bar and the footer)
  const fit = (() => {
    const { W, H } = vp;
    if (!W) return { left: 0, top: 0, w: 0, h: 0, side: SIDE };
    const side = W < 640 ? SIDE_S : SIDE;
    const aw = Math.max(40, W - side * 2), ah = Math.max(40, H - BAR - FOOT);
    const r = ratioOf(cur);
    const w = Math.min(aw, ah * r), h = w / r;
    return { left: (W - w) / 2, top: BAR + (ah - h) / 2, w, h, side };
  })();
  const clampPan = useCallback((p: { x: number; y: number }, z: number) => {
    const mx = Math.max(0, (fit.w * z / 100 - fit.w) / 2), my = Math.max(0, (fit.h * z / 100 - fit.h) / 2);
    return { x: Math.max(-mx, Math.min(mx, p.x)), y: Math.max(-my, Math.min(my, p.y)) };
  }, [fit.w, fit.h]);

  const doFlash = (k: "card" | "bar" | "menu") => {
    setFlash(k); if (flashT.current) clearTimeout(flashT.current);
    flashT.current = setTimeout(() => setFlash(null), 1600);
  };

  // ------------------------------------------------ actions
  const setZoomTo = useCallback((z: number) => {
    const v = Math.round(Math.max(zMin, Math.min(zMax, z)));
    setZoom(v); setPan((p) => clampPan(p, v)); onZoom?.(v);
  }, [zMin, zMax, clampPan, onZoom]);

  const open = (i = home) => {
    if (live.current.phase !== "closed") return;
    setVp({ W: window.innerWidth, H: window.innerHeight });
    setCur(i); setZoom(100); setPan({ x: 0, y: 0 }); setMenu(null);
    setPhase("opening"); onOpen?.(i);
  };
  const close = () => {
    if (live.current.phase !== "open") return;
    setMenu(null); setZoom(100); setPan({ x: 0, y: 0 });
    setPhase("closing");
  };
  const go = (d: number) => {
    if (list.length < 2) return;
    const n = (live.current.cur + d + list.length) % list.length;
    setCur(n); setZoom(100); setPan({ x: 0, y: 0 }); setMenu(null); onNavigate?.(n);
  };
  const share = async (i: number, where: "card" | "bar") => {
    const img = list[i];
    onShare?.(img, i);
    setSaved(s=>s.map((v,n)=>n===i?true:v));

    doFlash(where);
  };
  const copyLink = async (i: number) => {
    const img = list[i]; onCopyLink?.(img, i);
    setSaved(s=>s.map((v,n)=>n===i?true:v));
    doFlash("menu"); setMenu(null);
  };
  const toggleSave = (i: number) => {
    setSaved((s) => { const n = [...s]; n[i] = !n[i]; onBookmark?.(list[i], i, n[i]); return n; });
  };
  const download = async (i: number) => {
    const img = list[i]; onDownload?.(img, i); setMenu(null);
    setZoomTo(150);

  };

  // ------------------------------------------------ open / close animation (the picture flies out of the card and back)
  useLayoutEffect(() => {
    if (phase !== "opening" && phase !== "closing") return;
    const fly = flyRef.current, veil = veilRef.current, chrome = chromeRef.current;
    if (!fly || !veil || !chrome) { setPhase(phase === "opening" ? "open" : "closed"); return; }
    const from = cardImg.current?.getBoundingClientRect();
    const to = fly.getBoundingClientRect();
    const sameCard = live.current.cur === home && from && from.width > 0;
    const t = reduced() ? 1 : phase === "opening" ? 460 : 380;
    const ease = "cubic-bezier(.2,.8,.2,1)";
    const flip = sameCard && from
      ? `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`
      : "translate(0, 12px) scale(.96)";
    const flyK = sameCard ? [{ transform: flip, borderRadius: `${radius}px` }, { transform: "none", borderRadius: "14px" }]
      : [{ transform: flip, opacity: 0 }, { transform: "none", opacity: 1 }];
    const dir = phase === "opening" ? "normal" : "reverse";
    const a = fly.animate(flyK as Keyframe[], { duration: t, easing: ease, direction: dir as PlaybackDirection, fill: "both" });
    veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: t * 0.8, easing: "ease-out", direction: dir as PlaybackDirection, fill: "both" });
    chrome.animate([{ opacity: 0 }, { opacity: 1 }], { duration: t * 0.6, delay: phase === "opening" ? t * 0.35 : 0, easing: "ease-out", direction: dir as PlaybackDirection, fill: "both" });
    const end = phase;
    a.onfinish = () => {
      if (end === "opening") { setPhase("open"); closeBtn.current?.focus({ preventScroll: true }); }
      else { setPhase("closed"); onClose?.(); cardRef.current?.focus({ preventScroll: true }); }
    };
    return () => { a.onfinish = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // keys, window size, page scroll lock while open
  useEffect(() => {
    if (phase === "closed") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { if (menu) setMenu(null); else close(); }
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "+" || e.key === "=") setZoomTo(live.current.zoom * 1.25);
      else if (e.key === "-") setZoomTo(live.current.zoom / 1.25);
      else if (e.key === "0") { setZoomTo(100); setPan({ x: 0, y: 0 }); }
    };
    const onSize = () => setVp({ W: window.innerWidth, H: window.innerHeight });
    const html = document.documentElement, was = html.style.overflow;
    html.style.overflow = "hidden";
    window.addEventListener("keydown", onKey); window.addEventListener("resize", onSize);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("resize", onSize); html.style.overflow = was; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, menu, setZoomTo]);

  // scroll to zoom (needs a non-passive listener)
  useEffect(() => {
    const el = stageRef.current; if (!el || phase !== "open") return;
    const onWheel = (e: WheelEvent) => { e.preventDefault(); setZoomTo(live.current.zoom * Math.exp(-e.deltaY * 0.0015)); };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [phase, setZoomTo]);

  // drag a zoomed picture
  const onDown = (e: React.PointerEvent) => {
    if (zoom <= 100 || e.button !== 0) return;
    e.preventDefault(); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragAt.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y }; setDrag(true);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = dragAt.current; if (!d) return;
    setPan(clampPan({ x: d.px + e.clientX - d.x, y: d.py + e.clientY - d.y }, zoom));
  };
  const onUp = () => { dragAt.current = null; setDrag(false); };

  // ------------------------------------------------ autoplay
  const play = autoplay || simulate;
  useEffect(() => {
    if (!play) return;
    let stop = false;
    const end = (e: Event) => { if (e.isTrusted) { stop = true; setDemo(false); setCursor(null); setHov(false); setTip(null); } };
    // a library page keeps the mouse over the card while people watch, so only a real click/tap or key stops it
    const arm = setTimeout(() => {
      window.addEventListener("pointerdown", end, { once: true }); window.addEventListener("keydown", end, { once: true });
    }, 600);
    const at = (sel: string) => {
      const el = rootRef.current?.querySelector(sel) || document.querySelector(`.lbx-view ${sel}`);
      const r = el?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
    };
    const move = async (sel: string, ms = 700) => { const p = at(sel); if (!p || stop) return; setCursor({ x: p.x, y: p.y, down: false }); await wait(ms); };
    const press = async () => { if (stop) return; setCursor((c) => c && { ...c, down: true }); await wait(140); setCursor((c) => c && { ...c, down: false }); };
    (async () => {
      setDemo(true); await wait(700);
      while (!stop) {
        setSaved(list.map((_, i) => !!bookmarked?.[i]));
        await move(".lbx-card", 800); if (stop) break; setHov(true); await wait(600);
        await move('[data-ap="share"]', 650); if (stop) break; setTip("share"); await wait(1100); setTip(null);
        await move('[data-ap="mark"]', 450); if (stop) break; setTip("mark"); await press(); toggleSave(home); await wait(1000); setTip(null);
        await move(".lbx-card", 650); if (stop) break; await press(); setHov(false); open(home); await wait(1500);
        await move('[data-ap="zoom"]', 800); if (stop) break; setTip("zoom"); await wait(500); await press(); setTip(null); setMenu("zoom"); await wait(700);
        await move('[data-ap="z150"]', 600); if (stop) break; await press(); setMenu(null); setZoomTo(150); await wait(1600);
        await move('[data-ap="close"]', 900); if (stop) break; await press(); close(); await wait(1200);
        setCursor((c) => c && { ...c, x: c.x + 140, y: c.y + 220 }); await wait(1600);
      }
    })();
    return () => {
      stop = true; clearTimeout(arm);
      ["pointerdown", "keydown"].forEach((t) => window.removeEventListener(t, end));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);

  // ------------------------------------------------ render
  const img = list[home];
  const view = list[cur];
  const isOpen = phase !== "closed";
  const many = list.length > 1;
  const vars = {
    "--lbx-page": backdrop ? C.page : "transparent", "--lbx-w": `${width}px`, "--lbx-r": `${radius}px`,
    "--lbx-tip": C.tooltip, "--lbx-tip-t": C.tooltipText, "--lbx-badge": C.badge, "--lbx-focus": C.focus,
    fontFamily, ...style,
  } as CSSProperties;
  const tipBtn = (k: "share" | "mark", label: string, children: ReactNode, onClick: () => void, pressed?: boolean) => (
    <button type="button" data-ap={k} className={`lbx-ib${tip === k ? " tip-on" : ""}`} data-tip={label} aria-label={label} aria-pressed={pressed}
      onClick={(e) => { e.stopPropagation(); onClick(); }} onKeyDown={(e) => e.stopPropagation()}>{children}</button>
  );

  return (
    <div ref={rootRef} className={`lbx${backdrop ? " lbx-bd" : ""} lbx-p-${theme}${className ? ` ${className}` : ""}`} style={vars}>
      <style>{CSS}</style>
      <div className="lbx-col">
      <div ref={cardRef} className={`lbx-card${hov ? " hov" : ""}`} role="button" tabIndex={0} aria-label={`${L.open}${img.title ? `: ${img.title}` : ""}`}
        onClick={() => open(home)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(home); } }}>
        <img ref={cardImg} className="lbx-cimg" src={ready ? img.src : undefined} alt={img.alt || img.title || ""} draggable={false}
          style={{ aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined, visibility: isOpen && cur === home ? "hidden" : undefined }}
          onLoad={(e) => { const t = e.currentTarget; if (t.naturalWidth) setRatios((r) => ({ ...r, [home]: t.naturalWidth / t.naturalHeight })); }} />
        {showActions && (
          <div className="lbx-acts">
            {tipBtn("share", flash === "card" ? L.copied : L.share, I.share, () => share(home, "card"))}
            {tipBtn("mark", saved[home] ? L.saved : L.bookmark, I.mark(!!saved[home]), () => toggleSave(home), !!saved[home])}
          </div>
        )}
        {showCount && many && <span className="lbx-count">{I.stack}{list.length}</span>}
      </div>
      {showHint && L.hint && <p className="lbx-hint">{L.hint}</p>}
      </div>

      {isOpen && (
        <div className={`lbx-view lbx-v-${viewerTheme} lbx-p-${theme}`} role="dialog" aria-modal="true" aria-label={view.title || L.image} style={vars}
          onClick={(e) => { if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains("lbx-stage")) { if (menu) setMenu(null); else close(); } }}>
          <style>{CSS}</style>
          <div ref={veilRef} className="lbx-veil" />
          <div ref={stageRef} className="lbx-stage">
            <div ref={flyRef} className="lbx-fly" style={{ left: fit.left, top: fit.top, width: fit.w, height: fit.h }}>
              <div className={`lbx-pan${drag ? " drag" : ""}${zoom > 100 ? " can" : ""}`}
                style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom / 100})` }}
                onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
                onDoubleClick={() => { if (zoom > 100) { setZoomTo(100); setPan({ x: 0, y: 0 }); } else setZoomTo(200); }}>
                <img className="lbx-vimg" src={view.src} alt={view.alt || view.title || ""} draggable={false}
                  onLoad={(e) => { const t = e.currentTarget; if (t.naturalWidth) setRatios((r) => ({ ...r, [cur]: t.naturalWidth / t.naturalHeight })); }} />
              </div>
            </div>
          </div>

          <div ref={chromeRef} className="lbx-chrome">
            <div className="lbx-bar">
              <div className="lbx-grp">
                <div className="lbx-mw">
                  <button type="button" className={`lbx-btn${menu === "image" ? " on" : ""}`} aria-haspopup="menu" aria-expanded={menu === "image"}
                    onClick={() => setMenu(menu === "image" ? null : "image")}>{flash === "menu" ? L.copied : L.image}{I.chev}</button>
                  {menu === "image" && (
                    <div className="lbx-menu lbx-menu-l" role="menu">
                      <button type="button" role="menuitem" onClick={() => copyLink(cur)}>{L.copyLink}</button>
                      <button type="button" role="menuitem" onClick={()=>{setZoomTo(100);setMenu(null)}}>Reset zoom</button>
                      <button type="button" role="menuitem" onClick={() => download(cur)}>{L.download}</button>
                    </div>
                  )}
                </div>
              </div>
              <div className="lbx-grp">
                <div className="lbx-mw">
                  <button type="button" data-ap="zoom" className={`lbx-btn lbx-zb${menu === "zoom" ? " on" : ""}${tip === "zoom" ? " tip-on" : ""}`} data-tip={L.zoom}
                    aria-label={`${L.zoom} ${zoom}%`} aria-haspopup="menu" aria-expanded={menu === "zoom"}
                    onClick={() => setMenu(menu === "zoom" ? null : "zoom")}>{zoom}%{I.chev}</button>
                  {menu === "zoom" && (
                    <div className="lbx-menu lbx-menu-r" role="menu">
                      {zoomSteps.map((z) => (
                        <button type="button" role="menuitemradio" aria-checked={zoom === z} key={z} data-ap={`z${z}`} className={zoom === z ? "sel" : ""}
                          onClick={() => { setZoomTo(z); if (z <= 100) setPan({ x: 0, y: 0 }); setMenu(null); }}>{z}%{zoom === z && I.check}</button>
                      ))}
                    </div>
                  )}
                </div>
                <button type="button" className="lbx-btn lbx-ic" data-tip={L.download} aria-label={L.download} onClick={() => download(cur)}>{I.down}</button>
                <button type="button" className="lbx-btn lbx-sh" data-tip={flash === "bar" ? L.copied : undefined} aria-label={L.shareButton} onClick={() => share(cur, "bar")}>
                  {I.share}<span>{flash === "bar" ? L.copied : L.shareButton}</span></button>
                <button type="button" ref={closeBtn} data-ap="close" className="lbx-btn lbx-ic" data-tip={L.close} aria-label={L.close} onClick={close}>{I.close}</button>
              </div>
            </div>

            {many && (<>
              <button type="button" className="lbx-arrow lbx-prev" aria-label={L.prev} onClick={() => go(-1)}>{I.left}</button>
              <button type="button" className="lbx-arrow lbx-next" aria-label={L.next} onClick={() => go(1)}>{I.right}</button>
            </>)}

            <div className="lbx-foot">
              {many && <span>{cur + 1} {L.of} {list.length}</span>}
              {many && (view.title || view.source) && <span className="lbx-dot">·</span>}
              {view.title && <b>{view.title}</b>}
              {view.title && view.source && <span className="lbx-dot">·</span>}

            </div>
          </div>
        </div>
      )}

      {demo && cur$ && (
        <span className={`lbx-cursor${cur$.down ? " down" : ""}`} style={{ transform: `translate(${cur$.x}px, ${cur$.y}px)` }} aria-hidden="true">
          <svg width="20" height="22" viewBox="0 0 22 24"><path d="M2.5 1.8 19 12.6l-7.4 1.3-3.6 6.9z" fill="#111" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
        </span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- styles
const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.lbx, .lbx-view) { line-height: normal; tab-size: 8; font-feature-settings: normal; font-variation-settings: normal; -webkit-text-size-adjust: auto; -webkit-tap-highlight-color: initial; }
:where(.lbx, .lbx-view) :where(*), :where(.lbx, .lbx-view) :where(*)::before, :where(.lbx, .lbx-view) :where(*)::after { box-sizing: border-box; margin: revert; padding: revert; border-width: revert; border-style: revert; border-color: revert; outline-color: revert; }
:where(.lbx, .lbx-view) :where(img, svg) { display: revert; vertical-align: revert; }
:where(.lbx, .lbx-view) :where(img) { max-width: revert; height: revert; }
:where(.lbx, .lbx-view) :where(button) { font: revert; letter-spacing: revert; color: revert; border-radius: revert; background-color: revert; opacity: revert; appearance: revert; }

.lbx { position: relative; box-sizing: border-box; width: 100%; display: flex; justify-content: center; background: var(--lbx-page); color: #111; -webkit-font-smoothing: antialiased; }
.lbx.lbx-bd { padding: 64px 16px; min-height: 100vh; align-items: center; }   /* the white demo page fills the whole screen, card in the middle */

/* the card */
.lbx-col { display: flex; flex-direction: column; align-items: center; width: min(var(--lbx-w), 100%); }
.lbx .lbx-hint { margin: 16px 0 0; font-size: 14px; font-weight: 400; line-height: 1.3; letter-spacing: -.003em; color: #9a9a9a; text-align: center; }
.lbx-card { position: relative; width: 100%; border-radius: var(--lbx-r); cursor: zoom-in; outline: none; -webkit-tap-highlight-color: transparent; }
.lbx-card:focus-visible { outline: 2px solid var(--lbx-focus); outline-offset: 4px; }
.lbx .lbx-cimg { display: block; width: 100%; height: auto; max-width: none; border-radius: var(--lbx-r); background: #f1f1f1; user-select: none; -webkit-user-drag: none; object-fit: cover; }

/* the soft hover pill */
.lbx-acts { position: absolute; top: 10px; right: 10px; display: flex; gap: 2px; padding: 3px; border-radius: 999px;
  opacity: 0; transform: translateY(-3px); pointer-events: none; transition: opacity 200ms cubic-bezier(0.22, 1, 0.36, 1), transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
  backdrop-filter: blur(18px) saturate(.35); -webkit-backdrop-filter: blur(18px) saturate(.35); }
.lbx-p-dark .lbx-acts { background: rgba(118,118,118,.62); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
.lbx-p-light .lbx-acts { background: rgba(255,255,255,.7); box-shadow: inset 0 0 0 1px rgba(255,255,255,.55); }
.lbx-card:hover .lbx-acts, .lbx-card.hov .lbx-acts, .lbx-card:focus-within .lbx-acts { opacity: 1; transform: none; pointer-events: auto; }
@media (hover: none) { .lbx-acts { opacity: 1; transform: none; pointer-events: auto; } }
.lbx .lbx-ib { position: relative; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 50%; display: grid; place-items: center; cursor: pointer;
  background: transparent; transition: background 200ms cubic-bezier(0.22, 1, 0.36, 1); appearance: none; -webkit-tap-highlight-color: transparent; }
.lbx-p-dark .lbx-ib { color: rgba(255,255,255,.95); }
.lbx-p-light .lbx-ib { color: #1a1a1a; }
.lbx-p-dark .lbx-ib:hover, .lbx-p-dark .lbx-ib.tip-on { background: rgba(255,255,255,.2); }
.lbx-p-light .lbx-ib:hover, .lbx-p-light .lbx-ib.tip-on { background: rgba(0,0,0,.07); }
.lbx .lbx-ib:focus-visible { outline: 2px solid var(--lbx-focus); outline-offset: 1px; }
.lbx .lbx-ib svg { width: 15px; height: 15px; }

/* tooltips (card pill: above; viewer bar: below) */
.lbx [data-tip]::after, .lbx-view [data-tip]::after { content: attr(data-tip); position: absolute; left: 50%; white-space: nowrap; pointer-events: none;
  font: 500 14px/1 var(--lbx-font, inherit); font-family: inherit; letter-spacing: -.003em; padding: 6px 9px; border-radius: 8px;
  background: var(--lbx-tip); color: var(--lbx-tip-t); opacity: 0; transition: opacity 100ms cubic-bezier(0.22, 1, 0.36, 1), transform 100ms cubic-bezier(0.22, 1, 0.36, 1); z-index: 5; }
.lbx .lbx-ib::after { bottom: calc(100% + 7px); transform: translate(-50%, 3px); }
.lbx-view .lbx-btn[data-tip]::after { top: calc(100% + 7px); transform: translate(-50%, -3px); }
.lbx [data-tip]:hover::after, .lbx [data-tip].tip-on::after, .lbx-view [data-tip]:hover::after, .lbx-view [data-tip].tip-on::after { opacity: 1; transform: translate(-50%, 0); transition-delay: .25s; }
.lbx [data-tip].tip-on::after, .lbx-view [data-tip].tip-on::after { transition-delay: 0s; }
.lbx-view .lbx-btn.on[data-tip]::after { opacity: 0 !important; }

/* the count badge */
.lbx-count { position: absolute; left: 10px; bottom: 10px; display: inline-flex; align-items: center; gap: 5px; height: 24px; padding: 0 9px 0 8px; border-radius: 999px;
  font-size: 14px; font-weight: 500; color: #fff; background: var(--lbx-badge); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); font-variant-numeric: tabular-nums; }
.lbx-count svg { width: 13px; height: 13px; }

/* the open view */
.lbx-view { position: fixed; inset: 0; z-index: 2147483000; color: var(--lbx-ink); -webkit-font-smoothing: antialiased; }
.lbx-v-light { --lbx-ink: #1a1a1a; --lbx-mute: #7a7a7a; --lbx-veil: rgba(255,255,255,.74); --lbx-hover: rgba(0,0,0,.05); --lbx-menu: #ffffff; --lbx-line: #ececec; --lbx-sel: #f3f3f3; }
.lbx-v-dark { --lbx-ink: #f2f2f2; --lbx-mute: #9a9a9a; --lbx-veil: rgba(16,16,18,.8); --lbx-hover: rgba(255,255,255,.08); --lbx-menu: #1d1d20; --lbx-line: #2c2c30; --lbx-sel: #2a2a2e; }
.lbx-veil { position: absolute; inset: 0; background: var(--lbx-veil); backdrop-filter: blur(22px) saturate(1.1); -webkit-backdrop-filter: blur(22px) saturate(1.1); }
.lbx-stage { position: absolute; inset: 0; overflow: hidden; }
.lbx-fly { position: absolute; transform-origin: 0 0; border-radius: 14px; overflow: hidden; will-change: transform; }
.lbx-pan { width: 100%; height: 100%; transform-origin: 50% 50%; transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1); touch-action: none; }
.lbx-pan.can { cursor: grab; } .lbx-pan.drag { cursor: grabbing; transition: none; }
.lbx-view .lbx-vimg { display: block; width: 100%; height: 100%; max-width: none; object-fit: cover; user-select: none; -webkit-user-drag: none; }
.lbx-fly:has(.lbx-pan.can) { overflow: visible; }

.lbx-chrome { position: absolute; inset: 0; pointer-events: none; }
.lbx-chrome > * { pointer-events: auto; }
.lbx-bar { position: absolute; top: 0; left: 0; right: 0; height: ${BAR}px; display: flex; align-items: center; justify-content: space-between; padding: 0 14px; z-index: 3; }
/* every bar button is its own soft glass pill, like the card's (follows theme) */
.lbx-grp { display: flex; align-items: center; gap: 6px; }
.lbx-view.lbx-p-dark { --lbx-bbg: rgba(118,118,118,.62); --lbx-brim: rgba(255,255,255,.14); --lbx-bink: rgba(255,255,255,.96); --lbx-bhover: rgba(100,100,100,.72); }
.lbx-view.lbx-v-light.lbx-p-light { --lbx-bbg: rgba(0,0,0,.06); --lbx-brim: rgba(0,0,0,.04); --lbx-bink: #1a1a1a; --lbx-bhover: rgba(0,0,0,.1); }
.lbx-view.lbx-v-dark.lbx-p-light { --lbx-bbg: rgba(255,255,255,.88); --lbx-brim: rgba(255,255,255,.55); --lbx-bink: #1a1a1a; --lbx-bhover: rgba(255,255,255,.98); }
.lbx-mw { position: relative; }
.lbx-view .lbx-btn { position: relative; height: 34px; padding: 0 13px; border: 0; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; cursor: pointer;
  font-family: inherit; font-size: 14px; font-weight: 500; line-height: 1; letter-spacing: -.005em; color: var(--lbx-bink); background: var(--lbx-bbg); box-shadow: inset 0 0 0 1px var(--lbx-brim); appearance: none;
  backdrop-filter: blur(18px) saturate(.35); -webkit-backdrop-filter: blur(18px) saturate(.35);
  transition: background 100ms cubic-bezier(0.22, 1, 0.36, 1); font-variant-numeric: tabular-nums; -webkit-tap-highlight-color: transparent; }
.lbx-view .lbx-btn:hover, .lbx-view .lbx-btn.on, .lbx-view .lbx-btn.tip-on { background: var(--lbx-bhover); }
.lbx-view .lbx-btn:focus-visible, .lbx-view .lbx-arrow:focus-visible, .lbx-menu > :focus-visible { outline: 2px solid var(--lbx-focus); outline-offset: 1px; }
.lbx-view .lbx-btn svg { width: 15px; height: 15px; }
.lbx-view .lbx-btn .lbx-chev { width: 11px; height: 11px; opacity: .7; }
.lbx-view .lbx-ic { width: 34px; padding: 0; justify-content: center; }
.lbx-view .lbx-zb { min-width: 66px; justify-content: center; }

.lbx-menu { position: absolute; top: calc(100% + 6px); min-width: 140px; padding: 5px; border-radius: 12px; background: var(--lbx-menu); border: 1px solid var(--lbx-line);
  display: flex; flex-direction: column; z-index: 6; animation: lbx-in .16s ease-out; }
.lbx-menu-l { left: 0; } .lbx-menu-r { right: 0; min-width: 120px; }
.lbx-menu > * { display: flex; align-items: center; justify-content: space-between; gap: 12px; height: 32px; padding: 0 10px; border: 0; border-radius: 8px; cursor: pointer;
  font-family: inherit; font-size: 14px; font-weight: 400; color: var(--lbx-ink); background: transparent; text-decoration: none; text-align: left; appearance: none; font-variant-numeric: tabular-nums; }
.lbx-menu > :hover, .lbx-menu > .sel { background: var(--lbx-sel); }
.lbx-menu svg { width: 14px; height: 14px; color: var(--lbx-mute); }
@keyframes lbx-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }

.lbx-view .lbx-arrow { position: absolute; top: 50%; width: 38px; height: 38px; margin-top: -19px; padding: 0; border-radius: 50%; display: grid; place-items: center; cursor: pointer;
  border: 0; background: var(--lbx-bbg); box-shadow: inset 0 0 0 1px var(--lbx-brim); color: var(--lbx-bink); appearance: none; z-index: 2; transition: background 100ms cubic-bezier(0.22, 1, 0.36, 1);
  backdrop-filter: blur(18px) saturate(.35); -webkit-backdrop-filter: blur(18px) saturate(.35); }
.lbx-view .lbx-arrow:hover { background: var(--lbx-bhover); }
.lbx-view .lbx-arrow svg { width: 16px; height: 16px; }
.lbx-prev { left: 18px; } .lbx-next { right: 18px; }

.lbx-foot { position: absolute; left: 16px; right: 16px; bottom: 0; height: ${FOOT}px; display: flex; align-items: center; justify-content: center; gap: 8px;
  font-size: 14px; color: var(--lbx-mute); white-space: nowrap; overflow: hidden; font-variant-numeric: tabular-nums; }
.lbx-foot b { font-weight: 500; color: var(--lbx-ink); overflow: hidden; text-overflow: ellipsis; }
.lbx-foot a { color: var(--lbx-mute); text-decoration: none; } .lbx-foot a:hover { color: var(--lbx-ink); }
.lbx-dot { opacity: .6; }

.lbx-cursor { position: fixed; left: -3px; top: -2px; z-index: 2147483600; pointer-events: none; transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1); }
.lbx-cursor svg { display: block; transition: transform 100ms cubic-bezier(0.22, 1, 0.36, 1); transform-origin: 3px 2px; }
.lbx-cursor.down svg { transform: scale(.86); }

@media (max-width: 639px) {
  .lbx-bar { padding: 0 8px; }
  .lbx-view .lbx-sh span { display: none; }
  .lbx-view .lbx-sh { width: 34px; padding: 0; justify-content: center; }
  .lbx-grp { gap: 4px; }
  .lbx-prev { left: 8px; } .lbx-next { right: 8px; }
  .lbx-view .lbx-arrow { top: auto; bottom: 11px; margin-top: 0; }
}
@media (prefers-reduced-motion: reduce) { .lbx-acts, .lbx-pan, .lbx-cursor, .lbx-menu { transition: none; animation: none; } }
`;
