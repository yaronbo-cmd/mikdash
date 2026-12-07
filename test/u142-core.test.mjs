// build 142 — "אולם המשחקים": the scoring model (docs/specs/mischakei-beinayim-he.md v4 §2, §8)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/game/ulam/model.js';
import { bniyaReport } from '../src/game/ulam/bniya.js';

const T0 = new Date(2026, 11, 1, 12, 0, 0).getTime();   // a local noon
const H = 3600e3;
let n = 0;
const run = (u, o) => M.settle(u, { game: 'gazit', level: 1, kind: 'levels', runId: 'r' + (++n), now: T0, ...o });
const G0 = () => { const G = {}; M.norm(G); return G; };

test('an old save without G.ulam opens as a fresh hall; a broken one is mended', () => {
  const G = { score: 5 };
  const u = M.norm(G);
  assert.deepEqual(Object.keys(u).sort(), Object.keys(M.fresh()).sort());
  for (const k of ['day', 'paidToday', 'streak', 'crowns', 'atara', 'best', 'paid', 'endless', 'road', 'picks', 'picksDay', 'owed', 'sites', 'finds', 'ledger']) assert.ok(k in u, k);
  assert.deepEqual(u.road, { claimed: [] });
  const B = { ulam: { paidToday: 9, crowns: [], ledger: 'x', picks: -3, picksDay: 7 } };
  const v = M.norm(B);
  assert.equal(v.paidToday, 6); assert.deepEqual(v.crowns, {}); assert.deepEqual(v.ledger, []); assert.equal(v.picks, 0); assert.equal(v.picksDay, 2);
  assert.equal(M.isOpen(u, 'otzar'), true); assert.equal(M.isOpen(u, 'gazit'), true);
  assert.equal(M.isOpen(u, 'chevel'), false); assert.equal(M.isOpen(u, 'chafira'), false);
});

test('grades pay 100 / 200 / 400 points and 8 / 10 / 12 crowns; a fail pays nothing', () => {
  for (const [g, p, c] of [['ok', 100, 8], ['good', 200, 10], ['perfect', 400, 12], ['fail', 0, 0]]) {
    const u = G0().ulam, r = run(u, { grade: g });
    assert.equal(r.pts, p, g); assert.equal(r.crowns, c, g); assert.equal(u.crowns.gazit || 0, c);
  }
});

test('a fixed level pays only the delta over paid; best and paid kept apart; a non-improving run takes no slot', () => {
  const u = G0().ulam;
  let r = run(u, { grade: 'ok' }); assert.deepEqual([r.pts, r.crowns, u.paidToday], [100, 8, 1]);
  r = run(u, { grade: 'ok' }); assert.deepEqual([r.pts, r.crowns, r.paid, u.paidToday], [0, 0, false, 1]);
  r = run(u, { grade: 'perfect' }); assert.deepEqual([r.pts, r.crowns, u.paidToday], [300, 4, 2]);
  assert.equal(u.paid.gazit['1'], 'perfect'); assert.equal(u.best.gazit['1'], 'perfect');
  r = run(u, { grade: 'good' }); assert.equal(r.pts, 0); assert.equal(u.best.gazit['1'], 'perfect');
  assert.equal(u.crowns.gazit, 12);
  // another level is its own
  r = run(u, { grade: 'good', level: 2 }); assert.equal(r.pts, 200);
});

test('six rewarded results a day across all games; after six, no points and no crowns, best still moves; the day flips at 04:00', () => {
  const u = G0().ulam;
  const games = ['gazit', 'otzar', 'chevel', 'gazit', 'otzar', 'chevel'];
  games.forEach((g, i) => { const r = run(u, { game: g, level: 'L' + i, grade: 'ok' }); assert.equal(r.paid, true); });
  assert.equal(u.paidToday, 6); assert.equal(M.dayDots(u), '●●●●●●');
  const r = run(u, { level: 'L9', grade: 'perfect' });
  assert.equal(r.paid, false); assert.equal(r.pts, 0); assert.equal(r.crowns, 0); assert.equal(r.afterSix, true);
  assert.equal(u.best.gazit.L9, 'perfect'); assert.equal(u.paid.gazit.L9, undefined);
  // 03:59 next day is still today; 04:00 is a new day — and the improvement is paid then
  const next = new Date(2026, 11, 2, 3, 59).getTime();
  assert.equal(run(u, { level: 'L9', grade: 'perfect', now: next }).paid, false);
  const four = new Date(2026, 11, 2, 4, 0).getTime();
  const q = run(u, { level: 'L9', grade: 'perfect', now: four });
  assert.equal(q.paid, true); assert.equal(u.paidToday, 1);
  assert.equal(M.dayKey(next), 20261201); assert.equal(M.dayKey(four), 20261202);
});

