/* ── u148 ── regel/bot.js — the scripted bot of "עולה הרגל" (spec gal-3 §3.9). It plays the game itself: every decision copies
 * the run (cloneRun) and tries short plans in the real engine, like the tower's g.trial.
 *   1. Every 6 steps (0.1 s), when no action of its own is still waiting: up to 12 short plans (PLANS) are simulated 1.2 s ahead.
 *      Score: 1,000 when it neither crashes nor stumbles, +10 a fruit, −1 an action; a tie goes to the first in the list.
 *      (Our additions, reported: see evalPlan, fixable, waitHelps — a plain 1.2 s look-ahead cannot see the jump after a jump.)
 *   2. A child's noise: the chosen action comes out after a reaction delay ρ, uniform in 11…19 steps (0.18–0.32 s) — the bot has
 *      decided on an "old" state. (Our reading, reported: it plans for its usual delay, i.e. it looks at the world as it will be
 *      NOMINAL = 15 steps from now, and the real delay is ρ; a child sees the road 60 m ahead and moves early, but not exactly.)
 *      With p_e = 0.02 + 0.01·(v − 10)/2 a decision that is not "—" comes 9 steps later still; with p 0.10 the second best plan
 *      (fewer fruits, never less safe) is taken when there is one.
 *   3. Every draw is from mulberry32(botSeed) (gazit/model.js rng).
 * playBot(def, { seed, noise }) → { R, log }: the whole run, its log of { step, act }. The noiseless bot acts at once. */
import { rng } from '../gazit/model.js';
import { makeRun, cloneRun, stepRun, act, speedOf } from './model.js';

export const ROBUST = [-4, 4], SAFE_STEPS = 48, STUMBLE_GRACE = 15, WAIT_DEPTH = 10, EVERY = 6, HORIZON = 72, NOMINAL = 15, RHO = [11, 19], LATE = 9, P_SECOND = 0.10;
/** the 12 plans of §3.9, in its order: [act, step offset] */
export const PLANS = [
  [], [['L', 0]], [['R', 0]], [['U', 0]], [['D', 0]],
  [['L', 0], ['U', 0]], [['R', 0], ['U', 0]], [['L', 0], ['D', 0]], [['R', 0], ['D', 0]],
  [['U', 0], ['D', 15]], [['L', 0], ['L', 0]], [['R', 0], ['R', 0]],
];
export const pLate = (v) => 0.02 + (0.01 * (v - 10)) / 2;

/** one plan from (a copy of) R: { safe, fruits, n, mishap, score } */
export function evalPlan(R, plan, horizon = HORIZON) {
  const C = cloneRun(R), f0 = C.fruits, s0 = C.stumbles;
  let n = 0, s = 0, hit = horizon;
  for (; s < horizon && !C.over; s++) {
    for (const [a, off] of plan) if (off === s) { act(C, a); n++; }
    stepRun(C);
    if (C.stumbles !== s0 && hit === horizon) hit = s;
  }
  const crash = C.over === 'fail' ? s : horizon;
  const mishap = Math.min(hit, crash);
  // (our addition, reported) a mishap in the last 0.4 s of the look-ahead (step >= SAFE_STEPS) does not make a plan unsafe: there
  // are still 8 decisions before it; such a plan scores 5 less than a clean one.
  const safe = mishap >= SAFE_STEPS;
  const fruits = C.fruits - f0;
  // (our addition, reported) when no plan is safe, the one whose first mishap comes latest is best, then the one with fewer
  // actions: waiting leaves the move to the next decision; a stumble counts STUMBLE_GRACE steps later than a crash
  const first = Math.min(hit + STUMBLE_GRACE, crash < horizon ? crash : horizon + STUMBLE_GRACE);
  return { safe, raw: safe, fruits, n, mishap, score: safe ? 1000 + 10 * fruits - n - (mishap < horizon ? 5 : 0) : 10 * first - n };
}
/** (our addition, reported) a plan whose mishap is still 2 decisions away or more counts as safe (score − 5) when ONE more action
 *  (U, D, L or R) at a later decision makes it safe: a single jump cannot see the next roof's jump, and the plain rule would keep
 *  the bot off the roofs and away from the fruits. The later action is left to that later decision. */
