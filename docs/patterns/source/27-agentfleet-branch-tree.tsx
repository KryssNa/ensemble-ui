/** Adapted from Cue · MIT. See THIRD_PARTY.md. */
"use client";
import { art } from './art'
import React, { useEffect, useRef } from "react"

export type AgentStatus = "idle" | "work" | "ask" | "done"
export type Rules = { spend?: 0 | 1; email?: 0 | 1; delete?: 0 | 1; push?: 0 | 1; pay?: 0 | 1; post?: 0 | 1; [key: string]: 0 | 1 | undefined }
export type Agent = {
  id: string; name: string
  /** What it does, one line. */
  role: string
  /** A key of `providers`. */
  prov: string
  /** Index into that provider's models. */
  model: number
  /** Spend limit in dollars. */
  limit: number
  /** Which "Ask me before" rules are on. */
  ask?: Rules
  /** Your own rules, in your words. */
  custom?: string[]
  /** State (send these back when `simulate={false}`). */
  st?: AgentStatus
  spent?: number
  /** Seconds worked. */
  t?: number
  /** The question shown with Skip / Approve when st is "ask". */
  why?: string
}
export type Provider = {
  /** Name shown in the dropdown. */
  n: string
  /** Brand colour, used in the spend ring. */
  c: string
  /** Image URL of the real logo. Built in for cedar, coral, river, fern, birch, plum. */
  logo?: string
  /** Black logo that turns white in dark mode. */
  mono?: 0 | 1
  /** [model name, $ per million words out]. 0 = free (runs locally). */
  models: [string, number][]
}
type Tone = Partial<Record<"page" | "card" | "ink" | "muted" | "soft" | "line" | "fill" | "accent" | "warn" | "red" | "sf", string>>

export type AgentFleetProps = {
  agents?: Agent[]
  providers?: Record<string, Provider>
  /** [key, label] for the "Ask me before" presets. */
  rules?: [string, string][]
  /** Whole fleet budget in dollars. */
  budget?: number
  /** Part of the budget kept for the lead agent. */
  leadBudget?: number
  goal?: string
  goalNote?: string
  /** On (default): Run plays a demo run. Off: Run / Stop / Approve only call your callbacks; states come from `agents`. */
  simulate?: boolean
  onRun?: (agents: Agent[]) => void
  onStop?: (agents: Agent[]) => void
  /** ok = Approve (true) or Skip (false). */
  onApprove?: (agent: Agent, ok: boolean) => void
  /** Any edit: name, job, provider, model, limit, rules, add, remove. */
  onChange?: (agents: Agent[]) => void
  onAdd?: (agent: Agent) => void
  onRemove?: (agent: Agent) => void
  /** Everything merged. total = dollars spent. */
  onDone?: (agents: Agent[], total: number) => void
  onThemeChange?: (theme: "light" | "dark") => void
  text?: Partial<typeof TEXT>
  theme?: "light" | "dark"
  /** The small Dark / Light text button in the top bar. */
  themeSwitch?: boolean
  colors?: { light?: Tone; dark?: Tone }
  /** Height of the card with `backdrop={false}`. */
  height?: number
  /** Default: on in the demo, off with `backdrop={false}`. */
  autoplay?: boolean
  autoplayIdle?: number
  /** The white demo page around the card. Pass false in your app. */
  backdrop?: boolean
  fontFamily?: string
  loadFont?: boolean
  className?: string
  style?: React.CSSProperties
}

export const TEXT = { run: "Run fleet", stop: "Stop", reset: "Reset layout", dark: "Dark", light: "Light" }

const L = (k:string) => art(1+k.charCodeAt(2)%30,'avatar')

export const DEMO_PROVIDERS: Record<string, Provider> = {
  cedar: { n: "Cedar", c: "#d97757", logo: L("cedar"), models: [["Full", 15], ["Standard", 3], ["Mini", 1]] },
  coral: { n: "Coral", mono: 1, c: "#10a37f", logo: L("coral"), models: [["C5", 10], ["C5 mini", 2]] },
  river: { n: "River", c: "#4285f4", logo: L("river"), models: [["Pro", 10], ["Flash", 0.6]] },
  fern: { n: "Fern", mono: 1, c: "#8e8e93", logo: L("fern"), models: [["Fern 4", 15], ["Fern mini", 0.5]] },
  birch: { n: "Birch", c: "#fa520f", logo: L("birch"), models: [["Large", 6], ["Small", 0.3]] },
  plum: { n: "Plum", c: "#0467df", logo: L("plum"), models: [["Plum 4", 0]] },
}
export const DEMO_RULES: [string, string][] = [["spend", "Over $1 a step"], ["email", "Sending email"], ["delete", "Deleting files"], ["push", "Pushing code"], ["pay", "Paying"], ["post", "Posting"]]
export const DEMO_AGENTS: Agent[] = [
  { id: "a1", name: "Research", role: "Finds 20 people who wrote about AI tools", prov: "river", model: 0, limit: 2, ask: { spend: 1, pay: 1 } },
  { id: "a2", name: "Writer", role: "Writes the launch post and three replies", prov: "cedar", model: 1, limit: 2, ask: { email: 1, post: 1 } },
  { id: "a3", name: "Designer", role: "Makes the cover image in two sizes", prov: "coral", model: 0, limit: 3, ask: { spend: 1, pay: 1 } },
]

