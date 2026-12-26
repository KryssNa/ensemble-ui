/** Adapted from Cue · MIT. See THIRD_PARTY.md. */
"use client";

import { art } from "./art";
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type ScrollSpySection = { id: string; label: string; title: string; paragraphs: string[] };

export type ScrollSpyBlogProps = {
  sections?: ScrollSpySection[];
  image?: string;
  imageAlt?: string;
  caption?: string;
  background?: string; text?: string; heading?: string;
  lineColor?: string; lineHover?: string; lineActive?: string; tooltipColor?: string;
  scrollDuration?: number;
  offset?: number;
  height?: string;
  onNavigate?: (id: string) => void;
  onSectionChange?: (id: string) => void;
  backdrop?: boolean; frameColor?: string; radius?: number;
  autoplay?: boolean; autoplayIdle?: number;
  className?: string; style?: CSSProperties;
};

export const SCROLLSPY_SECTIONS: ScrollSpySection[] = [
  {
    "id": "step-0",
    "label": "Collect references",
    "title": "Collect references",
    "paragraphs": [
      "A good reference can be a bus ticket or a leaf. Keep a folder of pieces that catch your eye, with a note about the detail you want to remember.",
      "Sort the pieces by shape. A round date stamp can sit next to the shadow of a cup.",
      "Draw each shape once, then turn the paper and draw it again from memory."
    ]
  },
  {
    "id": "step-1",
    "label": "Test the palette",
    "title": "Test the palette",
    "paragraphs": [
      "Print a small strip of each color on the same paper as the final work. Compare them in daylight and under the lights where the piece will hang.",
      "Write the proportions on the back of each sample. Leave a strip of unprinted paper alongside the ink.",
      "Let the sheet dry overnight. The darkest color often changes the most."
    ]
  },
  {
    "id": "step-2",
    "label": "Plan the edition",
    "title": "Plan the edition",
    "paragraphs": [
      "Choose a size and paper weight before you set up the press. Keep the first clean print as the reference for the rest of the run.",
      "Leave space below the image for a number and a signature. Make a pencil mark where each edge of the sheet meets the board.",
      "Lay fresh sheets in a single layer on a drying rack. Check the registration every few pulls."
    ]
  },
  {
    "id": "step-3",
    "label": "Hang the work",
    "title": "Hang the work",
    "paragraphs": [
      "Lay the prints out on the floor and try a few different orders. Move the whole sequence to the wall once the spacing feels right.",
      "Cut paper templates the size of each frame and tape them in place. Test the arrangement from the doorway.",
      "Check the glass for reflections and label each print with its paper, ink and edition size."
    ]
  }
];

