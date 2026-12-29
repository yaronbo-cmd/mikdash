/* ── u148 ── shayara/view.js — the screen of "שיירת הגמלים" (spec gal-3 §4.2, §4.11 ב, ג, ד, ו). Landscape phone.
 * One canvas over the root: the desert seen from above, the camera on the head with a look ahead (centre = head + 3·dir), the
 * visible width Wv = 20 + 0.5·max(0, len − 4) units (up to 26), the scale s = W / Wv (§4.11 יג). Over it the HUD in CSS px: the
 * goal board (top centre, 300×56: "הרמה שלך: 9 → השיירה הגדולה: 12" and the XP bar) with three hearts of 28 px under it, the
 * mini-map (top right, 112×68), the tags over every head (28 px, green / red / grey), the edge arrows (the boss always; every
 * bigger caravan that comes within 5 of you with its head off screen), banners and floaters. DOM: the pause button (48×48, top
 * left) and its menu (המשך · התחל מחדש · יציאה), the "רוח" button (76 px, bottom right, with the jugs), the "new" cards.
 *   playShayara({ root, L, title, sfx, haptic, seen }) → Promise<{ outcome: 'win'|'fail'|'quit', W, shown }>
 * Touch (one control only, §4.11 ג): a press in the left 55% of the screen (off a button) puts a floating joystick base (radius
 * 56 px) under the finger; the direction is base → finger, a dead zone of 10 px keeps the last one; the base follows a finger
 * that leaves it; on release the caravan goes straight on. Keys (a desk): arrows / WASD steer, space is "רוח".
 * The world runs on fixed steps of 1/60 s (0–4 a frame; a slow device slows the game, §0.3); paused, it stands still.
 * root.__shayara exposes the world and the layout to a test robot (read-only use). */
import { makeWorld, input, stepWorld, gradeOf, mine, bodyOf, levelOf, lenOf, quantDir, R_HEAD, JUGS_MAX, DT } from './model.js';
import { paintSand, drawRock, drawBundle, drawJug, drawOasis, drawCamel, drawGlow, drawTag, drawHeart, CLOTH, ME_CLOTH, BOSS_CLOTH, TAG, lin, rad, GOLD, FONT, SERIF } from './art.js';
import { goalLine, featuresOf, perfectLine, huntName } from './levels.js';

