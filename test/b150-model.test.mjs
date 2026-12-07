// build 150 — the management layer's model (src/game/nihul150/model.js): flags, the bill of quantities, the store, the weekly goal,
// Rosh Chodesh and the half shekel. Run: node --test test/b150-model.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createH139 } from '../src/game/h139/site.js';
import { createNihul, weekKey, WEEK_TIERS } from '../src/game/nihul150/model.js';
import { hebrewDate } from '../src/calendar.js';
import { freshBase } from '../src/game/base141/model.js';
import { BOOK } from '../src/game/world/grid.js';

function setup(t0 = Date.parse('2026-12-03T10:00:00Z'), restOn = false) {
  const G = { h139: undefined, b141: freshBase() };
  const M = createH139(); G.h139 = M.st;
  let t = t0, rest = restOn;
  const N = createNihul({ G: () => G, site: () => M, now: () => t, rest: () => rest, heb: hebrewDate });
  return { G, M, N, at: (x) => { t = x; }, rest: (v) => { rest = v; } };
}

test('flags: every flag has an address in the book, a state of the five (or the seal), and a fix when stuck', () => {
  const { M, N } = setup();
  const F = N.flags(M, null);
  assert.equal(F.length, BOOK.nihul.flags.length);
  for (const f of F) {
    assert.ok(['free', 'lack', 'crew', 'ready', 'me', 'seal'].includes(f.state), f.id + ' ' + f.state);
    assert.ok(Number.isFinite(f.x) && Number.isFinite(f.z));
    if (f.state === 'lack') assert.ok(f.fix && f.fix.k, f.id + ' stuck with no way out');
  }
  // fresh site: the south-west wall waits for a stone → lack, and its fix is the quarry's split (no block yet)
  const w = F.find((f) => f.id === 'sw:wall');
  assert.equal(w.state, 'lack'); assert.equal(w.fix.k, 'bkia');
  // the south is closed: its wall flag says why, plainly
  const s = F.find((f) => f.id === 's:wall'); assert.equal(s.state, 'free'); assert.ok(s.conds.some((c) => !c.ok && /נפתחת/.test(c.txt)));
});

test('flags: a block at the quarry → the wall still lacks, its fix becomes the transport; a stone on the heap → ready; the act → me; done → seal', () => {
  const { M, N } = setup();
  M.st.blocks = 1;
  assert.equal(N.flags(M).find((f) => f.id === 'sw:wall').fix.k, 'bkia', 'the rock first');
  M.st.regions.sw.rock = 1; M.st.opened = 1;
  assert.equal(N.flags(M).find((f) => f.id === 'sw:wall').fix.k, 'hovala');
  M.st.regions.sw.pile = 1;
  const w = N.flags(M).find((f) => f.id === 'sw:wall'); assert.equal(w.state, 'ready'); assert.equal(w.fix.k, 'choma'); assert.equal(w.fix.prefer, 'sw');
  assert.equal(N.flags(M, { k: 'choma', region: 'sw', station: 'sw:wall' }).find((f) => f.id === 'sw:wall').state, 'me');
  M.st.regions.sw.courses = 8;
  assert.equal(N.flags(M).find((f) => f.id === 'sw:wall').state, 'seal');
});

test('prefer: a flag touched on a region makes that region first for its kind, once', () => {
  const { M } = setup();
  M.st.opened = 1; M.st.regions.sw.rock = 1; M.st.regions.sw.pile = 1; M.st.regions.s.pile = 1;
  assert.equal(M.stationOf('choma').region, 'sw');
  M.st.prefer = { k: 'choma', r: 's' };
  assert.equal(M.stationOf('choma').region, 's');
  M.pick('choma1'); assert.equal(M.st.prefer, null); assert.equal(M.st.where.region, 's');
});

test('the bill of quantities: need = built + allocated + on the way + lacking', () => {
  const { M, N } = setup();
  M.st.blocks = 2; M.st.regions.sw.pile = 1; M.st.regions.sw.courses = 3;
  const r = N.kamut(M, { k: 'hovala', region: 'sw', station: 'road:n' }).find((x) => x.id === 'sw:wall');
  assert.equal(r.need, 8); assert.equal(r.built, 3); assert.equal(r.alloc, 1); assert.equal(r.way, 1); assert.equal(r.free, 2); assert.equal(r.lack, 3);
  assert.equal(N.label('sw', M), 'הסלע עוד לא נבקע');
  M.st.regions.sw.rock = 1; assert.equal(N.label('sw', M), 'חסרים 5 נדבכים');
});

