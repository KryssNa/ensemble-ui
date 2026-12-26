/** Adapted from Cue · MIT. See THIRD_PARTY.md. */
"use client";
import { art } from './art'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type DripBuiltIn = "whatsapp" | "gmail" | "x" | "telegram" | "copy" | "more";
/** Your own target. The icon is drawn white at 24px. Return a string from onSelect to show it under the drop. */
export type DripTarget = { id: string; label: string; icon: ReactNode; onSelect: (d: DripDetail) => void | string | Promise<void | string> };
export type DripDetail = { target: string; url: string; title: string };
export type DripLabels = { hint: string; open: string; opened: string; copied: string; linkCopied: string; shared: string; failed: string; dark: string; light: string } & Record<DripBuiltIn, string>;
export type DripShareProps = {
  src?: string;                          // the photo, or a picture of the document's first page
  alt?: string;
  url?: string;                          // the link that is shared; default: src if it is a web address, else this page
  title?: string;                        // text sent along with the link, and the email subject
  file?: Blob | string;                  // the real file for "more" (a PDF, say); default: the picture
  fileName?: string;                     // "photo.png"
  caption?: string;                      // words under the photo at rest, such as a file name; default: "Hold to share"
  targets?: (DripBuiltIn | DripTarget)[];   // 2 to 6
  /** Runs when a person picks a target. Return false to stop the built-in action and do your own. */
  onShare?: (d: DripDetail) => void | false;
  onOpen?: () => void;
  onClose?: () => void;
  theme?: "light" | "dark";              // "light"
  tone?: string;                         // drop colour, hex; default: read from the photo
  width?: number;                        // photo width in px (232)
  ratio?: number;                        // photo height ÷ width (1.25)
  radius?: number;                       // photo corner (24)
  edge?: boolean;                        // a hairline round the picture, for white document pages (false)
  speed?: number;                        // 1
  holdDelay?: number;                    // ms before a press counts as a hold (150)
  sound?: boolean;
  volume?: number;                       // 0–1 (0.6)
  autoplay?: boolean;
  idleDelay?: number;                    // ms of quiet before the demo starts again (6000)
  labels?: Partial<DripLabels>;
  loadFont?: boolean;
  backdrop?: boolean;                    // DEMO ONLY: the page around the component
  background?: string;                   // that page's colour
  className?: string;
  style?: CSSProperties;
};

const LABELS: DripLabels = {
  hint: "Hold to share", open: "Share", opened: "Opened {name}", copied: "Copied", linkCopied: "Saved", shared: "Shared", failed: "Couldn’t share", dark: "Dark", light: "Light",
  whatsapp: "Messages", gmail:"Mail", x:"Favorites", telegram:"Team", copy:"Collection", more:"More",
};
const TARGETS: DripBuiltIn[] = ["whatsapp", "gmail", "x", "telegram", "copy"];
const P = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={d} /></svg>;
const S = (d: ReactNode) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
const ICONS: Record<DripBuiltIn, ReactNode> = {
  whatsapp:S(<path d="M4 4h16v13H9l-5 4z"/>),
  gmail:S(<path d="M3 5h18v14H3zM3 5l9 8 9-8"/>),
  x:S(<path d="M12 21 3 11Q0 1 12 6Q24 1 21 11Z"/>),
  telegram:S(<><circle cx="12" cy="7" r="4"/><path d="M3 21q0-13 18 0Z"/></>),

  copy: S(<><rect x="8.5" y="8.5" width="12" height="12" rx="3.5" /><path d="M15.5 5A2.5 2.5 0 0 0 13 3.500H6.500a3 3 0 0 0-3 3V13A2.500 2.500 0 0 0 5 15.500" /></>),
  more: S(<><path d="M12 14.500V3.500M8 7l4-3.800L16 7" /><path d="M7 10.500H6.500a2.500 2.500 0 0 0-2.500 2.500v5A2.500 2.500 0 0 0 6.500 20.500h11A2.500 2.500 0 0 0 20 18v-5a2.500 2.500 0 0 0-2.500-2.500H17" /></>),
};

