/* ── build 139 ── h139/site.js — the new stage 01 "אתר הר הבית" as the director's model (docs/specs/shlav-01-he.md v6 §0–§2, §4, §6).
 * Pure: the site's save, which works are open and where, what each finished work changes in the world, the levels and the unlocks.
 * THE SITE: one huge building site with regions; this build: the south-west and the south (+ the quarry in the north), the east and the
 * north next (§10). A REGION is a fixed engineering problem; a LEVEL is a new skill of the player (each minigame remembers its own);
 * the skill works in every region.
 * THE CHAINS (§2 "תלות"): the quarry's split gives a block → the transport brings it to a region's heap → the wall lays its courses
 *   from the heap ("אין נדבך בלי אבן שהגיעה לאזור") → the fill rises only to the SAFE LINE the wall's courses make. The south-west's
 *   rock is split to its level first ("הדרך לאזור נפתחת אחרי בקיעה"); the south has no rock (§12.6).
 * A region is DONE when its rock is down, its wall stands to its courses and its fill is at the level and stable (the oxen found no
 * soft place). The progress never goes back (§0: damage never erases a region's progress).
 * THE PLAN for the director: works = kind + level (bkia1 … miluy3); open() gives each minigame at its current level, at the station of
 * the nearest need; levels go up after 3 three-star completions (§12.0). The save (G.h139):
 *   { v, cur, lv: {kind: 1..3}, wins: {kind: n}, plays, res, best, intro, opened, blocks, regions: { sw: {...}, s: {...} }, done: [] }.
 * Nothing random. */
import { BOOK } from '../world/grid.js';
import { cut1 } from '../olam/tnu-cut012.js';   // ── bitul 0–2 ── (the fill to the crews; #tnufa=0 = the old) ── /bitul ──

export const KINDS = Object.freeze(['bkia', 'hovala', 'choma', 'miluy']);
export const LEVELS = Object.freeze([1, 2, 3]);
export const PLAN = Object.freeze(KINDS.flatMap((k) => LEVELS.map((lv) => ({ k, id: k + lv, lv, work: k }))).map((m, i) => Object.freeze({ ...m, n: i })));
export const TITLES = Object.freeze({ bkia: 'מבקעים את הסלע', hovala: 'מהמחצבה לאתר', choma: 'חומת הענקים', miluy: 'ממלאים את העמק' });
export const ICONS = Object.freeze({ bkia: '⛏', hovala: '🪢', choma: '🧱', miluy: '🐂' });
export const ON_REGIONS = Object.freeze(['sw', 's', 'e', 'n']);   // (§10: the south-west and the south first, then the east and the north)
/** what each region needs (§12.6; המחשה where the spec gives no number) */
export const NEED = Object.freeze({
  sw: { rock: 1, courses: 8, fillCols: [4, 3] },
  s: { rock: 0, courses: 4, fillCols: [3, 3, 2] },
  e: { rock: 1, courses: 4, fillCols: [3, 2] },
  n: { rock: 1, courses: 0, fillCols: [] },   // (§12.6: the north has no wall and no fill — it is levelled by splitting)
});
const ST = (id) => BOOK.s01.site.entries.find((e) => e.id === id);
export const titleOf = (k) => TITLES[String(k).replace(/\d+$/, '')] || '';

export function freshH139() {
  return { v: 1, cur: null, lv: { bkia: 1, hovala: 1, choma: 1, miluy: 1 }, wins: { bkia: 0, hovala: 0, choma: 0, miluy: 0 }, plays: {}, res: {}, best: 0, intro: 0, opened: 0,
    blocks: 0, quarried: 0, delivered: 0, done: [], milestones: [], regions: { sw: freshRegion(), s: freshRegion(), e: freshRegion(), n: freshRegion() }, flaws: [], last: null };
}
function freshRegion() { return { rock: 0, pile: 0, courses: 0, cols: null, stable: 0, drain: 0, chain: 0 }; }

