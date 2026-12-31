/* ── bamai-2 (24.12.2026) ── h160/yad160.js — THE MEN WHO DO IT in the stations of rank 4 (report 33 §C4): the great gate's two leaves
 * ran by themselves, the magrefa was a small drawing that nobody threw, the golden altar was swept with nobody near it. ?gova=0 = as it was. */
import { FL, kohenMesh } from './kit160.js';
import { go, at, hands, ease } from '../h159/yad159.js';
import { kliMesh } from '../dmuyot/kelim.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* ── the great gate from inside the Heichal (Tamid 3:7: he comes in by the wicket, takes off the bolt and the locks, and opens): each man on
 * his own leaf. He draws it to him by its edge, goes round the edge with it, and leans it to the wall with his palms. ── */
export const GATECAM = (HF) => ({ key: { eye: [-105.4, HF + 4.6, -5.6], aim: [-98.6, HF + 2.6, -0.4] }, gate: { eye: [-113.5, HF + 5.4, 1.6], aim: [-98.6, HF + 3.3, 0] } });
export function gateMen(A, k, HF, o = {}) {
  const T = A.T, HX = -98.2, HZ = 4.82, W = 4.7, m = kohenMesh(A), men = [k, m], Hs = men.map((q) => hands(T, q)), sh9 = [0, 0]; let show = 0;
  k.position.set(-99.6, HF, -0.9); m.position.set(-101.8, HF, 1.7); k.rotation.y = m.rotation.y = Math.PI / 2;
  const bar = new T.Group(), wood = new T.MeshStandardMaterial({ color: '#6E4526', roughness: 0.75 }), gold = new T.MeshStandardMaterial({ color: '#D9A93A', roughness: 0.3, metalness: 1 }); A.G.add(bar);
  { const b = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 5.2, 14).rotateX(Math.PI / 2), wood); bar.add(b); for (const z of [-2.6, 2.6]) { const c = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.34, 14).rotateX(Math.PI / 2), gold); c.position.z = z; bar.add(c); } bar.traverse((q) => { q.castShadow = true; }); bar.position.set(HX - 0.42, HF + 2.15, 0); }
  const rings = []; for (const z of [-3.3, -1.4, 1.4, 3.3]) { const r = new T.Mesh(new T.TorusGeometry(0.27, 0.055, 8, 20), gold); r.position.set(HX - 0.42, HF + 2.15, z); A.G.add(r); rings.push(r); }
  bar.visible = !o.noBar; rings.forEach((r) => { r.visible = !o.noBar; });
  return (dt, phase, v0, barU = 1) => {
    const two = Array.isArray(v0), v = two ? (v0[0] + v0[1]) / 2 : v0; if (two) v0.forEach((q, i) => { sh9[i] += clamp(q - sh9[i], -dt / 1.4, dt / 1.4); });
    show += clamp(v - show, -dt / 1.8, dt / 1.8); const tt = ease(clamp(show * 1.25 - 0.25, 0, 1));
    if (phase === 'key' || phase === 'bar') {
      const z = phase === 'bar' ? 1.9 * barU : 0; bar.position.z = z; const s = phase === 'bar' ? z * 0.75 : 0; go(k, -99.75, -0.95 + s, Math.PI / 2, dt); Hs[0].palm = false; Hs[0].face = null;
      if (phase === 'bar') { Hs[0].R.set(HX - 0.5, HF + 2.3, -0.5 + s); Hs[0].L.set(HX - 0.5, HF + 2.3, -1.45 + s); } else { Hs[0].R.set(HX - 0.28, HF + 2.62, -0.6); Hs[0].L.set(HX - 0.22, HF + 2.5, -1.5); }
      go(m, -101.6, 1.9, Math.PI / 2, dt); Hs[1].on = false; return;
    }
    if (bar.visible && show > 0.05) { bar.visible = false; rings.forEach((r) => { r.visible = false; }); }
    men.forEach((q, i) => {
      const t = two ? ease(clamp(sh9[i] * 1.25 - 0.25, 0, 1)) : tt, sg = i ? 1 : -1, th = (i ? 1 : -1) * (Math.PI / 2 + Math.PI * t), dx = Math.cos(th), dz = -Math.sin(th), c = Math.cos(Math.PI * t), s = Math.sin(Math.PI * t);
      const nx = -dz * -sg, nz = dx * -sg;   // the way the leaf goes: at the start into the house (−x)
      const r = 4.0 + 1.45 * s, off = 0.98 * c, hx = HX, hz = sg * HZ, lx = hx + dx * (W - 0.3), lz = hz + dz * (W - 0.3), sgn = off >= 0 ? 1 : -1, X = hx + dx * r + nx * off, Z = hz + dz * r + nz * off;
      go(q, X, Z, Math.atan2(lx - X, lz - Z), dt, 'idle', 5); const H = Hs[i]; H.on = true; H.palm = off < 0;
      const a = q.rotation.y, rx = -Math.cos(a), rz = Math.sin(a), gx = lx + nx * 0.09 * sgn, gz = lz + nz * 0.09 * sgn, e = 1 - s; H.R.set(gx + rx * 0.3 * e, HF + 2.45, gz + rz * 0.3 * e); H.L.set(gx - rx * 0.3 * e, HF + 2.45 - 0.45 * s, gz - rz * 0.3 * e);
      H.face = null; if (Math.abs(c) > 0.55) { const F = H.f9 || (H.f9 = { x: 0, y: 0, z: 0 }); F.x = -nx * sgn; F.z = -nz * sgn; H.face = F; for (const P of [H.R, H.L]) { P.x += -dx * 0.45 + nx * 0.06 * sgn; P.z += -dz * 0.45 + nz * 0.06 * sgn; } }   // ── yadayim3 ── (his fingers went through the leaf)
    });
  };
}

