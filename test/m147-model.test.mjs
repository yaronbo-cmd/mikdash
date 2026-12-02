import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/game/midrash/model.js';

const R = (n, k, pre = 'a') => Array.from({ length: n }, (_, i) => ({ id: pre + i, ok: i < k }));
const fresh = () => M.norm({});

test('grades are exact fractions, no rounding', () => {
  assert.equal(M.gradeOf(5, 9), 'fail');      // 55.6%
  assert.equal(M.gradeOf(6, 10), 'ok');
  assert.equal(M.gradeOf(7, 9), 'ok');   // 77.8%
  assert.equal(M.gradeOf(8, 10), 'good');
  assert.equal(M.gradeOf(9, 9), 'perfect');
  assert.equal(M.gradeOf(0, 0), 'fail');
});
test('items pay once per id; the bonus pays only the difference', () => {
  const m = fresh();
  let r = M.scoreRound(m, { group: 4, level: 1, game: 'bodek', date: '2026-12-02', results: R(10, 8) });
  assert.equal(r.grade, 'good'); assert.equal(r.pay.items, 80); assert.equal(r.pay.bonus, 20);
  r = M.scoreRound(m, { group: 4, level: 1, game: 'bodek', date: '2026-12-02', results: R(10, 10) });
  assert.equal(r.grade, 'perfect'); assert.equal(r.pay.items, 20); assert.equal(r.pay.bonus, 20);
  r = M.scoreRound(m, { group: 4, level: 1, game: 'bodek', date: '2026-12-02', results: R(10, 10) });
  assert.equal(r.pay.total, 0);
});
test('hints count as wrong', () => {
  const m = fresh();
  const r = M.scoreRound(m, { group: 1, level: 1, game: 'x', date: 'd', results: [{ id: 'a', ok: true, hint: true }, { id: 'b', ok: true }] });
  assert.equal(r.right, 1);
});
test('baki needs two ≥80% rounds in two games with different questions; shalet two play-days later at ≥90%', () => {
  const m = fresh();
  let r = M.scoreRound(m, { group: 5, level: 1, game: 'g1', date: 'd1', results: R(10, 9, 'a') });
  assert.equal(r.after, 'intro');
  r = M.scoreRound(m, { group: 5, level: 1, game: 'g1', date: 'd1', results: R(10, 9, 'b') });
  assert.equal(r.after, 'intro', 'same game twice is not enough');
  r = M.scoreRound(m, { group: 5, level: 1, game: 'g2', date: 'd1', results: R(10, 9, 'a') });
  assert.equal(r.after, 'baki', 'g2 with a-set vs g1 with b-set: different games, different questions');
  r = M.scoreRound(m, { group: 5, level: 1, game: 'g2', date: 'd2', results: R(10, 10, 'c') });
  assert.equal(r.after, 'baki', 'one play-day later is too soon');
  r = M.scoreRound(m, { group: 5, level: 1, game: 'g1', date: 'd3', results: R(10, 9, 'd') });
  assert.equal(r.after, 'shalet');
});
test('two review rounds under 60% drop one state; rank never drops', () => {
  const m = fresh(); m.rank = 3;
  const s = M.level(m, 2, 1); s.st = 'baki';
  M.scoreRound(m, { group: 2, level: 1, game: 'g', review: true, date: 'd1', results: R(10, 5) });
  assert.equal(M.level(m, 2, 1).st, 'baki');
  M.scoreRound(m, { group: 2, level: 1, game: 'g', review: true, date: 'd2', results: R(10, 5) });
  assert.equal(M.level(m, 2, 1).st, 'intro'); assert.equal(m.rank, 3);
});
test('spaced review: wrong → due after 1, then 3, then 7 play-days, then done', () => {
  const m = fresh();
  M.scoreRound(m, { group: 1, level: 1, game: 'g', date: 'd1', results: [{ id: 'x', ok: false }] });
  assert.equal(m.items.x.due, 2);
  M.scoreRound(m, { group: 1, level: 1, game: 'g', review: true, date: 'd2', results: [{ id: 'x', ok: true }] });
  assert.equal(m.items.x.due, 2 + 3);
  M.scoreRound(m, { group: 1, level: 1, game: 'g', review: true, date: 'd5', results: [{ id: 'x', ok: true }] });
  assert.equal(m.items.x.due, 3 + 7);
  M.scoreRound(m, { group: 1, level: 1, game: 'g', review: true, date: 'd10', results: [{ id: 'x', ok: true }] });
  assert.equal(m.items.x.due, 0);
});
test('the triple rule: a triple wrong on its first submission makes its three items wrong', () => {
  const r = M.tripleResults([{ ids: ['a', 'b', 'c'], firstOk: true }, { ids: ['d', 'e', 'f'], firstOk: false }]);
  assert.deepEqual(r.map((x) => x.ok), [true, true, true, false, false, false]);
});

test('solo: with one game per level, two good rounds of different sets make baki', () => {
  const m = fresh();
  const res = (a) => a.map((id) => ({ id, ok: true }));
  M.scoreRound(m, { group: 4, level: 1, game: 'bodek', date: '2026-12-02', results: res(['a', 'b', 'c', 'd']), solo: true });
  const r = M.scoreRound(m, { group: 4, level: 1, game: 'bodek', date: '2026-12-02', results: res(['e', 'f', 'g', 'h']), solo: true });
  assert.equal(r.after, 'baki');
});

test('small pool: the same set on two different play-days makes baki; on the same day it does not', () => {
  const m = fresh();
  const res = (a) => a.map((id) => ({ id, ok: true }));
  M.scoreRound(m, { group: 9, level: 1, game: 'shemot', date: 'd1', results: res(['a', 'b', 'c', 'd']), solo: true, small: true });
  let r = M.scoreRound(m, { group: 9, level: 1, game: 'shemot', date: 'd1', results: res(['a', 'b', 'c', 'd']), solo: true, small: true });
  assert.equal(r.after, 'intro');
  r = M.scoreRound(m, { group: 9, level: 1, game: 'shemot', date: 'd2', results: res(['a', 'b', 'c', 'd']), solo: true, small: true });
  assert.equal(r.after, 'baki');
});
