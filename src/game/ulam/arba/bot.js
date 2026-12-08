/* ── u153 ── arba/bot.js — the player bot of "ארבע בנדבך" (spec gal-4 §2.9): the same engine at depths 2 / 6 / 10 = a beginner /
 * a good child / a strong one, with the full evaluation and the same 200,000-node cap. Used by the calibration and the target
 * numbers (tools/p153-arba-*.mjs), the hint (index/view) and the tests. Deterministic: the same board, the same move.
 *   botMove(P, depth) → move int · playMatch({...}) → { winner, childMoves, plies, line } · playPuzzle(p, depth) → solved? */
import { emptyBoard, boardFrom, ORDER } from './rules.js';
import { Pos, search, builderSearch, MOVER_WINS, OTHER_WINS, NODE_CAP, puzzleReply, puzzleCorrect } from './engine.js';

export const DEPTH = { start: 2, good: 6, strong: 10 };
export const CHILD = 0, BUILDER = 1;

/** the bot's move for the side to move (fp: the side that moved first in this game, for the parity rule) */
export function botMove(P, depth, o = {}) {
  return search(P, { depth, full: true, order: o.order || ORDER, cap: o.cap || NODE_CAP, fp: o.fp }).move;
}

/**
 * One match, the bot (side 0, "the child") against the station's builder (side 1).
 *   o: { grade, pref, pop, depth (the bot's), starter: 'child'|'builder', opening (the bot's first column, 0…6, or null) }
 * → { winner: 'child'|'builder'|'draw', childMoves, plies, line: [move ints] }
 */
export function playMatch(o) {
  const fp = o.starter === 'builder' ? BUILDER : CHILD;
  const P = Pos.from(emptyBoard(), fp, !!o.pop);
  const line = [];
  let childMoves = 0, first = true;
  for (;;) {
    if (P.maxPly && P.ply >= P.maxPly) return { winner: 'draw', childMoves, plies: P.ply, line };
    let m;
    if (P.side === CHILD) {
      if (first && o.opening != null && P.canDrop(o.opening)) m = o.opening;
      else m = botMove(P, o.depth, { fp });
      first = false;
      childMoves++;
    } else {
      const S = builderSearch(P, o.grade, o.pref || ORDER, { fp }); S.step(Infinity); m = S.result.move;
    }
    if (m < 0) return { winner: 'draw', childMoves, plies: P.ply, line };
    const mover = P.side;
    const st = P.make(m); line.push(m);
    if (st === MOVER_WINS || st === OTHER_WINS) {
      const w = st === MOVER_WINS ? mover : mover ^ 1;
      return { winner: w === CHILD ? 'child' : 'builder', childMoves, plies: P.ply, line };
    }
  }
}

/** the bot plays a puzzle against the puzzle's builder (puzzleReply); → true when it solves it on the first try */
export function playPuzzle(p, depth) {
  const P = Pos.from(boardFrom(p.board), CHILD, p.pop);
  const fp = CHILD;
  for (let k = p.depth; k >= 1; k--) {
    const m = botMove(P, depth, { fp });
    if (!puzzleCorrect(P, m, p.kind === 'block' ? 'block' : 'win', k)) return false;
    const st = P.make(m);
    if (st === MOVER_WINS && p.kind !== 'block') return true;
    if (k === 1) return true;
    const r = puzzleReply(P, p.kind === 'block' ? 'block' : 'win', k - 1);
    if (r < 0) return p.kind === 'block';
    const s2 = P.make(r);
    if (s2 === OTHER_WINS && p.kind !== 'block') return true;
  }
  return true;
}
