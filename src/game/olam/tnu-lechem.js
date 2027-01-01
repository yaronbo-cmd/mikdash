/* ── tzevet-9 ── olam/tnu-lechem.js — the showbread by living hands (ירון 24.12: real people, not pictures; ?tnuot=0 = the drawn boards).
 *  · panim3: the exchange on the House's own table. The southern kohen draws the old stack to him as far as the child's left thumb goes,
 *    the northern one sets the new stack in after it ("אלו מושכין ואלו מניחין", Menachot 11:7). The gold between them is the real table.
 *  · chaluka3: the division on the gold table in the Ulam. The incoming mishmar stands north, the outgoing south (Sukkah 5:8); who is
 *    still owed bread holds his hands out, who got it holds his loaf. */
import * as THREE from 'three';
import { breadParts } from '../../sanctuary.js';
import { TNUOT } from './tnu-poal.js';

const sanct = (A) => { try { return (A.X.stages && A.X.stages.sanctuary) || window.__T.sanctuary || null; } catch (e) { return null; } };
/** both hands of figure k on a point: the hands stand `w` apart across his front */
function hold(k, get, w = 0.36) {
  const R = new THREE.Vector3(), L = new THREE.Vector3(); k.userData.own7 = true;
  k.userData.dmutReach = () => { const q = get(); if (!q) return null; const v = k.position, dx = q.x - v.x, dz = q.z - v.z, l = Math.hypot(dx, dz) || 1; R.set(q.x - dz / l * w, q.y, q.z + dx / l * w); L.set(q.x + dz / l * w, q.y, q.z - dx / l * w); return { R, L }; };
}

export function panim3(A, D, S, PN, HF, kohenMesh) {
  const B = breadParts(), sx = PN.table.x, sz = PN.table.z, W = 1.04, P = { old: [], neu: [], T: { S: new THREE.Vector3(), N: new THREE.Vector3() } }, sn = sanct(A);
  const put = (o) => { o.position.set(sx, HF, sz); A.G.add(o); return o; };
  for (const i of [0, 1]) { P.old.push({ s: put(B.stack(i)), c: put(B.cup(i)) }); P.neu.push({ s: put(B.stack(i)), c: put(B.cup(i)) }); }
  if (sn) { P.was = sn.state ? sn.state.bread : 'full'; sn.setBread('empty'); sn.setBezichin(false); }
  P.south = kohenMesh(A); P.north = kohenMesh(A); P.south.rotation.y = Math.PI; P.north.rotation.y = 0;
  for (const k of [P.south, P.north]) k.position.set(sx, HF, sz + (k === P.south ? 2.1 : -2.1));
  /* (bodkim 18: the old bread vanished and left the kohen with empty hands: two who take it carry it out toward the Ulam) */
  P.take = [0, 1].map((i) => { const k = kohenMesh(A), T = new THREE.Vector3(); k.position.set(sx + (i ? 1.5 : -1.5), HF, sz + 4.2); k.rotation.y = Math.PI; hold(k, () => T.y && T); return { k, T, t: 0 }; });
  P.plate = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.05, 1.04), new THREE.MeshStandardMaterial({ color: '#FFC93A', emissive: '#C98A10', emissiveIntensity: 0.5, metalness: 0.55, roughness: 0.3 })); P.plate.position.set(sx, HF + 1.53, sz); A.G.add(P.plate);
  hold(P.south, () => P.T.S.y && P.T.S); hold(P.north, () => P.T.N.y && P.T.N);
  P.frame = (dt) => {
    const items = D.items || [], it = D.item && D.item(), seen = { row: 0, bazich: 0 }, lean = (D.lean || 0) * 0.22, at = [null, null], cup = [null, null];
    items.forEach((q, n) => { const v = n < D.ii ? 1 : n === D.ii ? [D.p, D.q] : 0; if (q.k === 'block') { at[0] = at[1] = v; cup[0] = cup[1] = v; } else if (q.k === 'row') at[seen.row++ % 2] = v; else cup[seen.bazich++ % 2] = v; });
    for (const i of [0, 1]) for (const [k, v0] of [['s', at[i]], ['c', cup[i]]]) {
      const v = v0 == null ? 0 : v0, p = Array.isArray(v) ? v[0] : v, q = Array.isArray(v) ? v[1] : v, O = P.old[i][k], N = P.neu[i][k];
      O.position.z = sz + p * W; N.position.z = sz - (1 - q) * W; O.visible = p < 1; N.visible = q > 0 || Array.isArray(v);
      O.rotation.x = Array.isArray(v) && k === 's' ? lean : 0; N.rotation.x = Array.isArray(v) && k === 's' ? -lean : 0;
    }
    P.plate.material.emissiveIntensity = 0.5 + (D.gap && D.gap() > 0.05 ? 0.7 + 0.4 * Math.sin(A.t * 9) : 0);
    for (const i of [0, 1]) { const K = P.take[i], v = at[i], out = v === 1 || (!it && v != null); K.t = out ? K.t + dt : 0; if (!out) { K.T.y = 0; continue; } const O = P.old[i].s, c = P.old[i].c, u = Math.min(1, K.t / 2.6), z = sz + W + 3.4 * u, x = sx + (i ? 0.9 : -0.9) * u; O.visible = true; O.position.set(x, HF, z); O.rotation.x = 0; if (c.visible === false && cup[i] === 1) c.visible = true; if (cup[i] === 1 || cup[i] == null) c.position.set(x, HF, z); K.T.set(x + (i ? 0.58 : -0.58), HF + 2.2, z + 0.45); K.k.position.x += (K.T.x - K.k.position.x) * Math.min(1, dt * 5); K.k.position.z += (K.T.z + 0.75 - K.k.position.z) * Math.min(1, dt * 5); }
    if (!it) { P.T.S.y = P.T.N.y = 0; return; }
    const cx = it.k === 'block' ? sx : sx + (((it.k === 'row' ? items.slice(0, D.ii).filter((q) => q.k === 'row').length : items.slice(0, D.ii).filter((q) => q.k === 'bazich').length) % 2) ? 0.58 : -0.58), hy = HF + (it.k === 'bazich' ? 3.2 : 2.2), r = it.k === 'bazich' ? 0.12 : 0.5;
    P.T.S.set(cx, hy, sz + D.p * W + r); P.T.N.set(cx, hy, sz - (1 - D.q) * W - r);
    const e = Math.min(1, dt * 6), go = (k, z) => { k.position.x += (cx - k.position.x) * e; k.position.z += (z - k.position.z) * e; };
    go(P.south, P.T.S.z + 0.72); go(P.north, Math.max(-9.7, P.T.N.z - 0.72));
  };
  P.dispose = () => { if (sn) { sn.setBread(P.was || 'full'); sn.setBezichin(true); } };
  return P;
}

