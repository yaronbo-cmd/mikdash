/* ── tzevet-10 (24.12.2026) ── olam/tnu-omer.js — the Omer's tools drawn as they are (they were a brown pill, a grey disc and flat bars):
 * the tube full of holes over a log fire, the two millstones with their handle and the flour that falls out, the hair sieves in their hoops. */
const rnd = (i) => { const v = Math.sin(i * 78.23 + 3.1) * 43758.5453; return v - Math.floor(v); };
const tongue = (g, x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - h); g.bezierCurveTo(x + w * 0.2, y - h * 0.6, x + w, y - h * 0.45, x + w * 0.7, y); g.quadraticCurveTo(x, y + w * 0.35, x - w * 0.7, y); g.bezierCurveTo(x - w, y - h * 0.4, x - w * 0.1, y - h * 0.55, x, y - h); g.fill(); };
const wood = (g, y0, y1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, '#6B4526'); q.addColorStop(0.35, '#A87646'); q.addColorStop(1, '#4A2C14'); return q; };
/** the tube on its two forked posts: rot turns the holes and the grains in it, c 0 pale … 1 burnt */
export function roast(g, x, y, rot, c, t) {
  const L = 170, R = 34, fy = y + 118; g.save(); g.lineCap = 'round';
  const hot = g.createRadialGradient(x, fy, 10, x, fy, 230); hot.addColorStop(0, 'rgba(255,150,50,.42)'); hot.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = hot; g.fillRect(x - 240, fy - 230, 480, 300);
  for (let i = 0; i < 5; i++) { const lx = x - 110 + i * 55, a = (i % 2 ? 1 : -1) * 0.16; g.save(); g.translate(lx, fy + 16 + (i % 2) * 8); g.rotate(a); g.fillStyle = wood(g, -9, 9); g.beginPath(); g.roundRect(-62, -9, 124, 18, 8); g.fill(); g.fillStyle = '#C79A66'; g.beginPath(); g.ellipse(62, 0, 4, 9, 0, 0, 7); g.fill(); g.restore(); }
  for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? `rgba(255,${90 + 60 * Math.sin(t * 3 + i)},20,.9)` : '#2A1610'; g.beginPath(); g.ellipse(x - 130 + rnd(i) * 260, fy + 12 + rnd(i + 40) * 18, 7, 5, rnd(i) * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 9; i++) { const h = 46 + 16 * Math.sin(t * (6 + rnd(i) * 4) + i * 1.9), fx = x - 120 + i * 30 + 3 * Math.sin(t * 5 + i); tongue(g, fx, fy + 12, 17, h, 'rgba(226,78,20,.8)'); tongue(g, fx, fy + 12, 11, h * 0.68, 'rgba(255,160,46,.9)'); tongue(g, fx, fy + 12, 5, h * 0.4, '#FFE9A6'); }
  for (const s of [-1, 1]) { const px = x + s * (L + 28); g.strokeStyle = wood(g, y, fy); g.lineWidth = 13; g.beginPath(); g.moveTo(px, y + 14); g.lineTo(px + s * 6, fy + 30); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(px - 13, y - 14); g.lineTo(px, y + 14); g.lineTo(px + 13, y - 14); g.stroke(); }
  g.strokeStyle = '#3E3A36'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - L - 44, y); g.lineTo(x + L + 44, y); g.lineTo(x + L + 44, y + 30 * Math.cos(rot)); g.stroke();
  const m = g.createLinearGradient(0, y - R, 0, y + R); m.addColorStop(0, '#7A4A22'); m.addColorStop(0.3, '#D8935A'); m.addColorStop(0.62, '#9C5D30'); m.addColorStop(1, '#C4541C'); g.fillStyle = m; g.beginPath(); g.moveTo(x - L, y - R); g.lineTo(x + L, y - R); g.ellipse(x + L, y, 11, R, 0, -Math.PI / 2, Math.PI / 2); g.lineTo(x - L, y + R); g.ellipse(x - L, y, 11, R, 0, Math.PI / 2, Math.PI * 1.5); g.fill();
  const q = `rgb(${Math.round(240 - 80 * c)},${Math.round(214 - 134 * c)},${Math.max(12, Math.round(140 - 122 * c))})`;   // (the barley's colour, the measure)
  for (let row = 0; row < 8; row++) { const a = (rot + row * Math.PI / 4) % (Math.PI * 2), s = Math.cos(a); if (s < 0.12) continue; const hy = y + Math.sin(a) * R * 0.94; for (let i = 0; i < 12; i++) { const hx = x - L + 18 + i * 28.5 + (row % 2) * 14; if (hx > x + L - 8) continue; g.fillStyle = '#2B160A'; g.beginPath(); g.ellipse(hx, hy, 9, 9 * s, 0, 0, 7); g.fill(); if (rnd(i * 7 + row) < 0.82) { g.fillStyle = q; g.beginPath(); g.ellipse(hx + 2 * Math.sin(rot * 2 + i), hy, 6.6, 4.6 * s, 0.5 * Math.sin(rot + i), 0, 7); g.fill(); g.strokeStyle = 'rgba(70,36,10,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx - 5, hy); g.lineTo(hx + 6, hy); g.stroke(); } } }
  g.fillStyle = 'rgba(255,236,200,.22)'; g.fillRect(x - L, y - R * 0.72, L * 2, 5); g.restore();
}
/** the mill from above: the lower stone, the upper one turning (a), its eye with the grain, its handle, the flour round it (n 0 … 1) */
export function mill(g, x, y, R, a, n) {
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 24; g.shadowOffsetY = 12;
  const stone = (r, c0, c1, sd) => { const q = g.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r * 1.05); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); for (let i = 0; i <= 72; i++) { const t = i / 72 * 6.2832, k = r * (1 + 0.012 * Math.sin(t * 5 + sd) + 0.005 * Math.sin(t * 9)); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(t + (sd ? a : 0)) * k, y + Math.sin(t + (sd ? a : 0)) * k); } g.fill(); };
  stone(R * 1.4, '#8D8577', '#565046', 0); g.shadowColor = 'transparent';
  for (let i = 0; i < 260 * Math.min(1, n + 0.08); i++) { const t = rnd(i) * 6.2832, r = R * (1.04 + 0.27 * rnd(i + 500)); g.fillStyle = i % 4 ? '#F3E4BE' : '#D9BC82'; g.beginPath(); g.ellipse(x + Math.cos(t) * r, y + Math.sin(t) * r, 5 + 3 * rnd(i + 9), 4, t, 0, 7); g.fill(); }
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 10; g.shadowOffsetY = 5; stone(R, '#ABA294', '#6F685C', 1); g.shadowColor = 'transparent';
  g.translate(x, y); g.rotate(a);
  for (let i = 0; i < 70; i++) { const t = i * 2.4, r = R * 0.94 * Math.sqrt(rnd(i + 90)); g.fillStyle = i % 2 ? 'rgba(255,248,230,.12)' : 'rgba(20,14,8,.24)'; g.beginPath(); g.ellipse(Math.cos(t) * r, Math.sin(t) * r, 2 + i % 4, 1.6 + i % 2, t, 0, 7); g.fill(); }
  g.fillStyle = '#2A241C'; g.beginPath(); g.arc(0, 0, R * 0.22, 0, 7); g.fill(); for (let i = 0; i < 26; i++) { const t = i * 2.4, r = R * 0.18 * Math.sqrt(i / 26); g.fillStyle = i % 2 ? '#D9A44A' : '#C48A34'; g.beginPath(); g.ellipse(Math.cos(t) * r, Math.sin(t) * r, 5, 2.8, t, 0, 7); g.fill(); }
  const hx = R * 0.74; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 8; g.shadowOffsetY = 8; g.fillStyle = '#5E3A1C'; g.beginPath(); g.arc(hx, 0, 17, 0, 7); g.fill(); g.shadowColor = 'transparent'; const w = g.createRadialGradient(hx - 5, -5, 1, hx, 0, 15); w.addColorStop(0, '#D6A56C'); w.addColorStop(1, '#7E522A'); g.fillStyle = w; g.beginPath(); g.arc(hx, 0, 14, 0, 7); g.fill(); g.restore();
}
/** one hair sieve from its side, a little from above; k = 0 the coarsest … 12 the finest, on = in use now */
export function sieve(g, x, y, k, on, flour) {
  const W = 134, H = 21; g.save(); g.globalAlpha = on ? 1 : 0.55; const rim = g.createLinearGradient(x - W, 0, x + W, 0); rim.addColorStop(0, '#5C3A1C'); rim.addColorStop(0.35, '#C8955A'); rim.addColorStop(0.7, '#9A683A'); rim.addColorStop(1, '#4A2C14');
  g.fillStyle = '#6E4724'; g.beginPath(); g.ellipse(x, y - 9, W, H, 0, 0, 7); g.fill();
  g.save(); g.beginPath(); g.ellipse(x, y - 5, W - 7, H - 4, 0, 0, 7); g.clip(); g.fillStyle = '#E9DDBF'; g.fillRect(x - W, y - H * 2, W * 2, H * 4); g.strokeStyle = 'rgba(66,44,22,.75)'; g.lineWidth = 1.1; const d = 15 - k * 0.85; for (let u = -W; u < W * 1; u += d) { g.beginPath(); g.moveTo(x + u, y - H * 1.6); g.lineTo(x + u * 1.04, y + H * 1.6); g.stroke(); } for (let v = -H; v < H; v += Math.max(1.6, d * 0.3)) { g.beginPath(); g.moveTo(x - W, y - 5 + v); g.lineTo(x + W, y - 5 + v); g.stroke(); }
  if (flour) { g.fillStyle = flour; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(x, y - 4, W * 0.62, H * 0.5, 0, 0, 7); g.fill(); } g.restore();
  g.fillStyle = rim; g.beginPath(); g.ellipse(x, y - 9, W, H, 0, Math.PI, 0, true); g.lineTo(x + W, y + 5); g.ellipse(x, y + 5, W, H, 0, 0, Math.PI); g.closePath(); g.fill(); g.strokeStyle = on ? '#FFD98A' : 'rgba(40,22,8,.6)'; g.lineWidth = on ? 2.4 : 1.2; g.beginPath(); g.ellipse(x, y - 9, W, H, 0, 0, 7); g.stroke();
  g.fillStyle = '#3A2210'; for (const s of [-0.5, 0.45]) for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + W * s + i * 5, y - 2 + H * Math.sqrt(1 - s * s) + i % 2 * 4, 1.5, 0, 7); g.fill(); } g.restore();
}

