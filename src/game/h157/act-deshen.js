/* ── build 157 ── h157/act-deshen.js — station 5 "תרומת הדשן" in the world (rules: m-deshen.js; detail round 2 §ד; tools 9.5/9.3).
 * Tamid 1:4 ✓: "נטל את המחתה של כסף, ועלה לראש המזבח, ופנה את הגחלים הילך והילך, וחתה מן המעוכלות הפנימיות, וירד".
 *  · WHAT IS SEEN: the altar's top at night lit by its own fire only ("לא היו אוחזין נר, אלא לאור המערכה"): the heap in 11 columns
 *    across the screen — burning coals orange (they crackle), dead coals black, the inner ash white-grey when bared (a soft ding and a
 *    puff of vapour). Level A: a thin white stripe in a crack hints where the window lies.
 *  · RIGHT: a SWIPE across the heap from where the thumb lands ("הילך והילך": two swipes, one each way). A third one mixes it again.
 *  · LEFT: the pan's tilt (drag up / down from the touch); RIGHT: a tap on a column pushes the pan in there and lifts.
 *  · THE WAY DOWN THE KEVESH (8 steps): the feet walk by themselves at a steady pace (rule 67 r1); EITHER thumb drags sideways = tilt the pan back against its swing. The grains
 *    roll to the rim when it tips (seen, never a gauge); past it a coal falls on the kevesh and stays there.
 *  · THE PLACE: RIGHT drags the pan (drawn 72 dp above the thumb) to the floor east of the kevesh and lets go (level A: a stone marks it). */
import { makeDeshen, DSH } from './m-deshen.js';
import { act3d, DP } from '../h139/act3d.js';
import { SB, FL, TOP, kohenMesh, visitN, midSave, midGet, finishAct, lift, CAP, quiet } from './kit157.js';
import { TITLES } from './plan157.js';
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-8 ──
import { lumps, mound, coalLook } from '../olam/tnu-props.js';
import { pan1 } from '../olam/tnu-machta.js';   // ── bamai-2 ──
import { GOVA1 } from '../dmuyot/gova.js';

