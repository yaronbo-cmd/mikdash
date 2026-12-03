// ── u148 ── tools/p148-shir-calibrate.mjs — calibrates L (strings), s (the speed-up of a verse) and the base tempo of the 24 levels of
// "שיר הלויים" with the scripted bot, and the endless night's daily targets (spec gal-3 §2.9, §2.12.ד). 200 bot seeds (1…200) a level.
//   1. L and "רגיל": L starts at 3. While the "רגיל" rate is under the group's bar (groups 1–2: 85% on the beginner; 3–4: 75%, 5–6:
//      65% on the medium bot), L goes up by 1, up to 5; if still under, the base tempo goes down 4 bpm, up to 3 times (reported).
//      When the rate is over 98% and L > 2, L goes down by 1 (only if the rate is still ≥ the bar).
//   2. s and "מושלם": s from [0.10, 0.125, 0.15, 0.175, 0.20, 0.25] (s does not touch verse 1, so not "רגיל"): the s whose "מושלם"
//      rate (the medium bot in groups 1–4, the skilled in 5–6) is inside the group's band and nearest its middle — 1: 35–65%,
//      2: 30–55%, 3: 25–45%, 4: 15–35%, 5: 10–25%, 6: 5–15%; none inside: the s nearest the band, reported.
//   3. the order: רגיל > טוב > מושלם (the band's bot), and טוב at least 5 points over מושלם; else reported.
//   4. the endless night: 200 runs of the medium bot on 30 day seeds; T0 = the median score rounded to tens;
//      ENDLESS_TARGETS = [T0, 1.6·T0, 2.2·T0, 2.8·T0, 3.6·T0] (rounded to tens).
//   5. the result: the block CAL at the top of src/game/ulam/shir/levels.js, with the rates of all three profiles for every level.
//      A row's `hand: { L?, s?, why }` (put in levels.js by hand) overrides the calibration and survives every re-run.
//   node tools/p148-shir-calibrate.mjs            print the table
//   node tools/p148-shir-calibrate.mjs --write    and write the CAL block
//   node tools/p148-shir-calibrate.mjs 3 17 --seeds 50   only those levels / fewer seeds (printing only)
import fs from 'fs';
import { fileURLToPath } from 'url';
import { S_LIST, groupOf } from '../src/game/ulam/shir/model.js';
import { playLevel, playEndless } from '../src/game/ulam/shir/bot.js';
import { SONGS } from '../src/game/ulam/shir/songs.js';
import { CAL as OLD } from '../src/game/ulam/shir/levels.js';

const FILE = fileURLToPath(new URL('../src/game/ulam/shir/levels.js', import.meta.url));
export const BAR = (g) => (g <= 2 ? 0.85 : g <= 4 ? 0.75 : 0.65);
export const BAND = [null, [0.35, 0.65], [0.30, 0.55], [0.25, 0.45], [0.15, 0.35], [0.10, 0.25], [0.05, 0.15]];
export const OK_BOT = (g) => (g <= 2 ? 'beginner' : 'medium');
export const PERF_BOT = (g) => (g <= 4 ? 'medium' : 'skilled');
/** review round 2: the levels made harder in their chart keep at most the verse speed-up s they had (the difficulty comes from the
 *  splits and the hands, never from a faster scroll) */
export const SCAP = { 1: 0.1, 5: 0.1, 6: 0.1, 17: 0.25, 18: 0.2, 19: 0.175, 21: 0.175 };
const GI = { fail: 0, ok: 1, good: 2, perfect: 3 };

