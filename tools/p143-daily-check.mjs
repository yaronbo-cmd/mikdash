// ── u143 ── tools/p143-daily-check.mjs — the bands check of "אתגר היום" (docs/specs/mischakei-beinayim-gal-2-he.md §4.2):
// for every task of daily/tasks.js POOL, the rate at which the game's own calibration bot reaches the requirement:
//   קל ≥ 70% · בינוני 35–70% · קשה 5–35%.
// A task outside its band is replaced by another level of the same game that is not yet in that cell (and, so the 30-day window never
// repeats a task, not anywhere else in that game's 15 tasks), the one whose rate is nearest the band's middle, the same requirement
// preferred. The bots are a starting point only (ג2): the feel is checked by hand (§6.3).
// Where the rates come from (the saved calibration of each game, or its own bot re-run here):
//   gazit    the greedy bot of gazit/bot.js on the level's fixed board, bot seeds 1…RUNS (the calibration's own procedure)
//   chevel   the build-142 measurement (tools/p142-chevel-measure.mjs 20 300, the final table of docs/makel/bniya-142-he.md)
//   chafira  the logic solver of chafira/model.js (its calibration bot) over every legal opening cell of the site's seed. The solver
//            never guesses and never wastes a strike, and P = its median + 2 by construction, so it reaches "מושלם" on ≥ 50% of the
//            openings of every site: its rates cannot place a task in a band. Printed and reported, never used to replace (decision)
//   otzar    the match-3 calibration of src/match3/levels.js: its win rate; ≥2★ and 3★ from how the star scores are set (the 35% and
//            75% quantiles of the winning scores → 65% and 25% of the wins) — an estimate, said so in the table
//   kela / migdal  their CAL blocks (rates) when present; otherwise "not yet checked"
//   node tools/p143-daily-check.mjs            print the table and the proposed replacements
//   node tools/p143-daily-check.mjs --write    and write the final POOL (and REPLACED) into src/game/ulam/daily/tasks.js
import fs from 'fs';
import { fileURLToPath } from 'url';
import { POOL, G6, TIERS, REPLACED } from '../src/game/ulam/daily/tasks.js';

const args = process.argv.slice(2), write = args.includes('--write');
const RUNS = +(args.find((a) => /^--runs=/.test(a)) || '--runs=200').split('=')[1];
const GI = { fail: 0, ok: 1, good: 2, perfect: 3 };
const BANDS = [[0.70, 1.0001], [0.35, 0.70], [0.05, 0.35]];
const inBand = (s, r) => r != null && r >= BANDS[s][0] && r <= BANDS[s][1];
const mid = (s) => (BANDS[s][0] + Math.min(1, BANDS[s][1])) / 2;
const pct = (r) => (r == null ? '—' : `${Math.round(r * 100)}%`);

