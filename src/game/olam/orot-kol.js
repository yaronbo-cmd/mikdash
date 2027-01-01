/* ── maavar (28.12.2026) ── olam/orot-kol.js — THE SCORE of "twenty-four lights" (maavar-orot.js): written to the picture, beat by beat.
 * ירון 28.12: "יותר קצבי… מהפנט… ושכל סרטון יהיה סוף כזה עם קרשנדו." Every light is a drum and a note of a rising scale, the beats draw closer and closer;
 * then almost nothing, a heart; and from the heart the whole crescendo. Skin drums, strings, a harp and voices; nothing of iron is heard in the House (1 Kings 6:7).
 *   T = the film's moments (seconds); events(C, out) → [{ t, f(at) }]; score(sfx) → { pre(filmTime), end() }: each event is given to the sound card a quarter
 * of a second ahead, by the film's own clock, so that a slow phone never parts the drum from its light. */
import { kelim, mix, hz, nagan } from './kol-kelim.js';

const POST = [4.8]; for (let i = 0; i < 23; i++) POST.push(+(POST[i] + mix(0.76, 0.40, Math.pow(i / 22, 0.85))).toFixed(3));
const PULSE = [20.0, 20.8, 21.5, 22.1, 22.6, 23.0, 23.3, 23.52, 23.7];
export const T = Object.freeze({ POST, LAST: POST[23], PULSE, HIT: 23.9, BURST: 27.1, OUT: 28.0, FINAL: 32.8, LEN: 37 });

