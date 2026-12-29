// build 164 — Phase B wave 8: the five festivals' models (שתי הלחם, הביכורים, התקיעות, יום הכיפורים, הערבות), every level, by rule.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeShtei, makeBikurim, makeTekiot, makeYk, makeAravot, SH, LEANS, WAVE4, MINIM, MIKRA, phraseLen, TK, AR, gripFor, willow, hillsOf } from '../src/game/h164/m-moadim.js';

const stars = (M) => M.result().stars;
const full = (M) => { assert.ok(M.done, 'done'); assert.equal(M.pts, M.max, 'all points'); assert.equal(stars(M), 3); assert.ok(M.result().perfect); assert.ok(M.result().out.feat); };

/* ── שתי הלחם ── */
const riseTo = (M, dist = 0.6) => { let g = 0; while (M.h < 0.9 && g++ < 1000) M.rise(dist, 0.05); };
const shape = (M, len = 7, wid = 4, horn = 4) => { M.stretch(len, wid); M.lay(); for (let i = 0; i < 4; i++) M.pinch(i, horn); M.bake(); };
const playShtei = (M) => {
  while (M.phase === 'rise') { riseTo(M); M.take(); shape(M); }
  if (M.phase === 'tnufa') for (let s = 0; s < 4; s++) { M.hold(0, LEANS[s][0]); M.hold(1, LEANS[s][1]); M.wave(WAVE4[s]); }
};
test('ג shtei: perfect at every level (one loaf · two the same · and the lambs)', () => {
  for (const lv of [1, 2, 3]) { const M = makeShtei({ lv }); playShtei(M); full(M); }
  assert.equal(makeShtei({ lv: 1 }).max, 80); assert.equal(makeShtei({ lv: 3 }).max, 240);
});
test('ג shtei: the oven mouth speeds the rise; the buzz warns, then it falls; early = back to rise', () => {
  const a = makeShtei({ lv: 1 }), b = makeShtei({ lv: 1 }); a.rise(0, 1); b.rise(1, 1); assert.ok(a.h > b.h);
  const M = makeShtei({ lv: 1 });
  assert.equal(M.take(), 'young'); assert.equal(M.phase, 'rise');
  for (let i = 0; i < 200 && !M.events.some((e) => e.k === 'fall'); i++) M.rise(0, 0.05);
  const ks = M.events.map((e) => e.k); assert.ok(ks.indexOf('fizz') >= 0 && ks.indexOf('fizz') < ks.indexOf('fall'));
  riseTo(M); M.take(); assert.equal(M.lay(), 'short'); M.stretch(8, 4); assert.equal(M.lay(), 'over'); assert.equal(M.phase, 'shape');
  M.stretch(7, 4); M.lay(); assert.equal(M.pinch(0, 6), 'torn'); for (let i = 0; i < 4; i++) M.pinch(i, 4); M.bake();
  assert.ok(M.done); assert.ok(M.pts > 0 && M.pts < M.max); assert.ok(stars(M) < 3);
});
test('ג shtei: an unlike second loaf and a hand off the centre of gravity cost points, never below zero', () => {
  const M = makeShtei({ lv: 3 });
  riseTo(M); M.take(); shape(M); riseTo(M); M.take(); shape(M, 6.6, 3.6, 3.3);
  assert.ok(M.events.some((e) => e.k === 'unlike'));
  M.hold(0, -LEANS[0][0]); M.hold(1, LEANS[0][1]); assert.equal(M.wave('out'), 'slide'); assert.equal(M.step, 0);
  assert.equal(M.wave('up'), 'order');
  for (let s = 0; s < 4; s++) { M.hold(0, LEANS[s][0]); M.hold(1, LEANS[s][1]); M.wave(WAVE4[s]); }
  assert.ok(M.done); assert.ok(M.pts >= 0 && M.pts < M.max);
});