test('the store: reserve / consume / release by op id, atomic; the same op twice changes nothing', () => {
  const { N } = setup();
  N.store.add('in1', 'erez', 3); N.store.add('in1', 'erez', 3);
  assert.equal(N.store.free('erez'), 3);
  assert.ok(N.store.reserve('a', 'erez', 2).ok); assert.equal(N.store.free('erez'), 1);
  assert.equal(N.store.reserve('b', 'erez', 2).ok, false);   // (no double booking)
  assert.ok(N.store.release('a', 'erez').ok); assert.equal(N.store.free('erez'), 3);
  assert.ok(N.store.reserve('c', 'erez', 2).ok); assert.equal(N.store.consume('c', 'erez').k, 2); assert.equal(N.store.consume('c', 'erez').again, true);
  assert.equal(N.store.free('erez'), 1);
});

test('the weekly goal: the first look is heritage, then only new building counts; tiers paid once; nothing on Shabbat', () => {
  const { M, N, G, rest } = setup();
  M.st.regions.sw.courses = 4; N.observe(M);
  assert.equal(N.week().n, 0, 'heritage not counted');
  M.st.quarried = 3; M.st.delivered = 2; M.st.regions.sw.courses = 5; N.observe(M);
  assert.equal(N.week().n, 6); assert.equal(N.contrib().supply, 2); assert.equal(N.contrib().hands, 4);
  assert.ok(N.week().tiers[0].reached);
  const d0 = G.b141.grants; const r = N.claimWeek(0); assert.equal(r.d, WEEK_TIERS[0].d); assert.equal(G.b141.grants, d0 + WEEK_TIERS[0].d);
  assert.equal(N.claimWeek(0).again, true); assert.equal(G.b141.grants, d0 + WEEK_TIERS[0].d);
  assert.equal(N.claimWeek(1).notYet, true);
  rest(true); M.st.quarried = 13; N.observe(M); assert.equal(N.week().n, 6, 'Shabbat: nothing gathers');
});

test('a new week starts from zero; the key is the Sunday', () => {
  assert.equal(weekKey(Date.parse('2026-12-03T10:00:00')), '2026-11-29');
  assert.equal(weekKey(Date.parse('2026-12-06T10:00:00')), '2026-12-06');
  const { M, N, at } = setup(Date.parse('2026-12-03T10:00:00'));
  N.observe(M); M.st.quarried = 7; N.observe(M); assert.equal(N.week().n, 7);
  at(Date.parse('2026-12-07T10:00:00')); assert.equal(N.week().n, 0);
});

test('Rosh Chodesh: the box waits all month, opens on the day, pays once', () => {
  const { N, G, at } = setup(Date.parse('2026-12-03T10:00:00'));   // (23 Kislev 5787)
  const x = N.rcBox(); assert.equal(x.isRC, false); assert.ok(x.days > 0 && x.days <= 8, 'days ' + x.days); assert.equal(x.month, 'טבת');
  assert.equal(N.openRC().notYet, true);
  at(Date.parse('2026-12-10T10:00:00'));   // (30 Kislev = the first day of Rosh Chodesh Tevet)
  const g = G.b141.grants; assert.equal(N.openRC().d, 15); assert.equal(G.b141.grants, g + 15);
  at(Date.parse('2026-12-11T10:00:00')); assert.equal(N.openRC().again, true); assert.equal(G.b141.grants, g + 15);
});

test('the half shekel: only in the real Adar (Adar II in a leap year), once a year', () => {
  const { N, at } = setup(Date.parse('2027-02-10T10:00:00'));   // (Adar I 5787)
  assert.equal(N.adar().on, false);
  at(Date.parse('2027-03-12T10:00:00')); assert.equal(N.adar().on, true);
  assert.ok(N.placeShekel().ok); assert.equal(N.placeShekel().again, true); assert.equal(N.adar().placed, true);
});
