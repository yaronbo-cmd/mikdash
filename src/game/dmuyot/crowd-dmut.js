/* ── m168 (build 168) ── dmuyot/crowd-dmut.js — the people of actors.js (the crews, the kohanim, the Levites, the pilgrims) near
 * the camera drawn as Meshy figures. actors.js keeps every person as it was (one instanced draw per dress, their walks, poses,
 * held items): the NEAR ones (up to MAX, within NEAR amot of the camera, in view) get a pooled Meshy figure at their place and
 * their instanced body is not drawn; everyone farther stays the light instanced figure. A person keeps his face: the figure is
 * chosen from his role by a seed fixed when he is first seen.
 *   const C = createCrowdDmut({ scene }) → C.take(a) (bool: draw the Meshy one) · C.frame(list, cam, dt) · C.state()
 * ── /m168 ── */
import { TZ5 } from '../olam/tnu-tzevet.js';   // ── tzevet-5 ── (one switch: ?tzevet=0 = as before)
import * as THREE from 'three';   // ── prusa1 ──
import { kliMesh, kelimOn } from './kelim.js';   // ── prusa1 ── (a tool in a worker's hand: a.dmutTool)
import { createDmut, idFor, GOVA, reachArms } from './index.js';
import { giborA } from './gibor.js';   // ── m168h ──

