// build 148 — "אולם המשחקים", wave 3: the hall's changes (docs/specs/mischakei-beinayim-gal-3-he.md §1.1–1.3, §5, §6.1 "האולם")
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as M from '../src/game/ulam/model.js';
import * as HALL from '../src/game/ulam/hall.js';

const T0 = new Date(2026, 11, 3, 12, 0, 0).getTime();
let n = 0;
const run = (u, o) => M.settle(u, { game: 'gazit', level: 1, kind: 'levels', runId: 'w3-' + (++n), now: T0, ...o });
const G0 = () => { const G = {}; M.norm(G); return G; };
const src = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('ten games in GAMES, in the card order of §1.1; their names; OPEN_AT 400 / 500 / 600 (the rest unchanged)', () => {
  // ── u153 ── build 153 adds arba, maalot (before chafira) and sefer (last): the ten keep their order (gal-4 §1.1)
  const W4 = ['arba', 'maalot', 'sefer'];
  assert.deepEqual(M.GAMES.filter((g) => !W4.includes(g)), ['daily', 'otzar', 'kela', 'gazit', 'chevel', 'shir', 'migdal', 'regel', 'shayara', 'chafira']);
  assert.deepEqual([...M.GAMES], ['daily', 'otzar', 'kela', 'gazit', 'chevel', 'shir', 'migdal', 'regel', 'shayara', 'arba', 'maalot', 'chafira', 'sefer']);
  assert.equal(M.GAME_HE.shir, 'שיר הלויים'); assert.equal(M.GAME_HE.regel, 'עולה הרגל'); assert.equal(M.GAME_HE.shayara, 'שיירת הגמלים');
  const { arba, maalot, sefer, ...w3 } = M.OPEN_AT;   // ── u153 ──
  assert.deepEqual(w3, { otzar: 0, gazit: 0, chevel: 100, chafira: 200, kela: 0, migdal: 300, daily: 0, shir: 400, regel: 500, shayara: 600 });
  assert.deepEqual([arba, maalot, sefer], [700, 800, 0]);   // ── u153 ──
  const u = G0().ulam;
  assert.deepEqual(M.GAMES.filter((g) => !W4.includes(g) && M.isOpen(u, g)), ['daily', 'otzar', 'kela', 'gazit']);
  assert.deepEqual(M.GAMES.filter((g) => M.isOpen(u, g)), ['daily', 'otzar', 'kela', 'gazit', 'sefer']);   // ── u153 ── sefer always open
  for (const [c, open] of [[399, false], [400, true]]) { u.bniya.c = c; assert.equal(M.isOpen(u, 'shir'), open); }
  for (const [c, open] of [[499, false], [500, true]]) { u.bniya.c = c; assert.equal(M.isOpen(u, 'regel'), open); }
  for (const [c, open] of [[599, false], [600, true]]) { u.bniya.c = c; assert.equal(M.isOpen(u, 'shayara'), open); }
  // a veteran past 600 sees all ten open at once
  assert.equal(M.GAMES.filter((g) => !W4.includes(g) && M.isOpen(u, g)).length, 10);
  assert.equal(M.GAMES.filter((g) => M.isOpen(u, g)).length, 11);   // ── u153 ── + sefer; arba at 700, maalot at 800
  u.bniya.c = 800; assert.equal(M.GAMES.filter((g) => M.isOpen(u, g)).length, 13);   // ── u153 ──
  u.bniya.c = 600;
  // the hall's ORDER is GAMES
  assert.deepEqual(HALL.ORDER, [...M.GAMES]);
});

