/* ── build 157 ── h157/act-olah.js — the day's work card "עולת נדבה" (rules: m-olah.js; card v3, tools 9.2/9.2). Seven beats, each
 * with its own fixed camera, one after the other in the world:
 *  1. THE INSPECTION at Nikanor's gate: the owner and his lamb. LEFT drag = turn the lamb; RIGHT = the torch close to it: where a
 *     blemish is, close light MAGNIFIES it (a round lens with the detail). Tap the blemish (or "בעל מום") / "תמים". First card ever =
 *     the demo: the memune shows a whole ear (the next owner's lamb), the child finds the notched ear, the owner brings a second lamb.
 *  2. SEMICHA: both thumbs on the lamb's head (two gold rings), held together — the kiyor's lock.
 *  3. THE NORTH: drag the owner and his lamb (drawn 72 dp up) to the rings in the north; elsewhere the memune stops and shows.
 *  4. THE VESSEL: drag the מזרק to the ring. The blood: the helper behind a linen screen, 3 s, no score.
 *  5. SALTING on the kevesh: drag the thumb over the four linen-wrapped parts; white grains fall where it passes; a full one glints.
 *  6. ON THE PYRE: each part to where the child's own pyre burns strong (its flames tall where the air flowed); a choked pyre smokes.
 *  7. THE END: the owner bows and leaves happy. */
import { mumPic } from '../olam/tnu-mum.js';   // ── tzevet-10 ──
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-7 ──
import { share } from '../olam/tnu-ezrach.js';   // ── tzevet-8 ──
import { tableMesh, linenScreen } from '../olam/tnu-props.js';
import { OR } from '../olam/tnu-or.js';   // ── tzevet-10 ──
import { makeOlah, MUMIM, OLAH, RINGS } from './m-olah.js';
import { MAR } from './m-maaracha.js';
import { act3d } from '../h139/act3d.js';
import { SB, FL, TOP, kohenMesh, lambMesh, torchMesh, onStand, flick, cardN, midSave, midGet, finishAct, lift, sideOf, CAP, quiet } from './kit157.js';
import { TITLES } from './plan157.js';
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-3 ──
import { olahOwner } from '../h158/yad158.js';   // ── bamai-3 ──

