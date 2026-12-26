/** Adapted from Cue · MIT. See THIRD_PARTY.md. */
"use client";

import { art } from "./art";
import { useState } from "react";

/* ============================================================
   FaqAccordion — single-file React (TSX) drop-in.
   Split-panel Print workshop: 5 accordion items on the left, a
   soft-blur Pinterest image on the right that cross-fades to
   match the currently open item. Single-open state.

   Usage:  <FaqAccordion />   (all copy + images baked in)
           <FaqAccordion items={CUSTOM} />
   Requires: React 18+
   ============================================================ */



export type FaqItem = {
  num: string;
  question: string;
  answer: string;
  img: string;
};

const DEFAULT_ITEMS: FaqItem[] = [
  {
    num: "01",
    question: "Collect references", answer: "A good reference can be a bus ticket or a leaf. Keep a folder of pieces that catch your eye, with a note about the detail you want to remember.",
    img: art(3),
  },
  {
    num: "02",
    question: "Test the palette", answer: "Print a small strip of each color on the same paper as the final work. Compare them in daylight and under the lights where the piece will hang.",
    img: art(4),
  },
  {
    num: "03",
    question: "Plan the edition", answer: "Choose a size and paper weight before you set up the press. Keep the first clean print as the reference for the rest of the run.",
    img: art(5),
  },
  {
    num: "04",
    question: "Hang the work", answer: "Lay the prints out on the floor and try a few different orders. Move the whole sequence to the wall once the spacing feels right.",
    img: art(6),
  },
  {
    num: "05",
    question: "Store prints", answer: "Keep the work flat and out of direct sunlight. Use a fresh sheet of tissue between each print.",
    img: art(7),
  },
];

type Props = {
  eyebrow?: string;
  items?: FaqItem[];
  defaultOpen?: number;
};

export default function FaqAccordion({
  eyebrow = "Print workshop",
  items = DEFAULT_ITEMS,
  defaultOpen = 0,
}: Props) {
  const [active, setActive] = useState<number | null>(defaultOpen);
  const [lastImg, setLastImg] = useState<number>(defaultOpen);

  const onClick = (i: number) => {
    if (active === i) {
      setActive(null);
      return;
    }
    setActive(i);
    setLastImg(i);
  };

  return (
    <>
      <style>{CSS}</style>

      <div className="fa-stage">
        <aside className="fa-panel-left">
          <span className="fa-eyebrow">{eyebrow}</span>

          <div className="fa-faq">
            {items.map((it, i) => (
              <div
                key={it.num}
                className={`fa-item${active === i ? " open" : ""}`}
              >
                <button className="fa-row" type="button" onClick={() => onClick(i)}>
                  <span className="fa-num">{it.num}</span>
                  <span className="fa-q">{it.question}</span>
                  <span className="fa-icon">
                    <span className="fa-v"></span>
                    <span className="fa-h"></span>
                  </span>
                </button>
                <div className="fa-body">
                  <span className="fa-spacer1"></span>
                  <div className="fa-content-wrap">
                    <div className="fa-content">
                      <p>{it.answer}</p>
                    </div>
                  </div>
                  <span className="fa-spacer2"></span>
                </div>
              </div>
            ))}
          </div>
        </aside>

        <aside className="fa-panel-right">
          {items.map((it, i) => (
            <img
              key={it.num}
              className={lastImg === i ? "active" : ""}
              src={it.img}
              alt=""
              draggable={false}
            />
          ))}
        </aside>
      </div>
    </>
  );
}

