/* ── maavar (28.12.2026) ── olam/rei-kol.js — THE SCORE of "the mirror" (maavar-rei.js), beat by beat at 96 to the minute.
 * The laver's own wood, a drop, and twelve notes of water, one to every spout; a dance; a bar of nothing at all; then every stone that lands is a drum. */
import { kelim, mix, nagan } from './kol-kelim.js';

const BEAT = 0.625;
const O = ({ BEAT, DROP: 2.5, JET: Array.from({ length: 12 }, (_, i) => 2.5 + i * BEAT), RUN: 10, STILL: 15, DIVE: 17.3, CROSS: 18.75, STEP: Array.from({ length: 12 }, (_, i) => 18.95 + i * 0.0875), GROUP: [20, 21.25, 22.5, 23.75, 25, 26.25], BEAM: [27.5, 28.125, 28.75, 29.375, 30], ALL: 30.2, SUN: 32.5, BACK: 35, STONE: 36.875, WORD: [38.75, 40, 41.25, 42.5, 43.75, 45], PEAK: 45, CALL: 48.125, LEN: 52.2 });   // (the score's own clock)
export const SLOW = 5 * BEAT, sh = (t) => t + SLOW;   // (29.12: the drop's blow on the water has five beats of its own, and everything after it moves on)
export const T = Object.freeze(Object.fromEntries(Object.entries(O).map(([k, v]) => [k, k === 'BEAT' || k === 'DROP' ? v : Array.isArray(v) ? v.map(sh) : sh(v)])));

