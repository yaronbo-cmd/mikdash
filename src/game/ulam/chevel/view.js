/* ── u142 ── chevel/view.js — "חבל המידה": the screen (docs/specs/mischakei-beinayim-he.md v4 §5.1). Top-down, Paper.io 2's look:
 *  · the plaza: a limestone floor with slabs and a stone rim, pillars as columns, the wall as ashlar, stumbling stones as rocks
 *    (pre-drawn once); every kohen's land drawn as smooth rounded shapes (marching squares → closed loops → quadratic curves; the
 *    cells never show), with a darker lip under it; tekhelet for me, argaman / scarlet / gold / green (and copper for a fifth) for the
 *    computer kohanim, each with a small character icon above him; the open trail drawn as a twisted rope.
 *  · a closing: the land fills in a WAVE from the closing point (sparks on its front), a sound hook and "+3%".
 *  · the HUD: the big percent with its bar and marks at 25 / 50 / 75 / 100 (and the level's three goals as flags), small stamps
 *    "רגיל הושג" / "טוב הושג" / "מושלם הושג" that never stop the game; the pause menu (המשך · סיים ושמור · יציאה).
 *  · touch: the LEFT thumb a floating stick (any angle); a touch on the RIGHT side toggles two zoom levels. Mouse drag and the arrow
 *    keys / WASD work too.
 *  · the end: caught → the rope tears, nobody is hurt: "חוזר למדוד מחדש"; 100% → full screen "כל הרחבה שלך!".
 */
import { makeChevel, N, CEN, RAD, DT, gradeOf } from './model.js';
import { levelOf, GROUP_NEW, CH_HE } from './levels.js';

export const PAL = [
  { name: 'תכלת', main: '#2F78D0', light: '#8CC4FF', dark: '#16457F', rope: '#A9D3FF' },
  { name: 'ארגמן', main: '#8F2A7E', light: '#E08ED3', dark: '#561550', rope: '#E7A6DC' },
  { name: 'תולעת שני', main: '#D0352A', light: '#FF9A8A', dark: '#82170F', rope: '#FFB0A3' },
  { name: 'זהב', main: '#E0A11E', light: '#FFE08A', dark: '#94600C', rope: '#FFE9A8' },
  { name: 'ירוק', main: '#3C9A45', light: '#A2E6A6', dark: '#1D5A24', rope: '#BDEFC0' },
  { name: 'נחושת', main: '#B5652B', light: '#F2B27E', dark: '#6A3612', rope: '#F6C9A2' },
];
const GRADE_HE = { ok: 'רגיל', good: 'טוב', perfect: 'מושלם', fail: 'עוד לא' };
const OLD_STAMP = false;   // ── u142 review round 1 ── the small stamp is replaced by gradeMoment (the flag's sparks, the pulse, the ribbon)

// ── smooth land outlines: marching squares on the cell centres, chained into loops, drawn with quadratic curves ──
const W2 = 2 * N + 6;
const KEYS = W2 * W2;
const adjA = new Int32Array(KEYS), adjB = new Int32Array(KEYS), seen = new Uint8Array(KEYS);
const key = (x2, y2) => (y2 + 2) * W2 + (x2 + 2);
/** a Path2D (cell units) of the cells where mask(c) is true; loops never cross, so fill it 'evenodd' */
export function landPath(mask, n = N) {
  adjA.fill(-1); adjB.fill(-1); seen.fill(0);
  const v = (i, j) => (i < 0 || j < 0 || i >= n || j >= n ? 0 : mask(j * n + i) ? 1 : 0);
  const link = (a, b) => {
    if (adjA[a] < 0) adjA[a] = b; else adjB[a] = b;
    if (adjA[b] < 0) adjA[b] = a; else adjB[b] = a;
  };
  const starts = [];
  for (let j = -1; j < n; j++) {
    let a = v(-1, j), d = v(-1, j + 1);
    for (let i = -1; i < n; i++) {
      const b = v(i + 1, j), c = v(i + 1, j + 1);
      const idx = a * 8 + b * 4 + c * 2 + d;
      if (idx && idx !== 15) {
        const T = key(2 * i + 2, 2 * j + 1), R = key(2 * i + 3, 2 * j + 2), B = key(2 * i + 2, 2 * j + 3), L = key(2 * i + 1, 2 * j + 2);
        switch (idx) {
          case 1: link(L, B); break; case 2: link(B, R); break; case 3: link(L, R); break; case 4: link(T, R); break;
          case 5: link(T, R); link(L, B); break; case 6: link(T, B); break; case 7: link(T, L); break; case 8: link(T, L); break;
          case 9: link(T, B); break; case 10: link(T, L); link(B, R); break; case 11: link(T, R); break; case 12: link(L, R); break;
          case 13: link(B, R); break; case 14: link(L, B); break;
        }
        starts.push(T, L);
      }
      a = b; d = c;
    }
  }
  const p = new Path2D();
  const X = (k) => ((k % W2) - 2) / 2, Y = (k) => (((k / W2) | 0) - 2) / 2;
  const pts = [];
  for (const s of starts) {
    if (adjA[s] < 0 || seen[s]) continue;
    pts.length = 0;
    let prev = -1, cur = s;
    for (let guard = 0; guard < 40000; guard++) {
      seen[cur] = 1; pts.push(cur);
      const nx = adjA[cur] !== prev ? adjA[cur] : adjB[cur];
      prev = cur; cur = nx;
      if (cur < 0 || cur === s) break;
    }
    const m = pts.length;
    if (m < 3) continue;
    // three rounds of smoothing (¼, ½, ¼) take the stair-steps and notches away; then quadratic curves through the midpoints
    let xs = pts.map(X), ys = pts.map(Y);
    for (let it = 0; it < 3; it++) {
      const nx = new Array(m), ny = new Array(m);
      for (let i = 0; i < m; i++) {
        const a = (i + m - 1) % m, b = (i + 1) % m;
        nx[i] = (xs[a] + 2 * xs[i] + xs[b]) / 4; ny[i] = (ys[a] + 2 * ys[i] + ys[b]) / 4;
      }
      xs = nx; ys = ny;
    }
    const mx = (i, j) => (xs[i % m] + xs[j % m]) / 2, my = (i, j) => (ys[i % m] + ys[j % m]) / 2;
    p.moveTo(mx(0, 1), my(0, 1));
    for (let i = 1; i <= m; i++) p.quadraticCurveTo(xs[i % m], ys[i % m], mx(i, i + 1), my(i, i + 1));
    p.closePath();
  }
  return p;
}

