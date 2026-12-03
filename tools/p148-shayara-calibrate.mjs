// ── p148 ── tools/p148-shayara-calibrate.mjs — the calibration of "שיירת הגמלים" (spec gal-3 §4.8, §4.11 יא).
//   node tools/p148-shayara-calibrate.mjs [--seeds 200] [--from 1] [--to 24] [--workers N] [--save rows.json] [--write]
// The result is fixed (hearts), so the LEVEL is calibrated, not the bars:
//   ok bar (win rate):  levels 1–8 85% on the beginner bot; 9–16 75% and 17–24 65% on the intermediate bot.
//   perfect band:       groups 1–4 (levels 1–16) on the intermediate bot, groups 5–6 on the skilled bot:
//                       [35–65] [30–55] [25–45] [15–35] [10–25] [5–15] %.
//   9–24: below the ok bar → h −0.025 (not under 0.70), then R_see −1 (not under 5); perfect over the band → h +0.025 (up to
//         0.95) only while ok stays over its bar; under the band → h −0.025. Six moves at most; ok wins over perfect (reported).
//   5–8:  no hunters, so only R_see moves (the range a small caravan starts to flee at; the boss does not hunt before 9):
//         −1 (not under 5) below the ok bar or under the band, +1 (up to 9) over the band while ok stays over its bar.
//   1–4:  measured and reported only (R_see stays).
//   any level whose perfect rate stays over its band (1–8 first, round 1; any level, round 2): "perfect" also asks for `pxp` points at the end (review round 1), set so the perfect rate lands in its band while the
//         no-noise bot still makes it; see the comment in calibrate().
//   any level still over its band after that (review round 3: 3, 8, 11, 19, 20, where the points cluster at "all there is"):
//         "perfect" also asks for a hunt chain of `pch` (2 = "ציד כפול", 3 = "ציד משולש", 4), the nearest to the band that a measured
//         run makes; then, on a level with hunters, h +0.025 (up to 0.95) while ok stays over its bar and perfect over the band.
//   the points target keeps a margin (PXP_MARGIN, levels.js): the recorded perfect run (pseed) ends ≥ pxp + PXP_MARGIN, and the
//         no-noise run too (or, where only a skilled run reaches the target, ≥ PXP_MARGIN short of it, so it ends "good"), every bot playing for pxp + PXP_MARGIN. --from-cal keeps CAL's h and R_see and redoes only those two.
//   A move is taken only while the bot with no noise still wins the level with 3 hearts and with 2 (§4.11 יא).
// --write replaces the CAL block of src/game/ulam/shayara/levels.js. Everything is deterministic (bot seeds 1…N).
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';

const LEVELS_URL = new URL('../src/game/ulam/shayara/levels.js', import.meta.url);
const BOT_URL = new URL('../src/game/ulam/shayara/bot.js', import.meta.url);

