/* ── u148 ── regel/index.js — "עולה הרגל" in the hall's contract (gal-3 spec §3, §7):
 *   REGEL = { id, title, kind, card(ctx), levels(ctx), run({ root, level, seed, sfx, haptic, runId, state, seen, rank, target, prefs }) }
 * level: 1…24 (fixed courses; `seed` is ignored) or 'endless' (the caller's seed; the day's target from `target`, else from
 * `rank`). The game decides the grade only; it never touches points, crowns or the save. run never throws; quit = no result
 * (grade null); root is left empty when it resolves. r.score = the inner score for the personal best (§3.3);
 * r.stats.seen = the "new" cards shown; r.stats.prefs = { regelButtons } (the buttons mode, §3.6). */
import { LEVELS, goalsOf, ENDLESS_TARGETS, ENDLESS_OPEN_AT } from './levels.js';
import * as M from './model.js';
import { playRegel } from './view.js';
import { paintSky, drawHills, drawCity, drawRunner, drawFruit, fruitKind, lin, SERIF } from './art.js';

const GRADE_OK = new Set(['ok', 'good', 'perfect']);
export const titleOf = (L) => `שלב ${L.n}: ${L.name}`;
const RANKS = { bronze: 0, silver: 1, gold: 2, diamond: 3, master: 4, 'ארד': 0, 'כסף': 1, 'זהב': 2, 'יהלום': 3, 'מאסטר': 4 };
let lastSeen = [], lastPrefs = {};
const seenOf = (ctx = {}) => {
  const s = (Array.isArray(ctx.seen) && ctx.seen) || (ctx.ulam && Array.isArray(ctx.ulam.seen) && ctx.ulam.seen) || (ctx.state && Array.isArray(ctx.state.seen) && ctx.state.seen) || null;
  return s ? s.slice() : lastSeen.slice();
};
const prefsOf = (ctx = {}) => {
  const p = ctx.prefs || (ctx.ulam && ctx.ulam.prefs) || (ctx.state && ctx.state.prefs) || null;
  return p && typeof p === 'object' ? { ...p } : { ...lastPrefs };
};
/** the endless target of the day: ctx.target, else by rank (0…4 or a name), else the first */
export function targetOf(ctx = {}) {
  if (Number.isFinite(ctx.target) && ctx.target > 0) return Math.round(ctx.target);
  let r = ctx.rank != null ? ctx.rank : ctx.state && ctx.state.rank;
  if (typeof r === 'string') r = RANKS[r] ?? RANKS[r.toLowerCase()] ?? Number(r);
  r = Number.isFinite(r) ? Math.max(0, Math.min(4, r | 0)) : 0;
  return ENDLESS_TARGETS[r];
}
function endlessGoals(target) {
  const b = M.endlessBars(target);
  return { ok: `לרוץ ${b.ok} מטרים (60% מיעד היום)`, good: `לרוץ ${b.good} מטרים (יעד היום)`, perfect: `לרוץ ${b.perfect} מטרים (130% מיעד היום)` };
}
const isEndless = (level) => level === 'endless' || (level && level.id === 'endless');

export const REGEL = {
  id: 'regel', title: 'עולה הרגל', kind: 'levels',
  endlessTargets: ENDLESS_TARGETS,
  /** the 24 levels and the endless mode; level n opens after ok in n − 1, the endless mode after ok in level 8 */
  levels(ctx = {}) {
    const best = (ctx && ctx.best) || (ctx && ctx.ulam && ctx.ulam.best && ctx.ulam.best.regel) || {};
    if (ctx && ((ctx.ulam && Array.isArray(ctx.ulam.seen)) || Array.isArray(ctx.seen))) lastSeen = seenOf(ctx);
    const got = (n) => GRADE_OK.has(best[n] ?? best[String(n)]);
    const rows = LEVELS.map((L, i) => ({
      id: L.n, title: titleOf(L), short: String(L.n), goals: goalsOf(L), G: L.G, P: L.P, len: L.len,
      locked: i > 0 && !got(i),
    }));
    const target = targetOf(ctx);
    rows.push({ id: 'endless', title: 'עלייה לרגל · אינסופי', short: '∞', goals: endlessGoals(target), unit: 'מטרים', target, locked: !got(ENDLESS_OPEN_AT) });
    return rows;
  },
  card(ctx = {}) { return drawCard(ctx); },
  async run(ctx = {}) {
    const { root, level, seed, sfx = () => {}, haptic = () => {}, runId = null, state = null } = ctx;
    const base = { grade: null, done: true, quit: true, level, runId, score: 0, stats: {}, state };
    const safe = (f) => (...a) => { try { f(...a); } catch (e) { /* a hook never breaks the game */ } };
    try {
      if (!root) return base;
      let def, title, target = 0;
      if (isEndless(level)) {
        target = targetOf(ctx);
        def = M.endlessDef(Number.isFinite(seed) ? seed | 0 : 20261203);
        title = `אינסופי · יעד ${target} מ'`;
      } else {
        const n = Number(level && level.id != null ? level.id : level);
        const L = LEVELS[n - 1];
        if (!L) return base;
        def = L; title = titleOf(L);
      }
      const r = await playRegel({ root, def, title, sfx: safe(sfx), haptic: safe(haptic), seen: seenOf(ctx), prefs: prefsOf(ctx), target });
      try { root.replaceChildren(); } catch (e) { /* */ }
      if (r.prefs) lastPrefs = { ...r.prefs };
      if (Array.isArray(r.shown) && r.shown.length) lastSeen = [...new Set([...lastSeen, ...r.shown])];
      const R = r.R;
      const stats = { ...M.statsOf(R), tries: r.tries, seen: r.shown || [], prefs: r.prefs || prefsOf(ctx), ...(target ? { target } : {}) };
      if (r.outcome === 'quit') return { ...base, score: M.scoreOf(R), stats };
      const grade = M.gradeOf(R, target) || 'fail';
      return { grade, done: true, quit: false, level, runId, score: M.scoreOf(R), stats, state };
    } catch (e) {
      try { if (root) root.replaceChildren(); } catch (er) { /* nothing */ }
      return { ...base, stats: { error: String((e && e.message) || e) } };
    }
  },
  /** for tests and tools */
  _run: (n) => M.makeRun(n === 'endless' ? M.endlessDef(1) : LEVELS[n - 1]),
};
export default REGEL;

