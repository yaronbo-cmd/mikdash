// build 148 — "אתגר היום" with nine games (docs/specs/mischakei-beinayim-gal-3-he.md §1.4, §6.1 "אתגר היום")
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from '../src/game/ulam/daily/tasks.js';
import * as D from '../src/game/ulam/daily/index.js';

/** build 143's tasksOf for its first 100 dates, saved before the change (origin/build-143 src/game/ulam/daily/tasks.js):
 *  test/u148-daily-143.txt, one line a date: "yyyymmdd:game|level|need/game|level|need/game|level|need" */
const SAVED143 = fs.readFileSync(new URL('./u148-daily-143.txt', import.meta.url), 'utf8').trim().split('\n').map((l) => [+l.slice(0, 8), l.slice(9)]);
const fmt = (st) => st.map((s) => `${s.game}|${s.level}|${s.need}`).join('/');
const NEW = ['shir', 'regel', 'shayara'];

test('SWITCH3, G9, OFF9: the nine-game formula from the publish day', () => {
  assert.equal(T.SWITCH3, 20261203);
  assert.equal(T.iS, T.dayIndex(T.SWITCH3));
  assert.deepEqual([...T.G9], ['gazit', 'shir', 'chevel', 'kela', 'regel', 'chafira', 'migdal', 'shayara', 'otzar']);
  assert.deepEqual([...T.OFF9], [0, 2, 5]);
  const { arba, maalot, ...icon9 } = T.ICON;   // ── u153 ── + arba '◫', maalot '⌂' (gal-4 §1.4, §11.1.1)
  assert.deepEqual(icon9, { gazit: '▦', chevel: '◔', kela: '➶', chafira: '⛏', migdal: '▥', otzar: '◆', shir: '♫', regel: '➚', shayara: '∿' });
  assert.deepEqual([arba, maalot], ['◫', '⌂']);
  // ── u153 ── the nine-game formula holds from SWITCH3 up to the day before SWITCH4 (then tasks11: test/u153-core.test.mjs)
  for (let i = T.iS; i < T.iS4; i++) { const key = T.addDays(T.EPOCH, i); assert.equal(fmt(T.tasksOf(key)), fmt(T.tasks9(key)), String(key)); }
});

test('(1) every j = 0…400 after SWITCH3: three different games by the formula; in every 30-day window no task and no triple repeats', () => {
  const days = [];
  for (let j = 0; j <= 430; j++) {
    const key = T.addDays(T.SWITCH3, j), st = T.tasks9(key);   // ── u153 ── the nine-game formula itself (the archive of SWITCH3…SWITCH4−1); tasksOf switches at SWITCH4
    assert.equal(T.dayIndex(key) - T.iS, j);
    assert.equal(new Set(st.map((s) => s.game)).size, 3, 'day ' + j);
    st.forEach((s, k) => {
      assert.equal(s.game, T.G9[(j + T.OFF9[k]) % 9]);
      const [lv, need] = T.POOL[s.game][k][Math.floor(j / 9) % 5];
      assert.equal(s.level, lv); assert.equal(s.need, need); assert.equal(s.step, k); assert.equal(s.tier, T.TIERS[k]);
    });
    days.push(st);
  }
  for (let j = 0; j <= 400; j++) {
    const seen = new Set(), trip = new Set();
    for (let d = j; d < j + 30; d++) {
      for (const s of days[d]) { const k = T.taskKey(s); assert.ok(!seen.has(k), `window ${j}: ${k} twice`); seen.add(k); }
      const tk = fmt(days[d]); assert.ok(!trip.has(tk), `window ${j}: a triple twice`); trip.add(tk);
    }
    assert.equal(seen.size, 90);
  }
  for (let j = 0; j < 100; j++) assert.equal(fmt(days[j]), fmt(days[j + 45]));   // the cycle: 45 days
});

test('(2) a date before SWITCH3 returns exactly what build 143 returned (100 saved dates through the six-game formula)', () => {
  assert.equal(SAVED143.length, 100);
  let before = 0;
  for (const [key, want] of SAVED143) {
    assert.equal(fmt(T.tasks6(key)), want, 'tasks6 ' + key);
    if (key < T.SWITCH3) { before++; assert.equal(fmt(T.tasksOf(key)), want, 'tasksOf ' + key); }
  }
  assert.equal(before, T.iS);   // 1.12 and 2.12.2026
  assert.equal(fmt(D.stepsOf(20261201)), SAVED143[0][1]);
});

