/* ── build 160 ── h160/m-lishkot4.js — the three chambers of rank 4 (spec §5; wave 4 nusach 1 §ח–י + nusach 2 fix: Ben Achiya = ONLY
 * wine, good or harmful; tools לחם הפנים 9.1/9.1, בן אחיה 9.1/9.0, הנעילה 9.2/9.3). Pure. Each chamber's work is at its door [מח].
 * ── לחם הפנים (בית גרמו): Menachot 11:1 ✓ ("שלשה טפוסין היו שם... אחד כשהוא בצק, ואחד כשהוא נאפה, ואחד כשהוא רודה... ונותנו בטפוס
 *    שלא יתקלקל"); Menachot 11:4 ✓ (its horns seven fingers); Shekalim 5:1 ✓ (בית גרמו over the shewbread). The bread is baked TWO
 *    AT A TIME. MOLD: both walls raised equal (C: the horns too); OVEN: the colour seen through its mouth, out by a swipe when both are
 *    gold (waiting never burns; rule 67 r1); B–C one side is hotter — drag a loaf to the other's place, any time;
 *    RADA: both thumbs slide the loaf out together; their speeds apart by more than 0.35 = it cracks. Pairs 1 / 2 / 3 by level.
 * ── בן אחיה ("היין הנכון"): Shekalim 5:1 ✓ ("בן אחיה על חולי מעיים"); Yerushalmi Shekalim 5:1 ✓: he knew which wine is good for the
 *    bowels and which harms. ONLY that: each jug — pour a little to the measure, SWIRL the cup (the sediment's sign shows) [מח], sort:
 *    good / harmful. The shelf STAYS from visit to visit (the jugs already sorted wait there). Then the kohanim get their cup from the
 *    good jugs, poured to the line. No diagnosis, no other cure.
 * ── הנעילה: Middot 1:4 ✓ (seven gates of the court), 1:9 ✓ (the keys under a marble tablet in בית המוקד, the chain); Tamid 1:1 ✓.
 *    Lift the tablet; per gate: CLOSE the leaves, the BAR across, the KEY by its silhouette (of three). A: 3 gates; B–C: 7; C: the round
 *    must end at בית המוקד (its gate last). Then the keys hang on the chain. */
