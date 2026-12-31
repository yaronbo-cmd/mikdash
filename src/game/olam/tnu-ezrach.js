/* ── tzevet-6/8 (24.12.2026) ── olam/tnu-ezrach.js — SOMEBODY IS AT EVERY WORK.
 *   crewOf(A, m)   after an act's build. Phase B: agent 4's table CAST_B (world/people.js), who stands, kneels, carries and walks round each
 *                  station. The building stages: the works that had nobody (R41: sgira, maalot, ot, hash, kanaf, bariach, neila …) get two
 *                  men, one at each side of the thing in work (A.at()), who go along with it and work while the child's finger works.
 *   crew7(A, dt)   every frame.
 * A man never stands between the child's eye and the work, never on another man, and never above the floor. ?tnuot=0 = nobody, as before. */
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-2 ──
import { burden, blower } from './tnu-masa.js';   // ── tzevet-10 ──
import { nagan } from './leviim/nagan.js';   // ── leviim ──
import * as THREE from 'three';
import { TNUOT } from '../dmuyot/tnuot.js';
import { ambientDmut, dmutOn } from '../dmuyot/index.js';
import { CAST_B } from '../world/people.js';
import { loadKli } from '../dmuyot/kelim.js';

const BODY = { K: ['kohen-shura', 'naar-zakan-kehuna', 'kohen-tzair-bahir', 'naar-kehuna', 'kohen-tzair-kehe', 'kohen-zaken'], KM: ['kohen-memune'], KG: ['kohen-gadol-zahav'], Lg: ['levi-shoer'], Ls: ['levi-tzair', 'levi-meshorer'],
  I: ['ole-regel', 'ole-regel-kehe', 'ole-regel-zaken'], IW: ['isha-tzeira', 'isha-ola-regel', 'isha-zkena', 'olat-regel', 'naara-chag'], C: ['yalda-a', 'yeled-kehe', 'yalda-b'], W: ['banai-tzair', 'uman-bniya', 'banai-tzair-kachol', 'naar-zakan-avoda', 'banai-zaken', 'banai-chason', 'banai-tzair-adom', 'banai-tzair-yarok'] };
const SMALL = { 'yalda-a': 0.72, 'yalda-b': 0.66, 'yeled-kehe': 0.74 };
const DO = { stand: null, talk: 'talk', 'bent work': 'bent', 'kneel work': 'kneel', carry: 'carry', lever: 'push', blow: 'horn', signal: 'signal', sit: 'sit', sleep: 'sit' };
/** the works of the building stages with nobody at them → [bodies, act] */
import { MADREGOT } from '../h145/madregot-on.js';   // ── madregot ── (the steps have a crew of their own)
const AIDES = { sgira: [['banai-chason', 'uman-bniya'], 'bent'], ...(MADREGOT ? {} : { maalot: [['uman-bniya', 'naar-zakan-avoda'], 'bent'] }), ot: [['uman-bniya', 'naar-avoda'], 'bent'], hash: [['banai-chason', 'naar-zakan-avoda'], 'push'],
  kanaf: [['uman-bniya', 'naar-zakan-avoda'], 'hammer'], bariach: [['banai-chason', 'uman-bniya'], 'push'], neila: [['levi-shoer', 'levi-shoer'], 'push'] };
