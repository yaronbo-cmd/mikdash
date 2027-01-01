/* ── knisa (27.12.2026) ── olam/knisa-har.js — THE FAMILY ON THE FAR HILL (ירון 27.12: "שוט ארוך שגם מחוץ למקדש מקבלים את קרן השמש המשתקפת
 * מההליני... משפחה על גבעה רחוקה צופה פני בית המקדש"). The eye rises from the court, flies back over the eastern wall and the Kidron and comes
 * to rest behind a family on the Mount of Olives; a ray from the lamp reaches them, and they too know that the time of the Shema has come.
 * From the sources: the sign is "for the rest of the people of Jerusalem" (Yoma 37b); from the head of this hill one sees the Heichal's opening,
 * for the eastern wall is low (Middot 2:4). המחשה: that its light came this far, the family, where they stand and what each of them does. */
import * as THREE from 'three';
import { ambientDmut } from '../dmuyot/index.js';
import { GOVA } from '../dmuyot/gova.js';
import { overEyes } from '../dmuyot/shma.js';
import { trunkGeo } from './tnu-etz.js';
import { loadKli } from '../dmuyot/kelim.js';
import { spray, leaves, crown, patch, limestone, rockGeo, tuft, age, REAL } from '../../look/teva.js';
import { groundMeshH } from '../../world.js';
import { quarter } from '../../batim.js';
import { starTex } from '../../look/zricha.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const LAMP = new THREE.Vector3(-83.3, 52.8, 0.4), AT = [1180, -60], KID = 0.72, DOWN = new THREE.Vector3(0, -1, 0), HAZE = new THREE.Color('#CFC6CE');
/** seconds: the flight, the rest behind them till the cut to their faces, the end */
export const HAR = { fly: 7.2, turn: 10.6, end: 19.0 };
// x, z from the family's place; id; height (of a man's); what the arm does first: p = points, h = a hand on the girl's shoulder; seconds after we see their faces: the hand goes over the eyes
const MISHPACHA = [[0, 0.4, 'ole-regel', 1, '', 0.4], [0.2, 2.0, 'yeled', KID, 'p', 1.2], [0.5, -2.5, 'isha-ola-regel', 1, 'h', 0.9], [0.1, -3.75, 'yalda-a', KID, '', 1.4], [2.0, 4.0, 'ole-regel-zaken', 1, '', 0.65]];

