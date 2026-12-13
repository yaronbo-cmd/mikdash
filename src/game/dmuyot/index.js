/* ── m168 (build 168) ── dmuyot/index.js — THE MESHY FIGURES: 17 rigged, animated characters made in Meshy (13.12.2026, ירון's
 * choice), packed small by tools/meshy-pack.mjs (≈ 210 KB each: 5K triangles, one 512² colour map, 9 clips at 15 fps) and inlined
 * in the page. ONE module for every place in the game that shows a person.
 *
 *   loadDmut(id)              → Promise<{ scene, clips }>  (parsed once, cached; CSP-safe: base64 → ArrayBuffer → parse, no fetch)
 *   createDmut(id, o)         → a figure: { root, model, ready, play(act, opt), update(dt), bone(name), hand('R'|'L'), head(),
 *                                 setHeight(h), follow(fn), state(), destroy() }
 *   DMUT                      the registry (id → { he, role, female })
 *   ACTS                      act → clip name (the clip that plays for "walk", "hammer", "carry" …)
 *   GOVA                      the heights (amot), the ONE place: see gova.js
 *
 * Off switch: `?dmut=0` in the address (or globalThis.__DMUT_OFF) keeps every old figure, byte for byte as build 166.
 * Never a Divine Name. ── /m168 ── */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as SU from 'three/addons/utils/SkeletonUtils.js';
import { GOVA, dmutOn } from './gova.js';
import F01 from '../../../assets/dmuyot/01-naar-avoda-v2.glb';
import F02 from '../../../assets/dmuyot/02-naara-avoda.glb';
import F03 from '../../../assets/dmuyot/03-naar-kehuna.glb';
import F04 from '../../../assets/dmuyot/04-naara-chag.glb';
import F05 from '../../../assets/dmuyot/05-naar-zakan-avoda.glb';
import F06 from '../../../assets/dmuyot/06-naar-zakan-kehuna.glb';
import F07 from '../../../assets/dmuyot/07-kohen-gadol-zahav.glb';
import F08 from '../../../assets/dmuyot/08-kohen-gadol-lavan.glb';
import F09 from '../../../assets/dmuyot/09-kohen-memune.glb';
import F10 from '../../../assets/dmuyot/10-kohen-shura.glb';
import F11 from '../../../assets/dmuyot/11-levi-meshorer.glb';
import F12 from '../../../assets/dmuyot/12-levi-shoer.glb';
import F13 from '../../../assets/dmuyot/13-uman-bniya.glb';
import F14 from '../../../assets/dmuyot/14-menahel-avoda.glb';
import F15 from '../../../assets/dmuyot/15-socher.glb';
import F16 from '../../../assets/dmuyot/16-ole-regel.glb';
import F17 from '../../../assets/dmuyot/17-olat-regel.glb';

export { GOVA, dmutOn };

/** the registry: the figures as Meshy made them (assets/dmuyot/meshy/README-he.md on branch claude/project-thread-dfaug1) */
export const DMUT = Object.freeze({
  'naar-avoda': { url: F01, he: 'נער בבגדי עבודה', role: 'avoda' },
  'naara-avoda': { url: F02, he: 'נערה בבגדי עבודה', role: 'avoda', female: true },
  'naar-kehuna': { url: F03, he: 'נער בבגדי כהונה', role: 'kohen' },
  'naara-chag': { url: F04, he: 'נערה בבגדי חג', role: 'olah', female: true },
  'naar-zakan-avoda': { url: F05, he: 'נער עם זקן, בגדי עבודה', role: 'avoda' },
  'naar-zakan-kehuna': { url: F06, he: 'נער עם זקן, בגדי כהונה', role: 'kohen' },
  'kohen-gadol-zahav': { url: F07, he: 'כהן גדול, בגדי זהב', role: 'gadol' },
  'kohen-gadol-lavan': { url: F08, he: 'כהן גדול, בגדי לבן', role: 'gadol-lavan' },
  'kohen-memune': { url: F09, he: 'כהן ממונה', role: 'memune' },
  'kohen-shura': { url: F10, he: 'כהן מן השורה', role: 'kohen' },
  'levi-meshorer': { url: F11, he: 'לוי משורר', role: 'levi' },
  'levi-shoer': { url: F12, he: 'לוי שוער', role: 'levi' },
  'uman-bniya': { url: F13, he: 'אומן בנייה', role: 'uman' },
  'menahel-avoda': { url: F14, he: 'מנהל עבודה', role: 'menahel' },
  socher: { url: F15, he: 'סוחר', role: 'socher' },
  'ole-regel': { url: F16, he: 'עולה רגל', role: 'olah' },
  'olat-regel': { url: F17, he: 'עולת רגל', role: 'olah', female: true },
});

