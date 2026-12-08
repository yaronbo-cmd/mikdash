// ── u148 ── test/u148-shir.test.mjs — "שיר הלויים" without a browser (spec gal-3 §6.1 shir, items 1–11, and the rules of §2).
//   node --test test/u148-shir.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/game/ulam/shir/model.js';
import { SONGS } from '../src/game/ulam/shir/songs.js';
import { LEVELS, CAL, ENDLESS_TARGETS, calOf, cardsFor, endlessGrade, endlessBars } from '../src/game/ulam/shir/levels.js';
import { botTaps, playLevel, PROFILES, missP } from '../src/game/ulam/shir/bot.js';
import { renderAll, bankJobs, accompEvents, mixOffline, clipCurve, LIMIT, voiceOf, SR } from '../src/game/ulam/shir/audio.js';
import { SHIR } from '../src/game/ulam/shir/index.js';

const { W1, W2, W3, WE, TREMOR } = M;
/** a small chart by hand: notes [t, lane, hold (s)?, flags?], one verse */
function mk(list, L = 3, b = 0.5) {
  const notes = list.map(([t, lane, hold = 0, flags = ''], i) => ({ i, t, lane, midi: 60 + i, hold, holdBeats: hold / b, b, verse: 1, ta: 1.5, flags, s16: 16 + i * 4 }));
  return { notes, verses: [{ k: 1, first: 0, last: notes.length - 1 }], bars: [], L, endless: false, end: 100 };
}
const one = (dt) => { const ch = mk([[10, 0]]), J = M.makeJudge(ch); const e = J.tap(10 + dt, 0); return { e, J }; };

// ── (1) the judge
test('(1) the windows at their exact edges: צלול ≤ 0.045, יפה ≤ 0.090, בקושי ≤ 0.140 (both sides), and ±1e-9 past each', () => {
  for (const sgn of [1, -1]) {
    assert.equal(one(sgn * W1).e.q, 'c'); assert.equal(one(sgn * (W1 + 1e-9)).e.q, 'n');
    assert.equal(one(sgn * W2).e.q, 'n'); assert.equal(one(sgn * (W2 + 1e-9)).e.q, 'b');
    assert.equal(one(sgn * W3).e.q, 'b');
  }
  assert.equal(one(0).e.q, 'c');
  const late = one(W3 + 1e-9);   // past the window: the note is missed first (its deadline is before the tap), and the tap has no candidate
  assert.equal(late.e.k, 'discord'); assert.equal(late.J.res[0].q, 'm'); assert.equal(late.J.S.strings, 1);
  const early = one(-(W3 + 1e-9));
  assert.equal(early.e.k, 'early'); assert.equal(early.J.S.strings, 3);
});
test('(1) early (0.141–0.250 before the note): nothing happens, no penalty, the note stays alive; 0.251 is a discord', () => {
  for (const dt of [-0.141, -0.2, -WE]) {
    const ch = mk([[10, 1]]), J = M.makeJudge(ch);
    assert.equal(J.tap(10 + dt, 1).k, 'early'); assert.equal(J.S.strings, 3); assert.equal(J.res[0], null);
    assert.equal(J.tap(10.01, 1).q, 'c'); assert.equal(J.S.strings, 3);
  }
  const ch = mk([[10, 1]]), J = M.makeJudge(ch);
  assert.equal(J.tap(10 - 0.251, 1).k, 'discord'); assert.equal(J.S.strings, 2);
});
test('(1) a discord (a lane with nothing near) costs a string; the tremor: a new touch within 0.150 s after a hit in that lane is nothing', () => {
  const ch = mk([[10, 2], [12, 2]]), J = M.makeJudge(ch);
  assert.equal(J.tap(5, 3).k, 'discord'); assert.equal(J.S.strings, 2);
  assert.equal(J.tap(10, 2).q, 'c');
  assert.equal(J.tap(10 + TREMOR, 2).k, 'tremor'); assert.equal(J.S.strings, 2);
  assert.equal(J.tap(10 + 0.151, 2).k, 'discord'); assert.equal(J.S.strings, 1);
  // the tremor is per lane: another lane at once is a discord
  const J2 = M.makeJudge(mk([[10, 2], [12, 2]])); J2.tap(10, 2); assert.equal(J2.tap(10.05, 0).k, 'discord');
});
test('(1) a miss: a note not judged by t + 0.140 costs a string', () => {
  const ch = mk([[10, 0], [11, 1]]), J = M.makeJudge(ch);
  J.advance(10 + W3); assert.equal(J.S.misses, 0);   // (the deadline itself is still in time)
  J.advance(10 + W3 + 0.001); assert.equal(J.S.misses, 1); assert.equal(J.S.strings, 2); assert.equal(J.res[0].q, 'm');
  J.advance(11.2); assert.equal(J.S.misses, 2);
});
test('(1) two notes in the window: the nearest is judged (a tie: the earlier)', () => {
  let J = M.makeJudge(mk([[10, 0], [10.2, 0]]));
  assert.equal(J.tap(10.12, 0).i, 1);   // |−0.08| < 0.12
  J = M.makeJudge(mk([[10, 0], [10.2, 0]]));
  assert.equal(J.tap(10.1, 0).i, 0);    // a tie
});
test('(1) a double: two notes at one time in two lanes, each judged by itself', () => {
  const J = M.makeJudge(mk([[10, 1, 0, 'd'], [10, 2, 0, 'd']]));
  assert.equal(J.tap(10.01, 1).q, 'c'); assert.equal(J.res[1], null);
  J.advance(10.5); assert.equal(J.res[1].q, 'm'); assert.equal(J.S.strings, 2);
});
test('(1) a hold: the head is a tap; let go early ("נקטע") = no string, only the beats held; to the end − 0.120 = every beat', () => {
  // hold 1.0 s, b = 0.5 → 2 beats
  let J = M.makeJudge(mk([[10, 0, 1.0]]));
  J.tap(10, 0, 'f1'); const e = J.up(10.8, 0, 'f1');
  assert.equal(e.cut, true); assert.equal(e.beats, 1); assert.equal(J.S.strings, 3); assert.equal(J.S.cuts, 1);
  J = M.makeJudge(mk([[10, 0, 1.0]]));
  J.tap(10, 0, 'f1'); assert.equal(J.up(10.9, 0, 'f1').beats, 2);
  // never let go: the hold closes itself at its end
  J = M.makeJudge(mk([[10, 0, 1.0], [13, 1]]));
  J.tap(10, 0, 'f1'); J.advance(11.2); assert.equal(J.S.holdPts, 2);
  // pointercancel (§2.12.ז.3) is a release: the same, a cut without a penalty
  J = M.makeJudge(mk([[10, 0, 1.0]])); J.tap(10, 0, 'f2'); J.up(10.3, 0, 'f2'); assert.equal(J.S.strings, 3); assert.equal(J.S.holdPts, 0);
  // the 150 ms guard does not cancel a release (§2.12.ז.5)
  J = M.makeJudge(mk([[10, 0, 1.0]])); J.tap(10, 0, 'f3'); J.tap(10.05, 0, 'f9'); assert.equal(J.up(10.95, 0, 'f3').beats, 2);
});
test('(1) one frame: the touches first by their time, then the misses (a tap in time never becomes a miss in a slow frame)', () => {
  const ch = mk([[10, 0], [10.1, 1]]);
  // a slow frame ending at 10.4: both taps queued; judge() runs the taps before the misses up to the frame's time
  const r = M.judge(ch, [{ t: 10.13, lane: 0 }, { t: 10.24, lane: 1 }]);
  assert.equal(r.hits, 2); assert.equal(r.misses, 0);
  // a tap exactly at the deadline is a hit (a tie: the hit before the miss)
  assert.equal(M.judge(mk([[10, 0]]), [{ t: 10 + W3, lane: 0 }]).hits, 1);
});

