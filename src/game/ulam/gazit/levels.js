/* ── u142 ── gazit/levels.js — the 30 levels of "נדבכי גזית" (spec v4 §4.2). One row a level:
 *   { seed, pre:[cells], rocks:[cells], logs:[[row, col] of the log's left cell; a log lies 1×3 in its row], weights:{shape:weight}, goal, T }
 * weights: a family key ('L3') shares its weight equally among its orientations (model.js shapeWeights).
 * Layouts are left-right symmetric (a cell (r, c) has its twin (r, 7−c)). With 8 columns no cell is its own twin, so an odd
 * number of rocks or logs cannot be mirrored in kind: the occupied cells are symmetric, and the twin of an unpaired rock or log
 * is plain stone. In levels 6–10 every opening stone is a marked stone; elsewhere opening stones are plain.
 * seed and T come from tools/p142-gazit-calibrate.mjs (the greedy bot, 200 bot seeds, 10% second-best, median; a level the
 * bot wins under 40% moves to seed+30, so no two levels share a seed) — the block CAL below is written by that script (`--write`); never edit it by hand. */

const mir = (cells) => cells.flatMap(([r, c]) => [[r, c], [r, 7 - c]]);
const mirLog = (logs) => logs.flatMap(([r, c]) => [[r, c], [r, 5 - c]]);
/** an unpaired log at [r, c] → plain stones on its mirrored three cells */
const logTwin = ([r, c]) => [[r, 5 - c], [r, 6 - c], [r, 7 - c]];

const SMALL = { D1: 2, I2: 4, I3: 4, O2: 3, L3: 4 };
const SMALL5 = { D1: 1, I2: 3, I3: 4, O2: 3, L3: 4, I4: 2, T4: 2 };
const MID = { D1: 1, I2: 3, I3: 4, I4: 2, O2: 3, L3: 4, L4: 2, J4: 2, T4: 2, S4: 1, Z4: 1 };
const BIG = { D1: 1, I2: 2, I3: 3, I4: 3, I5: 3, O2: 3, O3: 3, R23: 2, L3: 3, L4: 2, J4: 2, V5: 2, T4: 2, S4: 1, Z4: 1 };
const ALL = { D1: 1, I2: 3, I3: 4, I4: 2, I5: 1, O2: 3, O3: 1, R23: 1, L3: 4, L4: 2, J4: 2, V5: 1, T4: 2, S4: 1, Z4: 1 };

// ── u142 ── the layouts (before calibration)
const BASE = [
  // 1–5: an empty board, small shapes; clear N courses
  { pre: [], weights: SMALL, goal: { lines: 3 } },
  { pre: [], weights: SMALL, goal: { lines: 4 } },
  { pre: [], weights: SMALL, goal: { lines: 5 } },
  { pre: [], weights: SMALL5, goal: { lines: 6 } },
  { pre: [], weights: SMALL5, goal: { lines: 8 } },
  // 6–10: marked stones on the board; clear them all
  { pre: mir([[4, 2], [6, 3]]), weights: MID, goal: { marked: true } },
  { pre: mir([[3, 1], [5, 2], [7, 3]]), weights: MID, goal: { marked: true } },
  { pre: mir([[2, 0], [4, 1], [6, 2], [7, 3]]), weights: MID, goal: { marked: true } },
  { pre: mir([[1, 3], [3, 1], [5, 0], [6, 2], [7, 3]]), weights: MID, goal: { marked: true } },
  { pre: mir([[0, 3], [2, 1], [3, 3], [5, 0], [6, 2], [7, 1]]), weights: MID, goal: { marked: true } },
  // 11–15: rocks (two clears each); break them all
  { pre: [], rocks: mir([[5, 2]]), weights: MID, goal: { rocks: true } },
  { pre: [[6, 4]], rocks: [...mir([[4, 1]]), [6, 3]], weights: MID, goal: { rocks: true } },
  { pre: [], rocks: mir([[3, 2], [6, 1]]), weights: MID, goal: { rocks: true } },
  { pre: [[7, 4]], rocks: [...mir([[2, 1], [5, 2]]), [7, 3]], weights: MID, goal: { rocks: true } },
  { pre: mir([[7, 0]]), rocks: mir([[2, 3], [4, 1], [6, 2]]), weights: MID, goal: { rocks: true } },
  // 16–20: cedar logs 1×3, out only when their whole row clears; take them all out. The gaps a log row needs are capped by
  // stones above or below, so only some stones can close them. ── u142 integ ── 16, 17 and 19 also ask for N courses: calibrated on
  // the logs alone their T came out 10, 5 and 7 stones (half a minute of play); with the courses they last about a minute.
  { pre: [...logTwin([4, 1]), ...mir([[3, 0]])], logs: [[4, 1]], weights: MID, goal: { lines: 4, logs: true } },
  { pre: [...logTwin([6, 1]), ...logTwin([2, 4]), ...mir([[1, 0], [5, 0]])], logs: [[6, 1], [2, 4]], weights: MID, goal: { lines: 5, logs: true } },
  { pre: mir([[4, 0], [7, 1], [2, 2]]), logs: mirLog([[5, 1]]), weights: MID, goal: { logs: true } },
  { pre: [...logTwin([2, 0]), ...mir([[5, 0], [1, 3], [3, 3]])], logs: [...mirLog([[6, 1]]), [2, 0]], weights: MID, goal: { lines: 5, logs: true } },
  { pre: [...logTwin([5, 1]), ...mir([[2, 3], [4, 0], [7, 2]])], logs: [...mirLog([[1, 0]]), [5, 1]], weights: MID, goal: { logs: true } },
  // 21–25: big shapes (5 in a line, 3×3), and the tray shows the next tray too; N courses, K of them in combos
  { pre: [], weights: BIG, goal: { lines: 10, combo: 2 }, showNext: true },
  { pre: [], weights: BIG, goal: { lines: 12, combo: 2 }, showNext: true },
  { pre: mir([[7, 0]]), weights: BIG, goal: { lines: 14, combo: 3 }, showNext: true },
  { pre: mir([[7, 0], [6, 0]]), weights: BIG, goal: { lines: 16, combo: 3 }, showNext: true },
  { pre: mir([[7, 0], [7, 1], [6, 0]]), weights: BIG, goal: { lines: 18, combo: 4 }, showNext: true },
  // 26–30: everything together, a crowded board; rocks and logs both
  { pre: [[3, 4], ...logTwin([7, 0]), ...mir([[6, 0], [1, 1]])], rocks: [...mir([[5, 1]]), [3, 3]], logs: [[7, 0]], weights: ALL, goal: { rocks: true, logs: true } },
  { pre: mir([[6, 0], [0, 0]]), rocks: mir([[4, 2], [2, 1]]), logs: mirLog([[7, 0]]), weights: ALL, goal: { rocks: true, logs: true } },
  { pre: [[0, 4], ...mir([[5, 0]])], rocks: [...mir([[2, 3], [4, 1]]), [0, 3]], logs: mirLog([[7, 0]]), weights: ALL, goal: { rocks: true, logs: true } },
  { pre: [...logTwin([0, 1]), ...mir([[6, 0]])], rocks: mir([[2, 1], [4, 3], [5, 0]]), logs: [...mirLog([[7, 0]]), [0, 1]], weights: ALL, goal: { rocks: true, logs: true } },
  { pre: [...logTwin([2, 0]), ...mir([[6, 0], [4, 1]])], rocks: mir([[1, 2], [3, 0], [5, 3]]), logs: [...mirLog([[7, 0]]), [2, 0]], weights: ALL, goal: { rocks: true, logs: true } },
];

