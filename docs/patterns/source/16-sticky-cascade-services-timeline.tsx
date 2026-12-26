/** Adapted from Cue · MIT. See THIRD_PARTY.md. */
"use client";

import { art } from "./art";
import React, { useRef, type CSSProperties } from 'react';
import { motion, useScroll, useTransform, type Variants } from 'framer-motion';

/* ═══ Types ══════════════════════════════════════════ */
export interface ServiceItem {
  num: string;
  title: string;
  color: string;
  top: number;
  tags: string[];
  desc: string;
  img: string;
}
export interface ExperienceItem {
  role: string;
  date: string;
  workplace: string;
  desc: string;
}

export type ServicesAboutPageProps = {
  services?: ServiceItem[];             // the sticky stacked cards
  servicesBadge?: string;               // pill above the services intro
  servicesHeading?: string;             // intro line above the cards
  aboutBadge?: string;                  // pill above the about text
  aboutParagraphs?: [string, string];   // the two blur-in about paragraphs
  experience?: ExperienceItem[];        // timeline rows
  accent?: string;                      // colour of the two badge labels
  className?: string;
  style?: CSSProperties;
};

/* ═══ Defaults ═══════════════════════════════════════ */
const DEFAULT_SERVICES: ServiceItem[] = [
  { num: '01', title: 'Collect references', color: '#F9FFDE', top: 120,
    tags: ['Paper', 'Workshop'],
    desc: 'A good reference can be a bus ticket or a leaf. Keep a folder of pieces that catch your eye, with a note about the detail you want to remember.',
    img: art(9, "landscape") },
  { num: '02', title: 'Test the palette', color: '#D9F0FF', top: 150,
    tags: ['Ink', 'Workshop'],
    desc: 'Print a small strip of each color on the same paper as the final work. Compare them in daylight and under the lights where the piece will hang.',
    img: art(10, "landscape") },
  { num: '03', title: 'Plan the edition', color: '#D8FFAB', top: 180,
    tags: ['Proofs', 'Workshop'],
    desc: 'Choose a size and paper weight before you set up the press. Keep the first clean print as the reference for the rest of the run.',
    img: art(11, "landscape") },
  { num: '04', title: 'Hang the work', color: '#84F5E8', top: 210,
    tags: ['Space', 'Workshop'],
    desc: 'Lay the prints out on the floor and try a few different orders. Move the whole sequence to the wall once the spacing feels right.',
    img: art(12, "landscape") },
];

const DEFAULT_EXPERIENCE: ExperienceItem[] = [
  { role: 'Collect references',        date: '2024 - Present', workplace: 'Archive',
    desc: 'We started with a set of field sketches.' },
  { role: 'Test the palette',    date: '2023 - 2024',    workplace: 'Ink room',
    desc: 'The first proofs used two inks.' },
  { role: 'Plan the edition',  date: '2022 - 2023',    workplace: 'Press',
    desc: 'A small press made room for larger editions.' },
  { role: 'Hang the work',       date: '2020 - 2022',    workplace: 'Gallery',
    desc: 'The final collection traveled to three galleries.' },
];

const EASE_HERO = [0.16, 1, 0.3, 1] as const;

const cardReveal: Variants = {
  hidden: { y: 100, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { duration: 0.8, ease: EASE_HERO } },
};