function fixable(R, p, mishap, horizon) {
  const last = p.length ? p[p.length - 1][1] : 0;
  let best = -1;
  for (let off = last + EVERY; off < mishap; off += EVERY) for (const a2 of 'UDLR') { const e = evalPlan(R, [...p, [a2, off]], horizon); if (e.safe && e.fruits > best) best = e.fruits; }
  return best;   // the fruits of the best safe continuation, or −1
}
function scorePlans(R, horizon, look = false) {
  const sc = PLANS.map((p) => evalPlan(R, p, horizon));
  // the noiseless bot only (a check that every level is solvable, §6.1 (9)): "—" is worth the best of waiting and then one action
  // 0.1–0.6 s later — the 1.2 s look-ahead alone would trade a fruit now for two it sees at its far end
  if (look) {
    for (let off = EVERY; off <= 6 * EVERY; off += EVERY) for (const a2 of ['U', 'D', 'L', 'R', 'LL', 'RR']) {
      const e = evalPlan(R, [...a2].map((a) => [a, off]), horizon);
      if (e.safe && 1000 + 10 * e.fruits - 1 > sc[0].score) { sc[0] = { ...e, n: 0, score: 1000 + 10 * e.fruits - 1 }; }
    }
    // … and a single action now is worth the best of it and one more action 0.2–0.6 s later (a combo: jump, then move, §3.14 2)
    for (let i = 1; i <= 4; i++) {
      if (!sc[i].safe) continue;
      for (let off = 2 * EVERY; off <= 6 * EVERY; off += EVERY) for (const a2 of 'UDLR') {
        const e = evalPlan(R, [...PLANS[i], [a2, off]], horizon);
        if (e.safe && 1000 + 10 * e.fruits - sc[i].n - 1 > sc[i].score) sc[i] = { ...e, n: sc[i].n, score: 1000 + 10 * e.fruits - sc[i].n - 1 };
      }
    }
  }
  sc.forEach((e, i) => {
    if (e.safe || e.mishap < 2 * EVERY) return;
    const f = fixable(R, PLANS[i], e.mishap, horizon);
    if (f >= 0) { e.safe = true; e.fruits = f; e.score = 1000 + 10 * f - e.n - 5; }
  });
  return sc;
}
/** the plans scored from R; returns [best index, second-best index or −1, scores] */
export function choose(R, horizon = HORIZON, look = false) {
  const sc = scorePlans(R, horizon, look);
  let b = 0;
  for (let i = 1; i < sc.length; i++) if (sc[i].score > sc[b].score) b = i;
  // (our addition, reported) no plan is safe now: is one safe at one of the next decisions, if the bot waits? Then it waits.
  if (!sc[b].safe && waitHelps(R, horizon, WAIT_DEPTH)) b = 0;
  let s2 = -1;
  for (let i = 0; i < sc.length; i++) {
    if (i === b || sc[i].safe !== sc[b].safe || sc[i].fruits >= sc[b].fruits) continue;
    if (s2 < 0 || sc[i].score > sc[s2].score) s2 = i;
  }
  return [b, s2, sc];
}
function waitHelps(R, horizon, depth) {
  const W = cloneRun(R), s0 = W.stumbles;
  for (let k = 0; k < depth; k++) {
    for (let s = 0; s < EVERY && !W.over; s++) stepRun(W);
    if (W.over || W.stumbles !== s0) return false;
    if (scorePlans(W, horizon).some((e) => e.safe)) return true;
  }
  return false;
}

/** the whole run by the bot. o: { seed (bot seed), noise (default true), maxSteps, onDecide } */
export function playBot(def, o = {}) {
  const noise = o.noise !== false, R = makeRun(def), rnd = rng((o.seed | 0) * 7919 + 13);
  const pending = [], maxSteps = o.maxSteps || 200000, every = o.every || EVERY;
  while (!R.over && R.step < maxSteps) {
    if (R.step % every === 0 && pending.length === 0) {
      let base = R;
      if (noise) { base = cloneRun(R); for (let s = 0; s < NOMINAL && !base.over; s++) stepRun(base); if (base.over) base = R; }
      const [b, s2, sc] = choose(base, HORIZON, !noise);
      let pick = b;
      // (our addition, reported) a child aims at the middle of the window, not at its first edge: a move that would not survive
      // its own timing error (±4 steps around the usual delay) waits for the next decision while waiting is still safe; when
      // waiting is no longer safe, the safe move that survives the most of those errors is taken
      // (our addition, reported) a child does not dive out of a jump for a fruit: in the air, "down" only when waiting is not safe
      if (noise && pick !== 0 && base.air && sc[0].safe && PLANS[pick].some(([a]) => a === 'D')) pick = 0;
      const rob = (i) => ROBUST.filter((e) => evalPlan(R, PLANS[i].map(([a, off]) => [a, off + NOMINAL + e]), HORIZON + NOMINAL).safe).length;
      if (noise && pick !== 0 && base !== R) {
        if (sc[0].safe) { if (rob(pick) < ROBUST.length) pick = 0; }
        else if (sc[pick].safe) {
          let best = -1, bi = pick;
          for (let i = 1; i < PLANS.length; i++) { if (!sc[i].safe) continue; const r = rob(i); if (r > best || (r === best && sc[i].score > sc[bi].score)) { best = r; bi = i; } }
          pick = bi;
        }
      }
      // the second-best plan (p 0.10) is taken only when it too survives the timing error (our addition, reported)
      if (noise && pick === b && s2 >= 0 && rnd() < P_SECOND && (s2 === 0 || base === R || rob(s2) === ROBUST.length)) pick = s2;
      const plan = PLANS[pick];
      if (plan.length) {
        let delay = 0;
        if (noise) { delay = RHO[0] + Math.floor(rnd() * (RHO[1] - RHO[0] + 1)); if (rnd() < pLate(speedOf(R))) delay += LATE; }
        for (const [a, off] of plan) pending.push({ step: R.step + delay + off, act: a });
      }
    }
    while (pending.length && pending[0].step <= R.step) act(R, pending.shift().act);
    stepRun(R);
  }
  return { R, log: R.log };
}
