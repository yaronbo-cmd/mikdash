// ── u153 ── tools/p153-daily-check.mjs — the bands check of "אתגר היום" for the wave-4 games (docs/specs/mischakei-beinayim-gal-4-he.md
// §1.4; the same rule as tools/p143-daily-check.mjs and tools/p148-daily-check.mjs): for every task of arba / maalot in
// daily/tasks.js POOL, the rate at which the game's own calibration bot reaches the requirement:
//   קל ≥ 70% · בינוני 35–70% · קשה 5–35%.
// A task outside its band is replaced by another level of the same game not yet in that cell (and not anywhere else in that game's 15
// tasks, so the 30-day window never repeats a task), the one whose rate is nearest the band's middle, the same requirement preferred
// (and a level not already used elsewhere in the game preferred). The older games are NOT touched (their rows are read by the
// archive before SWITCH4).
// Where the rates come from:
//   arba, a match station (odd)   the calibration's own measure (tools/p153-arba-calib.mjs, §2.9): the depth-6 player bot ("a good
//                                 child", bot.js playMatch) against the station's builder (CAL grade + preference list), one game
//                                 for each of the 7 openings from the station's starting side. Deterministic: a rate in sevenths.
//                                 ok = a win; good = a win within the target + 3 of its moves; perfect = within the target (§2.6;
//                                 the target from CAL, levels.js targetOf). A boss (11, 23, 35, 47, 59): one best-of-three series
//                                 an opening (game 1 = the station's starter, then the sides alternate; the same opening in each
//                                 game): ok = the series, good = 2:0, perfect = 2:0 with both games within their side's target.
//   arba, a puzzle station (even) the bot is deterministic (the depth-6 bot solves all 30 on the first try, the depth-2 bot of the
//                                 §2.9 puzzle band solves 19), so a rate needs a model of a child. The model used here (an
//                                 assumption, written down): a run = one child whose search depth is drawn evenly from {2, 4, 6}
//                                 (the spec's beginner and good-child depths and the one between), who slips on a move with
//                                 probability SLIP (default 0.10: plays another legal move, seeded); a wrong move restarts the
//                                 puzzle (§2.5) and the child tries again; after 3 failed tries the child takes the hint.
//                                 ok = solved (always: a puzzle has no fail, §2.6) · good = solved within 3 tries, no hint ·
//                                 perfect = solved on the first try. PZ runs a puzzle (default 400), seeds 1…PZ.
//   maalot                        the medium bot ('mid', threshold 10, bot.js playOut; the calibration's "ok" bot, §3.8) run here
//                                 on every level, bot seeds 1…RUNS (default 100), in worker threads; ok+ / good+ / perfect from
//                                 the same runs (the CAL block holds only ok for 'mid' and perfect for 'good').
//   node tools/p153-daily-check.mjs [--runs=100] [--pz=400] [--slip=0.10]   print the table and the proposed replacements
//   node tools/p153-daily-check.mjs --write                                 and write the final POOL rows of arba / maalot (and
//                                                                            append to REPLACED) in src/game/ulam/daily/tasks.js
import fs from 'fs';
import { cpus } from 'os';
import { Worker, isMainThread, parentPort } from 'worker_threads';
import { fileURLToPath } from 'url';

