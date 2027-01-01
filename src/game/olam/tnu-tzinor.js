/* ── tzevet-10 (24.12.2026) ── olam/tnu-tzinor.js — the rinsing chamber's board: channels cut in stone slabs instead of coloured lines on
 * grey squares (Middot 5:3: there they rinsed the inwards of the holy things). Drawn on the act's canvas; the board's cells and its
 * logic stay as they are.  slab(A, x, y, s, seed) · channel(A, cx, cy, s, open, wet) · basin(A, cx, cy, r, washed, rim) · spout(A, x, y, side, on) */
const rnd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
export function slab(A, x, y, s, seed) {
  const g = A.g; g.save(); const l = 196 + rnd(seed) * 18; const f = g.createLinearGradient(x, y, x + s, y + s); f.addColorStop(0, `rgb(${l + 14},${l + 6},${l - 12})`); f.addColorStop(1, `rgb(${l - 16},${l - 26},${l - 46})`);
  g.fillStyle = f; g.beginPath(); g.rect(x + 1, y + 1, s - 2, s - 2); g.fill(); g.clip();
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(90,74,50,.16)' : 'rgba(255,250,236,.22)'; g.beginPath(); g.ellipse(x + rnd(seed + i * 3.1) * s, y + rnd(seed + i * 5.7) * s, 0.6 + rnd(seed + i) * 2.2, 0.5 + rnd(seed + i * 2) * 1.2, i, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(255,250,236,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 2, y + s - 2); g.lineTo(x + 2, y + 2); g.lineTo(x + s - 2, y + 2); g.stroke();
  g.strokeStyle = 'rgba(60,46,28,.55)'; g.beginPath(); g.moveTo(x + s - 1.5, y + 2); g.lineTo(x + s - 1.5, y + s - 1.5); g.lineTo(x + 2, y + s - 1.5); g.stroke(); g.restore();
}
export function channel(A, cx, cy, s, open, wet) {
  const g = A.g, h = s / 2 - 1, w = s * 0.27, D = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]].filter((d) => open & d[0]); if (!D.length) return;
  const line = (col, lw, ox = 0, oy = 0, dash) => { g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'butt'; g.setLineDash(dash || []); for (const [, dx, dy] of D) { g.beginPath(); g.moveTo(cx + ox, cy + oy); g.lineTo(cx + dx * h + ox, cy + dy * h + oy); g.stroke(); } g.setLineDash([]); g.fillStyle = col; if (!dash) { g.beginPath(); g.arc(cx + ox, cy + oy, lw / 2, 0, 7); g.fill(); } };
  g.save(); line('rgba(255,250,234,.65)', w + 3, 1, 1.4); line('#6E5E44', w + 1); line('#4A3D2A', w - 2, -0.8, -1.2); line('#8C7A5A', w - 5, 0.8, 1.4);
  if (wet) { line('#2F7FA8', w - 3); line('#6FC0E0', w - 7, -0.6, -0.8); g.lineDashOffset = -((A.t || 0) * 22) % 18; line('rgba(240,252,255,.85)', 2, -1.5, -1.5, [6, 12]); g.lineDashOffset = -((A.t || 0) * 15 + 7) % 18; line('rgba(240,252,255,.5)', 1.4, 2.4, 2.2, [4, 14]); }
  g.restore();
}
/** a bronze basin sunk at the channel's end, the inwards lying in it: they pale and the water clears with every rinse */
export function basin(A, cx, cy, r, washed, rim) {
  const g = A.g, t = A.t || 0; g.save(); g.fillStyle = 'rgba(30,20,10,.4)'; g.beginPath(); g.ellipse(cx + 1.5, cy + 3, r + 2, r + 1, 0, 0, 7); g.fill();
  const m = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r); m.addColorStop(0, '#F2C98A'); m.addColorStop(0.5, '#B47A3C'); m.addColorStop(1, '#6E4218'); g.fillStyle = m; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  g.strokeStyle = rim; g.lineWidth = 2.4; g.beginPath(); g.arc(cx, cy, r - 0.5, 0, 7); g.stroke();
  const wt = ['#6A4030', '#8E6A5C', '#A8B4B4', '#BFE6F4'][washed], in1 = r * 0.74; g.fillStyle = wt; g.beginPath(); g.arc(cx, cy, in1, 0, 7); g.fill(); g.clip();
  const col = ['#A8584A', '#C07E6C', '#D8A898', '#EED2C4'][washed]; g.lineCap = g.lineJoin = 'round';
  for (const [c, w] of [['rgba(70,24,18,.45)', r * 0.36], [col, r * 0.27], ['rgba(255,240,232,.5)', r * 0.07]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i * 0.5 + 0.1 * Math.sin(t * 1.3), q = r * (0.12 + 0.019 * i) * (1 + 0.12 * Math.sin(i * 1.9)); const px = cx + Math.cos(a) * q, py = cy + Math.sin(a) * q * 0.9; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  g.restore(); if (washed >= 3) { g.save(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.8; for (const [dx, dy] of [[-0.45, -0.5], [0.5, 0.2]]) { const q = 3 + Math.sin(t * 3 + dx * 9); g.beginPath(); g.moveTo(cx + dx * r - q, cy + dy * r); g.lineTo(cx + dx * r + q, cy + dy * r); g.moveTo(cx + dx * r, cy + dy * r - q); g.lineTo(cx + dx * r, cy + dy * r + q); g.stroke(); } g.restore(); }
}
/** where the water comes in: a bronze spout on the edge of the slabs (side N = from above, W = from the left) */
export function spout(A, x, y, side, on) {
  const g = A.g; g.save(); g.translate(x, y); g.rotate({ N: 0, W: -Math.PI / 2, S: Math.PI, E: Math.PI / 2 }[side] || 0);
  const m = g.createLinearGradient(-9, 0, 9, 0); m.addColorStop(0, '#7A4A1C'); m.addColorStop(0.4, '#F0C480'); m.addColorStop(1, '#7A4A1C');
  g.fillStyle = m; g.beginPath(); g.moveTo(-6, -20); g.lineTo(6, -20); g.lineTo(7, 0); g.lineTo(10, 5); g.lineTo(-10, 5); g.lineTo(-7, 0); g.closePath(); g.fill(); g.strokeStyle = '#4A2A0E'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#B47A3C'; g.beginPath(); g.ellipse(0, -21, 11, 4, 0, 0, 7); g.fill(); g.stroke();
  if (on) { g.fillStyle = 'rgba(120,200,232,.9)'; g.fillRect(-4.5, 5, 9, 9); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-2.5, 5, 2, 9); } g.restore();
}
/** the middle of a cell's edge */
export function edge(G, t) { const d = { N: [0.5, 0], S: [0.5, 1], W: [0, 0.5], E: [1, 0.5] }[t[2]]; return { x: G.x + (t[0] + d[0]) * G.s, y: G.y + (t[1] + d[1]) * G.s }; }
/** where it leaves for the water channel of the court: a dark arched mouth in the stone's edge (coloured like its basins' rims) */
export function drain(A, x, y, side, rim) {
  const g = A.g; g.save(); g.translate(x, y); g.rotate({ N: Math.PI, W: Math.PI / 2, S: 0, E: -Math.PI / 2 }[side] || 0);
  g.fillStyle = '#A89A7C'; g.fillRect(-17, 1, 34, 15); g.fillStyle = '#171008'; g.beginPath(); g.moveTo(-11, 1); g.lineTo(-11, 7); g.arc(0, 7, 11, Math.PI, 0, true); g.lineTo(11, 1); g.closePath(); g.fill();
  g.strokeStyle = rim; g.lineWidth = 2; g.stroke(); g.restore();
}
