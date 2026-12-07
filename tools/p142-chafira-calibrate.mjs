// ── u142 ── tools/p142-chafira-calibrate.mjs — the dig sites' B / Q / P (spec §6.1): for every site and EVERY legal opening cell,
// the board the generator gives from the site's seed, and the logic solver's strike count on it; the median over the opening
// cells; P = median + 2, Q = + 6, B = + 12. Prints the CAL line to paste into src/game/ulam/chafira/sites.js.
//   node tools/p142-chafira-calibrate.mjs [--write]   (--write replaces the CAL line in sites.js)
import fs from 'fs';
import { SITES, TARGET } from '../src/game/ulam/chafira/sites.js';
import { generate, legalFirsts } from '../src/game/ulam/chafira/model.js';

const cal = {};
for (const s of SITES) {
  const xs = [], ks = [];
  for (const f of legalFirsts(s)) {
    const g = generate(s, s.seed, f);
    if (!g) { console.error(`site ${s.n}: no board from cell ${f}`); process.exitCode = 1; continue; }
    xs.push(g.strikes); ks.push(g.k);
  }
  xs.sort((a, b) => a - b);
  const m = xs.length % 2 ? xs[(xs.length - 1) / 2] : Math.round((xs[xs.length / 2 - 1] + xs[xs.length / 2]) / 2);
  cal[s.n] = [m, m + 12, m + 6, m + 2];
  const t = TARGET[s.n];
  console.log(`site ${s.n} ${s.cols}x${s.rows}: openings ${xs.length}, solver strikes min ${xs[0]} median ${m} max ${xs[xs.length - 1]}, seeds tried max ${Math.max(...ks) + 1} → B/Q/P ${m + 12}/${m + 6}/${m + 2} (target ${t.join('/')})`);
}
const line = `export const CAL = { ${Object.entries(cal).map(([n, v]) => `${n}: [${v.join(', ')}]`).join(', ')} };`;
console.log(line);
if (process.argv.includes('--write')) {
  const p = new URL('../src/game/ulam/chafira/sites.js', import.meta.url);
  const src = fs.readFileSync(p, 'utf8').replace(/^export const CAL = .*$/m, line);
  fs.writeFileSync(p, src); console.log('written');
}