test('the perfect streak: ×1.5 on the 2nd, ×2 from the 3rd, points only; any other result resets it', () => {
  const u = G0().ulam;
  let r = run(u, { level: 1, grade: 'perfect' }); assert.equal(r.pts, 400); assert.equal(r.crowns, 12);
  r = run(u, { level: 2, grade: 'perfect' }); assert.equal(r.pts, 600); assert.equal(r.crowns, 12);
  r = run(u, { level: 3, grade: 'perfect' }); assert.equal(r.pts, 800);
  r = run(u, { level: 4, grade: 'perfect' }); assert.equal(r.pts, 800);
  r = run(u, { level: 5, grade: 'good' }); assert.equal(r.pts, 200); assert.equal(u.streak, 0);
  r = run(u, { level: 6, grade: 'perfect' }); assert.equal(r.pts, 400);
  // the streak multiplies the delta
  const v = G0().ulam;
  run(v, { level: 1, grade: 'ok' }); run(v, { level: 2, grade: 'perfect' });
  r = run(v, { level: 1, grade: 'perfect' }); assert.equal(r.pts, 450);   // (400 − 100) × 1.5
  // a non-paying perfect still counts in the streak (it is a result)
  const w = G0().ulam; run(w, { level: 1, grade: 'perfect' }); r = run(w, { level: 1, grade: 'perfect' }); assert.equal(r.pts, 0); assert.equal(w.streak, 2);
});

test('endless: the dayPaid delta rule — at most ok, good, perfect a day (400 points, 12 crowns); the record pays nothing', () => {
  const u = G0().ulam;
  const e = (grade, score, o = {}) => run(u, { level: 'endless', kind: 'endless', grade, score, ...o });
  let r = e('ok', 10); assert.deepEqual([r.pts, r.crowns], [100, 8]);
  r = e('ok', 50); assert.deepEqual([r.pts, r.crowns, r.newRecord], [0, 0, true]);   // a record, no pay
  r = e('good', 20); assert.deepEqual([r.pts, r.crowns], [100, 2]);
  r = e('perfect', 40); assert.deepEqual([r.pts, r.crowns], [200, 2]);
  r = e('perfect', 40); assert.equal(r.pts, 0);
  assert.equal(u.paidToday, 3); assert.equal(u.endless.gazit.record, 50); assert.equal(u.crowns.gazit, 12);
  // next day: dayPaid back to fail, the straight perfect pays all at once (the streak set aside)
  u.streak = 0;
  r = e('perfect', 5, { now: T0 + 24 * H }); assert.deepEqual([r.pts, r.crowns], [400, 12]);
  // the daily seed until the perfect is paid; then free
  const v = G0().ulam; M.rollDay(v, T0);
  assert.deepEqual(M.endlessSeed(v, 'gazit', T0), { seed: 20261201, free: false });
  v.endless.gazit = { record: 0, dayPaid: 'perfect' };
  assert.equal(M.endlessSeed(v, 'gazit', T0, () => 0.5).free, true);
  assert.equal(M.endlessTarget(v, 'gazit'), 15); v.crowns.gazit = 450; assert.equal(M.endlessTarget(v, 'gazit'), 35);
});

