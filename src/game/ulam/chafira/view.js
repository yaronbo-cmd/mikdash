/* ── u142 ── chafira/view.js — the dig site of "החפירה" (spec §6.1–6.3; Royal Match's Hidden Temple, with number clues).
 *
 *   const r = await dig({ root, site, game, practice, owned:Set, sfx(name), haptic(ms) });
 *   // r = { end:'quit'|'out'|'done', exposed:[find ids fully exposed during this entry] }
 *   openMyFinds(root, owned) → Promise (the "ממצאים שלי" screen: 8 cards with their source)
 *
 * One canvas over the whole screen: on the left the panel (the strikes of this entry, the total with its P / Q marks, and the
 * site's finds as exact silhouettes in the orientation they lie in; the tiles' two parts as two half-silhouettes), on the right the
 * earth grid. Tap = one pick strike (the pick swings, earth flies, dust, a sound and a buzz); a long press (or a right click) = the
 * flag "כאן יש משהו" (free). A fully exposed find opens its ceremony: the camera closes in, a brush cleans it, the find turns, its
 * name, one line and its source; a find already owned gets the short "עוד אחד כזה". Out of strikes: "הלוח נשמר". The pause
 * menu: continue, my finds, leave (the board is kept). Never a timer.
 * ── /u142 ── */
import { FINDS, FIND_IDS, findArt, drawWhole, boxOf, wholeBox } from './finds.js';
import { neigh, sizeOf } from './model.js';

