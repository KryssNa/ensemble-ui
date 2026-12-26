/** Adapted from Cue · MIT. See THIRD_PARTY.md. */
"use client";
import { art } from './art'
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type TiltDropCard = { name: string; image: string; handle: string; status: string; time: string };

export type TiltDropProps = {
  cards?: TiltDropCard[];
  ctaLabel?: string; addedLabel?: string;
  tilt?: number; peek?: number; scaleStep?: number;
  dropRotate?: number; duration?: number; interval?: number;
  pageColor?: string; cardColor?: string; buttonColor?: string; buttonText?: string;
  fullHeight?: boolean;
  onDeal?: (card: TiltDropCard, nextFront: TiltDropCard) => void;
  onAddMember?: (card: TiltDropCard, added: boolean) => void;
  backdrop?: boolean; frameColor?: string; radius?: number;
  autoplay?: boolean; autoplayIdle?: number;
  className?: string; style?: CSSProperties;
};

const CARDS: TiltDropCard[] = [
  { name: "Finch", image: art(29, "avatar"), handle: "@desk1", status: "Connecting", time: "12m ago" },
  { name: "Cedar", image: art(32, "avatar"), handle: "@desk2", status: "Available", time: "1h ago" },
  { name: "Larch", image: art(35, "avatar"), handle: "@desk3", status: "On Call", time: "Just now" },
  { name: "Birch", image: art(38, "avatar"), handle: "@desk4", status: "Offline", time: "2h ago" },
  { name: "Sage", image: art(1, "avatar"), handle: "@desk5", status: "Connecting", time: "23m ago" },
  { name: "Aster", image: art(4, "avatar"), handle: "@desk6", status: "Available", time: "5m ago" },
  { name: "Juniper", image: art(7, "avatar"), handle: "@desk7", status: "In Meeting", time: "4h ago" },
];