export function events(C, out) {
  const { drum, tap, boom, pluck, strings, voices, rise, drop, water, creak, knock } = kelim(C, out), L = [], on = (t, f) => L.push({ t: t >= 2.49 ? sh(t) : t, f }), at = (t, f) => L.push({ t, f }), B = BEAT;
  // ── the wood's voice ("the wood that ben Katin made a wheel for the laver", Tamid 1:4), and one drop
  on(0.15, (a) => { creak(a, 0.95, 0.5); strings(a, a + 2.6, [38, 45], 0.012, 0.03, 420, 1, 0.5); }); on(1.35, (a) => { creak(a, 0.6, 0.35); knock(a + 0.62, 0.3, 250); });
  // ── the blow: the drop, the hollow under it, the pillar that leaps back, and the droplet that falls again (each ring a softer note, further away)
  at(O.DROP, (a) => { drop(a, 62, 0.6, 1.4); boom(a, 0.5, 2.2); pluck(a, 74, 0.2, 2.6); strings(a, a + 3.1, [38, 50, 57], 0.008, 0.03, 900, 0.9, 0.3); water(a, a + 0.5, 0.02, 0.004, 2600); });
  at(O.DROP + 1.0, (a) => { pluck(a, 81, 0.12, 1.8); }); at(O.DROP + 1.86, (a) => { drop(a, 74, 0.4, 1.1); boom(a, 0.22, 1.2); }); at(O.DROP + 2.61, (a) => { drop(a, 86, 0.16, 0.9); }); [57, 62, 65, 69, 74, 77].forEach((m, i) => at(O.DROP + 0.3 + i * 0.3125, (a) => pluck(a, m, 0.09 - i * 0.008, 1.8)));
  // ── twelve spouts, a note to each; they stay, and the pattern grows by itself
  const JN = [50, 57, 62, 65, 69, 72, 74, 77, 81, 84, 86, 89], RIFF = [0, 2, 4, 2, 5, 4, 2, 1];
  O.JET.forEach((t, i) => { const k = i / 11; on(t, (a) => { drop(a, JN[i], 0.42); pluck(a, JN[i], 0.24, 2.2); drum(a, i % 4 ? 0.28 + 0.2 * k : 0.62, i % 4 ? 88 : 60, 0.4); water(a, a + (10.6 - t) , 0.012, 0.02, 900 + i * 160); });
    on(t + B / 2, (a) => { knock(a, 0.12 + 0.1 * k, i % 2 ? 420 : 340); if (i > 3) pluck(a, JN[(i * 5) % (i + 1)] + 12, 0.08, 0.7); });
    if (i > 5) for (const q of [0.25, 0.75]) on(t + B * q, (a) => { tap(a, 0.05 + 0.09 * k); if (i > 7) pluck(a, JN[RIFF[(i + q * 4) & 7]] + 24, 0.045, 0.5); }); });
  on(5, (a) => strings(a, a + 5.1, [38, 45, 53], 0.015, 0.035, 700, 1.4, 0.4));
  // ── the dance: the water runs to the Ulam's foot
  const CH = [[38, 50, 57, 65], [46, 53, 58, 65]];
  CH.forEach((c, b) => on(O.RUN + b * 2.5, (a) => { strings(a, a + (b ? 2.42 : 2.55), c, 0.035, 0.05, 1500 + b * 700, 0.15, b ? 0.06 : 0.3); water(a, a + 2.45, 0.05, 0.06, 1300); boom(a, 0.55, 1.2); }));
  for (let i = 0; i < 32; i++) { const t = O.RUN + i * B / 4, c = CH[i >> 4], k = i / 31; on(t, (a) => { pluck(a, c[[0, 2, 3, 2, 1, 3, 2, 3][i & 7]] + (i & 1 ? 24 : 12), 0.1 + 0.07 * k, 0.8); if (i % 4 === 0) drum(a, i % 8 ? 0.45 : 0.65, i % 8 ? 88 : 62, 0.4); else tap(a, 0.06 + 0.16 * k); if (i % 8 === 3 || i % 8 === 6) drum(a, 0.3 + 0.15 * k, 112, 0.2); if (i % 4 === 2) knock(a, 0.16, 380); }); }
  on(13.4, (a) => rise(a, a + 1.6, 0.3));
  // ── nothing. One drop, and it is quiet
  on(O.STILL, (a) => { boom(a, 0.5, 1.4); drop(a, 74, 0.4, 1.2); }); on(16.25, (a) => { drop(a, 81, 0.12, 1); });
  // ── down through it, and the twelve steps
  on(O.DIVE, (a) => { rise(a, a + O.CROSS - O.DIVE, 0.85); strings(a, a + O.CROSS - O.DIVE, [50, 57, 62], 0.004, 0.07, 2400, 1.2, 0.04); });
  on(O.CROSS, (a) => { boom(a, 1.1, 2.4); strings(a, a + 1.35, [38, 50, 57, 64], 0.05, 0.04, 2600, 0.03, 0.3); voices(a, a + 1.35, [62, 69, 74], 0.03, 0.02, 0.1, 0.4); });
  O.STEP.forEach((t, i) => on(t, (a) => { drop(a, [62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81][i], 0.22, 0.4); pluck(a, [62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81][i], 0.2, 0.9); drum(a, 0.18 + i * 0.03, 96, 0.16); }));
  // ── the courses: one, one, two, four, eight, sixteen
  const G = [[38, 50, 57, 65], [38, 50, 58, 65], [36, 48, 55, 64], [41, 53, 60, 69], [43, 55, 62, 70], [45, 57, 64, 73]], N = [1, 1, 2, 4, 8, 16];
  O.GROUP.forEach((t, i) => { const k = i / 5, end = (O.GROUP[i + 1] || O.BEAM[0]) - t; on(t, (a) => { boom(a, mix(0.7, 1, k), 1.5); strings(a, a + end + 0.05, G[i], mix(0.03, 0.05, k), mix(0.04, 0.065, k), mix(1000, 3600, k), 0.05, 0.15); if (i > 1) voices(a, a + end + 0.05, G[i].slice(1).map((m) => m + 12), mix(0.01, 0.028, k), mix(0.014, 0.034, k), 0.15, 0.2); });
    for (let j = 1; j < N[i]; j++) on(t + j / N[i] * mix(0.62, 1.1, k), (a) => drum(a, 0.45, 70 + 40 * j / N[i], 0.25));
    const div = [2, 2, 4, 4, 4, 8][i], n = Math.round(end / B * div); for (let j = 0; j < n; j++) on(t + j * B / div, (a) => { pluck(a, G[i][[1, 3, 2, 3][j & 3]] + (j % 3 ? 12 : 24), mix(0.09, 0.14, k), 0.7); if (j % div) tap(a, mix(0.1, 0.24, k)); else if (j) drum(a, mix(0.45, 0.75, k), 84, 0.35); }); });
  // ── five beams of oak, five blows
  O.BEAM.forEach((t, i) => { const k = i / 4, r = [38, 41, 43, 45, 45][i]; on(t, (a) => { boom(a, mix(0.95, 1.25, k), 1.5); knock(a, 0.7, 190); knock(a + 0.02, 0.4, 280); strings(a, a + 0.6, [r, r + 12, r + 19, r + 24], 0.075, 0.03, mix(2600, 4800, k), 0.02, 0.35); voices(a, a + 0.6, [r + 24, r + 31, r + 36], mix(0.03, 0.045, k), 0.015, 0.04, 0.3); }); on(t + B / 2, (a) => { drum(a, 0.5, 96, 0.25); }); on(t + B * 0.75, (a) => drum(a, 0.6, 112, 0.2)); });
  // ── all the rest at once
  on(O.BEAM[4] + 0.1, (a) => { rise(a, a + 2.38, 1); strings(a, a + 2.38, [45, 57, 61, 64, 69], 0.03, 0.085, 5200, 0.4, 0.03); voices(a, a + 2.38, [57, 61, 64, 69, 73], 0.012, 0.05, 0.6, 0.03); });
  for (let i = 0; i < 38; i++) on(30.15 + i * 0.0615, (a) => { drum(a, 0.12 + i * 0.018, 74 + (i % 3) * 14, 0.2); if (i % 2 === 0) pluck(a, 57 + [0, 4, 7, 12, 16, 19, 24, 28][(i / 2) & 7] + 5 * (i >> 4), 0.12, 0.6); });
  // ── the sun: D major
  const S = [[O.SUN, [38, 50, 57, 62, 66], 78, 1.25], [O.SUN + 1.25, [43, 55, 59, 62, 67], 83, 1.3]];
  S.forEach(([t, c, top, d], i) => on(t, (a) => { boom(a, i ? 1 : 1.35, 2.6); strings(a, a + d, c, 0.06, 0.07, 5200, 0.03, i ? 0.7 : 0.12); strings(a, a + d, [top, top - 12], 0.07, 0.07, 5600, 0.05, i ? 0.7 : 0.12); voices(a, a + d + 0.1, [62, 66, 69, 74, 78].map((m) => m + (i ? 1 : 0) * 5), 0.045, 0.05, 0.06, i ? 0.8 : 0.2); }));
  for (let i = 1; i < 16; i++) on(O.SUN + i * B / 4, (a) => { pluck(a, 74 + [0, 4, 7, 12, 16, 12, 7, 4][i & 7], 0.12 * (1 - i / 22), 0.9); if (i % 4 === 0) drum(a, 0.7, 70, 0.4); else tap(a, 0.22 * (1 - i / 18)); });
  // ── back in the court: water, a high thread, a breath
  on(O.BACK, (a) => { drop(a, 86, 0.3, 1.2); strings(a, a + 1.38, [81, 86], 0.006, 0.02, 3200, 0.4, 0.03); water(a, a + 1.6, 0.012, 0.012, 1200); }); on(O.BACK + 0.625, (a) => drop(a, 81, 0.16, 1)); on(O.STONE - 0.75, (a) => rise(a, a + 0.74, 0.7)); for (let i = 0; i < 10; i++) on(O.STONE - 0.6 + i * 0.058, (a) => drum(a, 0.08 + 0.05 * i, 64, 0.16));
  // ── the first stone, and it lies there alone
  on(O.STONE, (a) => { boom(a, 1.7, 3); boom(a + 0.015, 0.9, 2); knock(a, 0.9, 130); strings(a, a + 1.95, [26, 38, 45, 50], 0.05, 0.03, 1400, 0.02, 0.2); });
  // ── the call (Haggai 1:8; ירון 29.12: "חלש מדי.. הקודם היה בו איזה קריאה לבניה"): six words, six blows, each on a higher step, and the drums fill the room between them
  const W = [[38, 50, 57, 62, 65], [41, 53, 57, 60, 65], [43, 55, 58, 62, 67], [46, 58, 62, 65, 70], [45, 57, 61, 64, 69]], TOP = [69, 72, 74, 77, 81];
  W.forEach((c, i) => { const k = i / 4, t = O.WORD[i], e = 1.25; on(t, (a) => { boom(a, mix(0.9, 1.35, k), 1.7); knock(a, 0.6, 180); strings(a, a + e + 0.04, c, mix(0.035, 0.06, k), mix(0.045, 0.085, k), mix(1500, 5200, k), 0.03, 0.06); voices(a, a + e + 0.04, c.slice(2).map((m) => m + 12), mix(0.02, 0.045, k), mix(0.028, 0.06, k), 0.05, 0.06); strings(a, a + e, [TOP[i], TOP[i] - 12], mix(0.03, 0.06, k), mix(0.035, 0.07, k), 5400, 0.04, 0.06); });
    const div = [2, 4, 4, 8, 8][i], n = 2 * div; for (let j = 1; j < n; j++) on(t + j * B / div, (a) => { if (j % div === 0) drum(a, mix(0.5, 0.85, k), 76, 0.4); else tap(a, mix(0.1, 0.24, k)); if (j % 2 === 0 || i > 2) drum(a, mix(0.16, 0.5, k) * (0.6 + 0.4 * j / n), 92 + (j % 3) * 14, 0.18); pluck(a, c[1 + (j % 4)] + (j % 3 ? 12 : 24), mix(0.08, 0.14, k), 0.6); }); });
  on(O.WORD[4] + 0.02, (a) => rise(a, a + 1.2, 1.1));
  // ── "the House": it stands. D major, wide open; then once more on the call itself
  on(O.PEAK, (a) => { boom(a, 1.7, 3.4); boom(a + 0.02, 1, 2.4); strings(a, a + 1.9, [38, 50, 57, 62, 66], 0.075, 0.07, 5600, 0.02, 0.1); strings(a, a + 1.9, [78, 66, 81], 0.08, 0.07, 6000, 0.03, 0.1); voices(a, a + 1.95, [62, 66, 69, 74, 78, 81], 0.06, 0.06, 0.04, 0.1); });
  on(O.PEAK + 1.875, (a) => { boom(a, 1, 1.8); strings(a, a + 1.27, [43, 55, 59, 62, 67], 0.055, 0.075, 5200, 0.03, 0.05); strings(a, a + 1.27, [83, 71], 0.06, 0.08, 5600, 0.03, 0.05); voices(a, a + 1.27, [62, 67, 71, 74, 79], 0.045, 0.06, 0.05, 0.05); });
  for (let i = 1; i < 20; i++) on(O.PEAK + i * B / 4, (a) => { pluck(a, 74 + [0, 4, 7, 12, 16, 19, 16, 12][i & 7], 0.13, 0.9); if (i % 4 === 0) drum(a, 0.75, 70, 0.4); else tap(a, 0.2); if (i > 11) drum(a, 0.2 + (i - 11) * 0.06, 80 + (i % 3) * 14, 0.2); });
  on(O.CALL, (a) => { boom(a, 1.8, 3.6); knock(a, 0.9, 130); strings(a, a + 3.3, [26, 38, 50, 57, 62, 66, 69, 74], 0.08, 0.055, 5600, 0.02, 2.2); strings(a, a + 3.3, [86, 81, 78], 0.065, 0.05, 6000, 0.04, 2.2); voices(a, a + 3.3, [62, 66, 69, 74, 78, 81, 86], 0.055, 0.05, 0.05, 2.2); [62, 66, 69, 74, 78, 81, 86, 90].forEach((m, i) => pluck(a + 0.08 + i * 0.08, m, 0.17, 2.6)); }); for (const q of [2, 3, 4]) on(O.CALL + q * B / 2, (a) => drum(a, 0.8 - q * 0.12, 66, 0.5));
  return L.sort((a, b) => a.t - b.t);
}
export const score = nagan(events);
