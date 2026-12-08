/* ── u164 ── shearim/index.js — "שערי עולי הרגל" (copied from Mini Motorways): the hall's module, by the contract
 * { id, title, kind, card(ctx), levels(ctx), run(opts) → Promise<result> }. The game decides only the grade (by the pilgrims who
 * went up); it never touches points, crowns or the save. run() never throws; quit → { grade: null, quit: true }.
 * opts.best (from the hall: G.ulam.scores.shearim) → { day: the most pilgrims in one day } for the "שיא" line. */
import { LEVELS, levelOf } from './levels.js';
import { goalsOf } from './model.js';
import { playShearim, drawCard } from './view.js';

const RANK = { fail: 0, ok: 1, good: 2, perfect: 3 };

export const SHEARIM = {
  id: 'shearim',
  title: 'שערי עולי הרגל',
  kind: 'levels',
  card(ctx = {}) {
    try {
      let cv = null;
      if (typeof HTMLCanvasElement !== 'undefined' && ctx instanceof HTMLCanvasElement) cv = ctx;
      else if (ctx.canvas) cv = ctx.canvas;
      else if (ctx.el) { cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;border-radius:inherit'; ctx.el.appendChild(cv); }
      if (!cv) return null;
      const r = cv.getBoundingClientRect ? cv.getBoundingClientRect() : { width: 0, height: 0 };
      drawCard(cv, ctx.w || r.width || 240, ctx.h || r.height || 150);
      return { destroy() { if (ctx.el && cv.parentNode === ctx.el) cv.remove(); } };
    } catch (e) { return null; }
  },
  /** ctx.best: { levelId: grade } — level n is locked until level n−1 has ok or better */
  levels(ctx = {}) {
    const best = ctx.best || null;
    return LEVELS.map((L) => {
      const g = goalsOf(L), prev = best ? best[L.id - 1] ?? best[String(L.id - 1)] : null;
      return { id: L.id, short: L.short, title: L.title, goals: { ok: `${g.ok} עולים`, good: `${g.good} עולים`, perfect: `${g.perfect} עולים` }, locked: !!best && L.id > 1 && !(RANK[prev] >= 1) };
    });
  },
  async run(o = {}) {
    const lvRaw = o.level && typeof o.level === 'object' ? o.level.id : o.level;
    const L = levelOf(lvRaw);
    const base = { level: lvRaw ?? L.id, runId: o.runId, state: o.state ?? null };
    try {
      if (!o.root) throw new Error('no root');
      const r = await playShearim({ root: o.root, level: L.id, sfx: o.sfx || (() => {}), haptic: o.haptic || (() => {}), best: o.best || null });
      if (r.end === 'quit') return { ...base, grade: null, done: true, quit: true, score: 0, stats: r.stats };
      return { ...base, grade: r.grade, done: true, quit: false, score: r.up, stats: r.stats };
    } catch (e) {
      try { if (o.root) o.root.textContent = ''; } catch (er) { /* nothing */ }
      return { ...base, grade: null, done: true, quit: true, score: 0, stats: { error: String((e && e.message) || e) } };
    }
  },
};
export default SHEARIM;
