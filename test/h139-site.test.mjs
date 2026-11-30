// build 139: the new stage 01's site model (src/game/h139/site.js) — the whole stage played through by its rules: the chains (split →
// road → heap → wall → safe line → fill), the regions' order (the south after the south-west's rock, the east after a first region,
// the north's top after a second), the levels (up after 3 three-star completions), and the end with all four regions done.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createH139, NEED, ON_REGIONS } from '../src/game/h139/site.js';

function outOf(M, m) {
  const w = M.st.where || M.stationOf(m.k) || {}, r = w.region;
  if (m.k === 'choma') return { courses: 3 };
  if (m.k === 'miluy') { const safe = M.safeOf(r); return { cols: safe, stable: true }; }
  return {};
}
test('h139 site: the whole stage by its rules, every region done, never stuck', () => {
  const M = createH139(null);
  assert.equal(M.stationOf('bkia').station, 'n:quarry', 'the first split is the quarry (§6)');
  assert.ok(!M.regionOpen('s') && !M.regionOpen('e') && !M.regionOpen('n'));
  const order = [];
  for (let i = 0; i < 400 && !M.finished(); i++) {
    const m = M.next(); assert.ok(m, `a work is open at step ${i}: ${JSON.stringify(M.st.regions)} blocks ${M.st.blocks}`);
    M.pick(m.id); order.push(m.id + '@' + M.st.where.station);
    M.done({ stars: 3, pts: 100, q: 1, out: outOf(M, m) });
  }
  assert.ok(M.finished(), 'all four regions done');
  for (const r of ON_REGIONS) assert.ok(M.regionDone(r), r);
  assert.equal(M.st.regions.sw.courses, NEED.sw.courses);
  assert.ok(order.some((x) => x.startsWith('bkia') && x.endsWith('e:rock')) && order.some((x) => x.endsWith('n:rock')), 'the east and the north split');
  assert.ok(order.some((x) => x.endsWith('road:e')), 'the east road');
  assert.ok(M.st.lv.bkia >= 2 && M.st.lv.choma >= 2, 'levels went up');
  assert.equal(M.st.milestones.length, 0, '(the pack marks them)');
  assert.deepEqual(M.milestonesDue(), ['region1', 'region2', 'region3', 'region4']);
});
test('h139 site: the safe line caps the fill; a failed work builds nothing; progress never goes back', () => {
  const M = createH139(null); M.st.regions.sw.courses = 4; M.st.opened = 1;
  assert.deepEqual(M.safeOf('sw'), [2, 1.5]);
  M.st.cur = 'miluy1'; M.st.where = { region: 'sw', station: 'sw:fill' };
  M.done({ stars: 3, out: { cols: [4, 3], stable: true } });
  assert.deepEqual(M.st.regions.sw.cols, [2, 1.5]); assert.equal(M.st.regions.sw.stable, 0, 'not stable under the wall\'s line');
  const before = JSON.stringify(M.st.regions.sw);
  M.st.cur = 'hovala1'; M.st.where = { region: 'sw', station: 'road:n' }; M.st.blocks = 1;
  M.done({ stars: 1, out: { lost: true } }); assert.equal(M.st.regions.sw.pile, 0, 'a lost stone is no stone'); assert.equal(JSON.stringify(M.st.regions.sw), before);
});
