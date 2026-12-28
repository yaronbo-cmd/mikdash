// build 153 — "אולם המשחקים", wave 4: the hall's changes (docs/specs/mischakei-beinayim-gal-4-he.md §1, §5, §11.1)
// (the games themselves: test/u153-arba / u153-maalot / u153-sefer.test.mjs)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as M from '../src/game/ulam/model.js';
import * as HALL from '../src/game/ulam/hall.js';
import * as T from '../src/game/ulam/daily/tasks.js';
import * as D from '../src/game/ulam/daily/index.js';
import * as SF from '../src/game/ulam/sefer/index.js';
import { ARBA } from '../src/game/ulam/arba/index.js';
import { MAALOT } from '../src/game/ulam/maalot/index.js';

const T0 = new Date(2026, 11, 4, 12, 0, 0).getTime();
let n = 0;
const run = (u, o) => M.settle(u, { game: 'gazit', level: 1, kind: 'levels', runId: 'w4-' + (++n), now: T0, ...o });
const G0 = () => { const G = {}; M.norm(G); return G; };
const src = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const fmt = (st) => st.map((s) => `${s.game}|${s.level}|${s.need}`).join('/');
const W4 = ['arba', 'maalot', 'sefer'];

test('§1.1 thirteen games in GAMES = ORDER, in the spec\'s card order; their names', () => {
  const he = 'אתגר היום · לוח האוצר · קלע המחצבה · נדבכי גזית · חבל המידה · שיר הלויים · מגדל הנדבכים · עולה הרגל · שיירת הגמלים · ארבע בנדבך · מרוץ המעלות · החפירה · ספר המקדש';
  assert.equal(M.GAMES.map((g) => M.GAME_HE[g]).join(' · '), he);
  assert.deepEqual([...M.GAMES], ['daily', 'otzar', 'kela', 'gazit', 'chevel', 'shir', 'migdal', 'regel', 'shayara', 'arba', 'maalot', 'chafira', 'sefer']);
  assert.deepEqual(HALL.ORDER, [...M.GAMES]);
  assert.equal(new Set(M.GAMES).size, 13);
  assert.deepEqual(Object.keys(M.GAME_HE).sort(), [...M.GAMES, ...M.HAYEI].sort());   // ── ichud ── (+ 164's "חיי המקדש" tab)
});

test('§1.1 OPEN_AT: arba 700, maalot 800, sefer 0 (always open); the rest unchanged', () => {
  assert.deepEqual({ ...M.OPEN_AT }, { otzar: 0, gazit: 0, chevel: 100, chafira: 200, kela: 0, migdal: 300, daily: 0, shir: 400, regel: 500, shayara: 600, arba: 700, maalot: 800, sefer: 0 });
  const u = G0().ulam;
  assert.equal(M.isOpen(u, 'sefer'), true);
  assert.deepEqual(M.GAMES.filter((g) => M.isOpen(u, g)), ['daily', 'otzar', 'kela', 'gazit', 'sefer']);
  for (const [c, open] of [[699, false], [700, true]]) { u.bniya.c = c; assert.equal(M.isOpen(u, 'arba'), open, String(c)); assert.equal(M.isOpen(u, 'maalot'), false); }
  for (const [c, open] of [[799, false], [800, true]]) { u.bniya.c = c; assert.equal(M.isOpen(u, 'maalot'), open, String(c)); }
  assert.equal(M.GAMES.filter((g) => M.isOpen(u, g)).length, 13);
  assert.equal(u.road.claimed.length, 0, 'opened by the road\'s total, not by claiming');
});

