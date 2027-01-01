/* ── tzevet-10 (24.12.2026) ── olam/tnu-mum.js — WHAT THE LENS SHOWS (object 25): the lamb's own ear, eye, lip, hoof and tail from near,
 * whole or with its flaw (Bechorot 6:1–2); it was a person's ear, eye and mouth from the phone's little signs, with a red stroke on them.
 *   mumPic(A, x, y, r, icon, flaw) → true = drawn. A unit is r/100; every part is drawn in a circle of 100. ?or=0 = the signs. */
import { OR } from './tnu-or.js';
const rnd = (i) => { const v = Math.sin(i * 91.3 + 2.7) * 43758.5453; return v - Math.floor(v); };
const path = (g, d) => { g.beginPath(); const P = new Path2D(d); return P; };
function wool(g, x0, y0, x1, y1, n, s, seed = 0) {   // locks of wool: small curls, light above, shade below
  for (let i = 0; i < n; i++) { const x = x0 + rnd(i + seed) * (x1 - x0), y = y0 + rnd(i + seed + 500) * (y1 - y0), r = s * (0.7 + 0.6 * rnd(i + seed + 900)); const q = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); q.addColorStop(0, '#FFFBF1'); q.addColorStop(0.65, '#EADFC9'); q.addColorStop(1, '#CDBE9F'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(140,118,82,.35)'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, r * 0.5, 0.4 + rnd(i) * 3, 3.4 + rnd(i) * 3); g.stroke(); }
}
const fur = (g, P, a, b) => { const q = g.createLinearGradient(-60, -70, 50, 80); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fill(P); g.strokeStyle = 'rgba(96,72,44,.55)'; g.lineWidth = 1.6; g.stroke(P); };
const hairs = (g, P, n, dx, dy, seed) => { g.save(); g.clip(P); g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = -100 + 200 * rnd(i + seed), y = -100 + 200 * rnd(i + seed + 300), l = 5 + 5 * rnd(i + seed + 600); g.strokeStyle = i % 2 ? 'rgba(255,252,240,.6)' : 'rgba(140,112,76,.3)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx * l, y + dy * l); g.stroke(); } g.restore(); };
const DRAW = {
  '👂'(g, f) {
    wool(g, -100, 30, 20, 100, 46, 17); const ear = path(g, f ? 'M-46 58 C-58 4 -26 -46 26 -66 L38 -70 L34 -48 L50 -46 L46 -24 L64 -26 C62 10 24 52 -14 70 Z' : 'M-46 58 C-58 4 -26 -46 26 -66 C52 -76 74 -78 82 -72 C80 -20 38 44 -14 70 Z');
    fur(g, ear, '#FBF2E0', '#D5C1A0'); hairs(g, ear, 120, 0.7, -0.7, 3);
    g.save(); g.clip(ear); const p = path(g, 'M-28 50 C-34 12 -8 -28 28 -46 C46 -54 62 -58 70 -60 C64 -18 30 32 -8 56 Z'), q = g.createRadialGradient(-6, 26, 4, 8, 4, 74); q.addColorStop(0, '#A8604E'); q.addColorStop(0.5, '#D99A86'); q.addColorStop(1, '#F0C6B2'); g.fillStyle = q; g.fill(p);
    g.strokeStyle = 'rgba(170,90,76,.45)'; g.lineWidth = 1.5; for (const [a, b] of [[20, -34], [40, -36], [44, -10]]) { g.beginPath(); g.moveTo(-10, 34); g.quadraticCurveTo(a * 0.3, b * 0.2, a, b); g.stroke(); } g.restore();
    if (f) { g.strokeStyle = '#9A3A2C'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(new Path2D('M26 -66 L38 -70 L34 -48 L50 -46 L46 -24 L64 -26')); return [48, -46, 34]; } wool(g, -62, 44, 6, 84, 22, 13, 40); return null;
  },
  '👁'(g, f) {
    const all = path(g, 'M-100 -100 H100 V100 H-100 Z'); fur(g, all, '#F6EBD6', '#D3BF9C'); hairs(g, all, 260, 0.9, 0.35, 11); wool(g, -100, -100, 100, -66, 34, 17, 60);
    g.fillStyle = 'rgba(92,66,40,.5)'; g.fill(new Path2D('M-70 8 C-40 -48 38 -50 74 4 C40 46 -36 48 -70 8 Z')); const eye = path(g, 'M-60 8 C-34 -36 32 -38 64 4 C34 36 -30 38 -60 8 Z'); g.save(); g.clip(eye); const q = g.createRadialGradient(2, 0, 6, 2, 0, 58); q.addColorStop(0, '#6E3E12'); q.addColorStop(0.55, '#B9782E'); q.addColorStop(1, '#5A300E'); g.fillStyle = q; g.fillRect(-70, -50, 150, 100);
    g.strokeStyle = 'rgba(255,214,140,.25)'; g.lineWidth = 1.2; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; g.beginPath(); g.moveTo(2 + Math.cos(a) * 24, Math.sin(a) * 14); g.lineTo(2 + Math.cos(a) * 54, Math.sin(a) * 44); g.stroke(); }
    g.fillStyle = '#0C0806'; g.beginPath(); g.ellipse(2, 1, 27, 12, 0, 0, 7); g.fill();   // (a sheep's pupil lies flat)
    if (f) { const w = g.createRadialGradient(24, 0, 2, 24, 0, 32); w.addColorStop(0, 'rgba(252,252,248,.98)'); w.addColorStop(0.7, 'rgba(240,242,240,.9)'); w.addColorStop(1, 'rgba(230,234,234,0)'); g.fillStyle = w; g.beginPath(); g.ellipse(26, 0, 32, 17, 0.1, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-20, -14, 8, 5, -0.4, 0, 7); g.fill(); g.fillStyle = 'rgba(20,10,4,.35)'; g.fillRect(-70, -50, 150, 24); g.restore();
    g.strokeStyle = '#3A2616'; g.lineWidth = 5; g.stroke(eye); g.lineWidth = 2; for (let i = 0; i < 9; i++) { const u = i / 8, x = -46 + 92 * u, y = -10 - 24 * Math.sin(u * 3.14); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (u - 0.4) * 16, y - 12); g.stroke(); } return f ? [26, 0, 34] : null;
  },
  '👄'(g, f) {
    const all = path(g, 'M-100 -70 C-40 -92 50 -84 84 -36 C100 0 92 40 60 62 C20 88 -50 84 -100 70 Z'); fur(g, all, '#F8EEDA', '#CDB896'); hairs(g, all, 200, -0.8, 0.4, 21); wool(g, -100, -100, -72, 100, 26, 16, 90);
    const n = path(g, 'M30 -56 C60 -56 88 -34 90 -6 C78 12 56 12 42 -2 C28 -16 22 -40 30 -56 Z'), q = g.createLinearGradient(30, -56, 80, 10); q.addColorStop(0, '#D8A492'); q.addColorStop(1, '#A66E60'); g.fillStyle = q; g.fill(n); g.fillStyle = '#331C18'; g.fill(new Path2D('M46 -36 C58 -42 70 -34 72 -24 C62 -20 50 -24 46 -36 Z'));
    g.strokeStyle = '#5A3228'; g.lineCap = 'round'; g.lineWidth = 4.5; g.stroke(new Path2D('M88 10 C64 30 20 34 -30 22')); g.lineWidth = 1.6; g.strokeStyle = 'rgba(120,70,56,.5)'; g.stroke(new Path2D('M78 26 C56 44 24 46 -10 38')); g.fillStyle = 'rgba(120,90,60,.6)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(4 + rnd(i) * 62, 46 + rnd(i + 30) * 14, 1.4, 0, 7); g.fill(); }
    if (f) { const s = path(g, 'M44 6 L50 14 L42 22 L50 32 L55 31 L50 21 L58 13 L52 5 Z'); g.fillStyle = '#7A2620'; g.fill(s); g.strokeStyle = '#C8705E'; g.lineWidth = 1.6; g.stroke(s); return [50, 18, 28]; } return null;
  },
  '🦶'(g, f) {
    const l = path(g, 'M-30 -100 H32 C28 -60 26 -30 38 4 L-36 4 C-24 -30 -26 -60 -30 -100 Z'); fur(g, l, '#FBF3E2', '#CDB996'); hairs(g, l, 120, 0.1, 1, 33); wool(g, -34, -100, 36, -76, 14, 13, 120);
    for (const s of [-1, 1]) { const h = path(g, s < 0 ? 'M-38 2 L-3 4 C-2 34 -6 58 -14 76 L-60 76 C-58 50 -50 24 -38 2 Z' : 'M40 2 L3 4 C2 34 6 58 14 76 L62 76 C60 50 52 24 40 2 Z'), q = g.createLinearGradient(-60, 0, 60, 70); q.addColorStop(0, '#7A6048'); q.addColorStop(0.5, '#4A3626'); q.addColorStop(1, '#2C1F15'); g.fillStyle = q; g.fill(h); g.save(); g.clip(h); g.strokeStyle = 'rgba(210,180,140,.22)'; g.lineWidth = 1.6; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-70, 14 + k * 11); g.quadraticCurveTo(0, 8 + k * 11, 70, 14 + k * 11); g.stroke(); } g.restore(); }
    g.fillStyle = 'rgba(60,40,20,.25)'; g.beginPath(); g.ellipse(0, 80, 70, 8, 0, 0, 7); g.fill(); if (f) { g.strokeStyle = '#120A05'; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke(new Path2D('M32 10 L26 26 L38 38 L30 52 L40 72')); g.strokeStyle = 'rgba(220,170,130,.7)'; g.lineWidth = 1.2; g.stroke(new Path2D('M35 11 L29 26 L41 38 L33 52 L43 72')); return [34, 42, 34]; } return null;
  },
  '〰'(g, f) {
    wool(g, -100, -100, 0, 60, 80, 18, 200); if (!f) { const t = path(g, 'M-16 -40 C24 -44 44 -10 42 60 C40 84 16 84 12 60 C10 20 4 0 -16 0 Z'); fur(g, t, '#FBF3E2', '#CDB996'); g.save(); g.clip(t); wool(g, -20, -50, 50, 86, 60, 12, 260); g.restore(); return null; }
    const t = path(g, 'M-16 -40 C24 -44 40 -16 40 20 L62 74 L46 82 L28 40 L10 82 L-6 74 L12 18 C8 6 2 0 -16 0 Z'); fur(g, t, '#FBF3E2', '#CDB996'); g.save(); g.clip(t); wool(g, -20, -50, 66, 86, 60, 10, 260); g.restore(); return [28, 44, 40];
  },
};
const KEEP = new Map();
export function mumPic(A, x, y, r, icon, flaw, rim = '#FFD24A') {
  if (!OR || !DRAW[icon]) return false; const g = A.g, k = icon + (flaw ? 1 : 0); let c = KEEP.get(k);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = 320; const q = c.getContext('2d'); q.translate(160, 160); q.scale(1.6, 1.6); q.beginPath(); q.arc(0, 0, 100, 0, 7); q.clip(); q.fillStyle = '#C9B48E'; q.fillRect(-100, -100, 200, 200); c.mark = DRAW[icon](q, flaw); const v = q.createRadialGradient(0, 0, 60, 0, 0, 100); v.addColorStop(0, 'rgba(40,24,8,0)'); v.addColorStop(1, 'rgba(40,24,8,.45)'); q.fillStyle = v; q.fillRect(-100, -100, 200, 200); q.fillStyle = 'rgba(255,255,255,.16)'; q.beginPath(); q.ellipse(-36, -56, 46, 20, -0.6, 0, 7); q.fill(); KEEP.set(k, c); }
  g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 9; g.drawImage(c, x - r, y - r, 2 * r, 2 * r); g.shadowBlur = 0; g.lineWidth = 4; g.strokeStyle = '#6E4C1C'; g.beginPath(); g.arc(x, y, r + 1, 0, 7); g.stroke(); g.lineWidth = 2.4; g.strokeStyle = rim; g.stroke();
  if (c.mark) { const [a, b, d] = c.mark; g.setLineDash([5, 4]); g.lineDashOffset = -(A.t || 0) * 8; g.lineWidth = 2.4; g.strokeStyle = '#D0281A'; g.beginPath(); g.arc(x + a * r / 100, y + b * r / 100, d * r / 100, 0, 7); g.stroke(); } g.restore(); return true;
}
