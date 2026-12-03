/* ── u142 ── gazit/art.js — the stones of "נדבכי גזית", drawn in code and cached as sprites (the look of src/match3/art.js:
 * gradients, drafted margins, a flat boss, soft shadows). Nothing here is a claim about the Temple: a stone floor, "המחשה".
 *   const A = gazitArt(px)   px = the cell size in device pixels
 *   A.stone(hue) · A.marked() · A.rock() · A.cracked() · A.slab(i) → canvas of px×px;  A.log() → canvas of 3px×px */
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
export const rad = (g, x, y, r0, r1, stops) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
export const GOLD = [[0, '#FFF6C8'], [0.28, '#FFD75E'], [0.6, '#D89A1E'], [0.85, '#9A6410'], [1, '#FFE08A']];

/** the stone colours (light, mid, dark): sand, rose limestone, golden limestone, tekhelet-grey, grey */
export const HUES = [
  ['#FBEBC8', '#DDBB80', '#9C7844'],
  ['#F8D9C0', '#D99B78', '#94573A'],
  ['#F7EBA8', '#D9B651', '#8E6D1C'],
  ['#E0ECF4', '#9DB8CC', '#4E6F88'],
  ['#EEE7DB', '#BDAF9C', '#7C6E5C'],
];
const FAMILY_HUE = { D1: 2, I2: 0, I3: 0, I4: 3, I5: 3, O2: 1, O3: 4, R23: 4, L3: 2, L4: 1, J4: 1, V5: 3, T4: 0, S4: 2, Z4: 2 };
export const hueOf = (key) => FAMILY_HUE[key] ?? 0;

function ashlar(g, s, [l, m, d], boss = true) {
  const r = s * 0.12, p = s * 0.03;
  g.fillStyle = 'rgba(30,15,0,0.35)'; g.beginPath(); g.roundRect(p, p + s * 0.05, s - 2 * p, s - 2 * p, r); g.fill();
  g.fillStyle = lin(g, 0, 0, s, s, [[0, l], [0.55, m], [1, d]]);
  g.beginPath(); g.roundRect(p, p, s - 2 * p, s - 2 * p - s * 0.02, r); g.fill();
  // bevel: a light top-left rim and a dark bottom edge
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = Math.max(1, s * 0.035);
  g.beginPath(); g.moveTo(p + r, p + s * 0.03); g.lineTo(s - p - r, p + s * 0.03); g.stroke();
  g.strokeStyle = 'rgba(60,30,5,0.35)';
  g.beginPath(); g.moveTo(p + r * 0.6, s - p - s * 0.05); g.lineTo(s - p - r * 0.6, s - p - s * 0.05); g.stroke();
  if (boss) {
    // the drafted margin and the flat boss
    const b = s * 0.2;
    g.fillStyle = lin(g, b, b, s - b, s - b, [[0, m], [1, l]]); g.globalAlpha = 0.55;
    g.beginPath(); g.roundRect(b, b, s - 2 * b, s - 2 * b - s * 0.02, s * 0.06); g.fill(); g.globalAlpha = 1;
    g.strokeStyle = 'rgba(80,50,15,0.28)'; g.lineWidth = Math.max(1, s * 0.022);
    g.beginPath(); g.roundRect(b, b, s - 2 * b, s - 2 * b - s * 0.02, s * 0.06); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.5)';
    g.beginPath(); g.moveTo(b + s * 0.05, b); g.lineTo(s - b - s * 0.05, b); g.stroke();
    // chisel strokes on the margin
    g.strokeStyle = 'rgba(90,60,20,0.16)'; g.lineWidth = Math.max(0.6, s * 0.012);
    for (let x = s * 0.16; x < s * 0.86; x += s * 0.07) { g.beginPath(); g.moveTo(x, s * 0.08); g.lineTo(x + s * 0.01, s * 0.16); g.moveTo(x, s * 0.82); g.lineTo(x + s * 0.01, s * 0.9); g.stroke(); }
  }
}

