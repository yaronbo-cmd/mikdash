/* ── u148 ── shayara/bot.js — the scripted player of "שיירת הגמלים" (spec gal-3 §4.8, §4.11 יא). A simple force field, a decision
 * every 6 steps:
 *   1. the target: of every bundle (and jug, while there is room for one), every caravan smaller than it (its nearest part), and the
 *      boss once it is bigger than the boss: the highest value / (distance + 1), value = XP (a bundle 1, a caravan its level, the boss
 *      1,000). A target with a bigger caravan's part within 1.2 of it is passed over for now; a target chased 15 s with no XP is
 *      put aside for 10 s (both deterministic: a child does not run into a caravan for a bundle, and does not circle forever).
 *   2. the direction: the pull to the target (a unit vector) + a push from every head and camel of a bigger caravan within 5,
 *      3·(1/d²) away from it, + a push from a wall or a rock within 1.5; the direction is the sum.
 *      Then a look ahead: my head is played 48 steps forward on that heading; when it would come closer than a gap of 0.6 to a
 *      bigger caravan (its head going on at its speed along its loop, or at me when it hunts, its camels standing, its head to my body too), the nearest of 24 headings
 *      that keeps the gap (or the one with the largest gap) — a child sees the caravan in the way.
 *      A hunter on its way (its "!" or its chase) replaces the pull: run straight away from its head (you are faster, §4.4); a
 *      bigger head pushes twice (it can run into your body too).
 *   3. "רוח": when a hunter (a caravan in its chase) is within 3 and there is a jug.
 *   4. a child's noise (§4.8, §4.11 יא): it sees the others where they were `delay` steps ago; every decision is turned by a uniform
 *      ±bias rad; every 60 steps, with probability `distract`, it ignores the pushes for 30 steps. The draws come from
 *      mulberry32(botSeed) (gazit/model.js).
 * Profiles: begin (18 steps, ±0.30, 0.06), mid (12, ±0.15, 0.03, §4.8), pro (6, ±0.08, 0.01), exact (no noise: the solvability
 * checks). The bot plays through the same input() as a child: { dir } quantized to 1/256 of a turn, and { boost:true }. */
import { rng } from '../gazit/model.js';
import { makeWorld, stepWorld, input, mine, trailAt, bodyOf, segDist, quantDir, wrap, gradeOf, scoreOf, BOSS_VALUE, R_HEAD, JUGS_MAX, VSTEP, BOOST_K, TURN } from './model.js';

export const PROFILES = {
  begin: { delay: 18, bias: 0.30, distract: 0.06 },
  mid: { delay: 12, bias: 0.15, distract: 0.03 },
  pro: { delay: 6, bias: 0.08, distract: 0.01 },
  exact: { delay: 0, bias: 0, distract: 0 },
};
export const DECIDE = 6, REPEL_R = 5, REPEL_K = 3, WALL_R = 1.5, DISTRACT_EVERY = 60, DISTRACT_STEPS = 30, HUNTER_NEAR = 3;
export const STUCK_STEPS = 600, ASIDE_STEPS = 600, BRAVE_STEPS = 600, SAFE_R = 2.0, SIM_R = 11, SIM_STEPS = 72, SAFE_GAP = 0.5, LATE = 0.008, HEAD_PAD = 1.0, DELAY_PAD = 0.035, ZONE = 2.5, KEEP_COS = 0.2, PATH_HEAD = 2.2, PATH_BODY = 1.4;
const hyp = Math.hypot;
export const RUN_MAX = 8;
/** inside a loop (grown by m) — a bigger caravan going round it closes it like a fence */
export function inLoop(P, x, y, m = 0) {
  let xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
  if (x < Math.min(...xs) - m || x > Math.max(...xs) + m || y < Math.min(...ys) - m || y > Math.max(...ys) + m) return false;
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c || m > 0;
}
/** how far a head can go straight at angle a before a wall or a rock (up to RUN_MAX) */
export function runOf(W, x, y, a) {
  const [aw, ah] = W.arena, c = Math.cos(a), s = Math.sin(a);
  for (let t = 0.5; t <= RUN_MAX; t += 0.5) {
    const px = x + c * t, py = y + s * t;
    if (px < 1 || py < 1 || px > aw - 1 || py > ah - 1) return t;
    for (const k of W.rocks) if (hyp(px - k.x, py - k.y) < k.r + 0.8) return t;
  }
  return RUN_MAX;
}

