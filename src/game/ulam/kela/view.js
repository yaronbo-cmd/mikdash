/* ── u143 ── kela/view.js — the screen of "קלע המחצבה" (spec gal-2 §2.1–2.3; the feel of Angry Birds).
 * One canvas over the whole root: the quarry world (800×400 units, scale s = min(W/800, H/400), centred, on the bottom edge), and
 * over it the HUD in CSS px: the goal board (top centre, 280×56), the grade strip by the pause button (top left), the queue of
 * stones (bottom right, 36 px each), the edge arrow for a stone above the screen, the stamps and banners. DOM: the pause button
 * (48×48, top left) and its menu (המשך · התחל מחדש · יציאה), and the "new stone" card.
 *   playKela({ root, L, title, sfx, haptic, seen }) → Promise<{ outcome: 'win'|'fail'|'quit', W, shown }>
 * Touch: a press anywhere off a button starts a pull when the next stone is ready; the pull is the vector from the press to the
 * finger (CSS px, at most 110); a pull under 16 px is nothing; the release whirls the sling once (240 ms) and the stone leaves.
 * While the flying stone has an unused ability and has touched nothing, every press is its tap (§2.2). A press on a button is only
 * the button (ג2). The world runs on fixed steps of 1/60 s (0–4 a frame, model.js); paused, it stands still.
 * root.__kela exposes the layout and the world for the test robot (read-only use). */
import { makeWorld, input, stepWorld, canLaunch, canTap, nextType, arc, velOf, gradeOf, AMMO, ANCHOR, HAND, MAXPULL, MINPULL, WW, WH, GROUND, STEP_MS, solve } from './model.js';
import { paintBackdrop, drawBlock, drawTarget, drawGoliath, drawStone, drawSlinger, stoneIcon, targetIcon, lin, rad, GOLD, FONT, SERIF } from './art.js';
import { goalLine } from './levels.js';

