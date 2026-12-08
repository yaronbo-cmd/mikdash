// ── u148 ── tools/p148-daily-check.mjs — the bands check of "אתגר היום" for the wave-3 games (docs/specs/mischakei-beinayim-gal-3-he.md
// §1.4, the same rule as tools/p143-daily-check.mjs): for every task of shir / regel / shayara in daily/tasks.js POOL, the rate at which
// the game's own calibration bot (the medium one) reaches the requirement:
//   קל ≥ 70% · בינוני 35–70% · קשה 5–35%.
// A task outside its band is replaced by another level of the same game not yet in that cell (and not anywhere else in that game's 15
// tasks, so the 30-day window never repeats a task), the one whose rate is nearest the band's middle, the same requirement preferred.
// The six wave-2 games are NOT touched here: their POOL rows are shared with the archive before SWITCH3 (§1.4 "the archive never
// changes after the fact"), so a replacement there would rewrite old dates. They were checked in build 143 (p143-daily-check.mjs).
// Where the rates come from:
//   shir     its CAL block (tools/p148-shir-calibrate.mjs): rates.m = the medium bot, [רגיל, טוב, מושלם] in % of 200 runs
//   regel    its CAL block (tools/p148-regel-calibrate.mjs): ok, wG, wP of the calibration bot (200 seeds a level)
//   shayara  its CAL holds only ok / perfect, each on a different profile; so the medium bot ('mid', bot.js playOut) is run here on
//            every level, bot seeds 1…RUNS (default 60), in worker threads — ok+, good+, perfect from the same runs
//            (── r2 ── with holdXp = the level's pxp + PXP_MARGIN, as tools/p148-shayara-calibrate.mjs plays it: the child knows the points target)
//   node tools/p148-daily-check.mjs [--runs=60]            print the table and the proposed replacements
//   node tools/p148-daily-check.mjs --write                and write the final POOL rows of the three (and REPLACED) into tasks.js
import fs from 'fs';
import { cpus } from 'os';
import { Worker, isMainThread, parentPort } from 'worker_threads';
import { fileURLToPath } from 'url';