const CSS_TEXT = `.afl{--page:#fff;--card:#fff;--cv:#fafafb;--ink:#1d1d1f;--muted:#6e6e73;--soft:#a1a1a6;--line:#ebebef;--line2:#d2d2d7;--trk:#cfcfd5;--fill:#f5f5f7;--fill2:#e8e8ed;--accent:#0071e3;--accent-h:#0077ed;--accent-a:#006edb;--warn:#b25000;--ok:#1d1d1f;--red:#d70015;--sf:#f3f3f5;--edge:inset 0 1px 0 #fff,inset 0 -1px 0 rgb(0 0 0/.05);--edge-soft:inset 0 1px 0 rgb(255 255 255/.7),inset 0 -1px 0 rgb(0 0 0/.035)}
.afl.dark{--page:#000;--card:#161617;--cv:#121213;--ink:#f5f5f7;--muted:#a1a1a6;--soft:#6e6e73;--line:#262628;--line2:#3a3a3d;--trk:#333336;--fill:#1d1d1f;--fill2:#2a2a2d;--accent:#0a84ff;--accent-h:#2e95ff;--accent-a:#0071e3;--warn:#ff9f0a;--ok:#f5f5f7;--red:#ff453a;--sf:#111112;--edge:inset 0 1px 0 rgb(255 255 255/.07),inset 0 -1px 0 rgb(0 0 0/.35);--edge-soft:inset 0 1px 0 rgb(255 255 255/.04),inset 0 -1px 0 rgb(0 0 0/.3)}
*{box-sizing:border-box}
.afl{font:400 14px/1.43 var(--ff);letter-spacing:-.006em;color:var(--ink);-webkit-font-smoothing:antialiased;text-align:left;container:afl/inline-size}.afl.demo{background:var(--page);min-height:100dvh;display:grid;place-items:center;overflow:hidden}
.afl.swap *{transition:none!important}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
button:focus-visible,input:focus-visible,textarea:focus-visible,[tabindex]:focus-visible{outline:4px solid rgba(0,125,250,.6);outline-offset:2px}
#app{width:100%;height:var(--h);background:var(--sf);border:1px solid var(--line);border-radius:22px;overflow:hidden;display:grid;grid-template-rows:auto 1fr}
.top{display:flex;align-items:center;gap:20px;padding:20px 20px 18px 26px}
.ttl{min-width:0}.ttl b{display:block;font-weight:500;font-size:17px;letter-spacing:-.015em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ttl span{font-size:14px;color:var(--muted)}
.bud{margin-left:auto;display:flex;align-items:center;gap:12px;font-variant-numeric:tabular-nums}
.bud .v{font-size:14px;color:var(--muted);white-space:nowrap}.bud .v em{font-style:normal;color:var(--ink);font-weight:500;font-size:15px}
.ring{width:24px;height:24px;transform:rotate(-90deg);flex:none}.ring circle{fill:none;stroke-width:3.2}.ring .bg{stroke:var(--fill2)}.ring .sg{transition:stroke-dasharray .3s,stroke-dashoffset .3s}
.thm{font-size:14px;color:var(--muted);padding:6px 8px;border-radius:8px}@media(hover:hover){.thm:hover{color:var(--ink)}}
.run{height:36px;padding:0 18px;white-space:nowrap;flex:none;border-radius:980px;background:var(--accent);color:#fff;font-weight:500;display:inline-flex;align-items:center;gap:8px;transition:background .2s,transform .16s}
@media(hover:hover){.run:hover{background:var(--accent-h)}}.run:active{transform:scale(.95);background:var(--accent-a)}.run.stop{background:var(--fill2);color:var(--ink)}
.spin{width:14px;height:14px;border-radius:50%;border:2px solid var(--line2);border-top-color:var(--ink);animation:sp .8s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}
/* canvas */
.cv{position:relative;background:transparent;overflow:hidden}
svg.br{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.p{fill:none;stroke:var(--trk);stroke-width:1.5;stroke-linecap:round;transition:stroke .3s}
.p.done{stroke:var(--ink)}.p.ask{stroke:var(--warn)}
.fl{fill:none;stroke:var(--accent);stroke-width:2;stroke-linecap:round;stroke-dasharray:140 860;stroke-dashoffset:1000;opacity:0;transition:opacity .3s}.fl.on{opacity:1;animation:fl 1.6s cubic-bezier(.45,0,.55,1) infinite}@keyframes fl{to{stroke-dashoffset:0}}
.p.work{stroke:rgba(0,113,227,.28)}.afl.dark .p.work{stroke:rgba(10,132,255,.35)}
.gate{fill:var(--sf);stroke:var(--warn);stroke-width:2}
/* hubs: goal, lead and ship are small cards like the agents, no dots */
.hub{position:absolute;transform:translate(0,-50%);display:flex;align-items:center;gap:10px;padding:10px 14px 10px 10px;border-radius:14px;background:var(--card);box-shadow:var(--edge);white-space:nowrap;transition:border-color .3s}
.hub .lg{width:30px;height:30px;border-radius:9px}.hub .lg img{width:15px;height:15px}
.hub b{display:block;font-weight:500;font-size:14px}.hub small{display:block;font-size:14px;color:var(--muted)}
.hub.goal{padding-left:14px}.hub.goal b{font-size:15px}
.hub .ic svg{width:16px;height:16px}.hub .ic{width:30px;height:30px;border-radius:9px;border:1px solid var(--line);display:grid;place-items:center;color:var(--soft);transition:color .3s,border-color .3s}
.hub.on .ic{color:#3aa565;border:1px solid rgba(58,165,101,.24);background:linear-gradient(180deg,#f3fbf6,#e5f5eb);box-shadow:inset 0 1px 0 rgb(255 255 255/.75)}.hub.on small{color:#3aa565}.afl.dark .hub.on .ic{color:#34c759;background:rgba(52,199,89,.16)}.afl.dark .hub.on small{color:#34c759}
.hub.work small{color:var(--accent)}
.addb{position:absolute;transform:translate(0,0);width:290px;height:40px;border-radius:12px;color:var(--muted);font-size:14px;display:flex;align-items:center;justify-content:center;gap:6px;transition:color .2s,background .2s}
@media(hover:hover){.addb:hover{color:var(--ink);background:var(--fill)}.addb:hover svg{transform:rotate(90deg)}}
.addb svg{transition:transform .32s cubic-bezier(.34,1.56,.64,1)}
/* agent cards */
.nd{position:absolute;transform:translate(0,-50%);width:290px;text-align:left;padding:12px 14px 12px;border-radius:16px;background:var(--card);border:1px solid transparent;box-shadow:var(--edge);cursor:pointer;transition:border-color .2s,opacity .3s,transform .32s cubic-bezier(.34,1.56,.64,1);}
@keyframes nin{from{opacity:0;transform:translate(-8px,-50%)}}.nd.new{animation:nin .45s cubic-bezier(.2,.9,.25,1) both}
/* digits roll up from below with a little blur when they change */
.num{display:inline-flex;font-variant-numeric:tabular-nums}.dg{display:inline-block}.dg.in{animation:dgin .34s cubic-bezier(.2,.9,.25,1) both}
@keyframes dgin{from{transform:translateY(55%);filter:blur(3px);opacity:0}}@media(prefers-reduced-motion:reduce){.dg.in{animation:none}}
@media(hover:hover){.nd:hover{border-color:var(--line2)}}.nd:active{transform:translate(0,-50%) scale(.95)}
.nd.sel{border-color:var(--ink)}.nd.ask{border-color:var(--warn)}
.cv.focus .nd:not(.sel):not(.ask){opacity:.45}
.r1{display:flex;align-items:center;gap:10px}
.lg{width:34px;height:34px;border-radius:10px;border:1px solid var(--line);display:grid;place-items:center;flex:none}.lg img{width:17px;height:17px}
.afl.dark img.mono{filter:invert(1)}
.who{flex:1;min-width:0}.who b{display:block;font-weight:500;font-size:15px;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.who small{display:block;font-size:14px;color:var(--soft)}
.st{--c:#6e6e73;display:inline-flex;align-items:center;gap:5px;height:21px;padding:0 8px 0 5px;gap:4px;border-radius:999px;font-size:14px;font-weight:500;white-space:nowrap;align-self:flex-start;color:var(--c);
 background:linear-gradient(180deg,color-mix(in srgb,var(--c) 6%,#fff),color-mix(in srgb,var(--c) 13%,#fff));border:1px solid color-mix(in srgb,var(--c) 24%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255/.75),inset 0 -1px 0 color-mix(in srgb,var(--c) 10%,transparent);transition:color .3s,border-color .3s}
.st svg{width:12px;height:12px;flex:none}
.st.work{--c:#2f7fe0}.st.ask{--c:#d27a1e}.st.done{--c:#3aa565}
.afl.dark .st{background:linear-gradient(180deg,color-mix(in srgb,var(--c) 22%,#161617),color-mix(in srgb,var(--c) 14%,#161617));border-color:color-mix(in srgb,var(--c) 40%,transparent);box-shadow:inset 0 1px 0 rgb(255 255 255/.08)}
.afl.dark .st{--c:#a1a1a6}.afl.dark .st.work{--c:#409cff}.afl.dark .st.ask{--c:#ff9f0a}.afl.dark .st.done{--c:#34c759}
.hub .st{margin-top:0}
.job1{margin-top:10px;font-size:14px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r3{display:flex;align-items:center;gap:10px;margin-top:8px;font-size:14px;color:var(--muted);font-variant-numeric:tabular-nums}
.r3 b{font-weight:500;color:var(--ink)}.r3 .bar{flex:1;height:3px;border-radius:2px;background:var(--fill2);overflow:hidden}.r3 .bar i{display:block;height:100%;background:var(--ink);transition:width .25s}
.nd.ask .r3 .bar i{background:var(--warn)}
.q{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:6px;margin-top:10px;padding-top:10px;border-top:1px solid var(--line);overflow:hidden;max-height:76px;animation:qin .55s cubic-bezier(.45,0,.2,1) both}.q.out{animation:qout .34s cubic-bezier(.4,0,.2,1) both;pointer-events:none}@keyframes qin{from{max-height:0;opacity:0;margin-top:0;padding-top:0;border-top-color:transparent;transform:translateY(-4px)}}@keyframes qout{to{max-height:0;opacity:0;margin-top:0;padding-top:0;border-top-color:transparent}}
.q .qt{flex:1 0 100%;font-size:14px;color:var(--warn);margin-bottom:2px}
.q .btn{display:inline-flex;align-items:center}
.btn{height:28px;padding:0 12px;border-radius:980px;font-weight:500;font-size:14px;background:var(--fill2);transition:background .2s,transform .16s}.btn.blue{background:var(--accent);color:#fff}.btn:active{transform:scale(.95)}
/* popover: settings open right on the agent, no side panel */
.pop{position:absolute;z-index:9;width:320px;background:var(--card);border:1px solid var(--line);box-shadow:var(--edge-soft);border-radius:18px;padding:14px 14px 12px;opacity:0;transform:translateY(-6px) scale(.98);pointer-events:none;transition:opacity .18s,transform .3s cubic-bezier(.2,.9,.25,1)}
.pop.on{opacity:1;transform:none;pointer-events:auto}.pop{overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}.pop::-webkit-scrollbar{display:none}
.pop .hd{display:flex;align-items:center;gap:10px}.pop .hd .lg{width:32px;height:32px;border-radius:10px;background:var(--fill);display:grid;place-items:center;flex:none}.pop .hd .lg img{width:16px;height:16px}
.pop .hd input{flex:1;min-width:0;border:0;background:none;font:500 15px/1.3 Inter,sans-serif;letter-spacing:-.01em;color:var(--ink);padding:3px 6px;margin-left:-6px;border-radius:7px}
.pop .hd input:focus{outline:none;background:var(--fill)}
.x{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:var(--soft);transition:transform .32s cubic-bezier(.34,1.56,.64,1),background .2s}@media(hover:hover){.x:hover{background:var(--fill);color:var(--ink);transform:rotate(90deg)}}
.job{display:block;width:calc(100% + 12px);margin:0 -6px;border:0;border-radius:7px;padding:3px 6px;font:400 14px/1.45 Inter,sans-serif;color:var(--muted);background:none;resize:none;height:24px;overflow:hidden}
.job:focus{outline:none;background:var(--fill);color:var(--ink)}
.lb{font-size:14px;color:var(--soft);margin:12px 2px 5px;display:flex;justify-content:space-between;align-items:baseline}.lb em{font-style:normal;color:var(--ink);font-weight:500;font-size:14px;font-variant-numeric:tabular-nums}
.dds{display:grid;grid-template-columns:1.15fr 1fr;gap:6px}.dd{position:relative}
.ddb{width:100%;height:36px;display:flex;align-items:center;gap:8px;padding:0 10px;border-radius:10px;background:var(--fill);font-size:14px;color:var(--ink);text-align:left;transition:background .2s}
@media(hover:hover){.ddb:hover{background:var(--fill2)}}.ddb .t{flex:1;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ddb .ic img,.ddi .ic img{width:16px;height:16px;display:block}
.ddb .cv2{color:var(--soft);transition:transform .25s cubic-bezier(.2,.9,.25,1)}.dd.open .ddb .cv2{transform:rotate(180deg)}
.ddm{position:absolute;left:0;right:0;top:40px;z-index:3;background:var(--card);border:1px solid var(--line2);border-radius:12px;padding:4px;opacity:0;transform:translateY(-4px) scale(.98);transform-origin:top;pointer-events:none;transition:opacity .15s,transform .25s cubic-bezier(.2,.9,.25,1)}
.dd:nth-child(2) .ddm{left:auto;min-width:100%}.dd.open .ddm{opacity:1;transform:none;pointer-events:auto}
.ddi{width:100%;height:32px;display:flex;align-items:center;gap:8px;padding:0 8px;border-radius:8px;font-size:14px;color:var(--ink);text-align:left}
@media(hover:hover){.ddi:hover{background:var(--fill)}}.ddi .t{flex:1;white-space:nowrap}.ddi .pr{font-size:14px;color:var(--soft);font-variant-numeric:tabular-nums}.ddi .tk2{color:var(--accent);flex:none}
.seg{display:flex;background:var(--fill);border-radius:10px;padding:2px;position:relative}.seg+.seg{margin-top:6px}
.seg button{flex:1;height:30px;border-radius:8px;font-size:14px;color:var(--muted);position:relative;z-index:1;transition:color .2s,opacity .2s;display:grid;place-items:center}.seg button[aria-pressed=true]{color:var(--ink);font-weight:500}
.seg .pv img{width:16px;height:16px;transition:transform .32s cubic-bezier(.34,1.56,.64,1)}.seg .pv[aria-pressed=false] img{opacity:.55;filter:saturate(.4)}@media(hover:hover){.seg .pv:hover img{opacity:1;filter:none;transform:scale(1.08)}}
.seg .pill{position:absolute;top:2px;bottom:2px;border-radius:8px;background:var(--card);box-shadow:0 0 0 .5px rgb(0 0 0/.06),0 1px 2px rgb(0 0 0/.08);transition:left .35s cubic-bezier(.2,.9,.25,1),width .35s cubic-bezier(.2,.9,.25,1)}
.afl.dark .seg .pill{background:#3a3a3e;box-shadow:none}
.rng{position:relative;height:34px;margin:0 -14px;overflow:hidden;cursor:grab;touch-action:none;-webkit-mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}
.rng:active{cursor:grabbing}
.rng .strip{position:absolute;left:0;top:6px;height:22px;display:flex;align-items:center;transition:transform .32s cubic-bezier(.2,.9,.25,1)}
.rng.drag .strip{transition:none}
.rng .tk{width:10px;flex:none;display:flex;justify-content:center}.rng .tk i{width:1.5px;height:12px;border-radius:1px;background:var(--line2)}
.rng .tk.mj i{height:20px;background:var(--soft)}.rng .tk.off i{opacity:.35}
.rng .ctr{position:absolute;left:50%;top:2px;width:2px;height:30px;margin-left:-1px;border-radius:1px;background:var(--ink)}
.facts{text-align:center;font-size:14px;color:var(--soft);margin:-6px 0 2px}.facts b{font-weight:500;color:var(--muted);font-variant-numeric:tabular-nums}
.amt{display:flex;justify-content:center;font:500 26px/1.1 Inter,sans-serif;letter-spacing:-.025em;color:var(--ink);margin:4px 0 10px;font-variant-numeric:tabular-nums}
.amt .dg.in{animation-duration:.4s}.amtb{display:inline-flex;font:inherit;letter-spacing:inherit;padding:2px 10px;border-radius:10px;transition:background .2s}@media(hover:hover){.amtb:hover{background:var(--fill);cursor:text}}.amti{width:150px;text-align:center;font:inherit;letter-spacing:inherit;color:var(--ink);border:0;background:var(--fill);border-radius:10px;padding:2px 10px;outline:none;box-shadow:0 0 0 2px var(--accent)}.amt small{display:block;font:400 14px/1.4 Inter,sans-serif;letter-spacing:0;color:var(--soft);margin-top:2px}.amt{flex-direction:column;align-items:center}
.info{background:var(--fill);border-radius:12px;padding:0 12px}
.info>div{display:flex;justify-content:space-between;align-items:center;min-height:36px;font-size:14px;color:var(--muted)}.info>div+div{box-shadow:inset 0 1px 0 var(--line)}
.info b{font-weight:500;color:var(--ink);font-variant-numeric:tabular-nums}
.afl.dark .info>div+div{box-shadow:inset 0 1px 0 rgb(255 255 255/.07)}
.rules{background:var(--fill);border-radius:12px;padding:0 12px}
.rule{display:flex;align-items:center;gap:10px;min-height:34px;font-size:14px;color:var(--ink)}.rule+.rule{box-shadow:inset 0 1px 0 var(--line)}.rule span{flex:1}
.afl.dark .rule+.rule{box-shadow:inset 0 1px 0 rgb(255 255 255/.07)}
.sw{width:34px;height:20px;border-radius:10px;background:var(--line2);position:relative;flex:none;transition:background .25s}
.sw::after{content:"";position:absolute;left:2px;top:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgb(0 0 0/.2);transition:transform .3s cubic-bezier(.34,1.56,.64,1),width .2s}
.sw[aria-checked=true]{background:var(--accent)}.sw[aria-checked=true]::after{transform:translateX(14px)}.sw:active::after{width:20px}.sw[aria-checked=true]:active::after{transform:translateX(10px)}
.tags{display:flex;flex-wrap:wrap;gap:6px;align-items:center;position:relative}
.tag{display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 4px 0 10px;border-radius:999px;background:var(--fill);font-size:14px;color:var(--ink)}
.tag button{width:18px;height:18px;border-radius:50%;display:grid;place-items:center;color:var(--soft);transition:background .2s,color .2s}@media(hover:hover){.tag button:hover{background:var(--fill2);color:var(--ink)}}
.none{font-size:14px;color:var(--soft);margin-right:2px}
.addt{display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 10px;border-radius:999px;font-size:14px;color:var(--accent);transition:background .2s}@media(hover:hover){.addt:hover{background:rgba(0,113,227,.08)}}
.dd.addd{position:static}.addd .ddm{top:auto;bottom:calc(100% + 6px);left:0;right:0;width:auto;max-height:240px;overflow-y:auto;scrollbar-width:none}.addd.open .ddm{transform:none}
.crule{width:100%;height:32px;border:0;border-top:1px solid var(--line);margin-top:4px;padding:0 8px;font:400 14px Inter,sans-serif;color:var(--ink);background:none;outline:none}.crule::placeholder{color:var(--soft)}
.ft{display:flex;justify-content:space-between;align-items:center;margin:12px 2px 0;font-size:14px;color:var(--soft)}.rm{font-size:14px;color:var(--red);padding:4px 6px;margin-right:-6px;border-radius:6px}@media(hover:hover){.rm:hover{background:rgba(215,0,21,.07)}}
.ease .nd,.ease .hub,.ease .addb{transition:left .4s cubic-bezier(.2,.9,.25,1),top .4s cubic-bezier(.2,.9,.25,1)!important}
.rst{position:absolute;right:16px;bottom:14px;font-size:14px;color:var(--muted);padding:6px 10px;border-radius:8px;z-index:4}@media(hover:hover){.rst:hover{background:var(--fill2);color:var(--ink)}}
.cv{cursor:grab;user-select:none;-webkit-user-select:none}.pop{user-select:text;-webkit-user-select:text;cursor:auto}.cv.panning{cursor:grabbing}.nd.drag,.hub.drag{cursor:grabbing;z-index:6;transition:none}.nd.drag{border-color:var(--line2)}
.toast{position:absolute;left:20px;bottom:16px;transform:translateY(8px);font-size:14px;color:var(--muted);opacity:0;transition:opacity .3s,transform .3s;pointer-events:none;white-space:nowrap}.toast.on{opacity:1;transform:none}
@container afl (max-width:760px){.ttl span{display:none}.top{gap:10px;padding:14px}.bud .ring,.thm{display:none}.ttl b{font-size:15px}.pop{width:calc(100% - 24px)}}
@media(prefers-reduced-motion:reduce){*,*::after{animation:none!important;transition:none!important}}
.demo #app{width:min(1180px,calc(100vw - 32px));height:min(720px,calc(100dvh - 32px))}.afl [hidden]{display:none}`
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]))
const KEYS = ["spend", "email", "delete", "push", "pay", "post"]