import { base, clamp } from './m-common.js';
export const LP = Object.freeze({ TOL: 0.08, DIFF: 0.35, GOLD: [0.85, 1.35], RAW: 0.6, MAX: 1.6, HOT: [1.5, 0.7] });
export function makeLechem(o = {}) {
  const lv = o.lv | 0 || 1;
  const M = base(o, { phase: 'mold', pairs: lv, pi: 0, wall: [0, 0], horns: [0, 0], b: [0, 0], at: [0, 1], swaps: 0, cracks: 0 });
  M.max = o.scoreless ? 0 : lv * 40 * 3;
  /** MOLD: the thumb (0 left, 1 right) raises its wall to h (0..1) */
  M.raise = (side, h) => { if (M.phase !== 'mold') return null; M.wall[side] = clamp(h, 0, 1); return M.wall[side]; };
  M.hornUp = (side, h) => { if (M.phase !== 'mold' || lv < 3) return null; M.horns[side] = clamp(h, 0, 1); return M.horns[side]; };
  M.setMold = () => {
    if (M.phase !== 'mold') return null;
    const d = Math.abs(M.wall[0] - M.wall[1]), tall = Math.min(M.wall[0], M.wall[1]) >= 0.6, hd = lv === 3 ? Math.abs(M.horns[0] - M.horns[1]) + (Math.min(...M.horns) < 0.5 ? 1 : 0) : 0;
    if (!tall) { M.emit({ k: 'low' }); return 'low'; }
    M.add(d <= LP.TOL && hd <= LP.TOL ? 40 : d <= 2 * LP.TOL ? 20 : 10, 'mold'); M.emit({ k: 'mold', d });
    M.phase = 'oven'; M.b = [0, 0]; M.at = [0, 1]; return 'ok';
  };
  /** OVEN: two at a time; B–C one side of the oven is hotter (spot 0): the loaf there colours faster. Waiting never burns: the colour
   *  stops at a deep gold (MAX). */
  M.time = (dt) => { if (M.phase !== 'oven') return; for (let i = 0; i < 2; i++) { const r = lv === 1 ? 1 : LP.HOT[M.at[i]]; M.b[i] = Math.min(LP.MAX, M.b[i] + r * dt / 4); } };
  /** B–C: drag one loaf to the other's place (any time, no window) */
  M.swap = () => { if (M.phase !== 'oven' || lv === 1) return null; M.at = [M.at[1], M.at[0]]; M.swaps++; M.emit({ k: 'swap' }); return 'ok'; };
  M.gold = (i) => M.b[i] >= LP.GOLD[0] && M.b[i] <= LP.GOLD[1];
  /** take both out (a swipe); not before they have colour */
  M.takeOut = () => {
    if (M.phase !== 'oven') return null;
    if (Math.min(...M.b) < LP.RAW) { M.emit({ k: 'raw' }); return 'raw'; }
    const g = [0, 1].filter((i) => M.gold(i)).length; M.add(g === 2 ? 40 : g === 1 ? 20 : 10, 'oven'); M.emit({ k: 'baked', ok: g === 2 });
    M.phase = 'rada'; return 'ok';
  };
  /** RADA: the two thumbs' speeds as they slide the loaf out */
  M.rada = (vl, vr) => {
    if (M.phase !== 'rada') return null;
    const d = Math.abs(vl - vr) / Math.max(0.2, Math.max(vl, vr));
    if (d > LP.DIFF) { M.cracks++; M.add(10, 'rada'); M.emit({ k: 'crack' }); } else { M.add(d <= LP.DIFF / 2 ? 40 : 20, 'rada'); M.emit({ k: 'whole' }); }
    M.pi++;
    if (M.pi >= M.pairs) { M.emit({ k: 'table' }); return M.finish(); }
    M.phase = 'mold'; M.wall = [0, 0]; M.horns = [0, 0]; return 'next';
  };
  M.out = () => ({ layout: { pairs: M.pairs, cracks: M.cracks } });
  return M;
}
export const BA = Object.freeze({ SWIRL: 1, LINE: 0.7, TOL: 0.1 });
/** the jugs of this visit: good or harmful, deterministic by their number */
export const jugGood = (id) => (id * 7 + 3) % 5 >= 2;
export function makeBenachiya(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, shelf = { ...(o.shelf || {}) };
  const count = [2, 4, 6][lv - 1];   // (nusach 2 as approved; rule 67 r1)
  const jugs = Array.from({ length: count }, (_, i) => ({ id: n * 3 + i + 1, good: jugGood(n * 3 + i + 1), known: shelf[n * 3 + i + 1] != null }));
  const M = base(o, { phase: 'sort', jugs, ji: 0, sample: 0, swirl: 0, wrong: 0, shelf, cups: 0, cupErr: 0, served: 0, need: [1, 3, 3][lv - 1] });
  M.max = o.scoreless ? 0 : 80;
  M.jug = () => M.jugs[M.ji];
  const skip = () => { while (M.ji < M.jugs.length && M.jugs[M.ji].known) M.ji++; if (M.ji >= M.jugs.length) { M.add(M.wrong === 0 ? 40 : M.wrong === 1 ? 20 : 10, 'sort'); M.phase = 'serve'; M.emit({ k: 'serve' }); } };
  M.pourSample = (dt) => { if (M.phase !== 'sort') return null; M.sample = Math.min(1, M.sample + dt * 1.2); return M.sample; };
  /** the swirl (the cup's circles): the sign shows when it is enough [מח] */
  M.swirlBy = (d) => { if (M.phase !== 'sort' || M.sample < 0.3) return null; M.swirl = Math.min(BA.SWIRL, M.swirl + d); if (M.swirl >= BA.SWIRL && !M.shown) { M.shown = true; M.emit({ k: 'sign', good: M.jug().good }); } return M.swirl; };
  M.sign = () => (M.swirl >= BA.SWIRL ? (M.jug().good ? 'clear' : 'cloud') : null);
  M.sort = (good) => {
    if (M.phase !== 'sort') return null;
    const J = M.jug(), ok = J.good === !!good; if (!ok) { M.wrong++; M.emit({ k: 'sorted', ok, good: J.good }); return 'wrong'; }   // (bodkim 14: the same cup stays in the hand, look and choose again)
    M.shelf[J.id] = J.good ? 1 : 0; J.known = true; M.emit({ k: 'sorted', ok, good: J.good });
    M.ji++; M.sample = 0; M.swirl = 0; M.shown = false; skip();
    return 'ok';
  };
  /** SERVE: a cup poured from jug j to level q */
  M.serve = (j, q) => {
    if (M.phase !== 'serve') return null;
    const J = M.jugs[j]; if (!J) return null;
    if (!J.good) { M.cupErr++; M.emit({ k: 'bad' }); return 'bad'; }
    if (Math.abs(q - BA.LINE) > BA.TOL) M.cupErr++;
    M.served++; M.emit({ k: 'cup', ok: Math.abs(q - BA.LINE) <= BA.TOL });
    if (M.served >= M.need) { M.add(M.cupErr === 0 ? 40 : M.cupErr <= 1 ? 20 : 10, 'serve'); return M.finish(); }
    return 'ok';
  };
  skip();
  M.out = () => ({ shelf: M.shelf });
  return M;
}
import { SIMANIM } from '../olam/simanim.js';   // ── tzevet-4 ──
export const NL = Object.freeze({ KEYS: SIMANIM ? ['🔥', '🐑', '✨', '⛩', '💧', '🐂', '🪵'] : ['☗', '⚿', '⌘', '◆', '⚲', '⛫', '♜']   /* ── tzevet-5 ── (R18: the fourth sign, over the Nikanor gate, was a cross) */ });
export const GATE_NAMES = Object.freeze({ moked: 'שער בית המוקד', korban: 'שער הקרבן', nitzotz: 'שער הניצוץ', nikanor: 'שער ניקנור', mayim: 'שער המים', bechorot: 'שער הבכורות', delek: 'שער הדלק' });
export function makeNeilah(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const all = ['moked', 'korban', 'nitzotz', 'nikanor', 'mayim', 'bechorot', 'delek'];
  const gates = lv === 1 ? ['nikanor', 'mayim', 'delek'] : all.slice();
  const M = base(o, { phase: 'tablet', gates, locked: [], cur: null, step: 'close', keyErr: 0, orderErr: 0, hung: false });
  M.max = o.scoreless ? 0 : 40 + 40 + (lv === 3 ? 40 : 0);
  M.keyOf = (g) => NL.KEYS[all.indexOf(g)];
  /** the teeth of a key (three heights 1..3): its silhouette, the same as the keyhole's of its gate */
  M.teeth = (sym) => { const k = NL.KEYS.indexOf(sym); return [1 + (k % 3), 1 + ((k * 2 + 1) % 3), 1 + ((k + 2 * Math.floor(k / 3)) % 3)]; };
  M.choices = (g) => { const k = all.indexOf(g); return [k, (k + 2 + n) % 7, (k + 4) % 7].map((i) => NL.KEYS[i]).sort(); };
  M.lift = () => { if (M.phase !== 'tablet') return null; M.phase = 'gates'; M.emit({ k: 'tablet' }); return 'ok'; };
  M.pick = (g) => { if (M.phase !== 'gates' || !M.gates.includes(g) || M.locked.includes(g)) return null; M.cur = g; M.step = 'close'; M.emit({ k: 'at', g }); return 'ok'; };
  M.close = () => { if (M.phase !== 'gates' || !M.cur || M.step !== 'close') return null; M.step = 'bar'; M.emit({ k: 'boom', g: M.cur }); return 'ok'; };
  M.bar = () => { if (M.phase !== 'gates' || !M.cur || M.step !== 'bar') return null; M.step = 'key'; M.emit({ k: 'bar', g: M.cur }); return 'ok'; };
  M.key = (sym) => {
    if (M.phase !== 'gates' || !M.cur || M.step !== 'key') return null;
    if (sym !== M.keyOf(M.cur)) { M.keyErr++; M.emit({ k: 'jam', g: M.cur }); return 'wrong'; }
    if (lv === 3 && M.cur === 'moked' && M.locked.length < M.gates.length - 1) M.orderErr++;
    M.locked.push(M.cur); M.emit({ k: 'locked', g: M.cur, n: M.locked.length }); M.cur = null;
    if (M.locked.length >= M.gates.length) { M.add(M.keyErr === 0 ? 40 : M.keyErr <= 2 ? 20 : 10, 'keys'); if (lv === 3) M.add(M.orderErr ? 10 : 40, 'order'); M.phase = 'chain'; M.emit({ k: 'chain' }); }
    return 'ok';
  };
  M.hang = () => { if (M.phase !== 'chain') return null; M.hung = true; M.add(40, 'chain'); M.emit({ k: 'hung' }); return M.finish(); };
  return M;
}
