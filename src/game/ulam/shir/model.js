/* ── u148 ── shir/model.js — the pure model of "שיר הלויים" (spec gal-3 §2; a copy of Magic Tiles 3). No DOM, no audio.
 *
 *   buildChart(song, { s, L, dbpm })   → the run's chart: every tile of the three verses in song time (seconds)
 *   buildEndless(seed, nSeg, songs)    → the endless chart ("לילה של שירה"), nSeg segments (extendEndless adds more)
 *   makeJudge(chart)                   → the live judge: tap(t, lane, p) · up(t, lane, p) · advance(t) · rewind(sp) · state
 *   judge(chart, taps)                 → the same, pure, for a whole list of taps [{ t, lane, up?, p? } | { pause:true, t }]
 *   calibrate(beats, taps)             → the latency calibration (§2.5): { ok, D, ms, spread, why }
 *   lanesFor(W, H, safeL, safeR) · laneAt(layout, x, y)   → the screen's lanes and the touch → lane rule (§2.2, §2.12.ז.4)
 *   fairness(chart) · density(song, bpm) · signature(song) · lineOf(song) · musical(song)   → the checks of §2.6 and §2.12
 *
 * The clock of the song is the song time (§0.3): the judge never reads a clock; the view (or the bot, or a test) gives every tap its
 * time. The same list of taps gives the same result, always.
 * Lanes are physical, left to right (0, 1 the left thumb; 2, 3 the right), also in the RTL interface. */
import { rng } from '../gazit/model.js';

export { rng };
// ── §2.4 the windows (song seconds, tempo-free)
export const W1 = 0.045, W2 = 0.090, W3 = 0.140, WE = 0.250, TREMOR = 0.150, CUT = 0.120;
const EPS = 1e-10;   // (float slack: 10.045 − 10 is 0.04499999999999993 or 0.045000000000001705; a test at ±1e-9 is still outside)
export const S_LIST = [0.10, 0.125, 0.15, 0.175, 0.20, 0.25];
export const Q_HE = { c: 'צלול!', n: 'יפה', b: 'בקושי' };
export const Q_PTS = { c: 3, n: 2, b: 1 };
export const hand = (lane) => (lane < 2 ? 0 : 1);
export const groupOf = (n) => Math.max(1, Math.min(6, Math.ceil(n / 4)));
/** §2.8: the density of a group, verse 1 (tiles a second): the average and the ceiling */
export const GROUP_DENSITY = [null, [1.4, 2.0], [2.0, 3.0], [2.5, 3.6], [3.0, 4.5], [3.4, 5.0], [3.8, 5.6]];
/** §2.6 the fairness gaps (seconds, at the tempo of the verse) */
export const FAIR = { lane: 0.180, hand: 0.130, trill: 0.110, holdAfter: 0.150, trillDouble: 0.200, firstS16: 16 };
export const ENDLESS = { bars: 8, f0: 1, df: 0.04, fMax: 1.8, taMin: 0.85, L: 3, fromSongs: 20, denseFrom: 9, quadDrop: 0.05 };

const r6 = (x) => Math.round(x * 1e6) / 1e6;

/* ───────────────────────── the chart ───────────────────────── */
/** the notes of a verse: verses 1–2 play song.notes; verse 3 plays song.v3, the full note list after the written variation (§2.13.2:
 *  10%–25% of the quarters replaced by two eighths, the second flagged 'v'). src = the row's index in its list. */
export function verseNotes(song, k) {
  const rows = k === 3 && song.v3 && song.v3.length ? song.v3 : song.notes;
  return rows.map((n, i) => ({ s16: n[0], lane: n[1], midi: n[2], hold16: n[3] || 0, flags: n[4] || '', src: i }));
}
/** §2.7: a run = the song three times without a stop. Verse k plays at bpm·(1 + (k−1)s); bar 0 of every verse is the accompaniment
 *  bar (the first verse's opening bar and the bar between verses); the melody is in bars 1…bars. */
