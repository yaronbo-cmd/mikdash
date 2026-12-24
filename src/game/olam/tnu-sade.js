/* ── tzevet-10 (24.12.2026) ── olam/tnu-sade.js — the land seen from above, painted once and laid under an act: a meadow of the hills in Adar,
 * trodden roads with their ruts, a field of wheat, a wadi and its stone bridge, a cut through a road's bed. (The roads' and the flock's acts
 * drew flat green and brown sheets of glass over the picture of the Mount.) land(A, key, paint) — paint(h) runs once for each key and size. */
const rnd = (s) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const CACHE = new Map();
export function land(A, key, paint) {
  const W = Math.round(A.W), H = Math.round(A.H), k = `${key}|${W}|${H}`; let c = CACHE.get(k);
  if (!c) { if (CACHE.size > 4) CACHE.clear(); c = document.createElement('canvas'); const D = Math.min(1.5, 1800 / W); c.width = W * D; c.height = H * D; const g = c.getContext('2d'); g.scale(D, D); g.lineCap = 'round'; paint(brush(g, W, H)); CACHE.set(k, c); }
  A.g.drawImage(c, 0, 0, W, H);
}
export function brush(g, W, H) {
  const lin = (x0, y0, x1, y1, L) => { const q = g.createLinearGradient(x0, y0, x1, y1); L.forEach(([a, b]) => q.addColorStop(a, b)); return q; };
  const tuft = (x, y, s, i, C = ['#5E7A34', '#7C9446', '#9AAE5C']) => { g.lineWidth = Math.max(0.8, s * 0.09); for (let j = 0; j < 6; j++) { const a = -1.57 + (j - 2.5) * 0.26 + (rnd(i + j) - 0.5) * 0.3, l = s * (0.6 + 0.5 * rnd(i + j * 3)); g.strokeStyle = C[(i + j) % 3 | 0]; g.beginPath(); g.moveTo(x + (j - 2.5) * s * 0.07, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.4, y + Math.sin(a) * l * 0.6, x + Math.cos(a) * l * 1.1, y + Math.sin(a) * l); g.stroke(); } };
  const rock = (x, y, r, i, c = [206, 194, 168]) => { const P = []; for (let j = 0; j < 9; j++) { const a = j / 9 * 6.283, q = r * (0.78 + 0.34 * rnd(i * 3 + j)); P.push([x + Math.cos(a) * q * 1.2, y + Math.sin(a) * q * 0.8]); } g.fillStyle = 'rgba(40,34,16,.35)'; g.beginPath(); g.ellipse(x + r * 0.25, y + r * 0.5, r * 1.3, r * 0.6, 0, 0, 7); g.fill(); g.beginPath(); P.forEach(([a, b], j) => g[j ? 'lineTo' : 'moveTo'](a, b)); g.closePath(); g.fillStyle = lin(x - r, y - r, x + r, y + r, [[0, `rgb(${c.map((v) => Math.min(255, v + 34)).join()})`], [0.55, `rgb(${c.join()})`], [1, `rgb(${c.map((v) => v - 62).join()})`]]); g.fill(); };
  const line = (pts, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => { if (!i) g.moveTo(x, y); else { const [a, b] = pts[i - 1]; g.quadraticCurveTo(a, b, (a + x) / 2, (b + y) / 2); } }); g.lineTo(...pts[pts.length - 1]); g.stroke(); };
  const h = {
    g, W, H, tuft, rock,
    meadow(seed = 1) {
      g.fillStyle = lin(0, 0, W * 0.3, H, [[0, '#8FA35A'], [0.5, '#7F964C'], [1, '#6C8440']]); g.fillRect(0, 0, W, H);
      for (let i = 0; i < 240; i++) { const x = rnd(i + seed) * W, y = rnd(i + seed + 0.4) * H, r = 20 + 110 * rnd(i + 0.7); const q = g.createRadialGradient(x, y, 0, x, y, r), c = ['176,164,92', '92,122,54', '150,168,84', '168,140,92'][i % 4]; q.addColorStop(0, `rgba(${c},.26)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
      const n = Math.round(W * H / 520), L = []; for (let i = 0; i < n; i++) L.push([rnd(i + seed * 2.1) * W, rnd(i * 1.7 + seed) * H, i]); L.sort((a, b) => a[1] - b[1]); for (const [x, y, i] of L) tuft(x, y, 5 + 7 * rnd(i + 0.9), i);
      for (let i = 0; i < n / 14; i++) { const x = rnd(i + 71) * W, y = rnd(i + 72) * H; g.fillStyle = ['#D8483A', '#F2E7C4', '#E9C84A'][i % 3]; for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(x + (rnd(i + j) - 0.5) * 16, y + (rnd(i + j + 9) - 0.5) * 10, 1.7, 0, 7); g.fill(); } }
      for (let i = 0; i < 26; i++) rock(rnd(i + 31) * W, rnd(i + 32) * H, 3 + 7 * rnd(i + 33) ** 2, i);
      return h;
    },
    road(pts, w, i0 = 0) {
      line(pts, w * 1.16, 'rgba(120,96,56,.45)'); line(pts, w, '#BFA374'); line(pts, w * 0.84, '#CDB385'); for (const d of [-0.22, 0.22]) line(pts.map(([x, y]) => [x, y + d * w]), w * 0.1, 'rgba(126,98,60,.5)');
      const x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0])), at = (x) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i]; if ((x - a) * (x - c) <= 0 && a !== c) return b + (d - b) * (x - a) / (c - a); } return pts[0][1]; };
      if (x1 - x0 > w * 2) { for (let i = 0; i < (x1 - x0) / 5; i++) { const x = x0 + rnd(i + i0) * (x1 - x0), y = at(x) + (rnd(i + i0 + 0.5) - 0.5) * w * 0.8; g.fillStyle = i % 2 ? 'rgba(110,84,50,.4)' : 'rgba(246,232,200,.55)'; g.beginPath(); g.ellipse(x, y, 1 + 2.4 * rnd(i), 0.8 + 1.4 * rnd(i + 3), 0, 0, 7); g.fill(); } for (let i = 0; i < (x1 - x0) / 13; i++) for (const s of [-1, 1]) { const x = x0 + rnd(i + i0 + s) * (x1 - x0); if (i % 5) tuft(x, at(x) + s * w * 0.55 + 3, 6 + 5 * rnd(i), i); else rock(x, at(x) + s * w * 0.56, 3 + 3 * rnd(i + 7), i); } }
      return h;
    },
    roadV(x, y0, y1, w) { line([[x, y0], [x + 6, (y0 + y1) / 2], [x, y1]], w * 1.16, 'rgba(120,96,56,.45)'); line([[x, y0], [x + 6, (y0 + y1) / 2], [x, y1]], w, '#C6AB7C'); for (const d of [-0.22, 0.22]) line([[x + d * w, y0], [x + 6 + d * w, (y0 + y1) / 2], [x + d * w, y1]], w * 0.1, 'rgba(126,98,60,.5)'); return h; },
    wheat(x, y, w, hh) { g.save(); g.beginPath(); g.roundRect(x, y, w, hh, 10); g.clip(); g.fillStyle = lin(x, y, x, y + hh, [[0, '#C9A544'], [1, '#A98430']]); g.fillRect(x, y, w, hh); for (let j = 0; j < hh / 5 + 3; j++) for (let i = 0; i < w / 5; i++) { const a = x + i * 5 + rnd(i + j * 31) * 4, b = y + j * 5 + 8, s = 11 + 5 * rnd(i * 7 + j); g.strokeStyle = ['#D9B85A', '#B8923A', '#E8CC78'][(i + j) % 3]; g.lineWidth = 1; g.beginPath(); g.moveTo(a, b); g.lineTo(a + 2, b - s); g.stroke(); g.fillStyle = '#F0D88C'; g.beginPath(); g.ellipse(a + 2.4, b - s, 1.5, 3.6, 0.2, 0, 7); g.fill(); } g.restore(); return h; },
    wadi(x, w) { const L = (d) => [[x + d, -20], [x + d + 14, H * 0.25], [x + d - 8, H * 0.55], [x + d + 10, H * 0.8], [x + d, H + 20]]; line(L(0), w * 1.35, '#8A7446'); line(L(0), w, '#5E5236'); line(L(0), w * 0.55, '#6FA0B8'); line(L(-w * 0.1), w * 0.1, 'rgba(220,240,250,.6)'); for (let i = 0; i < H / 9; i++) for (const s of [-1, 1]) rock(x + s * w * (0.5 + 0.2 * rnd(i + s)) + 4 * Math.sin(i), i * 9, 3 + 5 * rnd(i + 4 * s), i); return h; },
    bridge(x, y, w, hh) { g.fillStyle = 'rgba(20,18,10,.4)'; g.fillRect(x - 3, y + 6, w + 6, hh + 4); g.fillStyle = '#B9A67F'; g.fillRect(x, y, w, hh); const n = Math.max(3, Math.round(w / 24)), m = Math.max(2, Math.round(hh / 18)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = w / n, b = hh / m, v = 0.9 + 0.2 * rnd(i * 5 + j); g.fillStyle = `rgb(${208 * v | 0},${190 * v | 0},${152 * v | 0})`; g.fillRect(x + i * a + 1, y + j * b + 1, a - 2, b - 2); } for (const e of [y - 7, y + hh - 1]) for (let i = 0; i < n * 1.4; i++) { const a = w / (n * 1.4); g.fillStyle = i % 2 ? '#D8C7A0' : '#C8B58C'; g.fillRect(x + i * a, e, a - 1, 9); g.fillStyle = 'rgba(70,54,30,.4)'; g.fillRect(x + i * a, e + 7, a - 1, 3); } return h; },
    /** a road cut through: the hills and the sky behind, its bed of stones and earth below the line y */
    cut(y) {
      g.fillStyle = lin(0, 0, 0, y, [[0, '#9CC3E2'], [0.75, '#DDEAF0'], [1, '#EFE9D4']]); g.fillRect(0, 0, W, y);
      for (const [k, c, a] of [[0.42, '#B9BE9A', 0.10], [0.62, '#9BAA6E', 0.13], [0.8, '#7F9450', 0.09]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 12) g.lineTo(x, y * k + Math.sin(x / W * 6.3 * (1 + k) + k * 9) * y * a + Math.sin(x / 90 + k * 5) * 6); g.lineTo(W, y); g.fill(); }
      for (let i = 0; i < W / 9; i++) tuft(rnd(i + 3) * W, y - 2 - 26 * rnd(i + 4), 9 + 6 * rnd(i), i);
      g.fillStyle = lin(0, y, 0, H, [[0, '#B4986A'], [0.12, '#8E6C42'], [1, '#54391F']]); g.fillRect(0, y, W, H - y);
      for (let i = 0; i < W * (H - y) / 260; i++) { g.fillStyle = i % 2 ? 'rgba(40,24,10,.28)' : 'rgba(226,196,146,.2)'; g.beginPath(); g.ellipse(rnd(i + 0.1) * W, y + 8 + rnd(i + 0.2) * (H - y), 2 + 9 * rnd(i + 0.6), 1.5 + 4 * rnd(i + 0.8), rnd(i) * 3, 0, 7); g.fill(); }
      for (let i = 0; i < W / 16; i++) { const d = rnd(i + 51); rock(rnd(i + 50) * W, y + 26 + d * (H - y - 30), 5 + 13 * d, i, [170, 150, 118]); }
      for (let i = 0; i < W / 15; i++) rock(i * 15 + 6 * rnd(i), y + 5 + 3 * rnd(i + 2), 7 + 3 * rnd(i + 9), i, [196, 176, 136]); return h;
    },
  };
  return h;
}
/** the hole in the road's cut (level < 0: how deep it still is, −1…0) or the heap poured over it (level > 0); gravel fills it as it is poured */
export function pothole(A, cx, y, w, level) {
  const g = A.g, D = 66, n = 26, bot = (u) => D * (1 - Math.pow(Math.abs(u * 2 - 1), 2.6)) * (0.88 + 0.12 * Math.sin(u * 19)) + 4 * Math.sin(u * 31) * (1 - Math.abs(u * 2 - 1)), top = (u) => level < 0 ? Math.min(bot(u), -level * D * (0.92 + 0.08 * Math.sin(u * 23))) : -level * 60 * Math.pow(Math.sin(Math.PI * u), 0.7) * (0.94 + 0.06 * Math.sin(u * 27));
  g.save(); g.beginPath(); for (let i = 0; i <= n; i++) g[i ? 'lineTo' : 'moveTo'](cx - w / 2 + w * i / n, y + bot(i / n)); g.lineTo(cx + w / 2, y - 6); g.lineTo(cx - w / 2, y - 6); g.closePath(); const q = g.createLinearGradient(0, y - 6, 0, y + D); q.addColorStop(0, '#5A4026'); q.addColorStop(1, '#1E130A'); g.fillStyle = q; if (level < 0) g.fill();
  g.beginPath(); for (let i = 0; i <= n; i++) g[i ? 'lineTo' : 'moveTo'](cx - w / 2 + w * i / n, y + top(i / n)); for (let i = n; i >= 0; i--) g.lineTo(cx - w / 2 + w * i / n, y + bot(i / n)); g.closePath(); g.clip(); g.fillStyle = '#8D7F68'; g.fillRect(cx - w / 2, y - 80, w, 160);
  for (let i = 0; i < 420; i++) { const x = cx + (rnd(i + 0.3) - 0.5) * w, b = y - 62 + rnd(i + 0.7) * 134, r = 2 + 4 * rnd(i + 0.9), v = 0.7 + 0.5 * rnd(i + 2); g.fillStyle = `rgb(${190 * v | 0},${176 * v | 0},${150 * v | 0})`; g.beginPath(); g.ellipse(x, b, r * 1.2, r * 0.85, rnd(i) * 3, 0, 7); g.fill(); g.strokeStyle = 'rgba(40,28,14,.4)'; g.lineWidth = 0.8; g.stroke(); }
  g.restore();
}
