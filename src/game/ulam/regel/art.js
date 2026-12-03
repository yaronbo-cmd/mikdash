/* ── u148 ── regel/art.js — the look of "עולה הרגל", drawn in code (no image files). Everything is "המחשה": the pilgrims' road
 * up through the hills of Judah to Jerusalem; stone fences, water troughs, low branches and sukkah awnings, loaded carts, sheep;
 * the seven species as the fruits (דברים ח, ח); at the end the city gate and a small procession (an ox with an olive wreath and a
 * flute, משנה ביכורים ג, ג). Copied (never imported) from src/games/race.js: the running figure from behind (kohenBack: the legs
 * that swap, the robe, the belt, the sleeves) as the base of the pilgrim, and fitCanvas (a canvas fitted to the device pixels).
 * Screen drawers take CSS px. */
import { lin, rad, GOLD } from '../gazit/art.js';

export { lin, rad, GOLD };
export const FONT = '"Heebo","Assistant",system-ui,sans-serif', SERIF = '"Frank Ruhl Libre","Heebo",serif';
const TAU = Math.PI * 2;
export const hash = (n, k = 0) => { let h = Math.imul((n | 0) ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(k + 7, 0xC2B2AE35); h ^= h >>> 13; h = Math.imul(h, 0x27D4EB2F); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

/** copied from src/games/shell.js fitCanvas (via race.js): the canvas at the device's pixels (≤ 2), CSS px drawing */
export function fitCanvas(cv) {
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const r = cv.getBoundingClientRect();
  const w = Math.max(1, Math.round(r.width)), hh = Math.max(1, Math.round(r.height));
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(hh * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h: hh, g, dpr };
}

// ── the seven species (דברים ח, ח): wheat, barley, grapes, fig, pomegranate, olive, date (the honey)
export const SPECIES = ['wheat', 'barley', 'grape', 'fig', 'pomegranate', 'olive', 'date'];
export const SPECIES_HE = { wheat: 'חיטה', barley: 'שעורה', grape: 'גפן', fig: 'תאנה', pomegranate: 'רימון', olive: 'זית', date: 'תמר' };
/** one fruit, centred at (x, y), radius r (CSS px) */
export function drawFruit(g, kind, x, y, r, glow = 0) {
  if (r < 0.6) return;
  g.save(); g.translate(x, y);
  if (glow > 0) { g.fillStyle = rad(g, 0, 0, r * 0.2, r * 2.2, [[0, `rgba(255,236,150,${0.6 * glow})`], [1, 'rgba(255,220,120,0)']]); g.beginPath(); g.arc(0, 0, r * 2.2, 0, TAU); g.fill(); }
  const ink = 'rgba(50,28,10,0.55)', lw = Math.max(0.6, r * 0.09);
  g.lineWidth = lw; g.strokeStyle = ink;
  if (kind === 'grape') {
    const c = lin(g, -r, -r, r, r, [[0, '#B98AE0'], [0.5, '#6A2E9A'], [1, '#3A1258']]);
    for (const [dx, dy] of [[-0.45, -0.45], [0.05, -0.5], [0.5, -0.4], [-0.25, 0.0], [0.25, 0.0], [0, 0.45]]) { g.fillStyle = c; g.beginPath(); g.arc(dx * r, dy * r, r * 0.36, 0, TAU); g.fill(); g.stroke(); }
    g.fillStyle = '#5E8A2A'; g.beginPath(); g.ellipse(r * 0.1, -r * 0.92, r * 0.35, r * 0.16, -0.4, 0, TAU); g.fill();
  } else if (kind === 'pomegranate') {
    g.fillStyle = rad(g, -r * 0.3, -r * 0.3, r * 0.1, r * 1.1, [[0, '#FF8A7A'], [0.5, '#D0281C'], [1, '#7A0E0A']]); g.beginPath(); g.arc(0, r * 0.08, r * 0.86, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#A8180E'; g.beginPath(); g.moveTo(-r * 0.3, -r * 0.7); g.lineTo(-r * 0.18, -r * 1.05); g.lineTo(0, -r * 0.8); g.lineTo(r * 0.18, -r * 1.05); g.lineTo(r * 0.3, -r * 0.7); g.closePath(); g.fill(); g.stroke();
  } else if (kind === 'fig') {
    g.fillStyle = rad(g, -r * 0.3, 0, r * 0.1, r * 1.1, [[0, '#C79AD0'], [0.55, '#7A3C7A'], [1, '#3E1A40']]);
    g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * 0.5, -r * 0.6, r * 0.95, r * 0.1, r * 0.75, r * 0.6); g.bezierCurveTo(r * 0.5, r * 1.0, -r * 0.5, r * 1.0, -r * 0.75, r * 0.6); g.bezierCurveTo(-r * 0.95, r * 0.1, -r * 0.5, -r * 0.6, 0, -r); g.fill(); g.stroke();
    g.fillStyle = '#6E9A34'; g.fillRect(-r * 0.08, -r * 1.15, r * 0.16, r * 0.25);
  } else if (kind === 'olive') {
    g.strokeStyle = '#5E7A2A'; g.lineWidth = Math.max(0.8, r * 0.12); g.beginPath(); g.moveTo(-r * 0.9, -r * 0.6); g.quadraticCurveTo(0, -r * 0.9, r * 0.9, -r * 0.5); g.stroke();
    g.lineWidth = lw; g.strokeStyle = ink;
    for (const [dx, dy, c] of [[-0.35, 0.15, '#4E6A1E'], [0.35, 0.05, '#2E3A12'], [0, 0.55, '#5E7A24']]) { g.fillStyle = rad(g, dx * r - r * 0.1, dy * r - r * 0.12, 0, r * 0.5, [[0, '#B6CC6A'], [1, c]]); g.beginPath(); g.ellipse(dx * r, dy * r, r * 0.42, r * 0.3, 0.5, 0, TAU); g.fill(); g.stroke(); }
    g.fillStyle = '#7FA03A'; g.beginPath(); g.ellipse(r * 0.6, -r * 0.75, r * 0.38, r * 0.14, -0.3, 0, TAU); g.fill();
  } else if (kind === 'date') {
    for (const [dx, dy] of [[-0.35, 0.05], [0.3, -0.05], [0, 0.5]]) { g.fillStyle = lin(g, 0, -r, 0, r, [[0, '#E2A050'], [0.6, '#9A4E18'], [1, '#5A2A0A']]); g.beginPath(); g.ellipse(dx * r, dy * r, r * 0.3, r * 0.5, 0.2, 0, TAU); g.fill(); g.stroke(); }
    g.strokeStyle = '#E8C070'; g.lineWidth = Math.max(0.8, r * 0.1); g.beginPath(); g.moveTo(0, -r); g.lineTo(-r * 0.35, -r * 0.3); g.moveTo(0, -r); g.lineTo(r * 0.3, -r * 0.4); g.stroke();
  } else {   // wheat and barley: a golden ear (barley with long awns, paler)
    const barley = kind === 'barley';
    g.strokeStyle = barley ? '#C8B060' : '#B8862A'; g.lineWidth = Math.max(0.8, r * 0.1);
    g.beginPath(); g.moveTo(0, r); g.lineTo(0, -r * 0.9); g.stroke();
    g.fillStyle = lin(g, 0, -r, 0, r, barley ? [[0, '#F6EAB0'], [1, '#C8A850']] : [[0, '#FFE08A'], [1, '#C88A20']]);
    for (let i = 0; i < 4; i++) { const yy = -r * 0.75 + i * r * 0.42; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * r * 0.2, yy, r * 0.2, r * 0.3, s * 0.5, 0, TAU); g.fill(); } }
    if (barley) { g.strokeStyle = 'rgba(230,210,140,0.9)'; g.lineWidth = Math.max(0.5, r * 0.05); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const yy = -r * 0.75 + i * r * 0.42; g.beginPath(); g.moveTo(s * r * 0.3, yy - r * 0.1); g.lineTo(s * r * 0.75, yy - r * 0.7); g.stroke(); } }
  }
  g.restore();
}
export const fruitKind = (id) => SPECIES[(id >>> 0) % 7];
/** the gold jar at the end of the fork's challenging path (§3.14 1): a little amphora that glints; s = its height in px */
export function drawJar(g, x, y, s, t = 0) {
  g.save(); g.translate(x, y);
  g.fillStyle = rad(g, 0, 0, s * 0.1, s * 1.1, [[0, 'rgba(255,240,170,0.75)'], [1, 'rgba(255,210,90,0)']]); g.beginPath(); g.arc(0, 0, s * 1.1, 0, TAU); g.fill();
  g.fillStyle = lin(g, -s * 0.4, 0, s * 0.4, 0, [[0, '#B87A10'], [0.35, '#FFE27A'], [0.6, '#F2B630'], [1, '#9A6408']]);
  g.strokeStyle = '#5A3A06'; g.lineWidth = Math.max(0.8, s * 0.05);
  g.beginPath();
  g.moveTo(-s * 0.16, -s * 0.5); g.lineTo(s * 0.16, -s * 0.5);
  g.quadraticCurveTo(s * 0.14, -s * 0.32, s * 0.36, -s * 0.12); g.quadraticCurveTo(s * 0.5, s * 0.2, s * 0.14, s * 0.5);
  g.lineTo(-s * 0.14, s * 0.5); g.quadraticCurveTo(-s * 0.5, s * 0.2, -s * 0.36, -s * 0.12); g.quadraticCurveTo(-s * 0.14, -s * 0.32, -s * 0.16, -s * 0.5);
  g.closePath(); g.fill(); g.stroke();
  g.fillRect(-s * 0.22, -s * 0.56, s * 0.44, s * 0.08);
  for (const d of [-1, 1]) { g.beginPath(); g.arc(d * s * 0.3, -s * 0.28, s * 0.1, 0, TAU); g.stroke(); }
  const gl = 0.5 + 0.5 * Math.sin(t / 150);
  g.fillStyle = `rgba(255,255,255,${0.5 + 0.4 * gl})`; g.beginPath(); g.ellipse(-s * 0.15, -s * 0.05, s * 0.05, s * 0.16, 0.3, 0, TAU); g.fill();
  g.restore();
}

