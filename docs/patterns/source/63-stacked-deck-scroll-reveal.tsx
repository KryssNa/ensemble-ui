/** Adapted from Cue · MIT. See THIRD_PARTY.md. */
"use client";
import { art } from './art'
import { useEffect, useRef } from "react";



export type Tone = "1" | "2" | "3" | "4" | "5";

export type StackCard = {
  title:      string;
  index:      string;
  lede:       string;
  body:       string;
  ctaLabel:   string;
  ctaHref:    string;
  image:      string;
  imageAlt?:  string;
  tone:       Tone;
};

type Props = {
  introHint?:     string;
  outroHint?:     string;
  sectionTitle?:  string;
  cards?:         StackCard[];
};

const DEFAULT_CARDS: StackCard[] = [
  { title: "Dawn", index: "01", lede: "A study of the first hour.", body: "Several thin layers of ink build up a continuous tone.", ctaLabel: "Next print", ctaHref: "#ss-stack", image: art(24, "cover"), tone: "1" },
  { title: "Drift", index: "02", lede: "Tracking a moving edge.", body: "Each successive impression sits a little further from the centre.", ctaLabel: "Next print", ctaHref: "#ss-stack", image: art(27, "cover"), tone: "2" },
  { title: "Cinder", index: "03", lede: "A print in two passes.", body: "Ink left on the plate softens the edges of the second impression.", ctaLabel: "Next print", ctaHref: "#ss-stack", image: art(30, "cover"), tone: "3" },
  { title: "Halo", index: "04", lede: "Light through a paper screen.", body: "A small shift in the second plate creates a pale border.", ctaLabel: "Next print", ctaHref: "#ss-stack", image: art(33, "cover"), tone: "4" },
  { title: "Bloom", index: "05", lede: "The final proof.", body: "The last sheet keeps the texture of the roller and the grain of the paper.", ctaLabel: "Next print", ctaHref: "#ss-stack", image: art(36, "cover"), tone: "5" },
];

const PEEK = 42;
const SCALE_STEP = 0.045;

