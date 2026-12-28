/* ── m147 ── tik/index.js — "תיק קרבן" (spec §7). Six cards. Each card: the scene (clues, each with its source on a tap) → the child
 * deduces which korban it is and fills the card (tap a blank, tap a word; tap a filled blank to take the word back) → "הגש את הכרטיס".
 * The whole card is checked (Golden Idol). Two or fewer wrong: "קרוב: שתיים או פחות שגויות", once per card. Never which one.
 * The first submission of a card is its score.
 *   run(root, { seed, sfx, haptic, purseBar }) → Promise<{ cards } | null>
 * ──────────────────────────────────────────────────────────────────────────── */
import * as TK from './rules.js';
import { el, btn, esc, sleep } from '../../ulam/kit.js';

/* wave 2: the engine takes its rules (o.rules: tik/rules.js "קרבן" by default, tik/makom.js "מקום ועבודה"); each rules module gives
 * SPEC = { title, lead, slots, slotHe, sentence(s), given, kindOf, proofNames(), srcOf(a) } next to K, CLUE, WORD, card, bank, … */
const ICON = {
  sh: '<path d="M6 18 L18 6 L21 9 L9 21 Z" fill="#fff" stroke="currentColor" stroke-width="2"/><path d="M4 20l3-3" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  eat: '<circle cx="12" cy="13" r="8" fill="#fff" stroke="currentColor" stroke-width="2"/><path d="M8 13h8" stroke="currentColor" stroke-width="2"/>',
  until: '<circle cx="12" cy="12" r="9" fill="#fff" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l4 2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  dam: '<path d="M12 3c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z" fill="#fff" stroke="currentColor" stroke-width="2"/>',
  x: '<path d="M4 18h16M6 18V9l6-4 6 4v9" fill="#fff" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
};
const ico = (k) => `<svg class="mt-ico" viewBox="0 0 24 24" aria-hidden="true">${ICON[k] || ICON.x}</svg>`;
/** the words each blank may take (the bank shows only those of the chosen blank) */
function slotWords(T, words) {
  const SP = T.SPEC, by = { name: [] };
  for (const k of SP.slots) if (k !== 'name') by[k] = [...new Set(Object.values(T.WORD[k]))];
  const other = new Set(Object.values(by).flat());
  by.name = words.filter((w) => !other.has(w));
  for (const k of SP.slots) if (k !== 'name') by[k] = by[k].filter((w) => words.includes(w));
  return by;
}
export function run(root, o = {}) {
  const T = o.rules || TK, SP = T.SPEC, SLOT_HE = SP.slotHe, KIND_OF = SP.kindOf, SLOTS = SP.slots;
  const sfx = o.sfx || (() => {}), haptic = o.haptic || (() => {});
  const cards = T.makeRound(o.seed || ((Date.now() / 1000) | 0)).map((s) => {
    // a slot the scene already tells (its clue is the very fact) comes written in and locked: the child fills only what must be deduced
    const fill = {}, given = new Set();
    for (const id of s.c) { const [p] = T.CLUE[id]; if (SP.given.includes(p)) { fill[p] = T.WORD[p][T.K[s.a][p]]; given.add(p); } }
    return { ...s, fill, given, firstOk: null, tries: 0, nearUsed: false, solved: false };
  });
  let i = 0, sel = 'name', done = null;
  try { globalThis.__M147_TIK = { cards, T, get i() { return i; } }; } catch (e) { /* robots only */ }
  const scr = el('div', 'mt-scr'); root.appendChild(scr);
  const words = T.bank(), BY = slotWords(T, words);
  function draw() {
    const c = cards[i];
    scr.innerHTML = `<div class="mt-top"><div class="mt-title">${esc(SP.title)}${o.practice ? `<small class="mt-prac">${esc(o.practice)}</small>` : ''}</div><div class="mt-prog">${cards.map((x, j) => `<i class="${x.solved ? (x.firstOk ? 'ok' : 'late') : j === i ? 'now' : ''}"></i>`).join('')}</div><div class="mt-purse"></div></div>
      <div class="mt-body">
        <section class="mt-scene"><h3>הזירה <small>כרטיס ${i + 1} מתוך ${cards.length}</small></h3><p class="mt-lead">${esc(SP.lead)}</p><div class="mt-clues"></div></section>
        <section class="mt-card"><div class="mt-paper"><div class="mt-sent"></div></div><div class="mt-bank"></div><div class="mt-acts"></div></section>
      </div><div class="mt-msg" hidden></div>`;
    if (o.purseBar) try { o.purseBar(scr.querySelector('.mt-purse')); } catch (e) { /* */ }
    scr.querySelector('.mt-top').appendChild(btn('mb-x', '✕', () => finish(true), { label: 'יציאה' }));
    const cl = scr.querySelector('.mt-clues');
    for (const id of c.c) {
      const [p, , t, src, item] = T.CLUE[id], kd = KIND_OF[p] || 'x';
      // review gal3 r1 (Gemini): in an early practice, a clue that stands on a group the child has not learned yet says so, and its
      // source is open from the start (Duolingo's "new word" tag), so a child who did not know it is never tricked
      const adv = !!(item && o.advanced && o.advanced(item));
      const b = el('button', 'mt-clue k-' + kd + (adv ? ' adv src' : ''), `${ico(kd)}<span>${esc(t)}${adv ? '<em class="mt-adv">חומר מתקדם</em>' : ''}</span>${adv ? `<small>${esc(src)}</small>` : ''}`, { type: 'button' });
      b.addEventListener('click', () => { b.classList.toggle('src'); b.querySelector('small') ? b.querySelector('small').remove() : b.insertAdjacentHTML('beforeend', `<small>${esc(src)}</small>`); sfx('ui'); });
      cl.appendChild(b);
    }
    drawCard();
  }
  function slotBtn(slot) {
    const c = cards[i], v = c.fill[slot];
    if (c.given.has(slot)) return `<span class="mt-slot given k-${slot}" title="ידוע מהזירה">${esc(v)}</span>`;
    // review r1 (Gemini): two steps, like Golden Idol — first who/what (deduced from the scene), then the rest of the card opens
    const wait = slot !== 'name' && !c.fill.name;
    return `<button type="button" class="mt-slot k-${slot} ${v ? 'full' : ''} ${sel === slot ? 'sel' : ''} ${wait ? 'wait' : ''}" data-slot="${slot}"${wait ? ' aria-disabled="true"' : ''}>${v ? esc(v) : `<em>${wait ? '🔒 ' : ''}${SLOT_HE[slot]}</em>`}</button>`;
  }
  function drawCard() {
    const c = cards[i];
    const S = scr.querySelector('.mt-sent');
    S.innerHTML = SP.sentence(slotBtn);
    S.querySelectorAll('button.mt-slot').forEach((b) => b.addEventListener('click', () => {
      const s = b.dataset.slot;
      if (c.solved || b.classList.contains('wait')) return;
      if (c.fill[s]) { delete c.fill[s]; sel = s; sfx('ui'); } else sel = s;
      drawCard();
    }));
    const used = new Set(Object.values(c.fill));
    const B = scr.querySelector('.mt-bank'); B.innerHTML = '';
    B.insertAdjacentHTML('beforeend', `<span class="mt-bh k-${sel}">${SLOT_HE[sel]}:</span>`);
    for (const w of BY[sel] || words) {
      const b = el('button', 'mt-w' + (used.has(w) ? ' used' : ''), esc(w), { type: 'button' });
      b.addEventListener('click', () => {
        if (c.solved || used.has(w)) return;
        c.fill[sel] = w; sfx('ui'); haptic(5);
        const nx = SLOTS.find((s) => !c.fill[s] && !c.given.has(s)); if (nx) sel = nx;
        drawCard();
      });
      B.appendChild(b);
    }
    const A = scr.querySelector('.mt-acts'); A.innerHTML = '';
    const full = SLOTS.every((s) => c.fill[s]);
    if (c.solved) A.appendChild(btn('mt-next', i < cards.length - 1 ? 'לכרטיס הבא' : 'סיום', () => { if (i < cards.length - 1) { i++; sel = 'name'; draw(); } else finish(false); }, { sfx }));
    else A.appendChild(btn('mt-go' + (full ? '' : ' off'), full ? 'הגש את הכרטיס' : 'מלא את כל החורים', () => { if (full) submit(); }, { sfx }));
  }
  async function submit() {
    const c = cards[i], wrong = T.wrongCount(c.a, c.fill);
    c.tries++;
    if (c.firstOk === null) c.firstOk = wrong === 0;
    if (!wrong) {
      c.solved = true; sfx('lock'); haptic(40);
      scr.classList.add('flash'); await sleep(600); scr.classList.remove('flash');
      // the case is cracked: the stamp, and why only this korban fits every clue (with the sources)
      let left = SP.proofNames();
      const why = c.c.map((id) => {
        const [, , t, src] = T.CLUE[id];
        const out = left.filter((k) => T.fits(k, id) === false);
        left = left.filter((k) => T.fits(k, id) !== false);
        return `<li><b>${esc(t)}</b> <small>(${esc(src)})</small>${out.length ? `<span class="no">הראיה שוללת: ${esc(out.join(', '))}</span>` : '<span class="no">לא שוללת עוד</span>'}<span class="yes">נשאר אפשרי: ${esc(left.join(', '))}</span></li>`;
      });
      const box = el('div', 'mt-proof', `<div class="mt-pcard"><div class="mt-pst">פוענח</div><h3>${esc(c.a)}${c.firstOk ? ' · בניסיון ראשון!' : ''}</h3><ul>${why.join('')}</ul>${SP.more && SP.more[c.a] ? `<p class="mt-pmore"><b>עוד על ${esc(c.a)}:</b> ${esc(SP.more[c.a])}</p>` : ''}<p class="mt-psrc">הכרטיס המלא: ${esc(SP.srcOf(c.a))}</p></div>`);
      scr.appendChild(box);
      await new Promise((r) => box.querySelector('.mt-pcard').appendChild(btn('mt-pgo', 'המשך', () => { box.remove(); r(); }, { sfx })));
      drawCard(); scr.querySelector('.mt-prog').innerHTML = cards.map((x, j) => `<i class="${x.solved ? (x.firstOk ? 'ok' : 'late') : j === i ? 'now' : ''}"></i>`).join('');
      return;
    }
    sfx('no'); haptic(20);
    const free = SLOTS.length - c.given.size;
    if (wrong <= (free >= 4 ? 2 : 1) && !c.nearUsed) { c.nearUsed = true; msg(free >= 4 ? 'קרוב: שתיים או פחות שגויות. לא נאמר אילו.' : 'קרוב: רק אחת שגויה. לא נאמר איזו.', 'near'); }
    else msg('לא נכון. בדוק שוב את הזירה ואת הכרטיס', 'bad');
    if (c.tries >= 3) {
      const b = btn('mt-reveal', 'הראה את הפתרון', () => { for (const x of T.card(c.a)) c.fill[x.slot] = x.right; c.solved = true; drawCard(); msg(`זה ${c.a}. (${SP.srcOf(c.a)})`, 'info'); }, { sfx });
      scr.querySelector('.mt-acts').appendChild(b);
    }
  }
  /* the message stands beside the button and stays until the card is changed (it covered the button and left after 3 seconds) */
  function msg(t, kind) { const A = scr.querySelector('.mt-acts'); A.querySelector('.mt-say')?.remove(); if (t) A.insertBefore(el('div', 'mt-say ' + (kind || ''), esc(t)), A.firstChild); }
  function finish(quit) { scr.remove(); if (done) done(quit ? null : { cards }); }
  draw();
  return new Promise((res) => { done = res; });
}
export const TIK_CSS = `
.mt-scr{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(#EFE2C4,#D8C08E);font-family:"Heebo",sans-serif;direction:rtl;color:#2E2014;overflow:hidden}
.mt-top{display:flex;align-items:center;gap:12px;padding:6px 12px;background:linear-gradient(#3E2A50,#24183A);color:#F4E8FF;min-height:44px}
.mt-title{font-weight:900;font-size:17px}.mt-prac{display:block;font-size:10.5px;font-weight:800;color:#FFD45A}.mt-prog{display:flex;gap:5px;margin-inline-start:auto}.mt-prog i{width:14px;height:14px;border-radius:4px;background:#ffffff30}.mt-prog i.now{outline:2px solid #FFD45A}.mt-prog i.ok{background:#FFD45A}.mt-prog i.late{background:#9FB4C8}
.mt-purse{min-width:120px}
.mt-body{flex:1;display:grid;grid-template-columns:34% 1fr;gap:10px;padding:10px;min-height:0}
.mt-scene{background:#2E2236;color:#F4E8FF;border-radius:16px;padding:10px;overflow:auto;box-shadow:0 6px 16px #0004}
.mt-scene h3{margin:0 0 4px;font-size:16px}.mt-scene h3 small{font-weight:600;opacity:.7;font-size:12px}.mt-lead{margin:0 0 8px;font-size:13px;opacity:.85}
.mt-clue{display:block;width:100%;text-align:right;border:0;border-radius:12px;background:linear-gradient(#FFF6DA,#F2DFAE);color:#2E2014;font:inherit;font-weight:800;font-size:15px;padding:10px;margin-bottom:8px;min-height:48px;box-shadow:0 3px 0 #A88A50}
.mt-clue{display:flex;align-items:center;gap:8px;flex-wrap:wrap;border-inline-start:6px solid var(--kc,#A88A50)}.mt-clue span{flex:1}.mt-clue small{flex-basis:100%;
}.mt-ico{width:22px;height:22px;flex:none;color:var(--kc,#7A5A30)}
.k-in{--kc:#1F8A80}.k-side{--kc:#C8501E}.k-work{--kc:#1F6FB8}.k-name{--kc:#6A3FB0}.k-sh{--kc:#C8501E}.k-eat{--kc:#1F6FB8}.k-where{--kc:#1F8A80}.k-until{--kc:#B07A10}.k-dam{--kc:#A8202A}.k-x{--kc:#7A5A30}
.mt-slot{border-color:var(--kc,#A88A50)!important}.mt-slot em{color:var(--kc,#A88A50)!important}
.mt-bh{align-self:center;font-weight:900;font-size:13px;color:var(--kc);margin-inline-end:4px}
.mt-proof{position:absolute;inset:0;z-index:8;background:#24183Aaa;display:flex;align-items:center;justify-content:center}
.mt-pcard{position:relative;background:#FFFDF4;border-radius:18px;padding:12px 18px;max-width:80%;max-height:92%;overflow:auto;box-shadow:0 10px 30px #0008;text-align:center;animation:mb-pop .3s}
.mt-pcard h3{margin:0 0 6px;font-size:22px;font-weight:900;color:#3E2A50}.mt-pcard ul{list-style:none;margin:0 0 6px;padding:0;text-align:right}
.mt-pcard li{background:#F3ECDD;border-radius:10px;padding:5px 8px;margin-bottom:4px;font-size:14px;line-height:1.35}.mt-pcard li small{color:#7A5A30}.mt-pcard li span{display:block;font-weight:700}.mt-pcard li .no{color:#A8202A}.mt-pcard li .yes{color:#2E8A3A}
.mt-psrc{margin:0 0 8px;font-size:12px;color:#7A5A30}.mt-pst{position:absolute;top:8px;inset-inline-end:12px;font-size:20px;font-weight:900;color:#2E8A3A;border:4px solid #2E8A3A;border-radius:8px;padding:0 10px;transform:rotate(-10deg);animation:mb-stamp .35s cubic-bezier(.2,1.8,.4,1)}
.mt-pgo{position:sticky;bottom:0;min-height:46px;padding:0 30px;border-radius:23px;border:0;font:inherit;font-weight:900;font-size:16px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 3px 0 #8A5208}
.mt-clue small{display:block;font-weight:600;font-size:11px;color:#7A5A30;margin-top:3px}
.mt-pmore{margin:6px 0 0;font-size:13px;color:#2E2014;background:#FFF3C8;border-radius:8px;padding:5px 8px}.mt-adv{display:inline-block;margin-inline-start:6px;padding:1px 7px;border-radius:9px;background:#5B3FA0;color:#fff;font-style:normal;font-size:11px;font-weight:900;vertical-align:middle}
.mt-card{display:flex;flex-direction:column;gap:8px;min-height:0}
.mt-paper{background:linear-gradient(#FFFDF4,#F4EAD0);border-radius:12px;padding:14px;box-shadow:0 4px 0 #C9B48A,0 8px 18px #0003}
.mt-sent{font-size:18px;font-weight:700;line-height:2.4}
.mt-slot{display:inline-block;min-width:96px;min-height:40px;padding:2px 10px;border-radius:10px;border:2px dashed #A88A50;background:#FFF8E6;font:inherit;font-size:16px;font-weight:900;color:#3E2A50;vertical-align:middle;line-height:1.3}
.mt-slot.given{display:inline-flex;align-items:center;justify-content:center;border-style:solid;border-color:#7FA86A;background:#E6F2DC;color:#2E5020}
.mt-slot em{font-style:normal;font-weight:600;font-size:12px;color:#A88A50}.mt-slot.full{border-style:solid;background:#EDE4FF}.mt-slot.sel{border-color:#FFB020!important;border-style:solid;margin:0 3px;box-shadow:0 0 0 2px #FFB020;animation:mt-sel 1.2s ease-in-out infinite}@keyframes mt-sel{50%{box-shadow:0 0 0 4px #FFB020aa}}
.mt-bank{display:flex;flex-wrap:wrap;gap:6px;overflow:auto;min-height:0}
.mt-w{border:0;border-radius:12px;background:#fff;padding:6px 14px;font:inherit;font-weight:800;font-size:15px;min-height:44px;box-shadow:0 2px 0 #C9B48A}.mt-w.used{opacity:.3}
.mt-acts{display:flex;gap:8px;justify-content:center;align-items:center}.mt-say{flex:1;max-width:280px;padding:6px 10px;border-radius:12px;background:#2E2014;color:#fff;font-size:13px;font-weight:800;line-height:1.3}.mt-say.bad{background:#C8321E}.mt-say.near{background:#A85F00}.mt-say.info{background:#1B4E7A}.mt-acts .u-btn{min-height:52px;padding:0 26px;border-radius:26px;border:3px solid #FFF6DE;font:inherit;font-weight:900;font-size:17px;color:#3A2304;background:radial-gradient(circle at 35% 28%,#FFF6C8,#FFD45A 45%,#E08A10);box-shadow:0 5px 0 #8A5208}
.mt-slot.wait{opacity:.45;border-style:dotted}.mt-go.off{background:#CFC6B4;color:#6A6050;box-shadow:none;font-size:14px}.mt-reveal{background:#fff!important;font-size:14px!important}
.mt-msg{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);padding:8px 16px;border-radius:12px;background:#2E2014e8;color:#fff;font-weight:800;z-index:5}
.mt-msg.good{background:#2E8A3Ae8}.mt-msg.bad{background:#C8321Ee8}.mt-msg.near{background:#E08A10f0}.mt-msg.info{background:#1B4E7Ae8}
.mt-scr.flash::after{content:"";position:absolute;inset:0;background:radial-gradient(circle,#FFF6C8cc,#FFD45A00 70%);animation:mb-fl .8s forwards;pointer-events:none}
@media (max-height:420px){.mt-sent{font-size:15px;line-height:2.2}.mt-slot{min-height:40px;font-size:14px;min-width:80px}.mt-clue{font-size:13px;min-height:40px;padding:7px}.mt-w{min-height:44px;font-size:13px}}
`;