if (!isMainThread) {
  const { LEVELS, PXP_MARGIN = 0 } = await import('../src/game/ulam/shayara/levels.js');
  const { playOut } = await import('../src/game/ulam/shayara/bot.js');
  parentPort.on('message', ({ id, n, seed }) => {
    let grade = 'fail';
    try { grade = playOut(LEVELS[n - 1], 'mid', seed, LEVELS[n - 1].pxp ? { holdXp: LEVELS[n - 1].pxp + PXP_MARGIN } : {}).grade || 'fail'; } catch (e) { grade = 'fail'; }
    parentPort.postMessage({ id, n, grade });
  });
} else {
  const { POOL, TIERS, REPLACED } = await import('../src/game/ulam/daily/tasks.js');
  const args = process.argv.slice(2), write = args.includes('--write');
  const RUNS = +(args.find((a) => /^--runs=/.test(a)) || '--runs=60').split('=')[1];
  const NEW = ['shir', 'regel', 'shayara'];
  const GI = { fail: 0, ok: 1, good: 2, perfect: 3 };
  const BANDS = [[0.70, 1.0001], [0.35, 0.70], [0.05, 0.35]];
  const inBand = (s, r) => r != null && r >= BANDS[s][0] && r <= BANDS[s][1];
  const mid = (s) => (BANDS[s][0] + Math.min(1, BANDS[s][1])) / 2;
  const pct = (r) => (r == null ? '—' : `${Math.round(r * 100)}%`);
  const rates = {};
  const t0 = Date.now();
  // shir — CAL rates.m
  {
    const { CAL } = await import('../src/game/ulam/shir/levels.js');
    rates.shir = {};
    for (const c of CAL) { const m = c.rates && c.rates.m; if (m) rates.shir[c.n] = { ok: m[0] / 100, good: m[1] / 100, perfect: m[2] / 100, src: 'CAL m ×200' }; }
  }
  // regel — CAL ok / wG / wP
  {
    const { CAL } = await import('../src/game/ulam/regel/levels.js');
    rates.regel = {};
    for (const c of (CAL && CAL.levels) || []) rates.regel[c.n] = { ok: +c.ok, good: +c.wG, perfect: +c.wP, src: `CAL ×${CAL.seeds || 200}` };
  }
  // shayara — the medium bot, run here
  {
    const { LEVELS } = await import('../src/game/ulam/shayara/levels.js');
    const jobs = [];
    for (const L of LEVELS) for (let s = 1; s <= RUNS; s++) jobs.push({ id: jobs.length, n: L.n, seed: s });
    const cnt = {};
    const NW = Math.max(1, Math.min(cpus().length, 8));
    await new Promise((done) => {
      let next = 0, left = jobs.length, alive = NW;
      const ws = [];
      for (let w = 0; w < NW; w++) {
        const wk = new Worker(fileURLToPath(import.meta.url));
        ws.push(wk);
        const feed = () => { if (next < jobs.length) wk.postMessage(jobs[next++]); else { wk.terminate(); if (--alive === 0 && left === 0) done(); } };
        wk.on('message', ({ n, grade }) => { (cnt[n] = cnt[n] || [0, 0, 0, 0])[GI[grade] || 0]++; left--; if (left === 0) { ws.forEach((x) => x.terminate()); done(); } else feed(); });
        wk.on('error', (e) => { console.error('worker', e); });
        feed();
      }
    });
    rates.shayara = {};
    for (const [n, c] of Object.entries(cnt)) { const at = (k) => c.slice(k).reduce((a, x) => a + x, 0) / RUNS; rates.shayara[n] = { ok: at(1), good: at(2), perfect: at(3), src: `bot mid ×${RUNS}` }; }
  }
  console.log(`(rates measured in ${((Date.now() - t0) / 1000).toFixed(1)} s)\n`);

  const rateOf = (g, lv, need) => { const R = rates[g] && rates[g][lv]; return R ? R[need] : null; };
  const levelsOf = (g) => Object.keys(rates[g] || {}).map(Number);
  const pool = JSON.parse(JSON.stringify(POOL));
  const replaced = [], rows = [];
  for (const g of NEW) for (let s = 0; s < 3; s++) for (let k = 0; k < 5; k++) {
    const [lv, need] = pool[g][s][k];
    const r = rateOf(g, lv, need);
    if (r == null) { rows.push(`${g.padEnd(8)} ${TIERS[s].padEnd(6)} #${k}  ${String(lv).padEnd(4)} ${need.padEnd(8)} not checked`); continue; }
    const ok = inBand(s, r);
    let note = '';
    if (!ok) {
      const used = new Set(pool[g].flat().map(([l, q]) => `${l}|${q}`));
      const inCell = new Set(pool[g][s].map(([l]) => String(l))), inGame = new Set(pool[g].flat().map(([l]) => String(l)));
      const cands = [];
      for (const L of levelsOf(g)) for (const q of ['ok', 'good', 'perfect']) {
        if (inCell.has(String(L)) || used.has(`${L}|${q}`)) continue;
        const rr = rateOf(g, L, q); if (!inBand(s, rr)) continue;
        cands.push({ L, q, rr, d: Math.abs(rr - mid(s)) + (q === need ? 0 : 0.25) + (inGame.has(String(L)) ? 0.1 : 0) });
      }
      cands.sort((a, b) => a.d - b.d || a.L - b.L);
      if (cands.length) {
        const c = cands[0];
        note = `OUT → ${c.L} ${c.q} (${pct(c.rr)})`;
        replaced.push({ game: g, tier: s, index: k, from: [lv, need], to: [c.L, c.q], rate: [r, c.rr] });
        pool[g][s][k] = [c.L, c.q];
      } else note = 'OUT — no level of this game fits the band: kept';
    }
    rows.push(`${g.padEnd(8)} ${TIERS[s].padEnd(6)} #${k}  ${String(lv).padEnd(4)} ${need.padEnd(8)} ${pct(r).padStart(4)}  ${ok ? 'ok' : note}   [${rates[g][lv].src}]`);
  }
  console.log('game     tier   idx lvl  need     rate  verdict');
  console.log(rows.join('\n'));
  console.log(`\nbands: easy ≥ 70% · medium 35–70% · hard 5–35%. Replacements: ${replaced.length}.`);
  for (const x of replaced) console.log(`  ${x.game} ${TIERS[x.tier]} #${x.index}: ${x.from.join(' ')} (${pct(x.rate[0])}) → ${x.to.join(' ')} (${pct(x.rate[1])})`);
  // the final table, checked again (every task of the three, after the replacements)
  let bad = 0;
  for (const g of NEW) for (let s = 0; s < 3; s++) for (const [lv, need] of pool[g][s]) if (!inBand(s, rateOf(g, lv, need))) { bad++; console.log(`  still out: ${g} ${TIERS[s]} ${lv} ${need} ${pct(rateOf(g, lv, need))}`); }
  console.log(bad ? `FINAL: ${bad} task(s) still out of band` : 'FINAL: every task of shir / regel / shayara inside its band');

  if (write) {
    const p = fileURLToPath(new URL('../src/game/ulam/daily/tasks.js', import.meta.url));
    let src = fs.readFileSync(p, 'utf8');
    for (const g of NEW) {
      const re = new RegExp(`  ${g}: \\[\\n[\\s\\S]*?\\n  \\],`);
      const body = `  ${g}: [\n${pool[g].map((cell) => `    [${cell.map(([l, q]) => `t(${l}, '${q}')`).join(', ')}],`).join('\n')}\n  ],`;
      if (!re.test(src)) throw new Error('POOL row not found: ' + g);
      src = src.replace(re, body);
    }
    const all = [...REPLACED.map((x) => ({ ...x })), ...replaced];
    const lit = (l) => (typeof l === 'number' ? String(l) : /^otzar:quarry:(\d+)$/.test(l) ? `q(${l.split(':')[2]})` : /^otzar:forest:(\d+)$/.test(l) ? `f(${l.split(':')[2]})` : `'${l}'`);
    const rep = 'export const REPLACED = Object.freeze([\n' + all.map((x) => `  { game: '${x.game}', tier: ${x.tier}, index: ${x.index}, from: [${lit(x.from[0])}, '${x.from[1]}'], to: [${lit(x.to[0])}, '${x.to[1]}'], rate: [${x.rate.map((v) => (+v).toFixed(2)).join(', ')}] },`).join('\n') + (all.length ? '\n' : '') + ']);';
    src = src.replace(/export const REPLACED = Object\.freeze\(\[[\s\S]*?\]\);/, rep);
    fs.writeFileSync(p, src);
    console.log('written: ' + p);
  }
}