/* ── the hall card: the road to Jerusalem, the pilgrim running away from us, fruits flying to the basket, the verse below ── */
function drawCard({ el, w, h } = {}) {
  if (!el || typeof document === 'undefined') return { destroy() {} };
  const Wc = w || el.clientWidth || 220, Hc = h || el.clientHeight || 130;
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const cv = document.createElement('canvas'); cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr);
  cv.style.cssText = `position:absolute;inset:0;width:${Wc}px;height:${Hc}px;display:block`;
  el.appendChild(cv);
  const g = cv.getContext('2d');
  const quote = Hc >= 96, band = quote ? 22 : 0, H = Hc - band, yh = H * 0.36;
  let raf = 0, alive = true; const t0 = performance.now();
  function frame() {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const t = (performance.now() - t0) / 1000;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintSky(g, Wc, H, yh); drawHills(g, Wc, yh, t * 4); drawCity(g, Wc / 2, yh, Wc * 0.22);
    g.fillStyle = lin(g, 0, yh, 0, H, [[0, '#C9B07A'], [1, '#A88A50']]); g.fillRect(0, yh, Wc, H - yh);
    // the road (three lanes) in perspective
    const cx = Wc / 2, bw = Wc * 0.9;
    g.fillStyle = '#D9C39A'; g.beginPath(); g.moveTo(cx - 3, yh); g.lineTo(cx + 3, yh); g.lineTo(cx + bw / 2, H); g.lineTo(cx - bw / 2, H); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,90,50,0.35)'; g.lineWidth = 1.2;
    for (const f of [-1 / 6, 1 / 6]) { g.beginPath(); g.moveTo(cx, yh); g.lineTo(cx + f * bw, H); g.stroke(); }
    // fruits coming toward us (their depth cycles)
    for (let i = 0; i < 5; i++) {
      const u = ((t * 0.45 + i / 5) % 1), q = u * u, y = yh + (H - yh) * q, s = 2 + q * H * 0.09;
      if (y > H * 0.86) continue;
      drawFruit(g, fruitKind(i + Math.floor(t * 0.45 + i / 5) * 5), cx + (i % 3 - 1) * bw * 0.33 * q, y - s * 1.2, s);
    }
    const s = H * 0.42, ph = t * 9;
    drawRunner(g, cx + Math.sin(t * 1.3) * Wc * 0.08, H * 0.97, s / 1.6, { phase: ph });
    if (quote) {
      g.fillStyle = lin(g, 0, H, 0, Hc, [[0, 'rgba(40,24,8,0.82)'], [1, 'rgba(20,12,4,0.92)']]); g.fillRect(0, H, Wc, band);
      const qt = '״הַשּׁוֹר הוֹלֵךְ לִפְנֵיהֶם… הֶחָלִיל מַכֶּה לִפְנֵיהֶם״ (משנה ביכורים ג, ג)';
      g.font = `700 12px ${SERIF}`; const fs = Math.max(8.5, Math.min(12, (12 * (Wc - 10)) / Math.max(1, g.measureText(qt).width)));
      g.font = `700 ${fs}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#FFF1D0';
      g.fillText(qt, Wc / 2, H + band / 2 + 1);
    }
  }
  raf = requestAnimationFrame(frame);
  return { destroy() { alive = false; cancelAnimationFrame(raf); try { el.removeChild(cv); } catch (e) { /* gone */ } } };
}
