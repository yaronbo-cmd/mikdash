/* ── m147 גל 1 ── midrash/games/common.js — what the three wave-1 games share: the screen (the same parchment and brown bar as בודק
 * המומים), the progress dots, the message line, the proof card ("מה למדנו": the explanation and the source of every item missed, Duolingo's
 * end-of-lesson review), the exit. Every game: run(root, o) → Promise<{ results: [{ id, ok }], extra } | null (left)>.
 * ──────────────────────────────────────────────────────────────────────────── */
import { el, btn, esc, fxLayer, center } from '../../ulam/kit.js';

export function shell(root, o) {
  const scr = el('div', 'mg-scr ' + (o.cls || ''));
  scr.innerHTML = `<div class="mg-top"><div class="mg-title">${esc(o.title)}<b>${esc(o.sub || '')}</b></div><div class="mg-prog"></div><div class="mg-purse"></div></div>
    <div class="mg-q" hidden></div><div class="mg-main"></div><div class="mg-msg" hidden></div>`;
  root.appendChild(scr);
  const $ = (s) => scr.querySelector(s);
  let fx = null; try { fx = fxLayer(scr); } catch (e) { /* */ }
  try { o.purseBar && o.purseBar($('.mg-purse')); } catch (e) { /* */ }
  let quit = null;
  const left = new Promise((r) => { quit = r; });
  $('.mg-top').appendChild(btn('mg-x', '✕', () => quit(true), { label: 'יציאה', sfx: o.sfx }));
  let mt = 0;
  const api = {
    scr, $, main: $('.mg-main'), left, fx,
    /** the question banner above the board */
    q(html) { const e = $('.mg-q'); e.hidden = !html; e.innerHTML = html || ''; },
    /** the message line at the bottom (kind: ok / no / info); it stays until the next message — no timers on the child */
    msg(t, kind = 'info') { const e = $('.mg-msg'); e.hidden = !t; e.className = 'mg-msg ' + kind; e.innerHTML = t || ''; clearTimeout(mt); },
    /** progress: one dot per unit, k = right first time, p = wrong first time, now = current */
    prog(list) { $('.mg-prog').innerHTML = list.map((s) => `<i class="${s || ''}"></i>`).join(''); },
    burst(e, o2) { try { const [x, y] = center(e), r = scr.getBoundingClientRect(); fx && fx.burst(x - r.left, y - r.top, o2 || { n: 26 }); } catch (er) { /* */ } },
    destroy() { try { fx && fx.destroy(); } catch (e) { /* */ } scr.remove(); },
  };
  return api;
}
/** the proof card: rows [{ ok, title, text, source }]; resolves when the child taps the button */
export function proof(host, { head, rows, go = 'המשך', sfx }) {
  return new Promise((res) => {
    const w = el('div', 'mg-proof');
    w.innerHTML = `<div class="mg-pcard"><h3>${esc(head)}</h3><ul>${rows.map((r) => `<li class="${r.ok ? 'k' : 'p'}"><b>${r.ok ? '✓' : '✗'} ${esc(r.title)}</b><span>${esc(r.text || '')}</span><small>${esc(r.source || '')}</small></li>`).join('')}</ul></div>`;
    w.querySelector('.mg-pcard').appendChild(btn('mg-pgo', esc(go), () => { w.remove(); res(); }, { sfx }));
    host.appendChild(w);
  });
}
export function shuffle(a, rnd = Math.random) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