// ── (2) the strings
test('(2) the strings: 0 = the run is over at once; the grade is the last verse completed', () => {
  const J = M.makeJudge(mk([[10, 0], [11, 0]], 1));
  J.tap(3, 2); assert.equal(J.S.dead, true); assert.equal(J.S.over, true); assert.equal(J.grade(), 'fail');
  assert.equal(J.tap(10, 0), null);   // nothing after
  const L = LEVELS[0], ch = M.buildChart(L.song, calOf(L)), taps = botTaps(ch, { noise: false });
  const upTo = (k) => taps.filter((x) => x.t < ch.verses[k - 1].end);
  const kill = (k) => [...upTo(k), ...Array.from({ length: 6 }, (_, j) => ({ t: ch.verses[k - 1].end + 0.6 + j * 0.3, lane: 0 }))];
  assert.equal(M.judge(ch, upTo(1).slice(0, 5)).grade, 'fail');
  assert.equal(M.judge(ch, kill(1)).grade, 'ok');
  assert.equal(M.judge(ch, kill(2)).grade, 'good');
  assert.equal(M.judge(ch, taps).grade, 'perfect');
  // strings that run out in verse 2 do not take back verse 1
  const r = M.judge(ch, kill(1)); assert.equal(r.verses, 1); assert.equal(r.dead, true);
});

