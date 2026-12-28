/* ── maavar (28.12.2026) ── olam/maavar-yesod.js — FROM THE CHAMBERS (stage 07) TO THE ALTAR'S FOUNDATION (stage 08), half a minute, once.
 * ירון 28.12: "שיהיה מפעים! קח את הזמן, נצל את כל היכולות שלך."
 * Morning. Builders climb the fifteen steps with the timbers for the altar's frame (the stage's own next work) and push Nikanor's leaves; from inside a
 * blade of sun opens with them into a road of light that ends exactly at the west edge of the place where the altar will stand (the true shadow of the
 * walls as built, the sun 15° up in the east); doves break through it; one unbroken flight up over the court, whole but for its middle, and down to the
 * witness who shows the place: "שלשה נביאים עלו עמהם מן הגולה, אחד שהעיד להם על המזבח ועל מקום המזבח" (Zevachim 62a); the line closes round it, and
 * before the child the altar rises out of the light in its true measures (Middot 3:1: 32 × 32; 1 + 5 + 3 and the horn's 1; the ramp 32 × 16 in the
 * south), and is gone: now it is his to build. The place is exact and never changes (Rambam, Beit HaBechirah 2:1).
 * המחשה: that morning, who opened the gate and how, the road of light, the doves, the line between the stakes, the vision. */
import * as THREE from 'three';
import { ambientDmut } from '../dmuyot/index.js';
import { giborA } from '../dmuyot/gibor.js';
import { GOVA, HERO_K } from '../dmuyot/gova.js';
import { BOOK } from '../world/grid.js';
import { maavar, ss, mix } from './maavar.js';

const S8 = BOOK.s08, MID = [-38, -3.5], F0 = 16, EL = 15, TAN = Math.tan(EL * Math.PI / 180), HX = 8.75, HZ = 4.9, SILL = 13.5;   // (HX, HZ: the leaves' hinges, in the gate's passage)
const T1 = 6.4, T2 = 13.2, TOP = 18.4, LOW = 22.4, LINE = 23.4, RISE = 25.9, LEN = 33, V = 3.8;   // (T2: the flight begins; TOP: its height; LOW: down by the witness; LINE: the line runs; RISE: the altar)
const CREW = ['uman-bniya', 'banai-tzair', 'banai-chason', 'banai-tzair-kachol', 'banai-tzair-adom', 'banai-tzair-yarok', 'naar-zakan-avoda', 'banai-tzair'];