const cl = (v: number) => Math.max(0, Math.min(1, v)), ease = (v: number) => v * v * (3 - 2 * v), mix = (a: number, b: number, k: number) => a + (b - a) * k;
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const TOP = 12, R = 25;

/* ---------------------------------------------------------------- the liquid */
const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAG = `precision highp float;uniform vec2 S;uniform float K,M,KN,Q,RD,E;uniform vec4 C[6],B;uniform vec3 T;uniform sampler2D P;
float box(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float smin(float a,float b,float k){k=max(k,.001);float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec3 ph(vec2 u,float b){return texture2D(P,clamp(u,.001,.999),b).rgb;}
/* the photo gone molten: its lower part, soft */
vec3 melt(vec2 u){vec2 m=vec2(mix(.5,u.x,.8),u.y>1.?1.-min((u.y-1.)*.45,.2):u.y);vec3 c=vec3(0.);
 for(int k=0;k<10;k++){float t=float(k)*2.39996,r=sqrt((float(k)+.5)/10.)*.13;c+=ph(vec2(m.x+cos(t)*r,m.y-abs(sin(t))*r),4.5);}return c*.1;}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y*K-gl_FragCoord.y)/K;
 float dr=1e4,c=box(p-B.xy,B.zw*.5,RD),j=c;
 for(int i=0;i<6;i++){if(C[i].z<.5)continue;float q=length(p-C[i].xy)-C[i].z;dr=smin(dr,q,KN);j=smin(j,q,C[i].w);}
 float d=min(j,dr);if(d>1.){gl_FragColor=vec4(0.);return;}
 vec2 u=(p-B.xy)/B.zw+.5;float s=max(smoothstep(-18.*M,1.5,p.y-(B.y+B.w*.5)),0.);
 vec3 pic=ph(u,-.5);pic=mix(pic,vec3(.5),E*(1.-smoothstep(.4,1.4,abs(c+.5)))*.3);
 if(c>1.)s=max(s,smoothstep(1.,14.,c));
 /* away from the photo each drop settles into one clean colour taken from it */
 vec3 mol=mix(melt(vec2(clamp(u.x,0.,1.),u.y)),T,max(smoothstep(0.,22.,c),smoothstep(.2,.7,Q)));
 mol*=min(1.,.36/max(dot(mol,vec3(.3,.59,.11)),.01));   /* never so light that a white logo gets lost */
 s=max(s,smoothstep(.5,.95,Q));float a=1.-smoothstep(-.6/K,.6/K,d);gl_FragColor=vec4(mix(pic,mol,s)*a,a);}`;
type Frame = { drops: number[]; box: number[]; radius: number; melt: number; knit: number; pulled: number; tone: number[]; edge: number };
type Liquid = { draw: (f: Frame) => void; free: () => void };
function makeLiquid(host: HTMLElement, W: number, H: number, pic: HTMLCanvasElement, onLost: () => void): Liquid | null {
  const cv = document.createElement("canvas"), dpr = window.devicePixelRatio || 1, K = Math.min(dpr, 3) * (dpr > 1.4 ? 1 : 2);
  cv.width = W * K; cv.height = H * K;
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p);
  const lose = () => gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { lose(); return null; }
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const u = (n: string) => gl.getUniformLocation(p, n), U = { M: u("M"), KN: u("KN"), Q: u("Q"), RD: u("RD"), E: u("E"), C: u("C"), B: u("B"), T: u("T") };
  gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(u("S"), W, H); gl.uniform1f(u("K"), K);
  let freed = false;
  cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (!freed) { freed = true; cv.remove(); onLost(); } });
  host.appendChild(cv);
  return {
    draw(f) {
      gl.uniform4fv(U.C, new Float32Array(f.drops)); gl.uniform4fv(U.B, new Float32Array(f.box)); gl.uniform3fv(U.T, new Float32Array(f.tone));
      gl.uniform1f(U.M, f.melt); gl.uniform1f(U.KN, f.knit); gl.uniform1f(U.Q, f.pulled); gl.uniform1f(U.RD, f.radius); gl.uniform1f(U.E, f.edge); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    free() { if (freed) return; freed = true; cv.remove(); lose(); },
  };
}

