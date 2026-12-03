/* ── u143 ── kela/bot.js — the scripted bot of "קלע המחצבה" (spec gal-2 §2.9: "שחקן תסריטי שפוי"). No DOM.
 * For every throw:
 *   1. candidates: for every standing target, every weak block and every block that touches a target's foot, the aim points
 *      (the centre, and ±8 units up and down); for each point the flat and the high arc (solve, copied from the old sling); for a
 *      stone with an ability, each path three ways: no tap, or a tap when the stone has covered 50% or 70% of the horizontal way.
 *      At most 24, in the order of the targets in the file (by tiers: centres before ±8, plain before taps; see the report).
 *   2. each candidate is played on a snapshot of the world (an exact replay of the recorded inputs, §0.3) until the real decision
 *      of that throw (model.decide: win any step; not before 132 steps; everything asleep or slower than 0.25, or 360 steps).
 *      Score: 100 if every target is down, + 10 a fallen target, + 2 a broken block. Ties: the first in order.
 *   3. a child's noise: 15% the second best; then ±2° and ±4% uniform on the chosen throw, all from mulberry32(botSeed).
 *   4. no clock: the next throw at the first step it is ready (66 steps after the one before).
 *   playLevel(L, { seed, noise }) → { result, thrown, grade, score, inputs, log }
 * ──────────────────────────────────────────────────────────────────────────── */
import { rng } from '../gazit/model.js';
import { makeWorld, replay, input, stepWorld, decide, canLaunch, canTap, nextType, stepsSinceLaunch, solve, velOf, gradeOf, AMMO, ANCHOR, MAXPULL, MINPULL } from './model.js';

export const MAX_CANDS = 24, P_SECOND = 0.15, NOISE_DEG = 2, NOISE_POW = 0.04;

const headOf = (t) => { const h = t.parts.find((p) => p.plugin && /helmet|shield|great/.test(p.plugin.kind)); return h ? h.position : t.position; };
const footOf = (t) => t.parts.find((p) => p.plugin && p.plugin.kind === 'foot') || t;
/** the things to aim at, in the file's order: each standing target with the blocks under its foot, then the weak blocks */
export function entities(W) {
  const out = [], seen = new Set();
  const push = (key, p, b) => { if (seen.has(key)) return; seen.add(key); out.push({ key, p: { x: p.x, y: p.y }, b }); };
  if (W.goliath) { if (!W.goliath.down && W.goliath.fall < 0) push('goliath', W.goliath.brow.position, null); }
  for (const t of W.targets) {
    if (t.goliath || t.down) continue;
    push('t' + t.id, headOf(t), t);
    const f = footOf(t).bounds;
    for (const b of W.blocks) {
      if (b.plugin.gone) continue;
      const bb = b.bounds;
      if (Math.abs(bb.min.y - f.max.y) < 3 && bb.min.x < f.max.x && bb.max.x > f.min.x) push('b' + b.id, b.position, b);
    }
  }
  for (const b of W.blocks) if (!b.plugin.gone && b.plugin.weak) push('b' + b.id, b.position, b);
  return out;
}
/** the candidates of this throw (at most 24) */
export function candidates(W) {
  const type = nextType(W); if (!type) return [];
  const ab = !!AMMO[type].ability, boost = AMMO[type].ability === 'speed', ents = entities(W), out = [];
  const tiers = [[0, false], ...(ab ? [[0, true]] : []), [8, false], ...(ab ? [[8, true]] : [])];
  for (const [dy, taps] of tiers) {
    for (const e of ents) {
      for (const sy of dy ? [-dy, dy] : [0]) {
        const p = { x: e.p.x, y: e.p.y + sy };
        for (const lob of [false, true]) {
          const plain = taps && boost ? null : solve(p, lob, type);
          if (!taps && !plain) continue;
          for (const frac of taps ? [0.5, 0.7] : [null]) {
            if (out.length >= MAX_CANDS) return out;
            const tapX = frac == null ? null : ANCHOR.x - frac * (ANCHOR.x - p.x);
            // ── u143 ── the fast stone's tapped path is solved with its boost (else the far targets of 13–16 have no path at all)
            const pull = taps && boost ? solve(p, lob, type, tapX) : plain;
            if (!pull) continue;
            out.push({ key: e.key, dy: sy, lob, pull, frac, aim: p, tapX });
          }
        }
      }
    }
  }
  return out;
}
/** the tap rule of a plan: the flying stone, untouched, at or past its tap point */
export function wantTap(W, plan) { return !!plan && plan.tapX != null && canTap(W) && W.cur.position.x <= plan.tapX; }
export const scoreOf = (W) => (W.targets.every((t) => t.down) ? 100 : 0) + 10 * W.down + 2 * W.broken;
/** play one candidate on a snapshot of W until the real decision of the throw → its score */
export function evaluate(W, L, c) {
  const C = replay(L, W.inputs, W.step);
  const v = velOf(c.pull, nextType(C));
  input(C, { launch: { vx: v.x, vy: v.y } });
  for (let i = 0; i < 2000; i++) {
    if (wantTap(C, c)) input(C, { tap: true });
    stepWorld(C);
    if (C.result === 'win') break;
    if (C.thrown && decide(C, stepsSinceLaunch(C))) break;
  }
  return scoreOf(C);
}
function perturb(pull, R) {
  const ua = R(), up = R();
  const a = ((ua * 2 - 1) * NOISE_DEG * Math.PI) / 180, k = 1 + (up * 2 - 1) * NOISE_POW;
  const c = Math.cos(a), s = Math.sin(a);
  let x = (pull.x * c - pull.y * s) * k, y = (pull.x * s + pull.y * c) * k;
  const d = Math.hypot(x, y);
  if (d > MAXPULL) { x *= MAXPULL / d; y *= MAXPULL / d; }
  if (d < MINPULL) { x *= MINPULL / d; y *= MINPULL / d; }
  return { x, y };
}
/** the throw the bot takes now: { pull, tapX, ... } (R: the bot's generator, or null for no noise) */
export function choose(W, L, R) {
  const cs = candidates(W);
  let pick;
  if (!cs.length) pick = { key: 'none', pull: { x: 80, y: 60 }, frac: null, tapX: null, sc: 0 };
  else {
    const scored = cs.map((c, i) => ({ ...c, i, sc: evaluate(W, L, c) }));
    const ord = scored.slice().sort((a, b) => b.sc - a.sc || a.i - b.i);
    const u = R ? R() : 1;
    pick = R && u < P_SECOND && ord.length > 1 ? ord[1] : ord[0];
  }
  if (R) pick = { ...pick, pull: perturb(pick.pull, R) };
  return pick;
}
/** a whole level by the bot → { result, thrown, grade, score, inputs, log } */
export function playLevel(L, { seed = 1, noise = true, maxSteps = 6000 } = {}) {
  const W = makeWorld(L), R = noise ? rng(seed) : null, log = [];
  let plan = null;
  while (!W.result && W.step < maxSteps) {
    if (canLaunch(W)) {
      plan = choose(W, L, R);
      const v = velOf(plan.pull, nextType(W));
      input(W, { launch: { vx: v.x, vy: v.y } });
      log.push(`${plan.key}${plan.lob ? 'L' : ''}${plan.frac ? '@' + plan.frac : ''}=${plan.sc}`);
    }
    if (wantTap(W, plan)) input(W, { tap: true });
    stepWorld(W);
  }
  return { result: W.result, thrown: W.thrown, grade: gradeOf(W, L), score: W.score, down: W.down, inputs: W.inputs.slice(), log, steps: W.step };
}

