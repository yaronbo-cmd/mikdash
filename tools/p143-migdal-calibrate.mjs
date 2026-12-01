// ── u143 ── tools/p143-migdal-calibrate.mjs — the calibration of "מגדל הנדבכים" (spec gal-2 §3.7) with the scripted bot.
//   node tools/p143-migdal-calibrate.mjs [--write] [--seeds 200] [--levels 1-30] [--jobs 4] [--json out.json]
// Every level is played by the bot (migdal/bot.js) with bot seeds 1…S (S = 200), in the real physics, from the level's seed.
//  1. race: the rate of runs that reach the flag within N stones. Under the group's bar (levels 1–12: 80%, others 70%) H goes down
//     one cell, and again. Then G = the median of the stones used in the runs that reached the flag and P = the 10th percentile
//     (both rounded up; P = G − 1 when they are equal).
//  2. puzzle and survival: K moves by one at a time until the rate of "ok" is at the bar and the rate of "perfect" is inside the
//     group's band (1: 30–60%; 2: 20–45%; 3: 15–35%; 4: 10–25%; 5: 5–15%). When both cannot hold, the bar wins, and it is reported.
//  3. a seed the bot cannot bring to the bar after 5 changes is replaced (seed + 30, as in gazit), from the table's numbers again.
// The results go into the CAL block of src/game/ulam/migdal/levels.js (--write). The rates are kept with each level (the daily
// challenge's check reads them).
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..');
const LEVELS_FILE = path.join(ROOT, 'src/game/ulam/migdal/levels.js');

export const BAND = [[0.30, 0.60], [0.20, 0.45], [0.15, 0.35], [0.10, 0.25], [0.05, 0.15]];
export const groupOf = (n) => Math.floor((n - 1) / 6);           // 0…4
export const barOf = (n) => (groupOf(n) <= 1 ? 0.8 : 0.7);