/* ---------------------------------------------------------------- colour of the drops */
function hexTone(hex: string) {
  let c = hex.replace("#", ""); if (c.length === 3) c = c.split("").map((x) => x + x).join("");
  const v = parseInt(c.slice(0, 6), 16); return Number.isNaN(v) ? [0.2, 0.2, 0.22] : [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255];
}
/** The photo's strongest clear hue. Yellow and gold turn muddy under a white logo, so they are skipped. */
function toneOf(im: CanvasImageSource) {
  const k = document.createElement("canvas"); k.width = k.height = 32; const x = k.getContext("2d")!; x.drawImage(im, 0, 0, 32, 32);
  const d = x.getImageData(0, 0, 32, 32).data, bins = Array.from({ length: 12 }, () => [0, 0, 0, 0]);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], hi = Math.max(r, g, b), c = hi - Math.min(r, g, b); if (hi < 24) continue;
    const h = Math.floor((c ? (hi === r ? ((g - b) / c + 6) % 6 : hi === g ? (b - r) / c + 2 : (r - g) / c + 4) : 0) * 2) % 12;
    const w = (0.004 + (c / 255) ** 2) * (h === 1 || h === 2 ? 0.02 : 1), q = bins[h]; q[0] += r * w; q[1] += g * w; q[2] += b * w; q[3] += w;
  }
  const q = bins.sort((a, b) => b[3] - a[3])[0], v = q.slice(0, 3).map((n) => n / (q[3] || 1) / 255), l = 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2], f = Math.min(1.25, 0.34 / Math.max(l, 0.01));
  return v.map((n) => cl((l + (n - l) * 1.18) * f));
}

/* ---------------------------------------------------------------- sounds, made in code */
type Hear = "drip" | "over" | "pull" | "done" | "back" | "no";

