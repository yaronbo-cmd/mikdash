// finds the addresses of the approved house models (koma 110, chatzer 111, chanut 112) once; prints the rows of world/ktovot.js BATIM.models
//   node tools/batim-ktovot.mjs            (rows) · node tools/batim-ktovot.mjs check  (tests the whole plan, prints counts)
import { build } from 'esbuild';
import fs from 'fs';
import os from 'os';
import path from 'path';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'batim-')), out = path.join(dir, 'b.mjs');
await build({ stdin: { contents: "export { plan, ground, HOUSES } from './src/batim.js'; export { BATIM } from './src/game/world/ktovot.js'; export { CITY_PLAN } from './src/city.js';", resolveDir: process.cwd() }, bundle: true, format: 'esm', outfile: out, loader: { '.glb': 'empty', '.webp': 'empty', '.png': 'empty', '.jpg': 'empty', '.mp3': 'empty' }, logLevel: 'error' });
globalThis.location = { search: '', hash: '' };
const { plan, ground, BATIM, CITY_PLAN: C } = await import(out);
if (process.argv[2] === 'check') {
  const L = plan(C), n = {}; for (const q of L) n[q.model || q.key] = (n[q.model || q.key] || 0) + 1; console.log(L.length, JSON.stringify(n));
  let bad = 0; for (const q of L) { const c = Math.cos(q.ang), s = Math.sin(q.ang); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const g = ground(q.x + u * q.hw * c + v * q.hd * s, q.z - u * q.hw * s + v * q.hd * c); if (g < q.y - 17 * q.sy || g > q.y + q.H - 3) bad++; } } console.log('corners in the air or under the ground:', bad);
} else {
  const L = plan(C, { seed: BATIM.seed, models: [] }), rows = [], used = [];
  const flat = (q) => { const c = Math.cos(q.ang), s = Math.sin(q.ang), h = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1]].map(([u, v]) => ground(q.x + u * q.hw * c + v * q.hd * s, q.z - u * q.hw * s + v * q.hd * c)); return [Math.max(...h) - Math.min(...h), h[4] - Math.min(...h)]; };
  const say = (m, q, u, w, d, h) => { const c = Math.cos(q.ang), s = Math.sin(q.ang), v = q.hd - d / 2; rows.push([m, +(q.x + u * c + v * s).toFixed(1), +(q.z - u * s + v * c).toFixed(1), +q.ang.toFixed(3), w, d, h]); };
  const near = L.map((q) => ({ q, d: Math.min(C.distMount(q.x, q.z), ...C.STEPPED.map(([x, z]) => Math.hypot(x - q.x, z - q.z) * 1.2)) })).filter((o) => o.d < 330 && !o.q.model).sort((a, b) => a.d - b.d), cnt = { koma: 0, chatzer: 0, chanut: 0 };
  for (const { q } of near) {
    const [df] = flat(q), W = q.hw * 2, D = q.hd * 2; if (df > 3.4 || q.key === 'man') continue; if (used.some((o) => Math.hypot(o.x - q.x, o.z - q.z) < 27)) continue;
    const m = q.key === 'shops' || q.key === 'row' ? 'chanut' : q.key === 'court' || q.key === 'vault' ? 'chatzer' : 'koma'; if (cnt[m] >= { koma: 34, chatzer: 30, chanut: 16 }[m]) continue; cnt[m]++; used.push(q);
    if (m === 'chanut') { const n = Math.floor(W / 7.2), w = +(W / n - 0.1).toFixed(1); for (let i = 0; i < n; i++) say(m, q, -W / 2 + (i + 0.5) * W / n, w, 7.2, +(8.2 + (i % 2) * 0.5).toFixed(1)); }
    else if (m === 'koma') say(m, q, 0, +Math.min(W, 18.5).toFixed(1), +Math.min(D, 15.5).toFixed(1), 13.2); else say(m, q, 0, +Math.min(W, 21).toFixed(1), +Math.min(D, 14).toFixed(1), 7.4);
  }
  console.log(rows.map((q) => "    ['" + q[0] + "', " + q.slice(1).join(', ') + '],').join('\n')); console.error(JSON.stringify(cnt), rows.length);
}
fs.rmSync(dir, { recursive: true });
