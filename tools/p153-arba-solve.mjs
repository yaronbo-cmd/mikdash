// ── u153 ── tools/p153-arba-solve.mjs — the full solver of "ארבע בנדבך" (spec gal-4 §2.8, §2.5, §10.1.2, §10.1.5). Node only.
//   node tools/p153-arba-solve.mjs            → verify the 30 puzzles on ALL branches, print the report
//   node tools/p153-arba-solve.mjs --targets  → also compute the target numbers (§10.1.2) and write them into levels.js's CAL
// The puzzle solver here is a SEPARATE implementation: plain AND/OR search over rules.js boards (arrays, rules.play), not the
// bitboard engine. It checks, for every puzzle:
//   · the board is settled, nobody has four yet, the child is to move;
//   · the set of right first moves (§10.1.5: from it the solver proves the goal within the moves left) is exactly `first`;
//   · a 'win' / 'double' puzzle cannot be won in fewer moves than its depth; a 'double' first move makes two immediate threats;
//     a PopOut puzzle's answer is a pop; a block puzzle: the builder does threaten (depth 1: an immediate four; depth 2: a forced
//     four in two) and the child cannot simply win;
//   · ALL branches: after each right move, every builder answer leaves at least one right move (to the end);
//   · the builder of the game (engine.js puzzleReply) answers on every node of every right line exactly as this solver's rule.
// The targets: for every match station and both starting sides, the depth-10 player bot (bot.js) against the station's builder;
// the target = its number of moves + 2. (A station where it does not win keeps no target there; the calibration lowers the grade.)
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import * as RL from '../src/game/ulam/arba/rules.js';
import { Pos, puzzleReply } from '../src/game/ulam/arba/engine.js';
import { PUZZLES } from '../src/game/ulam/arba/puzzles.js';
import { playMatch, DEPTH } from '../src/game/ulam/arba/bot.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const LEVELS_FILE = path.join(HERE, '../src/game/ulam/arba/levels.js');
const ME = 0, HIM = 1;

/* ───────── the independent solver (arrays) ───────── */
const moves = (b, p, pop) => RL.legalMoves(b, p, pop);   // drops in [3,2,4,1,5,0,6], then pops
/** p (to move) forces four within n of its moves */
export function sWin(b, p, n, pop, cnt) {
  const ms = moves(b, p, pop);
  for (const m of ms) { cnt.n++; if (RL.play(b, m, p).winner === p) return true; }
  if (n <= 1) return false;
  for (const m of ms) { cnt.n++; const r = RL.play(b, m, p); if (r.winner == null && sLoses(r.b, 1 - p, n - 1, pop, cnt)) return true; }
  return false;
}
/** q (to move) cannot stop the other side's four within n of the other side's moves */
export function sLoses(b, q, n, pop, cnt) {
  const ms = moves(b, q, pop);
  if (!ms.length) return false;   // no move: a draw, not a loss
  for (const m of ms) {
    cnt.n++;
    const r = RL.play(b, m, q);
    if (r.winner === q) return false;
    if (r.winner === 1 - q) continue;
    if (!sWin(r.b, 1 - q, n, pop, cnt)) return false;
  }
  return true;
}
export const sDist = (b, p, max, pop, cnt) => { for (let n = 1; n <= max; n++) if (sWin(b, p, n, pop, cnt)) return n; return Infinity; };
/** a child's move is right (§10.1.5) with `left` child moves left including this one */
export function sRight(b, m, kind, left, pop, cnt) {
  const r = RL.play(b, m, ME);
  if (kind === 'block') return r.winner !== HIM && (r.winner === ME || !sWin(r.b, HIM, left, pop, cnt));
  return r.winner === ME || (r.winner == null && left > 1 && sLoses(r.b, HIM, left - 1, pop, cnt));
}
export const sRights = (b, kind, left, pop, cnt) => moves(b, ME, pop).filter((m) => sRight(b, m, kind, left, pop, cnt));
/** the solver's builder answer (§10.1.5); `left` = the child's moves left after it */
export function sReply(b, kind, left, pop, cnt) {
  const ms = moves(b, HIM, pop);
  if (!ms.length) return null;
  for (const m of ms) if (RL.play(b, m, HIM).winner === HIM) return m;
  let best = null, bv = -Infinity;
  for (const m of ms) {
    const r = RL.play(b, m, HIM);
    let v;
    if (r.winner === ME) v = -1e9;
    else if (kind === 'block') v = -sRights(r.b, 'block', left, pop, cnt).length;
    else { const d = left > 0 ? sDist(r.b, ME, left, pop, cnt) : Infinity; v = d === Infinity ? 1e9 : d; }
    if (v > bv) { bv = v; best = m; }
  }
  return best;
}

