// ── u153 ── "ספר המקדש" (spec docs/specs/mischakei-beinayim-gal-4-he.md §4, §5, §6.1, §10.3): the cards and their sources, the two
// ways of every card and that each achievement id exists in the hall (model.js GAMES + each game's levels) or the building
// (content.js STAGES), no card gates anything, the wild card, norm, the grade, the deterministic decoys, the contract.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as M from '../src/game/ulam/model.js';
import { STAGES } from '../src/game/content.js';
import { CARDS, CARD, PAGES, LIVE_PAGES, cardsOf, parseAch, achText, CHALLENGE_ORDER, RANK_IDS } from '../src/game/ulam/sefer/cards.js';
import * as PG from '../src/game/ulam/sefer/pages.js';
import * as SM from '../src/game/ulam/sefer/model.js';
import SEFER_DEFAULT, { SEFER, grantFromAchievement, grantWild, pendingCount, addWild, sweep } from '../src/game/ulam/sefer/index.js';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/game/ulam/sefer');
const SRC = fs.readdirSync(DIR).filter((f) => f.endsWith('.js')).map((f) => [f, fs.readFileSync(path.join(DIR, f), 'utf8')]);

/** every game's level ids, read from the game modules themselves */
async function levelIds() {
  const out = {};
  const mods = { otzar: '../src/game/ulam/otzar.js' };
  for (const g of M.GAMES) if (g !== 'daily' && g !== 'otzar') mods[g] = `../src/game/ulam/${g}/index.js`;
  for (const [g, p] of Object.entries(mods)) {
    const m = await import(p), mod = Object.values(m).find((x) => x && typeof x === 'object' && x.id === g);
    out[g] = new Set(mod.levels({}).map((l) => String(l.id)));
  }
  return out;
}

test('35 cards on 4 live pages (9 · 9 · 8 · 9), 8 more pages are silhouettes "בבנייה הבאה"', () => {
  assert.equal(CARDS.length, 35);
  assert.deepEqual(LIVE_PAGES, [1, 2, 3, 4]);
  assert.deepEqual(LIVE_PAGES.map((n) => cardsOf(n).length), [9, 9, 8, 9]);
  assert.equal(PAGES.length, 12);
  assert.equal(PAGES.filter((p) => !p.live).length, 8);
  assert.equal(new Set(CARDS.map((c) => c.id)).size, 35);
  assert.equal(PAGES.find((p) => p.n === 3).he, 'בגדי הכהן הגדול');
});

test('every card has a fact and a second fact, each with a source, a short label and its provenance', () => {
  for (const c of CARDS) {
    for (const f of [c.fact, c.fact2]) { assert.ok(f && f.he && f.he.length > 3, c.id + ' fact'); assert.ok(f.src && /[א-ת]/.test(f.src), c.id + ' src'); }
    assert.notEqual(c.fact.he, c.fact2.he, c.id + ' two different facts');
    assert.ok(c.from && c.from.length > 5, c.id + ' from');
    assert.ok(c.label.split(/\s+/).length <= 3, c.id + ' label ≤ 3 words');
    assert.ok(c.pic, c.id + ' pic');
    if (c.map) for (const k of ['hint', 'near', 'dir']) assert.ok(c.map[k].he && c.map[k].src, `${c.id} map.${k}`);
    if (c.display) assert.ok(c.display.find.he && c.display.find.src, c.id + ' find');
    if (c.official) { const n = c.official.duty.split(/\s+/).length; assert.ok(n >= 1 && n <= 3, c.id + ' duty 2–3 words'); }
  }
});

