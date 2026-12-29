/* ── u143 ── migdal/view.js — the screen of "מגדל הנדבכים" (spec gal-2 §3.1, §3.3; the feel of Tricky Towers' trials).
 * One canvas over the whole root: the quarry valley at noon, the narrow rock platform in the middle, the tower, the hanging stone
 * with its beam and shadow; the goal board on the left (180), the queue on the right; DOM buttons: pause (top left),
 * "סובב" (72, bottom left), "הנח" (88, bottom right), "חיזוק" (64, above "הנח").
 *   playMigdal({ root, def, title, intro, cards, sfx, haptic }) → Promise<{ outcome:'won'|'fail'|'quit', game, shown }>
 * The simulation steps at a fixed 1/60 s: the loop gathers real time and runs 0–4 steps a frame; past 4 the gathered time is
 * dropped (a slow device slows the game; it never changes it, §0.3).
 * Touch: the right thumb drags anywhere on the field (the stone follows 1:1 in half-cell jumps); a short tap (≤ 10 px) turns; a
 * fast swipe down (≥ 60 px, vertical > 2× horizontal) drops. "הנח" is grey with a little hourglass until the tower settles.
 * root.__migdal exposes the layout and the game for the test robot (read-only use).
 * The ashlar of src/games/stack.js (gradient, a drafted margin around a flat boss, two tones) is COPIED here (§3.10), richer. */
import { orient, CELL } from './shapes.js';
import { leftRange, rectsAt, snap12, makeGame, perfectLine, CALM_N } from './model.js';
import { MODE_HE } from './levels.js';

const now = () => (globalThis.performance ? performance.now() : Date.now());
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const FONT = '"Heebo","Assistant",system-ui,sans-serif', SERIF = '"Frank Ruhl Libre","Heebo",serif';
const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
const rad = (g, x, y, r0, r1, stops) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
const GOLD = [[0, '#FFF6C8'], [0.28, '#FFD75E'], [0.6, '#D89A1E'], [0.85, '#9A6410'], [1, '#FFE08A']];
// the stone's tones (light, mid, dark) by shape; hazards override
const TONE = {
  I: ['#FFF4D6', '#E8CF98', '#A9894E'], O: ['#FBE2CC', '#DDA584', '#93603F'], T: ['#FFF1B0', '#E2C25C', '#937020'],
  S: ['#E6F0F6', '#A9C3D6', '#557892'], Z: ['#EEF0DC', '#C3C69A', '#76794A'], L: ['#FBE6C0', '#E0B470', '#9A6A2C'], J: ['#F6EEE2', '#CDBDA6', '#857560'],
};
const SLIP_TONE = ['#FFFFFF', '#E4ECF2', '#9FB2C2'], HEAVY_TONE = ['#8E8E96', '#55555E', '#26262C'];

const CSS = `
.mg-wrap{position:absolute;inset:0;overflow:hidden;background:#8FB8DC;touch-action:none;-webkit-user-select:none;user-select:none;direction:rtl;font-family:${FONT}}
.mg-cv{position:absolute;left:0;top:0;display:block}
.mg-b{position:absolute;border:0;padding:0;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;font-family:${FONT};
 display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:50%;transition:transform .12s cubic-bezier(.3,1.6,.5,1),filter .15s,opacity .2s;z-index:3}
.mg-b:active,.mg-b.on{transform:scale(.93)}
.mg-pause{left:10px;top:10px;width:48px;height:48px;background:radial-gradient(circle at 35% 30%,#FFF1C4,#E2A93A 60%,#9A6412);box-shadow:0 3px 0 #6E4708,0 6px 14px rgba(0,0,0,.45);color:#3A2304;font:900 17px/48px ${FONT}}
.mg-rot{left:14px;bottom:14px;width:72px;height:72px;background:radial-gradient(circle at 35% 28%,#D8F0FF,#5AA9E6 50%,#1D4F80);border:3px solid #E8F6FF;box-shadow:0 5px 0 #123A6A,0 9px 18px rgba(0,0,0,.45);color:#fff}
.mg-rot svg{width:34px;height:34px;filter:drop-shadow(0 2px 1px rgba(0,0,0,.4))}
.mg-rot span,.mg-drop span,.mg-help span{font-weight:900;font-size:12px;line-height:1;margin-top:1px;text-shadow:0 1px 2px rgba(0,0,0,.45)}
.mg-rot.lock{filter:grayscale(.7) brightness(.85)}
.mg-rot.blink{animation:mg-blink .5s 2}
@keyframes mg-blink{50%{filter:brightness(1.6);transform:scale(1.08)}}
.mg-drop{right:14px;bottom:14px;width:88px;height:88px;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);border:3px solid #FFF6DE;box-shadow:0 6px 0 #8A5208,0 10px 20px rgba(0,0,0,.45);color:#3A2304}
.mg-drop svg{width:40px;height:40px}
.mg-drop span{color:#3A2304;text-shadow:0 1px 0 rgba(255,255,255,.6);font-size:14px}
.mg-drop.wait{background:radial-gradient(circle at 35% 28%,#F2F2F2,#BDBDBD 50%,#7A7A7A);border-color:#E6E6E6;box-shadow:0 6px 0 #4E4E4E,0 10px 20px rgba(0,0,0,.35);color:#4A4A4A}
.mg-drop.wait span{color:#4A4A4A}
.mg-drop .hg{display:none}.mg-drop.wait .hg{display:block}.mg-drop.wait .ar{display:none}
.mg-drop.ready{animation:mg-ready 1.6s ease-in-out infinite}
.mg-drop.wait span{font-size:calc(12px*var(--bk,1));line-height:1.05;white-space:nowrap;text-align:center;margin-top:2px}
.mg-drop.wait .hg{width:30px;height:30px;animation:mg-hg 1.4s ease-in-out infinite}
@keyframes mg-hg{0%,40%{transform:rotate(0)}60%,100%{transform:rotate(180deg)}}
.mg-drop.pop{animation:mg-back .42s cubic-bezier(.3,1.7,.5,1)}
@keyframes mg-back{0%{transform:scale(.86);filter:brightness(1.5)}55%{transform:scale(1.12);filter:brightness(1.25)}100%{transform:none;filter:none}}
.mg-rot.gone{display:none}
@keyframes mg-ready{0%,100%{box-shadow:0 6px 0 #8A5208,0 10px 20px rgba(0,0,0,.45),0 0 0 0 rgba(255,220,90,.0)}50%{box-shadow:0 6px 0 #8A5208,0 10px 20px rgba(0,0,0,.45),0 0 0 8px rgba(255,220,90,.35)}}
.mg-help{right:26px;width:64px;height:64px;background:radial-gradient(circle at 35% 28%,#FFFBE8,#F7D774 40%,#B98A1C);border:3px solid #FFF2C0;box-shadow:0 4px 0 #6E5008,0 8px 16px rgba(0,0,0,.4);color:#3A2304}
.mg-help svg{width:28px;height:28px}
.mg-help span{color:#3A2304;text-shadow:none;font-size:11px}
.mg-help i{position:absolute;top:-6px;left:-6px;min-width:24px;height:24px;border-radius:12px;background:radial-gradient(circle at 35% 30%,#8FD0FF,#2F6FB5);color:#fff;font:900 13px/24px ${FONT};font-style:normal;border:2px solid #fff;box-shadow:0 2px 4px rgba(0,0,0,.4)}
.mg-help.off{filter:grayscale(1) brightness(.8);opacity:.55}
.mg-ov{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(14,8,30,.62);z-index:6;backdrop-filter:blur(3px)}
.mg-ov.on{display:flex}
.mg-card{width:min(420px,86vw);max-height:92vh;overflow:auto;padding:16px 22px 18px;border-radius:22px;text-align:center;color:#4A2A08;
 background:linear-gradient(#FFF6E0,#F3DDAE);box-shadow:0 0 0 3px #E2B860,0 14px 40px rgba(0,0,0,.5);animation:mg-pop .3s cubic-bezier(.3,1.6,.5,1)}
@keyframes mg-pop{from{transform:scale(.7);opacity:0}to{transform:none;opacity:1}}
.mg-card .tag{display:inline-block;background:linear-gradient(#FF8A3D,#E0531A);color:#fff;font:900 13px/1 ${FONT};padding:5px 12px;border-radius:999px;margin-bottom:6px;box-shadow:0 2px 0 #8A2A08}
.mg-card h2{margin:0 0 4px;font:900 24px/1.2 ${SERIF}}
.mg-card p{margin:0 0 10px;font:600 15px/1.45 ${FONT};color:#6A4818}
.mg-card canvas{display:block;margin:2px auto 6px;border-radius:14px}
.mg-btn{display:block;width:100%;min-height:52px;margin-top:10px;border:0;border-radius:16px;cursor:pointer;font:900 19px ${FONT};touch-action:manipulation}
.mg-btn.go{background:linear-gradient(#FFE27A,#F0A81C);color:#3A2200;box-shadow:0 4px 0 #A8640A}
.mg-btn.out{background:linear-gradient(#F3E9DA,#D8C6AA);color:#5A3A12;box-shadow:0 4px 0 #9C8462}
`;
const ICON_ROT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4a8 8 0 1 1-7.4 5" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><path d="M2.5 4.5 L5 10 L10 7.5" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_DROP = '<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 V17" stroke="#3A2304" stroke-width="3.4" stroke-linecap="round"/><path d="M5.5 11.5 L12 18.5 L18.5 11.5" fill="none" stroke="#3A2304" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 21.5 H19" stroke="#3A2304" stroke-width="2.4" stroke-linecap="round"/></svg>'
  + '<svg class="hg" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3 H17 M7 21 H17 M8 3 C8 9 16 9 16 12 C16 15 8 15 8 21 M16 3 C16 9 8 9 8 12 C8 15 16 15 16 21" fill="none" stroke="#4A4A4A" stroke-width="2" stroke-linecap="round"/><path d="M10 19 L14 19 L12 16 Z" fill="#7A6A4A"/></svg>';
const ICON_HELP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L14.6 8.6 L21.5 9.2 L16.2 13.6 L17.9 20.5 L12 16.8 L6.1 20.5 L7.8 13.6 L2.5 9.2 L9.4 8.6 Z" fill="#FFF6C8" stroke="#8A5A08" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 6 V14 M9 10 H15" stroke="#C77A0A" stroke-width="1.8" stroke-linecap="round"/></svg>';

/* ── the ashlar, copied from src/games/stack.js (gradient, a drafted margin around a flat boss, two tones) and made richer ── */
function ashlarSprite(px, tone, kind) {
  const S = Math.max(8, Math.round(px)), c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d'), [l, m, d] = tone, r = S * 0.1, p = S * 0.025;
  g.fillStyle = lin(g, 0, 0, S * 0.6, S, [[0, l], [0.55, m], [1, d]]);
  g.beginPath(); g.roundRect(p, p, S - 2 * p, S - 2 * p, r); g.fill();
  g.strokeStyle = 'rgba(60,35,10,0.55)'; g.lineWidth = Math.max(1, S * 0.035); g.beginPath(); g.roundRect(p, p, S - 2 * p, S - 2 * p, r); g.stroke();
  // bevel
  g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = Math.max(1, S * 0.04);
  g.beginPath(); g.moveTo(p + r, p + S * 0.04); g.lineTo(S - p - r, p + S * 0.04); g.moveTo(p + S * 0.04, p + r); g.lineTo(p + S * 0.04, S - p - r); g.stroke();
  // the drafted margin around the flat boss
  const b = S * 0.19;
  g.fillStyle = lin(g, b, b, S - b, S - b, [[0, m], [1, l]]); g.globalAlpha = 0.6;
  g.beginPath(); g.roundRect(b, b, S - 2 * b, S - 2 * b, S * 0.06); g.fill(); g.globalAlpha = 1;
  g.strokeStyle = 'rgba(90,55,15,0.32)'; g.lineWidth = Math.max(1, S * 0.025); g.beginPath(); g.roundRect(b, b, S - 2 * b, S - 2 * b, S * 0.06); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.moveTo(b + S * 0.05, b + 0.5); g.lineTo(S - b - S * 0.05, b + 0.5); g.stroke();
  // chisel strokes on the margin
  g.strokeStyle = kind === 'heavy' ? 'rgba(255,255,255,0.12)' : 'rgba(90,60,20,0.18)'; g.lineWidth = Math.max(0.6, S * 0.014);
  for (let x = S * 0.16; x < S * 0.86; x += S * 0.08) { g.beginPath(); g.moveTo(x, S * 0.07); g.lineTo(x + S * 0.012, S * 0.15); g.moveTo(x, S * 0.84); g.lineTo(x + S * 0.012, S * 0.92); g.stroke(); }
  if (kind === 'heavy') { g.fillStyle = 'rgba(255,255,255,0.08)'; for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(S * (0.2 + 0.6 * ((k * 37) % 10) / 10), S * (0.2 + 0.6 * ((k * 53) % 10) / 10), S * 0.03, 0, Math.PI * 2); g.fill(); } }
  if (kind === 'slip') { g.strokeStyle = 'rgba(150,175,200,0.45)'; g.lineWidth = Math.max(1, S * 0.02); g.beginPath(); g.moveTo(S * 0.1, S * 0.65); g.bezierCurveTo(S * 0.35, S * 0.5, S * 0.5, S * 0.8, S * 0.9, S * 0.55); g.stroke(); }
  return c;
}
function artFor(px) {
  const cache = new Map();
  const get = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
  return {
    stone: (key, haz = {}) => get(key + (haz.heavy ? 'h' : haz.slip ? 's' : ''), () => ashlarSprite(px, haz.heavy ? HEAVY_TONE : haz.slip ? SLIP_TONE : TONE[key], haz.heavy ? 'heavy' : haz.slip ? 'slip' : '')),
  };
}

