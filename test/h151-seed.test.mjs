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
  assert.match(I, /function restNew\(\)/); assert.match(I, /BASE\.homeSlot\('olam'/); assert.match(I, /d\.replays && d\.replays\((only)?\)/);
  const D = readFileSync(new URL('../src/game/h109/director.js', import.meta.url), 'utf8');
  assert.match(D, /replays: \((only)?\) => \{\n\s+if \(PK\.visits( && !only)?\) \{ const ok = api\.visits\(\);/);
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
  M.st.s0.ended = 1; M.st.s0.mountSeen = 1;
  // one real Mount work of his own before the page (rule 67 r3, ChatGPT)
  const DOC = new Set(['seker', 'gram', 'kamut', 'ishur']);
  const w = (M.open ? M.open().filter(Boolean) : []).find((m) => !DOC.has(m.k)) || M.next();
  assert.ok(w && !DOC.has(w.k), 'a Mount work is open after the planning'); M.pick(w.id); M.done({ stars: 1, pts: 5, q: 0.3, out: w.k === 'choma' ? { courses: 3 } : {} });
  const mine = JSON.parse(JSON.stringify(M.st)); const G2 = { h139: JSON.parse(JSON.stringify(mine)) };
  assert.ok(!createH140(G2.h139).finished());
  seedNew(G2, 2); assert.ok(createH140(G2.h139).finished(), 'the Mount is finished by the crews'); assert.ok(full);
  assert.ok(createH140(G2.h139).isDone ? createH140(G2.h139).isDone(w.id) : G2.h139.done.includes(w.id), 'his own work stays done');
  assert.equal(G2.h139.done.indexOf(w.id), mine.done.indexOf(w.id), 'in its own place: the crews built after him'); assert.ok((G2.h139.plays[w.id] | 0) >= (mine.plays[w.id] | 0), 'his play counted');
});
test('lvnotes: every three-level minigame of stages 01–08 has "what is new" for each level (rule 67 r2)', async () => {
  const { LV_NOTES } = await import('../src/game/h151/lvnotes.js');
  const L = [['h139', '../src/game/h139/site.js'], ['h146', '../src/game/h146/site2.js'], ['h144', '../src/game/h144/plan4.js'], ['h130', '../src/game/h130/model.js'], ['h128', '../src/game/h128/model.js'], ['h129', '../src/game/h129/model.js'], ['h131', '../src/game/h131/model.js']];
  for (const [key, f] of L) {
    const m = await import(f); const P = m.PLAN || m.PLAN4 || Object.values(m).find((v) => Array.isArray(v) && v[0] && v[0].k);
    for (const k of new Set(P.map((x) => x.k))) if (new Set(P.filter((x) => x.k === k).map((x) => x.lv)).size === 3) { const n = LV_NOTES[key + ':' + k]; assert.ok(n && n.length === 3 && n.every(Boolean), key + ':' + k); }
  }
  assert.ok(LV_NOTES['h145:gvul'] && LV_NOTES['h145:ot']);
});
