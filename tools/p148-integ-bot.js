// ── u148 ── the build-148 integration robot's helpers (bundled by tools/p148-integ.cjs, evaluated in the built page). Each drives one
// of the wave-3 games through that game's own test hook, closed loop, from a requestAnimationFrame loop of its own:
//   __SHB (שיר הלויים)   window.__U148_SHIR (window.__U148_TEST = { songClock:'frames' }): the taps of bot.js botTaps on the live
//                        chart, injected in song time; `verses` = how many verses to play (then no tap: the strings break) — 0 = fail,
//                        1 = ok, 2 = good, 3 = perfect; in the endless night `notes` = how many tiles to hit; `naive` = the beginner
//                        profile's noise (a child's hand)
//   __RGB (עולה הרגל)    root.__regel (one step a frame under __U148_TEST): the noiseless bot (bot.js choose, look-ahead) every 6
//                        steps; mode 'perfect' takes the plan with the most fruits, 'ok' the safe plan with the fewest, 'good' the most
//                        until the fruits reach G and then the fewest, 'fail' never acts; `metres` (endless) stops acting there;
//                        `fast` = extra steps a frame (root.__regel.step); `naive` = the bot's reaction delay (11–19 steps)
//   __SYB (שיירת הגמלים) root.__shayara: first (3 − keep) hearts lost on purpose (the head steered into the nearest bigger caravan),
//                        then the bot ('exact', or 'begin' for the naive child), its inputs through the hook's steer() / boost()
import { botTaps } from '../src/game/ulam/shir/bot.js';
import { choose, PLANS, EVERY, HORIZON, NOMINAL, RHO } from '../src/game/ulam/regel/bot.js';
import { cloneRun, stepRun } from '../src/game/ulam/regel/model.js';
import { makeBot } from '../src/game/ulam/shayara/bot.js';
import { mine, dirAng } from '../src/game/ulam/shayara/model.js';
import { focusOf } from '../src/game/ulam/shayara/view.js';
import { PXP_MARGIN } from '../src/game/ulam/shayara/levels.js';
import { rng } from '../src/game/ulam/gazit/model.js';

// ── r2 ── every host of a game's hook on the page; the live one (its run not over) is preferred, the newest first: right after "again"
// the old run's root may linger a moment beside the new one, and the bot must drive the new run
const hostsOf = (k) => { const out = []; for (const run of document.querySelectorAll('.u142-run')) { if (run[k]) out.push(run); for (const d of run.querySelectorAll('div')) if (d[k]) out.push(d); } return out; };
const overOf = (z) => !!(z && ((z.R && z.R.over) || z.over || (z.W && z.W.over)));
const hostOf = (k) => { const hs = hostsOf(k); for (let i = hs.length - 1; i >= 0; i--) if (!overOf(hs[i][k])) return hs[i]; return hs[0] || null; };

/* ── shir ── */
let shLoop = null;
window.__SHB = {
  st() { const h = window.__U148_SHIR; return h ? h.state() : null; },
  start(o = {}) {
    if (shLoop) shLoop.stop = true;
    const L = shLoop = { stop: false, injected: 0, chart: null, taps: null, i: 0, played: false, o };
    const tick = () => {
      if (L.stop) return;
      requestAnimationFrame(tick);
      const h = window.__U148_SHIR; if (!h) return;
      const s = h.state();
      if (s.phase === 'intro' && !L.played) { L.played = true; h.play(); return; }
      if (s.phase !== 'play' || s.paused) return;
      const ch = h.chart();
      // (the endless night grows its chart as it goes: the plan is made again when the chart has more notes, from the last tap on)
      if (ch !== L.chart || ch.notes.length !== L.nNotes) {
        if (ch !== L.chart) L.lastT = -1;
        L.chart = ch; L.nNotes = ch.notes.length;
        let notes = ch.notes;
        if (o.notes != null) notes = notes.slice(0, o.notes);
        else if (o.verses != null) notes = notes.filter((n) => (n.verse || 1) <= o.verses);
        L.taps = botTaps({ ...ch, notes }, o.naive ? { noise: true, profile: 'beginner', seed: o.seed || 1 } : { noise: false });
        L.i = 0; while (L.i < L.taps.length && L.taps[L.i].t <= L.lastT) L.i++;
      }
      const now = s.now + 1 / 30;
      while (L.i < L.taps.length && L.taps[L.i].t <= now) { const t = L.taps[L.i++]; L.lastT = t.t; if (t.up) h.up(t.lane, t.t); else h.tap(t.lane, t.t); L.injected++; }
    };
    requestAnimationFrame(tick);
    return true;
  },
  stop() { if (shLoop) shLoop.stop = true; },
  info() { return shLoop ? { injected: shLoop.injected, planned: shLoop.taps ? shLoop.taps.length : 0 } : null; },
};

