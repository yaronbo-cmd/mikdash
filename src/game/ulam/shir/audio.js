/* ── u148 ── shir/audio.js — the sound of "שיר הלויים" (spec gal-3 §2.5, §2.6, §2.12.ג). No audio file: every sound is synthesized.
 *   bankJobs(seed)            → ~55 jobs, each renders one sound (plain Float32Arrays at 22,050 Hz; pure, runs in Node): the four
 *                               melody voices (review round 2: each lane taps its own instrument — kinor bowed, nevel plucked an
 *                               octave down, chalil breathy, tziltzal a short metallic bell an octave up; voiceOf(lane, midi)), the
 *                               low nevel of the accompaniment, the tof (dum, tak, ghost), the clap, the cymbal and the snapped
 *                               string. The view renders one a frame (§2.12.ז.11).
 *   renderAll(seed)           → every sound at once (the test: < 250 ms in Node, §6.1.11)
 *   accompEvents(chart, a, b) → the accompaniment between song times a and b (pure): verse 1 the nevel on the chord's root every half
 *                               bar and the tof; verse 2 + a second nevel in eighths and claps on 2 and 4; verse 3 the same (the
 *                               melody's variation is in the tiles); the tziltzal once at the start (Arakhin 2:5); the chalil in
 *                               songs 21–24 (Arakhin 2:3). The melody sounds only when the child taps, in the lane's voice.
 *   makeAudio(o)              → the live engine on its own AudioContext ({ latencyHint:'interactive' }, made in the tap on "נגן",
 *                               closed on the way out): prepare(), note(), play(), stopAll(), suspend(), resume(), close()
 *   mixOffline(chart, a, b, bank) → the same output chain in plain arrays (the peak test of §2.13.9)
 * The levels (fixed, §2.12.ג): melody 0.50, nevel 0.30, drums and claps 0.22, feedback 0.15. The buses go through a hard limiter
 * (§2.13.6: compressor −6 dB, knee 0, ratio 20, release 0.1, attack 0.001 per §2.13.9), the master gain 0.8, a hard clip at ±0.89.
 * ks(), drum(), cymbal(), mtof and the modes are copied from src/game/music.js (the source is untouched). */
import { rng } from '../gazit/model.js';

export const SR = 22050, LOOK = 0.3;
export const VOL = { mel: 0.50, nev: 0.30, drum: 0.22, fx: 0.15, master: 0.8 };
const MODES = {
  dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], freygish: [0, 1, 4, 5, 7, 8, 10], aeolian: [0, 2, 3, 5, 7, 8, 10], ionian: [0, 2, 4, 5, 7, 9, 11],
};
export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
export const degMidi = (mode, base, deg) => { const m = MODES[mode] || MODES.ionian, o = Math.floor(deg / 7), i = deg - o * 7; return base + 12 * o + m[i]; };

