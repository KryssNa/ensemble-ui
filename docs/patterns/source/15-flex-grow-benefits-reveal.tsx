/** Adapted from Cue · MIT. See THIRD_PARTY.md. */
"use client";

import { art } from "./art";
import React from 'react';

export interface BenefitItem {
  num: string;
  title: string;
  desc: string;
  mosaic: string;   // closed-state background image
  chat: string;     // opened-state hero image (usually same for all)
}

interface PrintBenefitsProps {
  eyebrow?: string;
  headline?: [string, string];
  blurb?: string;
  items?: BenefitItem[];
}

const CHAT_IMG   = art(6);
const MOSAIC_1   = art(7);
const MOSAIC_2   = art(8);
const MOSAIC_3   = art(9);

const DEFAULT_ITEMS: BenefitItem[] = [
  { num: '01.', title: 'Collect references', mosaic: MOSAIC_1, chat: CHAT_IMG,
    desc: 'A good reference can be a bus ticket or a leaf. Keep a folder of pieces that catch your eye, with a note about the detail you want to remember.' },
  { num: '02.', title: 'Test the palette', mosaic: MOSAIC_2, chat: CHAT_IMG,
    desc: 'Print a small strip of each color on the same paper as the final work. Compare them in daylight and under the lights where the piece will hang.' },
  { num: '03.', title: 'Plan the edition', mosaic: MOSAIC_2, chat: CHAT_IMG,
    desc: 'Choose a size and paper weight before you set up the press. Keep the first clean print as the reference for the rest of the run.' },
  { num: '04.', title: 'Hang the work', mosaic: MOSAIC_3, chat: CHAT_IMG,
    desc: 'Lay the prints out on the floor and try a few different orders. Move the whole sequence to the wall once the spacing feels right.' },
];

