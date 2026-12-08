/* ── u142 ── chafira/finds.js — "החפירה": the eight finds (spec §6.3) — name, shape on the grid, the one-line citation, and their art.
 *
 *   FINDS[id] → { id, name, shape:{ kind:'rect', a, b } | { kind:'L3' }, line, source, mark? , parts? }
 *   FIND_IDS  — the order of the "ממצאים שלי" screen (the order of the spec's table)
 *   drawFind(g, id, w, h, part?) — draws the find in its canonical box (w × h px; a rect a×b lies a cells wide and b tall,
 *                                   the L3 cup is in its 2×2 box with the cells (0,0)(1,0)(1,1)); part 0 / 1 = a half of the tiles
 *   findArt(id, cell, part?) → a cached canvas of the canonical box at `cell` px per grid cell
 *
 * The citation text is ONLY the spec's table (§6.3), split into a line and its source; nothing is added. The gold bell carries the
 * mark "השערה"; the tiles' attribution is marked as the researchers' proposal. Everything is drawn in code (no images, no copies):
 * stylised but recognisable. No divine name anywhere.
 * ── /u142 ── */

export const FINDS = {
  tekia: {
    id: 'tekia', name: 'אבן הכתובת "לבית התקיעה"', shape: { kind: 'rect', a: 4, b: 2 },
    line: 'נמצאה ב-1968 למרגלות הפינה הדרומית־מערבית של הר הבית',
    source: 'חפירות בנימין מזר; מוצגת במוזיאון ישראל',
  },
  soreg: {
    id: 'soreg', name: 'כתובת האזהרה ביוונית מן הסורג', shape: { kind: 'rect', a: 3, b: 2 },
    line: 'נמצאה ב-1871',
    source: 'קלרמון־גנו; מוזיאון איסטנבול',
  },
  shekel: {
    id: 'shekel', name: 'שקל צורי', shape: { kind: 'rect', a: 1, b: 1 },
    line: 'המטבע של מחצית השקל',
    source: 'ייבדק מול תוספתא כתובות',
  },
  katros: {
    id: 'katros', name: 'משקולת אבן "בר קתרוס"', shape: { kind: 'rect', a: 2, b: 2 },
    line: 'הבית השרוף ברובע היהודי',
    source: 'חפירות נחמן אביגד',
  },
  sefel: {
    id: 'sefel', name: 'ספל אבן', shape: { kind: 'L3' },
    line: 'כלי אבן אינם מקבלים טומאה',
    source: 'ייבדק מול משנה כלים י, א',
  },
  chotam: {
    id: 'chotam', name: 'חותם חרס קטן של טהרה', shape: { kind: 'rect', a: 1, b: 1 },
    line: 'נמצא ב-2011 ליד הכותל המערבי',
    source: 'רשות העתיקות',
  },
  paamon: {
    id: 'paamon', name: 'פעמון זהב קטן', shape: { kind: 'rect', a: 1, b: 2 },
    line: 'ייתכן שהיה תפור לבגד של אדם רם מעלה. לא זיהוי ודאי של בגד כהונה',
    source: 'נמצא ב-2011 בתעלת הניקוז', mark: 'השערה',
  },
  arichim: {
    id: 'arichim', name: 'אריחי רצפה צבעוניים', shape: { kind: 'rect', a: 1, b: 2 }, parts: 2,
    line: 'opus sectile',
    source: 'פרויקט סינון עפר הר הבית', note: 'השיוך לרחבות הר הבית הוא הצעת החוקרים',
  },
};

export const FIND_IDS = ['tekia', 'soreg', 'shekel', 'katros', 'sefel', 'chotam', 'paamon', 'arichim'];

