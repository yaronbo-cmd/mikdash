// build 148 — rule-67 review round 1 (docs/brainstorm/build-148/02-sevev-1-tshuvot-he.md): the hall's discovery of the new games,
// a tasting step's way to its game, the day's plain count
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as M from '../src/game/ulam/model.js';
import * as HALL from '../src/game/ulam/hall.js';
import { tasteOf } from '../src/game/ulam/daily/index.js';
import { todayText } from '../src/game/ulam/daily/view.js';

const G0 = () => { const G = {}; M.norm(G); return G; };
const REG = Object.fromEntries(M.GAMES.map((g) => [g, { run() {}, levels() { return []; } }]));
const src = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const playAll = (u, ids) => { for (const g of ids) u.best[g] = { 1: 'ok' }; };

test('discoverOf: a new wave-3 game first, else the first new game, else the next game the road opens', () => {
  const u = G0().ulam;
  // a fresh child: otzar is new (open, never played) — the first new card in the row
  assert.equal(HALL.discoverOf(u, REG), 'otzar');
  // everything open played, 350 crowns: the next to unlock is shir
  u.bniya.c = 350; playAll(u, ['otzar', 'kela', 'gazit', 'chevel', 'chafira', 'migdal', 'sefer']);   // ── ichud ── (153's sefer is open from the start)
  assert.equal(HALL.discoverOf(u, REG), 'shir');
  // shir just opened (never played) — it wins even while an older game is still unplayed
  u.bniya.c = 420; delete u.best.chevel;
  assert.equal(HALL.discoverOf(u, REG), 'shir');
  u.best.shir = { 1: 'good' }; u.bniya.c = 650;
  assert.equal(HALL.discoverOf(u, REG), 'regel');
  playAll(u, ['regel', 'shayara']);
  assert.equal(HALL.discoverOf(u, REG), 'chevel');
  playAll(u, ['chevel']);
  assert.equal(HALL.discoverOf(u, REG), 'arba');   // ── ichud ── (153's arba opens next at 700)
  // a missing module is never the target; a direct link counts as open
  const u2 = G0().ulam; playAll(u2, ['otzar', 'kela', 'gazit', 'sefer']);   // ── ichud ──
  const reg2 = { ...REG }; delete reg2.chevel;
  assert.equal(HALL.discoverOf(u2, reg2), 'chafira');
  assert.equal(HALL.discoverOf(u2, REG, (id) => id === 'regel'), 'regel');
});

test('the hall marks a new card with a gold frame and a "חדש!" ribbon, and scrolls the row to the discovery card', () => {
  const h = src('src/game/ulam/hall.js');
  assert.match(h, /c\.classList\.add\('u-fresh'\)/);
  assert.match(h, /'u-ribbon', 'חדש!'/);
  assert.match(h, /\.u-card\.u-fresh\{[^}]*#FFC83A/);
  assert.match(h, /discoverOf\(H\.u\(\), H\.reg/);
  assert.match(h, /row\.scrollLeft \+=/);
});

test('tasteOf: "עוד N כתרים" from roadTotal and OPEN_AT', () => {
  assert.deepEqual(tasteOf('shayara', 230), { game: 'shayara', title: 'שיירת הגמלים', have: 230, need: 600, left: 370 });
  assert.equal(tasteOf('shir', 400).left, 0);
  assert.equal(tasteOf('nope', 10), null);
  const v = src('src/game/ulam/daily/view.js');
  assert.match(v, /כתרים לפתיחת/);
  assert.match(v, /טעימה: \$\{esc\(GAME_HE\[s\.game\]\)\}/);
  assert.match(src('src/game/ulam/index.js'), /args\.crowns = M\.roadTotal\(u0\)/);
});

test('todayText: "היום: N/3 ✓"', () => {
  assert.equal(todayText(0), 'היום: 0/3');
  assert.equal(todayText(1), 'היום: 1/3 ✓');
  assert.equal(todayText(3), 'היום: 3/3 ✓');
});