/* ═══ ServiceCard ════════════════════════════════════ */
function ServiceCard({ data, index }: { data: ServiceItem; index: number }) {
  return (
    <motion.div
      className="w-full max-w-[1000px] mx-auto sticky"
      style={{ top: data.top, zIndex: index + 1 }}
      variants={cardReveal}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-100px' }}
    >
      <div className="flex drop-shadow-sm">
        {/* Flat tab */}
        <div
          className="flex items-center gap-4 px-6 py-4 rounded-tl-[16px] relative z-10 w-[240px] md:w-[280px]"
          style={{ backgroundColor: data.color }}
        >
          <span className="text-[18px] font-medium text-[#101519]">{data.num}</span>
          <span className="text-[20px] md:text-[24px] font-medium text-[#101519] whitespace-nowrap">{data.title}</span>
        </div>
        {/* Skewed mask */}
        <div className="w-[80px] relative overflow-hidden -ml-4 z-0">
          <div
            className="absolute inset-0 rounded-tr-[16px] origin-bottom-left"
            style={{ backgroundColor: data.color, transform: 'skewX(50deg)' }}
          />
        </div>
      </div>

      {/* Body */}
      <div
        className="flex flex-col md:flex-row gap-[32px] p-[32px] md:p-[48px] rounded-tr-[16px] rounded-b-[16px] drop-shadow-2xl shadow-black/5"
        style={{ backgroundColor: data.color }}
      >
        <div className="w-full md:w-1/2 flex flex-col gap-6 md:gap-8 justify-center">
          <div className="flex flex-wrap gap-2">
            {data.tags.map(t => (
              <span key={t} className="text-[14px] md:text-[14px] font-medium text-[#414548] border border-[#929496] px-3 py-1 rounded-full uppercase tracking-wide">{t}</span>
            ))}
          </div>
          <p className="text-[14px] text-[#101519] leading-relaxed max-w-[90%]">{data.desc}</p>
        </div>
        <div className="w-full md:w-1/2">
          <div className="w-full aspect-video rounded-[8px] overflow-hidden bg-white/20">
            <motion.img
              src={data.img}
              alt={data.title}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.05, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ═══ ServicesDeck ═══════════════════════════════════ */
const DEFAULT_SERVICES_HEADING = 'How a sketch becomes a limited edition print';

export function ServicesDeck({
  items = DEFAULT_SERVICES,
  badge = 'Print workshop',
  heading = DEFAULT_SERVICES_HEADING,
  accent,
}: { items?: ServiceItem[]; badge?: string; heading?: string; accent?: string }) {
  return (
    <section id="services" className="pt-[96px] w-full flex flex-col items-center gap-[64px] bg-white px-4">
      <div className="flex flex-col items-center text-center gap-6 z-10 relative">
        <div className="text-[14px] font-medium text-[#E1790A] border border-[#B5B7B8] px-4 py-2 rounded-full uppercase tracking-wider bg-white" style={accent ? { color: accent } : undefined}>
          {badge}
        </div>
        <h4 className="text-[20px] md:text-[24px] font-medium text-[#101519] max-w-[700px] leading-snug">
          {heading}
        </h4>
      </div>
      <div className="w-full flex flex-col relative pb-[200px]">
        {items.map((s, i) => <ServiceCard key={s.num} data={s} index={i} />)}
      </div>
    </section>
  );
}

/* ═══ BlurText ═══════════════════════════════════════ */
function BlurText({ text, className }: { text: string; className?: string }) {
  const words = text.split(' ');
  const container: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.04, delayChildren: 0.1 } },
  };
  const child: Variants = {
    hidden: { opacity: 0, y: 10, filter: 'blur(10px)', transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
    visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
  };
  return (
    <motion.div
      style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center' }}
      className={className}
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-50px' }}
    >
      {words.map((w, i) => (
        <motion.span key={i} variants={child} style={{ marginRight: '0.25em' }}>{w}</motion.span>
      ))}
    </motion.div>
  );
}

/* ═══ ExperienceRow ══════════════════════════════════ */
function ExperienceRow({ data, isLast }: { data: ExperienceItem; isLast: boolean }) {
  return (
    <div className="flex flex-row gap-6 md:gap-12 w-full relative z-10 group">
      <div className="w-[40px] flex flex-col items-center shrink-0 mt-2 relative">
        <motion.div
          initial={{ opacity: 0.2 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: false, margin: '-150px' }}
          transition={{ duration: 0.4 }}
          className="w-[12px] h-[12px] rounded-full border-[2px] border-[#101519] bg-white z-20"
        />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.6, ease: 'easeOut', delay: 0.1 }}
        className={`flex flex-col gap-4 w-full ${isLast ? 'pb-0' : 'pb-16'}`}
      >
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
          <h5 className="text-[20px] text-[#101519] font-semibold">{data.role}</h5>
          <p className="text-[14px] text-[#606366] whitespace-nowrap">{data.date}</p>
        </div>
        <p className="text-[14px] text-[#606366] uppercase tracking-widest">{data.workplace}</p>
        <p className="text-[16px] text-[#606366] leading-relaxed max-w-[600px]">{data.desc}</p>
      </motion.div>
    </div>
  );
}

