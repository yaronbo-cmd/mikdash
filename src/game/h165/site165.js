/* ── build 165 ── h165/site165.js — the new stage 1 (docs/specs/shlav-01-he.md v7) as the director's model. It is build 139's site
 * (h139/site.js createH139: the regions, their chains and order, the stations; the old code stays as it was) with v7's additions:
 *  · THE CONFIGURATIONS (§2.8): each minigame and level has 4 fixed configurations, in turn (never random): a visit takes the next one.
 *    A page may ask for one (&cfg=1…4).
 *  · THE LEVEL (§2.8): up after 3 stars in 3 DIFFERENT configurations of that level (not 3 wins of the same one).
 *  · ONE RECORD PER STONE (§2.9): a split in the quarry makes a record { id, n, len, q, mark, scratches, at }; the haul carries the
 *    oldest one waiting at the quarry (its scratches added) to a region's heap; the wall lays it ("האבן שלי": the region's oldest heap
 *    record is the wall's own stone); it stays in its course with its mark.
 *  · WHAT STAYS (§7): the quarry's steps (a split = a step down, 6 at most), the road's conquered sections per road (they stay paved),
 *    the wall's courses with their stones, the fill's soft pockets and the wall's stains (pressure points for the next wall visit).
 *  · the wagons leave only on the child's tap ("צאו!", §2.11): the haul starts on it.
 * The save: G.h165 (the director keeps it under the pack's key); h139's fields plus { v7: { cfgN, cfgWins, stones, nStone, steps, roads,
 * press, marks } }. Nothing random. */
import { createH139, freshH139, NEED, ON_REGIONS, PLAN, TITLES, ICONS, KINDS } from '../h139/site.js';

export { NEED, ON_REGIONS, PLAN, TITLES, ICONS, KINDS };
export const MARKS = Object.freeze(['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י', '◇', '✶']);   // (the mason's mark the child picks once, of 12)
export const STEPS_MAX = 6;
const fresh7 = () => ({ cfgN: {}, cfgWins: {}, stones: [], nStone: 0, steps: 0, roads: {}, press: {}, mark: null, cfgAsk: null });

