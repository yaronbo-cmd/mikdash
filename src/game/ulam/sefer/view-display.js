/* ── u153 ── sefer/view-display.js — a display page (spec gal-4 §4.4 "עמוד תצוגה", the museum of Animal Crossing; §10.3.3):
 * a hall of cases, one per card; a placed card lights its case and its plate (the plate is the fact with its source, the drawing is
 * המחשה). A waiting card glows on its case; touching it opens the case: a 2D turntable of 8 drawn angles (◀ ▶ or a sideways drag)
 * and "גלה את הפרט": find the detail and touch it (hit box ≥ 44 × 44 CSS px; a wrong touch = a small shake). The first placement is
 * lenient (after two misses a soft sparkle shows where, when that side is turned to you); the challenge counts every wrong touch
 * on the figure. The 3D viewer of בית המדרש is NOT on this branch: ctx.viewer3d (optional, see index.js try3d) is used only when a
 * build supplies one; otherwise the 2D turntable. */
import { CARD, cardsOf } from './cards.js';
import { spotHit, ANGLES, FORM_HE } from './pages.js';
import { drawMannequin, WEAR_ORDER } from './art.js';
import { el, esc, button, shake, liveCanvas, picCanvas } from './ui.js';

const ALL = new Set(WEAR_ORDER);

