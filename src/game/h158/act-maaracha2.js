/* ── build 158 ── h158/act-maaracha2.js — station 8 "המערכה השנייה והצתת האש" (rules: m-maaracha2.js).
 *  · THE HEAP: the logs lie by the SW corner of the top, each by its wood and thickness. RIGHT holds on a log = the lens (the bark, a
 *    crack plain); a drag carries it to one of the five places of the small pyre. Back to the heap = taken off.
 *  · THE SE'AH stands by the pyre, a real vessel: its gold LINE, and the coals each log will give fill it as the log lands (a thick one
 *    a big jump). Over the line the coals spill over the rim — seen.
 *  · THE TWO LOGS: two drags from the heap's side onto the great pyre in the east; the flame leaps.
 *  · THE LIGHTING: the flame climbs the small pyre log by log in the order they were laid; at each gap it WAITS until the LEFT thumb
 *    tilts the view the gap's way — while waiting it flickers and an arrow of fire points where (ChatGPT's condition). After the last
 *    log one lean east and the great pyre takes: both flames rise together, the coals pour into the se'ah. */
import { makeMaaracha2, M2, isGood } from './m-maaracha2.js';
import { WOODS } from '../h157/m-maaracha.js';
import { act3d, DP } from '../h139/act3d.js';
import { S2, TOP, visitOf, midSave, midGet, finishAct, quiet, lift, guide, logMesh, lens } from './kit158.js';
import { TITLES } from './plan158.js';
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-8 ──
import { OR } from '../olam/tnu-or.js';
import { lumps, flameMesh, coalLook } from '../olam/tnu-props.js';
import { zug } from '../olam/tnu-zug.js';   // ── bamai-2 ──
import { kohenMesh } from '../h157/kit157.js';
import { MK } from '../world/mekomot.js';
import { GOVA1 } from '../dmuyot/gova.js';

