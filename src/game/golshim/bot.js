/* ── g170 (build 170) ── golshim/bot.js — the robots' hands (one policy for the node robot tools/g170/robot.mjs and the page's
 * `&bot=normal|perfect|newbie|hold|idle`, which plays by itself for real in-game screenshots and the frame-rate check).
 *   normal  = "ילד רגיל": pulls a little late or early, steers to the gates roughly, jumps on about half the rides, nose ±8°
 *   perfect = pulls on the centre of the gold strip, straight, levels the nose exactly
 *   newbie  = a first try: lets the first two waves pass, jumps late · hold = left thumb down all the time · idle = touches nothing
 * makeBot(kind, seed) → (W) => input for step(). Reads the model only (no DOM). ── /g170 ── */
import { hudOf, faceS, CAL } from './model.js';

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

export function makeBot(kind = 'normal', seed = 1) {
  const R = rng(seed);
  const plan = { pullAt: null, wantJump: false, jumpAt: null, rStart: null, waveN: -1, aimPitch: 0 };
  return function bot(W) {
    const H = hudOf(W), inp = {};
    if (W.phase === 'open') return { skip: kind !== 'idle' };
    if (kind === 'idle') return {};
    // steering: to the next gate (perfect: exactly; normal: roughly), straight while the window is open
    const g = W.gates.find((q) => !q.done && q.z > W.z && q.z - W.z < 260);
    const rock = W.rocks.find((r) => r.z > W.z && r.z - W.z < 60 && Math.abs(r.x - W.x) < 7);
    let tx = g ? g.x + (kind === 'perfect' ? 0 : (R() - 0.5) * 6) : 0;
    if (rock) tx = rock.x + (W.x >= rock.x ? 10 : -10);
    let dx = Math.max(-60, Math.min(60, (tx - W.x) * (kind === 'perfect' ? 3 : 2)));
    let dy = 0;
    if (H.next && H.next.open && !W.ride) {
      dx *= 0.25;   // straighten for the entry
      const w = W.waves.find((x) => x.state === 'come' && !x.tried);
      if (plan.waveN !== w.n) {
        plan.waveN = w.n;
        const mid = (w.band[0] + w.band[1]) / 2;
        const late = kind === 'perfect' ? 0 : (R() - 0.45) * (w.band[1] - w.band[0]) * 1.6;
        plan.pullAt = mid + 0.06 + late;   // s at which to start pulling (the 200 ms move it ~0.05–0.1 toward the crest)
        if (kind === 'newbie' && w.n < 2) plan.pullAt = -1;
      }
      if (H.next.s != null && H.next.s <= plan.pullAt) dy = 40;
    }
    if (kind === 'hold') { dy = 40; dx = 0; }
    if (W.ride && !W.air) {
      const s = faceS(W.ride, W.z);
      if (plan.wantJump === null || plan.rideN !== W.ride.n) { plan.rideN = W.ride.n; plan.wantJump = kind === 'perfect' ? true : R() < 0.55; plan.jumpS = kind === 'newbie' ? 0.2 : 0.12 + R() * 0.15; }
      if (s != null && (s > 0.55 || (plan.wantJump && s > plan.jumpS))) dy = -40;          // climb back up toward the crest
      else if (s != null && s < 0.1 && !plan.wantJump) dy = 30;
      if (plan.wantJump && s != null && s < plan.jumpS) { inp.rDown = true; plan.wantJump = false; plan.rStart = W.t; plan.aimPitch = kind === 'perfect' ? 0 : (R() - 0.5) * 16; }
    }
    if (W.air) {
      // drag vertically so the nose ends near the aim (the robot reads the nose; a child reads the picture): past 30 px first to
      // lock the axis, then to the exact distance (1° per 3 px)
      const want = plan.aimPitch - W.air.pitch0, need = -want / CAL.pitchPerPx;
      if (Math.abs(want) > CAL.selfLevel - 1) inp.r = W.air.axis ? { dx: 0, dy: need } : { dx: 0, dy: Math.sign(need) * (CAL.lockPx + 2) };
    }
    inp.l = (dx || dy) ? { dx, dy } : null;
    return inp;
  };
}
