/* ── build 144 ── h144/m-swing.js — a hung leaf on its pivot: the one rigid-body model that the hanging minigame, the events and the
 * ending all use (docs/specs/shlav-04-he.md nusach 7 §3.2 part 3). Pure.
 *  · θ is the leaf's opening angle (rad): 0 = shut against the stop (the lintel's strip and the sill's step), positive = into the court.
 *  · the TILT L (mm, a horizontal vector in the leaf's own frame: 0° along the wall toward the opening's middle, 90° into the court)
 *    runs from the socket's centre to the collar's centre; θ0 = its direction; the leaf "goes down" toward θ0. The gravity moment about
 *    the pivot is m·g·r·sin α·sin(θ − θ0) (α = |L| / the socket-to-collar height): ONE coefficient KG per mm, a balance number (the game
 *    enlarges the effect so a child sees a few mm: said in the spec).
 *  · a wedge tap moves the collar's housing (and the axis' top) AWAY from that wedge by 1–3 mm (wedges at 0°, 120°, 240°): L += d·dir(w+180°).
 *    The leaf's ACCELERATION changes at once, its speed does not flip (§3.2: "המסלול מתעקם בהדרגה").
 *  · friction: a standing leaf does not start under a tilt of 2 mm (static), a moving one feels less (kinetic) and a speed damping.
 *  · the push (Desert Golfing): the pull back 0 … 160 dp sets the push's STROKE (how far the kohen walks with the leaf, one to three
 *    steps); the force rises in the first fifth of a second, holds along the stroke, and drops when he stops. The leaf goes on at least a
 *    second after he lets go and stops by its friction. Nothing scripted: the result is the model's.
 *  · the stop: met slowly → a soft knock, it stays (40); fast → it knocks and comes back a little, the kohen pulls it back (20); very
 *    fast → a slam and a chip on the leaf's edge (10, medium damage); stopped short → push again (20 at most).
 * The numbers are balance data (§0, §12); the windows they must give are tested (test/h144-swing.test.mjs): the 40 window ≥ 24 dp of
 * the 160, the 20 window ≥ 56 dp. */
export const SW = {
  KG: 0.035,        // rad/s² of the gravity moment per mm of tilt (sin = 1)
  STATIC: 2,        // mm: a standing leaf does not start under it (§3.2: "כשהנטייה קטנה מ־2 מ"מ, הכנף נעצרת ועומדת")
  KIN: 1.0,         // mm: the moving friction, in tilt mm
  DAMP: 0.12,       // 1/s: the speed damping
  F: 0.3,          // rad/s² the push's force
  STROKE: [0.05, 0.8],   // rad of hand travel at a pull of 0 … 160 dp (one small step … three steps)
  RISE: 0.2,        // s: the force's rise
  SOFT: 0.25,        // rad/s: met slower than this = the soft knock (40)
  FAST: 0.55,       // rad/s: met faster than SOFT and slower than this = knock and back (20); faster = a slam and a chip (10)
  MAX: 2.85,        // rad: the leaf's farthest opening (it would meet the wall's face)
  PULL: 160,        // dp: the longest pull back
  HAMMER: 96,       // dp: a full hammer pull = 3 mm
  WEDGES: [0, 120, 240],
};
const D2R = Math.PI / 180;
export const vec = (deg, mm) => [Math.cos(deg * D2R) * mm, Math.sin(deg * D2R) * mm];
export const mag = (L) => Math.hypot(L[0], L[1]);
export const dirOf = (L) => ((Math.atan2(L[1], L[0]) / D2R) + 360) % 360;
/** §3.2 the table of the twelve initial tilts, by the minigame's visit number (1–6) and the leaf (0 west, 1 east): θ0 in degrees, 4 mm */
export const TILTS = Object.freeze([[0, 120], [240, 105], [255, 345], [60, 180], [300, 40], [160, 280]]);
export const tiltOf = (visit, leaf) => vec(TILTS[Math.max(0, Math.min(5, (visit | 0) - 1))][leaf ? 1 : 0], 4);
/** a hammer pull (dp) → the wedge's travel in mm (a short pull 1, a full one 3) */
export const hammerMm = (dp) => 1 + 2 * Math.max(0, Math.min(1, (dp - 12) / (SW.HAMMER - 12)));
/** one wedge tap: the housing moves away from wedge w (0, 1, 2) by d mm */
export function tap(L, w, d) { const v = vec(SW.WEDGES[w] + 180, d); return [L[0] + v[0], L[1] + v[1]]; }

