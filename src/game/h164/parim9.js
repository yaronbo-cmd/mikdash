// ── yaron 25.12.2026 ("the wheel with the bulls: see that it is not the grey version") ── the watches' table of Sukkah 5:6 in the chamber of Gazit:
// one round table of cedar on a turned foot, twenty four ivory tablets that carry the watches' names and grooves, and small painted figures of the
// day's bulls, rams, goat and lambs, taken from the game's own animals. The kohen beside it lays his hand on the tablet that is played.
import { createDmut } from '../dmuyot/index.js';
import { go, hands } from '../h159/yad159.js';
import { FL } from './kit164.js';
import { MISHMAROT } from './m-shana.js';

const R0 = 3.45, RT = 2.92, RF = 2.1, YT = 1.5, N = 24;
const ang = (i) => -Math.PI / 2 + (i * Math.PI * 2) / N;

/** the rest pose of one of the game's animals as a still mesh, h amot high, instanced n times (nothing is drawn till it is loaded) */
function stillHerd(T, id, h, n, G) {
  const F = createDmut(id, { height: h, visible: true, blob: false }), out = { m: null }, v = new T.Vector3(); let tries = 0;
  out.tick = () => {
    if (out.m || tries > 900) return; tries++; F.update(0.001); if (!F.loaded) return; F.root.updateMatrixWorld(true);
    F.root.traverse((o) => {
      if (!o.isMesh || out.m) return; const src = o.geometry, P = src.attributes.position, q = src.clone(), A = new Float32Array(P.count * 3);
      for (let i = 0; i < P.count; i++) { if (o.isSkinnedMesh) o.getVertexPosition(i, v); else v.fromBufferAttribute(P, i); v.applyMatrix4(o.matrixWorld); v.toArray(A, i * 3); }
      for (const k of ['skinIndex', 'skinWeight', 'normal', 'tangent']) q.deleteAttribute(k); q.morphAttributes = {}; q.setAttribute('position', new T.BufferAttribute(A, 3)); q.computeVertexNormals();
      const m = new T.MeshStandardMaterial({ map: (Array.isArray(o.material) ? o.material[0] : o.material).map || null, roughness: 0.55 }); out.m = new T.InstancedMesh(q, m, n); out.m.count = 0; out.m.castShadow = true; out.m.frustumCulled = false; G.add(out.m);
    });
  };
  return out;
}

function tabletTex(T) {
  const c = document.createElement('canvas'); c.width = 192; c.height = 160; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  return { t, paint(name, grooves, line) {
    const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 192, 160); q.addColorStop(0, '#F3EAD2'); q.addColorStop(1, '#DCCDA8'); g.fillStyle = q; g.fillRect(0, 0, 192, 160); g.strokeStyle = line || '#A8905E'; g.lineWidth = line ? 13 : 5; g.strokeRect(5, 5, 182, 150);
    g.fillStyle = '#3A2A14'; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; let px = 78; do { g.font = `700 ${px}px "Frank Ruhl Libre", "David Libre", serif`; px -= 2; } while (g.measureText(name).width > 170 && px > 20); g.fillText(name, 96, 64);
    g.strokeStyle = '#6A4A22'; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < grooves; i++) { g.beginPath(); g.moveTo(96 + (i - (grooves - 1) / 2) * 20, 116); g.lineTo(96 + (i - (grooves - 1) / 2) * 20, 138); g.stroke(); } t.needsUpdate = true;
  } };
}

export const PARCAM = (P) => (typeof innerHeight === 'number' && innerHeight < 480 ? { eye: [P.x, FL + 12.1, P.z + 8.0], aim: [P.x, FL + 1.5, P.z - 0.62] } : { eye: [P.x, FL + 9.9, P.z + 6.9], aim: [P.x, FL + 1.5, P.z - 0.62] });

