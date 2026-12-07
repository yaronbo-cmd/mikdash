// ── u143 ── the build-143 integration robot's helpers (bundled by tools/p143-integ.cjs, evaluated in the built page): gazit's greedy
// bot (as in build 142), kela's bot without noise (its next throw on the live world), migdal's look-ahead bot without noise and a
// "waste" place (a stone that falls off the platform). Every position is in page CSS px (the game root may sit inside the
// challenge's own root, so the root's offset is added).
import { candidates as gzCands, choose as gzChoose } from '../src/game/ulam/gazit/bot.js';
import { rng } from '../src/game/ulam/gazit/model.js';
import { choose as klChoose, entities as klEnts } from '../src/game/ulam/kela/bot.js';
import { solve as klSolve, nextType as klNext, MAXPULL, MINPULL } from '../src/game/ulam/kela/model.js';
import { leftRange } from '../src/game/ulam/migdal/model.js';
import { orient } from '../src/game/ulam/migdal/shapes.js';
import { makeBot, candidates as mgCands } from '../src/game/ulam/migdal/bot.js';
import { playOut } from '../src/game/ulam/migdal/model.js';
import * as E from '../src/match3/engine.js';

const R = rng(7);
const hostOf = (k) => { const run = document.querySelector('.u142-run'); if (!run) return null; if (run[k]) return run; return [...run.querySelectorAll('div')].find((d) => d[k]) || null; };
const off = (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
window.__GZB = { pick(g) { const m = gzChoose(gzCands(g), R); return m && { slot: m.slot, r: m.r, c: m.c }; } };
window.__GZ = () => { const h = hostOf('__gazit'); return h && h.__gazit; };
window.__KB = {
  st() { const h = hostOf('__kela'); if (!h) return null; const z = h.__kela, W = z.W, o = off(h); return { over: z.over, ready: z.ready, canTap: z.canTap, card: z.cardOpen, thrown: W.thrown, N: W.ammo.length, down: W.down, targets: W.targets.length, result: W.result, curX: W.cur && !W.cur.plugin.gone ? W.cur.position.x : null, root: o, pause: z.layout().pause }; },
  plan() { const h = hostOf('__kela'); if (!h) return null; const z = h.__kela; const c = klChoose(z.W, z.L, null); return c && { pull: c.pull, tapX: c.tapX, key: c.key }; },
};
let mbot = null, mgame = null;
window.__MB = {
  st() { const h = hostOf('__migdal'); if (!h) return null; const z = h.__migdal, g = z.game, o = off(h); const l = z.layout(); return { def: { mode: g.def.mode, G: g.def.G, P: g.def.P }, status: g.status, can: g.canDrop(), over: z.over, used: g.used, lives: g.lives, fallen: g.fallen, height: g.height, root: o, L: { fx0: l.fx0 + o.x, H: l.H, s: l.s, drop: { x: l.drop.x + o.x, y: l.drop.y + o.y }, help: l.help && { x: l.help.x + o.x, y: l.help.y + o.y }, pause: { x: l.pause.x + o.x, y: l.pause.y + o.y }, rot: { x: l.rot.x + o.x, y: l.rot.y + o.y, w: l.rot.w, h: l.rot.h } }, hang: g.hang && { key: g.hang.key, rot: g.hang.rot, left: g.hang.left } }; },
  pick() { const h = hostOf('__migdal'); if (!h) return null; const g = h.__migdal.game; if (g !== mgame) { mgame = g; mbot = makeBot(0); } if (!g.canDrop()) return null; return mbot(g); },
  /** a race: how many stones the run will have used at its end if the bot (no noise) plays from here (tried inside g.trial: the
   *  real game is put back exactly) — the robot wastes stones while that is still within the grade it does not want */
  need() { const h = hostOf('__migdal'); if (!h) return null; const g = h.__migdal.game; return g.trial((t) => { playOut(t, makeBot(0)); return { used: t.used, status: t.status }; }); },
  /** the same, if the hanging stone is wasted now (dropped off the platform) and the bot plays the rest */
  wasteThen() { const h = hostOf('__migdal'); if (!h) return null; const g = h.__migdal.game; if (!g.canDrop()) return null; const w = window.__MB.waste(); if (!w) return null; return g.trial((t) => { t.drop(w.rot, w.left); playOut(t, makeBot(0)); return { used: t.used, status: t.status }; }); },
  /** a place where the hanging stone falls off the platform (a wasted stone): the falling candidate farthest from the centre */
  waste() { const h = hostOf('__migdal'); if (!h) return null; const g = h.__migdal.game; if (!g.canDrop()) return null; const C = mgCands(g).filter((c) => c.f.gh.fall); if (!C.length) return null; C.sort((a, b) => Math.abs(b.left) - Math.abs(a.left)); return { rot: C[0].rot, left: C[0].left }; },
};
// the treasure board: a two-move look-ahead on a copy of the live board (the engine's own resolve; cloneState keeps its random
// state, so the copy is the real future): the goal first (the moves left become the finale's tools, the points for the stars), then
// the fewest pieces left to collect, then the points — a strong player, as a ★★★ step of the challenge needs
const m3left = (s) => E.goalLeft(s).reduce((q, g) => q + g.left, 0);
function m3pick(s, depth) {
  let best = null, bv = -Infinity;
  for (const [a, b] of E.allMoves(s)) {
    const c = E.cloneState(s); E.resolve(c, a, b, false);
    let v = E.goalsMet(c) ? 1e6 + c.moves * 1000 + c.score / 100 : -m3left(c) * 1000 + (c.score - s.score) / 50;
    if (depth > 1 && !E.goalsMet(c)) { const n = m3pick(c, depth - 1); if (n) v = Math.max(v, n.v - 1); }
    if (v > bv) { bv = v; best = { a, b, v }; }
  }
  return best;
}
window.__M3B = { pick() { const T = window.__M3_TEST; if (!T || !T.s) return null; const m = m3pick(T.s, 2); return m && [m.a, m.b]; } };

/* ── "the naive child" (spec gal-2 §6.2): plays without reading a word ──
 * kela: drags until the dotted arc (flat) runs through the first standing target's head, with a child's hand: ±12° and ±25%
 *       (uniform, mulberry32(seed)); never taps for an ability, never aims at a weak block.
 * migdal: never turns a stone; drags it to the middle of the platform, give or take two half cells; drops. */
let NR = rng(1001);
window.__NAIVE = {
  seed(n) { NR = rng(n); },
  kela() {
    const h = hostOf('__kela'); if (!h) return null; const W = h.__kela.W;
    const e = klEnts(W).find((x) => x.key[0] === 't' || x.key === 'goliath'); const p = (e && klSolve(e.p, false, klNext(W))) || { x: 80, y: 60 };
    const a = ((NR() * 2 - 1) * 12 * Math.PI) / 180, k = 1 + (NR() * 2 - 1) * 0.25, c = Math.cos(a), s = Math.sin(a);
    let x = (p.x * c - p.y * s) * k, y = (p.x * s + p.y * c) * k; const d = Math.hypot(x, y);
    if (d > MAXPULL) { x *= MAXPULL / d; y *= MAXPULL / d; } if (d < MINPULL) { x *= MINPULL / d; y *= MINPULL / d; }
    return { pull: { x, y }, tapX: null };
  },
  migdal() {
    const h = hostOf('__migdal'); if (!h) return null; const g = h.__migdal.game; if (!g.canDrop()) return null;
    const hg = g.hang, o = orient(hg.key, hg.rot), w = o.w * hg.cell, [lo, hi] = leftRange(g.def.plat, w), j = Math.floor(NR() * 5) - 2;
    return { rot: hg.rot, left: Math.max(lo, Math.min(hi, Math.round((-w / 2) / 12) * 12 + j * 12)) };
  },
};