/** verify one puzzle → { ok, errors[], nodes, lines, replies } */
export function verifyPuzzle(p) {
  const errors = [], cnt = { n: 0 }, kind = p.kind === 'block' ? 'block' : 'win', pop = !!p.pop;
  const b = RL.boardFrom(p.board);
  if (!RL.settled(b)) errors.push('a stone floats');
  if (RL.hasFour(b, ME) || RL.hasFour(b, HIM)) errors.push('a four already on the board');
  const rights = sRights(b, kind, p.depth, pop, cnt).map(RL.moveInt).sort((a, c) => a - c);
  const listed = p.first.slice().sort((a, c) => a - c);
  if (JSON.stringify(rights) !== JSON.stringify(listed)) errors.push(`right first moves ${JSON.stringify(rights)} ≠ listed ${JSON.stringify(listed)}`);
  if (!rights.length) errors.push('no solution');
  if (kind === 'win' && p.depth > 1 && sWin(b, ME, p.depth - 1, pop, cnt)) errors.push('a shorter win exists');
  if (p.kind === 'double') for (const k of rights) { const r = RL.play(b, RL.intMove(k), ME); if (RL.threatCols(r.b, ME).length < 2) errors.push(`first move ${k} makes fewer than two threats`); }
  if (pop && !rights.every((k) => k >= 7)) errors.push('a PopOut puzzle whose answer is not a pop');
  if (kind === 'block') {
    if (sWin(b, ME, p.depth, pop, cnt)) errors.push('the child can simply win');
    if (p.depth === 1 && !RL.threatCols(b, HIM).length) errors.push('the builder does not threaten');
    if (p.depth === 2 && !sWin(b, HIM, 2, pop, cnt)) errors.push('the builder has no forced four in two');
  }
  // ALL branches + the game's builder against this solver's rule
  let lines = 0, replies = 0;
  function walk(bb, left, hist) {
    const rs = sRights(bb, kind, left, pop, cnt);
    if (!rs.length) { errors.push(`dead end after ${hist.join(' ')}`); return; }
    for (const m of rs) {
      const r = RL.play(bb, m, ME);
      const h2 = [...hist, RL.moveName(m)];
      if (r.winner === ME || left === 1) { lines++; continue; }
      const all = moves(r.b, HIM, pop);
      for (const a of all) {
        const r2 = RL.play(r.b, a, HIM);
        if (r2.winner === HIM) { errors.push(`the builder wins with ${RL.moveName(a)} after ${h2.join(' ')}`); continue; }
        if (r2.winner === ME) { lines++; continue; }
        walk(r2.b, left - 1, [...h2, RL.moveName(a)]);
      }
      // the game's answer here = the solver's
      const want = sReply(r.b, kind, left - 1, pop, cnt);
      const P = Pos.from(r.b, HIM, pop);
      const got = puzzleReply(P, kind, left - 1);
      replies++;
      if (want == null ? got !== -1 : RL.moveInt(want) !== got) errors.push(`after ${h2.join(' ')} the game's builder plays ${got}, the solver ${want && RL.moveInt(want)}`);
    }
  }
  walk(b, p.depth, []);
  return { ok: !errors.length, errors, nodes: cnt.n, lines, replies };
}