/* ── the instruments (copied from music.js) ── */
function ks(r, sr, midi, secs, bright, pp, t60) {   // Karplus–Strong: a plucked string
  const f = mtof(midi), N = Math.max(2, Math.round(sr / f + 0.5)), fAct = sr / (N - 0.5);
  const n = Math.floor(sr * secs), out = new Float32Array(n), d = new Float32Array(N), ex = new Float32Array(N);
  let lp = 0, m = 0, peak = 0;
  for (let i = 0; i < N; i++) { lp += ((r() * 2 - 1) - lp) * bright; ex[i] = lp; }
  const P = Math.max(1, Math.round(N * pp));
  for (let i = 0; i < N; i++) { d[i] = ex[i] - 0.85 * ex[(i - P + N) % N]; m += d[i]; }
  m /= N; for (let i = 0; i < N; i++) d[i] -= m;
  const loss = Math.pow(0.001, 1 / (t60 * fAct));
  for (let i = 0, j = 0; i < n; i++) {
    const a = d[j], b = d[j + 1 < N ? j + 1 : 0];
    out[i] = a; if (a > peak) peak = a; else if (-a > peak) peak = -a;
    d[j] = loss * 0.5 * (a + b);
    if (++j >= N) j = 0;
  }
  const fl = Math.floor(n * 0.1), g = 1 / (peak || 1);
  for (let i = 0; i < n; i++) out[i] *= g * (i >= n - fl ? (n - i) / fl : 1);
  return { a: out, f: fAct };
}
const norm = (out) => {
  let peak = 0; for (let i = 0; i < out.length; i++) if (Math.abs(out[i]) > peak) peak = Math.abs(out[i]);
  const n = out.length, fl = Math.floor(n * 0.1), g = 1 / (peak || 1);
  for (let i = 0; i < n; i++) out[i] *= g * (i >= n - fl ? (n - i) / fl : 1);
  return out;
};
function reson(sr, fc, bw) { const w = 2 * Math.PI * fc / sr, rr = Math.exp(-Math.PI * bw / sr); return { c1: 2 * rr * Math.cos(w), c2: -rr * rr, g: 1 - rr, y1: 0, y2: 0 }; }
const rstep = (R, x) => { const y = R.g * x + R.c1 * R.y1 + R.c2 * R.y2; R.y2 = R.y1; R.y1 = y; return y; };
function drum(r, sr, kind) {   // the tof: D dum, T tak, g a ghost stroke
  const secs = kind === 'D' ? 0.7 : kind === 'T' ? 0.28 : 0.14, n = Math.floor(sr * secs), out = new Float32Array(n);
  const R = reson(sr, kind === 'T' ? 1750 : 2500, (kind === 'T' ? 1750 : 2500) / 2.5);
  let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, nz = r() * 2 - 1;
    let v;
    if (kind === 'D') {
      ph += 2 * Math.PI * (56 + 60 * Math.exp(-t / 0.04)) / sr;
      lp += (nz - lp) * 0.25;
      v = Math.sin(ph) * Math.exp(-t / 0.2) + 0.45 * Math.sin(ph * 2.3) * Math.exp(-t / 0.06) + 0.3 * Math.sin(ph * 3.6) * Math.exp(-t / 0.03) + lp * 0.5 * Math.exp(-t / 0.012);
    } else {
      const y = rstep(R, nz);
      v = kind === 'T' ? y * 3 * Math.exp(-t / 0.035) + 0.35 * Math.sin(2 * Math.PI * 330 * t) * Math.exp(-t / 0.05) : y * 3 * Math.exp(-t / 0.02);
    }
    out[i] = v;
  }
  return norm(out);
}
function cymbal(r, sr) {   // the tziltzal (0.9 s here)
  const n = Math.floor(sr * 0.9), out = new Float32Array(n);
  const P = [[431, 0.7, 0.9], [1063, 0.8, 0.8], [1597, 0.6, 0.7], [2459, 0.55, 0.55], [3371, 0.5, 0.5], [4513, 0.42, 0.4], [6103, 0.32, 0.3], [7919, 0.25, 0.22], [9127, 0.18, 0.16]];
  const ph = P.map(() => r() * 6.283);
  let hp = 0, last = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, nz = r() * 2 - 1;
    hp = 0.6 * (hp + nz - last); last = nz;
    let v = hp * 0.6 * Math.exp(-t / 0.35) * (1 - Math.exp(-t / 0.002));
    for (let k = 0; k < P.length; k++) v += P[k][1] * Math.sin(ph[k] + 2 * Math.PI * P[k][0] * t * (1 + 0.002 * Math.sin(t * 7 + k))) * Math.exp(-t / P[k][2]);
    out[i] = v * (1 - Math.exp(-t / 0.001));
  }
  return norm(out);
}
// ── u148 ── ours: a clap (two noise bursts through a band) and a string let go (a falling pluck with a buzz)
function clap(r, sr) {
  const n = Math.floor(sr * 0.25), out = new Float32Array(n), R = reson(sr, 1400, 900);
  for (let i = 0; i < n; i++) { const t = i / sr, e = Math.exp(-t / 0.012) + 0.7 * Math.exp(-Math.max(0, t - 0.011) / 0.012) * (t > 0.011) + 0.5 * Math.exp(-Math.max(0, t - 0.022) / 0.05) * (t > 0.022); out[i] = rstep(R, r() * 2 - 1) * e; }
  return norm(out);
}
// ── review round 2: the four melody voices, one for each lane's instrument, told apart by ear even on a phone speaker:
//   kinor   bowed: a saw-like tone (harmonics 1/k), 45 ms swell, vibrato, a held sustain           — the written register
//   nevel   plucked: Karplus–Strong with a long ring (t60 4.5 s, 1.2 s kept)                     — an octave down
//   chalil  breathy: a near-sine, slow 110 ms attack, strong breath noise                        — the written register
//   tziltzal metallic: bell partials (1, 2.76, 5.40, 8.93) and a bright click, short (0.35 s)     — an octave up
function bowed(r, sr, midi) {
  const n = Math.floor(sr * 0.9), out = new Float32Array(n), f = mtof(midi), K = Math.max(1, Math.min(10, Math.floor(5000 / f)));
  let ph = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, env = Math.min(1, t / 0.045) * (t > 0.7 ? Math.max(0, (0.9 - t) / 0.2) : 1) * (0.92 + 0.08 * Math.sin(2 * Math.PI * 3 * t));
    ph += (2 * Math.PI * f * (1 + 0.006 * Math.sin(2 * Math.PI * 5.6 * t) * Math.min(1, t / 0.15))) / sr;
    let v = 0; for (let k = 1; k <= K; k++) v += Math.sin(k * ph) / k;
    lp += ((r() * 2 - 1) - lp) * 0.5;
    out[i] = env * (v + lp * 0.04 * Math.exp(-t / 0.05));
  }
  return norm(out);
}
function breath(r, sr, midi) {
  const n = Math.floor(sr * 0.9), out = new Float32Array(n), f = mtof(midi);
  let ph = 0, lp = 0, bp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, env = Math.min(1, t / 0.11) * (t > 0.72 ? Math.max(0, (0.9 - t) / 0.18) : 1);
    ph += (2 * Math.PI * f * (1 + 0.005 * Math.sin(2 * Math.PI * 4.8 * t) * Math.min(1, t / 0.3))) / sr;
    lp += ((r() * 2 - 1) - lp) * 0.35; bp += (lp - bp) * 0.2;
    out[i] = env * (Math.sin(ph) + 0.08 * Math.sin(2 * ph) + (lp - bp) * 0.55 * (0.6 + 0.4 * Math.sin(ph)));
  }
  return norm(out);
}
function bell(r, sr, midi) {
  const n = Math.floor(sr * 0.35), out = new Float32Array(n), f = mtof(midi), P = [[1, 1, 0.16], [2.76, 0.6, 0.08], [5.4, 0.42, 0.05], [8.93, 0.3, 0.03]];
  const ph = P.map(() => r() * 6.283);
  let hp = 0, last = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, nz = r() * 2 - 1; hp = 0.7 * (hp + nz - last); last = nz;
    let v = hp * 0.5 * Math.exp(-t / 0.006);
    for (let k = 0; k < P.length; k++) if (f * P[k][0] < sr / 2.2) v += P[k][1] * Math.sin(ph[k] + 2 * Math.PI * f * P[k][0] * t) * Math.exp(-t / P[k][2]);
    out[i] = v * (1 - Math.exp(-t / 0.0007));
  }
  return norm(out);
}
function snap(r, sr) {
  const k = ks(r, sr, 52, 0.6, 0.9, 0.5, 0.3).a, n = k.length;
  for (let i = 0; i < n; i++) { const t = i / sr; k[i] = k[i] * (0.8 + 0.4 * Math.sign(Math.sin(2 * Math.PI * 30 * t))) * Math.exp(-t / 0.18); }
  return norm(k);
}

