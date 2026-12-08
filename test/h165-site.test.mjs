// build 165: the new stage 1 v7's site (src/game/h165/site165.js) over build 139's: the configurations in turn, the level by 3 stars in
// 3 DIFFERENT configurations, one record per stone from the quarry to the wall (spec v7 §2.8, §2.9, §7; §12 condition 9's chain).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSite165, cfgAsked } from '../src/game/h165/site165.js';

const run = (M, k, res) => { const m = M.visitOf(k); assert.ok(M.pick(m.id), 'pick ' + k); return M.done(res); };

test('h165 site: one stone record from the quarry, down the road, into the wall', () => {
  const M = createSite165(null, { cfg: null });
  // the first split is the quarry's: a record waits there with its length and quality
  assert.equal(M.stationOf('bkia').station, 'n:quarry');
  run(M, 'bkia', { stars: 3, out: { stone: { len: 3, q: 'sharp' } } });
  const s = M.nextLoad(); assert.ok(s); assert.equal(s.len, 3); assert.equal(s.at, 'quarry'); assert.equal(M.steps(), 1);
  // the haul carries that very record to the region's heap, with its scratches; the conquered sections are kept
  const where = M.stationOf('hovala'); assert.ok(where);
  run(M, 'hovala', { stars: 3, out: { scratches: 1, conquered: [0, 2, 3], road: 'road:n', dest: where.region } });
  assert.equal(s.at, 'pile:' + where.region); assert.equal(s.scratches, 1); assert.deepEqual(M.roadOf('road:n'), [0, 2, 3]);
  // the wall lays it: "my stone" is that record, and it stays in the wall
  assert.equal(M.mineFor(where.region).id, s.id);
  if (M.stationOf('choma')) { run(M, 'choma', { stars: 3, out: { courses: 3, mine: s.id, signed: true } }); assert.equal(s.at, 'wall:' + where.region); assert.ok(s.signed); }
});

test('h165 site: the configurations go in turn; the level rises only after 3 stars in 3 different ones', () => {
  const M = createSite165(null, { cfg: null });
  M.autoTo((m) => m.id === 'bkia1');
  const seen = [];
  for (let i = 0; i < 4; i++) { seen.push(M.cfgOf('bkia', 1)); M.st.cur = 'bkia1'; M.st.where = { region: 'sw', station: 'sw:rock' }; M.done({ stars: i < 2 ? 3 : 1 }); }
  assert.deepEqual(seen, [0, 1, 2, 3]);
  assert.equal(M.st.lv.bkia, 1, 'two distinct three-star configurations are not enough');
  // the same configuration twice more does not count again
  M.st.cur = 'bkia1'; M.st.where = { region: 'sw', station: 'sw:rock' }; assert.equal(M.cfgOf('bkia', 1), 0); M.done({ stars: 3 });
  assert.equal(M.st.lv.bkia, 1);
  M.st.cur = 'bkia1'; M.st.where = { region: 'sw', station: 'sw:rock' }; assert.equal(M.cfgOf('bkia', 1), 1); M.done({ stars: 3 });
  assert.equal(M.st.lv.bkia, 1);
  M.st.cur = 'bkia1'; M.st.where = { region: 'sw', station: 'sw:rock' }; assert.equal(M.cfgOf('bkia', 1), 2); const r = M.done({ stars: 3 });
  assert.equal(M.st.lv.bkia, 2); assert.ok(r.up);
});

test('h165 site: a page asks for a configuration (&cfg=1…4); the fill\'s stains become the wall\'s pressure points', () => {
  assert.equal(cfgAsked('#choma3&cfg=2'), 1); assert.equal(cfgAsked('?x=1'), null);
  const M = createSite165(null, { cfg: 3 }); assert.equal(M.cfgOf('miluy', 1), 3);
  M.autoTo((m) => m.id === 'miluy2'); M.done({ stars: 2, out: { cols: [4, 3], press: [2, 6] } });
  assert.deepEqual(M.pressFor('sw'), [2, 6]);
});

test('h165 site: a stone that falls to the Kidron keeps its record; the free retry hauls the same stone (rule 67, round 2)', () => {
  const M = createSite165(null, { cfg: null });
  run(M, 'bkia', { stars: 3, out: { stone: { len: 2, q: 'jag' } } });
  const s = M.nextLoad(); assert.ok(s);
  run(M, 'hovala', { stars: 1, out: { lost: true, scratches: 0 } });
  assert.equal(s.at, 'quarry'); assert.equal(s.falls, 1); assert.equal(M.nextLoad().id, s.id);
  const where = M.stationOf('hovala'); assert.ok(where);
  run(M, 'hovala', { stars: 3, out: { scratches: 0, conquered: [], road: 'road:n', dest: where.region } });
  assert.equal(s.at, 'pile:' + where.region); assert.equal(s.q, 'jag');
});
