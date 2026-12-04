/* ── u142 ── chevel/index.js — "חבל המידה" (copied from Paper.io 2): the hall's module, by the contract of
 * docs/specs/mischakei-beinayim-he.md v4 §7: { id, title, kind, card(ctx), levels(ctx), run(opts) → Promise<result> }.
 * The game decides only the grade (by the round's PEAK percentage, §5.2); it never touches points, crowns or the save.
 * run() never throws; quit → { grade: null, quit: true }. */
import { LEVELS, goalsOf } from './levels.js';
import { playChevel, drawCard } from './view.js';

const RANK = { fail: 0, ok: 1, good: 2, perfect: 3 };

export const CHEVEL = {
  id: 'chevel',
  title: 'חבל המידה',
  kind: 'levels',
  /** ctx: a canvas, or { canvas } / { el } (an element to append a canvas to), with optional w, h (CSS px) */
  card(ctx = {}) {
    try {
      let cv = null, w = ctx.w, h = ctx.h;
      if (typeof HTMLCanvasElement !== 'undefined' && ctx instanceof HTMLCanvasElement) cv = ctx;
      else if (ctx.canvas) cv = ctx.canvas;
      else if (ctx.el) {
        cv = document.createElement('canvas');
        cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:inherit';
        ctx.el.appendChild(cv);
      }
      if (!cv) return null;
      const r = cv.getBoundingClientRect ? cv.getBoundingClientRect() : { width: 0, height: 0 };
      w = w || r.width || 240; h = h || r.height || 150;
      drawCard(cv, w, h);
      return { destroy() { if (ctx.el && cv.parentNode === ctx.el) cv.remove(); } };
    } catch (e) { return null; }
  },
  /** ctx.best: { levelId: grade } — level n is locked until level n−1 has ok or better */
  levels(ctx = {}) {
    const best = ctx.best || null;
    return LEVELS.map((L) => {
      const g = goalsOf(L.id);
      const prev = best ? best[L.id - 1] ?? best[String(L.id - 1)] : null;
      return {
        id: L.id,
        title: `שלב ${L.id}`,
        goals: { ok: `${g.ok}% מהרחבה`, good: `${g.good}% מהרחבה`, perfect: `${g.perfect}% מהרחבה` },
        locked: !!best && L.id > 1 && !(RANK[prev] >= 1),
      };
    });
  },
  async run(o = {}) {
    const lvRaw = o.level && typeof o.level === 'object' ? o.level.id : o.level;
    const level = Math.max(1, Math.min(12, parseInt(lvRaw, 10) || 1));
    const base = { level: o.level && typeof o.level === 'object' ? o.level.id : lvRaw ?? level, runId: o.runId, state: o.state ?? null };
    try {
      if (!o.root) throw new Error('no root');
      const r = await playChevel({ root: o.root, level, sfx: o.sfx || (() => {}), haptic: o.haptic || (() => {}) });
      if (r.end === 'quit') return { ...base, grade: null, done: true, quit: true, score: 0, stats: r.stats };
      return { ...base, grade: r.grade, done: true, quit: false, score: Math.round(r.peak * 10) / 10, stats: r.stats };
    } catch (e) {
      try { if (o.root) o.root.textContent = ''; } catch (er) { /* nothing */ }
      return { ...base, grade: null, done: true, quit: true, score: 0, stats: { error: String(e && e.message || e) } };
    }
  },
};
export default CHEVEL;
