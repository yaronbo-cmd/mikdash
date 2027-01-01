/* ── tzevet-7 (24.12.2026) ── dmuyot/tnuot.js — THE WORKERS' ACTS, cut from the clips we already own (agent 3, 03-tnua.md table 1b).
 * The raw clips do not close (a jump at every repeat), the rope man stands upright, the stairs lift a man 2.5 amot into the air, and
 * Idle is a crouch. Each new clip is sampled 15 times a second from a short piece of an old one, there and back or round.
 *   t-stand   a man at rest, upright · t-blow a slow lift, a fast blow, a rest · t-haul leaning into a load, walking · t-tug hand over hand
 *   t-tread   steps in place (the rise taken out) · t-load a load on the back · t-bent work low before him · t-sit, t-knee, t-ash (on his
 *   knees, hands out) · t-greet a bow standing · t-bless both hands up · t-sign "here!" · t-blow-horn
 * ?tnuot=0 = as before. */
import * as THREE from 'three';

export const TNUOT = (() => { try { return !/[?&#]tnuot=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
const FPS = 15, ez = (u) => u * u * (3 - 2 * u);
/** a clip from `src`: at each moment t of 0 … dur the pose of src at time f(t) */
function sample(name, src, dur, f, fix) {
  const n = Math.max(2, Math.round(dur * FPS) + 1), T = new Float32Array(n), S = new Float32Array(n);
  for (let i = 0; i < n; i++) { T[i] = dur * i / (n - 1); S[i] = Math.max(0, Math.min(src.duration, f(T[i]))); }
  const tracks = [];
  for (const t of src.tracks) {
    const k = t.getValueSize(), I = t.createInterpolant(), V = new Float32Array(n * k);
    for (let i = 0; i < n; i++) { const r = I.evaluate(S[i]); for (let c = 0; c < k; c++) V[i * k + c] = r[c]; }
    if (fix) fix(t, V, T, S, k);
    tracks.push(t instanceof THREE.QuaternionKeyframeTrack ? new THREE.QuaternionKeyframeTrack(t.name, T, V) : new THREE.VectorKeyframeTrack(t.name, T, V));
  }
  return new THREE.AnimationClip(name, dur, tracks);
}
/** there and back between a and b, slowly, in `dur` */
const swing = (a, b, dur) => (t) => a + (b - a) * (0.5 - 0.5 * Math.cos(t / dur * Math.PI * 2));
/** round and round from a to b; the last 0.2 s melts into the first pose, so that the seam is not seen */
function round(name, src, a, b, fix) {
  const c = sample(name, src, b - a, (t) => a + t, fix), q = new THREE.Quaternion(), p = new THREE.Quaternion();
  for (const t of c.tracks) { const k = t.getValueSize(), v = t.values, n = t.times.length, m = 4;
    for (let i = n - m; i < n; i++) { const u = ez((i - (n - m - 1)) / m);
      if (k === 4) { q.fromArray(v, i * 4); p.fromArray(v, 0); q.slerp(p, u).toArray(v, i * 4); } else for (let j = 0; j < k; j++) v[i * k + j] += (v[j] - v[i * k + j]) * u; } }
  return c;
}
/** adds the cut clips to a figure's own ({ name → clip }); an animal has none of the sources and stays as it is */
export function cutActs(C) {
  if (!TNUOT) return C;
  const H = C.Heavy_Hammer_Swing, P = C.Push_and_Walk_Forward, R = C.Rope_Pull_Lean_Back, U = C.Walk_Up_Stairs, B = C.Back_Carry_Shoulder, K = C.Kneel_Both_Knees, F = C.Full_Prostration, V = C.Victory_Cheer;
  const M = C.Male_Bend_Over_Pick_Up, W = C.Female_Bend_Over_Pick_Up_Inspect, put = (c) => { C[c.name] = c; };
  try {
    if (M && M.duration > 7) put(sample('t-stand', M, 4, swing(5.8, 7.0, 4))); else if (R) put(sample('t-stand', R, 4, swing(0, 0.25, 4)));
    if (H) put(sample('t-blow', H, 1.8, (t) => (t < 0.9 ? 1.72 - 0.54 * ez(t / 0.9) : t < 1.0 ? 1.18 : t < 1.3 ? 1.18 + 0.54 * Math.pow((t - 1.0) / 0.3, 2) : 1.72)));
    if (P) put(round('t-haul', P, 3.03, 4.83));
    if (R) put(sample('t-tug', R, 2.2, (t) => (t < 0.7 ? 0.57 + 0.9 * ez(t / 0.7) : t < 1.2 ? 1.47 : 1.47 - 0.9 * ez((t - 1.2) / 1.0)))), put(sample('t-horn', R, 3, swing(2.86, 2.94, 3)));
    if (U) put(round('t-tread', U, 0.17, 1.17, (t, v, T, S, k) => {   // the clip climbs by itself: the hips' own rise is taken out
      if (!/Hips\.position$/.test(t.name)) return;
      const y0 = t.values[1], y1 = t.values[t.values.length - 2], per = (y1 - y0) / U.duration; for (let i = 0; i < T.length; i++) v[i * k + 1] -= per * S[i]; }));
    if (B) put(round('t-load', B, 0.9, 2.4));
    if (M || W) put(sample('t-bent', M || W, 2, swing(1.0, 1.25, 2)));
    if (K) put(sample('t-sit', K, 4, swing(1.31, 1.4, 4))), put(sample('t-knee', K, 2.4, swing(2.3, 2.9, 2.4)));
    if (F) put(sample('t-greet', F, 3, swing(0.26, 0.31, 3))), put(sample('t-ash', F, 2, swing(0.9, 1.0, 2)));
    if (V) put(sample('t-bless', V, 4, swing(1.3, 1.37, 4))), put(sample('t-sign', V, 3, swing(4.0, 5.3, 3)));
  } catch (e) { console.warn('[tnuot]', e && e.message); }
  return C;
}
/** act → the cut clip that plays it (before the raw ones of ACTS) */
export const CUT = Object.freeze({
  idle: 't-stand', hammer: 't-blow', dig: 't-blow', push: 't-haul', pull: 't-tug', climb: 't-tread', carry: 't-load',
  kneel: 't-knee', bent: 't-bent', sit: 't-sit', sweep: 't-ash', greet: 't-greet', bless: 't-bless', signal: 't-sign', horn: 't-horn',
  point: 't-sign', grind: 't-bent', 'bent work': 't-bent',   // ── bamai-9 ──
});
/** how far back the whole man leans about his heels in an act (radians) */
export const LEAN = Object.freeze({ pull: -0.27 });
/** the hands of an act: how far the fingers close [right, left] */
export const FIST = Object.freeze({ hammer: [1, 0.35], dig: [1, 1], pull: [1, 1], carry: [0.9, 0.9], horn: [0.8, 0.8] });