// ── the pre-drawn layers: the floor, and the obstacles over the land ──
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) / 4294967296; };
function drawFloor(map, S) {
  const cv = mkCanvas(N * S, N * S), g = cv.getContext('2d');
  g.scale(S, S);
  // outside the plaza: dark earth with olive tufts
  const out = g.createRadialGradient(CEN, CEN, RAD * 0.8, CEN, CEN, RAD * 1.5);
  out.addColorStop(0, '#6B5232'); out.addColorStop(1, '#2C2013');
  g.fillStyle = out; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 220; i++) {
    const x = hash(i, 7) * N, y = hash(i, 11) * N;
    if ((x - CEN) ** 2 + (y - CEN) ** 2 < (RAD + 1) ** 2) continue;
    g.fillStyle = `rgba(${90 + hash(i, 3) * 40 | 0},${110 + hash(i, 5) * 40 | 0},50,0.45)`;
    g.beginPath(); g.ellipse(x, y, 0.5 + hash(i, 9), 0.3 + hash(i, 13) * 0.5, hash(i, 17) * 3, 0, Math.PI * 2); g.fill();
  }
  // the rim's shadow, then the plaza
  g.save(); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 1.6 * S; g.shadowOffsetY = 0.5 * S;
  g.fillStyle = '#C9A86C'; g.beginPath(); g.arc(CEN, CEN, RAD + 0.7, 0, Math.PI * 2); g.fill(); g.restore();
  const rimG = g.createRadialGradient(CEN, CEN - 10, RAD - 4, CEN, CEN, RAD + 1);
  rimG.addColorStop(0, '#F6E2A6'); rimG.addColorStop(0.6, '#D6AE5E'); rimG.addColorStop(1, '#8E6526');
  g.fillStyle = rimG; g.beginPath(); g.arc(CEN, CEN, RAD + 0.7, 0, Math.PI * 2); g.fill();
  g.save(); g.beginPath(); g.arc(CEN, CEN, RAD, 0, Math.PI * 2); g.clip();
  const base = g.createRadialGradient(CEN - 10, CEN - 14, 4, CEN, CEN, RAD);
  base.addColorStop(0, '#FBF1DA'); base.addColorStop(0.7, '#EBDCB8'); base.addColorStop(1, '#D8C399');
  g.fillStyle = base; g.fillRect(0, 0, N, N);
  // slabs of 6 cells, rows offset by half a slab
  const SL = 6;
  for (let r = 0; r < N / SL + 1; r++) for (let q = -1; q < N / SL + 1; q++) {
    const x = q * SL + (r % 2 ? SL / 2 : 0), y = r * SL, t = hash(q + 50, r + 50);
    g.fillStyle = t < 0.5 ? `rgba(255,250,235,${0.08 + t * 0.2})` : `rgba(150,120,70,${(t - 0.5) * 0.14})`;
    g.fillRect(x + 0.08, y + 0.08, SL - 0.16, SL - 0.16);
  }
  g.strokeStyle = 'rgba(120,92,52,0.22)'; g.lineWidth = 0.12;
  for (let r = 0; r <= N / SL + 1; r++) {
    g.beginPath(); g.moveTo(0, r * SL); g.lineTo(N, r * SL); g.stroke();
    for (let q = -1; q < N / SL + 1; q++) { const x = q * SL + (r % 2 ? SL / 2 : 0); g.beginPath(); g.moveTo(x, r * SL); g.lineTo(x, r * SL + SL); g.stroke(); }
  }
  // a faint compass rose of measuring lines in the middle (an illustration of measuring with rope and reed)
  g.strokeStyle = 'rgba(160,120,50,0.16)'; g.lineWidth = 0.25;
  for (const rr of [12, 24, 36]) { g.beginPath(); g.arc(CEN, CEN, rr, 0, Math.PI * 2); g.stroke(); }
  g.restore();
  // the rim's inner line
  g.strokeStyle = 'rgba(255,248,220,0.7)'; g.lineWidth = 0.18; g.beginPath(); g.arc(CEN, CEN, RAD - 0.05, 0, Math.PI * 2); g.stroke();
  return cv;
}
function drawObstacles(map, lv, S) {
  const cv = mkCanvas(N * S, N * S), g = cv.getContext('2d');
  g.scale(S, S);
  const { blocked, inPlaza } = map;
  // the wall: runs of blocked cells on rows 48–49 that are not pillars
  if (lv.wall) {
    let x = 0;
    while (x < N) {
      if (!(blocked[48 * N + x] && inPlaza[48 * N + x]) || (x >= lv.wall.gap[0] && x <= lv.wall.gap[1])) { x++; continue; }
      let x1 = x;
      while (x1 + 1 < N && blocked[48 * N + x1 + 1] && inPlaza[48 * N + x1 + 1] && !(x1 + 1 >= lv.wall.gap[0] && x1 + 1 <= lv.wall.gap[1])) x1++;
      const y0 = 48, w = x1 + 1 - x;
      g.save(); g.shadowColor = 'rgba(30,15,0,0.5)'; g.shadowBlur = 0.8 * S; g.shadowOffsetY = 0.5 * S;
      g.fillStyle = '#8E7448'; g.beginPath(); g.roundRect(x + 0.05, y0 + 0.1, w - 0.1, 2.3, 0.35); g.fill(); g.restore();
      const top = g.createLinearGradient(0, y0 - 0.5, 0, y0 + 1.6);
      top.addColorStop(0, '#FFF3D2'); top.addColorStop(1, '#D9BF8A');
      g.fillStyle = top; g.beginPath(); g.roundRect(x + 0.05, y0 - 0.45, w - 0.1, 2.0, 0.35); g.fill();
      g.strokeStyle = 'rgba(110,80,40,0.45)'; g.lineWidth = 0.1;
      for (let q = x + 2; q < x1 + 1; q += 2.4) { g.beginPath(); g.moveTo(q, y0 - 0.4); g.lineTo(q, y0 + 0.55); g.stroke(); g.beginPath(); g.moveTo(q + 1.2, y0 + 0.55); g.lineTo(q + 1.2, y0 + 1.5); g.stroke(); }
      g.beginPath(); g.moveTo(x + 0.2, y0 + 0.55); g.lineTo(x1 + 0.8, y0 + 0.55); g.stroke();
      x = x1 + 1;
    }
  }
  for (const [px, py] of lv.pillars || []) {
    const cx = px + 0.5, cy = py + 0.5;
    g.fillStyle = 'rgba(40,22,5,0.35)'; g.beginPath(); g.ellipse(cx + 0.5, cy + 1.0, 2.7, 2.0, 0, 0, Math.PI * 2); g.fill();
    const body = g.createRadialGradient(cx - 0.9, cy - 1.2, 0.3, cx, cy, 2.7);
    body.addColorStop(0, '#FFF8E2'); body.addColorStop(0.55, '#E3CB98'); body.addColorStop(1, '#A7864E');
    g.fillStyle = body; g.beginPath(); g.arc(cx, cy, 2.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#C99A3A'; g.lineWidth = 0.28; g.beginPath(); g.arc(cx, cy, 2.25, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(255,240,200,0.8)'; g.lineWidth = 0.12; g.beginPath(); g.arc(cx, cy, 1.4, Math.PI * 1.05, Math.PI * 1.75); g.stroke();
    g.fillStyle = 'rgba(150,110,50,0.35)';
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; g.beginPath(); g.arc(cx + Math.cos(a) * 1.75, cy + Math.sin(a) * 1.75, 0.18, 0, Math.PI * 2); g.fill(); }
  }
  for (const [sx, sy] of map.stones) {
    const cx = sx + 0.5, cy = sy + 0.5;
    g.fillStyle = 'rgba(30,20,10,0.35)'; g.beginPath(); g.ellipse(cx + 0.15, cy + 0.3, 0.75, 0.45, 0, 0, Math.PI * 2); g.fill();
    const st = g.createRadialGradient(cx - 0.25, cy - 0.3, 0.05, cx, cy, 0.8);
    st.addColorStop(0, '#D9D2C4'); st.addColorStop(0.6, '#8C8172'); st.addColorStop(1, '#4E463C');
    g.fillStyle = st; g.beginPath();
    g.moveTo(cx - 0.7, cy + 0.1); g.quadraticCurveTo(cx - 0.6, cy - 0.6, cx - 0.05, cy - 0.62); g.quadraticCurveTo(cx + 0.7, cy - 0.5, cx + 0.68, cy + 0.05);
    g.quadraticCurveTo(cx + 0.6, cy + 0.55, cx, cy + 0.5); g.quadraticCurveTo(cx - 0.65, cy + 0.5, cx - 0.7, cy + 0.1); g.fill();
    g.strokeStyle = 'rgba(255,200,80,0.55)'; g.lineWidth = 0.08; g.beginPath(); g.arc(cx, cy, 0.95, 0, Math.PI * 2); g.stroke();
  }
  return cv;
}

