/* ── m147 ── tik/index.js — "תיק קרבן" (spec §7). Six cards. Each card: the scene (clues, each with its source on a tap) → the child
 * deduces which korban it is and fills the card (tap a blank, tap a word; tap a filled blank to take the word back) → "הגש את הכרטיס".
 * The whole card is checked (Golden Idol). Two or fewer wrong: "קרוב: שתיים או פחות שגויות", once per card. Never which one.
 * The first submission of a card is its score.
 *   run(root, { seed, sfx, haptic, purseBar }) → Promise<{ cards } | null>
 * ──────────────────────────────────────────────────────────────────────────── */
import * as T from './rules.js';
import { el, btn, esc, sleep } from '../../ulam/kit.js';

const SLOT_HE = { name: 'הקרבן', sh: 'מקום השחיטה', eat: 'למי', where: 'איפה', until: 'עד מתי' };
export function run(root, o = {}) {
  const sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
  const cards = T.makeRound(o.seed || ((Date.now() / 1000) | 0)).map((s) => {
    // a slot the scene already tells (its clue is the very fact) comes written in and locked: the child fills only what must be deduced
    const fill = {}, given = new Set();
    for (const id of s.c) { const [p] = T.CLUE[id]; if (p === 'sh' || p === 'eat' || p === 'until') { fill[p] = T.WORD[p][T.K[s.a][p]]; given.add(p); } }
    return { ...s, fill, given, firstOk: null, tries: 0, nearUsed: false, solved: false };
  });
  let i = 0, sel = 'name', done = null;
  try { globalThis.__M147_TIK = { cards, T, get i() { return i; } }; } catch (e) { /* robots only */ }
  const scr = el('div', 'mt-scr'); root.appendChild(scr);
  const words = T.bank();
  function draw() {
    const c = cards[i];
    scr.innerHTML = `<div class="mt-top"><div class="mt-title">תיק קרבן</div><div class="mt-prog">${cards.map((x, j) => `<i class="${x.solved ? (x.firstOk ? 'ok' : 'late') : j === i ? 'now' : ''}"></i>`).join('')}</div><div class="mt-purse"></div></div>
      <div class="mt-body">
        <section class="mt-scene"><h3>הזירה <small>כרטיס ${i + 1} מתוך ${cards.length}</small></h3><p class="mt-lead">מה ידוע על הקרבן שבתיק?</p><div class="mt-clues"></div></section>
        <section class="mt-card"><div class="mt-paper"><div class="mt-sent"></div></div><div class="mt-bank"></div><div class="mt-acts"></div></section>
      </div><div class="mt-msg" hidden></div>`;
    if (o.purseBar) try { o.purseBar(scr.querySelector('.mt-purse')); } catch (e) { /* */ }
    scr.querySelector('.mt-top').appendChild(btn('mb-x', '✕', () => finish(true), { label: 'יציאה' }));
    const cl = scr.querySelector('.mt-clues');
    for (const id of c.c) {
      const [, , t, src] = T.CLUE[id];
      const b = el('button', 'mt-clue', `<span>${esc(t)}</span>`, { type: 'button' });
      b.addEventListener('click', () => { b.classList.toggle('src'); b.querySelector('small') ? b.querySelector('small').remove() : b.insertAdjacentHTML('beforeend', `<small>${esc(src)}</small>`); sfx('ui'); });
      cl.appendChild(b);
    }
    drawCard();
  }
  function slotBtn(slot) {
    const c = cards[i], v = c.fill[slot];
    if (c.given.has(slot)) return `<span class="mt-slot given" title="ידוע מהזירה">${esc(v)}</span>`;
    return `<button type="button" class="mt-slot ${v ? 'full' : ''} ${sel === slot ? 'sel' : ''}" data-slot="${slot}">${v ? esc(v) : `<em>${SLOT_HE[slot]}</em>`}</button>`;
  }
  function drawCard() {
    const c = cards[i];
    const S = scr.querySelector('.mt-sent');
    S.innerHTML = `${slotBtn('name')} נשחט ${slotBtn('sh')}, ונאכל ${slotBtn('eat')} ${slotBtn('where')}, ${slotBtn('until')}.`;
    S.querySelectorAll('button.mt-slot').forEach((b) => b.addEventListener('click', () => {
      const s = b.dataset.slot;
      if (c.solved) return;
      if (c.fill[s]) { delete c.fill[s]; sel = s; sfx('ui'); } else sel = s;
      drawCard();
    }));
    const used = new Set(Object.values(c.fill));
    const B = scr.querySelector('.mt-bank'); B.innerHTML = '';
    for (const w of words) {
      const b = el('button', 'mt-w' + (used.has(w) ? ' used' : ''), esc(w), { type: 'button' });
      b.addEventListener('click', () => {
        if (c.solved || used.has(w)) return;
        c.fill[sel] = w; sfx('ui'); haptic(5);
        const order = ['name', 'sh', 'eat', 'where', 'until'];
        const nx = order.find((s) => !c.fill[s]); if (nx) sel = nx;
        drawCard();
      });
      B.appendChild(b);
    }
    const A = scr.querySelector('.mt-acts'); A.innerHTML = '';
    const full = ['name', 'sh', 'eat', 'where', 'until'].every((s) => c.fill[s]);
    if (c.solved) A.appendChild(btn('mt-next', i < cards.length - 1 ? 'לכרטיס הבא' : 'סיום', () => { if (i < cards.length - 1) { i++; sel = 'name'; draw(); } else finish(false); }, { sfx }));
    else A.appendChild(btn('mt-go' + (full ? '' : ' off'), full ? 'הגש את הכרטיס' : 'מלא את כל החורים', () => { if (full) submit(); }, { sfx }));
  }
  async function submit() {
    const c = cards[i], wrong = T.wrongCount(c.a, c.fill);
    c.tries++;
    if (c.firstOk === null) c.firstOk = wrong === 0;
    if (!wrong) {
      c.solved = true; sfx('lock'); haptic(40);
      msg(c.firstOk ? 'נכון! התיק נפתר' : 'נכון. התיק נפתר (בניסיון חוזר)', 'good');
      scr.classList.add('flash'); await sleep(800); scr.classList.remove('flash');
      drawCard(); scr.querySelector('.mt-prog').innerHTML = cards.map((x, j) => `<i class="${x.solved ? (x.firstOk ? 'ok' : 'late') : j === i ? 'now' : ''}"></i>`).join('');
      return;
    }
    sfx('no'); haptic(20);
    if (wrong <= 2 && !c.nearUsed) { c.nearUsed = true; msg('קרוב: שתיים או פחות שגויות', 'near'); }
    else msg('לא נכון. בדוק שוב את הזירה ואת הכרטיס', 'bad');
    if (c.tries >= 3) {
      const b = btn('mt-reveal', 'הראה את הפתרון', () => { for (const x of T.card(c.a)) c.fill[x.slot] = x.right; c.solved = true; msg(`זה ${c.a}. (${T.K[c.a].src})`, 'info'); drawCard(); }, { sfx });
      scr.querySelector('.mt-acts').appendChild(b);
    }
  }
  function msg(t, kind) { const m = scr.querySelector('.mt-msg'); m.hidden = !t; m.className = 'mt-msg ' + (kind || ''); m.textContent = t; clearTimeout(msg.t); msg.t = setTimeout(() => { m.hidden = true; }, 3200); }
  function finish(quit) { scr.remove(); if (done) done(quit ? null : { cards }); }
  draw();
  return new Promise((res) => { done = res; });
}
export const TIK_CSS = `
.mt-scr{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(#EFE2C4,#D8C08E);font-family:"Heebo",sans-serif;direction:rtl;color:#2E2014;overflow:hidden}
.mt-top{display:flex;align-items:center;gap:12px;padding:6px 12px;background:linear-gradient(#3E2A50,#24183A);color:#F4E8FF;min-height:44px}
.mt-title{font-weight:900;font-size:17px}.mt-prog{display:flex;gap:5px;margin-inline-start:auto}.mt-prog i{width:14px;height:14px;border-radius:4px;background:#ffffff30}.mt-prog i.now{outline:2px solid #FFD45A}.mt-prog i.ok{background:#FFD45A}.mt-prog i.late{background:#9FB4C8}
.mt-purse{min-width:120px}
.mt-body{flex:1;display:grid;grid-template-columns:34% 1fr;gap:10px;padding:10px;min-height:0}
.mt-scene{background:#2E2236;color:#F4E8FF;border-radius:16px;padding:10px;overflow:auto;box-shadow:0 6px 16px #0004}
.mt-scene h3{margin:0 0 4px;font-size:16px}.mt-scene h3 small{font-weight:600;opacity:.7;font-size:12px}.mt-lead{margin:0 0 8px;font-size:13px;opacity:.85}
.mt-clue{display:block;width:100%;text-align:right;border:0;border-radius:12px;background:linear-gradient(#FFF6DA,#F2DFAE);color:#2E2014;font:inherit;font-weight:800;font-size:15px;padding:10px;margin-bottom:8px;min-height:48px;box-shadow:0 3px 0 #A88A50}
.mt-clue small{display:block;font-weight:600;font-size:11px;color:#7A5A30;margin-top:3px}
.mt-card{display:flex;flex-direction:column;gap:8px;min-height:0}
.mt-paper{background:linear-gradient(#FFFDF4,#F4EAD0);border-radius:12px;padding:14px;box-shadow:0 4px 0 #C9B48A,0 8px 18px #0003}
.mt-sent{font-size:18px;font-weight:700;line-height:2.4}
.mt-slot{display:inline-block;min-width:96px;min-height:40px;padding:2px 10px;border-radius:10px;border:2px dashed #A88A50;background:#FFF8E6;font:inherit;font-size:16px;font-weight:900;color:#3E2A50;vertical-align:middle;line-height:1.3}
.mt-slot.given{display:inline-flex;align-items:center;justify-content:center;border-style:solid;border-color:#7FA86A;background:#E6F2DC;color:#2E5020}
.mt-slot em{font-style:normal;font-weight:600;font-size:12px;color:#A88A50}.mt-slot.full{border-style:solid;background:#EDE4FF}.mt-slot.sel{outline:3px solid #FFB020;outline-offset:1px}
.mt-bank{display:flex;flex-wrap:wrap;gap:6px;overflow:auto;min-height:0}
.mt-w{border:0;border-radius:12px;background:#fff;padding:6px 12px;font:inherit;font-weight:800;font-size:14px;min-height:40px;box-shadow:0 2px 0 #C9B48A}.mt-w.used{opacity:.3}
.mt-acts{display:flex;gap:8px;justify-content:center}.mt-acts .u-btn{min-height:52px;padding:0 26px;border-radius:26px;border:3px solid #FFF6DE;font:inherit;font-weight:900;font-size:17px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 5px 0 #8A5208}
.mt-go.off{background:#CFC6B4;color:#6A6050;box-shadow:none;font-size:14px}.mt-reveal{background:#fff!important;font-size:14px!important}
.mt-msg{position:absolute;bottom:76px;left:50%;transform:translateX(-50%);padding:8px 16px;border-radius:12px;background:#2E2014e8;color:#fff;font-weight:800;z-index:5}
.mt-msg.good{background:#2E8A3Ae8}.mt-msg.bad{background:#C8321Ee8}.mt-msg.near{background:#E08A10f0}.mt-msg.info{background:#1B4E7Ae8}
.mt-scr.flash::after{content:"";position:absolute;inset:0;background:radial-gradient(circle,#FFF6C8cc,#FFD45A00 70%);animation:mb-fl .8s forwards;pointer-events:none}
@media (max-height:420px){.mt-sent{font-size:15px;line-height:2.2}.mt-slot{min-height:34px;font-size:14px;min-width:80px}.mt-clue{font-size:13px;min-height:40px;padding:7px}.mt-w{min-height:36px;font-size:13px}}
`;
