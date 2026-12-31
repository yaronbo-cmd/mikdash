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
import { TZ5 } from '../olam/tnu-tzevet.js';   // ── tzevet-5 ── (one switch: ?tzevet=0 = as before)
import { addLife } from './life.js';   // ── m168c ──
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as SU from 'three/addons/utils/SkeletonUtils.js';
import { GOVA, dmutOn, bodyH, VARY } from './gova.js';
import { arbaClips } from './arba.js';
import { TNUOT, cutActs, CUT, LEAN, FIST } from './tnuot.js';   // ── tzevet-7 ── (the acts cut from our own clips)
import { YAD, curl, gripAt } from './yad.js';   // ── tzevet-7 ──
import { giborA } from './gibor.js';   // ── m168h ── the player's own figure never walks in the crowd

export { GOVA, dmutOn };
export { CREW_K, HERO_K } from './gova.js';

/** the registry: the figures as Meshy made them (assets/dmuyot/meshy/README-he.md on branch claude/project-thread-dfaug1) */
export const DMUT = Object.freeze({
  'naar-avoda': { he: 'נער בבגדי עבודה', role: 'avoda' },
  'naara-avoda': { he: 'נערה בבגדי עבודה', role: 'avoda', female: true },
  'naar-kehuna': { he: 'נער בבגדי כהונה', role: 'kohen' },
  'naara-chag': { he: 'נערה בבגדי חג', role: 'olah', female: true },
  'naar-zakan-avoda': { he: 'נער עם זקן, בגדי עבודה', role: 'avoda' },
  'naar-zakan-kehuna': { he: 'נער עם זקן, בגדי כהונה', role: 'kohen' },
  'kohen-gadol-zahav': { he: 'כהן גדול, בגדי זהב', role: 'gadol' },
  'kohen-gadol-lavan': { he: 'כהן גדול, בגדי לבן', role: 'gadol-lavan' },
  // ── m168d ── the animals (v3: a four-legged rig, 6 clips; ירון 13.12: "החיות אינן נראות טבעיות", no motion): animal: true
  // ── m168e ── ירון 14.12: the lamb's fawn_idle01 sniff folds its head into its body ("טו מאצ'") → never for the lamb (skip);
  // the goat also white, brown and spotted: the same model, its texture recoloured in code (TINT); the two birds (no clips: tziporim.js)
  keves: { he: 'כבש (איל)', role: 'animal', animal: true, arba: true }, 'keves-v3': { he: 'כבש (הקודם)', role: 'animal', animal: true, skip: ['fawn_idle01'] }, par: { he: 'פר', role: 'animal', animal: true },
  chamor: { he: 'חמור', role: 'animal', animal: true }, gamal: { he: 'גמל', role: 'animal', animal: true },   // ── bamai-30 ──
  sair: { he: 'שעיר', role: 'animal', animal: true }, 'shor-masa': { he: 'שור משא', role: 'animal', animal: true },
  'sair-lavan': { he: 'שעיר לבן', role: 'animal', animal: true, file: 'sair', tint: 'lavan' },
  'sair-chum': { he: 'שעיר חום', role: 'animal', animal: true, file: 'sair', tint: 'chum' },
  'sair-menumar': { he: 'שעיר מנומר', role: 'animal', animal: true, file: 'sair', tint: 'menumar' },
  tor: { he: 'תור', role: 'bird', animal: true, bird: true }, 'ben-yona': { he: 'בן יונה', role: 'bird', animal: true, bird: true },
  'yona-lavan': { he: 'יונה לבנה', role: 'bird', animal: true, bird: true, file: 'ben-yona', tint: 'yonaLavan' },
  'kohen-memune': { he: 'כהן ממונה', role: 'memune' },
  'kohen-shura': { he: 'כהן מן השורה', role: 'kohen' },
  'levi-meshorer': { he: 'לוי משורר', role: 'levi' },
  'levi-shoer': { he: 'לוי שוער', role: 'levi' },
  'uman-bniya': { he: 'אומן בנייה', role: 'uman' },
  'menahel-avoda': { he: 'מנהל עבודה', role: 'menahel' },
  socher: { he: 'סוחר', role: 'socher' },
  'ole-regel': { he: 'עולה רגל', role: 'olah' },
  'olat-regel': { he: 'עולת רגל', role: 'olah', female: true },
  // ── m168f ── variety (ירון 14.12 "גיוון … נדרש"): darker skin and a curly black beard, an old man, a woman, a boy of ~10, a sturdy builder
  'ole-regel-kehe': { he: 'עולה רגל, עור כהה', role: 'olah' }, 'ole-regel-zaken': { he: 'עולה רגל זקן', role: 'olah' },
  'isha-ola-regel': { he: 'אישה עולת רגל', role: 'olah', female: true }, yeled: { he: 'ילד כבן עשר', role: 'olah', scale: 0.72 },
  'banai-chason': { he: 'בנאי חסון', role: 'avoda' },
  // ── m168h ── the heroes (dmuyot/gibor.js): as crowd figures a child is ×0.72; as the player the body is fitted to the rig (noScale)
  'yeled-kehe': { he: 'ילד, עור כהה', role: 'olah', scale: 0.72 }, 'yalda-a': { he: 'ילדה', role: 'olah', female: true, scale: 0.72 },
  'yalda-b': { he: 'ילדה, עור כהה', role: 'olah', female: true, scale: 0.72 },
  'kohen-tzair-bahir': { he: 'כהן צעיר', role: 'kohen' }, 'kohen-tzair-kehe': { he: 'כהן צעיר, עור כהה', role: 'kohen' },
  // ── yaron 25.12.2026 ("מאשר") ── eight new people. Their files carry only the walk and the run; every other act comes from the figure named in `acts`
  // (the same skeleton; lend() below), and the young builder goes about in three more colours of tunic
  'levi-tzair': { he: 'לוי צעיר', role: 'levi', acts: 'levi-meshorer' }, 'kohen-zaken': { he: 'כהן זקן', role: 'kohen', acts: 'levi-meshorer' },
  // ── leviim ── (their dress is not described: undyed and faintly dyed wool, so that twelve in a row are twelve men)
  'levi-tzair-tchelet': { he: 'לוי צעיר, כותונת תכלכלה', role: 'levi', acts: 'levi-meshorer', file: 'levi-tzair', tint: 'lTchelet' }, 'levi-meshorer-chum': { he: 'לוי משורר, כותונת חומה בהירה', role: 'levi', file: 'levi-meshorer', tint: 'lChum' }, 'levi-shoer-afor': { he: 'לוי, כותונת אפרפרה', role: 'levi', file: 'levi-shoer', tint: 'lAfor' },
  'banai-zaken': { he: 'רב־בנאים זקן', role: 'uman', acts: 'levi-meshorer' }, 'banai-tzair': { he: 'בנאי צעיר', role: 'avoda', acts: 'levi-meshorer' },
  'banai-tzair-kachol': { he: 'בנאי צעיר, כותונת כחולה', role: 'avoda', acts: 'levi-meshorer', file: 'banai-tzair', tint: 'bKachol' }, 'banai-tzair-adom': { he: 'בנאי צעיר, כותונת אדמדמה', role: 'avoda', acts: 'levi-meshorer', file: 'banai-tzair', tint: 'bAdom' },
  'banai-tzair-yarok': { he: 'בנאי צעיר, כותונת ירקרקה', role: 'avoda', acts: 'levi-meshorer', file: 'banai-tzair', tint: 'bYarok' },
  'isha-tzeira': { he: 'אישה צעירה', role: 'olah', female: true, acts: 'levi-meshorer' }, 'isha-zkena': { he: 'אישה זקנה', role: 'olah', female: true, acts: 'levi-meshorer' },
  melech: { he: 'המלך בהקהל', role: 'melech', acts: 'levi-meshorer' }, yamai: { he: 'ימאי מיפו', role: 'yamai', acts: 'levi-meshorer' },
});

