// ── u142 ── the integration robot's helpers (bundled by tools/p142-integ.cjs, evaluated in the page): gazit's greedy bot
import { candidates, choose } from '../src/game/ulam/gazit/bot.js';
import { rng } from '../src/game/ulam/gazit/model.js';
const R = rng(7);
window.__GZB = { pick(g) { const m = choose(candidates(g), R); return m && { slot: m.slot, r: m.r, c: m.c }; } };
