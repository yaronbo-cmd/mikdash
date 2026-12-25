/* ── leviim (25.12.2026) ── olam/leviim/nagan.js — THE MAN WHO SINGS, PLAYS OR BLOWS, one way for every place in the game.
 *   nagan(g, kind, o) → S     g = a group with one of our figures in it (g.userData.dmutF); kind = 'shir' (sings), 'kinor', 'nevel', 'metziltayim',
 *                             'chalil', 'chatzotzra', 'shofar' (the ibex's), 'shofarAyil' (the ram's); o = { seed, auto, pose, ready }
 *   the act then only says:   S.song = true/false (the singers and the players) · S.on = true/false (a blast sounds now) · S.short (a broken, trembling
 *                             one) · S.ready = false (the trumpet is down at his chest) · S.soon (he draws breath: a blast is near) · S.auto (his own order)
 * What moves: the instrument is put at his LIPS (the vertex itself, through the head's bone) after the clip has moved him, the two palms are laid on it
 * with their fingers closed round it, the elbows hang down and out; the chest fills before a blast and empties through it, the cheeks puff; the singer's
 * mouth opens by syllable (dmuyot/pe.js), with a breath at the phrase's end; each sways and nods at his own pace. What sounds together moves
 * together (one clock for the syllables and the strokes, a small lateness of each man's own); nothing else does. ?gova=0 = nobody calls this. */
import * as THREE from 'three';
import { ambientDmut } from '../../dmuyot/index.js';
import { PE, peKey } from '../../dmuyot/pe.js';
import { GOVA1 } from '../../dmuyot/gova.js';
import { chatzotzra, shofar, kinor, nevel, metziltayim, chalil, makash } from './kelei-shir.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), cl = (u) => (u < 0 ? 0 : u > 1 ? 1 : u), ez = (u) => { u = cl(u); return u * u * (3 - 2 * u); };
const hash = (i, s = 0) => { const q = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return q - Math.floor(q); };
export const now9 = () => { try { return globalThis.__NAGAN_T != null ? globalThis.__NAGAN_T : performance.now() / 1000; } catch (e) { return 0; } };
export const BEAT = 0.62, PHRASE = 8;   // (eight beats to a phrase: six syllables, a long one, a breath)

/** the one song all of them sing: how open the mouth is, how round, and the breath, at time t */
export function voice(t, seed = 0) {
  const u = t / BEAT - 0.05 - 0.16 * hash(seed, 3), i = Math.floor(u), f = u - i, b = ((i % PHRASE) + PHRASE) % PHRASE;
  if (b === 7) return { open: 0.16 * Math.sin(Math.PI * cl(f * 1.5)), round: 0.3, breath: Math.sin(Math.PI * cl(f)), beat: i, b, f };
  const long = b === 5 || b === 6, h = long ? 1 : 0.5 + 0.5 * hash(i, 1), e = long ? (b === 5 ? ez(f / 0.2) : 1 - ez((f - 0.6) / 0.35)) : ez(f / 0.22) * (1 - 0.8 * ez((f - 0.55) / 0.42));
  return { open: h * e * (0.86 + 0.14 * hash(seed, 5)), round: long ? 0.12 : hash(i, 2) > 0.6 ? 0.9 : 0.15 * hash(i, 4), breath: 0, beat: i, b, f };
}
/** a blower's own order, when nobody plays him: down · up with a breath · tekiah (long) · teruah (nine broken ones) · tekiah · down. One clock for a pair */
export function seder(t, rest = 9) {
  const P = 1.5 + 2.8 + 0.8 + 1.9 + 0.8 + 3 + 1 + rest, u = ((t % P) + P) % P; let a = 1.5; const o = { up: u < P - rest ? 1 : 0, on: false, short: false, soon: u > 0.6 && u < 1.5 };
  if (u > a && u < a + 2.8) o.on = true; a += 2.8; if (u > a && u < a + 0.8) o.soon = true; a += 0.8;
  if (u > a && u < a + 1.9) { o.short = true; o.on = ((u - a) / 0.211) % 1 < 0.66; } a += 1.9; if (u > a && u < a + 0.8) o.soon = true; a += 0.8; if (u > a && u < a + 3) o.on = true; return o;
}
const BLOW = { chatzotzra: 1, shofar: 1, shofarAyil: 1 };
export const POSES = ['open', 'ear', 'heart', 'open', 'time'];