// ── the figures ──
function drawIcon(g, ch, x, y, r) {
  // a round badge above the kohen: זהיר = a shield, חמדן = a gem, צייד = an eye
  g.save();
  g.fillStyle = 'rgba(255,250,235,0.95)'; g.strokeStyle = 'rgba(60,35,10,0.55)'; g.lineWidth = r * 0.14;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - r * 0.25, y + r * 0.92); g.lineTo(x, y + r * 1.35); g.lineTo(x + r * 0.25, y + r * 0.92); g.fillStyle = 'rgba(255,250,235,0.95)'; g.fill();
  if (ch === 'z') {
    g.fillStyle = '#3E7FC4'; g.beginPath();
    g.moveTo(x, y - r * 0.62); g.lineTo(x + r * 0.5, y - r * 0.4); g.quadraticCurveTo(x + r * 0.5, y + r * 0.35, x, y + r * 0.65);
    g.quadraticCurveTo(x - r * 0.5, y + r * 0.35, x - r * 0.5, y - r * 0.4); g.closePath(); g.fill();
    g.strokeStyle = '#FFFFFF'; g.lineWidth = r * 0.1; g.beginPath(); g.moveTo(x, y - r * 0.4); g.lineTo(x, y + r * 0.42); g.stroke();
  } else if (ch === 'h') {
    g.fillStyle = '#E0A11E'; g.beginPath();
    g.moveTo(x - r * 0.55, y - r * 0.15); g.lineTo(x - r * 0.3, y - r * 0.5); g.lineTo(x + r * 0.3, y - r * 0.5); g.lineTo(x + r * 0.55, y - r * 0.15); g.lineTo(x, y + r * 0.6); g.closePath(); g.fill();
    g.strokeStyle = '#FFF3C4'; g.lineWidth = r * 0.08; g.beginPath(); g.moveTo(x - r * 0.55, y - r * 0.15); g.lineTo(x + r * 0.55, y - r * 0.15); g.stroke();
  } else if (ch === 'c') {
    g.fillStyle = '#C0392B'; g.beginPath(); g.ellipse(x, y, r * 0.62, r * 0.36, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y, r * 0.25, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2A1606'; g.beginPath(); g.arc(x, y, r * 0.13, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}
/** ── u142 review round 1 ── a small red "!" badge (danger), pulsing */
function drawBang(g, x, y, r, t) {
  const s = 1 + 0.12 * Math.sin(t * 16);
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#5A0E06'; g.beginPath(); g.arc(0, r * 0.08, r * 1.08, 0, Math.PI * 2); g.fill();
  const gr = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  gr.addColorStop(0, '#FF9A7A'); gr.addColorStop(0.6, '#E0241A'); gr.addColorStop(1, '#9A0F08');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#FFE08A'; g.lineWidth = r * 0.16; g.stroke();
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(-r * 0.14, -r * 0.62, r * 0.28, r * 0.74, r * 0.1); g.fill();
  g.beginPath(); g.arc(0, r * 0.42, r * 0.16, 0, Math.PI * 2); g.fill();
  g.restore();
}
function drawKohen(g, k, P, t, me, size = 1.3) {
  const x = k.x, y = k.y, a = k.a, r = 0.95, big = size / r;   // drawn at r 0.95 and scaled to a radius of 1.3 cells
  g.save(); g.translate(x, y); g.scale(big, big); g.translate(-x, -y);
  g.save();
  g.fillStyle = 'rgba(30,15,0,0.32)'; g.beginPath(); g.ellipse(x + 0.2, y + 0.45, r * 1.05, r * 0.75, 0, 0, Math.PI * 2); g.fill();
  g.translate(x, y); g.rotate(a);
  // the walking hands: holding the rope and the reed
  const sw = Math.sin(t * 14) * 0.18;
  g.fillStyle = '#F2C79A'; g.strokeStyle = 'rgba(90,50,20,0.5)'; g.lineWidth = 0.06;
  g.beginPath(); g.arc(0.35 + sw, -0.82, 0.24, 0, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.arc(0.35 - sw, 0.82, 0.24, 0, Math.PI * 2); g.fill(); g.stroke();
  // the reed (קנה המידה) in the right hand
  g.strokeStyle = '#B98A3E'; g.lineWidth = 0.14; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0.35 - sw - 0.9, 0.9); g.lineTo(0.35 - sw + 0.9, 0.86); g.stroke();
  // the linen robe
  const body = g.createRadialGradient(-0.25, -0.25, 0.1, 0, 0, r);
  body.addColorStop(0, '#FFFFFF'); body.addColorStop(0.7, '#F1EBDD'); body.addColorStop(1, '#C9BFA8');
  g.fillStyle = body; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  // the sash in the kohen's colour
  g.strokeStyle = P.main; g.lineWidth = 0.26; g.beginPath(); g.arc(0, 0, r * 0.72, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = P.light; g.lineWidth = 0.08; g.beginPath(); g.arc(0, 0, r * 0.72, -2.2, -0.6); g.stroke();
  // the head with the turban
  const hd = g.createRadialGradient(0.05, -0.12, 0.05, 0.12, 0, 0.5);
  hd.addColorStop(0, '#FFFFFF'); hd.addColorStop(1, '#D8D0BE');
  g.fillStyle = hd; g.beginPath(); g.arc(0.12, 0, 0.46, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(150,135,105,0.6)'; g.lineWidth = 0.05;
  g.beginPath(); g.arc(0.12, 0, 0.32, 0, Math.PI * 2); g.stroke();
  g.restore();
  if (me) {
    g.save(); g.strokeStyle = P.light; g.globalAlpha = 0.55 + 0.25 * Math.sin(t * 5); g.lineWidth = 0.14;
    g.beginPath(); g.arc(x, y, 0.95 + 0.35, 0, Math.PI * 2); g.stroke(); g.restore();
  }
  g.restore();
}
function drawRope(g, pts, hx, hy, P, t, mine = 0, warn = 0) {
  if (!pts.length) return;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (mine) {
    // ── u142 review round 1 ── MY open rope stands out against the floor: a dark outline, a soft glow, a bright core that pulses
    // gently; in danger (warn 0…1) it flashes red-gold
    const path = new Path2D();
    path.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) { const mx = (pts[i - 1][0] + pts[i][0]) / 2, my = (pts[i - 1][1] + pts[i][1]) / 2; path.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], mx, my); }
    path.lineTo(hx, hy);
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.5);
    const flash = warn > 0 && Math.floor(t * 10) % 2 === 0;
    g.strokeStyle = 'rgba(20,10,0,0.35)'; g.lineWidth = 1.25; g.save(); g.translate(0.14, 0.26); g.stroke(path); g.restore();
    g.save(); g.shadowColor = warn > 0 ? 'rgba(255,80,40,0.95)' : `rgba(120,200,255,${0.55 + 0.35 * pulse})`; g.shadowBlur = 14 + 10 * pulse;
    g.strokeStyle = warn > 0 ? '#5A0E06' : '#071A38'; g.lineWidth = 1.3; g.stroke(path); g.restore();
    g.strokeStyle = warn > 0 ? (flash ? '#FF3B2A' : '#FFD24A') : P.main; g.lineWidth = 0.95; g.stroke(path);
    g.strokeStyle = warn > 0 ? (flash ? '#FFE28A' : '#FF6A3A') : '#E6F4FF'; g.lineWidth = 0.42 + 0.12 * pulse; g.stroke(path);
    g.setLineDash([0.3, 0.32]); g.lineDashOffset = -t * 1.6; g.globalAlpha = 0.6;
    g.strokeStyle = warn > 0 ? '#FFFFFF' : P.light; g.lineWidth = 0.42; g.stroke(path);
    g.restore();
    return;
  }
  const path = new Path2D();
  path.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const mx = (pts[i - 1][0] + pts[i][0]) / 2, my = (pts[i - 1][1] + pts[i][1]) / 2;
    path.quadraticCurveTo(pts[i - 1][0], pts[i - 1][1], mx, my);
  }
  path.lineTo(hx, hy);
  g.strokeStyle = 'rgba(40,20,5,0.28)'; g.lineWidth = 0.75; g.save(); g.translate(0.12, 0.22); g.stroke(path); g.restore();
  g.strokeStyle = P.dark; g.lineWidth = 0.78; g.stroke(path);
  g.strokeStyle = P.rope; g.lineWidth = 0.56; g.stroke(path);
  // the twist of the rope
  g.setLineDash([0.22, 0.26]); g.lineDashOffset = -t * 1.2;
  g.strokeStyle = P.main; g.lineWidth = 0.56; g.globalAlpha = 0.55; g.stroke(path);
  g.setLineDash([]); g.globalAlpha = 0.7; g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 0.08; g.stroke(path);
  g.restore();
}

