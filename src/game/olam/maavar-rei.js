/* ── maavar (28.12.2026) ── olam/maavar-rei.js — THE MIRROR: from the laver (stage 12) to the Ulam (stage 13); once, before the stage's first work.
 * ירון 28.12: "יאללה רוץ על הסרטון הבאה. מגניפסטו גם" (and: "מהפנט… ושכל סרטון יהיה סוף כזה עם קרשנדו. תפתיע").
 * One drop from the laver's spout; then its twelve spouts open one by one, a note to each (Yoma 3:10, 37a), and the water runs to the foot of the Ulam and
 * lies still. Over the water the place is empty; in the water the Ulam already stands. The eye goes down through the water and comes up in that other
 * court, where all is water and sky: twelve steps rise from it (Middot 3:6), and the courses come up out of the water, one, one, two, four, eight, sixteen;
 * five beams of oak (Middot 3:7), and then all the rest at once, with Herod's front as it stands in the game. Back in the court it is all still only a
 * reflection, and the first real stone comes down.
 * המחשה: the mirror, the stones that rise from the water, the order of their coming. No roll, no flicker. Its score: rei-kol.js. */
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { BOOK } from '../world/grid.js';
import { frontMarble } from '../../look/zricha.js';
import { spigotMesh } from '../h135/look.js';
import { SH13 } from '../h136/world.js';
import { maavar, clamp, ss, mix } from './maavar.js';
import { T, score } from './rei-kol.js';

const S12 = BOOK.s12, S13 = BOOK.s13, F = S13.floor, FL = S13.hallFloor, FR = S13.front, MA = S13.maltra, K = S12.kiyor, SEA = F + 0.035;
const GLOW = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide };
const rnd = (() => { let q = 1312; return () => (q = (q * 16807) % 2147483647) / 2147483647; })();
const ground = (x) => F + 0.5 * S13.steps.xr.filter((e) => x <= e).length;   // (the steps' treads under the laver)
const NOISE = 'float h2(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }';

