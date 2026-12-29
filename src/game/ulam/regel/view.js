/* ── u148 ── regel/view.js — the screen of "עולה הרגל" (spec gal-3 §3.2, §3.4 the projection, §3.6, §3.12 י–יב).
 *   playRegel({ root, def, title, goals, sfx, haptic, seen, prefs, endless, target }) →
 *     Promise<{ outcome: 'win'|'fail'|'quit', R, shown, prefs, tries }>
 * One canvas over the whole root. The world is projected from a camera 4.5 m behind the runner and 2.2 m up, looking level:
 * sx = W/2 + f·(X − X_cam)/dz, sy = y_h + f·(2.2 − Y)/dz, y_h = 0.30·H, f = 0.495·W; drawn far to near, 60 m deep (fading in
 * from 60 to 52 m). Over it the HUD in CSS px (×U on big screens): the pause button (DOM, 48×48, top left), the goal board
 * (top centre, 300×52: the fruits "37 / 60", the road bar with the gate and "עוד 320 מ'"), the grade strip (top right), the active
 * items (36 px, a bar that empties by metres), the red "מעידה" bar (80 m) under the board. The optional buttons (◀ ▶ bottom left,
 * ▲ ▼ bottom right, 64×64) are DOM; swipes work everywhere, every finger (model.js swipeTracker).
 * The world runs in fixed steps of 1/60 s, 0–4 a frame (more is dropped: a slow phone slows the game down, it does not change
 * it); paused, nothing moves (the world, the effects, the sounds). With window.__U148_TEST set, exactly one step a frame.
 * root.__regel exposes the run and the layout for the test robot (read-only use, plus act()). */
import * as M from './model.js';
import { MOVER_LEN, SHEEP, laneX } from './chunks.js';
import { goalLine, featuresOf } from './levels.js';
import { drawFruit, drawJar, fruitKind, drawItem, drawRunner, drawStars, drawSheep, drawOx, drawFlute, paintSky, drawHills, drawCity, drawGate, lin, rad, GOLD, FONT, SERIF, hash, SPECIES } from './art.js';

