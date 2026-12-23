/* ── build 140 ── h140/plan0.js — stage 0 "התכנון" as a model (docs/specs/shlav-00-he.md v5; §15 over §14 over the rest). Pure.
 * FOUR DOCUMENTS, each a minigame with its own level (§7, §14.9): דו"ח 0 (seker), הגרמושקה (gram), כתב הכמויות (kamut), לוח האישורים
 * (ishur). Every document has a SHEET for each of the four regions of stage 01 (§2); a sheet is done at a level, and its quality is
 * exact / partial / wrong (§14.11) with its stars. The quantities' level C is ONE global sheet (§14.7, §15.4).
 *  · THE CHAIN (§7 "פתיחות"): the survey first; the drafting table after the first measurement; the plan (gram) after the first survey
 *    sheet; the quantities after the first plan leaf; the test rig after the first quantities sheet.
 *  · READINESS (§14.3): level A of all four in the south-west → "הדרום־מערב מוכן לבנייה!" — the ending (§4), and stage 01 opens. A region
 *    is GOLD when level A of all four is done there; all 16 = "ההר מוכן לבנייה!".
 *  · LEVELS (§14.9, §15.5): three_star[doc][lv] grows on every 3-star sheet at that level that is not wrong (a replay counts too); at 3 the
 *    doc's level goes up, for every region at once. The first readiness needs one sheet of level A, any stars.
 *  · THE ACCOUNT (§5, §14.12): what a region's sheets leave for stage 01 — the debts; the best sheet of each (doc, level, region) is
 *    kept, so mending a sheet erases its debt (§5 "תיקון"), never by magic on what is already built (§14.12: it changes what is left).
 * The save: G.h139.s0 (the stage-01 save holds it: one director, one pack). */
import { s0v2On } from '../s0v2/on.js';   // ── s0v2 ── (23.12: the rebuilt stage 0 has three actions, no approvals board; ?s0new=0 = the four documents) ── /s0v2 ──
export const V2 = s0v2On();
import { CUT012 } from '../olam/tnu-cut012.js';   // ── bitul 0–2 ── (stage 0 = the measuring and the plan; the carts to the yard crew; #tnufa=0 = three) ── /bitul ──
export const DOCS = Object.freeze(V2 ? (CUT012 ? ['seker', 'gram'] : ['seker', 'gram', 'kamut']) : ['seker', 'gram', 'kamut', 'ishur']);
export const REGIONS = Object.freeze(['sw', 's', 'e', 'n']);
export const PLAN0 = Object.freeze(DOCS.flatMap((k) => [1, 2, 3].map((lv) => ({ k, id: k + lv, lv, work: k, s0: true }))).map((m, i) => Object.freeze({ ...m, n: 100 + i })));
export const TITLES0 = Object.freeze(V2 ? { seker: 'מדידת ההר', gram: 'תוכנית הבית', kamut: 'מוכנים לבנייה' } : { seker: 'דו"ח 0: סקר ההר', gram: 'הגרמושקה', kamut: 'כתב הכמויות', ishur: 'לוח האישורים' });
export const ICONS0 = Object.freeze(V2 ? { seker: '📏', gram: '📐', kamut: '🛒' } : { seker: '📜', gram: '📐', kamut: '🧮', ishur: '⚖' });
export const LEVEL_NAMES = Object.freeze({
  seker: ['קו האופק', 'מה שמתחת', 'לאן המים הולכים'],
  gram: ['תוכנית קרקע', 'חזית', 'מבט'],
  kamut: ['האבנים', 'שתי האמות', 'אלף ועשרת אלפים'],
  ishur: ['אבן הניסיון', 'החכמים', 'לחץ מהצד'],
});
const Q = { exact: 3, partial: 2, wrong: 1 };
const better = (a, b) => !a || (Q[b.q] || 0) > (Q[a.q] || 0) || ((Q[b.q] || 0) === (Q[a.q] || 0) && (b.stars | 0) > (a.stars | 0));

export function freshS0() {
  return {
    v: 1, intro: 0, measured: 0, ended: 0, mountSeen: 0, cur: null, where: null,
    lv: { seker: 1, gram: 1, kamut: 1, ishur: 1 },
    three: { seker: [0, 0, 0, 0], gram: [0, 0, 0, 0], kamut: [0, 0, 0, 0], ishur: [0, 0, 0, 0] },
    sheets: {},          // `${doc}:${region}:${lv}` → { q, stars, errs, extra }
    gold: [],            // regions whose four level-A sheets are done (their flash seen)
    lines: {},           // region → the plan's locked segments ['c1-c2', …] (the pale gold lines on the Mount)
    knots: {},           // region → [k1, k2, k3] the depth points' knots (the fill's ghost)
    drain: {},           // region → 'o1' | 'o2' | 'o3' (where the drain sign was put)
    heaps: { long: 0, short: 0, corner: 0, giant: 0, cart: 0, man: 0, priest: 0 },   // what the tablets stamped (the yard's heaps)
    carved: 0,           // the sages' carving on the elevation leaf (level B of the approvals)
    gilded: 0,           // the golden model on the drafting table (level C of all four)
    paid: {},            // region → { carts, rounds, ... } the debts already paid in stage 01
    plays: {}, res: {},
  };
}
export function normS0(s) {
  const st = s && s.v === 1 ? s : freshS0();
  const F = freshS0(); for (const [k, v] of Object.entries(F)) if (st[k] === undefined) st[k] = v;
  for (const d of DOCS) { if (!st.lv[d]) st.lv[d] = 1; if (!Array.isArray(st.three[d])) st.three[d] = [0, 0, 0, 0]; }
  return st;
}
/** the sheet's key: the quantities' level C is global (§15.4) */
export const sheetKey = (doc, region, lv) => (doc === 'kamut' && lv === 3 ? `kamut:global:3` : `${doc}:${region}:${lv}`);

