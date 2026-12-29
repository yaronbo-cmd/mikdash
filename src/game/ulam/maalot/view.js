/* ── u153 ── maalot/view.js — the screen of "מרוץ המעלות" (spec gal-4 §3.2, §10.2.6, §10.2.7). Landscape phone.
 * One canvas over the root: the floors seen from above at 3/4 (every slab has a front face; the priests stand up from it), the
 * camera on the child's priest with a lead in the direction of the walk and a little up (the stairs are always above), scale
 * s = min(W / 20, H / 11) (so 640×360 shows 20 units across). Over it the HUD in CSS px: the race board (top centre: the floor,
 * the steps still to climb, and a bar with every priest's progress, shape and colour), the stack number over the child's own
 * stack only, edge arrows for rivals off screen with their stone count, banners and floaters. DOM: the pause button (48×48,
 * top left) and its menu (המשך · התחל מחדש · יציאה), the "new" cards.
 *   playMaalot({ root, L, title, sfx, haptic, seen, muted }) → Promise<{ outcome: 'win'|'fail'|'quit', W, shown }>
 * Touch (one control, §3.2): a floating joystick anywhere on the screen (off a button): the touch is its centre, the ring
 * (120 px, 30% opacity) is drawn only while touching; the direction is centre → finger, a dead zone of 10 px stands; the
 * centre follows a finger that leaves the ring; release = stop. Keys (a desk): arrows / WASD.
 * The world runs on fixed steps of 1/60 s (0–4 a frame, §0.3); paused, it stands still.
 * root.__maalot exposes the world and lets a test robot steer and step it. */
import { makeWorld, input, stepWorld, gradeOf, quantDir, remainingSteps, onFloor, linkAt, stepsLike, stepRule, stepIdx, DT, WID, LAND, CAP, HALO } from './model.js';
import { LOOK, SYM, FONT, SERIF, GOLD, lin, rad, drawStone, drawFloor, drawGap, drawWall, drawFast, drawQuarry, drawStair, drawLadder, drawBox, drawGateLink, drawTopGate, drawCartPath, drawCart, drawPriest, drawSymbol, drawCount } from './art.js';
import { goalLine, featuresOf } from './levels.js';
import { TYPES } from './rivals.js';