/** the rates of one setting: [≥ ok, ≥ good, perfect] over `seeds` bot seeds */
export function rates(song, cal, profile, seeds = 200) {
  const c = [0, 0, 0, 0];
  for (let s = 1; s <= seeds; s++) c[GI[playLevel(song, cal, { seed: s, profile }).grade]]++;
  return [(c[1] + c[2] + c[3]) / seeds, (c[2] + c[3]) / seeds, c[3] / seeds];
}
export function calibrateLevel(n, seeds = 200) {
  const song = SONGS[n - 1], g = groupOf(n), bar = BAR(g), band = BAND[g], notes = [];
  let L = 3, dbpm = 0, adj = null;
  const okRate = (L2, d = dbpm) => rates(song, { L: L2, s: 0.15, dbpm: d }, OK_BOT(g), seeds)[0];
  let ok = okRate(L);
  while (ok < bar && L < 5) { L++; ok = okRate(L); }
  while (ok < bar && dbpm > -12) { dbpm -= 4; ok = okRate(L); notes.push(`tempo −${-dbpm}`); }
  if (ok < bar) notes.push(`רגיל ${(ok * 100).toFixed(0)}% < ${bar * 100}%`);
  if (ok > 0.98 && L > 2) { const o2 = okRate(L - 1); if (o2 >= bar) { L--; ok = o2; } }
  const mid = (band[0] + band[1]) / 2, dist = (p) => (p < band[0] ? band[0] - p : p > band[1] ? p - band[1] : 0);
  let best = null;
  const tried = [];
  for (const s of S_LIST) {
    if (s > (SCAP[n] ?? 1) + 1e-9) continue;
    const p = rates(song, { L, s, dbpm }, PERF_BOT(g), seeds)[2]; tried.push([s, p]);
    const key = [dist(p), Math.abs(p - mid)];
    if (!best || key[0] < best.key[0] - 1e-12 || (Math.abs(key[0] - best.key[0]) < 1e-12 && key[1] < best.key[1] - 1e-12)) best = { s, p, key };
  }
  // "perfect" still out of its band: try L ± 1 (in [2, 5]) with every s, keeping "רגיל" at its bar (no per-group timing windows)
  if (best.key[0] > 0) {
    for (const L2 of [L - 1, L + 1]) {
      if (L2 < 2 || L2 > 5 || okRate(L2) < bar) continue;
      for (const s2 of S_LIST) {
        if (s2 > (SCAP[n] ?? 1) + 1e-9) continue;
        const p = rates(song, { L: L2, s: s2, dbpm }, PERF_BOT(g), seeds)[2]; tried.push([s2, p, L2]);
        const key = [dist(p), Math.abs(p - mid)];
        if (key[0] < best.key[0] - 1e-12 || (Math.abs(key[0] - best.key[0]) < 1e-12 && key[1] < best.key[1] - 1e-12)) best = { s: s2, p, key, L: L2 };
      }
    }
    if (best.L) { adj = `L ${L}→${best.L} for מושלם`; L = best.L; }
  }
  let s = best.s;
  const old = OLD.find((r) => r.n === n), hand = old && old.hand;
  if (hand) { if (hand.L) L = hand.L; if (hand.s) s = hand.s; if (hand.dbpm != null) dbpm = hand.dbpm; }
  const cal = { L, s, dbpm };
  const R = { b: rates(song, cal, 'beginner', seeds), m: rates(song, cal, 'medium', seeds), s: rates(song, cal, 'skilled', seeds) };
  const pr = R[PERF_BOT(g)[0]];
  if (dist(pr[2]) > 0) notes.push(`מושלם ${(pr[2] * 100).toFixed(0)}% מחוץ ל־${Math.round(band[0] * 100)}–${Math.round(band[1] * 100)}%`);
  if (!(pr[0] > pr[1] && pr[1] > pr[2] && pr[1] >= pr[2] + 0.05)) notes.push('סדר');
  return { n, L, s, dbpm, R, notes, tried, hand, adj };
}
export function calibrateEndless(seeds = 200, days = 30) {
  const sc = [];
  for (let i = 0; i < seeds; i++) { const day = 20261201 + (i % days) * 7919; sc.push(playEndless(day, SONGS, { seed: i + 1, profile: 'medium' }).score); }
  sc.sort((a, b) => a - b);
  const med = sc.length % 2 ? sc[sc.length >> 1] : (sc[sc.length / 2 - 1] + sc[sc.length / 2]) / 2;
  const T0 = Math.max(10, Math.round(med / 10) * 10);
  return { T0, med, targets: [1, 1.6, 2.2, 2.8, 3.6].map((k) => Math.round((k * T0) / 10) * 10), min: sc[0], max: sc[sc.length - 1] };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2), write = args.includes('--write');
  const si = args.indexOf('--seeds'), seeds = si >= 0 ? Number(args[si + 1]) : 200;
  const only = args.filter((a, i) => /^\d+$/.test(a) && args[i - 1] !== '--seeds').map(Number);
  const t0 = Date.now(), rows = [];
  const pc = (x) => String(Math.round(x * 100)).padStart(3) + '%';
  for (let n = 1; n <= 24; n++) {
    if (only.length && !only.includes(n)) continue;
    const r = calibrateLevel(n, seeds); rows.push(r);
    const g = groupOf(n);
    console.log(`level ${String(n).padStart(2)} (g${g}) L ${r.L} s ${r.s.toFixed(3)} bpm ${SONGS[n - 1].bpm + r.dbpm}${r.dbpm ? ` (${r.dbpm})` : '     '}  beginner ${r.R.b.map(pc).join('')}  medium ${r.R.m.map(pc).join('')}  skilled ${r.R.s.map(pc).join('')}  [${OK_BOT(g)[0]}/${PERF_BOT(g)[0]}]${r.adj ? '  · ' + r.adj : ''}${r.notes.length ? '  ✗ ' + r.notes.join('; ') : ''}`);
  }
  const E = only.length ? null : calibrateEndless(seeds);
  if (E) console.log(`endless: median ${E.med} (min ${E.min}, max ${E.max}) → T0 ${E.T0} → ENDLESS_TARGETS.shir = [${E.targets.join(', ')}]`);
  console.log(`(${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  if (write && !only.length && seeds === 200) {
    const src = fs.readFileSync(FILE, 'utf8');
    const a = src.indexOf('// ── CAL'), b = src.indexOf('// ── /CAL ──');
    const r2 = (x) => Math.round(x * 100);
    const lines = rows.map((r) => `  { n: ${r.n}, L: ${r.L}, s: ${r.s}, dbpm: ${r.dbpm}, rates: { b: [${r.R.b.map(r2).join(', ')}], m: [${r.R.m.map(r2).join(', ')}], s: [${r.R.s.map(r2).join(', ')}] }${r.notes.length ? `, flag: ${JSON.stringify(r.notes.join('; '))}` : ''}${r.hand ? `, hand: ${JSON.stringify(r.hand)}` : ''} },`);
    const block = `// ── CAL (written by tools/p148-shir-calibrate.mjs --write) ──
// rates: [רגיל, טוב, מושלם] in % of 200 bot runs, b beginner · m medium · s skilled (§2.12.ד); "רגיל" is measured on the beginner in
// groups 1–2 and on the medium bot in 3–6, "מושלם" on the medium in 1–4 and on the skilled in 5–6. flag = out of the spec's targets.
export const CAL = [
${lines.join('\n')}
];
// the endless night (§2.9.4): the medium bot's median over 200 runs on 30 day seeds = ${E.med} → T0 ${E.T0} (min ${E.min}, max ${E.max}).
// Copied by hand into the hall's model.js as ENDLESS_TARGETS.shir (spec §1.3).
export const ENDLESS_TARGETS = [${E.targets.join(', ')}];
`;
    fs.writeFileSync(FILE, src.slice(0, a) + block + src.slice(b));
    console.log('wrote the CAL block of', FILE);
  }
}