test('crowns never drop; ranks 0/200/400/600/800; at 1,000 an atara (the counter back to 0, the count kept); prizes at 250/500/750/1,000 once', () => {
  const u = G0().ulam;
  assert.deepEqual([0, 199, 200, 399, 400, 600, 800, 999].map(M.rankOf), [0, 0, 1, 1, 2, 3, 4, 4]);
  let a = M.addCrowns(u, 'gazit', 245); assert.equal(a.prizes.length, 0);
  a = M.addCrowns(u, 'gazit', 10); assert.deepEqual(a.prizes.map((p) => p.kind), ['pin']); assert.equal(a.rankTo, 1);
  a = M.addCrowns(u, 'gazit', 0); assert.equal(u.crowns.gazit, 255);
  a = M.addCrowns(u, 'gazit', -50); assert.equal(u.crowns.gazit, 255);   // never down
  a = M.addCrowns(u, 'gazit', 750); assert.deepEqual(a.prizes.map((p) => p.kind), ['frame', 'color', 'title']); assert.equal(a.atara, 1);
  assert.equal(u.crowns.gazit, 5); assert.equal(u.atara.gazit, 1); assert.equal(M.lifetime(u, 'gazit'), 1005);
  assert.equal(a.prizes[2].he, 'אמן הגזית');
  a = M.addCrowns(u, 'gazit', 1000); assert.equal(a.prizes.length, 0); assert.equal(u.atara.gazit, 2);
  assert.equal(M.roadTotal(u), 2005);
  // a run's crowns go to the counter and the road
  const v = G0().ulam; const r = run(v, { grade: 'good' }); assert.equal(r.road.to, 10);
});

test('the crown road: a fixed table every 100 up to 2,000; chevel opens at 100, chafira at 200; prizes are collected once', () => {
  assert.equal(M.ROAD.length, 20); M.ROAD.forEach((r, i) => assert.equal(r.at, 100 * (i + 1)));
  assert.equal(M.ROAD[0].game, 'chevel'); assert.equal(M.ROAD[1].game, 'chafira');
  const u = G0().ulam;
  u.crowns.otzar = 99; assert.equal(M.isOpen(u, 'chevel'), false);
  u.crowns.otzar = 100; assert.equal(M.isOpen(u, 'chevel'), true); assert.equal(M.isOpen(u, 'chafira'), false);
  u.bniya.c = 100; assert.equal(M.isOpen(u, 'chafira'), true);
  u.crowns.otzar = 200; u.bniya.c = 200;   // 400
  assert.deepEqual(M.roadUnclaimed(u).map((r) => r.at), [100, 200, 300, 400]);
  assert.equal(M.redDot(u), true);
  assert.equal(M.claimRoad(u, 400).kind, 'pick'); assert.equal(u.picks, 1);
  assert.equal(M.claimRoad(u, 400), null); assert.equal(M.claimRoad(u, 500), null);
  for (const at of [100, 200, 300]) M.claimRoad(u, at);
  assert.deepEqual(M.roadNext(u), { total: 400, prev: 400, next: 500, frac: 0, item: M.ROAD[4] });
});

test('the red dot: an uncollected road prize or gazit\'s daily target not reached; nothing for locked games', () => {
  const u = G0().ulam; M.rollDay(u, T0);
  assert.equal(M.redDot(u, T0), true);   // the daily target is there to reach
  u.endless.gazit = { record: 30, dayPaid: 'good' };
  assert.equal(M.redDot(u, T0), false);
  assert.equal(M.redDot(u, T0 + 24 * H), true);   // a new day: the target again
});

test('the runId ledger: a repeated id never pays; quit and an unfinished site leave no trace; the last 50 kept', () => {
  const u = G0().ulam;
  const a = M.settle(u, { game: 'otzar', level: 'otzar:quarry:1', grade: 'good', runId: 'X', now: T0 });
  assert.equal(a.pts, 200);
  const b = M.settle(u, { game: 'otzar', level: 'otzar:quarry:2', grade: 'perfect', runId: 'X', now: T0 });
  assert.equal(b.dup, true); assert.equal(b.pts, 0); assert.equal(u.paidToday, 1);
  const q = M.settle(u, { game: 'otzar', level: 'otzar:quarry:3', grade: 'perfect', runId: 'Q', quit: true, now: T0 });
  assert.equal(q.none, true); assert.ok(!u.ledger.includes('Q'));
  const s = M.settle(u, { game: 'chafira', level: 's1', grade: null, done: false, runId: 'S', kind: 'site', now: T0 });
  assert.equal(s.none, true); assert.ok(!u.ledger.includes('S')); assert.equal(u.paidToday, 1);
  M.keepSite(u, 's1', { status: 'active', totalStrikes: 22 }); assert.equal(u.sites.s1.totalStrikes, 22);
  for (let i = 0; i < 60; i++) M.settle(u, { game: 'gazit', level: 1, grade: 'fail', runId: 'f' + i, now: T0 });
  assert.equal(u.ledger.length, 50); assert.equal(u.ledger[49], 'f59'); assert.ok(!u.ledger.includes('X'));
});