function mount(sr: ShadowRoot, o, T, PR, api) {
  const cleanup: (() => void)[] = []
  let dead = false, TOURING = false
  const on = (t, ev, f, c?) => { t.addEventListener(ev, f, c); cleanup.push(() => t.removeEventListener(ev, f, c)) }
  const snap1 = (a) => { const { id, name, role, prov, model, limit, ask, custom, st, spent, t, why } = a; return JSON.parse(JSON.stringify({ id, name, role, prov, model, limit, ask, custom, st, spent: +(+spent || 0).toFixed(2), t: Math.round(t || 0), why })) }
  const snap = () => A.map(snap1)
  const cb = (name, ...a) => { if (dead || TOURING || !o.live) return; try { return PR.current[name]?.(...a) } catch (e) { console.error(e) } }
  let chT = 0; const changed = () => { clearTimeout(chT); chT = setTimeout(() => cb("onChange", snap()), 120) }
  cleanup.push(() => clearTimeout(chT))
  o.agents = o.agents.map((x) => ({ ...x, ask: Object.fromEntries(KEYS.map((k) => [k, x.ask?.[k] ? 1 : 0]).concat(Object.entries(x.ask || {}))), custom: x.custom || [] }))
  sr.innerHTML = `<style>${CSS_TEXT}</style>` + `<div class="afl${o.dark ? " dark" : ""}${o.backdrop ? " demo" : ""}"><div id="app">
 <div class="top"><div class="ttl"><b id="fname">${esc(o.goal)}</b><span id="fsub"></span></div>
  <div class="bud"><span class="v"><em id="spent" class="num">$0.00</em> of $${o.budget}</span><svg class="ring" id="ticks" viewBox="0 0 24 24" aria-hidden="true"></svg></div>
  ${o.themeSwitch?`<button class="thm" id="thm">${esc(o.dark?T.light:T.dark)}</button>`:""}<button class="run" id="run">${esc(T.run)}</button></div>
 <div class="cv" id="cv"><svg class="br" id="br"></svg><div id="layer"></div><div class="pop" id="pop" role="dialog" aria-label="Agent settings"></div><div class="toast" id="toast"></div><button class="rst" id="rst" hidden>${esc(T.reset)}</button></div>
</div></div>`

const PROV=o.providers
const RULES=o.rules
const img=p=>`<img class="${PROV[p].mono?'mono':''}" src="${esc(PROV[p].logo||"")}" alt="">`
type FleetElement = HTMLElement & { _h?: string; _q?: boolean; _t?: number }
type Point = {x: number; y: number}
const CAP=o.budget,$=(i: string)=>sr.getElementById(i) as FleetElement,money=v=>'$'+v.toFixed(2)
let n=0;const mk=o=>({id:'a'+(++n),prov:'cedar',model:1,limit:2,mode:'ask',ask:{spend:1,email:0,delete:0,push:0,pay:1,post:0},custom:[],spent:0,st:'idle',...o})
let A=o.agents.map(x=>mk(JSON.parse(JSON.stringify(x))))
let lead={st:'idle',spent:0},open=null,running=false
const ST={idle:['','Idle'],work:['work','Working'],ask:['ask','Needs you'],done:['done','Done']}
// geometry: goal → lead → fork → one branch per agent → merge → ship
function bp(x1,y1,x2,y2,dir){const r=Math.min(18,Math.abs(y2-y1)/2);if(Math.abs(y2-y1)<1)return `M${x1} ${y1}H${x2}`
 const s=y2>y1?1:-1;if(dir==='out'){const xb=x1+22;return `M${x1} ${y1}H${xb-r}Q${xb} ${y1} ${xb} ${y1+s*r}V${y2-s*r}Q${xb} ${y2} ${xb+r} ${y2}H${x2}`}
 const xb=x2-22;return `M${x1} ${y1}H${xb-r}Q${xb} ${y1} ${xb} ${y1+s*r}V${y2-s*r}Q${xb} ${y2} ${xb+r} ${y2}H${x2}`}
// idle: dashed ring · working: a pie that fills with the spend · needs you: ! in a ring · done: filled tick
const pie=f=>{f=Math.max(.04,Math.min(1,f));const a=f*2*Math.PI,x=8+4.2*Math.sin(a),y=8-4.2*Math.cos(a);return f>=.999?'<circle cx="8" cy="8" r="4.2" fill="currentColor"/>':`<path d="M8 8V3.8A4.2 4.2 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)}Z" fill="currentColor" ${f>.5?'':''}/>`.replace('A4.2 4.2 0 0 1',`A4.2 4.2 0 ${f>.5?1:0} 1`)}
const ICON={idle:()=>'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2.2 2.4"><circle cx="8" cy="8" r="6.2"/></svg>',
 work:a=>`<svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.2" stroke="currentColor" stroke-width="1.5"/>${pie(a.spent/a.limit)}</svg>`,
 ask:()=>'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="8" cy="8" r="6.2"/><path d="M8 4.8v3.8M8 11.2v.01" stroke-width="1.8"/></svg>',
 done:()=>'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.4 8.2l1.8 1.8 3.5-3.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
const dur=t=>t?`${Math.floor(t/60)}m ${String(Math.floor(t%60)).padStart(2,'0')}s`:'not started'
function card(a){const p=PROV[a.prov],stt=ST[a.st],pc=Math.min(100,a.spent/a.limit*100)
 return `<span class="r1"><span class="lg">${img(a.prov)}</span><span class="who"><b>${esc(a.name)}</b><small>${mname(p,p.models[a.model][0])}</small></span><span class="st ${stt[0]||'idle'}">${ICON[a.st](a)}${stt[1]}</span></span>
  <span class="job1">${esc(a.role)}</span>
  <span class="r3"><span><b class="num" data-k="sp" data-t="${money(a.spent)}"></b> of $${a.limit} · <span class="num" data-k="tm" data-t="${dur(a.t)}"></span></span><span class="bar"><i style="width:${pc}%"></i></span></span>
  ${a.st==='ask'?`<span class="q" data-q="${a.id}"><span class="qt">${a.why}</span><span class="btn" role="button" tabindex="0" data-deny>Skip</span><span class="btn blue" role="button" tabindex="0" data-ok>Approve</span></span>`:''}`}
const seen=new Set();let SETTLE=0
const sr_q=a=>sr.querySelector(`.nd[data-id="${a.id}"] .q`)
function settle(ms){const t0=performance.now(),me=++SETTLE;(function f(){if(me!==SETTLE)return;draw(true);if(performance.now()-t0<ms)requestAnimationFrame(f)})()}
function draw(inSettle: boolean | number = false){const {clientWidth:W,clientHeight:H}=$('cv'),L=$('layer'),all=A.length&&A.every(a=>a.st==='done'),ys=[]
 $('cv').classList.toggle('focus',!!open)
 const leadSt=lead.st==='work'?'Planning…':lead.st==='done'?'Jobs handed out':'Cedar Full'
 const ids=A.map(a=>a.id).join(),fresh=L.dataset.ids!==ids||!L.firstChild
 if(fresh){L.dataset.ids=ids;L.innerHTML=`<div class="hub goal" id="goal"><span><b>${esc(o.goal)}</b><small>${esc(o.goalNote)}</small></span></div>
  <div class="hub${lead.st==='work'?' work':''}" id="lead"><span class="lg">${img('cedar')}</span><span><b>Lead</b><small>${leadSt}</small></span></div>
  <div class="hub ship${all?' on':''}" id="ship"><span class="ic">${all?ICON.done():ICON.idle()}</span><span><b>Ship</b><small>${all?'Completed':A.filter(a=>a.st==='done').length+' of '+A.length+' in'}</small></span></div>`+
  A.map(a=>`<div class="nd${seen.has(a.id)?'':' new'}${a.id===open?' sel':''}${a.st==='ask'?' ask':''}" role="button" tabindex="0" data-id="${a.id}">${card(a)}</div>`).join('')+
  `<button class="addb" id="add"><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M8 3v10M3 8h10"/></svg>Add agent</button>`}
 else{const ld0=$('lead'),sh0=$('ship');ld0.className='hub'+(lead.st==='work'?' work':'');const li=`<span class="lg">${img('cedar')}</span><span><b>Lead</b><small>${leadSt}</small></span>`;if(ld0._h!==li){ld0.innerHTML=li;ld0._h=li}
  sh0.className='hub ship'+(all?' on':'');const si=`<span class="ic">${all?ICON.done():ICON.idle()}</span><span><b>Ship</b><small>${all?'Completed':A.filter(a=>a.st==='done').length+' of '+A.length+' in'}</small></span>`;if(sh0._h!==si){sh0.innerHTML=si;sh0._h=si}
  A.forEach(a=>{const n=L.querySelector<FleetElement>(`.nd[data-id="${a.id}"]`);n.className='nd'+(a.id===open?' sel':'')+(a.st==='ask'?' ask':'');n.style.width='';const h=card(a);if(n._h!==h){n.innerHTML=h;n._h=h}})
  $('add').style.width='';$('goal').style.display=''}
 const g=$('goal'),ld=$('lead'),sh=$('ship'),ad=$('add'),cards=A.map(a=>L.querySelector<FleetElement>(`.nd[data-id="${a.id}"]`)),narrow=W<640,GAP=14,base:Record<string,Point>={}
 let Z=1,Wv=W,Hv=H,CW=290
 if(!narrow){
  const hs=cards.map(c=>c.offsetHeight),tot=hs.reduce((x,y)=>x+y,0)+GAP*(A.length-1)
  const needW=g.offsetWidth+40+ld.offsetWidth+40+40+CW+56+40+sh.offsetWidth+48,needH=tot+96
  const zk=A.length+'|'+W+'|'+H;Z=Math.max(.6,Math.min(1,(H-16)/needH,(W-8)/needW));if(LAY&&LAY.zk===zk)Z=Math.min(Z,LAY.Z);Wv=W/Z;Hv=H/Z;const yv=Hv/2
  const x0=Math.max(24,(Wv-needW+48)/2),xl=x0+g.offsetWidth+40,xn=xl+ld.offsetWidth+80,xs=xn+CW+96
  base.goal={x:x0,y:yv};base.lead={x:xl,y:yv};base.ship={x:xs,y:yv};let yy=Math.max(12,yv-(tot+54)/2)
  A.forEach((a,i)=>{base[a.id]={x:xn,y:yy+hs[i]/2};yy+=hs[i]+GAP});base.add={x:xn,y:yy}
 }else{
  // phone: lead on top, cards in a column off one trunk, then add, then ship
  g.style.display='none';CW=W-56;cards.forEach(c=>c.style.width=CW+'px');ad.style.width=CW+'px'
  const hs=cards.map(c=>c.offsetHeight),lh=ld.offsetHeight,sh2=sh.offsetHeight
  const needH=16+lh+18+hs.reduce((x,y)=>x+y+GAP,0)+40+GAP+sh2+16
  const zk=A.length+'|'+W+'|'+H;Z=Math.max(.62,Math.min(1,(H-8)/needH));if(LAY&&LAY.zk===zk)Z=Math.min(Z,LAY.Z);Wv=W/Z;Hv=H/Z
  let yy=16;base.lead={x:12,y:yy+lh/2};yy+=lh+18
  A.forEach((a,i)=>{base[a.id]={x:40,y:yy+hs[i]/2};yy+=hs[i]+GAP});base.add={x:40,y:yy};yy+=40+GAP;base.ship={x:40,y:yy+sh2/2};base.goal={x:-999,y:0}
 }
 ;[L,$('br')].forEach(e=>{e.style.transformOrigin='0 0';e.style.transform=Z<1?`scale(${Z})`:'';e.style.width=Wv+'px';e.style.height=Hv+'px'})
 LAY={g,ld,sh,cards,base,on:lead.st!=='idle',all,CW,Z,Wv,Hv,narrow,zk:A.length+'|'+W+'|'+H};lay()
 A.forEach(a=>seen.add(a.id));if(!inSettle){const hq=!!L.querySelector('.q:not(.out)');if(hq&&!L._q)settle(650);L._q=hq}L.querySelectorAll<HTMLElement>('.num').forEach(e=>roll(e,e.dataset.t,true));hdr();if(open)place()}
let LAY=null,OFF: Record<string, Point>={},PAN={x:0,y:0}
const at=(k:string,el?:HTMLElement)=>{const b=LAY.base[k],o=OFF[k];if(!o)return {x:b.x+PAN.x,y:b.y+PAN.y}
 let x=b.x+o.x+PAN.x,y=b.y+o.y+PAN.y;if(el){const h=el.offsetHeight,w=el.offsetWidth,M=8;y=Math.max(h/2+M,Math.min(LAY.Hv-h/2-M,y));x=Math.max(M,Math.min(LAY.Wv-w-M,x))}return {x,y}}
function lay(){if(!LAY)return;const {g,ld,sh,cards,on,all,CW,narrow}=LAY
 const P1=at('goal',g),P2=at('lead',ld),P3=at('ship',sh);[[g,P1],[ld,P2],[sh,P3]].forEach(([e,q])=>{e.style.left=q.x+'px';e.style.top=q.y+'px'})
 const ad=$('add'),qa=at('add');if(ad){ad.style.left=qa.x+'px';ad.style.top=qa.y+'px'}
 const tx=P2.x+22,ty=P2.y+ld.offsetHeight/2,tr=(x,y)=>`M${tx} ${ty}V${y-10}Q${tx} ${y} ${tx+10} ${y}H${x}`
 let s=narrow?'':`<path class="p${on?' done':''}" d="${bp(P1.x+g.offsetWidth,P1.y,P2.x,P2.y,'out')}"/>`
 A.forEach((a,i)=>{const q=at(a.id,cards[i]);cards[i].style.left=q.x+'px';cards[i].style.top=q.y+'px'
  const out=narrow?tr(q.x,q.y):bp(P2.x+ld.offsetWidth,P2.y,q.x,q.y,'out'),inn=narrow?'':bp(q.x+CW,q.y,P3.x,P3.y,'in'),c=a.st==='done'?' done':a.st==='ask'?' ask':a.st==='work'?' work':''
  s+=`<path class="p${c}" d="${out}"/><path class="fl${a.st==='work'?' on':''}" pathLength="1000" d="${out}"/><path class="p${a.st==='done'?' done':''}" d="${inn}"/>`
  if(a.st==='ask'&&!narrow)s+=`<circle class="gate" cx="${q.x+CW+22}" cy="${q.y}" r="5"/>`})
 if(narrow)s+=`<path class="p${all?' done':''}" d="${tr(P3.x,P3.y)}"/>`
 const br=$('br');if(br._h!==s){br.innerHTML=s;br._h=s}const moved=PAN.x||PAN.y||Object.keys(OFF).length;$('rst').hidden=!moved;if(open)place()}
function hdr(){const tot=lead.spent+A.reduce((x,a)=>x+a.spent,0),by={cedar:lead.spent}
 A.forEach(a=>by[a.prov]=(by[a.prov]||0)+a.spent)
 const R=10,C=2*Math.PI*R;let off=0,arcs=''
 Object.entries(by).forEach(([k,v])=>{if(v<=0)return;const len=Math.min(C,v/CAP*C);arcs+=`<circle class="sg" cx="12" cy="12" r="${R}" stroke="${PROV[k].c}" stroke-dasharray="${len} ${C}" stroke-dashoffset="${-off}"/>`;off+=len})
 roll($('spent'),money(tot));$('ticks').innerHTML=`<circle class="bg" cx="12" cy="12" r="${R}"/>`+arcs
 const used=[...new Set(A.map(a=>PROV[a.prov].n))];$('fsub').textContent=`${A.length} agents · ${used.join(', ')}`}
// popover
const CHEV='<svg class="cv2" width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>',TICK='<svg class="tk2" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-7"/></svg>'
const mname=(p,m)=>m.startsWith(p.n)?m:p.n+' '+m
function pop(a){const p=PROV[a.prov],m=p.models[a.model]
 return `<div class="hd"><span class="lg">${img(a.prov)}</span><input data-k="name" value="${esc(a.name)}" aria-label="Agent name"><button class="x" data-x aria-label="Close"><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></div>
 <textarea class="job" data-k="role" rows="1" aria-label="Job">${esc(a.role)}</textarea>
 <div class="lb"><span>Model</span></div>
 <div class="dds">
  <div class="dd"><button class="ddb" data-dd aria-haspopup="listbox" aria-expanded="false"><span class="ic">${img(a.prov)}</span><span class="t">${p.n}</span>${CHEV}</button>
   <div class="ddm" role="listbox">${Object.keys(PROV).map(k=>`<button class="ddi pv" role="option" data-p="${k}" aria-selected="${k===a.prov}"><span class="ic">${img(k)}</span><span class="t">${PROV[k].n}</span>${k===a.prov?TICK:''}</button>`).join('')}</div></div>
  <div class="dd"><button class="ddb" data-dd aria-haspopup="listbox" aria-expanded="false"><span class="t">${m[0]}</span>${CHEV}</button>
   <div class="ddm" role="listbox">${p.models.map((x,i)=>`<button class="ddi" role="option" data-md="${i}" aria-selected="${i===a.model}"><span class="t">${x[0]}</span><span class="pr">${x[1]?'$'+x[1]:'Free'}</span>${i===a.model?TICK:''}</button>`).join('')}</div></div>
 </div>
 <div class="lb"><span>Spend limit</span></div>
 <div class="rng" role="slider" tabindex="0" aria-label="Spend limit in dollars" aria-valuemin="1" aria-valuemax="${maxFor(a)}" aria-valuenow="${a.limit}"><span class="strip">${Array.from({length:TICKS},(_,i)=>`<span class="tk${i%4===0?' mj':''}" data-v="${1+i/4}"><i></i></span>`).join('')}</span><span class="ctr"></span></div>
 <div class="amt"><button class="amtb num" data-lim aria-label="Type a spend limit" title="Type a limit"></button><input class="amti" data-limin inputmode="decimal" aria-label="Spend limit in dollars" hidden></div>
 <div class="facts" data-rh></div>
 <div class="lb"><span>Ask me before</span></div>
 <div class="tags">${RULES.filter(([k])=>a.ask[k]).map(([k,t])=>`<span class="tag">${t}<button data-unrule="${k}" aria-label="Stop asking before ${t.toLowerCase()}"><svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></span>`).join('')}${(a.custom||[]).map((t,i)=>`<span class="tag">${esc(t)}<button data-uncustom="${i}" aria-label="Remove ${esc(t)}"><svg width="9" height="9" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg></button></span>`).join('')}${!RULES.some(([k])=>a.ask[k])&&!(a.custom||[]).length?'<span class="none">Never, it just runs</span>':''}
  <div class="dd addd"><button class="addt" data-dd aria-haspopup="listbox" aria-expanded="false"><svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 3v10M3 8h10"/></svg>Add</button>
   <div class="ddm" role="listbox">${RULES.filter(([k])=>!a.ask[k]).map(([k,t])=>`<button class="ddi" role="option" data-pick="${k}"><span class="t">${t}</span></button>`).join('')}<input class="crule" data-crule placeholder="Something else, then Enter" aria-label="Write your own rule"></div></div>
 </div>
 <div class="ft"><span>${m[1]?'$'+m[1]+' per million words out':'Free on your own machine'}</span><button class="rm" data-rm>Remove agent</button></div>`}
function place(){const a=A.find(x=>x.id===open),P=$('pop'),nd=sr.querySelector(`.nd[data-id="${open}"]`);if(!a||!nd){P.classList.remove('on');return}
 const cv=$('cv'),r=nd.getBoundingClientRect(),c=cv.getBoundingClientRect();let x=r.right-c.left+16,y=r.top-c.top-10;if(x+P.offsetWidth>c.width-12)x=r.left-c.left-P.offsetWidth-16
 P.style.maxHeight=(c.height-16)+'px';const h=P.offsetHeight||440;y=Math.max(8,Math.min(y,c.height-h-8));x=Math.min(Math.max(12,x),c.width-P.offsetWidth-12);P.style.left=x+'px';P.style.top=y+'px'}
function openPop(id){const P=$('pop');if(open===id){return closePop()}open=id;const a=A.find(x=>x.id===id);P.innerHTML=pop(a);paintLim(a,P.querySelector('.rng'));draw();P.classList.add('on');segs();place()}
function closePop(){open=null;$('pop').classList.remove('on');sr.querySelectorAll('.nd.sel').forEach(e=>e.classList.remove('sel'));$('cv').classList.remove('focus')}
function repop(){changed();const a=A.find(x=>x.id===open);if(!a)return;$('pop').innerHTML=pop(a);paintLim(a,$('pop').querySelector('.rng'));segs();draw()}
function segs(){sr.querySelectorAll('.pop .seg').forEach(s=>{const b=s.querySelector<HTMLElement>('[aria-pressed=true]'),p=s.querySelector<HTMLElement>('.pill');if(b){p.style.left=b.offsetLeft+'px';p.style.width=b.offsetWidth+'px'}})}
let toastTimer = 0
cleanup.push(()=>clearTimeout(toastTimer))
function toast(t:string){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('on'),2200)}
// events
$('layer').addEventListener('click',e=>{if(!(e.target instanceof Element))return;const t=e.target;if(t.closest<HTMLElement>('#add'))return addAgent();const q=t.closest<HTMLElement>('.q');if(q){e.stopPropagation();const a=A.find(x=>x.id===q.dataset.q);if(t.closest<HTMLElement>('[data-ok]'))answer(a,1);else if(t.closest<HTMLElement>('[data-deny]'))answer(a,0);return}
 const nd=t.closest<HTMLElement>('.nd');if(nd)return openPop(nd.dataset.id)})
let DRAG=null,EAT=false
$('cv').addEventListener('pointerdown',e=>{if(!(e.target instanceof Element))return;if(e.button)return;const t=e.target;if(t.closest<HTMLElement>('.pop,.rst,.btn,#add,.q'))return
 const n=t.closest<HTMLElement>('.nd,.hub'),key=n?(n.dataset.id||n.id):null;DRAG={n,key,x0:e.clientX,y0:e.clientY,o:key?{...(OFF[key]||{x:0,y:0})}:{...PAN},moved:false,id:e.pointerId}})
on(window,'pointermove',e=>{if(!DRAG||e.pointerId!==DRAG.id)return;const dx=e.clientX-DRAG.x0,dy=e.clientY-DRAG.y0
 if(!DRAG.moved){if(Math.hypot(dx,dy)<5)return;DRAG.moved=true;(DRAG.n||$('cv')).classList.add(DRAG.n?'drag':'panning');if(DRAG.n)$('cv').setPointerCapture?.(e.pointerId)}
 const Z=LAY?LAY.Z:1
 if(DRAG.key){const k=DRAG.key,bs=LAY.base[k];OFF[k]={x:DRAG.o.x+dx/Z,y:DRAG.o.y+dy/Z};const q=at(k,DRAG.n);OFF[k]={x:q.x-bs.x-PAN.x,y:q.y-bs.y-PAN.y};lay()}
 else{PAN={x:DRAG.o.x+dx/Z,y:DRAG.o.y+dy/Z};lay()}})
on(window,'pointerup',e=>{if(!DRAG)return;if(DRAG.moved){EAT=true;setTimeout(()=>EAT=false,0);(DRAG.n||$('cv')).classList.remove('drag','panning')}DRAG=null})
$('cv').addEventListener('click',e=>{if(EAT){e.stopPropagation();e.preventDefault();EAT=false}},true)
$('cv').addEventListener('scroll',e=>{const c=e.currentTarget as HTMLElement;if(c.scrollTop||c.scrollLeft){c.scrollTop=0;c.scrollLeft=0}})
$('rst').addEventListener('click',()=>{OFF={};PAN={x:0,y:0};const L=$('layer');L.classList.add('ease');lay();setTimeout(()=>L.classList.remove('ease'),450)})
$('layer').addEventListener('keydown',e=>{if(!(e.target instanceof HTMLElement))return;if((e.key==='Enter'||e.key===' ')&&e.target.matches('.nd,.btn')){e.preventDefault();e.target.click()}})
const P=$('pop')
P.addEventListener('click',e=>{if(!(e.target instanceof Element))return;const a=A.find(x=>x.id===open),t=e.target;if(!a)return
 if(t.closest<HTMLElement>('[data-x]'))return closePop()
 const pv=t.closest<HTMLElement>('.pv');if(pv){a.prov=pv.dataset.p;a.model=0;repop();toast(`${a.name} now runs on ${PROV[a.prov].n}`);return}
 const md=t.closest<HTMLElement>('[data-md]');if(md){a.model=+md.dataset.md;repop();return}
 const s=t.closest<HTMLElement>('.sw');if(s){a.ask[s.dataset.r]^=1;s.setAttribute('aria-checked',String(!!a.ask[s.dataset.r]));return}
 if(t.closest<HTMLElement>('[data-rm]')){if(A.length<2)return toast('A fleet needs one agent');A=A.filter(x=>x!==a);closePop();draw();cb('onRemove',snap1(a));changed();toast(a.name+' removed')}})
P.addEventListener('input',e=>{if(!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement))return;changed();const k=e.target.dataset.k,a=A.find(x=>x.id===open);if(!k||!a)return;a[k]=e.target.value||(k==='name'?'Untitled':'');const nd=sr.querySelector(`.nd[data-id="${a.id}"] b`);if(nd)nd.textContent=a.name;draw()})
const LEAD_CAP=o.leadBudget
const maxFor=a=>Math.max(1,Math.min(10,CAP-LEAD_CAP-A.filter(x=>x!==a).reduce((s,x)=>s+x.limit,0)))
const perRun=a=>{const m=PROV[a.prov].models[a.model][1];return Math.max(.02,m*.012)}
const TICKS=37,TK=10,PER=4*TK
function paintLim(a,g){const mx=maxFor(a),w=g.clientWidth||320
 g.querySelector('.strip').style.transform=`translateX(${w/2-TK/2-(a.limit-1)*PER}px)`
 g.querySelectorAll('.tk').forEach(t=>t.classList.toggle('off',+t.dataset.v>mx))
 g.setAttribute('aria-valuenow',a.limit);g.setAttribute('aria-valuemax',mx);g.setAttribute('aria-valuetext','$'+a.limit)
 roll(P.querySelector<HTMLElement>('[data-lim]'),'$'+a.limit.toFixed(2),!P.querySelector<HTMLElement>('[data-lim]').dataset.v)
 const md=PROV[a.prov].models[a.model],runs=md[1]?Math.floor(a.limit/perRun(a)):0,left=CAP-LEAD_CAP-A.reduce((s,x)=>s+x.limit,0)
 P.querySelector('[data-rh]').innerHTML=`${md[1]?`About <b>${runs}</b> runs`:'Runs locally, free'} · <b>$${Math.max(0,+left.toFixed(2))}</b> of $${CAP} left in the fleet`}
