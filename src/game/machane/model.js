/* ── m149 ── machane/model.js — "מחנה הבונים" (spec docs/specs/machane-habonim-he.md, approved by ירון 3.12.2026 05:18 UTC): the
 * camp's logic with no 3D and no DOM, so node --test can run all of it.
 *   materials (§4, §4.1) · the stars ledger (+2/+2/+3 a level, only new stars) · the cart (what waits to be unloaded)
 *   a board (createBoard): blocks on the amah grid — full, half (low / high, two halves = a double), stair (4 ways), wedge (the arch);
 *     items (§3.2.1) and decorations on floors; placing, rows (≤12, cut to what there is), removing, undo / redo (20)
 *   rooms (§3.2.2, the closed algorithm): floor cells by (x, y, z), wall columns, openings, the flood fill that never passes an opening,
 *     4…40 cells, 1…4 openings, the first recipe whose items are all inside; the "almost" signs
 *   the arch (§3.2.4): load colours per stone, the keystone last · the model challenge (§3.3): green / red / grey rules, stars on
 *     green + red only, only the difference paid
 *   tiers and unlocks (§6) from the stages the base reports done · the save (one key, versioned, §9)
 * No luck, no timers, no penalty (§0, §7). Never a Divine Name.
 * ──────────────────────────────────────────────────────────────────────────── */
import { saveKey } from '../savekey.js';   // ── ichud ── (build 166: the camp's save kept per version page, as the game's own save)

export const VERSION = 1;
export const SAVE_KEY = 'mikdash.machane.v1';

/* ───────── materials (§4.1) ───────── */
export const MATS = Object.freeze({
  even: { he: 'אבן שדה', color: '#7C7A74', free: true },
  gevil: { he: 'גוויל', color: '#9A8A74' },
  gazit: { he: 'גזית', color: '#E4DCC6' },
  etz: { he: 'עץ', color: '#9A6A3E' },
  sid: { he: 'סיד', color: '#F6F3EA' },
  nechoshet: { he: 'נחושת', color: '#C8743A' },
});
export const MAT_ORDER = Object.freeze(['even', 'gevil', 'gazit', 'etz', 'sid', 'nechoshet']);
/** the minigame → its material (§4.1). Stage 0's four documents: סיד; stage 1: בקיעה, מילוי גוויל, הובלה עץ, חומה גזית */
export const GAME_MAT = Object.freeze({
  seker: 'sid', gram: 'sid', kamut: 'sid', ishur: 'sid',
  bkia: 'gevil', miluy: 'gevil', hovala: 'etz', choma: 'gazit',
});
/** a stage's material when a later minigame names only its stage (§4.1; the per-minigame rows of stages 3 and 4 by key) */
export const STAGE_MAT = Object.freeze({ 0: 'sid', 1: 'gevil', 2: 'gazit', 3: 'etz', 4: 'etz', 5: 'etz', 6: 'nechoshet', 7: 'gazit', 8: 'gevil', 9: 'sid', 10: 'gevil', 11: 'gevil', 12: 'nechoshet', 13: 'gazit', 14: 'etz', 15: 'gazit' });
export const STAGE_GAME_MAT = Object.freeze({ '3:soreg': 'etz', '3:amudim': 'gazit', '4:bariach': 'nechoshet' });
/** the units a level's stars give, cumulative: ★ 2, ★★ 4, ★★★ 7 (§4) */
export const STAR_UNITS = Object.freeze([0, 2, 4, 7]);
export function matOfGame(k, st) {
  if (GAME_MAT[k]) return GAME_MAT[k];
  if (st != null && STAGE_GAME_MAT[`${st}:${k}`]) return STAGE_GAME_MAT[`${st}:${k}`];
  if (st != null && STAGE_MAT[st] != null) return STAGE_MAT[st];
  return null;   // (the games hall, בית המדרש, the film: no material — they are not work in the Temple)
}

/* ───────── shapes ───────── */
// full · lo (the low half) · hi (the high half) · dbl (two halves in one cell = full, §3.2.2 "חצי תחתון + חצי עליון") · stair (rot 0..3) · wedge (the arch)
export const SHAPES = Object.freeze(['full', 'lo', 'hi', 'stair']);
export const SHAPE_HE = Object.freeze({ full: 'בלוק', lo: 'חצי תחתון', hi: 'חצי עליון', stair: 'מדרגה', wedge: 'טריז' });
const fills = (s) => (s === 'full' || s === 'stair' || s === 'dbl' || s === 'wedge' ? 3 : s === 'lo' ? 1 : s === 'hi' ? 2 : 0);   // bit 1 low half, bit 2 high half

