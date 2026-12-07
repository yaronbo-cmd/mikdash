/* ── build 157 ── h157/m-kiyor.js — station 4 "הכיור והמוכני" (docs/specs/shlav-b-he.md §3.4; detail round 2). The rules. Pure.
 * Tamid 1:4 ✓ "קדש ידיו ורגליו מן הכיור"; Zevachim 19b [ב] the right hand on the right foot, the left on the left, and he sanctifies;
 * Yoma 3:10 / Tamid 3:8 ✓ Ben Katin's mukhni and its sound.
 *  · THE HANDS (level A; detail round: forgiving): each thumb leads ONE hand to its foot (left to left, right to right). A hand that
 *    arrives within LOCK dp LOCKS (a short buzz) and stays locked even if the thumb lifts. When both are locked and both thumbs are on
 *    the screen (anywhere in the lower half: the act's), the kohen bends by himself (BEND s) under the stream and it washes (WASH s).
 *    A thumb lifted while it washes = the stream misses that hand: a splash on the stone (light), and only that hand is washed again.
 *  · THE MUKHNI (level B): the right thumb turns the wheel round its centre (the act gives the angle turned); the left holds the chain.
 *    TURNS full turns raise the kiyor from the pit. Faster than SAFE rad/s the water sloshes; a slosh past the rim = water spilt
 *    (light). The chain let go while the wheel stands still: the kiyor sinks a little (never a failure). A tick every 45°.
 *  · THE SPIGOT (level C): the kiyor half full; one spigot of twelve by the water's height: just under it = a full stream (40); much
 *    lower = a strong splashing one (20); above the water = nothing comes (a free try again).
 *  · SCORE: the wash 40 (both hands locked at the first try, no lift) / 20 (one correction) / 10; level B + the lift 40 / 20 (one spill)
 *    / 10; level C + the spigot 40 / 20. No timer: the hold is the kohen's own bend, never a window that closes. */
export const KIY = { LOCK: 48, BEND: 0.6, WASH: 1.2, WASH_WEAK: 1.6, TURNS: 6, SAFE: 7.0, SINK: 0.04, TICK: Math.PI / 4 };
/** the spigots' heights (fractions of the kiyor's depth, 0 = bottom): six upper, six lower (BOOK.s12 seats), from the top down */
export const SPIGOTS = Object.freeze([0.92, 0.84, 0.76, 0.68, 0.6, 0.52, 0.44, 0.36, 0.28, 0.2, 0.12, 0.06]);
/** the water's height at level C, by visit (fixed, nothing random) */
export const WATER_C = Object.freeze([0.55, 0.42, 0.66, 0.35, 0.5]);

