// ── u143 ── tools/p143-daily-dev.js — the hall's dev page entry for the "אתגר היום" robot (bundled by tools/p143-daily-robot.cjs into the
// scratchpad, never into dist/): the hall mounted on a stand-in host (the save in memory, the points in a counter), the gazit bot's
// pick, and window.__T for the robot. The clock is window.__U143_NOW (set by the robot before the page loads).
import { mountUlam } from '../src/game/ulam/index.js';
import { candidates, choose } from '../src/game/ulam/gazit/bot.js';
import { rng } from '../src/game/ulam/gazit/model.js';

const G = { name: 'יואב', score: 0 };
const game = {
  state: G, saves: 0,
  save() { game.saves++; },
  score: { add(n, why) { G.score += n; return { n, total: G.score }; }, get() { return { total: G.score, coins: Math.floor(G.score / 1000) }; } },
};
window.__T = { game, G };
const R = rng(7);
window.__gzPick = () => { const host = document.querySelector('.u142-run'); const z = host && [...host.querySelectorAll('div')].map((d) => d.__gazit).find(Boolean); if (!z) return null; const m = choose(candidates(z.game), R); return m ? { ...m, from: z.grab(m.slot), to: z.dropAt(m.slot, m.r, m.c), stones: z.game.stones, over: z.over } : { over: true }; };
window.__gzState = () => { const host = document.querySelector('.u142-run'); const z = host && [...host.querySelectorAll('div')].map((d) => d.__gazit).find(Boolean); return z ? { over: z.over, status: z.game.status, stones: z.game.stones } : null; };
mountUlam({ game: () => game });