// ── CAL (written by tools/p142-gazit-calibrate.mjs --write) ──
export const CAL = [
  { seed: 4201, T: 13 },   // 1
  { seed: 4202, T: 16 },   // 2
  { seed: 4203, T: 21 },   // 3
  { seed: 4204, T: 22 },   // 4
  { seed: 4205, T: 28 },   // 5
  { seed: 4206, T: 22 },   // 6
  { seed: 4207, T: 30 },   // 7
  { seed: 4208, T: 36 },   // 8
  { seed: 4209, T: 40 },   // 9
  { seed: 4210, T: 30 },   // 10
  { seed: 4211, T: 37 },   // 11
  { seed: 4212, T: 44 },   // 12
  { seed: 4213, T: 52 },   // 13
  { seed: 4244, T: 46 },   // 14
  { seed: 4245, T: 43 },   // 15
  { seed: 4216, T: 13 },   // 16
  { seed: 4217, T: 14 },   // 17
  { seed: 4218, T: 12 },   // 18
  { seed: 4219, T: 13 },   // 19
  { seed: 4220, T: 14 },   // 20
  { seed: 4221, T: 22 },   // 21
  { seed: 4252, T: 25 },   // 22
  { seed: 4433, T: 32 },   // 23
  { seed: 4494, T: 37 },   // 24
  { seed: 4435, T: 40 },   // 25
  { seed: 4256, T: 37 },   // 26
  { seed: 4317, T: 33 },   // 27
  { seed: 5368, T: 46 },   // 28
  { seed: 4529, T: 47 },   // 29
  { seed: 4740, T: 46 },   // 30
];
// ── /CAL ──

export const SEED0 = 4201;
export const LEVELS = BASE.map((b, i) => {
  const cal = CAL[i] || { seed: SEED0 + i, T: 99 };
  return Object.freeze({ n: i + 1, seed: cal.seed, pre: b.pre || [], rocks: b.rocks || [], logs: b.logs || [], weights: b.weights, goal: b.goal, T: cal.T, showNext: !!b.showNext });
});
/** the row before calibration (seed SEED0+i), for the calibration script */
export const SEED_STRIDE = 30;   // ── u142 integ ── (a replaced seed steps by 30: level i only ever takes SEED0 + i + 30k — never another level's)
export const baseRow = (i) => ({ ...LEVELS[i], seed: SEED0 + i, T: 99, seedStride: SEED_STRIDE });

const GROUP = (n) => Math.ceil(n / 5);   // 1: lines · 2: marked · 3: rocks · 4: logs · 5: lines+combo · 6: rocks+logs
export const groupOf = GROUP;
/** the goal in Hebrew, and the three result lines of the game screen (§2.4) */
export function goalText(L) {
  const g = L.goal, p = [];
  if (g.lines != null) p.push(g.combo != null ? `לנקות ${g.lines} נדבכים, ${g.combo} מהם בקומבו` : `לנקות ${g.lines} נדבכים`);
  if (g.marked) p.push(`לנקות את כל ${L.pre.length} האבנים המסומנות`);
  if (g.rocks) p.push(`לשבור ${L.rocks.length === 1 ? 'את הסלע' : `את כל ${L.rocks.length} הסלעים`}`);
  if (g.logs) p.push(L.logs.length === 1 ? 'להוציא את קורת הארז' : `להוציא את כל ${L.logs.length} קורות הארז`);
  return p.join(' ו');
}
export function goalsOf(L) {
  const t = goalText(L);
  return { ok: t, good: `${t} בתוך ${L.T} אבנים`, perfect: `${t} בתוך ${L.T} אבנים, עם קומבו אחד לפחות (או חצר נקייה)` };
}