export function har(G) {
  const g0 = new THREE.Group(); g0.visible = false; G.add(g0); const st = { t: -1 }, [X0, Z0] = AT, y0 = groundMeshH(X0, Z0);
  // a long morning shadow down the slope (the sun is behind them; the game's own shadows reach only the court)
  const shT = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 32; const q = c.getContext('2d'), im = q.createImageData(128, 32); for (let y = 0; y < 32; y++) for (let x = 0; x < 128; x++) { const u = x / 127, v = Math.abs(y / 31 * 2 - 1); im.data[(y * 128 + x) * 4 + 3] = 150 * ss(1, 0.35, v) * ss(0, 0.04, u) * Math.pow(1 - u, 1.3); } q.putImageData(im, 0, 0); return new THREE.CanvasTexture(c); })();
  const shM = new THREE.MeshBasicMaterial({ map: shT, color: '#2A1E2E', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: THREE.DoubleSide });
  const shadow = (x, z, h) => {
    const n = 12, L = h * 5, P = [], V = [], I = [], b = new THREE.BufferGeometry();
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) { const px = x + 0.25 - L * i / n, pz = z + s * 0.62 - 0.2 * L * i / n; P.push(px, groundMeshH(px, pz) + 0.12, pz); V.push(i / n, s * 0.5 + 0.5); }
    for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(V, 2)); b.setIndex(I); const m = new THREE.Mesh(b, shM); m.renderOrder = 2; g0.add(m);
  };
  const girl = new THREE.Vector3();
  for (const [dx, dz, id, k, act, when] of MISHPACHA) {
    const g = new THREE.Group(), x = X0 + dx, z = Z0 + dz, H = GOVA.adam * k, R = new THREE.Vector3(); g.position.set(x, groundMeshH(x, z), z); g.rotation.y = Math.atan2(LAMP.x - x, LAMP.z - z); g0.add(g); shadow(x, z, H);
    let cover; try { cover = overEyes(ambientDmut(g, id, H), id); } catch (e) { continue; }
    if (id === 'yalda-a') girl.set(x - 0.05, g.position.y + H * 0.84, z + 0.3);
    const point = () => ({ R: g.localToWorld(R.set(-0.14 * H, 0.98 * H, 0.5 * H)), L: null, pole: DOWN, lean: false }), hand = { R: girl, L: null, pole: DOWN, lean: false };
    g.userData.dmutReach = () => (st.t > HAR.turn + when ? cover() : act === 'p' && st.t > 5.6 ? point() : act === 'h' ? hand : null);
  }
  // the hill round them (look/teva.js): soil, olives, grass, bare rock
  const lfs = spray(512, 44, 52, 77), soilM = patch(X0 - 34, X0 + 62, Z0 - 46, Z0 + 46, groundMeshH); g0.add(soilM);
  { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), cc = new THREE.Color(), inst = (geo, mat, L, col) => { const m = new THREE.InstancedMesh(geo, mat, L.length); L.forEach(([x, y, z, sx, sy, sz, rot], i) => { p.set(x, y, z); s.set(sx, sy, sz); q.setFromAxisAngle(up, rot); M.compose(p, q, s); m.setMatrixAt(i, M); if (col) m.setColorAt(i, col(i)); }); m.frustumCulled = false; g0.add(m); return m; }, f = (i, k) => (i * k) % 1;
    const E = [[8, -17.5, 1.05], [-6, 15.5, 1.15], [26, 9, 1.0], [34, -13, 1.2], [44, 20, 1.1], [52, -2, 1.25], [18, -30, 1.1], [-26, -24, 1.0], [-30, 21, 0.95]].map(([x, z, k], i) => [X0 + x, groundMeshH(X0 + x, Z0 + z), Z0 + z, k, i * 1.9]), lf = leaves(lfs, 'zayit');
    inst(crown(77, 24, 15, 0.52), lf, E.map(([x, y, z, k, a]) => [x, y + 5.7 * k, z, 4.3 * k, 3.7 * k, 4.3 * k, a]), (i) => cc.setRGB(1.0 + 0.12 * f(i, 0.618), 1.0 + 0.08 * f(i, 0.414), 0.92 + 0.1 * f(i, 0.755)));
    const [stone, stoneN] = limestone(), bark = new THREE.MeshStandardMaterial({ map: stone, normalMap: stoneN, normalScale: new THREE.Vector2(2, 2), color: '#8A7862', roughness: 1 }), far = E.filter((_, i) => i > 3);
    inst(trunkGeo(), bark, far.map(([x, y, z, k, a]) => [x, y - 0.4, z, k, 1.5 * k, k, a])); for (const [x, , z] of E) shadow(x, z, 5);
    loadKli('k11-etz-zayit').then((src) => { let m = null; src.updateMatrixWorld(true); src.traverse((n) => { if (n.isMesh && !m) m = n; }); if (!m) return; const mt = m.material.clone(); mt.metalness = 0; mt.roughness = 1; mt.color.set('#C9BBA6'); const g = m.geometry.clone(); for (const k of ['position', 'normal']) { const a = g.attributes[k], f = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) f.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3); g.setAttribute(k, new THREE.BufferAttribute(f, 3)); }   // (the file's numbers are packed into −1…1)
      g.applyMatrix4(m.matrixWorld).translate(0, 0.95, 0); inst(g, mt, E.slice(0, 4).map(([x, y, z, k, a]) => [x, y - 0.25, z, 3.5 * k, 3.5 * k, 3.5 * k, a + 0.7])); }).catch(() => { inst(trunkGeo(), bark, E.slice(0, 4).map(([x, y, z, k, a]) => [x, y - 0.4, z, k, 1.5 * k, k, a])); });
    const free = (x, z, m = 0) => !(Math.abs(z - Z0) < 6.5 + m && x > X0 - 15 && x < X0 + 4 + m || x > X0 + 24 && Math.abs(z - Z0 + 2) < 4);
    const S = [], B = []; for (let i = 0; i < 120; i++) { const x = X0 - 24 + 74 * f(i, 0.61803), z = Z0 - 28 + 56 * f(i, 0.41421); if (!free(x, z)) continue; const k = 0.16 + 0.8 * Math.pow(f(i, 0.7548), 4); if (i % 4) S.push([x, groundMeshH(x, z) - 0.12 * k, z, k * 1.35, k * 0.75, k, i]); else B.push([x, groundMeshH(x, z) + 0.12, z, 0.7 + k * 0.9, 0.55 + 0.5 * k, 0.7 + k * 0.9, i]); }
    inst(rockGeo(), new THREE.MeshStandardMaterial({ map: stone, normalMap: stoneN, normalScale: new THREE.Vector2(1.4, 1.4), color: '#EDE4D4', roughness: 1 }), S); inst(crown(31, 9, 9, 0.62), lf, B, (i) => cc.setRGB(0.95, 0.88 + 0.1 * f(i, 0.6), 0.78));
    const rn = (i) => { const q = Math.sin(i * 127.1 + 3.7) * 43758.5; return q - Math.floor(q); }, T0 = [], [tg, tt] = tuft(); for (let i = 0; i < 4200; i++) { const x = X0 - 24 + 70 * rn(i), z = Z0 - 30 + 60 * rn(i + 0.37), w = Math.sin(x * 0.42 + 1.7 * Math.sin(z * 0.23)) * Math.sin(z * 0.37 + 1.2 * Math.sin(x * 0.19)); if (w < 0.12 - 0.5 * f(i, 0.29) || x > X0 + 24 && Math.abs(z - Z0 + 2) < 2.5) continue; const near = free(x, z) ? 1 : 0.5, k = near * (0.32 + 0.5 * Math.pow(rn(i + 0.71), 2)); T0.push([x, groundMeshH(x, z), z, k * 1.7, k, k * 1.7, i]); }
    inst(tg, leaves(tt, 'esev'), T0, (i) => cc.setRGB(0.85 + 0.25 * f(i, 0.31), 0.85 + 0.2 * f(i, 0.57), 0.8));
    // the slopes of the Kidron below them: scrub and olives, seen from the air
    const K = []; for (let i = 0; i < 1300; i++) { const x = 320 + 820 * rn(i * 1.7 + 11), z = Z0 - 330 + 660 * rn(i * 2.3 + 5), w = Math.sin(x * 0.021 + 2 * Math.sin(z * 0.013)) * Math.sin(z * 0.018 + 1); if (w < -0.1 + 0.4 * rn(i + 0.2) || x < 465 || x > X0 - 40 && Math.abs(z - Z0) < 40) continue; const k = i % 5 ? 0.8 + 1.5 * rn(i + 0.9) : 3 + 1.6 * rn(i + 0.9); K.push([x, groundMeshH(x, z) + 0.45 * k, z, k, k * 0.8, k, i]); }
    inst(crown(31, 9, 4, 0.8), lf, K, (i) => cc.setRGB(0.8 + 0.2 * f(i, 0.6), 0.85, 0.7)); }
  // houses at the foot of the eastern wall (ירון 27.12: "בתחתית החומה חסר בתי העיר"; המחשה), rows that go down with the slope, a way left open from the gate's stairs
  { const L = [], rn = (i) => { const q = Math.sin(i * 91.7 + 5.1) * 43758.5; return q - Math.floor(q); }, KEY = ['slope', 'two', 'court', 'one', 'tall', 'row', 'slope', 'vault', 'two', 'one']; let i = 0;
    for (let k = 0; k < 7; k++) for (let z = -420 + 9 * rn(k); z < 470;) { i++; const w = 15 + 7 * rn(i), d = 16 + 4 * rn(i + 0.4), x = 309 + k * 23 + 4 * Math.sin(z / 47 + k) + 3 * (rn(i + 0.8) - 0.5), zz = z + w / 2, way = 82 + 14 * Math.sin(k * 0.9); z += w + (rn(i + 0.2) < 0.22 ? 7 : 0.6); if (Math.abs(zz - way) < 7 + w / 2 || rn(i + 0.6) < 0.05 + 0.05 * k) continue; L.push([x, zz, Math.PI / 2 + 0.16 * (rn(i + 0.5) - 0.5), w, d, KEY[Math.floor(rn(i + 0.3) * 10)]]); }
    for (const m of quarter(L, 41, matchMedia('(pointer:coarse)').matches)) g0.add(m); }
  // the wall, the slopes and the houses grow old while we look from here
  const world = [], old = []; { let r = G; while (r.parent) r = r.parent; r.traverse((o) => { const m = o.isMesh && o.material; if (m && !Array.isArray(m) && m.alphaMap && m.customProgramCacheKey() === 'etz10' && !old.some((q) => q[0] === m)) old.push([m, m.map, m.alphaMap, m.color.clone()]); if (!m || Array.isArray(m) || !m.map || !m.isMeshStandardMaterial) return; if (o.geometry.attributes.position.count === 261 * 261) world.push([m, 'earth']); else if (/^even-/.test(m.name)) world.push([m, 'wall']); }); for (const [m, k] of world) age(m, k); st.fog = r.fog; st.fogC = r.fog && r.fog.color.clone(); }
  // the ray: a thin warm ribbon that always turns to the eye; it runs out from the lamp and reaches them as the eye comes to rest
  const n = 60, rg = new THREE.BufferGeometry(), T = [], I = []; for (let i = 0; i <= n; i++) T.push(i / n, -1, i / n, 1); for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  rg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(T.length / 2 * 3), 3)); rg.setAttribute('aT', new THREE.Float32BufferAttribute(T, 2)); rg.setIndex(I);
  const U = { a: { value: LAMP }, b: { value: new THREE.Vector3(X0 - 1, y0 + 2.9, Z0 + 0.6) }, uH: { value: 0 }, uK: { value: 0 }, uT: { value: 0 } };
  const ray = new THREE.Mesh(rg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec2 aT; uniform vec3 a, b; uniform float uH; varying vec2 vT; varying float vN; void main(){ float t = pow(aT.x, 0.5) * uH; vec3 p = mix(a, b, t), d = normalize(b - a), e = cameraPosition - p; float L = length(e); vec3 s = normalize(cross(d, e)); p += s * aT.y * max(mix(0.7, 1.3, t), L * 0.0028); vT = vec2(t, aT.y); vN = smoothstep(2.0, 7.0, L); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }',
    fragmentShader: 'uniform float uH, uK, uT; varying vec2 vT; varying float vN; void main(){ float v = 1.0 - abs(vT.y), c = v * v * 0.55 + pow(v, 8.0) * 0.9; float h = 1.0 - smoothstep(uH - 0.004, uH, vT.x); gl_FragColor = vec4(vec3(1.0, 0.72, 0.32) * c * h * uK * vN * (0.85 + 0.15 * sin(uT * 3.0 + vT.x * 30.0)), 1.0); }' }));
  ray.frustumCulled = false; ray.renderOrder = 25; g0.add(ray);
  // flecks of it round them
  const N = 46, P = new Float32Array(N * 3), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const pm = new THREE.PointsMaterial({ map: starTex(), color: '#FFC565', size: 0.5, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), pts = new THREE.Points(pg, pm); pts.frustumCulled = false; g0.add(pts);
  const li = new THREE.PointLight('#FFB47A', 0, 40, 1.0); li.position.set(X0 - 9, y0 + 5.5, Z0 + 1); g0.add(li);
  const way = new THREE.CatmullRomCurve3([[-16, 54, -33], [60, 104, -40], [330, 160, -50], [760, 176, -58], [1090, 170, -61], [1212, groundMeshH(1212, -62) + 4.4, -62]].map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  return {
    show(on) { g0.visible = on; st.t = on ? 0 : -1; REAL.value = on ? 1 : 0; for (const [m, a, b, c] of old) { m.map = on ? lfs[0] : a; m.alphaMap = on ? lfs[1] : b; if (on) m.color.setScalar(2.6); else m.color.copy(c); } if (st.fog) { if (on) st.fogC.copy(st.fog.color); else st.fog.color.copy(st.fogC); } },
    /** moves time on and sets the eye and what it looks at; returns { fov, far } */
    tick(dt, E, A) {
      st.t += dt; const t = st.t; if (st.fog) st.fog.color.copy(st.fogC).lerp(HAZE, 0.75 * ss(0, 3, t)); const c = clamp(t / HAR.fly), u = 1 - Math.pow(1 - (0.55 * ss(0, 1, c) + 0.45 * c), 1.35), hit = ss(HAR.fly - 1.1, HAR.fly + 0.5, t);
      U.uH.value = 1.006 * clamp(t / (HAR.fly - 0.6)); U.uK.value = (t < HAR.turn ? (0.35 + 0.65 * hit) * ss(0.2, 1.2, t) : 0.5 - 0.22 * ss(0.9, 3, t - HAR.turn)); U.uT.value = t; li.intensity = 34 * hit * (0.88 + 0.12 * Math.sin(t * 7) * Math.sin(t * 4.3)); pm.opacity = 0.9 * hit;
      if (hit > 0) { for (let i = 0; i < N; i++) { const q = (t * (0.07 + 0.05 * ((i * 0.618) % 1)) + i * 0.7548) % 1; P[i * 3] = X0 - 11 + 15 * q; P[i * 3 + 1] = y0 + 0.6 + 6.2 * ((i * 0.317) % 1) + 0.3 * Math.sin(t * 1.7 + i); P[i * 3 + 2] = Z0 - 9 + 18 * ((i * 0.41421) % 1); } pg.attributes.position.needsUpdate = true; pm.size = 0.45 + 0.12 * Math.sin(t * 9); }
      if (t < HAR.turn) { way.getPoint(u, E); E.x -= 0.5 * Math.max(0, t - HAR.fly); A.set(-80, mix(56, -10, ss(0.45, 1, u)) - 95 * ss(0.4, 0.68, u) * (1 - ss(0.78, 1, u)), mix(-6, -8, u)); return { fov: mix(56, 21, ss(0.02, 0.98, u)), far: ss(0.1, 0.8, u) }; }
      const q = t - HAR.turn; E.set(X0 - 10.2 + 0.1 * q, 0, Z0 + 6.4 - 0.2 * q); E.y = groundMeshH(E.x, E.z) + 3.5; const n1 = ss(0.9, 4.2, q); A.set(X0 - 1.2, y0 + 2.25 + 0.35 * n1, Z0 + 0.1 + 0.35 * n1); return { fov: 36 - 9 * n1, far: 1 };   // (from the side: the ray comes in from the left and lies on them)
    },
  };
}
