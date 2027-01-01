/* ── tzevet-10 (24.12.2026) ── olam/tnu-melacha.js — the crafts' things, shaped as they are (objects 67, 68, 92, 94; they were tubes, boxes
 * and discs): the camp's forge (hearth, anvil, bellows), its saw, sack, pail, oven and lamp; the rope walk with its spoked wheel, hooks and
 * a walking man; the sling's stones; the carpenter's plane and its shavings. All of it replaces shapes at their very places: no touch moves.
 *   campItem(T, g, kind, IM) → true when it built the kind · ropeWalk(g, W, H, M, o) · slingStone(g, col, r, long) · planeBody(T, L, wood, dark) */
import { woodMat } from './tnu-props.js'; import { lump as lump10 } from './tnu-even.js';
const TAU = Math.PI * 2;
import { man } from '../dmuyot/tmuna.js';

const PI = Math.PI, rnd = (s) => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/* ───────── the camp's things (one cell = 1) ───────── */
export function campItem(T, g, kind, IM) {
  const put = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const lathe = (P, m, x, y, z, n = 22) => put(new T.LatheGeometry(P.map(([r, h]) => new T.Vector2(r, h)), n), m, x, y, z);
  const lump = (r, m, x, y, z, s = 1) => { const q = new T.IcosahedronGeometry(r, 1), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const k = 0.86 + 0.24 * rnd(s * 7 + Math.round((P.getX(i) * 31 + P.getY(i) * 57 + P.getZ(i) * 83) * 40)); P.setXYZ(i, P.getX(i) * k, P.getY(i) * k * 0.8, P.getZ(i) * k); } q.computeVertexNormals(); return put(q, m, x, y, z); };
  const bar = (pts, r, m) => put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 24, r, 8), m);
  const wood = woodMat(T, 0), dark = woodMat(T, 1);
  switch (kind) {
    case 'kur': {   // a hearth of field stones, a bed of live coals, the smith's pot in it
      for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const a = (i + row * 0.5) / 9 * PI * 2; if (row < 2 && Math.abs(Math.atan2(Math.sin(a - PI / 2), Math.cos(a - PI / 2))) < 0.3) continue; lump(0.135, IM.rough, Math.cos(a) * 0.36, 0.09 + row * 0.17, Math.sin(a) * 0.36, i + row * 9); }
      const cm = new T.MeshStandardMaterial({ color: '#2A1712', emissive: '#FF5A14', emissiveIntensity: 0.9, roughness: 1 }), cd = new T.MeshStandardMaterial({ color: '#241C18', roughness: 1 });
      for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.28, r = 0.27 * Math.sqrt(rnd(i + 50)); lump(0.055, i % 3 ? cm : cd, Math.cos(a) * r, 0.44 + 0.05 * rnd(i + 9), Math.sin(a) * r, i); }
      lathe([[0, 0], [0.08, 0], [0.12, 0.08], [0.115, 0.16], [0.13, 0.19], [0.112, 0.19], [0.095, 0.15], [0.1, 0.08], [0, 0.04]], IM.clay, 0.09, 0.46, 0); return true;
    }
    case 'sadan': {   // an oak stump bound with a hoop, the iron on it: a face, a waist, a horn
      lathe([[0, 0], [0.25, 0], [0.235, 0.1], [0.22, 0.3], [0.225, 0.42], [0.2, 0.44], [0, 0.44]], dark, 0, 0, 0, 14); const hoop = put(new T.TorusGeometry(0.226, 0.016, 6, 28), IM.dark, 0, 0.36, 0); hoop.rotation.x = PI / 2;
      const iron = new T.MeshStandardMaterial({ color: '#4C4A49', metalness: 0.65, roughness: 0.5 }), S = new T.Shape(); [[-0.2, 0], [-0.13, 0.05], [-0.09, 0.1], [-0.12, 0.14], [-0.24, 0.17], [-0.24, 0.25], [0.16, 0.25], [0.3, 0.232], [0.42, 0.205], [0.3, 0.17], [0.14, 0.14], [0.09, 0.1], [0.13, 0.05], [0.2, 0]].forEach(([x, y], i) => (i ? S.lineTo(x, y) : S.moveTo(x, y)));
      const e = new T.ExtrudeGeometry(S, { depth: 0.13, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 2 }); e.translate(0, 0, -0.065); put(e, iron, 0, 0.45, 0); return true;
    }
    case 'mapuach': {   // two boards and the pleated skin between them, a clay nozzle, on two logs
      const B = new T.Shape(); B.moveTo(0.26, 0.05); B.bezierCurveTo(0.12, 0.27, -0.24, 0.27, -0.3, 0.12); B.lineTo(-0.3, -0.12); B.bezierCurveTo(-0.24, -0.27, 0.12, -0.27, 0.26, -0.05); B.closePath();
      const board = (y, tilt) => { const e = new T.ExtrudeGeometry(B, { depth: 0.03, bevelEnabled: false }); e.rotateX(-PI / 2); const o = put(e, wood, 0, y, 0); o.rotation.z = tilt; return o; };
      board(0.12, 0); board(0.33, -0.2);
      for (let k = 0; k < 4; k++) { const u = (k + 0.5) / 4, e = new T.ExtrudeGeometry(B, { depth: 0.028, bevelEnabled: true, bevelSize: k % 2 ? 0.004 : 0.03, bevelThickness: 0.012, bevelSegments: 2 }); e.rotateX(-PI / 2); const o = put(e, IM.clay, 0, 0.155 + u * 0.17, 0); o.rotation.z = -0.19 * u; o.scale.set(0.93, 1, 0.93); }
      const n = lathe([[0.022, 0], [0.034, 0.14], [0.055, 0.26], [0.05, 0.27], [0.014, 0]], IM.dark, 0.48, 0.17, 0, 14); n.rotation.z = PI / 2;
      for (const x of [-0.2, 0.12]) { const l = put(new T.CylinderGeometry(0.055, 0.06, 0.5, 12), dark, x, 0.06, 0); l.rotation.x = PI / 2; } bar([[-0.28, 0.42, 0], [-0.38, 0.45, 0], [-0.45, 0.44, 0]], 0.022, dark); return true;
    }
    case 'masor': {   // a frame saw leaning: blade with teeth, two cheeks, the twisted cord above
      const S = new T.Shape(); S.moveTo(-0.38, 0.05); for (let i = 0; i <= 19; i++) { S.lineTo(-0.38 + i * 0.04, i % 2 ? 0.02 : -0.012); } S.lineTo(0.38, 0.06); S.closePath(); const bl = new T.ExtrudeGeometry(S, { depth: 0.008, bevelEnabled: false }); put(bl, IM.cu, 0, 0.2, 0);
      for (const s of [-1, 1]) bar([[s * 0.4, 0.1, 0], [s * 0.385, 0.38, 0], [s * 0.42, 0.68, 0]], 0.026, dark); bar([[-0.385, 0.42, 0], [0, 0.4, 0], [0.385, 0.42, 0]], 0.02, wood); bar([[-0.41, 0.64, 0], [0, 0.62, 0.01], [0.41, 0.64, 0]], 0.014, IM.cloth); return true;
    }
    case 'chavit': {   // staves with a belly, two withy hoops, water a hand under the rim
      lathe([[0, 0], [0.27, 0], [0.31, 0.16], [0.335, 0.36], [0.315, 0.58], [0.28, 0.74], [0.25, 0.74], [0.285, 0.58], [0.3, 0.5]], wood, 0, 0, 0, 20); for (const [y, r] of [[0.14, 0.315], [0.6, 0.318]]) { const h = put(new T.TorusGeometry(r, 0.018, 6, 30), IM.dark, 0, y, 0); h.rotation.x = PI / 2; }
      const w = put(new T.CircleGeometry(0.272, 24), IM.water, 0, 0.66, 0); w.rotation.x = -PI / 2; return true;
    }
    case 'menora': {   // a stand of three legs, a clay lamp with its lip, a little flame
      for (let i = 0; i < 3; i++) { const a = i * 2.094; bar([[Math.cos(a) * 0.19, 0, Math.sin(a) * 0.19], [Math.cos(a) * 0.07, 0.14, Math.sin(a) * 0.07], [0, 0.28, 0]], 0.02, dark); } put(new T.CylinderGeometry(0.022, 0.026, 0.3, 10), dark, 0, 0.4, 0); lathe([[0, 0], [0.12, 0], [0.14, 0.02], [0.02, 0.02]], dark, 0, 0.53, 0);
      const l = lathe([[0, 0], [0.06, 0], [0.09, 0.03], [0.075, 0.055], [0.03, 0.062], [0.026, 0.05], [0, 0.05]], IM.clay, 0, 0.55, 0); l.scale.set(1.25, 1, 1); const s = lump(0.026, IM.clay, 0.12, 0.588, 0); s.scale.set(1.5, 0.8, 0.9); lathe([[0, 0], [0.013, 0.014], [0.016, 0.03], [0.007, 0.065], [0, 0.085]], IM.fire, 0.14, 0.595, 0, 12); return true;
    }
    case 'tanur': {   // a clay oven, narrowing up, its mouth open above, the fire in its eye below
      lathe([[0.45, 0], [0.46, 0.12], [0.42, 0.4], [0.33, 0.66], [0.25, 0.8], [0.2, 0.8], [0.27, 0.66], [0.34, 0.4], [0.35, 0.1]], IM.clay, 0, 0, 0, 26); const eye = put(new T.CircleGeometry(0.12, 20), IM.dark, 0, 0.17, 0.452); eye.rotation.x = -0.06; const f = lathe([[0, 0], [0.05, 0.03], [0.055, 0.07], [0.02, 0.15], [0, 0.18]], IM.fire, 0, 0.08, 0.44, 12); f.scale.z = 0.3;
      const rim = put(new T.TorusGeometry(0.13, 0.022, 8, 24), IM.clay, 0, 0.17, 0.45); rim.rotation.x = -0.06; return true;
    }
    case 'dli': { lathe([[0, 0], [0.13, 0], [0.155, 0.15], [0.18, 0.31], [0.162, 0.31], [0.14, 0.15], [0, 0.03]], wood, 0, 0, 0, 16); for (const y of [0.07, 0.25]) { const h = put(new T.TorusGeometry(0.142 + y * 0.13, 0.009, 6, 24), IM.dark, 0, y, 0); h.rotation.x = PI / 2; } bar([[-0.172, 0.28, 0], [-0.15, 0.44, 0.02], [0, 0.52, 0.03], [0.15, 0.44, 0.02], [0.172, 0.28, 0]], 0.012, IM.cloth); return true; }
    case 'kad': { lathe([[0, 0], [0.09, 0], [0.17, 0.12], [0.225, 0.3], [0.2, 0.46], [0.1, 0.57], [0.075, 0.66], [0.11, 0.71], [0.09, 0.71], [0.06, 0.66], [0.07, 0.56]], IM.sid, 0, 0, 0, 26); for (const s of [-1, 1]) bar([[s * 0.085, 0.64, 0], [s * 0.19, 0.64, 0], [s * 0.22, 0.52, 0], [s * 0.19, 0.43, 0]], 0.02, IM.sid); return true; }
    case 'sak': { const q = new T.SphereGeometry(0.3, 26, 18), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 0.3, a = Math.atan2(P.getZ(i), P.getX(i)), k = 1 + 0.05 * Math.sin(a * 5 + y * 3) + (y > 0.6 ? -0.45 * (y - 0.6) : 0); P.setXYZ(i, P.getX(i) * k, Math.max(0, 0.29 + P.getY(i) * 1.02 + (y > 0.75 ? 0.05 : 0)), P.getZ(i) * k); } q.computeVertexNormals(); put(q, IM.cloth, 0, 0, 0); lathe([[0.075, 0], [0.05, 0.04], [0.09, 0.12], [0.07, 0.13], [0.03, 0.05]], IM.cloth, 0, 0.56, 0, 14); const t = put(new T.TorusGeometry(0.056, 0.013, 6, 18), IM.dark, 0, 0.6, 0); t.rotation.x = PI / 2; return true; }
    default: return false;
  }
}