/* ═══ AboutTimeline ══════════════════════════════════ */
export function AboutTimeline({
  paragraphs = [
    "Our first workshop was a table by the window, a roller and a set of borrowed tools.",
    "The room has grown since then. We still start each edition by hand.",
  ],
  experience = DEFAULT_EXPERIENCE,
  badge = 'The studio',
  accent,
}: {
  paragraphs?: [string, string];
  experience?: ExperienceItem[];
  badge?: string;
  accent?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start center', 'end center'] });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="about" className="py-[96px] w-full min-h-screen flex flex-col items-center gap-[64px] bg-white px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="text-[14px] text-[#E1790A] border border-[#B5B7B8] rounded-full px-4 py-2 uppercase tracking-wide font-medium"
        style={accent ? { color: accent } : undefined}
      >
        {badge}
      </motion.div>

      <div className="max-w-[800px] flex flex-col gap-8 text-center text-balance mx-auto">
        <BlurText text={paragraphs[0]} className="text-[24px] md:text-[32px] md:leading-[1.4] text-[#101519]" />
        <BlurText text={paragraphs[1]} className="text-[20px] md:text-[28px] md:leading-[1.4] text-[#606366]" />
      </div>

      <div ref={containerRef} className="flex flex-col w-full max-w-[800px] mt-[64px] relative">
        <div className="absolute left-[19px] top-[14px] bottom-[10px] w-[2px] bg-[#101519] opacity-20 z-0" />
        <motion.div
          style={{ scaleY, transformOrigin: 'top' }}
          className="absolute left-[19px] top-[14px] bottom-[10px] w-[2px] bg-[#101519] z-10"
        />
        {experience.map((item, i) => (
          <ExperienceRow key={i} data={item} isLast={i === experience.length - 1} />
        ))}
      </div>
    </section>
  );
}