const setLim=(a,g)=>{changed();paintLim(a,g);const n=sr.querySelector(`.nd[data-id="${a.id}"] .r3`);if(n)n.innerHTML=n.innerHTML.replace(/of \$[\d.]+/,'of $'+(+a.limit.toFixed(2)));tick(a)}
P.addEventListener('pointerdown',e=>{if(!(e.target instanceof Element))return;const g=e.target.closest<HTMLElement>('.rng');if(!g)return;const a=A.find(x=>x.id===open),x0=e.clientX,l0=a.limit,mx=maxFor(a),st=g.querySelector<HTMLElement>('.strip'),w=g.clientWidth;let moved=false
 g.setPointerCapture(e.pointerId);g.classList.add('drag')
 g.onpointermove=ev=>{const dx=ev.clientX-x0;if(Math.abs(dx)>3)moved=true;const f=Math.max(1,Math.min(mx,l0-dx/PER));st.style.transform=`translateX(${w/2-TK/2-(f-1)*PER}px)`;const v=Math.round(f);if(v!==Math.round(a.limit)||v!==a.limit){a.limit=v;setLim(a,g)}}
 g.onpointerup=ev=>{g.onpointermove=null;g.classList.remove('drag');if(!moved){const b=g.getBoundingClientRect();a.limit=Math.max(1,Math.min(mx,Math.round(a.limit)+(ev.clientX<b.left+b.width/2?-1:1)))}setLim(a,g)}})
