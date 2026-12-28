/* ── m149 ── machane/hud.js — the camp's screen layer (spec §3.1 table, §3.2.3, §7): the stock bar (6 materials with their numbers), the
 * shapes, the items and decorations menus, the buttons (every one ≥ 48 dp, 8 dp apart — Android's guidance), the joystick for the left
 * thumb, the long-press ring, the recipe book (📜), the full-screen celebration, the toasts, "נשמר", the labels over the world.
 * Every message carries an icon too (§3.1 נגישות). Landscape phones first. Hebrew, right to left.
 * ──────────────────────────────────────────────────────────────────────────── */
import { MATS, MAT_ORDER, ITEMS, RECIPES, DECOS, GRADE_PTS, SHAPE_HE } from './model.js';

export const CSS = `
.mch{position:fixed;inset:0;z-index:9100;pointer-events:none;font-family:Heebo,"Frank Ruhl Libre",sans-serif;direction:rtl;color:#2A1E10;-webkit-user-select:none;user-select:none;touch-action:none}
.mch *{box-sizing:border-box}
.mch .m-stage{position:absolute;inset:0;pointer-events:auto;touch-action:none}
.mch .b{pointer-events:auto;min-width:48px;min-height:48px;border-radius:14px;border:0;background:#FFF6E2;color:#3A2814;font:800 16px Heebo,sans-serif;box-shadow:0 3px 0 #B9945A,0 4px 10px rgba(0,0,0,.25);display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 12px;cursor:pointer;touch-action:manipulation;position:relative}
.mch .b:active{transform:translateY(2px);box-shadow:0 1px 0 #B9945A}
.mch .b.y{background:linear-gradient(#FFE07A,#F5B82E);box-shadow:0 3px 0 #B07A12,0 4px 10px rgba(0,0,0,.3);font-weight:900}
.mch .b.g{background:linear-gradient(#8FE08A,#3FAE4A);color:#fff;box-shadow:0 3px 0 #227A2C,0 4px 10px rgba(0,0,0,.3);font-weight:900;text-shadow:0 1px 0 rgba(0,0,0,.3)}
.mch .b.m-on{background:linear-gradient(#9CD8FF,#3D9BE0);color:#fff;box-shadow:0 3px 0 #1E5E94,0 0 0 3px #fff inset}
.mch .b.m-dim{opacity:.45}
.mch .b .m-dot{position:absolute;top:-6px;left:-6px;min-width:20px;height:20px;border-radius:10px;background:#E03A2A;color:#fff;font:900 12px Heebo;display:flex;align-items:center;justify-content:center;padding:0 5px;box-shadow:0 0 0 2px #fff}
.mch .m-top{position:absolute;top:max(8px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));left:max(10px,env(safe-area-inset-left));display:flex;gap:8px;align-items:center;pointer-events:none}
.mch .m-top .m-sp{flex:1}
.mch .m-pill{pointer-events:auto;background:rgba(32,24,12,.72);color:#FFF4DA;border-radius:22px;padding:6px 14px;font:800 15px Heebo;display:flex;gap:8px;align-items:center;min-height:44px}
.mch .m-right{position:absolute;right:max(10px,env(safe-area-inset-right));bottom:112px;display:flex;flex-direction:column;gap:8px;align-items:flex-end}
.mch .m-right .m-row2{display:flex;gap:8px}
.mch .m-bar{position:absolute;bottom:max(8px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:flex-end;pointer-events:none;max-width:calc(100vw - 230px)}
.mch .m-slot{pointer-events:auto;width:58px;height:66px;border-radius:14px;background:rgba(255,246,226,.95);box-shadow:0 3px 0 #B9945A,0 4px 10px rgba(0,0,0,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:0;cursor:pointer;position:relative;padding:4px}
.mch .m-slot .m-sw{width:34px;height:30px;border-radius:6px;box-shadow:inset 0 0 0 2px rgba(0,0,0,.28),inset 0 -6px 0 rgba(0,0,0,.12)}
.mch .m-slot b{font:900 13px Heebo;line-height:1}
.mch .m-slot small{font:700 10px Heebo;opacity:.8;line-height:1}
.mch .m-slot.m-sel{outline:4px solid #3D9BE0;transform:translateY(-6px)}
.mch .m-slot.m-zero{opacity:.55}
.mch .m-slot .n{position:absolute;top:-8px;left:-6px;background:#2A1E10;color:#FFE07A;border-radius:10px;min-width:24px;height:20px;font:900 12px Heebo;display:flex;align-items:center;justify-content:center;padding:0 5px}
.mch .m-shapes{position:absolute;bottom:max(8px,env(safe-area-inset-bottom));right:max(10px,env(safe-area-inset-right));display:flex;gap:8px}
.mch .m-shapes .b{width:52px;padding:0}
.mch .m-joy{position:absolute;left:max(18px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));width:132px;height:132px;border-radius:50%;background:rgba(255,246,226,.28);box-shadow:inset 0 0 0 3px rgba(255,255,255,.55);pointer-events:auto;touch-action:none}
.mch .m-joy i{position:absolute;left:41px;top:41px;width:50px;height:50px;border-radius:50%;background:rgba(255,246,226,.92);box-shadow:0 3px 8px rgba(0,0,0,.35)}
.mch .m-ring{position:absolute;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;pointer-events:none;background:conic-gradient(#FFE07A var(--p,0%),rgba(255,255,255,.25) 0);-webkit-mask:radial-gradient(circle,transparent 21px,#000 22px);mask:radial-gradient(circle,transparent 21px,#000 22px);display:none}
.mch .m-cost{position:absolute;pointer-events:none;transform:translate(-50%,-130%);background:rgba(32,24,12,.82);color:#FFF4DA;border-radius:12px;padding:4px 10px;font:900 15px Heebo;white-space:nowrap;display:none}
.mch .m-cost em{color:#FF9C8A;font-style:normal}
.mch .m-lbl{position:absolute;pointer-events:none;transform:translate(-50%,-100%);background:rgba(32,24,12,.78);color:#FFF4DA;border-radius:12px;padding:4px 10px;font:800 14px Heebo;white-space:nowrap}
.mch .m-lbl.m-gold{background:linear-gradient(#FFE07A,#E9A92A);color:#3A2814;font-weight:900;font-size:16px}
.mch .m-lbl.m-spark{background:none;font-size:26px;padding:0;filter:drop-shadow(0 0 6px #FFE07A);animation:mchBob 1s ease-in-out infinite alternate}
@keyframes mchBob{to{transform:translate(-50%,-125%)}}
.mch .m-toast{position:absolute;top:64px;left:50%;transform:translateX(-50%);background:rgba(32,24,12,.86);color:#FFF4DA;border-radius:16px;padding:8px 16px;font:800 16px Heebo;display:flex;gap:8px;align-items:center;max-width:80vw;animation:mchIn .2s ease-out;pointer-events:none}
@keyframes mchIn{from{opacity:0;transform:translate(-50%,-8px)}}
.mch .m-saved{position:absolute;bottom:max(8px,env(safe-area-inset-bottom));left:160px;font:800 12px Heebo;color:#fff;text-shadow:0 1px 2px #000;opacity:0;transition:opacity .4s;pointer-events:none}
.mch .m-sheet{position:absolute;inset:8% 10%;background:#FFF6E2;border-radius:20px;box-shadow:0 10px 40px rgba(0,0,0,.45);pointer-events:auto;display:flex;flex-direction:column;overflow:hidden}
.mch .m-sheet h2{margin:0;padding:12px 16px;font:900 22px "Frank Ruhl Libre",Heebo,serif;background:#F5E3BC;display:flex;align-items:center;gap:10px}
.mch .m-sheet h2 .m-sp{flex:1}
.mch .m-sheet .m-body{overflow:auto;padding:12px 16px;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));grid-auto-rows:max-content;gap:10px;flex:1;min-height:0;-webkit-overflow-scrolling:touch;touch-action:pan-y}
.mch .m-card{background:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 2px 6px rgba(0,0,0,.12);display:flex;flex-direction:column;gap:4px;border:0;text-align:right;font:600 14px Heebo;color:#2A1E10;min-height:48px;cursor:pointer;position:relative}
.mch .m-card b{font:900 16px Heebo}
.mch .m-card.m-lock{filter:grayscale(1);opacity:.6}
.mch .m-card.m-done{box-shadow:0 0 0 3px #F5B82E,0 2px 6px rgba(0,0,0,.12)}
.mch .m-card .m-tag{position:absolute;top:8px;left:8px;background:#E03A2A;color:#fff;border-radius:8px;padding:1px 7px;font:900 11px Heebo}
.mch .m-card.m-sel{box-shadow:0 0 0 4px #3D9BE0}
.mch .m-party{position:fixed;inset:0;z-index:9300;pointer-events:auto;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle,rgba(255,224,122,.88),rgba(233,169,42,.6) 45%,rgba(60,30,0,.55));animation:mchFlash .35s ease-out;overflow:hidden}
.mch .m-party h1{margin:0;font:900 clamp(34px,7vw,64px) "Frank Ruhl Libre",Heebo,serif;color:#fff;text-shadow:0 3px 0 #9A5A0A,0 0 24px #FFE07A;text-align:center;animation:mchPop .5s cubic-bezier(.2,1.6,.4,1)}
.mch .m-party p{margin:6px 0 0;font:800 20px Heebo;color:#3A1E00;text-align:center}
.mch .m-party .m-pts{margin-top:10px;font:900 30px Heebo;color:#fff;text-shadow:0 2px 0 #9A5A0A}
.mch .m-party i{position:absolute;width:10px;height:16px;border-radius:2px;top:-20px;animation:mchFall linear forwards}
@keyframes mchFlash{from{opacity:0}}
@keyframes mchPop{from{transform:scale(.3);opacity:0}}
@keyframes mchFall{to{transform:translateY(115vh) rotate(720deg)}}
.mch .m-hand{position:absolute;font-size:56px;pointer-events:none;transform:translate(-30%,-10%);animation:mchTap 1s ease-in-out infinite;filter:drop-shadow(0 2px 4px rgba(0,0,0,.5))}
@keyframes mchTap{50%{transform:translate(-30%,-10%) scale(.85)}}
.mch .m-fly{position:fixed;width:28px;height:28px;border-radius:7px;z-index:9400;pointer-events:none;transition:transform .7s cubic-bezier(.5,-0.3,.6,1),opacity .7s;box-shadow:inset 0 0 0 2px rgba(0,0,0,.3)}
.mch .m-ask{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35);pointer-events:auto}
.mch .m-ask>div{background:#FFF6E2;border-radius:18px;padding:18px 22px;display:flex;flex-direction:column;gap:12px;align-items:center;font:800 18px Heebo;box-shadow:0 8px 30px rgba(0,0,0,.4)}
.mch .m-ask .r{display:flex;gap:10px}
.mch .m-rules{display:flex;flex-direction:column;gap:6px;margin:4px 0}
.mch .m-rules span{display:flex;gap:8px;align-items:center;font:700 14px Heebo}
.mch .m-rules i{width:14px;height:14px;border-radius:7px;display:inline-block;flex:none}
.mch .m-right.m-grid{display:grid;grid-template-columns:repeat(4,54px);gap:6px;direction:rtl}
.mch .m-right.m-grid .m-row2{display:contents}
.mch .m-right.m-grid .b{min-width:54px;width:54px;height:54px;padding:0;flex-direction:column;gap:0;font-size:20px;line-height:1}
.mch .m-right.m-grid .b small{font:800 10px Heebo;margin-top:2px}
.mch .m-right.m-grid .b.m-wide{grid-column:span 3;width:auto;flex-direction:row;font-size:15px;gap:4px}
.mch .m-burst{position:absolute;pointer-events:none;font-size:22px;transform:translate(-50%,-50%);animation:mchBurst .8s ease-out forwards}
@keyframes mchBurst{to{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.6);opacity:0}}
.mch .b.m-crate{position:absolute;transform:translate(-50%,-100%);flex-direction:column;gap:0;font-size:30px;min-width:64px;min-height:64px;background:linear-gradient(#FFE07A,#F5B82E);box-shadow:0 3px 0 #B07A12,0 0 0 4px rgba(255,255,255,.7),0 6px 16px rgba(0,0,0,.35);animation:mchBob .8s ease-in-out infinite alternate}
.mch .b.m-crate:active{transform:translate(-50%,calc(-100% + 2px))}
.mch .b.m-crate small{font:900 12px Heebo}
.mch .b small{font:800 11px Heebo}
/* a phone on its side: the tools stay under the top row, the materials between the stick and the shapes (testers, 28.12) */
@media (max-height:430px){.mch .m-right.m-grid{bottom:66px;gap:5px}.mch .m-right.m-grid .b{min-height:46px;height:46px}
.mch .m-bar{left:calc(max(18px,env(safe-area-inset-left)) + 138px);right:calc(max(10px,env(safe-area-inset-right)) + 240px);transform:none;max-width:none;gap:5px;justify-content:center}.mch .m-slot{flex:0 1 58px;min-width:0;height:62px}.mch .m-slot b{font-size:12px}.mch .m-slot small{font-size:9px}}
.mch .m-sheet.m-side{inset:62px auto 10px max(10px,env(safe-area-inset-left));width:min(320px,42vw)}
.mch .m-sheet.m-side .m-body{display:flex;flex-direction:column;gap:8px}
.mch .m-starsb{flex:none;font:900 30px Heebo;color:#E9A92A;text-align:center}
.mch .m-rule{flex:none;display:flex;gap:8px;align-items:flex-start;text-align:right;background:#fff;border:0;border-radius:12px;padding:8px 10px;min-height:48px;font:700 14px Heebo;color:#2A1E10;box-shadow:0 2px 5px rgba(0,0,0,.12);cursor:pointer}
.mch .m-rule i{width:16px;height:16px;border-radius:8px;flex:none;margin-top:3px}
.mch .m-rule span{display:flex;flex-direction:column;gap:2px}
.mch .m-rule em{font-style:normal;color:#B0281A;font-weight:900}
.mch .m-rule small{opacity:.65;font-size:11px}
.mch .m-rule .b.m-back{min-height:40px;min-width:64px;font-size:13px;margin-inline-start:auto;flex:none;align-self:center}
.mch .m-fixed{text-decoration:none;color:#fff;background:#3FAE4A;border-radius:8px;padding:0 6px;font-size:12px;animation:mchPop .4s}
.mch .b.m-wide2{flex:none;min-height:52px}
.mch .m-rule.m-sel{box-shadow:0 0 0 3px #3D9BE0}
.mch.m-snap>*:not(.m-stage):not(.m-flash){visibility:hidden!important}
.mch .m-flash{position:absolute;inset:0;background:#fff;animation:mchFlashOut .4s ease-out forwards;pointer-events:none}
@keyframes mchFlashOut{to{opacity:0}}
.mch .m-sheet.m-photo img{flex:1;min-height:0;object-fit:contain;background:#2A1E10}
.mch .m-sheet.m-photo a.b{text-decoration:none}
body.mch-on>*:not(canvas):not(.mch):not(script):not(style):not(.mch-keep){visibility:hidden!important}
body.mch-on>canvas:not(.mch-keep){visibility:hidden!important}
body.mch-on>*:not(canvas):not(.mch):not(script):not(style):not(.mch-keep) *{visibility:hidden!important}
@media (max-height:420px){.mch .m-slot{width:50px;height:58px}.mch .m-slot .m-sw{width:28px;height:24px}.mch .m-right{bottom:94px}.mch .m-joy{width:116px;height:116px}.mch .m-joy i{left:33px;top:33px}}
`;

