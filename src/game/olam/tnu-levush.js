/* ── tzevet-10 ── olam/tnu-levush.js — what the child bought is SEEN on his own Meshy hero (object 98: nothing changed on him).
 * A garment is a second skin: the hero's own triangles (the ones its bones move), pushed out along the normal and cut to the garment's
 * shape in the rest pose, so it bends with every clip and fits each of the four heroes. Bags and tools are small things tied to a bone.
 *   dressDmut(F, look, { tool: 'hand' | 'belt' | null, toolMesh }) → a function that takes it all off (F: createDmut's figure, loaded)
 * Rest pose of every hero: feet −1, waist about 0.12, neck 0.62, head 0.66…1; +z = his front. ?or=0 = as before. */
import * as T from 'three';
import { OR } from './tnu-or.js';

const COL = { ragil: { leather: '#8A6040', cloth: '#DCD3BE', band: null }, mehudar: { leather: '#6A4024', cloth: '#F1ECDF', band: '#7A4A26' }, mofet: { leather: '#5A3418', cloth: '#F8F3E6', band: '#C99A2E' } };
const B = { head: /Head$/, hand: /Hand|Bone_05|Bone_06/, arm: /(Left|Right)Arm$/, foot: /Foot|Toe|Bone_0(19|2\d)$/, torso: /Hips|Spine|UpLeg/, chest: /Spine|Shoulder|Hips/, short: /Hips|Spine|UpLeg|Shoulder|(Left|Right)Arm$/, robe: /Hips|Spine|UpLeg|(Left|Right)Leg$|Shoulder|Arm$/ };

