// People, priests, Levites, doves, fire and the column of smoke. Also the shared animal herd (animals.js) and blob
// shadows, and the hook through which the service layer (avodah3d.js) is advanced every frame (addUpdater).
import { GOVA1 } from './game/dmuyot/gova.js'; import { leviId, DU } from './game/olam/leviim/duchan.js';   // ── leviim ──
import { OR } from './game/olam/tnu-or.js';
import * as THREE from 'three';
import { flock } from './game/olam/yona-karov.js';
import { rng } from './util.js';
import { MENOROT } from './temple.js';
import { createAnimals, Blobs } from './animals.js';
import { createActors } from './actors.js';   // ── m168o ── (the day's crowd: Meshy figures only)
import { setCam } from './light28.js';   // ── light28 ── ── /light28 ──


function particleMat(tex, color, additive) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, color: { value: color }, scale: { value: 600 }, uNear: { value: additive ? 1 : 0 } },   // ── light28 ── (uNear) ── /light28 ──
    // ── light28 ── an additive glow dims with the camera's distance, per particle (light28.js nearDim: full at 40 amot, 0.12 at 6 and nearer):
    // a torch's or a lamp's sprites seen from a close camera no longer stack into a white blob (the owner's shot 2, the pen at dawn)
    vertexShader: `attribute float size; attribute float alpha; varying float vA; uniform float scale; uniform float uNear;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vA = max(alpha, 0.0) * mix(1.0, 0.12 + 0.88 * clamp((length(mv.xyz) - 6.0) / 34.0, 0.0, 1.0), uNear);
        float ps = size * scale / max(1.0, -mv.z); float pm = 0.3 * scale; if (uNear < 0.5 && ps > pm) { vA *= pm / ps * clamp(1.6 - ps / (3.2 * pm), 0.0, 1.0); ps = pm; } gl_PointSize = ps; /* a puff close to the eye was a veil over the whole picture */ vec4 cp = projectionMatrix * mv, np = projectionMatrix * (mv + vec4(0.0, 0.0, min(ps * max(1.0, -mv.z) / scale * 0.6, -mv.z * 0.5), 0.0)); cp.z = np.z / np.w * cp.w; gl_Position = cp; /* (its whole ball stands before the ground: it was cut there in straight lines) */ }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 color; varying float vA;
      void main(){ vec4 t = texture2D(map, vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y)); gl_FragColor = vec4(color * t.rgb, t.a * vA); }`,
    transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

class Emitter {
  constructor(n, mat, spawn, step) {
    this.n = n; this.spawn = spawn; this.step = step;
    this.pos = new Float32Array(n * 3); this.size = new Float32Array(n); this.alpha = new Float32Array(n);
    this.age = new Float32Array(n); this.life = new Float32Array(n); this.seed = new Float32Array(n);
    this.v = new Float32Array(n * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('size', new THREE.BufferAttribute(this.size, 1));
    g.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1));
    this.points = new THREE.Points(g, mat); this.points.frustumCulled = false;
    for (let i = 0; i < n; i++) { this.spawn(this, i); this.age[i] = Math.random() * this.life[i]; }
  }
  update(dt, t) {
    for (let i = 0; i < this.n; i++) {
      this.age[i] += dt;
      if (this.age[i] >= this.life[i]) { this.spawn(this, i); this.age[i] = 0; }
      this.step(this, i, dt, t);
    }
    const a = this.points.geometry.attributes;
    a.position.needsUpdate = true; a.size.needsUpdate = true; a.alpha.needsUpdate = true;
  }
}

