/* ── build 158 ── h158/act-shelamim.js — the work card "שלמים" (rules and the card written out: m-shelamim.js).
 *  1. at Nikanor's gate: the owner and his animal; RIGHT moves the torch, the lens on the ear (a notched one = "בעל מום"); ✓ / ✗.
 *  2. semicha: both thumbs on the head (the olah's two gold rings).
 *  3. THE PLACE, seen from high over the court: the owner speaks his sentence in a bubble (level B: two owners, one after the other);
 *     the court's free places glow; the other kohanim walk their fixed ways (the day's board) as gold dashed lines with a walking
 *     figure on each; RIGHT drags the owner (72 dp up) to a place. Level C: the day's board at Nikanor: "היום: הצפון תפוס בעולות ראייה",
 *     the north rings full of pilgrims' olot.
 *  4. the blood: עוזר ההר behind a linen screen (3 s).
 *  5. THE SORTING at a table: the wrapped parts with their names; RIGHT drags each into one of three bowls (למזבח / לכהנים / לבעלים).
 *     A wrong bowl = the memune stops and shows the line in the book. At the end the three bowls side by side, a flash on each.
 *  6. THE WAVING: both thumbs under the breast and thigh, then both together forward, back, up, down (an arrow shows the next).
 *  7. THE BURNING: drag the eimurim to the pyre; the owner leaves with the meat, a family eating appears in the small Jerusalem. */
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-7 ──
import { makeShelamim, BOWLS, SH } from './m-shelamim.js';
import { act3d } from '../h139/act3d.js';
import { S2, SB, FL, TOP, kohenMesh, lambMesh, torchMesh, onStand, flick, visitOf, midSave, midGet, finishAct, quiet, lift, wrapMesh, lens } from './kit158.js';
import { TITLES } from './plan158.js';
import { tableMesh, bowlMesh } from '../olam/tnu-props.js';   // ── tzevet-8 ──
import { share } from '../olam/tnu-ezrach.js';
import { GOVA1 } from '../dmuyot/gova.js';   // ── bodkim ──
import { shelMen, SHELCAM } from '../h159/yad159b.js';

