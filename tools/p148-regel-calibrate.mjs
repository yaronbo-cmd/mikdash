// ── u148 ── tools/p148-regel-calibrate.mjs — the calibration of "עולה הרגל" (spec gal-3 §3.9).
//   node tools/p148-regel-calibrate.mjs [--write] [--seeds 200] [--levels 1-24] [--jobs 4] [--days 30] [--no-endless]
// Every level is played by the bot (regel/bot.js, with its noise) with bot seeds 1…S (S = 200) on the level's fixed course.
//  1. "ok": when the arrival rate is under the group's bar (groups 1–2: 85%; 3–4: 75%; 5–6: 65%), vmax goes down by 0.5, up
//     to 3 times, and then gap goes up by 1, up to 3 times (each change rebuilds the course). Still under: reported for a fix by
//     hand ("manual"), with the best of the tried rows kept.
//  2. G = the largest f whose rate of "arrived with at least f fruits" is ≥ 50% (when the arrival rate is under 60%: ≥ the
//     arrival rate minus 10 points).
//  3. P = the f > G whose rate is inside the group's band (1: 35–65; 2: 30–55; 3: 25–45; 4: 15–35; 5: 10–25; 6: 5–15) and closest
//     to its middle; when none, the closest one that is not under 3% (reported). P ≤ what the noiseless bot carries (≤ F_max).
//     Forks (§3.14 1, the coordinator's decision): among the bot's runs that reach P, at least 80% took a fork's challenging path
//     at least once (CAL: hardShare). If not, P goes up by the smallest step that keeps it in the band and meets it; else flagged.
//  1b. (the coordinator's decision for L22, L24) a level still under its bar after the 6 changes tries vmax and a lowered by up
//     to 10% (vmax·0.9, a·0.9) with gap +0…+3; the best row is kept, and its a goes into CAL (a0 = the table's).
//  4. endless: T0 = the median of the bot's metres over 30 day seeds, rounded to 50; the targets [1, 1.6, 2.2, 2.8, 3.6]·T0, each
//     rounded to 50.
//  5. the noiseless bot must finish every (calibrated) level perfect, without a stumble, on every fork's challenging path.
// The results go into the CAL block of src/game/ulam/regel/levels.js (--write), with the rates.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const LEVELS_FILE = path.join(ROOT, 'src/game/ulam/regel/levels.js');

export const BAR = [0.85, 0.85, 0.75, 0.75, 0.65, 0.65];                       // by group 1…6
export const BAND = [[0.35, 0.65], [0.30, 0.55], [0.25, 0.45], [0.15, 0.35], [0.10, 0.25], [0.05, 0.15]];
export const groupOf = (n) => Math.min(6, Math.ceil(n / 4));
export const round50 = (x) => Math.max(50, Math.round(x / 50) * 50);

/** G and P from the runs ([{ win, fruits }]) and F_total (§3.9 2–3) → { G, P, ok, wG, wP, note } */
export const HARD_SHARE = 0.8;
/** among the arrived runs with at least f fruits, the share that took a fork's challenging path at least once (1 with no runs) */
export function hardShare(runs, f) {
  const R = runs.filter((r) => r.win && r.fruits >= f);
  return R.length ? R.filter((r) => r.hard > 0).length / R.length : 1;
}
export function pickGP(runs, F, n, Pmin = 1, Pmax = F, forks = 0) {
  const N = runs.length, ok = runs.filter((r) => r.win).length / N;
  const w = (f) => runs.filter((r) => r.win && r.fruits >= f).length / N;
  const need = ok < 0.6 ? ok - 0.10 : 0.5;
  let G = 0;
  for (let f = F; f >= 1; f--) if (w(f) >= need - 1e-12) { G = f; break; }
  if (G < 1) G = 1;
  if (G >= Pmax) G = Pmax - 1;
  const [lo, hi] = BAND[groupOf(n) - 1], mid = (lo + hi) / 2, p0 = Math.max(G + 1, Pmin);
  let P = -1, bestD = Infinity, note = '';
  for (let f = p0; f <= Pmax; f++) { const r = w(f); if (r >= lo - 1e-12 && r <= hi + 1e-12 && Math.abs(r - mid) < bestD) { bestD = Math.abs(r - mid); P = f; } }
  if (P < 0) {
    note = 'P outside the band';
    for (let f = p0; f <= Pmax; f++) { const r = w(f); if (r < 0.03 - 1e-12) continue; const dd = r < lo ? lo - r : r > hi ? r - hi : 0; if (dd < bestD) { bestD = dd; P = f; } }
    if (P < 0) { P = p0; note = 'P under 3%'; }
  }
  // review r1: perfect is at least max(4, 8% of F) above good; G goes down when it must (flagged when it cannot)
  const gapGP = Math.max(4, Math.ceil(0.08 * F - 1e-9));
  if (P - G < gapGP) { G = P - gapGP; if (G < 1) { G = Math.max(1, G); note = (note ? note + '; ' : '') + `P − G under ${gapGP}`; } }
  let hs = forks ? hardShare(runs, P) : null;
  if (forks && hs < HARD_SHARE - 1e-12) {
    let f2 = -1;
    for (let f = P + 1; f <= Pmax; f++) { const r = w(f); if (r < lo - 1e-12) break; if (r <= hi + 1e-12 && hardShare(runs, f) >= HARD_SHARE - 1e-12) { f2 = f; break; } }
    if (f2 > 0) { P = f2; if (P - G < gapGP) G = Math.max(1, P - gapGP); } else note = (note ? note + '; ' : '') + `perfect without the challenging path: ${Math.round(hs * 100)}% of the runs at P took it`;
    hs = hardShare(runs, P);
  }
  return { G, P, ok, wG: w(G), wP: w(P), note, hardShare: hs };
}