/* ───────── the rope walk ───────── */
/** the yard behind (a wall with vines, trodden ground, posts with pegs that carry the finished rope) */
export function ropeYard(g, W, H) {
  const s = g.createLinearGradient(0, 0, 0, H * 0.42); s.addColorStop(0, '#9CC4DC'); s.addColorStop(1, '#F2E3C0'); g.fillStyle = s; g.fillRect(0, 0, W, H * 0.42);
  const y0 = H * 0.27, y1 = H * 0.6, rows = 7, h = (y1 - y0) / rows; g.fillStyle = '#A8966C'; g.fillRect(0, y0, W, y1 - y0 + 1); for (let r = 0; r < rows; r++) for (let i = -1; i < 15; i++) { const w = W / 13, x = (i + (r % 2) * 0.5) * w, k = rnd(r * 17 + i * 5); g.fillStyle = `hsl(${38 + k * 5},${26 + k * 8}%,${66 + k * 9 - r}%)`; g.fillRect(x, y0 + r * h, w - 1.5, h - 1.5); g.fillStyle = 'rgba(255,250,235,.35)'; g.fillRect(x, y0 + r * h, w - 1.5, 1.4); }
  g.fillStyle = '#E8DCBE'; g.fillRect(0, y0 - H * 0.018, W, H * 0.022); g.fillStyle = 'rgba(60,44,20,.25)'; g.fillRect(0, y0 + H * 0.004, W, H * 0.01);
  for (let i = 0; i < 80; i++) { const x = W * (0.02 + 0.3 * rnd(i)), y = y0 + H * 0.12 * rnd(i + 90) * (1 - rnd(i)); g.fillStyle = ['#5E7F3A', '#6E9244', '#4A6A30'][i % 3]; g.beginPath(); g.ellipse(x, y, W * 0.009, W * 0.006, rnd(i + 7) * 3, 0, 7); g.fill(); }
  const f = g.createLinearGradient(0, y1, 0, H); f.addColorStop(0, '#CDB283'); f.addColorStop(1, '#A98A58'); g.fillStyle = f; g.fillRect(0, y1, W, H - y1); const sh = g.createLinearGradient(0, y1, 0, y1 + H * 0.07); sh.addColorStop(0, 'rgba(60,40,16,.35)'); sh.addColorStop(1, 'rgba(60,40,16,0)'); g.fillStyle = sh; g.fillRect(0, y1, W, H * 0.07);
  for (let i = 0; i < 60; i++) { const y = y1 + (H - y1) * rnd(i + 3), k = (y - y1) / (H - y1); g.fillStyle = i % 2 ? 'rgba(255,240,205,.35)' : 'rgba(80,56,24,.25)'; g.beginPath(); g.ellipse(W * rnd(i + 40), y, 2 + 5 * k, 1 + 2 * k, 0, 0, 7); g.fill(); }
}
/** a post in the ground with its peg, the rope lies on it at y */
export function ropePost(g, x, y, y1, w = 9) { g.fillStyle = 'rgba(40,26,8,.25)'; g.beginPath(); g.ellipse(x + 8, y1, w * 1.8, w * 0.5, 0, 0, 7); g.fill(); const l = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); l.addColorStop(0, '#9A6E3E'); l.addColorStop(1, '#5C3C1C'); g.fillStyle = l; g.fillRect(x - w / 2, y - w * 2, w, y1 - y + w * 2); g.fillStyle = '#7A5228'; g.fillRect(x - w * 1.3, y + 4, w * 2.6, w * 0.6); }
/** a twisted rope from (x0,y0) to (x1,y1), r thick: its strands seen as slanting shades */
export function twist(g, x0, y0, x1, y1, r, sag = 0, ph = 0, cols = ['#D8B678', '#9A7440']) {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (r * 0.95))), at = (u) => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * Math.sin(u * PI)];
  g.lineCap = 'round'; g.strokeStyle = '#6E4F28'; g.lineWidth = r * 2; g.beginPath(); for (let i = 0; i <= 24; i++) { const [x, y] = at(i / 24); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
  for (let i = 0; i < n; i++) { const u = ((i + (ph % 1)) / n) % 1, [x, y] = at(u), a = Math.atan2(y1 - y0, x1 - x0) + 0.75; g.strokeStyle = cols[0]; g.lineWidth = r * 0.72; g.beginPath(); g.moveTo(x - Math.cos(a) * r * 0.72, y - Math.sin(a) * r * 0.72); g.lineTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72); g.stroke(); }
}
/** the wheel on its two posts: rim of felloes, six turned spokes, a hub, the crank's grip where the finger goes */
export function ropeWheel(g, cx, cy, cr, ang, floor) {
  g.fillStyle = 'rgba(40,26,8,.28)'; g.beginPath(); g.ellipse(cx + 10, floor, cr * 1.1, cr * 0.16, 0, 0, 7); g.fill();
  for (const s of [-1, 1]) { const x = cx + s * cr * 0.5; g.strokeStyle = '#5C3C1C'; g.lineWidth = cr * 0.15; g.lineCap = 'butt'; g.beginPath(); g.moveTo(cx + s * cr * 0.08, cy); g.lineTo(x, floor); g.stroke(); g.strokeStyle = 'rgba(255,214,150,.25)'; g.lineWidth = cr * 0.03; g.beginPath(); g.moveTo(cx + s * cr * 0.03, cy); g.lineTo(x - cr * 0.05, floor); g.stroke(); }
  g.fillStyle = '#6E4A26'; g.fillRect(cx - cr * 0.75, floor - cr * 0.1, cr * 1.5, cr * 0.13);
  g.save(); g.translate(cx, cy); g.rotate(ang);
  for (let k = 0; k < 6; k++) { g.save(); g.rotate(k * PI / 3); const l = g.createLinearGradient(0, -cr * 0.06, 0, cr * 0.06); l.addColorStop(0, '#C08C50'); l.addColorStop(1, '#6E4822'); g.fillStyle = l; g.beginPath(); g.moveTo(0, -cr * 0.05); g.quadraticCurveTo(cr * 0.45, -cr * 0.085, cr * 0.9, -cr * 0.04); g.lineTo(cr * 0.9, cr * 0.04); g.quadraticCurveTo(cr * 0.45, cr * 0.085, 0, cr * 0.05); g.fill(); g.restore(); }
  g.strokeStyle = '#7A5228'; g.lineWidth = cr * 0.17; g.beginPath(); g.arc(0, 0, cr * 0.93, 0, 7); g.stroke(); g.strokeStyle = '#B58248'; g.lineWidth = cr * 0.09; g.beginPath(); g.arc(0, 0, cr * 0.945, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(50,28,8,.7)'; g.lineWidth = 1.6; for (let k = 0; k < 6; k++) { const a = k * PI / 3 + PI / 6; g.beginPath(); g.moveTo(Math.cos(a) * cr * 0.85, Math.sin(a) * cr * 0.85); g.lineTo(Math.cos(a) * cr * 1.01, Math.sin(a) * cr * 1.01); g.stroke(); }
  g.fillStyle = '#8A5E30'; g.beginPath(); g.arc(0, 0, cr * 0.17, 0, 7); g.fill(); g.fillStyle = '#4A3018'; g.beginPath(); g.arc(0, 0, cr * 0.07, 0, 7); g.fill(); g.restore();
  const hx = cx + Math.cos(ang) * cr, hy = cy + Math.sin(ang) * cr, q = g.createRadialGradient(hx - 4, hy - 5, 1, hx, hy, 14); q.addColorStop(0, '#FFF0B8'); q.addColorStop(0.5, '#EDBE5A'); q.addColorStop(1, '#96641E'); g.fillStyle = q; g.beginPath(); g.arc(hx, hy, 13, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,34,8,.7)'; g.lineWidth = 1.5; g.stroke();
}
/** the man who walks backward with the grooved top in his hands; false while his picture is not there yet */
export function ropeMan(g, t, x, foot, h) { return man({ g, t, W: 0, H: 0 }, 'uman-bniya', 'carry', x, foot, h, { yaw: 0.9 }); }

/* ───────── the sling's stone: a river pebble, not a ball of steel ───────── */
export function pebble(g, r, long, s = 1) { g.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * PI * 2, k = 1 + 0.07 * Math.sin(a * 2 + s) + 0.05 * Math.sin(a * 3 + s * 2.3), x = Math.cos(a) * r * k * (long ? 1.35 : 1.08), y = Math.sin(a) * r * k * (long ? 0.8 : 0.9); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); }
export function grit(g, r, s = 1) { for (let i = 0; i < 9; i++) { const a = rnd(i + s) * 6.28, d = r * 0.75 * Math.sqrt(rnd(i + s + 30)); g.fillStyle = i % 2 ? 'rgba(40,32,22,.28)' : 'rgba(255,250,235,.3)'; g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d * 0.8, r * 0.09, r * 0.05, a, 0, 7); g.fill(); } }