// ── the items: the shoes (sandals with wings), the basket that pulls (the magnet), the shield
export function drawItem(g, kind, x, y, s, t = 0) {
  g.save(); g.translate(x, y);
  g.fillStyle = rad(g, 0, 0, s * 0.1, s * 0.9, [[0, 'rgba(255,250,200,0.8)'], [1, 'rgba(255,220,120,0)']]); g.beginPath(); g.arc(0, 0, s * 0.9, 0, TAU); g.fill();
  g.lineWidth = Math.max(1, s * 0.05); g.strokeStyle = '#4A2A08';
  if (kind === 'shoes') {
    for (const dx of [-0.22, 0.22]) {
      g.fillStyle = lin(g, 0, -s * 0.3, 0, s * 0.3, [[0, '#E8B070'], [1, '#8A4A1A']]); g.beginPath(); g.ellipse(dx * s, s * 0.12, s * 0.16, s * 0.34, 0, 0, TAU); g.fill(); g.stroke();
      g.strokeStyle = '#5A2E0A'; g.beginPath(); g.moveTo(dx * s - s * 0.14, 0); g.lineTo(dx * s + s * 0.14, s * 0.1); g.moveTo(dx * s - s * 0.14, s * 0.18); g.lineTo(dx * s + s * 0.14, s * 0.28); g.stroke(); g.strokeStyle = '#4A2A08';
    }
    const fl = Math.sin(t / 90) * 0.15;
    for (const sd of [-1, 1]) { g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(sd * s * 0.36, -s * 0.05); g.quadraticCurveTo(sd * s * 0.75, -s * (0.55 + fl), sd * s * 0.5, -s * 0.1); g.quadraticCurveTo(sd * s * 0.7, -s * (0.3 + fl), sd * s * 0.36, s * 0.05); g.fill(); g.stroke(); }
  } else if (kind === 'magnet') {
    g.fillStyle = lin(g, 0, -s * 0.2, 0, s * 0.45, [[0, '#E8C47A'], [1, '#8A5A20']]);
    g.beginPath(); g.moveTo(-s * 0.45, -s * 0.12); g.lineTo(s * 0.45, -s * 0.12); g.lineTo(s * 0.33, s * 0.42); g.lineTo(-s * 0.33, s * 0.42); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(90,50,10,0.6)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-s * 0.42 + i * 0.02 * s, -s * 0.02 + i * s * 0.14); g.lineTo(s * 0.42 - i * 0.02 * s, -s * 0.02 + i * s * 0.14); g.stroke(); }
    g.strokeStyle = '#6A3E10'; g.lineWidth = Math.max(1, s * 0.07); g.beginPath(); g.arc(0, -s * 0.12, s * 0.38, Math.PI, 0); g.stroke();
    drawFruit(g, 'pomegranate', -s * 0.15, -s * 0.2, s * 0.16); drawFruit(g, 'grape', s * 0.16, -s * 0.22, s * 0.16);
    g.strokeStyle = `rgba(255,236,150,${0.5 + 0.5 * Math.sin(t / 120)})`; g.lineWidth = Math.max(1, s * 0.04);
    for (const rr of [0.62, 0.78]) { g.beginPath(); g.arc(0, 0, s * rr, -2.6, -0.5); g.stroke(); }
  } else {
    g.fillStyle = rad(g, -s * 0.15, -s * 0.15, s * 0.05, s * 0.5, [[0, '#FFF3B0'], [0.5, '#E2A830'], [1, '#8A5A08']]);
    g.beginPath(); g.arc(0, 0, s * 0.42, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = '#8A5A08'; g.beginPath(); g.arc(0, 0, s * 0.28, 0, TAU); g.stroke();
    g.fillStyle = '#FFF6D0'; g.beginPath(); g.arc(0, 0, s * 0.1, 0, TAU); g.fill();
  }
  g.restore();
}

