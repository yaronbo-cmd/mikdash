/* ── bodkim 20 (28.12.2026) ── h164/tziyur9.js — three pictures for the festivals' acts: a gate of dressed stone one walks through (its far jamb behind
 *   the man, its near jamb before him), a torch's flame, and the wall round the Ulam's door. All המחשה. */
const rnd = (i, k = 0) => { const v = Math.sin(i * 91.3 + k * 47.7 + 1.3) * 43758.5453; return v - Math.floor(v); };
function pillar(g, x, y0, y1, w, seed, dark) {   // courses of drafted stones from the floor y1 up to y0
  const h = w * 0.62, n = Math.ceil((y1 - y0) / h); for (let i = 0; i < n; i++) { const y = y1 - (i + 1) * h, two = i % 2; for (let k = 0; k <= two; k++) { const bw = two ? w / 2 : w, bx = x - w / 2 + k * bw, c = Math.round(196 + 26 * rnd(i, seed + k)) - (dark ? 44 : 0); g.fillStyle = `rgb(${c},${Math.round(c * 0.92)},${Math.round(c * 0.76)})`; g.fillRect(bx, Math.max(y0, y), bw, h); g.strokeStyle = 'rgba(82,64,38,.5)'; g.lineWidth = 1.2; g.strokeRect(bx + 0.6, Math.max(y0, y) + 0.6, bw - 1.2, h - 1.2); g.fillStyle = 'rgba(255,250,232,.3)'; g.fillRect(bx + 2, Math.max(y0, y) + 2, bw - 4, 1.6); } }
  const s = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); s.addColorStop(0, 'rgba(255,244,214,.18)'); s.addColorStop(0.6, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(50,34,14,.38)'); g.fillStyle = s; g.fillRect(x - w / 2, y0, w, y1 - y0);
}
/** (x, y) = the gate's middle on the ground, u = an amah; near = 0 what is behind the walker, 1 what is before him */
export function portal9(A, x, y, u, near) {
  const g = A.g, top = y - 10.6 * u, w = 2.1 * u, dx = 1.15 * u, dy = 0.7 * u; if (x < -6 * u || x > A.W + 6 * u) return; g.save();
  if (!near) {
    const L = g.createLinearGradient(0, top, 0, y); L.addColorStop(0, 'rgba(255,236,186,.0)'); L.addColorStop(1, 'rgba(255,236,186,.28)'); g.fillStyle = L; g.fillRect(x - dx, top, 2 * dx, y - top);
    pillar(g, x + dx, top - dy, y - dy, w * 0.86, 3, true);
    g.fillStyle = '#A89A78'; g.beginPath(); g.moveTo(x - dx - w * 0.62, top); g.lineTo(x + dx - w * 0.5, top - dy); g.lineTo(x + dx + w * 0.55, top - dy); g.lineTo(x - dx + w * 0.62, top); g.fill();   // (the lintel's under side)
  } else {
    pillar(g, x - dx, top, y + dy * 0.5, w, 8, false); g.fillStyle = 'rgba(30,20,8,.3)'; g.beginPath(); g.ellipse(x - dx, y + dy * 0.55, w * 0.7, u * 0.24, 0, 0, 7); g.fill();
    const h = 1.5 * u; g.fillStyle = '#E4D8BA'; g.beginPath(); g.moveTo(x - dx - w * 0.7, top); g.lineTo(x - dx - w * 0.7, top - h); g.lineTo(x + dx + w * 0.55, top - h - dy); g.lineTo(x + dx + w * 0.55, top - dy); g.lineTo(x - dx + w * 0.7, top); g.closePath(); g.fill(); g.strokeStyle = 'rgba(82,64,38,.7)'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(255,252,238,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - dx - w * 0.66, top - h + 3); g.lineTo(x + dx + w * 0.5, top - h - dy + 3); g.stroke(); g.strokeStyle = 'rgba(82,64,38,.4)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - dx - w * 0.66, top - h * 0.3); g.lineTo(x + dx + w * 0.5, top - h * 0.3 - dy); g.stroke();
  }
  g.restore();
}
/** a torch's flame, h high, its foot at (x, y) */
export function fire9(A, x, y, h, ph = 0) {
  const g = A.g, t = A.t * 7 + ph * 2.1, lean = Math.sin(t * 0.9) * h * 0.1, tall = h * (0.94 + 0.1 * Math.sin(t * 1.7)), w = h * 0.3; g.save(); g.globalCompositeOperation = 'lighter';
  const r = g.createRadialGradient(x, y - h * 0.4, 1, x, y - h * 0.4, h * 1.25); r.addColorStop(0, 'rgba(255,170,70,.42)'); r.addColorStop(1, 'rgba(255,130,30,0)'); g.fillStyle = r; g.fillRect(x - h * 1.3, y - h * 1.7, h * 2.6, h * 2.6); g.globalCompositeOperation = 'source-over';
  const drop = (k, c0, c1) => { const H = tall * k, q = g.createLinearGradient(0, y, 0, y - H); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - w * k * 1.25, y - H * 0.12, x - w * k * 0.9, y - H * 0.52, x + lean * k, y - H); g.bezierCurveTo(x + w * k * 0.72, y - H * 0.56, x + w * k * 1.35, y - H * 0.16, x, y); g.fill(); };
  drop(1, 'rgba(255,140,30,.95)', 'rgba(255,90,20,.35)'); drop(0.72, '#FFC23A', 'rgba(255,170,40,.75)'); drop(0.42, '#FFF6CE', '#FFE27A'); g.restore();
}
/** the wall round the door: courses of light stone, nearer as he comes near (k 0…1), the floor before it */
export function wall9(A, k) {
  const g = A.g, W = A.W, H = A.H, b = 34 + 20 * k, fl = 88 + (H - 96) * (0.55 + 0.45 * k); g.save(); g.fillStyle = '#CFC2A2'; g.fillRect(0, 0, W, H);
  for (let r = 0; r * b < fl + b; r++) for (let c = -1; c * b * 2.3 < W + b * 2.3; c++) { const x = c * b * 2.3 + (r % 2) * b * 1.15, y = fl - (r + 1) * b, v = Math.round(206 + 22 * rnd(r * 17 + c, 2)); g.fillStyle = `rgb(${v},${Math.round(v * 0.94)},${Math.round(v * 0.8)})`; g.fillRect(x + 1, y + 1, b * 2.3 - 2, b - 2); g.strokeStyle = 'rgba(96,78,48,.3)'; g.lineWidth = 1; g.strokeRect(x + 4, y + 4, b * 2.3 - 8, b - 8); }
  if (fl < H) { const q = g.createLinearGradient(0, fl, 0, H); q.addColorStop(0, '#A8997A'); q.addColorStop(1, '#D6C9A8'); g.fillStyle = q; g.fillRect(0, fl, W, H - fl); }
  const s = g.createRadialGradient(W / 2, H * 0.55, H * 0.3, W / 2, H * 0.55, W * 0.62); s.addColorStop(0, 'rgba(30,20,8,0)'); s.addColorStop(1, 'rgba(30,20,8,.42)'); g.fillStyle = s; g.fillRect(0, 0, W, H); g.restore();
}
