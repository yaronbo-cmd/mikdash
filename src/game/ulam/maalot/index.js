/* ── u153 ── maalot/index.js — "מרוץ המעלות" in the hall's contract (wave-1 spec §7; gal-4 spec §3, §10.2):
 *   MAALOT = { id, title, kind:'levels', card(ctx), levels(ctx), run({ root, level, seed, sfx, haptic, runId, state, seen, muted }) }
 * level: 1…30 (the save's ids '1'…'30'). A level has no seed (it is fixed data; `seed` is ignored). The game decides the grade
 * only (fail = not first through the gate; ok = first; good = first and never stuck on a step without stones; perfect = good and
 * the nearest rival still had 5 steps or more to climb, §3.7, §10.2.5); it never touches points, crowns or the save. run never
 * throws; quit = no result; root is left empty when it resolves.
 * The "new" cards (ids 'maalot:stairs' · 'maalot:ladder' · 'maalot:plank' · 'maalot:fast' · 'maalot:gate' · 'maalot:cart' ·
 * 'maalot:quarry' · 'maalot:S' · 'maalot:box' · 'maalot:G' · 'maalot:routes'): read from ctx.seen / ctx.ulam.seen (or what
 * levels(ctx) last saw); what was shown comes back in r.stats.seen (the hall adds it).
 * r.score = the inner score for the personal best: the lead in steps at the gate (§1.2, "the biggest gap"). */
import { LEVELS, goalsOf, featuresOf } from './levels.js';
import { makeWorld, gradeOf, scoreOf } from './model.js';
import { playMaalot } from './view.js';
import { drawStair, drawPriest, drawStone, drawTopGate, LOOK, lin, SERIF } from './art.js';

const GRADE_OK = new Set(['ok', 'good', 'perfect']);
export const titleOf = (L) => `שלב ${L.n}: ${L.name}`;
let lastSeen = [];
const seenOf = (ctx = {}) => {
  const s = (Array.isArray(ctx.seen) && ctx.seen) || (ctx.ulam && Array.isArray(ctx.ulam.seen) && ctx.ulam.seen) || (ctx.state && Array.isArray(ctx.state.seen) && ctx.state.seen) || null;
  return s ? s.slice() : lastSeen.slice();
};

