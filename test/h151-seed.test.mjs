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
test('seedNew: a part-built stage is continued from the child\'s own save, never replaced (rule 67, ChatGPT 3.12)', () => {
  const M = createH146(null); M.st.intro = 1; const m0 = M.next(); M.pick(m0.id); M.done({ stars: 1, pts: 7, q: 0.2, out: {} });
  const mine = JSON.parse(JSON.stringify(M.st)); const G = { h146: mine };
  seedNew(G, 3);
  assert.ok(createH146(G.h146).finished());
  assert.equal(G.h146.done[0], mine.done[0], 'his first work stays first');
  assert.deepEqual(G.h146.plays[m0.id] || null, mine.plays[m0.id] || null, 'and its result is his');
});
test('director: a return visit plays every minigame once, then ends; 3 of the last 4 lift the level (rule 67)', () => {
  const D = readFileSync(new URL('../src/game/h109/director.js', import.meta.url), 'utf8');
  assert.match(D, /if \(REP\.done\.has\(k\)\) continue;/);
  assert.match(D, /REP\.kinds\.every\(\(k\) => REP\.done\.has\(k\)\)/);
  assert.match(D, /concat\(stars >= 3 \? 1 : 0\)\.slice\(-4\)/);
});
test('seed01: the planning done but the Mount part-built is continued, not skipped (rule 67 r2)', () => {
  const G = {}; seedNew(G, 2); const full = G.h139;
  const M = createH140(null); M.st.intro = 1; M.st.s0.intro = 1;
  for (let i = 0; i < 40 && !M.S0.ready(); i++) { const m = M.next(); if (!m) break; M.pick(m.id); M.done({ stars: 3, out: {} }); }
  M.st.s0.ended = 1; const G2 = { h139: JSON.parse(JSON.stringify(M.st)) };
  assert.ok(!createH140(G2.h139).finished());
  seedNew(G2, 2); assert.ok(createH140(G2.h139).finished(), 'the Mount is finished by the crews'); assert.ok(full);
});
