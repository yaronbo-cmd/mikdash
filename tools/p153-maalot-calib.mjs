// ── p153 ── tools/p153-maalot-calib.mjs — the calibration of "מרוץ המעלות" (spec gal-4 §3.8, §10.2.1, §10.2.5, §10.2.9;
// rule-67 round 1: the rivals per level, not the grade).
//   node tools/p153-maalot-calib.mjs [--seeds 30] [--from 1] [--to 30] [--workers N] [--search] [--passes 3] [--write]
//                                    [--check 30] [--md docs/brainstorm/build-153/maalot-calib.md]
// The bands:
//   "ok" (a win) for the intermediate bot (threshold 10): chapter א ≥ 85% · ב 60–85% · ג 45–70% · ד 35–60% · ה 25–50%
//   "perfect" for the good bot (threshold 14): 10–40% in every level (the 5-step rule of §10.2.5 itself is never touched)
//   the level's length for the good bot: 60–120 s (the mean of its runs; levels 1–3 may be short, ≥ 45 s)
//   the intermediate bot never collects for more than 20 s in a row (the worst of its runs)
// The knobs, per level and per rival (written to the CAL block of levels.js): its speed (0.80–1.00 of the child's) and its
// collecting threshold (6–20; the type keeps its behaviour: A the nearest stair, S the shortcuts, G builds and takes back).
// Without --search the CAL block is only measured (the table). With --search every level is searched by coordinate descent
// from its current CAL row and from a few plain starts: one rival's speed or threshold changed at a time, the best kept, for
// --passes rounds. The miss: the ok band + the perfect band (each kept 2 points inside its edges, against seed noise), then a
// little for the length and the collecting; a band that is missed at all costs 0.15 more (one band whole beats two half-missed). Deterministic: bot seeds 1…N; --check M re-measures the result on seeds N+1…N+M
// (fresh seeds, to see the overfit) and puts it in the table.
// --write replaces the CAL block of src/game/ulam/maalot/levels.js; the table is written to the --md file.
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { cpus } from 'node:os';

const LEVELS_URL = new URL('../src/game/ulam/maalot/levels.js', import.meta.url);
const BOT_URL = new URL('../src/game/ulam/maalot/bot.js', import.meta.url);

