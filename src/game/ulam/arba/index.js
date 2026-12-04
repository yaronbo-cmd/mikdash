/* ── u153 ── arba/index.js — "ארבע בנדבך" in the hall's contract (wave-1 spec §7; gal-4 spec §2, §5, §10.1):
 *   ARBA = { id:'arba', title, kind:'levels', card(ctx), levels(ctx), run({ root, level, sfx, haptic, runId, state, seen }) }
 * level: 1…60 (the save's ids '1'…'60'; odd = a match against the builder, even = a puzzle), 'free' (the free puzzles screen,
 * open after station 60) or 'duel' (two on one phone). The game decides the grade only (§2.6): a match fail / ok / good /
 * perfect by the target number; a boss by the series; a puzzle ok / good / perfect (no fail: you try again). It never touches
 * points, crowns or the save. 'free' and 'duel' never return a paid result (quit:true, grade null; what they keep comes back in
 * r.stats.arba and r.state). run never throws; quit = no result; root is left empty when it resolves.
 * The "new" cards (ids 'arba:help' · 'arba:puzzle' · 'arba:boss' · 'arba:second' · 'arba:pop' · 'arba:corner' · 'arba:rock'):
 * read from ctx.seen / ctx.ulam.seen (or what levels(ctx) last saw); what was shown comes back in r.stats.seen.
 * r.score = the inner score for the personal best (higher is better): a match 100 − your moves (so the best is the fewest
 * moves, §1.2), a boss 100 − the moves of its won games, a puzzle 100 − 10 a retry − 5 a hint.
 * r.state (§5, for the hall to keep as G.ulam.arba): { st (the next station), puzzles: { [n]: grade } (the free screen's records),
 * duel: { last } }, built over ctx.state / ctx.ulam.arba when given. */
import { STATIONS, stationOf, titleOf, goalsOf, featuresOf } from './levels.js';
import { playArba } from './view.js';
import { drawStone, drawWall, drawSocket, rrect, SERIF, FONT } from './art.js';

const GRADE_OK = new Set(['ok', 'good', 'perfect']);
let lastSeen = [];
const seenOf = (ctx = {}) => {
  const s = (Array.isArray(ctx.seen) && ctx.seen) || (ctx.ulam && Array.isArray(ctx.ulam.seen) && ctx.ulam.seen) || (ctx.state && Array.isArray(ctx.state.seen) && ctx.state.seen) || null;
  return s ? s.slice() : lastSeen.slice();
};
const arbaOf = (ctx = {}) => {
  const a = (ctx.state && typeof ctx.state === 'object' && !Array.isArray(ctx.state) && ctx.state) || (ctx.ulam && ctx.ulam.arba) || {};
  return { st: Math.max(1, Math.min(61, Math.floor(+a.st || 1))), puzzles: { ...(a.puzzles && typeof a.puzzles === 'object' ? a.puzzles : {}) }, duel: a.duel && typeof a.duel === 'object' ? { ...a.duel } : {} };
};

export const ARBA = {
  id: 'arba', title: 'ארבע בנדבך', kind: 'levels',
  /** the 60 stations (station n opens when n−1 has a result), then 'free' (after 60) and 'duel' (always open) */
  levels(ctx = {}) {
    const best = (ctx && ctx.best) || (ctx && ctx.ulam && ctx.ulam.best && ctx.ulam.best.arba) || {};
    if (ctx && ((ctx.ulam && Array.isArray(ctx.ulam.seen)) || Array.isArray(ctx.seen))) lastSeen = seenOf(ctx);
    const rows = STATIONS.map((S, i) => ({
      id: S.n, title: titleOf(S), short: String(S.n), goals: goalsOf(S), boss: !!S.boss, puzzle: S.kind === 'puzzle', news: featuresOf(S),
      locked: i > 0 && !GRADE_OK.has(best[i] ?? best[String(i)]),
    }));
    rows.push({ id: 'free', title: 'חידות חופשיות: כל 30 החידות, לשיא', short: 'חידות', extra: true, goals: { ok: 'לבחור חידה ולפתור', good: 'בלי רמז', perfect: 'בניסיון הראשון ובלי רמז' }, locked: !GRADE_OK.has(best[60] ?? best['60']) });
    rows.push({ id: 'duel', title: 'שניים על טלפון אחד', short: 'שניים', extra: true, goals: { ok: 'הטוב משלושה, רגיל או שליפה', good: 'בלי נקודות: רק בשביל הכיף', perfect: 'מי שמשלים שני נדבכים, מנצח' }, locked: false });
    return rows;
  },
  card(ctx = {}) { return drawCard(ctx); },
  async run(ctx = {}) {
    const { root, level, sfx = () => {}, haptic = () => {}, runId = null } = ctx;
    const A = arbaOf(ctx);
    const base = { grade: null, done: true, quit: true, level, runId, score: 0, stats: {}, state: A };
    const safe = (f) => (...a) => { try { f(...a); } catch (e) { /* a hook never breaks the game */ } };
    try {
      if (!root) return base;
      const lv = level && typeof level === 'object' && level.id != null ? level.id : level;
      if (lv === 'duel' || lv === 'free') {
        const r = await playArba({ root, mode: lv, title: lv === 'duel' ? 'שניים על טלפון אחד' : 'חידות חופשיות', sfx: safe(sfx), haptic: safe(haptic), seen: seenOf(ctx), puzzles: A.puzzles });
        try { root.replaceChildren(); } catch (e) { /* */ }
        if (r.stats.duel) A.duel = r.stats.duel;
        A.puzzles = { ...A.puzzles, ...(r.stats.puzzles || {}) };
        return { ...base, stats: { mode: lv, seen: r.shown, arba: A, tries: r.stats.tries, hints: r.stats.hints }, state: A };
      }
      const n = Number(lv);
      const S = stationOf(n);
      if (!S) return base;
      const r = await playArba({ root, S, mode: S.kind === 'puzzle' ? 'puzzle' : 'match', title: titleOf(S), sfx: safe(sfx), haptic: safe(haptic), seen: seenOf(ctx), fact: (n - 1) % 5 });
      try { root.replaceChildren(); } catch (e) { /* */ }
      for (const s of r.shown) if (!lastSeen.includes(s)) lastSeen.push(s);
      const won = r.outcome === 'win' && GRADE_OK.has(r.grade);
      if (won) A.st = Math.max(A.st, n + 1);
      const stats = { station: n, kind: S.kind, grade: S.grade || null, boss: !!S.boss, pop: !!S.pop, moves: r.stats.moves, target: r.stats.target, games: r.stats.games, tries: r.stats.tries, hints: r.stats.hints, fact: r.stats.fact || null, seen: r.shown, arba: A };
      if (r.outcome === 'quit') return { ...base, stats, state: A };
      if (!won) return { grade: 'fail', done: true, quit: false, level, runId, score: 0, stats, state: A };
      return { grade: r.grade, done: true, quit: false, level, runId, score: scoreOf(S, r), stats, state: A };
    } catch (e) {
      try { if (root) root.replaceChildren(); } catch (er) { /* nothing */ }
      return { ...base, stats: { error: String((e && e.message) || e) } };
    }
  },
};
export default ARBA;

