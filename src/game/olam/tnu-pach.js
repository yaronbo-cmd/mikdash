/* ── tzevet-10 (24.12.2026) ── olam/tnu-pach.js — THE JUG OF OIL (Shabbat 21b) drawn as things: clay jugs with a neck, a handle and a wax seal on the
 * stopper, standing on the chamber's plank shelves; the lampstand of seven iron spits sheathed in tin (Menachot 28b); the altar of whole, undressed
 * field stones (Devarim 27:6; Middot 3:4). All in the act's own 2D layer, at the same places, so no touch changes.                 ?or=0 = old */
const lg = (g, x0, y0, x1, y1, L) => { const q = g.createLinearGradient(x0, y0, x1, y1); L.forEach(([k, c]) => q.addColorStop(k, c)); return q; };
const rnd = (s) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/** two or more planks along the wall: rows = [{x0, x1, y}] (y = the top of the plank) */
export function shelves(g, rows) {
  g.save(); if (rows.length) { const a = rows[0], b = rows[rows.length - 1]; g.fillStyle = 'rgba(18,11,6,.62)'; g.beginPath(); g.roundRect(a.x0 - 14, a.y - 112, a.x1 - a.x0 + 28, b.y - a.y + 140, 10); g.fill(); }
  for (const r of rows) {
    g.fillStyle = lg(g, 0, r.y, 0, r.y + 7, [[0, '#A47444'], [1, '#8A5E34']]); g.fillRect(r.x0 - 8, r.y, r.x1 - r.x0 + 16, 7); g.fillStyle = lg(g, 0, r.y + 7, 0, r.y + 19, [[0, '#6E4826'], [1, '#4A2E16']]); g.fillRect(r.x0 - 8, r.y + 7, r.x1 - r.x0 + 16, 12);
    g.strokeStyle = 'rgba(40,22,8,.45)'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { g.beginPath(); for (let x = r.x0; x <= r.x1; x += 24) g.lineTo(x, r.y + 9 + k * 3 + Math.sin(x * 0.03 + k * 2 + r.y)); g.stroke(); }
    for (const x of [r.x0 + 10, r.x1 - 22]) { g.fillStyle = '#5A3A1C'; g.beginPath(); g.moveTo(x, r.y + 19); g.lineTo(x + 12, r.y + 19); g.lineTo(x + 12, r.y + 40); g.lineTo(x + 7, r.y + 40); g.closePath(); g.fill(); }
  }
  g.restore();
}
function body(g, w, h) { const t = -h / 2; g.beginPath(); g.moveTo(-w * 0.17, t + h * 0.08); g.bezierCurveTo(-w * 0.15, t + h * 0.24, -w * 0.5, t + h * 0.28, -w * 0.5, t + h * 0.54); g.bezierCurveTo(-w * 0.5, t + h * 0.8, -w * 0.26, t + h * 0.95, -w * 0.2, t + h); g.lineTo(w * 0.2, t + h); g.bezierCurveTo(w * 0.26, t + h * 0.95, w * 0.5, t + h * 0.8, w * 0.5, t + h * 0.54); g.bezierCurveTo(w * 0.5, t + h * 0.28, w * 0.15, t + h * 0.24, w * 0.17, t + h * 0.08); g.closePath(); }
/** a jug, its middle at (x, y), its height h. o: seed, dust 'whole' | 'wiped' | null, wax 'whole' | 'broken' | null, sel, tilt */
export function jugPic(g, x, y, h, o = {}) {
  const w = h * (0.74 + 0.1 * rnd(o.seed || 1)), t = -h / 2, s = o.seed || 1, hue = rnd(s + 5) > 0.5;
  g.save(); g.translate(x, y); if (o.tilt) g.rotate(o.tilt); else { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(w * 0.06, h / 2, w * 0.4, h * 0.05, 0, 0, 7); g.fill(); }
  if (o.sel) { const q = g.createRadialGradient(0, h * 0.05, h * 0.25, 0, h * 0.05, h * 0.8); q.addColorStop(0, 'rgba(255,214,90,.85)'); q.addColorStop(1, 'rgba(255,190,60,0)'); g.fillStyle = q; g.fillRect(-h, -h * 0.75, h * 2, h * 1.6); }
  g.lineCap = 'round'; for (const [q, lw] of [['#5E3216', 0.1], ['#B06C3A', 0.055]]) { g.strokeStyle = q; g.lineWidth = h * lw; g.beginPath(); g.moveTo(w * 0.15, t + h * 0.13); g.bezierCurveTo(w * 0.52, t + h * 0.08, w * 0.56, t + h * 0.26, w * 0.4, t + h * 0.38); g.stroke(); }
  body(g, w, h); g.fillStyle = lg(g, -w / 2, 0, w / 2, 0, hue ? [[0, '#7E4522'], [0.32, '#D08A55'], [0.62, '#AE6636'], [1, '#54290F']] : [[0, '#80573A'], [0.32, '#D9AE80'], [0.62, '#B28258'], [1, '#573720']]); g.fill();
  g.save(); body(g, w, h); g.clip(); g.lineWidth = 1; for (let k = 0; k < 11; k++) { const yy = t + h * (0.3 + 0.065 * k); g.strokeStyle = k % 2 ? 'rgba(50,20,6,.2)' : 'rgba(255,220,180,.16)'; g.beginPath(); g.ellipse(0, yy, w * 0.55, h * 0.035, 0, 0.05, Math.PI - 0.05); g.stroke(); }
  g.fillStyle = 'rgba(40,16,4,.28)'; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(w * (rnd(s + k) - 0.5), t + h * (0.3 + 0.65 * rnd(s + k * 3)), h * 0.008 + h * 0.01 * rnd(s + k * 7), 0, 7); g.fill(); }
  if (o.dust) {   // the grey coat of years lies on whatever looks up: the shoulders; three fingers have been through a touched one
    g.fillStyle = lg(g, 0, t + h * 0.2, 0, t + h * 0.72, [[0, 'rgba(216,212,200,.95)'], [0.55, 'rgba(200,196,184,.72)'], [1, 'rgba(190,186,174,0)']]); g.fillRect(-w / 2, t, w, h * 0.74);
    for (let k = 0; k < 40; k++) { g.fillStyle = k % 2 ? 'rgba(150,146,136,.6)' : 'rgba(240,238,230,.6)'; g.beginPath(); g.arc(w * (rnd(s + k * 1.7) - 0.5), t + h * (0.22 + 0.4 * rnd(s + k * 2.9)), 0.7 + 0.7 * rnd(s + k), 0, 7); g.fill(); }
    if (o.dust !== 'whole') { g.lineCap = 'round'; g.strokeStyle = hue ? '#A2602F' : '#A8794E'; g.lineWidth = h * 0.075; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-w * 0.26 + k * w * 0.17, t + h * 0.3); g.quadraticCurveTo(-w * 0.2 + k * w * 0.17, t + h * 0.45, -w * 0.2 + k * w * 0.18, t + h * 0.62 - k * 3); g.stroke(); } }
  }
  g.fillStyle = 'rgba(255,240,215,.26)'; g.beginPath(); g.ellipse(-w * 0.22, t + h * 0.5, w * 0.055, h * 0.15, 0.12, 0, 7); g.fill(); g.restore();
  g.fillStyle = hue ? '#8E4F28' : '#956846'; g.beginPath(); g.ellipse(0, t + h * 0.07, w * 0.22, h * 0.045, 0, 0, 7); g.fill(); g.fillStyle = hue ? '#C98450' : '#D2A578'; g.beginPath(); g.ellipse(0, t + h * 0.055, w * 0.22, h * 0.04, 0, 0, 7); g.fill();
  if (o.open) { g.fillStyle = '#3A2408'; g.beginPath(); g.ellipse(0, t + h * 0.055, w * 0.15, h * 0.024, 0, 0, 7); g.fill(); }
  else {   // a cloth-wrapped stopper, bound; the wax over it only where one is left
    g.fillStyle = '#D8C8A4'; g.beginPath(); g.ellipse(0, t + h * 0.005, w * 0.17, h * 0.075, 0, 0, 7); g.fill(); g.strokeStyle = '#7A6238'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, t + h * 0.045, w * 0.17, h * 0.03, 0, 0.1, Math.PI - 0.1); g.stroke();
    if (o.wax) waxPic(g, 0, t - h * 0.015, h * 0.115, o.wax === 'whole', null, s);
  }
  g.restore();
}
/** a lump of red wax pressed with a ring; seal: 'kg' (the High Priest's plate) | 'other' | null */
export function waxPic(g, x, y, r, whole, seal, s = 1) {
  g.save(); g.translate(x, y); const N = 11; g.beginPath(); for (let k = 0; k <= N; k++) { const a = k / N * 6.283, q = r * (0.9 + 0.2 * rnd(s + (k % N))); g[k ? 'lineTo' : 'moveTo'](q * Math.cos(a) * 1.12, q * Math.sin(a) * 0.86); } g.closePath();
  const f = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.2); f.addColorStop(0, whole ? '#E25A48' : '#9A5A50'); f.addColorStop(0.5, whole ? '#B42420' : '#7C3A32'); f.addColorStop(1, whole ? '#6E0E10' : '#4E201C'); g.fillStyle = f; g.fill(); g.lineJoin = 'round';
  g.strokeStyle = 'rgba(70,6,6,.6)'; g.lineWidth = Math.max(0.8, r * 0.08); g.beginPath(); g.ellipse(0, 0, r * 0.72, r * 0.55, 0, 0, 7); g.stroke();
  if (!whole) { g.strokeStyle = '#2C0C08'; g.lineWidth = r * 0.12; g.beginPath(); g.moveTo(-r * 0.8, -r * 0.5); g.lineTo(-r * 0.1, -r * 0.05); g.lineTo(-r * 0.25, r * 0.25); g.lineTo(r * 0.5, r * 0.8); g.stroke(); }
  if (seal) { g.strokeStyle = 'rgba(255,190,170,.9)'; g.lineWidth = r * 0.09; g.beginPath(); if (seal === 'kg') { g.moveTo(-r * 0.42, r * 0.18); g.lineTo(-r * 0.42, -r * 0.2); g.quadraticCurveTo(0, -r * 0.42, r * 0.42, -r * 0.2); g.lineTo(r * 0.42, r * 0.18); g.quadraticCurveTo(0, -r * 0.02, -r * 0.42, r * 0.18); } else { for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.moveTo(-r * 0.4 * Math.cos(a), -r * 0.32 * Math.sin(a)); g.lineTo(r * 0.4 * Math.cos(a), r * 0.32 * Math.sin(a)); } } g.stroke(); }
  g.restore();
}
/** the seven spits: P = the lamps' places [{x, y}], floor = y of the ground; fill 0..1 per lamp */
export function spits(g, P, floor, fill) {
  g.save(); g.lineCap = 'round'; const L = P[0].x, R = P[P.length - 1].x, by = floor - 26;
  g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse((L + R) / 2, floor + 6, (R - L) / 2 + 60, 13, 0, 0, 7); g.fill();
  for (const y of [by, by + 18]) { g.fillStyle = lg(g, 0, y - 9, 0, y + 10, [[0, '#8A5C32'], [0.4, '#6E4522'], [1, '#3A220E']]); g.beginPath(); g.roundRect(L - 44, y - 9, R - L + 88, 17, 4); g.fill(); g.strokeStyle = 'rgba(30,15,4,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(L - 40, y); g.lineTo(R + 40, y - 1); g.stroke(); }
  P.forEach((p, i) => {
    const lean = (i - 3) * 1.4, top = p.y + 15; const bar = (w, c, dx = 0) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p.x + dx, top); g.lineTo(p.x + lean + dx, by + 2); g.stroke(); };
    bar(9, '#26262C'); bar(6, '#6C7078'); bar(2, '#C4CAD2', -1.4);
    g.strokeStyle = 'rgba(30,32,38,.6)'; g.lineWidth = 1.4; for (let y = top + 20; y < by - 6; y += 19 + 6 * rnd(i + y)) { g.beginPath(); g.moveTo(p.x - 4, y); g.lineTo(p.x + 4, y + 3); g.stroke(); }
    g.strokeStyle = '#5A3E22'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(p.x + lean - 8, by - 3 + k * 5); g.lineTo(p.x + lean + 8, by - 6 + k * 5); g.stroke(); }
    // an iron bowl hammered on the spit's head, its lip towards the middle
    const d = i === 3 ? 0 : i < 3 ? 1 : -1; g.fillStyle = lg(g, p.x - 19, 0, p.x + 19, 0, [[0, '#3C4048'], [0.35, '#B0B6C0'], [0.7, '#6A6E78'], [1, '#2A2C32']]); g.beginPath(); g.moveTo(p.x - 19, p.y + 3); g.bezierCurveTo(p.x - 17, p.y + 18, p.x + 17, p.y + 18, p.x + 19, p.y + 3); g.closePath(); g.fill(); if (d) { g.beginPath(); g.moveTo(p.x + d * 15, p.y); g.lineTo(p.x + d * 27, p.y + 1); g.lineTo(p.x + d * 14, p.y + 10); g.closePath(); g.fill(); }
    g.fillStyle = '#23252B'; g.beginPath(); g.ellipse(p.x, p.y + 3, 19, 5.4, 0, 0, 7); g.fill(); const f = Math.max(0, Math.min(1, fill[i] || 0)); if (f > 0) { g.fillStyle = '#C9A834'; g.beginPath(); g.ellipse(p.x, p.y + 4.5 - 1.5 * f, 17 * (0.55 + 0.45 * f), 4.4 * (0.55 + 0.45 * f), 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,245,190,.6)'; g.beginPath(); g.ellipse(p.x - 5, p.y + 3, 4, 1, 0, 0, 7); g.fill(); }
    g.strokeStyle = '#E8DCC0'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(p.x + d * 6, p.y + 4); g.quadraticCurveTo(p.x + d * 3, p.y - 1, p.x, p.y - 3); g.stroke();
  });
  g.restore();
}
/** one undressed field stone inside w × h; tone 0 = the new whole ones, 1 = the defiled altar's (smoked) */
export function rockPic(g, x, y, w, h, s, tone = 0, a = 1) {
  const N = 12, V = []; for (let k = 0; k < N; k++) { const q = k / N * 6.283, c = Math.cos(q), n = Math.sin(q), e = 0.62, r = 0.93 + 0.13 * rnd(s * 3.1 + k); V.push([w / 2 * Math.sign(c) * Math.abs(c) ** e * r, h / 2 * Math.sign(n) * Math.abs(n) ** e * r]); }
  const path = () => { g.beginPath(); for (let k = 0; k < N; k++) { const p = V[k], q = V[(k + 1) % N], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!k) { const z = V[N - 1]; g.moveTo((p[0] + z[0]) / 2, (p[1] + z[1]) / 2); } g.quadraticCurveTo(p[0], p[1], m[0], m[1]); } g.closePath(); };
  g.save(); g.translate(x, y); g.globalAlpha *= a; const b = rnd(s + 0.7) * 14 - 7, C = tone ? [[150, 138, 124], [104, 94, 84], [54, 47, 42]] : [[240 + b, 232 + b, 212 + b], [206 + b, 194 + b, 170 + b], [138 + b, 124 + b, 102 + b]], col = (c) => `rgb(${c.map((v) => Math.max(0, Math.min(255, v | 0)))})`;
  path(); g.fillStyle = lg(g, -w * 0.3, -h / 2, w * 0.25, h / 2, [[0, col(C[0])], [0.5, col(C[1])], [1, col(C[2])]]); g.fill(); g.clip();
  g.fillStyle = tone ? 'rgba(255,240,220,.1)' : 'rgba(255,252,240,.45)'; g.beginPath(); g.ellipse(-w * 0.06, -h * 0.42, w * 0.42, h * 0.2, -0.04, 0, 7); g.fill();
  for (let k = 0; k < 26; k++) { g.fillStyle = k % 3 ? 'rgba(80,66,48,.2)' : 'rgba(255,255,245,.35)'; g.beginPath(); g.ellipse(w * (rnd(s + k * 1.3) - 0.5), h * (rnd(s + k * 2.7) - 0.5), w * (0.008 + 0.02 * rnd(s + k)), h * 0.025, rnd(s + k) * 3, 0, 7); g.fill(); }
  if (tone) { g.fillStyle = lg(g, 0, -h / 2, 0, h / 2, [[0, 'rgba(20,14,10,.6)'], [0.7, 'rgba(20,14,10,0)']]); g.fillRect(-w / 2, -h / 2, w, h); }
  g.restore();
}
/** the altar going up, course on course of whole stones bedded in lime: eight courses, n of them up; mark = the next one's place breathes */
export function altarStack(g, cx, top, n, t) {
  g.save(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(cx, top + 8 * 22 + 2, 168, 12, 0, 0, 7); g.fill();
  for (let c = 0; c < 8; c++) {
    const x0 = cx - 140 + c * 4, w = 280 - c * 8, y = top + (7 - c) * 22;
    if (c < n) { g.fillStyle = lg(g, 0, y, 0, y + 22, [[0, '#D9CFB8'], [1, '#A2967C']]); g.fillRect(x0 + 2, y, w - 4, 22); let x = x0, k = 0; while (x < x0 + w - 6) { const d = Math.min(x0 + w - x, 40 + 26 * rnd(c * 7 + k * 3.3)); const q = x0 + w - x - d < 22 ? x0 + w - x : d; rockPic(g, x + q / 2, y + 11, q + 1, 23, c * 13 + k + 1); x += q; k++; } } else if (c === n) { g.globalAlpha = 0.5 + 0.3 * Math.sin(t * 3); g.strokeStyle = '#FFE9A0'; g.lineWidth = 2; g.setLineDash([7, 6]); g.beginPath(); g.roundRect(x0, y, w, 21, 6); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
  }
  g.restore();
}
/** the store-chamber's stone doorway, its leaf open on the dark (Middot 1:6) */
export function doorPic(g, x, y, w, h) {
  g.save(); g.fillStyle = '#17100A'; g.fillRect(x, y, w, h); for (let s = 0; s < 2; s++) for (let k = 0; k < 5; k++) rockPic(g, x + (s ? w + 7 : -7), y + h * (k + 0.5) / 5, 20 + 4 * (k % 2), h / 5 + 1, 40 + s * 9 + k); rockPic(g, x + w / 2, y - 9, w + 38, 24, 77);
  g.fillStyle = lg(g, x + w * 0.62, 0, x + w, 0, [[0, '#8A5A30'], [1, '#4A2C14']]); g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w * 0.62, y + 10); g.lineTo(x + w * 0.62, y + h + 6); g.lineTo(x + w, y + h); g.closePath(); g.fill(); g.strokeStyle = 'rgba(30,14,4,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + w * 0.8, y + 5); g.lineTo(x + w * 0.8, y + h + 3); g.stroke(); g.restore();
}