/** act → the clip's name (the first one the figure has). The v3 files (Meshy thread, 13.12) add Idle, Kneel_Both_Knees (כריעה,
 *  Berakhot 34b), Full_Prostration (השתחוויה) and Rope_Pull_Lean_Back (the new rope pull; the old one "looks like breakdance").
 *  Until a figure has them, `idle` is a still frame of the walk with breathing (see idleClip), and kneel/bow fall back to the pick-up.
 *  Full_Prostration moves the root forward: the hips' x/z are pinned for it (PIN_ROOT) */
export const ACTS = Object.freeze({
  idle: ['Idle'],
  walk: ['Walking'],
  run: ['Running'],
  carry: ['Back_Carry_Shoulder'],
  pull: ['Rope_Pull_Lean_Back', 'Rope_Pull_Standing'],
  climb: ['Walk_Up_Stairs'],
  hammer: ['Heavy_Hammer_Swing'],
  pickup: ['Male_Bend_Over_Pick_Up', 'Female_Bend_Over_Pick_Up_Inspect'],
  push: ['Push_and_Walk_Forward'],
  cheer: ['Victory_Cheer'],
  kneel: ['Kneel_Both_Knees', 'Male_Bend_Over_Pick_Up', 'Female_Bend_Over_Pick_Up_Inspect'],
  bow: ['Full_Prostration', 'Kneel_Both_Knees', 'Male_Bend_Over_Pick_Up', 'Female_Bend_Over_Pick_Up_Inspect'],
});
/** the acts that play once and hold their last frame (the rest loop) */
const ONCE = new Set(['pickup', 'kneel', 'bow', 'cheer']);

/** the Meshy rig's bones the game reaches for (mixamo names as three.js keeps them: GLTFLoader drops the ':' of "mixamorig:Hips") */
export const BONE = Object.freeze({
  hips: 'mixamorigHips', spine: 'mixamorigSpine', spine1: 'mixamorigSpine1', spine2: 'mixamorigSpine2', neck: 'mixamorigNeck', head: 'mixamorigHead',
  armL: 'mixamorigLeftArm', foreL: 'mixamorigLeftForeArm', handL: 'mixamorigLeftHand', armR: 'mixamorigRightArm', foreR: 'mixamorigRightForeArm', handR: 'mixamorigRightHand',
  shL: 'mixamorigLeftShoulder', shR: 'mixamorigRightShoulder',
  thighL: 'mixamorigLeftUpLeg', shinL: 'mixamorigLeftLeg', footL: 'mixamorigLeftFoot', thighR: 'mixamorigRightUpLeg', shinR: 'mixamorigRightLeg', footR: 'mixamorigRightFoot',
});

const CACHE = new Map();
let LOADER = null;
function b64ToBuf(url) {
  const i = url.indexOf(','), s = atob(url.slice(i + 1)), n = s.length, u = new Uint8Array(n);
  for (let k = 0; k < n; k++) u[k] = s.charCodeAt(k);
  return u.buffer;
}
/** the figure's glTF, parsed once (never fetch a data: URL: the artifact frame's CSP refuses it — docs in mikdash-artifact-csp) */
export function loadDmut(id) {
  const R = DMUT[id]; if (!R) return Promise.reject(new Error('dmut: no figure ' + id));
  if (CACHE.has(id)) return CACHE.get(id);
  if (!LOADER) { LOADER = new GLTFLoader(); try { LOADER.setMeshoptDecoder(MeshoptDecoder); } catch (e) { /* */ } }
  const p = new Promise((res, rej) => {
    try {
      LOADER.parse(b64ToBuf(R.url), '', (g) => {
        const h = new THREE.Box3().setFromObject(g.scene).getSize(new THREE.Vector3()).y || 1.9;
        g.scene.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = false; n.frustumCulled = false; if (n.material) { n.material.roughness = 0.85; n.material.metalness = 0; } } });
        const clips = {}; for (const c of g.animations) { pinRoot(c); clips[c.name] = c; }
        if (!clips.Idle && clips.Walking) clips.Idle = idleClip(clips.Walking, g.scene);
        res({ scene: g.scene, clips, h });
      }, (e) => rej(e));
    } catch (e) { rej(e); }
  });
  CACHE.set(id, p);
  return p;
}

