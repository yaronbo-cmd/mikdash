// build 172: the forks inside a Phase B shift (docs/specs/shlav-b-he.md v4.5.1 §1.1א) — node --test test/b172-tzmatim.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createH164, openAt } from '../src/game/h164/plan164.js';
import { wrapModel172 } from '../src/game/h172/plan172.js';
import { FORKS } from '../src/game/h172/tzmatim.js';

const mk = (rank = 5) => { const M = wrapModel172(createH164({ v: 8, rank, learned: 2, intro: 1, stars: 200 }, { now: () => Date.UTC(2026, 11, 16, 9), yom: 'chol' }), openAt); return M; };
const at = (M, fid, role) => { M.toFork(fid, role, (r) => M.begin(r, 'regular', 'd')); return M; };
const ks = (M) => M.open().map((m) => m.k).sort().join(',');
const play = (M, k) => { const m = M.open().find((q) => q.k === k) || M.visitOf(k); assert.ok(M.pick(m.id), 'pick ' + k); M.done({ stars: 3 }); };

test('fork 1: both works open, picking the slaughter gives the dishun to the shadow', () => {
  const M = at(mk(4), 'ptiha', 'madshen');
  assert.equal(ks(M), 'dam,zahav');
  play(M, 'dam');
  const s = M.shift();
  assert.equal(s.fork.ptiha, 'A');
  assert.ok(s.helped.includes('zahav'), 'the dishun done by the live shadow');
  assert.ok(!s.seq.includes('zahav'));
  assert.equal(M.nowK(), 'nerot');
  assert.deepEqual(M.st.yoman.ptiha, { A: 1, B: 0 });
  assert.equal(M.fork(), null);
});
test('fork 1: the role’s own side is open too; the other side to the shadow', () => {
  const M = at(mk(4), 'ptiha', 'makriv');
  assert.equal(ks(M), 'dam,zahav');
  play(M, 'zahav');
  const s = M.shift();
  assert.ok(s.helped.includes('dam')); assert.ok(!s.seq.includes('dam'));
  assert.ok(s.seq.includes('nituach'), 'the role goes on after the fork');
});
test('fork 1: no fork below rank 4, none for a role with neither side', () => {
  const M = mk(3); M.begin('makriv', 'regular', 'd');
  assert.equal(M.fork(), null);
  const M2 = at(mk(5), 'ptiha', 'shomer'); assert.equal(M2.fork(), null);
});
test('fork 1: the memune does both, in the order he picks', () => {
  const M = at(mk(5), 'ptiha', 'memune');
  play(M, 'zahav');
  assert.equal(M.nowK(), 'dam');
  play(M, 'dam');
  assert.equal(M.nowK(), 'nerot');
  assert.equal(M.shift().helped.includes('dam'), false);
});
test('fork 2: the kaf side — the machta and the piling to the shadow, the kaf leaves no star', () => {
  const M = at(mk(5), 'ketoret', 'ketoret');
  assert.equal(ks(M), 'kaf,machta');
  const n0 = M.shift().seq.length;
  play(M, 'kaf');
  const s = M.shift();
  assert.ok(s.helped.includes('machta') && s.helped.includes('tzvira'));
  assert.equal(M.nowK(), 'haktara');
  assert.ok(!s.seq.includes('kaf') && !s.res.kaf);
  assert.ok(s.seq.length <= n0);
  assert.deepEqual(M.helperBefore('haktara'), []);
});
test('fork 2: the machta side — the piling is his (Tamid 6:2), the burning is the helper’s clip after it', () => {
  const M = at(mk(5), 'ketoret', 'ketoret');
  play(M, 'machta');
  assert.equal(M.nowK(), 'tzvira');
  play(M, 'tzvira');
  const s = M.shift();
  assert.ok(!s.helped.includes('haktara') && s.helper.includes('haktara'));
  assert.ok(M.helperBefore(M.nowK()).includes('haktara'));
});
test('fork 2: memune with the kaf first: kaf, machta, piling, burning', () => {
  const M = at(mk(5), 'ketoret', 'memune');
  play(M, 'kaf');
  assert.deepEqual(M.shift().seq.slice(M.shift().i, M.shift().i + 3), ['machta', 'tzvira', 'haktara']);
});
test('save: leaving before the choice comes back to the fork; after it to the chosen work', () => {
  const M = at(mk(4), 'ptiha', 'madshen');
  const saved = JSON.parse(JSON.stringify(M.st));
  const M2 = wrapModel172(createH164(saved, { yom: 'chol' }), openAt);
  assert.equal(ks(M2), 'dam,zahav');
  const m = M2.open().find((q) => q.k === 'zahav'); M2.pick(m.id);
  const M3 = wrapModel172(createH164(JSON.parse(JSON.stringify(M2.st)), { yom: 'chol' }), openAt);
  assert.equal(M3.fork(), null); assert.equal(M3.nowK(), 'zahav');
});
test('both forks in one memune shift, never more than two', () => {
  assert.equal(FORKS.length, 2);
});
test('no clip of the helper before the fork shows a side', () => {
  const M = at(mk(4), 'ptiha', 'madshen');
  assert.equal(M.nowK(), 'zahav');
  assert.deepEqual(M.helperBefore('zahav'), []);
});
test('rule 67 r2: the top count leaves the kaf out — it does not jump when the kaf is taken', () => {
  const M = at(mk(5), 'ketoret', 'ketoret');
  const of0 = M.count()[1];
  play(M, 'kaf');
  const [n, of] = M.count();
  assert.equal(of, of0);
  assert.ok(n <= of);
});
test('rule 67 r1: the diary line shows both sides, the one never done as "טרם ביצעת"', async () => {
  const { diaryLine } = await import('../src/game/h172/tzmatim.js');
  const M = at(mk(4), 'ptiha', 'madshen'); play(M, 'dam');
  const line = diaryLine(M.st, FORKS[0], M.shift());
  assert.match(line, /✋ השחיטה/); assert.match(line, /○ דישון מזבח הזהב \(טרם ביצעת\)/);
});
