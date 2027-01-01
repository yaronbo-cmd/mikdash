/* ── build 145 ── h145/act-proto2.js — PROTOTYPE 2 of stage 03 (spec shlav-03 nusach 15 §12.2): "האות האדומה" on a standing tablet in
 * an inscription pillar on the north side (tablet:N1, BOOK s03; the drawing's place x 40). The rules are m-ot.js; here the picture
 * and the hands (§3.2):
 *  · the tablet stands; its grooves are cut, the paint runs DOWN them; two or three letters fill the screen, a letter 120 dp high;
 *    level C: the whole word in two rows at 0.85, no glide.
 *  · LEFT moves the brush like a touchpad, from the left side of the screen (the finger never covers the letter); a tap of the left on a
 *    tool on the shelf (bowl, sponge, rubbing stone) takes it; a tap on the bowl dips (the brush jumps to it, fills, comes back, 0.5 s).
 *  · RIGHT: a tap = one drop, at once. Held 0.4 s: a stream, one whole drop every ⅔ s; it stays open after the finger lifts and a
 *    second tap closes it (a control only, no drop) — or, by the switch, the stream only while held (the comparison §12.2 asks).
 *  · the brush holds 12 drops (switch: 6); a clean letter fills it again (the kohen tips the bowl to it; up to 12, never more).
 *  · when a letter is done the camera glides to the next (0.6 s); the brush led to the screen's edge (48 dp) glides one letter.
 * The switches are the prototype's own (spec §12.2: brush 6 / 12, the stream closed by a tap / held, the dip by a tap / carried). */
import { lowEye, floorAt } from './cam.js';
import { act3d } from '../h139/act3d.js';
import { MK } from '../world/mekomot.js';
import { makeWord, along, BRUSH } from './m-ot.js';

const DP_W = 1 / 600;   // amot per word dp on the stone (a word of six letters ≈ an amah)
const TR = { 'ΑΟΕ': 'שלוש אותיות לניסיון', 'ΑΙΤΙΟΣ': 'אחראי (למותו)', 'ΕΝΤΟΣ': 'לפנים', 'ΙΕΡΟΝ': 'המקדש', 'ΜΗΘΕΝΑ': 'שום איש', 'ΑΛΛΟΓΕΝΗ': 'נכרי', 'ΘΑΝΑΤΟΝ': 'מוות' };