const CSS = `
:where(.tdc) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.tdc) :where(*), :where(.tdc) :where(*)::before, :where(.tdc) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.tdc) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.tdc) :where(img, svg, canvas) { display: block; max-width: none; }
.tdc { box-sizing: border-box; font-family: 'Inter', system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
.tdc.tdc-bd { width: 100%; min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.tdc .tdc-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16/10; max-height: calc(100dvh - 160px); overflow: hidden; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); }
.tdc .tdc-page { position: relative; width: 100%; display: flex; justify-content: center; align-items: center; overflow: hidden; container-type: size; }
.tdc.tdc-bd .tdc-page { position: absolute; inset: 0; height: 100%; }
.tdc.tdc-full .tdc-page { height: 100dvh; }
.tdc:not(.tdc-bd):not(.tdc-full) .tdc-page { height: 100%; min-height: 560px; }
.tdc .tdc-stack { position: relative; width: 320px; height: 420px; perspective: 1200px; margin-top: 70px; }
.tdc .tdc-card { position: absolute; inset: 0; border-radius: 4px; padding: 12px; display: flex; flex-direction: column; box-shadow: -10px 10px 30px rgba(0,0,0,0.15);
  cursor: pointer; user-select: none; -webkit-user-select: none; transform-origin: center 120%; will-change: transform;
  transition: transform var(--dur) cubic-bezier(0.22,1,0.36,1), opacity var(--dur) cubic-bezier(0.22,1,0.36,1); }
.tdc .tdc-card.out { opacity: 0; pointer-events: none; }
.tdc .tdc-card.re { transition: none !important; opacity: 0; }
.tdc .tdc-img { flex: 1; width: 100%; border-radius: 4px; position: relative; background-size: cover; background-position: center; background-color: #f0f0f0; overflow: hidden; }
.tdc .tdc-img::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 120px; background: linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 100%); pointer-events: none; }
.tdc .tdc-top { position: absolute; top: 24px; left: 0; width: 100%; text-align: center; color: #fff; text-shadow: 0 2px 10px rgba(0,0,0,0.3); }
.tdc .tdc-name { font-size: 26px; font-weight: 500; letter-spacing: -1px; margin-bottom: 4px; }
.tdc .tdc-status { font-size: 14px; font-weight: 500; color: rgba(255,255,255,0.85); display: flex; align-items: center; justify-content: center; gap: 6px; }
.tdc .tdc-bottom { display: flex; justify-content: space-between; align-items: center; padding: 16px 8px 8px 8px; }
.tdc .tdc-user { display: flex; align-items: center; gap: 12px; min-width: 0; }
.tdc .tdc-avatar { width: 32px; height: 32px; border-radius: 50%; object-fit: cover; flex: none; }
.tdc .tdc-info { display: flex; flex-direction: column; min-width: 0; }
.tdc .tdc-handle { font-size: 14px; font-weight: 600; color: #111; }
.tdc .tdc-time { font-size: 14px; font-weight: 500; color: #888; }
.tdc .tdc-btn { padding: 10px 16px; border-radius: 12px; font-size: 14px; font-weight: 500; cursor: pointer; white-space: nowrap; transition: opacity 200ms cubic-bezier(0.22, 1, 0.36, 1); }
.tdc .tdc-btn:hover { opacity: .85; }
@media (max-width: 639px) {
  .tdc.tdc-bd { padding: 16px; }
  .tdc .tdc-screen { width: 100%; aspect-ratio: 9/16; max-height: calc(100dvh - 32px); }
}
@media (max-width: 500px) {
  .tdc .tdc-stack { width: 280px; height: 380px; }
  .tdc .tdc-name { font-size: 22px; letter-spacing: -0.5px; }
  .tdc .tdc-status { font-size: 14px; }
  .tdc .tdc-btn { padding: 8px 12px; font-size: 14px; }
  .tdc .tdc-avatar { width: 28px; height: 28px; }
}
@media (max-width: 380px) { .tdc .tdc-stack { width: 240px; height: 320px; } .tdc .tdc-name { font-size: 20px; } }
@media (prefers-reduced-motion: reduce) { .tdc .tdc-card { transition-duration: .2s !important; } }
`;

const Rays = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <line x1="12" y1="2" x2="12" y2="6" /><line x1="12" y1="18" x2="12" y2="22" />
    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76" /><line x1="16.24" y1="16.24" x2="19.07" y2="19.07" />
    <line x1="2" y1="12" x2="6" y2="12" /><line x1="18" y1="12" x2="22" y2="12" />
    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24" /><line x1="16.24" y1="7.76" x2="19.07" y2="4.93" />
  </svg>
);

