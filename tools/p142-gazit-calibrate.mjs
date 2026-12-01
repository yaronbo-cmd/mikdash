// ── u142 ── tools/p142-gazit-calibrate.mjs — calibrates T (and the seed) of the 30 levels of "נדבכי גזית" with the greedy bot
// (spec v4 §4.2): 200 bot seeds, 10% second-best, T = the median; a level the bot wins under 40% moves to seed+30 (the per-level stride: no two levels share a seed).
//   node tools/p142-gazit-calibrate.mjs            print the table
//   node tools/p142-gazit-calibrate.mjs --write    and write the CAL block into src/game/ulam/gazit/levels.js
//   node tools/p142-gazit-calibrate.mjs 1 8 17     only those levels (printing only)
import fs from 'fs';
import { fileURLToPath } from 'url';
import { LEVELS, baseRow } from '../src/game/ulam/gazit/levels.js';
import { calibrate } from '../src/game/ulam/gazit/bot.js';

const args = process.argv.slice(2), write = args.includes('--write');
const only = args.filter((a) => /^\d+$/.test(a)).map(Number);
const out = [];
const t0 = Date.now();
for (let i = 0; i < LEVELS.length; i++) {
  if (only.length && !only.includes(i + 1)) continue;
  const c = calibrate(baseRow(i));
  if (!c) { console.log(`level ${i + 1}: NO SEED in 40 tries — change the layout`); process.exitCode = 1; out[i] = null; continue; }
  out[i] = { seed: c.seed, T: c.T };
  console.log(`level ${String(i + 1).padStart(2)}: seed ${c.seed}  T ${String(c.T).padStart(3)}  bot wins ${(c.rate * 100).toFixed(0)}%  tries ${c.tries}`);
}
console.log(`(${((Date.now() - t0) / 1000).toFixed(1)} s)`);
if (write && !only.length && out.every(Boolean)) {
  const p = fileURLToPath(new URL('../src/game/ulam/gazit/levels.js', import.meta.url));
  const src = fs.readFileSync(p, 'utf8');
  const body = 'export const CAL = [\n' + out.map((c, i) => `  { seed: ${c.seed}, T: ${c.T} },   // ${i + 1}`).join('\n') + '\n];';
  fs.writeFileSync(p, src.replace(/export const CAL = \[[\s\S]*?\];/, body));
  console.log('written: ' + p);
}
