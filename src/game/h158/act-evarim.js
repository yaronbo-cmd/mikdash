/* ── build 158 ── h158/act-evarim.js — station 15 "האברים לכבש, והמליחה" (rules: m-evarim.js).
 *  · THE KEVESH from its foot, the child's kohen with his part wrapped in linen in his arms; the three stability stones gold on it.
 *    RIGHT taps the steps (a big step button with the load's beat pulsing on it: the heavy head slow, the hands quick); too fast on a
 *    heavy load = he slides half a step and stops. LEFT holds the load's weight in the middle (a ring by the kohen with the weight's
 *    dot) — out of the ring he stops and sways, and the child DRAGS the dot back to the middle: he straightens, walks on.
 *  · THE PLACE: "from half the kevesh down, on its west": RIGHT drags the part to it (level A: a mark; B: three parts, each to its own
 *    place in the Mishnah's order, the earlier ones already lying there).
 *  · THE SALT: RIGHT rubs over the part: white grains where the thumb passes; even = a white sheen, too much = a little heap. Lift = done
 *    when all is covered. Level C (rain on the day's board): first the kevesh itself is salted. The end: the parts in one tidy row,
 *    seen from above, a sound from the gate. */
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-2 ──
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-7 ──
import { share } from '../olam/tnu-ezrach.js';   // ── tzevet-6 ──
import { makeEvarim, EV, LOADS, PLACES } from './m-evarim.js';
import { act3d, DP } from '../h139/act3d.js';
import { S2, FL, TOP, kohenMesh, visitOf, midSave, midGet, finishAct, quiet, guide, lift, wrapMesh } from './kit158.js';
import { TITLES } from './plan158.js';

