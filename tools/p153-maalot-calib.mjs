// ── p153 ── tools/p153-maalot-calib.mjs — the calibration of "מרוץ המעלות" (spec gal-4 §3.8, §10.2.1, §10.2.5, §10.2.9).
//   node tools/p153-maalot-calib.mjs [--seeds 30] [--from 1] [--to 30] [--workers N] [--write] [--md docs/brainstorm/build-153/maalot-calib.md]
// The bands:
//   "ok" (a win) for the intermediate bot (threshold 10): chapter א ≥ 85% · ב 60–85% · ג 45–70% · ד 35–60% · ה 25–50%
//   "perfect" for the good bot (threshold 14): 10–40% in every level
//   the level's length for the good bot: 60–120 s (the mean of its runs)
//   the intermediate bot never collects for more than 20 s in a row (the worst of its runs)
// The knob is the rivals' speed (0.80–1.00 of the child's): rival i runs at base − 0.03·i (clamped). Every base from 0.80 to 1.00
// in steps of 0.02 is measured; the one with the smallest miss is kept (the ok band weighs 3, the perfect band 1). A level that
// misses a band at every base is reported (the layout, not the speed, would have to change). Deterministic: bot seeds 1…N.
// --write replaces the CAL block of src/game/ulam/maalot/levels.js; the table is written to the --md file.
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { cpus } from 'node:os';

const LEVELS_URL = new URL('../src/game/ulam/maalot/levels.js', import.meta.url);
const BOT_URL = new URL('../src/game/ulam/maalot/bot.js', import.meta.url);