/** the inner score (higher is better; the hall keeps the max) */
export function scoreOf(S, r) {
  if (S.kind === 'puzzle') return Math.max(1, 100 - 10 * Math.max(0, (r.stats.tries | 0)) - 5 * (r.stats.hints | 0));
  if (S.boss) { const won = (r.stats.games || []).filter((g) => g.won); const last = won.slice(-2); return Math.max(1, 100 - last.reduce((s, g) => s + g.moves, 0)); }
  return Math.max(1, 100 - (r.stats.moves | 0));
}

/* ── the hall card: a little wall where white and gold stones drop in turn, a whole course glows, and the verse at the foot ── */
function drawCard({ el, w, h } = {}) {
  if (!el || typeof document === 'undefined') return { destroy() {} };
  const Wc = w || el.clientWidth || 220, Hc = h || el.clientHeight || 130;
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const cv = document.createElement('canvas'); cv.width = Math.round(Wc * dpr); cv.height = Math.round(Hc * dpr);
  cv.style.cssText = `position:absolute;inset:0;width:${Wc}px;height:${Hc}px;display:block`;
  el.appendChild(cv);
  const g = cv.getContext('2d');
  const quote = Hc >= 96, band = quote ? 22 : 0;
  // a fixed little game (columns), replayed: the white four on the bottom row at the end
  const SEQ = [3, 3, 2, 4, 1, 2, 4, 5, 0];
  let raf = 0, alive = true; const t0 = performance.now();
  function frame() {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const t = performance.now() - t0, step = 700, k = Math.floor(t / step) % (SEQ.length + 4), f = (t % step) / step;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sky = g.createLinearGradient(0, 0, 0, Hc); sky.addColorStop(0, '#2A3E66'); sky.addColorStop(1, '#C98B4E');
    g.fillStyle = sky; g.fillRect(0, 0, Wc, Hc);
    const cell = Math.floor(Math.min((Hc - band - 8) / 6.4, (Wc - 16) / 7)), top = Math.round(cell * 0.4), bw = cell * 7;
    const bx = Math.round((Wc - bw) / 2), by = 4;
    drawWall(g, bx, by, bw, top + cell * 6, cell, top);
    const H = [0, 0, 0, 0, 0, 0, 0], cells = [];
    for (let i = 0; i < Math.min(k, SEQ.length); i++) { const c = SEQ[i]; cells.push({ r: 5 - H[c], c, p: i % 2 === 0 ? 0 : 1, i }); H[c]++; }
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) drawSocket(g, bx + c * cell, by + top + r * cell, cell);
    const done = k >= SEQ.length;
    for (const s of cells) {
      let y = by + top + s.r * cell;
      if (s.i === k - 1 && !done) { const q = Math.min(1, f * 2.2); y = by + (y - by) * q * q; }
      const glow = done && s.p === 0 && s.r === 5 && s.c >= 0 && s.c <= 3;
      drawStone(g, bx + s.c * cell + 3, y + 3, cell - 6, cell - 6, s.p, { glow });
    }
    if (done) { g.strokeStyle = 'rgba(255,214,90,.95)'; g.lineWidth = Math.max(3, cell * 0.12); g.lineCap = 'round'; const yy = by + top + 5 * cell + cell / 2; g.beginPath(); g.moveTo(bx + cell / 2, yy); g.lineTo(bx + 3.5 * cell, yy); g.stroke(); }
    if (quote) {
      g.fillStyle = 'rgba(20,12,4,0.88)'; rrect(g, 0, Hc - band, Wc, band, 0); g.fill();
      const qt = '״אֶבֶן מָאֲסוּ הַבּוֹנִים הָיְתָה לְרֹאשׁ פִּנָּה״ (תהלים קיח, כב)';
      g.font = `700 12px ${SERIF}`; const fs = Math.max(8, Math.min(12, (12 * (Wc - 10)) / Math.max(1, g.measureText(qt).width)));
      g.font = `700 ${fs}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = '#FFF1D0';
      g.fillText(qt, Wc / 2, Hc - band / 2 + 1);
    }
    void FONT;
  }
  raf = requestAnimationFrame(frame);
  return { destroy() { alive = false; cancelAnimationFrame(raf); try { el.removeChild(cv); } catch (e) { /* gone */ } } };
}