const CSS = `
:where(.ssb) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.ssb) :where(*), :where(.ssb) :where(*)::before, :where(.ssb) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.ssb) :where(button, input, textarea) { font: inherit; color: inherit; background: none; appearance: none; }
:where(.ssb) :where(img, svg, canvas) { display: block; max-width: none; }
.ssb { box-sizing: border-box; font-family: 'Inter', sans-serif; width: 100%; }
.ssb.ssb-bd { min-height: 100dvh; display: grid; place-items: center; padding: 32px; }
.ssb .ssb-screen { position: relative; width: 80%; max-width: 1100px; aspect-ratio: 16/10; max-height: calc(100dvh - 160px); overflow: hidden; }
.ssb .ssb-screen::after { content: ''; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 0 0 1px rgba(0,0,0,.1); pointer-events: none; z-index: 200; }
.ssb.ssb-own .ssb-screen { width: 100%; max-width: none; aspect-ratio: auto; max-height: none; box-shadow: none; }
.ssb.ssb-own .ssb-screen::after { display: none; }
.ssb .ssb-stage { position: absolute; inset: 0; container-type: size; }
.ssb .ssb-scroll { position: absolute; inset: 0; overflow-y: auto; overflow-x: hidden; scrollbar-width: none; line-height: 1.8; }
.ssb .ssb-scroll::-webkit-scrollbar { display: none; }
.ssb .ssb-nav { position: absolute; left: 6cqw; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; z-index: 100; }
.ssb .ssb-line { display: flex; align-items: center; width: 44px; height: 44px; cursor: pointer; text-decoration: none; position: relative; }
.ssb .ssb-line::before { content: ''; display: block; width: 8px; height: 2px; background-color: var(--ssb-l); border-radius: 2px; transition: width 300ms cubic-bezier(0.22, 1, 0.36, 1), background-color 300ms cubic-bezier(0.22, 1, 0.36, 1); }
.ssb .ssb-line:hover::before, .ssb .ssb-line.ssb-hov::before { width: 14px; background-color: var(--ssb-lh); }
.ssb .ssb-line.ssb-on::before { width: 22px; background-color: var(--ssb-la); }
.ssb .ssb-line::after { content: attr(data-title); position: absolute; left: 36px; top: 50%; transform: translateY(-50%) translateX(-10px); opacity: 0; pointer-events: none; font-size: 14px; font-weight: 500; color: var(--ssb-tt); white-space: nowrap; transition: opacity 300ms cubic-bezier(0.22, 1, 0.36, 1), transform 300ms cubic-bezier(0.22, 1, 0.36, 1); line-height: 1.8; }
.ssb .ssb-line:hover::after, .ssb .ssb-line.ssb-hov::after { opacity: 1; transform: translateY(-50%) translateX(0); }
.ssb .ssb-main { max-width: 720px; margin: 0 auto; padding: 80px 20px 120px 20px; }
.ssb .ssb-head { margin-bottom: 60px; }
.ssb .ssb-head img { width: 100%; height: 400px; object-fit: cover; border-radius: 12px; margin-bottom: 24px; }
.ssb .ssb-cap { font-size: 14px; color: #888; text-align: center; margin-bottom: 40px; }
.ssb .ssb-sec { padding: 60px 0; min-height: 70cqh; }
.ssb .ssb-sec h2 { font-size: 22px; font-weight: 700; margin-bottom: 20px; color: var(--ssb-h); letter-spacing: -0.5px; line-height: 1.8; }
.ssb .ssb-sec p { font-size: 15px; color: var(--ssb-t); margin-bottom: 22px; line-height: 1.85; letter-spacing: -0.2px; text-align: justify; }
@container (max-width: 1024px) { .ssb .ssb-nav { left: 2cqw; } }
@container (max-width: 768px) { .ssb .ssb-nav { left: 0; } .ssb .ssb-main { padding-left: 50px; } }
@media (max-width: 640px) {
  .ssb.ssb-bd { padding: 16px; }
  .ssb.ssb-bd .ssb-screen { width: 100%; aspect-ratio: 9/16; max-height: calc(100dvh - 32px); }
  .ssb .ssb-head img { height: 260px; }
}
`;

const ease = (t: number) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);