export const KIN = [], NEV = [], CHAL = [], NVL = [], ZIL = [];
for (let m = 55; m <= 91; m += 3) KIN.push(m);
for (let m = 34; m <= 62; m += 4) NEV.push(m);
for (let m = 55; m <= 91; m += 4) CHAL.push(m);
for (let m = 43; m <= 79; m += 4) NVL.push(m);
for (let m = 67; m <= 103; m += 6) ZIL.push(m);
/** the voice of each lane (0 kinor, 1 nevel, 2 chalil, 3 tziltzal): its bank, the samples' key and its octave */
export const VOICES = [{ bank: KIN, key: 'kin', tr: 0 }, { bank: NVL, key: 'nvl', tr: -12 }, { bank: CHAL, key: 'chal', tr: 0 }, { bank: ZIL, key: 'zil', tr: 12 }];
/** a melody note in a lane's voice → { key, rate } */
export function voiceOf(lane, midi) { const V = VOICES[lane] || VOICES[0], q = nearest(V.bank, midi + V.tr); return { key: V.key + '.' + q.m, rate: q.rate }; }
/** the jobs: one sound each (the order: the click of the calibration first) */
export function bankJobs(seed = 0x5148) {
  const r = rng(seed);
  const J = [
    ['tof.T', () => drum(r, SR, 'T')], ['tof.D', () => drum(r, SR, 'D')], ['tof.g', () => drum(r, SR, 'g')], ['clap', () => clap(r, SR)],
    ['cym', () => cymbal(r, SR)], ['snap', () => snap(r, SR)],
  ];
  for (const m of KIN) J.push(['kin.' + m, () => bowed(r, SR, m)]);
  for (const m of NEV) J.push(['nev.' + m, () => ks(r, SR, m, 0.9, 0.3, 0.18, 2.2).a]);
  for (const m of CHAL) J.push(['chal.' + m, () => breath(r, SR, m)]);
  for (const m of NVL) J.push(['nvl.' + m, () => ks(r, SR, m, 1.2, 0.3, 0.2, 4.5).a]);
  for (const m of ZIL) J.push(['zil.' + m, () => bell(r, SR, m)]);
  return J;
}
export function renderAll(seed) { const out = {}; for (const [k, f] of bankJobs(seed)) out[k] = f(); return out; }
/** the nearest sample of a bank and its playback rate */
export function nearest(bank, midi) { let best = bank[0]; for (const m of bank) if (Math.abs(m - midi) < Math.abs(best - midi)) best = m; return { m: best, rate: Math.pow(2, (midi - best) / 12) }; }

