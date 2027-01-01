// build 165: the four minigames' models of the new stage 1 (docs/specs/shlav-01-he.md v7) and the 48 fixed configurations (§2.8, §12
// condition 4): every configuration solvable at 3 stars by a robot child, the wall's configurations with ≥ 2 different geometric
// arrangements of tied joints, the fill's water deterministic (fixed step), and the rules' damage where play is bad.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CFG, cfgOf } from '../src/game/h165/cfg165.js';
import { makeBk } from '../src/game/h165/m165-bkia.js';
import { makeHv } from '../src/game/h165/m165-hovala.js';
import { makeCh, solveCh } from '../src/game/h165/m165-choma.js';
import { makeMl, W } from '../src/game/h165/m165-miluy.js';
import { robotBk } from './robots/bkia-robot.mjs';
import { robotHv } from './robots/hovala-robot.mjs';
import { robotCh } from './robots/choma-robot.mjs';
import { robotMl, robotMlC } from './robots/miluy-robot.mjs';

test('h165 cfg: 4 minigames × 3 levels × 4 configurations = 48, fixed and in turn', () => {
  let n = 0;
  for (const k of ['bkia', 'hovala', 'choma', 'miluy']) for (const lv of [1, 2, 3]) { assert.equal(CFG[k][lv].length, 4, k + lv); n += 4; }
  assert.equal(n, 48);
  assert.deepEqual(cfgOf('bkia', 1, 5), cfgOf('bkia', 1, 1));   // the turn wraps round
});

test('h165 split: every configuration, both lengths, splits clean at 3 stars; bad play is damaged', () => {
  for (const lv of [1, 2, 3]) for (let c = 0; c < 4; c++) for (const region of ['sw', 'e', 'n']) {
    const { res } = robotBk(lv, c, { region });
    assert.equal(res.stars, 3, `bkia ${lv}/${c}/${region}`); assert.equal(res.stone.q, 'sharp');
  }
  // one wedge hammered alone: the crack breaks aside, the block jagged
  const M = makeBk({ lv: 1, cfg: 0 }); M.draw(2, 8); while (M.placed < 3) M.place();
  for (let i = 0; i < 4; i++) M.hit(0, true);
  assert.ok(M.dmg.light >= 1); assert.ok(M.events.some((e) => e.why === 'aside'));
  // level C: water before the iron is at notch 2 forks the crack (medium)
  const C3 = makeBk({ lv: 3, cfg: 0 }); C3.draw(C3.grain.p, C3.grain.a); C3.place(C3.C.rock[0] === 's' ? 'wood' : 'iron'); while (C3.placed < C3.wedges.length) C3.place(C3.wedges[C3.placed].soft ? 'wood' : 'iron');
  C3.water(C3.wedges.find((w) => w.kind === 'wood').i); assert.equal(C3.dmg.medium, 1);
});

test('h165 haul: every configuration flows at 3 stars; no wraps on the edge runs off, and in the east the stone is lost', () => {
  for (const lv of [1, 2, 3]) for (let c = 0; c < 4; c++) { const { res } = robotHv(lv, c); assert.equal(res.stars, 3, `hovala ${lv}/${c}`); assert.ok(!res.lost); }
  const run = (region) => { const M = makeHv({ lv: 2, cfg: 0, region }); let t = 0; while (!M.done && t < 200 && !M.runOff) { M.step(1 / 30); t += 1 / 30; } return M; };
  const sw = run('sw'); assert.ok(sw.runOff >= 1 && sw.dmg.medium >= 1);
  const e = run('e'); assert.ok(e.lost && e.dmg.severe === 1);
  // ── tnufa (round 3): with noLose the stone catches on the Kidron's edge, the damage counts, the stone stays
  { const M = makeHv({ lv: 2, cfg: 0, region: 'e', noLose: true }); let t = 0; while (!M.done && t < 200 && !M.runOff) { M.step(1 / 30); t += 1 / 30; } assert.ok(!M.lost && !M.done && M.dmg.severe === 1 && M.events.some((x) => x.k === 'edge')); }
});

