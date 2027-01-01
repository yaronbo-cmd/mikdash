/* ── the hands of "together" (25.12) ── h163/yad163.js — the keys pass from hand to hand, the marble slab is lifted by a man:
 *   chilufaMen   the leaving watch's head holds the keys out, the entering one takes them (they stood 18 amot apart, out of the picture)
 *   tavlaMan     he kneels by the slab of the House of the Hearth, both hands on its ring; then the keys are in his hands (Middot 1:9)
 *   ?gova=0: as before ── */
import { FL, kohenMesh } from '../h161/kit161.js';
import { hands, at, go } from '../h159/yad159.js';
import { kliMesh } from '../dmuyot/kelim.js';
import { logMesh10 } from '../olam/tnu-even.js';
import { share } from '../olam/tnu-ezrach.js';

export const CHELKICAM = (Z) => ({ eye: [Z.x, FL + 9.4, Z.z - 9.8], aim: [Z.x, FL + 1, Z.z + 1.5] });
export const CHILCAM = (C) => ({ eye: [C.out.x + 8.4, FL + 11, 3.2], aim: [C.out.x, FL + 8.4, 0] });
/** a small round plaque of clay with the child's sign, on a cord */
function plaque9(T, sym) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#E8D3A8'; g.fillRect(0, 0, 128, 128); g.font = '78px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3A2410'; g.fillText(sym, 64, 70);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const G = new T.Group(), rim = new T.MeshStandardMaterial({ color: '#B98A4A', roughness: 0.9 }), face = new T.MeshStandardMaterial({ map: tx, roughness: 0.9 });
  const d = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.05, 28), [rim, face, face]); d.rotation.set(Math.PI / 2, Math.PI / 2, 0); d.position.y = -0.42; const cord = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.24, 6), rim); cord.position.y = -0.12; G.add(d, cord); G.traverse((o) => { o.castShadow = true; }); return G;
}
export function chilufaMen(A, S, C, gy) {
  const T = A.T, a = S.out, b = S.in, x = C.out.x, H = hands(T, a), I = hands(T, b), key = kliMesh('45-mafteach-v3', { len: 0.8, metal: 1 }), v = new T.Vector3(), w = new T.Vector3(), HK = new T.Vector3(x + 0.95, gy(x, 0) + 2.75, 0); A.G.add(key);
  a.position.set(x, gy(x, 1.35), 1.35); b.position.set(x, gy(x, -1.35), -1.35); a.rotation.y = Math.PI; b.rotation.y = 0; let t = 0, u = 0, m = 0, pl = null;
  /* (bodkim 21: a real chain with its hook hangs beside them; "it is on the hook" was written while the key was still in his hand) */
  const iron = new T.MeshStandardMaterial({ color: '#6A5A44', roughness: 0.45, metalness: 0.75 }), ch = new T.Group(); ch.position.copy(HK); A.G.add(ch); ch.visible = false;
  { const l = new T.TorusGeometry(0.075, 0.02, 8, 16); for (let i = 0; i < 60; i++) { const q = new T.Mesh(l, iron); q.position.y = 0.36 + i * 0.125; q.scale.y = 1.35; if (i % 2) q.rotation.y = Math.PI / 2; ch.add(q); } const h = new T.Mesh(new T.TorusGeometry(0.14, 0.032, 10, 24, Math.PI * 1.45), iron); h.rotation.z = Math.PI * 0.78; h.position.y = 0.04; const s = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.2, 8), iron); s.position.y = 0.24; ch.add(h, s); ch.traverse((o) => { o.castShadow = true; }); }
  S.hook9 = () => A.scr(ch.position.x, ch.position.y, ch.position.z); S.key9 = () => A.scr(key.position.x, key.position.y, key.position.z);
  return (dt, D) => {
    t += dt; a.userData.dmutAct = b.userData.dmutAct = 'idle'; u += ((D.phase === 'catch' ? 0 : 1) - u) * Math.min(1, dt * 3); const s = 0.12 * Math.sin(t * 1.6) * (1 - u), hung = !!D.done;
    ch.visible = D.phase === 'chain' || hung; ch.position.z = HK.z + (D.hookAt == null || hung ? 0 : (D.hookAt - 0.5) * 1.6);
    if (S.pl9 && !pl) { pl = plaque9(T, S.pl9); A.G.add(pl); }
    let near = 0; const f = D.phase === 'chain' ? S.drag9 : null; if (f) { const h = S.hook9(), k = S.key0 || (S.key0 = S.key9()); if (h && k) near = Math.max(0, Math.min(1, 1 - Math.hypot(f.x - h.x, f.y - h.y) / Math.max(60, Math.hypot(k.x - h.x, k.y - h.y)))); }
    m += ((hung ? 1 : near) - m) * Math.min(1, dt * 7);
    at(a, H.R, 0.85 - 0.3 * u, 0.12 + s, 2.15 - 0.3 * u); at(a, H.L, 0.55, -0.3, 1.75 + (D.phase === 'bless' ? 0.9 : 0)); if (D.phase === 'bless') at(a, H.R, 0.55, 0.3, 2.65);
    at(b, I.R, 0.85 - 0.2 * u, 0.2, 1.9); at(b, I.L, 0.85 - 0.2 * u, -0.2, 1.9 + s); at(a, v, 1.0, 0.12 + s, 2.1); key.position.copy(v); at(b, v, 0.72, 0, 1.98); key.position.lerp(v, u);
    w.set(ch.position.x, ch.position.y - 0.42, ch.position.z); key.position.lerp(w, m); if (m > 0.01 && !hung) { v.copy(key.position); v.y += 0.1; I.L.lerp(v, m); I.R.lerp(v, m * 0.5); }
    b.rotation.y = 0.75 * m; key.rotation.set(0.25 * (1 - u), Math.PI / 2 * u, 0); key.rotation.z = -Math.PI / 2 * m;
    if (pl) { pl.position.copy(key.position); pl.position.y += 0.02; pl.rotation.z = 0.12 * Math.sin(t * 2.1); }
  };
}