const O = SB.olah, U = 0.55, P = SB.maaracha;
export const OLAH_ACT = {
  icon: '🐑', title: TITLES.olah,
  walkLine: () => `${TITLES.olah} · בעל הקרבן מחכה בשער ניקנור`,
  stand() { const s = O.gate.stand; return { x: s.x, z: s.z, face: [O.gate.x, O.gate.z] }; },
  prepare() {},
  make(m, X) {
    const link = X.M.link ? X.M.link() : {};
    const C = makeOlah({ n: cardN(X), link });
    { const d = midGet({ X }, 'olah'); if (d) C.restore(d); }
    let owner = null, lamb = null, lamb2 = null, torch = null, screen = null, parts = [], ev = 0, drag = null, tor = null, phaseCam = '', blood = 0, demoT = 0, leaving = 0, men9 = null;
    const lambAt = { x: O.gate.x, z: O.gate.z + 1.2 };
    const def = {
      build(A) { A.hintY = 52;
        A.model = C;
        owner = kohenMesh(A, { robe: '#8A6A4A' }); owner.position.set(lambAt.x + 1.5, FL, lambAt.z + 1.6); owner.rotation.y = -Math.PI / 2;
        lamb = lambMesh(A, { old: true }); lamb.position.set(lambAt.x, FL, lambAt.z); lamb.rotation.y = Math.PI;
        lamb2 = lambMesh(A); lamb2.position.set(lambAt.x + 3, FL, lambAt.z + 4); lamb2.visible = false;
        torch = torchMesh(A, { i: 22, dist: 9 }); torch.position.set(lambAt.x - 2.7, FL, lambAt.z - 1.3); onStand(A, torch);
        screen = A.box(4, 3, 0.1, A.mat('#F2EEE2', { transparent: true, opacity: 0.92 }), RINGS.x, FL + 1.5, RINGS.z + 2); if (OR) { A.G.remove(screen); screen = linenScreen(A.T, 4, 3.4); screen.position.set(RINGS.x, FL, RINGS.z + 2); A.G.add(screen); } screen.visible = false;
        for (let i = 0; i < OLAH.PARTS; i++) { const b = A.box(0.9, 0.45, 0.6, A.mat('#B8A390', { emissive: '#FFFFFF', emissiveIntensity: 0 })); b.position.set(O.salt.x - 1.5 + i, FL + 3.6 + i * 0.05, O.salt.z); b.visible = false; if (TNUOT) { const q = share(i % 6); q.position.copy(b.position); q.visible = false; q.rotation.y = 0.5 * Math.sin(i * 2.1); q.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.userData.c0 = o.material.color.clone(); } }); q.material = b.material; A.G.remove(b); A.G.add(q); parts.push(q); } else parts.push(b); }   // ── tzevet-8 ── (the shares themselves, whitened by the salt)
        A.stand = { x: O.gate.stand.x, z: O.gate.stand.z };
        quiet(true, { x0: -70, x1: 0, z0: -55, z1: 50 }, 0.15);
        shapeLamb(); if (GOVA1) men9 = olahOwner(A, owner, C, lambAt);   // ── bamai-3 ──
      },
      cam() { return { eye: O.gate.cam.eye, aim: O.gate.cam.aim }; },
      ready(A) {
        A.hint = 'שמאל: מסובבים את הכבש. ימין: מקרבים את האבוקה. מום נראה בבירור באור קרוב';
        if (C.lambs[0] && C.lambs[0].demo) { demoT = 3; lamb2.visible = true; try { X.line('הממונה: "ראה, כך נראית אוזן שלמה" — עכשיו בדקו את הכבש שלכם', 3200); } catch (e) { /* */ } }
      },
      claim(f, A) {
        if (C.done) return null;
        if (C.phase === 'inspect') {
          const b = btns(A);
          if (Math.hypot(f.x - b.tamim.x, f.y - b.tamim.y) < 48) { verdict(A, 'tamim'); return null; }
          if (Math.hypot(f.x - b.mum.x, f.y - b.mum.y) < 48) { verdict(A, 'mum'); return null; }
          return f.x < A.W * 0.4 ? 'turn' : 'torch';
        }
        if (C.phase === 'semicha') { const r = sideOf(A, f, headScr(A).x, 'thL', 'thR'); if (r) { f.role = r; semi(f, A, true); } return r; }
        if (C.phase === 'north' || C.phase === 'mezrak' || C.phase === 'pyre') { drag = { x: f.x, y: f.y - lift(f.y) }; return 'drag'; }
        if (C.phase === 'salt') return 'salt';
        return null;
      },
      move(f, A) {
        if (f.role === 'turn') { C.turn((f.x - (f.data || f.x0)) / 90); f.data = f.x; }
        if (f.role === 'torch') tor = { x: f.x, y: f.y };
        if (f.role === 'thL' || f.role === 'thR') semi(f, A, true);
        if (f.role === 'drag') drag = { x: f.x, y: f.y - lift(f.y) };
        if (f.role === 'salt') { const last = f.data || { x: f.x0, y: f.y0 }; const d = Math.hypot(f.x - last.x, f.y - last.y); f.data = { x: f.x, y: f.y }; const i = partAt(A, f.x, f.y); if (i >= 0) C.scatter(i, d / 110); }
      },
      up(f, A) {
        if (f.role === 'torch') { const tap = A.t - f.t0 < 0.3 && Math.hypot(f.x - f.x0, f.y - f.y0) < 14; if (tap && C.seen) verdict(A, 'mum'); tor = null; }
        if (f.role === 'thL' || f.role === 'thR') semi(f, A, false);
        if (f.role === 'drag') {
          const at = drag; drag = null; if (!at) return;
          if (C.phase === 'north') { const p = A.onPlane(at.x, at.y, { x: 0, y: FL, z: 0 }); if (p) { const r = C.lead(p.x, p.z); if (r === 'stop') A.pop(f.x, f.y - 90, 'הממונה: עולה נשחטת בצפון! ראו את הטבעות', '#FFC0A0'); } }
          else if (C.phase === 'mezrak') { const p = A.onPlane(at.x, at.y, { x: 0, y: FL, z: 0 }); if (p) { const r = C.mezrak(p.x, p.z); if (r === 'stop') A.pop(f.x, f.y - 90, 'כלי השרת — בצפון, ליד הטבעת', '#FFC0A0'); } }
          else if (C.phase === 'pyre') { const p = A.onPlane(at.x, at.y, { x: 0, y: TOP + 0.6, z: 0 }); const i = C.placed.length; if (p && Math.max(Math.abs(p.x - P.x), Math.abs(p.z - P.z)) > 3.6) A.pop(f.x, f.y - 90, 'אל תוך האש של המערכה', '#DDE6FF'); else if (p) { const x = (p.z - P.z) / U + MAR.BED / 2; C.put(i, x); } }
        }
      },
      frame(dt, A) {
        flick(torch, A.t); if (men9) men9(dt);
        if (demoT > 0) { demoT -= dt; if (demoT <= 0) lamb2.visible = false; }
        if (C.phase === 'inspect') { lamb.rotation.y = Math.PI + C.yaw; if (tor) { const uv = uvOf(A, tor); C.shine(uv.u, uv.v, dt); torch.position.set(lambAt.x - 2.5, FL + 0.2, lambAt.z - 1.1); } }
        if (C.phase === 'semicha') { const e = Math.atan2(Math.sin(Math.PI - lamb.rotation.y), Math.cos(Math.PI - lamb.rotation.y)); lamb.rotation.y += e * Math.min(1, dt * 5); for (const f of A.F.values()) if (f.role === 'thL' || f.role === 'thR') semi(f, A, true); C.step(dt); }   // (the lamb turns back with his head to the owner's hands: the rings stood on his tail)
        // rule 67 r1 (ChatGPT): the salt is SEEN on each part — its colour goes white as the salt covers it, a full one glitters once
        if (C.phase === 'salt') for (let i = 0; i < OLAH.PARTS; i++) { const mt = parts[i].material, u = Math.min(1, C.salt[i]); mt.color.setRGB(0.72 + 0.28 * u, 0.64 + 0.36 * u, 0.56 + 0.44 * u); if (TNUOT) parts[i].traverse((o) => { if (o.userData.c0) o.material.color.copy(o.userData.c0).lerp(mt.color, 0.62 * u); }); mt.emissiveIntensity = u >= 1 ? 0.25 + 0.15 * Math.sin(A.t * 8 + i) : 0; if (u >= 1 && !parts[i].userData.gl) { parts[i].userData.gl = 1; try { X.sparks(parts[i].position.x, parts[i].position.y + 0.4, parts[i].position.z, 10); X.play('xpTick', { n: 3 + i }); } catch (e) { /* */ } } }
        if (C.phase === 'blood') { blood -= dt; screen.visible = blood > 0; if (blood <= 0) C.bloodDone(); }
        if (leaving > 0) { leaving -= dt; if (TNUOT) { owner.userData.own7 = true; const go = leaving < 1.9; owner.userData.dmutAct = go ? null : 'greet'; if (go) { owner.rotation.y += (Math.PI / 2 - owner.rotation.y) * Math.min(1, dt * 7); owner.position.x += dt * 2.4; } } else owner.position.x += dt * 4; }
        camFor(A);
        for (; ev < C.events.length; ev++) {
          const e = C.events[ev];
          if (e.k === 'magnify') { A.snd('find'); A.buzz(12); }
          if (e.k === 'checked') { const q = tor || { x: A.W / 2, y: A.H / 2 }; A.pop(q.x, q.y - 40, '✓ נבדק', '#FFFFFF'); }
          if (e.k === 'owner-back') { try { X.line(e.demo ? 'נכון! "נפגמה אזנו מן הסחוס" — בעל מום. בעל הקרבן הולך ומביא כבש אחר' : 'בעל מום. בעל הקרבן מביא כבש אחר', 2600); } catch (er) { /* */ } shapeLamb(); }
          if (e.k === 'show') { try { X.line('הממונה עוצר: ' + MUMIM[e.mum].name + ' — ראו באור', 2600); } catch (er) { /* */ } }
          if (e.k === 'again') A.pop(A.W / 2, 220, 'בדקו שוב: אין כאן מום', '#DDE6FF');
          if (e.k === 'phase') onPhase(A, e.phase);
          if (e.k === 'glint') { const s = A.scr(parts[e.i].position); A.pop(s.x, s.y - 20, '✦', '#FFFFFF'); A.snd('chime'); }
          if (e.k === 'take') { const b = parts[e.i]; if (b) { b.visible = true; b.position.set(P.x - 0.4, TOP + 1, P.z + (e.x - MAR.BED / 2) * U); if (e.smoke) try { X.dust(b.position.x, TOP + 1.5, b.position.z, 8, 1.5); } catch (er) { /* */ } setTimeout(() => { try { b.material = A.mat('#C85A2A', { emissive: '#FF4A00', emissiveIntensity: 0.6 }); X.sparks(b.position.x, TOP + 1.4, b.position.z, 8); } catch (er) { /* */ } }, e.after * 1000); } }
          if (e.k === 'owner-leaves') { leaving = 3; try { X.line('בעל הקרבן משתחווה ויוצא שמח', 2600); } catch (er) { /* */ } setTimeout(() => { const r = C.result(); finishAct(A, r, r.out, 'קרבן לרצון'); }, 1800); }
        }
        A.drain(C, () => A.at());
      },
      draw(g, A) {
        const step = ['inspect', 'semicha', 'north', 'mezrak', 'blood', 'salt', 'pyre', 'end'].indexOf(C.phase) + 1;
        A.text(`${TITLES.olah} · שלב ${Math.min(7, step)} מתוך 7`, A.W / 2, CAP, { px: 15 });
        if (C.phase === 'inspect') {
          const b = btns(A); if (!A.F.size && !C.seen) { const o = headUV(A); A.hand(o.x, o.y); }
          A.button(b.tamim.x, b.tamim.y, 40, '✓', { label: 'תמים' }); A.button(b.mum.x, b.mum.y, 40, '✗', { label: 'בעל מום' });
          if (tor) {
            const near = C.seen && magnifyNear(A);
            A.disc(tor.x, tor.y, 46, 'rgba(255,220,150,.16)', 'rgba(255,233,160,.9)', 3);
            const mx = tor.x < A.W * 0.55 ? Math.min(A.W - 230, tor.x + 170) : tor.x - 170, my = 205, d1 = tor.x < A.W * 0.55 ? 1 : -1;   // (the big ear beside the head, never under the finger or the bars)
            if (near && mumPic(A, mx, my, 60, lensIcon(), true)) { A.text(MUMIM[C.cur().mum].name, mx, my + 78, { px: 14, c: '#FFE9A0' }); const sx = mx + d1 * 126; mumPic(A, sx, my, 46, lensIcon(), false, '#9FD08A'); A.text('כך נראה שלם', sx, my + 62, { px: 13, c: '#CFF0C0' }); }   // ── tzevet-10 ──
            else if (near) {
              A.disc(tor.x, tor.y - 90, 52, 'rgba(240,226,200,.95)', '#FFD24A', 4); A.text(lensIcon(), tor.x, tor.y - 92, { px: 40, stroke: false }); A.text(MUMIM[C.cur().mum].name, tor.x, tor.y - 150, { px: 14, c: '#FFE9A0' });
              A.seg({ x: tor.x + 14, y: tor.y - 112 }, { x: tor.x + 30, y: tor.y - 96 }, '#E03A2A', 5);   // the flaw marked on the lens
              // rule 67 r1 (Gemini: Papers, Please): the whole one beside it, so the eye compares and does not guess
              const sx = tor.x < A.W / 2 ? tor.x + 120 : tor.x - 120; A.disc(sx, tor.y - 90, 40, 'rgba(240,236,220,.9)', '#9FD08A', 3); A.text(lensIcon(), sx, tor.y - 92, { px: 30, stroke: false }); A.text('כך נראה שלם', sx, tor.y - 140, { px: 13, c: '#CFF0C0' });
            }
          }
        }
        if (C.phase === 'semicha') { const H = headScr(A); for (const [s, dx] of [['L', -40], ['R', 40]]) A.disc(H.x + dx, H.y, OLAH.LOCK, C.lock[s] ? 'rgba(255,210,90,.4)' : 'rgba(255,233,160,.12)', '#FFD24A', 3); A.text('שני האגודלים על ראש הכבש, יחד', H.x, H.y + 70, { px: 14 }); }
        if (C.phase === 'north') { ringsMark(A); dragIcon(A, '🐑'); }
        if (C.phase === 'mezrak') { ringsMark(A); dragIcon(A, '🏺'); }
        if (C.phase === 'salt') for (let i = 0; i < OLAH.PARTS; i++) { const s = A.scr(parts[i].position); A.rr(s.x - 26, s.y - 34, 52, 6, 3, 'rgba(30,20,10,.5)'); A.rr(s.x - 26, s.y - 34, 52 * C.salt[i], 6, 3, '#FFFFFF'); }
        if (C.phase === 'pyre') { for (const sp of C.spots) { const s = A.scr(P.x, TOP + 0.8, P.z + (sp.x - MAR.BED / 2) * U); A.text(sp.heat >= 0.9 ? '🔥' : sp.heat >= 0.5 ? '🕯' : '💨', s.x, s.y - 10 * sp.heat, { px: 18 + 14 * sp.heat, stroke: false }); } dragIcon(A, '⬜'); A.text(`חלקים על האש: ${C.placed.length} מתוך ${OLAH.PARTS}`, A.W / 2, 128, { px: 14 }); }
      },
      at() { return C.phase === 'pyre' || C.phase === 'end' ? { x: P.x, y: TOP + 2, z: P.z } : C.phase === 'salt' ? { x: O.salt.x, y: FL + 5, z: O.salt.z } : C.phase === 'north' || C.phase === 'mezrak' || C.phase === 'blood' ? { x: RINGS.x, y: FL + 2, z: RINGS.z } : { x: lambAt.x, y: FL + 2.5, z: lambAt.z }; },
      dispose() { quiet(false); },
      dbg() { return { phase: C.phase, lamb: C.lamb, mum: C.cur() && C.cur().mum, yaw: +C.yaw.toFixed(2), seen: C.seen, pts: C.pts, max: C.max, stops: C.stops, salt: C.salt, placed: C.placed.length, done: C.done }; },
    };
    function btns(A) { return { tamim: { x: A.W - 190, y: A.H - 66 }, mum: { x: A.W - 80, y: A.H - 66 } }; }
    function verdict(A, say) { const r = C.verdict(say); A.snd(r === 'right' ? 'chime' : 'ui'); if (r === 'right') midSave(A, 'olah', C.snapshot()); }
    function shapeLamb() { const c = C.cur(); if (!c || !lamb) return; const ears = lamb.userData.ears; ears[0].scale.set(1, 1, c.mum === 'ozen' ? 0.55 : 1); lamb.rotation.y = Math.PI; }
    function boxScr(A) { const a = A.scr(lambAt.x - 1.2, FL + 2, lambAt.z), b = A.scr(lambAt.x + 1.4, FL + 0.2, lambAt.z); return { x0: Math.min(a.x, b.x) - 30, x1: Math.max(a.x, b.x) + 30, y0: Math.min(a.y, b.y) - 20, y1: Math.max(a.y, b.y) + 10 }; }
    function uvOf(A, p) { const B = boxScr(A); const o = headUV(A); return { u: o.u + (p.x - o.x) / Math.max(1, B.x1 - B.x0), v: o.v + (p.y - o.y) / Math.max(1, B.y1 - B.y0) }; }
    /** where the lamb's head is on the screen now, and its (u, v) in the rules: the mark follows the head (it stood on the tail's side) */
    function headUV(A) { const c = C.cur(), at = c && c.mum ? MUMIM[c.mum].at : { u: 0.78, v: 0.3 }, q = new A.T.Vector3(); try { lamb.userData.head.getWorldPosition(q); } catch (e) { q.set(lambAt.x - 1.05, FL + 1.4, lambAt.z); } const s = A.scr(q.x, q.y + (c && c.mum === 'ozen' ? 0.22 : 0), q.z); return { u: at.u, v: at.v, x: s.x, y: s.y }; }
    function magnifyNear(A) { const c = C.cur(); if (!c || !c.mum || !tor) return false; const m = MUMIM[c.mum].at, uv = uvOf(A, tor); return Math.hypot(uv.u - m.u, uv.v - m.v) < OLAH.NEAR * 1.6; }
    function lensIcon() { const c = C.cur(); return c && c.mum === 'ein' ? '👁' : c && c.mum === 'safa' ? '👄' : '👂'; }
    function headScr(A) { return A.scr(lambAt.x - 1.05, FL + 1.4, lambAt.z); }
    function semi(f, A, on) { const H = headScr(A), side = f.role.slice(-1), t = { x: H.x + (side === 'L' ? -40 : 40), y: H.y }; C.thumb(side, on, Math.min(Math.hypot(f.x - t.x, f.y - t.y), 0.55 * Math.hypot(f.x - H.x, f.y - H.y))); if (on && C.lock[side]) A.buzz(8); }
    function ringsMark(A) { const s = A.scr(RINGS.x, FL + 0.2, RINGS.z); A.disc(s.x, s.y, 30, 'rgba(255,210,90,.18)', '#FFD24A', 3); A.text('הטבעות · צפון', s.x, s.y + 44, { px: 13 }); }
    function dragIcon(A, ic) { if (drag) A.text(ic, drag.x, drag.y, { px: 40, stroke: false }); else { const R = A.right(); A.text(ic, R.x, R.y, { px: 40, stroke: false }); A.hand(R.x, R.y); } }
    function partAt(A, x, y) { let b = -1, bd = 62; for (let i = 0; i < parts.length; i++) { const s = A.scr(parts[i].position); const d = Math.min(Math.hypot(x - s.x, y - s.y), Math.hypot(x - s.x, y - 30 - s.y)) + (C.salt[i] >= 1 ? 30 : 0); if (d < bd) { bd = d; b = i; } } return b; }
    function onPhase(A, ph) {
      if (ph === 'semicha') A.hint = 'תמים! סמיכה: שני האגודלים על ראש הכבש';
      if (ph === 'north') { A.hint = 'גררו את בעל הקרבן והכבש אל הטבעות שבצפון'; midSave(A, 'olah', C.snapshot()); }
      if (ph === 'mezrak') { A.hint = 'הניחו את המזרק — כלי השרת — בצפון, ליד הטבעת'; owner.position.set(RINGS.x + 2, FL, RINGS.z + 2); lamb.position.set(RINGS.x + 0.5, FL, RINGS.z + 1); torch.position.set(RINGS.x + 3, FL, RINGS.z - 1); }
      if (ph === 'blood') { blood = 3; A.hint = 'עוזר ההר עושה את עבודת הדם מאחורי מסך הפשתן'; }
      if (ph === 'salt') { A.hint = 'מולחים על הכבש: גררו את האגודל על כל חלק עד שהוא לבן'; lamb.visible = false; for (const p of parts) p.visible = true; midSave(A, 'olah', C.snapshot()); }
      if (ph === 'pyre') { A.hint = 'כל חלק אל המקום שבו האש של המערכה שלכם חזקה'; for (const p of parts) p.visible = false; midSave(A, 'olah', C.snapshot()); }
    }
    function camFor(A) {
      const ph = C.phase === 'inspect' || C.phase === 'semicha' ? 'gate' : C.phase === 'north' || C.phase === 'mezrak' || C.phase === 'blood' ? 'rings' : C.phase === 'salt' ? 'salt' : 'pyre';
      if (ph === phaseCam) return; phaseCam = ph; const c = O[ph].cam; try { X.shot(c.eye, c.aim, 1.0); } catch (e) { /* */ } void A;
    }
    const act = act3d(m, X, def);
    act.bot = () => ({ C, uv: (u, v) => { const A = act.probe(), B = boxScr(A); const o = headUV(A); return { x: o.x + (u - o.u) * (B.x1 - B.x0), y: o.y + (v - o.v) * (B.y1 - B.y0) }; }, head: () => headScr(act.probe()) });
    return act;
  },
};