test('(3) windows that cross SWITCH3: no identical triple; the repeated tasks are counted (printed)', () => {
  const report = [];
  for (let i0 = Math.max(0, T.iS - 29); i0 < T.iS; i0++) {
    const trip = new Set(), seen = new Set(); let rep = 0;
    for (let i = i0; i < i0 + 30; i++) {
      const st = T.tasksOf(T.addDays(T.EPOCH, i)), tk = fmt(st);
      assert.ok(!trip.has(tk), `window from day ${i0}: the same triple twice`); trip.add(tk);
      for (const s of st) { const k = T.taskKey(s); if (seen.has(k)) rep++; seen.add(k); }
    }
    report.push(`window from ${T.addDays(T.EPOCH, i0)}: ${rep} repeated task(s)`);
  }
  console.log('# crossing SWITCH3: ' + report.join('; '));
  assert.ok(report.length >= 1);
});

test('(4) every new game\'s 15 tasks differ (also between tiers); five per cell; REPLACED is what the POOL holds; the wave-2 rows untouched', () => {
  for (const g of T.G9) {
    assert.equal(T.POOL[g].length, 3, g);
    for (let s = 0; s < 3; s++) assert.equal(T.POOL[g][s].length, 5, `${g} ${s}`);
    for (const [, q] of T.POOL[g].flat()) assert.ok(['ok', 'good', 'perfect'].includes(q));
  }
  for (const g of NEW) {
    const all = T.POOL[g].flat();
    assert.equal(new Set(all.map(([l, q]) => `${l}|${q}`)).size, 15, g);
    for (const [l] of all) assert.ok(Number.isInteger(l) && l >= 1 && l <= 24, `${g} ${l}`);
  }
  // the last replacement of each cell (a later check run may replace a replacement) is what the POOL holds
  const lastOf = new Map(); for (const x of T.REPLACED.filter((r) => NEW.includes(r.game))) lastOf.set(`${x.game}|${x.tier}|${x.index}`, x);
  for (const x of lastOf.values()) assert.deepEqual([...T.POOL[x.game][x.tier][x.index]], x.to, JSON.stringify(x));
  for (const [, line] of SAVED143) for (const part of line.split('/')) {
    const [g, l, q] = part.split('|'); const lv = /^\d+$/.test(l) ? +l : l;
    assert.ok(T.POOL[g].flat().some(([a, b]) => a === lv && b === q), part);
  }
});

test('(5) nine different game triples in nine days; every game in every tier', () => {
  const triples = new Set(), cells = new Set();
  for (let j = 0; j < 9; j++) { const st = T.tasks9(T.addDays(T.SWITCH3, j));   // ── u153 ── tasks9 (tasksOf is the eleven-game formula from SWITCH4)
    triples.add(st.map((s) => s.game).join(',')); st.forEach((s) => cells.add(s.game + s.step)); }
  assert.equal(triples.size, 9); assert.equal(cells.size, 27);
});

test('a missing wave-3 game in the registry: its step becomes gazit\'s task of the same tier and index; the share text names the new games', () => {
  const key = T.addDays(T.SWITCH3, 1);   // j = 1: shir, kela, migdal
  // ── u153 ── this date is SWITCH4 now: the nine-game day is checked through tasks9 with the registry's has(); stepsOf on an eleven-game day below
  const full = T.tasks9(key); assert.deepEqual(full.map((s) => s.game), ['shir', 'kela', 'migdal']);
  const reg = {}; for (const g of T.G9) if (g !== 'shir') reg[g] = { run() {}, levels() {} };
  const st = T.tasks9(key, D.hasIn(reg));
  const k11 = T.addDays(T.SWITCH4, 2), reg11 = {}; for (const g of T.G11) if (g !== 'shir') reg11[g] = { run() {}, levels() {} };
  assert.deepEqual(T.tasksOf(k11).map((s) => s.game), ['shir', 'maalot', 'chafira']);
  const st11 = D.stepsOf(k11, reg11);
  assert.equal(st11[0].game, 'gazit'); assert.equal(st11[0].swapped, true); assert.deepEqual([st11[0].level, st11[0].need], [...T.POOL.gazit[0][0]]);
  assert.equal(st11[1].game, 'maalot'); assert.equal(st11[2].game, 'chafira');
  assert.equal(st[0].game, 'gazit'); assert.equal(st[0].swapped, true); assert.deepEqual([st[0].level, st[0].need], [...T.POOL.gazit[0][0]]);
  assert.equal(st[1].game, 'kela'); assert.equal(st[2].game, 'migdal');
  assert.match(D.shareText(key, full, 1, [2, 0, 0]), /1 ♫ שיר הלויים ✓ 2/);
  assert.equal(D.levelLabel('shir', 7), 'שלב 7');
});
