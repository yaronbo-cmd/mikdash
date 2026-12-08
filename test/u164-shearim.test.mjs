// ── u164 ── "שערי עולי הרגל" (copied from Mini Motorways): the pure engine (src/game/ulam/shearim/model.js, levels.js) and the module.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeShearim, buildNet, turnOf, pilgrimOK, mournerOK, schedule, goalsOf, gradeOf, NARROW, CFG, DT } from '../src/game/ulam/shearim/model.js';
import { LEVELS, levelOf, DEST_ORDER } from '../src/game/ulam/shearim/levels.js';
import { SHEARIM } from '../src/game/ulam/shearim/index.js';

const lay = (M, path) => { for (let i = 1; i < path.length; i++) assert.ok(['ok', 'have'].includes(M.link(path[i - 1], path[i])), `${path[i - 1]}→${path[i]}`); };
const runTo = (M, t, each) => { let n = 0; while (!M.over && M.phase === 'play' && M.t < t && n++ < 1e6) { M.step(); if (each) each(); } };
/** a careful child: a group with no way gets the fewest new rope pieces for it */
const greedy = (M) => { for (const g of M.groups) if (g.state === 'stand' && g.wait > 0.3) { const p = M.suggest(g); if (p) for (let i = 1; i < p.length; i++) M.link(p[i - 1], p[i]); } };
const BASE1 = [['cw', 'p86_96', 'p100_96', 'p114_96', 'p128_96', 'ws', 'oil'], ['ws', 'nazir'], ['ws', 'wc', 'nik', 'court']];

test('the module: contract, four levels, goals in pilgrims, locking by the previous level', () => {
  assert.equal(SHEARIM.id, 'shearim'); assert.equal(SHEARIM.kind, 'levels'); assert.equal(SHEARIM.title, 'שערי עולי הרגל');
  for (const k of ['card', 'levels', 'run']) assert.equal(typeof SHEARIM[k], 'function');
  const lv = SHEARIM.levels();
  assert.equal(lv.length, LEVELS.length); assert.ok(LEVELS.length >= 3);
  assert.ok(lv.every((l) => !l.locked));
  assert.match(lv[0].goals.ok, /^\d+ עולים$/);
  assert.deepEqual(SHEARIM.levels({ best: { 1: 'ok' } }).map((l) => l.locked), [false, false, true, true]);
  // level א: one gate + three destinations; ב: both Chulda gates, mourners, days (the daily upgrade); the last: every entry gate, a festival peak, few ropes
  assert.deepEqual(levelOf(1).gates, ['cw']); assert.equal(levelOf(1).dests, 3);
  assert.deepEqual(levelOf(2).gates, ['cw', 'ce']); assert.ok(levelOf(2).days.length > 1 && levelOf(2).days.some((d) => d.m > 0));
  const last = LEVELS[LEVELS.length - 1];
  assert.deepEqual(last.gates, ['cw', 'ce', 'kp']); assert.ok(last.days.some((d) => d.rush)); assert.ok(last.ropes < LEVELS[LEVELS.length - 2].ropes);
});

test('no luck: the arrivals are a fixed seeded schedule, the same every run; destinations grow one a day', () => {
  for (const L of LEVELS) assert.deepEqual(schedule(L), schedule(L));
  const s = schedule(levelOf(4));
  s.forEach((day, d) => { const allowed = DEST_ORDER.slice(0, 3 + d); for (const g of day) if (g.kind === 'p') assert.ok(allowed.includes(g.dest), `day ${d + 1}: ${g.dest}`); });
  assert.ok(s[1].some((g) => g.dest === 'wood'));   // day 2 opens the wood chamber
  const a = makeShearim({ level: 2 }), b = makeShearim({ level: 2 });
  for (const M of [a, b]) { for (const p of BASE1) lay(M, p); lay(M, ['ce', 'p128_96']); runTo(M, 70); }
  assert.equal(a.up, b.up); assert.deepEqual(a.stats(), b.stats());
});

test('entry only through the two Chulda gates and Kiponos; Tadi and the eastern gate are closed', () => {
  const net = buildNet();
  assert.equal(net.nodes.td.entry, false); assert.equal(net.nodes.sh.entry, false);
  assert.equal(net.nbr.td.length, 0); assert.equal(net.nbr.sh.length, 0);   // no rope can reach a closed gate
  for (const L of LEVELS) for (const g of schedule(L).flat()) assert.ok(['cw', 'ce', 'kp'].includes(g.gate));
  // a gate not open in the level takes no rope either
  const M = makeShearim({ level: 1 });
  assert.equal(M.link('ce', 'p114_96'), 'none'); assert.equal(M.link('kp', 'p16_64'), 'none'); assert.equal(M.link('td', 'p100_16'), 'none');
  assert.equal(M.link('cw', 'p86_96'), 'ok');
});