const now = () => (globalThis.performance ? performance.now() : Date.now());
const REDUCED = (() => { try { return !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })();
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const fmtN = (n) => String(Math.max(0, Math.floor(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const TAU = Math.PI * 2;
const SIGN_M = 45, SIGN_MIN = 28 / 1.1;   // review r1: the markers from 45 m, their disc ≥ 28 px
const GATE_AT = 8;           // the gate stands 8 m past the line (seen whole when the run ends)
export const CARDS = {
  roll: { name: 'גלגול', line: 'ענף או גגון נמוך? החליקו למטה ותתגלגלו מתחתיו.' },
  ramp: { name: 'רמפה וגג', line: 'רוצו על הרמפה ועלו לגג העגלה. בסוף הגג קפצו לעגלה הבאה!' },
  mover: { name: 'עגלה נוסעת', line: 'עגלה עם פנס מהבהב נוסעת לקראתכם. עברו נתיב בזמן!' },
  sheep: { name: 'העדר', line: 'הצאן חוצה את הדרך. קפצו מעליו, או עברו לנתיב שהוא כבר עזב.' },
  shoes: { name: 'נעלי קפיצה', line: 'עם הנעליים קופצים גבוה, עד גג העגלה. קפצו על פס הזהב! (150 מטר)' },
  magnet: { name: 'הסל המושך', line: 'הסל מושך אליכם כל פרי שלפניכם, בכל הנתיבים, למשך 150 מטר.' },
  shield: { name: 'המגן', line: 'המגן סופג פגיעה אחת: מלפנים או מהצד. אחר כך הוא נעלם.' },
  jr: { name: 'קפוץ והתגלגל', line: 'גדר ומיד אחריה ענף: קפצו, ובאוויר החליקו למטה. נוחתים ישר בגלגול.' },
  fork: { name: 'פיצול', line: 'השלט מראה שתי דרכים: הבטוחה עם 3 פירות, או המאתגרת על הגגות עם 10 פירות וכד זהב. אתם בוחרים!' },
  combo: { name: 'צירוף', line: 'כמה מכשולים ברצף: קפיצה, מעבר נתיב וגלגול. יש מספיק זמן בין אחד לשני. תכננו מראש!' },
};
const ITEM_HE = { shoes: 'נעלי קפיצה!', magnet: 'הסל המושך!', shield: 'מגן!' };

const CSS = `
.rg-wrap{position:absolute;inset:0;overflow:hidden;background:#9CC8EA;touch-action:none;-webkit-user-select:none;user-select:none;direction:rtl;font-family:${FONT};-webkit-tap-highlight-color:transparent}
.rg-cv{position:absolute;left:0;top:0;display:block}
.rg-pause{position:absolute;left:8px;top:8px;width:48px;height:48px;border-radius:50%;border:0;cursor:pointer;z-index:3;
 background:radial-gradient(circle at 35% 30%,#FFF1C4,#E2A93A 60%,#9A6412);box-shadow:0 3px 0 #6E4708,0 6px 14px rgba(0,0,0,.4);
 color:#3A2304;font:900 17px/48px ${FONT};padding:0;touch-action:manipulation}
.rg-pause:active{transform:scale(.92)}
.rg-pad{position:absolute;bottom:12px;width:64px;height:64px;border-radius:18px;border:0;z-index:3;padding:0;cursor:pointer;touch-action:none;
 background:linear-gradient(rgba(255,248,230,.9),rgba(226,200,150,.9));box-shadow:0 4px 0 rgba(110,70,20,.85),0 6px 12px rgba(0,0,0,.35);color:#4A2A08;font:900 28px/64px ${FONT};display:none}
.rg-pad.on{display:block}.rg-pad:active,.rg-pad.dn{transform:translateY(3px);box-shadow:0 1px 0 rgba(110,70,20,.85)}
.rg-ov{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(20,12,4,.6);z-index:5}
.rg-ov.on{display:flex}
.rg-card{min-width:260px;max-width:min(440px,88vw);max-height:94%;overflow:auto;padding:14px 22px 16px;border-radius:22px;text-align:center;color:#4A2A08;
 background:linear-gradient(#FFF8E6,#F3DDAE);box-shadow:0 0 0 3px #E2B860,0 0 0 6px rgba(255,255,255,.35),0 14px 40px rgba(0,0,0,.5);animation:rg-in .26s cubic-bezier(.3,1.5,.5,1)}
@keyframes rg-in{from{transform:scale(.7);opacity:0}to{transform:none;opacity:1}}
.rg-card h2{margin:0 0 2px;font:900 24px/1.2 ${SERIF}}
.rg-card p{margin:0 0 8px;font:600 15px/1.45 ${FONT};color:#6A4818}
.rg-card .rg-new{display:inline-block;margin-bottom:4px;padding:2px 12px;border-radius:999px;background:linear-gradient(#FFE27A,#F0A81C);color:#3A2200;font:900 13px/1.5 ${FONT};box-shadow:0 2px 0 #A8640A}
.rg-card canvas{display:block;margin:2px auto 4px}
.rg-btn{display:block;width:100%;min-height:48px;margin-top:8px;border:0;border-radius:16px;cursor:pointer;font:900 18px ${FONT};touch-action:manipulation}
.rg-btn:active{transform:scale(.95)}
.rg-btn.go{background:linear-gradient(#FFF3A0,#FFD43A 45%,#F2A81D);color:#3A2200;box-shadow:0 4px 0 #A8640A,inset 0 2px 0 rgba(255,255,255,.7)}
.rg-btn.mid{background:linear-gradient(#9AD7FF,#3D8AD6 55%,#1F5DA6);color:#fff;box-shadow:0 4px 0 #123A6A;text-shadow:0 1px 2px rgba(0,0,0,.4)}
.rg-btn.out{background:linear-gradient(#F3E9DA,#D8C6AA);color:#5A3A12;box-shadow:0 4px 0 #9C8462}
.rg-again{display:flex;flex-direction:column;align-items:center;gap:10px}
.rg-again h2{margin:0;font:900 30px/1.1 ${SERIF};color:#FFF1D0;text-shadow:0 2px 0 #3A1E04,0 0 12px rgba(0,0,0,.6)}
.rg-again p{margin:0;font:800 15px ${FONT};color:#FFF6E0;text-shadow:0 1px 3px #000}
.rg-big{width:88px;height:88px;border-radius:50%;border:0;cursor:pointer;font:900 26px ${SERIF};color:#3A2200;touch-action:manipulation;
 background:radial-gradient(circle at 35% 30%,#FFF6B0,#FFD43A 55%,#E08A10);box-shadow:0 5px 0 #8A5208,0 10px 24px rgba(0,0,0,.5);animation:rg-beat 1.2s ease-in-out infinite}
@keyframes rg-beat{50%{transform:scale(1.07)}}
.rg-small{min-width:120px;min-height:44px;border-radius:14px;border:0;cursor:pointer;font:800 16px ${FONT};background:linear-gradient(#F3E9DA,#D8C6AA);color:#5A3A12;box-shadow:0 3px 0 #9C8462}
@media (max-height:400px){.rg-card{padding:10px 18px 12px}.rg-card h2{font-size:21px}.rg-btn{min-height:44px;margin-top:6px;font-size:16px}}
@media (prefers-reduced-motion:reduce){.rg-card,.rg-big{animation:none}}
`;

export function playRegel({ root, def, title = '', sfx = () => {}, haptic = () => {}, seen = [], prefs = {}, target = 0 }) {
  return new Promise((resolve) => {
    const endless = !!def.endless;
    // ── the DOM
    const wrap = document.createElement('div'); wrap.className = 'rg-wrap'; wrap.setAttribute('role', 'application'); wrap.setAttribute('aria-label', 'עולה הרגל: החליקו כדי לרוץ');
    const style = document.createElement('style'); style.textContent = CSS; wrap.appendChild(style);
    const cv = document.createElement('canvas'); cv.className = 'rg-cv'; wrap.appendChild(cv);
    const pauseBtn = document.createElement('button'); pauseBtn.type = 'button'; pauseBtn.className = 'rg-pause'; pauseBtn.textContent = '❚❚'; pauseBtn.setAttribute('aria-label', 'השהיה'); wrap.appendChild(pauseBtn);
    const pads = {};
    for (const [a, txt, lab] of [['L', '◀', 'שמאלה'], ['R', '▶', 'ימינה'], ['U', '▲', 'קפיצה'], ['D', '▼', 'גלגול']]) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'rg-pad'; b.textContent = txt; b.setAttribute('aria-label', lab); b.dataset.a = a; wrap.appendChild(b); pads[a] = b;
    }
    const ov = document.createElement('div'); ov.className = 'rg-ov'; wrap.appendChild(ov);
    root.appendChild(wrap);
    const g = cv.getContext('2d');

    // ── the state
    let R = M.makeRun(def), Xc = 0, tries = 1, buttons = !!prefs.regelButtons, prefsOut = null;
    let state = 'cards', paused = false, alive = true, raf = 0, acc = 0, last = now(), vt = 0;   // vt: the view's own clock (stops when paused)
    let Wd = 0, Hd = 0, U = 1, dpr = 1, f = 300, yh = 100, bg = null, board = null, strip = null;
    let finale = null, crashAt = 0, shake = { t: -1e9, a: 0 }, boardBump = -1e9, stumbleT = -1e9, pressHint = 0, multT = -1e9, edgeT = -1e9;
    const P = [], flyers = [], floaters = [], banners = [], shown = [];
    const swipe = M.swipeTracker(), ignore = new Set();

    function layout() {
      const r = root.getBoundingClientRect();
      Wd = Math.max(320, r.width || innerWidth); Hd = Math.max(200, r.height || innerHeight);
      dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      cv.width = Math.round(Wd * dpr); cv.height = Math.round(Hd * dpr); cv.style.width = Wd + 'px'; cv.style.height = Hd + 'px';
      f = 0.495 * Wd; yh = 0.30 * Hd;
      U = Math.max(1, Math.min(1.6, Math.min(Wd / 844, Hd / 390)));
      pauseBtn.style.cssText = `left:${8 * U}px;top:${8 * U}px;width:${48 * U}px;height:${48 * U}px;font-size:${17 * U}px;line-height:${48 * U}px`;
      const ps = 64 * U, gap = 8 * U, m = 12 * U;
      pads.L.style.cssText = `left:${m}px;bottom:${m}px;width:${ps}px;height:${ps}px;line-height:${ps}px`;
      pads.R.style.cssText = `left:${m + ps + gap}px;bottom:${m}px;width:${ps}px;height:${ps}px;line-height:${ps}px`;
      pads.U.style.cssText = `right:${m + ps + gap}px;bottom:${m}px;width:${ps}px;height:${ps}px;line-height:${ps}px`;
      pads.D.style.cssText = `right:${m}px;bottom:${m}px;width:${ps}px;height:${ps}px;line-height:${ps}px`;
      for (const b of Object.values(pads)) b.classList.toggle('on', buttons);
      const VW = Wd / U;
      const bw = Math.min(300, VW - 2 * 172), bx = (VW - bw) / 2;
      board = { x: bx, y: 6, w: bw, h: 52 };
      strip = { x: bx + bw + 8, y: 6, w: Math.min(230, VW - (bx + bw + 8) - 8), h: 52 };
      bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
      const q = bg.getContext('2d'); q.scale(dpr, dpr); paintSky(q, Wd, Hd, yh);
    }
    // ── the projection (§3.4)
    const zCam = () => R.d + extraZ() - M.CAM_BACK;
    function proj(X, Y, z) {
      const dz = z - zCam(); if (dz < 0.5) return null;
      return { x: Wd / 2 + (f * (X - Xc)) / dz, y: yh + (f * (M.CAM_Y - Y)) / dz, s: f / dz, dz };
    }
    const fadeOf = (dz) => (dz > M.FADE ? Math.max(0, (M.VIEW - dz) / (M.VIEW - M.FADE)) : 1);
    function extraZ() { if (!finale || finale.kind !== 'win') return 0; return 4 * ease((vt - finale.t0) / 1100); }

    // ── particles and floating words (CSS px, the view clock)
    function puff(x, y, n, col, o = {}) {
      for (let k = 0; k < (REDUCED ? Math.min(4, n) : n); k++) {
        const a = o.dir != null ? o.dir + (hash(k, n + (vt | 0)) - 0.5) * (o.spread || 1.2) : hash(k, vt | 0) * TAU, v = (o.v || 1.5) * (0.4 + hash(k + 9, vt | 0));
        P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0.6), g: o.g != null ? o.g : 0.08, t0: vt, life: (o.life || 700) * (0.6 + 0.6 * hash(k, 3)), col: Array.isArray(col) ? col[k % col.length] : col, size: (o.size || 4) * (0.6 + 0.8 * hash(k, 5)), kind: o.kind || 'dust', fruit: o.fruit });
      }
    }
    function floater(text, x, y, o = {}) { floaters.push({ text, x, y, t0: vt + (o.delay || 0), dur: o.dur || 900, size: o.size || 16, col: o.col || '#FFF3C0' }); }
    function banner(text, o = {}) { banners.push({ text, t0: vt + (o.delay || 0), dur: o.dur || 1300, size: o.size || 34, y: o.y != null ? o.y : Hd * 0.36, sub: o.sub }); }
    const runnerScreen = () => proj(R.X, R.Y + 0.8, R.d + extraZ()) || { x: Wd / 2, y: Hd * 0.6, s: f / 4.5 };
    const boardFruitAt = () => ({ x: (board.x + board.w - 34) * U, y: (board.y + 18) * U });

    // ── the events of a step → sounds, haptics, effects
    function onEvent(ev) {
      const k = ev.k;
      if (k === 'lane') { sfx('whoosh'); haptic(5); }
      else if (k === 'edge') { haptic(12); shake = { t: vt, a: 3 }; }
      else if (k === 'jump') { sfx(ev.shoes ? 'swoosh' : 'whoosh', { up: true }); haptic(8); if (ev.shoes) { const p = runnerScreen(); puff(p.x, p.y + p.s * 0.8, 10, ['#FFFFFF', '#FFE27A'], { kind: 'spark', v: 2, size: 3, g: 0.05, life: 500 }); } }
      else if (k === 'land') { if (ev.roof) { sfx('wood'); haptic(10); } const p = runnerScreen(); puff(p.x, p.y + p.s * 0.8, 6, 'rgba(230,210,170,0.7)', { v: 1.2, size: 5, life: 450, g: -0.01 }); }
      else if (k === 'roll' || k === 'dive') { sfx('swoosh'); haptic(6); }
      else if (k === 'fruit') {
        const fr = R.course.fruits[ev.id], p = proj(fr.X, fr.Y, fr.z) || runnerScreen(), to = boardFruitAt();
        flyers.push({ x0: p.x, y0: p.y, x1: to.x, y1: to.y, t0: vt, dur: 120, kind: fruitKind(ev.id), last: ev.last, r: Math.max(6, (p.s || 20) * 0.35) });
        sfx('coin', { semi: Math.min(12, ev.n - 1), rate: Math.pow(2, Math.min(12, ev.n - 1) / 12) }); haptic(4);
        if (ev.jar) { sfx('find'); haptic(25); floater('+כד!', p.x, p.y - 20, { size: 24, col: '#FFE27A', dur: 1100 }); puff(p.x, p.y, 18, ['#FFE27A', '#FFF6C8', '#E8A317'], { kind: 'spark', v: 2.8, size: 3, g: 0.02, life: 800 }); }
        if (ev.last) puff(p.x, p.y, 10, ['#FFE27A', '#FFF6C8', '#FFFFFF'], { kind: 'spark', v: 2.2, size: 2.6, g: 0.02, life: 600 });
      } else if (k === 'row') { sfx('chime'); haptic(20); const p = runnerScreen(); floater('+שורה!', p.x, p.y - p.s * 1.3, { size: 22, col: '#FFE27A', dur: 1000 }); }
      else if (k === 'combo') { sfx('combo', { semi: 9 }); haptic(25); const p = runnerScreen(); banner('צירוף!', { size: 30, dur: 900, y: Hd * 0.32 }); puff(p.x, p.y - p.s, 14, ['#FFE27A', '#FFFFFF', '#8FD0FF'], { kind: 'spark', v: 2.4, size: 3, g: 0.02, life: 650 }); }
      else if (k === 'mult') {
        // §3.14 3: the row streak's multiplier (the inner score only): a rising sound; ×3 flashes the screen's edge in gold
        multT = vt;
        if (ev.m > 1) { sfx('combo', { semi: ev.m === 3 ? 7 : 4, rate: ev.m === 3 ? 1.5 : 1.26 }); haptic(ev.m === 3 ? 35 : 20); if (ev.m === 3) edgeT = vt; }
      }
      else if (k === 'item') { sfx('chime', { item: ev.kind }); haptic(30); banner(ITEM_HE[ev.kind], { size: 30, dur: 1100, y: Hd * 0.3 }); const p = runnerScreen(); puff(p.x, p.y, 16, ['#FFFFFF', '#FFE27A', '#8FD0FF'], { kind: 'spark', v: 2.6, size: 3, g: 0.01, life: 700 }); }
      else if (k === 'stumble') {
        sfx('thud', { mass: 2 }); haptic(50); stumbleT = vt; shake = { t: vt, a: 6 };
        const p = runnerScreen();
        for (let i = 0; i < ev.lose; i++) puff(p.x, p.y - p.s * 0.3, 1, '#fff', { kind: 'fruit', fruit: SPECIES[i % 7], v: 3.2, up: 2.5, g: 0.16, size: Math.max(7, p.s * 0.3), life: 1100, dir: -Math.PI / 2 + (i - 2) * 0.45, spread: 0.2 });
        floater(ev.lose ? `−${ev.lose}` : 'אוי!', p.x, p.y - p.s * 1.2, { size: 20, col: '#FFB4A0', dur: 1000 });
      } else if (k === 'shield') {
        sfx('chime', { shield: true }); haptic(40); const p = runnerScreen();
        puff(p.x, p.y, 20, ['rgba(240,225,190,0.8)', '#FFE27A'], { v: 2.6, size: 7, life: 800, g: -0.01 }); floater('המגן ספג!', p.x, p.y - p.s * 1.2, { size: 20, col: '#FFE27A' });
      } else if (k === 'crash') {
        sfx('fail'); haptic(90); crashAt = vt; shake = { t: vt, a: 12 };
        const p = runnerScreen(); puff(p.x, p.y + p.s * 0.6, 26, 'rgba(226,206,160,0.8)', { v: 2.6, size: 10, life: 1100, g: -0.006 });
        if (endless) startFinale('end'); else setTimeout(() => { if (alive && state === 'crashed') showAgain(); }, REDUCED ? 200 : 700);
        state = 'crashed';
      } else if (k === 'sheepGo') sfx('bleat');
      else if (k === 'win') startFinale('win');
    }

    // ── the end
    function startFinale(kind) {
      state = 'finale';
      const grade = endless ? M.gradeOf(R, target) : M.gradeOf(R);
      finale = { kind, t0: vt, grade, end: kind === 'win' ? (grade === 'perfect' ? 3600 : 3000) : 2400 };
      if (kind === 'win') {
        setTimeoutV(() => { sfx('fanfare'); haptic(60); }, 500);
        if (grade === 'perfect') setTimeoutV(() => { finale.flash = vt; sfx('perfect'); haptic(90); }, 1300);
        else setTimeoutV(() => sfx('win3'), 1300);
      } else setTimeoutV(() => sfx(grade === 'fail' ? 'stuck' : 'win3'), 600);
    }
    const timers = [];
    function setTimeoutV(fn, ms) { timers.push({ at: vt + ms, fn }); }
    function finish(outcome) {
      if (!alive) return;
      cleanup(); resolve({ outcome, R, shown, prefs: prefsOut, tries });
    }
    function cleanup() {
      alive = false; cancelAnimationFrame(raf);
      removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis); removeEventListener('keydown', onKey);
      try { root.removeChild(wrap); } catch (e) { /* gone */ }
      if (root.__regel) delete root.__regel;
    }
    function restart(again) {
      R = M.makeRun(def); Xc = 0; finale = null; P.length = 0; flyers.length = 0; floaters.length = 0; banners.length = 0; timers.length = 0;
      acc = 0; swipe.clear(); ignore.clear(); if (again) tries++;
      state = again ? 'run' : 'ready'; last = now();
    }
    function showAgain() {
      const front = R.failKind === 'front';
      ov.innerHTML = `<div class="rg-again"><h2>${front ? 'התנגשות!' : 'מעידה שנייה!'}</h2><p>${front ? 'פגעתם במכשול מלפנים' : 'מעדתם שוב לפני הקו ״יציב שוב״'} · נסו שוב: זה בחינם</p><button type="button" class="rg-big" data-a="again" aria-label="שוב">שוב</button><button type="button" class="rg-small" data-a="out">יציאה</button></div>`;
      ov.classList.add('on');
    }

    // ── input: swipes (every finger), the buttons, the keys
    function doAct(a) {
      if (state === 'ready') return;
      if (state !== 'run' || paused) return;
      const ev = M.act(R, a);
      for (const e of ev) onEvent(e);
      pressHint = vt;
    }
    function wake() { if (state === 'ready' && !paused) { M.resume(R); state = 'run'; last = now(); sfx('ui'); haptic(8); return true; } return false; }
    function onDown(e) {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      e.preventDefault();
      if (paused) return;
      if (state === 'finale') { if (vt - finale.t0 > 900) finale.end = Math.min(finale.end, vt - finale.t0 + 1); return; }
      if (wake()) { ignore.add(e.pointerId); return; }   // the first touch only wakes the run (§3.6)
      try { cv.setPointerCapture(e.pointerId); } catch (er) { /* synthetic */ }
      swipe.down(e.pointerId, e.clientX, e.clientY);
    }
    function onMove(e) { if (ignore.has(e.pointerId)) return; const acts = swipe.move(e.pointerId, e.clientX, e.clientY); for (const a of acts) doAct(a); if (acts.length) e.preventDefault(); }
    function onUp(e) { ignore.delete(e.pointerId); swipe.up(e.pointerId); }
    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerup', onUp);
    wrap.addEventListener('pointercancel', onUp);
    for (const [a, b] of Object.entries(pads)) {
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); b.classList.add('dn'); if (wake()) return; doAct(a); });
      const upB = () => b.classList.remove('dn'); b.addEventListener('pointerup', upB); b.addEventListener('pointerleave', upB); b.addEventListener('pointercancel', upB);
    }
    const KEYS = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', a: 'L', d: 'R', w: 'U', s: 'D', ' ': 'U' };
    function onKey(e) { const a = KEYS[e.key]; if (!a || e.repeat) return; e.preventDefault(); if (wake()) return; doAct(a); }
    addEventListener('keydown', onKey);
    function pause() {
      if (paused || !alive || state === 'cards' || state === 'finale') return;
      paused = true; swipe.clear();
      ov.innerHTML = `<div class="rg-card"><h2>הפסקה</h2><p>${esc(title)}</p><button type="button" class="rg-btn go" data-a="go">המשך</button><button type="button" class="rg-btn mid" data-a="restart">התחל מחדש</button><button type="button" class="rg-btn out" data-a="buttons">כפתורים על המסך: ${buttons ? 'פועל' : 'כבוי'}</button><button type="button" class="rg-btn out" data-a="quit">יציאה</button></div>`;
      ov.classList.add('on'); sfx('ui');
    }
    pauseBtn.addEventListener('click', pause);
    ov.addEventListener('click', (e) => {
      const t = e.target && e.target.closest && e.target.closest('[data-a]'); const a = t && t.getAttribute('data-a'); if (!a) return;
      if (a === 'go') { paused = false; ov.classList.remove('on'); if (state === 'run') state = 'ready'; last = now(); sfx('ui'); }
      else if (a === 'restart') { paused = false; ov.classList.remove('on'); sfx('ui'); restart(false); }
      else if (a === 'buttons') { buttons = !buttons; prefsOut = { regelButtons: buttons }; t.textContent = `כפתורים על המסך: ${buttons ? 'פועל' : 'כבוי'}`; for (const b of Object.values(pads)) b.classList.toggle('on', buttons); sfx('ui'); }
      else if (a === 'quit') finish(state === 'crashed' ? 'fail' : 'quit');
      else if (a === 'again') { ov.classList.remove('on'); sfx('ui'); restart(true); }
      else if (a === 'out') finish('fail');
    });
    const onVis = () => { if (document.hidden && state === 'run') pause(); };
    document.addEventListener('visibilitychange', onVis);
    const onResize = () => { if (alive) layout(); };
    addEventListener('resize', onResize);

    // ── the "חדש" cards (§3.2), before the level
    function showCards(keys, done) {
      if (!keys.length) { done(); return; }
      const k = keys[0], C = CARDS[k]; shown.push('regel:' + k);
      ov.innerHTML = `<div class="rg-card"><span class="rg-new">חדש!</span><canvas width="${Math.round(150 * dpr)}" height="${Math.round(84 * dpr)}" style="width:150px;height:84px"></canvas><h2>${esc(C.name)}</h2><p>${esc(C.line)}</p><button type="button" class="rg-btn go" data-c="ok">הבנתי!</button></div>`;
      const q = ov.querySelector('canvas').getContext('2d'); q.scale(dpr, dpr); cardArt(q, k, 150, 84);
      ov.classList.add('on'); sfx('card');
      ov.querySelector('[data-c]').addEventListener('click', (e) => { e.stopPropagation(); ov.classList.remove('on'); ov.innerHTML = ''; sfx('ui'); showCards(keys.slice(1), done); }, { once: true });
    }

    // ── drawing the world
    function quad(pts, fill) { if (pts.some((p) => !p)) return; g.fillStyle = fill; g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y); g.closePath(); g.fill(); }
    function drawRoad() {
      const zc = zCam(), zn = zc + 0.6, zf = zc + M.VIEW;
      // the ground below the horizon
      g.fillStyle = lin(g, 0, yh, 0, Hd, [[0, '#B9B07A'], [0.25, '#9EA25E'], [1, '#7E8A44']]); g.fillRect(0, yh, Wd, Hd - yh);
      // the strips of 2 m, far to near (the speed is felt in them, §3.4)
      for (let z = Math.floor(zf / 2) * 2; z + 2 > zn; z -= 2) {
        const a = Math.max(z, zn), b = Math.min(z + 2, zf), alt = Math.floor(z / 2) % 2 === 0;
        if (b <= a) continue;
        quad([proj(-4.4, 0, a), proj(4.4, 0, a), proj(4.4, 0, b), proj(-4.4, 0, b)], alt ? '#A89A6A' : '#9C8E60');   // the shoulders
        quad([proj(-3.1, 0, a), proj(3.1, 0, a), proj(3.1, 0, b), proj(-3.1, 0, b)], alt ? '#E2CB96' : '#D6BC84');   // the road
        if (alt) for (const x of [-1, 1]) quad([proj(x - 0.05, 0, a), proj(x + 0.05, 0, a), proj(x + 0.05, 0, b), proj(x - 0.05, 0, b)], 'rgba(150,120,70,0.45)');
        // the edge stones
        for (const x of [-3.25, 3.25]) { const p = proj(x, 0.12, a + 1); if (p) { g.fillStyle = alt ? '#CFC3A2' : '#BCAE8A'; g.beginPath(); g.ellipse(p.x, p.y, 0.22 * p.s, 0.14 * p.s, 0, 0, TAU); g.fill(); } }
      }
      // the gold strips of PS (always, §3.12 יב)
      for (const m of R.course.marks) {
        if (m.t !== 'gold' || m.z1 < zn || m.z0 > zf) continue;
        const a = Math.max(m.z0, zn), b = Math.min(m.z1, zf), sh = 0.55 + 0.25 * Math.sin(vt / 160);
        for (const l of m.lanes) { const x = laneX(l); quad([proj(x - 0.8, 0.01, a), proj(x + 0.8, 0.01, a), proj(x + 0.8, 0.01, b), proj(x - 0.8, 0.01, b)], `rgba(255,205,60,${sh})`); }
      }
      // the "steady again" line (§3.4): where the stumble's danger ends
      if (R.d < R.stumbleUntil && !finale) {
        const p0 = proj(-3.1, 0.02, R.stumbleUntil), p1 = proj(3.1, 0.02, R.stumbleUntil);
        if (p0 && p1 && p0.dz < M.VIEW) {
          g.save(); g.strokeStyle = '#FF8A1E'; g.lineWidth = Math.max(2, p0.s * 0.12); g.setLineDash([p0.s * 0.4, p0.s * 0.25]); g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke(); g.restore();
          const fs = Math.max(11, Math.min(18, p0.s * 0.5)); text('יציב שוב', p1.x + 6, p1.y - fs * 0.6, fs, '#FFE2C0', 900, 'left', FONT, 'rtl', 3);
        }
      }
    }
    function boxFaces(x0, x1, y0, y1, z0, z1, cols) {
      const zn = zCam() + 0.7; if (z1 <= zn) return; const front = z0 >= zn; z0 = Math.max(z0, zn);
      if (Xc < x0) quad([proj(x0, y0, z0), proj(x0, y1, z0), proj(x0, y1, z1), proj(x0, y0, z1)], cols.side);
      if (Xc > x1) quad([proj(x1, y0, z0), proj(x1, y1, z0), proj(x1, y1, z1), proj(x1, y0, z1)], cols.side);
      if (y1 < M.CAM_Y) quad([proj(x0, y1, z0), proj(x1, y1, z0), proj(x1, y1, z1), proj(x0, y1, z1)], cols.top);
      if (front) quad([proj(x0, y0, z0), proj(x1, y0, z0), proj(x1, y1, z0), proj(x0, y1, z0)], cols.front);
      return front ? { a: proj(x0, y1, z0), b: proj(x1, y0, z0) } : null;
    }
    function shadowAt(x, z, w, ySurf = 0) { const p = proj(x, ySurf + 0.01, z); if (!p) return; g.fillStyle = 'rgba(40,28,10,0.28)'; g.beginPath(); g.ellipse(p.x, p.y, w * p.s, w * p.s * 0.28, 0, 0, TAU); g.fill(); }
    function drawObstacle(o) {
      const ex = M.drawNow(R, o), x = ex.x, used = R.fl[o.id] & 4, dz = ex.z0 - zCam();
      const fade = fadeOf(dz); if (fade <= 0) return;
      g.save(); g.globalAlpha = fade * (used ? 0.45 : 1);
      const w = 0.9;
      if (o.t === 'cart' || o.t === 'mover') {
        shadowAt(x, Math.max(ex.z0, zCam() + 1), 1.0);
        const fr = boxFaces(x - w, x + w, 0.25, 2.0, ex.z0, ex.z1, { side: '#8A5A2E', top: '#C49A5E', front: '#A0703C' });
        // the wheels, the planks, the load
        const pw = proj(x - w - 0.02, 0.35, Math.max(ex.z0 + 1.5, zCam() + 1)), pw2 = proj(x + w + 0.02, 0.35, Math.max(ex.z0 + 1.5, zCam() + 1));
        for (const p of [pw, pw2]) if (p) { g.fillStyle = '#4A2E18'; g.beginPath(); g.ellipse(p.x, p.y, 0.12 * p.s, 0.35 * p.s, 0, 0, TAU); g.fill(); }
        if (fr && fr.a && fr.b) {
          g.strokeStyle = 'rgba(70,40,15,0.55)'; g.lineWidth = Math.max(0.6, fr.a.s * 0.04);
          for (let i = 1; i < 4; i++) { const yy = fr.a.y + ((fr.b.y - fr.a.y) * i) / 4; g.beginPath(); g.moveTo(fr.a.x, yy); g.lineTo(fr.b.x, yy); g.stroke(); }
          if (o.t === 'mover') {   // the lamp that blinks, always (§3.2)
            const on = Math.sin(vt / 110) > 0, lp = proj(x, 1.6, ex.z0 - 0.02);
            if (lp) { g.fillStyle = rad(g, lp.x, lp.y, 0, lp.s * (on ? 1.1 : 0.6), [[0, on ? 'rgba(255,250,200,1)' : 'rgba(255,200,120,0.8)'], [0.3, on ? 'rgba(255,170,40,0.85)' : 'rgba(200,110,30,0.6)'], [1, 'rgba(255,120,20,0)']]); g.beginPath(); g.arc(lp.x, lp.y, lp.s * (on ? 1.1 : 0.6), 0, TAU); g.fill(); }
          }
        }
        for (let k = 0; k < 3; k++) { const zz = ex.z0 + 1.6 + k * ((ex.z1 - ex.z0 - 3.2) / 2); const p = proj(x + (k - 1) * 0.35, 2.25, zz); if (p && zz > zCam() + 0.8) { g.fillStyle = k % 2 ? '#E8DAB4' : '#D8C49A'; g.beginPath(); g.ellipse(p.x, p.y, 0.42 * p.s, 0.3 * p.s, 0, 0, TAU); g.fill(); } }
        if (o.t === 'mover' && R.tt[o.id] >= 0 && !REDUCED) {   // the dust behind it
          for (let k = 0; k < 4; k++) { const p = proj(x + (hash(k, o.id) - 0.5) * 1.6, 0.3 + k * 0.15, ex.z1 + 0.5 + k * 0.6); if (p) { g.fillStyle = `rgba(230,210,170,${0.35 - k * 0.07})`; g.beginPath(); g.arc(p.x, p.y, p.s * (0.5 + k * 0.2), 0, TAU); g.fill(); } }
        }
      } else if (o.t === 'ramp') {
        const zn = zCam() + 0.7; if (ex.z1 > zn) {
          const a = Math.max(ex.z0, zn), ya = 2.0 * Math.max(0, (a - ex.z0) / (ex.z1 - ex.z0));
          if (Xc < x - w) quad([proj(x - w, 0, a), proj(x - w, ya, a), proj(x - w, 2, ex.z1), proj(x - w, 0, ex.z1)], '#7A5028');
          if (Xc > x + w) quad([proj(x + w, 0, a), proj(x + w, ya, a), proj(x + w, 2, ex.z1), proj(x + w, 0, ex.z1)], '#7A5028');
          quad([proj(x - w, ya, a), proj(x + w, ya, a), proj(x + w, 2, ex.z1), proj(x - w, 2, ex.z1)], '#B88A52');
          g.strokeStyle = 'rgba(80,50,20,0.5)'; g.lineWidth = 1;
          for (let k = 1; k < 6; k++) { const zz = ex.z0 + k * 0.66; if (zz < a) continue; const p0 = proj(x - w, 2 * k * 0.66 / 4, zz), p1 = proj(x + w, 2 * k * 0.66 / 4, zz); if (p0 && p1) { g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke(); } }
        }
      } else if (o.t === 'low') {
        shadowAt(x, Math.max(ex.z0, zCam() + 1), 1.0);
        const trough = o.id % 2 === 1;
        const fr = boxFaces(x - w, x + w, 0, 0.9, ex.z0, ex.z1, trough ? { side: '#7A5028', top: '#5AA8E0', front: '#9A6A38' } : { side: '#A8987A', top: '#D8CCAE', front: '#C2B290' });
        if (fr && fr.a && fr.b) {
          g.strokeStyle = trough ? 'rgba(60,35,10,0.5)' : 'rgba(90,75,50,0.55)'; g.lineWidth = Math.max(0.6, fr.a.s * 0.04);
          const h = fr.b.y - fr.a.y, ww = fr.b.x - fr.a.x;
          for (let r = 1; r < 3; r++) { g.beginPath(); g.moveTo(fr.a.x, fr.a.y + (h * r) / 3); g.lineTo(fr.b.x, fr.a.y + (h * r) / 3); g.stroke(); }
          if (!trough) for (let r = 0; r < 3; r++) for (let c = 1; c < 4; c++) { const xx = fr.a.x + ww * (c / 4 + (r % 2 ? 0.12 : 0)); g.beginPath(); g.moveTo(xx, fr.a.y + (h * r) / 3); g.lineTo(xx, fr.a.y + (h * (r + 1)) / 3); g.stroke(); }
        }
      } else if (o.t === 'high') {
        const sukkah = o.id % 2 === 1;
        for (const sx of [-0.95, 0.95]) boxFaces(x + sx - 0.07, x + sx + 0.07, 0, 2.6, ex.z0 + 0.1, ex.z0 + 0.25, { side: '#6A4422', top: '#8A5A2E', front: '#7A4E26' });
        const fr = boxFaces(x - w, x + w, 1.0, 2.6, ex.z0, ex.z1, sukkah ? { side: '#B8B060', top: '#C8C070', front: '#9AA046' } : { side: '#3E6A26', top: '#5A8A34', front: '#4E7E2C' });
        if (fr && fr.a && fr.b) {
          const h = fr.b.y - fr.a.y, ww = fr.b.x - fr.a.x;
          g.fillStyle = sukkah ? 'rgba(230,220,140,0.8)' : 'rgba(120,170,70,0.85)';
          for (let i = 0; i < 9; i++) { const xx = fr.a.x + ww * (i + 0.5) / 9, yy = fr.b.y - h * 0.08; g.beginPath(); g.ellipse(xx, yy, ww * 0.05, h * (sukkah ? 0.35 : 0.22), sukkah ? 0 : (i % 2 ? 0.5 : -0.5), 0, TAU); g.fill(); }
        }
      } else if (o.t === 'sheep' && !ex.gone) {
        const p = proj(x, 0, (ex.z0 + ex.z1) / 2); if (p) { shadowAt(x, (ex.z0 + ex.z1) / 2, 0.8); drawSheep(g, p.x, p.y, p.s, R.tt[o.id] >= 0 ? o.dir : -o.dir, vt, 1); }
      }
      g.restore();
    }
    function drawSign(o) {
      // the preview (§3.2, §3.12 יב): levels 1–8 a sign over what stands in your lane within 35 m; level 9 the movers, 11 the
      // sheep (with an arrow the way it crosses), 13 a "jump" arrow over the gold strip
      // (review r1: from 45 m, at least 28 px, a white icon on a coloured disc with a dark ring, pulsing in the last 15 m)
      const n = def.n, ex = M.drawNow(R, o), dz = ex.z0 - R.d;
      if (dz < 0 || dz > SIGN_M || (R.fl[o.id] & 4)) return;
      let kind = null;
      if (typeof n === 'number' && n <= 8 && o.lane === R.lane && (o.t === 'low' || o.t === 'high' || o.t === 'cart')) kind = o.t === 'low' ? 'up' : o.t === 'high' ? 'down' : 'x';
      if (n === 9 && o.t === 'mover') kind = 'x';
      if (n === 11 && o.t === 'sheep' && !ex.gone) kind = 'sheep';
      if (!kind || (kind === 'x') !== cartPass) return;
      const top = kind === 'x' ? 0.35 : o.t === 'high' ? 2.6 : o.t === 'sheep' ? 0.9 : o.t === 'low' ? 0.9 : 2.0;
      const p = proj(ex.x, top + 0.75, Math.max(ex.z0, zCam() + 1)); if (!p) return;
      signAt(p.x, p.y, signR(p.s), kind, o.dir, dz);
    }
    /** a cart's red mark sits on the cart's own back, and is drawn with it (the runner is in front of it, never under it) */
    function drawCartSign(o) { cartPass = true; drawSign(o); cartPass = false; }
    let cartPass = false;
    /** the marker's size: its disc is ≥ 28 px across at 640×360 (r·1.1 ≥ 28), growing as the obstacle nears */
    const signR = (s) => Math.max(SIGN_MIN * U, Math.min(46 * U, s * 0.9));
    function signAt(x, y, r, kind, dir, dz = 99) {
      const near = dz < 15 && !REDUCED, pulse = near ? 1 + 0.16 * (0.5 + 0.5 * Math.sin(vt / 95)) : 1, bob = near ? 0 : Math.sin(vt / 180) * r * 0.08;
      g.save(); g.translate(x, y + bob); g.scale(pulse, pulse);
      const disc = { x: '#D2281E', up: '#1F6FD0', down: '#1E9A4A', jump: '#E08A10', sheep: '#E07A10' }[kind] || '#1F6FD0';
      if (near) { g.shadowColor = disc; g.shadowBlur = 12; }
      g.fillStyle = disc; g.strokeStyle = '#1A0E02'; g.lineWidth = Math.max(2.5, r * 0.1);
      g.beginPath(); g.arc(0, 0, r * 0.55, 0, TAU); g.fill(); g.shadowBlur = 0; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = Math.max(1.2, r * 0.04); g.beginPath(); g.arc(0, 0, r * 0.47, 0, TAU); g.stroke();
      g.strokeStyle = '#FFFFFF'; g.fillStyle = '#FFFFFF'; g.lineWidth = Math.max(2.5, r * 0.13); g.lineCap = 'round';
      const a = r * 0.28;
      if (kind === 'x') { g.beginPath(); g.moveTo(-a, -a); g.lineTo(a, a); g.moveTo(a, -a); g.lineTo(-a, a); g.stroke(); }
      else if (kind === 'up' || kind === 'down' || kind === 'jump') { const s2 = kind === 'down' ? 1 : -1; g.beginPath(); g.moveTo(0, -s2 * a); g.lineTo(0, s2 * a); g.stroke(); g.beginPath(); g.moveTo(0, s2 * a * 1.25); g.lineTo(-a * 0.7, s2 * a * 0.3); g.lineTo(a * 0.7, s2 * a * 0.3); g.closePath(); g.fill(); }
      else if (kind === 'sheep') { const d2 = (dir || 1); g.beginPath(); g.moveTo(-a * d2, 0); g.lineTo(a * d2, 0); g.stroke(); g.beginPath(); g.moveTo(a * 1.3 * d2, 0); g.lineTo(a * 0.4 * d2, -a * 0.6); g.lineTo(a * 0.4 * d2, a * 0.6); g.closePath(); g.fill(); }
      g.restore();
    }
    function drawRunnerNow() {
      const zr = R.d + extraZ(), p = proj(R.X, R.Y, zr); if (!p) return;
      const sup = M.supportAt(R, R.X, R.d, R.Y + 1e-6);
      shadowAt(R.X, zr, 0.45, Math.min(sup, R.Y));
      const crash = state === 'crashed' || (finale && finale.kind === 'end') ? Math.min(1, (vt - crashAt) / 420) : 0;
      const dizzy = R.d < R.stumbleUntil && !crash;
      const stum = Math.max(0, 1 - (vt - stumbleT) / 700);
      drawRunner(g, p.x, p.y, p.s, { phase: Math.floor(R.d / 1.1) % 2, roll: R.roll > 0 ? 1 : 0, air: R.air, stumble: stum, down: crash, glow: dizzy ? 0.55 + 0.45 * Math.sin(vt / 110) : 0 });
      if (stum > 0 || (dizzy && vt - stumbleT < 2200)) drawStars(g, p.x, p.y - p.s * (R.roll > 0 ? 0.95 : 1.75), p.s, vt);
      if (R.shield) { g.save(); g.globalAlpha = 0.35 + 0.15 * Math.sin(vt / 200); g.strokeStyle = '#FFE27A'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(p.x, p.y - p.s * 0.8, p.s * 0.6, p.s * 1.0, 0, 0, TAU); g.stroke(); g.restore(); }
    }
    function drawWorld() {
      // the sky (cached), the hills, the city that grows as the gate comes near
      g.drawImage(bg, 0, 0, Wd, Hd);
      drawHills(g, Wd, yh, R.d * 1.5 + Xc * 20);
      const near = endless ? 0.15 : Math.min(1, R.d / R.course.len);
      drawCity(g, Wd / 2 - Xc * 2, yh + 1, Wd * (0.05 + 0.2 * near * near), 0.95);
      drawRoad();
      // everything on the road, far to near (the runner among them)
      const zc = zCam(), list = [];
      M.nearObs(R, (o) => { const ex = M.drawNow(R, o); if (ex.z1 < zc + 0.6 || ex.z0 > zc + M.VIEW) return; let key = ex.z0 > R.d ? ex.z0 : ex.z1 < R.d - 0.3 ? ex.z1 : R.d + 0.01; list.push({ key, o }); });
      const C = R.course;
      for (let i = R.pf; i < C.fruits.length; i++) { const fr = C.fruits[i]; if (fr.z > zc + M.VIEW) break; if (R.got[i] || fr.z < zc + 0.8) continue; list.push({ key: fr.z, fr, i }); }
      for (let i = R.pi; i < C.items.length; i++) { const it = C.items[i]; if (it.z > zc + M.VIEW) break; if (R.igot[i] || it.z < zc + 0.8) continue; list.push({ key: it.z, it }); }
      if (!endless && C.len + GATE_AT < zc + M.VIEW) list.push({ key: C.len + GATE_AT, gate: true });
      for (const m of C.marks) if (m.t === 'fork' && m.z > zc + 1.5 && m.z < zc + M.VIEW) list.push({ key: m.z, fork: m });
      list.push({ key: R.d + extraZ(), runner: true });
      list.sort((a, b) => b.key - a.key);
      for (const e of list) {
        if (e.runner) drawRunnerNow();
        else if (e.o) { drawObstacle(e.o); if (!finale) drawCartSign(e.o); }
        else if (e.fr) {
          const p = proj(e.fr.X, e.fr.Y, e.fr.z); if (!p) continue;
          g.save(); g.globalAlpha = fadeOf(p.dz); shadowAt(e.fr.X, e.fr.z, 0.3, e.fr.Y > 2.0 ? 2.0 : 0);
          if (e.fr.jar) drawJar(g, p.x, p.y, Math.max(3, 0.55 * p.s), vt);
          else drawFruit(g, fruitKind(e.i), p.x, p.y, Math.max(1.5, 0.35 * p.s * 1.25), M.magnetOn(R) && e.fr.z - R.d < 8 ? 1 : 0);
          g.restore();
        } else if (e.fork) { drawForkSign(e.fork);
        } else if (e.it) {
          const p = proj(e.it.X, e.it.Y + 0.1 * Math.sin(vt / 200), e.it.z); if (!p) continue;
          g.save(); g.globalAlpha = fadeOf(p.dz); shadowAt(e.it.X, e.it.z, 0.4); drawItem(g, e.it.kind, p.x, p.y, Math.max(4, 0.9 * p.s), vt); g.restore();
        } else if (e.gate) {
          const p = proj(0, 0, C.len + GATE_AT); if (!p) continue;
          g.save(); g.globalAlpha = fadeOf(p.dz); drawGate(g, p.x, p.y, p.s, finale && finale.kind === 'win' ? ease((vt - finale.t0 - 200) / 700) : 0); g.restore();
          if (finale && finale.kind === 'win') drawProcession(p);
        }
      }
      // the signs over the obstacles (after them, so never hidden)
      if (!finale) {
        M.nearObs(R, (o) => drawSign(o));
        if (def.n === 13) for (const m of C.marks) { if (m.t !== 'gold') continue; const dz = m.z0 - R.d; if (dz > 0 && dz < SIGN_M) { const p = proj(laneX(m.lanes[0]), 1.2, (m.z0 + m.z1) / 2); if (p) signAt(p.x, p.y, signR(p.s), 'jump', 1, dz); } }
      }
    }
    /** the fork's sign (§3.14 1): two boards on a beam over the road at the fork's start, read from 40 m and more —
     *  over the safe lane a shield and "3", over the challenging one a grape, "10 + כד" and the jar; arrows down to the lanes */
    function drawForkSign(m) {
      const z = m.z, fade = fadeOf(z - zCam()); if (fade <= 0) return;
      const pL = proj(-3.3, 0, z), pR = proj(3.3, 0, z), top = proj(0, 3.75, z); if (!pL || !pR || !top) return;
      g.save(); g.globalAlpha = fade;
      const s = pL.s;
      g.fillStyle = '#6A4422';
      g.fillRect(pL.x - 0.09 * s, top.y, 0.18 * s, pL.y - top.y); g.fillRect(pR.x - 0.09 * s, top.y, 0.18 * s, pR.y - top.y);
      g.fillRect(pL.x, top.y - 0.08 * s, pR.x - pL.x, 0.16 * s);
      for (const [lane, safe] of [[m.safe, true], [m.hard, false]]) {
        const c = proj(laneX(lane), 3.1, z); if (!c) continue;
        const bw = 2.1 * s, bh = 0.9 * s;
        g.fillStyle = safe ? '#F2E6C8' : lin(g, 0, c.y - bh / 2, 0, c.y + bh / 2, GOLD);
        g.strokeStyle = '#4A2A08'; g.lineWidth = Math.max(1, 0.06 * s);
        g.beginPath(); g.roundRect(c.x - bw / 2, c.y - bh / 2, bw, bh, 0.15 * s); g.fill(); g.stroke();
        forkLabel(c.x, c.y, s, safe);
        const a = proj(laneX(lane), 2.5, z); if (a) { g.fillStyle = safe ? '#F2E6C8' : '#FFD45A'; g.beginPath(); g.moveTo(a.x, a.y + 0.3 * s); g.lineTo(a.x - 0.3 * s, a.y - 0.05 * s); g.lineTo(a.x + 0.3 * s, a.y - 0.05 * s); g.closePath(); g.fill(); g.stroke(); }
      }
      g.restore();
    }
    /** the content of a fork board, centred at (x, y), s px a metre: a shield and "3", or a grape, "10 +" and the jar */
    function forkLabel(x, y, s, safe) {
      const fs = Math.max(5, 0.5 * s);
      if (safe) { drawItem(g, 'shield', x + 0.4 * s, y, 0.6 * s, vt); text('3', x - 0.35 * s, y + 0.03 * s, fs * 1.25, '#3A2200', 900, 'center', SERIF, 'ltr'); }
      else { drawFruit(g, 'grape', x + 0.74 * s, y, 0.2 * s); text('10 +', x - 0.02 * s, y + 0.03 * s, fs, '#3A2200', 900, 'center', SERIF, 'ltr'); drawJar(g, x - 0.8 * s, y, 0.55 * s, vt); }
    }
    /** the fork ahead, on the HUD too (§3.14 1, "the choice is visible in advance"): from 50 m before it, under the board,
     *  a board for each side: the safe one on the safe lane's side of the screen */
    function drawForkHint(VW, B) {
      const C = R.course; let m = null;
      for (const x of C.marks) if (x.t === 'fork' && x.at + 4 - R.d > 0 && x.at - R.d <= 50) { m = x; break; }
      if (!m || finale) return;
      const y = B.y + B.h + 6 + (R.d < R.stumbleUntil ? 28 : 0), w = 104, h = 34, gap = 8, cx = B.x + B.w / 2;
      const safeLeft = m.safe === 0;
      for (const safe of [true, false]) {
        const left = safe === safeLeft, x = left ? cx - gap / 2 - w : cx + gap / 2;
        g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 6;
        chip(x, y, w, h, safe ? 'rgba(242,230,200,0.96)' : lin(g, 0, y, 0, y + h, GOLD), 10); g.restore();
        g.save(); forkLabel(x + w / 2 + (left ? 6 : -6), y + h / 2, 36, safe); g.restore();
        text(left ? '◀' : '▶', left ? x + 9 : x + w - 9, y + h / 2, 12, '#4A2A08', 900, 'center', FONT, 'ltr');
      }
    }
    function drawProcession(p) {
      const q = ease((vt - finale.t0 - 500) / 1600), y = p.y, x0 = p.x - p.s * 7, x1 = p.x + p.s * 3;
      if (q <= 0) return;
      const x = x0 + (x1 - x0) * q;
      drawOx(g, x, y, p.s * 1.5, vt); drawFlute(g, x - p.s * 3.2, y, p.s * 1.7, vt);
    }

    // ── the HUD
    function chip(x, y, w, h, fill, r = 12) { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, h / 2)); g.fill(); }
    function text(t, x, y, size, col = '#FFF6E0', weight = 800, align = 'right', font = FONT, dir = 'rtl', stroke = 0) {
      g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.direction = dir;
      if (stroke) { g.lineWidth = stroke; g.strokeStyle = 'rgba(40,20,4,0.85)'; g.lineJoin = 'round'; g.strokeText(t, x, y); }
      else { g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillText(t, x, y + 1.3); }
      g.fillStyle = col; g.fillText(t, x, y);
    }
    function drawHud() { g.save(); g.scale(U, U); drawHudU(Wd / U, Hd / U); g.restore(); }
    function drawHudU(VW, VH) {
      const B = board, pop = 1 + 0.14 * Math.max(0, 1 - (vt - boardBump) / 200);
      g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
      chip(B.x, B.y, B.w, B.h, lin(g, 0, B.y, 0, B.y + B.h, [[0, 'rgba(58,40,24,0.92)'], [1, 'rgba(28,18,10,0.92)']]), 14); g.restore();
      g.save(); g.strokeStyle = 'rgba(255,214,120,0.45)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(B.x + 0.75, B.y + 0.75, B.w - 1.5, B.h - 1.5, 13); g.stroke(); g.restore();
      // the top row: the fruits (or the metres)
      if (endless) {
        const m = Math.floor(R.d);
        g.save(); g.translate(B.x + B.w / 2, B.y + 18); g.scale(pop, pop); text(`${fmtN(m)} מ'`, 0, 0, 22, '#FFFFFF', 900, 'center', SERIF, 'rtl', 4); g.restore();
        drawFruit(g, 'grape', B.x + 20, B.y + 18, 9); text(String(R.fruits), B.x + 34, B.y + 18, 14, '#FFF1D0', 900, 'left', FONT, 'ltr');
      } else {
        drawFruit(g, 'grape', B.x + B.w - 30, B.y + 18, 10);
        g.save(); g.translate(B.x + B.w / 2 - 14, B.y + 18); g.scale(pop, pop);
        const full = R.fruits >= R.def.P;
        g.font = `900 22px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr';
        g.lineWidth = 4; g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(`${R.fruits} / ${R.course.F_max}`, 0, 0);
        g.fillStyle = full ? lin(g, 0, -11, 0, 11, GOLD) : '#FFFFFF'; g.fillText(`${R.fruits} / ${R.course.F_max}`, 0, 0); g.restore();
      }
      drawForkHint(VW, B);
      // the row streak's multiplier (§3.14 3): a glowing tag beside the board
      if (R.mult > 1) {
        const tw = 50, th = 30, tx = B.x - tw - 8, ty = B.y + 11, pulse = 1 + 0.22 * Math.max(0, 1 - (vt - multT) / 260);
        g.save(); g.translate(tx + tw / 2, ty + th / 2); g.scale(pulse, pulse);
        g.shadowColor = R.mult === 3 ? '#FFB020' : '#FFE27A'; g.shadowBlur = 10 + 6 * Math.sin(vt / 180);
        chip(-tw / 2, -th / 2, tw, th, lin(g, 0, -th / 2, 0, th / 2, GOLD), 10); g.shadowBlur = 0;
        text('×' + R.mult, 0, 1, 20, '#3A2200', 900, 'center', SERIF, 'ltr');
        g.restore();
      }
      // the road bar: from the right (the start) to the gate on the left
      const bx = B.x + 34, bw = B.w - 120, by = B.y + 38, frac = endless ? Math.min(1, R.d / Math.max(1, target)) : Math.min(1, R.d / R.course.len);
      chip(bx, by - 4, bw, 8, 'rgba(255,255,255,0.15)', 4);
      chip(bx + bw * (1 - frac), by - 4, bw * frac, 8, lin(g, bx, 0, bx + bw, 0, [[0, '#FFE27A'], [1, '#E8A317']]), 4);
      g.save(); g.fillStyle = '#E8D6AE'; g.fillRect(bx - 12, by - 9, 4, 13); g.fillRect(bx - 4, by - 9, 4, 13); g.beginPath(); g.arc(bx - 6, by - 4, 4, Math.PI, 0); g.fillRect(bx - 12, by - 12, 12, 3); g.fill(); g.restore();
      const left = endless ? `יעד ${fmtN(target)} מ'` : `עוד ${fmtN(Math.max(0, R.course.len - R.d))} מ'`;
      text(left, B.x + B.w - 10, by, 12.5, '#F8E6C2', 800, 'right');
      // the red "stumble" bar under the board (80 m, empties by metres)
      if (R.d < R.stumbleUntil && !finale) {
        const w2 = Math.min(220, B.w - 40), x2 = B.x + (B.w - w2) / 2, y2 = B.y + B.h + 6, k = (R.stumbleUntil - R.d) / M.STUMBLE_M;
        chip(x2, y2, w2, 22, 'rgba(120,20,10,0.85)', 11);
        chip(x2 + 3 + (w2 - 6) * (1 - k), y2 + 3, (w2 - 6) * k, 16, `rgba(255,${80 + 40 * Math.sin(vt / 120)},60,0.95)`, 8);
        text(`מעידה · עוד ${Math.ceil(R.stumbleUntil - R.d)} מ'`, x2 + w2 / 2, y2 + 11, 12.5, '#FFFFFF', 900, 'center', FONT, 'rtl', 3);
      }
      // the grade strip (top right): רגיל · טוב ≥ G · מושלם ≥ P
      const S = strip;
      if (S.w >= 100) {
        chip(S.x, S.y, S.w, S.h, lin(g, 0, S.y, 0, S.y + S.h, [[0, 'rgba(58,40,24,0.88)'], [1, 'rgba(28,18,10,0.88)']]), 12);
        const won = finale && finale.kind === 'win', val = endless ? Math.floor(R.d) : R.fruits;
        const bars = endless ? M.endlessBars(target) : { ok: 0, good: R.def.G, perfect: R.def.P };
        const segs = [['רגיל', endless ? `≥ ${bars.ok}` : '', endless ? val >= bars.ok : won], ['טוב', `≥ ${bars.good}`, val >= bars.good], ['מושלם', `≥ ${bars.perfect}`, val >= bars.perfect]];
        const sw = (S.w - 12) / 3, sy = S.y + 6, sh = S.h - 12;
        segs.forEach(([lab, lim, on], k) => {
          const sx = S.x + S.w - 6 - sw * (k + 1);
          g.save(); g.beginPath(); g.roundRect(sx + 1, sy, sw - 2, sh, 7);
          if (on) { g.fillStyle = k === 0 ? lin(g, 0, sy, 0, sy + sh, [[0, '#FFFFFF'], [1, '#AEB8C6']]) : lin(g, 0, sy, 0, sy + sh, GOLD); g.shadowColor = '#FFD040'; g.shadowBlur = 8; }
          else g.fillStyle = `rgba(255,214,90,${0.12 + 0.06 * Math.sin(vt / 400 + k)})`;
          g.fill(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255,236,190,0.55)'; g.lineWidth = 1; g.stroke(); g.restore();
          const fc = on ? '#3A2200' : k === 0 ? '#E8EEF6' : '#FFE7A0', cx = sx + sw / 2;
          if (lim) { text(lab, cx, sy + sh * 0.3, sw < 46 ? 10.5 : 12, fc, 900, 'center'); text(lim, cx, sy + sh * 0.72, sw < 46 ? 11 : 12.5, fc, 900, 'center', FONT, 'ltr'); }
          else text(lab, cx, sy + sh / 2, sw < 46 ? 11 : 13, fc, 900, 'center');
        });
      }
      // the active items: a 36 px icon each, its bar emptying by metres (the shield: until it is used)
      const act = [];
      if (M.shoesOn(R)) act.push(['shoes', (R.shoesTo - R.d) / M.ITEM_M]);
      if (M.magnetOn(R)) act.push(['magnet', (R.magnetTo - R.d) / M.ITEM_M]);
      if (R.shield) act.push(['shield', 1]);
      act.forEach(([kind, k], i) => {
        const x = VW - 8 - 44 - i * 50, y = S.y + S.h + 8;
        chip(x, y, 44, 52, 'rgba(40,24,8,0.72)', 10);
        drawItem(g, kind, x + 22, y + 20, 36, vt);
        chip(x + 5, y + 43, 34, 5, 'rgba(255,255,255,0.18)', 2); chip(x + 5, y + 43, 34 * Math.max(0, Math.min(1, k)), 5, k < 0.2 ? '#FF7A50' : '#FFD45A', 2);
      });
    }
    function drawEdgeFlash() {
      const q = (vt - edgeT) / 450; if (q < 0 || q > 1) return;
      const w = Math.max(10, Math.min(Wd, Hd) * 0.05);
      g.save(); g.globalAlpha = (1 - q) * 0.9;
      for (const [x0, y0, x1, y1, x, y, ww, hh] of [[0, 0, 0, w, 0, 0, Wd, w], [0, Hd, 0, Hd - w, 0, Hd - w, Wd, w], [0, 0, w, 0, 0, 0, w, Hd], [Wd, 0, Wd - w, 0, Wd - w, 0, w, Hd]]) {
        g.fillStyle = lin(g, x0, y0, x1, y1, [[0, 'rgba(255,214,70,1)'], [1, 'rgba(255,214,70,0)']]); g.fillRect(x, y, ww, hh);
      }
      g.restore();
    }
    function drawFx() {
      drawEdgeFlash();
      for (let k = P.length - 1; k >= 0; k--) {
        const p = P[k], a = (vt - p.t0) / p.life; if (a >= 1) { P.splice(k, 1); continue; }
        const dt = (vt - p.t0) / 16.7, x = p.x + p.vx * dt, y = p.y + p.vy * dt + 0.5 * p.g * dt * dt;
        g.globalAlpha = Math.min(1, (1 - a) * 1.4); g.fillStyle = p.col;
        if (p.kind === 'fruit') drawFruit(g, p.fruit, x, y, p.size);
        else if (p.kind === 'spark') { g.globalCompositeOperation = 'lighter'; g.beginPath(); g.arc(x, y, p.size * (1 - a * 0.6), 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; }
        else { g.beginPath(); g.arc(x, y, p.size * (1 + a * 1.5), 0, TAU); g.fill(); }
      }
      g.globalAlpha = 1;
      // the fruits flying to the board (120 ms, §3.12 יא); the last of a row in gold
      for (let k = flyers.length - 1; k >= 0; k--) {
        const fl = flyers[k], q = (vt - fl.t0) / fl.dur; if (q >= 1) { flyers.splice(k, 1); boardBump = vt; continue; }
        const e = ease(q), x = fl.x0 + (fl.x1 - fl.x0) * e, y = fl.y0 + (fl.y1 - fl.y0) * e - Math.sin(q * Math.PI) * 30;
        drawFruit(g, fl.kind, x, y, fl.r * (1 - 0.4 * q), fl.last ? 1 : 0);
      }
      for (let k = floaters.length - 1; k >= 0; k--) {
        const fl = floaters[k], q = (vt - fl.t0) / fl.dur; if (q > 1) { floaters.splice(k, 1); continue; } if (q < 0) continue;
        g.globalAlpha = q > 0.6 ? (1 - q) / 0.4 : 1; text(fl.text, Math.max(50, Math.min(Wd - 50, fl.x)), fl.y - ease(q) * 30, fl.size * U, fl.col, 900, 'center', FONT, 'rtl', 4); g.globalAlpha = 1;
      }
      for (let k = banners.length - 1; k >= 0; k--) {
        const b = banners[k], q = (vt - b.t0) / b.dur; if (q > 1) { banners.splice(k, 1); continue; } if (q < 0) continue;
        const pop = q < 0.15 ? 0.5 + 0.7 * ease(q / 0.15) : 1;
        g.save(); g.translate(Wd / 2, b.y); g.scale(pop * U, pop * U); g.globalAlpha = q > 0.82 ? 1 - (q - 0.82) * 5 : 1;
        g.font = `900 ${b.size}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        g.lineWidth = Math.max(5, b.size * 0.17); g.strokeStyle = '#3A1E04'; g.lineJoin = 'round'; g.strokeText(b.text, 0, 0);
        g.fillStyle = lin(g, 0, -b.size / 2, 0, b.size / 2, GOLD); g.fillText(b.text, 0, 0); g.restore();
      }
    }
    function drawOverlayText() {
      if (state === 'ready' && !paused) {
        g.save(); g.fillStyle = 'rgba(20,12,4,0.35)'; g.fillRect(0, 0, Wd, Hd); g.restore();
        g.save(); g.scale(U, U); const VW = Wd / U, VH = Hd / U;
        const ww = Math.min(VW - 32, 560), hh = R.step ? 70 : 124, cy = VH * 0.47;
        chip((VW - ww) / 2, cy - hh / 2, ww, hh, 'rgba(20,12,4,0.72)', 18);
        if (!R.step) {
          g.font = `900 26px ${SERIF}`; const tw = g.measureText(title).width; const fs = Math.min(26, (26 * (ww - 30)) / Math.max(1, tw));
          g.save(); g.font = `900 ${fs}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.lineWidth = 5; g.strokeStyle = '#2A1404'; g.strokeText(title, VW / 2, cy - 38); g.fillStyle = lin(g, 0, cy - 50, 0, cy - 26, GOLD); g.fillText(title, VW / 2, cy - 38); g.restore();
          const gl = endless ? `רוצו כמה שיותר רחוק · יעד היום: ${fmtN(target)} מטר` : goalLine(def);
          g.font = `800 14px ${FONT}`; const fs2 = Math.max(10.5, Math.min(14, (14 * (ww - 30)) / Math.max(1, g.measureText(gl).width)));
          text(gl, VW / 2, cy - 8, fs2, '#FFF3D6', 800, 'center');
          const hint = buttons ? 'הכפתורים: ◀ ▶ נתיב · ▲ קפיצה · ▼ גלגול (וגם החלקות)' : 'החליקו באצבע: ◀ ▶ נתיב · ▲ קפיצה · ▼ גלגול';
          g.font = `700 13px ${FONT}`; const fs3 = Math.max(10, Math.min(13, (13 * (ww - 30)) / Math.max(1, g.measureText(hint).width)));
          text(hint, VW / 2, cy + 16, fs3, '#E8D8B8', 700, 'center');
        }
        const pz = 1 + 0.06 * Math.sin(vt / 220);
        g.save(); g.translate(VW / 2, cy + hh / 2 - 22); g.scale(pz, pz); text(R.step ? 'גע כדי להמשיך לרוץ' : 'גע כדי לרוץ', 0, 0, 20, '#FFE27A', 900, 'center', FONT, 'rtl', 4); g.restore();
        g.restore();
      }
      if (finale) {
        const t = vt - finale.t0;
        if (finale.kind === 'win' && t > 900) {
          const q = Math.min(1, (t - 900) / 400), perfect = finale.grade === 'perfect';
          g.save(); g.globalAlpha = q * (perfect ? 0.45 : 0.32); g.fillStyle = '#3A1E00'; g.fillRect(0, 0, Wd, Hd); g.restore();
          if (perfect && !REDUCED) {   // the full-screen celebration (§0 "דופמין במסך מלא על מושלם")
            g.save(); g.globalAlpha = 0.3 * q; g.translate(Wd / 2, Hd * 0.42); g.rotate(vt / 2000);
            for (let k = 0; k < 16; k++) { g.rotate(TAU / 16); g.fillStyle = '#FFE7A0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.max(Wd, Hd), -50); g.lineTo(Math.max(Wd, Hd), 50); g.closePath(); g.fill(); }
            g.restore();
            for (let k = 0; k < 26; k++) { const x = hash(k, 1) * Wd, y = ((t / 3 + hash(k, 2) * Hd * 1.4) % (Hd * 1.2)) - Hd * 0.1; drawFruit(g, SPECIES[k % 7], x + Math.sin(t / 300 + k) * 12, y, 9 + 6 * hash(k, 3)); }
          }
          const sz = Math.min(Wd * 0.08, Hd * 0.14) * (0.7 + 0.3 * ease(q));
          const head = perfect ? 'מושלם!' : 'הגעתם לירושלים!';
          const sub = `${R.fruits} פירות מתוך ${R.course.F_max} · ${{ perfect: 'מושלם', good: 'טוב!', ok: 'רגיל: הגעתם לשער' }[finale.grade] || ''}`;
          g.save(); g.globalAlpha = q; g.font = `900 ${sz}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
          g.lineWidth = sz * 0.15; g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(head, Wd / 2, Hd * 0.4);
          g.fillStyle = lin(g, 0, Hd * 0.4 - sz / 2, 0, Hd * 0.4 + sz / 2, GOLD); g.fillText(head, Wd / 2, Hd * 0.4);
          g.font = `800 ${Math.max(15, sz * 0.36)}px ${FONT}`; g.lineWidth = 4; g.strokeText(sub, Wd / 2, Hd * 0.4 + sz * 0.85); g.fillStyle = '#FFF6E0'; g.fillText(sub, Wd / 2, Hd * 0.4 + sz * 0.85);
          g.restore();
          if (finale.flash) { const fq = (vt - finale.flash) / 700; if (fq < 1) { g.save(); g.globalAlpha = fq < 0.12 ? fq / 0.12 : 1 - fq; g.fillStyle = rad(g, Wd / 2, Hd * 0.42, 0, Math.max(Wd, Hd) * 0.7, [[0, '#FFFFFF'], [0.3, '#FFF2B0'], [1, 'rgba(255,200,60,0)']]); g.fillRect(0, 0, Wd, Hd); g.restore(); } }
        } else if (finale.kind === 'end' && t > 500) {
          const q = Math.min(1, (t - 500) / 400);
          g.save(); g.globalAlpha = q * 0.5; g.fillStyle = '#140C04'; g.fillRect(0, 0, Wd, Hd); g.restore();
          const sz = Math.min(Wd * 0.08, Hd * 0.14);
          const head = `${fmtN(Math.floor(R.d))} מטר`, sub = `${{ perfect: 'מושלם!', good: 'טוב! עברתם את יעד היום', ok: 'רגיל', fail: 'נסו שוב: יעד היום ' + fmtN(target) + ' מ\'' }[finale.grade]}`;
          g.save(); g.globalAlpha = q; g.font = `900 ${sz}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
          g.lineWidth = sz * 0.15; g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(head, Wd / 2, Hd * 0.42); g.fillStyle = lin(g, 0, Hd * 0.42 - sz / 2, 0, Hd * 0.42 + sz / 2, GOLD); g.fillText(head, Wd / 2, Hd * 0.42);
          g.font = `800 ${Math.max(15, sz * 0.36)}px ${FONT}`; g.lineWidth = 4; g.strokeText(sub, Wd / 2, Hd * 0.42 + sz * 0.85); g.fillStyle = '#FFF6E0'; g.fillText(sub, Wd / 2, Hd * 0.42 + sz * 0.85);
          g.restore();
        }
      }
    }

    // ── the loop
    function simStep() {
      const ev = M.stepRun(R);
      Xc += (R.X - Xc) * 0.25;
      for (const e of ev) onEvent(e);
    }
    function frame() {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const t = now(), dtr = Math.min(0.1, (t - last) / 1000); last = t;
      if (!paused) vt += dtr * 1000;
      for (let i = timers.length - 1; i >= 0; i--) if (vt >= timers[i].at) { const fn = timers[i].fn; timers.splice(i, 1); fn(); }
      if (!paused && state === 'run') {
        if (globalThis.__U148_TEST) simStep();
        else {
          acc += dtr; let n = 0;
          while (acc >= M.DT && n < 4 && state === 'run') { acc -= M.DT; n++; simStep(); }
          if (n >= 4) acc = 0;
        }
      }
      if (finale && vt - finale.t0 > finale.end) { finish(finale.kind === 'win' ? 'win' : 'fail'); return; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sa = shake.a * Math.max(0, 1 - (vt - shake.t) / 300);
      g.save(); if (sa > 0.05 && !REDUCED) g.translate(Math.sin(vt * 1.7) * sa, Math.cos(vt * 2.3) * sa * 0.6);
      drawWorld();
      g.restore();
      drawFx();
      drawHud();
      drawOverlayText();
    }

    layout();
    root.__regel = {
      get R() { return R; }, def,
      get state() { return state; }, get paused() { return paused; }, get buttons() { return buttons; },
      layout: () => ({ Wd, Hd, U, f, yh, board: { ...board }, strip: { ...strip }, pause: pauseBtn.getBoundingClientRect(), pads: Object.fromEntries(Object.entries(pads).map(([k, b]) => [k, b.getBoundingClientRect()])) }),
      proj, act: (a) => { if (state === 'ready') wake(); doAct(a); }, wake, pause,
      step(n = 1) { for (let i = 0; i < n && state === 'run'; i++) simStep(); },
    };
    raf = requestAnimationFrame(frame);
    const keys = featuresOf(def.chunks ? def : { chunks: [] }).filter((k) => !(seen || []).includes('regel:' + k)).slice(0, 3);
    showCards(endless ? [] : keys, () => { state = 'ready'; sfx('start'); });
  });
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