/* ───────── items (§3.2.1) and recipes (§3.2.3) ───────── */
export const ITEMS = Object.freeze({
  situt: { he: 'שולחן סיתות', cost: { gazit: 3 } },
  nagar: { he: 'שולחן נגר', cost: { etz: 3 } },
  izmelim: { he: 'מתלה אזמלים', cost: { etz: 2 } },
  masor: { he: 'מסור', cost: { etz: 1, nechoshet: 1 } },
  argaz: { he: 'ארגז אבנים', cost: { etz: 2, gevil: 1 } },
  korot: { he: 'ערימת קורות', cost: { etz: 3 } },
  madaf: { he: 'מדף', cost: { etz: 2 } },
  mizran: { he: 'מזרן', cost: { even: 2 } },
  chavit: { he: 'חבית מים', cost: { etz: 2 } },
  menora: { he: 'מנורת שמן', cost: { nechoshet: 1, even: 1 } },
  bor: { he: 'בור', cost: { gevil: 3 } },
  tanur: { he: 'תנור', cost: { gevil: 3, sid: 1 } },
  dli: { he: 'דלי', cost: { etz: 2 } },
  kad: { he: 'כד', cost: { sid: 2 } },
  sak: { he: 'שק סיד', cost: { sid: 2 } },
  megila: { he: 'מעמד מגילה', cost: { etz: 2 } },
  safsal: { he: 'ספסל', cost: { etz: 2 } },
  kur: { he: 'כור', cost: { nechoshet: 3, gevil: 1 } },
  sadan: { he: 'סדן', cost: { nechoshet: 3 } },
  mapuach: { he: 'מפוח', cost: { etz: 2, nechoshet: 1 } },
});
export const RECIPES = Object.freeze([
  { id: 1, he: 'סדנת סתת', items: ['situt', 'izmelim', 'argaz'], stage: 1, grade: 'a', deco: 'agan' },
  { id: 2, he: 'מחסן כלים', items: ['madaf', 'madaf', 'madaf', 'chavit'], stage: 2, grade: 'a', deco: 'sal' },
  { id: 3, he: 'בור סיד', items: ['bor', 'dli', 'sak'], stage: 3, grade: 'a', deco: 'kirSid' },
  { id: 4, he: 'נגרייה', items: ['nagar', 'masor', 'korot'], stage: 4, grade: 'b', deco: 'safsalKatan' },
  { id: 5, he: 'חדר שינה של בונים', items: ['mizran', 'mizran', 'menora'], stage: 6, grade: 'b', deco: 'shatiach' },
  { id: 6, he: 'מטבח המחנה', items: ['tanur', 'nagar', 'kad'], stage: 8, grade: 'b', deco: 'lechem' },
  { id: 7, he: 'חדר לוחות השעווה', items: ['nagar', 'megila', 'safsal', 'safsal'], stage: 10, grade: 'c', deco: 'luach' },
  { id: 8, he: 'בית מלאכת נחושת', items: ['kur', 'sadan', 'mapuach'], stage: 12, grade: 'c', deco: 'menoratNechoshet' },
]);
export const GRADE_PTS = Object.freeze({ a: 20, b: 40, c: 80 });
export const DECOS = Object.freeze({
  agan: { he: 'אגן אבן קטן', price: 1 }, sal: { he: 'סל כלים', price: 1 }, kirSid: { he: 'קיר מסויד', price: 1, block: 'sid' },
  safsalKatan: { he: 'ספסל קטן', price: 1 }, shatiach: { he: 'שטיח', price: 2 }, lechem: { he: 'כיכר לחם על מגש', price: 1 },
  luach: { he: 'לוח שעווה תלוי', price: 2 }, menoratNechoshet: { he: 'מנורת נחושת', price: 2 },
  // the shop's shelf "למחנה" only (dinars buy only decorations, §4)
  ets: { he: 'עץ זית בעציץ', price: 2 }, perach: { he: 'עציץ פרחים', price: 1 }, degel: { he: 'דגל צבעוני', price: 1 }, kad2: { he: 'כד מים גדול', price: 1 },
});
export const SHOP_DECOS = Object.freeze(['perach', 'degel', 'kad2', 'ets']);
export const MAX_DECOS = 60, MAX_BLOCKS = 3000, ROW_MAX = 12, UNDO_MAX = 20;

/* ───────── tiers and unlocks (§6) ───────── */
export const TIERS = Object.freeze({ a: { area: 12, h: 6 }, b: { area: 20, h: 8 }, c: { area: 28, h: 10 } });
export function tierOf(done) { return done.has(10) ? 'c' : done.has(4) ? 'b' : 'a'; }
export const STAGE1_GAMES = Object.freeze(['bkia', 'hovala', 'choma', 'miluy']);
/** the camp opens after the first star in each of stage 1's four minigames (§6) */
export function campOpen(rec) { return STAGE1_GAMES.every((k) => rec && rec[k] && ((rec[k].stars | 0) > 0 || (rec[k].lv | 0) > 1)); }
export function recipesOpen(done) { return RECIPES.filter((r) => r.stage === 1 ? true : done.has(r.stage)).map((r) => r.id); }
export const keshetOpen = (done) => done.has(12);

/* ───────── the state and its save ───────── */
export function fresh() {
  return {
    v: VERSION, inv: { gevil: 0, gazit: 0, etz: 0, sid: 0, nechoshet: 0 }, cart: {}, paid: {}, backfilled: false,
    plot: { blocks: [], items: [], decos: [] }, decoInv: {}, models: [null, null, null], recipes: [], dagam: {}, keshet: { paid: false, best: 0, gaps: {} }, roomLv: {},
    row: false, kohen: null, tut: 0, arrivals: 0, roomDeco: {}, seenOpen: false, lastTier: 'a', seenRecipes: [], tierSeen: 'a',
  };
}
export function norm(s) {
  const f = fresh();
  if (!s || typeof s !== 'object' || s.v !== VERSION) return f;
  const o = { ...f, ...s };
  o.inv = { ...f.inv, ...(s.inv || {}) }; o.cart = { ...(s.cart || {}) }; o.paid = { ...(s.paid || {}) };
  o.plot = { blocks: Array.isArray(s.plot && s.plot.blocks) ? s.plot.blocks : [], items: Array.isArray(s.plot && s.plot.items) ? s.plot.items : [], decos: Array.isArray(s.plot && s.plot.decos) ? s.plot.decos : [] };
  o.models = [0, 1, 2].map((i) => (Array.isArray(s.models) && s.models[i]) || null);
  o.keshet = { ...f.keshet, ...(s.keshet || {}) };
  for (const k of ['recipes', 'seenRecipes']) o[k] = Array.isArray(s[k]) ? s[k] : [];
  for (const k of ['dagam', 'decoInv', 'roomDeco', 'roomLv']) o[k] = { ...(s[k] || {}) };
  o.keshet.gaps = { ...((s.keshet && s.keshet.gaps) || {}) };
  return o;
}
export function load(store) { try { return norm(JSON.parse(store.getItem(saveKey(SAVE_KEY)) || 'null')); } catch (e) { return fresh(); } }
export function save(store, s) { try { store.setItem(saveKey(SAVE_KEY), JSON.stringify(s)); return true; } catch (e) { return false; } }

/* ───────── the stars ledger (§4): only new stars pay, each level its own row ───────── */
/** a result: game k, level lv, stars 0..3 → { mat, n } added to the cart (0 when no new star or no material) */
export function creditStars(s, k, lv, stars, st) {
  const mat = matOfGame(k, st); if (!mat) return { mat: null, n: 0 };
  const key = `${k}:${lv | 0 || 1}`, had = s.paid[key] | 0, now = Math.max(had, Math.min(3, stars | 0));
  const n = STAR_UNITS[now] - STAR_UNITS[had];
  if (n <= 0) return { mat, n: 0 };
  s.paid[key] = now; s.cart[mat] = (s.cart[mat] | 0) + n;
  return { mat, n };
}
/** the first visit: the stars earned before the camp existed (the base keeps the best stars and the level per game; the levels under it
 *  were passed with ★★★, so they count three) */