/* ───────── the plane ───────── */
/** its block L long: a rounded nose, a worn back, the throat with its iron and wedge (0 = the sole's middle) */
export function planeBody(T, L, wood, dark) {
  const g = new T.Group(), S = new T.Shape(), h = L / 2; S.moveTo(-h, 0); S.lineTo(h, 0); S.lineTo(h, 0.12); S.quadraticCurveTo(h - 0.02, 0.2, h - 0.12, 0.21); S.lineTo(0.12, 0.225); S.lineTo(0.02, 0.1); S.lineTo(-0.05, 0.225); S.lineTo(-h + 0.12, 0.2); S.quadraticCurveTo(-h, 0.19, -h, 0.1); S.closePath();
  const e = new T.ExtrudeGeometry(S, { depth: 0.24, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.018, bevelSegments: 3 }); e.translate(0, 0, -0.12); const b = new T.Mesh(e, dark); b.castShadow = true; g.add(b);
  const iron = new T.Mesh(new T.BoxGeometry(0.016, 0.34, 0.17), new T.MeshStandardMaterial({ color: '#8C8F94', metalness: 0.8, roughness: 0.35 })); iron.position.set(-0.015, 0.2, 0); iron.rotation.z = 0.62; g.add(iron);
  const wd = new T.Mesh(new T.BoxGeometry(0.035, 0.24, 0.13), wood); wd.position.set(0.015, 0.22, 0); wd.rotation.z = 0.56; g.add(wd);
  return g;
}
/** a handle grown like a horn, from the block up, leaning to s (−1 back, 1 front); its top at y */
export function planeHorn(T, x, s, y, wood) { const c = new T.CatmullRomCurve3([new T.Vector3(x - s * 0.03, 0.17, 0), new T.Vector3(x + s * 0.0, 0.3, 0), new T.Vector3(x + s * 0.02, y - 0.05, 0), new T.Vector3(x, y, 0)]); const m = new T.Mesh(new T.TubeGeometry(c, 16, 0.055, 12), wood); m.castShadow = true; return m; }
/** n curls of shaving lying in a heap r wide */
export function shavings(T, n, r, mat) {
  const g = new T.Group(); for (let i = 0; i < n; i++) { const k = 2 + rnd(i) * 2.2, P = [], w = 0.05 + 0.03 * rnd(i + 5), q = new T.BufferGeometry(), I = [], N = 26; for (let j = 0; j <= N; j++) { const a = j / N * k * PI * 2, R = 0.05 + 0.05 * j / N; for (const s of [-1, 1]) P.push(Math.cos(a) * R, Math.sin(a) * R, s * w + j / N * 0.12); if (j < N) I.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); }
    q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); const m = new T.Mesh(q, mat), a = rnd(i + 11) * 6.28, d = r * Math.sqrt(rnd(i + 21)); m.position.set(Math.cos(a) * d, 0.07 + 0.28 * (1 - d / r) * rnd(i + 31), Math.sin(a) * d); m.rotation.set(rnd(i + 41) * 3, rnd(i + 51) * 6, rnd(i + 61) * 3); g.add(m); } return g;
}

