/* ── s173 (build 173, part 8) ── sod/night.model.js — "המתליע בלילה" rules (spec v1.3.1 §13, §14.1, §14.3), pure (node-tested).
 * A hidden level of stage-5 station 2 ("עין של מתליע", h130/wood.js): the wood chamber at night, the child holds a candle.
 *   left thumb rolls the log · right thumb tilts the candle and its cone · a right touch on the log = a knock (the station's tapAt)
 *   the decision is the station's own: a log taken by an end band and carried right = clean, left = out (h130 decide()).
 * The light: the cone is CONE° wide; a hole is seen only in slanted light — the angle between the light's ray and the log's face at the
 * hole under GRAZE° (opening values, §13) — and only where the cone falls, and only facing the eye (the station's SEE rule).
 * Losing the light's angle is not a mistake (the holes just aren't seen); knocks are free; only a wrong decision costs (−20, never
 * below zero). Three stars = no mistake.
 * ──────────────────────────────────────────────────────────────────────────── */
import { tapAt } from '../h130/model.js';

export const NIGHT = Object.freeze({
  CONE: 30,          // the cone's full width (degrees)
  GRAZE: 25,         // a hole shows when the ray meets the face at under this (degrees)
  FAINT: 12,         // level 3's nearly hidden marks: only under this
  SEE: 50,           // facing the eye within this (the station's WOOD.SEE)
  CAND: 1.2,         // the candle's distance from the log's axis (amot)
  SWAY: 3,           // level 2: the flame sways side to side, one cycle in this many seconds
  SWAY_S: 0.35,      // … the light pool's swing along the log (amot)
  SWAY_A: 9,         // … and its tilt (degrees)
  PTS: 40, LOSS: 20, // the station's points; a wrong decision
  GO: 1.3, LAND: 0.85, BAND: 0.42,   // the carry (the station's K)
});
const fz = (a) => Object.freeze(a.map(([ang, s, faint]) => Object.freeze({ ang, s, faint: !!faint })));
const lg = (id, L, r, holes = [], hollow = null, knots = []) => Object.freeze({ id, L, r, holes: fz(holes), bark: Object.freeze([]), hollow: hollow ? Object.freeze({ s0: hollow[0], s1: hollow[1] }) : null, also: null, knots: fz(knots) });
/** the three levels (§14.1): 3 logs, steady light / 4 logs, a swaying flame / 5 logs, in two of them the marks nearly hidden (a knock
 *  and its tremble tell what the light barely shows). Clean logs carry dark knots: flat, seen in any light, no ring of dust */
export const NLOGS = Object.freeze({
  1: Object.freeze([
    lg('n1a', 4, 0.35, [[20, 1.2], [35, 1.5], [10, 1.8]], [1.0, 2.0]),
    lg('n1b', 4.1, 0.34, [], null, [[30, 1.3], [200, 2.9]]),
    lg('n1c', 3.9, 0.33, [[200, 3.1], [215, 3.4]], [2.9, 3.6]),
  ]),
  2: Object.freeze([
    lg('n2a', 4, 0.35, [], null, [[140, 0.9], [320, 3.0]]),
    lg('n2b', 4.2, 0.36, [[90, 2.2], [110, 2.5]], [2.0, 2.7]),
    lg('n2c', 3.9, 0.34, [[300, 0.6], [315, 0.8], [290, 1.0]], [0.4, 1.2]),
    lg('n2d', 4, 0.35, [], null, [[60, 2.0]]),
  ]),
  3: Object.freeze([
    lg('n3a', 4, 0.35, [[160, 2.8], [175, 3.1]], [2.6, 3.3]),
    lg('n3b', 4.1, 0.36, [], null, [[250, 1.6], [20, 3.2]]),
    lg('n3c', 4, 0.35, [[70, 1.9, 1], [85, 2.2, 1]], [1.6, 2.6]),
    lg('n3d', 3.9, 0.34, [], null, [[100, 0.7]]),
    lg('n3e', 4.2, 0.36, [[330, 0.5, 1]], [0, 1.1]),
  ]),
});
export const nightWormy = (log) => !!(log.holes.length || log.hollow);
const angDiff = (a, b) => { const d = ((((a - b) % 360) + 540) % 360) - 180; return Math.abs(d); };

/** the light now: the right thumb's aim along the log (s, amot) and its tilt (0 = from the eye, flat; 90 = from above, along the face),
 *  level 2's sway added → { s, tilt } */
export function lightOf(aim, tilt, lv, t) {
  if (lv !== 2) return { s: aim, tilt };
  const w = Math.sin((2 * Math.PI * t) / NIGHT.SWAY);
  return { s: aim + NIGHT.SWAY_S * w, tilt: Math.max(0, Math.min(90, tilt + NIGHT.SWAY_A * w)) };
}
/** the angle (degrees) between the candle's ray and the log's face at a hole that faces the eye: the candle stands CAND from the axis,
 *  tilt° up from the eye's line; the hole on the face at (s, angle a round the axis). 90 − the angle between the ray and the face's
 *  normal = the angle to the face */