test('the content is the approved one: page 4 = the 9 of §10.3.4; page 3 marks the 4 garments of every kohen; page 2 = מדות', () => {
  assert.deepEqual(cardsOf(4).map((c) => `${c.name}/${c.official.duty}`), ['יוחנן בן פנחס/על החותמות', 'אחיה/על הנסכים', 'מתתיה בן שמואל/על הפיסות', 'פתחיה/על הקינים', 'בן אחיה/על חולי מעיים', 'נחוניא/חופר שיחין', 'גביני/כרוז', 'בן גבר/על נעילת שערים', 'הוגרס בן לוי/על השיר']);
  assert.deepEqual(cardsOf(3).filter((c) => c.common).map((c) => c.name).sort(), ['אבנט', 'כתונת', 'מכנסיים', 'מצנפת'].sort());
  assert.equal(new Set(cardsOf(4).map((c) => c.official.duty)).size, 9, 'no two duties alike');
  for (const c of cardsOf(2)) assert.match(c.fact.src, /מדות/);
  for (const c of cardsOf(4)) assert.match(c.fact.src, /שקלים ה, א/);
  // a place the source does not fix exactly is marked המחשה (illus), as in map.json
  for (const id of ['azara-kiyor', 'azara-mitbachayim', 'gate-kiponos', 'gate-chulda', 'gate-dlak', 'gate-bechorot', 'gate-nitzotz']) assert.equal(CARD[id].illus, true, id);
  for (const c of CARDS.filter((x) => x.map)) { const s = PG.spotOf(c.page, c.map.spot); assert.ok(s, c.id + ' spot on the sketch'); assert.equal(!!s.illus, !!c.illus, c.id + ' illus as the sketch'); }
});

