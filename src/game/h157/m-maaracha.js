/* ── build 157 ── h157/m-maaracha.js — station 7 "המערכה הגדולה" (docs/specs/shlav-b-he.md §3.7; detail round 2 §ה). The rules. Pure.
 * Tamid 2:3 ✓: "כל העצים כשרין למערכה, חוץ משל זית ושל גפן. אבל באלו היו רגילין: במרביות של תאנה, ושל אגוז, ושל עץ שמן".
 * Tamid 2:4 ✓: "סדר מערכה גדולה במזרח, וחזיתה למזרח, וראשי הגזרין הפנימיים היו נוגעין בתפוח, ורווח היה בין הגזרין".
 * Copies Chillin' by the Fire (Oink Games): logs arranged so that air really flows.
 *  · THE BED: two layers. Layer 0 = logs lying east–west (their inner heads touch the תפוח), side by side across the bed (x = 0..BED,
 *    in log thicknesses). Layer 1 = BRIDGES across them (north–south), each must rest on ≥ 2 logs of layer 0, else it rolls off.
 *  · AIR (deterministic): every gap between neighbours of one layer, in log thicknesses: < CHOKE = "צפוף" (air stops and swirls),
 *    CHOKE..WIDE = "נכון" (steady stream), > WIDE = "רחב" (air passes, the flame will not jump). After every placement the act shows a
 *    second of dust through the pyre and the base ember (from the deshen) glows or smokes: M.air() is what it draws.
 *  · KOSHER: fig / walnut / oil-tree settle with a dry click and a spark; olive / vine WOBBLE and never settle (level A has none;
 *    from level B the pile is mixed). Placing one = it wobbles back to the pile, one "פסול" mark (no damage, fewer points).
 *  · FACING (from level B): the left thumb turns the held log; it settles only within FACE of its layer's axis (east–west for layer 0,
 *    north–south for bridges). Outside = it slides off and comes back (no points lost, the camera shows why).
 *  · LEVEL A: a gold template of two layers, fading from visit to visit (alpha 1, .66, .33, 0). LEVEL B: mixed pile, no template.
 *    LEVEL C: a WEST WIND from "לוח היום": the windward gap of each layer (the west edge of layer 0, the south…west end) must be CLOSED
 *    (< CHOKE) — a windbreak — or the wind blows the flame flat there.
 *  · SCORE: 40 a log whose gaps are all right (20 one wrong gap, 10 placed), re-placing a log scores it again (best counts). Level C:
 *    +40 for a closed windward side. No timer.
 *  · OUT (to the card): air = share of right gaps (0..1); spots = the bridges' gaps with their heat (1 right, .5 wide, .2 choked) —
 *    where the card's parts take fire at once. */
export const MAR = { BED: 8, LEN: 6, CHOKE: 0.35, WIDE: 0.9, FACE: 0.35, N0: 5, N1: 3 };
export const WOODS = Object.freeze({
  teena: { name: 'תאנה', kosher: true, look: 'חלקה ואפורה' },
  egoz: { name: 'אגוז', kosher: true, look: 'קליפה מחורצת' },
  shemen: { name: 'עץ שמן', kosher: true, look: 'שרף' },
  zayit: { name: 'זית', kosher: false, look: 'מעוות וכסוף' },
  gefen: { name: 'גפן', kosher: false, look: 'דק ומתפתל' },
});
/** level A's gold template: layer 0 centres and layer 1 centres (gap 0.6 thickness = right) */
export const TEMPLATE = Object.freeze([[0.5, 2.1, 3.7, 5.3, 6.9], [2.1, 3.7, 5.3]]);
/** the pile by level and visit (fixed, no luck) */
export function pileFor(lv, n = 0, o = {}) {
  const k = ['teena', 'egoz', 'shemen'];
  const base = Array.from({ length: MAR.N0 + MAR.N1 + 1 }, (_, i) => k[(i + n) % 3]);
  if (lv === 1 || (o && o.good)) return base.map((w, i) => ({ id: 'g' + i, w }));   // ── b158 ── (o.good: the wood checked in לשכת העצים the day before: no olive or vine in the heap) ── /b158 ──
  const bad = n % 2 ? ['gefen', 'zayit', 'zayit'] : ['zayit', 'gefen', 'gefen'];
  const out = base.slice(); bad.forEach((w, j) => out.splice(2 + j * 3, 0, w));
  return out.map((w, i) => ({ id: 'g' + i, w }));
}
export const gapKind = (g) => (g < MAR.CHOKE ? 'choke' : g <= MAR.WIDE ? 'flow' : 'wide');
const HEAT = { flow: 1, wide: 0.5, choke: 0.2 };