export function backfill(s, rec) {
  if (s.backfilled) return [];
  s.backfilled = true; const out = [];
  for (const [k, r] of Object.entries(rec || {})) {
    const lv = Math.max(1, r.lv | 0);
    for (let l = 1; l < lv; l++) { const c = creditStars(s, k, l, 3); if (c.n) out.push(c); }
    const c = creditStars(s, k, lv, r.stars | 0); if (c.n) out.push(c);
  }
  return out;
}
/** the cart unloads into the stock → the list of { mat, n } it brought; one more arrival (a room's decoration waits for it, §3.2.3) */
export function unload(s) {
  const got = Object.entries(s.cart).filter(([, n]) => n > 0).map(([mat, n]) => ({ mat, n }));
  if (!got.length) return [];
  for (const { mat, n } of got) s.inv[mat] = (s.inv[mat] | 0) + n;
  s.cart = {}; s.arrivals = (s.arrivals | 0) + 1;
  return got;
}
export const cartSize = (s) => Object.values(s.cart).reduce((a, n) => a + (n | 0), 0);

/* ───────── a board: the blocks of the plot, of a model or of the arch's frame ───────── */
const K = (x, y, z) => `${x},${y},${z}`;
/**
 * createBoard({ w, d, h, unlimited, inv, area }) — x 0…w−1, z 0…d−1, y 0…h−1. `area` = the active square in the board's centre (the plot's
 * tier); `inv` the stock object it spends from (unlimited: the model table, nothing spent).
 */
