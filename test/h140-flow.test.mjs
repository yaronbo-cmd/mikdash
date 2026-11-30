// build 140 — stage 0 in front of stage 01: the chain played through the wrapped model (pack0.js createH140), the first readiness, the
// ending's flag, stage 01 after it with the account (a partial approval → a tie debt paid by a haul), old saves skip stage 0.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createH140 } from '../src/game/h140/pack0.js';

const OUT = { seker: { q: 'exact', knots: [1, 1, 1] }, gram: { q: 'exact', lines: ['c1-c2'] }, kamut: { q: 'exact', heaps: { long: 10 } }, ishur: { q: 'exact' } };
test('stage 0: opening → the four documents in their chain (one open at a time) → ready → ended → stage 01 opens', () => {
  const M = createH140(null); const s0 = M.st.s0;
  assert.equal(M.open().length, 0, 'nothing before the opening'); s0.intro = 1;
  const order = [];
  for (let i = 0; i < 10 && !M.S0.ready(); i++) {
    const o = M.open(); assert.equal(o.length, 1, `one document open at a time: ${o.map((m) => m.id)}`);
    const m = o[0]; M.pick(m.id); order.push(m.id + '@' + M.st.where.station);
    M.done({ stars: 3, out: OUT[m.k] });
  }
  assert.deepEqual(order.map((x) => x.split('@')[0]), ['seker1', 'gram1', 'kamut1', 'ishur1']);
  assert.ok(order[0].endsWith('sw:survey') && order[1].endsWith('table') && order[2].endsWith('yard:wax') && order[3].endsWith('yard:rig'), order.join());
  assert.ok(M.S0.ready()); assert.equal(M.finished(), false);
  assert.deepEqual(s0.lines.sw, ['c1-c2']); assert.deepEqual(s0.knots.sw, [1, 1, 1]);
  s0.ended = 1;   // (the ending film sets it)
  const after = M.open().map((m) => m.id);
  assert.ok(after.some((id) => /^(bkia|hovala|choma|miluy)/.test(id)), 'stage 01 opens: ' + after);
  assert.ok(after.some((id) => /^(seker|gram|kamut|ishur)/.test(id)), 'the documents stay open (other regions, replays)');
});
test('stage 0: a partial approval leaves a tie debt in the south-west; old saves skip stage 0', () => {
  const M = createH140(null); M.st.s0.intro = 1;
  for (const k of ['seker', 'gram', 'kamut']) { M.pick(k + '1'); M.done({ stars: 3, out: OUT[k] }); }
  M.pick('ishur1'); M.done({ stars: 2, out: { q: 'partial' } });
  assert.equal(M.owed('sw').tie, 1);
  const O = createH140({ v: 1, intro: 1, done: ['bkia1'] });
  assert.equal(!!O.st.s0.ended, true);
});
