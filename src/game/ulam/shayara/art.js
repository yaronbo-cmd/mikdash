/* ── u148 ── shayara/art.js — the look of "שיירת הגמלים", drawn in code (no image files). New here (no camel was drawn in the
 * branch before, §4.10): the desert at noon (sand, dune ripples, scattered stones), the camel from above (body, hump, neck and
 * head, legs that step), the rider and the loads, the bundle of spices, the water skin (נאד), the rock, the oasis with its palms and
 * the tent of the great caravan, the level tag. Everything is "המחשה": caravans that bring spices for the incense.
 * World drawers take world units (the caller has scaled the canvas so one unit = one camel gap); tags and icons take CSS px. */
import { lin, rad, GOLD } from '../gazit/art.js';

export { lin, rad, GOLD };
export const FONT = '"Heebo","Assistant",system-ui,sans-serif', SERIF = '"Frank Ruhl Libre","Heebo",serif';
const TAU = Math.PI * 2;
/** a tiny fixed hash → [0,1) */
export const hash = (n, k = 0) => { let h = Math.imul((n | 0) ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(k + 7, 0xC2B2AE35); h ^= h >>> 13; h = Math.imul(h, 0x27D4EB2F); h ^= h >>> 16; return (h >>> 0) / 4294967296; };

/** the caravans' colours (the cloth on the loads): mine is white and tekhelet; the others by their place in the file */
export const CLOTH = ['#C8553D', '#8A55C8', '#3DA88A', '#D08A2A', '#C83D7C', '#5A8A3D', '#B0703D', '#7C3DC8', '#C8A83D', '#A83D3D', '#4A9A6A', '#D06A9A'];
export const ME_CLOTH = '#2F6FB5', BOSS_CLOTH = '#B5301F';
export const TAG = { green: '#3FAE3A', red: '#D8342A', grey: '#8A8F96', gold: '#F2B21D' };

/* ── the sand: a base colour, then ripples and pebbles fixed to the world (they scroll with it) ── */
export function paintSand(g, x0, y0, x1, y1, aw, ah) {
  g.fillStyle = '#E7C88F'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  // outside the arena: the darker rim of cliffs
  g.fillStyle = '#A9824F';
  if (x0 < 0) g.fillRect(x0, y0, -x0, y1 - y0);
  if (x1 > aw) g.fillRect(aw, y0, x1 - aw, y1 - y0);
  if (y0 < 0) g.fillRect(x0, y0, x1 - x0, -y0);
  if (y1 > ah) g.fillRect(x0, ah, x1 - x0, y1 - ah);
  // dune ripples: soft arcs on a 3-unit grid
  const gx0 = Math.floor(Math.max(0, x0) / 3), gx1 = Math.ceil(Math.min(aw, x1) / 3), gy0 = Math.floor(Math.max(0, y0) / 3), gy1 = Math.ceil(Math.min(ah, y1) / 3);
  g.lineCap = 'round';
  for (let i = gx0; i < gx1; i++) for (let j = gy0; j < gy1; j++) {
    const k = i * 131 + j, x = i * 3 + hash(k, 1) * 3, y = j * 3 + hash(k, 2) * 3;
    if (x > aw - 0.3 || y > ah - 0.3) continue;
    g.strokeStyle = hash(k, 3) < 0.5 ? 'rgba(255,240,205,0.55)' : 'rgba(176,132,74,0.28)';
    g.lineWidth = 0.09;
    g.beginPath(); g.arc(x, y + 0.9, 1.1 + hash(k, 4) * 0.6, -Math.PI * 0.8, -Math.PI * 0.2); g.stroke();
    if (hash(k, 5) < 0.35) { g.fillStyle = 'rgba(140,104,60,0.45)'; g.beginPath(); g.ellipse(x + 1.2, y + 0.4, 0.09, 0.06, 0, 0, TAU); g.fill(); }
    if (hash(k, 6) < 0.12) { g.fillStyle = 'rgba(120,140,70,0.55)'; for (let q = 0; q < 3; q++) { g.beginPath(); g.ellipse(x - 0.6 + q * 0.12, y - 0.5, 0.05, 0.16, -0.4 + q * 0.4, 0, TAU); g.fill(); } }
  }
  // the arena's edge: a low wall of sandstone
  g.strokeStyle = '#8A6234'; g.lineWidth = 0.28; g.strokeRect(-0.14, -0.14, aw + 0.28, ah + 0.28);
  g.strokeStyle = 'rgba(255,230,180,0.6)'; g.lineWidth = 0.07; g.strokeRect(0.05, 0.05, aw - 0.1, ah - 0.1);
}

/** a rock (drawn 0.1 smaller than its collision radius, §4.11 יג) */
export function drawRock(g, x, y, r, seed = 0) {
  const R = Math.max(0.2, r - 0.1);
  g.fillStyle = 'rgba(90,60,30,0.28)'; g.beginPath(); g.ellipse(x + 0.18, y + 0.22, R * 1.02, R * 0.9, 0, 0, TAU); g.fill();
  g.beginPath();
  for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU, rr = R * (0.86 + 0.14 * hash(seed, k)); const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr; if (k) g.lineTo(px, py); else g.moveTo(px, py); }
  g.closePath();
  g.fillStyle = lin(g, x - R, y - R, x + R, y + R, [[0, '#C9A57A'], [0.5, '#9C7650'], [1, '#6E4E30']]); g.fill();
  g.strokeStyle = '#5A3E24'; g.lineWidth = 0.06; g.stroke();
  g.strokeStyle = 'rgba(255,236,200,0.5)'; g.lineWidth = 0.07; g.beginPath(); g.arc(x - R * 0.15, y - R * 0.15, R * 0.62, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
  g.strokeStyle = 'rgba(70,46,24,0.6)'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(x + R * 0.1, y - R * 0.3); g.lineTo(x + R * 0.35, y + R * 0.1); g.lineTo(x + R * 0.2, y + R * 0.45); g.stroke();
}

/** a bundle of spices (צרור בשמים): a tied sack with a yellow glow; t in ms for the bob */
export function drawBundle(g, x, y, t = 0, i = 0) {
  const b = Math.sin(t / 380 + i * 1.7) * 0.04;
  g.fillStyle = rad(g, x, y, 0.05, 0.62, [[0, 'rgba(255,236,120,0.55)'], [1, 'rgba(255,214,80,0)']]); g.beginPath(); g.arc(x, y, 0.62, 0, TAU); g.fill();
  g.fillStyle = 'rgba(90,60,20,0.3)'; g.beginPath(); g.ellipse(x + 0.05, y + 0.2, 0.26, 0.1, 0, 0, TAU); g.fill();
  g.save(); g.translate(x, y + b);
  g.fillStyle = lin(g, -0.25, -0.25, 0.25, 0.25, [[0, '#FFE680'], [0.6, '#F2B21D'], [1, '#B87A0A']]);
  g.beginPath(); g.moveTo(-0.22, 0.18); g.quadraticCurveTo(-0.3, -0.12, -0.06, -0.16); g.lineTo(0.06, -0.16); g.quadraticCurveTo(0.3, -0.12, 0.22, 0.18); g.quadraticCurveTo(0, 0.28, -0.22, 0.18); g.fill();
  g.strokeStyle = '#7A4A06'; g.lineWidth = 0.04; g.stroke();
  g.fillStyle = '#8A2A14'; g.fillRect(-0.09, -0.2, 0.18, 0.06);
  g.fillStyle = '#FFE680'; g.beginPath(); g.moveTo(-0.07, -0.2); g.lineTo(-0.15, -0.3); g.lineTo(0, -0.24); g.lineTo(0.15, -0.3); g.lineTo(0.07, -0.2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(-0.08, -0.02, 0.05, 0.08, -0.4, 0, TAU); g.fill();
  g.restore();
}

/** a water skin (נאד): leather bag with a blue drop */
export function drawJug(g, x, y, t = 0) {
  const b = Math.sin(t / 300) * 0.05;
  g.fillStyle = rad(g, x, y, 0.05, 0.7, [[0, 'rgba(150,215,255,0.6)'], [1, 'rgba(120,190,255,0)']]); g.beginPath(); g.arc(x, y, 0.7, 0, TAU); g.fill();
  g.save(); g.translate(x, y + b);
  g.fillStyle = lin(g, -0.3, -0.3, 0.3, 0.3, [[0, '#C98A54'], [1, '#7A4A22']]);
  g.beginPath(); g.ellipse(0, 0.05, 0.26, 0.22, 0.3, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(-0.08, -0.12); g.lineTo(-0.05, -0.3); g.lineTo(0.06, -0.3); g.lineTo(0.08, -0.12); g.fill();
  g.strokeStyle = '#4A2A10'; g.lineWidth = 0.035; g.beginPath(); g.ellipse(0, 0.05, 0.26, 0.22, 0.3, 0, TAU); g.stroke();
  g.fillStyle = '#4FB0F0'; g.beginPath(); g.moveTo(0.02, -0.06); g.quadraticCurveTo(0.14, 0.1, 0.02, 0.16); g.quadraticCurveTo(-0.1, 0.1, 0.02, -0.06); g.fill();
  g.restore();
}

/** the oasis of the great caravan: water, palms and the tent (lit once you are bigger) */
export function drawOasis(g, x, y, lit = false, t = 0) {
  g.fillStyle = 'rgba(120,160,70,0.35)'; g.beginPath(); g.ellipse(x, y, 3.2, 2.6, 0, 0, TAU); g.fill();
  g.fillStyle = lin(g, x - 1.6, y - 1.2, x + 1.6, y + 1.2, [[0, '#7FD0F0'], [1, '#2F86B8']]); g.beginPath(); g.ellipse(x, y + 0.2, 1.7, 1.1, 0.2, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 0.06; g.beginPath(); g.ellipse(x - 0.3, y + 0.1, 0.6, 0.18, 0.2, 0, Math.PI); g.stroke();
  for (const [dx, dy, s] of [[-2.2, -1.1, 1], [2.1, -0.7, 0.9], [1.7, 1.6, 0.8]]) drawPalm(g, x + dx, y + dy, s, t);
  // the tent
  const tx = x - 0.4, ty = y - 1.9;
  if (lit) { g.fillStyle = rad(g, tx, ty, 0.2, 2.6, [[0, 'rgba(255,236,150,0.85)'], [1, 'rgba(255,200,80,0)']]); g.beginPath(); g.arc(tx, ty, 2.6, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(80,40,10,0.3)'; g.beginPath(); g.ellipse(tx + 0.2, ty + 0.75, 1.3, 0.35, 0, 0, TAU); g.fill();
  g.fillStyle = lin(g, tx - 1.1, ty, tx + 1.1, ty, [[0, '#5A1E14'], [0.5, '#9A3420'], [1, '#5A1E14']]);
  g.beginPath(); g.moveTo(tx - 1.15, ty + 0.7); g.lineTo(tx, ty - 0.75); g.lineTo(tx + 1.15, ty + 0.7); g.closePath(); g.fill();
  g.strokeStyle = '#F2C230'; g.lineWidth = 0.07; g.beginPath(); g.moveTo(tx - 0.9, ty + 0.45); g.lineTo(tx + 0.9, ty + 0.45); g.stroke();
  g.fillStyle = lit ? '#FFE27A' : '#2A0E08'; g.beginPath(); g.moveTo(tx - 0.25, ty + 0.7); g.lineTo(tx, ty + 0.05); g.lineTo(tx + 0.25, ty + 0.7); g.fill();
  g.fillStyle = '#F2C230'; g.beginPath(); g.moveTo(tx, ty - 0.75); g.lineTo(tx, ty - 1.15); g.lineTo(tx + 0.35, ty - 1.02 + Math.sin(t / 220) * 0.04); g.lineTo(tx, ty - 0.9); g.fill();
}
function drawPalm(g, x, y, s, t) {
  g.fillStyle = 'rgba(60,40,10,0.25)'; g.beginPath(); g.ellipse(x + 0.3 * s, y + 0.3 * s, 0.8 * s, 0.3 * s, 0, 0, TAU); g.fill();
  g.strokeStyle = '#7A5428'; g.lineWidth = 0.16 * s; g.beginPath(); g.moveTo(x, y + 0.1); g.lineTo(x + 0.06, y - 0.12); g.stroke();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU + Math.sin(t / 900 + k) * 0.05;
    g.fillStyle = k % 2 ? '#3F8A2E' : '#5AAE3A';
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a - 0.3) * 0.7 * s, y + Math.sin(a - 0.3) * 0.7 * s, x + Math.cos(a) * 1.05 * s, y + Math.sin(a) * 1.05 * s);
    g.quadraticCurveTo(x + Math.cos(a + 0.3) * 0.6 * s, y + Math.sin(a + 0.3) * 0.6 * s, x, y); g.fill();
  }
  g.fillStyle = '#6A3A14'; g.beginPath(); g.arc(x, y, 0.13 * s, 0, TAU); g.fill();
}

/** one camel from above, facing `ang`, centred at (x, y), about 0.9 units long. o: { cloth, lead (rider), load, step (0…1 gait),
 *  alpha, flash (red tint 0…1), big (the boss) } */
/** a camel; o.me draws your saddle cloth's pattern; drawGlow puts the gold outline and glow under a caravan of yours */
export function drawGlow(g, x, y, ang, t = 0) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.fillStyle = `rgba(255,214,90,${0.22 + 0.08 * Math.sin(t / 260)})`; g.beginPath(); g.ellipse(0.06, 0, 0.78, 0.5, 0, 0, TAU); g.fill();
  g.strokeStyle = '#FFD24A'; g.lineWidth = 0.09; g.beginPath(); g.ellipse(0.04, 0, 0.6, 0.34, 0, 0, TAU); g.stroke();
  g.restore();
}
let TINT = null;
/** a camel that was hit: its own shape painted red (on a small canvas of its own), never a square over it */
function tinted(g, x, y, ang, o) {
  if (typeof document === 'undefined') return false;
  const N = 192, k = N / 1.6;
  if (!TINT) { TINT = document.createElement('canvas'); TINT.width = TINT.height = N; }
  const q = TINT.getContext('2d');
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, N, N);
  q.translate(N / 2, N / 2); q.scale(k, k); drawCamel(q, 0, 0, ang, { ...o, flash: 0, alpha: null });
  q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(230,40,30,${0.6 * o.flash})`; q.fillRect(0, 0, N, N);
  g.save(); if (o.alpha != null) g.globalAlpha *= o.alpha; g.drawImage(TINT, x - 0.8, y - 0.8, 1.6, 1.6); g.restore();
  return true;
}
export function drawCamel(g, x, y, ang, o = {}) {
  if (o.flash && tinted(g, x, y, ang, o)) return;
  const sc = o.big ? 1.12 : 1, cloth = o.cloth || '#C8553D', step = o.step || 0;
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(sc, sc);
  if (o.alpha != null) g.globalAlpha *= o.alpha;
  // shadow
  g.fillStyle = 'rgba(80,50,15,0.28)'; g.beginPath(); g.ellipse(0.06, 0.1, 0.48, 0.26, 0, 0, TAU); g.fill();
  // legs (four short strokes that swing)
  const sw = Math.sin(step * TAU) * 0.08;
  g.strokeStyle = '#8A5A2E'; g.lineWidth = 0.075; g.lineCap = 'round';
  for (const [lx, side, ph] of [[0.2, 1, 1], [0.2, -1, -1], [-0.22, 1, -1], [-0.22, -1, 1]]) { g.beginPath(); g.moveTo(lx, side * 0.12); g.lineTo(lx + sw * ph, side * 0.27); g.stroke(); }
  // body
  g.fillStyle = lin(g, 0, -0.24, 0, 0.24, [[0, '#E2B676'], [0.5, '#C99555'], [1, '#9E6E36']]);
  g.beginPath(); g.ellipse(-0.02, 0, 0.36, 0.2, 0, 0, TAU); g.fill();
  // neck and head (forward, +x)
  g.strokeStyle = '#C99555'; g.lineWidth = 0.12; g.beginPath(); g.moveTo(0.26, 0); g.quadraticCurveTo(0.4, -0.02, 0.44, 0); g.stroke();
  g.fillStyle = '#D9A866'; g.beginPath(); g.ellipse(0.48, 0, 0.1, 0.075, 0, 0, TAU); g.fill();
  g.fillStyle = '#B88448'; g.beginPath(); g.ellipse(0.43, -0.07, 0.035, 0.022, 0.5, 0, TAU); g.ellipse(0.43, 0.07, 0.035, 0.022, -0.5, 0, TAU); g.fill();
  g.fillStyle = '#2A1A0A'; g.beginPath(); g.arc(0.52, -0.035, 0.016, 0, TAU); g.arc(0.52, 0.035, 0.016, 0, TAU); g.fill();
  // tail
  g.strokeStyle = '#7A4A22'; g.lineWidth = 0.035; g.beginPath(); g.moveTo(-0.37, 0); g.lineTo(-0.46, Math.sin(step * TAU * 2) * 0.03); g.stroke();
  // hump, or the load (cloth and two bundles), or the rider
  if (o.load !== false && !o.lead) {
    g.fillStyle = cloth; g.beginPath(); g.ellipse(-0.04, 0, 0.2, 0.21, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 0.025; g.beginPath(); g.ellipse(-0.04, 0, 0.15, 0.16, 0, 0, TAU); g.stroke();
    if (o.me) {   // your saddle cloth: gold stripes across and a gold diamond (a pattern, not only a colour)
      g.save(); g.beginPath(); g.ellipse(-0.04, 0, 0.2, 0.21, 0, 0, TAU); g.clip();
      g.fillStyle = '#FFD24A'; for (const sx of [-0.16, -0.04, 0.08]) g.fillRect(sx - 0.022, -0.22, 0.044, 0.44);
      g.restore();
      g.fillStyle = '#FFF1B0'; g.strokeStyle = '#8A5A08'; g.lineWidth = 0.015; g.beginPath(); g.moveTo(-0.04, -0.09); g.lineTo(0.03, 0); g.lineTo(-0.04, 0.09); g.lineTo(-0.11, 0); g.closePath(); g.fill(); g.stroke();
    }
    g.fillStyle = '#F2C230'; g.beginPath(); g.arc(-0.06, -0.16, 0.07, 0, TAU); g.arc(-0.06, 0.16, 0.07, 0, TAU); g.fill();
    g.strokeStyle = '#8A5A08'; g.lineWidth = 0.02; g.stroke();
  } else {
    g.fillStyle = lin(g, -0.15, -0.15, 0.15, 0.15, [[0, '#EAC286'], [1, '#B07A3E']]); g.beginPath(); g.ellipse(-0.05, 0, 0.17, 0.14, 0, 0, TAU); g.fill();
  }
  if (o.lead) {   // the rider: a round cloak and a head cloth in the caravan's colour
    g.fillStyle = cloth; g.beginPath(); g.ellipse(-0.02, 0, 0.15, 0.17, 0, 0, TAU); g.fill();
    g.fillStyle = '#FFF6E0'; g.beginPath(); g.arc(0.0, 0, 0.09, 0, TAU); g.fill();
    g.strokeStyle = o.me ? '#FFD24A' : cloth; g.lineWidth = o.me ? 0.045 : 0.03; g.beginPath(); g.arc(0.0, 0, 0.09, 0, TAU); g.stroke();
    if (o.big) { g.fillStyle = '#F2C230'; g.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k * TAU) / 5; g.lineTo(Math.cos(a) * 0.08, Math.sin(a) * 0.08); g.lineTo(Math.cos(a + TAU / 10) * 0.035, Math.sin(a + TAU / 10) * 0.035); } g.fill(); }
  }
  g.restore();
}

/** the level tag over a head (CSS px): a round badge, green / red / grey / gold, with the number */
export function drawTag(g, x, y, n, col, o = {}) {
  const r = (o.size || 28) / 2;
  g.save();
  if (o.pop) { const s = 1 + 0.35 * o.pop; g.translate(x, y); g.scale(s, s); g.translate(-x, -y); }
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.arc(x + 1, y + 2, r, 0, TAU); g.fill();
  g.fillStyle = rad(g, x - r * 0.3, y - r * 0.35, 1, r * 1.2, [[0, '#FFFFFF'], [0.25, col], [1, shade(col)]]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2; g.stroke();
  g.font = `900 ${Math.round(r * 1.05)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr';
  g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,0.45)'; g.strokeText(String(n), x, y + 1);
  g.fillStyle = '#FFFFFF'; g.fillText(String(n), x, y + 1);
  if (o.crown) { g.fillStyle = '#FFD24A'; g.strokeStyle = '#7A4A06'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 8, y - r + 1); g.lineTo(x - 9, y - r - 9); g.lineTo(x - 4, y - r - 4); g.lineTo(x, y - r - 11); g.lineTo(x + 4, y - r - 4); g.lineTo(x + 9, y - r - 9); g.lineTo(x + 8, y - r + 1); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
function shade(c) {
  const m = /^#(..)(..)(..)$/.exec(c); if (!m) return c;
  return `rgb(${Math.round(parseInt(m[1], 16) * 0.55)},${Math.round(parseInt(m[2], 16) * 0.55)},${Math.round(parseInt(m[3], 16) * 0.55)})`;
}

/** a heart (CSS px), full or cracked */
export function drawHeart(g, x, y, s, full = true, crack = 0) {
  g.save(); g.translate(x, y); g.scale(s / 28, s / 28);
  g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-14, 0, -13, -11, -6, -11); g.bezierCurveTo(-2, -11, 0, -8, 0, -6); g.bezierCurveTo(0, -8, 2, -11, 6, -11); g.bezierCurveTo(13, -11, 14, 0, 0, 9); g.closePath();
  g.fillStyle = full ? lin(g, 0, -11, 0, 9, [[0, '#FF8A7A'], [0.5, '#E0241A'], [1, '#9A0F08']]) : 'rgba(60,30,20,0.55)'; g.fill();
  g.lineWidth = 2; g.strokeStyle = full ? '#FFFFFF' : 'rgba(255,255,255,0.45)'; g.stroke();
  if (full) { g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(-6, -5, 2.6, 1.8, -0.6, 0, TAU); g.fill(); }
  if (crack) { g.strokeStyle = `rgba(40,10,5,${crack})`; g.lineWidth = 2; g.beginPath(); g.moveTo(1, -7); g.lineTo(-2, -2); g.lineTo(2, 1); g.lineTo(-1, 6); g.stroke(); }
  g.restore();
}