if (!isMainThread) {
  const { makeGame, playOut } = await import('../src/game/ulam/migdal/model.js');
  const { makeBot } = await import('../src/game/ulam/migdal/bot.js');
  parentPort.on('message', ({ id, def, seeds }) => {
    const out = [];
    for (const s of seeds) {
      const g = playOut(makeGame(def), makeBot(s));
      out.push({ s, won: g.status === 'won', used: g.used, lives: g.lives, forced: g.forced, steps: g.step });
    }
    parentPort.postMessage({ id, out });
  });
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const S = +opt('--seeds', 200), JOBS = +opt('--jobs', 4), WRITE = args.includes('--write'), JSON_OUT = opt('--json', null);
  const [a, b] = String(opt('--levels', '1-30')).split('-').map(Number);
  const { TABLE } = await import('../src/game/ulam/migdal/levels.js');
  const pool = Array.from({ length: JOBS }, () => new Worker(fileURLToPath(import.meta.url)));
  let nextId = 0; const waiting = new Map();
  for (const w of pool) w.on('message', ({ id, out }) => { const f = waiting.get(id); waiting.delete(id); f(out); });
  const runAll = async (def) => {
    const seeds = Array.from({ length: S }, (_, k) => k + 1);
    const parts = pool.map((w, j) => seeds.filter((_, k) => k % JOBS === j));
    const res = await Promise.all(parts.map((p, j) => new Promise((r) => { const id = nextId++; waiting.set(id, r); pool[j].postMessage({ id, def, seeds: p }); })));
    return res.flat().sort((x, y) => x.s - y.s);
  };
  const t0 = Date.now();
  const CAL = [], report = [];
  let old = [];
  try { old = (await import('../src/game/ulam/migdal/levels.js')).CAL || []; } catch (e) { /* */ }
  for (let n = 1; n <= 30; n++) {
    const T = TABLE[n - 1];
    if (n < a || n > b) { CAL.push(old[n - 1] || null); continue; }
    const r = T.mode === 'race' ? await calRace(T, runAll) : await calCount(T, runAll);
    CAL.push(r.cal); report.push({ n, mode: T.mode, ...r.cal, tries: r.tries });
    console.log(`level ${String(n).padStart(2)} ${T.mode.padEnd(8)} ${JSON.stringify(r.cal)}  (${r.tries.map((x) => x.label).join(' → ')})  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  for (const w of pool) w.terminate();
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(report, null, 1));
  if (WRITE) {
    const src = fs.readFileSync(LEVELS_FILE, 'utf8');
    const lines = CAL.map((c, k) => `  ${c ? JSON.stringify(c).replace(/"(\w+)":/g, '$1: ').replace(/,(?=\w)/g, ', ') : 'null'},   // ${k + 1}`);
    const block = `// ── CAL (written by tools/p143-migdal-calibrate.mjs --write) ──\n// bot seeds 1…${S}; written ${new Date().toISOString().slice(0, 10)}\nexport const CAL = [\n${lines.join('\n')}\n];\n// ── /CAL ──`;
    const out = src.replace(/\/\/ ── CAL \(written[\s\S]*?\/\/ ── \/CAL ──/, block);
    if (out === src) throw new Error('CAL block not found');
    fs.writeFileSync(LEVELS_FILE, out);
    console.log('CAL written to', LEVELS_FILE);
  }
  console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

const pct = (xs, q) => { const s = xs.slice().sort((x, y) => x - y); if (!s.length) return NaN; const i = (s.length - 1) * q, lo = Math.floor(i), hi = Math.ceil(i); return s[lo] + (s[hi] - s[lo]) * (i - lo); };
const r3 = (x) => Math.round(x * 1000) / 1000;

async function calRace(T, runAll) {
  const tries = [];
  for (let sw = 0; sw < 4; sw++) {
    const seed = T.seed + 30 * sw;
    let H = T.H;
    for (let ch = 0; ch <= 5; ch++) {
      const def = { ...T, seed, H, lives: 3, G: 0, P: 0 };
      const res = await runAll(def);
      const won = res.filter((x) => x.won), rate = won.length / res.length;
      tries.push({ label: `seed ${seed} H ${H}: ${(rate * 100).toFixed(0)}%` });
      if (rate >= barOf(T.n)) {
        const used = won.map((x) => x.used);
        const G = Math.min(T.N, Math.ceil(pct(used, 0.5) - 1e-9));
        let P = Math.ceil(pct(used, 0.1) - 1e-9); if (P >= G) P = G - 1; P = Math.max(1, P);
        let G2 = G;
        // (decision, reported: a P that no bot run reaches would make "perfect" impossible — e.g. a flag 6 cells up that the bot
        // reaches in 3 stones gives G 3 and P 2, and no two stones of the sequence reach it. Then P = the fewest stones any run
        // needed, and G at least P + 1.)
        let pNote = '';
        if (!used.some((u) => u <= P)) { P = Math.min(...used); if (G2 <= P) G2 = Math.min(T.N, P + 1); pNote = 'P raised to the fewest stones the bot needed'; }
        const good = won.filter((x) => x.used <= G2).length / res.length, perfect = won.filter((x) => x.used <= P).length / res.length;
        const cal = { seed, H, G: G2, P, rates: { ok: r3(rate), good: r3(good), perfect: r3(perfect) } };
        const notes = [seed !== T.seed ? 'seed+30' : '', H !== T.H ? `H ${T.H}→${H}` : '', pNote].filter(Boolean);
        if (notes.length) cal.note = notes.join('; ');
        return { cal, tries };
      }
      if (ch < 5) H -= 1;
    }
  }
  throw new Error(`level ${T.n}: no seed reaches the bar`);
}

async function calCount(T, runAll) {
  const tries = [];
  const bar = barOf(T.n), [bl, bh] = BAND[groupOf(T.n)];
  let bestFallback = null;
  for (let sw = 0; sw < 4; sw++) {
    const seed = T.seed + 30 * sw;
    const memo = new Map();
    const evalK = async (K) => {
      if (memo.has(K)) return memo.get(K);
      const res = await runAll({ ...T, seed, K, lives: 3 });
      const ok = res.filter((x) => x.won).length / res.length;
      const good = res.filter((x) => x.won && x.lives >= 2).length / res.length;
      const perfect = res.filter((x) => x.won && x.lives >= 3).length / res.length;
      const v = { K, ok, good, perfect }; memo.set(K, v);
      tries.push({ label: `seed ${seed} K ${K}: ok ${(ok * 100).toFixed(0)}% perfect ${(perfect * 100).toFixed(0)}%` });
      return v;
    };
    let K = T.K, changes = 0;
    while (true) {
      const v = await evalK(K);
      const inBand = v.perfect >= bl - 1e-9 && v.perfect <= bh + 1e-9;
      if (v.ok >= bar && inBand) return { cal: mk(seed, v, T), tries };
      if (changes >= 5) break;
      let nk;
      if (v.ok < bar) nk = K - 1;                 // the bar first
      else if (v.perfect > bh) nk = K + 1;        // too easy a perfect: one more stone
      else nk = K - 1;                            // too hard a perfect: one stone less
      if (nk < 1) break;
      if (memo.has(nk)) {                         // a step back to a K already tried: both cannot hold
        const w = memo.get(nk);
        if (v.ok >= bar && !(w.ok >= bar)) break;  // (the bar wins: stay)
        if (w.ok >= bar && !(v.ok >= bar)) { K = nk; break; }
        break;
      }
      K = nk; changes++;
    }
    // the best K with the bar held (the closest perfect to the band) — the bar wins over the band, reported
    const ok = [...memo.values()].filter((v) => v.ok >= bar);
    if (ok.length) {
      const dist = (v) => (v.perfect < bl ? bl - v.perfect : v.perfect > bh ? v.perfect - bh : 0);
      ok.sort((x, y) => dist(x) - dist(y) || y.K - x.K);
      const c = mk(seed, ok[0], T); c.note = (c.note ? c.note + '; ' : '') + 'perfect outside the band (the ok bar wins)';
      return { cal: c, tries };
    }
    if (!bestFallback) bestFallback = [...memo.values()].sort((x, y) => y.ok - x.ok)[0];
  }
  // (decision, reported: no seed reaches the bar within 5 changes — the table's seed again, K lowered further until it does)
  for (let K = T.K - 6; K >= 1; K--) {
    const res = await runAll({ ...T, seed: T.seed, K, lives: 3 });
    const ok = res.filter((x) => x.won).length / res.length;
    const good = res.filter((x) => x.won && x.lives >= 2).length / res.length;
    const perfect = res.filter((x) => x.won && x.lives >= 3).length / res.length;
    tries.push({ label: `seed ${T.seed} K ${K}: ok ${(ok * 100).toFixed(0)}% perfect ${(perfect * 100).toFixed(0)}%` });
    if (ok >= bar) {
      const inBand = perfect >= bl - 1e-9 && perfect <= bh + 1e-9;
      const c = mk(T.seed, { K, ok, good, perfect }, T); c.note += `; no seed held the bar within 5 changes: K lowered further${inBand ? '' : '; perfect outside the band'}`;
      return { cal: c, tries };
    }
  }
  throw new Error(`level ${T.n}: no seed reaches the bar (best ${JSON.stringify(bestFallback)})`);
}
function mk(seed, v, T) {
  const c = { seed, K: v.K, rates: { ok: r3(v.ok), good: r3(v.good), perfect: r3(v.perfect) } };
  if (seed !== T.seed) c.note = 'seed+30';
  if (v.K !== T.K) c.note = (c.note ? c.note + '; ' : '') + `K ${T.K}→${v.K}`;
  return c;
}

if (isMainThread) await main();
