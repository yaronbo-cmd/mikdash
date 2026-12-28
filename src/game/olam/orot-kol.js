/* ── maavar (28.12.2026) ── olam/orot-kol.js — THE SCORE of "twenty-four lights" (maavar-orot.js): written to the picture, beat by beat.
 * ירון 28.12: "יותר קצבי… מהפנט… ושכל סרטון יהיה סוף כזה עם קרשנדו." Every light is a drum and a note of a rising scale, the beats draw closer and closer;
 * then almost nothing, a heart; and from the heart the whole crescendo. Skin drums, strings, a harp and voices; nothing of iron is heard in the House (1 Kings 6:7).
 *   T = the film's moments (seconds); events(C, out) → [{ t, f(at) }]; score(sfx) → { pre(filmTime), end() }: each event is given to the sound card a quarter
 * of a second ahead, by the film's own clock, so that a slow phone never parts the drum from its light. */
const mix = (a, b, t) => a + (b - a) * t, hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

const POST = [4.8]; for (let i = 0; i < 23; i++) POST.push(+(POST[i] + mix(0.76, 0.40, Math.pow(i / 22, 0.85))).toFixed(3));
const PULSE = [20.0, 20.8, 21.5, 22.1, 22.6, 23.0, 23.3, 23.52, 23.7];
export const T = Object.freeze({ POST, LAST: POST[23], PULSE, HIT: 23.9, BURST: 27.1, OUT: 28.0, FINAL: 32.8, LEN: 37 });