const DRUMS = { calm: 'D...T...', beat: 'D.gTD.T.', maqsum: 'DT.TD.T.' };
/** the accompaniment between song times a ≤ t < b → [{ t, k: 'nev'|'tof'|'clap'|'cym'|'chal', midi?, v, d? }] (pure) */
export function accompEvents(chart, a, b) {
  const out = [];
  for (const B of chart.bars) {
    const bt = B.t, len = 4 * B.b;
    if (bt + len <= a || bt >= b) continue;
    const seg = chart.endless ? chart.segs[B.seg] : null;
    const mode = (seg && seg.mode) || chart.mode, root = (seg && seg.root) || chart.root, drumK = (seg && seg.drum) || chart.drum || 'calm';
    const chal = seg ? seg.chalil : chart.chalil;
    const bass = degMidi(mode, root, B.deg) - 24, fifth = degMidi(mode, root, B.deg + 4) - 24;
    const push = (t, e) => { if (t >= a - 1e-9 && t < b - 1e-9) out.push({ t, ...e }); };
    if (B.verse === 1 && B.bar === 0 && (!seg || seg.i === 0)) push(bt, { k: 'cym', v: 0.8 });
    push(bt, { k: 'nev', midi: bass, v: 1 }); push(bt + len / 2, { k: 'nev', midi: B.bar === 0 ? bass : fifth, v: 0.8 });
    const pat = DRUMS[drumK] || DRUMS.calm;
    for (let e = 0; e < 8; e++) { const c = pat[e]; if (c !== '.') push(bt + (e * B.b) / 2, { k: 'tof', d: c, v: c === 'D' ? 1 : c === 'T' ? 0.8 : 0.45 }); }
    if (B.verse >= 2 || (seg && seg.f >= 1.2)) {
      for (let e = 0; e < 8; e++) push(bt + (e * B.b) / 2, { k: 'nev', midi: e % 2 ? fifth + 12 : bass + 12, v: 0.35 });
      push(bt + B.b, { k: 'clap', v: 0.8 }); push(bt + 3 * B.b, { k: 'clap', v: 0.8 });
    }
    if (chal && B.bar > 0) push(bt, { k: 'chal', midi: degMidi(mode, root, B.deg + 7), v: 0.5, d: len * 0.95 });
  }
  return out.sort((x, y) => x.t - y.t);
}