/** a bot → { act(W) → the inputs of this step } (call it every step, before stepWorld) */
export function makeBot(profile = 'mid', seed = 1, o = {}) {
  const P = typeof profile === 'string' ? PROFILES[profile] : profile;
  const R = rng(seed >>> 0);
  const hist = [];          // per step: the others as they were (x, y, D, level, on, state)
  let distractUntil = -1, braveUntil = -1, stuckN = 0, lastA = null, lastQ = null, lastXp = -1, xpStep = 0, tKey = null, aside = new Map();
  const only = o.only || null;   // the capture check: aim at this caravan only
  const hold = o.holdXp || 0;    // go for the boss only when joining it brings this much XP (while anything else is left to take)
  const pad = HEAD_PAD + P.delay * DELAY_PAD;   // a slower eye keeps a wider berth from a bigger head

  function seenBots(W) {
    const k = Math.max(0, hist.length - 1 - P.delay);
    return hist[k];
  }
  function partsOf(c, s) {   // the parts of caravan c where the bot saw it (snapshot s)
    const back = c.D - s.D, out = [];
    for (let i = 0; i < s.len; i++) { if (i === 0 && back < 1e-9) out.push([c.x, c.y]); else out.push(trailAt(c, back + i)); }
    return out;
  }
  function decide(W) {
    const me = W.me, my = mine(W), snap = seenBots(W);
    const seen = W.bots.map((c, i) => ({ c, s: snap[i] })).filter((q) => q.s.on);
    const big = [], small = [];
    for (const q of seen) { const parts = partsOf(q.c, q.s); if (q.s.lvl > my) big.push({ ...q, parts }); else if (q.s.lvl < my) small.push({ ...q, parts }); }
    const hunters = big.filter((q) => q.c.hunt && q.s.st !== 'rest');
    const near = (x, y, r) => big.some((q) => q.parts.some(([px, py]) => hyp(px - x, py - y) < r) || (q.c.path && q.c.path.length > 2 && inLoop(q.c.path, x, y, 1))) ||
      (W.step >= braveUntil && hunters.some((q) => hyp(q.s.x - x, q.s.y - y) < q.c.see + 1));   // a hunter's reach (not while it rests) is no place for a bundle
    // 1. the target
    let best = null, bv = -1;
    const bigPts = [];
    for (const q of big) q.parts.forEach(([px, py], i) => { if (hyp(px - me.x, py - me.y) < 14) bigPts.push(px, py, i === 0 ? PATH_HEAD : PATH_BODY); });
    const pathClear = (x, y) => { for (let i = 0; i < bigPts.length; i += 3) if (segDist(bigPts[i], bigPts[i + 1], me.x, me.y, x, y) < bigPts[i + 2]) return false; return true; };
    const consider = (key, x, y, v, free) => {
      if (aside.has(key) && aside.get(key) > W.step) return;
      if (!free && !pathClear(x, y)) return;
      const d = hyp(x - me.x, y - me.y), val = v / (d + 1);
      if (val > bv) { bv = val; best = { key, x, y }; }
    };
    if (only == null) {
      for (const f of W.food) if (f.on && !near(f.x, f.y, SAFE_R)) consider('f' + f.i, f.x, f.y, 1);
      if (W.jugs < JUGS_MAX) for (const j of W.jugsOn) if (j.on && !near(j.x, j.y, SAFE_R)) consider('j' + j.i, j.x, j.y, 1);
    }
    for (const q of small) {
      if (only != null && q.c.id !== only) continue;
      if (q.c.kind === 'boss' && W.xp + q.c.lvl < hold) continue;   // the boss would not yet bring it to the points it wants (a level's "perfect" target)
      let pd = Infinity, px = 0, py = 0;
      for (const [x, y] of q.parts) { const d = hyp(x - me.x, y - me.y); if (d < pd) { pd = d; px = x; py = y; } }
      consider(q.c.id, px, py, q.c.kind === 'boss' ? BOSS_VALUE : q.s.lvl);
    }
    if (!best && only == null) for (const f of W.food) if (f.on) consider('f' + f.i, f.x, f.y, 1, true);
    if (!best) for (const q of small) { if (only != null && q.c.id !== only) continue; consider(q.c.id, q.parts[0][0], q.parts[0][1], q.s.lvl, true); }
    if (!best) { const [aw, ah] = W.arena; best = { key: 'mid', x: aw / 2, y: ah / 2 }; }
    if (best.key !== tKey) { tKey = best.key; xpStep = W.step; }
    // 2. the pull and the pushes
    let fleeing = false;
    let vx = best.x - me.x, vy = best.y - me.y; const n = hyp(vx, vy) || 1; vx /= n; vy /= n;
    if (W.step >= distractUntil) {
      // a hunter on its way ("!" or in its chase): run straight away from its head (you are faster; it gives up after 12 units)
      let fx = 0, fy = 0; fleeing = false;
      for (const q of big) if ((q.s.st === 'hunt' || q.s.st === 'alert') && hyp(q.s.x - me.x, q.s.y - me.y) < q.c.see + 3) { const dx = me.x - q.s.x, dy = me.y - q.s.y, d = hyp(dx, dy) || 1; fx += dx / d; fy += dy / d; }
      if (fx || fy) {
        // of 24 headings away from it (within 100° of straight away), the one with the longest free run before a wall or a rock
        const a0 = Math.atan2(fy, fx); let bestS = -Infinity, bestA = a0;
        for (let k = 0; k < 24; k++) {
          const a = a0 + ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI) / 12; if (Math.cos(a - a0) < -0.17) continue;
          const sc = Math.min(runOf(W, me.x, me.y, a), RUN_MAX) + 6 * Math.cos(a - a0);
          if (sc > bestS) { bestS = sc; bestA = a; }
        }
        // keep going straight while straight on is still away from it and free (turning swings the body at it)
        if (Math.cos(me.ang - a0) > KEEP_COS && runOf(W, me.x, me.y, me.ang) > 3) bestA = me.ang;
        vx = Math.cos(bestA); vy = Math.sin(bestA); fleeing = true;
      }
      for (const q of big) for (const [px, py] of q.parts) {
        const dx = me.x - px, dy = me.y - py, d = hyp(dx, dy);
        if (d < REPEL_R && d > 1e-6) { const f = REPEL_K / (d * d); vx += (dx / d) * f; vy += (dy / d) * f; }
      }
      // a hunter's reach (while it does not rest): keep out of it, it is long and it turns at you
      for (const q of hunters) { const dx = me.x - q.s.x, dy = me.y - q.s.y, d = hyp(dx, dy), z = q.c.see + ZONE; if (d < z && d > 1e-6) { vx += (dx / d) * (z - d) * 0.8; vy += (dy / d) * (z - d) * 0.8; } }
      // a bigger head is worse than a camel: it can run into your body too
      for (const q of big) { const [px, py] = q.parts[0], dx = me.x - px, dy = me.y - py, d = hyp(dx, dy); if (d < REPEL_R && d > 1e-6) { const f = REPEL_K / (d * d); vx += (dx / d) * f; vy += (dy / d) * f; } }
      const [aw, ah] = W.arena;
      if (me.x < WALL_R) vx += WALL_R - me.x; if (me.x > aw - WALL_R) vx -= me.x - (aw - WALL_R);
      if (me.y < WALL_R) vy += WALL_R - me.y; if (me.y > ah - WALL_R) vy -= me.y - (ah - WALL_R);
      for (const k of W.rocks) {
        const dx = me.x - k.x, dy = me.y - k.y, d = hyp(dx, dy), e = d - k.r;
        if (e < WALL_R && d > 1e-6) { vx += (dx / d) * (WALL_R - e); vy += (dy / d) * (WALL_R - e); }
      }
    }
    let ang = Math.atan2(vy, vx);
    // 2b. the look ahead (a child's eyes): my head is played forward 48 steps toward each of 24 headings (turning as the game
    // turns), each bigger caravan's head goes on at its own speed and its camels stand; the heading nearest the sum that keeps a
    // gap is taken, and when none does, the one with the largest gap
    {   // (the eyes stay open while distracted: only the pushes are dropped, §4.8)
      const th = [];
      for (let i = 0; i < big.length; i++) {
        const q = big[i]; let pd = Infinity;
        for (const [px, py] of q.parts) pd = Math.min(pd, hyp(px - me.x, py - me.y));
        if (pd > SIM_R) continue;
        const k = Math.max(0, hist.length - 2 - P.delay), s0 = hist[k][W.bots.indexOf(q.c)];
        // where its head goes: along its loop (a child sees where a caravan is going), at me when it hunts, else straight on
        const vx = q.s.x - s0.x, vy = q.s.y - s0.y, sp = hyp(vx, vy), hxs = [q.parts[0][0]], hys = [q.parts[0][1]];
        let x = hxs[0], y = hys[0], wp = q.c.wp;
        for (let st = 1; st <= SIM_STEPS; st++) {
          let tx, ty;
          if (q.s.st === 'hunt' || q.s.st === 'alert') { tx = me.x; ty = me.y; }
          else if (q.c.path && q.c.st !== 'flee') { if (hyp(q.c.path[wp][0] - x, q.c.path[wp][1] - y) <= 0.5) wp = (wp + 1) % q.c.path.length; [tx, ty] = q.c.path[wp]; }
          if (tx == null) { x += vx; y += vy; } else { const d = hyp(tx - x, ty - y) || 1; x += ((tx - x) / d) * sp; y += ((ty - y) / d) * sp; }
          hxs.push(x); hys.push(y);
        }
        const hunting = q.s.st === 'hunt' || q.s.st === 'alert';
        // a hunter that does not rest: its reach is a wall too (once it sees you, a long caravan can hardly get away)
        const zone = q.c.hunt && !hunting && q.s.st !== 'rest' && W.step >= braveUntil ? q.c.see + 0.3 : 0;
        th.push({ parts: q.parts, hxs, hys, hunting, zone, hsp: q.c.h * VSTEP });
      }
      if (th.length) {
        bodyOf(W, me);
        const sp = VSTEP * (W.boostD > 0 ? BOOST_K : 1), [aw, ah] = W.arena;
        const gapOf = (a) => {
          let x = me.x, y = me.y, h = me.ang, m = Infinity, z = Infinity; const px = [me.x], py = [me.y];
          for (const t of th) if (t.hunting) { t.cx = t.hxs[0]; t.cy = t.hys[0]; }
          for (let st = 1; st <= SIM_STEPS; st++) {
            const d = wrap(a - h); h += Math.abs(d) <= TURN ? d : Math.sign(d) * TURN;
            x = Math.max(R_HEAD, Math.min(aw - R_HEAD, x + Math.cos(h) * sp)); y = Math.max(R_HEAD, Math.min(ah - R_HEAD, y + Math.sin(h) * sp));
            for (const k of W.rocks) { const dx = x - k.x, dy = y - k.y, dd = hyp(dx, dy); if (dd < k.r + R_HEAD && dd > 1e-9) { x = k.x + (dx / dd) * (k.r + R_HEAD); y = k.y + (dy / dd) * (k.r + R_HEAD); } }
            px.push(x); py.push(y);
            for (const t of th) if (t.hunting) {   // a hunter goes for the point 0.5 before my head, wherever it is going
              const tx = x + Math.cos(h) * 0.5 - t.cx, ty = y + Math.sin(h) * 0.5 - t.cy, d = hyp(tx, ty) || 1;
              t.cx += (tx / d) * t.hsp; t.cy += (ty / d) * t.hsp;
            }
            if (st % 4) continue;
            const late = LATE * st;   // a meeting far ahead counts less (the bot looks again in 6 steps)
            for (const t of th) {
              const hx = t.hunting ? t.cx : t.hxs[st], hy = t.hunting ? t.cy : t.hys[st];
              m = Math.min(m, hyp(hx - x, hy - y) - 0.9 - pad + late);
              if (t.zone) z = Math.min(z, hyp(hx - x, hy - y) - t.zone + late);
              for (let i = 1; i < t.parts.length; i++) m = Math.min(m, hyp(t.parts[i][0] - x, t.parts[i][1] - y) - 0.87 + late);
              for (let i = 2; i < me.len; i++) {   // my camel i, where it will be: on the played path, or still on the trail
                const b = i / sp; let bx, by;
                if (b <= st) { const j = st - b, j0 = Math.floor(j), f = j - j0; bx = px[j0] + (px[Math.min(st, j0 + 1)] - px[j0]) * f; by = py[j0] + (py[Math.min(st, j0 + 1)] - py[j0]) * f; }
                else [bx, by] = trailAt(me, i - st * sp);
                m = Math.min(m, hyp(bx - hx, by - hy) - 0.87 - pad + late);
              }
            }
          }
          gapOf.zone = z;
          return m;
        };
        // a hunter's reach is a soft wall: a heading that stays out of every reach is better; a body or a head is a hard one
        const score = (a, c) => (c >= SAFE_GAP ? 10 : c) + (gapOf.zone >= 0 ? 3 : Math.max(-3, gapOf.zone)) + Math.cos(a - ang) + (lastA != null ? 0.35 * Math.cos(a - lastA) : 0);
        const c0 = gapOf(ang);
        if (c0 < SAFE_GAP || gapOf.zone < 0) {
          let bestA = ang, bs = score(ang, c0);
          for (let k = 1; k < 24; k++) {
            const a = ang + ((k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI) / 12, sc = score(a, gapOf(a));
            if (sc > bs) { bs = sc; bestA = a; }
          }
          ang = bestA;
          lastA = ang;
        } else lastA = null;
      }
    }
    ang += (R() * 2 - 1) * P.bias;
    const out = [];
    const q = quantDir(ang);
    if (q !== lastQ) { out.push({ dir: q }); lastQ = q; }
    // 3. "רוח"
    if (W.jugs > 0 && W.boostD <= 0 && seen.some((s) => s.s.st === 'hunt' && s.s.lvl > my && hyp(s.s.x - me.x, s.s.y - me.y) < HUNTER_NEAR)) out.push({ boost: true });
    return out;
  }
  return {
    profile: P,
    act(W) {
      hist.push(W.bots.map((c) => ({ x: c.x, y: c.y, D: c.D, lvl: c.lvl, len: c.len, on: c.on, st: c.st })));
      if (hist.length > P.delay + 2) hist.shift();
      if (W.xp !== lastXp) { lastXp = W.xp; xpStep = W.step; }
      // stuck 15 s with no XP: put that target aside for 10 s; the second time, be brave 10 s (go into a hunter's reach for a bundle)
      if (W.step - xpStep > STUCK_STEPS) { if (tKey) aside.set(tKey, W.step + ASIDE_STEPS); if (++stuckN % 2 === 0) braveUntil = W.step + BRAVE_STEPS; xpStep = W.step; tKey = null; }
      if (W.step % DISTRACT_EVERY === 0 && P.distract > 0 && R() < P.distract) distractUntil = W.step + DISTRACT_STEPS;
      if (W.step % DECIDE !== 0) return [];
      return decide(W);
    },
  };
}

/** play a level to the end (or maxSteps) → { W, grade, score, steps } */
export function playOut(L, profile = 'mid', seed = 1, o = {}) {
  const W = o.world || makeWorld(L, o);
  const bot = makeBot(profile, seed, o);
  const max = o.maxSteps || 60 * 60 * 6;
  while (!W.over && W.step < max) {
    for (const a of bot.act(W)) input(W, a);
    stepWorld(W);
    if (o.until && o.until(W)) break;
  }
  return { W, grade: gradeOf(W), score: scoreOf(W), steps: W.step };
}