export function rayToFace(L, hole, rot, r) {
  const a = ((hole.ang + rot) * Math.PI) / 180;                       // the hole's angle round the axis: 0 = toward the eye (+z), 90 = up
  const n = [0, Math.sin(a), Math.cos(a)];                             // the face's normal at the hole (x along the log)
  const p = [hole.s, r * Math.sin(a), r * Math.cos(a)];
  const tr = (L.tilt * Math.PI) / 180, c = [L.s, NIGHT.CAND * Math.sin(tr), NIGHT.CAND * Math.cos(tr)];
  const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], dl = Math.hypot(...d) || 1;
  const cosN = -(d[0] * n[0] + d[1] * n[1] + d[2] * n[2]) / dl;        // the ray comes TO the face: against the normal
  if (cosN <= 0) return 90;                                            // (lit from behind: no light on it at all)
  return 90 - (Math.acos(Math.min(1, cosN)) * 180) / Math.PI;
}
/** within the cone: the angle between the candle's axis (toward the log's face at s) and the ray to the hole */
export function inCone(L, hole, rot, r) {
  const a = ((hole.ang + rot) * Math.PI) / 180, p = [hole.s, r * Math.sin(a), r * Math.cos(a)];
  const tr = (L.tilt * Math.PI) / 180, c = [L.s, NIGHT.CAND * Math.sin(tr), NIGHT.CAND * Math.cos(tr)];
  const ax = [0, -c[1], r - c[2]], d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];   // (the candle is aimed at the log's face toward the eye)
  const cs = (ax[0] * d[0] + ax[1] * d[1] + ax[2] * d[2]) / ((Math.hypot(...ax) || 1) * (Math.hypot(...d) || 1));
  return (Math.acos(Math.max(-1, Math.min(1, cs))) * 180) / Math.PI <= NIGHT.CONE / 2;
}
/** the holes seen now (indices): facing the eye, in the cone, in light slanted enough (faint ones: more slanted) */
export function nightSeen(log, rot, L) {
  return log.holes.map((h, k) => k).filter((k) => {
    const h = log.holes[k];
    if (angDiff(h.ang + rot, 0) > NIGHT.SEE) return false;
    if (!inCone(L, h, rot, log.r)) return false;
    return rayToFace(L, h, rot, log.r) < (h.faint ? NIGHT.FAINT : NIGHT.GRAZE);
  });
}
/** a knock: the station's own (deep / hollow, the tremble) */
export const nightTap = (log, s) => tapAt(log, s);
/** the decision (the station's rule for a log with no cut): clean ← not wormy; out ← wormy. Wrong = −20, never below zero */
export function nightDecide(R, log, to) {
  const ok = to === 'clean' ? !nightWormy(log) : nightWormy(log);
  if (!ok) { R.wrong = (R.wrong | 0) + 1; R.pts = Math.max(0, (R.pts == null ? NIGHT.PTS : R.pts) - NIGHT.LOSS); }
  else if (R.pts == null) R.pts = NIGHT.PTS;
  R.done = (R.done | 0) + 1;
  return { ok, why: ok ? null : to === 'clean' ? 'worm' : 'goodOut' };
}
export const nightRun = (lv) => ({ lv, i: 0, wrong: 0, pts: NIGHT.PTS, done: 0, of: NLOGS[lv].length });
export const nightStars = (R) => (R.wrong ? (R.wrong === 1 ? 2 : 1) : 3);
/** the end of a level: the best is kept per level, a replay pays only what it adds (as the bucket chain, §14.3); level 3 done = the
 *  emblem "שומר הלשכה" and the floor's broken seam seen (a second way to part 1, "לראות") */
export function nightEnd(st, R) {
  st.nightBest = st.nightBest || [0, 0, 0];
  const k = R.lv - 1, was = st.nightBest[k] | 0, pay = Math.max(0, R.pts - was);
  st.nightBest[k] = Math.max(was, R.pts);
  st.nightLevel = Math.max(st.nightLevel | 0, R.lv);
  const first3 = R.lv === 3 && !st.nightDone;
  if (R.lv === 3) { st.nightDone = true; st.nightSeen = true; }
  return { pay, stars: nightStars(R), emblem: first3 ? 'שומר הלשכה' : null };
}
/** opens for one who finished station 2 at level ג (§14.2) */
export const nightOpen = (woodDone3) => !!woodDone3;
/** the carry: let go past GO (or LAND, a little short still lands) → the side; else back onto the trestles */
export const carryEnd = (dx) => (dx >= NIGHT.LAND ? 'clean' : dx <= -NIGHT.LAND ? 'out' : null);
