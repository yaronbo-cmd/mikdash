/* ── u148 ── shir/index.js — "שיר הלויים" in the hall's contract (spec gal-1 §7, gal-3 §2; a copy of Magic Tiles 3):
 *   SHIR = { id, title, kind:'levels', card(ctx), levels(ctx), run({ root, level, seed, sfx, haptic, runId, state, seen, prefs, rank,
 *            target }) }
 * level: 1…24, or 'endless' ("לילה של שירה": the day's seed from `seed`, the target from `target`, else from `rank` 0…4). A level has
 * no seed of its own (the songs are fixed data). The game decides the grade only: fail (the strings ran out before verse 1 ended),
 * ok (verse 1), good (verse 2, faster), perfect (verse 3, the fastest); it never touches points, crowns or the save.
 * run never throws; quit = no result; root is left empty when it resolves. r.score = the inner score (the personal best, §2.3; in the
 * endless night the tiles hit). r.stats.seen = the "חדש" cards shown (§5); r.stats.prefs = { shirOffset, shirCal } when the child
 * calibrated (index.js keeps them, also on a quit, §1.2). Muted: base.js muted() when the hall's base has it (§2.12), or ctx.muted.
 * SHIR.listen({ root, onClose }) = the listening page of §2.12.ב (for the link #shir-listen; the hall wires the link). */
import * as B from '../base.js';
import { LEVELS, ENDLESS_OPEN, ENDLESS_TARGETS, calOf, titleOf, goalsOf, cardsFor, endlessBars, endlessGrade, endlessTarget } from './levels.js';
import { SONGS } from './songs.js';
import { buildChart, buildEndless, makeJudge } from './model.js';
import { playShir, listenPage, paintBackdrop, drawInstrument, lin, rr, PADS } from './view.js';
import { lanesFor } from './model.js';

const GRADE_OK = new Set(['ok', 'good', 'perfect']);
const MUTED = 'muted';   // (base.js gains muted() in build 148, §0.1; read by name so this module also loads before it does)
const isMuted = (ctx) => { if (ctx && ctx.muted != null) return !!ctx.muted; try { const f = B[MUTED]; return typeof f === 'function' ? !!f() : false; } catch (e) { return false; } };
let lastSeen = [];
const seenOf = (ctx = {}) => {
  const s = (Array.isArray(ctx.seen) && ctx.seen) || (ctx.ulam && Array.isArray(ctx.ulam.seen) && ctx.ulam.seen) || null;
  return s ? s.slice() : lastSeen.slice();
};
const prefsOf = (ctx = {}) => ctx.prefs || (ctx.ulam && ctx.ulam.prefs) || (ctx.state && ctx.state.prefs) || {};
function targetOf(ctx = {}) {
  if (Number.isFinite(ctx.target) && ctx.target > 0) return ctx.target | 0;
  if (ctx.rank != null) return endlessTarget(ctx.rank);
  if (ctx.ulam && ctx.ulam.crowns) return endlessTarget(Math.min(4, Math.floor((ctx.ulam.crowns.shir || 0) / 200)));
  return endlessTarget(0);
}
function endlessGoals(target) {
  const b = endlessBars(target);
  return { ok: `לנגן ${b.ok} תווים בלילה אחד (60% מיעד היום)`, good: `לנגן ${b.good} תווים בלילה אחד (יעד היום)`, perfect: `לנגן ${b.perfect} תווים בלילה אחד (130% מיעד היום)` };
}