/** the output stage (§2.13.6, §2.13.9): DynamicsCompressor −6 dB, knee 0, ratio 20, attack 0.001, release 0.1, then the master gain,
 *  then a WaveShaper hard clip at ±0.89 (−1 dBFS) */
export const LIMIT = { threshold: -6, knee: 0, ratio: 20, attack: 0.001, release: 0.1, ceiling: 0.89 };
/** the WaveShaper's curve: x in −1…1 → x clipped to ±0.89 (inputs past ±1 take the ends, ±0.89) */
export function clipCurve(n = 2049) {
  const c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.max(-LIMIT.ceiling, Math.min(LIMIT.ceiling, x)); }
  return c;
}
/** the same mix in plain arrays (Node, no Web Audio; the test of §2.13.9): the song between a and b with every layer — the
 *  accompaniment, the kinnor on every tile (on time), a feedback sound on every tile — each with its envelope and bus gain, then
 *  the limiter (a peak follower with the attack/release, knee 0, ratio 20 above −6 dB), the master gain, the hard clip.
 *  → { out, pre (before the clip), sum (the buses) } */
export function mixOffline(chart, a, b, bank, o = {}) {
  const n = Math.ceil((b - a) * SR) + 1, sum = new Float32Array(n);
  const add = (smp, t, v, g, rate = 1, d) => {
    if (!smp) return;
    const len = smp.length / rate / SR, dur = d != null ? Math.min(d, len) : len, i0 = Math.round((t - a) * SR), m = Math.floor(dur * SR);
    for (let j = 0; j < m; j++) {
      const i = i0 + j; if (i < 0) continue; if (i >= n) break;
      const x = j * rate, k = Math.floor(x), fr = x - k, s = (smp[k] || 0) * (1 - fr) + (smp[k + 1] || 0) * fr, tt = j / SR;
      sum[i] += s * v * g * Math.min(1, tt / 0.005) * Math.min(1, Math.max(0, (dur - tt) / 0.08));
    }
  };
  for (const e of accompEvents(chart, a, b)) {
    if (e.k === 'nev') { const q = nearest(NEV, e.midi); add(bank['nev.' + q.m], e.t, e.v, VOL.nev, q.rate); }
    else if (e.k === 'tof') add(bank['tof.' + e.d], e.t, e.v, VOL.drum);
    else if (e.k === 'clap' || e.k === 'cym') add(bank[e.k], e.t, e.v, VOL.drum);
    else if (e.k === 'chal') { const q = nearest(CHAL, e.midi); add(bank['chal.' + q.m], e.t, e.v, VOL.nev, q.rate, e.d); }
  }
  for (const t of chart.notes) {
    if (t.t < a || t.t >= b) continue;
    const q = voiceOf(t.lane, t.midi); add(bank[q.key], t.t, 1, VOL.mel, q.rate);
    if (o.fx !== false) add(bank.snap, t.t, 0.6, VOL.fx);
  }
  const thr = Math.pow(10, LIMIT.threshold / 20), ga = Math.exp(-1 / (LIMIT.attack * SR)), gr = Math.exp(-1 / (LIMIT.release * SR));
  const pre = new Float32Array(n), out = new Float32Array(n);
  let env = 0;
  for (let i = 0; i < n; i++) {
    const x = Math.abs(sum[i]); env = x > env ? ga * env + (1 - ga) * x : gr * env + (1 - gr) * x;
    const gain = env > thr ? Math.pow(env / thr, 1 / LIMIT.ratio - 1) : 1;
    pre[i] = sum[i] * gain * VOL.master;
    out[i] = Math.max(-LIMIT.ceiling, Math.min(LIMIT.ceiling, pre[i]));
  }
  return { out, pre, sum };
}