test('§1.1 the road at 700 / 800: the same prize with an extra label; claiming still gives the prize', () => {
  const at = (x) => M.ROAD.find((r) => r.at === x);
  assert.equal(`${at(700).he} · ${at(700).alsoHe}`, 'מכוש · נפתח: ארבע בנדבך');
  assert.equal(`${at(800).he} · ${at(800).alsoHe}`, 'סמל · נפתח: מרוץ המעלות');
  assert.deepEqual([at(700).kind, at(700).n, at(700).also], ['pick', 1, 'arba']);
  assert.deepEqual([at(800).kind, at(800).item, at(800).also], ['item', 'ulam-symbol-1', 'maalot']);
  assert.equal(M.ROAD.length, 20);
  assert.deepEqual(M.ROAD.filter((x) => x.also).map((x) => [x.at, x.also]), [[300, 'migdal'], [400, 'shir'], [500, 'regel'], [600, 'shayara'], [700, 'arba'], [800, 'maalot']]);
  assert.equal(HALL.prizeTo(at(700)), 'למכוש ולפתיחת ארבע בנדבך');
  assert.equal(HALL.prizeTo(at(800)), 'לסמל ולפתיחת מרוץ המעלות');
  const u = G0().ulam; u.bniya.c = 800;
  const p = M.claimRoad(u, 700); assert.equal(p.kind, 'pick'); assert.equal(u.picks, 1);
  const q = M.claimRoad(u, 800); assert.equal(q.item, 'ulam-symbol-1');
});

test('§1.1 the catalog: 13 built + 3 "בקרוב" = 16, "13 באולם · 3 בבניות הבאות"; the strip names arba, then maalot', () => {
  assert.deepEqual([...HALL.FUTURE], ['מילה מן המקדש', 'שותפים', 'אתגרי צוות']);
  assert.equal(HALL.ORDER.length + HALL.FUTURE.length, 16);
  assert.equal(HALL.catalogLine(), '13 באולם · 3 בבניות הבאות');
  for (const g of W4) assert.ok(!HALL.FUTURE.includes(M.GAME_HE[g]));
  const u = G0().ulam, reg = Object.fromEntries(M.GAMES.map((g) => [g, {}]));
  u.bniya.c = 600; assert.deepEqual(HALL.nextGameOf(u, reg), { id: 'arba', at: 700, left: 100 });
  u.bniya.c = 701; assert.deepEqual(HALL.nextGameOf(u, reg), { id: 'maalot', at: 800, left: 99 });
  u.bniya.c = 800; assert.equal(HALL.nextGameOf(u, reg), null);
  u.bniya.c = 650; assert.equal(HALL.nextGameOf(u, { ...reg, arba: null }).id, 'maalot', 'a module that did not load is not named');
  u.bniya.c = 0; assert.notEqual(HALL.nextGameOf(u, reg).id, 'sefer', 'sefer (0) is never "next"');
  const hall = src('src/game/ulam/hall.js');
  assert.match(hall, /arba: '◫', maalot: '⌂', sefer: '❡'/);   // GICON (§11.1.1)
  assert.match(hall, /הספר: <b>\$\{bk\.pct\}%<\/b>/);   // the book's card (§11.1.3)
  assert.match(hall, /if \(bk && bk\.pending > 0\) c\.appendChild\(el\('span', 'u-dot'\)\)/);
});

test('§1.3 PICK_GAMES + arba, maalot (not sefer): still at most 2 a day', () => {
  assert.ok(M.PICK_GAMES.includes('arba') && M.PICK_GAMES.includes('maalot')); assert.ok(!M.PICK_GAMES.includes('sefer'));
  const u = G0().ulam;
  run(u, { game: 'sefer', level: 1, grade: 'perfect' }); assert.equal(u.picks, 0);
  run(u, { game: 'arba', level: 2, grade: 'perfect' }); assert.equal(u.picks, 1);
  run(u, { game: 'maalot', level: 1, grade: 'perfect' }); assert.equal(u.picks, 2);
  run(u, { game: 'arba', level: 4, grade: 'perfect' }); assert.equal(u.picks, 2); assert.equal(u.picksDay, 2);
});

