/* ── build 145 ── h145/m-sorag.js — the rules of "מעמידים את הגבול" (docs/specs/shlav-03-he.md nusach 15, §2 and §3.1), no THREE:
 *  · THE LINE MODEL (§3.1 "מודל הקו"): a run is a chain of groups; every group starts where the one before it ended (after an
 *    inscription pillar: two amot further on in the same direction), its beam is aimed at the run's target mast and locked at the
 *    break angle the child left; the group's end = its start + its REAL length in the locked direction (an exact vector sum).
 *  · THE MODULE (§3.1 "המודול", "שכבת הסריג במספרים", "הקינמטיקה"): posts that tilt round their foot; one lattice layer is a
 *    parallelogram that folds forward to the stop (θ 18°), the opposite layer holds it; everything follows one angle θ.
 *  · THE SCORE of a beam by what the eye sees at the lock (§3.1 the table: 40 / 20 / 10 by the screen offset in dp).
 * Lengths in amot (the world's unit) unless named tefachim; 6 tefachim to the amah. */

export const AMAH = 1, TEFACH = 1 / 6;
export const BEAM = 8.95;               // a full module = a child's beam
export const POSTS_FULL = [1.49, 4.47, 7.46];
export const SPACING = 2.98;
export const EYE_H = 2;                 // the eye: two amot over the floor (§3.1, 12 tefachim)
export const EYE_LOW = 1;               // looking along the line: six tefachim
export const EYE_AHEAD = TEFACH;        // one tefach after the beam's start
export const MAST_H = 4, CLOTH_Y0 = 3, POLE_H = 3;   // the target mast (4 amot, the cloth in its top amah), the direction pole (3 amot)
export const MAX_DEV_DP = 80;           // a beam's end cannot leave the line by more than 80 dp on the screen (§3.1 step 2)
export const INPUT_RATIO = 2.5;         // 2.5 dp of thumb for each dp on the screen (§3.1)
export const DP_RAD = 0.2 / 80 / 8.78;  // the narrow view: 80 dp ≈ 0.2 amah at the pole (8.78 amot from the eye) → rad per dp

/** the cloth and the pole as the eye sees them, dp (§3.1): the long sides 12 / 28, elsewhere 8 / 24 */
export function sightOf(place) { return place === 'N' || place === 'S' ? { cloth: 12, pole: 28 } : { cloth: 8, pole: 24 }; }
/** the two thresholds (§3.1 "שני ספים"): hidden whole up to half the difference, seen whole from half the sum */
export function thresholds(s) { return { hidden: (s.pole - s.cloth) / 2, seen: (s.pole + s.cloth) / 2 }; }
/** the beam's points by the screen offset at the lock (§3.1 table; the bounds as in nusach 15: ≤ hidden → 40, < seen → 20, else 10) */
export function beamScore(devDp, s) {
  const t = thresholds(s), d = Math.abs(devDp);
  return d <= t.hidden + 1e-9 ? 40 : d < t.seen ? 20 : 10;
}
/** what the eye sees (for the words and the probes): 'hidden' | 'peek' | 'seen' */
export function sightWord(devDp, s) { const t = thresholds(s), d = Math.abs(devDp); return d <= t.hidden + 1e-9 ? 'hidden' : d < t.seen ? 'peek' : 'seen'; }

/* ───────── the runs of the north and the south (§2 the mapping table, §5 the anchors) ───────── */
/** a run: its start anchor, its target, its groups (len = the group's REAL length; pillar = an inscription pillar after it) */
export const RUNS = Object.freeze({
  N: { place: 'N', start: [120, -91.5], target: [-213, -91.5], groups: [
    { id: 'N:1', len: 79, mods: [...Array(8).fill(BEAM), 7.40], pillar: 'tablet:N1' },
    { id: 'N:2', len: 138, mods: [...Array(15).fill(BEAM), 3.75], pillar: 'tablet:N2' },
    { id: 'N:3', len: 65, mods: [...Array(6).fill(BEAM), 5.65, 5.65] }] },
  S: { place: 'S', start: [120, 91.5], target: [-213, 91.5], groups: [
    { id: 'S:1', len: 79, mods: [...Array(8).fill(BEAM), 7.40], pillar: 'tablet:S1' },
    { id: 'S:2', len: 138, mods: [...Array(15).fill(BEAM), 3.75], pillar: 'tablet:S2' },
    { id: 'S:3', len: 65, mods: [...Array(6).fill(BEAM), 5.65, 5.65] }] },
});
/** the posts' centres in a module of length L (§2: full = 1.49 / 4.47 / 7.46; the shortened ones by the table, equal spacing) */
export function postsOf(L) {
  if (Math.abs(L - BEAM) < 1e-6) return POSTS_FULL.slice();
  const n = L >= 7 ? 3 : 2, sp = L / n;
  return Array.from({ length: n }, (_, i) => +(sp / 2 + i * sp).toFixed(3));
}
const norm = (x, z) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
const rot = ([x, z], a) => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
/** the break angle of a beam whose far end is e amot off its nominal line (§2 "זווית השבר": arctan(e / 8.95)) */
export const breakOf = (e) => Math.atan2(e, BEAM);