const P = S2.maaracha2, SE = P.seah, H = P.heap, GR = P.great;
const slotXZ = (s) => ({ x: P.x - 1.6 + s * 0.8, z: P.z });
const WIDE = { eye: [-40, 37.5, 19.5], aim: [-40, 26.4, 1.6] };
export const MAARACHA2_ACT = {
  icon: '🔥', title: TITLES.maaracha2,
  walkLine: () => `${TITLES.maaracha2} · מערכה לקטורת, בקרן מערבית דרומית`,
  stand() { return { ...MK.ramp, face: [P.x, P.z] }; },
  prepare() {},
  make(m, X) {
    const tone = { t: 0 };
    const lv = m.lv | 0 || 1;
    const D = makeMaaracha2({ lv, n: visitOf(X, 'maaracha2') });
    { const d = midGet({ X }, 'maaracha2'); if (d) D.restore(d); }
    let ev = 0, logs = {}, cap = null, fill = null, line = null, spill = null, flame = null, big = null, drag = null, held = null, lensOn = null, coal = 0, flick = 0, bigLogs = 0, pr = null;
    const def = {
      build(A) { A.hintY = 52;
        A.model = D;
        D.heap.forEach((q, i) => { const g = logMesh(A, q.w, q.thick, 2.6, q.crack); g.rotation.y = Math.PI / 2; g.position.set(H.x + (i % 3) * 1.1, TOP + 0.3 + Math.floor(i / 3) * 0.5, H.z - 1 + Math.floor(i / 3) * 0.3); logs[q.id] = g; g.userData.home = g.position.clone(); });
        // the se'ah: a wooden measure, its gold line at the target, the coals inside rising
        const T = A.T;
        const wall = new T.Mesh(new T.CylinderGeometry(0.9, 0.8, 2.4, 16, 1, true), A.mat('#8A6A3A', { side: T.DoubleSide, flatShading: true })); wall.position.set(SE.x, TOP + 1.2, SE.z); A.G.add(wall);
        fill = new T.Mesh(new T.CylinderGeometry(0.82, 0.8, 1, 16), A.mat('#FF6A2A', { emissive: '#FF4A00', emissiveIntensity: 0.6 })); fill.position.set(SE.x, TOP, SE.z); fill.scale.y = 0.01; A.G.add(fill);
        if (OR) { cap = new T.Mesh(lumps(T, 1.5, 6, 46), coalLook(A.mat('#2A1A14', { emissive: '#FF5A14', emissiveIntensity: 1.7, roughness: 1 }))); cap.visible = false; A.G.add(cap); }   // (coals lie in the se'ah; it was an orange lid)
        line = new T.Mesh(new T.TorusGeometry(0.92, 0.05, 6, 24), A.mat('#FFD24A', { emissive: '#FFD24A', emissiveIntensity: 0.8 })); line.rotation.x = Math.PI / 2; line.position.set(SE.x, TOP + 0.2 + 2 * 0.8, SE.z); A.G.add(line);
        spill = new T.Mesh(new T.ConeGeometry(1.3, 0.4, 12), A.mat('#FF7A2A', { emissive: '#FF4A00', emissiveIntensity: 0.8 })); if (TNUOT) spill.geometry = lumps(T, 2.2, 4, 40); spill.position.set(SE.x, TOP + (TNUOT ? 2.25 : 2.5), SE.z); spill.visible = false; A.G.add(spill);
        flame = new T.Mesh(new T.ConeGeometry(0.35, 0.9, 8), new T.MeshBasicMaterial({ color: '#FFB050' })); if (TNUOT) flame = flameMesh(T, 0.32, 1); flame.visible = false; A.G.add(flame);
        big = new T.Mesh(new T.ConeGeometry(1.1, 2.4, 8), new T.MeshBasicMaterial({ color: '#FFB050', transparent: true, opacity: 0.85 })); if (TNUOT) big = flameMesh(T, 0.95, 2.6); big.position.set(GR.x, TOP + (TNUOT ? 0.4 : 1.6), GR.z); big.visible = false; A.G.add(big);
        for (let s = 0; s < M2.SLOTS; s++) { const p = slotXZ(s); if (TNUOT) { const l = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(0.6, 2.4)), new T.LineBasicMaterial({ color: '#8A7A5C' })); l.rotation.x = -Math.PI / 2; l.position.set(p.x, TOP + 0.04, p.z); A.G.add(l); l.add(new T.Mesh(new T.PlaneGeometry(0.5, 2.3), new T.MeshBasicMaterial({ color: '#FFCF5A', transparent: true, opacity: 0.35 }))); } else A.box(0.6, 0.04, 2.4, A.mat('#3A332C', { transparent: true, opacity: 0.7 }), p.x, TOP + 0.02, p.z); }
        for (const l of D.laid) put(l.id, l.slot);
        A.stand = { x: P.x, z: P.z };
        quiet(true, { x0: -60, x1: -15, z0: -25, z1: 30 }, 0.15); ket(false);
        syncFill();
        if (GOVA1 && TNUOT) pr = zug(A, [kohenMesh(A), kohenMesh(A)], { len: 2.6, top: TOP, home: { x: H.x + 4.4, z: H.z, y: TOP + 0.6, a: Math.PI / 2 } });   // ── bamai-2 ── (each log carried by two)
      },
      cam() { return D.phase === 'build' ? P.cam : WIDE; },
      ready(A) { A.hint = D.phase === 'build' ? 'החזיקו גזר ובדקו: רק תאנה בלי סדק. גררו אל הקווים עד שהסאה מתמלאת לקו' : D.phase === 'two' ? 'שני גזרים על המערכה הגדולה "להרבות האש": גררו מזרחה' : hintLight(); if (lv === 3) X.line('לוח היום: שבת — שמונה סאין, עליהן בזיכי הלבונה', 3000); },
      claim(f, A) {
        if (D.done) return null;
        if (D.phase === 'build') { const id = logAt(A, f.x, f.y); if (!id) return null; held = id; drag = null; lensOn = { x: f.x, y: f.y }; return 'log'; }
        if (D.phase === 'two') { drag = { x: f.x, y: f.y - lift(f.y) }; return 'big'; }
        if (D.phase === 'light') return 'lean';
        return null;
      },
      move(f, A) {
        if (f.role === 'log') { if (Math.hypot(f.x - f.x0, f.y - f.y0) > 18) { lensOn = null; drag = { x: f.x, y: f.y - lift(f.y) }; } }
        if (f.role === 'big') drag = { x: f.x, y: f.y - lift(f.y) };
      },
      up(f, A) {
        if (f.role === 'log') {
          const id = held; held = null; lensOn = null; if (!drag) return; const at = drag; drag = null; setTimeout(() => { if (pr) pr.land(logs[id], Math.PI / 2); }, 0);
          const p = A.onPlane(at.x, at.y, { x: 0, y: TOP, z: 0 }); if (!p) return;
          const laidNow = D.laid.find((l) => l.id === id);
          if (Math.hypot(p.x - P.x, p.z - P.z) < 3) {
            if (laidNow) return;
            const s = Math.max(0, Math.min(M2.SLOTS - 1, Math.round((p.x - (P.x - 1.6)) / 0.8)));
            const r = D.lay(id, s);
            if (r === 'pasul') { A.pop(f.x, f.y - 90, D.heap.find((q) => q.id === id).w !== 'teena' ? 'הממונה: זה לא עץ תאנה' : 'הממונה: יש בו סדק — לא "יפה"', '#FFC0A0'); const g = logs[id]; g.position.set(H.x - 2.5, TOP + 0.3, H.z + 3); }
            else if (r && r !== 'full') { const l = D.laid.find((q) => q.id === id); put(id, l.slot); A.snd('thud'); A.buzz(10); syncFill(); if (r === 'exact') { A.snd('chime'); try { X.sparks(SE.x, TOP + 2.2, SE.z, 16); } catch (e) { /* */ } } if (r === 'over') A.pop(A.W / 2, 220, 'הגחלים עולות מעל הקו: הורידו גזר', '#FFC0A0'); }
          } else if (laidNow) { D.take(id); const g = logs[id]; g.position.copy(g.userData.home); g.rotation.set(0, Math.PI / 2, Math.PI / 2); syncFill(); }
        }
        if (f.role === 'big') { const at = drag; drag = null; if (!at) return; const p = A.onPlane(at.x, at.y, { x: 0, y: TOP, z: 0 }), c = A.scr(GR.x, TOP + 0.6, GR.z), on = (q) => Math.hypot(q.x - c.x, q.y - c.y) < 70; if (on(f) || on(at) || (p && Math.hypot(p.x - GR.x, p.z - GR.z) < 4)) { D.two(); bigLogs++; const g = logMesh(A, 'teena', 2, 3); g.position.set(GR.x, TOP + 0.9 + bigLogs * 0.35, GR.z + (bigLogs - 1.5) * 0.9); if (pr) pr.land(g, 0); try { X.sparks(GR.x, TOP + 1.4, GR.z, 18); X.play('light'); } catch (e) { /* */ } } }
      },
      frame(dt, A) { if (pr) {
          let w = null; const p = drag && (held || D.phase === 'two') ? A.onPlane(drag.x, drag.y, { x: 0, y: TOP + 1.2, z: 0 }) : null;
          if (p) { const src = held ? logs[held] : Object.values(logs)[0]; w = { src, x: Math.max(-51, Math.min(-25, p.x)), z: Math.max(-10, Math.min(11, p.z)), y: TOP + 1.75, a: Math.PI / 2 }; }
          for (const q in logs) logs[q].visible = !(held && drag && String(held) === q) || !pr.G.visible;
          pr.step(dt, w, D.done);
        }
        if (cap) { cap.visible = fill.scale.y > 0.05; cap.position.set(fill.position.x, fill.position.y + fill.scale.y / 2 - 0.12, fill.position.z); }
        if (D.phase === 'light') {
          let t = 0; for (const f of A.F.values()) if (f.role === 'lean') t = Math.max(-1, Math.min(1, (f.x - f.x0) / DP.slider));
          D.lean(t, dt);
          // (rule 67 round 1, Gemini: a rising pitch as the lean comes to the gap's way, a click when the flame catches it)
          if (D.wait) { const way = D.gapWay(D.at), near = way === 0 ? 1 - Math.min(1, Math.abs(t) / 0.6) : Math.max(0, Math.min(1, (t * way) / 0.35)); tone.t -= dt; if (tone.t <= 0 && near > 0.05) { tone.t = 0.16 - near * 0.08; try { X.play('xpTick', { n: Math.round(near * 7) }); } catch (er) { /* */ } A.buzz(Math.round(2 + near * 6)); } }
          const a = D.laid[Math.min(D.at, D.laid.length - 1)], b = D.at + 1 < D.laid.length ? D.laid[D.at + 1] : null;
          const pa = slotXZ(a.slot), pb = b ? slotXZ(b.slot) : { x: GR.x, z: GR.z };
          const u = D.prog; flame.visible = true; flame.position.set(pa.x + (pb.x - pa.x) * u * (D.wait ? 0 : 1), TOP + 0.8, pa.z + (pb.z - pa.z) * u * (D.wait ? 0 : 1));
          flick += dt; flame.scale.set(1, D.wait ? 0.7 + 0.25 * Math.sin(flick * 18) : 1.2, 1);
        }
        if (coal > 0) { coal -= dt; fill.scale.y = 1.6; fill.position.y = TOP + 1; fill.material.emissiveIntensity = 0.6 + 0.4 * Math.sin(A.t * 9); }
        for (; ev < D.events.length; ev++) {
          const e = D.events[ev];
          if (e.k === 'laid' && logs[e.id]) { put(e.id, e.slot); syncFill(); }   // (idempotent with the drag's own put: a laid log always stands in its slot)
          if (e.k === 'exact') { A.hint = 'בדיוק חמש! עכשיו שני גזרים על המערכה הגדולה, "להרבות האש"'.replace('חמש', D.target === 3 ? 'שלוש' : D.target === 8 ? 'שמונה' : 'חמש'); midSave(A, 'maaracha2', D.snapshot()); wide(); }
          if (e.k === 'lightStart') { A.hint = hintLight(); try { const c = P.cam; X.shot([c.eye[0] - 4.5, c.eye[1], c.eye[2]], [c.aim[0] - 4.5, c.aim[1], c.aim[2]], 1.2); } catch (er) { /* */ } }   // (27.12: the flame he leans was at the picture's edge)
          if (e.k === 'jump') { A.snd('light'); A.snd('chime'); A.buzz(8); const l = D.laid[e.gap]; if (l) { const g = logs[l.id]; g.material = A.mat('#C85A2A', { emissive: '#FF4A00', emissiveIntensity: 0.7 }); } }
          if (e.k === 'both') { wide(); ket(true); big.visible = true; flame.scale.set(2, 2.4, 2); try { X.sparks(P.x, TOP + 2, P.z, 30); X.sparks(GR.x, TOP + 3, GR.z, 30); X.play('fanfare'); X.line('הקול הראשון של היום מן ההר: שתי הלהבות עולות', 2600); } catch (er) { /* */ } coal = 2; }
          if (e.k === 'done') { const r = D.result(); setTimeout(() => finishAct(A, r, r.out, 'שתי האשים בוערות'), 1800); }
        }
        A.drain(D, () => A.at());
      },
      draw(g, A) {
        if (D.phase === 'build') {
          A.text(`בסאה: ${D.fill()} מתוך ${D.target}`, A.W / 2, 106, { px: 16, c: D.fill() > D.target ? '#FFC0A0' : '#FFE9A0' });
          if (lensOn && held) { const q = D.heap.find((x) => x.id === held); lens(A, lensOn.x, lensOn.y, q.w === 'teena' ? '🪵' : q.w === 'zayit' ? '🫒' : q.w === 'gefen' ? '🍇' : '🪵', q.crack || q.w !== 'teena', q.crack ? 'סדק בקליפה' : `${WOODS[q.w] ? WOODS[q.w].name : q.w}: ${WOODS[q.w] ? WOODS[q.w].look : ''}`, true); A.text(`עובי ${q.thick} · ${q.thick} סאין`, lensOn.x, lensOn.y - 30, { px: 13 }); }
          if (drag && !pr) A.text('🪵', drag.x, drag.y, { px: 36, stroke: false });
          const s = A.scr(SE.x, TOP + 2.8, SE.z); A.text('הסאה', s.x, s.y, { px: 13 }); if (!D.laid.length) { const q = D.heap.find((x) => x.w === 'teena' && !x.crack && !x.out), h = q && logs[q.id].position; if (h) guide(A, A.scr(h.x, h.y, h.z), A.scr(P.x, TOP + 0.3, P.z)); }
        }
        if (D.phase === 'two') { const s = A.scr(GR.x, TOP + 0.5, GR.z); A.disc(s.x, s.y, 34, 'rgba(255,140,60,.18)', '#FFB050', 3); A.text(`המערכה הגדולה · ${D.big} מתוך 2`, s.x, s.y + 48, { px: 13 }); if (drag) { if (!pr) A.text('🪵', drag.x, drag.y, { px: 36, stroke: false }); } else { const R = A.right(); A.text('🪵', R.x, R.y, { px: 36, stroke: false }); A.hand(R.x, R.y); } }
        if (D.phase === 'light') {
          const L = A.left(); A.hslider(L.x - 80, L.y, (D.tilt + 1) / 2, { label: 'הטיית הלהבה' });
          if (D.wait) { const w = D.gapWay(D.at), q = A.scr(flame.position.x, TOP + 1.8, flame.position.z); A.text(w > 0 ? '➡' : w < 0 ? '⬅' : '⬆', q.x + (w || 0) * 30, q.y - 20 + 4 * Math.sin(A.t * 8), { px: 30, c: '#FFB050' }); }
          A.text(`הלהבה עברה ${D.at} מתוך ${D.laid.length} גזרים`, A.W / 2, 106, { px: 15 });
        }
      },
      at() { return { x: P.x, y: TOP + 2, z: P.z }; },
      dbg() { return { phase: D.phase, fill: D.fill(), target: D.target, laid: D.laid.length, at: D.at, wait: D.wait, pts: D.pts, done: D.done }; },
      dispose() { quiet(false); ket(true); },
    };
    /* the world's own second pyre burns only when he has lit it */
    function ket(on) { try { globalThis.__T.life.setKetoret(on); } catch (e) { /* */ } }
    /* both fires in one picture for what comes after the measure */
    function wide() { try { X.shot(WIDE.eye, WIDE.aim, 1.4); } catch (e) { /* */ } }
    function hintLight() { return 'שמאל: הטו את הלהבה לכיוון הגזר הבא. היא מחכה עד שההטיה נכונה'; }
    function put(id, slot) { const g = logs[id], p = slotXZ(slot); g.rotation.set(0, 0, Math.PI / 2); g.rotation.y = 0; g.position.set(p.x, TOP + 0.35, p.z); g.rotation.set(Math.PI / 2, 0, 0); }
    function syncFill() { const f = Math.min(D.fill(), D.target + 1) / D.target; fill.scale.y = Math.max(0.01, f * 1.6); fill.position.y = TOP + 0.2 + fill.scale.y / 2; spill.visible = D.fill() > D.target; }
    function logAt(A, x, y) { let best = null, bd = 50; for (const q of D.heap) { if (q.out) continue; const g = logs[q.id], s = A.scr(g.position.x, g.position.y, g.position.z), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = q.id; } } return best; }
    void isGood;
    const act = act3d(m, X, def);
    act.bot = () => ({ D });
    return act;
  },
};