// ── bamai-2 ── (who stands round the stations whose own men now do the work: they stood in the fire's bed, on the walk, or inside his friend)
const CAST9 = { kiyor: { m: [[-58.4, 25.6, -2.3, 'K', 'stand'], [-54.6, 25.2, -2.1, 'K', 'talk'], [-66.5, 27.2, 2.7, 'K', 'stand']] }, bikurim: { m: [[-57.2,21.6,1.3,'I','stand'],[-58.6,23.4,1.2,'IW','talk'],[-41.6,45.5,-2.6,'K','stand']] }, lechem: { m: [[-152.4,-54.6,1.5,'K','stand'],[-155.4,-55.2,1.1,'K','talk']] }, regel: { m: [[4.5,-4.2,-1.5,'IW','stand'],[6.2,-3.4,-1.6,'I','stand'],[6.8,3.6,-1.6,'I','talk'],[5,4.4,-1.2,'C','stand']] }, hakhel: { m: [[58.4,7.9,2.7,'I','stand'],[68.4,-6.6,-0.9,'K','blow'],[69.2,6.4,-2.2,'K','blow']] }, pach: { m: [[24.5, 40.5, -2.4, 'K', 'stand'], [22.6, 42, 0.9, 'K', 'talk']] }, sefalim: { m: [[-54,53,2,'I','stand'],[-51.4,55,2,'I','stand'],[-56.5,56,2,'I','stand'],[-49,52.6,2.4,'I','stand'],[-27,52.6,-2.4,'I','stand'],[-24.6,55,-2,'I','stand'],[-22,52.4,-2,'I','stand'],[-20,55.4,-2,'C','stand']] }, musafs: { m: [[-50.4, 52, 3.0, 'K', 'stand'], [-47.6, 54, 3.1, 'K', 'stand']] }, musafrc: { m: [[-47.6, 37, 1.9, 'K', 'blow'], [-47.8, 33.6, 1.7, 'K', 'blow']] }, haalaa: { m: [[-39.8, -8.2, 1.1, 'KM', 'stand'], [-40.6, 2.6, 1.7, 'K', 'stand']], top: 1 }, dam: { m: [[-48.9, -33, 1.4, 'K', 'kneel work']] },
  nituach: { m: [[-45.2, -57.7, 0.1, 'K', 'bent work'], [-30.4, -57.7, -0.1, 'K', 'bent work'], [-41.5, -61, 0.3, 'KM', 'stand']] }, chavitin: { m: [[-13.6, 9.2, 1.1, 'K', 'talk'], [-11.4, 9.4, -1.2, 'K', 'stand']] },
  todah: { m: [[-14.2, 9.6, -1.2, 'IW', 'stand'], [-21.1, 12.1, 1.19, 'K', 'talk']] }, malbish: { m: [] }, nazir: { m: [[124.2, 47.6, -1, 'I', 'stand'], [124.9, 50.4, -1.5, 'I', 'stand']] }, metzora: { m: [[2.6, -2.6, -1.4, 'IW', 'stand'], [-1.2, -3.9, -0.4, 'I', 'stand']] }, tzeruf: { m: [[-1.4, -3.4, -0.9, 'I', 'stand']] }, neilah: { m: [] }, yoledet: { m: [[0.2, -3.6, -1.57, 'IW', 'stand'], [3.6, 3.4, -1.8, 'IW', 'stand']] }, mincha: { m: [[-23.6, 18.4, 1.6, 'I', 'stand']] }, avtinas: { m: [[-40.6, 61.1, 2.1, 'K', 'signal']] } };   // (the memune beats the measure with his hand: "grind well")
const open = (x, z) => x > -92 && Math.abs(z) < 67.5;
const _a = new THREE.Vector3();

function add(A, id, x, y, z, yaw, act) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw || 0; g.userData.dmutAct = act; g.userData.freeY = true; A.G.add(g);
  g.userData.dmutF = ambientDmut(g, id, 3.5 * (SMALL[id] || 1)); return g;
}
function floorAt(A, x, z, y0) { if (y0 != null && !open(x, z)) return y0; try { const y = A.ground(x, z); return Number.isFinite(y) ? y : y0; } catch (e) { return y0; } }

/** a share of the offering in the arms (Tamid 4:3: nine priests, one behind the other): i 0 … 3 legs, 4 the breast, 5 the innards in their bowl,
 *  6 the fine flour, 7 the wine; [the meat's own look, never a box] */