const CSS = `


*, *::before, *::after { box-sizing: border-box; }
html, body { height: 100%; margin: 0; padding: 0; }
body {
  min-height: 100vh;
  font-family: 'Inter Tight', 'Inter', -apple-system, sans-serif;
  background: #000;
  color: #fff;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
}

.fa-stage {
  display: grid;
  grid-template-columns: 1fr 1fr;
  width: 100%;
  height: 100vh;
}

/* ============ LEFT PANEL ============ */
.fa-panel-left {
  position: relative;
  background: #000;
  padding: 56px 72px;
  display: flex; flex-direction: column;
}
.fa-eyebrow {
  font-family: 'Geist Mono', 'JetBrains Mono', monospace;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  color: #fff;
  margin-bottom: auto;
}
.fa-faq { margin-top: 0; }
.fa-item {
  border-bottom: 1px solid rgba(255, 255, 255, 0.20);
}
.fa-row {
  appearance: none;
  border: none; background: transparent;
  width: 100%;
  display: grid;
  grid-template-columns: 40px 1fr 22px;
  column-gap: 24px;
  align-items: center;
  padding: 22px 0;
  cursor: pointer;
  color: #fff;
  text-align: left;
  opacity: 0.30;
  transition: opacity 300ms cubic-bezier(0.22, 1, 0.36, 1);
  font-family: inherit;
}
.fa-item.open .fa-row { opacity: 1; }
.fa-item:not(.open):hover .fa-row { opacity: 0.55; }

.fa-num {
  font-family: 'Geist Mono', monospace;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  line-height: 1;
}
.fa-q {
  font-family: 'Inter Tight', 'Inter', sans-serif;
  font-size: 18px;
  letter-spacing: -0.01em;
  line-height: 1;
}

.fa-icon {
  position: relative;
  width: 14px; height: 14px;
  justify-self: end;
  display: inline-block;
}
.fa-icon .fa-v, .fa-icon .fa-h {
  position: absolute;
  background: #fff;
  transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
}
.fa-icon .fa-v { left: 50%; top: 0;  width: 1px; height: 100%; transform: translateX(-50%); }
.fa-icon .fa-h { left: 0;  top: 50%; width: 100%; height: 1px; transform: translateY(-50%); }
.fa-item.open .fa-icon .fa-v { transform: translateX(-50%) rotate(90deg); }
.fa-item.open .fa-icon .fa-h { transform: translateY(-50%) rotate(180deg); }

.fa-body {
  display: grid;
  grid-template-columns: 40px 1fr 22px;
  column-gap: 24px;
}
.fa-content-wrap {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 500ms cubic-bezier(0.22, 1, 0.36, 1);
}
.fa-item.open .fa-content-wrap { grid-template-rows: 1fr; }
.fa-content { overflow: hidden; min-height: 0; }
.fa-body p {
  padding: 0 0 26px 0;
  margin: 0;
  font-family: 'Inter Tight', 'Inter', sans-serif;
  font-size: 15px;
  line-height: 1.48;
  letter-spacing: -0.005em;
  color: rgba(255, 255, 255, 0.6);
}

/* ============ RIGHT PANEL ============ */
.fa-panel-right {
  position: relative;
  overflow: hidden;
  background: #0E1214;
}
.fa-panel-right img {
  position: absolute; inset: 0;
  width: 100%; height: 100%;
  object-fit: cover;
  filter: blur(28px) saturate(1.15);
  transform: scale(1.18);
  opacity: 0;
  transition:
    opacity   0.8s cubic-bezier(0.22, 1, 0.36, 1),
    transform 1.2s cubic-bezier(0.22, 1, 0.36, 1),
    filter    0.8s cubic-bezier(0.22, 1, 0.36, 1);
}
.fa-panel-right img.active {
  opacity: 1;
  transform: scale(1.10);
}
.fa-panel-right::after {
  content: '';
  position: absolute; inset: 0;
  background: radial-gradient(80% 60% at 60% 40%,
    rgba(255, 255, 255, 0.22) 0%,
    rgba(255, 255, 255, 0.04) 55%,
    rgba(0,  10,  20, 0.20) 100%);
  mix-blend-mode: overlay;
  pointer-events: none;
}

@media (max-width: 900px) {
  .fa-stage { grid-template-columns: 1fr; grid-template-rows: 1fr 40vh; }
  .fa-panel-left { padding: 32px 24px; }
  .fa-q { font-size: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .fa-content-wrap, .fa-row, .fa-icon .fa-v, .fa-icon .fa-h {
    transition-duration: 0.15s !important;
  }
}
`;