test('§1.3 the titles at 1,000 and the 12 new prize ids, all in the base\'s catalog', async () => {
  assert.equal(M.GAME_TITLE.arba, 'בונה הנדבכים'); assert.equal(M.GAME_TITLE.maalot, 'עולה במעלות'); assert.equal(M.GAME_TITLE.sefer, 'סופר המקדש');
  const ids = [];
  for (const g of W4) {
    const u = G0().ulam, a = M.addCrowns(u, g, 1000);
    assert.deepEqual(a.prizes.map((p) => p.kind), ['pin', 'frame', 'color', 'title']);
    assert.equal(a.prizes[3].he, M.GAME_TITLE[g]);
    for (const p of a.prizes) ids.push(p.id);
  }
  assert.equal(new Set(ids).size, 12);
  for (const id of ids) assert.match(id, /^ulam-(pin|frame|color|title)-(arba|maalot|sefer)$/);
  const C = await import('../src/game/base141/catalog.js');
  const inCat = new Map(C.ALL.map((x) => [x.id, x]));
  for (const id of ids) assert.ok(inCat.has(id), id + ' in the catalog');
  for (const g of W4) assert.equal(inCat.get('ulam-title-' + g).n, M.GAME_TITLE[g]);
  assert.equal(C.ULAM.length, 58);   // 22 + 12 + 12 + 12
  assert.equal(new Set(C.ALL.map((x) => x.id)).size, C.ALL.length);
});

test('§1.1 / §1.2 the direct links #arba #maalot #sefer (+ a digit, also after #stage=1); REG, SCORE_GAMES', async () => {
  const I = await import('../src/game/ulam/index.js');
  const m = (h) => { const x = I.HASH.exec(h); return x ? [x[1], x[2]] : null; };
  for (const g of W4) {
    assert.deepEqual(m('#' + g), [g, '']);
    assert.deepEqual(m('#stage=1#' + g), [g, '']);
  }
  assert.deepEqual(m('#arba12'), ['arba', '12']); assert.deepEqual(m('#maalot7'), ['maalot', '7']); assert.deepEqual(m('#sefer3'), ['sefer', '3']);
  assert.deepEqual(m('#stage=1#arba12'), ['arba', '12']); assert.deepEqual(m('#stage=1#maalot7'), ['maalot', '7']); assert.deepEqual(m('#stage=1#sefer3'), ['sefer', '3']);
  assert.equal(m('#arbax'), null); assert.equal(m('#maalot-1'), null); assert.equal(m('#seferx'), null);
  for (const g of ['ulam', 'otzar', 'gazit', 'chevel', 'chafira', 'kela', 'migdal', 'daily', 'shir', 'regel', 'shayara']) assert.deepEqual(m('#' + g + '2'), [g, '2']);
  assert.deepEqual([...I.SCORE_GAMES], ['kela', 'migdal', 'shir', 'regel', 'shayara', 'arba', 'maalot']);
  await I.regReady;
  for (const g of W4) { assert.ok(I.REG[g], g); assert.equal(I.REG[g].id, g); assert.equal(I.REG[g].kind, 'levels'); }
  const idx = src('src/game/ulam/index.js');
  for (const [g, N] of [['arba', 'ARBA'], ['maalot', 'MAALOT'], ['sefer', 'SEFER']]) assert.match(idx, new RegExp(`loadW2\\('${g}', '${N}', \\(\\) => import\\('\\./${g}/index\\.js'\\)`));
});

/* ── the daily challenge with eleven games (§1.4) ── */
test('§1.4 SWITCH4 = 4.12.2026 (§11.1.2), G11 and OFF; sefer is never in the challenge', () => {
  assert.equal(T.SWITCH4, 20261204); assert.equal(T.iS4, T.dayIndex(T.SWITCH4)); assert.equal(T.iS4, T.iS + 1);
  assert.deepEqual([...T.G11], ['gazit', 'arba', 'shir', 'chevel', 'maalot', 'kela', 'regel', 'chafira', 'migdal', 'shayara', 'otzar']);
  assert.deepEqual([...T.OFF9], [0, 2, 5]);
  assert.ok(!T.G11.includes('sefer')); assert.equal(T.POOL.sefer, undefined); assert.equal(T.ICON.sefer, undefined);
  assert.equal(T.ICON.arba, '◫'); assert.equal(T.ICON.maalot, '⌂');
  assert.deepEqual([...T.G11].sort(), M.GAMES.filter((g) => g !== 'daily' && g !== 'sefer').sort());
  for (let j = 0; j <= 400; j++) for (const s of T.tasksOf(T.addDays(T.SWITCH4, j))) assert.notEqual(s.game, 'sefer');
});