/** the triangles all three of whose corners belong (by their heaviest bone) to the bones that match */
function pick(m, re) {
  const G = m.geometry, J = G.attributes.skinIndex, W = G.attributes.skinWeight, n = J.count, own = new Uint8Array(n), names = m.skeleton.bones.map((b) => re.test(b.name));
  for (let i = 0; i < n; i++) { let b = 0, w = -1; for (let k = 0; k < 4; k++) { const x = W.getComponent(i, k); if (x > w) { w = x; b = J.getComponent(i, k); } } own[i] = names[b] ? 1 : 0; }
  const I = G.index, out = [], N = I ? I.count : n;
  for (let i = 0; i < N; i += 3) { const a = I ? I.getX(i) : i, b = I ? I.getX(i + 1) : i + 1, c = I ? I.getX(i + 2) : i + 2; if (own[a] + own[b] + own[c] >= 2) out.push(a, b, c); }
  return out;
}
/** keep: GLSL on p (the rest pose) → true where there is cloth · off: how far out · band: GLSL → true where the second colour runs */
function shell(m, re, { off, keep = 'true', color, color2, band = 'false', rough = 0.85, metal = 0 }) {
  const g = new T.BufferGeometry(); for (const k in m.geometry.attributes) g.setAttribute(k, m.geometry.attributes[k]); g.setIndex(pick(m, re));
  const mat = new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal, side: T.DoubleSide }), c2 = new T.Color(color2 || color);
  mat.onBeforeCompile = (s) => {
    s.uniforms.uC2 = { value: c2 };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', `#include <begin_vertex>\n vRest = (bindMatrix * vec4(position, 1.0)).xyz; transformed += normalize(normal) * ${off.toFixed(4)};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; uniform vec3 uC2;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n { vec3 p = vRest; if (!(${keep})) discard; if (${band}) diffuseColor.rgb = uC2; diffuseColor.rgb *= 0.95 + 0.05 * sin(p.y * 520.0) * sin(p.x * 520.0); }`);
  };
  mat.customProgramCacheKey = () => 'levush' + off + keep + band;
  const o = new T.SkinnedMesh(g, mat); o.bind(m.skeleton, m.bindMatrix); o.frustumCulled = false; o.castShadow = false; o.name = 'levush';
  o.position.copy(m.position); o.quaternion.copy(m.quaternion); o.scale.copy(m.scale); m.parent.add(o); return o;
}
/** a thing at a place of the rest pose, carried by a bone */
function tie(m, re, obj) {
  const i = m.skeleton.bones.findIndex((b) => re.test(b.name)); if (i < 0) return null;
  obj.updateMatrix(); const M = new T.Matrix4().multiplyMatrices(m.skeleton.boneInverses[i], obj.matrix); const h = new T.Group(); h.matrixAutoUpdate = false; h.matrix.copy(M);
  obj.position.set(0, 0, 0); obj.quaternion.identity(); obj.scale.setScalar(1); h.add(obj); h.name = 'levush'; m.skeleton.bones[i].add(h); return h;
}
/** a cloth over the head: its hem at `front` before the brow and `back` behind, a band along the hem, soft folds */
function cloth(girl, { front, back, c, c2, tall = 0, ribs = false }) {
  const NA = 56, NV = 14, P = [], K = [], I = [], A = new T.Color(c), D = new T.Color(c2), zc = girl ? -0.012 : -0.035, Y = 1.0 + tall, E = 0.862;
  for (let v = 0; v <= NV; v++) for (let a = 0; a <= NA; a++) {
    const t = a / NA * Math.PI * 2, f = Math.cos(t) * 0.5 + 0.5, k = v / NV, hem = back + (front - back) * Math.pow(f, ribs ? 0.8 : 1.25), top = Math.min(1, k * 2), dome = Math.sin(top * Math.PI / 2);
    const y = k < 0.5 ? Y + 0.03 - (1 - Math.cos(top * Math.PI / 2)) * (Y + 0.03 - E) : E + (hem - E) * (k - 0.5) * 2, fold = 1 + (k > 0.4 ? (ribs ? 0 : 0.17) * (1 - f) * Math.sin(t * 13) * (k - 0.4) : 0) + (ribs ? 0.014 * Math.abs(Math.sin(t * 9)) * dome : 0), flare = k > 0.5 ? 1 + (ribs ? 0 : 0.16) * (k - 0.5) * (1 - f) : 1;
    P.push(Math.sin(t) * (ribs ? 0.188 : 0.181) * dome * fold * flare, y, zc + Math.cos(t) * (0.172 + 0.02 * (1 - f)) * dome * fold * flare);
    const q = k > (ribs ? 0.86 : 0.95) || (!ribs && Math.abs(y - 0.885) < 0.013) || (ribs && Math.abs(Math.sin(t * 9)) < 0.12) ? D : A; K.push(q.r, q.g, q.b);
  }
  for (let v = 0; v < NV; v++) for (let a = 0; a < NA; a++) { const i = v * (NA + 1) + a; I.push(i, i + NA + 1, i + 1, i + 1, i + NA + 1, i + NA + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals();
  return new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: T.DoubleSide }));
}
const std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });

