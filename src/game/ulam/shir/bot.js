/* ── u148 ── shir/bot.js — the scripted child of "שיר הלויים" (spec gal-3 §2.9, three profiles §2.12.ד). It reads the run's tiles (song
 * time, all three verses) and returns a list of taps { t, lane, up?, p }, judged by the game's own judge (model.js).
 * For every tile, in order: (1) r = the tiles of the same hand within 0.5 s either side; (2) a child's miss (no tap at all) with
 * p = 0.003 + 0.02·max(0, r − 3)^1.5 + 0.010·[double] + 0.008·[a hand change < 0.200 s after the tile before] + 0.010·[ta_k < 1.0],
 * times the profile's factor and plus its extras; (3) else a tap at t_n + e, e ~ N(μ, σ) (Box–Muller), σ = σ0 + 0.006·max(0, r − 2);
 * (4) a hold is let go at its end + 0.05, with probability 0.04 at half its length; (5) a stray tap ("צרימה") with probability 0.006
 * in every second of song, in a lane with no tile near; (6) every draw from one mulberry32(botSeed), in the tiles' order, then the
 * seconds'. Without noise (p = 0, e = 0, no stray taps) the bot must play every level to "מושלם" (the solvability test).
 * Profiles (§2.12.ד): beginner μ +0.020, σ0 from 0.045 down to 0.035 at the end of verse 1, misses ×1.8; medium the coefficients
 * above, + 0.010 on the first tile after a change of hand and on a double; skilled σ0 0.018, misses ×0.4, + 0.015 when r ≥ 5. */
import { rng, hand, judge, buildChart, buildEndless, extendEndless } from './model.js';

export const PROFILES = {
  beginner: { mu: 0.020, sigma: [0.045, 0.035], pMul: 1.8, pAlt: 0, pDbl: 0, pR5: 0 },
  medium: { mu: 0.008, sigma: [0.028, 0.028], pMul: 1, pAlt: 0.010, pDbl: 0.010, pR5: 0 },
  skilled: { mu: 0.008, sigma: [0.018, 0.018], pMul: 0.4, pAlt: 0, pDbl: 0, pR5: 0.015 },
};
const STRAY = 0.006, EARLY_UP = 0.04, UP_LATE = 0.05;

/** the chance that the child misses tile n (prev the tile before it, r the same hand's tiles within ±0.5 s, P the profile); the
 *  additions stack (a double right after a change of hand gets both) and the result is clamped to 0…1 (§2.13.4) */
export function missP(n, prev, r, P) {
  const dbl = (n.flags || '').includes('d'), alt = !!prev && hand(prev.lane) !== hand(n.lane);
  const p = 0.003 + 0.02 * Math.pow(Math.max(0, r - 3), 1.5) + (dbl ? 0.010 : 0) + (alt && n.t - prev.t < 0.200 ? 0.008 : 0) + (n.ta < 1.0 ? 0.010 : 0);
  return Math.max(0, Math.min(1, p * P.pMul + (alt ? P.pAlt : 0) + (dbl ? P.pDbl : 0) + (r >= 5 ? P.pR5 : 0)));
}
/** the taps of one run → [{ t, lane, up?, p }] (sorted by time) */
export function botTaps(chart, o = {}) {
  const noise = o.noise !== false, P = PROFILES[o.profile || 'medium'], R = rng((o.seed >>> 0) || 1);
  const N = chart.notes, taps = [];
  const v1 = chart.verses && chart.verses[0];
  const gauss = () => { const u = Math.max(1e-12, R()), v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  let lo = 0, hi = 0;
  const cnt = [0, 0];   // (the sliding window of ±0.5 s, per hand)
  for (let i = 0; i < N.length; i++) {
    const n = N[i], h = hand(n.lane);
    while (hi < N.length && N[hi].t <= n.t + 0.5 + 1e-9) { cnt[hand(N[hi].lane)]++; hi++; }
    while (lo < N.length && N[lo].t < n.t - 0.5 - 1e-9) { cnt[hand(N[lo].lane)]--; lo++; }
    const r = cnt[h];
    let at = n.t;
    if (noise) {
      let prev = null;
      for (let j = i - 1; j >= 0; j--) if (N[j].t < n.t - 1e-9) { prev = N[j]; break; }
      const miss = R() < missP(n, prev, r, P);
      if (miss) continue;
      const k = v1 && !chart.endless ? Math.min(1, Math.max(0, n.t / v1.end)) : 1;
      const sigma = P.sigma[0] + (P.sigma[1] - P.sigma[0]) * k + 0.006 * Math.max(0, r - 2);
      at = n.t + P.mu + sigma * gauss();
    }
    const pid = 'h' + h;
    taps.push({ t: at, lane: n.lane, p: pid });
    if (n.hold > 0) {
      const early = noise && R() < EARLY_UP;
      taps.push({ t: early ? n.t + n.hold * 0.5 : n.t + n.hold + UP_LATE, lane: n.lane, p: pid, up: true });
    }
  }
  if (noise) {   // the stray taps: a draw for every second of the song
    const end = chart.end || (N.length ? N[N.length - 1].t + 2 : 0);
    for (let s = 0; s < end; s += 1) {
      if (R() >= STRAY) continue;
      const t = s + R(), free = [0, 1, 2, 3].filter((l) => !N.some((n) => n.lane === l && Math.abs(n.t - t) < 0.45));
      const lane = free.length ? free[Math.floor(R() * free.length) % free.length] : -1;
      if (lane >= 0) taps.push({ t, lane, p: 'x' + s });
    }
  }
  taps.sort((a, b) => a.t - b.t);
  return taps;
}
/** one run of a level by the bot → the judge's summary */
export function playLevel(song, cal, o = {}) {
  const chart = buildChart(song, cal);
  return judge(chart, botTaps(chart, o));
}
/** one endless night by the bot (the chart grows until the bot's strings are gone, at most maxSeg segments) → the summary */
export function playEndless(seed, songs, o = {}) {
  let n = 24;
  const max = o.maxSeg || 200;
  for (;;) {
    const ch = buildEndless(seed, n, songs);
    const r = judge(ch, botTaps(ch, o));
    if (r.dead || n >= max) return { ...r, segs: n, capped: !r.dead };
    n = Math.min(max, n * 2);
    void extendEndless;
  }
}
