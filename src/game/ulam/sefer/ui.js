/* ── u153 ── sefer/ui.js — the small DOM kit of the book's views: elements, buttons (≥ 44 × 44 CSS px), a canvas that follows its
 * box, the stylesheet (scoped under .sf), a deterministic sparkle burst (no random numbers) and the card's picture as a canvas. */
import { drawPic, SANS, SERIF } from './art.js';

export const REDUCED = (() => { try { return !!(globalThis.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; } })();
export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function el(tag, cls, html, attrs) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (attrs) for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
  return e;
}
/** a button: the spring on press, the sound, the tap */
export function button(cls, html, onTap, o = {}) {
  const b = el('button', 'sf-btn ' + (cls || ''), html, { type: 'button', 'aria-label': o.label || null, 'data-sf': o.id || null });
  b.addEventListener('pointerdown', () => b.classList.add('sf-press'));
  for (const t of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(t, () => b.classList.remove('sf-press'));
  if (onTap) b.addEventListener('click', (ev) => { if (b.disabled) return; try { o.sfx && o.sfx(o.sound || 'ui'); } catch (e) { /* */ } onTap(ev); });
  return b;
}
export function shake(e) { if (!e) return; e.classList.remove('sf-shake'); void e.offsetWidth; e.classList.add('sf-shake'); }
/** a canvas filling `host`; draw(g, w, h, t) every frame while `live()` → { cv, size(), stop() } */
export function liveCanvas(host, draw, o = {}) {
  const cv = el('canvas', o.cls || 'sf-cv'); host.appendChild(cv);
  const g = cv.getContext('2d'); let raf = 0, alive = true, W = 0, H = 0;
  const size = () => {
    const r = host.getBoundingClientRect(), dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(o.w ? o.w() : r.width)), h = Math.max(1, Math.round(o.h ? o.h() : r.height));
    if (w !== W || h !== H) { W = w; H = h; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); return [W, H];
  };
  const t0 = performance.now();
  const frame = () => { if (!alive) return; raf = requestAnimationFrame(frame); try { const [w, h] = size(); draw(g, w, h, REDUCED ? 0 : performance.now() - t0); } catch (e) { /* a frame never breaks the page */ } };
  frame();
  return { cv, size: () => [W, H], stop() { alive = false; cancelAnimationFrame(raf); } };
}
/** a card's picture in a small canvas (static, or alive) */
export function picCanvas(kind, size, o = {}) {
  const cv = el('canvas', 'sf-pic'), dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  cv.width = size * dpr; cv.height = size * dpr; cv.style.width = size + 'px'; cv.style.height = size + 'px';
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); drawPic(g, kind, size / 2, size / 2, size * 0.42, o, 0);
  return cv;
}
/** fireworks on a canvas over `host` for ms (deterministic particles) → Promise */
export function fireworks(host, ms = 1800, gold = true) {
  return new Promise((res) => {
    const layer = el('div', 'sf-fw'); host.appendChild(layer);
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const P = []; let last = 0;
    const lc = liveCanvas(layer, (g, w, h, t) => {
      g.clearRect(0, 0, w, h);
      if (t - last > 260 && t < ms - 500) { last = t; const x = w * (0.2 + 0.6 * rnd()), y = h * (0.2 + 0.35 * rnd()); for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2, v = 1.5 + rnd() * 2.5; P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: gold ? ['#FFE27A', '#FFC83A', '#FFF6D0'][i % 3] : ['#7FD0FF', '#FFE27A', '#FF8AB0'][i % 3] }); } }
      for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life -= 0.018; if (p.life > 0) { g.globalAlpha = p.life; g.fillStyle = p.c; g.fillRect(p.x - 2, p.y - 2, 4, 4); } }
      g.globalAlpha = 1;
    });
    setTimeout(() => { lc.stop(); layer.remove(); res(); }, REDUCED ? 200 : ms);
  });
}
/** ── u153 r1 ── (ChatGPT 8.8: a clear reward when a card is placed) the card's picture flies from `o.from` (a DOMRect) to the client
 * point (x, y) and snaps there: a gold ring, a ring of sparks (fixed angles, no random numbers), "✓ name" rising; o.sfx('starPop')
 * on the snap. Everything is DOM over `host` (the book's box) and removes itself. */
