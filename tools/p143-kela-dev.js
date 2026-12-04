// ── u143 ── tools/p143-kela-dev.js — the kela dev page's entry (bundled by tools/p143-kela-robot.cjs): KELA.run on a full-screen
// root; ?level=N&bot=S&seen=Q,H (the cards already seen). window.__plan() = the bot's next throw on the live world (pull in CSS px, tapX).
import { KELA } from '../src/game/ulam/kela/index.js';
import { choose } from '../src/game/ulam/kela/bot.js';
import { rng } from '../src/game/ulam/gazit/model.js';
const q = new URLSearchParams(location.search);
const level = Number(q.get('level') || '1');
const root = document.getElementById('root');
window.__sfx = []; window.__hap = 0;
const R = q.get('bot') === '0' ? null : rng(Number(q.get('bot') || 1));
window.__plan = () => { const z = root.__kela; if (!z) return null; const c = choose(z.W, z.L, R); return { pull: c.pull, tapX: c.tapX, key: c.key }; };
window.__card = (w = 300, h = 170) => { const el = document.getElementById('card'); el.style.display = 'block'; el.style.width = w + 'px'; el.style.height = h + 'px'; return KELA.card({ el, w, h }); };
window.__levels = KELA.levels({ best: {} });
const seen = (q.get('seen') || '').split(',').filter(Boolean).map((k) => 'kela:' + k);
KELA.run({ root, level, runId: 'dev1', seen, sfx: (n) => window.__sfx.push(n), haptic: () => window.__hap++ }).then((r) => {
  window.__result = r;
  const d = document.getElementById('res'); d.style.display = 'flex';
  d.textContent = JSON.stringify({ grade: r.grade, quit: r.quit, score: r.score, stats: r.stats, rootEmpty: root.children.length === 0 });
});
