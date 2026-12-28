/* ── b155 ── nihul155/index.js — build 155 = שלב ג, WAVE 3 (nihul v8 §3.1, §3.4–3.5, §3.8–3.9, §6.8, §13; docs/specs/nihul-gal-3-he.md),
 * without a server.
 *   mountWave3({ game })   (main.js) — waits for the base (141), a stage's director and wave 2 (154), then:
 *   · THE FOUR ICONS at the bottom of the hill (§3.1: "בתחתית 3–4 סמלים: הזמנות, צוותים, מחסן ושליחים"): each opens a window from the
 *     side that closes again. Hidden in every minigame and on the home screen. An icon not yet open shows its lock and what opens it.
 *   · מגילת ההזמנות: the hill's fund (קופת הלשכה), the shipments on their way with their real clocks (no skip, ever; resting on Shabbat),
 *     the scroll's TITLE opens "ספריית ההתקשרויות" (the suppliers); each contract is a letter of 5–8 sentences, its terms in bold,
 *     signed by a LONG PRESS on the wax seal. "מפת המשלוחים": a parchment map, Jerusalem in the middle, the rafts moving in real time;
 *     a touch on a city = its knowledge card.
 *   · the cedar gate: a cedar work (stage 5's gallery, stage 13's poles) whose beams are not in the store does not begin; a card says why,
 *     and the ways: the rafts by my own hands (free, the old minigame "רפסודות הארזים"), a contract, or another work.
 *   · the store window: every material, and the MERCHANT for surplus stone (its price goes to the hill's fund).
 *   Links: #stage=N#w155-open (tests: open the wave without playing stages 1–4) · #orders155 · #lib155 · #map155 · #store155
 *   window.__N155 = { W3, ... } */