test('no divine name anywhere in the book (sources, quotes, comments)', () => {
  const bad = [/יהוה/, /יקוק/, /אלוהים/, /אלהים/, /אלקים/, /אדני/, /(^|[\s״"(])ל?ה׳/m, /קודש לה/];
  for (const [f, s] of SRC) for (const re of bad) assert.ok(!re.test(s), `${f}: ${re}`);
  const texts = (c) => [c.fact, c.fact2, ...(c.map ? [c.map.hint, c.map.near, c.map.dir] : []), ...(c.display ? [c.display.find] : [])].flatMap((f) => [f.he, f.src]).concat([c.name, c.label]);
  for (const c of CARDS) for (const t of texts(c)) { for (const re of bad) assert.ok(!re.test(t), c.id); assert.ok(!/(^|[\s״"(])ל?ה'(?=[\s״".,)]|$)/.test(t), c.id); }
});

test('every card has two ways: the building first, a hall game second; every id parses and exists', async () => {
  const L = await levelIds();
  const stages = new Set(['s00', ...STAGES.map((s) => s.id)]);
  const all = new Set();
  for (const c of CARDS) {
    assert.equal(c.ways.length, 2, c.id);
    const [a, b] = c.ways.map(parseAch);
    assert.ok(a && b, c.id + ' parses');
    assert.equal(a.kind, 'stage', c.id + ' way 0 = the building');
    assert.ok(stages.has(a.stage), `${c.id}: stage ${a.stage}`);
    assert.ok(b.kind === 'best' || b.kind === 'rank', c.id + ' way 1 = a hall game');
    assert.ok(M.GAMES.includes(b.game) && b.game !== 'daily' && b.game !== 'sefer', `${c.id}: game ${b.game}`);
    assert.ok(b.game in M.OPEN_AT, `${c.id}: ${b.game} opens by crowns`);
    if (b.kind === 'best') { assert.ok(L[b.game].has(b.level), `${c.id}: level ${b.level} of ${b.game}`); assert.ok(b.level !== 'endless' && b.level !== 'practice'); assert.ok(M.GRADES.includes(b.grade) && b.grade !== 'fail'); }
    else assert.ok(M.RANKS.some((r) => r.id === b.rank), c.id + ' rank');
    for (const w of c.ways) { assert.ok(achText(w).length > 4, w); all.add(w); }
  }
  assert.ok(all.size >= 40, 'the ways are varied');
  assert.equal(parseAch('best:otzar:otzar:gold:3:good').level, 'otzar:gold:3');
  for (const x of ['', 'best:gazit:3', 'best:gazit:3:fail', 'rank:gazit:wood', 'stage:', 'foo:bar', null, 'best::3:ok']) assert.equal(parseAch(x), null, String(x));
  assert.deepEqual(RANK_IDS, M.RANKS.map((r) => r.id));
});

test('no card gates anything (no cycle): ways are only crown-opened games or building stages; no card field unlocks; the book reads nothing else', () => {
  for (const c of CARDS) {
    for (const k of Object.keys(c)) assert.ok(!/unlock|open|gate|reward|prize/i.test(k), `${c.id}.${k}`);
    for (const w of c.ways) { const a = parseAch(w); assert.ok(a.kind === 'stage' || a.game !== 'sefer'); }
  }
  // the sefer model touches only its own object: a grant on a whole G.ulam changes nothing but u.sefer
  const u = M.fresh(); u.best.gazit = { 10: 'good' }; const before = JSON.stringify({ ...u, sefer: undefined });
  grantFromAchievement(u, 'best:gazit:10:good'); sweep(u, [{ id: 'yesod', finished: true }]);
  assert.equal(JSON.stringify({ ...u, sefer: undefined }), before);
  assert.ok(!('sefer' in M.OPEN_AT) || M.OPEN_AT.sefer === 0, 'the book itself is always open (or not yet in the table)');
  // levels: a page's challenge is locked only by its own cards
  const s = SM.freshSefer(); for (const c of cardsOf(2)) s.got[c.id] = 'placed';
  const lv = SEFER.levels({ sefer: s });
  assert.deepEqual(lv.map((l) => `${l.id}:${l.locked}`), ['book:false', '1:true', '2:false', '3:true', '4:true']);
});

test('grantFromAchievement · pendingCount · sweep: no duplicates, waiting cards, the red dot', () => {
  const u = M.fresh();
  assert.equal(pendingCount(u), 0);
  assert.deepEqual(grantFromAchievement(u, 'stage:gates').sort(), ['gate-bechorot', 'gate-dlak', 'gate-water', 'memune-ben-gever'].sort());
  assert.deepEqual(grantFromAchievement(u, 'stage:gates'), [], 'no duplicates');
  assert.deepEqual(grantFromAchievement(u, 'best:shir:12:good'), [], 'gate-water already got by the other way');
  assert.deepEqual(grantFromAchievement(u, 'nonsense'), []);
  assert.equal(u.sefer.got['gate-water'], 'wait'); assert.equal(u.sefer.from['gate-water'], 'stage:gates');
  assert.equal(pendingCount(u), 4);
  assert.equal(SM.place(u, 'gate-water'), true); assert.equal(SM.place(u, 'gate-water'), false);
  assert.equal(pendingCount(u), 3);
  addWild(u); assert.equal(pendingCount(u), 4, 'a wild card not chosen yet counts');
  // sweep: from the hall's best / crowns and the building's report
  const v = M.fresh(); v.best.gazit = { 10: 'perfect', 24: 'good' }; v.crowns.shir = 420; v.atara.kela = 1;
  const got = sweep(v, [{ id: 'kodesh', finished: false }, { id: 'har', finished: true }]);
  assert.ok(got.includes('azara-altar'), 'best:gazit:10:good by a perfect');
  assert.ok(!got.includes('beged-tzitz'), 'best:gazit:24:perfect not by a good');
  assert.ok(got.includes('beged-choshen') && got.includes('memune-hugras'), 'rank silver / gold of shir at 420');
  assert.ok(got.includes('gate-nikanor'), 'an atara counts for every rank');
  assert.ok(got.includes('gate-kiponos') && got.includes('memune-nechunya'), 'stage har finished');
  assert.ok(!got.includes('beged-meil'));
  assert.equal(SM.isAchieved('stage:har', v, new Set(['har'])), true);
  assert.equal(SM.isAchieved('stage:har', v, ['har']), true);
});

test('the wild card picks only a missing card, and spends one', () => {
  const u = M.fresh();
  assert.deepEqual(grantWild(u, 'beged-tzitz'), { ok: false, card: null }, 'no wild yet');
  addWild(u, 2);
  grantFromAchievement(u, 'stage:kodesh');   // tzitz, choshen, ephod, meil
  assert.equal(grantWild(u, 'beged-tzitz').ok, false, 'already got');
  assert.equal(grantWild(u, 'no-such-card').ok, false);
  assert.equal(u.sefer.wild, 2);
  assert.deepEqual(grantWild(u, 'memune-gvini'), { ok: true, card: 'memune-gvini' });
  assert.equal(u.sefer.got['memune-gvini'], 'wait'); assert.equal(u.sefer.from['memune-gvini'], 'wild'); assert.equal(u.sefer.wild, 1);
  assert.ok(!SM.missing(u).includes('memune-gvini'));
  grantWild(u, 'azara-altar'); assert.equal(u.sefer.wild, 0); assert.equal(grantWild(u, 'azara-kevesh').ok, false, 'no wild left');
});

test('norm drops unknown card ids, pages and values (§5)', () => {
  const s = { got: { 'azara-altar': 'placed', 'old-card': 'placed', 'gate-tadi': 'maybe', 'gate-east': 'wait' }, wild: -3, gold: { 1: true, 13: true, x: true, 2: 'yes' }, seen: { 4: true, 0: true }, runs: { 1: 3, 99: 2, 2: -1 }, from: { 'azara-altar': 'stage:yesod', 'gate-east': 'bad id', 'old-card': 'wild' }, junk: 1 };
  SM.normSefer(s);
  assert.deepEqual(s.got, { 'azara-altar': 'placed', 'gate-east': 'wait' });
  assert.equal(s.wild, 0);
  assert.deepEqual(s.gold, { 1: true }); assert.deepEqual(s.seen, { 4: true }); assert.deepEqual(s.runs, { 1: 3 });
  assert.deepEqual(s.from, { 'azara-altar': 'stage:yesod' });
  assert.ok(!('junk' in s));
  assert.deepEqual(SM.normSefer(null), SM.freshSefer());
  const u = { best: {}, sefer: 'garbage' }; SM.seferOf(u); assert.deepEqual(u.sefer, SM.freshSefer());
});

test('the challenge grade: 0 mistakes perfect, up to 2 good, else ok; finishChallenge moves the run counter and gilds a perfect', () => {
  assert.equal(PG.gradeOf(0), 'perfect'); assert.equal(PG.gradeOf(1), 'good'); assert.equal(PG.gradeOf(2), 'good'); assert.equal(PG.gradeOf(3), 'ok'); assert.equal(PG.gradeOf(40), 'ok');
  const s = SM.freshSefer();
  SM.finishChallenge(s, 1, 'good'); assert.deepEqual(s.runs, { 1: 1 }); assert.deepEqual(s.gold, {});
  SM.finishChallenge(s, 1, 'perfect'); assert.deepEqual(s.runs, { 1: 2 }); assert.deepEqual(s.gold, { 1: true });
  SM.finishChallenge(s, 1, 'ok'); assert.deepEqual(s.gold, { 1: true }, 'gold stays');
});

test('decoys: deterministic, rotate with the run counter, never the same group or too close; the challenge order is fixed per page', () => {
  for (const c of CARDS.filter((x) => x.map)) {
    const P = PG.decoyPairs(c.page, c.id);
    assert.ok(P.length >= 2, c.id + ' has decoy pairs');
    for (const k of [0, 1, 2, 7]) assert.deepEqual(PG.decoysFor(c.page, c.id, k), PG.decoysFor(c.page, c.id, k));
    assert.notDeepEqual(PG.decoysFor(c.page, c.id, 0), PG.decoysFor(c.page, c.id, 1), c.id + ' rotates');
    for (const [a, b] of P) {
      for (const d of [a, b]) {
        assert.notEqual(CARD[d].map.group, c.map.group);
        assert.ok(PG.dist(c.page, PG.centre(PG.spotOf(c.page, CARD[d].map.spot)), PG.centre(PG.spotOf(c.page, c.map.spot))) >= PG.MIN_D);
        assert.ok(!(c.map.avoid || []).includes(d));
      }
    }
  }
  for (const n of LIVE_PAGES) {
    assert.deepEqual([...CHALLENGE_ORDER[n]].sort(), cardsOf(n).map((c) => c.id).sort(), 'every card once');
    assert.notDeepEqual(CHALLENGE_ORDER[n], cardsOf(n).map((c) => c.id), 'not the page order');
    const p0 = PG.challengePlan(n, 0), p1 = PG.challengePlan(n, 1);
    assert.deepEqual(PG.challengePlan(n, 0), p0, 'the same run → the same plan');
    assert.notDeepEqual(p0, p1, 'the next run → other forms / decoys');
    assert.deepEqual(p0.flatMap((q) => q.targets), [...CHALLENGE_ORDER[n]], 'the fixed order');
    for (const q of p0.filter((x) => x.type === 'map')) { assert.equal(q.circles.length, 3); assert.equal(q.circles.filter((c) => c.ok).length, q.targets.length); }
  }
  // the forms cycle: placement by the count placed, challenge = the next one
  assert.deepEqual([0, 1, 2, 3, 4].map((k) => PG.placeForm(1, k)), ['hint', 'shape', 'dir', 'two', 'hint']);
  assert.equal(PG.challengeForm(1, 0, 0), 'shape');
  assert.deepEqual([0, 1, 2].map((k) => PG.placeForm(4, k)), ['match', 'who', 'match']);
  // two forms that cannot share a question fall back to the hint
  assert.equal(PG.mapQuestion(1, ['azara-kiyor', 'azara-bein'], 'two', 0).form, 'hint');
  // "מי הייתי?": the right name and two others of the page, rotating
  const w0 = PG.officialQuestion(4, 'memune-gvini', 'who', 0), w1 = PG.officialQuestion(4, 'memune-gvini', 'who', 1);
  assert.ok(w0.options.includes('memune-gvini') && new Set(w0.options).size === 3); assert.notDeepEqual(w0.options, w1.options);
});

test('"גלה את הפרט": every detail is visible in ≥ 2 of the 8 angles and its hit box is ≥ 44 × 44 CSS px', () => {
  for (const c of cardsOf(3)) {
    const sp = c.display.spot;
    assert.ok(sp.angles.length >= 2 && sp.angles.every((a) => a >= 0 && a < 8), c.id);
    for (const v of [sp.x, sp.y, sp.r]) assert.ok(v > 0 && v < 1, c.id);
    const a = sp.angles[0], W = 160, H = 220;   // a small turntable
    assert.ok(PG.spotHit(c.id, a, sp.x + 21 / W, sp.y + 21 / H, W, H), c.id + ' 21 px off still hits (44 × 44)');
    assert.ok(!PG.spotHit(c.id, a, sp.x, sp.y > 0.5 ? sp.y - 0.35 : sp.y + 0.35, W, H), c.id + ' far off misses');
    const hidden = [0, 1, 2, 3, 4, 5, 6, 7].find((x) => !sp.angles.includes(x));
    assert.ok(!PG.spotHit(c.id, hidden, sp.x, sp.y, W, H), c.id + ' not from a side where it is hidden');
    assert.ok(!sp.angles.includes(PG.startAngle(c.id, 0)), c.id + ' the turntable starts where it is hidden');
  }
});

test('no Math.random in the book (determinism, spec §0.3)', () => {
  for (const [f, s] of SRC) assert.ok(!/Math\.random/.test(s), f);
});

test('the contract: shape, run never throws, quit = no result, root left empty', async () => {
  assert.equal(SEFER_DEFAULT, SEFER);
  assert.equal(SEFER.id, 'sefer'); assert.equal(SEFER.title, 'ספר המקדש'); assert.equal(SEFER.kind, 'levels');
  for (const f of ['card', 'levels', 'run']) assert.equal(typeof SEFER[f], 'function');
  const lv = SEFER.levels({});
  assert.deepEqual(lv.map((l) => l.id), ['book', 1, 2, 3, 4]);
  for (const l of lv) { assert.ok(l.title && l.goals && typeof l.locked === 'boolean'); }
  assert.equal(typeof SEFER.card({}).destroy, 'function');
  // no root / no document / nonsense: a quit, never a throw
  for (const ctx of [undefined, {}, { root: null, level: 2 }, { level: 'book', sefer: 'x' }]) {
    const r = await SEFER.run(ctx);
    assert.equal(r.quit, true); assert.equal(r.grade, null); assert.equal(r.done, true); assert.equal(r.score, 0);
    assert.ok(r.state && typeof r.state.got === 'object');
  }
  // a document that throws while the book builds: still a quit, and root is emptied
  const saved = globalThis.document;
  globalThis.document = { createElement() { throw new Error('boom'); }, head: { appendChild() {} } };
  try {
    let emptied = 0; const root = { replaceChildren() { emptied++; }, appendChild() {} };
    const r = await SEFER.run({ root, level: 'book', runId: 'x1' });
    assert.equal(r.quit, true); assert.equal(r.grade, null); assert.equal(r.runId, 'x1'); assert.ok(emptied >= 1);
  } finally { if (saved === undefined) delete globalThis.document; else globalThis.document = saved; }
  // the state comes from ctx.sefer / ctx.ulam (made there), and is the same object that comes back
  const u = M.fresh(); const r2 = await SEFER.run({ ulam: u });
  assert.equal(r2.state, u.sefer);
});
