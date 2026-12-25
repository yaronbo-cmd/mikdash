/* ── m168c ── "חיות" (ירון 13.12 20:06 UTC: the figures don't blink, he wants them alive). The Meshy models have no eyelids and no
 * face bones, so life is added in code, on top of whatever clip or pose drives the body:
 *   · BLINK: the eyes are painted in the colour map; tools/p168/eyes.mjs found them there, carried them to the mesh (two mirrored
 *     ellipsoids in bind space) and the skin round them (assets/dmuyot/eyes.json). While a blink runs, the eye's non-skin pixels turn to the skin's colour with a
 *     dark lash line across the middle: a closed lid. Every 2.5–6 s, sometimes twice.
 *   · BREATH: the chest (Spine2) rises a little, ~16 breaths a minute; faster after a run.
 *   · LOOK: a standing or walking figure turns its head (neck 40 %, head 60 %, up to 55°) toward the player's figure when he is
 *     within 16 amot (else the camera within 12) and in front of him, and now and then glances aside; at work (any other act) he keeps his eyes on the work.
 * Each figure gets its own copies of its materials (the same shader program: one variant for all), so each blinks on its own.
 * ?life=0 turns it all off (the figures as before). */
import * as THREE from 'three';
import { HERO_K } from './gova.js';   // ── bamai-1 ──
import EYES from './eyes-data.js';
import { peOf, PE_VERT_HEAD, PE_VERT, PE_FRAG_HEAD, PE_FRAG } from './pe.js';   // ── leviim ── (the mouth)

export const lifeOn = () => { try { return new URLSearchParams(location.search).get('life') !== '0'; } catch (e) { return true; } };

const BLINK_FRAG = `#include <map_fragment>
  if (uBlink > 0.001) {
    for (int i = 0; i < 2; i++) {
      vec3 q = (vEyeP - uEyeC[i]) / (uEyeR * vec3(1.45, 1.2, 1.0));   // the eye's ellipsoid, in the mesh's bind space (round the painted eye)
      float ell = length(q);
      if (uBlink > 1.5) { if (ell < 1.0) diffuseColor.rgb = vec3(1.0, 0.0, 0.0); else if (ell < 2.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0, 0.0, 1.0), 0.5); continue; }   // (robot: __LIFE_BLINK = 2 shows the eye's ellipsoid)
      if (ell < 1.0) {
        float notSkin = smoothstep(0.012, 0.05, distance(diffuseColor.rgb, uSkin));
        float k = uBlink * notSkin * (1.0 - smoothstep(0.85, 1.0, ell));
        diffuseColor.rgb = mix(diffuseColor.rgb, uSkin * 0.9, k);
        float line = (1.0 - smoothstep(0.0, 0.16, abs(q.y + 0.05))) * (1.0 - smoothstep(0.5, 0.8, length(q.xz)));
        diffuseColor.rgb = mix(diffuseColor.rgb, uSkin * 0.32, line * k);
      }
    }
  }`;

