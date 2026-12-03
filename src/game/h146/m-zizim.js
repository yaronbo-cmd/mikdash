/* ── build 146 ── h146/m-zizim.js — minigame 2 "מסירים את זיזי ההרמה" (docs/specs/shlav-02-he.md v5 §3.2), the rules. Pure.
 * Two bosses on every stone the crane laid, on opposite faces (Ritmeyer, BAR 1989: bosses ~30 cm left for the ropes, dressed off once
 * the courses were laid): the court's face and the back. A boss is HIGH, REGULAR or LOW (a game's illustration), read by eye before the
 * first blow; its depth stages: high = coarse, coarse, mid, fine · regular = coarse, mid, fine · low = mid, fine.
 * THE ORDER IS FIXED: the lower stone's bosses high, the middle's regular, the upper's low; on the court's face from the bottom up (high,
 * regular, low), on the back from the top down (low, regular, high) — the visit begins heavy, refines, and after the turn grows heavy again.
 *  · LEFT: drag up / down = the chisel's angle to the stone's face, 15° … 70° over 160 dp; FLAT under 45°, STEEP from 45°. The tool changes
 *    by itself (steep = the pointed chisel, flat = the flat one: Art of Making in Antiquity; the change is a game's simplification).
 *  · RIGHT: a tap = a GENTLE blow; hold 0.35 s and release = a DEEP blow (the hammer rises while held; no timing — hold as long as you like).
 *  · WHAT A BLOW DOES (the spec's table): coarse — deep steep takes the stage, gentle steep half, flat slips and scratches the margin
 *    (light); mid — deep steep the stage, anything else half; fine at level A (forgiving) — any blow takes the stage; fine at B and C
 *    (strict) — gentle flat half, gentle steep a scratch (light) and half, deep a gouge under the plane (medium, a lasting scar).
 *    The fewest blows: regular 3 at A, 4 at B and C; high one more; low one less.
 *  · LEVEL C, the west corners: two corner stones, four bosses on two faces; the blows go from the edge inward — a deep blow on a boss's
 *    first stage (by the edge) breaks the corner (medium): there only gentle blows.
 *  A boss: 40 = off with no harm in the fewest blows; 20 = off with no harm; 10 = off with a scratch (or any harm). A boss off at 20 or 10
 *  leaves a small hump that only the overseer's straight-edge finds (§3.4). */
export const ZIZ = {
  ang: [15, 70], steep: 45, dp: 160, hold: 0.35,
  stages: { high: ['c', 'c', 'm', 'f'], reg: ['c', 'm', 'f'], low: ['m', 'f'] },
};
export const minBlows = (type, lv) => ZIZ.stages[type].length + (lv >= 2 ? 1 : 0);
/** the bosses of a visit: kind 'stretch' (6: in high, reg, low · out low, reg, high), 'giant' (4, all high), 'corner' (4 on two faces, from
 *  the edge), 'lintel' (2: in, out — level A's rules, no score of its own), 'closing' (1, inner) */