export function nagan(g, kind, o = {}) {
  const F = g && g.userData && g.userData.dmutF; if (!F || !GOVA1) return null;
  const seed = o.seed != null ? o.seed : (nagan.n = (nagan.n || 0) + 1), S = { kind, g, song: false, on: false, short: false, soon: false, ready: o.ready !== false, auto: o.auto || null, pose: o.pose || POSES[seed % POSES.length], seed, up: 0, sing: 0, blow: 0, inh: 0, look: 0, pitch: 0, box: null };
  const blows = !!BLOW[kind], root = F.root, cym = kind === 'metziltayim' ? metziltayim() : null, pick = kind === 'kinor' ? makash() : null;
  const inst = kind === 'chatzotzra' ? chatzotzra() : kind === 'shofar' ? shofar('yael') : kind === 'shofarAyil' ? shofar('ayil') : kind === 'kinor' ? kinor() : kind === 'nevel' ? nevel() : kind === 'chalil' ? chalil() : null;
  for (const q of [inst, pick, cym && cym.a, cym && cym.b]) if (q) { q.visible = false; root.add(q); } S.inst = inst; S.cym = cym;
  const om = 2 * Math.PI / (4.1 + 2.6 * hash(seed, 7)), ph = 6.28 * hash(seed, 8), A = 0.75 + 0.5 * hash(seed, 9);
  /* — the skeleton, read once — */
  let C = null; const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), RQ = new THREE.Quaternion(), RI = new THREE.Matrix4(), m1 = new THREE.Matrix4(), v = V(0, 0, 0), v1 = V(0, 0, 0), v2 = V(0, 0, 0), e1 = new THREE.Euler();
  function cal() {
    if (C) return C; const B = (n) => F.bone(n); let sk = null; F.model.traverse((n) => { if (n.isSkinnedMesh && !sk) sk = n; }); if (!sk || !B('head')) return null;
    const hi = sk.skeleton.bones.indexOf(B('head')), inv = sk.skeleton.boneInverses[hi], P = PE[peKey(F.id)] || PE['levi-shoer'];
    C = { lips: V(P.m[0], P.m[1], P.m[2] + 0.006).applyMatrix4(sk.bindMatrix).applyMatrix4(inv), headQ: new THREE.Quaternion().setFromRotationMatrix(m1.copy(inv).invert()), hs: F.model.scale.y * 1.9 / 3.5, sk };
    for (const s of ['R', 'L']) { const pre = s === 'R' ? 'mixamorigRightHand' : 'mixamorigLeftHand', mid = B(pre + 'Middle1'), ix = B(pre + 'Index1'), pk = B(pre + 'Pinky1') || B(pre + 'Ring1'); const f = mid ? mid.position.clone().normalize() : V(0, 1, 0), t = ix && pk ? ix.position.clone().sub(pk.position) : V(s === 'R' ? 1 : -1, 0, 0); t.addScaledVector(f, -t.dot(f)).normalize(); const n = t.clone().cross(f); C[s] = { inv: new THREE.Quaternion().setFromRotationMatrix(m1.makeBasis(t, f, n)).invert(), f, p: n.clone().multiplyScalar(s === 'R' ? 1 : -1) }; }
    return C;
  }
  /* — the body — */
  const kept = []; let nk = 0; const keep = (b) => { const k = kept[nk] || (kept[nk] = { b: null, q: new THREE.Quaternion() }); k.b = b; k.q.copy(b.quaternion); nk++; };
  const turn = (name, ax, a) => { const b = F.bone(name); if (!b || !a) return; keep(b); b.parent.getWorldQuaternion(q1); q2.setFromAxisAngle(v.copy(ax).applyQuaternion(RQ), a); q3.copy(q1).invert().multiply(q2).multiply(q1); b.quaternion.premultiply(q3); b.updateMatrixWorld(true); };
  const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
  function head(yaw, pitch, roll) {   // where his face looks (his own front, up +): the neck takes a part, the head the rest
    q3.copy(RQ).multiply(q2.setFromEuler(e1.set(-pitch, yaw, roll, 'YXZ'))).multiply(C.headQ);
    for (const [n, w] of [['neck', 0.4], ['head', 1]]) { const b = F.bone(n), h = F.bone('head'); if (!b || !h) continue; keep(b); h.getWorldQuaternion(q1); const d = q2.copy(q3).multiply(q1.invert()); if (w < 1) d.slerp(q1.identity(), 1 - w); b.parent.getWorldQuaternion(q1); b.quaternion.premultiply(q1.clone().invert().multiply(d).multiply(q1)); b.updateMatrixWorld(true); }
  }
  /* — the hands: the point under the palm, where the fingers go, where the palm looks (all in his own frame) — */
  const R = { R: V(0, 0, 0), L: V(0, 0, 0), qR: new THREE.Quaternion(), qL: new THREE.Quaternion(), poleR: V(0, -1, 0), poleL: V(0, -1, 0), lean: false }; let live = false;
  function palm(s, P, f, p, r = 0.03) {
    v1.copy(p).normalize(); v2.copy(f); v2.addScaledVector(v1, -v2.dot(v1)).normalize(); const t = v.copy(s === 'R' ? v2 : v1).cross(s === 'R' ? v1 : v2); m1.makeBasis(t, v2, q9.copy(t).cross(v2));
    const Q = R['q' + s]; Q.setFromRotationMatrix(m1).premultiply(RQ).multiply(C[s].inv);
    q8.copy(C[s].f).multiplyScalar(0.19 * C.hs).addScaledVector(C[s].p, 0.045 * C.hs + r).applyQuaternion(Q); R[s].copy(P).applyMatrix4(root.matrixWorld).sub(q8);
  }
  const q9 = V(0, 0, 0), q8 = V(0, 0, 0), bas = (o3, z, y) => { v1.copy(z).normalize(); v.copy(y).cross(v1).normalize(); v2.copy(v1).cross(v); o3.quaternion.setFromRotationMatrix(m1.makeBasis(v, v2, v1)); };
  const pole = (s, x, y, z) => R['pole' + s].set(x, y, z).normalize().applyQuaternion(RQ);
  const lp = V(0, 0, 0), ch = V(0, 0, 0), D = V(0, 0, 1), P0 = V(0, 0, 0), Pr = V(0, 0, 0), Pl = V(0, 0, 0), f0 = V(0, 0, 0), p0 = V(0, 0, 0), lx = V(0, 0, 0), ly = V(0, 0, 0);
  const local = (b, out) => b.getWorldPosition(out).applyMatrix4(RI), on3 = (out, x, y, z) => out.set(x, y, z).applyQuaternion(inst.quaternion).add(inst.position);
  let t = now9(), stroke = 0, sv = 0;
  const guf = { fist: [0.5, 0.5], pe: [0, 0, 0, 0],
    pre() { while (nk > 0) { nk--; kept[nk].b.quaternion.copy(kept[nk].q); } },
    post(dt) {
      if (!cal()) return; live = true; t = now9(); root.updateWorldMatrix(true, false); root.getWorldQuaternion(RQ); RI.copy(root.matrixWorld).invert(); F.model.updateMatrixWorld(true); const hs = C.hs = F.model.scale.y * 1.9 / 3.5;
      if (S.auto) { const q = seder(t + (S.auto.at || 0), S.auto.rest || 9); S.ready = !!q.up; S.on = q.on; S.short = q.short; S.soon = q.soon; }
      const e = (r) => 1 - Math.exp(-dt * r); S.up += ((S.ready ? 1 : 0) - S.up) * e(4.2); S.sing += ((S.song ? 1 : 0) - S.sing) * e(3); S.blow += ((S.on ? 1 : 0) - S.blow) * e(S.on ? 26 : 16);
      S.inh += ((blows ? (S.on ? (S.short ? 0.45 : -0.5) : S.soon ? 1 : 0.12 + 0.18 * Math.sin(t * 1.5 + ph)) : 0) - S.inh) * e(S.on ? 0.9 : 3.4);
      const vo = voice(t, seed), sg = S.sing, sw = Math.sin(t * om + ph), sw2 = Math.sin(t * om * 0.61 + ph * 2.3), br = sg * vo.breath;
      const chest = blows ? S.inh : br * 0.9 + 0.12 * Math.sin(t * 1.6 + ph), amp = A * (0.25 + 0.75 * sg) * (blows ? 0.45 : 1);
      turn('spine', Z, 0.032 * sw * amp); turn('spine', Y, 0.05 * sw2 * amp); turn('spine1', X, 0.035 - 0.05 * chest - (blows ? 0.05 * S.blow : 0.02 * sg)); turn('spine2', X, -0.075 * chest); turn('shL', Z, 0.05 * chest); turn('shR', Z, -0.05 * chest);
      const trem = S.blow * (S.short ? 0.018 * Math.sin(t * 60) : 0.005 * Math.sin(t * 37 + ph)), v9 = sg * vo.open;
      let hy = 0, hp = 0, hr = 0; const gl = Math.sin(t * 0.37 + ph) > 0.72 ? 0.35 * Math.sin(ph * 5) : 0; S.look += (gl * (1 - sg) - S.look) * e(2.5);
      if (blows) { hp = 0.02 + 0.15 * S.up + 0.05 * S.blow + trem; hy = S.look * (1 - S.up); }
      else if (kind === 'chalil') { hp = -0.06 + 0.05 * sw * sg; hr = 0.05 * sw2 * sg; hy = S.look; }
      else { hp = (kind === 'kinor' || kind === 'nevel' ? 0.04 : 0.13) * sg + 0.09 * v9 + 0.05 * sw2 * sg - 0.03; hr = 0.055 * sw * A * sg; hy = S.look + 0.1 * sw2 * sg + (S.pose === 'ear' && kind === 'shir' ? -0.12 : 0); }
      head(hy, hp, hr);
      guf.pe[0] = blows || kind === 'chalil' ? 0 : v9; guf.pe[1] = vo.round * sg; guf.pe[2] = blows ? S.blow * (0.85 + 0.15 * Math.sin(t * 23)) + 0.12 * S.soon : kind === 'chalil' ? sg * (0.45 + 0.2 * Math.sin(t * 3.1 + ph)) : 0;
      local(F.bone('spine2'), ch); lp.copy(C.lips).applyMatrix4(F.bone('head').matrixWorld).applyMatrix4(RI);
      for (const q of [inst, pick, cym && cym.a, cym && cym.b]) if (q) { q.visible = true; q.scale.setScalar(1); }
      if (blows) hold1(); else if (kind === 'kinor' || kind === 'nevel') lyre(dt, vo, sg, hs, sw); else if (kind === 'metziltayim') cymbals(vo, sg, hs); else if (kind === 'chalil') pipes(sg, hs); else gesture(vo, sg, hs, sw, sw2);
    } };
  function hold1() {   // a horn or a trumpet: at the lips, or down before his chest with the bell low
    const k = ez(S.up), off = 0.045 * (1 - S.blow) * (S.soon ? 1 : 0.55), pt = 0.13 + 0.05 * S.blow + 0.02 * S.inh, H = inst.userData;
    D.set(0.34 * (1 - k), (1 - k) * -0.92 + k * Math.sin(pt), 0.5 + 0.5 * k).normalize(); P0.set(ch.x - 0.1, ch.y + 0.12, ch.z + 0.42).lerp(q8.copy(lp).addScaledVector(D, off), k); P0.z += 0.14 * Math.sin(Math.PI * k); inst.position.copy(P0); bas(inst, D, Y);
    lx.set(1, 0, 0).applyQuaternion(inst.quaternion); ly.set(0, 1, 0).applyQuaternion(inst.quaternion); const li = H.lift || [0, 0];
    on3(Pr, 0, li[0], H.hold[0]); on3(Pl, 0, li[1], H.hold[1]); f0.copy(ly).addScaledVector(D, 0.28); p0.copy(lx).addScaledVector(ly, 0.32); palm('R', Pr, f0, p0, H.r); f0.copy(ly).addScaledVector(D, 0.4); p0.copy(lx).negate().addScaledVector(ly, 0.45); palm('L', Pl, f0, p0, H.r);
    pole('R', -0.75, -1, -0.1); pole('L', 0.7, -1, 0); guf.fist[0] = guf.fist[1] = 0.86;
  }
  function lyre(dt, vo, sg, hs, sw) {   // against his left breast, the left hand behind the strings, the right before them
    const big = kind === 'nevel', top = inst.userData.top; inst.position.set(ch.x + (big ? 0.24 : 0.24) * hs, ch.y - (big ? 0.78 : 0.5) * hs, ch.z + (big ? 0.45 : 0.4) * hs); e1.set(big ? 0.12 : 0.02, big ? 0.1 : -0.12, (big ? -0.24 : -0.27) + 0.02 * sw, 'YXZ'); inst.quaternion.setFromEuler(e1);
    lx.set(1, 0, 0).applyQuaternion(inst.quaternion); ly.set(0, 1, 0).applyQuaternion(inst.quaternion); D.set(0, 0, 1).applyQuaternion(inst.quaternion);
    const plays = hash(vo.beat, seed * 0.37 + 11) > (big ? 0.12 : 0.22), dir = vo.beat % 2 ? 1 : -1, u = big ? Math.sin(t * (6.2 + hash(seed, 6))) * 0.35 + 0.65 * dir * (1 - 2 * ez(vo.f / 0.8)) : dir * (1 - 2 * ez(vo.f / 0.34)); sv += (((plays ? u : dir * 0.7) * sg) - sv) * (1 - Math.exp(-dt * 22)); stroke = sv;
    on3(Pr, 0.03 + (big ? 0.15 : 0.13) * stroke, top * 0.36 + 0.02 * Math.abs(stroke), (big ? 0.14 : 0.135) + 0.05 * (1 - sg) + 0.03 * (plays ? 0 : 1)); f0.copy(lx).addScaledVector(ly, 0.35 + 0.25 * stroke).addScaledVector(D, -0.55); p0.copy(D).negate().addScaledVector(ly, -0.35).addScaledVector(lx, -0.2); palm('R', Pr, f0, p0, -0.02);
    if (pick) { pick.position.copy(Pr).addScaledVector(lx, 0.13).addScaledVector(D, -0.035); pick.quaternion.copy(inst.quaternion); pick.rotateZ(-1.1); pick.visible = true; }
    const lf = big ? 0.14 * Math.sin(t * 2.3 + ph) * sg : 0.02 * Math.sin(t * 2 + ph) * sg; on3(Pl, 0.13 + lf * 0.5, top * (big ? 0.56 : 0.6) + lf, -0.03); f0.copy(ly).addScaledVector(lx, -0.55); p0.copy(D); palm('L', Pl, f0, p0, 0.0);
    pole('R', -0.9, -1, 0.55); pole('L', 0.9, -1, -0.35); guf.fist[0] = big ? 0.42 : 0.62; guf.fist[1] = 0.16 + 0.08 * Math.sin(t * 5 + ph) * sg;
  }
  function cymbals(vo, sg, hs) {   // they meet at the end of the phrase and ring open; between, he keeps them low and apart
    const at = vo.b + vo.f, w = (d) => at - d, hit = (c) => { const q = w(c); return q < -1.1 || q > 1.5 ? 0 : q < 0 ? -Math.sin(Math.PI * cl((q + 1.1) / 1.1)) * 0.6 + Math.pow(cl((q + 0.35) / 0.35), 2) : 1 - ez(q / 0.5) - 0.45 * Math.sin(Math.PI * cl(q / 1.5)); };
    const h = sg * (hit(5) + hit(2)), gap = 0.02 + 0.27 * (1 - h), y = 0.02 * Math.sin(t * 2 + ph), slide = 0.07 * (1 - Math.min(1, Math.abs(h))); P0.set(ch.x, ch.y - 0.1 * hs + y + 0.05 * sg, ch.z + 0.6 * hs);
    for (const [s, c, k] of [['R', cym.a, -1], ['L', cym.b, 1]]) { D.set(-k, 0.12 * k, 0.16).normalize(); c.position.copy(P0); c.position.x += k * gap; c.position.y += k * slide - 0.02; bas(c, D, Y); Pr.copy(c.position).addScaledVector(D, -0.12); f0.set(0, 0.75, 0.55); palm(s, Pr, f0, D, 0.03); pole(s, k * 0.9, -1, -0.2); }
    guf.fist[0] = guf.fist[1] = 0.72;
  }
  function pipes(sg, hs) {
    inst.position.copy(lp); D.set(0, -0.62 + 0.05 * Math.sin(t * om + ph) * sg, 0.8).normalize(); inst.position.addScaledVector(D, 0.004); bas(inst, D, Y); lx.set(1, 0, 0).applyQuaternion(inst.quaternion); ly.set(0, 1, 0).applyQuaternion(inst.quaternion); const w = inst.userData.hold[0] * hs;
    on3(Pr, -0.06, 0, w + 0.05); on3(Pl, 0.06, 0, w - 0.02); f0.copy(ly).addScaledVector(lx, 0.75); p0.copy(lx).addScaledVector(ly, -0.45); palm('R', Pr, f0, p0, 0.01); f0.copy(ly).addScaledVector(lx, -0.75); p0.copy(lx).negate().addScaledVector(ly, -0.45); palm('L', Pl, f0, p0, 0.01);
    pole('R', -1, -0.8, 0); pole('L', 1, -0.8, 0); guf.fist[0] = 0.5 + 0.12 * Math.sin(t * 9 + ph) * sg; guf.fist[1] = 0.5 + 0.12 * Math.sin(t * 7.3 + ph * 2) * sg;
  }
  function gesture(vo, sg, hs, sw, sw2) {   // the singer's hands: open before him and rising with the line · a palm behind the ear · on his heart · keeping the time
    const lift = sg * (0.1 * Math.sin((vo.b + vo.f) / PHRASE * Math.PI) + 0.03 * vo.open), W = S.pose; const q = 0.25 + 0.75 * sg;
    const low = (s) => { const k = s === 'R' ? -1 : 1; Pr.set(ch.x + k * 0.12 * hs, ch.y - 0.62 * hs, ch.z + 0.36 * hs); f0.set(-k, 0.12, 0.18); p0.set(0, -0.1, -1); palm(s, Pr, f0, p0, 0.02); pole(s, k * 1.2, -0.8, -0.25); };
    const open = (s, h) => { const k = s === 'R' ? -1 : 1; Pr.set(ch.x + k * (0.33 + 0.05 * sw2) * hs, ch.y + (-0.42 + 0.3 * q + h) * hs, ch.z + (0.5 + 0.08 * q) * hs); f0.set(k * 0.28, 0.35, 1); p0.set(-k * 0.35, 1, 0.1); palm(s, Pr, f0, p0, 0); pole(s, k * 0.7, -1, -0.3); };
    guf.fist[0] = guf.fist[1] = 0.22;
    if (W === 'ear') { const hb = local(F.bone('head'), P0); Pr.set(hb.x - 0.27 * hs, hb.y + 0.17 * hs, hb.z + 0.03 * hs).lerp(q8.set(ch.x - 0.12 * hs, ch.y - 0.62 * hs, ch.z + 0.36 * hs), 1 - ez(q * 1.3 - 0.3)); f0.set(0.12, 1, 0.12); p0.set(0.75, 0, 0.65); palm('R', Pr, f0, p0, 0); pole('R', -1, -0.65, 0.35); low('L'); guf.fist[0] = 0.3; guf.fist[1] = 0.25; }
    else if (W === 'heart') { Pr.set(ch.x + 0.1 * hs, ch.y + 0.03 * hs, ch.z + 0.27 * hs); f0.set(1, 0.45, 0.1); p0.set(0, -0.05, -1); palm('R', Pr, f0, p0, 0.01); pole('R', -1, -0.8, 0); if (hash(seed, 12) > 0.4) open('L', lift); else low('L'); guf.fist[0] = 0.12; }
    else if (W === 'time') { const b = vo.beat % 2, d = Math.abs(1 - 2 * cl(vo.f)); Pr.set(ch.x + (-0.3 + 0.1 * (b ? vo.f : 1 - vo.f)) * hs, ch.y + (-0.1 + 0.13 * d * sg) * hs, ch.z + 0.6 * hs); f0.set(0.1, 0.35, 1); p0.set(0.75, -0.6, 0.1); palm('R', Pr, f0, p0, 0); pole('R', -0.8, -1, -0.2); low('L'); guf.fist[0] = 0.35; }
    else { open('R', lift); open('L', lift + 0.02 * sw); }
  }
  F.guf = guf; const u = g.userData; u.own7 = true; u.dmutAct = o.act === undefined ? 'idle' : o.act; u.dmutReach = () => (live ? R : null); u.nagan = S;
  S.lipsAt = (out) => out.copy(lp).applyMatrix4(root.matrixWorld);
  S.stop = () => { F.guf = null; guf.pre(); for (const q of [inst, pick, cym && cym.a, cym && cym.b]) if (q && q.parent) q.parent.remove(q); u.dmutReach = null; u.nagan = null; };
  return S;
}