export function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
export function btn(cls, html, label, onTap) {
  const b = el('button', 'b ' + (cls || ''), html); if (label) b.setAttribute('aria-label', label);
  b.addEventListener('pointerdown', (e) => e.stopPropagation());
  b.addEventListener('click', (e) => { e.stopPropagation(); onTap && onTap(e); });
  return b;
}
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const SHAPE_ICO = {
  full: '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M4 9l9-5 9 5v10l-9 5-9-5z" fill="#C9B48E" stroke="#3A2814" stroke-width="2"/><path d="M4 9l9 5 9-5M13 14v10" fill="none" stroke="#3A2814" stroke-width="2"/></svg>',
  lo: '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M4 15l9-5 9 5v5l-9 5-9-5z" fill="#C9B48E" stroke="#3A2814" stroke-width="2"/><path d="M4 9l9-5 9 5" fill="none" stroke="#3A2814" stroke-width="1.5" stroke-dasharray="2 2"/></svg>',
  hi: '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M4 9l9-5 9 5v5l-9 5-9-5z" fill="#C9B48E" stroke="#3A2814" stroke-width="2"/><path d="M4 19l9 5 9-5" fill="none" stroke="#3A2814" stroke-width="1.5" stroke-dasharray="2 2"/></svg>',
  stair: '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M3 22h20v-8h-8V6H3z" fill="#C9B48E" stroke="#3A2814" stroke-width="2"/></svg>',
};