P.addEventListener('click',e=>{if(!(e.target instanceof Element))return;const a=A.find(x=>x.id===open),t=e.target;if(!a)return
 const u=t.closest<HTMLElement>('[data-unrule]');if(u){a.ask[u.dataset.unrule]=0;repop();return}
 const c=t.closest<HTMLElement>('[data-uncustom]');if(c){a.custom.splice(+c.dataset.uncustom,1);repop();return}
 const k=t.closest<HTMLElement>('[data-pick]');if(k){a.ask[k.dataset.pick]=1;repop();toast(`${a.name} will ask before ${RULES.find(x=>x[0]===k.dataset.pick)[1].toLowerCase()}`);return}
 if(t.closest<HTMLElement>('[data-crule]'))e.stopPropagation()})
P.addEventListener('keydown',e=>{if(!(e.target instanceof HTMLInputElement))return;if(!e.target.matches('[data-crule]')||e.key!=='Enter')return;const a=A.find(x=>x.id===open),v=e.target.value.trim();if(!a||!v)return;(a.custom||(a.custom=[])).push(v);repop();toast(`${a.name} will ask before: ${v}`)})
P.addEventListener('click',e=>{if(!(e.target instanceof Element))return;const d=e.target.closest<HTMLElement>('[data-dd]');if(e.target.closest<HTMLElement>('[data-crule]'))return;P.querySelectorAll('.dd.open').forEach(x=>{if(!d||x!==d.parentNode){x.classList.remove('open');x.querySelector('[data-dd]').setAttribute('aria-expanded','false')}});if(d){const o=d.parentElement.classList.toggle('open');d.setAttribute('aria-expanded',String(o))}},true)
P.addEventListener('click',e=>{if(!(e.target instanceof Element))return;const b=e.target.closest<HTMLElement>('[data-lim]');if(!b)return;const a=A.find(x=>x.id===open),i=P.querySelector<HTMLInputElement>('[data-limin]');b.hidden=true;i.hidden=false;i.value=(+a.limit.toFixed(2))+'';i.focus();i.select()})
function commitLim(cancel=false){const i=P.querySelector<HTMLInputElement>('[data-limin]');if(!i||i.hidden)return;const a=A.find(x=>x.id===open),b=P.querySelector<HTMLElement>('[data-lim]'),mx=maxFor(a)
 if(!cancel){const v=parseFloat(i.value.replace(/[^0-9.]/g,''));if(isFinite(v)&&v>0){const c=Math.round(Math.max(.5,Math.min(mx,v))*100)/100;if(c<v)toast(mx>=10?`Capped at $${c}, the most one agent can have`:`Capped at $${c}, that is what the fleet has left`);a.limit=c}}
 i.hidden=true;b.hidden=false;setLim(a,P.querySelector('.rng'))}