/** one ear of barley on its bent neck: rows of grains in a braid, long awns standing over them (they were yellow arrow heads); its foot at y = 1.95 */
export function earGeo(T) {
  const P = [], I = [], C = 7, R = 9; const v = (x, y, z) => P.push(x, y, z) / 3 - 1, bend = (y) => 0.16 * Math.pow(y / 0.85, 2);
  for (let j = 0; j <= R; j++) { const u = j / R, y = u * 0.85, r0 = 0.085 * Math.pow(Math.sin(Math.PI * (0.1 + 0.86 * u)), 0.6); for (let k = 0; k < C; k++) { const a = k / C * 6.2832 + j * 0.45, r = r0 * (0.72 + 0.42 * ((j + k) % 2)); v(Math.cos(a) * r + bend(y), 1.95 + y, Math.sin(a) * r * 0.8); } }
  for (let j = 0; j < R; j++) for (let k = 0; k < C; k++) { const a = j * C + k, b = j * C + (k + 1) % C; I.push(a, a + C, b, b, a + C, b + C); }
  for (let k = 0; k < 9; k++) { const a = k * 2.4, y = 0.2 + 0.075 * k, x = bend(y), c = Math.cos(a), q = Math.sin(a), h = 0.62 + 0.1 * (k % 3), i = v(x + c * 0.05 - q * 0.011, 1.95 + y, q * 0.05 + c * 0.011), j = v(x + c * 0.05 + q * 0.011, 1.95 + y, q * 0.05 - c * 0.011), t = v(x + c * 0.2 + 0.1, 1.95 + y + h, q * 0.2); I.push(i, j, t, j, i, t); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