/* ── art ── */
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
const rad = (g, x, y, r0, r1, stops) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
const GOLD = [[0, '#FFF6C8'], [0.3, '#FFD75E'], [0.62, '#D89A1E'], [0.86, '#9A6410'], [1, '#FFE08A']];
const SILVER = [[0, '#FFFFFF'], [0.3, '#DDE6EE'], [0.62, '#9AA8B6'], [0.85, '#5D6B79'], [1, '#EEF4F9']];
const shade = (g, blur, dy, a = 0.4) => { g.shadowColor = `rgba(30,15,0,${a})`; g.shadowBlur = blur; g.shadowOffsetY = dy; g.shadowOffsetX = 0; };
const noShade = (g) => { g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0; };
function rnd(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* a carved groove: a dark stroke with a light lip under it (the light comes from the top left) */
function carve(g, path, lw) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.translate(0.8, 1); g.strokeStyle = 'rgba(255,250,235,0.55)'; g.lineWidth = lw; g.beginPath(); path(); g.stroke();
  g.translate(-0.8, -1); g.strokeStyle = 'rgba(70,52,30,0.78)'; g.lineWidth = lw; g.beginPath(); path(); g.stroke();
  g.restore();
}
function speckle(g, x, y, w, h, n, seed, cols) {
  const r = rnd(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = cols[(r() * cols.length) | 0]; const s = 0.6 + r() * 1.6; g.globalAlpha = 0.25 + r() * 0.35; g.fillRect(x + r() * w, y + r() * h, s, s); }
  g.globalAlpha = 1;
}
function stoneBlock(g, x, y, w, h, r, top, bot, seed) {
  shade(g, h * 0.08, h * 0.05);
  g.fillStyle = lin(g, x, y, x + w * 0.3, y + h, [[0, top], [1, bot]]);
  g.beginPath();
  // a worn, slightly irregular outline
  const k = rnd(seed), j = () => (k() - 0.5) * Math.min(w, h) * 0.04;
  g.moveTo(x + r, y + j()); g.lineTo(x + w * 0.4, y + j()); g.lineTo(x + w - r, y + j());
  g.quadraticCurveTo(x + w, y, x + w + j(), y + r); g.lineTo(x + w + j(), y + h * 0.55); g.lineTo(x + w + j(), y + h - r);
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h + j()); g.lineTo(x + w * 0.5, y + h + j()); g.lineTo(x + r, y + h + j());
  g.quadraticCurveTo(x, y + h, x + j(), y + h - r); g.lineTo(x + j(), y + r); g.quadraticCurveTo(x, y, x + r, y + j());
  g.closePath(); g.fill(); noShade(g);
  speckle(g, x, y, w, h, (w * h) / 22, seed + 7, ['#6E5A3E', '#FFFFFF', '#9C8763']);
  g.fillStyle = lin(g, x, y, x, y + h, [[0, 'rgba(255,255,255,0.28)'], [0.25, 'rgba(255,255,255,0)'], [0.8, 'rgba(0,0,0,0)'], [1, 'rgba(60,40,10,0.25)']]);
  g.fillRect(x, y, w, h);
}