const TNU_D = (() => { try { return !/[?&#]tnufa=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
const FR = new THREE.Frustum(), PM = new THREE.Matrix4(), SP = new THREE.Sphere();
export const CROWD = Object.freeze({ MAX: 18, NEAR: 170, POOL: 96 });   // ── tnufa ── (POOL 48 → 96: the builders' gangs)   // ── prusa1 ── (POOL 24 → 48: the building site's crews take up to 40, hamon.js) ── /prusa1 ──   // ── m168o ── (no old body behind them any more: more and farther)
const ROLE = { kohen: 'kohen', gadol: 'gadol', 'gadol-white': 'gadol-lavan', levite: 'levi', pilgrim: 'olah', woman: 'olah-isha', ...(TZ5 ? { worker: 'avoda' } : {}) };   // ── tzevet-5 ── (O11-32: a hired worker had no role here and came out as a kohen in the holy garments)
const NOT_ME = (L) => L.filter((x) => x !== giborA());   // ── m168h ── the heroes not chosen walk as children in the crowd; never the player's own
const WOMEN = NOT_ME(['olat-regel', 'naara-chag', 'isha-ola-regel', 'yalda-a', 'yalda-b']);   // ── m168f ── + the new variety figures
const MEN_OLAH = NOT_ME(['ole-regel', 'ole-regel-kehe', 'ole-regel-zaken', 'ole-regel', 'yeled', 'yeled-kehe']);
// ── tzevet-5 ── (R13: two of every six grown men, judges and torch bearers too, were boys) a child's body only for a child's size
const cast5 = (L, s, a) => { if (!TZ5) return L[s % L.length]; const kid = (a.s || 1.1) < 0.9, M = L.filter((x) => /^(yeled|yalda)/.test(x) === kid); return (M.length ? M : L)[s % (M.length || L.length)]; };
const STRIKE = new Set(['hammer', 'mallet', 'maul', 'pick', 'sledge']);

export function createCrowdDmut({ scene, actorS = 1.1, max = CROWD.MAX }) {
  const pool = new Map();      // a → figure
  const free = [];             // figures not in use, by id: { id → [figures] }
  const want = new Set();
  let seedN = 1, nShown = 0;
  const pickId = (a) => {
    if (a.dmutId) return a.dmutId;
    const s = (a.dmutSeed = a.dmutSeed || seedN++);
    const r = ROLE[a.variant] || 'kohen';
    a.dmutId = r === 'olah-isha' ? cast5(WOMEN, s, a) : r === 'olah' ? cast5(MEN_OLAH, s, a) : idFor(r, s);
    return a.dmutId;
  };
  function get(a) {
    let F = pool.get(a); if (F) return F;
    const id = pickId(a);
    const i = free.findIndex((f) => f.id === id);
    F = i >= 0 ? free.splice(i, 1)[0] : createDmut(id, { scene, visible: false, crew: true });
    pool.set(a, F); return F;
  }
  function release(a) { const F = pool.get(a); if (!F) return; pool.delete(a); F.root.visible = false; F.follow(null); if (free.length < CROWD.POOL) free.push(F); else F.destroy(); }
  /** the act a person's state shows */
  function actOf(a) {
    if (a.lie) return 'bow';
    if (a.kn > 0.5) return 'kneel';
    if (a.bow > 0.6) return !TZ5 || a.poseName === 'bow' || a.poseName === 'kneel' ? 'bow' : a.wk > 0.3 ? 'push' : 'idle';   // ── tzevet-5 ── (R10: a worker who bent over his load fell on his face)
    if (a.wk > 0.3) return 'walk';
    if (a.hold === 'two' || a.hold === 'arms' || a.hold === 'shoulder') return 'idle';
    if (a.arm && (a.arm[2] > 1.3 || a.arm[0] > 1.3) && Math.abs(a.armV || 0) >= 0) return a.gesture || a.playing ? 'cheer' : !TZ5 || STRIKE.has(a.item) || a.dmutTool ? 'hammer' : 'idle';   // ── tzevet-5 ── (R10: empty hands swung a sledge hammer)
    return 'idle';
  }
  return {
    /** draw this person as a Meshy figure this frame? (chosen at the last frame's end) */
    take: (a) => want.has(a) && pool.has(a) && pool.get(a).loaded,
    /** at the end of actors.update: the nearest in view get figures for the next frame; the figures follow their people */
    frame(list, cam, dt) {
      const near = [];
      // ── tnufa 6–8 ── (the Gazit's court was not seen: the near slots went to the site's crews behind the camera. A person out of
      // the picture takes no slot, and an act's own people — a.gang — come first) ── /tnufa ──
      if (cam && TNU_D) { try { cam.updateMatrixWorld(); PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); FR.setFromProjectionMatrix(PM); } catch (e) { /* */ } }
      for (const a of list) {
        if (!a.alive || a.vis < 0.5 || a.gateOff || a.keepOff) continue;   // ── bitul 0–2 ── (keepOff: actors.js, a passer-by in a running act's ground) ── /bitul ──
        if (!cam) { near.push([near.length, a]); continue; }   // ── m168o ── (a cast with no camera, the exile's small scene: its people in order)
        const dx = a.x - cam.position.x, dy = a.y - cam.position.y, dz = a.z - cam.position.z; let d2 = dx * dx + dy * dy + dz * dz;
        if (TNU_D) { SP.center.set(a.x, a.y + 2, a.z); SP.radius = 3.5; if (!FR.intersectsSphere(SP)) d2 += 1e6; if (a.gang) d2 *= 0.25; }
        if (d2 < CROWD.NEAR * CROWD.NEAR || (TNU_D && d2 - 1e6 < CROWD.NEAR * CROWD.NEAR && d2 >= 1e6)) near.push([d2, a]);
      }
      near.sort((p, q) => p[0] - q[0]);
      want.clear(); for (let i = 0; i < near.length && i < max; i++) want.add(near[i][1]);
      for (const a of [...pool.keys()]) if (!want.has(a)) release(a);
      nShown = 0;
      for (const a of want) {
        const F = get(a);
        F.setHeight(GOVA.adam * (a.s / actorS) * (a.young ? 0.96 : 1));
        const act = a.dmutAct || actOf(a);   // ── m168m ── (a cast may name each person's act: the sailors at sea)
        const p = { x: a.x, y: a.y, z: a.z, yaw: a.yaw, vis: true, act: act === 'walk' || act === 'idle' ? null : act };
        F.follow(() => p);
        if (F.loaded) nShown++;
        // ── prusa1 ── (ירון 22.12: a mason swinging an empty hand reads as a man raising his arms) the tool his cast names, in his right hand
        if (F.loaded && (F.toolId || null) !== (a.dmutTool || null)) {
          try {
            if (F.tool) { F.tool.parent && F.tool.parent.remove(F.tool); F.tool = null; }
            F.toolId = a.dmutTool || null;
            const b = a.dmutTool && kelimOn() && F.bone('handR');
            if (b) { const k = kliMesh(a.dmutTool, { h: 1.1 }), sc = new THREE.Vector3(); b.updateWorldMatrix(true, false); b.getWorldScale(sc); k.scale.setScalar(1 / Math.max(1e-3, sc.y)); k.rotation.set(Math.PI / 2, 0, 0); k.position.set(0, 0.08 / Math.max(1e-3, sc.y), 0); b.add(k); F.tool = k; }
          } catch (e) { /* (the swing alone) */ }
        }
        F.update(dt);
        // ── m168m ── a person whose hands are the scene (a line, a bucket, the tiller): the Meshy arms reach where his old hands are
        if (a.dmutReach && F.loaded) { try { const r = a.dmutReach(); if (r) reachArms(F, r.R, r.L, r.pole); } catch (e) { /* */ } }
      }
    },
    state: () => ({ shown: nShown, pool: pool.size, free: free.length, want: want.size }),
  };
}