/* ───────── the water: a true mirror of what stands over it (or of what will stand) ───────── */
const WATER = {
  name: 'rei-water',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, t: { value: 0 }, rip: { value: 1 }, still: { value: 0 }, sea: { value: 0 }, R: { value: 0 }, o: { value: 1 }, ring: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, -99, 0)) }, gold: { value: 0 } },
  vertexShader: 'uniform mat4 textureMatrix; varying vec4 u; varying vec3 w; void main(){ u = textureMatrix * vec4(position, 1.); vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float t, rip, still, sea, R, o, gold; uniform vec4 ring[4]; varying vec4 u; varying vec3 w; ${NOISE}
  void main(){
    vec2 p = w.xz; float e = 1., m = 1.;
    if (sea < .5) { float d = length((p - vec2(-57., 20.)) * vec2(1., .8)) + (n2(p * .55) - .5) * 5. + (n2(p * 2.1) - .5) * 1.1; e = R - d; m = smoothstep(0., .35, e); if (m < .004 || p.x < -55.3 || p.x > -11.3) discard; }
    vec3 v = cameraPosition - w; float D = length(v); v /= D; float far = 1. / (1. + D * .03);
    vec2 g = vec2(sin(p.x * 1.7 + p.y * .6 + t * 1.9) + .6 * sin(p.x * 3.9 - p.y * 2.3 - t * 2.7), sin(p.y * 1.9 - p.x * .7 + t * 1.6) + .6 * sin(p.y * 4.3 + p.x * 1.9 + t * 2.3)) * .012 * rip * far;
    float gl = 0.; for (int i = 0; i < 4; i++) { float q = t - ring[i].z; if (q < 0. || q > 6.) continue; vec2 c = p - ring[i].xy; float r = length(c), W = 1. + q * 1.2, x = r - q * 7.5; float a = ring[i].w * exp(-x * x / (W * W)) * exp(-q * .9); g += c / max(r, .01) * sin(x * 3.1) * a * .022 * far; gl += a * exp(-x * x * 2.) ; }
    vec3 c = texture2D(tDiffuse, u.xy / u.w + g).rgb; c = c.r >= 0. && c.g >= 0. && c.b >= 0. ? min(c, vec3(6.)) : vec3(.5);
    float f = .06 + .94 * pow(1. - max(v.y, 0.), 3.2), k = mix(f, 1., max(still, sea * .72));
    vec3 deep = mix(vec3(.02, .06, .075), vec3(.03, .16, .2), sea);
    vec3 col = mix(deep, c * mix(vec3(.93, .98, 1.), vec3(1.), still), k);
    col += vec3(1., .72, .34) * gl * (.35 + gold) + vec3(.8, .95, 1.) * (1. - smoothstep(0., .5, abs(e - .25))) * .16 * (1. - sea);
    gl_FragColor = vec4(col, (sea > .5 ? 1. : m * mix(.45, 1., k)) * o);
  }`,
};

/* ───────── the twelve jets: each a true parabola from its spout to the step it falls on ───────── */
function jets() {
  const pos = [], nor = [], a = [], I = [], land = [], V = 14, S = 7;
  S12.seats.forEach((s, n) => {
    const b = s.bear * Math.PI / 180, cx = Math.cos(b), cz = Math.sin(b), x0 = s.x + cx * 0.36, z0 = s.z + cz * 0.36, out = s.row === 'up' ? 2.3 : 1.5;
    let gy = F; for (let i = 0; i < 4; i++) gy = ground(x0 + cx * out); const h = s.y - 0.02 - gy; land.push([x0 + cx * out, gy + 0.03, z0 + cz * out]);
    for (let i = 0; i <= V; i++) { const u = i / V, x = x0 + cx * out * u, z = z0 + cz * out * u, y = s.y - 0.02 - h * u * u, tx = out, ty = -2 * h * u, l = Math.hypot(tx, ty), r = 0.05 * (1 + 0.25 * Math.sin(u * 9) * u) * mix(1, 0.8, u);
      for (let j = 0; j <= S; j++) { const q = j / S * Math.PI * 2, side = Math.cos(q), up = Math.sin(q), nx = -cz * side + cx * (-ty / l) * up, ny = (tx / l) * up, nz = cx * side + cz * (-ty / l) * up; pos.push(x + nx * r, y + ny * r, z + nz * r); nor.push(nx, ny, nz); a.push(u, n, j / S); }
      if (i) for (let j = 0; j < S; j++) { const k = pos.length / 3 - (S + 1) + j, p = k - (S + 1); I.push(p, k, p + 1, p + 1, k, k + 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(a, 3)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, at: { value: T.JET } },
    vertexShader: 'attribute vec3 a; varying vec3 v, n, e; varying float q; uniform float t; uniform float at[12]; void main(){ v = a; q = t - at[int(a.y + .5)]; n = normal; vec4 w = modelMatrix * vec4(position, 1.); e = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 v, n, e; varying float q; uniform float t; ${NOISE} void main(){ float u = sqrt(v.x); if (q < 0. || u > q * 2.6) discard; float f = 1. - abs(dot(normalize(n), normalize(e))), s = n2(vec2(v.z * 9. + v.y * 7., v.x * 9. - t * 7.)), g = pow(s, 5.) * 3.; vec3 c = mix(vec3(.36, .56, .62), vec3(.95, 1., 1.), f * .75) + vec3(1., .86, .6) * g + exp(-q * 3.) * vec3(1., .7, .3) * .8; gl_FragColor = vec4(c * .72, (.3 + .5 * f + .5 * g) * smoothstep(1., .9, v.x * .97)); }` }));
  m.frustumCulled = false; m.renderOrder = 8; return { m, land };
}

