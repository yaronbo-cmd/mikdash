// build 165 — a robot child for the wall minigame: it plays one of the solver's arrangements (every joint tied), each stone landed in
// the swing and slid left to its neighbour. Used by test/h165-models.test.mjs.
import { makeCh, solveCh } from '../../src/game/h165/m165-choma.js';
export function robotCh(lv, cfg, { pick = 0, mine = { id: 'mine', len: 2, q: 'sharp' }, swing = true } = {}) {
  const sols = solveCh(lv, cfg, { cap: 30, full: true }); const sol = sols[pick % sols.length];
  const M = makeCh({ lv, cfg, mine });
  for (const course of sol.seqs) {
    course.forEach((seq, r) => {
      if (M.row !== r) M.turn();
      let x = M.cur().start;
      for (const l of seq) {
        const t = M.pile.find((q) => q.len === l && q.mine) || M.pile.find((q) => q.len === l);
        if (!t) throw new Error('no stone of ' + l);
        const out = M.place(t.id, x, -1, { swing }); if (!out.ok) throw new Error('refused ' + out.why + ' at ' + x);
        x += l;
      }
    });
  }
  return { M, res: M.result(), sol };
}