test('the road at 400 / 500 / 600: the same prize, with an extra label (also / alsoHe); 300 as before; nothing else changed', () => {
  const at = (x) => M.ROAD.find((r) => r.at === x);
  assert.deepEqual([at(400).kind, at(400).n, at(400).he, at(400).also, at(400).alsoHe], ['pick', 1, 'מכוש', 'shir', 'נפתח: שיר הלויים']);
  assert.deepEqual([at(500).kind, at(500).item, at(500).he, at(500).also, at(500).alsoHe], ['item', 'ulam-card-1', 'קלף אוסף', 'regel', 'נפתח: עולה הרגל']);
  assert.deepEqual([at(600).kind, at(600).n, at(600).he, at(600).also, at(600).alsoHe], ['points', 500, '500 נקודות', 'shayara', 'נפתח: שיירת הגמלים']);
  assert.equal(at(300).also, 'migdal');
  assert.equal(M.ROAD.length, 20); assert.deepEqual(M.ROAD.filter((x) => x.also && x.at <= 600).map((x) => x.at), [300, 400, 500, 600]);
  assert.deepEqual(M.ROAD.filter((x) => x.also).map((x) => x.at), [300, 400, 500, 600, 700, 800]);   // ── u153 ── + 700 arba, 800 maalot
  // the prize is not replaced: a child who passed 400 still gets the pick when he claims it
  const u = G0().ulam; u.bniya.c = 400;
  const p = M.claimRoad(u, 400); assert.equal(p.kind, 'pick'); assert.equal(u.picks, 1); assert.equal(M.isOpen(u, 'shir'), true);
});

test('hall.js line 60 (prizeTo): "ולפתיחת <game>" for every kind of prize that also opens a game', () => {
  const at = (x) => M.ROAD.find((r) => r.at === x);
  assert.equal(HALL.prizeTo(at(300)), 'ל־500 נקודות ולפתיחת מגדל הנדבכים');
  assert.equal(HALL.prizeTo(at(400)), 'למכוש ולפתיחת שיר הלויים');
  assert.equal(HALL.prizeTo(at(500)), 'לקלף אוסף ולפתיחת עולה הרגל');
  assert.equal(HALL.prizeTo(at(600)), 'ל־500 נקודות ולפתיחת שיירת הגמלים');
  // without also: as before   // ── u153 ── 700 and 800 now also open a game (gal-4 §1.1): the same rule, 1300 / 1400 are the plain pick and symbol
  assert.equal(HALL.prizeTo(at(700)), 'למכוש ולפתיחת ארבע בנדבך'); assert.equal(HALL.prizeTo(at(800)), 'לסמל ולפתיחת מרוץ המעלות');
  assert.equal(HALL.prizeTo(at(1300)), 'למכוש'); assert.equal(HALL.prizeTo(at(1400)), 'לסמל'); assert.equal(HALL.prizeTo(at(1100)), 'לקלף אוסף');
  assert.equal(HALL.prizeTo(at(900)), 'ל־500 נקודות'); assert.equal(HALL.prizeTo(at(100)), 'לפתיחת חבל המידה');
  // the next game strip: past 300 it names shir, then regel, then shayara
  const u = G0().ulam; const reg = Object.fromEntries(M.GAMES.map((g) => [g, {}]));
  u.bniya.c = 310; assert.deepEqual(HALL.nextGameOf(u, reg), { id: 'shir', at: 400, left: 90 });
  u.bniya.c = 450; assert.equal(HALL.nextGameOf(u, reg).id, 'regel');
  u.bniya.c = 590; assert.equal(HALL.nextGameOf(u, reg).id, 'shayara');
  u.bniya.c = 600; assert.deepEqual(HALL.nextGameOf(u, reg), { id: 'arba', at: 700, left: 100 });   // ── u153 ── then arba, maalot
  u.bniya.c = 750; assert.deepEqual(HALL.nextGameOf(u, reg), { id: 'maalot', at: 800, left: 50 });
  u.bniya.c = 800; assert.equal(HALL.nextGameOf(u, reg), null);
  // a module that did not load is not named
  u.bniya.c = 310; assert.equal(HALL.nextGameOf(u, { ...reg, shir: null }).id, 'regel');
});

test('PICK_GAMES: + shir, regel, shayara — still at most 2 a day', () => {
  assert.deepEqual([...M.PICK_GAMES].filter((g) => !['arba', 'maalot'].includes(g)).sort(), ['chevel', 'daily', 'gazit', 'kela', 'migdal', 'otzar', 'regel', 'shayara', 'shir']);
  assert.deepEqual([...M.PICK_GAMES].sort(), ['arba', 'chevel', 'daily', 'gazit', 'kela', 'maalot', 'migdal', 'otzar', 'regel', 'shayara', 'shir']);   // ── u153 ── + arba, maalot (not sefer)
  const u = G0().ulam;
  run(u, { game: 'shir', level: 1, grade: 'perfect' }); assert.equal(u.picks, 1);
  run(u, { game: 'regel', level: 1, grade: 'perfect' }); assert.equal(u.picks, 2);
  run(u, { game: 'shayara', level: 1, grade: 'perfect' }); assert.equal(u.picks, 2); assert.equal(u.picksDay, 2);
});