/** the stock bar: 6 slots (the material, its number), the selected one raised */
export function stockBar(root, onPick) {
  const bar = el('div', 'm-bar'); root.appendChild(bar);
  const slots = {};
  for (const m of MAT_ORDER) {
    const s = el('button', 'm-slot', `<span class="m-sw" style="background:${MATS[m].color}"></span><b>${MATS[m].he}</b><small></small><span class="n"></span>`);
    s.setAttribute('aria-label', MATS[m].he);
    s.addEventListener('pointerdown', (e) => e.stopPropagation());
    s.addEventListener('click', (e) => { e.stopPropagation(); onPick(m); });
    bar.appendChild(s); slots[m] = s;
  }
  return {
    el: bar, slots,
    update(inv, sel) {
      for (const m of MAT_ORDER) {
        const s = slots[m], free = MATS[m].free, n = free ? '∞' : (inv[m] | 0);
        s.querySelector('.n').textContent = n; s.querySelector('small').textContent = free ? 'בלי הגבלה' : '';
        s.classList.toggle('m-sel', sel === m); s.classList.toggle('m-zero', !free && !(inv[m] > 0));
      }
    },
  };
}

/** the recipe book (📜, §3.2.3): open recipes with their items and grade; locked ones as a silhouette with "נפתח אחרי שלב N" */
export function recipeBook(root, o) {
  const sh = el('div', 'm-sheet'); const head = el('h2', '', '📜 ספר המתכונים<span class="m-sp"></span>');
  head.appendChild(btn('', '✕', 'סגור', () => sh.remove())); sh.appendChild(head);
  const body = el('div', 'm-body'); sh.appendChild(body);
  for (const r of RECIPES) {
    const open = o.open.includes(r.id), done = o.paid.includes(r.id), isNew = open && !o.seen.includes(r.id);
    const cnt = {}; for (const t of r.items) cnt[t] = (cnt[t] | 0) + 1;
    const items = Object.entries(cnt).map(([t, n]) => `${n > 1 ? n + ' ' : ''}${ITEMS[t].he}`).join(' · ');
    const c = el('div', 'm-card' + (open ? '' : ' m-lock') + (done ? ' m-done' : ''),
      open ? `<b>${esc(r.he)}</b><span>${esc(items)}</span><small>דרגה ${({ a: 'א', b: 'ב', c: 'ג' })[r.grade]} · ${GRADE_PTS[r.grade]} נקודות${done ? ' · נבנה ✓' : ''}</small><small>חדר סגור בקירות בגובה 2, עם 1 עד 4 פתחים, 4 עד 40 משבצות</small>`
        : `<b>❓ ${'▒'.repeat(Math.min(8, r.he.length))}</b><span>🔒 נפתח אחרי שלב ${r.stage}</span>`);
    if (isNew) c.appendChild(el('span', 'm-tag', 'חדש'));
    body.appendChild(c);
  }
  root.appendChild(sh); return sh;
}