if (!isMainThread) {
  const { LEVELS } = await import('../src/game/ulam/maalot/levels.js');
  const { playOut } = await import('../src/game/ulam/maalot/bot.js');
  const { playMatch } = await import('../src/game/ulam/arba/bot.js');
  parentPort.on('message', (j) => {
    if (j.kind === 'maalot') {
      let grade = 'fail';
      try { grade = playOut(LEVELS[j.n - 1], 'mid', j.seed).grade || 'fail'; } catch (e) { grade = 'fail'; }
      parentPort.postMessage({ id: j.id, grade });
    } else {
      let r = { winner: 'draw', childMoves: 0 };
      try { r = playMatch(j.match); } catch (e) { /* a crash is not a win */ }
      parentPort.postMessage({ id: j.id, winner: r.winner, childMoves: r.childMoves });
    }
  });
} else {
  const { POOL, TIERS, REPLACED } = await import('../src/game/ulam/daily/tasks.js');
  const { STATIONS, targetOf } = await import('../src/game/ulam/arba/levels.js');
  const { DEPTH, botMove, CHILD } = await import('../src/game/ulam/arba/bot.js');
  const { Pos, MOVER_WINS, OTHER_WINS, puzzleReply, puzzleCorrect, legalOf } = await import('../src/game/ulam/arba/engine.js');
  const { boardFrom } = await import('../src/game/ulam/arba/rules.js');
  const { LEVELS } = await import('../src/game/ulam/maalot/levels.js');
  const args = process.argv.slice(2), write = args.includes('--write');
  const num = (k, d) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? +a.split('=')[1] : d; };
  const RUNS = num('runs', 100), PZ = num('pz', 400), SLIP = num('slip', 0.10);
  const NEW = ['arba', 'maalot'];
  const GI = { fail: 0, ok: 1, good: 2, perfect: 3 };
  const BANDS = [[0.70, 1.0001], [0.35, 0.70], [0.05, 0.35]];
  const inBand = (s, r) => r != null && r >= BANDS[s][0] && r <= BANDS[s][1];
  const mid = (s) => (BANDS[s][0] + Math.min(1, BANDS[s][1])) / 2;
  const pct = (r) => (r == null ? '—' : `${Math.round(r * 100)}%`);
  const rates = { arba: {}, maalot: {} };
  const t0 = Date.now();

  /* ── the worker pool (maalot runs and arba matches) ── */
  const pool = async (jobs) => {
    const out = new Array(jobs.length);
    const NW = Math.max(1, Math.min(cpus().length, 8));
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(NW, jobs.length) }, () => new Promise((res, rej) => {
      const w = new Worker(fileURLToPath(import.meta.url));
      const feed = () => { if (next >= jobs.length) { w.terminate(); res(); return; } const i = next++; w.postMessage({ ...jobs[i], id: i }); };
      w.on('message', (m) => { out[m.id] = m; feed(); });
      w.on('error', rej);
      feed();
    })));
    return out;
  };

  /* ── maalot: the medium bot ── */
  {
    const t = Date.now(), jobs = [];
    for (const L of LEVELS) for (let s = 1; s <= RUNS; s++) jobs.push({ kind: 'maalot', n: L.n, seed: s });
    const res = await pool(jobs), cnt = {};
    res.forEach((r, i) => { const n = jobs[i].n; (cnt[n] = cnt[n] || [0, 0, 0, 0])[GI[r.grade] || 0]++; });
    for (const [n, c] of Object.entries(cnt)) { const at = (k) => c.slice(k).reduce((a, x) => a + x, 0) / RUNS; rates.maalot[n] = { ok: at(1), good: at(2), perfect: at(3), src: `bot mid ×${RUNS}` }; }
    console.log(`maalot: ${jobs.length} runs in ${((Date.now() - t) / 1000).toFixed(1)} s`);
  }

  /* ── arba matches: the calibration's measure ── */
  {
    const t = Date.now(), jobs = [];
    const other = (s) => (s === 'child' ? 'builder' : 'child');
    for (const S of STATIONS) {
      if (S.kind !== 'match') continue;
      const sides = S.boss ? [S.first, other(S.first)] : [S.first];
      for (const starter of sides) for (let o = 0; o < 7; o++) jobs.push({ kind: 'arba', n: S.n, starter, o, match: { grade: S.grade, pref: S.pref, pop: S.pop, depth: DEPTH.good, starter, opening: o } });
    }
    const res = await pool(jobs), game = {};
    res.forEach((r, i) => { const j = jobs[i]; game[`${j.n}|${j.starter}|${j.o}`] = r; });
    for (const S of STATIONS) {
      if (S.kind !== 'match') continue;
      const c = [0, 0, 0, 0];
      for (let o = 0; o < 7; o++) {
        const g = (starter) => { const r = game[`${S.n}|${starter}|${o}`]; return { won: r.winner === 'child', moves: r.childMoves, inT: r.winner === 'child' && r.childMoves <= targetOf(S, starter), inT3: r.winner === 'child' && r.childMoves <= targetOf(S, starter) + 3 }; };
        let grade = 'fail';
        if (!S.boss) { const a = g(S.first); grade = !a.won ? 'fail' : a.inT ? 'perfect' : a.inT3 ? 'good' : 'ok'; }
        else {
          const a = g(S.first), b = g(other(S.first)), c3 = a;   // game 3: the station's starter again, the same opening
          const wins = [a, b].filter((x) => x.won).length + (a.won !== b.won ? (c3.won ? 1 : 0) : 0);
          grade = wins < 2 ? 'fail' : a.won && b.won ? (a.inT && b.inT ? 'perfect' : 'good') : 'ok';
        }
        c[GI[grade]]++;
      }
      const at = (k) => c.slice(k).reduce((x, y) => x + y, 0) / 7;
      rates.arba[S.n] = { ok: at(1), good: at(2), perfect: at(3), src: S.boss ? 'calib d6 ×7 series' : 'calib d6 ×7' };
    }
    console.log(`arba matches: ${jobs.length} games in ${((Date.now() - t) / 1000).toFixed(1)} s`);
  }

  /* ── arba puzzles: the child model (see the header) ── */
  {
    const t = Date.now();
    const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const tryOnce = (p, depth, R) => {
      const P = Pos.from(boardFrom(p.board), CHILD, p.pop), kind = p.kind === 'block' ? 'block' : 'win';
      for (let k = p.depth; k >= 1; k--) {
        let m = botMove(P, depth, { fp: CHILD });
        if (R() < SLIP) { const all = legalOf(P).filter((x) => x !== m); if (all.length) m = all[Math.floor(R() * all.length)]; }
        if (!puzzleCorrect(P, m, kind, k)) return false;
        const st = P.make(m);
        if (st === MOVER_WINS && kind !== 'block') return true;
        if (k === 1) return true;
        const r = puzzleReply(P, kind, k - 1);
        if (r < 0) return kind === 'block';
        const s2 = P.make(r);
        if (s2 === OTHER_WINS && kind !== 'block') return true;
      }
      return true;
    };
    const DEPTHS = [2, 4, 6];
    for (const S of STATIONS) {
      if (S.kind !== 'puzzle') continue;
      let first = 0, three = 0;
      for (let s = 1; s <= PZ; s++) {
        const R = mulberry(s * 7919 + S.n), depth = DEPTHS[Math.floor(R() * 3)];
        let k = 0; while (k < 3 && !tryOnce(S.puzzle, depth, R)) k++;
        if (k === 0) first++;
        if (k < 3) three++;
      }
      rates.arba[S.n] = { ok: 1, good: three / PZ, perfect: first / PZ, src: `puzzle model d{2,4,6} slip ${SLIP} ×${PZ}` };
    }
    console.log(`arba puzzles: ${30 * PZ} children in ${((Date.now() - t) / 1000).toFixed(1)} s`);
  }
  console.log(`(rates measured in ${((Date.now() - t0) / 1000).toFixed(1)} s)\n`);

  // every level's rates (for the record)
  for (const g of NEW) {
    console.log(`${g}: level ok/good/perfect`);
    console.log(Object.entries(rates[g]).map(([n, r]) => `${n}:${pct(r.ok)}/${pct(r.good)}/${pct(r.perfect)}`).join('  '));
  }
  console.log('');

  const rateOf = (g, lv, need) => { const R = rates[g] && rates[g][lv]; return R ? R[need] : null; };
  const levelsOf = (g) => Object.keys(rates[g] || {}).map(Number).sort((a, b) => a - b);
  const pl = JSON.parse(JSON.stringify({ arba: POOL.arba, maalot: POOL.maalot }));
  const replaced = [], rows = [];
  for (const g of NEW) for (let s = 0; s < 3; s++) for (let k = 0; k < 5; k++) {
    const [lv, need] = pl[g][s][k];
    const r = rateOf(g, lv, need);
    if (r == null) { rows.push(`${g.padEnd(7)} ${TIERS[s].padEnd(6)} #${k}  ${String(lv).padEnd(4)} ${need.padEnd(8)} not checked`); continue; }
    const ok = inBand(s, r);
    let note = '';
    if (!ok) {
      const used = new Set(pl[g].flat().map(([l, q]) => `${l}|${q}`));
      const inCell = new Set(pl[g][s].map(([l]) => String(l))), inGame = new Set(pl[g].flat().map(([l]) => String(l)));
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
        pl[g][s][k] = [c.L, c.q];
      } else note = 'OUT — no level of this game fits the band: kept';
    }
    rows.push(`${g.padEnd(7)} ${TIERS[s].padEnd(6)} #${k}  ${String(lv).padEnd(4)} ${need.padEnd(8)} ${pct(r).padStart(4)}  ${ok ? 'ok' : note}   [${rates[g][lv].src}]`);
  }
  console.log('game    tier   idx lvl  need     rate  verdict');
  console.log(rows.join('\n'));
  console.log(`\nbands: easy ≥ 70% · medium 35–70% · hard 5–35%. Replacements: ${replaced.length}.`);
  for (const x of replaced) console.log(`  ${x.game} ${TIERS[x.tier]} #${x.index}: ${x.from.join(' ')} (${pct(x.rate[0])}) → ${x.to.join(' ')} (${pct(x.rate[1])})`);
  let bad = 0;
  for (const g of NEW) for (let s = 0; s < 3; s++) for (const [lv, need] of pl[g][s]) if (!inBand(s, rateOf(g, lv, need))) { bad++; console.log(`  still out: ${g} ${TIERS[s]} ${lv} ${need} ${pct(rateOf(g, lv, need))}`); }
  console.log(bad ? `FINAL: ${bad} task(s) still out of band` : 'FINAL: every task of arba / maalot inside its band');
  console.log('\nthe final rows:');
  for (const g of NEW) pl[g].forEach((cell, s) => console.log(`  ${g} ${TIERS[s]}: ${cell.map(([l, q]) => `${l} ${q} (${pct(rateOf(g, l, q))})`).join(' · ')}`));

  if (write) {
    const p = fileURLToPath(new URL('../src/game/ulam/daily/tasks.js', import.meta.url));
    let src = fs.readFileSync(p, 'utf8');
    for (const g of NEW) {
      const re = new RegExp(`  ${g}: \\[\\n[\\s\\S]*?\\n  \\],`);
      const body = `  ${g}: [\n${pl[g].map((cell) => `    [${cell.map(([l, q]) => `t(${l}, '${q}')`).join(', ')}],`).join('\n')}\n  ],`;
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
