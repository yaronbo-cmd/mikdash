/* ── u153 ── sefer/view-officials.js — the officials page (spec gal-4 §4.4 "עמוד ממונים", §10.3.4–5): 9 duty slots of 2–3 words
 * (the mishnah's wording, שקלים ה, א). Two forms in a cycle: התאמה (drag the name card onto its duty, or tap it then tap the duty)
 * and "מי הייתי?" (a drawing of the work, המחשה → one of three names; the answer by the mishnah's wording only). A placed official
 * "works" in his slot (a small motion). First placement lenient (the card goes back, nothing counts); the challenge counts. */
import { CARD, cardsOf } from './cards.js';
import { FORM_HE } from './pages.js';
import { drawWork } from './art.js';
import { el, esc, button, shake, liveCanvas } from './ui.js';

export function officialsWidget(stage, ctx) {
  const page = ctx.page, cards = cardsOf(page);
  const panel = el('div', 'sf-panel'), board = el('div', 'sf-board'), slots = el('div', 'sf-slots');
  stage.append(panel, board); board.appendChild(slots);
  let q = null, strict = false, dead = false, sel = false, chip = null, ghost = null;
  const slotEls = new Map(), anims = [];
  for (const c of cards) {
    const s = el('div', 'sf-slot', null, { 'data-sf': 'slot-' + c.id, role: 'button', tabindex: '0' });
    s.addEventListener('click', () => onSlot(c.id));
    slotEls.set(c.id, s); slots.appendChild(s);
  }
  const isOut = (id) => !!(ctx.hidden && ctx.hidden().has(id));
  function paintSlots() {
    for (const a of anims.splice(0)) a.stop();
    for (const c of cards) {
      const s = slotEls.get(c.id), full = ctx.S.got[c.id] === 'placed' && !isOut(c.id);
      s.className = 'sf-slot' + (full ? ' full' : '') + (full && ctx.gold() ? ' gold' : '');
      s.replaceChildren(el('span', 'sf-duty', esc(c.official.duty)));
      if (full) {
        s.appendChild(el('span', 'sf-name', esc(c.label)));
        const host = el('div', ''); host.style.cssText = 'position:absolute;inset:0;opacity:.22;pointer-events:none'; s.prepend(host);
        anims.push(liveCanvas(host, (g, w, h, t) => drawWork(g, c.official.work, w, h, t, { gold: ctx.gold() })));
      }
    }
  }
  function onSlot(id) {
    if (dead) return;
    if (q && q.form === 'match' && sel) { drop(id); return; }
    if (!q && ctx.S.got[id] === 'placed' && !isOut(id)) { ctx.showBack(id); return; }
    if (q && q.form === 'match') { const s = slotEls.get(id); s.classList.add('hot'); setTimeout(() => s.classList.remove('hot'), 400); }
  }
  function right(id) {
    // ── u153 r1 ── the reward: the name flies onto its duty and snaps; the official starts "working" brightly, then settles
    const fe = panel.querySelector('.sf-chip') || panel.querySelector('canvas'), from = fe ? fe.getBoundingClientRect() : null;
    ctx.sfx('chime'); ctx.haptic(18); const qq = q; q = null; sel = false;
    ctx.right(id); paintSlots(); renderPanel();
    const s0 = slotEls.get(id);
    if (s0) { s0.classList.add('sf-snapslot'); const r = s0.getBoundingClientRect(); if (ctx.fx) ctx.fx(id, r.left + r.width / 2, r.top + r.height / 2, from); }
    setTimeout(() => { if (!dead && qq) ctx.next(); }, 380);
  }
  function wrong(id, e) { ctx.sfx('no'); ctx.haptic(28); shake(e); ctx.wrong(id); }
  function drop(slotId) {
    if (!q) return; const want = q.targets[0];
    if (slotId === want) right(want);
    else { wrong(want, slotEls.get(slotId)); if (chip) shake(chip); sel = false; if (chip) chip.classList.remove('sel'); }
  }
  function pick(id, b) { if (!q) return; if (id === q.targets[0]) right(id); else { b.disabled = !strict; wrong(q.targets[0], b); } }
  function renderPanel() {
    panel.replaceChildren(); chip = null;
    if (!q) {
      panel.appendChild(el('div', 'sf-form', 'הממונים'));
      panel.appendChild(el('div', 'sf-hint', ctx.idleText ? esc(ctx.idleText()) : 'לכל ממונה תפקיד אחד. גע בתפקיד מלא כדי לראות את הקלף.'));
      panel.appendChild(el('div', 'sf-src', 'הציורים של העבודה: המחשה. הנוסח לפי משנה שקלים ה, א.'));
      return;
    }
    const c = CARD[q.targets[0]];
    panel.appendChild(el('div', 'sf-form', esc(FORM_HE[q.form])));
    if (q.form === 'match') {
      panel.appendChild(el('div', 'sf-hint', 'גרור את הממונה לתפקיד שלו (או גע בו ואז בתפקיד).'));
      chip = el('div', 'sf-chip', esc(c.label), { 'data-sf': 'chip', role: 'button', tabindex: '0' });
      const wrap = el('div', 'sf-tray'); wrap.appendChild(chip); panel.appendChild(wrap);
      dragChip(chip);
    } else {
      panel.appendChild(el('div', 'sf-hint', 'מי הייתי? בחר את השם לפי העבודה שבציור.'));
      const host = el('div', ''); host.style.cssText = 'position:relative;height:96px;border-radius:10px;overflow:hidden;flex:0 0 auto';
      panel.appendChild(host);
      anims.push(liveCanvas(host, (g, w, h, t) => drawWork(g, c.official.work, w, h, t)));
      const row = el('div', 'sf-row');
      for (const id of q.options) row.appendChild(button('', esc(CARD[id].label), (ev) => pick(id, ev.currentTarget), { id: 'who-' + id, sfx: ctx.sfx }));
      panel.appendChild(row);
      panel.appendChild(el('div', 'sf-src', `התפקיד: ${esc(c.official.duty)} (${esc(c.fact.src)})`));
    }
  }
  function dragChip(ch) {
    let d = null;
    ch.addEventListener('pointerdown', (ev) => { d = { x: ev.clientX, y: ev.clientY, moved: false }; try { ch.setPointerCapture(ev.pointerId); } catch (e) { /* */ } });
    ch.addEventListener('pointermove', (ev) => {
      if (!d) return;
      if (!d.moved && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 8) { d.moved = true; ghost = ch.cloneNode(true); ghost.classList.add('sf-ghostchip'); document.body.appendChild(ghost); ch.style.opacity = '.35'; }
      if (d.moved && ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; for (const [, s] of slotEls) { const r = s.getBoundingClientRect(); s.classList.toggle('hot', ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom); } }
    });
    const end = (ev, cancel) => {
      const dd = d; d = null; if (!dd) return;
      if (ghost) { ghost.remove(); ghost = null; } ch.style.opacity = '';
      for (const [, s] of slotEls) s.classList.remove('hot');
      if (!dd.moved) { sel = !sel; ch.classList.toggle('sel', sel); return; }
      if (cancel) return;
      for (const [id, s] of slotEls) { const r = s.getBoundingClientRect(); if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) { drop(id); return; } }
    };
    ch.addEventListener('pointerup', (ev) => end(ev, false)); ch.addEventListener('pointercancel', (ev) => end(ev, true));
  }
  paintSlots(); renderPanel();
  return {
    ask(question, isStrict) { q = question; strict = !!isStrict; sel = false; paintSlots(); renderPanel(); },
    idle() { q = null; sel = false; paintSlots(); renderPanel(); },
    targets() {
      if (!q) return [];
      if (q.form === 'match') return cards.filter((c) => !(ctx.S.got[c.id] === 'placed' && !isOut(c.id)) || c.id === q.targets[0]).map((c) => { const r = slotEls.get(c.id).getBoundingClientRect(); return { ok: c.id === q.targets[0], kind: 'slot', x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; });
      return [...panel.querySelectorAll('[data-sf^="who-"]')].map((b) => { const r = b.getBoundingClientRect(); return { ok: b.getAttribute('data-sf') === 'who-' + q.targets[0], kind: 'name', x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; });
    },
    answer(ok) {
      if (!q) return false; const want = q.targets[0];
      if (q.form === 'match') { const other = cards.find((c) => c.id !== want); drop(ok ? want : other.id); return true; }
      const b = [...panel.querySelectorAll('[data-sf^="who-"]')].find((x) => (x.getAttribute('data-sf') === 'who-' + want) === !!ok && !x.disabled);
      if (b) b.click(); return !!b;
    },
    get question() { return q; },
    redraw() { paintSlots(); renderPanel(); },
    destroy() { dead = true; for (const a of anims.splice(0)) a.stop(); if (ghost) ghost.remove(); panel.remove(); board.remove(); },
  };
}
