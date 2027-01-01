/* ── tzevet-10 (24.12.2026) ── olam/tnu-batzek.js — dough and what it is worked in, drawn as things: a kneading board, a trough, a sheet with its
 * soft thick rim, a long roll, a round of dough, the mouth of a clay oven. In the act's own 2D layer at the same measures, so no touch changes. */
const lg = (g, x0, y0, x1, y1, L) => { const q = g.createLinearGradient(x0, y0, x1, y1); L.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
const rnd = (s) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** a floured board, its middle at (cx, cy) */
export function boardPic(g, cx, cy, w, h, t = 12) {
  const x = cx - w / 2, y = cy - h / 2; g.save(); g.fillStyle = 'rgba(0,0,0,.38)'; g.beginPath(); g.roundRect(x + 5, y + 10, w, h + t, 10); g.fill();
  g.fillStyle = lg(g, 0, y + h - 8, 0, y + h + t, [[0, '#7A5028'], [1, '#4A2C12']]); g.beginPath(); g.roundRect(x, y + 8, w, h + t - 8, 8); g.fill();
  g.beginPath(); g.roundRect(x, y, w, h, 8); g.fillStyle = lg(g, x, y, x + w, y + h, [[0, '#C99A62'], [0.5, '#B8864E'], [1, '#A67440']]); g.fill(); g.clip();
  const n = Math.max(2, Math.round(h / 70)); for (let k = 0; k < n; k++) { const y0 = y + k * h / n; g.fillStyle = `rgba(${k % 2 ? '255,230,180' : '90,50,16'},.09)`; g.fillRect(x, y0, w, h / n); if (k) { g.fillStyle = 'rgba(50,26,8,.6)'; g.fillRect(x, y0 - 1, w, 2); } for (let i = 0; i < 6; i++) { g.strokeStyle = `rgba(86,48,16,${0.12 + 0.16 * rnd(k * 9 + i)})`; g.lineWidth = 1; g.beginPath(); for (let q = 0; q <= 16; q++) g.lineTo(x + w * q / 16, y0 + h / n * (i + 0.5) / 6 + 3 * Math.sin(q * 0.7 + i + k * 3)); g.stroke(); } }
  for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(255,250,235,${0.1 + 0.25 * rnd(i)})`; const a = rnd(i + 9) * 6.28, r = Math.sqrt(rnd(i + 40)); g.beginPath(); g.arc(cx + Math.cos(a) * r * w * 0.47, cy + Math.sin(a) * r * h * 0.47, 0.8 + 2.6 * rnd(i + 70), 0, 7); g.fill(); }
  g.restore();
}
function blob(g, x, y, w, h, r, s) { const L = [], rr = Math.min(r, w / 2, h / 2), arc = (cx, cy, a0) => { for (let i = 0; i < 6; i++) { const a = a0 + (i + 0.5) / 6 * Math.PI / 2; L.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } }; arc(x + w - rr, y + h - rr, 0); arc(x + rr, y + h - rr, Math.PI / 2); arc(x + rr, y + rr, Math.PI); arc(x + w - rr, y + rr, 1.5 * Math.PI); const cx = x + w / 2, cy = y + h / 2; L.forEach((p, i) => { const k = 1 + 0.012 * Math.sin(i * 2.1 + s); p[0] = cx + (p[0] - cx) * k; p[1] = cy + (p[1] - cy) * k; }); g.beginPath(); L.forEach((p, i) => { const q = L[(i + 1) % L.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!i) { const z = L[L.length - 1]; g.moveTo((p[0] + z[0]) / 2, (p[1] + z[1]) / 2); } g.quadraticCurveTo(p[0], p[1], m[0], m[1]); }); g.closePath(); }
/** a sheet of dough (or a baked loaf seen from above), w × h round (cx, cy): a soft raised rim, thumb-marks, flour */
export function sheetPic(g, cx, cy, w, h, o = {}) {
  const b = !!o.baked, x = cx - w / 2, y = cy - h / 2, r = o.r != null ? o.r : Math.min(w, h) * 0.25, s = o.seed || 1; g.save(); g.save(); g.shadowColor = 'rgba(40,20,4,.55)'; g.shadowBlur = 9; g.shadowOffsetY = 5; blob(g, x, y, w, h, r, s); g.fillStyle = b ? '#B06C2A' : '#D9BC82'; g.fill(); g.restore();
  blob(g, x, y, w, h, r, s); g.fillStyle = lg(g, x, y, x + w * 0.3, y + h, b ? [[0, '#E2A85E'], [0.55, '#C98540'], [1, '#97571E']] : [[0, '#F8E9C4'], [0.55, '#EBD3A0'], [1, '#CDAA6C']]); g.fill(); g.clip();
  const e = Math.min(16, Math.min(w, h) * 0.14); for (let k = 3; k > 0; k--) { g.strokeStyle = b ? 'rgba(110,56,14,.16)' : 'rgba(150,108,48,.13)'; g.lineWidth = e * k * 0.7; blob(g, x, y, w, h, r, s); g.stroke(); } g.strokeStyle = 'rgba(255,248,222,.55)'; g.lineWidth = 2; blob(g, x + e * 0.5, y + e * 0.4, w - e, h - e, Math.max(2, r - e * 0.5), s); g.stroke();
  const n = Math.min(26, Math.round(w * h / 2600)); for (let i = 0; i < n; i++) { const X = x + w * (0.1 + 0.8 * rnd(s + i)), Y = y + h * (0.12 + 0.76 * rnd(s + i * 3)), q = 5 + 8 * rnd(i + 2), f = g.createRadialGradient(X - q * 0.2, Y - q * 0.2, 1, X, Y, q); f.addColorStop(0, b ? 'rgba(90,42,8,.4)' : 'rgba(150,108,50,.26)'); f.addColorStop(1, 'rgba(150,108,50,0)'); g.fillStyle = f; g.fillRect(X - q, Y - q, q * 2, q * 2); }
  if (!b) for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,253,244,.5)'; g.beginPath(); g.arc(x + w * rnd(s + i * 1.9), y + h * rnd(s + i * 2.3), 0.7 + 1.3 * rnd(i), 0, 7); g.fill(); }
  g.restore();
}
/** a long roll under the hands: k 0..1 = how far it is already smooth; hands follow at the seam */
export function rollPic(g, cx, cy, w, h, k, crack) {
  const x = cx - w / 2, y = cy - h / 2; g.save(); g.fillStyle = 'rgba(40,20,4,.4)'; g.beginPath(); g.ellipse(cx + 3, cy + h * 0.46, w * 0.49, h * 0.2, 0, 0, 7); g.fill();
  const N = 64, up = [], dn = []; for (let i = 0; i <= N; i++) { const t = 0.5 - 0.5 * Math.cos(i / N * Math.PI), rough = t > k ? 1 : 0.12, end = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t * 2 - 1), 11))), q = h / 2 * end * (1 + rough * (0.1 * Math.sin(t * 37) + 0.07 * Math.sin(t * 83 + 1)) - (1 - rough) * 0.1); up.push([x + t * w, cy - q]); dn.unshift([x + t * w, cy + q]); }
  g.beginPath(); [...up, ...dn].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.fillStyle = lg(g, 0, y, 0, y + h, [[0, '#F6E6BE'], [0.25, '#FBF0D2'], [0.6, '#E4CA94'], [1, '#A8854C']]); g.fill(); g.clip();
  for (let i = 0; i < 30; i++) { const t = rnd(i * 1.7); if (t < k) continue; const X = x + t * w, Y = cy + (rnd(i + 5) - 0.5) * h * 0.7; g.strokeStyle = 'rgba(134,96,44,.4)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X - 7, Y); g.quadraticCurveTo(X, Y + 5 * (rnd(i) - 0.5) * 2, X + 8, Y + 2); g.stroke(); }
  g.fillStyle = 'rgba(255,255,246,.5)'; g.beginPath(); g.roundRect(x + h * 0.4, cy - h * 0.27, Math.max(4, w * k - h * 0.6), h * 0.1, h * 0.05); g.fill();
  if (crack) { g.strokeStyle = '#6A421A'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); [[-36, -0.5], [-22, -0.2], [-28, 0], [-8, 0.16], [-14, 0.34], [2, 0.5]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](cx + a, cy + b * h)); g.stroke(); g.strokeStyle = 'rgba(255,246,216,.8)'; g.lineWidth = 1.2; g.beginPath(); [[-33, -0.5], [-19, -0.2], [-25, 0], [-5, 0.16], [-11, 0.34], [5, 0.5]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](cx + a, cy + b * h)); g.stroke(); }
  g.restore();
}
/** a wooden trough, its mouth w wide at y, the dough standing hd above its floor */
export function troughPic(g, cx, y, w, h, hd, draw) {
  g.save(); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(cx, y + h + 3, w * 0.5, 9, 0, 0, 7); g.fill(); g.fillStyle = '#4A2C12'; g.beginPath(); g.ellipse(cx, y + 2, w / 2, 11, 0, 0, 7); g.fill();
  const top = y + 14 - hd, dw = w * 0.88; g.beginPath(); g.moveTo(cx - dw / 2, y + 12); g.bezierCurveTo(cx - dw * 0.52, top + hd * 0.2, cx - dw * 0.34, top, cx, top); g.bezierCurveTo(cx + dw * 0.34, top, cx + dw * 0.52, top + hd * 0.2, cx + dw / 2, y + 12); g.closePath(); g.save(); g.fillStyle = lg(g, cx - dw / 2, top, cx + dw * 0.3, y + 12, [[0, '#FBF0D0'], [0.5, '#EDD6A4'], [1, '#C6A164']]); g.fill(); g.clip(); if (draw) draw(); g.restore();
  g.fillStyle = lg(g, 0, y, 0, y + h, [[0, '#A9743E'], [0.15, '#8E5C2C'], [1, '#54310F']]); g.beginPath(); g.moveTo(cx - w / 2, y + 2); g.quadraticCurveTo(cx, y + 24, cx + w / 2, y + 2); g.lineTo(cx + w * 0.41, y + h); g.quadraticCurveTo(cx, y + h + 9, cx - w * 0.41, y + h); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(40,20,4,.4)'; g.lineWidth = 1.2; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(cx - w * (0.5 - 0.018 * k), y + 2 + h * k / 5); g.quadraticCurveTo(cx, y + 20 + h * k / 5, cx + w * (0.5 - 0.018 * k), y + 2 + h * k / 5); g.stroke(); }
  g.strokeStyle = 'rgba(255,220,160,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - w / 2, y + 2); g.quadraticCurveTo(cx, y + 24, cx + w / 2, y + 2); g.stroke(); g.restore();
}
/** a domed clay oven, its foot at y: the mouth glows, embers lie in it */
export function ovenPic(g, cx, y, w, t) {
  const h = w * 1.02; g.save(); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(cx, y + 2, w * 0.56, 12, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(cx - w / 2, y); g.bezierCurveTo(cx - w * 0.54, y - h * 0.62, cx - w * 0.3, y - h, cx, y - h); g.bezierCurveTo(cx + w * 0.3, y - h, cx + w * 0.54, y - h * 0.62, cx + w / 2, y); g.closePath(); g.fillStyle = lg(g, cx - w / 2, 0, cx + w / 2, 0, [[0, '#8A5E3E'], [0.35, '#C4946A'], [1, '#5E3A22']]); g.fill(); g.save(); g.clip();
  for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? 'rgba(70,40,20,.22)' : 'rgba(255,226,190,.16)'; g.beginPath(); g.ellipse(cx + w * (rnd(i) - 0.5), y - h * rnd(i + 0.4), 2 + 7 * rnd(i + 2), 1 + 2 * rnd(i + 3), rnd(i) * 3, 0, 7); g.fill(); } g.fillStyle = lg(g, 0, y - h * 0.8, 0, y - h * 0.4, [[0, 'rgba(24,12,6,0)'], [1, 'rgba(24,12,6,.42)']]); g.beginPath(); g.ellipse(cx, y - h * 0.52, w * 0.33, h * 0.26, 0, 0, 7); g.fill(); g.restore();
  const m = () => { g.beginPath(); g.moveTo(cx - w * 0.27, y - 6); g.lineTo(cx - w * 0.27, y - h * 0.3); g.bezierCurveTo(cx - w * 0.27, y - h * 0.62, cx + w * 0.27, y - h * 0.62, cx + w * 0.27, y - h * 0.3); g.lineTo(cx + w * 0.27, y - 6); g.closePath(); }; m(); g.strokeStyle = '#6E4428'; g.lineWidth = 9; g.stroke(); g.fillStyle = '#180A04'; g.fill(); g.clip();
  const f = g.createRadialGradient(cx, y - 8, 4, cx, y - 8, w * 0.46); f.addColorStop(0, `rgba(255,150,40,${0.85 + 0.12 * Math.sin(t * 7)})`); f.addColorStop(1, 'rgba(160,40,0,0)'); g.fillStyle = f; g.fillRect(cx - w / 2, y - h, w, h);
  for (let i = 0; i < 16; i++) { const X = cx + w * 0.5 * (rnd(i) - 0.5), Y = y - 9 - 9 * rnd(i + 3), r = 5 + 5 * rnd(i + 5); g.fillStyle = '#2A120A'; g.beginPath(); g.ellipse(X, Y, r * 1.15, r, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,${100 + 70 * rnd(i + 8) | 0},30,${0.6 + 0.3 * Math.sin(t * 3 + i)})`; g.beginPath(); g.ellipse(X, Y + 1, r * 0.75, r * 0.6, 0, 0, 7); g.fill(); }
  g.restore();
}
/** a loaf from its side, w × h: a domed crust, split along its top, its two "horns" drawn up at the ends (Menachot 11:4) */
export function loafPic(g, x, y, w, h, o = {}) {
  const L = x - w / 2, R = x + w / 2, T = y - h / 2, B = y + h / 2, n = h * 0.34; g.save(); g.fillStyle = 'rgba(30,14,2,.35)'; g.beginPath(); g.ellipse(x, B, w * 0.48, h * 0.12, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(L + n * 0.5, B - h * 0.08); g.bezierCurveTo(L - n * 0.5, B - h * 0.3, L - n * 0.7, T + h * 0.1, L - n * 0.3, T - h * 0.12); g.bezierCurveTo(L + n * 0.5, T - h * 0.06, L + n * 0.6, T + h * 0.2, L + n * 1.3, T + h * 0.16); g.bezierCurveTo(L + w * 0.3, T - h * 0.06, R - w * 0.3, T - h * 0.06, R - n * 1.3, T + h * 0.16); g.bezierCurveTo(R - n * 0.6, T + h * 0.2, R - n * 0.5, T - h * 0.06, R + n * 0.3, T - h * 0.12); g.bezierCurveTo(R + n * 0.7, T + h * 0.1, R + n * 0.5, B - h * 0.3, R - n * 0.5, B - h * 0.08); g.quadraticCurveTo(x, B + h * 0.06, L + n * 0.5, B - h * 0.08); g.closePath();
  g.fillStyle = lg(g, 0, T - h * 0.1, 0, B, [[0, '#E9B468'], [0.3, '#D2903F'], [0.75, '#A8651F'], [1, '#6E3C10']]); g.fill(); g.strokeStyle = 'rgba(74,36,8,.6)'; g.lineWidth = 1.2; g.stroke(); g.save(); g.clip();
  g.fillStyle = 'rgba(255,232,184,.4)'; g.beginPath(); g.ellipse(x - w * 0.04, T + h * 0.2, w * 0.36, h * 0.1, 0, 0, 7); g.fill();
  const c = Math.max(3, Math.round(w / 34)); for (let i = 0; i < c; i++) { const X = L + w * (i + 0.7) / (c + 0.4); g.strokeStyle = '#F2D9A4'; g.lineWidth = h * 0.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(X - h * 0.12, T + h * 0.36); g.lineTo(X + h * 0.16, T + h * 0.12); g.stroke(); g.strokeStyle = 'rgba(96,48,10,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(X - h * 0.06, T + h * 0.42); g.lineTo(X + h * 0.22, T + h * 0.18); g.stroke(); }
  for (let i = 0; i < 22; i++) { g.fillStyle = i % 2 ? 'rgba(80,38,8,.3)' : 'rgba(255,240,210,.35)'; g.beginPath(); g.arc(L + w * rnd(i + (o.seed || 0)), T + h * rnd(i + 7), 0.7 + rnd(i) * 1.4, 0, 7); g.fill(); } g.restore(); g.restore();
}