/* ───────── a crack (object 110: a black bar) ───────── */
const CR = {};
/** a unit box's stand-in: a split that runs along `long`, jagged across `wide` by up to amp widths, thin at both ends, with two small branches */
export function crackGeo(T, long = 'y', wide = 'z', amp = 3.5) {
  const key = long + wide + amp; if (CR[key]) return CR[key]; const thin = 'xyz'.replace(long, '').replace(wide, ''), P = [], I = [], N = 13;
  const mid = (i) => (i === 0 || i === N ? 0.35 : 1) * amp * ((rnd(i * 3 + 1) - 0.5) * 1.1 + (i % 2 ? 0.32 : -0.32)), v = (l, w, t) => { const q = { [long]: l, [wide]: w, [thin]: t }; P.push(q.x, q.y, q.z); };
  const ribbon = (L) => { for (const t of [-0.5, 0.5]) { const b = P.length / 3; L.forEach(([l, w, h]) => { v(l, w - h / 2, t); v(l, w + h / 2, t); }); for (let i = 0; i + 1 < L.length; i++) { const k = b + i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 1, k, k + 2, k + 3, k + 1); } } };
  ribbon(Array.from({ length: N + 1 }, (_, i) => [i / N - 0.5, mid(i), 1.5 * Math.pow(Math.sin((0.04 + 0.92 * i / N) * PI), 0.7) * (0.7 + 0.5 * rnd(i + 20))]));
  for (const [i, s, d] of [[4, 1, 1], [9, -1, -1]]) { const l = i / N - 0.5, w = mid(i); ribbon([[l, w, 0.9], [l + d * 0.05, w + s * amp * 0.7, 0.6], [l + d * 0.085, w + s * amp * 1.0, 0.45], [l + d * 0.13, w + s * amp * 1.7, 0.05]]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return (CR[key] = g);
}

/* ───────── a crown of the Ulam's windows (object 111: half a dark ring with spikes) ───────── */
/** Zechariah 6:14, Middot 3:8 — a wreath of gold: two rolled rims, a band of beads, laurel leaves standing round it; r = 1.05, about 1.5 high */
export function crownParts(T, mat) {
  const out = [], add = (geo, x = 0, y = 0, z = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; out.push(m); return m; };
  add(new T.LatheGeometry([[1.0, 0.02], [1.1, 0], [1.16, 0.06], [1.1, 0.13], [1.05, 0.16], [1.03, 0.4], [1.05, 0.64], [1.11, 0.68], [1.13, 0.74], [1.07, 0.8], [0.97, 0.78], [0.96, 0.4], [1.0, 0.02]].map(([r, h]) => new T.Vector2(r, h)), 44));
  const L = new T.Shape(); L.moveTo(0, 0); L.bezierCurveTo(0.2, 0.12, 0.17, 0.48, 0, 0.72); L.bezierCurveTo(-0.17, 0.48, -0.2, 0.12, 0, 0); const leaf = new T.ExtrudeGeometry(L, { depth: 0.02, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.022, bevelSegments: 2 }), lp = leaf.attributes.position; for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), y = lp.getY(i); lp.setZ(i, lp.getZ(i) + 0.9 * x * x + 0.16 * y * y); } leaf.computeVertexNormals();
  const bead = new T.SphereGeometry(0.075, 12, 8);
  for (let k = 0; k < 14; k++) { const a = k / 14 * PI * 2, m = add(leaf, Math.cos(a) * 1.0, 0.74, Math.sin(a) * 1.0); m.rotation.y = PI / 2 - a; m.scale.setScalar(k % 2 ? 0.82 : 1.05); add(bead, Math.cos(a + 0.224) * 1.06, 0.4, Math.sin(a + 0.224) * 1.06); }
  return out;
}

