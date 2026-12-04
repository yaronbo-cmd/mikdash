// ── u148 ── tools/p148-shir-compose.mjs — the one-off composer of "שיר הלויים" (spec gal-3 §2.6, §2.12.ב/ה). It drafts the 24 original
// songs from the level table (§2.8), each with its own fixed seed, and writes them FROZEN into src/game/ulam/shir/songs.js (the game
// never composes at run time). The tool does not stay in the page.
//   node tools/p148-shir-compose.mjs            print the table (the checks of every song)
//   node tools/p148-shir-compose.mjs --write    and write src/game/ulam/shir/songs.js
// How a song is made (after melody() of src/game/music.js, copied here, the source untouched): a seeded walk on the mode's degrees
// over the rhythm cells of the level's group, landing on a chord tone on the strong beats; the form A A' B A (A' = A a step higher,
// the same rhythm; the last A = the first, closing on the tonic from a neighbour). Then the tiles: doubles, holds, fast pairs,
// pedal holds and sixteenths by the group (§2.8), the lane of every tile by §2.6 (a note less than a beat after the one before goes
// to the other hand; else the lane by the pitch's quarter of the song's range), checked against the fairness rules at the tempo of
// verse 3 with s = 0.25 (the fastest the calibration may pick), then verse 3's written variation (§2.13.2: 10%–25% of the quarters split into two eighths, stored as the full list v3), and
// at the end the endless difficulty K of each 8-bar window (§2.13.3).
// A draft that fails a check (musical §2.12.ב, fairness §2.6, density §2.8, the pattern's signature against the level before §2.12.ה)
// is drawn again with the next seed. Every song keeps the seed it was drawn with and edited:false (nothing was fixed by hand).
import fs from 'fs';
import { fileURLToPath } from 'url';
import { DWIN, rng, buildChart, fairness, density, musical, signature, differs, holdsInside, GROUP_DENSITY, groupOf, hand } from '../src/game/ulam/shir/model.js';

const OUT = fileURLToPath(new URL('../src/game/ulam/shir/songs.js', import.meta.url));
// the modes of src/game/music.js (copied)
const MODES = {
  dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], freygish: [0, 1, 4, 5, 7, 8, 10], aeolian: [0, 2, 3, 5, 7, 8, 10], ionian: [0, 2, 4, 5, 7, 9, 11],
};
const degMidi = (mode, base, deg) => { const m = MODES[mode], o = Math.floor(deg / 7), i = deg - o * 7; return base + 12 * o + m[i]; };
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
const MOVES = [1, -1, 1, -1, -1, 2, -2, 1, -1, 0];   // (music.js's contour cells, one repeat fewer)
const ROOT = { ionian: 62, dorian: 62, aeolian: 64, phrygian: 64, freygish: 62 };

// §2.8 the table: n, name, mode, bpm, bars, ta, ref, knobs
/** review round 1 (build 148): the levels whose "perfect" was too easy get a harder verse 3 — splits up to the 25% cap; in 17–23 the
 *  second eighth in the same hand first (a busier hand), in 1–6 in the other hand (a hand switch) */
