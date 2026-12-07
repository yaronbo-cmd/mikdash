/* ── build 158 ── h158/m-lishkot.js — the three chambers of rank 2 (layer 2; spec §6.1; wave 2 nusach 2 §ח1–ח3, tools: העצים 9.0/9.3,
 * הטלאים 9.2/9.5, הכלים 9.1/9.2). Pure. One loop each (PlateUp!): a REQUEST (a bubble on the roles board) → work in the hands
 * (1–2 min) → a DELIVERY seen in the world that changes a station of the next shift.
 *
 * ── לשכת העצים, "המערכה של מחר" (Mini Metro rows; Taanit 4:5 ✓ the families' wood days; Middot 2:5 ✓ "כל עץ שיש בו תולעת פסול
 *    מעל גבי המזבח"; Tamid 2:3 ✓ fig, walnut, oil-tree in use; olive and vine never). A caravan of a family brings logs. Each log: the
 *    lens shows a worm hole or none. Drag a log into one of the store's ROWS; a row FULL of kosher logs of ONE kind lights gold (a
 *    bonus); a wormy log put in a row "cuts" it (a crack is seen) until it is taken out to the side. Olive / vine go to the side too.
 *    DELIVERY: the gold rows → tomorrow's heap at station 7 has no olive or vine (link.etzim).
 * ── לשכת הטלאים, "הטלה של מחר" (Papers, Please; Arakhin 2:5 [ב] "ארבעה ימים קודם שחיטה"; Tamid 3:3 ✓): three lambs; two side by side
 *    under the lens, the same detail on both; one blemish shows ONLY when the lamb is turned. Mark each "תמים" or "מום".
 *    DELIVERY: a checked lamb in the pen; station 9 next shift starts with one lamb fewer to search (link.tlaim).
 * ── לשכת הכלים, "המשמרת מתחילה" (Wilmot's Warehouse, both tools; Tamid 3:4 ✓ "תשעים ושלשה כלי כסף וכלי זהב"): STAGE 1, ARRANGE:
 *    12–20 vessels to the stands, WHERE THE CHILD CHOOSES (no fixed silhouette); the stands are in a narrow aisle: a FRONT stand blocks
 *    the one behind it. STAGE 2, FETCH: the memune asks three vessels by silhouette, one after another; the child takes them from the
 *    stands he arranged; a blocked one = move the front one first. One-touch fetches score. DELIVERY: the vessels wait at the stations. */