test('§1.4 before SWITCH4 tasksOf = the archive formula (tasks6 / tasks9), from SWITCH4 on = tasks11', () => {
  for (let i = 0; i < T.iS4; i++) {
    const key = T.addDays(T.EPOCH, i);
    assert.equal(fmt(T.tasksOf(key)), fmt(i < T.iS ? T.tasks6(key) : T.tasks9(key)), String(key));
  }
  assert.equal(fmt(T.tasksOf(20261203)), fmt(T.tasks9(20261203)));
  for (let j = 0; j <= 430; j++) { const key = T.addDays(T.SWITCH4, j); assert.equal(fmt(T.tasksOf(key)), fmt(+key < T.SWITCH5 ? T.tasks11(key) : T.tasks11(key).map((s) => T.daySong(key, s))), String(key)); }
  // from SWITCH5 on a weekday's song is given only on its own weekday (תמיד ז, ד)
  for (let j = 0; j <= 430; j++) { const key = T.addDays(T.SWITCH5, j); for (const s of T.tasksOf(key)) if (s.game === 'shir' && T.DAY_SONG.includes(s.level)) assert.equal(s.level, T.DAY_SONG[T.weekday(key)], String(key)); }
  assert.notEqual(fmt(T.tasksOf(20261204)), fmt(T.tasks9(20261204)));
});

