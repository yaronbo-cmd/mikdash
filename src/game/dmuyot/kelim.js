/* ── m168 (build 168) ── dmuyot/kelim.js — the Meshy vessels, animals and tools (static models, packed by tools/meshy-pack.mjs into
 * assets/kelim/<NN-name>.glb; the page carries them inline: files.js sets globalThis.__KELIM_FILES). Meshy gives each model centred
 * on the origin, its longest side ≈ 1.9; the game asks for a model in AMOT:
 *   kliMesh(id, { h, w, d, base, metal, yaw })  → a THREE.Group at once (empty until the model is parsed; userData.kli.ready)
 *     h / w / d = the height / the x-size / the z-size wanted (any left out follows h uniformly); `fit` = [y0, y1] the model's
 *     own band (in its units, from the histogram tool tools/p168/hist.mjs) that maps onto [0, h] — a table's legs up to its top,
 *     an altar up to its roof under the horns; `span` = [x0, x1] the same along x (the menorah's outer cups onto its outer lamps).
 *     The group's origin = the floor under the model's centre. `metal` (0..1): gold and bronze read as metal under the room's
 *     light (the colour map kept; the env map is set by the caller: setEnv). The old procedural vessel stays in the code and
 *     comes back with ?kelim=0 (or ?dmut=0). ── /m168 ── */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { dmutOn } from './gova.js';

/** the ids the game asks for → the packed file's id (the Meshy shopping-list number) */
export const KELIM = Object.freeze({
  menora: '67-menora', shulchan: '68-shulchan', 'mizbach-zahav': '69-mizbach-zahav', kiyor: '70-kiyor', 'kiyor-12': '70-kiyor-12', 'kiyor-12k': '70-kiyor-12k',
  keves: '18-keves', par: '19-par', 'ben-yona': '21b-ben-yona', 'shor-masa': '22-shor-masa',
  lechem: '80-lechem-hapanim',   // ── m168f ──
});

export function kelimOn() {
  try { if (!dmutOn() || !globalThis.__KELIM_FILES) return false; return new URLSearchParams(location.search).get('kelim') !== '0'; } catch (e) { return false; }
}

const CACHE = new Map();
let LOADER = null;
function b64ToBuf(url) {
  const i = url.indexOf(','), s = atob(url.slice(i + 1)), n = s.length, u = new Uint8Array(n);
  for (let k = 0; k < n; k++) u[k] = s.charCodeAt(k);
  return u.buffer;
}
/** the model, parsed once (never fetch a data: URL — the artifact frame's CSP refuses it) */
export function loadKli(id) {
  const f = KELIM[id] || id, url = globalThis.__KELIM_FILES && globalThis.__KELIM_FILES[f];
  if (!url) return Promise.reject(new Error('kli: no model ' + id));
  if (CACHE.has(f)) return CACHE.get(f);
  if (!LOADER) { LOADER = new GLTFLoader(); try { LOADER.setMeshoptDecoder(MeshoptDecoder); } catch (e) { /* */ } }
  const p = new Promise((res, rej) => {
    try { LOADER.parse(b64ToBuf(url), '', (g) => res(g.scene), rej); } catch (e) { rej(e); }
  });
  CACHE.set(f, p);
  return p;
}

const ALL = new Set();
/* ── bodkim (25.12.2026) ── the ox cart is one welded piece, so its four wheels slid along like a sledge. The wheels are the part beyond
 * |z| .371 of the model (nothing else is there): the vertex shader turns them about their two axles by the way the cart has really gone.
 * Measured on 75-agala-v4: axles x −.149 and .546, y −.069, radius .243 (model units). ?tnuot=0 = as before. */
