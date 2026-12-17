/* ── s173 ── "המתליע בלילה" rules: node tools/s173/test-night.mjs */
import { NIGHT, NLOGS, nightWormy, lightOf, rayToFace, inCone, nightSeen, nightTap, nightDecide, nightRun, nightStars, nightEnd, carryEnd } from '../../src/game/sod/night.model.js';
import { freshSod } from '../../src/game/sod/model.js';
let n = 0, f = 0; const t = (name, c) => { n++; if (!c) { f++; console.log('FAIL', name); } };
t('levels 3/4/5', NLOGS[1].length === 3 && NLOGS[2].length === 4 && NLOGS[3].length === 5);
t('level 3: two logs nearly hidden', NLOGS[3].filter((l) => l.holes.some((h) => h.faint)).length === 2);
t('every level has clean and wormy', [1, 2, 3].every((lv) => NLOGS[lv].some(nightWormy) && NLOGS[lv].some((l) => !nightWormy(l))));
const A = NLOGS[1][0], h = A.holes[1], rot = -h.ang;   // the hole turned to face the eye
const L = (tilt, s = h.s) => ({ s, tilt });
t('flat light from the eye: not seen', !nightSeen(A, rot, L(0)).includes(1));
t('slanted light (60°): seen', nightSeen(A, rot, L(60)).includes(1));
t('the window: 25° rule', rayToFace(L(60), h, rot, A.r) < NIGHT.GRAZE && rayToFace(L(30), h, rot, A.r) > NIGHT.GRAZE);
t('behind the face plane: dark', rayToFace(L(85), h, rot, A.r) === 90 && !nightSeen(A, rot, L(85)).includes(1));
t('the cone: light far along the log misses', !nightSeen(A, rot, L(60, h.s + 1)).includes(1) && !inCone(L(60, h.s + 1), h, rot, A.r));
t('turned away from the eye: not seen', !nightSeen(A, rot + 90, L(60)).includes(1));
const F = NLOGS[3][2], fh = F.holes[0], fr = -fh.ang;
const faintAt = [...Array(91).keys()].filter((ti) => nightSeen(F, fr, { s: fh.s, tilt: ti }).includes(0));
const plainAt = [...Array(91).keys()].filter((ti) => nightSeen(A, rot, L(ti)).includes(1));
t('faint marks: a narrower window', faintAt.length > 0 && faintAt.length < plainAt.length / 1.5);
console.log('  windows: plain', plainAt[0], '…', plainAt[plainAt.length - 1], ' faint', faintAt[0], '…', faintAt[faintAt.length - 1]);
t('level 2 sways the light (3 s)', Math.abs(lightOf(2, 60, 2, 0.75).s - 2 - NIGHT.SWAY_S) < 1e-9 && lightOf(2, 60, 2, 3).s === lightOf(2, 60, 2, 0).s && lightOf(2, 60, 1, 0.75).s === 2);
t('knock: hollow in the worm', nightTap(A, 1.5).sound === 'hollow' && nightTap(A, 3.5).sound === 'deep');
// decisions
let R = nightRun(1);
t('right out', nightDecide(R, A, 'out').ok && R.pts === 40);
t('wrong: clean log out −20', !nightDecide(R, NLOGS[1][1], 'out').ok && R.pts === 20 && R.wrong === 1);
nightDecide(R, A, 'clean'); nightDecide(R, A, 'clean');
t('never below zero', R.pts === 0 && R.wrong === 3 && nightStars(R) === 1);
R = nightRun(2); for (const l of NLOGS[2]) nightDecide(R, l, nightWormy(l) ? 'out' : 'clean');
t('perfect level: 3 stars, 40', nightStars(R) === 3 && R.pts === 40 && R.done === 4);
const st = freshSod(); let e = nightEnd(st, R);
t('pay the first time', e.pay === 40 && st.nightBest[1] === 40 && st.nightLevel === 2);
e = nightEnd(st, R); t('a replay pays nothing more', e.pay === 0);
R = nightRun(3); nightDecide(R, NLOGS[3][1], 'out'); for (const l of NLOGS[3].slice(1)) nightDecide(R, l, nightWormy(l) ? 'out' : 'clean');
e = nightEnd(st, R); t('level 3: emblem + the seam seen', e.emblem === 'שומר הלשכה' && st.nightDone && st.nightSeen && e.pay === 20);
e = nightEnd(st, nightRun(3)); t('emblem once', e.emblem === null);
t('carry', carryEnd(1.4) === 'clean' && carryEnd(-0.9) === 'out' && carryEnd(0.5) === null);
console.log(`${n - f}/${n} pass`); process.exit(f ? 1 : 0);