/** a menu of items (§3.2.1) or decorations: cards with the price; a tap picks */
export function itemsMenu(root, o) {
  const sh = el('div', 'm-sheet'); const head = el('h2', '', `${o.deco ? '🌿 קישוטים' : '🪑 פריטים'}<span class="m-sp"></span>`);
  head.appendChild(btn('', '✕', 'סגור', () => sh.remove())); sh.appendChild(head);
  const body = el('div', 'm-body'); sh.appendChild(body);
  const list = o.deco ? Object.keys(DECOS) : Object.keys(ITEMS);
  for (const t of list) {
    if (o.deco) {
      const have = o.decoInv[t] | 0, shop = o.shop.includes(t);
      if (!have && !shop) continue;
      const c = el('button', 'm-card' + (o.sel === t ? ' m-sel' : ''), `<b>${esc(DECOS[t].he)}</b><span>${have ? `יש לך ${have}` : 'אין עדיין'}</span>${shop ? `<small>במדף "למחנה": ${DECOS[t].price} דינר</small>` : '<small>מחדר שעובד</small>'}`);
      c.addEventListener('click', () => { sh.remove(); o.onPick(t, have > 0); });
      body.appendChild(c);
    } else {
      const cost = Object.entries(ITEMS[t].cost).map(([m, n]) => `${n} ${MATS[m].he}`).join(' + ');
      const ok = Object.entries(ITEMS[t].cost).every(([m, n]) => MATS[m].free || (o.inv[m] | 0) >= n);
      const c = el('button', 'm-card' + (ok ? '' : ' m-lock') + (o.sel === t ? ' m-sel' : ''), `<b>${esc(ITEMS[t].he)}</b><span>${esc(cost)}</span><small>${ok ? 'חוזר במלואו בפירוק' : 'חסר חומר: מכוכב חדש במקדש'}</small>`);
      c.addEventListener('click', () => { sh.remove(); o.onPick(t, ok); });
      body.appendChild(c);
    }
  }
  if (!body.children.length) body.appendChild(el('div', 'm-card', '<b>עוד אין קישוטים</b><span>חדר שעובד מוציא קישוט אחד בכל הגעה של העגלה</span>'));
  root.appendChild(sh); return sh;
}

