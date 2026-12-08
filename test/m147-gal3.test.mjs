import test from 'node:test';
import assert from 'node:assert/strict';
import * as AV from '../src/game/midrash/tik/avoda.js';
import * as TK from '../src/game/midrash/tik/rules.js';
import { CONTENT } from '../src/game/midrash/content.js';

const ITEMS = new Set(CONTENT.items.map((i) => i.id));
test('עבודת המקדש: every scene leads to exactly one service', () => {
  for (const s of AV.SCENES) assert.deepEqual(AV.candidates(s.c), [s.a], `${s.a}: ${s.c.join(',')} → ${AV.candidates(s.c).join(',')}`);
});
test('עבודת המקדש: every clue of a scene is TRUE for its answer (never unknown)', () => {
  for (const s of AV.SCENES) for (const id of s.c) assert.equal(AV.fits(s.a, id), true, `${s.a} ${id}`);
});
test('עבודת המקדש: no clue settles a scene alone', () => {
  for (const s of AV.SCENES) for (const id of s.c) assert.ok(AV.candidates([id]).length > 1, `${s.a}: ${id} alone`);
});
test('עבודת המקדש: every clue stands on a verified item in the pool', () => {
  for (const [id, c] of Object.entries(AV.CLUE)) assert.ok(ITEMS.has(c[4]), `${id} → ${c[4]}`);
});
test('עבודת המקדש: every service has a scene, and a round is 6 different services', () => {
  for (const n of AV.NAMES) assert.ok(AV.SCENES.some((s) => s.a === n), n);
  for (let s = 1; s < 60; s++) { const r = AV.makeRound(s); assert.equal(r.length, 6); assert.equal(new Set(r.map((x) => x.a)).size, 6); }
});
test('עבודת המקדש: each wrong word in any blank makes the card wrong; every right word is in the bank', () => {
  const B = AV.bank();
  for (const a of AV.NAMES) {
    const right = Object.fromEntries(AV.card(a).map((b) => [b.slot, b.right]));
    for (const b of AV.card(a)) { assert.ok(B.includes(b.right)); for (const w of B) if (w !== b.right) assert.equal(AV.wrongCount(a, { ...right, [b.slot]: w }), 1); }
  }
});
test('קרבן (wave 3): group 6 joins — the card asks how the blood is given, and חטאת is the one on the four horns', () => {
  assert.ok(TK.SPEC.slots.includes('dam'));
  assert.equal(TK.card('חטאת').find((b) => b.slot === 'dam').right, 'בארבע מתנות על ארבע הקרנות');
  assert.equal(TK.card('עולה').find((b) => b.slot === 'dam').right, 'בשתי מתנות שהן ארבע');
  // review gal3 r2: "שוגג שיש בו כרת" and "above the line" belong to the חטאת alone, so they are taught after the case, not as clues
  assert.match(TK.SPEC.more['חטאת'], /כרת/); assert.match(TK.SPEC.more['חטאת'], /מעל חוט הסיקרא/);
  assert.ok(!TK.SCENES.some((s) => s.c.includes('karet') || s.c.includes('up')));
});
test('groups 3, 6 and 8 are in the pool, every level open', () => {
  for (const g of [3, 6, 8]) for (let l = 1; l <= 4; l++) assert.ok(CONTENT.levels[`${g}-${l}`].open, `${g}-${l}`);
});