export const HARD3 = new Set([1, 2, 5, 6, 17, 18, 19, 20, 21, 23]);
/** review round 2: in 17, 18, 19 and 21 the splits are placed in the busiest hand first; 1, 5 and 6 switch hands far more (alt 0.9) */
export const BUSY3 = new Set([17, 18, 19, 21]);
export const T = [
  [1, 'בוקר בעזרה', 'ionian', 84, 8, 1.8, null, { lanes: 'pitch', alt: 0.9 }],
  [2, 'הנבל', 'dorian', 86, 12, 1.8, null, { alt: 0.9 }],
  [3, 'הכינור', 'aeolian', 88, 12, 1.75, null, { wide: true, jump: 0.5 }],
  [4, 'חמש עשרה מעלות', 'ionian', 92, 16, 1.7, 'משנה מדות ב, ה', { scale: true }],
  [5, 'החליל הארוך', 'dorian', 84, 16, 1.7, null, { hold: 0.9, alt: 0.9 }],
  [6, 'שיר של יום ראשון · תהלים כד', 'aeolian', 90, 16, 1.65, 'משנה תמיד ז, ד', { hold: 0.5, eighth: 0.4, alt: 0.9 }],
  [7, 'ניסוך היין', 'phrygian', 92, 16, 1.65, null, { hold: 0.15, eighth: 0.7, alt: 0.9 }],
  [8, 'השער העליון', 'ionian', 96, 16, 1.6, null, { hold: 0.1, eighth: 1, run: true }],
  [9, 'שתי ידיים', 'dorian', 90, 16, 1.6, null, { dbl: 0.5, hold: 0.2 }],
  [10, 'הצלצל', 'freygish', 94, 16, 1.55, 'משנה ערכין ב, ה', { dbl: 0.35, dblBar: true, eighth: 0.5 }],
  [11, 'ענבלים', 'aeolian', 98, 16, 1.55, null, { sync: 0.8, dbl: 0.08, hold: 0.3 }],
  [12, 'שיר של יום שני · תהלים מח', 'phrygian', 100, 20, 1.5, 'משנה תמיד ז, ד', { sync: 0.6, dbl: 0.4 }],
  [13, 'הכינורות רצים', 'ionian', 104, 16, 1.45, null, { trill: 0.6, eighth: 0.6 }],
  [14, 'גלי הנבל', 'dorian', 108, 20, 1.45, null, { trill: 0.8, trillAlt: true, eighth: 0.8 }],
  [15, 'שיר של יום שלישי · תהלים פב', 'freygish', 110, 20, 1.4, 'משנה תמיד ז, ד', { trill: 0.4, dbl: 0.35, eighth: 0.5 }],
  [16, 'הלויים במעלות', 'aeolian', 114, 20, 1.4, 'משנה מדות ב, ה', { jump: 0.9, wide: true, eighth: 0.5 }],
  [17, 'החזק ונגן', 'ionian', 104, 20, 1.35, null, { pedal: 0.7, eighth: 0.7, same: 0.7 }],
  [18, 'שיר של יום רביעי · תהלים צד', 'phrygian', 112, 20, 1.35, 'משנה תמיד ז, ד', { six: 0.5, eighth: 0.6, pedal: 0.15, same: 0.9 }],
  [19, 'תוף ומחול', 'dorian', 116, 20, 1.3, null, { maqsum: true, sync: 0.6, dbl: 0.2, pedal: 0.2 }],
  [20, 'הבית הגדול', 'freygish', 120, 24, 1.3, null, { all: true }],
  [21, 'שיר של יום חמישי · תהלים פא', 'aeolian', 116, 24, 1.25, 'משנה תמיד ז, ד', { all: true, chalil: true, same: 0.7 }],
  [22, 'שמחת בית השואבה', 'ionian', 122, 24, 1.2, 'בבלי סוכה נג, א', { all: true, chalil: true, trill: 0.5 }],
  [23, 'שיר של יום שישי · תהלים צג', 'phrygian', 126, 24, 1.15, 'משנה תמיד ז, ד', { all: true, chalil: true, eighth: 1, dense: true }],
  [24, 'שיר של שבת · תהלים צב', 'freygish', 120, 32, 1.1, 'משנה תמיד ז, ד', { all: true, chalil: true }],
];

// rhythm cells (one bar in sixteenths; negative = a rest)
const C = {
  quarters: [[4, 4, 4, 4], [4, 4, 8], [8, 4, 4], [4, 8, 4], [4, 4, 4, -4], [8, 8]],
  eighths: [[2, 2, 4, 4, 4], [4, 2, 2, 4, 4], [4, 4, 2, 2, 4], [2, 2, 2, 2, 4, 4], [4, 4, 2, 2, 2, 2], [2, 2, 4, 8]],
  run: [[2, 2, 2, 2, 2, 2, 4], [2, 2, 2, 2, 2, 2, 2, 2], [4, 2, 2, 2, 2, 4]],
  long: [[4, 12], [8, 8], [12, 4], [4, 4, 8], [16]],
  sync: [[2, 4, 2, 4, 4], [4, 2, 4, 2, 4], [-2, 2, 4, 4, 4], [6, 2, 4, 4], [2, 4, 2, 8], [6, 2, 8]],
  six: [[1, 1, 2, 4, 4, 4], [4, 1, 1, 2, 4, 4], [2, 2, 1, 1, 2, 8], [4, 4, 1, 1, 2, 4]],
  maqsum: [[2, 4, 2, 4, 4], [2, 4, 2, 2, 2, 4], [4, 4, 2, 2, 4]],
};
const ENDC = [[8, 8], [4, 4, 8], [4, 4, 4, 4], [2, 2, 4, 8], [4, 2, 2, 8]];

