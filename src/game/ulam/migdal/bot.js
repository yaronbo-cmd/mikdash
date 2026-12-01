/* ── u143 ── migdal/bot.js — the scripted bot of "מגדל הנדבכים" (spec gal-2 §3.7). Pure (no DOM).
 * For each stone, for every different rotation (O: one; I, S, Z: two; others: four; a locked stone: only the current one) and every
 * allowed position in half cells, the shadow (model.ghost, §3.4) and its features:
 *   support 1 if the centre of mass is over the support area · holes: half-cell columns of the stone's bottom more than 2 units
 *   above what is under them · over: cells outside the platform's width · top: the height in cells after the drop · dist: the
 *   centre of mass from the platform's centre, in cells.
 * The score: race 1000·support − 20·holes − 8·over + 15·top − 3·dist; puzzle 1000·support − 20·holes − 8·over − 25·top − 3·dist
 * − 1000·[top > L]; survival 1000·support − 25·holes − 10·over − 10·top − 4·dist. Ties: the smaller |k − centre|, then the smaller
 * rotation. "חיזוק" (the lead's rule, §3.7): when one is left, the tower has settled and is at least 4 cells high — (a) whenever the
 * look-ahead finds that none of its 6 places survives (then it chooses again, once per stone), and (b) otherwise after every 5th
 * placed stone. A child's noise from
 * mulberry32(botSeed): 10% the second-best place; 20% the position moves half a cell right or left (half and half).
 * Look-ahead in the physics (the lead's change to §3.7): the 6 best places by the score are each tried on the real world inside
 * g.trial (model.js: everything — bodies, the engine's pairs and cached impulses, the detector's order, the game's state — is
 * saved and put back exactly, so the trial is the real future and the real game is not changed by a single bit): the stone is
 * dropped from the hanging height and the world runs until the tower settles. A place where a stone falls (in a puzzle, also one
 * where the tower crosses the line) is rejected; the best place left is chosen; when none is left, the one that loses the fewest
 * stones (then the score). The child's noise comes after that choice ("second best" = the next in that order). (Decision,
 * reported: a cloned world was tried first and disagreed with the real one in ~20% of the drops — matter's cached contact
 * impulses and the detector's sort order are part of the state — hence the exact save/restore.)
 * (Decision, reported: `top` is read as the stone's own top after the drop, -ghost.top / 24 cells. Read as the whole tower's height,
 * every place below the current top scores the same, and the bot built thin spires; measured, both readings lose about as many
 * stones, and the stone's own top keeps puzzles low.) */
import { rng } from '../gazit/model.js';
import { orient, rotsOf, CELL } from './shapes.js';
import { leftRange } from './model.js';

export const LOOK = 6;
/** try one place on the game itself inside g.trial (everything is put back exactly): { lost, crossed } */
export function tryPlace(g, c) {
  if (c.f.gh.fall) return { lost: 1, crossed: false };
  return g.trial((t) => {
    const f0 = t.fallen;
    t.drop(c.rot, c.left);
    let n = 0;
    do { t.tick(); } while (t.status === 'play' && !t.settled && ++n < 3000);
    return { lost: t.fallen - f0, crossed: t.def.mode === 'puzzle' && t.height > t.def.L + 0.02 };
  });
}
/** the candidates in the order of the look-ahead: the first `look` by the score, tried; the surviving first */
export function lookOrder(g, C = candidates(g), look = LOOK) {
  const top = C.slice(0, look);
  const tried = top.map((c, j) => ({ c, j, ...tryPlace(g, c) }));
  const ok = tried.filter((t) => !t.lost && !t.crossed), bad = tried.filter((t) => t.lost || t.crossed);
  bad.sort((x, y) => x.lost - y.lost || x.crossed - y.crossed || x.j - y.j);
  return [...ok, ...bad].map((t) => ({ ...t.c, lost: t.lost, crossed: t.crossed })).concat(C.slice(look));
}

export function features(g, key, rot, left, cell) {
  const gh = g.ghost(key, rot, left, cell);
  const o = orient(key, rot), w = o.w * cell;
  if (gh.fall) return { gh, support: 0, holes: o.w * 2, over: 4, top: g.height, dist: Math.abs(left + w / 2) / CELL };
  const top = -gh.top / CELL;   // the stone's own top after the drop (see the note in the header)
  return { gh, support: gh.ok ? 1 : 0, holes: gh.holes, over: gh.over, top, dist: Math.abs(gh.com.x) / CELL };
}
export function scoreOf(def, f) {
  if (def.mode === 'race') return 1000 * f.support - 20 * f.holes - 8 * f.over + 15 * f.top - 3 * f.dist;
  if (def.mode === 'puzzle') return 1000 * f.support - 20 * f.holes - 8 * f.over - 25 * f.top - 3 * f.dist - 1000 * (f.top > def.L + 0.02 ? 1 : 0);
  return 1000 * f.support - 25 * f.holes - 10 * f.over - 10 * f.top - 4 * f.dist;
}
/** every candidate for the hanging stone, best first */
export function candidates(g) {
  const h = g.hang; if (!h) return [];
  const def = g.def, out = [];
  const rots = h.haz.lock || def.noTurn ? [h.rot] : Array.from({ length: rotsOf(h.key) }, (_, r) => r);
  for (const rot of rots) {
    const o = orient(h.key, rot), w = o.w * h.cell, [lo, hi] = leftRange(def.plat, w), centre = -w / 2 / 12;
    for (let left = lo; left <= hi; left += 12) {
      const f = features(g, h.key, rot, left, h.cell);
      out.push({ rot, left, k: left / 12, score: scoreOf(def, f), tie: Math.abs(left / 12 - centre), f });
    }
  }
  out.sort((a, b) => b.score - a.score || a.tie - b.tie || a.rot - b.rot || a.left - b.left);
  return out;
}
/** the bot as a player for model.playOut: botSeed 0 = no noise; look = how many places the look-ahead tries (0 = none) */
export function makeBot(botSeed = 0, look = LOOK) {
  const R = botSeed ? rng(botSeed) : null;
  let lastHelpAt = 0, rescuedAt = -1;
  return (g) => {
    const canHelp = () => g.help > 0 && g.height >= 4 && g.canReinforce();
    if (g.used > 0 && g.used % 5 === 0 && g.used !== lastHelpAt && canHelp()) { lastHelpAt = g.used; return { reinforce: true }; }
    let C = candidates(g); if (!C.length) return null;
    if (look > 0) {
      C = lookOrder(g, C, look);
      if ((C[0].lost || C[0].crossed) && rescuedAt !== g.used && canHelp()) { rescuedAt = g.used; return { reinforce: true }; }   // (a): then it chooses again
    }
    let m = C[0];
    if (R) {
      const a = R(), b = R(), c = R();
      if (a < 0.1 && C[1]) m = C[1];
      if (b < 0.2) {
        const o = orient(g.hang.key, m.rot), [lo, hi] = leftRange(g.def.plat, o.w * g.hang.cell);
        const left = Math.max(lo, Math.min(hi, m.left + (c < 0.5 ? 12 : -12)));
        m = { ...m, left };
      }
    }
    return { rot: m.rot, left: m.left };
  };
}
