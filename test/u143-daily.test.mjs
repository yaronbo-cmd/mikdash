// build 143 — "אתגר היום" (docs/specs/mischakei-beinayim-gal-2-he.md §4, §5, §6.1 "אתגר היום") and the dig's shared opening (§4.6)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/game/ulam/model.js';
import * as T from '../src/game/ulam/daily/tasks.js';
import * as D from '../src/game/ulam/daily/index.js';
import { SITES } from '../src/game/ulam/chafira/sites.js';
import * as CM from '../src/game/ulam/chafira/model.js';
import { rng as gazitRng } from '../src/game/ulam/gazit/model.js';

const G0 = () => { const G = {}; M.norm(G); return G; };
const at = (y, m, d, h = 12, mi = 0) => new Date(y, m - 1, d, h, mi).getTime();
let n = 0;

test('(1) every day i = 0…400: three different games from G6 with OFF = [0, 2, 3], each step a task of its cell', () => {
  for (let i = 0; i <= 400; i++) {
    const key = T.addDays(T.EPOCH, i); assert.equal(T.dayIndex(key), i);
    const st = T.tasks6(key);   // (build 148: the six-game formula holds for the archive before SWITCH3 — tasks6; tasksOf switches)
    assert.equal(new Set(st.map((s) => s.game)).size, 3, 'day ' + i);
    st.forEach((s, k) => {
      assert.equal(s.game, T.G6[(i + T.OFF[k]) % 6]);
      const [lv, need] = T.POOL[s.game][k][Math.floor(i / 6) % 5];
      assert.equal(s.level, lv); assert.equal(s.need, need); assert.equal(s.step, k);
    });
  }
  assert.equal(T.dayIndex(20261201), 0); assert.equal(T.dayIndex(20270101), 31); assert.equal(T.dayIndex(20270301), 90);
  // every game passes through every tier; six different game triples in six days (ג4)
  const triples = new Set(); for (let i = 0; i < 6; i++) triples.add(T.tasks6(T.addDays(T.EPOCH, i)).map((s) => s.game).join(','));
  assert.equal(triples.size, 6);
});

test('ג3: POOL — five different tasks in every cell; every 30-day window i…i+29 (i = 0…400): no task repeats in its 90, no two days alike', () => {
  for (const g of T.G6) {   // (build 148: the six-game formula, tasks6)
    assert.equal(T.POOL[g].length, 3);
    for (let s = 0; s < 3; s++) {
      assert.equal(T.POOL[g][s].length, 5, `${g} ${s}`);
      assert.equal(new Set(T.POOL[g][s].map(([l, q]) => `${l}|${q}`)).size, 5, `${g} ${s}`);
      for (const [, q] of T.POOL[g][s]) assert.ok(['ok', 'good', 'perfect'].includes(q));
    }
  }
  const days = []; for (let i = 0; i <= 430; i++) days.push(T.tasks6(T.addDays(T.EPOCH, i)));
  for (let i = 0; i <= 400; i++) {
    const seen = new Set(), trip = new Set();
    for (let d = i; d < i + 30; d++) {
      const st = days[d];
      assert.equal(new Set(st.map((s) => s.game)).size, 3);
      for (const s of st) { const k = T.taskKey(s); assert.ok(!seen.has(k), `window ${i}: ${k} twice`); seen.add(k); }
      const tk = st.map(T.taskKey).join('/'); assert.ok(!trip.has(tk)); trip.add(tk);
    }
    assert.equal(seen.size, 90);
  }
});

test('(2) the same date = the same tasks at any hour; the day flips at 04:00 (03:59 belongs to yesterday)', () => {
  const a = T.tasksOf(M.dayKey(at(2026, 12, 5, 4, 0))), b = T.tasksOf(M.dayKey(at(2026, 12, 5, 23, 59))), c = T.tasksOf(M.dayKey(at(2026, 12, 6, 3, 59)));
  assert.deepEqual(a, b); assert.deepEqual(a, c);
  assert.equal(M.dayKey(at(2026, 12, 6, 3, 59)), 20261205); assert.equal(M.dayKey(at(2026, 12, 6, 4, 0)), 20261206);
  assert.notDeepEqual(T.tasksOf(20261206), a);
  // UTC on the date: across a daylight-saving change the index still steps by one a day
  for (let i = 1; i < 400; i++) assert.equal(T.dayIndex(T.addDays(T.EPOCH, i)) - T.dayIndex(T.addDays(T.EPOCH, i - 1)), 1);
});