/** the live engine. o: { muted } → null when there is no Web Audio (the game still runs on the page's clock) */
export function makeAudio(o = {}) {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return null;
  let ctx;
  try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { try { ctx = new AC(); } catch (e2) { return null; } }
  // §2.13.6, §2.13.9: the buses → a hard limiter (a compressor, ratio 20, knee 0) → the master gain 0.8 → a hard clip at ±0.89
  const lim = ctx.createDynamicsCompressor();
  lim.threshold.value = LIMIT.threshold; lim.knee.value = LIMIT.knee; lim.ratio.value = LIMIT.ratio; lim.attack.value = LIMIT.attack; lim.release.value = LIMIT.release;
  const master = ctx.createGain(); master.gain.value = o.muted ? 0 : VOL.master;
  let out = master;
  try { const ws = ctx.createWaveShaper(); ws.curve = clipCurve(); ws.oversample = 'none'; master.connect(ws); out = ws; } catch (e) { /* no shaper: the limiter alone */ }
  lim.connect(master); out.connect(ctx.destination);
  const bus = {};
  for (const k of ['mel', 'nev', 'drum', 'fx']) { bus[k] = ctx.createGain(); bus[k].gain.value = VOL[k]; bus[k].connect(lim); }
  const buf = {}, live = new Set();
  let jobs = null, ours = false;
  const A = {
    ctx, get ready() { return !!jobs && jobs.length === 0; }, get total() { return bankJobs().length; },
    /** render one sound (call once a frame) → how many are left */
    step() {
      if (!jobs) jobs = bankJobs();
      const j = jobs.shift();
      if (j) { const a = j[1](), b = ctx.createBuffer(1, a.length, SR); b.getChannelData(0).set(a); buf[j[0]] = b; }
      return jobs.length;
    },
    has: (k) => !!buf[k],
    /** a buffer at `when` (the audio clock), on a bus, with the envelope of §2.12.ג (5 ms up, 80 ms release at the end) */
    play(key, when, o2 = {}) {
      const b = buf[key]; if (!b) return null;
      const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = o2.rate || 1;
      const g = ctx.createGain(), v = o2.v != null ? o2.v : 1, at = Math.max(when, ctx.currentTime);
      const dur = o2.d != null ? Math.min(o2.d, b.duration / (o2.rate || 1)) : b.duration / (o2.rate || 1);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + 0.005);
      g.gain.setValueAtTime(v, at + Math.max(0.006, dur - 0.08)); g.gain.linearRampToValueAtTime(0, at + dur);
      s.connect(g); g.connect(bus[o2.bus || 'mel']);
      s.start(at); s.stop(at + dur + 0.01);
      const rec = { s, g }; live.add(rec); s.onended = () => live.delete(rec);
      return rec;
    },
    /** a melody note now (the tap), its own pitch, never quantized */
    note(midi, when = ctx.currentTime, v = 1, lane = 0) { const q = voiceOf(lane, midi); return A.play(q.key, when, { rate: q.rate, v, bus: 'mel' }); },
    /** an accompaniment event at an audio time */
    acc(e, when) {
      if (e.k === 'nev') { const n = nearest(NEV, e.midi); return A.play('nev.' + n.m, when, { rate: n.rate, v: e.v, bus: 'nev' }); }
      if (e.k === 'tof') return A.play('tof.' + e.d, when, { v: e.v, bus: 'drum' });
      if (e.k === 'clap') return A.play('clap', when, { v: e.v, bus: 'drum' });
      if (e.k === 'cym') return A.play('cym', when, { v: e.v, bus: 'drum' });
      if (e.k === 'chal') { const n = nearest(CHAL, e.midi); return A.play('chal.' + n.m, when, { rate: n.rate, v: e.v, bus: 'nev', d: e.d }); }
      return null;
    },
    fx(key, when = ctx.currentTime, o2 = {}) { return A.play(key, when, { ...o2, bus: 'fx' }); },
    chord(midis, when = ctx.currentTime) { midis.forEach((m, i) => A.note(m, when + i * 0.035, 0.8)); },
    /** stop every sound that was scheduled ahead (the pause, §2.12.ז.6) */
    stopAll() { for (const r of live) { try { r.s.stop(); } catch (e) { /* done */ } } live.clear(); },
    suspend() { ours = true; return ctx.state === 'running' ? ctx.suspend().catch(() => {}) : Promise.resolve(); },
    resume() { ours = true; return ctx.resume().catch(() => {}); },
    get ours() { const x = ours; ours = false; return x; },
    setMuted(m) { master.gain.value = m ? 0 : VOL.master; },
    close() { A.stopAll(); try { ctx.close(); } catch (e) { /* closed */ } },
  };
  return A;
}
