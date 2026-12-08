/* ── build 160 ── h160/m-machta.js — station 17 "המחתה" (spec §3.17; wave 4 nusach 1 §ד; tools 9.2/9.2). Pure.
 * Tamid 5:5 ✓: "נטל המחתה של כסף ועלה לראש המזבח ופנה את הגחלים אילך ואילך וחתה, ירד ועירן לתוך של זהב. נתפזר ממנו כקב גחלים היה
 * מכבדן לאמה, ובשבת היה כופה עליהן פסכתר". Yoma 4:4 ✓: of silver it held four kav, of gold three.
 *  · TAKE (rule 67 r1: short): two motions push the outer coals aside ("הילך והילך"), then ONE scoop of the inner, glowing ones fills
 *    the silver pan (four kav).
 *  · POUR (the heart): at the kevesh's foot the silver pan tips over the gold one; RIGHT drags up = the tilt (the stream), LEFT moves the
 *    gold pan under the stream (it drifts: a coal's stream runs off the lip as the tilt grows). Four kav over three: ONE kav always
 *    scatters (the source) — the skill is where it scatters: a tidy spill (near the amah's side) or wide over the kevesh.
 *  · SWEEP (Sokoban, push only): the scattered coals on a small grid to the amah; a coal in a groove of the floor stops: a tap frees it.
 *  · LEVEL C = SHABBAT: no sweeping; the psachter (a big vessel) is laid over the scatter in ONE placement: all covered = gold.
 * SCORE: take 40 (inner coals), pour 40 (the stream kept on the pan), sweep 40 (≤ par pushes) / psachter 40. */
import { base, clamp } from './m-common.js';
export const MC = Object.freeze({ SCOOPS: 1, SILVER: 4, GOLD: 3, RATE: 0.9, DRIFT: 0.22, CATCH: [0.32, 0.22, 0.16], GW: 7, GH: 5, AMAH: 6, COVER: 1.45 });
export function makeMachta(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const M = base(o, { phase: 'take', scoops: 0, outer: 0, silver: 0, gold: 0, scatter: [], lost: 0, aim: 0, drift: 0, t: 0, coals: [], grooves: [], pushes: 0, cover: null });
  M.max = o.scoreless ? 0 : 120;
  /** the inner coals (true) or the outer ones (false): the outer ones are pushed aside first */
  M.pushAside = () => { if (M.phase !== 'take') return null; M.outer = Math.min(2, M.outer + 1); M.emit({ k: 'aside', n: M.outer }); return M.outer; };
  M.scoop = () => {
    if (M.phase !== 'take') return null;
    const inner = M.outer >= (lv === 1 ? 1 : 2); M.scoops++; M.silver = MC.SILVER; if (!inner) M.feat = M.feat && false;
    M.emit({ k: 'scoop', inner, n: M.scoops });
    if (!inner) M.dull = (M.dull | 0) + 1;
    if (M.scoops >= MC.SCOOPS) { M.add(M.dull ? (M.dull >= 2 ? 10 : 20) : 40, 'take'); M.phase = 'pour'; M.emit({ k: 'pour' }); }
    return inner ? 'inner' : 'outer';
  };
  /** the gold pan's place under the stream (−1..1; 0 = under the lip) */
  M.setAim = (a) => { M.aim = clamp(a, -1, 1); return M.aim; };
  /** the pour: tilt 0..1 for dt; the stream drifts as the tilt grows; returns where the coals went */
  M.pour = (tilt, dt) => {
    if (M.phase !== 'pour' || tilt <= 0.05 || M.silver <= 0) return null;
    M.t += dt; M.drift = clamp(tilt * MC.DRIFT * Math.sin(M.t * 1.3 + n) * 3, -0.8, 0.8);
    const q = Math.min(M.silver, MC.RATE * tilt * dt); M.silver -= q;
    const off = Math.abs(M.drift - M.aim), on = off <= MC.CATCH[lv - 1] && M.gold < MC.GOLD;
    if (on) M.gold = Math.min(MC.GOLD, M.gold + q); else { M.lost += off > MC.CATCH[lv - 1] ? q : 0; M.scatter.push({ q, side: M.drift - M.aim }); }
    if (M.silver <= 0.001) M.endPour();
    return on ? 'gold' : 'spill';
  };
  M.endPour = () => {
    // the kav that must scatter (four into three) + what fell off the lip; their side = where they lie on the grid
    const wide = M.lost; M.add(wide <= 0.15 ? 40 : wide <= 0.5 ? 20 : 10, 'pour');
    const k = clamp(Math.round(2 + wide * 4), 2, lv === 1 ? 3 : 5);
    M.coals = Array.from({ length: k }, (_, i) => ({ x: (i * 2 + n) % (MC.GW - 1), y: (i * 3 + 1 + n) % MC.GH, in: false }));
    M.grooves = lv >= 2 ? M.coals.filter((_, i) => i % 2 === 1).map((c) => ({ x: c.x, y: c.y, stuck: true })) : [];
    M.par = M.coals.reduce((a, c) => a + (MC.AMAH - c.x), 0) + M.grooves.length;
    M.phase = lv === 3 ? 'psachter' : 'sweep'; M.emit({ k: M.phase, coals: k });
  };
  const stuckAt = (c) => M.grooves.find((g) => g.x === c.x && g.y === c.y && g.stuck);
  /** a tap on a coal in a groove frees it */
  M.tap = (i) => { const c = M.coals[i]; if (M.phase !== 'sweep' || !c) return null; const g = stuckAt(c); if (!g) return null; g.stuck = false; M.pushes++; M.emit({ k: 'free', i }); return 'free'; };
  /** a push of coal i one cell in direction (dx, dy); the amah is the column x = AMAH */
  M.push = (i, dx, dy) => {
    const c = M.coals[i]; if (M.phase !== 'sweep' || !c || c.in) return null;
    if (stuckAt(c)) { M.emit({ k: 'stuck', i }); return 'stuck'; }
    const x = c.x + Math.sign(dx), y = c.y + Math.sign(dy);
    if (y < 0 || y >= MC.GH || x < 0) return 'wall';
    if (M.coals.some((q, j) => j !== i && !q.in && q.x === x && q.y === y)) return 'blocked';
    M.pushes++; c.x = x; c.y = y; M.emit({ k: 'roll', i });
    if (x >= MC.AMAH) { c.in = true; M.emit({ k: 'hiss', i }); }
    if (M.coals.every((q) => q.in)) { M.add(M.pushes <= M.par ? 40 : M.pushes <= M.par + 4 ? 20 : 10, 'sweep'); return M.finish(); }
    return c.in ? 'in' : 'ok';
  };
  /** level C (Shabbat): the psachter laid once at (x, y) on the grid; covers every coal within COVER cells */
  M.psachter = (x, y) => {
    if (M.phase !== 'psachter') return null;
    M.cover = { x, y }; const out = M.coals.filter((c) => Math.hypot(c.x - x, c.y - y) > MC.COVER).length;
    M.emit({ k: 'cover', out }); M.add(out === 0 ? 40 : out === 1 ? 20 : 10, 'psachter');
    return M.finish();
  };
  M.centre = () => { const c = M.coals; return c.length ? { x: c.reduce((a, q) => a + q.x, 0) / c.length, y: c.reduce((a, q) => a + q.y, 0) / c.length } : { x: 2, y: 2 }; };
  return M;
}