function cellsFor(g, k) {
  const out = [];
  const add = (set, w) => { for (const c of C[set]) out.push([c, w]); };
  add('quarters', g === 1 ? 3 : 1.2);
  if (g >= 2) { add('eighths', 1 + 3 * (k.eighth || 0)); add('long', k.hold ? 1 + 2 * k.hold : 0.6); }
  if (k.run) add('run', 3);
  if (g >= 3) add('sync', 0.6 + 3 * (k.sync || 0));
  if (g >= 4) add('run', 0.6 + 1.5 * (k.trill || 0));
  if (g >= 5) add('six', 0.4 + 2 * (k.six || 0));
  if (k.maqsum) add('maqsum', 4);
  return out;
}
const wpick = (r, list) => { let s = 0; for (const [, w] of list) s += w; let x = r() * s; for (const [c, w] of list) { if ((x -= w) < 0) return c; } return list[list.length - 1][0]; };

/** one phrase: bars of { s16, d, deg } (s16 from the phrase's start) */
function phrase(R, bars, prog, cells, from, o = {}) {
  const out = []; let deg = from, dir = 1;
  for (let b = 0; b < bars; b++) {
    const root = prog[b % prog.length], last = b === bars - 1;
    const pat = last && o.end != null ? wpick(R, ENDC.map((c) => [c, Math.exp(-1.3 * Math.abs(c.length - (o.target || 3)))]).filter(([c]) => o.g >= 2 || !c.includes(2))) : wpick(R, o.target ? cells.map(([c, w]) => [c, w * Math.exp(-1.3 * Math.abs(c.filter((x) => x > 0).length + (o.holdBias || 0) * c.filter((x) => x >= 8).length - o.target))]) : cells);
    let s = b * 16;
    for (let k = 0; k < pat.length; k++) {
      const d = pat[k];
      if (d < 0) { s -= d; continue; }
      let t;
      if (o.scale) { t = deg + dir; if (t > 7) { dir = -1; t = 6; } if (t < 0) { dir = 1; t = 1; } }
      else if (s % 8 === 0) {
        t = deg; let best = 99;
        for (const c of [root, root + 2, root + 4, root + 7, root - 3, root - 5]) if (c >= -2 && c <= 7 && Math.abs(c - deg) < best) { best = Math.abs(c - deg); t = c; }
        if (o.wide && R() < 0.3) { const far = [root + 4, root - 3, root + 7].filter((c) => c >= -2 && c <= 7); if (far.length) t = pick(R, far); }
      } else t = deg + pick(R, MOVES);
      if (t < -2) t = -2 + (-2 - t); if (t > 7) t = 7 - (t - 7);
      out.push({ s16: s, d, deg: t }); deg = t; s += d;
    }
  }
  if (o.end != null && out.length >= 2) {   // the cadence: the last note on the target, the one before it a neighbour
    const L = out[out.length - 1], P = out[out.length - 2];
    L.deg = o.end === 0 ? (Math.abs(P.deg - 7) < Math.abs(P.deg) ? 7 : 0) : o.end;
    P.deg = L.deg + (P.deg >= L.deg ? 1 : -1); if (P.deg > 7) P.deg = L.deg - 1; if (P.deg < -2) P.deg = L.deg + 1;
  }
  return out;
}

const PROG = { A: [0, 3, 4, 0, 5, 3, 4, 0], B: [3, 4, 5, 4, 3, 1, 4, 4] };
const progFor = (P, which) => { const p = PROG[which]; return Array.from({ length: P }, (_, i) => (i === P - 1 ? (which === 'A' ? 0 : 4) : p[i % (p.length - 1)])); };