/** the pilgrim from behind (the base: race.js kohenBack, copied and grown). (x, y) = the feet, s = px per metre.
 *  o: { phase (0/1 the legs), roll (0…1 curl), air, stumble (0…1 the wobble), down (0…1 the fall), glow (the orange outline) } */
export function drawRunner(g, x, y, s, o = {}) {
  const k = (s * 1.6) / 57;           // the figure is 57 units high (as kohenBack); 1.6 m
  g.save(); g.translate(x, y);
  if (o.down) { g.rotate(-o.down * 1.35); g.translate(0, o.down * 6 * k); }
  if (o.stumble) g.rotate(Math.sin(o.stumble * 20) * 0.18 * o.stumble);
  g.scale(k, k * (o.roll ? 1 - 0.5 * o.roll : 1));
  const ph = o.phase ? 1 : -1, air = !!o.air;
  const draw = () => {
    if (o.roll) {
      g.fillStyle = '#E9DCC0'; g.strokeStyle = 'rgba(80,60,30,.55)'; g.lineWidth = 1.2;
      g.beginPath(); g.ellipse(0, -26, 15, 24, 0, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#2F6FB5'; g.fillRect(-14, -27, 28, 4);
      g.fillStyle = '#F4EEDF'; g.beginPath(); g.ellipse(0, -44, 8, 6, 0, 0, TAU); g.fill();
      return;
    }
    g.strokeStyle = '#B98A62'; g.lineWidth = 3.8; g.lineCap = 'round';
    if (air) { g.beginPath(); g.moveTo(-3, -16); g.lineTo(-6, -8); g.moveTo(3, -16); g.lineTo(6, -9); g.stroke(); }
    else { g.beginPath(); g.moveTo(-3, -16); g.lineTo(-4, -2 + 4 * ph); g.moveTo(3, -16); g.lineTo(4, -2 - 4 * ph); g.stroke(); }   // the legs
    g.fillStyle = '#7A4A22'; g.beginPath(); g.ellipse(-4, -1 + (air ? -7 : 4 * ph), 3, 1.6, 0, 0, TAU); g.ellipse(4, -1 + (air ? -8 : -4 * ph), 3, 1.6, 0, 0, TAU); g.fill();   // sandals
    g.fillStyle = lin(g, -10, 0, 10, 0, [[0, '#D9C8A4'], [0.5, '#F4EAD2'], [1, '#CDB892']]); g.strokeStyle = 'rgba(90,70,40,.5)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(-10.5, -14); g.lineTo(10.5, -14); g.lineTo(7, -44); g.lineTo(-7, -44); g.closePath(); g.fill(); g.stroke();   // the robe
    g.fillStyle = '#2F6FB5'; g.fillRect(-8.4, -31, 16.8, 3.6);                                                                             // the belt
    g.strokeStyle = '#EFE4CC'; g.lineWidth = 3.4;
    g.beginPath(); g.moveTo(-6, -41); g.lineTo(-12, -30 + 6 * ph); g.moveTo(6, -41); g.lineTo(11, -46); g.stroke();                       // the sleeves (the right arm holds the basket)
    // the basket of first fruits on the right shoulder
    g.fillStyle = lin(g, 0, -60, 0, -46, [[0, '#E2B66A'], [1, '#9A6420']]); g.strokeStyle = '#5A3A10'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(5, -56); g.lineTo(19, -56); g.lineTo(17, -46); g.lineTo(7, -46); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#C0281C'; g.beginPath(); g.arc(9.5, -57.5, 2.6, 0, TAU); g.fill(); g.fillStyle = '#6A2E9A'; g.beginPath(); g.arc(14.5, -58, 2.6, 0, TAU); g.fill(); g.fillStyle = '#E8C060'; g.beginPath(); g.arc(12, -60, 2, 0, TAU); g.fill();
    g.fillStyle = '#D9B08C'; g.beginPath(); g.arc(0, -49, 5, 0, TAU); g.fill();                                                           // the neck and head
    g.fillStyle = '#F2EEE6'; g.beginPath(); g.ellipse(0, -52, 6.6, 5.4, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(90,80,60,.4)'; g.stroke();   // the head cloth
    g.fillStyle = '#E4DCCB'; g.beginPath(); g.moveTo(-6.4, -51); g.lineTo(6.4, -51); g.lineTo(5, -43); g.lineTo(-5, -43); g.closePath(); g.fill();
  };
  if (o.glow) { g.save(); g.shadowColor = `rgba(255,140,20,${o.glow})`; g.shadowBlur = 10; draw(); g.restore(); }
  draw();
  g.restore();
}
/** the dizzy stars over the head (a stumble) */
export function drawStars(g, x, y, s, t) {
  for (let i = 0; i < 3; i++) {
    const a = t / 220 + (i * TAU) / 3, px = x + Math.cos(a) * s * 0.45, py = y + Math.sin(a) * s * 0.12;
    g.save(); g.translate(px, py); g.rotate(t / 160); g.fillStyle = '#FFE27A'; g.strokeStyle = '#8A5A08'; g.lineWidth = 1;
    const r = Math.max(3, s * 0.1); g.beginPath(); for (let q = 0; q < 10; q++) { const rr = q % 2 ? r * 0.45 : r; const aa = (q * Math.PI) / 5; g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } g.closePath(); g.fill(); g.stroke(); g.restore();
  }
}
/** a sheep seen from the side-back (x, y = the feet's middle; s = px per metre; dir = which way it walks) */
export function drawSheep(g, x, y, s, dir, t, alpha = 1) {
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.scale(dir < 0 ? -1 : 1, 1);
  const w = s * 1.5, h = s * 0.9, step = Math.sin(t / 70);
  g.strokeStyle = '#3A2A1A'; g.lineWidth = Math.max(1, s * 0.07); g.lineCap = 'round';
  for (const [dx, ph] of [[-0.32, 1], [-0.12, -1], [0.14, 1], [0.32, -1]]) { g.beginPath(); g.moveTo(dx * w, -h * 0.35); g.lineTo(dx * w + step * ph * s * 0.06, 0); g.stroke(); }
  g.fillStyle = '#F6F2E8'; g.strokeStyle = 'rgba(120,100,80,0.5)'; g.lineWidth = 1;
  for (const [dx, dy, r] of [[-0.25, -0.62, 0.3], [0, -0.7, 0.32], [0.22, -0.62, 0.3], [-0.1, -0.5, 0.3], [0.12, -0.48, 0.3]]) { g.beginPath(); g.arc(dx * w, dy * h, r * h, 0, TAU); g.fill(); g.stroke(); }
  g.fillStyle = '#2E2620'; g.beginPath(); g.ellipse(w * 0.5, -h * 0.72, h * 0.2, h * 0.15, 0.3, 0, TAU); g.fill();
  g.fillStyle = '#F6F2E8'; g.beginPath(); g.arc(w * 0.44, -h * 0.84, h * 0.1, 0, TAU); g.fill();
  g.restore();
}
/** the ox of the procession, with gilded horns and an olive wreath (משנה ביכורים ג, ג), walking right; (x, y) feet, s = height px */
export function drawOx(g, x, y, s, t) {
  g.save(); g.translate(x, y); const k = s / 40, st = Math.sin(t / 120);
  g.scale(k, k);
  g.strokeStyle = '#4A2E18'; g.lineWidth = 3.4; g.lineCap = 'round';
  for (const [dx, ph] of [[-20, 1], [-12, -1], [10, 1], [18, -1]]) { g.beginPath(); g.moveTo(dx, -14); g.lineTo(dx + st * ph * 2, 0); g.stroke(); }
  g.fillStyle = lin(g, 0, -32, 0, -12, [[0, '#B07A48'], [1, '#6E4424']]); g.beginPath(); g.ellipse(0, -22, 26, 11, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(27, -27, 8, 7, 0.2, 0, TAU); g.fill();
  g.strokeStyle = '#FFD45A'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(26, -33); g.quadraticCurveTo(22, -42, 28, -44); g.moveTo(31, -33); g.quadraticCurveTo(36, -41, 32, -44); g.stroke();
  g.strokeStyle = '#5E8A2A'; g.lineWidth = 2.2; g.beginPath(); g.arc(28, -32, 6, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  g.fillStyle = '#7FA03A'; for (let i = 0; i < 5; i++) { const a = Math.PI * (1.1 + i * 0.2); g.beginPath(); g.ellipse(28 + Math.cos(a) * 6, -32 + Math.sin(a) * 6, 2, 1, a, 0, TAU); g.fill(); }
  g.restore();
}
/** a flute player walking right */
export function drawFlute(g, x, y, s, t) {
  g.save(); g.translate(x, y); const k = s / 57; g.scale(k, k); const ph = Math.sin(t / 110) > 0 ? 1 : -1;
  g.strokeStyle = '#B98A62'; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-2, -16); g.lineTo(-5 + 4 * ph, 0); g.moveTo(2, -16); g.lineTo(5 - 4 * ph, 0); g.stroke();
  g.fillStyle = '#F0E6D0'; g.strokeStyle = 'rgba(90,70,40,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-9, -14); g.lineTo(9, -14); g.lineTo(6, -44); g.lineTo(-6, -44); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#B5301F'; g.fillRect(-7.4, -31, 14.8, 3.4);
  g.fillStyle = '#D9B08C'; g.beginPath(); g.arc(0, -49, 5, 0, TAU); g.fill();
  g.strokeStyle = '#8A5A20'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(3, -48); g.lineTo(20, -40); g.stroke();
  g.fillStyle = '#FFF'; g.font = '10px serif'; g.fillText('♪', 18 + Math.sin(t / 200) * 3, -52 - ((t / 20) % 12));
  g.restore();
}

/** the sky, the hills of Judah and (growing as the gate comes near) Jerusalem on the horizon — into a backdrop canvas (CSS px) */
export function paintSky(g, w, h, yh) {
  g.fillStyle = lin(g, 0, 0, 0, yh + 2, [[0, '#4A86C8'], [0.55, '#9CC8EA'], [0.9, '#F7E2B6'], [1, '#F2D59A']]); g.fillRect(0, 0, w, yh + 2);
  g.fillStyle = rad(g, w * 0.78, yh * 0.35, 2, w * 0.3, [[0, 'rgba(255,250,220,0.95)'], [0.08, 'rgba(255,244,200,0.85)'], [0.3, 'rgba(255,230,160,0.25)'], [1, 'rgba(255,220,150,0)']]); g.fillRect(0, 0, w, yh + 2);
  g.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [cx, cy, k] of [[0.18, 0.3, 1], [0.45, 0.18, 0.8], [0.9, 0.42, 0.7]]) { const x = cx * w, y = cy * yh, r = k * w * 0.05; g.beginPath(); g.ellipse(x, y, r * 1.6, r * 0.45, 0, 0, TAU); g.ellipse(x + r * 0.7, y - r * 0.3, r * 0.9, r * 0.45, 0, 0, TAU); g.fill(); }
}
/** the far hills, scrolled by the distance run (x offset in px) */
export function drawHills(g, w, yh, off) {
  const layers = [[0.55, '#9DB2C6', 0.16, 0.0012], [0.8, '#8FA27A', 0.1, 0.0021]];
  for (const [amp, col, hh, fr] of layers) {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, yh + 1);
    for (let x = 0; x <= w + 8; x += 8) { const u = (x + off * (fr * 1000)) / w; const y = yh - yh * hh * (0.55 + 0.45 * Math.sin(u * 5.3 + amp * 7) * Math.sin(u * 2.1 + amp)) - yh * 0.02; g.lineTo(x, y); }
    g.lineTo(w, yh + 1); g.closePath(); g.fill();
  }
}
/** Jerusalem on the horizon: the walls, towers and the Temple Mount's mass, centred at x, its width ww (px) */
export function drawCity(g, x, yBase, ww, alpha = 1) {
  if (ww < 4) return;
  g.save(); g.globalAlpha *= alpha; g.translate(x, yBase); const k = ww / 100; g.scale(k, k);
  g.fillStyle = '#C9B48A'; g.fillRect(-50, -10, 100, 10);
  for (let i = -50; i < 50; i += 6) g.fillRect(i, -12, 3, 2);
  g.fillStyle = '#BBA47A'; for (const tx of [-46, -20, 16, 42]) { g.fillRect(tx - 3, -17, 6, 17); g.fillRect(tx - 4, -18, 8, 2); }
  g.fillStyle = '#D8C59C'; g.fillRect(-14, -22, 28, 12); g.fillStyle = '#E8DAB4'; g.fillRect(-6, -34, 12, 14); g.fillStyle = '#F4C040'; g.fillRect(-6.5, -35.5, 13, 2);
  g.restore();
}
/** the city gate across the road: two towers, the arch, the doors (open 0…1); given the projected bottom corners and a px/m */
export function drawGate(g, cx, yGround, s, open = 0) {
  if (s < 0.5) return;
  const W = 8.4 * s, H = 6 * s, T = 1.8 * s;
  g.save();
  g.fillStyle = lin(g, 0, yGround - H, 0, yGround, [[0, '#E8D6AE'], [1, '#B89A6A']]);
  g.fillRect(cx - W / 2 - T, yGround - H * 1.15, T, H * 1.15); g.fillRect(cx + W / 2, yGround - H * 1.15, T, H * 1.15);
  g.fillRect(cx - W / 2, yGround - H, W, H * 0.36);
  for (let i = 0; i < 9; i++) { const xx = cx - W / 2 - T + (i * (W + 2 * T)) / 9; g.fillRect(xx, yGround - H * 1.22, (W + 2 * T) / 18, H * 0.08); }
  g.strokeStyle = 'rgba(120,90,50,0.45)'; g.lineWidth = Math.max(0.5, s * 0.05);
  for (let r = 1; r < 6; r++) { g.beginPath(); g.moveTo(cx - W / 2 - T, yGround - r * H * 0.19); g.lineTo(cx - W / 2, yGround - r * H * 0.19); g.moveTo(cx + W / 2, yGround - r * H * 0.19); g.lineTo(cx + W / 2 + T, yGround - r * H * 0.19); g.stroke(); }
  // the arch: the opening, the doors swinging in
  const aw = W, ah = H * 0.64;
  g.fillStyle = 'rgba(40,24,10,0.85)'; g.beginPath(); g.moveTo(cx - aw / 2, yGround); g.lineTo(cx - aw / 2, yGround - ah * 0.7); g.quadraticCurveTo(cx, yGround - ah * 1.25, cx + aw / 2, yGround - ah * 0.7); g.lineTo(cx + aw / 2, yGround); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,236,170,0.75)'; g.beginPath(); g.ellipse(cx, yGround - ah * 0.4, aw * 0.4 * open, ah * 0.5 * open, 0, 0, TAU); g.fill();
  const dw = (aw / 2) * (1 - 0.85 * open);
  g.fillStyle = lin(g, 0, yGround - ah, 0, yGround, [[0, '#9A6A34'], [1, '#5E3A18']]);
  g.fillRect(cx - aw / 2, yGround - ah * 0.86, dw, ah * 0.86); g.fillRect(cx + aw / 2 - dw, yGround - ah * 0.86, dw, ah * 0.86);
  g.fillStyle = '#D8A830'; g.beginPath(); g.arc(cx - aw / 2 + dw * 0.8, yGround - ah * 0.4, Math.max(1, s * 0.12), 0, TAU); g.arc(cx + aw / 2 - dw * 0.8, yGround - ah * 0.4, Math.max(1, s * 0.12), 0, TAU); g.fill();
  g.restore();
}