const ART = {
  /* the stone from the corner, with its inscription suggested as carved lines (letters are not spelled out) */
  tekia(g, w, h) {
    const u = h / 2;
    stoneBlock(g, w * 0.03, h * 0.08, w * 0.94, h * 0.84, u * 0.18, '#EFE4C8', '#B9A47A', 11);
    // a broken edge at the left end
    g.fillStyle = 'rgba(120,95,60,0.45)';
    g.beginPath(); g.moveTo(w * 0.03, h * 0.3); g.lineTo(w * 0.09, h * 0.42); g.lineTo(w * 0.05, h * 0.58); g.lineTo(w * 0.1, h * 0.76); g.lineTo(w * 0.03, h * 0.86); g.closePath(); g.fill();
    // the niche cut into the top (a recess in the stone)
    g.fillStyle = lin(g, 0, h * 0.08, 0, h * 0.3, [[0, 'rgba(90,70,40,0.55)'], [1, 'rgba(90,70,40,0.15)']]);
    g.beginPath(); g.roundRect(w * 0.56, h * 0.08, w * 0.26, h * 0.2, 3); g.fill();
    // the inscription band: one line of letter-like carved strokes, right to left
    const y0 = h * 0.46, lh = h * 0.2, lw = Math.max(1.2, u * 0.065);
    const r = rnd(42);
    let x = w * 0.86;
    while (x > w * 0.2) {
      const cw = lh * (0.42 + r() * 0.32), t = (r() * 6) | 0, X = x - cw;
      carve(g, () => {
        if (t === 0) { g.moveTo(x, y0); g.lineTo(X, y0); g.lineTo(X, y0 + lh); }
        else if (t === 1) { g.moveTo(X, y0); g.lineTo(x, y0); g.lineTo(x, y0 + lh); g.lineTo(X, y0 + lh); }
        else if (t === 2) { g.moveTo(x - cw / 2, y0); g.lineTo(x - cw / 2, y0 + lh); }
        else if (t === 3) { g.moveTo(X, y0); g.lineTo(x, y0); g.lineTo(x, y0 + lh); }
        else if (t === 4) { g.moveTo(X, y0 + lh); g.lineTo(x, y0 + lh); g.lineTo(x, y0); g.moveTo(X + cw * 0.2, y0); g.lineTo(X + cw * 0.2, y0 + lh * 0.6); }
        else { g.moveTo(x, y0 + lh * 0.1); g.quadraticCurveTo(X, y0, X + cw * 0.3, y0 + lh); }
      }, lw);
      x = X - lh * (r() < 0.18 ? 0.6 : 0.2);
    }
    carve(g, () => { g.moveTo(w * 0.12, h * 0.8); g.lineTo(w * 0.9, h * 0.8); }, Math.max(0.8, lw * 0.5));
  },
  /* the warning plaque from the balustrade: a slab with rows of Greek capital letters as carved texture */
  soreg(g, w, h) {
    stoneBlock(g, w * 0.04, h * 0.06, w * 0.92, h * 0.88, h * 0.06, '#F4EEDF', '#C8BA9A', 23);
    // a raised border
    g.strokeStyle = 'rgba(110,90,60,0.4)'; g.lineWidth = Math.max(1, h * 0.02);
    g.strokeRect(w * 0.08, h * 0.12, w * 0.84, h * 0.76);
    // Greek capitals as a carved texture (an illustration of lettering, not a transcription of the inscription)
    const AB = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ', rr = rnd(1871);
    let L = ''; for (let i = 0; i < 100; i++) L += AB[(rr() * AB.length) | 0];
    const rows = 7, lh = (h * 0.68) / rows;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 ${Math.max(5, lh * 0.82)}px Georgia, 'Times New Roman', serif`;
    let k = 0;
    for (let i = 0; i < rows; i++) {
      const y = h * 0.16 + lh * (i + 0.5), n = 13 - (i === rows - 1 ? 5 : 0), cw = (w * 0.76) / 13;
      for (let j = 0; j < n; j++) {
        const ch = L[k++ % L.length], x = w * 0.12 + cw * (j + 0.5);
        g.fillStyle = 'rgba(255,250,235,0.5)'; g.fillText(ch, x + 0.6, y + 0.8);
        g.fillStyle = 'rgba(140,45,30,0.5)'; g.fillText(ch, x, y);
      }
    }
  },
  /* a silver coin, beaded rim, an eagle on the reverse */
  shekel(g, w, h) {
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.42;
    shade(g, R * 0.25, R * 0.12);
    g.fillStyle = rad(g, cx - R * 0.3, cy - R * 0.35, R * 0.1, R * 1.3, SILVER);
    g.beginPath(); g.ellipse(cx, cy, R, R * 0.97, 0.2, 0, Math.PI * 2); g.fill(); noShade(g);
    g.fillStyle = 'rgba(70,80,90,0.55)';
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * R * 0.86, cy + Math.sin(a) * R * 0.84, R * 0.045, 0, Math.PI * 2); g.fill(); }
    // the eagle: body, a raised wing, the tail, standing on a prow-like base
    g.save(); g.translate(cx, cy); g.scale(R / 40, R / 40);
    g.fillStyle = 'rgba(60,70,82,0.85)'; g.strokeStyle = 'rgba(60,70,82,0.85)'; g.lineCap = 'round';
    g.beginPath(); g.ellipse(-2, 2, 9, 14, 0.25, 0, Math.PI * 2); g.fill();                     // body
    g.beginPath(); g.moveTo(2, -6); g.quadraticCurveTo(16, -16, 20, -2); g.quadraticCurveTo(14, -4, 6, 6); g.fill();   // wing
    g.beginPath(); g.arc(-6, -14, 5, 0, Math.PI * 2); g.fill();                                  // head
    g.beginPath(); g.moveTo(-11, -14); g.lineTo(-15, -12); g.lineTo(-10, -11); g.fill();        // beak
    g.beginPath(); g.moveTo(-6, 14); g.lineTo(-12, 24); g.lineTo(2, 22); g.fill();               // tail
    g.lineWidth = 2.5; g.beginPath(); g.moveTo(-18, 26); g.lineTo(18, 26); g.stroke();          // the base
    g.restore();
    g.save(); g.beginPath(); g.ellipse(cx, cy, R, R * 0.97, 0.2, 0, Math.PI * 2); g.clip();
    g.fillStyle = rad(g, cx - R * 0.4, cy - R * 0.45, 0, R * 0.6, [[0, 'rgba(255,255,255,0.75)'], [1, 'rgba(255,255,255,0)']]);
    g.beginPath(); g.arc(cx - R * 0.35, cy - R * 0.4, R * 0.55, 0, Math.PI * 2); g.fill(); g.restore();
  },
  /* a round stone weight, a dome, with a carved band of letter-like lines */
  katros(g, w, h) {
    const cx = w / 2, by = h * 0.82, R = w * 0.4;
    shade(g, R * 0.2, R * 0.1);
    g.fillStyle = lin(g, cx - R, 0, cx + R, 0, [[0, '#8C7A62'], [0.35, '#D7C7A6'], [0.7, '#B19C78'], [1, '#6F5D45']]);
    g.beginPath(); g.moveTo(cx - R, by); g.bezierCurveTo(cx - R * 1.05, h * 0.18, cx + R * 1.05, h * 0.18, cx + R, by);
    g.ellipse(cx, by, R, R * 0.22, 0, 0, Math.PI); g.closePath(); g.fill(); noShade(g);
    g.fillStyle = lin(g, 0, by - R * 0.2, 0, by + R * 0.2, [[0, '#A8946F'], [1, '#6B5940']]);
    g.beginPath(); g.ellipse(cx, by, R, R * 0.22, 0, 0, Math.PI); g.fill();
    g.beginPath(); g.moveTo(cx - R, by); g.bezierCurveTo(cx - R * 1.05, h * 0.18, cx + R * 1.05, h * 0.18, cx + R, by); g.ellipse(cx, by, R, R * 0.22, 0, 0, Math.PI); g.closePath(); g.clip();
    speckle(g, cx - R, h * 0.25, R * 2, by - h * 0.25, 60, 5, ['#5A4A35', '#F4E8CC']);
    // the carved band
    const y = h * 0.55, lw = Math.max(1, w * 0.018), r = rnd(9);
    let x = cx + R * 0.62;
    while (x > cx - R * 0.6) {
      const cw = w * (0.05 + r() * 0.035), X = x - cw, t = (r() * 4) | 0;
      carve(g, () => {
        if (t === 0) { g.moveTo(x, y - w * 0.05); g.lineTo(X, y - w * 0.05); g.lineTo(X, y + w * 0.05); }
        else if (t === 1) { g.moveTo(X, y - w * 0.05); g.lineTo(x, y - w * 0.05); g.lineTo(x, y + w * 0.05); g.lineTo(X, y + w * 0.05); }
        else if (t === 2) { g.moveTo(x - cw / 2, y - w * 0.05); g.lineTo(x - cw / 2, y + w * 0.05); }
        else { g.moveTo(x, y - w * 0.05); g.lineTo(X, y + w * 0.05); }
      }, lw);
      x = X - w * 0.02;
    }
    g.fillStyle = rad(g, cx - R * 0.4, h * 0.35, 0, R * 0.7, [[0, 'rgba(255,250,230,0.5)'], [1, 'rgba(255,250,230,0)']]);
    g.beginPath(); g.arc(cx - R * 0.35, h * 0.38, R * 0.6, 0, Math.PI * 2); g.fill();
  },
  /* the chalk-stone cup in its L: the body stands in the left column, the thick handle reaches into the bottom-right cell */
  sefel(g, w, h) {
    const u = w / 2, x0 = u * 0.14, x1 = u * 1.04, top = h * 0.1, bot = h * 0.94;
    // the handle (behind the body)
    g.save(); shade(g, u * 0.1, u * 0.05);
    g.strokeStyle = lin(g, x1, 0, w, 0, [[0, '#E8E2D2'], [1, '#B3AA94']]); g.lineWidth = u * 0.32; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1 - u * 0.1, h * 0.58); g.bezierCurveTo(w * 0.98, h * 0.55, w * 0.98, h * 0.92, x1 - u * 0.1, h * 0.86); g.stroke();
    g.restore();
    // the body: a slightly tapering beaker
    shade(g, u * 0.14, u * 0.07);
    g.fillStyle = lin(g, x0, 0, x1, 0, [[0, '#BDB49E'], [0.3, '#F5F1E6'], [0.65, '#E3DCCB'], [1, '#A59C86']]);
    g.beginPath(); g.moveTo(x0, top); g.lineTo(x1, top); g.lineTo(x1 - u * 0.08, bot); g.lineTo(x0 + u * 0.08, bot); g.closePath(); g.fill(); noShade(g);
    // the chisel facets (stone cups were pared with a knife)
    g.strokeStyle = 'rgba(120,110,90,0.35)'; g.lineWidth = Math.max(1, u * 0.025);
    for (let i = 1; i < 6; i++) { const t = i / 6, xa = x0 + (x1 - x0) * t; g.beginPath(); g.moveTo(xa, top + h * 0.06); g.lineTo(xa + (t - 0.5) * -u * 0.1, bot - h * 0.03); g.stroke(); }
    // the rim
    g.fillStyle = lin(g, 0, top - u * 0.1, 0, top + u * 0.1, [[0, '#FFFFFF'], [1, '#CFC6B1']]);
    g.beginPath(); g.ellipse((x0 + x1) / 2, top, (x1 - x0) / 2, u * 0.1, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(90,80,60,0.45)'; g.beginPath(); g.ellipse((x0 + x1) / 2, top, (x1 - x0) / 2 * 0.82, u * 0.06, 0, 0, Math.PI * 2); g.fill();
    speckle(g, x0, top, x1 - x0, bot - top, 40, 3, ['#8A8270', '#FFFFFF']);
  },
  /* a small clay bulla: a lumpy disc with an impressed mark of lines */
  chotam(g, w, h) {
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36;
    shade(g, R * 0.3, R * 0.15);
    g.fillStyle = rad(g, cx - R * 0.3, cy - R * 0.3, R * 0.1, R * 1.25, [[0, '#E0A774'], [0.55, '#B06A3A'], [1, '#6E3B1C']]);
    g.beginPath();
    for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI * 2, rr = R * (1 + Math.sin(i * 2.7) * 0.06); i ? g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
    g.closePath(); g.fill(); noShade(g);
    g.strokeStyle = 'rgba(70,30,10,0.6)'; g.lineWidth = Math.max(1, R * 0.07);
    g.beginPath(); g.arc(cx, cy, R * 0.6, 0, Math.PI * 2); g.stroke();
    const lw = Math.max(1, R * 0.08);
    carve(g, () => { g.moveTo(cx - R * 0.32, cy - R * 0.15); g.lineTo(cx + R * 0.32, cy - R * 0.15); g.moveTo(cx - R * 0.25, cy + R * 0.18); g.lineTo(cx + R * 0.25, cy + R * 0.18); }, lw);
    g.fillStyle = 'rgba(255,230,200,0.35)'; g.beginPath(); g.ellipse(cx - R * 0.35, cy - R * 0.4, R * 0.3, R * 0.16, -0.6, 0, Math.PI * 2); g.fill();
  },
  /* a tiny gold bell with its loop, in its 1×2 box (upright) */
  paamon(g, w, h) {
    const cx = w / 2, u = w;
    g.strokeStyle = lin(g, cx - u * 0.2, 0, cx + u * 0.2, 0, GOLD); g.lineWidth = u * 0.09;
    g.beginPath(); g.arc(cx, h * 0.24, u * 0.13, Math.PI * 0.85, Math.PI * 2.15); g.stroke();
    shade(g, u * 0.15, u * 0.08);
    g.fillStyle = lin(g, cx - u * 0.38, 0, cx + u * 0.38, 0, GOLD);
    g.beginPath(); g.moveTo(cx - u * 0.1, h * 0.32);
    g.bezierCurveTo(cx - u * 0.3, h * 0.34, cx - u * 0.26, h * 0.6, cx - u * 0.38, h * 0.76);
    g.quadraticCurveTo(cx, h * 0.83, cx + u * 0.38, h * 0.76);
    g.bezierCurveTo(cx + u * 0.26, h * 0.6, cx + u * 0.3, h * 0.34, cx + u * 0.1, h * 0.32); g.closePath(); g.fill(); noShade(g);
    g.fillStyle = 'rgba(120,70,5,0.55)'; g.beginPath(); g.ellipse(cx, h * 0.765, u * 0.36, u * 0.07, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = lin(g, 0, h * 0.78, 0, h * 0.9, GOLD); g.beginPath(); g.arc(cx + u * 0.04, h * 0.82, u * 0.09, 0, Math.PI * 2); g.fill();   // the clapper
    g.fillStyle = 'rgba(255,255,235,0.75)'; g.beginPath(); g.ellipse(cx - u * 0.14, h * 0.5, u * 0.05, h * 0.09, 0.15, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(150,95,10,0.6)'; g.lineWidth = Math.max(1, u * 0.025);
    g.beginPath(); g.moveTo(cx - u * 0.33, h * 0.7); g.quadraticCurveTo(cx, h * 0.74, cx + u * 0.33, h * 0.7); g.stroke();
  },
  /* opus sectile: one 2×2 square of coloured stone pieces; part 0 is its right half, part 1 its left half (RTL reading order) */
  arichim(g, w, h, part) {
    const full = part == null, W2 = full ? w : w * 2, ox = full ? 0 : (part === 0 ? -w : 0);
    g.save();
    if (!full) { g.beginPath(); g.rect(0, 0, w, h); g.clip(); }
    g.translate(ox, 0);
    const S = Math.min(W2, h), x = (W2 - S) / 2 + S * 0.04, y = (h - S) / 2 + S * 0.04, s = S * 0.92;
    shade(g, s * 0.05, s * 0.03);
    g.fillStyle = '#EDE3CF'; g.fillRect(x, y, s, s); noShade(g);
    const P = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(x + a * s, y + b * s) : g.moveTo(x + a * s, y + b * s))); g.closePath(); g.fill(); };
    // the frame strip
    g.fillStyle = '#2F2A26'; g.fillRect(x, y, s, s * 0.08); g.fillRect(x, y + s * 0.92, s, s * 0.08); g.fillRect(x, y, s * 0.08, s); g.fillRect(x + s * 0.92, y, s * 0.08, s);
    // the square set on its point (red), the inner square (green), the corner triangles (ochre)
    P([[0.5, 0.1], [0.9, 0.5], [0.5, 0.9], [0.1, 0.5]], '#A8362B');
    P([[0.1, 0.1], [0.42, 0.1], [0.1, 0.42]], '#D19A3A'); P([[0.9, 0.1], [0.58, 0.1], [0.9, 0.42]], '#D19A3A');
    P([[0.1, 0.9], [0.42, 0.9], [0.1, 0.58]], '#D19A3A'); P([[0.9, 0.9], [0.58, 0.9], [0.9, 0.58]], '#D19A3A');
    P([[0.5, 0.25], [0.75, 0.5], [0.5, 0.75], [0.25, 0.5]], '#3E7B53');
    g.fillStyle = '#F2EBDD'; g.beginPath(); g.arc(x + s * 0.5, y + s * 0.5, s * 0.11, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2F2A26'; g.beginPath(); g.arc(x + s * 0.5, y + s * 0.5, s * 0.05, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(40,30,20,0.35)'; g.lineWidth = Math.max(1, s * 0.01);
    g.strokeRect(x + s * 0.08, y + s * 0.08, s * 0.84, s * 0.84);
    g.fillStyle = lin(g, x, y, x + s, y + s, [[0, 'rgba(255,255,255,0.22)'], [0.5, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,0.12)']]);
    g.fillRect(x, y, s, s);
    // a wear crack
    g.strokeStyle = 'rgba(60,40,20,0.35)'; g.beginPath(); g.moveTo(x + s * 0.2, y + s * 0.95); g.lineTo(x + s * 0.32, y + s * 0.7); g.lineTo(x + s * 0.28, y + s * 0.55); g.stroke();
    g.restore();
  },
};

/* the canonical box of a find in cells: a rect a×b lies a wide, b tall; the cup is 2×2; a tile part 1×2 */
export function boxOf(id) {
  const f = FINDS[id];
  if (!f) return { w: 1, h: 1 };
  if (f.shape.kind === 'L3') return { w: 2, h: 2 };
  return { w: f.shape.a, h: f.shape.b };
}
export function drawFind(g, id, w, h, part) {
  const fn = ART[id];
  if (!fn) return;
  g.save(); try { fn(g, w, h, part); } catch (e) { /* art is never load-bearing */ } g.restore();
}
const cache = new Map();
export function findArt(id, cell, part) {
  const key = id + ':' + Math.round(cell) + ':' + (part == null ? '' : part);
  let c = cache.get(key);
  if (c) return c;
  const b = boxOf(id), w = b.w * cell, h = b.h * cell;
  c = mk(w, h);
  drawFind(c.getContext('2d'), id, w, h, part);
  if (cache.size > 120) cache.clear();
  cache.set(key, c);
  return c;
}
/* the whole find for a card or the ceremony: the tiles drawn whole (2×2), anything else its canonical box */
export function wholeBox(id) { return id === 'arichim' ? { w: 2, h: 2 } : boxOf(id); }
export function drawWhole(g, id, x, y, w, h) {
  const b = wholeBox(id), s = Math.min(w / b.w, h / b.h), W = b.w * s, H = b.h * s;
  g.save(); g.translate(x + (w - W) / 2, y + (h - H) / 2); drawFind(g, id, W, H); g.restore();
}