export const LK = { ROWS: 3, ROWLEN: 3, CRACK: 'crack' };
export const FAMILIES = Object.freeze(['בני ארח בן יהודה', 'בני דוד בן יהודה', 'בני פרעוש בן יהודה', 'בני יואב בן דוד', 'בני סנאה בן בנימין', 'בני גונבי עלי', 'בני קוצעי קציעות']);
/** the caravan's logs (fixed by the visit): w = kind, worm */
export function caravanFor(lv, n) {
  const A = [['teena'], ['egoz'], ['shemen'], ['teena', 1], ['egoz'], ['teena'], ['shemen'], ['egoz'], ['teena'], ['shemen']];
  const B = [['teena'], ['egoz'], ['teena', 1], ['shemen'], ['zayit'], ['egoz'], ['teena'], ['egoz', 1], ['shemen'], ['gefen'], ['teena'], ['egoz'], ['shemen']];
  const base = lv === 1 ? A : B, off = n % base.length;
  return base.map((_, i) => base[(i + off) % base.length]).map(([w, worm], i) => ({ id: 'e' + i, w, worm: !!worm }));
}
const KOSHER = ['teena', 'egoz', 'shemen'];
export function makeEtzim(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const M = { lv, n, family: FAMILIES[n % FAMILIES.length], events: [], pts: 0, done: false, logs: caravanFor(lv, n), rows: Array.from({ length: LK.ROWS }, () => []), side: [], cracks: 0, gold: [], max: o.scoreless ? 0 : 40 * (LK.ROWS + 1) };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { if (o.scoreless) return; M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  M.next = () => M.logs.find((q) => !q.at) || null;
  M.rowCracked = (r) => M.rows[r].some((q) => q.worm);
  M.toRow = (id, r) => {
    const q = M.logs.find((x) => x.id === id); if (!q || q.at || M.done) return null;
    if (r < 0 || r >= LK.ROWS || M.rows[r].length >= LK.ROWLEN) return 'full';
    q.at = 'row' + r; M.rows[r].push(q);
    if (q.worm || !KOSHER.includes(q.w)) { M.cracks++; emit({ k: 'crack', r, id, why: q.worm ? 'worm' : 'kind' }); return 'crack'; }
    emit({ k: 'stored', r, id });
    checkRow(r); return end() || 'ok';
  };
  M.toSide = (id) => {
    const q = M.logs.find((x) => x.id === id); if (!q || M.done) return null;
    if (q.at && q.at.startsWith('row')) { const r = +q.at.slice(3); M.rows[r] = M.rows[r].filter((x) => x !== q); emit({ k: 'unrow', r, id }); }
    q.at = 'side'; M.side.push(q); emit({ k: 'side', id, good: q.worm || !KOSHER.includes(q.w) });
    for (let r = 0; r < LK.ROWS; r++) checkRow(r);
    return end() || 'ok';
  };
  function checkRow(r) {
    const R = M.rows[r];
    const g = R.length === LK.ROWLEN && R.every((q) => !q.worm && KOSHER.includes(q.w)) && R.every((q) => q.w === R[0].w);
    if (g && !M.gold.includes(r)) { M.gold.push(r); add(40, 'row'); emit({ k: 'gold', r, w: R[0].w }); }
  }
  function end() {
    const left = M.logs.filter((q) => !q.at);
    const rowsFull = M.rows.every((R) => R.length >= LK.ROWLEN);
    if (left.length && !rowsFull) return null;
    if (M.rows.some((R, r) => M.rowCracked(r) || R.some((q) => !KOSHER.includes(q.w)))) return null;   // (a cut row must be fixed first)
    add(M.cracks === 0 ? 40 : M.cracks === 1 ? 20 : 10, 'clean');
    M.done = true; emit({ k: 'done' }); return 'done';
  }
  M.result = () => { const share = M.max ? M.pts / M.max : 1; return { stars: share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max, dmg: { light: 0, medium: 0 }, out: { q: M.gold.length / LK.ROWS } }; };
  return M;
}

export const TMUM = Object.freeze({ ozen: 'אוזן פגומה', ein: 'תבלול בעין', regel: 'פרסה סדוקה', safa: 'שפה סדוקה' });
export function flockFor(lv, n) {
  const S = [[null, 'ozen', null], ['regel', null, 'ein'], [null, null, 'safa'], ['ein', null, null]];
  const s = S[n % S.length];
  return s.map((mum, i) => ({ i, mum, side: mum && lv >= 2 ? (i % 2 ? 1 : -1) : 0 }));
}
export function makeTlaim(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const M = { lv, n, events: [], pts: 0, done: false, flock: flockFor(lv, n), marks: [], wrong: 0, max: o.scoreless ? 0 : 40 * 3 };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { if (o.scoreless) return; M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  M.lens = (i, spot, side) => { const q = M.flock[i]; if (!q) return null; const show = q.mum === spot && (!q.side || q.side === side); if (show && !q.seen) { q.seen = true; emit({ k: 'magnify', i, mum: q.mum }); } return show ? q.mum : null; };
  M.mark = (i, say) => {
    const q = M.flock[i]; if (!q || q.marked || M.done) return null;
    const right = (say === 'mum') === !!q.mum;
    if (!right) { M.wrong++; emit({ k: 'wrongMark', i, mum: q.mum }); return 'wrong'; }
    q.marked = say; add(q.wrongOnce ? 20 : 40, 'mark'); emit({ k: 'marked', i, say });
    if (M.flock.every((x) => x.marked)) { M.done = true; emit({ k: 'done' }); }
    return 'right';
  };
  M.result = () => { const share = M.max ? M.pts / M.max : 1; return { stars: share >= 0.8 && M.wrong === 0 ? 3 : share >= 0.5 ? 2 : 1, share, pts: M.pts, perfect: M.wrong === 0, dmg: { light: 0, medium: 0 }, out: { q: 1 } }; };
  return M;
}

export const VESSELS = Object.freeze({ mizrak: { name: 'מזרק', icon: '🏺' }, machta: { name: 'מחתה', icon: '🥄' }, magrefa: { name: 'מגרפה', icon: '🧹' }, kos: { name: 'כוס זהב', icon: '🏆' }, kaf: { name: 'כף', icon: '🥣' }, sakin: { name: 'סכין', icon: '🔪' } });
export const VKEYS = Object.freeze(Object.keys(VESSELS));
export function kelimFor(lv, n) {
  const count = { 1: 12, 2: 16, 3: 20 }[lv] || 12, cols = count / 2 + 1;
  const list = Array.from({ length: count }, (_, i) => VKEYS[(i * 5 + n) % VKEYS.length]).map((v, i) => ({ id: 'v' + i, v }));
  const asks = [VKEYS[(n + 1) % 6], VKEYS[(n + 3) % 6], VKEYS[(n + 4) % 6]];
  return { list, cols, asks };
}
export function makeKelim(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, K = kelimFor(lv, n);
  const M = { lv, n, events: [], pts: 0, done: false, phase: 'arrange', list: K.list, cols: K.cols, slots: {}, asks: K.asks, ai: 0, moves: 0, max: o.scoreless ? 0 : 40 * 3 };
  // slots: 'f<col>' front, 'b<col>' back
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { if (o.scoreless) return; M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  M.at = (slot) => M.slots[slot] || null;
  M.free = (slot) => !M.slots[slot];
  M.place = (id, slot) => {
    const q = M.list.find((x) => x.id === id); if (!q || M.done) return null;
    if (!/^[fb]\d+$/.test(slot) || +slot.slice(1) >= M.cols || M.slots[slot]) return 'taken';
    if (q.slot) delete M.slots[q.slot];
    const wasPlaced = !!q.slot; q.slot = slot; M.slots[slot] = q.id; emit({ k: 'placed', id, slot });
    if (M.phase === 'fetch' && wasPlaced) M.moves++;
    if (M.phase === 'arrange' && M.list.every((x) => x.slot)) { M.phase = 'fetch'; emit({ k: 'fetchStart', ask: M.asks[0] }); }
    return 'ok';
  };
  M.blocked = (slot) => slot[0] === 'b' && !!M.slots['f' + slot.slice(1)];
  /** take the vessel in `slot` for the memune's ask */
  M.take = (slot) => {
    if (M.phase !== 'fetch') return null;
    const id = M.slots[slot]; if (!id) return 'empty';
    if (M.blocked(slot)) { emit({ k: 'blocked', slot }); return 'blocked'; }
    const q = M.list.find((x) => x.id === id);
    if (q.v !== M.asks[M.ai]) { emit({ k: 'notThis', want: M.asks[M.ai], got: q.v }); return 'wrong'; }
    delete M.slots[slot]; q.taken = true;
    add(M.moves === 0 ? 40 : M.moves === 1 ? 20 : 10, 'fetch'); emit({ k: 'fetched', v: q.v, moves: M.moves });
    M.moves = 0; M.ai++;
    if (M.ai >= M.asks.length) { M.done = true; emit({ k: 'done' }); return 'done'; }
    emit({ k: 'ask', ask: M.asks[M.ai] }); return 'ok';
  };
  M.result = () => { const share = M.max ? M.pts / M.max : 1; return { stars: share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max, dmg: { light: 0, medium: 0 }, out: { q: 1, layout: { ...M.slots } } }; };
  return M;
}
