// ── u142 ── test/u142-chafira.test.mjs — "החפירה", the pure model (spec §6.1–6.3, §2.3, §7).
import test from 'node:test';
import assert from 'node:assert/strict';
import { SITES, CAL, siteOf } from '../src/game/ulam/chafira/sites.js';
import { FINDS, FIND_IDS } from '../src/game/ulam/chafira/finds.js';
import * as M from '../src/game/ulam/chafira/model.js';

const idx = (s, r, c) => r * s.cols + c;
const rc = (s, i) => [(i / s.cols) | 0, i % s.cols];

test('the eight sites are the spec table (§6.3)', () => {
  const want = {
    1: [6, 5, ['tekia', 'shekel'], 0], 2: [6, 5, ['soreg', 'chotam'], 0], 3: [7, 6, ['katros', 'sefel', 'shekel'], 0], 4: [7, 6, ['tekia', 'paamon', 'chotam'], 0],
    5: [8, 6, ['soreg', 'katros', 'sefel', 'arichim'], 0], 6: [8, 6, ['tekia', 'paamon', 'shekel', 'arichim'], 0],
    7: [9, 7, ['soreg', 'katros', 'sefel', 'chotam', 'shekel'], 3], 8: [9, 7, ['tekia', 'soreg', 'katros', 'paamon', 'arichim'], 4],
  };
  assert.equal(SITES.length, 8);
  for (const s of SITES) {
    const [c, r, f, rocks] = want[s.n];
    assert.deepEqual([s.cols, s.rows, s.finds, s.rocks.length], [c, r, f, rocks], 'site ' + s.n);
    // finds per §6.2: 2, 2, 3, 3, 4, 4, 5, 5; the tiles are two shapes
    assert.equal(s.finds.length, [2, 2, 3, 3, 4, 4, 5, 5][s.n - 1]);
    assert.equal(s.shapes.length, s.finds.length + (s.finds.includes('arichim') ? 1 : 0));
  }
});