export const MAALOT = {
  id: 'maalot', title: 'מרוץ המעלות', kind: 'levels',
  /** the 30 levels; level n opens when n−1 has a result (ok or better) */
  levels(ctx = {}) {
    const best = (ctx && ctx.best) || (ctx && ctx.ulam && ctx.ulam.best && ctx.ulam.best.maalot) || {};
    if (ctx && ((ctx.ulam && Array.isArray(ctx.ulam.seen)) || Array.isArray(ctx.seen))) lastSeen = seenOf(ctx);
    return LEVELS.map((L, i) => ({
      id: L.n, title: titleOf(L), short: String(L.n), goals: goalsOf(L), news: featuresOf(L), chapter: L.ch,
      locked: i > 0 && !GRADE_OK.has(best[i] ?? best[String(i)]),
    }));
  },
  card(ctx = {}) { return drawCard(ctx); },
  async run(ctx = {}) {
    const { root, level, sfx = () => {}, haptic = () => {}, runId = null, state = null, muted = false } = ctx;
    const base = { grade: null, done: true, quit: true, level, runId, score: 0, stats: {}, state };
    const safe = (f) => (...a) => { try { f(...a); } catch (e) { /* a hook never breaks the game */ } };
    try {
      if (!root) return base;
      const n = Number(level && level.id != null ? level.id : level);
      const L = LEVELS[n - 1];
      if (!L) return base;
      const r = await playMaalot({ root, L, title: titleOf(L), sfx: safe(sfx), haptic: safe(haptic), seen: seenOf(ctx), muted: !!muted });
      try { root.replaceChildren(); } catch (e) { /* */ }
      for (const s of r.shown) if (!lastSeen.includes(s)) lastSeen.push(s);
      const W = r.W, me = W.me;
      const stats = { margin: W.margin, stuck: me.stuck, picks: me.picks, paid: me.paid, knocked: me.knocked, steps: W.step, inputs: W.inputs.length, first: W.first, seen: r.shown };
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
export default MAALOT;

/* ── the hall card: a flight of steps climbing to a lit gate, two priests racing up it with their stacks, the stones taking their
 * colours, and the verse at the foot ── */
function drawCard({ el, w, h } = {}) {
  if (!el || typeof document === 'undefined') return { destroy() {} };
  const Wc = w || el.clientWidth || 220, Hc = h || el.clientHeight || 130;
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const cv = document.createElement('canvas'); cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr);
  cv.style.cssText = `position:absolute;inset:0;width:${Wc}px;height:${Hc}px;display:block`;
  el.appendChild(cv);
  const g = cv.getContext('2d');
  const quote = Hc >= 96, band = quote ? 22 : 0;
  const VH = 9, s = (Hc - band) / VH, VW = Wc / s;
  let raf = 0, alive = true; const t0 = performance.now();
  const N = 15;
  function frame() {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const t = performance.now() - t0, cyc = (t / 6000) % 1;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = lin(g, 0, 0, 0, Hc, [[0, '#3A2E1E'], [1, '#5B4A33']]); g.fillRect(0, 0, Wc, Hc);
    g.save(); g.scale(s, s);
    const cx = VW / 2;
    drawTopGate(g, { x: cx - 3, y: 1.6, w: 6, h: 1.2 }, t, 0.5 + 0.5 * Math.sin(t / 500));
    const climbA = Math.floor(cyc * (N + 3)), climbB = Math.floor(Math.max(0, cyc - 0.08) * (N + 1));
    const lane = (x, who, k) => ({ kind: 'real', x, w: 1.8, n: N, yBot: VH - 0.6, yTop: 2.8, len: (VH - 3.4) / N, own: Array.from({ length: N }, (_, i) => (i < k ? who : -1)) });
    const A = lane(cx - 1, 0, Math.min(N, climbA)), B = lane(cx + 1, 1, Math.min(N, climbB));
    drawStair(g, A, t); drawStair(g, B, t);
    const ya = A.yBot - Math.min(N, climbA) * A.len - 0.1, yb = B.yBot - Math.min(N, climbB) * B.len - 0.1;
    drawPriest(g, B.x, yb, -1.57, 1, { t, walk: (t / 380) % 1, sway: 1, stack: Math.max(0, 6 - climbB % 7) });
    drawPriest(g, A.x, ya, -1.57, 0, { t, walk: (t / 380 + 0.4) % 1, sway: 1, stack: Math.max(0, 8 - climbA % 9), me: true });
    for (let i = 0; i < 5; i++) drawStone(g, 0.8 + i * 0.6, VH - 0.5 - (i % 2) * 0.4, i % 2, 0.38);
    g.restore();
    if (quote) {
      g.fillStyle = lin(g, 0, Hc - band, 0, Hc, [[0, 'rgba(40,24,8,0.82)'], [1, 'rgba(20,12,4,0.92)']]); g.fillRect(0, Hc - band, Wc, band);
      const qt = '״וַחֲמֵשׁ עֶשְׂרֵה מַעֲלוֹת עוֹלוֹת מִתּוֹכָהּ לְעֶזְרַת יִשְׂרָאֵל״ (מידות ב, ה)';
      g.font = `700 12px ${SERIF}`; const fs = Math.max(8, Math.min(12, (12 * (Wc - 10)) / Math.max(1, g.measureText(qt).width)));
      g.font = `700 ${fs}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#FFF1D0';
      g.fillText(qt, Wc / 2, Hc - band / 2 + 1);
    }
    void LOOK;
  }
  raf = requestAnimationFrame(frame);
  return { destroy() { alive = false; cancelAnimationFrame(raf); try { el.removeChild(cv); } catch (e) { /* gone */ } } };
}