export function createS0(save, o = {}) {
  const st = normS0(save);
  const openRegion = o.regionOpen || ((r) => r === 'sw');
  const S = {
    st,
    sheet: (doc, region, lv) => st.sheets[sheetKey(doc, region, lv)] || null,
    has: (doc, region, lv = 1) => !!st.sheets[sheetKey(doc, region, lv)],
    levelOf: (doc) => st.lv[doc] || 1,
    /** the chain (§7): is the document open at all */
    unlocked(doc) {
      if (doc === 'seker') return true;
      const any = (d, lv = 1) => Object.keys(st.sheets).some((k) => k.startsWith(d + ':') && k.endsWith(':' + lv));
      if (doc === 'gram') return any('seker');
      if (doc === 'kamut') return any('gram');
      if (doc === 'ishur') return any('kamut');
      return false;
    },
    /** the regions whose sheets can be made now: the south-west always; the others with their stage-01 region (§2) */
    regions: () => REGIONS.filter((r) => r === 'sw' || openRegion(r)),
    /** where the document's next sheet is: the first open region whose sheet at the doc's level is not exact (else the south-west: a replay) */
    regionFor(doc, lv = S.levelOf(doc)) {
      if (doc === 'kamut' && lv === 3 && !V2) return 'global';
      const rs = S.regions();
      if (!st.ended) return 'sw';
      return rs.find((r) => { const s = S.sheet(doc, r, lv); return !s || s.q !== 'exact'; }) || rs.find((r) => !S.has(doc, r, lv)) || 'sw';
    },
    ready: () => DOCS.every((d) => S.has(d, 'sw', 1)),
    regionGold: (r) => DOCS.every((d) => S.has(d, r, 1)),
    mountReady: () => REGIONS.every((r) => S.regionGold(r)),
    allC: () => DOCS.every((d) => (st.lv[d] || 1) >= 3 && (d === 'kamut' && !V2 ? S.has('kamut', 'global', 3) : REGIONS.some((r) => S.has(d, r, 3)))),
    /** a finished sheet: kept if better; the levels; returns { up, gold, ready, mount } — what happened now */
    finish(doc, lv, region, res = {}) {
      const key = sheetKey(doc, region, lv), rec = { q: res.q || 'exact', stars: Math.max(0, Math.min(3, res.stars | 0)), errs: res.errs | 0, extra: res.extra || null };
      const wasReady = S.ready(), wasGold = REGIONS.filter((r) => S.regionGold(r)), wasMount = S.mountReady();
      if (better(st.sheets[key], rec)) st.sheets[key] = rec;
      st.plays[doc + lv] = (st.plays[doc + lv] | 0) + 1;
      let up = false;
      if (rec.stars >= 3 && rec.q !== 'wrong') {
        st.three[doc][lv] = (st.three[doc][lv] | 0) + 1;
        if (lv === (st.lv[doc] || 1) && st.three[doc][lv] >= 3 && st.lv[doc] < 3) { st.lv[doc]++; up = true; }
      }
      const gold = REGIONS.filter((r) => S.regionGold(r) && !wasGold.includes(r));
      return { up, gold, ready: !wasReady && S.ready(), mount: !wasMount && S.mountReady(), rec };
    },
    /** what the region's sheets leave for stage 01 (§14.12): the debts (before what was paid) */
    debts(region) {
      const d = { carts: 0, drainWrong: 0, arrow: 0, stakes: 0, course: 0, rounds: 0, tie: 0 };
      const k1 = S.sheet('seker', region, 1), k2 = S.sheet('seker', region, 2), k3 = S.sheet('seker', region, 3);
      const knotErr = Math.max(k2 ? k2.errs : 0, 0);
      if (k2) d.carts = knotErr <= 0 ? 0 : knotErr === 1 ? 1 : knotErr === 2 ? 2 : 3;
      void k1;
      if (k3) { if (k3.q === 'exact') d.arrow = 1; else if (k3.q === 'wrong') d.drainWrong = 1; }
      const g1 = S.sheet('gram', region, 1), g2 = S.sheet('gram', region, 2);
      if (g1) d.stakes = g1.q === 'partial' ? 1 : g1.q === 'wrong' ? 2 : 0;
      if (g2 && g2.q === 'wrong') d.course = 1;
      const q1 = S.sheet('kamut', region, 1), q2 = S.sheet('kamut', region, 2);
      const qw = [q1, q2].filter(Boolean).reduce((a, s) => Math.max(a, s.q === 'wrong' ? 2 : s.q === 'partial' ? 1 : 0), 0);
      d.rounds = qw;
      const a1 = S.sheet('ishur', region, 1), a3 = S.sheet('ishur', region, 3);
      if ((a1 && a1.q === 'partial') || (a3 && a3.q === 'partial')) d.tie = 1;
      return d;
    },
    /** what is still owed: the debts less what was paid */
    owed(region) { const d = S.debts(region), p = st.paid[region] || {}; const o = {}; for (const [k, v] of Object.entries(d)) o[k] = Math.max(0, v - (p[k] | 0)); return o; },
    pay(region, kind, n = 1) { const p = st.paid[region] || (st.paid[region] = {}); p[kind] = (p[kind] | 0) + n; },
    /** a region with no sheet at all behaves as partial: stage 01 as usual, no bonus and no debt (§5) */
    hasAny: (region) => DOCS.some((d) => [1, 2, 3].some((lv) => S.has(d, region, lv))),
  };
  return S;
}