// ── the screen's CSS ──
const CSS = `
.chv{position:absolute;inset:0;overflow:hidden;direction:rtl;background:#2C2013;font-family:"Heebo",system-ui,sans-serif;color:#FFF6E4;
 -webkit-user-select:none;user-select:none;touch-action:none;-webkit-tap-highlight-color:transparent}
.chv canvas.chv-cv{position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none}
.chv-hud{position:absolute;inset:0;pointer-events:none;z-index:2}
.chv-top{position:absolute;top:calc(env(safe-area-inset-top,0px) + 6px);left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;width:min(46vw,380px)}
.chv-pct{font:900 clamp(30px,8.4vh,50px)/1 "Frank Ruhl Libre","Heebo",serif;color:#FFFFFF;text-shadow:0 3px 0 #16457F,0 0 14px rgba(70,150,255,.75),0 2px 6px rgba(0,0,0,.6);direction:ltr;transition:transform .15s}
.chv-pct.bump{transform:scale(1.18)}
.chv-pct small{font-size:.55em;margin-inline-start:1px}
.chv-bar{position:relative;width:100%;height:14px;margin-top:4px;border-radius:7px;background:rgba(20,10,2,.55);box-shadow:inset 0 1px 3px rgba(0,0,0,.6),0 0 0 2px rgba(255,226,160,.55);direction:ltr}
.chv-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:7px;background:linear-gradient(90deg,#1F5FB0,#5EA8FF 70%,#C8E6FF);width:0;transition:width .35s}
.chv-bar u{position:absolute;top:0;bottom:0;width:3px;margin-left:-1.5px;background:rgba(255,255,255,.65);border-radius:2px}
.chv-bar b{position:absolute;top:-3px;bottom:-3px;width:2px;margin-left:-1px;background:rgba(255,236,190,.85)}
.chv-bar b span{position:absolute;top:2px;right:4px;font:800 9px/1 "Heebo",sans-serif;color:rgba(255,240,210,.85);text-shadow:0 1px 1px #000}
.chv-flags{position:relative;width:100%;height:20px;direction:ltr;margin-top:1px}
.chv-flag{position:absolute;top:13px;transform:translateX(-50%);font:800 10px/1 "Heebo",sans-serif;padding:2px 5px;border-radius:7px;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.5)}
.chv-flag::before{content:"";position:absolute;left:50%;top:-6px;margin-left:-4px;border:4px solid transparent;border-bottom-color:inherit}
.chv-flag.ok{background:#C98A4B;color:#2A1404;border-color:#C98A4B}.chv-flag.good{background:#D9E2EA;color:#22303C;border-color:#D9E2EA}.chv-flag.perfect{background:#FFD24A;color:#4A2A00;border-color:#FFD24A}
.chv-flag.on{outline:2px solid #FFF;animation:chvflag .5s ease-out}
@keyframes chvflag{50%{transform:translateX(-50%) scale(1.3)}}
.chv-lv{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);right:calc(env(safe-area-inset-right,0px) + 10px);text-align:right;font:900 17px/1.1 "Frank Ruhl Libre","Heebo",serif;text-shadow:0 2px 3px rgba(0,0,0,.7)}
.chv-lv small{display:block;font:600 11px "Heebo",sans-serif;opacity:.9}
.chv-board{margin-top:6px;display:flex;flex-direction:column;gap:3px;font:700 12px/1 "Heebo",sans-serif}
.chv-board div{display:flex;align-items:center;gap:5px;background:rgba(20,10,2,.5);border-radius:9px;padding:3px 7px 3px 6px;min-width:76px}
.chv-board div.me{background:rgba(22,69,127,.85);box-shadow:0 0 0 1px #8CC4FF}
.chv-board i{width:10px;height:10px;border-radius:50%;box-shadow:0 0 0 1.5px rgba(255,255,255,.7)}
.chv-board span{flex:1}
.chv-btn{pointer-events:auto;position:absolute;top:calc(env(safe-area-inset-top,0px) + 6px);left:calc(env(safe-area-inset-left,0px) + 8px);width:48px;height:48px;border-radius:16px;
 border:1px solid rgba(255,226,160,.6);background:linear-gradient(#6E4822,#3D230E);color:#FFF1D0;font:900 18px "Heebo",sans-serif;box-shadow:0 3px 0 rgba(0,0,0,.4);cursor:pointer}
.chv-zoom{position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);right:calc(env(safe-area-inset-right,0px) + 14px);width:48px;height:48px;border-radius:50%;
 background:rgba(20,10,2,.42);border:2px solid rgba(255,236,190,.55);display:flex;align-items:center;justify-content:center;font:900 22px/1 "Heebo",sans-serif;color:#FFF1D0}
.chv-hint{position:absolute;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);left:50%;transform:translateX(-50%);background:rgba(20,10,2,.6);border-radius:14px;padding:6px 14px;
 font:700 14px/1.3 "Heebo",sans-serif;text-align:center;transition:opacity .6s;white-space:nowrap}
.chv-stamp{position:absolute;top:30%;left:50%;transform:translate(-50%,-50%) rotate(-8deg);padding:8px 20px;border-radius:14px;font:900 clamp(20px,5.6vh,30px)/1.1 "Frank Ruhl Libre","Heebo",serif;
 border:4px solid currentColor;background:rgba(255,250,235,.92);box-shadow:0 6px 20px rgba(0,0,0,.45);animation:chvstamp 1.9s ease-out forwards;white-space:nowrap}
.chv-stamp.ok{color:#9A5A1E}.chv-stamp.good{color:#4F6273}.chv-stamp.perfect{color:#C88400;background:linear-gradient(#FFF8D6,#FFE48A)}
@keyframes chvstamp{0%{opacity:0;transform:translate(-50%,-50%) rotate(-8deg) scale(2.4)}12%{opacity:1;transform:translate(-50%,-50%) rotate(-8deg) scale(.92)}20%{transform:translate(-50%,-50%) rotate(-8deg) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-62%) rotate(-8deg) scale(1)}}
.chv-wrap{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:rgba(12,6,0,.55);padding:10px;box-sizing:border-box;animation:chvin .25s ease-out;pointer-events:auto}
@keyframes chvin{from{opacity:0}to{opacity:1}}
.chv-card{width:100%;max-width:400px;max-height:100%;overflow:auto;box-sizing:border-box;background:linear-gradient(#FFF8E8,#F0DBB0);color:#3A220C;border-radius:22px;
 padding:12px 16px 12px;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.55),inset 0 0 0 2px #D8AB58}
.chv-card h2{font:900 24px/1.15 "Frank Ruhl Libre","Heebo",serif;margin:0 0 4px;color:#5A300A}
.chv-card p{font:500 14px/1.4 "Heebo",sans-serif;margin:4px 0}
.chv-card .src{font-size:11.5px;opacity:.75}
.chv-goals{display:flex;gap:6px;justify-content:center;margin:8px 0 4px}
.chv-goals div{flex:1;border-radius:12px;padding:5px 4px;font:800 13px/1.2 "Heebo",sans-serif;box-shadow:inset 0 0 0 2px rgba(0,0,0,.12)}
.chv-goals b{display:block;font:900 21px/1.1 "Frank Ruhl Libre",serif}
.chv-goals .ok{background:#F0C597}.chv-goals .good{background:#E4EBF1}.chv-goals .perfect{background:#FFE07A}
.chv-row{display:flex;gap:8px;margin-top:10px}
.chv-cta{flex:1.6;min-height:52px;border:0;border-radius:16px;background:linear-gradient(#FFD569,#DF951A);color:#452300;font:900 19px "Heebo",sans-serif;box-shadow:0 4px 0 #94580C;cursor:pointer}
.chv-sec{flex:1;min-height:52px;border-radius:14px;border:2px solid #C8964A;background:transparent;color:#5A300A;font:800 16px "Heebo",sans-serif;cursor:pointer}
.chv-cta:focus-visible,.chv-sec:focus-visible,.chv-btn:focus-visible{outline:3px solid #2F78D0;outline-offset:2px}
.chv-col{display:flex;flex-direction:column;gap:8px;margin-top:8px}
.chv-col .chv-cta,.chv-col .chv-sec{flex:none;width:100%}
.chv-peak{font:900 40px/1 "Frank Ruhl Libre",serif;color:#16457F;direction:ltr;margin:4px 0}
.chv-gr{display:inline-block;border-radius:10px;padding:3px 12px;font:900 17px "Heebo",sans-serif;margin-bottom:2px}
.chv-gr.ok{background:#F0C597}.chv-gr.good{background:#DDE6EE}.chv-gr.perfect{background:#FFD24A}.chv-gr.fail{background:#E8DCC4}
.chv-full{position:absolute;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:auto;
 background:radial-gradient(circle at 50% 45%,rgba(140,196,255,.95),rgba(47,120,208,.96) 45%,rgba(14,40,80,.98));animation:chvin .4s ease-out}
.chv-full h1{font:900 clamp(34px,11vh,72px)/1.1 "Frank Ruhl Libre","Heebo",serif;margin:0;color:#FFF;text-shadow:0 4px 0 #0E2850,0 0 30px #FFE9A0;animation:chvbig 1s cubic-bezier(.2,1.6,.4,1) both}
@keyframes chvbig{from{transform:scale(.2) rotate(-6deg);opacity:0}to{transform:none;opacity:1}}
.chv-full .rays{position:absolute;inset:-50%;background:repeating-conic-gradient(rgba(255,236,160,.22) 0 8deg,transparent 8deg 20deg);animation:chvspin 12s linear infinite;pointer-events:none}
@keyframes chvspin{to{transform:rotate(360deg)}}
.chv-full .chv-cta{flex:none;width:220px;margin-top:22px;position:relative}
.chv-cut{position:absolute;left:50%;top:22%;transform:translateX(-50%);background:rgba(255,250,235,.95);color:#5A300A;border-radius:14px;padding:6px 14px;font:800 15px "Heebo",sans-serif;
 box-shadow:0 4px 14px rgba(0,0,0,.4);animation:chvstamp 1.6s ease-out forwards;white-space:nowrap}
/* ── u142 review round 1 ── the grade moment: the ribbon across the top, the percent's pulse, the flag's burst */
.chv-ribbon{position:absolute;top:calc(env(safe-area-inset-top,0px) + max(118px,25vh));left:0;right:0;display:flex;justify-content:center;pointer-events:none;animation:chvrib 1.35s cubic-bezier(.2,.9,.3,1) forwards}
.chv-ribbon span{position:relative;padding:6px 44px;font:900 clamp(20px,6vh,30px)/1.1 "Frank Ruhl Libre","Heebo",serif;color:#4A2A00;white-space:nowrap;
 background:linear-gradient(180deg,#FFF6C8,#FFD24A 55%,#E0A11E);box-shadow:0 6px 18px rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.8);clip-path:polygon(0 0,100% 0,96% 50%,100% 100%,0 100%,4% 50%);text-shadow:0 1px 0 rgba(255,255,255,.6)}
.chv-ribbon.good span{background:linear-gradient(180deg,#FFFFFF,#D9E2EA 55%,#9FB2C4);color:#22303C}
.chv-ribbon.ok span{background:linear-gradient(180deg,#FFE2C2,#F0C597 55%,#C98A4B);color:#2A1404}
@keyframes chvrib{0%{transform:translateX(110%)}22%{transform:translateX(0)}78%{transform:translateX(0);opacity:1}100%{transform:translateX(-110%);opacity:.6}}
.chv-pct.gpulse{animation:chvgp 1.2s ease-out;transform-origin:50% 0}
.chv-pct.gpulse.g-perfect{color:#FFE9A0}
@keyframes chvgp{0%{transform:scale(1)}15%{transform:scale(1.45)}30%{transform:scale(1.05)}45%{transform:scale(1.28)}65%{transform:scale(1)}100%{transform:scale(1)}}
.chv-flag.burst{animation:chvburst .9s cubic-bezier(.2,1.6,.4,1)}
@keyframes chvburst{0%{transform:translateX(-50%) scale(1)}25%{transform:translateX(-50%) scale(1.8);box-shadow:0 0 0 4px #FFF,0 0 24px 8px #FFD24A}100%{transform:translateX(-50%) scale(1.15);box-shadow:0 0 0 2px #FFF,0 0 10px 2px #FFD24A}}
.chv-flag.on{transform:translateX(-50%) scale(1.15)}
.chv-flags.stag{height:32px}.chv-flag.low{top:26px}.chv-flag.low::before{top:-19px;border-width:4px;border-bottom-width:17px}
/* ── u142 review round 1 ── small screens (640×360): a compact leaderboard (it stays in the top corner, off the player), a smaller
   percent block and zoom button */
@media (max-height:400px){
 .chv-pct{font-size:clamp(26px,8vh,34px)}
 .chv-top{width:min(40vw,300px)}
 .chv-lv{font-size:14px}.chv-lv small{font-size:10px}
 .chv-board{gap:2px;font-size:10.5px;margin-top:3px}
 .chv-board div{min-width:64px;padding:2px 6px 2px 5px}
 .chv-board div.more{display:none}
 .chv-zoom{width:44px;height:44px;font-size:20px;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);right:calc(env(safe-area-inset-right,0px) + 8px)}
}
`;

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