export function buildChart(song, o = {}) {
  const s = o.s != null ? o.s : 0.15, L = o.L != null ? o.L : 3, bpm = song.bpm + (o.dbpm || 0);
  const notes = [], verses = [], bars = [];
  let start = 0;
  for (let k = 1; k <= 3; k++) {
    const f = 1 + (k - 1) * s, b = 60 / (bpm * f), ta = song.ta / f, first = notes.length;
    for (let j = 0; j <= song.bars; j++) bars.push({ t: start + j * 4 * b, b, verse: k, bar: j, deg: chordAt(song, j), f });
    for (const n of verseNotes(song, k)) {
      notes.push({ t: start + (n.s16 * b) / 4, lane: n.lane, midi: n.midi, hold: (n.hold16 * b) / 4, holdBeats: n.hold16 / 4, b, verse: k, ta, flags: n.flags, s16: n.s16 });
    }
    const end = start + (song.bars + 1) * 4 * b;
    verses.push({ k, start, end, b, ta, f, first, last: notes.length - 1 });
    start = end;
  }
  notes.forEach((n, i) => { n.i = i; });
  return { notes, verses, bars, L, endless: false, end: start, song: song.id, bpm, s, mode: song.mode, root: song.root, drum: song.drum, chalil: !!song.chalil };
}
export function chordAt(song, bar) {
  let d = 0;
  for (const [b, deg] of song.chords || []) if (b <= bar) d = deg; else break;
  return d;
}

/* ───────────────────────── the endless night (§2.8, §2.12.ו, §2.13.3) ───────────────────────── */
/** the order of the segments (§2.13.3, §2.13.8): 0–19 the first 8 bars of songs 1–20 by rising K (song.k1), the day's seed
 *  shuffling only inside each run of 4 (Fisher–Yates on mulberry32; a draw dropping K by more than 0.05 is redrawn); from 20 on the densest 8-bar windows of songs 9–24 (song.dense =
 *  [bar, tiles a second, K]) by rising K, starting at the first whose K ≥ K of segment 19, then the 3 hardest in rising K, again and
 *  again (none ≥ K(19): straight to that cycle). */
export function endlessOrder(seed, n, songs) {
  const R = rng(seed >>> 0), K1 = (id) => (songs[id - 1] && songs[id - 1].k1) || 0, ids = [];
  for (let i = 1; i <= ENDLESS.fromSongs; i++) ids.push(i);
  ids.sort((a, b) => K1(a) - K1(b) || a - b);
  for (let q = 0; q < ids.length; q += 4) {
    const sorted = ids.slice(q, q + 4);
    for (let tries = 0; ; tries++) {
      const p = sorted.slice();
      for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
      // a shuffle whose K drops by more than ENDLESS.quadDrop from one segment to the next is drawn again (after 32, the sorted run)
      const ok = p.every((id, i) => i === 0 || K1(p[i - 1]) - K1(id) <= ENDLESS.quadDrop + 1e-12);
      if (ok || tries >= 32) { ids.splice(q, p.length, ...(ok ? p : sorted)); break; }
    }
  }
  const dense = songs.filter((x) => x.id >= ENDLESS.denseFrom && x.dense).slice().sort((a, b) => a.dense[2] - b.dense[2] || a.id - b.id);
  const k19 = K1(ids[ids.length - 1]);
  let from = dense.findIndex((d) => d.dense[2] >= k19 - 1e-12);
  if (from < 0) from = dense.length;
  const run = dense.slice(from), cyc = dense.slice(-3);
  const out = [];
  for (let i = 0; i < n; i++) {
    if (i < ids.length) out.push({ song: ids[i], from: 1, K: K1(ids[i]) });
    else { const j = i - ids.length, d = j < run.length ? run[j] : cyc[(j - run.length) % cyc.length]; out.push({ song: d.id, from: d.dense[0], K: d.dense[2] }); }
  }
  return out;
}
export const endlessF = (i) => Math.min(ENDLESS.fMax, r6(ENDLESS.f0 + ENDLESS.df * i));
/** the endless chart, nSeg segments. Segment i: 9 bars at bpm_i·f_i (bar 0 the passage, bars 1–8 the window), ta_i = max(0.85, ta/f_i) */
export function buildEndless(seed, nSeg, songs) {
  const ch = { notes: [], verses: [], bars: [], L: ENDLESS.L, endless: true, end: 0, seed, songs, segs: [], song: 'endless', drum: 'calm' };
  return extendEndless(ch, nSeg);
}
export function extendEndless(ch, nSeg) {
  if (ch.segs.length >= nSeg) return ch;
  const order = endlessOrder(ch.seed, nSeg, ch.songs);
  for (let i = ch.segs.length; i < nSeg; i++) {
    const { song: id, from } = order[i], song = ch.songs[id - 1], f = endlessF(i), b = 60 / (song.bpm * f), ta = Math.max(ENDLESS.taMin, song.ta / f);
    const start = ch.end, lo = from * 16, hi = (from + ENDLESS.bars) * 16;
    for (let j = 0; j <= ENDLESS.bars; j++) ch.bars.push({ t: start + j * 4 * b, b, verse: 1, bar: j, deg: chordAt(song, j === 0 ? from : from + j - 1), f, seg: i, mode: song.mode, root: song.root });
    for (const n of song.notes) {
      if (n[0] < lo || n[0] >= hi) continue;
      const s16 = n[0] - lo + 16, h16 = n[0] + (n[3] || 0) < hi ? n[3] || 0 : 0;
      ch.notes.push({ i: ch.notes.length, t: start + (s16 * b) / 4, lane: n[1], midi: n[2], hold: (h16 * b) / 4, holdBeats: h16 / 4, b, verse: 1, ta, flags: n[4] || '', s16, seg: i });
    }
    ch.end = start + (ENDLESS.bars + 1) * 4 * b;
    ch.segs.push({ i, song: id, from, f, start, end: ch.end, b, ta, mode: song.mode, root: song.root, drum: song.drum, chalil: !!song.chalil });
  }
  return ch;
}

