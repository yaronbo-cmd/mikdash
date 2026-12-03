/* ── build 139 ── h139/kit.js — the gray prototype's screen for the new stage 01 ("אתר הר הבית", docs/specs/shlav-01-he.md v2):
 * one canvas over the whole page in an 800 × 400 dp frame (landscape, centred), the two hands, the one old score, the pops, the quiet
 * sounds, the full-screen "perfect" and the save.
 *  · the hands (spec §0, §11): a finger that starts on the LEFT half is the left hand (direction, movement, placing); one that starts
 *    on the RIGHT half is the right hand — the action (strike, brake, lower, pour, dig). A view may claim a finger otherwise (claim()).
 *    The mouse: the left button is the hand of the half it is on; holding the right button is the right hand wherever it is.
 *  · the score (spec §7): the game's one old system (src/game/score.js: 10/20/40, a gold run from the 3rd gold = 50, a dinar every
 *    10,000, titles), ACCUMULATED: every minigame, region and return visit adds to the same total, kept in the save, never reset.
 *    Damage is the only thing that takes points, and the total never goes under 0.
 */
import { createScore, JOB_END, fmt, titleOf } from '../score.js';

export const VW = 800, VH = 400;
const KEY = 'mikdash-h139-v1';

/** the save: the score (G.score, G.dinars), each minigame's level and three-star count, the site's regions */
export function loadSave() {
  let G = null;
  try { G = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { G = null; }
  if (!G || typeof G !== 'object') G = {};
  if (!G.lv) G.lv = { bkia: 1, hovala: 1, choma: 1, miluy: 1 };
  if (!G.wins) G.wins = { bkia: 0, hovala: 0, choma: 0, miluy: 0 };
  return G;
}
export function writeSave(G) { try { localStorage.setItem(KEY, JSON.stringify(G)); } catch (e) { /* private window: the run still plays */ } }

/** level up as in the whole game (jobs.js): after 3 completions with 3 stars */
export function credit(G, game, stars) {
  if (stars >= 3) { G.wins[game] = (G.wins[game] || 0) + 1; if (G.wins[game] >= 3 && G.lv[game] < 3) { G.lv[game]++; G.wins[game] = 0; return true; } }
  return false;
}

export function makeKit(root) {
  const cv = document.createElement('canvas'); cv.className = 'h139-cv';
  cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;display:block;z-index:2147483000;touch-action:none;background:#1B1712';
  root.appendChild(cv);
  const g = cv.getContext('2d');
  const V = { s: 1, ox: 0, oy: 0, dpr: 1, w: 0, h: 0 };
  function fit() {
    V.w = innerWidth; V.h = innerHeight; V.dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(V.w * V.dpr); cv.height = Math.round(V.h * V.dpr);
    V.s = Math.min(V.w / VW, V.h / VH); V.ox = (V.w - VW * V.s) / 2; V.oy = (V.h - VH * V.s) / 2;
  }
  fit(); addEventListener('resize', fit);
  const toDp = (x, y) => ({ x: (x - V.ox) / V.s, y: (y - V.oy) / V.s });
  const portrait = () => V.h > V.w * 1.05;

  // ── the save and the one score ──
  const G = loadSave();
  const save = () => writeSave(G);
  const S = createScore({ G: () => G, persist: save, stage: () => 'שלב 1' });

  // ── pops and the "perfect" ──
  const pops = [];
  function pop(x, y, text, color = '#FFFFFF', big = false) { pops.push({ x, y, text, color, big, t: 0 }); }
  let flash = null;
  function perfect(words) { flash = { t: 0, words: words || 'מושלם!' }; snd('perfect'); buzz([30, 40, 60]); }
  /** one scoring act: grade 'gold' | 'good' | 'ok' → 40 / 20 / 10 (a gold run from the 3rd = 50) */
  function hit(x, y, grade, why) {
    const n = S.grade(grade); const r = S.add(n, why || grade);
    pop(x, y, '+' + n, grade === 'gold' ? '#FFD24A' : grade === 'good' ? '#FFFFFF' : '#CFC6B8', grade === 'gold');
    if (grade === 'gold') { goldFlash = 0.35; snd('gold'); } else snd(grade === 'good' ? 'good' : 'tick');
    if (r.coins && r.coins.length) coin(r.coins.length);
    return n;
  }
  function bonus(x, y, n, label) { const r = S.add(n, 'bonus'); pop(x, y, `${label} +${n}`, '#9EF08A', true); if (r.coins && r.coins.length) coin(r.coins.length); }
  function loss(x, y, n, label) { const r = S.sub(n, 'damage'); S.breakRun && S.breakRun(); pop(x, y, `−${r.n} ${label}`, '#FF7A6A', true); snd('bad'); buzz(80); }
  let coinT = 0; function coin() { coinT = 2.2; snd('perfect'); }
  let goldFlash = 0;
  function endJob(stars) { const n = JOB_END[stars | 0] || 0; if (n) S.add(n, 'job'); return n; }

  // ── sound: quiet WebAudio voices (no files) ──
  let ac = null;
  function actx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } return ac; }
  const VOICE = {
    tick: [900, 0.05, 0.06, 'triangle'], tap: [300, 0.08, 0.12, 'square'], ting: [1500, 0.25, 0.08, 'sine'], thud: [90, 0.25, 0.25, 'sine'],
    crack: [220, 0.35, 0.18, 'sawtooth'], good: [660, 0.16, 0.08, 'sine'], gold: [990, 0.4, 0.1, 'sine'], bad: [130, 0.35, 0.18, 'sawtooth'],
    rope: [180, 0.18, 0.14, 'triangle'], water: [500, 0.4, 0.05, 'sine'], fire: [120, 0.5, 0.06, 'sawtooth'], perfect: [784, 0.7, 0.12, 'sine'],
    pour: [70, 0.3, 0.12, 'sawtooth'], roll: [60, 0.2, 0.1, 'sine'], creak: [240, 0.3, 0.1, 'sawtooth'],
  };
  function snd(kind, pitch = 1) {
    const c = actx(); if (!c || c.state !== 'running') return;
    try {
      const P = VOICE[kind] || VOICE.tick, t = c.currentTime, o = c.createOscillator(), gn = c.createGain(), f = c.createBiquadFilter();
      o.type = P[3]; o.frequency.setValueAtTime(P[0] * pitch, t); o.frequency.exponentialRampToValueAtTime(P[0] * pitch * (kind === 'perfect' ? 1.5 : 0.6), t + P[1]);
      f.type = 'lowpass'; f.frequency.value = 2400; gn.gain.setValueAtTime(P[2], t); gn.gain.exponentialRampToValueAtTime(0.0001, t + P[1]);
      o.connect(f); f.connect(gn); gn.connect(c.destination); o.start(t); o.stop(t + P[1] + 0.02);
    } catch (e) { /* */ }
  }
  function buzz(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* */ } }

  // ── the hands ──
  const F = new Map();
  let view = null;
  function role(f) { const r = view && view.claim ? view.claim(f) : null; return r || (f.x < VW / 2 ? 'L' : 'R'); }
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault(); const c = actx(); if (c && c.state !== 'running') c.resume();
    const p = toDp(e.clientX, e.clientY);
    const f = { id: e.pointerId, x: p.x, y: p.y, x0: p.x, y0: p.y, t0: performance.now(), up: false };
    f.hand = e.pointerType === 'mouse' && e.button === 2 ? 'R' : role(f);
    F.set(e.pointerId, f); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* */ }
    if (view && view.down) view.down(f);
  });
  cv.addEventListener('pointermove', (e) => { const f = F.get(e.pointerId); if (!f) return; const p = toDp(e.clientX, e.clientY); f.x = p.x; f.y = p.y; if (view && view.move) view.move(f); });
  const upEv = (e) => { const f = F.get(e.pointerId); if (!f) return; F.delete(e.pointerId); f.up = true; f.dt = performance.now() - f.t0; if (view && view.up) view.up(f); };
  cv.addEventListener('pointerup', upEv); cv.addEventListener('pointercancel', upEv); cv.addEventListener('contextmenu', (e) => e.preventDefault());
  const held = (hand) => { for (const f of F.values()) if (f.hand === hand) return f; return null; };

  // ── drawing helpers ──
  const C = { bg: '#2A251E', rock: '#8E877C', rock2: '#6F685E', dark: '#3D3830', light: '#C9C2B6', gold: '#E8B94A', goldD: '#A97A1E', red: '#D9604C', green: '#7FC26B', water: '#6FA8DC', ink: '#F3E9D6', soft: '#9C8462', earth: '#7A6A52' };
  function text(s, x, y, size = 16, color = C.ink, align = 'center', weight = 700) { g.font = `${weight} ${size}px Heebo,system-ui,sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
  function rr(x, y, w, h, r, fill, stroke) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.stroke(); } }
  function line(pts, color, w = 2, dash) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = color; g.lineWidth = w; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); }
  function hint(s) { rr(VW / 2 - 230, VH - 40, 460, 30, 12, 'rgba(0,0,0,.5)'); text(s, VW / 2, VH - 25, 15, '#FBF1D8'); }
  function handTag(hand, s, active) {   // the two hands' words at the screen's bottom corners
    const x = hand === 'L' ? 10 : VW - 170; rr(x, VH - 78, 160, 30, 10, active ? 'rgba(232,185,74,.85)' : 'rgba(255,255,255,.14)');
    text((hand === 'L' ? 'שמאל: ' : 'ימין: ') + s, x + 80, VH - 63, 13, active ? '#2A2016' : '#EFE6D6');
  }
  function scoreBar(extra) {
    const s = S.get(); rr(VW - 210, 6, 204, 30, 10, 'rgba(0,0,0,.45)');
    text(fmt(s.total) + ' נק׳' + (s.coins ? ` · ${s.coins} דינר` : ''), VW - 108, 21, 15, '#FFE7A8');
    if (extra) { rr(6, 6, 220, 30, 10, 'rgba(0,0,0,.45)'); text(extra, 116, 21, 14, '#EFE6D6'); }
  }

  // ── the loop ──
  let last = performance.now(), T = 0;
  function frame(ms) {
    const dt = Math.min(0.05, (ms - last) / 1000); last = ms; T += dt;
    if (cv.width !== Math.round(innerWidth * V.dpr) || cv.height !== Math.round(innerHeight * V.dpr)) fit();
    g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); g.fillStyle = '#14110D'; g.fillRect(0, 0, V.w, V.h);
    g.setTransform(V.dpr * V.s, 0, 0, V.dpr * V.s, V.dpr * V.ox, V.dpr * V.oy);
    g.save(); g.beginPath(); g.rect(0, 0, VW, VH); g.clip();
    if (view) { view.frame(dt, T); }
    if (goldFlash > 0) { g.fillStyle = `rgba(255,210,74,${goldFlash * 0.5})`; g.fillRect(0, 0, VW, VH); goldFlash -= dt; }
    for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; const a = Math.max(0, 1 - p.t / 1.4); g.globalAlpha = a; text(p.text, p.x, p.y - p.t * 40, p.big ? 26 : 19, p.color, 'center', 900); g.globalAlpha = 1; if (p.t > 1.4) pops.splice(i, 1); }
    if (coinT > 0) { coinT -= dt; rr(VW / 2 - 130, 50, 260, 54, 16, 'rgba(60,40,6,.85)', C.gold); text('דינר זהב! ' + (titleOf(S.get().coins) || ''), VW / 2, 77, 24, C.gold, 'center', 900); }
    if (flash) {   // the full-screen dopamine of a perfectly played minigame (the owner's standing rule)
      flash.t += dt; const a = Math.min(1, flash.t * 3) * Math.max(0, Math.min(1, (3.2 - flash.t) * 2));
      g.globalAlpha = a; const gr = g.createRadialGradient(VW / 2, VH / 2, 20, VW / 2, VH / 2, 520); gr.addColorStop(0, 'rgba(255,236,160,.95)'); gr.addColorStop(1, 'rgba(232,160,30,.75)');
      g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
      for (let i = 0; i < 26; i++) { const an = i / 26 * 6.283 + flash.t * 0.6, r = 80 + flash.t * 260; g.fillStyle = '#FFF6D0'; g.beginPath(); g.arc(VW / 2 + Math.cos(an) * r, VH / 2 + Math.sin(an) * r * 0.6, 5, 0, 7); g.fill(); }
      text(flash.words, VW / 2, VH / 2, 64, '#6B3E00', 'center', 900); g.globalAlpha = 1; if (flash.t > 3.2) flash = null;
    }
    g.restore();
    if (portrait()) { g.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); g.fillStyle = 'rgba(20,17,13,.94)'; g.fillRect(0, 0, V.w, V.h); g.font = '700 20px Heebo,system-ui'; g.fillStyle = '#FBF1D8'; g.textAlign = 'center'; g.fillText('סובבו את הטלפון לרוחב', V.w / 2, V.h / 2); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return {
    cv, g, V, C, G, S, save, pop, hit, bonus, loss, perfect, endJob, snd, buzz, text, rr, line, hint, handTag, scoreBar, held, F,
    set(v) { view = v; F.clear(); },
    get busy() { return !!flash; },
  };
}
