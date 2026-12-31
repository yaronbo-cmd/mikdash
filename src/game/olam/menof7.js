/* ── tzevet-10 (24.12.2026) ── olam/menof7.js — the world's treadwheel crane that really works (agent 1, 01-kelim.md recipe R1): our own
 * model 74 (ground frame, stands, leaning legs, stay ropes), its frozen wheel, rope and stone cut away by the model's own coordinates
 * and given back as moving parts. Two men walk in the wheel; the wheel's angle and the stone's height are ONE number, so nothing turns by
 * itself: up 25 s, held 6 s, down 25 s, and the men rest 6 s. Local frame: the look is +z, the hook hangs at (0.95, 10).
 * ?mnof=0 = the stick crane of hamon-props.js. */
import * as THREE from 'three';
import { loadKli, kelimOn } from '../dmuyot/kelim.js';
import { ambientDmut, dmutOn } from '../dmuyot/index.js';

export const MNOF = (() => { try { return !/[?&#]mnof=0\b/.test(String(location.search) + String(location.hash)) && kelimOn() && dmutOn(); } catch (e) { return false; } })();
export const S = 13.65, HUB = [0.32, 5.98, -3.54], R = 4.7, UP = 25, HOLD = 6, LIFT = 5, PER = 2 * (UP + HOLD);
const lam = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 });
let WOOD, WOOD2, ROPE, PARTS = null;
/** the model's triangles in three lists: what stands, the stone with its hook, and what is thrown away */
export function parts() {
  if (PARTS) return PARTS;
  return (PARTS = loadKli('74-manof-galgal-v4').then((src) => {
    let m = null; src.traverse((o) => { if (o.isMesh && !m) m = o; });
    const g = m.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count, stay = [], load = [], p = [0, 0, 0];
    for (let i = 0; i < n; i += 3) {
      let r = 0, above = true, dx = 0, y1 = -9, x0 = 9, x1 = -9, z0 = 9, z1 = -9, y0 = 9, under = true;
      for (let k = 0; k < 3; k++) {
        const v = I ? I.getX(i + k) : i + k, x = P.getX(v), y = P.getY(v), z = P.getZ(v); p[k] = v;
        r = Math.max(r, Math.hypot(x + 0.087, y + 0.209)); if (!(y > 0.449 * x + 0.215)) above = false; if (!(y < 0.449 * x + 0.2)) under = false; dx = Math.max(dx, Math.abs(x + 0.087));
        y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      }
      const post = dx < 0.055 && y1 < -0.159 && (z0 > 0.12 || z1 < -0.17), wheel = r < 0.395 && z0 > -0.215 && z1 < 0.17 && !above && !post;
      const stone = x0 > 0.78 && y1 < -0.04, rope = x0 > 0.78 && y1 < 0.4 && !stone, short = x0 > -0.81 && x1 < -0.42 && y0 > -0.5 && under && !wheel;
      if (stone) load.push(...p); else if (!wheel && !rope && !short) stay.push(...p);
    }
    const cut = (L) => { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(L); q.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.8); return q; };
    // the model's axes → ours: x' = −z·S, y' = (y + 0.647)·S, z' = x·S − 2.35
    const mx = new THREE.Matrix4().set(0, 0, -S, 0, 0, S, 0, 0.647 * S, S, 0, 0, -2.35, 0, 0, 0, 1);
    return { stay: cut(stay), load: cut(load), mat: m.material, mx };
  }));
}
export function bar(G, a, b, w, m) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), o = new THREE.Mesh(new THREE.BoxGeometry(w * 2, L, w * 2), m);
  o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); o.castShadow = true; G.add(o); return o;
}
let N = 0; const _z = new THREE.Vector3(0, 0, 1), _q = new THREE.Vector3();
/** where the man of the guiding line stands (local), for the three cranes whose men have a place of their own (ktovot.js MENFIX) */
const TAGS = { '-100,-104': [4.6, 8], '-80,-104': [4.6, 8], '51,41': [3.5, 14] };
export function menof7(G, x = 0, z = 0) {
  const [tx, tz] = TAGS[x + ',' + z] || [6.6, 10], tl = Math.hypot(tx - 0.95, tz - 10) || 1, ux = (tx - 0.95) / tl, uz = (tz - 10) / tl;
  if (!WOOD) { WOOD = lam('#9A7046'); WOOD2 = lam('#7A5636'); ROPE = lam('#C9A86A'); }
  const W = new THREE.Group(); W.position.set(...HUB); G.add(W);
  for (const s of [-2.05, 2.05]) {   // two rims, eight spokes in the plane of each: the middle is free for the men
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.2, 6, 28), WOOD2); rim.rotation.y = Math.PI / 2; rim.position.x = s; rim.castShadow = true; W.add(rim);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI, c = Math.cos(a) * R, n = Math.sin(a) * R; bar(W, [s, -c, -n], [s, c, n], 0.13, WOOD); }
  }
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, t = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.12, 0.62), WOOD); t.position.set(0, Math.cos(a) * (R - 0.08), Math.sin(a) * (R - 0.08)); t.rotation.x = a; W.add(t); }
  const ax = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 6.6, 10).rotateZ(Math.PI / 2), WOOD2); W.add(ax);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.8, 14).rotateZ(Math.PI / 2), ROPE); drum.position.x = 2.65; W.add(drum);
  bar(G, [HUB[0] + 2.65, HUB[1] + 0.65, HUB[2]], [0.95, 15.6, 9.4], 0.06, ROPE);   // from the drum up to the head of the legs
  const rope = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1, 0.16).translate(0, 0.5, 0), ROPE); rope.position.set(0.95, 8.4, 10); G.add(rope);
  const tag = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1).translate(0, 0, 0.5), ROPE); tag.position.set(tx - ux * 0.7, 2.35, tz - uz * 0.7); G.add(tag);   // (the guiding line, from the stone to the hands of the man beside it: ktovot.js MEN)
  const L = new THREE.Group(); G.add(L);
  parts().then((q) => { for (const [g, to] of [[q.stay, G], [q.load, L]]) { const o = new THREE.Mesh(g, q.mat); o.matrixAutoUpdate = false; o.matrix.copy(q.mx); o.castShadow = true; to.add(o); } }).catch(() => {});
  const men = [[-0.55, 'banai-chason'], [1.15, 'uman-bniya']].map(([x, id]) => { const g = new THREE.Group(); g.position.set(x, 1.82, -1.75); G.add(g); g.visible = false; return { g, id, F: null }; });
  let t = (N++ * 23.7) % PER; const _w = new THREE.Vector3();
  const tick = (dt, cam) => {
    t = (t + dt) % PER;
    const k = t < UP ? t / UP : t < UP + HOLD ? 1 : t < 2 * UP + HOLD ? 1 - (t - UP - HOLD) / UP : 0, walk = t < UP || (t >= UP + HOLD && t < 2 * UP + HOLD);
    const h = -2.15 + LIFT * k; L.position.y = h; W.rotation.x = -(LIFT * k) / 0.7;   // one number: the way of the stone is the way of the drum
    rope.position.y = 8.4 + h; rope.scale.y = Math.max(0.1, 14.3 - 8.4 - h);
    { const dh = tl - 0.7 - 1.6, dy = 5 + h - 2.35, l = Math.hypot(dh, dy); tag.scale.z = l; tag.rotation.set(0, 0, 0); tag.quaternion.setFromUnitVectors(_z, _q.set(-ux * dh / l, dy / l, -uz * dh / l)); }
    G.getWorldPosition(_w); const near = !cam || _w.distanceToSquared(cam.position) < 170 * 170;
    for (const m of men) { if (near && !m.F) { try { m.F = ambientDmut(m.g, m.id, 3.5); } catch (e) { m.F = {}; } } m.g.visible = near; m.g.userData.dmutAct = walk ? 'climb' : null; }
  };
  tick(0, null); men.forEach((m) => { m.g.visible = false; });
  return { tick };
}
try { globalThis.__MENOF7 = { menof7, THREE, ambientDmut, loadKli }; } catch (e) { /* */ }   // (the robots' pictures)