export function buildLife(scene, tex) {
  const r = rng(2024);
  const PIL = ['#8C5A3C', '#3F5F8C', '#7A3E3E', '#C9A66B', '#556B3A', '#E0D7C5', '#6B4E7A', '#B55A3A', '#D8C9A8', '#2F4F4F', '#9E7B4F', '#4E6E8E'].map((c) => new THREE.Color(c));
  const WHITE = new THREE.Color('#FBF9F2'), LEVI = new THREE.Color('#EFE9DB');
  const pil = () => PIL[Math.floor(r() * PIL.length)];
  const SKIN = ['#D6A47A', '#C58C60', '#E2B48A', '#B97F55'].map((c) => new THREE.Color(c));
  const CLOTH = ['#EDE6D6', '#D9CBAE', '#B8A07A', '#8C6E4E', '#F2EEE6'].map((c) => new THREE.Color(c));
  const rect = (x0, x1, z0, z1) => [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)];
  const gauss = () => (r() + r() + r() - 1.5) * 1.4;

  /* ── static crowd ── */
  const st = [];   // [x,y,z,rot,color]
  const add = (x, y, z, c) => st.push([x, y, z, r() * 6.28, c]);
  for (let i = 0; i < 300; i++) {
    let x, z;
    if (i < 140) { const c = i % 2 ? [-101, 316] : [31, 316]; x = c[0] + gauss() * 22; z = c[1] - Math.abs(gauss()) * 30; }
    else[x, z] = rect(-256, 234, 100, 322);
    add(x, 0, z, pil());
  }
  for (let i = 0; i < 90; i++) { const [x, z] = rect(172, 236, -436, 318); if (Math.abs(z) < 95 && x < 172) continue; add(x, 0, z, pil()); }
  for (let i = 0; i < 110; i++) { const [x, z] = rect(-256, 232, -438, -100); add(x, 0, z, pil()); }
  for (let i = 0; i < 50; i++) { const [x, z] = rect(-257, -216, -436, 318); add(x, 0, z, pil()); }
  for (let i = 0; i < 90; i++) {
    const k = i % 3;
    const [x, z] = k === 0 ? rect(-291, -267, -460, 315) : k === 1 ? rect(244, 268, -460, 315) : rect(-280, 255, -471, -447);
    add(x, 0, z, pil());
  }
  for (let i = 0; i < 110; i++) { const [x, z] = rect(-290, 268, 336, 391); add(x, 0, z, pil()); }
  for (let i = 0; i < 50; i++) { const s = r() < 0.5 ? -1 : 1; add(-200 + r() * 354, 6, s * (75.5 + r() * 7.5), pil()); }
  for (let i = 0; i < 150; i++) { const [x, z] = rect(48, 99, -60, 60); add(x, 6, z, pil()); }
  for (let i = 0; i < 8; i++) { const [x, z] = rect(106, 138, 32, 64); add(x, 6, z, pil()); }
  // Levites on the fifteen steps
  for (const j of [1, 4, 7, 10, 13]) for (let q = 0; q < 8; q++) { const R = 6 + 0.5 * j + 0.25, ph = -1.2 + q * (2.4 / 7); add(10 + R * Math.cos(ph), 13.5 - 0.5 * j, R * Math.sin(ph), LEVI); }
  // Israelites in Ezrat Yisrael, Levites on the Duchan
  for (let i = 0; i < 44; i++) { const [x, z] = rect(-7.4, -0.8, -62, 62); add(x, 13.5, z, pil()); }
  for (let z = -42; z <= 42; z += 4.2) add(-11.4, 16, z, LEVI);
  // priests in the Azara — standing by the walls and on the south side, off the paths of the service (world.avodah):
  // the rings and tables, the kevesh, the altar and the kiyor are left to the kohanim at work
  for (let i = 0; i < 12; i++) { const [x, z] = rect(-150, -100, 45, 62); add(x, 16, z, WHITE); }
  for (let i = 0; i < 8; i++) { const [x, z] = rect(-145, -100, -65, -59); add(x, 16, z, WHITE); }
  for (let i = 0; i < 8; i++) { const [x, z] = rect(-24, -13, 48, 63); add(x, 16, z, WHITE); }
  for (const [x, z] of [[-26, -11], [-33, -13]]) add(x, 25, z, WHITE);            // tending the great fire
  for (const [x, z, y] of [[-74, -22, 22], [-74, 22, 22], [-73, -40, 22]]) add(x, y, z, WHITE);
  for (let i = 0; i < 4; i++) { const [x, z] = rect(-112, -76, -100, -92); add(x, 0, z, pil()); }   // shepherds with their flock
  // while the Temple is being built only a few pilgrims wander the new platform: put a sparse subset first
  st.forEach((a, i) => { a.push(i < 750 && i % 14 === 3); });
  st.sort((a, b) => (b[5] ? 1 : 0) - (a[5] ? 1 : 0));
  const FEW = st.filter((a) => a[5]).length;

  // ── m168o ── (ירון 16.12: "סריקת דמויות גלילים ותעיף אותן לחלוטין מהקוד"): the old instanced cylinder crowd (its geometry, its
  // bowing shader) is deleted. The day's crowd is an actors.js cast: every person is drawn as a Meshy figure when near the camera
  // (dmuyot/crowd-dmut.js, the nearest DAY_MAX), the rest are not drawn. The places, the phases and the bow stay as they were.
  const DAY_MAX = 24;
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);   // (the doves')
  // (in the courts: the Chel, Ezrat Nashim and the azara, but not the Levites singing on the steps: they bow with the prostration)
  const inCourts = (x, y, z, c) => y >= 5.9 && x > -205 && x < 160 && Math.abs(z) < 86 && c !== LEVI;
  // (the floor as the world draws it, cached on a 2-amah grid: the courts stand higher than the old crowd's fixed heights)
  const gC = new Map();
  // ── tzevet-5 ── (F9-45: on the fifteen steps and the duchan's a cell of 2 amot covers four steps: half an amah there; ?pB=0 = as before)
  const STEP5 = !/[?&#]pB=0\b/.test(location.search + location.hash);
  const floorAt = (x, z, y0) => { const k = STEP5 && x > -14 && x < 32 && Math.abs(z) < 24 ? 5e8 + Math.round(x * 2) * 100000 + Math.round(z * 2) : Math.round(x / 2) * 100000 + Math.round(z / 2); let y = gC.get(k); if (y === undefined) { try { const f = globalThis.__OLAM && globalThis.__OLAM.floor ? globalThis.__OLAM.floor(x, z) : null; y = Number.isFinite(f) ? f : null; } catch (e) { y = null; } if (y !== null) gC.set(k, y); } return y === null || y === undefined ? y0 : Math.max(y, y0); };
  setInterval(() => gC.clear(), 30000);
  const cast = createActors({ scene, ground: (x, z) => floorAt(x, z, 0), max: 8, maxItems: 8, dmutMax: DAY_MAX, tag: 'life' });
  const kindOf = (c, i) => (c === WHITE ? 'kohen' : c === LEVI ? 'levite' : i % 3 === 1 ? 'woman' : 'pilgrim');
  // ── leviim ── (forty with empty hands looked every way: twenty on the steps now, their faces to the court of the women, each with his instrument or his voice; on the duchan the
  // twelve of olam/hamon.js stand in the middle, these go on from them on both sides, "and they may add without end", Arakhin 2:6)
  let n9 = 0;
  const levi9 = (a, x, z) => { const up = x > 0, i = n9++; a.dmutId = leviId(i, 3); a.cast = true; if (up) { const j = Math.round((Math.hypot(x - 10, z) - 6.25) * 2), q9 = Math.round((Math.atan2(z, x - 10) + 1.2) / (2.4 / 7)); if ((q9 + (j - 1) / 3) % 2) { a.cleared = a.off9 = true; return; } a.yaw = Math.PI / 2 - 0.3 * Math.atan2(z, x - 10); a.neg = { maalot: true, kind: ['shir', 'kinor', 'nevel', 'shir', 'kinor'][i % 5], song: (t) => (t / 50) % 1 < 0.75 }; }
    else { if (Math.abs(z) < 13) { a.cleared = a.off9 = true; return; } a.x = DU.up[0]; a.yaw = -Math.PI / 2; a.neg = { duchan: true, kind: i % 3 ? 'shir' : 'kinor', song: (t) => (t / 64) % 1 < 0.8 }; } };
  const people = st.map(([x, y, z, rot, c], i) => { const a = cast.add(kindOf(c, i), x, z, { ground: (X, Z) => floorAt(X, Z, y), yaw: rot, col: c === WHITE || c === LEVI ? undefined : '#' + c.getHexString() }); a.court = inCourts(x, y, z, c); a.visT = a.vis = 0; if (GOVA1 && c === LEVI) levi9(a, x, z); return a; });
  const showN = (list, n) => list.forEach((a, i) => { a.visT = i < n && !a.cleared ? 1 : 0; });

  /* ── walkers ── */
  const zones = [
    { x0: -256, x1: 234, z0: 100, z1: 322, y: 0, n: 64 },
    { x0: 172, x1: 236, z0: -436, z1: 318, y: 0, n: 22 },
    { x0: -256, x1: 232, z0: -438, z1: -100, y: 0, n: 30 },
    { x0: -257, x1: -216, z0: -436, z1: 318, y: 0, n: 10 },
    { x0: 48, x1: 99, z0: -60, z1: 60, y: 6, n: 26 },
    { x0: -20.5, x1: -12, z0: 20, z1: 62, y: 16, n: 6, priest: true },
  ];
  const W = [];
  zones.forEach((Z, zi) => { for (let k = 0; k < Z.n; k++) { const [x, z] = rect(Z.x0, Z.x1, Z.z0, Z.z1); W.push({ zi, x, z, y: Z.y, tx: x, tz: z, sp: 1.6 + r() * 1.1, ph: r() * 6.28, c: Z.priest ? WHITE : pil(), kev: false }); } });
  // (on the eastern half of the kevesh only: the limbs lie on its lower western half, Tamid 4:3)
  for (let k = 0; k < 4; k++) W.push({ kev: true, x: -35.5 + r() * 4.5, z: 12 + r() * 30, dir: r() < 0.5 ? 1 : -1, sp: 1.3 + r() * 0.6, ph: r() * 6.28, c: WHITE });
  W.forEach((w, i) => { w.few = !w.kev && w.zi <= 3 && i % 5 === 1; });
  W.sort((a, b) => (b.few ? 1 : 0) - (a.few ? 1 : 0));
  const WFEW = W.filter((w) => w.few).length;
  const walkers = W.map((w, i) => { const a = cast.add(w.c === WHITE ? 'kohen' : kindOf(w.c, i), w.x, w.z, { ground: (X, Z) => floorAt(X, Z, w.y), col: w.c === WHITE ? undefined : '#' + w.c.getHexString() }); a.visT = a.vis = 0; a.wk = 1; return a; });
  let walkersOn = true;

  /* ── the herd (animals.js): lambs brought for offerings wait with their shepherds on the Mount, north of the Chel ── */
  const blobs = new Blobs(scene, 512);
  const animals = createAnimals({ scene, blobs, ground: () => 0 });
  for (let i = 0; i < 26; i++) { const [x, z] = rect(-110, -78, -100, -93); animals.add(i % 9 === 4 ? 'ram' : i % 7 === 3 ? 'goat' : 'lamb', x, z, { y: 0, calm: true, wander: { x0: -110, x1: -78, z0: -100, z1: -93 } }); }

  /* ── doves ── */
  // ── people7 ── a rock dove that reads from above as well as against the sky: pale wings darkening to grey tips, a grey tail
  // fan and a small head (still one draw call; vertex colours)
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    0, 0, -0.9, -2.2, 0.35, 0.2, 0, 0, 0.7, 0, 0, -0.9, 0, 0, 0.7, 2.2, 0.35, 0.2,          // the wings
    0, 0.02, -0.7, -0.45, 0.02, -1.7, 0.45, 0.02, -1.7,                                       // the tail
    -0.16, 0.05, 0.6, 0.16, 0.05, 0.6, 0, 0.1, 1.2]), 3));                                    // the head
  const DC = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, dW = DC('#F4F2EE'), dT = DC('#6F777F'), dB = DC('#D8DADC'), dH = DC('#8C949C');
  dg.setAttribute('color', new THREE.BufferAttribute(new Float32Array([...dB, ...dT, ...dW, ...dB, ...dW, ...dT, ...dB, ...dT, ...dT, ...dH, ...dH, ...dH]), 3));
  dg.computeVertexNormals();
  // ── tzevet-10 ── (?or=0 = the flat paper bird) a round body, a neck and head with a bill, wings of two joints with flight feathers' tips, and a fanned tail; and a bird that comes near the eye shrinks away instead of crossing the screen like a kite
  if (OR) {
    const P = [], C = [], tri = (a, b, c, ca, cb, cc) => { P.push(...a, ...b, ...c); C.push(...ca, ...(cb || ca), ...(cc || ca)); };
    const RG = [[-0.95, 0.07, 0.03], [-0.6, 0.2, 0], [-0.1, 0.29, -0.03], [0.35, 0.24, 0], [0.62, 0.14, 0.06], [0.82, 0.13, 0.12], [1.0, 0.09, 0.13], [1.08, 0.03, 0.11], [1.2, 0.008, 0.08]], N7 = 7, col = (i, k) => i >= 7 ? DC('#5A4A44') : i >= 4 ? dH : (Math.sin(k / N7 * 6.283) > 0 ? dW : dB), at = (i, k) => { const [z, R7, y] = RG[i], a7 = k / N7 * 6.283; return [Math.cos(a7) * R7, y + Math.sin(a7) * R7 * 0.9, z]; };
    for (let i = 0; i < RG.length - 1; i++) for (let k = 0; k < N7; k++) { tri(at(i, k), at(i + 1, k), at(i, k + 1), col(i, k), col(i + 1, k), col(i, k + 1)); tri(at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), col(i + 1, k), col(i + 1, k + 1), col(i, k + 1)); }
    for (const sd of [-1, 1]) {
      const v = (x, y, z) => [x * sd, y, z], A7 = v(0.12, 0.1, 0.45), B7 = v(0.12, 0.08, -0.45), J = v(0.95, 0.3, 0.62), K = v(0.95, 0.24, -0.4), TP = [[1.5, 0.33, 0.42, -0.42], [1.85, 0.35, 0.2, -0.4], [2.1, 0.36, -0.02, -0.38], [2.25, 0.36, -0.2, -0.36]];
      tri(A7, J, B7, dW); tri(J, K, B7, dW, dB, dB); let pf = J, pb = K; for (const [x, y, zf, zb] of TP) { const f7 = v(x, y, zf), b7 = v(x - 0.12, y - 0.04, zb), n7 = v(x - 0.3, y - 0.03, zb + 0.16); tri(pf, f7, pb, dB, dT, dT); tri(f7, b7, pb, dT, dT, dT); tri(pb, b7, n7, dT); pf = f7; pb = b7; }
    }
    for (let k = 0; k < 5; k++) { const a7 = (k - 2) * 0.17, b7 = (k - 1) * 0.17 - 0.03, o7 = [0, 0.05, -0.75], e = (q7, R7) => [Math.sin(q7) * R7, 0.05 - Math.abs(q7) * 0.05, -0.75 - Math.cos(q7) * R7]; tri(o7, e(a7 - 0.09, 0.85), e(b7 - 0.09, 0.85), dB, dT, dT); }
    dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); dg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C), 3)); dg.computeVertexNormals();
  }
  const yashan = /[?&]yonim=yashan\b/.test(globalThis.location ? location.search : ''), birds = yashan ? null : flock(16);   // ── maavar ── ירון 28.12 ("כן. תחליף"): the feathered doves (olam/yona-karov.js) here too
  const doves = birds ? birds.mesh : new THREE.InstancedMesh(dg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 16);
  const D = [...Array(16)].map(() => ({ cx: -110 + (r() - 0.5) * 120, cz: (r() - 0.5) * 140, R: 90 + r() * 170, y: 122 + r() * 50, w: (0.07 + r() * 0.07) * (r() < 0.5 ? -1 : 1), a: r() * 6.28, f: r() * 6.28 }));
  doves.frustumCulled = false; scene.add(doves); let dvEye = null; if (OR) doves.onBeforeRender = (R7, S7, c7) => { if (c7.isPerspectiveCamera) dvEye = new THREE.Vector3().setFromMatrixPosition(c7.matrixWorld); };

  /* ── fire, smoke ── */
  const FIRE = [-29.5, 25.4, -3.5], KET = [-49.5, 25.3, 6.5], NAZ = OR ? [121, 7.4, 50] : [121, 9.3, 50];
  const smokeCol = new THREE.Color('#DDD4C9');
  // "ולא נצחה הרוח את עמוד העשן" — a straight column
  const smoke = new Emitter(120, particleMat(tex.puff, smokeCol, false), (e, i) => {
    e.pos.set([FIRE[0] + (r() - 0.5) * 1.4, FIRE[1] + 1.5, FIRE[2] + (r() - 0.5) * 1.4], i * 3);
    e.life[i] = 26 + r() * 8; e.seed[i] = r();
  }, (e, i, dt, t) => {
    const k = e.age[i] / e.life[i], sm = LV.smoke;
    e.pos[i * 3 + 1] += dt * (7.2 - k * 1.8) * (0.8 + 0.2 * sm);
    e.pos[i * 3] += dt * Math.sin(t * 0.3 + e.seed[i] * 6.28) * 0.35;
    e.size[i] = (2.4 + k * 26 + e.seed[i] * 2) * (0.7 + 0.3 * sm);
    e.alpha[i] = Math.min(1, e.age[i] / 3.5) * Math.pow(1 - k, 1.0) * Math.min(0.95, 0.62 * sm);
    // ── tzevet-10 ── (object 99: a white ball half the altar wide lay over the altar and the men on it. A straight thin column now, clear low down)
    if (OR) { e.size[i] = (1.7 + k * 12 + e.seed[i] * 1.4) * (0.7 + 0.3 * sm); e.alpha[i] *= 0.62; }
  });
  const flameCol = new THREE.Color(3.2, 1.55, 0.55);
  const spawnAt = (P, spread, life) => (e, i) => {
    e.pos.set([P[0] + (r() - 0.5) * spread, P[1], P[2] + (r() - 0.5) * spread], i * 3);
    e.life[i] = life * (0.6 + r() * 0.6); e.seed[i] = 0.6 + r() * 0.8;
  };
  const flameStep = (h, s) => (e, i, dt) => { const k = e.age[i] / e.life[i]; e.pos[i * 3 + 1] += dt * h; e.size[i] = s * e.seed[i] * (1 - k * 0.6); e.alpha[i] = Math.sin(Math.PI * k) * 0.95; };
  const fm = particleMat(tex.flame, flameCol, true);
  const greatStep = (e, i, dt) => { const k = e.age[i] / e.life[i], f = LV.fire; e.pos[i * 3 + 1] += dt * 6.5 * (0.7 + 0.3 * f); e.size[i] = 5.2 * e.seed[i] * (1 - k * 0.6) * (0.55 + 0.45 * f); e.alpha[i] = Math.sin(Math.PI * k) * Math.min(1, 0.95 * f); };
  // the great fire has its own material so that at night its HDR flames can burn less white-hot: at night the bloom is
  // strong (0.6, threshold 1.0) and a close view of the altar (the whole view's "המזבח", Phase B at night) went all orange
  const fireCol = flameCol.clone(), fmGreat = particleMat(tex.flame, fireCol, true);
  fmGreat.uniforms.uNear.value = 0;   // ── light28 ── (the pyre keeps fable27's own dim, by its centre) ── /light28 ──
  const flames = [
    new Emitter(46, fmGreat, spawnAt(FIRE, 4.5, 0.9), greatStep),
    new Emitter(14, fm, spawnAt(KET, 1.6, 0.7), flameStep(3.5, 2.6)),
    new Emitter(10, fm, spawnAt(NAZ, OR ? 1.1 : 1.4, OR ? 0.15 : 0.7), OR ? flameStep(1.1, 0.9) : flameStep(3, 2.2)),
  ];
  const nightFlames = [];
  for (const [x, z] of MENOROT) for (const [dx, dz] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) nightFlames.push([x + dx, 55.4, z + dz]);
  const menFl = new Emitter(nightFlames.length * 4, fm, (e, i) => { const P = nightFlames[Math.floor(i / 4)], off = performance.now() - (globalThis.__CUP20 || -1e9) < 15000;   /* (bodkim 20: the menorot whose bowls are being filled are not lit yet) */ e.pos.set([P[0] + (r() - 0.5) * 1.2, off ? -60 : P[1], P[2] + (r() - 0.5) * 1.2], i * 3); e.life[i] = 0.6 + r() * 0.5; e.seed[i] = 0.8 + r() * 0.6; }, OR ? flameStep(3, 2.1) : flameStep(4, 4.2));   // (tzevet-10: four flames in four bowls; they ran into one white cloud)
  const torchPos = [[-95, 27, -78.8], [-38, 27, -78.8], [-160, 27, 78.8], [-118, 27, 78.8], [-38, 27, 78.8], [10.9, 34.5, -6], [10.9, 34.5, 6], [150.9, 27, -6], [150.9, 27, 6], [-160, 25, -83.8], [285.9, 21, -7], [285.9, 21, 7]];
  const torches = new Emitter(torchPos.length * 3, fm, (e, i) => { const P = torchPos[Math.floor(i / 3)]; e.pos.set([P[0] + (r() - 0.5) * 0.4, P[1], P[2] + (r() - 0.5) * 0.4], i * 3); e.life[i] = 0.5 + r() * 0.4; e.seed[i] = 0.7 + r() * 0.5; }, flameStep(2.4, 2.4));
  for (const e of [smoke, ...flames]) scene.add(e.points);
  const nightG = new THREE.Group(); nightG.add(menFl.points, torches.points); nightG.visible = false; scene.add(nightG);

  const fireLight = new THREE.PointLight('#FF8A3A', 120, 0, 2); fireLight.position.set(FIRE[0], FIRE[1] + 5, FIRE[2]);
  scene.add(fireLight);
  const menLights = MENOROT.map(([x, z]) => { const L = new THREE.PointLight('#FFB35A', 0, 0, 2); L.position.set(x, OR ? 72 : 58, z); L.visible = false; scene.add(L); return L; });
  const menHome = menLights.map((L) => L.position.clone());

  // ── world12 ── the lamps hung for Chanukat HaBayit (the owner, 29.9 20:37: "והרבה אור"): little oil lamps along the courts'
  // walls, the Ezrat Nashim's east face and the Mount's eastern wall — hung one by one as the last stages near their end
  // (setFest(n): the first n), lit at night; on the celebration's night all of them, in the manner of Simchat Beit HaShoeva
  // ("לא היתה חצר בירושלים שאינה מאירה מאור בית השואבה", Sukkah 5:3; an illustration). One draw call.
  const festPos = [];
  for (let x = -185; x <= 146; x += 11) for (const z of [-78.8, 78.8]) festPos.push([x, 27.4, z]);
  for (let z = -66; z <= 66; z += 11) if (Math.abs(z) > 9) festPos.push([151.4, 27.4, z]);
  for (let z = -150; z <= 150; z += 15) if (Math.abs(z) > 12) festPos.push([286.4, 21.4, z]);
  // (the order they are hung in: spread over the whole length, not wall by wall)
  const festOrd = festPos.map((_, i) => i).sort((a, b) => ((a * 37) % festPos.length) - ((b * 37) % festPos.length));
  let festN = 0, festOn = false;
  const festFl = new Emitter(festPos.length * 2, fm, (e, i) => {
    const k = festN > 0 ? festOrd[Math.floor(i / 2) % festN] : 0, P = festPos[k];
    e.pos.set([P[0] + (r() - 0.5) * 0.3, P[1], P[2] + (r() - 0.5) * 0.3], i * 3); e.life[i] = 0.45 + r() * 0.35; e.seed[i] = 0.7 + r() * 0.5;
  }, (e, i, dt) => { const k = e.age[i] / e.life[i]; e.pos[i * 3 + 1] += dt * 1.6; e.size[i] = (Math.floor(i / 2) < festN ? 1.7 : 0) * e.seed[i] * (1 - k * 0.5); e.alpha[i] = Math.sin(Math.PI * k) * 0.95; });
  // the golden house lit on the celebration's night: a soft warm glow over the Ulam's gold front (the lamps' and the fires'
  // light on it), breathing a little
  const glowCol = new THREE.Color(0.55, 0.36, 0.12), GLOW = [];
  for (const y of [42, 68, 94]) for (const z of [-30, 0, 30]) GLOW.push([-64, y, z]);
  const glow = new Emitter(GLOW.length, particleMat(tex.puff, glowCol, true), (e, i) => { e.pos.set(GLOW[i], i * 3); e.life[i] = 1e9; e.seed[i] = r(); }, (e, i, dt, t) => { e.size[i] = 46 + 6 * Math.sin(t * 0.7 + e.seed[i] * 6.28); e.alpha[i] = 0.34 + 0.08 * Math.sin(t * 1.3 + e.seed[i] * 6.28); });
  glow.points.visible = false;
  const festG = new THREE.Group(); festG.add(festFl.points, glow.points); festG.visible = false; scene.add(festG);
  const festSync = () => { festG.visible = festN > 0 && (S.night || festOn); glow.points.visible = festOn; };
  // ── /world12 ──

  const particles = [smoke, ...flames, menFl, torches];
  const setScale = (s) => [...particles, festFl, glow].forEach((e) => { e.points.material.uniforms.scale.value = s; });   // (world12: + the lamps, the glow)

  let T = 0;
  // ── fable27 ── the pyre seen from close (a work on the altar or the ramp: the camera at 10 amot) blew out to a white blot over the kohen
  // (SLICE27's deshen-4hold shot): the 46 additive sprites dim with the camera's distance — full at 40 amot, 0.14 at 10 and nearer
  const fireK = { night: 1, near: 1, cam: null };
  const fireSync = () => { fireCol.copy(flameCol).multiplyScalar(fireK.night * fireK.near); };
  function fireNear() {
    const c = fireK.cam; if (!c || !c.position) return;
    const d = Math.hypot(c.position.x - FIRE[0], c.position.y - FIRE[1], c.position.z - FIRE[2]);
    // ── light28 ── (+ the camera's steepness over the pyre: looked down on from above, its rising sprites stack along the line of sight into one
    // white-orange cloud over a third of the frame — the owner's shot 4, the תפוח beside it; from 30° up it dims to 0.35 at 70°)
    const el = Math.asin(Math.max(-1, Math.min(1, (c.position.y - FIRE[1]) / Math.max(1e-3, d)))) * 180 / Math.PI, kEl = 1 - 0.65 * Math.max(0, Math.min(1, (el - 30) / 40));
    const kf = Number.isFinite(globalThis.__FIRE33) ? Math.max(0.25, Math.min(1.6, globalThis.__FIRE33)) : 1;   // ── fable32 (build 10) ── (the day's fire meter: embers at 0.25, full at 1, a high level up to 1.6) ── /fable32 ──
    const k = Math.max(0.14, Math.min(1, (d - 6) / 34)) * kEl * kf;
    // ── /light28 ──
    if (Math.abs(k - fireK.near) > 0.01) { fireK.near = k; fireSync(); }
  }
  // ── /fable27 ──
  function update(dt) {
    T += dt; { const off = performance.now() - (globalThis.__CUP20 || -1e9) < 15000; menFl.points.visible = !off; for (const L of menLights) if (off) { if (L.userData.was20 == null) L.userData.was20 = L.intensity; L.intensity = L.userData.was20 * 0.03; } else if (L.userData.was20 != null) { L.intensity = L.userData.was20; L.userData.was20 = null; } }   /* (bodkim 20) */
    fireNear();   // ── fable27 ── ── /fable27 ──
    // walkers (their figures walk: wk stays up, the yaw follows the way)
    for (let i = 0; i < W.length; i++) {
      const w = W[i], a = walkers[i]; if (a.visT === 0 && a.vis === 0) continue;
      if (w.kev) {
        w.z += w.dir * w.sp * dt;
        if (w.z < 12) { w.z = 12; w.dir = 1; } if (w.z > 44) { w.z = 44; w.dir = -1; }
        a.x = w.x; a.z = w.z; a.y = a.fixedY = w.z > 42.5 ? 16 : 16 + (42.5 - w.z) / 32 * 9; a.yaw = w.dir > 0 ? 0 : Math.PI;
      } else {
        const Z = zones[w.zi], dx = w.tx - w.x, dz = w.tz - w.z, d = Math.hypot(dx, dz);
        if (d < 1) { [w.tx, w.tz] = rect(Z.x0, Z.x1, Z.z0, Z.z1); }
        else { w.x += dx / d * w.sp * dt; w.z += dz / d * w.sp * dt; }
        a.x = w.x; a.z = w.z; a.yaw = Math.atan2(dx, dz);
      }
      a.wk = 1;
    }
    { const bw = LV.bow > 0.5; if (bw !== cast.bowing) { cast.bowing = bw; for (const a of people) if (a.court) cast.pose(a, bw ? 'bow' : 'stand'); } }
    cast.update(dt);
    // doves
    D.forEach((d, i) => {
      d.a += d.w * dt;
      const x = d.cx + Math.cos(d.a) * d.R, z = d.cz + Math.sin(d.a) * d.R;
      q.setFromAxisAngle(up, -d.a + (d.w > 0 ? 0 : Math.PI));
      s3.set(1.4, 0.35 + Math.abs(Math.sin(T * 9 + d.f)) * 1.3, 1.4);
      p.set(x, d.y + Math.sin(T * 0.7 + d.f) * 3, z);
      if (OR && dvEye) { const n7 = Math.hypot(p.x - dvEye.x, p.y - dvEye.y, p.z - dvEye.z); s3.multiplyScalar(n7 < 45 ? 0 : n7 < 75 ? (n7 - 45) / 30 : 1); }
      if (birds) { const s = d.w > 0 ? 1 : -1, k = s3.x / 1.4, gl = Math.max(0, Math.min(1, (Math.sin(T * 0.5 + d.f * 3) - 0.35) * 3)); d.ph = (d.ph ?? d.f) + dt * 30 * (1 - 0.75 * gl); birds.set(i, k > 0.01 ? { p, yaw: Math.atan2(-Math.sin(d.a) * s, Math.cos(d.a) * s), pitch: 0.06, roll: s * 0.16, ph: d.ph, beat: 1 - 0.95 * gl, grey: i % 3 === 1, tail: 0.25, size: 2.4 * k } : null); return; }
      M.compose(p, q, s3); doves.setMatrixAt(i, M);
    });
    if (birds) birds.done(); else doves.instanceMatrix.needsUpdate = true;
    for (const e of particles) if (e.points.visible && (e.points.parent === scene || nightG.visible)) e.update(dt, T);
    if (festG.visible) { festFl.update(dt, T); if (glow.points.visible) glow.update(dt, T); }   // ── world12 ──
    fireLight.intensity = S.fire ? fireLight.userData.base * LV.fire * (0.85 + 0.15 * Math.sin(T * 13) * Math.sin(T * 7.3)) : 0;
    // the herd, the service layer, blob shadows
    blobs.begin();
    animals.update(dt);
    for (let i = 0; i < updaters.length; i++) updaters[i](dt);
    blobs.end();
    // prostration eases in and out
  }
  const updaters = [];
  // levels for world.avodah.fire / smoke (1 = as it burns every day) and the crowd's prostration
  const LV = { fire: 1, smoke: 1, bow: 0 };
  fireLight.userData.base = 120;
  const s3 = new THREE.Vector3();

  // 'complete': the full crowd, priests, Levites, sheep. 'build': the Temple is under construction —
  // no priests or Levites, no sheep, only a few pilgrims once the platform exists (setPilgrims).
  const S = { phase: 'complete', fire: true, pilgrims: true, night: false, menK: 1 };   // ── polish23 ── (menK)
  function apply() {
    const full = S.phase === 'complete';
    showN(people, full ? st.length : S.pilgrims ? FEW : 0);
    showN(walkers, !walkersOn ? 0 : full ? W.length : S.pilgrims ? WFEW : 0);
    animals.setEnabled(full);
    smoke.points.visible = S.fire && LV.smoke > 0.01; flames[0].points.visible = S.fire && LV.fire > 0.01; flames[1].points.visible = S.fire && !LV.ketOff;
    // (the light stays in the scene with zero intensity: toggling visibility would change the light count and recompile every material)
    flames[2].points.visible = full;
    nightG.visible = S.night && full;
    festSync();   // ── world12 ──
    // While the Temple is being built, lights [0] and [1] are lent to the construction layer at night (stages.js work
    // lights: the site, the builder's lantern); [2] and [3] light only the finished Temple's menorot.
    menLights.forEach((L, i) => {
      L.visible = S.night && (full || i < 2);
      if (full) { L.position.copy(menHome[i]); L.color.set('#FFB35A'); L.distance = 0; L.decay = 2; L.intensity = S.night ? (OR ? 7600 : 5200) * S.menK : 0; }   // ── polish23 ── (menK: the Temple day's dark night lets the menorot light the House, not the whole court)
      else if (i > 1) L.intensity = 0;
    });
  }
  function setNight(on, fireBase, smokeHex, menK = 1) {
    S.night = on; S.menK = menK;   // ── polish23 ──
    fireLight.userData.base = fireBase;
    smokeCol.set(smokeHex);
    fireK.night = on ? 0.1 : 1; fireSync();   // ── fable27 ── (× the near-camera dim) ── /fable27 ──   // 46 additive sprites overlap: at night even a tenth still blooms into a glow, without flooding a close view
    apply();
  }
  const setPhase = (ph) => { S.phase = ph === 'build' ? 'build' : 'complete'; apply(); };
  // the altar fire and the column of smoke burn only once the altar is complete
  const setFire = (on) => {
    const lit = !S.fire && on;
    S.fire = !!on; apply();
    // re-lit: let the column of smoke rise at once instead of starting as a heap at the pyre
    if (lit) for (let k = 0; k < 64; k++) { smoke.update(0.5, T + k * 0.5); for (const f of flames) f.update(0.05, T); }
  };
  const setPilgrims = (on) => { S.pilgrims = !!on; apply(); };
  return {
    update, setNight, setScale, setPhase, setFire, setPilgrims, get phase() { return S.phase; }, get night() { return S.night; },
    animals, blobs,
    // ── flow31 ── the shift's open field (WAVE31 FLOW31 (1)): the day's crowd steps out of a rect of the court while a shift runs (scale 0),
    // and back (rect null) — the field east of the altar holds only the shift's own people; the camera behind the kohen never stands in a head ── /flow31 ──
    clearField(r) {
      let n = 0;
      st.forEach(([x, y, z], i) => { const inR = !!(r && x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1 && y > (r.y0 == null ? -1e9 : r.y0)); people[i].cleared = inR || !!people[i].off9; if (inR) n++; });
      apply(); return n;
    },
    // ── b158 ── the walkers (the priests going up and down the kevesh, the court's passers) out while an act holds the kevesh or the
    // altar's top (rule: no figures in the child's way), back after ── /b158 ──
    setWalkers(on) { walkersOn = !!on; apply(); },
    addUpdater(fn) { if (typeof fn === 'function' && !updaters.includes(fn)) updaters.push(fn); },
    setCamera(c) { animals.setCamera(c); cast.setCamera(c); fireK.cam = c; setCam(c); },   // ── fable27 ── ── /fable27 ── ── light28 ── (setCam) ── /light28 ──
    setFireLevel(k) { LV.fire = Math.max(0, Math.min(3, Number(k) || 0)); flames[0].points.visible = S.fire && LV.fire > 0.01; },
    setKetoret(on) { LV.ketOff = !on; flames[1].points.visible = S.fire && !!on; },   // (27.12: the second pyre is out while the child builds it)
    setSmokeLevel(k) { LV.smoke = Math.max(0, Math.min(3, Number(k) || 0)); smoke.points.visible = S.fire && LV.smoke > 0.01; },
    setBow(k) { LV.bow = Math.max(0, Math.min(1, Number(k) || 0)); },
    // ── world12 ── the festival lamps: n hung (0…all), on = lit even by day (the celebration); all lit and the great night
    setFest(n, on) {
      festN = Math.max(0, Math.min(festPos.length, n === true ? festPos.length : n | 0)); festOn = !!on; festSync();
      if (festG.visible) for (let k = 0; k < 24; k++) festFl.update(0.05, T + k * 0.05);   // (lit at once, not from nothing)
      return festN;
    },
    get fest() { return { n: festN, of: festPos.length, on: festOn, visible: festG.visible }; },
    workLights: menLights.slice(0, 2),       // build phase, at night: positioned and dimmed by stages.js
    fx: [smoke.points, ...flames.map((f) => f.points), nightG, doves, blobs.m, festG],   // (world12: + the festival lamps)
  };
}