export function createH139(save) {
  const st = save && save.v === 1 ? save : freshH139();
  const F = freshH139(); for (const [k, v] of Object.entries(F)) if (st[k] === undefined) st[k] = v;
  for (const r of ON_REGIONS) { if (!st.regions[r]) st.regions[r] = freshRegion(); if (!st.regions[r].cols) st.regions[r].cols = NEED[r].fillCols.map(() => 0); }
  const byId = (id) => PLAN.find((m) => m.id === id) || null;
  const R = (r) => st.regions[r];
  const M = {
    st,
    get plan() { return PLAN; },
    isDone: (id) => st.done.includes(id),
    levelOf: (m) => (m && m.lv) | 0 || 1,
    /** how high the fill may go in region r (amot of each column): the wall's safe line (§2: courses / needed × the column's depth) */
    safeOf(r) { const k = Math.min(1, R(r).courses / NEED[r].courses); return NEED[r].fillCols.map((d) => +(d * k).toFixed(2)); },
    fillDone(r) { return !NEED[r].fillCols.length || (R(r).cols.every((h, i) => h >= NEED[r].fillCols[i] - 1e-6) && !!R(r).stable); },
    wallDone(r) { return R(r).courses >= NEED[r].courses; },
    rockDone(r) { return R(r).rock >= NEED[r].rock; },
    regionOpen(r) { if (r === 's') return M.rockDone('sw') || !!st.opened; if (r === 'e') return M.nDone() >= 1 || st.link === 'e'; if (r === 'n') return M.nDone() >= 2 || st.link === 'n'; return true; },   // (the south's way goes past the south-west's rock; the east after a first region, the north's top after a second)
    regionDone(r) { return M.rockDone(r) && M.wallDone(r) && M.fillDone(r); },
    /** the work board of a region (§1): the three big signs — a stone missing, a course missing, a fill missing */
    board(r) {
      const x = R(r), need = NEED[r];
      return { stone: !M.wallDone(r) && x.pile <= 0, course: !M.wallDone(r) && x.pile > 0, fill: M.wallDone(r) || x.courses > 0 ? !M.fillDone(r) : false, rock: !M.rockDone(r), need };
    },
    /** where a minigame would work now: { region, station } or null (no need for it anywhere) */
    stationOf(k) {
      const open = ON_REGIONS.filter((r) => M.regionOpen(r));
      // ── b150 ── (a flag touched on a region: that region's work first, when it has work of this kind — st.prefer { k, r }, set by the
      //    management layer and cleared when the work is picked; nothing else changes) ── /b150 ──
      if (st.prefer && st.prefer.k === k && open.includes(st.prefer.r)) { open.splice(open.indexOf(st.prefer.r), 1); open.unshift(st.prefer.r); }
      if (k === 'bkia') {
        if (!st.quarried && !st.link && st.blocks < 1 && open.some((q) => !M.wallDone(q))) return { region: 'n', station: 'n:quarry' };   // (§6: the first split is the quarry's, in the north: its block opens the road)
        const r = open.find((q) => !M.rockDone(q)); if (r) return { region: r, station: r + ':rock' };
        const want = open.some((q) => !M.wallDone(q)) && st.blocks < 1; return want ? { region: 'n', station: 'n:quarry' } : null;
      }
      if (k === 'hovala') { if (st.blocks < 1) return null; const lv = st.lv.hovala; const r = open.find((q) => !M.wallDone(q) && R(q).pile < 1); return r ? { region: r, station: r === 'e' ? 'road:e' : lv === 1 ? 'road:n' : lv === 2 ? 'road:bend' : 'road:steep' } : null; }
      if (k === 'choma') { const r = open.find((q) => !M.wallDone(q) && R(q).pile > 0); return r ? { region: r, station: r + ':wall' } : null; }
      if (k === 'miluy') { const r = open.find((q) => R(q).courses > 0 && !M.fillDone(q) && M.safeOf(q).some((h, i) => R(q).cols[i] < h - 1e-6 || (M.wallDone(q) && !R(q).stable))); return r ? { region: r, station: r + ':fill' } : null; }
      return null;
    },
    standOf(k) { const s = M.stationOf(k); const e = s && ST(s.station); return e ? { x: e.x, z: e.z, region: s.region, station: s.station } : null; },
    mission() { return st.cur ? byId(st.cur) : null; },
    visitOf(k) { return byId(k + (st.lv[k] || 1)); },
    canDo(m) { return !!m && m.lv === (st.lv[m.k] || 1) && !!M.stationOf(m.k); },
    open() { return KINDS.map((k) => M.visitOf(k)).filter((m) => M.canDo(m)); },
    next() { return M.open()[0] || null; },
    pick(id) { const m = id ? byId(id) : null; st.cur = m && (M.canDo(m) || st.link) ? m.id : null; if (st.cur) st.where = M.stationOf(m.k); if (st.cur) st.prefer = null; return M.mission(); },   // ── b150 ── (prefer: once) ── /b150 ──
    finished() { return ON_REGIONS.every((r) => M.regionDone(r)); },
    nDone() { return ON_REGIONS.filter((r) => M.regionDone(r)).length; },
    nDoneOf(rs) { return rs.filter((r) => M.regionDone(r)).length; },
    count() { return [M.nDone(), ON_REGIONS.length]; },
    /** the share of the site built (the gold → stone and earth: §4) */
    progress() {
      let have = 0, of = 0;
      for (const r of ON_REGIONS) { const n = NEED[r]; have += Math.min(R(r).rock, n.rock) + Math.min(R(r).courses, n.courses) + R(r).cols.reduce((a, h) => a + h, 0) + (R(r).stable ? 1 : 0); of += n.rock + n.courses + n.fillCols.reduce((a, d) => a + d, 0) + 1; }
      return of ? have / of : 0;
    },
    /** a finished minigame: its result changes the site (only a success builds; damage never erases what stands) */
    done(res = {}) {
      const m = M.mission(); if (!m) return null;
      const where = st.where || M.stationOf(m.k) || {}, r = where.region, stars = Math.max(0, Math.min(3, res.stars | 0));
      const rec = { stars, pts: res.pts | 0, q: +(res.q || 0) };
      if (!st.res[m.id] || stars > st.res[m.id].stars) st.res[m.id] = rec;
      st.plays[m.id] = (st.plays[m.id] | 0) + 1; if (!st.done.includes(m.id)) st.done.push(m.id);
      const out = res.out || {};
      if (m.k === 'bkia' && stars > 0) { if (where.station !== 'n:quarry' && r && R(r)) R(r).rock = Math.max(R(r).rock, 1); else { st.blocks++; st.quarried++; } if (r === 'sw') st.opened = 1; }
      if (m.k === 'hovala' && stars > 0 && !out.lost && st.blocks > 0) { st.blocks--; st.delivered++; const to = (where && where.region) || out.dest; if (R(to)) { R(to).pile++; R(to).chainPending = (R(to).chainPending | 0) + 1; } }
      if (m.k === 'choma' && r && R(r) && out.courses > 0) { R(r).courses = Math.min(NEED[r].courses, R(r).courses + out.courses); if (R(r).pile > 0) R(r).pile--; if (R(r).chainPending > 0) { R(r).chainPending--; R(r).chain++; st.chainDue = (st.chainDue | 0) + 1; } }
      if (m.k === 'miluy' && r && R(r) && out.cols) { const safe = M.safeOf(r); R(r).cols = R(r).cols.map((h, i) => Math.min(safe[i], Math.max(h, out.cols[i] || 0))); if (out.stable && M.wallDone(r)) R(r).stable = 1; if (out.drain) R(r).drain = 1; }
      // the level: up after 3 completions with 3 stars (§12.0)
      let up = false;
      if (stars >= 3) { st.wins[m.k] = (st.wins[m.k] | 0) + 1; if (st.wins[m.k] >= 3 && st.lv[m.k] < 3) { st.lv[m.k]++; st.wins[m.k] = 0; up = true; } }
      st.last = { id: m.id, region: r, stars, up };
      st.cur = null; st.where = null;
      return { up };
    },
    /** the milestones (§2, §6): each once, in order — their moments are the pack's */
    milestonesDue() {
      const due = [];
      const want = [['region1', () => M.nDone() >= 1], ['region2', () => M.nDone() >= 2], ['region3', () => M.nDone() >= 3], ['region4', () => M.nDone() >= 4]];
      for (const [k, f] of want) if (!st.milestones.includes(k) && f()) due.push(k);
      return due;
    },
    mark(k) { if (!st.milestones.includes(k)) st.milestones.push(k); },
    /** the links: a work's own page opens it at its level with the site set up so it has where to work */
    autoTo(want) {
      const off = PLAN.find((m) => want(m)); if (!off) return null;
      st.link = 1; st.lv[off.k] = off.lv; st.opened = 1;
      if (off.k === 'hovala') st.blocks = Math.max(st.blocks, 1);
      if (off.k === 'choma') { R('sw').rock = 1; R('sw').pile = Math.max(R('sw').pile, 1); }
      if (off.k === 'miluy') { R('sw').rock = 1; R('sw').courses = NEED.sw.courses; }
      if (off.k === 'bkia' && M.rockDone('sw')) st.blocks = 0;
      st.cur = off.id; st.where = M.stationOf(off.k);
      return M.mission();
    },
    streak(n) { if (n > st.best) st.best = n; return st.best; },
    flaw(f, o = {}) { st.flaws.push({ f, at: o.at || null, region: (st.where && st.where.region) || null }); return 0; },
  };
  return cut1(M);   // ── bitul 0–2 ── ── /bitul ──
}