test('§1.4 every j = 0…400 from SWITCH4: three different games by the formula; no task and no triple repeats in any 30 days; cycle 55', () => {
  const days = [];
  for (let j = 0; j <= 430; j++) {
    const key = T.addDays(T.SWITCH4, j), st = T.tasks11(key);
    assert.equal(T.dayIndex(key) - T.iS4, j);
    assert.equal(new Set(st.map((s) => s.game)).size, 3, 'day ' + j);
    st.forEach((s, k) => {
      assert.equal(s.game, T.G11[(j + [0, 2, 5][k]) % 11]);
      const [lv, need] = T.POOL[s.game][k][Math.floor(j / 11) % 5];
      assert.equal(s.level, lv); assert.equal(s.need, need); assert.equal(s.step, k); assert.equal(s.tier, T.TIERS[k]); assert.equal(s.swapped, false);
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
  for (let j = 0; j < 100; j++) assert.equal(fmt(days[j]), fmt(days[j + 55]));
  // eleven different game triples in eleven days; every game in every tier
  const triples = new Set(), cells = new Set();
  for (let j = 0; j < 11; j++) { triples.add(days[j].map((s) => s.game).join(',')); days[j].forEach((s) => cells.add(s.game + s.step)); }
  assert.equal(triples.size, 11); assert.equal(cells.size, 33);
});

test('§1.4 windows that cross SWITCH4: no identical triple; the repeated tasks are counted (printed)', () => {
  const report = [];
  for (let i0 = Math.max(0, T.iS4 - 29); i0 < T.iS4; i0++) {
    const trip = new Set(), seen = new Set(); let rep = 0;
    for (let i = i0; i < i0 + 30; i++) {
      const st = T.tasksOf(T.addDays(T.EPOCH, i)), tk = fmt(st);
      assert.ok(!trip.has(tk), `window from day ${i0}: the same triple twice`); trip.add(tk);
      for (const s of st) { const k = T.taskKey(s); if (seen.has(k)) rep++; seen.add(k); }
    }
    report.push(`window from ${T.addDays(T.EPOCH, i0)}: ${rep} repeated task(s)`);
  }
  console.log('# crossing SWITCH4: ' + report.join('; '));
  assert.ok(report.length >= 1);
});

test('§1.4 arba and maalot: 15 different tasks each, five per cell; every level id is a row of the game\'s levels(); REPLACED = POOL', () => {
  const rows = { arba: ARBA.levels({}), maalot: MAALOT.levels({}) };
  for (const g of ['arba', 'maalot']) {
    assert.equal(T.POOL[g].length, 3);
    for (let s = 0; s < 3; s++) assert.equal(T.POOL[g][s].length, 5, `${g} ${s}`);
    const all = T.POOL[g].flat();
    assert.equal(new Set(all.map(([l, q]) => `${l}|${q}`)).size, 15, g);
    for (const [l, q] of all) {
      assert.ok(['ok', 'good', 'perfect'].includes(q));
      assert.ok(Number.isInteger(l), `${g} ${l}`);
      const row = rows[g].find((r) => r.id === l);
      assert.ok(row, `${g} level ${l} is a row of levels()`);
      assert.ok(row.goals && row.goals[q], `${g} ${l} has a "${q}" goal`);
    }
  }
  for (const [l] of T.POOL.arba.flat()) assert.ok(l >= 1 && l <= 60);
  for (const [l] of T.POOL.maalot.flat()) assert.ok(l >= 1 && l <= 30);
  for (const x of T.REPLACED.filter((r) => r.game === 'arba' || r.game === 'maalot')) {
    if (T.REPLACED.some((y) => y !== x && y.game === x.game && y.tier === x.tier && y.index === x.index && T.REPLACED.indexOf(y) > T.REPLACED.indexOf(x))) continue;   // a later replacement of the same cell wins
    assert.deepEqual([...T.POOL[x.game][x.tier][x.index]], x.to, JSON.stringify(x));
  }
  // the older games' rows are untouched by build 153 (the archive before SWITCH4 reads them)
  assert.deepEqual(T.POOL.gazit[0].map((x) => [...x]), [[3, 'ok'], [6, 'ok'], [11, 'ok'], [4, 'ok'], [9, 'ok']]);
});

test('§1.4 the challenge names the new games: share text, step title, level label', () => {
  let j = 0; while (T.tasksOf(T.addDays(T.SWITCH4, j))[0].game !== 'arba') j++;
  const key = T.addDays(T.SWITCH4, j), st = T.tasksOf(key);
  assert.equal(D.GAME_HE.arba, 'ארבע בנדבך'); assert.equal(D.GAME_HE.maalot, 'מרוץ המעלות');
  assert.match(D.shareText(key, st, 1, [2, 0, 0]), /^1 ◫ ארבע בנדבך ✓ 2$/m);
  let k = 0; while (T.tasksOf(T.addDays(T.SWITCH4, k))[1].game !== 'maalot') k++;
  const k2 = T.addDays(T.SWITCH4, k);
  assert.match(D.shareText(k2, T.tasksOf(k2), 2, [1, 1, 0]), /^2 ⌂ מרוץ המעלות ✓ 1$/m);
  assert.equal(D.levelLabel('arba', 14), 'תחנה 14'); assert.equal(D.levelLabel('maalot', 7), 'שלב 7');
  // a missing wave-4 module: its step becomes gazit's task of the same tier and index
  const reg = {}; for (const g of T.G11) if (g !== 'arba') reg[g] = { run() {}, levels() {}, card() {} };
  const sw = D.stepsOf(key, reg);
  assert.equal(sw[0].game, 'gazit'); assert.equal(sw[0].swapped, true); assert.deepEqual([sw[0].level, sw[0].need], [...T.POOL.gazit[0][Math.floor(j / 11) % 5]]);
});

/* ── the book's hooks in the hall (§4.3, §4.4, §11.1.3–4) ──
 * index.js's claim() and play() need a DOM (document, the hall's screens), so they are not run here: the robot (tools/p153-integ.cjs)
 * plays them in the browser. Here: the pure parts they call (sefer's sweep / addWild / pendingCount / bookInfo over a real G.ulam after
 * a real settle), and the source lines that wire them. */
test('the book over the hall\'s save: a result that reaches a card\'s way → sweep gives it "waiting" once; pending counts it', () => {
  const u = G0().ulam;
  assert.equal(SF.pendingCount(u), 0); assert.equal(SF.bookInfo(u).pct, 0);
  assert.deepEqual(SF.sweep(u, []), []);
  run(u, { game: 'gazit', level: 10, grade: 'good' });   // best:gazit:10:good → azara-altar (cards.js)
  const got = SF.sweep(u, []);
  assert.ok(got.includes('azara-altar'), got.join(','));
  assert.equal(u.sefer.got['azara-altar'], 'wait');
  assert.equal(SF.pendingCount(u), got.length);
  assert.deepEqual(SF.sweep(u, []), [], 'a card is given once');
  // the save survives the model's norm (G.ulam.sefer is the book's, the hall's norm leaves it)
  const G = { ulam: u }; M.norm(G); assert.equal(G.ulam.sefer.got['azara-altar'], 'wait');
});

test('the road\'s "קלף אוסף" (500, 1100, 1700) → a wild card in the book; the symbol does not', () => {
  const idx = src('src/game/ulam/index.js');
  const line = idx.split('\n').find((l) => /SF\.addWild\(u, 1\)/.test(l));
  assert.ok(line, 'claim() adds a wild card');
  const re = /\/\^ulam-card-\\d\+\$\//;
  assert.match(line, re);
  const cardRe = /^ulam-card-\d+$/;
  const u = G0().ulam; u.bniya.c = 2000;
  let wild = 0;
  for (const r of M.ROAD) {
    const p = M.claimRoad(u, r.at);
    if (p.kind === 'item' && cardRe.test(p.item)) { SF.addWild(u, 1); wild++; }
  }
  assert.equal(wild, 3); assert.deepEqual(M.ROAD.filter((r) => cardRe.test(r.item || '')).map((r) => r.at), [500, 1100, 1700]);
  assert.equal(u.sefer.wild, 3); assert.equal(SF.pendingCount(u), 3);
  assert.equal(SF.grantWild(u, 'azara-altar').ok, true); assert.equal(SF.pendingCount(u), 3, 'the chosen card waits to be placed');
});

test('index.js wires the book: a sweep after every result (not the book\'s own), on opening the hall; the red dot; sefer\'s run args', () => {
  const idx = src('src/game/ulam/index.js');
  assert.match(idx, /const newCards = id === 'sefer' \? \[\] : seferSweep\(u\);/);
  assert.match(idx, /'קלף חדש בספר המקדש'/);
  assert.match(idx, /regReady\.then\(\(\) => \{ if \(root && seferSweep\(u\)\.length\)/);
  assert.match(idx, /seferPending\(ulam\(\)\) > 0/);
  assert.match(idx, /if \(id === 'sefer'\) \{ args\.ulam = u0; args\.bniya = bniyaReport\(G\(\)\); args\.save = \(\) => B\.persist\(\);/);
  assert.match(idx, /if \(id === 'sefer' && r\.level != null && String\(r\.level\) !== 'book'\) slv = String\(r\.level\);/);
  // §5: G.ulam.arba is kept (also from the free puzzles and the duel, which return no result)
  assert.match(idx, /if \(id === 'arba' && r\.state && typeof r\.state === 'object'/);
  assert.match(idx, /if \(id === 'arba' && u0\.arba && typeof u0\.arba === 'object' && !Array\.isArray\(u0\.arba\)\) args\.state = u0\.arba;/);
  // a sefer challenge settles as a result of the page (its level), with no pick
  const u = G0().ulam, rc = run(u, { game: 'sefer', level: '2', grade: 'perfect' });
  assert.ok(rc.pts > 0); assert.equal(u.best.sefer['2'], 'perfect'); assert.equal(u.picks, 0);
});
