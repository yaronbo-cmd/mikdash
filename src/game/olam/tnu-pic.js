/* ── tzevet-7 ── the things of the hand, drawn as they are: a woven basket, a willow branch, a round stone-and-wood table, a beam with its
 * tenons, two cupped palms. (The stations drew them as plain rounded rectangles and discs.) All pictures, in the act's own 2D layer, at the
 * very places the station already uses, so no touch changes. */
const lg = (g, x0, y0, x1, y1, L) => { const q = g.createLinearGradient(x0, y0, x1, y1); L.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
const rnd = (s) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/** a basket, its wall from the rim (cy - h/2) to the foot (cy + h/2); body = the inside drawn first, front() later over the fruits */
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
export function coals(A, n, at, col, m = n) {
  const g = A.g; g.save();
  for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) {
    const a = at(x, y), b = at(x + 1, y), c = at(x + 1, y + 1), d = at(x, y + 1), k = col(x, y); if (!k) continue;
    const P = (u, v) => ({ x: a.x * (1 - u) * (1 - v) + b.x * u * (1 - v) + c.x * u * v + d.x * (1 - u) * v, y: a.y * (1 - u) * (1 - v) + b.y * u * (1 - v) + c.y * u * v + d.y * (1 - u) * v }), R = Math.hypot(b.x - a.x, b.y - a.y);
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
DRAW['🥩'] = DRAW['⬜']; DRAW['🍖'] = DRAW['⬜']; DRAW['🍞'] = DRAW['🫓'];
const HANDS = { '✋': [1], '🤚': [-1], '🫴': [1], '🤲': [-1, 1], '✋✋': [-1, 1] };
export function thing(A, ch, x, y, px) {
  if (!A.g || px < 20) return false; const c = ch.replace(/\ufe0f/g, ''), H = HANDS[c];
  if (H) { const r = px * 0.34; H.forEach((d) => palm(A, x + (H.length > 1 ? d * r * 1.12 : 0), y, r, d)); return true; }
  const F = DRAW[c]; if (!F) return false; const g = A.g, s = px * 0.62;
  g.save(); if (c !== '🔥' && c !== '💧' && c !== '💨' && px >= 28) SHADE(g, x, y + px * 0.62, px * 0.5); g.translate(x, y); F(g, s); g.restore(); return true;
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
