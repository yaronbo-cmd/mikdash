// build 163 — Phase B wave 7 = together without a server (src/game/h163/): the plan (one together station per shift, the friend's role
// merged in, the week's hooks, the flag), every together minigame's rules (careful play reaches the full score, careless play loses
// points), and the bundle ("צרור מסירה"): checked whole before the world changes; broken, doubled, other-version, self and gated bundles
// are refused; an interrupted shift keeps what it had. Run: node --test test/b163-model.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createH163, placeTogether, hook, hooksFull, weekKey, freshY, weekOf } from '../src/game/h163/plan163.js';
import { makeMadaf, makeKnafayim, makeChelki, makeMafteach, makeMaftechot, chelkiOf, MEET, ORDER, SYMS, symsOf, spotOf } from '../src/game/h163/m-yachad.js';
import { make, receive, encode, decode, validate, VER } from '../src/game/h163/bundle163.js';

/** play a helper-hand meeting perfectly: follow the open hand and hold */
function meetAll(D, dt = 0.05, max = 4000) { for (let i = 0; i < max && !D.done && D.phase !== 'plaque' && D.phase !== 'chain'; i++) { const H = D.hand; D.hold(H && H.open ? H.s : null); D.time(dt); } }

test('plan: every shift gets ONE together station, right after its own station; a friend role merges in and keeps it in place', () => {
  assert.deepEqual(placeTogether(['deshen', 'maaracha', 'olah'], 'torem', 'olah'), ['deshen', 'maaracha', 'madaf', 'olah']);
  assert.deepEqual(placeTogether(['shaar', 'nerot'], 'madshen', null), ['knafayim', 'shaar', 'nerot']);
  const M = createH163(null, {}); M.st.rank = 3; M.st.learned = 2; M.Y.way = 'friend';
  const s = M.begin('torem', 'regular', '2026-12-08', 'makriv');
  assert.equal(s.seq.filter((k) => k === 'madaf').length, 1);
  assert.equal(s.seq[s.seq.indexOf('maaracha') + 1], 'madaf');
  assert.equal(s.owner.dam, 1); assert.equal(s.owner.madaf, 0);
  assert.equal(s.seq[s.seq.length - 1], s.card);
});

test('madaf A: the good logs on the shelf, a bad one comes back, the partner takes — full score only without a bad log', () => {
  const D = makeMadaf({ lv: 1, n: 0, kind: 'etzim' });
  const good = D.pile.filter((l) => l.q === 'good').map((l) => l.id);
  for (const id of good) D.pick(id);
  assert.equal(D.phase, 'shelf');
  for (let i = 0; i < 400 && !D.done; i++) D.time(0.05);
  assert.ok(D.done); assert.equal(D.result().stars, 3); assert.ok(D.result().perfect);
  assert.deepEqual(D.out().item.logs, ['good', 'good', 'good']);
  const E = makeMadaf({ lv: 1, n: 0, kind: 'etzim' }); const bad = E.pile.find((l) => l.q !== 'good');
  assert.equal(E.pick(bad.id), 'bad'); assert.equal(E.back(bad.id), 'back');
  for (const l of E.pile.filter((x) => x.q === 'good')) E.pick(l.id);
  for (let i = 0; i < 400 && !E.done; i++) E.time(0.05);
  assert.ok(E.result().pts < D.result().pts);
});

test('madaf B–C: hand to hand with the helper (3 / 5 meetings); following the open hand catches; a fill spilt over the rim costs', () => {
  for (const lv of [2, 3]) {
    const D = makeMadaf({ lv, n: 1, kind: 'evarim' });
    for (const p of D.parts.slice()) D.place(p);
    assert.equal(D.phase, 'hand0');
    meetAll(D);
    assert.ok(D.done, 'lv ' + lv); assert.equal(D.out().yad, lv === 2 ? 3 : 5); assert.equal(D.result().stars, 3);
  }
  const F = makeMadaf({ lv: 2, n: 0, kind: 'mizrak' }); F.fill(true); for (let i = 0; i < 200 && F.phase === 'prep'; i++) F.time(0.05);
  assert.ok(F.spilt); assert.ok(F.pts <= 20);
});