/** act → the clip's name (the first one the figure has). The v3 files (Meshy thread, 13.12) add Idle, Kneel_Both_Knees (כריעה,
 *  Berakhot 34b), Full_Prostration (השתחוויה) and Rope_Pull_Lean_Back (the new rope pull; the old one "looks like breakdance").
 *  Until a figure has them, `idle` is a still frame of the walk with breathing (see idleClip), and kneel/bow fall back to the pick-up.
 *  Full_Prostration moves the root forward: the hips' x/z are pinned for it (PIN_ROOT) */
export const ACTS = Object.freeze({
  idle: ['Idle', 'cattle_idle', 'horse_Idle'],
  walk: ['Walking', 'cattle_Fwalk', 'horse_Walk'],
  run: ['Running', 'cattle_Frun', 'horse_Canter'],
  graze: ['fawn_idle01', 'cattle_idle01', 'horse_Idle1'], alert: ['cattle_alert', 'horse_Idle1'],   // ── m168d ── (the animals' clips)
  carry: ['Back_Carry_Shoulder'],
  pull: ['Rope_Pull_Lean_Back', 'Rope_Pull_Standing'],
  climb: ['Walk_Up_Stairs'],
  hammer: ['Heavy_Hammer_Swing'],
  pickup: ['Male_Bend_Over_Pick_Up', 'Female_Bend_Over_Pick_Up_Inspect'],
  push: ['Push_and_Walk_Forward'],
  cheer: ['Victory_Cheer'],
  kneel: ['Kneel_Both_Knees', 'Male_Bend_Over_Pick_Up', 'Female_Bend_Over_Pick_Up_Inspect'],
  gchisel: ['Kneel_Chisel', 'Kneel_Both_Knees'], gpush: ['Push_Standing', 'Push_and_Walk_Forward'], gslat: ['Place_Slat', 'Idle'],   // ── gader ── (made for the fence: gaderClips)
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
/** rule 67 r1 (Gemini): a soft warm rim so a figure reads against a bright floor seen from above (the old figures had an outline);
 *  shared by every clone of the figure, one shader variant */
function rim(m) {   // ── tzevet-5 ── (R12: the edge shone in full by night: glass ghosts; now it follows the hour's light, and a normal turned away counts as turned to the eye)
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float dn = dot(normalize(normal), normalize(vViewPosition)), fr = 1.0 - clamp(${TZ5 ? 'abs(dn)' : 'dn'}, 0.0, 1.0), lit = 1.0;
        ${TZ5 ? '#if NUM_DIR_LIGHTS > 0\n lit = clamp(max(directionalLights[0].color.r, max(directionalLights[0].color.g, directionalLights[0].color.b)) / 2.6, 0.05, 1.0);\n #endif' : ''}
        diffuseColor.rgb *= mix(1.0, 0.38, smoothstep(0.55, 0.95, fr));   /* r2: a dark edge, the outline's job without a hull */
        totalEmissiveRadiance += vec3(1.0, 0.9, 0.72) * pow(fr, 3.0) * 0.18 * lit; }`);
  };
  m.customProgramCacheKey = () => 'dmut-rim';
}
/** a soft round shadow under a figure's feet (one texture, one material for all) */
let BLOB = null;
export function blobShadow(r) {
  if (!BLOB) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    BLOB = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, 2 * r).rotateX(-Math.PI / 2), BLOB); m.position.y = 0.04; m.renderOrder = 1; m.name = 'blob'; return m;
}
/* ── m168e ── THE SUN'S SHADOW (ירון 14.12 "נראה שאין צל לדמויות"): the world's shadow map is drawn once (renderer.shadowMap
 * .autoUpdate false: the walls and columns), so a figure that moves casts nothing in it. Each figure gets a soft shadow of its own on
 * the floor, cast away from the sun (the scene's directional light): long at dawn and dusk, short at noon, faint by the moon, none
 * with the sun under the horizon. One texture, one material; its place is set just before it is drawn (onBeforeRender). */
let SUNM = null, SUNL = null;
const _sp = new THREE.Vector3(), _sd = new THREE.Vector3(), _st = new THREE.Vector3(), _sq = new THREE.Quaternion(), _ss = new THREE.Vector3(), _sy = new THREE.Vector3(0, 1, 0);
function findSun(scene) { let best = null; scene.traverse((n) => { if (n.isDirectionalLight && (!best || (n.castShadow && !best.castShadow) || n.intensity > best.intensity)) best = n; }); return best; }
export function sunShadow(anchor, heightFn, widthK = 0.32, feetFn = null) {
  if (!SUNM) {   // a figure's shadow: darkest at the feet (the canvas top = the end at the feet), fading toward the head, soft sides
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), im = x.createImageData(64, 128);
    for (let j = 0; j < 128; j++) for (let i = 0; i < 64; i++) { const u = (i + 0.5) / 32 - 1, v = (j + 0.5) / 128, w = Math.max(0, 1 - Math.pow(Math.abs(u) / (0.95 - 0.35 * v), 2.2)), e = Math.min(1, j / 6) * Math.min(1, (128 - j) / 22);
      im.data[(j * 64 + i) * 4 + 3] = Math.round(255 * w * e * (0.95 - 0.55 * v)); }
    x.putImageData(im, 0, 0);
    SUNM = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: 0x1a1410, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, opacity: 0.55 });
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), SUNM); m.name = 'sun-shadow'; m.renderOrder = 1;
  m.matrixAutoUpdate = false; m.matrixWorldAutoUpdate = false; m.frustumCulled = false; m.castShadow = false;
  m.onBeforeRender = (r, scene) => {
    if (!SUNL || !SUNL.parent) SUNL = findSun(scene);
    const H = heightFn(); anchor.getWorldPosition(_sp); if (feetFn) { const fy = feetFn(); if (fy != null) _sp.y = fy; }
    if (!SUNL || !H) { m.matrixWorld.makeScale(0, 0, 0); return; }
    SUNL.getWorldPosition(_sd); SUNL.target.getWorldPosition(_st); _sd.sub(_st).normalize();
    const el = Math.asin(Math.max(-1, Math.min(1, _sd.y)));
    if (el < 0.04) { m.matrixWorld.makeScale(0, 0, 0); return; }
    const L = Math.min(2.4, 1 / Math.tan(el)) * H + widthK * H, ax = -_sd.x, az = -_sd.z, hl = Math.hypot(ax, az) || 1;
    _sq.setFromAxisAngle(_sy, Math.atan2(ax / hl, az / hl));
    _sp.x += ax / hl * (L / 2 - widthK * H * 0.25); _sp.z += az / hl * (L / 2 - widthK * H * 0.25); _sp.y += 0.03;
    _ss.set(widthK * H, 1, L); m.matrixWorld.compose(_sp, _sq, _ss);
    SUNM.opacity = Math.max(0.18, Math.min(0.72, 0.24 * SUNL.intensity));
  };
  anchor.add(m); return m;
}

/** rule 67 r2 (Gemini): a thin dark-brown outline round a figure (an inverted hull: the same skinned mesh, back faces, pushed out
 *  along the normals by a few hundredths of the model's height) — the old figures had one; it reads on the bright desert floor */
let OUTM = null;
export function addOutline(model, w = 0.012) {
  if (!OUTM) {
    OUTM = new THREE.MeshBasicMaterial({ color: 0x2a1a0e, side: THREE.BackSide });
    OUTM.onBeforeCompile = (sh) => { sh.uniforms.uOW = { value: w }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uOW;').replace('#include <skinning_vertex>', '#include <skinning_vertex>\ntransformed += normalize(objectNormal) * uOW;'); };
    OUTM.customProgramCacheKey = () => 'dmut-outline';
  }
  const list = []; model.traverse((n) => { if (n.isSkinnedMesh) list.push(n); });
  for (const n of list) {
    const o = new THREE.SkinnedMesh(n.geometry, OUTM); o.name = 'outline'; o.frustumCulled = false; o.castShadow = false;
    o.bind(n.skeleton, n.bindMatrix); n.parent.add(o); o.position.copy(n.position); o.quaternion.copy(n.quaternion); o.scale.copy(n.scale);
  }
}
/* ── m168e ── TINT: a figure's texture recoloured once per variant (ירון 14.12: "השעיר שחור, זה טוב נצטרך גם אחד לבן ואחד חום ואחד עם
 * כתמים. אם אנחנו יודעים לקודד את זה"). The goat's hair is the dark low-saturation part of its map (luminance under ~0.3); horns,
 * hooves, the inner ears and the eyes are brighter or darker and keep their colour. The hair keeps its own light and shade (the
 * strands), only its colour moves to the variant's. 'menumar' = large white patches over the black (a smooth noise in the map's
 * space), as a piebald goat. 'yonaLavan' = a white dove from the grey rock pigeon (its feet, eyes and beak keep their colour). */
const TINTS = {
  lavan: { c: [0.93, 0.9, 0.83], lo: 0.6, hi: 0.4 }, chum: { c: [0.55, 0.34, 0.18], lo: 0.5, hi: 0.55 },
  menumar: { c: [0.93, 0.9, 0.83], lo: 0.6, hi: 0.4, spots: true }, yonaLavan: { c: [0.97, 0.96, 0.93], lo: 0.72, hi: 0.28, sat: 0.22, top: 0.75 },
};
const TINTED = new Map();
function hash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return (hash2(ix, iy) * (1 - u) + hash2(ix + 1, iy) * u) * (1 - v) + (hash2(ix, iy + 1) * (1 - u) + hash2(ix + 1, iy + 1) * u) * v; }
export function tintPixels(px, W, H, kind) {   // px: RGBA bytes (sRGB) → recoloured in place
  const CLOTH = { bKachol: [0.42, 0.54, 0.68], bAdom: [0.72, 0.42, 0.33], bYarok: [0.52, 0.58, 0.4], lTchelet: [0.7, 0.8, 0.9], lChum: [0.84, 0.69, 0.52], lAfor: [0.76, 0.77, 0.72] }[kind];   // ── yaron 25.12 ── ("the builder in several colours": only the pale linen takes the dye, not the skin, the belt or the beard)
  if (CLOTH) { const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; for (let i = 0; i < W * H * 4; i += 4) { const r = px[i], g = px[i + 1], b = px[i + 2], mx = Math.max(r, g, b), L = mx / 255, sat = mx ? (mx - Math.min(r, g, b)) / mx : 0, w = sm(0.42, 0.6, L) * (1 - sm(0.3, 0.42, sat)); if (w < 0.004) continue; for (let c = 0; c < 3; c++) px[i + c] = Math.round(px[i + c] * (1 - w) + w * 255 * Math.min(1, L * 1.12) * CLOTH[c]); } return px; }
  const T = TINTS[kind]; if (!T) return px;
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, r = px[i] / 255, g = px[i + 1] / 255, b = px[i + 2] / 255;
    const L = 0.299 * r + 0.587 * g + 0.114 * b, mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx > 0 ? (mx - mn) / mx : 0;
    // how much this pixel is "hair": dark-to-mid, unsaturated; the darkest (pupils, mouth) and the bright (horn, hoof) stay
    let w = (1 - sm(T.top || 0.3, (T.top || 0.3) + 0.12, L)) * sm(0.025, 0.06, L) * (1 - sm(T.sat || 0.35, (T.sat || 0.35) + 0.15, sat));
    if (T.spots) { const n = vnoise(x / W * 7, y / H * 7) * 0.65 + vnoise(x / W * 19, y / H * 19) * 0.35; w *= sm(0.5, 0.56, n); }
    if (w <= 0.001) continue;
    const k = T.lo + T.hi * Math.min(1.4, L / (kind === 'yonaLavan' ? 0.5 : 0.22));
    for (let c = 0; c < 3; c++) { const v = Math.min(1, T.c[c] * k); px[i + c] = Math.round((px[i + c] / 255 * (1 - w) + v * w) * 255); }
  }
  return px;
}
function tintMap(id, kind, map) {
  const key = id + ':' + map.uuid; if (TINTED.has(key)) return TINTED.get(key);
  let tex = map;
  try {
    const im = map.image, W = im.width, H = im.height, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, W, H); tintPixels(d.data, W, H, kind); x.putImageData(d, 0, 0);
    tex = map.clone(); tex.source = new THREE.Source(c); tex.needsUpdate = true;   // (a new source: a clone shares the original's, and setting .image would recolour every copy)
  } catch (e) { /* the black one */ }
  TINTED.set(key, tex); return tex;
}

/** the figure's glTF, parsed once (never fetch a data: URL: the artifact frame's CSP refuses it — docs in mikdash-artifact-csp) */
export function loadDmut(id) {
  const R0 = DMUT[id]; if (R0 && R0.file) id = R0.file;   // ── m168e ── (a variant loads its model's file once)
  const R = DMUT[id], url = globalThis.__DMUT_FILES && globalThis.__DMUT_FILES[id]; if (!R || !url) return Promise.reject(new Error('dmut: no figure ' + id));
  if (CACHE.has(id)) return CACHE.get(id);
  if (!LOADER) { LOADER = new GLTFLoader(); try { LOADER.setMeshoptDecoder(MeshoptDecoder); } catch (e) { /* */ } }
  const p = new Promise((res, rej) => {
    try {
      LOADER.parse(b64ToBuf(url), '', (g) => {
        const h = new THREE.Box3().setFromObject(g.scene).getSize(new THREE.Vector3()).y || 1.9;
        g.scene.traverse((n) => { if (n.isMesh) { n.castShadow = !TZ5; n.receiveShadow = false; n.frustumCulled = false; if (n.material) { n.material.roughness = 0.85; n.material.metalness = 0; rim(n.material); } } });
        const clips = {}; for (const c of g.animations) { pinRoot(c); if (c.name === 'Idle') calmIdle(c); clips[c.name] = c; }
        cutActs(clips);   // ── tzevet-7 ──
        if (R.arba) Object.assign(clips, arbaClips(g.scene) || {});
        const done = () => { if (!clips.Idle && clips.Walking) clips.Idle = idleClip(clips.Walking, g.scene); res({ scene: g.scene, clips, h }); };
        if (R.acts && R.acts !== id) loadDmut(R.acts).then((d) => { try { lend(d.clips, clips); } catch (e) { console.warn('[dmut] lend', id, e); } done(); }, done); else done();
      }, (e) => rej(e));
    } catch (e) { rej(e); }
  });
  CACHE.set(id, p);
  return p;
}

/** ── gader (30.12.2026) ── the three motions of the fence (a file of clips only, on the young builder's body) given to these figures → Promise */
let GCLIPS = null;
export function gaderClips(ids) {
  const url = globalThis.__GADER_FILES && globalThis.__GADER_FILES.tnuot; if (!url) return Promise.resolve(false);
  if (!GCLIPS) GCLIPS = loadDmut('banai-tzair').then(() => new Promise((res, rej) => LOADER.parse(b64ToBuf(url), '', (g) => { const c = {}; for (const a of g.animations) { pinRoot(a); c[a.name] = a; } res(c); }, rej)));
  return Promise.all([GCLIPS, ...ids.map((id) => loadDmut(id))]).then(([c, ...D]) => { for (const d of D) lend(c, d.clips); return true; });
}

/** ── yaron 25.12.2026 ── the acts of one figure on another of the same skeleton. Both have the walk, made by the same hand for each body: at every
 *  moment of it each bone of the one stands off the other's by the same small turn (measured: it holds within 1–5°), so that turn, taken from the walk,
 *  is what every other act needs. The hips' height goes by the two walks' heights */
function lend(from, to) {
  const A = from.Walking, B = to.Walking; if (!A || !B) return; const Q = THREE.Quaternion, off = {}, find = (c, n) => c.tracks.find((t) => t.name === n); let hy = 1, hx = 0, hz = 0;
  for (const t of B.tracks) {
    const a = find(A, t.name); if (!a) continue;
    if (t.name.endsWith('.quaternion')) { const s = [0, 0, 0, 0], p = new Q(), q = new Q(), n = Math.min(a.times.length, t.times.length); let r = null; for (let i = 0; i < n; i++) { p.fromArray(a.values, i * 4).normalize().invert(); q.fromArray(t.values, i * 4).normalize(); p.multiply(q); if (r && r.dot(p) < 0) p.set(-p.x, -p.y, -p.z, -p.w); if (!r) r = p.clone(); s[0] += p.x; s[1] += p.y; s[2] += p.z; s[3] += p.w; } off[t.name] = new Q(...s).normalize(); }
    else if (t.name === BONE.hips + '.position') { const mean = (v) => { let m = 0; for (let i = 1; i < v.length; i += 3) m += v[i]; return m / (v.length / 3); }; hy = mean(t.values) / mean(a.values); hx = t.values[0]; hz = t.values[2]; }
  }
  const q = new Q();
  for (const k in from) {
    if (to[k]) continue; const src = from[k], tr = [];
    for (const t of src.tracks) { const c = t.clone(); if (t.name.endsWith('.quaternion')) { const o = off[t.name]; if (o) for (let i = 0; i < c.values.length; i += 4) { q.fromArray(c.values, i).multiply(o).toArray(c.values, i); } } else if (t.name === BONE.hips + '.position') { for (let i = 0; i < c.values.length; i += 3) { c.values[i] = hx; c.values[i + 1] *= hy; c.values[i + 2] = hz; } } else if (t.name.endsWith('.position')) continue; tr.push(c); }
    to[k] = new THREE.AnimationClip(src.name, src.duration, tr);
  }
}

/** the game moves the figure: a clip that walks its hips away (the prostration, the push) keeps them over the feet — every
 *  hips x/z key = the first one's (the height stays: kneeling and lying down still go down) */
function pinRoot(c) {
  const t = c.tracks.find((k) => k.name === BONE.hips + '.position'); if (!t) return;
  const v = t.values, x0 = v[0], z0 = v[2];
  for (let i = 0; i < v.length; i += 3) { v[i] = x0; v[i + 2] = z0; }
}
/** ── m168d ── the library Idle looks round with the whole body (the hips turn up to 82°): a standing figure then faces sideways or
 *  away (ירון saw the high priest's back). Each bone's turn about its own length is cut (all of the tilt is kept) */
function calmIdle(c) {
  // the hips keep 15 % of their turn, the spine, neck and head half of theirs (each bone's own y runs up along it: its twist is its turn)
  for (const [bone, keep] of [[BONE.hips, 0.15], [BONE.spine, 0.5], [BONE.spine1, 0.5], [BONE.spine2, 0.5], [BONE.neck, 0.5], [BONE.head, 0.5]]) calmTrack(c, bone, keep);
}
function calmTrack(c, bone, keep) {
  const t = c.tracks.find((k) => k.name === bone + '.quaternion'); if (!t) return;
  const v = t.values, q = new THREE.Quaternion(), tw = new THREE.Quaternion(), sw = new THREE.Quaternion(), id = new THREE.Quaternion();
  for (let i = 0; i < v.length; i += 4) {
    q.set(v[i], v[i + 1], v[i + 2], v[i + 3]);
    tw.set(0, q.y, 0, q.w).normalize();                    // the twist about y
    sw.copy(q).multiply(tw.clone().invert());               // q = sw · tw  →  sw = q · tw⁻¹
    tw.slerp(id, 1 - keep);
    q.copy(sw).multiply(tw);
    v[i] = q.x; v[i + 1] = q.y; v[i + 2] = q.z; v[i + 3] = q.w;
  }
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

// ── bamai (24.12.2026) ── the director's engine fixes (docs/brainstorm/tzevet/31-bamai-rashi.md B1): the change of an act takes the time a
// body needs (4), a turn takes time (5), feet follow the ground (6), no act dies in its last frame (9). ?bamai=0 = as before
export const BAMAI = (() => { try { return !/[?&#]bamai=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
const SAID = new Set();
const LOW = { kneel: 1, sit: 1, sweep: 1, bow: 1 }, STOOP = { bent: 1, hammer: 1, dig: 1, greet: 1, grind: 1 }, WALKS = { walk: 1, run: 1, push: 1, carry: 1 };
const REST = { cheer: 1, pickup: 1 };   // (an act that ends: he goes back to standing)
export function fadeOf(prev, act) {
  if (!prev) return 0;
  return LOW[act] !== LOW[prev] ? 0.75 : STOOP[act] !== STOOP[prev] ? 0.42 : WALKS[act] || WALKS[prev] ? 0.25 : 0.32;
}
const wrapA = (d) => { d = (d + Math.PI) % (Math.PI * 2); return (d < 0 ? d + Math.PI * 2 : d) - Math.PI; };
/** a turn of the body: at most 4.4 radians a second, its end soft */
const turnStep = (d, dt) => Math.max(-4.4 * dt, Math.min(4.4 * dt, d * Math.min(1, dt * 7)));

/** which clip an act plays on this figure */
export function clipFor(clips, act) {
  if (TNUOT && CUT[act] && clips[CUT[act]]) return clips[CUT[act]];   // ── tzevet-7 ──
  const names = ACTS[act] || [act];
  for (const n of names) if (clips[n]) return clips[n];
  if (BAMAI && clips['t-stand'] && !(act in ACTS)) { if (!SAID.has(act)) { SAID.add(act); console.warn('[dmut] no act', act); } return clips['t-stand']; }   // ── bamai-9 ── (an unknown act: he stands upright, never the crouch of Idle)
  if (TZ5 && act !== 'idle') { const d = act === 'dig' ? clips.Heavy_Hammer_Swing : null; return d || clips.Idle || clips.idle || null; }   // ── tzevet-5 ── (R36: a name without a clip left him with his arms out like a scarecrow)
  return null;
}

/**
 * createDmut(id, { scene, height (amot, default GOVA.adam), yaw (model's facing offset) }) → figure.
 * The model faces +z (Meshy's front) and stands with its feet at y 0 of `root`.
 */
const BREAK_ACTS = new Set(TZ5 ? ['hammer', 'dig', 'pull', 'climb', 'pickup', 'chisel', 'saw'] : ['hammer', 'dig', 'pull', 'climb', 'pickup', 'kneel', 'chisel', 'saw', 'push']);   // ── tzevet-5 ── (R36: who kneels or pushes does not stand up in the middle)
const TNU_D = (() => { try { return new URLSearchParams(location.search + location.hash.replace(/^#/, '&')).get('tnufa') !== '0'; } catch (e) { return true; } })();
export function createDmut(id, o = {}) {
  const root = new THREE.Group(); root.name = 'dmut:' + id; root.visible = false;
  // ── tnufa (ירון 23.12: "כל הדמויות… עושות את אותן פעולות יחדיו משל היו רקדניות מתואמות… לא טוב. עולם… שכל אחד מתנהל בו עצמאי")
  //  a working figure (o.crew) keeps its own pace (0.82–1.18), starts every loop at its own moment, and now and then stops for a breath
  //  (straightens, looks round) and goes back to work, each on its own clock. ?tnufa=0 = all in step as before.
  const CREW = !!o.crew && TNU_D, SPD = CREW ? 0.82 + Math.random() * 0.36 : 1;
  const st = { loaded: false, err: null, mixer: null, clips: {}, cur: null, act: '', bones: {}, model: null, h: 1.9, height: o.height || GOVA.adam, t: 0, once: null, follow: null, px: NaN, pz: NaN, sp: 0 };
  const R0 = DMUT[id] || {};
  if (o.scene) o.scene.add(root);
  const ready = loadDmut(id).then((g) => {
    const model = SU.clone(g.scene); st.model = model; st.h = g.h; st.clips = g.clips;
    const R = DMUT[id] || {};
    if (R.skip) { st.clips = {}; for (const k in g.clips) if (!R.skip.includes(k)) st.clips[k] = g.clips[k]; }   // ── m168e ──
    model.traverse((n) => { if (n.isBone || n.type === 'Bone') st.bones[n.name] = n; });
    root.add(model); st.mixer = new THREE.AnimationMixer(model);
    st.life = o.life === false || R.bird ? null : addLife(model, id, { look: o.look });   // ── m168c ── blink, breath, look (life.js)
    // ── m168d ── ירון 14.12 "גיוון": no two copies of a figure alike — a slightly different height (±5 %), a warmer or cooler,
    // lighter or darker cast over the whole texture (±7 %), and each starts its loop at its own moment (not a row moving as one)
    if (o.vary !== false) {
      const r1 = Math.random(), r2 = Math.random(), r3 = Math.random();
      st.varyH = 1 - VARY / 2 + VARY * r1;
      const k = 0.93 + 0.14 * r2, warm = (r3 - 0.5) * 0.08;
      const done = new Set();
      model.traverse((n) => { if (!n.isMesh || !n.material || Array.isArray(n.material)) return;
        if (!st.life) { if (!done.has(n.material)) { const m = n.material.clone(); done.add(m); n.material = m; } }
        if (!n.material.userData.varied) { n.material.color.multiply(new THREE.Color(k * (1 + warm), k, k * (1 - warm))); n.material.userData.varied = true; } });
    }
    if (R.tint) model.traverse((n) => { if (n.isMesh && n.material && n.material.map) { if (o.vary === false) n.material = n.material.clone(); n.material.map = tintMap(id, R.tint, n.material.map); n.material.needsUpdate = true; } });   // ── m168e ──
    if (o.blob !== false) { st.blob = blobShadow(0.34); root.add(st.blob); }   // (rule 67 r1)
    if (o.sun !== false) st.sun = sunShadow(root, () => (root.visible ? bodyH(R, st.height, o.noScale) * (st.varyH || 1) * root.getWorldScale(_ss).y : 0), R.animal ? 0.55 : 0.3);   // ── m168e ──
    if (o.outline === true) addOutline(model);   // (rule 67 r2: the hull shows through thin cloth; the dark edge in rim() does it)
    api.setHeight(st.height);
    st.loaded = true; root.visible = o.visible !== false;
    play(o.act || 'idle', { at: Math.random() });   // ── m168d ── (its own moment in the loop)
    return true;
  }).catch((e) => { st.err = String(e && (e.message || e)); return false; });
  function play(act, opt = {}) {
    if (!st.mixer) { st.want = [act, opt]; return false; }
    const clip = clipFor(st.clips, act); if (!clip) return false;
    if (st.done) { if (st.done === act && st.act === 'idle' && st.t < st.doneT && !opt.restart) return true; if (act !== 'idle') st.done = null; }   // ── bamai-9 ── (he cheered; for a few seconds he only stands)
    const prev = st.act;
    if (st.act === act && !opt.restart) { if (st.cur && opt.speed) st.cur.setEffectiveTimeScale(opt.speed); return true; }
    if (st.brk) { try { st.brk.a.stop(); } catch (e) { /* */ } st.brk = null; if (TZ5) st.nextBrk = st.t + 7 + Math.random() * 13; }   // ── tzevet-5 ── (R36: a break that was cut came back at once, for ever: he never struck again)
    const a = st.mixer.clipAction(clip); a.reset(); a.enabled = true; a.setEffectiveTimeScale((opt.speed || 1) * SPD); a.setEffectiveWeight(1);
    const once = opt.once != null ? opt.once : ONCE.has(act) && !(TNUOT && CUT[act] && st.clips[CUT[act]]);
    if (once) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } else a.setLoop(THREE.LoopRepeat, Infinity);
    if (st.cur && st.cur !== a) a.crossFadeFrom(st.cur, opt.fade != null ? opt.fade : BAMAI ? fadeOf(prev, act) : 0.2, true);
    if (opt.at != null) a.time = opt.at * clip.duration; else if (CREW && !once) a.time = Math.random() * clip.duration;
    a.play(); st.cur = a; st.act = act;
    st.once = once ? { until: st.t + (clip.duration - (a.time || 0)) / ((opt.speed || 1) * SPD), then: opt.then || (BAMAI && REST[act] ? 'idle' : null), act } : null;
    return true;
  }
  function update(dt) {
    st.t += dt;
    if (!st.loaded) return;
    if (st.follow) {   // a source moves him: position, facing, and the walk/run/idle by his pace (an act plays out first)
      const p = st.follow(); if (p) {
        const far = !Number.isFinite(st.px) || Math.hypot(p.x - st.px, p.z - st.pz) > 6 || !root.visible;
        if (BAMAI && !R0.animal && !far && dt > 0) { st.ry += turnStep(wrapA((p.yaw || 0) - st.ry), dt); } else st.ry = p.yaw || 0;   // ── bamai-5 ──
        root.position.set(p.x, p.y, p.z); root.rotation.y = st.ry; root.visible = p.vis !== false;
        if (Number.isFinite(st.px) && dt > 0) { const d = Math.hypot(p.x - st.px, p.z - st.pz) / dt; st.sp = d > 80 ? st.sp : st.sp + (d - st.sp) * Math.min(1, dt * 8); }
        st.px = p.x; st.pz = p.z;
        if (!st.once && !p.act) { const k = st.height / 3.5, want = st.sp >= 9 * k ? 'run' : st.sp >= 0.6 * k ? 'walk' : 'idle'; play(want, { speed: want === 'walk' ? TNUOT ? Math.max(0.35, Math.min(1.6, st.sp / (3.1 * k))) : Math.max(0.6, Math.min(1.6, st.sp / (2.6 * k))) : want === 'run' ? Math.max(0.8, Math.min(1.5, st.sp / (11 * k))) : 1 }); }
        else if (p.act && p.act !== st.act) play(p.act, p.actOpt || {});
        if (BAMAI && p.scrub == null) onGround(p.act, st.sp);   // ── bamai-6 ──
        if (TNUOT && p.scrub != null && st.cur && st.act === p.act) { st.cur.setEffectiveTimeScale(0); st.cur.time = p.scrub * st.cur.getClip().duration; }   // ── tzevet-7 ── (a rope team heaves in one breath)
      }
    }
    if (st.once && st.t >= st.once.until) { const th = st.once.then; if (BAMAI && REST[st.once.act]) { st.done = st.once.act; st.doneT = st.t + 3 + Math.random() * 4; } st.once = null; if (th) play(th); }
    if (CREW) breather();
    if (TNUOT && st.model) {   // ── tzevet-7 ── (the whole man leans back on his rope; his fingers close on what he holds)
      const L = st.brk ? 0 : LEAN[st.act] || 0; if (L || st.lean) { st.lean = (st.lean || 0) + (L - (st.lean || 0)) * Math.min(1, dt * 4); if (Math.abs(st.lean) < 0.002) st.lean = 0; st.model.rotation.x = st.lean; }
      if (YAD && !(DMUT[id] || {}).animal) { const Q = api.fist || (api.flat ? (api.flat === true ? [0, 0] : [api.flat, api.flat]) : null) || (api.guf && api.guf.fist) || ((HW.gR || HW.gL) ? [HW.gR ? 1 : 0.35, HW.gL ? 1 : 0.35] : null) || FIST[st.act]; curl(api, 'R', api.tool && !api.fist ? 1 : Q ? Q[0] : 0.35); curl(api, 'L', Q ? Q[1] : 0.35); }
    }
    if (HW.n) { for (let i = 0; i < HW.n; i++) HW.u[i].b.quaternion.copy(HW.u[i].q); HW.n = 0; }   // ── bamai-8 ── (the clip's own pose back first: the mixer writes only what changed)
    if (api.guf) api.guf.pre();   // ── leviim ── (what was put on last comes off first)
    if (st.life) st.life.pre();
    st.mixer.update(dt);
    if (st.life) st.life.post(dt, api.guf ? 'work' : st.act);
    if (api.guf) { api.guf.post(dt, api); if (st.life && api.guf.pe) st.life.U.uPe.value.fromArray(api.guf.pe); }   // ── leviim ── (olam/leviim/nagan.js: a singer's or a player's body, over the clip)
    if (st.hold || (st.holdFn && st.hw)) { let r = null; try { r = st.hold ? st.hold() : null; } catch (e) { r = null; } holdNow(r, dt); }   // ── bamai-8 ──
  }
  // ── bamai-8 ── HANDS THAT TAKE HOLD: each arm goes from the clip's pose to the thing in a quarter of a second and comes back so; to a far
  //  thing he first leans with his back. r = { R, L, pole, palm: true = the points are where the palm lies, not the wrist }
  const HW = { n: 0, u: [], R: 0, L: 0, b: 0, tR: new THREE.Vector3(), tL: new THREE.Vector3(), pole: new THREE.Vector3(0, -1, 0), q1: new THREE.Quaternion(), q2: new THREE.Quaternion(), s: new THREE.Vector3(), e: new THREE.Vector3(), a: new THREE.Vector3(), q: new THREE.Quaternion(), p: new THREE.Quaternion() };
  const keepQ = (b) => { const o = HW.u[HW.n] || (HW.u[HW.n] = { b: null, q: new THREE.Quaternion() }); o.b = b; o.q.copy(b.quaternion); HW.n++; };
  function holdNow(r, dt) {
    api.flat = (r && r.flat) || false; if (!st.model) return; if (HW.n) { for (let i = 0; i < HW.n; i++) HW.u[i].b.quaternion.copy(HW.u[i].q); HW.n = 0; }
    const k = 1 - Math.exp(-dt * 11); let lean = 0; const LM = (r && r.leanMax) || 0.6; st.model.updateMatrixWorld(true);
    if (r && r.pole) HW.pole.copy(r.pole);
    for (const s of ['R', 'L']) {
      const T = r && r[s], on = T && Number.isFinite(T.x), t = s === 'R' ? HW.tR : HW.tL; HW[s] += ((on ? 1 : 0) - HW[s]) * k; if (HW[s] < 0.01 && !on) HW[s] = 0; if (HW[s] > 0.985 && on) HW[s] = 1;
      if (!on) { if (!HW[s]) HW['g' + s] = null; continue; } t.set(T.x, T.y, T.z);
      const up = api.bone('arm' + s), lo = api.bone('fore' + s), hd = api.bone('hand' + s); if (!up || !lo || !hd) continue;
      up.getWorldPosition(HW.s); lo.getWorldPosition(HW.e); hd.getWorldPosition(HW.a); const L = (HW.s.distanceTo(HW.e) + HW.e.distanceTo(HW.a));
      const AX = r['axis' + s] || r.axis;
      if (YAD && AX && r.fist !== false && !r.palm && !r['q' + s]) { const g = gripAt(api, s, t, AX, r.rad || 0.05); if (g) { t.copy(g.p); HW['g' + s] = g.q; } } else HW['g' + s] = null;   // ── yadayim2 ── (a bar in the fist: the palm goes round it, the way that turns the wrist least)
      if (r.palm) { HW.a.copy(t).sub(HW.s); const d = HW.a.length() || 1; t.addScaledVector(HW.a, -Math.min(0.05 * st.height, d * 0.3) / d); }
      const miss = t.distanceTo(HW.s) - L * 0.98; if (miss > 0) lean = Math.max(lean, Math.min(LM, miss / L * 0.9 + HW.b)); else lean = Math.max(lean, HW.b + miss / L * 0.4);
    }
    HW.b += (Math.max(0, Math.min(LM, lean)) - HW.b) * (1 - Math.exp(-dt * 6)); if (HW.b < 0.004) HW.b = 0;
    HW.up = (HW.up || 0) + (((r && r.rise) || 0) - (HW.up || 0)) * (1 - Math.exp(-dt * 6)); const bend = (r && r.lean === false ? 0 : HW.b) - (HW.up > 0.004 ? HW.up : 0);   // ── yadayim2 ── (rise: a clip that bows too deep, straightened by so much)
    if (bend) {   // (his back bends at two places, toward his own front)
      root.getWorldQuaternion(HW.p); HW.a.set(1, 0, 0).applyQuaternion(HW.p); HW.q.setFromAxisAngle(HW.a, bend / 2);
      for (const n of ['spine', 'spine1']) { const b = api.bone(n); if (!b) continue; keepQ(b); b.getWorldQuaternion(HW.q1).premultiply(HW.q); b.parent.getWorldQuaternion(HW.q2).invert(); b.quaternion.copy(HW.q2.multiply(HW.q1)); b.updateMatrixWorld(true); }
    }
    for (const s of ['R', 'L']) {
      const w = HW[s]; if (w <= 0) continue; const up = api.bone('arm' + s), lo = api.bone('fore' + s); if (!up || !lo) continue;
      keepQ(up); keepQ(lo); HW.q1.copy(up.quaternion); HW.q2.copy(lo.quaternion);
      reachArms(api, s === 'R' ? HW.tR : null, s === 'L' ? HW.tL : null, (r && r['pole' + s]) || HW.pole);
      if (w < 1) { const e = w * w * (3 - 2 * w); up.quaternion.copy(HW.q1.slerp(up.quaternion, e)); lo.quaternion.copy(HW.q2.slerp(lo.quaternion, e)); up.updateMatrixWorld(true); }
      const gq = (r && r['q' + s]) || HW['g' + s]; if (gq) { const hd = api.bone('hand' + s); if (hd) { keepQ(hd); lo.getWorldQuaternion(HW.q2).invert(); HW.q2.multiply(gq); if (w < 1) hd.quaternion.slerp(HW.q2, w); else hd.quaternion.copy(HW.q2); hd.updateMatrixWorld(true); } }   // ── leviim ── (the palm itself turned to what it holds)
    }
    st.hw = HW.R + HW.L + HW.b;
  }
  // ── bamai-6 ── (a push or a pull at the pace of the ground: he does not tread on the spot; who stands leans on his load and breathes)
  function onGround(act, sp) {
    if (!st.cur || st.brk || st.act !== act || (act !== 'push' && act !== 'carry')) return;
    const k = st.height / 3.5;
    if (sp > 0.3 * k) st.cur.setEffectiveTimeScale(Math.max(0.3, Math.min(1.8, sp / ((act === 'push' ? 1.9 : 2.4) * k))));
    else { st.cur.setEffectiveTimeScale(0); st.cur.time = 0.35 + 0.05 * Math.sin(st.t * 2.1 + (st.ph6 || (st.ph6 = Math.random() * 6))); }
  }
  // the breath: a crossfade to the idle loop and back, the figure's act unchanged (so a caller asking for its act again changes nothing)
  function breather() {
    if (st.nextBrk == null) st.nextBrk = st.t + 4 + Math.random() * 12;
    if (st.brk) {
      if (st.t >= st.brk.until) { const b = st.brk; st.brk = null; st.nextBrk = st.t + 7 + Math.random() * 13; try { b.w.enabled = true; b.w.play(); b.w.crossFadeFrom(b.a, 0.35, true); } catch (e) { /* */ } }
      return;
    }
    if (st.t < st.nextBrk || st.once || !st.cur || !BREAK_ACTS.has(st.act)) return;
    const ic = st.clips.idle || clipFor(st.clips, 'idle'); if (!ic) { st.nextBrk = st.t + 30; return; }
    const ia = st.mixer.clipAction(ic); ia.reset(); ia.enabled = true; ia.setLoop(THREE.LoopRepeat, Infinity); ia.time = Math.random() * ic.duration; ia.play(); ia.crossFadeFrom(st.cur, 0.35, true);
    st.brk = { a: ia, w: st.cur, until: st.t + 1.2 + Math.random() * 1.8 };
  }
  const v = new THREE.Vector3();
  const at = (name) => { const b = st.bones[BONE[name] || name]; if (!b) return null; b.getWorldPosition(v); return { x: v.x, y: v.y, z: v.z }; };
  const api = {
    id, root, ready, play, update,
    get model() { return st.model; }, get loaded() { return st.loaded; }, get err() { return st.err; }, get act() { return st.act; }, get clips() { return Object.keys(st.clips); },
    get mixer() { return st.mixer; }, onGround, get resting() { return !!st.brk; },   // ── bamai ──
    bone: (name) => st.bones[BONE[name] || name] || null, at, hand: (s) => at(s === 'L' ? 'handL' : 'handR'), head: () => at('head'),
    /** the figure's height in world units (amot); its model is 1.9 Meshy units tall */
    setHeight(h) { st.height = h; if (st.model) st.model.scale.setScalar(bodyH(DMUT[id], h, o.noScale) * (st.varyH || 1) / st.h); if (st.blob) st.blob.scale.setScalar(h / 1.9 * 1.0); return api; },
    get height() { return st.height; },
    /** ── gader ── the act stands at this moment of its clip (0…1): the body goes down with the mallet and not by itself */
    scrub(u) { if (st.cur && !st.brk) { st.cur.setEffectiveTimeScale(0); st.cur.time = Math.max(0, Math.min(0.999, u)) * st.cur.getClip().duration; } },
    follow(fn) { st.follow = fn; return api; },
    /** his hands on a thing: fn() → { R, L, pole, palm } each frame, or null */
    hold(fn) { st.holdFn = true; st.hold = typeof fn === 'function' ? fn : null; return api; }, holdNow, get holding() { return !!st.hw; },   // ── bamai-8 ──
    state: () => ({ life: st.life ? st.life.state() : null, id, loaded: st.loaded, err: st.err, act: st.act, sp: +st.sp.toFixed(2), h: +st.height.toFixed(2), vis: root.visible, pos: [+root.position.x.toFixed(1), +root.position.y.toFixed(1), +root.position.z.toFixed(1)] }),
    destroy() { try { if (root.parent) root.parent.remove(root); if (st.mixer) st.mixer.stopAllAction(); } catch (e) { /* */ } },
  };
  return api;
}

/** a figure for a role (the crews, the shift, the pilgrims): the ids that fit, chosen by a seed so a person keeps his face */
export const ROLE_IDS = Object.freeze({
  kohen: ['kohen-shura', 'naar-kehuna', 'naar-zakan-kehuna', 'kohen-zaken'],
  gadol: ['kohen-gadol-zahav'], 'gadol-lavan': ['kohen-gadol-lavan'],
  memune: ['kohen-memune'], levi: ['levi-meshorer', 'levi-tzair', 'levi-shoer'],
  avoda: ['uman-bniya', 'naar-avoda', 'naar-zakan-avoda', 'banai-chason', 'banai-tzair', 'banai-tzair-kachol', 'banai-tzair-adom', 'banai-tzair-yarok'], uman: ['uman-bniya', 'banai-zaken'], menahel: ['menahel-avoda'],
  olah: ['ole-regel', 'olat-regel', 'naara-chag', 'ole-regel-kehe', 'ole-regel-zaken', 'isha-ola-regel', 'yeled', 'yeled-kehe', 'yalda-a', 'yalda-b', 'isha-tzeira', 'isha-zkena'], socher: ['socher'],
});
export function idFor(role, seed = 0) { let L = ROLE_IDS[role] || ROLE_IDS.kohen; const me = giborA(); if (L.includes(me) && L.length > 1) L = L.filter((x) => x !== me); return L[Math.abs(seed | 0) % L.length]; }   // ── m168h ── not the player's face

if (typeof globalThis !== 'undefined') globalThis.__DMUT = { DMUT, ACTS, GOVA, loadDmut, createDmut, idFor, on: dmutOn, ambient: () => ambientState() };

/* ── m168 ── AMBIENT figures: a Meshy person standing in for a still or moved prop-figure (the shift's kits' kohenMesh, …). The
 * caller only places and turns its group; one loop of our own (requestAnimationFrame) plays it: it walks while its group moves,
 * stands (Idle) when it stops, and an act set on the group (g.userData.dmutAct = 'bow' | 'kneel' | 'hammer' | …) plays instead.
 * A figure whose group has left the scene for 2 s is let go. */
const AMB = new Set();
let ambOn = false, ambT = 0;
const _wp = new THREE.Vector3();
function inScene(o) { let p = o; while (p) { if (p.isScene) return true; p = p.parent; } return false; }
function ambLoop(t) {
  const dt = ambT ? Math.min(0.1, (t - ambT) / 1000) : 0.016; ambT = t;
  for (const E of AMB) {
    const g = E.group, F = E.F;
    if (!inScene(g)) { E.gone += dt; if (E.gone > 2 && E.seen) { AMB.delete(E); F.destroy(); } continue; }
    E.seen = true; E.gone = 0;
    if (!g.visible || !F.loaded) { F.update(0); continue; }
    g.getWorldPosition(_wp);
    const sp = Number.isFinite(E.px) && dt > 0 ? Math.hypot(_wp.x - E.px, _wp.z - E.pz) / dt : 0; E.px = _wp.x; E.pz = _wp.z;
    E.sp += (Math.min(sp, 60) - E.sp) * Math.min(1, dt * 6);
    let ask = g.userData.dmutAct; if (BAMAI && ask === 'carry' && E.sp < 0.3) ask = 'idle';   // ── bamai-6 ── (a load in the arms of a man who stands: the arms come from his reach)
    const want = ask || (E.sp > 0.5 * (F.height / 3.5) ? 'walk' : 'idle');
    F.play(want, want === 'walk' ? { speed: TNUOT ? Math.max(0.35, Math.min(1.6, E.sp / (3.1 * F.height / 3.5))) : Math.max(0.6, Math.min(1.6, E.sp / (2.6 * F.height / 3.5))) } : {});
    if (BAMAI) {
      F.onGround(want, E.sp);
      // ── bamai-5 ── (the group turns at once; the man's body comes round after it)
      const m = g.matrixWorld.elements, ry = Math.atan2(m[8], m[10]), up = m[5] / (Math.hypot(m[4], m[5], m[6]) || 1);
      if (F.root.rotation.y !== E.last) E.base = F.root.rotation.y;
      if (E.ry == null || up < 0.95 || sp > 40 || E.anim) E.back = 0; else { E.back = wrapA((E.back || 0) - wrapA(ry - E.ry)); const lim = g.userData.dmutReach ? 0.5 : 3; E.back = Math.max(-lim, Math.min(lim, E.back)); E.back -= turnStep(E.back, dt); if (Math.abs(E.back) < 0.002) E.back = 0; }
      E.ry = ry; F.root.rotation.y = E.last = E.base + E.back;
    }
    F.update(dt);
    if (g.userData.dmutReach) { try { const r = g.userData.dmutReach(); if (BAMAI) F.holdNow(r, dt); else if (r) reachArms(F, r.R, r.L, r.pole); } catch (e) { /* */ } } else if (BAMAI && F.holding) F.holdNow(null, dt);   // ── m168d ── · bamai-8
  }
  rehide();   // ── m168d ──
  if (AMB.size) requestAnimationFrame(ambLoop); else { ambOn = false; ambT = 0; }
}
/** a Meshy person inside `group` (feet at the group's origin, facing its +z), `height` in the group's units */
export function ambientDmut(group, id, height) {
  const F = createDmut(id, { height, visible: true, crew: TNUOT });   // ── tzevet-7 ── (crew: each his own pace and moment, T3-07)
  group.add(F.root);
  const E = { group, F, px: NaN, pz: NaN, sp: 0, gone: 0, seen: false, anim: !!(DMUT[id] || {}).animal };
  AMB.add(E);
  if (!ambOn && typeof requestAnimationFrame === 'function') { ambOn = true; requestAnimationFrame(ambLoop); }
  return F;
}
export function ambientState() { return { n: AMB.size, loaded: [...AMB].filter((e) => e.F.loaded).length }; }

/* ── m168d ── SWAP an old prop-figure (a group of cylinders and spheres built by an act) for a Meshy person, in place: the Meshy one
 * stands where the old one stood (its feet at the old one's lowest point, its height the old one's height, unless given), turned to the
 * old one's front ('+z' default, '+x', '-x', '-z'); every old mesh is hidden (and kept hidden: an act that re-shows a part is undone each
 * frame), except `keep` — small things that tell something (a bracelet's colour), moved onto the Meshy hand when `hand` is given.
 * The act may still move/turn the group: the figure walks when it moves, `group.userData.dmutAct` plays an act. ?dmut=0: nothing. */
const FACE = { '+z': 0, '+x': Math.PI / 2, '-x': -Math.PI / 2, '-z': Math.PI };
export function swapDmut(group, id, o = {}) {
  if (!dmutOn() || !group || group.userData.dmut) return null;
  const old = []; group.traverse((n) => { if (n.isMesh) old.push(n); });
  group.updateWorldMatrix(true, true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), box = new THREE.Box3(), v = new THREE.Vector3();
  for (const m of old) { const p = m.geometry && m.geometry.attributes.position; if (!p) continue; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
    for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) box.expandByPoint(v.set(x, y, z).applyMatrix4(m.matrixWorld).applyMatrix4(inv)); }
  const H = o.height || (box.isEmpty() ? GOVA.kit : Math.max(0.5, box.max.y - box.min.y));
  let F;
  try { F = ambientDmut(group, id, H); } catch (e) { return null; }
  F.root.rotation.y = FACE[o.face || '+z'] || 0; F.root.position.y = o.y != null ? o.y : box.isEmpty() ? 0 : box.min.y;
  const keep = new Set(o.keep || []);
  const hide = old.filter((m) => !keep.has(m));
  for (const m of hide) m.visible = false;
  E_HIDE.set(F, hide);
  if (o.hand) F.ready.then(() => { for (const [obj, side] of o.hand) { const b = F.bone(side === 'L' ? 'handL' : 'handR'); if (!b || !obj) continue; const s = new THREE.Vector3(); b.updateWorldMatrix(true, false); b.getWorldScale(s); const gs = new THREE.Vector3(); obj.getWorldScale(gs); b.add(obj); obj.position.set(0, 0.04 / Math.max(1e-3, s.y), 0); obj.rotation.set(Math.PI / 2, 0, 0); obj.scale.multiplyScalar(gs.y / Math.max(1e-3, s.y)); obj.visible = true; } });
  // a dark place (a cell lit only by its openings): the old figure's robe glowed (emissive); the Meshy one gets its own colour as glow
  if (o.glow) F.ready.then(() => F.model.traverse((n) => { if (n.isMesh && n.material && n.material.map) { n.material.emissiveMap = n.material.map; n.material.emissive = new THREE.Color(o.glow, o.glow, o.glow); n.material.needsUpdate = true; } }));
  group.userData.dmut = id; group.userData.dmutF = F;
  return F;
}
const E_HIDE = new Map();
/** (called by the ambient loop) an act that shows a hidden old part again is undone */
function rehide() { for (const [F, list] of E_HIDE) { if (!F.root.parent) { E_HIDE.delete(F); continue; } for (const m of list) if (m.visible) m.visible = false; } }

/* ── m168d ── ARMS TO HANDS: a two-bone reach for an ambient figure whose old body's hands were the game (stage 13's chains: the player
 * drags each hand up). group.userData.dmutReach() → { R: Vector3, L: Vector3 } (world) or null; after the clip, each arm is turned so
 * its hand lands there (the elbow bends out and down). */
const _rS = new THREE.Vector3(), _rE = new THREE.Vector3(), _rW = new THREE.Vector3(), _rT = new THREE.Vector3(), _rP = new THREE.Vector3(), _rq = new THREE.Quaternion(), _rq2 = new THREE.Quaternion(), _ra = new THREE.Vector3(), _rb = new THREE.Vector3();
function aim(bone, from, to) {   // turn `bone` (world) so the direction from→(its child now) becomes from→to
  bone.getWorldPosition(_rS);
  _ra.copy(from).sub(_rS).normalize(); _rb.copy(to).sub(_rS).normalize();
  if (_ra.lengthSq() < 1e-8 || _rb.lengthSq() < 1e-8) return;
  _rq.setFromUnitVectors(_ra, _rb);
  bone.getWorldQuaternion(_rq2); _rq2.premultiply(_rq);
  bone.parent.getWorldQuaternion(_rq); bone.quaternion.copy(_rq.invert().multiply(_rq2));
  bone.updateMatrixWorld(true);
}
export function reachArms(F, R, L, pole = new THREE.Vector3(0, -1, 0)) {
  for (const [side, T] of [['R', R], ['L', L]]) {
    if (!T) continue;
    const up = F.bone(side === 'R' ? 'armR' : 'armL'), lo = F.bone(side === 'R' ? 'foreR' : 'foreL'), hd = F.bone(side === 'R' ? 'handR' : 'handL');
    if (!up || !lo || !hd) continue;
    up.updateMatrixWorld(true);
    up.getWorldPosition(_rS); lo.getWorldPosition(_rE); hd.getWorldPosition(_rW);
    const a = _rS.distanceTo(_rE), b = _rE.distanceTo(_rW);
    _rT.copy(T).sub(_rS); let d = _rT.length(); d = Math.min(a + b - 1e-3, Math.max(Math.abs(a - b) + 1e-3, d)); _rT.setLength(d);
    // the elbow: along the reach, pushed toward the pole
    const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
    const dir = _rT.clone().normalize(), side2 = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
    _rP.copy(_rS).addScaledVector(dir, x).addScaledVector(side2, h);
    aim(up, _rE, _rP);
    lo.getWorldPosition(_rE); hd.getWorldPosition(_rW);
    aim(lo, _rW, _rT.add(_rS));
  }
}
