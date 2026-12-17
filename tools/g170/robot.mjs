/* ── g170 (build 170) ── tools/g170/robot.mjs — plays the golshim model without a browser, with the page's own robot hands
 * (src/game/golshim/bot.js). playRound({ kind, seed, cargo, alt, facePush, invertY }) → { W, sum } ── /g170 ── */
import { createWorld, step, summaryOf, CAL } from '../../src/game/golshim/model.js';
import { makeBot } from '../../src/game/golshim/bot.js';

export function playRound({ kind = 'normal', seed = 1, cargo = 0, alt = false, facePush = null, invertY = false, maxT = 400, dt = 1 / 30 } = {}) {
  const save = CAL.facePush; if (facePush != null) CAL.facePush = facePush;
  const W = createWorld({ cargo, alt, invertY }), bot = makeBot(kind, seed);
  while (W.phase !== 'end' && W.t < maxT) step(W, dt, bot(W));
  CAL.facePush = save;
  return { W, sum: summaryOf(W) };
}