export function makeMaaracha(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const M = {
    lv, n, events: [], pts: 0, done: false, pasul: 0, slid: 0, wind: lv === 3 ? 'west' : null,
    pile: pileFor(lv, n, { good: o.goodWood }), layers: [[], []], best: {}, held: null, rot: 0,
    template: lv === 1 ? TEMPLATE : null, templateAlpha: lv === 1 ? Math.max(0, 1 - 0.34 * n) : 0,
    max: o.scoreless ? 0 : 40 * (MAR.N0 + MAR.N1) + (lv === 3 ? 40 : 0), windDone: false,
  };
  const emit = (e) => { M.events.push(e); return e; };
  const scoreLog = (id, nPts) => {
    if (o.scoreless) return;
    const was = M.best[id] || 0;
    if (nPts > was) { M.pts += nPts - was; M.best[id] = nPts; }
    emit({ k: 'score', grade: nPts >= 40 ? 'gold' : nPts >= 20 ? 'good' : 'ok', n: nPts, why: 'log' });
  };
  const sorted = (L) => M.layers[L].slice().sort((a, b) => a.x - b.x);
  /** gaps of one layer (edge-to-edge, in thicknesses), west → east */
  M.gaps = (L) => { const s = sorted(L), g = []; for (let i = 1; i < s.length; i++) g.push({ a: s[i - 1].id, b: s[i].id, x: (s[i - 1].x + s[i].x) / 2, g: s[i].x - s[i - 1].x - 1, kind: gapKind(s[i].x - s[i - 1].x - 1) }); return g; };
  M.air = () => {
    const all = [...M.gaps(0), ...M.gaps(1)];
    const ww = M.windward(), isWW = (q) => ww && q.a === ww.a && q.b === ww.b;
    const flow = all.filter((q) => q.kind === 'flow' || (isWW(q) && q.kind === 'choke')).length;
    const choke = all.some((q) => q.kind === 'choke' && !isWW(q));
    return { gaps: all, share: all.length ? flow / all.length : 0, ember: choke ? 'smoke' : flow ? 'glow' : 'dim' };
  };
  /** level C: the windward gap = the westmost gap of layer 0 */
  M.windward = () => (M.wind ? M.gaps(0)[0] || null : null);
  M.take = (id) => { const p = M.pile.find((q) => q.id === id); if (!p || M.done) return null; M.held = p; M.rot = lv === 1 ? 0 : 0.6; emit({ k: 'take', id, w: p.w }); return p; };
  M.turn = (da) => { if (M.held) M.rot = Math.max(-1.6, Math.min(1.6, M.rot + da)); return M.rot; };
  M.need = () => [MAR.N0 - M.layers[0].length, MAR.N1 - M.layers[1].length];
  /** drop the held log at x on layer L (or move a placed one: o.move = its id) */
  M.place = (L, x) => {
    const p = M.held; if (!p || M.done) return null;
    const W = WOODS[p.w];
    if (!W.kosher) { M.pasul++; M.held = null; return emit({ k: 'wobble', id: p.id, w: p.w, why: W.name }); }
    if (lv > 1 && Math.abs(M.rot) > MAR.FACE) { M.slid++; M.held = null; return emit({ k: 'slide', id: p.id, why: 'face' }); }
    if (L === 1 && M.layers[0].length < 2) { M.held = null; return emit({ k: 'roll', id: p.id, why: 'support' }); }
    if (M.layers[L].length >= (L ? MAR.N1 : MAR.N0)) { M.held = null; return emit({ k: 'full', L }); }
    x = Math.max(0.5, Math.min(MAR.BED - 0.5, x));
    if (M.layers[L].some((q) => Math.abs(q.x - x) < 1)) { M.held = null; return emit({ k: 'roll', id: p.id, why: 'overlap' }); }
    M.layers[L].push({ id: p.id, w: p.w, x });
    M.pile = M.pile.filter((q) => q !== p); M.held = null;
    emit({ k: 'settle', id: p.id, L, x, w: p.w });
    // score this log and re-score its neighbours (their gaps changed)
    rescore(L);
    if (M.wind && !M.windDone && M.layers[0].length >= 2) { const w = M.windward(); if (w && w.kind === 'choke') { M.windDone = true; if (!o.scoreless) { M.pts += 40; emit({ k: 'score', grade: 'gold', n: 40, why: 'wind' }); } } }
    if (M.need()[0] <= 0 && M.need()[1] <= 0) { M.done = true; emit({ k: 'built' }); }
    return emit({ k: 'air', air: M.air() });
  };
  /** lift a placed log back into the hand (fix a gap) */
  M.lift = (id) => {
    for (const L of [0, 1]) { const i = M.layers[L].findIndex((q) => q.id === id); if (i >= 0) { if (L === 0 && M.layers[1].length && M.layers[0].length <= 2) return null; const q = M.layers[L].splice(i, 1)[0]; const p = { id: q.id, w: q.w }; M.pile.push(p); M.done = false; rescore(L); return M.take(id); } }
    return null;
  };
  function rescore(L) {
    const gs = M.gaps(L), ww = M.windward();
    for (const q of M.layers[L]) {
      const mine = gs.filter((g) => g.a === q.id || g.b === q.id);
      const bad = mine.filter((g) => g.kind !== 'flow' && !(ww && g.a === ww.a && g.b === ww.b && g.kind === 'choke')).length;
      const nPts = !mine.length ? 10 : bad === 0 ? 40 : bad === 1 ? 20 : 10;
      if ((M.best[q.id] || 0) < nPts) scoreLog(q.id, nPts);
    }
  }
  /** the fire's path for the act and the finale: each log's ignite delay; choked gaps smoke */
  M.light = () => {
    const s0 = sorted(0), gs = M.gaps(0), t = {}; let at = 0;
    const mid = Math.floor(s0.length / 2);
    if (!s0.length) return { order: [], smoke: [] };
    t[s0[mid].id] = 0;
    const walk = (from, dir) => { let k = from, d = 0; while (k + dir >= 0 && k + dir < s0.length) { const g = gs[dir > 0 ? k : k - 1]; d += g.kind === 'flow' ? 0.35 : g.kind === 'choke' ? 1.4 : 2.2; t[s0[k + dir].id] = d; k += dir; } };
    walk(mid, 1); walk(mid, -1);
    for (const b of M.layers[1]) t[b.id] = 0.5 + (M.air().share < 0.5 ? 1.5 : 0.2);
    at = Math.max(0, ...Object.values(t));
    return { order: Object.entries(t).sort((a, b) => a[1] - b[1]).map(([id, d]) => ({ id, d })), smoke: [...gs, ...M.gaps(1)].filter((g) => g.kind === 'choke').map((g) => g.x), at };
  };
  M.spots = () => { const g1 = M.gaps(1); return (g1.length ? g1 : M.gaps(0)).map((g) => ({ x: g.x, heat: HEAT[g.kind] })); };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1;
    const stars = share >= 0.8 && M.pasul <= (lv === 1 ? 0 : 1) ? 3 : share >= 0.5 ? 2 : 1;
    const air = M.air();
    return { stars, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max && !M.pasul && !M.slid, dmg: { light: 0, medium: 0 }, out: { air: air.share, spots: M.spots(), logs: [...M.layers[0], ...M.layers[1]].length, pyre: M.layers.map((L) => L.map((q) => ({ x: q.x, w: q.w }))) } };
  };
  // the save point: after every settled log
  M.snapshot = () => ({ layers: M.layers.map((L) => L.map((q) => ({ ...q }))), pile: M.pile.map((q) => ({ ...q })), pts: M.pts, best: { ...M.best }, pasul: M.pasul, slid: M.slid, windDone: M.windDone });
  M.restore = (d) => { if (!d) return; M.layers = d.layers || [[], []]; M.pile = d.pile || M.pile; M.pts = d.pts | 0; M.best = d.best || {}; M.pasul = d.pasul | 0; M.slid = d.slid | 0; M.windDone = !!d.windDone; M.done = M.need()[0] <= 0 && M.need()[1] <= 0; };
  return M;
}
