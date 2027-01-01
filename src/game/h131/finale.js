/* ── build 131 ── h131/finale.js — part 4 of stage 08, "הסיום" (spec docs/specs/shlav-08-he.md, part 4: one work). THE
 * FRAME-AND-FINALE LANE'S FILE.
 * After the pour has set (all three sections and the crews' rest: BOOK.s08.yesod whole), the work in four beats:
 *   down   the frame men take the frame's boards down (it was the mould; its work is done)
 *   pull   the timbers out: two thumbs hold a timber's end at the south-east corner and pull (spec: "שני אגודלים אוחזים בקצה הקורה
 *          ומושכים"); by mouse one drag, and a crew man holds the other side. The south timber first, along its length east: the east
 *          one is held at the corner by it until it is out, then it comes south. A timber gives way late, with a deep sound of heavy
 *          wood and the screen's shake; the crew carries it to the pile. The strip along the south and the east stays empty, no yesod
 *          (רמב"ם בית הבחירה ב, י; the timbers as a body of wood: ב, טז; their length המחשה). The camera lifts a little by itself first
 *   white  the left hand wipes a cloth soaked in lime over the yesod (במפה, ולא בכף ברזל: מידות ג, ד; whitening during the building
 *          המחשה): the lime is where the cloth went (the material is the gauge); the patches of the pour stay a little grey
 *   water  the kohen tilts the jar onto the yesod: the water runs to the south-west corner and goes down the two holes (מידות ג, ב),
 *          heard going down; then the camera rises over the court: one white step, square, the empty strip along its south and east
 * No iron and no sound of iron anywhere: wood, stone, cloth, water. The rules: frame-model.js (FIN, finFresh, wipe, cover, pullable,
 * waterPath, finResult). Every place: BOOK.s08 (wood, reeds, yesod, stakes, work.lime / jar / water / logs, stand.south, cam.end).
 *   FINALE_ACT = { icon, title, walkLine, stand, prepare, make(m, X) → act }
 */
import { dab } from '../olam/tnu-pic.js';   // ── tzevet-10 ── (one soft brush: object 45)
import { OR } from '../olam/tnu-or.js';
import { BOOK } from '../world/grid.js';
import { LINES, QUICK } from './model.js';
import { FIN, finLoad, finSave, wipe, cover, clothStep, whiteAll, pullable, waterPath, finResult, cellsOf, STAKE, SIDES } from './frame-model.js';
import { fmats, beamMesh, setBeam, frameHold, siteTidy, figDbg } from './frame3d.js';
import { box } from './world.js';
import { inPatch } from './pourlv.js';
import { createVoices } from '../h129/sound129.js';
import { fingers, MOUSE } from '../h113/acts.js';
import { createGang, createBeat, onPlane, clamp, ease, lerp } from '../h109/kit.js';
import { LOOK_RING_K } from '../world/look.js';
import { KELIM } from '../olam/tnu-kelim.js';   // ── tzevet-1 ── (tools and machines, 01-kelim.md; ?kelim=0 = as before)

const S8 = BOOK.s08, W8 = S8.work, F = S8.floor, Y1 = S8.top, WD = S8.wood, MID = S8.mid;
/** the act's shots ([eye], [aim]; המחשה) and numbers: the grip's reach round a timber's end (px), how far the crew carries a timber
 *  out (amot), the cloth's lag (1/s), the jar's tilt per px, the water's spread */
export const NK = Object.freeze({
  DOWN: W8.cam.down, PULL: { S: W8.cam.pullS, E: W8.cam.pullE },
  WHITE: W8.cam.white, WOFF: W8.cam.whiteOff,
  WATER: W8.cam.water, RISE: W8.cam.rise,
  GRIP: 110, GRIPM: 60, OUT: 12, CLOTH: 6, TILT: 110, ON: 0.3,
  // (b131 look round) the lens; the pullers on the ropes (how many, the first one's distance from the timber's end, the gap between
  // them, amot); how far the pull's shot follows the timber out (amot)
  FOV: 52, CARRY: 5.5, GIVE: 0.75, SHAKE: 0.35, PULLN: 3, ROPE0: 2.4, ROPEG: 1.7, FOLLOW: 4, SLIDE: 2.2,
});
/** the act's words (what to do: at most five words) */
export const NLINES = Object.freeze({
  down: 'הצוות מוריד את המסגרת',
  pull: 'שני אגודלים: שלפו את הקורה',
  pullM: 'גררו: שלפו את הקורה',
  two: 'בשני אגודלים יחד',
  held: 'הקורה הדרומית מחזיקה אותה',
  empty: 'כאן אין יסוד: הרצועה נשארת ריקה',
  white: 'העבירו את המפה על היסוד',
  cloth: 'מסיידים במפה · כפיס של ברזל אסור כאן (מידות ג, ד)',
  crew: 'הצוות מלבין את השאר',
  water: 'הטו את הכד',
});
const TIMBER = Object.freeze({
  S: Object.freeze({ box: WD.S, dir: [1, 0] }),     // (along its length, east: out past the corner once the frame is down)
  E: Object.freeze({ box: WD.E, dir: [0, 1] }),     // (along its length, south: once the south timber is out of the corner)
});
const GRIP_AT = [WD.joint[0], WD.joint[1]];
const BUZZ = Object.freeze('40 30 75'.split(' ').map(Number));   // (a timber giving way: the device's buzz, ms)

