/* ── build 162 ── h162/kit162.js — what wave 6's acts share: wave 4's kit (h160/kit160.js, unchanged) with the book's new places
 * (BOOK.sB6) and wave 6's titles and icons on the same act skeleton; small drawing helpers for the material-is-the-interface pictures
 * (loaves, cups, coins, plates, flames). No randomness. */
import { BOOK } from '../world/grid.js';
import { loafPic } from '../olam/tnu-batzek.js';
import { OR } from '../olam/tnu-or.js';
import { stationAct as act160 } from '../h160/kit160.js';
import { TITLES, ICONS } from './plan162.js';
export { SB, FL, TOP, kohenMesh, lambMesh, midSave, midGet, finishAct, LIFT, lift, visitOf, either, guide, lost, quiet, panel, inRect, law, bigBtn, hitBtn, S4, S3, S2 } from '../h160/kit160.js';
export const S6 = BOOK.sB6;
export const S5 = BOOK.sB5;
export function stationAct(spec) { const a = act160(spec); a.icon = ICONS[spec.k]; a.title = TITLES[spec.k]; a.walkLine = () => spec.walk || TITLES[spec.k]; return a; }
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** what the day gives the minigame (the day kind, the week's perek, the altar's courses) */
export const feed162 = (X) => { try { return X.M.feed162(); } catch (e) { return { yom: 'chol', perek: 0, course: 0, again: false, bazichin: false }; } };
/** a loaf of the Panim seen from above (a long rounded bread with its "horns"); steam rising when hot */
export function loaf(A, x, y, w, h, o = {}) {
  if (OR && A.g && !o.fill) loafPic(A.g, x, y, w, h, o); else {   // ── tzevet-10 ── (olam/tnu-batzek.js)
  const fill = o.fill || '#D9A05B';
  A.rr(x - w / 2, y - h / 2, w, h, h / 2.2, fill, o.line || '#7A4A18', 2);
  A.rr(x - w / 2 + h * 0.4, y - h / 2 + 2, w - h * 0.8, h * 0.38, h / 5, 'rgba(255,232,190,.55)');   // (the baked top)
  A.disc(x - w / 2 + 2, y - h * 0.28, h * 0.32, fill, o.line || '#7A4A18', 1.5); A.disc(x + w / 2 - 2, y - h * 0.28, h * 0.32, fill, o.line || '#7A4A18', 1.5);   // (its "horns", turned up at both ends)
  }
  if (o.steam) for (let i = 0; i < 3; i++) { const t = (A.t * 0.8 + i / 3) % 1; A.disc(x - w / 4 + i * w / 4, y - h / 2 - 10 - t * 30, 5 + t * 6, `rgba(250,250,250,${0.45 * (1 - t)})`); }
}
/** a bazich of frankincense (a small gold cup with a white heap) */
export function bazich(A, x, y, r = 14, o = {}) { A.disc(x, y, r, o.silver ? '#C9CED6' : '#D9B24A', o.silver ? '#F4F6FA' : '#FFE27A', 3); if (!o.empty) A.disc(x, y - 2, r * 0.6, o.blood ? '#8A1010' : '#F4F0E6'); }
/** a flame of given length (0..1) at (x, y) */
export function flame(A, x, y, len, o = {}) { const h = 12 + 50 * len, w = 6 + 10 * len, s = Math.sin(A.t * 13 + (o.ph || 0)) * 2; A.disc(x, y - h * 0.35, w, 'rgba(255,170,40,.85)'); A.disc(x + s, y - h * 0.6, w * 0.7, 'rgba(255,220,90,.9)'); A.disc(x + s * 1.4, y - h * 0.85, w * 0.4, 'rgba(255,250,200,.9)'); }
/** coins in a purse: a round bag that is as full as the coins left */
export function purse(A, x, y, n, max, o = {}) { const r = 18 + 22 * clamp(n / Math.max(1, max), 0, 1.2); A.disc(x, y, r, o.fill || '#8A5A24', o.line || '#E9C46A', 3); A.text(o.icon || '👝', x, y - r - 12, { px: 18 }); for (let i = 0; i < Math.max(0, n); i++) A.disc(x - r * 0.6 + (i % 4) * r * 0.4, y + r * 0.5 - Math.floor(i / 4) * 9, 5, '#F2D26A', '#8A6A10', 1); if (n < 0) A.text('✂', x + r, y, { px: 20, c: '#FFC0A0' }); }
/** a direction of a drag (out / in / up / down) from a finger, or null under 50 px */
export function dirOf(f) { const dx = f.x - f.x0, dy = f.y - f.y0; if (Math.hypot(dx, dy) < 50) return null; return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'out' : 'in') : dy < 0 ? 'up' : 'down'; }
/** a mountain's silhouette (a soft triangle) with its peak at (x, y), base width w — the night landscape of the masuot */
export function hill(A, x, y, w, h, fill, line) { const g = A.g; if (!g) return; g.save(); g.beginPath(); g.moveTo(x - w / 2, y + h); g.quadraticCurveTo(x - w * 0.18, y + h * 0.1, x, y); g.quadraticCurveTo(x + w * 0.18, y + h * 0.1, x + w / 2, y + h); g.closePath(); g.fillStyle = fill; g.fill(); if (line) { g.lineWidth = 2; g.strokeStyle = line; g.stroke(); } g.restore(); }