/* ───────────────────────── the judge (§2.4, §2.12.ז) ───────────────────────── */
/** the live judge of a chart. Every call carries its own song time; within one frame the caller sends the queued taps by their
 *  time first, then advance(now). A tie between a tap and a miss deadline: the tap first (a tap at t_n + W3 exactly is a hit). */
export function makeJudge(chart) {
  const N = chart.notes;
  const res = [];            // per note: null (alive) | { q: 'c'|'n'|'b'|'m', t, dt }
  const lanes = [[], [], [], []], lp = [0, 0, 0, 0];
  let added = 0, missAt = 0, quiet = -Infinity;
  const S = {
    strings: chart.L, dead: false, over: false, verses: 0, score: 0, hits: 0, combo: 0, maxCombo: 0, misses: 0, discords: 0,
    q: { c: 0, n: 0, b: 0 }, holdPts: 0, cuts: 0, lastHit: [-Infinity, -Infinity, -Infinity, -Infinity], deadAt: null, deadNote: null, deadLane: null,
    events: [], t: 0,
  };
  const left = [];           // per verse: notes not yet judged
  const holds = new Map();   // pointer → { i, end, b, lane }
  function sync() {          // (the endless chart grows: new notes join the lanes)
    for (; added < N.length; added++) {
      const n = N[added]; lanes[n.lane].push(added); res[added] = null;
      left[n.verse] = (left[n.verse] || 0) + 1;
    }
  }
  sync();
  const ev = (e) => { S.events.push(e); return e; };
  function lose(e) {
    S.strings--; S.combo = 0;
    if (S.strings <= 0 && !S.dead) {
      S.strings = 0; S.dead = true; S.over = true; S.deadAt = e.t; S.deadNote = e.i != null ? e.i : null; S.deadLane = e.lane;
      for (const [p, h] of holds) closeHold(p, h, e.t, true);
      ev({ k: 'dead', t: e.t });
    }
  }
  function judged(i) {
    const n = N[i];
    if (--left[n.verse] === 0 && !S.dead && !chart.endless) {
      S.verses = n.verse; ev({ k: 'verse', v: n.verse, t: n.t });
      if (n.verse >= chart.verses.length) { S.over = true; ev({ k: 'end', t: n.t }); }
    }
  }
  function closeHold(p, h, t, cut) {
    holds.delete(p);
    const n = N[h.i];
    const full = !cut && t >= h.end - CUT - EPS;
    const whole = Math.floor(n.holdBeats + EPS);   // (§2.12.ז.8: whole beats held, up to the tile's length)
    const beats = full ? whole : Math.max(0, Math.min(whole, Math.floor((Math.max(0, Math.min(t, h.end) - n.t) + EPS) / h.b)));
    S.holdPts += beats; if (!chart.endless) S.score += beats;
    if (!full) S.cuts++;
    ev({ k: 'hold', i: h.i, beats, cut: !full, t });
  }
  /** misses and finished holds strictly before t (a tap at the deadline itself is still in time) */
  function advance(t) {
    sync();
    if (S.over && !S.dead && !chart.endless) return;
    for (const [p, h] of holds) if (h.end <= t) closeHold(p, h, h.end, false);
    while (missAt < N.length && !S.dead) {
      const n = N[missAt];
      if (res[missAt]) { missAt++; continue; }
      if (n.t + W3 + EPS >= t) break;
      res[missAt] = { q: 'm', t: n.t + W3 }; S.misses++;
      ev({ k: 'miss', i: missAt, lane: n.lane, t: n.t + W3 });
      lose({ t: n.t + W3, i: missAt, lane: n.lane });
      judged(missAt); missAt++;
    }
    if (t > S.t) S.t = t;
  }
  function tap(t, lane, p) {
    if (S.dead || (S.over && !chart.endless) || !(lane >= 0 && lane <= 3)) return null;
    advance(t);
    if (S.dead) return null;
    const L = lanes[lane];
    while (lp[lane] < L.length && res[L[lp[lane]]]) lp[lane]++;
    let best = -1, bd = Infinity;
    for (let k = lp[lane]; k < L.length; k++) {
      const i = L[k], n = N[i];
      if (n.t - WE - EPS > t) break;
      if (res[i] || t > n.t + W3 + EPS) continue;
      const d = Math.abs(t - n.t);
      if (d < bd - 1e-12) { bd = d; best = i; }   // (a tie: the earlier, already held)
    }
    if (best >= 0 && bd <= W3 + EPS) {
      const n = N[best], q = bd <= W1 + EPS ? 'c' : bd <= W2 + EPS ? 'n' : 'b';
      res[best] = { q, t, dt: t - n.t }; S.q[q]++; S.hits++; S.combo++; if (S.combo > S.maxCombo) S.maxCombo = S.combo;
      S.score += chart.endless ? 1 : Q_PTS[q] * n.verse;
      S.lastHit[lane] = t;
      const e = ev({ k: 'hit', i: best, q, t, dt: t - n.t, lane, midi: n.midi, combo: S.combo });
      if (n.hold > 0) {
        const key = p != null ? p : 'lane' + lane;
        if (holds.has(key)) closeHold(key, holds.get(key), t, false);
        holds.set(key, { i: best, end: n.t + n.hold, b: n.b, lane });
      }
      judged(best);
      return e;
    }
    if (best >= 0) return ev({ k: 'early', i: best, t, lane });
    const lh = S.lastHit[lane];
    if (t - lh <= TREMOR + EPS && t >= lh - EPS) return ev({ k: 'tremor', t, lane });
    if (t < quiet) return ev({ k: 'ghost', t, lane });   // (the 2 s replayed after a pause: a tap on a judged "ghost" costs nothing)
    S.discords++;
    const e = ev({ k: 'discord', t, lane });
    lose({ t, lane });
    return e;
  }
  function up(t, lane, p) {
    const key = p != null ? p : 'lane' + lane;
    const h = holds.get(key);
    if (!h) return null;
    if (h.end <= t) { closeHold(key, h, h.end, false); return null; }
    closeHold(key, h, t, false);
    return S.events[S.events.length - 1];
  }
  /** a pause at song time sp: the holds are let go (no penalty), the song goes back to sp − 2.0; a note not judged stays alive */
  function rewind(sp) {
    for (const [p, h] of holds) closeHold(p, h, Math.max(N[h.i].t, sp), false);
    quiet = sp;
    return Math.max(0, sp - 2.0);
  }
  const grade = () => (chart.endless ? null : ['fail', 'ok', 'good', 'perfect'][S.verses]);
  return { S, res, tap, up, advance, rewind, grade, holds, sync, get done() { return S.over; } };
}
/** the pure judge: the taps in order of time; a { pause:true, t } entry pauses at t and the taps after it may go back (rewind) */
export function judge(chart, taps) {
  const J = makeJudge(chart);
  let seg = [];
  const flush = () => {
    seg.sort((a, b) => a.t - b.t || (a.up ? 1 : 0) - (b.up ? 1 : 0));
    for (const x of seg) { if (J.S.over && !chart.endless) break; if (x.up) J.up(x.t, x.lane, x.p); else J.tap(x.t, x.lane, x.p); }
    seg = [];
  };
  for (const x of taps) {
    if (x.pause) { flush(); J.advance(x.t); J.rewind(x.t); continue; }
    seg.push(x);
  }
  flush();
  J.advance(Infinity);
  return summary(chart, J);
}
export function summary(chart, J) {
  const S = J.S;
  return {
    grade: J.grade(), verses: S.verses, strings: S.strings, dead: S.dead, score: S.score, hits: S.hits, misses: S.misses, discords: S.discords,
    q: { ...S.q }, holdPts: S.holdPts, cuts: S.cuts, maxCombo: S.maxCombo, deadAt: S.deadAt, n: chart.notes.length,
    hash: hashOf(J),
  };
}
/** a hash of the judge's state (rounded to 1e-6), for the determinism tests */
export function hashOf(J) {
  let h = 2166136261 >>> 0;
  const mix = (s) => { for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } };
  J.res.forEach((r, i) => mix(r ? `${i}${r.q}${r6(r.t)}` : `${i}-`));
  mix(`${J.S.strings}|${J.S.score}|${J.S.verses}|${J.S.holdPts}`);
  return h.toString(16);
}