export function displayWidget(stage, ctx) {
  const page = ctx.page, cards = cardsOf(page);
  const panel = el('div', 'sf-panel'), board = el('div', 'sf-board'), cases = el('div', 'sf-cases');
  stage.append(panel, board); board.appendChild(cases);
  let q = null, strict = false, viewer = null, dead = false, misses = 0;
  const caseEls = new Map();
  for (const c of cards) {
    const b = button('sf-case', '', () => tapCase(c.id), { id: 'case-' + c.id, label: c.name, sfx: ctx.sfx });
    caseEls.set(c.id, b); cases.appendChild(b);
  }
  const isOut = (id) => !!(ctx.hidden && ctx.hidden().has(id));
  function paintCases() {
    for (const c of cards) {
      const b = caseEls.get(c.id), st = ctx.S.got[c.id], lit = st === 'placed' && !isOut(c.id), want = q && q.targets[0] === c.id;
      b.className = 'sf-btn sf-case' + (lit ? ' lit' : '') + (lit && ctx.gold() ? ' gold' : '') + (want ? ' wait' : '');
      b.replaceChildren(picCanvas(c.pic, 40, lit ? {} : { sil: true, silCol: '#5A4A40' }), el('span', 'sf-plate', lit || st === 'wait' || !strict ? esc(c.name) : '?'));
      if (lit && c.common) b.appendChild(el('span', 'sf-tag', 'גם כהן הדיוט'));
    }
  }
  function tapCase(id) {
    if (dead) return;
    if (q && q.targets[0] === id) { openViewer(); return; }
    if (ctx.S.got[id] === 'placed' && !isOut(id) && !q) { ctx.showBack(id); return; }
    shake(caseEls.get(id));
  }
  function renderPanel() {
    panel.replaceChildren();
    if (!q) {
      panel.appendChild(el('div', 'sf-form', 'אולם התצוגה'));
      panel.appendChild(el('div', 'sf-hint', ctx.idleText ? esc(ctx.idleText()) : 'לכל בגד ארון. קלף שמחכה זוהר על הארון שלו: גע בו וגלה את הפרט. גע בארון מואר כדי לראות את הקלף.'));
      panel.appendChild(el('div', 'sf-src', 'ארבעת הבגדים המסומנים "גם כהן הדיוט" לובש כל כהן (יומא ז, ה). הבובה והבגדים: המחשה.'));
      return;
    }
    const c = CARD[q.targets[0]];
    panel.appendChild(el('div', 'sf-form', FORM_HE.find));
    const row = el('div', 'sf-cardrow on'); row.append(picCanvas(c.pic, 46), el('div', '', `<b>${esc(c.name)}</b>${c.common ? ' <span class="sf-badge">גם כהן הדיוט</span>' : ''}`)); panel.appendChild(row);
    panel.appendChild(el('div', 'sf-hint', `${esc(c.display.find.he)} <span class="sf-src">(${esc(c.display.find.src)})</span>`));
    panel.appendChild(el('div', 'sf-src', viewer ? 'סובב את הבובה (◀ ▶ או גרירה) וגע בפרט.' : 'גע בארון הזוהר כדי לפתוח אותו.'));
  }
  function openViewer() {
    if (viewer || !q) return;
    const id = q.targets[0], v = el('div', 'sf-viewer'), turn = el('div', 'sf-turn'), tbox = el('div', 'sf-tbox');
    let angle = q.start | 0, drag = null;
    const prev = button('sf-ghost', '◀', () => rotate(1), { id: 'turn-l', label: 'סובב', sfx: ctx.sfx });
    const next = button('sf-ghost', '▶', () => rotate(-1), { id: 'turn-r', label: 'סובב', sfx: ctx.sfx });
    turn.append(next, tbox, prev); v.appendChild(turn);
    if (!strict) { const x = button('sf-ghost sf-x', '✕', () => closeViewer(), { id: 'viewer-close', label: 'סגור', sfx: ctx.sfx }); v.appendChild(x); }
    board.appendChild(v);
    const size = () => { const r = turn.getBoundingClientRect(), h = Math.max(120, r.height - 4), w = Math.min(h * 0.72, Math.max(110, r.width - 110)); return [Math.round(w), Math.round(h)]; };
    const fit = () => { const [w, h] = size(); tbox.style.width = w + 'px'; tbox.style.height = h + 'px'; };
    fit();
    const sp0 = CARD[id].display.spot;
    let v3 = null;   // the optional 3D viewer (index.js try3d): it calls onSpot / onMiss; any failure → the 2D turntable
    if (ctx.viewer3d && typeof ctx.viewer3d.mountGarment === 'function') {
      try { v3 = ctx.viewer3d.mountGarment(tbox, { card: id, spot: CARD[id].display.spot, gold: ctx.gold(), onSpot: () => touch(sp0.x, sp0.y, 1e3, 1e3, true), onMiss: () => touch(0.5, 0.5, 1e3, 1e3, false, true) }); } catch (e) { v3 = null; }
    }
    let found = null;   // ── u153 r1 ── (Gemini) the detail found: a magnifying lens grows over it, a gold ring pulses, "נמצא!"
    const lc = v3 ? { stop() { try { v3.destroy && v3.destroy(); } catch (e) { /* */ } } } : liveCanvas(tbox, (g, w, h, t) => {
      const sp = CARD[id].display.spot, show = !strict && misses >= 2 && sp.angles.includes(angle) ? { x: sp.x, y: sp.y } : null;
      drawMannequin(g, w, h, angle, ALL, { t, gold: ctx.gold(), sparkle: show });
      g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < ANGLES; i++) { g.beginPath(); g.arc(w / 2 + (i - 3.5) * 9, 8, i === angle ? 3.2 : 2, 0, Math.PI * 2); g.fill(); }
      if (found) lens(g, w, h, t, sp);
    });
    function lens(g, w, h, t, sp) {
      const e = performance.now() - found.at, k = Math.min(1, e / 320), ez = 1 - Math.pow(1 - k, 3);
      const cx = Math.max(w * 0.2, Math.min(w * 0.8, sp.x * w)), cy = Math.max(h * 0.18, Math.min(h * 0.82, sp.y * h)), R = Math.min(w, h) * 0.3 * ez, Z = 2.2;
      g.save(); g.fillStyle = `rgba(20,12,36,${0.45 * ez})`; g.fillRect(0, 0, w, h); g.restore();   // the rest dims
      if (R > 2) {
        g.save(); g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.clip();
        g.fillStyle = '#FFF8E6'; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
        g.translate(cx, cy); g.scale(Z, Z); g.translate(-sp.x * w, -sp.y * h);
        drawMannequin(g, w, h, angle, ALL, { t, gold: ctx.gold(), sparkle: { x: sp.x, y: sp.y } });
        g.restore();
        g.save(); g.strokeStyle = '#FFE27A'; g.lineWidth = 5; g.shadowColor = 'rgba(255,214,90,.95)'; g.shadowBlur = 18; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke(); g.restore();
        const q2 = (e % 600) / 600; g.save(); g.strokeStyle = `rgba(255,226,122,${0.8 * (1 - q2)})`; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R * (1 + 0.35 * q2), 0, Math.PI * 2); g.stroke(); g.restore();
      }
      if (e > 200) {
        g.save(); g.font = `900 ${Math.max(18, Math.round(h * 0.075))}px "Frank Ruhl Libre","Heebo",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
        const ty = cy - R - 18 > 16 ? cy - R - 18 : cy + R + 20;
        g.lineWidth = 5; g.strokeStyle = 'rgba(40,20,4,.85)'; g.strokeText('נמצא!', cx, ty); g.fillStyle = '#FFE27A'; g.fillText('נמצא!', cx, ty); g.restore();
      }
    }
    function rotate(d) { angle = (((angle + d) % ANGLES) + ANGLES) % ANGLES; ctx.sfx('swoosh'); }
    function touch(x, y, w, h, hit3, miss3) {   // x, y in 0–1 of the picture
      if (!q || dead) return;
      if (hit3 || (!miss3 && spotHit(id, angle, x, y, w, h))) {
        ctx.sfx('chime'); ctx.haptic(20); const done = id; const qq = q; q = null;
        ctx.right(done);
        // ── u153 r1 ── the zoom on the found detail (0.95 s), then the card flies into its case, which lights and snaps
        found = { at: performance.now() };
        const hold = v3 ? 0 : 950;
        setTimeout(() => {
          if (dead) return;
          const fr = tbox.getBoundingClientRect();
          closeViewer(); paintCases(); renderPanel();
          const ce = caseEls.get(done);
          if (ce) { ce.classList.add('sf-snapslot'); const r = ce.getBoundingClientRect(); if (ctx.fx) ctx.fx(done, r.left + r.width / 2, r.top + r.height / 2, fr.width ? fr : null); }
          setTimeout(() => { if (!dead && qq) ctx.next(); }, 520);
        }, hold);
        return;
      }
      if (!miss3 && (x < 0.2 || x > 0.8)) return;   // the background of the case: not an answer
      misses++; ctx.sfx('no'); ctx.haptic(25); shake(tbox); ctx.wrong(id);
    }
    tbox.addEventListener('pointerdown', (ev) => { drag = { x: ev.clientX, y: ev.clientY, a: angle, moved: false }; try { tbox.setPointerCapture(ev.pointerId); } catch (e) { /* */ } });
    tbox.addEventListener('pointermove', (ev) => { if (!drag) return; const dx = ev.clientX - drag.x; if (Math.abs(dx) > 8) drag.moved = true; if (drag.moved) { const steps = Math.round(-dx / 40); angle = (((drag.a + steps) % ANGLES) + ANGLES) % ANGLES; } });
    tbox.addEventListener('pointerup', (ev) => { const d = drag; drag = null; if (!d || d.moved) return; const r = tbox.getBoundingClientRect(); touch((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height, r.width, r.height); });
    tbox.addEventListener('pointercancel', () => { drag = null; });
    viewer = { v, lc, get angle() { return angle; }, set angle(a) { angle = a; }, touch, tbox, rotate };
    renderPanel();
  }
  function closeViewer() { if (!viewer) return; viewer.lc.stop(); viewer.v.remove(); viewer = null; renderPanel(); }
  paintCases(); renderPanel();
  return {
    ask(question, isStrict) { closeViewer(); q = question; strict = !!isStrict; misses = 0; paintCases(); renderPanel(); if (strict) openViewer(); },
    idle() { closeViewer(); q = null; paintCases(); renderPanel(); },
    targets() {
      if (!q) return [];
      if (!viewer) { const r = caseEls.get(q.targets[0]).getBoundingClientRect(); return [{ ok: true, kind: 'case', x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }]; }
      const sp = CARD[q.targets[0]].display.spot, r = viewer.tbox.getBoundingClientRect();
      return [{ ok: sp.angles.includes(viewer.angle), kind: 'spot', angle: viewer.angle, angles: sp.angles.slice(), x: r.left + sp.x * r.width, y: r.top + sp.y * r.height, w: Math.max(44, 2 * sp.r * r.width), h: Math.max(44, 2 * sp.r * r.height) }];
    },
    /** for robots: open the case if needed, turn to a side where the detail shows and touch it (ok) or touch the figure elsewhere */
    answer(ok) {
      if (!q) return false; if (!viewer) openViewer();
      const id = q.targets[0], sp = CARD[id].display.spot, r = viewer.tbox.getBoundingClientRect();
      if (ok) { if (!sp.angles.includes(viewer.angle)) viewer.angle = sp.angles[0]; viewer.touch(sp.x, sp.y, r.width, r.height); return true; }
      const y = sp.y > 0.5 ? 0.2 : 0.8; viewer.touch(0.5, y, r.width, r.height); return true;
    },
    get question() { return q; },
    redraw() { paintCases(); renderPanel(); },
    destroy() { dead = true; closeViewer(); panel.remove(); board.remove(); },
  };
}
