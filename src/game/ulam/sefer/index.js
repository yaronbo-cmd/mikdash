/* ── u153 ── sefer/index.js — "ספר המקדש" in the hall's contract (wave-1 spec §7; gal-4 spec §4, §5, §10.3):
 *   SEFER = { id:'sefer', title:'ספר המקדש', kind:'levels', card(ctx), levels(ctx), run({ root, level, sfx, haptic, runId, state,
 *             sefer, ulam, bniya, save, seen }) }
 * LEVELS: 'book' (the book itself: contents, pages, placing the waiting cards, the wild card; never a result) + one level per live
 *   page, id 1…4 = "אתגר העמוד" of that page, locked until the page is complete (§4.1). A level has no seed (fixed data).
 * RUN: level 'book' (or none) opens the contents; level n opens page n's challenge when the page is complete, else page n itself.
 *   The game decides the grade only (§4.6: 0 mistakes perfect, ≤ 2 good, else ok; a challenge always ends, no fail); it never
 *   touches points, crowns or anything of the hall but its own `sefer` object. run never throws; quit = no result (grade null,
 *   quit:true); root is left empty when it resolves.
 *   · THE STATE: the sefer object (§5) is taken from ctx.sefer, else ctx.ulam.sefer (made there if missing), else ctx.state when it
 *     is a sefer object; it is CHANGED IN PLACE (placing a card, a wild card chosen, the ceremony seen, a challenge's run counter
 *     and gold) and ctx.save(sefer) is called after every change; it also comes back as r.state and r.stats.sefer, on a quit too
 *     (the hall should keep it then as well — a placed card is not a "result").
 *   · A challenge started from inside the book (after the ceremony, or the page's "אתגר העמוד" button) returns r.level = the page
 *     number (and r.stats.page): the hall must settle r.level, not the 'book' it asked for.
 *   · ctx.ulam + ctx.bniya (bniya.js report): when both are given, run first grants every card whose achievement is reached (sweep).
 *   · r.score = 0 (the book keeps no inner best, §1.2); r.stats = { page, mistakes, sefer, seen: [] }.
 * HELPERS for the hall (pure, on G.ulam or its sefer part): grantFromAchievement(u, achId) → [cardIds] · grantWild(u, cardId) →
 *   { ok, card } · addWild(u, n) (the road's "קלף אוסף" at 500/1100/1700) · pendingCount(u) (the red dot: waiting + wild) · sweep(u,
 *   bniyaReport) · isAchieved · normSefer · seferOf. Cards unlock nothing (§10.3.6).
 * TEST HOOK: root.__sefer while a run is on (view.js). */
import { CARDS, PAGES, LIVE_PAGES, pageOf } from './cards.js';
import { seferOf, normSefer, freshSefer, pageInfo, pendingCount, grantFromAchievement, grantWild, addWild, sweep, isAchieved, waiting, bookInfo, finishChallenge } from './model.js';
import { drawBookCard } from './art.js';
import { playSefer } from './view.js';

export { CARDS, PAGES, LIVE_PAGES, seferOf, normSefer, freshSefer, pendingCount, grantFromAchievement, grantWild, addWild, sweep, isAchieved, waiting, pageInfo, bookInfo, finishChallenge };
export const GOALS = Object.freeze({ ok: 'החזר את כל הקלפים של העמוד', good: 'עד 2 טעויות', perfect: 'בלי טעות: תאורת זהב ועובדה נוספת' });
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
let local = freshSefer();   // when no save is given (a tool, a test page): the book still works, for this session
/** the sefer object a call works on (see RUN above) */
export function stateOf(ctx = {}) {
  if (!isObj(ctx)) return local;
  if (isObj(ctx.sefer)) return normSefer(ctx.sefer);
  if (isObj(ctx.ulam)) return seferOf(ctx.ulam);
  if (isObj(ctx.state) && isObj(ctx.state.got)) return normSefer(ctx.state);
  return local;
}
/** the optional 3D viewer of בית המדרש (spec §0.1): loaded only when a build names its module (globalThis.__SEFER_VIEWER3D = url);
 *  on this branch there is none, and the display page uses its 2D turntable */
export async function try3d(url) {
  const u = url || globalThis.__SEFER_VIEWER3D;
  if (!u || typeof u !== 'string') return null;
  try { const m = await import(/* @vite-ignore */ u); return m && typeof m.mountGarment === 'function' ? m : null; } catch (e) { return null; }
}

