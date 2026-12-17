/* ── s173 (build 173) ── sod/aron-page.js — #sod=match on the light page: "היכן הארון?" (midrash/games/aron.js) on its own, without
 * the game's base (no purse: a small local tally shows the points the game would give). A test link loads its own save (spec §15.2:
 * part 3 solved, no match yet) and never touches the real one. ── /s173 ── */
import { run, ARON_CSS } from '../midrash/games/aron.js';
import { GAMES_CSS } from '../midrash/games/common.js';
import { freshSod } from './model.js';
import { createSound } from './sound.js';

export function startAronPage({ root = document.body, canvas = null, onBack = null } = {}) {
  if (!document.getElementById('s173-aron-css')) {
    const s = document.createElement('style'); s.id = 's173-aron-css';
    s.textContent = `.s173-ar{position:fixed;inset:0;z-index:9000;direction:rtl;font-family:"Heebo",sans-serif}.s173-ar .u-btn{font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .12s}.s173-ar .u-btn.u-press{transform:scale(.94)}
.s173-pts{background:#FFD45A;color:#3A2304;border-radius:12px;padding:3px 10px;font-weight:900;font-size:13px;text-align:center}${GAMES_CSS}${ARON_CSS}`;
    document.head.appendChild(s);
  }
  if (canvas) canvas.style.visibility = 'hidden';
  const host = document.createElement('div'); host.className = 's173-ar m147'; root.appendChild(host);
  const st = { ...freshSod(), slabKnocks: 2, bowed: true, lineSeg: 1 };
  const snd = createSound();
  let pts = 0, bar = null;
  const show = () => { if (bar) bar.innerHTML = `<div class="s173-pts">נקודות: ${pts}</div>`; };
  const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* */ } };
  const SND = { tick: () => snd.tak(), ok: () => snd.glow(), no: () => snd.tak(), open: () => snd.note(4), all: () => snd.peak() };
  const done = run(host, { st, proto: true, save: () => {}, pay: (n) => { pts += n; show(); }, purseBar: (e) => { bar = e; show(); },
    sfx: (n) => { try { snd.init(); (SND[n] || SND.tick)(); } catch (e) { /* */ } }, haptic: buzz });
  done.then(() => { host.remove(); if (canvas) canvas.style.visibility = ''; if (onBack) onBack(); });
  return { get st() { return st; }, get pts() { return pts; }, done, state: () => ({ match: st.match.slice(), pts, aron: globalThis.__ARON ? globalThis.__ARON.slots() : null }) };
}
