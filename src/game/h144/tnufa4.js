/* ── tnufa (23.12) ── STAGE 4: THE GATE IS A BUILDING SITE (ירון 23.12 "כנ"ל ב3-5… צוותים בנ.צ"; Gemini, comparing build 68: "scaffolds of
 * timber beside the openings, beams by the work, a rope team" — today the gate stood alone as a door). Every stage-4 act gets, at ITS gate:
 * two timber scaffold towers astride the opening with a mason on each (hammer), a shear-legs over the opening with its rope down to a team
 * of four pulling in the court, a beam pile with two carpenters. All fixed to the gate's frame (נ.צ), nobody walks. ?tnufa=0 = without. */
import { flameMesh } from '../olam/tnu-props.js';   // ── bamai-2 ──
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-2 ──
import { MNOF, chizuk } from '../olam/tnu-chizuk.js';   // ── tzevet-10 ── (what holds it up; ?mnof=0 = as before)
import * as THREE from 'three';
import { makeCrew } from '../h146/slice2.js';
import { frameOf, FLOOR, LEAF_H, W4 } from './world4.js';
import { KELIM } from '../olam/tnu-kelim.js';   // ── tzevet-1 ── (tools and machines, 01-kelim.md; ?kelim=0 = as before)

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
    if (MNOF) beam(G, [x + (y % 10 ? -1 : 1) * w / 2, y0 + y + 0.2, z + k * dz], [x + (y % 10 ? -1 : 1) * w / 2, y0 + y + 0.2, z - k * 1.4], 0.13, WOOD2);   // ── tzevet-10 ── (K1-28: a putlog into the wall at every floor)
  }
  if (MNOF) { const Z = chizuk(THREE, G); for (let y = 0; y + 5 <= H; y += 5) Z.ladder([x + (y % 10 ? 1 : -1) * 0.8, y0 + y, z + k * (dz + 0.35)], [x + (y % 10 ? 1 : -1) * 0.8, y0 + y + 5.6, z + k * (dz + 0.12)], [1, 0], 0.9); }
}
/** the yard round gate gk; returns { frame(dt), dispose() } */
export function gateYard(A, X, gk, o = {}) {
  if (!TNU4 || !gk || o.night) return null;
  const G = new THREE.Group(); A.G.add(G);
  let F; try { F = frameOf(gk); } catch (e) { return null; }
  const k = F.k, y0 = FLOOR, half = W4.half || 5, H = Math.ceil((LEAF_H + 4) / 5) * 5;
  const xs = [F.c - half - 4.5, F.c + half + 4.5], zT = F.inn(1.2);
  xs.forEach((x) => tower(G, x, zT, y0, H, k));
  // the shear-legs over the opening: two legs from the towers' feet, a pulley at the top over the opening's middle
  const top = [F.c, y0 + H + 6, F.inn(2.5)];
  beam(G, [xs[0], y0, F.inn(4)], top, 0.28); beam(G, [xs[1], y0, F.inn(4)], top, 0.28);
  const pul = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.4, 14), new THREE.MeshStandardMaterial({ color: '#4A3A28' })); pul.rotation.z = Math.PI / 2; pul.position.set(top[0], top[1] - 0.6, top[2]); G.add(pul);
  if (MNOF) { const Z = chizuk(THREE, G); for (const s of [-1, 1]) { Z.stay(top, [F.c + s * 9, y0, F.inn(26)]); } Z.rod([top[0], top[1] - 0.9, top[2]], [top[0], top[1] - 7, top[2]], 0.1, 'rope'); Z.rod([top[0] - 1.1, top[1] - 7, top[2]], [top[0] + 1.1, top[1] - 7, top[2]], 0.3, 'dark'); }   // ── tzevet-10 ── (K1-29: guy ropes to stakes; the hoist's own end hangs ready with its spreader)
  // the beam pile on the court floor, beside the east tower
  const px = F.c + half + 12, pz = F.inn(9);
  for (let i = 0; i < 9; i++) { const row = Math.floor(i / 3), j = i % 3; beam(G, [px - 5, y0 + 0.35 + row * 0.7, pz + (j - 1) * 0.75], [px + 5, y0 + 0.35 + row * 0.7, pz + (j - 1) * 0.75], 0.33, i % 2 ? WOOD : WOOD2); }
  const C = makeCrew(A, X);
  const gate = { x: F.c, y: y0 + 8, z: F.f };
  // masons on the towers' top planks
  xs.forEach((x, i) => { C.man('m' + i, i ? 'uman-bniya' : 'naar-avoda', 'hammer', '23-patish-v4'); C.put('m' + i, { x, y: y0 + H + 0.13, z: zT + k * 1.5 }, { x: F.c, y: 0, z: zT + k * 1.5 }); });
  // the rope team: four men in a line in the court, the rope from the pulley down through them
  const rx = F.c - half - 10, team = [0, 1, 2, 3].map((i) => ({ x: rx - i * 2.2, y: y0, z: F.inn(10 + i * 2.6) }));
  team.forEach((p, i) => { C.man('p' + i, i % 2 ? 'naar-avoda' : 'uman-bniya', 'pull'); 
    // (a team that brings the leaf begins AT the leaf's rope: put here first, it walked off after a leaf that went without it)
    const q = KELIM && o.delivery ? { x: F.c - 46 + 8 + i * 2.2, y: y0, z: F.inn(14) + (i % 2 ? 0.5 : -0.5) } : null;
    C.put('p' + i, q || p, q ? { x: q.x - 3, y: 0, z: q.z } : { x: p.x + 2.2, y: 0, z: p.z - k * 2.6 }); });
  const HY = KELIM ? 1.95 : 1.3;   // (the height of the hands that hold a rope)
  // carpenters at the pile
  C.man('c0', 'uman-bniya', 'hammer', '23-patish-v4'); C.put('c0', { x: px - 3, y: y0, z: pz + k * 2 }, { x: px - 3, y: 0, z: pz });
  C.man('c1', 'naar-avoda', 'dig'); C.put('c1', { x: px + 3, y: y0, z: pz + k * 2 }, { x: px + 3, y: 0, z: pz });
  // ── the delivery (tliya): the wing, lying on three rollers, comes along the court from the carpenters' side to the gate's foot,
  //  four men ahead on its rope; at the foot it is raised (fades) and the act's own leaf stands in the opening
  let DV = null;
  if (o.delivery) {
    const W = new THREE.Group(); G.add(W);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(LEAF_H * 0.5, 0.42, 5), new THREE.MeshStandardMaterial({ color: '#9A6A3C', roughness: 0.9, transparent: true }));
    leaf.position.y = 1.05; leaf.castShadow = true; W.add(leaf);
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(LEAF_H * 0.5 + 0.1, 0.25, 0.3), new THREE.MeshStandardMaterial({ color: '#5A3A20' })); b.position.set(0, 1.3, -2 + i * 1.33); W.add(b); }
    const rollers = [-3, 0, 3].map((x) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 6, 10), new THREE.MeshStandardMaterial({ color: '#6E4E30' })); r.rotation.x = Math.PI / 2; r.position.set(x, 0.4, 0); W.add(r); return r; });
    const z0 = F.inn(14), xFrom = F.c - 46, xTo = F.c - 6;
    DV = { W, leaf, rollers, z0, xFrom, xTo, T: 6.5, t: 0 };
    W.position.set(xFrom, y0, z0);
    if (!KELIM) ['d0', 'd1', 'd2', 'd3'].forEach((k2, i) => C.man(k2, i % 2 ? 'naar-avoda' : 'uman-bniya', 'pull'));
  }
  // ── tzevet-1 ── (K1-30: the leaf and its four men drove through the team that stood on its way: now ONE team brings the leaf, lets go and walks to the pulley's rope)
  let WK = null; const hid = { x: F.c, y: y0 - 3, z: F.inn(14) };
  let t = 0;
  return {
    frame(dt) {
      t += dt; C.frame(dt);
      if (DV) {
        DV.t += dt; const u = Math.min(1, DV.t / DV.T), e = u * u * (3 - 2 * u), x = DV.xFrom + (DV.xTo - DV.xFrom) * e;
        DV.W.position.x = x; for (const r of DV.rollers) r.rotation.y += dt * 2.5 * (1 - u);
        (KELIM ? ['p0', 'p1', 'p2', 'p3'] : ['d0', 'd1', 'd2', 'd3']).forEach((k2, i) => { const p = { x: x + 8 + i * 2.2, y: y0, z: DV.z0 + (i % 2 ? 0.5 : -0.5) }; C.put(k2, p, { x: p.x + (KELIM ? -3 : 3), y: 0, z: p.z });   /* (hand over hand: he faces the load and steps back) */ C.act(k2, u < 1 ? 'pull' : 'idle'); });
        C.rope('dv', { x: x + LEAF_H * 0.25, y: y0 + 1.2, z: DV.z0 }, { x: x + 8 + 3 * 2.2 + 0.6, y: y0 + HY, z: DV.z0 });
        if (KELIM && u >= 1) C.rope('dv', hid, hid);
        if (u >= 1) { const f = Math.max(0, 1 - (DV.t - DV.T) / 0.8); DV.leaf.material.opacity = f; if (f <= 0) { if (KELIM) WK = { t: 0, from: team.map((q, i) => ({ x: x + 8 + i * 2.2, z: DV.z0 + (i % 2 ? 0.5 : -0.5) })) }; DV.W.visible = false; DV = null; } }
      }
      if (WK) { WK.t += dt; let on = false; team.forEach((q, i) => { const a = WK.from[i], L = Math.hypot(q.x - a.x, q.z - a.z), w = Math.min(1, Math.max(0, WK.t - 0.25 * i) * 4.4 / L); if (w < 1) on = true; C.put('p' + i, { x: a.x + (q.x - a.x) * w, y: y0, z: a.z + (q.z - a.z) * w }, w < 1 ? { x: q.x, y: y0, z: q.z } : { x: q.x + 2.2, y: 0, z: q.z - k * 2.6 }); C.act('p' + i, w < 1 ? 'walk' : 'pull'); }); if (!on) WK = null; }
      if (KELIM && (DV || WK)) { C.rope('r', { x: top[0], y: top[1] - 0.6, z: top[2] }, { x: team[0].x + 0.3, y: y0 + 0.2, z: team[0].z }); C.rope('r2', hid, hid); return; }   // (nobody at the pulley's rope yet: its end lies on the floor)
      const last = team[team.length - 1], sway = Math.sin(t * 1.3) * 0.4;
      C.rope('r', { x: top[0], y: top[1] - 0.6, z: top[2] }, { x: team[0].x + 0.3, y: y0 + HY + sway * 0.2, z: team[0].z });
      C.rope('r2', { x: team[0].x, y: y0 + HY, z: team[0].z }, { x: last.x - 1.5, y: y0 + 1.0, z: last.z + k * 1.5 });
      void gate;
    },
    cheer() { try { C.cheer(); } catch (e) { /* */ } },
    dispose() { try { C.dispose(); } catch (e) { /* */ } try { A.G.remove(G); } catch (e) { /* */ } },
  };
}

