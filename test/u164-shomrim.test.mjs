// ── u164 ── "משמרות השומרים" (copied from Mini Metro): the pure engine (src/game/ulam/shomrim/model.js, levels.js) and the module.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeShomrim, allowedLink, CFG } from '../src/game/ulam/shomrim/model.js';
import { LEVELS, POSTS, ORDER24, TUNNEL, levelOf } from '../src/game/ulam/shomrim/levels.js';
import { SHOMRIM } from '../src/game/ulam/shomrim/index.js';
import fs from 'node:fs';

const runTo = (M, t, each) => { let n = 0; while (!M.over && M.phase === 'play' && M.t < t && n++ < 1e6) { M.step(); if (each) each(); } };
const line = (M, ids) => { const r = M.startAt(ids[0]); assert.ok(r, 'start ' + ids[0]); for (const id of ids.slice(1)) assert.equal(M.drag(r.line, r.end, id), 'add', id); return M.lineOf(r.line); };

test('24 posts (מידות א, א): 3 of kohanim, 21 of levites — 5 Mount gates, 4 Mount corners, 5 court gates, 4 court corners, 3 chambers', () => {
  assert.equal(POSTS.length, 24); assert.equal(new Set(POSTS.map((p) => p.id)).size, 24);
  assert.deepEqual(POSTS.filter((p) => p.kind === 'kohen').map((p) => p.he).sort(), ['בית אבטינס', 'בית הניצוץ', 'בית המוקד'].sort());
  assert.equal(POSTS.filter((p) => p.kind === 'levi').length, 21);
  assert.deepEqual([...ORDER24].sort(), POSTS.map((p) => p.id).sort());
  assert.deepEqual(ORDER24.slice(0, 5).sort(), ['chuldaE', 'chuldaW', 'kiponos', 'shushan', 'tadi']);   // the Mount's gates first
  assert.deepEqual(ORDER24.slice(-3), ['korban', 'parochet', 'kaporet']);                              // the last three
  // the UI calls them "עמדות שמירה", never "משמרות"
  for (const f of ['levels.js', 'view.js', 'model.js']) { const src = fs.readFileSync(new URL('../src/game/ulam/shomrim/' + f, import.meta.url), 'utf8'); assert.ok(!/'[^']*משמרות[^']*'|`[^`]*משמרות[^`]*`/.test(src.replace(/משמרות השומרים/g, '')), f); }
  // the touch: posts are far enough apart for 64 px targets at a 640×360 phone (3.2 px a unit → 20 units), with a little give
  for (const a of POSTS) for (const b of POSTS) if (a !== b) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 18, `${a.id}–${b.id}`);
});

test('the module: contract, three levels (8 posts short night · all 24 · winter with the kohanim up), locking', () => {
  assert.equal(SHOMRIM.id, 'shomrim'); assert.equal(SHOMRIM.kind, 'levels');
  for (const k of ['card', 'levels', 'run']) assert.equal(typeof SHOMRIM[k], 'function');
  assert.equal(SHOMRIM.levels().length, 3);
  assert.deepEqual(SHOMRIM.levels({ best: { 1: 'good' } }).map((l) => l.locked), [false, false, true]);
  assert.equal(levelOf(1).posts.length, 8); assert.equal(levelOf(2).posts.length, 24); assert.equal(levelOf(3).posts.length, 24);
  assert.ok(levelOf(1).watchT * 3 < levelOf(2).watchT * 3 && levelOf(2).watchT < levelOf(3).watchT);
  assert.ok(levelOf(3).lines < levelOf(2).lines); assert.equal(levelOf(3).high, true);
});

test('posts come gradually; a post not visited dozes (head down, torch dim) and then falls asleep', () => {
  const M = makeShomrim({ level: 2 });
  M.step(); assert.equal(Object.values(M.posts).filter((p) => p.on).length, 5);   // the Mount's gates
  const ev = [];
  runTo(M, 30, () => { for (const e of M.drain()) ev.push(e); });
  assert.ok(ev.some((e) => e.k === 'post' && e.id === 'pSW'));
  assert.ok(ev.some((e) => e.k === 'doze' && e.id === 'kiponos'));
  assert.ok(M.posts.kiponos.a < CFG.doze);   // dozing: the view draws it from a (head down, torch low)
  runTo(M, levelOf(2).sleepT + 0.5, () => { for (const e of M.drain()) ev.push(e); });
  const sl = ev.filter((e) => e.k === 'sleep'); assert.ok(sl.length >= 1);
  assert.equal(sl[0].first, true);                 // the full scene once
  assert.ok(sl.slice(1).every((e) => e.first === false));
  assert.ok(M.posts[sl[0].id].sleeps === 1 && M.posts[sl[0].id].a === 1);   // woken by the stick; his garment keeps the mark
  assert.equal(M.man.target, sl[0].id);              // the man came to him
  assert.equal(M.over, true); assert.equal(M.reason, 'sleep'); assert.equal(M.grade(), 'fail');   // five at once: three sleepers end the night
  assert.equal(M.sleeps, 3);
});