test('the titles at 1,000 and the 12 new prize ids, all in the base\'s catalog (ulam-<pin|frame|color|title>-<game>)', async () => {
  assert.equal(M.GAME_TITLE.shir, 'משורר על הדוכן'); assert.equal(M.GAME_TITLE.regel, 'רץ כצבי'); assert.equal(M.GAME_TITLE.shayara, 'ראש השיירה');
  const ids = [];
  for (const g of ['shir', 'regel', 'shayara']) {
    const u = G0().ulam, a = M.addCrowns(u, g, 1000);
    assert.deepEqual(a.prizes.map((p) => p.kind), ['pin', 'frame', 'color', 'title']);
    for (const p of a.prizes) ids.push(p.id);
  }
  assert.equal(new Set(ids).size, 12);
  for (const id of ids) assert.match(id, /^ulam-(pin|frame|color|title)-(shir|regel|shayara)$/);
  const C = await import('../src/game/base141/catalog.js');
  const inCat = new Map(C.ALL.map((x) => [x.id, x]));
  for (const id of ids) assert.ok(inCat.has(id), id + ' in the catalog');
  assert.equal(inCat.get('ulam-title-shir').n, 'משורר על הדוכן'); assert.equal(inCat.get('ulam-title-regel').n, 'רץ כצבי'); assert.equal(inCat.get('ulam-title-shayara').n, 'ראש השיירה');
  assert.equal(C.ULAM.length, 58);   // 22 (142) + 12 (143) + 12 (148)   // ── u153 ── + 12 (153)
  assert.equal(new Set(C.ALL.map((x) => x.id)).size, C.ALL.length);
  // granted at once when the base runs (not owed): owe() is the path only for an id the catalog lacks
  assert.deepEqual(ids.filter((id) => !inCat.has(id)), []);
});

test('ENDLESS_TARGETS and endlessTarget(u, game): gazit unchanged; shir and regel from their calibration', async () => {
  assert.deepEqual([...M.ENDLESS_TARGETS.gazit], [15, 25, 35, 45, 60]);
  assert.deepEqual([...M.ENDLESS_TARGET], [15, 25, 35, 45, 60]);   // the old name = gazit's
  assert.deepEqual([...M.ENDLESS_TARGETS.shir], [160, 260, 350, 450, 580]);
  assert.deepEqual([...M.ENDLESS_TARGETS.regel], [1400, 2250, 3100, 3900, 5050]);
  // the copies agree with the games' own tables (written by their calibration)
  const S = await import('../src/game/ulam/shir/levels.js'), R = await import('../src/game/ulam/regel/levels.js');
  assert.deepEqual([...M.ENDLESS_TARGETS.shir], [...S.ENDLESS_TARGETS]);
  assert.deepEqual([...M.ENDLESS_TARGETS.regel], [...R.ENDLESS_TARGETS]);
  const u = G0().ulam;
  assert.equal(M.endlessTarget(u, 'gazit'), 15); assert.equal(M.endlessTarget(u, 'shir'), 160); assert.equal(M.endlessTarget(u, 'regel'), 1400);
  u.crowns.shir = 450; assert.equal(M.endlessTarget(u, 'shir'), 350);   // gold
  u.crowns.regel = 900; assert.equal(M.endlessTarget(u, 'regel'), 5050);   // master
  u.crowns.gazit = 250; assert.equal(M.endlessTarget(u, 'gazit'), 25);
  assert.equal(M.endlessTarget(u, 'nothing'), 15);   // default: gazit's
  // the endless dayPaid rule holds for the new games (settle is unchanged): ok, good, perfect pay; a fourth run does not
  const v = G0().ulam;
  const a = run(v, { game: 'shir', level: 'endless', kind: 'endless', grade: 'ok', score: 150 });
  const b = run(v, { game: 'shir', level: 'endless', kind: 'endless', grade: 'good', score: 240 });
  const c = run(v, { game: 'shir', level: 'endless', kind: 'endless', grade: 'perfect', score: 320 });
  const d = run(v, { game: 'shir', level: 'endless', kind: 'endless', grade: 'perfect', score: 330 });
  assert.deepEqual([a.pts, b.pts, c.pts, d.pts].map((x) => x > 0), [true, true, true, false]);
  assert.equal(v.endless.shir.dayPaid, 'perfect'); assert.equal(v.endless.shir.record, 330);
});