/* ── the rates: rates[game][levelId] = { ok, good, perfect, src } ── */
const rates = {};
const t0 = Date.now();
// gazit
{
  const { LEVELS } = await import('../src/game/ulam/gazit/levels.js');
  const { botRun } = await import('../src/game/ulam/gazit/bot.js');
  rates.gazit = {};
  for (let i = 0; i < LEVELS.length; i++) {
    const c = [0, 0, 0, 0];
    for (let b = 1; b <= RUNS; b++) c[GI[botRun(LEVELS[i], b).grade] || 0]++;
    const at = (k) => c.slice(k).reduce((a, x) => a + x, 0) / RUNS;
    rates.gazit[i + 1] = { ok: at(1), good: at(2), perfect: at(3), src: `bot ×${RUNS}` };
  }
}
// chevel — the build-142 measurement (20 player variations, 5-minute cap): ok+ / good+ / perfect
{
  const T = { 1: [100, 90, 80], 2: [95, 95, 90], 3: [90, 90, 35], 4: [90, 70, 15], 5: [90, 65, 10], 6: [85, 45, 5], 7: [65, 35, 10], 8: [80, 15, 0], 9: [80, 20, 0], 10: [70, 20, 0], 11: [80, 20, 0], 12: [80, 20, 0] };
  rates.chevel = {};
  for (const [n, [a, b, c]] of Object.entries(T)) rates.chevel[n] = { ok: a / 100, good: b / 100, perfect: c / 100, src: 'measure 142 ×20' };
}
// chafira — the logic solver over every legal opening cell
{
  const { SITES } = await import('../src/game/ulam/chafira/sites.js');
  const { generate, legalFirsts, gradeOf } = await import('../src/game/ulam/chafira/model.js');
  rates.chafira = {};
  for (const s of SITES) {
    const c = [0, 0, 0, 0]; let n = 0;
    for (const f of legalFirsts(s)) { const g = generate(s, s.seed, f); if (!g) continue; n++; if (g.strikes <= s.B) c[GI[gradeOf(s, g.strikes)]]++; }
    const at = (k) => c.slice(k).reduce((a, x) => a + x, 0) / n;
    rates.chafira[s.id] = { ok: at(1), good: at(2), perfect: at(3), src: `solver ×${n} openings`, noReplace: true };
  }
}
// otzar — the match-3 calibration (win rate; stars by the quantiles of the winning scores)
{
  const { levelSpec } = await import('../src/match3/levels.js');
  rates.otzar = {};
  for (const [field, top] of [['quarry', 15], ['forest', 10]]) for (let n = 1; n <= top; n++) {
    const sp = levelSpec(field, n), w = +sp.calRate || 0;
    rates.otzar[`otzar:${field}:${n}`] = { ok: w, good: w * 0.65, perfect: w * 0.25, src: 'm3 calibration (★★/★★★ est.)' };
  }
}
// kela / migdal — their CAL blocks when they hold rates
for (const g of ['kela', 'migdal']) {
  rates[g] = null;
  try {
    const L = await import(`../src/game/ulam/${g}/levels.js`);
    const cal = Array.isArray(L.CAL) ? L.CAL : [];
    const out = {};
    cal.forEach((c, k) => {
      if (!c) return;
      const n = c.n != null ? c.n : k + 1;
      let r = null;
      if (c.rates && typeof c.rates === 'object') {
        const x = c.rates;
        if (Array.isArray(x)) r = { ok: x[0], good: x[1], perfect: x[2] };
        else if (x.ok != null || x.win != null) r = { ok: x.ok ?? x.win, good: x.good, perfect: x.perfect };
      }
      if (!r && c.win != null && (c.wG != null || Array.isArray(c.w))) r = { ok: c.win, good: c.wG ?? c.w[c.G], perfect: c.wP ?? c.w[c.P] };
      if (r && [r.ok, r.good, r.perfect].every((v) => Number.isFinite(+v))) {
        const f = (v) => (+v > 1 ? +v / 100 : +v);
        out[n] = { ok: f(r.ok), good: f(r.good), perfect: f(r.perfect), src: 'CAL' };
      }
    });
    if (Object.keys(out).length) rates[g] = out;
  } catch (e) { rates[g] = null; }
}
console.log(`(rates measured in ${((Date.now() - t0) / 1000).toFixed(1)} s)\n`);