import * as D from '../src/game/midrash/data.js';
import * as M from '../src/game/midrash/model.js';
import * as RK from '../src/game/midrash/ranks.js';
import * as EI from '../src/game/midrash/games/eifo.js';
const fresh = () => M.norm({});
test('ranks 9–10: level-4 mastery + "עבודת המקדש"; rank 10 needs 5, 6, 7, 9 among 8 and the Yom Kippur test (90%)', () => {
  const m = fresh(); m.rank = 8;
  for (const g of [1, 2, 3, 4, 5, 6]) Object.assign(M.level(m, g, 4), { st: 'baki', one: 0 });
  assert.equal(RK.cond(m, 9).ok, false);
  m.tests = { 'combo-avoda': { best: 6, of: 6, passed: 4 } };
  assert.equal(RK.cond(m, 9).ok, true); assert.equal(RK.rise(m, 9), 9);
  for (const g of [1, 2, 3, 4, 8, 10, 11, 12]) M.level(m, g, 4).st = 'shalet';
  assert.equal(RK.cond(m, 10).ok, false, '5, 6, 7, 9 are a must'); assert.match(RK.cond(m, 10).text, /עבודת הקרבן/);
  for (const g of [5, 6, 7, 9]) M.level(m, g, 4).st = 'shalet';
  assert.equal(RK.cond(m, 10).ok, true);
  assert.equal(RK.rise(m, 10), 0, 'no rank 10 before the Yom Kippur test');
  const d = RK.ykDraw(); assert.ok(d.length >= 6, 'the test has questions: ' + d.length);
  assert.equal(RK.passOf(10, 10), 9); assert.equal(RK.passOf(10, 7), 7);
  RK.testDone(m, 10, RK.PASS); assert.equal(RK.rise(m, 10), 10);
  assert.equal(RK.RANKS[10].garb, 'midrash-garb-zahav');
});
test('איפה אני: every place inside the plan, distinct, and a round of 5 different places', () => {
  for (const L of EI.LOCS) assert.ok(L.x > -215 && L.x < 150 && L.z > -105 && L.z < 105 && L.src, L.id);
  for (let s = 1; s < 40; s++) { const r = EI.pickRound(s); assert.equal(new Set(r.map((x) => x.id)).size, 5); }
  assert.equal(EI.distOf({ x: 0, z: 0 }, [3, 4]), 5);
});
test('the Yom Kippur draw is only Yom Kippur, only playable games', () => {
  // review gal3 r2: an explicit list of the Yom Kippur items (the lots, the red thread, the reading never say "כיפור"), all five games
  const d2 = RK.ykDraw(); assert.ok(d2.length >= 20, 'all the Yom Kippur questions: ' + d2.length);
  for (const id of ['md-2-04', 'md-2-05', 'md-3-13']) assert.ok(d2.some((x) => (x.u.item || x.u.Q.item) === id), id);
  for (const x of d2) { const it = D.item(x.u.item || x.u.Q.item); assert.equal(it.group, 11); assert.ok(RK.YK_ITEMS.includes(it.id) || RK.YK.test(it.he + ' ' + (it.more || '')), it.id); }
});

test('review gal3 r1: "איפה אני" — no two places within 2 × NEAR (the right circles never overlap)', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../src/game/midrash/games/eifo.js', import.meta.url), 'utf8');
  const L = [...src.matchAll(/\{ id: '(\w+)'[^\n]*? x: (-?\d+), z: (-?\d+)/g)].map((m) => [m[1], +m[2], +m[3]]);
  assert.equal(L.length, 9);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) assert.ok(Math.hypot(L[i][1] - L[j][1], L[i][2] - L[j][2]) >= 24, `${L[i][0]} ~ ${L[j][0]}`);
});

test('review gal3 r2: "איפה אני" — בית המטבחיים is an area (the map spot), right anywhere inside it, and no other place is right near it', () => {
  const M = EI.LOCS.find((L) => L.id === 'mitbach');
  assert.deepEqual(M.zone, [-62, -56, 48, 30]);
  assert.equal(EI.isRight(M, [-60, -28]), true); assert.equal(EI.isRight(M, [-16, -54]), true); assert.equal(EI.isRight(M, [-38, -20]), false);
  assert.equal(EI.missOf(M, [-38, -20]), 6);
  for (const L of EI.LOCS) if (L !== M) assert.ok(EI.zoneDist(M.zone, [L.x, L.z]) >= EI.NEAR, `${L.id} is ${EI.zoneDist(M.zone, [L.x, L.z])} from the area`);
});

test('review gal3 r3: every Yom Kippur item stands on a Yom Kippur source, and no group-11 item from those sources is left out', () => {
  const YKSRC = /יומא|עבודת יום הכפורים|במדבר כט, ז/;
  for (const id of RK.YK_ITEMS) { const it = D.item(id); assert.match(it.source || it.src, YKSRC, id); }
  const all = CONTENT.items.filter((i) => i.group === 11 && YKSRC.test(i.source || i.src || ''));
  const missing = all.filter((it) => !RK.YK_ITEMS.includes(it.id)).map((it) => it.id);
  assert.deepEqual(missing, [], 'Yom Kippur items left out of the test: ' + missing.join(', '));
});

test('review gal3 r3: the Yom Kippur test has no book — memune passes noHints, the gates draw no 📖 and book() itself refuses', async () => {
  const fs = await import('node:fs');
  const mm = fs.readFileSync(new URL('../src/game/midrash/memune.js', import.meta.url), 'utf8');
  const sh = fs.readFileSync(new URL('../src/game/midrash/games/shearim.js', import.meta.url), 'utf8');
  assert.match(mm, /noHints: n === 10/);
  assert.match(sh, /if \(!o\.noHints\) card\.appendChild\(btn\('mz-book'/);
  assert.match(sh, /async function book\(q, card\) \{\n\s+if \(o\.noHints\) return;/);
});