const WHEELS = !/[?&#]tnuot=0/.test(typeof location === 'undefined' ? '' : location.href);
function rollWheels(mesh, mt, pole = 0) {   // (pole: how far the yoke at the pole's end is raised, model units: onto the necks of the two oxen, it lay between their feet)
  const U = { value: 0 }, UP = { value: pole }, last = new THREE.Vector3(NaN, 0, 0), now = new THREE.Vector3(), ax = new THREE.Vector3();
  mt.onBeforeCompile = (sh) => {
    sh.uniforms.uRoll = U; sh.uniforms.uPole = UP;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
uniform float uRoll, uPole;
vec2 rollXY(vec2 v) { float c = cos(uRoll), s = sin(uRoll); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nif (abs(position.z) > .371) objectNormal.xy = rollXY(objectNormal.xy);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (abs(position.z) > .371) { vec2 ax = vec2(position.x > .2 ? .546 : -.149, -.069); transformed.xy = ax + rollXY(transformed.xy - ax); }\nelse if (position.x < -.4) transformed.y += uPole * min(1., (-.4 - position.x) / .47);');
  };
  mt.customProgramCacheKey = () => 'kli-agala';
  mesh.onBeforeRender = () => {
    const e = mesh.matrixWorld.elements; now.setFromMatrixPosition(mesh.matrixWorld); ax.set(e[0], e[1], e[2]).normalize();
    if (!Number.isNaN(last.x)) { const d = (now.x - last.x) * ax.x + (now.y - last.y) * ax.y + (now.z - last.z) * ax.z; if (Math.abs(d) < 6) U.value = (U.value - d / (0.243 * Math.hypot(e[4], e[5], e[6]))) % (2 * Math.PI); }
    last.copy(now);
  };
}
/** a vessel/animal/tool in amot (see the header) */
export function kliMesh(id, o = {}) {
  const g = new THREE.Group(); g.name = 'kli-' + id;
  const K = { id, loaded: false, err: null, mats: [], hi: 0 };
  g.userData.kli = K;
  K.ready = loadKli(id).then((src) => {
    const m = src.clone(true);
    const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const fy = o.fit || [box.min.y, box.max.y], fx = o.span || [box.min.x, box.max.x];
    const sy = o.len ? o.len / Math.max(size.x, size.y, size.z) : (o.h || size.y) / (fy[1] - fy[0]);   // (len: by its longest side — a knife that lies on its side measured by its thickness was four men long)
    const sx = o.w ? o.w / (fx[1] - fx[0]) : sy, sz = o.d ? o.d / size.z : (o.w ? sx : sy);
    const spin = new THREE.Group(); spin.rotation.y = o.yaw || 0; g.add(spin);
    m.position.set(-c.x * sx, -fy[0] * sy, -c.z * sz); m.scale.set(sx, sy, sz);
    spin.add(m);
    m.traverse((n) => {
      if (!n.isMesh) return;
      n.castShadow = o.shadow !== false; n.receiveShadow = true;
      // (gold: Meshy's colour map is a dull ochre; lifted toward the game's gold plate, a little less than full metal so that it
      //  reads in a room lit by seven lamps — measured against the old vessels in tools/p168/heichal.cjs)
      const mt = n.material.clone(); mt.metalness = o.metal ? 0.82 * o.metal : 0; mt.roughness = o.rough || (o.metal ? 0.4 : 0.85);
      if (o.metal) mt.color.setRGB(1.45, 1.22, 0.86);
      if (o.env) mt.envMap = o.env; mt.envMapIntensity = o.envI || (o.metal ? 1.7 : 1);
      mt.emissive = new THREE.Color(0, 0, 0);
      if (o.clipY != null) {   // (cut everything above a world height: the Shulchan's corner spikes)
        mt.onBeforeCompile = (sh) => {
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vKY;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvKY = (modelMatrix * vec4(transformed, 1.0)).y;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vKY;').replace('void main() {', 'void main() {\n if (vKY > ' + (+o.clipY).toFixed(3) + ') discard;');
        };
        mt.customProgramCacheKey = () => 'kli-clip-' + o.clipY;
      }
      if (WHEELS && id === '75-agala-v4') rollWheels(n, mt, o.pole || 0);
      n.material = mt; K.mats.push(mt);
    });
    K.loaded = true; K.scale = [sx, sy, sz];
    if (o.onReady) o.onReady(g);
    return g;
  }).catch((e) => { K.err = String(e && e.message || e); return null; });
  ALL.add(g);
  return g;
}
/** the room's env map (gold needs something to reflect) */
export function setEnv(g, tex) { const K = g && g.userData.kli; if (!K) return; for (const m of K.mats) if (m.envMap !== tex) { m.envMap = tex; m.needsUpdate = true; } }
/** the "touch here" glow the old vessels had (0..1), warm gold */
export function setHi(g, v, t = 0) {
  const K = g && g.userData.kli; if (!K || (v === K.hi && v === 0)) return; K.hi = v;
  const k = v * (0.28 + 0.12 * Math.sin(t * 4));
  for (const m of K.mats) m.emissive.setRGB(1.6 * k, 1.05 * k, 0.35 * k);
}
export function kelimState() { return [...ALL].map((g) => ({ id: g.userData.kli.id, loaded: g.userData.kli.loaded, err: g.userData.kli.err, vis: g.visible })); }
globalThis.__KELIM = { KELIM, kliMesh, loadKli, kelimOn, state: kelimState };
