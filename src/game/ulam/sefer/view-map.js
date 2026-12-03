/* ── u153 ── sefer/view-map.js — a map page (spec gal-4 §4.4 "עמוד מפה", §10.3.1, §10.3.9): the grey sketch on a canvas that colours
 * in as cards are placed; 3 glowing circles (48 px buttons) over it; the four question forms (hint / shape / dir: the map turned so
 * east is down / two cards). First placement is lenient (a wrong circle fades, nothing counts); the page challenge is strict (the
 * circles stay, every wrong tap counts). The hint always shows its source; a card whose place the source does not fix says המחשה. */
import { CARD, cardsOf } from './cards.js';
import { SKETCH, ASPECT, SKETCH_NOTE, FORM_HE, spotOf, centre } from './pages.js';
import { drawSketch } from './art.js';
import { el, esc, button, shake, liveCanvas, picCanvas } from './ui.js';

export function mapWidget(stage, ctx) {
  const page = ctx.page;
  const panel = el('div', 'sf-panel'), board = el('div', 'sf-board'), box = el('div', 'sf-mapbox');
  stage.append(panel, board); board.appendChild(box);
  let q = null, ai = 0, strict = false, rotated = false, circles = [], dead = false, bw = 100, bh = 100;
  const layout = () => {
    const r = board.getBoundingClientRect(), k = rotated ? 1 / ASPECT[page] : ASPECT[page];
    const W = Math.max(60, r.width - 8), H = Math.max(60, r.height - 8);
    if (W / H > k) { bh = H; bw = H * k; } else { bw = W; bh = W / k; }
    box.style.width = Math.round(bw) + 'px'; box.style.height = Math.round(bh) + 'px';
    for (const c of circles) { const [x, y] = pos(c.spot); c.b.style.left = x + 'px'; c.b.style.top = y + 'px'; }
  };
  const pos = (spotId) => { const [u, v] = centre(spotOf(page, spotId)); return rotated ? [(1 - v) * bw, u * bh] : [u * bw, v * bh]; };
  const labels = () => { const hide = ctx.hidden ? ctx.hidden() : null; return new Map(cardsOf(page).filter((c) => ctx.S.got[c.id] === 'placed' && !(hide && hide.has(c.id))).map((c) => [c.map.spot, c.map.tag || c.label.replace(/^שער(י)? /, '')])); };
  const lc = liveCanvas(box, (g, w, h, t) => {
    const hide = ctx.hidden ? ctx.hidden() : null;
    const placed = new Set(cardsOf(page).filter((c) => ctx.S.got[c.id] === 'placed' && !(hide && hide.has(c.id))).map((c) => c.map.spot));
    drawSketch(g, page, w, h, placed, { t, gold: ctx.gold(), rotated, labels: labels() });
  }, { w: () => bw, h: () => bh });
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => layout()) : null; if (ro) ro.observe(board); else addEventListener('resize', layout);
  // a tap on a placed place (no question on): its card's back
  lc.cv.addEventListener('click', (ev) => {
    if (q || dead) return;
    const r = lc.cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    let best = null, bd = 1e9;
    for (const c of cardsOf(page)) { if (ctx.S.got[c.id] !== 'placed') continue; const [cx, cy] = pos(c.map.spot), d = Math.hypot(cx - x, cy - y); if (d < bd) { bd = d; best = c; } }
    if (best && bd < 40) ctx.showBack(best.id);
  });

  function cardRow(id, on, form) {
    const c = CARD[id], row = el('div', 'sf-cardrow' + (on ? ' on' : ''));
    row.appendChild(picCanvas(c.pic, 46, form === 'shape' ? { sil: true } : {}));
    row.appendChild(el('div', '', `<b>${esc(c.name)}</b>${c.illus ? ' <span class="sf-illus">מיקום משוער: המחשה</span>' : ''}`));
    return row;
  }
  function renderPanel() {
    panel.replaceChildren();
    if (!q) {
      panel.appendChild(el('div', 'sf-form', 'המפה'));
      panel.appendChild(el('div', 'sf-hint', ctx.idleText ? esc(ctx.idleText()) : 'כל קלף שמוצב צובע את המקום שלו בשרטוט. גע במקום צבוע כדי לראות את הקלף.'));
      panel.appendChild(el('div', 'sf-src', esc(SKETCH_NOTE[page])));
      return;
    }
    panel.appendChild(el('div', 'sf-form', esc(FORM_HE[q.form] || '')));
    const t = q.targets;
    for (let i = 0; i < t.length; i++) {
      const c = CARD[t[i]], row = cardRow(t[i], i === ai, q.form);
      if (i < ai) row.style.opacity = '.45';
      panel.appendChild(row);
      const h = q.form === 'shape' ? c.map.near : q.form === 'dir' ? c.map.dir : c.map.hint;
      if (q.form === 'shape' && i === ai) panel.appendChild(el('div', 'sf-src', 'הצללית של הקלף, ומה שקרוב אליו:'));
      panel.appendChild(el('div', 'sf-hint', `${esc(h.he)} <span class="sf-src">(${esc(h.src)})</span>`));
    }
    if (q.form === 'dir') panel.appendChild(el('div', 'sf-src', 'המפה מסובבת: המזרח למטה, כמו שהכהן נכנס.'));
    panel.appendChild(el('div', 'sf-src', t.length > 1 ? 'הקש על העיגול של כל קלף, לפי הסדר.' : 'הקש על העיגול הנכון.'));
  }
  function clearCircles() { for (const c of circles) c.b.remove(); circles = []; }
  function tap(c) {
    if (!q || dead || c.done) return;
    const want = q.targets[ai];
    if (c.card === want) {
      c.done = true; c.b.classList.add('off'); ctx.sfx('chime'); ctx.haptic(18);
      ctx.right(want); ai++;
      if (ai >= q.targets.length) { const qq = q; q = null; setTimeout(() => { clearCircles(); if (!dead && qq) ctx.next(); }, 380); }
      renderPanel();
      return;
    }
    ctx.sfx('no'); ctx.haptic(30);
    if (strict || c.ok) { shake(c.b); c.b.classList.add('bad'); setTimeout(() => c.b.classList.remove('bad'), 500); }
    else c.b.classList.add('off');   // §4.4: the wrong circle goes out, two stay
    ctx.wrong(want);
  }
  return {
    /** a new question (pages.js mapQuestion); strict = the page challenge */
    ask(question, isStrict) {
      clearCircles(); q = question; ai = 0; strict = !!isStrict; rotated = q.form === 'dir';
      layout();
      circles = q.circles.map((c, i) => { const b = button('sf-circle', '', () => tap(o), { id: 'circle-' + i, label: c.ok ? 'עיגול' : 'עיגול' }); const o = { ...c, b, done: false }; box.appendChild(b); return o; });
      layout(); renderPanel();
    },
    idle() { clearCircles(); q = null; rotated = false; layout(); renderPanel(); },
    /** for robots: the circles with their client centres and whether each is the answer now */
    targets() { return circles.filter((c) => !c.done && !c.b.classList.contains('off')).map((c) => { const r = c.b.getBoundingClientRect(); return { ok: !!q && c.card === q.targets[ai], x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, spot: c.spot }; }); },
    answer(ok) { const c = circles.find((x) => !x.done && !x.b.classList.contains('off') && (q && (x.card === q.targets[ai]) === !!ok)); if (c) c.b.click(); return !!c; },
    get question() { return q; },
    redraw() { renderPanel(); },
    destroy() { dead = true; lc.stop(); if (ro) ro.disconnect(); else removeEventListener('resize', layout); clearCircles(); panel.remove(); board.remove(); },
  };
}
export { SKETCH };