test('madaf friend: the friend\'s thumb is the hand; a bundle\'s item skips the preparing', () => {
  const D = makeMadaf({ lv: 2, n: 0, kind: 'machta', friend: true, given: { shelf: 'machta', level: 1 } });
  assert.equal(D.phase, 'hand0');
  for (let j = 0; j < 3; j++) { D.friendHand(0.4, true); D.hold(0.42); for (let i = 0; i < 10; i++) D.time(0.05); }
  assert.ok(D.done); assert.equal(D.out().yad, 3);
});

test('knafayim: pushing with the helper\'s rhythm = one voice; pushing alone fast = creaks and a slam', () => {
  const D = makeKnafayim({ lv: 1, n: 0, style: 'diyuk' });
  for (let i = 0; i < 2000 && !D.done; i++) { if (D.a[0] < D.a[1] + 0.02) D.push(0, 0.55); D.time(0.02); }
  assert.ok(D.done); assert.ok(D.out().smooth, 'creaks ' + D.creaks);
  const E = makeKnafayim({ lv: 1, n: 0 });
  for (let i = 0; i < 2000 && !E.done; i++) { E.push(0, 1); E.time(0.02); }
  assert.ok(E.done); assert.ok(E.creaks > 0); assert.ok(E.result().pts < D.result().pts);
});

test('chelki: neither side alone can finish; asking + crossing out leaves the new one; level C\'s machta clue rules out nobody', () => {
  for (const lv of [1, 2, 3]) for (let n = 0; n < 6; n++) {
    const Z = chelkiOf(lv, n);
    const left = (side) => Z.K.filter((k) => !side.some((c) => (c.t === 'sign' && k.sign === c.v) || (c.t === 'saw' && k.today === c.v) || (c.t === 'order' && k.i === c.v))).length;
    assert.ok(left(Z.mine) > 1, `mine alone lv${lv} n${n}`); assert.ok(left(Z.theirs) > 1, `theirs alone lv${lv} n${n}`);
    assert.equal(left([...Z.mine, ...Z.theirs]), 1);
    if (lv === 3) assert.ok(Z.theirs.concat(Z.mine).some((c) => c.t === 'machta' && c.v === Z.a));
  }
  const D = makeChelki({ lv: 2, n: 2 });
  for (const c of D.theirs.slice()) D.ask(c.t === 'machta' ? 'saw' : c.t);
  for (let i = 0; i < D.N; i++) if (i !== D.a) D.cross(i);
  assert.ok(D.done, 'one left = known, no lot'); assert.equal(D.result().stars, 3); assert.ok(D.events.some((e) => e.k === 'won' && e.i === D.a));
  const E = makeChelki({ lv: 1, n: 0 }); assert.equal(E.cross(E.a), 'wrong');
});

test('mafteach: the slab needs both thumbs; the rings in Rambam\'s order (C: the blood first); the symbols of your shift open it', () => {
  const truth = symsOf({ mizrak: 2, five: 4, column: false, west: true });
  const D = makeMafteach({ lv: 3, n: 1, syms: truth });
  D.holdLift(true, 0.5); D.holdLift(false, 0.2); assert.equal(D.drops, 1);
  for (let i = 0; i < 30 && D.phase === 'lift'; i++) D.holdLift(true, 0.1);
  assert.equal(D.phase, 'order'); assert.deepEqual(D.rings, ORDER);
  assert.equal(D.put('ketoret', 1), 'wrong');
  ORDER.forEach((r, i) => D.put(r, i));
  assert.equal(D.phase, 'turn');
  for (const r of D.rings) { if (!D.knows(r)) assert.equal(D.ask(r), truth[r]); while (SYMS[r][D.sym[r]] !== truth[r]) D.turnRing(r); }
  assert.equal(D.tryOpen(), 'open'); assert.ok(D.out().opened);
  const E = makeMafteach({ lv: 2, n: 0, syms: truth }); assert.deepEqual(E.rings, ['five', 'ketoret', 'two']);
});