/* ── regel ── */
let rgLoop = null;
window.__RGB = {
  st() { const h = hostOf('__regel'); if (!h) return null; const z = h.__regel, R = z.R; return { state: z.state, paused: z.paused, step: R.step, d: R.d, fruits: R.fruits, over: R.over, G: z.def.G, P: z.def.P, stumbles: R.stumbles, layout: z.layout() }; },
  start(o = {}) {
    if (rgLoop) rgLoop.stop = true;
    const L = rgLoop = { stop: false, pending: [], last: -99, acts: 0, o, rnd: rng((o.seed || 1) * 7919 + 13) };
    const decideAt = (z) => {
      const R = z.R, def = z.def;
      if (o.mode === 'fail' || (o.metres != null && R.d >= o.metres)) return;
      if (R.step - L.last < EVERY || L.pending.length) return;
      L.last = R.step;
      let base = R;
      if (o.naive) { base = cloneRun(R); for (let s = 0; s < NOMINAL && !base.over; s++) stepRun(base); if (base.over) base = R; }
      const [b, , sc] = choose(base, HORIZON, !o.naive);
      let pick = b;
      const greedy = o.mode === 'perfect' || o.metres != null || o.naive || (o.mode === 'good' && R.fruits < def.G);
      if (!greedy) { let best = -1; for (let i = 0; i < sc.length; i++) { if (!sc[i].safe) continue; if (best < 0 || sc[i].fruits < sc[best].fruits) best = i; } if (best >= 0) pick = best; }
      const delay = o.naive ? RHO[0] + Math.floor(L.rnd() * (RHO[1] - RHO[0] + 1)) : 0;
      for (const [a, off] of PLANS[pick]) L.pending.push({ step: R.step + delay + off, act: a });
    };
    const flush = (z) => { while (L.pending.length && L.pending[0].step <= z.R.step) { z.act(L.pending.shift().act); L.acts++; } };
    const tick = () => {
      if (L.stop) return;
      requestAnimationFrame(tick);
      const h = hostOf('__regel'); if (!h) return;
      const z = h.__regel;
      if (z.state === 'ready') { z.wake(); return; }
      if (z.state !== 'run' || z.paused || z.R.over) return;
      decideAt(z); flush(z);
      for (let k = 0; k < (o.fast | 0) && z.state === 'run' && !z.R.over; k++) { z.step(1); decideAt(z); flush(z); }
    };
    requestAnimationFrame(tick);
    return true;
  },
  stop() { if (rgLoop) rgLoop.stop = true; },
  info() { return rgLoop ? { acts: rgLoop.acts } : null; },
};