/* ───────── the bench of the Sanhedrin (object 96: white sofas) ───────── */
/** a dressed stone L × H × D (its foot at 0): a plinth, a drawn-in face with a margin, a seat slab with a rounded lip over it */
export function benchBlock(T, L, H, D, mat, face) {
  const g = new T.Group(), slab = (l, h, d, y, r, m) => { const S = new T.Shape(), a = l / 2 - r, b = d / 2 - r; S.moveTo(-a, -b); S.lineTo(a, -b); S.lineTo(a, b); S.lineTo(-a, b); S.closePath(); const e = new T.ExtrudeGeometry(S, { depth: h - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 3 }); e.rotateX(-PI / 2); const o = new T.Mesh(e, m); o.position.y = y + r; o.castShadow = true; o.receiveShadow = true; g.add(o); };
  const t = Math.min(0.24, H * 0.24); slab(L - 0.02, H * 0.14, D - 0.04, 0, 0.025, mat); slab(L - 0.1, H - t - H * 0.14 + 0.02, D - 0.26, H * 0.14 - 0.01, 0.012, face); slab(L - 0.02, t, D, H - t, 0.05, mat); return g;
}

/* ───────── the lime kiln (object 89: only an emoji of a fire on a card) ───────── */
/** a field-stone drum dug into its own bank, a stoke hole where brushwood burns, limestone domed over the top, white lime and wood beside;
 *  returns tick(t): the fire breathes, the smoke climbs and leans with the wind. Foot at 0, about 8 across and 7 high, the hole looks +z */
