/** Adapted from Cue · MIT. See THIRD_PARTY.md. */
"use client";
import { art } from './art'
import { useState, type CSSProperties } from "react";

/* ============================================================
   CollapsingCards — single-file React (TSX) component.
   5-card horizontal accordion. Hover / click swaps the active
   card with a smooth flex transition. Drop into any React 18+
   app; mount <CollapsingCards />.
   ============================================================ */

export type CollapsingCardsItem = {
  wordmark: string;   // vertical label on a collapsed card
  title: string;      // headline shown when the card is open
  img: string;        // background image URL
  href?: string;      // where the "View" link goes (default "#")
};

const CARDS: CollapsingCardsItem[] = [
  {
    wordmark: "Aether",
    title: "Aether — a study in warmth",
    img: art(9, "landscape"),
  },
  {
    wordmark: "Marrow",
    title: "Marrow — texture and shadow",
    img: art(10, "landscape"),
  },
  {
    wordmark: "Kite",
    title: "Kite — light as a whisper",
    img: art(11, "landscape"),
  },
  {
    wordmark: "Lume",
    title: "Lume — a slow evening",
    img: art(12, "landscape"),
  },
  {
    wordmark: "Halo",
    title: "Halo — reaching for calm",
    img: art(13, "landscape"),
  },
];

const ArrowIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

export type CollapsingCardsProps = {
  cards?: CollapsingCardsItem[];        // the cards, left to right
  ctaLabel?: string;                    // link text on the open card
  defaultActiveIndex?: number;          // which card starts open, 0-based (uncontrolled)
  activeIndex?: number;                 // control the open card from outside instead
  onActiveIndexChange?: (index: number) => void;
  openOnHover?: boolean;                // open on hover as well as click
  className?: string;
  style?: CSSProperties;
};

export default function CollapsingCards({
  cards = CARDS,
  ctaLabel = "View",
  defaultActiveIndex = 0,
  activeIndex: activeIndexProp,
  onActiveIndexChange,
  openOnHover = true,
  className,
  style,
}: CollapsingCardsProps = {}) {
  const [activeState, setActiveState] = useState(defaultActiveIndex);
  const [view,setView]=useState<number|null>(null);
  const activeIdx = activeIndexProp ?? activeState;
  const setActiveIdx = (i: number) => {
    if (i === activeIdx) return;
    if (activeIndexProp === undefined) setActiveState(i);
    onActiveIndexChange?.(i);
  };
  const total = String(cards.length).padStart(2, "0");

  return (
    <>
      <style>{CSS}</style>
      <div className={`cc-cards${className ? ` ${className}` : ""}`} style={style}>
        {cards.map((c, i) => (
          <div
            key={i}
            className={`cc-card ${activeIdx === i ? "active" : ""}`}
            tabIndex={0} onFocus={()=>setActiveIdx(i)} aria-label={c.title}
            onMouseEnter={openOnHover ? () => setActiveIdx(i) : undefined}
            onClick={() => setActiveIdx(i)}
          >
            <div className="cc-img" style={{ backgroundImage: `url('${c.img}')` }} />
            <div className="cc-v-title">{c.wordmark}</div>
            <div className="cc-content">
              <div className="cc-idx">{String(i + 1).padStart(2, "0")} / {total}</div>
              <div className="cc-meta">
                <div className="cc-title">{c.title}</div>
                <button type="button" tabIndex={activeIdx===i?0:-1} style={{border:0,background:"none",cursor:"pointer",minHeight:44}} className="cc-cta" onClick={e=>{e.stopPropagation();setView(i)}}>{ctaLabel} {ArrowIcon}</button>

              </div>
            </div>
          </div>
        ))}
      </div>
      {view!==null&&<dialog ref={el=>{if(el&&!el.open)el.showModal()}} onClick={()=>setView(null)} onClose={()=>setView(null)} style={{border:0,borderRadius:20,padding:10}}>
        <img src={cards[view].img} alt={cards[view].title} style={{display:'block',maxWidth:'75vw',maxHeight:'70vh'}}/>
        <button style={{border:0,width:'100%',minHeight:44}}>Close</button>
      </dialog>}
    </>
  );
}