test('the finds: shapes and citations from the spec only, marks on the bell and the tiles', () => {
  assert.deepEqual(FIND_IDS.slice().sort(), Object.keys(FINDS).sort());
  assert.equal(FIND_IDS.length, 8);
  const cells = { tekia: 8, soreg: 6, shekel: 1, katros: 4, sefel: 3, chotam: 1, paamon: 2, arichim: 2 };
  for (const id of FIND_IDS) assert.equal(M.cellsOfFind(id), cells[id], id);
  assert.equal(FINDS.paamon.mark, 'השערה');
  assert.match(FINDS.arichim.note, /הצעת החוקרים/);
  assert.match(FINDS.tekia.line, /1968/); assert.match(FINDS.soreg.line, /1871/); assert.match(FINDS.chotam.line, /2011/);
  const all = JSON.stringify(FINDS);
  assert.ok(!/יהוה|יהו"ה|אלוהים/.test(all), 'no explicit name');
});

test('orientations: rects lying/standing, the L in four rotations, no mirror', () => {
  assert.equal(M.orients('tekia').length, 2);
  assert.deepEqual(M.orients('tekia').map((o) => [o.w, o.h]), [[4, 2], [2, 4]]);
  assert.equal(M.orients('katros').length, 1);
  assert.equal(M.orients('shekel').length, 1);
  const L = M.orients('sefel');
  assert.equal(L.length, 4);
  const keys = new Set(L.map((o) => JSON.stringify(o.cells)));
  assert.equal(keys.size, 4);
  // every L is a 2×2 minus one cell, and every missing corner appears once (the 4 rotations are the 4 orientations: mirrors add nothing)
  const miss = L.map((o) => [[0, 0], [0, 1], [1, 0], [1, 1]].find(([r, c]) => !o.cells.some((x) => x[0] === r && x[1] === c)).join());
  assert.equal(new Set(miss).size, 4);
});

test('every site, EVERY legal opening cell: a valid board within 500 seeds, nothing overlaps or touches, solver finishes', () => {
  let boards = 0;
  for (const s of SITES) {
    const rocks = M.rockSet(s);
    for (const f of M.legalFirsts(s)) {
      const g = M.generate(s, s.seed, f);
      assert.ok(g, `site ${s.n} cell ${f}: no board within 500 seeds`);
      assert.ok(g.k < 500);
      const block = new Set([f, ...M.neigh(s, f)]);
      const owner = new Map();
      g.layout.forEach((sh, k) => {
        assert.equal(sh.cells.length, M.cellsOfFind(sh.find));
        for (const i of sh.cells) {
          assert.ok(!rocks.has(i), 'on a rock'); assert.ok(!block.has(i), 'in the opening 3×3'); assert.ok(!owner.has(i), 'overlap');
          owner.set(i, k);
        }
      });
      for (const [i, k] of owner) for (const j of M.neigh(s, i)) if (owner.has(j)) assert.equal(owner.get(j), k, `site ${s.n} cell ${f}: shapes touch`);
      assert.ok(M.solve(s, g.layout, f).ok, 'solver');
      boards++;
    }
  }
  assert.equal(boards, 30 + 30 + 42 + 42 + 48 + 48 + 60 + 59);
});

test('B / Q / P stored = the calibration (median solver strikes +12 / +6 / +2)', () => {
  for (const s of SITES) {
    const xs = M.legalFirsts(s).map((f) => M.generate(s, s.seed, f).strikes).sort((a, b) => a - b);
    const m = xs.length % 2 ? xs[(xs.length - 1) / 2] : Math.round((xs[xs.length / 2 - 1] + xs[xs.length / 2]) / 2);
    assert.deepEqual([s.median, s.B, s.Q, s.P], [m, m + 12, m + 6, m + 2], 'site ' + s.n);
    assert.deepEqual(CAL[s.n], [s.median, s.B, s.Q, s.P]);
  }
});

test('numbers count the 8 neighbours that cover a find; rocks are not finds', () => {
  const s = siteOf(7), f = idx(s, 3, 4);
  const { layout } = M.generate(s, s.seed, f);
  const nums = M.numbers(s, layout), find = new Set(layout.flatMap((x) => x.cells));
  for (let i = 0; i < M.sizeOf(s); i++) {
    if (M.rockSet(s).has(i)) { assert.equal(nums[i], -2); continue; }
    if (find.has(i)) { assert.equal(nums[i], -1); continue; }
    assert.equal(nums[i], M.neigh(s, i).filter((j) => find.has(j)).length);
  }
});

test('first strike: the board is decided then, the cell and its 8 neighbours empty, and the cascade is free', () => {
  for (const s of SITES) {
    const st = M.newState(s);
    const G = M.createGame(s, st);
    assert.equal(G.layout, null);
    const f = M.legalFirsts(s)[7];
    const r = G.strike(f);
    assert.equal(st.status, 'active');
    assert.deepEqual(st.first, rc(s, f));
    assert.equal(r.counted, true);
    assert.equal(st.totalStrikes, 1); assert.equal(st.entryStrikes, 1);   // one strike, however much opened
    assert.ok(r.opened.length >= 4, 'an area opened');
    for (const j of [f, ...M.neigh(s, f)]) assert.ok(G.nums[j] >= 0 || G.nums[j] === -2);
    // the cascade opened every neighbour of every opened 0
    for (const i of st.open) if (G.nums[i] === 0) for (const j of M.neigh(s, i)) if (G.nums[j] >= 0) assert.ok(G.isOpen(j));
    // the same (seed, first) gives the same board
    const again = M.createGame(s, JSON.parse(JSON.stringify(st)));
    assert.deepEqual(again.layout, G.layout);
  }
});

test('a strike on an open cell, a rock or a flag is not counted; flags are free', () => {
  const s = siteOf(7), st = M.newState(s), G = M.createGame(s, st);
  const f = idx(s, 3, 4); G.strike(f);
  const n = st.totalStrikes;
  assert.equal(G.strike(f).counted, false);
  assert.equal(G.strike(st.open[0]).counted, false);
  assert.equal(G.strike(idx(s, 1, 6)).counted, false);   // a rock
  const closed = [...Array(M.sizeOf(s)).keys()].find((i) => !G.isOpen(i) && !G.isRock(i));
  assert.equal(G.flag(closed), true);
  assert.equal(st.totalStrikes, n);
  assert.deepEqual(st.flags, [closed]);
  assert.equal(G.strike(closed).counted, false);
  assert.equal(G.flag(closed), false);
  assert.equal(G.flag(f), false);                        // never on an open cell
  assert.equal(st.totalStrikes, n); assert.equal(st.entryStrikes, n);
});

/* plays a site: strikes find cells in shape order, wasting `waste` strikes on closed empty cells first */
function play(s, st, B, plan = {}) {
  const G = M.createGame(s, st, { B });
  const events = [];
  if (st.status === 'new') events.push(G.strike(plan.first != null ? plan.first : M.legalFirsts(s)[0]));
  let waste = plan.waste || 0;
  for (let guard = 0; guard < 500 && !G.done() && !G.out(); guard++) {
    if (waste > 0) {
      const e = [...Array(M.sizeOf(s)).keys()].find((i) => !G.isOpen(i) && !G.isRock(i) && G.nums[i] >= 0);
      if (e != null) { waste--; events.push(G.strike(e)); continue; }
      waste = 0;
    }
    const i = G.layout.flatMap((x) => x.cells).find((k) => !G.isOpen(k));
    events.push(G.strike(i));
  }
  return { G, events };
}

test('strikes across entries: B per entry, the board kept, the grade by the total', () => {
  const s = siteOf(7);
  let st = M.beginEntry(undefined, s);
  assert.equal(st.entry, 1);
  const { G, events } = play(s, st, s.B, { waste: 999 });
  // the first entry: wasted all B strikes on empty cells — out, not done
  assert.equal(G.out(), true); assert.equal(st.status, 'active'); assert.equal(st.entry, 0);
  assert.equal(st.entryStrikes, s.B); assert.equal(st.totalStrikes, s.B);
  assert.equal(events.at(-1).out, true);
  assert.equal(G.strike(st.open.length ? 0 : 1).counted, false);
  const open1 = st.open.slice();
  // JSON round trip (the hall saves it), and the next entry (a pick) continues from the same place with B fresh strikes
  st = JSON.parse(JSON.stringify(st));
  assert.equal(M.needsPick(st), true);
  st = M.beginEntry(st, s);
  assert.equal(st.entryStrikes, 0); assert.equal(st.totalStrikes, s.B);
  const p2 = play(s, st, s.B);
  for (const i of open1) assert.ok(p2.G.isOpen(i));
  assert.equal(st.status, 'done'); assert.equal(p2.G.grade(), 'ok');
  assert.equal(st.totalStrikes, s.B + st.entryStrikes);
  assert.equal(st.runs, 1);
  // a replay of a done site needs a pick and starts a new site with seed + runs
  assert.equal(M.needsPick(st), true);
  const st2 = M.beginEntry(st, s);
  assert.equal(st2.status, 'new'); assert.equal(st2.seed, s.seed + 1); assert.equal(st2.totalStrikes, 0); assert.equal(st2.runs, 1);
});

test('a quit mid-entry keeps the remaining strikes (no new pick)', () => {
  const s = siteOf(3);
  let st = M.beginEntry(undefined, s);
  const G = M.createGame(s, st); G.strike(M.legalFirsts(s)[10]);
  const cell = G.layout[0].cells[0]; G.strike(cell);
  st = JSON.parse(JSON.stringify(st));
  assert.equal(M.needsPick(st), false);
  const st2 = M.beginEntry(st, s);
  assert.equal(st2.entryStrikes, 2);
  assert.equal(M.createGame(s, st2).left(), s.B - 2);
  assert.equal(M.needsPick(undefined), true);
  assert.equal(M.needsPick(M.newState(s)), true);
});

test('grade thresholds: ≤ P perfect, ≤ Q good, more ok', () => {
  for (const s of SITES) {
    assert.equal(M.gradeOf(s, s.P), 'perfect'); assert.equal(M.gradeOf(s, s.P + 1), 'good');
    assert.equal(M.gradeOf(s, s.Q), 'good'); assert.equal(M.gradeOf(s, s.Q + 1), 'ok');
    assert.equal(M.gradeOf(s, 999), 'ok');
  }
  // a clean dig (only find cells after the opening) on site 2 is perfect
  const s = siteOf(2), st = M.beginEntry(undefined, s);
  const { G } = play(s, st, s.B);
  assert.equal(st.status, 'done');
  assert.ok(st.totalStrikes <= 1 + 7);
  assert.equal(G.grade(), 'perfect');
});

test('the state round-trips through JSON at every step', () => {
  const s = siteOf(8);
  let st = M.beginEntry(undefined, s);
  const f = M.legalFirsts(s)[20];
  for (let step = 0; step < 60 && st.status !== 'done'; step++) {
    const G = M.createGame(s, st);
    if (st.status === 'new') G.strike(f);
    else { const i = G.layout.flatMap((x) => x.cells).find((k) => !G.isOpen(k)); G.strike(i); }
    const copy = JSON.parse(JSON.stringify(st));
    assert.deepEqual(copy, st);
    const G2 = M.createGame(s, copy);
    for (let i = 0; i < M.sizeOf(s); i++) assert.equal(G2.isOpen(i), G.isOpen(i));
    st = copy;
  }
  assert.equal(st.status, 'done');
  assert.deepEqual(Object.keys(st).sort(), ['entry', 'entryStrikes', 'first', 'flags', 'open', 'runs', 'seed', 'status', 'totalStrikes']);
});

test('the two-part tiles are counted once, only when both parts are exposed', () => {
  const s = siteOf(5), st = M.beginEntry(undefined, s);
  const G = M.createGame(s, st); G.strike(M.legalFirsts(s)[0]);
  const parts = G.layout.map((sh, k) => ({ sh, k })).filter((x) => x.sh.find === 'arichim');
  assert.equal(parts.length, 2);
  assert.deepEqual(parts.map((p) => p.sh.cells.length), [2, 2]);
  const found = [];
  const hit = (i) => { const r = G.strike(i); if (r.find) found.push(r.find); return r; };
  const a = hit(parts[0].sh.cells[0]); assert.equal(a.shapeDone, false);
  const b = hit(parts[0].sh.cells[1]); assert.equal(b.shapeDone, true); assert.equal(b.find, null);   // half: not yet the find
  const c = hit(parts[1].sh.cells[0]); assert.equal(c.find, null);
  const d = hit(parts[1].sh.cells[1]); assert.equal(d.find, 'arichim');
  assert.deepEqual(found, ['arichim']);
});