export function playMigdal({ root, def, title = '', intro = '', cards = [], legend = false, sfx = () => {}, haptic = () => {} }) {
  return new Promise((resolve) => {
    const game = makeGame(def), mode = def.mode;
    const wrap = document.createElement('div'); wrap.className = 'mg-wrap';
    const style = document.createElement('style'); style.textContent = CSS; wrap.appendChild(style);
    const cv = document.createElement('canvas'); cv.className = 'mg-cv'; wrap.appendChild(cv);
    const mkb = (cls, html, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mg-b ' + cls; b.innerHTML = html; b.setAttribute('aria-label', label); wrap.appendChild(b); return b; };
    const pauseBtn = mkb('mg-pause', '❚❚', 'השהיה');
    const rotBtn = mkb('mg-rot', ICON_ROT + '<span>סובב</span>', 'סובב');
    const dropBtn = mkb('mg-drop wait', ICON_DROP + '<span>הנח</span>', 'הנח');
    if (def.noTurn) rotBtn.classList.add('gone');   // ── u143 review 1 (T6) ── level 1: drag and "הנח" only (turning comes at level 2)
    let dropWas = null, dropLab = '';               // ── u143 review 1 (T2) ── the button's last state and label
    const helpBtn = def.help > 0 ? mkb('mg-help off', ICON_HELP + '<span>חיזוק</span><i>0</i>', 'חיזוק') : null;
    const ov = document.createElement('div'); ov.className = 'mg-ov'; wrap.appendChild(ov);
    root.appendChild(wrap);
    const g = cv.getContext('2d');

    let UI = 1, W = 0, H = 0, dpr = 1, s = 1, cellPx = 24, fx0 = 0, PW = 180, RW = 120, TOPM = 44, art = null, bg = null;
    let cam = null, camWant = 0, alive = true, raf = 0, paused = cards.length > 0, over = null, finale = null, last = now(), acc = 0;
    let shake = { t: 0, a: 0 }, drawnBottom = null, hangAnim = null, hangPop = 0, lastHangI = 0, windSaid = false, flagSaid = false;
    const P = [], banners = [], floaters = [], ghosts = [], glow = new Map();
    let rays = 0, flash = -1e9, perfectFx = null, lastTop = 0;
    const shown = [];
    // ── u143 review 2 ── the support bar's legend: the first time the bar is seen (the first stone that is dragged), three chips beside
    // the shadow — green ✓ "נתמך", gold "קרוב לקצה", orange ! "באוויר" — pointing at the bar; gone after 3 stones placed or a tap on
    // it; remembered as seen 'migdal:support' (the hall's G.ulam.seen) and never shown again
    const leg = legend ? { on: false, gone: false, t0: 0, t1: 0, used0: 0, box: null } : null;
    let introEnd = 0;

    function layout() {
      const r = root.getBoundingClientRect();
      W = Math.max(320, r.width || innerWidth); H = Math.max(200, r.height || innerHeight);
      dpr = Math.min(2, globalThis.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
      s = (H - TOPM) / 384; cellPx = CELL * s;                       // §3.3: 16 cells visible, s = (H − 44) / 384
      UI = Math.max(0.9, Math.min(1.45, H / 390));                      // the panels' scale (1 at 844×390)
      PW = Math.round(Math.max(150, Math.min(180 * UI, W * 0.24)));    // the goal board (180 at 844×390)
      RW = Math.round(Math.max(108, Math.min(124 * UI, W * 0.16)));    // the queue column
      fx0 = PW + (W - PW - RW) / 2;                                     // x = 0 (the platform's centre) on the screen
      art = artFor(Math.round(cellPx * dpr));
      bg = paintBg();
      const k = Math.max(0.82, Math.min(1.25, H / 390));
      const sz = (b, px) => { b.style.width = b.style.height = Math.round(px * k) + 'px'; };
      sz(rotBtn, 72); sz(dropBtn, 88); dropBtn.style.setProperty('--bk', Math.max(1, k).toFixed(2)); sz(pauseBtn, 48); pauseBtn.style.lineHeight = Math.round(48 * k) + 'px';
      if (helpBtn) { sz(helpBtn, 64); helpBtn.style.bottom = Math.round(14 + 88 * k + 14) + 'px'; helpBtn.style.right = Math.round(14 + 12 * k) + 'px'; }
    }
    const X = (x) => fx0 + x * s;
    const Y = (y) => TOPM + (y - cam) * s;

    function paintBg() {
      // the static far layers (sky, sun haze, the far quarry cliffs); the nearer layers move with the camera in frame()
      const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
      const q = c.getContext('2d'); q.scale(dpr, dpr);
      q.fillStyle = lin(q, 0, 0, 0, H, [[0, '#5D9AD6'], [0.45, '#A9CDEA'], [0.8, '#F3DFB6'], [1, '#E9C98E']]); q.fillRect(0, 0, W, H);
      q.fillStyle = rad(q, W * 0.72, H * 0.12, 8, H * 0.9, [[0, 'rgba(255,250,220,0.95)'], [0.08, 'rgba(255,240,190,0.5)'], [1, 'rgba(255,240,190,0)']]); q.fillRect(0, 0, W, H);
      // clouds
      q.fillStyle = 'rgba(255,255,255,0.55)';
      for (const [cx, cy, r] of [[0.18, 0.14, 0.05], [0.24, 0.12, 0.07], [0.31, 0.15, 0.045], [0.6, 0.26, 0.04], [0.66, 0.24, 0.06], [0.88, 0.32, 0.04]]) { q.beginPath(); q.ellipse(W * cx, H * cy, W * r, H * r * 0.9, 0, 0, Math.PI * 2); q.fill(); }
      return c;
    }
    // the quarry walls with cut steps on both sides (block joints, lit treads, shaded risers, a few cut blocks waiting on the
    // steps), drawn with a parallax of 0.35 of the camera; distant hills behind
    function drawQuarry(t) {
      const par = (cam - (-0.55 * 384)) * s * 0.35;
      const base = H * 0.62 - par;
      // the far hills
      g.fillStyle = 'rgba(196,170,130,0.55)';
      g.beginPath(); g.moveTo(0, base - H * 0.3); for (let k = 0; k <= 8; k++) g.quadraticCurveTo(W * (k + 0.5) / 8, base - H * (0.36 + 0.05 * Math.sin(k * 2.1)), W * (k + 1) / 8, base - H * 0.3); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      const steps = 7, sw = (W * 0.27) / steps, sh = H * 0.085, bh = Math.max(8, H * 0.028);
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? 0 : W, dir = -side;
        const xs = [], ys = [];
        let x = x0, y = base - H * 0.42;
        for (let k = 0; k < steps; k++) { x += dir * sw * (1 + (k % 3) * 0.15); xs.push(x); ys.push(y); y += sh; }
        // the cliff body
        g.fillStyle = lin(g, 0, base - H * 0.45, 0, base + H * 0.7, [[0, '#F6E8C8'], [0.45, '#E2CBA0'], [1, '#BE9A66']]);
        g.beginPath(); g.moveTo(x0, H + 10); g.lineTo(x0, ys[0]);
        for (let k = 0; k < steps; k++) { g.lineTo(xs[k], ys[k]); g.lineTo(xs[k], ys[k] + sh); }
        g.lineTo(xs[steps - 1], H + 10); g.closePath(); g.fill();
        g.save(); g.clip();
        // block joints: courses and staggered vertical joints
        g.strokeStyle = 'rgba(120,85,40,0.2)'; g.lineWidth = 1;
        for (let yy = ys[0], r = 0; yy < H; yy += bh, r++) {
          g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke();
          for (let xx = (r % 2) * bh * 1.4; xx < W * 0.4; xx += bh * 2.8) { const X0 = side < 0 ? xx : W - xx; g.beginPath(); g.moveTo(X0, yy); g.lineTo(X0, yy + bh); g.stroke(); }
        }
        g.restore();
        for (let k = 0; k < steps; k++) {
          // the riser: a shaded vertical face; the tread: a lit edge
          const rx = xs[k], ry = ys[k];
          g.fillStyle = lin(g, rx, 0, rx + dir * 10, 0, [[0, 'rgba(110,75,35,0.35)'], [1, 'rgba(110,75,35,0)']]);
          g.fillRect(dir > 0 ? rx - 10 : rx, ry, 10, sh);
          g.fillStyle = 'rgba(255,252,238,0.75)'; g.fillRect(Math.min(rx, rx - dir * sw), ry - 1, sw * 1.3, 2.5);
          if (k % 2 === 1) {   // a cut block waiting on the step
            const bw2 = sw * 0.42, bx2 = rx - dir * sw * 0.7 - bw2 / 2, by2 = ry - bh * 1.2;
            g.fillStyle = lin(g, 0, by2, 0, by2 + bh * 1.2, [[0, '#FFF4D6'], [1, '#C9A46E']]); g.fillRect(bx2, by2, bw2, bh * 1.2);
            g.strokeStyle = 'rgba(110,75,35,0.45)'; g.strokeRect(bx2 + 0.5, by2 + 0.5, bw2 - 1, bh * 1.2 - 1);
          }
        }
      }
      // the valley's haze
      g.fillStyle = lin(g, 0, base, 0, H, [[0, 'rgba(240,220,180,0)'], [1, 'rgba(200,160,110,0.5)']]); g.fillRect(0, base, W, H);
    }
    function drawPlatform() {
      const pw = def.plat * CELL * s, x0 = X(-def.plat * CELL / 2), y0 = Y(0);
      if (y0 > H + 10) return;
      // the rock pillar down into the valley, wider at the foot
      g.save();
      g.fillStyle = lin(g, x0 - pw * 0.4, 0, x0 + pw * 1.4, 0, [[0, '#7A5A36'], [0.25, '#C9A46E'], [0.55, '#E2C28C'], [0.85, '#A27A48'], [1, '#6A4A2A']]);
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + pw, y0);
      g.lineTo(x0 + pw + pw * 0.06, y0 + 40 * s); g.lineTo(x0 + pw + pw * 0.02, y0 + 90 * s); g.lineTo(x0 + pw + pw * 0.22, y0 + 240 * s); g.lineTo(x0 + pw + pw * 0.5, H + 400);
      g.lineTo(x0 - pw * 0.5, H + 400); g.lineTo(x0 - pw * 0.24, y0 + 230 * s); g.lineTo(x0 - pw * 0.03, y0 + 100 * s); g.lineTo(x0 - pw * 0.07, y0 + 36 * s); g.closePath();
      g.shadowColor = 'rgba(40,20,0,0.4)'; g.shadowBlur = 18; g.fill(); g.shadowBlur = 0;
      // strata and cracks
      g.strokeStyle = 'rgba(80,50,20,0.28)'; g.lineWidth = 1.5;
      for (let k = 1; k < 9; k++) { const yy = y0 + k * 26 * s; g.beginPath(); g.moveTo(x0 - pw * 0.05, yy); g.quadraticCurveTo(x0 + pw / 2, yy + 6 * s * ((k % 2) ? 1 : -1), x0 + pw * 1.05, yy + 2); g.stroke(); }
      g.strokeStyle = 'rgba(60,35,10,0.35)'; g.beginPath(); g.moveTo(x0 + pw * 0.3, y0 + 10 * s); g.lineTo(x0 + pw * 0.36, y0 + 60 * s); g.lineTo(x0 + pw * 0.28, y0 + 110 * s); g.stroke();
      // the dressed top: a slab of ashlar with the cells marked faintly, and a gold edge
      const th = Math.max(6, 8 * s);
      g.fillStyle = lin(g, 0, y0, 0, y0 + th, [[0, '#FFF3D2'], [1, '#C9A46E']]); g.fillRect(x0, y0, pw, th);
      g.strokeStyle = 'rgba(120,80,30,0.35)'; g.lineWidth = 1;
      for (let k = 1; k < def.plat; k++) { const xx = x0 + k * CELL * s; g.beginPath(); g.moveTo(xx, y0 + 1); g.lineTo(xx, y0 + th); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(x0, y0, pw, 1.5);
      g.restore();
    }
    // the height ruler on the side of the field: a tick each cell, a number every two
    function drawRuler() {
      const xr = X(-(def.plat / 2 + 3.6) * CELL);
      g.save(); g.font = `800 ${Math.max(9, Math.min(12, cellPx * 0.42))}px ${FONT}`; g.textAlign = 'right'; g.textBaseline = 'middle'; g.direction = 'ltr';
      for (let c = 0; c <= 60; c++) {
        const y = Y(-c * CELL); if (y < TOPM - 4) break; if (y > H) continue;
        g.strokeStyle = c % 2 ? 'rgba(60,40,20,0.22)' : 'rgba(60,40,20,0.4)'; g.lineWidth = c % 2 ? 1 : 2;
        g.beginPath(); g.moveTo(xr, y); g.lineTo(xr + (c % 2 ? 5 : 9), y); g.stroke();
        if (c % 2 === 0 && c > 0) { g.fillStyle = 'rgba(70,45,20,0.55)'; g.fillText(String(c), xr - 2, y); }
      }
      g.restore();
    }
    // the flag line (race) / the line of light (puzzle) across the whole screen
    function drawGoalLine(t) {
      if (mode === 'survival') return;
      const lineC = mode === 'race' ? def.H : def.L, y = Y(-lineC * CELL);
      const vis = y >= TOPM - 2 && y <= H;
      if (mode === 'race') {
        if (vis) {
          g.save();
          g.fillStyle = 'rgba(255,214,90,0.12)'; g.fillRect(0, y - 18 * s, W, 18 * s);
          g.setLineDash([10, 7]); g.lineDashOffset = -t / 40; g.lineWidth = 3; g.strokeStyle = '#FFD24A'; g.shadowColor = '#FFE58A'; g.shadowBlur = 8;
          g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.setLineDash([]); g.shadowBlur = 0;
          // the flag on a pole at the platform's right edge
          const px = X(def.plat * CELL / 2 + CELL * 2.4), ph = 52 * s;
          g.strokeStyle = '#6A4A20'; g.lineWidth = 3; g.beginPath(); g.moveTo(px, y); g.lineTo(px, y - ph); g.stroke();
          const wv = Math.sin(t / 180) * 4 * s;
          g.fillStyle = lin(g, px, y - ph, px - 34 * s, y - ph + 22 * s, [[0, '#FFE27A'], [1, '#E0861A']]);
          g.beginPath(); g.moveTo(px, y - ph); g.quadraticCurveTo(px - 18 * s, y - ph - 6 * s + wv, px - 36 * s, y - ph + 4 * s + wv); g.lineTo(px - 30 * s, y - ph + 11 * s + wv * 0.5); g.lineTo(px - 36 * s, y - ph + 20 * s + wv); g.quadraticCurveTo(px - 18 * s, y - ph + 14 * s + wv, px, y - ph + 22 * s); g.closePath(); g.fill();
          g.strokeStyle = '#9A5A08'; g.lineWidth = 1.2; g.stroke();
          g.fillStyle = '#FFF8DA'; g.beginPath(); g.arc(px, y - ph - 2, 3.2, 0, Math.PI * 2); g.fill();
          g.restore();
        }
      } else if (vis) {
        g.save();
        const pulse = 0.65 + 0.35 * Math.sin(t / 260);
        g.fillStyle = lin(g, 0, y - 60 * s, 0, y, [[0, 'rgba(143,208,255,0)'], [1, `rgba(143,208,255,${0.18 * pulse})`]]); g.fillRect(0, y - 60 * s, W, 60 * s);
        g.strokeStyle = `rgba(160,225,255,${0.55 + 0.4 * pulse})`; g.lineWidth = 6; g.shadowColor = '#8FD0FF'; g.shadowBlur = 16;
        g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
        g.strokeStyle = '#FFFFFF'; g.lineWidth = 1.8; g.shadowBlur = 0; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
        for (let k = 0; k < 6; k++) { const xx = ((t / 6 + k * W / 6) % W); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.arc(xx, y, 2.2, 0, Math.PI * 2); g.fill(); }
        g.restore();
      }
      // ── u143 review 1 (T4) ── the thin gold "קו המושלם" M cells under the line of light: the top of a "מושלם" tower stays under it
      const pl = perfectLine(def);
      if (pl != null) {
        const yp = Y(-pl * CELL);
        if (yp >= TOPM - 2 && yp <= H) {
          const lost = game.height > pl + 0.02;
          g.save(); g.setLineDash([12, 6]); g.lineDashOffset = t / 50; g.lineWidth = 2.2; g.strokeStyle = lost ? 'rgba(200,170,110,0.55)' : '#FFD24A'; g.shadowColor = '#FFE58A'; g.shadowBlur = lost ? 0 : 6;
          g.beginPath(); g.moveTo(PW, yp); g.lineTo(W - RW, yp); g.stroke(); g.setLineDash([]); g.shadowBlur = 0;
          const lx = X(def.plat * CELL / 2 + CELL * 1.2), fs = Math.max(13, Math.min(16, cellPx * 0.62));
          g.font = `900 ${fs}px ${FONT}`; g.direction = 'rtl'; const tw = g.measureText('מושלם').width + 14;
          g.fillStyle = lost ? 'rgba(60,40,20,0.55)' : lin(g, 0, yp - fs, 0, yp + 2, [[0, '#FFF1A8'], [1, '#E8A317']]);
          g.beginPath(); g.roundRect(lx, yp - fs - 5, tw, fs + 6, (fs + 6) / 2); g.fill();
          text('מושלם', lx + tw / 2, yp - fs / 2 - 1.5, fs, lost ? '#BFAE90' : '#3A2304', 900, 'center');
          g.restore();
        }
      }
      if (!vis && y < TOPM) {
        // the edge arrow (a half-edge for something important off the screen)
        const d = Math.max(0, lineC - game.height), lab = `${mode === 'race' ? 'הדגל' : 'קו האור'} ↑ ${fmtC(d)}`;
        g.save(); g.font = `900 ${Math.max(13, Math.min(17, H * 0.042))}px ${FONT}`; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
        const tw = g.measureText(lab).width + 34, cx = fx0, cy = 22 + Math.sin(t / 300) * 2;
        g.fillStyle = mode === 'race' ? lin(g, 0, cy - 15, 0, cy + 15, [[0, '#FFF1A8'], [1, '#F2A81D']]) : lin(g, 0, cy - 15, 0, cy + 15, [[0, '#E6F7FF'], [1, '#5AA9E6']]);
        g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
        g.beginPath(); g.roundRect(cx - tw / 2, cy - 15, tw, 30, 15); g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0;
        g.beginPath(); g.moveTo(cx - 9, cy - 15); g.lineTo(cx, cy - 23); g.lineTo(cx + 9, cy - 15); g.fill();
        g.fillStyle = mode === 'race' ? '#3A2304' : '#0E2E56'; g.fillText(lab, cx, cy + 1);
        g.restore();
      }
    }
    function drawWind(t) {
      if (!def.wind) return;
      const y = Y(-def.wind.from * CELL), d = def.wind.dir;
      if (y > H) return;
      g.save();
      // the streaks above the line
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; g.lineCap = 'round';
      const sp = (def.wind.a >= 0.03 ? 0.22 : 0.15);
      for (let k = 0; k < 9; k++) {
        const yy = Math.min(y - 10, y - 20 - ((k * 47) % 160) * s); if (yy < TOPM - 30) continue;
        const ph = ((t * sp + k * 137) % (W + 200)) - 100, xx = d > 0 ? ph : W - ph, len = 30 + (k % 3) * 16;
        g.globalAlpha = 0.35 + 0.3 * Math.sin(t / 300 + k);
        g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + d * len * 0.5, yy - 4, xx + d * len, yy); g.stroke();
        g.beginPath(); g.moveTo(xx + d * len, yy); g.lineTo(xx + d * (len - 6), yy - 4); g.moveTo(xx + d * len, yy); g.lineTo(xx + d * (len - 6), yy + 4); g.stroke();
      }
      g.globalAlpha = 1;
      // pennants at the line, on both sides of the field
      for (const xx of [X(-(def.plat / 2 + 4.6) * CELL), X((def.plat / 2 + 4.6) * CELL)]) {
        g.strokeStyle = '#6A4A20'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(xx, y + 16 * s); g.lineTo(xx, y - 26 * s); g.stroke();
        const f = Math.sin(t / 120 + xx) * 3;
        g.fillStyle = '#2F6FB5'; g.beginPath(); g.moveTo(xx, y - 26 * s); g.lineTo(xx + d * 28 * s, y - 20 * s + f); g.lineTo(xx, y - 13 * s); g.closePath(); g.fill();
        g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(xx, y - 24 * s); g.lineTo(xx + d * 14 * s, y - 20 * s + f * 0.5); g.lineTo(xx, y - 17 * s); g.closePath(); g.fill();
      }
      g.setLineDash([3, 7]); g.strokeStyle = 'rgba(47,111,181,0.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.setLineDash([]);
      g.restore();
    }

    // ── stones
    function drawCells(o, cell, hz, key, alpha = 1) {
      // o.rects in world units relative to (0,0); each rect is cut into cells
      const sp = art.stone(key, hz), c = cell * s;
      g.globalAlpha = alpha;
      for (const r of o) for (let yy = 0; yy < r.h - 0.5; yy += cell) for (let xx = 0; xx < r.w - 0.5; xx += cell) g.drawImage(sp, (r.x + xx) * s, (r.y + yy) * s, c, c);
      g.globalAlpha = 1;
    }
    function hazMarks(o, cell, hz, t, scale = 1) {
      // the big stone's crack, the locked stone's chain, the slippery shine (in local units ×s)
      if (hz.big) { const r = o[0]; g.strokeStyle = 'rgba(50,30,10,0.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo((r.x + r.w * 0.2) * s, (r.y + 2) * s); g.lineTo((r.x + r.w * 0.35) * s, (r.y + cell * 0.45) * s); g.lineTo((r.x + r.w * 0.3) * s, (r.y + cell * 0.8) * s); g.stroke(); }
      if (hz.slip) { const r = o[0], ph = ((t / 900) % 1.6) - 0.3; g.save(); g.globalCompositeOperation = 'lighter'; for (const q of o) { g.save(); g.beginPath(); g.rect(q.x * s, q.y * s, q.w * s, q.h * s); g.clip(); const xx = (q.x + q.w * ph) * s, bw = 16 * s; const gr = g.createLinearGradient(xx - bw, 0, xx + bw, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.32)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(xx - bw + 6 * s, q.y * s); g.lineTo(xx + bw + 6 * s, q.y * s); g.lineTo(xx + bw - 6 * s, (q.y + q.h) * s); g.lineTo(xx - bw - 6 * s, (q.y + q.h) * s); g.fill(); g.restore(); } g.restore(); void r; }
      if (hz.lock) { const r = o[0], cx = (r.x + r.w / 2) * s, cy = (r.y + Math.min(r.h, cell) / 2) * s, k = cellPx * 0.18 * scale; g.save(); g.strokeStyle = '#6E7A8A'; g.lineWidth = 2.2; for (let j = -1; j <= 1; j++) { g.beginPath(); g.ellipse(cx + j * k * 1.5, cy, k, k * 0.62, 0, 0, Math.PI * 2); g.stroke(); } g.fillStyle = '#C9A86A'; g.strokeStyle = '#5E4520'; g.lineWidth = 1; g.beginPath(); g.roundRect(cx - k * 0.8, cy - k * 0.2, k * 1.6, k * 1.4, 2); g.fill(); g.stroke(); g.restore(); }
    }
    function drawBody(st, t) {
      const b = st.body; if (!b) return;
      const x = X(b.position.x), y = Y(b.position.y);
      if (y < -200 || y > H + 200) return;
      g.save(); g.translate(x, y); g.rotate(b.angle);
      // a soft shadow first
      g.save(); g.shadowColor = 'rgba(40,20,0,0.35)'; g.shadowBlur = 6; g.shadowOffsetY = 3; g.fillStyle = 'rgba(0,0,0,0.25)';
      for (const r of st.local) g.fillRect(r.x * s + 1, r.y * s + 1, r.w * s - 2, r.h * s - 2);
      g.restore();
      drawCells(st.local, st.cell, st.haz, st.key);
      hazMarks(st.local, st.cell, st.haz, t);
      if (st.state === 'static') {
        // gold veins of "חיזוק"
        g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,214,90,0.85)'; g.lineWidth = Math.max(1.4, cellPx * 0.06); g.shadowColor = '#FFD040'; g.shadowBlur = 8;
        for (const r of st.local) { g.beginPath(); g.moveTo(r.x * s + 3, (r.y + r.h * 0.3) * s); g.lineTo((r.x + r.w * 0.4) * s, (r.y + r.h * 0.55) * s); g.lineTo((r.x + r.w * 0.6) * s, (r.y + r.h * 0.35) * s); g.lineTo((r.x + r.w) * s - 3, (r.y + r.h * 0.7) * s); g.stroke(); }
        g.restore();
        g.strokeStyle = '#FFD24A'; g.lineWidth = 2; for (const r of st.local) g.strokeRect(r.x * s + 1, r.y * s + 1, r.w * s - 2, r.h * s - 2);
      }
      // ── u143 review 1 (T2) ── while the tower settles, every stone that still moves wears a soft pulsing outline: the child sees
      // that he waits for the tower, not for the game
      if (!game.settled && st.state === 'free' && !b.isSleeping && st.calm < CALM_N && !over) {
        const pz = 0.5 + 0.5 * Math.sin(t / 140);
        g.save(); g.strokeStyle = `rgba(255,236,170,${0.45 + 0.45 * pz})`; g.lineWidth = Math.max(2, cellPx * 0.09); g.shadowColor = 'rgba(255,220,120,0.9)'; g.shadowBlur = 6 + 6 * pz;
        for (const r of st.local) g.strokeRect(r.x * s - 1, r.y * s - 1, r.w * s + 2, r.h * s + 2);
        g.restore();
      }
      const gl = glow.get(st.i);
      if (gl && t - gl < 700) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - (t - gl) / 700; g.fillStyle = 'rgba(255,230,140,0.8)'; for (const r of st.local) g.fillRect(r.x * s, r.y * s, r.w * s, r.h * s); g.restore(); }
      g.restore();
    }
    // the stones that fell: a copy keeps falling and turning, into the valley, then a cloud of dust
    function drawFallen(t, dt) {
      for (let k = ghosts.length - 1; k >= 0; k--) {
        const q = ghosts[k]; q.vy += 0.28 * dt * 60; q.x += q.vx * dt * 60; q.y += q.vy * dt * 60; q.a += q.va * dt * 60;
        const y = Y(q.y);
        if (y > H + 80 || t - q.t0 > 3000) { ghosts.splice(k, 1); puff(Math.max(10, Math.min(W - 10, X(q.x))), H - 6, 16, 'rgba(225,205,165,0.85)', 0.18, 0.12, 1100, 9); continue; }
        g.save(); g.translate(X(q.x), y); g.rotate(q.a); drawCells(q.local, q.cell, q.haz, q.key, 0.95); g.restore();
      }
    }
    function drawHang(t) {
      const h = game.hang; if (!h) return;
      const o = orient(h.key, h.rot), w = o.w * h.cell;
      // the bottom moves to a new height in 150 ms (keeping x and the turn)
      let bottom = h.bottom;
      if (hangAnim) { const q = (t - hangAnim.t0) / 150; if (q >= 1) hangAnim = null; else bottom = hangAnim.from + (h.bottom - hangAnim.from) * ease(q); }
      drawnBottom = bottom;
      const gh = game.ghost(h.key, h.rot, h.left, h.cell);
      const rs = rectsAt(o, h.cell, h.left, bottom);
      // the beam: a see-through column the stone's width from the stone down to where it lands
      const yTop = Y(bottom), yLand = gh.fall ? H : Y(gh.bottom);
      const ok = !gh.fall && gh.ok;
      if (yLand > yTop) {
        g.save();
        g.fillStyle = lin(g, 0, yTop, 0, yLand, ok ? [[0, 'rgba(255,240,180,0.28)'], [1, 'rgba(255,240,180,0.06)']] : [[0, 'rgba(255,150,60,0.3)'], [1, 'rgba(255,150,60,0.06)']]);
        g.fillRect(X(h.left), yTop, w * s, yLand - yTop);
        g.strokeStyle = ok ? 'rgba(255,236,170,0.5)' : 'rgba(255,160,70,0.55)'; g.lineWidth = 1; g.setLineDash([4, 5]);
        g.beginPath(); g.moveTo(X(h.left) + 0.5, yTop); g.lineTo(X(h.left) + 0.5, yLand); g.moveTo(X(h.left + w) - 0.5, yTop); g.lineTo(X(h.left + w) - 0.5, yLand); g.stroke(); g.setLineDash([]);
        g.restore();
      }
      // the shadow: where it first touches. ── u143 review 1 (T1) ── the expected stability at a glance, from geometry only (no physics
      // look-ahead): GREEN when the centre of mass is well inside the support (≥ ½ cell from both its ends, and from the downwind end
      // when the wind blows at that height), GOLD when it is just inside (it may hold), ORANGE with "!" when it is outside (it tips).
      // Under it the SUPPORT BAR: the stone's underside, half a cell a segment — gold where it rests on something, red where it
      // hangs over nothing — with the centre of mass marked; beside it small signs for a slippery stone, a heavy one, and the wind.
      if (!gh.fall) {
        const gr = rectsAt(o, h.cell, h.left, gh.bottom);
        const st = stabOf(gh, h);
        g.save();
        const C = { good: ['rgba(120,230,120,0.34)', '#5BE36A'], edge: ['rgba(255,236,170,0.36)', '#FFE27A'], tip: ['rgba(255,140,40,0.5)', '#FF8A1E'] }[st.k];
        g.fillStyle = C[0]; g.strokeStyle = C[1]; g.lineWidth = 2.4; g.setLineDash([5, 3]);
        for (const r of gr) { g.fillRect(X(r.x), Y(r.y), r.w * s, r.h * s); }
        g.shadowColor = C[1]; g.shadowBlur = 6; outline(gr); g.setLineDash([]); g.shadowBlur = 0;
        supportBar(gh, h, st, t);
        hazHints(gr, gh, h, st, t);
        if (leg) legendOf(gr, gh, h, st, t);
        if (st.k === 'tip') {
          const cx = X(gh.com.x), cy = Y(gh.com.y), rr = Math.max(9, cellPx * 0.42);
          g.fillStyle = '#FF7A1A'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.fill(); g.stroke();
          g.fillStyle = '#fff'; g.font = `900 ${rr * 1.4}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', cx, cy + 1);
        }
        g.restore();
      }
      // the stone itself, bright, a gold outline, a gentle bob; a pop when it appears
      const pop = hangPop ? Math.min(1, (t - hangPop) / 220) : 1, sc = 0.6 + 0.4 * ease(pop) + 0.06 * Math.sin(pop * Math.PI);
      const bob = Math.sin(t / 420) * 1.5;
      g.save();
      const cx = X(h.left + w / 2), cy = Y(bottom - o.h * h.cell / 2) + bob;
      g.translate(cx, cy); g.scale(sc, sc); g.translate(-cx, -cy + 0);
      g.shadowColor = 'rgba(255,210,90,0.9)'; g.shadowBlur = 14;
      g.save(); g.translate(X(0), Y(0) + bob); drawCells(rs, h.cell, h.haz, h.key); g.restore();
      g.shadowBlur = 0;
      g.save(); g.translate(X(0), Y(0) + bob); hazMarks(rs, h.cell, h.haz, t); g.restore();
      g.strokeStyle = lin(g, cx - 40, cy - 40, cx + 40, cy + 40, GOLD); g.lineWidth = Math.max(2.5, cellPx * 0.11);
      g.save(); g.translate(0, bob); outline(rs); g.restore();
      g.restore();
    }
    /** ── u143 review 1 (T1) ── the shadow's expected stability from geometry: { k:'good'|'edge'|'tip', windOn, margin } */
    function stabOf(gh, h) {
      const windOn = !!(def.wind && gh.com && gh.com.y < -def.wind.from * CELL);
      if (!gh.ok) return { k: 'tip', windOn, margin: 0 };
      let m = Math.min(gh.com.x - gh.lo, gh.hi - gh.com.x);
      if (windOn) m = Math.min(m, def.wind.dir > 0 ? gh.hi - gh.com.x - CELL * 0.25 : gh.com.x - gh.lo - CELL * 0.25);   // the wind pushes to one side
      return { k: m >= h.cell * 0.5 - 1e-6 ? 'good' : 'edge', windOn, margin: m };
    }
    function supportBar(gh, h, st, t) {
      if (!gh.cols || !gh.cols.length) return;
      const half = h.cell / 2, y0 = Y(gh.bottom) + 3, bh = Math.max(6, cellPx * 0.28);
      g.save();
      g.fillStyle = 'rgba(30,16,4,0.55)'; g.beginPath(); g.roundRect(X(gh.cols[0].x0) - 2, y0 - 2, (gh.cols[gh.cols.length - 1].x0 + half - gh.cols[0].x0) * s + 4, bh + 4, (bh + 4) / 2); g.fill();
      for (const c of gh.cols) {
        const x = X(c.x0) + 1, w = half * s - 2;
        g.fillStyle = c.sup ? lin(g, 0, y0, 0, y0 + bh, [[0, '#C8FFC0'], [0.5, '#4FD65E'], [1, '#1E7A2A']]) : lin(g, 0, y0, 0, y0 + bh, [[0, '#FF9A8A'], [0.5, '#E8402A'], [1, '#8A1A0A']]);
        g.beginPath(); g.roundRect(x, y0, w, bh, Math.min(3, bh / 2)); g.fill();
      }
      // the centre of mass on the bar: a plumb line with a bob (white when it is over the gold, orange when not)
      const cx = X(gh.com.x), col = st.k === 'tip' ? '#FF7A1A' : '#FFFFFF', r0 = Math.max(3.5, bh * 0.55);
      g.strokeStyle = 'rgba(30,16,4,0.9)'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, y0 - 7); g.lineTo(cx, y0 + bh + 3); g.stroke();
      g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, y0 - 7); g.lineTo(cx, y0 + bh + 3); g.stroke();
      g.fillStyle = col; g.strokeStyle = 'rgba(30,16,4,0.9)'; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, y0 + bh + 3 + r0, r0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.restore();
    }
    /** ── u143 review 2 ── the legend chips beside the shadow (see `leg`): the side with more room in the field, centred on the bar,
     *  kept inside the field (clear of the goal board, the queue and the buttons), a dashed pointer to the bar's near end */
    function legendOf(gr, gh, h, st, t) {
      if (!leg.on || !gh.cols || !gh.cols.length) { if (leg) leg.box = null; return; }
      if (!leg.gone && game.used >= leg.used0 + 3) legGone();
      const tt = now();
      if (tt < leg.t0) { leg.box = null; return; }
      const a = leg.gone ? 1 - Math.min(1, (tt - leg.t1) / 300) : Math.min(1, (tt - leg.t0) / 250);
      if (a <= 0) { leg.box = null; return; }
      let minX = Infinity, maxX = -Infinity;
      for (const r of gr) { minX = Math.min(minX, r.x); maxX = Math.max(maxX, r.x + r.w); }
      const o = orient(h.key, h.rot); minX = Math.min(minX, h.left); maxX = Math.max(maxX, h.left + o.w * h.cell);   // (clear of the stone too)
      const fs = Math.round(Math.max(13, Math.min(15, H * 0.038))), ch = fs + 12, gap = 4, totalH = ch * 3 + gap * 2;
      const items = [['good', '✓', 'נתמך', '#2FB53F'], ['edge', '', 'קרוב לקצה', '#E8B21E'], ['tip', '!', 'באוויר', '#FF6A1A']];
      g.save(); g.font = `800 ${fs}px ${FONT}`;
      const cw = Math.ceil(Math.max(...items.map((it) => g.measureText(it[2]).width))) + ch + 16;
      const half = h.cell / 2, barY = Y(gh.bottom) + 3 + Math.max(6, cellPx * 0.28) / 2;
      const hazR = (h.haz.slip || h.haz.heavy || st.windOn) ? Math.max(11, Math.min(16, cellPx * 0.6)) * 2 + 10 : 0;
      const lRoom = X(minX) - PW, rRoom = (W - RW) - X(maxX) - hazR;
      const left = lRoom >= rRoom;
      let x = left ? X(minX) - 16 - cw : X(maxX) + hazR + 16;
      x = Math.max(PW + 4, Math.min(W - RW - 4 - cw, x));
      const yMax = Math.min(H - 8, dropTop() - 6) - totalH;
      const y = Math.max(TOPM + 4, Math.min(yMax, barY - totalH / 2));
      leg.box = { x, y, w: cw, h: totalH };
      g.globalAlpha = a;
      // the pointer: from the chips' inner edge to the bar's near end
      const bx = left ? X(gh.cols[0].x0) - 3 : X(gh.cols[gh.cols.length - 1].x0 + half) + 3, sx = left ? x + cw : x;
      g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2; g.setLineDash([3, 3]);
      g.beginPath(); g.moveTo(sx, y + totalH / 2); g.lineTo(bx, barY); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#fff'; g.beginPath(); g.arc(bx, barY, 3, 0, Math.PI * 2); g.fill();
      items.forEach(([k, ic, word, col], i) => {
        const cy = y + i * (ch + gap);
        g.fillStyle = 'rgba(30,18,8,0.86)'; g.strokeStyle = col; g.lineWidth = 2;
        g.beginPath(); g.roundRect(x, cy, cw, ch, ch / 2); g.fill(); g.stroke();
        // the icon: a coloured disc at the chip's right (RTL: the icon first), with ✓ / ! (gold: a half-filled disc, "almost")
        const ix = x + cw - ch / 2, iy = cy + ch / 2, ir = ch / 2 - 4;
        g.fillStyle = col; g.beginPath(); g.arc(ix, iy, ir, 0, Math.PI * 2); g.fill();
        if (k === 'edge') { g.fillStyle = 'rgba(30,18,8,0.86)'; g.beginPath(); g.arc(ix, iy, ir - 2, -Math.PI / 2, Math.PI / 2); g.fill(); }
        else { g.fillStyle = '#fff'; g.font = `900 ${Math.round(ir * 1.5)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ic, ix, iy + 1); }
        g.fillStyle = '#FFF6E0'; g.font = `800 ${fs}px ${FONT}`; g.textAlign = 'right'; g.textBaseline = 'middle';
        g.fillText(word, x + cw - ch - 4, iy + 1);
      });
      g.restore();
    }
    function dropTop() { try { const r = dropBtn.getBoundingClientRect(), q = cv.getBoundingClientRect(); return (r.left - q.left) < W - RW - 4 ? r.top - q.top : H; } catch (e) { return H; } }
    /** small signs on the shadow: a slippery stone slides (⇆ on a shine), a heavy one presses (a weight ↓), the wind at that height pushes (→) */
    function hazHints(gr, gh, h, st, t) {
      const signs = [];
      if (h.haz.slip) signs.push('slip');
      if (h.haz.heavy) signs.push('heavy');
      if (st.windOn) signs.push('wind');
      if (!signs.length) return;
      let minX = Infinity, maxX = -Infinity, minY = Infinity;
      for (const r of gr) { minX = Math.min(minX, r.x); maxX = Math.max(maxX, r.x + r.w); minY = Math.min(minY, r.y); }
      const R = Math.max(11, Math.min(16, cellPx * 0.6));
      // on the downwind side when there is wind, else the right side; above the shadow's top
      const right = !(st.windOn && def.wind.dir < 0);
      let x = right ? X(maxX) + R + 4 : X(minX) - R - 4;
      const y = Y(minY) + R + 2;
      for (const k of signs) {
        g.save(); g.translate(x, y);
        g.fillStyle = k === 'wind' ? 'rgba(47,111,181,0.92)' : k === 'heavy' ? 'rgba(38,38,44,0.92)' : 'rgba(230,240,248,0.95)';
        g.strokeStyle = '#FFFFFF'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill(); g.stroke();
        g.strokeStyle = k === 'slip' ? '#1D4F80' : '#FFFFFF'; g.fillStyle = g.strokeStyle; g.lineWidth = Math.max(2, R * 0.16); g.lineCap = 'round'; g.lineJoin = 'round';
        const a = R * 0.55, wob = Math.sin(t / 160) * R * 0.12;
        if (k === 'wind') {
          const d = def.wind.dir;
          for (const dy of [-R * 0.32, R * 0.12]) { g.beginPath(); g.moveTo(-a * d + wob * d, dy); g.quadraticCurveTo(0, dy - R * 0.18, a * d + wob * d, dy); g.stroke(); }
          g.beginPath(); g.moveTo(a * d + wob * d, R * 0.12); g.lineTo(a * d * 0.45 + wob * d, -R * 0.12); g.moveTo(a * d + wob * d, R * 0.12); g.lineTo(a * d * 0.45 + wob * d, R * 0.42); g.stroke();
        } else if (k === 'heavy') {
          g.beginPath(); g.moveTo(0, -a); g.lineTo(0, a * 0.7); g.stroke();
          g.beginPath(); g.moveTo(-a * 0.55, a * 0.2); g.lineTo(0, a * 0.8); g.lineTo(a * 0.55, a * 0.2); g.stroke();
          g.fillRect(-a * 0.7, -a * 1.0, a * 1.4, R * 0.14);
        } else {
          // slides: a double arrow over two shine lines
          g.beginPath(); g.moveTo(-a + wob, -R * 0.15); g.lineTo(a + wob, -R * 0.15); g.stroke();
          g.beginPath(); g.moveTo(-a * 0.5 + wob, -R * 0.45); g.lineTo(-a + wob, -R * 0.15); g.lineTo(-a * 0.5 + wob, R * 0.15); g.moveTo(a * 0.5 + wob, -R * 0.45); g.lineTo(a + wob, -R * 0.15); g.lineTo(a * 0.5 + wob, R * 0.15); g.stroke();
          g.lineWidth = 1.4; g.strokeStyle = 'rgba(29,79,128,0.6)'; g.beginPath(); g.moveTo(-a, R * 0.42); g.lineTo(a, R * 0.42); g.stroke();
        }
        g.restore();
        x += (right ? 1 : -1) * (R * 2 + 4);
      }
    }
    function outline(rs) {
      // the outer edge of a set of rectangles (world units) — the cell edges that are not shared
      const set = new Set(), cells = [];
      const cs2 = Math.min(...rs.map((r) => Math.min(r.w, r.h)));
      for (const r of rs) for (let y = r.y; y < r.y + r.h - 0.5; y += cs2) for (let x = r.x; x < r.x + r.w - 0.5; x += cs2) { set.add(Math.round(x) + ',' + Math.round(y)); cells.push([x, y]); }
      g.beginPath();
      for (const [x, y] of cells) {
        const k = (dx, dy) => set.has(Math.round(x + dx) + ',' + Math.round(y + dy));
        if (!k(0, -cs2)) { g.moveTo(X(x), Y(y)); g.lineTo(X(x + cs2), Y(y)); }
        if (!k(0, cs2)) { g.moveTo(X(x), Y(y + cs2)); g.lineTo(X(x + cs2), Y(y + cs2)); }
        if (!k(-cs2, 0)) { g.moveTo(X(x), Y(y)); g.lineTo(X(x), Y(y + cs2)); }
        if (!k(cs2, 0)) { g.moveTo(X(x + cs2), Y(y)); g.lineTo(X(x + cs2), Y(y + cs2)); }
      }
      g.lineCap = 'round'; g.stroke();
    }

    // ── particles, banners
    function puff(x, y, n, col, sp = 0.1, up = 0.05, life = 700, size = 5) {
      for (let k = 0; k < n; k++) { const a = Math.random() * Math.PI * 2, v = (0.3 + Math.random()) * sp; P.push({ x, y, vx: Math.cos(a) * v * 1.6, vy: Math.sin(a) * v * 0.6 - up, t0: now(), life: life * (0.6 + Math.random() * 0.6), col, size: size * (0.6 + Math.random() * 0.8), g: 0.00004, dust: true }); }
    }
    function sparks(x, y, n, cols = ['#FFE27A', '#FFF8D8', '#FFC23A']) { for (let k = 0; k < n; k++) { const a = Math.random() * Math.PI * 2, v = 0.12 + Math.random() * 0.3; P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.1, t0: now(), life: 500 + Math.random() * 500, col: cols[k % cols.length], size: 1.5 + Math.random() * 2.5, g: 0.0005, spark: true }); } }
    function banner(text, o = {}) { banners.push({ text, t0: now(), dur: o.dur || 1300, size: o.size || 40, col: o.col || GOLD, y: o.y ?? H * 0.36, sub: o.sub, pill: o.pill }); }

    // ── the events of the simulation
    function onEvents(evs, t) {
      for (const e of evs) {
        if (e.type === 'touch') {
          const st = game.stones.find((q) => q.i === e.i);
          const b = st && st.body, by = b ? Math.max(...b.vertices.map((v) => v.y)) : e.y;
          puff(X(e.x), Y(by), 7, 'rgba(230,210,170,0.85)', 0.09, 0.03, 650, cellPx * 0.18);
          sfx('thud'); haptic(12); shake = { t, a: 2 };
          hangPop = t;
        } else if (e.type === 'settle') {
          sfx('wood');
          const gain = Math.floor(e.height / 2) - Math.floor(lastTop / 2);
          if (gain > 0 && e.height > lastTop) {
            floaters.push({ text: `+${2 * gain}`, x: X(-(def.plat / 2 + 1.6) * CELL), y: Y(-e.height * CELL) - 6, t0: t });
            sfx('chime');
          }
          lastTop = Math.max(lastTop, e.height);
          if (mode === 'race' && !flagSaid && e.height >= def.H - 1e-9) flagSaid = true;
        } else if (e.type === 'rehang') {
          hangAnim = drawnBottom != null && Math.abs(drawnBottom - e.bottom) > 0.5 ? { t0: t, from: drawnBottom, to: e.bottom } : null;
        } else if (e.type === 'fall') {
          const st = game.stones.find((q) => q.i === e.i);
          if (st) { const b = st.body; ghosts.push({ key: st.key, haz: st.haz, cell: st.cell, local: st.local, x: b.position.x, y: b.position.y, a: b.angle, vx: b.velocity.x, vy: b.velocity.y, va: b.angularVelocity, t0: t }); }
          shake = { t, a: 6 }; haptic(60); sfx('crack-stone');
          if (mode !== 'race') { heartCrack = { t0: t, k: e.lives }; banner(e.lives > 0 ? 'אבן נפלה!' : 'נגמרו הלבבות', { size: 30, dur: 1100, y: H * 0.3, col: [[0, '#FFFFFF'], [1, '#FFC0A8']] }); }
          else banner('אבן נפלה', { size: 26, dur: 900, y: H * 0.3, col: [[0, '#FFFFFF'], [1, '#E8E0D0']] });
        } else if (e.type === 'reinforce') {
          for (const i of e.ids) { glow.set(i, t); const st = game.stones.find((q) => q.i === i); if (st) sparks(X(st.body.position.x), Y(st.body.position.y), 18); }
          sfx('chime'); haptic(30); flash = t;
          banner('חיזוק!', { size: 34, dur: 900, y: H * 0.3 });
        } else if (e.type === 'won' || e.type === 'fail') {
          startFinale(e.type, e.why, t);
        }
      }
    }
    let heartCrack = null;

    function startFinale(kind, why, t) {
      if (over) return;
      over = kind;
      const grade = game.grade();
      finale = { kind, why, grade, t0: t + (kind === 'won' ? 500 : 700) };
      if (kind === 'won') {
        const tx = mode === 'race' ? 'הדגל!' : 'המגדל עומד!';
        setTimeout(() => { if (!alive) return; banner(tx, { size: Math.min(64, H * 0.16), dur: 1650, y: H * 0.34 }); rays = now(); sfx('fanfare'); haptic(60); for (let k = 0; k < 30; k++) setTimeout(() => alive && sparks(fx0 + (Math.random() - 0.5) * 300 * s, Y(-game.height * CELL) + Math.random() * 60, 6), k * 30); }, 150);
        if (grade === 'perfect') setTimeout(() => { if (!alive) return; perfectFx = now(); flash = now(); sfx('win3'); haptic(120); }, 1400);
      } else { sfx('thud'); haptic(80); shake = { t, a: 7 }; }
      setTimeout(() => { if (alive) finale.ready = true; }, kind === 'won' ? (grade === 'perfect' ? 3300 : 2400) : 2200);
      setTimeout(() => finish(), kind === 'won' ? (grade === 'perfect' ? 5200 : 3800) : 3400);
    }
    function finish() {
      if (!alive) return;
      const out = over === 'won' ? 'won' : over === 'fail' ? 'fail' : 'quit';
      cleanup(); resolve({ outcome: out, game, shown });
    }
    function cleanup() {
      alive = false; cancelAnimationFrame(raf);
      removeEventListener('resize', onResize);
      try { root.removeChild(wrap); } catch (e) { /* already gone */ }
      if (root.__migdal) delete root.__migdal;
    }

    // ── input
    let pd = null;
    const fieldHit = (p) => p.x > PW && p.x < W - RW + 6;
    function onDown(e) {
      if (paused || over) return;
      const p = pt(e);
      const onLeg = !!(leg && leg.on && !leg.gone && leg.box && p.x >= leg.box.x && p.x <= leg.box.x + leg.box.w && p.y >= leg.box.y && p.y <= leg.box.y + leg.box.h);   // (a tap there closes it; a drag still moves the stone)
      if (leg && !leg.on && !leg.gone && game.hang) { leg.on = true; leg.t0 = Math.max(now(), introEnd); leg.used0 = game.used; if (!shown.includes('migdal:support')) shown.push('migdal:support'); }
      // ── u143 review 1 (T3) ── the drag is relative (the stone keeps its offset from the finger) and may start anywhere on the canvas
      // (the buttons are their own elements), so the finger never has to cover the stone or its shadow; a tap turns only in the field
      pd = { id: e.pointerId, x0: p.x, y0: p.y, t0: now(), left0: game.hang ? game.hang.left : null, i: game.hang ? game.hang.i : 0, moved: 0, dropped: false, shifted: false, field: fieldHit(p), onLeg };
      try { cv.setPointerCapture(e.pointerId); } catch (er) { /* synthetic */ }
      e.preventDefault();
    }
    function onMove(e) {
      if (!pd || e.pointerId !== pd.id) return;
      const p = pt(e), dx = p.x - pd.x0, dy = p.y - pd.y0;
      pd.moved = Math.max(pd.moved, Math.hypot(dx, dy));
      const h = game.hang;
      if (h && (pd.left0 == null || pd.i !== h.i)) { pd.left0 = h.left; pd.i = h.i; pd.x0 = p.x; }
      if (h && !pd.dropped) {
        if (dy >= 60 && dy > 2 * Math.abs(dx)) { pd.dropped = true; doDrop(); return; }
        const before = h.left; game.moveHang(Math.round((pd.left0 + (p.x - pd.x0) / s) / 12) * 12);
        if (h.left !== before) { pd.shifted = true; sfx('tick'); haptic(4); }
      }
      e.preventDefault();
    }
    function onUp(e) {
      if (!pd || e.pointerId !== pd.id) return;
      const q = pd; pd = null;
      if (q.onLeg && !q.dropped && !q.shifted && q.moved <= 10) { legGone(); sfx('ui'); return; }   // (── u143 review 2 ── a tap on the legend)
      if (!q.dropped && !q.shifted && q.moved <= 10 && q.field) doTurn();   // a tap turns (a drag that moved the stone never does)
    }
    const pt = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    function legGone() { if (leg && !leg.gone) { leg.gone = true; leg.t1 = now(); } }
    function doTurn() {
      if (paused || over || !game.hang || def.noTurn) return;   // (── u143 review 1 (T6) ── level 1: a tap does nothing)
      if (game.hang.haz.lock || game.hang.key === 'O') { rotBtn.classList.remove('blink'); void rotBtn.offsetWidth; rotBtn.classList.add('blink'); sfx('no'); haptic(8); return; }
      game.turnHang(); sfx('swoosh'); haptic(6);
    }
    function doDrop() {
      if (paused || over) return;
      if (!game.canDrop()) { dropBtn.classList.remove('blink'); sfx('no'); return; }
      game.drop(); sfx('drop'); haptic(14);
    }
    function doHelp() {
      if (paused || over || !game.canReinforce()) { sfx('no'); return; }
      game.reinforce();
    }
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', () => { pd = null; });
    rotBtn.addEventListener('click', doTurn);
    dropBtn.addEventListener('click', doDrop);
    if (helpBtn) helpBtn.addEventListener('click', doHelp);
    pauseBtn.addEventListener('click', () => {
      if (over || paused) return; paused = true; sfx('ui');
      ov.innerHTML = `<div class="mg-card"><h2>הפסקה</h2><p>${esc(title)}</p><button class="mg-btn go" data-a="go">המשך</button><button class="mg-btn out" data-a="quit">יציאה לאולם</button></div>`;
      ov.classList.add('on');
    });
    ov.addEventListener('click', (e) => {
      const a = e.target && e.target.closest && e.target.closest('[data-a]'); if (!a) return;
      const k = a.getAttribute('data-a');
      if (k === 'go') { paused = false; ov.classList.remove('on'); last = now(); acc = 0; }
      if (k === 'quit') { over = 'quit'; cleanup(); resolve({ outcome: 'quit', game, shown }); }
      if (k === 'next') nextCard();
    });
    wrap.addEventListener('click', (e) => { if (finale && finale.ready && !e.target.closest('button')) finish(); });
    const onResize = () => { if (alive) layout(); };
    addEventListener('resize', onResize);

    // ── the "new" cards (what is new in this level; shown once — the hall keeps them in G.ulam.seen)
    let cardI = 0;
    function nextCard() {
      if (cardI >= cards.length) { paused = false; ov.classList.remove('on'); last = now(); acc = 0; if (intro) introBanner(); return; }
      const c = cards[cardI++]; shown.push(c.id);
      ov.innerHTML = `<div class="mg-card"><span class="tag">חדש!</span><h2>${esc(c.title)}</h2><canvas width="240" height="96" style="width:240px;height:96px"></canvas><p>${esc(c.text)}</p><button class="mg-btn go" data-a="next">${cardI >= cards.length ? 'לבנות!' : 'הבא'}</button></div>`;
      ov.classList.add('on');
      try { cardArt(ov.querySelector('canvas'), c.id); } catch (e) { /* the drawing is a nicety */ }
      sfx('chime');
    }
    function cardArt(c, id) {
      const q = c.getContext('2d'), d2 = Math.min(2, globalThis.devicePixelRatio || 1); c.width = 240 * d2; c.height = 96 * d2; q.scale(d2, d2);
      q.fillStyle = lin(q, 0, 0, 0, 96, [[0, '#9CC6EC'], [1, '#F2DDB4']]); q.beginPath(); q.roundRect(0, 0, 240, 96, 14); q.fill();
      q.fillStyle = lin(q, 0, 74, 0, 96, [[0, '#E2C28C'], [1, '#8A6A45']]); q.fillRect(70, 74, 100, 22);
      const A = artFor(Math.round(20 * d2));
      const put = (key, rot, x, y, hz = {}, cs = 20) => { const o = orient(key, rot); for (const [cc, rr] of o.cells) q.drawImage(A.stone(key, hz), x + cc * cs, y + rr * cs, cs, cs); };
      const hz = { slip: { slip: true }, heavy: { heavy: true } }[id.split(':')[1]] || {};
      if (id.endsWith(':race')) { put('O', 0, 100, 34); put('I', 1, 140, -6); q.strokeStyle = '#FFD24A'; q.lineWidth = 3; q.setLineDash([8, 5]); q.beginPath(); q.moveTo(0, 18); q.lineTo(240, 18); q.stroke(); q.setLineDash([]); q.fillStyle = '#F2A81D'; q.beginPath(); q.moveTo(196, 18); q.lineTo(196, -2); q.lineTo(222, 4); q.lineTo(196, 10); q.fill(); }
      else if (id.endsWith(':puzzle')) { put('I', 0, 80, 54); put('O', 0, 100, 14); q.strokeStyle = '#BDEBFF'; q.lineWidth = 5; q.shadowColor = '#8FD0FF'; q.shadowBlur = 10; q.beginPath(); q.moveTo(0, 30); q.lineTo(240, 30); q.stroke(); q.shadowBlur = 0; }
      else if (id.endsWith(':survival')) { put('T', 2, 90, 34); for (let k = 0; k < 3; k++) heart(q, 30 + k * 30, 30, 12, k < 2 ? 1 : 0.3); }
      else if (id.endsWith(':help')) { put('O', 0, 100, 34); q.strokeStyle = '#FFD24A'; q.lineWidth = 3; q.shadowColor = '#FFD040'; q.shadowBlur = 10; q.strokeRect(101, 35, 38, 38); q.shadowBlur = 0; }
      else if (id.endsWith(':big')) { const B2 = artFor(Math.round(30 * d2)); const o = orient('L', 1); for (const [cc, rr] of o.cells) q.drawImage(B2.stone('L'), 75 + cc * 30, 14 + rr * 30, 30, 30); }
      else if (id.endsWith(':lock')) { put('S', 0, 90, 34); q.strokeStyle = '#6E7A8A'; q.lineWidth = 3; for (let j = -1; j <= 1; j++) { q.beginPath(); q.ellipse(120 + j * 10, 44, 7, 4.5, 0, 0, Math.PI * 2); q.stroke(); } }
      else if (id.endsWith(':wind')) { put('I', 0, 80, 54); q.strokeStyle = 'rgba(255,255,255,0.9)'; q.lineWidth = 2.5; for (let k = 0; k < 4; k++) { q.beginPath(); q.moveTo(20 + k * 12, 14 + k * 9); q.quadraticCurveTo(60 + k * 12, 8 + k * 9, 100 + k * 12, 14 + k * 9); q.stroke(); } q.fillStyle = '#2F6FB5'; q.beginPath(); q.moveTo(200, 10); q.lineTo(230, 18); q.lineTo(200, 26); q.fill(); }
      else put('T', 2, 90, 34, hz);
    }
    function heart(q, x, y, r, a = 1, cracked = false) {
      q.save(); q.globalAlpha = a; q.translate(x, y);
      q.fillStyle = a < 1 ? '#6A5A5A' : lin(q, 0, -r, 0, r, [[0, '#FF8A7A'], [0.6, '#E0241A'], [1, '#9A0F08']]);
      q.beginPath(); q.moveTo(0, r * 0.9); q.bezierCurveTo(-r * 1.3, -r * 0.1, -r * 0.6, -r * 1.1, 0, -r * 0.4); q.bezierCurveTo(r * 0.6, -r * 1.1, r * 1.3, -r * 0.1, 0, r * 0.9); q.fill();
      q.strokeStyle = a < 1 ? 'rgba(255,255,255,0.3)' : '#FFFFFF'; q.lineWidth = 1.5; q.stroke();
      if (a >= 1) { q.fillStyle = 'rgba(255,255,255,0.55)'; q.beginPath(); q.ellipse(-r * 0.4, -r * 0.35, r * 0.22, r * 0.14, -0.6, 0, Math.PI * 2); q.fill(); }
      if (cracked) { q.strokeStyle = '#2A0A04'; q.lineWidth = 2; q.beginPath(); q.moveTo(0, -r * 0.4); q.lineTo(-r * 0.2, 0); q.lineTo(r * 0.15, r * 0.25); q.lineTo(0, r * 0.8); q.stroke(); }
      q.restore();
    }

    // ── the goal board (left) and the queue (right)
    function text(str, x, y, size, col = '#FFF6E0', weight = 800, align = 'right', font = FONT, dir = 'rtl', stroke = 0) {
      g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.direction = dir;
      if (stroke) { g.lineWidth = stroke; g.strokeStyle = 'rgba(30,15,0,0.75)'; g.lineJoin = 'round'; g.strokeText(str, x, y); }
      g.fillStyle = col; g.fillText(str, x, y);
    }
    function panel(x, y, w, h, fill = 'rgba(42,26,10,0.72)') {
      g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 10; g.shadowOffsetY = 3;
      g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, 14); g.fill(); g.restore();
      g.strokeStyle = 'rgba(255,214,120,0.45)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x + 0.75, y + 0.75, w - 1.5, h - 1.5, 13.5); g.stroke();
    }
    const fmtC = (x) => { const v = Math.round(x * 2) / 2; return v === 1 ? 'תא אחד' : `${String(v).replace('.5', '.5')} תאים`; };
    function marks() {
      // which of רגיל / טוב / מושלם are still in reach (lit), achieved (gold), or lost (dim)
      const won = game.status === 'won', dead = game.status === 'fail', L = game.lives, u = game.used;
      if (mode === 'race') {
        const done = (lim) => (won ? (u <= lim ? 'on' : 'lost') : dead ? 'lost' : (u > lim || (u >= lim && game.settled && !game.descending && game.pending === 0)) ? 'lost' : 'wait');
        return [done(def.N), done(def.G), done(def.P)];
      }
      const st = (need) => (L < need ? 'lost' : won ? 'on' : dead ? 'lost' : 'wait');
      const pl = perfectLine(def);   // ── u143 review 1 (T4) ── over the gold line, "מושלם" is out of reach
      if (pl != null && game.height > pl + 0.02) return [st(1), st(2), 'lost'];
      if (won && game.grade() !== 'perfect') return [st(1), st(2), 'lost'];
      return [st(1), st(2), st(3)];
    }
    function drawBoard(t) {
      const u = UI, x = 8, w = PW - 16, top = Math.round(66 * Math.min(1.2, u)), R = x + w - 10 * u, L = x + 10 * u;
      const big = Math.round(30 * u), hr = Math.round((mode === 'survival' ? 14 : 11) * u), mh = Math.round(24 * u), line = 15 * u;
      // the panel fits its content (and never runs into "סובב")
      const head = 22 * u + 12 * u + big + 6 * u;
      const body = mode === 'race' ? 14 * u + 10 * u + 12 * u : (mode === 'puzzle' ? 16 * u : 0) + hr * 2 + 8 * u;
      const want = head + body + 4 * u + mh + 10 * u + 3 * line + 14 * u;
      const maxH = H - rotTop() - 10 - top;
      const showReq = want <= maxH;
      const h = Math.min(maxH, showReq ? want + 16 * u : want - 3 * line - 4 * u);   // + the air under the last row ("מושלם" was cut)
      panel(x, top, w, h);
      let y = top + 16 * u;
      text(title, R, y, Math.round(15 * u), '#FFE7A8', 900, 'right', SERIF); y += 22 * u;
      if (mode === 'race') {
        const d = Math.max(0, def.H - game.height);
        text('לדגל:', R, y, 13 * u, '#F8E6C2', 800); y += 12 * u;
        text(game.status === 'won' ? 'הגעת!' : fmtC(d), R - 2, y + big * 0.5, big * 0.82, game.status === 'won' ? '#FFE27A' : '#FFFFFF', 900, 'right', SERIF, 'rtl', 4); y += big + 6 * u;
        text(`אבנים: ${game.used} / ${def.N}`, R, y, 13 * u, '#F8E6C2', 800); y += 14 * u;
        // the height bar with the flag
        const bw = w - 20 * u, bh = 10 * u; g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(L, y, bw, bh, bh / 2); g.fill();
        const fr = Math.min(1, game.height / def.H); if (fr > 0.01) { g.fillStyle = lin(g, L + bw, 0, L + bw - bw * fr, 0, GOLD); g.beginPath(); g.roundRect(L + bw - bw * fr, y, bw * fr, bh, bh / 2); g.fill(); }
        g.fillStyle = '#F2A81D'; g.beginPath(); g.moveTo(L + 2, y - 12 * u); g.lineTo(L + 14 * u, y - 8 * u); g.lineTo(L + 2, y - 4 * u); g.fill(); g.strokeStyle = '#6A4A20'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L + 2, y - 12 * u); g.lineTo(L + 2, y + bh + 2); g.stroke();
        y += bh + 12 * u;
      } else {
        const n = game.inTower;
        text('אבנים:', R, y, 13 * u, '#F8E6C2', 800); y += 12 * u;
        text(`${Math.min(n, def.K)} / ${def.K}`, (R + L) / 2, y + big * 0.5, big * 0.82, n >= def.K ? '#FFE27A' : '#FFFFFF', 900, 'center', SERIF, 'ltr', 4); y += big + 6 * u;
        if (mode === 'puzzle') { const d = def.L - game.height; text(`עד הקו: ${d >= -0.02 ? fmtC(Math.max(0, d)) : 'חצית!'}`, R, y, 13 * u, d < 1 ? '#FFC0A0' : '#CFEFFF', 800); y += 16 * u; }
        // the three hearts (28 px in survival)
        for (let k = 0; k < 3; k++) {
          const cx = R - hr - k * (hr * 2 + 8 * u), cy = y + hr;
          const lost = k >= game.lives, cr = heartCrack && heartCrack.k === k && t - heartCrack.t0 < 700;
          const sh = cr ? Math.sin((t - heartCrack.t0) / 30) * 3 : 0;
          heart(g, cx + sh, cy, hr, lost && !cr ? 0.35 : 1, lost);
        }
        y += hr * 2 + 8 * u;
      }
      // the three marks: רגיל / טוב / מושלם
      const m = marks(), labs = ['רגיל', 'טוב', 'מושלם'], segW = (w - 20 * u) / 3, my = Math.min(y + 4 * u, top + h - mh - 8);
      m.forEach((stt, k) => {
        const sx = R - segW * (k + 1);
        g.save(); g.beginPath(); g.roundRect(sx + 1, my, segW - 2, mh, k === 2 ? [mh / 2, 0, 0, mh / 2] : k === 0 ? [0, mh / 2, mh / 2, 0] : 0);
        if (stt === 'on') { g.fillStyle = lin(g, 0, my, 0, my + mh, k === 0 ? [[0, '#FFFFFF'], [1, '#AEB8C6']] : GOLD); g.shadowColor = '#FFD040'; g.shadowBlur = 8; }
        else if (stt === 'lost') g.fillStyle = 'rgba(30,20,20,0.55)';
        else g.fillStyle = k === 2 ? 'rgba(255,214,90,0.3)' : k === 1 ? 'rgba(255,214,90,0.22)' : 'rgba(255,255,255,0.2)';
        g.fill(); g.shadowBlur = 0; g.strokeStyle = stt === 'lost' ? 'rgba(160,140,130,0.4)' : 'rgba(255,236,190,0.6)'; g.lineWidth = 1.2; g.stroke(); g.restore();
        text(labs[k], sx + segW / 2, my + mh / 2 + 1, (segW < 44 ? 10.5 : 12) * Math.min(1.3, u), stt === 'on' ? '#3A2200' : stt === 'lost' ? '#8E8576' : '#FFF6E0', 900, 'center');
        if (stt === 'lost') { g.strokeStyle = 'rgba(200,180,170,0.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx + 6, my + mh / 2); g.lineTo(sx + segW - 6, my + mh / 2); g.stroke(); }
      });
      // what each mark asks (when there is room)
      if (showReq) {
        let ly = my + mh + 10 * u + line / 2;
        const req = mode === 'race' ? [`עד ${def.N} אבנים`, `עד ${def.G} אבנים`, `עד ${def.P} אבנים`] : mode === 'puzzle' && perfectLine(def) != null ? ['לב אחד', '2 לבבות', '3 + קו זהב'] : ['לב אחד', '2 לבבות', '3 לבבות'];
        const fs = (w < 160 ? 10.5 : 11.5) * Math.min(1.3, u);
        for (let k = 0; k < 3; k++) {
          g.fillStyle = ['#D9DEE6', '#FFD45A', '#FFF1A8'][k]; g.beginPath(); g.arc(R - 4 * u, ly, 4 * u, 0, Math.PI * 2); g.fill();
          text(labs[k], R - 12 * u, ly, fs, ['#D9DEE6', '#FFD45A', '#FFF1A8'][k], 900); text(req[k], L, ly, fs, '#EDE2CF', 600, 'left'); ly += line;
        }
      }
    }
    const rotTop = () => { if (def.noTurn) return 14; const r = rotBtn.getBoundingClientRect(), q = wrap.getBoundingClientRect(); return H - (r.top - q.top); };   // (── u143 review 1 ── no "סובב" on level 1: the board may run down to the bottom margin)
    function drawQueue(t) {
      const u = UI, x = W - RW + 4, w = RW - 12, top = 10;
      const q = game.queue(3);
      const hasHelp = def.help > 0;
      // the room above "חיזוק" (or "הנח")
      const b = (helpBtn || dropBtn).getBoundingClientRect(), q0 = wrap.getBoundingClientRect(), room = b.top - q0.top - top - 8;
      const labH = 20 * u, pad = 10 * u;
      let boxes = [48, 36, 36].slice(0, Math.max(1, q.length)).map((v) => v * u);
      let helpH = hasHelp ? 24 * u : 0;
      let total = labH + boxes.reduce((a, c) => a + c + pad, 0) + 6 + helpH;
      if (total > room && helpH) { helpH = 0; total -= 24 * u; }                 // (the button carries the count too)
      if (total > room) { const k = Math.max(0.6, (room - labH - 6 - boxes.length * pad) / boxes.reduce((a, c) => a + c, 0)); boxes = boxes.map((v) => v * k); total = labH + boxes.reduce((a, c) => a + c + pad, 0) + 6; }
      panel(x, top, w, total, 'rgba(42,26,10,0.66)');
      text('הבאות', x + w - 10 * u, top + labH * 0.62, 12.5 * u, '#F8E6C2', 800);
      let y = top + labH + 2;
      if (!q.length) text('אין עוד', x + w / 2, y + 20, 12 * u, '#C9B9A8', 700, 'center');
      q.forEach((sp, k) => {
        const bh = boxes[k], bx = x + 6, bw = w - 12;
        g.fillStyle = k === 0 ? 'rgba(255,236,190,0.18)' : 'rgba(255,255,255,0.07)'; g.beginPath(); g.roundRect(bx, y, bw, bh + pad * 0.6, 10); g.fill();
        if (k === 0) { g.strokeStyle = 'rgba(255,214,90,0.55)'; g.lineWidth = 1.5; g.stroke(); }
        const o = orient(sp.key, 0);
        const cs2 = Math.min((bh - 2) / o.h, (bw - 14) / o.w, bh / 2) * (sp.haz.big ? 1 : 0.82);
        const ox = bx + (bw - o.w * cs2) / 2, oy = y + pad * 0.3 + (bh - o.h * cs2) / 2;
        const sp2 = art.stone(sp.key, sp.haz);
        for (const [cc, rr] of o.cells) g.drawImage(sp2, ox + cc * cs2, oy + rr * cs2, cs2, cs2);
        // the hazard tags
        let ty = y + bh - 1; const tags = [];
        if (sp.haz.slip) tags.push(['חלקה', '#CFE6FF', '#1D4F80']); if (sp.haz.heavy) tags.push(['כבדה', '#55555E', '#FFFFFF']);
        if (sp.haz.big) tags.push(['גדולה', '#F2C27A', '#3A2304']); if (sp.haz.lock) tags.push(['נעולה', '#BFC8D4', '#2A3340']);
        const fs = 10 * Math.min(1.25, u);
        for (const [lab, bgc, fg] of tags.slice(0, 2)) { g.font = `900 ${fs}px ${FONT}`; const tw = g.measureText(lab).width + 10; g.fillStyle = bgc; g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1; g.beginPath(); g.roundRect(bx + 2, ty - fs * 0.75, tw, fs * 1.5, fs * 0.75); g.fill(); g.stroke(); text(lab, bx + 2 + tw / 2, ty + 0.5, fs, fg, 900, 'center'); ty -= fs * 1.7; }
        y += bh + pad;
      });
      if (helpH) text(`חיזוק ×${game.help}`, x + w / 2, y + helpH * 0.4, 13 * u, game.help ? '#FFE27A' : '#8E8576', 900, 'center');
    }

    function drawFx(t, dt) {
      for (let k = P.length - 1; k >= 0; k--) {
        const p = P[k], a = (t - p.t0) / p.life; if (a >= 1) { P.splice(k, 1); continue; }
        const d = t - p.t0, x = p.x + p.vx * d, y = p.y + p.vy * d + p.g * d * d;
        g.globalAlpha = (1 - a) * (p.dust ? 0.8 : 1); g.fillStyle = p.col;
        if (p.spark) { g.globalCompositeOperation = 'lighter'; g.beginPath(); g.arc(x, y, p.size, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = 'source-over'; }
        else { g.beginPath(); g.arc(x, y, p.size * (1 + a * 1.5), 0, Math.PI * 2); g.fill(); }
      }
      g.globalAlpha = 1;
      for (let k = floaters.length - 1; k >= 0; k--) { const f = floaters[k], q = (t - f.t0) / 1000; if (q > 1) { floaters.splice(k, 1); continue; } g.globalAlpha = q > 0.7 ? (1 - q) / 0.3 : 1; text(f.text, f.x, f.y - q * 40, 22 + 6 * Math.sin(Math.min(1, q * 4) * Math.PI / 2), '#FFF3C0', 900, 'center', SERIF, 'ltr', 4); g.globalAlpha = 1; }
      if (rays && !REDUCED()) {
        const q = (t - rays) / 2600; if (q > 1) rays = 0;
        else { g.save(); g.globalAlpha = q < 0.15 ? q / 0.15 : q > 0.75 ? (1 - q) / 0.25 : 1; g.translate(fx0, Math.max(TOPM, Y(-game.height * CELL))); g.rotate(t / 2400); for (let k = 0; k < 14; k++) { g.rotate(Math.PI * 2 / 14); const gr = g.createLinearGradient(0, 0, Math.max(W, H), 0); gr.addColorStop(0, 'rgba(255,236,160,0.5)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.max(W, H), -60); g.lineTo(Math.max(W, H), 60); g.fill(); } g.restore(); }
      }
      if (t - flash < 600) { g.save(); g.globalAlpha = 0.55 * (1 - (t - flash) / 600); g.fillStyle = rad(g, W / 2, H * 0.42, 0, Math.max(W, H) * 0.7, [[0, '#FFFFFF'], [0.4, '#FFF2B0'], [1, 'rgba(255,200,60,0)']]); g.fillRect(0, 0, W, H); g.restore(); }
      for (let k = banners.length - 1; k >= 0; k--) {
        const b = banners[k], q = (t - b.t0) / b.dur; if (q > 1) { banners.splice(k, 1); continue; }
        const pop = q < 0.18 ? 0.5 + 0.7 * ease(q / 0.18) : q > 0.8 ? 1 - (q - 0.8) * 1.5 : 1 + 0.03 * Math.sin(q * 20);
        g.save(); g.translate(fx0, b.y); g.scale(pop, pop); g.globalAlpha = q > 0.8 ? 1 - (q - 0.8) * 5 : 1;
        g.font = `900 ${b.size}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        const fit = Math.min(1, ((W - PW - RW) * 0.96) / Math.max(1, g.measureText(b.text).width)); g.scale(fit, fit);
        if (b.pill) { const tw = g.measureText(b.text).width + b.size * 1.2; g.fillStyle = 'rgba(30,16,4,0.62)'; g.beginPath(); g.roundRect(-tw / 2, -b.size * 0.8, tw, b.size * 1.6, b.size * 0.8); g.fill(); }
        g.lineWidth = Math.max(4, b.size * 0.16); g.strokeStyle = '#3A1E04'; g.lineJoin = 'round'; g.strokeText(b.text, 0, 0);
        g.fillStyle = lin(g, 0, -b.size / 2, 0, b.size / 2, b.col); g.fillText(b.text, 0, 0);
        if (b.sub) { g.font = `900 ${b.size * 0.45}px ${FONT}`; g.lineWidth = 4; g.strokeText(b.sub, 0, b.size * 0.75); g.fillStyle = '#FFF'; g.fillText(b.sub, 0, b.size * 0.75); }
        g.restore();
      }
      if (perfectFx) {
        // "מושלם": the whole screen — rays, gold rain and the word
        const q = (t - perfectFx) / 3000;
        if (q <= 1) {
          g.save(); g.globalAlpha = q < 0.1 ? q / 0.1 : q > 0.85 ? (1 - q) / 0.15 : 1;
          g.fillStyle = 'rgba(40,20,0,0.45)'; g.fillRect(0, 0, W, H);
          g.translate(W / 2, H / 2); g.rotate(t / 1600);
          for (let k = 0; k < 16; k++) { g.rotate(Math.PI * 2 / 16); g.fillStyle = 'rgba(255,220,120,0.2)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.max(W, H), -50); g.lineTo(Math.max(W, H), 50); g.closePath(); g.fill(); }
          g.restore();
          g.save(); g.globalAlpha = q < 0.1 ? q / 0.1 : q > 0.85 ? (1 - q) / 0.15 : 1;
          const sz = Math.min(W * 0.14, H * 0.24) * (q < 0.15 ? 0.5 + 3.3 * q : 1);
          g.font = `900 ${sz}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
          g.lineWidth = sz * 0.14; g.strokeStyle = '#3A1E04'; g.lineJoin = 'round'; g.strokeText('מושלם!', W / 2, H * 0.46);
          g.fillStyle = lin(g, 0, H * 0.46 - sz / 2, 0, H * 0.46 + sz / 2, GOLD); g.fillText('מושלם!', W / 2, H * 0.46);
          g.restore();
          if (Math.random() < 0.7) sparks(Math.random() * W, Math.random() * H * 0.8, 4);
        } else perfectFx = null;
      }
      if (finale && t >= finale.t0 && !perfectFx) {
        const q = Math.min(1, (t - finale.t0) / 400), won = finale.kind === 'won';
        if (!won || t - finale.t0 > 1450) {   // after the first title (הדגל!) is gone
          g.save(); g.globalAlpha = q * 0.5; g.fillStyle = won ? 'rgba(60,30,0,1)' : 'rgba(16,10,34,1)'; g.fillRect(0, 0, W, H); g.restore();
          const sz = Math.min(W * 0.07, H * 0.13) * (0.7 + 0.3 * ease(q));
          const WHY = { line: 'המגדל חצה את קו האור', lives: 'נגמרו הלבבות', stones: 'נגמרו האבנים' };
          const msg = won ? { perfect: 'מושלם!', good: 'טוב!', ok: 'הצלחת!' }[finale.grade] || 'הצלחת!' : WHY[finale.why] || 'לא הפעם';
          const sub = won ? (mode === 'race' ? `הגעת לדגל ב־${game.used} אבנים` : `${game.inTower} אבנים במגדל · ${game.lives === 1 ? 'לב אחד' : game.lives + ' לבבות'}`) : 'נסו שוב: זה בחינם';
          g.save(); g.globalAlpha = q;
          g.font = `900 ${sz}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
          g.lineWidth = sz * 0.14; g.strokeStyle = '#2A1404'; g.lineJoin = 'round'; g.strokeText(msg, W / 2, H * 0.42);
          g.fillStyle = won ? lin(g, 0, H * 0.42 - sz / 2, 0, H * 0.42 + sz / 2, GOLD) : '#E8E0F4'; g.fillText(msg, W / 2, H * 0.42);
          g.font = `800 ${Math.max(15, sz * 0.4)}px ${FONT}`; g.lineWidth = 4; g.strokeText(sub, W / 2, H * 0.42 + sz * 0.9); g.fillStyle = '#FFF6E0'; g.fillText(sub, W / 2, H * 0.42 + sz * 0.9);
          if (finale.ready) { g.font = `700 ${Math.max(12, sz * 0.26)}px ${FONT}`; g.globalAlpha = q * (0.6 + 0.4 * Math.sin(t / 300)); g.fillStyle = '#FFF6E0'; g.fillText('הקישו להמשך', W / 2, H * 0.42 + sz * 1.6); }
          g.restore();
        }
      }
    }

    function syncButtons() {
      const can = game.canDrop();
      // ── u143 review 1 (T2) ── waiting says what it waits for: "המגדל נרגע…" (or "יורדת…" while the stone is on its way down);
      // when the tower settles, a soft tick and the button pops back to gold
      const lab = can || over ? 'הנח' : game.descending ? 'יורדת…' : game.status === 'play' && !game.settled ? 'המגדל<br>נרגע…' : 'רגע…';
      if (lab !== dropLab) { dropLab = lab; const sp = dropBtn.querySelector('span'); if (sp) sp.innerHTML = lab; dropBtn.setAttribute('aria-label', lab.replace('<br>', ' ')); }
      if (dropWas === false && can && !over && game.used > 0) { dropBtn.classList.remove('pop'); void dropBtn.offsetWidth; dropBtn.classList.add('pop'); sfx('tick'); haptic(5); }
      dropWas = can;
      dropBtn.classList.toggle('wait', !can && !over);
      dropBtn.classList.toggle('ready', can && game.used === 0 && !over);
      const h = game.hang;
      rotBtn.classList.toggle('lock', !!(h && (h.haz.lock || h.key === 'O')));
      if (helpBtn) { helpBtn.classList.toggle('off', !game.canReinforce()); const i = helpBtn.querySelector('i'); if (i.textContent !== String(game.help)) i.textContent = String(game.help); }
      const hide = !!over; for (const b of [rotBtn, dropBtn, helpBtn]) if (b) b.style.opacity = hide ? '0' : '';
    }

    function wantCam() {
      const topY = -game.height * CELL;
      let want = topY - 0.55 * 384;
      const h = game.hang; if (h) { const o = orient(h.key, h.rot); want = Math.min(want, h.bottom - o.h * h.cell - (TOPM - 6) / s); }
      return Math.min(want, -(0.55 * 384) - 0);   // never lower than the start (the platform's top at 45%)
    }
    function frame() {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const t = now();
      let dt = Math.min(0.1, (t - last) / 1000); last = t;
      // the fixed steps (0–4 a frame; past 4 the gathered time is dropped)
      if (!paused) {
        acc += dt * 1000;
        let n = 0;
        while (acc >= 1000 / 60 && n < 4) { const evs = game.tick(); onEvents(evs, t); acc -= 1000 / 60; n++; }
        if (n >= 4 && acc >= 1000 / 60) acc = 0;
        if (game.hang && game.hang.i !== lastHangI) { lastHangI = game.hang.i; if (!hangPop || t - hangPop > 400) hangPop = t; }
      }
      if (paused) dt = 0;
      if (def.wind && !windSaid && game.stones.some((q) => q.state === 'free' && q.body.position.y < -def.wind.from * CELL)) { windSaid = true; sfx('wind'); }
      // the camera: the tower's top at 45% of the game's height from the bottom, the hanging stone always in view
      const want = wantCam();
      camWant = want;
      cam = cam == null ? want : cam + (want - cam) * Math.min(1, dt * 6);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.drawImage(bg, 0, 0, W, H);
      drawQuarry(t);
      const sa = shake.a * Math.max(0, 1 - (t - shake.t) / 300);
      g.save(); if (sa > 0.05) g.translate((Math.random() - 0.5) * sa, (Math.random() - 0.5) * sa);
      drawPlatform(); drawRuler(); drawWind(t); drawGoalLine(t);
      for (const st of game.stones) if (st.state !== 'fallen') drawBody(st, t);
      drawFallen(t, dt);
      if (!over) drawHang(t);
      g.restore();
      drawBoard(t); drawQueue(t);
      drawFx(t, dt);
      syncButtons();
    }
    layout();
    if (cards.length) nextCard(); else if (intro) introBanner();
    // ── u143 review 1 (T3) ── the intro line sits in the open sky between the hanging stone and the tower's top (it never covers the
    // platform or the rock under it, even at 640×360); computed from the camera the first frame will have
    function introBanner() {
      const c0 = cam == null ? wantCam() : cam, Yc = (y) => TOPM + (y - c0) * s;
      const h = game.hang, top = Yc(-game.height * CELL), hb = h ? Yc(h.bottom) : TOPM + 40;
      const size = Math.max(16, Math.min(24, H * 0.05));
      const y = Math.max(TOPM + size, Math.min(top - size * 1.4, (hb + top) / 2));
      banner(intro, { size, dur: 2600, y, pill: true, col: [[0, '#FFFFFF'], [1, '#FFE7A8']] });
      introEnd = now() + 2700;   // (── u143 review 2 ── the legend waits for the intro line to go)
    }
    raf = requestAnimationFrame(frame);
    // the robot's window into the screen (positions in CSS px relative to the root)
    root.__migdal = {
      game,
      layout: () => ({ W, H, s, fx0, PW, RW, cam, TOPM, rot: box(rotBtn), drop: box(dropBtn), help: helpBtn ? box(helpBtn) : null, pause: box(pauseBtn) }),
      /** where a stone's box left edge is on the screen, for a drag */
      screenX: (x) => X(x), screenY: (y) => Y(y),
      get over() { return over; }, get paused() { return paused; },
      /** ── u143 review 2 ── the support legend's state (null when this run has none) */
      legend: () => leg && { on: leg.on, gone: leg.gone, box: leg.box && { ...leg.box } },
    };
    function box(b) { const r = b.getBoundingClientRect(), q = root.getBoundingClientRect(); return { x: r.left - q.left + r.width / 2, y: r.top - q.top + r.height / 2, w: r.width, h: r.height }; }
  });
}
const REDUCED = () => { try { return !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } };
function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
export { snap12, leftRange, artFor };