test('norm: prefs — a save without prefs opens with the defaults; out of range clamped to −50…350, integers; flags true/false', () => {
  const G = G0(); assert.deepEqual(G.ulam.prefs, { shirOffset: 0, shirCal: false, regelButtons: false });
  // an old (build 143) save
  const old = { ulam: { day: 20261202, crowns: { gazit: 30 }, best: { gazit: { 1: 'ok' } }, paid: {}, seen: ['kela:tri'] } };
  M.norm(old); assert.deepEqual(old.ulam.prefs, { shirOffset: 0, shirCal: false, regelButtons: false });
  assert.equal(old.ulam.crowns.gazit, 30); assert.deepEqual(old.ulam.seen, ['kela:tri']);
  for (const [v, want] of [[400, 350], [351, 350], [350, 350], [-50, -50], [-51, -50], [-1000, -50], [123.6, 124], ['77', 77], ['x', 0], [null, 0], [NaN, 0], [Infinity, 0]]) {
    const H = { ulam: { prefs: { shirOffset: v, shirCal: 'yes', regelButtons: 1, junk: 5 } } };
    M.norm(H);
    assert.deepEqual(H.ulam.prefs, { shirOffset: want, shirCal: false, regelButtons: false }, String(v));
  }
  const K = { ulam: { prefs: { shirOffset: 200, shirCal: true, regelButtons: true } } }; M.norm(K);
  assert.deepEqual(K.ulam.prefs, { shirOffset: 200, shirCal: true, regelButtons: true });
  const P = { ulam: { prefs: 'bad' } }; M.norm(P); assert.deepEqual(P.ulam.prefs, { shirOffset: 0, shirCal: false, regelButtons: false });
  // takePrefs (index.js, also on a quit): only the known keys, in range
  const u = G0().ulam;
  assert.equal(M.takePrefs(u, { shirOffset: 999, shirCal: true, evil: 1 }), true);
  assert.deepEqual(u.prefs, { shirOffset: 350, shirCal: true, regelButtons: false });
  assert.equal(M.takePrefs(u, { regelButtons: true }), true); assert.equal(u.prefs.shirOffset, 350); assert.equal(u.prefs.regelButtons, true);
  assert.equal(M.takePrefs(u, { regelButtons: true }), false);
  assert.equal(M.takePrefs(u, null), false);
});

