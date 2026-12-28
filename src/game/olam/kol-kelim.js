/* ── maavar (28.12.2026) ── olam/kol-kelim.js — THE INSTRUMENTS of the films between the stages: skin drums, a harp, strings, voices, air and water, wood.
 * Nothing of iron is heard in the House (1 Kings 6:7).
 *   kelim(C, out) → the instruments; nagan(events) → score(sfx) → { pre(filmTime), end() }: each event is given to the sound card a quarter of a second ahead,
 * by the film's own clock, so that a slow phone never parts the drum from its picture. */
export const mix = (a, b, t) => a + (b - a) * t, hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

export function kelim(C, out) {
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
  // a drop into still water: the bubble's pitch goes up
  const drop = (at, m, g, d = 0.5) => { const f = hz(m), o = osc('sine', f, env(B.harp, at, g, 0.004, d), at, at + d + 0.1); o.frequency.setValueAtTime(f * 0.72, at); o.frequency.exponentialRampToValueAtTime(f * 1.12, at + 0.07); hiss(filt('bandpass', f * 3.2, 3, env(B.air, at, g * 0.4, 0.002, 0.05)), at, at + 0.1); };
  const water = (at, end, g0, g1, f = 1500) => { for (const [k, q] of [[1, 0.5], [2.1, 1.2]]) hiss(filt('bandpass', f * k, q, held(B.air, at, end, g0 / k, g1 / k, 0.5, 0.35)), at, end + 0.05); };
  // wood on wood: the wheel's creak, and a mallet's knock
  const creak = (at, d, g) => { const o = osc('sawtooth', 62, filt('bandpass', 520, 7, held(B.drum, at, at + d, g, g * 0.6, d * 0.3, d * 0.4)), at, at + d + 0.05), l = C.createOscillator(), lg = C.createGain(); o.frequency.setValueAtTime(48, at); o.frequency.linearRampToValueAtTime(83, at + d); l.type = 'square'; l.frequency.value = 17; lg.gain.value = 13; l.connect(lg); lg.connect(o.frequency); l.start(at); l.stop(at + d + 0.05); };
  const knock = (at, g, f = 340) => { osc('sine', f, env(B.drum, at, g, 0.002, 0.11), at, at + 0.2); osc('sine', f * 2.4, env(B.drum, at, g * 0.4, 0.002, 0.05), at, at + 0.1); hiss(filt('bandpass', f * 4, 1.4, env(B.drum, at, g * 0.3, 0.001, 0.03)), at, at + 0.06); };
  return { B, filt, env, held, osc, hiss, drum, tap, boom, pluck, strings, voices, rise, drop, water, creak, knock };
}

export const nagan = (events) => function score(sfx) {
  let C = null; try { C = sfx && sfx.context; } catch (e) { C = null; } if (!C || !C.createGain) return { pre() {}, end() {} };
  try { C.resume && C.resume(); } catch (e) { /* */ }
  const muted = () => { try { return !!(sfx.muted === true || (typeof sfx.muted === 'function' && sfx.muted())); } catch (e) { return false; } }, out = C.createGain(), cap = C.createDynamicsCompressor(); cap.threshold.value = -9; cap.ratio.value = 5; cap.attack.value = 0.004; cap.release.value = 0.2; out.gain.value = muted() ? 0 : 0.5; out.connect(cap); cap.connect(C.__bhOut || C.destination);
  const L = events(C, out); let i = 0, dead = false;
  return { pre(t) { if (dead) return; const now = C.currentTime; out.gain.setTargetAtTime(muted() ? 0 : 0.5, now, 0.1); while (i < L.length && L[i].t < t + 0.25) { if (L[i].t > t - 0.15) try { L[i].f(now + Math.max(0.005, L[i].t - t)); } catch (e) { /* */ } i++; } },
    end() { if (dead) return; dead = true; try { out.gain.setTargetAtTime(0, C.currentTime, 0.25); setTimeout(() => { try { out.disconnect(); cap.disconnect(); } catch (e) { /* */ } }, 1800); } catch (e) { /* */ } } };
};
