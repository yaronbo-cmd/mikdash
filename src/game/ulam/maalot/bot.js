/* ── u153 ── maalot/bot.js — the player's bot for "מרוץ המעלות" (spec gal-4 §3.8): the same state machine as "האוסף" (rivals.js
 * brain), at three collecting thresholds (6 / 10 / 14), choosing its route by the computed cost of every link (it may pay for the
 * shortcut gate and the hanging box), and never walking into a step it cannot pay for (it turns back down to collect first).
 * It plays through the child's own input — { step, dir } quantized to 1/256 of a turn, { step, stop:true } — so a run is a
 * recorded input list that replays exactly. The noise of a human hand is drawn from rng(seed): a pause when the plan changes,
 * a small wobble of the heading, sometimes the second-nearest stone or the second-best route, a threshold ±.
 *   PROFILES · makeBot(W, profile, seed) → { tick() } · playOut(L, profile, seed, o) → { grade, won, steps, secs, margin, stuck,
 *   maxCollect, inputs } */
import { rng } from '../gazit/model.js';
import { makeWorld, stepWorld, input, quantDir, gradeOf, CAP_STEPS, DT } from './model.js';
import { brain } from './rivals.js';

// the three levels differ ONLY in the collecting threshold (§3.8); the hand's noise is the same for all three
const HAND = { sig: 0.22, hes: 0.3, hesMax: 24, pick2: 0.15, badRoute: 0.1, thrJit: 1 };
export const PROFILES = {
  weak: { thr: 6, ...HAND },
  mid: { thr: 10, ...HAND },
  good: { thr: 14, ...HAND },
  exact: { thr: 14, sig: 0, hes: 0, hesMax: 0, pick2: 0, badRoute: 0, thrJit: 0 },
};

export function makeBot(W, profile = 'mid', seed = 1) {
  const P = typeof profile === 'string' ? PROFILES[profile] : profile;
  const R = rng((seed * 2654435761) >>> 0);
  const prof = { thr: P.thr, gate: true, box: true, short: 1, R: P.sig || P.hes || P.pick2 ? R : null, pick2: P.pick2, badRoute: P.badRoute, thrJit: P.thrJit };
  const m = {};
  let lastQ = null, stopped = true, hold = 0, wob = 0, lastSt = null, collectT = 0, maxCollect = 0;
  return {
    m,
    get maxCollect() { return Math.max(maxCollect, collectT) * DT; },
    tick() {
      if (W.over) return;
      const me = W.me;
      let a = me.ride ? null : brain(W, me, m, prof);
      if (m.st === 'collect') collectT++; else { maxCollect = Math.max(maxCollect, collectT); collectT = 0; }
      if (m.st !== lastSt) { if (lastSt != null && P.hes && R() < P.hes) hold = Math.floor(R() * (P.hesMax + 1)); lastSt = m.st; }
      if (hold > 0) { hold--; a = null; }
      if (a != null && P.sig) { if (W.step % 20 === 0) wob = (R() - 0.5) * 2 * P.sig; a += wob; }
      if (a == null) { if (!stopped) { input(W, { stop: true }); stopped = true; lastQ = null; } return; }
      const q = quantDir(a);
      if (q !== lastQ || stopped) { input(W, { dir: q }); lastQ = q; stopped = false; }
    },
  };
}

export function playOut(L, profile = 'mid', seed = 1, o = {}) {
  const W = makeWorld(L);
  const bot = makeBot(W, profile, seed);
  const cap = o.cap || CAP_STEPS;
  while (!W.over && W.step < cap) { bot.tick(); stepWorld(W); }
  return {
    grade: gradeOf(W) || 'fail', won: W.over === 'win', steps: W.step, secs: W.step * DT, margin: W.margin, stuck: W.me.stuck,
    maxCollect: bot.maxCollect, inputs: W.inputs, first: W.first, W: o.keep ? W : undefined,
  };
}