export function createBoard(o = {}) {
  const B = {
    w: o.w || 28, d: o.d || 28, h: o.h || 6, area: o.area || o.w || 28, unlimited: !!o.unlimited, inv: o.inv || {}, max: o.max || MAX_BLOCKS,
    cells: new Map(), items: new Map(), decos: new Map(), undo: [], redo: [], rev: 0,
  };
  B.lo = () => Math.floor((B.w - B.area) / 2);
  B.inArea = (x, z) => { const a = B.lo(); return x >= a && x < a + B.area && z >= a && z < a + B.area && x < B.w && z < B.d; };
  B.inBoard = (x, y, z) => x >= 0 && x < B.w && z >= 0 && z < B.d && y >= 0;
  B.get = (x, y, z) => B.cells.get(K(x, y, z)) || null;
  B.count = () => B.cells.size;
  B.has = (m, n = 1) => B.unlimited || MATS[m] && MATS[m].free || (B.inv[m] | 0) >= n;
  B.spend = (m, n = 1) => { if (B.unlimited || (MATS[m] && MATS[m].free)) return; B.inv[m] = (B.inv[m] | 0) - n; };
  B.refund = (m, n = 1) => { if (B.unlimited || (MATS[m] && MATS[m].free)) return; B.inv[m] = (B.inv[m] | 0) + n; };
  /** something to lean on: the floor, or a face of a block (or of an item's cell below for nothing) */
  B.supported = (x, y, z) => y === 0 || [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].some(([a, b, c]) => B.cells.has(K(x + a, y + b, z + c)));
  /** why a cell cannot take this shape → '' when it can: 'lock' (outside the tier's square) · 'high' · 'full' (the plot full) · 'occupied' · 'air' (nothing to lean on) · 'mat' */
  B.why = (x, y, z, shape, mat) => {
    if (!B.inBoard(x, y, z) || x >= B.w || z >= B.d) return 'lock';
    if (!B.inArea(x, z)) return 'lock';
    if (y >= B.h) return 'high';
    const c = B.get(x, y, z);
    if (c) { if ((shape === 'lo' && c.s === 'hi') || (shape === 'hi' && c.s === 'lo')) { if (!B.has(mat)) return 'mat'; return ''; } return 'occupied'; }
    if (B.items.has(K(x, y, z)) || B.decos.has(K(x, y, z))) return 'occupied';
    if (B.cells.size >= B.max) return 'full';
    if (!B.supported(x, y, z)) return 'air';
    if (!B.has(mat)) return 'mat';
    return '';
  };
  function rawPut(x, y, z, s, r, m, f) {
    const k = K(x, y, z), c = B.cells.get(k);
    if (c && ((s === 'lo' && c.s === 'hi') || (s === 'hi' && c.s === 'lo'))) { const lo = s === 'lo' ? m : c.m, hi = s === 'hi' ? m : c.m; B.cells.set(k, { s: 'dbl', r: 0, m: lo, m2: hi, ...(c.f || f ? { f: c.f || f } : {}) }); return { merged: true, prev: c }; }
    B.cells.set(k, f ? { s, r: r | 0, m, f } : { s, r: r | 0, m }); return { merged: false };
  }
  function rawDel(x, y, z) { const k = K(x, y, z), c = B.cells.get(k); if (c) B.cells.delete(k); return c; }
  function pushUndo(a) { B.undo.push(a); if (B.undo.length > UNDO_MAX) B.undo.shift(); B.redo.length = 0; B.rev++; }
  /** one block → { ok, why } (−1 from the stock) */
  B.place = (x, y, z, shape, rot, mat, opt = {}) => {
    const w = B.why(x, y, z, shape, mat); if (w) return { ok: false, why: w };
    const r = rawPut(x, y, z, shape, rot, mat, opt.f | 0); B.spend(mat);
    if (!opt.noUndo) pushUndo({ t: 'place', list: [[x, y, z, shape, rot | 0, mat, r.merged ? r.prev : null, opt.f | 0]] });
    B.rev++; return { ok: true, merged: r.merged };
  };
  /** the cells of a row from (x,y,z) along axis a ∈ 'x' | 'z' | 'y', sign ±1, length n (≤ 12) → [{x,y,z,ok,why}], cut to what the stock pays */
  B.rowCells = (x, y, z, a, sg, n, shape, mat) => {
    n = Math.max(1, Math.min(ROW_MAX, n | 0)); const out = []; let left = B.unlimited || (MATS[mat] && MATS[mat].free) ? 1e9 : (B.inv[mat] | 0);
    const tmp = [];   // (each cell leans on the one before it in the row, so a row may run along the air from a supported start)
    for (let i = 0; i < n; i++) {
      const cx = x + (a === 'x' ? sg * i : 0), cy = y + (a === 'y' ? sg * i : 0), cz = z + (a === 'z' ? sg * i : 0);
      let why = '';
      if (!B.inBoard(cx, cy, cz) || !B.inArea(cx, cz)) why = 'lock';
      else if (cy >= B.h) why = 'high';
      else if (B.cells.has(K(cx, cy, cz)) || B.items.has(K(cx, cy, cz)) || B.decos.has(K(cx, cy, cz))) why = 'occupied';
      else if (B.cells.size + tmp.length >= B.max) why = 'full';
      else if (!(B.supported(cx, cy, cz) || (tmp.length && i > 0 && out[i - 1].ok))) why = 'air';
      else if (left <= 0) why = 'mat';
      if (!why) { left--; tmp.push(1); }
      out.push({ x: cx, y: cy, z: cz, ok: !why, why });
      if (why && why !== 'mat') { for (let j = i + 1; j < n; j++) out.push({ x: x + (a === 'x' ? sg * j : 0), y: y + (a === 'y' ? sg * j : 0), z: z + (a === 'z' ? sg * j : 0), ok: false, why: 'cut' }); break; }
    }
    return out;
  };
  /** a rectangle (build 149 review): from (x,y,z) n1 cells along a1 (sign s1) × n2 along a2 (s2), each side ≤ 12; a cell leans on the
   *  ground / a block, or on a cell of the same rectangle that already leans → [{x,y,z,ok,why}] (the stock cuts the last ones: 'mat') */
  B.rectCells = (x, y, z, a1, s1, n1, a2, s2, n2, shape, mat) => {
    n1 = Math.max(1, Math.min(ROW_MAX, n1 | 0)); n2 = Math.max(1, Math.min(ROW_MAX, n2 | 0));
    let left = B.unlimited || (MATS[mat] && MATS[mat].free) ? 1e9 : (B.inv[mat] | 0);
    const at = (i, j) => [x + (a1 === 'x' ? s1 * i : 0) + (a2 === 'x' ? s2 * j : 0), y + (a1 === 'y' ? s1 * i : 0) + (a2 === 'y' ? s2 * j : 0), z + (a1 === 'z' ? s1 * i : 0) + (a2 === 'z' ? s2 * j : 0)];
    const list = []; for (let j = 0; j < n2; j++) for (let i = 0; i < n1; i++) { const [cx, cy, cz] = at(i, j); list.push({ x: cx, y: cy, z: cz, ok: false, why: '' }); }
    const okSet = new Set(); let fresh = 0;
    for (const c of list) {
      if (!B.inBoard(c.x, c.y, c.z) || !B.inArea(c.x, c.z)) c.why = 'lock';
      else if (c.y >= B.h) c.why = 'high';
      else if (B.cells.has(K(c.x, c.y, c.z)) || B.items.has(K(c.x, c.y, c.z)) || B.decos.has(K(c.x, c.y, c.z))) c.why = 'occupied';
    }
    // the cells that lean: from the ground / blocks outward through the rectangle (a few passes are enough for 12 × 12)
    for (let pass = 0; pass < 24; pass++) {
      let grew = false;
      for (const c of list) {
        if (c.why || c.ok) continue;
        const nb = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].some(([a, b, d]) => okSet.has(K(c.x + a, c.y + b, c.z + d)));
        if (!(B.supported(c.x, c.y, c.z) || nb)) continue;
        if (B.cells.size + fresh >= B.max) { c.why = 'full'; continue; }
        if (left <= 0) { c.why = 'mat'; continue; }
        c.ok = true; left--; fresh++; okSet.add(K(c.x, c.y, c.z)); grew = true;
      }
      if (!grew) break;
    }
    for (const c of list) if (!c.ok && !c.why) c.why = 'air';
    return list;
  };
  /** the row placed as ONE undo step → number placed */
  B.placeRow = (cells, shape, rot, mat, f = 0) => {
    const list = [];
    for (const c of cells) { if (!c.ok) continue; if (!B.has(mat)) break; const r = rawPut(c.x, c.y, c.z, shape, rot, mat, f | 0); B.spend(mat); list.push([c.x, c.y, c.z, shape, rot | 0, mat, r.merged ? r.prev : null, f | 0]); }
    if (list.length) pushUndo({ t: 'place', list });
    B.rev++; return list.length;
  };
  /** the last n steps, all removals, become one step (the erase brush: one ↶ brings the whole stroke back) */
  B.groupUndo = (n) => {
    n = Math.min(n | 0, B.undo.length); if (n < 2) return false;
    const tail = B.undo.slice(-n); if (!tail.every((a) => a.t === 'remove')) return false;
    B.undo.splice(-n, n, { t: 'remove', list: tail.flatMap((a) => a.list) }); return true;
  };
  /** the last two steps (a lift and a set-down) become one move: one ↶ puts the item back where it stood */
  B.groupMove = () => {
    const n = B.undo.length; if (n < 2) return false; const a = B.undo[n - 2], b = B.undo[n - 1];
    const ok = (a.t === 'unitem' && b.t === 'item') || (a.t === 'undeco' && b.t === 'deco'); if (!ok) return false;
    B.undo.splice(n - 2, 2, { t: 'multi', acts: [a, b] }); return true;
  };
  /** remove what is in a cell (a block, an item or a decoration) → { ok, what } — everything comes back in full */
  B.remove = (x, y, z, opt = {}) => {
    const k = K(x, y, z);
    if (B.items.has(k)) { const it = B.items.get(k); B.items.delete(k); for (const [m, n] of Object.entries(ITEMS[it.t].cost)) B.refund(m, n); if (!opt.noUndo) pushUndo({ t: 'unitem', list: [[x, y, z, it.t, it.r]] }); B.rev++; return { ok: true, what: 'item', t: it.t }; }
    if (B.decos.has(k)) { const d = B.decos.get(k); B.decos.delete(k); B.decoBack && B.decoBack(d.t); if (!opt.noUndo) pushUndo({ t: 'undeco', list: [[x, y, z, d.t, d.r]] }); B.rev++; return { ok: true, what: 'deco', t: d.t }; }
    const c = rawDel(x, y, z); if (!c) return { ok: false };
    B.refund(c.m); if (c.s === 'dbl') B.refund(c.m2);
    if (!opt.noUndo) pushUndo({ t: 'remove', list: [[x, y, z, c]] });
    B.rev++; return { ok: true, what: 'block', c };
  };
  /** an item on a floor (§3.2.1: only on the ground or on a block's top) → { ok, why } */
  B.canItem = (x, y, z, t) => {
    if (!B.inBoard(x, y, z) || !B.inArea(x, z)) return 'lock';
    if (y >= B.h) return 'high';
    if (B.cells.has(K(x, y, z)) || B.items.has(K(x, y, z)) || B.decos.has(K(x, y, z))) return 'occupied';
    if (!(y === 0 || floorTop(B.get(x, y - 1, z)))) return 'floor';
    if (t && ITEMS[t]) for (const [m, n] of Object.entries(ITEMS[t].cost)) if (!B.has(m, n)) return 'mat';
    return '';
  };
  B.placeItem = (x, y, z, t, rot) => {
    const w = B.canItem(x, y, z, t); if (w) return { ok: false, why: w };
    for (const [m, n] of Object.entries(ITEMS[t].cost)) B.spend(m, n);
    B.items.set(K(x, y, z), { t, r: rot | 0 }); pushUndo({ t: 'item', list: [[x, y, z, t, rot | 0]] }); B.rev++; return { ok: true };
  };
  B.placeDeco = (x, y, z, t, rot) => {
    const w = B.canItem(x, y, z, null); if (w) return { ok: false, why: w };
    if (B.decos.size >= MAX_DECOS) return { ok: false, why: 'decos' };
    if (B.decoTake && !B.decoTake(t)) return { ok: false, why: 'mat' };
    B.decos.set(K(x, y, z), { t, r: rot | 0 }); pushUndo({ t: 'deco', list: [[x, y, z, t, rot | 0]] }); B.rev++; return { ok: true };
  };
  function apply(a, back) {
    if (a.t === 'multi') { for (const x of (back ? [...a.acts].reverse() : a.acts)) apply(x, back); return; }
    const L = a.list;
    if (a.t === 'place') for (const [x, y, z, s, r, m, prev, f] of (back ? [...L].reverse() : L)) {
      if (back) { rawDel(x, y, z); B.refund(m); if (prev) B.cells.set(K(x, y, z), prev); }
      else { rawPut(x, y, z, s, r, m, f); B.spend(m); }
    }
    else if (a.t === 'remove') for (const [x, y, z, c] of L) {
      if (back) { B.cells.set(K(x, y, z), c); B.spend(c.m); if (c.s === 'dbl') B.spend(c.m2); }
      else { rawDel(x, y, z); B.refund(c.m); if (c.s === 'dbl') B.refund(c.m2); }
    }
    else if (a.t === 'item' || a.t === 'unitem') for (const [x, y, z, t, r] of L) {
      const add = (a.t === 'item') !== back;
      if (add) { B.items.set(K(x, y, z), { t, r }); for (const [m, n] of Object.entries(ITEMS[t].cost)) B.spend(m, n); }
      else { B.items.delete(K(x, y, z)); for (const [m, n] of Object.entries(ITEMS[t].cost)) B.refund(m, n); }
    }
    else if (a.t === 'deco' || a.t === 'undeco') for (const [x, y, z, t, r] of L) {
      const add = (a.t === 'deco') !== back;
      if (add) { B.decos.set(K(x, y, z), { t, r }); B.decoTake && B.decoTake(t); } else { B.decos.delete(K(x, y, z)); B.decoBack && B.decoBack(t); }
    }
  }
  /** can the step be undone with the stock as it is (an undo of a removal spends again) */
  const affordable = (a, back) => {
    if (B.unlimited || a.t === 'multi') return true;   // (a move costs nothing either way)
    const need = {};
    const add = (m, n) => { if (!(MATS[m] && MATS[m].free)) need[m] = (need[m] | 0) + n; };
    if (a.t === 'remove' && back) for (const [, , , c] of a.list) { add(c.m, 1); if (c.s === 'dbl') add(c.m2, 1); }
    if (a.t === 'place' && !back) for (const [, , , , , m] of a.list) add(m, 1);
    if (((a.t === 'item' && !back) || (a.t === 'unitem' && back))) for (const [, , , t] of a.list) for (const [m, n] of Object.entries(ITEMS[t].cost)) add(m, n);
    return Object.entries(need).every(([m, n]) => (B.inv[m] | 0) >= n);
  };
  B.doUndo = () => { const a = B.undo[B.undo.length - 1]; if (!a || !affordable(a, true)) return false; B.undo.pop(); apply(a, true); B.redo.push(a); B.rev++; return true; };
  B.doRedo = () => { const a = B.redo[B.redo.length - 1]; if (!a || !affordable(a, false)) return false; B.redo.pop(); apply(a, false); B.undo.push(a); B.rev++; return true; };
  /** the packed lists (§9: x, y, z, shape, way, material) */
  B.pack = () => ({
    blocks: [...B.cells.entries()].map(([k, c]) => [...k.split(',').map(Number), c.s, c.r | 0, c.m, ...(c.m2 || c.f ? [c.m2 || 0] : []), ...(c.f ? [c.f] : [])]),   // (a finish 1…2 after the second half's slot)
    items: [...B.items.entries()].map(([k, it]) => [...k.split(',').map(Number), it.t, it.r | 0]),
    decos: [...B.decos.entries()].map(([k, d]) => [...k.split(',').map(Number), d.t, d.r | 0]),
  });
  B.unpack = (p) => {
    B.cells.clear(); B.items.clear(); B.decos.clear();
    for (const b of (p && p.blocks) || []) { const [x, y, z, s, r, m, m2, f] = b; if (MATS[m]) B.cells.set(K(x, y, z), { s, r, m, ...(m2 && MATS[m2] ? { m2 } : {}), ...(f ? { f: f | 0 } : {}) }); }
    for (const b of (p && p.items) || []) { const [x, y, z, t, r] = b; if (ITEMS[t]) B.items.set(K(x, y, z), { t, r }); }
    for (const b of (p && p.decos) || []) { const [x, y, z, t, r] = b; if (DECOS[t]) B.decos.set(K(x, y, z), { t, r }); }
    B.undo.length = 0; B.redo.length = 0; B.rev++;
  };
  return B;
}
const floorTop = (c) => !!c && (c.s === 'full' || c.s === 'dbl' || c.s === 'hi' || c.s === 'stair' || c.s === 'lo');   // (a low half's top is a step to stand on too)