export function events(C, out) {
  const wet = C.createGain(); wet.gain.value = 0.5;
  { const n = Math.floor(C.sampleRate * 3.2), b = C.createBuffer(2, n, C.sampleRate); let s = 11; for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const t = i / n; d[i] = (s / 1073741823.5 - 1) * Math.pow(1 - t, 2.8) * Math.min(1, t / 0.005); } } const cv = C.createConvolver(), lp = C.createBiquadFilter(); cv.buffer = b; lp.frequency.value = 4600; wet.connect(cv); cv.connect(lp); lp.connect(out); }
  const noise = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); { const d = noise.getChannelData(0); let s = 5; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } }
  const bus = (g, w) => { const n = C.createGain(), q = C.createGain(); n.gain.value = g; q.gain.value = w; n.connect(out); n.connect(q); q.connect(wet); return n; }, B = { drum: bus(0.95, 0.35), harp: bus(0.8, 0.8), str: bus(0.5, 0.7), choir: bus(0.62, 0.9), air: bus(0.5, 0.6) };
  const filt = (type, f, q, dst) => { const b = C.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(dst); return b; };
  const env = (dst, at, g, a, d) => { const v = C.createGain(); v.gain.setValueAtTime(0.0001, at); v.gain.linearRampToValueAtTime(g, at + a); v.gain.exponentialRampToValueAtTime(0.0005, at + a + d); v.connect(dst); return v; };
  const held = (dst, at, end, g0, g1, a, r) => { const v = C.createGain(); v.gain.setValueAtTime(0.0001, at); v.gain.linearRampToValueAtTime(g0, at + a); v.gain.linearRampToValueAtTime(g1, Math.max(at + a, end - r)); v.gain.linearRampToValueAtTime(0.0001, end); v.connect(dst); return v; };
  const osc = (type, f, dst, at, end, det = 0) => { const o = C.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = det; o.connect(dst); o.start(at); o.stop(end); return o; };
  const hiss = (dst, at, end) => { const s = C.createBufferSource(); s.buffer = noise; s.loop = true; s.connect(dst); s.start(at, (at * 0.37) % 1.5); s.stop(end); return s; };
  // a skin drum: the skin's fall in pitch, and the hand upon it
  const drum = (at, g, f = 78, d = 0.5) => { const o = osc('sine', f * 1.9, env(B.drum, at, g, 0.003, d), at, at + d + 0.1); o.frequency.setValueAtTime(f * 1.9, at); o.frequency.exponentialRampToValueAtTime(f, at + 0.06); o.frequency.exponentialRampToValueAtTime(f * 0.82, at + d); hiss(filt('lowpass', 900 + f * 5, 0.4, env(B.drum, at, g * 0.45, 0.002, 0.07)), at, at + 0.15); };
  const tap = (at, g) => hiss(filt('bandpass', 1500, 0.9, env(B.drum, at, g, 0.002, 0.055)), at, at + 0.1);
  const boom = (at, g, d = 2.6) => { const o = osc('sine', 88, env(B.drum, at, g, 0.004, d), at, at + d + 0.1); o.frequency.setValueAtTime(88, at); o.frequency.exponentialRampToValueAtTime(38, at + 0.25); drum(at, g * 0.8, 58, 0.9); hiss(filt('lowpass', 1400, 0.3, env(B.air, at, g * 0.35, 0.004, 0.7)), at, at + 0.9); };
  const pluck = (at, m, g, d = 2) => { const f = hz(m), v = env(B.harp, at, g, 0.004, d), lp = filt('lowpass', Math.min(9500, f * 8), 0.5, v); lp.frequency.setValueAtTime(Math.min(9500, f * 8), at); lp.frequency.exponentialRampToValueAtTime(f * 1.5, at + 0.8); const h = C.createGain(); h.gain.value = 0.3; h.connect(lp); osc('triangle', f, lp, at, at + d + 0.1, -3); osc('triangle', f, lp, at, at + d + 0.1, 4); osc('sine', f * 2, h, at, at + d + 0.1); };
  const strings = (at, end, ms, g0, g1, bright, a = 0.25, r = 0.5) => { const lp = filt('lowpass', bright, 0.3, B.str); for (const m of ms) { const v = held(lp, at, end, g0, g1, a, r); for (const d of [-8, 1, 9]) osc('sawtooth', hz(m), v, at, end + 0.05, d); } };
  const chIn = C.createGain(); for (const [f, q, g] of [[640, 6, 1], [1060, 8, 0.55], [2500, 9, 0.24]]) { const v = C.createGain(); v.gain.value = g * 2.4; v.connect(B.choir); chIn.connect(filt('bandpass', f, q, v)); }
  const voices = (at, end, ms, g0, g1, a = 0.35, r = 0.7) => { for (const m of ms) { const v = held(chIn, at, end, g0, g1, a, r); for (const d of [-12, 2, 13]) { const o = osc('sawtooth', hz(m), v, at, end + 0.05, d), l = C.createOscillator(), lg = C.createGain(); l.frequency.value = 4.7 + d * 0.03; lg.gain.value = 7; l.connect(lg); lg.connect(o.detune); l.start(at); l.stop(end + 0.05); } } };
  const rise = (at, end, g) => { const v = C.createGain(), f = filt('bandpass', 300, 1.1, v); v.connect(B.air); v.gain.setValueAtTime(0.0001, at); v.gain.exponentialRampToValueAtTime(g, end - 0.04); v.gain.linearRampToValueAtTime(0.0001, end + 0.02); f.frequency.setValueAtTime(260, at); f.frequency.exponentialRampToValueAtTime(5200, end); hiss(f, at, end + 0.05); };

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

export function score(sfx) {
  let C = null; try { C = sfx && sfx.context; } catch (e) { C = null; } if (!C || !C.createGain) return { pre() {}, end() {} };
  try { C.resume && C.resume(); } catch (e) { /* */ }
  const muted = () => { try { return !!(sfx.muted === true || (typeof sfx.muted === 'function' && sfx.muted())); } catch (e) { return false; } }, out = C.createGain(), cap = C.createDynamicsCompressor(); cap.threshold.value = -9; cap.ratio.value = 5; cap.attack.value = 0.004; cap.release.value = 0.2; out.gain.value = muted() ? 0 : 0.5; out.connect(cap); cap.connect(C.__bhOut || C.destination);
  const L = events(C, out); let i = 0, dead = false;
  return { pre(t) { if (dead) return; const now = C.currentTime; out.gain.setTargetAtTime(muted() ? 0 : 0.5, now, 0.1); while (i < L.length && L[i].t < t + 0.25) { if (L[i].t > t - 0.15) try { L[i].f(now + Math.max(0.005, L[i].t - t)); } catch (e) { /* */ } i++; } },
    end() { if (dead) return; dead = true; try { out.gain.setTargetAtTime(0, C.currentTime, 0.25); setTimeout(() => { try { out.disconnect(); cap.disconnect(); } catch (e) { /* */ } }, 1800); } catch (e) { /* */ } } };
}