/* ── the check ── */
const rateOf = (g, lv, need) => { const R = rates[g] && rates[g][lv]; return R ? R[need] : null; };
const levelsOf = (g) => (rates[g] ? Object.keys(rates[g]).map((k) => (/^\d+$/.test(k) ? +k : k)) : []);
const pool = JSON.parse(JSON.stringify(POOL));
const replaced = [];
const unchecked = [];
const rows = [];
for (const g of G6) {
  for (let s = 0; s < 3; s++) {
    for (let k = 0; k < 5; k++) {
      const [lv, need] = pool[g][s][k];
      const r = rateOf(g, lv, need);
      if (r == null) { rows.push(`${g.padEnd(8)} ${TIERS[s].padEnd(6)} #${k}  ${String(lv).padEnd(16)} ${need.padEnd(8)} not yet checked`); unchecked.push(`${g} ${lv} ${need}`); continue; }
      const ok = inBand(s, r);
      let note = '';
      if (!ok && rates[g][lv].noReplace) note = 'OUT (solver: a perfect player — not replaced, for the hand check §6.3)';
      else if (!ok) {
        const used = new Set(pool[g].flat().map(([l, q]) => `${l}|${q}`));
        const inCell = new Set(pool[g][s].map(([l]) => String(l))), inGame = new Set(pool[g].flat().map(([l]) => String(l)));
        const cands = [];
        for (const L of levelsOf(g)) for (const q of ['ok', 'good', 'perfect']) {
          if (inCell.has(String(L)) || used.has(`${L}|${q}`)) continue;
          const rr = rateOf(g, L, q); if (!inBand(s, rr)) continue;
          cands.push({ L, q, rr, d: Math.abs(rr - mid(s)) + (q === need ? 0 : 0.25) + (inGame.has(String(L)) ? 0.1 : 0) });   // (the same requirement, and a level not yet in this game's 15, preferred)
        }
        cands.sort((a, b) => a.d - b.d || String(a.L).localeCompare(String(b.L), 'en', { numeric: true }));
        if (cands.length) {
          const c = cands[0];
          note = `OUT → ${c.L} ${c.q} (${pct(c.rr)})`;
          replaced.push({ game: g, tier: s, index: k, from: [lv, need], to: [c.L, c.q], rate: [r, c.rr] });
          pool[g][s][k] = [c.L, c.q];
        } else note = 'OUT — no level of this game fits the band: kept';
      }
      rows.push(`${g.padEnd(8)} ${TIERS[s].padEnd(6)} #${k}  ${String(lv).padEnd(16)} ${need.padEnd(8)} ${pct(r).padStart(4)}  ${ok ? 'ok' : note}   [${rates[g][lv].src}]`);
    }
  }
}
console.log('game     tier   idx level            need     rate  verdict');
console.log(rows.join('\n'));
console.log(`\nbands: easy ≥ 70% · medium 35–70% · hard 5–35%. Replacements: ${replaced.length}. Not yet checked: ${unchecked.length}${unchecked.length ? ' (' + [...new Set(unchecked.map((x) => x.split(' ')[0]))].join(', ') + ': no CAL rates yet)' : ''}.`);
for (const x of replaced) console.log(`  ${x.game} ${TIERS[x.tier]} #${x.index}: ${x.from.join(' ')} (${pct(x.rate[0])}) → ${x.to.join(' ')} (${pct(x.rate[1])})`);

if (write) {
  const p = fileURLToPath(new URL('../src/game/ulam/daily/tasks.js', import.meta.url));
  let src = fs.readFileSync(p, 'utf8');
  const lit = (l) => (typeof l === 'number' ? String(l) : /^otzar:quarry:(\d+)$/.test(l) ? `q(${l.split(':')[2]})` : /^otzar:forest:(\d+)$/.test(l) ? `f(${l.split(':')[2]})` : `'${l}'`);
  const body = 'export const POOL = Object.freeze({\n' + G6.map((g) => `  ${g}: [\n${pool[g].map((cell) => `    [${cell.map(([l, q]) => `t(${lit(l)}, '${q}')`).join(', ')}],`).join('\n')}\n  ],`).join('\n') + '\n});';
  const all = [...REPLACED.map((x) => ({ ...x })), ...replaced];   // (earlier runs' replacements are kept in the list)
  const rep = 'export const REPLACED = Object.freeze([\n' + all.map((x) => `  { game: '${x.game}', tier: ${x.tier}, index: ${x.index}, from: [${lit(x.from[0])}, '${x.from[1]}'], to: [${lit(x.to[0])}, '${x.to[1]}'], rate: [${x.rate.map((v) => v.toFixed(2)).join(', ')}] },`).join('\n') + (all.length ? '\n' : '') + ']);';
  src = src.replace(/export const POOL = Object\.freeze\(\{[\s\S]*?\n\}\);/, body).replace(/export const REPLACED = Object\.freeze\(\[[\s\S]*?\]\);/, rep);
  fs.writeFileSync(p, src);
  console.log('written: ' + p);
}
