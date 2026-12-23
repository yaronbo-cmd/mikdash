/* ── tnufa (23.12) ── STAGE 4: THE GATE IS A BUILDING SITE (ירון 23.12 "כנ"ל ב3-5… צוותים בנ.צ"; Gemini, comparing build 68: "scaffolds of
 * timber beside the openings, beams by the work, a rope team" — today the gate stood alone as a door). Every stage-4 act gets, at ITS gate:
 * two timber scaffold towers astride the opening with a mason on each (hammer), a shear-legs over the opening with its rope down to a team
 * of four pulling in the court, a beam pile with two carpenters. All fixed to the gate's frame (נ.צ), nobody walks. ?tnufa=0 = without. */
import * as THREE from 'three';
import { makeCrew } from '../h146/slice2.js';
import { frameOf, FLOOR, LEAF_H, W4 } from './world4.js';

export const TNU4 = (() => { try { return new URLSearchParams(location.search + location.hash.replace(/^#/, '&')).get('tnufa') !== '0'; } catch (e) { return true; } })();

const WOOD = '#8A6440', WOOD2 = '#6E4E30';
function beam(G, a, b, r = 0.22, c = WOOD) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length();
  const m = new THREE.Mesh(new THREE.BoxGeometry(r * 2, L, r * 2), new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }));
  m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  m.castShadow = true; G.add(m); return m;
}
function tower(G, x, z, y0, H, k) {
  const w = 3, dz = 3, ps = [[x - w / 2, z], [x + w / 2, z], [x - w / 2, z + k * dz], [x + w / 2, z + k * dz]];
  for (const p of ps) beam(G, [p[0], y0, p[1]], [p[0], y0 + H, p[1]]);
  for (let y = 5; y <= H; y += 5) {
    beam(G, [x - w / 2, y0 + y, z], [x + w / 2, y0 + y, z], 0.15); beam(G, [x - w / 2, y0 + y, z + k * dz], [x + w / 2, y0 + y, z + k * dz], 0.15);
    const pl = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.25, dz + 0.4), new THREE.MeshStandardMaterial({ color: WOOD2, roughness: 1 }));
    pl.position.set(x, y0 + y, z + k * dz / 2); pl.receiveShadow = pl.castShadow = true; G.add(pl);
    beam(G, [x - w / 2, y0 + y - 5, z], [x + w / 2, y0 + y, z], 0.1);   // the X brace
  }
}
/** the yard round gate gk; returns { frame(dt), dispose() } */
export function gateYard(A, X, gk) {
  if (!TNU4 || !gk) return null;
  const G = new THREE.Group(); A.G.add(G);
  let F; try { F = frameOf(gk); } catch (e) { return null; }
  const k = F.k, y0 = FLOOR, half = W4.half || 5, H = Math.ceil((LEAF_H + 4) / 5) * 5;
  const xs = [F.c - half - 4.5, F.c + half + 4.5], zT = F.inn(1.2);
  xs.forEach((x) => tower(G, x, zT, y0, H, k));
  // the shear-legs over the opening: two legs from the towers' feet, a pulley at the top over the opening's middle
  const top = [F.c, y0 + H + 6, F.inn(2.5)];
  beam(G, [xs[0], y0, F.inn(4)], top, 0.28); beam(G, [xs[1], y0, F.inn(4)], top, 0.28);
  const pul = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.4, 14), new THREE.MeshStandardMaterial({ color: '#4A3A28' })); pul.rotation.z = Math.PI / 2; pul.position.set(top[0], top[1] - 0.6, top[2]); G.add(pul);
  // the beam pile on the court floor, beside the east tower
  const px = F.c + half + 12, pz = F.inn(9);
  for (let i = 0; i < 9; i++) { const row = Math.floor(i / 3), j = i % 3; beam(G, [px - 5, y0 + 0.35 + row * 0.7, pz + (j - 1) * 0.75], [px + 5, y0 + 0.35 + row * 0.7, pz + (j - 1) * 0.75], 0.33, i % 2 ? WOOD : WOOD2); }
  const C = makeCrew(A, X);
  const gate = { x: F.c, y: y0 + 8, z: F.f };
  // masons on the towers' top planks
  xs.forEach((x, i) => { C.man('m' + i, i ? 'uman-bniya' : 'naar-avoda', 'hammer', '23-patish-v4'); C.put('m' + i, { x, y: y0 + H + 0.13, z: zT + k * 1.5 }, { x: F.c, y: 0, z: zT + k * 1.5 }); });
  // the rope team: four men in a line in the court, the rope from the pulley down through them
  const rx = F.c - half - 10, team = [0, 1, 2, 3].map((i) => ({ x: rx - i * 2.2, y: y0, z: F.inn(10 + i * 2.6) }));
  team.forEach((p, i) => { C.man('p' + i, i % 2 ? 'naar-avoda' : 'uman-bniya', 'pull'); C.put('p' + i, p, { x: p.x + 2.2, y: 0, z: p.z - k * 2.6 }); });
  // carpenters at the pile
  C.man('c0', 'uman-bniya', 'hammer', '23-patish-v4'); C.put('c0', { x: px - 3, y: y0, z: pz + k * 2 }, { x: px - 3, y: 0, z: pz });
  C.man('c1', 'naar-avoda', 'dig'); C.put('c1', { x: px + 3, y: y0, z: pz + k * 2 }, { x: px + 3, y: 0, z: pz });
  let t = 0;
  return {
    frame(dt) {
      t += dt; C.frame(dt);
      const last = team[team.length - 1], sway = Math.sin(t * 1.3) * 0.4;
      C.rope('r', { x: top[0], y: top[1] - 0.6, z: top[2] }, { x: team[0].x + 0.3, y: y0 + 1.3 + sway * 0.2, z: team[0].z });
      C.rope('r2', { x: team[0].x, y: y0 + 1.3, z: team[0].z }, { x: last.x - 1.5, y: y0 + 1.0, z: last.z + k * 1.5 });
      void gate;
    },
    dispose() { try { C.dispose(); } catch (e) { /* */ } try { A.G.remove(G); } catch (e) { /* */ } },
  };
}