test('maftechot: catch the ring, hang the plaque, the blessing, the hook; the ring shows five plaques and "ועוד"', () => {
  const D = makeMaftechot({ lv: 3, n: 0, plates: ['🔥', '🕎', '🗝', '🌄', '🐑', '🪵'] });
  meetAll(D); assert.equal(D.phase, 'plaque');
  D.plaque('⭐'); D.blessed(); assert.equal(D.phase, 'chain');
  for (let i = 0; i < 2000 && !D.done; i++) { D.hold(D.hookAt == null ? 0.5 : D.hookAt); D.time(0.02); }
  assert.ok(D.done); const s = D.shown(); assert.equal(s.list.length, 5); assert.ok(s.more); assert.equal(s.list[4], '⭐');
});

test('week: three hooks of three circles, no team score; a new week empties them; the flag rises once', () => {
  const M = createH163(null, {}); const Y = M.Y;
  hook(Y, 'haavarnu', 5); assert.equal(weekOf(Y).hooks.haavarnu, 3);
  assert.deepEqual(hooksFull(Y), ['haavarnu']);
  const r = M.raise(); assert.ok(r.flag.includes('🤲')); assert.equal(M.raise(), null);
  Y.week.key = '2000-01-02'; weekOf(Y); assert.equal(Y.week.hooks.haavarnu, 0); assert.ok(Y.flag.includes('🤲'));
  assert.match(weekKey(new Date('2026-12-08T10:00:00Z')), /^2026-12-06$/);
});

test('bundle: game data only; checked whole first; gate, broken, version, twice and self are refused, the world untouched', () => {
  const A = freshY(), B = freshY();
  B.nick = 'שופר'; B.sym = '🗝';
  const r = make(B, 'item', { item: { shelf: 'etzim', logs: ['good', 'good', 'good'] } }, 7);
  assert.ok(r.ok);
  assert.equal(receive(A, r.code).why, 'gate');
  A.parents = true;
  const before = JSON.stringify(A);
  assert.equal(receive(A, 'not*a*code').why, 'broken');
  assert.equal(receive(A, encode({ ...r.b, v: VER + 1 })).why, 'version');
  assert.equal(receive(A, encode({ ...r.b, score: 999, item: { shelf: 'etzim', logs: ['gold'] } })).why, 'broken');
  assert.equal(JSON.stringify(A), before, 'refusals change nothing');
  const ok = receive(A, r.code, { week: true }); assert.ok(ok.ok);
  assert.equal(A.shelfIn.length, 1); assert.ok(!('score' in decode(r.code).b));
  assert.equal(receive(A, r.code).why, 'twice');
  assert.equal(receive(B, r.code).why, B.parents ? 'self' : 'gate');
  B.parents = true; assert.equal(receive(B, r.code).why, 'self');
  // extra fields never pass
  const v = validate({ ...r.b, name: 'דני', dinar: 50 }); assert.ok(v.ok); assert.ok(!('name' in v.b) && !('dinar' in v.b));
  // invitations: at most three waiting
  for (let i = 0; i < 5; i++) { const g = make(B, 'gift', { st: 'kiyor', lv: 1 }, 100 + i); receive(A, g.code); }
  assert.equal(A.invites.length, 3);
});

test('interrupted shift: a together station\'s mid-state snapshot restores; the shift resumes at the same station', () => {
  const D = makeMadaf({ lv: 2, n: 0, kind: 'evarim' });
  for (const p of D.parts.slice(0, 3)) D.place(p);
  const snap = D.snapshot();
  const E = makeMadaf({ lv: 2, n: 0, kind: 'evarim' }); E.restore(snap);
  assert.equal(E.placed.length, 3); assert.equal(E.phase, 'prep');
  const M = createH163(null, {}); M.st.rank = 1; M.st.learned = 2;
  const s = M.begin('torem', 'regular', '');
  const save = JSON.parse(JSON.stringify(M.st));
  const M2 = createH163(save, {}); assert.deepEqual(M2.shift().seq, s.seq); assert.equal(M2.nowK(), s.seq[0]);
});
