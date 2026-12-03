/* ── u148 ── shayara/index.js — "שיירת הגמלים" in the hall's contract (wave-1 spec §7; gal-3 spec §4, §5):
 *   SHAYARA = { id, title, kind:'levels', card(ctx), levels(ctx), run({ root, level, seed, sfx, haptic, runId, state, seen }) }
 * level: 1…24 (the save's ids '1'…'24'). A level has no seed (it is fixed data; `seed` is ignored). The game decides the grade
 * only (ok = the great caravan joined with a heart or more; good = 2 hearts; perfect = 3; fail = no hearts, §4.3); it never
 * touches points, crowns or the save. run never throws; quit = no result; root is left empty when it resolves.
 * The "new" cards (ids 'shayara:P' · 'shayara:boost' · 'shayara:H' · 'shayara:rocks' · 'shayara:G' · 'shayara:E', §5): read from
 * ctx.seen / ctx.ulam.seen (or what levels(ctx) last saw); what was shown comes back in r.stats.seen (the hall adds it).
 * r.score = the inner score for the personal best: 1000 × hearts + the XP (§4.3). */
import { LEVELS, goalsOf, featuresOf } from './levels.js';
import { makeWorld, gradeOf, scoreOf } from './model.js';
import { playShayara } from './view.js';
import { paintSand, drawCamel, drawBundle, drawOasis, drawTag, CLOTH, ME_CLOTH, TAG, lin, SERIF } from './art.js';

const GRADE_OK = new Set(['ok', 'good', 'perfect']);
export const titleOf = (L) => `שלב ${L.n}: ${L.name}`;
let lastSeen = [];
const seenOf = (ctx = {}) => {
  const s = (Array.isArray(ctx.seen) && ctx.seen) || (ctx.ulam && Array.isArray(ctx.ulam.seen) && ctx.ulam.seen) || (ctx.state && Array.isArray(ctx.state.seen) && ctx.state.seen) || null;
  return s ? s.slice() : lastSeen.slice();
};

export const SHAYARA = {
  id: 'shayara', title: 'שיירת הגמלים', kind: 'levels',
  /** the 24 levels; level n opens when n−1 has a result (ok or better). No endless (Snake Clash! has none for one player, §4.6) */
  levels(ctx = {}) {
    const best = (ctx && ctx.best) || (ctx && ctx.ulam && ctx.ulam.best && ctx.ulam.best.shayara) || {};
    if (ctx && ((ctx.ulam && Array.isArray(ctx.ulam.seen)) || Array.isArray(ctx.seen))) lastSeen = seenOf(ctx);
    return LEVELS.map((L, i) => ({
      id: L.n, title: titleOf(L), short: String(L.n), goals: goalsOf(L), boss: L.boss.lvl, news: featuresOf(L),
      locked: i > 0 && !GRADE_OK.has(best[i] ?? best[String(i)]),
    }));
  },
  card(ctx = {}) { return drawCard(ctx); },
  async run(ctx = {}) {
    const { root, level, sfx = () => {}, haptic = () => {}, runId = null, state = null } = ctx;
    const base = { grade: null, done: true, quit: true, level, runId, score: 0, stats: {}, state };
    const safe = (f) => (...a) => { try { f(...a); } catch (e) { /* a hook never breaks the game */ } };
    try {
      if (!root) return base;
      const n = Number(level && level.id != null ? level.id : level);
      const L = LEVELS[n - 1];
      if (!L) return base;
      const r = await playShayara({ root, L, title: titleOf(L), sfx: safe(sfx), haptic: safe(haptic), seen: seenOf(ctx) });
      try { root.replaceChildren(); } catch (e) { /* */ }
      for (const s of r.shown) if (!lastSeen.includes(s)) lastSeen.push(s);
      const W = r.W;
      const stats = { xp: W.xp, lives: W.lives, absorbed: W.absorbed, hits: W.hits, food: W.foodN, chain: W.maxChain, boss: L.boss.lvl, steps: W.step, inputs: W.inputs.length, seen: r.shown };
      if (r.outcome === 'quit') return { ...base, score: 0, stats };
      return { grade: gradeOf(W) || 'fail', done: true, quit: false, level, runId, score: scoreOf(W), stats, state };
    } catch (e) {
      try { if (root) root.replaceChildren(); } catch (er) { /* nothing */ }
      return { ...base, stats: { error: String((e && e.message) || e) } };
    }
  },
  /** for tests and tools */
  _world: (n) => makeWorld(LEVELS[n - 1]),
};
export default SHAYARA;

/* ── the hall card: the oasis, a caravan winding over the sand toward a bundle, a green tag over a small caravan that joins it, and
 * the verse at the foot ── */
function drawCard({ el, w, h } = {}) {
  if (!el || typeof document === 'undefined') return { destroy() {} };
  const Wc = w || el.clientWidth || 220, Hc = h || el.clientHeight || 130;
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const cv = document.createElement('canvas'); cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr);
  cv.style.cssText = `position:absolute;inset:0;width:${Wc}px;height:${Hc}px;display:block`;
  el.appendChild(cv);
  const g = cv.getContext('2d');
  const quote = Hc >= 96, band = quote ? 22 : 0;
  const VW = 14, s = Wc / VW, VH = (Hc - band) / s;
  let raf = 0, alive = true; const t0 = performance.now();
  // a path the caravan follows (a smooth loop), in card units
  const P = (u) => [VW * 0.5 + Math.cos(u) * VW * 0.3, VH * 0.55 + Math.sin(u * 2) * VH * 0.22];
  function frame() {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const t = performance.now() - t0, u = t / 2600;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.save(); g.scale(s, s);
    paintSand(g, -1, -1, VW + 1, VH + 1, VW + 2, VH + 2);
    drawOasis(g, VW * 0.86, VH * 0.3, true, t);
    drawBundle(g, ...P(u + 0.9), t, 1);
    const n = 5;
    for (let i = n - 1; i >= 0; i--) {
      const a = P(u - i * 0.13), b = P(u - i * 0.13 + 0.02);
      drawCamel(g, a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), { lead: i === 0, cloth: ME_CLOTH, step: (t / 400 + i * 0.3) % 1 });
    }
    const q = P(u + 2.4); drawCamel(g, q[0], q[1], u * 3, { lead: true, cloth: CLOTH[0] });
    g.restore();
    const h0 = P(u), hq = P(u + 2.4);
    drawTag(g, h0[0] * s, h0[1] * s - 18, 4, '#2F6FB5', { size: 20 });
    drawTag(g, hq[0] * s, hq[1] * s - 18, 2, TAG.green, { size: 20 });
    if (quote) {
      g.fillStyle = lin(g, 0, Hc - band, 0, Hc, [[0, 'rgba(40,24,8,0.82)'], [1, 'rgba(20,12,4,0.92)']]); g.fillRect(0, Hc - band, Wc, band);
      const qt = '״גְּמַלִּים נֹשְׂאִים בְּשָׂמִים וְזָהָב רַב מְאֹד וְאֶבֶן יְקָרָה״ (מלכים א י, ב)';
      g.font = `700 12px ${SERIF}`; const fs = Math.max(8, Math.min(12, (12 * (Wc - 10)) / Math.max(1, g.measureText(qt).width)));
      g.font = `700 ${fs}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#FFF1D0';
      g.fillText(qt, Wc / 2, Hc - band / 2 + 1);
    }
  }
  raf = requestAnimationFrame(frame);
  return { destroy() { alive = false; cancelAnimationFrame(raf); try { el.removeChild(cv); } catch (e) { /* gone */ } } };
}