export function gazitArt(px) {
  const S = Math.max(8, Math.round(px)), cache = new Map();
  const get = (k, f, w = S, h = S) => { if (!cache.has(k)) { const c = mk(w, h); f(c.getContext('2d'), S); cache.set(k, c); } return cache.get(k); };
  return {
    size: S,
    stone: (hue) => get('st' + hue, (g, s) => ashlar(g, s, HUES[hue])),
    ghost: () => get('gh', (g, s) => { g.globalAlpha = 0.55; ashlar(g, s, ['#FFF6D0', '#F4C94A', '#B9821A']); }),
    marked: () => get('mk', (g, s) => {
      ashlar(g, s, ['#FFF2D2', '#E9C27A', '#A9782E']);
      // the mason's mark: a gold ring with a star, glowing
      g.fillStyle = rad(g, s / 2, s / 2, 0, s * 0.42, [[0, 'rgba(255,235,140,0.9)'], [1, 'rgba(255,210,80,0)']]);
      g.beginPath(); g.arc(s / 2, s / 2, s * 0.42, 0, Math.PI * 2); g.fill();
      g.strokeStyle = lin(g, 0, 0, s, s, GOLD); g.lineWidth = s * 0.07;
      g.beginPath(); g.arc(s / 2, s / 2, s * 0.24, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#8A4E06'; g.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? s * 0.07 : s * 0.16; g.lineTo(s / 2 + Math.cos(a) * rr, s / 2 + Math.sin(a) * rr); }
      g.closePath(); g.fill();
    }),
    rock: (cracked) => get(cracked ? 'rk1' : 'rk2', (g, s) => {
      const p = s * 0.06;
      g.fillStyle = 'rgba(20,10,0,0.4)'; g.beginPath(); g.ellipse(s / 2, s * 0.58, s * 0.44, s * 0.38, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = rad(g, s * 0.38, s * 0.32, s * 0.05, s * 0.62, cracked ? [[0, '#C9C2B6'], [0.6, '#857B6D'], [1, '#4A4236']] : [[0, '#BDB6AA'], [0.55, '#6F665A'], [1, '#2E2820']]);
      g.beginPath();
      const pts = [[0.18, 0.3], [0.42, 0.1], [0.72, 0.14], [0.92, 0.38], [0.88, 0.72], [0.62, 0.9], [0.28, 0.88], [0.08, 0.62]];
      pts.forEach(([x, y], i) => (i ? g.lineTo(p + x * (s - 2 * p), p + y * (s - 2 * p)) : g.moveTo(p + x * (s - 2 * p), p + y * (s - 2 * p))));
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = s * 0.03;
      g.beginPath(); g.moveTo(s * 0.24, s * 0.3); g.lineTo(s * 0.44, s * 0.16); g.stroke();
      // facets
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.moveTo(s * 0.6, s * 0.86); g.lineTo(s * 0.86, s * 0.66); g.lineTo(s * 0.62, s * 0.56); g.closePath(); g.fill();
      if (cracked) {
        g.strokeStyle = '#1B140C'; g.lineWidth = s * 0.05; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(s * 0.46, s * 0.12); g.lineTo(s * 0.52, s * 0.36); g.lineTo(s * 0.4, s * 0.52); g.lineTo(s * 0.5, s * 0.72); g.lineTo(s * 0.44, s * 0.9); g.stroke();
        g.beginPath(); g.moveTo(s * 0.52, s * 0.36); g.lineTo(s * 0.76, s * 0.44); g.stroke();
        g.strokeStyle = 'rgba(255,200,120,0.55)'; g.lineWidth = s * 0.018;
        g.beginPath(); g.moveTo(s * 0.48, s * 0.13); g.lineTo(s * 0.54, s * 0.36); g.stroke();
      } else {
        g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = `900 ${Math.round(s * 0.26)}px Heebo,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText('×2', s * 0.62, s * 0.66);
      }
    }),
    log: () => get('log', (g, s) => {
      const w = s * 3, h = s, y0 = h * 0.16, y1 = h * 0.84;
      g.fillStyle = 'rgba(20,8,0,0.4)'; g.beginPath(); g.roundRect(s * 0.06, y0 + h * 0.06, w - s * 0.1, y1 - y0, h * 0.34); g.fill();
      g.fillStyle = lin(g, 0, y0, 0, y1, [[0, '#D08850'], [0.4, '#9A5428'], [1, '#4E250E']]);
      g.beginPath(); g.roundRect(s * 0.04, y0, w - s * 0.16, y1 - y0, h * 0.34); g.fill();
      g.strokeStyle = 'rgba(40,15,0,0.45)'; g.lineWidth = Math.max(1, s * 0.03);
      for (const f of [0.34, 0.5, 0.66]) { g.beginPath(); g.moveTo(s * 0.2, h * f); g.bezierCurveTo(w * 0.35, h * f - h * 0.05, w * 0.6, h * f + h * 0.05, w - s * 0.4, h * f); g.stroke(); }
      g.strokeStyle = 'rgba(255,220,170,0.45)'; g.beginPath(); g.moveTo(s * 0.3, y0 + h * 0.06); g.lineTo(w - s * 0.5, y0 + h * 0.06); g.stroke();
      const cx = w - s * 0.28, cy = h / 2;
      g.fillStyle = rad(g, cx, cy, 1, h * 0.36, [[0, '#F7D1A0'], [0.55, '#D99A5E'], [1, '#9C5A2A']]);
      g.beginPath(); g.ellipse(cx, cy, s * 0.2, (y1 - y0) / 2, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(120,60,20,0.55)'; g.lineWidth = Math.max(1, s * 0.02);
      for (const k of [0.3, 0.6, 0.9]) { g.beginPath(); g.ellipse(cx, cy, s * 0.2 * k, ((y1 - y0) / 2) * k, 0, 0, Math.PI * 2); g.stroke(); }
      // a cedar sprig
      g.fillStyle = '#4F8A3A'; g.beginPath(); g.ellipse(s * 0.7, y0 + h * 0.02, s * 0.16, s * 0.06, -0.4, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#6BA84E'; g.beginPath(); g.ellipse(s * 0.84, y0 - h * 0.02, s * 0.12, s * 0.05, 0.4, 0, Math.PI * 2); g.fill();
    }, S * 3, S),
    slab: (i) => get('sl' + (i % 4), (g, s) => {
      const tones = [['#6E5A47', '#5A4836'], ['#665241', '#534231'], ['#735E49', '#5E4B39'], ['#6A5644', '#57452F']][i % 4];
      g.fillStyle = lin(g, 0, 0, s, s, [[0, tones[0]], [1, tones[1]]]); g.fillRect(0, 0, s, s);
      g.fillStyle = 'rgba(255,240,210,0.05)';
      for (let k = 0; k < 6; k++) { const x = ((k * 37 + i * 13) % 97) / 97 * s, y = ((k * 53 + i * 29) % 89) / 89 * s; g.beginPath(); g.arc(x, y, s * 0.04, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = 'rgba(20,10,0,0.45)'; g.lineWidth = Math.max(1, s * 0.04); g.strokeRect(0, 0, s, s);
      g.strokeStyle = 'rgba(255,235,200,0.08)'; g.lineWidth = Math.max(1, s * 0.02);
      g.beginPath(); g.moveTo(s * 0.06, s * 0.06); g.lineTo(s * 0.94, s * 0.06); g.stroke();
    }),
  };
}