test('a patrol line: its torch-bearer walks it back and forth and wakes every post on it ("שלום עליך")', () => {
  const M = makeShomrim({ level: 1 }); M.step();
  const ln = line(M, ['kiponos', 'chuldaW', 'chuldaE']);
  assert.equal(ln.bearers.length, 1);
  const visits = {};
  runTo(M, 30, () => { for (const e of M.drain()) if (e.k === 'visit' && e.by === 'bearer') visits[e.id] = (visits[e.id] || 0) + 1; });
  for (const id of ['kiponos', 'chuldaW', 'chuldaE']) assert.ok(visits[id] >= 2, id);
  assert.ok(!visits.tadi);
  // lines overlapping at a post = double visits
  const A = makeShomrim({ level: 1 }); A.step(); line(A, ['kiponos', 'chuldaW']); line(A, ['tadi', 'chuldaW']);
  const B = makeShomrim({ level: 1 }); B.step(); line(B, ['kiponos', 'chuldaW']);
  const count = (M) => { let n = 0; runTo(M, 30, () => { for (const e of M.drain()) if (e.k === 'visit' && e.id === 'chuldaW') n++; }); return n; };
  assert.ok(count(A) > count(B));
  // editing: back over the last post shortens; a line pulled back to one post is gone; a stretch takes a post in between
  const E = makeShomrim({ level: 1 }); E.step();
  const l = line(E, ['kiponos', 'chuldaW', 'chuldaE']);
  assert.equal(E.drag(l.id, 'tail', 'chuldaW'), 'back'); assert.deepEqual(l.posts, ['kiponos', 'chuldaW']);
  assert.equal(E.drag(l.id, 'tail', 'kiponos'), 'back'); E.endDrag(l.id); assert.equal(E.lines.length, 0);
  const l2 = line(E, ['kiponos', 'chuldaE']); assert.equal(E.insert(l2.id, 0, 'chuldaW'), true); assert.deepEqual(l2.posts, ['kiponos', 'chuldaW', 'chuldaE']);
  // limited lines
  const F = makeShomrim({ level: 1 }); F.step(); line(F, ['kiponos', 'chuldaW']); line(F, ['tadi', 'chuldaE']);
  assert.equal(F.startAt('chuldaE') && F.startAt('chuldaE').line, 2);   // an end extends its own line
  assert.equal(F.startAt('kiponos').line, 1); assert.equal(F.lines.length, 2);
  F.posts.shushan.on = true; assert.equal(F.startAt('shushan'), null);   // no third line
});

test('a too-short line does not reach the corners; a line too long lets its far ends doze', () => {
  const M = makeShomrim({ level: 2 }); runTo(M, 40);
  const short = line(M, ['chuldaW', 'chuldaE']);
  const ev = [];
  runTo(M, 100, () => { for (const e of M.drain()) ev.push(e); });
  assert.ok(ev.some((e) => e.k === 'sleep' && /^p/.test(e.id)) || ev.some((e) => e.k === 'doze' && /^p/.test(e.id)));
  assert.ok(!ev.some((e) => e.k === 'sleep' && (e.id === 'chuldaW' || e.id === 'chuldaE')));
  void short;
});

test('איש הר הבית: one, sent by a tap; he wakes the posts he passes near and keeps circling where he was sent', () => {
  const M = makeShomrim({ level: 2 }); runTo(M, 20);
  for (const p of Object.values(M.posts)) if (p.on) p.a = 0.6;
  assert.equal(M.send('nope'), false); assert.equal(M.send('aN1'), false);   // not yet there
  assert.equal(M.send('shushan'), true); assert.equal(M.man.target, 'shushan');
  const woke = new Set();
  runTo(M, 30, () => { for (const e of M.drain()) if (e.k === 'visit' && e.by === 'man') woke.add(e.id); });
  assert.ok(woke.has('shushan')); assert.ok(woke.has('chuldaE'));   // on his way from the south
  assert.equal(M.man.phase, 'stay');
  assert.ok(Math.abs(Math.hypot(M.man.x - M.posts.shushan.x, M.man.y - M.posts.shushan.y) - CFG.circleR) < 0.01);
  runTo(M, 40); assert.equal(M.posts.shushan.a, 1);   // circling: his post never dozes
  // sending him again moves the same one figure
  assert.equal(M.send('kiponos'), true); assert.equal(M.man.target, 'kiponos'); assert.equal(M.man.phase, 'walk');
});