export default function PrintBenefits({
  eyebrow = 'Workshop',
  headline = ['From sketchbook', 'to gallery wall'],
  blurb = 'Follow a small edition of prints through four stages. Start with a collection of found objects and finish with the opening of an exhibition.',
  items = DEFAULT_ITEMS,
}: PrintBenefitsProps) {
  return (
    <>
      <style>{CSS}</style>
      <section className="cb-section">
        <div className="cb-header">
          <div className="cb-header-left">
            <p className="cb-eyebrow">{eyebrow}</p>
            <h2 className="cb-title">
              {headline[0]}<br />{headline[1]}
            </h2>
          </div>
          <p className="cb-blurb">{blurb}</p>
        </div>

        <div className="cb-cards">
          {items.map((item, i) => (
            <article key={i} className="cb-card" tabIndex={0}>
              {/* Closed */}
              <div className="cb-closed">
                <div className="cb-num">{item.num}</div>
                <div className="cb-mosaic-wrap">
                  <img src={item.mosaic} className="cb-mosaic" alt="" />
                </div>
                <h3 className="cb-closed-title">{item.title}</h3>
              </div>

              {/* Opened */}
              <div className="cb-opened">
                <img src={item.chat} className="cb-chat" alt="" />
                <div className="cb-opened-body">
                  <h3 className="cb-opened-title">{item.title}</h3>
                  <p className="cb-opened-desc">{item.desc}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

const CSS = `



.cb-section {
  width: 100%; max-width: 1240px; margin: 0 auto;
  padding: 80px 20px;
  display: flex; flex-direction: column; gap: 40px;
  font-family: 'Geist', system-ui, sans-serif;
  color: #16233d;
  background: #f2f5fb;
}
.cb-header {
  display: flex; flex-direction: column;
  justify-content: space-between;
  align-items: flex-start;
  gap: 32px;
  width: 100%;
}
@media (min-width: 768px) {
  .cb-header { flex-direction: row; align-items: flex-end; gap: 0; }
}
.cb-header-left { display: flex; flex-direction: column; gap: 12px; }
.cb-eyebrow {
  color: #3358df;
  font-weight: 600; font-size: 14px;
  text-transform: uppercase; letter-spacing: 0.02em;
  margin: 0;
}
.cb-title {
  font-family: 'DM Sans', sans-serif;
  font-weight: 500; font-size: 40px; line-height: 1.05;
  color: #16233d; margin: 0;
}
@media (min-width: 768px) { .cb-title { font-size: 52px; } }
.cb-blurb {
  color: #5e6472; font-size: 16px; line-height: 1.2;
  max-width: 420px; margin: 0;
}

.cb-cards {
  display: flex; flex-direction: column; gap: 12px;
  height: 500px; width: 100%;
}
@media (min-width: 768px) { .cb-cards { flex-direction: row; height: 420px; } }

.cb-card {
  flex: 1; position: relative;
  border-radius: 12px; background: #e6ecf7;
  transition: flex-grow 300ms cubic-bezier(0.22, 1, 0.36, 1), background-color 300ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 300ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 300ms cubic-bezier(0.22, 1, 0.36, 1);
  overflow: hidden; cursor: pointer;
  outline: none;
}
.cb-card:hover, .cb-card:focus-within {
  flex: 1.25;
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 12px 24px 0 rgba(51, 88, 223, 0.10);
}

.cb-closed {
  position: absolute; inset: 0;
  padding: 20px 20px 40px;
  display: flex; flex-direction: column; justify-content: space-between;
  transition: opacity 300ms cubic-bezier(0.22, 1, 0.36, 1), transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
  opacity: 1; transform: translateY(0);
}
.cb-card:hover .cb-closed,
.cb-card:focus-within .cb-closed {
  opacity: 0; transform: translateY(-10px); pointer-events: none;
}

.cb-opened {
  position: absolute; inset: 0;
  padding: 8px;
  display: flex; flex-direction: column;
  opacity: 0; transform: translateY(10px); pointer-events: none;
  transition: opacity 300ms cubic-bezier(0.22, 1, 0.36, 1), transform 300ms cubic-bezier(0.22, 1, 0.36, 1);
}
.cb-card:hover .cb-opened,
.cb-card:focus-within .cb-opened {
  opacity: 1; transform: translateY(0); pointer-events: auto;
}

.cb-num {
  font-family: 'DM Sans', sans-serif;
  font-weight: 500; font-size: 52px;
  color: #c8d3e5; line-height: 1;
}
.cb-mosaic-wrap { flex: 1; position: relative; margin: 16px 0; }
.cb-mosaic {
  position: absolute; inset: 0;
  width: 100%; height: 100%;
  object-fit: cover;
  mix-blend-mode: multiply;
  filter: hue-rotate(190deg) saturate(1.1);
}
.cb-closed-title {
  font-family: 'DM Sans', sans-serif;
  font-weight: 500; font-size: 20px;
  color: #16233d; margin: 0;
}

.cb-chat {
  width: 100%; aspect-ratio: 1.56 / 1;
  object-fit: cover; border-radius: 12px;
  filter: hue-rotate(190deg) saturate(1.1);
}
.cb-opened-body {
  flex: 1; display: flex; flex-direction: column;
  justify-content: center; padding: 0 16px; gap: 8px;
}
.cb-opened-title {
  font-family: 'DM Sans', sans-serif;
  font-weight: 500; font-size: 32px; line-height: 1.1;
  color: #16233d; margin: 0;
}
.cb-opened-desc {
  font-size: 14px; line-height: 1.2;
  color: #5e6472; margin: 0;
}

.cb-card:focus-visible { outline: 2px solid #32559d; outline-offset: 2px; }
@media (max-width:767px) {
  .cb-cards { height: 560px; }
  .cb-closed { flex-direction: row; align-items: center; gap: 10px; padding: 10px; }
  .cb-num { font-size: 24px; }
  .cb-mosaic-wrap { height: 100%; max-width: 80px; margin: 0; }
  .cb-card:hover, .cb-card:focus-within { flex: 3; }
  .cb-opened { flex-direction: row; align-items: stretch; }
  .cb-chat { width: 24%; }
  .cb-opened-body { padding: 5px 10px; }
  .cb-opened-title { font-size: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .cb-card, .cb-closed, .cb-opened { transition: opacity 200ms cubic-bezier(.22,1,.36,1) !important; transform: none !important; }
}
`;