let LM = null;
/** ── bamai-3 ── a cut of meat: dull red muscle, long pale seams of fat, a thin skin over part of it (it was one bright red) */
function meatTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#8C4238'; g.fillRect(0, 0, 256, 256); let q = 7; const R = () => ((q = (q * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 420; i++) { const x = R() * 256, y = R() * 256; g.strokeStyle = R() < 0.5 ? 'rgba(120,48,40,.35)' : 'rgba(172,92,78,.3)'; g.lineWidth = 1 + R() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (R() - 0.5) * 14, y + 22, x + (R() - 0.5) * 18, y + 30 + R() * 36); g.stroke(); }
  for (let i = 0; i < 26; i++) { let x = R() * 256, y = R() * 256; g.strokeStyle = `rgba(236,214,190,${0.25 + R() * 0.45})`; g.lineWidth = 1 + R() * 4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R() - 0.5) * 34; y += 14 + R() * 22; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 7; i++) { const x = R() * 256, y = R() * 256, r = 18 + R() * 30, a = g.createRadialGradient(x, y, 2, x, y, r); a.addColorStop(0, 'rgba(232,206,180,.6)'); a.addColorStop(1, 'rgba(232,206,180,0)'); g.fillStyle = a; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function share(i) {
  if (!LM) { const m = (c, r) => new THREE.MeshStandardMaterial({ color: c, roughness: r }); LM = { meat: GOVA1 ? new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: meatTex(), roughness: 0.5 }) : m('#A8493C', 0.6), fat: m('#EBD9C2', 0.7), bone: m('#F2EAD8', 0.8), flour: m('#F6EFDD', 1), wine: m('#5A1020', 0.4) }; }
  const g = new THREE.Group(), put = (q, mt, x, y, z, rz = 0) => { const o = new THREE.Mesh(q, mt); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = true; g.add(o); return o; };
  if (i < 4) { put(new THREE.LatheGeometry([[0, -0.52], [0.2, -0.46], [0.27, -0.25], [0.24, 0], [0.13, 0.3], [0.09, 0.5], [0, 0.52]].map((p) => new THREE.Vector2(...p)), 12), LM.meat, 0, 0, 0, 1.45 * (i % 2 ? -1 : 1)); put(new THREE.CylinderGeometry(0.05, 0.06, 0.34, 7), LM.bone, i % 2 ? 0.62 : -0.62, 0.07, 0, 1.45); put(new THREE.SphereGeometry(0.2, 9, 6).scale(1.3, 0.5, 0.9), LM.fat, i % 2 ? -0.22 : 0.22, 0.14, 0.02); }
  else if (i === 4) { put(new THREE.SphereGeometry(0.42, 12, 8).scale(1.25, 0.42, 0.85), LM.meat, 0, 0, 0); for (let k = -2; k < 3; k++) put(new THREE.TorusGeometry(0.34, 0.03, 5, 12, Math.PI).scale(1, 0.5, 1).rotateY(Math.PI / 2), LM.bone, k * 0.17, 0.05, 0); }
  else { loadKli(i === 7 ? '52-kad-shemen-v3' : '42-mizrak-v3').then((src) => { const o = src.clone(true); o.scale.setScalar(1); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), s = 0.95 / Math.max(0.01, b.max.y - b.min.y, b.max.x - b.min.x); o.scale.setScalar(s); o.position.y = -0.1; g.add(o); }).catch(() => {}); if (i < 7) put(new THREE.SphereGeometry(0.3, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.45, 1), i === 5 ? LM.meat : LM.flour, 0, 0.1, 0); }
  return g;
}

