/* ── havana ── h131/ghost8.js — the whole altar as a gold shadow over the frame and the pour (Middot 3:1: 32×32; up one and in one, the
 * yesod; up five and in one, the sovev; up three and in one, the horns' place; heights in amot, the יסוד's course first): the child sees
 * that his frame and his pour are the foot of THIS. ── /havana ── */
import { BOOK } from '../world/grid.js';
import { goldMat, ghostBox } from '../olam/ghost.js';

export function altarGhost(X) {
  const T = X.THREE, S8 = BOOK.s08, [x0, z0, x1, z1] = S8.altar, F = S8.floor, mat = goldMat(T, 0), g = new T.Group();
  const steps = [[0, 1], [1, 6], [2, 9], [3, 10]];   // (inset per side in amot, top in amot over the floor)
  let y = F;
  for (const [i, top] of steps) { g.add(ghostBox(T, mat, x0 + i, z0 + i, x1 - i, z1 - i, y, F + top)); y = F + top; }
  return g;
}