export const GAMES_CSS = `
.m147 .u-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:50}
.mg-scr{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(#F6EBD3,#E6D2AA);color:#2E2014;font-family:"Heebo",sans-serif;direction:rtl;overflow:hidden;user-select:none;-webkit-user-select:none}
.mg-top{display:flex;align-items:center;gap:12px;padding:6px 12px;background:linear-gradient(#5A3E22,#3E2A16);color:#FFF4D8;min-height:44px}
.mg-title{font-weight:900;font-size:17px}.mg-title b{font-weight:700;opacity:.8;margin-inline-start:8px;font-size:14px}
.mg-prog{display:flex;gap:4px;margin-inline-start:auto;flex-wrap:wrap;max-width:40%}.mg-prog i{width:11px;height:11px;border-radius:50%;background:#ffffff40}.mg-prog i.k{background:#6FD07A}.mg-prog i.p{background:#E0503A}.mg-prog i.now{outline:2px solid #FFD45A;background:#FFD45A80}
.mg-purse{min-width:120px}.mg-x{width:40px;height:40px;border-radius:50%;border:0;background:#ffffff22;color:#fff;font-size:18px}
.mg-q{margin:8px 12px 0;padding:8px 14px;border-radius:14px;background:#FFF9EC;box-shadow:0 2px 0 #C9B48A;font-size:17px;font-weight:900;line-height:1.35;text-align:center}
.mg-q small{display:block;font-size:12px;font-weight:700;color:#8A6A40}
.mg-main{position:relative;flex:1;min-height:0;padding:8px 12px}
.mg-msg{margin:0 12px 8px;padding:6px 14px;border-radius:12px;font-size:14px;font-weight:800;text-align:center;line-height:1.35}
.mg-msg.ok{background:#E6F6E2;color:#1E6A2A}.mg-msg.no{background:#FCE6E0;color:#8A1E10}.mg-msg.info{background:#FFF3CF;color:#5A3E10}
.mg-proof{position:absolute;inset:0;z-index:8;background:#2E2014aa;display:flex;align-items:center;justify-content:center;animation:mg-pop .25s}
.mg-pcard{background:#FFF9EC;border-radius:18px;padding:12px 16px;max-width:86%;max-height:92%;overflow:auto;box-shadow:0 10px 30px #0008;text-align:center}
.mg-pcard:has(>ul){display:flex;flex-direction:column;align-items:center;overflow:hidden}.mg-pcard>ul{overflow:auto;min-height:0;width:100%}.mg-pcard>.mg-pgo{flex:none}
/* the message lies over the question banner on a phone: it never pushes the board (testers, 28.12) */
@media (max-height:480px){.mg-scr.mz>.mg-msg,.mg-scr.me>.mg-msg,.mg-scr.ms>.mg-msg,.mg-scr.mq>.mg-msg{position:absolute;left:12px;right:12px;top:52px;min-height:50px;margin:0;z-index:4;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px #0004}.mg-scr>.mg-msg[hidden]{display:none!important}}
.mg-pcard h3{margin:0 0 6px;font-size:19px;font-weight:900;color:#6A4420}.mg-pcard ul{list-style:none;margin:0 0 8px;padding:0;text-align:right}
.mg-pcard li{padding:6px 10px;border-radius:10px;margin-bottom:5px;font-size:14px;line-height:1.4}.mg-pcard li b{display:block;font-size:14px}.mg-pcard li span{display:block}.mg-pcard li small{display:block;color:#8A6A40;font-size:12px}
.mg-pcard li.k{background:#E6F6E2}.mg-pcard li.p{background:#FCE6E0}
.mg-pgo{min-height:46px;padding:0 26px;border-radius:23px;border:0;font:inherit;font-weight:900;font-size:16px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 3px 0 #8A5208}
@keyframes mg-pop{from{transform:scale(.92);opacity:0}to{transform:none;opacity:1}}
@keyframes mg-shake{20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-5px)}80%{transform:translateX(4px)}}
@keyframes mg-glow{0%{box-shadow:0 0 0 0 #FFD45A}60%{box-shadow:0 0 0 12px #FFD45A00}}
/* שמות */
.ms-board{display:grid;grid-template-columns:1fr 1fr;gap:10px 18px;height:100%}
.ms-col{display:flex;flex-direction:column;gap:7px;justify-content:center;min-height:0}
.ms-col.two{display:grid;grid-template-columns:1fr 1fr;align-content:center;gap:7px}
@media (max-height:480px){.ms-col{justify-content:safe center;gap:5px}.ms-col:has(>.ms-c:nth-child(5)):not(.two)>.ms-c{min-height:38px;padding:3px 12px;font-size:14px;line-height:1.15}}
.ms-col h5{margin:0;font-size:12px;color:#8A6A40;text-align:center}
.ms-c{min-height:50px;border-radius:14px;border:0;font:inherit;font-size:15px;font-weight:800;line-height:1.25;padding:6px 12px;color:#2E2014;background:linear-gradient(#FFFDF4,#F1E2BE);box-shadow:0 3px 0 #B89A60,0 5px 10px #0002;text-align:center}
.ms-c.q{background:linear-gradient(#FFF6DE,#EED9A6);text-align:right}
.ms-c{position:relative}.ms-c.sel{outline:4px solid #E08A10;background:#FFE9A8;transform:translateY(-3px) scale(1.04);box-shadow:0 6px 0 #B86A08,0 10px 18px #0004}
.ms-c.sel::after{content:'✓ נבחר';position:absolute;top:-9px;inset-inline-end:8px;background:#E08A10;color:#fff;font-size:11px;font-weight:900;border-radius:8px;padding:0 6px;line-height:16px}
.ms-c.no{animation:mg-shake .35s;background:#FCD6CC}
.ms-c.gone{visibility:hidden}
.ms-c.decoy{opacity:.55;transform:scale(.92) rotate(-2deg);transition:all .4s;background:#E9E2D2}.ms-c.decoy::after{content:'בלי זוג';position:absolute;top:-9px;inset-inline-end:8px;background:#8A6A40;color:#fff;font-size:11px;font-weight:900;border-radius:8px;padding:0 6px;line-height:16px}
.ms-c.ok{background:#CFF2C8;transition:opacity .35s,transform .35s;opacity:0;transform:scale(.85)}
/* סדר העבודה */
.mq-wrap{display:flex;flex-direction:column;height:100%;gap:8px}
.mq-ends{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;font-weight:900;color:#6A4420;padding:0 4px}.mq-ends span{background:#F2D27A;border-radius:10px;padding:2px 10px}.mq-ends i{flex:1;height:4px;border-radius:2px;background:linear-gradient(270deg,#F2D27A,#C9A86A);position:relative}.mq-ends i::after{content:'';position:absolute;left:-2px;top:-6px;border:8px solid transparent;border-right:12px solid #C9A86A;border-left:0}
.mq-row{flex:1;display:flex;align-items:center;justify-content:center;gap:0;min-height:0}
.mq-card{flex:0 1 112px;min-width:58px;min-height:78px;border-radius:12px;background:linear-gradient(#FFFDF4,#F1E2BE);box-shadow:0 3px 0 #B89A60,0 5px 10px #0002;display:flex;align-items:center;justify-content:center;text-align:center;padding:6px;font-size:14px;font-weight:800;line-height:1.2}
.mq-card.new{animation:mg-pop .3s}.mq-card.anchor{background:linear-gradient(#FFF1C0,#F2D27A)}
.mq-gap{flex:0 0 36px;align-self:stretch;margin:0 3px;border-radius:10px;border:2px dashed #C9A86A;background:#FFF9EC80;display:flex;align-items:center;justify-content:center;color:#B08A50;font-size:20px;font-weight:900;min-height:78px}
.mq-row.many .mq-gap{flex-basis:27px;margin:0 1px}.mq-row.many .mq-card{padding:4px 2px;font-size:12px}
.mq-gap.hot{animation:mg-glow .9s infinite;border-color:#E08A10;background:#FFE9A8}
.mq-deck{display:flex;align-items:center;justify-content:center;gap:12px}
.mq-draw{min-width:190px;min-height:64px;border-radius:14px;background:linear-gradient(#FFF6C8,#FFD45A);box-shadow:0 4px 0 #A8650A,0 8px 16px #0003;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:900;padding:6px 16px;text-align:center}
.mq-draw.no{animation:mg-shake .35s}
.mq-left{font-size:12px;color:#8A6A40;font-weight:800}
/* מפת העזרה */
.mm-wrap{position:absolute;inset:0;display:flex;align-items:stretch;justify-content:center;padding:6px 10px}
.mm-svg{flex:1;height:100%;touch-action:none}
.mm-r{fill:#FFF3CF66;stroke:#8A6A40;stroke-width:1.2;stroke-dasharray:5 3;cursor:pointer;vector-effect:non-scaling-stroke}
.mm-r.illus{stroke-dasharray:2 4;stroke-width:1;fill:#FFF3CF44}
.mm-ill{font-weight:800;fill:#8A1E10;paint-order:stroke;stroke:#FFF9EC;stroke-width:3px;pointer-events:none;font-style:italic}
.mm-r.ok{fill:#FFD45ACC;stroke:#C77A0A;stroke-dasharray:none;stroke-width:3}
.mm-r.no{fill:#E0503A88;stroke:#8A1E10;stroke-dasharray:none}
.mm-hit{fill:transparent;cursor:pointer}
.mm-ref{fill:none;stroke:#C77A0A;stroke-width:3;vector-effect:non-scaling-stroke}
.mm-wl{font-weight:900;fill:#6A4A20;paint-order:stroke;stroke:#F6EDD6;stroke-width:3px;pointer-events:none;letter-spacing:.5px}.mm-wl.az{fill:#8A5A20}
.mm-lab{font-weight:900;fill:#2E2014;paint-order:stroke;stroke:#FFF9EC;stroke-width:3px;pointer-events:none}
.mm-arrow{stroke:#C8321E;stroke-width:3;fill:none;vector-effect:non-scaling-stroke;marker-end:url(#mm-ah)}
.mm-side{position:absolute;top:8px;inset-inline-start:10px;display:flex;flex-direction:column;gap:6px;width:min(30%,240px);z-index:2}
.mm-card{background:#FFF9EC;border-radius:14px;padding:8px 12px;box-shadow:0 2px 0 #C9B48A,0 6px 14px #0002;font-size:14px;line-height:1.4}
.mm-card b{display:block;font-size:15px}.mm-card small{display:block;color:#8A6A40;font-size:12px}
.mm-next{min-height:46px;border-radius:23px;border:0;font:inherit;font-weight:900;font-size:16px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 3px 0 #8A5208}
`;
