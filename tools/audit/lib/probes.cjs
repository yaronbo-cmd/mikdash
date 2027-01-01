// audit harness: the DOM/HUD dump and the control probes (wheel, right drag, left drag, keys on the pc; pinch and one-finger drag
// on the phone). Each probe records the camera before and after, a still, and whether the minigame's state survived.

// the visible HUD: interactive elements (text, CSS box, font size, small-target flags), the instruction lines, overflow
async function domDump(S) {
  return S.pg.evaluate(({ phone }) => {
    const W = innerWidth, H = innerHeight, out = { viewport: [W, H], dpr: devicePixelRatio, units: 'CSS logical px (devicePixelRatio recorded only)', controls: [], texts: [], overflow: [], docOverflow: null, line: null, modal: null };
    const vis = (e) => {
      const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return null;
      if (r.right < 0 || r.bottom < 0 || r.left > W || r.top > H) return null;
      for (let q = e; q && q.nodeType === 1; q = q.parentElement) { const cs = getComputedStyle(q); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity < 0.08) return null; }
      return r;
    };
    const box = (r) => [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)];
    const txt = (e) => ((e.innerText || e.getAttribute('aria-label') || e.title || '').replace(/\s+/g, ' ').trim()).slice(0, 80);
    const seen = new Set();
    const cands = [...document.querySelectorAll('button,a[href],[role=button],input,select,textarea,[onclick],[tabindex]:not([tabindex="-1"])')];
    for (const e of document.querySelectorAll('body *')) { if (e.tagName === 'CANVAS') continue; const cs = getComputedStyle(e); if (cs.cursor === 'pointer' && !(e.parentElement && getComputedStyle(e.parentElement).cursor === 'pointer')) cands.push(e); }
    for (const e of cands) {
      if (seen.has(e)) continue; seen.add(e);
      const r = vis(e); if (!r) continue;
      const fs = parseFloat(getComputedStyle(e).fontSize) || 0;
      const cx = r.x + r.width / 2, cy = r.y + r.height / 2, top = document.elementFromPoint(Math.min(W - 1, Math.max(0, cx)), Math.min(H - 1, Math.max(0, cy)));
      const c = { tag: e.tagName.toLowerCase(), cls: String(e.className || '').slice(0, 60), text: txt(e), box: box(r), font: Math.round(fs * 10) / 10 };
      const flags = [];
      if (phone && (r.width < 48 || r.height < 48)) flags.push('small-target');   // (v2: 48 px, either side; was 44)
      if (fs && fs < 12 && c.text) flags.push('small-font');
      if (top && top !== e && !e.contains(top)) { flags.push('covered'); c.coveredBy = (top.tagName.toLowerCase() + '.' + String(top.className || '').replace(/\s+/g, '.')).slice(0, 50); }
      if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) flags.push('off-screen');
      if (flags.length) c.flags = flags;
      out.controls.push(c);
      if (out.controls.length > 80) break;
    }
    // Hebrew text on screen (leaf-ish elements), the instruction line first
    const heb = /[\u0590-\u05FF]/;
    for (const e of document.querySelectorAll('body *')) {
      if (e.children.length > 3 || /^(SCRIPT|STYLE|CANVAS|svg)$/i.test(e.tagName)) continue;
      const own = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').trim();
      if (!own || !heb.test(own)) continue;
      const r = vis(e); if (!r) continue;
      const fs = parseFloat(getComputedStyle(e).fontSize) || 0;
      const t = { text: (e.innerText || own).replace(/\s+/g, ' ').trim().slice(0, 160), box: box(r), font: Math.round(fs * 10) / 10, cls: String(e.className || '').slice(0, 50) };
      if (fs && fs < 12) t.flags = ['small-font'];
      // v2: instruction / essential text (the line, a modal, a hint, a button, a banner, a toast, the score) under 16 px on the phone
      if (phone && fs && fs < 16 && e.closest('.h109-line,.gm-modal,.h109-hint,button,[role=button],.jx-big,.gm-toasts,.gm-toast,.gm-bub,.gm-sc,.h109-chip')) t.flags = (t.flags || []).concat('small-essential-text');
      if (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1) { t.flags = (t.flags || []).concat('overflows-viewport'); out.overflow.push({ text: t.text.slice(0, 60), box: t.box }); }
      else if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') { t.flags = (t.flags || []).concat('clipped'); out.overflow.push({ text: t.text.slice(0, 60), box: t.box, clipped: true }); }
      out.texts.push(t); if (out.texts.length > 60) break;
    }
    const ln = document.querySelector('.h109-line:not(.off):not(.h109-hide)'); if (ln && vis(ln)) out.line = (ln.innerText || '').trim();
    const md = document.querySelector('.gm-modal.on'); if (md && vis(md)) out.modal = (md.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    const de = document.documentElement; if (de.scrollWidth > W + 1 || de.scrollHeight > H + 1) out.docOverflow = [de.scrollWidth, de.scrollHeight];
    // v2: two targets closer than 8 px, or overlapping (CSS px; nested elements skipped)
    out.gaps = [];
    const C = [...new Set(cands)].filter((e) => seen.has(e)).map((e) => ({ e, r: vis(e) })).filter((q) => q.r).slice(0, 60);
    for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
      const a = C[i], b = C[j]; if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
      const dx = Math.max(0, Math.max(a.r.left, b.r.left) - Math.min(a.r.right, b.r.right)), dy = Math.max(0, Math.max(a.r.top, b.r.top) - Math.min(a.r.bottom, b.r.bottom));
      const ov = dx === 0 && dy === 0, gap = Math.round(Math.hypot(dx, dy) * 10) / 10;
      if (ov || gap < 8) { if (out.gaps.length < 30) out.gaps.push({ a: txt(a.e) || a.e.tagName.toLowerCase() + '.' + String(a.e.className || '').slice(0, 30), b: txt(b.e) || b.e.tagName.toLowerCase() + '.' + String(b.e.className || '').slice(0, 30), gap, overlap: ov, boxA: box(a.r), boxB: box(b.r) });
        for (const q of [a, b]) { const c = out.controls.find((x) => x.box.join() === box(q.r).join()); if (c) c.flags = [...new Set((c.flags || []).concat(ov ? 'overlap' : 'tight-gap'))]; } }
    }
    out.smallEssentialTexts = out.texts.filter((t) => t.flags && t.flags.includes('small-essential-text')).length;
    out.tightOrOverlapping = out.gaps.length;
    out.smallTargets = out.controls.filter((c) => c.flags && c.flags.includes('small-target')).length;
    out.smallFonts = out.controls.concat(out.texts).filter((c) => c.flags && c.flags.includes('small-font')).length;
    return out;
  }, { phone: !!(S.P && S.P.hasTouch) });
}

