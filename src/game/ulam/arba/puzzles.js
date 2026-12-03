/* ── u153 ── arba/puzzles.js — the 30 puzzles of "ארבע בנדבך" (spec gal-4 §2.5, §10.1.5), the even stations 2…60.
 * A puzzle (§10.1.5): { n (its station), kind, depth, pop, board, first } and the child is to move:
 *   kind 'win'    — make a whole course (four) within `depth` of your moves; the builder answers every move by the move that puts
 *                   your four furthest off (by the solver; ties by the fixed order [3,2,4,1,5,0,6], drops before pops).
 *   kind 'double' — the same with depth 2, and the right first move makes TWO immediate threats at once.
 *   kind 'block'  — the builder threatens; after each of your `depth` moves he must not be able to force four within the builder
 *                   moves that are left; he answers by the move that leaves you the fewest right answers (ties: the fixed order).
 *   board: 6 strings, top row first: '.' empty, 'x' yours (white), 'o' the builder's (gold), '#' a rock (counts for nobody,
 *          stones stack on it), '*' the cornerstone (counts for BOTH sides, §2.5.1).
 *   first: every right first move (a move int: 0…6 drop, 7…13 pop column n−7). Each puzzle here has exactly one.
 * The boards were found by a one-off search over self-played games (one puzzle a game) and are verified on ALL branches by the
 * independent solver tools/p153-arba-solve.mjs and by test/u153-arba.test.mjs: the right first moves are exactly `first`, the
 * win is not shorter than `depth`, the builder's answers in the game (engine.js puzzleReply) are the solver's. */

export const PUZZLES = [
  { n: 2, kind: 'win', depth: 1, pop: false, first: [4], board: ['...x...', '...o...', '...x...', '.o.o...', '.oxxox.', 'oxoooxx'] },
  { n: 4, kind: 'win', depth: 1, pop: false, first: [1], board: ['.......', '.......', '.......', '.x..o..', '.x.oo..', '.x.xo..'] },
  { n: 6, kind: 'win', depth: 1, pop: false, first: [1], board: ['.......', 'o......', 'x......', 'o.o....', 'ooxxxoo', 'oxxxoxx'] },
  { n: 8, kind: 'block', depth: 1, pop: false, first: [2], board: ['.......', '.......', '.......', '.......', '.o.oo..', 'xoxxox.'] },
  { n: 10, kind: 'block', depth: 1, pop: false, first: [2], board: ['.......', '.......', '.......', '.....x.', '.....x.', 'oo.o.ox'] },
  { n: 12, kind: 'block', depth: 1, pop: false, first: [1], board: ['...o...', '...o...', 'xo.x...', 'oo.o..o', 'xo.xx.x', 'xxoox.x'] },
  { n: 14, kind: 'win', depth: 2, pop: false, first: [2], board: ['......x', '......o', '......x', '...o..x', '.x.x.xo', 'ooxooox'] },
  { n: 16, kind: 'win', depth: 2, pop: false, first: [4], board: ['.......', '......x', '...o..o', '...xx.o', '...oxoo', '.xoxoxx'] },
  { n: 18, kind: 'win', depth: 2, pop: false, first: [5], board: ['.......', '.......', '.......', '.......', 'ox.o...', 'oo.xx..'] },
  { n: 20, kind: 'double', depth: 2, pop: false, first: [2], board: ['.......', '.......', '.......', '...o...', '.x.x..o', 'oxxoxoo'] },
  { n: 22, kind: 'double', depth: 2, pop: false, first: [4], board: ['.......', '.......', '.x.....', '.o.....', 'ooox..x', 'xoxx..o'] },
  { n: 24, kind: 'double', depth: 2, pop: false, first: [4], board: ['.......', '.......', '.......', '.....x.', '.o.x.x.', 'ooxoxoo'] },
  { n: 26, kind: 'win', depth: 1, pop: true, first: [10], board: ['.x.x...', '.o.x...', '.x.o...', 'ooxo..o', 'oxox.ox', 'xoxxoxo'] },
  { n: 28, kind: 'win', depth: 2, pop: true, first: [12], board: ['o...ooo', 'x...xoo', 'x...oxx', 'o.o.xox', 'o.x.oxx', 'oxoxxxo'] },
  { n: 30, kind: 'win', depth: 2, pop: true, first: [10], board: ['...o..o', '...o.xx', 'x..x.xo', 'ooxx.ox', 'xxooxox', 'ooxxoox'] },
  { n: 32, kind: 'win', depth: 1, pop: false, first: [6], board: ['.......', '.......', '.......', 'o..o..x', 'x..x..x', 'o..o..*'] },
  { n: 34, kind: 'win', depth: 2, pop: false, first: [2], board: ['.......', '.......', '.......', '......o', '.*.x.ox', 'xxoxoxo'] },
  { n: 36, kind: 'win', depth: 3, pop: false, first: [6], board: ['.x.o...', '.ooxo..', '.xxxo..', '.ooox.x', '.oxxxoo', 'xooxxxo'] },
  { n: 38, kind: 'win', depth: 3, pop: false, first: [0], board: ['.......', '.......', '...o...', '.x.x..o', '.xxxo.o', '.ooxoox'] },
  { n: 40, kind: 'win', depth: 3, pop: false, first: [1], board: ['.......', '.......', '..o...o', 'oxx...o', 'oxo..xx', 'xoxx.oo'] },
  { n: 42, kind: 'block', depth: 2, pop: false, first: [5], board: ['.......', '.......', '...o..x', '...o..o', '..oxoxx', '.oox#xo'] },
  { n: 44, kind: 'block', depth: 2, pop: false, first: [1], board: ['.......', '...x...', '...x...', 'o..o...', 'oooxx.#', 'xoxox.x'] },
  { n: 46, kind: 'block', depth: 2, pop: false, first: [2], board: ['...xx..', '...oo..', '...xx.o', '...oo.x', 'ooxooxx', 'xxoxo#x'] },
  { n: 48, kind: 'win', depth: 3, pop: false, first: [0], board: ['.o..o..', '.o.xo..', 'ox.ox..', 'xo.xo..', 'xx.xo.o', 'xo.xoxx'] },
  { n: 50, kind: 'win', depth: 3, pop: true, first: [10], board: ['...x...', '..oo...', '.oox...', '.oxx...', 'xxoo...', 'oxxxoxo'] },
  { n: 52, kind: 'win', depth: 3, pop: false, first: [5], board: ['.o.....', '.o.x...', '.x.o..x', '.o.*..x', '.xxo.xo', 'oxox.ox'] },
  { n: 54, kind: 'win', depth: 4, pop: false, first: [4], board: ['.......', '.......', '.....ox', '.....xo', '..x..xo', 'xo#oxxo'] },
  { n: 56, kind: 'win', depth: 4, pop: false, first: [0], board: ['.......', '.......', '...x...', '.o.o...', '.x.xo..', 'xo.xo.o'] },
  { n: 58, kind: 'win', depth: 4, pop: false, first: [3], board: ['.......', '.......', '.o....x', '.x....o', 'xx.x..o', 'oo.xo.o'] },
  { n: 60, kind: 'win', depth: 4, pop: false, first: [5], board: ['.......', '.......', '...o...', '...o.o.', '...x.xx', '.oxo.ox'] },
];
export const puzzleOf = (n) => PUZZLES.find((p) => p.n === +n) || null;

