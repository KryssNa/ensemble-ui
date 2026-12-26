/** Adapted from Cue · MIT. See THIRD_PARTY.md. */
"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";

type Tab = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
type Dot = "red" | "teal";
type IconName = "diamond" | "blocks" | "screen" | "sailboat" | "house" | "audio" | "snowflake";
/* icon: a built-in name, or your own SVG/HTML string */
type EventData = { icon: IconName | (string & {}); dot: Dot; title: string; desc: string };
/* startOffset = empty cells before day 1, activeDay = today (bold), events keyed by day number */
type TabData = { startOffset: number; days: number; activeDay: number; events: Record<number, EventData> };

export type PremiumCalendarTab = Tab;
export type PremiumCalendarEvent = EventData;
export type PremiumCalendarTabData = TabData;

const LOGO = {diamond:"M2 12 12 2l10 10-10 10Z",blocks:"M3 3h8v8H3zM13 13h8v8h-8zM3 13h8v8H3z",screen:"M6 3v18l15-9Z",audio:"M3 9h4v6H3zm7-6h4v18h-4zm7 3h4v12h-4z",house:"M12 2 2 8v12h20V8Z"};
const brand = (d: string, c: string) => `<svg viewBox="0 0 24 24" fill="${c}"><path d="${d}"/></svg>`;
const ICONS: Record<IconName, string> = {
  diamond: brand(LOGO.diamond, "currentColor"),
  blocks: brand(LOGO.blocks, "#ea4c89"),
  screen: brand(LOGO.screen, "#e50914"),
  audio: brand(LOGO.audio, "#1ed760"),
  house: brand(LOGO.house, "currentColor"),
  sailboat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18M12 3v15M12 4l7 11h-7M12 7l-5 8h5"/></svg>`,
  snowflake: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 6.5l2.5-2M9.5 19.5l2.5-2 2.5 2"/></svg>`,
};

const CALENDAR_DATA: Record<Tab, TabData> = {
  mon: { startOffset: 0, days: 31, activeDay: 5, events: {
    10: { icon: "blocks", dot: "red", title: "UI Review", desc: "Reviewing Monday designs and component architecture." },
    22: { icon: "house", dot: "teal", title: "Open house", desc: "Tour the studio and meet the team." } } },
  tue: { startOffset: 5, days: 28, activeDay: 12, events: {
    4: { icon: "diamond", dot: "teal", title: "GPT-5 Rumors", desc: "Checking for leaks and new AI agent frameworks." },
    15: { icon: "sailboat", dot: "teal", title: "Sailing Club", desc: "Evening race around the harbour buoys." } } },
  wed: { startOffset: 1, days: 31, activeDay: 30, events: {
    3: { icon: "diamond", dot: "teal", title: "Design handoff", desc: "Bring the final boards." },
    12: { icon: "blocks", dot: "red", title: "Design Critique", desc: "Weekly team sync on Dribbble portfolio updates." },
    15: { icon: "screen", dot: "teal", title: "Short film premiere", desc: "Doors open at seven." },
    16: { icon: "sailboat", dot: "teal", title: "Sailing Practice", desc: "Out on the water testing the new rig." },
    20: { icon: "house", dot: "teal", title: "Severance S2", desc: "New episode drops tonight." },
    25: { icon: "audio", dot: "teal", title: "Listening session", desc: "Review the sound mix." },
    28: { icon: "snowflake", dot: "red", title: "Winter Ski Trip", desc: "Flight leaves at 6:00 AM from Gate D." } } },
  thu: { startOffset: 3, days: 30, activeDay: 18, events: {
    8: { icon: "audio", dot: "teal", title: "Podcast Release", desc: "Listening to the new tech design podcast." },
    26: { icon: "screen", dot: "red", title: "Tech Documentary", desc: "Watching the new Silicon Valley documentary." } } },
  fri: { startOffset: 6, days: 31, activeDay: 2, events: {
    2: { icon: "blocks", dot: "teal", title: "Friday Push", desc: "Shipping the new UI components to production." },
    20: { icon: "snowflake", dot: "red", title: "Company Retreat", desc: "Ice skating and winter team building." } } },
  sat: { startOffset: 2, days: 30, activeDay: 10, events: {
    14: { icon: "house", dot: "teal", title: "Movie Marathon", desc: "The whole trilogy, extended editions." } } },
  sun: { startOffset: 4, days: 31, activeDay: 25, events: {
    9: { icon: "sailboat", dot: "teal", title: "Sailing Practice", desc: "Out on the water testing the new rig." },
    19: { icon: "diamond", dot: "red", title: "Side Project", desc: "Coding a new AI agent on a quiet Sunday." } } },
};