/* ───────── rooms (§3.2.2, the closed algorithm) ───────── */
/** a floor cell: its standing surface (the ground at y 0, or a block's top under it) free for 2 over it (items and decorations do not count) */
export function isFloor(B, x, y, z) {
  if (x < 0 || z < 0 || x >= B.w || z >= B.d || y < 0) return false;
  if (!(y === 0 || floorTop(B.get(x, y - 1, z)))) return false;
  return !B.get(x, y, z) && !B.get(x, y + 1, z);
}
/** a wall column at the floor's height y: 2 cells over it filled without a gap (full, stair, double; a high half without a low one never closes) */
export function isWall(B, x, y, z) {
  if (x < 0 || z < 0 || x >= B.w || z >= B.d) return false;
  const a = B.get(x, y, z), b = B.get(x, y + 1, z);
  return !!a && !!b && fills(a.s) === 3 && fills(b.s) === 3;
}
/** an opening: a floor cell with wall columns on both sides along one axis and not along the other (a gap 1 wide in a wall) */
export function isOpening(B, x, y, z) {
  if (!isFloor(B, x, y, z)) return false;
  const ax = isWall(B, x - 1, y, z) && isWall(B, x + 1, y, z), az = isWall(B, x, y, z - 1) && isWall(B, x, y, z + 1);
  return ax !== az;
}
/** a cell of a gap 2 wide (for the "not closed" sign): along one axis a wall, this cell, one more floor cell, a wall */
function isGap2(B, x, y, z) {
  if (!isFloor(B, x, y, z) || isOpening(B, x, y, z)) return false;
  for (const [a, b] of [[1, 0], [0, 1]]) {
    if (isWall(B, x - a, y, z - b) && isFloor(B, x + a, y, z + b) && !isOpening(B, x + a, y, z + b) && isWall(B, x + 2 * a, y, z + 2 * b)) return true;
    if (isWall(B, x + a, y, z + b) && isFloor(B, x - a, y, z - b) && !isOpening(B, x - a, y, z - b) && isWall(B, x - 2 * a, y, z - 2 * b)) return true;
  }
  return false;
}
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** one flood fill from a floor cell at height y; `stop` cells (openings, and in the second pass the 2-wide gaps) are never entered */
function fill(B, x0, y, z0, cap, stopGap) {
  const seen = new Set([`${x0},${z0}`]), list = [[x0, z0]], q = [[x0, z0]];
  let over = false;
  while (q.length) {
    const [x, z] = q.shift();
    for (const [a, b] of N4) {
      const nx = x + a, nz = z + b, k = `${nx},${nz}`; if (seen.has(k)) continue;
      if (!isFloor(B, nx, y, nz) || isOpening(B, nx, y, nz) || (stopGap && isGap2(B, nx, y, nz))) continue;
      seen.add(k); list.push([nx, nz]); q.push([nx, nz]);
      if (list.length > cap) { over = true; break; }
    }
    if (over) break;
  }
  return { seen, list, over };
}
/** the outer border of a fill: every neighbour outside it is a wall column or an opening (or a 2-wide gap's cell in the second pass) → { closed, openings, gaps } */
function border(B, F, y, gapOk) {
  const ops = new Set(), gaps = new Set(); let closed = true;
  for (const [x, z] of F.list) for (const [a, b] of N4) {
    const nx = x + a, nz = z + b; if (F.seen.has(`${nx},${nz}`)) continue;
    if (isWall(B, nx, y, nz)) continue;
    if (isOpening(B, nx, y, nz)) { ops.add(`${nx},${nz}`); continue; }
    if (gapOk && isGap2(B, nx, y, nz)) { gaps.add(`${nx},${nz}`); continue; }
    closed = false;
  }
  return { closed, openings: ops.size, gaps: [...gaps].map((s) => s.split(',').map(Number)) };
}
/** the items standing on a fill's floor cells → { t: n } */
function itemsIn(B, F, y) { const out = {}; for (const [x, z] of F.list) { const it = B.items.get(K(x, y, z)); if (it) out[it.t] = (out[it.t] | 0) + 1; } return out; }
const need = (r) => r.items.reduce((m, t) => ((m[t] = (m[t] | 0) + 1), m), {});
const missing = (r, have) => Object.entries(need(r)).reduce((a, [t, n]) => a + Math.max(0, n - (have[t] | 0)), 0);
/**
 * every room of the board → { rooms: [{ key, recipe|null, cells, y, centre, openings }], signs: [{ at, text }] }
 *   open: the recipe ids that are open (§6). A fill that reaches 41 is "outside" and stops; one closed but over 40 says "החדר גדול מדי".
 */
