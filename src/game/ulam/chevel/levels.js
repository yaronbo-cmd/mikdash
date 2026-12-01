/* ── u142 ── chevel/levels.js — "חבל המידה": the 12 maps, literally as docs/specs/mischakei-beinayim-he.md v4 §5.2 + §5.3.
 *  Coordinates (x, y) on the 96×96 grid, centre (48,48), y grows downward. The player always starts at (48,82); the n opponents start
 *  on the ring of radius 34 at θᵢ = 90° + 360°·i/(n+1), i = 1…n, in the table's order (see model.js startPositions).
 *  ch: 'z' = זהיר (careful), 'h' = חמדן (greedy), 'c' = צייד (hunter).
 *  pillars: blocked discs of radius 2 · wall: rows y = 48–49 blocked across the plaza with the gap's columns open ·
 *  stones: { n, r, from, step } = n single cells on a circle of radius r around the centre, from `from`° every `step`°.
 *  Thresholds (§5.2): the peak percentage of the plaza for רגיל / טוב / מושלם. */
export const GROUP_GOALS = [
  { levels: [1, 2, 3], ok: 20, good: 35, perfect: 50 },
  { levels: [4, 5, 6], ok: 25, good: 40, perfect: 60 },
  { levels: [7, 8, 9], ok: 25, good: 45, perfect: 65 },
  { levels: [10, 11, 12], ok: 30, good: 50, perfect: 75 },
];

export const LEVELS = [
  { id: 1, opp: ['z', 'z'], oppSpeed: 7, pillars: [], wall: null, stones: null, seed: 5101 },
  { id: 2, opp: ['z', 'z'], pillars: [], wall: null, stones: null, seed: 5102 },
  { id: 3, opp: ['z', 'z'], zLW: [5, 8], pillars: [[48, 48]], wall: null, stones: null, seed: 5103 },
  { id: 4, opp: ['z', 'z', 'h'], pillars: [[48, 48], [30, 48], [66, 48]], wall: null, stones: null, seed: 5104 },
  { id: 5, opp: ['z', 'h', 'z'], pillars: [[36, 36], [60, 36], [36, 60], [60, 60]], wall: null, stones: null, seed: 5105 },
  { id: 6, opp: ['h', 'z', 'h'], pillars: [[48, 48], [48, 30], [48, 66], [30, 48], [66, 48]], wall: null, stones: null, seed: 5106 },
  { id: 7, opp: ['z', 'h', 'c', 'z'], pillars: [], wall: { gap: [43, 52] }, stones: null, seed: 5107 },
  { id: 8, opp: ['z', 'c', 'h', 'z'], pillars: [[24, 30], [72, 30]], wall: { gap: [43, 52] }, stones: null, seed: 5108 },
  { id: 9, opp: ['h', 'c', 'z', 'h'], pillars: [[24, 30], [72, 30], [24, 66], [72, 66]], wall: { gap: [20, 29] }, stones: null, seed: 5109 },
  { id: 10, opp: ['z', 'c', 'h', 'c', 'z'], pillars: [[48, 48]], wall: null, stones: { n: 12, r: 20, from: 0, step: 30 }, seed: 5110 },
  { id: 11, opp: ['h', 'c', 'z', 'c', 'h'], pillars: [[36, 36], [60, 36], [36, 60], [60, 60]], wall: null, stones: { n: 16, r: 24, from: 0, step: 22.5 }, seed: 5111 },
  { id: 12, opp: ['h', 'c', 'h', 'c', 'z'], pillars: [[48, 30], [30, 48], [66, 48]], wall: { gap: [43, 52] }, stones: { n: 12, r: 20, from: 15, step: 30 }, seed: 5112 },
];

/* ── u142 review round 1 ── "מושלם" per level after the hunters were weakened (model.js CFG.huntR142 / decideHunter) and re-measured with
 *  tools/p142-chevel-measure.mjs (20 player variations, 5-minute cap): on every level where the scripted player reached "מושלם" in
 *  under 5% of runs, the threshold went down in 5-point steps until 5%–15% of runs reach it, never below that level's "טוב" + 10.
 *  רגיל and טוב are the spec's (GROUP_GOALS above, unchanged). Levels 8–12 stop at the floor (good + 10). Table: docs/makel/bniya-142-he.md */
export const PERFECT_142 = { 6: 50, 7: 55, 8: 55, 9: 55, 10: 60, 11: 60, 12: 60 };
export function goalsOf(id) {
  const g = GROUP_GOALS.find((q) => q.levels.includes(+id)) || GROUP_GOALS[0];
  const perfect = PERFECT_142[+id] != null ? Math.max(g.good + 10, PERFECT_142[+id]) : g.perfect;
  return { ok: g.ok, good: g.good, perfect };
}
export function levelOf(id) {
  const n = Math.max(1, Math.min(12, parseInt(id, 10) || 1));
  return { ...LEVELS[n - 1], goals: goalsOf(n) };
}
/** what is new in each group (the table's "מה חדש" column), for the level's start card */
export const GROUP_NEW = ['2 זהירים, רחבה ריקה', '3 יריבים, מהם חמדן; עמודים שחוסמים מעבר', '4 יריבים, מהם צייד; מעבר צר בין שני חצאי הרחבה', '5 יריבים, שני ציידים; אבני נגף שמאטות את מי שעם חבל פתוח'];
export const CH_HE = { z: 'זהיר', h: 'חמדן', c: 'צייד' };
