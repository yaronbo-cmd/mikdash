/* ── tzevet-10 (24.12.2026) ── olam/tnu-chizuk.js — WHAT HOLDS IT UP (agent 1, 01-kelim.md, R48 and R50): stays to stakes, braces, levels and
 * ladders for the cranes and platforms that stood on bare posts. Every piece is one thin box between two points.
 *   const Z = chizuk(THREE, parent); Z.rod(a, b, w, 'wood' | 'dark' | 'rope') · Z.stay(from, [x, y, z]) a rope to a stake · Z.scaffold(x0, z0, x1, z1, y0, y1, step)
 * ?mnof=0 = nothing is added. */
import { MNOF } from './menof7.js';
export { MNOF };
const COL = { wood: '#8A6440', dark: '#5E4228', rope: '#B99560', iron: '#4A3A28' };
export function chizuk(T, parent) {
  const mats = {}, mat = (c) => mats[c] || (mats[c] = new T.MeshStandardMaterial({ color: COL[c] || c, roughness: 0.95 })), up = new T.Vector3(0, 1, 0), geo = new T.BoxGeometry(1, 1, 1);
  const Z = {
    rod(a, b, w = 0.2, c = 'wood') {
      const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length() || 0.01, m = new T.Mesh(geo, mat(c));
      m.scale.set(w, L, w); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); m.quaternion.setFromUnitVectors(up, d.multiplyScalar(1 / L)); m.castShadow = c !== 'rope'; m.userData.kli = c === 'rope'; parent.add(m); return m;
    },
    /** a stay rope to a stake that leans away from the pull */
    stay(from, foot, w = 0.12) {
      const dx = foot[0] - from[0], dz = foot[2] - from[2], l = Math.hypot(dx, dz) || 1;
      Z.rod([foot[0] - dx / l * 0.3, foot[1] - 0.6, foot[2] - dz / l * 0.3], [foot[0] + dx / l * 0.5, foot[1] + 1.5, foot[2] + dz / l * 0.5], 0.34, 'dark'); return Z.rod(from, [foot[0] + dx / l * 0.25, foot[1] + 0.8, foot[2] + dz / l * 0.25], w, 'rope');
    },
    /** levels with rails, a slanting brace on each side of every level, and a ladder from floor to floor (the four posts are the caller's) */
    scaffold(x0, z0, x1, z1, y0, y1, step = 6) {
      const n = Math.max(1, Math.round((y1 - y0) / step)), h = (y1 - y0) / n;
      for (let i = 0; i < n; i++) {
        const a = y0 + i * h, b = a + h, f = i % 2;
        if (i) { for (const z of [z0, z1]) Z.rod([x0, a, z], [x1, a, z], 0.16, 'dark'); for (const x of [x0, x1]) Z.rod([x, a, z0], [x, a, z1], 0.16, 'dark'); }
        for (const z of [z0, z1]) Z.rod([f ? x1 : x0, a, z], [f ? x0 : x1, b, z], 0.12); for (const x of [x0, x1]) Z.rod([x, a, f ? z1 : z0], [x, b, f ? z0 : z1], 0.12);
      }
      Z.ladder([x1 + 0.35, y0, (z0 + z1) / 2], [x1 + 0.1, y1, (z0 + z1) / 2], [0, 1]);
    },
    ladder(a, b, side = [1, 0], w = 1.1) {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.min(40, Math.floor(L / 0.9)), s = [side[0] * w / 2, side[1] * w / 2];
      for (const q of [-1, 1]) Z.rod([a[0] + s[0] * q, a[1], a[2] + s[1] * q], [b[0] + s[0] * q, b[1], b[2] + s[1] * q], 0.12);
      for (let i = 1; i < n; i++) { const u = i / n, p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; Z.rod([p[0] - s[0], p[1], p[2] - s[1]], [p[0] + s[0], p[1], p[2] + s[1]], 0.08); }
    },
    pulley(p, r = 0.45) { const m = new T.Mesh(new T.CylinderGeometry(r, r, 0.25, 12), mat('iron')); m.rotation.z = Math.PI / 2; m.position.set(...p); parent.add(m); return m; },
  };
  return Z;
}