P.addEventListener('keydown',e=>{if(!(e.target instanceof Element))return;if(e.target.matches('[data-limin]')){if(e.key==='Enter'){e.preventDefault();commitLim()}else if(e.key==='Escape'){e.stopPropagation();commitLim(true)}}})
P.addEventListener('focusout',e=>{if(!(e.target instanceof Element))return;if(e.target.matches('[data-limin]'))commitLim()})
P.addEventListener('keydown',e=>{if(!(e.target instanceof Element))return;const g=e.target.closest<HTMLElement>('.rng');if(!g)return;const a=A.find(x=>x.id===open);if(e.key==='ArrowRight'||e.key==='ArrowUp')a.limit=Math.min(maxFor(a),a.limit+1);else if(e.key==='ArrowLeft'||e.key==='ArrowDown')a.limit=Math.max(1,a.limit-1);else return;e.preventDefault();setLim(a,g)})
on(sr,'pointerdown',e=>{if(open&&!e.target.closest('.pop')&&!e.target.closest('.nd'))closePop()})
on(sr,'keydown',e=>{if(e.key==='Escape'&&open)closePop()})
function addAgent(){if(A.length>=6)return toast('Six agents is the most here');const ps=['birch','fern','plum'],a=mk({name:'New agent',role:'Tell it what to do',prov:ps[A.length%3],model:0});A.push(a);draw();openPop(a.id);cb('onAdd',snap1(a));changed();toast('Branch added');setTimeout(()=>{const i=P.querySelector<HTMLInputElement>('[data-k=name]');i&&i.select()},80)}
function setTheme(d,user){const R=sr.querySelector('.afl');R.classList.add('swap');R.classList.toggle('dark',d);const t=$('thm');if(t)t.textContent=d?T.light:T.dark;requestAnimationFrame(()=>requestAnimationFrame(()=>R.classList.remove('swap')));if(user)cb('onThemeChange',d?'dark':'light')}
if($('thm'))$('thm').onclick=()=>setTheme(!sr.querySelector('.afl').classList.contains('dark'),true)
api.theme=d=>setTheme(d==='dark',false)
// run: the lead plans, each branch works, one waits at its gate, all merge into Ship
let timers=[];const later=(f,ms)=>timers.push(setTimeout(f,ms));cleanup.push(()=>timers.forEach(clearTimeout))
function setRun(on){running=on;const b=$('run');b.className='run'+(on?' stop':'');b.innerHTML=on?'<span class="spin"></span>'+esc(T.stop):esc(T.run)}
function roll(el:FleetElement,t:string,now=false){if(el.dataset.v===t)return;const T=performance.now();if(!now&&el._t&&T-el._t<140)return;el._t=T
 const prev=el.dataset.v||'';el.dataset.v=t;el.innerHTML=[...t].map((c,i)=>`<span class="dg${prev&&prev.length===t.length&&prev[i]===c?'':(prev?' in':'')}">${c===' '?'&nbsp;':c}</span>`).join('')}
