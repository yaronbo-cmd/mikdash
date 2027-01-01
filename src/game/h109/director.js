/* ── build 109 ── h109/director.js — stage 01 "שיטוח ההר" played INSIDE the old moving world (the owner, 7.11 16:57: "אתה לא בונה
 * שום משחקון מחוץ לעולם הזה"; spec docs/specs/shlav-01-olam-yashan-he.md, approved 8.11 00:22).
 *
 * The director owns the Mount while it is built: one mission at a time opens at its place on the hill (a tall stake with a red
 * cloth, the old markers and the compass point to it); the kohen walks there with the left thumb (or the compass brings him); near
 * it he is drawn to its stand and the act begins IN the world — the camera takes the act's own fixed shot (never moving under the
 * finger), the thumbs are held, the finger touches the thing itself. The act ends with its result in the world, the old flash and
 * number for every success, the stars; the camera pulls back over what grew; the next mission opens somewhere else on the hill.
 * The Mount comes down sector by sector (stages.setStage('har', progress)), the crews work all round the whole time.
 *
 *   const D = createH109Director({ G, persist, emit, stages, view, ui, sfx, haptic, juice: () => JU, score: SCR, bonus(n, why, label),
 *     twin: () => TW, onDone(): the stage is built })
 *   D.owns() · D.acting() · D.start() · D.frame(ms) · D.marks() (twin's markers) · D.goal() (the compass) · D.goTo() · D.state()
 */
import { bimui } from './bimui.js';   // ── bamai-3 ──
import { BAMAI } from '../dmuyot/index.js';   // ── bamai-2 ──
import { kavana, kavanaHide } from '../olam/kavana.js';
import { mabatOn, beacon } from '../olam/mabat.js';   // ── mabat ── ── /mabat ──   // ── kavana ── ── /kavana ──
import { saveKey } from '../savekey.js';   // ── b131 ── ── /b131 ──
import * as THREE from 'three';
import { createFigGate, filmFigs } from '../h128/figgate.js';   // ── h128 ── (the figures gate: one rule for every act) ── /h128 ──
import { createH109, PLAN, PLACES, H109, starsOf, GRADE_N } from './model.js';
import { BOOK } from '../world/grid.js';   // (build 127: the cameras are the address book's, BOOK.s01.cam)
import { createProps } from './props.js';
import { ACTS } from './acts.js';
import { finale01 } from './acts3.js';   // ── h115 ── ── /h115 ──
import { lookZone, WHEEL_STEP, pinchU, lookYawOf, lookClampOf, lookEndOf, actLens } from './look.js';   // ── h117 ── ── /h117 ──
import { makeLook, LOOK_OPEN_K } from '../world/look.js';   // ── h125 ── (one look module for every stage) ── /h125 ──

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