export function makeKiyor(o = {}) {
  const lv = o.lv | 0 || 1;
  const nAct = lv === 1 ? 1 : 2;
  const M = {
    lv, events: [], pts: 0, max: o.scoreless ? 0 : 40 * nAct, dmg: { light: 0, medium: 0 }, done: false,
    phase: lv === 2 ? 'lift' : lv === 3 ? 'spigot' : 'hands',
    hands: { L: { locked: false, tries: 0, down: false, washed: 0 }, R: { locked: false, tries: 0, down: false, washed: 0 } },
    bend: 0, wash: 0, corrections: 0, splashes: 0,
    // the mukhni
    h: lv === 2 ? 0 : 1, turned: 0, omega: 0, slosh: 0, spills: 0, brake: false, tickAcc: 0, rang: false,
    // the spigot
    water: WATER_C[(o.n | 0) % WATER_C.length], spigot: null, stream: lv === 1 ? 'strong' : 'weak',
    leaf: !!o.leaf,   // (the patrol's link: a leaf left in the kiyor floats on the water until the second kohen takes it)
  };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (n, why) => { if (o.scoreless) return; M.pts += n; emit({ k: 'score', grade: n >= 40 ? 'gold' : n >= 20 ? 'good' : 'ok', n, why }); };
  /** a hand let go at d dp from its foot: locks within LOCK */
  M.place = (side, d) => {
    if (M.phase !== 'hands') return false;
    const H = M.hands[side]; if (H.locked) return true;
    H.tries++;
    if (d <= KIY.LOCK) { H.locked = true; emit({ k: 'lock', side }); return true; }
    emit({ k: 'slip', side, d }); return false;
  };
  /** a thumb on / off the screen */
  M.thumb = (side, down) => {
    const H = M.hands[side]; const was = H.down; H.down = !!down;
    if (M.phase === 'wash' && was && !down) {   // lifted while it washes: the stream misses that hand
      M.splashes++; M.corrections++; M.dmg.light++; H.washed = 0; M.wash = 0; M.phase = 'rewash';
      emit({ k: 'damage', level: 'light', why: 'splash', side }); emit({ k: 'splash', side });
    }
    if (M.phase === 'bend' && was && !down) { M.bend = 0; M.phase = 'hands'; emit({ k: 'unbend' }); }
    return H.down;
  };
  /** the mukhni: the right thumb turned the wheel by da (radians, signed: the raising way is +) in dt seconds */
  M.crank = (da, dt) => {
    if (M.phase !== 'lift' || dt <= 0) return;
    M.omega = da / dt;
    if (da > 0) {
      M.turned += da; M.tickAcc += da;
      while (M.tickAcc >= KIY.TICK) { M.tickAcc -= KIY.TICK; emit({ k: 'tick' }); }
      M.h = Math.min(1, M.turned / (Math.PI * 2 * KIY.TURNS));
      if (M.omega > KIY.SAFE) M.slosh += (M.omega - KIY.SAFE) * dt * 0.55;
    }
  };
  M.hold = (on) => { M.brake = !!on; };
  /** the model's time */
  M.step = (dt) => {
    if (M.done) return;
    if (M.phase === 'lift') {
      M.slosh = Math.max(0, M.slosh - dt * 0.35);
      if (M.slosh >= 1) { M.slosh = 0.45; M.spills++; M.dmg.light++; emit({ k: 'damage', level: 'light', why: 'spill' }); emit({ k: 'spill' }); }
      if (!M.brake && Math.abs(M.omega) < 0.2 && M.h > 0) { M.h = Math.max(0, M.h - KIY.SINK * dt); M.turned = M.h * Math.PI * 2 * KIY.TURNS; }
      M.omega *= Math.max(0, 1 - dt * 6);
      if (M.h >= 1) {
        M.phase = 'hands'; M.rang = true;
        add(M.spills === 0 ? 40 : M.spills === 1 ? 20 : 10, 'lift');
        emit({ k: 'up', clean: M.spills === 0 });
      }
      return;
    }
    const both = M.hands.L.locked && M.hands.R.locked && M.hands.L.down && M.hands.R.down;
    if (M.phase === 'hands' && both) { M.phase = 'bend'; M.bend = 0; emit({ k: 'bend' }); }
    if (M.phase === 'rewash' && both) { M.phase = 'wash'; emit({ k: 'rewash' }); }
    if (M.phase === 'bend') { M.bend = Math.min(1, M.bend + dt / KIY.BEND); if (M.bend >= 1) { M.phase = 'wash'; M.wash = 0; emit({ k: 'wash' }); } }
    if (M.phase === 'wash') {
      M.wash += dt;
      const need = M.stream === 'strong' ? KIY.WASH : KIY.WASH_WEAK;
      if (M.wash >= need) finishWash();
    }
  };
  function finishWash() {
    const first = M.hands.L.tries <= 1 && M.hands.R.tries <= 1;
    const c = M.corrections + (first ? 0 : 1);
    const n = c === 0 ? 40 : c === 1 ? 20 : 10;
    add(n, 'wash'); M.phase = 'end';
    emit({ k: 'washed', grade: n, gold: n >= 40 });
    finish();
  }
  /** level C: a spigot (0..11) chosen; → 'full' | 'strong' | 'dry' */
  M.chooseSpigot = (i) => {
    if (M.phase !== 'spigot') return null;
    const h = SPIGOTS[i]; if (h == null) return null;
    const under = M.water - h;
    if (under <= 0) { emit({ k: 'dry', i }); return 'dry'; }
    M.spigot = i;
    const best = SPIGOTS.filter((q) => q < M.water).sort((a, b) => b - a)[0];
    const r = h === best ? 'full' : 'strong';
    add(r === 'full' ? 40 : 20, 'spigot');
    M.stream = r === 'full' ? 'weak' : 'strong'; M.phase = 'hands';
    emit({ k: 'spigot', i, r });
    return r;
  };
  M.bestSpigot = () => SPIGOTS.findIndex((q) => q === SPIGOTS.filter((x) => x < M.water).sort((a, b) => b - a)[0]);
  function finish() { M.done = true; emit({ k: 'done' }); }
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1, bad = M.dmg.medium;
    const stars = share >= 0.8 && !bad ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max && !M.dmg.light, dmg: { ...M.dmg }, out: { spills: M.spills, splashes: M.splashes } };
  };
  M.snapshot = () => (M.phase === 'hands' && M.lv === 2 ? { lifted: 1, spills: M.spills, pts: M.pts } : M.phase === 'hands' && M.lv === 3 ? { spigot: M.spigot, stream: M.stream, pts: M.pts } : null);
  M.restore = (d) => {
    if (!d) return;
    if (d.lifted) { M.h = 1; M.turned = Math.PI * 2 * KIY.TURNS; M.phase = 'hands'; M.spills = d.spills | 0; M.pts = d.pts | 0; M.rang = true; }
    if (d.spigot != null) { M.spigot = d.spigot; M.stream = d.stream || 'weak'; M.phase = 'hands'; M.pts = d.pts | 0; }
  };
  return M;
}