export function compose(row, seed) {
  const [n, name, mode, bpm, bars, ta, ref, k] = row, g = groupOf(n), R = rng(seed), root = ROOT[mode];
  const P = bars / 4, cells = cellsFor(g, k), [avgT, maxT] = GROUP_DENSITY[g], target = (avgT * 240) / bpm * (k.dense ? 1.05 : 0.97);
  // the melody, A A' B A
  const A = phrase(R, P, progFor(P, 'A'), cells, k.scale ? 0 : pick(R, [0, 2, 4]), { end: 0, scale: k.scale, wide: k.wide, target, g, holdBias: (k.hold || 0) * 3 });
  const shift = mode === 'freygish' || k.scale ? 0 : 1;
  const A2 = A.map((x) => ({ ...x, deg: Math.min(7, x.deg + shift), s16: x.s16 + P * 16 }));
  const B = phrase(R, P, progFor(P, 'B'), cells, A2[A2.length - 1].deg, { end: 4, wide: k.wide, target, g, holdBias: (k.hold || 0) * 3 }).map((x) => ({ ...x, s16: x.s16 + 2 * P * 16 }));
  const A3 = A.map((x) => ({ ...x, s16: x.s16 + 3 * P * 16 }));
  const mel = [...A, ...A2, ...B, ...A3].map((x) => ({ s16: x.s16 + 16, d: x.d, deg: x.deg, midi: degMidi(mode, root, x.deg) }));
  const chords = [];
  for (let b = 0; b < bars; b++) { const ph = Math.floor(b / P), pr = progFor(P, ph === 2 ? 'B' : 'A'); chords.push([b + 1, pr[b % P]]); }
  chords.unshift([0, 0]);
  // the gaps to the next onset (in sixteenths)
  for (let i = 0; i < mel.length; i++) mel[i].gap = i + 1 < mel.length ? mel[i + 1].s16 - mel[i].s16 : 16;
  // the tiles
  const lo = Math.min(...mel.map((x) => x.midi)), hi = Math.max(...mel.map((x) => x.midi));
  const tiles = [];
  const endS16 = (bars + 1) * 16;
  for (let i = 0; i < mel.length; i++) {
    const m = mel[i], t = { s16: m.s16, midi: m.midi, hold16: 0, flags: '', mel: true, deg: m.deg, gap: m.gap };
    if (g >= 2 && m.gap >= ((k.hold || 0) >= 0.5 ? 6 : 8) && R() < (k.hold != null ? k.hold : g >= 5 ? 0.25 : 0.15) && m.s16 + m.gap - 2 < endS16 && i < mel.length - 1) t.hold16 = m.gap - 2;
    tiles.push(t);
  }
  // fast pairs (g ≥ 4): two eighths in a row, one hand, alternating lanes
  if (g >= 4) {
    const tp = k.trill != null ? k.trill : 0.3;
    for (let i = 0; i + 1 < tiles.length; i++) {
      const a = tiles[i], b = tiles[i + 1];
      if (a.gap === 2 && b.gap >= 2 && !a.hold16 && !a.flags && !b.flags && a.s16 % 4 === 0 && R() < tp) { a.flags = 't'; b.flags = 't'; a.pair = b.pair = i; i++; }
    }
  }
  // doubles (g ≥ 3): a harmony a third (or a sixth) below on a strong beat, in the other hand
  const extra = [];
  const b1 = 60 / bpm / 4;   // (verse 1: a sixteenth in seconds) — a double or a pedal only where the 1 s window stays under the ceiling
  const roomAt = (s16) => { const ts = [...tiles, ...extra].map((x) => x.s16 * b1).concat([s16 * b1]).sort((a, b) => a - b), t = s16 * b1;
    for (const w of ts) { if (w < t - DWIN || w > t) continue; if (ts.filter((x) => x >= w - 1e-9 && x < w + DWIN - 1e-9).length / DWIN > maxT + 1e-9) return false; } return true; };
  if (g >= 3) {
    const dp = k.dbl != null ? k.dbl : 0.2;
    for (const t of tiles) {
      if (t.flags || t.hold16) continue;
      const strong = k.dblBar ? t.s16 % 16 === 0 : t.s16 % 8 === 0;
      if (strong && R() < dp && roomAt(t.s16) && !tiles.some((x) => x.flags === 't' && Math.abs(x.s16 - t.s16) <= 4)) { const hd = t.deg - (R() < 0.7 ? 2 : 5); extra.push({ s16: t.s16, midi: degMidi(mode, root, hd), hold16: 0, flags: 'd', harm: true, of: t }); t.flags = 'd'; }
    }
  }
  // pedal holds (g ≥ 5): the chord's root low in one hand, held, while the melody goes on in the other
  if (g >= 5) {
    const pp = k.pedal != null ? k.pedal : k.all ? 0.25 : 0.1;
    for (let b = 1; b <= bars - 1; b++) {
      if (R() >= pp) continue;
      const s16 = b * 16, deg = chords[b][1], at = tiles.find((t) => t.s16 === s16);
      if ((at && (at.flags || at.hold16)) || !roomAt(s16) || tiles.some((x) => x.flags === 't' && Math.abs(x.s16 - s16) <= 4)) continue;
      const midi = degMidi(mode, root, deg) - 12;
      const p = { s16, midi: Math.max(lo - 7, midi), hold16: R() < 0.5 ? 6 : 10, flags: at ? 'd' : '', harm: true, pedal: true };
      if (at) at.flags = 'd';
      extra.push(p);
    }
  }
  const all = [...tiles, ...extra].sort((a, b) => a.s16 - b.s16 || (b.harm ? 0 : 1) - (a.harm ? 0 : 1));
  // the lanes
  const fast = { bpm: bpm * 1.5 };
  const sec = (s16) => (s16 * 60) / fast.bpm / 4;
  const placed = [];
  const okLane = (t, lane) => {
    const ts = sec(t.s16);
    for (let j = placed.length - 1; j >= 0; j--) {
      const q = placed[j], tq = sec(q.s16), dt = ts - tq;
      if (dt > 1.2) break;
      if (dt < 1e-9) { if (hand(q.lane) === hand(lane)) return false; continue; }
      if (q.lane === lane && dt < 0.18 + 0.004) return false;
      if (hand(q.lane) === hand(lane)) {
        const tr = q.flags === 't' && t.flags === 't' && q.pair === t.pair;
        if (dt < (tr ? 0.11 : 0.13) + 0.004) return false;
        if (q.hold16 > 0 && dt < sec(q.hold16) + 0.15 + 0.004) return false;
      }
      if (dt < 0.2 + 0.004 && ((q.flags === 'd' && t.flags === 't') || (q.flags === 't' && t.flags === 'd'))) return false;
    }
    return true;
  };
  const quart = (midi) => Math.max(0, Math.min(3, Math.floor(((midi - lo) / Math.max(1, hi - lo + 1)) * 4)));
  let prev = null;
  for (const t of all) {
    let pref;
    const q = quart(t.midi);
    const twin = placed.find((x) => x.s16 === t.s16);
    if (t.pedal || (t.harm && !twin)) pref = [0, 1, 2, 3];
    else if (twin) { const h = 1 - hand(twin.lane); pref = h ? [q >= 2 ? q : 2, q >= 2 ? 5 - q : 3] : [q < 2 ? q : 1, q < 2 ? 1 - q : 0]; }
    else if (t.flags === 't' && prev && prev.flags === 't' && prev.pair === t.pair) pref = [prev.lane ^ 1];
    else {
      const gap = prev ? t.s16 - prev.s16 : 99;
      const ped = placed.find((x) => x.pedal && sec(x.s16) <= sec(t.s16) && sec(t.s16) < sec(x.s16 + x.hold16) + 0.2);
      let hs;
      if (ped) hs = 1 - hand(ped.lane);
      else if (k.same && prev && gap >= 2 && gap < 4 && R() < k.same) hs = hand(prev.lane);   // (review round 2: a run of eighths in one hand)
      else if (prev && (gap < 4 || (k.alt && R() < k.alt))) hs = 1 - hand(prev.lane);
      else if (k.jump && prev && R() < k.jump) hs = 1 - hand(prev.lane);
      else hs = hand(q);
      const inner = hs ? (k.jump ? 3 : q >= 2 ? q : t.midi >= (lo + hi) / 2 ? 3 : 2) : (k.jump ? 0 : q < 2 ? q : t.midi >= (lo + hi) / 2 ? 1 : 0);
      const other = hs ? 5 - inner : 1 - inner;
      pref = t.flags === 't' ? [inner, other] : [inner, other, ...(ped ? [] : [hs ? 1 : 2, hs ? 0 : 3])];
    }
    const lane = pref.find((l) => okLane(t, l));
    if (lane == null) return null;
    t.lane = lane; placed.push(t); if (!t.harm) prev = t;
  }
  const notes = placed.map((t) => { const a = [t.s16, t.lane, t.midi, t.hold16]; if (t.flags) a.push(t.flags); return a; });
  // var3 (§2.12.א, §2.13.2): 10%–25% of the notes, quarters REPLACED by two eighths — the first at the same time and pitch, the
  // second half a beat later at the same pitch or a passing tone at most 2 semitones toward the next note. The result is stored
  // expanded, as the full note list of verse 3 (song.v3).
  const var3 = [];
  {
    const N = notes.length, cap = Math.floor(N * 0.25), want = HARD3.has(n) ? cap : Math.max(Math.ceil(N * 0.10), Math.min(cap, Math.round(N * 0.18)));
    const solo = (i) => !notes.some((x, j) => j !== i && x[0] === notes[i][0]);
    const stepped = [], rest = [];
    for (let i = 0; i < N - 1; i++) {
      const x = notes[i], nx = notes.find((y) => y[0] > x[0]);
      const dblOk = BUSY3.has(n) && x[4] === 'd';   // (17–21: one note of a double may split too — one hand runs on while the other holds its note)
      if (!nx || nx[0] - x[0] !== 4 || x[3] || (x[4] && !dblOk) || (!solo(i) && !dblOk)) continue;
      (nx[2] !== x[2] ? stepped : rest).push(i);
    }
    const spread = (arr) => { const st = Math.max(1, Math.floor(arr.length / Math.max(1, want))), a = []; for (let c = 0; c < arr.length; c += st) a.push(arr[c]); for (const i of arr) if (!a.includes(i)) a.push(i); return a; };
    // BUSY3 (review round 2): the splits go where the quarter's hand is already busiest (its tiles within ±5 sixteenths), so verse 3
    // asks for fast runs in one hand while the other keeps its part
    const busy = (i) => notes.filter((y) => Math.abs(y[0] - notes[i][0]) <= 5 && hand(y[1]) === hand(notes[i][1])).length;
    const order = BUSY3.has(n) ? [...stepped, ...rest].sort((a, b) => busy(b) - busy(a) || a - b) : [...spread(stepped), ...spread(rest)];
    for (const i of order) {
      if (var3.length >= want) break;
      if (var3.some((v) => notes[v[0]][0] === notes[i][0])) continue;   // (one split at a time)
      const x = notes[i], nx = notes.find((y) => y[0] > x[0]);
      let m2 = nx[2] === x[2] ? x[2] : degMidi(mode, root, degOf(mode, root, x[2]) + (nx[2] > x[2] ? 1 : -1));
      if (Math.abs(m2 - x[2]) > 2 || Math.sign(m2 - x[2]) !== Math.sign(nx[2] - x[2]) && m2 !== x[2]) m2 = x[2];
      let lanes = HARD3.has(n) && n >= 17 ? [x[1] ^ 1, x[1] < 2 ? 2 : 1, x[1] < 2 ? 3 : 0] : [x[1] < 2 ? 2 : 1, x[1] < 2 ? 3 : 0, x[1] ^ 1];
      if (BUSY3.has(n)) {   // the second eighth into the hand that is busier around it (in verse 3 as it stands so far)
        const v = expandV3(notes, var3), cnt = [0, 0];
        for (const y of v) if (Math.abs(y[0] - (x[0] + 2)) <= 5) cnt[hand(y[1])]++;
        const hb = cnt[1] > cnt[0] ? 1 : cnt[0] > cnt[1] ? 0 : hand(x[1]);
        lanes = [0, 1, 2, 3].filter((l) => l !== x[1]).sort((p, q) => (hand(q) === hb) - (hand(p) === hb) || Math.abs(p - x[1]) - Math.abs(q - x[1]));
      }
      for (const l2 of lanes) {
        const trial = { ...base(), v3: expandV3(notes, [...var3, [i, l2, m2]]) };
        if (!fairness(buildChart(trial, { s: 0.25 })).length) { var3.push([i, l2, m2]); break; }
      }
    }
    var3.sort((a, b) => a[0] - b[0]);
  }
  function base() { return { id: n, bpm, bars, ta, mode, root, notes, chords: compact(chords) }; }
  const song = {
    id: n, name, ...(ref ? { ref } : {}), mode, root, bpm, bars, ta, notes, chords: compact(chords), var3, v3: expandV3(notes, var3),
    drum: k.maqsum ? 'maqsum' : g <= 2 ? 'calm' : 'beat', ...(k.chalil ? { chalil: true } : {}), seed, edited: false,
  };
  return song;
}
/** verse 3 in full: every note of verse 1, and for each split [i, lane2, midi2] its second eighth (s16 + 2, flag 'v'); the first
 *  eighth is note i itself (same time, lane and pitch, no hold). */