const FONT = '"Heebo", system-ui, sans-serif';
const OLD_PANEL = false, OLD_LIST = false;   // ── u142 review round 1 ── the new strikes panel (drawCounter142) and list tiles (drawTile142)
const now = () => (globalThis.performance ? performance.now() : Date.now());
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const easeIO = (t) => { t = Math.min(1, Math.max(0, t)); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const NUMC = ['#000', '#1E6FD9', '#2E8B3A', '#D2342A', '#6A2BB5', '#9A4A10', '#0F8C8C', '#333', '#777'];
const lin = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
const rad = (g, x, y, r0, r1, stops) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
function rnd(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

/* ── styles (once) ── */
const CSS = `
.cf{position:absolute;inset:0;overflow:hidden;direction:rtl;font-family:${FONT};color:#3B2A14;user-select:none;-webkit-user-select:none;touch-action:none;background:#5B3E22}
.cf canvas.cf-cv{position:absolute;inset:0;display:block}
.cf-btn{position:absolute;min-width:44px;min-height:44px;border:0;border-radius:14px;font:800 15px ${FONT};color:#3B2408;cursor:pointer;
  background:linear-gradient(#FFE9A8,#F3C24E 55%,#D89A1E);box-shadow:0 3px 0 #9A6410,0 6px 12px rgba(0,0,0,.35),inset 0 1px 0 #FFF8D8;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 12px}
.cf-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #9A6410,0 3px 8px rgba(0,0,0,.35)}
.cf-btn.cf-stone{background:linear-gradient(#F6EEDB,#DCCBA4 60%,#BFA676);box-shadow:0 3px 0 #8E7650,0 6px 12px rgba(0,0,0,.3),inset 0 1px 0 #fff}
.cf-ov{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(25,14,4,.55);opacity:0;transition:opacity .25s;z-index:5}
.cf-ov.on{opacity:1}
.cf-card{position:relative;background:linear-gradient(#FFF8E6,#F3E3BD);border-radius:22px;box-shadow:0 10px 40px rgba(0,0,0,.5),inset 0 0 0 3px #E2C27A,inset 0 0 0 6px #FFF6DC;
  padding:18px 22px;text-align:center;max-width:min(92vw,560px);max-height:92vh;overflow:auto;transform:scale(.85);transition:transform .3s cubic-bezier(.2,1.4,.4,1)}
.cf-ov.on .cf-card{transform:scale(1)}
.cf-h{font:900 clamp(22px,5.4vh,34px) ${FONT};color:#7A4A08;margin:0 0 6px;text-shadow:0 2px 0 #FFF3C4}
.cf-p{font:600 clamp(13px,3.6vh,17px) ${FONT};margin:4px 0;line-height:1.35}
.cf-src{font:600 clamp(11px,3vh,14px) ${FONT};color:#6B5636;margin:4px 0}
.cf-tag{display:inline-block;font:800 12px ${FONT};color:#fff;background:#B5552A;border-radius:8px;padding:2px 8px;margin:2px 4px}
.cf-row{display:flex;gap:12px;justify-content:center;margin-top:12px;flex-wrap:wrap}
.cf-row .cf-btn{position:relative;min-height:48px;font-size:17px;padding:0 22px}
.cf-cer{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;gap:2vw;padding:2vh 3vw;box-sizing:border-box;
  background:radial-gradient(ellipse at 70% 50%,rgba(120,80,30,.92),rgba(30,16,4,.96) 70%);opacity:0;transition:opacity .35s}
.cf-cer.on{opacity:1}
.cf-cer canvas{flex:0 0 auto}
.cf-cer .cf-txt{flex:1 1 0;max-width:46vw;opacity:0;transform:translateY(12px);transition:opacity .4s,transform .4s;color:#FFF6DC;text-align:right}
.cf-cer .cf-txt.on{opacity:1;transform:none}
.cf-cer .cf-h{color:#FFD75E;text-shadow:0 2px 8px rgba(0,0,0,.6)}
.cf-cer .cf-p{color:#FFF6DC;text-shadow:0 1px 4px rgba(0,0,0,.6)}
.cf-cer .cf-src{color:#EBD9B0}
.cf-skip{position:absolute;top:10px;left:10px;z-index:7;font-size:14px}
.cf-toast{position:absolute;z-index:4;pointer-events:none;font:900 clamp(16px,4.6vh,26px) ${FONT};color:#FFE9A8;text-shadow:0 2px 0 #7A4A08;background:rgba(50,28,8,.82);border-radius:16px;padding:6px 16px;box-shadow:0 4px 14px rgba(0,0,0,.4),inset 0 0 0 2px rgba(255,215,94,.5);
  transform:translate(50%,-50%) scale(.6);opacity:0;transition:transform .35s cubic-bezier(.2,1.6,.4,1),opacity .3s;white-space:nowrap}
.cf-toast.on{opacity:1;transform:translate(50%,-50%) scale(1)}
.cf-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:min(94vw,1100px)}
.cf-fc{background:linear-gradient(#FFF8E6,#EEDCB2);border-radius:14px;padding:6px 8px 8px;box-shadow:0 4px 10px rgba(0,0,0,.35),inset 0 0 0 2px #E2C27A;text-align:center;min-height:44px}
.cf-fc canvas{display:block;margin:0 auto}
.cf-fc b{display:block;font:800 clamp(11px,2.9vh,14px) ${FONT};color:#6A3E06;margin-top:2px}
.cf-fc i{display:block;font:500 clamp(9px,2.4vh,12px) ${FONT};font-style:normal;color:#4A3720;line-height:1.25}
.cf-fc.no{background:linear-gradient(#D9CBAE,#BBA77F)}
.cf-fc.no b{color:#5A4A35}
.cf-mf{position:absolute;inset:0;z-index:8;background:radial-gradient(ellipse at 50% 30%,#7A5530,#3A240F);overflow:auto;display:flex;flex-direction:column;align-items:center;padding:10px 0 16px;opacity:0;transition:opacity .25s}
.cf-mf.on{opacity:1}
.cf-mf h2{font:900 clamp(20px,5vh,30px) ${FONT};color:#FFD75E;margin:4px 0 8px;text-shadow:0 2px 0 #5A3405}
`;
function styles() {
  if (document.getElementById('cf-css-142')) return;
  const s = document.createElement('style'); s.id = 'cf-css-142'; s.textContent = CSS; document.head.appendChild(s);
}
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* ── earth tiles (sprites) ── */
function earthTile(px, v) {
  const c = mkc(px, px), g = c.getContext('2d'), r = rnd(1000 + v * 77);
  const u = px;
  g.fillStyle = lin(g, 0, 0, u, u, [[0, '#A9773F'], [0.5, '#8E5F2E'], [1, '#6E4520']]);
  g.beginPath(); g.roundRect(u * 0.03, u * 0.03, u * 0.94, u * 0.94, u * 0.16); g.fill();
  for (let i = 0; i < 26; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,35,12,0.35)' : 'rgba(205,160,100,0.35)'; const s = u * (0.02 + r() * 0.05); g.beginPath(); g.arc(u * (0.12 + r() * 0.76), u * (0.12 + r() * 0.76), s, 0, Math.PI * 2); g.fill(); }
  for (let i = 0; i < 3; i++) { // pebbles
    const x = u * (0.2 + r() * 0.6), y = u * (0.2 + r() * 0.6), s = u * (0.05 + r() * 0.05);
    g.fillStyle = lin(g, x - s, y - s, x + s, y + s, [[0, '#E2D2B4'], [1, '#8A7656']]); g.beginPath(); g.ellipse(x, y, s * 1.3, s, r() * 3, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = lin(g, 0, 0, 0, u, [[0, 'rgba(255,230,180,0.35)'], [0.18, 'rgba(255,230,180,0)'], [0.82, 'rgba(0,0,0,0)'], [1, 'rgba(40,20,5,0.4)']]);
  g.beginPath(); g.roundRect(u * 0.03, u * 0.03, u * 0.94, u * 0.94, u * 0.16); g.fill();
  g.strokeStyle = 'rgba(50,28,8,0.45)'; g.lineWidth = Math.max(1, u * 0.025); g.stroke();
  return c;
}
function rockTile(px) {
  const c = earthTile(px, 9), g = c.getContext('2d'), u = px;
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = u * 0.08; g.shadowOffsetY = u * 0.05;
  g.fillStyle = lin(g, u * 0.2, u * 0.15, u * 0.8, u * 0.9, [[0, '#D8D4CC'], [0.45, '#9C968C'], [1, '#5E5952']]);
  g.beginPath(); g.moveTo(u * 0.18, u * 0.55); g.lineTo(u * 0.28, u * 0.22); g.lineTo(u * 0.6, u * 0.12); g.lineTo(u * 0.84, u * 0.36); g.lineTo(u * 0.86, u * 0.7); g.lineTo(u * 0.6, u * 0.88); g.lineTo(u * 0.3, u * 0.84); g.closePath(); g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(60,55,50,0.6)'; g.lineWidth = Math.max(1, u * 0.025);
  g.beginPath(); g.moveTo(u * 0.4, u * 0.2); g.lineTo(u * 0.48, u * 0.48); g.lineTo(u * 0.7, u * 0.56); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(u * 0.42, u * 0.3, u * 0.12, u * 0.06, -0.4, 0, Math.PI * 2); g.fill();
  return c;
}
function pitTile(px) {
  const c = mkc(px, px), g = c.getContext('2d'), u = px;
  g.fillStyle = '#E9D3A6'; g.beginPath(); g.roundRect(u * 0.02, u * 0.02, u * 0.96, u * 0.96, u * 0.12); g.fill();
  g.fillStyle = rad(g, u * 0.5, u * 0.55, u * 0.1, u * 0.75, [[0, 'rgba(255,248,225,0.9)'], [1, 'rgba(150,110,60,0.45)']]); g.fill();
  const r = rnd(5);
  for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(140,100,55,0.25)'; g.fillRect(u * (0.1 + r() * 0.8), u * (0.1 + r() * 0.8), u * 0.025, u * 0.025); }
  g.strokeStyle = 'rgba(110,75,35,0.55)'; g.lineWidth = Math.max(1, u * 0.03); g.beginPath(); g.roundRect(u * 0.03, u * 0.03, u * 0.94, u * 0.94, u * 0.12); g.stroke();
  g.fillStyle = lin(g, 0, 0, 0, u * 0.2, [[0, 'rgba(80,50,20,0.35)'], [1, 'rgba(80,50,20,0)']]); g.fillRect(u * 0.05, u * 0.04, u * 0.9, u * 0.18);
  return c;
}
function pickIcon(g, x, y, s, ang) {
  g.save(); g.translate(x, y); g.rotate(ang); g.lineCap = 'round';
  g.strokeStyle = lin(g, 0, 0, 0, s, [[0, '#B07A44'], [1, '#6E4520']]); g.lineWidth = s * 0.12;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, s); g.stroke();
  g.fillStyle = lin(g, -s * 0.5, -s * 0.1, s * 0.5, s * 0.1, [[0, '#9AA3AD'], [0.5, '#E8EEF3'], [1, '#6B7580']]);
  g.beginPath(); g.moveTo(-s * 0.55, s * 0.12); g.quadraticCurveTo(0, -s * 0.22, s * 0.55, s * 0.12); g.quadraticCurveTo(0, -s * 0.02, -s * 0.55, s * 0.12); g.fill();
  g.restore();
}
function flagIcon(g, x, y, s, wave) {
  g.save(); g.translate(x, y);
  g.strokeStyle = '#4A3018'; g.lineWidth = Math.max(1.5, s * 0.07); g.lineCap = 'round';
  g.beginPath(); g.moveTo(-s * 0.18, s * 0.4); g.lineTo(-s * 0.18, -s * 0.38); g.stroke();
  g.fillStyle = lin(g, 0, -s * 0.4, 0, 0, [[0, '#4FA3E8'], [1, '#1E5FA8']]);
  const w = Math.sin(wave) * s * 0.04;
  g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = s * 0.06; g.shadowOffsetY = s * 0.03;
  g.beginPath(); g.moveTo(-s * 0.16, -s * 0.4); g.quadraticCurveTo(s * 0.12, -s * 0.38 + w, s * 0.4, -s * 0.2); g.quadraticCurveTo(s * 0.12, -s * 0.04 - w, -s * 0.16, 0); g.closePath(); g.fill();
  g.shadowColor = 'transparent';
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(-s * 0.14, -s * 0.37); g.quadraticCurveTo(s * 0.1, -s * 0.34 + w, s * 0.3, -s * 0.22); g.lineTo(-s * 0.14, -s * 0.26); g.closePath(); g.fill();
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(-s * 0.18, s * 0.42, s * 0.16, s * 0.05, 0, 0, Math.PI * 2); g.fill();
  g.restore();
}
/* draws the art of one placed shape (or only some of its cells) at board coordinates */
function drawShapeArt(g, sh, ox, oy, cs, cells, C, alpha = 1) {
  const art = findArt(sh.find, cs, sh.part), b = boxOf(sh.find), Wc = b.w * cs, Hc = b.h * cs;
  g.save(); g.globalAlpha = alpha;
  if (cells) { g.beginPath(); for (const i of cells) { const r = (i / C) | 0, c = i % C; g.rect(ox + (c - sh.c) * cs + sh.c * cs, oy + r * cs, cs, cs); } g.clip(); }
  g.translate(ox + sh.c * cs, oy + sh.r * cs);
  if (FINDS[sh.find].shape.kind === 'L3') { g.translate(cs, cs); g.rotate(sh.rot * Math.PI / 2); g.translate(-cs, -cs); }
  else if (sh.rot === 1) { g.translate(Hc, 0); g.rotate(Math.PI / 2); }
  g.drawImage(art, 0, 0, Wc, Hc);
  g.restore();
}

/* ── the "ממצאים שלי" screen ── */
export function openMyFinds(root, owned) {
  styles();
  return new Promise((resolve) => {
    const ov = el('div', 'cf-mf'); ov.setAttribute('dir', 'rtl');
    ov.appendChild(el('h2', '', 'ממצאים שלי'));
    const grid = el('div', 'cf-grid'); ov.appendChild(grid);
    const H = Math.max(60, Math.min(120, (globalThis.innerHeight || 400) * 0.2));
    for (const id of FIND_IDS) {
      const f = FINDS[id], have = owned.has(id), card = el('div', 'cf-fc' + (have ? '' : ' no'));
      const cv = mkc(H * 1.6 * 2, H * 2); cv.style.width = H * 1.6 + 'px'; cv.style.height = H + 'px';
      const g = cv.getContext('2d'); g.scale(2, 2);
      if (have) { g.fillStyle = rad(g, H * 0.8, H * 0.5, 4, H, [[0, 'rgba(255,236,170,0.9)'], [1, 'rgba(255,236,170,0)']]); g.fillRect(0, 0, H * 1.6, H); }
      drawWhole(g, id, H * 0.12, H * 0.08, H * 1.36, H * 0.84);
      if (!have) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(58,40,22,0.92)'; g.fillRect(0, 0, H * 1.6, H); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#F3E3BD'; g.font = `900 ${H * 0.36}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', H * 0.8, H * 0.52); }
      card.appendChild(cv);
      card.appendChild(el('b', '', esc(f.name)));
      if (have) {
        card.appendChild(el('i', '', esc(f.line)));
        card.appendChild(el('i', '', 'מקור: ' + esc(f.source)));
        if (f.mark) card.appendChild(el('span', 'cf-tag', esc(f.mark)));
        if (f.note) card.appendChild(el('i', '', esc(f.note)));
      } else card.appendChild(el('i', '', 'עוד לא נמצא'));
      grid.appendChild(card);
    }
    const row = el('div', 'cf-row'), back = el('button', 'cf-btn', 'חזרה לחפירה'); row.appendChild(back); ov.appendChild(row);
    root.appendChild(ov); requestAnimationFrame(() => ov.classList.add('on'));
    back.onclick = () => { ov.classList.remove('on'); setTimeout(() => { ov.remove(); resolve(); }, 250); };
  });
}

/* ── the dig ── */
export function dig(o) {
  styles();
  const { root, site, game: G, practice = false } = o;
  const owned = o.owned || new Set();
  const sfx = (n) => { try { o.sfx && o.sfx(n); } catch (e) { /* */ } };
  const buzz = (ms) => { try { o.haptic && o.haptic(ms); } catch (e) { /* */ } };
  const C = site.cols, R = site.rows, N = sizeOf(site);
  const wrap = el('div', 'cf'); wrap.setAttribute('dir', 'rtl');
  const cv = el('canvas', 'cf-cv'); wrap.appendChild(cv);
  const g = cv.getContext('2d');
  const bPause = el('button', 'cf-btn cf-stone', '<span style="font-size:18px">❚❚</span>'); bPause.setAttribute('aria-label', 'השהיה');
  const bMine = el('button', 'cf-btn cf-stone', 'ממצאים שלי');
  wrap.appendChild(bPause); wrap.appendChild(bMine);
  root.appendChild(wrap);

  let W = 0, H = 0, dpr = 1, cs = 40, bx = 0, by = 0, lp = 160, sprites = null, bgCache = null;
  let cam = { x: 0, y: 0, z: 1 }, camFrom = null, camTo = null, camT0 = 0, camDur = 1;
  let shake = 0, locked = false, alive = true, raf = 0, liveUntil = 0;
  const reveal = new Float32Array(N).fill(1);      // 0 → 1: the earth cover crumbling away (1 = gone)
  const revealAt = new Float64Array(N);
  for (let i = 0; i < N; i++) reveal[i] = G.isOpen(i) ? 1 : 0;
  const glow = new Map();                          // shape k → t0 (a gold outline flash)
  const P = []; for (let i = 0; i < 260; i++) P.push({ on: 0 });
  const swings = [];                               // { i, t0 }
  const listGlow = new Map();                      // shape k → t0 (the list's silhouette lights)
  let findGlow = null;                             // ── u142 review round 1 ── { ks, t0 }: the whole find lit before its ceremony
  const exposed = [];
  let endResolve = null;
  const ended = new Promise((r) => { endResolve = r; });
  const tPress = { id: null, i: -1, x: 0, y: 0, t: 0, timer: 0, flagged: false };

  const live = (ms) => { liveUntil = Math.max(liveUntil, now() + ms); kick(); };
  function kick() { if (!raf && alive) raf = requestAnimationFrame(frame); }

  /* layout: the panel on the left, the board on the right; cells never under 44 CSS px when the screen allows */
  function resize() {
    const rr = root.getBoundingClientRect();
    W = Math.max(320, rr.width || globalThis.innerWidth || 844); H = Math.max(240, rr.height || globalThis.innerHeight || 390);
    dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
    lp = clamp(W * 0.25, 150, 330);
    const pad = clamp(H * 0.03, 8, 22), aw = W - lp - pad * 2.2, ah = H - pad * 2;
    cs = Math.floor(Math.min(aw / C, ah / R, 104));
    bx = lp + pad * 1.4 + (aw - cs * C) / 2; by = pad + (ah - cs * R) / 2;
    const bs = clamp(H * 0.13, 44, 58);
    Object.assign(bPause.style, { left: '10px', top: '10px', width: bs + 'px', height: bs + 'px', padding: 0 });
    Object.assign(bMine.style, { left: 10 + bs + 8 + 'px', top: '10px', height: bs + 'px', width: lp - bs - 26 + 'px', fontSize: clamp(H * 0.036, 12, 16) + 'px', padding: '0 6px' });
    const px = Math.round(cs * dpr);
    sprites = { earth: [0, 1, 2, 3].map((v) => earthTile(px, v)), rock: rockTile(px), pit: pitTile(px) };
    bgCache = null; live(50);
  }
  function background() {
    const c = mkc(W * dpr, H * dpr), b = c.getContext('2d'); b.scale(dpr, dpr);
    // the excavation: dry earth around, the trench a little darker, the panel a board of wood and parchment
    b.fillStyle = lin(b, 0, 0, W, H, [[0, '#C9A06A'], [0.5, '#B48552'], [1, '#8F6236']]); b.fillRect(0, 0, W, H);
    const r = rnd(77);
    for (let i = 0; i < 380; i++) { b.fillStyle = r() < 0.5 ? 'rgba(90,55,20,0.18)' : 'rgba(255,235,190,0.18)'; const s = 1 + r() * 3; b.beginPath(); b.arc(r() * W, r() * H, s, 0, Math.PI * 2); b.fill(); }
    for (let i = 0; i < 18; i++) { const x = lp + r() * (W - lp), y = r() * H, s = 4 + r() * 9; b.fillStyle = lin(b, x - s, y - s, x + s, y + s, [[0, '#E9DCC0'], [1, '#8E7A58']]); b.beginPath(); b.ellipse(x, y, s * 1.3, s, r() * 3, 0, Math.PI * 2); b.fill(); }
    // the trench under the grid
    const m = cs * 0.22;
    b.save(); b.shadowColor = 'rgba(40,20,5,0.6)'; b.shadowBlur = 18; b.shadowOffsetY = 6;
    b.fillStyle = '#5E3B1C'; b.beginPath(); b.roundRect(bx - m, by - m, cs * C + m * 2, cs * R + m * 2, m); b.fill(); b.restore();
    b.fillStyle = lin(b, 0, by - m, 0, by + m, [[0, 'rgba(0,0,0,0.35)'], [1, 'rgba(0,0,0,0)']]); b.fillRect(bx - m, by - m, cs * C + m * 2, m * 2);
    // the excavation strings and their pegs
    b.strokeStyle = 'rgba(250,245,230,0.75)'; b.lineWidth = 1.4;
    b.beginPath(); b.rect(bx - m * 0.55, by - m * 0.55, cs * C + m * 1.1, cs * R + m * 1.1); b.stroke();
    for (const [x, y] of [[bx - m * 0.55, by - m * 0.55], [bx + cs * C + m * 0.55, by - m * 0.55], [bx - m * 0.55, by + cs * R + m * 0.55], [bx + cs * C + m * 0.55, by + cs * R + m * 0.55]]) {
      b.fillStyle = lin(b, x - 4, y - 4, x + 4, y + 4, [[0, '#E0B070'], [1, '#7A4E22']]); b.beginPath(); b.arc(x, y, Math.max(4, m * 0.32), 0, Math.PI * 2); b.fill();
    }
    // the panel
    b.save(); b.shadowColor = 'rgba(0,0,0,0.45)'; b.shadowBlur = 14; b.shadowOffsetX = 4;
    b.fillStyle = lin(b, 0, 0, lp, 0, [[0, '#6E4520'], [1, '#8A5A2E']]); b.fillRect(0, 0, lp, H); b.restore();
    for (let y = 0; y < H; y += 26) { b.strokeStyle = 'rgba(40,20,5,0.25)'; b.lineWidth = 1; b.beginPath(); b.moveTo(0, y + (y % 52 ? 3 : 0)); b.lineTo(lp, y); b.stroke(); }
    b.fillStyle = lin(b, 0, 0, lp, 0, [[0, 'rgba(0,0,0,0)'], [0.9, 'rgba(0,0,0,0)'], [1, 'rgba(255,220,160,0.25)']]); b.fillRect(0, 0, lp, H);
    return c;
  }

  const cellOf = (x, y) => {
    // screen → board, through the camera
    const X = (x - W / 2) / cam.z + W / 2 + cam.x, Y = (y - H / 2) / cam.z + H / 2 + cam.y;
    const c = Math.floor((X - bx) / cs), r = Math.floor((Y - by) / cs);
    return c >= 0 && c < C && r >= 0 && r < R ? r * C + c : -1;
  };
  const cellXY = (i) => ({ x: bx + (i % C + 0.5) * cs, y: by + (((i / C) | 0) + 0.5) * cs });

  /* ── particles ── */
  function emit(n, x, y, kind) {
    for (let k = 0; k < n; k++) {
      const p = P.find((q) => !q.on); if (!p) return;
      const a = Math.random() * Math.PI * 2, sp = kind === 'dust' ? 0.3 + Math.random() * 0.8 : kind === 'spark' ? 1.5 + Math.random() * 3 : 1.6 + Math.random() * 3.4;
      Object.assign(p, {
        on: 1, kind, x, y, t0: now(), life: kind === 'dust' ? 700 + Math.random() * 500 : kind === 'spark' ? 600 + Math.random() * 400 : 600 + Math.random() * 300,
        vx: Math.cos(a) * sp * cs * 0.04, vy: (kind === 'earth' ? -Math.abs(Math.sin(a)) * sp - 1.2 : Math.sin(a) * sp) * cs * 0.04,
        s: kind === 'dust' ? cs * (0.18 + Math.random() * 0.22) : kind === 'spark' ? cs * (0.03 + Math.random() * 0.04) : cs * (0.05 + Math.random() * 0.08),
        c: kind === 'earth' ? ['#8E5F2E', '#6E4520', '#B07A44', '#C9A06A'][(Math.random() * 4) | 0] : kind === 'spark' ? ['#FFF6C8', '#FFD75E', '#FFFFFF'][(Math.random() * 3) | 0] : 'rgba(225,195,150,1)',
        rot: Math.random() * 6,
      });
    }
    live(1300);
  }

  function draw(t) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!bgCache) bgCache = background();
    g.drawImage(bgCache, 0, 0, W, H);
    // the camera (the ceremony closes in on the find)
    if (camTo) {
      const k = easeIO((t - camT0) / camDur);
      cam = { x: camFrom.x + (camTo.x - camFrom.x) * k, y: camFrom.y + (camTo.y - camFrom.y) * k, z: camFrom.z + (camTo.z - camFrom.z) * k };
      if (k >= 1) camTo = null; else live(30);
    }
    const sx = shake > 0 ? (Math.random() - 0.5) * shake : 0, sy = shake > 0 ? (Math.random() - 0.5) * shake : 0;
    shake *= 0.85; if (shake < 0.3) shake = 0; else live(30);
    g.save();
    g.translate(W / 2 + sx, H / 2 + sy); g.scale(cam.z, cam.z); g.translate(-W / 2 - cam.x, -H / 2 - cam.y);
    const q0 = now(); drawBoard(t); const q1 = now(); drawParticles(t); const q2 = now();
    g.restore();
    perf.board += q1 - q0; perf.parts += q2 - q1; perf.n++;
    if (cam.z > 1.01) { g.fillStyle = rad(g, W / 2, H / 2, Math.min(W, H) * 0.3, Math.max(W, H) * 0.75, [[0, 'rgba(20,10,0,0)'], [1, `rgba(20,10,0,${Math.min(0.7, (cam.z - 1) * 0.8)})`]]); g.fillRect(0, 0, W, H); }
    const q3 = now(); drawPanel(t); perf.panel += now() - q3;
  }
  const perf = { board: 0, parts: 0, panel: 0, n: 0 };
  function drawBoard(t) {
    const L = G.layout, nums = G.nums, u = cs;
    const fsz = Math.round(u * 0.56);
    for (let i = 0; i < N; i++) {
      const r = (i / C) | 0, c = i % C, x = bx + c * u, y = by + r * u;
      if (G.isRock(i)) { g.drawImage(sprites.rock, x, y, u, u); continue; }
      let rv = reveal[i];
      if (G.isOpen(i) && rv < 1) { rv = Math.min(1, (t - revealAt[i]) / 260); if (rv < 0) rv = 0; reveal[i] = rv; live(30); }
      if (G.isOpen(i) && rv > 0) {
        g.drawImage(sprites.pit, x, y, u, u);
        const k = G.ownerOf(i);
        if (k >= 0 && L) {
          g.fillStyle = 'rgba(120,80,30,0.35)'; g.fillRect(x + u * 0.06, y + u * 0.06, u * 0.88, u * 0.88);
        } else if (nums && nums[i] > 0) {
          const pop = rv < 1 ? 0.6 + rv * 0.4 : 1;
          g.save(); g.translate(x + u / 2, y + u * 0.54); g.scale(pop, pop);
          g.font = `900 ${fsz}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.lineWidth = Math.max(3, u * 0.09); g.strokeStyle = 'rgba(255,250,235,0.95)'; g.lineJoin = 'round';
          g.strokeText(String(nums[i]), 0, 0);
          g.fillStyle = NUMC[nums[i]] || '#000'; g.fillText(String(nums[i]), 0, 0);
          g.restore();
        }
      }
      if (rv < 1) {
        // the earth cover (crumbling while it goes)
        g.save();
        if (rv > 0) { g.globalAlpha = 1 - rv; const s = 1 - rv * 0.35; g.translate(x + u / 2, y + u / 2 + rv * u * 0.15); g.scale(s, s); g.translate(-x - u / 2, -y - u / 2); }
        g.drawImage(sprites.earth[(r * 7 + c * 3) % 4], x, y, u, u);
        g.restore();
        if (G.isFlag(i) && rv === 0) flagIcon(g, x + u / 2, y + u * 0.52, u * 0.92, t / 300 + i);
      }
    }
    // the finds: the art over their opened cells, a gold rim when a shape is whole
    if (L) {
      L.forEach((sh, k) => {
        const open = sh.cells.filter((i) => G.isOpen(i) && reveal[i] > 0.3);
        if (!open.length) return;
        drawShapeArt(g, sh, bx, by, u, open, C);
        const g0 = glow.get(k);
        if (G.shapeDone(k)) {
          const a = g0 ? clamp(1 - (t - g0) / 1400, 0, 1) : 0;
          g.save(); g.strokeStyle = `rgba(255,215,94,${0.55 + a * 0.45})`; g.lineWidth = Math.max(2, u * 0.05 + a * u * 0.06);
          if (a > 0) { g.shadowColor = 'rgba(255,215,94,0.9)'; g.shadowBlur = u * 0.3 * a; live(30); }
          g.lineCap = 'round'; g.beginPath();
          const inS = new Set(sh.cells), m = 2;
          for (const i of sh.cells) {
            const r = (i / C) | 0, c = i % C, x = bx + c * u, y = by + r * u;
            if (!inS.has(i - C) || r === 0) { g.moveTo(x + m, y + m); g.lineTo(x + u - m, y + m); }
            if (!inS.has(i + C) || r === R - 1) { g.moveTo(x + m, y + u - m); g.lineTo(x + u - m, y + u - m); }
            if (c === 0 || !inS.has(i - 1)) { g.moveTo(x + m, y + m); g.lineTo(x + m, y + u - m); }
            if (c === C - 1 || !inS.has(i + 1)) { g.moveTo(x + u - m, y + m); g.lineTo(x + u - m, y + u - m); }
          }
          g.stroke(); g.restore();
        }
      });
    }
    // ── u142 review round 1 ── the whole find lit (both parts of the tiles, joined by a gold line), pulsing, until the ceremony ends
    if (findGlow && L) {
      const a = 0.75 + 0.25 * Math.sin((t - findGlow.t0) / 90), m = 1;
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      const path = new Path2D();
      for (const k of findGlow.ks) {
        const sh = L[k], inS = new Set(sh.cells);
        for (const i of sh.cells) {
          const r = (i / C) | 0, c = i % C, x = bx + c * u, y = by + r * u;
          if (!inS.has(i - C) || r === 0) { path.moveTo(x - m, y - m); path.lineTo(x + u + m, y - m); }
          if (!inS.has(i + C) || r === R - 1) { path.moveTo(x - m, y + u + m); path.lineTo(x + u + m, y + u + m); }
          if (c === 0 || !inS.has(i - 1)) { path.moveTo(x - m, y - m); path.lineTo(x - m, y + u + m); }
          if (c === C - 1 || !inS.has(i + 1)) { path.moveTo(x + u + m, y - m); path.lineTo(x + u + m, y + u + m); }
        }
      }
      g.fillStyle = `rgba(255,236,160,${0.18 * a})`;
      for (const k of findGlow.ks) for (const i of L[k].cells) g.fillRect(bx + (i % C) * u, by + ((i / C) | 0) * u, u, u);
      g.strokeStyle = 'rgba(90,50,0,0.7)'; g.lineWidth = Math.max(4, u * 0.12); g.stroke(path);
      g.shadowColor = '#FFD75E'; g.shadowBlur = u * 0.45 * a; g.strokeStyle = `rgba(255,224,110,${a})`; g.lineWidth = Math.max(3, u * 0.08); g.stroke(path);
      if (findGlow.ks.length > 1) {
        const ctr = findGlow.ks.map((k) => { const sh = L[k]; return [bx + (sh.c + sh.w / 2) * u, by + (sh.r + sh.h / 2) * u]; });
        g.setLineDash([u * 0.18, u * 0.14]); g.lineDashOffset = -(t - findGlow.t0) / 25;
        g.lineWidth = Math.max(3, u * 0.09); g.beginPath(); g.moveTo(ctr[0][0], ctr[0][1]); for (const [x, y] of ctr.slice(1)) g.lineTo(x, y); g.stroke();
        g.setLineDash([]);
        for (const [x, y] of ctr) { g.fillStyle = '#FFE9A8'; g.beginPath(); g.arc(x, y, Math.max(4, u * 0.1), 0, Math.PI * 2); g.fill(); }
      }
      g.restore(); live(30);
    }
    // the pick swinging
    for (let s = swings.length - 1; s >= 0; s--) {
      const w = swings[s], k = (t - w.t0) / 240;
      if (k > 1) { swings.splice(s, 1); continue; }
      const p = cellXY(w.i), ang = k < 0.55 ? -1.3 + (k / 0.55) * 1.7 : 0.4 - (k - 0.55) * 0.4;
      g.save(); g.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1; pickIcon(g, p.x + u * 0.42, p.y - u * 0.05, u * 0.85, ang); g.restore();
      live(30);
    }
  }
  function drawParticles(t) {
    for (const p of P) {
      if (!p.on) continue;
      const k = (t - p.t0) / p.life;
      if (k >= 1) { p.on = 0; continue; }
      p.x += p.vx; p.y += p.vy;
      if (p.kind === 'earth') p.vy += cs * 0.012; else if (p.kind === 'spark') { p.vy += cs * 0.004; p.vx *= 0.97; } else { p.vx *= 0.95; p.vy = p.vy * 0.95 - cs * 0.002; }
      g.save(); g.globalAlpha = p.kind === 'dust' ? (1 - k) * 0.55 : 1 - k * k;
      g.fillStyle = p.c;
      if (p.kind === 'dust') { g.beginPath(); g.arc(p.x, p.y, p.s * (1 + k * 1.6), 0, Math.PI * 2); g.fill(); }
      else if (p.kind === 'spark') { g.translate(p.x, p.y); g.rotate(p.rot + k * 4); g.fillRect(-p.s, -p.s * 0.3, p.s * 2, p.s * 0.6); g.fillRect(-p.s * 0.3, -p.s, p.s * 0.6, p.s * 2); }
      else { g.translate(p.x, p.y); g.rotate(p.rot + k * 6); g.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.8); }
      g.restore();
    }
  }
  /* the left panel: counters and the list */
  function drawPanel(t) {
    const top = 10 + clamp(H * 0.13, 44, 58) + 10, x0 = 10, w = lp - 20, st = G.state;
    const fs = clamp(H * 0.04, 12, 17);
    // the counter of this entry: the strikes left (big), then the site's total on a track with the P (gold) and Q (silver) marks
    const ch = OLD_PANEL ? clamp(H * 0.27, 92, 132) : clamp(H * 0.31, 104, 150);
    if (!OLD_PANEL) { drawCounter142(t, x0, top, w, ch); drawList(t, x0, top + ch + 10, w); return; }
    g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
    g.fillStyle = lin(g, 0, top, 0, top + ch, [[0, '#FFF6DC'], [1, '#EBD6A6']]); g.beginPath(); g.roundRect(x0, top, w, ch, 14); g.fill(); g.restore();
    g.strokeStyle = '#D8B060'; g.lineWidth = 2; g.beginPath(); g.roundRect(x0 + 2, top + 2, w - 4, ch - 4, 12); g.stroke();
    g.direction = 'rtl'; g.textBaseline = 'middle'; g.textAlign = 'center';
    const left = practice ? null : G.left();
    const low = left != null && left <= 3;
    const pulse = low ? 1 + Math.sin(t / 160) * 0.06 : 1; if (low) live(30);
    pickIcon(g, x0 + 16 + ch * 0.1, top + ch * 0.14, ch * 0.24, 0.55);
    g.save(); g.translate(x0 + w * 0.55, top + ch * 0.23); g.scale(pulse, pulse);
    g.font = `900 ${ch * (practice ? 0.22 : 0.3)}px ${FONT}`; g.fillStyle = low ? '#C2361F' : '#5A3405';
    g.fillText(practice ? 'אימון' : String(left), 0, 0); g.restore();
    g.font = `700 ${clamp(ch * 0.115, 10, 15)}px ${FONT}`; g.fillStyle = '#6B5636';
    g.fillText(practice ? 'בלי מכוש, בלי פרס' : 'מכות בכניסה הזו', x0 + w / 2, top + ch * 0.45, w - 12);
    const tot = st.totalStrikes, ty = top + ch * 0.79, tx0 = x0 + 14, tx1 = x0 + w - 14, max = site.Q + 8;
    g.font = `800 ${clamp(ch * 0.12, 10, 15)}px ${FONT}`; g.fillStyle = '#4A3720'; g.textAlign = 'right';
    g.fillText(`סך הכול: ${tot}`, x0 + w - 10, top + ch * 0.62);
    g.textAlign = 'left'; g.font = `700 ${clamp(ch * 0.095, 9, 12)}px ${FONT}`; g.fillStyle = '#8A7050';
    const legW = (() => { g.font = `700 ${clamp(ch * 0.095, 9, 12)}px ${FONT}`; return g.measureText('מושלם ★ טוב ★').width + 16; })();
    g.font = `800 ${clamp(ch * 0.12, 10, 15)}px ${FONT}`;
    const totW = g.measureText(`סך הכול: ${tot}`).width;
    g.font = `700 ${clamp(ch * 0.095, 9, 12)}px ${FONT}`;
    if (legW + totW + 24 < w) { let lx = x0 + 10; const ly0 = top + ch * 0.62;
      for (const [c, wd] of [['#E3A21A', 'מושלם'], ['#7E8EA0', 'טוב']]) {
        g.fillStyle = '#8A7050'; g.fillText(wd, lx, ly0); lx += g.measureText(wd).width + 2;
        g.fillStyle = c; g.fillText('★', lx, ly0); lx += g.measureText('★').width + 8;
      } }
    const X = (v) => tx1 - (tx1 - tx0) * Math.min(1, v / max);         // RTL: the track fills from the right
    g.fillStyle = '#CDB98E'; g.beginPath(); g.roundRect(tx0, ty - 4, tx1 - tx0, 8, 4); g.fill();
    const col = tot <= site.P ? '#E3A21A' : tot <= site.Q ? '#8FA0B2' : '#A0703C';
    if (tot > 0) { g.fillStyle = col; g.beginPath(); g.roundRect(X(tot), ty - 4, Math.max(8, tx1 - X(tot)), 8, 4); g.fill(); }
    const near = Math.abs(X(site.P) - X(site.Q)) < 26;
    for (const [v, c, side] of [[site.P, '#E3A21A', 1], [site.Q, '#7E8EA0', -1]]) {
      const xx = X(v);
      g.fillStyle = c; g.fillRect(xx - 1.5, ty - 7, 3, 14);
      g.textAlign = 'center'; g.font = `900 ${clamp(ch * 0.11, 9, 14)}px ${FONT}`; g.fillText('★', xx, ty - 12);
      // P lies right of Q on the RTL track; when the two marks are close their numbers lean apart
      g.textAlign = near ? (side > 0 ? 'left' : 'right') : 'center';
      g.font = `800 ${clamp(ch * 0.1, 9, 13)}px ${FONT}`; g.fillText(String(v), near ? xx - side * 2 : xx, ty + 14);
    }
    drawList(t, x0, top + ch + 10, w);
  }
  function drawList(t, x0, ly, w) {
    // the list of the site's finds: exact silhouettes in their orientation (before the first strike: as listed, lying)
    const lh = H - ly - 10;
    const items = listItems();
    const cols = items.length > 3 ? 2 : 1, rows = Math.ceil(items.length / cols);
    const iw = (w - (cols - 1) * 8) / cols, ih = Math.min((lh - (rows - 1) * 8) / rows, 120);
    items.forEach((it, n) => {
      const cx = x0 + w - (n % cols) * (iw + 8) - iw, cy = ly + ((n / cols) | 0) * (ih + 8);   // RTL order
      const done = it.ks.length && it.ks.every((k) => G.layout && G.shapeDone(k));
      const labH = Math.max(11, ih * 0.2);
      if (OLD_LIST) {
        g.save(); g.fillStyle = 'rgba(40,20,5,0.35)'; g.beginPath(); g.roundRect(cx, cy, iw, ih, 10); g.fill();
        if (done) { g.strokeStyle = '#FFD75E'; g.lineWidth = 2; g.stroke(); }
        g.restore();
        drawListItem(it, cx + 4, cy + 3, iw - 8, ih - labH - 6, t);
      } else drawTile142(it, cx, cy, iw, ih, labH, done, t);
      if (OLD_LIST) {
        g.font = `700 ${clamp(labH * 0.72, 9, 13)}px ${FONT}`; g.textAlign = 'center'; g.fillStyle = done ? '#FFE9A8' : '#F1DDB4';
        g.fillText(shortName(it.find) + (it.half ? ' ½' : ''), cx + iw / 2, cy + ih - labH / 2 - 2, iw - 6);
      }
    });
  }
  /* ── u142 review round 1 ── the strikes panel in two clear lines: "נותרו בכניסה: N" and "מכות באתר: X", the bar of X against the
   *  מושלם (P) and טוב (Q) marks, and a one-line hint when the entry is about to end */
  function drawCounter142(t, x0, top, w, ch) {
    const st = G.state;
    g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
    g.fillStyle = lin(g, 0, top, 0, top + ch, [[0, '#FFF6DC'], [1, '#EBD6A6']]); g.beginPath(); g.roundRect(x0, top, w, ch, 14); g.fill(); g.restore();
    g.strokeStyle = '#D8B060'; g.lineWidth = 2; g.beginPath(); g.roundRect(x0 + 2, top + 2, w - 4, ch - 4, 12); g.stroke();
    g.direction = 'rtl'; g.textBaseline = 'middle';
    const left = practice ? null : G.left(), low = left != null && left <= 2, pulse = low ? 1 + Math.sin(t / 160) * 0.08 : 1;
    if (low) live(30);
    const tot = st.totalStrikes, fsL = clamp(ch * 0.13, 12, 17), fsN = clamp(ch * 0.2, 17, 28);
    // line 1: the strikes left in this entry
    const y1 = top + ch * 0.17;
    if (!practice) pickIcon(g, x0 + 50, y1 - ch * 0.07, ch * 0.15, 0.55);
    g.textAlign = 'right'; g.font = `800 ${fsL}px ${FONT}`; g.fillStyle = '#5A3405';
    const lab1 = practice ? 'אימון: בלי מכוש' : 'נותרו בכניסה:';
    g.fillText(lab1, x0 + w - 12, y1, w - 76);
    if (!practice) {
      g.save(); g.translate(x0 + 24, y1); g.scale(pulse, pulse); g.textAlign = 'center';
      g.font = `900 ${fsN}px ${FONT}`; g.lineWidth = 3; g.strokeStyle = '#FFF6DC'; g.strokeText(String(left), 0, 0);
      g.fillStyle = low ? '#C2361F' : '#5A3405'; g.fillText(String(left), 0, 0); g.restore();
    }
    // line 2: the strikes at the site, all entries
    const y2 = top + ch * 0.38;
    g.textAlign = 'right'; g.font = `800 ${fsL}px ${FONT}`; g.fillStyle = '#4A3720';
    g.fillText(practice ? 'מכות באימון:' : 'מכות באתר:', x0 + w - 12, y2, w - 76);
    const col = tot <= site.P ? '#C98A10' : tot <= site.Q ? '#5E7084' : '#8A5A2C';
    g.textAlign = 'center'; g.font = `900 ${fsN}px ${FONT}`; g.fillStyle = col; g.fillText(String(tot), x0 + 24, y2);
    // the bar: X against the marks (RTL: it fills from the right)
    const ty = top + ch * 0.6, tx0 = x0 + 12, tx1 = x0 + w - 12, max = site.Q + Math.max(4, Math.round(site.Q * 0.25));
    const X = (v) => tx1 - (tx1 - tx0) * Math.min(1, v / max);
    g.fillStyle = '#CDB98E'; g.beginPath(); g.roundRect(tx0, ty - 6, tx1 - tx0, 12, 6); g.fill();
    g.strokeStyle = 'rgba(90,60,20,0.45)'; g.lineWidth = 1; g.stroke();
    // the zones: up to P gold-tinted, P..Q silver-tinted
    g.save(); g.beginPath(); g.roundRect(tx0, ty - 6, tx1 - tx0, 12, 6); g.clip();
    g.fillStyle = 'rgba(255,215,94,0.35)'; g.fillRect(X(site.P), ty - 6, tx1 - X(site.P), 12);
    g.fillStyle = 'rgba(160,176,196,0.35)'; g.fillRect(X(site.Q), ty - 6, X(site.P) - X(site.Q), 12);
    if (tot > 0) { g.fillStyle = lin(g, 0, ty - 6, 0, ty + 6, tot <= site.P ? [[0, '#FFE9A8'], [1, '#D89A1E']] : tot <= site.Q ? [[0, '#E4EBF1'], [1, '#8FA0B2']] : [[0, '#D8B080'], [1, '#8A5A2C']]); g.fillRect(X(tot), ty - 6, tx1 - X(tot), 12); }
    g.restore();
    const fsM = clamp(ch * 0.085, 9, 12), near = Math.abs(X(site.P) - X(site.Q)) < 56;
    for (const [v, c, lab, side] of [[site.P, '#B57A06', 'מושלם', 1], [site.Q, '#5E7084', 'טוב', -1]]) {
      const xx = X(v);
      g.fillStyle = c; g.fillRect(xx - 1.5, ty - 10, 3, 20);
      g.font = `900 ${fsM + 2}px ${FONT}`; g.textAlign = 'center'; g.fillText('★', xx, ty - 15);
      g.font = `800 ${fsM}px ${FONT}`; g.textAlign = near ? (side > 0 ? 'left' : 'right') : 'center';
      g.fillText(`${lab} ${v}`, near ? xx - side * 3 : xx, ty + 17);
    }
    // the hint when the entry is about to end
    if (low) {
      const y4 = top + ch * 0.9;
      g.fillStyle = 'rgba(194,54,31,0.12)'; g.beginPath(); g.roundRect(x0 + 6, y4 - ch * 0.075, w - 12, ch * 0.15, 6); g.fill();
      g.textAlign = 'center'; g.font = `800 ${clamp(ch * 0.085, 9, 12)}px ${FONT}`; g.fillStyle = '#A02A14';
      g.fillText('הלוח יישמר; מכוש נוסף ממשיך מכאן', x0 + w / 2, y4, w - 16);
    }
  }
  const SHORT = { tekia: 'בית התקיעה', soreg: 'כתובת הסורג', shekel: 'שקל צורי', katros: 'משקולת', sefel: 'ספל אבן', chotam: 'חותם', paamon: 'פעמון זהב', arichim: 'אריחים' };
  const shortName = (id) => SHORT[id] || FINDS[id].name;
  function listItems() {
    const out = [];
    site.shapes.forEach((s, k) => out.push({ find: s.find, part: s.part, ks: [k], half: s.part != null }));
    return out;
  }
  function drawListItem(it, x, y, w, h, t) {
    const k = it.ks[0], sh = G.layout ? G.layout[k] : null;
    const b = boxOf(it.find), bw = sh ? sh.w : b.w, bh = sh ? sh.h : b.h;
    const u = Math.min(w / Math.max(bw, 2), h / Math.max(bh, 1), 40);
    const ox = x + (w - bw * u) / 2, oy = y + (h - bh * u) / 2;
    const cells = sh ? sh.cells.map((i) => [((i / C) | 0) - sh.r, i % C - sh.c]) : orientCells(it.find);
    // the silhouette: dark cells with a soft rim
    g.save();
    for (const [r, c] of cells) {
      g.fillStyle = '#2A1808'; g.beginPath(); g.roundRect(ox + c * u + 1, oy + r * u + 1, u - 2, u - 2, u * 0.18); g.fill();
      g.strokeStyle = 'rgba(255,220,160,0.25)'; g.lineWidth = 1; g.stroke();
    }
    g.restore();
    if (sh) {
      const open = sh.cells.filter((i) => G.isOpen(i));
      if (open.length) {
        const fake = { ...sh, r: 0, c: 0 };
        const rel = open.map((i) => (((i / C) | 0) - sh.r) * C + (i % C - sh.c));
        drawShapeArt(g, fake, ox, oy, u, rel, C);
      }
      const g0 = listGlow.get(k);
      if (g0 && t - g0 < 1200) {
        const a = 1 - (t - g0) / 1200; g.save(); g.globalAlpha = a; g.fillStyle = rad(g, ox + bw * u / 2, oy + bh * u / 2, 2, Math.max(bw, bh) * u, [[0, 'rgba(255,236,170,0.9)'], [1, 'rgba(255,236,170,0)']]);
        g.fillRect(x - 4, y - 4, w + 8, h + 8); g.restore(); live(30);
      }
    }
  }
  /** ── u142 review round 1 ── one list tile: a stone frame, the find's OWN silhouette (its drawing filled dark, with a light rim) at one
   *  display size whatever its cell count, its exposed part in colour, and the grid-shape as a small cell diagram in the corner */
  const silCache = new Map();
  function silhouette(sh, u) {
    const key = sh.find + ':' + (sh.part == null ? '' : sh.part) + ':' + sh.rot + ':' + sh.w + 'x' + sh.h + ':' + Math.round(u * dpr);
    let c = silCache.get(key); if (c) return c;
    const pad = 3, cw = sh.w * u * dpr + pad * 2, chh = sh.h * u * dpr + pad * 2;
    const art = mkc(cw, chh), ag = art.getContext('2d');
    drawShapeArt(ag, { ...sh, r: 0, c: 0 }, pad, pad, u * dpr, null, C);
    c = mkc(cw, chh); const q = c.getContext('2d');
    // a light rim: the shape grown by a pixel or two in parchment, then the dark body
    const rim = mkc(cw, chh), rg = rim.getContext('2d'); rg.drawImage(art, 0, 0); rg.globalCompositeOperation = 'source-in'; rg.fillStyle = 'rgba(255,240,200,0.85)'; rg.fillRect(0, 0, cw, chh);
    for (const [dx, dy] of [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5]]) q.drawImage(rim, dx * dpr, dy * dpr);
    const body = mkc(cw, chh), bg2 = body.getContext('2d'); bg2.drawImage(art, 0, 0); bg2.globalCompositeOperation = 'source-in';
    bg2.fillStyle = lin(bg2, 0, 0, 0, chh, [[0, '#4A3018'], [1, '#22140A']]); bg2.fillRect(0, 0, cw, chh);
    q.globalCompositeOperation = 'source-over'; q.drawImage(body, 0, 0);
    if (silCache.size > 60) silCache.clear();
    silCache.set(key, c); return c;
  }
  function drawTile142(it, cx, cy, iw, ih, labH, done, t) {
    // the stone frame
    g.save(); g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 5; g.shadowOffsetY = 2;
    g.fillStyle = lin(g, cx, cy, cx, cy + ih, [[0, '#EFE3C6'], [1, '#B9A378']]); g.beginPath(); g.roundRect(cx, cy, iw, ih, 10); g.fill(); g.restore();
    const ins = 4, ix = cx + ins, iy = cy + ins, iW = iw - ins * 2, iH = ih - labH - ins * 2 - 2;
    g.fillStyle = lin(g, ix, iy, ix, iy + iH, [[0, '#C8B48A'], [1, '#DCCBA4']]); g.beginPath(); g.roundRect(ix, iy, iW, iH, 7); g.fill();
    g.strokeStyle = 'rgba(90,60,25,0.45)'; g.lineWidth = 1; g.stroke();
    if (done) { g.save(); g.strokeStyle = '#FFD75E'; g.shadowColor = '#FFD75E'; g.shadowBlur = 8; g.lineWidth = 2.5; g.beginPath(); g.roundRect(cx + 1, cy + 1, iw - 2, ih - 2, 10); g.stroke(); g.restore(); }
    // the find in its orientation on the board (before the first strike: as it lies in the list)
    const k = it.ks[0], sh0 = G.layout ? G.layout[k] : null, b = boxOf(it.find);
    const sh = sh0 || { find: it.find, part: it.part, r: 0, c: 0, rot: 0, w: FINDS[it.find].shape.kind === 'L3' ? 2 : b.w, h: FINDS[it.find].shape.kind === 'L3' ? 2 : b.h };
    const dg = Math.min(iW, iH) * 0.3;   // room kept for the diagram in the corner
    const u = Math.min((iW - 10) / sh.w, (iH - 8) / sh.h, (iW - dg) / Math.max(1, sh.w) * 1.15);
    const ox = ix + (iW - sh.w * u) / 2, oy = iy + (iH - sh.h * u) / 2;
    const sil = silhouette(sh, u);
    g.drawImage(sil, ox - 3, oy - 3, sil.width / dpr, sil.height / dpr);
    if (sh0) {
      const open = sh0.cells.filter((i) => G.isOpen(i));
      if (open.length) { const rel = open.map((i) => (((i / C) | 0) - sh0.r) * C + (i % C - sh0.c)); drawShapeArt(g, { ...sh0, r: 0, c: 0 }, ox, oy, u, rel, C); }
      const g0 = listGlow.get(k);
      if (g0 && t - g0 < 1200) { const a = 1 - (t - g0) / 1200; g.save(); g.globalAlpha = a; g.fillStyle = rad(g, ix + iW / 2, iy + iH / 2, 2, Math.max(iW, iH), [[0, 'rgba(255,236,170,0.9)'], [1, 'rgba(255,236,170,0)']]); g.fillRect(ix, iy, iW, iH); g.restore(); live(30); }
    }
    // the cell diagram (its true grid shape) in the tile's top-left corner
    const cells = sh0 ? sh0.cells.map((i) => [((i / C) | 0) - sh0.r, i % C - sh0.c]) : orientCells(it.find);
    const dn = Math.max(sh.w, sh.h), dc = clamp(Math.min(iW, iH) * 0.36 / dn, 4, 8), dx0 = ix + 3, dy0 = iy + 3;
    g.fillStyle = 'rgba(255,248,230,0.85)'; g.beginPath(); g.roundRect(dx0 - 1.5, dy0 - 1.5, sh.w * dc + 3, sh.h * dc + 3, 3); g.fill();
    for (let r = 0; r < sh.h; r++) for (let c = 0; c < sh.w; c++) {
      const on = cells.some(([a, bb]) => a === r && bb === c);
      g.fillStyle = on ? '#6A3E10' : 'rgba(106,62,16,0.15)'; g.fillRect(dx0 + c * dc + 0.5, dy0 + r * dc + 0.5, dc - 1, dc - 1);
    }
    g.font = `800 ${clamp(labH * 0.72, 9, 13)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; g.fillStyle = done ? '#7A4A08' : '#4A3018';
    g.fillText(shortName(it.find) + (it.half ? ' ½' : ''), cx + iw / 2, cy + ih - labH / 2 - 3, iw - 6);
  }
  function orientCells(id) {
    if (FINDS[id].shape.kind === 'L3') return [[0, 0], [1, 0], [1, 1]];
    const b = boxOf(id), out = []; for (let r = 0; r < b.h; r++) for (let c = 0; c < b.w; c++) out.push([r, c]); return out;
  }

  function frame() {
    raf = 0;
    if (!alive) return;
    const t = now();
    try { draw(t); } catch (e) { try { console.warn('[chafira]', e); } catch (x) { /* */ } }
    if (!raf && (t < liveUntil || P.some((p) => p.on) || G.state.flags.length)) raf = requestAnimationFrame(frame);   // (live() during the draw may already have asked for the next frame: one loop only)
  }

  /* ── input ── */
  const toasts = new Set();
  const toast = (text, x, y, ms = 1100) => {
    const d = el('div', 'cf-toast', esc(text)); toasts.add(d); d.style.right = W - x + 'px'; d.style.top = y + 'px';
    wrap.appendChild(d); requestAnimationFrame(() => d.classList.add('on'));
    setTimeout(() => { d.classList.remove('on'); setTimeout(() => { d.remove(); toasts.delete(d); }, 350); }, ms);
    return d;
  };
  async function onStrike(i) {
    if (locked || i < 0) return;
    if (G.isOpen(i) || G.isRock(i)) { sfx('cf-tap'); return; }
    if (G.isFlag(i)) { sfx('cf-tap'); buzz(8); const p = cellXY(i); toast('החזקה ארוכה מסירה דגלון', p.x, p.y - cs * 0.6, 900); return; }
    const res = G.strike(i);
    if (!res.counted) { if (res.out) finish('out'); return; }
    if (startToast) { startToast.classList.remove('on'); startToast = null; }
    const t = now(), p = cellXY(i);
    swings.push({ i, t0: t });
    sfx('cf-strike'); buzz(14);
    live(400);
    await sleep(130);
    if (!alive) return;
    shake = Math.max(shake, cs * 0.06);
    emit(14, p.x, p.y, 'earth'); emit(5, p.x, p.y, 'dust');
    const t1 = now();
    // the opened cells crumble in rings from the struck one (the free cascade)
    for (const k of res.opened) { const q = cellXY(k), d = Math.hypot(q.x - p.x, q.y - p.y) / cs; revealAt[k] = t1 + d * 45; }
    if (res.opened.length > 1) {
      sfx('cf-cascade'); buzz(20);
      for (const k of res.opened) if (k !== i && Math.random() < 0.6) setTimeout(() => { const q = cellXY(k); emit(2, q.x, q.y, 'dust'); emit(3, q.x, q.y, 'earth'); }, Math.hypot(cellXY(k).x - p.x, cellXY(k).y - p.y) / cs * 45);
    } else sfx('cf-earth');
    live(900);
    if (res.shape >= 0) {
      sfx('cf-part'); buzz(22);
      emit(10, p.x, p.y, 'spark');
      listGlow.set(res.shape, now());
      if (res.shapeDone) {
        glow.set(res.shape, now()); sfx('cf-shape'); buzz(35);
        for (const k of G.layout[res.shape].cells) { const q = cellXY(k); emit(6, q.x, q.y, 'spark'); }
        const sh = G.layout[res.shape];
        if (res.find) {
          exposed.push(res.find);
          locked = true;
          // ── u142 review round 1 ── the last cell: hold ~0.4 s and light the WHOLE find with a gold outline (the two-part tiles: both
          // parts, and a gold line joining them), then the ceremony
          const ks = G.layout.map((s2, k2) => (s2.find === res.find ? k2 : -1)).filter((k2) => k2 >= 0);
          findGlow = { ks, t0: now() }; live(1200);
          for (const k2 of ks) for (const c2 of G.layout[k2].cells) { const q = cellXY(c2); emit(4, q.x, q.y, 'spark'); }
          sfx('cf-shape'); buzz(25);
          await sleep(700);
          if (!alive) return;
          if (owned.has(res.find) || practice) await shortCeremony(res.find, res.shape);
          else { await ceremony(res.find); owned.add(res.find); }
          findGlow = null;
          locked = false;
        } else if (sh.part != null) {
          const q = cellXY(sh.cells[0]); toast('חצי מהאריחים! עוד חצי', q.x, q.y - cs * 0.5);
        }
      }
    }
    if (res.done) { locked = true; await sleep(300); await doneScreen(); finish('done'); return; }
    if (res.out) { locked = true; await sleep(500); await outScreen(); finish('out'); }
  }
  function onFlag(i) {
    if (locked || i < 0 || G.isOpen(i) || G.isRock(i)) return;
    const on = G.flag(i);
    sfx(on ? 'cf-flag' : 'cf-unflag'); buzz(on ? 25 : 10);
    const p = cellXY(i); emit(3, p.x, p.y + cs * 0.3, 'dust'); live(400);
  }
  const down = (e) => {
    if (e.button === 2) return;
    if (tPress.id != null) return;
    const rr = cv.getBoundingClientRect(), x = e.clientX - rr.left, y = e.clientY - rr.top;
    const i = cellOf(x, y); if (i < 0) return;
    Object.assign(tPress, { id: e.pointerId, i, x, y, t: now(), flagged: false });
    clearTimeout(tPress.timer);
    tPress.timer = setTimeout(() => { if (tPress.id != null) { tPress.flagged = true; onFlag(tPress.i); } }, 420);
  };
  const move = (e) => {
    if (e.pointerId !== tPress.id) return;
    const rr = cv.getBoundingClientRect();
    if (Math.hypot(e.clientX - rr.left - tPress.x, e.clientY - rr.top - tPress.y) > 14) { clearTimeout(tPress.timer); tPress.id = null; }
  };
  const up = (e) => {
    if (e.pointerId !== tPress.id) return;
    clearTimeout(tPress.timer); const fl = tPress.flagged, i = tPress.i; tPress.id = null;
    if (!fl) onStrike(i);
  };
  const ctxmenu = (e) => { e.preventDefault(); const rr = cv.getBoundingClientRect(); clearTimeout(tPress.timer); tPress.id = null; onFlag(cellOf(e.clientX - rr.left, e.clientY - rr.top)); };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', () => { clearTimeout(tPress.timer); tPress.id = null; });
  cv.addEventListener('contextmenu', ctxmenu);
  const onResize = () => { try { resize(); } catch (e) { /* */ } };
  globalThis.addEventListener('resize', onResize);

  /* ── the ceremony: the camera closes in, a brush cleans, the find turns; name, one line, source ── */
  function zoomTo(k, z, ms) {
    camFrom = { ...cam }; camT0 = now(); camDur = ms;
    if (k == null) camTo = { x: 0, y: 0, z: 1 };
    else {
      const sh = G.layout[k], cx = bx + (sh.c + sh.w / 2) * cs, cy = by + (sh.r + sh.h / 2) * cs;
      camTo = { x: cx - W / 2, y: cy - H / 2, z };
    }
    live(ms + 60);
    return sleep(ms);
  }
  async function ceremony(id) {
    const f = FINDS[id], ks = G.layout.map((s, k) => (s.find === id ? k : -1)).filter((k) => k >= 0);
    sfx('cf-find'); buzz(40);
    const sh = G.layout[ks[ks.length - 1]];
    const z = clamp(Math.min(W / (sh.w * cs * 2.4), H / (sh.h * cs * 2.4)), 1.25, 2.6);
    await zoomTo(ks[ks.length - 1], z, 650);
    const ov = el('div', 'cf-cer');
    const box = wholeBox(id), S = Math.min(H * 0.78, W * 0.42), aw = box.w >= box.h ? S : S * box.w / box.h, ah = box.w >= box.h ? S * box.h / box.w : S;
    const cw = Math.max(aw, S * 0.8), chh = Math.max(ah, S * 0.8);
    const c2 = mkc(cw * dpr, chh * dpr); c2.style.width = cw + 'px'; c2.style.height = chh + 'px';
    const txt = el('div', 'cf-txt');
    txt.innerHTML = `<div class="cf-h">${esc(f.name)}</div><div class="cf-p">${esc(f.line)}</div><div class="cf-src">מקור: ${esc(f.source)}</div>` +
      (f.mark ? `<span class="cf-tag">${esc(f.mark)}</span>` : '') + (f.note ? `<div class="cf-src">${esc(f.note)}</div>` : '') +
      `<div class="cf-row" style="justify-content:flex-start"><button class="cf-btn">יפה! ממשיכים לחפור</button></div>`;
    ov.appendChild(c2); ov.appendChild(txt);
    const skip = el('button', 'cf-btn cf-stone cf-skip', 'דלג'); ov.appendChild(skip);
    wrap.appendChild(ov); requestAnimationFrame(() => ov.classList.add('on'));
    const cg = c2.getContext('2d');
    // the art and the dirt over it (the brush erases the dirt)
    const art = mkc(aw * dpr, ah * dpr), ag = art.getContext('2d'); ag.scale(dpr, dpr);
    if (id === 'arichim') {
      // the two parts, then joined
      drawWhole(ag, id, 0, 0, aw, ah);
    } else drawWhole(ag, id, 0, 0, aw, ah);
    const dirt = mkc(aw * dpr, ah * dpr), dg = dirt.getContext('2d');
    dg.drawImage(art, 0, 0); dg.globalCompositeOperation = 'source-in';
    dg.fillStyle = '#8E5F2E'; dg.fillRect(0, 0, dirt.width, dirt.height);
    dg.globalCompositeOperation = 'source-atop';
    const r = rnd(3); for (let i = 0; i < 300; i++) { dg.fillStyle = r() < 0.5 ? 'rgba(60,35,12,0.5)' : 'rgba(200,160,100,0.5)'; dg.beginPath(); dg.arc(r() * dirt.width, r() * dirt.height, 1 + r() * 4 * dpr, 0, Math.PI * 2); dg.fill(); }
    dg.globalCompositeOperation = 'destination-out';
    let skipped = false; skip.onclick = () => { skipped = true; };
    const t0 = now(), BR = 1700, TURN = 1300;
    let brushPrev = null, joined = id !== 'arichim' ? 1 : 0;
    await new Promise((done) => {
      const step = () => {
        if (!alive) return done();
        const t = now() - t0;
        cg.setTransform(dpr, 0, 0, dpr, 0, 0); cg.clearRect(0, 0, cw, chh);
        const cx = cw / 2, cy = chh / 2;
        // rays behind
        const rays = clamp((t - BR) / 500, 0, 1);
        if (rays > 0) {
          cg.save(); cg.translate(cx, cy); cg.rotate(t / 3000); cg.globalAlpha = rays * 0.55;
          for (let k = 0; k < 12; k++) { cg.rotate(Math.PI / 6); cg.fillStyle = 'rgba(255,224,130,0.5)'; cg.beginPath(); cg.moveTo(0, 0); cg.lineTo(-S * 0.06, -S * 0.6); cg.lineTo(S * 0.06, -S * 0.6); cg.closePath(); cg.fill(); }
          cg.restore();
        }
        // phase 1: the brush (and for the tiles: the two halves slide together first)
        if (id === 'arichim') joined = clamp(t / 600, 0, 1);
        let turn = 0;
        if (t > BR || skipped) turn = clamp((t - (skipped ? 0 : BR)) / TURN, 0, 1);
        if (t < BR && !skipped) {
          const k = t / BR, stroke = Math.floor(k * 4), sk = (k * 4) % 1;
          const bxp = (stroke % 2 ? 1 - sk : sk) * aw, byp = ah * (0.2 + 0.6 * ((stroke + sk) / 4));
          dg.save(); dg.scale(dpr, dpr); dg.lineCap = 'round'; dg.lineWidth = Math.max(aw, ah) * 0.32; dg.strokeStyle = '#000';
          dg.beginPath(); dg.moveTo(brushPrev ? brushPrev[0] : bxp, brushPrev ? brushPrev[1] : byp); dg.lineTo(bxp, byp); dg.stroke(); dg.restore();
          brushPrev = [bxp, byp];
          if (Math.random() < 0.3) sfx('cf-brush');
        } else if (brushPrev) { dg.clearRect(0, 0, dirt.width, dirt.height); brushPrev = null; sfx('cf-turn'); buzz(30); }
        // the find, turning about its upright axis (one full turn, easing out), with a thickness edge
        const ang = easeIO(turn) * Math.PI * 2, sx = Math.cos(ang);
        cg.save(); cg.translate(cx, cy);
        const lift = Math.sin(turn * Math.PI) * S * 0.04; cg.translate(0, -lift);
        cg.fillStyle = 'rgba(0,0,0,0.3)'; cg.beginPath(); cg.ellipse(0, ah / 2 + lift + 6, aw * 0.42 * Math.max(0.3, Math.abs(sx)), 8, 0, 0, Math.PI * 2); cg.fill();
        const th = Math.abs(Math.sin(ang)) * aw * 0.08;
        if (th > 0.5) { cg.fillStyle = '#7A6040'; cg.fillRect(sx >= 0 ? aw / 2 * sx : -aw / 2 * -sx - th, -ah / 2, th, ah); }
        cg.scale(sx === 0 ? 0.001 : sx, 1);
        if (id === 'arichim' && joined < 1) {
          const gap = (1 - easeIO(joined)) * aw * 0.25;
          cg.save(); cg.beginPath(); cg.rect(-aw / 2, -ah / 2, aw / 2, ah); cg.clip(); cg.drawImage(art, -aw / 2 - gap, -ah / 2, aw, ah); cg.drawImage(dirt, -aw / 2 - gap, -ah / 2, aw, ah); cg.restore();
          cg.save(); cg.beginPath(); cg.rect(0, -ah / 2, aw / 2, ah); cg.clip(); cg.drawImage(art, -aw / 2 + gap, -ah / 2, aw, ah); cg.drawImage(dirt, -aw / 2 + gap, -ah / 2, aw, ah); cg.restore();
        } else {
          cg.drawImage(art, -aw / 2, -ah / 2, aw, ah);
          if (sx < 0) { cg.fillStyle = 'rgba(60,40,20,0.35)'; cg.fillRect(-aw / 2, -ah / 2, aw, ah); }
          cg.drawImage(dirt, -aw / 2, -ah / 2, aw, ah);
        }
        // the sheen passing over it
        if (turn > 0 && turn < 1) { cg.globalCompositeOperation = 'source-atop'; const gx = -aw / 2 + aw * 2 * turn - aw / 2; cg.fillStyle = lin(cg, gx - aw * 0.2, 0, gx + aw * 0.2, 0, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,240,0.45)'], [1, 'rgba(255,255,255,0)']]); cg.fillRect(-aw / 2, -ah / 2, aw, ah); cg.globalCompositeOperation = 'source-over'; }
        cg.restore();
        // the brush itself
        if (brushPrev && t < BR && !skipped) {
          const [px0, py0] = brushPrev, bxx = cx - aw / 2 + px0, byy = cy - ah / 2 + py0;
          cg.save(); cg.translate(bxx, byy); cg.rotate(-0.6 + Math.sin(t / 60) * 0.15);
          cg.fillStyle = lin(cg, -8, 0, 8, 0, [[0, '#8A5A2E'], [1, '#C08A52']]); cg.fillRect(-S * 0.025, -S * 0.32, S * 0.05, S * 0.22);
          cg.fillStyle = '#9C8A6A'; cg.fillRect(-S * 0.04, -S * 0.11, S * 0.08, S * 0.04);
          cg.fillStyle = '#E9D8A6'; cg.beginPath(); cg.moveTo(-S * 0.045, -S * 0.07); cg.lineTo(S * 0.045, -S * 0.07); cg.lineTo(S * 0.06, S * 0.02); cg.lineTo(-S * 0.06, S * 0.02); cg.closePath(); cg.fill();
          cg.restore();
          cg.fillStyle = 'rgba(200,160,100,0.5)'; for (let k = 0; k < 3; k++) { cg.beginPath(); cg.arc(bxx + (Math.random() - 0.5) * S * 0.2, byy + Math.random() * S * 0.1, 1 + Math.random() * 3, 0, Math.PI * 2); cg.fill(); }
        }
        if (turn >= 1) { done(); return; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    skip.remove();
    txt.classList.add('on'); sfx('cf-reveal');
    // a last still frame with rays
    await new Promise((done) => {
      const b = txt.querySelector('button');
      let on = true;
      const still = () => {
        if (!on || !alive) return;
        const t = now();
        cg.setTransform(dpr, 0, 0, dpr, 0, 0); cg.clearRect(0, 0, cw, chh);
        cg.save(); cg.translate(cw / 2, chh / 2); cg.rotate(t / 3000); cg.globalAlpha = 0.5;
        for (let k = 0; k < 12; k++) { cg.rotate(Math.PI / 6); cg.fillStyle = 'rgba(255,224,130,0.5)'; cg.beginPath(); cg.moveTo(0, 0); cg.lineTo(-S * 0.06, -S * 0.6); cg.lineTo(S * 0.06, -S * 0.6); cg.closePath(); cg.fill(); }
        cg.restore();
        const bob = Math.sin(t / 500) * S * 0.012;
        cg.fillStyle = 'rgba(0,0,0,0.3)'; cg.beginPath(); cg.ellipse(cw / 2, chh / 2 + ah / 2 + 6, aw * 0.42, 8, 0, 0, Math.PI * 2); cg.fill();
        cg.drawImage(art, cw / 2 - aw / 2, chh / 2 - ah / 2 + bob, aw, ah);
        requestAnimationFrame(still);
      };
      requestAnimationFrame(still);
      b.onclick = () => { on = false; sfx('cf-tap'); done(); };
      o.__bot && (o.__bot.ceremony = () => b.click());
    });
    ov.classList.remove('on');
    zoomTo(null, 1, 450);
    await sleep(380); ov.remove();
  }
  async function shortCeremony(id, k) {
    const sh = G.layout[k], q = cellXY(sh.cells[0]);
    sfx('cf-repeat'); buzz(25);
    for (const i of G.layout.filter((s) => s.find === id).flatMap((s) => s.cells)) { const p = cellXY(i); emit(5, p.x, p.y, 'spark'); }
    toast(practice ? 'נחשף!' : 'עוד אחד כזה', q.x, q.y - cs * 0.4, 1200);
    await sleep(900);
  }
  function card(html, buttons) {
    const ov = el('div', 'cf-ov'), c = el('div', 'cf-card', html), row = el('div', 'cf-row');
    c.appendChild(row); ov.appendChild(c); wrap.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('on'));
    return new Promise((resolve) => {
      for (const [label, val, cls] of buttons) {
        const b = el('button', 'cf-btn' + (cls ? ' ' + cls : ''), esc(label));
        b.onclick = () => { sfx('cf-tap'); ov.classList.remove('on'); setTimeout(() => { ov.remove(); resolve(val); }, 250); };
        row.appendChild(b);
      }
    });
  }
  function countExposed() {
    const ids = [...new Set(site.shapes.map((s) => s.find))];
    return [ids.filter((f) => G.findDone(f)).length, ids.length];
  }
  async function outScreen() {
    sfx('cf-out'); buzz(30);
    const [a, b] = countExposed();
    await card(`<div class="cf-h">הלוח נשמר</div><div class="cf-p">נגמרו המכות של המכוש הזה.</div><div class="cf-p">עם מכוש נוסף ממשיכים בדיוק מכאן, עם ${G.B} מכות חדשות.</div>` +
      `<div class="cf-src">נחשפו ${a} מתוך ${b} ממצאים · סך המכות באתר: ${G.state.totalStrikes}</div>`, [['לאולם', 1]]);
  }
  async function doneScreen() {
    const tot = G.state.totalStrikes, gr = practice ? (tot <= site.P ? 'perfect' : tot <= site.Q ? 'good' : 'ok') : G.grade();
    sfx(gr === 'perfect' ? 'cf-perfect' : 'cf-done'); buzz(gr === 'perfect' ? 60 : 35);
    if (gr === 'perfect') { // a full-screen flash of white-gold
      const f = el('div', ''); Object.assign(f.style, { position: 'absolute', inset: 0, zIndex: 4, background: 'radial-gradient(circle,#FFFDF0,#FFD75E 60%,rgba(255,200,60,0))', opacity: 1, transition: 'opacity .8s', pointerEvents: 'none' });
      wrap.appendChild(f); requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); setTimeout(() => f.remove(), 900);
      for (let k = 0; k < 6; k++) emit(14, bx + Math.random() * C * cs, by + Math.random() * R * cs, 'spark');
    }
    const lab = { perfect: 'מושלם', good: 'טוב', ok: 'רגיל' };
    const line = (k, txt) => `<div class="cf-p" style="${gr === k ? 'font-weight:900;color:#7A4A08;background:#FFE9A8;border-radius:10px;padding:2px 10px' : 'opacity:.6'}">${txt}</div>`;
    await card(`<div class="cf-h">${practice ? 'האימון הושלם!' : 'כל הממצאים נחשפו!'}</div><div class="cf-p">סך הכול ${tot} מכות${practice ? '' : ' באתר'}</div>` +
      line('perfect', `מושלם: עד ${site.P} מכות`) + line('good', `טוב: עד ${site.Q} מכות`) + line('ok', `${lab.ok}: הכול נחשף`) +
      (practice ? '<div class="cf-src">באימון אין פרס ואין ממצא לאוסף</div>' : ''), [['המשך', 1]]);
  }

  /* ── pause ── */
  bPause.onclick = async () => {
    if (locked) return; locked = true; sfx('cf-tap');
    const v = await card('<div class="cf-h">הפסקה</div><div class="cf-p">הלוח נשמר כמו שהוא. המכות שנשארו בכניסה הזו מחכות לך.</div>', [['המשך לחפור', 'go'], ['ממצאים שלי', 'mine', 'cf-stone'], ['יציאה', 'quit', 'cf-stone']]);
    if (v === 'mine') { await openMyFinds(wrap, owned); locked = false; return; }
    if (v === 'quit') { finish('quit'); return; }
    locked = false;
  };
  bMine.onclick = async () => { if (locked) return; locked = true; sfx('cf-tap'); await openMyFinds(wrap, owned); locked = false; };

  function finish(end) {
    if (!alive) return;
    alive = false; cancelAnimationFrame(raf);
    globalThis.removeEventListener('resize', onResize);
    clearTimeout(tPress.timer);
    try { wrap.remove(); } catch (e) { /* */ }
    endResolve({ end, exposed });
  }
  // the robot's handle (and a debugging aid): cell → client point, the model
  if (o.__bot) Object.assign(o.__bot, {
    cell: (i) => { const p = cellXY(i), rr = cv.getBoundingClientRect(); return { x: rr.left + (p.x - W / 2 - cam.x) * cam.z + W / 2, y: rr.top + (p.y - H / 2 - cam.y) * cam.z + H / 2 }; },
    game: G, locked: () => locked, cs: () => cs, perf,
  });
  resize();
  let startToast = null;
  if (G.state.status === 'new') { setTimeout(() => alive && G.state.status === 'new' && (startToast = toast(practice ? 'אימון: הקישו על משבצת כדי להתחיל' : 'הקישו על משבצת כדי להתחיל לחפור', bx + C * cs / 2, by + R * cs / 2, 2600)), 300); }
  return ended;
}