export function events(C, out) {
  const { B, filt, held, osc, drum, tap, boom, pluck, strings, voices, rise } = kelim(C, out);
  const L = [], on = (t, f) => L.push({ t, f });
  // ── the night: a low fifth, his steps, and a few strings of the harp
  on(0.1, (a) => { strings(a, a + 5.2, [38, 45], 0.03, 0.05, 420, 1.6, 0.8); });
  for (let i = 0; i < 7; i++) on(0.7 + i * 0.58, (a) => { tap(a, 0.10); if (i % 2 === 0) pluck(a, [62, 65, 69, 67][i / 2], 0.10); });
  on(3.6, (a) => rise(a, a + 1.2, 0.16));
  // ── the twenty-four lights
  const SC = [0, 2, 3, 5, 7, 9, 10], up = (i) => 50 + 12 * Math.floor(i / 7) + SC[i % 7], CH = [[38, 50, 57, 65], [46, 53, 58, 65], [41, 53, 57, 60], [48, 55, 60, 64], [43, 50, 58, 62], [45, 52, 57, 61]];
  POST.forEach((t, i) => { const k = i / 23, n = POST[i + 1] || t + 0.4, d = n - t, c = CH[Math.floor(i / 4)];
    on(t, (a) => { drum(a, mix(0.55, 0.95, k), i % 4 ? 84 : 62, 0.45); if (i % 4 === 0) boom(a, mix(0.35, 0.6, k), 1.3); pluck(a, up(i), mix(0.26, 0.3, k), 1.7); pluck(a, up(i) + 12, 0.09, 1.2); });
    on(t + d / 2, (a) => { tap(a, mix(0.16, 0.34, k)); pluck(a, c[1 + (i % 3)] + 12, mix(0.09, 0.15, k), 0.8); });
    if (i > 5) for (const q of [0.25, 0.75]) on(t + d * q, (a) => { tap(a, mix(0.05, 0.2, k)); if (i > 9) pluck(a, c[(i + (q > 0.5 ? 2 : 1)) % 4] + 24, mix(0.03, 0.09, k), 0.5); });
    if (i > 13) on(t + d * 0.75, (a) => drum(a, mix(0.2, 0.45, k), 112, 0.2));
    if (i % 4 === 0) { const end = (POST[i + 4] || T.LAST + 0.35) - t; on(t, (a) => { strings(a, a + end + 0.15, c, mix(0.02, 0.045, k), mix(0.03, 0.06, k), mix(600, 2600, k)); if (i > 11) voices(a, a + end + 0.15, c.slice(1), 0.012, mix(0.015, 0.03, k)); }); } });
  // ── almost nothing: one high thread, and a heart
  on(T.LAST + 0.35, (a) => { strings(a, a + 5.4, [81, 86], 0.004, 0.02, 3000, 0.9, 0.2); });
  PULSE.forEach((t, i) => on(t, (a) => { const k = i / 8; boom(a, mix(0.4, 0.9, k), mix(1.1, 0.4, k)); drum(a + 0.14, mix(0.2, 0.5, k), 66, 0.3); strings(a, a + 0.55, [38 + i, 45 + i, 50 + i], mix(0.03, 0.08, k), 0.02, mix(700, 3200, k), 0.03, 0.3); }));
  on(20.0, (a) => { rise(a, a + 3.9, 0.75); for (const m of [50, 57, 62]) { const v = held(filt('lowpass', 2200, 0.4, B.str), a, a + 3.88, 0.006, 0.07, 0.4, 0.03); const o = osc('sawtooth', hz(m), v, a, a + 3.95); o.frequency.setValueAtTime(hz(m), a); o.frequency.exponentialRampToValueAtTime(hz(m + 12), a + 3.85); } });
  for (let i = 0; i < 20; i++) on(22.6 + i * 0.065, (a) => drum(a, 0.12 + 0.03 * i, 96, 0.14));
  // ── the crescendo: D major. Three waves: the House, the city, and the last one
  const beat = 0.4, G1 = [[T.HIT, [38, 50, 57, 62, 66], 74], [T.HIT + 1.6, [43, 50, 59, 62, 67], 79], [T.BURST - 0.02, [45, 52, 57, 64, 69], 81], [T.OUT + 0.7, [47, 54, 59, 62, 66], 78], [T.OUT + 2.3, [43, 55, 59, 62, 67], 83], [T.OUT + 3.6, [45, 57, 61, 64, 69], 85], [T.FINAL, [26, 38, 50, 57, 62, 66, 69, 74], 86]];
  G1.forEach(([t, c, top], i) => { const last = i === 6, end = last ? 3.7 : G1[i + 1][0] - t, k = i / 6; on(t, (a) => { boom(a, last ? 1.5 : 1, last ? 3.4 : 2.2); strings(a, a + end + 0.1, c, 0.05, mix(0.055, 0.075, k), mix(2400, 5600, k), 0.05, last ? 3 : 0.25); strings(a, a + end + 0.1, [top, top - 12], 0.06, 0.075, 5200, 0.08, last ? 3 : 0.2); voices(a, a + end + 0.2, [...c.slice(-3), top - 12, top], mix(0.03, 0.045, k), mix(0.04, 0.06, k), 0.12, last ? 3 : 0.4); }); });
  for (let t = T.HIT + beat, i = 1; t < T.FINAL - 0.05; t += beat, i++) { const k = (t - T.HIT) / (T.FINAL - T.HIT); on(t, (a) => { drum(a, mix(0.5, 0.95, k), i % 2 ? 84 : 62, 0.4); }); on(t - beat / 2, (a) => { tap(a, mix(0.2, 0.4, k)); drum(a, mix(0.15, 0.4, k), 112, 0.18); }); for (const q of [0, 0.25, 0.5, 0.75]) on(t - beat * q, (a) => pluck(a, 62 + [0, 4, 7, 12, 16, 19, 24, 19][(i * 4 - q * 4) & 7], mix(0.07, 0.12, k), 0.7)); }
  for (let i = 0; i < 26; i++) on(T.BURST + i * 0.045, (a) => pluck(a, 74 + [0, 4, 7, 12, 16, 19][i % 6] + (i % 3 ? 0 : 12), 0.13 * (1 - i / 34), 1.4));   // (the sparks)
  on(T.BURST - 1.3, (a) => rise(a, a + 1.3, 0.4)); on(T.OUT + 0.2, (a) => rise(a, a + T.FINAL - T.OUT - 0.2, 0.8));
  for (let i = 0; i < 26; i++) on(T.FINAL - 1.3 + i * 0.05, (a) => drum(a, 0.1 + 0.028 * i, 70, 0.16));
  on(T.FINAL + 1.5, (a) => { [62, 66, 69, 74, 78, 81, 86].forEach((m, i) => pluck(a + i * 0.13, m, 0.13, 2.2)); });
  return L.sort((a, b) => a.t - b.t);
}

export const score = nagan(events);