/* ── הביכורים ── */
const playBikurim = (M, basket = 'nitzarim') => {
  M.choose(basket); M.decorate('zayit'); M.ready();
  for (const k of MINIM) M.pick(k);
  let g = 0; while (M.phase === 'carry' && g++ < 5000) { const lean0 = Math.sin(M.walked * 9) * (basket === 'zahav' ? 0.25 : 0.5) + (basket === 'zahav' ? 0.3 : 0); M.carry(1, lean0 / 0.8, 0.05); }
  const read = () => { while (M.phase === 'read') { const len = M.listen(); M.repeat(len); } };
  read();
  for (const d of WAVE4) M.wave(d);
  read();
};
test('ד bikurim: perfect at every level, either basket; the decoration goes out', () => {
  for (const lv of [1, 2, 3]) for (const b of ['nitzarim', 'zahav']) { const M = makeBikurim({ lv, n: lv }); playBikurim(M, b); full(M); assert.equal(M.result().out.basket, b); assert.equal(M.result().out.decor, 'zayit'); }
  assert.equal(makeBikurim({ lv: 3 }).max, 160);
});
test('ד bikurim: the material says why (crushed fig, pressed grapes), carrying unbalanced shifts the figs, reading again', () => {
  const M = makeBikurim({ lv: 3 }); assert.equal(M.ready(), null); M.choose('zahav'); M.ready();
  assert.equal(M.pick('teenim'), 'crush'); assert.equal(M.pick('anavim'), 'press'); assert.equal(M.basketIn.length, 0);
  for (const k of MINIM) M.pick(k);
  for (let i = 0; i < 400 && M.phase === 'carry'; i++) M.carry(1, -1, 0.05);
  const cmp = M.events.find((e) => e.k === 'compare'); assert.ok(cmp && cmp.shifted > 0);
  assert.equal(M.repeat(1), 'listen'); const len = M.listen(); assert.equal(M.repeat(len * 0.4), 'again'); assert.equal(M.repeat(len), 'ok');
  M.repeat(M.listen()); assert.equal(M.phase, 'wave');
  assert.equal(M.wave('up'), 'against'); for (const d of WAVE4) M.wave(d);
  while (M.phase === 'read') M.repeat(M.listen());
  assert.ok(M.done); assert.ok(M.pts >= 0 && M.pts < M.max); assert.ok(M.events.some((e) => e.k === 'nach'));
  assert.ok(MIKRA.flat().every((s) => phraseLen(s) > 0));
});

/* ── התקיעות ── */
const tekia = (M, t, dur, side = 0.8) => { M.press('L', t); M.press('R', t + 0.05); M.release('L', t + side); return M.release('R', t + 0.05 + dur); };
const terua = (M, t, gap = 0.3) => { let r; for (let i = 0; i < 3; i++) { M.press('R', t + i * gap); r = M.release('R', t + i * gap + 0.2); } return r; };
const playTekiot = (M) => {
  if (M.phase === 'listen') M.heard();
  let t = 0;
  while (!M.done) { if (M.blast() === 'terua') { terua(M, t); t += 2; } else { tekia(M, t, M.ter * 3 + 0.1, 0.9); t += 5; } }
};
test('ה tekiot: perfect at every level, on Rosh Hashana and on a public fast', () => {
  for (const taanit of [false, true]) for (const lv of [1, 2, 3]) { const M = makeTekiot({ lv, taanit }); playTekiot(M); full(M); assert.equal(M.mid, taanit ? 'chatzotzrot' : 'shofar'); }
  assert.equal(makeTekiot({ lv: 3 }).max, 240);
});
test('ה tekiot: the sides must end first, together in, the terua sets the measure; retries cost, never below zero', () => {
  const M = makeTekiot({ lv: 2 });
  M.press('L', 0); M.press('R', 0); M.release('R', 1); assert.equal(M.release('L', 2), 'again'); assert.ok(M.events.some((e) => e.k === 'sidesLong'));
  M.press('L', 3); M.press('R', 4); M.release('L', 4.5); assert.equal(M.release('R', 7), 'again'); assert.ok(M.events.some((e) => e.k === 'apart'));
  assert.equal(tekia(M, 10, 1.2, 0.4), 'again'); assert.ok(M.events.some((e) => e.k === 'tooShort'));   // (under three teruot)
  assert.equal(M.echoes(2.1), 2); assert.equal(makeTekiot({ lv: 3 }).echoes(5), 0);
  tekia(M, 20, 3.1); assert.equal(M.blast(), 'terua');
  M.press('R', 30); assert.equal(M.release('R', 31), 'again');   // (a held note is no yevava)
  terua(M, 40, 0.5); assert.ok(Math.abs(M.ter - 1.2) < 1e-9);
  tekia(M, 50, M.ter * 3 + 0.1);
  assert.ok(M.done); assert.ok(M.pts > 0 && M.pts < M.max);
  const A = makeTekiot({ lv: 1 }); A.press('R', 0); assert.equal(A.release('R', 2), 'again'); assert.ok(A.events.some((e) => e.k === 'alone'));
});