if (!isMainThread) {
  const { TABLE, LEVELS } = await import(LEVELS_URL.href);
  const { playOut } = await import(BOT_URL.href);
  parentPort.on('message', ({ id, n, spd, prof, seed }) => {
    const L = { ...LEVELS[n - 1], spd };
    const r = playOut(L, prof, seed);
    parentPort.postMessage({ id, won: r.won, grade: r.grade, secs: r.secs, maxCollect: r.maxCollect, stuck: r.stuck });
  });
  void TABLE;
} else {
  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
  const SEEDS = +arg('seeds', 30), FROM = +arg('from', 1), TO = +arg('to', 30), NW = +arg('workers', Math.max(1, cpus().length));
  const WRITE = process.argv.includes('--write'), MD = arg('md', 'docs/brainstorm/build-153/maalot-calib.md');
  const { LEVELS } = await import(LEVELS_URL.href);

  const OK_BAND = [[0.85, 1.0], [0.6, 0.85], [0.45, 0.7], [0.35, 0.6], [0.25, 0.5]];
  const PERF_BAND = [0.1, 0.4], SECS_BAND = [60, 120], COLLECT_MAX = 20;
  const BASES = []; for (let b = 0.8; b <= 1.0001; b += 0.02) BASES.push(Math.round(b * 100) / 100);
  const spdOf = (base, k) => Array.from({ length: k }, (_, i) => Math.round(Math.max(0.8, Math.min(1, base - 0.03 * i)) * 100) / 100);
  const miss = (v, [lo, hi]) => (v < lo ? lo - v : v > hi ? v - hi : 0);
  const pct = (v) => `${Math.round(v * 100)}%`;

  const workers = Array.from({ length: NW }, () => new Worker(new URL(import.meta.url)));
  const waiting = new Map(); let nextId = 0; const queue = []; const idle = [...workers];
  for (const w of workers) w.on('message', (m) => { const f = waiting.get(m.id); waiting.delete(m.id); f(m); idle.push(w); pump(); });
  function pump() { while (idle.length && queue.length) { const w = idle.pop(), job = queue.shift(); w.postMessage(job); } }
  const play = (job) => new Promise((res) => { const id = nextId++; waiting.set(id, res); queue.push({ ...job, id }); pump(); });

  async function measure(n, spd) {
    const seeds = Array.from({ length: SEEDS }, (_, i) => i + 1);
    const [mid, good] = await Promise.all([
      Promise.all(seeds.map((seed) => play({ n, spd, prof: 'mid', seed }))),
      Promise.all(seeds.map((seed) => play({ n, spd, prof: 'good', seed }))),
    ]);
    return {
      ok: mid.filter((r) => r.won).length / SEEDS,
      perfect: good.filter((r) => r.grade === 'perfect').length / SEEDS,
      goodWin: good.filter((r) => r.won).length / SEEDS,
      secs: good.reduce((a, r) => a + r.secs, 0) / SEEDS,
      collect: Math.max(...mid.map((r) => r.maxCollect)),
    };
  }

  const rows = [];
  for (let n = FROM; n <= TO; n++) {
    const L = LEVELS[n - 1], ch = L.ch, k = L.riv.length;
    const okB = OK_BAND[ch - 1];
    let best = null;
    for (const base of BASES) {
      const spd = spdOf(base, k), m = await measure(n, spd);
      const pen = 3 * miss(m.ok, okB) + miss(m.perfect, PERF_BAND) + 0.001 * Math.abs(m.ok - (okB[0] + okB[1]) / 2);
      if (!best || pen < best.pen - 1e-12) best = { base, spd, ...m, pen };
    }
    const pass = { ok: miss(best.ok, okB) === 0, perfect: miss(best.perfect, PERF_BAND) === 0, secs: miss(best.secs, SECS_BAND) === 0, collect: best.collect <= COLLECT_MAX };
    rows.push({ n, ch, name: L.name, riv: L.riv.join(''), floors: L.fl.length, okB, ...best, pass });
    console.log(`${String(n).padStart(2)} ${L.riv.join('').padEnd(3)} spd ${best.spd.join('/')}  ok ${pct(best.ok)} [${pct(okB[0])}–${pct(okB[1])}] ${pass.ok ? '✓' : '✗'}  perfect ${pct(best.perfect)} ${pass.perfect ? '✓' : '✗'}  good-win ${pct(best.goodWin)}  ${best.secs.toFixed(0)} s ${pass.secs ? '✓' : '✗'}  collect ≤ ${best.collect.toFixed(1)} s ${pass.collect ? '✓' : '✗'}`);
  }
  for (const w of workers) w.terminate();

  // the table
  const failed = rows.filter((r) => !r.pass.ok || !r.pass.perfect || !r.pass.secs || !r.pass.collect);
  const md = [
    '# מרוץ המעלות — טבלת הכיול (בנייה 153)',
    '',
    `נוצר אוטומטית ע״י \`node tools/p153-maalot-calib.mjs\` (${SEEDS} זרעים לבוט, לכל מהירות בסיס 0.80–1.00 בקפיצות של 0.02; יריב i רץ ב־בסיס − 0.03·i). הרצועות: §3.8 ו־§10.2.1, §10.2.9 באפיון הגל הרביעי.`,
    '',
    '| שלב | פרק | שם | יריבים | קומות | מהירויות | "רגיל" לבוט הבינוני | רצועה | "מושלם" לבוט הטוב (10–40%) | ניצחון הבוט הטוב | אורך לבוט הטוב (60–120 ש׳) | איסוף רצוף מרבי לבינוני (≤ 20 ש׳) |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|',
    ...rows.map((r) => `| ${r.n} | ${'אבגדה'[r.ch - 1]} | ${r.name} | ${r.riv} | ${r.floors} | ${r.spd.join(' / ')} | ${pct(r.ok)} ${r.pass.ok ? '✓' : '✗'} | ${pct(r.okB[0])}–${pct(r.okB[1])} | ${pct(r.perfect)} ${r.pass.perfect ? '✓' : '✗'} | ${pct(r.goodWin)} | ${r.secs.toFixed(0)} ${r.pass.secs ? '✓' : '✗'} | ${r.collect.toFixed(1)} ${r.pass.collect ? '✓' : '✗'} |`),
    '',
    '## סיכום לפי פרק',
    '',
    '| פרק | "רגיל" ממוצע | רצועה | "מושלם" ממוצע | אורך ממוצע |',
    '|---|---|---|---|---|',
    ...[1, 2, 3, 4, 5].map((c) => { const rs = rows.filter((r) => r.ch === c); if (!rs.length) return null; const av = (f) => rs.reduce((a, r) => a + f(r), 0) / rs.length; return `| ${'אבגדה'[c - 1]} | ${pct(av((r) => r.ok))} | ${pct(OK_BAND[c - 1][0])}–${pct(OK_BAND[c - 1][1])} | ${pct(av((r) => r.perfect))} | ${av((r) => r.secs).toFixed(0)} ש׳ |`; }).filter(Boolean),
    '',
    '## שלבים שלא עוברים',
    '',
    failed.length ? failed.map((r) => `- **שלב ${r.n}** (${r.name}): ${[!r.pass.ok && `"רגיל" ${pct(r.ok)} מחוץ ל־${pct(r.okB[0])}–${pct(r.okB[1])}`, !r.pass.perfect && `"מושלם" ${pct(r.perfect)} מחוץ ל־10–40%`, !r.pass.secs && `אורך ${r.secs.toFixed(0)} ש׳ מחוץ ל־60–120`, !r.pass.collect && `איסוף רצוף ${r.collect.toFixed(1)} ש׳ מעל 20`].filter(Boolean).join('; ')}.`).join('\n') : 'כל השלבים עוברים את כל הרצועות.',
    '',
  ].join('\n');
  if (FROM === 1 && TO === 30) { mkdirSync(dirname(MD), { recursive: true }); writeFileSync(MD, md); console.log('wrote', MD); }
  else console.log(md);

  if (WRITE) {
    const src = readFileSync(LEVELS_URL, 'utf8');
    const old = /export const CAL = \{[\s\S]*?\};\n/.exec(src);
    const prev = {};
    if (old) { try { Object.assign(prev, Function(`return ${old[0].replace('export const CAL = ', '').replace(/;\n$/, '')}`)()); } catch (e) { /* a fresh block */ } }
    for (const r of rows) prev[r.n] = { spd: r.spd, rates: { ok: Math.round(r.ok * 100) / 100, perfect: Math.round(r.perfect * 100) / 100, secs: Math.round(r.secs) } };
    const body = Object.keys(prev).map(Number).sort((a, b) => a - b).map((n) => `  ${n}: { spd: [${prev[n].spd.join(', ')}], rates: { ok: ${prev[n].rates.ok}, perfect: ${prev[n].rates.perfect}, secs: ${prev[n].rates.secs} } },`).join('\n');
    writeFileSync(LEVELS_URL, src.replace(/export const CAL = \{[\s\S]*?\};\n/, `export const CAL = {\n${body}\n};\n`));
    console.log('wrote the CAL block');
  }
}
