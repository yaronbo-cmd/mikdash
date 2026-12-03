/* ── build 151 ── h151/olam-ui.js — "ההר שלי": the one world's list of stages on the home screen (spec olam-patuach-ramot §3: a stage
 * is open, built, or champion; a built stage never locks). Each built stage can be visited again: its minigames at their next level
 * (ירון 3.12, the card: "קודם רמה, אחר כך המשך"); the stage being built now is one tap away. Landscape phone: big rows, one column.
 *   openOlam({ stages(): [{ n, name, state: 'built'|'now'|'locked', levels: {kind: lv}, visiting }], visit(n), back(), close() })
 * DOM only; the game decides what a tap does. */
const CSS = `
.h151-ov{position:fixed;inset:0;z-index:9000;background:rgba(20,14,6,.72);display:flex;align-items:center;justify-content:center;direction:rtl;font-family:inherit}
.h151-box{width:min(760px,calc(100vw - 32px));max-height:calc(100vh - 24px);display:flex;flex-direction:column;background:#FBF4E4;border-radius:18px;box-shadow:0 10px 40px rgba(0,0,0,.45);overflow:hidden}
.h151-hd{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#7A4E1D;color:#FFF6DF}
.h151-hd b{font-size:19px;flex:1}
.h151-x{min-width:48px;min-height:48px;border:0;border-radius:12px;background:rgba(255,255,255,.16);color:#fff;font-size:22px;font-weight:900}
.h151-list{overflow:auto;padding:10px 12px 14px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}
.h151-row{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 12px;border-radius:14px;background:#fff;border:2px solid #E7D7B4;color:#3A2A12}
.h151-row.now{border-color:#E9A923;background:#FFF5D6}
.h151-row.locked{opacity:.55}
.h151-n{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;background:#E9DCC0;flex:none}
.h151-row.built .h151-n{background:#46C35A;color:#fff}
.h151-row.now .h151-n{background:#E9A923;color:#fff}
.h151-tx{flex:1;min-width:0}
.h151-tx b{display:block;font-size:16px}
.h151-tx small{display:block;font-size:13px;opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.h151-go{min-width:120px;min-height:48px;border:0;border-radius:12px;font-weight:900;font-size:15px;background:#F5C23A;color:#3A2A12;box-shadow:0 3px 0 #C9951B}
.h151-go.b{background:#7FC8F0;box-shadow:0 3px 0 #4B97C0}
@media (max-height:420px){.h151-row{min-height:50px;padding:6px 10px}.h151-tx b{font-size:15px}}
`;
const LV = ['', 'א', 'ב', 'ג'];
let el = null;
export function closeOlam() { if (el) { el.remove(); el = null; } }
export function openOlam(o) {
  closeOlam();
  if (!document.getElementById('h151-css')) { const st = document.createElement('style'); st.id = 'h151-css'; st.textContent = CSS; document.head.appendChild(st); }
  el = document.createElement('div'); el.className = 'h151-ov';
  const L = o.stages();
  const visiting = L.find((s) => s.visiting);
  const rows = L.map((s) => {
    const lv = Object.values(s.levels || {});
    const sub = s.state === 'built' ? (lv.length ? `נבנה ✓ · הרמות: ${lv.map((x) => LV[x] || x).join(' · ')}` : 'נבנה ✓')
      : s.state === 'now' ? 'בבנייה עכשיו' : `נפתח אחרי שלב ${s.n - 1}`;
    const btn = s.visiting ? '<span style="font-weight:900">אתם כאן</span>'
      : s.state === 'built' && s.canVisit ? `<button class="h151-go b" data-v="${s.n}">לחזור ›</button>`
      : s.state === 'now' ? `<button class="h151-go" data-now="1">${visiting ? 'חזרה לכאן ›' : 'לעבודה ›'}</button>` : '';
    return `<div class="h151-row ${s.state}"><span class="h151-n">${s.n}</span><span class="h151-tx"><b>${s.name}</b><small>${sub}</small></span>${btn}</div>`;
  }).join('');
  el.innerHTML = `<div class="h151-box"><div class="h151-hd"><b>ההר שלי · כל השלבים</b><button class="h151-x" data-x="1">✕</button></div><div class="h151-list">${rows}</div></div>`;
  el.addEventListener('click', (ev) => {
    const t = ev.target.closest('button'); if (!t) { if (ev.target === el) closeOlam(); return; }
    if (t.dataset.x) { closeOlam(); return; }
    if (t.dataset.v) { closeOlam(); o.visit(+t.dataset.v); return; }
    if (t.dataset.now) { closeOlam(); o.back(); }
  });
  document.body.appendChild(el);
  return el;
}
