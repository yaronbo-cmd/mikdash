// ── u143 ── tools/p143-kela-calibrate.mjs — calibrates N, G and P of the 25 levels of "קלע המחצבה" with the scripted bot
// (spec gal-2 §2.9): 100 bot seeds (1…100) a level; w(k) = the share of runs won with k stones or fewer.
//   1. N: while the win rate is under the group's bar (levels 1–8: 85%, 9–16: 75%, 17–24: 70%), add 'R' to the end, up to N = 6.
//   2. G = the smallest k with w(k) ≥ 50% (none: G = N).
//   3. P = the smallest k < G with w(k) inside the group's "perfect" band (1: 30–60% · 2: 25–50% · 3: 20–40% · 4: 15–30% ·
//      5: 10–20% · 6: 5–15%); else the k < G whose w(k) is nearest the band's middle and not under 3% (a tie: the smaller);
//      G = 1 → P = 1, G = 2. Level 25 (Goliath) is fixed (N 5, G 3, P 1): measured, not calibrated.
//   A level row may carry `hand: { G: 'N-1', why }` (levels.js, the integration of build 143): G is then capped at N − 1 (a
//   calibrated G = N would make "good" mean the same as "ok"), P is picked below it by the same rules; it survives every re-run.
//   ── u143 review 1 (K5) ── `hand: { P: 'G', G: 'G+1' }` (levels where the bot never reached "מושלם"): P = the calibrated G, G = G + 1;
//   when G + 1 would pass N, one more 'R' is added (bot.js gpOf).
//   node tools/p143-kela-calibrate.mjs                 print the table (4 workers)
//   node tools/p143-kela-calibrate.mjs --write         and write the CAL block into src/game/ulam/kela/levels.js
//   node tools/p143-kela-calibrate.mjs 3 17 --seeds 40 only those levels / fewer seeds (printing only)
//   node tools/p143-kela-calibrate.mjs 21 22 --write  re-calibrate those levels (100 seeds) and replace only their CAL rows
import fs from 'fs';
import os from 'os';
import { fileURLToPath } from 'url';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';

const SELF = fileURLToPath(import.meta.url);
import { BAR, pickGP, gMaxOf, gpOf, shiftOf } from '../src/game/ulam/kela/bot.js';
async function work({ n, seeds }) {
  const { levelRow, BASE } = await import('../src/game/ulam/kela/levels.js');
  const { playLevel } = await import('../src/game/ulam/kela/bot.js');
  const out = { n, tries: [] };
  for (let add = 0; ; add++) {
    const L = levelRow(n - 1, { n, add, G: 2, P: 1 });
    const res = [];
    for (let s = 1; s <= seeds; s++) res.push(playLevel(L, { seed: s, noise: true }));
    const wins = res.filter((r) => r.result === 'win');
    const N = L.ammo.length, w = [0];
    for (let k = 1; k <= N; k++) w[k] = wins.filter((r) => r.thrown <= k).length / seeds;
    const clean = playLevel(L, { noise: false });
    out.tries.push({ add, N, win: wins.length / seeds, w, clean: clean.result === 'win' ? clean.thrown : 0 });
    // ── u143 review 1 (K5) ── a row with hand { P: 'G', G: 'G+1' } needs G + 1 ≤ N: one more 'R' when it would pass N
    const needMore = shiftOf(BASE[n - 1]) && pickGP(w, N, n, gMaxOf(BASE[n - 1], N)).G + 1 > N;
    if (L.goliath || ((wins.length / seeds >= BAR(n)) && !needMore) || N >= 6) break;
  }
  return out;
}

if (!isMainThread) {
  work(workerData).then((r) => parentPort.postMessage(r));
} else {
  const args = process.argv.slice(2), write = args.includes('--write');
  const si = args.indexOf('--seeds'), seeds = si >= 0 ? Number(args[si + 1]) : 100;
  const only = args.filter((a, i) => /^\d+$/.test(a) && args[i - 1] !== '--seeds').map(Number);
  const jobs = [];
  for (let n = 1; n <= 25; n++) if (!only.length || only.includes(n)) jobs.push(n);
  const t0 = Date.now(), res = {};
  const nw = Math.max(1, Math.min(os.cpus().length, 4));
  let next = 0;
  await new Promise((done) => {
    let live = 0;
    const spawn = () => {
      if (next >= jobs.length) { if (!live) done(); return; }
      const n = jobs[next++]; live++;
      const w = new Worker(SELF, { workerData: { n, seeds } });
      w.on('message', (r) => { res[n] = r; });
      w.on('error', (e) => { console.error('level', n, e); });
      w.on('exit', () => { live--; spawn(); });
    };
    for (let i = 0; i < nw; i++) spawn();
  });
  const { BASE } = await import('../src/game/ulam/kela/levels.js');
  const cal = [];
  let bad = 0;
  const pct = (x) => (x * 100).toFixed(0).padStart(3) + '%';
  for (const n of jobs) {
    const r = res[n]; if (!r) { console.log(`level ${n}: no result`); bad++; continue; }
    const t = r.tries[r.tries.length - 1];
    const fixed = BASE[n - 1].fixed;
    const gp = fixed ? { G: fixed.G, P: fixed.P, how: 'fixed' } : gpOf(BASE[n - 1], t.w, t.N, n);
    const ok = fixed || t.win >= BAR(n);
    if (!ok) bad++;
    const row = { n, add: t.add, N: t.N, G: gp.G, P: gp.P, win: +t.win.toFixed(2), wG: +t.w[gp.G].toFixed(2), wP: +t.w[gp.P].toFixed(2), w: t.w.slice(1).map((x) => +x.toFixed(2)) };
    cal.push(row);
    console.log(`level ${String(n).padStart(2)} ${BASE[n - 1].name.padEnd(14)} N ${t.N}${t.add ? ` (+${t.add} R)` : '      '} G ${gp.G} P ${gp.P} (${gp.how.padEnd(7)})  win ${pct(t.win)}  w(G) ${pct(t.w[gp.G])}  w(P) ${pct(t.w[gp.P])}  w=[${t.w.slice(1).map((x) => (x * 100).toFixed(0)).join(' ')}]  clean ${t.clean || 'FAIL'}${ok ? '' : '  ✗ UNDER THE BAR: fix the level (§2.8)'}`);
    if (r.tries.length > 1) console.log('           tries: ' + r.tries.map((q) => `N ${q.N}: ${pct(q.win)}`).join(' · '));
  }
  console.log(`(${seeds} seeds, ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  if (write && seeds === 100) {
    const p = fileURLToPath(new URL('../src/game/ulam/kela/levels.js', import.meta.url));
    const src = fs.readFileSync(p, 'utf8');
    // only some levels: their rows replace the stored ones, the rest stay as written
    let all = cal;
    if (only.length) { const { CAL: old } = await import('../src/game/ulam/kela/levels.js'); all = old.map((c) => cal.find((x) => x.n === c.n) || c); }
    const body = 'export const CAL = [\n' + all.map((c) => `  { n: ${c.n}, add: ${c.add}, N: ${c.N}, G: ${c.G}, P: ${c.P}, win: ${c.win}, wG: ${c.wG}, wP: ${c.wP}, w: [${c.w.join(', ')}] },`).join('\n') + '\n];';
    fs.writeFileSync(p, src.replace(/export const CAL = \[[\s\S]*?\];/, body));
    console.log('written: ' + p + (bad ? ` (${bad} level(s) under the bar)` : ''));
  }
  if (bad) process.exitCode = 1;
}