export const SHIR = {
  id: 'shir', title: 'שיר הלויים', kind: 'levels',
  ENDLESS_TARGETS,
  /** the 24 levels and the endless night: level n opens after "רגיל" in n − 1; the endless night after "רגיל" in level 6 */
  levels(ctx = {}) {
    const best = (ctx && ctx.best) || (ctx && ctx.ulam && ctx.ulam.best && ctx.ulam.best.shir) || {};
    if (ctx && ((ctx.ulam && Array.isArray(ctx.ulam.seen)) || Array.isArray(ctx.seen))) lastSeen = seenOf(ctx);
    const rows = LEVELS.map((L, i) => ({
      id: L.n, title: titleOf(L), short: String(L.n), goals: goalsOf(L), strings: L.L, note: 'המנגינה: המחשה',
      locked: i > 0 && !GRADE_OK.has(best[i] ?? best[String(i)]),
    }));
    const target = targetOf(ctx);
    rows.push({ id: 'endless', title: 'לילה של שירה', goals: endlessGoals(target), unit: 'תווים', target, locked: !GRADE_OK.has(best[ENDLESS_OPEN] ?? best[String(ENDLESS_OPEN)]) });
    return rows;
  },
  card(ctx = {}) { return drawCard(ctx); },
  async run(ctx = {}) {
    const { root, level, sfx = () => {}, haptic = () => {}, runId = null, state = null } = ctx;
    const base = { grade: null, done: true, quit: true, level, runId, score: 0, stats: {}, state };
    const safe = (f) => (...a) => { try { f(...a); } catch (e) { /* a hook never breaks the game */ } };
    try {
      if (!root) return base;
      const endless = level === 'endless' || (level && level.id === 'endless');
      const seen = seenOf(ctx);
      let o;
      if (endless) {
        const target = targetOf(ctx), seed = Number.isFinite(ctx.seed) ? ctx.seed | 0 : 20261201;
        o = { endless: { seed, target, songs: SONGS }, title: `לילה של שירה · יעד ${target}`, cards: cardsFor(24, seen), n: 25 };
      } else {
        const n = Number(level && level.id != null ? level.id : level);
        const L = LEVELS[n - 1];
        if (!L) return base;
        o = { song: L.song, cal: calOf(L), n, title: titleOf(L), cards: cardsFor(n, seen) };
      }
      const r = await playShir({ root, ...o, sfx: safe(sfx), haptic: safe(haptic), prefs: { ...prefsOf(ctx) }, muted: isMuted(ctx) });
      try { root.replaceChildren(); } catch (e) { /* */ }
      for (const s of r.shown) if (!lastSeen.includes(s)) lastSeen.push(s);
      const S = r.judge ? r.judge.S : null;
      const stats = S ? { hits: S.hits, misses: S.misses, discords: S.discords, maxCombo: S.maxCombo, verses: S.verses, strings: S.strings, q: { ...S.q }, holdPts: S.holdPts, cuts: S.cuts } : {};
      stats.seen = r.shown.slice();
      if (r.prefs) stats.prefs = { ...r.prefs };
      if (r.outcome === 'quit' || !S || r.grade == null) return { ...base, score: S ? S.score : 0, stats };
      const grade = endless ? endlessGrade(S.score, o.endless.target) : r.grade;
      return { grade, done: true, quit: false, level, runId, score: S.score, stats, state };
    } catch (e) {
      try { if (root) root.replaceChildren(); } catch (er) { /* nothing */ }
      return { ...base, stats: { error: String((e && e.message) || e) } };
    }
  },
  /** the listening page (§2.12.ב, the link #shir-listen, wired by the hall): every song in its three verses, the melody whole */
  listen({ root, onClose } = {}) { try { return root ? listenPage({ root, songs: SONGS, cals: LEVELS.map(calOf), onClose }) : null; } catch (e) { return null; } },
  /** for tests and tools */
  _chart: (n, cal) => buildChart(LEVELS[n - 1].song, cal || calOf(LEVELS[n - 1])),
  _endless: (seed, nSeg = 24) => buildEndless(seed, nSeg, SONGS),
  _judge: makeJudge,
};
export default SHIR;

/* ── the hall card: two pairs of lanes with gold tiles falling to the line, the lamps of the night and the stand between them ── */
function drawCard({ el, w, h } = {}) {
  if (!el || typeof document === 'undefined') return { destroy() {} };
  const Wc = w || el.clientWidth || 220, Hc = h || el.clientHeight || 130;
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const cv = document.createElement('canvas'); cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr);
  cv.style.cssText = `position:absolute;inset:0;width:${Wc}px;height:${Hc}px;display:block`;
  el.appendChild(cv);
  const g = cv.getContext('2d');
  // the screen's own layout at 640×360, scaled into the card
  const VW = 640, VH = 360, s = Math.min(Wc / VW, Hc / VH), ox = (Wc - VW * s) / 2, oy = (Hc - VH * s) / 2;
  const Lo = lanesFor(VW, VH);
  const bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
  { const q = bg.getContext('2d'); q.scale(dpr, dpr); q.fillStyle = '#120C24'; q.fillRect(0, 0, Wc, Hc); q.translate(ox, oy); q.scale(s, s); paintBackdrop(q, VW, VH, Lo, false); }
  const pat = [[0, 0], [2, 0.5], [1, 1], [3, 1.5], [0, 2], [2, 2], [1, 2.75], [3, 3.25]];
  let raf = 0, alive = true; const t0 = performance.now();
  function frame() {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const t = ((performance.now() - t0) / 1000) % 4;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.drawImage(bg, 0, 0, Wc, Hc);
    g.save(); g.translate(ox, oy); g.scale(s, s);
    for (let l = 0; l < 4; l++) {
      g.fillStyle = 'rgba(36,28,46,0.95)'; rr(g, Lo.x[l], 48, Lo.w, Lo.yHit - 48, 8); g.fill();
      g.fillStyle = PADS[l].col; rr(g, Lo.x[l], Lo.yHit + 6, Lo.w, Lo.padH - 6, 12); g.fill();
      g.save(); g.translate(Lo.x[l] + Lo.w / 2, Lo.yHit + 6 + (Lo.padH - 6) * 0.45); g.strokeStyle = '#FFF6E4'; g.fillStyle = '#FFF6E4'; g.lineWidth = 2.4; drawInstrument(g, PADS[l].id, 22); g.restore();
      g.fillStyle = '#FFE27A'; g.fillRect(Lo.x[l], Lo.yHit - 2, Lo.w, 4);
    }
    for (const [l, at] of pat) {
      const dt = at - t, y = Lo.yHit - dt * ((Lo.yHit - 48) / 1.6);
      if (y < 30 || dt < -0.12) continue;
      g.fillStyle = lin(g, 0, y - 22, 0, y + 22, [[0, '#FFF6C8'], [0.4, '#FFD45A'], [1, '#A8650A']]); rr(g, Lo.x[l] + 4, y - 22, Lo.w - 8, 44, 9); g.fill();
    }
    g.restore();
  }
  raf = requestAnimationFrame(frame);
  return { destroy() { alive = false; cancelAnimationFrame(raf); try { el.removeChild(cv); } catch (e) { /* gone */ } } };
}