test('THE RULE: on the plaza everyone turns right (counter-clockwise from above); a lane against it blocks the pilgrims', () => {
  const net = buildNet();
  assert.ok(turnOf(net, 'p86_96', 'p100_96') < -CFG.dirK);    // the south side eastwards = to the right
  assert.ok(turnOf(net, 'p100_96', 'p86_96') > CFG.dirK);     // westwards = against
  assert.ok(pilgrimOK(net, 'p16_48', 'p16_64') && !pilgrimOK(net, 'p16_64', 'p16_48'));   // the west side: down
  assert.ok(pilgrimOK(net, 'p184_64', 'p184_48'));                                        // the east side: up
  assert.ok(pilgrimOK(net, 'p128_16', 'p114_16') && !pilgrimOK(net, 'p114_16', 'p128_16'));   // the north side: west
  assert.ok(pilgrimOK(net, 'kp', 'p16_64') && !pilgrimOK(net, 'kp', 'p16_48'));          // in at Kiponos: right = south
  assert.ok(mournerOK(net, 'kp', 'p16_48') && !mournerOK(net, 'kp', 'p16_64'));          // the mourners: left
  // a lane pulled the wrong way round: the group stays at the gate, pushed back, its crowd ring closing
  const M = makeShearim({ level: 2 });
  lay(M, ['ce', 'p100_96', 'p114_96', 'p128_96', 'ws', 'oil']); lay(M, ['ws', 'nazir']); lay(M, ['ws', 'wc', 'nik', 'court']);   // in at Chulda East turning LEFT first
  let g = null;
  runTo(M, 60, () => { g = g || M.groups.find((x) => x.gate === 'ce' && x.kind === 'p' && M.t - x.born > 1); if (g) M.phase = 'hold'; });
  assert.ok(g, 'a group came at Chulda East');
  assert.equal(g.state, 'stand'); assert.deepEqual(g.push, ['ce', 'p100_96']);   // a way exists, but only against the stream
  assert.equal(M.streamOf('ce', 'p100_96').join('>'), 'p100_96>ce');           // the lane's own crowd walks the other way
  M.phase = 'play'; M.link('ce', 'p114_96');                                     // a lane that turns right: off it goes
  runTo(M, M.t + 0.5);
  assert.equal(g.state, 'walk'); assert.equal(g.to, 'p114_96');
});

test('a right-turning network carries the pilgrims to what they carry; grade by the pilgrims who went up', () => {
  const M = makeShearim({ level: 1 });
  for (const p of BASE1) lay(M, p);
  assert.equal(M.ropes, levelOf(1).ropes - 10);
  runTo(M, 999);
  assert.equal(M.over, true); assert.equal(M.reason, 'done');
  assert.equal(M.up, M.goals.total); assert.equal(M.grade(), 'perfect');
  const st = M.stats(); assert.equal(st.rings, 0); assert.equal(st.upDay[0], M.up);
  // the thresholds
  const G = goalsOf(levelOf(1));
  assert.equal(gradeOf(G.ok - 1, G), 'fail'); assert.equal(gradeOf(G.ok, G), 'ok'); assert.equal(gradeOf(G.good, G), 'good'); assert.equal(gradeOf(G.perfect, G), 'perfect');
  // rope pieces: a tap rolls one back; no rope = no stretch
  const R = makeShearim({ level: 1 }); R.ropes = 1;
  assert.equal(R.link('cw', 'p86_96'), 'ok'); assert.equal(R.link('p86_96', 'p100_96'), 'empty');
  assert.equal(R.cut('cw', 'p86_96'), true); assert.equal(R.ropes, 1); assert.equal(R.link('p86_96', 'p100_96'), 'ok');
  assert.equal(R.link('p86_96', 'p128_96'), 'none');   // only neighbouring points
});

test('soft fail: a group standing too long is closed in by a ring; three rings end the run (free retry = a new model)', () => {
  const M = makeShearim({ level: 1 });   // no lanes at all
  const rings = [];
  runTo(M, 999, () => { for (const e of M.drain()) if (e.k === 'ring') rings.push(e); });
  assert.equal(M.rings, 3); assert.equal(rings.length, 3); assert.equal(M.reason, 'rings'); assert.equal(M.over, true);
  assert.equal(M.ringMarks.length, 3);
  assert.ok(rings[0].at === 'cw');
  assert.ok(Math.abs(M.t - (schedule(levelOf(1))[0][2].t + CFG.ring)) < 0.1);   // the third group's wait
  assert.equal(M.grade(), 'fail');
  const again = makeShearim({ level: 1 }); assert.equal(again.rings, 0); assert.equal(again.up, 0);
});

