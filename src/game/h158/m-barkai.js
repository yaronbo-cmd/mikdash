/* ── build 158 ── h158/m-barkai.js — station 9 "ברקאי והטלה" (spec §3.9; wave 2 nusach 2 §ד, tools 9.2/9.5). Pure.
 * Tamid 3:2 ✓ "אמר להם הממונה: צאו וראו אם הגיע זמן השחיטה. אם הגיע, הרואה אומר ברקאי"; "האיר פני כל המזרח עד שבחברון";
 * Yoma 28b [ב] "פעם אחת עלה מאור הלבנה ודימו שהאיר מזרח"; Tamid 3:4 ✓ "משקין את התמיד בכוס של זהב"; Sukkah 5:5 ✓ three blasts.
 *  · BARKAI (Firewatch + I'm on Observation Duty): on the Heichal's roof. The right thumb pans the gaze along the horizon (yaw, deg:
 *    0 = east, + = south); the left zooms like a looking glass (1..3). The east brightens ONLY while the child looks east (no clock:
 *    the light waits for him). Fixed distractors: the moon in the west (B), a shepherds' fire on a hill (B, C), clouds that hide Hebron
 *    (C, on the day's board: a gap comes again and again, nothing is lost by waiting). The call is right only when the light has reached
 *    Hebron AND it is in view (zoomed on it, not hidden). An early call: the memune sends him to look again (−10).
 *  · THE LAMB (Papers, Please + Animal Inspector): three lambs, exactly one whole. A lens on a lamb shows the detail AND the same detail
 *    on the lamb beside it (the comparison, ChatGPT r2) with "כך נראה שלם". Level A: a plain blemish on two; B: subtle ones, seen only
 *    in the first dawn light (the child who called barkai brings it); C: a blemish seen only from one side (turn the lamb).
 *    A lamb already checked in לשכת הטלאים (the chamber's delivery) stands apart with its tag: one fewer to search.
 *  · THE GOLD CUP: the left thumb holds the cup in the lock ring (48 dp) while the lamb drinks (HOLD s); out of the ring = it waits.
 *  · THE THREE BLASTS: the right taps three times, each on the memune's sign (the sign comes back; an early tap = "wait for the sign").
 *  · SCORE: barkai 40 (−10 each early call), the lamb 40 (a wrong pick: the memune shows the blemish, 10), the cup 40, the blasts 40
 *    (all on the sign) / 20. */