/* ── the choir: who stands where, never two brothers side by side ── */
export const LEVI_IDS = ['levi-tzair', 'levi-meshorer', 'levi-tzair', 'levi-shoer'];
/** "no fewer than two nevalim and no more than six … no fewer than nine kinorot … and the cymbal alone" (Arakhin 2:3, 2:5); no fewer than twelve on the duchan
 *  (2:6), which are nine kinorot, two nevalim and one cymbal. Fewer men than twelve: the same order, thinned */
export const HARKEV = { 12: ['kinor', 'nevel', 'kinor', 'kinor', 'kinor', 'metziltayim', 'kinor', 'kinor', 'kinor', 'nevel', 'kinor', 'kinor'], 8: ['kinor', 'nevel', 'kinor', 'shir', 'metziltayim', 'kinor', 'nevel', 'kinor'] };
/** a new man of ours in the scene: man(A, id, x, y, z, yaw) → g */
export function ish(A, id, x, y, z, yaw, h = 3.5) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; g.userData.freeY = true; g.userData.own7 = true; g.userData.dmutAct = 'idle'; (A.G || A).add(g); g.userData.dmutF = ambientDmut(g, id, h); g.userData.dmut = id; return g; }
export const KOHEN_TOKEA = ['kohen-shura', 'kohen-tzair-kehe', 'kohen-memune', 'kohen-zaken'];