export const maavarYesod = (X) => maavar({
  name: 'yesod', len: LEN, sfx: X.sfx, time: 'zricha', cuts: [T1], field: { x0: -90, x1: 40, z0: -62, z1: 46 }, room: [[-90, -62, 60, 46]],
  level: (t) => mix(0.12, 0.42, ss(0, T1, t)) + 0.24 * ss(T1, T2, t) + 0.12 * ss(T2, TOP, t) + 0.22 * ss(LINE, RISE + 1, t),
  lines: [[1.0, 5.7, 'הלשכות עומדות, ובוקר חדש עולה על העזרה'], [T1 + 0.9, T2 - 0.5, 'שער ניקנור נפתח, והשמש נכנסת אל העזרה'], [T2 + 0.6, TOP + 1.2, 'הכול כבר עומד מסביב. רק האמצע עוד ריק'],
    [LOW - 0.4, RISE + 0.2, 'שלושה נביאים עלו מהגולה, ואחד מהם העיד: כאן מקום המזבח<small>זבחים סב, א</small>'],
    [RISE + 0.6, RISE + 4.3, 'שלושים ושתיים אמה על שלושים ושתיים, ועשר אמות גובהו<small>מידות ג, א</small>'], [RISE + 4.6, LEN, 'עכשיו תורכם לבנות אותו']],
  build(E) {
    const { G, sun, hemi } = E, ground = (x, z) => { let y = NaN; try { y = X.ground(x, z); } catch (e) { /* */ } return x > -4.5 && x < 10.2 ? SILL : Number.isFinite(y) ? y : F0; };
    E.sunAt(EL, 0, new THREE.Vector3(-14, 18, 0), 74); sun.color.set('#FFB76A'); sun.intensity = 4.4; hemi.intensity = 0.62; hemi.color.lerp(new THREE.Color('#FFDDB4'), 0.4);
    // ── Nikanor's two leaves, as they are built, taken off their open place and hung on their hinges
    const nik = E.scene.getObjectByName('stage-nikanor'), old = nik && nik.children.find((m) => m.isMesh && m.name === 'bronze'), doors = [];
    { const g = []; E.scene.traverse((o) => { if (o.name === 'h144-nik') g.push(o); }); g.forEach(E.hide); }
    const loads = []; E.scene.traverse((o) => { if (o.name === 'items') loads.push(o); });    // (what the crowd carries: its bearers are out of the way, and the loads would hang in the air. The crowd shows them again each frame, so tick() hides them each frame)   // (stage 04's pale outline of the leaves stands across the gate and stops the sun)
    if (old) { E.hide(old); const g = old.geometry.index ? old.geometry.toNonIndexed() : old.geometry, P = g.attributes.position;
      for (const s of [-1, 1]) { const idx = []; for (let i = 0; i < P.count; i += 3) if (Math.sign(P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) === s) idx.push(i, i + 1, i + 2);
        const q = new THREE.BufferGeometry(); for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], n = a.itemSize, A = new a.array.constructor(idx.length * n); idx.forEach((i, j) => { for (let c = 0; c < n; c++) A[j * n + c] = a.array[i * n + c]; }); q.setAttribute(k, new THREE.BufferAttribute(A, n, a.normalized)); } q.translate(-HX, 0, -s * HZ);
        const mt = old.material.clone(), m = new THREE.Mesh(q, mt); mt.metalness = Math.min(mt.metalness ?? 0, 0.82); mt.roughness = Math.max(mt.roughness ?? 1, 0.5); if (mt.emissive) { mt.emissive.set('#5A2E0E'); mt.emissiveIntensity = 0.7; mt.emissiveMap = null; } /* all metal = the leaf turned from the sun is black */ m.castShadow = m.receiveShadow = true; const h = new THREE.Group(); h.position.set(HX, 0, s * HZ); h.add(m); G.add(h); doors.push([h, s]); } }
    /** φ: 0 = shut, 1 = open. The free edge swings inward (west) */
    const swing = (k) => { for (const [h, s] of doors) h.rotation.y = -s * (1 - k) * Math.PI / 2; };
    // ── the people. Everyone walks a road of his own: way([[x, z]…]) → at(s) = the place s amot along it, its corners rounded
    const way = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const raw = (s) => { let i = 1; while (i < P.length - 1 && s > L[i]) i++; const u = Math.min(1, (s - L[i - 1]) / (L[i] - L[i - 1])); return [mix(P[i - 1][0], P[i][0], u), mix(P[i - 1][1], P[i][1], u)]; };
      return { len: L[P.length - 1], at(s) { let x = 0, z = 0; for (let k = -2; k <= 2; k++) { const q = raw(s + k * 1.6); x += q[0] / 5; z += q[1] / 5; } return [x, z]; } }; };
    const men = [], man = (id, H) => { const g = new THREE.Group(); G.add(g); try { ambientDmut(g, id, H); } catch (e) { /* */ } const m = { g, H, R: new THREE.Vector3(), L: new THREE.Vector3() }; men.push(m); return m; };
    const put = (m, x, z, yaw) => { m.g.position.set(x, ground(x, z), z); m.g.rotation.y = yaw; }, WEST = -Math.PI / 2;
    /** m on road w, s amot along; at its end he turns to `face` */
    const walk = (m, w, s, face) => { const e = w.len, q = Math.min(s, e), [x, z] = w.at(q), [x1, z1] = w.at(q + 0.6), [x0, z0] = w.at(q - 0.6), a = Math.atan2(x1 - x0, z1 - z0); let b = face === undefined ? a : face; while (b - a > Math.PI) b -= 2 * Math.PI; while (b - a < -Math.PI) b += 2 * Math.PI; put(m, x, z, mix(a, b, ss(e - 2.4, e + 1.2, s))); };
    const kid = man(giborA(), HERO_K * 4.35), wit = man('ole-regel', GOVA.adam), push = [-1, 1].map((s, i) => Object.assign(man(CREW[i], GOVA.adam), { s, w: way([[5.6, s * 3.4], [-5, s * 2.6], s < 0 ? [-13, -14] : [-14, 15], s < 0 ? [-15, -70] : [-15, 60]]) })), wood = new THREE.MeshStandardMaterial({ color: '#9A6B3E', roughness: 0.85 }), pairs = [];
    const KW = way([[40, 1.5], [12, 1.3], [4, 0.6], [-22, 0.6], [-31, -14], [-44.5, -24.5]]), WW = way([[40, -0.6], [12, -0.4], [4, -0.2], [-20, -0.6], [-29, -17], [-38, -22.5]]);
    for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 9.5), wood); b.castShadow = b.receiveShadow = true; G.add(b); pairs.push({ b, a: man(CREW[2 + i * 2], GOVA.adam), c: man(CREW[3 + i * 2], GOVA.adam), z: [-2.1, 2.3, -0.4][i], x: [27, 33, 43][i], w: way([[60, 0], [12, 0], [-6, [-0.8, 1.2, -0.6][i]], [[-16, -20], [-17, 22], [-11, -17]][i], [[-17, -80], [-18, 80], [-11, -80]][i]]) }); }
    for (const { a, c } of pairs) for (const m of [a, c]) m.g.userData.dmutReach = () => ({ R: m.g.localToWorld(m.R.set(-0.32, 0.93 * m.H, 0.42)), L: null, lean: false });
    for (const m of push) m.g.userData.dmutReach = () => (m.on ? { R: m.R, L: m.L } : null);
    wit.p = 0; wit.g.userData.dmutReach = () => (wit.p > 0 ? { R: wit.g.localToWorld(wit.R.set(-0.2 * wit.H, mix(0.5, 0.76, wit.p) * wit.H, 0.54 * wit.H)), L: null, lean: false } : null);
    kid.p = 0; kid.g.userData.dmutReach = () => (kid.p > 0 ? { R: kid.g.localToWorld(kid.R.set(-0.16 * kid.H, mix(0.45, 0.98, kid.p) * kid.H, 0.42 * kid.H)), L: null, lean: false } : null);   // (his hand goes up to what he sees)
    // ── the line of light between the witness's four stakes
    const GLOW = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide };
    const K = ['NW', 'NE', 'SE', 'SW'].map((k) => S8.stakes[k]), line = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ ...GLOW, uniforms: { k: { value: 0 }, t: { value: 0 }, o: { value: 1 } },
      vertexShader: 'attribute vec2 a; varying vec2 v; void main(){ v = a; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float k, t, o; varying vec2 v; void main(){ float s = step(v.x, k), h = exp(-abs(k - v.x) * 26.0) * s, e = 1.0 - v.y, w = 0.8 + 0.2 * sin(v.x * 90.0 - t * 5.0); gl_FragColor = vec4(o * vec3(1.0, 0.62, 0.16) * (s * (e * e * 0.42 * w + exp(-v.y * 26.0) * 1.0) + h * 1.6 * e), 1.0); }' }));
    { const P = [], A = [], I = []; for (let i = 0; i < 4; i++) { const [x0, z0] = K[i], [x1, z1] = K[(i + 1) % 4], b = i * 4; P.push(x0, F0 + 0.05, z0, x0, F0 + 1.9, z0, x1, F0 + 0.05, z1, x1, F0 + 1.9, z1); A.push(i / 4, 0, i / 4, 1, (i + 1) / 4, 0, (i + 1) / 4, 1); I.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } line.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); line.geometry.setAttribute('a', new THREE.Float32BufferAttribute(A, 2)); line.geometry.setIndex(I); line.frustumCulled = false; line.renderOrder = 26; G.add(line); }
    // ── the altar to be, in light: Middot 3:1, at its place in the game's own temple.js (the foundation runs along the north and the west only)
    const vis = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ ...GLOW, uniforms: { y: { value: 0 }, t: { value: 0 }, o: { value: 1 } },
      vertexShader: 'attribute vec4 e; varying vec4 v; varying vec3 p; void main(){ v = e; p = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float y, t, o; varying vec4 v; varying vec3 p; float h(vec2 q){ return fract(sin(dot(q, vec2(12.99, 78.23))) * 43758.5); }
      void main(){ if (p.y > y) discard; float d = min(min(v.x, v.z - v.x), min(v.y, v.w - v.y)), g = exp(-max(d, 0.) * 9.) * .8 + exp(-max(d, 0.) * 1.6) * .16, f = exp(-max(y - p.y, 0.) * 1.5), r = floor(p.y), c = (p.x + p.z) * .5 + mod(r, 2.) * .5, j = (1. - smoothstep(0., .06, min(abs(fract(p.y + .5) - .5), 2. * abs(fract(c + .5) - .5)))) * .1, w = .9 + .1 * sin(t * 2.2 + p.x * .3 + p.y * .7);
        float s = step(.985, h(floor(p.xz * 3.) + floor(p.y * 3.) * 7.1 + floor(t * 7.) * .37)) * .5; gl_FragColor = vec4(o * (vec3(1., .66, .24) * (.07 + g + j + s) * w + vec3(1., .82, .5) * f * .6), 1.); }` }));
    { const P = [], e = [], I = [], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), quad = (a, b, c, d) => { const n = P.length / 3, w = len(a, b), h = Math.max(len(b, c), len(a, d)); P.push(...a, ...b, ...c, ...d); e.push(0, 0, w, h, w, 0, w, h, w, h, w, h, 0, h, w, h); I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
      const box = (x0, y0, z0, x1, y1, z1) => { quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]); quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]); quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]); quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]); quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]); };
      box(-54, 16.04, -19.5, -22, 17, -18.5); box(-54, 16.04, -18.5, -53, 17, 12.5); box(-53, 17, -18.5, -23, 22, 11.5); box(-52, 22, -17.5, -24, 25, 10.5); for (const x of [-52, -25]) for (const z of [-17.5, 9.5]) box(x, 25, z, x + 1, 26, z + 1);
      quad([-46, 25, 10.5], [-30, 25, 10.5], [-30, 16.05, 42.5], [-46, 16.05, 42.5]); for (const x of [-46, -30]) quad([x, 16.04, 42.5], [x, 16.04, 10.5], [x, 25, 10.5], [x, 16.06, 42.5]);
      vis.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); vis.geometry.setAttribute('e', new THREE.Float32BufferAttribute(e, 4)); vis.geometry.setIndex(I); vis.frustumCulled = false; vis.renderOrder = 25; G.add(vis); }
    // ── sparks that climb with it, and carry it away
    const rnd = (() => { let q = 20260; return () => (q = (q * 16807) % 2147483647) / 2147483647; })(), NS = 420, dust = new THREE.Points(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ ...GLOW, uniforms: { q: { value: 0 }, u: { value: 0 }, px: { value: 1 } },
      vertexShader: 'attribute vec3 r; uniform float q, u, px; varying float a; void main(){ float l = fract(r.x + q * (.12 + .1 * r.y)); vec3 p = position; p.y += l * (9. + 7. * r.z) + u * u * (6. + 12. * r.y); p.x += sin(q * 1.3 + r.y * 40.) * (.5 + 3. * u); p.z += cos(q * 1.1 + r.z * 40.) * (.5 + 3. * u); a = smoothstep(0., .8, q) * sin(l * 3.1416) * (1. - u) * (.5 + .5 * sin(q * 9. + r.x * 60.)); vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; gl_PointSize = px * (.32 + .3 * r.z) / -m.z; }',
      fragmentShader: 'varying float a; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(1., .74, .34) * (exp(-d * d * 5.) - .007) * 1.7 * a, 1.); }' }));
    { const P = [], r = []; for (let i = 0; i < NS; i++) { const s = rnd() * 4, k = Math.floor(s), f = s - k, a = K[k], b = K[(k + 1) % 4], inn = i % 3 ? 0 : rnd(); P.push(mix(mix(a[0], b[0], f), MID[0], inn), F0 + 0.2, mix(mix(a[1], b[1], f), MID[1], inn)); r.push(rnd(), rnd(), rnd()); } dust.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); dust.geometry.setAttribute('r', new THREE.Float32BufferAttribute(r, 3)); dust.frustumCulled = false; dust.renderOrder = 27; G.add(dust); }
    // ── doves: off the wall over the gate, down through the sun, and up over the eye
    const ND = 24, dove = new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'attribute float w; attribute vec3 c; uniform float t; varying vec3 v; void main(){ float ph = float(gl_InstanceID) * 1.7, f = sin(t * (15. + mod(ph, 4.)) + ph); vec3 p = position; p.y += abs(w) * f * .62; p.x *= 1. - abs(w) * .22 * abs(f); v = c * (.86 + .14 * f * abs(w)); gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(p, 1.); }', fragmentShader: 'varying vec3 v; void main(){ gl_FragColor = vec4(v, 1.); }' }), ND), D = [];
    { const P = [], w = [], c = [], tri = (a, wa, col) => { a.forEach((q, i) => { P.push(...q); w.push(wa[i]); c.push(...col); }); }, W1 = [0.96, 0.9, 0.8], W2 = [0.8, 0.72, 0.64]; for (const s of [-1, 1]) { tri([[0, 0.06, 0.32], [0, 0.06, -0.22], [s * 0.62, 0.06, 0.12]], [0, 0, 1], W1); tri([[0, 0.06, -0.22], [s * 0.62, 0.06, 0.12], [s * 0.95, 0.06, -0.24]], [0, 1, 1.4], W1); tri([[0, 0.12, 0.62], [s * 0.13, 0, 0.1], [0, 0, -0.5]], [0, 0, 0], W2); tri([[0, 0.02, -0.4], [s * 0.2, 0.02, -0.8], [0, 0.02, -0.76]], [0, 0, 0], W1); }
      dove.geometry.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); dove.geometry.setAttribute('w', new THREE.Float32BufferAttribute(w, 1)); dove.geometry.setAttribute('c', new THREE.Float32BufferAttribute(c, 3)); dove.frustumCulled = false; G.add(dove);
      for (let i = 0; i < ND; i++) { const s = i % 2 ? 1 : -1; D.push({ t: rnd() * 1.1, v: 0.2 + rnd() * 0.05, c: new THREE.CatmullRomCurve3([[-3 - rnd() * 2, 17 + rnd() * 3, s * (5 + rnd() * 9)], [-9 - rnd() * 4, 20 + rnd() * 4, s * (1 + rnd() * 3)], [-19 - rnd() * 6, 25 + rnd() * 4, -s * rnd() * 5], [-36 - rnd() * 8, 33 + rnd() * 9, -s * (5 + rnd() * 9)], [-70 - rnd() * 20, 56 + rnd() * 16, -s * (18 + rnd() * 20)]].map((q) => new THREE.Vector3(...q))) }); } }
    const O3 = new THREE.Object3D(), va = new THREE.Vector3(), vb = new THREE.Vector3();
    const flock = (t) => { dove.visible = t > 0 && t < 7; if (!dove.visible) return; D.forEach((d, i) => { const u = (t - d.t) * d.v; if (u <= 0 || u >= 1) { O3.scale.setScalar(0); O3.position.set(0, -50, 0); } else { d.c.getPoint(u, va); d.c.getPoint(Math.min(1, u + 0.02), vb); O3.scale.setScalar(0.95); O3.position.copy(va); O3.lookAt(vb); } O3.updateMatrix(); dove.setMatrixAt(i, O3.matrix); }); dove.instanceMatrix.needsUpdate = true; dove.material.uniforms.t.value = t; };
    // ── the light in the air: marched inside the gate's own prism of sun
    const beam = new THREE.Mesh(new THREE.BoxGeometry(51, 18, 10).translate(-29.5, 25, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { w: { value: 0 }, k: { value: 0 }, t: { value: 0 } },
      vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float w, k, t; varying vec3 p; float h(vec3 q){ q = fract(q * .1031); q += dot(q, q.zyx + 31.32); return fract((q.x + q.y) * q.z); } float n(vec3 q){ vec3 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){ vec3 a = cameraPosition, d = p - a; vec3 lo = vec3(-55., 16., -5.), hi = vec3(-4., 34., 5.), r = 1. / (d + vec3(1e-5)), q0 = (lo - a) * r, q1 = (hi - a) * r, m0 = min(q0, q1); float s0 = max(max(max(m0.x, m0.y), m0.z), 0.); float L = length(d), S = 0.;
        for (int i = 0; i < 16; i++) { float s = mix(s0, 1., (float(i) + h(vec3(gl_FragCoord.xy, 1.))) / 16.); vec3 q = a + d * s; float y = q.y + (-4. - q.x) * ${TAN.toFixed(5)}, e = smoothstep(33.6, 32.4, y) * smoothstep(13.4, 14.2, y) * smoothstep(w, w * .86, abs(q.z)); S += e * (.45 + .9 * n(q * vec3(.09, .22, .35) + vec3(t * .12, -t * .05, 0.))) * mix(.55, 1., smoothstep(-55., -4., q.x)); }
        S *= (1. - s0) * L / 16.; gl_FragColor = vec4(vec3(1., .74, .42) * (1. - exp(-S * .012)) * k, 1.); }` })); beam.frustumCulled = false; beam.renderOrder = 24; beam.visible = false; G.add(beam);
    let shade = 0; const open = (t) => (t < T1 ? 0.17 * ss(3.4, T1 + 0.3, t) : 0.03 + 0.97 * ss(T1 - 0.3, T1 + 3.5, t));
    const people = (t) => {
      const in2 = t > T1, k = open(t), c = Math.cos((1 - k) * Math.PI / 2), s = Math.sin((1 - k) * Math.PI / 2), q = t - T1, SOUTH = Math.atan2(0, 1);
      walk(wit, WW, in2 ? 35 + Math.max(0, q - 0.8) * V : Math.min(26.6, 17 + t * 1.75), SOUTH); walk(kid, KW, in2 ? 32 + Math.max(0, q - 0.8) * V : Math.min(25.8, 15.6 + t * 1.75), Math.atan2(6.5, 21)); { const h = ss(RISE + 4.9, RISE + 6.3, t); kid.g.position.x += 0.85 * h; kid.g.position.z += 2.75 * h; kid.p = ss(RISE + 2.6, RISE + 3.8, t); } wit.p = ss(LOW + 0.3, LOW + 1.3, t);
      for (const m of push) { const r = 3.3, lx = HX - r * c, lz = m.s * (HZ - r * s), nx = s, nz = -m.s * c, go = in2 ? 1 : ss(0.2, 2.9, t), far = (1 - go) * 9; m.on = go > 0.9 && q < 3.4; if (q > 3.4) { walk(m, m.w, (q - 3.4) * V); continue; }   // (the leaves are open: the two go in after the others)
        put(m, lx + nx * 1.5 + far, lz + nz * 1.5 + m.s * far * 0.05, Math.atan2(-nx, -nz)); const y = m.g.position.y + 0.72 * m.H, d = 0.45 * m.s; m.R.set(lx + nx * 0.25 - c * d, y, lz + nz * 0.25 - s * m.s * d); m.L.set(lx + nx * 0.25 + c * d, y, lz + nz * 0.25 + s * m.s * d); }
      pairs.forEach((p, i) => { let ax, az, cx, cz; if (in2) { const u = [44, 32.5, 21][i] + Math.max(0, q - 1.1) * V, a = p.w.at(u + 3.3), b = p.w.at(u - 3.3); [ax, az, cx, cz] = [...a, ...b]; } else { const x = Math.max(18 + i * 5.5, p.x - t * 2.3); [ax, az, cx, cz] = [x - 3.3, p.z, x + 3.3, p.z]; }
        const yaw = Math.atan2(ax - cx, az - cz), ux = Math.sin(yaw), uz = Math.cos(yaw), h = 0.875 * GOVA.adam; put(p.a, ax, az, yaw); put(p.c, cx, cz, yaw); const ya = p.a.g.position.y + h, yc = p.c.g.position.y + h, sx = -uz * 0.48, sz = ux * 0.48; p.b.position.set((ax + cx) / 2 + sx, (ya + yc) / 2, (az + cz) / 2 + sz); p.b.lookAt(ax + sx, ya, az + sz); });
    };
    // ── the flight: one road for the eye and one for what it looks at
    const EYE = [[T1, -23, 17.5, -1.6, 0, 25, 0, 50], [T1 + 3.4, -31, 18.2, -2.6, 0, 24, 0, 48], [T2, -50, 22, -7, -3, 21, 0, 48], [15.6, -86, 58, -26, -22, 15, -2, 52], [TOP, -112, 94, -40, -34, 14, -3, 52], [20.4, -88, 56, -50, -38, 16, -7, 50], [LOW, -54.5, 21.4, -38.5, -39.5, 18.6, -18, 44], [LINE + 0.8, -55, 21, -39.5, -38.5, 18.4, -13, 45], [RISE + 0.8, -57, 20.2, -41.5, -38.5, 19.8, -8, 50], [RISE + 4.2, -50, 18.7, -34.6, -38.8, 22.2, -5, 61], [LEN, -48.8, 18.6, -32.4, -39.4, 21.4, -6, 58]];
    const spline = (t, j) => { let i = 1; while (i < EYE.length - 1 && t > EYE[i][0]) i++; const a = EYE[i - 1], b = EYE[i], z = EYE[i - 2] || a, y = EYE[i + 1] || b, h = b[0] - a[0], u = Math.min(1, (t - a[0]) / h), m = (p, q, r) => { const d0 = (q[j] - p[j]) / ((q[0] - p[0]) || 1), d1 = (r[j] - q[j]) / ((r[0] - q[0]) || 1); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); }, m0 = z === a ? 0 : m(z, a, b), m1 = y === b ? 0 : m(a, b, y), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * h * m1; };   // (no overshoot: the slope is nothing where the road turns)
    const at = (t, dt, x) => t >= x && t - dt < x;
    return {
      tick(t, dt, eye, aim) {
        const k = open(t), U = beam.material.uniforms, gone = ss(LEN - 2.3, LEN - 0.9, t); if (at(t, dt, 3.4)) E.M.groan(2.6); if (at(t, dt, T1 + 0.1)) E.M.groan(3.3); if (at(t, dt, RISE)) E.M.spark();
        for (const o of loads) o.visible = false; swing(k); people(t); flock(t - T1 - 2.4); hemi.intensity = 0.62 + 0.2 * ss(T1 - 0.05, T1 + 0.05, t) * ss(T2 + 2, T2, t); if ((shade += dt) > 0.09) { shade = 0; E.shade(); }
        beam.visible = t > T1; U.t.value = t; U.w.value = 5 * Math.max(0.03, 1 - Math.sin((1 - k) * Math.PI / 2)); U.k.value = mix(1.1, 0.7, ss(TOP, LOW, t));
        line.visible = t > LINE; line.material.uniforms.k.value = 1.02 * ss(LINE, RISE - 0.1, t); line.material.uniforms.t.value = t; line.material.uniforms.o.value = 1 - 0.4 * gone;
        vis.visible = t > RISE; vis.material.uniforms.y.value = mix(16, 26.6, ss(RISE - 0.4, RISE + 3.2, t)) + 6 * ss(RISE + 2.8, RISE + 4.2, t); vis.material.uniforms.t.value = t; vis.material.uniforms.o.value = 1 - gone;
        dust.visible = t > LINE + 0.6; dust.material.uniforms.q.value = t - LINE - 0.6; dust.material.uniforms.u.value = gone; dust.material.uniforms.px.value = innerHeight * 1.6 * (globalThis.__T.renderer.getPixelRatio() || 1);
        if (t < T1) { const q = t / T1; eye.set(mix(41, 34.5, q), mix(10.6, 12.6, q), mix(8.5, 5.5, q)); aim.set(8, mix(19.5, 21.5, q), 0); return mix(46, 42, q); }
        eye.set(spline(t, 1), spline(t, 2), spline(t, 3)); aim.set(spline(t, 4), spline(t, 5), spline(t, 6)); return spline(t, 7);
      },
      dispose() { for (const o of loads) o.visible = true; },
    };
  },
});