export function findRooms(B, open = RECIPES.map((r) => r.id)) {
  const rooms = [], signs = [], done = new Set();
  const ys = new Set([0]); for (const k of B.cells.keys()) { const y = +k.split(',')[1]; ys.add(y + 1); }
  for (const y of [...ys].sort((a, b) => a - b)) {
    if (y >= B.h) continue;
    for (let x = 0; x < B.w; x++) for (let z = 0; z < B.d; z++) {
      const id = `${x},${y},${z}`; if (done.has(id)) continue;
      if (!isFloor(B, x, y, z) || isOpening(B, x, y, z)) continue;
      const F = fill(B, x, y, z, 40, false);
      if (F.over) {   // (outside: mark it all, so the next start does not fill it again; a closed hall over 40 says so)
        const big = fill(B, x, y, z, 900, false); for (const [a, b] of big.list) done.add(`${a},${y},${b}`);
        if (!big.over && big.list.length > 40) { const bd = border(B, big, y, false); if (bd.closed && bd.openings >= 1 && bd.openings <= 4) signs.push({ at: centreOf(big.list, y), text: 'החדר גדול מדי', kind: 'big' }); }
        continue;
      }
      for (const [a, b] of F.list) done.add(`${a},${y},${b}`);
      const bd = border(B, F, y, false), n = F.list.length;
      if (bd.closed && n >= 4 && bd.openings >= 1 && bd.openings <= 4) {
        const have = itemsIn(B, F, y), rec = RECIPES.find((r) => open.includes(r.id) && missing(r, have) === 0) || null;
        const key = `${y}:${F.list.map(([a, b]) => a + '.' + b).sort()[0]}:${n}`;
        rooms.push({ key, recipe: rec ? rec.id : null, cells: F.list, y, centre: centreOf(F.list, y), openings: bd.openings, items: have });
        if (!rec) {   // the meter (§3.2.2): one item missing → its name, never the whole answer
          let best = null; for (const r of RECIPES) if (open.includes(r.id)) { const m = missing(r, have); if (m === 1 && Object.keys(have).length) { best = r; break; } }
          if (best) { const t = Object.entries(need(best)).find(([tt, nn]) => (have[tt] | 0) < nn)[0]; signs.push({ at: centreOf(F.list, y), text: `חסר: ${ITEMS[t].he}`, kind: 'miss', recipe: best.id }); }
        }
      }
    }
    // the second pass: a fill 4…40 that is closed but for a gap 2 wide → "החדר לא סגור"
    for (let x = 0; x < B.w; x++) for (let z = 0; z < B.d; z++) {
      if (!isFloor(B, x, y, z) || isOpening(B, x, y, z) || isGap2(B, x, y, z)) continue;
      if (rooms.some((r) => r.y === y && r.cells.some(([a, b]) => a === x && b === z))) continue;
      const F = fill(B, x, y, z, 40, true); if (F.over || F.list.length < 4) continue;
      const bd = border(B, F, y, true);
      if (bd.closed && bd.gaps.length && !signs.some((s) => s.kind === 'open' && s.y === y && F.list.some(([a, b]) => a === s.cx && b === s.cz))) signs.push({ at: { x: bd.gaps[0][0] + 0.5, y, z: bd.gaps[0][1] + 0.5 }, text: 'החדר לא סגור', kind: 'open', y, cx: x, cz: z });
    }
  }
  return { rooms, signs };
}
function centreOf(list, y) { let sx = 0, sz = 0; for (const [x, z] of list) { sx += x; sz += z; } return { x: sx / list.length + 0.5, y, z: sz / list.length + 0.5 }; }