const CD = S2.card, GATE = CD.gate, TB = CD.table, PY = SB.maaracha;
export const SHELAMIM_ACT = {
  icon: '🥩', title: TITLES.shelamim,
  walkLine: () => `${TITLES.shelamim} · בעל הקרבן מחכה בשער ניקנור`,
  stand() { return { x: GATE.x - 5, z: GATE.z, face: [GATE.x, GATE.z] }; },
  prepare() {},
  make(m, X) {
    let bounce = null; const WHY = { altar: '🔥 זה למזבח', kohen: '🧑 זה לכהנים', owner: '🏠 זה לבעלים' };
    let courtLight = null;
    const lv = m.lv | 0 || 1;
    const C = makeShelamim({ lv, n: visitOf(X, 'shelamim') });
    { const d = midGet({ X }, 'shelamim'); if (d) C.restore(d); }
    let ev = 0, owner = null, beast = null, torch = null, tor = null, drag = null, held = null, screen = null, blood = 0, walkers = [], parts = {}, bowls = {}, phaseCam = '', wave = null, leaving = 0, family = null, board = null, busy = [], men9 = null; const Y9 = GOVA1 && TNUOT;
    const at0 = { x: GATE.x, z: GATE.z + 1.2 };
    const def = {
      build(A) { A.hintY = 52;
        A.model = C;
        // the court seen from high at night: a moon-and-torches light over it while the owner is led (the probe: a black court)
        courtLight = new A.T.PointLight('#E8DCC8', 0, 110, 1.4); courtLight.position.set(-28, FL + 34, 2); A.G.add(courtLight);
        owner = kohenMesh(A, { robe: '#7A8A5A' }); owner.position.set(at0.x + 1.5, FL, at0.z + 1.6); owner.rotation.y = -Math.PI / 2;
        beast = lambMesh(A, { old: true }); beast.position.set(at0.x, FL, at0.z); beast.rotation.y = Math.PI; if (!C.sheep) beast.scale.set(1.25, 1.2, 1.15);
        torch = torchMesh(A, { i: 22, dist: 9 }); torch.position.set(at0.x - 1.6, FL, at0.z - 1); onStand(A, torch);
        screen = A.box(4, 3, 0.1, A.mat('#F2EEE2', { transparent: true, opacity: 0.92 }), -30, FL + 1.5, -6); screen.visible = false;
        C.court.ways.forEach(() => { const k = kohenMesh(A); k.visible = false; walkers.push(k); });
        if (C.court.northBusy) { for (let i = 0; i < 4; i++) { const k = kohenMesh(A, { robe: '#8A6A4A' }); k.position.set(-46 + i * 4, FL, -36 - (i % 2) * 4); k.visible = false; busy.push(k); const l = lambMesh(A); l.position.set(-45 + i * 4, FL, -34 - (i % 2) * 4); l.visible = false; busy.push(l); } }
        if (C.court.northBusy) { board = A.box(2.2, 1.4, 0.15, A.mat('#3A2E1A', { emissive: '#C08A1A', emissiveIntensity: 0.3 }), CD.board.x, FL + 2.2, CD.board.z); }
        // the table with the three bowls and the parts
        const bx = { altar: -3, kohen: 0, owner: 3 };
        for (const [k, dx] of Object.entries(bx)) { const b = new A.T.Mesh(new A.T.CylinderGeometry(0.9, 0.6, 0.5, 14), A.mat(k === 'altar' ? '#C08A1A' : k === 'kohen' ? '#E9E2CF' : '#8A6A4A', { flatShading: true, metalness: k === 'altar' ? 0.5 : 0 })); b.position.set(TB.x + dx, FL + 1.25, TB.z - 1.6); if (TNUOT) { const q = bowlMesh(A.T, 0.95, 0.6, { altar: '#D9AE3E', kohen: '#D8DEE6', owner: '#8A5E36' }[k], k === 'owner' ? 0 : 0.7); q.position.set(TB.x + dx, FL + 1, TB.z - 1.6); A.G.add(q); bowls[k] = q; } else { A.G.add(b); bowls[k] = b; } }
        if (TNUOT) { const t = tableMesh(A.T, Y9 ? 9.6 : 9, Y9 ? 2.9 : 5.4, 1.0, true); t.position.set(TB.x, FL, TB.z); A.G.add(t); } else   // ── tzevet-8 ── (a marble table on its legs, three vessels of three metals, and the shares themselves: they were brown plates)
        A.box(9, 0.2, 5, A.mat('#7A5A3A'), TB.x, FL + 0.9, TB.z);
        C.parts.forEach((p, i) => { const w = TNUOT ? share(p.to === 'altar' ? 5 : p.to === 'kohen' ? (i % 2 ? 4 : 0) : i % 4) : wrapMesh(A, 0.8, 0.35, 0.6, p.to === 'altar' ? '#F1E6C8' : p.to === 'kohen' ? '#E8D8C0' : '#D8C8B0'); w.position.set(TB.x - 3.4 + (i % 4) * 2.2, FL + 1.2, TB.z + 0.6 + Math.floor(i / 4) * 1.4); w.visible = false; if (TNUOT) { w.scale.setScalar(1.15); A.G.add(w); } parts[p.id] = w; });
        family = A.box(0.1, 0.1, 0.1, A.mat('#FFFFFF'), 0, 0, 0); family.visible = false;
        if (Y9) { C.parts.forEach((p, i) => { parts[p.id].position.set(TB.x + (i - (C.parts.length - 1) / 2) * 1.16, FL + 1.2, TB.z + 0.55); parts[p.id].scale.setScalar(0.92); }); for (const b of Object.values(bowls)) b.position.z = TB.z - 0.7; men9 = shelMen(A, { C, TB, PY, TOP, parts, owner, drag: () => drag, held: () => held, wave: () => wave }); }
        A.stand = { x: GATE.x - 5, z: GATE.z };
        shapeBeast();
        quiet(true, { x0: -70, x1: 0, z0: -55, z1: 50 }, 0.15);
      },
      cam() { const ph = C.phase; if (TNUOT && ph !== 'inspect' && ph !== 'semicha') return ph === 'place' || ph === 'blood' ? CD.court : ph === 'sort' || ph === 'wave' ? (Y9 ? SHELCAM(TB) : TB.cam) : PY.cam; return GATE.cam ? GATE.cam : CD.cam; },
      ready(A) { onPhase(A, C.phase); },
      claim(f, A) {
        if (C.done) return null;
        if (C.phase === 'inspect') { const b = btns(A); if (Math.hypot(f.x - b.tamim.x, f.y - b.tamim.y) < 48) { verdict(A, 'tamim'); return null; } if (Math.hypot(f.x - b.mum.x, f.y - b.mum.y) < 48) { verdict(A, 'mum'); return null; } tor = { x: f.x, y: f.y }; return 'torch'; }
        if (C.phase === 'semicha') return 'th' + (f.x < A.W / 2 ? 'L' : 'R');
        if (C.phase === 'place' || C.phase === 'burn') { drag = { x: f.x, y: f.y - lift(f.y) }; return 'drag'; }
        if (C.phase === 'sort') { const id = partAt(A, f.x, f.y); if (!id) return null; held = id; drag = { x: f.x, y: f.y - lift(f.y) }; return 'part'; }
        if (C.phase === 'wave') { f.data = { x0: f.x, y0: f.y }; return 'wave'; }
        return null;
      },
      move(f, A) {
        if (f.role === 'torch') tor = { x: f.x, y: f.y };
        if (f.role === 'thL' || f.role === 'thR') semi(f, A, true);
        if (f.role === 'drag' || f.role === 'part') drag = { x: f.x, y: f.y - lift(f.y) };
        if (f.role === 'wave') {
          const fs = [...A.F.values()].filter((q) => q.role === 'wave'); if (fs.length < 2) return;
          const dx = fs.reduce((a, q) => a + (q.x - q.data.x0), 0) / fs.length, dy = fs.reduce((a, q) => a + (q.y - q.data.y0), 0) / fs.length;
          if (Math.hypot(dx, dy) > 70) { const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'fwd' : 'back') : (dy < 0 ? 'up' : 'down'); const r = C.waveMove(dir); A.snd(r === 'ok' ? 'whoosh' : 'ui'); if (r === 'ok') A.buzz(10); for (const q of fs) q.data = { x0: q.x, y0: q.y }; wave = { dir, t: 0 }; }
        }
      },
      up(f, A) {
        if (f.role === 'torch') { const tap = A.t - f.t0 < 0.3 && Math.hypot(f.x - f.x0, f.y - f.y0) < 14; if (tap && C.mum && earNear(A, f)) verdict(A, 'mum'); tor = null; }
        if (f.role === 'thL' || f.role === 'thR') semi(f, A, false);
        if (f.role === 'drag') {
          const at = drag; drag = null; if (!at) return;
          if (C.phase === 'place') { const p = A.onPlane(at.x, at.y, { x: 0, y: FL, z: 0 }); if (!p) return; const r = C.lead(p.x, p.z); if (r === 'stop') A.pop(f.x, f.y - 90, C.court.northBusy && C.owner().kind === 'shelamim' ? 'הצפון תפוס היום בעולות ראייה — מקום פנוי בדרום או במזרח' : 'הממונה: "הרי עלי עולה" — עולה בצפון!', '#FFC0A0'); }
          if (C.phase === 'burn') { const p = A.onPlane(at.x, at.y, { x: 0, y: TOP, z: 0 }); C.burn(!!p && Math.hypot(p.x - PY.x, p.z - PY.z) < 4); }
        }
        if (f.role === 'part') { const at = drag; drag = null; const id = held; held = null; if (!at) return; const b = bowlAt(A, at.x, at.y); if (!b) return; const r = C.sort(id, b); if (r === 'ok') { const w = parts[id]; const n = C.parts.filter((q) => q.bowl === b).length; w.position.set(bowls[b].position.x, FL + 1.55 + n * 0.12, bowls[b].position.z); w.scale.setScalar(0.6); A.snd('thud'); } }
      },
      frame(dt, A) {
        flick(torch, A.t);
        if (C.phase === 'semicha') C.step(dt);
        if (C.phase === 'blood') { blood -= dt; screen.visible = blood > 0; if (blood <= 0) C.bloodDone(); }
        if (courtLight) courtLight.intensity = C.phase === 'place' ? 900 : 0;
        if (C.phase === 'place') { walkers.forEach((k, i) => { const w = C.court.ways[i], u = ((A.t * 0.08 + i * 0.37) % 2), v = u > 1 ? 2 - u : u; k.visible = true; k.position.set(w[0][0] + (w[1][0] - w[0][0]) * v, FL, w[0][1] + (w[1][1] - w[0][1]) * v); k.rotation.y = Math.atan2(w[1][0] - w[0][0], w[1][1] - w[0][1]) + (u > 1 ? Math.PI : 0); }); for (const b of busy) b.visible = true; }
        else walkers.forEach((k) => { k.visible = false; });
        if (TNUOT && C.phase === 'semicha' && beast && beast.visible) {   // ── tzevet-9 ── (both hands on the animal's head, standing by it: Menachot 9:8)
          const h = beast.userData.head7 || (beast.userData.head7 = new A.T.Vector3()); beast.userData.head.getWorldPosition(h); h.y += 0.3; owner.userData.own7 = true; owner.userData.dmutAct = null;
          const e7 = Math.min(1, dt * 4); owner.position.x += (h.x - owner.position.x) * e7; owner.position.z += (h.z + 1.25 - owner.position.z) * e7; owner.rotation.y = Math.PI;
          owner.userData.dmutReach = () => (C.phase === 'semicha' ? { R: { x: h.x + 0.2, y: h.y, z: h.z + 0.1 }, L: { x: h.x - 0.2, y: h.y, z: h.z + 0.1 } } : null);
        }
        if (leaving > 0) { leaving -= dt; if (TNUOT) { owner.userData.own7 = true; const go = leaving < 1.9; owner.userData.dmutAct = go ? null : 'greet'; if (go) { owner.rotation.y += (Math.PI / 2 - owner.rotation.y) * Math.min(1, dt * 7); owner.position.x += dt * 2.4; } } else owner.position.x += dt * 4; }
        if (wave) wave.t += dt;
        if (men9) men9(dt);
        if (Y9 && C.phase === 'place') { const p = drag && A.onPlane(drag.x, drag.y, { x: 0, y: FL, z: 0 }), q = p ? { x: Math.max(-70, Math.min(-1, p.x)), z: Math.max(-52, Math.min(50, p.z)) } : at0, e7 = Math.min(1, dt * (p ? 7 : 2.5)), bx = beast.position.x, bz = beast.position.z; beast.position.x += (q.x - bx) * e7; beast.position.z += (q.z - bz) * e7; if (Math.hypot(q.x - bx, q.z - bz) > 0.3) owner.rotation.y = beast.rotation.y = Math.atan2(q.x - bx, q.z - bz); owner.position.set(beast.position.x + 1.4, FL, beast.position.z + 0.6); }
        camFor(A);
        for (; ev < C.events.length; ev++) {
          const e = C.events[ev];
          if (e.k === 'phase') onPhase(A, e.phase);
          if (e.k === 'owner-back') { X.line('בעל מום. בעל הקרבן מביא אחר', 2400); shapeBeast(); }
          if (e.k === 'again') A.pop(A.W / 2, 220, 'בדקו שוב: אין כאן מום', '#DDE6FF');
          if (e.k === 'show') X.line('הממונה עוצר: נפגמה אזנו מן הסחוס', 2400);
          if (e.k === 'say') { X.line(`בעל הקרבן: "${e.say}"`, 0); }
          if (e.k === 'block') A.pop(A.W / 2, 240, 'חסמתם את הדרך של כהן: הוא עוצר ומחכה', '#FFC0A0');
          if (e.k === 'led') { owner.position.set(e.x + 1, FL, e.z + 1); beast.position.set(e.x, FL, e.z); try { X.dust(e.x, FL + 0.5, e.z, 6, 1); } catch (er) { /* */ } }
          if (e.k === 'sortStop') {
            /* (rule 67 round 1, Gemini: a wrong bowl first throws the part back to the thumb with a short reason; the memune stops
               and shows the line only at the second wrong one, as Good Pizza, Great Pizza's instant rejection) */
            const b = bowls[e.got], q = b && A.scr(b.position.x, FL + 2, b.position.z), R = A.right();
            if (C.sortStops <= 1 && q) { bounce = { x0: q.x, y0: q.y, x1: R.x, y1: R.y, t: A.t, name: C.parts.find((p) => p.id === e.id).name }; A.pop(q.x, q.y - 50, `↩ ${WHY[e.want]}`, '#FFE9A0'); A.snd('ui'); A.buzz(14); }
            else X.line(`הממונה: ${C.parts.find((q) => q.id === e.id).name} — ${BOWLS[e.want]}`, 2400);
          }
          if (e.k === 'bowls') { for (const b of Object.values(bowls)) try { X.sparks(b.position.x, FL + 2, b.position.z, 14); } catch (er) { /* */ } A.snd('chime'); }
          if (e.k === 'burnt') { try { X.sparks(PY.x, TOP + 1.6, PY.z, 22); X.dust(PY.x, TOP + 2, PY.z, 10, 2); } catch (er) { /* */ } }
          if (e.k === 'owner-leaves') { leaving = 3; X.line('בעל הקרבן יוצא עם הבשר: בירושלים אוכלים שני ימים ולילה אחד', 2800); setTimeout(() => { const r = C.result(); finishAct(A, r, r.out, 'שלמים לרצון'); }, 2000); }
        }
        A.drain(C, () => A.at());
      },
      draw(g, A) {
        const step = ['inspect', 'semicha', 'place', 'blood', 'sort', 'wave', 'burn', 'end'].indexOf(C.phase) + 1;
        // (the card's name rides on the step line: the top strip belongs to the game's own bar)
        A.rr(A.W / 2 - 150, 134, 300, 32, 12, 'rgba(60,40,10,.75)', '#FFD24A', 2); A.text(`שלמים: בכל העזרה · שלב ${Math.min(7, step)} מתוך 7`, A.W / 2, 106, { px: 15, c: '#FFE9A0' });
        if (C.phase === 'inspect') { const b = btns(A); A.button(b.tamim.x, b.tamim.y, 40, '✓', { label: 'תמים' }); A.button(b.mum.x, b.mum.y, 40, '✗', { label: 'בעל מום' }); if (tor) { A.disc(tor.x, tor.y, 46, 'rgba(255,220,150,.16)', 'rgba(255,233,160,.9)', 3); if (earNear(A, tor)) lens(A, tor.x, tor.y, '👂', !!C.mum, C.mum ? 'נפגמה אזנו מן הסחוס' : '', true); } }
        if (C.phase === 'semicha') { const H = A.scr(beast.position.x - 1.05, FL + 1.4, beast.position.z); for (const [s, dx] of [['L', -40], ['R', 40]]) A.disc(H.x + dx, H.y, SH.LOCK, C.lock[s] ? 'rgba(255,210,90,.4)' : 'rgba(255,233,160,.12)', '#FFD24A', 3); }
        if (C.phase === 'place') {
          for (const w of C.court.ways) { const a = A.scr(w[0][0], FL, w[0][1]), b = A.scr(w[1][0], FL, w[1][1]); A.seg(a, b, 'rgba(255,210,90,.7)', 4, [10, 8]); }
          for (const p of C.court.places) { const busyNow = C.court.northBusy && p.area === 'north'; const s = A.scr(p.x, FL, p.z); A.disc(s.x, s.y, 20, busyNow ? 'rgba(120,120,120,.3)' : 'rgba(160,230,140,.25)', busyNow ? '#888' : '#9FD08A', 3); }
          const ow = C.owner(); if (ow) { A.rr(A.W / 2 - 150, 180, 300, 40, 16, 'rgba(250,245,230,.92)', '#8A6A4A', 2); A.text(`"${ow.say}"`, A.W / 2, 200, { px: 18, c: '#3A2A10', stroke: false }); }
          if (C.court.northBusy) { const s = A.scr(CD.board.x, FL + 3.4, CD.board.z); A.text('היום: הצפון תפוס בעולות ראייה', s.x, s.y, { px: 14, c: '#FFE9A0' }); }
          if (drag) { if (Y9) A.disc(drag.x, drag.y, 30, null, '#FFE9A0', 4); else A.text('🧍', drag.x, drag.y, { px: 36, stroke: false }); }
        }
        if (bounce && A.t - bounce.t < 0.45) { const u = (A.t - bounce.t) / 0.45, e2 = 1 - (1 - u) * (1 - u), h = Math.sin(u * Math.PI) * 60; A.text(bounce.name, bounce.x0 + (bounce.x1 - bounce.x0) * e2, bounce.y0 + (bounce.y1 - bounce.y0) * e2 - h, { px: 18, c: '#FFE9A0' }); }
        if (C.phase === 'sort') { for (const [k, b] of Object.entries(bowls)) { const s = A.scr(b.position.x, FL + 2.2, b.position.z); A.text(BOWLS[k], s.x, s.y, { px: 14 }); } for (const p of C.parts) { if (p.bowl) continue; const w = parts[p.id], s = A.scr(w.position.x, FL + 1.6, w.position.z); A.text(p.name, s.x, s.y, { px: 12, c: '#FFF6E0' }); } if (drag && held) A.text(C.parts.find((q) => q.id === held).name, drag.x, drag.y, { px: 16, c: '#FFE9A0' }); }
        if (C.phase === 'wave') { const need = C.waveNeed[C.wave.length]; const ar = { fwd: '➡', back: '⬅', up: '⬆', down: '⬇' }[need]; A.text(`שני האגודלים יחד: ${ar}`, A.W / 2, Y9 ? A.H - 62 : A.H / 2 + 40, { px: 26, c: '#FFE9A0' }); A.text('מוליך ומביא, מעלה ומוריד', A.W / 2, Y9 ? A.H - 26 : A.H / 2 + 80, { px: 15 }); A.text(`${C.wave.length} מתוך 4`, Y9 ? A.W * 0.2 : A.W / 2, Y9 ? A.H - 62 : 180, { px: 15 }); }
        if (C.phase === 'burn') { const s = A.scr(PY.x, TOP + 0.6, PY.z); A.disc(s.x, s.y, 34, 'rgba(255,140,60,.18)', '#FFB050', 3); if (Y9) { if (!drag) { const R = A.right(); A.hand(R.x, R.y); } else A.disc(drag.x, drag.y, 26, null, '#FFE9A0', 3); } else if (drag) A.text('⬜', drag.x, drag.y, { px: 34, stroke: false }); else { const R = A.right(); A.text('⬜', R.x, R.y, { px: 34, stroke: false }); A.hand(R.x, R.y); } }
      },
      at() { return C.phase === 'burn' || C.phase === 'end' ? { x: PY.x, y: TOP + 2, z: PY.z } : C.phase === 'sort' || C.phase === 'wave' ? { x: TB.x, y: FL + 2, z: TB.z } : { x: at0.x, y: FL + 2, z: at0.z }; },
      dbg() { return { phase: C.phase, oi: C.oi, owner: C.owner() && C.owner().kind, pts: C.pts, max: C.max, stops: C.stops, blocks: C.blocks, done: C.done }; },
      dispose() { quiet(false); },
    };
    function btns(A) { return { tamim: { x: A.W / 2 - 70, y: A.H - 70 }, mum: { x: A.W / 2 + 70, y: A.H - 70 } }; }
    function verdict(A, say) { const r = C.verdict(say); A.snd(r === 'right' ? 'chime' : 'ui'); }
    function earNear(A, p) { const s = A.scr(beast.position.x - 0.98, FL + 1.6, beast.position.z + 0.36); return Math.hypot(p.x - s.x, p.y - s.y) < 60; }
    function shapeBeast() { const ears = beast.userData.ears; if (ears) ears[0].scale.set(1, 1, C.mum ? 0.55 : 1); }
    function semi(f, A, on) { const H = A.scr(beast.position.x - 1.05, FL + 1.4, beast.position.z), side = f.role.slice(-1), t = { x: H.x + (side === 'L' ? -40 : 40), y: H.y }; C.thumb(side, on, Math.hypot(f.x - t.x, f.y - t.y)); if (on && C.lock[side]) A.buzz(8); }
    function partAt(A, x, y) { let best = null, bd = 44; for (const p of C.parts) { if (p.bowl) continue; const w = parts[p.id], s = A.scr(w.position.x, FL + 1.2, w.position.z), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = p.id; } } return best; }
    function bowlAt(A, x, y) { let best = null, bd = 70; for (const [k, b] of Object.entries(bowls)) { const s = A.scr(b.position.x, FL + 1.3, b.position.z), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = k; } } return best; }
    function onPhase(A, ph) {
      A.hint = ph === 'inspect' ? 'האבוקה על האוזן: עדשה. תמים או בעל מום?' : ph === 'semicha' ? 'סמיכה: שני האגודלים על הראש' : ph === 'place' ? (lv >= 2 ? 'הקשיבו למשפט: עולה בצפון, שלמים בכל העזרה. גררו למקום פנוי בלי לחסום כהן' : 'שלמים נשחטים בכל העזרה: גררו למקום פנוי, בלי לחסום את הדרך של כהן') : ph === 'blood' ? 'עוזר ההר עושה את עבודת הדם מאחורי מסך הפשתן' : ph === 'sort' ? 'רק האימורים עולים למזבח. מיינו לשלוש הקערות' : ph === 'wave' ? 'תנופה: שני אגודלים מתחת לחזה ולשוק, ויחד' : ph === 'burn' ? 'האימורים אל המערכה שלכם' : '';
      if (ph === 'blood') { blood = 3; beast.visible = false; }
      if (ph === 'sort') { for (const w of Object.values(parts)) w.visible = true; midSave(A, 'shelamim', C.snapshot()); }
      if (ph === 'burn') midSave(A, 'shelamim', C.snapshot());
    }
    function camFor(A) {
      const ph = C.phase === 'inspect' || C.phase === 'semicha' ? 'gate' : C.phase === 'place' || C.phase === 'blood' ? 'court' : C.phase === 'sort' || C.phase === 'wave' ? 'table' : 'pyre';
      if (ph === phaseCam) return; phaseCam = ph;
      const c = ph === 'gate' ? GATE.cam || CD.cam : ph === 'court' ? CD.court : ph === 'table' ? (Y9 ? SHELCAM(TB) : TB.cam) : PY.cam;
      try { X.shot(c.eye, c.aim, 1.1); } catch (e) { /* */ } void A;
    }
    void family;
    const act = act3d(m, X, def);
    act.bot = () => ({ C });
    return act;
  },
};
