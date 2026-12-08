// ── u143 review 1 ── test/u143-review1.test.mjs — the pure parts of the review-round-1 fix list of build 143 (the hall's last
// achievement line and the crown road's next game, H2 / H3; the challenge's archive marker and progress moment, D2 / D3; the
// tower's gold "קו המושלם", T4). The drawn parts are checked by the robots and the review screenshots.
//   node --test test/u143-review1.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { lastAchOf, nextGameOf, ORDER } from '../src/game/ulam/hall.js';
import * as M from '../src/game/ulam/model.js';
import { LEVELS } from '../src/game/ulam/migdal/levels.js';
import { perfectLine } from '../src/game/ulam/migdal/model.js';

const u0 = () => { const u = M.fresh(); return u; };

test('H2: a played game\'s card line — the furthest level with a result and its stars; chafira "אתר", otzar by its field; nothing for a new game', () => {
  const u = u0();
  assert.equal(lastAchOf(u, 'kela'), null);
  u.best.kela = { 1: 'perfect', 2: 'good', 7: 'ok', 8: 'fail' };
  assert.deepEqual(lastAchOf(u, 'kela'), { text: 'שלב 7 · ★☆☆', lab: 'שלב 7', stars: 1 });
  u.best.chafira = { s1: 'perfect', s3: 'good', practice: 'perfect' };
  assert.equal(lastAchOf(u, 'chafira').text, 'אתר 3 · ★★☆');
  u.best.otzar = { 'otzar:quarry:12': 'perfect', 'otzar:forest:2': 'ok' };
  assert.equal(lastAchOf(u, 'otzar').text, 'יער 2 · ★☆☆', 'the later field wins');
  u.best.gazit = { endless: 'good' }; u.endless.gazit = { record: 42 };
  assert.equal(lastAchOf(u, 'gazit').text, 'שיא: 42');
});
test('H3: the road strip names the next game the crowns open (the nearest still locked, of the games in the registry)', () => {
  const u = u0(), reg = Object.fromEntries(ORDER.filter((g) => !['shir', 'regel', 'shayara', 'arba', 'maalot', 'sefer'].includes(g)).map((g) => [g, {}]));   // (the wave-2 registry; wave 3: test/u148-core.test.mjs)   // ── u153 ── wave 4 out too: test/u153-core.test.mjs
  assert.deepEqual(nextGameOf(u, reg), { id: 'chevel', at: 100, left: 100 });
  u.crowns.gazit = 290;
  assert.deepEqual(nextGameOf(u, reg), { id: 'migdal', at: 300, left: 10 });
  assert.equal(nextGameOf(u, { ...reg, migdal: null }), null, 'a game missing from the registry is not promised');
  u.crowns.gazit = 300;
  assert.equal(nextGameOf(u, reg), null, 'all open: the strip shows the next prize as before');
  const src = fs.readFileSync(new URL('../src/game/ulam/hall.js', import.meta.url), 'utf8');
  assert.match(src, /עוד <b>\$\{fmt\(ng\.left\)\}<\/b> כתרים: <b>/);
});
test('H1: no card text under 13 CSS px — every font of the card bottom and the road strip has a 13 px floor', () => {
  const src = fs.readFileSync(new URL('../src/game/ulam/hall.js', import.meta.url), 'utf8');
  const tail = src.slice(src.indexOf('── u143 review 1 (H1)'));
  for (const sel of ['.u-crank', '.u-tag', '.u-lock', '.u-lock small', '.u-clast', '.u-roadbar small', '.u-atara']) {
    const re = new RegExp(sel.replace(/[.]/g, '\\.') + '\\{[^}]*font-size:max\\(13px');
    assert.match(tail, re, sel);
  }
  const dv = fs.readFileSync(new URL('../src/game/ulam/daily/view.js', import.meta.url), 'utf8');
  for (const sel of ['.d-crows li', '.d-cfoot small']) assert.match(dv, new RegExp(sel.replace(/[.]/g, '\\.') + '\\{[^}]*font-size:max\\(13px'), sel);
});
test('D2 / D3: the archive says so over the game and on the verdict; the progress moment is remembered per date', async () => {
  const dv = fs.readFileSync(new URL('../src/game/ulam/daily/view.js', import.meta.url), 'utf8');
  assert.match(dv, /ארכיון · \$\{esc\(dateHe\(o\.key\)\)\}/);
  assert.match(dv, /class="d-arch">ארכיון · /);
  const di = fs.readFileSync(new URL('../src/game/ulam/daily/index.js', import.meta.url), 'utf8');
  assert.match(di, /const archive = o\.today != null && \+o\.today !== key/);
  assert.match(di, /noteDailyProgress\(key, st\.done\)/);
  const ix = fs.readFileSync(new URL('../src/game/ulam/index.js', import.meta.url), 'utf8');
  assert.match(ix, /args\.today = M\.dayKey\(now\(\)\)/);
});
test('T4: the gold "קו המושלם" of every puzzle level lies 0.5–2 cells under the line of light', () => {
  const P = LEVELS.filter((L) => L.mode === 'puzzle');
  assert.equal(P.length, 10);
  for (const L of P) { const pl = perfectLine(L); assert.ok(pl >= L.L - 2 && pl <= L.L - 0.5, `level ${L.n}: ${pl}`); }
});
// ── u143 review 2 ── the support legend (once ever, seen id migdal:support), the short card rows at 640, the step line before the game
test('review 2: the support legend is once ever (migdal:support), the 640 card rows use one word a game, the step line comes before the game', async () => {
  const { SUPPORT_SEEN } = await import('../src/game/ulam/migdal/index.js');
  assert.equal(SUPPORT_SEEN, 'migdal:support');
  const mi = fs.readFileSync(new URL('../src/game/ulam/migdal/index.js', import.meta.url), 'utf8');
  assert.match(mi, /const legend = !\(Array\.isArray\(seen\) && seen\.includes\(SUPPORT_SEEN\)\)/);
  const mv = fs.readFileSync(new URL('../src/game/ulam/migdal/view.js', import.meta.url), 'utf8');
  for (const w of ["'נתמך'", "'קרוב לקצה'", "'באוויר'"]) assert.ok(mv.includes(w), w);
  assert.match(mv, /game\.used >= leg\.used0 \+ 3/);
  const dv = fs.readFileSync(new URL('../src/game/ulam/daily/view.js', import.meta.url), 'utf8');
  assert.match(dv, /@media \(max-width:760px\)\{\.u142 \.d-crows \.d-cfull\{display:none\}/);
  const di = fs.readFileSync(new URL('../src/game/ulam/daily/index.js', import.meta.url), 'utf8');
  assert.match(di, /await banner\.ready;[\s\S]{0,80}r = await mod\.run\(/);
});
