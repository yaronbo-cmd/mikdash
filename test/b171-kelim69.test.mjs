// build 171 — rule 69 "the work tools come down at the end of each task": the registry world/kelim69.js (spec docs/specs/klal-69-kelim-yordim-he.md)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KELIM, K69, shown, sig, bookOf, actOn, actOff, listen, holdDeep } from '../src/game/world/kelim69.js';

const SRC = readFileSync(new URL('../src/game/world/kelim69.js', import.meta.url), 'utf8');
const reset = () => { K69.on = true; for (const k of Object.keys(K69.run)) delete K69.run[k]; };

test('the list: no id written twice in the source, every row well formed', () => {
  const body = SRC.slice(SRC.indexOf('export const KELIM = {'), SRC.indexOf('/** the address book'));
  const ids = [...body.matchAll(/^\s*'([a-z0-9]+(?:\.[a-z0-9]+)+)':\s*\{/gm)].map((m) => m[1]);
  assert.equal(ids.length, Object.keys(KELIM).length, 'rows in the source = rows in KELIM');
  assert.equal(new Set(ids).size, ids.length, 'duplicate id: ' + ids.filter((x, i) => ids.indexOf(x) !== i));
  assert.ok(ids.length >= 30, 'the 30 rows of the inventory (23 + the 7 souvenir rows of stages 9 and 10, question 6): ' + ids.length);
  for (const [id, it] of Object.entries(KELIM)) {
    assert.ok(['A', 'B', 'C'].includes(it.cond), id + ' cond');
    assert.ok(typeof it.pack === 'string' && it.pack, id + ' pack');
    assert.ok(Array.isArray(it.kinds), id + ' kinds');
    assert.ok(Number.isInteger(it.stage) && it.stage >= 0 && it.stage <= 15, id + ' stage');
    assert.ok(id.startsWith('s' + String(it.stage).padStart(2, '0') + '.'), id + ' id names its stage');
    if (it.cond === 'A') assert.ok(it.kinds.length > 0, id + ': a condition-A tool needs the act it stands for');
  }
});

test('every row has its entry in the address book (rule 65), with a place', () => {
  for (const id of Object.keys(KELIM)) {
    const e = bookOf(id);
    assert.ok(e, id + ' → BOOK.' + KELIM[id].book.join(' / '));
    assert.ok(Number.isFinite(+e.x) && Number.isFinite(+e.z), id + ' x/z');
  }
});

test('condition A: shown only while an act of its own kind runs in its pack', () => {
  reset();
  assert.equal(shown('s13.crane', {}), false);
  actOn('h136', 'maltra'); assert.equal(shown('s13.crane', {}), true);
  actOff('h136'); assert.equal(shown('s13.crane', {}), false);
  actOn('h137', 'other'); assert.equal(shown('s14.yard', {}), false, 'another act of the same pack does not raise it');
  actOn('h136', 'maltra'); assert.equal(shown('s14.yard', {}), false, 'an act of another pack does not raise it');
  actOff('h137'); actOff('h136');
  actOn('h131', 'pour'); assert.equal(shown('s08.pile', {}), true); assert.equal(shown('s08.cradle', {}), false); actOff('h131');
  reset();
});

test('condition B: by the save (holds(M)); without holds its world file decides (true); its act raises it too', () => {
  reset();
  const M = (b) => ({ block: () => b });
  for (const b of ['site', 'formLying', 'formUp', 'filled']) assert.equal(shown('s09.walls', M(b)), true, b);
  for (const b of ['bare', 'lined']) assert.equal(shown('s09.walls', M(b)), false, b);
  assert.equal(shown('s09.walls', { block: () => { throw new Error('x'); } }), true, 'a model that throws: as site (holds)');
  actOn('h132', 'strip'); assert.equal(shown('s09.walls', M('lined')), true, 'its own act'); actOff('h132');
  actOn('h132', 'form'); assert.equal(shown('s09.walls', M('lined')), false, 'not its act'); actOff('h132');
  for (const id of Object.keys(KELIM)) if (KELIM[id].cond === 'B' && !KELIM[id].holds) assert.equal(shown(id, {}), true, id);
  reset();
});

test('condition C and an id not in the list: always shown', () => {
  reset();
  const keep = KELIM['s13.crane'].cond;
  try { KELIM['s13.crane'].cond = 'C'; assert.equal(shown('s13.crane', {}), true); } finally { KELIM['s13.crane'].cond = keep; }
  assert.equal(shown('no.such', {}), true);
});

test('the kill switch: K69.on false = build 168 (every tool shown, sig k0); the URL flag ?k69=0 turns it off at load', async () => {
  reset();
  K69.on = false;
  try {
    for (const id of Object.keys(KELIM)) assert.equal(shown(id, { block: () => 'lined' }), true, id);
    assert.equal(sig('h136'), 'k0');
  } finally { K69.on = true; }
  const had = Object.getOwnPropertyDescriptor(globalThis, 'location');
  try {
    Object.defineProperty(globalThis, 'location', { value: { search: '?stage=13&k69=0' }, configurable: true, writable: true });
    const m = await import('../src/game/world/kelim69.js?flag0');
    assert.equal(m.K69.on, false); assert.equal(m.shown('s13.crane', {}), true);
    Object.defineProperty(globalThis, 'location', { value: { search: '?stage=13&k69=1' }, configurable: true, writable: true });
    const m1 = await import('../src/game/world/kelim69.js?flag1');
    assert.equal(m1.K69.on, true); assert.equal(m1.shown('s13.crane', {}), false);
  } finally { if (had) Object.defineProperty(globalThis, 'location', had); else delete globalThis.location; }
});

test('the minigame layer: actOn/actOff tell the pack once, change sig, never twice for the same kind', () => {
  reset();
  let n = 0; listen('t171', () => { n++; });
  assert.equal(sig('t171'), 'k-');
  actOn('t171', 'x'); assert.equal(n, 1); assert.equal(sig('t171'), 'kx');
  actOn('t171', 'x'); assert.equal(n, 1, 'same kind again: no rebuild');
  actOn('t171', 'y'); assert.equal(n, 2);
  actOff('t171'); assert.equal(n, 3); assert.equal(sig('t171'), 'k-');
  actOff('t171'); assert.equal(n, 3, 'off twice: no rebuild');
  actOn('', 'x'); actOn(null, 'x'); assert.equal(Object.keys(K69.run).length, 0);
  reset();
});

test('holdDeep: hides the group and every mesh, gives back only what it hid', () => {
  const mk = (vis) => ({ isMesh: true, visible: vis, castShadow: true, userData: {} });
  const a = mk(true), b = mk(false), g = { visible: true, userData: {}, kids: [a, b], traverse(f) { f(this); this.kids.forEach(f); } };
  holdDeep(g, false);
  assert.equal(g.visible, false); assert.equal(a.visible, false); assert.equal(a.castShadow, false); assert.equal(b.visible, false);
  holdDeep(g, true);
  assert.equal(g.visible, true); assert.equal(a.visible, true); assert.equal(a.castShadow, true); assert.equal(b.visible, false, 'hidden for its own reason stays hidden');
});

test('question 6: the per-level souvenirs of stages 9 and 10 are condition A, each standing only for its own act', () => {
  reset();
  const rows = { 's09.keep.form': ['h132', 'form'], 's09.keep.fill': ['h132', 'fill'], 's09.keep.strip': ['h132', 'strip'], 's09.keep.sikra': ['h132', 'sikra'],
    's10.keep.malben': ['h133', 'malben'], 's10.keep.kevesh': ['h133', 'kevesh'], 's10.keep.nima': ['h133', 'nima'] };
  for (const [id, [pack, kind]] of Object.entries(rows)) {
    const it = KELIM[id]; assert.ok(it, id); assert.equal(it.cond, 'A', id); assert.equal(it.pack, pack, id); assert.deepEqual(it.kinds, [kind], id);
    assert.equal(shown(id, {}), false, id + ': no act → down');
    actOn(pack, kind); assert.equal(shown(id, {}), true, id + ': its own act → up');
    actOff(pack); actOn(pack, 'other'); assert.equal(shown(id, {}), false, id + ': another act of the stage → down'); actOff(pack);
    K69.on = false; assert.equal(shown(id, {}), true, id + ': ?k69=0 → as build 168'); K69.on = true;
  }
  reset();
});

test('run 5: the stage-10 stock heap is condition B: stands until the kevesh is built (M.built), and while nail/kevesh run', () => {
  reset();
  const it = KELIM['s10.stock']; assert.equal(it.cond, 'B'); assert.deepEqual(it.kinds, ['nail', 'kevesh']);
  const M = (done) => ({ built: (k) => done.includes(k) });
  assert.equal(shown('s10.stock', M([])), true, 'before the choosing: holds (its world file draws it only once nail is built)');
  assert.equal(shown('s10.stock', M(['nail'])), true, 'between the choosing and the kevesh: stands');
  assert.equal(shown('s10.stock', M(['nail', 'malben'])), true, 'the upper body built, the kevesh not yet: stands');
  assert.equal(shown('s10.stock', M(['nail', 'malben', 'kevesh'])), false, 'the kevesh built: released');
  assert.equal(shown('s10.stock', {}), true, 'a model without built(): as before the kevesh (holds)');
  actOn('h133', 'kevesh'); assert.equal(shown('s10.stock', M(['nail', 'kevesh'])), true, 'a return visit to the kevesh raises it'); actOff('h133');
  actOn('h133', 'nail'); assert.equal(shown('s10.stock', M(['nail', 'kevesh'])), true, 'a return visit to the choosing raises it'); actOff('h133');
  actOn('h133', 'nima'); assert.equal(shown('s10.stock', M(['nail', 'kevesh'])), false, 'another act: no'); actOff('h133');
  K69.on = false; assert.equal(shown('s10.stock', M(['nail', 'kevesh'])), true, '?k69=0: build 168'); K69.on = true;
  reset();
});

test('run 5: the Nikanor gold blueprint (stage 4) goes once stage 6 hangs the doors (G.h128 capstan); ?k69=0 as build 168', async () => {
  const { nikHung, nikShown } = await import('../src/game/h144/world4.js');
  const hung = { h128: { v: 1, done: ['sea1', 'sea2', 'sea3', 'capstan'], cap: { done: 1 } } };
  const notYet = { h128: { v: 1, done: ['sea1'], cap: {} } };
  assert.equal(nikHung(null), false); assert.equal(nikHung({}), false); assert.equal(nikHung(notYet), false);
  assert.equal(nikHung(hung), true); assert.equal(nikHung({ h128: { done: [], cap: { done: 1 } } }), true, 'st.cap.done alone');
  assert.equal(nikHung({ st: { nikanor: { done: 1 } } }), true, 'stage 06 done (a world seeded finished, no G.h128)');
  assert.equal(nikHung({ st: { nikanor: {} }, h128: { done: [] } }), false);
  assert.equal(nikShown(false, notYet, true), false, 'before neila: never');
  assert.equal(nikShown(true, notYet, true), true, 'after neila, doors not hung: the blueprint');
  assert.equal(nikShown(true, null, true), true, 'no save to read: as build 168');
  assert.equal(nikShown(true, hung, true), false, 'doors hung: no blueprint');
  assert.equal(nikShown(true, hung, false), true, '?k69=0: build 168 (from neila on, forever)');
});

test('run 6: the removal seen — a big tool is held after its act until the walk view (holdBig/holdTick/holdDrop, the game\'s dt)', async () => {
  const K = await import('../src/game/world/kelim69.js');
  const { holdBig, holdTick, holdDrop, fxTick, WAIT69 } = K; const FX = K.FX;
  reset(); for (const k of Object.keys(K69.hold)) delete K69.hold[k];
  let rebuilt = 0; listen('h136', () => { rebuilt++; });
  const cam = { x: 0, y: 0, z: 0 }; const puffs = []; const dust = (...a) => puffs.push(a);
  assert.ok(WAIT69 >= 0.9 && WAIT69 <= 2, 'longer than the follow camera\'s 0.9 s glide in (twin.js), short: ' + WAIT69);
  // no act running: nothing held
  assert.equal(holdBig('h136', {}), 0); assert.equal(K69.hold.h136, undefined);
  // the lintels' act ends: the crane is held, the act's layer comes down, the crane still stands; sig changes (the world rebuilds)
  actOn('h136', 'maltra'); const s0 = sig('h136');
  assert.equal(holdBig('h136', {}), 1); actOff('h136');
  assert.equal(K69.run.h136, undefined); assert.equal(shown('s13.crane', {}), true, 'held: still standing');
  assert.notEqual(sig('h136'), s0); assert.notEqual(sig('h136'), 'k-', 'held is its own state key');
  // time runs only while ready, by the dt given
  const r0 = rebuilt;
  assert.equal(holdTick('h136', 5, false, cam, dust), 0); assert.ok(K69.hold.h136 && K69.hold.h136.t === 0, 'not ready: no time');
  holdTick('h136', WAIT69 / 2, true, cam, dust); assert.ok(K69.hold.h136, 'half the wait: still held');
  holdTick('h136', WAIT69, true, cam, dust);   // (no place() given: the distance is the address book point's)
  assert.equal(K69.hold.h136, undefined, 'released'); assert.equal(shown('s13.crane', {}), false, 'gone after the wait');
  assert.equal(rebuilt, r0 + 1, 'one rebuild at the release'); assert.equal(sig('h136'), 'k-');
  assert.ok(FX.last && FX.last.id === 's13.crane' && FX.last.held >= WAIT69, 'measured at the release');
  // a near camera and a far one: one light puff each (run 7: no distance gate for a held tool)
  const e = bookOf('s13.crane'); const near = { x: e.x, y: Number.isFinite(+e.y) ? +e.y : 0, z: e.z };
  puffs.length = 0; actOn('h136', 'maltra'); holdBig('h136', {}); actOff('h136'); holdTick('h136', 9, true, near, dust);
  assert.equal(puffs.length, 1, 'near: a held big tool fades with its one light puff too (run 7)');
  FX.t.length = 0; puffs.length = 0; actOn('h136', 'maltra'); holdBig('h136', {}); actOff('h136'); holdTick('h136', 9, true, { x: e.x + 500, y: near.y, z: e.z }, dust);
  assert.equal(puffs.length, 1, 'far: one light puff');
  // another act or leaving before the fade: dropped at once, no effect, the world rebuilt
  puffs.length = 0; actOn('h136', 'maltra'); holdBig('h136', {}); actOff('h136'); const r1 = rebuilt;
  assert.equal(holdDrop('h136'), true); assert.equal(K69.hold.h136, undefined); assert.equal(shown('s13.crane', {}), false);
  assert.equal(rebuilt, r1 + 1); assert.equal(holdDrop('h136'), false, 'nothing to drop');
  assert.equal(holdTick('h136', 9, true, { x: 1e4, y: 0, z: 0 }, dust), 0); assert.equal(puffs.length, 0);
  // a small tool of a pack is never held (stage 12's rack); a condition-B big tool still holding is not held (stage 09's walls before the strip)
  actOn('h135', 'dadim'); assert.equal(holdBig('h135', {}), 0); actOff('h135');
  actOn('h132', 'strip'); assert.equal(holdBig('h132', { block: () => 'formUp' }), 0, 'walls still hold the fill'); 
  assert.equal(holdBig('h132', { block: () => 'bare' }), 1, 'after the strip: the walls held'); actOff('h132');
  assert.equal(shown('s09.walls', { block: () => 'bare' }), true); assert.equal(shown('s09.pile', {}), false, 'the small pile: gone at the close');
  holdDrop('h132');
  // ?k69=0: nothing held
  actOn('h136', 'maltra'); K69.on = false; assert.equal(holdBig('h136', {}), 0); K69.on = true; actOff('h136');
  // the fade moves by dt only (fxTick with nothing running does nothing)
  fxTick(0.1); assert.equal(FX.run.length, 0);
  reset();
});
