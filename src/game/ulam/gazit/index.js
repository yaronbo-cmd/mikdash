/* ── u142 ── gazit/index.js — "נדבכי גזית" in the hall's contract (spec v4 §7):
 *   GAZIT = { id, title, kind, card(ctx), levels(ctx), run({ root, level, seed, sfx, haptic, runId, state, rank, target }) }
 * level: 1…30, or 'endless' (the day's target from `target`, else from `rank` 0…4 / 'bronze'… / ארד…, else state.rank;
 * 15/25/35/45/60; the seed is the caller's). The game decides the grade only; it never touches points, crowns or the save.
 * run never throws; quit = no result; root is left empty when it resolves. */
import { LEVELS, goalsOf, goalText } from './levels.js';
import { endlessTarget, endlessBars, makeGame } from './model.js';
import { playGazit } from './view.js';
import { gazitArt, lin, rad, GOLD } from './art.js';

const GRADE_OK = new Set(['ok', 'good', 'perfect']);
const titleOf = (n) => `שלב ${n}`;

function endlessGoals(target) {
  const b = endlessBars(target);
  return { ok: `לנקות ${b.ok} נדבכים במשחק אחד (60% מיעד היום)`, good: `לנקות ${b.good} נדבכים במשחק אחד (יעד היום)`, perfect: `לנקות ${b.perfect} נדבכים במשחק אחד (130% מיעד היום)` };
}
function targetOf(ctx = {}) {
  if (Number.isFinite(ctx.target) && ctx.target > 0) return ctx.target | 0;
  if (ctx.rank != null) return endlessTarget(ctx.rank);
  if (ctx.state && ctx.state.rank != null) return endlessTarget(ctx.state.rank);
  if (ctx.ulam && ctx.ulam.crowns) return endlessTarget(Math.min(4, Math.floor((ctx.ulam.crowns.gazit || 0) / 200)));
  return endlessTarget(0);
}

export const GAZIT = {
  id: 'gazit', title: 'נדבכי גזית', kind: 'levels',
  endlessTarget,
  /** the 30 levels and the endless mode. A level opens when the one before it has a result (ok or better). */
  levels(ctx = {}) {
    const best = (ctx && ctx.best) || (ctx && ctx.ulam && ctx.ulam.best && ctx.ulam.best.gazit) || {};
    const rows = LEVELS.map((L, i) => ({
      id: L.n, title: titleOf(L.n), goals: goalsOf(L),
      locked: i > 0 && !GRADE_OK.has(best[i] ?? best[String(i)]),
    }));
    rows.push({ id: 'endless', title: 'אינסופי', goals: endlessGoals(targetOf(ctx)), locked: false, target: targetOf(ctx) });
    return rows;
  },
  card(ctx = {}) { return drawCard(ctx); },
  async run(ctx = {}) {
    const { root, level, seed, sfx = () => {}, haptic = () => {}, runId = null, state = null } = ctx;
    const base = { grade: null, done: true, quit: true, level, runId, score: 0, stats: {}, state };
    const safe = (f) => (...a) => { try { f(...a); } catch (e) { /* a hook never breaks the game */ } };
    try {
      if (!root) return base;
      let def, title, intro;
      if (level === 'endless' || (level && level.id === 'endless')) {
        const target = targetOf(ctx);
        def = { endless: true, seed: Number.isFinite(seed) ? seed | 0 : 20261201, target };
        title = `אינסופי · יעד ${target}`; intro = `נקו ${target} נדבכים במשחק אחד`;
      } else {
        const n = Number(level && level.id != null ? level.id : level);
        const L = LEVELS[n - 1];
        if (!L) return base;
        def = L; title = titleOf(n); intro = goalText(L);
      }
      const r = await playGazit({ root, def, title, intro, sfx: safe(sfx), haptic: safe(haptic) });
      const g = r.game;
      if (r.outcome === 'quit') return { ...base, score: g.score, stats: g.stats() };
      return { grade: g.grade(), done: true, quit: false, level, runId, score: g.score, stats: g.stats(), state };
    } catch (e) {
      try { if (root) root.replaceChildren(); } catch (er) { /* nothing */ }
      return { ...base, stats: { error: String(e && e.message || e) } };
    }
  },
  /** for tests and tools: a fresh model of a level */
  _model: (level, seed, target) => (level === 'endless' ? makeGame({ endless: true, seed, target: target || 15 }) : makeGame(LEVELS[level - 1])),
};

/* ── the hall card: a little courtyard where a stone keeps dropping in and a course flashes gold ── */
function drawCard({ el, w, h } = {}) {
  if (!el || typeof document === 'undefined') return { destroy() {} };
  const W = w || el.clientWidth || 200, H = h || el.clientHeight || 140;
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  cv.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px;display:block`;
  el.appendChild(cv);
  const g = cv.getContext('2d');
  const n = 6, cs = Math.floor(Math.min(W * 0.8, H * 0.8) / n), B = cs * n, ox = (W - B) / 2, oy = (H - B) / 2 + 4;
  const A = gazitArt(cs * dpr);
  const board = [
    '..##..', '.#..#.', '#....#', '##..##', '###.##', '######',
  ];
  let raf = 0, alive = true;
  const t0 = performance.now();
  function frame() {
    if (!alive) return;
    raf = requestAnimationFrame(frame);
    const t = (performance.now() - t0) % 3200;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = lin(g, 0, 0, 0, H, [[0, '#2B2456'], [1, '#7A4A2E']]); g.fillRect(0, 0, W, H);
    g.fillStyle = rad(g, W / 2, H / 2, 4, W * 0.7, [[0, 'rgba(255,200,120,0.3)'], [1, 'rgba(255,200,120,0)']]); g.fillRect(0, 0, W, H);
    g.fillStyle = lin(g, ox, oy, ox + B, oy + B, [[0, '#E8C27A'], [1, '#6A4420']]); g.beginPath(); g.roundRect(ox - 5, oy - 5, B + 10, B + 10, 8); g.fill();
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) g.drawImage(A.slab(r + c), ox + c * cs, oy + r * cs, cs, cs);
    const clearing = t > 1500 && t < 2300;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const on = board[r][c] === '#' || (r === 4 && c === 3 && t > 1400);
      if (!on || (r === 4 && t > 2300)) continue;
      g.drawImage(A.stone((r * 2 + c) % 5), ox + c * cs, oy + r * cs, cs, cs);
    }
    // the falling stone (an L) and the gold flash of the course
    if (t < 1400) { const q = Math.min(1, t / 1200), y = oy - cs * 2 + (4 * cs + cs * 2) * (1 - Math.pow(1 - q, 3)); g.drawImage(A.stone(2), ox + 3 * cs, y, cs, cs); }
    if (clearing) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - (t - 1500) / 800; g.fillStyle = lin(g, ox, 0, ox + B, 0, GOLD); g.fillRect(ox, oy + 4 * cs, B, cs); g.restore(); }
  }
  raf = requestAnimationFrame(frame);
  return { destroy() { alive = false; cancelAnimationFrame(raf); try { el.removeChild(cv); } catch (e) { /* gone */ } } };
}