test('the direct links: (ulam|otzar|gazit|chevel|chafira|kela|migdal|daily|shir|regel|shayara)(\\d*), also after #stage=1; #shir-listen', async () => {
  const I = await import('../src/game/ulam/index.js');
  const m = (h) => { const x = I.HASH.exec(h); return x ? [x[1], x[2]] : null; };
  assert.deepEqual(m('#shir'), ['shir', '']); assert.deepEqual(m('#shir7'), ['shir', '7']);
  assert.deepEqual(m('#regel'), ['regel', '']); assert.deepEqual(m('#regel24'), ['regel', '24']);
  assert.deepEqual(m('#shayara'), ['shayara', '']); assert.deepEqual(m('#shayara3'), ['shayara', '3']);
  assert.deepEqual(m('#stage=1#shir2'), ['shir', '2']); assert.deepEqual(m('#stage=1#ulam'), ['ulam', '']);
  for (const g of ['ulam', 'otzar', 'gazit', 'chevel', 'chafira', 'kela', 'migdal', 'daily']) assert.deepEqual(m('#' + g + '3'), [g, '3']);
  assert.equal(m('#shirx'), null); assert.equal(m('#shir-listen'), null); assert.equal(m('#endless'), null);
  assert.ok(I.LISTEN.test('#shir-listen')); assert.ok(I.LISTEN.test('#stage=1#shir-listen')); assert.ok(!I.LISTEN.test('#shir'));
  assert.deepEqual([...I.SCORE_GAMES], ['kela', 'migdal', 'shir', 'regel', 'shayara', 'arba', 'maalot']);   // ── u153 ── + arba, maalot (gal-4 §1.2)
  // the three modules load by dynamic import into REG (a missing module = "בקרוב")
  await I.regReady;
  for (const g of ['shir', 'regel', 'shayara']) { assert.ok(I.REG[g], g); assert.equal(I.REG[g].id, g); assert.equal(I.REG[g].kind, 'levels'); }
  assert.equal(typeof I.REG.shir.listen, 'function');
  const idx = src('src/game/ulam/index.js');
  assert.match(idx, /import\('\.\/shir\/index\.js'\)/); assert.match(idx, /import\('\.\/regel\/index\.js'\)/); assert.match(idx, /import\('\.\/shayara\/index\.js'\)/);
  assert.match(idx, /args\.prefs = /); assert.match(idx, /M\.takePrefs\(u, r\.stats\.prefs\)/);
});

test('the catalog "כל המשחקים": 16 tiles, 10 built in ORDER + 6 "בקרוב": "10 באולם · 6 בבניות הבאות"', () => {
  // ── u153 ── build 153 builds three of the six (ספר האוסף as ספר המקדש, מרוץ המעלות, ארבע בנדבך): 13 + 3, "13 באולם · 3 בבניות הבאות"
  assert.equal(HALL.ORDER.length, 13);
  assert.deepEqual([...HALL.FUTURE], ['Wordle של המקדש', 'שותפים', 'אתגרי צוות']);
  assert.equal(HALL.ORDER.length + HALL.FUTURE.length, 16);
  assert.equal(HALL.catalogLine(), '13 באולם · 3 בבניות הבאות');
  for (const x of ['שיר הלויים', 'עולה הרגל', 'שיירת הגמלים']) assert.ok(!HALL.FUTURE.includes(x));
});

test('the endless rows of shir and regel carry goals and unit (the hall words them; gazit as before); levelsCtx gives rank and target', async () => {
  const u = G0().ulam;
  const { SHIR } = await import('../src/game/ulam/shir/index.js');
  const { REGEL } = await import('../src/game/ulam/regel/index.js');
  const ctx = HALL.levelsCtx(u, 'shir'); assert.equal(ctx.target, 160); assert.equal(ctx.rank, 0);
  const es = SHIR.levels(ctx).find((r) => r.id === 'endless'); assert.equal(es.unit, 'תווים'); assert.equal(es.target, 160); assert.ok(es.goals.ok && es.goals.good && es.goals.perfect);
  u.crowns.regel = 250;
  const er = REGEL.levels(HALL.levelsCtx(u, 'regel')).find((r) => r.id === 'endless'); assert.equal(er.unit, 'מטרים'); assert.equal(er.target, 2250);
  const hall = src('src/game/ulam/hall.js');
  assert.match(hall, /if \(endless && !\(L\.unit && L\.goals && L\.goals\.ok\)\)/);
  // the red dot: unchanged (gazit's endless and the challenge only)
  assert.doesNotMatch(src('src/game/ulam/model.js').split('export function redDot')[1].split('\n}')[0], /shir|regel|shayara/);
});

test('base.js: one new function, muted(); it never throws and is false with no game', async () => {
  const B = await import('../src/game/ulam/base.js');
  assert.equal(typeof B.muted, 'function'); assert.equal(B.muted(), false);
  B.bindHost({ game: () => ({ settings: () => ({ mute: true }) }) }); assert.equal(B.muted(), true);
  B.bindHost({ game: () => ({ settings: () => { throw new Error('x'); } }) }); assert.equal(B.muted(), false);
  B.bindHost({ game: () => ({ sfx: { muted: true } }) }); assert.equal(B.muted(), true);
  B.bindHost({ game: () => null });
});
