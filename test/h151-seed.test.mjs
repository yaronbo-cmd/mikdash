// build 151 — one world: the new stages 01–04 built by the crews for a later stage's page (h151/seed.js); each stage's own model
// finishes by its own rules, a save that already has the stage is never touched, and the index wires the rests and the visits.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { seedNew } from '../src/game/h151/seed.js';
import { createH140 } from '../src/game/h140/pack0.js';
import { createH146 } from '../src/game/h146/site2.js';
import { create3 } from '../src/game/h145/plan3.js';
import { createH144 } from '../src/game/h144/plan4.js';

test('seedNew: stages 01–04 finished by their own models; only the stages before the page', () => {
  const G = {};
  assert.deepEqual(seedNew(G, 5).map((x) => x[1]), [true, true, true, true]);
  assert.ok(createH140(G.h139).finished()); assert.ok(createH146(G.h146).finished()); assert.ok(create3(G.h145).finished()); assert.ok(createH144(G.h144).finished());
  const G2 = {}; seedNew(G2, 3); assert.ok(G2.h139 && G2.h146 && !G2.h145 && !G2.h144);
  const before = JSON.stringify(G.h146); assert.equal(seedNew(G, 5).length, 0, 'a finished save is never touched'); assert.equal(JSON.stringify(G.h146), before);
});
test('index.js: the rests of the new stages on a reload, stage 04 goes on after a reload, the home slot and the visits', () => {
  const I = readFileSync(new URL('../src/game/index.js', import.meta.url), 'utf8');
  assert.match(I, /S\.isDone\(G, 'sorag'\) && !S\.isDone\(G, 'gates'\)\) setTimeout\(\(\) => \{ restNew\(\); if \(!h13Begin\(\)\)/);
  assert.match(I, /function restNew\(\)/); assert.match(I, /BASE\.homeSlot\('olam'/); assert.match(I, /d\.replays && d\.replays\(\)/);
  const D = readFileSync(new URL('../src/game/h109/director.js', import.meta.url), 'utf8');
  assert.match(D, /replays: \(\) => \{\n\s+if \(PK\.visits\) \{ const ok = api\.visits\(\);/);
  assert.match(D, /if \(REP\.on && REP\.real && M !== REP\.real\) return;/, 'the world stays built during a visit');
});
