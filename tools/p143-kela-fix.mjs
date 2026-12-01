// ── u143 ── tools/p143-kela-fix.mjs — the level fixer of "קלע המחצבה" (spec gal-2 §2.8: "מבנה שלא עומד או שלב שהבוט לא עומד בו
// בסף מתוקן בידי הקודר: מזיזים את הפריט הבעייתי ב־10 יח' לכל צעד, ומדווחים"). A greedy search, not a rule of the game:
// it tries moving one item (or one stacked group) by ±10, ±20 … units along x, keeps a move only when the level still stands
// (settled and all awake for 300 steps) and the bot does better against the targets (§2.9: the win bar; in 21–24 a "perfect"
// rate of 5–15%), and prints the moves. The moves are then written into levels.js by hand, each with its "moved" comment.
//   node tools/p143-kela-fix.mjs <level> [--seeds 40] [--rounds 3]
import os from 'os';
import { fileURLToPath } from 'url';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { BAR, pickGP, gMaxOf } from '../src/game/ulam/kela/bot.js';

const SELF = fileURLToPath(import.meta.url);
// the groups that move together (a pole stands on what is under it); single items are tried too
const GROUPS = {
  16: [[0, 1, 2], [3]],
  21: [[0], [1], [2, 3, 4], [3], [4], [5]],
  22: [[0, 3], [1, 4], [2, 5]],
  23: [[0], [1, 2], [3, 4], [3], [4], [5]],
  24: [[0, 1, 2, 3, 4], [3, 4], [4], [5], [6], [5, 6]],
};
const xOf = (it) => (it[0] === 'hill' ? 1 : 1);   // (every part takes x as its first argument)
export function moved(items, group, dx) { return items.map((it, i) => (group.includes(i) ? [it[0], it[1] + dx * xOf(it), ...it.slice(2)] : it)); }

async function measure({ n, items, seeds }) {
  const K = await import('../src/game/ulam/kela/model.js');
  const { BASE, levelRow } = await import('../src/game/ulam/kela/levels.js');
  const { playLevel } = await import('../src/game/ulam/kela/bot.js');
  const Matter = (await import('../src/games/vendor/matter.min.js')).default;
  const b = BASE[n - 1];
  // stands? (settled near the layout, and 300 steps with everything awake)
  const row = (add) => ({ ...levelRow(n - 1, { n, add, G: 2, P: 1 }), items });
  const W = K.makeWorld(row(0));
  for (const x of [...W.blocks, ...W.targets]) Matter.Sleeping.set(x, false);
  for (let i = 0; i < 300; i++) K.stepWorld(W);
  const moves = [...W.blocks, ...W.targets].filter((x) => Math.hypot(x.position.x - x.plugin.x0, x.position.y - x.plugin.y0) > 2 || Math.abs(x.angle - x.plugin.a0) > 0.05).length;
  if (moves || W.down) return { n, items, stands: false };
  let best = null;
  for (let add = 0; ; add++) {
    const L = row(add), N = L.ammo.length;
    const res = []; for (let s = 1; s <= seeds; s++) res.push(playLevel(L, { seed: s }));
    const wins = res.filter((r) => r.result === 'win'), w = [0];
    for (let k = 1; k <= N; k++) w[k] = wins.filter((r) => r.thrown <= k).length / seeds;
    const clean = playLevel(L, { noise: false });
    best = { add, N, win: wins.length / seeds, w, clean: clean.result === 'win' };
    if (best.win >= BAR(n) || N >= 6) break;
  }
  const gp = pickGP(best.w, best.N, n, gMaxOf(b, best.N));
  return { n, items, stands: true, ...best, ...gp, wP: best.w[gp.P] };
}
export function cost(r, n) {
  if (!r.stands) return 1e9;
  let c = Math.max(0, BAR(n) - r.win) * 10 + (r.clean ? 0 : 3) + r.add * 0.05;
  if (n >= 21 && n <= 24) c += r.wP < 0.05 ? 0.05 - r.wP : r.wP > 0.15 ? r.wP - 0.15 : 0;
  return c;
}

if (!isMainThread) {
  measure(workerData).then((r) => parentPort.postMessage(r));
} else {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? Number(args[i + 1]) : d; };
  const n = Number(args[0]), seeds = opt('--seeds', 40), rounds = opt('--rounds', 3);
  const { BASE } = await import('../src/game/ulam/kela/levels.js');
  const pool = async (jobs) => {
    const out = new Array(jobs.length); let next = 0;
    await new Promise((done) => {
      let live = 0;
      const spawn = () => {
        if (next >= jobs.length) { if (!live) done(); return; }
        const i = next++; live++;
        const w = new Worker(SELF, { workerData: jobs[i] });
        w.on('message', (r) => { out[i] = r; }); w.on('error', (e) => console.error(e)); w.on('exit', () => { live--; spawn(); });
      };
      for (let k = 0; k < Math.min(4, os.cpus().length); k++) spawn();
    });
    return out;
  };
  let items = BASE[n - 1].items, cur = (await pool([{ n, items, seeds }]))[0], log = [];
  const show = (r) => (r.stands ? `win ${(r.win * 100).toFixed(0)}% N ${r.N} G ${r.G} P ${r.P} wP ${(r.wP * 100).toFixed(0)}% clean ${r.clean ? 'ok' : 'FAIL'} w=[${r.w.slice(1).map((x) => (x * 100).toFixed(0)).join(' ')}]` : 'does not stand');
  console.log(`level ${n} now: ${show(cur)}  cost ${cost(cur, n).toFixed(3)}`);
  const groups = [...(GROUPS[n] || []), ...items.map((_, i) => [i])].filter((g, i, a) => a.findIndex((h) => h.join() === g.join()) === i && !g.every((k) => items[k][0] === 'hill'));
  for (let r = 0; r < rounds && cost(cur, n) > 1e-9; r++) {
    const jobs = [];
    for (const g of groups) for (const dx of [-60, -50, -40, -30, -20, -10, 10, 20, 30, 40, 50, 60]) {
      const it = moved(items, g, dx);
      if (it.some((x) => x[1] < 40 || x[1] > 560)) continue;
      jobs.push({ n, items: it, seeds, g, dx });
    }
    const res = await pool(jobs);
    res.forEach((x, i) => { x.g = jobs[i].g; x.dx = jobs[i].dx; });
    res.sort((a, b) => cost(a, n) - cost(b, n) || Math.abs(a.dx) - Math.abs(b.dx));
    for (const x of res.slice(0, 5)) console.log(`  try items [${x.g}] dx ${x.dx}: ${show(x)} cost ${cost(x, n).toFixed(3)}`);
    const b = res[0];
    if (!b || cost(b, n) >= cost(cur, n)) { console.log('  no better move'); break; }
    items = b.items; cur = b; log.push(`items [${b.g}] by ${b.dx}`);
    console.log(`round ${r + 1}: move items [${b.g}] by ${b.dx} → ${show(b)}`);
  }
  const conf = (await pool([{ n, items, seeds: 100 }]))[0];
  console.log(`level ${n} final (100 seeds): ${show(conf)} cost ${cost(conf, n).toFixed(3)}`);
  console.log('moves: ' + (log.join('; ') || 'none'));
  console.log('items: ' + JSON.stringify(items));
}
