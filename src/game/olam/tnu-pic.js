/* ── tzevet-7 ── the things of the hand, drawn as they are: a woven basket, a willow branch, a round stone-and-wood table, a beam with its
 * tenons, two cupped palms. (The stations drew them as plain rounded rectangles and discs.) All pictures, in the act's own 2D layer, at the
 * very places the station already uses, so no touch changes. */
const lg = (g, x0, y0, x1, y1, L) => { const q = g.createLinearGradient(x0, y0, x1, y1); L.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
const rnd = (s) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/** a basket, its wall from the rim (cy - h/2) to the foot (cy + h/2); body = the inside drawn first, front() later over the fruits */
import { OR } from './tnu-or.js';
export function basketBack(A, cx, cy, w, h, gold) {
  const g = A.g, t = cy - h / 2; g.save(); g.fillStyle = 'rgba(20,12,4,.3)'; g.beginPath(); g.ellipse(cx, cy + h / 2 + 4, w * 0.44, 12, 0, 0, 7); g.fill();
  wall(g, cx, cy, w, h); g.fillStyle = lg(g, 0, t, 0, t + h, gold ? [[0, '#8A6212'], [1, '#B48A2C']] : [[0, '#5A3A1C'], [1, '#7C5630']]); g.fill();
  g.beginPath(); g.ellipse(cx, t, w / 2, h * 0.13, 0, 0, 7); g.fillStyle = gold ? '#7A5410' : '#4A2E14'; g.fill(); g.restore();
}
function wall(g, cx, cy, w, h) { const t = cy - h / 2, b = cy + h / 2; g.beginPath(); g.moveTo(cx - w / 2, t); g.bezierCurveTo(cx - w * 0.5, t + h * 0.6, cx - w * 0.44, b, cx - w * 0.33, b); g.lineTo(cx + w * 0.33, b); g.bezierCurveTo(cx + w * 0.44, b, cx + w * 0.5, t + h * 0.6, cx + w / 2, t); g.closePath(); }
export function basketFront(A, cx, cy, w, h, gold, clear) {
  const g = A.g, t = cy - h / 2; g.save(); wall(g, cx, cy, w, h); g.clip(); g.globalAlpha = clear ? 0.34 : 1;
  const nx = 18, ny = 10, dw = w / nx, dh = h / ny;
  for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) {
    const x = cx - w / 2 + c * dw, y = t + r * dh, e = 1 - Math.abs((c + 0.5) / nx * 2 - 1), up = (r + c) % 2, k = rnd(r * 31 + c);
    const l = (gold ? 40 : 34) + 22 * Math.sqrt(e) + (up ? 7 : -5) + 5 * k; g.fillStyle = gold ? `hsl(44,72%,${l}%)` : `hsl(33,44%,${l}%)`;
    g.beginPath(); g.ellipse(x + dw / 2, y + dh / 2, up ? dw * 0.62 : dw * 0.36, up ? dh * 0.4 : dh * 0.62, 0, 0, 7); g.fill();
  }
  g.globalAlpha = 1; g.restore();
  g.save(); g.lineWidth = 9; g.strokeStyle = gold ? '#D9AE3E' : '#A87B45'; g.beginPath(); g.ellipse(cx, t, w / 2, h * 0.13, 0, 0, 7); g.stroke();   // the plaited rim
  g.lineWidth = 3; g.strokeStyle = gold ? '#FFE79A' : '#D8B078'; g.setLineDash([9, 7]); g.beginPath(); g.ellipse(cx, t - 1, w / 2, h * 0.13, 0, 0, 7); g.stroke(); g.setLineDash([]);
  g.lineWidth = 7; g.strokeStyle = gold ? '#B8892A' : '#8A6236'; g.beginPath(); g.ellipse(cx, cy + h / 2 - 3, w * 0.34, 5, 0, 0, Math.PI); g.stroke(); g.restore();
}

/** a willow's rod from (x0,y0) to (x1,y1), and its leaves on the stretch k0..1; h = the head's droop end */
export function rod(A, a, b, w0, w1) { const g = A.g, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; g.save(); g.beginPath(); g.moveTo(a.x + nx * w0, a.y + ny * w0); g.lineTo(b.x + nx * w1, b.y + ny * w1); g.lineTo(b.x - nx * w1, b.y - ny * w1); g.lineTo(a.x - nx * w0, a.y - ny * w0); g.closePath(); g.fillStyle = lg(g, a.x - nx * w0, a.y - ny * w0, a.x + nx * w0 + 0.01, a.y + ny * w0, [[0, '#8A5A3A'], [0.5, '#B0764C'], [1, '#5E3A22']]); g.fill(); g.restore(); }
export function leaves(A, a, b, n, size, seed = 1) {
  const g = A.g, an = Math.atan2(b.y - a.y, b.x - a.x); g.save();
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, s = i % 2 ? 1 : -1, x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k, q = an + s * (0.45 + 0.4 * rnd(i + seed)) + 0.05 * Math.sin((A.t || 0) * 1.7 + i), L = size * (0.75 + 0.5 * rnd(i * 3 + seed)) * (1.1 - 0.4 * k);
    g.save(); g.translate(x, y); g.rotate(q); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.45, -L * 0.13, L, 0); g.quadraticCurveTo(L * 0.45, L * 0.13, 0, 0); g.fillStyle = `hsl(${92 + 14 * rnd(i + 9)},${36 + 10 * rnd(i)}%,${32 + 16 * rnd(i * 5 + seed)}%)`; g.fill(); g.strokeStyle = 'rgba(225,240,190,.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(1, 0); g.lineTo(L * 0.9, 0); g.stroke(); g.restore(); }
  g.restore();
}

/** a round table seen at a slant: a cedar top of planks, a stone rim */
export function table(A, cx, cy, rx, ry) {
  const g = A.g, th = 16; g.save(); g.fillStyle = 'rgba(15,10,5,.35)'; g.beginPath(); g.ellipse(cx, cy + th + 10, rx + 14, ry + 8, 0, 0, 7); g.fill();
  g.fillStyle = lg(g, cx - rx, 0, cx + rx, 0, [[0, '#4A2E18'], [0.45, '#8A5E36'], [1, '#3E2412']]); g.beginPath(); g.ellipse(cx, cy + th, rx, ry, 0, 0, 7); g.fill(); g.fillRect(cx - rx, cy, rx * 2, th);
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.clip(); const n = 11;
  for (let i = 0; i < n; i++) { const x = cx - rx + i * rx * 2 / n, k = rnd(i + 3); g.fillStyle = `hsl(${26 + 5 * k},${42 + 8 * k}%,${38 + 9 * rnd(i * 7)}%)`; g.fillRect(x, cy - ry, rx * 2 / n + 1, ry * 2); g.strokeStyle = 'rgba(50,26,10,.22)'; g.lineWidth = 1; for (let j = 0; j < 3; j++) { const u = x + (j + 0.6) * rx * 2 / n / 3.2; g.beginPath(); g.moveTo(u, cy - ry); g.bezierCurveTo(u + 5 * k, cy - ry * 0.3, u - 5 * rnd(i + j), cy + ry * 0.3, u + 2, cy + ry); g.stroke(); } g.strokeStyle = 'rgba(35,18,6,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, cy - ry); g.lineTo(x, cy + ry); g.stroke(); }
  g.fillStyle = lg(g, 0, cy - ry, 0, cy + ry, [[0, 'rgba(255,240,205,.28)'], [1, 'rgba(30,14,2,.3)']]); g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2); g.lineWidth = 9; g.strokeStyle = '#5A381C'; g.beginPath(); g.ellipse(cx, cy, rx - 3, ry - 3, 0, 0, 7); g.stroke(); g.restore();
}
/** a tablet of olive wood or stone, standing a little off the table */
export function tablet(A, x, y, w, h, o = {}) {
  const g = A.g; g.save(); g.fillStyle = 'rgba(20,10,2,.4)'; g.beginPath(); g.roundRect(x - w / 2 + 2, y - h / 2 + 5, w, h, 3); g.fill(); g.fillStyle = '#8E836C'; g.beginPath(); g.roundRect(x - w / 2, y - h / 2 + 3, w, h, 3); g.fill();
  g.fillStyle = lg(g, 0, y - h / 2, 0, y + h / 2, o.glow ? [[0, '#FFF3B8'], [1, '#F0CE62']] : o.dark ? [[0, '#D9C48E'], [1, '#B99F63']] : [[0, '#EFE8D4'], [1, '#CFC4A6']]); g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 3); g.fill(); if (o.line) { g.lineWidth = o.lw || 2; g.strokeStyle = o.line; g.stroke(); } g.restore();
}

/** a squared beam, its tenons (up) or its mortises (down) in s = [0|1…] */
export function beam(A, x, y, w, h, s, up, ghost) {
  const g = A.g, n = s.length, tw = w / n; g.save(); g.globalAlpha = ghost ? 0.72 : 1;
  g.fillStyle = 'rgba(15,8,2,.35)'; g.fillRect(x - w / 2 + 4, y - h / 2 + 6, w, h);
  const P = new Path2D(); P.rect(x - w / 2, y - h / 2, w, h); if (up) s.forEach((t, j) => { if (t) P.rect(x - w / 2 + j * tw + tw * 0.2, y - h / 2 - 11, tw * 0.6, 12); });
  g.fillStyle = lg(g, 0, y - h / 2 - 11, 0, y + h / 2, [[0, '#D8AA70'], [0.45, '#B98650'], [1, '#86572C']]); g.fill(P); g.save(); g.clip(P); g.strokeStyle = 'rgba(80,44,16,.4)'; g.lineWidth = 1; for (let j = 0; j < 5; j++) { const v = y - h / 2 + (j + 0.6) * h / 5; g.beginPath(); g.moveTo(x - w / 2, v); g.bezierCurveTo(x - w / 5, v + 3 * rnd(j + x), x + w / 5, v - 3 * rnd(j * 3), x + w / 2, v + 1); g.stroke(); } g.restore();
  g.fillStyle = 'rgba(255,232,190,.35)'; g.fillRect(x - w / 2, y - h / 2, w, 2); g.strokeStyle = '#54310F'; g.lineWidth = 1.5; g.stroke(P);
  if (!up) s.forEach((t, j) => { if (t) { const a = x - w / 2 + j * tw + tw * 0.2; g.fillStyle = '#2A1505'; g.fillRect(a, y + h / 2 - 11, tw * 0.6, 12); g.fillStyle = 'rgba(255,220,170,.25)'; g.fillRect(a, y + h / 2 - 1, tw * 0.6, 1); } });
  g.restore();
}