export function chaluka3(A, D, S, CHL, HF, kohenMesh) {
  const B = breadParts(), tx = CHL.table.x, tz = CHL.table.z, C = { g: [], L: [], at: [], n: 0 };
  for (let i = 0; i < 12; i++) { const m = B.one(); m.position.set(tx, HF + 1.5, tz); A.G.add(m); C.L.push(m); }
  D.groups.forEach((g, i) => {
    const out = g.side === 'north' ? -1 : 1, same = D.groups.filter((q) => q.side === g.side), j = same.indexOf(g), n = Math.min(4, g.want), mid = same.length > 1 ? (j ? 2.6 : -1.6) : 0.4, men = [];
    for (let h = 0; h < n; h++) {
      const k = kohenMesh(A), x = tx + mid + (h - (n - 1) / 2) * 1.15, z = tz + out * (3.9 + (h % 2) * 1.3); k.position.set(Math.max(tx - 1.6, x), HF, z); k.rotation.y = Math.atan2(tx - x, tz - z);
      const m = { k, q: new THREE.Vector3(), i, h }; hold(k, () => { const f = k.rotation.y, owed = g.got < g.want; if (!owed && !(g.got > h)) return null; m.q.set(k.position.x + Math.sin(f) * 0.85, HF + 2.15 + (owed ? 0.06 * Math.sin(A.t * 2.3 + h * 1.9 + i) : 0), k.position.z + Math.cos(f) * 0.85); return m.q; }, 0.4); men.push(m);
    }
    C.g.push({ g, out, men, c: { x: tx + mid, z: tz + out * 4.3 } });
  });
  /** the group's place on the screen: where its hands are */
  C.pos = (i) => { const c = C.g[i].c, p = A.scr(c.x, HF + 2.3, c.z); return { x: p.x, y: p.y, r: 62 }; };
  C.table = () => A.scr(tx, HF + 2.2, tz);
  C.frame = (dt) => {
    let n = 0; const e = Math.min(1, dt * 9);
    for (let i = 0; i < D.table && n < 12; i++) { const m = C.L[n++]; m.position.set(tx, HF + 1.53 + Math.floor(i / 2) * 0.35, tz + (i % 2 ? 0.5 : -0.5)); m.rotation.y = Math.PI / 2; m.rotation.z = 0; }
    for (const G of C.g) for (let j = 0; j < G.g.got && n < 12; j++) { const M = G.men[j % G.men.length], m = C.L[n++], f = M.k.rotation.y; m.position.set(M.k.position.x + Math.sin(f) * 0.95, HF + 2.12 + Math.floor(j / G.men.length) * 0.35, M.k.position.z + Math.cos(f) * 0.95); m.rotation.y = f; m.rotation.z = 0; }
    if (D.hand) { const P = S.pos || C.table(), w = A.onPlane(P.x, P.y, { x: 0, y: HF + 2.6, z: 0 }); if (w) for (let j = 0; j < D.hand && n < 12; j++) { const m = C.L[n++]; m.position.set(w.x + (j ? Math.sin(A.t * 9) * (D.wob || 0) * 0.3 : 0), HF + 2.4 + j * 0.35, w.z); m.rotation.y = 0; m.rotation.z = j ? Math.sin(A.t * 9) * (D.wob || 0) * 0.25 : 0; } }
    for (; n < 12; n++) C.L[n].position.y = -50; void e;
  };
  return C;
}
export { TNUOT };