export function bossesOf(kind) {
  if (kind === 'giant') return [['in', 0, 'high'], ['in', 1, 'high'], ['out', 1, 'high'], ['out', 0, 'high']];
  if (kind === 'corner') return [['A', 0, 'high'], ['A', 1, 'reg'], ['B', 1, 'reg'], ['B', 0, 'high']];
  if (kind === 'lintel') return [['in', 0, 'reg'], ['out', 0, 'reg']];
  if (kind === 'closing') return [['in', 0, 'reg']];
  return [['in', 0, 'high'], ['in', 1, 'reg'], ['in', 2, 'low'], ['out', 2, 'low'], ['out', 1, 'reg'], ['out', 0, 'high']];
}
export function makeZizim(o = {}) {
  const lv = o.lv | 0 || 1, kind = o.kind || 'stretch', strict = lv >= 2 && kind !== 'lintel', corner = kind === 'corner';
  const B = bossesOf(kind).map(([face, stone, type], i) => ({ i, face, stone, type, stages: ZIZ.stages[type].slice(), at: 0, half: 0, blows: 0, harm: null, done: false, pts: 0 }));
  const M = {
    lv, kind, events: [], B, cur: 0, ang: 50, pts: 0, max: o.scoreless ? 0 : B.length * 40, dmg: { light: 0, medium: 0 }, done: false, face: B[0].face, turning: 0,
    get boss() { return B[M.cur] || null; },
  };
  const emit = (e) => { M.events.push(e); return e; };
  M.setAngle = (deg) => { M.ang = Math.max(ZIZ.ang[0], Math.min(ZIZ.ang[1], deg)); return M.ang; };
  M.steep = () => M.ang >= ZIZ.steep;
  M.stage = () => { const b = M.boss; return b ? b.stages[b.at] || null : null; };
  /** the band the spec lights at level A for the current stage (A only: from B only the angle is seen) */
  M.advice = () => { const s = M.stage(); if (!s) return null; if (s === 'f') return lv === 1 ? null : { band: 'flat', depth: 'gentle' }; if (corner && M.boss.at === 0) return { band: 'steep', depth: 'gentle' }; return { band: 'steep', depth: 'deep' }; };
  /** one blow: deep (held and released) or gentle (a tap) */
  M.blow = (deep) => {
    const b = M.boss; if (!b || M.done || M.turning > 0) return null;
    const s = b.stages[b.at], st = M.steep(); b.blows++;
    let take = 0, harm = null;
    if (corner && b.at === 0 && deep) { harm = 'cornerBreak'; take = 2; }
    else if (s === 'c') { if (st) take = deep ? 2 : 1; else harm = 'scratchMargin'; }
    else if (s === 'm') take = st && deep ? 2 : 1;
    else if (!strict) take = 2;
    else if (deep) { harm = 'gouge'; take = 2; }
    else if (st) { harm = 'scratch'; take = 1; }
    else take = 1;
    if (harm) {
      const level = harm === 'gouge' || harm === 'cornerBreak' ? 'medium' : 'light';
      b.harm = b.harm === 'gouge' || b.harm === 'cornerBreak' ? b.harm : harm; M.dmg[level]++;
      emit({ k: 'damage', level, why: harm, i: b.i });
    }
    b.half += take; let stage = false;
    while (b.half >= 2 && b.at < b.stages.length) { b.half -= 2; b.at++; stage = true; }
    emit({ k: 'blow', i: b.i, deep, steep: st, take, stage, at: b.at, of: b.stages.length, harm });
    if (b.at >= b.stages.length) finishBoss(b);
    return b;
  };
  function finishBoss(b) {
    b.done = true; const min = minBlows(b.type, kind === 'lintel' ? 1 : lv) + (corner ? 1 : 0);   // (the corner: its edge stage only in gentle halves)
    b.pts = b.harm ? 10 : b.blows <= min ? 40 : 20;
    b.hump = b.pts >= 40 ? 0 : b.pts >= 20 ? 1 : 2;
    if (!o.scoreless) { M.pts += b.pts; emit({ k: 'score', grade: b.pts >= 40 ? 'gold' : b.pts >= 20 ? 'good' : 'ok', i: b.i }); }
    emit({ k: 'boss', i: b.i, pts: b.pts, hump: b.hump, line: true });
    M.cur++;
    if (M.cur >= B.length) { M.done = true; emit({ k: 'done' }); return; }
    if (B[M.cur].face !== M.face) { M.face = B[M.cur].face; M.turning = 2; emit({ k: 'turn', face: M.face }); }
  }
  M.step = (dt) => { if (M.turning > 0) M.turning = Math.max(0, M.turning - dt); };
  M.result = () => { const share = M.max ? M.pts / M.max : 1, bad = M.dmg.medium; const stars = share >= 0.8 && !bad ? 3 : share >= 0.5 ? 2 : 1; return { stars, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max && !bad && !M.dmg.light, dmg: { ...M.dmg }, humps: B.map((b) => b.hump || 0) }; };
  return M;
}