/** a room's level (build 149 review, DQB2's room grades): ★ the recipe · ★★ 2 decorations inside · ★★★ 4 → 1…3 */
export function roomLevel(B, room) {
  let n = 0; for (const [x, z] of room.cells) if (B.decos.has(`${x},${room.y},${z}`)) n++;
  return n >= 4 ? 3 : n >= 2 ? 2 : 1;
}
export const ROOM_LV_PTS = 10;

/* ───────── the arch (§3.2.4) ───────── */
/**
 * the arch's frame: two pillars `gap` apart (3…5) and 4 rows over them; stones = [[i, j]] in the plane (i across 0…gap+1, j up 0…3, the
 * pillars' tops at j −1 under i 0 and i gap+1). keystone = the top middle cell. Each stone must lean on two neighbours (8 ways; the
 * pillar's top counts as a neighbour), and the line between its two contacts must not leave the stone: green ≤ 0.5 from its centre,
 * yellow ≤ 0.85, red beyond, or with fewer than two. Nothing falls (המחשה, a simple line of thrust).
 */
export function archFrame(gap) { const g = Math.max(3, Math.min(5, gap | 0)); return { gap: g, w: g + 2, rows: 4, key: { i: (g + 1) / 2, j: g >= 5 ? 3 : 2 } }; }
export function archCheck(fr, stones) {
  const S = stones.map(([i, j]) => ({ i, j })), at = (i, j) => S.some((s) => s.i === i && s.j === j);
  const L = { i: 0, j: -1 }, R = { i: fr.w - 1, j: -1 };   // the pillars' tops
  const nb = (a, b) => Math.abs(a.i - b.i) <= 1 && Math.abs(a.j - b.j) <= 1 && !(a.i === b.i && a.j === b.j);
  // the colour of a stone between its two contacts: half way to each neighbour; the distance of its centre from the line between them
  const colour = (a, s, b) => { const ax = (a.i + s.i) / 2, ay = (a.j + s.j) / 2, bx = (b.i + s.i) / 2, by = (b.j + s.j) / 2; const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1, d = Math.abs((s.i - ax) * dy - (s.j - ay) * dx) / len; return d <= 0.5 ? 'green' : d <= 0.85 ? 'yellow' : 'red'; };
  // build 149 review: every simple path pillar → stones → pillar is tried (≤ 9 stones), and the best one carries the arch: the most green,
  // then the fewest red, then the most stones — never a greedy guess that paints a good arch red
  let best = null;
  const score = (path) => { let g = 0, y = 0, r = 0; for (let n = 1; n < path.length - 1; n++) { const c = colour(path[n - 1], path[n], path[n + 1]); if (c === 'green') g++; else if (c === 'yellow') y++; else r++; } return g * 100 + y * 10 - r * 50 + (path.length - 2); };
  const used = new Set();
  const dfs = (cur, path) => {
    if (nb(cur, R) && path.length > 1) { const p = [...path, R], sc = score(p); if (!best || sc > best.sc) best = { p, sc }; }
    for (const s of S) { if (used.has(s) || !nb(cur, s)) continue; used.add(s); path.push(s); dfs(s, path); path.pop(); used.delete(s); }
  };
  dfs(L, [L]);
  const col = new Map(); for (const s of S) col.set(s, 'red');
  let chain;
  if (best) { chain = best.p; for (let n = 1; n < chain.length - 1; n++) col.set(chain[n], colour(chain[n - 1], chain[n], chain[n + 1])); }
  else {
    // not reaching yet: the longest run from the left pillar, its stones yellow (on the way), the rest red
    let run = [L]; const walk = (cur, path) => { if (path.length > run.length) run = path.slice(); for (const s of S) { if (used.has(s) || !nb(cur, s)) continue; used.add(s); path.push(s); walk(s, path); path.pop(); used.delete(s); } };
    walk(L, [L]); chain = run; for (const s of run.slice(1)) col.set(s, 'yellow');
  }
  const reached = !!best;
  const keyIn = at(Math.floor(fr.key.i), fr.key.j) || at(Math.ceil(fr.key.i), fr.key.j);
  const all = S.length >= 5 && S.length <= 9 && reached && S.every((s) => col.get(s) === 'green');
  return { colors: stones.map((_, n) => col.get(S[n])), reached, keyIn, locked: all && keyIn, count: S.length, chain: chain.map((c) => [c.i, c.j]) };
}
/** the keystone cell(s): for an odd width one cell, else two (either may take it) */
export function keyCells(fr) { return fr.key.i % 1 ? [[Math.floor(fr.key.i), fr.key.j], [Math.ceil(fr.key.i), fr.key.j]] : [[fr.key.i, fr.key.j]]; }