test('(3) the order: step 2 never runs before step 1; a done step may be replayed; a direct link may open any step', () => {
  assert.equal(D.stepToRun({ done: 0 }, undefined), 0);
  assert.equal(D.stepToRun({ done: 0 }, 1), 0); assert.equal(D.stepToRun({ done: 0 }, 2), 0);
  assert.equal(D.stepToRun({ done: 1 }, 2), 1); assert.equal(D.stepToRun({ done: 1 }, 0), 0); assert.equal(D.stepToRun({ done: 1 }, 1), 1);
  assert.equal(D.stepToRun({ done: 3 }, undefined), 2); assert.equal(D.stepToRun({ done: 3 }, 0), 0);
  assert.equal(D.stepToRun({ done: 0 }, 2, true), 2);
});

test('(4) the results: 1 / 2 / 3 steps → ok / good / perfect; a failed step → fail; a quit → no result, tries unchanged', () => {
  let st = { done: 0, tries: [0, 0, 0] };
  let o = D.outcome(st, 0, { grade: 'fail', done: true }, 'ok'); assert.equal(o.grade, 'fail'); assert.deepEqual(o.state, { done: 0, tries: [1, 0, 0] });
  o = D.outcome(o.state, 0, { grade: 'good', done: true }, 'ok'); assert.equal(o.grade, 'ok'); assert.equal(o.ok, true); st = o.state;
  o = D.outcome(st, 1, { grade: 'ok', done: true }, 'good'); assert.equal(o.grade, 'fail'); assert.deepEqual(o.state.tries, [2, 1, 0]); st = o.state;
  o = D.outcome(st, 1, { grade: 'good', done: true }, 'good'); assert.equal(o.grade, 'good'); st = o.state;
  o = D.outcome(st, 0, { grade: 'perfect', done: true }, 'ok'); assert.equal(o.grade, 'good'); assert.equal(o.state.done, 2);   // a replay: the current result
  st = o.state;
  o = D.outcome(st, 2, { grade: 'perfect', done: true }, 'perfect'); assert.equal(o.grade, 'perfect'); assert.deepEqual(o.state, { done: 3, tries: [3, 2, 1] });
  const q = D.outcome(o.state, 2, { grade: null, quit: true }, 'perfect'); assert.equal(q.quit, true); assert.deepEqual(q.state.tries, [3, 2, 1]);
  // the dig: an entry out of strikes (done:false) = the step failed
  const f = D.outcome({ done: 1, tries: [1, 0, 0] }, 1, { grade: null, done: false }, 'ok'); assert.equal(f.quit, false); assert.equal(f.grade, 'fail'); assert.deepEqual(f.state.tries, [1, 1, 0]);
});

test('(5) payment: 100 & 8, then 100 & 2, then 200 & 2, then nothing; three of the six at most; the inner game is not paid', () => {
  const u = G0().ulam, now = at(2026, 12, 3);
  const pay = (grade, o = {}) => M.settle(u, { game: 'daily', level: 'd20261203', kind: 'daily', grade, runId: 'p' + (++n), now, ...o });
  let r = pay('ok'); assert.deepEqual([r.pts, r.crowns], [100, 8]);
  r = pay('fail'); assert.deepEqual([r.pts, r.crowns, r.paid], [0, 0, false]);
  r = pay('good'); assert.deepEqual([r.pts, r.crowns], [100, 2]);
  r = pay('good'); assert.deepEqual([r.pts, r.crowns], [0, 0]);
  r = pay('perfect'); assert.deepEqual([r.pts, r.crowns], [200, 2]);
  r = pay('perfect'); assert.deepEqual([r.pts, r.crowns], [0, 0]);
  assert.equal(u.paidToday, 3); assert.equal(u.crowns.daily, 12); assert.equal(u.paid.daily.d20261203, 'perfect');
  assert.equal(u.best.gazit, undefined); assert.equal(u.paid.gazit, undefined);   // a gazit step inside the challenge pays gazit nothing
  // the six are shared: a challenge run after six paid results pays nothing
  const v = G0().ulam;
  for (let i = 0; i < 6; i++) M.settle(v, { game: 'gazit', level: i + 1, grade: 'ok', runId: 'g' + i, now });
  r = M.settle(v, { game: 'daily', level: 'd20261203', kind: 'daily', grade: 'ok', runId: 'x1', now }); assert.equal(r.paid, false); assert.equal(r.afterSix, true);
});