/** one cupped palm seen from above, its fingers toward up-screen; d = 1 right hand, -1 left; r = its half width */
export function palm(A, x, y, r, d, o = {}) {
  const g = A.g; g.save(); g.translate(x, y); g.rotate((o.turn || 0) + d * 0.12); g.scale(d, 1);
  const sk = lg(g, -r, -r, r, r, [[0, '#E9BE94'], [0.6, '#CF9868'], [1, '#A8744A']]), ln = 'rgba(110,64,34,.6)'; g.lineWidth = 1.4; g.strokeStyle = ln; g.fillStyle = '#F2EEE4';
  g.beginPath(); g.moveTo(-r * 0.62, r * 0.95); g.lineTo(-r * 0.95, r * 2.3); g.lineTo(r * 1.0, r * 2.3); g.lineTo(r * 0.62, r * 0.95); g.closePath(); g.fill(); g.strokeStyle = 'rgba(120,110,90,.6)'; g.stroke();   // the linen sleeve
  g.strokeStyle = ln; g.fillStyle = sk; [[-0.66, -1.35, 0.2], [-0.24, -1.62, 0.22], [0.2, -1.56, 0.22], [0.6, -1.28, 0.2]].forEach(([fx, fy, w]) => { g.beginPath(); g.moveTo((fx - w) * r, -r * 0.3); g.quadraticCurveTo((fx - w * 1.05) * r, fy * r, fx * r, fy * r); g.quadraticCurveTo((fx + w * 1.05) * r, fy * r, (fx + w) * r, -r * 0.3); g.closePath(); g.fill(); g.stroke(); });
  g.beginPath(); g.ellipse(-r * 0.95, -r * 0.1, r * 0.24, r * 0.62, -0.5, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, r * 0.15, r * 0.86, r * 0.92, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(120,68,36,.28)'; g.beginPath(); g.ellipse(0, r * 0.12, r * 0.52, r * 0.55, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,66,36,.55)'; g.beginPath(); g.arc(-r * 0.5, r * 0.5, r * 0.75, -1.35, -0.1); g.stroke(); g.beginPath(); g.arc(r * 0.1, -r * 0.75, r * 0.72, 0.5, 2.3); g.stroke(); g.restore();
}

/** a bed of coals over a quad grid: at(x, y) = the screen point of the grid's corner; col(x, y) = its colour, dead = ash, not yet lit */
/** high(x, y): how high the bed is there against its mean (0 bare … 2 a heap): fewer lumps where it is thin, the heap rises */
export function coals(A, n, at, col, m = n, high = null) {
  const g = A.g; g.save();
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) {
    const a = at(x, y), b = at(x + 1, y), c = at(x + 1, y + 1), d = at(x, y + 1), k = col(x, y); if (!k) continue;
    const P = (u, v) => ({ x: a.x * (1 - u) * (1 - v) + b.x * u * (1 - v) + c.x * u * v + d.x * (1 - u) * v, y: a.y * (1 - u) * (1 - v) + b.y * u * (1 - v) + c.y * u * v + d.y * (1 - u) * v }), R = Math.hypot(b.x - a.x, b.y - a.y);
    // ── tzevet-10 ── (they lay in straight rows of yellow pebbles: a glow in the bed, over it uneven lumps of char where they fell, the fire in their hearts)
    if (OR) {
      const m0 = P(0.5, 0.5); g.globalAlpha = 0.5; g.fillStyle = k; g.beginPath(); g.ellipse(m0.x, m0.y, R * 0.72, R * 0.6, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      for (let j = 0; j < 7; j++) { const s = y * 97 + x * 13 + j * 5, p = P(-0.08 + 1.16 * rnd(s + 0.3), -0.08 + 1.16 * ((j + rnd(s + 0.6)) / 7)), r = R * (0.15 + 0.13 * rnd(s + 2)), t0 = rnd(s + 4) * 6, V = []; for (let i = 0; i < 9; i++) { const q = t0 + i * 0.698, rr = r * (0.74 + 0.44 * rnd(s + i * 3)); V.push([rr * Math.cos(q) * 1.12, rr * 0.84 * Math.sin(q)]); }
        if (high) { const hh = high(x, y); if (j + 0.6 > hh * 9) continue; p.y -= Math.max(0, Math.min(3.2, hh) - 1) * R * 0.3 * (0.6 + 0.4 * rnd(s + 5)); }
        const poly = (z, dx, dy) => { g.beginPath(); V.forEach(([a1, b1], i) => { const [a2, b2] = V[(i + 1) % 9], mx = p.x + dx + z * (a1 + a2) / 2, my = p.y + dy + z * (b1 + b2) / 2; if (!i) g.moveTo(mx, my); else g.quadraticCurveTo(p.x + dx + z * a1, p.y + dy + z * b1, mx, my); }); g.quadraticCurveTo(p.x + dx + z * V[0][0], p.y + dy + z * V[0][1], p.x + dx + z * (V[0][0] + V[1][0]) / 2, p.y + dy + z * (V[0][1] + V[1][1]) / 2); g.closePath(); };
        g.fillStyle = 'rgba(24,8,2,.55)'; poly(1.1, r * 0.08, r * 0.2); g.fill(); g.fillStyle = rnd(s + 9) > 0.7 ? '#4A2A1C' : '#2C1812'; poly(1, 0, 0); g.fill(); g.fillStyle = k; g.globalAlpha = 0.5 + 0.5 * rnd(s + 6); poly(0.78, r * 0.05, r * 0.08); g.fill(); g.globalAlpha = 0.55; g.fillStyle = '#FFE3A0'; poly(0.36 + 0.2 * rnd(s + 8), r * 0.02, r * 0.14); g.fill();
        g.globalAlpha = 0.5; g.strokeStyle = 'rgba(34,12,4,.9)'; g.lineWidth = Math.max(0.8, r * 0.09); g.beginPath(); g.moveTo(p.x + V[1][0] * 0.8, p.y + V[1][1] * 0.8); g.lineTo(p.x + r * 0.12 * (rnd(s) - 0.5), p.y); g.lineTo(p.x + V[(5 + (s % 2)) % 9][0] * 0.8, p.y + V[(5 + (s % 2)) % 9][1] * 0.8); g.stroke(); g.fillStyle = 'rgba(196,186,176,.75)'; g.globalAlpha = 0.55 * rnd(s + 12); g.beginPath(); g.ellipse(p.x - r * 0.2, p.y - r * 0.5, r * 0.5, r * 0.16, -0.2, 0, 7); g.fill(); g.globalAlpha = 1; }
      continue;
    }
    for (let j = 0; j < 6; j++) { const s = y * 97 + x * 13 + j * 5, p = P(0.18 + 0.64 * ((j % 3) / 2) + 0.12 * (rnd(s) - 0.5), 0.27 + 0.46 * Math.floor(j / 3) + 0.14 * (rnd(s + 1) - 0.5)), r = R * (0.17 + 0.07 * rnd(s + 2)), sd = 5 + Math.floor(rnd(s + 3) * 3), t0 = rnd(s + 4) * 6;
      g.beginPath(); for (let i = 0; i < sd; i++) { const q = t0 + i * 2 * Math.PI / sd, rr = r * (0.8 + 0.4 * rnd(s + i)); g[i ? 'lineTo' : 'moveTo'](p.x + rr * Math.cos(q), p.y + rr * 0.82 * Math.sin(q)); } g.closePath();
      g.fillStyle = k; g.fill(); g.strokeStyle = 'rgba(28,10,4,.75)'; g.lineWidth = 1.2; g.stroke(); g.fillStyle = `rgba(255,225,150,${0.1 + 0.16 * rnd(s + 7)})`; g.beginPath(); g.arc(p.x - r * 0.25, p.y - r * 0.28, r * 0.3, 0, 7); g.fill(); }
  }
  g.restore();
}

/** a silver bowl cut open to show its filling: (x, cy) its middle, w × h, lvl 0..1 */
export function bowl(A, x, cy, w, h, lvl, col) {
  const g = A.g, t = cy - h / 2, b = cy + h / 2, P = (k) => { const q = new Path2D(); q.moveTo(x - w / 2 * k, t); q.bezierCurveTo(x - w / 2 * k, t + h * 0.75, x - w * 0.3 * k, b, x - w * 0.12, b); q.lineTo(x + w * 0.12, b); q.bezierCurveTo(x + w * 0.3 * k, b, x + w / 2 * k, t + h * 0.75, x + w / 2 * k, t); q.closePath(); return q; }, o = P(1), i = P(0.9);
  g.save(); g.fillStyle = lg(g, x - w / 2, 0, x + w / 2, 0, [[0, '#7C8591'], [0.3, '#E8EEF4'], [0.6, '#B4BEC9'], [1, '#69727E']]); g.fill(o); g.fillStyle = 'rgba(38,44,54,.82)'; g.fill(i);
  g.save(); g.clip(i); const y = b - 4 - (h - 10) * Math.max(0, Math.min(1, lvl)); g.fillStyle = col; g.fillRect(x - w / 2, y, w, b - y); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x - w / 2, y, w, 4); g.restore();
  g.lineWidth = 5; g.strokeStyle = '#EEF3F8'; g.beginPath(); g.moveTo(x - w / 2 - 4, t); g.lineTo(x + w / 2 + 4, t); g.stroke(); g.fillStyle = '#98A2AE'; g.fillRect(x - w * 0.1, b - 1, w * 0.2, 7); g.restore();
}

/* ── tzevet-10 ── (object 13: a floating emoji went after the finger) — what is held is drawn as the thing itself, with its shadow under it.
 * thing(A, ch, x, y, px, kind) → true when it drew. Only a sign that stands alone, at the size of a held thing. */
