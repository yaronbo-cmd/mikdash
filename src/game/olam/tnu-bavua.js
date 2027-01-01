/* ── bamai-3 (25.12.2026) ── olam/tnu-bavua.js — WHAT THE GOLD AND THE BRONZE SEE. The metals mirrored only the sky, so a gold plate beside
 * a wall was as bright as one in the open. Now the world round the eye (walls, floor, altar, people) is caught once into a small cube, one
 * side a frame, and every metal and still water nearby reflects it; it is caught again when the eye goes to another place or the hour
 * changes. The House's inside has its own (sanctuary.js) and is not touched. Off with ?bavua=0. */
import * as THREE from 'three';

export const BAVUA = (() => { try { return !/[?&#]bavua=0\b/.test(location.search + location.hash); } catch (e) { return true; } })();
const CELL = 36, SIDES = [[1, 0, 0, 0, 1, 0], [-1, 0, 0, 0, 1, 0], [0, 1, 0, 0, 0, -1], [0, -1, 0, 0, 0, 1], [0, 0, 1, 0, 1, 0], [0, 0, -1, 0, 1, 0]];

export function createMirror({ renderer, scene, camera, pmrem, phone }) {
  if (!BAVUA) return { tick() {} };
  const N = phone ? 64 : 128, rt = new THREE.WebGLCubeRenderTarget(N, { type: THREE.HalfFloatType, generateMipmaps: false }), eye = new THREE.PerspectiveCamera(-90, 1, 0.6, 700), at = new THREE.Vector3(), v = new THREE.Vector3(), base = new WeakMap();
  let key = null, side = -1, env = null, calm = 0, scan = 0, last = new THREE.Vector3();
  const wants = (m) => m && m.isMeshStandardMaterial && !m.userData.sky &&   // (sky: the gold high on the House's front sees the open sky and not the walls round the eye)
    (m.metalness >= 0.5 || (m.transparent && m.roughness <= 0.16));
  function give() {
    if (!env) return; const k = scene.environmentIntensity == null ? 1 : scene.environmentIntensity;
    scene.traverse((o) => { if (!o.isMesh) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!wants(m) || (m.envMap && !base.has(m))) continue; if (!base.has(m)) base.set(m, m.envMapIntensity == null ? 1 : m.envMapIntensity);
      if (m.envMap !== env.texture) { const fresh = !m.envMap; m.envMap = env.texture; if (fresh) m.needsUpdate = true; } m.envMapIntensity = base.get(m) * Math.max(0.55, k);
    } });
  }
  function shot(i) {
    const s = SIDES[i], keep = { t: renderer.getRenderTarget(), f: renderer.getActiveCubeFace(), a: renderer.shadowMap.autoUpdate, tm: renderer.toneMapping }; eye.position.copy(at); eye.up.set(s[3], s[4], s[5]); eye.lookAt(v.set(at.x + s[0], at.y + s[1], at.z + s[2]));
    renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(rt, i); renderer.clear(); try { renderer.render(scene, eye); } finally { renderer.setRenderTarget(keep.t, keep.f); renderer.shadowMap.autoUpdate = keep.a; renderer.toneMapping = keep.tm; }
  }
  return {
    get env() { return env; },
    tick(dt) {
      if (side >= 0) { shot(side++); if (side > 5) { side = -1; const old = env; env = pmrem.fromCubemap(rt.texture); give(); if (old) setTimeout(() => old.dispose(), 0); } return; }
      calm = camera.position.distanceTo(last) < 0.6 + 6 * dt ? calm + dt : 0; last.copy(camera.position); scan += dt; if (env && scan > 4) { scan = 0; give(); }
      if (calm < 0.5) return; const p = camera.position, k = [Math.round(p.x / CELL), Math.round(p.z / CELL), Math.round(p.y / 60), scene.environment && scene.environment.uuid].join();
      if (k !== key) { key = k; at.copy(p); side = 0; }
    },
  };
}