/* ───────────────────────── the screen (§2.2) ───────────────────────── */
export const clamp = (lo, x, hi) => Math.max(lo, Math.min(hi, x));
/** the four lanes in CSS px: w = clamp(64, 0.115·W, 96), a gap of 6 in a pair, 16 px from each side (+ the safe area); the hit line at
 *  H − pad, pad = max(72, 0.22·H); the pads under it pad − 8 high */
export function lanesFor(W, H, safeL = 0, safeR = 0) {
  const w = clamp(64, 0.115 * W, 96), gap = 6, l0 = 16 + safeL, r3 = W - 16 - safeR - w;
  const x = [l0, l0 + w + gap, r3 - w - gap, r3];
  const pad = Math.max(72, 0.22 * H), yHit = H - pad;
  return { W, H, w, gap, x, pad, yHit, yTop: 48, padH: pad - 8, mid: [x[1] + w, x[2]] };
}
/** a touch → a lane (§2.13.1): a touch inside a lane's rectangle always counts; outside, it counts when its horizontal distance to
 *  the nearest rectangle is ≤ 40 px. The lane is the one whose centre is nearest (a tie: the lower number). Above y 48: no tap (−1). */
export function laneAt(Lo, x, y) {
  if (y < Lo.yTop) return -1;
  let edge = Infinity;
  for (let i = 0; i < 4; i++) edge = Math.min(edge, x < Lo.x[i] ? Lo.x[i] - x : x > Lo.x[i] + Lo.w ? x - Lo.x[i] - Lo.w : 0);
  if (edge > 40) return -1;
  let best = 0, bd = Infinity;
  for (let i = 0; i < 4; i++) { const d = Math.abs(x - (Lo.x[i] + Lo.w / 2)); if (d < bd - 1e-9) { bd = d; best = i; } }
  return best;
}