export const FINALE_ACT = {
  icon: '💧',
  title: 'הסיום',
  walkLine: () => 'הסיום: שולפים, מלבינים ושופכים מים',
  stand() { const s = S8.stand.south; return { x: s[0], z: s[1], face: [s[0], s[1] - 4] }; },
  prepare() {},
  make(m, X) {
    const T = X.THREE, Mo = X.M, V = createVoices(X.sfx), Mt = fmats(X);
    const root = new T.Group(); root.name = 'h131-finale-act'; X.props.root.add(root);
    const Fs = finLoad(Mo.workOf('finale')), resumed = !!Mo.workOf('finale');
    const A = { t: 0, ev: [], fl: null, busy: 0, step: Fs.step, pull: null, tw: [], one: 0, saidTwo: 0, hintK: '', lastCov: 0, done: 0, tilt: 0, front: 0, drain: 0, pourT: 0 };
    const ev = (e) => { A.ev.push(e); if (A.ev.length > 16) A.ev.shift(); };
    // (b131: a cut and the man set by it are done inside the act's frame — between the figures gate (before the act) and the camera's
    //  step (after it); from a finger's lift or a wait's end the man stood at the new place one frame under the old picture, cut)
    const inFrame = (fn) => { (A.q = A.q || []).push(fn); };
    const keep = () => { Fs.step = A.step; Mo.keep('finale', finSave(Fs)); X.save(); };
    const cam0 = X.camera, fov0 = cam0.fov;
    const lens = (f) => { try { cam0.fov = f; cam0.updateProjectionMatrix(); } catch (e) { /* */ } };
    const shot = (S, d = 1.2) => { A.pose = [S[0].slice(), S[1].slice()]; X.shot(S[0].slice(), S[1].slice(), d); };
    // ── b131 (the owner's figure rule): a man is in the picture only when the step needs him, whole, working with his tool in hand;
    // never cut by the frame's edge, never between the eye and the work — otherwise he is out for the step. The act places its men by
    // the figures gate's own test (h128/figgate.js: his standing box, 3.9 amot by 1.1, at the act's shot and at the look's u 0.3
    // lens; the work's focus at()), held a little in from the edge, against the shot the act has set (A.pose) and, once the camera is
    // there, the camera itself (a follow shot's lag)
    const GC = new T.PerspectiveCamera(), GV = new T.Vector3(), GE = 0.94, GF = 0.17;
    const GU = (f) => (2 * Math.atan((1 + LOOK_RING_K.NEAR * Math.min(1, 0.3 / LOOK_RING_K.KEEP_U0)) * Math.tan((f * Math.PI) / 360)) * 180) / Math.PI;
    function gTest(x, y, z, s) {
      // (whole on the screen at this lens, and not over the work's focus nearer the eye than it)
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const dy of [0, 3.9 * s]) for (const dx of [-0.55, 0.55]) for (const dz of [-0.55, 0.55]) {
        GV.set(x + dx * s, y + dy, z + dz * s).applyMatrix4(GC.matrixWorldInverse); if (GV.z > -0.05) return false;
        GV.applyMatrix4(GC.projectionMatrix); if (Math.abs(GV.x) > GE || Math.abs(GV.y) > GE) return false;
        x0 = Math.min(x0, GV.x); x1 = Math.max(x1, GV.x); y0 = Math.min(y0, GV.y); y1 = Math.max(y1, GV.y);
      }
      const d = Math.hypot(x - GC.position.x, y + 1.95 * s - GC.position.y, z - GC.position.z);
      GV.set(MID[0], Y1, MID[1]); const fd = GV.distanceTo(GC.position); GV.applyMatrix4(GC.matrixWorldInverse);
      if (GV.z < -0.05) { GV.applyMatrix4(GC.projectionMatrix); if (d < fd - 1 && x0 < GV.x + GF && x1 > GV.x - GF && y0 < GV.y + GF && y1 > GV.y - GF) return false; }
      return true;
    }
    function whole(x, y, z, s = 1) {
      const P = A.pose; if (!P) return true;
      const asp = cam0.aspect || 1.6, f0 = NK.FOV, fr = cam0.fov || NK.FOV;   // (the act's own lens: the look widens the camera's, the gate tests the act's)
      for (const f of [f0, GU(f0)]) { GC.position.set(P[0][0], P[0][1], P[0][2]); GC.up.set(0, 1, 0); GC.lookAt(P[1][0], P[1][1], P[1][2]); GC.fov = f; GC.aspect = asp; GC.updateProjectionMatrix(); GC.updateMatrixWorld(true); if (!gTest(x, y, z, s)) return false; }
      // (the camera itself, once it has come to the shot: a follow shot chases its aim)
      const c = cam0.position, dc = Math.hypot(c.x - P[0][0], c.y - P[0][1], c.z - P[0][2]);
      if (dc < 4 && A.step === 'pull') { cam0.updateMatrixWorld(true); GC.position.copy(c); GC.quaternion.copy(cam0.quaternion); GC.fov = Math.min(fr, f0); GC.aspect = asp; GC.updateProjectionMatrix(); GC.updateMatrixWorld(true); if (!gTest(x, y, z, s)) return false; }
      // (and once the camera rests on the shot, the figures gate's own probe on the director's own pose — the one word that counts)
      if (dc < 0.5) { try { const G = globalThis.__FIG; if (G && G.probe) { const r = G.probe(x, y, z, { x: MID[0], y: Y1, z: MID[1] }); if (!r.on || r.cut || r.between) return false; } } catch (e) { /* */ } }
      return true;
    }
    /** the nearest place to (x, z) within r amot where a man stands whole in the shot (null: none) */
    function fitNear(x, z, y, r) {
      if (whole(x, y, z)) return [x, z];
      for (let rr = 0.5; rr <= r; rr += 0.5) { let best = null, bd = 1e9; for (let k = 0; k < 16; k++) { const an = (k * Math.PI) / 8, qx = x + Math.cos(an) * rr, qz = z + Math.sin(an) * rr; if (whole(qx, y, qz)) { const dd = Math.hypot(qx - x, qz - z); if (dd < bd) { bd = dd; best = [qx, qz]; } } } if (best) return best; }
      return null;
    }
    /** where the man with the cloth kneels by the cloth at (x, z): beside it — behind it from the eye first, then at its sides, then
     *  beyond it — the first place the shot has him whole and clear of the work (null: none; the cloth does not go there) */
    const MANAT = [[0.4, 1.4], [-0.4, 1.4], [1.4, 0.3], [-1.4, 0.3], [0.4, -1.4], [-0.4, -1.4]];
    function manPlace(x, z) { for (const [dx, dz] of MANAT) if (whole(x + dx, Y1, z + dz)) return [x + dx, z + dz]; return null; }
    /** (backstop only: a man the step's shot no longer has whole — the act's placing should never come to it; counted, __H131_OUT) */
    function takeOut(w, why) { const i = crew.indexOf(w); if (i >= 0) crew.splice(i, 1); if (w.rope != null && ropes[w.rope]) ropes[w.rope].visible = false; gang.remove(w); A.outN = (A.outN || 0) + 1; ev('out:' + why); try { (globalThis.__H131_OUT = globalThis.__H131_OUT || []).push(why); } catch (e) { /* */ } }
    function guard() {
      for (const w of crew.slice()) {
        if (!w.a || !w.a.alive || (w.cloth && A.step === 'white')) continue;   // (the man with the cloth is placed by whiteStep)
        const y = w.a.fixedY != null ? w.a.fixedY : F, s = (w.a.s || 1.1) / 1.1;
        let ok = whole(w.a.x, y, w.a.z, s);
        if (ok && w.rope != null && tim[w.tk]) { const p = puller(w.tk, w.rope, visS(tim[w.tk])); ok = whole(p[0], y, p[1], s); }
        if (!ok) takeOut(w, A.step);
      }
    }
    // (an ease from far cuts: eased from the walk's or an earlier work's place, the camera crossed the court's walls)
    const cutOr = (p, d) => { const c = cam0.position; return Math.hypot(c.x - p[0], c.y - p[1], c.z - p[2]) > 60 ? 0 : d; };
    /** the cloth's shot: close and low behind the man wiping, over the part of the yesod still grey nearest the cloth (taken when the
     *  hand is lifted, so the place under a still finger never runs) */
    /** the cloth's close shot over (x, z): from the south first; where the man by it would stand between the eye and the work's
     *  middle (the grey on the line from the south to it) the eye goes round it until he kneels there whole and clear */
    function clothEye(x, z, pref) {
      const ax = clamp(x, FIN.X0 + 2, FIN.X0 + FIN.NX - 2), az = clamp(z, FIN.Z0 + 2, FIN.Z0 + FIN.NZ - 2), O = NK.WOFF, aim = [ax, Y1, az], p0 = A.pose;
      // (pref: the side the eye stood on before is tried first — a following shot does not swing round for nothing)
      const turns = []; if (pref != null) turns.push(pref); for (let q = 0; q < 8; q++) turns.push((q % 2 ? 1 : -1) * Math.ceil(q / 2) * (Math.PI / 4));
      for (const r of turns) {
        const c = Math.cos(r), s = Math.sin(r), e = [ax + O[0] * c + O[2] * s, Y1 + O[1], az - O[0] * s + O[2] * c];
        A.pose = [e, aim]; const ok = !!manPlace(x, z); A.pose = p0; if (ok) { A.eyeTurn = r; return [e, aim]; }
      }
      ev('cloth:noshot'); return [[ax + O[0], Y1 + O[1], az + O[2]], aim];
    }
    function clothShot(d) {
      let bx = CL.x, bz = CL.z, bd = 1e9;
      for (let c = 0; c < CELLS.length; c++) if (CELLS[c] && !Fs.mask[c]) { const x = FIN.X0 + (c % FIN.NX) + 0.5, z = FIN.Z0 + Math.floor(c / FIN.NX) + 0.5, dd = Math.hypot(x - CL.x, z - CL.z); if (dd < bd) { bd = dd; bx = x; bz = z; } }
      // (the grey cell itself in the picture's middle: held in from the edge, the bottom rows fell under the instruction line for good)
      const at0 = [bx, bz], [eye, aim] = clothEye(bx, bz); A.pose = [eye, aim];
      // (b131: when the man takes his cloth to the next grey the picture cuts with him — an ease left him cut at the edge or under the
      //  top bar while the camera travelled; with a hand still down the shot only eases)
      X.shot(eye, aim.slice(), A.fl == null ? 0 : cutOr(eye, d)); A.cshot = [aim[0], aim[2]];
      // (the man takes his cloth to that grey: he kneels by it, whole in the new picture, set there while the camera moves)
      if (A.fl == null) { const at = at0; CL.x = CL.tx = at[0]; CL.z = CL.tz = at[1]; A.wiped = 1; }
      clothMan(true);
    }
    /** is there grey left near where the cloth's shot looks (else it moves on: also when a hand lifted off the yesod's edge) */
    /** the grey a finger can wipe in this picture: on the screen, clear of the top bar and of the instruction line — row by row
     *  (j: [screen points]); one test for the shot (move on when it is empty) and for the hint and the probes' player */
    // (b131, PC run 6: the grey a finger can wipe is where the finger touches the world: not under the top bar, the goal's pill, the line
    //  or any other part of the page laid over the picture — the page itself says which element is there)
    const onCanvas = (x, y) => { try { const e = document.elementFromPoint(x, y); if (!e || e.tagName === 'CANVAS') return true; const r = e.getBoundingClientRect(); return r.width * r.height > 0.6 * innerWidth * innerHeight; } catch (err) { return true; } };   // (a layer over the whole screen is the world's own)
    function wipeable() {
      const W = innerWidth, H = innerHeight, rows = new Map();
      for (let c = 0; c < CELLS.length; c++) {
        if (!CELLS[c] || Fs.mask[c]) continue; const i = c % FIN.NX, j = Math.floor(c / FIN.NX);
        const q = X.scr(FIN.X0 + i + 0.5, Y1, FIN.Z0 + j + 0.5);
        if (q.on !== false && q.x > 40 && q.x < W - 40 && q.y > 120 && q.y < H - 100 && onCanvas(q.x, q.y)) { if (!rows.has(j)) rows.set(j, []); rows.get(j).push([Math.round(q.x), Math.round(q.y)]); }
      }
      return rows;
    }
    const greyNear = () => wipeable().size > 0;
    // ── b131 look round 2 (F7): the rows of the court's rings north of the altar — black marks behind every finale picture — hidden
    // while the finale runs (small low meshes in the book's box, not the act's own or a figure's); back when it ends
    const ringHid = [];
    function ringsShow(on) {
      if (on) { for (const o of ringHid) o.visible = true; ringHid.length = 0; return; }
      let top = X.props.root; while (top.parent) top = top.parent;
      const bs = new T.Sphere(), Z = W8.cam.rings;
      top.traverse((o) => {
        if (!o.isMesh || !o.visible || o.isInstancedMesh || !o.geometry || ringHid.includes(o)) return;
        for (let q = o; q; q = q.parent) if (q === X.props.root || /^actor/.test(q.name || '')) return;
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if (!o.geometry.boundingSphere) return;
        bs.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld); const c = bs.center;
        if (bs.radius < 1.4 && c.x > Z[0] && c.x < Z[2] && c.z > Z[1] && c.z < Z[3] && c.y < F + 1.2 && c.y > F - 0.6) { o.visible = false; ringHid.push(o); }
      });
    }
    const visS = (Tm) => (Tm.free ? Tm.s : Tm.s * NK.SLIDE);
    /** the pull's shot follows the timber out (from the side, behind its pullers) */
    function pullCam(k) {
      // (b131: and the whole way the crew carries it out — the pullers and the man at its other end walk with it, the shot with them)
      const Tm = tim[k], v = visS(Tm), C = NK.PULL[k], D = TIMBER[k], s = Math.min(NK.FOLLOW, v) * 0.6 + Math.max(0, v - NK.FOLLOW), o = [D.dir[0] * s, 0, D.dir[1] * s];
      const e = C[0].map((q, i) => q + o[i]), t = C[1].map((q, i) => q + o[i]); A.pose = [e, t]; X.track(e, t, Tm.free ? 9 : 2.5);
    }
    const B = createBeat(X), gang = createGang(X);
    // ── the world's own timbers (world.js, or the pour lane's) hidden while this act draws its own, which come out
    const hid = [];
    function hideWorld() {
      const near = (m, b) => { const p = m.getWorldPosition(new T.Vector3()); return Math.abs(p.x - (b[0] + b[2]) / 2) < 0.3 && Math.abs(p.z - (b[1] + b[3]) / 2) < 0.3 && p.y > F - 0.1 && p.y < Y1 + 0.2; };
      X.props.root.traverse((o) => {
        if (!o.isMesh || !o.visible || o === root || hid.includes(o)) return;
        for (let q = o; q; q = q.parent) if (q === root) return;
        const s = o.scale; if (!(s.x > 0.5 && s.z > 0.5)) return;
        if ((near(o, WD.S) && Math.abs(s.x - (WD.S[2] - WD.S[0])) < 1.2) || (near(o, WD.E) && Math.abs(s.z - (WD.E[3] - WD.E[1])) < 1.2)) { o.visible = false; hid.push(o); }
      });
    }
    // ── the frame's boards (only while the crew takes them down), the timbers, the lime trough, the cloth, the jar, the white, the water
    const boards = Object.entries(SIDES).map(([s, [a, b]]) => { const mb = beamMesh(X, Mt.y8frame, root); setBeam(mb, STAKE[a], STAKE[b], MID); return { s, mb, a: STAKE[a], b: STAKE[b] }; });
    const cracked = new Set(Mo.marksOf('frame.crack').map((q) => ['N', 'E', 'S', 'W'][(q.n | 0) % 4]));
    for (const b of boards) if (cracked.has(b.s)) b.mb.material = Mt.y8woodR;
    const tim = {};
    for (const [k, D] of Object.entries(TIMBER)) { const b = D.box, g = new T.Group(); root.add(g); box(X, Mt.y8woodD, b[0], F, b[1], b[2], Y1, b[3], g); tim[k] = { g, s: 0, sT: 0, free: 0, gone: 0 }; }
    const trough = new T.Group(); root.add(trough);
    { const [x, z] = W8.lime; box(X, Mt.y8wood, x - 1.1, F, z - 0.55, x + 1.1, F + 0.5, z + 0.55, trough); box(X, Mt.y8lime, x - 0.95, F + 0.5, z - 0.4, x + 0.95, F + 0.52, z + 0.4, trough); }
    const cloth = new T.Mesh(new T.BoxGeometry(1.3, 0.12, 0.9, 3, 1, 2), Mt.y8cloth); cloth.castShadow = true; root.add(cloth);
    { const p = cloth.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.sin(p.getX(i) * 5) * 0.04); p.needsUpdate = true; cloth.geometry.computeVertexNormals(); }
    cloth.position.set(W8.lime[0], F + 0.6, W8.lime[1]);
    const CL = { x: W8.lime[0], z: W8.lime[1], tx: W8.lime[0], tz: W8.lime[1] };
    // the jar (a modelled clay jar: a lathe), on the floor by the strip until the kohen lifts it
    const jar = new T.Group(); root.add(jar);
    { const pts = [[0, 0], [0.32, 0.02], [0.46, 0.35], [0.5, 0.7], [0.42, 1.05], [0.2, 1.25], [0.17, 1.45], [0.24, 1.52]].map(([r, y]) => new T.Vector2(r, y));
      const body = new T.Mesh(new T.LatheGeometry(pts, 14), Mt.y8clay); body.castShadow = true; jar.add(body);
      for (const s of [-1, 1]) { const h = new T.Mesh(new T.TorusGeometry(0.17, 0.045, 5, 10, Math.PI), Mt.y8clay); h.position.set(s * 0.33, 1.15, 0); h.rotation.z = s * -Math.PI / 2; jar.add(h); } }
    jar.position.set(W8.jar[0], F, W8.jar[1]);
    // the white on the yesod: a canvas over the poured place, a cell an amah (the patches a little grey)
    const CPX = OR ? 16 : 8, cv = document.createElement('canvas'); cv.width = FIN.NX * CPX; cv.height = FIN.NZ * CPX;
    const cx = cv.getContext('2d'), tex = new T.CanvasTexture(cv); try { tex.colorSpace = T.SRGBColorSpace; } catch (e) { /* */ }
    const whiteM = new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const white = new T.Mesh(new T.PlaneGeometry(FIN.NX, FIN.NZ), whiteM); white.rotation.x = -Math.PI / 2; white.position.set(FIN.X0 + FIN.NX / 2, Y1 + 0.025, FIN.Z0 + FIN.NZ / 2); white.renderOrder = 4; root.add(white);
    const CELLS = cellsOf(), patch = new Set();
    // (the pour's patch: the same ragged outline the world draws after the finale, pourlv.js inPatch; a cell whose middle is in it)
    for (const q of Mo.marksOf('pour.hollow')) if (Array.isArray(q.at)) { const i0 = Math.floor(q.at[0] - FIN.X0), j0 = Math.floor(q.at[1] - FIN.Z0); for (let j = j0 - 3; j <= j0 + 3; j++) for (let i = i0 - 3; i <= i0 + 3; i++) if (i >= 0 && i < FIN.NX && j >= 0 && j < FIN.NZ && inPatch(FIN.X0 + i + 0.5, FIN.Z0 + j + 0.5, q.at[0], q.at[1], q.n)) patch.add(j * FIN.NX + i); }
    const shade = (c) => { const h = ((c * 2654435761) >>> 0) % 17; return patch.has(c) ? `rgb(${222 + h % 6},${214 + h % 5},${196 + h % 7})` : `rgb(${246 + h % 9},${244 + h % 8},${236 + h % 9})`; };
    function paint(all) {
      if (all) cx.clearRect(0, 0, cv.width, cv.height);
      for (let c = 0; c < CELLS.length; c++) if (CELLS[c] && Fs.mask[c] && (all || !A.painted[c])) { A.painted[c] = 1; const i = c % FIN.NX, j = Math.floor(c / FIN.NX); if (OR) dab(cx, i * CPX, j * CPX, CPX, shade(c), c); else { cx.fillStyle = shade(c); cx.fillRect(i * CPX, j * CPX, CPX, CPX); } }
      tex.needsUpdate = true;
    }
    A.painted = new Uint8Array(CELLS.length);
    // the water on the yesod: a canvas of its own, the way it runs (waterPath)
    const wv = document.createElement('canvas'); wv.width = cv.width; wv.height = cv.height; const wx = wv.getContext('2d'), wtex = new T.CanvasTexture(wv);
    const waterM = new T.MeshStandardMaterial({ map: wtex, transparent: true, roughness: 0.05, metalness: 0.15, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
    const water = new T.Mesh(new T.PlaneGeometry(FIN.NX, FIN.NZ), waterM); water.rotation.x = -Math.PI / 2; water.position.set(white.position.x, Y1 + 0.04, white.position.z); water.renderOrder = 5; root.add(water);
    const WP = waterPath(), segL = WP.slice(1).map((p, i) => Math.hypot(p[0] - WP[i][0], p[1] - WP[i][1])), WL = segL.reduce((a, b) => a + b, 0);
    const toC = (x, z) => [(x - FIN.X0) * CPX, (z - FIN.Z0) * CPX];
    function drawWater() {
      wx.clearRect(0, 0, wv.width, wv.height);
      if (A.front <= 0 && !A.drain) { wtex.needsUpdate = true; return; }
      const fade = A.drain ? Math.max(0, 1 - A.drain) : 1;
      wx.lineCap = 'round'; wx.lineJoin = 'round';
      for (const [w, a] of [[3.2, 0.35], [2.0, 0.55], [1.1, 0.8]]) {
        wx.strokeStyle = `rgba(150,190,220,${a * fade})`; wx.lineWidth = w * CPX; wx.beginPath();
        let left = A.front; const p0 = toC(...WP[0]); wx.moveTo(p0[0], p0[1]);
        for (let i = 1; i < WP.length && left > 0; i++) { const u = Math.min(1, left / segL[i - 1]); const q = [lerp(WP[i - 1][0], WP[i][0], u), lerp(WP[i - 1][1], WP[i][1], u)]; const c = toC(q[0], q[1]); wx.lineTo(c[0], c[1]); left -= segL[i - 1]; }
        wx.stroke();
      }
      // the pool where it is poured, and the swirl round the two holes as it goes down
      const p0 = toC(...WP[0]); wx.fillStyle = `rgba(150,190,220,${0.5 * fade})`; wx.beginPath(); wx.arc(p0[0], p0[1], 2.4 * CPX * Math.min(1, Fs.water * 3), 0, 7); wx.fill();
      if (A.front >= WL) for (const r of S8.reeds) { const c = toC(r[0], r[1] - 0.3); for (let k = 0; k < 3; k++) { const rr = ((A.t * 1.5 + k / 3) % 1) * 1.1 * CPX; wx.strokeStyle = `rgba(90,130,170,${0.7 * fade * (1 - rr / (1.1 * CPX))})`; wx.lineWidth = 1.5; wx.beginPath(); wx.arc(c[0], c[1], rr, 0, 7); wx.stroke(); } wx.fillStyle = `rgba(40,60,80,${0.8})`; wx.beginPath(); wx.arc(c[0], c[1], 0.22 * CPX, 0, 7); wx.fill(); }
      wtex.needsUpdate = true;
    }
    // the stream from the jar's mouth to the yesod
    // (b131 look round 2: a stream to be seen — thick, light, a little lit)
    const streamM = new T.MeshStandardMaterial({ color: '#9CCBEA', emissive: '#2E5A78', emissiveIntensity: 0.35, roughness: 0.1, transparent: true, opacity: 0.92 });
    const stream = new T.Mesh(new T.CylinderGeometry(0.2, 0.32, 1, 10, 1, true), streamM); stream.visible = false; root.add(stream);
    // ── the figures: the frame men (down), the pullers at the timber's end and the man at its other side (mouse), the man with the
    // cloth, the kohen with the jar
    const crew = [];
    function show(step) {
      gang.clear(); crew.length = 0;
      try { X.kohen(step === 'down' || step === 'water' || step === 'rise'); } catch (e) { /* */ }
      if (step === 'down') { try { const s = S8.stand.south; X.hero.setPos(s[0], s[1], Math.PI); } catch (e) { /* (the kohen at the opening's left, watching the frame come down) */ } }
      // (two lever men a board, 9 amot either side of its middle — or nearer it, where the shot has him whole; none where it has not)
      if (step === 'down') { A.pose = [NK.DOWN[0].slice(), NK.DOWN[1].slice()]; for (const bd of boards) { const mx = (bd.a[0] + bd.b[0]) / 2, mz = (bd.a[1] + bd.b[1]) / 2, dx = mx - MID[0], dz = mz - MID[1], L = Math.hypot(dx, dz); for (const e of [-1, 1]) { const ux = (bd.b[0] - bd.a[0]) / 32, uz = (bd.b[1] - bd.a[1]) / 32; for (let g = 9; g >= 3; g -= 1) { const x = mx + ux * e * g + (dx / L) * 1.4, z = mz + uz * e * g + (dz / L) * 1.4; if (!whole(x, F, z)) continue; const w = gang.add(x, z, { role: 'lever', fx: mx + ux * e * g, fz: mz + uz * e * g, crew: crew.length }); if (w) { w.a.vis = 1; crew.push(w); } break; } } } }
      if (step === 'pull') {
        // (rule 2: the crew pulls the timber on ropes from its end, in a line along its length, leaning back as the hands pull)
        const k = pullable(Fs, 'S') ? 'S' : 'E', D = TIMBER[k], b = D.box, end = k === 'S' ? [b[2], (b[1] + b[3]) / 2] : [(b[0] + b[2]) / 2, b[3]];
        A.pose = [NK.PULL[k][0].slice(), NK.PULL[k][1].slice()];
        for (let e = 0; e < NK.PULLN; e++) { const p = puller(k, e, 0); if (!whole(p[0], F, p[1])) continue; const w = gang.add(p[0], p[1], { role: 'hold', fx: end[0], fz: end[1], crew: e }); if (w) { w.a.vis = 1; w.rope = e; w.tk = k; crew.push(w); } }
        if (MOUSE) { const f0 = k === 'S' ? [b[0] - 1.6, (b[1] + b[3]) / 2 + 1.2] : [(b[0] + b[2]) / 2 + 1.4, b[1] + 1.6], far = fitNear(f0[0], f0[1], F, 2.5); if (far) { const w = gang.add(far[0], far[1], { role: 'brace', fx: k === 'S' ? b[0] : (b[0] + b[2]) / 2, fz: k === 'S' ? (b[1] + b[3]) / 2 : b[1], crew: 2 }); if (w) { w.a.vis = 1; w.far = 1; w.tk = k; w.bx = far[0]; w.bz = far[1]; w.ffx = w.fx; w.ffz = w.fz; crew.push(w); } } }
      }
      if (step === 'white') { const w = gang.add(CL.x + 0.5, CL.z - 1.3, { role: 'kneel', fx: CL.x, fz: CL.z, crew: 1 }); if (w) { w.a.vis = 1; w.cloth = 1; w.a.fixedY = Y1; crew.push(w); } }
      // (the kohen behind the jar he lifts, at the picture's right; the water's run to the corner's two holes is the subject)
      if (step === 'water') { try { const kx = W8.jar[0] + 0.2, kz = W8.jar[1] + 1.2; X.hero.setPos(kx, kz, Math.atan2(W8.jar[0] - kx, W8.jar[1] - 0.3 - kz)); } catch (e) { /* */ } }
      ropes.forEach((r, i) => { r.visible = step === 'pull' && crew.some((w) => w.rope === i); });
    }
    /** a puller's place: on the timber's line beyond its end (the end as it comes out by s), a little to either side by turns */
    function puller(k, e, s) {
      const D = TIMBER[k], b = D.box, end = k === 'S' ? [b[2], (b[1] + b[3]) / 2] : [(b[0] + b[2]) / 2, b[3]], d = NK.ROPE0 + e * NK.ROPEG + s, o = e % 2 ? 0.45 : -0.45;
      return [end[0] + D.dir[0] * d + D.dir[1] * o, end[1] + D.dir[1] * d + D.dir[0] * o, end[0] + D.dir[0] * s, end[1] + D.dir[1] * s];
    }
    // the ropes: from each puller's hands to the timber's end
    const ropeM = new T.MeshStandardMaterial({ color: '#7A5A32', roughness: 0.95 });
    const ropes = []; for (let i = 0; i < NK.PULLN; i++) { const r = new T.Mesh(new T.CylinderGeometry(KELIM ? 0.06 : 0.1, KELIM ? 0.06 : 0.1, 1, 6), ropeM); r.visible = false; root.add(r); ropes.push(r); }
    const UPV = new T.Vector3(0, 1, 0), RV = new T.Vector3(), RA = new T.Vector3(), RB = new T.Vector3();
    function ropeStep(dt) {
      for (const w of crew) {
        if (w.far && w.a && tim[w.tk]) { const D = TIMBER[w.tk], v = visS(tim[w.tk]), x = w.bx + D.dir[0] * v, z = w.bz + D.dir[1] * v, was = Math.hypot(x - w.a.x, z - w.a.z); w.a.x = x; w.a.z = z; w.a.yaw = Math.atan2(w.ffx + D.dir[0] * v - x, w.ffz + D.dir[1] * v - z); if (was > 0.01 !== !!w.stride) w.stride = was > 0.01 ? 1 : 0; continue; }
        if (w.rope == null || !w.a) continue; const r = ropes[w.rope], Tm = tim[w.tk]; if (!r || !Tm) continue;
        const p = puller(w.tk, w.rope, visS(Tm)), kk = 1 - Math.exp(-dt * 6);
        const was = Math.hypot(p[0] - w.a.x, p[1] - w.a.z); w.a.x += (p[0] - w.a.x) * kk; w.a.z += (p[1] - w.a.z) * kk; w.fx = p[2]; w.fz = p[3];
        w.stride = was > 0.08 ? 1 : 0;
        RA.set(w.a.x, F + 1.25, w.a.z); RB.set(p[2], Y1 - 0.45, p[3]);
        RV.copy(RB).sub(RA); const L = RV.length(); r.position.copy(RA).add(RB).multiplyScalar(0.5); r.scale.set(1, L, 1); r.quaternion.setFromUnitVectors(UPV, RV.normalize()); r.visible = !Tm.gone;
      }
    }
    // the reed holes at the south-west corner (seen dark where the water goes down)
    const holeM = new T.MeshBasicMaterial({ color: '#1E2328' });
    const holes = S8.reeds.map((q) => { const h = new T.Mesh(new T.CircleGeometry(0.26, 14), holeM); h.rotation.x = -Math.PI / 2; h.position.set(q[0], Y1 + 0.05, q[1] - 0.3); h.renderOrder = 6; h.visible = false; root.add(h); return h; });
    // ── the steps
    async function down() {
      A.busy = 1; show('down'); X.line(NLINES.down, 2600); shot(NK.DOWN, cutOr(NK.DOWN[0], 1.1));
      await X.wait(0.9);
      V.knock(0.8); X.dust(MID[0], F + 0.5, MID[1] - 16, 8, 3);
      A.tw.push({ t: 0, d: 1.6, f: (u) => { for (const bd of boards) { const o = ease(u); bd.mb.position.y = F + 0.5 + o * 1.3; bd.mb.visible = u < 0.98; } } });
      await X.wait(1.8);
      for (const bd of boards) bd.mb.visible = false;
      frameHold('finale', true);
      A.step = 'pull'; keep(); A.busy = 0; startPull();
    }
    function startPull() {
      show('pull'); const S0 = NK.PULL[pullable(Fs, 'S') ? 'S' : 'E']; shot(S0, cutOr(S0[0], 1.0));
      X.line(MOUSE ? NLINES.pullM : NLINES.pull, 4200); hintNext(true);
    }
    function startWhite() {
      try { if (X.lookLift) X.lookLift(0); } catch (e) { /* */ }
      // (the man kneels on the yesod with the cloth in his hands, at the grey nearest the lime: whole in the picture — clothShot)
      inFrame(() => { show('white'); clothShot(1.3); }); X.line(NLINES.cloth, 5200); X.wait(5.4).then(() => { if (A.step === 'white' && cover(Fs) < 0.1) X.line(NLINES.white, 4000); }); hintNext(true);
    }
    function startWater() { show('water'); for (const h of holes) h.visible = true; shot(NK.WATER, cutOr(NK.WATER[0], 1.3)); X.line(NLINES.water, 4000); hintNext(true); }
    // ── the pull: grip, pull, give way, the crew carries it out
    const pxAmah = (k) => { const D = TIMBER[k], a = X.scr(GRIP_AT[0], Y1, GRIP_AT[1]), b = X.scr(GRIP_AT[0] + D.dir[0] * 4, Y1, GRIP_AT[1] + D.dir[1] * 4); const vx = (b.x - a.x) / 4, vy = (b.y - a.y) / 4, L = Math.hypot(vx, vy) || 1; return { ux: vx / L, uy: vy / L, ppa: L }; };
    function pullKey(dx, dy) {
      // the drag's way decides which timber the hands pull: along the south one (east) or along the east one (south)
      const s = pxAmah('S'), e = pxAmah('E'), as = dx * s.ux + dy * s.uy, ae = dx * e.ux + dy * e.uy;
      return as >= ae ? 'S' : 'E';
    }
    function pullStep(dt) {
      const P = A.pull, fs = [...FG.L.values()].filter((f) => f.w && f.w.k === 'grip');
      const two = MOUSE || fs.length >= 2 || (fs.length && fs[0].type === 'mouse');
      if (P && fs.length) {
        const dx = fs.reduce((a, f) => a + f.x - f.x0, 0) / fs.length, dy = fs.reduce((a, f) => a + f.y - f.y0, 0) / fs.length;
        if (!P.k && Math.hypot(dx, dy) > 14) P.k = pullKey(dx, dy);
        if (P.k) {
          const g = pxAmah(P.k), along = Math.max(0, (dx * g.ux + dy * g.uy) / g.ppa), Tm = tim[P.k];
          if (!pullable(Fs, P.k)) { if (!P.said) { P.said = 1; X.line(NLINES.held, 3000); V.groan(); ev('held:' + P.k); } Tm.sT = Math.min(0.08, along * 0.02); V.creak(0.5); }
          else if (!two) { Tm.sT = Math.min(0.06, along * 0.02); V.creak(0.4); A.one += dt; if (A.one > 0.5 && !A.saidTwo) { A.saidTwo = 1; X.line(NLINES.two, 3000); ev('one'); } }
          // (b131 review item 6: heavy — pulled to the full, it holds a moment longer (GIVE s), groaning and trembling, then gives)
          else if (!Tm.free) { Tm.sT = Math.min(FIN.FREE, along * FIN.PULLK); V.creak(Math.min(1, Tm.sT / FIN.FREE)); if (along * FIN.PULLK >= FIN.FREE) { if (!A.giveT) V.groan(); A.giveT = (A.giveT || 0) + dt; if (A.giveT >= NK.GIVE) { ev('held:' + A.giveT.toFixed(2)); A.giveT = 0; giveWay(P.k); } } else A.giveT = 0; }
          else Tm.sT = Math.max(Tm.sT, FIN.FREE + (along - FIN.FREE / FIN.PULLK));
        }
      }
      for (const [k, Tm] of Object.entries(tim)) {
        if (Tm.gone) continue;
        if (!fs.length && !Tm.free) Tm.sT = 0;
        Tm.s += (Tm.sT - Tm.s) * (1 - Math.exp(-dt * (Tm.free ? 3 : 2.2)));
        // (b131 look round 2: before it gives way the timber is seen sliding — drawn at twice the model's give, its pullers with it)
        const D = TIMBER[k], vs = visS(Tm); Tm.g.position.set(D.dir[0] * vs, 0, D.dir[1] * vs);
        if (!Tm.free && Tm.s > 0.01) Tm.g.position.x += Math.sin(A.t * 45) * (A.giveT ? 0.06 : 0.02) * Math.min(1, Tm.s * 10);
      }
      // the pullers lean back while the hands pull
      for (const w of crew) if (!w.far) { const want = fs.length || A.busy ? 'pull' : 'hold'; if (w.role !== want) gang.setRole(w, want, { fx: w.fx, fz: w.fz }); }
      ropeStep(dt);
      for (const k of ['S', 'E']) if (!tim[k].gone && tim[k].s > 0.05) { pullCam(k); break; }
    }
    async function giveWay(k) {
      const Tm = tim[k]; Tm.s = Tm.sT = Tm.s * NK.SLIDE; Tm.free = 1; Fs.n++;
      V.thud(); V.knock(1.8); V.groan(); X.shake(NK.SHAKE, 0.42);   // (a heavy wood sound, the screen shaken NK.SHAKE s) ── tzevet-5: a line break (R16) ──
        try { if (X.haptic) X.haptic(BUZZ); } catch (e) { /* */ }
      const at = { x: GRIP_AT[0], y: Y1 + 0.5, z: GRIP_AT[1] }; X.dust(at.x, F + 0.6, at.z, 14, 3);
      X.quick(at, 'יוצאת!', Tm.g.children[0]); ev('free:' + k);
      // the crew takes it the rest of the way, then to the pile
      await X.wait(0.9);
      A.busy = 1;
      const s0 = Tm.s;
      await new Promise((res) => A.tw.push({ t: 0, d: NK.CARRY, f: (u) => { Tm.sT = Tm.s = lerp(s0, NK.OUT, ease(u)); const D = TIMBER[k]; Tm.g.position.set(D.dir[0] * Tm.s, 0, D.dir[1] * Tm.s); for (const w of crew) if (!w.far && w.role !== 'pull') gang.setRole(w, 'pull', { rate: 1.4 }); }, res }));
      V.knock(1.2); Tm.gone = 1;
      await new Promise((res) => { const p0 = Tm.g.position.clone(), b = TIMBER[k].box, c0 = [(b[0] + b[2]) / 2 + p0.x, (b[1] + b[3]) / 2 + p0.z], to = k === 'E' ? [W8.logs[0] + 8, W8.logs[1] - 17] : [W8.logs[0], W8.logs[1]]; A.tw.push({ t: 0, d: 1.3, f: (u) => { const e = ease(u); Tm.g.position.set(p0.x + (to[0] - c0[0]) * e, Math.sin(u * Math.PI) * 0.8, p0.z + (to[1] - c0[1]) * e); }, res }); });
      Tm.g.visible = false;   // (the crew carries it off to the pile, out of the picture)
      Fs.out[k] = 1; keep(); A.busy = 0; A.pull = null;
      if (Fs.out.S && Fs.out.E) {
        X.line(NLINES.empty, 4200); X.quick({ x: -24, y: Y1, z: 10 }, 'ריקה!', null);
        await X.wait(2.6);
        A.step = 'white'; keep(); startWhite();
      } else startPull();
    }
    // ── the fingers
    /** the finger's place, or the yesod's nearest to it (27.12: a wipe begun on the floor beside it is a wipe too) */
    function nearYesod(f) { const p = onPlane(X, f.x, f.y, Y1); return p ? { x: clamp(p.x, FIN.X0 + 0.4, FIN.X0 + FIN.NX - 0.4), z: clamp(p.z, FIN.Z0 + 0.4, FIN.Z0 + FIN.NZ - 0.4) } : null; }
    function pick(f) {
      if (A.busy || A.done) return null;
      if (A.step === 'pull') return { k: 'grip' };   // (27.12: the one work of the step, taken anywhere: nobody found where the second thumb goes)
      // (b131, PC run 6: any touch on the yesod takes the cloth — refused where its man could not kneel, the touch turned the look out
      //  and the act waited for it to come back: the whitening stood still)
      if (A.step === 'white' && nearYesod(f)) return { k: 'cloth' };
      if (A.step === 'water') return { k: 'jar' };
      return null;
    }
    const FG = fingers(X, {
      down(f) {
        const k = pick(f); if (!k) { try { if (X.lookHome && FG.n <= 1) X.lookHome(); } catch (e) { /* */ } return; }
        f.w = k; X.hand(null);
        // (b131 review item 6: every touch answers at once, seen and heard — the grip: the ropes' creak and the pullers lean back;
        //  the cloth: under the finger at once, its sound and the first white; the jar: a clay knock and it tips in his hands)
        if (k.k === 'grip') { if (!A.pull) A.pull = { k: null }; ev('grip:' + FG.n); V.creak(0.35); V.rope(false); for (const w of crew) if (!w.far && w.role !== 'pull') gang.setRole(w, 'pull', { fx: w.fx, fz: w.fz }); A.ans = 'grip'; }
        if (k.k === 'cloth') { const p = nearYesod(f); CL.tx = p.x; CL.tz = p.z; if (A.fl == null) { CL.x = p.x; CL.z = p.z; } A.fl = f.id; A.wiped = 1; clothMan(true); V.cloak(); cloth.position.set(CL.x, Y1 + 0.08, CL.z); if (wipe(Fs, CL.x, CL.z)) paint(false); A.ans = 'cloth'; }
        if (k.k === 'jar') { A.fl = f.id; V.knock(0.6); A.tiltT = Math.max(A.tiltT, 0.12); A.ans = 'jar'; }
      },
      move(f) {
        const w = f.w; if (!w) return;
        if (w.k === 'cloth' && A.fl === f.id) { const p = onPlane(X, f.x, f.y, Y1); if (p) { CL.tx = clamp(p.x, FIN.X0 + 0.4, FIN.X0 + FIN.NX - 0.4); CL.tz = clamp(p.z, FIN.Z0 + 0.4, FIN.Z0 + FIN.NZ - 0.4); } }
        if (w.k === 'jar' && A.fl === f.id) A.tiltT = clamp(Math.hypot(f.x - f.x0, f.y - f.y0) / NK.TILT, 0, 1);   // (any way he drags tips it)
      },
      up(f) {
        const w = f.w; if (!w) return;
        if (w.k === 'cloth' && A.fl === f.id) { A.fl = null; V.scrape(0); keep(); inFrame(() => { if (!A.whiteDone && A.fl == null) clothShot(0.9); }); }
        if (w.k === 'jar' && A.fl === f.id) { A.fl = null; A.tiltT = 0; keep(); }
        if (w.k === 'grip' && ![...FG.L.values()].some((q) => q.w && q.w.k === 'grip')) { if (A.pull && !A.busy) A.pull = null; V.creak(0); A.one = 0; A.giveT = 0; }
      },
    });
    A.tiltT = 0;
    // ── the cloth: it follows the hand late; the kneeling man moves with it; the cells it reaches turn white
    function whiteStep(dt) {
      const px = CL.x, pz = CL.z;
      // (b131, PC run 6: the cloth goes wherever the hand takes it on the yesod — never held back; its man kneels by it where the picture
      //  has him whole (clothMan): a cloth stopped at the picture's edge, under a finger still pressing, wiped nothing)
      let n = 0; if (A.fl != null) n = clothStep(Fs, CL, dt, NK.CLOTH);
      // (the cloth stays where the man last wiped; before the first wipe it lies on the lime trough)
      if (A.fl != null) A.wiped = 1;
      // (no finger for a while: the hand again, on the yesod)
      A.idleT = A.fl != null || A.busy ? 0 : (A.idleT || 0) + dt; if (A.idleT > 3 && !A.whiteDone) { A.idleT = -5; hintNext(true); }
      if (A.wiped) cloth.position.set(CL.x, Y1 + 0.08, CL.z); else cloth.position.set(W8.lime[0], F + 0.6, W8.lime[1]);
      const v = Math.hypot(CL.x - px, CL.z - pz) / Math.max(1e-3, dt);
      if (A.fl != null) {
        V.scrape(Math.min(0.7, v / 10));
        if (n) paint(false);
        const c = cover(Fs);
        if (Math.floor(c * 4) > Math.floor(A.lastCov * 4) && c < FIN.WHITE) { X.quick({ x: CL.x, y: Y1 + 0.5, z: CL.z }, Math.round(c * 100) + '%', null); }
        A.lastCov = c;
        if (c >= FIN.WHITE && !A.whiteDone) whiteDone();
      }
      clothMan(false, dt);
    }
    /** the man with the cloth kneels by it: at the cloth's place, or the nearest place the picture has him whole (within 4 amot); he
     *  never walks through a place where it has not (he is set there at once), and is out for the step where there is none */
    function clothMan(now, dt = 0) {
      const w = crew.find((q) => q.cloth); if (!w || !w.a || !w.a.alive) return;
      // (never out of the step he does: by the cloth where the picture has him whole, else the nearest such place; where there is none
      //  he keeps his place and it is logged — the shot is what must change)
      const to = (A.wiped && manPlace(CL.x, CL.z)) || fitNear(A.wiped ? CL.x + 0.4 : W8.lime[0] + 0.5, A.wiped ? CL.z + 1.4 : W8.lime[1] - 1.3, Y1, 4);
      if (!to) { if (A.ev[A.ev.length - 1] !== 'cloth:noplace') ev('cloth:noplace'); return; }
      const [tx, tz] = to, d = Math.hypot(w.a.x - tx, w.a.z - tz);
      if (now) { w.a.x = tx; w.a.z = tz; }
      else if (d > 0.05) { const kk = 1 - Math.exp(-dt * 8), nx = w.a.x + (tx - w.a.x) * kk, nz = w.a.z + (tz - w.a.z) * kk; if (whole(nx, Y1, nz)) { w.a.x = nx; w.a.z = nz; } else { w.a.x = tx; w.a.z = tz; } }
      w.a.yaw = Math.atan2(CL.x - w.a.x, CL.z - w.a.z);
    }
    async function whiteDone() {
      A.whiteDone = 1; A.busy = 1; A.fl = null; V.scrape(0);
      X.line(NLINES.crew, 2600);
      // the crew wipes the last of it, in rows from the north
      const left = []; for (let c = 0; c < CELLS.length; c++) if (CELLS[c] && !Fs.mask[c]) left.push(c);
      // (rule 5: the crew man is seen doing it — the cloth's place, which he follows, goes along each row as it whitens)
      for (let i = 0; i < left.length; i += Math.max(1, Math.ceil(left.length / 12))) {
        let sx = 0, sz = 0, n = 0; for (let j = i; j < Math.min(left.length, i + Math.ceil(left.length / 12)); j++) { Fs.mask[left[j]] = 1; sx += FIN.X0 + (left[j] % FIN.NX) + 0.5; sz += FIN.Z0 + Math.floor(left[j] / FIN.NX) + 0.5; n++; }
        // (b131: the shot stays close on him as he goes — he kneels by the cloth, whole, the picture following him (whiteStep moves him))
        // (each place: he and the picture are there at once, a cut — a follow shot chasing him lagged behind him and the gate had him
        //  cut at the edge, on a far jump and on a near one alike)
        if (n) { CL.x = CL.tx = sx / n; CL.z = CL.tz = sz / n; const [e, t] = clothEye(CL.x, CL.z, A.eyeTurn); A.pose = [e, t];
          inFrame(() => { X.shot(e, t.slice(), 0); clothMan(true); }); }
        paint(false); V.cloak(); await X.wait(0.6);
      }
      whiteAll(Fs); paint(false);
      // (his work done, the picture cuts to the whole white yesod, without him: the step no longer needs him)
      A.q = []; gang.clear(); crew.length = 0; shot(NK.WHITE, 0);
      X.quick({ x: MID[0], y: Y1 + 1, z: MID[1] }, QUICK.white, white); X.shake(0.12, 0.2); try { if (X.haptic) X.haptic(20); } catch (e) { /* */ }
      cloth.position.set(W8.lime[0], F + 0.6, W8.lime[1]);
      A.step = 'water'; keep(); await X.wait(1.6); A.busy = 0; startWater();
    }
    // ── the water: the jar tilted, the water poured runs on the white to the corner and goes down the holes
    function waterStep(dt) {
      A.tilt += (A.tiltT - A.tilt) * (1 - Math.exp(-dt * 4));
      const up = A.step === 'water' || A.step === 'rise';
      const hx = W8.jar[0], hz = W8.jar[1] - 0.2, lifted = up && A.step === 'water' ? 1 : 0;
      jar.position.set(hx, F + (lifted ? 1.5 : 0) + 0.0, hz - (lifted ? 0.3 : 0));
      jar.rotation.set(-A.tilt * 1.9, 0, 0);
      const flow = A.step === 'water' ? clamp((A.tilt - NK.ON) / (1 - NK.ON), 0, 1) : 0;
      if (flow > 0) {
        Fs.water = Math.min(1, Fs.water + (flow * dt) / FIN.WATER);
        const mouth = new T.Vector3(0, 1.5, 0).applyEuler(jar.rotation).add(jar.position), to = new T.Vector3(WP[0][0], Y1, WP[0][1]);
        stream.visible = true; stream.position.copy(mouth).add(to).multiplyScalar(0.5); const d = to.clone().sub(mouth); stream.scale.set(1, d.length(), 1); stream.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
        A.pourT -= dt; if (A.pourT <= 0) { A.pourT = 0.7; X.play('pour', { vol: 0.5 }); }
        if (!A.splashed) { A.splashed = 1; X.play('splash'); ev('splash'); }
      } else stream.visible = false;
      const want = Fs.water * WL * 1.15;
      A.front = Math.max(A.front, Math.min(WL, A.front + (want - A.front) * (1 - Math.exp(-dt * 1.6))));
      if (A.step === 'water' && Fs.water >= 1 && A.front >= WL - 0.05 && !A.down) goesDown();
      if (A.drain) A.drain = Math.min(1, A.drain + dt / 2.6);
      if (A.front > 0 || A.drain) drawWater();
    }
    async function goesDown() {
      A.down = 1; A.busy = 1; A.tiltT = 0; A.fl = null; stream.visible = false; ev('down');
      const r = S8.reeds; X.quick({ x: (r[0][0] + r[1][0]) / 2, y: Y1 + 0.4, z: r[0][1] }, QUICK.water, null);
      X.play('pour', { vol: 0.8 }); X.line(LINES.holes, 4800);
      await X.wait(0.6); X.play('splash');
      A.drain = 0.01;
      await X.wait(2.8);
      A.step = 'rise'; keep(); rise();
    }
    async function rise() {
      A.busy = 1; try { if (X.lookLift) X.lookLift(0); } catch (e) { /* */ }
      try { X.kohen(true); } catch (e) { /* */ }
      // (b131 look round 2: the last picture — the kohen on the east side and the crew along the empty south strip and by the east one,
      //  facing the white yesod, readable beside it; the kohen never between the rising look and the altar's middle)
      try { const [kx, kz] = W8.cam.riseKohen; X.hero.setPos(kx, kz, Math.atan2(MID[0] - kx, MID[1] - kz)); } catch (e) { /* */ }
      water.visible = false; stream.visible = false; gang.clear(); crew.length = 0;
      W8.cam.riseMen.forEach(([x, z], i) => { const w = gang.add(x, z, { role: 'hold', fx: MID[0], fz: MID[1], crew: i }); if (w) { w.a.vis = 1; crew.push(w); } });
      // (b131 look round: the camera truly rises — over the whole white yesod from the south-east, its empty south and east strips
      //  nearest: the shape plain, the yesod on the north and the west only)
      const E = NK.RISE;
      A.pose = [E[0].slice(), E[1].slice()]; X.shot(E[0].slice(), E[1].slice(), 3.6); X.line(LINES.iron, 6000);
      await X.wait(4.4);
      const R = finResult(); A.done = 1;
      X.end({ stars: R.stars, q: R.q, pts: R.pts, perfect: R.perfect, flags: { out: 2 }, at: { x: MID[0], y: Y1, z: MID[1] }, film: { eye: E[0].slice(), aim: E[1].slice(), secs: 2.2, own: () => crew.map((w) => w.a), after: () => { try { gang.clear(); } catch (e) { /* */ } } } });
    }
    // ── the hint hand
    /** the place of the yesod nearest the middle of the open picture (27.12: the hand sat on the menu bar at the top) */
    function whiteAt() {
      let b = { x: MID[0] - 8, y: Y1, z: MID[1] }, bd = Infinity;
      for (let x = FIN.X0 + 2; x < FIN.X0 + FIN.NX - 1; x += 3) for (let z = FIN.Z0 + 2; z < FIN.Z0 + FIN.NZ - 1; z += 3) { const q = X.scr(x, Y1, z), d = Math.hypot(q.x - innerWidth * 0.55, (q.y - innerHeight * 0.6) * 1.5); if (d < bd) { bd = d; b = { x, y: Y1, z }; } }
      return b;
    }
    function hintNext(force) {
      let k = '', at = null, dx = 0, dy = 0;
      if (A.step === 'pull') { const key = pullable(Fs, 'S') ? 'S' : 'E', g = pxAmah(key); k = 'pull' + key; at = { x: GRIP_AT[0], y: Y1, z: GRIP_AT[1] }; dx = g.ux * 70; dy = g.uy * 70; }
      else if (A.step === 'white') { k = 'white'; at = whiteAt(); dx = 90; dy = 0; }
      else if (A.step === 'water') { k = 'water'; at = { x: jar.position.x, y: F + 1.2, z: jar.position.z }; dx = 0; dy = -60; }
      if (!force && k === A.hintK) return; A.hintK = k; X.hand(at, dx, dy);
    }
    return {
      close: true,
      begin() {
        FG.attach(); lens(NK.FOV); siteTidy(X, true); try { ringsShow(false); } catch (e) { /* */ }
        hideWorld();
        if (Fs.step !== 'down') { frameHold('finale', true); for (const bd of boards) bd.mb.visible = false; }
        for (const k of ['S', 'E']) if (Fs.out[k]) { tim[k].gone = 1; tim[k].g.visible = false; }
        paint(true);
        ev(resumed ? 'resume:' + Fs.step : 'begin');
        if (A.step === 'down') down();
        else if (A.step === 'pull') startPull();
        else if (A.step === 'white') startWhite();
        else if (A.step === 'water') startWater();
        else { A.step = 'rise'; whiteAll(Fs); paint(false); show('water'); for (const h of holes) h.visible = true; rise(); }
        keep();
      },
      update(dt) {
        A.t += dt;
        try {
          if (A.q && A.q.length) for (const fn of A.q.splice(0)) fn();
          V.frame(); B.step(dt); gang.update(dt, B);
          for (const tw of A.tw.slice()) { tw.t += dt; const u = Math.min(1, tw.t / tw.d); tw.f(u); if (u >= 1) { A.tw.splice(A.tw.indexOf(tw), 1); if (tw.res) tw.res(); } }
          if (A.t % 0.5 < dt) hideWorld();
          if (A.step === 'pull') pullStep(dt);
          if (A.step === 'white') { whiteStep(dt); if (A.fl == null && !A.busy && !A.whiteDone && A.t - (A.cshotT || 0) > 1.2) { A.cshotT = A.t; if (!greyNear()) clothShot(0.9); } }
          waterStep(dt);
          A.gT = (A.gT || 0) - dt; if (A.gT <= 0) { A.gT = 0.1; guard(); }
          if (A.t % 0.25 < dt) figDbg('finale', () => { const c = cam0.position, w = crew.find((q) => q.cloth); return { t: +A.t.toFixed(1), step: A.step, busy: A.busy, wd: A.whiteDone, fl: A.fl, pose: A.pose, cam: [c.x, c.y, c.z].map((v) => +v.toFixed(2)), fov: cam0.fov, asp: +cam0.aspect.toFixed(2), man: w ? [w.a.x, w.a.y, w.a.z].map((v) => +v.toFixed(2)) : null, CL: [+CL.x.toFixed(2), +CL.z.toFixed(2)], ok: w ? whole(w.a.x, Y1, w.a.z) : null, ev: A.ev.slice(-4) }; });
        } catch (e) { if (!A.errT || A.t - A.errT > 5) { A.errT = A.t; console.error('[h131] finale', e && e.message); } }
      },
      down(p) { FG.down(p); }, move(p) { FG.move(p); }, up(p) { FG.up(p); },
      cancel() { A.fl = null; A.tiltT = 0; A.pull = null; V.scrape(0); V.creak(0); },
      wants(p) { if (!p) return true; return !!pick(p); },
      still: () => !A.busy && !A.done && ['pull', 'white', 'water'].includes(A.step),
      holds() { return A.fl != null || [...FG.L.values()].some((f) => f.w); },
      end() {
        FG.detach(); V.stop(); X.hand(null); lens(fov0);
        if (!A.done) gang.clear();   // (the rise's crew stays for the film, which clears it)
        X.props.remove(root); siteTidy(X, false); try { ringsShow(true); } catch (e) { /* */ }
        if (!Mo.isDone('finale') && !A.done) for (const o of hid) o.visible = true;
        frameHold('finale', false);
        try { if (X.lookLift) X.lookLift(0); } catch (e) { /* */ }
      },
      at() { return new T.Vector3(MID[0], Y1, MID[1]); },
      dbg() {
        const s2 = (x, y, z) => { const r = X.scr(x, y, z); return [Math.round(r.x), Math.round(r.y)]; };
        const cq = cam0.position, o = { ans: A.ans || '', giveT: +(A.giveT || 0).toFixed(2), rest: !!A.pose && Math.hypot(cq.x - A.pose[0][0], cq.y - A.pose[0][1], cq.z - A.pose[0][2]) < 0.3, figOut: A.outN || 0, rings: ringHid.length, id: m.id, step: A.step, busy: A.busy, done: A.done, mouse: MOUSE, ev: A.ev.slice(-10), out: { ...Fs.out }, cover: +cover(Fs).toFixed(3), water: +Fs.water.toFixed(3), front: +(A.front / WL).toFixed(2), tilt: +A.tilt.toFixed(2), nf: FG.n, hid: hid.length };
        o.grip = s2(GRIP_AT[0], Y1, GRIP_AT[1]);
        for (const k of ['S', 'E']) { const g = pxAmah(k); o['dir' + k] = [+g.ux.toFixed(2), +g.uy.toFixed(2), +g.ppa.toFixed(1)]; o['s' + k] = +tim[k].s.toFixed(2); }
        o.jar = s2(jar.position.x, jar.position.y + 0.8, jar.position.z);
        // (the yesod's rows for a player's cloth: every 4 amot, from the west end to the east)
        o.rows = []; for (let z = FIN.Z0 + 1.5; z < FIN.Z0 + FIN.NZ; z += 4) o.rows.push([s2(FIN.X0 + 1.5, Y1, z), s2(FIN.X0 + FIN.NX - 2, Y1, z)]);
        // (the grey still in the picture, row by row, as a serpentine of screen points: a player's next wipe)
        // (b131: every row the shot's own test counts — the path had only every second row, and grey left on the others stalled the
        //  work: the shot saw grey to wipe, the path had none)
        { o.wipe = []; let flip = 0; const rows = wipeable();
          for (const j of [...rows.keys()].sort((a, b) => a - b)) { const row = rows.get(j).sort((a, b) => a[0] - b[0]); const r = [row[0], row[row.length - 1]]; if (r[0] === r[1] || Math.abs(r[0][0] - r[1][0]) < 20) r[1] = [r[0][0] + 24, r[0][1]]; if (flip) r.reverse(); o.wipe.push(...r); flip ^= 1; }
          o.greyIn = rows.size; o.greyAll = CELLS.reduce((n, v, c) => n + (v && !Fs.mask[c] ? 1 : 0), 0); }
        o.crewPx = crew.filter((w) => w.a && w.a.alive).map((w) => { const a = X.scr(w.a.x, F, w.a.z), b = X.scr(w.a.x, F + 3.9, w.a.z); return Math.round(Math.abs(a.y - b.y)); });
        const cp = cam0.position; o.cam = [cp.x, cp.y, cp.z].map((v) => +v.toFixed(1));
        return o;
      },
    };
  },
};