/** lay out a run from its locked break angles (radians, one per group; missing = 0 = straight on the drawing).
 *  → per group: start, dir, nominal dir, end, the pillar's centre (1 amah beyond the end) and the next start (2 beyond) */
export function layRun(run, angles = []) {
  const out = []; let s = run.start.slice();
  run.groups.forEach((g, i) => {
    const nom = norm(run.target[0] - s[0], run.target[1] - s[1]);
    const dir = rot(nom, angles[i] || 0);
    const end = [s[0] + dir[0] * g.len, s[1] + dir[1] * g.len];
    const row = { id: g.id, start: s.slice(), nom, dir, end, len: g.len, mods: g.mods, gain: g.len / BEAM };
    if (g.pillar) { row.pillar = { id: g.pillar, c: [end[0] + dir[0], end[1] + dir[1]], dir }; s = [end[0] + dir[0] * 2, end[1] + dir[1] * 2]; }
    else s = end;
    out.push(row);
  });
  return out;
}
/** the lateral offset of a point from the drawn line of the run (the drawing's straight side) — the step that is seen */
export function offLine(run, p) {
  const [ax, az] = run.start, [bx, bz] = run.target, d = norm(bx - ax, bz - az);
  return (p[0] - ax) * -d[1] + (p[1] - az) * d[0];
}
/** the modules of a laid group, each { s0, s1, posts[] } along its direction */
export function modsOf(row) {
  let s = 0; return row.mods.map((L) => { const m = { s0: s, s1: s + L, L, posts: postsOf(L).map((p) => s + p) }; s += L; return m; });
}

/* ───────── the wave (§2): the first three modules slow, 0.3 s each; the rest within 1.6 s; the last knock low ───────── */
export function waveTimes(n, rest = 1.6) {
  const t = []; for (let i = 0; i < n; i++) t.push(i < 3 ? 0.3 * (i + 1) : 0.9 + (n > 3 ? (rest * (i - 2)) / (n - 3) : 0));
  return t;
}

/* ───────── the lattice's kinematics (§3.1 "הקינמטיקה, במפורש"), tefachim ───────── */
export const FOLD_MAX = 18 * Math.PI / 180;
const PIN = Math.sqrt(98);              // 9.9: between a strip's two pins
/** r: the upper rail's peg along the far post (its foot = the post's pivot at y 1), for the posts' tilt θ (the first layer seated) */
export function pegR(th) { const b = 7 * Math.sin(th) - 0.5 * Math.cos(th); return -b + Math.sqrt(b * b + 48.75); }
/** the first layer's state at θ: d (the upper rail forward), y (its height in the world), the strips' angle (deg), the post's head */
export function layerAt(th) {
  const r = pegR(th), d = r * Math.sin(th), y = 1 + r * Math.cos(th);
  return { r, d, y, strip: Math.atan2(y - 1.5, 7 + d) * 180 / Math.PI, headFwd: 8 * Math.sin(th), headDown: 8 * (1 - Math.cos(th)) };
}
/** the stop: θ where the peg reaches the slot's bottom (r 5.5) — 18° by the spec */
export function foldStop() { let lo = 0, hi = 0.6; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (pegR(m) > 5.5) lo = m; else hi = m; } return (lo + hi) / 2; }
/** the second layer NOT seated during the fold: its peg stays at the slot's top (r 7.5), its loose lower rail slides forward */
export function looseAt(th) {
  const d2 = 7.5 * Math.sin(th), y2 = 1 + 7.5 * Math.cos(th);
  return { d: d2, y: y2, slide: d2 - 7 + Math.sqrt(Math.max(0, 98 - (y2 - 1.5) ** 2)) };
}
/** the push test of one module (§3.1 level B): layers = [{ seated, bent }] (first, second). → { th (rad), word } where the module ends */
export function pushResult(layers) {
  const L1 = layers[0], L2 = layers[1];
  if (!L2) return { th: FOLD_MAX, word: 'fold' };                   // one layer only: the parallelogram folds forward to the stop
  if (!L2.seated) return { th: FOLD_MAX, word: 'fold' };            // the second layer is the forward push's stop
  if (L2.bent || (L1 && L1.bent)) return { th: 4 * Math.PI / 180, word: 'loose' };   // a bent layer: 4° then the stop holds
  return { th: 0, word: 'stand' };
}