const ang = (a, b) => { if (!a || !b) return 0; const la = Math.hypot(...a) || 1, lb = Math.hypot(...b) || 1; const d = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / la / lb; return Math.round((Math.acos(Math.max(-1, Math.min(1, d))) * 180) / Math.PI * 10) / 10; };
const moved = (a, b) => (a && b ? Math.round(Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]) * 100) / 100 : 0);
function cmp(a, b) {
  if (!a || !b) return { ok: false };
  const r = { moved: moved(a, b), turnDeg: ang(a.dir, b.dir) };
  if (a.dist && b.dist) r.distRatio = Math.round((b.dist / a.dist) * 100) / 100;
  if (typeof a.centerHit === 'number' && typeof b.centerHit === 'number') r.centerHitRatio = Math.round((b.centerHit / a.centerHit) * 100) / 100;
  if (a.fov && b.fov) r.fovRatio = Math.round((b.fov / a.fov) * 100) / 100;
  if (a.look && b.look) r.look = { u: [a.look.u, b.look.u], yaw: [a.look.yaw, b.look.yaw] };
  r.zoomOut = (r.distRatio || 1) > 1.12 || (r.centerHitRatio || 1) > 1.15 || (r.fovRatio || 1) > 1.08 || (r.look && b.look.u - a.look.u > 0.15);
  r.lookAround = r.turnDeg > 4 || (r.look && Math.abs((b.look.yaw || 0) - (a.look.yaw || 0)) > 0.08);
  return r;
}
const stKey = (c) => (c && c.st ? `${c.st.phase}|${c.st.mission}|${c.st.act}` : 'none');

async function backWay(S) {
  return S.pg.evaluate(() => {
    const re = /מבט רגיל|חזרה|חזור לעבודה|בחזרה|↩|⟲|↺/;
    for (const e of document.querySelectorAll('button,[role=button],.h109-back,[class*=back]')) { const r = e.getBoundingClientRect(); if (r.width < 1) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < 0.1) continue; const t = (e.innerText || e.getAttribute('aria-label') || '').trim(); if (re.test(t)) return { text: t.slice(0, 40), box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] }; }
    return null;
  }).catch(() => null);
}

// a place on the right-hand side where the world (the canvas) is under the pointer — the "empty" area of the probes
async function emptyRight(S) {
  return S.pg.evaluate(() => {
    const W = innerWidth, H = innerHeight, ok = (x, y) => { const e = document.elementFromPoint(x, y); return e && (e.tagName === 'CANVAS' || (e.classList && e.classList.contains('h109-touch'))); };
    for (const fy of [0.4, 0.3, 0.55, 0.22, 0.65]) for (const fx of [0.8, 0.72, 0.88, 0.64]) { const x = Math.round(W * fx), y = Math.round(H * fy); if (ok(x, y) && ok(x - W * 0.2, y)) return [x, y]; }
    return [Math.round(W * 0.8), Math.round(H * 0.4)];
  });
}