const SHADE = (g, x, y, w) => { g.fillStyle = 'rgba(15,10,4,.26)'; g.beginPath(); g.ellipse(x, y, w, w * 0.24, 0, 0, 7); g.fill(); };
const DRAW = {
  '🪵': (g, s) => {   // a split log: bark, an end with its rings
    g.rotate(-0.22); g.fillStyle = lg(g, 0, -0.3 * s, 0, 0.32 * s, [[0, '#A88560'], [0.45, '#7C5C3C'], [1, '#4A331F']]); g.beginPath(); g.roundRect(-0.95 * s, -0.3 * s, 1.75 * s, 0.6 * s, 0.12 * s); g.fill();
    g.strokeStyle = 'rgba(48,30,14,.5)'; g.lineWidth = Math.max(1, s * 0.03); for (let i = 0; i < 6; i++) { const y = (-0.22 + i * 0.088) * s; g.beginPath(); g.moveTo(-0.9 * s + rnd(i) * 0.4 * s, y); g.quadraticCurveTo(0, y + (rnd(i + 9) - 0.5) * 0.1 * s, 0.5 * s + rnd(i + 4) * 0.2 * s, y); g.stroke(); }
    g.fillStyle = '#D9B98C'; g.beginPath(); g.ellipse(0.8 * s, 0, 0.17 * s, 0.3 * s, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(120,82,44,.75)'; for (const k of [0.72, 0.45, 0.2]) { g.beginPath(); g.ellipse(0.8 * s, 0, 0.17 * s * k, 0.3 * s * k, 0, 0, 7); g.stroke(); }
  },
  '⬜': (g, s) => {   // a share: the thigh, salted
    g.rotate(-0.35); g.fillStyle = '#EFE8D8'; g.beginPath(); g.roundRect(0.35 * s, -0.09 * s, 0.6 * s, 0.18 * s, 0.09 * s); g.fill(); g.beginPath(); g.arc(0.95 * s, -0.07 * s, 0.1 * s, 0, 7); g.arc(0.95 * s, 0.08 * s, 0.1 * s, 0, 7); g.fill();
    g.fillStyle = lg(g, -0.6 * s, -0.5 * s, 0.4 * s, 0.5 * s, [[0, '#C7675A'], [0.6, '#A2443B'], [1, '#6E2823']]); g.beginPath(); g.moveTo(0.55 * s, -0.12 * s); g.bezierCurveTo(0.1 * s, -0.55 * s, -0.8 * s, -0.6 * s, -0.85 * s, 0); g.bezierCurveTo(-0.8 * s, 0.55 * s, 0.05 * s, 0.5 * s, 0.55 * s, 0.12 * s); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(244,226,206,.75)'; g.lineWidth = s * 0.06; g.beginPath(); g.moveTo(-0.65 * s, -0.2 * s); g.quadraticCurveTo(-0.2 * s, -0.42 * s, 0.3 * s, -0.12 * s); g.stroke(); g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 16; i++) g.fillRect((-0.7 + rnd(i) * 1.1) * s, (-0.3 + rnd(i + 30) * 0.6) * s, s * 0.05, s * 0.05);
  },
  '⚪': (g, s) => { for (const [x, y, r, k] of [[-0.12, 0.05, 0.42, 1], [0.24, -0.1, 0.3, 2], [0.1, 0.24, 0.26, 3]]) { g.fillStyle = lg(g, (x - r) * s, (y - r) * s, (x + r) * s, (y + r) * s, [[0, '#FFF8E2'], [0.6, '#E9D29A'], [1, '#B8934E']]); g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, q = r * (0.82 + 0.3 * rnd(i + k * 11)); g[i ? 'lineTo' : 'moveTo']((x + Math.cos(a) * q) * s, (y + Math.sin(a) * q) * s); } g.closePath(); g.fill(); } },   // tears of frankincense
  '🔥': (g, s) => { for (const [c, k] of [['#E8541A', 1], ['#FF9A2E', 0.72], ['#FFE28A', 0.42]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0.62 * s); g.bezierCurveTo(-0.6 * s * k, 0.6 * s, -0.5 * s * k, 0.05 * s, -0.16 * s * k, (0.55 - 0.85 * k) * s); g.bezierCurveTo(-0.1 * s * k, (0.55 - 0.7 * k) * s, 0.02 * s, (0.55 - 1.2 * k) * s, 0.1 * s * k, (0.6 - 1.4 * k) * s); g.bezierCurveTo(0.16 * s * k, (0.6 - 0.8 * k) * s, 0.6 * s * k, 0.15 * s, 0, 0.62 * s); g.fill(); } },
  '🪙': (g, s) => { g.fillStyle = lg(g, -0.5 * s, -0.5 * s, 0.5 * s, 0.5 * s, [[0, '#F4F2EC'], [0.5, '#B9B7B0'], [1, '#7C7A74']]); g.beginPath(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, q = 0.52 * (0.95 + 0.09 * rnd(i)); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q * s, Math.sin(a) * q * s); } g.closePath(); g.fill(); g.strokeStyle = 'rgba(70,68,62,.7)'; g.lineWidth = s * 0.05; g.beginPath(); g.arc(0, 0, 0.4 * s, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-0.2 * s, -0.12 * s); g.quadraticCurveTo(-0.16 * s, 0.14 * s, 0, 0.16 * s); g.quadraticCurveTo(0.16 * s, 0.14 * s, 0.2 * s, -0.12 * s); g.closePath(); g.moveTo(0, 0.16 * s); g.lineTo(0, 0.28 * s); g.stroke(); },   // a silver shekel, its cup
  '🫓': (g, s) => { g.scale(1, 0.62); g.fillStyle = lg(g, -0.7 * s, -0.6 * s, 0.6 * s, 0.6 * s, [[0, '#F1D9A6'], [1, '#B9834A']]); g.beginPath(); g.arc(0, 0, 0.75 * s, 0, 7); g.fill(); for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(110,62,24,${0.25 + 0.4 * rnd(i)})`; g.beginPath(); g.ellipse((rnd(i + 3) - 0.5) * 1.1 * s, (rnd(i + 7) - 0.5) * 1.1 * s, 0.09 * s, 0.06 * s, rnd(i) * 3, 0, 7); g.fill(); } },
  '💧': (g, s) => { g.fillStyle = lg(g, -0.3 * s, -0.5 * s, 0.3 * s, 0.5 * s, [[0, '#D8F0FA'], [0.6, '#6FB4D4'], [1, '#3D86AC']]); g.beginPath(); g.moveTo(0, -0.62 * s); g.bezierCurveTo(0.14 * s, -0.2 * s, 0.42 * s, 0, 0.4 * s, 0.24 * s); g.arc(0, 0.22 * s, 0.4 * s, 0.05, Math.PI - 0.05); g.bezierCurveTo(-0.42 * s, 0, -0.14 * s, -0.2 * s, 0, -0.62 * s); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-0.15 * s, 0.2 * s, 0.06 * s, 0.14 * s, 0.4, 0, 7); g.fill(); },
};
Object.assign(DRAW, {
  '🍋': (g, s) => { g.rotate(0.35); const q = lg(g, -0.5 * s, -0.4 * s, 0.4 * s, 0.5 * s, [[0, '#FFF0A0'], [0.5, '#EBC63A'], [1, '#A88416']]); g.fillStyle = q; g.beginPath(); g.moveTo(0, -0.72 * s); g.bezierCurveTo(0.12 * s, -0.55 * s, 0.5 * s, -0.4 * s, 0.46 * s, 0.1 * s); g.bezierCurveTo(0.42 * s, 0.5 * s, 0.15 * s, 0.62 * s, 0, 0.62 * s); g.bezierCurveTo(-0.15 * s, 0.62 * s, -0.42 * s, 0.5 * s, -0.46 * s, 0.1 * s); g.bezierCurveTo(-0.5 * s, -0.4 * s, -0.12 * s, -0.55 * s, 0, -0.72 * s); g.fill(); for (let i = 0; i < 30; i++) { const a = i * 2.4, r = 0.4 * Math.sqrt(i / 30); g.fillStyle = i % 2 ? 'rgba(140,100,10,.35)' : 'rgba(255,250,200,.4)'; g.beginPath(); g.arc(Math.cos(a) * r * s, (Math.sin(a) * r * 1.2 + 0.05) * s, 0.03 * s, 0, 7); g.fill(); } g.fillStyle = '#5C4320'; g.fillRect(-0.035 * s, -0.84 * s, 0.07 * s, 0.15 * s); },
  '🍇': (g, s) => { g.strokeStyle = '#6B4A24'; g.lineWidth = 0.07 * s; g.beginPath(); g.moveTo(0, -0.4 * s); g.lineTo(0.06 * s, -0.75 * s); g.stroke(); [[4, -0.38], [5, -0.2], [4, -0.02], [3, 0.16], [2, 0.34], [1, 0.52]].forEach(([n, y], k) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.23, r = 0.145 * s; g.fillStyle = lg(g, (x - 0.1) * s, (y - 0.12) * s, (x + 0.1) * s, (y + 0.14) * s, [[0, '#A884C8'], [0.4, '#5A2E78'], [1, '#2A1238']]); g.beginPath(); g.arc(x * s, y * s + (i % 2) * 0.03 * s, r, 0, 7); g.fill(); } void k; }); },
  '🌾': (g, s) => { for (let k = -2; k < 3; k++) { g.save(); g.rotate(k * 0.17); g.strokeStyle = '#B98F3E'; g.lineWidth = 0.045 * s; g.beginPath(); g.moveTo(0, 0.72 * s); g.lineTo(0, -0.3 * s); g.stroke(); g.fillStyle = k % 2 ? '#D9AE50' : '#C99A3A'; for (let i = 0; i < 5; i++) for (const e of [-1, 1]) { g.beginPath(); g.ellipse(e * 0.06 * s, (-0.7 + i * 0.11) * s, 0.045 * s, 0.09 * s, e * 0.4, 0, 7); g.fill(); } g.restore(); } g.strokeStyle = '#8A6428'; g.lineWidth = 0.09 * s; g.beginPath(); g.moveTo(-0.13 * s, 0.32 * s); g.lineTo(0.13 * s, 0.32 * s); g.stroke(); },
  '🌿': (g, s) => { g.rotate(0.3); g.strokeStyle = '#8A3A2A'; g.lineWidth = 0.05 * s; g.beginPath(); g.moveTo(0, 0.8 * s); g.quadraticCurveTo(0.08 * s, 0, 0, -0.8 * s); g.stroke(); for (let i = 0; i < 9; i++) for (const e of [-1, 1]) { const y = 0.6 - i * 0.16; g.fillStyle = (i + (e > 0 ? 1 : 0)) % 2 ? '#7FA44A' : '#5C8436'; g.save(); g.translate(0.03 * s, y * s); g.rotate(e * 0.7); g.beginPath(); g.ellipse(0, -0.17 * s, 0.05 * s, 0.2 * s, 0, 0, 7); g.fill(); g.restore(); } },
});
/** ── tzevet-10 ── more of the hand's things, as they were then: weights, purse, clay lamp, field stone, thread, rope, lettuce, sandal, bone, smoke, clay seal, box, staff */
const P2 = (g, s, L) => { g.beginPath(); L.forEach((c, i) => (i === 0 ? g.moveTo(c[0] * s, c[1] * s) : c.length === 2 ? g.lineTo(c[0] * s, c[1] * s) : c.length === 4 ? g.quadraticCurveTo(c[0] * s, c[1] * s, c[2] * s, c[3] * s) : g.bezierCurveTo(...c.map((v) => v * s)))); g.closePath(); };
const sheen = (g, s, a, b, c) => lg(g, -0.6 * s, -0.6 * s, 0.6 * s, 0.6 * s, [[0, a], [0.5, b], [1, c]]);
const purse = (g, s) => { g.fillStyle = sheen(g, s, '#C08A54', '#8E5C30', '#5A3618'); P2(g, s, [[-0.2, -0.3], [-0.8, 0, -0.75, 0.7, 0, 0.7], [0.75, 0.7, 0.8, 0, 0.2, -0.3]]); g.fill(); P2(g, s, [[-0.2, -0.32], [-0.42, -0.66], [-0.15, -0.55], [0, -0.7], [0.15, -0.55], [0.42, -0.66], [0.2, -0.32]]); g.fill(); g.strokeStyle = 'rgba(50,28,10,.55)'; g.lineWidth = 0.05 * s; for (const k of [-0.4, 0, 0.4]) { g.beginPath(); g.moveTo(k * 0.35 * s, -0.24 * s); g.quadraticCurveTo(k * 1.1 * s, 0.1 * s, k * s, 0.5 * s); g.stroke(); } g.strokeStyle = '#E3C48A'; g.lineWidth = 0.09 * s; g.beginPath(); g.moveTo(-0.24 * s, -0.3 * s); g.quadraticCurveTo(0, -0.2 * s, 0.24 * s, -0.3 * s); g.lineTo(0.5 * s, -0.02 * s); g.stroke(); };
const ball = (a, b, c) => (g, s) => { g.fillStyle = sheen(g, s, a, b, c); g.beginPath(); g.arc(0, 0, 0.6 * s, 0, 7); g.fill(); g.save(); g.clip(); g.lineWidth = 0.05 * s; for (let k = 0; k < 3; k++) { g.save(); g.rotate(k * 1.1 + 0.3); g.strokeStyle = k % 2 ? 'rgba(255,255,255,.35)' : 'rgba(60,20,20,.35)'; for (let i = -4; i < 5; i++) { g.beginPath(); g.ellipse(i * 0.09 * s, 0, 0.18 * s, 0.64 * s, 0, k ? 0 : 1.6, k ? 2.6 : 4.6); g.stroke(); } g.restore(); } g.restore(); g.strokeStyle = b; g.lineWidth = 0.07 * s; g.beginPath(); g.moveTo(0.3 * s, 0.5 * s); g.quadraticCurveTo(0.6 * s, 0.8 * s, 0.95 * s, 0.55 * s); g.stroke(); };
const sandal = (g, s) => { g.rotate(-0.35); g.fillStyle = '#5B3A1C'; P2(g, s, [[-0.85, 0.12], [-0.8, -0.35, 0.1, -0.12, 0.5, -0.28], [1.0, -0.3, 0.98, 0.34, 0.5, 0.34], [0.1, 0.3, -0.8, 0.52, -0.85, 0.12]]); g.fill(); g.fillStyle = sheen(g, s, '#D2A26A', '#A87640', '#7A5228'); P2(g, s, [[-0.8, 0.06], [-0.74, -0.38, 0.1, -0.17, 0.5, -0.33], [0.94, -0.34, 0.92, 0.26, 0.5, 0.27], [0.1, 0.23, -0.76, 0.42, -0.8, 0.06]]); g.fill(); g.strokeStyle = '#4A2A12'; g.lineWidth = 0.11 * s; g.lineCap = 'round'; for (const [x0, y0, cx, cy, x1, y1] of [[0.55, -0.3, 0.45, 0, 0.6, 0.26], [0.1, -0.22, 0.45, -0.1, 0.72, 0], [0.1, 0.24, 0.4, 0.1, 0.72, 0], [-0.55, -0.22, -0.4, 0.04, -0.55, 0.3]]) { g.beginPath(); g.moveTo(x0 * s, y0 * s); g.quadraticCurveTo(cx * s, cy * s, x1 * s, y1 * s); g.stroke(); } };
Object.assign(DRAW, {
  '⚖': (g, s) => { for (const [x, y, w] of [[-0.3, 0.12, 0.46], [0.36, 0.2, 0.36]]) { g.fillStyle = lg(g, (x - w) * s, 0, (x + w) * s, 0, [[0, '#6E675C'], [0.35, '#C9C2B4'], [1, '#544E44']]); g.beginPath(); g.ellipse(x * s, (y + 0.34) * s, w * s, 0.17 * s, 0, 0, Math.PI); g.lineTo((x - w * 0.92) * s, (y - 0.14) * s); g.lineTo((x + w * 0.92) * s, (y - 0.14) * s); g.fill(); g.fillStyle = '#DAD3C5'; g.beginPath(); g.ellipse(x * s, (y - 0.14) * s, w * 0.92 * s, 0.16 * s, 0, 0, 7); g.fill(); g.strokeStyle = '#5A5246'; g.lineWidth = 0.05 * s; g.beginPath(); g.moveTo((x - 0.1) * s, (y - 0.2) * s); g.lineTo((x + 0.1) * s, (y - 0.08) * s); g.moveTo((x + 0.1) * s, (y - 0.2) * s); g.lineTo((x - 0.1) * s, (y - 0.08) * s); g.stroke(); } },
  '👝': purse, '👛': purse, '💰': purse, '🧵': ball('#8FA6E0', '#3E58A8', '#22306A'), '🧶': ball('#F6EFD8', '#D9CBA0', '#9C8A5C'), '🩴': sandal, '👞': sandal,
  '🪔': (g, s) => { g.fillStyle = sheen(g, s, '#E2A272', '#B96F42', '#7A4222'); P2(g, s, [[-0.78, 0.05], [-0.7, -0.22, 0.1, -0.26, 0.42, -0.08], [0.7, -0.08, 0.95, -0.22], [1.02, -0.02], [0.8, 0.2, 0.45, 0.46], [0, 0.62, -0.72, 0.52, -0.78, 0.05]]); g.fill(); g.fillStyle = '#5A2E14'; g.beginPath(); g.ellipse(-0.18 * s, 0, 0.24 * s, 0.09 * s, 0, 0, 7); g.fill(); g.strokeStyle = '#B96F42'; g.lineWidth = 0.11 * s; g.beginPath(); g.arc(-0.86 * s, 0.1 * s, 0.17 * s, 0.7, 5.6); g.stroke(); g.save(); g.translate(0.96 * s, -0.42 * s); DRAW['🔥'](g, s * 0.48); g.restore(); },
  '🪨': (g, s) => { g.fillStyle = sheen(g, s, '#D9CDB4', '#A99C84', '#6E6452'); P2(g, s, [[-0.8, 0.3], [-0.72, -0.18], [-0.35, -0.52], [0.18, -0.58], [0.66, -0.24], [0.84, 0.24], [0.5, 0.56], [-0.5, 0.56]]); g.fill(); g.fillStyle = 'rgba(60,50,36,.28)'; P2(g, s, [[0.18, -0.58], [0.1, 0], [0.5, 0.56], [0.84, 0.24], [0.66, -0.24]]); g.fill(); g.strokeStyle = 'rgba(60,48,34,.6)'; g.lineWidth = 0.04 * s; g.beginPath(); g.moveTo(-0.5 * s, 0.1 * s); g.lineTo(-0.15 * s, -0.05 * s); g.lineTo(0.1 * s, 0); g.stroke(); },
  '🪢': (g, s) => { const p = () => { g.beginPath(); g.moveTo(-0.9 * s, 0.4 * s); g.bezierCurveTo(-0.2 * s, 0.5 * s, 0.6 * s, -0.7 * s, 0, -0.55 * s); g.bezierCurveTo(-0.6 * s, -0.7 * s, 0.2 * s, 0.5 * s, 0.9 * s, 0.4 * s); }; g.lineCap = 'round'; for (const [w, c] of [[0.3, '#6B4A24'], [0.22, '#C79E5E']]) { g.lineWidth = w * s; g.strokeStyle = c; p(); g.stroke(); } g.setLineDash([0.05 * s, 0.11 * s]); g.lineCap = 'butt'; g.strokeStyle = 'rgba(90,58,22,.75)'; g.lineWidth = 0.2 * s; p(); g.stroke(); g.setLineDash([]); },
  '🥬': (g, s) => { for (const [r, w, c] of [[-0.55, 0.34, '#3F7A2C'], [0.55, 0.34, '#3F7A2C'], [-0.28, 0.36, '#5C9A3A'], [0.28, 0.36, '#5C9A3A'], [0, 0.36, '#8CC254']]) { g.save(); g.translate(0, 0.6 * s); g.rotate(r); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); for (let i = 0; i <= 14; i++) { const u = i / 14 * Math.PI; g.lineTo(-Math.cos(u) * w * s * (1 + 0.1 * (i % 2)), (-0.55 - 0.75 * Math.sin(u)) * s); } g.closePath(); g.fill(); g.strokeStyle = '#E6F0C4'; g.lineWidth = 0.06 * s; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -1.05 * s); g.stroke(); g.lineWidth = 0.025 * s; for (let i = 0; i < 3; i++) for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, (-0.45 - i * 0.2) * s); g.lineTo(d * w * 0.6 * s, (-0.68 - i * 0.2) * s); g.stroke(); } g.restore(); } },
  '🦴': (g, s) => { g.rotate(-0.6); g.fillStyle = lg(g, 0, -0.3 * s, 0, 0.3 * s, [[0, '#FBF5E4'], [1, '#C6B894']]); P2(g, s, [[-0.62, -0.1], [-0.78, -0.4, -1.08, -0.2, -0.92, 0], [-1.08, 0.24, -0.76, 0.42, -0.62, 0.12], [-0.2, 0.05, 0.2, 0.05, 0.62, 0.12], [0.76, 0.42, 1.08, 0.24, 0.92, 0], [1.08, -0.2, 0.78, -0.4, 0.62, -0.1], [0.2, -0.05, -0.2, -0.05, -0.62, -0.1]]); g.fill(); },
  '💨': (g, s) => { for (let i = 0; i < 9; i++) { const x = (rnd(i) - 0.5) * 0.7 * s + 0.12 * s * Math.sin(i), y = (0.6 - i * 0.16) * s, r = (0.2 + i * 0.035) * s, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(236,234,230,.62)'); q.addColorStop(1, 'rgba(200,198,196,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } },
  '🔖': (g, s) => { g.fillStyle = sheen(g, s, '#C98A5E', '#94582F', '#5E3318'); g.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, q = 0.62 * (0.93 + 0.13 * rnd(i + 3)); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q * s, Math.sin(a) * q * 0.86 * s); } g.fill(); g.strokeStyle = 'rgba(60,30,12,.7)'; g.lineWidth = 0.05 * s; g.beginPath(); g.ellipse(0, 0, 0.38 * s, 0.3 * s, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-0.2 * s, 0.02 * s); g.lineTo(0.2 * s, 0.02 * s); g.moveTo(-0.14 * s, 0.13 * s); g.lineTo(0.14 * s, 0.13 * s); g.moveTo(-0.14 * s, -0.1 * s); g.lineTo(0.14 * s, -0.1 * s); g.stroke(); },
  '📦': (g, s) => { g.lineCap = 'round'; g.strokeStyle = '#1A1613'; g.lineWidth = 0.14 * s; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 0.6 * s, 0.34 * s); g.bezierCurveTo(d * 1.15 * s, 0.4 * s, d * 0.95 * s, 0.85 * s, d * 0.25 * s, 0.78 * s); g.stroke(); } const F = (c, L) => { g.fillStyle = c; P2(g, s, L); g.fill(); }; F('#3E362F', [[-0.78, 0.18], [-0.1, -0.12], [0.8, 0.12], [0.12, 0.44]]); F('#241F1B', [[-0.78, 0.18], [0.12, 0.44], [0.12, 0.58], [-0.78, 0.32]]); F('#15110E', [[0.12, 0.44], [0.8, 0.12], [0.8, 0.26], [0.12, 0.58]]); F('#4B423A', [[-0.46, -0.42], [0.1, -0.26], [0.1, 0.32], [-0.46, 0.14]]); F('#26201B', [[0.1, -0.26], [0.52, -0.46], [0.52, 0.1], [0.1, 0.32]]); F('#75685C', [[-0.46, -0.42], [-0.04, -0.6], [0.52, -0.46], [0.1, -0.26]]); },
  '🦯': (g, s) => { g.rotate(0.45); g.strokeStyle = lg(g, -0.1 * s, 0, 0.1 * s, 0, [[0, '#6E4A28'], [0.5, '#B98A56'], [1, '#5A3A1E']]); g.lineCap = 'round'; g.lineWidth = 0.14 * s; g.beginPath(); g.moveTo(0, 0.95 * s); g.quadraticCurveTo(0.07 * s, 0.1 * s, -0.02 * s, -0.85 * s); g.stroke(); g.lineWidth = 0.2 * s; g.beginPath(); g.moveTo(-0.02 * s, -0.85 * s); g.lineTo(-0.02 * s, -0.8 * s); g.stroke(); },
});
/** ── tzevet-10 ── signs of places and beasts: goat, dog, the House's front, a leaf of a door, bridge, hill, crown, cup, flute, dish, feather, dressed stone, lamp on a foot, sun, moon */
const line = (g, s, w, c, L) => { g.strokeStyle = c; g.lineWidth = w * s; g.lineCap = g.lineJoin = 'round'; g.beginPath(); L.forEach((q, i) => (i ? (q.length === 2 ? g.lineTo(q[0] * s, q[1] * s) : g.quadraticCurveTo(...q.map((v) => v * s))) : g.moveTo(q[0] * s, q[1] * s))); g.stroke(); };
const beast = (coat, dark, horn) => (g, s) => {
  for (const [x, k] of [[-0.5, 1], [0.24, 1], [-0.34, 0], [0.4, 0]]) { line(g, s, 0.13, k ? dark : coat, [[x, 0.2], [x + 0.03, 0.62], [x + 0.01, 0.9]]); line(g, s, 0.14, '#2A1E14', [[x + 0.01, 0.9], [x + 0.03, 0.94]]); }
  g.fillStyle = lg(g, 0, -0.35 * s, 0, 0.5 * s, [[0, coat], [1, dark]]); P2(g, s, [[-0.72, -0.12], [-0.6, -0.34, 0.1, -0.24, 0.36, -0.32], [0.5, -0.6, 0.55, -0.78], [0.86, -0.86, 1.1, -0.52], [1.06, -0.4, 0.86, -0.4], [0.68, 0.1, 0.5, 0.26], [0, 0.5, -0.56, 0.32], [-0.8, 0.2, -0.72, -0.12]]); g.fill();
  if (horn) { for (const [a, c] of [[0.05, '#7A6A54'], [0, '#B4A284']]) line(g, s, 0.1, c, [[0.66 + a, -0.8], [0.52 + a, -1.2, 0.22 + a, -1.08]]); line(g, s, 0.09, dark, [[1.0, -0.42], [0.96, -0.2]]); line(g, s, 0.1, dark, [[-0.7, -0.14], [-0.84, -0.32]]); } else line(g, s, 0.1, coat, [[-0.7, -0.1], [-1.0, -0.3, -0.92, -0.62]]);
  line(g, s, 0.12, dark, [[0.66, -0.72], [0.46, -0.58]]); g.fillStyle = '#1A120A'; g.beginPath(); g.arc(0.86 * s, -0.64 * s, 0.05 * s, 0, 7); g.arc(1.08 * s, -0.5 * s, 0.045 * s, 0, 7); g.fill();
};
Object.assign(DRAW, {
  '🐐': beast('#B98A5C', '#6E4A2A', true), '🐕': beast('#D2A468', '#8A5E30', false),
  '🏛': (g, s) => {   // the front of the House: white and gold, the great opening, the steps
    g.fillStyle = lg(g, -0.9 * s, 0, 0.9 * s, 0, [[0, '#FFFFFF'], [0.6, '#F1E7D2'], [1, '#C9B995']]); g.fillRect(-0.84 * s, -0.86 * s, 1.68 * s, 1.5 * s); g.fillStyle = '#D9A93A'; g.fillRect(-0.9 * s, -0.94 * s, 1.8 * s, 0.12 * s); g.fillRect(-0.84 * s, -0.6 * s, 1.68 * s, 0.04 * s); for (let i = 0; i < 9; i++) g.fillRect((-0.86 + i * 0.205) * s, -1.04 * s, 0.08 * s, 0.1 * s);
    for (const x of [-0.7, -0.44, 0.36, 0.62]) { g.fillStyle = lg(g, x * s, 0, (x + 0.1) * s, 0, [[0, '#EBDDBE'], [1, '#B49E74']]); g.fillRect(x * s, -0.54 * s, 0.09 * s, 1.18 * s); } g.fillStyle = '#C6902A'; g.fillRect(-0.27 * s, -0.42 * s, 0.54 * s, 1.06 * s); g.fillStyle = lg(g, 0, -0.36 * s, 0, 0.64 * s, [[0, '#3A2410'], [1, '#8A5A20']]); g.fillRect(-0.21 * s, -0.36 * s, 0.42 * s, 1 * s);
    for (let i = 0; i < 3; i++) { g.fillStyle = ['#EFE6D2', '#DDD0B4', '#C9BA98'][i]; g.fillRect((-0.9 - i * 0.07) * s, (0.64 + i * 0.1) * s, (1.8 + i * 0.14) * s, 0.1 * s); }
  },
  '🚪': (g, s) => { g.fillStyle = '#CDBE9C'; g.fillRect(-0.62 * s, -0.96 * s, 1.24 * s, 1.86 * s); g.fillStyle = '#1C120A'; g.fillRect(-0.45 * s, -0.78 * s, 0.9 * s, 1.68 * s); for (const d of [-1, 1]) { g.fillStyle = lg(g, 0, 0, d * 0.45 * s, 0, [[0, '#6A431F'], [1, '#B27C42']]); P2(g, s, [[d * 0.45, -0.78], [d * 0.08, -0.7], [d * 0.08, 0.84], [d * 0.45, 0.9]]); g.fill(); for (const y of [-0.45, 0.05, 0.55]) line(g, s, 0.05, '#D9AE5A', [[d * 0.45, y], [d * 0.12, y + 0.02]]); g.fillStyle = '#F2D28A'; g.beginPath(); g.arc(d * 0.16 * s, 0.12 * s, 0.05 * s, 0, 7); g.fill(); } g.fillStyle = '#E6DABD'; g.fillRect(-0.72 * s, -1.02 * s, 1.44 * s, 0.2 * s); },
  '🌉': (g, s) => { g.fillStyle = '#5E8FA8'; g.fillRect(-0.95 * s, 0.44 * s, 1.9 * s, 0.26 * s); g.fillStyle = lg(g, 0, -0.5 * s, 0, 0.6 * s, [[0, '#E6D9B8'], [1, '#A8946A']]); g.beginPath(); g.moveTo(-1 * s, -0.12 * s); g.quadraticCurveTo(0, -0.5 * s, 1 * s, -0.12 * s); g.lineTo(1 * s, 0.62 * s); g.lineTo(0.78 * s, 0.62 * s); g.arc(0.42 * s, 0.6 * s, 0.34 * s, 0, Math.PI, true); g.lineTo(-0.08 * s, 0.62 * s); g.arc(-0.42 * s, 0.6 * s, 0.34 * s, 0, Math.PI, true); g.lineTo(-1 * s, 0.62 * s); g.fill(); line(g, s, 0.07, '#F4EACF', [[-1, -0.16], [0, -0.54, 1, -0.16]]); for (const x of [-0.42, 0.42]) { g.strokeStyle = 'rgba(90,70,40,.5)'; g.lineWidth = 0.05 * s; g.beginPath(); g.arc(x * s, 0.6 * s, 0.4 * s, Math.PI, 0); g.stroke(); } },
  '⛰': (g, s) => { for (const [x, h, w, a, b] of [[-0.35, 0.95, 0.75, '#B7A27A', '#7E6B48'], [0.36, 1.25, 0.8, '#D9C596', '#94804F']]) { g.fillStyle = lg(g, (x - w) * s, 0, (x + w) * s, 0, [[0, a], [1, b]]); P2(g, s, [[x - w, 0.6], [x - w * 0.3, 0.45, x - w * 0.32, 0.6 - h, x, 0.6 - h], [x + w * 0.36, 0.6 - h, x + w * 0.34, 0.42, x + w, 0.6]]); g.fill(); for (let k = 1; k < 4; k++) line(g, s, 0.025, 'rgba(80,60,30,.45)', [[x - w * 0.24 * k, 0.6 - h + 0.26 * k], [x, 0.6 - h + 0.17 * k, x + w * 0.24 * k, 0.6 - h + 0.28 * k]]); } for (const [x, y] of [[-0.5, 0.42], [0.2, 0.3], [0.62, 0.44]]) { g.fillStyle = '#5E7440'; g.beginPath(); g.arc(x * s, y * s, 0.1 * s, 0, 7); g.arc((x + 0.1) * s, (y + 0.03) * s, 0.08 * s, 0, 7); g.fill(); } },
  '👑': (g, s) => { g.fillStyle = lg(g, -0.7 * s, 0, 0.7 * s, 0, [[0, '#A87418'], [0.35, '#FFE79A'], [0.7, '#DCA32E'], [1, '#8A5C10']]); P2(g, s, [[-0.72, 0.42], [-0.84, -0.42], [-0.44, -0.04], [-0.22, -0.62], [0, -0.1], [0.22, -0.62], [0.44, -0.04], [0.84, -0.42], [0.72, 0.42], [0, 0.6, -0.72, 0.42]]); g.fill(); g.strokeStyle = '#7A4E0C'; g.lineWidth = 0.035 * s; g.stroke(); for (const [x, y] of [[-0.84, -0.46], [-0.22, -0.66], [0.22, -0.66], [0.84, -0.46]]) { g.fillStyle = '#FFF0B8'; g.beginPath(); g.arc(x * s, y * s, 0.09 * s, 0, 7); g.fill(); } for (const [x, c] of [[-0.42, '#2F6AB0'], [0, '#B02A3A'], [0.42, '#2E8A58']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x * s, 0.26 * s, 0.09 * s, 0.11 * s, 0, 0, 7); g.fill(); } },
  '🍷': (g, s) => { g.fillStyle = lg(g, -0.5 * s, 0, 0.5 * s, 0, [[0, '#7E8894'], [0.35, '#F6FAFD'], [0.7, '#B8C2CC'], [1, '#68727E']]); P2(g, s, [[-0.5, -0.62], [-0.48, 0.1, -0.22, 0.2, -0.08, 0.24], [-0.07, 0.6], [-0.4, 0.74], [0.4, 0.74], [0.07, 0.6], [0.08, 0.24], [0.22, 0.2, 0.48, 0.1, 0.5, -0.62]]); g.fill(); g.fillStyle = '#E8EEF3'; g.beginPath(); g.ellipse(0, -0.62 * s, 0.5 * s, 0.14 * s, 0, 0, 7); g.fill(); g.fillStyle = '#6E1024'; g.beginPath(); g.ellipse(0, -0.6 * s, 0.42 * s, 0.1 * s, 0, 0, 7); g.fill(); },
  '🪈': (g, s) => { g.rotate(-0.6); g.fillStyle = lg(g, 0, -0.1 * s, 0, 0.1 * s, [[0, '#E9C98A'], [1, '#93683A']]); g.beginPath(); g.roundRect(-1 * s, -0.1 * s, 2 * s, 0.2 * s, 0.08 * s); g.fill(); for (const x of [-0.72, 0.9]) { g.fillStyle = '#7A3E22'; g.fillRect(x * s, -0.11 * s, 0.06 * s, 0.22 * s); } g.fillStyle = '#3A2410'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc((-0.3 + i * 0.2) * s, -0.02 * s, 0.045 * s, 0, 7); g.fill(); } },
  '🍲': (g, s) => { g.fillStyle = '#E9D3A2'; g.beginPath(); g.ellipse(0, -0.12 * s, 0.7 * s, 0.24 * s, 0, 0, 7); g.fill(); g.fillStyle = '#F8EFD8'; g.beginPath(); g.ellipse(0, -0.22 * s, 0.5 * s, 0.2 * s, 0, 0, 7); g.fill(); g.fillStyle = lg(g, -0.8 * s, 0, 0.8 * s, 0, [[0, '#8A5A1E'], [0.35, '#F0C878'], [1, '#7A4C18']]); P2(g, s, [[-0.8, -0.14], [-0.7, 0.62, -0.3, 0.62], [0.3, 0.62], [0.7, 0.62, 0.8, -0.14], [0, 0.22, -0.8, -0.14]]); g.fill(); },
  '🪶': (g, s) => { g.rotate(0.6); g.fillStyle = lg(g, -0.3 * s, 0, 0.3 * s, 0, [[0, '#F6F2E8'], [0.5, '#D8D0C0'], [1, '#A59B88']]); P2(g, s, [[0, -0.95], [0.42, -0.6, 0.26, 0.3], [0.1, 0.5, 0, 0.5], [-0.1, 0.5, -0.24, 0.3], [-0.36, -0.5, 0, -0.95]]); g.fill(); line(g, s, 0.05, '#8A7C62', [[0, -0.8], [0.02, 0.95]]); for (let i = 0; i < 7; i++) for (const d of [-1, 1]) line(g, s, 0.018, 'rgba(110,98,76,.55)', [[0, -0.5 + i * 0.14], [d * 0.22, -0.66 + i * 0.14]]); },
  '🧱': (g, s) => { const F = (c, L) => { g.fillStyle = c; P2(g, s, L); g.fill(); }; F('#E9DDBF', [[-0.9, -0.2], [-0.5, -0.56], [0.9, -0.56], [0.56, -0.2]]); F('#9C8A64', [[0.56, -0.2], [0.9, -0.56], [0.9, 0.2], [0.56, 0.58]]); F('#D3C39C', [[-0.9, -0.2], [0.56, -0.2], [0.56, 0.58], [-0.9, 0.58]]); F('#C4B289', [[-0.78, -0.08], [0.44, -0.08], [0.44, 0.46], [-0.78, 0.46]]); F('rgba(255,250,230,.3)', [[-0.78, -0.08], [0.44, -0.08], [0.44, -0.04], [-0.78, -0.04]]); },
  '🕯': (g, s) => { g.save(); g.translate(0, 0.42 * s); DRAW['🪔'](g, s * 0.78); g.restore(); },
  '☀': (g, s) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = i % 2 ? 0.92 : 0.8; line(g, s, 0.09, '#F2B53A', [[Math.cos(a) * 0.6, Math.sin(a) * 0.6], [Math.cos(a) * r, Math.sin(a) * r]]); } g.fillStyle = lg(g, -0.4 * s, -0.4 * s, 0.4 * s, 0.4 * s, [[0, '#FFF3B8'], [1, '#F0A424']]); g.beginPath(); g.arc(0, 0, 0.48 * s, 0, 7); g.fill(); },
  '🌙': (g, s) => { g.fillStyle = lg(g, -0.5 * s, 0, 0.5 * s, 0, [[0, '#FFF8DC'], [1, '#D9C78E']]); g.beginPath(); g.arc(0, 0, 0.66 * s, 0.9, 5.4); g.arc(0.3 * s, -0.02 * s, 0.52 * s, 4.85, 1.42, true); g.closePath(); g.fill(); },
});
/** the seven kinds in the first fruits' basket, each in its own shape (a red disc and a purple disc stood for pomegranate and fig, one sheaf for barley and wheat) */
const ear = (g, s, c, c2, awn, bend) => { g.strokeStyle = '#B08A3C'; g.lineWidth = 0.06 * s; g.beginPath(); g.moveTo(-0.1 * s, 0.8 * s); g.quadraticCurveTo(-0.05 * s, 0.2 * s, bend * s, -0.35 * s); g.stroke(); g.save(); g.translate(bend * s, -0.3 * s); g.rotate(bend * 1.4); if (awn) { g.strokeStyle = c; g.lineWidth = 0.028 * s; for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * 0.1 * s, (0.28 - i * 0.14) * s); g.quadraticCurveTo(e * 0.24 * s, (-0.1 - i * 0.14) * s, e * (0.2 + 0.03 * i) * s, (-0.42 - i * 0.12) * s); g.stroke(); } } for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { g.fillStyle = lg(g, 0, (0.2 - i * 0.14) * s, e * 0.2 * s, (0.36 - i * 0.14) * s, [[0, c], [1, c2]]); g.beginPath(); g.ellipse(e * (awn ? 0.09 : 0.12) * s, (0.3 - i * 0.14) * s, (awn ? 0.06 : 0.09) * s, 0.13 * s, e * 0.45, 0, 7); g.fill(); } g.restore(); };
Object.assign(DRAW, {
  '🌸': (g, s) => { g.strokeStyle = '#4E6B2E'; g.lineWidth = 0.08 * s; g.beginPath(); g.moveTo(0, 0.3 * s); g.quadraticCurveTo(0.1 * s, 0.65 * s, -0.04 * s, 0.95 * s); g.stroke(); for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * 1.2566); g.fillStyle = sheen(g, s, '#F6857A', '#D2342C', '#7E1414'); P2(g, s, [[0, 0], [-0.5, -0.3, -0.36, -0.74], [0, -0.9, 0.36, -0.74], [0.5, -0.3, 0, 0]]); g.fill(); g.strokeStyle = 'rgba(90,10,10,.35)'; g.lineWidth = 0.025 * s; g.beginPath(); g.moveTo(0, -0.15 * s); g.lineTo(0, -0.62 * s); g.stroke(); g.restore(); } g.fillStyle = '#22141C'; g.beginPath(); g.arc(0, 0, 0.17 * s, 0, 7); g.fill(); g.fillStyle = '#E8D08A'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(Math.cos(i * 0.698) * 0.24 * s, Math.sin(i * 0.698) * 0.24 * s, 0.03 * s, 0, 7); g.fill(); } },   // (an anemone of the hills)
  '🎀': (g, s) => { for (const d of [-1, 1]) { g.fillStyle = sheen(g, s, '#E2574A', '#B3231C', '#6A0F10'); P2(g, s, [[0, -0.05], [d * 0.05, 0.3, d * 0.34, 0.82], [d * 0.6, 0.72], [d * 0.34, 0.25, 0, -0.05]]); g.fill(); P2(g, s, [[0, -0.08], [d * 0.5, -0.72, d * 0.92, -0.36], [d * 0.98, 0.1, d * 0.62, 0.18], [d * 0.3, 0.16, 0, -0.08]]); g.fill(); g.fillStyle = 'rgba(60,6,8,.45)'; P2(g, s, [[d * 0.18, -0.08], [d * 0.5, -0.4, d * 0.72, -0.24], [d * 0.72, 0.02, d * 0.18, -0.08]]); g.fill(); } g.fillStyle = '#C8342A'; g.beginPath(); g.ellipse(0, -0.06 * s, 0.15 * s, 0.18 * s, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,190,170,.5)'; g.lineWidth = 0.03 * s; g.beginPath(); g.moveTo(-0.06 * s, -0.16 * s); g.lineTo(-0.06 * s, 0.04 * s); g.stroke(); },   // (a knot of scarlet wool)
  'שעורה': (g, s) => { g.save(); g.translate(-0.24 * s, 0.05 * s); ear(g, s * 0.86, '#EBD389', '#B99440', true, -0.12); g.restore(); g.translate(0.16 * s, 0); ear(g, s * 0.96, '#F0DA94', '#C09A44', true, 0.12); },
  'חיטה': (g, s) => { g.save(); g.translate(-0.24 * s, 0.05 * s); ear(g, s * 0.9, '#E3A94A', '#96601C', false, -0.14); g.restore(); g.translate(0.18 * s, 0); ear(g, s, '#EDB756', '#A46C22', false, 0.12); },
  'תמר': (g, s) => { g.strokeStyle = '#C08A3A'; g.lineWidth = 0.06 * s; [[-0.42, 0.1], [-0.15, 0.32], [0.15, 0.34], [0.42, 0.1], [-0.3, -0.2], [0.3, -0.18], [0, 0]].forEach(([x, y], i) => { g.beginPath(); g.moveTo(0, -0.75 * s); g.quadraticCurveTo(x * 0.9 * s, -0.5 * s, x * s, (y - 0.2) * s); g.stroke(); void i; }); [[-0.42, 0.1], [0.42, 0.1], [-0.3, -0.2], [0.3, -0.18], [-0.15, 0.34], [0.16, 0.36], [0, 0.02]].forEach(([x, y], i) => { g.fillStyle = lg(g, (x - 0.15) * s, (y - 0.2) * s, (x + 0.15) * s, (y + 0.25) * s, [[0, '#C9803E'], [0.45, '#7E3E18'], [1, '#3E1A08']]); g.beginPath(); g.ellipse(x * s, y * s, 0.16 * s, 0.27 * s, 0.12 * (i % 3 - 1), 0, 7); g.fill(); g.fillStyle = '#E3BE7A'; g.fillRect((x - 0.05) * s, (y - 0.3) * s, 0.1 * s, 0.06 * s); }); },
  '🫒': (g, s) => { g.strokeStyle = '#6E5A34'; g.lineWidth = 0.06 * s; g.beginPath(); g.moveTo(-0.6 * s, -0.6 * s); g.quadraticCurveTo(0, -0.5 * s, 0.6 * s, -0.1 * s); g.stroke(); [[-0.35, -0.6, 0.5], [0.02, -0.5, -0.5], [0.3, -0.38, 0.3], [0.55, -0.18, 1]].forEach(([x, y, r], i) => { g.save(); g.translate(x * s, y * s); g.rotate(r); g.fillStyle = i % 2 ? '#7F9566' : '#5F7A48'; g.beginPath(); g.ellipse(0, -0.24 * s, 0.09 * s, 0.28 * s, 0, 0, 7); g.fill(); g.restore(); }); [[-0.28, 0.1, 0.2], [0.24, 0.24, -0.15]].forEach(([x, y, r], i) => { g.fillStyle = lg(g, (x - 0.2) * s, (y - 0.25) * s, (x + 0.2) * s, (y + 0.3) * s, i ? [[0, '#8A7A8E'], [0.5, '#4A3A4E'], [1, '#1E1424']] : [[0, '#C6CE74'], [0.5, '#83902E'], [1, '#465014']]); g.beginPath(); g.ellipse(x * s, y * s, 0.25 * s, 0.34 * s, r, 0, 7); g.fill(); }); },
  'רימון': (g, s) => { g.fillStyle = sheen(g, s, '#F07A5A', '#B9281E', '#5E0E10'); g.beginPath(); g.arc(0, 0.1 * s, 0.62 * s, 0, 7); g.fill(); g.fillStyle = sheen(g, s, '#E06A48', '#A02A1C', '#6A1410'); P2(g, s, [[-0.17, -0.44], [-0.3, -0.86], [-0.14, -0.68], [0, -0.9], [0.14, -0.68], [0.3, -0.86], [0.17, -0.44]]); g.fill(); g.fillStyle = '#F3DDB0'; P2(g, s, [[0.02, -0.02], [0.5, -0.06, 0.46, 0.36], [0.3, 0.58, 0.1, 0.46], [-0.04, 0.24, 0.02, -0.02]]); g.fill(); [[0.15, 0.1], [0.29, 0.08], [0.18, 0.24], [0.33, 0.22], [0.24, 0.38], [0.12, 0.36]].forEach(([x, y]) => { g.fillStyle = lg(g, (x - 0.06) * s, (y - 0.07) * s, (x + 0.07) * s, (y + 0.07) * s, [[0, '#FF8A80'], [1, '#A00F1E']]); g.beginPath(); g.ellipse(x * s, y * s, 0.075 * s, 0.062 * s, 0.5, 0, 7); g.fill(); }); },
  'תאנה': (g, s) => { g.fillStyle = sheen(g, s, '#9A74A8', '#54305E', '#26102E'); P2(g, s, [[0, -0.72], [0.12, -0.35, 0.62, -0.1, 0.56, 0.3], [0.5, 0.72, -0.5, 0.72, -0.56, 0.3], [-0.62, -0.1, -0.12, -0.35, 0, -0.72]]); g.fill(); g.strokeStyle = 'rgba(220,190,225,.35)'; g.lineWidth = 0.025 * s; for (const k of [-0.6, -0.25, 0.1, 0.45]) { g.beginPath(); g.moveTo(k * 0.12 * s, -0.55 * s); g.quadraticCurveTo(k * 1.1 * s, 0, k * 0.5 * s, 0.56 * s); g.stroke(); } g.strokeStyle = '#7E8A3E'; g.lineWidth = 0.1 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -0.66 * s); g.lineTo(0.07 * s, -0.86 * s); g.stroke(); },
});
DRAW['🥩'] = DRAW['⬜']; DRAW['🍖'] = DRAW['⬜']; DRAW['🍞'] = DRAW['🫓'];
const HANDS = { '✋': [1], '🤚': [-1], '🫴': [1], '🤲': [-1, 1], '✋✋': [-1, 1] };
/** a hand held out with n fingers up (the lot of Yoma 2:1, "put out your finger"): a linen cuff, a fist, the thumb across it; hot = it is counted now */
function fingers(A, x, y, px, n, hot) {
  const g = A.g, r = px * 0.62; g.save(); g.translate(x, y); g.lineWidth = Math.max(0.8, r * 0.07); g.lineJoin = 'round';
  if (hot) { const q = g.createRadialGradient(0, -r * 0.3, 0, 0, -r * 0.3, r * 1.9); q.addColorStop(0, 'rgba(255,214,90,.85)'); q.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = q; g.fillRect(-r * 2, -r * 2.3, r * 4, r * 4); }
  const sk = lg(g, -r, 0, r, 0, [[0, '#EFC79E'], [0.6, '#D9A273'], [1, '#B07C50']]); g.strokeStyle = 'rgba(100,58,30,.75)';
  g.fillStyle = '#F4F0E6'; g.beginPath(); g.moveTo(-r * 0.5, r * 0.7); g.lineTo(-r * 0.68, r * 1.5); g.lineTo(r * 0.68, r * 1.5); g.lineTo(r * 0.5, r * 0.7); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = sk; for (const fx of n > 1 ? [-0.34, 0.08] : [-0.16]) { const w = 0.19 * r, X = fx * r, h = -r * (fx > 0 ? 1.5 : 1.42); g.beginPath(); g.moveTo(X - w, r * 0.1); g.lineTo(X - w, h + w); g.arc(X, h + w, w, Math.PI, 0); g.lineTo(X + w, r * 0.1); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,238,224,.75)'; g.beginPath(); g.ellipse(X, h + w * 1.05, w * 0.55, w * 0.7, 0, 0, 7); g.fill(); g.fillStyle = sk; }
  g.beginPath(); g.moveTo(-r * 0.62, 0); g.quadraticCurveTo(-r * 0.6, -r * 0.34, 0, -r * 0.32); g.quadraticCurveTo(r * 0.68, -r * 0.34, r * 0.66, r * 0.1); g.quadraticCurveTo(r * 0.66, r * 0.8, r * 0.4, r * 0.86); g.lineTo(-r * 0.42, r * 0.86); g.quadraticCurveTo(-r * 0.68, r * 0.6, -r * 0.62, 0); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); for (const fx of n > 1 ? [0.36] : [0.12, 0.38]) { g.moveTo(fx * r, -r * 0.28); g.lineTo(fx * r, r * 0.12); } g.stroke(); g.beginPath(); g.ellipse(r * 0.02, r * 0.28, r * 0.5, r * 0.19, -0.18, 0, 7); g.fill(); g.stroke(); g.restore(); return true;
}
export function thing(A, ch, x, y, px, col) {
  const c = ch.replace(/\ufe0f/g, ''); if (A.g && (c === '☝' || c === '☝☝')) return fingers(A, x, y, px, c.length, col === '#FFD24A');
  if (!A.g || px < 20) return false; const H = HANDS[c];
  if (H) { const r = px * 0.34; H.forEach((d) => palm(A, x + (H.length > 1 ? d * r * 1.12 : 0), y, r, d)); return true; }
  const F = DRAW[c]; if (!F) return false; const g = A.g, s = px * 0.62;
  g.save(); if (c !== '🔥' && c !== '💧' && c !== '💨' && c !== '☀' && c !== '🌙' && px >= 28) SHADE(g, x, y + px * 0.62, px * 0.5); g.translate(x, y); F(g, s); g.restore(); return true;
}
/** one cell of a painted surface as a dab of the brush: round, uneven, running into its neighbours (they lit up square by square) */
export function dab(g, x, y, s, col, seed = 1) {
  g.fillStyle = col; const cx = x + s / 2, cy = y + s / 2, a0 = g.globalAlpha; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, q = s * (0.66 + 0.34 * rnd(seed * 1.7 + i)); g[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.closePath(); g.fill();
  g.globalAlpha = a0 * 0.5; for (let i = 0; i < 3; i++) { const q = rnd(seed + i * 5) - 0.5; g.beginPath(); g.ellipse(cx + (rnd(seed + i) - 0.5) * s * 1.3, cy + q * s * 1.5, s * 0.55, s * 0.16, 0.25, 0, 7); g.fill(); } g.globalAlpha = a0;
}
let DT = null;
/** the same dab as an alpha map, for a cell that is a small plane of its own */
export function dabMap(T) {
  if (DT) return DT; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); g.filter = 'blur(2.5px)'; dab(g, 12, 12, 40, '#fff', 3); g.filter = 'none'; DT = new T.CanvasTexture(c); return DT;
}
/** a split log lying across: middle (x, y), w long, h thick, c = its bark's colour */
export function logPic(A, x, y, w, h, c, rot = 0) {
  const g = A.g, e = h * 0.3; g.save(); g.translate(x, y); g.rotate(rot); SHADE(g, 0, h * 0.62, w * 0.46);
  g.fillStyle = c; g.beginPath(); g.roundRect(-w / 2, -h / 2, w - e, h, h * 0.28); g.fill(); g.fillStyle = lg(g, 0, -h / 2, 0, h / 2, [[0, 'rgba(255,240,210,.34)'], [0.45, 'rgba(0,0,0,0)'], [1, 'rgba(18,8,0,.5)']]); g.fill();
  g.strokeStyle = 'rgba(30,18,8,.42)'; g.lineWidth = Math.max(1, h * 0.06); for (let i = 0; i < 5; i++) { const q = (-0.34 + i * 0.17) * h, a = -w * 0.47 + rnd(i + c.length + w) * w * 0.25; g.beginPath(); g.moveTo(a, q); g.quadraticCurveTo(0, q + (rnd(i + 5) - 0.5) * h * 0.2, w * 0.28 + rnd(i + 8) * w * 0.14, q); g.stroke(); }
  g.fillStyle = '#DDBE92'; g.beginPath(); g.ellipse(w / 2 - e, 0, e, h / 2, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(112,76,40,.7)'; g.lineWidth = 1; for (const k of [0.95, 0.62, 0.3]) { g.beginPath(); g.ellipse(w / 2 - e, 0, e * k, h / 2 * k, 0, 0, 7); g.stroke(); } g.restore();
}

/** ── tzevet-10 ── a wide doorway of hewn stones and the wool strip (לשון של זהורית) that hangs in it, stirring; white 0…1 (Yoma 6:8) */
export function tongueDoor(A, cx, top, w, h, white, near) {
  const g = A.g, j = Math.max(7, w * 0.11); g.save();
  const d = g.createLinearGradient(0, top, 0, top + h); d.addColorStop(0, '#2A1C10'); d.addColorStop(1, '#5A3F22'); g.fillStyle = d; g.fillRect(cx - w / 2, top, w, h);
  g.fillStyle = 'rgba(255,205,110,.16)'; g.beginPath(); g.moveTo(cx - w * 0.12, top + h * 0.35); g.lineTo(cx + w * 0.12, top + h * 0.35); g.lineTo(cx + w * 0.36, top + h); g.lineTo(cx - w * 0.36, top + h); g.fill();   // (the light of the hall inside)
  const st = (x, y, a, b, k) => { g.fillStyle = ['#D8CCB2', '#CDBFA2', '#E0D6C0'][k % 3]; g.fillRect(x + 0.7, y + 0.7, a - 1.4, b - 1.4); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + 0.7, y + 0.7, a - 1.4, 1.4); g.fillStyle = 'rgba(70,50,25,.28)'; g.fillRect(x + 0.7, y + b - 2, a - 1.4, 1.4); };
  g.fillStyle = '#7A6A50'; g.fillRect(cx - w / 2 - j, top - j * 1.3, w + 2 * j, j * 1.3); g.fillRect(cx - w / 2 - j, top, j, h); g.fillRect(cx + w / 2, top, j, h);
  const n = 7, b = h / n; for (let i = 0; i < n; i++) { st(cx - w / 2 - j, top + i * b, j, b, i); st(cx + w / 2, top + i * b, j, b, i + 1); } for (let i = 0; i < 3; i++) st(cx - w / 2 - j + i * (w + 2 * j) / 3, top - j * 1.3, (w + 2 * j) / 3, j * 1.3, i + 2);
  const L = h * (0.2 + 0.16 * near), a = Math.max(2.2, w * 0.05), sway = (k) => Math.sin(A.t * 1.7 + k * 2.4) * a * 0.55 * k, N = 14, c = (o) => `rgb(${Math.round(o + (250 - o) * white)},${Math.round(o * 0.13 + (246 - o * 0.13) * white)},${Math.round(o * 0.18 + (236 - o * 0.18) * white)})`;
  g.lineCap = 'round'; for (let s = 0; s < 5; s++) { g.strokeStyle = c([150, 196, 172, 208, 160][s]); g.lineWidth = a * 0.46; g.beginPath(); for (let i = 0; i <= N; i++) { const k = i / N, x = cx + (s - 2) * a * 0.36 * (1 + 0.25 * k) + sway(k) + a * 0.1 * Math.sin(i * 1.9 + s * 2), y = top + k * L * (0.94 + 0.06 * Math.sin(s * 4)); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); }   // (five strands of combed wool)
  g.fillStyle = '#8A6A3A'; g.fillRect(cx - a * 1.3, top - 1, a * 2.6, Math.max(2, a * 0.4)); g.restore();
}
/** ── tzevet-10 ── a street of Jerusalem's stone houses at night, their windows lit, sliding by: x0 = how far he has walked */
export function street(A, y, off, lit) {
  const g = A.g, P = 104, n = Math.ceil(A.W / P) + 2, f0 = Math.floor(off / P); g.save();
  for (let q = 0; q < n; q++) { const i = f0 + q, r = (k) => { const v = Math.sin(i * 12.9 + k * 78.2) * 43758.5; return v - Math.floor(v); }, x = i * P - off, w = P - 6 - 16 * r(1), h = 62 + 46 * r(2);
    const s = g.createLinearGradient(0, y - h, 0, y); s.addColorStop(0, ['#6A6058', '#74685A', '#5E564E'][Math.floor(r(3) * 3)]); s.addColorStop(1, '#8A7458'); g.fillStyle = s; g.fillRect(x, y - h, w, h); g.fillStyle = 'rgba(255,240,210,.18)'; g.fillRect(x - 2, y - h - 4, w + 4, 5);
    g.strokeStyle = 'rgba(30,22,14,.22)'; g.lineWidth = 1; for (let k = 1; k * 13 < h; k++) { g.beginPath(); g.moveTo(x, y - k * 13); g.lineTo(x + w, y - k * 13); g.stroke(); }
    const win = (wx, wy, a, b) => { const on = lit * (0.55 + 0.45 * r(wx)); g.fillStyle = '#241A12'; g.beginPath(); g.arc(wx, wy, a, Math.PI, 0); g.rect(wx - a, wy, 2 * a, b); g.fill(); g.fillStyle = `rgba(255,196,96,${0.25 + 0.7 * on})`; g.beginPath(); g.arc(wx, wy, a - 2, Math.PI, 0); g.rect(wx - a + 2, wy, 2 * a - 4, b - 2); g.fill(); };
    win(x + w * 0.28, y - h * 0.62, 6, 11); win(x + w * 0.7, y - h * 0.62, 6, 11); g.fillStyle = '#3E2A18'; g.fillRect(x + w * 0.42, y - 34, 19, 34); g.fillStyle = 'rgba(255,210,140,.2)'; g.fillRect(x + w * 0.42 + 9, y - 34, 1, 34); }
  const e = g.createLinearGradient(0, y, 0, y + 90); e.addColorStop(0, '#5A4A36'); e.addColorStop(1, 'rgba(30,24,18,.0)'); g.fillStyle = e; g.fillRect(0, y, A.W, 90); g.restore();
}
/** ── tzevet-10 ── a gate in a court wall: dressed stones, a lintel, the light of the court through it when somebody goes there; (x, y) = its threshold */
export function portal(A, x, y, h, lit) {
  const g = A.g, w = h * 0.62, W = h * 1.1, T = h * 1.24; g.save(); g.translate(x, y); g.fillStyle = 'rgba(30,20,8,.35)'; g.beginPath(); g.ellipse(6, 2, W * 0.62, h * 0.08, 0, 0, 7); g.fill();
  const rows = 6, c = ['#D9C9A4', '#CDBB93', '#E2D4B3', '#C6B48C']; for (let r = 0; r < rows; r++) for (let k = 0; k < 4; k++) { const q = (r % 2) * 0.5, x0 = Math.max(-W / 2, -W / 2 + (k - q) * W / 3.5), x1 = Math.min(W / 2, -W / 2 + (k + 1 - q) * W / 3.5); if (x1 - x0 < 2) continue; g.fillStyle = c[(r * 3 + k) % 4]; g.fillRect(x0, -T + r * T / rows, x1 - x0 - 1, T / rows - 1); g.fillStyle = 'rgba(255,250,232,.4)'; g.fillRect(x0, -T + r * T / rows, x1 - x0 - 1, 1.6); }
  const l = g.createLinearGradient(0, -h, 0, 0); l.addColorStop(0, lit ? '#FFF3CC' : '#2A1E12'); l.addColorStop(1, lit ? '#E8C27A' : '#4A3824'); g.fillStyle = l; g.fillRect(-w / 2, -h, w, h); g.fillStyle = '#EADFC2'; g.fillRect(-w * 0.72, -h * 1.12, w * 1.44, h * 0.13); g.fillStyle = 'rgba(70,52,28,.5)'; g.fillRect(-w * 0.72, -h, w * 1.44, 2);
  for (const s of [-1, 1]) { g.fillStyle = '#7A5028'; g.beginPath(); g.moveTo(s * w / 2, -h); g.lineTo(s * w * 0.33, -h * 0.95); g.lineTo(s * w * 0.33, -h * 0.03); g.lineTo(s * w / 2, 0); g.fill(); g.strokeStyle = '#C99A48'; g.lineWidth = 1.4; for (const u of [0.25, 0.5, 0.75]) { g.beginPath(); g.moveTo(s * w / 2, -h * u); g.lineTo(s * w * 0.34, -h * u * 0.96); g.stroke(); } }
  g.fillStyle = '#CDBE98'; g.fillRect(-w * 0.6, -3, w * 1.2, 6); g.restore();
}

/** ── tzevet-10 ── a table of planks before us, its far edge at y: what stood in the air above the people's heads stands on it */
export function planks(A, y) {
  const g = A.g; if (!g) return; const W = A.W, H = A.H, x0 = W * 0.13, x1 = W * 0.87, b0 = -W * 0.06, b1 = W * 1.06, h = H - y, N = 4; g.save();
  for (let i = 0; i < N; i++) {
    const a = Math.pow(i / N, 1.35), b = Math.pow((i + 1) / N, 1.35), X = (e, u) => (e ? x1 + (b1 - x1) * u : x0 + (b0 - x0) * u);
    g.beginPath(); g.moveTo(X(0, a), y + h * a); g.lineTo(X(1, a), y + h * a); g.lineTo(X(1, b), y + h * b); g.lineTo(X(0, b), y + h * b); g.closePath();
    g.fillStyle = lg(g, 0, y + h * a, 0, y + h * b, [[0, i % 2 ? '#A5773F' : '#B08149'], [0.86, i % 2 ? '#8E6433' : '#97693A'], [1, '#4A3018']]); g.fill();
    g.save(); g.clip(); g.strokeStyle = 'rgba(70,42,16,.28)'; g.lineWidth = 1.3;
    for (let k = 1; k < 5; k++) { const u = a + (b - a) * k / 5, yy = y + h * u; g.beginPath(); g.moveTo(X(0, u), yy); for (let j = 1; j <= 8; j++) { const x = X(0, u) + (X(1, u) - X(0, u)) * j / 8; g.quadraticCurveTo(x - W * 0.05, yy + (rnd(i * 53 + k * 7 + j) - 0.5) * h * 0.05, x, yy + (rnd(i * 31 + k * 11 + j) - 0.5) * h * 0.025); } g.stroke(); }
    const kx = W * (0.2 + 0.6 * rnd(i * 9 + 3)), ky = y + h * (a + b) / 2; g.fillStyle = 'rgba(60,34,12,.45)'; g.beginPath(); g.ellipse(kx, ky, 9 + 6 * b, 3 + 3 * b, 0, 0, 7); g.fill(); g.restore();
  }
  g.fillStyle = 'rgba(255,226,170,.4)'; g.fillRect(x0, y, x1 - x0, 1.5); g.restore();
}

/** a stone shelf in the wall on its corbels (what stands on it has its foot at y) */
export function shelf(A, x0, x1, y, h = 20) {
  const g = A.g; if (!g) return; g.save(); g.fillStyle = 'rgba(20,16,10,.28)'; g.fillRect(x0 + 10, y + h, x1 - x0, 16);
  for (const u of [0.12, 0.5, 0.88]) { const x = x0 + (x1 - x0) * u; g.fillStyle = lg(g, x - 17, 0, x + 17, 0, [[0, '#EFE4CB'], [1, '#A8987A']]); g.beginPath(); g.moveTo(x - 17, y + h); g.lineTo(x + 17, y + h); g.quadraticCurveTo(x + 13, y + h + 30, x + 5, y + h + 38); g.lineTo(x - 5, y + h + 38); g.quadraticCurveTo(x - 13, y + h + 30, x - 17, y + h); g.fill(); }
  g.fillStyle = '#F2EAD6'; g.beginPath(); g.moveTo(x0 + 14, y - 14); g.lineTo(x1 - 14, y - 14); g.lineTo(x1, y); g.lineTo(x0, y); g.fill();
  g.fillStyle = lg(g, 0, y, 0, y + h, [[0, '#DFD2B4'], [1, '#B3A27F']]); g.fillRect(x0, y, x1 - x0, h); g.fillStyle = 'rgba(255,252,240,.6)'; g.fillRect(x0, y, x1 - x0, 1.6); g.restore();
}
/** steps of stone going down towards us, n of them: the i-th one's tread ends at y + i * rise */
export function tiers(A, x0, x1, y, rise, n, foot) {
  const g = A.g; if (!g) return; g.save();
  for (let i = 0; i < n; i++) { const a = x0 - i * 14, b = x1 + i * 14, yy = y + i * rise, h = i === n - 1 ? foot : rise; g.fillStyle = '#F1E8D3'; g.beginPath(); g.moveTo(a + 8, yy - 12); g.lineTo(b - 8, yy - 12); g.lineTo(b, yy + 6); g.lineTo(a, yy + 6); g.fill(); g.fillStyle = lg(g, 0, yy + 6, 0, yy + 6 + h, [[0, '#D8CAA9'], [1, '#AA9974']]); g.fillRect(a, yy + 6, b - a, h); g.fillStyle = 'rgba(90,72,44,.35)'; for (let k = 1; k < 4; k++) g.fillRect(a + (b - a) * (k + (i % 2) * 0.4) / 4.4, yy + 8, 1.4, h - 2); }
  g.restore();
}

/** a carpenter's trestle: its top bar from x0 to x1 at y, spread legs h down to the floor and their shade there */
export function trestle(A, x0, x1, y, h) {
  const g = A.g; if (!g) return; g.save(); g.lineCap = 'butt'; g.fillStyle = 'rgba(24,18,10,.22)'; g.beginPath(); g.ellipse((x0 + x1) / 2 + 10, y + h, (x1 - x0) / 2 + 26, 9, 0, 0, 7); g.fill();
  const leg = (x, d, c) => { g.strokeStyle = c; g.lineWidth = 10; g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x + d, y + h); g.stroke(); g.strokeStyle = 'rgba(255,220,165,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 3, y + 8); g.lineTo(x + d - 3, y + h); g.stroke(); };
  for (const x of [x0 + 24, x1 - 24]) { leg(x, 14, '#5E3E20'); leg(x, -20, '#7C552C'); }
  g.strokeStyle = '#6E4A26'; g.lineWidth = 7; g.beginPath(); g.moveTo(x0 + 16, y + h * 0.55); g.lineTo(x1 - 16, y + h * 0.55); g.stroke();
  g.fillStyle = lg(g, 0, y, 0, y + 14, [[0, '#B98A50'], [1, '#7A5228']]); g.fillRect(x0, y, x1 - x0, 14); g.fillStyle = 'rgba(255,230,180,.4)'; g.fillRect(x0, y, x1 - x0, 1.6); g.restore();
}

/** a turned timber from (x0, y0) to (x1, y1), w thick: round (light above, shade below), its grain along it, a few knots */
export function timber(g, x0, y0, x1, y1, w, o = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0), h = w / 2; g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0));
  const q = g.createLinearGradient(0, -h, 0, h); q.addColorStop(0, o.lo || '#6A4A2A'); q.addColorStop(0.28, o.hi || '#B98D5B'); q.addColorStop(0.6, o.mid || '#8F683E'); q.addColorStop(1, o.dk || '#3E2814');
  g.beginPath(); g.roundRect(0, -h, L, w, o.r != null ? o.r : h * 0.8); g.fillStyle = q; g.fill(); g.lineWidth = Math.max(0.8, w * 0.07); g.strokeStyle = '#2A1808'; g.stroke(); g.clip();
  g.lineWidth = Math.max(0.5, w * 0.035);
  for (let i = 0; i < 7; i++) { const y = -h + w * (i + 0.7) / 7.4; g.strokeStyle = i % 2 ? 'rgba(40,22,8,.32)' : 'rgba(255,224,170,.16)'; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= L; x += w) g.lineTo(x, y + Math.sin(x * 0.045 + i * 2.1) * w * 0.05); g.stroke(); }
  for (let i = 1; i < 4; i++) { g.fillStyle = 'rgba(50,28,10,.55)'; g.beginPath(); g.ellipse(L * (i * 0.27 - 0.06), (i % 2 ? -0.12 : 0.16) * w, w * 0.16, w * 0.08, 0, 0, 7); g.fill(); }
  g.restore();
}
/** a lashing of rope round a timber: n turns across it at (x, y), the timber's angle a */
export function lashing(g, x, y, a, w, n = 5) {
  g.save(); g.translate(x, y); g.rotate(a); const d = w * 0.2;
  for (let i = 0; i < n; i++) { const X = (i - n / 2) * d; g.lineCap = 'round'; g.strokeStyle = '#5E4422'; g.lineWidth = d * 1.05; g.beginPath(); g.moveTo(X, -w * 0.56); g.lineTo(X + d * 0.5, w * 0.56); g.stroke(); g.strokeStyle = '#CDAE78'; g.lineWidth = d * 0.62; g.beginPath(); g.moveTo(X, -w * 0.54); g.lineTo(X + d * 0.5, w * 0.5); g.stroke(); }
  g.restore();
}

/** ── tzevet-10 ── one flagstone of the court's floor seen from above (middle x, y, c wide): hewn face, worn edges, its joint; wet = a pool of water with the sky in it, salt = grains of Sodom salt, crack = a split in the stone */
const FST = new Map();
export function flagstone(A, x, y, c, kind, line, lw, seed = 0) {   // (painted once for each stone, then only laid down)
  const D = 2, k7 = `${seed}|${kind}|${Math.round(c)}|${line ? 1 : 0}`; let q7 = line ? null : FST.get(k7);
  if (!line) { if (!q7) { if (FST.size > 120) FST.clear(); q7 = document.createElement('canvas'); q7.width = q7.height = Math.ceil(c * D); const G = q7.getContext('2d'); G.scale(D, D); flag0({ g: G }, c / 2, c / 2, c, kind, null, 0, seed); FST.set(k7, q7); } A.g.drawImage(q7, x - c / 2, y - c / 2, c, c); return; }
  flag0(A, x, y, c, kind, line, lw, seed);
}
function flag0(A, x, y, c, kind, line, lw, seed) {
  const g = A.g, h = c / 2 - 1.5, R = (i) => rnd(seed * 13.7 + i * 3.1), pts = []; for (let i = 0; i < 24; i++) { const s = i >> 2 >> 0, k = Math.floor(i / 6), u = (i % 6) / 6 * 2 - 1, j = h - R(i) * c * 0.025 - (i % 6 === 0 ? c * 0.045 : 0); void s; pts.push(k === 0 ? [u * h, -j] : k === 1 ? [j, u * h] : k === 2 ? [-u * h, j] : [-j, -u * h]); }
  const path = (d = 0) => { g.beginPath(); pts.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a * (1 - d), b * (1 - d))); g.closePath(); };
  g.save(); g.translate(x, y); g.fillStyle = '#5B4F3D'; g.fillRect(-c / 2, -c / 2, c, c);
  const v = 0.93 + 0.12 * R(40); path(); g.fillStyle = lg(g, -h, -h, h, h, kind === 'crack' ? [[0, `rgb(${205 * v | 0},${190 * v | 0},${160 * v | 0})`], [1, `rgb(${168 * v | 0},${152 * v | 0},${124 * v | 0})`]] : [[0, `rgb(${222 * v | 0},${208 * v | 0},${178 * v | 0})`], [1, `rgb(${188 * v | 0},${172 * v | 0},${142 * v | 0})`]]); g.fill(); g.save(); g.clip();
  for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? `rgba(90,70,44,${0.05 + 0.1 * R(i + 50)})` : `rgba(255,246,224,${0.06 + 0.14 * R(i + 60)})`; g.beginPath(); g.ellipse((R(i + 70) - 0.5) * c, (R(i + 80) - 0.5) * c, c * (0.02 + 0.11 * R(i + 90)), c * (0.012 + 0.04 * R(i + 95)), R(i) * 3, 0, 7); g.fill(); }
  if (kind === 'wet') { const blob = (s) => { g.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.283, q = c * s * (0.40 + 0.05 * Math.sin(a * 3 + seed) + 0.035 * Math.sin(a * 5 + seed * 2)); g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q * 0.86); } g.closePath(); }; blob(1.16); g.fillStyle = 'rgba(80,64,44,.38)'; g.fill(); blob(1); g.fillStyle = lg(g, 0, -h, 0, h, [[0, '#BFE0F4'], [0.5, '#7FAFD0'], [1, '#4E7C9E']]); g.globalAlpha = 0.85; g.fill(); g.globalAlpha = 1; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(1, c * 0.02); g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-c * 0.1, -c * 0.16, c * 0.13, c * 0.028, -0.2, 0, 7); g.fill(); g.beginPath(); g.ellipse(c * 0.1, -c * 0.07, c * 0.07, c * 0.016, -0.2, 0, 7); g.fill(); }
  if (kind === 'salt') for (let i = 0; i < 60; i++) { const a = R(i + 100) * 6.283, q = c * 0.4 * Math.sqrt(R(i + 170)), X = Math.cos(a) * q, Y = Math.sin(a) * q, s = c * (0.012 + 0.022 * R(i + 240)); g.fillStyle = 'rgba(70,56,38,.4)'; g.fillRect(X, Y + s * 0.6, s * 1.5, s); g.save(); g.translate(X, Y); g.rotate(R(i) * 3); g.fillStyle = i % 3 ? '#FFFFFF' : '#E4EDF2'; g.fillRect(-s * 0.7, -s * 0.7, s * 1.5, s * 1.3); g.restore(); }
  if (kind === 'crack') { const P = [[-0.5, -0.12], [-0.3, -0.05], [-0.16, -0.14], [0.02, 0.05], [0.18, 0.0], [0.33, 0.12], [0.5, 0.07]]; for (const [dy, col, w] of [[0.018, 'rgba(255,244,216,.7)', 0.035], [0, '#2C2216', 0.045]]) { g.strokeStyle = col; g.lineJoin = 'round'; g.lineWidth = c * w; g.beginPath(); P.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a * c, (b + dy) * c)); g.stroke(); g.lineWidth = c * w * 0.6; g.beginPath(); g.moveTo(0.02 * c, (0.05 + dy) * c); g.lineTo(-0.06 * c, (0.24 + dy) * c); g.lineTo(0.02 * c, (0.4 + dy) * c); g.stroke(); } }
  g.restore(); path(); g.strokeStyle = 'rgba(255,248,228,.35)'; g.lineWidth = 1; g.stroke(); if (line) { path(0.03); g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } g.restore();
}

/** ── tzevet-10 ── a nazir's head from above, his face to the child's side (down): shoulders in his robe, ears, nose; his long hair in four parts, each gone when the razor has passed: Z = { long, right, left, back } (true = shaved) */
export function headTop(A, x, y, r, Z) {
  const g = A.g; g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, r * 0.35, r * 2.3, r * 1.0, 0, 0, 7); g.fill();
  const rb = g.createLinearGradient(-r * 2.2, 0, r * 2.2, 0); rb.addColorStop(0, '#9C8E70'); rb.addColorStop(0.5, '#E8DEC4'); rb.addColorStop(1, '#8F8164'); g.fillStyle = rb; g.beginPath(); g.ellipse(0, -r * 0.08, r * 2.2, r * 0.86, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(90,74,46,.35)'; g.lineWidth = 2; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * r * 1.0, Math.sin(a) * r * 0.55); g.quadraticCurveTo(Math.cos(a) * r * 1.6, Math.sin(a + 0.1) * r * 0.7, Math.cos(a) * r * 2.12, Math.sin(a) * r * 0.8); g.stroke(); }
  for (const s of [-1, 1]) { g.fillStyle = '#C48C62'; g.beginPath(); g.ellipse(s * r * 0.88, r * 0.04, r * 0.12, r * 0.2, s * 0.25, 0, 7); g.fill(); g.fillStyle = '#A06C48'; g.beginPath(); g.ellipse(s * r * 0.9, r * 0.05, r * 0.05, r * 0.11, s * 0.25, 0, 7); g.fill(); }
  g.fillStyle = '#C98F66'; g.beginPath(); g.moveTo(-r * 0.12, r * 0.94); g.quadraticCurveTo(0, r * 1.3, r * 0.12, r * 0.94); g.fill();
  const sk = g.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r * 1.05); sk.addColorStop(0, '#F3CDA6'); sk.addColorStop(0.6, '#DDA87C'); sk.addColorStop(1, '#B27A50'); g.fillStyle = sk; g.beginPath(); g.ellipse(0, 0, r * 0.86, r * 1.0, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(110,80,56,.25)'; for (let i = 0; i < 260; i++) { const a = rnd(i) * 6.283, q = Math.sqrt(rnd(i + 0.4)) * 0.94; if (Math.sin(a) * q > 0.62) continue; g.fillRect(Math.cos(a) * q * r * 0.84, Math.sin(a) * q * r * 0.96, 1.5, 1.5); }   // (the stubble the razor leaves)
  // the locks: from the crown outward; a lock's side says whose part it is (the child's right = the canvas' right)
  const zone = (a) => { const c = Math.cos(a), s = Math.sin(a); return s > 0.3 ? 'back' : c > 0 ? 'right' : 'left'; };
  for (let L = 0; L < 3; L++) for (let i = 0; i < 74; i++) { const a = i / 74 * 6.283 + L * 0.03 + rnd(i + L) * 0.05, z = zone(a); if (Z[z]) continue; const len = (Z.long ? 0.98 : 1.5 + 0.5 * rnd(i + 9)) - L * 0.2, q0 = 0.05 + L * 0.02, c = Math.cos(a), s = Math.sin(a), w = 0.22 * Math.sin(i * 1.7) , cr = -0.16; const B = ['#2E1C10', '#4A2F1A', '#3A2414', '#5E3E22'][(i + L) % 4]; g.strokeStyle = B; g.lineWidth = r * (0.085 - 0.012 * L); g.lineCap = 'round'; g.beginPath(); g.moveTo(c * r * q0, r * cr + s * r * q0); g.bezierCurveTo(c * r * 0.5, r * cr + s * r * 0.5, (c + w * -s) * r * len * 0.75, (s + w * c) * r * len * 0.82, (c + w * 0.4 * s) * r * len * 0.94, (s - w * 0.4 * c) * r * len * 1.04); g.stroke(); if (L === 2) { g.strokeStyle = 'rgba(190,140,90,.35)'; g.lineWidth = 1.2; g.stroke(); } }
  g.restore();
}
/** a lock of cut hair tied by itself */
export function hairLock(A, x, y, s) { const g = A.g; g.save(); g.translate(x, y); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const o = (i / 25 - 0.5), w = 4 * Math.sin(i * 1.3); g.strokeStyle = ['#2E1C10', '#4A2F1A', '#6A4626'][i % 3]; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(o * s * 0.35, -s * 0.5); g.bezierCurveTo(o * s * 0.2, -s * 0.2, o * s * 0.9 + w, s * 0.1, o * s * 0.8 + w * 1.5, s * (0.5 + 0.1 * rnd(i))); g.stroke(); } g.fillStyle = '#C9B48A'; g.fillRect(-s * 0.13, -s * 0.34, s * 0.26, s * 0.09); g.restore(); }
/** the great pot on its stones, the fire under it (flare 0…1: the hair has caught) */
export function cauldronPic(A, x, y, s, flare, t) { const g = A.g; g.save(); g.translate(x, y); const fl = (dx, h, c) => { const w = h * 0.28; g.fillStyle = c; g.beginPath(); g.moveTo(dx - w, s * 0.62); g.bezierCurveTo(dx - w * 1.3, s * 0.62 - h * 0.5, dx - w * 0.2 + 3 * Math.sin(t * 7 + dx), s * 0.62 - h * 0.6, dx + 4 * Math.sin(t * 5 + dx), s * 0.62 - h); g.bezierCurveTo(dx + w * 0.4, s * 0.62 - h * 0.6, dx + w * 1.3, s * 0.62 - h * 0.4, dx + w, s * 0.62); g.fill(); };
  g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(0, s * 0.68, s * 1.0, s * 0.16, 0, 0, 7); g.fill(); for (let i = -3; i <= 3; i++) fl(i * s * 0.2, s * (0.45 + 0.12 * Math.sin(t * 6 + i * 2) + 0.7 * flare), i % 2 ? '#F2701C' : '#FF9A2E'); for (let i = -2; i <= 2; i++) fl(i * s * 0.22, s * (0.26 + 0.06 * Math.sin(t * 8 + i)), '#FFE08A');
  const b = g.createLinearGradient(-s * 0.8, 0, s * 0.8, 0); b.addColorStop(0, '#5A3416'); b.addColorStop(0.3, '#D9965A'); b.addColorStop(0.55, '#A8683A'); b.addColorStop(1, '#3E2410'); g.fillStyle = b; g.beginPath(); g.moveTo(-s * 0.66, -s * 0.5); g.bezierCurveTo(-s * 1.0, -s * 0.1, -s * 0.8, s * 0.36, 0, s * 0.38); g.bezierCurveTo(s * 0.8, s * 0.36, s * 1.0, -s * 0.1, s * 0.66, -s * 0.5); g.closePath(); g.fill();
  g.fillStyle = '#E0A468'; g.beginPath(); g.ellipse(0, -s * 0.5, s * 0.72, s * 0.17, 0, 0, 7); g.fill(); g.fillStyle = '#6E3F22'; g.beginPath(); g.ellipse(0, -s * 0.49, s * 0.62, s * 0.125, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(236,196,140,.6)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(-s * 0.4 + i * s * 0.16, -s * 0.49 + 3 * Math.sin(i * 2), 2 + 1.6 * Math.abs(Math.sin(t * 3 + i)), 0, 7); g.fill(); }
  g.strokeStyle = '#4A2E18'; g.lineWidth = s * 0.07; for (const e of [-1, 1]) { g.beginPath(); g.arc(e * s * 0.86, -s * 0.16, s * 0.13, 0, 7); g.stroke(); } for (const e of [-0.55, 0.05, 0.58]) { g.fillStyle = '#B7A98C'; g.beginPath(); g.ellipse(e * s, s * 0.52, s * 0.17, s * 0.15, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(40,28,14,.35)'; g.beginPath(); g.ellipse(e * s + 3, s * 0.57, s * 0.14, s * 0.1, 0, 0, 7); g.fill(); } g.restore(); }

/* ── bamai-2 ── a live coal seen from above: a broken lump, black at its edges, glowing in its cracks, ash on its shoulder */
export function coalPic(g, x, y, r, seed, t = 0) {
  const R = (i) => { const v = Math.sin((i + seed * 13) * 91.7) * 43758.5; return v - Math.floor(v); }, n = 9, P = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + R(i) * 0.4, q = r * (0.78 + 0.34 * R(i + 20)); P.push([x + Math.cos(a) * q * 1.08, y + Math.sin(a) * q * 0.9]); }
  const path = (k, dx = 0, dy = 0) => { g.beginPath(); P.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + (a - x) * k + dx, y + (b - y) * k + dy)); g.closePath(); }, w = 0.75 + 0.25 * Math.sin(t * 3 + seed);
  g.save(); g.globalCompositeOperation = 'lighter'; { const h = g.createRadialGradient(x, y, r * 0.3, x, y, r * 1.8); h.addColorStop(0, `rgba(255,110,20,${0.4 * w})`); h.addColorStop(1, 'rgba(255,80,10,0)'); g.fillStyle = h; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); } g.restore();
  g.save(); path(1, r * 0.08, r * 0.14); g.fillStyle = 'rgba(10,5,2,.5)'; g.fill(); path(1); { const f = g.createRadialGradient(x - r * 0.1, y + r * 0.1, r * 0.1, x, y, r * 1.1); f.addColorStop(0, `rgb(255,${130 + 50 * w | 0},50)`); f.addColorStop(0.45, '#D8420E'); f.addColorStop(0.8, '#5A1A0C'); f.addColorStop(1, '#1E1210'); g.fillStyle = f; } g.fill(); g.clip();
  g.lineWidth = r * 0.07; g.strokeStyle = `rgba(255,214,120,${0.55 + 0.4 * w})`; for (let i = 0; i < 3; i++) { const [a, b] = P[(i * 3 + 1) % n]; g.beginPath(); g.moveTo(x + (R(i) - 0.5) * r * 0.4, y + (R(i + 5) - 0.5) * r * 0.4); g.lineTo(x + (a - x) * 0.5 + (R(i + 7) - 0.5) * r * 0.4, y + (b - y) * 0.5); g.lineTo(a, b); g.stroke(); }
  g.fillStyle = 'rgba(214,206,196,.55)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(x - r * 0.35 + R(i + 40) * r * 0.7, y - r * 0.62 + R(i + 50) * r * 0.36, r * 0.13, r * 0.07, R(i) * 3, 0, 7); g.fill(); } g.restore();
}

/* ── bamai-2 ── the mizrak (a wide silver bowl on a pointed foot: Pesachim 5:5, "they had no bases, lest they be set down and the blood
 * congeal") held under the stream: (x, y) the middle of its rim, the stream from (sx, y0); fill 0…1 */
export function mizrakPic(g, x, y, sx, y0, fill, t = 0) {
  const w = 58, h = 62; g.save(); g.lineJoin = g.lineCap = 'round';
  const inB = Math.abs(sx - x) < w * 0.9, ye = inB ? y + 6 + (1 - fill) * 18 : y + 84, wob = (k) => Math.sin(t * 9 + k * 5) * 1.6;
  { const G = g.createLinearGradient(x - w, 0, x + w, 0); G.addColorStop(0, '#7E8690'); G.addColorStop(0.25, '#F4F7FA'); G.addColorStop(0.5, '#B9C1CA'); G.addColorStop(0.8, '#E3E8ED'); G.addColorStop(1, '#6C747E');
    g.beginPath(); g.ellipse(x, y, w, 15, 0, 0, 7); g.fillStyle = '#5E666F'; g.fill();
    if (fill > 0.02) { const k = 0.55 + 0.4 * fill; g.save(); g.beginPath(); g.ellipse(x, y, w - 3, 13, 0, 0, 7); g.clip(); g.beginPath(); g.ellipse(x, y + 9 * (1 - fill), w * k, 12 * k, 0, 0, 7); g.fillStyle = '#7A1218'; g.fill(); g.beginPath(); g.ellipse(x - 14, y + 7 * (1 - fill) - 3, 16 * k, 3, -0.1, 0, 7); g.fillStyle = 'rgba(255,170,160,.35)'; g.fill(); g.restore(); }
    // the stream: it bends, thins as it falls and breaks into drops
    g.strokeStyle = '#9C1A20'; for (let i = 0; i < 9; i++) { const a = i / 9, b = (i + 1.05) / 9; g.lineWidth = 7.5 - 4 * a + Math.sin(t * 14 + i * 2) * 0.7; g.beginPath(); g.moveTo(sx + wob(a) * a * 2, y0 + (ye - y0) * a); g.lineTo(sx + wob(b) * b * 2, y0 + (ye - y0) * b); g.stroke(); }
    g.strokeStyle = 'rgba(255,150,140,.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(sx - 1.5, y0); g.quadraticCurveTo(sx - 2.5 + wob(0.4), (y0 + ye) / 2, sx - 1 + wob(1) * 1.5, ye - 12); g.stroke();
    g.fillStyle = '#9C1A20'; for (let i = 0; i < 4; i++) { const k = (t * 1.8 + i * 0.25) % 1; g.beginPath(); g.arc(sx + (i - 1.5) * 9 * k * (inB ? 1 : 2), ye - 16 * k + 22 * k * k, 2.6 * (1 - k * 0.6), 0, 7); g.fill(); }
    // the bowl in front of the stream
    g.beginPath(); g.moveTo(x - w, y); g.bezierCurveTo(x - w * 0.95, y + h * 0.62, x - w * 0.42, y + h * 0.86, x - 7, y + h); g.quadraticCurveTo(x, y + h + 9, x + 7, y + h); g.bezierCurveTo(x + w * 0.42, y + h * 0.86, x + w * 0.95, y + h * 0.62, x + w, y); g.bezierCurveTo(x + w * 0.7, y + 20, x - w * 0.7, y + 20, x - w, y); g.closePath(); g.fillStyle = G; g.fill();
    g.strokeStyle = 'rgba(70,78,88,.7)'; g.lineWidth = 1.4; g.stroke(); for (const k of [0.3, 0.36]) { g.beginPath(); g.moveTo(x - w * (1 - k * 0.26), y + h * k); g.quadraticCurveTo(x, y + h * k + 20, x + w * (1 - k * 0.26), y + h * k); g.stroke(); }
    g.strokeStyle = '#F2F5F8'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, w, 15, 0, 0, Math.PI); g.stroke(); }
  g.restore();
}

/* ── bamai-2 ── the curtain's cloth close to the eye: thick wool of the four kinds (Shekalim 8:5), over one, under one, and in its middle a
 * real tear: its lips curl, the broken threads hang from them. open 0…1 = how wide the tear stands */
let CLOTH = null; const C4 = ['#33519E', '#77307F', '#A92B31', '#E6DCC6'];
function clothPic() {
  if (CLOTH) return CLOTH; const c = document.createElement('canvas'); c.width = 720; c.height = 440; const g = c.getContext('2d'), q = 10; g.fillStyle = '#2A1838'; g.fillRect(0, 0, 720, 440);
  for (let j = 0; j < 44; j++) for (let i = 0; i < 72; i++) { const up = (i + j) % 2, col = up ? C4[(j >> 1) % 4] : C4[(i >> 2) % 3], x = i * q, y = j * q; g.save(); g.translate(x + q / 2, y + q / 2); if (!up) g.rotate(Math.PI / 2); g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, q * 0.68, q * 0.44, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; for (const k of [-3, 0, 3]) { g.beginPath(); g.moveTo(k - 1.5, 3.4); g.lineTo(k + 1.5, -3.4); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.ellipse(0, -2, q * 0.5, 1.3, 0, 0, 7); g.fill(); g.restore(); }
  return (CLOTH = c);
}
export function clothPatch(g, x0, y0, w, h, open = 1, t = 0) {
  const cx = x0 + w / 2, cy = y0 + h / 2, R = (i) => { const v = Math.sin(i * 91.7 + 4.1) * 43758.5; return v - Math.floor(v); };
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 22; g.shadowOffsetY = 8; g.beginPath(); g.roundRect(x0, y0, w, h, 14); g.fillStyle = '#2A1838'; g.fill(); g.restore();
  g.save(); g.beginPath(); g.roundRect(x0, y0, w, h, 14); g.clip(); g.drawImage(clothPic(), 0, 0, 720, 440, x0, y0, Math.max(w, h * 720 / 440), Math.max(h, w * 440 / 720));
  for (let i = 0; i < 4; i++) { const x = x0 + w * (0.1 + i * 0.27), G = g.createLinearGradient(x - w * 0.09, 0, x + w * 0.12, 0); G.addColorStop(0, 'rgba(0,0,0,0)'); G.addColorStop(0.45, 'rgba(0,0,0,.34)'); G.addColorStop(0.6, 'rgba(255,240,220,.12)'); G.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = G; g.fillRect(x - w * 0.09, y0, w * 0.21, h); }
  if (open > 0.01) {
    const H = Math.min(h * 0.4, 74), W = 15 + 24 * open, L = [], n = 16; for (const s of [-1, 1]) for (let i = 0; i <= n; i++) { const u = (s < 0 ? i : n - i) / n, k = Math.sin(u * Math.PI); L.push([cx + s * (W * k + (R(i + s * 20) - 0.5) * 7 * k), cy - H + 2 * H * u, s]); }
    g.beginPath(); L.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 9; g.fillStyle = '#120A18'; g.fill(); g.restore();
    g.lineCap = 'round'; L.forEach(([x, y, s], i) => { if (i % 17 === 0 || i % 17 === 16) return; const l = 9 + 13 * R(i), b = Math.sin(t * 1.6 + i) * 1.5; g.lineWidth = 3.6; g.strokeStyle = '#160C1C'; g.beginPath(); g.moveTo(x + s * 7, y); g.quadraticCurveTo(x - s * l * 0.5, y + 1, x - s * l + b, y + 5 + 7 * R(i + 9)); g.stroke(); g.lineWidth = 2.3; g.strokeStyle = C4[i % 4]; g.beginPath(); g.moveTo(x + s * 7, y); g.quadraticCurveTo(x - s * l * 0.5, y + 1, x - s * l + b, y + 5 + 7 * R(i + 9)); g.stroke(); });
  }
  g.restore();
}
/** a twisted woollen thread through points, w thick; its end frayed */
export function woolThread(g, pts, w, cols = C4, fray = true) {
  g.save(); g.lineCap = g.lineJoin = 'round'; const P = (dx, dy) => { g.beginPath(); g.moveTo(pts[0][0] + dx, pts[0][1] + dy); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0] + dx, pts[i][1] + dy, (pts[i][0] + pts[i + 1][0]) / 2 + dx, (pts[i][1] + pts[i + 1][1]) / 2 + dy); const e = pts[pts.length - 1]; g.lineTo(e[0] + dx, e[1] + dy); };
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = w + 2.5; P(2, 3); g.stroke(); g.lineWidth = w; cols.forEach((c, i) => { g.strokeStyle = c; g.setLineDash([w * 0.9, w * 0.9 * (cols.length - 1)]); g.lineDashOffset = -i * w * 0.9; g.lineCap = 'butt'; P(0, 0); g.stroke(); }); g.setLineDash([]);
  if (fray) { const e = pts[pts.length - 1]; g.lineWidth = 1.2; cols.forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.moveTo(e[0], e[1]); g.quadraticCurveTo(e[0] + (i - 1.5) * 2, e[1] + 6, e[0] + (i - 1.5) * 4, e[1] + 10); g.stroke(); }); }
  g.restore();
}