export function limeKiln(T, g) {
  const std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.95, ...o }), rnd = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(771), D = new T.Object3D(), C = new T.Color();
  const lumps = (n, col, put) => { const m = new T.InstancedMesh(lump10(1, 2, 1.7, 2), std('#FFFFFF'), n); for (let i = 0; i < n; i++) { put(i, D); D.updateMatrix(); m.setMatrixAt(i, D.matrix); m.setColorAt(i, C.set(col).multiplyScalar(0.82 + rnd() * 0.3)); } m.castShadow = m.receiveShadow = true; g.add(m); };
  const core = new T.Mesh(new T.CylinderGeometry(2.7, 3.7, 5.4, 28), std('#4A3A2C')); core.position.y = 2.7; g.add(core);
  const hole = (a, y) => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.3 && y < 2.2, rows = 9, per = 22; const L = [];
  for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) { const a = (i + (r % 2) / 2) / per * TAU, y = 0.32 + r * 0.6; if (!hole(a, y)) L.push([a, y]); }
  lumps(L.length, '#A8916E', (i, d) => { const [a, y] = L[i], R = 3.62 - y * 0.185; d.position.set(Math.sin(a) * R, y, Math.cos(a) * R); d.rotation.set(rnd() * 0.3, a, rnd() * 0.3); d.scale.set(0.56, 0.36, 0.42 + rnd() * 0.1); });
  for (const s of [-1, 1]) { const j = new T.Mesh(new T.BoxGeometry(0.5, 2.1, 1.1), std('#94805F')); j.position.set(s * 1.05, 1.05, 3.6); j.castShadow = true; g.add(j); }
  const li = new T.Mesh(new T.BoxGeometry(2.9, 0.55, 1.2), std('#9C8664')); li.position.set(0, 2.35, 3.55); li.castShadow = true; g.add(li);
  lumps(70, '#D8CDB4', (i, d) => { const a = rnd() * TAU, q = Math.sqrt(rnd()) * 2.5; d.position.set(Math.sin(a) * q, 5.4 + (1 - q * q / 7) * 1.05, Math.cos(a) * q); d.rotation.set(rnd() * 3, rnd() * 3, 0); d.scale.setScalar(0.3 + rnd() * 0.16); });
  const glow = new T.Mesh(new T.CircleGeometry(0.95, 20), new T.MeshBasicMaterial({ color: '#FF7A1E' })); glow.position.set(0, 0.95, 3.72); g.add(glow);
  const flames = []; for (let i = 0; i < 5; i++) { const f = new T.Mesh(new T.ConeGeometry(0.22, 1.1, 7), new T.MeshBasicMaterial({ color: i % 2 ? '#FFC24A' : '#FF9428', transparent: true, opacity: 0.9 })); f.position.set((i - 2) * 0.32, 0.6, 3.9); g.add(f); flames.push(f); }
  const heap = new T.Mesh(new T.ConeGeometry(2, 1.5, 24, 3), std('#F7F4EA')); heap.position.set(6.4, 0.75, 1.2); heap.castShadow = heap.receiveShadow = true; { const P = heap.geometry.attributes.position; for (let i = 0; i < P.count; i++) if (P.getY(i) < 0.7) { const k = 0.9 + 0.18 * Math.sin(P.getX(i) * 3.1) * Math.cos(P.getZ(i) * 2.7); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } heap.geometry.computeVertexNormals(); } g.add(heap);
  lumps(26, '#CFC3A6', (i, d) => { const a = rnd() * TAU, q = rnd() * 1.7; d.position.set(-6.6 + Math.sin(a) * q, 0.25 + (1 - q / 1.7) * 0.8, 0.4 + Math.cos(a) * q); d.rotation.set(rnd() * 3, rnd() * 3, 0); d.scale.setScalar(0.34 + rnd() * 0.2); });
  const twigs = new T.InstancedMesh(new T.CylinderGeometry(0.07, 0.11, 3.2, 6), std('#7A5634'), 40); for (let i = 0; i < 40; i++) { D.position.set(-4.6 + rnd() * 1.4, 0.15 + Math.floor(i / 9) * 0.24, 5 + (i % 9) * 0.22); D.rotation.set(0, (rnd() - 0.5) * 0.5, Math.PI / 2 + (rnd() - 0.5) * 0.12); D.scale.setScalar(0.8 + rnd() * 0.35); D.updateMatrix(); twigs.setMatrixAt(i, D.matrix); } twigs.castShadow = true; g.add(twigs);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,.75)'); gr.addColorStop(0.5, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const map = new T.CanvasTexture(cv), puffs = []; for (let i = 0; i < 16; i++) { const p = new T.Sprite(new T.SpriteMaterial({ map, color: '#B4ADA4', transparent: true, depthWrite: false, opacity: 0 })); g.add(p); puffs.push(p); }
  return (t) => {
    glow.material.color.setRGB(1, 0.42 + 0.1 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 17), 0.1); flames.forEach((f, i) => { const k = 0.75 + 0.3 * Math.sin(t * (8 + i * 1.7) + i * 2); f.scale.set(1, k, 1); f.position.y = 0.35 + 0.5 * k; });
    puffs.forEach((p, i) => { const k = (t * 0.055 + i / 16) % 1, w = 2 + k * 8; p.position.set(k * k * 9 + Math.sin(i * 2.4 + t * 0.4) * k * 1.4, 6.4 + k * 26, Math.cos(i * 1.7) * k * 1.6); p.scale.set(w, w, 1); p.material.opacity = 0.85 * Math.min(1, k * 9) * (1 - k); p.material.rotation = i + t * 0.05; });
  };
}