async function controlProbes(S) {
  const out = { probes: [], keys: null }, W = S.W, H = S.H;
  const settle = () => S.sleep(1600);
  const base = await S.cam(); out.before = base;
  const errs0 = S.errs.page.length;
  const rec = async (name, a, b, still, extra) => { const r = { name, before: a, after: b, change: cmp(a, b), stateKept: stKey(a) === stKey(b), ...(extra || {}) }; if (still) r.still = (await S.still('control', name)).file; const m = await S.modal(); if (m) r.modalOpened = m.text.slice(0, 120); out.probes.push(r); S.log('probe', name, JSON.stringify(r.change)); return r; };
  const [ex, ey] = await emptyRight(S);
  if (S.prof === 'pc') {
    await S.pg.mouse.move(W / 2, H / 2);
    let a = await S.cam(); for (let i = 0; i < 5; i++) { await S.pg.mouse.wheel(0, 120); await S.sleep(120); } await settle(); let b = await S.cam();
    await rec('wheel-out', a, b, true, { backWayShown: await backWay(S) });
    a = b; for (let i = 0; i < 5; i++) { await S.pg.mouse.wheel(0, -120); await S.sleep(120); } await settle(); b = await S.cam();
    await rec('wheel-back', a, b, false, { backToStart: cmp(base, b) });
    a = await S.cam(); await S.drag(ex, ey, ex - W * 0.18, ey + H * 0.06, 700, 'right'); await settle(); b = await S.cam();
    await rec('right-drag', a, b, true);
    a = await S.cam(); await S.drag(ex, ey, ex - W * 0.18, ey, 700, 'left'); await settle(); b = await S.cam();
    await rec('left-drag-right-side', a, b, true, { at: [ex, ey] });
    const keys = [['arrows', ['ArrowLeft', 'ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']], ['wasd', ['w', 'a', 's', 'd']], ['space', [' ']], ['escape', ['Escape']]];
    out.keys = [];
    for (const [g, ks] of keys) {
      a = await S.cam(); const ev0 = await S.ev(() => (window.__AUD ? window.__AUD.ev.length : 0)).catch(() => 0);
      for (const k of ks) { await S.pg.keyboard.down(k); await S.sleep(250); await S.pg.keyboard.up(k); await S.sleep(80); }
      await settle(); b = await S.cam(); const ev1 = await S.ev(() => (window.__AUD ? window.__AUD.ev.length : 0)).catch(() => 0);
      const c = cmp(a, b), m = await S.modal();
      const r = { group: g, change: c, stateKept: stKey(a) === stKey(b), feedbackEvents: ev1 - ev0, modal: m ? m.text.slice(0, 120) : null };
      r.reacted = c.moved > 0.05 || c.turnDeg > 1 || !r.stateKept || r.feedbackEvents > 0 || !!m;
      out.keys.push(r);
      if (m && g === 'escape') { out.escapeOpens = m.text.slice(0, 120); await S.unmodal(); }
    }
    await S.still('control', 'after-keys');
  } else {
    const cx = W / 2, cy = H / 2;
    const pinch = async (d0, d1, n = 10) => {
      await S.cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx - d0, y: cy, id: 31 }, { x: cx + d0, y: cy, id: 32 }] });
      for (let i = 1; i <= n; i++) { const d = d0 + ((d1 - d0) * i) / n; await S.sleep(50); await S.cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: Math.round(cx - d), y: cy, id: 31 }, { x: Math.round(cx + d), y: cy, id: 32 }] }); }
      await S.sleep(80); await S.touchEnd();
    };
    // fingers closing (the "zoom out" pinch), then spreading back
    let a = await S.cam(); await pinch(150, 30); await settle(); let b = await S.cam();
    await rec('pinch-zoom-out', a, b, true, { gesture: 'two fingers 300px→60px apart', backWayShown: await backWay(S) });
    a = b; await pinch(30, 150); await settle(); b = await S.cam();
    await rec('pinch-back', a, b, false, { gesture: 'two fingers 60px→300px apart', backToStart: cmp(base, b) });
    a = await S.cam(); await S.drag(ex, ey, ex - W * 0.25, ey + H * 0.05, 700); await settle(); b = await S.cam();
    await rec('drag-right-half', a, b, true, { at: [ex, ey] });
  }
  const after = await S.cam(); out.after = after;
  out.zoomOutWorks = out.probes.some((p) => /wheel-out|pinch-zoom-out/.test(p.name) && p.change.zoomOut);
  out.lookAroundWorks = out.probes.some((p) => /drag/.test(p.name) && p.change.lookAround);
  out.stateLost = out.probes.some((p) => !p.stateKept) || (out.keys || []).some((k) => !k.stateKept);
  out.stateBefore = stKey(base); out.stateAfter = stKey(after);
  out.cameraReturned = cmp(base, after).moved < 0.3 && cmp(base, after).turnDeg < 3;
  out.backToWork = out.probes.map((p) => p.backWayShown).find(Boolean) || await backWay(S);
  out.canvasOverlay = await S.ev(() => [...document.querySelectorAll('canvas')].filter((c) => { const r = c.getBoundingClientRect(); return r.width > 100 && c.className; }).map((c) => c.className.slice(0, 40))).catch(() => null);
  out.pageErrorsDuring = S.errs.page.slice(errs0);
  return out;
}

module.exports = { domDump, controlProbes, cmp };