export function placeFx(host, x, y, o = {}) {
  if (!host || !host.getBoundingClientRect) return;
  const hr = host.getBoundingClientRect(), X = x - hr.left, Y = y - hr.top;
  const put = (e, ms) => { host.appendChild(e); setTimeout(() => e.remove(), ms); return e; };
  const snap = () => {
    try { o.sfx && o.sfx('starPop'); } catch (e) { /* */ }
    const ring = el('div', 'sf-snapring'); ring.style.left = X + 'px'; ring.style.top = Y + 'px'; put(ring, 800);
    if (!REDUCED) for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, d = 34 + (i % 3) * 10, sp = el('i', 'sf-spark'); sp.style.cssText = `left:${X}px;top:${Y}px;--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d)}px;animation-delay:${(i % 2) * 40}ms`; put(sp, 800); }
    if (o.label) { const g = el('div', 'sf-gotlab', `✓ ${esc(o.label)}`); g.style.left = Math.max(70, Math.min(hr.width - 70, X)) + 'px'; g.style.top = (Y - 40 < 70 ? Y + 42 : Y - 40) + 'px'; put(g, 1300); }
  };
  if (!o.from || !o.pic || REDUCED) { snap(); return; }
  const f = o.from, fx0 = f.left + f.width / 2 - hr.left, fy0 = f.top + f.height / 2 - hr.top, pic = picCanvas(o.pic, 46);
  const fly = el('div', 'sf-fly'); fly.appendChild(pic); fly.style.left = fx0 + 'px'; fly.style.top = fy0 + 'px'; put(fly, 520);
  requestAnimationFrame(() => requestAnimationFrame(() => { fly.style.transform = `translate(calc(-50% + ${Math.round(X - fx0)}px),calc(-50% + ${Math.round(Y - fy0)}px)) scale(.75)`; }));
  setTimeout(snap, 380);
}
export const wait = (ms) => new Promise((r) => setTimeout(r, REDUCED ? Math.min(ms, 60) : ms));