const TINT: Record<string, string> = { diamond: "#10a37f", blocks: "#ea4c89", screen: "#e50914", audio: "#1ed760", house: "#8e8e93", sailboat: "#0a84ff", snowflake: "#5ac8fa" };
const tintOf = (icon: string) => TINT[icon] ?? "#8e8e93";
const DAYNAME: Record<Tab, string> = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };

const TABS: Tab[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const iconHtml = (icon: string) => ICONS[icon as IconName] ?? icon;

export type PremiumCalendarProps = {
  data?: Record<Tab, TabData>;          // the month layout + events for each day-tab
  defaultTab?: Tab;                     // starting tab (uncontrolled) ("wed")
  tab?: Tab;                            // control the tab from outside instead
  onTabChange?: (tab: Tab) => void;
  defaultLight?: boolean;               // start in light mode (uncontrolled) (true)
  light?: boolean;                      // control light / dark from outside instead
  onLightChange?: (light: boolean) => void;
  onEventClick?: (event: EventData, day: number, tab: Tab) => void; // an event cell was opened
  onEventClose?: (event: EventData, day: number, tab: Tab) => void; // its card was closed
  tealColor?: string;                   // the teal unread dots
  redColor?: string;                    // the red unread dots
  width?: number;                       // card width, px (480)
  labels?: Partial<{ light: string; dark: string; close: string }>;
  backdrop?: boolean;                   // the grey demo page (true). Pass false in your app.
  autoplay?: boolean;                   // the demo tour (default: on with the backdrop)
  autoplayIdle?: number;                // ms after the last touch before the tour starts again (6000)
  className?: string;
  style?: CSSProperties;
};

export default function PremiumCalendar({
  data: calendarData = CALENDAR_DATA,
  defaultTab = "wed",
  tab: tabProp,
  onTabChange,
  defaultLight = true,
  light: lightProp,
  onLightChange,
  onEventClick,
  onEventClose,
  tealColor = "#0a9396",
  redColor = "#e5484d",
  width = 480,
  labels,
  backdrop = true,
  autoplay,
  autoplayIdle = 6000,
  className,
  style,
}: PremiumCalendarProps = {}) {
  const L = { light: "Light", dark: "Dark", close: "Close", ...labels };
  const [tabState, setTabState] = useState<Tab>(defaultTab);
  const [lightState, setLightState] = useState(defaultLight);
  const tab = tabProp ?? tabState;
  const isLight = lightProp ?? lightState;
  const touring = useRef(false);
  const [read, setRead] = useState<Record<string, true>>({});
  const [openEv, setOpenEv] = useState<{ ev: EventData; day: number; tab: Tab } | null>(null);
  const [phase, setPhase] = useState<"" | "in" | "out">("");

  const setTab = (t: Tab) => { if (tabProp === undefined) setTabState(t); if (!touring.current) onTabChange?.(t); };
  const setLight = (v: boolean) => { if (lightProp === undefined) setLightState(v); if (!touring.current) onLightChange?.(v); };

  const rootRef = useRef<HTMLDivElement>(null), cardRef = useRef<HTMLDivElement>(null), from = useRef<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  // FLIP: the card starts on the cell's box and grows to the centre of the calendar
  const box = (el: HTMLElement) => {
    const r = rootRef.current!.getBoundingClientRect(), b = el.getBoundingClientRect();
    return { left: b.left - r.left, top: b.top - r.top, width: b.width, height: b.height };
  };
  const target = () => {
    const r = rootRef.current!.getBoundingClientRect(), w = Math.min(340, r.width - 32), inner = cardRef.current?.firstElementChild as HTMLElement | null;
    if (inner) inner.style.width = w + "px";
    const h = inner ? inner.offsetHeight : 132;
    return { left: (r.width - w) / 2, top: (r.height - h) / 2, width: w, height: h };
  };
  const put = (b: { left: number; top: number; width: number; height: number }) => {
    const c = cardRef.current!; c.style.left = b.left + "px"; c.style.top = b.top + "px"; c.style.width = b.width + "px"; c.style.height = b.height + "px";
  };
  const open = (cell: HTMLElement, ev: EventData, day: number) => {
    if (timer.current) clearTimeout(timer.current);
    from.current = cell;
    setRead((m) => ({ ...m, [`${tab}-${day}`]: true }));
    setOpenEv({ ev, day, tab }); setPhase("");
    requestAnimationFrame(() => {
      const c = cardRef.current; if (!c) return;
      c.style.transition = "none"; put(box(cell));
      requestAnimationFrame(() => { c.style.transition = ""; put(target()); setPhase("in"); });
    });
    if (!touring.current) onEventClick?.(ev, day, tab);
  };
  const close = () => {
    if (!openEv) return;
    const cur = openEv; setPhase("out");
    if (from.current && from.current.isConnected) put(box(from.current));
    timer.current = setTimeout(() => { setOpenEv(null); setPhase(""); }, 460);
    if (!touring.current) onEventClose?.(cur.ev, cur.day, cur.tab);
  };
  const closeRef = useRef(close); closeRef.current = close;
  const openRef = useRef(open); openRef.current = open;
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k);
  }, []);

  // demo tour: switch to Wed, open two events, close them; the first real touch stops it
  const play = autoplay ?? false;
  const tabRef = useRef(setTab); tabRef.current = setTab;
  useEffect(() => {
    if (!play || typeof window === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let run = 0, idle = 0;
    const wait = (ms: number, me: number) => new Promise<void>((ok, no) => setTimeout(() => (me === run ? ok() : no()), ms));
    const cellOf = (day: number) => rootRef.current?.querySelector<HTMLElement>(`.pcal-cell[data-day="${day}"]`);
    const tour = async () => {
      const me = ++run; touring.current = true;
      try {
        await wait(5500, me); tabRef.current("fri"); await wait(1300, me); tabRef.current("wed"); await wait(1100, me);
        setRead({});
        for (const day of [15, 28]) {
          const el = cellOf(day), ev = calendarData.wed.events[day];
          if (el && ev) { openRef.current(el, ev, day); await wait(2400, me); closeRef.current(); await wait(1200, me); }
        }
        await wait(1600, me); touring.current = false; tour();
      } catch { /* stopped */ }
    };
    const stop = (e: Event) => { if (!e.isTrusted) return; run++; touring.current = false; clearTimeout(idle); idle = window.setTimeout(tour, autoplayIdle); };
    tour();
    const evs = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    evs.forEach((ev) => window.addEventListener(ev, stop, { capture: true, passive: true }));
    return () => { run++; touring.current = false; clearTimeout(idle); evs.forEach((ev) => window.removeEventListener(ev, stop, { capture: true } as EventListenerOptions)); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, autoplayIdle]);

  const data = calendarData[tab];
  const ti = TABS.indexOf(tab);
  const vars = { "--pc-teal": tealColor, "--pc-red": redColor, "--pc-w": `${width}px` } as CSSProperties;

  const card = (
    <div ref={rootRef} className={"pcal" + (isLight ? "" : " pcal-dark") + (backdrop ? "" : " " + (className || ""))} style={{ ...vars, ...(backdrop ? null : style) }}>
      <div className="pcal-top">
        <div className="pcal-tabs" role="tablist">
          <span className="pcal-thumb" style={{ transform: `translateX(${ti * 100}%)` }} />
          {TABS.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={"pcal-tab" + (tab === t ? " on" : "")} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <button type="button" className="pcal-theme" onClick={() => setLight(!isLight)}>{isLight ? L.dark : L.light}</button>
      </div>

      <div className="pcal-grid" key={tab}>
        {Array.from({ length: data.startOffset + data.days > 35 ? 42 : 35 }).map((_, i) => {
          const empty = i < data.startOffset || i >= data.startOffset + data.days;
          const day = empty ? 0 : i - data.startOffset + 1;
          const ev = empty ? undefined : data.events[day];
          const cls = ["pcal-cell", empty ? "empty" : "", !empty && day === data.activeDay ? "today" : "", ev ? "has-ev" : ""].filter(Boolean).join(" ");
          const inner = <>
            {!empty && <span className="pcal-num">{day}</span>}
            {ev && <span className="pcal-ic" dangerouslySetInnerHTML={{ __html: iconHtml(ev.icon) }} />}
            {ev && !read[`${tab}-${day}`] && <i className={"pcal-dot " + ev.dot} />}
          </>;
          const tint = ev ? ({ "--tint": tintOf(ev.icon) } as CSSProperties) : null;
          return ev
            ? <button key={i} type="button" data-day={day} className={cls} style={{ "--i": i, ...tint } as CSSProperties} aria-label={`${ev.title}, ${day}`} onClick={(e) => open(e.currentTarget, ev, day)}>{inner}</button>
            : <div key={i} data-day={day || undefined} className={cls} style={{ "--i": i } as CSSProperties}>{inner}</div>;
        })}
      </div>

      <div className={"pcal-veil" + (phase === "in" ? " on" : "")} onClick={close} />
      {openEv && (
        <div ref={cardRef} className={"pcal-card" + (phase === "in" ? " on" : "")} role="dialog" aria-label={openEv.ev.title} style={{ "--tint": tintOf(openEv.ev.icon) } as CSSProperties}>
          <div className="pcal-card-in">
            <div className="pcal-card-hd">
              <span className="pcal-card-ic" dangerouslySetInnerHTML={{ __html: iconHtml(openEv.ev.icon) }} />
              <button type="button" className="pcal-x" aria-label={L.close} onClick={close}>
                <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
              </button>
            </div>
            <span className="pcal-card-d">{DAYNAME[openEv.tab]} {openEv.day}</span>
            <span className="pcal-card-t">{openEv.ev.title}</span>
            <p className="pcal-card-b">{openEv.ev.desc}</p>
          </div>
        </div>
      )}
      <style>{CSS}</style>
    </div>
  );
  return backdrop
    ? <div className={"pcal-page" + (isLight ? "" : " pcal-page-dark") + (className ? " " + className : "")} style={style}>{card}</div>
    : card;
}

const CSS = `/* kit-shield: undo Tailwind preflight inside the component (Kit) */
:where(.pcal, .pcal-page) { line-height: normal; -webkit-text-size-adjust: auto; }
:where(.pcal) :where(*), :where(.pcal) :where(*)::before, :where(.pcal) :where(*)::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
:where(.pcal) :where(button) { font: inherit; color: inherit; background: none; cursor: pointer; appearance: none; }
:where(.pcal) :where(svg) { display: block; }

.pcal-page { box-sizing: border-box; width: 100%; min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; padding: 32px 16px; background: #f3f3f1; transition: background-color 300ms cubic-bezier(0.22, 1, 0.36, 1); }
.pcal-page.pcal-page-dark { background: #0b0b0c; }
.pcal { --bg: #ffffff; --ink: #1d1d1f; --muted: #86868b; --soft: #c7c7cc; --line: rgba(0,0,0,.07); --tabs: rgba(0,0,0,.045); --thumb: #ffffff; --blue: #0071e3;
  box-sizing: border-box; position: relative; width: min(var(--pc-w), 100%); padding: 20px 18px 18px; border-radius: 26px; background: var(--bg); box-shadow: inset 0 0 0 1px var(--line); overflow: hidden; isolation: isolate;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; color: var(--ink); -webkit-font-smoothing: antialiased; transition: background-color 300ms cubic-bezier(0.22, 1, 0.36, 1), color 300ms cubic-bezier(0.22, 1, 0.36, 1); }
.pcal.pcal-dark { --bg: #1c1c1e; --ink: #f5f5f7; --muted: #98989d; --soft: #48484a; --line: rgba(255,255,255,.08); --tabs: rgba(255,255,255,.06); --thumb: #3a3a3c; --blue: #0a84ff; }

.pcal .pcal-top { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; }
.pcal .pcal-tabs { position: relative; flex: 1; display: grid; grid-template-columns: repeat(7, 1fr); padding: 3px; border-radius: 999px; background: var(--tabs); }
.pcal .pcal-thumb { position: absolute; top: 3px; bottom: 3px; left: 3px; width: calc((100% - 6px) / 7); border-radius: 999px; background: var(--thumb); box-shadow: inset 0 0 0 1px var(--line); transition: transform 500ms cubic-bezier(0.22, 1, 0.36, 1), background-color 300ms cubic-bezier(0.22, 1, 0.36, 1); }
.pcal .pcal-tab { position: relative; z-index: 1; height: 30px; border-radius: 999px; font: 500 14px/1 Inter, sans-serif; letter-spacing: -.003em; color: var(--muted); transition: color 200ms cubic-bezier(0.22, 1, 0.36, 1); }
@media (hover: hover) { .pcal .pcal-tab:hover { color: var(--ink); } }
.pcal .pcal-tab.on { color: var(--ink); }
.pcal .pcal-theme { flex: none; height: 36px; padding: 0 4px; font: 400 14px/1 Inter, sans-serif; color: var(--muted); transition: color 200ms cubic-bezier(0.22, 1, 0.36, 1); }
@media (hover: hover) { .pcal .pcal-theme:hover { color: var(--ink); } }

.pcal .pcal-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
.pcal .pcal-cell { position: relative; aspect-ratio: 1 / 1.08; border-radius: 14px; display: block; text-align: left;
  animation: pcal-in .55s cubic-bezier(.22,1,.36,1) backwards; animation-delay: calc(var(--i) * 8ms); transition: background-color 200ms cubic-bezier(0.22, 1, 0.36, 1), transform 300ms cubic-bezier(0.22, 1, 0.36, 1); }
@keyframes pcal-in { from { opacity: 0; transform: translateY(5px); } }
.pcal .pcal-num { position: absolute; top: 8px; left: 8px; display: grid; place-items: center; min-width: 22px; height: 22px; padding: 0 5px; border-radius: 999px; font: 400 14px/1 Inter, sans-serif; color: var(--ink); font-variant-numeric: tabular-nums; transition: color 300ms cubic-bezier(0.22, 1, 0.36, 1); }
.pcal .pcal-cell.today .pcal-num { background: var(--blue); color: #fff; font-weight: 500; }
.pcal .pcal-cell.has-ev { cursor: pointer; background: color-mix(in srgb, var(--tint) 9%, transparent); }
.pcal.pcal-dark .pcal-cell.has-ev { background: color-mix(in srgb, var(--tint) 16%, transparent); }
@media (hover: hover) { .pcal .pcal-cell.has-ev:hover { background: color-mix(in srgb, var(--tint) 15%, transparent); transform: translateY(-2px); } .pcal.pcal-dark .pcal-cell.has-ev:hover { background: color-mix(in srgb, var(--tint) 24%, transparent); } }
.pcal .pcal-cell.has-ev:active { transform: scale(0.95); }
.pcal .pcal-cell:focus-visible { outline: 3px solid rgba(0,125,250,.6); outline-offset: 2px; }
.pcal .pcal-ic { position: absolute; right: 8px; bottom: 8px; width: 34%; height: 34%; max-width: 20px; max-height: 20px; color: var(--ink); pointer-events: none; transition: transform 300ms cubic-bezier(0.22, 1, 0.36, 1); }
@media (hover: hover) { .pcal .pcal-cell.has-ev:hover .pcal-ic { transform: scale(1.12) rotate(-4deg); } }
.pcal .pcal-ic svg { width: 100%; height: 100%; }
.pcal .pcal-dot { position: absolute; top: 9px; right: 9px; width: 6px; height: 6px; border-radius: 50%; animation: pcal-dot .3s ease backwards; }
@keyframes pcal-dot { from { transform: scale(0); } }
.pcal .pcal-dot.teal { background: var(--pc-teal); }
.pcal .pcal-dot.red { background: var(--pc-red); }

.pcal .pcal-veil { position: absolute; inset: 0; z-index: 4; background: color-mix(in srgb, var(--bg) 60%, transparent); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); opacity: 0; pointer-events: none; transition: opacity 500ms cubic-bezier(0.22, 1, 0.36, 1); }
.pcal .pcal-veil.on { opacity: 1; pointer-events: auto; }
.pcal .pcal-card { position: absolute; z-index: 5; border-radius: 14px; overflow: hidden; background: linear-gradient(180deg, color-mix(in srgb, var(--tint) 14%, var(--bg)) 0%, var(--bg) 70%); box-shadow: inset 0 0 0 1px var(--line);
  transition: left 500ms cubic-bezier(0.22, 1, 0.36, 1), top 500ms cubic-bezier(0.22, 1, 0.36, 1), width 500ms cubic-bezier(0.22, 1, 0.36, 1), height 500ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 500ms cubic-bezier(0.22, 1, 0.36, 1); }
.pcal .pcal-card.on { border-radius: 24px; }
.pcal .pcal-card-in { width: 340px; padding: 18px 20px 20px; display: flex; flex-direction: column; opacity: 0; transform: translateY(6px); transition: opacity 200ms cubic-bezier(0.22, 1, 0.36, 1), transform 200ms cubic-bezier(0.22, 1, 0.36, 1); }
.pcal .pcal-card.on .pcal-card-in { opacity: 1; transform: none; transition: opacity .35s ease .18s, transform .5s cubic-bezier(.22,1,.36,1) .18s; }
.pcal .pcal-card-hd { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 18px; }
.pcal .pcal-card-ic { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 13px; background: var(--bg); box-shadow: inset 0 0 0 1px var(--line); color: var(--ink); }
.pcal .pcal-card-ic svg { width: 22px; height: 22px; }
.pcal .pcal-card-d { font: 500 14px/1 Inter, sans-serif; color: color-mix(in srgb, var(--tint) 65%, var(--ink)); margin-bottom: 7px; }
.pcal .pcal-card-t { font: 400 20px/1.2 Inter, sans-serif; letter-spacing: -.02em; color: var(--ink); }
.pcal .pcal-x { width: 28px; height: 28px; flex: none; display: grid; place-items: center; border-radius: 50%; color: var(--muted); background: var(--tabs); transition: color 200ms cubic-bezier(0.22, 1, 0.36, 1), transform 300ms cubic-bezier(0.22, 1, 0.36, 1); }
.pcal .pcal-x path { fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; }
@media (hover: hover) { .pcal .pcal-x:hover { color: var(--ink); transform: rotate(90deg); } }
.pcal .pcal-x:focus-visible, .pcal .pcal-tab:focus-visible, .pcal .pcal-theme:focus-visible { outline: 3px solid rgba(0,125,250,.6); outline-offset: 1px; }
.pcal .pcal-card-b { margin-top: 8px; font: 400 14px/1.5 Inter, sans-serif; color: var(--muted); }
@media (max-width: 480px) { .pcal { padding: 16px 12px 12px; border-radius: 22px; } .pcal .pcal-tab { font-size: 14px; } .pcal .pcal-num { top: 4px; left: 4px; font-size: 14px; min-width: 20px; height: 20px; } .pcal .pcal-dot { top: 6px; right: 6px; } .pcal .pcal-ic { right: 5px; bottom: 5px; } }

@media (prefers-reduced-motion: reduce) { .pcal *, .pcal *::before { animation: none !important; transition: none !important; } }
`;
