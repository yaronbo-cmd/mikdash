/* ── build 158 ── h158/m-evarim.js — station 15 "הולכת האברים לכבש, והמליחה" (spec §3.15; wave 2 nusach 2 §ה + ChatGPT's condition 3,
 * tools 9.0/9.1). Pure.
 * Tamid 4:3 ✓: nine kohanim, each with his part ("הראש והרגל... שתי הידים... העוקץ והרגל... החזה והגרה... שתי הדפנות... הקרבים...");
 * "נתנום מחצי כבש ולמטה, במערבו, ומלחום". Eruvin 10:14 [ב]: salt on the kevesh so they do not slip (Rambam 6:3 ✓: "שלא יחליקו").
 *  · THE PARTS are linen-wrapped shapes (DAM25: no flesh). The child carries his; עוזר ההר brings the others in one clip.
 *  · THE PACE BY WEIGHT (Overcooked, Gemini r1): each load has its beat; the right thumb taps the steps. A tap faster than the load's
 *    beat on a heavy load = the kohen SLIDES half a step and stops (no fall, no time).
 *  · ACTIVE RECOVERY (ChatGPT r1 + condition 3, forgiving, no loop of corrections): the load's centre of weight drifts with its sway at
 *    each step; the left thumb holds it in the middle. If it leaves the circle the kohen STOPS swaying; the child DRAGS the load back to
 *    the middle (left) and the body straightens — one drag, then he walks on. On a STABILITY STONE (three on the kevesh) it settles.
 *  · THE PLACE "from half the kevesh down, on its west": level A one marked place; B three loads, each to its own place in the
 *    Mishnah's order; C (rain on the day's board) first strew salt on the kevesh itself.
 *  · SALTING (Cooking Mama): the thumb shakes the salt over the part's cells; a thin, even layer (each cell in [LO, HI]); too little
 *    does not cover, too much heaps (from level A "too much" counts).
 *  · SCORE per load: the walk 40 (no slide, no stop) / 20 (one) / 10; the place 40 (≤ 0.75 amah) / 20 (≤ 2) / 10; the salt 40 (even) /
 *    20 / 10. Level C: the kevesh's salt 40. */