export function expandV3(notes, var3) {
  const out = notes.map((x) => x.slice());
  for (const [i, l2, m2] of var3) out.push([notes[i][0] + 2, l2, m2, 0, 'v']);
  return out.sort((a, b) => a[0] - b[0]);   // (stable: a second eighth never shares a time, the next note is a quarter later)
}
function degOf(mode, root, midi) { for (let d = -7; d <= 14; d++) if (degMidi(mode, root, d) === midi) return d; return 0; }
const compact = (ch) => ch.filter((c, i) => i === 0 || c[1] !== ch[i - 1][1]);

export function checks(song, prevSig) {
  const g = groupOf(song.id), [avgCap, maxCap] = GROUP_DENSITY[g];
  const mus = musical(song), fair = fairness(buildChart(song, { s: 0.25 })), dn = density(song), sig = signature(song);
  const tooDense = dn.max > maxCap + 1e-9 || dn.avg > avgCap * 1.12;
  const thin = dn.avg < avgCap * 0.7;
  const groupOk = (g === 1 ? !song.notes.some((x) => x[3] || x[4]) : true) && (g >= 2 ? song.notes.some((x) => x[3]) : true) && (g >= 3 ? song.notes.some((x) => (x[4] || '').includes('d')) : true) && (g >= 4 ? song.notes.some((x) => (x[4] || '').includes('t')) : true);
  const sigOk = !prevSig || differs(sig, prevSig);
  const split = (song.v3 || []).filter((x) => x[4] === 'v').length / song.notes.length, v3ok = split >= 0.10 - 1e-9 && split <= 0.25 + 1e-9;
  return { ok: mus.ok && !fair.length && !tooDense && !thin && holdsInside(song) && groupOk && sigOk && v3ok, mus, fair: fair.length, dn, sig, tooDense, thin, groupOk, sigOk, v3ok, split };
}