test('(6) the streak is not broken by a daily fail or a daily רגיל, and a daily perfect lengthens it', () => {
  const u = G0().ulam, now = at(2026, 12, 3);
  M.settle(u, { game: 'otzar', level: 'otzar:quarry:1', grade: 'perfect', runId: 's1', now }); assert.equal(u.streak, 1);
  M.settle(u, { game: 'daily', level: 'd20261203', kind: 'daily', grade: 'fail', runId: 's2', now }); assert.equal(u.streak, 1);
  M.settle(u, { game: 'daily', level: 'd20261203', kind: 'daily', grade: 'ok', runId: 's3', now }); assert.equal(u.streak, 1);
  M.settle(u, { game: 'daily', level: 'd20261203', kind: 'daily', grade: 'good', runId: 's4', now }); assert.equal(u.streak, 1);
  const r = M.settle(u, { game: 'daily', level: 'd20261203', kind: 'daily', grade: 'perfect', runId: 's5', now }); assert.equal(u.streak, 2); assert.equal(r.mult, 1.5);
  M.settle(u, { game: 'gazit', level: 1, grade: 'ok', runId: 's6', now }); assert.equal(u.streak, 0);
});

test('(7) the archive: 30 dates including today, never before 1.12.2026; 29 days ago pays (from today\'s six), 30 days ago is not shown', () => {
  const today = 20270115;
  const ks = T.archiveKeys(today);
  assert.equal(ks.length, 30); assert.equal(ks[0], today); assert.equal(ks[29], T.addDays(today, -29));
  assert.equal(T.inArchive(T.addDays(today, -29), today), true); assert.equal(T.inArchive(T.addDays(today, -30), today), false);
  assert.equal(T.inArchive(T.addDays(today, 1), today), false);
  assert.deepEqual(T.archiveKeys(20261203), [20261203, 20261202, 20261201]);
  const rows = D.DAILY.levels({ day: today });
  assert.equal(rows.length, 30); assert.equal(rows[0].id, 'd' + today); assert.equal(rows[0].title, 'אתגר 15.1'); assert.equal(rows[0].locked, false);
  assert.ok(!rows.some((r) => r.id === 'd' + T.addDays(today, -30)));
  assert.deepEqual(Object.keys(rows[0].goals), ['ok', 'good', 'perfect']);
  // a past date pays exactly like today (its own paid), and takes one of TODAY's six
  const u = G0().ulam, now = at(2027, 1, 15);
  const r = M.settle(u, { game: 'daily', level: 'd' + T.addDays(today, -29), kind: 'daily', grade: 'ok', runId: 'a1', now });
  assert.equal(r.pts, 100); assert.equal(u.paidToday, 1); assert.equal(u.day, today);
});

test('(8) a missed day changes no field', () => {
  const G = G0(), u = G.ulam, d1 = at(2026, 12, 3);
  M.settle(u, { game: 'daily', level: 'd20261203', kind: 'daily', grade: 'good', runId: 'm1', now: d1 });
  u.daily.tries.d20261203 = [1, 2, 0];
  const snap = JSON.parse(JSON.stringify(u));
  // two days later: the hall wakes (norm, rollDay, the red dot, the card's numbers) — no daily field moves, nothing is taken
  const d3 = at(2026, 12, 5);
  M.norm(G); M.rollDay(u, d3); M.redDot(u, d3, { daily: true }); M.dailyDone(u, 20261204); D.DAILY.levels({ day: 20261205 });
  for (const k of Object.keys(snap)) if (!['day', 'paidToday', 'picksDay'].includes(k)) assert.deepEqual(u[k], snap[k], k);
  assert.equal(u.best.daily.d20261204, undefined); assert.equal(u.daily.tries.d20261204, undefined);
  assert.equal(M.dailyDone(u, 20261203), 2);   // the old day keeps its stars
  assert.deepEqual(D.countDays(u.best.daily, 20261205), { week: 0, month: 0 });
});

test('(9) tries are kept per date (index.js after every run that is not a quit) and pruned to the last 40 dates', () => {
  const G = G0(), u = G.ulam;
  let st = { done: 0, tries: [0, 0, 0] };
  for (const g of ['fail', 'fail', 'ok']) { const o = D.outcome(st, 0, { grade: g, done: true }, 'ok'); st = o.state; u.daily.tries.d20261201 = st.tries; }
  assert.deepEqual(u.daily.tries.d20261201, [3, 0, 0]);
  for (let i = 0; i < 45; i++) u.daily.tries['d' + T.addDays(20261202, i)] = [1, 1, 1];
  M.pruneDaily(u);
  assert.equal(Object.keys(u.daily.tries).length, 40); assert.equal(u.daily.tries.d20261201, undefined);
  M.norm(G); assert.equal(Object.keys(u.daily.tries).length, 40);
});