import { MERCHANT } from '../world/ktovot.js';   // ── tzevet-5 ──
import { createWave3, SUPPLIERS, PLACES, ROUTE, routeAt, NEED_E, TITLE_E, CEDAR_CAP, MAX_CLOCKS, raftYield, offerOf, SELL_STONE, FORECAST, LEGS, legOf, JAFFA_F } from './model.js';
import { createGang } from '../h109/kit.js';
import { isRestDay, dayKey } from '../hooks/loop.js';
import { n150css } from '../nihul150/flags3d.js';   // ── bodkim ──
import { BASE } from '../base141/api.js';
import { goods } from '../olam/tnu-teva.js'; import { OR } from '../olam/tnu-or.js';   // ── tzevet-10 ──
import { BOOK } from '../world/grid.js';   // ── nihul-olam ──
const OLAM = (() => { try { return !/[?&#]nihulOlam=0\b/.test(location.search + location.hash); } catch (e) { return true; } })();   // ── nihul-olam ──

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bold = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const mmss = (ms) => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${m}:${String(s % 60).padStart(2, '0')}`; };
const hashHas = (re) => { try { return re.test(location.hash || ''); } catch (e) { return false; } };

const CSS = `
.n155-mchip{position:fixed;z-index:43;transform:translate(-50%,-100%);direction:rtl;display:flex;align-items:center;gap:8px;padding:7px 13px 7px 9px;border-radius:22px 22px 22px 6px;border:3px solid #1B1340;box-shadow:0 4px 0 #1B1340;background:#FFF8E6;color:#1B1340;font:900 15px Heebo,system-ui,sans-serif;cursor:pointer;max-width:min(320px,60vw)}
.n155-mchip i{font-style:normal;font-size:24px}.n155-mchip small{display:block;font-weight:700;font-size:11.5px;opacity:.78}
body.h109-act .n155-mchip{display:none}
.n155-tabs{display:flex;gap:6px;padding:0 12px 6px}.n155-tabs button{flex:1;font:900 14px Heebo,system-ui;border:3px solid #1B1340;border-radius:12px;min-height:40px;background:#fff;color:#1B1340;cursor:pointer}.n155-tabs button.on{background:linear-gradient(#FFE266,#FFB21C)}
.n155-dock{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:41;display:flex;gap:10px;direction:rtl;font-family:Heebo,system-ui,sans-serif;pointer-events:none}
.n155-dock button{pointer-events:auto;position:relative;width:58px;height:58px;border-radius:16px;border:3px solid #1B1340;box-shadow:0 4px 0 #1B1340;background:linear-gradient(#FFF3D2,#E9C97E);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;cursor:pointer;color:#1B1340;font:900 10.5px Heebo,system-ui;line-height:1.05;transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.n155-dock button i{font-style:normal;font-size:25px;line-height:1}
.n155-dock button:active{transform:translateY(2px) scale(.93)}
.n155-dock button.lk{filter:grayscale(.85) brightness(.8);opacity:.75}
.n155-dock button.lk::after{content:'🔒';position:absolute;top:-8px;left:-8px;font-size:15px}
.n155-dock button .dot{position:absolute;top:-8px;right:-8px;min-width:20px;height:20px;border-radius:10px;background:#FF4B3A;color:#fff;border:2px solid #1B1340;font:900 11.5px Heebo,system-ui;display:grid;place-items:center;padding:0 4px}
.n155-dock button .way{position:absolute;top:-9px;right:-9px;font-size:15px;filter:drop-shadow(0 1px 0 #1B1340)}
.n155-dock button.pulse{animation:n155pulse 1.2s ease-in-out 3}
@keyframes n155pulse{50%{transform:scale(1.14) rotate(-4deg)}}
body.h109-act .n155-dock,body.b41-open .n155-dock,body.n155-busy .n155-dock{display:none}
body.n155-dockon .h109-line{bottom:calc(84px + env(safe-area-inset-bottom,0px))}
.n155-side{position:fixed;top:0;bottom:0;right:0;width:min(440px,94vw);z-index:84;direction:rtl;font-family:Heebo,system-ui,sans-serif;color:#2A1A06;background:linear-gradient(#F6E7C1,#E2C68A);border-left:4px solid #1B1340;box-shadow:-8px 0 0 rgba(27,19,64,.25);transform:translateX(105%);transition:transform .28s cubic-bezier(.3,1.3,.5,1);display:flex;flex-direction:column}
.n155-side.on{transform:none}
.n155-side .hd{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:3px solid rgba(27,19,64,.25)}
.n155-side .hd h2{margin:0;font:900 21px 'Frank Ruhl Libre',Heebo,serif;flex:1;cursor:default}
.n155-side .hd h2.tap{cursor:pointer;text-decoration:underline dotted 2px;text-underline-offset:5px}
.n155-side .x{position:relative;top:auto;left:auto;flex:none;width:44px;height:44px;border-radius:12px;border:3px solid #1B1340;background:#fff;font:900 20px Heebo;box-shadow:0 3px 0 #1B1340;cursor:pointer}
.n155-side .bd{flex:1;overflow:auto;padding:10px 12px 18px;display:flex;flex-direction:column;gap:10px}
.n155-scrim{position:fixed;inset:0;z-index:83;background:rgba(6,10,30,.25)}
.n155-fund{display:flex;align-items:center;gap:10px;background:#1B1340;color:#FFE266;border-radius:14px;padding:8px 12px;font:900 17px Heebo}
.n155-fund small{color:#fff;font:700 12px Heebo;opacity:.85;display:block}
.n155-fund i{font-style:normal;font-size:28px}
.n155-ship{background:rgba(255,255,255,.55);border:3px solid #1B1340;border-radius:14px;padding:8px 10px;box-shadow:0 3px 0 #1B1340}
.n155-ship b{font-size:15.5px}.n155-ship small{display:block;font-weight:700;font-size:12px;opacity:.8}
.n155-bar{height:14px;border-radius:7px;background:#CDB07A;border:2px solid #1B1340;overflow:hidden;margin:6px 0 2px;position:relative}
.n155-bar i{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#3C8AD8,#7BD3FF);display:block}
.n155-bar span{position:absolute;inset:0;display:grid;place-items:center;font:900 10.5px Heebo;color:#1B1340}
.n155-btn{font:900 15.5px Heebo,system-ui;border:3px solid #1B1340;border-radius:14px;box-shadow:0 4px 0 #1B1340;min-height:50px;padding:4px 14px;cursor:pointer;color:#1B1340;background:linear-gradient(#FFE266,#FFB21C);transition:transform .12s cubic-bezier(.3,1.6,.5,1)}
.n155-btn:active{transform:translateY(2px) scale(.95)}.n155-btn.w{background:linear-gradient(#fff,#E6DCC6)}.n155-btn.off{opacity:.5}
.n155-row{display:flex;gap:8px;flex-wrap:wrap}.n155-row>.n155-btn{flex:1 1 150px}
.n155-sup{display:flex;gap:10px;align-items:center;background:rgba(255,255,255,.55);border:3px solid #1B1340;border-radius:14px;padding:8px 10px;box-shadow:0 3px 0 #1B1340;cursor:pointer;text-align:right;font:inherit;color:inherit;width:100%}
.n155-sup>i{font-style:normal;font-size:34px}.n155-sup b{font-size:16px;display:block}.n155-sup small{font-weight:700;font-size:12px;opacity:.85;display:block}
.n155-sup.lk{filter:grayscale(.9);opacity:.6;cursor:default}
.n155-cmp{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}.n155-cmp>span{background:#FBF1D6;border:2px solid #1B1340;border-radius:10px;padding:6px 8px;font-weight:800;font-size:13px;line-height:1.5}.n155-cmp>span>b:first-child{display:block;font-size:14px}
.n155-terms{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.n155-terms>span{background:#1B1340;color:#FFE266;border-radius:12px;padding:6px;text-align:center;font:900 20px Heebo}.n155-terms small{display:block;color:#fff;font:700 11.5px Heebo}
.n155-note{font-weight:700;font-size:12.5px;opacity:.85}
.n155-letter{background:#FBF1D6;border:2px solid #A07A3A;border-radius:6px;padding:14px 16px;font:500 16px/1.65 'Frank Ruhl Libre',serif;color:#2A1A06;box-shadow:inset 0 0 30px rgba(160,122,58,.35)}
.n155-letter b{color:#7A1A10;font-weight:900}.n155-letter .src{font:700 11.5px Heebo;opacity:.7;margin-top:8px}
.n155-sealw{display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:6px;user-select:none;-webkit-user-select:none}
.n155-seal{position:relative;width:110px;height:110px;border-radius:50%;border:none;cursor:pointer;background:radial-gradient(circle at 40% 35%,var(--sc2),var(--sc) 60%,#2a0a0a);box-shadow:0 5px 0 #1B1340,inset 0 -6px 12px rgba(0,0,0,.35);color:#FFE9C2;font:900 30px 'Frank Ruhl Libre',serif;touch-action:pan-y}
@media (max-height:480px){.n155-sealw{position:sticky;bottom:0;flex-direction:row;justify-content:center;z-index:2;background:linear-gradient(transparent,#E9D6A8 35%);padding:10px 0 6px}.n155-seal.n155-seal{width:84px;height:84px;font-size:24px}.n155-seal.n155-seal svg{width:100px;height:100px}}
.n155-seal{border-radius:47% 53% 45% 55%/54% 46% 56% 44%;background:radial-gradient(circle at 34% 28%,rgba(255,255,255,.55) 0 5%,transparent 13%),radial-gradient(circle at 50% 52%,transparent 0 47%,rgba(0,0,0,.34) 49% 53%,rgba(255,255,255,.2) 55% 57%,transparent 60%),radial-gradient(circle at 40% 35%,var(--sc2),var(--sc) 62%,#2a0a0a);text-shadow:0 1px 0 rgba(255,255,255,.25),0 -2px 2px rgba(0,0,0,.6);box-shadow:0 4px 9px rgba(40,14,8,.5),inset 0 -7px 10px rgba(0,0,0,.32),inset 0 3px 5px rgba(255,255,255,.18)}   /* tzevet-10 (object 48): poured wax, its edge run, a pressed ring */
.n155-seal svg{position:absolute;inset:-8px;width:126px;height:126px;transform:rotate(-90deg);pointer-events:none}
.n155-seal svg circle{fill:none;stroke:#FFE266;stroke-width:7;stroke-linecap:round;stroke-dasharray:364;stroke-dashoffset:364}
.n155-seal.hold svg circle{transition:stroke-dashoffset 1.1s linear;stroke-dashoffset:0}
.n155-seal.done{animation:n155stamp .5s cubic-bezier(.3,1.8,.5,1)}
@keyframes n155stamp{0%{transform:scale(1.5) rotate(-20deg)}100%{transform:none}}
.n155-map{position:fixed;inset:0;z-index:88;background:rgba(6,10,30,.6);display:flex;align-items:center;justify-content:center;direction:rtl;font-family:Heebo,system-ui,sans-serif}
.n155-map>div{position:relative;height:min(96vh,620px);aspect-ratio:1.25;max-width:98vw;border-radius:16px;border:4px solid #1B1340;box-shadow:0 6px 0 #1B1340;overflow:hidden;background:#E9D7A8}
.n155-map svg{width:100%;height:100%;display:block}
.n155-map .x{position:absolute;top:8px;left:8px;width:46px;height:46px;border-radius:12px;border:3px solid #1B1340;background:#fff;font:900 20px Heebo;box-shadow:0 3px 0 #1B1340;cursor:pointer;z-index:2}
.n155-map .tt{position:absolute;top:8px;right:12px;font:900 22px 'Frank Ruhl Libre',serif;color:#3A2208;text-shadow:0 1px 0 #fff8}
.n155-map .fact{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);width:min(440px,90%);background:#FBF1D6;border:3px solid #1B1340;border-radius:14px;padding:8px 12px;box-shadow:0 4px 0 #1B1340;font:700 14px/1.5 Heebo;color:#2A1A06;animation:n155up .25s cubic-bezier(.3,1.5,.5,1)}
.n155-map .fact b{font:900 17px 'Frank Ruhl Libre',serif;display:block}.n155-map .fact small{opacity:.7;font-size:11.5px}
.n155-map .pl{cursor:pointer}
.n155-map .legs{position:absolute;right:10px;bottom:10px;display:flex;flex-direction:column;gap:4px;direction:rtl}.n155-map .legs span{background:#FBF1D6;border:2px solid #1B1340;border-radius:10px;padding:2px 8px;font:800 12.5px Heebo;opacity:.5}.n155-map .legs span.on{opacity:1;background:#FFE266;transform:scale(1.06)}.n155-map .legs span.done{opacity:.85}
.n155-map .legs b{font:900 13px Heebo;color:#fff;text-shadow:0 1px 0 #1B1340}
@keyframes n155up{from{transform:translate(-50%,40px);opacity:0}}
.n155-mat{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.n155-mat>div{background:rgba(255,255,255,.55);border:3px solid #1B1340;border-radius:14px;padding:8px 10px;box-shadow:0 3px 0 #1B1340;font-weight:800;font-size:13px}
.n155-mat>div b{font-size:22px;display:block}.n155-mat>div.lk{filter:grayscale(.9);opacity:.6}
.n155-need{position:fixed;left:12px;bottom:196px;z-index:42;direction:rtl;display:flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:16px;border:3px solid #1B1340;box-shadow:0 4px 0 #1B1340;background:linear-gradient(#D8F0C8,#8FCB6A);color:#0E2A06;font:800 13.5px Heebo,system-ui;cursor:pointer;max-width:min(380px,72vw)}
.n155-need small{display:block;font-weight:700;font-size:11.5px;opacity:.85}.n155-need i{font-style:normal;font-size:22px}
body.h109-act .n155-need,body.b41-open .n155-need{display:none}
.n155-got{position:fixed;left:50%;top:24%;transform:translateX(-50%);z-index:89;pointer-events:none;font:900 clamp(18px,3.4vw,30px) Heebo,system-ui;color:#FFE266;text-shadow:0 3px 0 #1B1340,0 0 18px rgba(0,0,0,.4);direction:rtl;animation:n155got 2.4s ease-out forwards;white-space:nowrap}
@keyframes n155got{0%{transform:translate(-50%,30px) scale(.5);opacity:0}15%{transform:translate(-50%,0) scale(1.15);opacity:1}25%{transform:translate(-50%,0) scale(1)}80%{opacity:1}100%{transform:translate(-50%,-40px);opacity:0}}
`;

export function mountWave3(o = {}) {
  const game = () => { try { return o.game ? o.game() : null; } catch (e) { return null; } };
  let up = false, tries = 0;
  const iv = setInterval(() => {
    const g = game(); tries++;
    if (tries > 2400) { clearInterval(iv); return; }
    const B = g && g.base141, D = g && g.h109;
    if (!B || !B.ui || !B.ui.ext || !D || !D.X || !g.state || !globalThis.__N154) return;
    clearInterval(iv); if (up) return; up = true;
    try { start(g); } catch (e) { console.warn('[n155] start', e); }
  }, 250);
}

function start(g) {
  const B = g.base141, U = B.ui, K = U.ext.kit, D = () => g.h109;
  const G = () => g.state;
  const persist = () => { try { g.save(); } catch (e) { /* */ } };
  const N154 = globalThis.__N154, W2 = N154.W;
  const n150 = () => N154.n150();
  const builtN = (n) => { try { const L = globalThis.__H151 && globalThis.__H151.stages(); const s = L && L.find((q) => q.n === n); return !!(s && s.state === 'built'); } catch (e) { return false; } };
  const demo = () => hashHas(/#w15[56]-open\b/);   // ── b156 ── (#w156-open opens wave 3 too) ── /b156 ──
  const restAt = (t) => { if (hashHas(/#norest155\b/)) return false; try { return isRestDay(dayKey(t)); } catch (e) { return false; } };   // (#norest155: tests only)
  const W3 = createWave3({ G, n150, restAt, built: (n) => (demo() ? n <= 4 : builtN(n)) });
  if (!document.getElementById('n155-css')) { const s = document.createElement('style'); s.id = 'n155-css'; s.textContent = CSS; document.head.appendChild(s); }
  const phase = () => { try { const d = D(); return d && d.phase ? d.phase() : 'off'; } catch (e) { return 'off'; } };
  const purse = () => { try { return B.model.purse(); } catch (e) { return { dinars: 0 }; } };
  function toast(txt, col) { const d = document.createElement('div'); d.className = 'n155-got'; if (col) d.style.color = col; d.textContent = txt; document.body.appendChild(d); setTimeout(() => d.remove(), 2500); }
  const snd = (k, l = 1) => { try { K.snd(k, { level: l }); } catch (e) { /* */ } };
  const buzz = (ms) => { try { K.buzz && K.buzz(ms); } catch (e) { /* */ } };

  /* ───────── the four icons (§3.1) ───────── */
  const dock = document.createElement('div'); dock.className = 'n155-dock'; document.body.appendChild(dock);
  const ICONS = [
    { k: 'orders', ico: '📜', n: 'הזמנות', on: () => W3.open().scroll, lock: 'מגילת ההזמנות נפתחת עם התחנה הראשונה שצריכה ארז: אחרי שלב 4', dot: () => unseen + ((() => { try { return globalThis.__N156_EXT.dot('orders') | 0; } catch (e) { return 0; } })()), way: () => W3.status().clocks },   // ── b156 ── (+ the Jaffa moment) ── /b156 ──   // (rule-67 round 1: red = something waits for ME; a raft on its way is only a small ⏳)
    { k: 'crews', ico: '👷', n: 'צוותים', on: () => W2.open().crews, lock: 'צוותי המשמרת נפתחים אחרי שלב 2', dot: () => 0, way: () => (W2.n.shift ? 1 : 0) },
    { k: 'store', ico: '🏛', n: 'מחסן', on: () => true, lock: '', dot: () => 0 },
    { k: 'msg', ico: '📯', n: 'שליחים', on: () => W2.open().messenger, lock: 'השליח הראשון מגיע אחרי שלב 2', dot: () => (W2.current() ? 1 : 0) + ((() => { try { return globalThis.__N156_EXT.dot('msg') | 0; } catch (e) { return 0; } })()) },   // ── b156 ── (+ the sea messenger) ── /b156 ──
  ];
  if (OLAM) for (let i = ICONS.length - 1; i >= 0; i--) if (ICONS[i].k !== 'msg') ICONS.splice(i, 1);   // ── nihul-olam ── (orders, store, crews: in the world)
  let dockKey = '', unseen = 0;   // (shipments landed that I have not looked at yet)
  function dockSync() {
    const show = phase() === 'walk' && !U.isHomeOpen() && !U.summaryOpen && !busy;
    dock.style.display = show ? '' : 'none'; document.body.classList.toggle('n155-dockon', show); if (!show) return;   // (the director's walk line rises over the icons)
    const wy = (I) => { try { return I.way ? I.way() | 0 : 0; } catch (e) { return 0; } };
    const key = ICONS.map((I) => `${I.on() ? 1 : 0}${(() => { try { return I.dot() | 0; } catch (e) { return 0; } })()}${wy(I)}`).join('|');
    if (key === dockKey) return; dockKey = key;
    dock.innerHTML = ICONS.map((I) => { const on = I.on(), d = on ? (() => { try { return I.dot() | 0; } catch (e) { return 0; } })() : 0; const w = on && !d ? wy(I) : 0; return `<button data-k="${I.k}" class="${on ? '' : 'lk'}" aria-label="${I.n}"><i>${I.ico}</i>${I.n}${d ? `<span class="dot">${d}</span>` : w ? '<span class="way">⏳</span>' : ''}</button>`; }).join('');
  }
  dock.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-k]'); if (!b) return;
    const I = ICONS.find((x) => x.k === b.dataset.k); if (!I) return;
    if (!I.on()) { snd('creak'); toast(`🔒 ${I.lock}`, '#FFE9B0'); return; }
    snd('tap');
    if (I.k === 'crews' && globalThis.__N154 && globalThis.__N154.openBoss) { globalThis.__N154.openBoss(); return; }   // ── nihul-olam ── (the foreman's card over the world)
    if (I.k === 'crews') { try { B.openHome && B.openHome(); } catch (e2) { /* */ } setTimeout(() => U.screen('crews'), 250); return; }
    side(I.k);
  });
  const pulse = (k) => { const b = dock.querySelector(`[data-k="${k}"]`); if (b) { b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); } };

  /* ───────── the side window (each icon's; it closes again) ───────── */
  let sideEl = null, scrim = null, view = null, tickIv = 0;
  function closeSide() { if (!sideEl) return; const s = sideEl, c = scrim; sideEl = null; scrim = null; view = null; clearInterval(tickIv); s.classList.remove('on'); setTimeout(() => { s.remove(); c && c.remove(); }, 280); }
  function side(kind, arg) {
    if (!sideEl) {
      scrim = document.createElement('div'); scrim.className = 'n155-scrim'; document.body.appendChild(scrim); scrim.addEventListener('click', () => { snd('tap'); closeSide(); });
      sideEl = document.createElement('div'); sideEl.className = 'n155-side'; document.body.appendChild(sideEl);
      requestAnimationFrame(() => sideEl && sideEl.classList.add('on'));
      sideEl.addEventListener('click', onSideClick);
      sideEl.addEventListener('pointerdown', onSealDown); sideEl.addEventListener('pointermove', onSealMove); sideEl.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-seal]')) e.preventDefault(); }); sideEl.addEventListener('pointerup', onSealUp); sideEl.addEventListener('pointercancel', onSealUp); sideEl.addEventListener('pointerleave', onSealUp);
    }
    view = { kind, arg }; draw();
    clearInterval(tickIv); tickIv = setInterval(() => { if (view && (view.kind === 'orders')) draw(true); }, 1000);
    if (kind === 'orders') { W3.n.seen = W3.n.signed; unseen = 0; dockKey = ''; }
  }
  const TITLES = { orders: '📜 מגילת ההזמנות', lib: '📚 ספריית ההתקשרויות', letter: '✉ חוזה אספקה', store: '🏛 מחסן ההר', msg: '📯 השליחים' };
  function draw(soft) {
    if (!sideEl || !view) return;
    let body = ({ orders: vOrders, lib: vLib, letter: vLetter, store: vStore, msg: vMsg }[view.kind] || (() => ''))(view.arg);
    try { const E = globalThis.__N156_EXT; if (E && E.view) body = E.view(view.kind, view.arg, body); } catch (e) { /* */ }   // ── b156 ── (wave 4 adds its rows to each window) ── /b156 ──
    if (soft && view.kind === 'orders') { const bd = sideEl.querySelector('.bd'); if (bd) { const top = bd.scrollTop; bd.innerHTML = body; bd.scrollTop = top; return; } }
    const E6 = globalThis.__N156_EXT;   // ── b156 ── (wave 4's own windows: their title and their way back) ── /b156 ──
    const back = view.kind === 'lib' || view.kind === 'letter' || !!(E6 && E6.backTo && E6.backTo(view.kind));
    const tabs = OLAM && (view.kind === 'orders' || view.kind === 'store') && W3.open().scroll ? `<div class="n155-tabs"><button data-s="tab-orders" class="${view.kind === 'orders' ? 'on' : ''}">📜 להזמין</button><button data-s="tab-store" class="${view.kind === 'store' ? 'on' : ''}">🏛 המחסן</button></div>` : '';   // ── nihul-olam ── (one deal: two tabs)
    sideEl.innerHTML = `<div class="hd">${back ? `<button class="x" data-s="back" aria-label="חזור">›</button>` : ''}<h2 class="${view.kind === 'orders' ? 'tap' : ''}" ${view.kind === 'orders' ? 'data-s="lib"' : ''}>${TITLES[view.kind] || (E6 && E6.title ? E6.title(view.kind, view.arg) : '')}</h2><button class="x" data-s="x" aria-label="סגור">✕</button></div>${tabs}<div class="bd">${body}</div>`;
  }
  const fundBox = () => { const t = W3.status(); return `<div class="n155-fund"><i>🏺</i><span>קופת הלשכה: ${t.fund} מעות<small>הקופה של ההר, לא של הכיס שלך. כל עבודה שאתה גומר מוסיפה לה, וגם הסוחר.</small></span></div>`; };
  function vOrders() {
    const t = W3.status();
    const ships = t.ships.map((sh) => { const X = offerOf(sh.sid, sh.oid), pct = Math.round(sh.f * 100), leg = routeAt(sh.f).leg;
      return `<div class="n155-ship"><b>${X.S.ico} ${esc(X.O.name)} · ${sh.n} קורות ארז</b><small>מ${esc(X.S.n)} · ${sh.resting ? '⚓ שבת: הרפסודה עוגנת ונחה' : leg === 'sea' ? '🌊 בים, לאורך החוף' : '🛤 בדרך מיפו אל ההר'}</small>
        <div class="n155-bar"><i style="width:${pct}%"></i><span>${sh.resting ? 'עוגנת' : `עוד ${mmss(sh.left)}`}</span></div><small>אין דרך לזרז. בינתיים בונים בידיים.</small></div>`; }).join('');
    const free = MAX_CLOCKS - t.clocks, fc = forecast(), first = fc.find((r) => r.left > 0), dry = first && t.free < first.need && !t.way;
    return `${dry ? `<button class="n155-btn" data-s="rafts" style="min-height:64px;font-size:18px">🌊 השט רפסודה עכשיו · חינם<br><small style="font-size:12px">${esc(first.n)} צריכה ${first.need} קורות ואין במחסן: ${raftYield(1)}–${raftYield(3)} קורות לפי הכוכבים</small></button>` : ''}${fundBox()}
      <div class="n155-mat"><div>🌲 ארז במחסן<b>${t.free}${t.held ? ` <small style="font-size:12px">🔒${t.held}</small>` : ''}</b><small>מתוך ${t.cap}</small></div><div>⏳ בדרך<b>${t.way}</b><small>${t.unload ? `באזור הפריקה: ${t.unload}` : `${free} מקומות פנויים לחוזה`}</small></div></div>
      ${fc.length ? `<div class="n155-ship"><b>📋 כמה ארז צריך</b>${fc.map((r) => `<small>${r.left ? '' : '✓ '}${esc(r.n)} (שלב ${r.stage}): ${r.left ? `עוד ${r.left} ${r.left === 1 ? 'עבודה' : 'עבודות'} · ${r.left * r.need} 🌲` : 'נבנה'}</small>`).join('')}${(() => { const tot = fc.reduce((a, r) => a + r.left * r.need, 0) + ((() => { try { const E = globalThis.__N156_EXT; return (E && E.add && E.add('erez')) | 0; } catch (e) { return 0; } })()) /* ── b156 ── (+ additions) ── /b156 ── */, has = t.free + t.held + t.way + (t.unload | 0), miss = Math.max(0, tot - has);
        return `<div class="n155-terms" style="margin-top:6px"><span>${tot}<small>צריך עד סוף הבנייה</small></span><span>${has}<small>יש (במחסן${t.way ? ' + בדרך' : ''}${t.unload ? ' + בפריקה' : ''})</small></span><span style="color:${miss ? '#FFB347' : '#7CE38B'}">${miss}<small>${miss ? 'חסר עוד' : 'מכוסה ✓'}</small></span></div>`; })()}</div>` : ''}
      ${ships || '<div class="n155-note">אין משלוח בדרך. נגע בכותרת "מגילת ההזמנות" כדי לפתוח את ספריית ההתקשרויות ולחתום על חוזה.</div>'}
      <div class="n155-row"><button class="n155-btn" data-s="lib">📚 ספריית ההתקשרויות</button><button class="n155-btn w" data-s="map">🗺 מפת המשלוחים</button></div>
      <div class="n155-row"><button class="n155-btn w" data-s="rafts">🌊 להשיט רפסודה בידיים · חינם<br><small style="font-size:11.5px">${raftYield(1)}–${raftYield(3)} קורות לפי הכוכבים</small></button></div>
      ${W3.n.hist.length ? `<div class="n155-note">${W3.n.hist.slice(0, 4).map((h) => '· ' + esc(h.txt)).join('<br>')}</div>` : ''}`;
  }
  function vLib() {
    const t = W3.status();
    const a = offerOf('tzidon', 'raft').O, b = offerOf('tzor', 'big').O;
    const fc = forecast(), first = fc.find((r) => r.left > 0), short = first ? Math.max(0, first.need - t.free - t.way) : 0, slots = MAX_CLOCKS - t.clocks;
    const tip = short > 0 && short <= a.n ? `ל${esc(first.n)} חסרות ${short}: רפסודה קטנה אחת מספיקה, ${a.min} דקות ב־${a.price} 🏺.`
      : short > a.n ? `ל${esc(first.n)} חסרות ${short}: שתי קטנות מהר, או גדולה בזול.` : 'אין חוסר לעבודה הקרובה: אפשר לחסוך ולהזמין גדולה לעבודות הבאות.';
    const can2 = slots >= 2 && t.fund >= a.price * 2, can1 = slots >= 1 && t.fund >= b.price;
    const cmp = `<div class="n155-ship"><b>💡 ${tip}</b><small>${slots < 2 ? `שתי קטנות צריכות 2 משלוחים פנויים, ויש ${slots}.` : t.fund < a.price * 2 ? `שתי קטנות עולות ${a.price * 2} 🏺, ובקופה ${t.fund}.${can1 ? ' הגדולה זמינה עכשיו.' : ''}` : can2 ? 'אפשר כל אחת מהדרכים עכשיו.' : ''}</small></div>
      <div class="n155-ship"><b>⚖ מה כדאי? ${b.n} קורות בשתי דרכים</b><div class="n155-cmp"><span><b>⚡ 2 רפסודות קטנות</b>${a.n * 2} 🌲 · ${a.min} דקות · <b>${a.price * 2} 🏺</b><small>מהר, ויקר יותר: ${(a.price / a.n).toFixed(1)} לקורה</small></span><span><b>🐢 רפסודה גדולה אחת</b>${b.n} 🌲 · ${b.min} דקות · <b>${b.price} 🏺</b><small>לאט, וזול יותר: ${(b.price / b.n).toFixed(1)} לקורה</small></span></div></div>`;
    return `${fundBox()}${cmp}<div class="n155-note">כל ספק כותב לך מכתב. קוראים, ואם מסכימים, לוחצים ומחזיקים על חותם השעווה.</div>
      ${SUPPLIERS.map((S) => { if (S.lock) { try { const E = globalThis.__N156_EXT, h = E && E.sup && E.sup(S.id); if (h) return h; } catch (e) { /* */ } }   /* ── b156 ── (lime and rope open in wave 4) ── /b156 ──
        */ if (S.lock) return `<div class="n155-sup lk"><i>${S.ico}</i><span><b>${esc(S.n)}</b><small>🔒 ${esc(S.lock)}</small></span></div>`;
        return S.offers.map((O) => `<button class="n155-sup" data-s="letter" data-k="${S.id}:${O.id}"><i>${S.ico}</i><span><b>${esc(S.n)}</b><small>${esc(O.name)}: ${O.n} 🌲 · ${O.min} דקות · ${O.price} 🏺${t.fund < O.price ? ' (חסר בקופה)' : ''}</small></span></button>`).join(''); }).join('')}
      <div class="n155-note">${t.clocks >= MAX_CLOCKS ? `כבר ${MAX_CLOCKS} משלוחים בדרך: חוזה חדש אחרי שאחד יגיע.` : `אפשר עוד ${MAX_CLOCKS - t.clocks} ${MAX_CLOCKS - t.clocks === 1 ? 'משלוח' : 'משלוחים'} בבת אחת.`}</div>`;
  }
  function vLetter(arg) {
    const [sid, oid] = String(arg || '').split(':'); const X = offerOf(sid, oid); if (!X) return '';
    const t = W3.status(), can = t.fund >= X.O.price && t.clocks < MAX_CLOCKS && !t.rest;
    const why = t.rest ? 'שבת: לא חותמים היום' : t.clocks >= MAX_CLOCKS ? `כבר ${MAX_CLOCKS} משלוחים בדרך` : t.fund < X.O.price ? `בקופת הלשכה ${t.fund} מעות, והחוזה ${X.O.price}. כל עבודה שגומרים מוסיפה לקופה, וגם הסוחר במחסן.` : '';
    const full = !!(view && view.full);
    return `<div class="n155-terms"><span>${X.O.n} 🌲<small>קורות ארז</small></span><span>${X.O.min}′<small>דקות בדרך</small></span><span>${X.O.price} 🏺<small>מקופת הלשכה</small></span></div>
      <div class="n155-letter">${(full ? X.S.letter(X.O) : X.S.short(X.O)).map((l) => `<div>${bold(l)}</div>`).join('')}${full ? '' : `<div style="margin-top:4px"><button class="n155-btn w" data-s="full" style="min-height:36px;font-size:13px">📜 קרא את המכתב המלא</button></div>`}<div class="src">נוסח משחקי בהשראת ${esc(X.S.src)}</div></div>
      <div class="n155-sealw">${can ? `<button class="n155-seal" data-seal="${sid}:${oid}" style="--sc:${X.S.seal};--sc2:${X.S.seal}cc"><svg viewBox="0 0 126 126"><circle cx="63" cy="63" r="58"/></svg>חתום</button><div class="n155-note">לחץ והחזק על החותם</div>` : `<div class="n155-note" style="font-size:14px;text-align:center">${esc(why)}</div>`}</div>`;
  }
  function vStore() {
    const s2 = (() => { try { return N154.stat(); } catch (e) { return { free: 0, held: 0, way: 0, yard: 0 }; } })(), t = W3.status(), keep = keepStone(), sur = W3.surplus(keep);
    const mats = `<div class="n155-mat"><div>🪨 אבן<b>${s2.free}${s2.held ? ` <small style="font-size:12px">🔒${s2.held}</small>` : ''}</b><small>${s2.way ? `בדרך ${s2.way} · ` : ''}בחצר המחצבה ${s2.yard | 0}</small></div>
      <div class="${W3.open().erez ? '' : 'lk'}">🌲 ארז<b>${W3.open().erez ? t.free : '🔒'}</b><small>${W3.open().erez ? `${t.way ? `בדרך ${t.way} · ` : ''}באזור הפריקה ${t.unload}` : 'נפתח אחרי שלב 4'}</small></div>
      ${(() => { try { const E = globalThis.__N156_EXT; if (E && E.mats) return E.mats(); } catch (e) { /* */ } return '<div class="lk">⚪ סיד<b>🔒</b><small>נפתח בתחנה שצריכה סיד</small></div><div class="lk">🪢 חבל<b>🔒</b><small>נפתח עם המנופים</small></div>'; })()}</div>`;   // ── b156 ── (lime and rope live in wave 4) ── /b156 ──
    const merch = W3.open().merchant ? `<div class="n155-ship"><b>🧔 הסוחר</b><small>קונה רק עודף: אבנים שהעבודות לא צריכות. שומרים ${keep}: ${keepNow()} לעבודות של השלב הזה, ${keepAhead()} לעבודות האבן של השלבים הבאים${keepNow() + keepAhead() < KEEP_MIN ? `, ולפחות ${KEEP_MIN} תמיד` : ''}. המחיר, ${SELL_STONE} מעה לאבן, נכנס לקופת הלשכה ולא לכיס.</small>
      <div class="n155-row" style="margin-top:6px"><button class="n155-btn ${sur ? '' : 'off'}" data-s="sell" data-k="1">למכור אבן אחת</button><button class="n155-btn w ${sur > 1 ? '' : 'off'}" data-s="sell" data-k="${sur}">למכור את כל העודף (${sur})</button></div></div>` : '<div class="n155-note">🧔 הסוחר מגיע אחרי שלב 4.</div>';
    return `${W3.open().scroll ? fundBox() : ''}${mats}${merch}`;
  }
  function vMsg() {
    const op = W2.open(), E = W2.current();
    const cur = E ? `<div class="n155-ship"><b>📜 ${esc(E.from)} מחכה לך</b><small>${esc(E.t)}</small><div class="n155-row" style="margin-top:6px"><button class="n155-btn" data-s="hear">לשמוע ›</button></div></div>` : '<div class="n155-note">אין שליח שמחכה עכשיו. שליח מגיע אחרי עבודה שגמרת, כשאתה הולך בעולם, אף פעם לא באמצע משחקון.</div>';
    return `${cur}<div class="n155-mat"><div>📯 שליחים<b>${op.messengers}</b><small>${op.messengers < 2 ? 'השליח השני מצטרף אחרי שלב 4' : 'אחד מן השער ואחד מן הים'}</small></div><div>⚠️ החלטות שטח<b>${op.field ? '✓' : '🔒'}</b><small>${op.field ? 'פתוחות' : 'נפתחות אחרי שלב 4'}</small></div></div>
      ${W2.n.hist.length ? `<div class="n155-note">${W2.n.hist.slice(0, 6).map((h) => '· ' + esc(h.txt)).join('<br>')}</div>` : ''}`;
  }
  /** the cedar demand (rule-67 round 1): every cedar work, how many are left, by stage */
  function forecast() {
    let d = null; try { d = D(); } catch (e) { d = null; }
    const pk = d && d.pack && d.pack.key, L = (() => { try { return d && d.openList ? d.openList() : []; } catch (e) { return []; } })();
    return FORECAST.map((F) => { const [key, k] = F.key.split(':'); const need = NEED_E[F.key];
      let left = F.works; if (builtN(F.stage)) left = 0;
      else if (pk === key) { const P = (d.pack && d.pack.PLAN) || [], open = L.filter((q) => q.k === k); if (open.length) { const lv = Math.min(...open.map((q) => q.lv | 0 || 1)); left = Math.max(open.length, P.filter((m) => m.k === k && (m.lv | 0 || 1) >= lv).length || open.length); } }   // (the open level and every level above it)
      return { n: TITLE_E[F.key], stage: F.stage, need, left }; });
  }
  /** the stone the next works of this stage still need (the merchant never buys it) */
  function keepStone() { let add = 0; try { const E = globalThis.__N156_EXT; add = (E && E.add && E.add('even')) | 0; } catch (e) { add = 0; } return Math.max(KEEP_MIN, keepNow() + keepAhead()) + add; }   // ── b156 ── (+ the stone additions to the bill, §3.6) ── /b156 ──
  /* rule-67 round 2: the merchant also keeps the stone of the stone works still ahead in later stages (3 levels each) */
  const STONE_AHEAD = [{ key: 'h128', stage: 6, k: 'steps' }, { key: 'h129', stage: 7, k: 'gazit' }, { key: 'h129', stage: 7, k: 'vault' }];
  function keepAhead() {
    let pk = null; try { const d = D(); pk = d && d.pack && d.pack.key; } catch (e) { pk = null; }
    return STONE_AHEAD.reduce((a, F) => a + (F.key === pk || builtN(F.stage) ? 0 : 3 * (W2.NEED[F.key + ':' + F.k] || 0)), 0);
  }
  const KEEP_MIN = 4;   // (the merchant never takes the last 4: the next stages' stone works — stage 6, 7 — need them)
  function keepNow() {
    try { const d = D(); if (!d || !d.openList || !d.pack) return 0; const pk = d.pack.key; let k = 0; for (const q of d.openList().slice(0, 6)) k += (W2.NEED[pk + ':' + q.k] || 0); return k; } catch (e) { return 0; }
  }
  function onSideClick(e) {
    const b = e.target.closest('[data-s]'); if (!b) return;
    const k = b.dataset.s;
    try { const E = globalThis.__N156_EXT; if (E && E.click && E.click(k, b, view)) return; } catch (e2) { /* */ }   // ── b156 ── ── /b156 ──
    if (k === 'x') { snd('tap'); closeSide(); return; }
    if (k === 'back') { snd('tap'); const E6 = globalThis.__N156_EXT; side(view && view.kind === 'letter' ? 'lib' : (view && E6 && E6.backTo && E6.backTo(view.kind)) || 'orders'); return; }   // ── b156 ── ── /b156 ──
    if (k === 'tab-orders' || k === 'tab-store') { snd('tap'); side(k.slice(4)); return; }   // ── nihul-olam ──
    if (k === 'lib') { snd('swoosh'); side('lib'); return; }
    if (k === 'letter') { snd('swoosh'); side('letter', b.dataset.k); return; }
    if (k === 'map') { snd('swoosh'); openMap(); return; }
    if (k === 'full') { snd('swoosh'); if (view) { view.full = true; draw(); } return; }
    if (k === 'rafts') { closeSide(); goRafts(null); return; }
    if (k === 'hear') { const E = W2.current(); closeSide(); if (E) setTimeout(() => { try { N154.showCard(E); } catch (e2) { /* */ } }, 300); return; }
    if (k === 'sell') { const n = +b.dataset.k || 0; if (n < 1) { snd('creak'); toast('אין עכשיו אבן מיותרת. חוצבים עוד, ואז הסוחר קונה', '#FFE9B0'); return; } const r = W3.sell('sell' + Date.now().toString(36), n, keepStone()); if (!r.ok) { snd('creak'); toast(r.why || 'אי אפשר עכשיו', '#FFA23A'); return; } persist(); snd('coin', 2); buzz(25); toast(`🧔 +${r.p} 🏺 לקופת הלשכה`); barsUpdate(); draw(); }
  }
  /* the wax seal: a LONG press signs (a short tap does nothing but show the ring start) */
  let sealT = 0, sealB = null, sealXY = [0, 0];   // (a finger that moves is scrolling, not signing)
  const onSealMove = (e) => { if (sealB && Math.hypot(e.clientX - sealXY[0], e.clientY - sealXY[1]) > 12) onSealUp(); };
  function onSealDown(e) {
    const b = e.target.closest('[data-seal]'); if (!b) return;
    sealXY = [e.clientX, e.clientY]; sealB = b; b.classList.add('hold'); snd('tap'); buzz(8);
    clearTimeout(sealT); sealT = setTimeout(() => { const bb = sealB; sealB = null; if (!bb) return; const [sid, oid] = bb.dataset.seal.split(':'); const r = W3.sign('c' + Date.now().toString(36), sid, oid);
      if (!r.ok) { bb.classList.remove('hold'); snd('creak'); toast(r.why || 'לא נחתם', '#FFA23A'); return; }
      persist(); bb.classList.remove('hold'); bb.classList.add('done'); bb.textContent = '✓'; snd('coin', 3); buzz(60);
      try { K.fireworks(bb, 30, ['#FFCF33', '#C8955A', '#7A1A10', '#fff']); } catch (e2) { /* */ }
      toast(`✍ נחתם! ${r.sh.n} 🌲 יוצאות לדרך`); barsUpdate(); pulse('orders');
      setTimeout(() => side('orders'), 1300); }, 1100);
  }
  function onSealUp() { if (!sealB) return; sealB.classList.remove('hold'); sealB = null; clearTimeout(sealT); }

  /* ───────── the shipments map (a screen) ───────── */
  let mapEl = null, mapIv = 0;
  function openMap() {
    closeSide(); if (mapEl) mapEl.remove();
    mapEl = document.createElement('div'); mapEl.className = 'n155-map';
    const coast = [[58, 0], [50, 12], [44, 24], [36, 42], [28, 58], [22, 70], [17, 86], [13, 100]];
    const sea = `M0,0 L${coast.map((p) => p.join(',')).join(' L')} L0,100 Z`;
    const mount = (x, y, s = 1) => `<path d="M${x - 4 * s},${y + 3 * s} L${x},${y - 3 * s} L${x + 4 * s},${y + 3 * s} Z" fill="#9C7A4A" stroke="#5A4020" stroke-width=".4"/><path d="M${x - 1.2 * s},${y - 1 * s} L${x},${y - 3 * s} L${x + 1.2 * s},${y - 1 * s} Z" fill="#F4ECD8"/>`;
    const tree = (x, y) => `<path d="M${x},${y - 2.4} L${x - 1.6},${y + 1} L${x + 1.6},${y + 1} Z" fill="#2E6A3A"/><rect x="${x - .25}" y="${y + 1}" width=".5" height=".9" fill="#5A3A1A"/>`;
    mapEl.innerHTML = `<div><svg viewBox="0 -10 125 112" preserveAspectRatio="xMidYMid meet" style="direction:ltr"><defs><pattern id="n155w" width="4" height="2" patternUnits="userSpaceOnUse"><path d="M0,1 Q1,0 2,1 T4,1" fill="none" stroke="#6FA2B5" stroke-width=".25"/></pattern></defs>
      <rect y="-10" width="125" height="112" fill="#E9D7A8"/><g transform="translate(12,0)"><path d="${sea}" fill="#A9CFD8"/><path d="${sea}" fill="url(#n155w)"/><polyline points="${coast.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#6A5030" stroke-width=".6"/>
      ${mount(66, 10)}${mount(74, 14, 1.2)}${mount(62, 18, .9)}${tree(70, 20)}${tree(76, 22)}${tree(66, 24)}${mount(66, 70, .7)}${mount(72, 74, .8)}
      <text x="6" y="50" font-size="3.6" fill="#2E5A6A" font-family="Frank Ruhl Libre,serif" font-weight="900">הים הגדול</text>
      <polyline points="${ROUTE.slice(0, 6).map((p) => p.join(',')).join(' ')}" fill="none" stroke="#1F5F8A" stroke-width=".8" stroke-dasharray="1.6 1.2"/>
      <polyline points="${ROUTE.slice(5).map((p) => p.join(',')).join(' ')}" fill="none" stroke="#7A1A10" stroke-width="1"/>
      <text x="${PLACES.yafo.x - 4}" y="${PLACES.yafo.y + 6}" font-size="4">⚓</text>
      <line x1="${PLACES.beitkerem.x}" y1="${PLACES.beitkerem.y}" x2="${PLACES.yerushalayim.x}" y2="${PLACES.yerushalayim.y}" stroke="#6A6A6A" stroke-width=".7" stroke-dasharray=".8 .8"/>
      <text x="${PLACES.beitkerem.x - 18}" y="${PLACES.beitkerem.y + 5}" font-size="2.6" fill="#555" font-family="Heebo" font-weight="800">אבני המזבח, לא ארז</text>
      <text x="30" y="47" font-size="2.6" fill="#1F5F8A" font-family="Heebo" font-weight="800" transform="rotate(-62 30 47)">בים: רפסודות</text>
      <text x="35" y="73.5" font-size="2.6" fill="#7A1A10" font-family="Heebo" font-weight="800" dy="-5.5">ביבשה: סבלים</text>
      ${Object.entries(PLACES).map(([k, P]) => `<g class="pl" data-p="${k}"><circle cx="${P.x}" cy="${P.y}" r="${k === 'yerushalayim' ? 2.6 : 1.7}" fill="${k === 'yerushalayim' ? '#FFCF33' : '#7A1A10'}" stroke="#1B1340" stroke-width=".5"/><circle cx="${P.x}" cy="${P.y}" r="5" fill="transparent"/><text x="${P.x + 3}" y="${P.y + 1.2}" font-size="${k === 'yerushalayim' ? 4.2 : 3.4}" font-weight="900" fill="#2A1A06" font-family="Frank Ruhl Libre,serif" text-anchor="start">${esc(P.n)}</text></g>`).join('')}
      <g class="ships"></g></g></svg><span class="tt">🗺 מפת המשלוחים</span><div class="legs"></div><button class="x" aria-label="סגור">✕</button></div>`;
    document.body.appendChild(mapEl); busyOn('map');
    const g = mapEl.querySelector('.ships');
    const legsEl = mapEl.querySelector('.legs');
    const put = () => { const t = W3.status(); const s0 = t.ships[0], li = s0 ? legOf(s0.f) : -1;
      legsEl.innerHTML = s0 ? `<b>${esc(offerOf(s0.sid, s0.oid).O.name)}:</b>${LEGS.map((L, i) => `<span class="${i === li ? 'on' : i < li ? 'done' : ''}">${i < li ? '✓' : L.ico} ${esc(L.n)}</span>`).join('')}` : (t.unload ? `<span class="on">📦 באזור הפריקה בירושלים: ${t.unload}</span>` : '');
      g.innerHTML = t.ships.map((sh) => { const p = routeAt(sh.f); if (sh.f >= JAFFA_F) return `<g transform="translate(${p.x},${p.y})"><text font-size="4.4" text-anchor="middle" y="1.4">🚶</text><text x="2.2" font-size="3" y="1">🪵</text><text y="-3" font-size="2.8" font-weight="900" text-anchor="middle" fill="#1B1340" font-family="Heebo">${sh.resting ? '⚓' : mmss(sh.left)}</text></g>`; return `<g transform="translate(${p.x},${p.y})"><rect x="-2.6" y="-1" width="5.2" height="2" rx=".5" fill="#A8743E" stroke="#3A2208" stroke-width=".4"/><line x1="-1.6" y1="-1" x2="-1.6" y2="1" stroke="#3A2208" stroke-width=".3"/><line x1="0" y1="-1" x2="0" y2="1" stroke="#3A2208" stroke-width=".3"/><line x1="1.6" y1="-1" x2="1.6" y2="1" stroke="#3A2208" stroke-width=".3"/><text y="-2.4" font-size="2.8" font-weight="900" text-anchor="middle" fill="#1B1340" font-family="Heebo">${sh.resting ? '⚓' : mmss(sh.left)}</text></g>`; }).join('') || `<text x="40" y="94" font-size="3.4" fill="#5A4020" font-family="Heebo" font-weight="800">אין רפסודה בדרך · חותמים במגילת ההזמנות</text>`; };
    put(); clearInterval(mapIv); mapIv = setInterval(() => { if (!mapEl) { clearInterval(mapIv); return; } put(); }, 1000);
    mapEl.addEventListener('click', (e) => {
      if (e.target.closest('.x') || e.target === mapEl) { snd('tap'); closeMap(); return; }
      const p = e.target.closest('[data-p]'); if (!p) return;
      const P = PLACES[p.dataset.p]; snd('pop'); const old = mapEl.querySelector('.fact'); if (old) old.remove();
      const f = document.createElement('div'); f.className = 'fact'; f.innerHTML = `<b>${esc(P.n)}</b>${esc(P.fact)} <small>(${esc(P.src)})</small>`; mapEl.firstElementChild.appendChild(f);
    });
  }
  function closeMap() { if (!mapEl) return; clearInterval(mapIv); mapEl.remove(); mapEl = null; busyOff('map'); }

  /* ───────── busy (a window over the world): no dock, no messenger ───────── */
  const BUSY = new Set(); let busy = false;
  function busyOn(k) { BUSY.add(k); busy = true; document.body.classList.add('n155-busy'); }
  function busyOff(k) { BUSY.delete(k); busy = BUSY.size > 0; if (!busy) document.body.classList.remove('n155-busy'); }

  /* ───────── the cedar rafts by my own hands (free): the old minigame, then straight back to the same work ───────── */
  let backTo = null;
  async function goRafts(k) {
    const run = globalThis.__BH_PARTS && globalThis.__BH_PARTS.minigames && globalThis.__BH_PARTS.minigames.runMinigame;
    if (!run) { toast('הרפסודות ייפתחו בעוד רגע', '#FFA23A'); return; }
    rafting = true;   // (standing at the cedar work's stake the director asks again and again: no new card while I go to the rafts)
    const busyNow = () => [...BUSY].some((x) => x !== 'gate');
    for (let i = 0; i < 16 && (busyNow() || phase() !== 'walk'); i++) await new Promise((r) => setTimeout(r, 400));   // (after the gate the camera flies back first: wait for the walk, never start over a film or an act)
    if (gateEl) { gateEl.remove(); gateEl = null; busyOff('gate'); }
    if (busyNow() || phase() !== 'walk') { rafting = false; toast('הרפסודה תחכה לך: נסה שוב בעוד רגע', '#FFE9B0'); return; }
    backTo = k || null; busyOn('rafts'); snd('swoosh', 2);
    let r = null;
    try { r = await run('rafts', { root: document.body, level: W3.n.raftLv | 0, seed: 1550 + (W3.n.rafts | 0) * 37, kicker: 'רפסודות הארזים · מן הלבנון אל ים יפו', onEvent: () => {} }); } catch (e) { r = null; }
    busyOff('rafts'); rafting = false;
    if (!r || r.skipped) { backTo = null; return; }
    const stars = r.stars || (r.quality >= 0.9 ? 3 : r.quality >= 0.7 ? 2 : 1);
    const got = W3.raftsDone(stars, 'r155:' + Date.now().toString(36));
    try { BASE.addPoints([0, 10, 20, 40][stars] || 10, 'rafts155'); } catch (e) { /* */ }
    persist(); barsUpdate(); buzz(40); snd('coin', 2);
    toast(`🌲 +${got.n + (got.y | 0)} קורות ארז ${got.y ? `(${got.y} באזור הפריקה)` : 'למחסן ההר'}`);
    if (backTo) { const kk = backTo; backTo = null; setTimeout(() => { try { const d = D(); if (d && d.goKind) d.goKind(kk); } catch (e) { /* */ } }, 2600); }
  }

  /* ───────── the cedar gate (§3.5) — chained before build 154's stone gate ───────── */
  const gate154 = globalThis.__N154_GATE;
  globalThis.__N154_GATE = (m, pk) => {
    try { const tk = /#need155=([a-z]+)/.exec((typeof location !== 'undefined' && location.hash) || ''); const r = W3.gate(m, pk && pk.key, tk && m && m.k === tk[1] ? 2 : 0); if (r) { if (r.ok) persist(); return r; } } catch (e) { /* */ }
    return gate154 ? gate154(m, pk) : null;
  };
  let gateEl = null, gateT = 0, rafting = false;
  function gateCard(d) {
    if (rafting || gateEl || performance.now() - gateT < 4000) return; gateT = performance.now();
    const t = W3.status(); if (t.free >= (d.need | 0)) return;
    const title = TITLE_E[d.key + ':' + d.k] || 'העבודה';
    n150css(); gateEl = document.createElement('div'); gateEl.className = 'n150-why n155-gate';
    gateEl.innerHTML = `<div><h3>🌲 חסר ארז במחסן ההר</h3>
      <ul><li class="no first"><b>✗</b>${esc(title)} צריכה ${d.need} קורות ארז · במחסן: ${d.have}<small>הקורות באות מן הלבנון, ומשהו צריך להביא אותן.</small></li>
      ${t.way ? `<li class="info"><b>⏳</b>בדרך: ${t.way} קורות <small>${t.ships[0] ? (t.ships[0].resting ? 'עוגנת בשבת' : `הראשונה בעוד ${mmss(t.ships[0].left)}`) : ''}</small></li>` : ''}
      ${t.unload ? `<li class="info"><b>📦</b>באזור הפריקה: ${t.unload}<small>נכנסות כשמתפנה מקום</small></li>` : ''}</ul>
      <div class="lbl">איך מביאים ארז:</div>
      <div class="row" style="flex-wrap:wrap"><button class="y" data-g="r">🌊 להשיט רפסודה בידיים · חינם<br><small style="font-size:12px">משחקון אחד: ${raftYield(1)}–${raftYield(3)} קורות, ואז ישר חזרה לעבודה הזאת</small></button>
      <button class="w" data-g="c">📜 לחתום על חוזה<br><small style="font-size:12px">בקופת הלשכה ${t.fund} 🏺 · מגיע בשעון אמיתי</small></button></div>
      ${(() => { const sur = W3.open().merchant ? W3.surplus(keepStone()) : 0; return sur ? `<div class="more">🧔 יש לך ${sur} אבנים עודפות: הסוחר במחסן קונה אותן, מעה לאבן, לקופת הלשכה. כך חציבה הופכת לחוזה.</div>` : ''; })()}
      <div class="more">אפשר גם לבחור עבודה אחרת בשלב: לא כל עבודה צריכה ארז.</div><div class="row"><button class="w" data-g="x">סגור</button></div></div>`;
    document.body.appendChild(gateEl); snd('creak'); busyOn('gate');
    gateEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-g]'); if (!b && e.target !== gateEl) return;
      const k = b ? b.dataset.g : 'x'; gateEl.remove(); gateEl = null; busyOff('gate');
      if (k === 'r') { snd('tap'); rafting = true; setTimeout(() => goRafts(d.k), 200); }
      else if (k === 'c') { snd('tap'); side('lib'); }
    });
  }
  g.on('h109gate', (d) => { try { if (d && d.mat === 'erez') gateCard(d); } catch (e) { console.warn('[n155] gate', e && e.message); } });
  g.on('h109act', () => { if (gateEl) { gateEl.remove(); gateEl = null; busyOff('gate'); } closeSide(); closeMap(); });

  /* the cedar need BEFORE the block: walking toward a cedar work whose beams are not there → a hint with the free way */
  const need = document.createElement('div'); need.className = 'n155-need'; need.style.display = 'none'; document.body.appendChild(need);
  let needK = null;
  need.addEventListener('click', () => { if (!needK) return; snd('tap'); goRafts(needK); });
  function needSync() {
    try {
      const d = D(); needK = null;
      if (!d || !W3.open().erez || phase() !== 'walk' || U.isHomeOpen() || busy || gateEl) { need.style.display = 'none'; return; }
      const pk = d.pack && d.pack.key, st = d.state && d.state(), id = st && st.mission, L = d.openList ? d.openList() : [];
      const m = (id && L.find((q) => q.id === id)) || null;
      const tk = /#need155=([a-z]+)/.exec(location.hash || '');
      const n = m ? NEED_E[pk + ':' + m.k] || (tk && tk[1] === m.k ? 2 : 0) : 0, t = W3.status();
      if (!n || t.free >= n) { need.style.display = 'none'; return; }
      needK = m.k;
      need.innerHTML = `<i>🌲</i><span>${esc(TITLE_E[pk + ':' + m.k] || 'העבודה הקרובה')} צריכה ${n} קורות · במחסן ${t.free}${t.way ? ` · בדרך ${t.way}` : ''}<small>🌊 נגע כדי להשיט רפסודה בידיים (חינם) ולחזור לכאן</small></span>`;
      need.style.display = '';
    } catch (e) { need.style.display = 'none'; }
  }

  /* ───────── a finished work: the beams are used, the fund grows ───────── */
  g.on('h109end', (d) => {
    try { const r = W3.workEnd(d || {}); if (r.fund) { setTimeout(() => toast(`🏺 +${r.fund} לקופת הלשכה`, '#FFE9B0'), 6200); } persist(); barsUpdate(); } catch (e) { console.warn('[n155] end', e && e.message); }
  });

  /* ───────── a shipment arrives: carriers bring the beams to my kohen (in the world, while I walk), then go ───────── */
  let gang = null, gangX = null; const queue = [];
  function gangOf() { const d = D(), X = d && d.X; if (!X || !X.actors || !X.actors()) return null; if (gangX !== X) { try { if (gang) gang.clear(); } catch (e) { /* */ } gang = createGang(X); gangX = X; } return gang; }
  function carriers(k) {
    const gg = gangOf(); let h = null; try { h = D().X.heroAt(); } catch (e) { h = null; } if (!gg || !h || !Number.isFinite(h.x)) return;
    const a = Math.atan2(h.z, h.x) + 2.2, men = [];
    for (let i = 0; i < Math.min(4, Math.max(2, Math.ceil(k / 2))); i++) {
      const fx = h.x + Math.cos(a) * (26 + i * 2.5), fz = h.z + Math.sin(a) * (26 + i * 2.5);
      const w = gg.add(fx, fz, { variant: 'worker', role: 'walk', crew: 3, item: 'log', col2: W2.n.looks && W2.n.looks.sash }); if (!w) continue; men.push(w);
      try { gg.walkTo(w, h.x + Math.cos(a) * (4 + i * 1.4), h.z + Math.sin(a) * (4 + i * 1.4), 3.4).then(() => { try { gg.setRole(w, 'walk', { item: null }); gg.walkTo(w, fx, fz, 3.6).then(() => gg.remove(w)); } catch (e) { /* */ } }); } catch (e) { /* */ }
    }
  }
  let lastT = performance.now();
  (function loop(t) { try { const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t; if (gang) gang.update(dt, null); } catch (e) { /* */ } requestAnimationFrame(loop); })(performance.now());
  function arrivals() {
    const L = W3.tick(); if (L.length) { persist(); barsUpdate(); }
    for (const x of L) if (!x.drain) queue.push(x);
    if (!queue.length || phase() !== 'walk' || U.isHomeOpen() || busy) return;
    const x = queue.shift();
    carriers(x.n + (x.y | 0)); snd('coin', 2); buzz(30); unseen++; dockKey = ''; pulse('orders');
    toast(`🌲 ארזים הגיעו מן הלבנון! הסבלים פרקו ${x.n + (x.y | 0)} קורות${x.y ? ` (${x.y} באזור הפריקה)` : ''}`);
  }

  /* ───────── the top bar: cedar and the fund ───────── */
  function barsUpdate() { try { U.barsUpdate(); } catch (e) { /* */ } }
  U.ext.addChip(() => { try { if (!W3.open().erez) return ''; const t = W3.status(); return `<div class="b41-res n150-m" title="ארז במחסן ההר ${t.free} מתוך ${t.cap} · בדרך ${t.way} · קופת הלשכה ${t.fund}"><span class="e">🌲</span><span>${t.free}${t.held ? `<small style="opacity:.8"> 🔒${t.held}</small>` : ''}${t.way ? `<small style="color:#FFE266"> ⏳+${t.way}</small>` : ''}</span></div><div class="b41-res n150-m" title="קופת הלשכה של ההר"><span class="e">🏺</span><span>${t.fund}</span></div>`; } catch (e) { return ''; } });
  if (!OLAM) BASE.homeSlot('orders155', { label: 'הזמנות', icon: '<span style="font-size:30px;line-height:1">📜</span>', side: 'right', badge: () => { try { return W3.open().scroll ? W3.status().clocks : 0; } catch (e) { return 0; } }, onTap: () => { try { U.closeHome(); } catch (e) { /* */ } setTimeout(() => side(W3.open().scroll ? 'orders' : 'store'), 260); } });

  setInterval(() => { try { if (W3.opening()) { persist(); barsUpdate(); pulse('orders'); } arrivals(); dockSync(); needSync(); if (phase() !== 'walk' && phase() !== 'off') { if (sideEl) closeSide(); } } catch (e) { /* */ } }, 1000);

  /* ── nihul-olam ── (ירון 24.12.2026 approved: orders, suppliers, the wax seal and the store are ONE deal with a merchant who stands in the
   *  world beside real piles — stones as stones, cedar as beams, as many as the hill's store holds; a tap on him opens the deal, its two tabs
   *  the orders scroll and the store. Each stage has his fixed place: beside its delivery cart (BOOK.hamon.props), else its second fixed crew, by the quarry in stage 1.)
   *  #nihulOlam=0 = the old dock and home buttons. ── */
  const merchAt = () => {
    { const q = NEW5 && MERCHANT[SGNOW()]; if (q) return [q.man[0], q.man[1] - 1.6]; }   // ── tzevet-5 ── (tested places: he stood in a wall in stage 4, his goods hung in the air)
    try { const H9 = D(), SG = { wall: '2', sorag: '3', gates: '4', nashim: '5', nikanor: '6', lishka: '7', yesod: '8' }[H9 && H9.site]; const L = SG && BOOK.hamon && BOOK.hamon['s' + SG];
      const C = SG && (BOOK.hamon.props || []).find((p) => p[0].includes(SG) && p[1] === 'cart');   // (beside the stage's delivery cart: the goods come in there)
      const q = C ? [C[2], C[3]] : L && (L[1] || L[0]); if (q) { const [x, z] = q, d = Math.hypot(x, z) || 1, k = C ? 8 : 9; return [x - (x / d) * k, z - (z / d) * k]; } } catch (e) { /* */ }
    const f = (BOOK.nihul && BOOK.nihul.flags || []).find((q) => q.station === 'n:quarry'); return f ? [f.x - 44, f.z + 30] : [15, -400]; };
  const NEW5 = !/[?&#]olam=old\b/.test(location.search + location.hash), SGNOW = () => { try { const H9 = D(); return { har: '1', wall: '2', sorag: '3', gates: '4', nashim: '5', nikanor: '6', lishka: '7', yesod: '8' }[H9 && H9.site]; } catch (e) { return null; } };
  let merch = null, merchG = null, pileKey = '';
  const mChip = document.createElement('button'); mChip.className = 'n155-mchip'; mChip.style.display = 'none'; document.body.appendChild(mChip);
  mChip.addEventListener('click', (e) => { e.stopPropagation(); snd('tap'); side(W3.open().scroll ? 'orders' : 'store'); });
  function piles(X, at) {
    const st = (() => { try { return globalThis.__N154.stat().free | 0; } catch (e) { return 0; } })(), ce = (() => { try { return W3.open().erez ? W3.status().free | 0 : 0; } catch (e) { return 0; } })();
    const key = [at.join(), Math.min(12, st), Math.min(12, ce), NEW5 && globalThis.__OLAM ? Math.round((globalThis.__OLAM.floor(at[0], at[1]) || 0) * 2) : ''].join('|'); if (key === pileKey && merchG && merchG.parent) return; pileKey = key;
    const T = X.THREE; if (merchG) { merchG.parent && merchG.parent.remove(merchG); merchG.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    merchG = new T.Group(); const y = (() => { try { const f5 = NEW5 && globalThis.__OLAM && globalThis.__OLAM.floor(at[0], at[1]); if (Number.isFinite(f5)) return f5;   /* ── tzevet-5 ── (F9-30: the floor as it is drawn; the goods hung six amot over the paving) */ const v = X.ground(at[0], at[1]); return Number.isFinite(v) ? v : 0; } catch (e) { return 0; } })();
    merchG.position.set(at[0], y, at[1]);
    const SM = new T.MeshStandardMaterial({ color: 0xd8c9a6, roughness: 0.9 }), WM = new T.MeshStandardMaterial({ color: 0x8a5a32, roughness: 0.85 });
    if (OR) { goods(merchG, Math.min(12, st), Math.min(12, ce)); X.scene.add(merchG); return; }   // ── tzevet-10 ──
    for (let i = 0; i < Math.min(12, st); i++) { const r = Math.floor(i / 4), j = i % 4; const m = new T.Mesh(new T.BoxGeometry(1.5, 0.75, 0.9), SM); m.position.set(2.2 + (j % 2) * 1.6 - r * 0.2, 0.38 + r * 0.76, -1 + Math.floor(j / 2) * 1.0); m.castShadow = true; merchG.add(m); }
    for (let i = 0; i < Math.min(12, ce); i++) { const r = Math.floor(i / 4), j = i % 4; const m = new T.Mesh(new T.CylinderGeometry(0.28, 0.3, 6, 8), WM); m.rotation.z = Math.PI / 2; m.position.set(-3.4, 0.3 + r * 0.55, -0.9 + j * 0.62); m.castShadow = true; merchG.add(m); }
    X.scene.add(merchG);
  }
  function merchSync() {
    if (!OLAM) return;
    const gg = gangOf(), d = D(), X = d && d.X;
    const want = !!(gg && X && X.scene && phase() === 'walk' && !U.isHomeOpen() && !U.summaryOpen);
    if (merchG) merchG.visible = want;
    if (!want) { mChip.style.display = 'none'; return; }
    const at = merchAt();
    if (merch && merch.at !== at.join()) { gg.remove(merch); merch = null; }
    if (!merch) { merch = gg.add(at[0], at[1] + 1.6, { variant: 'pilgrim', role: 'talk', crew: 1 }); if (merch) { merch.at = at.join(); gg.face(merch, at[0] * 0.8, at[1] * 0.8); } }
    try { piles(X, at); } catch (e) { /* */ }
    try {
      const cam = X.camera, P = merchSync.P || (merchSync.P = new X.THREE.Vector3()), y = merchG ? merchG.position.y : 0;
      P.set(at[0], y + 4.4, at[1] + 1.6); const far = P.distanceTo(cam.position) > 160; P.project(cam);
      if (far) { mChip.style.display = 'none'; return; }
      let x = P.x, yy = P.y, edge = 0; if (P.z > 1) { x = -x; yy = -Math.abs(yy) - 1; }
      if (P.z > 1 || Math.abs(x) > 0.9 || yy < -0.85 || yy > 0.9) { const k = Math.max(Math.abs(x) / 0.84, Math.abs(yy) / 0.66, 1); x /= k; yy /= k; edge = x < 0 ? -1 : 1; }
      mChip.style.left = ((x * 0.5 + 0.5) * innerWidth) + 'px'; mChip.style.top = ((-yy * 0.5 + 0.5) * innerHeight) + 'px';
      { const ph = OLAM && innerHeight < 460, mini = ph && edge !== 0; mChip.classList.toggle('mini9', mini); if (mini) { mChip.style.left = (edge < 0 ? 138 : innerWidth - 138) + 'px'; mChip.style.top = '208px'; } else if (ph) mChip.style.top = Math.max(152, Math.min(innerHeight - 70, (-yy * 0.5 + 0.5) * innerHeight)) + 'px'; }   // ── bodkim ── (a phone: the chips lay on the bars and on the instruction; off the frame only the icon waits at the edge)
      const t = (() => { try { return globalThis.__N154.stat(); } catch (e) { return { free: 0 }; } })(), ce = (() => { try { return W3.open().erez ? W3.status() : null; } catch (e) { return null; } })();
      mChip.innerHTML = `${edge < 0 ? '<b>◀</b>' : ''}<i>🧺</i><span>הסוחר<small>🪨 ${t.free | 0}${ce ? ` · 🌲 ${ce.free | 0}${ce.way ? ` (+${ce.way} בדרך)` : ''}` : ''} · ${W3.open().scroll ? 'להזמין' : 'המחסן'}</small></span>${edge > 0 ? '<b>▶</b>' : ''}`;
      mChip.style.display = '';
    } catch (e) { mChip.style.display = 'none'; }
  }
  (function mLoop() { try { merchSync(); } catch (e) { /* */ } requestAnimationFrame(mLoop); })();
  // ── /nihul-olam ──

  setTimeout(function links(n) {
    const h = (typeof location !== 'undefined' && location.hash) || '';
    if (/#(orders|lib|letter|map|store)155/.test(h) && phase() !== 'walk' && (n | 0) < 80) { setTimeout(links, 500, (n | 0) + 1); return; }   // (the opening film closed the window again)
    if (/#orders155/.test(h)) side('orders');
    if (/#lib155/.test(h)) side('lib');
    if (/#letter155/.test(h)) side('letter', 'tzidon:raft');
    if (/#map155/.test(h)) openMap();
    if (/#store155/.test(h)) side('store');
  }, 3200);
  try { globalThis.__N155 = { W3, merchAt: OLAM ? merchAt : null, merchDbg: () => ({ g: merchG ? [merchG.children.length, merchG.visible, merchG.position.toArray()] : null, m: merch ? [merch.a.x, merch.a.z, merch.a.vis] : null }), /* ── nihul-olam ── */ forecast, keepStone, toast, barsUpdate, persist, draw: () => draw(), view: () => view, /* ── b156 ── ── /b156 ── */ side, closeSide, openMap, closeMap, goRafts, gateCard, dockSync, arrivals, dbg: () => ({ busy, B: [...BUSY], ph: phase(), home: U.isHomeOpen(), sum: !!U.summaryOpen, gate: !!gateEl }), need: () => need.style.display !== 'none', dock: () => dock.style.display !== 'none' }; } catch (e) { /* */ }
}