/** the skin's tone and the hair's colour of the look he chose, on his own picture (all the faces were one boy) → a function that takes it off */
const SKIN0 = new T.Color('#EDC29C');
function gavan(m, skin, hair) {
  if (!m.material || !m.material.map) return () => {};
  const old = m.material, q = old.clone(), prev = old.onBeforeCompile, key = old.customProgramCacheKey ? old.customProgramCacheKey() : '';
  const S = new T.Color(1, 1, 1), H = new T.Color(hair || '#3A2618'); if (skin) { S.set(skin); S.r /= SKIN0.r; S.g /= SKIN0.g; S.b /= SKIN0.b; }
  q.onBeforeCompile = function (s, r) {
    if (prev) prev.call(this, s, r); s.uniforms.uGS = { value: S }; s.uniforms.uGH = { value: H };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGav;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vGav = (bindMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGav; uniform vec3 uGS; uniform vec3 uGH;').replace('#include <color_fragment>', `#include <color_fragment>
 { vec3 d = diffuseColor.rgb; float hi = max(d.r, max(d.g, d.b));
   float sk = smoothstep(1.18, 1.45, d.r / max(d.g, 0.001)) * smoothstep(1.4, 1.9, d.r / max(d.b, 0.001)) * smoothstep(0.1, 0.22, d.r) * step(-0.93, vGav.y);
   float hr = step(0.7, vGav.y) * step(vGav.y, 1.05) * (1.0 - smoothstep(mix(0.07, 0.24, step(0.842, vGav.y)), mix(0.17, 0.42, step(0.842, vGav.y)), hi)) * (1.0 - step(0.08, vGav.z) * step(vGav.y, 0.835));
   diffuseColor.rgb = mix(mix(d, d * uGS, sk), uGH * clamp(hi / 0.09, 0.55, 2.4), hr); }`);
  };
  q.customProgramCacheKey = () => key + 'gavan'; m.material = q;
  return () => { if (m.material === q) m.material = old; q.dispose(); };
}
export function dressDmut(F, look, o = {}) {
  const out = []; if (!OR || !F || !F.loaded || !F.model) return () => {};
  let m = null; F.model.traverse((n) => { if (n.isSkinnedMesh && n.name !== 'levush' && !m) m = n; }); if (!m) return () => {};
  const add = (x) => { if (x) out.push(x); }, O = look.outfit || {}, fin = (id) => (look.fin && look.fin[id]) || 'ragil';
  const girl = /yalda/.test(F.id || ''), waist = F.id === 'yalda-b' ? 0.2 : 0.12;   // (the girls: a long robe and long sleeves; the boys: to the knee)
  if (o.robe) add(shell(m, girl ? B.robe : B.short, { off: 0.008, color: o.robe, color2: o.hem || o.robe, band: o.hem ? (girl ? 'p.y < -0.8' : 'p.y < -0.335') : 'false', keep: girl ? 'p.y > -0.86 && p.y < 0.6 && !(abs(p.x) > 0.3 && p.y < 0.05)' : 'p.y > -0.4 && p.y < 0.6 && !(abs(p.x) > 0.2 && p.y > 0.0 && p.y < 0.335)' }));
  const K = look.look, hair = (K && K.hair) || (F.id === 'yeled' ? '#6B4A2A' : '#1C1614');
  if (K) { const back = gavan(m, /^(yeled|yalda-a)$/.test(F.id || '') ? K.skin : null, K.hair); out.push({ parent: null, traverse() { back(); } }); }
  /* the head of hair round the cap: curls close to the head, a mane that stands away from it */
  if (K && !girl && (K.style === 'curls' || K.style === 'volume')) { const v = K.style === 'volume'; for (const off of v ? [0.02, 0.034, 0.048] : [0.012, 0.024]) add(shell(m, B.head, { off, color: hair, color2: '#' + new T.Color(hair).multiplyScalar(2.1).getHexString(), rough: 1, keep: `p.y < 0.885 && p.y > ${v ? '0.715' : '0.765'} && p.z < 0.045 && sin(p.x * ${v ? '95.0' : '130.0'} + p.y * 40.0) * sin(p.y * ${v ? '90.0' : '125.0'} + p.z * 60.0) * sin(p.z * ${v ? '95.0' : '130.0'} + 1.0) > ${(off * 6 - 0.35).toFixed(3)}`, band: 'sin(p.x * 260.0 + p.y * 150.0) * sin(p.z * 240.0) > 0.25' })); }   // the look he chose: a young beard, side locks (straight or curled)
  if (K && K.style === 'beard' && !girl) add(shell(m, B.head, { off: 0.006, color: hair, color2: '#' + new T.Color(hair).multiplyScalar(1.5).getHexString(), rough: 1, keep: 'p.z > -0.05 && p.y < 0.752 + 0.008 * sin(p.x * 190.0 + p.z * 150.0) - 0.075 * smoothstep(0.075, 0.03, abs(p.x)) * step(0.04, p.z) && p.y > 0.645', band: 'sin(p.x * 420.0 + sin(p.y * 160.0) * 2.0 + p.z * 380.0) > 0.35' }));
  if (K && /^peot/.test(K.style) && !girl) for (const s of [-1, 1]) {
    const c = K.style === 'peotCurl', P = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * (c ? 9 : 2), r = (c ? 0.0115 : 0.006) * Math.min(1, t * 6); P.push(new T.Vector3(s * (0.112 + 0.02 * t) + Math.cos(a) * r, 0.835 - t * (c ? 0.16 : 0.155), 0.008 + t * 0.03 + Math.sin(a) * r)); }
    const q = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(P), 80, c ? 0.0085 : 0.0145, 9), std(hair, { roughness: 1 })); const g = new T.Group(); g.add(q); add(tie(m, /Head$/, g));
  }
  for (const id of Object.values(O)) {
    if (!id) continue; const C = COL[fin(id)] || COL.ragil, c2 = C.band || C.leather;
    if (id === 'base-band') { if (o.band) add(shell(m, B.head, { off: 0.016, color: o.band, keep: 'abs(p.y - 0.865 - p.z * 0.25) < 0.02' })); }
    else if (id === 'wear-1-1') {   // the hewer's leather apron: a bib, a skirt, its strings
      add(shell(m, B.torso, { off: 0.026, color: C.leather, color2: c2, rough: 0.6, keep: 'p.z > 0.02 && p.y > -0.4 && p.y < 0.42 && abs(p.x) < (p.y > 0.12 ? 0.1 : 0.17)', band: 'p.y < -0.375 || abs(p.x) > (p.y > 0.12 ? 0.088 : 0.158)' }));
      add(shell(m, B.torso, { off: 0.024, color: c2, keep: 'abs(p.y - 0.12) < 0.013' }));
    } else if (id === 'wear-1-2') add(shell(m, B.hand, { off: 0.009, color: C.leather, color2: c2, rough: 0.6, band: 'p.y > -0.03' }));
    else if (id === 'wear-1-3') add(tie(m, /Head$/, cloth(girl, { front: 0.868, back: 0.47, c: C.cloth, c2 })));   // the sun cloth: smooth over the curls, falling behind
    else if (id === 'wear-1-4') add(shell(m, B.foot, { off: 0.009, color: C.leather, color2: c2, rough: 0.6, keep: 'p.y < -0.975 || abs(p.z - 0.1) < 0.014 || abs(p.z - 0.035) < 0.014 || abs(p.y + 0.9) < 0.013', band: 'p.y > -0.975' }));
    else if (id === 'wear-0-2') add(shell(m, B.arm, { off: 0.018, color: C.cloth, color2: c2, keep: 'p.y < 0.53 && p.y > 0.3', band: 'abs(p.y - 0.325) < 0.012 || abs(p.y - 0.46) < 0.012' }));
    else if (id === 'wear-0-4' || id === 'excel-03') {
      const M = id === 'excel-03'; add(shell(m, B.torso, { off: 0.024, color: M ? '#6A3E20' : '#C2A36C', color2: M ? '#C99A2E' : '#8E3F2E', rough: M ? 0.45 : 0.9, keep: `abs(p.y - ${waist}) < 0.034`, band: M ? `abs(abs(p.y - ${waist}) - 0.028) < 0.006` : 'abs(fract(p.x * 14.0 + p.z * 14.0 + p.y * 9.0) - 0.5) < 0.12' }));
      if (M) { const k = new T.Mesh(new T.TorusGeometry(0.03, 0.009, 6, 18), std('#C99A2E', { metalness: 0.6, roughness: 0.3 })); k.position.set(0, waist, girl ? 0.165 : 0.178); add(tie(m, /Hips$/, k)); }
    } else if (id === 'excel-02') add(tie(m, /Head$/, cloth(girl, { front: 0.885, back: 0.82, c: '#F4EFE2', c2: '#C99A2E', tall: 0.05, ribs: true })));
    else if (id === 'wear-0-1') {   // the scrolls' leather bag, its strap across the chest
      add(shell(m, B.chest, { off: 0.026, color: C.leather, rough: 0.6, keep: 'abs(p.x * 0.75 - (p.y - 0.34) * 0.66) < 0.017' }));
      const g = new T.Group(), b = new T.Mesh(new T.CylinderGeometry(0.058, 0.058, 0.3, 16), std(C.leather)), cap = new T.Mesh(new T.CylinderGeometry(0.063, 0.063, 0.05, 16), std(c2)); cap.position.y = 0.15; g.add(b, cap);
      for (const y of [-0.08, 0.06]) { const r = new T.Mesh(new T.TorusGeometry(0.059, 0.007, 5, 18), std(c2)); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); }
      for (const [x, z] of [[-0.02, 0.012], [0.022, -0.01]]) { const s = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.1, 10), std('#EADFBE')); s.position.set(x, 0.2, z); g.add(s); }
      g.position.set(0.02, 0.34, -0.23); g.rotation.z = -0.75; add(tie(m, /Spine2$/, g));
    } else if (id === 'wear-0-3') {   // the wax tablets' case on the hip
      const g = new T.Group(), b = new T.Mesh(new T.BoxGeometry(0.05, 0.15, 0.13), std(C.leather)), f = new T.Mesh(new T.BoxGeometry(0.058, 0.06, 0.134), std(c2)), t = new T.Mesh(new T.BoxGeometry(0.03, 0.03, 0.11), std('#D8B06A')); f.position.y = 0.05; t.position.y = 0.085; g.add(b, f, t);
      g.position.set(-0.225, 0.04, 0.03); add(tie(m, /Hips$/, g)); if (!O.waist) add(shell(m, B.torso, { off: 0.02, color: C.leather, keep: 'abs(p.y - 0.12) < 0.014' }));
    }
  }
  if (o.tool && o.toolMesh) {
    const t = o.toolMesh; if (o.tool === 'hand') { t.scale.setScalar(0.42); t.position.set(-0.455, -0.13, 0.035); t.rotation.set(1.2, 0, 0); add(tie(m, /RightHand$/, t)); }
    else { t.scale.setScalar(0.3); t.position.set(0.235, 0.02, 0.0); t.rotation.set(Math.PI, 0, 0.12); add(tie(m, /Hips$/, t)); }
  }
  return () => { for (const x of out) { try { if (x.parent) x.parent.remove(x); x.traverse((n) => { if (n.material && n.material.dispose) n.material.dispose(); }); } catch (e) { /* */ } } };
}

/** a head without its turban (the lot is counted from the man whose turban was lifted off, Yoma 25a): on this one man the white of the hat is
 *  drawn in to the size of a head of hair and coloured as short curls → a function that puts the hat back */
export function gluyRosh(F, hair = '#2A1C14') {
  if (!OR || !F || !F.model) return () => {};
  const back = []; F.model.traverse((n) => {
    if (!n.isSkinnedMesh || n.name === 'levush' || !n.material || !n.material.map) return;
    const old = n.material, m = old.clone(), prev = old.onBeforeCompile, key = old.customProgramCacheKey ? old.customProgramCacheKey() : '', c = new T.Color(hair);
    m.onBeforeCompile = function (s, r) {
      if (prev) prev.call(this, s, r); s.uniforms.uSear = { value: c };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRosh;').replace('#include <begin_vertex>', `#include <begin_vertex>
 { vec4 q = bindMatrix * vec4(position, 1.0); vRosh = q.xyz; float k = smoothstep(0.84, 0.92, q.y); vec3 o = vec3(0.0, 0.84, 0.0); q.xyz = mix(q.xyz, o + (q.xyz - o) * vec3(0.84, 0.68, 0.84) + 0.006 * vec3(sin(q.y * 190.0), sin(q.x * 170.0 + q.z * 120.0), sin(q.x * 200.0)), k); transformed += (inverse(bindMatrix) * q).xyz - position; }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRosh; uniform vec3 uSear;').replace('#include <color_fragment>', `#include <color_fragment>
 if (vRosh.y > 0.72) { float hi = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)), lo = min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b)); float w = max(smoothstep(0.93, 0.95, vRosh.y), smoothstep(0.62, 0.74, lo / max(hi, 0.01)) * smoothstep(0.16, 0.3, lo) * smoothstep(0.78, 0.82, vRosh.y));
  diffuseColor.rgb = mix(diffuseColor.rgb, uSear * (0.8 + 0.5 * smoothstep(0.1, 0.9, sin(vRosh.x * 210.0 + sin(vRosh.y * 90.0)) * sin(vRosh.z * 190.0 + vRosh.y * 160.0))), w); }`);
    };
    m.customProgramCacheKey = () => key + 'gluy'; n.material = m; back.push(() => { n.material = old; m.dispose(); });
  });
  return () => { for (const f of back) f(); };
}