test('(10) the share text: the date, the stars, a line a step (✓ and tries, or ·) — no name, no other field of the save', () => {
  const st = T.tasksOf(20261201);
  const txt = D.shareText(20261201, st, 2, [1, 3, 0]);
  const lines = txt.split('\n');
  assert.equal(lines[0], 'אתגר היום · 1.12.2026'); assert.equal(lines[1], '★★☆');
  assert.equal(lines.length, 5);
  assert.match(lines[2], /^1 . .+ ✓ 1$/); assert.match(lines[3], /^2 . .+ ✓ 3$/); assert.match(lines[4], /^3 . .+ ·$/);
  assert.ok(lines[2].includes(D.GAME_HE[st[0].game]));
  const G = G0(); G.name = 'יואב'; G.ulam.crowns.daily = 99;
  assert.ok(!txt.includes('יואב')); assert.ok(!/\d{3,}/.test(txt.replace('1.12.2026', '')));
  // the symbols of §4.4
  assert.deepEqual({ ...T.ICON }, { gazit: '▦', chevel: '◔', kela: '➶', chafira: '⛏', migdal: '▥', otzar: '◆', shir: '♫', regel: '➚', shayara: '∿', arba: '◫', maalot: '⌂' });   // (build 148: + the three, gal-3 §1.4)   // ── u153 ── + arba '◫' (gal-4 §11.1.1), maalot '⌂'; sefer not in the challenge
  // the counts that never drop: days with ★★★ this week (Sunday…Saturday) and this month
  const best = { d20261201: 'perfect', d20261205: 'perfect', d20261206: 'perfect', d20261207: 'good', d20261130: 'perfect' };
  assert.deepEqual(D.countDays(best, 20261207), { week: 1, month: 3 });   // 7.12.2026 is a Monday: the week from Sunday 6.12
});

test('a game missing from the registry: its step becomes gazit\'s task of the same tier and index (§4.2)', () => {
  const key = 20261202;   // i = 1 (before SWITCH3): chevel, chafira, migdal — build 148: was 20261203 (i = 2), now the first nine-game day
  const reg = { gazit: { run() {}, levels() {} }, chevel: { run() {}, levels() {} }, chafira: { run() {}, levels() {} }, otzar: { run() {}, levels() {} } };
  const st = D.stepsOf(key, reg);
  const full = T.tasksOf(key);
  assert.deepEqual(full.map((s) => s.game), ['chevel', 'chafira', 'migdal']);
  assert.equal(st[0].game, 'chevel'); assert.equal(st[0].swapped, false);
  assert.equal(st[1].game, 'chafira'); assert.equal(st[1].swapped, false);
  assert.equal(st[2].game, 'gazit'); assert.equal(st[2].swapped, true); assert.deepEqual([st[2].level, st[2].need], [...T.POOL.gazit[2][0]]);
  assert.equal(D.keyOfLevel('d20261203'), 20261203); assert.equal(D.keyOfLevel('20261203'), null);
  assert.equal(D.levelLabel('chafira', 's3'), 'אתר 3'); assert.equal(D.levelLabel('otzar', 'otzar:forest:2'), 'יער 2'); assert.equal(D.levelLabel('gazit', 6), 'שלב 6');
});

test('§4.6 the dig in the challenge: FIRST0 = mulberry32(seed)() × (cells not rock), row order; the same board for any player', () => {
  const r1 = CM.rng(20261204), r2 = gazitRng(20261204);
  for (let i = 0; i < 20; i++) assert.equal(r1(), r2());   // the same mulberry32 as gazit/model.js
  return import('../src/game/ulam/chafira/index.js').then(({ FIRST0, dailyBoard, CHAFIRA }) => {
    assert.equal(CHAFIRA.FIRST0, FIRST0);
    for (const site of SITES) for (const key of [20261201, 20261204, 20270115]) {
      const legal = CM.legalFirsts(site), f = FIRST0(site, key);
      assert.equal(f, legal[Math.floor(CM.rng(key)() * legal.length)]);
      assert.ok(legal.includes(f));
      const a = dailyBoard(site, key), b = dailyBoard(site.id, key);
      assert.ok(a, site.id); assert.deepEqual(a.layout, b.layout);
      // a game made like the run makes it: the first strike on FIRST0 builds exactly that board, whatever the player does next
      const st = CM.beginEntry(Object.assign(CM.newState(site), { seed: key }), site);
      const g = CM.createGame(site, st); const res = g.strike(f);
      assert.equal(res.counted, true); assert.equal(st.totalStrikes, 1); assert.equal(st.entryStrikes, 1);   // one of the budget
      assert.deepEqual(g.layout, a.layout);
      for (const j of [f, ...CM.neigh(site, f)]) if (!g.isRock(j)) assert.ok(g.isOpen(j));   // the cell and its neighbours are empty: an area opens
    }
  });
});