/** the line over the board (Hebrew; no clock, no countdown) */
export function puzzleLine(p) {
  const N = (d) => (d === 1 ? 'במהלך אחד' : `בעוד ${d} מהלכים שלך`);
  if (p.kind === 'block') return p.depth === 1 ? 'הבנאי מאיים לנצח במהלך הבא. עצור אותו!' : 'הבנאי מתכנן נדבך בעוד שני מהלכים. עצור אותו, פעמיים!';
  if (p.kind === 'double') return 'צור שני איומים בבת אחת, ואז השלם נדבך';
  if (p.pop) return `השלם נדבך ${N(p.depth)}, בעזרת שליפה`;
  if (p.board.some((r) => r.includes('*'))) return `השלם נדבך ${N(p.depth)}. אבן ראש הפינה נספרת לשניכם`;
  if (p.depth >= 3) return `ניצחון כפוי: השלם נדבך ${N(p.depth)}, מול כל תשובה של הבנאי`;
  return `השלם נדבך ${N(p.depth)}`;
}
/** the puzzle's name on the station row */
export function puzzleName(p) {
  if (p.kind === 'block') return p.board.some((r) => r.includes('#')) ? 'חסום, עם סלע' : 'חסום';
  if (p.kind === 'double') return 'שני איומים';
  if (p.pop) return 'שליפה';
  if (p.board.some((r) => r.includes('*'))) return 'אבן ראש פינה';
  if (p.board.some((r) => r.includes('#'))) return 'ניצחון כפוי, עם סלע';
  return p.depth >= 3 ? 'ניצחון כפוי' : 'השלם';
}