export const SEFER = {
  id: 'sefer', title: 'ספר המקדש', kind: 'levels',
  levels(ctx = {}) {
    let s; try { s = stateOf(ctx); } catch (e) { s = local; }
    const rows = [{ id: 'book', title: 'הספר', short: 'ספר', book: true, play: 'פתחו את הספר', goals: { ok: 'מציבים את הקלפים שהושגו', good: '', perfect: '' }, locked: false, pending: pendingCount(s) }];
    for (const n of LIVE_PAGES) { const i = pageInfo(s, n); rows.push({ id: n, title: `עמוד ${n}: ${pageOf(n).he}`, short: String(n), goals: GOALS, locked: !i.complete, placed: i.placed, total: i.total, gold: !!s.gold[n] }); }
    return rows;
  },
  card(ctx = {}) { return drawCard(ctx); },
  async run(ctx = {}) {
    const { root, level, runId = null } = ctx || {};
    let S = local;
    try { S = stateOf(ctx || {}); } catch (e) { S = local; }
    const base = { grade: null, done: true, quit: true, level, runId, score: 0, stats: { sefer: S, seen: [] }, state: S };
    const safe = (f) => (...a) => { try { if (typeof f === 'function') f(...a); } catch (e) { /* a hook never breaks the book */ } };
    try {
      if (!root || typeof document === 'undefined') return base;
      if (ctx.ulam && ctx.bniya) { try { sweep(ctx.ulam, ctx.bniya); S = seferOf(ctx.ulam); } catch (e) { /* */ } }
      // a new book is never empty: the first card (the altar) waits to be placed, a gift
      if (!Object.keys(S.got).length && !S.wild) { S.got['azara-altar'] = 'wait'; S.from['azara-altar'] = 'wild'; safe(ctx.save)(S); }
      let viewer3d = null; try { viewer3d = await try3d(); } catch (e) { viewer3d = null; }
      const r = await playSefer({ root, S, level, sfx: safe(ctx.sfx), haptic: safe(ctx.haptic), save: safe(ctx.save), viewer3d });
      try { root.replaceChildren(); } catch (e) { /* */ }
      if (!r || r.outcome !== 'challenge') return { ...base, stats: { ...base.stats, error: r && r.error ? r.error : undefined } };
      return { grade: r.grade, done: true, quit: false, level: r.page, runId, score: 0, stats: { page: r.page, mistakes: r.mistakes, sefer: S, seen: [] }, state: S };
    } catch (e) {
      try { if (root) root.replaceChildren(); } catch (er) { /* nothing */ }
      return { ...base, stats: { ...base.stats, error: String((e && e.message) || e) } };
    }
  },
};
export default SEFER;

/* ── the hall card: an open book whose small pictures light up one by one; the count at the foot ── */
function drawCard({ el, w, h, ulam, sefer } = {}) {
  if (!el || typeof document === 'undefined') return { destroy() {} };
  const Wc = w || el.clientWidth || 220, Hc = h || el.clientHeight || 130, dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const cv = document.createElement('canvas'); cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr);
  cv.style.cssText = `position:absolute;inset:0;width:${Wc}px;height:${Hc}px;display:block`;
  el.appendChild(cv);
  const g = cv.getContext('2d'); let raf = 0, alive = true; const t0 = performance.now();
  let line = '';
  try { const b = bookInfo(sefer || (ulam ? seferOf(ulam) : local)); line = `${b.placed} / ${b.total} קלפים`; } catch (e) { line = ''; }
  const frame = () => {
    if (!alive) return; raf = requestAnimationFrame(frame);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    try { drawBookCard(g, Wc, Hc, performance.now() - t0); } catch (e) { /* */ }
    if (line && Hc >= 96) { g.fillStyle = 'rgba(20,12,36,.8)'; g.fillRect(0, Hc - 20, Wc, 20); g.font = '700 12px "Heebo",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#FFE7A0'; g.fillText(line, Wc / 2, Hc - 10); }
  };
  raf = requestAnimationFrame(frame);
  return { destroy() { alive = false; cancelAnimationFrame(raf); try { el.removeChild(cv); } catch (e) { /* gone */ } } };
}
