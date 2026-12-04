// build 143 — "אולם המשחקים", wave 2: the hall's changes (docs/specs/mischakei-beinayim-gal-2-he.md §1, §5, §6.1 "האולם")
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as M from '../src/game/ulam/model.js';

const T0 = new Date(2026, 11, 1, 12, 0, 0).getTime();
const H = 3600e3;
let n = 0;
const run = (u, o) => M.settle(u, { game: 'gazit', level: 1, kind: 'levels', runId: 'c' + (++n), now: T0, ...o });
const G0 = () => { const G = {}; M.norm(G); return G; };
const src = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('seven games in GAMES, in the hall\'s card order; their names; OPEN_AT (a new child sees four open)', () => {
  // (build 148 adds shir, regel, shayara between them — test/u148-core.test.mjs; the wave-2 games keep their order)
  // ── u153 ── build 153 adds arba, maalot, sefer (test/u153-core.test.mjs); the wave-2 games keep their order
  const LATER = ['shir', 'regel', 'shayara', 'arba', 'maalot', 'sefer'];
  assert.deepEqual(M.GAMES.filter((g) => !LATER.includes(g)), ['daily', 'otzar', 'kela', 'gazit', 'chevel', 'migdal', 'chafira']);
  assert.equal(M.GAME_HE.kela, 'קלע המחצבה'); assert.equal(M.GAME_HE.migdal, 'מגדל הנדבכים'); assert.equal(M.GAME_HE.daily, 'אתגר היום');
  const { shir, regel, shayara, arba, maalot, sefer, ...w2 } = M.OPEN_AT; void shir; void regel; void shayara; void arba; void maalot; void sefer;
  assert.deepEqual(w2, { otzar: 0, gazit: 0, chevel: 100, chafira: 200, kela: 0, migdal: 300, daily: 0 });
  const u = G0().ulam;
  // ── u153 ── a new child sees the same four wave-2 games open (and sefer, always open: gal-4 §1.1)
  assert.deepEqual(M.GAMES.filter((g) => !LATER.includes(g) && M.isOpen(u, g)), ['daily', 'otzar', 'kela', 'gazit']);
  assert.deepEqual(M.GAMES.filter((g) => M.isOpen(u, g)), ['daily', 'otzar', 'kela', 'gazit', 'sefer']);
  u.bniya.c = 299; assert.equal(M.isOpen(u, 'migdal'), false);
  u.bniya.c = 300; assert.equal(M.isOpen(u, 'migdal'), true);   // by the road's total, not by collecting the prize
  assert.equal(u.road.claimed.length, 0);
  // the hall's ORDER (hall.js) is the same order; the catalog: 7 built + 9 "בקרוב"
  const hall = src('src/game/ulam/hall.js');
  assert.match(hall, /export const ORDER = M\.GAMES\.slice\(\);/);   // (build 148: ORDER is GAMES itself)
  const order = [...M.GAMES];
  const fut = JSON.parse(/export const FUTURE = (\[[^\]]*\])/.exec(hall)[1].replace(/'/g, '"'));
  // build 148: shir, regel, shayara left "בקרוב" for the hall; the rest as in 143
  // ── u153 ── "ספר האוסף" was built as "ספר המקדש" (gal-4 §4.1), so it leaves the "בקרוב" list under its new name
  assert.deepEqual(fut, ['ספר האוסף', 'שיר הלויים', 'Wordle של המקדש', 'מרוץ המעלות', 'עולה הרגל', 'שיירת הגמלים', 'ארבע בנדבך', 'שותפים', 'אתגרי צוות'].filter((x) => !Object.values(M.GAME_HE).includes(x) && !(x === 'ספר האוסף' && M.GAME_HE.sefer)));
  assert.equal(order.length + fut.length, 16);
  assert.match(hall, /\$\{ORDER\.length\} באולם · \$\{FUTURE\.length\} בבניות הבאות/);
});

test('the road at 300: the same 500 points, with the extra label also:migdal; the table otherwise as before', () => {
  const r = M.ROAD.find((x) => x.at === 300);
  assert.equal(r.kind, 'points'); assert.equal(r.n, 500); assert.equal(r.he, '500 נקודות'); assert.equal(r.also, 'migdal');
  assert.equal(`${r.he} · ${r.alsoHe}`, '500 נקודות · נפתח: מגדל הנדבכים');
  assert.equal(M.ROAD.length, 20); assert.equal(M.ROAD.filter((x) => x.also && x.at <= 300).length, 1);   // (build 148 adds also at 400/500/600)
  const u = G0().ulam; u.bniya.c = 300;
  const p = M.claimRoad(u, 300); assert.equal(p.n, 500); assert.equal(M.isOpen(u, 'migdal'), true);
});

test('PICK_GAMES: + kela, migdal, daily — still at most 2 a day; chafira gives none', () => {
  assert.deepEqual([...M.PICK_GAMES].filter((g) => !['shir', 'regel', 'shayara', 'arba', 'maalot'].includes(g)).sort(),   // ── u153 ── + arba, maalot
    ['chevel', 'daily', 'gazit', 'kela', 'migdal', 'otzar']);   // (build 148: + shir, regel, shayara)
  const u = G0().ulam;
  run(u, { game: 'kela', level: 1, grade: 'perfect' }); assert.equal(u.picks, 1);
  run(u, { game: 'chafira', level: 's1', kind: 'site', grade: 'perfect' }); assert.equal(u.picks, 1);
  run(u, { game: 'migdal', level: 1, grade: 'perfect' }); assert.equal(u.picks, 2);
  run(u, { game: 'daily', level: 'd20261201', kind: 'daily', grade: 'perfect' }); assert.equal(u.picks, 2); assert.equal(u.picksDay, 2);
  run(u, { game: 'daily', level: 'd20261202', kind: 'daily', grade: 'perfect', now: T0 + 24 * H }); assert.equal(u.picks, 3);
});

test('the titles at 1,000 and the 12 new prize ids, made as the base\'s catalog expects (ulam-<pin|frame|color|title>-<game>)', async () => {
  assert.equal(M.GAME_TITLE.kela, 'קולע אל השערה'); assert.equal(M.GAME_TITLE.migdal, 'בונה המגדל'); assert.equal(M.GAME_TITLE.daily, 'מתמיד');
  const ids = [];
  for (const g of ['kela', 'migdal', 'daily']) {
    const u = G0().ulam, a = M.addCrowns(u, g, 1000);
    assert.deepEqual(a.prizes.map((p) => p.kind), ['pin', 'frame', 'color', 'title']);
    assert.equal(a.prizes[3].he, M.GAME_TITLE[g]);
    for (const p of a.prizes) ids.push(p.id);
  }
  assert.equal(new Set(ids).size, 12);
  // the base's own builder (src/game/base141/catalog.js) makes its ids from ULAM_GAMES with exactly these four patterns
  const cat = src('src/game/base141/catalog.js');
  for (const k of ['title', 'pin', 'frame', 'color']) assert.ok(cat.includes('id: `ulam-' + k + '-${g}`'), k);
  for (const id of ids) assert.match(id, /^ulam-(pin|frame|color|title)-(kela|migdal|daily)$/);
  // until the base owner adds them, the prizes wait in G.ulam.owed (the existing path): owe() keeps each once
  const { ALL } = await import('../src/game/base141/catalog.js');
  const inCat = new Set(ALL.map((x) => x.id));
  const u = G0().ulam;
  for (const id of ids) if (!inCat.has(id)) { M.owe(u, { id, kind: 'pin', he: 'x', from: 'kela' }); M.owe(u, { id, kind: 'pin', he: 'x', from: 'kela' }); }
  assert.equal(u.owed.length, ids.filter((id) => !inCat.has(id)).length);
  assert.equal(new Set(u.owed.map((o) => o.id)).size, u.owed.length);
});

test('norm: an old (build 142) save opens with daily.tries, scores, seen; nothing else touched; pruning 60 / 60 / 40', () => {
  const G = { ulam: { day: 20261201, paidToday: 2, streak: 1, crowns: { gazit: 40 }, atara: {}, best: { gazit: { 1: 'good' } }, paid: { gazit: { 1: 'good' } }, endless: {}, road: { claimed: [] }, picks: 1, picksDay: 0, owed: [], sites: {}, finds: [], ledger: ['a'], bniya: { c: 0, picks: 0 } } };
  const before = JSON.parse(JSON.stringify(G.ulam));
  const u = M.norm(G);
  assert.deepEqual(u.daily, { tries: {} }); assert.deepEqual(u.scores, {}); assert.deepEqual(u.seen, []);
  for (const k of Object.keys(before)) assert.deepEqual(u[k], before[k], k);
  assert.deepEqual(Object.keys(u).sort(), Object.keys(M.fresh()).sort());
  // broken fields mended
  const B = { ulam: { daily: 'x', scores: [], seen: 'y' } }; const v = M.norm(B);
  assert.deepEqual(v.daily, { tries: {} }); assert.deepEqual(v.scores, {}); assert.deepEqual(v.seen, []);
  const W = { ulam: { daily: { tries: 3 }, seen: ['kela:Q', 5, null] } }; const w = M.norm(W);
  assert.deepEqual(w.daily.tries, {}); assert.deepEqual(w.seen, ['kela:Q']);
  // pruning: best.daily / paid.daily keep the newest 60 dates, daily.tries the newest 40
  const P = G0(); const p = P.ulam; p.best.daily = {}; p.paid.daily = {}; p.best.gazit = { 1: 'ok' };
  for (let i = 0; i < 70; i++) { const k = 'd' + (20270101 + i); p.best.daily[k] = 'ok'; p.paid.daily[k] = 'ok'; p.daily.tries[k] = [1, 0, 0]; }
  M.norm(P);
  assert.equal(Object.keys(p.best.daily).length, 60); assert.equal(Object.keys(p.paid.daily).length, 60); assert.equal(Object.keys(p.daily.tries).length, 40);
  assert.ok(!('d20270101' in p.best.daily)); assert.ok('d20270170' in p.best.daily);
  assert.deepEqual(Object.keys(p.daily.tries).sort()[0], 'd' + (20270101 + 30));
  assert.deepEqual(p.best.gazit, { 1: 'ok' });
});

test('the red dot: + today\'s challenge below "מושלם" (with the daily game in the hall); the old rule unchanged without it', () => {
  const u = G0().ulam; M.rollDay(u, T0);
  u.endless.gazit = { record: 30, dayPaid: 'good' };
  assert.equal(M.redDot(u, T0), false);                        // the 142 rule (no daily option)
  assert.equal(M.redDot(u, T0, { daily: true }), true);        // today's challenge not done
  u.best.daily = { d20261201: 'good' };
  assert.equal(M.redDot(u, T0, { daily: true }), true);
  u.best.daily.d20261201 = 'perfect';
  assert.equal(M.redDot(u, T0, { daily: true }), false);
  // 03:59 the next morning is still the 1st; at 04:00 a new challenge (and a new gazit target) lights it again
  assert.equal(M.redDot(u, new Date(2026, 11, 2, 3, 59).getTime(), { daily: true }), false);
  u.endless.gazit.dayPaid = 'good';
  const four = new Date(2026, 11, 2, 4, 0).getTime();
  assert.equal(M.redDot(u, four, { daily: true }), true);
});

test('the direct links: #ulam #otzar #gazit #chevel #chafira #kela #migdal #daily, with a digit; also after the base\'s scheme', () => {
  const idx = src('src/game/ulam/index.js');
  const m = /const HASH = \/(.+?)\/;/.exec(idx); assert.ok(m);
  const re = new RegExp(m[1]);
  const t = (h) => { const x = re.exec(h); return x ? [x[1], x[2]] : null; };
  assert.deepEqual(t('#kela'), ['kela', '']); assert.deepEqual(t('#kela3'), ['kela', '3']); assert.deepEqual(t('#migdal12'), ['migdal', '12']);
  assert.deepEqual(t('#daily'), ['daily', '']); assert.deepEqual(t('#daily2'), ['daily', '2']);
  assert.deepEqual(t('#stage=1#migdal4'), ['migdal', '4']); assert.deepEqual(t('#gazit3'), ['gazit', '3']); assert.deepEqual(t('#ulam'), ['ulam', '']);
  assert.equal(t('#kelax'), null); assert.equal(t('#daily#x'), null);
  assert.match(idx, /window\.__ULAM_|__U143_NOW/);
  assert.match(idx, /typeof globalThis\.__U143_NOW === 'number'/);
  // REG gets kela, migdal, daily, defensively (a failed or throwing load leaves null)
  assert.match(idx, /REG\.daily = safeMod/); assert.match(idx, /import\('\.\/kela\/index\.js'\)/); assert.match(idx, /import\('\.\/migdal\/index\.js'\)/);
});

test('the daily streak rule in settle: a daily run never breaks the streak; only its perfect lengthens it; other games unchanged', () => {
  const u = G0().ulam;
  run(u, { level: 1, grade: 'perfect' }); run(u, { level: 2, grade: 'perfect' }); assert.equal(u.streak, 2);
  let r = run(u, { game: 'daily', level: 'd20261201', kind: 'daily', grade: 'fail' }); assert.equal(u.streak, 2); assert.equal(r.pts, 0);
  r = run(u, { game: 'daily', level: 'd20261201', kind: 'daily', grade: 'ok' }); assert.equal(u.streak, 2); assert.equal(r.pts, 100); assert.equal(r.mult, 1);
  r = run(u, { game: 'daily', level: 'd20261201', kind: 'daily', grade: 'perfect' }); assert.equal(u.streak, 3); assert.equal(r.base, 300); assert.equal(r.pts, 600);   // ×2 on the 3rd perfect in a row
  r = run(u, { level: 3, grade: 'good' }); assert.equal(u.streak, 0);   // any other game: as before
});

test('scores and seen (§5) are plain fields kept by norm', () => {
  const G = G0(); G.ulam.scores = { kela: { 7: 32500 } }; G.ulam.seen = ['kela:Q', 'migdal:slip'];
  const u = M.norm(G); assert.deepEqual(u.scores, { kela: { 7: 32500 } }); assert.deepEqual(u.seen, ['kela:Q', 'migdal:slip']);
});