/** the rim/dark edge of index.js (kept identical) + the blink, on one figure's own material */
function lifeMaterial(src, U) {
  const m = src.clone();
  const prev = src.onBeforeCompile;
  m.onBeforeCompile = function (sh, r) {
    if (prev) prev.call(this, sh, r);
    sh.uniforms.uBlink = U.uBlink; sh.uniforms.uEyeC = U.uEyeC; sh.uniforms.uEyeR = U.uEyeR; sh.uniforms.uSkin = U.uSkin; sh.uniforms.uPe = U.uPe; sh.uniforms.uPeM = U.uPeM; sh.uniforms.uPeS = U.uPeS;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vEyeP;\n' + PE_VERT_HEAD).replace('#include <begin_vertex>', '#include <begin_vertex>\nvEyeP = position;' + PE_VERT);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBlink; uniform vec3 uEyeC[2]; uniform vec3 uEyeR; uniform vec3 uSkin; varying vec3 vEyeP;\n' + PE_FRAG_HEAD)
      .replace('#include <map_fragment>', BLINK_FRAG.replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_MAP' + PE_FRAG + '\n#endif'));
  };
  m.customProgramCacheKey = () => 'dmut-life';
  return m;
}

const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _m = new THREE.Matrix4();
const LOOK_ACTS = new Set(['', 'idle', 'walk', 'run', 'cheer']);

/**
 * addLife(model, id, { look }) → { pre(), post(dt, act) } — call pre() before the mixer (or the pose) sets the bones, post() after.
 * Returns null when life is off or the model has no rig.
 */
export function addLife(model, id, o = {}) {
  if (!lifeOn() || !model) return null;
  const bones = {}; model.traverse((n) => { if (n.isBone || n.type === 'Bone') bones[n.name] = n; });
  const chest = bones.mixamorigSpine2, neck = bones.mixamorigNeck, head = bones.mixamorigHead;
  const E = EYES[id];
  const U = { uBlink: { value: 0 }, uEyeC: { value: [new THREE.Vector3(0, -99, 0), new THREE.Vector3(0, -99, 0)] }, uEyeR: { value: new THREE.Vector3(0.04, 0.04, 0.04) }, uSkin: { value: new THREE.Color(1, 0.7, 0.5) }, uPe: { value: new THREE.Vector4(0, 0, 0, 0) }, uPeM: { value: new THREE.Vector4(0, -99, 0, 0.04) }, uPeS: { value: new THREE.Vector4(0, 0.08, 0, 0) } };
  const P = peOf(id); if (P) { U.uPeM.value.set(...P.m, P.w); U.uPeS.value.set(P.c, P.chin, 0, 0); if (P.eyes && !(E && E.e3 && E.e3.length === 2)) { P.eyes.forEach((b, i) => U.uEyeC.value[i].set(b[0], b[1], b[2])); U.uEyeR.value.set(0.013, 0.009, 0.03); U.uSkin.value.setRGB(P.skin[0] / 255, P.skin[1] / 255, P.skin[2] / 255, THREE.SRGBColorSpace); } }   // ── leviim ──
  if (E && E.e3 && E.e3.length === 2) {
    E.e3.forEach((b, i) => U.uEyeC.value[i].set(b[0], b[1], b[2])); U.uEyeR.value.set(E.e3[0][3], E.e3[0][4], E.e3[0][5]);
    U.uSkin.value.setRGB(E.skin[0] / 255, E.skin[1] / 255, E.skin[2] / 255, THREE.SRGBColorSpace);
  }
  let cam = null;
  const seen = new Map();
  model.traverse((n) => {
    if (!n.isMesh || !n.material || Array.isArray(n.material)) return;
    if (!seen.has(n.material)) seen.set(n.material, lifeMaterial(n.material, U));
    n.material = seen.get(n.material);
    if (!cam) n.onBeforeRender = (r, s, c) => { cam = c; };
  });
  const seed = (id.length * 7919 + Math.random() * 1000) % 1000;
  const st = { t: seed, nextBlink: 1 + Math.random() * 3, blinkT: -1, twice: false, breath: Math.random() * 6.28, rate: 1, yaw: 0, pitch: 0, glance: 0, glanceT: 3 + Math.random() * 4,
    save: { chest: new THREE.Quaternion(), neck: new THREE.Quaternion(), head: new THREE.Quaternion() }, saved: false };
  function pre() {   // undo last frame's additions, so a bone no clip drives never drifts
    if (!st.saved) return;
    if (chest) chest.quaternion.copy(st.save.chest); if (neck) neck.quaternion.copy(st.save.neck); if (head) head.quaternion.copy(st.save.head);
    st.saved = false;
  }
  function post(dt, act = '') {
    st.t += dt;
    // blink
    if (st.blinkT < 0) { st.nextBlink -= dt; if (st.nextBlink <= 0) { st.blinkT = 0; st.twice = Math.random() < 0.18; } }
    if (st.blinkT >= 0) {
      st.blinkT += dt; const D = 0.15;
      U.uBlink.value = Math.sin(Math.min(1, st.blinkT / D) * Math.PI);
      if (st.blinkT >= D) { if (st.twice) { st.twice = false; st.blinkT = -0.12 / D; } else { st.blinkT = -1; st.nextBlink = 2.5 + Math.random() * 3.5; } U.uBlink.value = 0; }
    } else U.uBlink.value = 0;
    if (globalThis.__LIFE_BLINK != null) U.uBlink.value = +globalThis.__LIFE_BLINK;   // (robot stills)
    if (chest) st.save.chest.copy(chest.quaternion); if (neck) st.save.neck.copy(neck.quaternion); if (head) st.save.head.copy(head.quaternion); st.saved = true;
    // breath
    const want = act === 'run' ? 2.1 : act === 'walk' ? 1.3 : 1; st.rate += (want - st.rate) * Math.min(1, dt * 0.5);
    st.breath += dt * st.rate * (Math.PI * 2 / 3.8);
    if (chest) chest.quaternion.multiply(_q.setFromAxisAngle(_v.set(1, 0, 0), -Math.sin(st.breath) * 0.022));
    // look
    let ty = 0, tp = 0;
    if (o.look !== false && neck && head && LOOK_ACTS.has(act)) {
      // whom to look at: the player's figure when he is near (people turn to the one who works beside them), else the camera when close
      let tgt = null; const H = globalThis.__HERO_DMUT;
      if (H && H.holder && H.on) { H.holder.getWorldPosition(_v3); _v3.y += 2.17 * HERO_K; tgt = _v3; }
      head.getWorldPosition(_v);
      if (!tgt || _v.distanceTo(tgt) > 16) tgt = cam && _v.distanceTo(cam.position) < 12 ? cam.position : null;
      if (tgt && _v.distanceTo(tgt) > 0.8) {
        _v2.copy(tgt).sub(_v);
        model.updateWorldMatrix(true, false);
        _m.extractRotation(model.matrixWorld).invert(); _v2.applyMatrix4(_m);
        const yaw = Math.atan2(_v2.x, _v2.z), pitch = Math.atan2(_v2.y, Math.hypot(_v2.x, _v2.z));
        if (Math.abs(yaw) < 1.75) { ty = Math.max(-0.96, Math.min(0.96, yaw)); tp = Math.max(-0.35, Math.min(0.3, pitch)) * 0.6; }
      }
      st.glanceT -= dt; if (st.glanceT <= 0) { st.glance = st.glance ? 0 : (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.4); st.glanceT = st.glance ? 0.8 + Math.random() * 1.2 : 3 + Math.random() * 5; }
      ty = ty * 0.85 + st.glance;
    }
    const k = Math.min(1, dt * 4); st.yaw += (ty - st.yaw) * k; st.pitch += (tp - st.pitch) * k;
    if (neck && head && (Math.abs(st.yaw) > 1e-3 || Math.abs(st.pitch) > 1e-3)) {
      for (const [b, f] of [[neck, 0.4], [head, 0.6]]) {
        // turn about the model's up axis and side axis, expressed in the bone's parent frame
        b.parent.getWorldQuaternion(_q).invert();
        const up = _v.set(0, 1, 0).applyQuaternion(model.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(_q).normalize();
        const side = _v2.set(1, 0, 0).applyQuaternion(model.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(_q).normalize();
        const r = new THREE.Quaternion().setFromAxisAngle(up, st.yaw * f).multiply(new THREE.Quaternion().setFromAxisAngle(side, -st.pitch * f));
        b.quaternion.premultiply(r);
      }
    }
  }
  return { pre, post, U, state: () => ({ blink: +U.uBlink.value.toFixed(2), yaw: +st.yaw.toFixed(2), eyes: E && E.e3 ? E.e3.length : 0 }) };
}