const now = () => (globalThis.performance ? performance.now() : Date.now());
const REDUCED = (() => { try { return !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })();
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const TAU = Math.PI * 2, hyp = Math.hypot;
export const YOU_MS = 3000;
export const JOY_R = 56, DEAD = 10, BOOST_PX = 88, JOY_SIDE = 0.55, SMALL_ARROWS = 0, SMALL_NEAR = 16, MAP_W = 112, MAP_H = 68, BOARD_W = 300, BOARD_H = 56, HEART = 28, TAG_PX = 28;
export const CARDS = {
  P: { name: 'שיירה גדולה שלא רודפת', line: 'המספר שלה אדום: היא גדולה ממך. היא לא רודפת, רק מסיירת. אל תיכנס בה, ואל תעמוד בדרך של הראש שלה!' },
  boost: { name: 'נאדות ו״רוח״', line: 'אספו נאד מים ולחצו על ״רוח״: השיירה רצה מהר יותר לזמן קצר. אפשר לשאת עד 3 נאדות.' },
  H: { name: 'צייד', line: 'כשמופיע ״!״ מעל שיירה אדומה, היא באה לצוד. אתם מהירים ממנה: ברחו ישר, והיא תתעייף ותנוח.' },
  rocks: { name: 'סלעים', line: 'אי אפשר לעבור דרך סלע: מחליקים לאורכו. חפשו את המעברים שבין הסלעים.' },
  G: { name: 'שיירה שגדלה', line: 'השיירה הזאת אוספת צרורות ועולה ברמה. הקדימו אותה לצרורות!' },
  E: { name: 'משמר', line: 'שתי שיירות שומרות על השיירה הגדולה ומקיפות אותה. גדלו מספיק, ומצאו דרך פנימה.' },
};
const CHAIN = ['', '', 'ציד כפול!', 'ציד משולש!'];

const CSS = `
.sy-wrap{position:absolute;inset:0;overflow:hidden;background:#E7C88F;touch-action:none;-webkit-user-select:none;user-select:none;direction:rtl;font-family:${FONT};-webkit-tap-highlight-color:transparent}
.sy-cv{position:absolute;left:0;top:0;display:block}
.sy-pause{position:absolute;left:8px;top:8px;width:48px;height:48px;border-radius:50%;border:0;cursor:pointer;z-index:3;
 background:radial-gradient(circle at 35% 30%,#FFF1C4,#E2A93A 60%,#9A6412);box-shadow:0 3px 0 #6E4708,0 6px 14px rgba(0,0,0,.4);
 color:#3A2304;font:900 17px/48px ${FONT};padding:0;touch-action:manipulation;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.sy-pause:active{transform:scale(.92)}
.sy-boost{position:absolute;right:14px;bottom:14px;width:${BOOST_PX}px;height:${BOOST_PX}px;border-radius:50%;border:0;cursor:pointer;z-index:3;padding:0;touch-action:none;
 background:radial-gradient(circle at 35% 30%,#E6FCFF,#6FD7F2 55%,#1B6E9C);box-shadow:0 4px 0 #0E4A6E,0 8px 18px rgba(0,0,0,.4),inset 0 2px 0 rgba(255,255,255,.7);
 color:#06324E;font:900 17px/1.05 ${FONT};display:flex;flex-direction:column;align-items:center;justify-content:center;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.sy-boost b{font-size:13px;font-weight:800}
.sy-boost.off{filter:grayscale(.85) brightness(.85);opacity:.75}
.sy-boost.on{animation:sy-pulse .5s ease-in-out infinite alternate}
.sy-boost:active{transform:scale(.92)}
@keyframes sy-pulse{to{box-shadow:0 4px 0 #0E4A6E,0 0 24px 8px rgba(140,230,255,.9)}}
.sy-ov{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(20,12,4,.6);z-index:5;backdrop-filter:blur(3px)}
.sy-ov.on{display:flex}
.sy-card{min-width:260px;max-width:min(440px,86vw);max-height:92%;overflow:auto;padding:14px 22px 16px;border-radius:22px;text-align:center;color:#4A2A08;
 background:linear-gradient(#FFF8E6,#F3DDAE);box-shadow:0 0 0 3px #E2B860,0 0 0 6px rgba(255,255,255,.35),0 14px 40px rgba(0,0,0,.5);animation:sy-in .28s cubic-bezier(.3,1.5,.5,1)}
@keyframes sy-in{from{transform:scale(.7);opacity:0}to{transform:none;opacity:1}}
.sy-card h2{margin:0 0 2px;font:900 23px/1.2 ${SERIF}}
.sy-card p{margin:0 0 6px;font:600 15px/1.45 ${FONT};color:#6A4818}
.sy-card .sy-new{display:inline-block;margin-bottom:4px;padding:2px 12px;border-radius:999px;background:linear-gradient(#FFE27A,#F0A81C);color:#3A2200;font:900 13px/1.5 ${FONT};box-shadow:0 2px 0 #A8640A}
.sy-card canvas{display:block;margin:2px auto 4px}
.sy-btn{display:block;width:100%;min-height:50px;margin-top:9px;border:0;border-radius:16px;cursor:pointer;font:900 19px ${FONT};touch-action:manipulation;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.sy-btn:active{transform:scale(.95)}
.sy-btn.go{background:linear-gradient(#FFF3A0,#FFD43A 45%,#F2A81D);color:#3A2200;box-shadow:0 4px 0 #A8640A,inset 0 2px 0 rgba(255,255,255,.7)}
.sy-btn.mid{background:linear-gradient(#9AD7FF,#3D8AD6 55%,#1F5DA6);color:#fff;box-shadow:0 4px 0 #123A6A;text-shadow:0 1px 2px rgba(0,0,0,.4)}
.sy-btn.out{background:linear-gradient(#F3E9DA,#D8C6AA);color:#5A3A12;box-shadow:0 4px 0 #9C8462}
@media (max-height:400px){.sy-card{padding:9px 18px 11px}.sy-card h2{font-size:20px}.sy-card p{font-size:14px}.sy-btn{min-height:46px;margin-top:7px;font-size:17px}}
@media (prefers-reduced-motion:reduce){.sy-card{animation:none}.sy-boost.on{animation:none}}
`;

/** the colour of a caravan's tag for a child at level `my` (§4.2: green = it can join you, red = bigger, grey = equal) */
export const tagColour = (lvl, my) => (lvl < my ? TAG.green : lvl > my ? TAG.red : TAG.grey);
/** the camera (§4.2, §4.11 יג): centre = head + 3·dir, visible width Wv, scale by the width only */
export function cameraOf(W, Wd, Hd, topPx = 0) {
  const me = W.me, Wv = Math.min(26, 20 + 0.5 * Math.max(0, me.len - 4));
  return clampCam(W, { cx: me.x + Math.cos(me.ang) * 3, cy: me.y + Math.sin(me.ang) * 3, Wv, s: Wd / Wv }, Wd, Hd, topPx);
}
/** topPx: the height of the board, the hearts and the map. By the north cliff the view goes that much past it, so the caravan is
 *  never under them. review round 1: the view never shows the outside of the arena by a wall (an arena smaller than the view is centred) */
export function clampCam(W, cam, Wd, Hd, topPx = 0) {
  const [aw, ah] = W.arena, hw = Wd / cam.s / 2, hh = (Hd || Wd) / cam.s / 2;
  const cl = (v, h, a) => (2 * h >= a ? a / 2 : Math.max(h, Math.min(a - h, v)));
  return { ...cam, cx: cl(cam.cx, hw, aw), cy: topPx ? Math.max(hh - topPx / cam.s, Math.min(Math.max(ah - hh, hh - topPx / cam.s), cam.cy)) : cl(cam.cy, hh, ah) };
}
/** review round 2 (a caravan to manage, not only to dodge): the one nearest caravan you can join (the boss too once you are
 *  bigger) and the one nearest danger (a bigger caravan with a part within its R_see of your head; a hunter on its way first).
 *  → { prey, danger } (caravans or null) */
export function focusOf(W) {
  const my = mine(W), me = W.me;
  let prey = null, pd = Infinity, danger = null, dd = Infinity;
  for (const c of W.bots) {
    if (!c.on) continue;
    const d = hyp(c.x - me.x, c.y - me.y);
    if (c.lvl < my && d < pd) { pd = d; prey = c; }
    if (c.lvl > my && W.ghost <= 0) {
      bodyOf(W, c); let m = Infinity;
      for (let i = 0; i < c.len; i++) m = Math.min(m, hyp(c.bx[i] - me.x, c.by[i] - me.y));
      const k = m - (c.st === 'hunt' || c.st === 'alert' ? 100 : 0);
      if (m < (c.see || 5) && k < dd) { dd = k; danger = c; }
    }
  }
  return { prey, danger };
}
/** the caravans with an edge arrow (§4.2, §4.11 ו): the boss always; every bigger caravan whose any part is within 5 of any part
 *  of mine; every hunter on its way ("!" or chase). → [{ c, boss }] (the caller drops the ones whose head is on screen) */
export function arrowsOf(W) {
  const out = [], my = mine(W), me = bodyOf(W, W.me);
  for (const c of W.bots) {
    if (!c.on) continue;
    if (c.kind === 'boss') { out.push({ c, boss: true }); continue; }
    if (c.lvl <= my) continue;
    let near = c.st === 'hunt' || c.st === 'alert';
    if (!near && hyp(c.x - me.x, c.y - me.y) < c.len + me.len + 5) {
      bodyOf(W, c);
      for (let i = 0; i < c.len && !near; i++) for (let j = 0; j < me.len; j++) if (hyp(c.bx[i] - me.bx[j], c.by[i] - me.by[j]) < 5) { near = true; break; }
    }
    if (near) out.push({ c, boss: false });
  }
  // review round 1: green arrows for the nearest smaller caravans (prey) within SMALL_NEAR, nearest first (the caller draws the
  // first SMALL_ARROWS of them whose head is off screen)
  const prey = W.bots.filter((c) => c.on && c.kind !== 'boss' && c.lvl < my && hyp(c.x - me.x, c.y - me.y) < SMALL_NEAR)
    .sort((a, b) => hyp(a.x - me.x, a.y - me.y) - hyp(b.x - me.x, b.y - me.y));
  for (const c of prey) out.push({ c, boss: false, small: true });
  return out;
}

export function playShayara({ root, L, title = '', sfx = () => {}, haptic = () => {}, seen = [] }) {
  return new Promise((resolve) => {
    const wrap = document.createElement('div'); wrap.className = 'sy-wrap'; wrap.setAttribute('role', 'application'); wrap.setAttribute('aria-label', 'שיירת הגמלים: גררו באגודל כדי לנווט');
    const style = document.createElement('style'); style.textContent = CSS; wrap.appendChild(style);
    const cv = document.createElement('canvas'); cv.className = 'sy-cv'; wrap.appendChild(cv);
    const pauseBtn = document.createElement('button'); pauseBtn.type = 'button'; pauseBtn.className = 'sy-pause'; pauseBtn.textContent = '❚❚'; pauseBtn.setAttribute('aria-label', 'השהיה'); wrap.appendChild(pauseBtn);
    const hasJugs = (L.jugs || []).length > 0;
    const boostBtn = document.createElement('button'); boostBtn.type = 'button'; boostBtn.className = 'sy-boost off'; boostBtn.setAttribute('aria-label', 'רוח');
    boostBtn.innerHTML = '<span>רוח</span><b>0/3</b>'; if (hasJugs) wrap.appendChild(boostBtn);
    const ov = document.createElement('div'); ov.className = 'sy-ov';
    ov.innerHTML = `<div class="sy-card"><h2>הפסקה</h2><p>${esc(title)}</p><button type="button" class="sy-btn go" data-a="go">המשך</button><button type="button" class="sy-btn mid" data-a="again">התחל מחדש</button><button type="button" class="sy-btn out" data-a="quit">יציאה</button></div>`;
    wrap.appendChild(ov);
    const cardOv = document.createElement('div'); cardOv.className = 'sy-ov'; wrap.appendChild(cardOv);
    root.appendChild(wrap);
    const g = cv.getContext('2d');

    let W = makeWorld(L);
    let Wd = 0, Hd = 0, U = 1, dpr = 1, cam = null, paused = false, cardOpen = false, alive = true, raf = 0, acc = 0, last = now();
    let joy = null, keyDir = null, lastQ = null, over = null, finale = null, intro = null, shake = { t: 0, a: 0 }, moved = false;
    let P = [], floaters = [], banners = [], sucks = [], rings = [], hitMarks = [], popLvl = 0, greenAt = 0, hurtAt = -1e9, heartAt = -1e9, startAt = 0;
    const shown = [], keys = {};

    function layout() {
      const r = root.getBoundingClientRect();
      Wd = Math.max(320, r.width || innerWidth); Hd = Math.max(200, r.height || innerHeight);
      dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      cv.width = Math.round(Wd * dpr); cv.height = Math.round(Hd * dpr); cv.style.width = Wd + 'px'; cv.style.height = Hd + 'px';
      U = Math.max(1, Math.min(1.6, Math.min(Wd / 844, Hd / 390)));
      pauseBtn.style.cssText = `left:${8 * U}px;top:${8 * U}px;width:${48 * U}px;height:${48 * U}px;font-size:${17 * U}px;line-height:${48 * U}px`;
      boostBtn.style.width = boostBtn.style.height = `${BOOST_PX * U}px`; boostBtn.style.right = boostBtn.style.bottom = `${14 * U}px`;
    }
    const board = () => ({ x: (Wd / U - BOARD_W) / 2, y: 6, w: BOARD_W, h: BOARD_H });
    const mapR = () => ({ x: Wd / U - 8 - MAP_W, y: 8, w: MAP_W, h: MAP_H });
    const toScreen = (x, y) => ({ x: Wd / 2 + (x - cam.cx) * cam.s, y: Hd / 2 + (y - cam.cy) * cam.s });

    function puff(x, y, n, col, o = {}) {
      for (let k = 0; k < (REDUCED ? Math.min(4, n) : n); k++) {
        const a = o.dir != null ? o.dir + (Math.random() - 0.5) * (o.spread || 1.2) : Math.random() * TAU, v = (o.v || 1.5) * (0.4 + Math.random());
        P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0.4), g: o.g != null ? o.g : 0.05, t0: now(), life: (o.life || 700) * (0.6 + Math.random() * 0.6), col: Array.isArray(col) ? col[k % col.length] : col, size: (o.size || 4) * (0.6 + Math.random() * 0.8), kind: o.kind || 'dust' });
      }
    }
    function banner(text, o = {}) { banners.push({ text, t0: now() + (o.delay || 0), dur: o.dur || 1500, size: o.size || 30, col: o.col || GOLD, y: o.y != null ? o.y : Hd * 0.34 }); }
    function floater(text, wx, wy, o = {}) { floaters.push({ text, wx, wy, t0: now(), dur: o.dur || 900, size: o.size || 17, col: o.col || '#FFF3C0' }); }

    function onEvent(ev) {
      const me = W.me;
      if (ev.k === 'food') { sfx('coin', { pitch: Math.min(12, W.foodN % 12) }); haptic(6); floater('+1', ev.x, ev.y, { size: 15 }); const p = toScreen(ev.x, ev.y); puff(p.x, p.y, 6, ['#FFE27A', '#FFF6C8'], { kind: 'spark', v: 1.4, size: 2.6, life: 420 }); }
      else if (ev.k === 'jug') { sfx('pick'); haptic(10); floater('נאד!', ev.x, ev.y, { col: '#BFEFFF' }); }
      else if (ev.k === 'level') { popLvl = now(); rings.push({ t0: now(), id: 'me' }); floater(`רמה ${ev.lvl}!`, me.x, me.y - 1.2, { size: 22, col: '#FFE27A', dur: 1100 }); sfx('chime'); haptic(18); }
      else if (ev.k === 'green') { greenAt = now(); banner('עכשיו אתה גדול מהשיירה הגדולה!', { size: 26, dur: 2600, delay: 300 }); sfx('fanfare-small'); haptic(40); }
      else if (ev.k === 'absorb') {
        const c = W.bots.find((b) => b.id === ev.id);
        if (c) { bodyOf(W, c); const tail = me.len; for (let i = 0; i < c.len; i++) sucks.push({ x: c.bx[i], y: c.by[i], ang: c.ang, cloth: clothOf(c), t0: now() + i * 80, to: tail - c.len + i, big: c.kind === 'boss' }); }
        floater('+' + ev.lvl, ev.x, ev.y, { size: 22, col: '#B8FF9A', dur: 1100 });
        const p = toScreen(ev.x, ev.y); puff(p.x, p.y, 16, 'rgba(230,205,160,0.8)', { v: 2.2, size: 8, life: 900, g: -0.01 });
        sfx('camel'); haptic(30);
      } else if (ev.k === 'chain') { banner(CHAIN[Math.min(3, ev.n)] || 'ציד משולש!', { size: ev.n >= 3 ? 40 : 34, dur: ev.n >= 3 ? 1800 : 1400 }); sfx(ev.n >= 3 ? 'combo3' : 'combo'); haptic(ev.n >= 3 ? 60 : 35); if (ev.n >= 3) for (let k = 0; k < 24; k++) puff(Math.random() * Wd, Math.random() * Hd * 0.6, 2, ['#FFE27A', '#FFFFFF'], { kind: 'spark', v: 1.2, size: 3, life: 900 }); }
      else if (ev.k === 'bump') { const p = toScreen(ev.x, ev.y); puff(p.x, p.y, 10, 'rgba(240,225,190,0.85)', { v: 2, size: 6, life: 600 }); sfx('thud'); haptic(20); shake = { t: now(), a: 4 }; }
      else if (ev.k === 'hurt') { hurtAt = now(); heartAt = now(); hitMarks.push({ x: ev.x, y: ev.y, t0: now() }); shake = { t: now(), a: 10 }; sfx('crack'); haptic(80); const p = toScreen(ev.x, ev.y); puff(p.x, p.y, 18, 'rgba(226,206,160,0.8)', { v: 2.6, size: 8, life: 900 }); }
      else if (ev.k === 'boost') { sfx('whoosh'); haptic(14); }
      else if (ev.k === 'alert') sfx('alert');
      else if (ev.k === 'win') startFinale('win');
      else if (ev.k === 'fail') startFinale('fail');
    }
    function clothOf(c) { return c.kind === 'boss' ? BOSS_CLOTH : CLOTH[(parseInt(String(c.id).slice(1), 10) || 0) % CLOTH.length]; }

    function startFinale(kind) {
      if (over) return;
      over = kind; joy = null;
      const t = now(), g2 = gradeOf(W);
      finale = { kind, t0: t + (kind === 'win' ? 900 : 500), grade: g2 };
      if (kind === 'win') {
        setTimeout(() => { if (!alive) return; sfx('fanfare'); haptic(60); for (let k = 0; k < (REDUCED ? 6 : 50); k++) setTimeout(() => { if (alive) puff(Math.random() * Wd, Math.random() * Hd * 0.7, 3, ['#FFE27A', '#F2A81D', '#C8553D', '#8FD0FF', '#FFFFFF'], { kind: 'spice', v: 1.6, size: 3.4, g: 0.03, life: 1300 }); }, k * 28); }, 900);
        if (g2 === 'perfect') setTimeout(() => { if (alive && finale) { finale.flash = now(); sfx('perfect'); haptic(90); } }, 1500);
        finale.end = t + (g2 === 'perfect' ? 4200 : 3000);
      } else { sfx('fail'); haptic(70); finale.end = t + 2400; }
      setTimeout(finish, finale.end - t);
    }
    function finish() { if (!alive) return; const out = over === 'win' ? 'win' : over === 'fail' ? 'fail' : 'quit'; cleanup(); resolve({ outcome: out, W, shown }); }
    function cleanup() {
      alive = false; cancelAnimationFrame(raf);
      removeEventListener('resize', onResize); removeEventListener('keydown', onKey); removeEventListener('keyup', onKey);
      try { root.removeChild(wrap); } catch (e) { /* gone */ }
      if (root.__shayara) delete root.__shayara;
    }
    function restart() {   // "שוב" resets everything to the level's data (§4.11 יג)
      W = makeWorld(L); joy = null; keyDir = null; lastQ = null; over = null; finale = null; acc = 0; moved = false;
      P = []; floaters = []; banners = []; sucks = []; rings = []; hitMarks = []; popLvl = 0; greenAt = 0; hurtAt = -1e9; heartAt = -1e9; startAt = 0;
      layout(); intro = { t0: now() }; startAt = now();
    }

    // ── input: the floating joystick (left 55%), the "רוח" button, the keys
    const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    function onDown(e) {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      if (paused || cardOpen || !alive) return;
      if (over) { if (finale && now() > finale.t0 + 700) finishEarly(); return; }
      const p = pt(e);
      if (p.x > Wd * JOY_SIDE || joy) return;
      e.preventDefault();
      // the ring appears where the thumb lands, kept clear of the goal board, the hearts and the screen's edges
      const top = (board().y + BOARD_H + 40) * U + JOY_R, bx = Math.max(JOY_R + 4, p.x), by = Math.min(Hd - JOY_R - 4, Math.max(top, p.y));
      joy = { id: e.pointerId, bx, by, fx: bx, fy: by, ox: bx - p.x, oy: by - p.y };   // (a moved ring keeps the thumb's offset)
      try { wrap.setPointerCapture(e.pointerId); } catch (er) { /* synthetic */ }
    }
    function onMove(e) {
      if (!joy || e.pointerId !== joy.id) return;
      const p0 = pt(e), p = { x: p0.x + joy.ox, y: p0.y + joy.oy }; joy.fx = p.x; joy.fy = p.y;
      const dx = p.x - joy.bx, dy = p.y - joy.by, d = hyp(dx, dy);
      if (d > JOY_R) { joy.bx = p.x - (dx / d) * JOY_R; joy.by = p.y - (dy / d) * JOY_R; }   // the base follows the finger
      e.preventDefault();
    }
    function onUp(e) { if (joy && e.pointerId === joy.id) joy = null; }   // the caravan goes straight on
    wrap.addEventListener('pointerdown', onDown);
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerup', onUp);
    wrap.addEventListener('pointercancel', onUp);
    function pressBoost(e) { if (e) { e.preventDefault(); e.stopPropagation(); } if (paused || cardOpen || over) return; if (W.jugs > 0 && W.boostD <= 0) input(W, { boost: true }); else { sfx('no'); haptic(8); } }
    boostBtn.addEventListener('pointerdown', pressBoost);
    function onKey(e) {
      const k = e.key, down = e.type === 'keydown';
      if ([' ', 'Spacebar'].includes(k)) { if (down && !e.repeat) pressBoost(); e.preventDefault(); return; }
      const map = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', a: 'l', d: 'r', w: 'u', s: 'd' };
      if (!map[k]) return; keys[map[k]] = down; e.preventDefault();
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

    /** the wanted direction of this frame → an input when its quantized value changes (the dead zone keeps the last one) */
    function steer() {
      let a = null;
      if (joy) { const dx = joy.fx - joy.bx, dy = joy.fy - joy.by; if (hyp(dx, dy) >= DEAD) a = Math.atan2(dy, dx); }
      else if (keyDir != null) a = keyDir;
      if (a == null) return;
      const q = quantDir(a);
      if (q !== lastQ) { lastQ = q; input(W, { dir: q }); moved = true; }
    }

    // ── the "new" cards (§4.2)
    function showCards(list, done) {
      if (!list.length) { done(); return; }
      const k = list[0]; cardOpen = true; shown.push('shayara:' + k);
      const C = CARDS[k];
      cardOv.innerHTML = `<div class="sy-card"><span class="sy-new">חדש!</span><canvas width="${Math.round(150 * dpr)}" height="${Math.round(64 * dpr)}" style="width:150px;height:64px"></canvas><h2>${esc(C.name)}</h2><p>${esc(C.line)}</p><button type="button" class="sy-btn go" data-a="ok">הבנתי!</button></div>`;
      const c2 = cardOv.querySelector('canvas'), q = c2.getContext('2d'); q.scale(dpr, dpr);
      q.fillStyle = '#E7C88F'; q.fillRect(0, 0, 150, 64);
      q.save(); q.translate(75, 34); q.scale(22, 22);
      if (k === 'rocks') { drawRock(q, -1.4, 0, 1, 3); drawRock(q, 1.6, 0.1, 0.9, 5); drawCamel(q, 0.1, 0.2, -1.4, { lead: true, cloth: ME_CLOTH }); }
      else if (k === 'boost') { q.scale(1.7, 1.7); drawJug(q, -0.9, 0); drawJug(q, 0, 0); drawJug(q, 0.9, 0); }
      else { const cl = k === 'E' ? BOSS_CLOTH : CLOTH[0]; for (let i = 3; i >= 0; i--) drawCamel(q, 1.4 - i * 0.95, 0.3, 0, { lead: i === 0, cloth: cl, big: k === 'E' }); if (k === 'G') drawBundle(q, 2.4, 0.3); }
      q.restore();
      if (k !== 'boost' && k !== 'rocks') drawTag(q, 106, 14, k === 'E' ? 19 : 9, TAG.red, { size: 22 });
      if (k === 'H') { q.font = `900 20px ${FONT}`; q.fillStyle = '#D8342A'; q.textAlign = 'center'; q.fillText('!', 128, 20); }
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

    function drawCaravan(c, t, o = {}) {
      bodyOf(W, c);
      const ghost = o.me && W.ghost > 0, flash = o.danger ? 0.5 + 0.5 * Math.sin(t / 70) : 0;
      const cloth = o.me ? ME_CLOTH : clothOf(c);
      g.save(); if (ghost) g.globalAlpha = 0.45 + 0.1 * Math.sin(t / 90);
      if (o.me) for (let i = c.len - 1; i >= 0; i--) {   // the gold outline and glow under every camel of yours (colour alone is not enough)
        const nx = i > 0 ? c.bx[i - 1] : c.bx[i] + Math.cos(c.ang), ny = i > 0 ? c.by[i - 1] : c.by[i] + Math.sin(c.ang);
        drawGlow(g, c.bx[i], c.by[i], i > 0 ? Math.atan2(ny - c.by[i], nx - c.bx[i]) : c.ang, t);
      }
      for (let i = c.len - 1; i >= 0; i--) {
        const x = c.bx[i], y = c.by[i];
        const nx = i > 0 ? c.bx[i - 1] : x + Math.cos(c.ang), ny = i > 0 ? c.by[i - 1] : y + Math.sin(c.ang);
        const a = i > 0 ? Math.atan2(ny - y, nx - x) : c.ang;
        if (i > 0) { g.strokeStyle = 'rgba(90,60,30,0.55)'; g.lineWidth = 0.05; g.beginPath(); g.moveTo(x + Math.cos(a) * 0.45, y + Math.sin(a) * 0.45); g.lineTo(nx - Math.cos(a) * 0.5, ny - Math.sin(a) * 0.5); g.stroke(); }
        drawCamel(g, x, y, a, { lead: i === 0, cloth, me: !!o.me, big: c.kind === 'boss', step: (c.D * 1.3 + i * 0.37) % 1, flash: flash * (o.me ? 1 : 0) });
      }
      g.restore();
    }

    function drawWorld(t) {
      const s = cam.s, x0 = cam.cx - Wd / 2 / s - 1, x1 = cam.cx + Wd / 2 / s + 1, y0 = cam.cy - Hd / 2 / s - 1, y1 = cam.cy + Hd / 2 / s + 1;
      g.save(); g.translate(Wd / 2, Hd / 2); g.scale(s, s); g.translate(-cam.cx, -cam.cy);
      paintSand(g, x0, y0, x1, y1, W.arena[0], W.arena[1]);
      if (L.boss) drawOasis(g, L.boss.at[0], L.boss.at[1], W.green, t);
      W.rocks.forEach((k, i) => drawRock(g, k.x, k.y, k.r, i + 1));
      for (const f of W.food) if (f.on) drawBundle(g, f.x, f.y, t, f.i);
      for (const j of W.jugsOn) if (j.on) drawJug(g, j.x, j.y, t);
      const my = mine(W), me = bodyOf(W, W.me);
      // danger: a bigger head within 2.5 of any part of mine (§4.2)
      let danger = false;
      for (const c of W.bots) if (c.on && c.lvl > my && W.ghost <= 0) for (let j = 0; j < me.len && !danger; j++) if (hyp(c.x - me.bx[j], c.y - me.by[j]) < 2.5) danger = true;
      for (const c of W.bots) if (c.on) drawCaravan(c, t);
      drawCaravan(W.me, t, { me: true, danger });
      // the camels that join, flying to my tail one by one (80 ms each)
      for (let k = sucks.length - 1; k >= 0; k--) {
        const q = sucks[k], f = (t - q.t0) / 420; if (f < 0) { drawCamel(g, q.x, q.y, q.ang, { cloth: q.cloth, big: q.big }); continue; }
        if (f >= 1) { sucks.splice(k, 1); continue; }
        const i = Math.max(1, Math.min(me.len - 1, q.to)), tx = me.bx[i], ty = me.by[i], e = ease(f);
        g.save(); g.globalAlpha = 1 - f * 0.7; drawCamel(g, q.x + (tx - q.x) * e, q.y + (ty - q.y) * e - Math.sin(f * Math.PI) * 0.8, q.ang, { cloth: q.cloth, big: q.big }); g.restore();
      }
      // the nearest caravan to join (a soft green pulse) and the nearest danger (a red pulse): one of each, no more
      const fo = focusOf(W), pulse = 0.5 + 0.5 * Math.sin(t / 180);
      if (fo.danger) { const c = fo.danger; g.save(); g.strokeStyle = `rgba(226,52,40,${0.55 + 0.35 * pulse})`; g.lineWidth = 0.13; g.beginPath(); g.arc(c.x, c.y, 0.95 + 0.25 * pulse, 0, TAU); g.stroke(); g.restore(); }
      if (fo.prey && fo.prey.id !== W.chain.mark) {
        const c = fo.prey; g.save(); g.strokeStyle = `rgba(90,220,90,${0.45 + 0.35 * pulse})`; g.lineWidth = 0.11; g.beginPath(); g.arc(c.x, c.y, 0.85 + 0.2 * pulse, 0, TAU); g.stroke();
        // a small beam from your head toward it when it is far or near the screen's edge
        const p = toScreen(c.x, c.y), edge = p.x < Wd * 0.12 || p.x > Wd * 0.88 || p.y < Hd * 0.15 || p.y > Hd * 0.85, d = hyp(c.x - W.me.x, c.y - W.me.y);
        if (edge || d > 9) {
          const a = Math.atan2(c.y - W.me.y, c.x - W.me.x), r0 = 1.3, r1 = 2.3;
          g.translate(W.me.x, W.me.y); g.rotate(a);
          g.fillStyle = lin(g, r0, 0, r1, 0, [[0, 'rgba(90,220,90,0)'], [1, `rgba(90,220,90,${0.55 + 0.3 * pulse})`]]);
          g.beginPath(); g.moveTo(r0, -0.12); g.lineTo(r1, -0.12); g.lineTo(r1, 0.12); g.lineTo(r0, 0.12); g.closePath(); g.fill();
          g.fillStyle = `rgba(90,220,90,${0.7 + 0.3 * pulse})`; g.beginPath(); g.moveTo(r1 + 0.45, 0); g.lineTo(r1, -0.3); g.lineTo(r1, 0.3); g.closePath(); g.fill();
        }
        g.restore();
      }
      // the hunt chain's gold ring (§4.11 ב)
      if (W.chain.mark) { const c = W.bots.find((b) => b.id === W.chain.mark); if (c && c.on) { g.save(); g.strokeStyle = '#FFD24A'; g.lineWidth = 0.12; g.setLineDash([0.3, 0.2]); g.lineDashOffset = -t / 200; g.beginPath(); g.arc(c.x, c.y, 1.0 + 0.1 * Math.sin(t / 150), 0, TAU); g.stroke(); g.restore(); } }
      // the gold ring of a level up, and the circle where a hit was (§4.4 הוגנות)
      for (const r of rings) { const q = (t - r.t0) / 600; if (q > 1) continue; g.save(); g.globalAlpha = 1 - q; g.strokeStyle = '#FFD24A'; g.lineWidth = 0.15 * (1 - q) + 0.03; g.beginPath(); g.arc(W.me.x, W.me.y, 0.6 + q * 1.6, 0, TAU); g.stroke(); g.restore(); }
      rings = rings.filter((r) => t - r.t0 < 600);
      for (const h of hitMarks) { const q = (t - h.t0) / 700; if (q > 1) continue; g.save(); g.globalAlpha = 1 - q; g.strokeStyle = '#FFFFFF'; g.lineWidth = 0.1; g.beginPath(); g.arc(h.x, h.y, 0.45 + q * 0.5, 0, TAU); g.stroke(); g.strokeStyle = '#D8342A'; g.lineWidth = 0.06; g.beginPath(); g.arc(h.x, h.y, 0.3, 0, TAU); g.stroke(); g.restore(); }
      hitMarks = hitMarks.filter((h) => t - h.t0 < 700);
      g.restore();
      // tags over the heads, "!" over a hunter about to chase, panic over a small one that runs (CSS px)
      for (const c of W.bots) {
        if (!c.on) continue;
        const p = toScreen(c.x, c.y); if (p.x < -30 || p.y < -30 || p.x > Wd + 30 || p.y > Hd + 30) continue;
        const col = c.st === 'rest' && c.lvl > my ? '#B0645E' : tagColour(c.lvl, my);
        drawTag(g, p.x, p.y - 0.95 * cam.s - 6, c.lvl, c.kind === 'boss' && W.green ? TAG.gold : col, { crown: c.kind === 'boss', size: TAG_PX });
        if (c.st === 'alert' || c.st === 'hunt') { const b = c.st === 'alert' ? 1 + 0.25 * Math.sin(t / 50) : 1; text('!', p.x + 19, p.y - 0.95 * cam.s - 12, 24 * b, '#FF3A2A', 900, 'center', FONT, 'ltr', 4); }
        if (c.st === 'flee') { text('!', p.x + 16, p.y - 0.95 * cam.s - 10, 14, '#FFFFFF', 900, 'center', FONT, 'ltr', 3); if (Math.random() < 0.3) puff(p.x - Math.cos(c.ang) * 12, p.y - Math.sin(c.ang) * 12, 1, 'rgba(230,205,160,0.7)', { v: 0.6, size: 5, life: 500 }); }
      }
      const mp = toScreen(W.me.x, W.me.y);
      drawTag(g, mp.x, mp.y - 0.95 * cam.s - 6, my, '#2F6FB5', { size: TAG_PX + 2, pop: popLvl ? Math.max(0, 1 - (t - popLvl) / 350) : 0 });
      // "אתה": a pointer over your head for the first 3 s of the level and after every lost heart
      const since = Math.min(startAt ? t - startAt : 1e9, t - hurtAt);
      if (since >= 0 && since < YOU_MS && !over) {
        const a = since > YOU_MS - 400 ? (YOU_MS - since) / 400 : 1, bob = Math.sin(t / 160) * 4, py = mp.y - 0.95 * cam.s - 6 - TAG_PX - 22 + bob;
        g.save(); g.globalAlpha = a;
        chip(mp.x - 26, py - 15, 52, 26, '#FFD24A', 13); g.strokeStyle = '#5A2A00'; g.lineWidth = 2; g.beginPath(); g.roundRect(mp.x - 26, py - 15, 52, 26, 13); g.stroke();
        g.fillStyle = '#FFD24A'; g.beginPath(); g.moveTo(mp.x - 8, py + 10); g.lineTo(mp.x + 8, py + 10); g.lineTo(mp.x, py + 20); g.closePath(); g.fill(); g.stroke();
        text('אתה', mp.x, py - 1, 16, '#3A1E00', 900, 'center', FONT, 'rtl');
        g.restore();
      }
    }

    function drawHud(t) {
      g.save(); g.scale(U, U);
      const VW = Wd / U, VH = Hd / U, b = board(), my = mine(W), B = L.boss.lvl;
      // the goal board
      g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 8; chip(b.x, b.y, b.w, b.h, 'rgba(40,24,8,0.82)', 16); g.restore();
      g.strokeStyle = W.green ? '#FFD24A' : 'rgba(255,214,120,0.45)'; g.lineWidth = W.green ? 2 : 1; g.beginPath(); g.roundRect(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1, 16); g.stroke();
      const line = W.green ? `הרמה שלך: ${my}  ·  לכו לשיירה הגדולה!` : `הרמה שלך: ${my}  ←  השיירה הגדולה: ${B}`;
      g.save(); g.beginPath(); g.rect(b.x + 6, b.y, b.w - 12, b.h); g.clip();
      g.font = `900 17px ${FONT}`; const fs = Math.min(17, (17 * (b.w - 20)) / Math.max(1, g.measureText(line).width));
      text(line, b.x + b.w / 2, b.y + 19, fs, W.green ? '#FFE27A' : '#FFF6E0', 900);
      g.restore();
      // the XP bar to the next level
      const xpIn = W.xp - 3 * (my - 1), bx = b.x + 16, bw = b.w - 32, by = b.y + 36;
      chip(bx, by, bw, 10, 'rgba(255,255,255,0.18)', 5);
      chip(bx + bw * (1 - xpIn / 3), by, bw * (xpIn / 3), 10, lin(g, 0, by, 0, by + 10, [[0, '#FFF1A8'], [1, '#F2A81D']]), 5);   // fills from the right (RTL)
      for (let k = 1; k < 3; k++) { g.fillStyle = 'rgba(40,24,8,0.7)'; g.fillRect(bx + (bw * k) / 3 - 1, by, 2, 10); }
      // the hearts
      for (let k = 0; k < 3; k++) {
        const hx = VW / 2 + (k - 1) * 34, hy = b.y + b.h + 18, full = k < W.lives;
        const lost = !full && k === W.lives && t - heartAt < 700 ? 1 - (t - heartAt) / 700 : 0;
        g.save(); if (lost) { g.translate(hx, hy); g.scale(1 + lost * 0.5, 1 + lost * 0.5); g.translate(-hx, -hy); }
        drawHeart(g, hx, hy, HEART, full || lost > 0.5, lost > 0 ? 1 : 0); g.restore();
      }
      // the points "perfect" asks for (levels 1–8), beside the hearts
      if (L.pxp) { const got = W.xp >= L.pxp; text(`${got ? '✓ ' : ''}נקודות ${Math.min(W.xp, L.pxp)}/${L.pxp}`, VW / 2 - 104, b.y + b.h + 18, 14, got ? '#B8FF9A' : '#FFF6E0', 800, 'center', FONT, 'rtl', 4); }
      // the hunt chain "perfect" asks for (review round 3), on the hearts' other side
      if (L.pch) { const got = W.maxChain >= L.pch; text(`${got ? '✓ ' : ''}${huntName(L.pch)}`, VW / 2 + 104, b.y + b.h + 18, 14, got ? '#B8FF9A' : '#FFF6E0', 800, 'center', FONT, 'rtl', 4); }
      // the jugs on the button
      if (hasJugs) { boostBtn.querySelector('b').textContent = `${W.jugs}/${JUGS_MAX}`; boostBtn.classList.toggle('off', W.jugs === 0 && W.boostD <= 0); boostBtn.classList.toggle('on', W.boostD > 0); }
      // the mini-map
      const m = mapR(), sx = m.w / W.arena[0], sy = m.h / W.arena[1], ms = Math.min(sx, sy), mw = W.arena[0] * ms, mh = W.arena[1] * ms, mx = m.x + (m.w - mw) / 2, my0 = m.y + (m.h - mh) / 2;
      chip(m.x - 3, m.y - 3, m.w + 6, m.h + 6, 'rgba(40,24,8,0.78)', 8);
      g.fillStyle = '#E2C08A'; g.fillRect(mx, my0, mw, mh);
      g.fillStyle = 'rgba(120,90,50,0.8)'; for (const k of W.rocks) { g.beginPath(); g.arc(mx + k.x * ms, my0 + k.y * ms, Math.max(1.2, k.r * ms), 0, TAU); g.fill(); }
      g.fillStyle = '#F2B21D'; for (const f of W.food) if (f.on) g.fillRect(mx + f.x * ms - 0.8, my0 + f.y * ms - 0.8, 1.6, 1.6);
      g.fillStyle = '#4FB0F0'; for (const j of W.jugsOn) if (j.on) g.fillRect(mx + j.x * ms - 1.2, my0 + j.y * ms - 1.2, 2.4, 2.4);
      for (const c of W.bots) {
        if (!c.on) continue;
        if (c.kind === 'boss') { drawMiniCrown(mx + c.x * ms, my0 + c.y * ms, W.green); continue; }
        g.fillStyle = tagColour(c.lvl, my); g.strokeStyle = 'rgba(40,20,4,0.7)'; g.lineWidth = 0.8; g.beginPath(); g.arc(mx + c.x * ms, my0 + c.y * ms, 3.2, 0, TAU); g.fill(); g.stroke();
      }
      g.fillStyle = '#FFD24A'; g.strokeStyle = '#3A1E00'; g.lineWidth = 1.4; g.beginPath(); g.arc(mx + W.me.x * ms, my0 + W.me.y * ms, 4.2, 0, TAU); g.fill(); g.stroke();   // you: a gold dot
      // the view's frame on the map
      g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 0.8; g.strokeRect(mx + (cam.cx - Wd / 2 / cam.s) * ms, my0 + (cam.cy - Hd / 2 / cam.s) * ms, (Wd / cam.s) * ms, (Hd / cam.s) * ms);
      g.restore();
      // edge arrows (CSS px, not scaled by U for their position)
      let nSmall = 0;
      for (const { c, boss, small } of arrowsOf(W)) {
        const p = toScreen(c.x, c.y);
        if (p.x > 0 && p.y > 0 && p.x < Wd && p.y < Hd) continue;
        if (small && nSmall++ >= SMALL_ARROWS) continue;
        const a = Math.atan2(p.y - Hd / 2, p.x - Wd / 2), m2 = 30 * U;
        const kx = (Wd / 2 - m2) / Math.max(1e-6, Math.abs(Math.cos(a))), ky = (Hd / 2 - m2) / Math.max(1e-6, Math.abs(Math.sin(a))), k = Math.min(kx, ky);
        let ax = Wd / 2 + Math.cos(a) * k, ay = Hd / 2 + Math.sin(a) * k;
        ay = Math.max((b.y + b.h + 44) * U, ay);   // never over the goal board and the hearts
        const col = boss ? (W.green ? '#FFD24A' : '#D8342A') : small ? '#3FAE3A' : '#D8342A';
        g.save(); g.translate(ax, ay); g.rotate(a);
        g.fillStyle = col; g.strokeStyle = '#FFFFFF'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(24 * U, 0); g.lineTo(8 * U, -11 * U); g.lineTo(8 * U, 11 * U); g.closePath(); g.fill(); g.stroke();
        g.restore();
        drawTag(g, ax, ay, c.lvl, boss && W.green ? TAG.gold : small ? TAG.green : TAG.red, { size: 24 * U, crown: boss });
      }
      // the joystick
      if (joy) {
        g.save();   // a faint ring and a soft knob: it shows where the thumb is without hiding the sand
        g.fillStyle = 'rgba(40,24,8,0.08)'; g.strokeStyle = 'rgba(255,246,224,0.38)'; g.lineWidth = 2; g.beginPath(); g.arc(joy.bx, joy.by, JOY_R, 0, TAU); g.fill(); g.stroke();
        const kx = joy.bx + Math.max(-JOY_R, Math.min(JOY_R, joy.fx - joy.bx)), ky = joy.by + Math.max(-JOY_R, Math.min(JOY_R, joy.fy - joy.by));
        g.globalAlpha = 0.5; g.fillStyle = rad(g, kx - 6, ky - 6, 2, 26, [[0, '#FFFFFF'], [1, '#E2A93A']]); g.beginPath(); g.arc(kx, ky, 20, 0, TAU); g.fill();
        g.restore();
      } else if (!moved && !over && !intro) {   // the first hint: where the thumb goes
        const hx = Wd * 0.22, hy = Hd * 0.68, w2 = Math.sin(t / 300) * 14;
        g.save(); g.globalAlpha = 0.7; g.strokeStyle = 'rgba(255,246,224,0.9)'; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.arc(hx, hy, JOY_R, 0, TAU); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#FFF6E0'; g.beginPath(); g.arc(hx + w2, hy, 22, 0, TAU); g.fill(); g.restore();
        text('גררו כאן כדי לנווט', hx, hy + JOY_R + 18, 15, '#FFF6E0', 800, 'center', FONT, 'rtl', 4);
      }
    }
    function drawMiniCrown(x, y, green) { g.fillStyle = green ? '#FFD24A' : '#D8342A'; g.strokeStyle = '#2A1404'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - 5, y + 3); g.lineTo(x - 5, y - 3); g.lineTo(x - 2, y); g.lineTo(x, y - 5); g.lineTo(x + 2, y); g.lineTo(x + 5, y - 3); g.lineTo(x + 5, y + 3); g.closePath(); g.fill(); g.stroke(); }

    function drawFx(t) {
      for (let k = P.length - 1; k >= 0; k--) {
        const p = P[k], q = (t - p.t0) / p.life; if (q >= 1) { P.splice(k, 1); continue; }
        p.vy += p.g; p.x += p.vx; p.y += p.vy;
        g.globalAlpha = 1 - q; g.fillStyle = p.col;
        if (p.kind === 'spark' || p.kind === 'spice') { g.beginPath(); g.arc(p.x, p.y, p.size * (1 - q * 0.5), 0, TAU); g.fill(); }
        else { g.beginPath(); g.arc(p.x, p.y, p.size * (1 + q * 1.5), 0, TAU); g.fill(); }
      }
      g.globalAlpha = 1;
      for (let k = floaters.length - 1; k >= 0; k--) {
        const f = floaters[k], q = (t - f.t0) / f.dur; if (q >= 1) { floaters.splice(k, 1); continue; }
        const p = toScreen(f.wx, f.wy); g.save(); g.globalAlpha = q > 0.7 ? (1 - q) / 0.3 : 1; text(f.text, p.x, p.y - 30 * ease(q) - 10, f.size, f.col, 900, 'center', FONT, 'rtl', 4); g.restore();
      }
      for (let k = banners.length - 1; k >= 0; k--) {
        const bn = banners[k], q = (t - bn.t0) / bn.dur; if (q < 0) continue; if (q >= 1) { banners.splice(k, 1); continue; }
        const sc = q < 0.12 ? 0.6 + 0.4 * ease(q / 0.12) : 1, a = q > 0.8 ? (1 - q) / 0.2 : 1;
        g.save(); g.globalAlpha = a; g.translate(Wd / 2, bn.y + 20 * U); g.scale(sc * U, sc * U);
        g.font = `900 ${bn.size}px ${SERIF}`; const w = g.measureText(bn.text).width, f2 = Math.min(1, (Wd / U - 40) / Math.max(1, w)); g.scale(f2, f2);
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.lineWidth = 6; g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(bn.text, 0, 0);
        g.fillStyle = Array.isArray(bn.col) ? lin(g, 0, -bn.size / 2, 0, bn.size / 2, bn.col) : bn.col; g.fillText(bn.text, 0, 0); g.restore();
      }
      if (t - hurtAt < 260) { g.save(); g.globalAlpha = 0.35 * (1 - (t - hurtAt) / 260); g.fillStyle = '#C8201A'; g.fillRect(0, 0, Wd, Hd); g.restore(); }
      if (intro) {
        const q = (t - intro.t0) / 2600; if (q > 1) intro = null;
        else {
          const a = q < 0.12 ? q / 0.12 : q > 0.85 ? (1 - q) / 0.15 : 1;
          g.save(); g.globalAlpha = a;
          const cy = Hd * 0.5, hh = 86, ww = Math.min(Wd - 40, 560);
          chip((Wd - ww) / 2, cy - hh / 2, ww, hh, 'rgba(20,12,4,0.7)', 18);
          g.font = `900 26px ${SERIF}`; const f1 = Math.min(26, (26 * (ww - 30)) / Math.max(1, g.measureText(title).width));
          text(title, Wd / 2, cy - 14, f1, '#FFE27A', 900, 'center', SERIF, 'rtl', 5);
          const gl = goalLine(L) + (perfectLine(L) ? ` · ${perfectLine(L)}` : ''); g.font = `800 15px ${FONT}`; const f3 = Math.min(15, (15 * (ww - 30)) / Math.max(1, g.measureText(gl).width));
          text(gl, Wd / 2, cy + 22, Math.max(10.5, f3), '#FFF3D6', 800, 'center');
          g.restore();
        }
      }
      if (finale && t >= finale.t0) {
        const q = Math.min(1, (t - finale.t0) / 420), win = finale.kind === 'win';
        g.save(); g.globalAlpha = q * (win ? 0.62 : 0.66); g.fillStyle = win ? '#1E1000' : '#140C04'; g.fillRect(0, 0, Wd, Hd); g.restore();
        if (win && !REDUCED) { g.save(); g.globalAlpha = (finale.grade === 'perfect' ? 0.32 : 0.2) * q; g.translate(Wd / 2, Hd * 0.42); g.rotate(t / 2400); for (let k = 0; k < 16; k++) { g.rotate(TAU / 16); g.fillStyle = '#FFE7A0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.max(Wd, Hd), -46); g.lineTo(Math.max(Wd, Hd), 46); g.closePath(); g.fill(); } g.restore(); }
        const sz = Math.min(Wd * 0.07, Hd * 0.12) * (0.7 + 0.3 * ease(q));
        {   // review round 2: a panel of its own behind the message, so it stands apart from the world behind it
          const pw = Math.min(Wd - 24, Math.max(sz * 9.5, 360)), ph = sz * (win ? 3.2 : 2.4), px = (Wd - pw) / 2, py = Hd * 0.4 - sz * 0.95;
          g.save(); g.globalAlpha = q; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 24;
          g.fillStyle = lin(g, 0, py, 0, py + ph, [[0, 'rgba(58,32,8,0.94)'], [1, 'rgba(28,14,2,0.96)']]); g.beginPath(); g.roundRect(px, py, pw, ph, 22); g.fill();
          g.shadowBlur = 0; g.strokeStyle = win ? '#FFD24A' : 'rgba(242,232,218,0.6)'; g.lineWidth = 3; g.stroke();
          g.restore();
        }
        const msg = win ? 'השיירה הגדולה הצטרפה!' : 'הלבבות נגמרו';
        const sub = win ? `${{ perfect: 'מושלם! בלי לאבד לב', good: W.lives >= 3 ? `טוב! למושלם: ${[L.pxp && W.xp < L.pxp ? `${L.pxp} נקודות (היו ${W.xp})` : '', L.pch && W.maxChain < L.pch ? huntName(L.pch) : ''].filter(Boolean).join(' ו') || 'עוד קצת'}` : 'טוב! איבדת לב אחד', ok: 'רגיל: צירפת את השיירה הגדולה' }[finale.grade] || ''}` : 'נסו שוב: זה בחינם';
        g.save(); g.globalAlpha = q; g.font = `900 ${sz}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        g.lineWidth = sz * 0.15; g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(msg, Wd / 2, Hd * 0.4);
        g.fillStyle = win ? lin(g, 0, Hd * 0.4 - sz / 2, 0, Hd * 0.4 + sz / 2, GOLD) : '#F2E8DA'; g.fillText(msg, Wd / 2, Hd * 0.4);
        g.font = `800 ${Math.max(15, sz * 0.42)}px ${FONT}`; g.lineWidth = 4; g.strokeText(sub, Wd / 2, Hd * 0.4 + sz * 0.9); g.fillStyle = '#FFF6E0'; g.fillText(sub, Wd / 2, Hd * 0.4 + sz * 0.9);
        if (win) { for (let k = 0; k < 3; k++) drawHeart(g, Wd / 2 + (k - 1) * 40, Hd * 0.4 + sz * 1.8, 32, k < W.lives); }
        g.restore();
        if (finale.flash) {   // the full-screen celebration of "perfect" (§0)
          const fq = (t - finale.flash) / 900;
          if (fq < 1) { g.save(); g.globalAlpha = fq < 0.12 ? fq / 0.12 : 1 - fq; g.fillStyle = rad(g, Wd / 2, Hd * 0.42, 0, Math.max(Wd, Hd) * 0.75, [[0, '#FFFFFF'], [0.3, '#FFF2B0'], [1, 'rgba(255,200,60,0)']]); g.fillRect(0, 0, Wd, Hd); g.restore(); }
          if (fq < 2.5) { g.save(); g.globalAlpha = Math.min(1, fq * 3) * Math.min(1, (2.5 - fq) * 2); const s2 = Math.min(Wd * 0.1, Hd * 0.18) * (1 + 0.06 * Math.sin(t / 120)); g.font = `900 ${s2}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.lineWidth = s2 * 0.14; g.strokeStyle = '#5A2A00'; g.strokeText('מושלם!', Wd / 2, Hd * 0.2); g.fillStyle = lin(g, 0, Hd * 0.2 - s2 / 2, 0, Hd * 0.2 + s2 / 2, GOLD); g.fillText('מושלם!', Wd / 2, Hd * 0.2); g.restore(); }
        }
      }
    }

    function frame() {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const t = now(), dt = Math.min(0.1, (t - last) / 1000); last = t;
      if (!paused && !cardOpen && !over) {
        acc += dt; let n = 0;
        while (acc >= DT && n < 4) { acc -= DT; n++; steer(); for (const ev of stepWorld(W)) onEvent(ev); if (W.over) break; }
        if (n >= 4) acc = 0;
      }
      const topPx = 104 * U, c = cameraOf(W, Wd, Hd, topPx);
      if (!cam) cam = c; else { const k = 0.12; cam = { cx: cam.cx + (c.cx - cam.cx) * k, cy: cam.cy + (c.cy - cam.cy) * k, Wv: cam.Wv + (c.Wv - cam.Wv) * 0.05, s: 0 }; cam.s = Wd / cam.Wv; cam = clampCam(W, cam, Wd, Hd, topPx); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sa = shake.a * Math.max(0, 1 - (t - shake.t) / 300);
      g.save(); if (sa > 0.05 && !REDUCED) g.translate((Math.random() - 0.5) * sa, (Math.random() - 0.5) * sa);
      drawWorld(t);
      g.restore();
      drawHud(t);
      drawFx(t);
    }

    layout();
    root.__shayara = {
      get W() { return W; }, L,
      layout: () => ({ Wd, Hd, U, board: board(), map: mapR(), pause: pauseBtn.getBoundingClientRect(), boost: hasJugs ? boostBtn.getBoundingClientRect() : null, cam: { ...cam } }),
      toScreen: (x, y) => toScreen(x, y),
      get over() { return over; }, get cardOpen() { return cardOpen; }, get paused() { return paused; },
      /** for a robot: steer to angle a (radians), or press "רוח" */
      steer(a) { if (!over) { const q = quantDir(a); lastQ = q; input(W, { dir: q }); moved = true; } },
      boost() { pressBoost(); },
    };
    const list = featuresOf(L).filter((k) => !seen.includes('shayara:' + k));
    raf = requestAnimationFrame(frame);
    showCards(list, () => { intro = { t0: now() }; startAt = now(); sfx('start'); });
  });
}
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
void levelOf; void lenOf; void R_HEAD;
