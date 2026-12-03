// ── u142 ── tools/p142-gazit-dev.js — the gazit dev page's entry (bundled by tools/p142-gazit-robot.cjs): GAZIT.run on a full-screen root; ?level=N|endless&rank=0..4&seed=…
import { GAZIT } from '../src/game/ulam/gazit/index.js';
import { candidates, choose } from '../src/game/ulam/gazit/bot.js';
import { rng } from '../src/game/ulam/gazit/model.js';
const q = new URLSearchParams(location.search);
const lv = q.get('level') || '1', level = lv === 'endless' ? 'endless' : Number(lv);
const root = document.getElementById('root');
window.__sfx = []; window.__hap = 0;
const R = rng(Number(q.get('bot') || 1));
window.__pick = () => { const g = root.__gazit && root.__gazit.game; if (!g) return null; const m = choose(candidates(g), R); return m && { slot: m.slot, r: m.r, c: m.c }; };
window.__card = () => { const el = document.getElementById('card'); el.style.display = 'block'; return GAZIT.card({ el, w: 300, h: 200 }); };
window.__levels = GAZIT.levels({ best: {} });
GAZIT.run({ root, level, seed: Number(q.get('seed') || 20261201), rank: q.has('rank') ? Number(q.get('rank')) : undefined, runId: 'dev1',
  sfx: (n) => window.__sfx.push(n), haptic: () => window.__hap++ }).then((r) => {
  window.__result = r;
  const d = document.getElementById('res'); d.style.display = 'flex';
  d.textContent = JSON.stringify({ grade: r.grade, quit: r.quit, score: r.score, stats: r.stats, rootEmpty: root.children.length === 0 });
});
