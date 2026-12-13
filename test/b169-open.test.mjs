// build 169: more minigames open together (ירון 13.12.2026; the open-world spec §4). Pure models only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSite165 } from '../src/game/h165/site165.js';
import { createH137 } from '../src/game/h137/model.js';

const run = (M, pickFirst, n = 400) => {
  const seen = []; let max = 0;
  for (let i = 0; i < n && !M.finished(); i++) {
    const O = M.open(); const ks = new Set(O.map((m) => m.k)); max = Math.max(max, ks.size); seen.push(ks.size);
    assert.ok(O.length > 0, 'never stuck');
    const m = pickFirst ? O[0] : O[O.length - 1];
    M.pick(m.id); M.done({ stars: 3, pts: 40, q: 1, out: { courses: 2, cols: [9, 9, 9, 9], stable: 1 } });
  }
  return { seen, max, finished: M.finished() };
};

const avg = (b169) => {
  let seed = 7, tot = 0, n = 0, max = 0; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let g = 0; g < 60; g++) {
    const M = createSite165(null, { cfg: 0, b169 });
    for (let i = 0; i < 400 && !M.finished(); i++) {
      const O = M.open(); assert.ok(O.length > 0, 'never stuck'); const k = new Set(O.map((m) => m.k)).size; tot += k; n++; max = Math.max(max, k);
      M.pick(O[Math.floor(rnd() * O.length)].id); M.done({ stars: 3, pts: 40, q: 1, out: { courses: 2, cols: [9, 9, 9, 9], stable: 1 } });
    }
    assert.ok(M.finished(), 'the stage is built');
  }
  return { a: tot / n, max };
};
test('stage 1 (v7): the split, the haul, the wall and the fill can all stand open together, and more are open on average', () => {
  const on = avg(undefined), off = avg(false);
  assert.equal(on.max, 4); assert.ok(on.a > off.a + 0.4, `${on.a} vs ${off.a}`);
});
test('stage 1 (v7): the physical order stays — first a split at the quarry, no haul before a block, no wall before a stone', () => {
  const M = createSite165(null, { cfg: 0 });
  assert.deepEqual(M.open().map((m) => m.k), ['bkia']);
  assert.equal(M.stationOf('bkia').station, 'n:quarry');
  M.pick(M.open()[0].id); M.done({ stars: 2 });
  const ks = M.open().map((m) => m.k); assert.ok(ks.includes('hovala')); assert.ok(!ks.includes('choma')); assert.ok(!ks.includes('miluy'));
});
test('stage 1 (v7): ?b169=0 keeps build 166 (one block and one heap stone at a time)', () => {
  const M = createSite165(null, { cfg: 0, b169: false });
  const r = run(M, true); assert.ok(r.finished); assert.ok(r.max <= 3);
});
test('stage 14: the planing opens with the cells; the gilding waits for both; the ceilings only on the walls', () => {
  const M = createH137(null); M.st.intro = 1;
  assert.deepEqual(M.open().map((m) => m.k).sort(), ['hakzaa', 'taim']);
  M.pick('hakzaa1'); M.done({ stars: 3 });
  assert.deepEqual(M.open().map((m) => m.k), ['taim']);
  assert.equal(M.wallsWanted(), 0);
  M.pick('taim1'); M.done({ stars: 3 });
  assert.equal(M.wallsWanted(), 3);
  assert.deepEqual(M.open().map((m) => m.k), ['zahav']);
});
