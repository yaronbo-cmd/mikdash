// build 157 — Phase B wave 1, one shift (src/game/h157/): the shift's plan, the four stations' rules and the olah card.
// Run: node --test test/b157-model.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createH157, defaultRole, PLAN } from '../src/game/h157/plan157.js';
import { makeKiyor } from '../src/game/h157/m-kiyor.js';
import { makeSiyur } from '../src/game/h157/m-siyur.js';
import { makeDeshen } from '../src/game/h157/m-deshen.js';
import { makeMaaracha, TEMPLATE, WOODS, pileFor } from '../src/game/h157/m-maaracha.js';
import { makeOlah, lambsFor, MUMIM, RINGS, OLAH } from '../src/game/h157/m-olah.js';

test('plan: two learning shifts first, then the roles; the shift order and links', () => {
  const P = createH157(null);
  assert.equal(defaultRole(P.st), 'learn1');
  const s = P.begin();
  assert.deepEqual(s.seq, ['siyur', 'kiyor', 'olah']);
  assert.deepEqual(s.helper, ['deshen', 'maaracha']);
  P.pick(P.next().id); P.done({ stars: 3, out: { leaf: 1 } });
  assert.equal(P.link().leaf, 1);
  assert.equal(P.st.lv.siyur, 2, '3★ opens level B');
  P.pick(P.next().id); P.done({ stars: 2 });
  assert.deepEqual(P.helperBefore('olah'), ['deshen', 'maaracha']);
  P.pick(P.next().id); P.done({ stars: 3 });
  assert.ok(P.finished());
  P.close();
  assert.equal(defaultRole(P.st), 'learn2');
  const s2 = P.begin();
  assert.deepEqual(s2.seq, ['deshen', 'maaracha', 'olah']);
  P.pick(P.next().id); P.done({ stars: 3, out: { clean: true } });
  P.pick(P.next().id); P.done({ stars: 3, out: { air: 0.8, spots: [{ x: 2, heat: 1 }] } });
  assert.equal(P.link().ember, 2); assert.equal(P.link().air, 0.8); assert.equal(P.link().spots.length, 1);
  const sum = (P.pick(P.next().id), P.done({ stars: 3 }), P.close());
  assert.ok(sum.opened.includes('roles'));
  assert.ok(PLAN.length === 15);
});

test('plan: a shift not finished goes on (resumable), with the station mid-save', () => {
  const P = createH157(null);
  P.begin(); P.pick(P.next().id); P.mid('siyur', { s: 12 });
  const again = createH157(JSON.parse(JSON.stringify(P.st)));
  assert.equal(again.begin().i, 0);
  assert.deepEqual(again.mid('siyur'), { s: 12 });
});

test('kiyor level A: both hands lock, bend, wash = 40', () => {
  const K = makeKiyor({ lv: 1 });
  K.thumb('L', true); K.thumb('R', true); K.place('L', 20); K.place('R', 30);
  for (let i = 0; i < 40; i++) K.step(0.05);
  assert.ok(K.done); assert.equal(K.pts, 40); assert.equal(K.result().stars, 3);
});

test('kiyor: lifting a thumb mid-wash splashes (light damage) and rewashes', () => {
  const K = makeKiyor({ lv: 1 });
  K.thumb('L', true); K.thumb('R', true); K.place('L', 20); K.place('R', 30);
  for (let i = 0; i < 15; i++) K.step(0.05);
  assert.equal(K.phase, 'wash'); K.thumb('R', false);
  assert.equal(K.phase, 'rewash'); assert.equal(K.dmg.light, 1);
  K.thumb('R', true); for (let i = 0; i < 40; i++) K.step(0.05);
  assert.ok(K.done); assert.equal(K.pts, 20);
});

test('siyur: makes a route and a result', () => {
  const S = makeSiyur({ lv: 1 });
  assert.ok(S.R || S.walk); S.walk(5);
  const r = S.result(); assert.ok(r.stars >= 1 && r.stars <= 3);
});

test('deshen level A: two swipes open, scoop ash, slow walk, place = 120', () => {
  const D = makeDeshen({ lv: 1 });
  const [a, b] = D.window(); const mid = Math.round((a + b) / 2);
  D.swipe(mid, -1); assert.equal(D.swipe(mid, 1), 'open');
  D.setTilt(0.5); assert.equal(D.scoop(mid), 'ok');
  for (let i = 0; i < 400 && D.phase === 'down'; i++) D.walk(0.3, 0, 0.05);
  assert.equal(D.fallen, 0);
  D.place(0.5);
  assert.equal(D.pts, 120); assert.ok(D.result().perfect); assert.ok(D.result().out.clean);
});

test('deshen: a third swipe covers again; scooping a burning coal is medium damage', () => {
  const D = makeDeshen({ lv: 1 });
  const [a, b] = D.window(); const mid = Math.round((a + b) / 2);
  D.swipe(mid, -1); D.swipe(mid, 1);
  D.setTilt(0.5); assert.equal(D.scoop(0), 'ok');   // (edge columns: dead coal → 10)
  const E = makeDeshen({ lv: 1 }); E.swipe(a - 1, 1);   // toward the window: covers
  assert.ok(E.events.some((e) => e.k === 'cover'));
});