// ── (3) the verses' times
test('(3) the verses: start_{k+1} = start_k + (bars + 1)·4·60/(bpm·(1+(k−1)s)), t_n = start_k + s16·b_k/4, ta_k = ta/(1+(k−1)s)', () => {
  const S = SONGS[4], s = 0.15, ch = M.buildChart(S, { s, L: 3 });
  const b = [1, 2, 3].map((k) => 60 / (S.bpm * (1 + (k - 1) * s)));
  const st = [0, (S.bars + 1) * 4 * b[0]]; st.push(st[1] + (S.bars + 1) * 4 * b[1]);
  ch.verses.forEach((v, k) => { assert.ok(Math.abs(v.start - st[k]) < 1e-9); assert.ok(Math.abs(v.ta - S.ta / (1 + k * s)) < 1e-12); });
  const n0 = S.notes[0];
  assert.ok(Math.abs(ch.notes[0].t - (n0[0] * b[0]) / 4) < 1e-9);
  const i2 = ch.verses[1].first; assert.ok(Math.abs(ch.notes[i2].t - (st[1] + (n0[0] * b[1]) / 4)) < 1e-9);
  // the bar between verses has no tile (bar 0 of every verse)
  for (const v of ch.verses) assert.ok(ch.notes[v.first].t >= v.start + 4 * v.b - 1e-9);
  // the hold's b is its verse's
  const h = ch.notes.find((x) => x.hold > 0 && x.verse === 2); assert.ok(h && Math.abs(h.b - b[1]) < 1e-12 && Math.abs(h.hold - h.holdBeats * b[1]) < 1e-9);
  // level 1: 8 bars (§2.8)
  assert.equal(SONGS[0].bars, 8);
});

// ── (4) the fairness of every song at the tempo of verse 3 (s of CAL)
test('(4) every song keeps the six fairness rules (§2.6) at the tempo of verse 3 with its CAL s, and every hold stays inside its verse', () => {
  for (const L of LEVELS) {
    const ch = M.buildChart(L.song, calOf(L));
    const bad = M.fairness(ch);
    assert.deepEqual(bad, [], `level ${L.n}: ${JSON.stringify(bad.slice(0, 3))}`);
    assert.ok(M.holdsInside(L.song), `level ${L.n}: a hold crosses the verse`);
    const [, cap] = M.GROUP_DENSITY[L.group], d = M.density(L.song, L.song.bpm + L.dbpm);
    assert.ok(d.max <= cap + 1e-9, `level ${L.n}: density ${d.max} > ${cap}`);
    assert.ok(L.song.notes[0][0] >= 16, `level ${L.n}: the first tile before beat 4`);
  }
});
test('(4) the groups bring what §2.8 says: 1–4 single quarters only, holds from 5, doubles from 9, fast pairs from 13; a double is always two hands', () => {
  for (const L of LEVELS) {
    const ns = L.song.notes, g = L.group;
    const has = (f) => ns.some((x) => (x[4] || '').includes(f)), holds = ns.some((x) => x[3] > 0);
    if (g === 1) { assert.ok(!holds && !has('d') && !has('t'), `level ${L.n}`); assert.ok(ns.every((x) => x[0] % 4 === 0), `level ${L.n}: quarters`); }
    if (g >= 2) assert.ok(holds, `level ${L.n}: no hold`);
    if (g >= 3) assert.ok(has('d'), `level ${L.n}: no double`);
    if (g >= 4) assert.ok(has('t'), `level ${L.n}: no fast pair`);
    for (const x of ns) if ((x[4] || '').includes('d')) { const tw = ns.filter((y) => y[0] === x[0]); assert.equal(new Set(tw.map((y) => M.hand(y[1]))).size, tw.length, `level ${L.n}`); }
  }
});
test('(4) the music (§2.12.ב): a 2-bar motif heard 3 times, ≥ 70% steps, no leap over an octave, range ≤ 15, the end on the tonic from a neighbour, no three leaps in a row', () => {
  for (const S of SONGS) { const m = M.musical(S); assert.ok(m.ok, `song ${S.id}: ${JSON.stringify(m)}`); }
});
test('(4) v3 (§2.13.2): verse 3 is the frozen full list; 10%–25% of the quarters are replaced by two eighths (the first the same time and pitch, the second half a beat later, the same pitch or ≤ 2 semitones toward the next note)', () => {
  for (const S of SONGS) {
    assert.ok(Array.isArray(S.v3) && !('var3' in S), `song ${S.id}: v3 is the data`);
    const v3 = M.verseNotes(S, 3), v1 = M.verseNotes(S, 1);
    assert.deepEqual(v3.map((n) => [n.s16, n.lane, n.midi]), S.v3.map((x) => [x[0], x[1], x[2]]), `song ${S.id}: the game plays v3`);
    const seconds = S.v3.filter((x) => x[4] === 'v'), rest = S.v3.filter((x) => x[4] !== 'v');
    assert.deepEqual(rest, S.notes, `song ${S.id}: every other note as in verse 1`);
    assert.equal(v1.length + seconds.length, v3.length);
    const share = seconds.length / S.notes.length;
    assert.ok(share >= 0.10 && share <= 0.25, `song ${S.id}: ${(share * 100).toFixed(1)}% split`);
    for (const y of seconds) {
      // the first eighth: the quarter itself, same time, lane and pitch (a plain quarter, or in 17–21 one note of a double, review r2)
      const xs = S.notes.filter((z) => z[0] === y[0] - 2);
      assert.ok(xs.length >= 1 && xs.length <= 2, `song ${S.id}: a second eighth with no first`);
      if (xs.length === 2) assert.ok([17, 18, 19, 21].includes(S.id) && xs.every((z) => z[4] === 'd'), `song ${S.id}: only a double's note may split`);
      const nx = S.notes.find((z) => z[0] > xs[0][0]);
      assert.equal(nx[0] - xs[0][0], 4, `song ${S.id}: not a quarter`); assert.equal(y[3], 0);
      const ok = xs.some((x) => !x[3] && (x[4] || '') !== 't' && (y[2] === x[2] || (Math.abs(y[2] - x[2]) <= 2 && Math.sign(y[2] - x[2]) === Math.sign(nx[2] - x[2]))));
      assert.ok(ok, `song ${S.id}: the passing tone ${xs.map((x) => x[2])}→${y[2]}→${nx[2]}`);
    }
  }
});
test('(4) the pattern differs (§2.12.ה): every two following levels differ by ≥ 20% in one of jumps, hand changes, holds, doubles or density', () => {
  for (let i = 1; i < SONGS.length; i++) assert.ok(M.differs(M.signature(SONGS[i]), M.signature(SONGS[i - 1])), `levels ${i} → ${i + 1}`);
});