export const EV = { SEGS: 3, STEPS: 4, LO: 0.7, HI: 1.5, HEAP: 1.9, CELLS: 6, BOX: 1.0, STRAIGHT: 0.3, WOB: 1.25 };   // (rule 67 round 1, ChatGPT: a wider stability ring, WOB 1 → 1.25)
export const LOADS = Object.freeze({
  rosh: { name: 'הראש והרגל', beat: 0.75, sway: 0.18, bias: 0.22 },
  dofen: { name: 'הדפנות', beat: 0.55, sway: 0.34, bias: 0 },
  kravayim: { name: 'הקרבים', beat: 0.42, sway: 0.24, bias: -0.12 },
  yad: { name: 'הידיים', beat: 0.38, sway: 0.16, bias: 0.08 },
});
/** the places on the kevesh's west half, from its middle down (z along the kevesh: 0 = the middle, 1 = the foot), in the Mishnah's order */
export const PLACES = Object.freeze({ rosh: 0.15, yad: 0.32, dofen: 0.5, kravayim: 0.72 });
export function loadsFor(lv, n) { if (lv === 1) return [['rosh', 'yad', 'dofen'][n % 3]]; return n % 2 ? ['rosh', 'dofen', 'kravayim'] : ['rosh', 'yad', 'kravayim']; }
export function makeEvarim(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const list = loadsFor(lv, n);
  const M = {
    lv, n, events: [], pts: 0, done: false, phase: lv === 3 ? 'kevesh' : 'walk', list, li: 0, pos: 0, cog: 0, wobble: false, slides: 0, stops: 0,
    lastTap: -9, t: 0, swayT: 0, salt: Array(EV.CELLS).fill(0), kevesh: Array(8).fill(0), placed: [], max: o.scoreless ? 0 : list.length * 120 + (lv === 3 ? 40 : 0),
  };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { if (o.scoreless) return; M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  M.load = () => LOADS[M.list[M.li]];
  M.loadK = () => M.list[M.li];
  M.onStone = () => { const s = M.pos * EV.SEGS / (EV.SEGS * EV.STEPS); return Math.abs(s - Math.round(s)) < 1e-6; };
  M.total = () => EV.SEGS * EV.STEPS;
  // level C: the kevesh's own salt first (rain on the day's board)
  M.saltKevesh = (i, amt) => { if (M.phase !== 'kevesh') return; if (i < 0 || i >= M.kevesh.length) return; M.kevesh[i] = Math.min(2, M.kevesh[i] + amt); if (M.kevesh.every((v) => v >= EV.LO)) { add(40, 'kevesh'); emit({ k: 'keveshDone' }); M.phase = 'walk'; } };
  M.time = (dt) => {
    M.t += dt;
    if (M.phase !== 'walk' || M.wobble) return;
    if (M.onStone()) return;
    const L = M.load(); M.swayT += dt;
    M.cog += (L.bias * 0.35 + L.sway * Math.sin(M.swayT * 2.2 + M.li)) * dt;
    if (Math.abs(M.cog) > EV.WOB) { M.wobble = true; M.stops++; emit({ k: 'wobble', side: Math.sign(M.cog) }); }
  };
  /** the left thumb's hold on the load: d = how far it pulls (−1..1 per second-ish); while wobbling, a drag back to the middle */
  M.hold = (d, dt) => {
    if (M.phase !== 'walk') return;
    M.cog -= d * dt * 2.2;
    if (M.wobble && Math.abs(M.cog) < EV.STRAIGHT) { M.wobble = false; emit({ k: 'straight' }); }
  };
  /** a step tap */
  M.step = () => {
    if (M.phase !== 'walk' || M.wobble) return null;
    const L = M.load(), since = M.t - M.lastTap; M.lastTap = M.t;
    if (since < L.beat * 0.8 && M.pos > 0 && !M.onStone()) { M.slides++; M.pos = Math.max(0, M.pos - 0.5); emit({ k: 'slide' }); return 'slide'; }
    M.pos = Math.min(M.total(), Math.floor(M.pos) + 1);
    M.cog += L.sway * (M.pos % 2 ? 0.25 : -0.25);
    emit({ k: 'step', pos: M.pos, stone: M.onStone() });
    if (M.onStone()) { M.cog = 0; emit({ k: 'stone', seg: M.pos / EV.STEPS }); }
    if (M.pos >= M.total()) { const bad = M.slides + M.stops; add(bad === 0 ? 40 : bad === 1 ? 20 : 10, 'walk'); M.phase = 'place'; emit({ k: 'arrived' }); }
    return 'step';
  };
  /** the place: u along the kevesh (0 middle … 1 foot), west = true */
  M.place = (u, west = true) => {
    if (M.phase !== 'place') return null;
    const want = PLACES[M.loadK()], d = Math.abs(u - want) * 16 + (west ? 0 : 3);   // (16 amot: half the kevesh)
    add(d <= 0.75 ? 40 : d <= 2 ? 20 : 10, 'place'); M.placed.push({ k: M.loadK(), u, d });
    emit({ k: 'placed', d }); M.phase = 'salt'; M.salt = Array(EV.CELLS).fill(0); return d;
  };
  M.shake = (i, amt) => {
    if (M.phase !== 'salt' || i < 0 || i >= EV.CELLS) return;
    M.salt[i] = Math.min(2.5, M.salt[i] + amt);
    if (M.salt[i] >= EV.HEAP && !M.heaped) { M.heaped = true; emit({ k: 'heap', i }); }
  };
  M.evenNow = () => M.salt.every((v) => v >= EV.LO && v <= EV.HI);
  M.covered = () => M.salt.every((v) => v >= EV.LO);
  /** the child lifts the salt: a part is done when every cell is covered */
  M.saltDone = () => {
    if (M.phase !== 'salt' || !M.covered()) return null;
    const heaps = M.salt.filter((v) => v > EV.HI).length;
    add(heaps === 0 ? 40 : heaps <= 2 ? 20 : 10, 'salt'); emit({ k: 'salted', even: heaps === 0 });
    M.li++; M.heaped = false;
    if (M.li >= M.list.length) { M.done = true; M.phase = 'end'; emit({ k: 'row' }); emit({ k: 'done' }); return 'done'; }
    M.phase = 'walk'; M.pos = 0; M.cog = 0; M.slides = 0; M.stops = 0; M.wobble = false; emit({ k: 'next', li: M.li });
    return 'next';
  };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1;
    const stars = share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max, dmg: { light: 0, medium: 0 }, out: { placed: M.placed.length } };
  };
  M.snapshot = () => (M.li > 0 && M.phase === 'walk' && M.pos === 0 ? { li: M.li, pts: M.pts, placed: M.placed } : null);
  M.restore = (d) => { if (!d) return; M.li = d.li | 0; M.pts = d.pts | 0; M.placed = d.placed || []; M.phase = 'walk'; };
  return M;
}