/* ── the magrefa (Tamid 5:6): he draws the great shovel back as the finger draws, and throws it; it flies, strikes the stones, slides, rings ── */
export function magrefaMan(A, S, MF) {
  const T = A.T, k = S.k, H = hands(T, k), sh = new T.Group(), kl = kliMesh('55-magrefa-v3', { len: 2.7, metal: 0.8 }); kl.rotation.z = Math.PI / 2; kl.position.x = 0.12; sh.add(kl); A.G.add(sh);
  const hx = MF.from.x, hz = MF.from.z + 1, yaw = -Math.PI / 2; k.position.set(hx, FL, hz); k.rotation.y = yaw; let back = 0; const a = new T.Vector3(), b = new T.Vector3(), g = (x, z) => { try { const y = A.ground(x, z); return Number.isFinite(y) ? y : FL; } catch (e) { return FL; } };
  let fl = null; const mark = new T.Mesh(new T.RingGeometry(0.95, 1.2, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0.85, depthWrite: false })); mark.visible = false; A.G.add(mark);   // (bodkim 14: where it came to rest)
  const top = (x, z) => Math.max(...[-0.7, 0, 0.7].flatMap((i) => [-1.3, 0, 1.3].map((j) => g(x + i, z + j))));
  return (dt, D) => {
    go(k, hx, hz, yaw, dt); const f = A.has('pull'), w = f ? clamp((f.y - f.y0) / (A.H < 460 ? 170 : 240), 0, 1) : 0;
    if (!S.show) { back += (w - back) * Math.min(1, dt * 8); at(k, sh.position, 0.62 - 0.5 * back, 0.28 + 0.3 * back, 1.75 - 0.25 * back); sh.rotation.set(0.35 * back, 0, 0.75 + 0.75 * back); H.on = true; }
    else {
      const t = S.show.t; if (!fl) { const u = (D.path.length ? Math.floor(D.path[0] / 5) : 1), v = Math.floor(D.stop / 5); at(k, a, 1.5, 0.1, 2.6); fl = { a: a.clone(), x1: hx - 4.2 - u * 2.1, x2: hx - 5.2 - Math.max(u, v) * 2.4, z: hz + 1.6 * (D.dir || 0) }; }
      back += (-1 - back) * Math.min(1, dt * 16); H.on = t < 0.5;
      if (t < 0.16) { const u = t / 0.16; at(k, sh.position, 0.1 + 1.4 * u, 0.5 - 0.4 * u, 1.5 + 1.1 * u); sh.rotation.z = 1.5 - 1.9 * u; }
      else if (t < 0.72) { const u = (t - 0.16) / 0.56; b.set(fl.x1, top(fl.x1, fl.z) + 0.4, fl.z); sh.position.lerpVectors(fl.a, b, u); sh.position.y += 4.6 * u * (1 - u); sh.rotation.set(0, 0, -0.4 + 7.2 * u); }
      else { const u = Math.min(1, (t - 0.72) / 0.7), e = 1 - (1 - u) * (1 - u), x = fl.x1 + (fl.x2 - fl.x1) * e; { const m = u >= 1; mark.visible = m; if (m) mark.position.set(x, top(x, fl.z) + 0.06, fl.z + 0.3); }
        sh.position.set(x, top(x, fl.z) + 0.3 + 0.35 * Math.abs(Math.sin(u * 9)) * (1 - u) * (1 - u), fl.z + 0.3 * e); sh.rotation.set(0, 1.4 * e, Math.PI / 2 + 0.16 * Math.sin(u * 22) * (1 - u)); }
    }
    if (H.on) { sh.updateMatrixWorld(); sh.localToWorld(H.R.set(0, 0.55, 0)); sh.localToWorld(H.L.set(0, -0.2, 0)); }
  };
}