if (!isMainThread) {
  const { TABLE, PXP_MARGIN } = await import(LEVELS_URL.href);
  const { playOut } = await import(BOT_URL.href);
  parentPort.on('message', ({ id, n, h, see, bossSee, profile, seed, lives, pxp, pch, hold }) => {
    const L = { ...TABLE[n - 1], h: h ?? TABLE[n - 1].h ?? 0.8, see, bossSee, pxp: pxp || 0, pch: pch || 0 };
    const r = playOut(L, profile, seed, { ...(lives ? { lives } : {}), ...(hold || pxp ? { holdXp: hold || pxp + PXP_MARGIN } : {}) });
    parentPort.postMessage({ id, grade: r.grade, xp: r.W.xp, lives: r.W.lives });
  });
} else {
  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
  const SEEDS = +arg('seeds', 200), FROM = +arg('from', 1), TO = +arg('to', 24), NW = +arg('workers', Math.max(1, cpus().length));
  const FROM_CAL = process.argv.includes('--from-cal');   // keep CAL's h and R_see (no moves), redo the points target and the hunt chain
  const WRITE = process.argv.includes('--write'), SAVE = arg('save', null);   // --save rows.json: keep the rows of a chunk (merged by level)
  const { TABLE, CAL, PXP_MARGIN: MARGIN } = await import(LEVELS_URL.href);

  const OK_BAR = (n) => (n <= 8 ? 0.85 : n <= 16 ? 0.75 : 0.65);
  const OK_PROF = (n) => (n <= 8 ? 'begin' : 'mid');
  const BANDS = [[0.35, 0.65], [0.30, 0.55], [0.25, 0.45], [0.15, 0.35], [0.10, 0.25], [0.05, 0.15]];
  const BAND = (n) => BANDS[Math.ceil(n / 4) - 1];
  const PERF_PROF = (n) => (n <= 16 ? 'mid' : 'pro');
  const HOLDS = [0, 2, 4, 6];
  const H_MIN = 0.70, H_MAX = 0.95, H_STEP = 0.025, SEE_MIN = 5, SEE_MAX = 9, MOVES = 6;
  const r3 = (v) => Math.round(v * 1000) / 1000;

  // a pool of workers; a job = one play-out
  const workers = Array.from({ length: NW }, () => new Worker(new URL(import.meta.url)));
  const waiting = new Map(); let nextId = 0; const queue = []; const idle = [...workers];
  for (const w of workers) w.on('message', ({ id, grade, xp, lives }) => { const f = waiting.get(id); waiting.delete(id); f({ grade, xp, lives }); idle.push(w); pump(); });
  function pump() { while (idle.length && queue.length) { const w = idle.pop(), job = queue.shift(); w.postMessage(job); } }
  const play = (job) => new Promise((res) => { const id = nextId++; waiting.set(id, res); queue.push({ ...job, id }); pump(); });

  const cache = new Map();
  /** the rates of one setting on one profile: { win, perfect } over SEEDS seeds */
  async function rates(n, h, see, bossSee, profile, pxp = 0, pch = 0) {
    const key = [n, h, see, bossSee, profile, pxp, pch].join('|');
    if (!cache.has(key)) {
      cache.set(key, (async () => {
        const rs = await Promise.all(Array.from({ length: SEEDS }, (_, k) => play({ n, h, see, bossSee, profile, pxp, pch, seed: k + 1 }))), gs = rs.map((r) => r.grade);
        const win = gs.filter((g) => g === 'ok' || g === 'good' || g === 'perfect').length / SEEDS;
        const perfect = gs.filter((g) => g === 'perfect').length / SEEDS;
        const k = rs.findIndex((r) => r.grade === 'perfect' && r.xp >= (pxp ? pxp + MARGIN : 0));   // a recorded run that clears the points with the margin
        return { win, perfect, xp3: rs.filter((r) => r.grade === 'perfect').map((r) => r.xp), pseed: k >= 0 ? k + 1 : 0 };
      })());
    }
    return cache.get(key);
  }
  async function measure(n, s) {
    const [a, b] = await Promise.all([rates(n, s.h, s.see, s.bossSee, OK_PROF(n), s.pxp || 0, s.pch || 0), rates(n, s.h, s.see, s.bossSee, PERF_PROF(n), s.pxp || 0, s.pch || 0)]);
    return { okRate: a.win, perfRate: b.perfect, xp3: b.xp3, pseed: b.pseed };
  }

  /** a move must keep the level solvable (§4.11 יא): the bot with no noise wins with 3 hearts, and with 2 */
  async function solvable(n, s) {
    const [a, b] = await Promise.all([play({ n, ...s, profile: 'exact', seed: 1 }), play({ n, ...s, profile: 'exact', seed: 1, lives: 2 })]);
    return a.grade === 'perfect' && b.grade === 'good';
  }
  // the no-noise run is never within the margin of the points target: it clears it by PXP_MARGIN, or (a level whose target only a
  // skilled run reaches, e.g. 22) ends at least PXP_MARGIN short, and the recorded run (pseed, ≥ pxp + PXP_MARGIN) is the perfect one
  const clear = (xp, p) => !p || xp >= p + MARGIN || xp <= p - MARGIN;
  async function calibrate(n) {
    const T = TABLE[n - 1], bar = OK_BAR(n), [lo, hi] = BAND(n), hunters = n >= 9;
    const c0 = FROM_CAL && CAL[n - 1], s = c0 ? { h: c0.h, see: c0.see, bossSee: c0.bossSee } : { h: hunters ? (T.h ?? 0.8) : null, see: T.see, bossSee: 6 };
    const log = [];
    let m = await measure(n, s);
    log.push(`${s.h ?? '-'}/${s.see}: ok ${m.okRate.toFixed(3)} perfect ${m.perfRate.toFixed(3)}`);
    if (n > 4 && !c0) {
      for (let k = 0; k < MOVES; k++) {
        let next = null;
        if (m.okRate < bar) {
          if (hunters && s.h > H_MIN + 1e-9) next = { ...s, h: r3(Math.max(H_MIN, s.h - H_STEP)) };
          else if (s.see > SEE_MIN) next = { ...s, see: s.see - 1 };
        } else if (hunters && m.perfRate > hi && s.h < H_MAX - 1e-9) next = { ...s, h: r3(Math.min(H_MAX, s.h + H_STEP)) };
        else if (hunters && m.perfRate < lo && s.h > H_MIN + 1e-9) next = { ...s, h: r3(Math.max(H_MIN, s.h - H_STEP)) };
        if (!next) break;
        if (!(await solvable(n, next))) { log.push(`${next.h ?? '-'}/${next.see}: not solvable`); break; }
        const m2 = await measure(n, next);
        log.push(`${next.h ?? '-'}/${next.see}: ok ${m2.okRate.toFixed(3)} perfect ${m2.perfRate.toFixed(3)}`);
        // raising h must keep ok over its bar (ok wins over perfect)
        if ((next.h > (s.h ?? 0) || next.see > s.see) && m2.okRate < bar) break;
        Object.assign(s, next); m = m2;
      }
    }
    // a level whose perfect rate stays over its band (round 1: 1–8; round 2: any): "perfect" also asks for `pxp` points at the end
    // (XP, the boss's included). Every bot then plays for them, as a child that sees the counter does (it goes for the boss only
    // when joining it brings pxp, while there is anything else to take). The lowest pxp whose perfect rate is inside the band with
    // ok still over its bar is taken (a search between the least XP of a win, 4·B, and all there is); the no-noise bot must still
    // win with 3 hearts and with 2, and one measured run must make "perfect" (pseed).
    let pxp = 0, low = null;   // low: the reachable target with the lowest perfect rate (a base for the hunt chain when none landed)
    if (m.perfRate > hi) {
      // reachable: the no-noise bot still wins with 3 hearts and with 2, and some measured run of the perfect profile made it
      // (its seed is kept in CAL as pseed, and the unit test plays it again)
      const reach = async (p, m2) => { if (!m2.pseed) return false; const [a, b] = await Promise.all([play({ n, ...s, pxp: p, profile: 'exact', seed: 1 }), play({ n, ...s, pxp: p, profile: 'exact', seed: 1, lives: 2 })]); return a.lives >= 3 && clear(a.xp, p) && (a.grade === 'perfect' || a.grade === 'good') && b.grade === 'good'; };
      const T = TABLE[n - 1], B = T.boss.lvl;
      let pl = 4 * B, ph = 4 * B + T.food.length + T.bots.reduce((a, b) => a + b.lvl, 0), best = null;
      for (let k = 0; k < 8 && pl <= ph; k++) {
        const p = Math.floor((pl + ph) / 2), m2 = await measure(n, { ...s, pxp: p });
        const can = await reach(p, m2);
        log.push(`pxp ${p}: ok ${m2.okRate.toFixed(3)} perfect ${m2.perfRate.toFixed(3)}${can ? '' : ' (not reachable)'}`);
        if (can) {   // the nearest to the band wins (over it counts too, when nothing lands inside: some levels jump)
          const score = (m2.perfRate >= lo ? 0 : lo - m2.perfRate) + (m2.perfRate <= hi ? 0 : m2.perfRate - hi) + (m2.okRate >= bar ? 0 : 2 * (bar - m2.okRate));
          if (!low || m2.perfRate < low.m.perfRate) low = { p, m: m2 };
          if (score < m.perfRate - hi && (!best || score < best.score || (score === best.score && p < best.p))) best = { p, m: m2, score };
        }
        if (can && m2.perfRate > hi) pl = p + 1;
        else ph = p - 1;   // under the band, in it (a lower one may do too), or out of the no-noise bot's reach
      }
      if (best) { pxp = best.p; m = best.m; }
    }
    // review round 3: still over the band (the points cluster at "all there is") → a hunt chain too, then h on a level with hunters
    let pch = 0;
    if (m.perfRate > hi) {
      const reach = async (q, m2) => { if (!m2.pseed) return false; const [a, b] = await Promise.all([play({ n, ...s, ...q, profile: 'exact', seed: 1 }), play({ n, ...s, ...q, profile: 'exact', seed: 1, lives: 2 })]); return a.lives >= 3 && clear(a.xp, q.pxp) && (a.grade === 'perfect' || a.grade === 'good') && b.grade === 'good'; };
      let best = null;
      for (const c of [2, 3, 4]) {
        const q = { pxp: pxp || (low ? low.p : 0), pch: c }, m2 = await measure(n, { ...s, ...q }), can = await reach(q, m2);
        log.push(`pch ${c}: ok ${m2.okRate.toFixed(3)} perfect ${m2.perfRate.toFixed(3)}${can ? '' : ' (not reachable)'}`);
        if (!can) break;
        const score = (m2.perfRate >= lo ? 0 : lo - m2.perfRate) + (m2.perfRate <= hi ? 0 : m2.perfRate - hi);
        if (score < m.perfRate - hi && (!best || score < best.score)) best = { c, p: q.pxp, m: m2, score };
        if (m2.perfRate < lo) break;
      }
      if (best) { pch = best.c; pxp = best.p; m = best.m; }
      for (let k = 0; k < 4 && hunters && m.perfRate > hi && s.h < H_MAX - 1e-9; k++) {
        const next = { ...s, h: r3(Math.min(H_MAX, s.h + H_STEP)) }, q = { pxp, pch };
        if (!(await solvable(n, next))) break;
        const m2 = await measure(n, { ...next, ...q });
        log.push(`${next.h}/${next.see} (pxp ${pxp}, pch ${pch}): ok ${m2.okRate.toFixed(3)} perfect ${m2.perfRate.toFixed(3)}`);
        if (m2.okRate < bar || !m2.pseed) break;
        Object.assign(s, next); m = m2;
      }
    }
    const ok = m.okRate >= bar, band = m.perfRate >= lo && m.perfRate <= hi;
    const row = { n, h: s.h, see: s.see, bossSee: s.bossSee, ...(pxp ? { pxp } : {}), ...(pch ? { pch } : {}), ...(pxp || pch ? { pseed: m.pseed } : {}), rates: { okProf: OK_PROF(n), ok: r3(m.okRate), perfProf: PERF_PROF(n), perfect: r3(m.perfRate), seeds: SEEDS }, ok, band };
    console.log(`level ${String(n).padStart(2)}  ok ${(m.okRate * 100).toFixed(1).padStart(5)}% (bar ${bar * 100}%, ${OK_PROF(n)})${ok ? '' : ' BELOW'}  perfect ${(m.perfRate * 100).toFixed(1).padStart(5)}% (band ${Math.round(lo * 100)}–${Math.round(hi * 100)}%, ${PERF_PROF(n)})${band ? '' : ' OUT'}  h ${s.h ?? '-'} see ${s.see}   [${log.join(' → ')}]`);
    return row;
  }

  const t0 = Date.now();
  const rows = [];
  for (let n = FROM; n <= TO; n++) rows.push(await calibrate(n));
  for (const w of workers) w.terminate();
  console.log(`${rows.length} levels, ${SEEDS} seeds, ${((Date.now() - t0) / 1000).toFixed(0)} s; below the ok bar: ${rows.filter((r) => !r.ok).map((r) => r.n).join(', ') || 'none'}; out of the perfect band: ${rows.filter((r) => !r.band).map((r) => r.n).join(', ') || 'none'}`);
  if (SAVE) {
    let old = {}; try { old = JSON.parse(readFileSync(SAVE, 'utf8')); } catch (e) { /* a new file */ }
    for (const r of rows) old[r.n] = r;
    writeFileSync(SAVE, JSON.stringify(old));
    rows.length = 0; for (let n = 1; n <= 24; n++) if (old[n]) rows.push(old[n]);
  }
  if (WRITE) {
    if (rows.length !== 24) { console.error('--write needs all 24 levels (run chunks with --save)'); process.exit(1); }
    const src = readFileSync(LEVELS_URL, 'utf8');
    const A = '// ── CAL (written by tools/p148-shayara-calibrate.mjs --write) ──', B = '// ── /CAL ──';
    const i = src.indexOf(A), j = src.indexOf(B);
    if (i < 0 || j < i) { console.error('no CAL block in levels.js'); process.exit(1); }
    const body = rows.map((r) => `  ${JSON.stringify(r).replace(/"(\w+)":/g, '$1: ').replace(/,(?=\w+: )/g, ', ')},`).join('\n');
    const block = `${A}\n// ${SEEDS} seeds a setting; ok = the ok bar is met, band = the perfect rate is inside its band (false = reported, §4.8)\nexport const CAL = [\n${body}\n];\n`;
    writeFileSync(LEVELS_URL, src.slice(0, i) + block + src.slice(j));
    console.log('CAL written');
  }
}
