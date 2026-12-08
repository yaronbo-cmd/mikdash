// build 165 — a robot child for the split minigame: the line on the grain, the wedges in rounds (never two notches apart), clean blows,
// water in small doses from the uphill side (level B), iron in the hard holes and wood in the soft ones, iron first (level C).
import { makeBk } from '../../src/game/h165/m165-bkia.js';
export function robotBk(lv, cfg, { region = 'sw', follow = 'grain' } = {}) {
  const M = makeBk({ lv, cfg, region });
  if (follow === 'grain') M.draw(M.grain.p, M.grain.a); else M.draw(M.C.need, M.grain.a);
  const n0 = () => M.wedges.length;
  M.place(lv === 3 ? (M.C.rock[0] === 's' ? 'wood' : 'iron') : undefined);
  while (M.placed < n0()) { const w = M.wedges[M.placed]; M.place(lv === 3 ? (w.soft ? 'wood' : 'iron') : undefined); }
  let guard = 0;
  // iron in rounds: always the shallowest iron wedge, clean
  const irons = () => M.wedges.filter((w) => w.kind === 'iron');
  while (irons().some((w) => w.d < 3) && guard++ < 500) { const w = irons().filter((q) => q.d < 3).sort((a, b) => a.d - b.d || a.i - b.i)[0]; M.hit(w.i, true); }
  // wood: one dose at a time, the driest first, the uphill side first
  const slope = M.C.slope || 0;
  while (M.wedges.some((w) => w.kind === 'wood' && w.d < 3) && guard++ < 1500) {
    const woods = M.wedges.filter((w) => w.kind === 'wood' && w.d < 3).sort((a, b) => a.d - b.d || (slope > 0 ? a.i - b.i : b.i - a.i));
    const w = woods[0]; const per = w.thirsty ? 6 : 3;
    if (w.wet + 3 > per * 4 - 1) break;
    M.water(w.i);
  }
  const split = M.strike();
  return { M, res: M.result(), split };
}
