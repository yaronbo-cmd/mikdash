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