/**
 * playChevel({ root, level, seed, sfx, haptic }) → Promise<{ end: 'caught'|'full'|'saved'|'quit', peak, pct, grade, stats }>
 * The game's own screen; leaves root as it found it.
 */
export function playChevel({ root, level = 1, seed, sfx = () => {}, haptic = () => {} }) {
  return new Promise((resolve) => {
    const lv = levelOf(level);
    const S = (k) => { try { sfx(k); } catch (e) { /* a hook never breaks the game */ } };
    const H = (ms) => { try { haptic(ms); } catch (e) { /* idem */ } };
    const box = el('div', 'chv');
    box.appendChild(el('style', null, CSS));
    const cv = el('canvas', 'chv-cv');
    box.appendChild(cv);
    const hud = el('div', 'chv-hud');
    box.appendChild(hud);
    root.appendChild(box);
    const g = cv.getContext('2d');

    const dbg = !!globalThis.__CHEVEL_DEBUG;   // the dev page / robot only: a steering hint (M.botAngle) and window.__chevel
    const M = makeChevel({ level: lv.id, seed, hint: dbg ? 'z' : null });
    const map = M.map, free = map.free;
    const FS = 12;
    const floorCv = drawFloor(map, FS), obstCv = drawObstacles(map, lv, FS);

    // ── HUD ──
    const top = el('div', 'chv-top');
    const pctEl = el('div', 'chv-pct', '0<small>%</small>');
    const bar = el('div', 'chv-bar'), fill = el('i'), peakU = el('u');
    bar.append(fill, peakU);
    for (const m of [25, 50, 75, 100]) { const b = el('b', null, `<span>${m}</span>`); b.style.left = m + '%'; bar.appendChild(b); }
    const flags = el('div', 'chv-flags'), flagEl = {};
    for (const gk of ['ok', 'good', 'perfect']) { const f = el('div', 'chv-flag ' + gk, GRADE_HE[gk]); f.style.left = lv.goals[gk] + '%'; flags.appendChild(f); flagEl[gk] = f; }
    // ── u142 review round 1 ── close flags (מושלם now as near as טוב + 10) stand on two rows
    if (lv.goals.perfect - lv.goals.good < 16 || lv.goals.good - lv.goals.ok < 16) { flags.classList.add('stag'); flagEl.good.classList.add('low'); }
    top.append(pctEl, bar, flags);
    const lvEl = el('div', 'chv-lv', `שלב ${lv.id}<small>חבל המידה</small>`);
    const board = el('div', 'chv-board');
    lvEl.appendChild(board);
    const pauseBtn = el('button', 'chv-btn', '❚❚');
    pauseBtn.setAttribute('aria-label', 'השהיה');
    const zoomEl = el('div', 'chv-zoom', '+');
    const hint = el('div', 'chv-hint', 'אגודל שמאל: לאן ללכת · נגיעה בצד ימין: קרוב / רחוק');
    hud.append(top, lvEl, pauseBtn, zoomEl, hint);

    // ── state of the screen ──
    let W = 0, Hh = 0, dpr = 1;
    const resize = () => {
      const r = box.getBoundingClientRect();
      W = Math.max(1, r.width); Hh = Math.max(1, r.height); dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr);
    };
    resize();
    const onResize = () => resize();
    globalThis.addEventListener('resize', onResize);
    const ZOOMS = [26, 46];
    let zoomI = 0, zoomCells = ZOOMS[0];
    const cam = { x: M.player.x, y: M.player.y };
    const shown = new Int8Array(N * N).fill(-1), revealAt = new Float32Array(N * N);
    const paths = PAL.map(() => null), dirty = PAL.map(() => true);
    let lastVer = -1, waveUntil = 0, now = 0;
    const parts = [], pops = [];
    let running = false, paused = false, ended = false, acc = 0, lastT = 0, raf = 0, endTimer = 0;
    let shownPct = -1, boardT = 0;
    const deadRopes = [];

    // ── input: the left thumb's floating stick, the right side's zoom, mouse, keys ──
    const stick = { id: null, bx: 0, by: 0, x: 0, y: 0, on: false };
    // ── u142 review round 1 ── on a small screen the stick is smaller (radius 44, was 56), and where it comes near the player in the
    // middle it is drawn faint, so the play area around the player stays readable
    const stickR = () => (Hh < 400 ? 44 : 56);
    const onDown = (e) => {
      if (!running || paused || ended) return;
      const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (x > W / 2) {
        zoomI = 1 - zoomI; zoomEl.textContent = zoomI ? '−' : '+'; S('ui'); H(8);
        return;
      }
      if (stick.id != null) return;
      stick.id = e.pointerId; stick.bx = x; stick.by = y; stick.x = x; stick.y = y; stick.on = true;
      try { cv.setPointerCapture(e.pointerId); } catch (er) { /* fine */ }
      hint.style.opacity = '0';
    };
    const onMove = (e) => {
      if (e.pointerId !== stick.id) return;
      const r = box.getBoundingClientRect();
      stick.x = e.clientX - r.left; stick.y = e.clientY - r.top;
      const dx = stick.x - stick.bx, dy = stick.y - stick.by, d = Math.hypot(dx, dy);
      if (d > 6) M.input(Math.atan2(dy, dx));
      const max = stickR();
      if (d > max) { stick.bx = stick.x - (dx / d) * max; stick.by = stick.y - (dy / d) * max; }   // the base follows the thumb (floating)
    };
    const onUp = (e) => { if (e.pointerId !== stick.id) return; stick.id = null; stick.on = false; M.input(null); };
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onUp);
    const keys = new Set();
    const keyAngle = () => {
      let x = 0, y = 0;
      if (keys.has('ArrowLeft') || keys.has('a')) x -= 1;
      if (keys.has('ArrowRight') || keys.has('d')) x += 1;
      if (keys.has('ArrowUp') || keys.has('w')) y -= 1;
      if (keys.has('ArrowDown') || keys.has('s')) y += 1;
      return x || y ? Math.atan2(y, x) : null;
    };
    const onKey = (e) => {
      if (!running || ended) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (e.type === 'keydown' && (k === 'Escape' || k === 'p')) { if (!paused) openPause(); return; }
      if (e.type === 'keydown' && k === 'z') { zoomI = 1 - zoomI; zoomEl.textContent = zoomI ? '−' : '+'; return; }
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's'].includes(k)) return;
      if (e.type === 'keydown') keys.add(k); else keys.delete(k);
      e.preventDefault();
      const a = keyAngle();
      if (a != null) M.input(a); else if (stick.id == null) M.input(null);
    };
    globalThis.addEventListener('keydown', onKey);
    globalThis.addEventListener('keyup', onKey);
    const onVis = () => { if (document.hidden && running && !paused && !ended) openPause(); };
    document.addEventListener('visibilitychange', onVis);

    // ── cards ──
    let wrap = null;
    const closeCard = () => { if (wrap) { wrap.remove(); wrap = null; } };
    const card = (html, buttons, cls = '') => {
      closeCard();
      wrap = el('div', 'chv-wrap');
      const c = el('div', 'chv-card ' + cls, html);
      const row = el('div', buttons.length > 2 ? 'chv-col' : 'chv-row');
      for (const [label, kind, fn] of buttons) {
        const b = el('button', kind === 'cta' ? 'chv-cta' : 'chv-sec', label);
        b.addEventListener('click', (ev) => { ev.stopPropagation(); S('tap'); H(10); fn(); });
        row.appendChild(b);
      }
      c.appendChild(row);
      wrap.appendChild(c);
      box.appendChild(wrap);
      return c;
    };
    const group = Math.floor((lv.id - 1) / 3);
    const goalsHtml = `<div class="chv-goals">${['ok', 'good', 'perfect'].map((k) => `<div class="${k}">${GRADE_HE[k]}<b>${lv.goals[k]}%</b></div>`).join('')}</div>`;
    const opps = lv.opp.map((c) => CH_HE[c]).join(' · ');
    function startCard() {
      card(`<h2>חבל המידה · שלב ${lv.id}</h2>
        <p>צאו מהחלקה התכולה, הקיפו בחבל וחזרו: כל מה שהקפתם שלכם. אל תתנו לאף אחד לדרוך על החבל!</p>
        <p><b>יריבים:</b> ${opps}. ${group ? GROUP_NEW[group] : ''}</p>
        ${goalsHtml}
        <p class="src">אחוז הרחבה בשיא הסיבוב. המחשה: "ופתיל פשתים בידו וקנה המדה" (יחזקאל מ, ג).</p>`,
      [['חזרה', 'sec', () => finish('quit')], ['יוצאים למדוד!', 'cta', () => { closeCard(); S('m3start'); begin(); }]]);
    }
    function openPause() {
      if (paused || ended) return;
      paused = true;
      stick.id = null; stick.on = false; keys.clear(); M.input(null);
      const gr = M.grade();
      card(`<h2>הפסקה</h2><p>השיא שלך בסיבוב: <b dir="ltr">${Math.floor(M.peak)}%</b> · ${gr === 'fail' ? 'עוד לא רגיל' : GRADE_HE[gr]}</p>${goalsHtml}`,
        [['המשך', 'cta', () => { closeCard(); paused = false; lastT = performance.now(); }],
          ['סיים ושמור', 'sec', () => { M.finish(); closeCard(); finish('saved'); }],
          ['יציאה בלי תוצאה', 'sec', () => finish('quit')]]);
    }
    pauseBtn.addEventListener('click', (e) => { e.stopPropagation(); S('tap'); openPause(); });

    // ── events from the model ──
    const P0 = PAL[0];
    function onEvents() {
      const evs = M.drain();
      // ── u142 review round 1 ── several grade lines crossed by one closing: one moment, for the highest of them
      const stampsNow = evs.filter((e) => e.k === 'stamp').map((e) => e.grade), topStamp = ['perfect', 'good', 'ok'].find((gk) => stampsNow.includes(gk));
      for (const e of evs) {
        if (e.k === 'close') {
          const ax = (e.at % N) + 0.5, ay = ((e.at / N) | 0) + 0.5;
          let far = 0;
          for (const c of e.cells) {
            const d = Math.hypot((c % N) + 0.5 - ax, ((c / N) | 0) + 0.5 - ay);
            revealAt[c] = now + Math.min(0.75, d * 0.022);
            if (d > far) far = d;
          }
          waveUntil = Math.max(waveUntil, now + Math.min(0.75, far * 0.022) + 0.05);
          if (e.id === 0) {
            const gain = (100 * e.gain) / map.freeTotal;
            const txt = '+' + (gain >= 1 ? Math.round(gain) : gain.toFixed(1)) + '%';
            if (gain >= 0.05) pops.push({ x: ax, y: ay - 1.5, t: now, txt, big: gain >= 5 });
            S(gain >= 5 ? 'm3cascade' : 'chime'); S('rise'); H(gain >= 5 ? 30 : 15);
            pctEl.classList.add('bump'); setTimeout(() => pctEl.classList.remove('bump'), 160);
            for (let i = 0; i < 18; i++) {
              const a = (i / 18) * Math.PI * 2;
              parts.push({ x: ax, y: ay, vx: Math.cos(a) * 7, vy: Math.sin(a) * 7, t: now, life: 0.6, c: i % 2 ? '#FFFFFF' : P0.light, r: 0.28 });
            }
            if (e.took >= 3) pops.push({ x: ax, y: ay - 1.5, oy: -34, t: now + 0.15, txt: 'לקחת שטח!', small: true });
          }
        } else if (e.k === 'out') {
          const P = PAL[e.id];
          deadRopes.push({ pts: e.trail.concat([[e.x, e.y]]), P, t: now });
          for (let i = 0; i < e.trail.length; i += 2) {
            const [x, y] = e.trail[i];
            parts.push({ x, y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6 - 2, t: now, life: 0.8, c: P.rope, r: 0.22 });
          }
          if (e.id !== 0 && e.by === 0 && e.why === 'cut') {
            S('crack'); H(25);
            const n = el('div', 'chv-cut', `קטעת את החבל של ה${CH_HE[M.kohanim[e.id].ch]}!`);
            hud.appendChild(n); setTimeout(() => n.remove(), 1700);
          } else if (e.id !== 0) S('pop');
        } else if (e.k === 'stamp') {
          if (OLD_STAMP) { const n = el('div', 'chv-stamp ' + e.grade, `${GRADE_HE[e.grade]} הושג`); hud.appendChild(n); setTimeout(() => n.remove(), 2000); }
          flagEl[e.grade].classList.add('on');
          if (e.grade !== topStamp) continue;
          gradeMoment(e.grade);
          S(e.grade === 'perfect' ? 'perfect' : 'stamp'); H(e.grade === 'perfect' ? 60 : 30);
          if (e.grade === 'perfect') confetti(70);
        } else if (e.k === 'stone' && e.id === 0) {
          S('thud'); H(12);
          pops.push({ x: M.player.x, y: M.player.y - 1.6, t: now, txt: 'אבן נגף!', small: true });
        } else if (e.k === 'back') {
          const k = M.kohanim[e.id];
          for (let i = 0; i < 10; i++) parts.push({ x: k.x, y: k.y, vx: (Math.random() - 0.5) * 5, vy: (Math.random() - 0.5) * 5, t: now, life: 0.5, c: PAL[e.id].light, r: 0.25 });
        }
      }
    }
    // ── u142 review round 1 ── crossing a grade line: the bar's flag bursts with sparks, the big percent pulses, a ribbon
    // "<grade> הושג!" slides across the top for about a second; the game never stops (was: a small stamp)
    function gradeMoment(gk) {
      const f = flagEl[gk];
      f.classList.remove('burst'); void f.offsetWidth; f.classList.add('burst');
      pctEl.classList.remove('gpulse'); void pctEl.offsetWidth; pctEl.classList.add('gpulse', 'g-' + gk);
      setTimeout(() => pctEl.classList.remove('gpulse'), 1300);
      const br = box.getBoundingClientRect(), fr = f.getBoundingClientRect();
      const fx = fr.left - br.left + fr.width / 2, fy = fr.top - br.top + fr.height / 2;
      const cols = gk === 'perfect' ? ['#FFD24A', '#FFF6C8', '#FFFFFF', '#FFB020'] : gk === 'good' ? ['#FFFFFF', '#D9E2EA', '#8CC4FF', '#FFE08A'] : ['#F0C597', '#FFE08A', '#FFFFFF', '#C98A4B'];
      for (let i = 0; i < (gk === 'perfect' ? 44 : 30); i++) { const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 260; parts.push({ sx: fx, sy: fy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: now, life: 0.9 + Math.random() * 0.5, c: cols[i % cols.length], r: 2.5 + Math.random() * 3, screen: true }); }
      boardT = 0;   // the leaderboard shows the new share at once
      const rb = el('div', 'chv-ribbon ' + gk, `<span>${GRADE_HE[gk]} הושג!</span>`);
      hud.appendChild(rb); setTimeout(() => rb.remove(), 1500);
    }
    function confetti(n) {
      const cols = ['#FFD24A', '#8CC4FF', '#FFFFFF', '#E08ED3', '#FF9A8A'];
      for (let i = 0; i < n; i++) parts.push({ sx: W / 2 + (Math.random() - 0.5) * W * 0.4, sy: Hh * 0.3, vx: (Math.random() - 0.5) * 600, vy: -200 - Math.random() * 400, t: now, life: 1.6, c: cols[i % cols.length], r: 4 + Math.random() * 4, screen: true });
    }
    let wasTrail = false;
    // ── u142 review round 1 ── danger: an opponent's head within 8 cells of my open rope → the rope flashes red-gold, "!" over him, a
    // soft warning sound hook and a haptic — at most once a second
    const danger = new Set();
    let warnUntil = -1, lastWarn = -9;
    function dangerTick() {
      danger.clear();
      const me = M.player;
      if (!me.alive || !me.trail.length) return;
      for (const k of M.kohanim) {
        if (!k.id || !k.alive) continue;
        let best = Infinity;
        for (let i = 0; i < me.trail.length; i++) { const c = me.trail[i]; const d = (k.x - (c % N) - 0.5) ** 2 + (k.y - ((c / N) | 0) - 0.5) ** 2; if (d < best) best = d; }
        if (best <= 64) danger.add(k.id);
      }
      if (danger.size && now - lastWarn >= 1) { lastWarn = now; warnUntil = now + 0.6; S('warn'); H(18); }
    }

    // ── the frame ──
    function syncLand() {
      if (M.ownVer === lastVer && now > waveUntil) return;
      lastVer = M.ownVer;
      const owner = M.owner;
      for (let c = 0; c < N * N; c++) {
        const m = owner[c];
        if (shown[c] === m) continue;
        if (m >= 0 && revealAt[c] > now) continue;
        if (shown[c] >= 0) dirty[shown[c]] = true;
        if (m >= 0) {
          dirty[m] = true;
          if (revealAt[c] > 0 && Math.random() < 0.08) parts.push({ x: (c % N) + 0.5, y: ((c / N) | 0) + 0.5, vx: 0, vy: -2.5, t: now, life: 0.45, c: '#FFFFFF', r: 0.3 });
        }
        shown[c] = m; revealAt[c] = 0;
      }
      if (now <= waveUntil) lastVer = -1;
      for (let o = 0; o < PAL.length && o < M.kohanim.length; o++) if (dirty[o]) { dirty[o] = false; paths[o] = landPath((c) => shown[c] === o); }
    }
    function draw() {
      const p = M.player;
      zoomCells += (ZOOMS[zoomI] - zoomCells) * 0.12;
      const sc = Math.min(W, Hh) / zoomCells;
      cam.x += (p.x - cam.x) * 0.14; cam.y += (p.y - cam.y) * 0.14;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#2C2013'; g.fillRect(0, 0, cv.width, cv.height);
      g.setTransform(dpr * sc, 0, 0, dpr * sc, dpr * (W / 2 - cam.x * sc), dpr * (Hh / 2 - cam.y * sc));
      g.imageSmoothingEnabled = true;
      g.drawImage(floorCv, 0, 0, N, N);
      // the land: a darker lip under, then the land, then a light edge
      g.lineJoin = 'round';
      for (let o = 0; o < M.kohanim.length; o++) {
        const path = paths[o];
        if (!path) continue;
        const P = PAL[o];
        g.save(); g.translate(0, 0.38); g.fillStyle = P.dark; g.strokeStyle = P.dark; g.lineWidth = 0.5; g.fill(path, 'evenodd'); g.stroke(path); g.restore();
        g.fillStyle = P.main; g.strokeStyle = P.main; g.lineWidth = 0.5; g.fill(path, 'evenodd'); g.stroke(path);
        g.strokeStyle = P.light; g.lineWidth = 0.12; g.globalAlpha = 0.8; g.stroke(path); g.globalAlpha = 1;
      }
      g.drawImage(obstCv, 0, 0, N, N);
      // the ropes, alive and torn
      for (let i = deadRopes.length - 1; i >= 0; i--) {
        const d = deadRopes[i], a = 1 - (now - d.t) / 0.7;
        if (a <= 0) { deadRopes.splice(i, 1); continue; }
        g.save(); g.globalAlpha = a; g.setLineDash([0.6, 0.5]);
        g.strokeStyle = d.P.rope; g.lineWidth = 0.45; g.lineCap = 'round';
        g.beginPath(); d.pts.forEach(([x, y], j) => (j ? g.lineTo(x, y + (now - d.t) * 3) : g.moveTo(x, y + (now - d.t) * 3))); g.stroke();
        g.restore();
      }
      for (const k of M.kohanim) if (k.alive && k.trail.length) drawRope(g, k.rope, k.x, k.y, PAL[k.id], now, k.id === 0 ? 1 : 0, k.id === 0 && now < warnUntil ? 1 : 0);
      // the kohanim (the player on top)
      for (let i = M.kohanim.length - 1; i >= 0; i--) {
        const k = M.kohanim[i];
        if (!k.alive && !(i === 0 && M.over)) continue;
        drawKohen(g, k, PAL[i], now, i === 0);
        if (i > 0) drawIcon(g, k.ch, k.x, k.y - 3.0, 1.0);
        if (i > 0 && danger.has(i)) drawBang(g, k.x + 1.9, k.y - 3.4, 0.95, now);   // ── u142 review round 1 ── "!" over a head near my rope
      }
      // sparks, then the popups
      for (let i = parts.length - 1; i >= 0; i--) {
        const q = parts[i], age = now - q.t;
        if (age > q.life) { parts.splice(i, 1); continue; }
        if (q.screen) continue;
        g.globalAlpha = 1 - age / q.life; g.fillStyle = q.c;
        g.beginPath(); g.arc(q.x + q.vx * age, q.y + q.vy * age + 3 * age * age, q.r * (1 - age / q.life * 0.5), 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
      // screen space: pops, stick, confetti
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = pops.length - 1; i >= 0; i--) {
        const q = pops[i], age = now - q.t;
        if (age > 1.3) { pops.splice(i, 1); continue; }
        if (age < 0) continue;
        const sx = W / 2 + (q.x - cam.x) * sc, sy = Hh / 2 + (q.y - cam.y) * sc - age * 40 + (q.oy || 0);
        const s = Math.min(1, age * 6) * (q.big ? 1.35 : 1);
        g.save(); g.globalAlpha = age > 0.9 ? (1.3 - age) / 0.4 : 1;
        g.translate(sx, sy); g.scale(s, s);
        g.font = `900 ${q.small ? 16 : 28}px "Heebo",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.direction = /^[+\d]/.test(q.txt) ? 'ltr' : 'rtl';
        g.lineWidth = 5; g.strokeStyle = '#16457F'; g.strokeText(q.txt, 0, 0);
        g.fillStyle = q.small ? '#FFF3D0' : '#FFFFFF'; g.fillText(q.txt, 0, 0);
        g.restore();
      }
      for (const q of parts) {
        if (!q.screen) continue;
        const age = now - q.t;
        g.globalAlpha = Math.max(0, 1 - age / q.life); g.fillStyle = q.c;
        g.save(); g.translate(q.sx + q.vx * age, q.sy + q.vy * age + 500 * age * age); g.rotate(age * 8); g.fillRect(-q.r, -q.r / 2, q.r * 2, q.r); g.restore();
      }
      g.globalAlpha = 1;
      if (stick.on) {
        g.fillStyle = 'rgba(255,250,235,0.16)'; g.strokeStyle = 'rgba(255,250,235,0.55)'; g.lineWidth = 2;
        const SR = stickR();
        const nearMid = Math.hypot(stick.bx - W / 2, stick.by - Hh / 2) < SR + Math.min(W, Hh) * 0.22;
        g.save(); if (nearMid) g.globalAlpha = 0.4;
        g.beginPath(); g.arc(stick.bx, stick.by, SR, 0, Math.PI * 2); g.fill(); g.stroke();
        const dx = stick.x - stick.bx, dy = stick.y - stick.by, d = Math.hypot(dx, dy), m = Math.min(d, SR);
        const kx = stick.bx + (d ? (dx / d) * m : 0), ky = stick.by + (d ? (dy / d) * m : 0);
        const kg = g.createRadialGradient(kx - 6, ky - 6, 2, kx, ky, 26);
        kg.addColorStop(0, '#C8E6FF'); kg.addColorStop(1, '#2F78D0');
        g.fillStyle = kg; g.beginPath(); g.arc(kx, ky, SR * 0.43, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#FFFFFF'; g.lineWidth = 2; g.stroke();
        g.restore();
      }
      drawEdgeArrows(sc);
    }
    // ── u142 review round 1 ── an opponent off the screen: an arrow at the screen's edge in his colour pointing at him, with his
    // character icon; bigger when he is nearer; none while he is on the screen
    let hudRects = [], hudRectT = -1;
    function drawEdgeArrows(sc) {
      const p = M.player, padX = 30, padTop = 30, padBot = 30;
      if (now - hudRectT > 0.5 || hudRectT < 0) {
        hudRectT = now; const br = box.getBoundingClientRect();
        hudRects = [top, lvEl, pauseBtn, zoomEl].map((e) => { const r = e.getBoundingClientRect(); return { l: r.left - br.left, r: r.right - br.left, t: r.top - br.top, b: r.bottom - br.top }; }).filter((r) => r.r > r.l);
      }
      for (const k of M.kohanim) {
        if (!k.id || !k.alive) continue;
        const sx = W / 2 + (k.x - cam.x) * sc, sy = Hh / 2 + (k.y - cam.y) * sc;
        if (sx > -6 && sx < W + 6 && sy > -6 && sy < Hh + 6) continue;
        const dx = sx - W / 2, dy = sy - Hh / 2;
        // the ray from the centre to him, cut at the inset rectangle
        const hx = W / 2 - padX, hyU = Hh / 2 - padTop, hyD = Hh / 2 - padBot;
        const tx = dx ? hx / Math.abs(dx) : Infinity, ty = dy ? (dy < 0 ? hyU : hyD) / Math.abs(dy) : Infinity;
        const tt = Math.min(tx, ty);
        let ex = W / 2 + dx * tt, ey = Hh / 2 + dy * tt;
        // keep clear of the HUD (the percent block, the leaderboard, the pause and zoom buttons): slide along the edge out of them
        for (const R2 of hudRects) {
          if (ex > R2.l - 24 && ex < R2.r + 24 && ey > R2.t - 24 && ey < R2.b + 24) {
            if (R2.t < Hh / 2) ey = R2.b + 30; else ey = R2.t - 30;
            if (ey > Hh - padBot) ey = Hh - padBot; if (ey < padTop) ey = padTop;
          }
        }
        const dist = Math.hypot(k.x - p.x, k.y - p.y);
        const near = Math.max(0, Math.min(1, 1 - (dist - 12) / 50));
        const r = 13 + 9 * near, a = Math.atan2(dy, dx), P = PAL[k.id];
        g.save(); g.translate(ex, ey);
        g.globalAlpha = 0.7 + 0.3 * near;
        // the pointer
        g.save(); g.rotate(a);
        g.fillStyle = P.dark; g.beginPath(); g.moveTo(r + 11 + 3 * near, 0); g.lineTo(r - 2, -r * 0.62); g.lineTo(r - 2, r * 0.62); g.closePath(); g.fill();
        g.fillStyle = P.main; g.beginPath(); g.moveTo(r + 8 + 3 * near, 0); g.lineTo(r - 1, -r * 0.46); g.lineTo(r - 1, r * 0.46); g.closePath(); g.fill();
        g.restore();
        // the disc in his colour with his character icon
        g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 6; g.shadowOffsetY = 2;
        g.fillStyle = P.main; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
        g.shadowColor = 'transparent';
        g.lineWidth = 2.5; g.strokeStyle = danger.has(k.id) ? (Math.floor(now * 8) % 2 ? '#FF3B2A' : '#FFD24A') : '#FFF6E4'; g.stroke();
        drawIcon(g, k.ch, 0, 0, r * 0.72);
        g.restore();
        if (danger.has(k.id)) drawBang(g, ex + r * 0.8, ey - r * 0.9, 9, now);
      }
    }
    function hudTick(dt) {
      const p = Math.floor(M.pct);
      if (p !== shownPct) { shownPct = p; pctEl.innerHTML = `${p}<small>%</small>`; }
      fill.style.width = Math.min(100, M.pct) + '%';
      peakU.style.left = Math.min(100, M.peak) + '%';
      boardT -= dt;
      if (boardT <= 0) {
        boardT = 0.5;
        const rows = M.kohanim.map((k) => ({ k, v: (100 * k.cells) / map.freeTotal })).sort((a, b) => b.v - a.v || a.k.id - b.k.id);
        board.innerHTML = rows.map(({ k, v }, ri) => `<div class="${k.id === 0 ? 'me' : ri >= 3 ? 'more' : ''}"><i style="background:${PAL[k.id].main}"></i><span>${k.id === 0 ? 'אני' : CH_HE[k.ch]}</span><b dir="ltr">${k.alive || k.id === 0 ? v.toFixed(1) + '%' : '…'}</b></div>`).join('');
      }
    }
    function frame(t) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.1, Math.max(0, (t - lastT) / 1000));
      lastT = t;
      if (running && !paused && !ended) {
        const speed = (dbg && globalThis.__CHEVEL_SPEED) || 1;
        acc += dt * speed;
        let n = 0;
        while (acc >= DT && n < 12 * speed) {
          M.step(); acc -= DT; n++;
          if (M.over) break;
        }
        if (acc > DT * 4) acc = 0;
        now += dt;
        const tr = M.player.trail.length > 0;
        if (tr && !wasTrail) S('rope');
        wasTrail = tr;
        onEvents();
        dangerTick();
        hudTick(dt);
        if (M.over && !ended) onOver();
      } else now += paused ? 0 : dt;
      syncLand();
      draw();
    }
    function onOver() {
      ended = true;
      onEvents(); hudTick(1);
      const gr = M.grade();
      if (M.over === 'full') {
        S('fanfare'); S('perfect'); H(80);
        const f = el('div', 'chv-full', '<div class="rays"></div><h1>כל הרחבה שלך!</h1>');
        const b = el('button', 'chv-cta', 'המשך');
        b.addEventListener('click', () => { S('tap'); finish('full'); });
        f.appendChild(b); box.appendChild(f); confetti(120);
        return;
      }
      if (M.over === 'caught') {
        S('soft'); H(40);
        endTimer = setTimeout(() => {
          card(`<h2>החבל נקרע</h2><p>אף אחד לא נפגע: הכהן חוזר למדוד מחדש.</p>
            <p>השיא שלך בסיבוב</p><div class="chv-peak">${Math.floor(M.peak)}%</div>
            <span class="chv-gr ${gr}">${gr === 'fail' ? 'עוד לא רגיל' : GRADE_HE[gr]}</span>`,
          [['המשך', 'cta', () => finish('caught')]]);
        }, 900);
      }
    }
    function begin() { running = true; lastT = performance.now(); setTimeout(() => { hint.style.opacity = '0'; }, 6000); }
    function finish(end) {
      if (finish.done) return;
      finish.done = true;
      clearTimeout(endTimer);
      cancelAnimationFrame(raf);
      globalThis.removeEventListener('resize', onResize);
      globalThis.removeEventListener('keydown', onKey);
      globalThis.removeEventListener('keyup', onKey);
      document.removeEventListener('visibilitychange', onVis);
      box.remove();
      if (dbg) globalThis.__chevel = null;
      resolve({
        end, peak: M.peak, pct: M.pct, grade: end === 'quit' ? null : gradeOf(M.peak, lv.goals),
        stats: { peak: Math.round(M.peak * 10) / 10, final: Math.round(M.pct * 10) / 10, seconds: Math.round(M.t), closings: M.closings, taken: M.taken, end },
      });
    }
    if (dbg) globalThis.__chevel = { M, start: () => { closeCard(); begin(); }, openPause, finish, gradeMoment: (gk) => { gradeMoment(gk); flagEl[gk].classList.add('on'); },   // (── u142 review round 1 ── gradeMoment: the robot's stills)
       get running() { return running; }, get ended() { return ended; } };
    raf = requestAnimationFrame(frame);
    startCard();
  });
}

/** the hall's card: a little plaza with a tekhelet plot, an argaman one and a rope (no text) */
export function drawCard(cv, w, h) {
  const g = cv.getContext('2d');
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#6B5232'); bg.addColorStop(1, '#2C2013');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const r = Math.min(w, h) * 0.44, cx = w / 2, cy = h / 2;
  const s = r / 20;
  g.save(); g.translate(cx - 20 * s, cy - 20 * s); g.scale(s, s);
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
  g.fillStyle = '#D6AE5E'; g.beginPath(); g.arc(20, 20, 20.6, 0, Math.PI * 2); g.fill();
  g.shadowColor = 'transparent';
  const fl = g.createRadialGradient(15, 13, 2, 20, 20, 20);
  fl.addColorStop(0, '#FBF1DA'); fl.addColorStop(1, '#D8C399');
  g.fillStyle = fl; g.beginPath(); g.arc(20, 20, 20, 0, Math.PI * 2); g.fill();
  const blob = (n, pts) => new Path2D(landPath((c) => pts(c % n, (c / n) | 0), n));
  const a = blob(40, (x, y) => (x - 22) ** 2 + (y - 27) ** 2 < 42 || (x >= 22 && x <= 31 && y >= 17 && y <= 27));
  const b = blob(40, (x, y) => (x - 11) ** 2 + (y - 13) ** 2 < 26);
  for (const [p, P] of [[b, PAL[1]], [a, PAL[0]]]) {
    g.save(); g.translate(0, 0.45); g.fillStyle = P.dark; g.fill(p, 'evenodd'); g.restore();
    g.fillStyle = P.main; g.strokeStyle = P.main; g.lineWidth = 0.5; g.lineJoin = 'round'; g.fill(p, 'evenodd'); g.stroke(p);
  }
  drawRope(g, [[31.5, 18], [35, 13], [31, 8], [24, 7.5]], 20, 10, PAL[0], 0);
  drawKohen(g, { x: 20, y: 10, a: Math.PI * 0.85 }, PAL[0], 0.3, true, 2.4);
  drawRope(g, [[13, 18], [15, 21.5]], 15, 25, PAL[1], 0);
  drawKohen(g, { x: 15, y: 26, a: 1.4 }, PAL[1], 0, false, 2.2);
  drawIcon(g, 'c', 15, 21.3, 1.5);
  g.restore();
}