export const BK = { EAST: 0, HEBRON: 28, MOON: 180, FIRE: 62, SEE: 14, RATE: 0.22, HOLD: 1.2, CLOUD: 7, GAP: [0.55, 0.9] };
export const BMUM = Object.freeze({
  ozen: { name: 'נפגמה אזנו מן הסחוס', spot: 'ozen', subtle: false },
  ein: { name: 'תבלול: לבן נכנס לשחור שבעין', spot: 'ein', subtle: true },
  safa: { name: 'שפה סדוקה', spot: 'safa', subtle: false },
  regel: { name: 'פרסה סדוקה', spot: 'regel', subtle: true },
  zanav: { name: 'זנב חסר', spot: 'zanav', subtle: false },
});
export const SPOTS9 = Object.freeze(['ozen', 'ein', 'safa', 'regel', 'zanav']);
/** the lambs by level and visit (fixed): one whole. side: the blemish is on this side only (level C: −1 left / +1 right) */
export function lambsFor9(lv, n) {
  const sets = {
    1: [['ozen', null, 'zanav'], [null, 'safa', 'ozen'], ['zanav', 'ozen', null]],
    2: [['ein', null, 'regel'], [null, 'regel', 'ein'], ['regel', 'ein', null]],
    3: [['ein', 'regel', null], [null, 'ein', 'regel'], ['regel', null, 'ein']],
  }[lv];
  const pick = sets[n % sets.length];
  return pick.map((mum, i) => ({ i, mum, side: lv === 3 && mum ? (i % 2 ? 1 : -1) : 0 }));
}
export function makeBarkai(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  let lambs = lambsFor9(lv, n);
  if (o.checked) { const j = lambs.findIndex((q) => q.mum); if (j >= 0) lambs[j].pre = true; }   // (the chamber's delivery)
  const M = {
    lv, n, events: [], pts: 0, done: false, phase: 'barkai', yaw: 180, zoom: 1, dawn: 0, clock: 0, early: 0, lambs, picked: null, stops: 0,
    looked: {}, hold: 0, cupOut: 0, blasts: 0, earlyTaps: 0, sign: false, signT: 0, max: o.scoreless ? 0 : 160,
  };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { if (o.scoreless) return; M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  const ang = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
  M.view = (yaw, zoom) => { M.yaw = ((yaw % 360) + 360) % 360; if (zoom != null) M.zoom = Math.max(1, Math.min(3, zoom)); return M.yaw; };
  M.cloudy = () => lv === 3;
  /** is Hebron hidden by the clouds now (level C: the gap comes back every CLOUD s of looking) */
  M.hidden = () => { if (lv < 3) return false; const u = (M.clock % BK.CLOUD) / BK.CLOUD; return !(u >= BK.GAP[0] && u <= BK.GAP[1]); };
  M.onHebron = () => ang(M.yaw, BK.HEBRON) < BK.SEE / M.zoom * 1.6 && M.zoom >= 1.6;
  M.tick = (dt) => {
    if (M.phase === 'barkai') {
      const east = ang(M.yaw, BK.EAST) < 70;
      if (east) { M.clock += dt; M.dawn = Math.min(1, M.dawn + dt * BK.RATE * (ang(M.yaw, BK.HEBRON) < 25 ? 1.4 : 1)); }
      if (M.dawn >= 1 && !M.lit) { M.lit = true; emit({ k: 'lit' }); }
      for (const [k, a] of [['moon', BK.MOON], ['fire', BK.FIRE]]) if (ang(M.yaw, a) < 12 && !M.looked[k]) { M.looked[k] = 1; emit({ k: 'distract', what: k }); }
    }
    if (M.phase === 'cup' && M.cupIn) { M.hold += dt; if (M.hold >= BK.HOLD) { add(M.cupOut === 0 ? 40 : 20, 'cup'); emit({ k: 'drank' }); M.phase = 'blast'; M.signT = 0.8; } }
    if (M.phase === 'blast') { M.signT -= dt; if (M.signT <= 0) { M.sign = !M.sign; M.signT = M.sign ? 0.9 : 1.1; if (M.sign) emit({ k: 'sign' }); } }
  };
  /** "ברקאי!" */
  M.call = () => {
    if (M.phase !== 'barkai') return null;
    const right = M.dawn >= 1 && M.onHebron() && !M.hidden();
    if (!right) { M.early++; emit({ k: 'early', why: M.dawn < 1 ? (ang(M.yaw, BK.MOON) < 20 ? 'moon' : ang(M.yaw, BK.FIRE) < 20 ? 'fire' : 'dark') : M.hidden() ? 'cloud' : 'where' }); return 'early'; }
    add(Math.max(10, 40 - 10 * M.early), 'barkai'); emit({ k: 'barkai' });
    M.phase = 'lamb'; return 'barkai';
  };
  /** the lens on lamb i at spot s, the lamb turned to side (−1 / 0 / 1): what shows */
  M.lens = (i, s, side = 0) => {
    const q = M.lambs[i]; if (!q) return null;
    const show = q.mum && BMUM[q.mum].spot === s && (!q.side || q.side === side);
    if (show && !q.seen) { q.seen = true; emit({ k: 'magnify', i, mum: q.mum }); }
    return { mum: show ? q.mum : null, whole: !show };
  };
  /** pick lamb i as the whole one */
  M.pick = (i) => {
    if (M.phase !== 'lamb') return null;
    const q = M.lambs[i]; if (!q || q.pre) return null;
    if (q.mum) { M.stops++; emit({ k: 'show', i, mum: q.mum }); return 'stop'; }
    add(M.stops === 0 ? 40 : 10, 'lamb'); M.picked = i; emit({ k: 'picked', i }); M.phase = 'cup'; return 'ok';
  };
  M.cup = (inRing) => { if (M.phase !== 'cup') return; if (M.cupIn && !inRing) { M.cupOut++; emit({ k: 'cupOut' }); } M.cupIn = !!inRing; if (!inRing) M.hold = Math.max(0, M.hold - 0.3); };
  M.blast = () => {
    if (M.phase !== 'blast') return null;
    if (!M.sign) { M.earlyTaps++; emit({ k: 'waitSign' }); return 'wait'; }
    M.blasts++; M.sign = false; M.signT = 1.0; emit({ k: 'blast', n: M.blasts });
    if (M.blasts >= 3) { add(M.earlyTaps === 0 ? 40 : 20, 'blasts'); M.done = true; M.phase = 'end'; emit({ k: 'done' }); }
    return 'blast';
  };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1;
    const stars = share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max, dmg: { light: 0, medium: 0 }, out: { early: M.early } };
  };
  M.snapshot = () => (M.phase !== 'barkai' && M.phase !== 'end' ? { phase: 'lamb', pts: M.pts, early: M.early } : null);
  M.restore = (d) => { if (!d) return; M.phase = 'lamb'; M.pts = d.pts | 0; M.early = d.early | 0; M.dawn = 1; M.lit = true; };
  return M;
}