/** the configuration a page asks for (&cfg=1…4 → 0…3), or null */
export function cfgAsked(src) {
  try { const s = src != null ? String(src) : String(globalThis.__QS56 || (globalThis.location && location.search) || '') + String(globalThis.__QH56 || (globalThis.location && location.hash) || ''); const m = s.match(/[?&#]cfg=([1-4])\b/); return m ? (+m[1] - 1) : null; } catch (e) { return null; }
}

export function createSite165(save, o = {}) {
  const st0 = save && save.v === 1 ? save : freshH139();
  if (!st0.v7) st0.v7 = fresh7();
  const F7 = fresh7(); for (const [k, v] of Object.entries(F7)) if (st0.v7[k] === undefined) st0.v7[k] = v;
  const M = createH139(st0);
  const st = M.st, V = st.v7;
  if (o.cfg != null) V.cfgAsk = o.cfg; else { const a = cfgAsked(); if (a != null) V.cfgAsk = a; }
  const key = (k, lv) => k + lv;
  /** the configuration of the next visit of a minigame at a level (0..3) */
  M.cfgOf = (k, lv = st.lv[k] || 1) => (V.cfgAsk != null ? V.cfgAsk : (V.cfgN[key(k, lv)] | 0) % 4);
  /** the configurations of a level already won with 3 stars */
  M.cfgWon = (k, lv = st.lv[k] || 1) => [...(V.cfgWins[key(k, lv)] || [])];
  // ── the stones ──
  M.stones = () => V.stones;
  M.stoneAt = (where) => V.stones.filter((s) => s.at === where);
  /** the stone a haul would carry (the oldest waiting at the quarry) */
  M.nextLoad = () => V.stones.find((s) => s.at === 'quarry') || null;
  /** "my stone" for a region's wall: the oldest record in its heap */
  M.mineFor = (r) => V.stones.find((s) => s.at === 'pile:' + r) || null;
  M.pressFor = (r) => V.press[r] || [];
  M.roadOf = (id) => V.roads[id] || [];
  M.steps = () => V.steps;
  M.setMark = (mk) => { if (!V.mark && MARKS.includes(mk)) V.mark = mk; return V.mark; };
  const newStone = (len, q, at) => { const n = ++V.nStone; const s = { id: 'st' + n, n, len: len === 3 ? 3 : 2, q: q === 'jag' ? 'jag' : 'sharp', mark: V.mark, scratches: 0, at }; V.stones.push(s); return s; };
  // ── the end of a visit: h139's chains, then v7's records and levels ──
  const base = M.done;
  M.done = (res = {}) => {
    const m = M.mission(); if (!m) return null;
    const where = st.where || M.stationOf(m.k) || {}, r = where.region, stars = Math.max(0, Math.min(3, res.stars | 0)), out = res.out || {};
    const lv0 = { ...st.lv }, wins0 = { ...st.wins }, n = M.cfgOf(m.k, m.lv);
    const blocks0 = st.blocks;
    const R0 = r && st.regions[r] ? { ...st.regions[r] } : null;
    const back = base(res);
    // h139's own level rule is replaced by v7's: the level and the wins as they were, then 3 stars in 3 different configurations
    st.lv = lv0; st.wins = wins0;
    let up = false;
    if (stars >= 3) {
      const set = new Set(V.cfgWins[key(m.k, m.lv)] || []); set.add(n); V.cfgWins[key(m.k, m.lv)] = [...set].sort();
      if (set.size >= 3 && st.lv[m.k] < 3 && m.lv === st.lv[m.k]) { st.lv[m.k]++; up = true; }
    }
    if (V.cfgAsk == null) V.cfgN[key(m.k, m.lv)] = ((V.cfgN[key(m.k, m.lv)] | 0) + 1) % 4;
    if (st.last) st.last.up = up;
    // the stone records
    if (m.k === 'bkia' && stars > 0 && st.blocks > blocks0) {
      const s = newStone(out.stone ? out.stone.len : 2, out.stone ? out.stone.q : 'jag', 'quarry'); s.cfg = n;
      V.steps = Math.min(STEPS_MAX, V.steps + 1);
    }
    if (m.k === 'hovala' && R0 && st.regions[r] && st.regions[r].pile > R0.pile) {
      const s = M.nextLoad() || newStone(2, 'jag', 'quarry');
      s.at = 'pile:' + r; s.scratches += out.scratches | 0;
      if (out.road && Array.isArray(out.conquered)) { const have = new Set(V.roads[out.road] || []); for (const i of out.conquered) have.add(i); V.roads[out.road] = [...have].sort((a, b) => a - b); }
    } else if (m.k === 'hovala' && out.lost) {
      const s = M.nextLoad(); if (s) s.falls = (s.falls | 0) + 1;   // rule 67 (ChatGPT): the fall is severe for the score, but the record stays at the quarry — the free retry hauls the same stone
    }
    if (m.k === 'choma' && R0 && st.regions[r] && st.regions[r].courses > R0.courses) {
      // the stone records laid: "my stone" leaves the heap for the wall, with its place
      const mine = out.mine ? V.stones.find((s) => s.id === out.mine) : M.mineFor(r);
      if (mine) { mine.at = 'wall:' + r; mine.course = st.regions[r].courses; mine.signed = !!out.signed; }
      V.press[r] = [];   // (the points were answered by the courses laid over them)
    }
    if (m.k === 'miluy' && r && Array.isArray(out.press) && out.press.length) V.press[r] = [...new Set([...(V.press[r] || []), ...out.press])].slice(0, 3);
    return { ...(back || {}), up };
  };
  // a work's own page: the site set up so it has where to work, and a stone record for the haul and the wall
  const auto0 = M.autoTo;
  M.autoTo = (want) => {
    const m = auto0(want); if (!m) return m;
    if (m.k === 'hovala' && !M.nextLoad()) newStone(3, 'sharp', 'quarry');
    if (m.k === 'choma' && !M.mineFor('sw')) newStone(2, 'sharp', 'pile:sw');
    return m;
  };
  return M;
}
