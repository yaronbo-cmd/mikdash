/* ── u143 ── kela/index.js — "קלע המחצבה" in the hall's contract (wave-1 spec §7; gal-2 spec §2):
 *   KELA = { id, title, kind, card(ctx), levels(ctx), run({ root, level, seed, sfx, haptic, runId, state, seen, daily }) }
 * level: 1…25 (the save's ids '1'…'25'). A level has no seed (it is fixed; `seed` is ignored). The game decides the grade only;
 * it never touches points, crowns or the save. run never throws; quit = no result; root is left empty when it resolves.
 * The "new" cards: read from ctx.seen / ctx.ulam.seen (or what levels(ctx) last saw, §5: "דרך levelsCtx"); what was shown comes
 * back in r.stats.seen (the hall adds it to G.ulam.seen). r.score = the inner score for the personal best (§2.1). */
import { LEVELS, goalsOf } from './levels.js';
import { gradeOf, makeWorld } from './model.js';
import { playKela } from './view.js';
import { paintBackdrop, drawStone, drawTarget, drawBlock, drawSlinger, lin, FONT, SERIF } from './art.js';

const GRADE_OK = new Set(['ok', 'good', 'perfect']);
export const titleOf = (L) => `שלב ${L.n}: ${L.name}`;
let lastSeen = [];
const seenOf = (ctx = {}) => {
  const s = (Array.isArray(ctx.seen) && ctx.seen) || (ctx.ulam && Array.isArray(ctx.ulam.seen) && ctx.ulam.seen) || (ctx.state && Array.isArray(ctx.state.seen) && ctx.state.seen) || null;
  return s ? s.slice() : lastSeen.slice();
};

export const KELA = {
  id: 'kela', title: 'קלע המחצבה', kind: 'levels',
  /** the 25 levels; level n opens when n−1 has a result (ok or better) */
  levels(ctx = {}) {
    const best = (ctx && ctx.best) || (ctx && ctx.ulam && ctx.ulam.best && ctx.ulam.best.kela) || {};
    if (ctx && ((ctx.ulam && Array.isArray(ctx.ulam.seen)) || Array.isArray(ctx.seen))) lastSeen = seenOf(ctx);
    return LEVELS.map((L, i) => ({
      id: L.n, title: titleOf(L), short: String(L.n), goals: goalsOf(L), N: L.N, G: L.G, P: L.P, bonus: !!L.goliath,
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
      const r = await playKela({ root, L, title: titleOf(L), sfx: safe(sfx), haptic: safe(haptic), seen: seenOf(ctx) });
      try { root.replaceChildren(); } catch (e) { /* */ }
      const W = r.W;
      const stats = { thrown: W.thrown, N: L.N, G: L.G, P: L.P, down: W.down, targets: W.targets.length, broken: W.broken, steps: W.step, inputs: W.inputs.length, seen: r.shown };
      if (r.outcome === 'quit') return { ...base, score: W.score, stats };
      return { grade: gradeOf(W, L) || 'fail', done: true, quit: false, level, runId, score: W.score, stats, state };
    } catch (e) {
      try { if (root) root.replaceChildren(); } catch (er) { /* nothing */ }
      return { ...base, stats: { error: String((e && e.message) || e) } };
    }
  },
  /** for tests and tools */
  _world: (n) => makeWorld(LEVELS[n - 1]),
};

/* ── the hall card: the quarry, the slinger, and a stone that keeps arcing onto a helmet ("נפל!"), with the verse at the foot ── */
function drawCard({ el, w, h } = {}) {
  if (!el || typeof document === 'undefined') return { destroy() {} };
  const Wc = w || el.clientWidth || 220, Hc = h || el.clientHeight || 130;
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const cv = document.createElement('canvas'); cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr);
  cv.style.cssText = `position:absolute;inset:0;width:${Wc}px;height:${Hc}px;display:block`;
  el.appendChild(cv);
  const g = cv.getContext('2d');
  const quote = Hc >= 96;
  const band = quote ? 22 : 0;
  // the scene: a crop of the world from x 300 to 800 (the target and the slinger)
  const VX = 300, VW = 500, VH = 250, s = Math.min(Wc / VW, (Hc - band) / VH), ox = (Wc - VW * s) / 2 - VX * s, oy = Hc - band - 400 * s;
  const bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
  const q = bg.getContext('2d'); q.scale(dpr, dpr); paintBackdrop(q, { w: Wc, h: Hc, s, ox, oy, hills: [] });
  const W = makeWorld({ ammo: ['R'], items: [['pole', 420, 370, 'helmet', 46], ['col', 360, 370, 2, 'wood'], ['pole', 360, 310, 'shield', 40]] });
  const pole = W.targets[0];
  let raf = 0, alive = true; const t0 = performance.now();
  function frame() {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const t = (performance.now() - t0) % 3000, u = t / 3000;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.drawImage(bg, 0, 0, Wc, Hc);
    g.save(); g.translate(ox, oy); g.scale(s, s);
    for (const b of W.blocks) drawBlock(g, b, t);
    drawTarget(g, W.targets[1]);
    // the helmet: stands, is hit at 45%, tips and fades
    const hit = u > 0.45, k = hit ? Math.min(1, (u - 0.45) / 0.25) : 0;
    g.save(); g.globalAlpha = 1 - Math.max(0, (u - 0.75) / 0.2); g.translate(pole.position.x, 370); g.rotate(-k * 1.3); g.translate(-pole.position.x, -370); drawTarget(g, pole); g.restore();
    // the stone's arc
    if (u > 0.1 && u < 0.47) { const f = (u - 0.1) / 0.37, x = 666 + (420 - 666) * f, y = 258 - Math.sin(f * Math.PI) * 70 + (300 - 258) * f; drawStone(g, 'R', x, y, 8.5); }
    drawSlinger(g, { pouch: u < 0.1 ? { x: 690, y: 268 } : { x: 666, y: 258 }, loaded: u < 0.1 || u > 0.8, type: 'R', r: 8.5 });
    g.restore();
    if (hit && u < 0.8) {
      const a = 1 - Math.max(0, (u - 0.65) / 0.15), sc = 0.7 + 0.3 * Math.min(1, (u - 0.45) / 0.06);
      g.save(); g.globalAlpha = a; g.translate(ox + 420 * s, oy + 300 * s - (u - 0.45) * 60); g.scale(sc, sc);
      g.font = `900 ${Math.max(16, Hc * 0.16)}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
      g.lineWidth = 4; g.strokeStyle = '#3A1E04'; g.strokeText('נפל!', 0, 0); g.fillStyle = '#FFE27A'; g.fillText('נפל!', 0, 0); g.restore();
    }
    if (quote) {
      g.fillStyle = lin(g, 0, Hc - band, 0, Hc, [[0, 'rgba(40,24,8,0.82)'], [1, 'rgba(20,12,4,0.92)']]); g.fillRect(0, Hc - band, Wc, band);
      const qt = '״כָּל זֶה קֹלֵעַ בָּאֶבֶן אֶל הַשַּׂעֲרָה וְלֹא יַחֲטִא״ (שופטים כ, טז)';
      g.font = `700 12px ${SERIF}`; const fs = Math.max(8.5, Math.min(12, (12 * (Wc - 10)) / Math.max(1, g.measureText(qt).width)));
      g.font = `700 ${fs}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#FFF1D0';
      g.fillText(qt, Wc / 2, Hc - band / 2 + 1);
    }
  }
  raf = requestAnimationFrame(frame);
  return { destroy() { alive = false; cancelAnimationFrame(raf); try { el.removeChild(cv); } catch (e) { /* gone */ } } };
}
void FONT;