test('h165 wall: every configuration has ≥ 2 geometric arrangements of tied joints, a robot lays each at 3 stars', () => {
  for (const lv of [1, 2, 3]) for (let c = 0; c < 4; c++) {
    const sols = solveCh(lv, c, { cap: 30 });
    assert.ok(sols.length >= 2, `choma ${lv}/${c}: ${sols.length}`);
    assert.equal(new Set(sols).size, sols.length);
    for (const pick of [0, 1]) for (const swing of [true, false]) { const { res } = robotCh(lv, c, { pick, swing }); assert.equal(res.stars, 3, `choma ${lv}/${c}/${pick}/${swing}`); assert.equal(res.openJoints, 0); }
  }
});

test('h165 wall: open joints stacked three courses slip; the pile never loses a long; undo is free; the caravan is always there', () => {
  const M = makeCh({ lv: 1, cfg: 1 });
  const lay = (lens) => { let x = 0; for (const l of lens) { const t = M.pile.find((q) => q.len === l) || M.ask(l); M.place(t.id, x, -1); x += l; } };
  lay([2, 2, 2, 2, 2, 2]); lay([2, 2, 2, 2, 2, 2]); lay([2, 2, 2, 2, 2, 2]);
  assert.equal(M.dmg.medium, 1); assert.ok(M.wall[2].slip);
  // longs over 5 wait in the caravan: course 1 uses none, course 2 none → 3 + 3 = 6 → 5 in the pile, 1 waiting
  const P = makeCh({ lv: 1, cfg: 0 });
  const layP = (lens) => { let x = 0; for (const l of lens) { const t = P.pile.find((q) => q.len === l); P.place(t.id, x, -1); x += l; } };
  layP([2, 2, 2, 2, 2, 2]);
  assert.equal(P.pile.filter((t) => t.len === 3).length, 5); assert.equal(P.caravan.L, 1);
  // undo: the points go back, the stone returns to the pile
  const U = makeCh({ lv: 1, cfg: 1 }); const s = U.pile.find((t) => t.len === 3); U.place(s.id, 0, -1, { swing: true });
  const pts = U.pts; assert.ok(pts > 0); U.undo(); assert.equal(U.pts, 0); assert.ok(U.pile.some((t) => t.id === s.id));
  // "my stone" is one record from the pile into the wall
  const Mi = makeCh({ lv: 1, cfg: 0, mine: { id: 'st7', len: 3, q: 'sharp' } });
  assert.equal(Mi.pile.filter((t) => t.len === 3).length, 3);
  Mi.place('st7', 0, -1); assert.ok(Mi.placed[0].some((t) => t.id === 'st7' && t.mine));
});

test('h165 fill A/B: every configuration filled in 3 layers at 3 stars; earth on the wall stains it', () => {
  for (const lv of [1, 2]) for (let c = 0; c < 4; c++) { const { res } = robotMl(lv, c); assert.equal(res.stars, 3, `miluy ${lv}/${c}`); assert.equal(res.touch, 0); }
  // level B with earth poured straight at the wall: the wall's face is stained
  const M = makeMl({ lv: 2, cfg: 0 });
  for (let k = 0; k < 6; k++) { M.call(0, 'earth'); M.tilt(1); for (let i = 0; i < 90; i++) M.step(1 / 30); for (let j = 0; j < 30; j++) M.drag(7, 0); }
  M.roll(0, W - 1); assert.ok(M.events.some((e) => e.k === 'wallStain'));
});

test('h165 fill C: water — the pit, the berm, the count; deterministic', () => {
  for (let c = 0; c < 4; c++) {
    const { M, res } = robotMlC(c); assert.equal(res.stars, 3, `miluy 3/${c}`); assert.ok(M.lastRain.pit >= 128 && M.lastRain.foot <= 15 && !M.lastRain.puddles.length);
    const shut = robotMlC(c, { open: false, berm: false }); assert.ok(!shut.M.lastRain.stable);
    const again = robotMlC(c); assert.deepEqual(again.M.lastRain, M.lastRain);
  }
  // the count is one system: every drop in one place
  const { M } = robotMlC(1, { berm: false }); const L = M.lastRain; assert.equal(L.pit + L.foot + L.puddle + L.soaked, 150);
});
