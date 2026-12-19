// in-page aiming help for the hall games' drivers (bundled by drivers/ulam.cjs with the repository's esbuild, evaluated in the page):
// the games' own robot planners (src/game/ulam/*/bot.js) read the live game through its root.__<game> hook and say WHERE to put the
// pointer; the driver then presses there with real touch / mouse input. Nothing here changes the game.
import { candidates as gzCand, choose as gzChoose } from './src/game/ulam/gazit/bot.js';
import { rng } from './src/game/ulam/gazit/model.js';
import { makeBot as mgBot } from './src/game/ulam/migdal/bot.js';
import { choose as klChoose } from './src/game/ulam/kela/bot.js';
const R = rng(7), R2 = rng(11);
let mg = null;
window.__AUDB = {
  gazit(g) { const m = gzChoose(gzCand(g), R); return m && { slot: m.slot, r: m.r, c: m.c }; },
  migdal(g) { if (!g || !g.canDrop()) return null; if (!mg) mg = mgBot(3); return mg(g); },
  kela(W, L) { const c = klChoose(W, L, R2); return c && { pull: c.pull, tapX: c.tapX, key: c.key }; },
};