/** ── the evening (neila, Gemini 9.2: "torches are lit by each gate"): a torch on each side of every gate, dark until THAT gate is
 *  locked; then its flame and a warm light. Returns { lit(gk), frame(dt), dispose() } */
export function gateTorches(A, gates) {
  if (!TNU4) return null;
  const G = new THREE.Group(); A.G.add(G); const by = {}; let t = 0;
  const pole = new THREE.MeshStandardMaterial({ color: '#4A3420', roughness: 1 });
  for (const gk of gates || []) {
    let F; try { F = frameOf(gk); } catch (e) { continue; } const half = W4.half || 5, list = [];
    for (const sd of [-1, 1]) {
      const x = F.c + sd * (half + 2.2), z = F.inn(1.4);
      const P = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 8, 8), pole); P.position.set(x, FLOOR + 4, z); G.add(P);
      const fl = GOVA1 ? flameMesh(THREE, 0.55, 2) : new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.2, 10), new THREE.MeshBasicMaterial({ color: '#FFB347', transparent: true, opacity: 0.95 }));   // ── bamai-2 ──
      fl.position.set(x, FLOOR + (GOVA1 ? 8 : 9.1), z); fl.visible = false; G.add(fl);
      const L = new THREE.PointLight('#FFB060', 0, 30, 1.4); L.position.set(x, FLOOR + 9.2, z); G.add(L);
      list.push({ fl, L });
    }
    by[gk] = { list, on: false };
  }
  return {
    lit(gk) { const b = by[gk]; if (!b || b.on) return; b.on = true; for (const q of b.list) { q.fl.visible = true; q.L.intensity = 2.2; } },
    frame(dt) { t += dt; for (const b of Object.values(by)) if (b.on) b.list.forEach((q, i) => { const f = 0.9 + Math.sin(t * 11 + i * 2) * 0.1; q.fl.scale.set(f, 0.9 + Math.sin(t * 7 + i) * 0.15, f); q.L.intensity = 2.0 * f; }); },
    dispose() { try { A.G.remove(G); } catch (e) { /* */ } },
  };
}