/* ── the golden altar (Tamid 6:1): he stands by it, the little brush goes where the finger goes, the other hand is on the altar's rim ── */
export const ZAHCAM = (ZA, HF) => ({ eye: [ZA.x + 3.1, HF + 4.1, ZA.z - 2.5], aim: [ZA.x + 0.95, HF + 2.3, ZA.z + 0.9] });
export function zahavMan(A, S, ZA, HF, N) {
  const T = A.T, k = S.k, V = new T.Vector3(), H = hands(T, k), br = new T.Group(); k.position.set(ZA.x + 1.0, HF, ZA.z + 0.85); k.rotation.y = Math.atan2(-1, -0.85);
  { const st = new T.MeshStandardMaterial({ color: '#C9A766', roughness: 1 }), w = new T.MeshStandardMaterial({ color: '#8A5B2E', roughness: 0.7 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.014 * Math.sqrt(i), q = new T.Mesh(new T.CylinderGeometry(0.006, 0.004, 0.24, 4), st); q.position.set(Math.cos(a) * r * 1.6, 0.12, Math.sin(a) * r * 1.6); q.rotation.set(Math.sin(a) * r * 3, 0, -Math.cos(a) * r * 3); br.add(q); } const h = new T.Mesh(new T.CylinderGeometry(0.035, 0.045, 0.3, 10), w); h.position.y = 0.36; br.add(h); } A.G.add(br);
  const grey = new T.MeshStandardMaterial({ color: '#8E867B', roughness: 1 }), G9 = new T.Group(); A.G.add(G9);   // (27.12: "scoop" was pressed and nothing was seen: the ash is a heap, two hands take from it and pour into the tani)
  const heap = new T.Mesh(new T.SphereGeometry(0.4, 24, 12, 0, 7, 0, 1.57), grey); { const q = heap.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), b = 1 + 0.12 * Math.sin(x * 23 + z * 9) + 0.1 * Math.cos(z * 27 - x * 7); q.setXYZ(i, x * b, q.getY(i) * b, z * b); } heap.geometry.computeVertexNormals(); } heap.position.set(ZA.x, ZA.y + 0.06, ZA.z); G9.add(heap);
  const lump = new T.Mesh(new T.IcosahedronGeometry(0.15, 2), grey), full = new T.Mesh(new T.SphereGeometry(0.24, 18, 8, 0, 7, 0, 1.57), grey), fall = Array.from({ length: 16 }, () => { const m = new T.Mesh(new T.IcosahedronGeometry(0.03, 0), grey); G9.add(m); return m; }); G9.add(lump, full); const B = { x: ZA.x + 0.1, z: ZA.z + 1.5 };
  const p = { x: ZA.x, z: ZA.z };
  return (dt, D) => {
    const f = A.has('sweep'), i = f && D.at != null ? D.at : null, tx = i == null ? ZA.x + 0.22 : ZA.x + ((i % N) / (N - 1) - 0.5) * 0.8, tz = i == null ? ZA.z + 0.1 : ZA.z + (Math.floor(i / N) / (N - 1) - 0.5) * 0.8, q = Math.min(1, dt * 10); p.x += (tx - p.x) * q; p.z += (tz - p.z) * q;
    const sc = D.phase === 'scoop'; br.visible = !sc; br.position.set(p.x, ZA.y + 0.05, p.z); br.rotation.set(0.35 + 0.1 * Math.sin(A.t * 9) * (f ? 1 : 0), 0, -0.25);
    const u = S.sct, left = D.total0 ? D.left() / D.total0 : 0, carry = u != null && u > 0.26 && u < 0.86; heap.visible = left > 0.02; { const k0 = sc ? Math.max(0.05, 1 - 0.36 * (D.scoops + (carry || (u || 0) >= 0.86 ? 1 : 0))) : 0.12 * left; heap.scale.lerp(V.set(sc ? 1 : 1.15, k0 * 0.85, sc ? 1 : 1.15), Math.min(1, dt * 7)); }
    { const r = Math.min(1, D.scoops * 0.4 + D.tani * 0.02 + (u != null && u > 0.86 ? 0.3 : 0)); full.visible = r > 0.02; full.position.set(B.x, HF + 0.2 + 0.36 * r, B.z); full.scale.set(0.8 + 0.4 * r, 0.35, 0.8 + 0.4 * r); }
    lump.visible = carry; let turn = 0;
    if (sc && u != null) {   // down into the heap, together, up, over the tani, open
      const a = Math.min(1, u / 0.26), c = ease(Math.max(0, Math.min(1, (u - 0.26) / 0.4))), o = Math.max(0, (u - 0.7) / 0.16), back = ease(Math.max(0, Math.min(1, (u - 0.86) / 0.14))), e = c * (1 - back), x = ZA.x + 0.12 + (B.x + 0.12 - ZA.x - 0.12) * e, z = ZA.z + 0.06 + (B.z - 0.06 - ZA.z - 0.06) * e, y = ZA.y + 0.3 - 0.2 * a + 0.45 * Math.sin(Math.PI * Math.min(1, c)) - 0.5 * e, w = 0.24 - 0.12 * a + 0.12 * o * (1 - back); turn = e;
      H.R.set(x + w * 0.6, y, z - w * 0.8); H.L.set(x - w * 0.6, y, z + w * 0.8); lump.position.set(x, y + 0.07, z); lump.scale.setScalar(Math.max(0.05, 1 - 0.9 * Math.min(1, o)));
      fall.forEach((m, i) => { const q = (A.t * 1.9 + i / 16) % 1; m.visible = o > 0 && o < 1.2; m.position.set(x + 0.09 * Math.sin(i * 5), y - q * q * (y - HF - 0.5), z + 0.09 * Math.cos(i * 7)); });
    } else fall.forEach((m) => { m.visible = false; });
    if (sc && u != null) { /* (above) */ } else if (sc) { const s = 0.05 * Math.sin(A.t * 2.4); H.R.set(ZA.x + 0.3, ZA.y + 0.3 + s, ZA.z - 0.1); H.L.set(ZA.x - 0.08, ZA.y + 0.3 + s, ZA.z + 0.36); } else { H.R.set(p.x + 0.08, ZA.y + 0.44, p.z + 0.1); H.L.set(ZA.x + 0.05, ZA.y + 0.1, ZA.z + 0.46); }
    go(k, ZA.x + (sc ? 1.22 : 1.0), ZA.z + (sc ? 1.1 : 0.85), Math.atan2(-1, -0.85 + 1.25 * turn), dt);
  };
}
