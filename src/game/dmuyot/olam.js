/* ── m168g (build 168) ── dmuyot/olam.js — the world's props from the Meshy community (free, CC0): market stalls, jars, baskets,
 * sacks, donkeys and an ox cart by the pens; a workshop, baskets, sacks and a wood cart by the builders' camp; olive trees along the
 * east road; date palms in the Kidron. Places: BOOK.olam (grid.js, rule 65); files: assets/olam/*.glb (tools/meshy-pack.mjs, SLOPPY=1),
 * inlined by files.js (globalThis.__KELIM_FILES). Each copy gets its own small turn and size (±6%), so repeated things never read as
 * stamped. A prop farther than BOOK.olam.near from the camera is not drawn. The donkeys and the oxen stand (tied at the market, the
 * cart parked) until they get a rig and walk. ?olam=0 (or ?kelim=0 / ?dmut=0) = the world as before. ── /m168g ── */
import { RITZPA, topOf } from './ritzpa.js';   // ── yaron 25.12 ──
import { OLAM as OLAM5, TREES } from '../world/ktovot.js';   // ── tzevet-5 ──
import * as THREE from 'three';
import { BOOK } from '../world/grid.js';
import { terrainH } from '../../world.js';
import { kliMesh, kelimOn } from './kelim.js'; import { GOVA1 } from './gova.js';
import { tied, omed, startCaravans, chamorimOn } from './chamorim.js';   // ── bamai-30 ──

export function olamOn() {
  try { return kelimOn() && new URLSearchParams(location.search).get('olam') !== '0'; } catch (e) { return false; }
}

