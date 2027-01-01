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
import { GOVA1 } from './gova.js'; import { createDmut, idFor, GOVA, reachArms, BAMAI } from './index.js';
import { gripTool } from './yad.js';   // ── tzevet-7 ──
import { TNUOT } from './tnuot.js';
import { giborA } from './gibor.js';   // ── m168h ──
import { nagan, now9 } from '../olam/leviim/nagan.js';   // ── leviim ──
const NEG = { kinor: 'kinor', nevel: 'nevel', cymbals: 'metziltayim', halil: 'chalil', trumpet: 'chatzotzra' };   // ── leviim ── (what the old body held in a stick of a hand, a man of ours now plays: a.item, or a.neg = { kind, auto, song })
function negOf(F, a) {
  const k = GOVA1 && F.loaded ? ((a.neg && a.neg.kind) || NEG[a.item]) : null; if (F.neg && F.negK !== k) { F.neg.stop(); F.neg = null; }
  if (!k) return null; if (!F.neg) { F.negG = { userData: { dmutF: F } }; F.neg = nagan(F.negG, k, { seed: a.dmutSeed || 1, auto: a.neg && a.neg.auto, act: null }); F.negK = k; F.negN = 0; if (!F.neg) return null; }
  const S = F.neg, n = a.neg || {}; S.auto = n.auto || null;
  if (k === 'chatzotzra') { if (!S.auto) { const b = a.blast; S.ready = !!(a.playing || n.ready); S.on = !!a.playing && !(b && b.stacc && (now9() / 0.2) % 1 > 0.66); S.short = !!(b && b.stacc); } } else S.song = n.song ? n.song(now9()) : a.playing !== false && (a.playing || !a.item);
  return S;
}