/* ── u143 ── the calibration's rules (§2.9), shared by tools/p143-kela-calibrate.mjs, tools/p143-kela-fix.mjs and the unit test ── */
const group = (n) => Math.min(6, Math.ceil(n / 4));
export const BAR = (n) => (n <= 8 ? 0.85 : n <= 16 ? 0.75 : 0.7);
export const BAND = [null, [0.3, 0.6], [0.25, 0.5], [0.2, 0.4], [0.15, 0.3], [0.1, 0.2], [0.05, 0.15]];

/** G and P from w (w[k] for k = 1…N) — §2.9 steps 2–3; gMax = the hand cap on G (gMaxOf), P then follows from k < G */
export const gMaxOf = (b, N) => (b && b.hand && b.hand.G === 'N-1' ? N - 1 : N);
/** ── u143 review 1 (K5) ── G and P of a level row: pickGP, then the row's `hand` — `hand: { P: 'G', G: 'G+1' }` (levels where the bot
 *  never reaches "מושלם"): P = the calibrated G and G = that G + 1 (the calibration adds an 'R' when G + 1 would pass N) */
export const shiftOf = (b) => !!(b && b.hand && b.hand.P === 'G' && b.hand.G === 'G+1');
export function gpOf(b, w, N, n) {
  const gp = pickGP(w, N, n, gMaxOf(b, N));
  if (shiftOf(b) && gp.G + 1 <= N) return { G: gp.G + 1, P: gp.G, how: 'hand+1' };
  return gp;
}
export function pickGP(w, N, n, gMax = N) {
  let G = N;
  for (let k = 1; k <= N; k++) if (w[k] >= 0.5) { G = k; break; }
  if (G > gMax) G = Math.max(2, gMax);   // ── u143 ── a hand override (levels.js `hand.G`): "good" must mean less than "ok" ── /u143 ──
  if (G === 1) return { G: 2, P: 1, how: 'G=1' };
  const [lo, hi] = BAND[group(n)], mid = (lo + hi) / 2;
  for (let k = 1; k < G; k++) if (w[k] >= lo && w[k] <= hi) return { G, P: k, how: 'band' };
  let best = null;
  for (let k = 1; k < G; k++) if (w[k] >= 0.03) { const d = Math.abs(w[k] - mid); if (!best || d < best.d - 1e-12) best = { k, d }; }
  if (best) return { G, P: best.k, how: 'nearest' };
  return { G, P: G - 1, how: 'none≥3%' };   // (not in the spec: no k under G reaches 3%; the most generous P)
}

