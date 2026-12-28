/* ── build 158 ── h158/act-mincha.js — the work card "מנחת נדבה" (rules and the card written out: m-mincha.js).
 *  1. WHICH: the owner sets his vessel on the table (level A the card names it). Five buttons with their names; the lens over the vessel
 *     shows its depth and the dough.
 *  2. OIL AND FRANKINCENSE: drag the oil jug over the flour; drag the frankincense to ONE SIDE of it (a gold half-ring shows the side).
 *  3. THE KEMITZA: RIGHT drags the hand down into the flour; in the lens the spoon with three thin lines (חסר / קומץ / יתר), the flour
 *     rising, the middle line gold when on it; a rising tone and a buzz growing near the full, one click on it. Release. Over = the excess
 *     falls from the sides and a SWIPE across the spoon levels it; under = a hollow, again.
 *  4. GATHER the frankincense: five grains dragged onto the kometz; then drag it to the pyre: a straight white smoke, "ריח ניחוח".
 *  5. THE REMAINDER: drag the tray to the kohanim in the court. */
import { makeMincha, MINCHOT, MKEYS, MN } from './m-mincha.js';
import { act3d } from '../h139/act3d.js';
import { S2, SB, FL, TOP, kohenMesh, visitOf, midSave, midGet, finishAct, quiet, lift } from './kit158.js';
import { TITLES } from './plan158.js';
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-3 ──
import { minchaMen } from '../h159/yad159b.js';   // ── bamai-3 ──
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-8 ──
import { tableMesh, panMesh, bowlMesh, mound } from '../olam/tnu-props.js';
import { palm } from '../olam/tnu-pic.js';