function tick(a){const n=sr.querySelector(`.nd[data-id="${a.id}"]`);if(!n)return draw()
 roll(n.querySelector<HTMLElement>('[data-k=sp]'),money(a.spent));roll(n.querySelector<HTMLElement>('[data-k=tm]'),dur(a.t))
 n.querySelector<HTMLElement>('.bar i').style.width=Math.min(100,a.spent/a.limit*100)+'%';const st=n.querySelector('.st');if(st&&a.st==='work')st.querySelector('svg').outerHTML=ICON.work(a);hdr()}
function work(a,cost,ms,then){a.st='work';draw();const t0=performance.now(),s0=a.spent,t00=a.t||0;(function step(){if(dead||!running||a.st!=='work')return;const k=Math.min(1,(performance.now()-t0)/ms);a.spent=s0+cost*k;a.t=t00+(performance.now()-t0)/1000*9;tick(a);if(k<1)requestAnimationFrame(step);else then&&then()})()}
function start(){cb('onRun',snap());closePop();lead={st:'work',spent:0};A.forEach(a=>{a.spent=0;a.t=0;a.st='idle';a.asked=0});setRun(true);draw()
 const t0=performance.now();(function s(){if(dead||!running)return;const k=Math.min(1,(performance.now()-t0)/1100);lead.spent=.24*k;hdr();if(k<1)requestAnimationFrame(s);else{lead.st='done';draw();A.forEach((a,i)=>later(()=>work(a,.5+i*.2,1900+i*450,()=>needs(a)),i*260))}})()}