test('picks: one per perfect in otzar / gazit / chevel, at most 2 a day, paid or not; chafira gives none; picksDay resets at 04:00', () => {
  const u = G0().ulam;
  run(u, { game: 'otzar', level: 'a', grade: 'perfect' }); assert.equal(u.picks, 1);
  run(u, { game: 'chafira', level: 's1', kind: 'site', grade: 'perfect' }); assert.equal(u.picks, 1);
  run(u, { game: 'otzar', level: 'a', grade: 'perfect' }); assert.equal(u.picks, 2);   // not paid, still a pick
  run(u, { game: 'chevel', level: 1, grade: 'perfect' }); assert.equal(u.picks, 2); assert.equal(u.picksDay, 2);
  run(u, { game: 'chevel', level: 2, grade: 'perfect', now: T0 + 24 * H }); assert.equal(u.picks, 3); assert.equal(u.picksDay, 1);
});

test('the building: 100 per finished stage once; floor(60/n) per minigame, the rest at the end; an old save in one ceremony', () => {
  assert.equal(M.stageCrowns({ n: 4, done: 1 }), 15); assert.equal(M.stageCrowns({ n: 4, done: 4 }), 60);
  assert.equal(M.stageCrowns({ n: 4, done: 4, finished: true }), 100);
  assert.equal(M.stageCrowns({ n: 3, done: 3 }), 60); assert.equal(M.stageCrowns({ n: 5, done: 5 }), 60);
  assert.equal(M.stageCrowns({ n: 0, finished: true }), 100);
  const u = G0().ulam;
  let r = M.bniyaSync(u, [{ id: 'a', n: 4, done: 2 }]); assert.deepEqual([r.c, r.picks], [30, 2]);
  r = M.bniyaSync(u, [{ id: 'a', n: 4, done: 2 }]); assert.deepEqual([r.c, r.picks], [0, 0]);   // once
  r = M.bniyaSync(u, [{ id: 'a', n: 4, done: 4, finished: true }]); assert.deepEqual([r.c, r.picks], [70, 2]);
  assert.equal(u.bniya.c, 100); assert.equal(M.roadTotal(u), 100); assert.equal(u.paidToday, 0);   // the building takes no slot
  // an old save: two finished stages and a half — all at once
  const v = G0().ulam;
  r = M.bniyaSync(v, [{ id: 'har', n: 12, done: 12, finished: true }, { id: 'wall', n: 0, finished: true }, { id: 'yesod', n: 10, done: 3 }]);
  assert.equal(r.c, 218); assert.deepEqual(r.road.reached.map((x) => x.at), [100, 200]);
  assert.equal(M.isOpen(v, 'chafira'), true);
});

test('the building report from a save: stages done, minigames done (h109 / h139 lists, stage 0 sheets)', () => {
  const G = { st: { har: { done: true }, wall: { done: true }, yesod: { w: 3 } }, h109: { done: ['pit1', 'pit2', 'frame1'] }, h139: { done: [], s0: { sheets: { 'seker:sw:1': {}, 'gram:sw:1': {} }, ended: 0 } } };
  const rep = bniyaReport(G);
  const by = Object.fromEntries(rep.map((s) => [s.id, s]));
  assert.equal(by.har.finished, true); assert.equal(by.wall.finished, true); assert.equal(by.wall.n, 0);
  assert.equal(by.yesod.done, 3); assert.equal(by.yesod.n, 10); assert.equal(by.yesod.finished, false);
  assert.equal(by.s00.done, 2); assert.equal(by.s00.n, 12);
  assert.deepEqual(bniyaReport({}).filter((s) => s.finished || s.done), []);
});
