// build 165 — a robot child for the haul minigame: it reads the ground ahead and sets the wraps a little before each change (gear in
// time), keeps the speed in the flow band, steers against the bend (level B), stops in the bays and moves the rope, matches the beam to
// the tilt (level C), and brakes into the bed. Used by test/h165-models.test.mjs.
import { makeHv, HV } from '../../src/game/h165/m165-hovala.js';
export function robotHv(lv, cfg, { region = 'sw', fork = 'long' } = {}) {
  const M = makeHv({ lv, cfg, region });
  const dt = 1 / 30; let t = 0;
  const k = (g, n) => HV.ground[g] + HV.wraps[n];
  while (!M.done && t < 400) {
    const road = M.road(), i = M.sec(), g = road[i], nx = road[i + 1], toB = (i + 1) * HV.sec - M.s, L = M.L();
    if (lv === 3) { M.steerTo(fork === 'long' ? 1 : -1); M.beamTo(M.tiltAt(M.s)); }
    // the wraps: aim at 0.95 on this ground; switch to the next ground's need 2.5 amot ahead
    let g2 = g; if (nx && toB <= 2.5) g2 = nx;
    const aim = g === 't' || (nx === 't' && toB <= 4) ? 0.68 : 0.95;
    let n = 0, best = 1e9;
    for (let c = 0; c <= 3; c++) { const v1 = M.v + k(g2, c) * 0.5; const e = Math.abs(v1 - aim); if (e < best - 1e-9) { best = e; n = c; } }
    if (M.v > 1.25) n = 3; if (M.v < 0.58) n = 0;
    if (L - M.s < HV.bed) { const d = L - M.s; n = 0; for (let c = 0; c <= 3; c++) if (M.v + k('b', c) * d / 10 >= 0.22) n = c; }   // into the bed
    // level B: the bays
    if (lv === 2) {
      const steer = 2 * M.y + (M.bendAt(M.s) * HV.push * M.v * M.v) / (0.9 * Math.max(0.4, M.v));
      M.steerTo(Math.max(-1, Math.min(1, steer)));
      const pk = M.posts[M.post + 1];
      if (M.inBay() && (M.lock || pk - M.s <= Math.max(0.3, (M.v * M.v) / 1.2 - 0.6))) { M.stop(); if (M.v <= 0.05) { M.moveRope(); } }
    }
    if (!M.lock) M.ask(n);
    M.step(dt); t += dt;
  }
  return { M, res: M.result() };
}