export const PROTO2_ACT = {
  icon: '🖌', title: 'אבטיפוס 2 · האות האדומה',
  walkLine: () => 'אל עמוד הכתובת שבצפון',
  stand() { return { ...MK.proto2, face: [40, -91.5] }; },
  prepare() {},
  make: (m, X) => {
    const T = X.THREE;
    const S = { st: 'menu', W: null, rows: null, lv: 1, cap: BRUSH, closeByTap: true, dipTap: true, broken: false, brush: { x: 0, y: 0, n: BRUSH, tool: 'brush' },
      stream: { on: false, held: false, t: 0, armT: null }, focus: 0, camX: 0, glide: null, refill: 0, queued: 0, stats: null, fov0: X.camera.fov, scale: 1, bowlAnim: 0, msg: '' };
    let A0 = null, tex = null, cv = null, plane = null, pillarG = null;
    const C0 = { x: 40, z: -91.5 };
    function lens(f) { X.camera.fov = f; X.camera.updateProjectionMatrix(); }
    // ───── the pillar and the tablet ─────
    function buildPillar(A) {
      const y = floorAt(X, C0.x, C0.z); pillarG = new T.Group(); pillarG.position.set(C0.x, y, C0.z); A.G.add(pillarG);
      const st = A.mat('#D9CBB0', { flatShading: true });
      const b = new T.Mesh(new T.BoxGeometry(11 / 6, 1.75, 1), st); b.position.y = 0.875; pillarG.add(b);
      const cap = new T.Mesh(new T.BoxGeometry(2, 0.25, 1.15), st); cap.position.y = 1.875; pillarG.add(cap);
    }
    function setWord(rows, lv) {
      S.rows = rows; S.lv = lv; S.W = makeWord(rows, { lv, broken: S.broken });
      S.scale = lv >= 3 ? 0.85 : 1;
      const pad = 40, Wd = S.W.W + pad * 2, Hd = S.W.H + pad * 2 + 40;
      if (plane) { pillarG.remove(plane); plane.geometry.dispose(); plane.material.dispose(); }
      cv = document.createElement('canvas'); cv.width = Math.round(Wd * 2); cv.height = Math.round(Hd * 2);
      tex = new T.CanvasTexture(cv); tex.anisotropy = 8;
      const wA = Wd * DP_W * S.scale, hA = Hd * DP_W * S.scale;
      plane = new T.Mesh(new T.PlaneGeometry(wA, hA), new T.MeshBasicMaterial({ map: tex })); plane.rotation.y = Math.PI;   // (it faces north, out to the Mount)
      plane.position.set(0, 1.0, -0.505); pillarG.add(plane);
      S.geo = { pad, Wd, Hd, wA, hA };
      S.focus = 0; S.done = false;
      S.stats = { t0: A0.t, drops: 0, dips: 0, refills: 0, closes: 0, streams: 0, taps: 0, edge: 0, letters: [] };
      S.brush.n = S.cap; S.stream.on = false;
      paint(); shotFor(0, 0.9);
      const L0 = S.W.letters[0]; const p = toScr(L0.x0 + L0.w / 2, -24); S.brush.x = Math.max(A0.W * 0.35, Math.min(A0.W * 0.75, p.x)); S.brush.y = p.y;
      A0.hint = lv >= 3 ? 'שתי שורות: מלמעלה למטה · ימין: טיפה (החזקה: זרם)' : 'שמאל מוליך את המכחול · ימין: טיפה; החזקה פותחת זרם';
    }
    /** word dp → the tablet's local point (x to the viewer's right; the plane faces north, so world x goes the other way) */
    function wordToWorld(x, y) {
      const G = S.geo, u = (x + G.pad) / G.Wd - 0.5, v = 0.5 - (y + G.pad + 40) / G.Hd;
      const lx = -u * G.wA, ly = 1.0 + v * G.hA;
      return { x: C0.x + lx, y: pillarG.position.y + ly, z: C0.z - 0.51 };
    }
    function toScr(x, y) { const p = wordToWorld(x, y); return A0.scr(p.x, p.y, p.z); }
    function fromScr(sx, sy) {   // the affine inverse of the projection near the focus
      const o = toScr(0, 0), a = toScr(100, 0), b = toScr(0, 100);
      const ax = (a.x - o.x) / 100, ay = (a.y - o.y) / 100, bx = (b.x - o.x) / 100, by = (b.y - o.y) / 100, det = ax * by - bx * ay || 1;
      const dx = sx - o.x, dy = sy - o.y; return { x: (dx * by - dy * bx) / det, y: (ax * dy - ay * dx) / det };
    }
    /** the camera square to the tablet; the focus letter in the middle (level C: the whole word) */
    function shotFor(i, dur) {
      const W = S.W; let cx, cy;
      if (S.lv >= 3) { cx = W.W / 2; cy = W.H / 2; } else { const L = W.letters[i]; cx = L.x0 + L.w / 2; cy = 60; }
      const p = wordToWorld(cx, cy), fov = 15; lens(fov);   // (narrow: the camera stands 2.3 amot off the face, beyond the near plane of 1.5 — at 40° it stood 0.8 off and the tablet was cut away)
      const tn = 2 * Math.tan((fov / 2) * Math.PI / 180);
      if (S.lv >= 3) {
        // (the whole word in the free part of the screen: under the hint (y 140), right of the shelf's corner; a word dp → k screen dp)
        const k = Math.min(1, (A0.H - 150) / (W.H + 30), (A0.W - 320) / (W.W + 30)), D = (A0.H * DP_W * S.scale) / (tn * k);
        const pxA = A0.H / (tn * D), ox = ((300 + A0.W) / 2 - A0.W / 2) / pxA, oy = ((140 + A0.H) / 2 - A0.H / 2) / pxA;   // (amot: the word's centre that far right of and below the screen's)
        const c = [p.x + ox, p.y + oy, p.z];   // (the viewer's right is world −x: the camera moves +x for the word to sit right)
        X.shot([c[0], c[1], c[2] - D], c, dur);
      } else {
        const D = (A0.H * DP_W * S.scale) / tn;
        X.shot([p.x, p.y, p.z - D], [p.x, p.y, p.z], dur);
      }
      S.focus = i;
    }
    // ───── the tablet's face ─────
    function paint() {
      const W = S.W, g = cv.getContext('2d'), G = S.geo, k = 2;
      g.setTransform(k, 0, 0, k, 0, 0);
      g.fillStyle = '#E7DCC6'; g.fillRect(0, 0, G.Wd, G.Hd);
      g.fillStyle = 'rgba(120,100,70,.08)'; for (let i = 0; i < 60; i++) g.fillRect((i * 97) % G.Wd, (i * 53) % G.Hd, 3, 2);
      g.translate(G.pad, G.pad + 40);
      const gw = W.grooveW;
      for (const L of W.letters) for (const s of L.segs) {
        const pts = s.pts; g.lineCap = 'round'; g.lineJoin = 'round';
        g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.lineWidth = gw; g.strokeStyle = '#8C7D64'; g.stroke();
        g.lineWidth = gw * 0.45; g.strokeStyle = '#5E5240'; g.stroke();
        // the wet cells, red
        for (let c = 0; c < s.n; c++) if (s.wet[c]) {
          const a = along(pts, c / s.n), b = along(pts, (c + 1) / s.n); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineWidth = gw * 0.9; g.strokeStyle = '#C0161C'; g.stroke();
        }
      }
      for (const L of W.letters) {
        for (const [node, n] of Object.entries(L.pools)) { if (!n) continue; const q = L.G.nodes[node] || L.G.nodes[(node.split(':')[1] && L.segs.find((s) => s.id === node.split(':')[1]).a) || 't']; if (!q) continue; g.beginPath(); g.arc(L.x0 + q[0], L.y0 + q[1], 4 + n * 2.5, 0, Math.PI * 2); g.fillStyle = '#A80F14'; g.fill(); }
        if (L.done) { g.fillStyle = L.score === 40 ? 'rgba(255,220,120,.18)' : 'rgba(255,255,255,0)'; g.fillRect(L.x0 - 6, L.y0 - 6, L.w + 12, 132); }
      }
      for (const d of W.drips) {
        if (d.gone && d.cleaned === 'into') continue;
        if (d.gone && d.cleaned === 'fresh') continue;
        g.fillStyle = d.gone ? 'rgba(255,250,235,.85)' : d.dry ? '#8E2A22' : '#D0181E';
        g.fillRect(d.x - 3, d.y0, 6, Math.max(2, d.y - d.y0));
        if (!d.gone && !d.dry) { g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(d.x - 1, d.y0, 1.5, Math.max(2, d.y - d.y0)); }
      }
      for (const b of W.beads) if (b.n > 0) { g.beginPath(); g.arc(b.x, b.y, 3 + Math.min(4, b.n), 0, Math.PI * 2); g.fillStyle = '#D0181E'; g.fill(); }
      tex.needsUpdate = true;
    }
    // ───── the hands ─────
    const toolsAt = () => { const y = A0.H - 54; return { bowl: { x: 70, y, r: 38 }, sponge: { x: 160, y, r: 32 }, stone: { x: 236, y, r: 30 } }; };
    function giveDrop() {
      const b = S.brush;
      if (S.refill > 0) { S.queued += 1; return; }
      if (b.n <= 0) { A0.snd('soft'); return; }
      b.n -= 1; S.stats.drops += 1; S.W.act();
      const p = fromScr(b.x, b.y + 10); const r = S.W.drop(p.x, p.y); A0.snd(r.k === 'stone' ? 'drip' : 'drip');
      if (b.n <= 0) { S.stream.on = false; }
    }
    function dip() {
      if (S.brush.n >= S.cap) return; S.stats.dips += 1; S.bowlAnim = 0.5; A0.snd('pour');
      setTimeout(() => { S.brush.n = S.cap; }, 250);
    }
    function refillClean() {
      if (S.brush.n >= S.cap) return; S.refill = 0.4; S.stats.refills += 1; A0.snd('pour');
    }
    function letterEvents() {
      const evs = S.W.events.splice(0);
      let doneAny = null;
      for (const e of evs) {
        if (e.k === 'done') { const L = S.W.letters[e.L]; S.stats.letters.push({ ch: L.ch, score: e.score }); doneAny = L; const p = toScr(L.x0 + L.w / 2, -10); A0.pop(p.x, p.y, e.score === 40 ? '+40' : e.score ? `+${e.score}` : '', e.score === 40 ? '#FFE27A' : '#FFF'); if (e.score === 40) { A0.snd('chime'); refillClean(); } else A0.snd('good'); }
        if (e.k === 'drip') A0.snd('splash');
      }
      if (doneAny && S.lv < 3 && !S.stream.on && !S.stream.held) { const nx = S.W.letters.findIndex((L) => !L.done); if (nx >= 0 && nx !== S.focus) S.glideTo = nx; }
      if (S.W.allDone() && !S.done && !S.W.packets.length) wordDone();
    }
    function wordDone() {
      S.done = true; const tot = S.stats.letters.reduce((n, l) => n + l.score, 0), word = S.rows.join('');
      A0.snd('perfect'); shotWhole();
      const secs = Math.round(A0.t - S.stats.t0);
      S.msg = `${word} · "${TR[word] || ''}" · ${tot} נקודות · ${S.stats.drops} טיפות, ${S.stats.dips} טבילות, ${S.stats.refills} מילויים מאות נקייה · ${secs} שניות`;
      S.log.push(S.msg); A0.hint = S.msg;
      try { X.hit({ x: C0.x, y: pillarG.position.y + 2.2, z: C0.z }, tot >= S.W.letters.length * 40 * 0.8 ? 'gold' : 'good', { text: '' }); } catch (e) { /* */ }
    }
    function shotWhole() { const W = S.W, p = wordToWorld(W.W / 2, W.H / 2), D = (Math.max(S.geo.wA * 1.25 * (A0.H / A0.W), S.geo.hA * 1.3)) / (2 * Math.tan(20 * Math.PI / 180)); X.shot([p.x, p.y, p.z - D], [p.x, p.y, p.z], 0.8); }
    // ───── the menu ─────
    S.log = [];
    const MENU = () => [['1', 'Α Ο Ε'], ['2', 'ΑΛΛΟΓΕΝΗ'], ['3', 'ΜΗΘΕΝΑ'], ['⚙', `מכחול ${S.cap}`], ['⚙', S.closeByTap ? 'זרם: נגיעה סוגרת' : 'זרם: רק בהחזקה'], ['⚙', S.dipTap ? 'טבילה: נגיעה' : 'טבילה: הולכה'], ['⚙', S.broken ? 'Α שבורה' : 'Α ישרה'], ['✓', 'סיום']];
    const menuRect = (i) => ({ x: 8, y: 136 + i * 27, w: 124, h: 25 });   // (a column on the left: the director's HUD holds the top)
    // (while a word is on the tablet the column folds to one button: the shelf holds the bottom-left corner)
    const folded = () => !!S.W && !S.done && !S.menuOpen;
    function menuHit(f) { if (folded()) { const r = menuRect(0); return f.x >= r.x && f.x <= r.x + r.w && f.y >= r.y && f.y <= r.y + r.h ? 99 : -1; } const L = MENU(); for (let i = 0; i < L.length; i++) { const r = menuRect(i); if (f.x >= r.x && f.x <= r.x + r.w && f.y >= r.y && f.y <= r.y + r.h) return i; } return -1; }
    function choose(i) {
      if (i === 99) { S.menuOpen = true; return; }
      S.menuOpen = false;
      if (i === 0) setWord(['ΑΟΕ'], 1);
      if (i === 1) setWord(['ΑΛΛΟ', 'ΓΕΝΗ'], 3);
      if (i === 2) setWord(['ΜΗΘΕΝΑ'], 2);
      if (i === 3) { S.cap = S.cap === 12 ? 6 : 12; S.brush.n = Math.min(S.brush.n, S.cap); }
      if (i === 4) S.closeByTap = !S.closeByTap;
      if (i === 5) S.dipTap = !S.dipTap;
      if (i === 6) { S.broken = !S.broken; if (S.rows) setWord(S.rows, S.lv); }
      if (i === 7) { lens(S.fov0); A0.finish({ stars: 2, share: 1, pts: 0 }); }
    }
    const def = {
      build(A) { A0 = A; S.unlow = lowEye(X); buildPillar(A); A.stand = { ...MK.proto2 }; },
      cam(A) { const y = floorAt(X, C0.x, C0.z); return { eye: [C0.x + 4, y + 3, C0.z - 9], aim: [C0.x, y + 1, C0.z] }; },
      ready(A) { A.hint = 'אבטיפוס 2: בחרו מילה למעלה (1 עד 3); הגדרות להשוואה בשורה השנייה'; },
      claim(f, A) {
        const mi = menuHit(f); if (mi >= 0) { choose(mi); return 'menu'; }
        if (!S.W || S.done || S.menuOpen) { if (S.menuOpen) S.menuOpen = false; return null; }
        const TL = toolsAt();
        for (const [k, t] of Object.entries(TL)) if (Math.hypot(f.x - t.x, f.y - t.y) < t.r + 8) {
          if (k === 'bowl') { if (S.dipTap) dip(); else { S.brush.tool = 'brush'; f.data = { carry: true }; return 'carry'; } }
          S.brush.tool = k === 'bowl' ? 'brush' : k; A0.snd('tool'); return 'tool';
        }
        if (f.x < A.W / 2) { f.data = { bx: S.brush.x, by: S.brush.y }; return 'lead'; }
        // the right hand
        const b = S.brush; S.stats.taps += 1;
        if (b.tool === 'sponge') { const p = fromScr(b.x, b.y); const r = S.W.sponge(p.x, p.y); S.W.act(); A0.snd(r ? 'splash' : 'soft'); return 'tool'; }
        if (b.tool === 'stone') { const p = fromScr(b.x, b.y); S.W.rub(p.x, p.y); S.W.act(); A0.snd('grind'); return 'tool'; }
        if (S.stream.on && S.closeByTap) { S.stream.on = false; S.stats.closes += 1; A0.snd('tap'); return 'close'; }   // (a control only: no drop)
        giveDrop(); S.stream.armT = A.t; S.stream.held = true; S.stream.t = 0;
        return 'brush';
      },
      move(f, A) {
        if (f.role === 'lead' || f.role === 'carry') {
          const b = S.brush; b.x = Math.max(16, Math.min(A.W - 16, f.data.bx + (f.x - f.x0))); b.y = Math.max(100, Math.min(A.H - 110, f.data.by + (f.y - f.y0)));
          if (f.role === 'carry') { b.y = Math.min(A.H - 30, f.data.by + (f.y - f.y0)); }
        }
      },
      up(f, A) {
        if (f.role === 'brush') { S.stream.held = false; if (!S.closeByTap) S.stream.on = false; }
        if (f.role === 'carry') { const t = toolsAt().bowl; if (Math.hypot(S.brush.x - t.x, S.brush.y - t.y) < 60) dip(); S.brush.y = Math.min(S.brush.y, A.H - 110); }
      },
      frame(dt, A) {
        if (!S.W) return;
        const st = S.stream;
        if (st.held && !st.on && st.armT != null && A.t - st.armT >= 0.4 && S.brush.tool === 'brush') { st.on = true; st.t = 2 / 3 - 0.4; S.stats.streams += 1; }
        if (st.on) { st.t += dt; if (st.t >= 2 / 3) { st.t -= 2 / 3; giveDrop(); } }
        if (S.refill > 0) { S.refill -= dt; S.brush.n = Math.min(S.cap, S.brush.n + Math.ceil(S.cap * dt / 0.4)); if (S.refill <= 0) { S.refill = 0; S.brush.n = S.cap; while (S.queued > 0) { S.queued--; giveDrop(); } } }
        if (S.bowlAnim > 0) S.bowlAnim -= dt;
        S.W.step(dt); letterEvents(); paint();
        // the glide: a finished letter, or the brush at the screen's edge (48 dp); never while the right hand touches or a stream runs
        if (S.lv < 3 && !st.held && !st.on && !S.glideBusy) {
          let to = null;
          if (S.glideTo != null) { to = S.glideTo; S.glideTo = null; }
          else if (S.brush.x > A.W - 48 - 16 && S.focus < S.W.letters.length - 1) { to = S.focus + 1; S.stats.edge += 1; }   // (Greek runs left to right: the screen's right edge = further on)
          else if (S.brush.x < 48 + 16 && S.focus > 0) { to = S.focus - 1; S.stats.edge += 1; }
          if (to != null) { S.glideBusy = true; shotFor(to, 0.6); if (S.brush.x < 80) S.brush.x = 120; if (S.brush.x > A.W - 80) S.brush.x = A.W - 120; setTimeout(() => { S.glideBusy = false; }, 650); }
        }
      },
      draw(g, A) {
        if (folded()) { const r = menuRect(0); A.rr(r.x, r.y, r.w, r.h, 10, 'rgba(30,20,10,.62)', 'rgba(255,235,190,.6)', 2); A.text('☰ תפריט', r.x + r.w / 2, r.y + r.h / 2 + 1, { px: 12, stroke: false }); }
        else { const L = MENU(); for (let i = 0; i < L.length; i++) { const r = menuRect(i); A.rr(r.x, r.y, r.w, r.h, 10, 'rgba(30,20,10,.62)', 'rgba(255,235,190,.6)', 2); A.text(L[i][0] + ' ' + L[i][1], r.x + r.w / 2, r.y + r.h / 2 + 1, { px: 12, stroke: false }); } }
        if (!S.W || S.menuOpen) return;
        if (S.done && S.msg) { const w = Math.min(A.W - 30, 620); A.rr(A.W / 2 - w / 2, A.H * 0.18, w, 48, 14, 'rgba(25,16,6,.8)'); A.text(TR[S.rows.join('')] || '', A.W / 2, A.H * 0.18 + 24, { px: 22 }); }
        // the shelf: the bowl, the sponge, the rubbing stone
        const TL = toolsAt(); A.rr(10, A.H - 100, 280, 92, 16, 'rgba(60,44,26,.55)');
        A.disc(TL.bowl.x, TL.bowl.y, TL.bowl.r, '#6B4A2E', '#2A1A0E', 3); A.disc(TL.bowl.x, TL.bowl.y - 4, TL.bowl.r - 9, '#B5121A');
        A.disc(TL.sponge.x, TL.sponge.y, TL.sponge.r, S.brush.tool === 'sponge' ? '#F3E29A' : '#D9C67A', '#5A4A1A', S.brush.tool === 'sponge' ? 5 : 2);
        A.rr(TL.stone.x - 26, TL.stone.y - 18, 52, 36, 8, S.brush.tool === 'stone' ? '#E8E2D4' : '#BDB6A6', '#4A443A', S.brush.tool === 'stone' ? 5 : 2);
        // the brush (or the tool in the hand) at its place; its tip pales with three drops left
        const b = S.brush; let bx = b.x, by = b.y;
        if (S.bowlAnim > 0) { const k = Math.sin((1 - S.bowlAnim / 0.5) * Math.PI); bx += (TL.bowl.x - bx) * k; by += (TL.bowl.y - by) * k; }
        if (b.tool === 'brush') {
          A.seg({ x: bx + 6, y: by - 70 }, { x: bx, y: by - 14 }, '#7A5230', 7); A.seg({ x: bx, y: by - 16 }, { x: bx, y: by - 2 }, '#3A2A1A', 9);
          const red = b.n > 3 ? '#C0161C' : b.n > 0 ? '#D9888A' : '#CFC4B0'; A.disc(bx, by, 6 + Math.min(4, b.n / 3), red, '#4A1010', 1.5);
          if (S.queued > 0 || (S.stream.on && S.stream.t > 0.3)) A.disc(bx, by + 8, 4, '#D0181E');
          if (S.refill > 0) { A.text('🥣', bx + 30, by - 10, { px: 26, stroke: false }); }
        } else if (b.tool === 'sponge') A.disc(bx, by, 16, '#F3E29A', '#5A4A1A', 2);
        else A.rr(bx - 16, by - 11, 32, 22, 6, '#E8E2D4', '#4A443A', 2);
        if (S.stream.on) A.text('זרם', A.W - 70, A.H - 60, { px: 16 });
      },
      at() { return { x: C0.x, y: (pillarG ? pillarG.position.y : 0) + 2.2, z: C0.z }; },
      dispose() { try { lens(S.fov0); } catch (e) { /* */ } try { if (S.unlow) S.unlow(); } catch (e) { /* */ } },
      dbg: () => ({ st: S.rows && S.rows.join('/'), focus: S.focus, brush: { ...S.brush }, stream: S.stream.on, done: S.done, letters: S.W ? S.W.letters.map((L) => `${L.ch}${L.done ? L.score : '·' + L.missing}`).join(' ') : '', log: S.log.slice(), stats: S.stats }),
    };
    const act = act3d(m, X, def);
    act.probe145 = () => ({ S, choose, toScr, fromScr, giveDrop });
    return act;
  },
};