/** the game moves the figure: a clip that walks its hips away (the prostration, the push) keeps them over the feet — every
 *  hips x/z key = the first one's (the height stays: kneeling and lying down still go down) */
function pinRoot(c) {
  const t = c.tracks.find((k) => k.name === BONE.hips + '.position'); if (!t) return;
  const v = t.values, x0 = v[0], z0 = v[2];
  for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; }
}
/** until the real Idle comes: the walk's frame where the feet pass each other (the legs closest), held, with a slow breath
 *  in the spine and a small sway — a 4-second loop */
function idleClip(walk, scene) {
  const tracks = [], T = [0, 2, 4];
  const thighL = walk.tracks.find((t) => t.name === BONE.thighL + '.quaternion'), thighR = walk.tracks.find((t) => t.name === BONE.thighR + '.quaternion');
  let best = 0;
  if (thighL && thighR) {
    let bv = 1e9; const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
    for (let i = 0; i < thighL.times.length; i++) { q1.fromArray(thighL.values, i * 4); q2.fromArray(thighR.values, i * 4); const d = q1.angleTo(q2); if (d < bv) { bv = d; best = thighL.times[i]; } }
  }
  for (const t of walk.tracks) {
    const k = t.getValueSize(), v = new Float32Array(k), i = Math.max(0, t.times.findIndex((x) => x >= best));
    for (let c = 0; c < k; c++) v[c] = t.values[i * k + c];
    if (t.name === BONE.spine1 + '.quaternion') {   // the breath: the chest rises a little and falls
      const q0 = new THREE.Quaternion().fromArray(v), qb = q0.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -0.035));
      tracks.push(new THREE.QuaternionKeyframeTrack(t.name, T, [...q0.toArray(), ...qb.toArray(), ...q0.toArray()]));
    } else if (t.name === BONE.armL + '.quaternion' || t.name === BONE.armR + '.quaternion') {   // the arms hang a touch nearer the body
      tracks.push(new THREE.QuaternionKeyframeTrack(t.name, [0], Array.from(v)));
    } else {
      const vals = []; for (let j = 0; j < T.length; j++) vals.push(...v);
      tracks.push(t instanceof THREE.QuaternionKeyframeTrack ? new THREE.QuaternionKeyframeTrack(t.name, T, vals) : new THREE.VectorKeyframeTrack(t.name, T, vals));
    }
  }
  return new THREE.AnimationClip('Idle', 4, tracks);
}

/** which clip an act plays on this figure */
export function clipFor(clips, act) {
  const names = ACTS[act] || [act];
  for (const n of names) if (clips[n]) return clips[n];
  return null;
}

/**
 * createDmut(id, { scene, height (amot, default GOVA.adam), yaw (model's facing offset) }) → figure.
 * The model faces +z (Meshy's front) and stands with its feet at y 0 of `root`.
 */
