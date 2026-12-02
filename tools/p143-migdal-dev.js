// ── u143 ── tools/p143-migdal-dev.js — the migdal dev page's entry (bundled by tools/p143-migdal-robot.cjs): MIGDAL.run on a
// full-screen root; ?level=N&bot=S&seen=a,b (seen: the "חדש" cards already shown, e.g. seen=all)
import { MIGDAL, CARDS } from '../src/game/ulam/migdal/index.js';
import { makeBot } from '../src/game/ulam/migdal/bot.js';
const q = new URLSearchParams(location.search);
const level = Number(q.get('level') || '1');
const root = document.getElementById('root');
window.__sfx = []; window.__hap = 0;
const bot = makeBot(Number(q.get('bot') || 1));
window.__pick = () => { const z = root.__migdal; const g = z && z.game; if (!g || !g.canDrop()) return null; return bot(g); };
window.__card = () => { const el = document.getElementById('card'); el.style.display = 'block'; return MIGDAL.card({ el, w: 300, h: 200 }); };
const seen = q.get('seen') === 'all' ? Object.keys(CARDS).map((k) => 'migdal:' + k) : (q.get('seen') || '').split(',').filter(Boolean);
window.__levels = MIGDAL.levels({ best: {}, seen });
MIGDAL.run({ root, level, seed: 1, runId: 'dev1', sfx: (n) => window.__sfx.push(n), haptic: () => window.__hap++ }).then((r) => {
  window.__result = r;
  const d = document.getElementById('res'); d.style.display = 'flex';
  d.textContent = JSON.stringify({ grade: r.grade, quit: r.quit, score: r.score, stats: r.stats, rootEmpty: root.children.length === 0 });
});
