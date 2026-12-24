/* ── tzevet-6/8 (24.12.2026) ── olam/tnu-ezrach.js — SOMEBODY IS AT EVERY WORK.
 *   crewOf(A, m)   after an act's build. Phase B: agent 4's table CAST_B (world/people.js), who stands, kneels, carries and walks round each
 *                  station. The building stages: the works that had nobody (R41: sgira, maalot, ot, hash, kanaf, bariach, neila …) get two
 *                  men, one at each side of the thing in work (A.at()), who go along with it and work while the child's finger works.
 *   crew7(A, dt)   every frame.
 * A man never stands between the child's eye and the work, never on another man, and never above the floor. ?tnuot=0 = nobody, as before. */
import * as THREE from 'three';
import { TNUOT } from '../dmuyot/tnuot.js';
import { ambientDmut, dmutOn } from '../dmuyot/index.js';
import { CAST_B } from '../world/people.js';

const BODY = { K: ['kohen-shura', 'naar-zakan-kehuna', 'kohen-tzair-bahir', 'naar-kehuna', 'kohen-tzair-kehe'], KM: ['kohen-memune'], KG: ['kohen-gadol-zahav'], Lg: ['levi-shoer'], Ls: ['levi-meshorer'],
  I: ['ole-regel', 'ole-regel-kehe', 'ole-regel-zaken'], IW: ['isha-ola-regel', 'olat-regel', 'naara-chag'], C: ['yalda-a', 'yeled-kehe', 'yalda-b'], W: ['uman-bniya', 'naar-zakan-avoda', 'banai-chason'] };
const SMALL = { 'yalda-a': 0.72, 'yalda-b': 0.66, 'yeled-kehe': 0.74 };
const DO = { stand: null, 'bent work': 'bent', 'kneel work': 'kneel', carry: 'carry', lever: 'push', blow: 'horn', signal: 'signal', sit: 'sit', sleep: 'sit' };
/** the works of the building stages with nobody at them → [bodies, act] */
const AIDES = { sgira: [['banai-chason', 'uman-bniya'], 'bent'], maalot: [['uman-bniya', 'naar-zakan-avoda'], 'bent'], ot: [['uman-bniya', 'naar-avoda'], 'bent'], hash: [['banai-chason', 'naar-zakan-avoda'], 'push'],
  kanaf: [['uman-bniya', 'naar-zakan-avoda'], 'hammer'], bariach: [['banai-chason', 'uman-bniya'], 'push'], neila: [['levi-shoer', 'levi-shoer'], 'push'] };
const open = (x, z) => x > -92 && Math.abs(z) < 67.5;
const _a = new THREE.Vector3();

function add(A, id, x, y, z, yaw, act) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw || 0; g.userData.dmutAct = act; g.userData.freeY = true; A.G.add(g);
  ambientDmut(g, id, 3.5 * (SMALL[id] || 1)); return g;
}
function floorAt(A, x, z, y0) { if (y0 != null && !open(x, z)) return y0; try { const y = A.ground(x, z); return Number.isFinite(y) ? y : y0; } catch (e) { return y0; } }

export function crewOf(A, m) {
  if (!TNUOT || !dmutOn()) return;
  const C = CAST_B[m.k], own = (A.men7 || []).map((g) => g.position), y0 = own.length ? own[0].y : null, S = { men: [], walk: [], side: [] };
  let n = 0; const id = (w) => { const L = BODY[w] || BODY.K; return L[n++ % L.length]; };
  if (C && A.feetOf) {
    for (const [x, z, yaw, w, act] of C.m) {
      if (own.some((p) => Math.hypot(p.x - x, p.z - z) < 1.3)) continue;
      const y = floorAt(A, x, z, y0); if (y == null) continue;
      S.men.push(add(A, id(w), x, y, z, yaw, DO[act] || null));
    }
    for (const [w, k, road] of C.l || []) {
      const L = [0]; for (let i = 1; i < road.length; i++) L.push(L[i - 1] + Math.hypot(road[i][0] - road[i - 1][0], road[i][1] - road[i - 1][1]));
      const len = L[L.length - 1], ring = road[0][0] === road[road.length - 1][0] && road[0][1] === road[road.length - 1][1];
      for (let i = 0; i < k; i++) { const g = add(A, id(w), road[0][0], floorAt(A, road[0][0], road[0][1], y0) || 0, road[0][1], 0, null); S.walk.push({ g, road, L, len, ring, s: (ring ? len : len * 2) * i / k + (i % 3) * 0.7, v: 2.7 + 0.5 * ((i * 7) % 5) / 5, px: 1e9, pz: 1e9 }); }
    }
  }
  const key = Object.keys(AIDES).find((k) => String(m.k || '').startsWith(k) || String(m.id || '').startsWith(k));
  if (key && !C) { const [ids, act] = AIDES[key]; ids.forEach((q, i) => S.side.push({ g: add(A, q, 0, -500, 0, 0, null), sd: i ? 1 : -1, act, set: false })); }
  if (S.men.length || S.walk.length || S.side.length) A.crew7 = S;
}
const _d = new THREE.Vector3();
export function crew7(A, dt) {
  const S = A.crew7; if (!S || !A.X || !A.X.camera) return; const cam = A.X.camera.position;
  let at = null; try { at = A.at(); } catch (e) { return; } if (!at) return;
  // nobody between the eye and the work
  S.chk = (S.chk || 0) - dt;
  if (S.chk <= 0) {
    S.chk = 0.4; const vx = at.x - cam.x, vy = at.y - cam.y, vz = at.z - cam.z, L2 = vx * vx + vy * vy + vz * vz || 1;
    for (const g of [...S.men, ...S.walk.map((w) => w.g)]) { const p = g.position, k = ((p.x - cam.x) * vx + (p.y + 1.8 - cam.y) * vy + (p.z - cam.z) * vz) / L2; const d = Math.hypot(cam.x + vx * k - p.x, cam.y + vy * k - p.y - 1.8, cam.z + vz * k - p.z); g.visible = !(k < 0.97 && k > -0.05 && d < 2 + 1.2 * (1 - k)); }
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
        for (const d of [2.6, 3.6, 5, 6.5]) { const x = at.x + sx * d * q.sd, z = at.z + sz * d * q.sd, y = floorAt(A, x, z, null); if (y != null && y < at.y + 1.5 && y > at.y - 4.5) { q.to = { x, y, z }; break; } }
        if (!q.to) { q.g.visible = false; q.set = true; continue; }
        if (!q.set || !q.g.visible) { q.g.position.set(q.to.x, q.to.y, q.to.z); q.g.visible = true; } q.set = true;
      }
      if (!q.to) continue; const p = q.g.position; _d.set(q.to.x - p.x, 0, q.to.z - p.z); const L = _d.length();
      if (L > 0.1) { const k = Math.min(1, 5 * dt / L); p.x += _d.x * k; p.z += _d.z * k; p.y += (q.to.y - p.y) * k; q.g.rotation.y = Math.atan2(_d.x, _d.z); q.g.userData.dmutAct = null; }
      else { q.g.rotation.y = Math.atan2(at.x - p.x, at.z - p.z); if (A.finished) q.g.userData.dmutAct = q.sd > 0 ? 'cheer' : 'signal'; else if (on !== q.on) { q.on = on; q.wait = A.t + (q.sd > 0 ? 0.35 : 0.05); } if (!A.finished && q.wait != null && A.t >= q.wait) q.g.userData.dmutAct = q.on ? q.act : null; }
    }
  }
}