export default function TiltDrop({
  cards = CARDS, ctaLabel = "+ Add member", addedLabel = "Added",
  tilt = 6, peek = 20, scaleStep = 0.05, dropRotate = 15, duration = 600, interval = 2500,
  pageColor = "#f4f4f5", cardColor = "#ffffff", buttonColor = "#111", buttonText = "#fff", fullHeight = true,
  onDeal, onAddMember,
  backdrop = true, frameColor = "#f3f3f1", radius = 14, autoplay, autoplayIdle = 6000, className, style,
}: TiltDropProps) {
  const n = cards.length;
  const [order, setOrder] = useState<number[]>(() => cards.map((_, i) => i));
  const [out, setOut] = useState<number | null>(null);
  const [re, setRe] = useState<number | null>(null);
  const [added, setAdded] = useState<Record<number, boolean>>({});
  const busy = useRef(false), touring = useRef(false), orderRef = useRef(order), rootRef = useRef<HTMLDivElement>(null);
  orderRef.current = order;

  useEffect(() => { setOrder(cards.map((_, i) => i)); setAdded({}); }, [n]); // eslint-disable-line react-hooks/exhaustive-deps


  const deal = () => {
    if (busy.current || n < 2) return;
    busy.current = true;
    const cur = orderRef.current, front = cur[0], next = [...cur.slice(1), front];
    setOut(front); setOrder(next);
    if (!touring.current) onDeal?.(cards[front], cards[next[0]]);
    window.setTimeout(() => {
      setRe(front); setOut(null);
      requestAnimationFrame(() => requestAnimationFrame(() => { setRe(null); busy.current = false; }));
    }, duration);
  };
  const dealRef = useRef(deal); dealRef.current = deal;

  // auto tick (the original's 2.5s loop); first tick after 5.5s, stops on a real touch, back after autoplayIdle
  const play = autoplay ?? true;
  useEffect(() => {
    if (!play || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current; if (!root) return;
    let t = 0, iv = 0;
    const start = (delay: number) => { clearTimeout(t); clearInterval(iv); t = window.setTimeout(() => {
      const tick = () => { touring.current = true; dealRef.current(); touring.current = false; };
      tick(); iv = window.setInterval(tick, interval);
    }, delay); };
    const stop = (e: Event) => { if (!e.isTrusted) return; start(autoplayIdle); };
    start(backdrop ? 5500 : interval);
    const evs = ["pointerdown", "wheel", "touchstart", "keydown"] as const;
    evs.forEach((ev) => root.addEventListener(ev, stop, { passive: true, capture: true }));
    return () => { clearTimeout(t); clearInterval(iv); evs.forEach((ev) => root.removeEventListener(ev, stop, { capture: true })); };
  }, [play, interval, autoplayIdle, backdrop]);

  const page = (
    <div className="tdc-page" style={{ background: pageColor, ...(backdrop ? { borderRadius: radius } : null) }}>
      <div className="tdc-stack" role="button" tabIndex={0} aria-label="Next card" style={{ "--dur": duration + "ms" } as CSSProperties}
        onClick={deal} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); deal(); } }}>
        {cards.map((c, ci) => {
          const i = order.indexOf(ci);
          const rot = i === 0 ? 0 : i % 2 === 1 ? -tilt : tilt;
          let transform = `translateX(0px) translateY(${-i * peek}px) scale(${1 - i * scaleStep}) rotateZ(${rot}deg)`;
          if (out === ci) transform = `translateY(120cqh) rotateZ(${dropRotate}deg)`;
          if (re === ci) transform = "translateY(-50px) scale(0.8)";
          const on = !!added[ci];
          return (
            <div key={ci} className={"tdc-card" + (out === ci ? " out" : "") + (re === ci ? " re" : "")} aria-hidden={i !== 0}
              style={{ zIndex: out === ci ? n + 1 : n - i, transform, background: cardColor }}>
              <div className="tdc-img" style={{ backgroundImage: `url("${c.image}")` }}>
                <div className="tdc-top"><div className="tdc-name">{c.name}</div><div className="tdc-status"><Rays />{c.status}</div></div>
              </div>
              <div className="tdc-bottom">
                <div className="tdc-user">
                  <img src={c.image} alt="" className="tdc-avatar" />
                  <div className="tdc-info"><div className="tdc-handle">{c.handle}</div><div className="tdc-time">{c.time}</div></div>
                </div>
                <button type="button" className="tdc-btn" tabIndex={i === 0 ? 0 : -1} style={{ background: buttonColor, color: buttonText }}
                  onClick={(e) => { e.stopPropagation(); const v = !on; setAdded((a) => ({ ...a, [ci]: v })); onAddMember?.(c, v); }}>
                  {on ? addedLabel : ctaLabel}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
  return (
    <div ref={rootRef} className={"tdc" + (backdrop ? " tdc-bd" : fullHeight ? " tdc-full" : "") + (className ? " " + className : "")}
      style={{ ...(backdrop ? { background: frameColor } : null), ...style }}>
      <style>{CSS}</style>
      {backdrop ? <div className="tdc-screen" style={{ borderRadius: radius }}>{page}</div> : page}
    </div>
  );
}