/* ───────── CAL in levels.js ───────── */
export function readCal() {
  const src = readFileSync(LEVELS_FILE, 'utf8');
  const m = src.match(/export const CAL = (\{[\s\S]*?\n?\});\n\/\/ ── \/CAL ──/);
  if (!m) throw new Error('no CAL block');
  return Function(`return (${m[1]});`)();
}
export function writeCal(cal) {
  const src = readFileSync(LEVELS_FILE, 'utf8');
  const keys = Object.keys(cal).map(Number).sort((a, b) => a - b);
  const row = (k) => { const c = cal[k]; const parts = [`g: ${c.g}`, `p: ${c.p}`, `t: [${(c.t || [null, null]).map((x) => (x == null ? 'null' : x)).join(', ')}]`]; if (c.flag) parts.push(`flag: ${JSON.stringify(c.flag)}`); return `  ${k}: { ${parts.join(', ')} },`; };
  const body = keys.length ? `{\n${keys.map(row).join('\n')}\n}` : '{}';
  const out = src.replace(/export const CAL = \{[\s\S]*?\n?\};\n\/\/ ── \/CAL ──/, `export const CAL = ${body};\n// ── /CAL ──`);
  writeFileSync(LEVELS_FILE, out);
}

/* ───────── a pool of workers for the matches ───────── */
export async function runPool(jobs, nWorkers = Math.max(1, Math.min(os.cpus().length, 8))) {
  const out = new Array(jobs.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(nWorkers, jobs.length) }, () => new Promise((res, rej) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { worker: true } });
    const feed = () => { if (next >= jobs.length) { w.terminate(); res(); return; } const i = next++; w.postMessage({ i, job: jobs[i] }); };
    w.on('message', (m) => { out[m.i] = m.r; feed(); });
    w.on('error', rej);
    feed();
  })));
  return out;
}

/** targets of the match stations (both starting sides), given each station's grade / pref / pop */
export async function computeTargets(rows) {
  const jobs = [];
  for (const S of rows) for (const starter of ['child', 'builder']) jobs.push({ grade: S.grade, pref: S.pref, pop: S.pop, depth: DEPTH.strong, starter, opening: null });
  const res = await runPool(jobs);
  const out = {};
  rows.forEach((S, i) => {
    const a = res[2 * i], b = res[2 * i + 1];
    out[S.n] = { t: [a.winner === 'child' ? a.childMoves + 2 : null, b.winner === 'child' ? b.childMoves + 2 : null], raw: [a, b] };
  });
  return out;
}

if (!isMainThread && workerData && workerData.worker) {
  parentPort.on('message', ({ i, job }) => { const r = playMatch(job); parentPort.postMessage({ i, r: { winner: r.winner, childMoves: r.childMoves, plies: r.plies } }); });
} else if (isMainThread && process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  (async () => {
    const t0 = Date.now();
    let bad = 0;
    console.log('ארבע בנדבך: the puzzles (independent solver, all branches)');
    for (const p of PUZZLES) {
      const v = verifyPuzzle(p);
      if (!v.ok) bad++;
      console.log(`  ${String(p.n).padStart(2)} ${p.kind.padEnd(6)} d${p.depth}${p.pop ? ' pop' : ''}  ${v.ok ? 'OK ' : 'BAD'}  first ${JSON.stringify(p.first)}  lines ${v.lines}  builder answers checked ${v.replies}  nodes ${v.nodes}${v.ok ? '' : '\n      ' + v.errors.join('\n      ')}`);
    }
    console.log(`puzzles verified: ${PUZZLES.length - bad}/${PUZZLES.length}`);
    if (process.argv.includes('--targets')) {
      const { STATIONS } = await import('../src/game/ulam/arba/levels.js?' + Date.now());
      const rows = STATIONS.filter((S) => S.kind === 'match');
      const T = await computeTargets(rows);
      const cal = readCal();
      console.log('targets (depth-10 bot moves + 2), [child starts, builder starts]:');
      for (const S of rows) {
        const c = cal[S.n] || { g: S.grade, p: S.prefI };
        c.t = T[S.n].t;
        cal[S.n] = c;
        console.log(`  ${String(S.n).padStart(2)} grade ${S.grade}  ${JSON.stringify(c.t)}  (${T[S.n].raw.map((r) => r.winner + ':' + r.childMoves).join(', ')})`);
      }
      writeCal(cal);
      console.log('written to levels.js CAL');
    }
    console.log(`(${((Date.now() - t0) / 1000).toFixed(1)} s)`);
    process.exit(bad ? 1 : 0);
  })();
}