const now = () => (globalThis.performance ? performance.now() : Date.now());
const REDUCED = (() => { try { return !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })();
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const fmtN = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const TAU = Math.PI * 2;
export const WHIRL_MS = 240, STAMP_GAP = 250, SPARE_GAP = 300;
// ── u143 review 1 (K1) ── a target that falls: the world stands still HIT_STOP ms (a hit-stop) while a bright ring and a zoom pulse
// mark that very target, and its icon on the goal board flips to ✓ at the same moment; only then the dust and the sparks
export const HIT_STOP = 120, RING_MS = 460;
export const CARDS = {
  Q: { name: 'שלישייה', line: 'שלישייה: הקש באוויר והיא מתפצלת לשלוש. טובה נגד חרס' },
  H: { name: 'כבדה', line: 'כבדה: אבן גדולה וכבדה, בלי הקשה. טובה נגד אבני גזית' },
  F: { name: 'מהירה', line: 'מהירה: הקש באוויר והיא מאיצה פי 1.8. טובה נגד עץ' },
  weak: { name: 'נקודת חולשה', line: 'נקודת חולשה: גוש עם חריץ סתת זהוב נשבר בקלות. כוונו אליו!' },
};
const MULTI = ['', '', 'שתיים בזריקה אחת!', 'שלוש!', 'ארבע!'];

const CSS = `
.kl-wrap{position:absolute;inset:0;overflow:hidden;background:#8EC0EA;touch-action:none;-webkit-user-select:none;user-select:none;direction:rtl;font-family:${FONT};-webkit-tap-highlight-color:transparent}
.kl-cv{position:absolute;left:0;top:0;display:block}
.kl-pause{position:absolute;left:8px;top:8px;width:48px;height:48px;border-radius:50%;border:0;cursor:pointer;z-index:3;
 background:radial-gradient(circle at 35% 30%,#FFF1C4,#E2A93A 60%,#9A6412);box-shadow:0 3px 0 #6E4708,0 6px 14px rgba(0,0,0,.4);
 color:#3A2304;font:900 17px/48px ${FONT};padding:0;touch-action:manipulation;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.kl-pause:active{transform:scale(.92)}
.kl-ov{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(20,12,4,.6);z-index:5;backdrop-filter:blur(3px)}
.kl-ov.on{display:flex}
.kl-card{min-width:260px;max-width:min(420px,86vw);max-height:92%;overflow:auto;padding:16px 22px 18px;border-radius:22px;text-align:center;color:#4A2A08;
 background:linear-gradient(#FFF8E6,#F3DDAE);box-shadow:0 0 0 3px #E2B860,0 0 0 6px rgba(255,255,255,.35),0 14px 40px rgba(0,0,0,.5);animation:kl-in .28s cubic-bezier(.3,1.5,.5,1)}
@keyframes kl-in{from{transform:scale(.7);opacity:0}to{transform:none;opacity:1}}
.kl-card h2{margin:0 0 2px;font:900 24px/1.2 ${SERIF}}
.kl-card p{margin:0 0 8px;font:600 15px/1.45 ${FONT};color:#6A4818}
.kl-card .kl-new{display:inline-block;margin-bottom:4px;padding:2px 12px;border-radius:999px;background:linear-gradient(#FFE27A,#F0A81C);color:#3A2200;font:900 13px/1.5 ${FONT};box-shadow:0 2px 0 #A8640A}
.kl-card canvas{display:block;margin:2px auto 4px}
.kl-btn{display:block;width:100%;min-height:50px;margin-top:9px;border:0;border-radius:16px;cursor:pointer;font:900 19px ${FONT};touch-action:manipulation;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.kl-btn:active{transform:scale(.95)}
.kl-btn.go{background:linear-gradient(#FFF3A0,#FFD43A 45%,#F2A81D);color:#3A2200;box-shadow:0 4px 0 #A8640A,inset 0 2px 0 rgba(255,255,255,.7)}
.kl-btn.mid{background:linear-gradient(#9AD7FF,#3D8AD6 55%,#1F5DA6);color:#fff;box-shadow:0 4px 0 #123A6A;text-shadow:0 1px 2px rgba(0,0,0,.4)}
.kl-btn.out{background:linear-gradient(#F3E9DA,#D8C6AA);color:#5A3A12;box-shadow:0 4px 0 #9C8462}
@media (max-height:400px){.kl-card{padding:10px 18px 12px}.kl-card h2{font-size:21px}.kl-btn{min-height:46px;margin-top:7px;font-size:17px}}
@media (prefers-reduced-motion:reduce){.kl-card{animation:none}}
`;

export function playKela({ root, L, title = '', sfx = () => {}, haptic = () => {}, seen = [] }) {
  return new Promise((resolve) => {
    // ── the DOM
    const wrap = document.createElement('div'); wrap.className = 'kl-wrap'; wrap.setAttribute('role', 'application'); wrap.setAttribute('aria-label', 'קלע המחצבה: משוך ושחרר');
    const style = document.createElement('style'); style.textContent = CSS; wrap.appendChild(style);
    const cv = document.createElement('canvas'); cv.className = 'kl-cv'; wrap.appendChild(cv);
    const pauseBtn = document.createElement('button'); pauseBtn.type = 'button'; pauseBtn.className = 'kl-pause'; pauseBtn.textContent = '❚❚'; pauseBtn.setAttribute('aria-label', 'השהיה'); wrap.appendChild(pauseBtn);
    const ov = document.createElement('div'); ov.className = 'kl-ov';
    ov.innerHTML = `<div class="kl-card"><h2>הפסקה</h2><p>${esc(title)}</p><button type="button" class="kl-btn go" data-a="go">המשך</button><button type="button" class="kl-btn mid" data-a="again">התחל מחדש</button><button type="button" class="kl-btn out" data-a="quit">יציאה</button></div>`;
    wrap.appendChild(ov);
    const cardOv = document.createElement('div'); cardOv.className = 'kl-ov'; wrap.appendChild(cardOv);
    root.appendChild(wrap);
    const g = cv.getContext('2d');

    // ── the state
    let W = makeWorld(L);
    let Wd = 0, Hd = 0, U = 1, dpr = 1, s = 1, ox = 0, oy = 0, bg = null, board = null, strip = null, queue = [];
    let drag = null, whirl = null, paused = false, cardOpen = false, alive = true, raf = 0, acc = 0, last = now();
    let over = null, finale = null, msg = null, tipOn = !!L.tip, intro = null, shake = { t: 0, a: 0 }, pathCur = [], spareJump = [], ghosts = [];
    let stampQ = [], stampEnd = 0, bannerEnd = 0, perThrow = {}, goalBump = -1e9;
    let hits = [], hitStop = 0, iconPop = {}, flashes = [], trails = new Map();   // ── u143 review 1 (K1, K2)
    const P = [], floaters = [], banners = [], shown = [];

    function layout() {
      const r = root.getBoundingClientRect();
      Wd = Math.max(320, r.width || innerWidth); Hd = Math.max(200, r.height || innerHeight);
      dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      cv.width = Math.round(Wd * dpr); cv.height = Math.round(Hd * dpr); cv.style.width = Wd + 'px'; cv.style.height = Hd + 'px';
      s = Math.min(Wd / WW, Hd / WH); ox = (Wd - WW * s) / 2; oy = Hd - WH * s;
      // the HUD's scale: its sizes are CSS px at 844×390 and smaller; on a bigger screen it grows with it (up to ×1.6)
      U = Math.max(1, Math.min(1.6, Math.min(Wd / 844, Hd / 390)));
      pauseBtn.style.cssText = `left:${8 * U}px;top:${8 * U}px;width:${48 * U}px;height:${48 * U}px;font-size:${17 * U}px;line-height:${48 * U}px`;
      const VW = Wd / U;
      const bw = Math.min(280, VW - 2 * 190), bx = (VW - bw) / 2;
      board = { x: bx, y: 6, w: bw, h: 56 };
      strip = { x: 62, y: 6, w: Math.max(104, Math.min(230, bx - 70)), h: 56 };
      bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
      const q = bg.getContext('2d'); q.scale(dpr, dpr);
      paintBackdrop(q, { w: Wd, h: Hd, s, ox, oy, hills: W.hills });
    }
    const toScreen = (p) => ({ x: ox + p.x * s, y: oy + p.y * s });
    const toWorld = (p) => ({ x: (p.x - ox) / s, y: (p.y - oy) / s });
    const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const ready = () => !over && !whirl && canLaunch(W);
    const pouchLoaded = () => !over && W.thrown < W.ammo.length && (ready() || !!drag || !!whirl);

    // ── particles (CSS px)
    function puff(x, y, n, col, o = {}) {
      for (let k = 0; k < (REDUCED ? Math.min(4, n) : n); k++) {
        const a = o.dir != null ? o.dir + (Math.random() - 0.5) * (o.spread || 1.2) : Math.random() * TAU, v = (o.v || 1.5) * (0.4 + Math.random());
        P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0.6), g: o.g != null ? o.g : 0.08, t0: now(), life: (o.life || 700) * (0.6 + Math.random() * 0.6), col: Array.isArray(col) ? col[k % col.length] : col, size: (o.size || 4) * (0.6 + Math.random() * 0.8), kind: o.kind || 'dust', rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 0.3 });
      }
    }
    function banner(text, o = {}) { banners.push({ text, t0: now() + (o.delay || 0), dur: o.dur || 1300, size: o.size || 34, col: o.col || GOLD, y: o.y != null ? o.y : Hd * 0.4, sub: o.sub }); }
    function floater(text, x, y, o = {}) { floaters.push({ text, x, y, t0: now() + (o.delay || 0), dur: o.dur || 900, size: o.size || 15, col: o.col || '#FFF3C0' }); }

    // ── the events of a step → colour, dust, sparks, sound, haptics
    function onEvent(ev) {
      const p = ev.x != null ? toScreen(ev) : null;
      if (ev.k === 'launch') { sfx('whoosh'); haptic(10); }
      else if (ev.k === 'hit') {
        if (ev.e < 2) return;
        const col = ev.mat === 'wood' ? 'rgba(170,110,60,0.75)' : ev.mat === 'clay' ? 'rgba(230,140,100,0.75)' : 'rgba(236,226,205,0.8)';
        puff(p.x, p.y, ev.shot ? 6 : 3, col, { v: 1.2 * s, size: 3.5 * s, life: 520 });
        if (ev.shot) { sfx(ev.mat === 'wood' ? 'wood' : 'thud', { mass: Math.min(2, ev.e / 40) }); haptic(Math.min(30, 6 + ev.e / 4)); if (ev.e > 30) shake = { t: now(), a: Math.min(7, ev.e / 15) }; }
      } else if (ev.k === 'break') {
        const m = ev.mat;
        if (m === 'wood') { puff(p.x, p.y, 14, ['#B7773F', '#7A4520', '#D9A066'], { v: 2.2 * s, size: 4 * s, kind: 'chip', g: 0.14, life: 900 }); sfx('wood'); }
        else if (m === 'clay') { puff(p.x, p.y, 14, ['#E68A5C', '#A84E2E', '#F4B48A'], { v: 2.4 * s, size: 3.6 * s, kind: 'shard', g: 0.15, life: 850 }); sfx('crack-clay'); }
        else { puff(p.x, p.y, 10, ['#F4E8CC', '#D8C49A', '#BFA878'], { v: 2 * s, size: 4.5 * s, kind: 'shard', g: 0.13, life: 900 }); puff(p.x, p.y, 10, 'rgba(240,232,210,0.7)', { v: 1 * s, size: 7 * s, life: 1100, g: -0.005 }); sfx('crack-stone'); shake = { t: now(), a: 5 }; }
        haptic(22);
        floater('+' + fmtN(ev.score), p.x, p.y - 8, { size: 13, col: '#FFF6D0' });
      } else if (ev.k === 'down' || ev.k === 'goliath') {
        const k = ev.n || 0; perThrow[k] = (perThrow[k] || 0) + 1;
        const cnt = perThrow[k];
        // ── u143 review 1 (K1) ── the hit-stop: ring + zoom on the target now, its board icon ✓ now; the dust after the stop
        const t1 = now();
        hits.push({ i: ev.i, wx: ev.x, wy: ev.y, gol: ev.k === 'goliath', t0: t1 }); hitStop = Math.max(hitStop, t1 + HIT_STOP); iconPop[ev.i] = t1;
        sfx('hit'); haptic(25);
        setTimeout(() => {
          if (!alive) return;
          ghosts.push({ x: p.x, y: p.y, head: ev.head || 'helmet', t0: now() });
          puff(p.x, p.y, 18, ['#FFE27A', '#FFF6C8', '#F2A81D'], { v: 2.4 * s, size: 3 * s, kind: 'spark', g: 0.02, life: 900 });
          puff(p.x, p.y + 10 * s, 10, 'rgba(255,226,150,0.6)', { v: 1 * s, size: 8 * s, life: 1000, g: -0.01 });
        }, HIT_STOP);
        const at = Math.max(now() + HIT_STOP, stampEnd + STAMP_GAP); stampEnd = at;
        stampQ.push({ x: p.x, y: p.y, t0: at, n: cnt });
        setTimeout(() => { if (!alive) return; sfx('chime', { combo: cnt }); haptic(30 + 10 * cnt); goalBump = now(); if (cnt >= 2) banner(MULTI[Math.min(4, cnt)], { size: cnt >= 3 ? 46 : 40, dur: 1500, y: Hd * 0.34 }); }, at - now());
        if (cnt >= 2) bannerEnd = Math.max(bannerEnd, at + 1250);
        if (ev.k === 'goliath') setTimeout(() => { if (!alive) return; shake = { t: now(), a: 8 }; puff(p.x, p.y, 16, ['#FFFFFF', '#FFE27A'], { v: 3 * s, size: 3 * s, kind: 'spark', life: 800 }); }, HIT_STOP);
      } else if (ev.k === 'fell') { puff(p.x, p.y, 24, 'rgba(226,206,160,0.75)', { v: 2.4 * s, size: 9 * s, life: 1200, dir: Math.PI, spread: TAU, g: -0.005 }); sfx('thud', { mass: 2 }); haptic(60); shake = { t: now(), a: 10 }; }
      else if (ev.k === 'split') {
        puff(p.x, p.y, 14, ['#FFFFFF', '#BFE4FF', '#8FD0FF'], { v: 2.6 * s, size: 2.6 * s, kind: 'spark', g: 0, life: 420 }); sfx('swoosh'); haptic(18);
        // ── u143 review 1 (K2) ── a flash where it splits, and a short bright trail behind each of the three
        flashes.push({ x: ev.x, y: ev.y, t0: now(), col: ['rgba(255,255,255,1)', 'rgba(170,220,255,0.9)', 'rgba(120,190,255,0)'] });
        for (const b of W.shots) if (!b.plugin.gone && b.plugin.pebble && !trails.has(b)) trails.set(b, { pts: [{ x: ev.x, y: ev.y }], until: now() + 520, col: '190,228,255' });
      } else if (ev.k === 'boost') {
        const c = W.cur; const a = c ? Math.atan2(c.velocity.y, c.velocity.x) + Math.PI : 0; puff(p.x, p.y, 12, ['#FFF1A8', '#FFD45A', '#FFFFFF'], { v: 3 * s, size: 2.6 * s, kind: 'spark', g: 0, dir: a, spread: 0.7, life: 420 }); sfx('wind'); haptic(18);
        flashes.push({ x: ev.x, y: ev.y, t0: now(), col: ['rgba(255,255,255,1)', 'rgba(255,226,120,0.9)', 'rgba(255,180,60,0)'] });   // ── u143 review 1 (K2)
        if (c) trails.set(c, { pts: [{ x: ev.x, y: ev.y }], until: now() + 560, col: '255,214,90' });
      }
      else if (ev.k === 'win') startFinale('win');
      else if (ev.k === 'fail') startFinale('fail');
    }

    function startFinale(kind) {
      if (over) return;
      over = kind; drag = null; whirl = null;
      const t = now(), base = Math.max(t + 350, stampEnd + 350, bannerEnd);
      finale = { kind, t0: base, spares: kind === 'win' ? W.ammo.length - W.thrown : 0 };
      if (kind === 'win') {
        setTimeout(() => { if (!alive) return; sfx('fanfare'); haptic(60); for (let k = 0; k < (REDUCED ? 6 : 36); k++) setTimeout(() => { if (alive) puff(Math.random() * Wd, Math.random() * Hd * 0.7, 3, ['#FFE27A', '#FFF6C8', '#FFFFFF'], { kind: 'spark', v: 1.4, size: 3, g: 0.01, life: 900 }); }, k * 30); }, base - t);
        // the stones left jump up, one every 300 ms, each "+10,000" (Angry Birds' unused birds)
        const q0 = queueRects(true);
        for (let k = 0; k < finale.spares; k++) {
          const at = base + 700 + k * SPARE_GAP;
          setTimeout(() => {
            if (!alive) return;
            const r = q0[k]; if (!r) return;
            spareJump.push({ ...r, t0: now() }); floater('+10,000', r.x * U, (r.y - 92) * U, { size: 17, col: '#FFE27A', dur: 1100 });
            puff(r.x * U, r.y * U, 10, ['#FFE27A', '#FFFFFF'], { kind: 'spark', v: 2, size: 2.6, life: 600 }); sfx('coin'); haptic(14);
          }, at - t);
        }
        const g2 = gradeOf(W, L);
        const endAt = base + 700 + finale.spares * SPARE_GAP + (g2 === 'perfect' ? 1500 : 1100);
        finale.end = endAt; finale.grade = g2;
        if (g2 === 'perfect') setTimeout(() => { if (alive) { finale.flash = now(); sfx('perfect'); haptic(80); } }, base + 600 + finale.spares * SPARE_GAP - t);
        setTimeout(finish, endAt - t);
      } else {
        sfx('fail'); haptic(70);
        finale.end = base + 1700;
        setTimeout(finish, finale.end - t);
      }
    }
    function finish() { if (!alive) return; const out = over === 'win' ? 'win' : over === 'fail' ? 'fail' : 'quit'; cleanup(); resolve({ outcome: out, W, shown }); }
    function cleanup() {
      alive = false; cancelAnimationFrame(raf);
      removeEventListener('resize', onResize);
      try { root.removeChild(wrap); } catch (e) { /* gone */ }
      if (root.__kela) delete root.__kela;
    }
    function restart() {
      W = makeWorld(L); drag = null; whirl = null; over = null; finale = null; msg = null; tipOn = !!L.tip; pathCur = []; spareJump = []; ghosts = [];
      stampQ = []; stampEnd = 0; bannerEnd = 0; perThrow = {}; P.length = 0; floaters.length = 0; banners.length = 0; acc = 0;
      hits = []; hitStop = 0; iconPop = {}; flashes = []; trails = new Map();
      layout(); showIntro();
    }

    // ── input
    function onDown(e) {
      if (e.target && e.target.closest && e.target.closest('button')) return;   // a button is only a button (ג2)
      if (paused || cardOpen || !alive) return;
      if (over) { if (finale && now() > finale.t0 + 900) finishEarly(); return; }
      e.preventDefault();
      if (canTap(W)) {   // the ability, once, before the stone touches anything
        input(W, { tap: true }); haptic(12);
        const c = W.cur; if (c) { const p = toScreen(c.position); puff(p.x, p.y, 6, ['#FFFFFF', '#FFF1A8'], { kind: 'spark', v: 1.6, size: 2.4, g: 0, life: 300 }); }
        return;
      }
      if (!ready()) return;
      const p = pt(e);
      drag = { id: e.pointerId, x0: p.x, y0: p.y, pull: { x: 0, y: 0 } };
      try { cv.setPointerCapture(e.pointerId); } catch (er) { /* synthetic */ }
      sfx('rope'); haptic(6);
    }
    function onMove(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const p = pt(e); let x = p.x - drag.x0, y = p.y - drag.y0;
      const d = Math.hypot(x, y); if (d > MAXPULL) { x *= MAXPULL / d; y *= MAXPULL / d; }
      const was = Math.hypot(drag.pull.x, drag.pull.y);
      drag.pull = { x, y };
      if (Math.floor(was / 22) !== Math.floor(Math.hypot(x, y) / 22)) haptic(4);   // a tick as the pull stretches
      e.preventDefault();
    }
    function onUp(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const pull = drag.pull; drag = null;
      if (over || !canLaunch(W)) return;
      if (Math.hypot(pull.x, pull.y) < MINPULL) return;   // a short pull: nothing, no stone
      const type = nextType(W), v = velOf(pull, type);
      if (v.x > -0.6) { msg = { text: 'משוך ימינה, הרחק מהמבנים', t0: now() }; sfx('no'); haptic(20); return; }
      tipOn = false;
      whirl = { t0: now(), v, pull, dur: REDUCED ? 0 : WHIRL_MS };
      sfx('swoosh'); haptic(14);
    }
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', (e) => { if (drag && e.pointerId === drag.id) drag = null; });
    function finishEarly() { if (finale && finale.end && finale.end - now() > 400) { finale.end = now(); setTimeout(finish, 0); } }
    pauseBtn.addEventListener('click', () => { if (over || cardOpen) return; paused = true; drag = null; ov.classList.add('on'); sfx('pause'); });
    ov.addEventListener('click', (e) => {
      const a = e.target && e.target.getAttribute && e.target.getAttribute('data-a');
      if (a === 'go') { paused = false; ov.classList.remove('on'); last = now(); sfx('ui'); }
      if (a === 'again') { paused = false; ov.classList.remove('on'); sfx('ui'); restart(); }
      if (a === 'quit') { over = 'quit'; cleanup(); resolve({ outcome: 'quit', W, shown }); }
    });
    const onResize = () => { if (alive) layout(); };
    addEventListener('resize', onResize);

    // ── the "new" cards (§2.2: a stone type the first time, and the weak points at level 17)
    function showCards(keys, done) {
      if (!keys.length) { done(); return; }
      const k = keys[0]; cardOpen = true; shown.push('kela:' + k);
      const C = CARDS[k];
      cardOv.innerHTML = `<div class="kl-card"><span class="kl-new">חדש!</span><canvas width="${Math.round(96 * dpr)}" height="${Math.round(72 * dpr)}" style="width:96px;height:72px"></canvas><h2>${esc(C.name)}</h2><p>${esc(C.line)}</p><button type="button" class="kl-btn go" data-a="ok">הבנתי!</button></div>`;
      const c2 = cardOv.querySelector('canvas'), q = c2.getContext('2d'); q.scale(dpr, dpr);
      q.fillStyle = rad(q, 48, 36, 4, 48, [[0, 'rgba(255,236,160,0.9)'], [1, 'rgba(255,200,80,0)']]); q.fillRect(0, 0, 96, 72);
      if (k === 'weak') { q.save(); q.translate(48, 38); q.scale(1.6, 1.6); drawBlock(q, { position: { x: 0, y: 0 }, angle: 0, id: 3, plugin: { w: 30, h: 30, look: 'blk', mat: 'stone', hp: 37.5, hp0: 37.5, weak: true } }, 0); q.restore(); }
      else if (k === 'Q') { for (const [dx, dy] of [[-18, -10], [0, 2], [18, 14]]) drawStone(q, 'Q', 48 + dx, 36 + dy, 9); }
      else drawStone(q, k, 48, 36, k === 'H' ? 22 : 16);
      cardOv.classList.add('on'); sfx('card');
      cardOv.querySelector('button').addEventListener('click', () => { cardOv.classList.remove('on'); cardOv.innerHTML = ''; cardOpen = false; last = now(); sfx('ui'); showCards(keys.slice(1), done); }, { once: true });
    }
    function showIntro() { intro = { t0: now() }; }

    // ── drawing helpers
    function chip(x, y, w, h, fill, r = 12) { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, h / 2)); g.fill(); }
    function text(t, x, y, size, col = '#FFF6E0', weight = 800, align = 'right', font = FONT, dir = 'rtl', stroke = 0) {
      g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.direction = dir;
      if (stroke) { g.lineWidth = stroke; g.strokeStyle = 'rgba(40,20,4,0.85)'; g.lineJoin = 'round'; g.strokeText(t, x, y); }
      else { g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillText(t, x, y + 1.3); }
      g.fillStyle = col; g.fillText(t, x, y);
    }
    function queueRects(forSpares = false) {
      const n = W.ammo.length - W.thrown - (forSpares ? 0 : pouchLoaded() ? 1 : 0);
      const first = W.thrown + (forSpares ? 0 : pouchLoaded() ? 1 : 0);
      const out = [], size = 36, gap = 5, y = Hd / U - size / 2 - 6, right = Wd / U - 8 - size / 2;   // (HUD units)
      for (let k = 0; k < n; k++) out.push({ x: right - k * (size + gap), y, type: W.ammo[first + k], size });
      return out;
    }

    function drawWorld(t) {
      g.save(); g.translate(ox, oy); g.scale(s, s);
      // the previous throw's path: faded dots every 4 steps (until the next throw)
      // ── u143 review 1 (K3) ── a little stronger than before (0.35, 2.6): white dots with a soft dark rim, so the direction reads
      if (pathCur.length) { g.save(); g.globalAlpha = 0.58; g.fillStyle = '#FFFFFF'; g.strokeStyle = 'rgba(60,34,8,0.35)'; g.lineWidth = 0.9; for (let i = 3; i < pathCur.length; i += 4) { g.beginPath(); g.arc(pathCur[i].x, pathCur[i].y, 3, 0, TAU); g.fill(); g.stroke(); } g.restore(); }
      // the bodies, each with a soft cast shadow (they stand out from the pale wall)
      g.save(); g.shadowColor = 'rgba(40,22,5,0.42)'; g.shadowBlur = 5; g.shadowOffsetX = 2; g.shadowOffsetY = 3;
      for (const b of W.blocks) if (!b.plugin.gone) drawBlock(g, b, t);
      for (const b of W.props) drawTarget(g, b);
      if (W.goliath) drawGoliath(g, W.goliath);
      for (const b of W.targets) if (!b.goliath && !b.down) drawTarget(g, b);
      g.restore();
      for (const b of W.targets) if (!b.goliath && !b.down) drawTarget(g, b, 0.25 + 0.15 * Math.sin(t / 300), true);
      // ── u143 review 1 (K4) ── Goliath's forehead, the one weak point: a pulsing glow while the child aims (stronger while pulling)
      if (W.goliath && !W.goliath.down && W.goliath.fall < 0 && W.goliath.brow && (drag || ready())) {
        const bp = W.goliath.brow.position, pz = 0.5 + 0.5 * Math.sin(t / (drag ? 140 : 260)), R = (drag ? 15 : 12) + 4 * pz;
        g.save(); g.globalCompositeOperation = 'lighter';
        g.fillStyle = rad(g, bp.x, bp.y, 1, R * 1.8, [[0, `rgba(255,250,210,${0.75 + 0.25 * pz})`], [0.45, `rgba(255,210,90,${0.45 + 0.3 * pz})`], [1, 'rgba(255,170,40,0)']]);
        g.beginPath(); g.arc(bp.x, bp.y, R * 1.8, 0, TAU); g.fill(); g.restore();
        g.save(); g.strokeStyle = `rgba(255,236,150,${0.55 + 0.45 * pz})`; g.lineWidth = 2; g.setLineDash([4, 3]); g.lineDashOffset = -t / 60; g.beginPath(); g.arc(bp.x, bp.y, R + 3, 0, TAU); g.stroke(); g.restore();
      }
      // ── u143 review 1 (K1) ── the target that just fell, held still a moment: a zoom pulse, a white flash on it and a bright ring
      for (const h of hits) {
        const q = (t - h.t0) / RING_MS; if (q > 1) continue;
        const tb = W.targets[h.i];
        const head = h.gol ? (W.goliath && W.goliath.brow ? W.goliath.brow.position : { x: h.wx, y: h.wy }) : ((tb && tb.parts && tb.parts.find((p2) => p2.plugin && /helmet|shield|great/.test(p2.plugin.kind))) || { position: { x: h.wx, y: h.wy } }).position;
        const qs = Math.min(1, (t - h.t0) / (HIT_STOP + 60));
        if (!h.gol && tb && tb.parts && qs < 1) {
          const z = 1 + 0.3 * Math.sin(Math.PI * qs);
          g.save(); g.translate(head.x, head.y); g.scale(z, z); g.translate(-head.x, -head.y); drawTarget(g, tb); g.restore();
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.85 * (1 - qs); g.fillStyle = rad(g, head.x, head.y, 1, 26, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,240,180,0)']]); g.beginPath(); g.arc(head.x, head.y, 26, 0, TAU); g.fill(); g.restore();
        }
        const rr = 12 + 34 * ease(q);
        g.save(); g.globalAlpha = 1 - q; g.lineWidth = 5 * (1 - q) + 1; g.strokeStyle = '#FFFFFF'; g.shadowColor = '#FFE27A'; g.shadowBlur = 12;
        g.beginPath(); g.arc(head.x, head.y, rr, 0, TAU); g.stroke();
        g.lineWidth = 2.5 * (1 - q) + 0.5; g.strokeStyle = '#FFC83A'; g.beginPath(); g.arc(head.x, head.y, rr * 0.72, 0, TAU); g.stroke(); g.restore();
      }
      if (hits.length && t - hits[0].t0 > RING_MS) hits = hits.filter((h) => t - h.t0 <= RING_MS);
      // ── u143 review 1 (K2) ── the flash of a split / a boost, and the short trails behind the stones it made faster or more
      for (let k = flashes.length - 1; k >= 0; k--) {
        const f = flashes[k], q = (t - f.t0) / 260; if (q > 1) { flashes.splice(k, 1); continue; }
        const R = 8 + 30 * ease(q);
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - q;
        g.fillStyle = rad(g, f.x, f.y, 0, R, [[0, f.col[0]], [0.45, f.col[1]], [1, f.col[2]]]); g.beginPath(); g.arc(f.x, f.y, R, 0, TAU); g.fill(); g.restore();
      }
      for (const [b, tr] of trails) {
        if (t > tr.until + 300 || b.plugin.gone) { trails.delete(b); continue; }
        const fade = t > tr.until ? 1 - (t - tr.until) / 300 : 1, pts = tr.pts, n = pts.length;
        if (n < 2) continue;
        g.save(); g.lineCap = 'round';
        for (let i = 1; i < n; i++) { const a = i / n; g.strokeStyle = `rgba(${tr.col},${0.85 * a * fade})`; g.lineWidth = (b.plugin.r || 5) * 1.5 * a; g.beginPath(); g.moveTo(pts[i - 1].x, pts[i - 1].y); g.lineTo(pts[i].x, pts[i].y); g.stroke(); }
        g.restore();
      }
      // the stones in the air
      for (const b of W.shots) {
        if (b.plugin.gone) continue;
        const type = b.plugin.type, r = b.plugin.r, sp = Math.hypot(b.velocity.x, b.velocity.y);
        if (sp > 4 && !REDUCED) { g.save(); g.globalAlpha = 0.25; g.fillStyle = '#FFF8E0'; g.beginPath(); g.arc(b.position.x - b.velocity.x * 0.6, b.position.y - b.velocity.y * 0.6, r * 0.8, 0, TAU); g.arc(b.position.x - b.velocity.x * 1.2, b.position.y - b.velocity.y * 1.2, r * 0.55, 0, TAU); g.fill(); g.restore(); }
        const ang = type === 'F' ? Math.atan2(b.velocity.y, b.velocity.x) : b.angle;
        const live = b === W.cur && canTap(W);
        if (live) { const pz = 0.5 + 0.5 * Math.sin(t / 90); g.save(); g.strokeStyle = `rgba(255,236,140,${0.5 + 0.5 * pz})`; g.lineWidth = 2; g.beginPath(); g.arc(b.position.x, b.position.y, r + 5 + 3 * pz, 0, TAU); g.stroke(); g.restore(); }
        drawStone(g, type, b.position.x, b.position.y, r, ang, live);
      }
      // the sling: pulled, whirling, or at rest
      let pouch = { ...ANCHOR }, dots = null;
      const type = nextType(W) || 'R', A = AMMO[type];
      if (drag) {
        const k = 0.55 / s;
        pouch = { x: ANCHOR.x + drag.pull.x * k, y: ANCHOR.y + drag.pull.y * k };
        if (Math.hypot(drag.pull.x, drag.pull.y) >= MINPULL) { const v = velOf(drag.pull, type); if (v.x <= -0.6) dots = arc(v, L.n <= 4 ? 600 : 45); }
      } else if (whirl) {
        const u = whirl.dur ? Math.min(1, (t - whirl.t0) / whirl.dur) : 1, a0 = Math.atan2(whirl.pull.y, whirl.pull.x), a = a0 + u * TAU;
        pouch = { x: HAND.x + Math.cos(a) * 22, y: HAND.y - 8 + Math.sin(a) * 22 };
        dots = arc(whirl.v, L.n <= 4 ? 600 : 45);
      }
      drawSlinger(g, { pouch, loaded: pouchLoaded(), type, r: A.r, glow: ready() && !drag && Math.sin(t / 260) > 0.6 });
      if (dots) {   // the preview: white dots with a dark rim, one every 3 steps (§2.2)
        g.lineWidth = 1.2; g.strokeStyle = 'rgba(60,34,8,.65)';
        dots.forEach((p, i) => { if (i % 3 !== 2) return; g.globalAlpha = Math.max(0.35, 1 - i / 200); g.fillStyle = '#FFFBEF'; g.beginPath(); g.arc(p.x, p.y, 3.4, 0, TAU); g.fill(); g.stroke(); });
        g.globalAlpha = 1;
        // ── u143 review 1 (K3) ── the short arc (from level 5) ends in a clear arrowhead along the flight: the direction, not the impact
        if (L.n > 4 && dots.length > 6) {
          const e = dots[dots.length - 1], b0 = dots[dots.length - 5], a = Math.atan2(e.y - b0.y, e.x - b0.x), A2 = 11;
          const tip = { x: e.x + Math.cos(a) * 6, y: e.y + Math.sin(a) * 6 };
          g.save(); g.translate(tip.x, tip.y); g.rotate(a);
          g.fillStyle = '#FFFBEF'; g.strokeStyle = 'rgba(60,34,8,.8)'; g.lineWidth = 1.6; g.lineJoin = 'round';
          g.beginPath(); g.moveTo(0, 0); g.lineTo(-A2 * 1.25, -A2 * 0.72); g.lineTo(-A2 * 0.8, 0); g.lineTo(-A2 * 1.25, A2 * 0.72); g.closePath(); g.fill(); g.stroke();
          g.restore();
        }
      }
      g.restore();
    }
    function drawFx(t) {
      for (let k = P.length - 1; k >= 0; k--) {
        const p = P[k], a = (t - p.t0) / p.life; if (a >= 1) { P.splice(k, 1); continue; }
        const dt = (t - p.t0) / 16.7, x = p.x + p.vx * dt, y = p.y + p.vy * dt + 0.5 * p.g * dt * dt;
        g.globalAlpha = Math.min(1, (1 - a) * 1.4); g.fillStyle = p.col;
        if (p.kind === 'spark') { g.globalCompositeOperation = 'lighter'; g.beginPath(); g.arc(x, y, p.size * (1 - a * 0.6), 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; }
        else if (p.kind === 'chip') { g.save(); g.translate(x, y); g.rotate(p.rot + p.vr * dt); g.fillRect(-p.size, -p.size * 0.35, p.size * 2, p.size * 0.7); g.restore(); }
        else if (p.kind === 'shard') { g.save(); g.translate(x, y); g.rotate(p.rot + p.vr * dt); g.beginPath(); g.moveTo(-p.size, p.size * 0.6); g.lineTo(0, -p.size); g.lineTo(p.size * 0.8, p.size * 0.5); g.closePath(); g.fill(); g.restore(); }
        else { g.beginPath(); g.arc(x, y, p.size * (1 + a * 1.5), 0, TAU); g.fill(); }
      }
      g.globalAlpha = 1;
      // the fallen targets: their head rises and fades in gold
      for (let k = ghosts.length - 1; k >= 0; k--) {
        const q = (t - ghosts[k].t0) / 600; if (q > 1) { ghosts.splice(k, 1); continue; }
        const gh = ghosts[k]; g.save(); g.globalAlpha = 1 - q; g.translate(gh.x, gh.y - ease(q) * 30); g.scale(s * (1 + q * 0.4), s * (1 + q * 0.4)); g.rotate(q * 0.8); drawTarget2(gh.head); g.restore();
      }
      // "נפל!" stamps, one after another
      for (let k = stampQ.length - 1; k >= 0; k--) {
        const st = stampQ[k], q = (t - st.t0) / 1100; if (q > 1) { stampQ.splice(k, 1); continue; } if (q < 0) continue;
        const pop = q < 0.15 ? 0.4 + 0.9 * ease(q / 0.15) : 1 + 0.04 * Math.sin(q * 18);
        g.save(); g.globalAlpha = q > 0.75 ? (1 - q) * 4 : 1; g.translate(Math.max(40, Math.min(Wd - 40, st.x)), Math.max(84, st.y - 26 - q * 18)); g.scale(pop, pop); g.rotate(-0.12);
        const fs = Math.max(18, 26 * Math.min(1.2, s));
        g.font = `900 ${fs}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        g.lineWidth = fs * 0.2; g.strokeStyle = '#3A1E04'; g.lineJoin = 'round'; g.strokeText('נפל!', 0, 0);
        g.fillStyle = lin(g, 0, -fs / 2, 0, fs / 2, GOLD); g.fillText('נפל!', 0, 0);
        g.font = `800 ${fs * 0.55}px ${FONT}`; g.direction = 'ltr'; g.lineWidth = 3.5; g.strokeText('+5,000', 0, fs * 0.8); g.fillStyle = '#FFFFFF'; g.fillText('+5,000', 0, fs * 0.8);
        g.restore();
      }
      for (let k = floaters.length - 1; k >= 0; k--) {
        const f = floaters[k], q = (t - f.t0) / f.dur; if (q > 1) { floaters.splice(k, 1); continue; } if (q < 0) continue;
        g.globalAlpha = q > 0.6 ? (1 - q) / 0.4 : 1; text(f.text, Math.max(44 * U, Math.min(Wd - 50 * U, f.x)), f.y - ease(q) * 28 * U, f.size * U, f.col, 900, 'center', FONT, 'ltr', 3.5); g.globalAlpha = 1;
      }
      for (let k = banners.length - 1; k >= 0; k--) {
        const b = banners[k], q = (t - b.t0) / b.dur; if (q > 1) { banners.splice(k, 1); continue; } if (q < 0) continue;
        const pop = q < 0.15 ? 0.5 + 0.7 * ease(q / 0.15) : q > 0.82 ? 1 - (q - 0.82) * 1.2 : 1 + 0.025 * Math.sin(q * 22);
        g.save(); g.translate(Wd / 2, b.y); g.scale(pop, pop); g.globalAlpha = q > 0.82 ? 1 - (q - 0.82) * 5 : 1;
        g.scale(U, U); g.font = `900 ${b.size}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        const fit = Math.min(1, (Wd * 0.9 / U) / Math.max(1, g.measureText(b.text).width)); g.scale(fit, fit);
        g.lineWidth = Math.max(5, b.size * 0.17); g.strokeStyle = '#3A1E04'; g.lineJoin = 'round'; g.strokeText(b.text, 0, 0);
        g.fillStyle = lin(g, 0, -b.size / 2, 0, b.size / 2, b.col); g.fillText(b.text, 0, 0);
        if (b.sub) { g.font = `800 ${Math.round(b.size * 0.42)}px ${FONT}`; g.lineWidth = 4; g.strokeText(b.sub, 0, b.size * 0.78); g.fillStyle = '#FFF8E6'; g.fillText(b.sub, 0, b.size * 0.78); }
        g.restore();
      }
    }
    function drawTarget2(head) { g.save(); g.scale(1.1, 1.1); g.translate(0, 0); targetIcon(g, head, 0, 0, 26, false); g.restore(); }

    function drawHud(t) { g.save(); g.scale(U, U); drawHudU(t, Wd / U, Hd / U); g.restore(); }
    /** the HUD in its own units (CSS px × U) */
    function drawHudU(t, Wd, Hd) {
      // ── the goal board (top centre, 280×56): "מטרות", one icon a target (gold ✓ when down), and a big "2 / 5"
      const B = board, tg = W.targets, n = tg.length, dn = tg.filter((x) => x.down).length;
      const pop = 1 + 0.12 * Math.max(0, 1 - (t - goalBump) / 260);
      g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
      chip(B.x, B.y, B.w, B.h, lin(g, 0, B.y, 0, B.y + B.h, [[0, 'rgba(58,40,24,0.92)'], [1, 'rgba(28,18,10,0.92)']]), 14); g.restore();
      g.save(); g.strokeStyle = dn === n && n ? 'rgba(255,226,120,0.95)' : 'rgba(255,214,120,0.45)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(B.x + 0.75, B.y + 0.75, B.w - 1.5, B.h - 1.5, 13); g.stroke(); g.restore();
      text('מטרות', B.x + B.w - 12, B.y + 13, 13, '#F8E6C2', 800);
      const icS = 28, gap = 4, row = n * icS + (n - 1) * gap, numW = 92;
      const x0 = B.x + B.w - 12 - row;
      tg.forEach((x, i) => {
        const cx = x0 + row - icS / 2 - i * (icS + gap), pp = iconPop[i] != null ? Math.max(0, 1 - (t - iconPop[i]) / 260) : 0;   // ── u143 review 1 (K1) ── the ✓ pops in
        if (pp > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = pp; g.fillStyle = rad(g, cx, B.y + 38, 1, icS, [[0, 'rgba(255,250,210,1)'], [1, 'rgba(255,200,80,0)']]); g.beginPath(); g.arc(cx, B.y + 38, icS, 0, TAU); g.fill(); g.restore(); }
        targetIcon(g, x.goliath ? 'goliath' : x.plugin.head, cx, B.y + 38, icS * (1 + 0.4 * pp), x.down);
      });
      g.save(); g.translate(B.x + 12 + numW / 2, B.y + B.h / 2 + 1); g.scale(pop, pop);
      g.font = `900 30px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'ltr';
      g.lineWidth = 5; g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(`${dn} / ${n}`, 0, 0);
      g.fillStyle = dn === n && n ? lin(g, 0, -15, 0, 15, GOLD) : '#FFFFFF'; g.fillText(`${dn} / ${n}`, 0, 0);
      g.restore();
      // ── the grade strip (top left, by the pause button): "אבנים: n" and רגיל · טוב ≤ G · מושלם ≤ P
      const S = strip, th = W.thrown, won = over === 'win';
      chip(S.x, S.y, S.w, S.h, lin(g, 0, S.y, 0, S.y + S.h, [[0, 'rgba(58,40,24,0.88)'], [1, 'rgba(28,18,10,0.88)']]), 12);
      text(`אבנים: ${th}`, S.x + S.w - 8, S.y + 12, 12.5, '#FFF1D0', 900);
      text(`מתוך ${W.ammo.length}`, S.x + 8, S.y + 12, 11, '#D8C8B0', 700, 'left');
      const segs = [['רגיל', '', won ? 'on' : over === 'fail' ? 'lost' : 'wait'], ['טוב', `≤ ${L.G}`, won && th <= L.G ? 'on' : th > L.G || over === 'fail' ? 'lost' : 'live'], ['מושלם', `≤ ${L.P}`, won && th <= L.P ? 'on' : th > L.P || over === 'fail' ? 'lost' : 'live']];
      const sw = (S.w - 12) / 3, sy = S.y + 23, sh = S.h - 27;
      segs.forEach(([lab, lim, st], k) => {
        const sx = S.x + S.w - 6 - sw * (k + 1);
        g.save(); g.beginPath(); g.roundRect(sx + 1, sy, sw - 2, sh, 7);
        if (st === 'on') { g.fillStyle = k === 0 ? lin(g, 0, sy, 0, sy + sh, [[0, '#FFFFFF'], [1, '#AEB8C6']]) : lin(g, 0, sy, 0, sy + sh, GOLD); g.shadowColor = '#FFD040'; g.shadowBlur = 8; }
        else if (st === 'live') g.fillStyle = `rgba(255,214,90,${0.16 + 0.08 * Math.sin(t / 400 + k)})`;
        else if (st === 'lost') g.fillStyle = 'rgba(30,22,18,0.7)';
        else g.fillStyle = 'rgba(255,255,255,0.1)';
        g.fill(); g.shadowBlur = 0; g.strokeStyle = st === 'lost' ? 'rgba(160,140,130,0.4)' : 'rgba(255,236,190,0.55)'; g.lineWidth = 1; g.stroke(); g.restore();
        const fc = st === 'on' ? '#3A2200' : st === 'lost' ? '#8E8576' : k === 0 ? '#E8EEF6' : '#FFE7A0';
        const cx = sx + sw / 2;
        if (lim) { text(lab, cx, sy + sh * 0.32, sw < 40 ? 10 : 11.5, fc, 900, 'center'); text(lim, cx, sy + sh * 0.74, sw < 40 ? 10.5 : 12, fc, 900, 'center', FONT, 'ltr'); }
        else text(lab, cx, sy + sh / 2, sw < 40 ? 11 : 12.5, fc, 900, 'center');
        if (st === 'lost') { g.save(); g.strokeStyle = 'rgba(200,180,170,0.7)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(sx + 5, sy + sh / 2); g.lineTo(sx + sw - 5, sy + sh / 2); g.stroke(); g.restore(); }
      });
      // ── the queue (bottom right): the stones still waiting, 36 px each
      const qs = queueRects(false);
      if (qs.length) { const l = qs[qs.length - 1].x - 22, r = qs[0].x + 22; chip(l, qs[0].y - 22, r - l, 44, 'rgba(40,24,8,0.35)', 22); }
      qs.forEach((q, k) => { const jumped = spareJump.find((j) => Math.abs(j.x - q.x) < 1 && Math.abs(j.y - q.y) < 1); if (jumped) return; const bob = (ready() && k === 0) ? Math.sin(t / 180) * 1.5 : 0; stoneIcon(g, q.type, q.x, q.y + bob, q.size); });
      for (const j of spareJump) { const q = Math.min(1, (t - j.t0) / 700); if (q >= 1) continue; const y = j.y - Math.sin(q * Math.PI) * 60; g.save(); g.globalAlpha = 1 - Math.max(0, q - 0.7) / 0.3; stoneIcon(g, j.type, j.x, y, j.size * (1 + 0.3 * Math.sin(q * Math.PI))); g.restore(); }
      // ── the edge arrow (a stone above the top edge): its icon and "↑ N" right above its x
      const topW = -oy / s;
      for (const b of W.shots) {
        if (b.plugin.gone || b.position.y > topW - 2) continue;
        const VWd = Wd / U;
        let sx2 = Math.max(40, Math.min(VWd - 40, (ox + b.position.x * s) / U)), ay = 4;
        const up = Math.round((topW - b.position.y) / 10) * 10;
        // ── u143 ── the pill never touches the goal board or the grade strip: shift it sideways to the nearer free side; if no side
        // is free, drop it under the board
        const hits = (x) => [{ x: 8, w: 48 }, strip, board].filter((R) => R && x + 36 + 6 > R.x && x - 36 - 6 < R.x + R.w);
        for (let k = 0; k < 2 && hits(sx2).length; k++) {
          const R = hits(sx2)[0], L1 = R.x - 6 - 36, R1 = R.x + R.w + 6 + 36;
          sx2 = Math.abs(sx2 - L1) <= Math.abs(sx2 - R1) && L1 >= 40 ? L1 : R1 <= VWd - 40 ? R1 : L1;
        }
        if (hits(sx2).length || sx2 < 40 || sx2 > VWd - 40) { sx2 = Math.max(40, Math.min(VWd - 40, (ox + b.position.x * s) / U)); ay = board.y + board.h + 8; }
        g.save(); g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 6; chip(sx2 - 36, ay, 72, 30, 'rgba(40,24,8,0.85)', 15); g.restore();
        g.fillStyle = '#FFE27A'; g.beginPath(); g.moveTo(sx2, ay - 3); g.lineTo(sx2 - 7, ay + 5); g.lineTo(sx2 + 7, ay + 5); g.closePath(); g.fill();
        drawStone(g, b.plugin.type, sx2 + 20, ay + 16, 7);
        text(`↑ ${up}`, sx2 - 6, ay + 16, 13, '#FFF6D0', 900, 'center', FONT, 'ltr');
      }
      // ── messages: the tip (until the first throw), "משוך ימינה…", the intro
      if (msg && t - msg.t0 > 1800) msg = null;
      const mt = msg ? msg.text : L.tip && !intro && !over && (L.goliath || (tipOn && W.thrown === 0)) ? L.tip : null;   // ── u143 review 1 (K4) ── Goliath's tip stays
      if (mt) {
        g.font = `800 14px ${FONT}`; const tw = Math.min(Wd - 140, g.measureText(mt).width + 28), my = board.y + board.h + 8;
        chip((Wd - tw) / 2, my, tw, 30, msg ? 'rgba(120,30,10,0.85)' : 'rgba(20,12,4,0.72)', 15);
        g.save(); g.beginPath(); g.rect((Wd - tw) / 2 + 6, my, tw - 12, 30); g.clip(); text(mt, Wd / 2, my + 15, 14, '#FFF3D6', 800, 'center'); g.restore();
      }
      if (intro) {
        const q = (t - intro.t0) / 2600; if (q > 1) intro = null;
        else {
          const a = q < 0.12 ? q / 0.12 : q > 0.85 ? (1 - q) / 0.15 : 1;
          g.save(); g.globalAlpha = a;
          const cy = Hd * 0.42, hh = 86, ww = Math.min(Wd - 40, 560);
          chip((Wd - ww) / 2, cy - hh / 2, ww, hh, 'rgba(20,12,4,0.66)', 18);
          g.save(); g.translate(Wd / 2, cy - 14); const sc = q < 0.12 ? 0.8 + 0.2 * ease(q / 0.12) : 1; g.scale(sc, sc);
          g.font = `900 28px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
          g.lineWidth = 5; g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(title, 0, 0); g.fillStyle = lin(g, 0, -14, 0, 14, GOLD); g.fillText(title, 0, 0); g.restore();
          g.save(); g.beginPath(); g.rect((Wd - ww) / 2 + 8, cy, ww - 16, 40); g.clip();
          const gl = goalLine(L); g.font = `800 14px ${FONT}`; const fs = Math.min(14, 14 * (ww - 30) / Math.max(1, g.measureText(gl).width));
          text(gl, Wd / 2, cy + 22, Math.max(10.5, fs), '#FFF3D6', 800, 'center');
          g.restore(); g.restore();
        }
      }
      // ── the end: "כל המטרות נפלו!" / "האבנים נגמרו"
      if (finale && t >= finale.t0) {
        const q = Math.min(1, (t - finale.t0) / 420), win = finale.kind === 'win';
        g.save(); g.globalAlpha = q * (win ? 0.32 : 0.5); g.fillStyle = win ? '#3A1E00' : '#140C04'; g.fillRect(0, 0, Wd, Hd); g.restore();
        if (win && !REDUCED) { g.save(); g.globalAlpha = 0.22 * q; g.translate(Wd / 2, Hd * 0.42); g.rotate(t / 2400); for (let k = 0; k < 14; k++) { g.rotate(TAU / 14); g.fillStyle = '#FFE7A0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.max(Wd, Hd), -46); g.lineTo(Math.max(Wd, Hd), 46); g.closePath(); g.fill(); } g.restore(); }
        const sz = Math.min(Wd * 0.075, Hd * 0.13) * (0.7 + 0.3 * ease(q));
        const msg2 = win ? (L.goliath ? 'גָּלְיָת נָפַל!' : 'כל המטרות נפלו!') : 'האבנים נגמרו';
        const sub = win && L.goliath ? '״וַתִּטְבַּע הָאֶבֶן בְּמִצְחוֹ וַיִּפֹּל עַל פָּנָיו אָרְצָה״ (שמואל א יז, מט)' : win ? `${W.thrown} ${W.thrown === 1 ? 'אבן' : 'אבנים'} · ${{ perfect: 'מושלם!', good: 'טוב!', ok: 'רגיל' }[finale.grade] || ''}` : 'נסו שוב: זה בחינם';
        g.save(); g.globalAlpha = q; g.font = `900 ${sz}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        g.lineWidth = sz * 0.15; g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(msg2, Wd / 2, Hd * 0.42);
        g.fillStyle = win ? lin(g, 0, Hd * 0.42 - sz / 2, 0, Hd * 0.42 + sz / 2, GOLD) : '#F2E8DA'; g.fillText(msg2, Wd / 2, Hd * 0.42);
        g.font = `800 ${Math.max(15, sz * 0.4)}px ${FONT}`; { const f2 = Math.min(1, (Wd * 0.92) / Math.max(1, g.measureText(sub).width)); if (f2 < 1) g.font = `800 ${Math.max(11, sz * 0.4 * f2)}px ${FONT}`; } g.lineWidth = 4; g.strokeText(sub, Wd / 2, Hd * 0.42 + sz * 0.85); g.fillStyle = '#FFF6E0'; g.fillText(sub, Wd / 2, Hd * 0.42 + sz * 0.85);
        g.restore();
        if (finale.flash) { const fq = (t - finale.flash) / 700; if (fq < 1) { g.save(); g.globalAlpha = fq < 0.12 ? fq / 0.12 : 1 - fq; g.fillStyle = rad(g, Wd / 2, Hd * 0.42, 0, Math.max(Wd, Hd) * 0.7, [[0, '#FFFFFF'], [0.3, '#FFF2B0'], [1, 'rgba(255,200,60,0)']]); g.fillRect(0, 0, Wd, Hd); g.restore(); } }
      }
    }

    function frame() {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const t = now(), dt = Math.min(0.1, (t - last) / 1000); last = t;
      if (!paused && !cardOpen && t < hitStop) { /* ── u143 review 1 (K1) ── the hit-stop: the world stands still (no steps are owed after it) */ }
      else if (!paused && !cardOpen) {
        if (whirl && t - whirl.t0 >= whirl.dur && !over) {   // the sling lets go: this step's input (§2.2)
          if (canLaunch(W)) { input(W, { launch: { vx: whirl.v.x, vy: whirl.v.y } }); pathCur = []; }
          whirl = null;
        }
        acc += dt;
        let n = 0;
        while (acc >= STEP_MS / 1000 && n < 4) {
          acc -= STEP_MS / 1000; n++;
          for (const ev of stepWorld(W)) onEvent(ev);
          const c = W.cur; if (c && !c.plugin.gone && pathCur.length < 600 && W.step - W.launchStep < 400) pathCur.push({ x: c.position.x, y: c.position.y });
          for (const [b, tr] of trails) if (t <= tr.until && !b.plugin.gone) { tr.pts.push({ x: b.position.x, y: b.position.y }); if (tr.pts.length > 12) tr.pts.shift(); }
          if (t < hitStop) break;
        }
        if (n >= 4) acc = 0;   // a slow device slows the game; it does not change it (§0.3)
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.drawImage(bg, 0, 0, Wd, Hd);
      const sa = shake.a * Math.max(0, 1 - (t - shake.t) / 280);
      g.save(); if (sa > 0.05 && !REDUCED) g.translate((Math.random() - 0.5) * sa, (Math.random() - 0.5) * sa);
      drawWorld(t);
      g.restore();
      drawFx(t);
      drawHud(t);
    }

    layout();
    // the robot's window into the screen (CSS px relative to the root)
    root.__kela = {
      get W() { return W; }, L,
      layout: () => ({ Wd, Hd, s, ox, oy, board: { ...board }, strip: { ...strip }, pause: pauseBtn.getBoundingClientRect(), queue: queueRects(false) }),
      toScreen, toWorld,
      get over() { return over; }, get ready() { return ready(); }, get canTap() { return canTap(W); }, get cardOpen() { return cardOpen; }, get paused() { return paused; },
      /** a pull (CSS px) for a standing target i (the solver; lob = the high arc) */
      aim(i, lob = false, dy = 0) {
        const t2 = W.targets[i]; if (!t2 || t2.down) return null;
        const p = t2.goliath ? W.goliath.brow.position : (t2.parts.find((q) => q.plugin && /helmet|shield|great/.test(q.plugin.kind)) || t2).position;
        return solve({ x: p.x, y: p.y + dy }, lob, nextType(W) || 'R');
      },
    };
    const keys = [];
    for (const k of ['Q', 'H', 'F']) if (L.ammo.includes(k) && !seen.includes('kela:' + k)) keys.push(k);
    if (L.weak && L.weak.length && !seen.includes('kela:weak')) keys.push('weak');
    raf = requestAnimationFrame(frame);
    showCards(keys, () => { showIntro(); sfx('start'); });
  });
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
