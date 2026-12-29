/* ── bodkim 20 (28.12.2026) ── h164/kupot9.js — the terumah chamber's boxes themselves: three great boxes of silver behind the torem, three small ones
 *   with their letters before him; he bends to the great one, turns, and pours into the small one, and both heaps move (Shekalim 3:2; the boxes' look is
 *   המחשה). They were flat drawings that hid him. Off with ?gova=0. */
import { go, hands } from '../h159/yad159.js';

const BIG = { w: 1.9, h: 1.25, d: 1.25 }, SMALL = { w: 1.12, h: 0.86, d: 0.86 };
/** where they stand, from the torem's own place */
export const boxPlace = (KU) => ({ x: KU.lishka.x + 2.4, z: KU.lishka.z + 3.4 });
export const BOXCAM = (KU, y) => { const p = boxPlace(KU); return { eye: [p.x + 0.2, y + 6.7, p.z + 9.6], aim: [p.x + 0.05, y + 1.95, p.z + 0.2] }; };
const rnd = (i, k = 0) => { const v = Math.sin(i * 73.1 + k * 19.7 + 2.3) * 43758.5453; return v - Math.floor(v); };

function wood(T, base) {   /* planks with their grain, once for all the boxes */
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 256, 128);
  for (let r = 0; r < 4; r++) { g.fillStyle = `rgba(${r % 2 ? '60,34,14' : '214,160,98'},.13)`; g.fillRect(0, r * 32, 256, 32); for (let k = 0; k < 12; k++) { const y = r * 32 + 3 + rnd(k, r) * 26, x = rnd(k, r + 7) * 200; g.strokeStyle = 'rgba(56,30,12,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 40, y + 5 * (rnd(k, r + 3) - 0.5), x + 90, y); g.stroke(); } g.fillStyle = 'rgba(30,14,4,.6)'; g.fillRect(0, r * 32, 256, 2); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
function letterTex(T, ch) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '800 104px "Frank Ruhl Libre", "David Libre", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,226,170,.6)'; g.fillText(ch, 66, 70); g.fillStyle = '#2C1606'; g.fillText(ch, 64, 68); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }

export function kupotBoxes(A, S, KU, Y) {
  const T = A.T, P = boxPlace(KU), G = new T.Group(); G.position.set(P.x, Y, P.z); A.G.add(G);
  const std = (o) => new T.MeshStandardMaterial(o), mW = std({ map: wood(T, '#8E5E32'), roughness: 0.8 }), mIn = std({ color: '#4A2C14', roughness: 1 }), mB = std({ color: '#C08A3A', roughness: 0.38, metalness: 0.8 }), mS = std({ color: '#D5DAE2', roughness: 0.32, metalness: 0.75 }), mBed = std({ color: '#8D949E', roughness: 0.6, metalness: 0.5 });
  const glow = new T.MeshBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0.9 }), line = new T.MeshBasicMaterial({ color: '#E8452E' }), linen = std({ color: '#F2EAD8', roughness: 0.95, side: T.DoubleSide });
  const bx = (p, m, w, h, d, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const coinG = new T.CylinderGeometry(0.075, 0.075, 0.022, 12), M4 = new T.Object3D();
  const make = (q, x, z, letter) => {
    const g = new T.Group(); g.position.set(x, 0, z); G.add(g); const t = 0.09;
    for (const s of [-1, 1]) { bx(g, mW, q.w, q.h, t, 0, q.h / 2 + 0.06, s * (q.d - t) / 2); bx(g, mW, t, q.h, q.d - t, s * (q.w - t) / 2, q.h / 2 + 0.06, 0); }
    bx(g, mIn, q.w - t, 0.06, q.d - t, 0, 0.12, 0); for (const u of [-0.33, 0.33]) { bx(g, mB, q.w * 0.075, q.h + 0.02, 0.03, u * q.w, q.h / 2 + 0.06, q.d / 2 + 0.012); for (const v of [0.18, 0.5, 0.82]) { const n = new T.Mesh(new T.SphereGeometry(0.026, 8, 6), mB); n.position.set(u * q.w, q.h * v + 0.06, q.d / 2 + 0.034); g.add(n); } }
    for (const s of [-1, 1]) bx(g, mB, q.w + 0.03, 0.05, 0.05, 0, q.h + 0.06, s * (q.d / 2 - 0.02)); for (const s of [-1, 1]) bx(g, mB, 0.05, 0.05, q.d, s * (q.w / 2 - 0.01), q.h + 0.06, 0);
    // the silver: a bed that rises, and coins heaped over it
    const heap = new T.Group(), n = letter ? 70 : 150, bed = new T.Mesh(new T.BoxGeometry(q.w - 0.2, 0.5, q.d - 0.2), mBed), im = new T.InstancedMesh(coinG, mS, n); bed.position.y = -0.27; heap.add(bed, im); g.add(heap);
    for (let i = 0; i < n; i++) { const u = rnd(i, 1) * 2 - 1, v = rnd(i, 2) * 2 - 1, r = Math.max(Math.abs(u), Math.abs(v)); M4.position.set(u * (q.w / 2 - 0.2), 0.02 + (1 - r) * (letter ? 0.12 : 0.24) * (0.6 + 0.6 * rnd(i, 3)), v * (q.d / 2 - 0.2)); M4.rotation.set(0.9 * (rnd(i, 4) - 0.5), 0, 0.9 * (rnd(i, 5) - 0.5)); M4.updateMatrix(); im.setMatrixAt(i, M4.matrix); } im.castShadow = true; im.frustumCulled = false;
    const ring = new T.Group(); for (const s of [-1, 1]) { const a = new T.Mesh(new T.BoxGeometry(q.w + 0.16, 0.07, 0.07), glow), b = new T.Mesh(new T.BoxGeometry(0.07, 0.07, q.d + 0.16), glow); a.position.set(0, q.h + 0.12, s * (q.d / 2 + 0.05)); b.position.set(s * (q.w / 2 + 0.05), q.h + 0.12, 0); ring.add(a, b); } g.add(ring);
    let mark = null, cl = null;
    if (letter) { const L = new T.Mesh(new T.PlaneGeometry(q.h * 0.72, q.h * 0.72), new T.MeshBasicMaterial({ map: letterTex(T, letter), transparent: true })); L.position.set(0, q.h / 2 + 0.05, q.d / 2 + 0.05); g.add(L);
      mark = new T.Group(); const a = new T.Mesh(new T.BoxGeometry(q.w - 0.19, 0.035, 0.02), line), b = a.clone(); a.position.z = -(q.d / 2 - 0.1); b.position.z = q.d / 2 - 0.1; mark.add(a, b); for (const s of [-1, 1]) { const e = new T.Mesh(new T.BoxGeometry(0.02, 0.035, q.d - 0.19), line); e.position.x = s * (q.w / 2 - 0.1); mark.add(e); } mark.position.y = q.h - 0.02; g.add(mark); }
    else { cl = new T.Group(); const top = new T.Mesh(new T.BoxGeometry(q.w + 0.2, 0.04, q.d + 0.2), linen); top.position.y = q.h + 0.16; cl.add(top); for (let i = 0; i < 9; i++) { const f = new T.Mesh(new T.CylinderGeometry(0.115, 0.14, 0.52 + 0.12 * rnd(i, 6), 7, 1, true), linen); f.scale.z = 0.35; f.position.set(-q.w / 2 - 0.02 + i * (q.w + 0.04) / 8, q.h - 0.1, q.d / 2 + 0.1); f.castShadow = true; cl.add(f); } top.castShadow = true; g.add(cl); }
    return { g, heap, ring, mark, cl, q, x, z, u: -1 };
  };
  const bigs = [0, 1, 2].map((b) => make(BIG, (b - 1) * 3.15, -1.75, null)), smalls = [0, 1, 2].map((k) => make(SMALL, (k - 1) * 2.05, 1.75, 'אבג'[k]));
  const set = (o, u) => { if (o.u < 0) o.u = u; o.u += (u - o.u) * 0.16; o.heap.visible = o.u > 0.02; o.heap.position.y = 0.2 + (o.q.h - 0.26) * o.u; };
  const hand = new T.Group(); for (let i = 0; i < 9; i++) { const c = new T.Mesh(coinG, mS); c.position.set(0.15 * Math.cos(i * 2.4), 0.03 * (i % 3), 0.15 * Math.sin(i * 2.4)); c.rotation.x = 0.4 * Math.sin(i * 3); hand.add(c); } A.G.add(hand);
  const drops = [0, 1, 2, 3, 4, 5].map((i) => { const c = new T.Mesh(coinG, mS); c.rotation.set(i, 0, i * 2); A.G.add(c); return c; }), roll = [0, 1, 2, 3, 4].map((i) => { const c = new T.Mesh(coinG, mS); c.scale.setScalar(1.7); c.position.set(P.x - 1.6 + i * 0.8, Y + 0.05, P.z + 3 + 0.25 * (i % 2)); A.G.add(c); return c; });
  const top = (o, dy = 0.1) => A.scr(P.x + o.x, Y + o.q.h * 0.6 + dy, P.z + o.z + o.q.d * 0.3);
  A.box9 = { big: (b) => top(bigs[b]), small: (k) => top(smalls[k]), roll: (i) => A.scr(roll[i].position.x, Y + 0.1, roll[i].position.z) };
  const k = S.k, H = S.boxH = hands(T, k); let t = 0, c = 0; const v = new T.Vector3();
  return (dt, D) => {
    const on = D.mode === 'truma' && (D.phase === 'pick' || D.phase === 'fill' || D.phase === 'rsg' || D.done && D.ki > 0); G.visible = on; hand.visible = false; for (const q of drops) q.visible = false; roll.forEach((q, i) => { q.visible = on && i < D.floor; }); if (!on) return false; k.userData.dmutReach = () => (H.on && H.R.lengthSq() > 0 ? H : null);
    t += dt; const bg = D.bigs(), fill = D.phase === 'fill', dip = fill && A.has('scoop') && D.lvl < 1, pul = 0.75 + 0.25 * Math.sin(t * 5);
    bigs.forEach((o, b) => { set(o, 0.62 + 0.36 * Math.max(0, bg[b] - (D.src === b && fill ? D.lvl / 3 : 0))); o.ring.visible = D.src === b; o.cl.visible = !!D.covered[b]; });   /* (never bare wood: what is left for the other terumot is in it) */
    smalls.forEach((o, i) => { const u = i < D.ki ? 1 : i === D.ki && fill ? D.lvl : 0; set(o, u); o.ring.visible = i === D.ki && !D.done; o.mark.visible = i === D.ki && fill; o.mark.children.forEach((q) => { q.scale.y = D.lvl >= 0.97 ? 2.2 : 1; }); }); glow.opacity = pul; line.color.set(fill && D.lvl >= 0.97 ? '#7CE05A' : '#E8452E');
    const B = bigs[D.src == null ? 1 : D.src], s = smalls[Math.min(2, D.ki)]; if (dip) c = (c + dt * 0.62) % 1; else if (c > 0) c = c > 0.5 ? Math.min(1, c + dt) % 1 : 0;
    // he stands between the rows, beside the great box he takes from; half the time he is bent over it, half he pours
    const pour = c > 0.5, px = P.x + (B.x + s.x) / 2, tx = Math.max(P.x - 2.6, Math.min(P.x + 2.6, px)), hx = pour ? P.x + s.x : P.x + B.x, hz = pour ? P.z + s.z - 0.1 : P.z + B.z + 0.25; go(k, tx + 0.001, P.z - 0.1, 0, dt, 'idle', 4.5); k.position.y = Y;
    let yaw = fill ? Math.atan2(hx - k.position.x, hz - k.position.z) : 0, e = yaw - k.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); k.rotation.y += e * Math.min(1, dt * 9);
    const f = (c % 0.5) / 0.5, low = Math.sin(f * Math.PI); H.on = fill; H.palm = true; const r = Math.min(1.35, Math.hypot(hx - k.position.x, hz - k.position.z)), a = k.rotation.y; v.set(k.position.x + Math.sin(a) * r, Y + 1.95 - (pour ? 0.35 : 0.75) * low * (dip || c ? 1 : 0), k.position.z + Math.cos(a) * r); H.R.set(v.x - 0.17 * Math.cos(a), v.y, v.z + 0.17 * Math.sin(a)); H.L.set(v.x + 0.17 * Math.cos(a), v.y, v.z - 0.17 * Math.sin(a));
    hand.visible = c > 0.28 && c < 0.8; hand.position.set(v.x, v.y + 0.1, v.z); if (c > 0.66 && c < 0.98) drops.forEach((q, i) => { const w = (c - 0.66) / 0.32 * 1.5 - i * 0.09; q.visible = w > 0 && w < 1; q.position.set(v.x + (hx - v.x) * w + 0.08 * Math.sin(i * 2.4), v.y - w * (v.y - Y - s.q.h * (0.3 + 0.7 * D.lvl)), v.z + (hz + 0.1 - v.z) * w + 0.08 * Math.cos(i * 2.4)); });
    return true;
  };
}