// ── tzevet-10 ── the two hands lie under what they hold, also in a step or a turn (the jug went along beside an empty hand)
const under = (g, k) => { const R = new THREE.Vector3(), L = new THREE.Vector3(), w = /kelim|sefalim|mincha/.test(k) ? 0.24 : 0.42; g.userData.dmutReach = () => { g.updateWorldMatrix(true, false); return { R: g.localToWorld(R.set(-w, 1.78, 0.58)), L: g.localToWorld(L.set(w, 1.78, 0.58)) }; }; };
export function crewOf(A, m) {
  if (!TNUOT || !dmutOn()) return;
  const C = (GOVA1 && CAST9[m.k]) || CAST_B[m.k], own = (A.men7 || []).map((g) => g.position), y0 = own.length ? own[0].y : null, S = { men: [], walk: [], side: [] };
  let n = 0; const id = (w) => { const L = BODY[w] || BODY.K; return L[n++ % L.length]; };
  if (C && (A.feetOf || (A.feetOf = []))) {   // (tzevet-10: a station whose child has no kohen of his own stood empty: the vessels' chamber)
    for (const [x, z, yaw, w, act] of C.m) {
      if (own.some((p) => Math.hypot(p.x - x, p.z - z) < 1.3)) continue;
      const y = floorAt(A, x, z, y0); if (y == null) continue;
      const g = add(A, act === 'blow' && GOVA1 ? ['kohen-shura', 'kohen-tzair-kehe', 'kohen-memune'][n++ % 3] : id(w), x, y, z, yaw, DO[GOVA1 && !CAST9[m.k] && act === 'bent work' ? (n % 2 ? 'talk' : 'stand') : act] || null), nn = S.men.push(g);
      // ── tzevet-10 ── (what is in their hands: olam/tnu-masa.js)
      if (act === 'carry' && m.k !== 'evarim') { const q = burden(m.k, nn); if (q) { q.position.set(0, 1.95, 0.62); g.add(q); under(g, m.k); } if (GOVA1) haul(A, S, g, q, x, z, yaw || 0, y, nn); }
      if (act === 'blow' && GOVA1 && g.userData.dmutF) { const q = nagan(g, 'chatzotzra', { seed: nn, auto: { rest: m.k === 'hakhel' ? 40 : 8 } }); if (q) (S.tick || (S.tick = [])).push(() => { if (!A.tekia9) return; q.auto = null; const e = A.tekia9(); q.on = !!e.on; q.short = !!e.short; q.soon = !!e.soon; q.ready = e.ready !== false; }); }
      else if (act === 'blow') { const q = blower(A, g, nn); if (q) (S.tick || (S.tick = [])).push(q); }
    }
    for (const [w, k, road] of C.l || []) {
      const L = [0]; for (let i = 1; i < road.length; i++) L.push(L[i - 1] + Math.hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]));
      const len = L[L.length - 1], ring = road[0][0] === road[road.length - 1][0] && road[0][1] === road[road.length - 1][1];
      for (let i = 0; i < k; i++) { const g = add(A, id(w), road[0][0], floorAt(A, road[0][0], road[0][1], y0) || 0, road[0][1], 0, null); S.walk.push({ g, road, L, len, ring, s: (ring ? len : len * 2) * i / k + (i % 3) * 0.7, v: 2.7 + 0.5 * ((i * 7) % 5) / 5, px: 1e9, pz: 1e9 }); }
    }
  }
  const key = Object.keys(AIDES).find((k) => String(m.k || '').startsWith(k) || String(m.id || '').startsWith(k));
  if (key && !C && !m.gad && !(GOVA1 && key === 'bariach')) {   // ── bamai-2 ── (the bolt's own two men hold the leaves shut: act-bariach.js)
    const [ids, act] = AIDES[key]; ids.forEach((q, i) => S.side.push({ g: add(A, q, 0, -500, 0, 0, null), sd: i ? 1 : -1, act, set: false })); }
  if (m.k === 'evarim' && own.length) { S.lead = A.men7[0]; S.line = S.men.splice(0); S.line.forEach((g, i) => { g.userData.dmutAct = null; const q = share(i); q.position.set(0, 1.95, 0.62); g.add(q); under(g, 'evarim'); }); }   // (they walk behind the child, each with his own share)
  if (S.men.length || S.walk.length || S.side.length || S.line) A.crew7 = S;
}
// ── bamai-2 ── (a man who carried trod on the spot for as long as the station was open: now he really brings it. From up to eight amot
// behind his place he walks in with the load, bends and sets it down, goes back with empty hands, takes the next.)
function haul(A, S, g, load, x, z, yaw, y, n) {
  let D = 0; const sx = -Math.sin(yaw), sz = -Math.cos(yaw);
  for (let d = 1; d <= 8; d++) { const f = floorAt(A, x + sx * d, z + sz * d, null); if (f == null || Math.abs(f - y) > 0.5) break; if ((A.men7 || []).some((m) => m !== g && Math.hypot(m.position.x - x - sx * d, m.position.z - z - sz * d) < 1)) break; D = d; }
  if (load) { const r = g.userData.dmutReach; g.userData.dmutReach = () => (load.visible ? r() : null); }
  (S.haul || (S.haul = [])).push({ g, load, x, z, y, sx, sz, yaw, D: D >= 3 ? D : 0, s: D >= 3 ? D * (((n * 5) % 7) / 7) : 0, st: 'in', t: 0, v: 2.6 + 0.35 * ((n * 3) % 4) / 3, w: 1.1 + 0.5 * ((n * 7) % 5) / 4 });
}
function haulStep(A, h, dt) {
  const g = h.g, u = g.userData; if (u.own7 || !g.parent) return;
  if (!h.D) { u.dmutAct = 'idle'; return; }
  if (h.st === 'in') { if (h.load && h.p0) h.load.position.copy(h.p0); h.s = Math.max(0, h.s - h.v * dt); u.dmutAct = h.load ? 'carry' : null; if (h.s <= 0) { h.st = 'down'; h.t = 0; } }
  else if (h.st === 'out') { h.s = Math.min(h.D, h.s + (h.v + 0.4) * dt); u.dmutAct = null; if (h.s >= h.D) { h.st = 'take'; h.t = 0; } }
  else { h.t += dt; u.dmutAct = h.t < h.w ? 'bent' : 'idle'; if (h.load) { if (!h.p0) h.p0 = h.load.position.clone(); const b = Math.max(0, Math.min(1, h.t / (h.w * 0.6))) * Math.max(0, Math.min(1, (h.w - h.t) / 0.4 + 0.02)); h.load.position.set(h.p0.x, h.p0.y - 1.15 * b, h.p0.z + 0.75 * b); }   /* (what he sets down goes down with his hands: it stayed in the air over his back) */ if (h.load && h.t > h.w * 0.6) h.load.visible = h.st === 'take'; if (h.t > h.w + 0.35) { h.st = h.st === 'down' ? 'out' : 'in'; h.t = 0; } }
  g.position.x = h.x + h.sx * h.s; g.position.z = h.z + h.sz * h.s;
  const want = h.st === 'out' || h.st === 'take' ? h.yaw + Math.PI : h.yaw; let e = want - g.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); g.rotation.y += e * Math.min(1, dt * 7);
}
const _d = new THREE.Vector3();
export function crew7(A, dt) {
  const S = A.crew7; if (!S || !A.X || !A.X.camera) return; const cam = A.X.camera.position;
  let at = null; try { at = A.at(); } catch (e) { return; } if (!at) return;
  if (S.tick) for (const q of S.tick) q(dt);
  if (S.haul) for (const h of S.haul) haulStep(A, h, dt);
  if (S.line) { const p = S.lead.position; S.line.forEach((g, i) => { const z = p.z + 2.5 * (i + 1), x = p.x + (i % 2 ? 0.35 : -0.35), q = g.position; const y = floorAt(A, x, z, null); q.set(x, y != null ? q.y + (y - q.y) * Math.min(1, dt * 8) : q.y, z); g.rotation.y = Math.PI + 0.06 * Math.sin(A.t * 0.7 + i * 2.1); }); }
  // nobody between the eye and the work
  S.chk = (S.chk || 0) - dt;
  if (S.chk <= 0) {
    S.chk = 0.4; const vx = at.x - cam.x, vy = at.y - cam.y, vz = at.z - cam.z, L2 = vx * vx + vy * vy + vz * vz || 1;
    for (const g of [...S.men, ...S.walk.map((w) => w.g)]) { const p = g.position, k = ((p.x - cam.x) * vx + (p.y + 1.8 - cam.y) * vy + (p.z - cam.z) * vz) / L2; const d = Math.hypot(cam.x + vx * k - p.x, cam.y + vy * k - p.y - 1.8, cam.z + vz * k - p.z); g.visible = !(k < 0.97 && k > -0.05 && d < 2 + 1.2 * (1 - k)); }
    for (const q of S.side) if (q.to) { const p = q.g.position, k = ((p.x - cam.x) * vx + (p.y + 1.8 - cam.y) * vy + (p.z - cam.z) * vz) / L2, d = Math.hypot(cam.x + vx * k - p.x, cam.y + vy * k - p.y - 1.8, cam.z + vz * k - p.z); q.g.visible = !(p.distanceTo(cam) < 5 || (k < 0.96 && k > -0.05 && d < 1.5)); }   // ── bodkim ── (the helper's own giant hand lay over the letters)
  }
  for (const w of S.walk) {
    w.s += w.v * dt; let s = w.s % (w.ring ? w.len : w.len * 2); const back = !w.ring && s > w.len; if (back) s = 2 * w.len - s;
    let i = 1; while (i < w.L.length - 1 && w.L[i] < s) i++; const k = (s - w.L[i - 1]) / Math.max(0.01, w.L[i] - w.L[i - 1]), a = w.road[i - 1], b = w.road[i], sd = back ? -0.9 : 0.9, l = w.L[i] - w.L[i - 1] || 1;
    const x = a[0] + (b[0] - a[0]) * k - (b[1] - a[1]) / l * sd, z = a[1] + (b[1] - a[1]) * k + (b[0] - a[0]) / l * sd, p = w.g.position;
    if (Math.hypot(x - w.px, z - w.pz) > 0.8) { w.px = x; w.pz = z; const y = floorAt(A, x, z, null); if (y != null && Math.abs(y - p.y) < 40) w.y = y; }
    w.g.rotation.y = Math.atan2((b[0] - a[0]) * (back ? -1 : 1), (b[1] - a[1]) * (back ? -1 : 1)); p.set(x, w.y != null ? p.y + (w.y - p.y) * Math.min(1, dt * 8) : p.y, z);
  }
  if (S.side.length) {
    _a.set(at.x - cam.x, 0, at.z - cam.z); const l = _a.length() || 1, sx = -_a.z / l, sz = _a.x / l;
    if (A.F && A.F.size) A.busy6 = A.t; const on = A.landed && A.t - (A.busy6 == null ? -9 : A.busy6) < 1.6;
    for (const q of S.side) {
      if (!q.set || Math.hypot(at.x - q.ax, at.z - q.az) > 1.5) {   // a floor beside the thing: near first, then farther
        q.ax = at.x; q.az = at.z; q.to = null;
        for (const d of A.kohen8 ? [5, 6.5, 8] : [2.6, 3.6, 5, 6.5]) { const x = at.x + sx * d * q.sd, z = at.z + sz * d * q.sd, y = floorAt(A, x, z, null); if (y != null && y < at.y + 1.5 && y > at.y - 4.5) { q.to = { x, y, z }; break; } }
        if (!q.to) { q.g.visible = false; q.set = true; continue; }
        if (!q.set || !q.g.visible) { q.g.position.set(q.to.x, q.to.y, q.to.z); q.g.visible = true; } q.set = true;
      }
      if (!q.to) continue; const p = q.g.position; _d.set(q.to.x - p.x, 0, q.to.z - p.z); const L = _d.length();
      if (L > 0.1) { const k = Math.min(1, 5 * dt / L); p.x += _d.x * k; p.z += _d.z * k; p.y += (q.to.y - p.y) * k; q.g.rotation.y = Math.atan2(_d.x, _d.z); q.g.userData.dmutAct = null; }
      else { q.g.rotation.y = Math.atan2(at.x - p.x, at.z - p.z); if (A.finished) q.g.userData.dmutAct = q.sd > 0 ? 'cheer' : 'signal'; else if (on !== q.on) { q.on = on; q.wait = A.t + (q.sd > 0 ? 0.35 : 0.05); } if (!A.finished && q.wait != null && A.t >= q.wait) q.g.userData.dmutAct = q.on ? q.act : null; }
    }
  }
}
