/* ── m168 (build 168) ── dmuyot/hero-dmut.js — THE PLAYER'S KOHEN IN A MESHY BODY, with every act of build 166 kept.
 *
 * The old hero (stages.js buildHero) is one skinned mesh: his body, his tools and his workpiece, posed every frame by the acts
 * (two-bone IK to keyed wrist targets: the stroke's contact is exact, the chisel meets the stone on the contact frame). That code
 * stays as it is. Here a Meshy figure is laid over it and FOLLOWS that pose every frame:
 *   · the hips at the old hips' offset from rest, the hips/spine/neck/head turned as the old ones;
 *   · arms and legs by two-bone IK with the Meshy figure's own lengths, to the SAME wrist and ankle targets (PZ.WR/WL, PZ.FL/FR),
 *     the elbows and knees bent toward the old ones; the hands turned as the old hands;
 *   · the old body's vertices are dropped in the shader (uHideBody); his tools, the lantern, the rope's coil and the workpiece stay
 *     drawn by the old mesh — and when a target is beyond the Meshy arm's reach the old hand (and the tool on it) is moved to the
 *     Meshy hand, so the tool is always in his hand.
 * Size: the Meshy body is the old model's height (4.1 model units) inside the old mesh, so HERO_S (or the proportions switch)
 * sizes both together — the ONE place stays where it was.
 *   attachHeroDmut({ HB, id }) → { ready, update(), on, setOn(bool), state(), setId(id) }
 * ── /m168 ── */
import { YAD, curl as curlHand } from './yad.js';   // ── yadayim2 ──
import { TZ5 } from '../olam/tnu-tzevet.js';   // ── tzevet-5 ── (one switch: ?tzevet=0 = as before)
import { addLife } from './life.js';   // ── m168c ──
import * as THREE from 'three';
import * as SU from 'three/addons/utils/SkeletonUtils.js';
import { loadDmut, BONE, sunShadow } from './index.js';

/** the Meshy body's height in the old model's units. The old model is 4.1 tall (world/scale.js HERO_MODEL_H) but its arms are
 *  long (1.15 + palm); a Meshy figure's arms are a quarter of its height, so at 4.1 the swing's top (the tool held high behind
 *  the head) was out of reach by ≈ 0.2. 4.35 (+6 %) gives the arms 1.09 and brings the tool back to the hand */