// ── (5) solvable
test('(5) the bot without noise plays every level to "מושלם" (and the endless night\'s first 30 segments without a miss)', () => {
  for (const L of LEVELS) {
    const r = playLevel(L.song, calOf(L), { noise: false });
    assert.equal(r.grade, 'perfect', `level ${L.n}`); assert.equal(r.misses + r.discords, 0);
  }
  const ch = SHIR._endless(20261203, 30), r = M.judge(ch, botTaps(ch, { noise: false }));
  assert.equal(r.misses + r.discords, 0); assert.equal(r.hits, ch.notes.length);
});
test('(5) §2.12.ז.9: the clean bot holds at most one touch a hand and never taps one hand twice within 0.110 s', () => {
  for (const L of LEVELS) {
    const ch = M.buildChart(L.song, calOf(L)), taps = botTaps(ch, { noise: false });
    const last = [-Infinity, -Infinity], down = [0, 0];
    const ev = taps.map((x) => ({ ...x })).sort((a, b) => a.t - b.t || (a.up ? -1 : 1));
    for (const x of ev) {
      const h = M.hand(x.lane);
      if (x.up) { down[h]--; continue; }
      assert.ok(x.t - last[h] >= 0.110 - 1e-9, `level ${L.n}: hand ${h} at ${x.t}`); last[h] = x.t;
      const holding = ev.some((y) => y.up && M.hand(y.lane) === h && y.t > x.t && taps.some((z) => !z.up && z.p === y.p && z.t < x.t && z.lane === y.lane && z !== x && ch.notes.some((n) => n.hold > 0 && Math.abs(n.t - z.t) < 1e-9 && n.lane === z.lane && n.t + n.hold + 0.05 >= x.t)));
      assert.ok(!holding, `level ${L.n}: a tap with a holding hand at ${x.t}`);
    }
  }
});

// ── (6) determinism
test('(6) the same taps give the same result; the same botSeed gives the same taps', () => {
  const L = LEVELS[12], ch = M.buildChart(L.song, calOf(L));
  const a = botTaps(ch, { seed: 42, profile: 'medium' }), b = botTaps(ch, { seed: 42, profile: 'medium' }), c = botTaps(ch, { seed: 43, profile: 'medium' });
  assert.deepEqual(a, b); assert.notDeepEqual(a, c);
  const r1 = M.judge(ch, a), r2 = M.judge(M.buildChart(L.song, calOf(L)), b);
  assert.deepEqual(r1, r2); assert.equal(r1.hash, r2.hash);
  for (const p of Object.keys(PROFILES)) assert.equal(M.judge(ch, botTaps(ch, { seed: 7, profile: p })).hash, M.judge(ch, botTaps(ch, { seed: 7, profile: p })).hash);
});

