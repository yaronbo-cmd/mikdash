/* ── tzevet-10 (24.12.2026) ── olam/tnu-mesi.js — NOTHING HEAVY MOVES BY ITSELF (list 05, rule R49).
 *   mesi(X, list, o) → { stop() }   men who go to the thing that moves now and push it with their hands, and rest when it rests.
 *     list  [[lx, lz, id], …]  each man's place beside the thing, in the thing's own axes (amot; its scale does not count)
 *     o.get()  → the thing (an Object3D) or null = nobody is needed (they stay where they are)
 *     o.y(x, z)  the floor · o.act  what they do while it moves ('push') · o.rest  what they do when it stands (null = stand)
 *   A man walks to his place (never jumps), and turns the way the thing goes. ?mnof=0 = nobody, as before. */
import * as THREE from 'three';
import { ambientDmut } from '../dmuyot/index.js';
import { MNOF } from './menof7.js';

const IDS = ['banai-chason', 'uman-bniya', 'naar-zakan-avoda', 'naar-avoda'];
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _v = new THREE.Vector3();
export function mesi(X, list, o) {
  if (!MNOF) return { stop() {} };
  const men = list.map(([lx, lz, id], i) => { const g = new THREE.Group(); g.visible = false; g.userData.freeY = true; X.scene.add(g); let F = null; try { F = ambientDmut(g, id || IDS[i % IDS.length], 3.5); } catch (e) { F = null; } return { g, lx, lz, F, set: false, wait: 0.12 * ((i * 5) % 4) }; });
  let live = true, prev = performance.now(), last = null, lx = 0, lz = 0, mv = 0, hx = 0, hz = 0;
  const tick = (now) => {
    if (!live) return; requestAnimationFrame(tick); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; if (!dt) return;
    let ob = null; try { ob = o.get(); } catch (e) { ob = null; }
    if (ob) {
      ob.updateWorldMatrix(true, false); ob.matrixWorld.decompose(_p, _q, _s);
      if (ob === last) { const dx = _p.x - lx, dz = _p.z - lz, v = Math.hypot(dx, dz) / dt; if (v > 0.15 && v < 60) { mv = 0.35; hx = dx; hz = dz; } } last = ob; lx = _p.x; lz = _p.z; const px = _p.x, pz = _p.z; mv = Math.max(0, mv - dt);
      for (const m of men) {
        _v.set(m.lx, 0, m.lz).applyQuaternion(_q); const tx = px + _v.x, tz = pz + _v.z, g = m.g.position; let y = 0; try { y = o.y(tx, tz); } catch (e) { y = NaN; }
        if (!Number.isFinite(y)) { m.g.visible = false; m.set = false; continue; }
        if (!m.set) { m.set = true; g.set(tx, y, tz); m.g.visible = true; }
        const dx = tx - g.x, dz = tz - g.z, d = Math.hypot(dx, dz), far = d > 1.4;
        const k = far ? Math.min(1, Math.max(5, d * 1.6) * dt / d) : 1 - Math.exp(-dt * 14); g.x += dx * k; g.z += dz * k; g.y += (y - g.y) * Math.min(1, dt * 10);
        const yaw = far ? Math.atan2(dx, dz) : mv > 0 && Math.hypot(hx, hz) > 1e-5 ? Math.atan2(hx, hz) : Math.atan2(px - g.x, pz - g.z); let e = yaw - m.g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); m.g.rotation.y += e * Math.min(1, dt * 6);
        m.w = far ? 0 : mv > 0 ? (m.w || 0) + dt : Math.min(m.w || 0, m.wait); m.g.userData.dmutAct = far ? null : m.w > m.wait ? (o.act || 'push') : (o.rest || 'idle');
      }
    }
  };
  requestAnimationFrame(tick);
  return { men, stop() { live = false; for (const m of men) X.scene.remove(m.g); } };
}
/** one man at one place, moved by whoever calls him: at(x, y, z, yaw, act) */
export function ish(X, id, h = 3.5) {
  const g = new THREE.Group(); g.visible = false; g.userData.freeY = true; X.scene.add(g); try { ambientDmut(g, id, h); } catch (e) { /* */ }
  return { g, at(x, y, z, yaw, act) { g.visible = true; g.position.set(x, y, z); if (yaw != null) g.rotation.y = yaw; g.userData.dmutAct = act || null; }, stop() { X.scene.remove(g); } };
}
/** a figure told again and again where to stand: near = there; farther than an amah = he WALKS to it, his face to the way (R39) */
export function go(F, x, y, z, yaw) {
  const p = F.root.position, now = performance.now(), dt = Math.min(0.05, (now - (F.__g7 || 0)) / 1000), first = !F.__g7; F.__g7 = now; const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
  if (first || !MNOF || d > 60 || (d < 1 && !F.__w7)) { p.set(x, y, z); F.root.rotation.y = yaw; return true; }
  F.__w7 = d > 0.12; const k = Math.min(1, 4.6 * dt / Math.max(d, 1e-3)); p.x += dx * k; p.z += dz * k; p.y += (y - p.y) * Math.min(1, dt * 8);
  const w = d > 0.3 ? Math.atan2(dx, dz) : yaw; let e = w - F.root.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); F.root.rotation.y += e * Math.min(1, dt * 9); return d < 0.3;
}