const SACHUT = TZ5 && !(typeof location !== 'undefined' && /[?&#]sachut=0/.test(location.href));   // ── tzevet-10 ── (?sachut=0 = the limbs' old turns)
const OLD_H = 4.35;
/** the old rig's rest joints (stages.js HJ): hips, shoulders, ankles */
const OLD = { hips: new THREE.Vector3(0, 1.15, 0), ankleY: 0.13 };
/** the old body's bones (indices of stages.js buildHero's B): their vertices are hidden; the rest (lamp 16, tools 17–24,
 *  workpiece 25–31, the coil 38) stay */
export const BODY_BONES = '(b < 15.5 || (b > 31.5 && b < 37.5))';

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _q3 = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3();
const _S = new THREE.Vector3(), _E = new THREE.Vector3(), _T = new THREE.Vector3(), _P = new THREE.Vector3();

export function attachHeroDmut({ HB, id = 'naar-kehuna', grip = null }) {
  const mesh = HB.mesh, OB = HB.bones;
  const st = { on: true, loaded: false, err: null, id, model: null, holder: null, B: {}, rest: {}, k: 1, reachMiss: 0, ankleY: 0.1, legX: 0.2, hipsY: 2, n: 0, fingers: [], curl: 0.35, curlSign: +(globalThis.__DMUT_CURL || -1), more: new Set() };
  const holder = new THREE.Group(); holder.name = 'hero-dmut'; holder.visible = false; mesh.add(holder); st.holder = holder;
  const U = HB.U; if (U && !U.uHideBody) U.uHideBody = { value: 0 };
  const load = (want) => loadDmut(want).then((g) => {
    if (st.model) { holder.remove(st.model); }
    const model = SU.clone(g.scene); st.model = model; st.B = {};
    model.traverse((n) => { if (n.isBone || n.type === 'Bone') st.B[n.name] = n; if (n.isMesh) { n.castShadow = !TZ5; n.frustumCulled = false; } });
    st.k = OLD_H / g.h; holder.scale.setScalar(st.k); holder.add(model);
    if (!st.sun) st.sun = sunShadow(holder, () => (holder.visible ? OLD_H * holder.parent.getWorldScale(_v).y : 0), 0.3, () => { const a = st.B[BONE.footL], b = st.B[BONE.footR]; if (!a || !b) return null; a.getWorldPosition(_v3); const y = _v3.y; b.getWorldPosition(_v3); return Math.min(y, _v3.y) - 0.12 * holder.parent.getWorldScale(_v).y; });   // ── m168e ── his own sun shadow
    st.life = addLife(model, want, { look: false });   // ── m168c ── blink + breath (life.js); his head is his own
    // the rest: every bone's quaternion and position in the holder's frame (the model as it was bound)
    holder.updateMatrixWorld(true);
    const hq = holder.getWorldQuaternion(new THREE.Quaternion()).invert();
    st.rest = {};
    for (const [key, name] of Object.entries(BONE)) {
      const b = st.B[name]; if (!b) continue;
      st.rest[key] = { q: b.getWorldQuaternion(new THREE.Quaternion()).premultiply(hq), p: mesh.worldToLocal(b.getWorldPosition(new THREE.Vector3())) };
    }
    const R = st.rest;
    st.hipsY = R.hips ? R.hips.p.y : 2; st.ankleY = R.footL ? R.footL.p.y : 0.2; st.legX = R.thighL ? Math.abs(R.thighL.p.x) : 0.2;
    st.armLen = R.armL && R.foreL && R.handL ? R.armL.p.distanceTo(R.foreL.p) + R.foreL.p.distanceTo(R.handL.p) : 1;
    // the limbs' rest calibrations: the old rig's limbs hang straight down at rest (−y); the Meshy ones in its A-pose
    const cal = (a, b) => (R[a] && R[b] ? new THREE.Quaternion().setFromUnitVectors(_v.copy(R[b].p).sub(R[a].p).normalize(), _v2.set(0, -1, 0)) : new THREE.Quaternion());
    st.cal = { armL: cal('armL', 'foreL'), foreL: cal('foreL', 'handL'), armR: cal('armR', 'foreR'), foreR: cal('foreR', 'handR'),
      thighL: cal('thighL', 'shinL'), shinL: cal('shinL', 'footL'), thighR: cal('thighR', 'shinR'), shinR: cal('shinR', 'footR') };
    // the fingers: each one's rest turn and its curl axis (the knuckles' line, index → pinky, in the bone's own frame)
    st.fingers = [];
    for (const side of ['Left', 'Right']) {
      const P = (n) => st.B['mixamorig' + side + n];
      const i1 = P('HandIndex1'), p1 = P('HandPinky1') || P('HandRing1');
      if (!i1 || !p1) continue;
      const across = mesh.worldToLocal(i1.getWorldPosition(new THREE.Vector3())).sub(mesh.worldToLocal(p1.getWorldPosition(new THREE.Vector3()))).normalize();
      if (side === 'Right') across.negate();
      for (const f of ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']) for (const k of [1, 2, 3]) {
        const b = P('Hand' + f + k); if (!b) continue;
        const rq = b.getWorldQuaternion(new THREE.Quaternion()).premultiply(hq);
        const ax = across.clone().applyQuaternion(rq.clone().invert()).normalize();
        st.fingers.push({ b, q0: b.quaternion.clone(), ax, k: f === 'Thumb' ? 0.35 : 1, side });
      }
    }
    st.loaded = true; st.err = null; setOn(st.on);
    return true;
  }).catch((e) => { st.err = String(e && (e.message || e)); setOn(false); return false; });
  const ready = load(id);
  function setOn(v) {
    st.on = !!v;
    const show = st.on && st.loaded;
    holder.visible = show; if (U && U.uHideBody) U.uHideBody.value = show ? 1 : 0;
    stripBody(show);
  }
  // ── m168b ── ירון 13.12: the old body is REMOVED, not hidden: while the Meshy body is on, the old geometry's draw list
  // keeps only the triangles of the lamp, tools, workpiece and coil (the body's vertices are never sent to the GPU);
  // with ?dmut=0 or when Meshy is off the full list comes back (old code kept)
  const geo = mesh.geometry, full = { index: geo.index, drawn: null };
  function stripBody(on) {
    if (!geo || !geo.attributes.skinIndex) return;
    if (on) {
      if (!full.drawn) {
        const si = geo.attributes.skinIndex, src = full.index ? full.index.array : null, n = src ? src.length : geo.attributes.position.count;
        const body = (v) => { const b = si.getX(v); return b < 15.5 || (b > 31.5 && b < 37.5) || st.more.has(Math.round(b)); };   // ── m168j ── + the tools that came in as Meshy models (hero-klei.js)
        const keep = [];
        for (let t = 0; t + 2 < n; t += 3) {
          const a = src ? src[t] : t, b = src ? src[t + 1] : t + 1, c = src ? src[t + 2] : t + 2;
          if (!body(a) && !body(b) && !body(c)) keep.push(a, b, c);
        }
        const N = geo.attributes.position.count;
        full.drawn = new THREE.BufferAttribute(N > 65535 ? new Uint32Array(keep) : new Uint16Array(keep), 1);
        st.oldTris = n / 3; st.keptTris = keep.length / 3;
      }
      if (geo.index !== full.drawn) geo.setIndex(full.drawn);
    } else if (geo.index !== full.index) geo.setIndex(full.index);
  }
  // ── /m168b ──
  // ─── the pose ───
  const meshQ = new THREE.Quaternion(), meshQi = new THREE.Quaternion();
  const modelQ = (b, out) => b.getWorldQuaternion(out).premultiply(meshQi);                  // an old bone's turn in model space
  const modelP = (b, out) => mesh.worldToLocal(b.getWorldPosition(out));                       // an old bone's place in model space
  /** set a Meshy bone so that its turn in model space is W (the parent already set) */
  function setW(b, W) {
    b.parent.getWorldQuaternion(_q2);
    b.quaternion.copy(_q2.invert().multiply(_q3.copy(meshQ).multiply(W)));
    b.updateMatrixWorld(true);
  }
  /** a Meshy bone's place in model space */
  const meshyP = (b, out) => mesh.worldToLocal(b.getWorldPosition(out));
  /** turn the bone (already at W0) so its child lies along dir (model space), then set it */
  const _W = new THREE.Quaternion(), _a = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();
  function aim(b, child, W0, dir) {
    _d.copy(dir).normalize();
    setW(b, W0);
    meshyP(b, _a); meshyP(child, _c); _c.sub(_a).normalize();
    _q.setFromUnitVectors(_c, _d);
    _W.copy(W0).premultiply(_q);
    setW(b, _W);
  }
  const Wtmp = new THREE.Quaternion();
  function limb(up, lo, end, oldUp, oldLo, target, cal1, cal2, endW, trunk) {
    const B = st.B, bu = B[BONE[up]], bl = B[BONE[lo]], be = B[BONE[end]]; if (!bu || !bl || !be) return 0;
    const R = st.rest;
    // base turns: the old limb's turn on the calibrated Meshy rest (a plausible twist), then aimed by the IK
    meshyP(bu, _S);
    const a = R[up].p.distanceTo(R[lo].p), b = R[lo].p.distanceTo(R[end].p);
    _T.copy(target);
    const dv = _v.copy(_T).sub(_S); let d = dv.length(); const miss = Math.max(0, d - (a + b) * 0.999);
    d = Math.min(Math.max(d, Math.abs(a - b) + 1e-3), (a + b) * 0.999); dv.normalize();
    const along = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - along * along));
    modelP(oldLo, _P); _P.sub(_S); _P.addScaledVector(dv, -_P.dot(dv)); if (_P.lengthSq() < 1e-6) _P.set(0, 0, 1); _P.normalize();
    _E.copy(_S).addScaledVector(dv, along).addScaledVector(_P, h);
    const tEnd = new THREE.Vector3().copy(_S).addScaledVector(dv, d);
    // ── tzevet-10 ── the old limb's own turn is NOT the body's: its hinge frame stands turned half round (the legs) or a quarter (the arms) at
    // rest, so the thighs were wrung and the tunic shrank to a strip. The limb starts from the trunk's turn instead, and follows it.
    if (SACHUT) Wtmp.copy(trunk).multiply(cal1).multiply(R[up].q);
    else { modelQ(oldUp, Wtmp); Wtmp.multiply(cal1).multiply(R[up].q); }
    aim(bu, bl, Wtmp, _v3.copy(_E).sub(_S));
    _E.copy(meshyP(bl, _v3));   // (the elbow/knee where the Meshy bone put it)
    if (SACHUT) {   // the lower part goes on from the upper one; the forearm takes half of the hand's turn about its own line, as an arm does
      Wtmp.copy(_W).multiply(_q3.copy(R[up].q).invert()).multiply(R[lo].q);
      aim(bl, be, Wtmp, tEnd.sub(_E));
      if (endW) {
        const ax = _d.clone(), rel = endW.clone().multiply(_W.clone().multiply(R[lo].q.clone().invert()).multiply(R[end].q).invert());
        const t = 2 * Math.atan2(rel.x * ax.x + rel.y * ax.y + rel.z * ax.z, rel.w), tw = Math.atan2(Math.sin(t), Math.cos(t));
        setW(bl, Wtmp.copy(_W).premultiply(rel.setFromAxisAngle(ax, tw * 0.5)));
      }
    } else { modelQ(oldLo, Wtmp); Wtmp.multiply(cal2).multiply(R[lo].q); aim(bl, be, Wtmp, tEnd.sub(_E)); }
    if (endW) setW(be, endW);
    return miss;
  }
  const W = new THREE.Quaternion(), W2 = new THREE.Quaternion(), tgt = new THREE.Vector3(), tmpP = new THREE.Vector3();
  // the old hands' bind places (a hand moved to the Meshy hand goes back every frame: applyPose never sets them)
  const handHome = { R: OB.handR.position.clone(), L: OB.handL.position.clone() };
  function update() {
    st.n++;
    OB.handR.position.copy(handHome.R); OB.handL.position.copy(handHome.L);
    if (!st.on || !st.loaded || !mesh.visible) return;
    const B = st.B, R = st.rest;
    mesh.updateMatrixWorld(true);
    mesh.getWorldQuaternion(meshQ); meshQi.copy(meshQ).invert();
    // the hips: the old hips' offset from rest, on the Meshy hips' rest height; turned as the old hips
    const hb = B[BONE.hips];
    if (hb) {
      modelP(OB.hips, tmpP).sub(OLD.hips); tmpP.add(R.hips.p);
      hb.parent.worldToLocal(mesh.localToWorld(tmpP));
      hb.position.copy(tmpP);
      modelQ(OB.hips, W); W.multiply(R.hips.q); setW(hb, W);
    }
    // the spine: Spine takes the hips' turn, Spine1 and Spine2 the old spine's, the neck halfway to the head, the head the old head's
    modelQ(OB.hips, W2); modelQ(OB.spine, W);
    if (B[BONE.spine]) { _q.copy(W2).slerp(W, 0.34); setW(B[BONE.spine], _q.multiply(R.spine.q)); }
    if (B[BONE.spine1]) { _q.copy(W2).slerp(W, 0.7); setW(B[BONE.spine1], _q.multiply(R.spine1.q)); }
    if (B[BONE.spine2]) { setW(B[BONE.spine2], _q.copy(W).multiply(R.spine2.q)); }
    for (const s of ['shL', 'shR']) if (B[BONE[s]] && R[s]) setW(B[BONE[s]], _q.copy(W).multiply(R[s].q));
    modelQ(OB.head, W2);
    if (B[BONE.neck]) { _q.copy(W).slerp(W2, 0.5); setW(B[BONE.neck], _q.multiply(R.neck.q)); }
    if (B[BONE.head]) setW(B[BONE.head], _q.copy(W2).multiply(R.head.q));
    // the arms: to the old wrists (the hands turned as the old hands); the legs: to the old ankles, at the Meshy ankle's height
    let miss = 0;
    for (const [s, up, lo, end, oU, oL, oH] of [['R', 'armR', 'foreR', 'handR', OB.uArmR, OB.fArmR, OB.handR], ['L', 'armL', 'foreL', 'handL', OB.uArmL, OB.fArmL, OB.handL]]) {
      modelP(oH, tgt);
      modelQ(oH, W); W.multiply(st.cal[lo]).multiply(R[end].q);
      const m = limb(up, lo, end, oU, oL, tgt, st.cal[up], st.cal[lo], W, modelQ(OB.spine, W2));
      miss = Math.max(miss, m);
      // beyond reach: the old hand (and the tool on it) goes to the Meshy hand
      if (m > 0.02) { meshyP(B[BONE[end]], tmpP); const p = oH.parent; p.worldToLocal(mesh.localToWorld(tmpP)); oH.position.copy(tmpP); oH.updateMatrixWorld(true); }
    }
    for (const [s, up, lo, end, oU, oL, oF] of [[1, 'thighL', 'shinL', 'footL', OB.thighL, OB.shinL, OB.footL], [-1, 'thighR', 'shinR', 'footR', OB.thighR, OB.shinR, OB.footR]]) {
      modelP(oF, tgt); tgt.y += st.ankleY - OLD.ankleY; tgt.x += s * (st.legX - 0.2);
      modelQ(oF, W); W.multiply(R[end].q);
      limb(up, lo, end, oU, oL, tgt, st.cal[up], st.cal[lo], W, modelQ(OB.hips, W2));
    }
    st.reachMiss = miss;
    // the hands: a fist round the tool's handle while he holds one, a loose curl otherwise (the curl's sign: −1 turns the fingers toward
    // the palm, which faces down in the Meshy A-pose)
    const g = grip ? !!grip() : false;
    st.curl += ((g ? 1.15 : 0.35) - st.curl) * 0.25;
    if (YAD) {   // ── yadayim2 (31.12) ── the same fist as everyone's (yad.js: where each bone points), the stub fingers drawn out
      const k = Math.round((0.35 + (st.curl - 0.35) / 0.8 * 0.65) * 25) / 25; if (!st.yad || st.yad.model !== st.model) st.yad = { model: st.model, loaded: true, bone: (n) => st.B[n === 'handL' ? 'mixamorigLeftHand' : n === 'handR' ? 'mixamorigRightHand' : n] };
      curlHand(st.yad, 'R', k); curlHand(st.yad, 'L', k);
    } else for (const F of st.fingers) F.b.quaternion.copy(F.q0).multiply(_q.setFromAxisAngle(F.ax, st.curl * F.k * st.curlSign));
    if (st.life) { const now = performance.now(), dt = st.lastT ? Math.min(0.1, (now - st.lastT) / 1000) : 0.016; st.lastT = now; st.life.post(dt, 'idle'); }
  }
  try { globalThis.__GIBOR = { get id() { return st.id; }, get loaded() { return st.loaded; }, get model() { return st.model; } }; } catch (e) { /* */ }   // ── tzevet-10 ── (what he bought is put on this very hero)
  return {
    ready, update, setOn, get on() { return st.on && st.loaded; }, holder,
    stripMore(list) { for (const b of list) st.more.add(b); full.drawn = null; stripBody(st.on && st.loaded); },   // ── m168j ──
    setId(n) { if (n === st.id) return ready; st.id = n; st.loaded = false; return load(n); },
    state: () => ({ id: st.id, on: st.on, loaded: st.loaded, err: st.err, k: +st.k.toFixed(2), miss: +st.reachMiss.toFixed(2), n: st.n, armLen: +(st.armLen || 0).toFixed(2), oldTris: st.oldTris, keptTris: st.keptTris, idx: geo.index ? geo.index.count / 3 : null, life: st.life ? st.life.state() : null }),
  };
}