if (!isMainThread) {
  const { LEVELS } = await import(LEVELS_URL.href);
  const { playOut } = await import(BOT_URL.href);
  parentPort.on('message', ({ id, n, spd, thr, prof, seed }) => {
    const L = { ...LEVELS[n - 1], spd, rp: thr.map((t) => ({ thr: t })) };
    const r = playOut(L, prof, seed);
    parentPort.postMessage({ id, won: r.won, grade: r.grade, secs: r.secs, maxCollect: r.maxCollect, stuck: r.stuck });
  });
} else {
  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
  const SEEDS = +arg('seeds', 30), FROM = +arg('from', 1), TO = +arg('to', 30), NW = +arg('workers', Math.max(1, cpus().length));
  const SEARCH = process.argv.includes('--search'), PASSES = +arg('passes', 3), CHECK = +arg('check', 0);
  const WRITE = process.argv.includes('--write'), MD = arg('md', 'docs/brainstorm/build-153/maalot-calib.md');
  const { LEVELS, CAL } = await import(LEVELS_URL.href);
  const { TYPES } = await import(new URL('../src/game/ulam/maalot/rivals.js', import.meta.url).href);

  const OK_BAND = [[0.85, 1.0], [0.6, 0.85], [0.45, 0.7], [0.35, 0.6], [0.25, 0.5]];
  const PERF_BAND = [0.1, 0.4], SECS_BAND = [60, 120], COLLECT_MAX = 20;
  const secsBand = (n) => (n <= 3 ? [45, 120] : SECS_BAND);
  const STEP = +arg('step', 0.04), SPDS = []; for (let b = 0.8; b <= 1.0001; b += STEP) SPDS.push(Math.round(b * 100) / 100);
  const THRS = [6, 8, 10, 12, 14, 16, 18, 20];
  const miss = (v, [lo, hi]) => (v < lo ? lo - v : v > hi ? v - hi : 0);
  const pct = (v) => `${Math.round(v * 100)}%`;

  const workers = Array.from({ length: NW }, () => new Worker(new URL(import.meta.url)));
  const waiting = new Map(); let nextId = 0; const queue = []; const idle = [...workers];
  for (const w of workers) w.on('message', (m) => { const f = waiting.get(m.id); waiting.delete(m.id); f(m); idle.push(w); pump(); });
  function pump() { while (idle.length && queue.length) { const w = idle.pop(), job = queue.shift(); w.postMessage(job); } }
  const play = (job) => new Promise((res) => { const id = nextId++; waiting.set(id, res); queue.push({ ...job, id }); pump(); });

  const memo = new Map();
  async function measure(n, spd, thr, s0 = 1, N = SEEDS) {
    const key = `${n}|${spd}|${thr}|${s0}|${N}`;
    if (memo.has(key)) return memo.get(key);
    const seeds = Array.from({ length: N }, (_, i) => s0 + i);
    const [mid, good] = await Promise.all([
      Promise.all(seeds.map((seed) => play({ n, spd, thr, prof: 'mid', seed }))),
      Promise.all(seeds.map((seed) => play({ n, spd, thr, prof: 'good', seed }))),
    ]);
    const m = {
      ok: mid.filter((r) => r.won).length / N,
      perfect: good.filter((r) => r.grade === 'perfect').length / N,
      goodWin: good.filter((r) => r.won).length / N,
      secs: good.reduce((a, r) => a + r.secs, 0) / N,
      collect: Math.max(...mid.map((r) => r.maxCollect)),
    };
    memo.set(key, m);
    return m;
  }
  const inner = ([lo, hi], d) => [lo > 0 ? lo + d : lo, hi < 1 ? hi - d : hi];
  // a band missed by a little still counts as missed (0.15 each), so that where both bands cannot hold together (the good bot
  // is the intermediate one plus a higher threshold, so it wins at least as often) one of them holds fully, the ok band first
  const penOf = (n, ch, m) => 1.5 * miss(m.ok, inner(OK_BAND[ch - 1], 0.02)) + miss(m.perfect, inner(PERF_BAND, 0.02))
    + 0.15 * (miss(m.ok, OK_BAND[ch - 1]) > 0) + 0.15 * (miss(m.perfect, PERF_BAND) > 0)
    + 0.002 * miss(m.secs, secsBand(n)) + 0.01 * Math.max(0, m.collect - COLLECT_MAX)
    + 0.0005 * Math.abs(m.ok - (OK_BAND[ch - 1][0] + OK_BAND[ch - 1][1]) / 2) + 0.0005 * Math.abs(m.perfect - 0.25);

  async function search(L) {
    const n = L.n, ch = L.ch, k = L.riv.length;
    const typeThr = L.riv.map((kind) => TYPES[kind].thr);
    const starts = [];
    const c = CAL[n];
    if (c && c.spd) starts.push({ spd: c.spd.slice(), thr: (c.thr || typeThr).slice() });
    for (const base of [0.84, 0.92, 1.0]) starts.push({ spd: L.riv.map((_, i) => Math.max(0.8, Math.round((base - 0.04 * i) * 100) / 100)), thr: typeThr.slice() });
    let best = null;
    for (const st of starts) {
      const m = await measure(n, st.spd, st.thr);
      const cand = { ...st, ...m, pen: penOf(n, ch, m) };
      if (!best || cand.pen < best.pen - 1e-12) best = cand;
    }
    for (let pass = 0; pass < PASSES && best.pen > 1e-3; pass++) {
      let improved = false;
      for (let i = 0; i < k; i++) {
        // every speed and every threshold of rival i, the others kept
        const tries = [];
        for (const v of SPDS) if (v !== best.spd[i]) { const spd = best.spd.slice(); spd[i] = v; tries.push({ spd, thr: best.thr.slice() }); }
        for (const t of THRS) if (t !== best.thr[i]) { const thr = best.thr.slice(); thr[i] = t; tries.push({ spd: best.spd.slice(), thr }); }
        const ms = await Promise.all(tries.map((tr) => measure(n, tr.spd, tr.thr)));
        tries.forEach((tr, j) => { const pen = penOf(n, ch, ms[j]); if (pen < best.pen - 1e-9) { best = { ...tr, ...ms[j], pen }; improved = true; } });
      }
      if (!improved) break;
    }
    return best;
  }

  const rows = [];
  for (let n = FROM; n <= TO; n++) {
    const L = LEVELS[n - 1], ch = L.ch, okB = OK_BAND[ch - 1];
    let best;
    if (SEARCH) best = await search(L);
    else { const spd = L.spd.slice(), thr = L.riv.map((kind, i) => (L.rp && L.rp[i] && L.rp[i].thr) || TYPES[kind].thr); best = { spd, thr, ...(await measure(n, spd, thr)) }; }
    const chk = CHECK ? await measure(n, best.spd, best.thr, SEEDS + 1, CHECK) : null;
    const sb = secsBand(n);
    const pass = { ok: miss(best.ok, okB) === 0, perfect: miss(best.perfect, PERF_BAND) === 0, secs: miss(best.secs, sb) === 0, collect: best.collect <= COLLECT_MAX };
    rows.push({ n, ch, name: L.name, riv: L.riv.join(''), floors: L.fl.length, okB, sb, ...best, pass, chk });
    console.log(`${String(n).padStart(2)} ${L.riv.join('').padEnd(3)} spd ${best.spd.join('/')} thr ${best.thr.join('/')}  ok ${pct(best.ok)} [${pct(okB[0])}–${pct(okB[1])}] ${pass.ok ? '✓' : '✗'}  perfect ${pct(best.perfect)} ${pass.perfect ? '✓' : '✗'}  good-win ${pct(best.goodWin)}  ${best.secs.toFixed(0)} s ${pass.secs ? '✓' : '✗'}  collect ≤ ${best.collect.toFixed(1)} s ${pass.collect ? '✓' : '✗'}${chk ? `  | fresh seeds: ok ${pct(chk.ok)} perfect ${pct(chk.perfect)}` : ''}`);
  }
  for (const w of workers) w.terminate();

  // the table
  const cnt = (f) => rows.filter(f).length;
  const failed = rows.filter((r) => !r.pass.ok || !r.pass.perfect || !r.pass.secs || !r.pass.collect);
  const typeHe = { A: 'א', S: 'ק', G: 'ש' };
  const md = [
    '# מרוץ המעלות — טבלת הכיול (בנייה 153, סבב 1 של כלל 67)',
    '',
    `נוצר אוטומטית ע״י \`node tools/p153-maalot-calib.mjs${SEARCH ? ' --search' : ''}\` (${SEARCH ? 'חיפוש לכל שלב על מהירות וסף האיסוף של כל יריב בנפרד; ' : ''}${SEEDS} זרעים לבוט${CHECK ? `; בדיקה על ${CHECK} זרעים חדשים (${SEEDS + 1}–${SEEDS + CHECK}) בעמודה האחרונה` : ''}). הרצועות: §3.8 ו־§10.2.1, §10.2.9 באפיון הגל הרביעי. תנאי ה"מושלם" (5 מעלות, §10.2.5) לא השתנה; מכיילים רק את היריבים והפריסה.`,
    '',
    `**עוברים:** "רגיל" ${cnt((r) => r.pass.ok)}/${rows.length} · "מושלם" ${cnt((r) => r.pass.perfect)}/${rows.length} · שניהם ${cnt((r) => r.pass.ok && r.pass.perfect)}/${rows.length} · אורך ${cnt((r) => r.pass.secs)}/${rows.length} · איסוף רצוף ${cnt((r) => r.pass.collect)}/${rows.length}`,
    '',
    'יריבים: א = האוסף, ק = הקצר, ש = השומר. "מהירויות" ו"ספים" לפי סדר היריבים.',
    '',
    `| שלב | פרק | שם | יריבים | קומות | מהירויות | ספי איסוף | "רגיל" לבוט הבינוני | רצועה | "מושלם" לבוט הטוב (10–40%) | ניצחון הבוט הטוב | אורך לבוט הטוב | איסוף רצוף מרבי לבינוני (≤ 20 ש׳) |${CHECK ? ' זרעים חדשים: רגיל / מושלם |' : ''}`,
    `|---|---|---|---|---|---|---|---|---|---|---|---|---|${CHECK ? '---|' : ''}`,
    ...rows.map((r) => `| ${r.n} | ${'אבגדה'[r.ch - 1]} | ${r.name} | ${r.riv.split('').map((x) => typeHe[x]).join('')} | ${r.floors} | ${r.spd.join(' / ')} | ${r.thr.join(' / ')} | ${pct(r.ok)} ${r.pass.ok ? '✓' : '✗'} | ${pct(r.okB[0])}–${pct(r.okB[1])} | ${pct(r.perfect)} ${r.pass.perfect ? '✓' : '✗'} | ${pct(r.goodWin)} | ${r.secs.toFixed(0)} ש׳ ${r.pass.secs ? '✓' : '✗'}${r.n <= 3 ? ' (≥45)' : ''} | ${r.collect.toFixed(1)} ${r.pass.collect ? '✓' : '✗'} |${r.chk ? ` ${pct(r.chk.ok)} / ${pct(r.chk.perfect)} |` : ''}`),
    '',
    '## סיכום לפי פרק',
    '',
    '| פרק | "רגיל" ממוצע | רצועה | "מושלם" ממוצע | עוברים "רגיל" | עוברים "מושלם" | אורך ממוצע |',
    '|---|---|---|---|---|---|---|',
    ...[1, 2, 3, 4, 5].map((c) => { const rs = rows.filter((r) => r.ch === c); if (!rs.length) return null; const av = (f) => rs.reduce((a, r) => a + f(r), 0) / rs.length; return `| ${'אבגדה'[c - 1]} | ${pct(av((r) => r.ok))} | ${pct(OK_BAND[c - 1][0])}–${pct(OK_BAND[c - 1][1])} | ${pct(av((r) => r.perfect))} | ${rs.filter((r) => r.pass.ok).length}/${rs.length} | ${rs.filter((r) => r.pass.perfect).length}/${rs.length} | ${av((r) => r.secs).toFixed(0)} ש׳ |`; }).filter(Boolean),
    '',
    '## שלבים שלא עוברים',
    '',
    failed.length ? failed.map((r) => `- **שלב ${r.n}** (${r.name}): ${[!r.pass.ok && `"רגיל" ${pct(r.ok)} מחוץ ל־${pct(r.okB[0])}–${pct(r.okB[1])}`, !r.pass.perfect && `"מושלם" ${pct(r.perfect)} מחוץ ל־10–40%`, !r.pass.secs && `אורך ${r.secs.toFixed(0)} ש׳ מחוץ ל־${r.sb[0]}–${r.sb[1]}`, !r.pass.collect && `איסוף רצוף ${r.collect.toFixed(1)} ש׳ מעל 20`].filter(Boolean).join('; ')}.`).join('\n') : 'כל השלבים עוברים את כל הרצועות.',
    '',
  ].join('\n');
  const NOTES = new URL('../docs/brainstorm/build-153/maalot-calib-notes.md', import.meta.url);
  let notes = ''; try { notes = readFileSync(NOTES, 'utf8'); } catch (e) { /* no notes */ }
  if (FROM === 1 && TO === 30) { mkdirSync(dirname(MD), { recursive: true }); writeFileSync(MD, md + (notes ? '\n' + notes : '')); console.log('wrote', MD); }
  else console.log(md);

  if (WRITE) {
    const src = readFileSync(LEVELS_URL, 'utf8');
    const old = /export const CAL = \{[\s\S]*?\};\n/.exec(src);
    const prev = {};
    if (old) { try { Object.assign(prev, Function(`return ${old[0].replace('export const CAL = ', '').replace(/;\n$/, '')}`)()); } catch (e) { /* a fresh block */ } }
    for (const r of rows) prev[r.n] = { spd: r.spd, thr: r.thr, rates: { ok: Math.round(r.ok * 100) / 100, perfect: Math.round(r.perfect * 100) / 100, secs: Math.round(r.secs) } };
    const body = Object.keys(prev).map(Number).sort((a, b) => a - b).map((n) => `  ${n}: { spd: [${prev[n].spd.join(', ')}], thr: [${(prev[n].thr || []).join(', ')}], rates: { ok: ${prev[n].rates.ok}, perfect: ${prev[n].rates.perfect}, secs: ${prev[n].rates.secs} } },`).join('\n');
    writeFileSync(LEVELS_URL, src.replace(/export const CAL = \{[\s\S]*?\};\n/, `export const CAL = {\n${body}\n};\n`));
    console.log('wrote the CAL block');
  }
}