function needs(a){if(!running)return;if(a.ask.email&&!a.asked){a.asked=1;a.st='ask';a.why='Email the post to 3 people?';draw();toast(a.name+' is waiting for you');return}a.st='done';draw();check()}
function answer(a,ok){cb('onApprove',snap1(a),ok);if(!o.simulate)return;const q=sr_q(a);if(q&&!q.classList.contains('out')){q.classList.add('out');settle(420);return setTimeout(()=>answer(a,ok),340)}toast(ok?`${a.name} can go ahead`:`${a.name} skipped sending`);work(a,ok?.3:.05,ok?900:400,()=>{a.st='done';draw();check()})}
function check(){if(A.every(a=>a.st==='done')){setRun(false);draw();cb('onDone',snap(),+(lead.spent+A.reduce((x,a)=>x+a.spent,0)).toFixed(2));toast('All branches merged · '+$('spent').dataset.v+' spent')}}
$('run').onclick=()=>{if(!o.simulate){cb(running?'onStop':'onRun',snap());return}if(running){cb('onStop',snap());timers.forEach(clearTimeout);timers=[];setRun(false);A.forEach(a=>{if(a.st!=='done')a.st='idle'});if(lead.st==='work')lead.st='idle';draw();toast('Stopped')}else start()}
const ro=new ResizeObserver(()=>{if(!dead)draw()});ro.observe($('cv'));cleanup.push(()=>ro.disconnect())
draw();requestAnimationFrame(draw)
// demo tour: stops on the first real touch, back after 6s idle
let tour=0
const wait=ms=>new Promise<void>((r,j)=>{const t=tour;setTimeout(()=>t===tour?r():j(),ms)})
const tap=async el=>{if(!el)return;el.style.transition='transform .16s';el.style.scale='.97';await wait(140);el.style.scale='';el.click()}
async function demo(){if(dead)return;++tour;TOURING=true;try{await wait(5500)
 await tap(sr.querySelector('.nd[data-id="a2"]'));await wait(1500)
 await tap(P.querySelector('.dd [data-dd]'));await wait(700);await tap(P.querySelector('.pv[data-p="river"]'));await wait(1000);await tap(P.querySelector('.dd [data-dd]'));await wait(700);await tap(P.querySelector('.pv[data-p="cedar"]'));await wait(900)
 closePop();await wait(600);await tap($('run'));await wait(4800)
 await tap(sr.querySelector('.q [data-ok]'));await wait(4500)}catch(e){}TOURING=false}
let touchTimer=0
const touch=(e:Event)=>{if(!e.isTrusted)return;tour++;TOURING=false;clearTimeout(touchTimer);if(o.autoplay)touchTimer=setTimeout(()=>{if(!running&&!dead)demo()},o.autoplayIdle)};cleanup.push(()=>clearTimeout(touchTimer))
on(sr,'pointerdown',touch,true);on(sr,'keydown',touch,true)
if(o.autoplay)demo()
if(o.theme==='dark')setTheme(true,false)

api.apply=list=>{let fresh=false;list.forEach(x=>{let a=A.find(y=>y.id===x.id);if(!a){a=mk(JSON.parse(JSON.stringify(x)));A.push(a);fresh=true}Object.assign(a,{st:x.st??a.st,spent:x.spent??a.spent,t:x.t??a.t,why:x.why??a.why})});
 A=A.filter(a=>list.some(x=>x.id===a.id));const anyWork=A.some(a=>a.st==='work'||a.st==='ask');setRun(anyWork);if(anyWork&&lead.st==='idle')lead.st='done';draw()}

  return () => { dead = true; tour++; cleanup.forEach((f) => f()) }
}

function toneCss(c?: { light?: Tone; dark?: Tone }) {
  const v = (t?: Tone) => Object.entries(t || {}).map(([k, x]) => `--${k}:${x}`).join(";")
  return c ? `.afl{${v(c.light)}}.afl.dark{${v(c.dark)}}` : ""
}

export default function AgentFleet(props: AgentFleetProps) {
  const {
    agents = DEMO_AGENTS, providers = DEMO_PROVIDERS, rules = DEMO_RULES, budget = 20, leadBudget = 4,
    goal = "Launch week", goalNote = "Goal · due Friday", simulate = true, text, theme = "light", themeSwitch = true, colors,
    height = 640, backdrop = true, autoplay, autoplayIdle = 6000, fontFamily = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif',
    loadFont = true, className, style,
  } = props
  const host = useRef<HTMLDivElement>(null), P = useRef(props), api = useRef<any>({})
  P.current = props
  const live = !(autoplay ?? false)

  useEffect(() => {
    const el = host.current; if (!el) return
    const sr = el.shadowRoot || el.attachShadow({ mode: "open" })
    const T = { ...TEXT, ...text }
    const stop = mount(sr, { agents, providers, rules, budget, leadBudget, goal, goalNote, simulate, themeSwitch, theme, dark: theme === "dark", backdrop, autoplay: autoplay ?? false, autoplayIdle, live: true }, T, P, api.current)
    return stop
    // the fleet keeps its own state while mounted; these props rebuild it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providers, rules, budget, leadBudget, goal, goalNote, simulate, themeSwitch, backdrop, autoplay, autoplayIdle, JSON.stringify(text || {})])
  // with simulate off, states come back from the app through `agents`
  useEffect(() => { if (!simulate && api.current.apply) api.current.apply(agents) }, [agents, simulate])
  useEffect(() => { api.current.theme?.(theme) }, [theme])
  void live
  return (
    <div ref={host} className={className}
      style={{ display: "block", width: "100%", "--ff": fontFamily, "--h": `${height}px`, ...style } as React.CSSProperties}>
      <style>{toneCss(colors) ? "" : ""}</style>
    </div>
  )
}
