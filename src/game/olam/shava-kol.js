/* ── maavar-shava (29.12.2026) ── olam/shava-kol.js — THE SCORE of "the light of each one" (maavar-shava.js): written to the picture.
 * Four worlds in one tune (D–A–Bb–A, F–E–D): the stars, a harp that is hung on a willow, the feet of forty-two thousand, and the House.
 * Skin drums, a harp, strings, voices, water; nothing of iron is heard in the House (1 Kings 6:7). T = the film's moments, in seconds. */
import { kelim, mix, hz, nagan } from './kol-kelim.js';

const B = 0.6;   // (one beat; the road and the building are all on it)
const ROAD = 27.0, HIT = 60.0;
export const T = Object.freeze({ B, FALL: 3.2, HOUSE: 6.6, BURN: 11.4, BAVEL: 16.6, ONE: 23.4, ROAD, RISE: 33.6, ALL: 41.4, BUILD: 41.4, DONE: 52.2, CHILD: 53.4, LIGHT: 56.4, HIT, H2: 63.6, H3: 67.2, LEN: 73.5 });

export function events(C, out) {
  const { B: U, filt, held, osc, drum, tap, boom, pluck, strings, voices, rise, water } = kelim(C, out);
  const L = [], on = (t, f) => L.push({ t, f }), D = [62, 69, 70, 69, 65, 64, 62];
  // ── the stars: one held fifth, and grains of the harp from very high
  on(0.1, (a) => { strings(a, a + 6.6, [50, 57], 0.012, 0.05, 900, 2, 0.4); });
  for (let i = 0; i < 9; i++) on(0.5 + i * 0.42, (a) => pluck(a, [86, 93, 89, 98, 91, 86, 96, 93, 101][i], 0.05, 1.6));
  on(T.FALL, (a) => rise(a, a + T.HOUSE - T.FALL, 0.55)); for (let i = 0; i < 40; i++) on(T.FALL + 0.3 + 3 * Math.pow(i / 40, 0.75), (a) => pluck(a, 98 - Math.round(i * 0.9) + [0, 3, 7][i % 3], 0.035 + 0.0014 * i, 0.9));
  // ── the first House: warm, wide
  on(T.HOUSE, (a) => { boom(a, 0.95, 3); voices(a, a + 4.9, [50, 57, 62, 66], 0.03, 0.045, 0.4, 0.8); strings(a, a + 4.9, [38, 50, 57, 62, 66], 0.05, 0.05, 2400, 0.1, 0.6); });
  [62, 69, 74, 78, 81, 78, 74, 69].forEach((m, i) => on(T.HOUSE + 0.3 + i * B, (a) => { pluck(a, m, 0.2, 2.4); pluck(a, m + 12, 0.06, 1.6); }));
  // ── it burns: the third falls, one voice alone
  on(T.BURN - 0.05, (a) => { boom(a, 0.8, 2.8); strings(a, a + 5.2, [38, 45, 53, 56], 0.055, 0.02, 1500, 0.2, 1.4); rise(a, a + 2.6, 0.3); });
  [[0.3, 77, 1.5], [1.7, 76, 0.8], [2.4, 74, 0.8], [3.1, 70, 0.9], [3.9, 69, 1.6]].forEach(([d, m, l]) => on(T.BURN + d, (a) => voices(a, a + l, [m - 12, m], 0.03, 0.03, 0.18, 0.4)));
  for (let i = 0; i < 7; i++) on(T.BURN + 0.6 + i * 0.6, (a) => drum(a, 0.42 - i * 0.05, 58, 0.7));
  // ── the rivers of Babylon: water, and a harp that nobody plays
  on(T.BAVEL - 0.8, (a) => { water(a, a + 10.6, 0.035, 0.02, 900); strings(a, a + 7.4, [38, 45, 50], 0.022, 0.018, 520, 1.5, 0.8); });
  D.forEach((m, i) => on(T.BAVEL + 0.4 + [0, 0.9, 1.5, 2.1, 3.0, 3.9, 4.8][i], (a) => { pluck(a, m, 0.3, 3); pluck(a, m - 12, 0.1, 3); }));
  // ── one rises. Then a second, a third
  on(T.ONE, (a) => { drum(a, 0.7, 62, 0.8); pluck(a, 74, 0.22, 3); voices(a + 0.1, a + 3.4, [62], 0.006, 0.035, 1, 0.3); });
  [[2.6, 76], [2.75, 77], [2.9, 79], [3.0, 81], [3.1, 82], [3.25, 84], [3.4, 86], [3.5, 88]].forEach(([d, m], i) => on(T.ONE + d, (a) => { drum(a, 0.4 + i * 0.05, i % 2 ? 84 : 66, 0.35); pluck(a, m, 0.16, 1.6); }));
  // ── the road: the feet of the multitude, and the tune goes up from hand to hand
  const CH = [[38, 50, 57, 65], [46, 53, 58, 65], [41, 53, 57, 60], [48, 55, 60, 64]], n = Math.round((T.ALL - ROAD) / B);
  for (let i = 0; i < n; i++) { const k = i / n, t = ROAD + i * B, c = CH[(i >> 2) % 4];
    on(t, (a) => { drum(a, mix(0.6, 1, k), i % 2 ? 84 : 60, 0.42); tap(a, mix(0.14, 0.3, k)); if (i % 4 === 0) { boom(a, mix(0.45, 0.8, k), 1.6); strings(a, a + B * 4 + 0.1, c, mix(0.03, 0.055, k), mix(0.035, 0.06, k), mix(900, 3400, k)); if (i >= 8) voices(a, a + B * 4 + 0.1, c.slice(1).map((m) => m + (i >= 16 ? 12 : 0)), mix(0.014, 0.03, k), mix(0.018, 0.036, k)); } });
    on(t + B / 2, (a) => { tap(a, mix(0.18, 0.4, k)); if (k > 0.4) drum(a, 0.4 * k, 110, 0.2); }); if (i > 5) for (const q of [0.25, 0.75]) on(t + B * q, (a) => tap(a, mix(0.05, 0.24, k)));
    for (let q = 0; q < 4; q++) on(t + (B * q) / 4, (a) => pluck(a, c[[1, 2, 3, 2][q]] + 12 + (q === 3 && i % 2 ? 12 : 0), mix(0.05, 0.13, k), 0.7)); }
  [[0, 74], [2, 81], [4, 82], [5, 81], [6, 77], [7, 76], [8, 74], [12, 81], [14, 84], [16, 86], [18, 85], [20, 86], [22, 89]].forEach(([b, m], i) => on(ROAD + b * B + 0.001, (a) => { const v = held(filt('lowpass', 3200, 0.4, U.str), a, a + B * 1.9, 0.05, 0.04, 0.05, 0.25); for (const d of [-6, 6]) osc('sawtooth', hz(m), v, a, a + B * 2, d); pluck(a, m, 0.12, 1.2); }));
  on(T.ALL - 2.4, (a) => rise(a, a + 2.4, 0.6));
  // ── the building: the same feet, twice as fast; every bar a step higher
  const m2 = Math.round((T.DONE - T.BUILD) / B), G = [[38, 50, 57, 62, 65], [40, 52, 55, 59, 64], [41, 53, 57, 60, 65], [43, 55, 58, 62, 67], [45, 57, 61, 64, 69]];
  for (let i = 0; i < m2; i++) { const k = i / m2, t = T.BUILD + i * B, c = G[Math.min(4, i >> 2)];
    on(t, (a) => { drum(a, 1, i % 2 ? 88 : 60, 0.4); if (i % 4 === 0) { boom(a, 0.9, 1.8); strings(a, a + B * 4 + 0.1, c, 0.055, 0.07, mix(2600, 5200, k)); voices(a, a + B * 4 + 0.1, c.slice(2).map((m) => m + 12), 0.03, 0.042); } });
    for (const q of [0.25, 0.5, 0.75]) on(t + B * q, (a) => { drum(a, q === 0.5 ? 0.62 : 0.34, 112, 0.18); tap(a, 0.3); });
    for (let q = 0; q < 8; q++) on(t + (B * q) / 8, (a) => pluck(a, c[1 + (q % 4)] + 12 * (1 + (q > 3)) , mix(0.06, 0.12, k), 0.5)); }
  on(T.DONE - 3.6, (a) => rise(a, a + 3.6, 0.85)); on(T.DONE, (a) => boom(a, 1.1, 3.4));
  // ── asleep. One is missing: a heart
  on(T.DONE + 0.5, (a) => strings(a, a + 7, [74, 81], 0.004, 0.016, 2600, 1.4, 0.2));
  for (const [t, g] of [[54.0, 0.4], [55.2, 0.45], [56.4, 0.55], [57.3, 0.6], [58.1, 0.7], [58.7, 0.8], [59.15, 0.9], [59.5, 1], [59.75, 1]]) on(t, (a) => { boom(a, g, 0.7); drum(a + 0.13, g * 0.6, 64, 0.3); });
  [62, 69, 70, 69].forEach((m, i) => on(54.3 + i * 0.6, (a) => pluck(a, m + 12, 0.16, 2.6)));
  on(T.LIGHT, (a) => { rise(a, a + 3.58, 0.8); for (const m of [50, 57, 62, 69]) { const v = held(filt('lowpass', 2600, 0.4, U.str), a, a + 3.55, 0.004, 0.06, 0.4, 0.03), o = osc('sawtooth', hz(m), v, a, a + 3.6); o.frequency.setValueAtTime(hz(m), a); o.frequency.exponentialRampToValueAtTime(hz(m + 12), a + 3.55); } });
  for (let i = 0; i < 24; i++) on(58.5 + i * 0.062, (a) => drum(a, 0.1 + 0.03 * i, 96, 0.14));
  // ── D major. Three waves: the House, the sparks, the city; and the last blow
  const P = [[HIT, [38, 50, 57, 62, 66], 74], [HIT + 1.8, [43, 50, 59, 62, 67], 79], [T.H2, [47, 54, 59, 62, 66], 78], [T.H2 + 1.8, [45, 52, 57, 64, 69], 81], [T.H3, [43, 55, 59, 62, 67], 83], [T.H3 + 1.2, [45, 57, 61, 64, 69], 85], [T.H3 + 2.4, [38, 50, 57, 62, 66, 74], 86], [T.H3 + 4.2, [38, 50, 57, 62, 69, 74, 78], 90]];
  P.forEach(([t, c, top], i) => { const last = i === 7, end = last ? 2.1 : P[i + 1][0] - t, k = i / 7; on(t, (a) => { boom(a, last ? 1.5 : 1.1, last ? 3.4 : 2.2); strings(a, a + end + 0.1, c, 0.055, mix(0.06, 0.08, k), mix(2800, 6000, k), 0.05, last ? 2 : 0.3); voices(a, a + end + 0.1, [...c.slice(2), top], 0.04, mix(0.045, 0.06, k), 0.08, last ? 2.2 : 0.3); pluck(a, top, 0.3, 2.4); }); });
  for (let t = HIT + B / 2, i = 1; t < T.H3 + 4.15; t += B / 2, i++) { const k = (t - HIT) / 11.4; on(t, (a) => { drum(a, i % 2 ? mix(0.35, 0.6, k) : mix(0.7, 1, k), i % 4 === 2 ? 88 : i % 2 ? 112 : 60, 0.34); tap(a, mix(0.2, 0.4, k)); }); on(t, (a) => pluck(a, [74, 78, 81, 86, 90, 86, 81, 78][i % 8], 0.13, 0.9)); on(t - B / 4, (a) => pluck(a, [81, 86, 90, 93][i % 4], 0.07, 0.6)); }
  for (const t of [HIT, T.H2, T.H3]) for (let i = 0; i < 24; i++) on(t + 0.1 + i * 0.045, (a) => pluck(a, 78 + [0, 3, 8, 12, 15, 20][i % 6], 0.09 * (1 - i / 32), 1.3));
  on(T.H3 - 1.6, (a) => rise(a, a + 1.6, 0.6)); on(T.H3 + 0.6, (a) => rise(a, a + 1.8, 0.8)); on(T.H3 + 2.8, (a) => rise(a, a + 1.4, 0.8)); for (const u of [T.H3 + 1.2, T.H3 + 3]) for (let i = 0; i < 24; i++) on(u + i * 0.05, (a) => drum(a, 0.1 + 0.03 * i, 70, 0.16));
  return L.sort((a, b) => a.t - b.t);
}

export const score = nagan(events);