// ── (7) the pause
test('(7) the pause: back 2.0 s; a note alive at the pause is not missed and is hit again in its time; a judged note is never judged twice', () => {
  const ch = mk([[10, 0], [11, 1], [11.05, 2, 1.0], [14, 3]]);
  const J = M.makeJudge(ch);
  J.tap(10, 0); J.tap(11.05, 2, 'h');                     // a hit, and a hold under way
  J.advance(11.1);                                          // 11.0 in lane 1 is inside its window at the pause (t + 0.1)
  const back = J.rewind(11.1);
  assert.ok(Math.abs(back - 9.1) < 1e-12);
  assert.equal(J.res[1], null);                             // alive
  assert.equal(J.S.strings, 3); assert.equal(J.holds.size, 0);   // the hold let go, no penalty
  // after "המשך": the song plays again from 9.1; a tap on the judged note's place costs nothing and judges nothing
  assert.equal(J.tap(9.9, 0).k, 'ghost'); assert.equal(J.res[0].t, 10); assert.equal(J.S.strings, 3);
  assert.equal(J.tap(10, 0).k, 'tremor'); assert.equal(J.res[0].t, 10);
  assert.equal(J.tap(11.0, 1).q, 'c');                       // the live one, in its time
  J.advance(13); assert.equal(J.S.misses, 0);
  // the pure judge with a pause entry gives the same
  const r = M.judge(ch, [{ t: 10, lane: 0 }, { t: 11.05, lane: 2, p: 'h' }, { pause: true, t: 11.1 }, { t: 9.9, lane: 0 }, { t: 11.0, lane: 1 }, { t: 14, lane: 3 }]);
  assert.equal(r.misses + r.discords, 0); assert.equal(r.hits, 4); assert.equal(r.grade, 'ok');
  // ghost protection ends at the pause point: a stray tap after it is a discord again
  assert.equal(J.tap(12.5, 0).k, 'discord');
  // L is 0 back to 0: rewind never goes before 0
  assert.equal(M.makeJudge(mk([[1, 0]])).rewind(0.5), 0);
});

// ── (8) the endless night
test('(8) the endless night (§2.13.3, §2.13.8): the same seed → the same order; K never drops (inside a quad of 0–19 by ≤ 0.05; the cycle\'s wrap aside); f up by 0.04 to 1.80', () => {
  const a = M.endlessOrder(20261203, 40, SONGS), b = M.endlessOrder(20261203, 40, SONGS), c = M.endlessOrder(20261204, 40, SONGS);
  assert.deepEqual(a, b); assert.notDeepEqual(a.slice(0, 20), c.slice(0, 20));
  assert.deepEqual(a.slice(0, 20).map((x) => x.song).sort((x, y) => x - y), Array.from({ length: 20 }, (_, i) => i + 1));
  // K is the stored value: k1 of songs 1–20, dense[2] of the windows of 9–24, every one in 0…1
  for (const S of SONGS) { if (S.id <= 20) assert.ok(S.k1 >= 0 && S.k1 <= 1); if (S.id >= 9) assert.ok(S.dense && S.dense[2] >= 0 && S.dense[2] <= 1); }
  const byK = SONGS.filter((S) => S.id <= 20).sort((x, y) => x.k1 - y.k1 || x.id - y.id).map((S) => S.id);
  const dense = SONGS.filter((S) => S.dense).sort((x, y) => x.dense[2] - y.dense[2] || x.id - y.id), top3 = dense.slice(-3).map((S) => S.id);
  for (let seed = 20261201; seed < 20261261; seed++) {
    const o = M.endlessOrder(seed, 45, SONGS);
    for (let q = 0; q < 20; q += 4) assert.deepEqual(o.slice(q, q + 4).map((x) => x.song).sort((x, y) => x - y), byK.slice(q, q + 4).sort((x, y) => x - y), `seed ${seed}: quad ${q / 4}`);
    for (let i = 1; i < 45; i++) {
      const sameQuad = i < 20 && i % 4 !== 0, wrap = i > 20 && o[i].song === top3[0] && o[i - 1].song === top3[2];
      if (wrap) continue;
      assert.ok(o[i].K >= o[i - 1].K - (sameQuad ? 0.05 + 1e-9 : 1e-12), `seed ${seed}: K drops at segment ${i} (${o[i - 1].K} → ${o[i].K})`);
    }
    assert.ok(o.slice(20).every((x) => x.song >= 9 && x.from === SONGS[x.song - 1].dense[0]));
    assert.ok(o[20].K >= o[19].K);
    assert.deepEqual(o.slice(-3).map((x) => x.song).sort(), top3.slice().sort(), `seed ${seed}: the cycle`);
  }
  // no window as hard as segment 19: straight to the cycle of the 3 hardest
  const flat = SONGS.map((S) => (S.id === 7 ? { ...S, k1: 0.99 } : S)), f = M.endlessOrder(1, 26, flat);
  assert.equal(f[19].song, 7); assert.deepEqual(f.slice(20, 26).map((x) => x.song), [...top3, ...top3]);
  for (let i = 0; i < 40; i++) assert.equal(M.endlessF(i), Math.min(1.8, Math.round((1 + 0.04 * i) * 1e6) / 1e6));
  assert.equal(M.endlessF(20), 1.8); assert.equal(M.endlessF(35), 1.8); assert.ok(M.endlessF(19) < 1.8);
  const ch = SHIR._endless(20261203, 30);
  for (let i = 1; i < ch.segs.length; i++) { const s0 = ch.segs[i - 1]; assert.ok(Math.abs(ch.segs[i].start - (s0.start + 9 * 4 * s0.b)) < 1e-9); }
  assert.ok(ch.segs.every((s) => s.ta >= 0.85 - 1e-12));
  // the endless chart grows without moving what was there
  const big = SHIR._endless(20261203, 36); assert.deepEqual(big.notes.slice(0, ch.notes.length).map((n) => n.t), ch.notes.map((n) => n.t));
  // the grade: 60% / the target / 130%
  assert.deepEqual(endlessBars(100), { ok: 60, good: 100, perfect: 130 });
  assert.equal(endlessGrade(59, 100), 'fail'); assert.equal(endlessGrade(60, 100), 'ok'); assert.equal(endlessGrade(130, 100), 'perfect');
});