/* ───────── the model challenge (§3.3) ───────── */
/**
 * the structures the child has built in the Temple, with rules that have a checked source in our specs (the rest are grey and do not count).
 * Stage 1 only for now (§12.6): the Mount's square (Middot 2:1, 500 × 500) and its wall all round.
 */
export const DAGAM = Object.freeze({
  har: {
    he: 'הר הבית', stage: 1,
    rules: [
      { id: 'square', he: 'הבסיס ריבוע: אורך ורוחב שווים', src: 'מדות ב, א ("חמש מאות אמה על חמש מאות אמה")' },
      { id: 'wall', he: 'חומה סוגרת מכל ארבעת הצדדים', src: 'מדות ב, א; אפיון שלב 1' },
      { id: 'flat', he: 'ראש ההר מיושר (משטח אחד)', src: 'אפיון שלב 1 (שיטוח ההר)' },
      { id: 'height', he: 'גובה החומה', src: null },   // (not settled in the source: grey)
    ],
  },
});
/** check a model board against a structure → { rules: [{ id, he, v: 'green'|'red'|'grey' }], stars } */
export function checkModel(B, id) {
  const D = DAGAM[id]; if (!D) return { rules: [], stars: 0 };
  const cells = [...B.cells.keys()].map((k) => k.split(',').map(Number));
  if (!cells.length) return { rules: D.rules.map((r) => ({ ...r, v: r.src ? 'red' : 'grey', bad: [], hint: r.src ? 'הלוח ריק: התחילו מבסיס של אבנים' : '' })), stars: 0, pct: 0 };
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const [x, , z] of cells) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  const W = x1 - x0 + 1, Dd = z1 - z0 + 1, has = (x, y, z) => B.cells.has(`${x},${y},${z}`);
  const v = {}, bad = {}, hint = {};
  // the square (build 149 review: a real base, not only the bounds): length = width ≥ 4, and the first layer whole under it
  const holes = []; for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if (!has(x, 0, z)) holes.push([x, 0, z]);
  if (W !== Dd || W < 4) { v.square = 'red'; hint.square = W < 4 || Dd < 4 ? 'הבסיס קטן מדי: לפחות 4 על 4' : `אורך ${W} ורוחב ${Dd}: השוו אותם`; const lng = W > Dd ? 'x' : 'z', m = Math.min(W, Dd); bad.square = cells.filter(([x, , z]) => (lng === 'x' ? x - x0 : z - z0) >= m); }
  else if (holes.length) { v.square = 'red'; hint.square = `יש ${holes.length} חורים בבסיס`; bad.square = holes; }
  else { v.square = 'green'; bad.square = []; }
  // the wall all round: on every cell of the base's edge, a stone on the base and one over it (the wall at least 2 high, continuous)
  const miss = [];
  if (W >= 3 && Dd >= 3) { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) if ((x === x0 || x === x1 || z === z0 || z === z1) && !(has(x, 0, z) && has(x, 1, z))) miss.push([x, 1, z]); }
  v.wall = W >= 3 && Dd >= 3 && !miss.length ? 'green' : 'red'; bad.wall = miss; hint.wall = W < 3 || Dd < 3 ? 'אין עדיין שטח לחומה' : miss.length ? `בחומה חסרות ${miss.length} אבנים (גובה 2 לפחות, מסביב)` : '';
  // the Mount's top levelled: inside the wall, nothing over the first layer
  const bumps = cells.filter(([x, y, z]) => x > x0 && x < x1 && z > z0 && z < z1 && y >= 1);
  v.flat = W >= 3 && Dd >= 3 && !bumps.length ? 'green' : 'red'; bad.flat = bumps; hint.flat = W < 3 || Dd < 3 ? 'אין עדיין שטח בתוך החומה' : bumps.length ? `${bumps.length} אבנים בולטות בתוך ההר` : '';
  const rules = D.rules.map((r) => ({ ...r, v: r.src ? v[r.id] || 'grey' : 'grey', bad: r.src ? bad[r.id] || [] : [], hint: r.src ? hint[r.id] || '' : 'המקור לא קובע; כל גובה טוב' }));
  const counted = rules.filter((r) => r.v !== 'grey'), ok = counted.filter((r) => r.v === 'green').length, pct = counted.length ? ok / counted.length : 0;
  const stars = pct >= 1 ? 3 : pct >= 0.66 ? 2 : pct >= 0.33 ? 1 : 0;
  return { rules, stars, pct };
}
/** the model points: the best kept, only the difference paid (★ 10, ★★ 20, ★★★ 40 in total) */
export const DAGAM_PTS = Object.freeze([0, 10, 20, 40]);
export function payModel(s, id, stars) { const had = s.dagam[id] | 0; if (stars <= had) return 0; s.dagam[id] = stars; return DAGAM_PTS[stars] - DAGAM_PTS[had]; }