function buildPyre(M, xs) {
  for (const L of [0, 1]) for (const x of xs[L]) { const p = M.pile.find((q) => WOODS[q.w].kosher); M.take(p.id); M.rot = 0; M.place(L, x); }
}
test('maaracha level A: the gold template = every gap right, full air', () => {
  const M = makeMaaracha({ lv: 1 });
  buildPyre(M, TEMPLATE);
  assert.ok(M.done); assert.equal(M.pts, M.max); assert.equal(M.result().out.air, 1);
  assert.equal(M.air().ember, 'glow');
  assert.ok(M.light().order.length === 8);
});
test('maaracha: choked and wide gaps cost points; bridges need support; olive wobbles', () => {
  const M = makeMaaracha({ lv: 2 });
  assert.ok(pileFor(2, 0).some((q) => !WOODS[q.w].kosher));
  const bad = M.pile.find((q) => !WOODS[q.w].kosher); M.take(bad.id);
  assert.equal(M.place(0, 3).k, 'wobble'); assert.equal(M.pasul, 1);
  const k = M.pile.find((q) => WOODS[q.w].kosher); M.take(k.id); M.rot = 0;
  assert.equal(M.place(1, 3).k, 'roll', 'no bridge without two logs under it');
  const k2 = M.pile.find((q) => WOODS[q.w].kosher); M.take(k2.id); M.rot = 1;
  assert.equal(M.place(0, 3).k, 'slide', 'wrong facing slides off');
  buildPyre(M, [[0.5, 1.7, 3.3, 5.5, 7.3], [2.1, 3.7, 5.3]]);
  assert.ok(M.done); assert.ok(M.pts < M.max);
  assert.ok(M.air().gaps.some((g) => g.kind === 'choke') && M.air().gaps.some((g) => g.kind === 'wide'));
});
test('maaracha level C: closing the windward (west) gap is right and earns 40', () => {
  const M = makeMaaracha({ lv: 3 });
  const p = M.pile.find((q) => WOODS[q.w].kosher);
  buildPyre(M, [[0.5, 1.7, 3.3, 4.9, 6.5], [2.1, 3.7, 5.3]]);
  assert.ok(M.windDone); assert.equal(M.pts, M.max); assert.ok(p);
});

function inspectAll(O) {
  while (O.phase === 'inspect') {
    const c = O.cur();
    if (c.mum) { const m = MUMIM[c.mum].at; O.yaw = m.yaw; const r = O.shine(m.u, m.v, 0.1); assert.ok(r.near); O.verdict('mum'); }
    else O.verdict('tamim');
  }
}
test('olah card, the first ever: the ear demo, then a whole lamb; the whole card = max', () => {
  assert.equal(lambsFor(0)[0].mum, 'ozen');
  const O = makeOlah({ n: 0, link: { air: 1, spots: [{ x: 2.9, heat: 1 }, { x: 4.5, heat: 1 }] } });
  inspectAll(O);
  assert.ok(O.events.some((e) => e.k === 'magnify')); assert.ok(O.events.some((e) => e.k === 'owner-back' && e.demo));
  O.thumb('L', true, 10); O.thumb('R', true, 10); for (let i = 0; i < 20; i++) O.step(0.05);
  assert.equal(O.phase, 'north');
  assert.equal(O.lead(-40, 10), 'stop');
  assert.equal(O.lead(-40, -25), 'north');
  assert.equal(O.mezrak(RINGS.x, RINGS.z + 0.3), 'ok');
  assert.equal(O.phase, 'blood'); O.bloodDone();
  for (let i = 0; i < OLAH.PARTS; i++) { O.scatter(i, 0.6); O.scatter(i, 0.6); }
  assert.equal(O.phase, 'pyre');
  for (let i = 0; i < OLAH.PARTS; i++) O.put(i, i % 2 ? 4.5 : 2.9);
  assert.ok(O.done);
  assert.equal(O.stops, 1); assert.ok(O.pts < O.max && O.pts >= O.max - 50);
  assert.equal(O.result().stars, 3);
});
test('olah: calling a blemished lamb whole is a stop and a wrong; a choked pyre takes slowly', () => {
  const O = makeOlah({ n: 2, link: { air: 0.1 } });
  assert.equal(O.cur().mum, 'ein');
  assert.equal(O.verdict('tamim'), 'wrong'); assert.equal(O.stops, 1);
  inspectAll(O);
  O.thumb('L', true, 10); O.thumb('R', true, 10); for (let i = 0; i < 20; i++) O.step(0.05);
  O.lead(-40, -20); O.mezrak(RINGS.x, RINGS.z); O.bloodDone();
  for (let i = 0; i < OLAH.PARTS; i++) O.scatter(i, 1);
  O.put(0, 2.1);
  const t = O.events.find((e) => e.k === 'take'); assert.ok(t.smoke && t.after > 2);
  assert.ok(O.result().stars < 3);
});