/* ───────── the scarlet line's tools, drawn on the act's shelf (object 44: circles and strips) ───────── */
/** a turned wooden bowl of red (r = its half width) */
export function paintBowl(g, x, y, r) {
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, r * 0.8, r * 0.75, r * 0.2, 0, 0, TAU); g.fill();
  const q = g.createLinearGradient(-r, 0, r, 0); q.addColorStop(0, '#4E2E16'); q.addColorStop(0.35, '#A56E3C'); q.addColorStop(1, '#4A2A12'); g.fillStyle = q; g.beginPath(); g.moveTo(-r, -r * 0.2); g.bezierCurveTo(-r * 0.95, r * 0.55, -r * 0.5, r * 0.8, 0, r * 0.8); g.bezierCurveTo(r * 0.5, r * 0.8, r * 0.95, r * 0.55, r, -r * 0.2); g.closePath(); g.fill();
  g.fillStyle = '#7C4E28'; g.beginPath(); g.ellipse(0, -r * 0.2, r, r * 0.36, 0, 0, TAU); g.fill(); g.fillStyle = '#A80F18'; g.beginPath(); g.ellipse(0, -r * 0.15, r * 0.84, r * 0.26, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,190,170,.55)'; g.beginPath(); g.ellipse(-r * 0.3, -r * 0.2, r * 0.26, r * 0.05, -0.1, 0, TAU); g.fill(); g.restore();
}
/** a sea sponge */
export function seaSponge(g, x, y, r, on) {
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, r * 0.75, r * 0.9, r * 0.2, 0, 0, TAU); g.fill();
  g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, k = r * (0.92 + 0.09 * Math.sin(a * 5 + 1) + 0.05 * Math.sin(a * 11)); g.lineTo(Math.cos(a) * k, Math.sin(a) * k * 0.78); } g.closePath();
  const q = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.1); q.addColorStop(0, '#FBE9A6'); q.addColorStop(1, '#BF9A48'); g.fillStyle = q; g.fill(); if (on) { g.lineWidth = 3; g.strokeStyle = '#FFF3C0'; g.stroke(); }
  g.fillStyle = 'rgba(110,76,24,.6)'; for (let i = 0; i < 22; i++) { const a = i * 2.4, k = r * 0.8 * Math.sqrt((i + 0.5) / 22); g.beginPath(); g.ellipse(Math.cos(a) * k, Math.sin(a) * k * 0.76, r * (0.04 + (i % 3) * 0.025), r * (0.035 + (i % 3) * 0.02), a, 0, TAU); g.fill(); } g.restore();
}
/** the rubbing stone: a palm-sized piece of sandstone, its lower face worn flat */
export function rubStone(g, x, y, w, on) {
  g.save(); g.translate(x, y); const h = w * 0.62; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, h * 0.52, w * 0.5, h * 0.14, 0, 0, TAU); g.fill();
  const P = [[-0.5, 0.34], [-0.52, -0.05], [-0.34, -0.38], [0.02, -0.5], [0.36, -0.36], [0.52, 0], [0.48, 0.36], [0.1, 0.46], [-0.28, 0.46]]; g.beginPath(); P.forEach(([a, b]) => g.lineTo(a * w, b * h)); g.closePath(); const q = g.createLinearGradient(0, -h * 0.5, 0, h * 0.5); q.addColorStop(0, '#EDE2CB'); q.addColorStop(0.55, '#C6B495'); q.addColorStop(1, '#8E7C60'); g.fillStyle = q; g.lineJoin = 'round'; g.fill(); g.lineWidth = on ? 3 : 1.2; g.strokeStyle = on ? '#FFF3C0' : '#6B5B42'; g.stroke();
  g.fillStyle = 'rgba(100,80,50,.4)'; for (let i = 0; i < 16; i++) g.fillRect((Math.sin(i * 5.1) * 0.4) * w, (Math.cos(i * 3.7) * 0.3) * h, 1.6, 1.6); g.restore();
}
/** a reed brush standing on its tip at x, y: a cane, a thread binding, hair that holds red (k 0…1) */
export function reedBrush(g, x, y, k) {
  g.save(); g.translate(x, y); g.rotate(0.09); const q = g.createLinearGradient(-5, 0, 5, 0); q.addColorStop(0, '#8E6A34'); q.addColorStop(0.4, '#E8CC8A'); q.addColorStop(1, '#7E5A28'); g.fillStyle = q; g.fillRect(-4, -96, 8, 78); g.fillStyle = '#7A5626'; for (const j of [-72, -46]) g.fillRect(-4.6, j, 9.2, 2.4);
  g.fillStyle = '#8E3F2E'; g.fillRect(-5.2, -26, 10.4, 9); g.strokeStyle = '#5A2016'; g.lineWidth = 0.8; for (const j of [-24, -21.5, -19]) { g.beginPath(); g.moveTo(-5.2, j); g.lineTo(5.2, j); g.stroke(); }
  const h = g.createLinearGradient(0, -18, 0, 4); h.addColorStop(0, '#4A3420'); h.addColorStop(0.4, k > 0 ? '#8E1A18' : '#8A7050'); h.addColorStop(1, k > 0.25 ? '#D0181E' : k > 0 ? '#D9888A' : '#CFC4B0'); g.fillStyle = h; g.beginPath(); g.moveTo(-5, -18); g.bezierCurveTo(-9, -8, -4, 0, 0, 5); g.bezierCurveTo(4, 0, 9, -8, 5, -18); g.closePath(); g.fill(); g.restore();
}