export function makeLeaf(o = {}) {
  const S = {
    th: o.th != null ? o.th : 0.9, w: 0, L: (o.L || [0, 0]).slice(), held: false, push: null, at: 'free', events: [], t: 0,
    stood: 0, meet: null, chips: 0, rest: 0,
  };
  const ev = (e) => { S.events.push({ ...e, t: S.t }); return e; };
  S.gravity = () => { const m = mag(S.L); if (m < 1e-6) return 0; return -SW.KG * m * Math.sin(S.th - Math.atan2(S.L[1], S.L[0])); };
  S.stands = () => mag(S.L) < SW.STATIC;
  /** the left hand holds the leaf's edge at angle th (kinematic while held) */
  S.hold = (th) => { S.held = true; S.th = Math.max(0, Math.min(SW.MAX, th)); S.w = 0; S.push = null; S.at = 'held'; S.meet = null; };
  S.release = () => { if (!S.held) return; S.held = false; S.at = 'free'; S.stood = 0; };
  /** the right hand's pull back (dp) and release: the push toward the stop (closing: θ decreasing) */
  S.pushBy = (dp) => {
    const k = Math.max(0, Math.min(1, dp / SW.PULL));
    S.held = false; S.at = 'free'; S.meet = null;
    S.push = { stroke: SW.STROKE[0] + (SW.STROKE[1] - SW.STROKE[0]) * k, done: 0, t: 0, dp, from: S.th };
    return ev({ k: 'push', dp, steps: k < 0.34 ? 1 : k < 0.67 ? 2 : 3 });
  };
  S.wedge = (w, d) => { S.L = tap(S.L, w, d); return ev({ k: 'wedge', w, d, L: S.L.slice() }); };
  S.step = (dt) => {
    S.t += dt;
    if (S.held) return;
    // the push's force (closing), its rise and its stroke
    let f = 0;
    if (S.push) {
      const P = S.push; P.t += dt;
      const rise = Math.min(1, P.t / SW.RISE);
      f = -SW.F * rise;
      P.done += Math.max(0, -S.w * dt);
      if (P.done >= P.stroke || S.th <= 0.0005) { ev({ k: 'let', w: S.w }); S.push = null; }
    }
    const g = S.gravity();
    const moving = Math.abs(S.w) > 1e-3 || !!S.push;
    if (!moving) {
      // static: a tilt under STATIC does not start it (the moment is compared at its full size, as the spec's rule is by |L|)
      if (Math.abs(g) <= SW.KG * SW.STATIC) { S.w = 0; S.stood += dt; return; }
    }
    S.stood = 0;
    let a = g + f - SW.DAMP * S.w;
    const fr = SW.KG * SW.KIN;
    if (Math.abs(S.w) > 1e-3) a -= Math.sign(S.w) * fr; else if (Math.abs(g + f) > fr) a -= Math.sign(g + f) * fr; else a = 0;
    const w0 = S.w;
    S.w += a * dt;
    if (!S.push && w0 !== 0 && Math.sign(S.w) !== Math.sign(w0) && Math.abs(g) <= SW.KG * SW.STATIC) S.w = 0;   // (friction stops it, it does not reverse it)
    S.th += S.w * dt;
    if (S.th >= SW.MAX) { S.th = SW.MAX; if (S.w > 0) S.w = -S.w * 0.15; }
    if (S.th <= 0) {
      const v = -S.w;
      S.th = 0;
      if (v > 1e-3) {
        const grade = v <= SW.SOFT ? 'soft' : v <= SW.FAST ? 'knock' : 'slam';
        S.meet = { v, grade };
        if (grade === 'soft') S.w = 0;
        else if (grade === 'knock') S.w = v * 0.22;   // (it knocks and comes back a little; the kohen pulls it back)
        else { S.w = v * 0.3; S.chips++; }
        S.push = null;
        ev({ k: 'stop', v, grade });
      } else S.w = 0;
    }
  };
  /** at rest (for a test or the act: no speed, no push) */
  S.still = () => !S.held && !S.push && Math.abs(S.w) < 1e-3;
  return S;
}
/** the push's result from a start angle, a pull and a tilt: run the model until it is still (tests, the calibration, the bot) */
export function simPush(th0, dp, L = [0, 0], maxT = 12) {
  const S = makeLeaf({ th: th0, L });
  S.pushBy(dp);
  let t = 0, first = null;
  while (t < maxT) { S.step(1 / 120); t += 1 / 120; if (S.meet && !first) first = S.meet; if (t > 0.3 && S.still()) break; }
  return { meet: first, th: S.th, t, stood: S.stands() };
}
/** the grade of a push (§3.2 table): 'soft' 40, 'knock' 20, 'slam' 10, 'short' (stopped before the stop: push again, 20 at most) */
export function pushGrade(r) { if (!r.meet) return 'short'; return r.meet.grade; }
/** the meeting's band (level B): the top of the gap minus its foot (mm) from the two leaves' tilts along the wall (§3.2 levels) */
export const bandDiff = (LA, LB) => LA[0] + LB[0];
/** the pull window of a grade at a start angle (dp): [lo, hi] or null (the calibration's own reading) */
export function windowOf(th0, grade, L = [0, 0]) {
  let lo = null, hi = null;
  for (let dp = 0; dp <= SW.PULL; dp += 1) { const g = pushGrade(simPush(th0, dp, L)); if (g === grade) { if (lo == null) lo = dp; hi = dp; } }
  return lo == null ? null : [lo, hi];
}