test('three watches, no clock: after the 1st and the 2nd a choice of two; dawn after the 3rd; grades by the sleepers', () => {
  const M = makeShomrim({ level: 1 }); M.step();
  line(M, ['kiponos', 'chuldaW', 'chuldaE']); line(M, ['tadi', 'kiponos']);
  const add = { shushan: ['chuldaE', 'shushan'], aS1: ['kiponos', 'aS1'], aN1: ['tadi', 'aN1'], nikanor: ['shushan', 'nikanor'] };
  const ext = (id) => { const [from, to] = add[id]; const r = M.startAt(from); if (r) M.drag(r.line, r.end, to); };
  const step = () => { for (const e of M.drain()) if (e.k === 'post' && add[e.id]) ext(e.id); };
  runTo(M, 999, step);
  assert.equal(M.phase, 'choose'); assert.deepEqual(M.options, ['line', 'bearer']);
  const max0 = M.maxLines; assert.equal(M.choose('tunnel'), false); assert.equal(M.choose('line'), true); assert.equal(M.maxLines, max0 + 1);
  runTo(M, 999, step);
  assert.equal(M.phase, 'choose'); assert.equal(M.options.length, 2); assert.ok(M.options.includes('double'));
  assert.equal(M.choose('double'), true); assert.ok(M.lines.some((l) => l.fast));
  runTo(M, 999, step);
  assert.equal(M.reason, 'dawn'); assert.equal(M.sleeps, 0); assert.equal(M.grade(), 'perfect');
  // the grade table
  const G = makeShomrim({ level: 1 }); G.reason = 'dawn';
  G.sleeps = 1; assert.equal(G.grade(), 'good'); G.sleeps = 2; assert.equal(G.grade(), 'ok'); G.reason = 'sleep'; G.sleeps = 3; assert.equal(G.grade(), 'fail');
});

test('the upgrades: another torch-bearer goes to the longest line; המסיבה makes its stretch short; no luck anywhere', () => {
  const M = makeShomrim({ level: 2 }); runTo(M, 125);
  const long = line(M, ['kiponos', 'pSW', 'chuldaW', 'chuldaE', 'pSE', 'shushan']); line(M, ['tadi', 'pNE']);
  M.phase = 'choose'; M.options = ['bearer', 'double'];
  assert.equal(M.choose('bearer'), true); assert.equal(long.extra, 1);
  M.step(); assert.equal(long.bearers.length, 2);
  // the tunnel
  const T = makeShomrim({ level: 2 }); runTo(T, 125);
  for (const id of TUNNEL) T.posts[id].on = true;
  const d0 = T.segLen(TUNNEL[0], TUNNEL[1]);
  T.phase = 'choose'; T.options = ['tunnel', 'double']; assert.equal(T.choose('tunnel'), true);
  assert.ok(Math.abs(T.segLen(TUNNEL[0], TUNNEL[1]) - d0 * CFG.tunnelK) < 1e-9);
  // deterministic: the same moves give the same night
  const play = () => { const X = makeShomrim({ level: 2 }); X.step(); line(X, ['kiponos', 'chuldaW', 'chuldaE']); runTo(X, 400); return [X.sleeps, X.t.toFixed(3), X.visits]; };
  assert.deepEqual(play(), play());
});

test('winter: the kohanim\'s posts are up — reached only from their stair post', () => {
  const L3 = levelOf(3), L2 = levelOf(2);
  assert.equal(allowedLink(L2, 'tadi', 'mokad'), true);
  assert.equal(allowedLink(L3, 'tadi', 'mokad'), false); assert.equal(allowedLink(L3, 'aN2', 'mokad'), true);
  const M = makeShomrim({ level: 3 }); for (const p of Object.values(M.posts)) p.on = true; M.t = 1;
  const r = M.startAt('tadi'); assert.equal(M.drag(r.line, r.end, 'mokad'), 'no');
  const q = M.startAt('aN2'); assert.equal(M.drag(q.line, q.end, 'mokad'), 'add');
  assert.ok(M.segLen('aN2', 'mokad') > Math.hypot(86 - 102, 21 - 36));   // the stairs are slow
});