test('mourners walk LEFT, meet pilgrims face to face (a bow), and nobody stops', () => {
  const M = makeShearim({ level: 2 });
  for (const p of BASE1) lay(M, p);
  lay(M, ['ce', 'p128_96']); lay(M, ['ce', 'p100_96']);   // the mourners' way: in at Chulda East, west along the south side, out at Chulda West
  const bows = [], ups = [];
  runTo(M, 70, () => {
    for (const e of M.drain()) { if (e.k === 'bow') bows.push(e); if (e.k === 'up' && e.kind === 'm') ups.push(e); }
    for (const g of M.groups) if (g.kind === 'm' && g.state === 'walk') assert.ok(mournerOK(M.net, g.from, g.to));
  });
  assert.ok(ups.length >= 1, 'a mourner group went through'); assert.equal(ups[0].at, 'cw');
  assert.ok(bows.length >= 1, 'a meeting'); assert.equal(M.meetings, bows.length);
  assert.equal(M.rings, 0);
  // a meeting never stops anyone: the pilgrim keeps walking in the same step
  const M2 = makeShearim({ level: 2 }); for (const p of BASE1) lay(M2, p); lay(M2, ['ce', 'p128_96']); lay(M2, ['ce', 'p100_96']);
  let checked = 0;
  runTo(M2, 70, () => { for (const e of M2.drain()) if (e.k === 'bow') { const p = M2.groups.find((g) => g.id === e.p); if (p) { assert.ok(['walk', 'done'].includes(p.state)); checked++; } } });
  assert.ok(checked >= 1);
});

test('narrow junctions: two streams at once jam; a levite never jams; wide steps take two', () => {
  const mk = (up) => {
    const M = makeShearim({ level: 1 }); for (const p of BASE1) lay(M, p);
    if (up) M.nar.ws.up = up;
    // two groups waiting at the south gate at once, in two streams (to the oil and to the court)
    for (const [id, dest] of [[901, 'oil'], [902, 'court'], [903, 'oil']]) {
      const g = { id, kind: 'p', dest, item: dest === 'court' ? 'lamb' : dest, size: 4, gate: 'cw', at: 'ws', from: 'p128_96', to: 'ws', s: 0, len: 1, state: 'queue', wait: 0, crossT: 0, bow: 0, met: new Set(), push: null, x: 137, y: 80 };
      M.groups.push(g); M.nar.ws.q.push({ g, from: 'p128_96', s: 'p128_96>' + (dest === 'oil' ? 'oil' : 'wc') });
    }
    const jams = []; M.si = 99;   // no new arrivals
    runTo(M, 12, () => { for (const e of M.drain()) if (e.k === 'jam') jams.push(e); });
    return { M, jams };
  };
  const a = mk(null); assert.ok(a.jams.length >= 1); assert.ok(a.M.nar.ws.jams >= 1);
  const b = mk('levite'); assert.equal(b.jams.length, 0);
  const c = mk('wide'); assert.equal(c.jams.length, 0);
  // one stream only: no jam
  const M = makeShearim({ level: 1 }); for (const p of BASE1) lay(M, p);
  for (const id of [911, 912]) { const g = { id, kind: 'p', dest: 'oil', item: 'oil', size: 3, gate: 'cw', at: 'ws', from: 'p128_96', to: 'ws', s: 0, len: 1, state: 'queue', wait: 0, crossT: 0, bow: 0, met: new Set(), push: null, x: 0, y: 0 }; M.groups.push(g); M.nar.ws.q.push({ g, from: 'p128_96', s: 'p128_96>oil' }); }
  M.si = 99; const j = []; runTo(M, 8, () => { for (const e of M.drain()) if (e.k === 'jam') j.push(e); }); assert.equal(j.length, 0);
});

test('the day\'s end: one of two upgrades — 5 rope pieces, or a junction placed on a narrow gate; then the next day', () => {
  const M = makeShearim({ level: 2 });
  for (const p of BASE1) lay(M, p); lay(M, ['ce', 'p128_96']); lay(M, ['ce', 'p100_96']);
  runTo(M, 999, () => greedy(M));
  assert.equal(M.phase, 'choose'); assert.deepEqual(M.options, ['ropes', 'wide']);
  const r0 = M.ropes;
  assert.equal(M.choose('levite'), false);
  assert.equal(M.choose('ropes'), true); assert.equal(M.ropes, r0 + 5); assert.equal(M.day, 1); assert.equal(M.phase, 'play');
  assert.equal(M.active().length, 4);   // a new destination
  runTo(M, 999, () => greedy(M));
  assert.equal(M.phase, 'choose'); assert.deepEqual(M.options, ['ropes', 'levite']);
  assert.equal(M.choose('levite'), true); assert.equal(M.phase, 'place');
  assert.deepEqual(M.placeable(), NARROW);
  assert.equal(M.place('p16_64'), false);
  assert.equal(M.place('ws'), true); assert.equal(M.nar.ws.up, 'levite'); assert.equal(M.day, 2); assert.equal(M.phase, 'play');
});

test('a careful child (the fewest new pieces when a group is stuck) finishes every level with a grade', () => {
  for (const L of LEVELS) {
    const M = makeShearim({ level: L.id });
    let n = 0;
    while (!M.over && n++ < 2e6) { M.step(); if (n % 15 === 0) greedy(M); if (M.phase === 'choose') M.choose('ropes'); }
    assert.equal(M.over, true, 'level ' + L.id);
    assert.notEqual(M.grade(), 'fail', `level ${L.id}: ${M.up}/${M.goals.total}`);
  }
  void DT;
});