/** the shelf of handing over: near enough to see two men and what lies between them */
export const MADCAM = (p) => { const c = p.cam.eye, dx = c[0] - p.x, dz = c[2] - p.z, L = Math.hypot(dx, dz) || 1; return { eye: [p.x + dx / L * 15.5, p.y + 8.4, p.z + dz / L * 15.5], aim: [p.x, p.y + 0.7, p.z] }; };
export function madafMen(A, S, p, kind) {
  const T = A.T, me = S.me, he = S.partner, M = hands(T, me), P = hands(T, he), n = kind === 'etzim' ? 3 : kind === 'evarim' ? 2 : 1, it = [], v = new T.Vector3(), top = p.y + 1.17; let ho = 0, t = 0;
  for (let i = 0; i < Math.max(n, 1); i++) { const g = kind === 'etzim' ? logMesh10(1.25, 0.17, ['#7A5A3C', '#856446', '#6E5038'][i], i + 2) : kind === 'evarim' ? share(i) : kliMesh(kind === 'mizrak' ? '42-mizrak-v3' : '43-machta-v3', { len: 0.95, metal: 1 }); A.G.add(g); g.visible = false; it.push(g); }
  const Y0 = kind === 'etzim' ? 0.18 : kind === 'evarim' ? 0.26 : 0.02;
  return (dt, D) => {
    t += dt; const hand = D.phase === 'hand0' || (D.done && D.lv > 1); ho += ((hand ? 1 : 0) - ho) * Math.min(1, dt * 2.5);
    const good = D.prepKind === 'pick' ? D.shelf.filter((i) => D.pile[i].q === 'good').length : D.prepKind === 'order' ? Math.ceil(D.placed.length / 3) : D.level > 0.02 ? 1 : 0, sd = hand ? 1.15 : 1.75;
    go(he, p.x - sd, p.z + (hand ? 1.35 : 0.75), hand ? Math.PI / 2 : 1.75, dt, 'idle', 3); go(me, p.x + sd, p.z + (hand ? 1.35 : 0.75), hand ? -Math.PI / 2 : -1.75, dt, 'idle', 3); he.position.y = me.position.y = p.y;
    M.on = hand || D.phase === 'prep'; P.on = hand || D.taken > 0;
    if (!hand) { const b = Math.max(0, good - 1); M.R.set(p.x + 0.5 * (b - 1) + 0.35, top + 0.3, p.z + 0.2); M.L.set(p.x + 0.5 * (b - 1) + 0.75, top + 0.3, p.z + 0.2); at(he, P.R, 0.55, 0.32, 1.95); at(he, P.L, 0.55, -0.32, 1.95); }
    it.forEach((g, i) => {
      if (hand) { g.visible = i === 0; return; }
      const lay = D.phase === 'prep' || D.phase === 'shelf' || D.done; g.visible = lay && i < good; if (!g.visible) return;
      if (i < D.taken) { at(he, v, 0.5, 0, 1.98 + 0.26 * i); g.position.lerp(v, Math.min(1, dt * 6)); g.rotation.y = he.rotation.y; } else { g.position.set(p.x + (n === 1 ? 0 : (i - (n - 1) / 2) * (kind === 'etzim' ? 0.42 : 1.0)), top + Y0, p.z); g.rotation.y = kind === 'etzim' ? Math.PI / 2 - 0.12 + 0.1 * i : 0; }
    });
    if (hand) {   /* from his two hands to the two hands of the other */
      const u = S.snap ? 1 - Math.max(0, S.snap.t) / 0.45 : 0, g = it[0], y = 2.0 + 0.04 * Math.sin(t * 1.8), take = D.lv === 3 && D.chainSide && D.chainSide() === 'take', k = take ? 1 - u : u, reach = D.hand && D.hand.open ? 1 : 0.55;
      v.set(p.x + 0.42 - 0.84 * k, p.y + y, p.z + 1.35); g.position.lerp(v, Math.min(1, dt * 12)); g.rotation.y = Math.PI / 2;
      M.R.set(p.x + 0.42 - 0.3 * u, p.y + y - 0.05, p.z + 1.1); M.L.set(p.x + 0.42 - 0.3 * u, p.y + y - 0.05, p.z + 1.6); P.R.set(p.x - 1.15 + 0.85 * reach, p.y + y - 0.08, p.z + 1.6); P.L.set(p.x - 1.15 + 0.85 * reach, p.y + y - 0.08, p.z + 1.1);
    }
  };
}

