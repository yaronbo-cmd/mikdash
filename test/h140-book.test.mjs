// build 140 — stage 0 "התכנון": its addresses in the one book (rule 65; docs/specs/shlav-00-he.md v5 §6, §14.10, §15.2, §15.3, §15.8.4)
import test from 'node:test';
import assert from 'node:assert/strict';
import { BOOK, cellOf, nameOf } from '../src/game/world/grid.js';

test('book s00: every entry finite, named by its cell, inside its bounds, frozen, one id each', () => {
  const S = BOOK.s00, B = S.bounds, ids = new Set();
  assert.equal(S.stage, 0);
  assert.ok(Object.isFrozen(S) && Object.isFrozen(S.entries));
  for (const e of S.entries) {
    assert.ok(Number.isFinite(e.x) && Number.isFinite(e.z), e.id);
    const { k, r } = cellOf(e.x, e.z); assert.equal(e.cell, nameOf(k, r), e.id);
    assert.ok(e.x >= B.x0 && e.x <= B.x1 && e.z >= B.z0 && e.z <= B.z1, `${e.id} out of bounds`);
    assert.ok(/[֐-׿]/.test(e.label) && e.src, e.id);
    assert.ok(!ids.has(e.id), e.id); ids.add(e.id);
  }
  for (const id of ['yard', 'yard:wax', 'yard:rig', 'yard:wall', 'table', 'datum', 'sw:survey', 's:survey', 'e:survey', 'n:survey', 'oldhouse']) assert.ok(ids.has(id), id);
});

test('book s00: the spec\'s §6 table as written', () => {
  const at = (id) => BOOK.s00.entries.find((e) => e.id === id);
  const want = { yard: [-262, -140], 'yard:wax': [-270, -155], 'yard:rig': [-250, -120], 'yard:wall': [-240, -105], table: [27, 200], datum: [27, 66], 'sw:survey': [-255, 345], 's:survey': [0, 370], 'e:survey': [245, 100], 'n:survey': [-50, -350] };
  for (const [id, [x, z]] of Object.entries(want)) assert.deepEqual([at(id).x, at(id).z], [x, z], id);
  // the survey stations sit on stage 01's addresses (§6: "תחנות הסקר יושבות על כתובות שלב 1")
  const s1 = (id) => BOOK.s01.site.entries.find((e) => e.id === id);
  for (const [a, b] of [['sw:survey', 'sw:fill'], ['s:survey', 's:fill'], ['e:survey', 'e:fill'], ['n:survey', 'n:rock']]) assert.deepEqual([at(a).x, at(a).z], [s1(b).x, s1(b).z], a);
});

test('book s00: the old house on the Heichal\'s address, 60 × 60, its door east (§14.10)', async () => {
  const { HEICHAL } = await import('../src/places.js');
  const H = BOOK.s00.oldhouse;
  assert.equal(H.x1 - H.x0, 60); assert.equal(H.z1 - H.z0, 60); assert.equal(H.h, 60);
  assert.ok(H.x0 <= HEICHAL.x0 && H.x1 >= HEICHAL.x1 && H.z0 <= HEICHAL.z0 && H.z1 >= HEICHAL.z1);
});

test('book s00: each region\'s points by the rule of §15.8.4 (p at 0, 1/3, 2/3, 1 and 30 in; d at 1/4, 1/2, 3/4 and 15 in; o on the wall line)', () => {
  for (const r of ['sw', 's', 'e', 'n']) {
    const P = BOOK.s00.points[r], u = { x: (P.c2.x - P.c1.x) / P.len, z: (P.c2.z - P.c1.z) / P.len }, n = P.inward;
    const loc = (p) => ({ t: (p.x - P.c1.x) * u.x + (p.z - P.c1.z) * u.z, n: (p.x - P.c1.x) * n.x + (p.z - P.c1.z) * n.z });
    [0, 1 / 3, 2 / 3, 1].forEach((f, i) => { const q = loc(P['p' + (i + 1)]); assert.ok(Math.abs(q.t - f * P.len) < 0.02 && Math.abs(q.n - 30) < 1e-9, `${r} p${i + 1}`); });
    [0.25, 0.5, 0.75].forEach((f, i) => { const q = loc(P['d' + (i + 1)]); assert.ok(Math.abs(q.t - f * P.len) < 0.02 && Math.abs(q.n - 15) < 1e-9, `${r} d${i + 1}`); });
    for (const k of ['o1', 'o2', 'o3']) assert.ok(Math.abs(loc(P[k]).n) < 1e-9, `${r} ${k}`);
    // the inward direction points at the Mount's centre
    const mid = { x: (P.c1.x + P.c2.x) / 2, z: (P.c1.z + P.c2.z) / 2 };
    assert.ok((0 - mid.x) * n.x + (0 - mid.z) * n.z > 0, r);
  }
});