// ── the worker: play one level row with a list of bot seeds
if (!isMainThread) {
  const { playBot } = await import('../src/game/ulam/regel/bot.js');
  const { endlessDef } = await import('../src/game/ulam/regel/model.js');
  // how many forks the run passed on the challenging path (a fruit of that path picked)
  const hardOf = (R) => R.course.chunks.reduce((n, c, g) => n + (c.id === 'FK' && R.course.fruits.some((f, i) => f.g === g && f.sub === 2 && R.got[i]) ? 1 : 0), 0);
  parentPort.on('message', (job) => {
    const out = [];
    if (job.endless) {
      for (const day of job.days) { const { R } = playBot(endlessDef(day), { seed: day % 997 + 1, maxSteps: 60 * 60 * 12 }); out.push({ day, metres: Math.floor(R.d) }); }
    } else if (job.clean) {
      const { R } = playBot(job.row, { noise: false });
      const forks = R.course.chunks.map((c, g) => (c.id === 'FK' ? (R.rowDone[g] && R.course.fruits.some((f, i) => f.g === g && f.sub === 2 && R.got[i]) ? 1 : 0) : -1)).filter((x) => x >= 0);
      out.push({ win: R.over === 'win', fruits: R.fruits, stumbles: R.stumbles, F: R.course.F_max, hard: forks.filter((x) => x).length, forks: forks.length });
    } else {
      for (const s of job.seeds) { const { R } = playBot(job.row, { seed: s }); out.push({ win: R.over === 'win', fruits: R.fruits, kind: R.failKind, hard: hardOf(R) }); }
    }
    parentPort.postMessage({ id: job.id, out });
  });
}