/* ── יום הכיפורים ── */
test('ו yk: scoreless, nothing fails, always finishes with "הייתי שם"', () => {
  for (const [lv, early] of [[1, false], [3, true]]) {
    const M = makeYk({ lv, n: lv }); assert.equal(M.max, 0);
    if (early) assert.equal(M.bow(), 'early'); else { while (M.crowd < 0.7) M.time(0.05); assert.equal(M.bow(), 'with'); }
    M.rise(); assert.equal(M.phase, 'darkiyot');
    assert.equal(M.wave(), 'air'); const other = (M.prev + 1) % M.hills.length; assert.equal(M.look(other), 'hill'); assert.equal(M.look(M.prev), 'seen'); M.wave();
    M.stand('ulam'); M.approach(0.9); for (let i = 0; i < 200 && M.phase === 'lashon'; i++) M.time(0.1);
    assert.equal(M.phase, 'lashon'); M.approach(0.1); assert.ok(M.white < 0.1); for (let i = 0; i < 90 && M.phase === 'lashon'; i++) M.time(0.1); assert.equal(M.white, 1); assert.equal(M.phase, 'tahalucha');
    assert.equal(M.walkOn(1, 1), null); M.choosePlace('kg'); while (!M.done) M.walkOn(1, 0.5);
    assert.equal(M.pts, 0); assert.equal(M.result().stars, 3); assert.ok(M.result().out.feat); assert.ok(M.result().out.hayiti);
    assert.ok(!M.events.some((e) => e.k === 'score'));
  }
  assert.equal(hillsOf(0).hills.length, 5);
});

/* ── הערבות ── */
const playAravot = (M) => {
  if (M.phase === 'motza') M.cut(2);
  let g = 0; while (M.phase === 'gate' && g++ < 5000) M.carry(1, M.p > 0.4 && M.p < 0.8 ? 1 : 0, 0.05);
  while (M.phase === 'stand' || M.phase === 'settle') { if (M.phase === 'stand') M.release(gripFor(M.L, 3), 3); else M.time(0.05); }
  while (M.phase === 'hakafa') M.walkRound(1, 0.1);
  if (M.phase === 'chibut') M.beatOne();
};
test('ז aravot: perfect at every level; one round, seven only on the seventh day', () => {
  for (const day of [1, 7]) for (const lv of [1, 2, 3]) { const M = makeAravot({ lv, day }); playAravot(M); full(M); assert.equal(M.events.filter((e) => e.k === 'round').length, day === 7 ? 7 : 1); assert.equal(M.events.some((e) => e.k === 'chibut'), day === 7); }
  assert.equal(makeAravot({ lv: 3 }).max, 120);
});
test('ז aravot: the statics — too high stands upright, too low flops, too far slips, too close cannot reach; the lintel', () => {
  assert.equal(willow(11, gripFor(11, 3), 3).k, 'stands');
  assert.equal(willow(11, 0.99, 3).k, 'slip');
  assert.equal(willow(11, 0.7, 3).k, 'short');
  assert.equal(willow(11, gripFor(11, 0.3), 0.3).k, 'upright');
  assert.equal(willow(14, gripFor(14, 3), 3).k, 'flop');
  assert.equal(willow(11, gripFor(11, 3.9), 3.9).k, 'slip');
  const M = makeAravot({ lv: 3, day: 3 });
  assert.equal(M.cut(0), 'tooShort'); assert.equal(M.cut(3), 'tooHeavy'); M.cut(2);
  let st = 0; for (let i = 0; i < 400 && M.phase === 'gate'; i++) if (M.carry(1, 0, 0.05) === 'stuck') { st++; break; }
  assert.equal(st, 1); while (M.phase === 'gate') M.carry(1, 1, 0.05);
  assert.equal(M.release(0.7, 3), 'short'); assert.equal(M.phase, 'stand');
  playAravot(M); assert.ok(M.done); assert.ok(M.pts >= 0 && M.pts < M.max);
  const S = makeAravot({ lv: 1 }); S.release(gripFor(11, 3), 3); const sw = []; for (let i = 0; i < 6; i++) { S.time(0.05); sw.push(S.sway); }
  assert.ok(sw.some((v) => v > 0) && S.phase === 'settle');   // (a real sway before it rests)
});