/* ── shayara ── */
let syLoop = null;
window.__SYB = {
  st() { const h = hostOf('__shayara'); if (!h) return null; const z = h.__shayara, W = z.W; return { over: z.over, card: z.cardOpen, paused: z.paused, step: W.step, lives: W.lives, xp: W.xp, wover: W.over, layout: z.layout() }; },
  start(o = {}) {
    if (syLoop) syLoop.stop = true;
    const keep = o.keep == null ? 3 : o.keep;
    const L = syLoop = { stop: false, bot: null, W: null, lastBlock: -1, hurtSteps: 0, o };
    const tick = () => {
      if (L.stop) return;
      requestAnimationFrame(tick);
      const h = hostOf('__shayara'); if (!h) return;
      const z = h.__shayara, W = z.W;
      if (W !== L.W) { L.W = W; const hold = !o.naive && z.L && z.L.pxp && keep === 3 && !o.noHold;
        // ── r2 ── a perfect that wants the level's points: the noiseless bot holds out for them, as the calibration's check plays it.
        // (level 22 is the known exception: the noiseless run ends PXP_MARGIN short, "good"; only CAL's recorded pseed run is perfect)
        L.bot = makeBot(o.naive ? 'begin' : 'exact', o.seed || 1, hold ? { holdXp: z.L.pxp + PXP_MARGIN } : {});   // (the target + its margin, shayara/levels.js)
        L.lastBlock = -1; }
      if (z.over || z.cardOpen || z.paused || W.over) return;
      const me = W.me, my = mine(W);
      const nearestBig = () => { let best = null, bd = 1e9; for (const c of W.bots) { if (c.on === false || c.lvl <= my) continue; const d = Math.hypot(c.x - me.x, c.y - me.y); if (d < bd) { bd = d; best = c; } } return best; };
      if (keep === 0 || W.lives > keep) {   // a heart lost on purpose: the head into the nearest bigger caravan
        const best = nearestBig();
        if (best) z.steer(Math.atan2(best.y - me.y, best.x - me.x));
        L.hurtSteps++; L.hurtAt = W.step;
        return;
      }
      // right after the last heart lost on purpose: away from that caravan for 1.5 s, then the bot (it does not dive back in)
      if (L.hurtAt != null && W.step - L.hurtAt < 90) {
        const best = nearestBig();
        if (best) z.steer(Math.atan2(me.y - best.y, me.x - best.x));
        return;
      }
      // the bot decides every 6 steps of the world (a frame may hold 0–4 steps: the decision is taken on the first frame of a block)
      const block = Math.floor(W.step / 6);
      const view = block !== L.lastBlock ? new Proxy(W, { get: (t, k) => (k === 'step' ? block * 6 : t[k]) }) : W;
      L.lastBlock = block;
      for (const a of L.bot.act(view)) { if (a.boost) z.boost(); else if (a.dir != null) z.steer(dirAng(a.dir)); }
    };
    requestAnimationFrame(tick);
    return true;
  },
  stop() { if (syLoop) syLoop.stop = true; },
  /** ── r2 stills ── what the play screen rings this frame: the green prey ring (and its beam: far, > 9) and the red danger ring */
  focus() {
    const h = hostOf('__shayara'); if (!h) return null; const z = h.__shayara, W = z.W, f = focusOf(W), lay = z.layout(), Wd = lay.Wd, Hd = lay.Hd;
    const on = (c, m) => { if (!c) return false; const p = z.toScreen(c.x, c.y); return p.x > Wd * m && p.x < Wd * (1 - m) && p.y > Hd * (m + 0.1) && p.y < Hd * (1 - m); };
    const prey = !!f.prey && f.prey.id !== (W.chain && W.chain.mark), d = f.prey ? Math.hypot(f.prey.x - W.me.x, f.prey.y - W.me.y) : 0;
    let edge = false; if (f.prey) { const p = z.toScreen(f.prey.x, f.prey.y); edge = p.x < Wd * 0.12 || p.x > Wd * 0.88 || p.y < Hd * 0.15 || p.y > Hd * 0.85; }
    return { prey, danger: !!f.danger, beam: prey && (edge || d > 9), preyOn: prey && on(f.prey, 0.03), dangerOn: on(f.danger, 0.08), d: Math.round(d * 10) / 10 };
  },
};