// ── the main thread
if (isMainThread && process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const S = +opt('--seeds', 200), JOBS = +opt('--jobs', 4), DAYS = +opt('--days', 30);
  const [a, b] = String(opt('--levels', '1-24')).split('-').map(Number);
  const { BASE } = await import('../src/game/ulam/regel/levels.js');
  const { courseOf } = await import('../src/game/ulam/regel/model.js');
  const workers = Array.from({ length: JOBS }, () => new Worker(fileURLToPath(import.meta.url)));
  let jid = 0; const waiting = new Map();
  for (const w of workers) w.on('message', (m) => { const r = waiting.get(m.id); waiting.delete(m.id); r(m.out); });
  const run = (w, job) => new Promise((res) => { const id = ++jid; waiting.set(id, res); w.postMessage({ ...job, id }); });
  async function playAll(row) {
    const seeds = Array.from({ length: S }, (_, i) => i + 1), parts = workers.map(() => []);
    seeds.forEach((s, i) => parts[i % JOBS].push(s));
    const res = await Promise.all(workers.map((w, i) => run(w, { row, seeds: parts[i] })));
    return res.flat();
  }
  const rowOf = (n, vmax, gap, a = BASE[n - 1].a) => { const B = BASE[n - 1]; return { n, len: B.len, v0: B.v0, vmax, a, u: B.u, chunks: B.chunks, gap, seed: B.seed, double: !!B.double, fkMin: B.fkMin || 0, G: 0, P: 0 }; };
  const levels = [];
  const t0 = Date.now();
  for (let n = a; n <= (b || a); n++) {
    const B = BASE[n - 1], bar = BAR[groupOf(n) - 1];
    let vmax = B.vmax, gap = B.gap, acc = B.a, runs, ok, tries = [], best = null;
    for (let step = 0; ; step++) {
      runs = await playAll(rowOf(n, vmax, gap, acc));
      ok = runs.filter((r) => r.win).length / runs.length;
      tries.push(`${vmax}/${gap}${acc !== B.a ? '/a' + acc : ''}:${Math.round(ok * 100)}%`);
      if (!best || ok > best.ok) best = { vmax, gap, acc, runs, ok };
      if (ok >= bar - 1e-12) break;
      // 1b: vmax and a lowered by 10%, gap +0…+3; after that the best of the tried rows is kept (reported for a fix by hand)
      if (step >= 10) { ({ vmax, gap, acc, runs, ok } = best); break; }
      if (step < 3) vmax = Math.round((vmax - 0.5) * 10) / 10;
      else if (step < 6) gap += 1;
      else { vmax = Math.round(B.vmax * 0.9 * 10) / 10; acc = Math.round(B.a * 0.9 * 1000) / 1000; gap = B.gap + (step - 6); }
    }
    const row = rowOf(n, vmax, gap, acc), course = courseOf(row), F = course.F_max;
    const clean = (await run(workers[0], { clean: true, row }))[0];
    const Pmax = Math.min(F, clean.win ? clean.fruits : F);
    const gp = pickGP(runs, F, n, 1, Pmax, course.forks);
    const fails = {}; for (const r of runs) if (!r.win) fails[r.kind] = (fails[r.kind] || 0) + 1;
    const flags = [];
    if (ok < bar - 1e-12) flags.push('manual: ok under the bar');
    if (gp.note) flags.push(gp.note);
    if (!clean.win || clean.stumbles || clean.fruits < gp.P || clean.hard < clean.forks) flags.push(`noiseless bot: ${clean.win ? 'won' : 'lost'}, ${clean.fruits}/${F}, ${clean.stumbles} stumbles, forks ${clean.hard}/${clean.forks}`);
    const rec = { n, vmax, gap, count: course.chunks.length, F, Fsafe: course.F_safe, forks: course.forks, clean: clean.fruits, G: gp.G, P: gp.P, ...(gp.hardShare != null ? { hardShare: +gp.hardShare.toFixed(3) } : {}), ok: +ok.toFixed(3), wG: +gp.wG.toFixed(3), wP: +gp.wP.toFixed(3), bar, band: BAND[groupOf(n) - 1] };
    if (vmax !== B.vmax) rec.vmax0 = B.vmax;
    if (gap !== B.gap) rec.gap0 = B.gap;
    if (acc !== B.a) { rec.a = acc; rec.a0 = B.a; }
    if (flags.length) rec.flag = flags.join('; ');
    levels.push(rec);
    console.log(`${String(n).padStart(2)}  ok ${(ok * 100).toFixed(1)}% (bar ${bar * 100})  F ${F}  G ${gp.G} (${(gp.wG * 100).toFixed(1)}%)  P ${gp.P} (${(gp.wP * 100).toFixed(1)}%${gp.hardShare != null ? ', hard ' + Math.round(gp.hardShare * 100) + '%' : ''}, band ${BAND[groupOf(n) - 1].map((x) => Math.round(x * 100)).join('–')})  chunks ${course.chunks.length}  [${tries.join(' ')}]  fails ${JSON.stringify(fails)}${rec.flag ? '  ⚠ ' + rec.flag : ''}  ${((Date.now() - t0) / 1000) | 0}s`);
  }
  let endless = null;
  if (!args.includes('--no-endless')) {
    const days = Array.from({ length: DAYS }, (_, i) => 20261201 + i), parts = workers.map(() => []);
    days.forEach((d, i) => parts[i % JOBS].push(d));
    const res = (await Promise.all(workers.map((w, i) => run(w, { endless: true, days: parts[i] })))).flat();
    const m = res.map((r) => r.metres).sort((x, y) => x - y), med = m.length % 2 ? m[m.length >> 1] : (m[m.length / 2 - 1] + m[m.length / 2]) / 2;
    const T0 = round50(med);
    endless = { T0, targets: [1, 1.6, 2.2, 2.8, 3.6].map((k) => round50(k * T0)), median: med, min: m[0], max: m[m.length - 1], runs: m.length };
    console.log('endless', JSON.stringify(endless));
  }
  for (const w of workers) w.terminate();
  if (args.includes('--write')) {
    let prev = null;
    try { const mod = await import('../src/game/ulam/regel/levels.js?' + Date.now()); prev = mod.CAL; } catch (e) { /* */ }
    const all = (prev && prev.levels ? prev.levels.filter((r) => !levels.some((x) => x.n === r.n)) : []).concat(levels).sort((x, y) => x.n - y.n);
    const cal = { seeds: S, levels: all, endless: endless || (prev && prev.endless) || null };
    const body = 'export const CAL = {\n  seeds: ' + cal.seeds + ',\n  levels: [\n' + cal.levels.map((r) => '    ' + JSON.stringify(r).replace(/"(\w+)":/g, '$1: ').replace(/,(?=\S)/g, ', ')).join(',\n') + ',\n  ],\n  endless: ' + (cal.endless ? JSON.stringify(cal.endless).replace(/"(\w+)":/g, '$1: ').replace(/,(?=\S)/g, ', ') : 'null') + ',\n};\n';
    const src = fs.readFileSync(LEVELS_FILE, 'utf8');
    const A = '// ── CAL (written by tools/p148-regel-calibrate.mjs --write) ──\n', Z = '// ── /CAL ──';
    const i = src.indexOf(A), j = src.indexOf(Z);
    if (i < 0 || j < 0) throw new Error('no CAL block');
    fs.writeFileSync(LEVELS_FILE, src.slice(0, i + A.length) + body + src.slice(j));
    console.log('written', LEVELS_FILE);
  }
}