const H = SB.deshen.heap, PL = SB.deshen.place;
const colZ = (c) => H.z + (c - (DSH.COLS - 1) / 2) * 0.9;
export const DESHEN_ACT = {
  icon: '⚱', title: TITLES.deshen,
  walkLine: () => `${TITLES.deshen} · עלו בכבש לראש המזבח, המחתה של כסף ביד`,
  stand() { const s = SB.deshen.stand; return { x: s.x, z: s.z, face: [H.x, H.z] }; },
  prepare() {},
  make(m, X) {
    const lv = m.lv | 0 || 1;
    const D = makeDeshen({ lv, n: visitN(X, m) });
    { const d = midGet({ X }, 'deshen'); if (d) D.restore(d); }
    let pan = null, sw = null, atZ = 0; const PS = { x: 0, y: 0, z: 0 };   // ── bamai-2 ── (the pan in his hands, the last push, his place along the coals)
    let ev = 0, kohen = null, fallenMeshes = [], drag = null, vapour = 0, camDown = false, mark = null;
    const cols = [];
    const def = {
      build(A) { A.hintY = 52;
        A.model = D;
        for (let c = 0; c < DSH.COLS; c++) { const b = A.box(0.8, 0.5, 0.8, A.mat('#202020'), H.x, TOP + 0.25, colZ(c)); const ash = A.box(0.78, 0.2, 0.78, A.mat('#D8D2C8', { emissive: '#3A3530', emissiveIntensity: 0.4 }), H.x, TOP + 0.1, colZ(c)); if (TNUOT) { b.geometry = lumps(A.T, 1.15, c + 2, 24); b.geometry.translate(0, -0.25, 0); b.material = coalLook(b.material.clone()); ash.geometry = mound(A.T, 0.72, 0.34, '#D8D2C8', c + 1, 0.14).geometry; ash.geometry.translate(0, -0.08, 0); ash.material = new A.T.MeshStandardMaterial({ color: '#CFC8BD', roughness: 1 }); } cols.push({ b, ash }); }   // ── tzevet-8 ── (lumps of coal and soft ash, not cubes)
        // level A's hint: the white stripe in a crack over the window
        const [a, b] = D.window(); const st = A.box(0.08, 0.04, (b - a + 1) * 0.9, A.mat('#FFFFFF', { emissive: '#FFFFFF', emissiveIntensity: 0.6 }), H.x - 0.45, TOP + 0.52, (colZ(a) + colZ(b)) / 2); st.visible = lv === 1; A.stripe = st; if (TNUOT) { st.material = new A.T.MeshStandardMaterial({ color: '#F1E6CC', roughness: 1, transparent: true, opacity: 0.75 }); st.scale.set(2.4, 0.25, 1); st.position.y = TOP + 0.012; }   // (a streak of white ash on the stones: it stood in the air like a stick)
        kohen = kohenMesh(A); kohen.position.set(H.x + 1, TOP, H.z + 6.5); kohen.rotation.y = Math.PI; if (GOVA1 && TNUOT) pan = pan1(A, kohen);   // (beside the heap, never between the camera and it)
        mark = A.box(1.2, 0.3, 1.2, A.mat('#BFB6A4'), PL.x, FL + 0.15, PL.z); if (TNUOT) { mark.geometry = mound(A.T, 0.95, 0.3, '#BFB6A4', 3).geometry; mark.position.y = FL + 0.02; } mark.visible = lv === 1;
        A.stand = { x: H.x, z: H.z };
        quiet(true, { x0: -60, x1: -10, z0: -25, z1: 50 }, 0.15);
        syncCols();
      },
      cam() { return { eye: SB.deshen.cam.eye, aim: SB.deshen.cam.aim }; },
      ready(A) { A.hint = D.phase === 'clear' ? 'ימין: מטאטאים את הגחלים הילך והילך. שתי תנועות, אחת לכל צד' : D.phase === 'down' ? 'יורדים בכבש: הרגליים צועדות לבד. גררו לצדדים ויישרו את המחתה נגד הנדנוד' : hintScoop(); },
      claim(f, A) {
        if (D.done) return null;
        if (D.phase === 'clear') return f.x > A.W * 0.3 ? 'swipe' : null;
        if (D.phase === 'scoop') { if (f.x < A.W * 0.35) { f.data = { t0: D.tilt }; return 'tilt'; } return 'scoop'; }
        if (D.phase === 'down') return 'counter';   // rule 67 r1 (Gemini: A Short Hike): the feet walk by themselves, the child only levels the pan
        if (D.phase === 'place') { drag = { x: f.x, y: f.y - lift(f.y) }; return 'pan'; }
        return null;
      },
      move(f, A) {
        if (f.role === 'tilt') D.setTilt(f.data.t0 - (f.y - f.y0) / DP.slider);
        if (f.role === 'pan') drag = { x: f.x, y: f.y - lift(f.y) };
      },
      up(f, A) {
        if (f.role === 'swipe') {
          const dx = f.x - f.x0; if (Math.abs(dx) < 40) { A.pop(f.x, f.y - 30, 'מטאטאים: גוררים לצד', '#DDE6FF'); return; }
          let c = colAt(A, f.x0, f.y0); const w1 = D.window(); if (lv === 1 && c > w1[0] - 4 && c < w1[1] + 4) c = Math.round((w1[0] + w1[1]) / 2);   // (level 1: near the middle is the middle)
          const z1 = colZAt(A, f.x, f.y), z0 = colZAt(A, f.x0, f.y0);
          const r = D.swipe(c, z1 > z0 ? 1 : -1); A.snd('crack'); sw = { t: 0, s: z1 > z0 ? 1 : -1, z: colZ(c) };
          if (r === 'same') A.pop(A.W / 2, 200, 'הצד הזה כבר נקי. עכשיו לצד השני', '#DDE6FF');
          if (r === 'settle') A.pop(A.W / 2, 200, 'הגחלים התגלגלו בחזרה. עוד פעם, מאותה נקודה לשני הצדדים', '#DDE6FF');
          if (r === 'cover') A.pop(A.W / 2, 200, 'התנועה כיסתה את האפר שוב', '#DDE6FF');
          syncCols();
        }
        if (f.role === 'scoop') { let c = colAt(A, f.x, f.y); if (lv === 1) { const w = D.window(), mid = (w[0] + w[1]) / 2; if (c < w[0] - 2 || c > w[1] + 2) { A.pop(f.x, f.y - 30, 'כאן יש גחלים. האפר הלבן באמצע', '#DDE6FF'); return; } c = mid; } const r = D.scoop(c); syncCols(); if (r === 'ok') midSave(A, 'deshen', D.snapshot()); }
        if (f.role === 'pan') { const p = A.onPlane(f.x, f.y - lift(f.y), { x: 0, y: FL, z: 0 }); drag = null; if (p) D.place(Math.hypot(p.x - PL.x, p.z - PL.z)); }
      },
      frame(dt, A) {
        if (D.phase === 'down') {
          const pace = 0.4; let counter = 0;   // (rule 67 r2, Gemini: a steadier pan — a softer swing per step)
          for (const f of A.F.values()) { if (f.role === 'counter') counter = Math.max(-1, Math.min(1, (f.x - f.x0) / DP.slider)); }
          D.walk(pace, counter, dt);
          const u = D.step / DSH.STEPS; kohen.position.set(-38, TOP - (TOP - FL) * u, 10.5 + 32 * u); kohen.rotation.y = 0;
          if (!camDown) { camDown = true; try { X.shot(SB.deshen.down.eye, SB.deshen.down.aim, 1.0); } catch (e) { /* */ } }
        }
        if (!pan && D.phase === 'place' && kohen.position.z < 42) { kohen.position.set(-34, FL, 38); }
        vapour = Math.max(0, vapour - dt);
        if (pan) panFrame(dt, A);
        for (let c = 0; c < cols.length; c++) { const q = D.cols[c]; if (q.cover > 0 && q.mat === 'burn') cols[c].b.material.emissiveIntensity = 0.6 + 0.3 * Math.sin(A.t * 7 + c); }
        for (; ev < D.events.length; ev++) {
          const e = D.events[ev];
          if (e.k === 'reveal') { A.snd('chime'); vapour = 1.2; try { X.dust(H.x, TOP + 0.6, H.z, 12, 1.5); } catch (er) { /* */ } A.hint = D.phase === 'clear' ? 'זו השכבה העליונה. מתחתיה עוד אחת: שוב הילך והילך' : hintScoop(); if (A.stripe) A.stripe.visible = false; syncCols(); }
          if (e.k === 'damage') A.pop(A.W / 2, 220, 'גחלת בוערת במחתה! שופכים בחזרה וחותים שוב', '#FFC0A0');
          if (e.k === 'scooped') { A.hint = 'המחתה מלאה. הכהן יורד בכבש: גררו לצד כדי ליישר אותה'; }
          if (e.k === 'step') { A.snd('thud'); A.buzz(6); }
          if (e.k === 'roll') A.buzz(14);
          if (e.k === 'fall') { A.snd('crack'); const g = A.box(0.25, 0.2, 0.25, A.mat('#FF7A2A', { emissive: '#FF5A00', emissiveIntensity: 1 }), kohen.position.x + 0.8, kohen.position.y + 0.1, kohen.position.z); if (TNUOT) { g.geometry = lumps(A.T, 0.5, 9, 5); g.position.y -= 0.08; } fallenMeshes.push(g); }
          if (e.k === 'downDone') { A.hint = lv === 1 ? 'מניחים את הדשן ליד האבן, מזרחית לכבש' : 'מניחים את הדשן במזרח הכבש, כעשר אמות ממנו'; try { X.shot([-16, FL + 12, 40], [PL.x, FL, PL.z], 0.9); } catch (er) { /* */ } }
          if (e.k === 'placed') { try { X.dust(PL.x, FL + 0.3, PL.z, 10, 1.5); X.sparks(PL.x, FL + 0.8, PL.z, e.grade >= 40 ? 14 : 4); } catch (er) { /* */ } const ash = A.box(0.9, 0.25, 0.9, A.mat('#D8D2C8'), PL.x + (e.d > 0.75 ? 1.5 : 0), FL + 0.12, PL.z); if (TNUOT) { ash.geometry = mound(A.T, 0.8, 0.45, '#D8D2C8', 7).geometry; ash.position.y = FL + 0.02; } }
          if (e.k === 'done') { const r = D.result(); finishAct(A, r, r.out, 'הדשן במקומו'); }
        }
        A.drain(D, () => A.at());
      },
      draw(g, A) {
        if (D.phase === 'clear' || D.phase === 'scoop') {
          if (vapour > 0) for (let c = 0; c < DSH.COLS; c++) if (D.cols[c].ash) { const q = A.scr(H.x, TOP + 0.8 + (1.2 - vapour), colZ(c)); A.disc(q.x, q.y, 8 * vapour, 'rgba(240,240,240,.35)'); }
          const L = A.left();
          if (D.phase === 'scoop') { A.vslider(L.x, L.y - 150, 1 - D.tilt, { band: { lo: 1 - DSH.GOOD_TILT[1], hi: 1 - DSH.GOOD_TILT[0] }, icon: '🥄', label: 'הטיית המחתה' }); }
          if (D.phase === 'scoop' && !A.F.size) { const w = D.window(), q = A.scr(H.x, TOP + 0.3, colZ((w[0] + w[1]) / 2)); A.hand(q.x, q.y); }
          if (D.phase === 'clear' && !A.F.size && !sw) { const u = (A.t * 0.45) % 1, w = D.window(), s = D.swipes ? 1 : -1, z0 = (w[0] + w[1]) / 2, q = A.scr(H.x, TOP + 0.4, colZ(z0 + s * 3.2 * u)); A.hand(q.x, q.y); }
          const f = A.has('swipe'); if (f) A.seg({ x: f.x0, y: f.y0 }, { x: f.x, y: f.y }, 'rgba(255,233,160,.8)', 6);
          A.text(D.phase === 'clear' ? `תנועות: ${D.swipes} מתוך 2` : 'חותים מן הדשן שבפנים', A.W / 2, CAP, { px: 15 });
        }
        if (D.phase === 'down') {
          // the pan itself (its tilt) and the grains on it: rolling to the rim when it tips
          const c = { x: A.W / 2, y: A.H - 120 }, a = D.panTilt * 0.6;
          const g2 = A.g; g2.save(); g2.translate(c.x, c.y); g2.rotate(a);
          const hot = Math.abs(D.panTilt) > 0.9;   // (rule 67 r2: the colour only as the last warning before a coal falls)
          A.rr(-120, -13, 240, 26, 13, '#C9CED6', hot ? '#FF8A4A' : '#FFFFFF', hot ? 4 : 2);
          for (let i = 0; i < 9; i++) { const off = Math.max(-108, Math.min(108, (i - 4) * 18 + D.panTilt * 95)); A.disc(off, -18, 8, hot && Math.abs(off) > 96 ? '#FF9A50' : '#D8D2C8'); }
          g2.restore();
          A.text(`פסיעה ${Math.min(DSH.STEPS, Math.floor(D.step) + 1)} מתוך ${DSH.STEPS}`, A.W / 2, CAP, { px: 15 });
          const R = A.right(), L = A.left(); A.text('⇆ יישור', R.x, R.y, { px: 16 }); A.text('⇆ יישור', L.x, L.y, { px: 16 });
        }
        if (D.phase === 'place') { if (drag) pan ? A.disc(drag.x, drag.y, 26, null, '#FFE9A0', 4) : A.text('🥄', drag.x, drag.y, { px: 40, stroke: false }); else if (pan) { const R = A.right(); A.hand(R.x, R.y); } else { const R = A.right(); A.text('🥄', R.x, R.y, { px: 40, stroke: false }); A.hand(R.x, R.y); } }
      },
      at() { return D.phase === 'down' || D.phase === 'place' || D.phase === 'end' ? { x: PL.x, y: FL + 2, z: PL.z } : { x: H.x, y: TOP + 2, z: H.z }; },
      dbg() { return { phase: D.phase, win: D.window(), swipes: D.swipes, tilt: D.tilt, step: +D.step.toFixed(2), panTilt: +D.panTilt.toFixed(2), fallen: D.fallen, pts: D.pts, done: D.done }; },
      dispose() { fallenMeshes = []; quiet(false); },
    };
    // ── bamai-2 ── (Tamid 1:4: he takes the silver pan, goes up, clears the coals this way and that, scoops, comes down and sets it on the
    //  floor. He stood at the side nodding over bare stone with nothing in his hands: now he is behind the coals, his face to us, the
    //  long pan in both hands; it pushes the coals, scoops, is carried level down the ramp and tipped at the place.)
    function panFrame(dt, A) {
      const k = kohen, u = k.userData, on = D.phase, K1 = Math.min(1, dt * 7);
      if (on === 'clear' || on === 'scoop') {
        if (sw) { sw.t += dt * 1.25; if (sw.t >= 1) sw = null; }
        const w = D.window(), zT = sw ? sw.z : on === 'scoop' ? (colZ(w[0]) + colZ(w[1])) / 2 : atZ || H.z + 1.2; if (!atZ) atZ = zT; const d = zT - atZ, st = Math.min(Math.abs(d), dt * 2.6); atZ += Math.sign(d) * st;
        k.position.set(H.x - 3.05, TOP, atZ); k.rotation.y = Math.PI / 2; u.dmutAct = Math.abs(d) > 0.08 ? null : 'idle';
        const s = sw ? Math.sin(Math.min(1, sw.t) * Math.PI) * sw.s : 0, tip = on === 'scoop' ? 0.24 + 0.5 * D.tilt : 0.6;
        pan.y.position.set(H.x - 1.45 + (sw ? 0.25 : 0), TOP + 0.98 - (on === 'scoop' ? 0.1 : 0) + 0.03 * Math.sin(A.t * 1.7), atZ + 0.95 * s); pan.y.rotation.y = -0.42 * s; pan.t.rotation.set(0, 0, -tip); pan.heap.visible = false;
      } else if (on === 'down') {
        u.dmutAct = null; pan.heap.visible = true; pan.y.position.set(k.position.x, k.position.y + 2.02, k.position.z + 1.32); pan.y.rotation.y = -Math.PI / 2; pan.t.rotation.set(D.panTilt * 0.5, 0, 0.04); PS.x = k.position.x; PS.z = k.position.z;
      } else {
        const tx = PL.x + 0.1, tz = PL.z + 2.95, dx = tx - k.position.x, dz = tz - k.position.z, L = Math.hypot(dx, dz), v = dt * 4.2; k.position.y = FL;
        if (L > 0.05 && k.position.y === FL) { const q = Math.min(1, v / L); k.position.x += dx * q; k.position.z += dz * q; }
        const far = L > 0.35, want = far ? Math.atan2(dx, dz) : Math.PI; let e = want - k.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); k.rotation.y += e * K1; u.dmutAct = far ? null : 'idle';
        PS.y += ((on === 'place' || far ? 0 : 1) - PS.y) * Math.min(1, dt * 3); const a = k.rotation.y, r = 1.32 + 0.25 * PS.y;
        pan.y.position.set(k.position.x + Math.sin(a) * r, k.position.y + 2.02 - 0.75 * PS.y, k.position.z + Math.cos(a) * r); pan.y.rotation.y = a - Math.PI / 2; pan.t.rotation.set(0, 0, 0.04 - 0.8 * PS.y); pan.heap.visible = PS.y < 0.6;
      }
    }
    function hintScoop() { return lv === 1 ? 'הדשן הלבן נגלה. דחפו אליו את המחתה' : 'שמאל: מטים את המחתה. ימין: דוחפים אותה אל האפר הלבן'; }
    function syncCols() {
      for (let c = 0; c < cols.length; c++) {
        const q = D.cols[c], C = cols[c];
        C.b.visible = q.cover > 0; C.b.scale.y = q.cover > 1 ? 1.6 : 1; C.b.position.y = TOP + 0.25 * C.b.scale.y + 0.2;
        C.b.material = q.mat === 'burn' ? burnMat : deadMat;
        C.ash.visible = !!q.ash || q.cover <= 0;
      }
    }
    let burnMat = null, deadMat = null;
    const act = act3d(m, X, def);
    const A0 = act.probe(); burnMat = TNUOT ? coalLook(A0.mat('#3A150A', { emissive: '#FF3A06', emissiveIntensity: 0.62, flatShading: true }).clone()) : A0.mat('#FF8A2A', { emissive: '#FF5A00', emissiveIntensity: 0.8 }); deadMat = A0.mat(TNUOT ? '#2E2A28' : '#1A1A1A', { roughness: 1 });
    function colZAt(A, x, y) { const p = A.onPlane(x, y, { x: H.x, y: TOP + 0.4, z: H.z }); return p ? p.z : H.z; }
    function colAt(A, x, y) { const z = colZAt(A, x, y); return Math.max(0, Math.min(DSH.COLS - 1, Math.round((z - H.z) / 0.9 + (DSH.COLS - 1) / 2))); }
    act.bot = () => ({ D, colZ });
    return act;
  },
};