export function composeAll(log = console.log) {
  const out = [];
  let prevSig = null;
  for (const row of T) {
    let got = null, tries = 0;
    for (let a = 0; a < 4000 && !got; a++) {
      const seed = 148000 + row[0] * 1000 + a; tries++;
      const s = compose(row, seed); if (!s) continue;
      const c = checks(s, prevSig); if (c.ok) got = { s, c };
    }
    if (!got) { log(`level ${row[0]}: NO SONG after ${tries} drafts`); process.exitCode = 1; continue; }
    const { s, c } = got;
    if (s.id >= 9) { let best = null; for (let w = 1; w + 7 <= s.bars; w++) { const d = density(s, s.bpm, w * 16, (w + 8) * 16).avg; if (!best || d > best[1] + 1e-9) best = [w, +d.toFixed(3)]; } s.dense = best; }
    out.push(s); prevSig = c.sig;
    const f = (x) => x.toFixed(2);
    log(`${String(s.id).padStart(2)} ${s.name.padEnd(28)} seed ${s.seed} (${tries} drafts) tiles ${s.notes.length} split ${s.var3.length} (${(c.split * 100).toFixed(0)}%)  dens ${f(c.dn.avg)}/${c.dn.max}  motif×${c.mus.motif} steps ${(c.mus.steps * 100).toFixed(0)}% range ${c.mus.range}  sig j ${f(c.sig.jump)} a ${f(c.sig.alt)} h ${f(c.sig.hold)} d ${f(c.sig.dbl)}${s.dense ? `  dense bar ${s.dense[0]} ${s.dense[1]}` : ''}`);
  }
  // §2.13.3: the endless difficulty K of every 8-bar window it may play (first 8 bars of songs 1–20 → k1; the dense window of 9–24 →
  // dense[2]). K = 0.4·dens/dmax + 0.15·(jumps + hand switches + holds + doubles), dmax the densest of all these windows.
  const win = (S, w) => ({ ...S, bars: 8, notes: S.notes.filter((x) => x[0] >= w * 16 && x[0] < (w + 8) * 16).map((x) => { const y = x.slice(); y[0] -= (w - 1) * 16; if (x[0] + (x[3] || 0) >= (w + 8) * 16) y[3] = 0; return y; }) });
  const sigs = [];
  for (const S of out) {
    if (S.id <= 20) sigs.push([S, 'k1', signature(win(S, 1))]);
    if (S.dense) sigs.push([S, 'dense', signature(win(S, S.dense[0]))]);
  }
  const dmax = Math.max(...sigs.map((x) => x[2].dens));
  for (const [S, key, g] of sigs) {
    const K = +(0.4 * (g.dens / dmax) + 0.15 * (g.jump + g.alt + g.hold + g.dbl)).toFixed(4);
    if (key === 'k1') S.k1 = K; else S.dense = [S.dense[0], S.dense[1], K];
  }
  log(`K (dmax ${dmax.toFixed(3)}): first 8 bars ${out.filter((S) => S.k1 != null).map((S) => `${S.id}:${S.k1.toFixed(3)}`).join(' ')}`);
  log(`K dense windows ${out.filter((S) => S.dense).map((S) => `${S.id}:${S.dense[2].toFixed(3)}`).join(' ')}`);
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const songs = composeAll();
  if (process.argv.includes('--write') && songs.length === 24) {
    const rows = songs.map((s) => {
      const { notes, var3, v3, chords, ...head } = s;
      return `  { ${Object.entries(head).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(', ')},\n    chords: ${JSON.stringify(chords)},\n    notes: ${JSON.stringify(notes)},\n    v3: ${JSON.stringify(v3)} },`;
    });
    const src = `/* ── u148 ── shir/songs.js — the 24 original songs of "שיר הלויים" as frozen note data (spec gal-3 §2.6, §2.7). No audio file, no
 * recording, no one else's tune: every melody was drafted for this game by tools/p148-shir-compose.mjs (a seeded walk in the game's
 * modes, the form A A' B A) and is kept here as data; the game never composes. edited:false = the draft as the tool made it.
 * A song: { id, name, ref?, mode, root (MIDI), bpm, bars, ta (s), drum, chalil?, seed, edited, k1?, dense?, chords:[[bar, degree]],
 *   notes:[[s16, lane, midi, hold16, flags?]], v3:[…same rows…] } — s16 in sixteenths from the verse's start (bar 0 is the
 * accompaniment bar), lane 0–3 left to right, hold16 in sixteenths (0 = a single tile), flags 'd' a double, 't' a fast pair in one
 * hand, 'v' the second eighth of a split quarter. notes = verses 1–2; v3 = the full note list of verse 3 after the written
 * variation (§2.13.2: 10%–25% of the quarters replaced by two eighths, the second at the same pitch or a passing tone ≤ 2 semitones).
 * k1 (songs 1–20) = the endless difficulty K of the first 8 bars; dense (songs 9–24) = [the first bar, tiles a second, K] of the
 * song's densest 8-bar window (§2.13.3: K = 0.4·density/max + 0.15·(jumps + hand switches + holds + doubles)).
 * Names: a "song of the day" is shown by its day and psalm number only (§0: no word of the psalm). Regenerate: node tools/p148-shir-compose.mjs --write */
export const SONGS = [
${rows.join('\n')}
];
`;
    fs.writeFileSync(OUT, src);
    console.log('wrote', OUT, (src.length / 1024).toFixed(1), 'KiB');
  }
}