const CSS = `
#root{width:100%;height:100%;display:grid;place-items:center;background:#0A0A0B}

*, *::before, *::after { box-sizing: border-box; }
html, body { height: 100%; margin: 0; padding: 0; }
body {
  height: 100vh;
  background: #0A0A0B;
  color: #FFFFFF;
  font-family: 'Inter', -apple-system, sans-serif;
  display: flex; align-items: center; justify-content: center;
  padding: 32px;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
}

/* Card row — fills viewport */
.cc-cards {
  display: flex; gap: 10px;
  width: 100%; max-width: 1280px;
  height: 100%;
}

.cc-card {
  position: relative;
  flex: 0.7;
  min-width: 92px;
  border-radius: 14px;
  overflow: hidden;
  cursor: pointer;
  transition: flex 0.75s cubic-bezier(0.2, 1, 0.3, 1);
  will-change: flex;
  background: #1a1a1c;
}
.cc-card.active { flex: 2.6; }

.cc-img {
  position: absolute; inset: 0;
  background-size: cover;
  background-position: center;
  transform: scale(1.04);
  transition: transform 0.9s cubic-bezier(0.2, 1, 0.3, 1),
              filter    0.75s cubic-bezier(0.2, 1, 0.3, 1);
  filter: grayscale(30%) brightness(0.75);
}
.cc-card.active .cc-img { transform: scale(1); filter: grayscale(0%) brightness(0.92); }

.cc-card::after {
  content: '';
  position: absolute; inset: 0;
  background: linear-gradient(to top,
    rgba(0,0,0,0.65) 0%,
    rgba(0,0,0,0.28) 35%,
    rgba(0,0,0,0.10) 60%,
    rgba(0,0,0,0.40) 100%);
  pointer-events: none;
}

.cc-content {
  position: relative; z-index: 2;
  height: 100%;
  padding: 22px;
  display: flex; flex-direction: column;
  color: #fff;
}
.cc-idx {
  font-size: 14px; letter-spacing: 0.14em;
  color: rgba(255,255,255,0.72); font-weight: 500;
}
.cc-meta {
  margin-top: auto;
  display: flex; align-items: flex-end; justify-content: space-between;
  gap: 12px;
}
.cc-title {
  font-size: 22px; font-weight: 500;
  letter-spacing: -0.015em;
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 0.35s ease 0.15s,
              transform 0.5s cubic-bezier(0.2, 1, 0.3, 1) 0.15s;
}
.cc-card.active .cc-title { opacity: 1; transform: translateY(0); }

.cc-v-title {
  position: absolute;
  left: 22px; bottom: 22px;
  writing-mode: vertical-rl;
  transform: rotate(180deg);
  font-size: 14px; font-weight: 500;
  letter-spacing: 0.12em; text-transform: uppercase;
  color: rgba(255,255,255,0.85);
  transition: opacity 300ms cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 2;
}
.cc-card.active .cc-v-title { opacity: 0; }

.cc-cta {
  font-size: 14px; letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.85); font-weight: 500;
  text-decoration: none;
  display: inline-flex; align-items: center; gap: 6px;
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 0.35s ease 0.2s,
              transform 0.5s cubic-bezier(0.2, 1, 0.3, 1) 0.2s;
}
.cc-card.active .cc-cta { opacity: 1; transform: translateY(0); }
.cc-cta svg { width: 12px; height: 12px; }

@media (max-width: 900px) {
  .cc-title { font-size: 18px; }
}
@media (max-width: 640px) {
  body { padding: 16px; }
  .cc-cards { flex-direction: column; gap: 6px; }
  .cc-card { flex: 0.8; min-height: 0; }
  .cc-card.active { flex: 3; }
  .cc-v-title { writing-mode: horizontal-tb; transform: none; left: 16px; bottom: 14px; }
  .cc-content { padding: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .cc-card, .cc-img, .cc-title, .cc-cta, .cc-v-title { transition-duration: 0.15s !important; }
}
.cc-cards{height:calc(100dvh - 64px);width:calc(100vw - 64px)}.cc-card:not(.active) .cc-cta{pointer-events:none}.cc-card.active .cc-cta{pointer-events:auto}
@media(max-width:640px){.cc-cards{height:calc(100dvh - 32px);width:calc(100vw - 32px)}}
`;