const E = S2.evarim;
const yAt = (z) => FL + (TOP - FL) * (E.zFoot - z) / (E.zFoot - E.zTop);
/** a place marked by light, no edges (bamai-2) */
let GL9 = null; const glow9 = (T) => { if (GL9) return GL9; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.45, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return (GL9 = new T.CanvasTexture(c)); };
const zOfU = (u) => E.zTop + (E.zFoot - E.zTop) * (0.5 + 0.5 * u);   // (u 0 = the kevesh's middle, 1 = its foot)
export const EVARIM_ACT = {
  icon: '🦴', title: TITLES.evarim,
  walkLine: () => `${TITLES.evarim} · תשעה כהנים, כל אחד עם חלקו`,
  stand() { return { x: E.start.x, z: E.start.z, face: [E.start.x, E.zTop] }; },
  prepare() {},
  make(m, X) {
    const lv = m.lv | 0 || 1;
    const D = makeEvarim({ lv, n: visitOf(X, 'evarim') });
    { const d = midGet({ X }, 'evarim'); if (d) D.restore(d); }
    let ev = 0, kohen = null, part = null, placed = [], drag = null, salt = [], keveshSalt = [], rain = [], last = null, row = 0, fov1 = null, grains = [];
    const walkZ = (pos) => E.zFoot + 6 - (E.zFoot + 6 - zOfU(0.1)) * (pos / D.total());
    const def = {
      build(A) { A.hintY = 52;
        A.model = D;
        kohen = kohenMesh(A); kohen.position.set(E.x0 + 4, FL, E.zFoot + 6);
        part = TNUOT ? share((D.li | 0) % 5) : wrapMesh(A, 1.0, 0.5, 0.8); kohen.add(part); part.position.set(0, TNUOT ? 1.95 : 1.7, 0.6);
        if (TNUOT) { const R = new A.T.Vector3(), L = new A.T.Vector3(); kohen.userData.dmutReach = () => { if (!part.visible || part.parent !== kohen) return null; kohen.localToWorld(R.set(-0.42, 1.55, 0.6)); kohen.localToWorld(L.set(0.42, 1.55, 0.6)); return { R, L }; }; kohen.userData.own7 = true; }   // ── tzevet-7 ── (both arms under the limb)
        for (const z of E.stones) { const s = A.box(1.6, 0.1, 1.2, GOVA1 ? new A.T.MeshBasicMaterial({ color: '#FFE2A0', transparent: true, opacity: 0.26, depthWrite: false }) : A.mat('#E9C46A', { emissive: '#C08A1A', emissiveIntensity: 0.4 }), E.x0 + 4, yAt(Math.min(E.zFoot, z)) + 0.05, Math.min(E.zFoot, z)); if (GOVA1) { s.geometry = new A.T.CircleGeometry(0.5, 28).rotateX(-Math.PI / 2); s.scale.set(2.6, 1, 2.6); s.material.map = glow9(A.T); s.material.opacity = 0.55; } s.rotation.x = Math.atan2(TOP - FL, E.zFoot - E.zTop) * (z < E.zFoot ? 1 : 0); }
        if (lv === 1) { const z = zOfU(PLACES[D.loadK()]); A.box(1.4, 0.08, 1.4, A.mat('#BFB6A4', { emissive: '#FFFFFF', emissiveIntensity: 0.2 }), E.west, yAt(z) + 0.05, z); }
        if (lv === 3) { for (let i = 0; i < 8; i++) { const z = E.zTop + 4 + i * 3.6; const b = A.box(10, 0.05, 3.2, A.mat('#5A6470', { transparent: true, opacity: 0.55 }), (E.x0 + E.x1) / 2, yAt(z) + 0.06, z); keveshSalt.push(b); } for (let i = 0; i < 30; i++) { const d = A.box(0.03, 0.8, 0.03, A.mat('#9FB0C8', { transparent: true, opacity: 0.5 }), E.x0 + ((i * 7) % 16), FL + 10, E.zTop + ((i * 13) % 32)); rain.push(d); } }
        A.stand = { x: E.start.x, z: E.start.z };
        quiet(true, { x0: -60, x1: -15, z0: 5, z1: 60 }, 0.3);
      },
      // (the probe: the fixed view had the kohen on the screen's edge) the camera behind him and to the east, following him up
      cam() { const k = kohen ? kohen.position : { x: E.x0 + 4, y: FL, z: E.zFoot + 6 }; return { eye: [k.x + 13, k.y + 9, k.z + 13], aim: [k.x - 1, k.y + 2, k.z - 7] }; },
      ready(A) { hint(A); },
      claim(f, A) {
        if (D.done) return null;
        if (D.phase === 'kevesh') return 'rub';
        if (D.phase === 'walk') {
          const b = stepBtn(A); if (Math.hypot(f.x - b.x, f.y - b.y) < 56) { const r = D.step(); A.snd(r === 'slide' ? 'crack' : 'thud'); A.buzz(r === 'slide' ? 22 : 6); if (r === 'slide') A.pop(b.x, b.y - 80, 'מהר מדי למשא כבד: החליק', '#FFC0A0'); return null; }
          f.data = { c0: D.cog }; return 'hold';
        }
        if (D.phase === 'place') { drag = { x: f.x, y: f.y - lift(f.y) }; return 'part'; }
        if (D.phase === 'salt') { last = null; return 'shake'; }
        return null;
      },
      move(f, A) {   // (27.12: 150 dp of rubbing for a dot nobody saw filling: four testers stuck; now 60)
        if (f.role === 'part') drag = { x: f.x, y: f.y - lift(f.y) };
        if (f.role === 'shake' || f.role === 'rub') { const d = last ? Math.hypot(f.x - last.x, f.y - last.y) : 0; last = { x: f.x, y: f.y }; if (f.role === 'shake') { const i = cellAt(A, f.x, f.y); if (i >= 0) { D.shake(i, Math.max(d, 4) / 90); pour(A, i); } } else { const p = A.onPlane(f.x, f.y, { x: 0, y: FL + 8, z: 0 }); if (p) { const i = Math.floor((p.z - E.zTop - 2) / 3.6); D.saltKevesh(i, d / 260); } } }
      },
      up(f, A) {
        if (f.role === 'part') { const at = drag; drag = null; if (!at) return; const p = A.onPlane(at.x, at.y, { x: 0, y: FL + 6, z: 0 }); if (!p) return; const u = Math.max(-0.2, Math.min(1.1, ((p.z - E.zTop) / (E.zFoot - E.zTop) - 0.5) * 2)); const west = p.x < (E.x0 + E.x1) / 2; const d = D.place(u, west); const z = zOfU(u); const pm = wrapMesh(A, 1.0, 0.5, 0.8); pm.position.set(west ? E.west : E.x1 - 3, yAt(z) + 0.35, z); placed.push(pm); part.visible = false; A.snd('thud'); try { X.dust(pm.position.x, pm.position.y, pm.position.z, 6, 1); } catch (e) { /* */ } if (d > 2) A.pop(A.W / 2, 220, 'מחצי כבש ולמטה, במערבו', '#DDE6FF'); hint(A); }
        if (f.role === 'shake') { if (D.covered()) D.saltDone(); last = null; }
        if (f.role === 'rub') last = null;
      },
      frame(dt, A) {
        D.time(dt);
        if (D.phase === 'walk') {
          let hold = 0; for (const f of A.F.values()) if (f.role === 'hold') { const want = f.data.c0 + (f.x - f.x0) / (DP.slider * 0.6); hold = Math.max(-2, Math.min(2, (D.cog - want) * 3)); }
          // (rule 67 round 1, ChatGPT: "a gentle magnetic pull to the centre when the dot is near it") while the left thumb holds
          let held = false; for (const f of A.F.values()) if (f.role === 'hold') held = true;
          if (held && Math.abs(D.cog) < 0.45 && Math.abs(D.cog) > 0.02) hold += Math.sign(D.cog) * 0.5;
          D.hold(hold, dt);
          const z = walkZ(D.pos); kohen.position.set(E.x0 + 4, z > E.zFoot ? FL : yAt(z), z); kohen.rotation.y = Math.PI; kohen.rotation.z = D.wobble ? (TNUOT ? 0.09 * Math.sin(A.t * 5) : 0.18 * Math.sin(A.t * 9)) : D.cog * 0.12; { const k = kohen.position; try { X.track([k.x + 13, k.y + 9, k.z + 13], [k.x - 1, k.y + 2, k.z - 7], 2.2); } catch (er) { /* */ } }
          part.visible = true;
        }
        if (D.phase === 'salt') near(A); else if (fov1 != null) { X.camera.fov = fov1; X.camera.updateProjectionMatrix(); fov1 = null; }
        for (let i = grains.length - 1; i >= 0; i--) { const q = grains[i]; q.t += dt; if (q.t > 0.4) grains.splice(i, 1); }
        for (const d of rain) { d.position.y -= dt * 30; if (d.position.y < FL) d.position.y = FL + 16; }
        keveshSalt.forEach((b, i) => { const v = Math.min(1, D.kevesh[i] / EV.LO); b.material.color.setRGB(0.35 + 0.6 * v, 0.39 + 0.56 * v, 0.44 + 0.5 * v); });
        if (D.phase === 'salt') { const pm = placed[placed.length - 1]; if (pm) { const avg = D.salt.reduce((a, b) => a + Math.min(1, b), 0) / EV.CELLS; pm.material.color.setRGB(0.91, 0.88 * (0.9 + 0.1 * avg), 0.8 + 0.2 * avg); pm.material.emissiveIntensity = D.evenNow() ? 0.25 + 0.15 * Math.sin(A.t * 8) : 0; } }
        for (; ev < D.events.length; ev++) {
          const e = D.events[ev];
          if (e.k === 'keveshDone') { A.snd('chime'); hint(A); }
          if (e.k === 'stone') { A.snd('chime'); A.buzz(8); try { X.sparks(kohen.position.x, kohen.position.y + 0.3, kohen.position.z, 8); } catch (er) { /* */ } }
          if (e.k === 'wobble') { A.buzz(26); A.pop(A.W / 2, 220, 'הכובד יצא מהעיגול: גררו אותו בחזרה לאמצע', '#FFC0A0'); }
          if (e.k === 'straight') { A.snd('ui'); A.buzz(10); }
          if (e.k === 'arrived') hint(A);
          if (e.k === 'heap') A.pop(A.W / 2, 220, 'יותר מדי: המלח נערם', '#DDE6FF');
          if (e.k === 'salted') { const pm = placed[placed.length - 1]; if (pm && e.even) try { X.sparks(pm.position.x, pm.position.y + 0.4, pm.position.z, 12); X.play('xpTick', { n: 5 }); } catch (er) { /* */ } }
          if (e.k === 'next') { part.visible = true; midSave(A, 'evarim', D.snapshot()); hint(A); }
          if (e.k === 'row') { row = 1; helperRest(A); try { X.shot([-38, 48, 26], [-38, 19, 30], 1.6); X.play('bell'); } catch (er) { /* */ } }
          if (e.k === 'done') { const r = D.result(); setTimeout(() => finishAct(A, r, r.out, 'תשעה במקום'), 2600); }
        }
        A.drain(D, () => A.at());
      },
      draw(g, A) {
        if (D.phase === 'kevesh') { A.text('גשם (לוח היום): קודם זורים מלח על הכבש שלא יחליקו', A.W / 2, 106, { px: 15 }); }
        if (D.phase === 'walk') {
          const L = LOADS[D.loadK()], b = stepBtn(A), beat = (A.t % L.beat) / L.beat;
          A.button(b.x, b.y, 46 + 8 * (1 - beat), '👣', { label: L.name });
          const c = A.left(), k = A.scr(kohen.position.x, kohen.position.y + 3.6, kohen.position.z);
          A.disc(k.x, k.y, 50, 'rgba(30,20,10,.35)', D.wobble ? '#FF8A4A' : '#FFE9A0', 3); A.disc(k.x, k.y, 18, 'rgba(255,210,90,.18)', '#FFD24A', 2); A.disc(k.x + Math.max(-1.6, Math.min(1.6, D.cog / 1.25)) * 50, k.y, 11, D.wobble ? '#FF8A4A' : '#FFD24A');
          A.text('⇆ כובד', c.x, c.y, { px: 16 });
          A.text(`${L.name} · ${D.li + 1} מתוך ${D.list.length}`, A.W / 2, 106, { px: 15 });
        }
        if (D.phase === 'place') { const z = zOfU(PLACES[D.loadK()]); if (lv === 1) { const s = A.scr(E.west, yAt(z), z); A.disc(s.x, s.y, 26, null, '#FFD24A', 3); } if (drag) A.text('⬜', drag.x, drag.y, { px: 36, stroke: false }); else { const R = A.right(); A.text('⬜', R.x, R.y, { px: 36, stroke: false }); A.hand(R.x, R.y); } A.text('מחצי כבש ולמטה, במערבו', A.W / 2, 106, { px: 15 }); }
        if (D.phase === 'salt') { const pm = placed[placed.length - 1]; if (pm) { for (let i = 0; i < EV.CELLS; i++) { const q = cellScr(A, i); const v = D.salt[i]; const u = Math.min(1, v / EV.LO); A.disc(q.x, q.y, 17, 'rgba(60,20,10,.35)', v > EV.HI ? '#FF8A4A' : v >= EV.LO ? '#9FD08A' : 'rgba(255,233,160,.8)', 3); if (u > 0.05) A.disc(q.x, q.y, 15 * u, 'rgba(255,255,255,.92)'); } for (const q of grains) A.disc(q.x, q.y + q.t * 60, 2.2, '#FFFFFF'); if (!D.salt.some((v) => v > 0)) guide(A, cellScr(A, 0), cellScr(A, 5)); } A.text('שכבה דקה ושווה — לא מעט מדי ולא הרבה מדי', A.W / 2, 106, { px: 15 }); }
      },
      at() { return { x: E.west, y: FL + 6, z: zOfU(0.4) }; },
      dbg() { return { phase: D.phase, li: D.li, pos: D.pos, cog: +D.cog.toFixed(2), wobble: D.wobble, pts: D.pts, done: D.done }; },
      dispose() { quiet(false); if (fov1 != null) { X.camera.fov = fov1; X.camera.updateProjectionMatrix(); } },
    };
    function hint(A) { A.hint = D.phase === 'kevesh' ? 'שפשפו לאורך הכבש: מלח על כל הדרך' : D.phase === 'walk' ? 'ימין: צעד בקצב של המשא. שמאל: החזיקו את הכובד באמצע העיגול' : D.phase === 'place' ? 'גררו את החלק אל מקומו על הכבש, במערב' : D.phase === 'salt' ? 'שפשפו מעל החלק: מלח בשכבה שווה. הרימו כשהכול מכוסה' : ''; }
    function stepBtn(A) { const R = A.right(); return { x: R.x, y: R.y - 10 }; }
    function cellScr(A, i) { const pm = placed[placed.length - 1]; const s = A.scr(pm.position.x, pm.position.y + 0.3, pm.position.z); return { x: s.x - 48 + (i % 3) * 48, y: s.y - 4 + Math.floor(i / 3) * 42 }; }
    /* close over the part he laid down, the kohen a step aside: the work fills the picture */
    function near(A) { const pm = placed[placed.length - 1]; if (!pm) return; const p = pm.position; if (fov1 == null) fov1 = X.camera.fov; X.camera.fov += (30 - X.camera.fov) * 0.12; X.camera.updateProjectionMatrix(); try { X.track([p.x + 4.6, p.y + 5.4, p.z + 3.4], [p.x, p.y + 0.35, p.z], 3); } catch (e) { /* */ } kohen.position.set(p.x - 1.9, yAt(p.z - 0.6), p.z - 0.6); kohen.rotation.y = Math.PI / 2; kohen.rotation.z = 0; void A; }
    function pour(A, i) { const q = cellScr(A, i); for (let n = 0; n < 2; n++) grains.push({ x: q.x + (Math.random() - 0.5) * 26, y: q.y - 22 + Math.random() * 10, t: 0 }); }
    function cellAt(A, x, y) { if (!placed.length) return -1; let best = -1, bd = 44; for (let i = 0; i < EV.CELLS; i++) { const q = cellScr(A, i), d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = i; } } return best; }
    function helperRest(A) { const n = 9 - placed.length; for (let i = 0; i < n; i++) { const z = zOfU(0.05 + i * 0.11); const pm = wrapMesh(A, 0.9, 0.45, 0.7, '#E2DAC4'); pm.position.set(E.west, yAt(z) + 0.3, z); } }
    void salt; void row; void TOP;
    const act = act3d(m, X, def);
    act.bot = () => ({ D });
    return act;
  },
};
