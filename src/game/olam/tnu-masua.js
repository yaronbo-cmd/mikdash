/* ── tzevet-10 (24.12.2026) ── olam/tnu-masua.js — the beacon night (Rosh HaShanah 2:2–4), drawn as it was: a long cedar pole with reeds,
 * oil-wood and tow tied round its head, on a bare rocky top; the hills behind it in the dark (they were a stick with a ball and a brown pill). */
const rnd = (i) => { const v = Math.sin(i * 53.7 + 11.9) * 43758.5453; return v - Math.floor(v); };
export function sky(g, W, H, t) {
  const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#070B22'); q.addColorStop(0.45, '#1B2450'); q.addColorStop(0.68, '#4A3F66'); q.addColorStop(1, '#141322'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 130; i++) { const a = 0.35 + 0.5 * rnd(i + 300) + 0.15 * Math.sin(t * (1 + rnd(i)) + i); g.fillStyle = `rgba(240,240,255,${a})`; const r = 0.6 + 1.1 * rnd(i + 77) ** 3; g.beginPath(); g.arc(rnd(i) * W, rnd(i + 200) * H * 0.5, r, 0, 7); g.fill(); }
}
/** a hill of the desert's edge: a broken ridge, its folds, olive dots; (x, y) its top */
export function ridge(g, x, y, w, h, col, rim, H, sd = 1) {
  const top = (u) => y + h * (1 - Math.exp(-Math.pow(u * 1.9, 2))) * 1.25 + 3.2 * Math.sin(u * 17 + sd) + 1.8 * Math.sin(u * 41 + sd * 2);
  g.fillStyle = col; g.beginPath(); g.moveTo(x - w * 1.3, H); for (let i = 0; i <= 80; i++) { const u = -1.3 + i / 80 * 2.6; g.lineTo(x + u * w, top(u)); } g.lineTo(x + w * 1.3, H); g.closePath(); g.fill();
  if (rim) { g.strokeStyle = rim; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i <= 80; i++) { const u = -1 + i / 40; g[i ? 'lineTo' : 'moveTo'](x + u * w, top(u)); } g.stroke(); }
  g.save(); g.clip(); g.restore(); g.fillStyle = 'rgba(8,12,18,.45)'; for (let i = 0; i < 26; i++) { const u = (rnd(i + sd * 9) - 0.5) * 1.5, yy = top(u) + 6 + rnd(i + 50) * h * 0.5; g.beginPath(); g.ellipse(x + u * w, yy, 4 + 3 * rnd(i), 2.6, 0, 0, 7); g.fill(); }
}
/** the bare top he stands on; (x0 … x1, y) its flat, down to H */
export function summit(g, x0, x1, y, H, glow, gx) {
  const w = x1 - x0, q = g.createLinearGradient(0, y, 0, H); q.addColorStop(0, '#5A4A3C'); q.addColorStop(0.3, '#33291F'); q.addColorStop(1, '#130F0C'); g.fillStyle = q; g.beginPath(); g.moveTo(x0 - w * 0.55, H);
  g.bezierCurveTo(x0 - w * 0.25, y + 90, x0 - w * 0.1, y + 26, x0, y + 8); for (let i = 0; i <= 40; i++) g.lineTo(x0 + w * i / 40, y + 5 + 3 * Math.sin(i * 1.3) + 2 * Math.sin(i * 3.1)); g.bezierCurveTo(x1 + w * 0.1, y + 26, x1 + w * 0.25, y + 90, x1 + w * 0.55, H); g.closePath(); g.fill(); g.save(); g.clip();
  if (glow > 0.02) { const l = g.createRadialGradient(gx, y, 5, gx, y, 260); l.addColorStop(0, `rgba(255,170,80,${0.5 * Math.min(1, glow)})`); l.addColorStop(1, 'rgba(255,140,50,0)'); g.fillStyle = l; g.fillRect(gx - 270, y - 20, 540, 300); }
  for (let i = 0; i < 46; i++) { const x = x0 - w * 0.2 + rnd(i) * w * 1.4, yy = y + 14 + rnd(i + 70) * 110, r = 4 + 9 * rnd(i + 31); g.fillStyle = 'rgba(12,8,5,.5)'; g.beginPath(); g.ellipse(x + 2, yy + 3, r, r * 0.45, 0, 0, 7); g.fill(); g.fillStyle = i % 3 ? '#6E5D4B' : '#83715C'; g.beginPath(); g.ellipse(x, yy, r, r * 0.5, rnd(i) - 0.5, 0, 7); g.fill(); g.fillStyle = 'rgba(255,220,170,.14)'; g.beginPath(); g.ellipse(x - r * 0.2, yy - r * 0.16, r * 0.6, r * 0.2, 0, 0, 7); g.fill(); } g.restore();
}
/** a flat stone to stand on */
export function stand(g, x, y, on) { g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x + 2, y + 8, 34, 9, 0, 0, 7); g.fill(); const q = g.createLinearGradient(0, y - 6, 0, y + 12); q.addColorStop(0, on ? '#D8BE8E' : '#8D7C66'); q.addColorStop(1, on ? '#8A6A3C' : '#4C4032'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y + 3, 32, 8.5, 0, 0, 7); g.fill(); if (on) { g.strokeStyle = '#FFE09A'; g.lineWidth = 2; g.stroke(); } }
const LAY = { erez: 0, kanim: 1, pishtan: 2, mshicha: 3 };
/** the pole from (x0, y0) its foot to (x1, y1) its head, w thick, with what is tied on it so far */
export function pole(g, x0, y0, x1, y1, w, wraps) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = wraps.reduce((m, k) => Math.max(m, LAY[k] + 1), 0); g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.lineCap = 'round';
  const hl = Math.min(L * 0.36, w * 11);
  if (n > 0) { const q = g.createLinearGradient(0, -w / 2, 0, w / 2); q.addColorStop(0, '#C48F5C'); q.addColorStop(0.5, '#96643A'); q.addColorStop(1, '#4E2F18'); g.fillStyle = q; g.beginPath(); g.moveTo(0, -w * 0.58); g.lineTo(L, -w * 0.42); g.lineTo(L, w * 0.42); g.lineTo(0, w * 0.58); g.closePath(); g.fill(); g.strokeStyle = 'rgba(60,34,14,.5)'; g.lineWidth = Math.max(0.8, w * 0.06); for (let i = 0; i < 5; i++) { const y = (-0.35 + i * 0.17) * w; g.beginPath(); g.moveTo(rnd(i) * L * 0.2, y); g.quadraticCurveTo(L * 0.5, y + w * 0.1 * (rnd(i + 5) - 0.5), L * (0.8 + 0.2 * rnd(i + 9)), y * 0.7); g.stroke(); } }
  if (n > 1) for (let i = 0; i < 22; i++) { const y = (i / 21 * 2 - 1) * w * 0.95, a = rnd(i) * hl * 0.12; g.strokeStyle = ['#C8B46A', '#8E9A4A', '#A9803E', '#6E7A38'][i % 4]; g.lineWidth = w * 0.2; g.beginPath(); g.moveTo(L - hl + a, y * 0.55); g.quadraticCurveTo(L - hl * 0.5, y * 1.1, L + hl * 0.12 * rnd(i + 40), y * 1.05); g.stroke(); }
  if (n > 2) for (let i = 0; i < 60; i++) { const x = L - hl * (0.12 + 0.72 * rnd(i)), y = (rnd(i + 90) * 2 - 1) * w; g.strokeStyle = i % 2 ? '#EFE4C4' : '#CDBE94'; g.lineWidth = w * 0.1; g.beginPath(); g.arc(x, y, w * (0.2 + 0.25 * rnd(i + 8)), i, i + 3.4); g.stroke(); }
  if (n > 3) for (let i = 0; i < 7; i++) { const x = L - hl * (0.92 - i * 0.12); g.strokeStyle = '#5C3A18'; g.lineWidth = w * 0.3; g.beginPath(); g.moveTo(x, -w * 1.12); g.quadraticCurveTo(x + w * 0.5, 0, x + w * 0.15, w * 1.12); g.stroke(); g.strokeStyle = '#D9B374'; g.lineWidth = w * 0.18; g.stroke(); }
  g.restore();
}
/** its great flame, k 0 … 1.3, leaning with the wave v (−1 … 1) */
export function blaze(g, x, y, k, t, v = 0) {
  if (k < 0.03) return; const R = 34 + 60 * k, q = g.createRadialGradient(x, y - R * 0.5, 2, x, y - R * 0.5, R * 3); q.addColorStop(0, `rgba(255,170,70,${0.55 * Math.min(1, k)})`); q.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = q; g.fillRect(x - R * 3, y - R * 3.5, R * 6, R * 6);
  for (const [n, c, m] of [[7, 'rgba(222,70,18,.75)', 1], [6, 'rgba(255,142,36,.88)', 0.72], [4, '#FFE7A0', 0.42]]) for (let i = 0; i < n; i++) { const s = i / (n - 1 || 1) * 2 - 1, h = R * 1.5 * m * (1 - 0.45 * Math.abs(s)) * (0.85 + 0.22 * Math.sin(t * (7 + i) + i * 2.1)), w = R * 0.3 * m, bx = x + s * R * 0.34 * m, lx = bx - v * h * 0.6 + 5 * Math.sin(t * 6 + i); g.fillStyle = c; g.beginPath(); g.moveTo(lx, y - h); g.bezierCurveTo(bx + w * 0.4, y - h * 0.6, bx + w, y - h * 0.4, bx + w * 0.6, y + 4); g.quadraticCurveTo(bx, y + w * 0.5, bx - w * 0.6, y + 4); g.bezierCurveTo(bx - w, y - h * 0.4, bx - w * 0.2, y - h * 0.55, lx, y - h); g.fill(); }
  for (let i = 0; i < 10 * k; i++) { const u = (t * (0.5 + 0.4 * rnd(i)) + rnd(i + 20)) % 1; g.fillStyle = `rgba(255,190,90,${1 - u})`; g.beginPath(); g.arc(x + (rnd(i + 4) - 0.5) * R * (1 + u * 2) - v * 30 * u, y - R * (0.8 + u * 2.2), 1.6, 0, 7); g.fill(); }
}