// ── (9) the calibration
test('(9) the calibration: the median of the last 8 (the first 4 ignored), rejected when spread or out of range', () => {
  const beats = Array.from({ length: 12 }, (_, k) => 5 + k * 0.6);
  const taps = beats.map((b, k) => b + (k < 4 ? 0.25 : 0.12 + (k % 3) * 0.004));
  const r = M.calibrate(beats, taps);
  assert.equal(r.ok, true); assert.equal(r.ms, 124);
  // a wide spread: rejected
  const wide = beats.map((b, k) => b + 0.1 + (k % 2 ? 0.09 : -0.06));
  assert.equal(M.calibrate(beats, wide).ok, false); assert.equal(M.calibrate(beats, wide).why, 'spread');
  // the range −0.050 … 0.350
  assert.equal(M.calibrate(beats, beats.map((b) => b - 0.06)).why, 'range');
  assert.equal(M.calibrate(beats, beats.map((b) => b + 0.29)).ok, true);
  assert.equal(M.calibrate(beats, beats.map((b) => b - 0.05)).ok, true);
  assert.equal(M.calibrate(beats, []).ok, false);
  // one correction (§2.5): the calibration's alone when there is one, else the output latency
  assert.equal(M.delayOf({ shirCal: true, shirOffset: 120 }, { outputLatency: 0.08 }), 0.12);
  assert.equal(M.delayOf({ shirCal: false, shirOffset: 120 }, { outputLatency: 0.08 }), 0.08);
  assert.equal(M.delayOf({}, { outputLatency: 0, baseLatency: 0.01 }), 0.01);
  assert.equal(M.delayOf({}, {}), 0);
});

// ── (10) CAL
test('(10) CAL: L in [2, 5], s from the list, the rates kept for the three profiles, and every rate out of its target flagged', () => {
  const BAR = (g) => (g <= 2 ? 85 : g <= 4 ? 75 : 65), BAND = [null, [35, 65], [30, 55], [25, 45], [15, 35], [10, 25], [5, 15]];
  assert.equal(CAL.length, 24);
  for (const r of CAL) {
    const g = M.groupOf(r.n);
    assert.ok(r.L >= 2 && r.L <= 5, `level ${r.n}`); assert.ok(M.S_LIST.includes(r.s), `level ${r.n}`); assert.ok(r.dbpm <= 0 && r.dbpm >= -12);
    for (const k of ['b', 'm', 's']) assert.equal(r.rates[k].length, 3);
    const ok = (g <= 2 ? r.rates.b : r.rates.m)[0], pf = (g <= 4 ? r.rates.m : r.rates.s)[2];
    if (ok < BAR(g) || pf < BAND[g][0] || pf > BAND[g][1]) assert.ok(r.flag, `level ${r.n}: out of target and not flagged`);
  }
  assert.equal(ENDLESS_TARGETS.length, 5); assert.ok(ENDLESS_TARGETS.every((x, i) => x % 10 === 0 && (i === 0 || x > ENDLESS_TARGETS[i - 1])));
});

// ── (11) the sounds
test('(11) the sounds are made in Node in under 250 ms (about 55 of ≤ 1.2 s at 22,050 Hz), and the accompaniment grows with the verses', () => {
  renderAll(1);   // (warm the JIT once)
  const t0 = performance.now(), all = renderAll(0x5148), ms = performance.now() - t0;
  const n = Object.keys(all).length;
  assert.ok(n >= 40 && n <= 64, `${n} sounds`); assert.equal(bankJobs().length, n);
  assert.ok(ms < 250, `${ms.toFixed(0)} ms`);
  for (const a of Object.values(all)) assert.ok(a.length > 1000 && a.every((x) => Number.isFinite(x) && Math.abs(x) <= 1.0001));
  const ch = M.buildChart(SONGS[20], calOf(LEVELS[20])), v = ch.verses;
  const e1 = accompEvents(ch, v[0].start, v[0].end), e2 = accompEvents(ch, v[1].start, v[1].end);
  assert.equal(e1.filter((e) => e.k === 'clap').length, 0); assert.ok(e2.filter((e) => e.k === 'clap').length > 0);
  assert.equal(e1.filter((e) => e.k === 'cym').length, 1); assert.ok(e1.some((e) => e.k === 'chal'));
  assert.ok(e2.length > e1.length);
});