export function parimTable(A, S, P) {
  const T = A.T, G = new T.Group(), Y = FL + YT; G.position.set(P.x, 0, P.z); A.G.add(G);
  const mat = (c, r = 0.62) => new T.MeshStandardMaterial({ color: c, roughness: r }), W = [mat('#C48A52'), mat('#B27B46'), mat('#D09A62')], dark = mat('#8A5530', 0.55), add = (g, m, y, shade = true) => { const o = new T.Mesh(g, m); o.position.y = y; o.castShadow = shade; o.receiveShadow = true; G.add(o); return o; };
  // the board: planks cut to a round, their run seen, a darker rim turned round them
  for (let i = 0; i < 9; i++) { const w = (2 * R0) / 9, x0 = -R0 + i * w, x1 = x0 + w - 0.018, sh = new T.Shape(), z = (x) => Math.sqrt(Math.max(0, R0 * R0 - x * x)), n = 6; sh.moveTo(x0, -z(x0)); for (let k = 1; k <= n; k++) { const x = x0 + (x1 - x0) * (k / n); sh.lineTo(x, -z(x)); } for (let k = n; k >= 0; k--) { const x = x0 + (x1 - x0) * (k / n); sh.lineTo(x, z(x)); } const g = new T.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }); g.rotateX(Math.PI / 2); add(g, W[i % 3], Y); }
  add(new T.TorusGeometry(R0, 0.085, 10, 72).rotateX(Math.PI / 2), dark, Y - 0.05); add(new T.TorusGeometry(RT - 0.46, 0.018, 6, 72).rotateX(Math.PI / 2), mat('#D9B25A', 0.4), Y + 0.004, false);
  add(new T.LatheGeometry([[0.95, 0], [0.95, 0.14], [0.5, 0.26], [0.34, 0.5], [0.46, 0.8], [0.3, 1.05], [0.62, 1.3], [1.3, 1.38]].map((p) => new T.Vector2(...p)), 28), dark, FL);
  const box = new T.BoxGeometry(0.75, 0.09, 0.62), side = mat('#D8C8A0'), tabs = [];
  for (let i = 0; i < N; i++) { const x = tabletTex(T), top = new T.MeshStandardMaterial({ map: x.t, roughness: 0.5, emissive: '#FFC850', emissiveIntensity: 0 }), m = new T.Mesh(box, [side, side, top, side, side, side]); m.position.set(RT * Math.cos(ang(i)), Y + 0.06, RT * Math.sin(ang(i))); m.rotation.x = 0.1; m.castShadow = true; G.add(m); tabs.push({ m, x, top, key: '' }); }
  const flag = new T.Group(); { const p = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.9, 8), dark); p.position.y = 0.45; const c = new T.Mesh(new T.PlaneGeometry(0.42, 0.26, 6, 1), new T.MeshStandardMaterial({ color: '#B0242E', roughness: 0.9, side: T.DoubleSide })); c.position.set(0.21, 0.75, 0); flag.add(p, c); flag.visible = false; G.add(flag); }
  const H9 = { bull: stillHerd(T, 'par', 0.46, 14, G), ram: stillHerd(T, 'keves', 0.4, 2, G), goat: stillHerd(T, 'sair', 0.36, 2, G), lamb: stillHerd(T, 'keves', 0.3, 15, G) }, POS = { bull: [], ram: [], goat: [], lamb: [] };
  const o = new T.Object3D(), k = S.k, H = hands(T, k); let hand = -1;
  A.tab3 = { at: (i) => A.scr(P.x + RT * Math.cos(ang(i)), Y + 0.1, P.z + RT * Math.sin(ang(i))), c: () => A.scr(P.x, Y, P.z),
    sector(f) { const p = A.onPlane(f.x, f.y, { x: P.x, y: Y, z: P.z }); if (!p) return -1; let a = Math.atan2(p.z - P.z, p.x - P.x) + Math.PI / 2; if (a < 0) a += Math.PI * 2; return Math.round(a / (Math.PI * 2 / N)) % N; } };
  return (dt, D) => {
    const y = D.plan ? D.yesterday() : [], show = D.lv < 3, off = D.phase === 'pais' || D.phase === 'one', want = { bull: [], ram: [], goat: [], lamb: [] };
    tabs.forEach((t, i) => {
      const mine = i === D.mine, pin = D.pair.includes(i), key = `${D.grooves[i]}|${mine}|${pin}`; if (t.key !== key) { t.key = key; t.x.paint(MISHMAROT[i], D.grooves[i], mine ? '#C8860A' : pin ? '#2A6AC8' : null); }
      const glow = D.phase === 'lambs' && D.lambAt() === i, old = show && y.includes(i) && D.phase === 'start', up = S.raise && S.raise.i === i && A.t - S.raise.t < 2.4; t.top.emissiveIntensity = glow ? 0.45 + 0.15 * Math.sin(A.t * 6) : 0; t.top.color.set(old ? '#B9A476' : '#FFFFFF'); t.m.rotation.x = 0.1 + (up ? 0.25 * Math.abs(Math.sin(A.t * 7)) : 0); t.m.position.y = Y + 0.06 + (up ? 0.12 * Math.abs(Math.sin(A.t * 7)) : 0);
      const b = D.board ? D.board[i] : null; if (!b || off) return; const ks = [...Array(b.bull).fill('bull'), ...Array(b.ram).fill('ram'), ...Array(b.goat).fill('goat'), ...Array(b.lamb).fill('lamb')], a = ang(i); ks.forEach((q, j) => { const r = RF - (j > 1 ? 0.55 : 0), s = ((j % 2) - (Math.min(ks.length, 2) - 1) / 2) * 0.3; want[q].push([r * Math.cos(a) - s * Math.sin(a), r * Math.sin(a) + s * Math.cos(a), -a + Math.PI / 2]); });
    });
    if (D.phase === 'sow') D.plan.singles.slice(D.k).forEach((q, j) => { want[q].push([(j % 5 - 2) * 0.46, (Math.floor(j / 5) - 1) * 0.55, Math.PI / 2]); });
    if (D.phase === 'lambs') for (let j = 0; j < D.pile; j++) want.lamb.push([(j % 5 - 2) * 0.36, (Math.floor(j / 5) - 1) * 0.42, Math.PI / 2]);
    if (D.phase === 'one') want.bull.push([0, 0, Math.PI / 2]);
    for (const q in H9) { H9[q].tick(); const m = H9[q].m; if (!m) continue; const w = want[q], n = Math.min(w.length, m.instanceMatrix.count); m.count = n; for (let j = 0; j < n; j++) { const c = POS[q][j] || (POS[q][j] = [...w[j], 0]), d = Math.hypot(w[j][0] - c[0], w[j][1] - c[1]), e = Math.min(1, dt * 7); c[0] += (w[j][0] - c[0]) * e; c[1] += (w[j][1] - c[1]) * e; c[2] = w[j][2]; o.position.set(c[0], Y + 0.01 + Math.min(0.35, d * 0.5), c[1]); o.rotation.y = c[2]; o.updateMatrix(); m.setMatrixAt(j, o.matrix); } m.instanceMatrix.needsUpdate = true; }
    flag.visible = D.mine != null; if (flag.visible) { const a = ang(D.mine), r = RT + 0.36; flag.position.set(r * Math.cos(a), Y, r * Math.sin(a)); flag.rotation.y = 0.12 * Math.sin(A.t * 1.3); }
    // he goes round the table with the played tablet, and lays his hand on it
    const cur = D.phase === 'sow' ? D.cur : D.phase === 'lambs' ? D.lambAt() : -1; if (cur >= 0 && cur < N) hand = cur; const a = hand >= 0 ? ang(hand) : -Math.PI * 0.62, r = R0 + 0.62, ca = Math.atan2(k.position.z - P.z, k.position.x - P.x), wd = Math.atan2(Math.sin(a - ca), Math.cos(a - ca)), na = Math.abs(wd) > 0.3 ? ca + Math.sign(wd) * 0.3 : a, x = P.x + r * Math.cos(na), z = P.z + r * Math.sin(na); /* (bodkim 20: round the table, never through it) */ go(k, x, z, Math.atan2(-Math.cos(a), -Math.sin(a)), dt, 'idle', 5.5); k.position.y = FL; const near = Math.abs(wd) < 0.3 && Math.hypot(k.position.x - x, k.position.z - z) < 0.5; H.on = near; H.palm = true;
    if (near) { const hx = P.x + (RT + 0.1) * Math.cos(a), hz = P.z + (RT + 0.1) * Math.sin(a), sx = -Math.sin(a), sz = Math.cos(a), dn = hand >= 0 ? 0.13 + 0.05 * Math.abs(Math.sin(A.t * 3)) : 0.1; H.R.set(hx - sx * 0.3, Y + dn, hz - sz * 0.3); H.L.set(hx + sx * 0.3, Y + 0.1, hz + sz * 0.3); }
  };
}
