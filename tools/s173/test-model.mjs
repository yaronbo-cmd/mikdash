/* ── s173 (build 173) ── the rules of parts 1–3 (sod/model.js): node tools/s173/test-model.mjs */
import { SOD, CAL, tileOf, chamberTiles, seeOf, headingOf, knock, isKnown, canBow, createBow, lightTimes, bowDone, freshSod, linkState, zoneOf } from '../../src/game/sod/model.js';
let n = 0, f = 0; const t = (name, c) => { n++; if (!c) { f++; console.log('FAIL', name); } };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
// the floor: the odd slab is a tile; tiles inside the chamber
const T = chamberTiles(); t('one odd tile', T.filter((q) => q.odd).length === 1); t('odd tile at the slab', tileOf(SOD.slab.x + 0.9, SOD.slab.z - 0.9).odd && !tileOf(SOD.slab.x + 1.1, SOD.slab.z).odd);
t('tiles inside the chamber', T.every((q) => q.x >= SOD.chamber.x0 && q.x <= SOD.chamber.x1 && q.z >= SOD.chamber.z0 && q.z <= SOD.chamber.z1));
// part 1: the see rule
const want = headingOf(SOD.slab.x - SOD.stand.x, SOD.slab.z - SOD.stand.z), dir = (h) => [Math.sin(h), -Math.cos(h)];
let s = seeOf(SOD.stand.x, SOD.stand.z, ...dir(want)); t('exact: dev 0, a 1, snap', near(s.dev, 0, 1e-9) && near(s.a, 1) && s.snap);
s = seeOf(SOD.stand.x + 2.4, SOD.stand.z, ...dir(want + 10 * Math.PI / 180)); t('10° inside r 2.4: a 1/3, no snap', near(s.a, 1 / 3, 1e-6) && !s.snap && s.inside);
s = seeOf(SOD.stand.x, SOD.stand.z, ...dir(want - 2.9 * Math.PI / 180)); t('2.9°: snap, turn +', s.snap && s.turn > 0);
s = seeOf(SOD.stand.x, SOD.stand.z, ...dir(want + 15.1 * Math.PI / 180)); t('15.1°: nothing', s.a === 0 && !s.snap);
s = seeOf(SOD.stand.x + 2.6, SOD.stand.z, ...dir(want)); t('outside the 2.5 circle: nothing', !s.inside && s.a === 0 && !s.snap);
s = seeOf(SOD.stand.x, SOD.stand.z, ...dir(want + 2 * Math.PI)); t('wraps the angle', near(s.dev, 0, 1e-6));
// part 2: the knock
const st = freshSod(), run = { lastTap: null }, odd = tileOf(SOD.slab.x, SOD.slab.z), plain = tileOf(SOD.slab.x + 2, SOD.slab.z);
t('far: nothing', knock(st, { x: SOD.slab.x + 5, z: SOD.slab.z }, odd, 0, run).ev === 'far' && st.slabKnocks === 0);
const kid = { x: SOD.slab.x + 2.5, z: SOD.slab.z };
t('plain: tak', knock(st, kid, plain, 1000, run).ev === 'plain');
t('too soon: nothing', knock(st, kid, odd, 1200, run).ev === 'soon' && st.slabKnocks === 0);
let r = knock(st, kid, odd, 1400, run); t('odd 1', r.ev === 'odd' && !r.known && st.slabKnocks === 1);
t('a plain knock between does not reset', knock(st, kid, plain, 1800, run).ev === 'plain' && st.slabKnocks === 1);
r = knock(st, kid, odd, 2200, run); t('odd 2 → known', r.known && isKnown(st));
r = knock(st, kid, odd, 2600, run); t('a third: no new "known", stays 2', !r.known && st.slabKnocks === 2);
t('bow only within 2 of the known slab', canBow(st, { x: SOD.slab.x + 1.9, z: SOD.slab.z }) && !canBow(st, { x: SOD.slab.x + 2.1, z: SOD.slab.z }) && !canBow(freshSod(), { x: SOD.slab.x, z: SOD.slab.z }));
// the zones
t('zones', zoneOf(100, 300, 800, 360) === 'L' && zoneOf(700, 300, 800, 360) === 'R' && zoneOf(400, 300, 800, 360) === null && zoneOf(100, 150, 800, 360) === null);
// part 3: the bow machine
const Lp = { id: 1, x: 100, y: 320 }, Rp = { id: 2, x: 700, y: 320 };
let B = createBow(); t('needs allowed', B.step(0, [Lp, Rp], 800, 360, false) === null);
t('one zone only: no', B.step(0, [Lp], 800, 360, true) === null);
t('enter (no window: the second came whenever)', B.step(5, [Lp, Rp], 800, 360, true) === 'enter' && B.phase === 'hold');
t('owns its ids', B.owns(1) && B.owns(2) && !B.owns(3));
t('0.5 s: hold', B.step(5.5, [Lp, Rp], 800, 360, true) === null && B.phase === 'hold');
t('0.8 s: lock', B.step(5.81, [Lp, Rp], 800, 360, true) === 'lock');
t('after the lock a drift does not cancel', B.step(6.0, [{ ...Lp, x: 160 }, Rp], 800, 360, true) === null);
t('1.5 s: done', B.step(6.51, [{ ...Lp, x: 160 }, Rp], 800, 360, true) === 'done' && B.phase === 'done');
B = createBow(); B.step(0, [Lp, Rp], 800, 360, true); t('a lift before the end cancels (even locked)', B.step(1.0, [Lp, Rp], 800, 360, true) === 'lock' && B.step(1.2, [Lp], 800, 360, true) === 'cancel' && B.phase === 'idle');
t('the remaining thumb alone cannot restart; new thumbs can', B.step(1.3, [Lp, { id: 9, x: 700, y: 320 }], 800, 360, true) === null && B.step(1.4, [{ id: 8, x: 90, y: 320 }, { id: 9, x: 700, y: 320 }], 800, 360, true) === 'enter');
B = createBow(); B.step(0, [Lp, Rp], 800, 360, true); t('a drift > 2 × slop before the lock cancels', B.step(0.3, [{ ...Lp, x: 100 + 2 * CAL.slop + 1 }, Rp], 800, 360, true) === 'cancel');
t('…and does not restart while the same thumbs stay down', B.step(0.4, [{ ...Lp, x: 125 }, Rp], 800, 360, true) === null);
B = createBow(); B.step(0, [Lp, Rp], 800, 360, true); t('a drift of 2 × slop is allowed', B.step(0.3, [{ ...Lp, x: 100 + 2 * CAL.slop }, Rp], 800, 360, true) === null);
// the lights: 13, accelerating, ≈ 3.5 s; the repeat within 3 s
const L1 = lightTimes(), L2 = lightTimes(true);
t('13 lights', L1.length === 13 && L2.length === 13); t('≈ 3.5 s', near(L1[12], 3.46, 0.01)); t('faster and faster', L1[1] - L1[0] > L1[5] - L1[4] && L1[5] - L1[4] > L1[12] - L1[11]);
t('repeat within 3 s', L2[12] <= CAL.repeatT); t('the lights in the Mishnah order: 4 S, 4 N, 3 E, 2 W', SOD.lights.map((q) => q.side).join('') === 'SSSSNNNNEEEWW');
// the reward: once
const s2 = freshSod(); let b1 = bowDone(s2), b2 = bowDone(s2); t('40 once, "יודע הסוד"; then 0', b1.first && b1.pts === 40 && b1.title === 'יודע הסוד' && !b2.first && b2.pts === 0 && s2.lineSeg === 1);
// the links
t('#sod=slab: clean', linkState('#sod=slab').st.slabKnocks === 0 && !linkState('#sod=slab').st.bowed);
t('#sod=bow: known, by the slab', (() => { const L = linkState('#sod=bow'); return isKnown(L.st) && canBow(L.st, L.kid); })());
t('&chozer: bowed', linkState('#sod=bow&chozer').st.bowed);
console.log(`${n - f}/${n} passed`); process.exit(f ? 1 : 0);