/** the little pictures of the "חדש" cards */
function cardArt(q, k, w, h) {
  q.fillStyle = rad(q, w / 2, h / 2, 4, w * 0.6, [[0, 'rgba(255,236,160,0.9)'], [1, 'rgba(255,200,80,0)']]); q.fillRect(0, 0, w, h);
  q.fillStyle = '#D6BC84'; q.beginPath(); q.moveTo(w * 0.42, h * 0.35); q.lineTo(w * 0.58, h * 0.35); q.lineTo(w, h); q.lineTo(0, h); q.closePath(); q.fill();
  const S = 40;
  if (k === 'shoes' || k === 'magnet' || k === 'shield') { drawItem(q, k, w / 2, h * 0.52, 52, 0); return; }
  if (k === 'roll' || k === 'jr') {
    q.fillStyle = '#4E7E2C'; q.fillRect(w * 0.3, h * 0.18, w * 0.4, h * 0.2); q.fillStyle = '#6A4422'; q.fillRect(w * 0.29, h * 0.18, 4, h * 0.7); q.fillRect(w * 0.7 - 4, h * 0.18, 4, h * 0.7);
    drawRunner(q, w / 2, h * 0.92, S, { roll: 1 });
    if (k === 'jr') { q.fillStyle = '#C2B290'; q.fillRect(w * 0.08, h * 0.66, w * 0.18, h * 0.26); }
    return;
  }
  if (k === 'ramp' || k === 'mover') {
    q.fillStyle = '#A0703C'; q.fillRect(w * 0.3, h * 0.3, w * 0.4, h * 0.5); q.fillStyle = '#C49A5E'; q.fillRect(w * 0.3, h * 0.24, w * 0.4, h * 0.08);
    q.fillStyle = '#4A2E18'; q.beginPath(); q.arc(w * 0.36, h * 0.82, 7, 0, Math.PI * 2); q.arc(w * 0.64, h * 0.82, 7, 0, Math.PI * 2); q.fill();
    if (k === 'ramp') { q.fillStyle = '#B88A52'; q.beginPath(); q.moveTo(w * 0.3, h * 0.9); q.lineTo(w * 0.7, h * 0.9); q.lineTo(w * 0.62, h * 0.82); q.lineTo(w * 0.38, h * 0.82); q.fill(); drawRunner(q, w / 2, h * 0.26, 28, {}); }
    else { q.fillStyle = rad(q, w / 2, h * 0.38, 0, 16, [[0, '#FFFBE0'], [0.4, '#FFB028'], [1, 'rgba(255,120,20,0)']]); q.beginPath(); q.arc(w / 2, h * 0.38, 16, 0, Math.PI * 2); q.fill(); }
    return;
  }
  if (k === 'fork') {
    // two boards: the shield and 3 over one lane, the grape, "10 + כד" and the jar over the other
    q.fillStyle = '#6A4422'; q.fillRect(w * 0.12, h * 0.12, 4, h * 0.8); q.fillRect(w * 0.88 - 4, h * 0.12, 4, h * 0.8); q.fillRect(w * 0.12, h * 0.12, w * 0.76, 4);
    q.fillStyle = '#F2E6C8'; q.fillRect(w * 0.16, h * 0.2, w * 0.3, h * 0.3); q.fillStyle = lin(q, 0, h * 0.2, 0, h * 0.5, GOLD); q.fillRect(w * 0.54, h * 0.2, w * 0.3, h * 0.3);
    drawItem(q, 'shield', w * 0.26, h * 0.35, 22, 0); q.font = `900 18px ${SERIF}`; q.fillStyle = '#3A2200'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('3', w * 0.38, h * 0.36);
    drawFruit(q, 'grape', w * 0.6, h * 0.35, 8); drawJar(q, w * 0.76, h * 0.35, 18, 0);
    drawRunner(q, w / 2, h * 0.95, 30, {});
    return;
  }
  if (k === 'combo') {
    drawSheep(q, w * 0.2, h * 0.86, 30, 1, 0, 1);
    q.fillStyle = '#A0703C'; q.fillRect(w * 0.42, h * 0.5, w * 0.16, h * 0.34);
    q.fillStyle = '#4E7E2C'; q.fillRect(w * 0.66, h * 0.36, w * 0.24, h * 0.16);
    q.strokeStyle = '#FFE27A'; q.lineWidth = 3; q.setLineDash([5, 4]); q.beginPath(); q.moveTo(w * 0.08, h * 0.8); q.quadraticCurveTo(w * 0.2, h * 0.3, w * 0.34, h * 0.8); q.lineTo(w * 0.62, h * 0.86); q.lineTo(w * 0.92, h * 0.86); q.stroke(); q.setLineDash([]);
    return;
  }
  if (k === 'sheep') { drawSheep(q, w * 0.45, h * 0.85, 46, 1, 0, 1); q.strokeStyle = '#3A2304'; q.lineWidth = 3; q.beginPath(); q.moveTo(w * 0.7, h * 0.3); q.lineTo(w * 0.9, h * 0.3); q.lineTo(w * 0.84, h * 0.22); q.moveTo(w * 0.9, h * 0.3); q.lineTo(w * 0.84, h * 0.38); q.stroke(); }
}
