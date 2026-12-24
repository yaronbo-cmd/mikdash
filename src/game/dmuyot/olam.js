/* ── m168g (build 168) ── dmuyot/olam.js — the world's props from the Meshy community (free, CC0): market stalls, jars, baskets,
 * sacks, donkeys and an ox cart by the pens; a workshop, baskets, sacks and a wood cart by the builders' camp; olive trees along the
 * east road; date palms in the Kidron. Places: BOOK.olam (grid.js, rule 65); files: assets/olam/*.glb (tools/meshy-pack.mjs, SLOPPY=1),
 * inlined by files.js (globalThis.__KELIM_FILES). Each copy gets its own small turn and size (±6%), so repeated things never read as
 * stamped. A prop farther than BOOK.olam.near from the camera is not drawn. The donkeys and the oxen stand (tied at the market, the
 * cart parked) until they get a rig and walk. ?olam=0 (or ?kelim=0 / ?dmut=0) = the world as before. ── /m168g ── */
import * as THREE from 'three';
import { BOOK } from '../world/grid.js';
import { terrainH } from '../../world.js';
import { kliMesh, kelimOn } from './kelim.js';

export function olamOn() {
  try { return kelimOn() && new URLSearchParams(location.search).get('olam') !== '0'; } catch (e) { return false; }
}

const PLACED = [];
let GROUND = null, FLOOR = null;
const FEET = (() => { try { return !/[?&#]feet=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
const glass = (m) => FEET && !Array.isArray(m.material) && !!m.material && m.material.transparent === true && m.material.depthWrite === false;   // ── tzevet-2 ── (D2-155, D2-69: a see-through plan, outline, glow or ghost is no floor) ──
export function startOlam(root, groundFn = null) {
  if (!olamOn() || !root || PLACED.length) return null;
  GROUND = groundFn;
  const O = BOOK.olam; if (!O) return null;
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const all = [...O.shuk, ...O.camp, ...O.derech, ...O.kidron, ...(O.peirot || []), ...(O.kfar || [])];   // ── m168n ── + the village and the market's well and mill   // ── m168k ── + figs, pomegranates
  const ready = [];
  for (const [file, x, z, h, yaw] of all) {
    const k = 1 + (rnd() - 0.5) * 0.12;
    const g = kliMesh(file, { h: h * k, yaw: yaw + (rnd() - 0.5) * 0.3 });
    g.position.set(x, terrainH(x, z) - 0.05, z);   // (until the site answers: then the ground as the site SHOWS it — the hill's cut, the fill)
    g.userData.olam = file;
    root.add(g); PLACED.push(g); ready.push(g.userData.kli.ready);
  }
  // (the world's shadow map is drawn once: draw it again when the props are in, so they cast and take the sun's shadow)
  Promise.all(ready).then(() => { try { const r = globalThis.__T && globalThis.__T.renderer; if (r) r.shadowMap.needsUpdate = true; } catch (e) { /* */ } });
  // the ground as it is DRAWN: the top surface straight under the prop among the world's own meshes (the site's hill, its
  // pavements and the valley's ground, cut and filled by the stages; the sky dome, people, animals and these props left out),
  // else the site's own ground (stages.groundAt), else the valley's terrain. The list of meshes is gathered again every few
  // seconds (the stages build their pieces as they open).
  const RC = new THREE.Raycaster(), DOWN = new THREE.Vector3(0, -1, 0), FROM = new THREE.Vector3();
  let meshes = null, gathered = 0;
  const mine = (o) => { for (let q = o; q; q = q.parent) if (q.userData && (q.userData.kli || q.userData.dmut)) return true; return false; };
  const floorAt = (x, z) => {
    const now = Date.now();
    if (!meshes || now - gathered > 8000) { meshes = []; gathered = now; root.traverse((m) => { if (m.isMesh && !m.isSkinnedMesh && !m.isInstancedMesh && !m.isSprite && m.name !== 'sky' && m.geometry && !glass(m) && !mine(m)) meshes.push(m); }); }
    FROM.set(x, 600, z); RC.set(FROM, DOWN); RC.far = 1200; let top = -Infinity;
    for (const m of meshes) { if (!m.visible) continue; let v = true; for (let q = m.parent; q; q = q.parent) if (!q.visible) { v = false; break; } if (!v) continue;
      try { const h = RC.intersectObject(m, false); if (h.length && h[0].point.y > top) top = h[0].point.y; } catch (e) { /* */ } }
    if (top > -Infinity) return top;
    let y = null; try { y = groundFn ? groundFn(x, z) : null; } catch (e) { y = null; }
    return Number.isFinite(y) ? y : terrainH(x, z);
  };
  FLOOR = floorAt;
  const near2 = (O.near || 200) ** 2;
  const cull = () => {
    const c = globalThis.__T && globalThis.__T.camera; if (!c) return;
    const p = c.position; let redraw = false;
    for (const g of PLACED) {
      const dx = g.position.x - p.x, dz = g.position.z - p.z; g.visible = globalThis.__OLAM_ALL === true || dx * dx + dz * dz < near2;   // (__OLAM_ALL: the lab shots, whose free camera the game moves back between frames)
      if (g.visible && (!g.userData.fl || Date.now() - g.userData.fl > 5000)) { g.userData.fl = Date.now(); const y = floorAt(g.position.x, g.position.z); if (Number.isFinite(y)) { if (Math.abs(g.position.y - (y - 0.05)) > 0.2) redraw = true; g.position.y = y - 0.05; } }
    }
    if (redraw) try { globalThis.__T.renderer.shadowMap.needsUpdate = true; } catch (e) { /* */ }
  };
  cull(); setInterval(cull, 400);
  return PLACED;
}
export function olamState() { return PLACED.map((g) => ({ f: g.userData.olam, loaded: g.userData.kli.loaded, err: g.userData.kli.err, vis: g.visible, at: [g.position.x, +g.position.y.toFixed(1), g.position.z] })); }
globalThis.__OLAM = { state: olamState, terrainH, ground: (x, z) => (GROUND ? GROUND(x, z) : null), floor: (x, z) => (FLOOR ? FLOOR(x, z) : null) };