const now = () => (globalThis.performance ? performance.now() : Date.now());
const REDUCED = (() => { try { return !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })();
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const TAU = Math.PI * 2, hyp = Math.hypot;
export const JOY_R = 60, JOY_A = 0.3, DEAD = 10, BOARD_W = 300, BOARD_H = 50, PAUSE = 48, INTRO_MS = 2000;
export const CARDS = {
  stairs: { name: 'מעלה = אבן', line: 'אספו רק אבנים בצבע ובצורה שלכם (ריבועים לבנים־תכלת). כל מעלה חדשה עולה אבן אחת. נגמרו האבנים? רדו לאסוף עוד.', note: 'בסוף כל שלב: המעלות האמיתיות של המקדש (משנה מידות). הקומות והרחבות: המחשה.' },
  ladder: { name: 'סולם', line: 'עולה קומה בלי אבנים, אבל רק אחד בכל פעם. אם מישהו עליו, מחכים רגע. תמיד יש גם גרם מעלות.', note: 'המחשה' },
  plank: { name: 'גשרון', line: 'קרשים מעל אמת המים: כל קרש עולה אבן, אבל הוא קצר יותר מגרם רגיל.', note: 'המחשה' },
  fast: { name: 'רצפת האצה', line: 'על הפסים הכחולים רצים מהר יותר. חינם!', note: 'המחשה' },
  gate: { name: 'שער קיצור', line: 'הניחו בו אבנים: אחרי 5 אבנים (מכל מי שמשלם) הוא נפתח לכולם. מי שהניח את החמישית נכנס ראשון.', note: 'המחשה' },
  cart: { name: 'עגלת אבנים', line: 'נוסעת על הקו המקווקו. מי שנוגע בה מפיל 2 אבנים. חכו שתעבור!', note: 'המחשה' },
  quarry: { name: 'מחצבות', line: 'מעכשיו אבנים חדשות מופיעות רק במחצבות, ולאט יותר. מי שקרוב אליהן אוסף ראשון.', note: 'המחשה' },
  S: { name: 'הקצר', line: 'יריב עם חץ מעל הראש: תמיד מחפש קיצור (שער, גשרון, תיבה) ומשלם עליו אבנים.', note: '' },
  box: { name: 'תיבה משתלשלת', line: 'משלמים 4 אבנים, והתיבה מעלה קומה שלמה. אחד בכל פעם. אפשר תמיד לעלות גם בלעדיה.', note: 'התיבות שבהן שלשלו את האומנים לקודש הקדשים: משנה מידות ד, ה. השימוש כמעלית: המחשה.' },
  G: { name: 'השומר', line: 'יריב עם מגן מעל הראש: אם לוקחים לו מעלה, הוא חוזר ולוקח אותה בחזרה (פעם אחת לכל מעלה).', note: '' },
  routes: { name: 'שני מסלולים', line: 'בכל קומה שתי דרכים: ארוכה ובטוחה, או קצרה וצפופה. הבחירה שלכם מכריעה.', note: 'המחשה' },
};
const CSS = `
.ml-wrap{position:absolute;inset:0;overflow:hidden;background:#2A2014;touch-action:none;-webkit-user-select:none;user-select:none;direction:rtl;font-family:${FONT};-webkit-tap-highlight-color:transparent}
.ml-cv{position:absolute;left:0;top:0;display:block}
.ml-pause{position:absolute;left:8px;top:8px;width:${PAUSE}px;height:${PAUSE}px;border-radius:50%;border:0;cursor:pointer;z-index:3;
 background:radial-gradient(circle at 35% 30%,#FFF1C4,#E2A93A 60%,#9A6412);box-shadow:0 3px 0 #6E4708,0 6px 14px rgba(0,0,0,.4);
 color:#3A2304;font:900 17px/48px ${FONT};padding:0;touch-action:manipulation;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.ml-pause:active{transform:scale(.92)}
.ml-ov{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(20,12,4,.6);z-index:5;backdrop-filter:blur(3px)}
.ml-ov.on{display:flex}
.ml-card{min-width:260px;max-width:min(460px,88vw);max-height:94%;overflow:auto;padding:12px 22px 14px;border-radius:22px;text-align:center;color:#4A2A08;
 background:linear-gradient(#FFF8E6,#F3DDAE);box-shadow:0 0 0 3px #E2B860,0 0 0 6px rgba(255,255,255,.35),0 14px 40px rgba(0,0,0,.5);animation:ml-in .28s cubic-bezier(.3,1.5,.5,1)}
@keyframes ml-in{from{transform:scale(.7);opacity:0}to{transform:none;opacity:1}}
.ml-card h2{margin:0 0 2px;font:900 22px/1.2 ${SERIF}}
.ml-card p{margin:0 0 5px;font:600 15px/1.42 ${FONT};color:#6A4818}
.ml-card small{display:block;margin:0 0 4px;font:600 12px/1.35 ${FONT};color:#8A6A38}
.ml-card .ml-new{display:inline-block;margin-bottom:4px;padding:2px 12px;border-radius:999px;background:linear-gradient(#FFE27A,#F0A81C);color:#3A2200;font:900 13px/1.5 ${FONT};box-shadow:0 2px 0 #A8640A}
.ml-card canvas{display:block;margin:2px auto 4px}
.ml-btn{display:block;width:100%;min-height:50px;margin-top:9px;border:0;border-radius:16px;cursor:pointer;font:900 19px ${FONT};touch-action:manipulation;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.ml-btn:active{transform:scale(.95)}
.ml-btn.go{background:linear-gradient(#FFF3A0,#FFD43A 45%,#F2A81D);color:#3A2200;box-shadow:0 4px 0 #A8640A,inset 0 2px 0 rgba(255,255,255,.7)}
.ml-btn.mid{background:linear-gradient(#9AD7FF,#3D8AD6 55%,#1F5DA6);color:#fff;box-shadow:0 4px 0 #123A6A;text-shadow:0 1px 2px rgba(0,0,0,.4)}
.ml-btn.out{background:linear-gradient(#F3E9DA,#D8C6AA);color:#5A3A12;box-shadow:0 4px 0 #9C8462}
@media (max-height:400px){.ml-card{padding:8px 18px 10px}.ml-card h2{font-size:19px}.ml-card p{font-size:14px;margin-bottom:3px}.ml-btn{min-height:46px;margin-top:6px;font-size:17px}}
@media (prefers-reduced-motion:reduce){.ml-card{animation:none}}
`;

/** the camera (§3.2): the child's priest plus a lead in the walking direction. The priest stands a little ABOVE the middle of the
 *  screen (CAM_UP units; rule-67 round 1: the thumbs are in the bottom corners of a landscape phone), the lead shows the stairs
 *  when walking up; `lead.x` also carries the push away from the thumb (view: the side the joystick is on). The floor may slide
 *  3.5 units past the screen's side (and 3 below the plaza) so the priest at a floor's edge is never under a thumb. */
export const CAM_UP = 0.9;
export function cameraOf(W, Wd, Hd, lead = { x: 0, y: 0 }, topPx = 0) {   // topPx: the board; on the last stairs the gate stays below it
  const s = Math.min(Wd / 20, Hd / 11), Wv = Wd / s, Hv = Hd / s, me = W.me;
  let cx = me.x + lead.x, cy = me.y + CAM_UP + lead.y;
  cx = Wv >= WID + 2 ? WID / 2 : Math.max(Wv / 2 - 3.5, Math.min(WID + 3.5 - Wv / 2, cx));
  cy = Math.max(-3 - topPx / s + Hv / 2, Math.min(W.H + 3 - Hv / 2, cy));
  return { cx, cy, s, Wv, Hv };
}
/** the rivals whose priest is off screen → [{ p, x, y, a }] edge arrows (CSS px), with their stone count */
export function arrowsOf(W, cam, Wd, Hd, top = 0) {
  const out = [];
  for (const p of W.ps) {
    if (p.id === 0 || p.fin) continue;
    const sx = Wd / 2 + (p.x - cam.cx) * cam.s, sy = Hd / 2 + (p.y - cam.cy) * cam.s;
    if (sx > 0 && sy > 0 && sx < Wd && sy < Hd) continue;
    const a = Math.atan2(sy - Hd / 2, sx - Wd / 2), m = 32;
    const kx = (Wd / 2 - m) / Math.max(1e-6, Math.abs(Math.cos(a))), ky = (Hd / 2 - m) / Math.max(1e-6, Math.abs(Math.sin(a))), k = Math.min(kx, ky);
    out.push({ p, x: Wd / 2 + Math.cos(a) * k, y: Math.max(top, Hd / 2 + Math.sin(a) * k), a });
  }
  return out;
}

export function playMaalot({ root, L, title = '', sfx = () => {}, haptic = () => {}, seen = [], muted = false }) {
  return new Promise((resolve) => {
    const wrap = document.createElement('div'); wrap.className = 'ml-wrap'; wrap.setAttribute('role', 'application'); wrap.setAttribute('aria-label', 'מרוץ המעלות: גררו באצבע בכל מקום כדי ללכת');
    const style = document.createElement('style'); style.textContent = CSS; wrap.appendChild(style);
    const cv = document.createElement('canvas'); cv.className = 'ml-cv'; wrap.appendChild(cv);
    const pauseBtn = document.createElement('button'); pauseBtn.type = 'button'; pauseBtn.className = 'ml-pause'; pauseBtn.textContent = '❚❚'; pauseBtn.setAttribute('aria-label', 'השהיה'); wrap.appendChild(pauseBtn);
    const ov = document.createElement('div'); ov.className = 'ml-ov';
    ov.innerHTML = `<div class="ml-card"><h2>הפסקה</h2><p>${esc(title)}</p><button type="button" class="ml-btn go" data-a="go">המשך</button><button type="button" class="ml-btn mid" data-a="again">התחל מחדש</button><button type="button" class="ml-btn out" data-a="quit">יציאה</button></div>`;
    wrap.appendChild(ov);
    const cardOv = document.createElement('div'); cardOv.className = 'ml-ov'; wrap.appendChild(cardOv);
    root.appendChild(wrap);
    const g = cv.getContext('2d');

    let W = makeWorld(L);
    let Wd = 0, Hd = 0, U = 1, dpr = 1, cam = null, lead = { x: 0, y: 0 }, paused = false, cardOpen = false, alive = true, raf = 0, acc = 0, last = now();
    let joy = null, keyDir = null, lastQ = null, stopped = true, over = null, finale = null, intro = null, shake = { t: 0, a: 0 }, moved = false;
    let P = [], floaters = [], banners = [], flashes = [], popN = 0, gateFlash = {}, stuckAt = -1e9, walkT = 0;
    const shown = [], keys = {};
    const total0 = remainingSteps(W, W.me) || 1;

    function layout() {
      const r = root.getBoundingClientRect();
      Wd = Math.max(320, r.width || innerWidth); Hd = Math.max(200, r.height || innerHeight);
      dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      cv.width = Math.round(Wd * dpr); cv.height = Math.round(Hd * dpr); cv.style.width = Wd + 'px'; cv.style.height = Hd + 'px';
      U = Math.max(1, Math.min(1.6, Math.min(Wd / 844, Hd / 390)));
      pauseBtn.style.cssText = `left:${8 * U}px;top:${8 * U}px;width:${PAUSE * U}px;height:${PAUSE * U}px;font-size:${17 * U}px;line-height:${PAUSE * U}px`;
    }
    const board = () => ({ x: (Wd / U - BOARD_W) / 2, y: 6, w: BOARD_W, h: BOARD_H });
    /** the level banner's goal line (CSS px): one line just under the race board, 18 px high */
    const introRect = () => { const w = Math.min(Wd - 24, 420 * U); return { x: (Wd - w) / 2, y: (BOARD_H + 8) * U, w, h: 18 * U }; };
    /** the banner's opacity: 2 s in all (a quick fade in and out), 0.25 s out after the first touch or move */
    const introAlpha = (t) => { if (!intro) return 0; const q = (t - intro.t0) / INTRO_MS, qo = intro.out ? (t - intro.out) / 250 : 0; if (q >= 1 || qo >= 1) return 0; return Math.max(0, (q < 0.08 ? q / 0.08 : q > 0.8 ? (1 - q) / 0.2 : 1) * (1 - qo)); };
    /** the banner fades at once (0.25 s) at the first touch or move */
    const dropIntro = () => { if (intro && !intro.out) intro.out = now(); };
    const toScreen = (x, y) => ({ x: Wd / 2 + (x - cam.cx) * cam.s, y: Hd / 2 + (y - cam.cy) * cam.s });

    // ── a short phrase on a plucked string, no words (§3.6: the gate opens with a flash and a short instrument sound)
    let AC = null;
    function pluck(notes = [523.25, 659.25, 783.99, 1046.5]) {
      if (muted) return;
      try {
        AC = AC || new (globalThis.AudioContext || globalThis.webkitAudioContext)();
        const t0 = AC.currentTime + 0.02;
        notes.forEach((f, i) => {
          const o = AC.createOscillator(), o2 = AC.createOscillator(), gn = AC.createGain();
          o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2.005;
          const t = t0 + i * 0.11;
          gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.16, t + 0.008); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
          o.connect(gn); o2.connect(gn); gn.connect(AC.destination); o.start(t); o2.start(t); o.stop(t + 1); o2.stop(t + 1);
        });
      } catch (e) { /* no audio */ }
    }

    function puff(x, y, n, col, o = {}) {
      for (let k = 0; k < (REDUCED ? Math.min(4, n) : n); k++) {
        const a = Math.random() * TAU, v = (o.v || 1.5) * (0.4 + Math.random());   // the look only, never the world
        P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0.4), g: o.g != null ? o.g : 0.05, t0: now(), life: (o.life || 700) * (0.6 + Math.random() * 0.6), col: Array.isArray(col) ? col[k % col.length] : col, size: (o.size || 4) * (0.6 + Math.random() * 0.8), kind: o.kind || 'dust' });
      }
    }
    function banner(text, o = {}) { if (o.tag) banners = banners.filter((b) => b.tag !== o.tag); banners.push({ tag: o.tag, text, t0: now() + (o.delay || 0), dur: o.dur || 1500, size: o.size || 30, col: o.col || GOLD, y: o.y != null ? o.y : Hd * 0.34 }); }
    function floater(text, wx, wy, o = {}) { floaters.push({ text, wx, wy, t0: now(), dur: o.dur || 900, size: o.size || 17, col: o.col || '#FFF3C0' }); }

    function onEvent(ev) {
      const mine = ev.p === 0;
      if (ev.k === 'pick' && mine) { popN = now(); sfx('coin', { pitch: Math.min(12, W.me.stack % 12) }); haptic(5); }
      else if ((ev.k === 'pay' || ev.k === 'steal' || ev.k === 'reclaim')) {
        flashes.push({ link: ev.link, i: ev.i, t0: now(), steal: ev.k !== 'pay' });
        if (mine) { sfx(ev.k === 'pay' ? 'wood' : 'swoosh'); haptic(ev.k === 'pay' ? 6 : 14); if (ev.k === 'steal') floater('החלפת!', ev.x, ev.y, { col: '#BFE4FF', size: 15 }); }
        else if (ev.from === 0) { floater('לקחו לך מעלה', ev.x, ev.y, { col: '#FFB0A0', size: 14 }); sfx('no'); }
      } else if (ev.k === 'stuck' && mine) { stuckAt = now(); shake = { t: now(), a: 4 }; sfx('no'); haptic(30); banner('אין אבנים! רדו לאסוף עוד', { size: 24, dur: 1700, col: '#FFD0C0', tag: 'stuck' }); }
      else if (ev.k === 'knock') {
        const p = toScreen(ev.x, ev.y); puff(p.x, p.y, 10, 'rgba(240,225,190,0.85)', { v: 2, size: 6, life: 600 });
        if (ev.q === 0) { floater(`−${ev.n}`, ev.x, ev.y - 1, { col: '#FF9A8A', size: 20 }); sfx('thud'); haptic(40); shake = { t: now(), a: 7 }; }
        else if (ev.p === 0) { floater(`+${ev.n} נפלו`, ev.x, ev.y - 1, { col: '#BFE4FF', size: 15 }); sfx('thud'); haptic(15); }
      } else if (ev.k === 'bump' && (ev.p === 0 || ev.q === 0)) { sfx('thud'); haptic(10); }
      else if (ev.k === 'cart' && mine) { floater(ev.n ? `−${ev.n}` : 'אוי!', ev.x, ev.y - 1, { col: '#FF9A8A', size: 20 }); sfx('crack'); haptic(50); shake = { t: now(), a: 8 }; }
      else if ((ev.k === 'ladder' || ev.k === 'box') && mine) { sfx(ev.k === 'box' ? 'chime' : 'whoosh'); haptic(12); }
      else if (ev.k === 'deposit' && mine) { sfx('pick'); haptic(8); }
      else if (ev.k === 'gate') { gateFlash[ev.link] = now(); pluck(); haptic(30); if (mine) banner('השער נפתח!', { size: 30, dur: 1400 }); }
      else if (ev.k === 'floor' && mine) { banner(ev.f >= W.F - 1 ? 'הקומה האחרונה! למעלות!' : `קומה ${ev.f + 1}!`, { size: 30, dur: 1300, tag: 'floor' }); sfx('chime'); haptic(20); }
      else if (ev.k === 'win') startFinale('win');
      else if (ev.k === 'fail') startFinale('fail');
    }

    function startFinale(kind) {
      if (over) return;
      over = kind; joy = null;
      const t = now(), g2 = gradeOf(W);
      finale = { kind, t0: t + (kind === 'win' ? 700 : 500), grade: g2 };
      if (kind === 'win') {
        pluck([392, 523.25, 659.25, 783.99, 1046.5]);
        setTimeout(() => { if (!alive) return; sfx('fanfare'); haptic(60); for (let k = 0; k < (REDUCED ? 6 : 50); k++) setTimeout(() => { if (alive) puff(Math.random() * Wd, Math.random() * Hd * 0.7, 3, ['#FFE27A', '#F2A81D', '#FFFFFF', '#8FD0FF', '#EAF5FF'], { kind: 'spark', v: 1.6, size: 3.4, g: 0.03, life: 1300 }); }, k * 28); }, 700);
        if (g2 === 'perfect') setTimeout(() => { if (alive && finale) { finale.flash = now(); sfx('perfect'); haptic(90); } }, 1300);
        finale.end = t + (g2 === 'perfect' ? 4200 : 3000);
      } else { sfx('fail'); haptic(70); finale.end = t + 2400; }
      setTimeout(finish, finale.end - t);
    }
    function finish() { if (!alive) return; const out = over === 'win' ? 'win' : over === 'fail' ? 'fail' : 'quit'; cleanup(); resolve({ outcome: out, W, shown }); }
    function cleanup() {
      alive = false; cancelAnimationFrame(raf);
      removeEventListener('resize', onResize); removeEventListener('keydown', onKey); removeEventListener('keyup', onKey);
      try { root.removeChild(wrap); } catch (e) { /* gone */ }
      try { if (AC && AC.close) AC.close(); } catch (e) { /* */ }
      if (root.__maalot) delete root.__maalot;
    }
    function restart() {   // "שוב" = the level from the start, free and at once (§0)
      W = makeWorld(L); joy = null; keyDir = null; lastQ = null; stopped = true; over = null; finale = null; acc = 0; moved = false;
      P = []; floaters = []; banners = []; flashes = []; gateFlash = {}; stuckAt = -1e9;
      layout(); intro = { t0: now() };
    }

    // ── input: the floating joystick anywhere, the keys
    const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    function onDown(e) {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      if (paused || cardOpen || !alive) return;
      if (over) { if (finale && now() > finale.t0 + 700) finishEarly(); return; }
      if (joy) return;
      dropIntro();
      const p = pt(e); e.preventDefault();
      joy = { id: e.pointerId, bx: p.x, by: p.y, fx: p.x, fy: p.y };
      try { wrap.setPointerCapture(e.pointerId); } catch (er) { /* synthetic */ }
    }
    function onMove(e) {
      if (!joy || e.pointerId !== joy.id) return;
      const p = pt(e); joy.fx = p.x; joy.fy = p.y;
      const dx = p.x - joy.bx, dy = p.y - joy.by, d = hyp(dx, dy);
      if (d > JOY_R) { joy.bx = p.x - (dx / d) * JOY_R; joy.by = p.y - (dy / d) * JOY_R; }
      e.preventDefault();
    }
    function onUp(e) { if (joy && e.pointerId === joy.id) joy = null; }   // release = stop
    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerup', onUp);
    wrap.addEventListener('pointercancel', onUp);
    function onKey(e) {
      const map = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', a: 'l', d: 'r', w: 'u', s: 'd' };
      const k = map[e.key]; if (!k) return; keys[k] = e.type === 'keydown'; e.preventDefault();
      const x = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), y = (keys.d ? 1 : 0) - (keys.u ? 1 : 0);
      keyDir = x || y ? Math.atan2(y, x) : null;
    }
    addEventListener('keydown', onKey); addEventListener('keyup', onKey);
    function finishEarly() { if (finale && finale.end && finale.end - now() > 400) { finale.end = now(); setTimeout(finish, 0); } }
    pauseBtn.addEventListener('click', () => { if (over || cardOpen) return; paused = true; joy = null; ov.classList.add('on'); sfx('pause'); });
    ov.addEventListener('click', (e) => {
      const a = e.target && e.target.getAttribute && e.target.getAttribute('data-a');
      if (a === 'go') { paused = false; ov.classList.remove('on'); last = now(); sfx('ui'); }
      if (a === 'again') { paused = false; ov.classList.remove('on'); sfx('ui'); restart(); }
      if (a === 'quit') { over = 'quit'; cleanup(); resolve({ outcome: 'quit', W, shown }); }
    });
    const onResize = () => { if (alive) layout(); };
    addEventListener('resize', onResize);

    /** this frame's wanted direction → an input when its quantized value changes; nothing wanted = stop */
    function steer() {
      let a = null;
      if (joy) { const dx = joy.fx - joy.bx, dy = joy.fy - joy.by; if (hyp(dx, dy) >= DEAD) a = Math.atan2(dy, dx); }
      else if (keyDir != null) a = keyDir;
      if (a == null) { if (!stopped) { input(W, { stop: true }); stopped = true; lastQ = null; } return; }
      const q = quantDir(a);
      if (q !== lastQ || stopped) { lastQ = q; stopped = false; input(W, { dir: q }); moved = true; dropIntro(); }
    }

    // ── the "new" cards
    function showCards(list, done) {
      if (!list.length) { done(); return; }
      const k = list[0]; cardOpen = true; shown.push('maalot:' + k);
      const C = CARDS[k];
      cardOv.innerHTML = `<div class="ml-card"><span class="ml-new">חדש!</span><canvas width="${Math.round(170 * dpr)}" height="${Math.round(70 * dpr)}" style="width:170px;height:70px"></canvas><h2>${esc(C.name)}</h2><p>${esc(C.line)}</p>${C.note ? `<small>${esc(C.note)}</small>` : ''}<button type="button" class="ml-btn go" data-a="ok">הבנתי!</button></div>`;
      const c2 = cardOv.querySelector('canvas'), q = c2.getContext('2d'); q.scale(dpr, dpr);
      cardArt(q, k, 170, 70);
      cardOv.classList.add('on'); sfx('card');
      cardOv.querySelector('button').addEventListener('click', () => { cardOv.classList.remove('on'); cardOv.innerHTML = ''; cardOpen = false; last = now(); sfx('ui'); showCards(list.slice(1), done); }, { once: true });
    }

    // ── drawing
    function text(t, x, y, size, col = '#FFF6E0', weight = 800, align = 'center', font = FONT, dir = 'rtl', stroke = 0) {
      g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.direction = dir;
      if (stroke) { g.lineWidth = stroke; g.strokeStyle = 'rgba(40,20,4,0.85)'; g.lineJoin = 'round'; g.strokeText(t, x, y); }
      else { g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillText(t, x, y + 1.3); }
      g.fillStyle = col; g.fillText(t, x, y);
    }
    function chip(x, y, w, h, fill, r = 12) { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, h / 2)); g.fill(); }

    function drawWorld(t) {
      const s = cam.s, y0 = cam.cy - Hd / 2 / s - 2, y1 = cam.cy + Hd / 2 / s + 2;
      g.save(); g.translate(Wd / 2, Hd / 2); g.scale(s, s); g.translate(-cam.cx, -cam.cy);
      // the court far below, the gaps, the floors (top to bottom), the landing
      g.fillStyle = '#2A2014'; g.fillRect(cam.cx - Wd / s, y0, (2 * Wd) / s, y1 - y0);
      for (const fl of W.floors) drawGap(g, 0, fl.top - fl.gap, WID, fl.gap);
      drawTopGate(g, W.land, t, over === 'win' ? 1 : 0);
      for (let k = W.F - 1; k >= 0; k--) {
        const fl = W.floors[k];
        if (fl.bot + 1 < y0 || fl.top - 1 > y1) continue;
        drawFloor(g, 0, fl.top, WID, fl.h, k);
        for (const z of fl.fast) drawFast(g, z, t);
      }
      for (const q of W.quarries) drawQuarry(g, q.x, q.y, 1.7);
      for (const c of W.carts) drawCartPath(g, c.pts);
      // the links (hereLink: the flight the child is on, or the nearest stair-like flight up from its floor)
      const hereLink = (() => {
        const me = W.me, on = linkAt(W, me.x, me.y); if (on && stepsLike(on) && me.y < on.yBot + 0.6) return on.id;
        const k = onFloor(W, me); if (k < 0) return -1;
        let best = -1, bd = 1e9; for (const l of W.links) if (l.k === k && stepsLike(l)) { const d = hyp(l.x - me.x, l.yBot - me.y); if (d < bd) { bd = d; best = l.id; } }
        return bd < 8 ? best : -1;
      })();
      for (const ln of W.links) {
        if (ln.yBot + 1 < y0 || ln.yTop - 2 > y1) continue;
        if (stepsLike(ln)) {
          // which steps cost the child a stone (ghosted), and the next one to pay on the flight it is on or nearest to (a stone icon)
          const cost = (i) => { const r = stepRule(W, W.me, ln, i).r; return r === 'pay' || r === 'steal'; };
          let next = -1;
          if (ln.id === hereLink) { for (let i = Math.max(0, stepIdx(ln, W.me.y) + 1); i < ln.n; i++) { const r = stepRule(W, W.me, ln, i).r; if (r === 'lock') break; if (r === 'pay' || r === 'steal') { next = i; break; } } }
          drawStair(g, ln, t, { cost, next, flash: (i) => { let f = 0; for (const fx of flashes) if (fx.link === ln.id && fx.i === i) f = Math.max(f, 1 - (t - fx.t0) / 500); return f; } });
        }
        else if (ln.kind === 'ladder') drawLadder(g, ln, ln.occ >= 0);
        else if (ln.kind === 'box') { const rp = ln.occ >= 0 ? W.ps[ln.occ].ride : null; drawBox(g, ln, rp ? rp.t / rp.T : 0, ln.occ >= 0); }
        else if (ln.kind === 'gate') drawGateLink(g, ln, ln.gate, t, gateFlash[ln.id] ? Math.max(0, 1 - (t - gateFlash[ln.id]) / 700) : 0);
      }
      flashes = flashes.filter((f) => t - f.t0 < 500);
      for (const fl of W.floors) for (const w of fl.walls) drawWall(g, w.x, w.y, w.w, w.h);
      // the real stairs' caption (a source for the number; "המחשה" for the place)
      const lane = W.links.find((l) => l.kind === 'real');
      if (lane) {
        g.save(); g.font = `800 0.55px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        const cx = WID / 2, yy = lane.yBot + 0.55;   // at the foot of the great stairs (over them it hid under the race board)
        const cap = `${W.real.n} ${W.real.name} · ${W.real.src} · המיקום: המחשה`;
        g.fillStyle = 'rgba(40,24,8,0.6)'; const w = g.measureText(cap).width + 0.8; g.fillRect(cx - w / 2, yy - 0.42, w, 0.84);
        g.fillStyle = '#FFF3D0'; g.fillText(cap, cx, yy); g.restore();
      }
      // the stones on the floors
      for (const st of W.stones) { if (!st.on || st.y < y0 || st.y > y1) continue; drawStone(g, st.x, st.y, st.col, 0.42, { rot: ((st.x * 7 + st.y * 3) % 1) * 0.3 }); }
      // the priests and the carts, by depth
      const ents = [...W.carts.map((c) => ({ y: c.y, c })), ...W.ps.filter((p) => !p.fin).map((p) => ({ y: p.y, p }))].sort((a, b) => a.y - b.y);
      for (const e of ents) {
        if (e.c) { drawCart(g, e.c.x, e.c.y, e.c.ang, t); continue; }
        const p = e.p, me = p.id === 0, mv = p.dir != null;
        drawPriest(g, p.x, p.y, p.ang, p.col, { t, walk: mv ? (t / 380 + p.id * 0.3) % 1 : 0, sway: mv ? 1 : 0.3, stack: p.stack, halo: p.halo, me });
      }
      g.restore();
      // over the heads (CSS px): the child's stack number, the rivals' symbols
      for (const p of W.ps) {
        if (p.fin) continue;
        const sp = toScreen(p.x, p.y), top = sp.y - (0.95 + Math.min(CAP, p.stack) * 0.15) * cam.s;
        if (sp.x < -40 || sp.x > Wd + 40 || sp.y < -60 || sp.y > Hd + 60) continue;
        // the child's number rides the top of the stack, but never higher than just under the race board (readable while walking)
        if (p.id === 0) drawCount(g, sp.x, Math.max((BOARD_H + 6 + 16) * U, Math.min(sp.y - 1.4 * cam.s, top - 14)), p.stack, 20 * Math.max(1, U * 0.9), Math.max(0, 1 - (t - popN) / 220));
        else drawSymbol(g, sp.x, top - 14, SYM[p.kind], 24, p.col);
      }
    }

    function drawHud(t) {
      g.save(); g.scale(U, U);
      const b = board(), me = W.me;
      g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 8; chip(b.x, b.y, b.w, b.h, 'rgba(40,24,8,0.82)', 16); g.restore();
      const k = Math.max(0, Math.min(W.F - 1, onFloor(W, me) >= 0 ? onFloor(W, me) : (linkAt(W, me.x, me.y) || { k: me.topF }).k));
      const rem = remainingSteps(W, me);
      const line = `קומה ${k + 1} מתוך ${W.F}  ·  עוד ${rem} מעלות לשער`;
      const ia = introAlpha(t);   // during the level's banner the board's line is the level's name (in gold)
      g.font = `900 15px ${FONT}`; const fs = Math.min(15, (15 * (b.w - 20)) / Math.max(1, g.measureText(line).width));
      if (ia < 1) { g.save(); g.globalAlpha = 1 - ia; text(line, b.x + b.w / 2, b.y + 15, fs, '#FFF6E0', 900); g.restore(); }
      if (ia > 0) { g.save(); g.globalAlpha = ia; g.font = `900 16px ${SERIF}`; const f1 = Math.min(16, (16 * (b.w - 20)) / Math.max(1, g.measureText(title).width)); text(title, b.x + b.w / 2, b.y + 15, f1, '#FFE27A', 900, 'center', SERIF); g.restore(); }
      // the race bar: every priest by its progress (right = start, left = the gate: RTL)
      const bx = b.x + 18, bw = b.w - 46, by = b.y + 34;
      chip(bx, by - 4, bw, 8, 'rgba(255,255,255,0.18)', 4);
      g.fillStyle = '#FFD24A'; g.beginPath(); g.moveTo(bx - 10, by - 7); g.lineTo(bx - 2, by - 7); g.lineTo(bx - 2, by + 7); g.lineTo(bx - 10, by + 7); g.closePath(); g.fill();
      for (const p of [...W.ps].reverse()) {
        const f = 1 - Math.min(1, remainingSteps(W, p) / total0), x = bx + bw * (1 - f);
        drawStone(g, x, by, p.col, p.id === 0 ? 15 : 12);
      }
      g.restore();
      // edge arrows: rivals off screen, with their stone count (§10.2.7)
      for (const a of arrowsOf(W, cam, Wd, Hd, (b.y + b.h + 30) * U)) {
        const Lk = LOOK[a.p.col];
        g.save(); g.translate(a.x, a.y); g.rotate(a.a);
        g.fillStyle = Lk.fill; g.strokeStyle = '#FFFFFF'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(26 * U, 0); g.lineTo(10 * U, -11 * U); g.lineTo(10 * U, 11 * U); g.closePath(); g.fill(); g.stroke();
        g.restore();
        g.save(); chip(a.x - 17 * U, a.y - 13 * U, 34 * U, 26 * U, 'rgba(30,20,10,0.82)', 9); drawStone(g, a.x - 7 * U, a.y, a.p.col, 11 * U); g.restore();
        text(String(a.p.stack), a.x + 7 * U, a.y + 1, 15 * U, '#FFFFFF', 900, 'center', FONT, 'ltr');
      }
      // the joystick: only while touching, a ring at 30% (§10.2.6)
      if (joy) {
        // at most 30% (§10.2.6), and fainter still (15%) when the ring comes near the child's priest or its stack
        const sp = toScreen(W.me.x, W.me.y), near = hyp(joy.bx - sp.x, joy.by - (sp.y - cam.s)) < JOY_R + 1.6 * cam.s;
        g.save(); g.globalAlpha = near ? 0.15 : JOY_A;
        g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.beginPath(); g.arc(joy.bx, joy.by, JOY_R, 0, TAU); g.stroke();
        g.globalAlpha = near ? 0.12 : JOY_A * 0.75; g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(joy.fx, joy.fy, 20, 0, TAU); g.fill();
        g.restore();
      } else if (!moved && !over && !cardOpen) {   // ── rule-67 round 2 (Gemini): the drag hint shows from the very start, with the goal line
        const hx = Wd * 0.5, hy = Hd * 0.72, w2 = Math.sin(t / 300) * 16;
        g.save(); g.globalAlpha = 0.55; g.strokeStyle = '#FFFFFF'; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.arc(hx, hy, JOY_R * 0.8, 0, TAU); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(hx + w2, hy - Math.abs(w2) * 0.5, 18, 0, TAU); g.fill(); g.restore();
        text('גררו באצבע בכל מקום כדי ללכת', hx, hy + JOY_R + 4, 15, '#FFF6E0', 800, 'center', FONT, 'rtl', 4);
      }
    }

    function drawFx(t) {
      for (let k = P.length - 1; k >= 0; k--) {
        const p = P[k], q = (t - p.t0) / p.life; if (q >= 1) { P.splice(k, 1); continue; }
        p.vy += p.g; p.x += p.vx; p.y += p.vy;
        g.globalAlpha = 1 - q; g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.size * (p.kind === 'spark' ? 1 - q * 0.5 : 1 + q * 1.5), 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
      for (let k = floaters.length - 1; k >= 0; k--) {
        const f = floaters[k], q = (t - f.t0) / f.dur; if (q >= 1) { floaters.splice(k, 1); continue; }
        const p = toScreen(f.wx, f.wy); g.save(); g.globalAlpha = q > 0.7 ? (1 - q) / 0.3 : 1; text(f.text, p.x, p.y - 30 * ease(q) - 10, f.size, f.col, 900, 'center', FONT, /^[−+\d]/.test(f.text) && !/[א-ת]/.test(f.text) ? 'ltr' : 'rtl', 4); g.restore();
      }
      for (let k = banners.length - 1; k >= 0; k--) {
        const bn = banners[k], q = (t - bn.t0) / bn.dur; if (q < 0) continue; if (q >= 1) { banners.splice(k, 1); continue; }
        const sc = q < 0.12 ? 0.6 + 0.4 * ease(q / 0.12) : 1, a = q > 0.8 ? (1 - q) / 0.2 : 1;
        g.save(); g.globalAlpha = a; g.translate(Wd / 2, bn.y + 20 * U); g.scale(sc * U, sc * U);
        g.font = `900 ${bn.size}px ${SERIF}`; const w = g.measureText(bn.text).width, f2 = Math.min(1, (Wd / U - 40) / Math.max(1, w)); g.scale(f2, f2);
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.lineWidth = 6; g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(bn.text, 0, 0);
        g.fillStyle = Array.isArray(bn.col) ? lin(g, 0, -bn.size / 2, 0, bn.size / 2, bn.col) : bn.col; g.fillText(bn.text, 0, 0); g.restore();
      }
      for (const id in gateFlash) { const q = (t - gateFlash[id]) / 500; if (q < 1 && !REDUCED) { g.save(); g.globalAlpha = 0.35 * (1 - q); g.fillStyle = '#FFF4C0'; g.fillRect(0, 0, Wd, Hd); g.restore(); } }
      if (t - stuckAt < 1200) { const q = (t - stuckAt) / 1200, sp = toScreen(W.me.x, W.me.y); text('!', sp.x + 22, sp.y - 1.4 * cam.s, 30 * (1 + 0.2 * Math.sin(t / 60)) * (1 - q * 0.3), '#FF5A3A', 900, 'center', FONT, 'ltr', 5); }
      if (intro) {
        // the level's banner (rule-67 round 1): no box over the track any more. The level's name takes the race board's own line
        // (drawHud), and the goal is one thin outlined line just under the board. Both are gone within 2 s, or at once (0.25 s)
        // at the first touch or move.
        const r = introRect(), a = introAlpha(t);
        if (t - intro.t0 >= INTRO_MS || (intro.out && t - intro.out >= 250)) intro = null;
        else {
          g.save(); g.globalAlpha = a;
          const gl = goalLine(L); g.font = `800 13px ${FONT}`; const f3 = Math.min(13, (13 * (r.w - 10)) / Math.max(1, g.measureText(gl).width));
          text(gl, Wd / 2, r.y + r.h / 2, Math.max(9.5, f3) * U, '#FFF3D6', 800, 'center', FONT, 'rtl', 3.5);
          g.restore();
        }
      }
      if (finale && t >= finale.t0) {
        const q = Math.min(1, (t - finale.t0) / 420), win = finale.kind === 'win';
        g.save(); g.globalAlpha = q * (win ? 0.4 : 0.55); g.fillStyle = win ? '#3A1E00' : '#140C04'; g.fillRect(0, 0, Wd, Hd); g.restore();
        if (win && !REDUCED) { g.save(); g.globalAlpha = (finale.grade === 'perfect' ? 0.32 : 0.2) * q; g.translate(Wd / 2, Hd * 0.42); g.rotate(t / 2400); for (let k = 0; k < 16; k++) { g.rotate(TAU / 16); g.fillStyle = '#FFE7A0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.max(Wd, Hd), -46); g.lineTo(Math.max(Wd, Hd), 46); g.closePath(); g.fill(); } g.restore(); }
        const sz = Math.min(Wd * 0.07, Hd * 0.12) * (0.7 + 0.3 * ease(q));
        const msg = win ? 'הגעתם ראשונים לשער!' : 'יריב הגיע ראשון';
        const sub = win ? ({ perfect: `מושלם! ליריב הקרוב נשארו ${W.margin} מעלות`, good: 'טוב! אף פעם לא נתקעתם בלי אבנים', ok: 'רגיל: ראשונים לשער' }[finale.grade] || '') : 'נסו שוב: זה בחינם';
        g.save(); g.globalAlpha = q; g.font = `900 ${sz}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        g.lineWidth = sz * 0.15; g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(msg, Wd / 2, Hd * 0.4);
        g.fillStyle = win ? lin(g, 0, Hd * 0.4 - sz / 2, 0, Hd * 0.4 + sz / 2, GOLD) : '#F2E8DA'; g.fillText(msg, Wd / 2, Hd * 0.4);
        g.font = `800 ${Math.max(15, sz * 0.42)}px ${FONT}`; g.lineWidth = 4; g.strokeText(sub, Wd / 2, Hd * 0.4 + sz * 0.9); g.fillStyle = '#FFF6E0'; g.fillText(sub, Wd / 2, Hd * 0.4 + sz * 0.9);
        g.restore();
        if (finale.flash) {   // the full-screen celebration of "perfect" (§0)
          const fq = (t - finale.flash) / 900;
          if (fq < 1) { g.save(); g.globalAlpha = fq < 0.12 ? fq / 0.12 : 1 - fq; g.fillStyle = rad(g, Wd / 2, Hd * 0.42, 0, Math.max(Wd, Hd) * 0.75, [[0, '#FFFFFF'], [0.3, '#FFF2B0'], [1, 'rgba(255,200,60,0)']]); g.fillRect(0, 0, Wd, Hd); g.restore(); }
          if (fq < 2.5) { g.save(); g.globalAlpha = Math.min(1, fq * 3) * Math.min(1, (2.5 - fq) * 2); const s2 = Math.min(Wd * 0.1, Hd * 0.18) * (1 + 0.06 * Math.sin(t / 120)); g.font = `900 ${s2}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.lineWidth = s2 * 0.14; g.strokeStyle = '#5A2A00'; g.strokeText('מושלם!', Wd / 2, Hd * 0.2); g.fillStyle = lin(g, 0, Hd * 0.2 - s2 / 2, 0, Hd * 0.2 + s2 / 2, GOLD); g.fillText('מושלם!', Wd / 2, Hd * 0.2); g.restore(); }
        }
      }
    }

    function advance(n) {
      for (let i = 0; i < n && !W.over; i++) { for (const ev of stepWorld(W)) onEvent(ev); }
    }
    function frame() {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const t = now(), dt = Math.min(0.1, (t - last) / 1000); last = t;
      if (!paused && !cardOpen && !over) {
        acc += dt; let n = 0;
        while (acc >= DT && n < 4) { acc -= DT; n++; steer(); advance(1); if (W.over) break; }
        if (n >= 4) acc = 0;
      }
      walkT += dt;
      // the lead: ahead of the walk, and away from the thumb (a joystick on the left half pushes the priest right of the middle)
      const me = W.me, away = joy ? (joy.bx < Wd / 2 ? -1.6 : 1.6) : 0;
      const tl = me.dir != null ? { x: Math.cos(me.dir) * 2.2 + away, y: Math.sin(me.dir) * 1.6 } : { x: away, y: 0 };
      lead = { x: lead.x + (tl.x - lead.x) * 0.04, y: lead.y + (tl.y - lead.y) * 0.04 };
      const c = cameraOf(W, Wd, Hd, lead, (BOARD_H + 10) * U);
      if (!cam) cam = c; else { const k = 0.14; cam = { ...c, cx: cam.cx + (c.cx - cam.cx) * k, cy: cam.cy + (c.cy - cam.cy) * k }; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sa = shake.a * Math.max(0, 1 - (t - shake.t) / 300);
      g.save(); if (sa > 0.05 && !REDUCED) g.translate((Math.random() - 0.5) * sa, (Math.random() - 0.5) * sa);
      drawWorld(t);
      g.restore();
      drawHud(t);
      drawFx(t);
    }

    layout();
    root.__maalot = {
      get W() { return W; }, L,
      layout: () => ({ Wd, Hd, U, board: board(), pause: pauseBtn.getBoundingClientRect(), cam: cam ? { ...cam } : null }),
      toScreen: (x, y) => (cam ? toScreen(x, y) : null),
      get over() { return over; }, get cardOpen() { return cardOpen; }, get paused() { return paused; },
      /** a robot steers (angle in radians, quantized as the joystick is), stops, or steps the world n steps at once */
      steer(a) { if (!over) { const q = quantDir(a); lastQ = q; stopped = false; input(W, { dir: q }); moved = true; dropIntro(); } },
      get intro() { return intro ? { ...intro, rect: introRect() } : null; },
      stop() { if (!over) { input(W, { stop: true }); stopped = true; lastQ = null; } },
      input(a) { return over ? false : input(W, a); },
      step(n = 1) { if (!over && !cardOpen) advance(n); return W.step; },
    };
    const list = featuresOf(L).filter((k) => !seen.includes('maalot:' + k));
    raf = requestAnimationFrame(frame);
    showCards(list, () => { intro = { t0: now() }; sfx('start'); });
  });
}

/** the little picture on a "new" card */
export function cardArt(q, k, w, h) {
  q.fillStyle = '#EADCB8'; q.fillRect(0, 0, w, h);
  q.save(); q.translate(w / 2, h / 2 + 6); q.scale(20, 20);
  const fake = (kind, n = 6) => ({ kind, x: 0, w: 2, n, yBot: 1.2, yTop: -2.2, len: 3.4 / n, own: Array.from({ length: n }, (_, i) => (i < 3 ? 0 : i < 4 ? 1 : -1)), gate: { paid: 3, open: false } });
  if (k === 'stairs' || k === 'routes') { const L = fake('stair'); drawStair(q, L, 0); drawPriest(q, -2.6, 1.0, 0, 0, { stack: 4, me: true }); drawStone(q, -3.6, 0.9, 0, 0.42); drawStone(q, 2.6, 0.8, 1, 0.42); if (k === 'routes') { L.x = 3.2; drawStair(q, { ...L, x: 3.2, own: L.own.map(() => -1) }, 0); } }
  else if (k === 'ladder') { drawLadder(q, { x: 0, yBot: 1.2, yTop: -2.2 }, false); drawPriest(q, -1.6, 1.0, 0, 0, { me: true }); }
  else if (k === 'plank') drawStair(q, { ...fake('plank', 4), own: [0, 0, -1, -1] }, 0);
  else if (k === 'fast') { drawFast(q, { x: -3, y: -1.6, w: 6, h: 3 }, 0); drawPriest(q, 0, 0.8, -1.5, 0, { me: true, walk: 0.3 }); }
  else if (k === 'gate') drawGateLink(q, { x: 0, w: 2, yBot: 1.4, yTop: -2.2 }, { paid: 3, open: false }, 0);
  else if (k === 'cart') { drawCartPath(q, [[-3.5, 0.6], [3.5, 0.6]]); drawCart(q, 0.6, 0.6, 0, 0); drawStone(q, -2, 1.2, 0, 0.4); drawStone(q, -1.4, 1.3, 0, 0.4); }
  else if (k === 'quarry') { drawQuarry(q, 0, 0.3, 1.6); for (let i = 0; i < 4; i++) drawStone(q, Math.cos(i * 1.6) * 1.0, 0.3 + Math.sin(i * 1.6) * 0.8, i, 0.4); }
  else if (k === 'box') drawBox(q, { x: 0, yBot: 1.2, yTop: -1.8 }, 0.35, false);
  else if (k === 'S' || k === 'G') { q.scale(1.9, 1.9); drawPriest(q, 0, 0.75, 0, k === 'S' ? 2 : 3, { stack: 4 }); }
  q.restore();
  if (k === 'S' || k === 'G') drawSymbol(q, w / 2 + 30, 18, SYM[k], 26, k === 'S' ? 2 : 3);
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
void LAND; void HALO; void TYPES;