/** little drops: leaping where the jets fall (mode 0), or going up from the other court's water (mode 1) */
function drops(n, at, vs) {
  const p = [], r = [], I = []; for (let i = 0; i < n; i++) { const q = at(i), a = [rnd(), rnd(), rnd()]; for (const s of [0, 1]) { p.push(q[0], q[1], q[2]); r.push(a[0], a[1], a[2], s); } if (q[3] != null) r[r.length - 5] = r[r.length - 1] = 0; I.push(i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('r', new THREE.Float32BufferAttribute(r, 4));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ ...GLOW, uniforms: { t: { value: 0 }, k: { value: 0 }, at: { value: T.JET } }, vertexShader: vs, fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(vec3(1., .9, .68) * a, 1.); }' })); m.frustumCulled = false; m.renderOrder = 12; return m;
}

export const maavarRei = (X) => maavar({
  name: 'rei', len: T.LEN, sfx: X.sfx, score, time: 'zricha', field: { x0: -110, x1: 0, z0: -60, z1: 60 },
  lines: [[0.4, 2.3, 'קול העץ של הכיור<small>תמיד א, ד</small>'], [3.2, 9.4, 'שנים עשר דדים לכיור<small>יומא ג, י</small>'], [T.RUN + 0.4, T.STILL - 0.5, 'המים רצים אל רגלי האולם<small>המחשה</small>'], [T.STILL + 0.5, T.DIVE + 0.3, 'עוד לא נבנה. וכבר משתקף'],
    [T.STEP[0] + 0.1, T.GROUP[2], 'שתים עשרה מעלות<small>מידות ג, ו</small>'], [T.GROUP[3], T.BEAM[0] - 0.3, 'נדבך על נדבך<small>המחשה</small>'], [T.BEAM[0], T.ALL + 1, 'חמש אמלתראות<small>מידות ג, ז</small>'], [T.SUN + 0.1, T.BACK - 0.1, 'מאה על מאה, ברום מאה<small>מידות ד, ו</small>'], [T.STONE + 0.35, T.LEN - 0.3, 'עכשיו תורכם']],
  build(E) {
    const { G, scene, sun, hemi } = E, W = globalThis.__T, own = [], keep = (g) => { own.push(g); return g; };
    try { X.kohen && X.kohen(false); } catch (e) { /* */ }
    const life = typeof W.life === 'function' ? W.life() : W.life; try { life.setFireLevel(0); life.setSmokeLevel(0); } catch (e) { /* */ }   // (no fire on the altar yet)
    const was = { freeze: SH13.freeze, H: SH13.H }; SH13.freeze = true;
    // ── what stands in the court, what is the finished front, and what is only the sky
    const by = (n) => scene.children.find((o) => o.name === n), ulam = by('stage-ulam'), heich = by('stage-heichal'), kod = by('stage-kodesh'), chaz = kod && kod.getObjectByName('kodesh:chazit'), cy = chaz ? chaz.position.y : 0;
    const flip = [ulam, heich, kod, ...(kod ? kod.children : [])].filter(Boolean), was0 = flip.map((o) => o.visible), away = [], world = [];
    // (the crews come when their figures are loaded, so they are looked for again and again; the iron hooks of the slaughter-house blackened the whole picture from here: a fault of the metal's shine)
    const gone = new Set(), up = (o) => { while (o) { if (o === G) return true; o = o.parent; } return false; }, seek = () => scene.traverse((o) => { const n = o.name; if (!gone.has(o) && ((o.isPoints && !(o.parent && /^(sky|maavar-rei)/.test(o.parent.name)) && !up(o)) || (!n && o.parent === scene && o !== G && ((o.isMesh && o.material.blending === THREE.AdditiveBlending))) || (!n && o.isMesh && o.parent && Math.abs(o.position.x + 97.8) < 0.1 && Math.abs(o.position.y - 32) < 0.1) || n === 'h136-crane' || n === 'items' || n === 'iron' || /^(dmut:|crews-|hero-workpiece|site1|craft|fable20|yona-karov|h157-world|animal-)/.test(n))) { gone.add(o); away.push([o, o.visible]); } }); seek(); let look = 0;
    const front = (on, k = 0) => { for (const o of flip) o.visible = on; if (kod) for (const o of kod.children) o.visible = on && o === chaz; if (ulam) ulam.visible = on && !k; if (heich) heich.visible = on && !k; };
    const homes = scene.children.filter((o) => /^bayit-/.test(o.name || '')), town = (on) => { for (const o of homes) o.layers.set(on ? 0 : 31); };   // (the city chooses its houses by itself before every picture: here they are only not looked at)
    const others = () => { world.length = 0; for (const o of scene.children) if (o !== G && o.name !== 'sky' && !o.isLight && !(o.isObject3D && o.type === 'Object3D') && o.visible) world.push(o); };

    // ── the water
    const px = Math.min(1600, innerWidth * (W.renderer.getPixelRatio() || 1)), sea = new Reflector(new THREE.PlaneGeometry(4800, 4800, 96, 96), { textureWidth: Math.round(px * 0.75), textureHeight: Math.round(px * 0.75 * innerHeight / innerWidth), clipBias: 0.001, shader: WATER, multisample: 2 });
    sea.rotation.x = -Math.PI / 2; sea.position.y = SEA; sea.renderOrder = 4; sea.frustumCulled = false; const wm = sea.material, wu = wm.uniforms; wm.transparent = true; wm.depthWrite = true; wm.polygonOffset = true; wm.polygonOffsetFactor = -3; wm.polygonOffsetUnits = -3; G.add(sea);
    let other = false, fresh = true; const draw = sea.onBeforeRender; sea.onBeforeRender = function (...a) { if (!fresh) return; fresh = false; if (!other) front(true); try { draw.apply(this, a); } finally { if (!other) front(false); } };

    // ── the laver's spouts, and what comes out of them
    const near = new THREE.Group(); G.add(near); const spouts = S12.seats.map((s) => { const m = spigotMesh(X); m.userData.shared = true; m.traverse((o) => { if (o.isMesh) own.push(o.geometry); }); m.position.set(s.x, s.y, s.z); m.rotation.y = -s.bear * Math.PI / 180; near.add(m); return m; });
    const J = jets(); near.add(J.m);
    const spl = drops(360, (i) => [...J.land[i % 12], i % 12], 'attribute vec4 r; uniform float t; uniform float at[12]; varying float a; void main(){ int j = int(mod(float(gl_VertexID / 2), 12.) + .5); float q = t - at[j] - .38, f = fract(q * 2.1 + r.y), c = f + r.w * .05; float an = r.y * 6.283 + floor(q * 2.1 + r.y) * 2.4 + r.z * 40.; vec3 p = position + vec3(cos(an), 0., sin(an)) * c * (.35 + r.z * .5); p.y += (c - c * c) * (1. + r.z * 1.3); a = step(0., q) * (1. - f) * .55; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }'); near.add(spl);
    // the water that runs over the treads
    const film = (() => { const xr = S13.steps.xr, p = [], I = []; for (let i = 0; i < 6; i++) { const x1 = xr[i], x0 = xr[i + 1] || x1 - 3, y = F + 0.5 * (i + 1) + 0.012, k = p.length / 3; p.push(x0, y, -50, x1 + 0.012, y, -50, x0, y, 50, x1 + 0.012, y, 50, x1 + 0.014, y - 0.5, -50, x1 + 0.014, y - 0.5, 50); I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3, k + 1, k + 3, k + 4, k + 4, k + 3, k + 5); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I);
      return new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { t: { value: 0 }, R: { value: 0 } }, vertexShader: 'varying vec3 w; void main(){ w = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
        fragmentShader: `uniform float t, R; varying vec3 w; ${NOISE} void main(){ float d = length((w.xz - vec2(-61., 20.)) * vec2(.8, 1.)) + (n2(w.xz * 1.3 + w.y) - .5) * 2.6, m = smoothstep(R, R - .5, d); if (m < .01) discard; float r = n2(vec2(w.z * 11., (w.x * .8 + w.y * 2.) * 2.2 + t * 4.)), g = pow(r, 7.) * 2.; vec3 v = normalize(cameraPosition - w); float f = pow(1. - abs(v.y), 2.); gl_FragColor = vec4(vec3(.1, .15, .17) + vec3(.42, .5, .58) * f + vec3(1., .85, .6) * g * .5, m * (.2 + .3 * f + .3 * g)); }` })); })(); film.frustumCulled = false; film.renderOrder = 5; near.add(film);
    // the first drop: it swells at the spout's lip, hangs, and lets go
    const s0 = S12.seats[1], b0 = s0.bear * Math.PI / 180, lip = new THREE.Vector3(s0.x + Math.cos(b0) * 0.36, s0.y - 0.085, s0.z + Math.sin(b0) * 0.36), g0 = ground(lip.x);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), new THREE.ShaderMaterial({ transparent: true, vertexShader: 'varying vec3 n, e; void main(){ n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); e = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'varying vec3 n, e; void main(){ vec3 N = normalize(n), V = normalize(e), r = reflect(-V, N); float f = pow(1. - max(dot(N, V), 0.), 2.), s = pow(max(dot(r, normalize(vec3(.8, .42, .3))), 0.), 60.), b = smoothstep(.2, -.9, N.y); vec3 c = mix(vec3(.16, .13, .1), vec3(.75, .85, .95), f) + vec3(1., .74, .4) * b * .8 + s * 2.5; gl_FragColor = vec4(c, .55 + .45 * max(f, max(b, s))); }' })); bead.renderOrder = 9; near.add(bead);

    // ── the other court: the platform and the twelve steps
    const there = new THREE.Group(); G.add(there); there.userData.shared = true; const box = keep(new THREE.BoxGeometry(1, 1, 1)), M1 = frontMarble(), M2 = frontMarble('band'), oak = (() => { let m = null; if (ulam) ulam.traverse((o) => { if (o.name === 'oak' && o.isMesh) m = o.material; }); m = (m || new THREE.MeshStandardMaterial({ color: '#8A5A30', roughness: 0.8 })).clone(); m.emissive.set('#8A5A30'); m.emissiveIntensity = 0.3; own.push(m); return m; })();
    const slab = (m, x0, y0, z0, x1, y1, z1) => { const o = new THREE.Mesh(box, m); o.scale.set(x1 - x0, y1 - y0, z1 - z0); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.castShadow = o.receiveShadow = true; o.userData.y = o.position.y; there.add(o); return o; };
    const xr = S13.steps.xr, steps = xr.map((x, i) => slab(M1, i < 11 ? xr[i + 1] - 0.5 : FR.x0, F - 2, S13.steps.z0, x, F + 0.5 * (i + 1), S13.steps.z1)), glint = xr.map((x, i) => { const o = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.34, 100).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ ...GLOW, color: '#FFC46A', opacity: 0 })); own.push(o.material); o.position.set(x - 0.17, F + 0.5 * (i + 1) + 0.03, 0); there.add(o); return o; });
    // the courses, block by block
    const B = [], BH = 1.5, bands = []; for (let y = FL, k = 0; y < FR.roof - 1e-6; y += BH, k++) bands.push([y, Math.min(FR.roof, y + BH), k]);
    const N = [1, 1, 2, 4, 8, 16], when = []; { let n = 0; N.forEach((c, i) => { for (let j = 0; j < c; j++) when[n++] = T.GROUP[i] + j / c * mix(0.62, 1.1, i / 5); }); const rest = bands.length - n; for (let j = 0; n < bands.length; j++) when[n++] = T.ALL + 0.55 + Math.pow(j / rest, 0.85) * 1.55; }
    const cut = (z0, z1, n, k) => { const q = []; let z = z0; for (let i = 0; i < n; i++) { const e = i === n - 1 ? z1 : z0 + (z1 - z0) * (i + 1 + (k % 2 ? 0.28 : -0.18)) / n; q.push([z, e]); z = e; } return q; };
    const add = (x0, x1, y0, y1, z0, z1, at) => B.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: (z0 + z1) / 2, sx: x1 - x0, sy: y1 - y0, sz: z1 - z0, at, d: 1.05 + rnd() * 0.35, ox: 20 + rnd() * 26, oz: (rnd() - 0.5) * 26, r: (rnd() - 0.5) * 1.6, h: 5 + rnd() * 9 });
    for (const [y0, y1, k] of bands) { const mid = (y0 + y1) / 2, x1 = FR.face + (k % 2 ? 0.14 : 0), half = mid < S13.opening.y1 ? 10 : mid < MA.topCourse.y1 + 0.5 ? 16 : 0; const L = half ? [...cut(-50, -half, 5, k), ...cut(half, 50, 5, k)] : cut(-50, 50, 10, k); for (const [a, b] of L) add(FR.x0, x1, y0, y1, a, b, when[k] + Math.abs(a + b) / 100 * 0.11); }
    MA.beams.forEach((b, i) => { const y0 = S13.opening.y1 + 2 * i, y1 = i === 4 ? MA.topCourse.y1 + 0.4 : y0 + 2; add(FR.x0 + 4, FR.face, y0, y1, -16, 16, T.BEAM[i] - 0.05); });
    const wall = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(1, 1, 1)), M1, B.length); wall.castShadow = wall.receiveShadow = true; wall.frustumCulled = false; there.add(wall); { const c = new THREE.Color(1, 1, 1); B.forEach((b, i) => wall.setColorAt(i, c)); }
    const beams = MA.beams.map((b) => { const o = slab(oak, FR.face, b.y, -b.len / 2, FR.face + 0.75, b.y + b.h, b.len / 2); return o; }), cs = MA.courses.map((c, i) => slab(M2, FR.face, c.y0, -c.half, FR.face + 0.7, c.y1, c.half));
    const rain = drops(520, () => [mix(-74, 46, rnd()), 0, mix(-62, 62, rnd())], `attribute vec4 r; uniform float t, k; varying float a; void main(){ float s = 5. + 9. * r.x, L = 60. + 40. * r.y, y = mod(t * s * (1. + k) + r.z * L, L); vec3 p = position; p.y = ${F.toFixed(1)} + y + r.w * (.3 + s * .055 * (1. + 2. * k)); a = smoothstep(0., 3., y) * smoothstep(L, L * .4, y) * (.16 + .5 * r.x) * step(r.y, .35 + k * .65); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`); there.add(rain);
    // when the sun comes, the water leaps up before the whole front and falls again
    const leap = drops(1500, () => [-54.4 + rnd() * 1.6, 0, mix(-54, 54, rnd())], `attribute vec4 r; uniform float t, k; varying float a; void main(){ float q = t - ${T.SUN.toFixed(2)} - abs(position.z) * .009 - r.y * .22, V = (16. + 34. * r.x * r.x) * (1. - abs(position.z) * .006), s = q - r.w * .035, y = V * s - 13. * s * s; vec3 p = position + vec3((3. + 9. * r.z) * s, y, (r.y - .5) * 7. * s); p.y += ${F.toFixed(1)}; a = step(0., s) * step(0., y) * (.35 + .65 * r.z) * smoothstep(3.6, 1.2, q); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`); there.add(leap);
    const halo = (p, size, col) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShaderMaterial({ ...GLOW, depthTest: false, uniforms: { k: { value: 0 }, c: { value: new THREE.Color(col) } }, vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; vec4 q = modelViewMatrix * vec4(0., 0., 0., 1.); q.xy += position.xy; gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform float k; uniform vec3 c; varying vec2 v; void main(){ float d = length(v); gl_FragColor = vec4(c * max(exp(-d * 4.2) - .015, 0.) * k * smoothstep(1., .8, d), 1.); }' })); m.position.copy(p); m.frustumCulled = false; m.renderOrder = 26; G.add(m); return m; };
    const heart = halo(new THREE.Vector3(FR.face + 3, 48, 0), 150, '#FFC065'), hit = halo(new THREE.Vector3(FR.face + 1, FL + 1, 16), 64, '#FFD79A');

    // ── the first real stone
    const stone = new THREE.Mesh(keep(new THREE.BoxGeometry(6, 4, 18)), M1); stone.userData.shared = true; stone.castShadow = stone.receiveShadow = true; stone.visible = false; G.add(stone); const SX = FR.face - 3, SZ = -19.2;

    // ── the roads of the eye. [t, eye, aim, lens]
    const road = (R) => (t, j) => { let i = 1; while (i < R.length - 1 && t > R[i][0]) i++; const a = R[i - 1], b = R[i], z = R[i - 2] || a, y = R[i + 1] || b, h = b[0] - a[0], u = clamp((t - a[0]) / h), m = (p, q, r) => { const d0 = (q[j] - p[j]) / ((q[0] - p[0]) || 1), d1 = (r[j] - q[j]) / ((r[0] - q[0]) || 1); return d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); }, m0 = z === a ? 0 : m(z, a, b), m1 = y === b ? 0 : m(a, b, y), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * h * m1; };
    const pol = (deg, r, y) => [K.x + Math.cos(deg * Math.PI / 180) * r, y, K.z + Math.sin(deg * Math.PI / 180) * r];
    const HERE = road([[0, lip.x + 0.55, lip.y + 0.12, lip.z - 1.25, lip.x - 0.12, lip.y + 0.02, lip.z + 0.05, 36], [2.35, lip.x + 0.66, lip.y + 0.02, lip.z - 1.2, lip.x - 0.06, lip.y - 0.06, lip.z + 0.05, 36], [3.6, ...pol(-34, 5.1, 21.7), K.x + 1.2, 21.3, K.z - 0.2, 46], [6.4, ...pol(-4, 6.3, 20.4), K.x + 0.6, 21.6, K.z, 50], [9.4, ...pol(33, 7.6, 21.6), K.x + 0.4, 21.1, K.z, 50], [10.3, -55.6, 22.4, 23, -70, 18.4, 8, 52], [11.5, -56, 21.4, 3, -76, 14, -13, 60], [12.8, -47.5, 19.6, -27, -76, 7, -31, 66], [13.8, -31, 18.2, -44, -70, 0, -34, 70], [T.STILL - 0.3, -13.2, 17.5, -52.5, -58, -5, -16.4, 72], [T.DIVE, -13.7, 17.4, -52, -58, -5.6, -16.2, 71], [T.CROSS, -18.4, 17.05, -48, -44, -8, -28, 70]]);
    const THERE = road([[T.CROSS, -14, 16.9, -14, -76, 25, 0, 62], [T.GROUP[0], -10, 17.4, -7, -76, 27, 0, 60], [T.GROUP[2], -4, 19.5, 8, -76, 29, 0, 58], [T.GROUP[4], 8, 27, 22, -76, 38, 0, 56], [T.BEAM[0], 26, 30, 24, -76, 48, 0, 56], [T.BEAM[4], 18, 34, 15, -76, 55, 0, 54], [T.SUN, 36, 24, 18, -76, 60, 0, 58], [T.SUN + 0.35, 37, 23.6, 16, -76, 60, 0, 58.5], [T.SUN + 1.7, 52, 20.4, 5, -76, 50, 0, 70], [T.BACK + 0.6, 60, 19.4, 0, -76, 49, 0, 71]]);
    const BACK = road([[T.BACK - 0.01, -31, 18.2, -40, -76, 10, -14, 56], [T.STONE - 0.25, -37.5, 18.9, -36.6, -76, 15, -16, 48], [T.LEN, -40.6, 19.6, -34.6, -76, 17, -16.6, 45]]);
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), p4 = new THREE.Vector3(), s4 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), C = new THREE.Color(), done = new Uint8Array(B.length); let mode = -1, stay = false;
    const sunC = sun.color.clone(), hemiI = hemi.intensity, sunI = sun.intensity;
    return {
      tick(t, dt, eye, aim) {
        E.M.pre && E.M.pre(t); fresh = true; if (++look % 8 === 0) seek(); for (const [o] of away) o.visible = false;
        const md = t < T.CROSS ? 0 : t < T.BACK ? 1 : 2; other = md === 1; E.hour(md === 1 && t >= T.SUN - 0.02 ? 'golden' : 'zricha'); for (const o of world) o.visible = true; world.length = 0; front(false);
        if (md !== mode) { mode = md; town(!other); if (md === 1) { E.sunAt(17, 33, new THREE.Vector3(-70, 50, 0), 105); done.fill(0); } else E.sunAt(md ? 24 : 27, md ? 40 : 28, new THREE.Vector3(-52, 20, md ? -8 : 14), 70); sun.color.set(md === 1 ? '#FFD9A6' : '#FFE0B4'); hemi.intensity = hemiI * (md === 1 ? 1.25 : 1.15); }
        if (other) { others(); for (const o of world) o.visible = false; if (globalThis.__T.renderer.shadowMap) E.shade(); }
        const R = [HERE, THERE, BACK][md]; eye.set(R(t, 1), R(t, 2), R(t, 3)); aim.set(R(t, 4), R(t, 5), R(t, 6));
        near.visible = !other; there.visible = other; heart.visible = other; hit.visible = md === 2 || (other && t > T.BEAM[0] && t < T.ALL + 0.4); stone.visible = md === 2 && t > T.STONE - 0.42;
        // ── the water's face
        wu.t.value = t; wu.sea.value = other ? 1 : 0; sea.visible = other || t > 7.5; wu.still.value = other ? 0 : md === 2 ? 1 : ss(T.RUN + 2, T.STILL, t); wu.gold.value = other ? 0.5 : t > T.DIVE ? 1.6 : 0.1;
        wu.R.value = md === 2 ? 95 : mix(0, 10, ss(7.5, T.RUN, t)) + 74 * ss(T.RUN - 0.9, T.STILL - 0.7, t); wu.rip.value = other ? mix(0.5, 1.1, ss(T.ALL, T.SUN, t)) * mix(1, 0.35, ss(T.SUN, T.SUN + 1.5, t)) : md === 2 ? 0.08 : mix(1.5, 0.05, ss(T.RUN + 2.5, T.STILL, t));
        const rg = wu.ring.value, set = (i, x, z, at, w) => rg[i].set(x, z, at, t >= at ? w : 0);
        if (md === 0) { set(0, -27, -42, T.STILL, 0.35); set(1, -22, -45.4, T.DIVE, 0.9); set(2, -22, -45.4, T.DIVE + 0.35, 1.2); set(3, -22, -45.4, T.DIVE + 0.7, 1.4); }
        else if (md === 1) { const all = [...T.GROUP, ...T.BEAM, T.SUN].filter((a) => a <= t).slice(-3); set(0, -55, 0, T.CROSS, 1.2); for (let i = 0; i < 3; i++) set(i + 1, -52, 0, all[i] == null ? 99 : all[i], all[i] === T.SUN ? 2.4 : 1); }
        else { set(0, -48, -18, T.BACK, 0.4); set(1, -55, -19, T.STONE + 0.08, 2.2); set(2, -55, -19, T.STONE + 0.45, 1.1); set(3, 0, 0, 99, 0); }
        // ── the laver: the drop, the jets, the plugs
        if (near.visible) { J.m.material.uniforms.t.value = spl.material.uniforms.t.value = film.material.uniforms.t.value = t; J.m.visible = spl.visible = md === 0; spouts.forEach((s, n) => { s.userData.plug.position.y = 0.1 + 0.09 * ss(T.JET[n] - 0.12, T.JET[n], t); }); film.material.uniforms.R.value = md === 2 ? 95 : 14 * ss(2.6, 10, t) + 70 * ss(10, 13.6, t); 
          const fall = T.DROP - Math.sqrt((lip.y - g0) / 16), q = Math.max(0, t - fall), r = 0.052 * Math.pow(clamp((t + 0.5) / (fall + 0.5)), 0.6), st = ss(fall - 0.5, fall, t) * 0.5; bead.visible = md === 0 && t < T.DROP; bead.scale.set(r * (1 - st * 0.18), r * (1.05 + st * (q ? Math.max(0, 0.6 - q * 6) : 0.6)), r * (1 - st * 0.18)); bead.position.set(lip.x, lip.y - r * (0.7 + st) - 16 * q * q, lip.z); }
        // ── the other court is built
        if (other) {
          const full = t > T.SUN - 0.03; steps.forEach((s, i) => { const u = clamp((t - T.STEP[i] + 0.35) / 0.35), e = 1 - Math.pow(1 - u, 3); s.position.y = s.userData.y - (1 - e) * (4 + i * 0.5); s.visible = u > 0; glint[i].visible = u > 0 && !full; glint[i].material.opacity = 0.9 * u * Math.exp(-Math.max(0, t - T.STEP[i]) * 2.2); });
          wall.visible = !full; if (!full) { let n = 0; B.forEach((b, i) => { const u = (t - b.at + b.d) / b.d; if (done[i] || (u <= 0 && t > T.CROSS + 0.3 && done[i] === 0 && t < b.at - b.d - 0.2 && i % 7 !== 0 && n < 0)) return; const v = clamp(u);
              if (u <= 0) { m4.makeScale(1e-4, 1e-4, 1e-4); wall.setMatrixAt(i, m4); return; }
              const e = v * v * (1.9 - 0.9 * v), k = 1 - e; p4.set(b.x + b.ox * k * k, mix(F - 3, b.y, Math.min(1, e * 1.06 - 0.06 * v)) + Math.sin(v * Math.PI) * b.h, b.z * (1 + 0.25 * k) + b.oz * k); q4.setFromAxisAngle(UP, b.r * k); const sc = mix(0.55, 1, ss(0, 0.8, v)); s4.set(mix(3.4, b.sx, ss(0.75, 1, v)), b.sy * mix(1.25, 1, v), b.sz * sc); if (v < 1) p4.x += (b.sx - s4.x) / 2; m4.compose(p4, q4, s4); wall.setMatrixAt(i, m4);
              const f = Math.exp(-Math.max(0, t - b.at) * 4.5), a = 1 - ss(0.35, 1, v); C.setRGB(mix(1, 0.42, a) + f * 0.75 * (v >= 1 ? 1 : 0), mix(1, 0.86, a) + f * 0.42 * (v >= 1 ? 1 : 0), mix(1, 0.95, a) + f * 0.08 * (v >= 1 ? 1 : 0)); wall.setColorAt(i, C); if (t > b.at + 1.4) done[i] = 1; }); wall.instanceMatrix.needsUpdate = true; wall.instanceColor.needsUpdate = true; }
          beams.forEach((o, i) => { const u = clamp((t - T.BEAM[i] + 0.9) / 0.9), e = u * u * (1.7 - 0.7 * u); o.visible = u > 0 && !full; o.position.set(FR.face + 0.375 + 16 * (1 - e) * (1 - e) + 3 * (1 - e), mix(F - 2, o.userData.y, e) + Math.sin(u * Math.PI) * 7, 0); o.rotation.y = (1 - e) * (i % 2 ? 0.5 : -0.5); cs[i].visible = t > T.BEAM[i] - 0.08 && !full; if (t >= T.BEAM[i]) { hit.position.set(FR.face + 2, o.userData.y, 0); hit.material.uniforms.k.value = 0.62 * Math.exp(-(t - T.BEAM[i]) * 6); } });
          // Herod's front, as it stands in the game: its columns and its gold come up through the steps
          if (t > T.ALL + 0.3) { front(true, full ? 0 : 1); if (chaz) chaz.position.y = cy - 104 * Math.pow(1 - ss(T.ALL + 0.3, T.SUN - 0.12, t), 1.5); }
          rain.material.uniforms.t.value = leap.material.uniforms.t.value = t; leap.visible = t > T.SUN; rain.material.uniforms.k.value = ss(T.ALL, T.SUN, t) * 0.8; rain.visible = true;
          const up = ss(T.ALL, T.SUN, t), g = Math.exp(-Math.max(0, t - T.SUN) * 1.6) * (t > T.SUN ? 1 : 0); sun.intensity = sunI * (t < T.SUN ? 0.3 + 0.16 * up : 0.98 + 0.45 * g); sun.color.set(t < T.SUN ? '#E9E4F2' : '#FFC98A'); hemi.intensity = hemiI * (t < T.SUN ? 1.35 : 1.05); heart.material.uniforms.k.value = 0.1 * up + 0.42 * g + 0.16 * (t > T.SUN ? 1 : 0);
        } else { if (chaz) chaz.position.y = cy; sun.intensity = sunI; }
        // ── the first real stone, down to its place
        if (md === 2) { const u = clamp((t - T.STONE + 0.42) / 0.42), q = Math.max(0, t - T.STONE); stone.position.set(SX, FL + 2 + 30 * (1 - u * u), SZ); if (stone.visible && !stay) { E.shade(); if (u >= 1) stay = true; } hit.material.uniforms.k.value = t > T.STONE ? 1.2 * Math.exp(-q * 1.3) : 0; hit.position.set(FR.face + 1, FL + 1, SZ); }
        return R(t, 7);
      },
      light() { mode = -1; },
      dispose() { town(true); try { life.setFireLevel(1); life.setSmokeLevel(1); } catch (e) { /* */ } for (const o of world) o.visible = true; flip.forEach((o, i) => { o.visible = was0[i]; }); if (chaz) chaz.position.y = cy; sun.color.copy(sunC); sun.intensity = sunI; hemi.intensity = hemiI; SH13.freeze = was.freeze; for (const [o, v] of away) o.visible = v; for (const g of own) g.dispose(); sea.getRenderTarget().dispose(); sea.material.dispose(); },
    };
  },
  cuts: [T.CROSS, T.BACK],
});