const TNU_D = (() => { try { return !/[?&#]tnufa=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
const FR = new THREE.Frustum(), PM = new THREE.Matrix4(), SP = new THREE.Sphere();
export const CROWD = Object.freeze({ MAX: 18, NEAR: 170, POOL: 96 });   // ── tnufa ── (POOL 48 → 96: the builders' gangs)   // ── prusa1 ── (POOL 24 → 48: the building site's crews take up to 40, hamon.js) ── /prusa1 ──   // ── m168o ── (no old body behind them any more: more and farther)
const ROLE = { kohen: 'kohen', gadol: 'gadol', 'gadol-white': 'gadol-lavan', levite: 'levi', pilgrim: 'olah', woman: 'olah-isha', ...(TZ5 ? { worker: 'avoda' } : {}) };   // ── tzevet-5 ── (O11-32: a hired worker had no role here and came out as a kohen in the holy garments)
const NOT_ME = (L) => L.filter((x) => x !== giborA());   // ── m168h ── the heroes not chosen walk as children in the crowd; never the player's own
const WOMEN = NOT_ME(['olat-regel', 'naara-chag', 'isha-ola-regel', 'yalda-a', 'yalda-b']);   // ── m168f ── + the new variety figures
const MEN_OLAH = NOT_ME(['ole-regel', 'ole-regel-kehe', 'ole-regel-zaken', 'ole-regel', 'yeled', 'yeled-kehe']);
// ── tzevet-5 ── (R13: two of every six grown men, judges and torch bearers too, were boys) a child's body only for a child's size
const cast5 = (L, s, a) => { if (!TZ5) return L[s % L.length]; const kid = (a.s || 1.1) < 0.9, M = L.filter((x) => /^(yeled|yalda)/.test(x) === kid); return (M.length ? M : L)[s % (M.length || L.length)]; };
// ── tzevet-7 ──
const DIGS = new Set(['pick', 'spade', 'rake']), HAULS = new Set(['push', 'pull']), BACK = new Set(['stone', 'fieldstone', 'basket', 'log', 'jar']);
const POSE_ACT = { sit: 'sit', point: 'signal', kneel: 'kneel', bow: 'greet', wash: 'bent', lean: 'bent', semicha: 'bent', bless: 'bless', raise: 'signal', lift: null };
const TOOL_OF = { hammer: '23-patish-v4', mallet: '24-makevet-v4', maul: '24-makevet-v4', sledge: '24-makevet-v4', pick: '26-makosh-v4' };
const IN_HAND = new Set(['R', 'staff', 'rope']), HELD = new Set(['two', 'arms', 'cymbals', 'harp', 'lyre', 'blow']);
const _h = new THREE.Vector3(), _hR = new THREE.Vector3(), _hL = new THREE.Vector3();
const STRIKE = new Set(['hammer', 'mallet', 'maul', 'pick', 'sledge']);

/* ── tzevet-6 ── (R57) one budget of living bodies for all the crowd layers together: a phone 40, a computer 120 (?tkziv=N; ?tkziv=0 = each
 * layer by its own cap, as before). Every layer tells how far its people are; the nearest of ALL layers get the bodies. */
const BUDGET = (() => { try { const q = /[?&#]tkziv=(\d+)/.exec(String(location.search) + String(location.hash)); if (q) return +q[1] || Infinity; return /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 700 ? 40 : 120; } catch (e) { return Infinity; } })();
// ── tzevet-10 ── (from a high look the hill stood empty, its sledges and stakes without a man: past 170 amot nobody was drawn. A computer sees to 260, still inside the one budget)
const NEAR2 = (TZ5 && BUDGET > 40 && BUDGET < Infinity ? 260 : CROWD.NEAR) ** 2;
const LAYERS = new Map();   // layer → { t, d: its sorted distances }
let bT = 0;
function farthest() {   // the distance at which the budget is full
  if (BUDGET === Infinity) return Infinity;
  const all = [], t = performance.now(); for (const [k, L] of LAYERS) { if (t - L.t > 1500) { LAYERS.delete(k); continue; } for (const d of L.d) all.push(d); }
  bT = all.length; if (all.length <= BUDGET) return Infinity; all.sort((p, q) => p - q); return all[BUDGET - 1];
}
export const crowdBudget = () => ({ budget: BUDGET, asked: bT, layers: LAYERS.size });

export function createCrowdDmut({ scene, actorS = 1.1, max = CROWD.MAX }) {
  const LK = {};
  const pool = new Map();      // a → figure
  const free = [];             // figures not in use, by id: { id → [figures] }
  const want = new Set();
  let seedN = 1, nShown = 0, now = 0;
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
  function release(a) { const F = pool.get(a); if (!F) return; if (F.neg) { F.neg.stop(); F.neg = null; F.holdNow(null, 1); a.item7 = false; } pool.delete(a); F.root.visible = false; F.follow(null); if (free.length < CROWD.POOL) free.push(F); else F.destroy(); }
  /** the act a person's state shows */
  function actOf(a) {
    if (TNUOT) {   // ── tzevet-7 ── (agent 3: the act comes from what he IS doing, and it stays while he does it; T3-01 … T3-06)
      const walks = a.wk > 0.3, hi = a.arm ? Math.max(a.arm[0], a.arm[2]) : 0, pn = a.poseName;
      if (a.lie || pn === 'prostrate') return 'bow';
      if (a.act7 && !(walks && !HAULS.has(a.act7))) return a.act7;   // (a pack's own worker: his role's act, h109/kit.js)
      if (!walks) {
        if (POSE_ACT[pn] && !(a.item && pn === 'bless')) return POSE_ACT[pn];
        const tool = STRIKE.has(a.item) ? 'hammer' : DIGS.has(a.item) ? 'dig' : null;
        if (tool) { if (hi > 1.3) a.busy7 = now; if (now - (a.busy7 || -9) < 2.6) return tool; }   // (one long act, not a new swing at every beat of the old arms)
        else if (hi > 1.1 && (a.hold === 'rope' || (a.rope && a.rope.alive && a.bow < -0.05))) return 'pull';
        if (a.kn > 0.5) return a.bow > 0.6 ? 'bow' : a.kn > 0.85 ? 'sit' : 'kneel';
        if (a.bow > 0.45) return 'bent';
        if (!a.item && hi > 2.5) return a.variant === 'kohen' && !a.playing ? 'bless' : 'cheer';
        return 'idle';
      }
      if (a.bow > 0.45) return 'push';
      return BACK.has(a.item) ? 'carry' : 'walk';
    }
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
      now += dt;
      const near = [];
      // ── tnufa 6–8 ── (the Gazit's court was not seen: the near slots went to the site's crews behind the camera. A person out of
      // the picture takes no slot, and an act's own people — a.gang — come first) ── /tnufa ──
      if (cam && TNU_D) { try { cam.updateMatrixWorld(); PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); FR.setFromProjectionMatrix(PM); } catch (e) { /* */ } }
      for (const a of list) {
        if (!a.alive || a.vis < 0.5 || a.gateOff || a.keepOff) continue;   // ── bitul 0–2 ── (keepOff: actors.js, a passer-by in a running act's ground) ── /bitul ──
        if (!cam) { near.push([near.length, a]); continue; }   // ── m168o ── (a cast with no camera, the exile's small scene: its people in order)
        const dx = a.x - cam.position.x, dy = a.y - cam.position.y, dz = a.z - cam.position.z; let d2 = dx * dx + dy * dy + dz * dz;
        if (TNU_D) { SP.center.set(a.x, a.y + 2, a.z); SP.radius = 3.5; if (!FR.intersectsSphere(SP)) d2 += 1e6; if (a.gang) d2 *= 0.25; }
        if (want.has(a)) d2 *= 0.85;   // ── tzevet-6 ── (who has a body keeps it at the border: no flicker)
        if (d2 < NEAR2 || (TNU_D && d2 - 1e6 < NEAR2 && d2 >= 1e6)) near.push([d2, a]);
      }
      near.sort((p, q) => p[0] - q[0]);
      LAYERS.set(LK, { t: performance.now(), d: near.slice(0, max).map((q) => q[0]) }); const far7 = cam ? farthest() : Infinity;   // ── tzevet-6 ──
      want.clear(); for (let i = 0; i < near.length && i < max && near[i][0] <= far7; i++) want.add(near[i][1]);
      for (const a of [...pool.keys()]) if (!want.has(a)) release(a);
      nShown = 0;
      for (const a of want) {
        const F = get(a);
        const r9 = a.s / actorS; if (GOVA1 && r9 > 0.82) F.setHeight(GOVA.adam * Math.max(0.965, Math.min(a.hero9 ? 1.07 : 1.035, r9 * (a.young ? 0.96 : 1)))); else   // ── middot ── (a grown person is a grown person: the crowd ran from 3.05 to 4.13)
        F.setHeight(Math.max(TNUOT && !a.rider ? 2.35 : 0, GOVA.adam * (a.s / actorS) * (a.young ? 0.96 : 1)));   // ── tzevet-7 ── (a child who walks alone is six or seven, not a baby)
        const neg = negOf(F, a);   // ── leviim ── (he plays standing: no kneeling or bending with the instrument in his hands)
        const act = neg ? (a.wk > 0.3 ? 'walk' : 'idle') : a.dmutAct || actOf(a);   // ── m168m ── (a cast may name each person's act: the sailors at sea)
        const p = { x: a.x, y: a.y, z: a.z, yaw: a.yaw, vis: true, act: act === 'walk' || (act === 'idle' && !neg) ? null : act };
        if (TNUOT && a.team7 != null) p.scrub = ((now / 3.1 + a.team7) % 1 + 1) % 1;
        else if (BAMAI && a.hit7 != null && (act === 'hammer' || act === 'dig') && !F.resting) p.scrub = a.hit7 < 0.66 ? a.hit7 / 0.66 * 0.722 : 0.722 + (a.hit7 - 0.66) / 0.34 * 0.277;   // ── bamai-7 ── (the tool lands when the dust and the sound come)
        a.rest7 = !!F.resting;   // ── tzevet-7 ── (T3-92: one breath for one rope)
        F.follow(() => p);
        if (F.loaded) nShown++;
        // ── prusa1 ── (ירון 22.12: a mason swinging an empty hand reads as a man raising his arms) the tool his cast names, in his right hand
        if (F.loaded && (F.toolId || null) !== (a.dmutTool || (TNUOT && TOOL_OF[a.item]) || null)) {
          try {
            a.item7 = TNUOT && !a.dmutTool && !!TOOL_OF[a.item]; gripTool(F, a.dmutTool || (a.item7 && TOOL_OF[a.item]) || null);   // ── tzevet-7 ── (yad.js: the handle in a closed fist)
          } catch (e) { /* (the swing alone) */ }
        }
        F.update(dt); if (neg) { a.item7 = true; a.hand7 = null; const r = F.negG.userData.dmutReach; F.negN = (F.negN || 0) + 1; F.holdNow(r ? r() : null, F.negN < 4 ? 1 : dt); continue; }
        // ── tzevet-7 ── (D2-02) what he holds is drawn from HIS hand, not from the hand of the old body that is no longer seen; both his
        //  hands reach the thing that takes two (actors.js drawItem)
        if (TNUOT && F.loaded) {
          a.item7 = !!F.tool && !a.dmutTool && !!TOOL_OF[a.item]; a.hand7 = null;
          if (a.item && !a.item7) {
            if (BACK.has(a.item) && F.act === 'carry') { const b = F.bone('spine2'); if (b) { b.getWorldPosition(_h); a.hand7 = [_h.x - Math.sin(a.yaw) * 0.62, _h.y - 0.1, _h.z - Math.cos(a.yaw) * 0.62]; } }
            else if (IN_HAND.has(a.hold)) { const b = F.bone('handR'); if (b) { b.getWorldPosition(_h); a.hand7 = [_h.x, _h.y, _h.z]; } }
            else if (HELD.has(a.hold) || a.hold === 'shoulder') { const w = a.hold === 'two' || a.hold === 'arms' ? 0.3 : 0.5, c = Math.cos(a.yaw), n = Math.sin(a.yaw);
              if (a.hold === 'blow' || a.hold === 'lyre' || a.hold === 'harp' || a.hold === 'cymbals') { _hR.copy(a.handR); _hL.copy(a.handL); } else { const q = a.hand; _hR.set(q.x - c * w, q.y, q.z + n * w); _hL.set(q.x + c * w, q.y, q.z - n * w); }
              if (!a.dmutReach) reachArms(F, _hR, a.hold === 'shoulder' ? null : _hL); }
          }
        }
        // ── m168m ── a person whose hands are the scene (a line, a bucket, the tiller): the Meshy arms reach where his old hands are
        if (a.dmutReach && F.loaded) { try { const r = a.dmutReach(); if (BAMAI) F.holdNow(r, dt); else if (r) reachArms(F, r.R, r.L, r.pole); } catch (e) { /* */ } }
      }
    },
    state: () => ({ shown: nShown, pool: pool.size, free: free.length, want: want.size }),
  };
}