export default function StackScroll({
  introHint    = "Scroll down",
  outroHint    = "End · Scroll up to replay",
  sectionTitle = "Print archive",
  cards        = DEFAULT_CARDS,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stack = rootRef.current!.querySelector<HTMLElement>(".ss-stack")!;
    const nodes = Array.from(stack.querySelectorAll<HTMLElement>(".ss-card"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function update() {
      const y = -stack.parentElement!.getBoundingClientRect().top
      const cursor = Math.max(0, Math.min(nodes.length-1,y / innerHeight))
      nodes.forEach((node,i) => {
        const offset = i - (reduced.matches ? Math.round(cursor) : cursor)
        const depth = Math.max(0,offset), exit = Math.min(1,Math.max(0,-offset))
        node.style.zIndex = String(nodes.length-i)
        node.style.transformOrigin = "50% 0%"
        node.style.transform = `translateY(${depth*PEEK - exit*innerHeight*1.2}px) rotate(${-24*exit}deg) scale(${1-depth*SCALE_STEP})`
        node.style.opacity = exit >= 1 ? "0" : "1"
        node.inert = Math.round(cursor)!==i
      })
    }
    update()
    window.addEventListener("scroll",update,{passive:true})
    window.addEventListener("resize",update)
    return ()=>{window.removeEventListener("scroll",update);window.removeEventListener("resize",update)}
  }, [cards]);

  return (
    <div ref={rootRef}>
      <section className="ss-plain ss-plain--intro">
        <div className="ss-plain__inner">
          <span>{introHint}</span>
          <span className="ss-arrow">↓</span>
        </div>
      </section>

      <div style={{height:(cards.length+.35)*100+"vh"}}><section className="ss-stack" id="ss-stack">
        <div className="ss-stack__header"><h2>{sectionTitle}</h2></div>
        <div className="ss-stack__stage">
          <div className="ss-stack__deck">
            {cards.map((c, i) => (
              <article className="ss-card" data-tone={c.tone} key={i}>
                <div className="ss-card__content">
                  <div className="ss-card__top">
                    <h3 className="ss-card__title">{c.title}</h3>
                    <span className="ss-card__index">{c.index}</span>
                  </div>
                  <p className="ss-card__lede">{c.lede}</p>
                  <p className="ss-card__body">{c.body}</p>
                  <a className="ss-card__cta" href="#ss-stack" onClick={e=>{e.preventDefault();window.scrollTo({top:rootRef.current!.querySelector(".ss-plain")!.clientHeight + (i+1)*innerHeight,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"})}}>
                    {i===cards.length-1?"Finish":"Next print"}
                    <span className="ss-card__cta-arrow" aria-hidden="true">→</span>
                  </a>
                </div>
                <div className="ss-card__media">
                  <div className="ss-card__frame">
                    <img src={c.image} alt={c.imageAlt ?? c.title} referrerPolicy="no-referrer" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section></div>

      <section className="ss-plain ss-plain--outro" id="ss-outro">
        <div className="ss-plain__inner">
          <span className="ss-arrow">↑</span>
          <span>{outroHint}</span>
        </div>
      </section>

      <style>{`

        html, body { margin: 0; padding: 0; background: #ffffff; }
        html { scroll-behavior: auto; }

        .ss-card, .ss-plain, .ss-stack, .ss-stack * {
          box-sizing: border-box;
          font-family: "DM Sans", system-ui, sans-serif;
          -webkit-font-smoothing: antialiased;
        }

        .ss-plain {
          min-height: 15vh;
          display: grid;
          place-items: center;
          padding: 2rem;
          text-align: center;
          position: relative;
          overflow: hidden;
          background: #ffffff;
        }
        .ss-plain__inner {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #5c5c5c;
        }
        .ss-arrow { display: inline-block; animation: ss-nudge 1.8s ease-in-out infinite; }
        .ss-plain--outro .ss-arrow { animation: ss-nudgeUp 1.8s ease-in-out infinite; }
        @keyframes ss-nudge   { 0%,100% { transform: translateY(0); } 50% { transform: translateY(6px);  } }
        @keyframes ss-nudgeUp { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }

        .ss-stack {
          position: sticky;top:0;height:100vh;
          background: #121212;
          color: #fff;
          min-height: 100vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: clamp(1.75rem, 4vh, 2.75rem) 1.25rem clamp(2rem, 5vh, 3.5rem);
        }
        .ss-stack__header {
          flex-shrink: 0;
          text-align: center;
          z-index: 20;
          pointer-events: none;
          margin: 2rem 0 clamp(1.5rem, 5vh, 3.5rem);
        }
        .ss-stack__header h2 {
          font-family: "Instrument Serif", serif;
          font-size: clamp(1.75rem, 3.5vw, 2.5rem);
          font-weight: 400;
          margin: 0;
        }
        .ss-stack__stage { position: relative; width: min(1100px, 100%); flex: 0 0 auto; margin: auto 0; }
        .ss-stack__deck  { position: relative; width: 100%; height: min(62vh, 540px); }

        .ss-card {
          position: absolute;
          inset: 0;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: clamp(1rem, 3vw, 2.5rem);
          padding: clamp(1.25rem, 3vw, 2.25rem);
          border-radius: 2px;
          transform-origin: center top;
          will-change: transform;
          box-shadow: 0 18px 50px rgba(0,0,0,0.28);
        }
        .ss-card[data-tone="1"] { background: #d6ef4a; color: #141414; }
        .ss-card[data-tone="2"] { background: #f4f4f2; color: #141414; }
        .ss-card[data-tone="3"] { background: #6db5a8; color: #141414; }
        .ss-card[data-tone="4"] { background: #e8d5c4; color: #141414; }
        .ss-card[data-tone="5"] { background: #c8b8e8; color: #141414; }

        .ss-card__content { display: flex; flex-direction: column; min-width: 0; }
        .ss-card__top {
          display: flex; justify-content: space-between; align-items: flex-start;
          gap: 1rem; margin-bottom: 0.65rem;
        }
        .ss-card__title {
          font-family: "Instrument Serif", serif;
          font-size: clamp(2rem, 4.5vw, 3.4rem);
          line-height: 1;
          letter-spacing: -0.02em;
          margin: 0;
        }
        .ss-card__index {
          font-family: "Instrument Serif", serif;
          font-size: clamp(1.5rem, 3vw, 2.25rem);
          opacity: 0.35; line-height: 1; flex-shrink: 0;
        }
        .ss-card__lede { font-size: clamp(0.85rem, 1.4vw, 1rem);  line-height: 1.45; max-width: 28ch; opacity: 0.75; margin: 0 0 auto; }
        .ss-card__body { font-size: clamp(0.8rem,  1.2vw, 0.92rem); line-height: 1.55; max-width: 36ch; opacity: 0.85; margin: 1.5rem 0 1.25rem; }

        .ss-card__cta {
          display: inline-flex; align-items: center; gap: 0.75rem;
          align-self: flex-start;
          background: #111; color: #fff;
          text-decoration: none;
          font-size: 14px;
          padding: 0.55rem 0.55rem 0.55rem 1rem;
          transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .ss-card__cta:hover { transform: translateY(-1px); }
        .ss-card__cta-arrow {
          display: grid; place-items: center;
          width: 1.75rem; height: 1.75rem;
          background: #d6ef4a; color: #111;
          font-size: 0.95rem;
        }

        .ss-card__media { position: relative; min-height: 0; display: flex; justify-content: flex-end; align-items: stretch; }
        .ss-card__frame {
          width: 100%; height: 100%;
          overflow: hidden;
          background: #1a1a1a;
          box-shadow: 0 10px 28px rgba(0,0,0,0.14);
        }
        .ss-card__frame img {
          width: 100%; height: 100%;
          object-fit: cover;
          object-position: center;
          display: block;
          animation: ss-kenburns 12s ease-in-out infinite alternate;
        }
        @keyframes ss-kenburns {
          from { transform: scale(1);    }
          to   { transform: scale(1.08); }
        }

        @media (max-width: 768px) {
          .ss-stack__header { margin-bottom: clamp(1.75rem, 5vh, 2.75rem); }
          .ss-card {
            grid-template-columns: 1fr;
            grid-template-rows: minmax(0, 1fr) auto;
          }
          .ss-card__media { order: -1; height: 100%; }
          .ss-card__frame { width: 100%; height: 100%; aspect-ratio: auto; }
          .ss-card__body  { margin: 0.75rem 0 1rem; font-size: 14px; }
          .ss-card__lede  { font-size: 14px; }
          .ss-stack__deck { height: min(72vh, 620px); }
        }
        @media(max-height:650px) {
          .ss-stack { padding:10px }
          .ss-stack__header { margin:10px 0 }
          .ss-card { padding:14px;gap:10px }
          .ss-card__body {margin:5px 0}
          .ss-stack__deck {height:73vh}
        }
        @media(prefers-reduced-motion:reduce){.ss-arrow,.ss-card img{animation:none}}
      `}</style>
    </div>
  );
}