/** the full-screen celebration (§7 דופמין): a gold flash, the title, confetti, the points; a tap ends it early */
export function party(root, o) {
  return new Promise((res) => {
    const p = el('div', 'm-party', `<h1>${esc(o.title)}</h1>${o.sub ? `<p>${esc(o.sub)}</p>` : ''}${o.pts ? `<div class="m-pts">+${o.pts} נקודות</div>` : ''}`);
    const cols = ['#FFE07A', '#fff', '#E9A92A', '#4CE06A', '#3D9BE0', '#E03A2A'];
    for (let i = 0; i < 46; i++) { const c = el('i'); c.style.left = (Math.random() * 100).toFixed(1) + 'vw'; c.style.background = cols[i % cols.length]; c.style.animationDuration = (1.4 + (i % 7) * 0.18).toFixed(2) + 's'; c.style.animationDelay = ((i % 9) * 0.06).toFixed(2) + 's'; p.appendChild(c); }
    root.appendChild(p);
    let done = false; const end = () => { if (done) return; done = true; p.style.transition = 'opacity .25s'; p.style.opacity = '0'; setTimeout(() => { p.remove(); res(); }, 260); };
    p.addEventListener('pointerdown', (e) => { e.stopPropagation(); end(); });
    setTimeout(end, o.ms || 2400);
  });
}
export function ask(root, text, yes, no) {
  return new Promise((res) => {
    const a = el('div', 'm-ask', `<div><span>${esc(text)}</span><div class="r"></div></div>`);
    const r = a.querySelector('.r'); r.appendChild(btn('y', yes || 'כן', yes, () => { a.remove(); res(true); })); r.appendChild(btn('', no || 'לא', no, () => { a.remove(); res(false); }));
    root.appendChild(a);
  });
}
export { esc, SHAPE_HE };
