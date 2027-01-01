/* ── gader (30.12.2026) ── h145/gader-kit.js — the pieces of a REAL fence, used by the work (act-gader.js) and by the world (world3.js), so that what
 * he leaves is what stands there: square sockets in the paving, a post in each with two wedges, two rails whose tenons enter the posts, slats at a
 * slant both ways (Bartenura on Middot 2:3), ten tefachim high. Local frame of a section: x along the fence from its start, y up, z across. */
import * as T from 'three';
import { kliMesh } from '../dmuyot/kelim.js';
export const TF = 1 / 6, SP = 8.95 / 3, HT = 10 * TF, PW = 0.26, RAIL_Y = [1.5 * TF, 9.1 * TF], RAIL_H = 0.17, RAIL_D = 0.13, Q = 0.19, DEEP = 0.5, STEP = (8 * TF) / 3, Y0 = RAIL_Y[0], LH = RAIL_Y[1] - RAIL_Y[0];
export const CAP = 0.05, PEG = 0.065;
export const STR = { x0: -1.3, x1: 5.1, y: 0.62, z: -0.36 };   // (the string runs behind the row, a hand off it, so that who works at the posts is not in its way)
const M = {};
export function mt() {
  if (M.wood) return M;
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#D9B58A'; g.fillRect(0, 0, 256, 64);
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(90,55,20,${0.08 + r() * 0.2})`; g.beginPath(); const y = r() * 64; g.moveTo(0, y); g.bezierCurveTo(80, y + r() * 6 - 3, 170, y + r() * 6 - 3, 256, y); g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
  const F = globalThis.__GADER_FILES, pic = (k) => { if (!F || !F[k]) return t; const x = new T.TextureLoader().load(F[k]); x.colorSpace = T.SRGBColorSpace; x.wrapS = x.wrapT = T.MirroredRepeatWrapping; x.anisotropy = 8; return x; };
  M.bahir = pic('bahir'); M.kehe = pic('kehe'); M.real = !!F;
  const w = (color, map = M.bahir) => new T.MeshStandardMaterial({ map, color, roughness: 0.85 });
  M.wood = w('#FFFFFF'); M.post = w('#FFFFFF', M.kehe); M.light = w('#FFF4E0'); M.light.color.setRGB(1.75, 1.6, 1.35); M.slat = w('#F3DDBC'); M.slat.color.setRGB(1.35, 1.16, 0.9);   // (the lattice pale against the dark posts, one way lighter than the other, so that the crossing is seen)
  M.dark = new T.MeshStandardMaterial({ color: '#24140a', roughness: 1 }); M.rope = new T.MeshStandardMaterial({ color: '#F6E6BD', roughness: 0.9 });
  M.red = new T.MeshBasicMaterial({ color: '#C4281E' }); M.gold = new T.MeshBasicMaterial({ color: '#FFD36A' });
  M.ghost = new T.MeshBasicMaterial({ color: '#FFD36A', transparent: true, opacity: 0.45, depthWrite: false });
  return M;
}
/** the grain runs along the plank: u by its long side (3.2 amot of wood to a strip), v by the other two, each piece from another place in the strip.
 *  Positions in runs of `run` vertices, a box each */
export function grain(geo, run) {
  const p = geo.getAttribute('position'), n = p.count, uv = new Float32Array(n * 2); run = run || n;
  for (let s = 0; s < n; s += run) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = s; i < s + run; i++) for (let k = 0; k < 3; k++) { const v = p.array[i * 3 + k]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
    const L = [0, 1, 2].map((k) => hi[k] - lo[k]), a = L.indexOf(Math.max(...L)), b = (a + 1) % 3, c = (a + 2) % 3, o = Math.abs(Math.sin(lo[0] * 12.9 + lo[1] * 7.7 + L[a] * 3.1)) * 5;
    for (let i = s; i < s + run; i++) { uv[i * 2] = (p.array[i * 3 + a] - lo[a]) / 3.2 + o; uv[i * 2 + 1] = (p.array[i * 3 + b] - lo[b] + p.array[i * 3 + c] - lo[c]) / 0.42 + o * 0.37; } }
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); return geo;
}
/** one of the two hewn models from Meshy at an exact size, its middle at the group's origin; null when the files are not in the page */
function hewn(id, w, h, d) { if (!mt().real) return null; const g = new T.Group(), k = kliMesh(id, { w, h, d }); k.position.y = -h / 2; g.add(k); return g; }
export const box = (w, h, d, m, x = 0, y = 0, z = 0, p = null) => { const o = new T.Mesh(grain(new T.BoxGeometry(w, h, d)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
/** a square socket in the paving: one flat square whose own shader looks into the pit (its four walls and its floor), so the paving needs no hole */
export function socket(x, deep = DEEP) {
  const mat = new T.ShaderMaterial({
    uniforms: { uD: { value: deep }, uQ: { value: Q }, uC: { value: new T.Vector3() }, uL: { value: 1 } },
    vertexShader: 'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vP;uniform float uD,uQ,uL;uniform vec3 uC;
      void main(){vec3 d=normalize(vP-uC);float tx=(sign(d.x)*uQ-vP.x)/(abs(d.x)<1e-4?1e-4:d.x),tz=(sign(d.z)*uQ-vP.z)/(abs(d.z)<1e-4?1e-4:d.z),ty=-uD/min(d.y,-1e-4);
      float t=min(ty,min(tx,tz));vec3 h=vP+d*t;vec3 c=t==ty?vec3(.10,.075,.05):(t==tx?vec3(.42,.34,.24):vec3(.30,.235,.16));
      c*=mix(1.,.12,clamp(-h.y/.3,0.,1.))*uL;float e=max(abs(vP.x),abs(vP.z))/uQ;c=mix(c,vec3(.55,.48,.38),smoothstep(.93,.97,e)*.6);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  const geo = new T.PlaneGeometry(2 * Q, 2 * Q); geo.rotateX(-Math.PI / 2);
  const m = new T.Mesh(geo, mat); m.position.set(x, 0.035, 0); const v = new T.Vector3();
  m.onBeforeRender = (r, s, cam) => { m.worldToLocal(v.setFromMatrixPosition(cam.matrixWorld)); mat.uniforms.uC.value.copy(v); };
  m.userData.deep = (k) => { mat.uniforms.uD.value = Math.max(0.01, k); };
  return m;
}
/** the red square that says "here": four painted lines round a socket's place */
export function mark(x) {
  const g = new T.Group(); g.position.set(x, 0.03, 0); g.userData.side = [];
  for (const [w, d, a, b] of [[2 * Q + 0.05, 0.05, 0, Q], [0.05, 2 * Q + 0.05, Q, 0], [2 * Q + 0.05, 0.05, 0, -Q], [0.05, 2 * Q + 0.05, -Q, 0]]) { const o = box(w, 0.015, d, mt().red, a, 0, b, g); o.castShadow = false; g.userData.side.push(o); }
  return g;
}
/** a post (its origin at the paving's level; its foot goes DEEP under it) with the two holes for the rails on each side */
export function post() {
  const g = new T.Group(), m = mt(), r = hewn('amud-etz', PW, HT + DEEP, PW); if (r) { r.position.y = (HT - DEEP) / 2; g.add(r); } else box(PW, HT + DEEP, PW, m.post, 0, (HT - DEEP) / 2, 0, g);
  for (const y of RAIL_Y) for (const s of [-1, 1]) { const o = box(0.012, RAIL_H, 0.1, m.dark, (s * PW) / 2, y, 0, g); o.castShadow = false; }
  box(PW + CAP * 2, 0.06, PW + CAP * 2, m.light, 0, HT - 0.03, 0, g);   // a cap that sheds the rain, and a peg through each joint
  for (const y of RAIL_Y) box(PEG, PEG, PW + 0.05, m.light, 0, y, 0, g);
  return g;
}
export function wedges(x, k = 1) { const g = new T.Group(); g.position.set(x, 0, 0); for (const s of [-1, 1]) { const w = box(0.06, 0.26, 0.15, mt().light, s * (PW / 2 + 0.02), 0.12 + (1 - k) * 0.22, 0, g); w.rotation.z = s * 0.12; } return g; }
/** a rail between two posts: its tenons are lighter; origin at its middle */
export function rail() { const g = new T.Group(), L = SP - PW, m = mt(); g.add(hewn('kora-etz', L, RAIL_H, RAIL_D) || box(L, RAIL_H, RAIL_D, m.wood)); for (const s of [-1, 1]) box(0.14, RAIL_H * 0.75, 0.09, m.light, s * (L / 2 + 0.05), 0, 0, g); return g; }
/** the slats of one bay, both ways: { dir, x0, y0, x1, y1 } in the bay's own x (0 … SP) */
export function slatsOf() {
  const out = []; for (const dir of [1, -1]) for (let j = -2; j * STEP < SP; j++) {
    const s = j * STEP + 0.12, a = Math.max(0, s), b = Math.min(SP, s + LH); if (b - a < 0.2) continue;
    let x0 = a, x1 = b; const y0 = Y0 + (a - s), y1 = Y0 + (b - s); if (dir < 0) { x0 = SP - a; x1 = SP - b; } out.push({ dir, x0, y0, x1, y1, len: Math.hypot(x1 - x0, y1 - y0) });
  } return out;
}
export function slat(s, mat) { const o = box(s.len, 0.12, 0.04, mat || (s.dir > 0 ? mt().light : mt().slat)); o.rotation.z = Math.atan2(s.y1 - s.y0, s.x1 - s.x0); return o; }
export const slatAt = (s) => [(s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, s.dir > 0 ? 0.045 : -0.0];
/** the measuring string: a cord of short pieces that can hang (sag) or stand tight */
export function cord(n = 16) {
  const g = new T.Group(), P = []; for (let i = 0; i < n; i++) { const o = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 1, 6), mt().rope); o.castShadow = true; g.add(o); P.push(o); }
  const a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3(0, 1, 0), d = new T.Vector3();
  g.userData.set = (A, B, sag) => { const at = (u, o) => o.set(A[0] + (B[0] - A[0]) * u, Math.max(0.03, A[1] + (B[1] - A[1]) * u - sag * 4 * u * (1 - u)), A[2] + (B[2] - A[2]) * u);
    P.forEach((o, i) => { at(i / n, a); at((i + 1) / n, b); d.subVectors(b, a); const L = d.length() || 1e-3; o.scale.set(1, L * 1.03, 1); o.position.addVectors(a, b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(up, d.divideScalar(L)); }); };
  return g;
}
export const stake = (x) => { const g = new T.Group(); g.position.set(x, 0, STR.z); box(0.11, 0.95, 0.11, mt().light, 0, 0.47, 0, g); return g; };
/** what stands after a visit, three sections of it: 1 = the string and the sockets, 2 = the posts and their rails */
export function standing(part) {
  const g = new T.Group(); if (part < 1) return g; const X = [0, SP, 2 * SP, 3 * SP];
  if (part === 1) {   // (the first section one bay, the others two: in each the child cuts a socket and the master another)
    let a = STR.x0; g.add(stake(a)); for (const e of [STR.x1, STR.x1 + 2 * SP, STR.x1 + 4 * SP]) { const c = cord(); c.userData.set([a, STR.y, STR.z], [e, STR.y, STR.z], 0); g.add(c, stake(e)); a = e; }
    for (let i = 0; i < 6; i++) g.add(socket(i * SP)); return g;
  }
  for (const x of [4 * SP, 5 * SP]) if (part === 2) g.add(socket(x));   // (the next two wait, cut and empty)
  for (const x of X) { const p = post(); p.position.x = x; g.add(p, wedges(x)); }
  for (const x of X.slice(0, 3)) for (const y of RAIL_Y) { const r = rail(); r.position.set(x + SP / 2, y, 0); g.add(r); }
  return g;
}
export function dropGroup(g) { try { if (g.parent) g.parent.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); } catch (e) { /* */ } }