export function createDmut(id, o = {}) {
  const root = new THREE.Group(); root.name = 'dmut:' + id; root.visible = false;
  const st = { loaded: false, err: null, mixer: null, clips: {}, cur: null, act: '', bones: {}, model: null, h: 1.9, height: o.height || GOVA.adam, t: 0, once: null, follow: null, px: NaN, pz: NaN, sp: 0 };
  if (o.scene) o.scene.add(root);
  const ready = loadDmut(id).then((g) => {
    const model = SU.clone(g.scene); st.model = model; st.h = g.h; st.clips = g.clips;
    model.traverse((n) => { if (n.isBone || n.type === 'Bone') st.bones[n.name] = n; });
    root.add(model); st.mixer = new THREE.AnimationMixer(model);
    api.setHeight(st.height);
    st.loaded = true; root.visible = o.visible !== false;
    play(o.act || 'idle');
    return true;
  }).catch((e) => { st.err = String(e && (e.message || e)); return false; });
  function play(act, opt = {}) {
    if (!st.mixer) { st.want = [act, opt]; return false; }
    const clip = clipFor(st.clips, act); if (!clip) return false;
    if (st.act === act && !opt.restart) { if (st.cur && opt.speed) st.cur.setEffectiveTimeScale(opt.speed); return true; }
    const a = st.mixer.clipAction(clip); a.reset(); a.enabled = true; a.setEffectiveTimeScale(opt.speed || 1); a.setEffectiveWeight(1);
    const once = opt.once != null ? opt.once : ONCE.has(act);
    if (once) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } else a.setLoop(THREE.LoopRepeat, Infinity);
    if (st.cur && st.cur !== a) a.crossFadeFrom(st.cur, opt.fade != null ? opt.fade : 0.2, true);
    if (opt.at != null) a.time = opt.at * clip.duration;
    a.play(); st.cur = a; st.act = act;
    st.once = once ? { until: st.t + (clip.duration - (a.time || 0)) / (opt.speed || 1), then: opt.then || null } : null;
    return true;
  }
  function update(dt) {
    st.t += dt;
    if (!st.loaded) return;
    if (st.follow) {   // a source moves him: position, facing, and the walk/run/idle by his pace (an act plays out first)
      const p = st.follow(); if (p) {
        root.position.set(p.x, p.y, p.z); root.rotation.y = p.yaw || 0; root.visible = p.vis !== false;
        if (Number.isFinite(st.px) && dt > 0) { const d = Math.hypot(p.x - st.px, p.z - st.pz) / dt; st.sp = d > 80 ? st.sp : st.sp + (d - st.sp) * Math.min(1, dt * 8); }
        st.px = p.x; st.pz = p.z;
        if (!st.once && !p.act) { const k = st.height / 3.5, want = st.sp >= 9 * k ? 'run' : st.sp >= 0.6 * k ? 'walk' : 'idle'; play(want, { speed: want === 'walk' ? Math.max(0.6, Math.min(1.6, st.sp / (2.6 * k))) : want === 'run' ? Math.max(0.8, Math.min(1.5, st.sp / (11 * k))) : 1 }); }
        else if (p.act && p.act !== st.act) play(p.act, p.actOpt || {});
      }
    }
    if (st.once && st.t >= st.once.until) { const th = st.once.then; st.once = null; if (th) play(th); }
    st.mixer.update(dt);
  }
  const v = new THREE.Vector3();
  const at = (name) => { const b = st.bones[BONE[name] || name]; if (!b) return null; b.getWorldPosition(v); return { x: v.x, y: v.y, z: v.z }; };
  const api = {
    id, root, ready, play, update,
    get model() { return st.model; }, get loaded() { return st.loaded; }, get err() { return st.err; }, get act() { return st.act; }, get clips() { return Object.keys(st.clips); },
    get mixer() { return st.mixer; },
    bone: (name) => st.bones[BONE[name] || name] || null, at, hand: (s) => at(s === 'L' ? 'handL' : 'handR'), head: () => at('head'),
    /** the figure's height in world units (amot); its model is 1.9 Meshy units tall */
    setHeight(h) { st.height = h; if (st.model) st.model.scale.setScalar(h / st.h); return api; },
    get height() { return st.height; },
    follow(fn) { st.follow = fn; return api; },
    state: () => ({ id, loaded: st.loaded, err: st.err, act: st.act, sp: +st.sp.toFixed(2), h: +st.height.toFixed(2), vis: root.visible, pos: [+root.position.x.toFixed(1), +root.position.y.toFixed(1), +root.position.z.toFixed(1)] }),
    destroy() { try { if (root.parent) root.parent.remove(root); if (st.mixer) st.mixer.stopAllAction(); } catch (e) { /* */ } },
  };
  return api;
}

/** a figure for a role (the crews, the shift, the pilgrims): the ids that fit, chosen by a seed so a person keeps his face */
export const ROLE_IDS = Object.freeze({
  kohen: ['kohen-shura', 'naar-kehuna', 'naar-zakan-kehuna'],
  gadol: ['kohen-gadol-zahav'], 'gadol-lavan': ['kohen-gadol-lavan'],
  memune: ['kohen-memune'], levi: ['levi-meshorer', 'levi-shoer'],
  avoda: ['uman-bniya', 'naar-avoda', 'naar-zakan-avoda'], uman: ['uman-bniya'], menahel: ['menahel-avoda'],
  olah: ['ole-regel', 'olat-regel', 'naara-chag'], socher: ['socher'],
});
export function idFor(role, seed = 0) { const L = ROLE_IDS[role] || ROLE_IDS.kohen; return L[Math.abs(seed | 0) % L.length]; }

if (typeof globalThis !== 'undefined') globalThis.__DMUT = { DMUT, ACTS, GOVA, loadDmut, createDmut, idFor, on: dmutOn };