/* ═══ Wrapper ═══════════════════════════════════════ */
export default function ServicesAboutPage({
  services = DEFAULT_SERVICES,
  servicesBadge,
  servicesHeading,
  aboutBadge,
  aboutParagraphs,
  experience = DEFAULT_EXPERIENCE,
  accent,
  className,
  style,
}: ServicesAboutPageProps = {}) {
  return (
    <main className={`bg-white min-h-screen font-['Manrope',sans-serif]${className ? ` ${className}` : ''}`} style={{ scrollBehavior: 'smooth', overflowX: 'clip', ...style }}>
      <ServicesDeck items={services} badge={servicesBadge} heading={servicesHeading} accent={accent} />
      <AboutTimeline paragraphs={aboutParagraphs} experience={experience} badge={aboutBadge} accent={accent} />
      <style>{`
*{box-sizing:border-box;border:0 solid transparent} h2,h3,h4,p{margin:0;font-weight:inherit}button{cursor:pointer;min-height:44px;font:inherit}main{font:16px/1.5 Inter,system-ui,sans-serif} img{display:block}
[class~="-ml-4"]{margin-left:-16px}
[class~="absolute"]{position:absolute}
[class~="aspect-video"]{aspect-ratio:16/9}
[class~="bg-[#101519]"]{background-color:#101519}
[class~="bg-white"]{background-color:#fff}
[class~="bg-white/20"]{background-color:#fff3}
[class~="border"]{border-width:1px}
[class~="border-[#101519]"]{border-color:#101519}
[class~="border-[#929496]"]{border-color:#929496}
[class~="border-[#B5B7B8]"]{border-color:#B5B7B8}
[class~="border-[2px]"]{border-width:2px}
[class~="bottom-[10px]"]{bottom:10px}
[class~="drop-shadow-sm"]{filter:drop-shadow(0 2px 2px #0001)}
[class~="flex"]{display:flex}
[class~="flex-col"]{flex-direction:column}
[class~="flex-row"]{flex-direction:row}
[class~="flex-wrap"]{flex-wrap:wrap}
[class~="font-medium"]{font-weight:500}
[class~="font-semibold"]{font-weight:600}
[class~="gap-2"]{gap:8px}
[class~="gap-4"]{gap:16px}
[class~="gap-6"]{gap:24px}
[class~="gap-8"]{gap:32px}
[class~="gap-[32px]"]{gap:32px}
[class~="gap-[64px]"]{gap:64px}
[class~="h-[12px]"]{height:12px}
[class~="h-full"]{height:100%}
[class~="inset-0"]{inset:0px}
[class~="items-center"]{align-items:center}
[class~="justify-center"]{justify-content:center}
[class~="leading-relaxed"]{line-height:1.625}
[class~="leading-snug"]{line-height:1.375}
[class~="left-[19px]"]{left:19px}
[class~="max-w-[1000px]"]{max-width:1000px}
[class~="max-w-[600px]"]{max-width:600px}
[class~="max-w-[700px]"]{max-width:700px}
[class~="max-w-[800px]"]{max-width:800px}
[class~="max-w-[90%]"]{max-width:90%}
[class~="min-h-screen"]{min-height:100vh}
[class~="mt-2"]{margin-top:8px}
[class~="mt-[64px]"]{margin-top:64px}
[class~="mx-auto"]{margin-inline:auto}
[class~="object-cover"]{object-fit:cover}
[class~="opacity-20"]{opacity:.20}
[class~="origin-bottom-left"]{transform-origin:bottom left}
[class~="overflow-hidden"]{overflow:hidden}
[class~="p-[32px]"]{padding:32px}
[class~="pb-0"]{padding-bottom:0px}
[class~="pb-16"]{padding-bottom:64px}
[class~="pb-[200px]"]{padding-bottom:200px}
[class~="pt-[96px]"]{padding-top:96px}
[class~="px-3"]{padding-inline:12px}
[class~="px-4"]{padding-inline:16px}
[class~="px-6"]{padding-inline:24px}
[class~="py-1"]{padding-block:4px}
[class~="py-2"]{padding-block:8px}
[class~="py-4"]{padding-block:16px}
[class~="py-[96px]"]{padding-block:96px}
[class~="relative"]{position:relative}
[class~="rounded-[8px]"]{border-radius:8px}
[class~="rounded-b-[16px]"]{border-radius:0 0 16px 16px}
[class~="rounded-full"]{border-radius:999px}
[class~="rounded-tl-[16px]"]{border-top-left-radius:16px}
[class~="rounded-tr-[16px]"]{border-top-right-radius:16px}
[class~="shrink-0"]{flex-shrink:0}
[class~="sticky"]{position:sticky}
[class~="text-[#101519]"]{color:#101519}
[class~="text-[#414548]"]{color:#414548}
[class~="text-[#606366]"]{color:#606366}
[class~="text-[#E1790A]"]{color:#E1790A}
[class~="text-[14px]"]{font-size:14px}
[class~="text-[14px]"]{font-size:14px}
[class~="text-[14px]"]{font-size:14px}
[class~="text-[16px]"]{font-size:16px}
[class~="text-[18px]"]{font-size:18px}
[class~="text-[20px]"]{font-size:20px}
[class~="text-[24px]"]{font-size:24px}
[class~="text-balance"]{text-wrap:balance}
[class~="text-center"]{text-align:center}
[class~="top-[14px]"]{top:14px}
[class~="tracking-wide"]{letter-spacing:.025em}
[class~="tracking-wider"]{letter-spacing:.05em}
[class~="tracking-widest"]{letter-spacing:.1em}
[class~="uppercase"]{text-transform:uppercase}
[class~="w-[12px]"]{width:12px}
[class~="w-[240px]"]{width:240px}
[class~="w-[2px]"]{width:2px}
[class~="w-[40px]"]{width:40px}
[class~="w-[80px]"]{width:80px}
[class~="w-full"]{width:100%}
[class~="whitespace-nowrap"]{white-space:nowrap}
[class~="z-0"]{z-index:0}
[class~="z-10"]{z-index:10}
[class~="z-20"]{z-index:20}
@media(min-width:768px){
[class~="md:flex-row"]{flex-direction:row}
[class~="md:gap-12"]{gap:48px}
[class~="md:gap-8"]{gap:32px}
[class~="md:items-center"]{align-items:center}
[class~="md:justify-between"]{justify-content:space-between}
[class~="md:leading-[1.4]"]{line-height:1.4}
[class~="md:p-[48px]"]{padding:48px}
[class~="md:text-[14px]"]{font-size:14px}
[class~="md:text-[24px]"]{font-size:24px}
[class~="md:text-[28px]"]{font-size:28px}
[class~="md:text-[32px]"]{font-size:32px}
[class~="md:w-1/2"]{width:50%}
[class~="md:w-[280px]"]{width:280px}
}
@media(min-width:1024px){
}
@media(max-width:767px){.sticky{top:10px!important}.sticky>div:last-child{padding:20px;gap:10px} .sticky img{max-height:25vh}}

        @media (prefers-reduced-motion: reduce) {
          main * { animation: none !important; transition: none !important; filter: none !important; }
        }
      `}</style>
    </main>
  );
}