export const TAVCAM = (V, g) => ({ eye: [V.x + 5.2, g + 4.6, V.z + 5.2], aim: [V.x - 0.5, g + 1.9, V.z - 0.2] });
export function tavlaMan(A, S, V, g) {
  const T = A.T, k = kohenMesh(A), H = hands(T, k), key = kliMesh('45-mafteach-v3', { len: 0.7, metal: 1 }), X0 = V.x - 1.5; k.position.set(X0, g, V.z); k.rotation.y = Math.PI / 2; A.G.add(key); key.visible = false; let t = 0;
  return (dt, D) => {
    t += dt; const up = D.phase === 'lift'; go(k, X0, V.z, Math.PI / 2, dt, up ? 'kneel' : 'idle'); k.position.y = g; H.on = true; key.visible = !up;
    if (up) { const th = 1.75 * Math.min(0.55, D.lift || 0), x = V.x + 0.53 - 1.0 * Math.cos(th), y = g + 0.1 + 1.0 * Math.sin(th); H.R.set(x, y, V.z + 0.3); H.L.set(x, y, V.z - 0.3); return; }   /* (his hands go up with the slab's near edge) */
    at(k, H.R, 0.62, 0.16, 2.0 + 0.03 * Math.sin(t * 1.7)); at(k, H.L, 0.6, -0.2, 1.85); at(k, key.position, 0.66, 0, 1.98); key.rotation.set(0, 0, 0.4 * Math.sin(t * 1.3));
  };
}