let cssDone = false;
export function seferCss() {
  if (cssDone || typeof document === 'undefined') return; cssDone = true;
  const st = document.createElement('style'); st.setAttribute('data-sefer', '1');
  st.textContent = `
.sf{--ink:#2E2216;--paper:#F6EEDA;--paper2:#E9DCC0;--gold:#E8B33A;--tk:#2F6FB5;--red:#D6301E;position:absolute;inset:0;direction:rtl;font-family:${SANS};color:var(--ink);
  background:radial-gradient(ellipse at 50% 0%,#4A3470,#1E1434 70%);overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none}
.sf *{box-sizing:border-box}
.sf-btn{font:inherit;border:0;cursor:pointer;min-width:44px;min-height:44px;border-radius:12px;padding:0 12px;font-weight:800;color:#3A2304;
  background:linear-gradient(180deg,#FFF2C8,#F2C24A);box-shadow:0 3px 0 #8A5A10,0 5px 10px rgba(0,0,0,.25);transition:transform .12s;-webkit-tap-highlight-color:transparent;display:inline-flex;align-items:center;justify-content:center;gap:6px}
.sf-btn.sf-press{transform:scale(.94)}.sf-btn[disabled]{opacity:.45;cursor:default}
.sf-btn.sf-ghost{background:rgba(255,255,255,.12);color:#FFF1D0;box-shadow:none;border:1.5px solid rgba(255,240,200,.35)}
.sf-shake{animation:sf-shake .38s}@keyframes sf-shake{20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}
@keyframes sf-pulse{0%,100%{box-shadow:0 0 0 0 rgba(255,214,90,.75)}50%{box-shadow:0 0 0 9px rgba(255,214,90,0)}}
@keyframes sf-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes sf-beat{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}
.sf-head{position:absolute;top:0;left:0;right:0;height:48px;display:flex;align-items:center;gap:8px;padding:2px 8px;color:#FFF1D0;background:linear-gradient(180deg,rgba(20,12,36,.95),rgba(20,12,36,.7));z-index:5}
.sf-head h1{font:900 19px ${SERIF};margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:0 1 auto}
.sf-head .sf-sp{flex:1}
.sf-head .sf-num{font-weight:800;font-size:14px;white-space:nowrap;color:#FFE7A0;direction:ltr;unicode-bidi:isolate}
.sf-line{position:absolute;top:48px;left:0;right:0;height:24px;line-height:24px;font-size:12px;text-align:center;color:#E8DCF8;background:rgba(255,255,255,.06);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 8px}
.sf-body{position:absolute;top:72px;left:0;right:0;bottom:0;overflow:auto;padding:8px 12px 12px}
.sf-toc{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
.sf-tile{position:relative;min-height:118px;border-radius:12px;padding:6px 4px 6px;background:linear-gradient(180deg,#FFF8E6,#E9DCC0);box-shadow:0 3px 0 #7A5A30;color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;font-weight:800}
.sf-tile b{font:900 13px/1.15 ${SERIF}}
.sf-tile small{font-size:11px;font-weight:700;color:#5A4A30}
.sf-tile .sf-bar{width:86%;height:7px;border-radius:4px;background:#CDBE9C;overflow:hidden}.sf-tile .sf-bar i{display:block;height:100%;background:linear-gradient(90deg,#5BA84A,#9AD86A)}
.sf-tile.gold{background:linear-gradient(180deg,#FFF1B0,#F2C230);box-shadow:0 3px 0 #8A5A08,0 0 14px rgba(255,210,80,.6)}
.sf-tile.future{background:linear-gradient(180deg,#3A3050,#241C34);box-shadow:0 3px 0 #120C1E;color:#9A90B0}
.sf-tile.future b{color:#B8AECC}.sf-tile.future small{color:#8A80A0}
.sf-dot{position:absolute;top:-4px;left:-4px;min-width:20px;height:20px;border-radius:10px;padding:0 5px;background:radial-gradient(circle at 35% 30%,#FF8A7A,#E0241A 60%,#9A0F08);border:2px solid #fff;color:#fff;font-size:11px;font-weight:900;line-height:16px;animation:sf-beat 1.6s ease-in-out infinite}
.sf-wild{display:flex;align-items:center;gap:10px;justify-content:center;margin:0 0 6px;padding:2px 10px;border-radius:12px;background:linear-gradient(90deg,#5A2E8A,#8A4AC0);color:#FFF1D0;font-weight:800;font-size:14px;animation:sf-in .3s}
.sf-stage{position:absolute;top:48px;left:0;right:0;bottom:0;display:flex;flex-direction:row;gap:8px;padding:6px 8px 8px}
.sf-panel{flex:0 0 36%;max-width:340px;min-width:200px;border-radius:14px;background:linear-gradient(180deg,#FFF8E6,#EADFC4);box-shadow:0 3px 0 #7A5A30;padding:8px 10px;overflow:auto;display:flex;flex-direction:column;gap:6px;font-size:13px;line-height:1.35}
.sf-panel .sf-form{align-self:flex-start;font-size:11px;font-weight:900;color:#fff;background:#5A3E8A;border-radius:8px;padding:2px 8px}
.sf-panel .sf-cardrow{display:flex;align-items:center;gap:8px;padding:4px;border-radius:10px;border:2px solid transparent}
.sf-panel .sf-cardrow.on{border-color:var(--gold);background:rgba(255,214,90,.18)}
.sf-panel .sf-cardrow b{font:900 16px ${SERIF}}
.sf-panel .sf-hint{font-weight:700}
.sf-src{font-size:11px;color:#6A5A40;font-weight:700}
.sf-illus{display:inline-block;font-size:10px;font-weight:900;color:#7A4A10;background:#FFE7A0;border-radius:6px;padding:0 5px}
.sf-board{flex:1;position:relative;min-width:0;border-radius:14px;overflow:hidden;display:flex;align-items:center;justify-content:center}
.sf-mapbox{position:relative;border-radius:10px;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,.45)}
.sf-mapbox canvas{display:block}
.sf-circle{position:absolute;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;padding:0;min-width:48px;min-height:48px;border:3px solid #FFE27A;
  background:radial-gradient(circle,rgba(255,240,170,.55),rgba(255,200,60,.25) 60%,rgba(255,200,60,0));box-shadow:0 0 14px rgba(255,214,90,.9);animation:sf-pulse 1.4s infinite;transition:opacity .25s}
.sf-circle.off{opacity:.12;pointer-events:none;animation:none}
.sf-circle.bad{border-color:#FF6A5A}
.sf-cases{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:8px;width:100%;height:100%;padding:4px}
.sf-case{position:relative;border-radius:12px;min-height:44px;background:linear-gradient(180deg,#3A2E28,#1E1612);border:2px solid #6A5040;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px;color:#E8DCC0}
.sf-case.lit{background:radial-gradient(ellipse at 50% 20%,#FFF6DA,#E8D6AA 70%);border-color:#C9A86A;box-shadow:inset 0 0 18px rgba(255,230,150,.9);color:var(--ink)}
.sf-case.lit.gold{background:radial-gradient(ellipse at 50% 20%,#FFF1B0,#E8B33A 75%);border-color:#FFF1B0;box-shadow:inset 0 0 18px rgba(255,240,170,.9),0 0 12px rgba(255,200,80,.6)}
.sf-slot.full.gold{background:linear-gradient(180deg,#FFF1B0,#E8B33A);border-color:#FFF6D0}
.sf-case.wait{animation:sf-pulse 1.4s infinite;border-color:#FFE27A}
.sf-case .sf-plate{font:900 12px ${SERIF};background:rgba(0,0,0,.25);border-radius:6px;padding:0 6px}
.sf-case.lit .sf-plate{background:#C9A86A;color:#2E2216}
.sf-case .sf-tag{font-size:10px;font-weight:900;color:#2F6FB5}
.sf-viewer{position:absolute;inset:0;display:flex;gap:8px;background:rgba(20,12,36,.9);border-radius:14px;padding:6px;animation:sf-in .2s;z-index:3}
.sf-turn{flex:1;position:relative;display:flex;align-items:center;justify-content:center;gap:6px;min-width:0}
.sf-turn .sf-tbox{position:relative;height:100%;border-radius:12px;overflow:hidden;touch-action:none}
.sf-slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:6px;width:100%;height:100%;padding:2px}
.sf-slot{position:relative;border-radius:10px;min-height:44px;background:rgba(255,255,255,.1);border:2px dashed rgba(255,240,200,.45);color:#FFF1D0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center;padding:2px 4px;overflow:hidden}
.sf-slot .sf-duty{font:900 14px/1.1 ${SERIF}}
.sf-slot.full{background:linear-gradient(180deg,#FFF8E6,#E9DCC0);border:2px solid #C9A86A;color:var(--ink)}
.sf-slot.full .sf-name{font-weight:900;font-size:12px;color:#5A3E8A}
.sf-slot.hot{border-color:#FFE27A;background:rgba(255,226,122,.25)}
.sf-chip{min-height:48px;min-width:96px;border-radius:12px;background:linear-gradient(180deg,#FFFFFF,#EDE2C8);box-shadow:0 3px 0 #7A5A30;font:900 15px ${SERIF};color:var(--ink);display:inline-flex;align-items:center;justify-content:center;padding:0 12px;touch-action:none}
.sf-chip.sel{outline:3px solid var(--gold)}
.sf-ghostchip{position:fixed;z-index:50;pointer-events:none;transform:translate(-50%,-50%) scale(1.06);opacity:.92}
.sf-over{position:absolute;inset:0;z-index:20;background:rgba(14,8,26,.82);display:flex;align-items:center;justify-content:center;padding:10px;animation:sf-in .2s}
.sf-sheet{position:relative;max-width:min(96vw,760px);max-height:100%;overflow:auto;border-radius:16px;background:linear-gradient(180deg,#FFF8E6,#EADFC4);box-shadow:0 6px 0 #7A5A30;padding:12px 14px;color:var(--ink)}
.sf-sheet h2{font:900 20px ${SERIF};margin:0 0 6px}
.sf-x{position:absolute;top:4px;left:4px}
.sf-album{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.sf-slotc{position:relative;min-height:112px;border-radius:12px;padding:6px 4px;background:#2E2640;color:#B8AECC;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;font-size:11px;font-weight:700}
.sf-slotc b{font:900 13px ${SERIF};color:#E0D8F0}
.sf-slotc.placed{background:linear-gradient(180deg,#FFFFFF,#EFE4CA);color:var(--ink);box-shadow:0 3px 0 #7A5A30}
.sf-slotc.placed b{color:var(--ink)}
.sf-slotc.goldf{border:3px solid #F2C230;box-shadow:0 0 12px rgba(255,210,80,.8),0 3px 0 #8A5A08}
.sf-slotc.wait{background:linear-gradient(180deg,#5A2E8A,#3A1E60);color:#FFE7A0;animation:sf-pulse 1.4s infinite}
.sf-back{display:flex;gap:12px;align-items:flex-start}
.sf-back .sf-facts{flex:1;display:flex;flex-direction:column;gap:6px;font-size:14px;line-height:1.4}
.sf-back .sf-fact b{font-weight:800}
.sf-badge{display:inline-block;font-size:11px;font-weight:900;color:#fff;background:#2F6FB5;border-radius:8px;padding:1px 7px}
.sf-lockline{font-size:12px;color:#7A6A50;font-weight:700}
.sf-cere{position:absolute;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:radial-gradient(ellipse at 50% 40%,#5A3A1E,#140A04 75%);color:#FFF1D0;text-align:center;padding:10px;animation:sf-in .3s}
.sf-cere h2{font:900 24px ${SERIF};margin:0;color:#FFE7A0}
.sf-cere p{margin:0;font-weight:700;font-size:14px;max-width:560px}
.sf-cere .sf-art{position:relative;width:min(70vw,420px);height:min(44vh,190px);border-radius:12px;overflow:hidden}
.sf-fw{position:absolute;inset:0;pointer-events:none;z-index:40}
.sf-gold .sf-stage{background:radial-gradient(ellipse at 50% 0%,rgba(255,190,90,.35),rgba(60,30,10,.0) 70%)}
.sf.sf-goldpage{background:radial-gradient(ellipse at 50% 0%,#8A5A2A,#2A1608 70%)}
.sf-stars{font-size:30px;letter-spacing:4px;color:#FFD24A;text-shadow:0 2px 0 #8A5A08}
.sf-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.sf-mist{font-weight:900;color:#FFE7A0;white-space:nowrap}
.sf-tray{display:flex;gap:6px;flex-wrap:wrap}
@media (max-height:400px){.sf-tile{min-height:96px;padding:3px 3px;gap:1px}.sf-tile b{font-size:12px;line-height:1.1}.sf-tile small{font-size:10px}.sf-body{padding:6px 10px 8px}.sf-slotc{min-height:100px}}
/* ── u153 r1 ── (ChatGPT 8.8) the explanation panel, the sheets and the challenge readable without effort at 640×360 */
.sf-head h1{font-size:20px}.sf-head .sf-num,.sf-mist{font-size:16px}
.sf-panel{font-size:15px;line-height:1.38;gap:7px}
.sf-panel .sf-form{font-size:13px;padding:2px 10px}
.sf-panel .sf-cardrow b{font-size:19px}
.sf-panel .sf-hint{font-weight:700;color:#2E2216}
.sf-src{font-size:12.5px}
.sf-illus{font-size:11.5px}
.sf-sheet h2{font-size:22px}
.sf-sheet p{font-size:16px;line-height:1.45;margin:0 0 8px}
.sf-back .sf-facts{font-size:16px}
.sf-lockline{font-size:13px}
.sf-slotc{font-size:12px}.sf-slotc b{font-size:14px}
.sf-slot .sf-duty{font-size:15px}.sf-slot.full .sf-name{font-size:13.5px}
.sf-chip{font-size:17px}
.sf-case .sf-plate{font-size:13.5px}.sf-case .sf-tag{font-size:11.5px}
.sf-cere p{font-size:16px}
.sf-line{font-size:13px}
/* ── u153 r1 ── the snap of a placed card (placeFx), the live glow of a fresh slot / case */
.sf-fly{position:absolute;z-index:45;pointer-events:none;transform:translate(-50%,-50%) scale(1.1);transition:transform .36s cubic-bezier(.5,0,.6,1.3);filter:drop-shadow(0 4px 8px rgba(0,0,0,.5)) drop-shadow(0 0 8px rgba(255,220,110,.9))}
.sf-fly canvas{display:block}
.sf-snapring{position:absolute;z-index:44;width:24px;height:24px;margin:-12px 0 0 -12px;border-radius:50%;border:4px solid #FFE27A;box-shadow:0 0 16px 4px rgba(255,214,90,.9),inset 0 0 10px rgba(255,240,170,.9);pointer-events:none;animation:sf-ring .75s ease-out forwards}
@keyframes sf-ring{from{transform:scale(.6);opacity:1}to{transform:scale(4.4);opacity:0}}
.sf-spark{position:absolute;z-index:44;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:#FFF3B0;box-shadow:0 0 8px 2px rgba(255,214,90,.95);pointer-events:none;animation:sf-sparkfly .7s ease-out forwards}
@keyframes sf-sparkfly{from{transform:translate(0,0) scale(1.2);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(.3);opacity:0}}
.sf-gotlab{position:absolute;z-index:46;transform:translate(-50%,-50%);padding:3px 12px;border-radius:12px;background:linear-gradient(180deg,#FFF6D0,#F2C24A);color:#3A2304;font:900 16px ${SERIF};white-space:nowrap;box-shadow:0 3px 0 #8A5A10,0 0 14px rgba(255,214,90,.8);pointer-events:none;animation:sf-gotup 1.25s ease-out forwards}
@keyframes sf-gotup{0%{transform:translate(-50%,-30%) scale(.6);opacity:0}15%{transform:translate(-50%,-50%) scale(1.08);opacity:1}70%{opacity:1}100%{transform:translate(-50%,-140%) scale(1);opacity:0}}
.sf-snapslot{animation:sf-snapbox .6s cubic-bezier(.3,1.6,.5,1)}
.sf-snapslot>div:first-child{animation:sf-alive 1.8s ease-out}
@keyframes sf-snapbox{0%{transform:scale(.86)}55%{transform:scale(1.07);box-shadow:0 0 0 4px rgba(255,226,122,.9),0 0 22px rgba(255,214,90,.9)}100%{transform:none}}
@keyframes sf-alive{0%,40%{opacity:.85}100%{opacity:.22}}
/* ── u153 r1 ── (ChatGPT, Gemini) the transition card before the page challenge: what happens now, in one line and three steps */
.sf-sheet.sf-intro{max-width:min(96vw,640px);text-align:center;padding:12px 18px 14px}
.sf-intro h2{font-size:26px;margin:0 0 2px;color:#5A3E8A}
.sf-intro .sf-pg{font:800 15px ${SERIF};color:#7A5A30;margin-bottom:6px}
.sf-intro .sf-lead{font-size:17px;font-weight:800;margin:0 0 8px}
.sf-steps{display:flex;gap:8px;justify-content:center;align-items:stretch;margin:0 0 10px}
.sf-step{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px 6px 8px;border-radius:12px;background:rgba(255,255,255,.55);border:2px solid #E2C690;font-size:15px;font-weight:800;line-height:1.25;animation:sf-in .35s both}
.sf-step:nth-child(2){animation-delay:.12s}.sf-step:nth-child(3){animation-delay:.24s}
.sf-step .sf-sicon{height:40px;display:flex;align-items:center;justify-content:center;gap:2px;font-size:24px;color:#C98A12;position:relative}
.sf-step .sf-sicon canvas{animation:sf-cardout 1.6s ease-in-out infinite}
.sf-step .sf-sicon canvas:nth-child(2){animation-delay:.15s}.sf-step .sf-sicon canvas:nth-child(3){animation-delay:.3s}
.sf-step.back .sf-sicon canvas{animation-name:sf-cardin}
@keyframes sf-cardout{0%,20%{transform:none;opacity:1}70%,100%{transform:translateY(-14px) rotate(-12deg);opacity:0}}
@keyframes sf-cardin{0%,20%{transform:translateY(-14px);opacity:0}70%,100%{transform:none;opacity:1}}
.sf-step .sf-sstars{font-size:20px;letter-spacing:2px;color:#E8A317;text-shadow:0 1px 0 #8A5A08}
.sf-step small{font-size:13px;font-weight:700;color:#6A5A40}
.sf-intro .sf-go{min-width:180px;min-height:54px;font-size:22px;animation:sf-pulse 1.4s infinite}
.sf-cere .sf-next{font-size:17px;font-weight:800;color:#FFF1D0;max-width:560px;margin:0}
@media (max-height:400px){.sf-cere{gap:6px}.sf-cere .sf-art{height:38vh}}
@media (max-height:400px){.sf-intro h2{font-size:23px}.sf-intro .sf-lead{font-size:16px;margin-bottom:6px}.sf-step{padding:4px 5px 6px;font-size:14px}.sf-step .sf-sicon{height:34px}.sf-intro .sf-go{min-height:48px}}
@media (max-width:700px){.sf-album{grid-template-columns:repeat(5,minmax(0,1fr))}.sf-tile b{font-size:12px}}
`;
  document.head.appendChild(st);
}