// ── h111 ── (build 111) the same director plays stage 02 "חומת העזרה" (h111/pack.js): a stage is a pack — its plan, its save, its acts,
// how the world shows its progress, what closes a unit, the night between its levels, its end film. Stage 01's pack is the default.
const PACK01 = {
  id: 'har', key: 'h109', PLAN, create: createH109, ACTS, crews: ['har', 3, [0, 1, 2]], icon: '⛏',
  endTitle: 'שיטוח ההר נבנה!', endSub: 'הר הבית חמש מאות אמה על חמש מאות אמה (מדות ב, א)',
  // ── h115 ── the end film on the stage's own places (grid.js BOOK): the Mount from high; the kohen's nine cells cut and paved (x −73..2,
  // z −58.5..16.5) with the waste pits east of them; the corner stone at the real south-east corner, from outside the wall and low,
  // then rising up the wall from it; the great stone; the inscription's corner; the Mount from high again ── /h115 ──
  film: BOOK.s01.cam.film,   // (build 127: the address book's)
  finale: (X) => { if (ACTS.__clear) ACTS.__clear(X); return finale01(X); },   // ── h129 ── (no rock of the hill left standing over its paved floor) ── /h129 ──
  // ── h125 ── (rule 66) stage 01's open hill: the shape of world/look.js with no walls — the world's own test (its rocks, the city) and
  // the horizon rule (the sky line in the frame at u 0.7 at every stand, on the slope too); the close acts back away along their own
  // line in the play zone. The thumb's gain and the walk's right-thumb look as in stage 05 ── /h125 ──
  look: makeLook({ K: LOOK_OPEN_K }),
};
// ── /h111 ──
// ── h128 ── (build 128, B1) where an act's end stands: an act may end with a SCREEN point of its own camera (res.at = { sx, sy }: the
// sea, drawn in its own scene) — the stars stand there; the world's pull-back needs a WORLD point, so it takes the act's at() then.
// (A screen point taken as a world point aimed the pull-back at (undefined, undefined, z): the world camera went NaN under the sea
// and every later shot eased from that NaN — the caravan, the capstan and all after drew nothing.) ── /h128 ──
const finite3 = (p) => !!p && Number.isFinite(+p.x) && Number.isFinite(+p.y) && Number.isFinite(+p.z);
export function endAt(resAt, actAt) {
  const world = finite3(resAt) ? resAt : finite3(actAt) ? actAt : null;
  const screen = resAt && Number.isFinite(+resAt.sx) && Number.isFinite(+resAt.sy) ? { x: +resAt.sx, y: +resAt.sy } : null;
  return { world, stars: screen || world };
}
// ── /h128 ──
// ── b131 ── a link for every work (the owner: a team gives notes work by work): window.__H109_WORK = '<work id>', or ?work=<id> /
// #work=<id>, or a plain #<id> that is one of the stage's work ids (a viewer's link passes only a plain #name). → { id, asked }: id a
// known work (else null), asked what the page asked for by an explicit flag (an unknown one falls back to the stage page, with a warning).
// A pack takes it with workLinks: true; its workSeed(M, id) puts what the work needs from earlier works in the save. ── /b131 ──
export function workFlag(ids, src) {
  let q = null, h = '';
  try {
    const S = src || { flag: globalThis.__H109_WORK, search: globalThis.__QS56 || (globalThis.location && location.search) || '', hash: globalThis.__QH56 || (globalThis.location && location.hash) || '' };
    q = S.flag || (String(S.search || '') + String(S.hash || '')).match(/[?&#]work=(\w+)/)?.[1] || null; h = String(S.hash || '').replace(/^#/, '');
  } catch (e) { /* */ }
  if (q) return { id: ids.includes(q) ? q : null, asked: q };
  if (h && /^\w+$/.test(h) && ids.includes(h)) return { id: h, asked: null };
  return { id: null, asked: null };
}
import { lvNote } from '../h151/lvnotes.js';   // ── h151 ── (rule 67 r2: what is new at this level, from each stage's spec) ── /h151 ──
import { MATARA, mataraHide, hintAlpha } from '../olam/matara.js';   // ── matara ── (28.12: the goal in the top row, the instruction only as long as it is read; ?matara=0 = as before)
import { KELIM } from '../olam/tnu-kelim.js';   // ── tzevet-1 ── (tools and machines, 01-kelim.md; ?kelim=0 = as before)
export function createH109Director(o) {
  const PK = o.pack || PACK01, ACTS = PK.ACTS, PLAN = PK.PLAN;   // ── h111 ── ── /h111 ──
  const S0 = o.stages, view = o.view, ui = o.ui;
  const G = () => (typeof o.G === 'function' ? o.G() : o.G);
  const save = () => { try { o.persist && o.persist(); } catch (e) { /* the game's */ } };
  const emit = (t, d) => { try { o.emit && o.emit(t, d); } catch (e) { /* */ } };
  const log = (...a) => { try { const L = globalThis.__H109_LOG || (globalThis.__H109_LOG = []); L.push(a.join(' ')); if (L.length > 300) L.splice(0, L.length - 300); } catch (e) { /* */ } };
  let M = null, P = null, started = false, act = null, mission = null, phase = 'off', tPhase = 0, film = null, lastMs = 0, hidden = false;
  // one minigame only (ירון 8.11: "קישור יעודי לכל אחד מהמשחקונים"): a page baked with window.__H109_ONLY = 'read' (or ?only=read / #only=read)
  // opens straight on that minigame's first mission, and after each act goes to its next one; after the last, the page starts over
  const WORK = (() => { if (!PK.workLinks) return null; const w = workFlag(PLAN.map((m) => m.id)); if (w.asked && !w.id && PLAN.some((m) => m.k === String(w.asked).replace(/\d+$/, ''))) console.warn('[h109] work page: no work', w.asked, '— the stage page'); return w.id; })();   // ── build 132 ── (a work of another stage's pack — fill2 asked while stage 08's pack is made for its rest — is not this pack's to warn about: index.js warns for an id no stage has) ── /build 132 ──
  let workDue = !!WORK;
  const ONLY = (() => {
    if (WORK) return PLAN.find((m) => m.id === WORK).k;   // ── b131 ── (a work's page goes on as its kind's page after it) ── /b131 ──
    try {
      const q = globalThis.__H109_ONLY || (String(globalThis.__QS56 || location.search || '') + String(globalThis.__QH56 || location.hash || '')).match(/[?&#]only=(\w+)/)?.[1];
      return q && PLAN.some((m) => m.k === q) ? q : null;
    } catch (e) { return null; }
  })();
  function onlyNext() {
    if (!ONLY || !M) return;
    if (workDue) {   // ── b131 ── (the work's own page: the works before it done as the kind's page does them, then what it needs seeded) ── /b131 ──
      workDue = false;
      if (M.autoTo) M.autoTo((m) => m.id === WORK); else while (M.mission() && M.mission().id !== WORK) M.done({ stars: 2 });
      try { if (PK.workSeed) PK.workSeed(M, WORK); } catch (e) { console.warn('[h109] workSeed', e && e.message); }
      save(); log('work page', WORK, M.mission() && M.mission().id); return;
    }
    if (M.autoTo) { if (ONLY === 'waste') M.st.waste = Math.max(M.st.waste | 0, 6); if (!M.mission() || M.mission().k !== ONLY) M.autoTo((m) => m.k === ONLY); return; }   // ── h114 ── ── /h114 ──
    while (M.mission() && M.mission().k !== ONLY) { if (ONLY === 'waste') M.st.waste = Math.max(M.st.waste | 0, 6); M.done({ stars: 2 }); }
    if (ONLY === 'waste') M.st.waste = Math.max(M.st.waste | 0, 6);
  }
  const scene = S0.scene, camera = S0.camera;
  const ground = (x, z) => S0.groundAt(x, z);
  const hero = S0.hero;
  const HP = { x: 0, y: 0, z: 0 };
  const heroAt = () => S0.heroXYZ(HP);

  /* ───────── the camera: one fixed shot per act, eased; films (the opening, the pull-back) ───────── */
  const CAM = { on: false, p: new THREE.Vector3(), t: new THREE.Vector3(), p0: new THREE.Vector3(), t0: new THREE.Vector3(), p1: new THREE.Vector3(), t1: new THREE.Vector3(), u: 1, dur: 0.8 };
  const cq = {};
  function shot(p, t, dur = 0.8) {
    // ── h128 ── (B1: a shot that is no place is not taken; a camera that is no place — never again — is not eased from) ── /h128 ──
    if (![p[0], p[1], p[2], t[0], t[1], t[2]].every(Number.isFinite)) { if (!CAM.badShot) { CAM.badShot = 1; console.warn('[h109] a shot that is no place', String(p), String(t)); } return; }
    const b7 = bimui(p, t); if (b7) { p = b7[0]; t = b7[1]; }   // ── bamai-3 ──
    view.camNow(cq); if (![cq.px, cq.py, cq.pz, cq.tx, cq.ty, cq.tz].every(Number.isFinite)) { cq.px = p[0]; cq.py = p[1]; cq.pz = p[2]; cq.tx = t[0]; cq.ty = t[1]; cq.tz = t[2]; }
    CAM.p0.set(cq.px, cq.py, cq.pz); CAM.t0.set(cq.tx, cq.ty, cq.tz);
    CAM.p1.set(p[0], p[1], p[2]); CAM.t1.set(t[0], t[1], t[2]); CAM.u = dur > 0 ? 0 : 1; CAM.dur = Math.max(0.01, dur); CAM.on = true; CAM.chase = 0;
  }
  // ── h114 ── (ירון 9.11: "המסך קופץ 10 שניות") a follow shot: called every frame with where the camera should be, it never restarts the
  // ease (a shot() every frame did, and the picture jumped); the first call eases in, then the camera chases the moving aim smoothly ── /h114 ──
  function track(p, t, rate = 2.5, dur = 0.9) {
    const b7 = bimui(p, t); if (b7) { p = b7[0]; t = b7[1]; }
    if (![p[0], p[1], p[2], t[0], t[1], t[2]].every(Number.isFinite)) return;   // ── h128 ── (B1: no place, no shot) ── /h128 ──
    if (!CAM.on || !CAM.chase) { shot(p, t, dur); CAM.chase = rate; return; }
    CAM.p1.set(p[0], p[1], p[2]); CAM.t1.set(t[0], t[1], t[2]); CAM.chase = rate;
  }
  /** a ¾ work shot (spec ש3): from the kohen's side and behind, the object to the right of the screen centre, the kohen in the left third */
  function workShot(obj, stand, o2 = {}) {
    const dist = o2.dist || 13, el = (o2.el || 30) * Math.PI / 180, side = o2.side == null ? -0.55 : o2.side;
    const fx = obj.x - stand.x, fz = obj.z - stand.z, L = Math.hypot(fx, fz) || 1, ux = fx / L, uz = fz / L;
    // the camera behind the kohen and to his right, looking at a point between him and the object (a little toward the object)
    const mx = stand.x + fx * 0.62, mz = stand.z + fz * 0.62, my = (o2.ty != null ? o2.ty : Math.max(ground(stand.x, stand.z), ground(obj.x, obj.z)) + (o2.lift || 1.6));
    const bx = -ux * Math.cos(side) + uz * Math.sin(side), bz = -uz * Math.cos(side) - ux * Math.sin(side);
    const px = mx + bx * dist * Math.cos(el), pz = mz + bz * dist * Math.cos(el), py = my + dist * Math.sin(el);
    return { p: [px, py, pz], t: [mx, my, mz] };
  }
  function camStep(dt) {
    if (!CAM.on) return;
    try { if (act && act.close && phase === 'act' && !OV.on && view.closeCam) view.closeCam(true, 'h109'); } catch (e) { /* */ }   // ── tzevet-10 ── (the work before's own end let the near hold go after this one had begun: the eye was pushed 35 amot back, into the altar)
    if (CAM.chase && CAM.u >= 1) { const k = 1 - Math.exp(-dt * CAM.chase); CAM.p.lerp(CAM.p1, k); CAM.t.lerp(CAM.t1, k); }   // ── h114 ── ── /h114 ──
    else { CAM.u = Math.min(1, CAM.u + dt / CAM.dur); const k = ease(CAM.u); CAM.p.lerpVectors(CAM.p0, CAM.p1, k); CAM.t.lerpVectors(CAM.t0, CAM.t1, k); }
    // ── h115 ── the right thumb's look (rule 61): the act's shot turned round its aim and lifted toward the horizon ── /h115 ──
    let lx = CAM.p.x, ly = CAM.p.y, lz = CAM.p.z;
    if (!TESTHOLD.on && PK.look && PK.look.act !== false && lk5Step(dt)) { /* ── h120 ── (build 124: a walled site's own look shape — h120/look120.js) ── /h120 ── ── h125 ── (act: false — an open site keeps the look below) ── /h125 ── */ }
    else if (LOOK.u > 1e-3 || Math.abs(LOOK.yaw) > 1e-3) {
      const vx = lx - CAM.t.x, vy = ly - CAM.t.y, vz = lz - CAM.t.z, h0 = Math.hypot(vx, vz) || 1, d0 = Math.hypot(h0, vy);
      const c = Math.cos(LOOK.yaw), s = Math.sin(LOOK.yaw), hx = (vx * c - vz * s) / h0, hz = (vx * s + vz * c) / h0;
      const el0 = Math.atan2(vy, h0), el = el0 + (0.14 - el0) * LOOK.u, d = d0 * (1 + 3.2 * LOOK.u) + 40 * LOOK.u;
      lx = CAM.t.x + hx * d * Math.cos(el); ly = CAM.t.y + d * Math.sin(el); lz = CAM.t.z + hz * d * Math.cos(el);
    }
    if (!(PK.look && LK5.on && !TESTHOLD.on)) view.camSet(lx, ly, lz, CAM.t.x, CAM.t.y, CAM.t.z);   // ── h120 ── (LK5.on: lk5Step set it) ── /h120 ──
    // ── h112 ── (before each render OrbitControls keeps the camera its minDistance from the target and main.js clampCam lifts it to the
    // Mount's floor: the same here, or a touch's ray and project() would be of another camera than the frame shown) ── /h112 ──
    try {
      const p = camera.position, md = view.minDist ? view.minDist() : 0, d = p.distanceTo(CAM.t);
      if (md > 0 && d < md && d > 1e-6) p.sub(CAM.t).multiplyScalar(md / d).add(CAM.t);
      const low = globalThis.__EYE10 && act && phase === 'act' && mission && mission.k === globalThis.__EYE10.k ? globalThis.__EYE10.y : null; globalThis.__EYEY = low;   // ── tzevet-10 ── (an act down in the valley says its own floor for the eye: the valley's lies far under 7, and the omer's field was seen from the sky)
      const fl = low != null ? low : S0.camFloor ? S0.camFloor(p.x, p.z) : null; if (Number.isFinite(fl) && p.y < fl) p.y = fl;
    } catch (e) { /* */ }
    try { camera.lookAt(CAM.t); camera.updateMatrixWorld(); } catch (e) { /* the controls turn it at the render */ }   // (the touch's ray and project() agree in this frame)
  }

  /* ───────── ── h115 ── the right thumb (brief §camera, rule 61; ירון 10.11: "אגודל ימין ... גם בתוך הזום-אין"): during an act a
     drag that starts on the right half of the screen where the act does not want the touch (act.wants(p) false), or any drag with
     the right mouse button, turns the camera round the work and lowers it toward the horizon, pulling back: he sees the city, the
     Mount and where he is. (ירון 10.11: no beam of light over the work: "הפס הצהוב שמגיע עד הרקיע" is gone.) The act waits while the camera is away (nothing is lost).
     Let go and the camera stays; the next touch brings it back to the work (0.45 s) and is not passed on. A right-half touch that
     does not move is passed to the act as a tap on release (the act did not want it held: wants() said so). Acts without wants(): the mouse only.
     No grid is drawn (ירון 10.11: "אין רשתות"). ── ───────── */
  const LOOK = { id: null, drag: false, pend: null, x0: 0, y0: 0, yaw: 0, u: 0, yaw0: 0, u0: 0, away: false, back: 0 };
  // ── h117 ── (ירון 10.11: play on while a little zoomed out) the act waits only when the camera is out of the play zone ── /h117 ──
  const lookOff = () => LOOK.drag || LOOK.away || LOOK.back > 0 || !!LOOK.pinch;
  const lookAway = () => lookOff() && zone5(LOOK.u, LOOK.yaw) !== 'play';   // ── h120 ── (zone5) ── /h120 ──
  const lookSet = () => { LOOK.away = LOOK.u > 0.02 || Math.abs(LOOK.yaw) > 0.03; if (!LOOK.away && !LOOK.drag && !LOOK.pinch) { LOOK.yaw = 0; LOOK.u = 0; } };
  /** an act that needs the whole screen for a while says so (act.still() true): a finger that misses its grip then neither turns the view
   *  nor pinches it out (27.12: in five works of six the testers' missed drags threw the camera over the Mount and the work stopped) */
  const stillNow = () => !!(act && typeof act.still === 'function' && call(act.still));
  /** no finger on the screen for a while: the act shows him again what is next (act.idle(); 27.12: the hand came once, at the first
   *  move of a work, and the testers stood before the second) */
  const IDLE = { t: 0, S: 6 };
  function idleStep(dt) {
    if (typeof act.idle !== 'function') return;
    IDLE.t = (typeof act.holds === 'function' && call(act.holds)) || LOOK.id != null ? 0 : IDLE.t + dt;
    if (IDLE.t >= IDLE.S) { IDLE.t = 0; call(act.idle); }
  }
  function lookCandidate(e) {
    if (e.pointerType === 'mouse') return e.button === 2 ? (act && typeof act.mouseRight === 'function' && call(act.mouseRight, { x: e.clientX, y: e.clientY }) ? 'act2' : 'look') : null;   // ── h130 ── (act2: an act that takes the right button where it says so — the ladder's right hand) ── /h130 ──
    if (e.clientX < innerWidth * 0.5 || !act || typeof act.wants !== 'function' || stillNow()) return null;
    return call(act.wants, { x: e.clientX, y: e.clientY }) ? null : 'pend';
  }
  function lookStart(id, x, y) { LOOK.id = id; LOOK.drag = true; LOOK.pend = null; LOOK.away = false; LOOK.back = 0; LOOK.x0 = x; LOOK.y0 = y; LOOK.yaw0 = LOOK.yaw; LOOK.u0 = LOOK.u; log('look'); emit('h109look', { on: true }); }
  /** the pending right-half touch handed to the act as its own (a hold, or a tap on release) */
  function lookHand(tapUp) {
    const P = LOOK.pend; LOOK.pend = null; LOOK.id = null; if (!P || !act) return;
    log('look→act', tapUp ? 'tap' : 'hold', Math.round(performance.now() - P.t0));
    ptr.id = P.id; ptr.down = true; ptr.x = ptr.x0 = P.x0; ptr.y = ptr.y0 = P.y0; ptr.t0 = P.t0;
    call(act.down, ptr); hintSeen();
    if (tapUp) { ptr.down = false; ptr.x = tapUp.x; ptr.y = tapUp.y; call(act.up, ptr); }
  }
  // ── h128 ── the figures gate (h128/figgate.js): the act's camera at u 0 and u 0.3, every figure tested; world figures out for the act,
  // the act's own reported when cut by the frame or between the camera and the work ── /h128 ──
  let FG = null;
  function figGate() {
    if (FG) return FG;
    const base = () => ({ p: [CAM.p.x, CAM.p.y, CAM.p.z], t: [CAM.t.x, CAM.t.y, CAM.t.z], fov: act && Number.isFinite(act.lensFov) ? act.lensFov : LK5.fov0 != null ? LK5.fov0 : camera.fov });   // ── h132 ── (act.lensFov: an act that keeps its own lens is judged at it — stage 09's strip; a frame after a turn the look's narrower lens was still on the camera, and a puller at the edge was reported cut) ── /h132 ──
    FG = createFigGate({ THREE, camera, scene, actors: () => S0.crewActors || null, workers: (fn) => { if (S0.hero && S0.hero.h128Workers) S0.hero.h128Workers(fn); },
      hero: { xyz: () => (KOH.off ? null : heroAt()), show: (v) => { try { S0.hero.show(!!v); } catch (e) { /* */ } }, keep: () => { const h = S0.hero, m = h && h.mesh, r = h && h.ring; if (m) m.visible = false; if (r) r.visible = false; },
        works: () => !!(act && act.kohenWorks), move: (x, z) => { const h = S0.hero; h.setPos(x, z, h.yaw); } }, ground: (x, z) => ground(x, z),
      // ── h132 ── (the look turning the view: 'drag' while his thumb is down, 'after' for a while after it lifts — the act may ease its
      //  camera to a corner then; the gate holds its last decision through it and reads again once the camera has settled) ── /h132 ──
      moving: () => (LOOK.id != null || LOOK.drag ? 'drag' : LOOK.endT && performance.now() - LOOK.endT < 3000 ? 'after' : ''),
      pose: (u) => { const b = base(); if (PK.look && PK.look.act !== false && PK.look.pose) { try { const q = PK.look.pose(b, u, 0, 0); return { p: q.p, t: q.t, fov: q.fov }; } catch (e) { return u ? null : b; } } return u ? null : b; } });
    try { globalThis.__FIG = FG; } catch (e) { /* (the probes' eyes) */ }
    return FG;
  }
  // ── /h128 ──
  function lookFrame(dt) {
    // ── h128 ── (X.lookLift: the act's own small lift, eased; his own look takes over) ── /h128 ──
    if (LOOK.auto != null) {
      if (LOOK.drag || LOOK.pinch || LOOK.back > 0) LOOK.auto = null;
      else { const k = 1 - Math.exp(-dt * 2.5); LOOK.u += (LOOK.auto - LOOK.u) * k; LOOK.away = LOOK.u > 0.02 || Math.abs(LOOK.yaw) > 0.03; if (!LOOK.auto && LOOK.u < 0.01) { LOOK.u = 0; LOOK.auto = null; LOOK.away = Math.abs(LOOK.yaw) > 0.03; } }
    }
    if (LOOK.back > 0) {
      LOOK.back = Math.max(0, LOOK.back - dt); const k = LOOK.back > 0 ? 1 - Math.exp(-dt * 9) : 1; LOOK.yaw -= LOOK.yaw * k; LOOK.u -= LOOK.u * k;
      if (!LOOK.back) { LOOK.yaw = 0; LOOK.u = 0; LOOK.away = false; emit('h109look', { on: false }); }
    }
  }
  function lookReset() { LOOK.id = null; LOOK.drag = false; LOOK.pend = null; LOOK.away = false; LOOK.back = 0; LOOK.yaw = 0; LOOK.u = 0; LOOK.pinch = null; if (LK5.on) lk5Off(); }   // ── h120 ── (lk5Off: the lens back) ── /h120 ──
  // ── h120 ── (build 124, the owner on build 120: "המצלמה לא עובדת. ביד ימין לא מראה את העולם בצורה טובה") a pack's own look shape
  // (PK.look: stage 05's walled court, h120/look120.js): the camera pulls back and RISES over the court as u grows, its view tilting up
  // and its lens widening a little — the work low in the frame, the court, the Mount, the city and the sky; a sight rule (the pack's
  // boxes and the world's frameBlocked) lifts it, or turns it toward the nearest clear side, so nothing ever stands between the camera
  // and the work. The act plays only while the work is in the frame (LK5.seen) and the look is small (lookZone).
  const LK5 = { on: false, fov0: null, fovSet: null, lift: 0, dy: 0, gLift: 0, gDy: 0, tq: 0, key: '', seen: true, noExtra: false, extraT: 0 };
  const lk5Extra = (pp, a) => { try { return !!(S0.frameBlocked && S0.frameBlocked(pp[0], pp[1], pp[2], a[0], a[1], a[2], PK.id)); } catch (e) { return false; } };
  function lk5Step(dt) {
    const want = LOOK.u > 1e-3 || Math.abs(LOOK.yaw) > 1e-3;
    if (!want) { if (LK5.on) lk5Off(); return false; }
    // ── h132 ── (the act set its own lens while the look was on — a shot after a lookEnd turn: that lens is the base now, not the old one) ── /h132 ──
    if (LK5.on && actLens(LK5.fovSet, camera.fov)) { LK5.fov0 = camera.fov; LK5.fovSet = null; }
    const base = { p: [CAM.p.x, CAM.p.y, CAM.p.z], t: [CAM.t.x, CAM.t.y, CAM.t.z], fov: LK5.fov0 != null ? LK5.fov0 : camera.fov };
    if (!LK5.on) { LK5.on = true; LK5.fov0 = camera.fov; base.fov = LK5.fov0; LK5.lift = LK5.dy = LK5.gLift = LK5.gDy = 0; LK5.tq = 0; LK5.noExtra = lk5Extra(base.p, base.t); }
    // (the sight rule ten times a second, or at once when the thumb moved far: its answer eased in, never a jump)
    LK5.tq -= dt; const key = LOOK.u.toFixed(2) + '|' + LOOK.yaw.toFixed(2) + '|' + base.t.map((v) => v.toFixed(1)).join(',');
    if (LK5.tq <= 0 && key !== LK5.key) { LK5.tq = 0.1; LK5.key = key; try { const S5 = PK.look.sightPose(base, LOOK.u, LOOK.yaw, undefined, LK5.noExtra ? null : lk5Extra); LK5.gLift = S5.lift; LK5.gDy = S5.dyaw; } catch (e) { /* */ } }
    const k = 1 - Math.exp(-dt * 7); LK5.lift += (LK5.gLift - LK5.lift) * k; LK5.dy += (LK5.gDy - LK5.dy) * k;
    const q = PK.look.pose(base, LOOK.u, LOOK.yaw + LK5.dy, LK5.lift);
    // ── build 130 ── (an act may keep the lifted eye out of its own structure — the gallery's views from below: never into its beams and
    //  deck, never through a column; the thumb still lifts and turns) ── /build 130 ──
    try { if (act && act.camClamp) { const c = act.camClamp(q.p, q.t); if (c) q.p = c; } } catch (e) { /* */ }
    view.camSet(q.p[0], q.p[1], q.p[2], q.t[0], q.t[1], q.t[2]);
    if (Math.abs(camera.fov - q.fov) > 1e-3) { camera.fov = q.fov; camera.updateProjectionMatrix(); }
    LK5.fovSet = camera.fov;   // ── h132 ── ── /h132 ──
    // (the work in the frame: the act may play; out of it, or hidden, it waits)
    try { const w = view.project(base.t[0], base.t[1], base.t[2]); LK5.seen = !!w.on && w.x > innerWidth * 0.04 && w.x < innerWidth * 0.96 && w.y > innerHeight * 0.08 && w.y < innerHeight * 0.94; } catch (e) { LK5.seen = true; }
    return true;
  }
  function lk5Off() { LK5.on = false; LK5.seen = true; LK5.key = ''; if (LK5.fov0 != null && !actLens(LK5.fovSet, camera.fov) /* ── h132 ── (a lens the act set meanwhile stays) ── /h132 ── */) { camera.fov = LK5.fov0; camera.updateProjectionMatrix(); } LK5.fov0 = null; LK5.fovSet = null; LK5.lift = LK5.dy = 0; }
  /** the play zone: the look small (lookZone) and, with a pack's own look, the work in the frame */
  /** the thumb's gain (u per screen height): 1.8, or the pack's own (the owner on build 120: "להרים ביד ימין בקלות את המצלמה") */
  const UG = () => (PK.look && PK.look.ug) || 1.8;
  const zone5 = (u, yaw) => (lookZone(u, yaw, lookYawOf(act)) === 'play' && (!PK.look || !LK5.on || LK5.seen) ? 'play' : 'wait');
  // (build 124, rule 61 in the walk too) the right thumb on the free canvas while he walks (PK.look.walk): the same shape and sight
  // rule round the kohen. twin.js keeps the camera: the look is said through its own hook (T.camOver = { el, d, az, ox, oz, oy }, the
  // shift's), eased there; a tap, the walk zone (the left stick) or the next work bring the follow camera back (0.45 s, no cut).
  const WL = { id: null, pins: new Set(), own: false, pend: false, x0: 0, y0: 0, drag: false, yaw: 0, u: 0, yaw0: 0, u0: 0, back: 0, on: false, off: null, fov0: null, m: 1, lift: 0, dy: 0, gLift: 0, gDy: 0, tq: 0, key: '', CO: null, mN: 0 };
  const wlOk = () => !!(PK.look && PK.look.walk) && started && phase === 'walk' && !FLY && !OV.on;
  const wlTw = () => { try { return o.twin ? o.twin() : null; } catch (e) { return null; } };
  const wlAway = () => WL.drag || WL.u > 0.02 || Math.abs(WL.yaw) > 0.03;
  function wl5Ptr(e) {
    if (!wlOk()) { if (WL.id != null || WL.on) wl5Off(); WL.pins.clear(); return false; }
    const mouse = e.pointerType === 'mouse', now = performance.now();
    // (round 2: touches are never stopped here — twin.js sees every finger, so two fingers on the canvas stay its pinch (the zoom-out);
    //  a look's tap is kept from picking on the world by __TW_GEST, main.js's own two-finger guard)
    if (e.type === 'pointerdown') {
      const onC = e.target === canvas();
      if (!mouse && onC) WL.pins.add(e.pointerId);
      // (a second finger on the canvas: the pinch's — a pending or running look lets go and eases back, the zoom is twin's)
      if (!mouse && WL.pins.size >= 2) { if (WL.id != null) { WL.id = null; WL.pend = false; WL.drag = false; WL.own = false; log('walk look → pinch'); } if (WL.on) WL.back = 0.45; return false; }
      if (onC && WL.id == null && ((mouse && e.button === 2) || (!mouse && e.clientX >= innerWidth * 0.5))) {
        // (while away: a drag goes on looking from where it is, a tap brings the follow camera back — never a tap on the world)
        const own = WL.on && wlAway();
        WL.id = e.pointerId; WL.pend = true; WL.drag = false; WL.x0 = e.clientX; WL.y0 = e.clientY; WL.yaw0 = WL.yaw; WL.u0 = WL.u; WL.back = 0; WL.own = own;
        if (own) globalThis.__TW_GEST = now;
        if (mouse) { e.preventDefault(); e.stopImmediatePropagation(); WL.pend = false; WL.drag = true; return true; }   // (the right button: the look's alone)
        return false;
      }
      // (a touch on the walk zone (the left stick), or on the canvas's left half, while away: the follow camera back; the stick still walks)
      if (WL.on && wlAway() && (onC || (e.target && e.target.closest && e.target.closest('.tw-zone')))) { WL.back = 0.45; if (onC) globalThis.__TW_GEST = now; }
      return false;
    }
    if (e.type !== 'pointermove') WL.pins.delete(e.pointerId);
    if (WL.id == null || e.pointerId !== WL.id) return false;
    if (wlPinch()) return false;
    if (e.type === 'pointermove') {
      if (WL.pend && Math.hypot(e.clientX - WL.x0, e.clientY - WL.y0) > 12) { WL.pend = false; WL.drag = true; log('walk look'); }
      if (WL.drag) { globalThis.__TW_GEST = now; WL.yaw = clamp(WL.yaw0 - ((e.clientX - WL.x0) / innerWidth) * 3.2, -2.8, 2.8); WL.u = clamp(WL.u0 + ((e.clientY - WL.y0) / innerHeight) * UG(), 0, 1); }
      if (mouse && WL.drag) e.stopImmediatePropagation();
      return false;
    }
    // (up: the view stays; a tap that never moved while away brings it back)
    const was = WL.drag; WL.id = null; WL.pend = false; WL.drag = false;
    if (was || WL.own) globalThis.__TW_GEST = now;
    if (mouse && was) e.stopImmediatePropagation();
    if (!was && WL.own) WL.back = 0.45;
    WL.own = false;
    if (!(WL.u > 0.02 || Math.abs(WL.yaw) > 0.03)) { WL.u = 0; WL.yaw = 0; }
    return false;
  }
  // (twin.js's own word on a pinch — its rule: two fingers on the canvas or the walk zone before the stick has moved — wins over the look:
  //  the look's finger lets go and the follow camera eases back under the zoom)
  function wlPinch() {
    let p = false; try { const tw = wlTw(); p = !!(tw && tw.pinch && tw.pinch()); } catch (e) { /* */ }
    if (p && WL.id != null) { WL.id = null; WL.pend = false; WL.drag = false; WL.own = false; log('walk look → pinch'); if (WL.on) WL.back = 0.45; }
    return p;
  }
  function wl5Frame(dt) {
    if (!wlOk()) { if (WL.on || WL.id != null) wl5Off(); return; }
    wlPinch();
    if (WL.back > 0) {
      WL.back = Math.max(0, WL.back - dt); const k = WL.back > 0 ? 1 - Math.exp(-dt * 9) : 1; WL.yaw -= WL.yaw * k; WL.u -= WL.u * k;
      if (!WL.back) { WL.yaw = 0; WL.u = 0; }
    }
    const want = WL.drag || WL.u > 1e-3 || Math.abs(WL.yaw) > 1e-3;
    const tw = wlTw(), h = heroAt();
    if (!want || !tw || !h || !Number.isFinite(h.x)) { if (WL.on) wl5Off(); return; }
    const aim = [h.x, h.y + 1.6, h.z];
    if (!WL.on) {
      view.camNow(cq); WL.off = [cq.px - cq.tx, cq.py - cq.ty, cq.pz - cq.tz]; WL.fov0 = camera.fov; WL.m = 1; WL.mN = 0; WL.on = true;
      WL.lift = WL.dy = WL.gLift = WL.gDy = 0; WL.tq = 0; WL.key = '';
      log('walk look on');
    }
    // (the distance twin.js draws is CO.d × its zoom and closeness factors: measured from the last frame, so u = 0 is its own shot)
    if (WL.mN < 3) { try { const L = tw.lift && tw.lift(); if (WL.CO && L && L.d > 0 && WL.CO.d > 0 && tw.camOver === WL.CO) { WL.m = clamp(L.d / WL.CO.d, 0.3, 4); WL.mN++; } } catch (e) { /* */ } }   // (measured as the look begins, then held: a pinch's zoom during the return acts on top)
    const base = { p: [aim[0] + WL.off[0], aim[1] + WL.off[1], aim[2] + WL.off[2]], t: aim, fov: WL.fov0 };
    WL.tq -= dt; const key = WL.u.toFixed(2) + '|' + WL.yaw.toFixed(2) + '|' + aim.map((v) => v.toFixed(0)).join(',');
    if (WL.tq <= 0 && key !== WL.key) { WL.tq = 0.1; WL.key = key; try { const S5 = PK.look.sightPose(base, WL.u, WL.yaw, undefined, null, undefined, true); WL.gLift = S5.lift; WL.gDy = S5.dyaw; } catch (e) { /* */ } }   // (round 2: the walk's look keeps the world and the horizon — only the camera out of the walls)
    const k = 1 - Math.exp(-dt * 7); WL.lift += (WL.gLift - WL.lift) * k; WL.dy += (WL.gDy - WL.dy) * k;
    const q = PK.look.pose(base, WL.u, WL.yaw + WL.dy, WL.lift);
    const vx = q.p[0] - q.t[0], vy = q.p[1] - q.t[1], vz = q.p[2] - q.t[2], R = Math.hypot(vx, vy, vz) || 1;
    WL.CO = { el: Math.asin(clamp(vy / R, -1, 1)), d: R / WL.m, az: Math.atan2(vz, vx), ox: q.t[0] - aim[0], oz: q.t[2] - aim[2], oy: q.t[1] - aim[1], wl5: true, shift30: true };   // (shift30: twin.js eases to it at 12/s, not 3/s — the horizon is in the frame within a fifth of a second; its own lift stands aside)
    tw.camOver = WL.CO;
    if (Math.abs(camera.fov - q.fov) > 1e-3) { camera.fov = q.fov; camera.updateProjectionMatrix(); }
  }
  function wl5Off() {
    const tw = wlTw(); try { if (tw && tw.camOver && tw.camOver.wl5) tw.camOver = null; } catch (e) { /* */ }
    if (WL.fov0 != null) { camera.fov = WL.fov0; camera.updateProjectionMatrix(); }
    if (WL.on) log('walk look off');
    WL.on = false; WL.fov0 = null; WL.CO = null; WL.id = null; WL.pend = false; WL.drag = false; WL.u = 0; WL.yaw = 0; WL.back = 0; WL.lift = WL.dy = 0;
  }
  // ── /h120 ──
  addEventListener('contextmenu', (e) => { if ((act && phase === 'act') || (PK.look && PK.look.walk && phase === 'walk' && started)) e.preventDefault(); }, { capture: true });   // ── h120 ── (the walk's right button too) ── /h120 ──
  // ── /h115 ──

  /* ───────── the touch on the world (during an act only) ───────── */
  const canvas = () => document.getElementById('c') || document.querySelector('canvas');
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const ptr = { id: null, x: 0, y: 0, x0: 0, y0: 0, t0: 0, down: false };
  function rayAt(x, y) { try { camera.updateMatrixWorld(); if (PROPS) PROPS.root.updateMatrixWorld(true); } catch (e) { /* */ } ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); return ray; }
  /** the screen point of a world point → {x, y, on} (a fresh object) */
  function scr(x, y, z) { const q = view.project(x, y, z); return { x: q.x, y: q.y, on: q.on }; }
  const hudEl = (e) => !!(e && e.closest && e.closest('.gm-top,.gm-tabs,.gm-menu,.gm-modal,button,.h109-ui'));
  /* ───────── ── h114 ── the zoom-out (ירון 9.11: "אני כן רוצה יכולת לצאת בזום אאוט ולראות את העולם אם בא לי. בכל המשחקונים בכל
     השלבים"): during any act, the mouse wheel back or two fingers pinching in lift the camera over the Mount; the act waits as it is
     (nothing is lost); the world is free to turn and zoom (OrbitControls); "↩ חזרה לעבודה", the wheel forward close in, or Esc, bring
     the camera down to the very shot he left, and the act goes on. ── ───────── */
  const OV = { on: false, p: null, t: null, d0: 0, pins: new Map(), pin0: new Map(), pd0: 0, close: false, back: 0 };
  function ovEnter(why) {
    if (OV.on || !act || phase !== 'act' || ending) return;
    if (ptr.down) { ptr.down = false; if (typeof act.cancel === 'function') call(act.cancel); else call(act.up, ptr); }
    OV.on = true; OV.back = 0;
    view.camNow(cq); OV.p = CAM.on ? CAM.p1.clone() : new THREE.Vector3(cq.px, cq.py, cq.pz); OV.t = CAM.on ? CAM.t1.clone() : new THREE.Vector3(cq.tx, cq.ty, cq.tz);
    // (high over the Mount, from the side he looked from, the work still in the frame)
    const at = act.at ? act.at() : null, c = at ? new THREE.Vector3(at.x, at.y, at.z) : OV.t.clone();
    const M0 = new THREE.Vector3(...BOOK.s01.cam.over), tg = c.clone().lerp(M0, 0.45); tg.y = 0;
    const dx = cq.px - cq.tx, dz = cq.pz - cq.tz, L = Math.hypot(dx, dz) || 1;
    const P1 = [tg.x + (dx / L) * 520, 360, tg.z + (dz / L) * 520];
    OV.d0 = Math.hypot(P1[0] - tg.x, P1[1] - tg.y, P1[2] - tg.z);
    OV.close = false; try { if (act.close && view.closeCam) { view.closeCam(false, 'h109'); OV.close = true; } } catch (e) { /* */ }
    shot(P1, [tg.x, tg.y, tg.z], 1.1);
    OV.free = performance.now() + 1150;
    uiMount(); UI.ovb.classList.add('on'); UI.line.classList.add('h109-hide');
    if (HINT.on) UI.hand.classList.add('off');
    try { props().marker(at ? { x: at.x, z: at.z } : null); } catch (e) { /* */ }
    X.play('swoosh'); log('overview', why);
    emit('h109overview', { on: true, why });
  }
  function ovLeave(why) {
    if (!OV.on) return;
    OV.on = false; OV.free = 0;
    try { if (OV.close && view.closeCam) view.closeCam(true, 'h109'); } catch (e) { /* */ }
    if (OV.p && act) shot([OV.p.x, OV.p.y, OV.p.z], [OV.t.x, OV.t.y, OV.t.z], 0.9);
    UI.ovb.classList.remove('on'); UI.line.classList.remove('h109-hide');
    if (HINT.on) UI.hand.classList.remove('off');
    try { props().marker(null); } catch (e) { /* */ }
    log('overview off', why); emit('h109overview', { on: false, why });
  }
  function ovFrame() {
    if (!OV.on) return;
    // the fly out done: the world is his to turn (OrbitControls); closing in on it again brings him back to the work
    if (OV.free && performance.now() > OV.free) { OV.free = 0; CAM.on = false; }
    if (!CAM.on && !OV.free) { view.camNow(cq); const d = Math.hypot(cq.px - cq.tx, cq.py - cq.ty, cq.pz - cq.tz); if (d < OV.d0 * 0.3) ovLeave('zoom-in'); }
  }
  addEventListener('wheel', (e) => {
    if (!act || phase !== 'act') return;
    // ── h117 ── the wheel pulls the camera back a step at a time (the act plays on inside the play zone); past the last step: the
    // overview as before ── /h117 ──
    if (OV.on || !e.deltaY) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.deltaY > 0 && LOOK.u >= 1 - 1e-6) { ovEnter('wheel'); return; }
    LOOK.back = 0; LOOK.u = clamp(LOOK.u + Math.sign(e.deltaY) * WHEEL_STEP, 0, 1); lookSet();
  }, { capture: true, passive: false });
  addEventListener('keydown', (e) => { if (OV.on && e.key === 'Escape') ovLeave('esc'); });
  function bothClose() {
    const K = [...OV.pins.keys()]; if (K.length !== 2) return false;
    const s = K.map((k) => OV.pin0.get(k)), c = K.map((k) => OV.pins.get(k)); if (!s[0] || !s[1]) return false;
    for (let i = 0; i < 2; i++) { const o = s[1 - i], ux = o[0] - s[i][0], uy = o[1] - s[i][1], L = Math.hypot(ux, uy) || 1; if (((c[i][0] - s[i][0]) * ux + (c[i][1] - s[i][1]) * uy) / L < OV.pd0 * 0.1) return false; }
    return true;
  }
  /** ── h117 ── both fingers moving away from each other (the mirror of bothClose) ── /h117 ── */
  function bothApart() {
    const K = [...OV.pins.keys()]; if (K.length !== 2) return false;
    const s = K.map((k) => OV.pin0.get(k)), c = K.map((k) => OV.pins.get(k)); if (!s[0] || !s[1]) return false;
    for (let i = 0; i < 2; i++) { const o = s[1 - i], ux = o[0] - s[i][0], uy = o[1] - s[i][1], L = Math.hypot(ux, uy) || 1; if (-((c[i][0] - s[i][0]) * ux + (c[i][1] - s[i][1]) * uy) / L < OV.pd0 * 0.06) return false; }
    return true;
  }
  function onPtr(e) {
    if (PK.look && PK.look.walk && phase === 'walk' && wl5Ptr(e)) return;   // ── h120 ── (build 124: the right thumb's look in the walk) ── /h120 ──
    // ── h114 ── two fingers on the world during an act: a pinch in lifts to the overview ── /h114 ──
    if (act && phase === 'act' && e.pointerType === 'touch') {
      if (e.type === 'pointerdown' && !hudEl(e.target)) { OV.pins.set(e.pointerId, [e.clientX, e.clientY]); if (OV.pins.size === 2) { const [a, b] = [...OV.pins.values()]; OV.pd0 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; OV.pin0 = new Map([...OV.pins].map(([k, v]) => [k, v.slice()])); } }
      else if (e.type === 'pointermove' && OV.pins.has(e.pointerId)) {
        OV.pins.set(e.pointerId, [e.clientX, e.clientY]);
        // (a pinch is both fingers closing on each other: a finger that holds while the other slides — the lock's key, the lintel's end, a
        //  batten held for its peg — is the work's own two-finger move, not a pinch)
        // ── h117 ── two fingers closing pull the camera back, opening bring it in, continuously; the act plays on inside the play zone;
        // past the farthest: the overview ── /h117 ──
        if (OV.pins.size === 2 && !OV.on) {
          const [a, b] = [...OV.pins.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
          if (!LOOK.pinch && !stillNow() && !(typeof act.holds === 'function' && call(act.holds)) /* ── h120 ── (fingers on the work's own grips are never a pinch) ── /h120 ── */ && ((d < OV.pd0 * 0.88 && bothClose()) || (d > OV.pd0 * 1.14 && bothApart()))) {
            if (ptr.down) { ptr.down = false; if (typeof act.cancel === 'function') call(act.cancel); else call(act.up, ptr); }
            LOOK.id = null; LOOK.pend = null; LOOK.drag = false; LOOK.back = 0;
            LOOK.pinch = { u0: LOOK.u, d0: d }; log('pinch');
          }
          if (LOOK.pinch) { const u = pinchU(LOOK.pinch.u0, LOOK.pinch.d0, d); if (u > 1.08) { LOOK.pinch = null; ovEnter('pinch'); } else LOOK.u = clamp(u, 0, 1); }
        }
      } else if (e.type === 'pointerup' || e.type === 'pointercancel') { OV.pins.delete(e.pointerId); OV.pin0.delete(e.pointerId); if (LOOK.pinch) { LOOK.pinch = null; lookSet(); LOOK.swallow = OV.pins.size ? [...OV.pins.keys()][0] : null; } }
      if (OV.pins.size >= 2 && !OV.on && ptr.down && e.pointerId !== ptr.id) return;   // (the second finger is the pinch's)
      if (LOOK.pinch && OV.pins.has(e.pointerId)) { e.stopImmediatePropagation(); return; }   // ── h117 ── (both fingers are the pinch's) ── /h117 ──
    }
    if (OV.on) { if (e.type === 'pointerdown') globalThis.__TW_GEST = performance.now(); return; }   // (the world's own: turn, zoom; a tap picks nothing)
    // (a finger lifted after its act ended — the act's last beat, the film — still frees the touch: else every later touch is lost)
    if ((e.type === 'pointerup' || e.type === 'pointercancel') && ptr.down && e.pointerId === ptr.id && (!act || phase !== 'act')) { ptr.down = false; return; }
    if (!act || phase !== 'act') return;
    const c = canvas();
    // ── h115 ── the right thumb's look ── /h115 ──
    if (LOOK.id != null && e.pointerId === LOOK.id) {
      e.stopImmediatePropagation(); e.preventDefault();
      if (LOOK.pend) {
        if (e.type === 'pointermove' && Math.hypot(e.clientX - LOOK.pend.x0, e.clientY - LOOK.pend.y0) > 12) lookStart(e.pointerId, LOOK.pend.x0, LOOK.pend.y0);
        else if (e.type === 'pointerup') lookHand({ x: e.clientX, y: e.clientY });
        else if (e.type === 'pointercancel') { LOOK.pend = null; LOOK.id = null; }
        if (!LOOK.drag) return;
      }
      if (e.type === 'pointermove') { const YL = lookClampOf(act); LOOK.yaw = clamp(LOOK.yaw0 - ((e.clientX - LOOK.x0) / innerWidth) * 3.2, -YL, YL); LOOK.u = clamp(LOOK.u0 + ((e.clientY - LOOK.y0) / innerHeight) * UG(), 0, 1); }   // ── h120 ── (UG: a pack's own gain — stage 05: a quarter of the screen lifts to the view) ── /h120 ──
      else if (e.type === 'pointerup' || e.type === 'pointercancel') { LOOK.id = null; LOOK.drag = false; lookSet(); const ye = lookEndOf(act, LOOK.yaw); if (ye != null) { LOOK.yaw = LOOK.yaw0 = ye; lookSet(); } LOOK.endT = performance.now(); }   // ── build 132 ── (act.lookEnd: where the turn settles) ── /build 132 ──
      return;
    }
    if (e.type === 'pointerdown') {
      ptr.btn2 = false;   // ── h130 ── ── /h130 ──
      log('ptr', e.target && (e.target.id || e.target.className || e.target.tagName), Math.round(e.clientX), Math.round(e.clientY), ptr.down ? 'busy' : '');
      if (hudEl(e.target)) return;
      if (e.target !== c && !(e.target && e.target.classList && e.target.classList.contains('h109-touch'))) return;
      if (!ptr.down && LOOK.id == null && !ending) {
        const lc = lookCandidate(e); ptr.btn2 = lc === 'act2';   // ── h130 ── ── /h130 ──
        if (lc === 'look') { e.stopImmediatePropagation(); e.preventDefault(); lookStart(e.pointerId, e.clientX, e.clientY); return; }
        // (the camera away: this touch brings it back to the work and is not the act's)
        if (LOOK.away && !LOOK.back && zone5(LOOK.u, LOOK.yaw) !== 'play') { e.stopImmediatePropagation(); e.preventDefault(); LOOK.back = 0.45; LOOK.swallow = e.pointerId; return; }   // ── h120 ── (zone5) ── /h120 ──
        if (lc === 'pend') { e.stopImmediatePropagation(); e.preventDefault(); LOOK.id = e.pointerId; LOOK.pend = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now() }; return; }
      }
      if (e.pointerType === 'mouse' && e.button !== 0 && !(e.button === 2 && ptr.btn2)) return;   // ── h130 ── (btn2) ── /h130 ──
      if (ptr.down) return;
      ptr.button = e.pointerType === 'mouse' ? e.button : 0;   // ── h130 ── (which mouse button the act's pointer is) ── /h130 ──
      ptr.id = e.pointerId; ptr.down = true; ptr.x = ptr.x0 = e.clientX; ptr.y = ptr.y0 = e.clientY; ptr.t0 = performance.now();
      e.stopImmediatePropagation(); e.preventDefault();
      call(act.down, ptr);
      hintSeen();
      return;
    }
    if (LOOK.swallow != null && e.pointerId === LOOK.swallow) { e.stopImmediatePropagation(); if (e.type !== 'pointermove') LOOK.swallow = null; return; }   // ── h115 ── ── /h115 ──
    if (!ptr.down || e.pointerId !== ptr.id) return;
    e.stopImmediatePropagation();
    if (e.type === 'pointermove') { ptr.x = e.clientX; ptr.y = e.clientY; ptr.chord = e.pointerType === 'mouse' && e.button > 0 ? { button: e.button, buttons: e.buttons, t: e.timeStamp } : null; call(act.move, ptr); return; }   // ── h132 ── (chord: another mouse button pressed or let go while the act's is held — the browser says it only so, in this move) ── /h132 ──
    ptr.down = false; ptr.x = e.clientX; ptr.y = e.clientY; call(act.up, ptr);
  }
  const call = (f, a, b) => { if (typeof f !== 'function') return undefined; try { return f(a, b); } catch (e) { console.warn('[h109]', e && e.message, e && e.stack && e.stack.split('\n')[1]); return undefined; } };
  for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) window.addEventListener(t, onPtr, true);

  /* ───────── the screen: one short line, the hand-hint, the streak chip ───────── */
  const UI = {};
  function uiMount() {
    if (UI.root) return;
    const st = document.createElement('style');
    st.textContent = `
.h109-ui{position:fixed;pointer-events:none;z-index:57;direction:rtl;font-family:Heebo,system-ui,sans-serif}
.h109-line{left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:rgba(28,20,10,.84);color:#FFF6DA;font:800 17px/1.25 Heebo,system-ui;padding:9px 18px;border-radius:16px;box-shadow:0 3px 10px rgba(0,0,0,.35);white-space:nowrap;transition:opacity .25s}
.h109-line.off{opacity:0}
.h109-hand{width:54px;height:54px;margin:-8px 0 0 -14px;font-size:44px;line-height:54px;filter:drop-shadow(0 3px 4px rgba(0,0,0,.45));transition:opacity .2s;animation:h109bob .9s ease-in-out infinite alternate}
.h109-hand.off{opacity:0;animation:none}
@keyframes h109bob{from{transform:translate(0,0)}to{transform:translate(var(--hx,0px),var(--hy,10px))}}
.h109-chip{display:flex;align-items:center;gap:6px;padding:4px 12px 4px 10px;border-radius:18px;background:rgba(255,248,228,.92);color:#5A3A0A;font:900 17px/1 Heebo,system-ui;box-shadow:0 2px 6px rgba(0,0,0,.18);pointer-events:none;transition:transform .15s}
.h109-chip i{font-style:normal;font-size:18px;filter:saturate(.2) opacity(.55);transition:filter .2s,transform .2s}
.h109-chip.hot i{filter:none;transform:scale(1.25)}
.h109-chip small{font:700 11px/1 Heebo,system-ui;color:#8A6A3A;margin-inline-start:4px}
.h109-chip.pop{transform:scale(1.18)}
.h109-qetz{left:50%;top:30%;transform:translate(-50%,-50%) scale(.6);opacity:0;font:900 44px/1 Heebo,system-ui;color:#FFD66E;text-shadow:0 0 3px #6A4204,0 0 3px #6A4204,0 4px 14px #000a;transition:opacity .15s,transform .25s cubic-bezier(.2,1.6,.4,1)}
.h109-qetz.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
.h109-loss{transform:translate(-50%,-50%) scale(.7);opacity:0;display:flex;flex-direction:column;align-items:center;gap:2px;transition:opacity .2s,transform .5s cubic-bezier(.2,1.5,.4,1);z-index:60}
.h109-loss.on{opacity:1;transform:translate(-50%,-110%) scale(1)}
.h109-loss b{font:900 40px/1 Heebo,system-ui;color:#FF6B57;text-shadow:0 0 3px #4A0E06,0 0 3px #4A0E06,0 4px 12px #000a}
.h109-loss span{font:800 16px/1.2 Heebo,system-ui;color:#FFF0E8;background:rgba(74,14,6,.78);padding:4px 10px;border-radius:10px}
.h109-loss small{font:800 13px/1 Heebo,system-ui;color:#FFD9CF;text-shadow:0 1px 3px #000}
.gm-sc.h109-hurt{animation:h109hurt .6s ease}
@keyframes h109hurt{0%,100%{transform:none;filter:none}20%{transform:translateX(-4px);filter:hue-rotate(-40deg) saturate(2)}50%{transform:translateX(4px)}75%{transform:translateX(-2px)}}
.h109-meter{width:150px;height:14px;border-radius:8px;background:rgba(28,20,10,.55);border:2px solid rgba(255,236,190,.8);overflow:hidden;transform:translate(-50%,-50%)}
.h109-meter b{display:block;height:100%;width:0;background:linear-gradient(90deg,#7FB5E8,#3E7FC0)}
.h109-meter.off{display:none}
.h109-count{transform:translate(-50%,-50%);font:900 22px/1 Heebo,system-ui;color:#FFF6DA;text-shadow:0 0 3px #2A1804,0 0 3px #2A1804,0 3px 8px #000a;white-space:nowrap}
.h109-count.off{display:none}
.h109-rot{left:0;right:0;top:0;bottom:0;background:#2A2016;color:#FFF6DA;display:none;align-items:center;justify-content:center;flex-direction:column;gap:14px;font:800 22px/1.3 Heebo,system-ui;pointer-events:auto;z-index:90}
.h109-rot b{font-size:64px;animation:h109turn 1.6s ease-in-out infinite}
@keyframes h109turn{0%,30%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}
@media (orientation:portrait){.h109-rot.want{display:flex}}
.gm.h109-own .tw-pad{display:none!important}
.h109-line.h109-hide{opacity:0}
.h109-ovb{left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%) scale(.9);opacity:0;pointer-events:none;background:#FFF6DA;color:#3A2608;border:0;font:900 18px/1 Heebo,system-ui;padding:12px 22px;border-radius:22px;box-shadow:0 4px 14px rgba(0,0,0,.4);transition:opacity .2s,transform .2s;cursor:pointer}
.h109-ovb.on{opacity:1;pointer-events:auto;transform:translateX(-50%) scale(1)}
.h109-ovt{left:50%;top:calc(64px + env(safe-area-inset-top,0px));transform:translateX(-50%);background:rgba(28,20,10,.72);color:#FFF6DA;font:800 14px/1.2 Heebo,system-ui;padding:6px 14px;border-radius:12px;opacity:0;transition:opacity .2s;white-space:nowrap}
.h109-ovb.on ~ .h109-ovt{opacity:1}
.h109-lkb{right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(74px + env(safe-area-inset-bottom,0px));opacity:0;pointer-events:none;background:rgba(255,246,218,.94);color:#3A2608;border:0;font:900 15px/1 Heebo,system-ui;padding:10px 14px;border-radius:18px;box-shadow:0 3px 10px rgba(0,0,0,.35);transition:opacity .2s;cursor:pointer}
.h109-lkb.on{opacity:1;pointer-events:auto}
.h109-wait{left:50%;top:calc(112px + env(safe-area-inset-top,0px));transform:translateX(-50%);background:rgba(28,20,10,.78);color:#FFF6DA;font:800 15px/1.2 Heebo,system-ui;padding:7px 16px;border-radius:12px;opacity:0;transition:opacity .2s;white-space:nowrap}
.h109-wait.on{opacity:1}
body.h109-act .gm .tw-zone{opacity:0!important}
body.phb-act .gm .gm-goal{visibility:hidden!important}
body.h109-quiet .gm .tw-zone,body.h109-quiet .gm .tw-mk,body.h109-quiet .gm .tw-aim,body.h109-quiet.h109-film .gm .tw-pad,body.h131-card .gm .tw-pad,body.h131-card .gm .tw-mk{visibility:hidden!important}
.h109-pf{left:0;top:0;right:0;bottom:0;z-index:95;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;pointer-events:auto;overflow:hidden;opacity:0;transition:opacity .25s;background:radial-gradient(circle at 50% 46%,rgba(255,236,160,.96) 0,rgba(255,196,64,.9) 26%,rgba(178,96,8,.88) 62%,rgba(58,28,2,.93) 100%)}
.h109-pf.on{opacity:1}
.h109-pf .r{position:absolute;left:50%;top:46%;width:220vmax;height:220vmax;margin:-110vmax 0 0 -110vmax;background:repeating-conic-gradient(rgba(255,250,220,.2) 0 7deg,transparent 7deg 18deg);animation:h109spin 9s linear infinite}
@keyframes h109spin{to{transform:rotate(360deg)}}
.h109-pf b{position:relative;font:900 min(22vmin,150px)/1 Heebo,system-ui;color:#FFFBEA;-webkit-text-stroke:3px #6A3A00;paint-order:stroke fill;text-shadow:0 0 18px #7A4A00,0 8px 30px rgba(60,25,0,.8);transform:scale(.3);animation:h109pop .7s cubic-bezier(.2,1.6,.35,1) forwards}
.h109-pf i{position:relative;font:normal min(11vmin,72px)/1 system-ui;letter-spacing:.12em;color:#FFE27A;text-shadow:0 0 14px #FFF2B0,0 4px 10px rgba(80,30,0,.6);opacity:0;animation:h109pop .6s .35s cubic-bezier(.2,1.6,.35,1) forwards}
.h109-pf span{position:relative;font:800 min(5vmin,28px)/1.3 Heebo,system-ui;color:#3A2002;background:rgba(255,248,224,.86);padding:6px 18px;border-radius:16px;opacity:0;animation:h109fade .4s .6s forwards}
.h109-pf u{position:absolute;left:50%;top:46%;width:12px;height:12px;border-radius:50%;background:#FFF6C8;box-shadow:0 0 10px #FFE070;text-decoration:none;animation:h109fly 1.5s ease-out forwards}
@keyframes h109pop{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}
@keyframes h109fade{to{opacity:1}}
@keyframes h109fly{0%{transform:translate(-50%,-50%) scale(.4);opacity:1}100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(1.2);opacity:0}}
`;
    document.head.appendChild(st);
    const mk = (cls, html = '') => { const e = document.createElement('div'); e.className = 'h109-ui ' + cls; e.innerHTML = html; document.body.appendChild(e); return e; };
    UI.root = true;
    UI.line = mk('h109-line off');
    UI.hand = mk('h109-hand off', '👆');
    UI.qetz = mk('h109-qetz', 'קצב!');
    UI.meter = mk('h109-meter off', '<b></b>');
    UI.count = mk('h109-count off');
    UI.rot = mk('h109-rot', '<b>📱</b><span>סובבו את הטלפון לרוחב</span>');
    // ── h114 ── the overview's way back (a button of the screen, not of the work: the work is touched in the world) ── /h114 ──
    UI.ovb = document.createElement('button'); UI.ovb.type = 'button'; UI.ovb.className = 'h109-ui h109-ovb'; UI.ovb.textContent = '↩ חזרה לעבודה';
    UI.ovb.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); ovLeave('button'); }); document.body.appendChild(UI.ovb);
    UI.ovt = mk('h109-ovt', 'מבט על · סובבו וגללו לראות את העולם');
    // ── h117 ── the way back from a look-around, and the word when the act waits ── /h117 ──
    UI.lkb = document.createElement('button'); UI.lkb.type = 'button'; UI.lkb.className = 'h109-ui h109-lkb'; UI.lkb.textContent = '↩ מבט רגיל';
    UI.lkb.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (lookOff() || LOOK.u || LOOK.yaw) { LOOK.drag = false; LOOK.pinch = null; LOOK.back = 0.45; } }); document.body.appendChild(UI.lkb);
    UI.wait = mk('h109-wait', 'המשחק ממתין · התקרבו כדי להמשיך');
    // the streak chip in the top bar, beside the score capsule (the old cubes stay as they are)
    UI.chip = document.createElement('div'); UI.chip.className = 'h109-chip'; UI.chip.innerHTML = '<i>🔥</i><span>0</span><small></small>';
    placeChip();
  }
  function placeChip() {
    const top = document.querySelector('.gm-top'); if (!top || !UI.chip) return;
    const sc = top.querySelector('.gm-sc'); const host = (sc && sc.parentNode) || top;
    if (UI.chip.parentNode !== host) { if (sc && sc.nextSibling) host.insertBefore(UI.chip, sc.nextSibling); else host.appendChild(UI.chip); }
  }
  let lineT = 0; const LH = {};   // ── matara ──
  function line(text, ms = 0) { uiMount(); if (!text) { UI.line.classList.add('off'); return; } UI.line.textContent = text; UI.line.classList.remove('off'); lineT = ms ? performance.now() + ms : 0; }
  const HINT = { on: false, x: 0, y: 0, z: 0, dx: 0, dy: 10, shown: 0, seen: false };
  /** the hand over a world point (null: off); dx, dy: the gesture it shows (px) */
  function hand(at, dx = 0, dy = 12) { uiMount(); if (!at) { HINT.on = false; UI.hand.classList.add('off'); return; } HINT.on = true; HINT.x = at.x; HINT.y = at.y; HINT.z = at.z; HINT.dx = dx; HINT.dy = dy; HINT.seen = false; UI.hand.style.setProperty('--hx', dx + 'px'); UI.hand.style.setProperty('--hy', dy + 'px'); UI.hand.classList.remove('off'); }
  function hintSeen() { if (HINT.on && act && act.hintOnce !== false) { HINT.seen = true; HINT.on = false; UI.hand.classList.add('off'); } }
  function meter(at, k) { uiMount(); if (!at) { UI.meter.classList.add('off'); return; } UI.meter.classList.remove('off'); const q = scr(at.x, at.y, at.z); UI.meter.style.left = q.x + 'px'; UI.meter.style.top = q.y + 'px'; UI.meter.firstChild.style.width = Math.round(clamp(k, 0, 1) * 100) + '%'; }
  function count(at, text) { uiMount(); if (!at) { UI.count.classList.add('off'); return; } UI.count.classList.remove('off'); const q = scr(at.x, at.y, at.z); UI.count.style.left = q.x + 'px'; UI.count.style.top = q.y + 'px'; UI.count.textContent = text; }
  function uiFrame() {
    if (!UI.root) return;
    if (UI.ovt) UI.ovt.style.opacity = OV.on ? '1' : '0';
    if (UI.lkb) { const lk = phase === 'act' && !!act && !OV.on && (LOOK.u > 0.02 || Math.abs(LOOK.yaw) > 0.03) && !LOOK.back; UI.lkb.classList.toggle('on', lk); UI.wait.classList.toggle('on', lk && zone5(LOOK.u, LOOK.yaw) !== 'play'); }   // ── h117 ── ── /h117 ──   // ── h120 ── (zone5) ── /h120 ──
    if (lineT && performance.now() > lineT) { lineT = 0; UI.line.classList.add('off'); }
    if (MATARA && phase === 'act' && UI.line.textContent) UI.line.style.opacity = UI.line.classList.contains('off') ? '' : String(hintAlpha(LH, UI.line.textContent)); else if (UI.line.style.opacity) UI.line.style.opacity = '';   // ── matara ──
    if (HINT.on) { const q = scr(HINT.x, HINT.y, HINT.z); UI.hand.style.left = q.x + 'px'; UI.hand.style.top = q.y + 'px'; }
    UI.rot.classList.toggle('want', owns());
    placeChip();
  }

  /* ───────── the flash and the score: every success four ways at once (juice.js), the streak counted and shown ───────── */
  const SCo = o.score;
  let streakShown = -1;
  function chipSync(pop) {
    uiMount(); const n = SCo && typeof SCo.streak === 'function' ? SCo.streak() : 0; const best = M ? M.streak(n) : n;
    if (n !== streakShown) { streakShown = n; UI.chip.querySelector('span').textContent = String(n); UI.chip.classList.toggle('hot', n >= 3); if (pop) { UI.chip.classList.add('pop'); setTimeout(() => UI.chip.classList.remove('pop'), 160); } }
    UI.chip.querySelector('small').textContent = best >= 3 ? `שיא ${best}` : '';
    if (pop && n === 3) { UI.qetz.classList.add('on'); setTimeout(() => UI.qetz.classList.remove('on'), 900); }
  }
  /** one act's answer: grade 'gold' | 'good' | 'ok'; at: the world point; text: a word (else the points alone); craft: the trade */
  function hit(at, grade, o2 = {}) {
    const J = o.juice && o.juice();
    const P = grade === 'gold';
    if (J) J.hit(o2.kind || 'craft', { at, text: o2.text != null ? o2.text : '', perfect: P, act: grade, grade: P ? 'perfect' : grade === 'good' ? 'good' : 'soft', quality: P ? 1 : grade === 'good' ? 0.8 : 0.5, craft: o2.craft || 'חוצבים', dust: o2.dust, lift: o2.lift });   // ── h134 ── (dust, lift: an act's close-up scale) ── /h134 ──
    else if (SCo) { SCo.add(SCo.grade(grade), 'act'); }
    chipSync(true);
  }
  /** a result in the world without points (a miss, a chip): the dust and a word, never red */
  function word(at, text) { const J = o.juice && o.juice(); if (J) J.hit('craft', { at, text, perfect: false, grade: 'soft', quality: 0.4, pts: 0 }); }
  function bonus(n, why, label) { try { if (o.bonus) o.bonus(n, why, label); } catch (e) { /* */ } }

  /** ── h115 ── (ירון 10.11: "משחקון ששוחק מושלם שיקפוץ לו פידבק דופמין ממלא מסך כזה ... בכל משחקון") the whole screen golden: the
   *  word, three stars, what was perfect; fanfare and buzz; a tap or 2.8 s closes it. Its rule is the act's own perfect flag (else
   *  three stars with every grade gold, q of 1) ── /h115 ── */
  // ── build 132 ── (each work's own success word: res.word at its end, or — in a pack that sets wordScreen (stage 09) — the act's X.perfect(word); 'מושלם!' otherwise, so the older stages are unchanged) ── /build 132 ──
  let actWord = null;
  function perfectScreen(sub, word) {
    return new Promise((res) => {
      uiMount();
      const el = document.createElement('div'); el.className = 'h109-ui h109-pf';
      let dots = ''; for (let i = 0; i < 30; i++) { const a = (i / 30) * Math.PI * 2 + Math.random() * 0.2, r = 30 + Math.random() * 40; dots += `<u style="--dx:${(Math.cos(a) * r).toFixed(1)}vmax;--dy:${(Math.sin(a) * r).toFixed(1)}vmax;animation-delay:${(Math.random() * 0.4).toFixed(2)}s"></u>`; }
      el.innerHTML = `<div class="r"></div>${dots}<b>${word || 'מושלם!'}</b><i>★★★</i>${sub ? `<span>${sub}</span>` : ''}`;
      document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('on'));
      try { if (o.sfx && o.sfx.play) o.sfx.play(typeof o.sfx.has === 'function' && o.sfx.has('levelUp') ? 'levelUp' : 'fanfare', { level: 5 }); } catch (e) { /* */ }
      try { if (o.haptic) o.haptic([30, 50, 30, 50, 80]); } catch (e) { /* */ }
      let done = false; const close = () => { if (done) return; done = true; el.classList.remove('on'); setTimeout(() => el.remove(), 300); res(); };
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (performance.now() - t0 > 700) close(); });
      const t0 = performance.now(); setTimeout(close, 2800);
      emit('h109perfectScreen', { sub, word: word || 'מושלם!' }); log('perfect screen', sub, word || 'מושלם!');
    });
  }

  /* ───────── the mission marker: a tall stake with a red cloth on the hill (the old markers and the compass point to it) ───────── */
  let PROPS = null;
  function props() { if (!PROPS) PROPS = createProps({ THREE, scene, ground, stages: S0 }); return PROPS; }

  // ── h114 ── (a work's stand asked while another is open: the level it will play at is its own, not the open one's) ── /h114 ──
  let lvM = null;
  function standOf(m) { const A = ACTS[m.k]; if (!A || !A.stand) return null; lvM = m; try { return A.stand(m, X); } finally { lvM = null; } }
  // ── h114 ── rule 54 (ירון 9.11: "שאני אבחר לאן ללכת ומה לעשות מתי שבא לי"): a pack whose model has open() lets him choose. Every open
  // work has its stake on the hill; he walks to one (9 amot) and it is his, the crews set it up, the magnet brings him to its stand
  // and the act begins. Walking away from it (14 amot) gives it back. The compass and the markers point to the nearest ones. ── /h114 ──
  const FREE = () => REP.on || !!(M && M.open);   // ── h151 ── (the return visits are free) ── /h151 ──
  let OPEN = [], fwT = 0, fwLine = null, byWalk = false;
  // ── h132 ── (ירון's rule, build 132: return visits IN THE WORLD — a pack that says visits (stage 09 only) keeps its stations open after
  // the stage's end card: each offers its own next level (M.open() after round 1), the work plays from its own pre-state and the world
  // is the built one again after it. VIS.on: the visits are open (the stage's close is not run again)) ── /h132 ──
  const VIS = { on: false };
  // ── h151 ── build 151 (one world; ירון 3.12, the card: "קודם רמה, אחר כך המשך"): RETURN VISITS FOR EVERY STAGE. A finished stage opens
  // again in the world (replays()): each of its minigames once, at its own saved level (B, C), from a pre-state of its own — a scratch
  // model of the stage driven to that work as its link page drives it — while the world stays the built one (the real model draws it).
  // Nothing new is built (the spec's kind 1); the points are the act's and the stars' as always; the level rises after three three-star
  // visits in a row (as jobs.js); the levels are saved in G.ramot['<pack key>:<kind>'] = { lv, s3, n } (spec §9). Stage 09's own visits
  // (PK.visits) stay its own. ── /h151 ──
  const REP = { on: false, real: null, sc: {}, by: {}, kinds: [], done: new Set(), ending: false };
  function repKinds() { const ks = []; for (const m of PLAN) if (!ks.includes(m.k) && PLAN.filter((q) => q.k === m.k).length >= 2) ks.push(m.k); return ks; }
  function repRec(k) {
    const g = G(); const T = g.ramot || (g.ramot = {}); const key = PK.key + ':' + k;
    if (!T[key]) { let lv = 1; try { const st = (REP.real && REP.real.st) || {}; lv = (st.lv && st.lv[k]) || (st.s0 && st.s0.lv && st.s0.lv[k]) || (REP.real && REP.real.lvOf ? REP.real.lvOf(k) : 0) || repPlayed(k) || 1; } catch (e) { /* */ } T[key] = { lv: Math.max(1, Math.min(3, lv | 0 || 1)), s3: 0, n: 0 }; }
    if (!T[key].t) { try { const A = ACTS[k]; if (A && A.title) T[key].t = String(A.title); } catch (e) { /* */ } }   // rule 67 (ChatGPT 3.12): the list names each minigame's level
    return T[key];
  }
  // rule 67 (ChatGPT 3.12): a model with no level table (stage 03's create3 has levelOf(m) only) opens at the highest level the child
  // finished in the building, not at א
  function repPlayed(k) {
    const R = REP.real; if (!R) return 0; let best = 0;
    const done = (id) => { try { return R.isDone ? R.isDone(id) : !!(R.st && Array.isArray(R.st.done) && R.st.done.includes(id)); } catch (e) { return false; } };
    for (const m of PLAN) if (m.k === k && done(m.id)) { let l = 0; try { l = R.levelOf ? R.levelOf(m) : m.lv; } catch (e) { l = m.lv; } best = Math.max(best, l | 0); }
    return Math.min(3, best);
  }
  function repPlan(k) { const lv = repRec(k).lv; const L = PLAN.filter((m) => m.k === k); return L.find((m) => (m.lv | 0) === lv) || L[L.length - 1] || null; }
  function repScratch(m0) {
    if (REP.sc[m0.id]) return REP.sc[m0.id];
    const sc = PK.create(null);
    try { if (sc.st && 'intro' in sc.st) sc.st.intro = 1; } catch (e) { /* */ }
    try { if (sc.autoTo) sc.autoTo((q) => q.id === m0.id); else for (let i = 0; i < 400 && sc.mission && sc.mission() && sc.mission().id !== m0.id; i++) sc.done({ stars: 2 }); } catch (e) { console.warn('[h151] scratch', m0.id, e && e.message); }
    try { if (PK.workSeed) PK.workSeed(sc, m0.id); } catch (e) { /* */ }
    try { const cur = sc.mission && sc.mission(); if (!cur || (cur.id !== m0.id && String(cur.id).split('@')[0] !== m0.id)) sc.pick && sc.pick(m0.id); } catch (e) { /* */ }
    REP.sc[m0.id] = sc; return sc;
  }
  function repOpen() {
    const L = [];
    for (const k of REP.kinds) {
      if (REP.done.has(k)) continue;
      const m0 = repPlan(k); if (!m0 || !ACTS[k]) continue;
      const sc = repScratch(m0); let mm = null; try { mm = sc.mission ? sc.mission() : null; } catch (e) { mm = null; }
      if (!mm) { log('replay: no work for', k, m0.id); continue; }
      mm = { ...mm, lv: repRec(k).lv }; const prev = M; let sp = null; M = sc; try { sp = standOf(mm); } catch (e) { sp = null; } finally { M = prev; }
      if (sp) { REP.by[mm.id] = sc; L.push({ m: mm, sp }); } else log('replay: no stand for', mm.id);
    }
    return L;
  }
  function repChamp() { const ks = repKinds(); return ks.length > 0 && ks.every((k) => repRec(k).lv >= 3); }
  function repNext(k) { const R = repRec(k); if (R.lv >= 3) return 'הרמה הגבוהה'; const h = Array.isArray(R.h) ? R.h : []; const box = [...h.map((x) => (x ? '★' : '▫')), ...Array(Math.max(0, 4 - h.length)).fill('·')].join(''); return `${box} · ★★★ ב־3 מתוך 4 → רמה ${'אבג'[R.lv]}`; }   // rule 67 r2 (ChatGPT): the last four visits as four boxes
  function repEnd(m, stars) {
    const R = repRec(m.k); R.n++; let up = false; REP.done.add(m.k);
    // rule 67 (Gemini 3.12): a miss no longer wipes the run: 3 three-star visits out of the last 4 lift the level
    const h = (Array.isArray(R.h) ? R.h : []).concat(stars >= 3 ? 1 : 0).slice(-4); R.h = h; R.s3 = h.reduce((a, b) => a + b, 0);
    if (R.s3 >= 3 && R.lv < 3) { R.lv++; R.h = []; R.s3 = 0; up = true; }
    if (up && repChamp()) { const g = G(); (g.ramotChamp || (g.ramotChamp = {}))[PK.key] = 1; REP.champNow = true; }
    REP.sc = {}; REP.by = {}; M = REP.real; mission = null;
    save(); log('replay end', m.id, 'stars', stars, 'lv', R.lv, up ? 'UP' : '');
    return up;
  }
  // ── /h151 ──
  const lvTag = (m) => (((VIS.on && PK.visits) || REP.on) && m && m.lv ? ` · רמה ${'אבג'[(m.lv | 0) - 1] || m.lv}` + (REP.on && m.k ? ` · ${repNext(m.k)}` : '') : '');   // ── h151 ── (the return visits too) ── /h151 ──
  const mkAt = (sp) => ({ x: sp.mx != null ? sp.mx : sp.x, z: sp.mz != null ? sp.mz : sp.z });
  function openList() {
    if (REP.on && REP.kinds.length && REP.kinds.every((k) => REP.done.has(k))) {   // rule 67 (ChatGPT 3.12): every minigame once per visit; then the visit ends
      OPEN = []; props().markers([]);
      if (!REP.ending) { REP.ending = true; try { const left = REP.kinds.filter((k) => repRec(k).lv < 3).length; if (SCo && SCo.add) SCo.add(40, 'visit'); const J = o.juice && o.juice(); if (J && J.big) J.big('course', { title: 'הביקור הושלם! +40', sub: left ? `${PK.name || ''} · לחותם שלמות: עוד ${left} משחקונים לרמה ג` : `${PK.name || ''} · חותם שלמות ✓` }); } catch (e) { /* */ }   /* rule 67 r2 (Gemini): the visit's own reward and the next goal */ log('replay visit done'); setTimeout(() => { try { if (o.replayEnd) o.replayEnd(); } catch (e) { /* */ } }, 2200); }
      return;
    }
    if (REP.on) { OPEN = repOpen(); props().markers(OPEN.map((q) => mkAt(q.sp))); return; }   // ── h151 ── ── /h151 ──
    OPEN = M.open().map((m) => { if (m.free && ACTS.__ensure) { try { ACTS.__ensure(m, X); } catch (e) { /* */ } } return { m, sp: standOf(m) }; }).filter((q) => q.sp);
    // ── h116 ── the stakes: every plan work, and the six free works nearest him (the free ones are many: rock cells, quarters) ── /h116 ──
    const h = heroAt(), fr = OPEN.filter((q) => q.m.free);
    if (h && Number.isFinite(h.x)) fr.sort((a, b) => Math.hypot(h.x - a.sp.x, h.z - a.sp.z) - Math.hypot(h.x - b.sp.x, h.z - b.sp.z));
    props().markers(OPEN.filter((q) => !q.m.free).concat(fr.slice(0, 6)).map((q) => mkAt(q.sp)));
  }
  function nearestOpen(planOnly) {
    const h = heroAt(); if (!h || !Number.isFinite(h.x) || !OPEN.length) return null;
    let best = null, bd = 1e9; for (const q of OPEN) { if (planOnly && q.m.free) continue; const d = Math.hypot(h.x - q.sp.x, h.z - q.sp.z); if (d < bd) { bd = d; best = q; } }
    // ── h131 ── (a pack that says byPlan — stage 08, its spec: the pit is part 1, the frame part 2, in free order — has the compass and
    // goTo name the open work first in its plan, not the nearest; the player still walks to any of them) ── /h131 ──
    if (planOnly && PK.byPlan) { let first = null; for (const q of OPEN) if (!q.m.free && (!first || (q.m.n | 0) < (first.m.n | 0))) first = q; if (first) { best = first; bd = Math.hypot(h.x - first.sp.x, h.z - first.sp.z); } }
    return best ? { ...best, d: bd } : null;
  }
  function pickNow(m, walked) {
    if (REP.on) { const sc = REP.by[m.id]; if (!sc) return false; M = sc; mission = m; byWalk = !!walked; tPhase = 0.5; showOne(); return true; }   // ── h151 ── (the scratch model is the act's) ── /h151 ──
    M.pick(m.id); mission = M.mission(); if (!mission) return false;
    byWalk = !!walked; tPhase = 0.5;
    showOne();
    return true;
  }
  function freeWalk(dt) {
    const q = nearestOpen();
    fwT -= dt;
    if (fwT <= 0) {
      fwT = 0.4; const A = q && ACTS[q.m.k];
      const t = q && q.d < 40 && A && A.walkLine ? ((VIS.on || REP.on) ? (A.walkLine(q.m, X) || A.title || '') + lvTag(q.m) : A.walkLine(q.m, X)) : OPEN.length > 1 ? 'בחרו עבודה ולכו אל יתד' : '';   // ── h132 ── (VIS.on: the station's name and its level) ── /h132 ──
      if (t !== fwLine) { fwLine = t; line(t, 0); }
    }
    // ── h116 ── (a free work is picked only at its very stake: walking past the hill's free rocks must not start one) ── /h116 ──
    // ── h132 ── (the visits: he stands at the station he just finished — no work starts under his feet until he has walked a few amot) ── /h132 ──
    if ((VIS.on || REP.on) && VIS.from) { const h = heroAt(); if (h && Number.isFinite(h.x) && Math.hypot(h.x - VIS.from.x, h.z - VIS.from.z) > 4) VIS.from = null; else return; }
    if ((VIS.on || REP.on) && VIS.lastK) { if (q && q.m.k === VIS.lastK && q.d < 9.5) return; VIS.lastK = null; }   // ── h132 ── (walking away from the station he just finished: its next level is not started under him) ── /h132 ──
    if (q && q.d < (q.m.free ? 3.5 : 9) && tPhase > 0.4) pickNow(q.m, true);
  }
  function showOne() {
    const sp = standOf(mission);
    props().marker(sp ? mkAt(sp) : null);
    const A = ACTS[mission.k];
    { const nt = REP.on ? lvNote(PK.key, mission.k, mission.lv) : ''; line(nt ? `${(A && A.title) || ''} · רמה ${'אבג'[(mission.lv | 0) - 1] || ''} · מה חדש: ${nt}` : (VIS.on || REP.on) ? ((A && ((A.walkLine && A.walkLine(mission, X)) || A.title)) || '') + lvTag(mission) : A && A.walkLine ? A.walkLine(mission, X) : 'לכו אל היתד האדומה', 0); } fwLine = null;   // ── h151 ── (a return visit: the level's new challenge first) ── /h151 ──   // ── h132 ── (VIS.on: the station's name and its level) ── /h132 ──
    if (A && A.prepare) call(A.prepare, mission, X);
    emit('h109mission', { id: mission.id, k: mission.k });
    log('open', mission.id);
    save();
  }
  // ── /h114 ──
  function openMission() {
    if (FREE()) {   // ── h114 ── ── /h114 ──
      if (M.finished() && !VIS.on && !REP.on) { mission = null; finishStage(); return; }   // ── h132 ── (!VIS.on: the visits go on in the world) ── /h132 ──
      // ── h120 ── a free stage's own films (stage 05's opening): PK.before(null, X, M) while no work is picked (packs that say freeFilms)
      if (PK.freeFilms && PK.before && !ONLY && !REP.on && !M.mission()) {
        let p = null; try { p = PK.before(null, X, M); } catch (e) { p = null; }
        if (p && typeof p.then === 'function') { phase = 'film'; tPhase = 0; act = null; props().marker(null); line(''); p.catch(() => {}).then(() => { if (phase === 'act' && act) return; /* ── h129 ── (closing round: as h128's below — an act begun while the free stage's opening film ran (the probes' skip to vaultN) is not dropped by the film's end: dropped, its centering, stone and masons stayed in the arch's picture under a second one) ── /h129 ── */ CAM.on = false; phase = 'walk'; save(); openMission(); }); return; }
      }
      // ── /h120 ──
      if (act) { const a0 = act; act = null; log('act dropped', mission && mission.id); call(a0.end, {}); polarUp(false); }   // ── h129 ── (an act still on is ended, never only forgotten) ── /h129 ──
      mission = M.mission(); phase = 'walk'; tPhase = 0; act = null; OPEN = []; fwLine = null; fwT = 0;
      if (mission) { byWalk = false; showOne(); return; }
      openList();
      emit('h109open', { n: OPEN.length, ids: OPEN.map((q) => q.m.id) });
      log('open', OPEN.map((q) => q.m.id).join(','));
      save();
      return;
    }
    mission = M.mission();
    if (!mission) { finishStage(); return; }
    // ── h111 ── between two levels the pack's own film (stage 02: rain at night, the sun in the morning; Taanit 23a) ── /h111 ──
    if (PK.before && !ONLY) {
      let p = null; try { p = PK.before(mission, X, M); } catch (e) { p = null; }
      if (p && typeof p.then === 'function') {
        phase = 'film'; tPhase = 0; act = null; props().marker(null); line('');
        p.catch(() => {}).then(() => { if (phase === 'act' && act) return; /* ── h128 ── (an act begun meanwhile — a test's teleport to the stand — is not opened again over itself: its men were left in the world) ── /h128 ── */ CAM.on = false; phase = 'walk'; save(); openMission(); });
        return;
      }
    }
    const sp = standOf(mission);
    phase = 'walk'; tPhase = 0; act = null;
    props().marker(sp ? { x: sp.mx != null ? sp.mx : sp.x, z: sp.mz != null ? sp.mz : sp.z } : null);
    const A = ACTS[mission.k];
    line(A && A.walkLine ? A.walkLine(mission, X) : 'לכו אל היתד האדומה', 0);
    // the crews take what the kohen does not: the sector's other rocks, the rest of the rope (the acts' prepare())
    if (A && A.prepare) call(A.prepare, mission, X);
    emit('h109mission', { id: mission.id, k: mission.k });
    log('open', mission.id);
    save();
  }
  /** the director's marks for twin.js (its bubble, its edge arrow, its compass): the open mission while he walks */
  const MK = [{ job: 'h109', icon: PK.icon || '⛏', label: '', site: PK.id, x: 0, y: 0, z: 0 }];
  const NOMK = [];
  const MKF = [0, 1, 2, 3].map(() => ({ job: '', icon: '', label: '', site: PK.id, x: 0, y: 0, z: 0 }));
  const MKL = [];
  function marks() {
    if (owns() && phase === 'walk' && !mission && FREE()) {   // ── h114 ── (the four nearest open works) ── /h114 ──
      const h = heroAt(); MKL.length = 0; if (!h || !OPEN.length) return NOMK;
      const all = OPEN.map((q) => ({ q, d: Math.hypot(h.x - q.sp.x, h.z - q.sp.z) })).sort((a, b) => (PK.byPlan && !a.q.m.free && !b.q.m.free ? (a.q.m.n | 0) - (b.q.m.n | 0) : a.d - b.d)), L = all.slice(0, 4);   // ── h131 ── (byPlan: the compass's first is the plan's first open work) ── /h131 ──
      // ── h116 ── a plan work is always among the four (the free ones never hide the way on) ── /h116 ──
      if (!L.some((e) => !e.q.m.free)) { const p0 = all.find((e) => !e.q.m.free); if (p0) L[L.length - 1] = p0; }
      L.forEach(({ q }, i) => { const A = ACTS[q.m.k], m = MKF[i], p = mkAt(q.sp); m.job = 'h109' + q.m.id; m.icon = (A && A.icon) || PK.icon || '⛏'; m.label = ((A && A.title) || '') + (q.m.free ? ' · רשות' : q.m.s != null ? ` · ${q.m.s + 1}` : '') + lvTag(q.m); m.x = p.x; m.z = p.z; m.y = ground(p.x, p.z) + 5; MKL.push(m); });
      return MKL;
    }
    if (!owns() || phase !== 'walk' || !mission) return NOMK;
    const sp = standOf(mission); if (!sp) return NOMK;
    const A = ACTS[mission.k], m = MK[0];
    m.icon = (A && A.icon) || PK.icon || '⛏'; m.label = (A && A.title) || ''; m.x = sp.mx != null ? sp.mx : sp.x; m.z = sp.mz != null ? sp.mz : sp.z; m.y = ground(m.x, m.z) + 5;
    return MK;
  }
  const GOAL = { x: 0, y: 0, z: 0, icon: PK.icon || '⛏' };
  function goal() { const L = marks(); if (!L.length) return null; GOAL.x = L[0].x; GOAL.y = L[0].y; GOAL.z = L[0].z; GOAL.icon = L[0].icon; return GOAL; }
  /** the compass: he is brought to the open mission's stand */
  function goTo() {
    if (!mission && phase === 'walk' && FREE()) { const q = nearestOpen(true) || nearestOpen(); if (!q || !pickNow(q.m, false)) return false; }   // ── h114 ── (the compass: the nearest open work is his) ── /h114 ──
    if (!mission || phase !== 'walk') return false; const sp = standOf(mission); if (!sp) return false;
    flyTo(sp);   // ── h115 ── ── /h115 ──
    try { hero.dash({ x: sp.x, z: sp.z, face: sp.face }); } catch (e) { return false; } return true; }
  /** ── h115 ── (brief §camera: "going to a far work is one continuous flight of the camera over the world, never a cut") far away
   *  (over 60 amot) the camera rises from where it is over the way, crosses high and comes down behind the stand; the kohen is there
   *  when it lands (his own dash), the follow camera takes him again. ── /h115 ── */
  let FLY = null;
  function flyTo(sp) {
    const h = heroAt(); if (!h || !Number.isFinite(h.x)) return;
    const d = Math.hypot(sp.x - h.x, sp.z - h.z); if (d < 60) return;
    view.camNow(cq);
    const mx = (h.x + sp.x) / 2, mz = (h.z + sp.z) / 2, gy = ground(sp.x, sp.z), up = clamp(d * 0.45, 60, 180);
    const ux = (sp.x - h.x) / d, uz = (sp.z - h.z) / d, back = 22;
    FLY = { t: 0, legs: [
      { at: 0, p: [mx - ux * d * 0.35, Math.max(cq.py, gy) + up, mz - uz * d * 0.35], t: [mx + ux * d * 0.2, gy, mz + uz * d * 0.2], dur: 1.2 },
      { at: 1.2, p: [sp.x - ux * back, gy + 14, sp.z - uz * back], t: [sp.x, gy + 1.5, sp.z], dur: 1.3 },
    ], end: 2.7, i: 0 };
    log('fly', Math.round(d)); emit('h109fly', { d: Math.round(d) });
  }
  function flyFrame(dt) {
    if (!FLY) return;
    FLY.t += dt;
    while (FLY.i < FLY.legs.length && FLY.t >= FLY.legs[FLY.i].at) { const L = FLY.legs[FLY.i++]; shot(L.p, L.t, L.dur); }
    camStep(dt);
    if (FLY.t >= FLY.end || phase === 'act') { FLY = null; if (phase !== 'act') CAM.on = false; }
  }

  // ── h120 ── rule 64 (the owner on approving stage 05: "דופמין מהיר לביצוע מושלם"): every perfect step answers in its own frame:
  // a gold flash on the thing itself (or a gold glint at the point), a ting that climbs with the act's run of quick hits (8 steps
  // at most), the word popping from the place, the streak chip pulsing and a 15 ms buzz. One a quarter second at most (later ones
  // only ting); it never blocks, never opens a card and adds no points.
  const QK = { run: 0, last: -1e9, css: false, tex: null };
  function quickCss() {
    if (QK.css) return; QK.css = true; const st = document.createElement('style');
    st.textContent = `.h120-qk{transform:translate(-50%,-50%) scale(.6);font:900 34px/1 Heebo,system-ui;color:#FFD86A;-webkit-text-stroke:2px #4A2A00;paint-order:stroke fill;text-shadow:0 2px 8px #000a;white-space:nowrap;z-index:61;animation:h120qk .6s ease-out forwards}
@keyframes h120qk{0%{transform:translate(-50%,-50%) scale(.6);opacity:0}25%{transform:translate(-50%,-60%) scale(1.15);opacity:1}45%{transform:translate(-50%,-65%) scale(1)}80%{opacity:1}100%{transform:translate(-50%,calc(-50% - 40px)) scale(1);opacity:0}}`;
    document.head.appendChild(st);
  }
  function quickFlash(mesh, at) {
    const t0 = performance.now(), D = 220, gold = new THREE.Color('#FFD86A');
    if (mesh) {
      const L = []; mesh.traverse((m) => { if (m.isMesh && m.material && !Array.isArray(m.material) && m.material.emissive) { const o0 = m.material, c = o0.clone(); c.emissive = gold.clone(); c.emissiveIntensity = 1; m.material = c; L.push([m, o0, c]); } });
      if (!L.length) return quickFlash(null, at);
      const step = () => { const k = (performance.now() - t0) / D; if (k >= 1) { for (const [m, o0, c] of L) { if (m.material === c) m.material = o0; c.dispose(); } return; } for (const [, , c] of L) c.emissiveIntensity = 1 - k * k; requestAnimationFrame(step); };
      requestAnimationFrame(step); return;
    }
    if (!at || at.sx != null) return;   // ── h128 ── (a screen point: no glint in the world's scene) ── /h128 ──
    if (!QK.tex) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.35, 'rgba(255,216,106,.8)'); gr.addColorStop(1, 'rgba(255,216,106,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); QK.tex = new THREE.CanvasTexture(cv); }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: QK.tex, color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true }));
    sp.position.set(at.x, at.y, at.z); sp.renderOrder = 999; scene.add(sp);
    const step = () => { const k = (performance.now() - t0) / D; if (k >= 1) { scene.remove(sp); sp.material.dispose(); return; } const s = 1.2 + k * 2.2; sp.scale.set(s, s, 1); sp.material.opacity = 1 - k; requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  // ── b131 ── (the look round 3b, D1: the combo words sat on the carriers and the crew — a word goes to the nearest place on the screen
  //  where it covers no man, nor the goal pill at the top nor the line at the bottom; where there is none it stays) ── /b131 ──
  function wordClear(q, text, avoid) {
    const W = innerWidth, Hh = innerHeight, ww = Math.max(90, text.length * 19), hh = 46, B = avoid ? [avoid] : [];   // ── h132 ── (avoid: a box kept clear too — the points' own number) ── /h132 ── ── tzevet-5: a line break (R16) ──
        let L = []; try { const fg = figGate(); L = fg && fg.figures ? fg.figures() : []; } catch (e) { L = []; }
    for (const a of L) { if (!a || !a.alive || a.gateOff || !Number.isFinite(a.x)) continue; const p0 = scr(a.x, a.y || 0, a.z), p1 = scr(a.x, (a.y || 0) + 3.9 * (a.s || 1.1) / 1.1, a.z); if (!p0 || !p1 || (p0.on === false && p1.on === false)) continue; const hw = Math.max(12, Math.abs(p0.y - p1.y) * 0.17); B.push({ x0: Math.min(p0.x, p1.x) - hw, x1: Math.max(p0.x, p1.x) + hw, y0: Math.min(p0.y, p1.y), y1: Math.max(p0.y, p1.y) }); }
    try { const ex = act && act.figs ? act.figs() : []; for (const f of ex || []) { const p0 = scr(f.x, f.y, f.z), p1 = scr(f.x, f.y + (f.h || 3), f.z); const hw = Math.max(12, Math.abs(p0.y - p1.y) * 0.2); B.push({ x0: Math.min(p0.x, p1.x) - hw, x1: Math.max(p0.x, p1.x) + hw, y0: Math.min(p0.y, p1.y), y1: Math.max(p0.y, p1.y) }); } } catch (e) { /* (an act's own figures, when it has them) */ }
    const free = (x, y) => { const r = { x0: x - ww / 2, x1: x + ww / 2, y0: y - hh / 2 - 46, y1: y + hh / 2 }; if (r.x0 < 8 || r.x1 > W - 8 || r.y0 < 112 || r.y1 > Hh - 72) return false; return B.every((b) => r.x1 < b.x0 || r.x0 > b.x1 || r.y1 < b.y0 || r.y0 > b.y1); };
    if (free(q.x, q.y)) return q;
    let best = null;
    for (let dy = -240; dy <= 240; dy += 40) for (let dx = -360; dx <= 360; dx += 60) { const d = Math.hypot(dx, dy * 1.3); if (best && d >= best.d) continue; if (free(q.x + dx, q.y + dy)) best = { d, x: q.x + dx, y: q.y + dy }; }
    return best || q;
  }
  function quick(at, text, mesh) {
    QK.run = Math.min(8, QK.run + 1);
    try { if (o.sfx && o.sfx.play) o.sfx.play('perfect', { combo: QK.run - 1 }); } catch (e) { /* */ }
    const now = performance.now(); if (now - QK.last < 250) { emit('h109quick', { text, n: QK.run, only: 'ting' }); return; }
    QK.last = now;
    try { quickFlash(mesh || null, at); } catch (e) { /* */ }
    uiMount(); quickCss();
    const q = at ? (at.sx != null ? { x: at.sx, y: at.sy } : scr(at.x, at.y, at.z)) : { x: innerWidth / 2, y: innerHeight * 0.4 };   // ── h128 ── (at.sx: a screen point) ── /h128 ──
    // ── h132 ── (at.sep: the word sits above the points' number of the same spot, never on it — the number and its rise kept clear) ── /h132 ──
    if (at && at.sep && at.sx == null && q && Number.isFinite(q.x)) { const qn = scr(at.x, at.y + 1.6, at.z); if (qn && Number.isFinite(qn.y)) { const ny = qn.y - 24; at = { avoid: { x0: qn.x - 80, x1: qn.x + 80, y0: ny - 84, y1: ny + 28 } }; q.x = qn.x; q.y = ny - 124; } else { at = { avoid: { x0: q.x - 70, x1: q.x + 70, y0: q.y - 72, y1: q.y + 24 } }; q.y -= 120; } }   /* ── h132 ── (review P6: the number stands where the juice puts it — 1.6 over the spot, 24 px up — and rises 40 px: the box kept clear is that, and the word a gap above it) ── /h132 ── */
    try { const q2 = wordClear(q, (text || 'מושלם!') + (QK.run >= 2 ? ` ×${QK.run}` : ''), at && at.avoid); q.x = q2.x; q.y = q2.y; } catch (e) { /* (where it was) */ }   // ── b131 ── (D1: a word never on a man) ── /b131 ──
    const el = document.createElement('div'); el.className = 'h109-ui h120-qk'; el.textContent = (text || 'מושלם!') + (QK.run >= 2 ? ` ×${QK.run}` : '');
    el.style.left = q.x + 'px'; el.style.top = q.y + 'px'; document.body.appendChild(el); setTimeout(() => el.remove(), 640);
    try { UI.chip.classList.add('pop'); setTimeout(() => UI.chip && UI.chip.classList.remove('pop'), 160); } catch (e) { /* */ }
    try { if (o.haptic) o.haptic(15); } catch (e) { /* */ }
    emit('h109quick', { text: text || 'מושלם!', n: QK.run }); log('quick', text || 'מושלם!', QK.run);
  }
  // ── /h120 ──
  /* ───────── the act ───────── */
  const WAITS = [], KOH = { off: false };
  const TESTHOLD = { on: false };   // ── h129 ── (_hold) ── /h129 ──
  // ── build 130 ── the world controls force every camera to look down past maxPolarAngle (1.46: 6.3° at least) — a level eye far from
  // its aim was lifted by them each frame. An act's level views raise the limit for their time; it comes back when they end, and on
  // every end of the act (the view's own end, a cancel, a drop) ── /build 130 ──
  let polarSaved = null;
  function polarUp(on) { try { if (!view.polar) return; if (on) { if (polarSaved == null) polarSaved = view.polar(); view.polar(1.8); } else if (polarSaved != null) { view.polar(polarSaved); polarSaved = null; } } catch (e) { /* */ } }
  const X = {
    // ── h128 ── (brief §0.6: before a two-thumb moment the act lifts the camera a little by itself, inside the play zone; 0 lets it down;
    // a tap that returns the camera, a drag or a pinch of his own ends it) ── /h128 ──
    polarUp: (on) => polarUp(on),   // ── build 130 ── (a level eye for an act's fixed views: the world controls' polar limit, saved and restored) ── /build 130 ──
    lookZero: () => { if (LOOK.drag || LOOK.pinch) return false; lookReset(); return true; },   // ── build 130 ── (an act's own fixed eye — the gallery's views from below: the look and its sight rule off at once) ── /build 130 ──
    lookHome: () => { if (LOOK.drag || LOOK.pinch) return false; if (LOOK.u > 0.02 || Math.abs(LOOK.yaw) > 0.03) { LOOK.auto = null; LOOK.back = 0.45; return true; } return false; },   // ── h129 ── (G16: an act's tap where nothing is brings a lifted look home, as a tap does out of the play zone) ── /h129 ──
    lookLift: (u) => { const v = Math.max(0, Math.min(0.45, +u || 0)); if (!v && LOOK.auto == null) return; LOOK.auto = v; },
    // ── h128 ── (part 3, the sea: an act that draws its own scene reads the right thumb's look — u, yaw, the overview — to move its own
    // camera; its words and losses may stand at a screen point { sx, sy } of its own camera) ── /h128 ──
    lookNow: () => ({ u: LOOK.u, yaw: LOOK.yaw, ov: OV.on, play: zone5(LOOK.u, LOOK.yaw) === 'play' }),
    THREE, scene, camera, view, stages: S0, hero, ground, heroAt, shot, track, workShot, rayAt, scr, line, hand, meter, count, hit, word, bonus,
    get props() { return props(); }, get M() { return M; }, get mission() { return mission; }, ui, sfx: o.sfx, haptic: o.haptic,
    actors: () => S0.crewActors || null, PLACES, H109,
    beat() { let b = null; try { const Mu = globalThis.__BH_MUSIC; b = Mu && typeof Mu.beat === 'function' ? Mu.beat() : null; } catch (e) { b = null; } return b && b.period > 0.2 && Number.isFinite(+b.toNext) ? b : null; },
    play(name, opt) { try { if (o.sfx && o.sfx.play) o.sfx.play(name, opt); } catch (e) { /* */ } },
    shake(t = 0.15, a = 0.3) { try { S0.twinShake(t, a); } catch (e) { /* */ } },
    dust(x, y, z, n = 10, s = 4) { try { S0.dustBurst(x, y, z, n, s, s, 1.5); } catch (e) { /* */ } },
    sparks(x, y, z, n = 10) { try { S0.sparkBurst(x, y, z, n, 5, 6); } catch (e) { /* */ } },
    end: (res) => endAct(res),
    // ── h115 ── (ירון 10.11: the figure out where it has no work, the brief's figure rule) the kohen hidden for this act; back at its end ── /h115 ──
    hands(fn) { try { if (S0.hero.hands) S0.hero.hands(BAMAI ? fn : null); globalThis.__YAD9 = !!(BAMAI && fn); } catch (e) { /* */ } },   // ── bamai-2 ── (fn() → { R, L, axis, look, stay }: his hands on the thing; let go at the act's end)
    kohen(v) { KOH.off = !v; try { S0.hero.show(!!v); } catch (e) { /* */ } },
    // ── h114 ── (ירון 9.11: an exact stop "צריך להיות תגובה מרגשת כמו 'הסתת רמה 4' — זה דופמין מדויק") the perfect moment: the level-up's
    // own stamp, fanfare and buzz, a fountain of sparks where it happened and a short shake ── /h114 ──
    perfect(text, at) {
      if (text) actWord = text;   // ── build 132 ── ── /build 132 ──
      try { if (ui && ui.stamp) ui.stamp(text, { ms: 1600 }); } catch (e) { /* */ }
      try { if (o.sfx && o.sfx.play) o.sfx.play(typeof o.sfx.has === 'function' && o.sfx.has('levelUp') ? 'levelUp' : 'fanfare', { level: 4 }); } catch (e) { /* */ }
      try { if (o.haptic) o.haptic([20, 40, 30]); } catch (e) { /* */ }
      if (at) { try { S0.sparkBurst(at.x, at.y, at.z, 34, 7, 9); S0.sparkBurst(at.x, at.y + 1.2, at.z, 18, 4, 6); } catch (e) { /* */ } }
      try { S0.twinShake(0.22, 0.35); } catch (e) { /* */ }
      emit('h109perfect', { text });
    },
    // ── h111 ── a film's beat in the world's time (as the camera eases), not the wall clock's: on a slow frame the shot still lands ── /h111 ──
    wait: (secs) => new Promise((r) => WAITS.push({ t: secs, r })),
    level: () => { const m = lvM || mission; return m ? M.levelOf(m) : 1; },   // ── h114 ── ── /h114 ──
    loss: (n, at, label, stones, res) => loss(n, at, label, stones, res),   // ── h113 ── (res: 'cedar' for a board or a leaf) ── /h113 ──   // ── h111 ── real damage costs points (the owner 8.11) ── /h111 ──
    save: () => save(),
    acting: () => phase === 'act' && !!act,   // ── h129 ── (closing round: a film that runs on while an act has begun — a test's skip — gives the act its camera) ── /h129 ──
    get pack() { return PK; },
    quick: (at, text, mesh) => quick(at, text, mesh),   // ── h120 ── ── /h120 ──
    perfectScreen: (sub, word) => perfectScreen(sub, word),   // ── h120 ── (stage 05's load test: three perfect bays, the full-screen word) ── /h120 ──
  };
  /* ───────── ── h111 ── real damage (spec "הניקוד בהפסד", approved 8.11): a cracked or broken stone −20, a great stone fallen −40;
     stones off the stock; the gold run ends; never under 0 and at most 80 in one mission. A miss without damage costs nothing ── */
  let lossNow = 0;
  function loss(n, at, label = '', stones = 0, res = 'stone') {
    const k = Math.max(0, Math.min(n | 0, 80 - lossNow)); lossNow += k;
    let d = 0; try { if (k && SCo && SCo.sub) d = SCo.sub(k, 'damage').n; else if (SCo && SCo.breakRun) SCo.breakRun(); } catch (e) { /* */ }
    try { const g = G(); if (stones > 0 && g && g.res) g.res[res] = Math.max(0, (g.res[res] || 0) - stones); } catch (e) { /* */ }
    try { if (ui && ui.refresh) ui.refresh(); } catch (e) { /* */ }
    uiMount();
    const q = at ? (at.sx != null ? { x: at.sx, y: at.sy } : scr(at.x, at.y, at.z)) : { x: innerWidth / 2, y: innerHeight * 0.4 };   // ── h128 ── (at.sx: a screen point) ── /h128 ──
    // ── h128 ── (a cut of 0 with words: the damage's words only, no red 0) ── /h128 ──
    const el = document.createElement('div'); el.className = 'h109-ui h109-loss'; el.innerHTML = `${d || !label ? `<b>${d ? '−' + d : '0'}</b>` : ''}${label ? `<span>${label}</span>` : ''}${stones ? `<small>−${stones} ${res === 'cedar' ? (stones === 1 ? 'ארז' : 'ארזים') : stones === 1 ? 'אבן' : 'אבנים'} מהמלאי</small>` : ''}`;
    el.style.left = q.x + 'px'; el.style.top = q.y + 'px'; document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on')); setTimeout(() => el.remove(), 2600);
    try { const tb = document.querySelector('.gm-sc'); if (tb) { tb.classList.add('h109-hurt'); setTimeout(() => tb.classList.remove('h109-hurt'), 700); } } catch (e) { /* */ }
    X.play('crack'); try { if (o.haptic) o.haptic([30, 40, 60]); } catch (e) { /* */ }
    chipSync(false);
    log('loss', n, d, label, stones);
    emit('h109loss', { n: d, stones, label });
    return d;
  }
  // ── /h111 ──
  const MB = { on: false, seen: new Set(), b: null, t: 0 };   // ── mabat ── ── /mabat ──
  function beginAct() {
    const A = ACTS[mission.k]; if (!A) { M.done({ stars: 0 }); openMission(); return; }
    // ── b154 ── (build 154, management wave 2: a building work that takes material from the hill's store — the gate answers; a work
    // whose material is not there does not begin: the mission opens again and the management shows why and the way to get it) ── /b154 ──
    if (o.gate && !REP.on && !ONLY) {
      let gt = null; try { gt = o.gate(mission, PK); } catch (e) { gt = null; }
      if (gt && gt.ok === false) { const m0 = mission; try { M.pick(null); } catch (e) { /* */ } mission = null; byWalk = false; VIS.lastK = m0.k; emit('h109gate', { id: m0.id, k: m0.k, pack: PK.key, ...gt }); openMission(); return; }
    }
    // ── mabat ── (ירון 23.12: understand FROM THE WORLD where the work is and what it builds: the first visit of each kind, a wide look at
    // the site with the place marked in gold, then down to the hands; a tap skips) ── /mabat ──
    if (MB.on) return;
    if (mabatOn() && !REP.on && !MB.seen.has(PK.key + ':' + mission.k)) {
      MB.seen.add(PK.key + ':' + mission.k);
      let sp = null; try { sp = standOf(mission); } catch (e) { sp = null; }
      if (sp && Number.isFinite(sp.x)) {
        MB.on = true; props().marker(null); line(''); log('mabat', mission.id); globalThis.__MABAT = (globalThis.__MABAT || '') + mission.id + ' ';
        let gy = 0; try { const q = ground(sp.x, sp.z); gy = Number.isFinite(q) ? q : (q && Number.isFinite(q.y) ? q.y : 0); } catch (e) { gy = 0; }
        try { MB.b = beacon(THREE, scene, sp.x, gy, sp.z); } catch (e) { MB.b = null; }
        try { view.camNow(cq); const dx = cq.px - cq.tx, dz = cq.pz - cq.tz, L = Math.hypot(dx, dz) || 1, d = 120, el = 0.95; shot([sp.x + (dx / L) * d * Math.cos(el), gy + d * Math.sin(el), sp.z + (dz / L) * d * Math.cos(el)], [sp.x, gy, sp.z], 1.0); } catch (e) { /* */ }
        const go = () => { if (!MB.on) return; MB.on = false; removeEventListener('pointerdown', tap, true); if (film && film.mb) film = null; try { if (MB.b) MB.b.dispose(); } catch (e) { /* */ } MB.b = null; if (mission) beginAct(); };
        const tap = () => go();
        setTimeout(() => { if (MB.on) addEventListener('pointerdown', tap, true); }, 400);
        const secs = (() => { try { const q = String(location.hash).match(/mabatms=(\d+)/); return q ? +q[1] / 1000 : 2.8; } catch (e) { return 2.8; } })();   // (#mabatms=N: a robot's longer look)
        phase = 'film'; tPhase = 0; film = { t: 0, dur: secs, res: go, mb: 1 };   // (the film phase holds the camera on the wide look)
        return;
      }
    }
    props().marker(null);
    phase = 'act'; tPhase = 0; line(''); ptr.down = false; lossNow = 0; actWord = null;
    // ── b131 ── (fix round 1: every act begins with no finger of another's — a finger kept from the last act's pinch map or look (its
    //  lift came after that act ended) made a new touch the half of a pinch, or the look's, and the act never had it) ── /b131 ──
    try { OV.pins.clear(); OV.pin0 = new Map(); LOOK.swallow = null; lookReset(); } catch (e) { /* */ }
    QK.run = 0;   // ── h120 ── ── /h120 ──
    if (act) { const a0 = act; act = null; log('act again', mission.id); call(a0.end, {}); polarUp(false); }   // ── h129 ── (closing round: an act begun again over one still on — the probes' vaultN, the first act after a skip during the stage's opening — left the first one's centering, stone and masons standing in the arch's picture: the old one ends first) ── /h129 ──
    X.hands(null);   // ── bamai-2 ──
    try { act = A.make(mission, X) || {}; } catch (e) { console.warn('[h109] make', mission.id, e && e.message, e && e.stack && e.stack.split('\n')[1]); act = null; phase = 'walk'; M.done({ stars: 1 }); syncMount(false); openMission(); return; }
    act.t = 0;
    // ── h114 ── the act's ground kept clear of the carts and the passing crews (ירון 9.11: an ox cart drove into the paving); a pack's
    // own act may set its own rects in its begin() ── /h114 ──
    try { const sp = standOf(mission), at = act.at ? act.at() : null; if (sp) { const xs = [sp.x, at ? at.x : sp.x], zs = [sp.z, at ? at.z : sp.z]; globalThis.__H109_KEEP = [Math.min(...xs) - 16, Math.min(...zs) - 16, Math.max(...xs) + 16, Math.max(...zs) + 16]; } } catch (e) { /* */ }   // ── bitul 0–2 ── (the fixed crews keep out of the act's ground too: the physics eye saw a man standing in the giant's landing) ── /bitul ──
    try { const sp = standOf(mission), at = act.at ? act.at() : null; if (S0.keepOut && sp) { const xs = [sp.x, at ? at.x : sp.x], zs = [sp.z, at ? at.z : sp.z], m = 16; S0.keepOut([[Math.min(...xs) - m, Math.min(...zs) - m, Math.max(...xs) + m, Math.max(...zs) + m]], { walkOff: true }) /* ── h128 ── (the owner 15.11, "figures only when they are needed": a man whose way runs into the act's ground walks off to a place of his own, no clump at its edge — stage 05's rule for every stage) ── /h128 ── */; } } catch (e) { /* */ }
    // ── h118 ── the Mount's onlookers (crowd.js 'site': the scribe, the overseer, the bread seller) gather round the builder's spot and stand
    // there; inside a minigame only the crews who work are in the picture (rule: side figures build, never stand) ── /h118 ──
    try { if (S0.crowd) S0.crowd.setEnabled(false); } catch (e) { /* */ }
    document.body.classList.add('h109-act');
    // an act whose shot comes close (the letters on the stone) asks for it: the world camera's 35-amot floor gives way while it holds
    try { if (act.close && view.closeCam) view.closeCam(true, 'h109'); } catch (e) { /* */ }
    const g = document.querySelector('.gm'); if (g) g.classList.add('h109-own');
    try { figGate().begin(); } catch (e) { /* */ }   // ── h128 ── (the figures there before the act are the world's) ── /h128 ──
    try { SUM.pts0 = SCo && SCo.get ? SCo.get().total : 0; SUM.lv0 = REP.on ? repRec(mission.k).lv : M.levelOf ? M.levelOf(mission) : 1; } catch (e) { /* */ }   // ── b141 ── (the summary's points: this act's own) ── /b141 ──
    try { kavana(PK, mission); } catch (e) { /* */ }   // ── kavana ── (ירון 23.12: the goal, what you do, the context: a corner card before every work of stages 0–8) ── /kavana ──
    call(act.begin);
    emit('h109act', { id: mission.id, on: true });
    log('act', mission.id, 'lv', M.levelOf(mission));
  }
  let ending = false;
  async function endAct(res = {}) {
    if (!act || ending) return; ending = true; try { kavanaHide(); } catch (e) { /* */ }   // ── kavana ── ── /kavana ──
    if (OV.on) { OV.on = false; OV.free = 0; try { UI.ovb.classList.remove('on'); UI.line.classList.remove('h109-hide'); props().marker(null); if (OV.close && view.closeCam) view.closeCam(true, 'h109'); } catch (e) { /* */ } }   // ── h114 ── ── /h114 ──
    const m = mission, a = act;
    const stars = res.stars != null ? res.stars : starsOf(res.q || 0);
    log('end', m.id, 'stars', stars, res.lost ? 'LOST' : '');
    line(''); hand(null); meter(null); count(null); X.hands(null);
    // the result in the world first (the act's own last beat), then the stars and the work's end points (the old JOB_END)
    const J = o.juice && o.juice();
    const E = endAt(res.at, (() => { try { return a.at ? a.at() : null; } catch (e) { return null; } })()), at = E.world;   // ── h128 ── (B1: the stars at the act's own point; the pull-back at a world point) ── /h128 ──
    // ── h115 ── the perfect game fills the screen first ── /h115 ──
    const perfect = stars >= 3 && !res.lost && (res.perfect != null ? !!res.perfect : (res.q || 0) >= 0.999);
    if (perfect && globalThis.__SLICE_INWORLD) { try { emit('h109perfectScreen', { sub: 'inworld', word: res.word || '' }); } catch (e) { /* */ } }   // ── prusa1 ── (a work inside the living world: its crew cheers in the world, no full-screen word) ── /prusa1 ──
    else if (perfect) { const A0 = ACTS[m.k]; try { await perfectScreen(((A0 && A0.title) || 'המשחקון') + ' · בלי טעות אחת', res.word || (PK && PK.wordScreen ? actWord : null)); } catch (e) { /* */ } }
    if (J && stars > 0) { try { await J.result({ stars, at: E.stars }); } catch (e) { /* */ } }   // ── h128 ── (E.stars) ── /h128 ──
    if (stars > 0) bonus([0, 50, 100, 200][stars], 'job' + stars, `${'★'.repeat(stars)} ${res.lost ? 'הצוות סיים' : stars >= 3 ? 'מהודר' : 'כשר'}`);
    call(a.end, res); polarUp(false);
    try { if (FG) FG.end(); } catch (e) { /* */ }   // ── h128 ── ── /h128 ──
    // ── h129 ── (closing round: a film that names its own men — res.film.own() — shows them alone, as the stage's end film does: the
    // world's figures and the site workers out until it ends) ── /h129 ──
    let filmBack = null;
    if (res.film && typeof res.film.own === 'function') { try { filmBack = filmFigs({ scene, keep: () => (res.film.own() || []).filter(Boolean).map((a) => ({ a })), workers: (fn) => { if (S0.hero && S0.hero.h128Workers) S0.hero.h128Workers(fn); } }); } catch (e) { filmBack = null; } }
    if (res.film && res.film.kohen === false) X.kohen(false); else if (KOH.off) X.kohen(true);   // ── h115 ── ── /h115 ── ── h129 ── (closing round: a film without him — the great vault's ring from the hall — shows him when it ends) ── /h129 ──
    try { if (S0.keepOut) S0.keepOut([]); } catch (e) { /* */ }   // ── h114 ── ── /h114 ──
    globalThis.__H109_KEEP = null;   // ── bitul 0–2 ── ── /bitul ──
    // ── b131 ── (the onlookers come back when the film ends, not before it: the scribe's table stood in the pit's after-film) ── /b131 ──
    phase = 'film'; tPhase = 0; act = null; ending = false;
    M.done({ ...res, stars, loss: lossNow });   // ── h125 ── (the points the act's damage cost — the score's −N — in its result too) ── /h125 ──
    if (KELIM && ACTS.__frame) call(ACTS.__frame, 0.6, X);   // ── tzevet-1 ── (K1-82: the world draws its own copy at once, not at its next half-second tick)
    const repUp = REP.on ? repEnd(m, stars) : false;
    emit('h109end', { id: m.id, k: m.k, stars, lost: !!res.lost, rep: !!REP.on, pack: (PK && PK.key) || '' });   // ── b154 ── (build 154: the management's wave 2 hears every finished work: a shift's crew goes home, a messenger's 'later' comes) ── /b154 ──
    if (REP.on && !repUp) { try { const R = repRec(m.k); const h = heroAt(); if (h && R.lv < 3) word({ x: h.x, y: (h.y || 0) + 2.4, z: h.z }, stars >= 3 ? `★★★ נספר · ${R.s3} מתוך 3 לרמה ${'אבג'[R.lv]}` : `צריך ★★★ כדי שייספר · ${R.s3} מתוך 3`); } catch (e) { /* */ } }   // rule 67 r2 (Gemini): why the count moved, or not   // ── h151 ── (the visit's level; the real model draws the world again) ── /h151 ──
    syncMount(REP.on);
    // a sector closed: its grade on the hill and the pull-back (spec ש7: the hill came down there)
    // ── h111 ── (a pack says what closes a unit: stage 01 a sector, stage 02 a stretch of the wall) ── /h111 ──
    const U = REP.on ? null : PK.unitEnd ? (() => { try { return PK.unitEnd(m, M); } catch (e) { return null; } })() : (m.k === 'pave' && !m.free && M.sectorGrade(m.s) ? { title: `גזרה ${m.s + 1} מתוך 9`, sub: M.sectorGrade(m.s), bonus: `גזרה ${m.s + 1} · ${M.sectorGrade(m.s)}` } : null);
    const sec = U ? U.sub : null;
    if (U) { bonus(U.pts != null ? U.pts : 250 /* ── h146 ── (a pack may name its unit's bonus: stage 02's side, 100) ── /h146 ── */, 'course', U.bonus || U.title); try { if (J) J.big('course', { title: U.title, sub: U.sub }); } catch (e) { /* */ } }
    // ── h129 ── (a pack may compose the pull-back itself: a work inside a building — the instruments chambers under the Israel court,
    // Beit HaMoked's hall — is seen from where it shows, not from 46 amot up and back through the stone) ── /h129 ──
    const PV = PK.pullView ? (() => { try { return PK.pullView(m, M); } catch (e) { return null; } })() : null;
    await pullBack(at, res.film && res.film.secs > 0 ? res.film.secs : sec ? 3.2 : 1.8, (res.film && (res.film.shots || res.film.eye) ? res.film : null) || (PV && Array.isArray(PV.shots) ? PV : null) /* ── b152 ── (a pack's pullView may cut shots too: stage 01's region done, then the region it opened) ── /b152 ── */ || (PV && PV[0] && PV[1] ? { eye: PV[0], aim: PV[1], add: 0.6, ease: 0.01 } : null));   // ── h129 ── (G13: an act may name its film's composed view, res.film { eye, aim, secs } or { shots }; else the pack's pullView) ── /h129 ──
    if (filmBack) { try { filmBack(); } catch (e) { /* */ } }   // ── h129 ── ── /h129 ──
    try { if (S0.crowd) S0.crowd.setEnabled(true); } catch (e) { /* */ }   // ── h118 ── ── /h118 ── ── b131 ── (after the film) ── /b131 ──
    if (res.film && typeof res.film.after === 'function') { try { res.film.after(); } catch (e) { console.warn('[h109] film after', e && e.message); } }
    if (KOH.off) X.kohen(true);   // ── h129 ── ── /h129 ──   // ── h129 ── (closing round: what an act left standing for its film — the court seated, the Levite in the door — goes when the film ends) ── /h129 ──
    if (repUp) { try { if (J && J.big) J.big(REP.champNow ? 'stage' : 'course', REP.champNow ? { title: '🏅 חותם שלמות!', sub: `${PK.name || ''} · כל המשחקונים ברמה ג` } : { title: `עלית לרמה ${'אבג'[repRec(m.k).lv - 1]}!`, sub: (ACTS[m.k] && ACTS[m.k].title) || '' }); } catch (e) { /* */ } REP.champNow = false; }   // ── h151 ── ── /h151 ──
    try { if (J && J.flushUps) J.flushUps('עלית רמה בזכות העבודה המדויקת במשחקון', PK.upStrip ? { strip: true } : undefined); }   /* ── h132 ── (P5: a pack may ask for the strip) ── /h132 ── */ catch (e) { /* */ }   // ── h114 ── ── /h114 ──
    document.body.classList.remove('h109-act'); mataraHide();
    try { if (view.closeCam) view.closeCam(false, 'h109'); } catch (e) { /* */ }
    // ── b141 ── (build 141, nihul v8 §10: the summary after every minigame, after the full-screen perfect and the film; its three buttons) ── /b141 ──
    let sumChoice = null;
    // ── b157 ── (rule 67 r1, ChatGPT: inside a shift no full summary between stations — a small strip, and on to the next; the full one at the shift's end) ── /b157 ──
    const noSum = PK && PK.noSum ? (() => { try { return PK.noSum(m, M, res, stars); } catch (e) { return false; } })() : false;
    if (noSum) sumChoice = 'next';
    else if (o.summary && !globalThis.__B141_NOSUM) { try { sumChoice = await o.summary(sumInfo(m, res, stars, perfect)); } catch (e) { console.warn('[h109] summary', e && e.message); } }
    phase = 'walk';
    if (ONLY) {
      onlyNext();
      if (!M.mission()) { console.info('[h109] only page: all levels done, reload'); line('המשחקון נגמר · מתחילים שוב'); setTimeout(() => { try { localStorage.removeItem(saveKey('bh_beta2'))  /* ── b131 ── ── /b131 ── */; } catch (e) { /* */ } location.reload(); }, 2500); return; }
      syncMount(true);
    }
    if (VIS.on || REP.on) { const h = heroAt(); VIS.from = h && Number.isFinite(h.x) ? { x: h.x, z: h.z } : null; VIS.lastK = m && m.k; }   // ── h132 ── (lastK: the station he just finished is not picked again until he has walked out of its circle) ── /h132 ──
    openMission();
    if (ONLY) setTimeout(() => goTo(), 400);
    else if (sumChoice === 'again') setTimeout(() => goKind(m.k), 250);   // ── b141 ── ── /b141 ──
    else if (sumChoice === 'next') setTimeout(() => goTo(), 250);
    if (sumChoice === 'home' && o.home) { try { o.home(); } catch (e) { /* */ } }
  }
  // ── b141 ── the summary's facts (the base draws it: base141/ui.js) · go to a kind of work (נסה שוב, the home's missions) ── /b141 ──
  const SUM = { pts0: 0, lv0: 1 };
  function sumInfo(m, res, stars, perfect) {
    let lv = 1, wins = 0; if (REP.on) { const R = repRec(m.k); const A = ACTS[m.k], tot = SCo && SCo.get ? SCo.get().total : 0; return { id: m.id, game: m.k, title: (A && A.title) || m.k, stars, perfect, lost: !!res.lost, loss: lossNow | 0, pts: Math.max(0, tot - SUM.pts0), lv: R.lv, lvUp: R.lv > (SUM.lv0 | 0), wins: R.s3 }; }   // ── h151 ── ── /h151 ──
    try { const st = M.st || {}, k = m.k; lv = (st.lv && st.lv[k]) || (st.s0 && st.s0.lv && st.s0.lv[k]) || 1; wins = (st.wins && st.wins[k]) | 0; if (st.s0 && st.s0.three && st.s0.three[k]) wins = Math.min(3, st.s0.three[k][lv] | 0); } catch (e) { /* */ }
    const A = ACTS[m.k], tot = SCo && SCo.get ? SCo.get().total : 0;
    return { id: m.id, game: m.k, title: (A && A.title) || m.k, stars, perfect, lost: !!res.lost, loss: lossNow | 0, pts: Math.max(0, tot - SUM.pts0), lv, lvUp: lv > (SUM.lv0 | 0), wins };
  }
  function goKind(k) {
    if (phase !== 'walk' || !FREE()) return goTo();
    const q = OPEN.find((x) => x.m.k === k) || null;
    if (!q) return goTo();
    if (mission && mission.id !== q.m.id) { try { M.pick(null); } catch (e) { /* */ } mission = null; }
    if (!mission && !pickNow(q.m, false)) return false;
    return goTo();
  }
  /** spec ש7: the camera rises over what was just done and the crews round it, then the follow camera takes him again */
  function roofed(c, ux, uz, el) {
    try {
      const L = [], see = (o) => { if (!o.visible) return; if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.geometry && o.material && !(o.material.transparent && o.material.opacity < 0.5)) L.push(o); for (const k of o.children) see(k); }; see(scene);
      const R = new THREE.Raycaster(new THREE.Vector3(c.x + ux * 1.5, c.y + 2.5, c.z + uz * 1.5), new THREE.Vector3(ux * Math.cos(el), Math.sin(el), uz * Math.cos(el)).normalize(), 0.5, 40); return R.intersectObjects(L, false).length > 0;
    } catch (e) { return false; }
  }
  function pullBack(at, secs, F) {
    return new Promise((res) => {
      // ── h129 ── (an act's own film: one view { eye, aim }, or pictures cut one after another { shots: [[eye, aim, secs]…] }) ── /h129 ──
      if (F && Array.isArray(F.shots) && F.shots.length) { let i = 0; const go = () => { const q = F.shots[i++]; if (!q) { res(); return; } shot(q[0], q[1], 0.01); film = { t: 0, dur: q[2] > 0 ? q[2] : 2, res: go }; }; go(); return; }
      if (F && Array.isArray(F.eye) && Array.isArray(F.aim)) { shot(F.eye, F.aim, Number.isFinite(F.ease) ? F.ease : 1.1); film = { t: 0, dur: secs + (+F.add || 0), res }; return; }   // ── h129 ── ── /h129 ──
      const h = heroAt(), c = at || { x: h.x, y: h.y, z: h.z };
      view.camNow(cq); const dx = cq.px - cq.tx, dz = cq.pz - cq.tz, L = Math.hypot(dx, dz) || 1;
      const d = 46, el = 0.72;
      // ── bodkim 20 ── (inside a chamber the pull-back went up through its ceiling, and the child saw only roof tiles: under a roof the picture stays where the work was)
      if (roofed(c, dx / L, dz / L, el)) { shot([cq.px, cq.py, cq.pz], [cq.tx, cq.ty, cq.tz], 0.01); film = { t: 0, dur: secs, res }; return; }
      shot([c.x + (dx / L) * d * Math.cos(el), c.y + d * Math.sin(el), c.z + (dz / L) * d * Math.cos(el)], [c.x, c.y, c.z], 1.1);
      film = { t: 0, dur: secs, res };
    });
  }

  /* ───────── the Mount comes down as the work is done; the crews ───────── */
  let progShown = -1;
  // ── h114 ── (the full replays, 9–10.11) the Mount's walls as the world shows them, from the stage's progress:
  //  · whole courses only — a course half laid is a step of 2.7 amot across the sectors' ground (the platform's body is their
  //    floor as it rises), and the step covered a paving's pile of slabs: the sector could not be closed;
  //  · until his own wall works are done (the corner, the two courses, the great stone) never above the last course under the
  //    platform's top: with the sectors done first the porticoes stood over the east wall's course and the great stone's place.
  // (tests: window.__H109_CAP = courses under the platform's top the walls may reach, default 1 under) ── /h114 ──
  function harWhole(p, under) {
    let info = null; try { info = S0.siteInfo ? S0.siteInfo('har') : null; } catch (e) { info = null; }
    const F = 0.15; if (!info || !info.stones || !info.perCourse || !info.perCourse.length || !(info.H > 0) || p <= F) return p;
    const n = (p - F) / (1 - F) * info.stones, toTop = Math.floor((0 - info.y0) / info.H + 1e-6);
    const kMax = under ? Math.max(1, toTop - (Number.isFinite(+globalThis.__H109_CAP) ? +globalThis.__H109_CAP : 1)) : info.perCourse.length;
    let cum = 0; for (let k = 0; k < info.perCourse.length && k < kMax; k++) { if (cum + info.perCourse[k] > n + 0.5) break; cum += info.perCourse[k]; }
    return F + (1 - F) * cum / info.stones;
  }
  function syncMount(instant) {
    if (REP.on && REP.real && M !== REP.real) return;   // ── h151 ── (during a return visit the world stays the built one) ── /h151 ──
    let p = Math.max(0.03, M.progress() * 0.97);
    if (!PK.sync) p = harWhole(p, !!M.wallsDone && !M.wallsDone());
    if (Math.abs(p - progShown) < 0.004 && !instant) return;
    progShown = p;
    if (PK.sync) { try { PK.sync(M, S0, !!instant, X); } catch (e) { console.warn('[h109] sync', e && e.message); } return; }   // ── h111 ── ── /h111 ──
    try { S0.setStage('har', 'building', p, instant ? { instant: true } : {}); } catch (e) { console.warn('[h109] setStage', e && e.message); }
  }

  /* ───────── the end of the stage: the film over what was built, then the next stage opens in the world ───────── */
  let closing = false;   // ── h129 ── (the stage's close runs once: an opening film's promise that resolves after the stage was finished
  // — a test's skip during stage 05's intro — opened it a second time, and the first finale's night film was left stranded on the screen,
  // its letterbox, its caption and its night lights kept into the next stages) ── /h129 ──
  async function finishStage() {
    if (closing) return; closing = true;
    phase = 'end'; act = null; mission = null; props().marker(null); line('');
    log('finish');
    syncMount(false);
    const J = o.juice && o.juice();
    // the film (spec §13.6: "צילום ביצוע"): the leveled Mount, the east wall, the great stone, the inscription, from high
    if (PK.finale) { try { await PK.finale(X, M); } catch (e) { console.warn('[h109] finale', e && e.message); } }   // ── h111 ── ── /h111 ──
    const shots = PK.film;
    for (const [p, t, s] of shots) { shot(p, t, 1.6); await sleep(s * 1000); }
    try { if (J && PK.endTitle) await J.big('stage', { title: PK.endTitle, sub: PK.endSub }); } catch (e) { /* */ }   // ── h138 ── (no title: a pack whose own finale ends the stage — stage 15's flood, no title between it and the film) ── /h138 ──
    if (J) await sleep(450);   // ── h132 ── (the large title's fade-out — juice.js, 420 ms — is over before the end card opens; the two lines lay over each other) ── /h132 ──
    CAM.on = false; phase = 'off'; started = false;
    if (quietOn) { quietOn = false; try { document.body.classList.remove('h109-quiet', 'h109-film'); } catch (e) { /* */ } }   // (the gold ring stays off under the stage's cards: card.js)   // ── b131 ── ── /b131 ──
    const g = document.querySelector('.gm'); if (g) g.classList.remove('h109-own');
    try { if (S0.pinsOff && !PK.visits) S0.pinsOff(false); } catch (e) { /* */ }   // ── h117 ── ── /h117 ── ── h132 ── (round 8: a pack whose world goes on in visits keeps the site pins off — the next stage's pin over the block drew its light column, a gold streak, across the end card and the court) ── /h132 ──
    resFor(false);   // ── h117 ── ── /h117 ──
    UI.rot && UI.rot.classList.remove('want');
    if (o.onDone) { try { await o.onDone(M.st); } catch (e) { console.warn('[h109] onDone', e && e.message); } }
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ───────── the frame ───────── */
  let syncT = 0;
  // ── h117 ── (ירון 10.11: "רזולוציה התכוונתי שפשוט נראה לא איכותי"; no camera change for it) while an act runs the renderer draws at
  // the device's own pixel ratio (up to 2): main.js view.workRes, the mechanism Phase B's works use; back when the act ends ── /h117 ──
  let resOn = false;
  function resFor(on) { if (on === resOn) return; resOn = on; try { if (view.workRes) view.workRes(on); } catch (e) { /* */ } }
  let quietOn = false;
  function frame(ms) {
    const dt = lastMs ? clamp((ms - lastMs) / 1000, 0, 0.25) : 0; lastMs = ms;
    for (let i = WAITS.length - 1; i >= 0; i--) { const w = WAITS[i]; w.t -= dt; if (w.t <= 0) { WAITS.splice(i, 1); w.r(); } }   // ── h111 ── X.wait: the films' beats in the world's own time ── /h111 ──
    if (!started) return;
    uiFrame();
    if (MB.b) { try { MB.b.frame(dt); } catch (e) { /* */ } }   // ── mabat ── ── /mabat ──
    tPhase += dt;
    // ── b131 ── (a pack's quiet: no walk hint, no walk pad, no markers during a work, a film or the close — stage 08's look round) ── /b131 ──
    if (PK.quiet) { const q = phase === 'act' || phase === 'film' || phase === 'end'; if (q !== quietOn) { quietOn = q; globalThis.__HERO_RING_OFF = q; try { document.body.classList.toggle('h109-quiet', q); } catch (e) { /* */ } } try { document.body.classList.toggle('h109-film', q && phase !== 'act'); } catch (e) { /* */ } }
    if (ACTS.__frame) call(ACTS.__frame, dt, X);
    if (PK.sync && (phase === 'walk' || phase === 'act')) { syncT -= dt; if (syncT <= 0) { syncT = 1.5; try { PK.sync(M, S0, false, X); } catch (e) { /* */ } } }   // ── h111 ── (the world checked against the plan) ── /h111 ──
    resFor(phase === 'act' && !!act);   // ── h117 ── ("נראה לא איכותי": full sharpness while a minigame runs) ── /h117 ──
    if (phase === 'act' && act && FG && CAM.u >= 1) { try { const at = act.at ? act.at() : null; FG.step(dt, at, LOOK.u.toFixed(2)); } catch (e) { /* */ } }   // ── h128 ── (the gate, once the act's camera has settled; again when the look changes) ── /h128 ──
    if (phase === 'act' && act && !OV.on && !lookAway()) { act.t += dt; idleStep(dt); if ((act.t | 0) !== ((act.t - dt) | 0)) try { props().marker(null); } catch (e) { /* */ }   /* (tzevet-10: the station's flag stood in the lens after the wide look) */ call(act.update, dt); try { if (S0.shadowSoon) S0.shadowSoon(); } catch (e) { /* */ } }   // ── h114 ── (the shadows follow what the act moves; the act waits while he looks from above) ── /h114 ──
    if (OV.on) ovFrame();
    if (phase !== 'act' || OV.on) { if (LOOK.id != null || LOOK.u || LOOK.yaw || LOOK.away) lookReset(); } else lookFrame(dt);   // ── h115 ── ── /h115 ──
    if (phase === 'film' && film) { film.t += dt; if (film.t >= film.dur) { const r = film.res; film = null; CAM.on = false; r(); } }
    if (phase === 'end' || phase === 'film' || phase === 'act') camStep(dt);
    else if (FLY) flyFrame(dt);   // ── h115 ── ── /h115 ──
    if (phase === 'walk' && !mission && FREE()) freeWalk(dt);   // ── h114 ── ── /h114 ──
    if (PK.look && PK.look.walk && (WL.on || WL.id != null || phase === 'walk')) wl5Frame(dt);   // ── h120 ── (build 124) ── /h120 ──
    if (phase === 'walk' && mission) {
      if (started && !mission.__dir && tPhase > 0.2 && ACTS[mission.k] && ACTS[mission.k].direct) { mission.__dir = 1; const sp = standOf(mission); if (sp) try { hero.setPos(sp.x, sp.z, 0); } catch (e) { /* */ } }   // ── madregot ── (one part of a work, played by itself: no walk)
      const sp = standOf(mission), h = heroAt();
      if (sp && h && Number.isFinite(h.x)) {
        const d = Math.hypot(h.x - sp.x, h.z - sp.z);
        if (FREE() && byWalk && !ONLY && d > 14) { M.pick(null); mission = null; byWalk = false; openMission(); if (PROPS) PROPS.frame(dt, ms); return; }   // ── h114 ── (he walked away: the work is open again) ── /h114 ──
        // the magnet (spec, rule 26): within 9 amot he is drawn to the stand; there the act begins
        const tw = o.twin && o.twin();
        const driving = !!(hero && hero.driving);
        if (d < 1.2) beginAct();
        else if (d < 9 && !driving && !hero.walking && tPhase > 0.4) { try { hero.walkTo({ x: sp.x, z: sp.z, face: sp.face }); } catch (e) { /* */ } }
        else if (d < 2.6 && !driving) beginAct();
        void tw;
      }
    }
    if (PROPS) PROPS.frame(dt, ms);
  }

  /* ───────── start ───────── */
  function owns() { return started && phase !== 'off'; }
  function start() {
    if (started) return;
    const g = G(); if (!g) return;
    if (!g[PK.key]) g[PK.key] = null;
    M = PK.create(g[PK.key]); g[PK.key] = M.st;
    started = true; uiMount(); chipSync(false);
    try { if (S0.pinsOff) S0.pinsOff(true); } catch (e) { /* */ }   // ── h117 ── (the old site pins' light columns never show) ── /h117 ──
    { const g = document.querySelector('.gm'); if (g) g.classList.add('h109-own'); }
    try { hero.workpiece(null); } catch (e) { /* the old banker is not stage 01's */ }
    props();
    // the crews at work from the first second (rule 4): three crews at the Mount
    try { if (S0.setCrews && PK.crews) S0.setCrews(...PK.crews); } catch (e) { /* */ }
    onlyNext();
    // (tests: works the crews have done before the page opened — window.__H109_DONE = ['rope', 'rocks0', …])
    try { const D0 = globalThis.__H109_DONE; if (Array.isArray(D0) && M.pick) { for (const id of D0) if (M.pick(id)) M.done({ stars: 2 }); } else if (Array.isArray(D0)) { while (M.mission() && D0.includes(M.mission().id)) M.done({ stars: 2 }); } } catch (e) { /* */ }
    syncMount(true);   // ── h111 ── (after the one-minigame page's skip: the world shows its mission's stage, not the first one's) ── /h111 ──
    if (ACTS.__init) call(ACTS.__init, X);
    openMission();
    if (ONLY) setTimeout(() => goTo(), 400);   // (straight to it)
  }
  const api = {   // ── h151 ── (named: replays() calls visits()) ── /h151 ──
    owns, acting: () => owns() && (phase === 'act' || phase === 'film' || phase === 'end' || !!FLY), start, frame, marks, goal, goTo,
    get M() { return M; }, only: ONLY, work: WORK, site: PK.id, get pack() { return PK; },
    state: () => ({ at: act && act.at ? call(act.at) : null, look: { u: +LOOK.u.toFixed(3), yaw: +LOOK.yaw.toFixed(3), play: zone5(LOOK.u, LOOK.yaw) === 'play', away: lookAway() }, wl: { on: WL.on, u: +WL.u.toFixed(3), yaw: +WL.yaw.toFixed(3), lift: +WL.lift.toFixed(3), dy: +WL.dy.toFixed(2) }, fov: +camera.fov.toFixed(1), started, phase, mission: mission ? mission.id : FREE() && phase === 'walk' ? ((nearestOpen() || {}).m || {}).id || null : null, open: FREE() && !mission ? OPEN.map((q) => q.m.id) : null, i: M ? M.st.i : -1, n: PLAN.length, progress: M ? +M.progress().toFixed(3) : 0, act: act ? { t: +act.t.toFixed(2), ...(act.dbg ? act.dbg() : {}) } : null, cam: CAM.on, streak: streakShown, best: M ? M.st.best : 0 }),   // ── h120 ── (zone5) ── /h120 ──
    act: () => act,
    goKind, openList: () => { const L = OPEN.map((q) => ({ id: q.m.id, k: q.m.k, lv: q.m.lv | 0 || 1 })); if (mission && !L.some((q) => q.id === mission.id)) L.unshift({ id: mission.id, k: mission.k, lv: mission.lv | 0 || 1 }); return L; }, phase: () => phase,   // ── b141 ── ── /b141 ──
    // ── h114 ── the top pill: the stage's works done of all (the old world's pill said "מדידה" all through stage 01) ── /h114 ──
    pill: () => { if (!FREE() || !started) return ''; if (REP.on) return `<span class="gm-k">חוזרים</span><span><b>${PK.name || ''}</b> <span class="gm-sub">· ${REP.done.size} מתוך ${REP.kinds.length} משחקונים בביקור</span></span>`;   /* ── h151 ── ── /h151 ── */ const [n, of] = PK.count ? PK.count(M) : [M.st.done.length, PLAN.length]; return `<span class="gm-k">המטרה</span><span><b>${PK.name || 'שיטוח ההר'}</b> <span class="gm-sub">· ${n} מתוך ${of} עבודות</span></span>`; },   // ── h120 ── (PK.count: the pack's own n of m) ── /h120 ──
    X,
    // ── h120 ── a finished stage drawn as he built it after a reload (the pack's rest(X, M)): the save read, no UI, no film, no crews ── /h120 ──
    rest: () => { if (started || !PK.rest) return false; const g = G(); if (!g || !g[PK.key]) return false; const m = PK.create(g[PK.key]); if (!m.finished || !m.finished()) return false; M = m; try { PK.rest(X, M); } catch (e) { console.warn('[h109] rest', e && e.message); return false; } return true; },
    resync: () => { if (started && M) syncMount(true); },   // ── h111 ── (the game resynced the world: the director's site as it stands) ── /h111 ──
    // ── h111 ── the next stage's director takes over: this one's thumbs-side UI goes (its world props stay: what was built) ── /h111 ──
    dispose() { started = false; phase = 'off'; quietOn = false; globalThis.__HERO_RING_OFF = false; try { document.body.classList.remove('h109-quiet', 'h109-film'); } catch (e) { /* */ } for (const k of ['line', 'hand', 'qetz', 'meter', 'count', 'rot', 'chip', 'ovb', 'ovt']) { try { if (UI[k] && UI[k].remove) UI[k].remove(); } catch (e) { /* */ } UI[k] = null; } UI.root = false; },
    // tests: finish the open act with a result
    _end: (res) => endAct(res || { stars: 3 }),
    overview: (v) => { if (v === true) ovEnter('test'); else if (v === false) ovLeave('test'); return { on: OV.on, free: !OV.free && !CAM.on }; },   // ── h114 ── ── /h114 ──
    _sh: () => (ACTS.__sh ? ACTS.__sh() : null),
    // ── h129 ── (tests: the camera held on a picture in the walk — the stage's damage seen in the world, after the act and after a reload;
    // _hold(null) gives the walk back) ── /h129 ──
    _hold: (p, t) => { if (!p) { if (phase === 'film' && !film && TESTHOLD.on) { phase = 'walk'; CAM.on = false; } if (TESTHOLD.on) { try { if (view.closeCam) view.closeCam(false, 'h129-hold'); } catch (e) { /* */ } } TESTHOLD.on = false; return false; } if (phase !== 'walk' && !TESTHOLD.on) return false; TESTHOLD.on = true; if (LK5.on) lk5Off(); try { if (view.closeCam) view.closeCam(true, 'h129-hold'); } catch (e) { /* (the near plane close, as an act's: a room's arch six amot off) */ } phase = 'film'; shot(p, t, 0.01); return true; },
    _look: (u, yaw) => { LOOK.back = 0; LOOK.u = clamp(+u || 0, 0, 1); LOOK.yaw = clamp(+yaw || 0, -lookClampOf(act), lookClampOf(act)); lookSet(); return lookZone(LOOK.u, LOOK.yaw, lookYawOf(act)); },   // ── h117 ── (tests: the camera a little out) ── /h117 ──
    _perfect: (sub, word) => perfectScreen(sub, word),   // ── h115 ── (tests: the full-screen perfect) ── /h115 ──
    _tp: () => { if (!mission) return false; const sp = standOf(mission); if (!sp) return false; try { hero.setPos(sp.x, sp.z, 0); } catch (e) { return String(e); } return true; },   // ── h118 ── (tests: the kohen at the work's stand) ── /h118 ──
    // ── h132 ── (ירון's rule: after the end card's "להמשיך להסתובב" — or after a reload of a finished stage — a pack that says visits
    // opens its stations again in the world, each at its next level; the stage's own close is not run again) ── /h132 ──
    visits: () => {
      if (!PK.visits) return false;
      const g = G(); if (!g || !g[PK.key]) return false;
      if (!M || M.st !== g[PK.key]) M = PK.create(g[PK.key]);
      if (!M.finished || !M.finished()) return false;
      if (VIS.on && started) return true;
      VIS.on = true; closing = true; started = true; phase = 'walk'; tPhase = 0; act = null; mission = null;
      { const h = heroAt(); VIS.from = h && Number.isFinite(h.x) ? { x: h.x, z: h.z } : null; }
      uiMount(); chipSync(false);
      try { if (S0.pinsOff) S0.pinsOff(true); } catch (e) { /* */ }
      { const gm = document.querySelector('.gm'); if (gm) gm.classList.add('h109-own'); }
      props();
      try { if (ACTS.__init) call(ACTS.__init, X); } catch (e) { /* */ }
      syncMount(true);
      openMission();
      log('visits', OPEN.map((q) => q.m.id).join(','));
      return true;
    },
    visiting: () => VIS.on,
    // ── h151 ── a finished stage opened again for return visits (any pack; stage 09's own visits first) ── /h151 ──
    replays: (only) => {
      if (PK.visits && !only) { const ok = api.visits(); if (ok && (OPEN.length || mission)) return true; VIS.on = false; }   // (a pack's own visits first; a model that offers none after its end — stage 02 — gets the generic ones)
      const g = G(); if (!g || !g[PK.key]) return false;
      const real = PK.create(g[PK.key]); if (!real.finished || !real.finished()) return false;
      if (REP.on && started) return true;
      M = real; REP.on = true; REP.real = real; REP.sc = {}; REP.by = {}; REP.kinds = repKinds(); if (Array.isArray(only) && only.length) { const f = REP.kinds.filter((k) => only.includes(k)); if (f.length) REP.kinds = f; }   /* ── b154 ── (a visit for one work only: the quarry for stone) ── /b154 ── */ REP.done = new Set(); REP.ending = false;
      closing = true; started = true; phase = 'walk'; tPhase = 0; act = null; mission = null;
      { const h = heroAt(); VIS.from = h && Number.isFinite(h.x) ? { x: h.x, z: h.z } : null; }
      uiMount(); chipSync(false);
      try { if (S0.pinsOff) S0.pinsOff(true); } catch (e) { /* */ }
      { const gm = document.querySelector('.gm'); if (gm) gm.classList.add('h109-own'); }
      props();
      try { if (ACTS.__init) call(ACTS.__init, X); } catch (e) { /* */ }
      try { if (PK.rest) PK.rest(X, M); } catch (e) { /* */ }
      syncMount(true);
      openMission();
      // rule 67 (ChatGPT 3.12): a wide look over the whole Mount as the visit opens (the one world), then the camera comes back to him
      try { const tw = wlTw(); if (tw) { const CO = { el: 0.95, d: 150, az: 0.75, ox: 0, oz: 0, oy: 0, rep151: true }; tw.camOver = CO; setTimeout(() => { try { if (tw.camOver === CO) tw.camOver = null; } catch (e) { /* */ } }, 2600); } } catch (e) { /* */ }
      log('replays', OPEN.map((q) => q.m.id).join(','));
      return true;
    },
    replaying: () => REP.on,
    replayLevels: () => { const o = {}; try { REP.real = REP.real || PK.create(G()[PK.key]); for (const k of repKinds()) o[k] = repRec(k).lv; } catch (e) { /* */ } return o; },
    _goId: (id) => { if (mission || phase !== 'walk') return false; const q = OPEN.find((x) => x.m.id === id); return !!q && !!pickNow(q.m, false) && goTo(); },
    _skipTo: (id) => { if (!M) return false; if (M.autoTo) { if (/^waste/.test(id)) M.st.waste = Math.max(M.st.waste | 0, 6); M.autoTo((m) => m.id === id); } else while (M.mission() && M.mission().id !== id) M.done({ stars: 2 }); if (act) { call(act.end, {}); act = null; } phase = 'walk'; syncMount(true); openMission(); return true; },
  };
  return api;
}