// ── the screen and the contract
test('the screen (§2.2): the lanes at 640×360 and 844×390, and the touch → lane rule (§2.12.ז.4)', () => {
  const a = M.lanesFor(640, 360);
  assert.ok(Math.abs(a.w - 73.6) < 1e-9); assert.ok(Math.abs(a.x[0] - 16) < 1e-9); assert.ok(Math.abs(a.x[1] + a.w - 169.2) < 1e-9);
  assert.ok(Math.abs(a.x[3] + a.w - 624) < 1e-9); assert.ok(Math.abs(a.yHit - 280.8) < 1e-9); assert.ok(a.padH >= 44 && a.w >= 44);
  const b = M.lanesFor(844, 390); assert.equal(b.w, 96); assert.ok(b.pad >= 72);
  assert.equal(M.laneAt(a, 30, 200), 0); assert.equal(M.laneAt(a, 120, 330), 1); assert.equal(M.laneAt(a, 600, 100), 3);
  assert.equal(M.laneAt(a, 320, 200), -1);                     // the middle: no tap at all
  assert.equal(M.laneAt(a, 169.2 + 40, 200), 1); assert.equal(M.laneAt(a, 169.2 + 40.5, 200), -1);
  assert.equal(M.laneAt(a, 30, 40), -1);                       // above y 48
  assert.equal(M.laneAt(a, 0, 200), 0);                        // the edge of the screen belongs to the nearest lane
  // §2.13.1: inside a rectangle always counts; between two lanes the nearest centre, a tie → the lower number
  for (let i = 0; i < 4; i++) { assert.equal(M.laneAt(a, a.x[i] + 0.01, 300), i); assert.equal(M.laneAt(a, a.x[i] + a.w - 0.01, 300), i); }
  assert.equal(M.laneAt(a, a.x[0] + a.w + a.gap / 2, 300), 0); assert.equal(M.laneAt(a, a.x[0] + a.w + a.gap / 2 + 0.01, 300), 1);
  assert.equal(M.laneAt(a, a.x[3] + a.w + 39.999, 300), 3); assert.equal(M.laneAt(a, a.x[3] + a.w + 40.01, 300), -1);
  assert.equal(M.laneAt(a, a.x[2] - 39.999, 300), 2); assert.equal(M.laneAt(a, a.x[2] - 40.01, 300), -1);
  // review round 1: each lane's hit zone is the whole column, from the top of the lane (y 48) down to the bottom of its button
  for (const Lx of [a, b, M.lanesFor(844, 390, 47, 47)]) {
    for (let l = 0; l < 4; l++) for (let y = Lx.yTop; y <= Lx.H; y += 3) {
      assert.equal(M.laneAt(Lx, Lx.x[l] + Lx.w / 2, y), l, `lane ${l} at y ${y}`);
      assert.equal(M.laneAt(Lx, Lx.x[l] + 1, y), l); assert.equal(M.laneAt(Lx, Lx.x[l] + Lx.w - 1, y), l);
    }
    assert.ok(Lx.yHit + Lx.padH <= Lx.H + 1e-9);
  }
  // §2.13.7: the calibration is kept as accepted, −50…350 ms
  assert.equal(M.delayOf({ shirCal: true, shirOffset: 300 }, {}), 0.3); assert.equal(M.delayOf({ shirCal: true, shirOffset: -50 }, {}), -0.05);
  assert.equal(M.delayOf({ shirCal: true, shirOffset: 500 }, {}), 0.35); assert.equal(M.delayOf({ shirCal: true, shirOffset: -90 }, {}), -0.05);
});
test('§2.13.9: 8 dense bars with every layer through the output chain (limiter, master 0.8, the clip) peak at ≤ 0.89', () => {
  const bank = renderAll(0x5148);
  assert.deepEqual({ ...LIMIT }, { threshold: -6, knee: 0, ratio: 20, attack: 0.001, release: 0.1, ceiling: 0.89 });
  const cc = clipCurve(); assert.equal(cc[0], Math.fround(-0.89)); assert.equal(cc[cc.length - 1], Math.fround(0.89)); assert.equal(cc[(cc.length - 1) / 2], 0);
  for (const id of [22, 24]) {
    const S = SONGS[id - 1], ch = M.buildChart(S, calOf(LEVELS[id - 1])), v = ch.verses[2], b = 4 * v.b;
    const from = v.start + S.dense[0] * b, { out, pre, sum } = mixOffline(ch, from, from + 8 * b, bank);
    const peak = (x) => x.reduce((m, y) => Math.max(m, Math.abs(y)), 0);
    assert.ok(peak(sum) > 0.3, `song ${id}: the mix is not silent`);
    assert.ok(peak(out) <= 0.89 + 1e-6, `song ${id}: peak ${peak(out)}`);
    assert.ok(out.every(Number.isFinite) && pre.every(Number.isFinite));
  }
});
test('review r2: the four lanes sound four different instruments (attack, length, register): kinor bowed, nevel plucked low, chalil breathy, tziltzal short and high', () => {
  const bank = renderAll(0x5148), W = 220;
  const feat = (l) => {
    const q = voiceOf(l, 67), x = bank[q.key], env = [];
    for (let i = 0; i + W <= x.length; i += W) { let s = 0; for (let j = 0; j < W; j++) s += x[i + j] * x[i + j]; env.push(Math.sqrt(s / W)); }
    const pk = Math.max(...env), ip = env.indexOf(pk);
    let dec = env.length; for (let i = ip; i < env.length; i++) if (env[i] < 0.2 * pk) { dec = i; break; }
    return { key: q.key, attack: (env.findIndex((e) => e >= 0.5 * pk) * W) / SR, decay: (dec * W) / SR, len: x.length / SR };
  };
  const [kin, nvl, chal, zil] = [0, 1, 2, 3].map(feat);
  assert.deepEqual([kin.key, nvl.key, chal.key, zil.key].map((k) => k.split('.')[0]), ['kin', 'nvl', 'chal', 'zil']);
  assert.equal(+nvl.key.split('.')[1], 55); assert.equal(+zil.key.split('.')[1], 79);      // the nevel an octave down, the tziltzal up
  assert.ok(kin.attack >= 0.01 && chal.attack >= 2 * kin.attack, `swells ${kin.attack} ${chal.attack}`);
  assert.ok(nvl.attack < 0.01 && zil.attack < 0.01, 'the plucked and the struck start at once');
  assert.ok(kin.decay > 0.6 && chal.decay > 0.6, 'the bowed and the blown are held');
  assert.ok(zil.len <= 0.4 && zil.decay < 0.3 && nvl.decay > 1.5 * zil.decay && nvl.len >= 1.0, `nevel ${nvl.decay}/${nvl.len}, tziltzal ${zil.decay}/${zil.len}`);
});
test('§2.13.4: the bot\'s miss chance stacks its additions and stays in 0…1', () => {
  assert.deepEqual(PROFILES.beginner.sigma, [0.045, 0.035]);
  const Mp = PROFILES.medium, n0 = { t: 10, lane: 0, flags: '', ta: 1.5 }, nd = { t: 10.1, lane: 2, flags: 'd', ta: 1.5 };
  const base = missP({ ...nd, flags: '' }, { ...n0, lane: 2 }, 1, Mp);                  // no addition
  const both = missP(nd, n0, 1, Mp);                                                     // a double right after a change of hand
  assert.ok(Math.abs(both - (base + 0.010 + 0.008 + 0.010 + 0.010)) < 1e-12, `${both} vs ${base}`);
  assert.equal(missP({ ...nd, ta: 0.9 }, n0, 40, Mp), 1);                                // clamped at 1
  assert.ok(missP(n0, null, 0, PROFILES.skilled) >= 0);
});
test('the contract: 24 levels and the endless night (opens after "רגיל" in 6), names without any divine name, the "חדש" cards in order', () => {
  const rows = SHIR.levels({ best: {} });
  assert.equal(rows.length, 25); assert.equal(rows[24].id, 'endless'); assert.equal(rows[24].locked, true); assert.equal(rows[24].unit, 'תווים');
  assert.equal(rows[0].locked, false); assert.equal(rows[1].locked, true);
  const open = SHIR.levels({ best: { 1: 'ok', 6: 'good' } });
  assert.equal(open[1].locked, false); assert.equal(open[24].locked, false);
  assert.equal(SHIR.kind, 'levels'); assert.equal(SHIR.id, 'shir');
  const BAD = /יהוה|ה'|אלהים|אלוהים|אדני|אדוני|שדי|צבאות|אל עליון|יה\b/;
  for (const S of SONGS) { assert.ok(!BAD.test(S.name), S.name); if (S.ref) assert.ok(!BAD.test(S.ref)); }
  for (const S of SONGS.filter((x) => x.name.startsWith('שיר של'))) assert.match(S.name, /^שיר של (יום (ראשון|שני|שלישי|רביעי|חמישי|שישי)|שבת) · תהלים [א-ת]{1,3}$/);
  assert.deepEqual(cardsFor(4, []), []); assert.deepEqual(cardsFor(13, ['shir:hold']).map((c) => c.id), ['shir:double', 'shir:trill']);
  assert.deepEqual(cardsFor(24, []).map((c) => c.id), ['shir:hold', 'shir:double', 'shir:trill', 'shir:split']);
});
test('run never throws: no root, a bad level → quit with no result', async () => {
  assert.equal((await SHIR.run({})).quit, true);
  assert.equal((await SHIR.run({ root: null, level: 3 })).grade, null);
  const r = await SHIR.run({ root: { replaceChildren() {} }, level: 99 }); assert.equal(r.quit, true);
});
test('no Math.random in the simulation (model, bot, songs, levels)', async () => {
  const fs = await import('fs');
  for (const f of ['model', 'bot', 'songs', 'levels']) assert.ok(!/Math\.random/.test(fs.readFileSync(new URL(`../src/game/ulam/shir/${f}.js`, import.meta.url), 'utf8')), f);
});