/* ───────────────────────── the calibration (§2.5) ───────────────────────── */
export const CAL_BEATS = 12, CAL_SKIP = 4, CAL_BPM = 100;
/** beats: the scheduled times of the 12 clicks (the audio clock); taps: the taps' times on the same clock. The first 4 are ignored;
 *  D = the median of (tap − beat) of the last 8 (each beat's nearest tap within half a beat). Accepted when the median deviation from
 *  the median is ≤ 0.040 and −0.050 ≤ D ≤ 0.350 → { ok, D, ms } (ms rounded; + = the child taps after the click) */
export function calibrate(beats, taps) {
  const half = 60 / CAL_BPM / 2, d = [];
  for (let k = CAL_SKIP; k < beats.length; k++) {
    let best = null;
    for (const t of taps) { const x = t - beats[k]; if (Math.abs(x) < half && (best == null || Math.abs(x) < Math.abs(best))) best = x; }
    if (best != null) d.push(best);
  }
  if (d.length < 6) return { ok: false, why: 'few', n: d.length };
  const D = median(d), spread = median(d.map((x) => Math.abs(x - D)));
  if (spread > 0.040 + EPS) return { ok: false, why: 'spread', D, spread };
  if (D < -0.050 - EPS || D > 0.350 + EPS) return { ok: false, why: 'range', D, spread };
  return { ok: true, D, ms: Math.round(D * 1000), spread };
}
export function median(a) { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
/** the correction D (seconds): the calibration's when there is one (kept in −50…350 ms, the range it is accepted in, §2.13.7), else the output latency (§2.5: one correction, never both) */
export function delayOf(prefs, ctx) {
  if (prefs && prefs.shirCal && Number.isFinite(+prefs.shirOffset)) return Math.max(-50, Math.min(350, Math.round(+prefs.shirOffset))) / 1000;
  const o = ctx && ctx.outputLatency, b = ctx && ctx.baseLatency;
  return o > 0 ? o : b > 0 ? b : 0;
}

/* ───────────────────────── the checks of the songs (§2.6, §2.12) ───────────────────────── */
/** the fairness of a chart (§2.6): → a list of violations (empty = fair). (a) a lane ≥ 0.180 s; (b) a hand ≥ 0.130 s, a marked fast
 *  pair 0.110; (c) a double in two hands; (d) no note in a holding hand until the hold's end + 0.150; (e) the first note not before
 *  beat 4 of its verse; (z) no double within 0.200 s of a fast pair (§2.12.ז.2) */
export function fairness(chart) {
  const out = [], N = chart.notes;
  for (const v of chart.verses.length ? chart.verses : [{ first: 0, last: N.length - 1 }]) {
    const ns = N.slice(v.first, v.last + 1);
    if (ns.length && ns[0].s16 < FAIR.firstS16) out.push({ k: 'e', i: ns[0].i });
    for (let a = 0; a < ns.length; a++) {
      const A = ns[a];
      for (let c = a + 1; c < ns.length; c++) {
        const B = ns[c], dt = B.t - A.t;
        if (dt > 0.5 + A.hold) break;
        if (dt < 1e-9) { if (hand(A.lane) === hand(B.lane)) out.push({ k: 'c', i: B.i }); continue; }
        if (A.lane === B.lane && dt < FAIR.lane - 1e-9) out.push({ k: 'a', i: B.i, dt });
        if (hand(A.lane) === hand(B.lane)) {
          const tr = A.flags.includes('t') && B.flags.includes('t');
          if (dt < (tr ? FAIR.trill : FAIR.hand) - 1e-9) out.push({ k: 'b', i: B.i, dt });
          if (A.hold > 0 && dt < A.hold + FAIR.holdAfter - 1e-9) out.push({ k: 'd', i: B.i, dt });
        }
        const dbl = (x) => x.flags.includes('d'), tri = (x) => x.flags.includes('t');
        if (dt < FAIR.trillDouble - 1e-9 && ((dbl(A) && tri(B)) || (tri(A) && dbl(B)))) out.push({ k: 'z', i: B.i, dt });
      }
    }
  }
  return out;
}
/** the holds stay inside their verse (§2.4: a hold never crosses a verse's edge) */
export function holdsInside(song) { return song.notes.every((n) => n[0] + (n[3] || 0) < (song.bars + 1) * 16); }
/** §2.8 the density of a song in verse 1 (tiles a second): the average over the melody's bars, and the most in any window of 2 s
 *  (divided by 2: a ceiling like 3.6 a second is a count of 7 in 2 s; a 1-s window could only say 3 or 4) */
export const DWIN = 2;
export function density(song, bpm = song.bpm, lo16 = 16, hi16 = (song.bars + 1) * 16) {
  const b = 60 / bpm, ts = song.notes.filter((n) => n[0] >= lo16 && n[0] < hi16).map((n) => (n[0] * b) / 4).sort((x, y) => x - y);
  let max = 0;   // (the most tiles in any window of DWIN seconds, a second's worth: a ceiling of 3.6 is 7 tiles in 2 s)
  for (let i = 0, j = 0; i < ts.length; i++) { while (ts[j] < ts[i] - DWIN + 1e-9) j++; max = Math.max(max, (i - j + 1) / DWIN); }
  return { avg: ts.length / (((hi16 - lo16) / 16) * 4 * b), max, n: ts.length };
}
/** the melody line: one pitch an onset (the highest of a double), the variation of verse 3 left out */
export function lineOf(song) {
  const at = new Map();
  for (const n of song.notes) { const p = at.get(n[0]); if (p == null || n[2] > p) at.set(n[0], n[2]); }
  return [...at.entries()].sort((a, b) => a[0] - b[0]).map(([s16, midi]) => ({ s16, midi }));
}
/** §2.12.ב the musical acceptance of a song → { ok, motif, steps, maxLeap, range, cadence, leaps3 } */
export function musical(song) {
  const line = lineOf(song), m = line.map((x) => x.midi), iv = [];
  for (let i = 1; i < m.length; i++) iv.push(m[i] - m[i - 1]);
  const steps = iv.filter((x) => Math.abs(x) <= 3).length / Math.max(1, iv.length);
  const maxLeap = Math.max(0, ...iv.map(Math.abs)), range = Math.max(...m) - Math.min(...m);
  const last = m[m.length - 1], prev = m[m.length - 2];
  const cadence = (last - song.root) % 12 === 0 && Math.abs(last - prev) >= 1 && Math.abs(last - prev) <= 3;
  let run = 0, leaps3 = false;
  for (const x of iv) { run = Math.abs(x) > 3 ? run + 1 : 0; if (run >= 3) leaps3 = true; }
  const motif = motifCount(song, line);
  return { ok: motif >= 3 && steps >= 0.7 && maxLeap <= 12 && range <= 15 && cadence && !leaps3, motif, steps, maxLeap, range, cadence, leaps3 };
}
/** the most times a 2-bar motif (bars from a bar's edge: the same rhythm, and the same contour or a shifted one — each interval
 *  within a semitone, for a mode's steps) is heard */
export function motifCount(song, line = lineOf(song)) {
  const win = (bar) => line.filter((x) => x.s16 >= bar * 16 && x.s16 < bar * 16 + 32).map((x) => ({ s: x.s16 - bar * 16, m: x.midi }));
  const same = (A, B) => A.length === B.length && A.length >= 3 && A.every((x, i) => x.s === B[i].s && (i === 0 || Math.abs((x.m - A[i - 1].m) - (B[i].m - B[i - 1].m)) <= 1));
  let best = 0;
  for (let a = 1; a + 1 <= song.bars; a++) {
    const A = win(a); let c = 1;
    for (let b = 1; b + 1 <= song.bars; b++) if (b !== a && Math.abs(b - a) >= 2 && same(A, win(b))) c++;
    best = Math.max(best, c);
  }
  return best;
}
/** §2.12.ה the pattern's signature: jumps between lanes that are not neighbours, hand changes, holds, doubles (shares), and density */
export function signature(song) {
  const ns = song.notes, on = [];
  for (const n of ns) if (!on.length || on[on.length - 1][0] !== n[0]) on.push(n);
  let jumps = 0, alt = 0;
  for (let i = 1; i < on.length; i++) { if (Math.abs(on[i][1] - on[i - 1][1]) >= 2) jumps++; if (hand(on[i][1]) !== hand(on[i - 1][1])) alt++; }
  const k = Math.max(1, on.length - 1);
  return { jump: jumps / k, alt: alt / k, hold: ns.filter((n) => (n[3] || 0) > 0).length / ns.length, dbl: ns.filter((n) => (n[4] || '').includes('d')).length / ns.length, dens: density(song).avg };
}
export const differs = (a, b, by = 0.2) => ['jump', 'alt', 'hold', 'dbl', 'dens'].some((k) => { const m = Math.max(a[k], b[k]); return m > 0 && Math.abs(a[k] - b[k]) / m >= by; });