const TB = S2.card.table, PY = SB.maaracha;
/** ── 27.12, the testers ── the handful as a hand sees it: the palm fills with flour, and one tall scale of three parts beside it says where to stop */
function handful(A, L, d, zone) {
  const g = A.g, x = L.x - 14, y = L.y, k = Math.min(1, d / MN.MID), over = Math.max(0, (d - MN.MID - MN.BAND) / (1 - MN.MID - MN.BAND));
  palm(A, x, y + 4, 36, 1);
  if (d > 0.02) { const w = (12 + 24 * k) * (1 + 0.35 * over), h = (5 + 17 * k) * (1 + 0.9 * over); g.save(); g.fillStyle = zone === 'more' ? '#FFF2CC' : '#F6EFDD'; g.strokeStyle = 'rgba(150,120,70,.55)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - w, y + 18); g.quadraticCurveTo(x - w * 0.5, y + 18 - h * 1.7, x, y + 18 - h * 1.8); g.quadraticCurveTo(x + w * 0.5, y + 18 - h * 1.7, x + w, y + 18); g.quadraticCurveTo(x, y + 28, x - w, y + 18); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  const lo = MN.MID - MN.BAND, hi = MN.MID + MN.BAND, u = d < lo ? 0.38 * d / lo : d <= hi ? 0.38 + 0.24 * (d - lo) / (hi - lo) : 0.62 + 0.38 * Math.min(1, (d - hi) / (1 - hi)), bx = L.x + 96, bh = 148, y0 = y + bh / 2, Y = (v) => y0 - bh * v;
  for (const [a, b, c, s, on] of [[0, 0.38, '#8FA6C4', 'חסר', zone === 'less'], [0.38, 0.62, '#FFD24A', 'קומץ', zone === 'kometz'], [0.62, 1, '#E08A5A', 'יתר', zone === 'more']]) { A.rr(bx, Y(b) + 1, 24, bh * (b - a) - 2, 6, c, on ? '#FFFFFF' : 'rgba(40,26,10,.6)', on ? 4 : 1.5); A.text(s, bx + 54, Y((a + b) / 2), { px: on ? 18 : 14, c: on ? '#FFE9A0' : '#FFF6E0' }); }
  A.seg({ x: bx - 10, y: Y(u) }, { x: bx + 34, y: Y(u) }, '#FFFFFF', 5);
}
export const MINCHA_ACT = {
  icon: '🌾', title: TITLES.mincha,
  walkLine: () => `${TITLES.mincha} · אין דם — קמיצה`,
  stand() { return { x: TB.x - 4, z: TB.z + 4, face: [TB.x, TB.z] }; },
  prepare() {},
  make(m, X) {
    const lv = m.lv | 0 || 1;
    const C = makeMincha({ lv, n: visitOf(X, 'mincha') });
    { const d = midGet({ X }, 'mincha'); if (d) C.restore(d); }
    let ev = 0, vessel = null, flour = null, drag = null, held = null, phaseCam = '', smoke = 0, kohanim = [], owner = null, lastTone = -1, tray = null, men9 = null, grainsLeft = MN.GRAINS;
    const V = C.V;
    const def = {
      build(A) { A.hintY = 52;
        A.model = C; const T = A.T;
        if (TNUOT) { const t = tableMesh(T, GOVA1 ? 6.8 : 7.4, GOVA1 ? 2.9 : 4, 1.0, true); t.position.set(TB.x, FL, TB.z); A.G.add(t); } else   // ── tzevet-8 ── (a marble table on its legs; Shekalim 6:4)
        A.box(9, 0.2, 5, A.mat('#7A5A3A'), TB.x, FL + 0.9, TB.z);
        const deep = { machavat: 0.25, marcheshet: 0.9, solet: 0.6, challot: 0.35, rekikim: 0.25 }[C.kind];
        vessel = new T.Mesh(new T.CylinderGeometry(1.4, 1.2, deep, 20, 1, true), A.mat(C.kind === 'solet' ? '#C9A43A' : '#3A3A3A', { side: T.DoubleSide, metalness: 0.5 })); vessel.position.set(TB.x, FL + 1 + deep / 2, TB.z); A.G.add(vessel);
        if (TNUOT) { A.G.remove(vessel); vessel = C.kind === 'solet' ? bowlMesh(T, 1.35, 0.75, '#D8DEE6') : panMesh(T, 1.4, deep); vessel.position.set(TB.x, FL + 1, TB.z); A.G.add(vessel); }
        flour = new T.Mesh(new T.CylinderGeometry(1.3, 1.2, 0.2, 20), A.mat(C.kind === 'challot' || C.kind === 'rekikim' ? '#D9B37A' : '#F2EBD8')); flour.position.set(TB.x, FL + 1 + deep - 0.12, TB.z); A.G.add(flour);
        if (TNUOT) { const cake = C.kind === 'challot' || C.kind === 'rekikim', c = cake ? '#D9B37A' : '#F4EEDF'; A.G.remove(flour); const r = C.kind === 'solet' ? 1.12 : 1.2; flour = mound(T, r, cake ? 0.06 : 0.3, c, 2, cake ? 0.02 : 0.1); flour.position.set(TB.x, FL + 1 + deep * 0.55, TB.z); A.G.add(flour); if (cake) for (let i = 0; i < 7; i++) { const q = new T.Mesh(new T.SphereGeometry(0.36, 22, 12).scale(1, C.kind === 'challot' ? 0.42 : 0.12, 1), new T.MeshStandardMaterial({ color: i % 2 ? '#D8A862' : '#C99650', roughness: 0.85 })); q.castShadow = true; q.position.set(i ? 0.72 * Math.cos(i * 1.047) : 0, 0.12 + (i ? 0 : 0.14), i ? 0.72 * Math.sin(i * 1.047) : 0); flour.add(q); } }
        owner = kohenMesh(A, { robe: '#5A6A8A' }); owner.position.set(TB.x - 2.4, FL, TB.z - 2.6); owner.rotation.y = Math.PI / 4;   // (behind the table, facing the camera: in front of it he stood in the lens's way)
        { const l = new T.PointLight('#FFE2B0', 40, 16, 1.6); l.position.set(TB.x, FL + 6, TB.z + 1); A.G.add(l); }
        for (let i = 0; i < 3; i++) { const k = kohenMesh(A); k.position.set(TB.x - 10 + i * 2, FL, TB.z + 8); k.visible = false; kohanim.push(k); }
        tray = A.box(2, 0.15, 1.2, A.mat('#C9A43A', { metalness: 0.5 }), TB.x + 2.5, FL + 1.05, TB.z - 1.5); if (TNUOT) { A.G.remove(tray); tray = bowlMesh(T, 0.8, 0.45, '#D8DEE6'); tray.position.set(TB.x + 2.4, FL + 1, TB.z - 1); const f = mound(T, 0.66, 0.22, '#F4EEDF', 5); f.position.y = 0.26; tray.add(f); A.G.add(tray); } tray.visible = false;
        if (GOVA1 && TNUOT) { owner.position.set(TB.x - 3.9, FL, TB.z - 0.9); owner.rotation.y = 1.5; tray.position.z = TB.z - 0.45; men9 = minchaMen(A, { C, deep, kohanim, tray, drag: () => drag, TB, PY, TOP }); }   // ── bamai-3 ──
        A.stand = { x: TB.x, z: TB.z };
        quiet(true, { x0: -40, x1: 0, z0: 0, z1: 40 }, 0.2);
      },
      cam() { return GOVA1 ? { eye: [TB.x + 3.6, FL + 4.3, TB.z + 6.2], aim: [TB.x - 0.3, FL + 1.9, TB.z - 0.4] } : TB.cam; },
      ready(A) { onPhase(A, C.phase); if (lv === 1) X.line(`הכרטיס: ${V.name}`, 2600); },
      claim(f, A) {
        if (C.done) return null;
        if (C.phase === 'which') { const i = whichAt(A, f.x, f.y); if (i >= 0) { const r = C.which(MKEYS[i]); A.snd(r === 'ok' ? 'chime' : 'ui'); } return null; }
        if (C.phase === 'oil') { const it = jugAt(A, f.x, f.y); if (!it) return null; held = it; drag = { x: f.x, y: f.y - lift(f.y) }; return 'jug'; }
        if (C.phase === 'kemitza') { f.data = { y0: f.y }; return 'hand'; }
        if (C.phase === 'wipe') { f.data = { x0: f.x }; return 'wipe'; }
        if (C.phase === 'gather' || C.phase === 'burn' || C.phase === 'rest') { drag = { x: f.x, y: f.y - lift(f.y) }; return 'drag'; }
        return null;
      },
      move(f, A) {
        if (f.role === 'jug' || f.role === 'drag') drag = { x: f.x, y: f.y - lift(f.y) };
        if (f.role === 'hand') {
          const d = C.dig(Math.max(0, f.y - f.data.y0));
          const step = Math.floor(d * 20); if (step !== lastTone) { lastTone = step; try { X.play('xpTick', { n: Math.min(12, step) }); } catch (e) { /* */ } A.buzz(Math.max(2, Math.round(10 - Math.abs(d - MN.MID) * 30))); }
        }
      },
      up(f, A) {
        if (f.role === 'jug') { const at = drag; drag = null; const it = held; held = null; if (!at) return; const v = A.scr(TB.x, FL + 1.4, TB.z); const d = Math.hypot(at.x - v.x, at.y - v.y); if (d > 110) return; const side = it === 'levona' ? (d > 40 ? 'side' : 'mid') : 'mid'; const r = C.pour(it, side); A.snd('pop'); if (r === 'mid') A.pop(at.x, at.y - 40, 'הלבונה בצד אחד — כדי ללקט אותה אחר כך', '#DDE6FF'); }
        if (f.role === 'hand') { const r = C.release(); lastTone = -1; if (r === 'kometz') { A.snd('chime'); A.buzz(18); } if (r === 'less') A.pop(A.W / 2, 220, 'חסר: נשאר חלל בכף. עוד פעם', '#DDE6FF'); if (r === 'more') A.pop(A.W / 2, 220, 'יתר: הסולת נושרת מהצדדים. החליקו מעל הכף למחוק', '#DDE6FF'); }
        if (f.role === 'wipe') { if (Math.abs(f.x - f.data.x0) > 60) { C.wipe(); A.snd('whoosh'); } }
        if (f.role === 'drag') {
          const at = drag; drag = null; if (!at) return;
          if (C.phase === 'gather') { const L = lensXY(A); if (Math.hypot(at.x - L.x, at.y - L.y) < 80) { C.gather(); grainsLeft--; A.snd('xpTick'); } }
          else if (C.phase === 'burn') { const p = A.onPlane(at.x, at.y, { x: 0, y: TOP, z: 0 }); C.burn(!!p && Math.hypot(p.x - PY.x, p.z - PY.z) < 5); }
          else if (C.phase === 'rest') { const k = kohanim[1], s = A.scr(k.position.x, FL + 1.5, k.position.z); C.rest(Math.hypot(at.x - s.x, at.y - s.y) < 90); }
        }
      },
      frame(dt, A) {
        smoke = Math.max(0, smoke - dt);
        if (smoke > 0) { try { X.dust(PY.x, TOP + 2 + (3 - smoke) * 2, PY.z, 1, 0.3); } catch (e) { /* */ } }
        camFor(A);
        if (men9 && C.phase === 'rest') { const p = drag && A.onPlane(drag.x, drag.y, { x: 0, y: FL + 1.7, z: 0 }), q = p ? { x: Math.max(TB.x - 3, Math.min(TB.x + 4.2, p.x)), y: FL + 1.45, z: Math.max(TB.z - 1.7, Math.min(TB.z + 1.6, p.z)) } : { x: TB.x + 2.4, y: FL + 1, z: TB.z - 0.45 }, e = Math.min(1, dt * 11); tray.position.x += (q.x - tray.position.x) * e; tray.position.y += (q.y - tray.position.y) * e; tray.position.z += (q.z - tray.position.z) * e; }   // (27.12: the bowl he gives is the one that moves)
        if (men9) men9(dt);
        for (; ev < C.events.length; ev++) {
          const e = C.events[ev];
          if (e.k === 'phase') onPhase(A, e.phase);
          if (e.k === 'whichStop') X.line(`הממונה: ${V.vessel} — ${V.look}. ראו בעדשה`, 2600);
          if (e.k === 'oil') { flour.material.color.set('#EAD9A0'); }
          if (e.k === 'full') A.snd('chime');
          if (e.k === 'burnt') { smoke = 3; try { X.sparks(PY.x, TOP + 1.6, PY.z, 20); X.line('ריח ניחוח', 2400); } catch (er) { /* */ } }
          if (e.k === 'eaten') { try { X.sparks(kohanim[1].position.x, FL + 2, kohanim[1].position.z, 12); } catch (er) { /* */ } }
          if (e.k === 'owner-leaves') { setTimeout(() => { const r = C.result(); finishAct(A, r, r.out, 'ריח ניחוח'); }, 1600); }
        }
        A.drain(C, () => A.at());
      },
      draw(g, A) {
        if (C.phase === 'which' || C.phase === 'pour') { A.text('מנחה: אין דם — קמיצה', A.W / 2, 106, { px: 15, c: '#FFE9A0' }); }
        if (C.phase === 'which') {
          const v = { x: A.W - 130, y: 330 }; A.disc(v.x, v.y - 120, 52, 'rgba(240,226,200,.95)', '#FFD24A', 4); A.text(C.kind === 'marcheshet' ? '🍲' : C.kind === 'machavat' ? '🍳' : C.kind === 'solet' ? '🥣' : '🫓', v.x, v.y - 122, { px: 40, stroke: false }); A.text(`${V.vessel} · ${V.look}`, v.x, v.y - 186, { px: 14, c: '#FFE9A0' });
          MKEYS.forEach((k, i) => { const b = whichXY(A, i); A.rr(b.x - 62, b.y - 22, 124, 44, 14, 'rgba(30,20,10,.7)', '#FFE9A0', 2); A.text(MINCHOT[k].name, b.x, b.y, { px: 13 }); });
        }
        if (C.phase === 'oil') { for (const it of ['oil', 'levona']) { if ((it === 'oil' && C.oil) || (it === 'levona' && C.levona)) continue; const p = jugXY(A, it); A.text(it === 'oil' ? '🫒' : '⚪', p.x, p.y, { px: 34, stroke: false }); A.text(it === 'oil' ? 'שמן' : 'לבונה', p.x, p.y + 30, { px: 13 }); } const v = A.scr(TB.x, FL + 1.4, TB.z); A.disc(v.x + 60, v.y, 22, null, 'rgba(255,210,90,.8)', 3); if (drag && held) A.text(held === 'oil' ? '🫒' : '⚪', drag.x, drag.y, { px: 34, stroke: false }); }
        if (C.phase === 'kemitza' || C.phase === 'wipe') {
          const L = { x: A.W * 0.2, y: A.H / 2 + 36 }, d = C.depth, R = 78;
          A.disc(L.x, L.y, R + 10, 'rgba(240,226,200,.95)', '#FFD24A', 4);
          // the spoon: three thin lines (חסר / קומץ / יתר) and the flour rising in it
          const top = L.y + 40, h = 90, lineY = (u) => top - u * h * 1.6;
          const T8 = TNUOT, fillY = lineY(Math.min(1, d)); if (T8) handful(A, L, d, C.zone()); else {
          A.rr(L.x - 40, lineY(1) , 80, top - lineY(1), 20, 'rgba(120,100,70,.25)', '#8A6A3A', 2);
          A.rr(L.x - 38, fillY, 76, top - fillY, 18, C.zone() === 'more' ? '#FFF2CC' : '#F2EBD8'); }
          if (!T8) for (const [u, lbl] of [[MN.MID - MN.BAND, 'חסר'], [MN.MID, 'קומץ'], [MN.MID + MN.BAND, 'יתר']]) { const on = lbl === 'קומץ' && C.zone() === 'kometz'; A.seg({ x: L.x - 46, y: lineY(u) }, { x: L.x + 46, y: lineY(u) }, on ? '#FFD24A' : 'rgba(80,60,30,.8)', on ? 4 : 2); A.text(lbl, L.x + 66, lineY(u), { px: 12, c: on ? '#FFE9A0' : '#FFF6E0' }); }
          if (C.phase === 'wipe') { A.text('⇆ החליקו לצד: מוחקים את היתר', A.W / 2, A.H - 30, { px: 18, c: '#FFE9A0' }); for (let i = 0; i < 6; i++) A.disc(L.x - 14 + (i % 2 ? 46 : -46), L.y - 6 + i * 9 + (A.t * 40 % 20), 3, '#FFF2CC'); }
          const R2 = A.right(); if (men9) { /* (his own hand) */ } else if (TNUOT) palm(A, R2.x, R2.y + d * 120 - 60, 24, 1, { turn: Math.PI }); else A.text('✋', R2.x, R2.y + d * 120 - 60, { px: 40, stroke: false }); if (C.phase === 'kemitza' && d === 0) A.hand(R2.x, R2.y - 60);
          A.text(V.vessel + (lv >= 2 ? ' · העומק לפי הכלי' : ''), A.W / 2, 106, { px: 15 });
        }
        if (C.phase === 'gather') { const L = lensXY(A); A.disc(L.x, L.y, 60, 'rgba(240,236,220,.9)', '#FFD24A', 3); A.text(`קומץ · לבונה ${C.grains} מתוך ${MN.GRAINS}`, L.x, L.y + 80, { px: 14 }); for (let i = 0; i < grainsLeft; i++) { const p = { x: A.W - 120 - (i % 3) * 34, y: A.H - 160 + Math.floor(i / 3) * 34 }; A.text('⚪', p.x, p.y, { px: 22, stroke: false }); } if (drag) A.text('⚪', drag.x, drag.y, { px: 26, stroke: false }); }
        if (C.phase === 'burn') { const s = A.scr(PY.x, TOP + 0.6, PY.z); A.disc(s.x, s.y, 34, 'rgba(255,140,60,.18)', '#FFB050', 3); if (drag) A.text('🥄', drag.x, drag.y, { px: 34, stroke: false }); else { const R = A.right(); A.text('🥄', R.x, R.y, { px: 34, stroke: false }); A.hand(R.x, R.y); } }
        if (C.phase === 'rest') { const k = kohanim[1], s = A.scr(k.position.x, FL + 1.5, k.position.z); A.disc(s.x, s.y, 40, 'rgba(160,230,140,.2)', '#9FD08A', 3); A.text('השיריים לכהנים', s.x, s.y + 54, { px: 13 }); if (men9) { if (!drag) { const q = A.scr(tray.position.x, tray.position.y + 0.3, tray.position.z); A.hand(q.x, q.y); } } else if (drag) A.text('🍽', drag.x, drag.y, { px: 34, stroke: false }); else { const R = A.right(); A.text('🍽', R.x, R.y, { px: 34, stroke: false }); A.hand(R.x, R.y); } }
      },
      at() { return C.phase === 'burn' ? { x: PY.x, y: TOP + 2, z: PY.z } : { x: TB.x, y: FL + 2, z: TB.z }; },
      dbg() { return { phase: C.phase, kind: C.kind, depth: +C.depth.toFixed(2), zone: C.zone(), grains: C.grains, pts: C.pts, done: C.done }; },
      dispose() { quiet(false); },
    };
    function onPhase(A, ph) {
      A.hint = ph === 'which' ? 'איזו מנחה הביא? הסתכלו על הכלי ובחרו' : ph === 'oil' ? 'גררו את השמן אל הסולת, ואת הלבונה לצד אחד' : ph === 'kemitza' ? 'ימין: גררו את היד מטה אל הסולת. עצרו על הצהוב: קומץ' : ph === 'wipe' ? 'מחיקה: החליקו את האגודל מעל הכף' : ph === 'gather' ? 'לקטו את הלבונה אל הקומץ: גררו כל גרגר' : ph === 'burn' ? 'הקומץ אל המערכה' : ph === 'rest' ? 'השיריים לכהנים: גררו את המגש' : '';
      if (ph === 'gather' || ph === 'burn' || ph === 'rest') midSave(A, 'mincha', C.snapshot());
      if (ph === 'rest') { for (const k of kohanim) k.visible = true; tray.visible = true; }
    }
    function camFor(A) { const ph = C.phase === 'burn' ? 'pyre' : 'table'; if (ph === phaseCam) return; phaseCam = ph; const c = ph === 'pyre' ? PY.cam : GOVA1 ? { eye: [TB.x + 3.6, FL + 4.3, TB.z + 6.2], aim: [TB.x - 0.3, FL + 1.9, TB.z - 0.4] } : TB.cam; try { X.shot(c.eye, c.aim, 1.0); } catch (e) { /* */ } void A; }
    function whichXY(A, i) { return { x: A.W / 2 + (i - 2) * 134, y: A.H - 60 }; }
    function whichAt(A, x, y) { for (let i = 0; i < MKEYS.length; i++) { const b = whichXY(A, i); if (Math.abs(x - b.x) < 64 && Math.abs(y - b.y) < 28) return i; } return -1; }
    function jugXY(A, it) { const R = A.right(); return it === 'oil' ? { x: R.x, y: R.y - 20 } : { x: R.x - 110, y: R.y - 20 }; }
    function jugAt(A, x, y) { for (const it of ['oil', 'levona']) { if ((it === 'oil' && C.oil) || (it === 'levona' && C.levona)) continue; const p = jugXY(A, it); if (Math.hypot(x - p.x, y - p.y) < 48) return it; } return null; }
    function lensXY(A) { return { x: A.W / 2, y: A.H / 2 - 10 }; }
    void owner;
    const act = act3d(m, X, def);
    act.bot = () => ({ C });
    return act;
  },
};