export default function ScrollSpyBlog({
  sections = SCROLLSPY_SECTIONS,
  image = art(33, "landscape"),
  imageAlt = "Landscape print",
  caption = "A print workshop",
  background = "#ffffff", text = "#333333", heading = "#111",
  lineColor = "#e0e0e0", lineHover = "#999", lineActive = "#111", tooltipColor = "#555",
  scrollDuration = 1000, offset = 100, height = "100dvh",
  onNavigate, onSectionChange,
  backdrop = true, frameColor = "#f3f3f1", radius = 14,
  autoplay, autoplayIdle = 6000,
  className, style,
}: ScrollSpyBlogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const secRefs = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(sections[0]?.id ?? "");
  const [hov, setHov] = useState(-1);
  const touring = useRef(false);
  const anim = useRef(0);
  const cbs = useRef({ onNavigate, onSectionChange });
  cbs.current = { onNavigate, onSectionChange };
  const activeRef = useRef(active);
  const auto = autoplay ?? backdrop;



  // scrollspy: detection line one third down the scroller
  useEffect(() => {
    const sc = scrollRef.current; if (!sc) return;
    const update = () => {
      const pos = sc.scrollTop + sc.clientHeight / 3;
      let cur = "";
      secRefs.current.forEach((s, i) => { if (s && pos >= s.offsetTop && pos < s.offsetTop + s.offsetHeight) cur = sections[i].id; });
      if (sc.clientHeight + sc.scrollTop >= sc.scrollHeight - 50) cur = sections[sections.length - 1]?.id ?? cur;
      if (cur && cur !== activeRef.current) {
        activeRef.current = cur; setActive(cur);
        if (!touring.current) cbs.current.onSectionChange?.(cur);
      }
    };
    sc.addEventListener("scroll", update, { passive: true });
    update();
    return () => sc.removeEventListener("scroll", update);
  }, [sections]);

  const go = (i: number) => {
    const sc = scrollRef.current, el = secRefs.current[i]; if (!sc || !el) return;
    cancelAnimationFrame(anim.current);
    const target = Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, el.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - offset));
    const start = sc.scrollTop, dist = target - start;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { sc.scrollTop = target; return; }
    let t0 = 0;
    const step = (ts: number) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / scrollDuration, 1);
      sc.scrollTop = start + dist * ease(p);
      if (p < 1) anim.current = requestAnimationFrame(step); else sc.scrollTop = target;
    };
    anim.current = requestAnimationFrame(step);
  };

  useEffect(() => () => cancelAnimationFrame(anim.current), []);

  // demo tour: hover a line (tooltip), click it, move on
  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timers: number[] = [], idle = 0, stopped = false;
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const tour = (delay: number) => {
      clear();
      const order = [1, 2, 3, 4, 0];
      let t = delay;
      timers.push(window.setTimeout(() => { touring.current = true; }, t));
      order.forEach((i) => {
        timers.push(window.setTimeout(() => setHov(i), t));
        timers.push(window.setTimeout(() => { setHov(-1); go(i); }, t + 900));
        t += 3000;
      });
      timers.push(window.setTimeout(() => tour(1500), t));
    };
    const stop = (e: Event) => {
      if (!e.isTrusted) return;
      clear(); clearTimeout(idle); touring.current = false; setHov(-1);
      if (!stopped) { stopped = true; cancelAnimationFrame(anim.current); }
      idle = window.setTimeout(() => { stopped = false; tour(0); }, autoplayIdle);
    };
    const evs = ["pointerdown", "wheel", "touchstart", "keydown"];
    evs.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    tour(5500);
    return () => { clear(); clearTimeout(idle); touring.current = false; evs.forEach((e) => window.removeEventListener(e, stop)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, autoplayIdle, sections]);

  const vars = { "--ssb-l": lineColor, "--ssb-lh": lineHover, "--ssb-la": lineActive, "--ssb-tt": tooltipColor, "--ssb-t": text, "--ssb-h": heading } as CSSProperties;

  return (
    <div className={`ssb ${backdrop ? "ssb-bd" : "ssb-own"}${className ? " " + className : ""}`} style={{ ...(backdrop ? { background: frameColor } : null), ...vars, ...style }}>
      <style>{CSS}</style>
      <div className="ssb-screen" style={{ borderRadius: backdrop ? radius : 0, background, color: text, ...(backdrop ? null : { height }) }}>
        <div className="ssb-stage">
          <nav className="ssb-nav">
            {sections.map((s, i) => (
              <a key={s.id} href={`#${s.id}`} data-title={s.label} aria-label={s.label}
                className={`ssb-line${active === s.id ? " ssb-on" : ""}${hov === i ? " ssb-hov" : ""}`}
                onClick={(e) => { e.preventDefault(); go(i); if (!touring.current) cbs.current.onNavigate?.(s.id); }} />
            ))}
          </nav>
          <div className="ssb-scroll" ref={scrollRef}>
            <main className="ssb-main">
              <header className="ssb-head">
                {image ? <img src={image} alt={imageAlt} /> : null}
                {caption ? <div className="ssb-cap">{caption}</div> : null}
              </header>
              {sections.map((s, i) => (
                <section key={s.id} id={s.id} className="ssb-sec" ref={(el) => { secRefs.current[i] = el; }}>
                  <h2>{s.title}</h2>
                  {s.paragraphs.map((p, j) => <p key={j}>{p}</p>)}
                </section>
              ))}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