/* ───────── a step's stone and a door's socket stone (objects 53, 88) ───────── */
/** a long stone D deep (its nose at +x), h high, L long, centred on 0: a rounded nose, worn a little hollow in the middle by many feet */
export function stepGeo(T, D, h, L, wear = 0.035) {
  const S = new T.Shape(), x = D / 2, y = h / 2, r = Math.min(0.09, h * 0.2); S.moveTo(-x, -y); S.lineTo(x - 0.015, -y); S.lineTo(x, -y + 0.015); S.lineTo(x, y - r); S.quadraticCurveTo(x, y, x - r * 1.4, y); S.lineTo(0, y); S.lineTo(-x, y); S.closePath();
  const g = new T.ExtrudeGeometry(S, { depth: L, steps: 28, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -L / 2); const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const py = P.getY(i), px = P.getX(i), z = P.getZ(i) / (L / 2); if (py > y - r * 1.2) P.setY(i, py - wear * Math.exp(-(z * z) / 0.18) * Math.max(0, (px + x) / D)); if (px > x - 0.02) P.setX(i, px - 0.012 * Math.abs(Math.sin(P.getZ(i) * 2.3) * Math.sin(P.getZ(i) * 5.1 + py * 6))); }
  g.computeVertexNormals(); return g;
}
/** a door's socket stone: rough outside, a round hollow in its top that the pivot polished; s across, h high, centred on 0 */
export function socketStone(T, s, h, mat, dish) {
  const g = new T.Group(), a = s / 2, sh = new T.Shape(); const P = [[-a, -a * 0.9], [-a * 0.7, -a], [a * 0.75, -a * 0.97], [a, -a * 0.6], [a * 0.96, a * 0.8], [a * 0.6, a], [-a * 0.8, a * 0.96], [-a * 0.98, a * 0.5]]; P.forEach(([x, z], i) => sh[i ? 'lineTo' : 'moveTo'](x, z)); sh.closePath();
  const ho = new T.Path(); ho.absarc(0, 0, s * 0.3, 0, TAU, true); sh.holes.push(ho); const e = new T.ExtrudeGeometry(sh, { depth: h - 0.05, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.025, bevelSegments: 2, curveSegments: 20 }); e.rotateX(-PI / 2); e.translate(0, -h / 2 + 0.025, 0);
  const b = new T.Mesh(e, mat); b.castShadow = b.receiveShadow = true; const d = new T.Mesh(new T.SphereGeometry(s * 0.33, 28, 10, 0, TAU, PI * 0.62, PI * 0.38), dish); d.scale.y = 0.55; d.position.y = h / 2 + 0.02; d.material.side = T.DoubleSide; g.add(b, d);
  const rim = new T.Mesh(new T.TorusGeometry(s * 0.305, 0.018, 8, 32), dish); rim.rotation.x = PI / 2; rim.position.y = h / 2; g.add(rim); return g;
}

/** a dressed marble plate L across, h thick, centred: grey veins, softened edges (object 57) */
export function marblePlate(T, L, h) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#EFEAE0'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 14; i++) { let x = rnd(i) * 256, y = rnd(i + 40) * 256, a = 0.6 + rnd(i + 80) * 0.5; g.strokeStyle = `rgba(112,108,112,${0.1 + rnd(i + 9) * 0.3})`; g.lineWidth = 0.6 + rnd(i + 3) * 2.4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { a += (rnd(i * 31 + k) - 0.5) * 0.9; x += Math.cos(a) * 15; y += Math.sin(a) * 15; g.lineTo(x, y); } g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const S = new T.Shape(), b = 0.02, a = L / 2 - b; S.moveTo(-a, -a); S.lineTo(a, -a); S.lineTo(a, a); S.lineTo(-a, a); S.closePath();
  const e = new T.ExtrudeGeometry(S, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3 }); e.rotateX(-PI / 2); e.translate(0, -h / 2 + b, 0); const U = e.attributes.uv, P = e.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, P.getX(i) / L + 0.5, P.getZ(i) / L + 0.5);
  const m = new T.Mesh(e, new T.MeshStandardMaterial({ map: t, roughness: 0.35 })); m.castShadow = m.receiveShadow = true; return m;
}

/** a falling stream, a unit high and about a unit wide at its mouth (scale it as a cylinder): it narrows as it falls, twists, and breaks to beads near its end */
export function streamGeo(T) {
  const g = new T.CylinderGeometry(1, 1, 1, 14, 26, true), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const v = 0.5 - P.getY(i), a = Math.atan2(P.getZ(i), P.getX(i)), k = (1 - 0.5 * Math.sqrt(v)) * (1 + 0.16 * Math.cos(2 * a + v * 9)) * (v > 0.72 ? 1 + 0.34 * Math.sin((v - 0.72) * 58) : 1); P.setX(i, Math.cos(a) * k); P.setZ(i, Math.sin(a) * k); }
  g.computeVertexNormals(); return g;
}