export default function DripShare(props: DripShareProps) {
  const {
    src = PHOTO, alt = "Photo", caption, targets = TARGETS, theme = "light", tone, width = 232, ratio = 1.25, radius = 24, edge = false,
    autoplay = false, idleDelay = 6000, labels, loadFont = true, backdrop = true, background, className, style,
  } = props;
  const L = useMemo(() => ({ ...LABELS, ...labels }), [labels]);
  const [mode, setMode] = useState(theme); useEffect(() => setMode(theme), [theme]);
  const sheet=true;

  const list = useMemo(() => targets.filter((t) => t !== "more" || sheet).slice(0, 6).map((t): DripTarget & { own: boolean } =>
    typeof t === "string" ? { id: t, label: L[t], icon: ICONS[t], onSelect: () => {}, own: false } : { ...t, own: true }), [targets, sheet, L]);
  const N = list.length, CW = width, CH = Math.round(width * ratio), BOT = TOP + CH, STEP = Math.min(58, 290 / Math.max(N - 1, 1)), W = Math.max(360, CW + 24), ROW = BOT + 26 + R, H = ROW + R + 16, FULL = H + 34;

  const root = useRef<HTMLDivElement>(null), fit = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), photo = useRef<HTMLButtonElement>(null), host = useRef<HTMLDivElement>(null), say = useRef<HTMLDivElement>(null), tick = useRef<SVGSVGElement>(null);
  const live = useRef({ ...props, list, L }); live.current = { ...props, list, L };
  const rest = caption ?? L.hint;

  /* narrower than its own width: the whole thing scales down */
  useEffect(() => {
    const f = fit.current!, s = stage.current!, set = () => { const k = Math.min(1, f.clientWidth / W); s.style.transform = k < 1 ? `scale(${k})` : ""; f.style.height = FULL * k + "px"; };
    set(); const ro = new ResizeObserver(set); ro.observe(f); return () => ro.disconnect();
  }, [W, FULL]);

  useEffect(() => {
    const el = stage.current!, face = photo.current!, btn = Array.from(el.querySelectorAll<HTMLButtonElement>(".gds-drop")), icon = btn.map((b) => b.firstElementChild as HTMLElement), words = say.current!, mark = tick.current!;
    const timers = new Set<number>(), big = Array(N).fill(0) as number[];
    const later = (f: () => void, ms: number) => { const id = window.setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); return id; };
    const nap = (ms: number) => new Promise<void>((r) => later(r, ms));
    let dead = false, t = 0, want = 0, c = 0, wantC = 0, pick = -1, hov = -1, busy = false, hold = false, demo = false, told = false, raf = 0, last = 0, msg = "", idle = 0, freeing = 0;
    let liquid: Liquid | null = null, plain = true, pic: HTMLCanvasElement | null = null, big3: HTMLImageElement | null = null, colour = tone ? hexTone(tone) : [0.2, 0.2, 0.22], spots: number[][] = [];
    const P = () => live.current, hear = (_:Hear)=>{};
    const paint = () => el.style.setProperty("--tone", `rgb(${colour.map((v) => Math.round(v * 255))})`); paint();

    /* the picture, cut to the photo's shape, kept ready for the shader */
    const im = new Image(); if (!src.startsWith("data:")) im.crossOrigin = "anonymous";
    im.onload = () => {
      if (dead) return;
      try {
        const k = document.createElement("canvas"), w = im.naturalWidth, h = im.naturalHeight, sw = Math.min(w, h / ratio), shh = Math.min(h, w * ratio); k.width = k.height = 1024;
        const x = k.getContext("2d")!; x.fillStyle = "#fff"; x.fillRect(0, 0, 1024, 1024); x.drawImage(im, (w - sw) / 2, (h - shh) / 2, sw, shh, 0, 0, 1024, 1024);
        if (!tone) colour = toneOf(k); else k.getContext("2d")!.getImageData(0, 0, 1, 1);
        pic = k; big3 = im; paint();
      } catch { /* a picture we may not read: plain drops */ }
    };
    im.src = src;

    const ready = () => {
      clearTimeout(freeing); if (t > 0) return;
      if (!liquid && pic && !reduced()) liquid = makeLiquid(host.current!, W, H, pic, () => { liquid = null; plain = true; if (!dead) draw(); });
      plain = !liquid; el.classList.toggle("gds-plain", plain);
    };
    const release = (ms: number) => { clearTimeout(freeing); freeing = window.setTimeout(() => { if (t === 0) { liquid?.free(); liquid = null; } }, ms); };

    function draw() {
      const drops: number[][] = [], q = pick >= 0 ? ease(cl((c - 0.12) / 0.88)) : 0;
      for (let i = 0; i < N; i++) {
        const m = i - (N - 1) / 2, p = plain ? cl(t * 1.6 - i * 0.12) : cl((t - i * (0.44 / Math.max(N - 1, 1))) / 0.56);
        const x = W / 2 + m * (plain ? STEP : mix(Math.min(37, (CW - 84) / Math.max(N - 1, 1)), STEP, ease(cl((p - 0.4) / 0.6)))), y = plain ? ROW : mix(BOT - R - 6, ROW, ease(p));
        const r = plain ? R * ease(p) : p > 0.015 ? R * (0.72 + 0.28 * ease(cl(p * 1.6))) : 0, neck = 46 * ease(cl(p * 5)) * (1 - 0.96 * ease(cl((p - 0.6) / 0.32)));
        drops.push([x, y, r ? r + big[i] * 5 : 0, neck, cl((p - 0.5) / 0.3)]);
      }
      spots = drops.map((d) => [d[0], d[1]]);
      let bx = W / 2, by = TOP + CH / 2, bw = CW, bh = CH, knit = 0;
      if (pick >= 0 && c > 0) {
        const [ox, oy] = drops[pick], e = ease(c), pull = 20 * Math.sin(Math.PI * cl(c));
        drops.forEach((d, i) => { const g = ease(cl(c * 1.5 - Math.abs(i - pick) * 0.08)); d[0] = mix(d[0], ox, g); d[1] = mix(d[1], oy, g); d[2] = i === pick ? mix(d[2], 34, e) : mix(d[2], 18, g); d[3] = Math.max(d[3], pull); d[4] *= 1 - cl(c * 3); });
        knit = 24 * Math.sin(Math.PI * cl(c)); bx = mix(bx, ox, q); by = mix(by, oy, q * q); bw = mix(bw, 6, q); bh = mix(bh, 6, q);
      }
      if (liquid && !plain && t > 0) {
        const C = drops.flatMap((d) => d.slice(0, 4)); while (C.length < 24) C.push(0);
        liquid.draw({ drops: C, box: [bx, by, bw, bh], radius: Math.min(mix(radius, CW / 2, q), bw / 2, bh / 2), melt: ease(cl(t * 6)) * (1 - ease(cl((t - 0.84) / 0.16))), knit, pulled: q, tone: colour, edge: edge ? 1 : 0 });
      }
      const wet = !plain && t > 0 && !!liquid; host.current!.style.visibility = wet ? "visible" : "hidden"; (face.firstElementChild as HTMLElement).style.opacity = wet ? "0" : plain && q ? String(1 - cl((q - 0.75) * 4)) : "1";
      (face.firstElementChild as HTMLElement).style.transform = plain && q ? `translate(${bx - W / 2}px,${by - TOP - CH / 2}px) scale(${bw / CW})` : "";
      drops.forEach((d, i) => {
        btn[i].style.transform = `translate(${d[0]}px,${d[1]}px)`; btn[i].style.setProperty("--r", `${d[2] / R}`); btn[i].style.visibility = t > 0.5 ? "visible" : wet || t > 0 ? "visible" : "hidden";
        icon[i].style.transform = `scale(${(0.6 + 0.4 * ease(d[4])) * (1 + big[i] * 0.14)})`; icon[i].style.opacity = String(d[4] * (hov >= 0 && hov !== i ? 1 - 0.35 * big[hov] : 1));
      });
      if (pick >= 0) mark.style.transform = `translate(${drops[pick][0]}px,${drops[pick][1]}px)`; mark.style.opacity = pick >= 0 ? String(cl((c - 0.75) * 4)) : "0"; mark.classList.toggle("gds-on", c > 0.85);
      /* the words sit under the photo at rest and under the drops when it is open */
      const open = t > 0.5, under = busy ? pick : hov; words.style.top = (open ? H - 8 : BOT + 16) + "px"; words.style.opacity = busy || t < 0.03 || t > 0.9 ? "1" : "0";
      words.style.transform = open && under >= 0 ? `translateX(${Math.max(-125, Math.min(125, drops[under][0] - W / 2))}px)` : "none";
      const text = busy ? msg : open ? (hov >= 0 ? P().list[hov]?.label : "") : P().caption ?? P().L.hint; if (words.textContent !== (text || "\u00a0")) words.textContent = text || "\u00a0";
    }
    const loop = (n: number) => {
      const dt = (Math.min(40, n - last) / 1000) * (P().speed ?? 1); last = n; const step = (v: number, to: number, d: number) => (v < to ? Math.min(to, v + dt / d) : Math.max(to, v - dt / d));
      t = step(t, want, plain ? 0.35 : want ? 1.45 : 0.75); c = step(c, wantC, wantC ? 0.62 : 0.7); let more = t !== want || c !== wantC;
      for (let i = 0; i < N; i++) { const to = hov === i && !busy ? 1 : 0; big[i] += (to - big[i]) * Math.min(1, dt * 16); if (Math.abs(to - big[i]) > 0.004) more = true; else big[i] = to; }
      draw(); raf = more ? requestAnimationFrame(loop) : 0; if (!more && t === 0) release(8000);
    };
    const wake = () => { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const tabs = (on: boolean) => { btn.forEach((b) => { b.tabIndex = on ? 0 : -1; }); face.setAttribute("aria-expanded", String(on)); };
    const open = () => { if (want || busy) return; ready(); want = 1; hear("drip"); if (!demo) { tabs(true);  told = true; P().onOpen?.(); } wake(); };
    const close = (quiet = false) => { if (!want) return; want = 0; hov = -1; tabs(false); if (!quiet) hear("back"); if (told) { told = false; P().onClose?.(); } wake(); };
    const over = (i: number) => { if (i !== hov) { hov = i; if (i >= 0) hear("over"); wake(); } };

    /* ---- what each drop does ---- */
    const act = async (i:number) => {
      const x = P().list[i], d = {target:x.id, url:src, title:P().title??""};
      P().onShare?.(d);
      if(x.own) await x.onSelect(d);
      return x.label+" selected";
    };

    const choose = async (i: number) => {
      if (busy || !want) return; busy = true; pick = i; hov = -1; msg = ""; wantC = 1; hear("pull"); const mine = demo, work = mine ? Promise.resolve(P().list[i].label) : act(i); tabs(false); wake();
      await nap(620 / (P().speed ?? 1)); const r = await work; if (dead) return; msg = r === null ? P().L.failed : r; if (!mine) hear(r === null ? "no" : "done"); draw(); await nap(1100); if (dead) return;
      /* the drop lets the photo out again */
      wantC = 0; wake(); await nap(720 / (P().speed ?? 1)); if (dead) return; pick = -1; busy = false; close(true);
    };

    /* ---- hand ---- */
    const at = (e: PointerEvent) => { const b = el.getBoundingClientRect(), k = b.width / W; return [(e.clientX - b.left) / k, (e.clientY - b.top) / k]; };
    const which = ([x, y]: number[]) => { if (t < 0.75) return -1; let m = -1, d0 = 33; spots.forEach((s, i) => { const d = Math.hypot(x - s[0], y - s[1]); if (d < d0) { d0 = d; m = i; } }); return m; };
    let timer = 0, from = [0, 0], down = false;
    const onDown = (e: PointerEvent) => {
      if (busy || e.button) return; from = at(e); down = true; hold = false; if (want) return;
      if (!face.contains(e.target as Node)) { down = false; return; }
      ready(); clearTimeout(timer); timer = window.setTimeout(() => { hold = true; try { el.setPointerCapture(e.pointerId); } catch { /* gone */ } open(); }, P().holdDelay ?? 150);
    };
    const onMove = (e: PointerEvent) => {
      if (busy) return; const p = at(e); if (down && !hold && !want && Math.hypot(p[0] - from[0], p[1] - from[1]) > 10) { clearTimeout(timer); down = false; }
      if (demo) return; const h = want ? which(p) : -1; over(h); el.style.cursor = h >= 0 ? "pointer" : "";
    };
    const onUp = (e: PointerEvent) => {
      clearTimeout(timer); const mine = down; down = false; if (busy || !mine) return; const h = which(at(e));
      if (want && h >= 0) { hold = false; choose(h); return; } if (hold) { hold = false; close(); return; } if (want) close(); else open();
    };
    const onCancel = () => { clearTimeout(timer); down = false; if (hold && !busy) close(); hold = false; };
    const onLeave = () => { if (!hold && !busy && !demo) over(-1); };
    const onTouch = (e: TouchEvent) => { if (hold) e.preventDefault(); };
    const onMenu = (e: Event) => e.preventDefault(), onDrag = (e: Event) => e.preventDefault();
    const onAway = (e: PointerEvent) => { if (want && !busy && !demo && !el.contains(e.target as Node)) close(); };
    const onKey = (e: KeyboardEvent) => {
      const i = btn.indexOf(document.activeElement as HTMLButtonElement);
      if (e.key === "Escape" && want && !busy) { e.preventDefault(); close(); face.focus({ preventScroll: true }); }
      else if (e.key === "Enter" || e.key === " ") { if (e.repeat || busy) { e.preventDefault(); return; } e.preventDefault(); if (i >= 0) { if (t > 0.75) { face.focus({ preventScroll: true }); choose(i); } } else if (want) close(); else { open(); later(() => { if (want && document.activeElement === face) btn[0]?.focus({ preventScroll: true }); }, (plain ? 300 : 1150) / (P().speed ?? 1)); } }
      else if (want && i >= 0 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { e.preventDefault(); btn[(i + (e.key === "ArrowRight" ? 1 : N - 1)) % N].focus({ preventScroll: true }); }
    };
    const onFocus = (e: FocusEvent) => { const i = btn.indexOf(e.target as HTMLButtonElement); if (i >= 0 && !busy) over(i); };
    el.addEventListener("pointerdown", onDown); el.addEventListener("pointermove", onMove); el.addEventListener("pointerup", onUp); el.addEventListener("pointercancel", onCancel); el.addEventListener("pointerleave", onLeave);
    el.addEventListener("touchmove", onTouch, { passive: false }); el.addEventListener("contextmenu", onMenu); el.addEventListener("dragstart", onDrag); el.addEventListener("keydown", onKey); el.addEventListener("focusin", onFocus);
    document.addEventListener("pointerdown", onAway);
    /* screen readers press the buttons themselves */
    const onClick = (e: MouseEvent) => { if (e.detail !== 0 || busy) return; const i = btn.findIndex((b) => b.contains(e.target as Node)); if (i >= 0) choose(i); else if (face.contains(e.target as Node)) (want ? close() : open()); };
    el.addEventListener("click", onClick);

    /* ---- autoplay: a silent tour while nobody touches it ---- */
    let turn = 0, seen = true, next = 0;
    const tour = async () => {
      const mine = ++turn, on = () => !dead && mine === turn;
      while (on()) {
        if (document.hidden || !seen || !pic && !im.complete || busy || t > 0) { await nap(400); continue; }
        demo = true; open(); await nap(2100); if (!on()) return;
        over(next % N); await nap(700); if (!on()) return;
        choose(next % N); next += 2; await nap(4200); if (!on()) return;
      }
    };
    const again = () => { clearTimeout(idle); idle = window.setTimeout(() => (want || busy || t > 0 ? again() : tour()), Math.max(1000, idleDelay)); };
    const box = root.current!;
    const touch = () => { turn++; if (demo) { if (want && !busy) { hov = -1; tabs(true);  } demo = false; } if (autoplay) again(); };
    box.addEventListener("pointerdown", touch, true); box.addEventListener("keydown", touch, true);
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([x]) => { seen = x.isIntersecting; }) : null; io?.observe(el);
    if (autoplay && !reduced()) idle = window.setTimeout(tour, 900);

    tabs(false); ready(); draw();
    return () => {
      dead = true; turn++; cancelAnimationFrame(raf); clearTimeout(idle); clearTimeout(timer); clearTimeout(freeing); timers.forEach(clearTimeout); io?.disconnect(); im.onload = null; liquid?.free();
      el.removeEventListener("pointerdown", onDown); el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerup", onUp); el.removeEventListener("pointercancel", onCancel); el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("touchmove", onTouch); el.removeEventListener("contextmenu", onMenu); el.removeEventListener("dragstart", onDrag); el.removeEventListener("keydown", onKey); el.removeEventListener("focusin", onFocus); el.removeEventListener("click", onClick);
      document.removeEventListener("pointerdown", onAway); box.removeEventListener("pointerdown", touch, true); box.removeEventListener("keydown", touch, true);
    };
    // everything else is read through `live`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, tone, width, ratio, radius, edge, N, autoplay, idleDelay, rest]);

  return (
    <div ref={root} data-theme={mode} className={"gds" + (backdrop ? " gds-page" : "") + (className ? " " + className : "")} style={{ ...(background ? { ["--gds-bg" as any]: background } : null), ...style }}>
      <style>{CSS}</style>
      <div ref={fit} className="gds-fit" style={{ maxWidth: W, height: FULL }}>
        <div ref={stage} className="gds-stage" role="group" aria-label={L.open} style={{ width: W, height: FULL }}>
          <button ref={photo} type="button" className="gds-photo" aria-label={`${L.open}: ${alt}`} aria-expanded={false} style={{ left: (W - CW) / 2, top: TOP, width: CW, height: CH, borderRadius: radius }}>
            <img src={src} alt="" draggable={false} className={edge ? "gds-edge" : undefined} style={{ borderRadius: radius }} />
          </button>
          <div ref={host} className="gds-host" aria-hidden="true" style={{ width: W, height: H }} />
          {list.map((x) => <button type="button" className="gds-drop" key={x.id} aria-label={x.label} tabIndex={-1} style={{ visibility: "hidden" }}><span>{x.icon}</span></button>)}
          <svg ref={tick} className="gds-tick" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 14.5l4.300 4.300L20.500 10" /></svg>
          <div ref={say} className="gds-say" aria-live="polite" style={{ top: BOT + 16 }}>{rest}</div>
        </div>
      </div>
      {backdrop && <button type="button" className="gds-mode" onClick={() => setMode(mode === "dark" ? "light" : "dark")}>{mode === "dark" ? L.light : L.dark}</button>}
    </div>
  );
}

const CSS = `
/* kit-shield: a site's own resets must not change the component */
.gds, .gds *, .gds *::before, .gds *::after { box-sizing: border-box; }
.gds button { font: inherit; color: inherit; letter-spacing: inherit; line-height: inherit; border: 0; background: none; padding: 0; margin: 0; outline: 0; box-shadow: none; appearance: none; -webkit-tap-highlight-color: transparent; }
.gds svg, .gds img, .gds canvas { display: block; max-width: none; margin: 0; }
.gds{--gds-bg:#f3f3f2;--muted:#6e6e73;--ink:#1d1d1f;position:relative;width:100%;color:var(--ink);font:400 14px/20px Inter,system-ui,sans-serif;letter-spacing:-.011em;-webkit-font-smoothing:antialiased;text-align:left}
.gds[data-theme=dark]{--gds-bg:#000;--muted:#98989d;--ink:#f5f5f7}
/* DEMO ONLY: the page around the component */
.gds.gds-page{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--gds-bg);overflow:hidden}
.gds .gds-mode{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);min-width:44px;height:44px;color:var(--muted);cursor:pointer}
.gds .gds-fit{position:relative;width:100%;margin:0 auto}
.gds .gds-stage{position:absolute;left:0;top:0;transform-origin:0 0;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.gds .gds-photo{position:absolute;cursor:pointer;touch-action:pan-y}
.gds .gds-photo img{width:100%;height:100%;object-fit:cover;pointer-events:none;-webkit-user-drag:none}
.gds .gds-edge{outline:1px solid rgba(128,128,128,.3);outline-offset:-1px}
.gds .gds-photo:focus-visible{box-shadow:0 0 0 4px rgba(0,125,250,.6)}
.gds .gds-host{position:absolute;left:0;top:0;pointer-events:none;visibility:hidden}.gds .gds-host canvas{width:100%;height:100%}
.gds .gds-drop{position:absolute;left:-25px;top:-25px;width:50px;height:50px;border-radius:50%;display:grid;place-items:center;color:#fff;cursor:pointer}
.gds.gds .gds-drop{color:#fff}
.gds .gds-drop::before{content:"";position:absolute;inset:0;border-radius:50%;background:var(--tone);transform:scale(var(--r,0));opacity:0}
.gds .gds-plain .gds-drop::before{opacity:1}
.gds .gds-drop:focus-visible{box-shadow:0 0 0 4px rgba(0,125,250,.6)}
.gds .gds-drop>span{position:relative;display:block;width:24px;height:24px;opacity:0;pointer-events:none}
.gds .gds-drop svg,.gds .gds-drop img{width:100%;height:100%}.gds .gds-white{filter:brightness(0) invert(1)}.gds .gds-x{display:block;width:100%;height:100%;transform:scale(.84)}
.gds .gds-tick{position:absolute;left:-14px;top:-14px;width:28px;height:28px;color:#fff;opacity:0;pointer-events:none}
.gds .gds-tick path{stroke-dasharray:20;stroke-dashoffset:20}.gds .gds-tick.gds-on path{stroke-dashoffset:0;transition: stroke-dashoffset 300ms cubic-bezier(0.22, 1, 0.36, 1)}
.gds .gds-say{position:absolute;left:0;right:0;text-align:center;color:var(--muted);pointer-events:none;transition: opacity 200ms cubic-bezier(0.22, 1, 0.36, 1)}
@media (prefers-reduced-motion:reduce){.gds .gds-tick path{transition:none!important}}
`;

/** The demo photo, so the component shows something with no props. Pass your own with src. */
const PHOTO = art(31,"landscape");