const PLACED = [];
/* ── tzevet-5 ── the short names of the address table, and three things built here from what we own */
const NAME5 = { 'c75-agala': '75-agala-v4', 'sho-shor': '22-shor-masa', 'kev-keves': '18-keves' };
/* ── middot (25.12) ── the oxen of the ready-made carts and the oxen that stand: the factor that brings the back to a bull's 2.9 amot (in k05 the ox's back is at .74 of the whole cart's height, in k04 at .97, the ox alone .87) */
const MIDA = GOVA1 ? { 'k05-agalat-shvarim-etzim': 3.9 / 3.6, 'k04-agalat-shvarim-katzir': 3 / 3.6, 'sho-shor': 3.33 / 3 } : {};
/** a bound sheaf: ears spread at one end, stalks at the other, drawn in by its band; every stalk ends where it likes */
function sheaf(k) {
  const g = new THREE.CylinderGeometry(1, 1, 2, 22, 8), p = g.attributes.position, n = (a) => { const v = Math.sin(a * 91.7 + k * 13.3) * 4375.5; return v - Math.floor(v) - 0.5; };
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getX(i), p.getZ(i)), j = Math.round(a * 3.5), r0 = Math.hypot(p.getX(i), p.getZ(i)), r = (y > -0.2 ? 0.2 + 0.3 * Math.pow((y + 0.2) / 1.2, 0.8) : 0.2 + 0.16 * (-0.2 - y) / 0.8) * (1 + 0.28 * n(j)); const e = Math.abs(y) > 0.99 ? 0.35 * n(j + 40 * Math.round(r0 * 2)) : 0; p.setXYZ(i, Math.sin(a) * r * r0, y + e, Math.cos(a) * r * r0); }
  g.computeVertexNormals(); return g;
}
const LOADED = GOVA1 && chamorimOn() ? { 'k05-agalat-shvarim-etzim': 'stones', 'k04-agalat-shvarim-katzir': 'katzir' } : {};   // (the ready-made carts had their two oxen cast with them: a statue)
const LIVE = { 'sho-shor': 'shor-masa', 'kev-keves': 'keves' };   // ── bodkim ──
const here = (st) => !st || !globalThis.__HAMON_STG || st.includes(globalThis.__HAMON_STG);
const mat5 = new Map(), M5 = (c) => { if (!mat5.has(c)) mat5.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: 0.92 })); return mat5.get(c); };
const DUCHAN = { 'awn-lechem': '113-duchan-lechem-v1', 'awn-peirot': '114-duchan-peirot-v1', 'awn-bad': '115-duchan-bad-v1' }, YARON25 = !/[?&#]duchan=0\b/.test(String(location.search) + String(location.hash));   // ── yaron 25.12 ── (the approved stalls of bread, fruit and cloth in the old stalls' addresses; ?duchan=0 = the ones built here)
function own5(file, h, yaw, load = null) {
  if (YARON25 && DUCHAN[file]) return kliMesh(DUCHAN[file], { h, yaw });
  if (!/^(awn|log|c7o)-/.test(file)) return null;
  const G = new THREE.Group(), S = new THREE.Group(); S.rotation.y = yaw; G.add(S); G.name = 'kli-' + file; G.userData.kli = { id: file, loaded: true, err: null, ready: Promise.resolve() };
  const add = (geo, c, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, M5(c)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = m.receiveShadow = true; S.add(m); return m; };
  if (file === 'c7o-agala-shvarim') {   // the cart and its two oxen before it
    const c = kliMesh('75-agala-v4', { h, yaw: Math.PI / 2, pole: GOVA1 ? 0.27 : 0 });   /* (the model's shaft points along −x) */ S.add(c); const L = [c];
    for (const s of [-1, 1]) { const o = omed('shor-masa', GOVA1 ? 3.33 : 3); o.position.set(s * (GOVA1 ? 1.05 : 1.25), 0, GOVA1 ? 3.75 : 4.1); S.add(o); L.push(o); }
    // ── bodkim ── what it carries, on the bed (2 amot up, from z .9 back to −4.4, 2.7 wide)
    if (load === 'stones') for (const [x, y, z, w, hh, d] of [[-0.55, 2.42, -0.5, 1.05, 0.8, 1.7], [0.62, 2.38, -0.6, 1, 0.72, 1.5], [0.02, 2.46, -2.5, 1.9, 0.88, 1.5], [0.05, 3.2, -0.6, 1.3, 0.7, 1.3]]) add(new THREE.BoxGeometry(w, hh, d), ['#D3C3A0', '#C9B892', '#D9CBAA'][Math.round(w * 7) % 3], x, y, z);
    if (load === 'logs') for (const [x, y] of [[-0.75, 2.32], [0, 2.32], [0.75, 2.32], [-0.38, 2.92], [0.38, 2.92]]) add(new THREE.CylinderGeometry(0.33, 0.37, 6.4, 10), x ? '#8A5A34' : '#7C4F2C', x, y, -2 + 0.2 * x, Math.PI / 2);
    if (load === 'katzir') { for (let i = 0; i < 15; i++) { const r = i < 8 ? 0 : i < 13 ? 1 : 2, n = [8, 5, 2][r], j = i - [0, 8, 13][r], q = sheaf(i); const m = add(q, ['#D9B55C', '#CDA74E', '#E2C272'][i % 3], (j % 2 ? 0.42 : -0.42) * (r === 2 ? 0.2 : 1), 2.5 + r * 0.5, -3.7 + (j >> 1) * 1.3 + r * 0.6, 0, Math.PI / 2 + 0.12 * Math.sin(i * 3)); m.rotation.y = 0.15 * Math.sin(i * 5); m.scale.set(0.72, 0.72, 0.8); } }
    G.userData.kli.ready = Promise.all(L.map((q) => q.userData.kli.ready)); return G;
  }
  if (file === 'log-arazim') { const g = new THREE.CylinderGeometry(0.34, 0.38, 11, 9); for (const [y, z] of [[0.36, -0.8], [0.36, 0], [0.36, 0.8], [1.0, -0.4], [1.0, 0.4]]) add(g, '#8A5A34', 0, y, z, 0, Math.PI / 2); return G; }
  // a dealer's stall: a striped awning on four poles, a table, his goods
  const C = { 'awn-lechem': ['#B3452E', '#D9A55A'], 'awn-peirot': ['#7A8A3A', '#8E3B46'], 'awn-bad': ['#3F6E8C', '#B9A2C8'] }[file] || ['#B3452E', '#D9A55A'];
  for (const [x, z, y] of [[-2.7, -1.9, 4.6], [2.7, -1.9, 4.6], [-2.7, 1.9, 3.9], [2.7, 1.9, 3.9]]) add(new THREE.CylinderGeometry(0.09, 0.11, y, 6), '#6E5234', x, y / 2, z);
  const sl = new THREE.BoxGeometry(5.8 / 6 + 0.01, 0.06, 4.3); for (let i = 0; i < 6; i++) add(sl, i % 2 ? '#EEDFC0' : C[0], -2.9 + (i + 0.5) * 5.8 / 6, 4.28, 0, 0.18);
  add(new THREE.BoxGeometry(4.6, 0.14, 1.3), '#8C6A43', 0, 1.5, 0.9); for (const [x, z] of [[-2.1, 0.4], [2.1, 0.4], [-2.1, 1.4], [2.1, 1.4]]) add(new THREE.CylinderGeometry(0.07, 0.07, 1.45, 5), '#6E5234', x, 0.72, z);
  if (file === 'awn-bad') for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.2, 0.2, 1.1, 9), ['#7A3E3E', '#3F5F8C', '#C9A66B', '#556B3A', '#E0D7C5', '#6B4E7A'][i], -1.8 + i * 0.72, 1.78, 0.9, Math.PI / 2);
  else for (let i = 0; i < 4; i++) { add(new THREE.CylinderGeometry(0.46, 0.34, 0.3, 11), '#B58A4A', -1.65 + i * 1.1, 1.72, 0.9); for (let k = 0; k < 5; k++) add(new THREE.SphereGeometry(file === 'awn-lechem' ? 0.24 : 0.17, 8, 6), file === 'awn-lechem' ? C[1] : ['#8E3B46', '#6E8A3A', '#5A3A5E', '#C98A3A'][i], -1.65 + i * 1.1 + 0.2 * Math.cos(k * 1.26), 1.92, 0.9 + 0.2 * Math.sin(k * 1.26)).scale.y = 0.7; }
  return G;
}
let GROUND = null, FLOOR = null;
const FEET = (() => { try { return !/[?&#]feet=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
const glass = (m) => FEET && !Array.isArray(m.material) && !!m.material && m.material.transparent === true && m.material.depthWrite === false;   // ── tzevet-2 ── (D2-155, D2-69: a see-through plan, outline, glow or ghost is no floor) ──
export function startOlam(root, groundFn = null) {
  if (!olamOn() || !root || PLACED.length) return null;
  GROUND = groundFn;
  const O = BOOK.olam; if (!O) return null;
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const N5 = !/[?&#]olam=old\b/.test(String(location.search) + String(location.hash));   // ── tzevet-5 ── (agent 12's tested addresses, with the stages of each)
  const all = N5 ? [...OLAM5.shuk, ...OLAM5.camp, ...OLAM5.agalot, ...OLAM5.chayot, ...OLAM5.kfar, ...O.derech, ...O.kidron, ...(O.peirot || []).map((q) => (q[1] === 284 && q[2] === 30 ? [q[0], ...TREES['peirot:1'], ...q.slice(3)] : q))] : [...O.shuk, ...O.camp, ...O.derech, ...O.kidron, ...(O.peirot || []), ...(O.kfar || [])];   // ── m168n ── + the village and the market's well and mill   // ── m168k ── + figs, pomegranates
  const ready = [];
  for (const [file, x, z, h, yaw, st, extra] of all) {
    const fix = !!(extra && extra.fix), k = fix ? 1 + 0 * rnd() : 1 + (rnd() - 0.5) * 0.12, tn = fix ? 0 * rnd() : (rnd() - 0.5) * 0.3;
    const g = (chamorimOn() && /^k1[234]-/.test(file) ? tied(file, h * k, yaw + tn) : null) || (LOADED[file] ? own5('c7o-agala-shvarim', 3 * k, yaw + tn + Math.PI, /cedar/.test((extra && extra.t) || '') ? 'logs' : LOADED[file]) : own5(file, h * k, yaw + tn)) || (LIVE[file] ? omed(LIVE[file], h * k * (MIDA[file] || 1), { yaw: yaw + tn, graze: true }) : null) || kliMesh(NAME5[file] || file, { h: h * k * (MIDA[file] || 1), yaw: yaw + tn + (file === 'c75-agala' ? Math.PI / 2 : 0) });
    if (st) g.userData.st = st;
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
      if (RITZPA) { let t = null; try { t = topOf(m, x, z); } catch (e) { t = null; } if (t !== null) { if (t > top && t <= 600) top = t; continue; } }   // ── yaron 25.12 ──
      try { const h = RC.intersectObject(m, false); if (h.length && h[0].point.y > top) top = h[0].point.y; } catch (e) { /* */ } }
    if (top > -Infinity) return top;
    let y = null; try { y = groundFn ? groundFn(x, z) : null; } catch (e) { y = null; }
    return Number.isFinite(y) ? y : terrainH(x, z);
  };
  FLOOR = floorAt; startCaravans(root, floorAt);   // ── bamai-30 ──
  const near2 = (O.near || 200) ** 2;
  const cull = () => {
    const c = globalThis.__T && globalThis.__T.camera; if (!c) return;
    const p = c.position; let redraw = false;
    for (const g of PLACED) {
      const dx = g.position.x - p.x, dz = g.position.z - p.z; g.visible = globalThis.__OLAM_ALL === true || (dx * dx + dz * dz < near2 && here(g.userData.st));   // (__OLAM_ALL: the lab shots, whose free camera the game moves back between frames)
      if (g.visible && (!g.userData.fl || Date.now() - g.userData.fl > 5000)) { g.userData.fl = Date.now(); const y = floorAt(g.position.x, g.position.z); if (Number.isFinite(y)) { if (Math.abs(g.position.y - (y - 0.05)) > 0.2) redraw = true; g.position.y = y - 0.05; } }
    }
    if (redraw) try { globalThis.__T.renderer.shadowMap.needsUpdate = true; } catch (e) { /* */ }
  };
  cull(); setInterval(cull, 400);
  return PLACED;
}
export function olamState() { return PLACED.map((g) => ({ f: g.userData.olam, loaded: g.userData.kli.loaded, err: g.userData.kli.err, vis: g.visible, at: [g.position.x, +g.position.y.toFixed(1), g.position.z] })); }
globalThis.__OLAM = { state: olamState, terrainH, ground: (x, z) => (GROUND ? GROUND(x, z) : null), floor: (x, z) => (FLOOR ? FLOOR(x, z) : null) };
