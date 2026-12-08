// build 165 — a robot child for the fill minigame (levels A and B): pour a little where the deficit is, drag the surplus to the lows
// with the rake, roll once per layer. Used by test/h165-models.test.mjs.
import { makeMl, W } from '../../src/game/h165/m165-miluy.js';
export function robotMl(lv, cfg) {
  const M = makeMl({ lv, cfg });
  const H = () => Array.from({ length: W }, (_, x) => M.top(x) + 1);
  const RUB = 5, minX = (rub) => (lv === 2 && !rub ? 2 : 0);
  for (let layer = 0; layer < 3 && !M.done; layer++) {
    for (let g = 0; g < 120; g++) {
      const t = H();
      const stripLow = lv === 2 && (t[0] < M.line + 1 || t[1] < M.line + 1 || t[2] < M.line);
      const def = t.reduce((s, v) => s + Math.max(0, M.line - v), 0), sur = t.reduce((s, v) => s + Math.max(0, v - M.line), 0);
      if (def > sur || stripLow || (g % 4 === 3 && t.some((v, x) => x >= minX(false) && v < M.line))) {
        let lo = 0; if (!stripLow) { let w = 1e9; for (let x = minX(false); x < W; x++) if (t[x] < w) { w = t[x]; lo = x; } }
        const pt = [7, 22, 37].map((p, i) => [Math.abs(p - lo), i]).sort((a, b) => a[0] - b[0])[0][1];
        M.call(pt, stripLow ? 'rubble' : 'earth'); M.tilt(0.5); for (let i = 0; i < 12; i++) M.step(1 / 30); M.tilt(0); M.settle(120);
      }
      for (let it = 0; it < 80; it++) {
        const u = H(); let bx = -1, b = 0;
        for (let x = lv === 2 ? 2 : 0; x < W; x++) { const c = M.at(x, u[x] - 1); if ((c === 2 || c === RUB) && u[x] - M.line > b) { b = u[x] - M.line; bx = x; } }
        if (bx < 0) break;
        const rub = M.at(bx, u[bx] - 1) === RUB;
        let tgt = -1, d = 99;
        for (let x = minX(rub); x < W; x++) if (u[x] < M.line && Math.abs(x - bx) < d) { d = Math.abs(x - bx); tgt = x; }
        if (tgt < 0) break;
        if (!M.drag(bx, tgt)) break;
      }
      const v = H(); if (v.every((h) => h >= M.line && h <= M.line + 1)) break;
    }
    M.roll(0, W - 1);
  }
  return { M, res: M.finish() };
}

/** level C: open the pit, cut every hump between the inlet and the pit down to a slope that only falls toward the pit (never into the
 * rock), heap the clods as a berm just west of the pit, pack it, rain. */
export function robotMlC(cfg, { berm = true, open = true } = {}) {
  const M = makeMl({ lv: 3, cfg }); const C = M.C;
  const top = (x) => M.top(x) + 1;
  M.setFlag(berm ? C.pit - 6 : W - 2);
  if (open) for (let x = C.pit - 1; x <= C.pit + 1; x++) for (let y = M.top(x); y > M.pitY[1]; y--) M.dig(x, y);
  // the channel's profile from the inlet's side to the pit: never rising toward the pit
  const rockTop = (x) => { let r = -1; for (let y = 0; y < 20; y++) if (M.at(x, y) === 1 && y >= 3) r = y; return r; };
  let p = top(W - 1);
  const want = {};
  for (let x = W - 1; x >= C.pit + 2; x--) { p = Math.min(p, top(x)); p = Math.max(p, rockTop(x) + 1); want[x] = p; }
  // a gentle fall into the pit: the last 6 columns one clod lower
  for (let x = C.pit + 2; x <= C.pit + 7 && x < W; x++) if (want[x] - 1 > rockTop(x)) want[x] = Math.min(want[x], want[C.pit + 8] != null ? want[C.pit + 8] - 1 : want[x]);
  for (let x = C.pit + 2; x < W; x++) for (let y = M.top(x); y >= want[x]; y--) M.dig(x, y);
  if (berm) {
    // more clods for the berm from the channel's floor near the pit, if the berm is low
    let k = 0; while (top(C.pit - 6) - top(C.pit - 9) < 3 && k++ < 12) { const x = C.pit + 2 + (k % 3); if (!M.dig(x, M.top(x))) break; }
    M.packBerm();
  }
  M.cloud(); for (let i = 0; i < 30 * 12; i++) M.step(1 / 30);
  return { M, res: M.finish() };
}
