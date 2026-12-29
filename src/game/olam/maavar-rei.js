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
import { KOROT, korahMat } from '../../look/korot.js';
import { loadKli } from '../dmuyot/kelim.js';
import { waves, WV, pool, drop as bead3, spray, child, A as HOLLOW } from './mayim.js';
import { SH13 } from '../h136/world.js';
import { maavar, clamp, ss, mix } from './maavar.js';
import { T, score, SLOW } from './rei-kol.js';

const S12 = BOOK.s12, S13 = BOOK.s13, F = S13.floor, FL = S13.hallFloor, FR = S13.front, MA = S13.maltra, K = S12.kiyor, SEA = F + 0.035;
const GLOW = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide };
const rnd = (() => { let q = 1312; return () => (q = (q * 16807) % 2147483647) / 2147483647; })();
/* the laver: the good one (Meshy 70-v3, beaten copper), with twelve spouts all round (tools/kiyor12.mjs). It hangs over its pool, dug in the steps
 * (Middot 3:6 the steps, Zevachim 20a the pit it goes down to). LAV = its size; TIP = the mouth of a spout; POOL = the dug pool, brimful. */
const LAV = { k: 2.43, y: 19.3 }, TIP = { r: 0.938 * 2.43, y: 19.3 + (0.288 + 0.767) * 2.43 }, POOL = { x0: -65, x1: -60.25, z0: 16.95, z1: 23.05, y: 19.08 };
const SEATS = Array.from({ length: 12 }, (_, i) => { const n = [0, 11, 1, 10, 2, 9, 3, 8, 4, 7, 5, 6][i], b = 15 + n * 30; return { bear: b, c: Math.cos(b * Math.PI / 180), s: Math.sin(b * Math.PI / 180) }; });
const wet = (x, z) => x > POOL.x0 && x < POOL.x1 && z > POOL.z0 && z < POOL.z1;
const ground = (x) => F + 0.5 * S13.steps.xr.filter((e) => x <= e).length;   // (the steps' treads under the laver)
const NOISE = 'float h2(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + 1.), f.x), f.y); }';

/* ───────── the water: a true mirror of what stands over it (or of what will stand) ───────── */
const WATER = {
  name: 'rei-water',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, t: { value: 0 }, rip: { value: 1 }, wave: { value: null }, still: { value: 0 }, sea: { value: 0 }, R: { value: 0 }, o: { value: 1 }, ring: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, -99, 0)) }, gold: { value: 0 } },
  vertexShader: 'uniform mat4 textureMatrix; varying vec4 u; varying vec3 w; void main(){ u = textureMatrix * vec4(position, 1.); vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
  fragmentShader: `${WV} uniform sampler2D tDiffuse; uniform float t, rip, still, sea, R, o, gold; uniform vec4 ring[4]; varying vec4 u; varying vec3 w; ${NOISE}
  void main(){
    vec2 p = w.xz; float e = 1., m = 1.;
    if (sea < .5) { float d = length((p - vec2(-57., 20.)) * vec2(1., .8)) + (n2(p * .55) - .5) * 5. + (n2(p * 2.1) - .5) * 1.1; e = R - d; m = smoothstep(0., .35, e); if (m < .004 || p.x < -55.3 || p.x > -11.3) discard; }
    vec3 v = cameraPosition - w; float D = length(v); v /= D; float far = 1. / (1. + D * .03);
    vec2 g = vec2(sin(p.x * 1.7 + p.y * .6 + t * 1.9) + .6 * sin(p.x * 3.9 - p.y * 2.3 - t * 2.7), sin(p.y * 1.9 - p.x * .7 + t * 1.6) + .6 * sin(p.y * 4.3 + p.x * 1.9 + t * 2.3)) * .012 * rip * far;
    float gl = 0.; for (int i = 0; i < 4; i++) { float q = t - ring[i].z; if (q < 0.) continue; vec2 c = p - ring[i].xy; float r = length(c); vec2 h = wv(r, q, 1.5, 4.2) * ring[i].w; g -= c / max(r, .01) * h.y * .55 * far; gl += max(0., -h.y) * smoothstep(.02, .3, abs(h.y)) * .5; }
    g /= 1. + length(g) * 5.; vec3 c = texture2D(tDiffuse, u.xy / u.w + g).rgb; c = c.r >= 0. && c.g >= 0. && c.b >= 0. ? min(c, vec3(6.)) : vec3(.5);
    float f = .06 + .94 * pow(1. - max(v.y, 0.), 3.2), k = mix(f, 1., max(still, sea * .72));
    vec3 deep = mix(vec3(.02, .06, .075), vec3(.03, .16, .2), sea);
    vec3 col = mix(deep, c * mix(vec3(.93, .98, 1.), vec3(1.), still), k);
    col += vec3(1., .72, .34) * gl * (.35 + gold) + vec3(.8, .95, 1.) * (1. - smoothstep(0., .5, abs(e - .25))) * .16 * (1. - sea);
    gl_FragColor = vec4(col, (sea > .5 ? 1. : m * mix(.45, 1., k)) * o);
  }`,
};

/* ───────── the twelve jets: each a true parabola from its spout to the step it falls on ───────── */
function jets(cube) {
  const pos = [], nor = [], a = [], I = [], land = [], V = 30, S = 10;
  SEATS.forEach((s, n) => {
    const cx = s.c, cz = s.s, x0 = K.x + cx * TIP.r, z0 = K.z + cz * TIP.r, out = 0.42, ex = x0 + cx * out, ez = z0 + cz * out, gy = wet(ex, ez) ? POOL.y : ground(ex), h = TIP.y - gy; land.push([ex, gy + 0.01, ez]);
    for (let i = 0; i <= V; i++) { const u = i / V, x = x0 + cx * out * u, z = z0 + cz * out * u, y = TIP.y - h * (0.14 * u + 0.86 * u * u), tx = out, ty = -h * (0.14 + 1.72 * u), l = Math.hypot(tx, ty), r = 0.058 * mix(1, 0.4, Math.pow(u, 0.6));
      for (let j = 0; j <= S; j++) { const q = j / S * Math.PI * 2, side = Math.cos(q), up = Math.sin(q), nx = -cz * side + cx * (-ty / l) * up, ny = (tx / l) * up, nz = cx * side + cz * (-ty / l) * up; pos.push(x + nx * r, y + ny * r, z + nz * r); nor.push(nx, ny, nz); a.push(u, n, j / S); }
      if (i) for (let j = 0; j < S; j++) { const k = pos.length / 3 - (S + 1) + j, p = k - (S + 1); I.push(p, k, p + 1, p + 1, k, k + 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('a', new THREE.Float32BufferAttribute(a, 3)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, at: { value: T.JET }, cube: { value: cube } },
    vertexShader: 'attribute vec3 a; varying vec3 v, n, e; varying float q; uniform float t; uniform float at[12]; void main(){ v = a; q = t - at[int(a.y + .5)]; n = normal; float k = a.x * a.x; vec3 p = position + normal * .02 * (sin(a.x * 31. - t * 21. + a.y * 3.) * .6 + sin(a.x * 57. - t * 34. + a.y)) * k + vec3(sin(t * 9. + a.y * 2.3 - a.x * 6.), 0., cos(t * 7.6 + a.y * 1.7 - a.x * 6.)) * .025 * k; vec4 w = modelMatrix * vec4(p, 1.); e = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 v, n, e; varying float q; uniform float t; uniform samplerCube cube; ${NOISE}
    vec3 cu(vec3 d){ vec3 c = textureCube(cube, vec3(-d.x, d.y, d.z)).rgb; return c.r >= 0. && c.g >= 0. && c.b >= 0. ? min(c, vec3(5.)) : vec3(.5); }
    void main(){ float u = v.x; if (q < 0. || u > q * 2.2) discard; float y = v.x * 9. - t * 9., a = v.z * 6.2832; vec3 N = normalize(n), V = normalize(e); N = normalize(N + (vec3(n2(vec2(cos(a) * 1.6 + v.y * 7., y)), n2(vec2(y * .7, sin(a) * 1.6 + v.y * 5.)), n2(vec2(sin(a) * 1.6 + 9., y * 1.3))) - .5) * (.25 + 1.1 * u)); if (dot(N, V) < 0.) N = N - 2. * dot(N, V) * V;
      float nv = clamp(dot(N, V), 0., 1.), F = .04 + .96 * pow(1. - nv, 4.); vec3 c = mix(cu(refract(-V, N, .75)) * vec3(.88, .97, 1.), cu(reflect(-V, N)), F); gl_FragColor = vec4(c + F * .12, mix(.5, .95, F) * (1. - smoothstep(.985, 1., u)));
    }` }));
  m.frustumCulled = false; m.renderOrder = 8; return { m, land };
}

/** little drops: leaping where the jets fall (mode 0), or going up from the other court's water (mode 1) */
function drops(n, at, vs) {
  const p = [], r = [], I = []; for (let i = 0; i < n; i++) { const q = at(i), a = [rnd(), rnd(), rnd()]; for (const s of [0, 1]) { p.push(q[0], q[1], q[2]); r.push(a[0], a[1], a[2], s); } if (q[3] != null) r[r.length - 5] = r[r.length - 1] = 0; I.push(i); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('r', new THREE.Float32BufferAttribute(r, 4));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ ...GLOW, uniforms: { t: { value: 0 }, k: { value: 0 }, at: { value: T.JET } }, vertexShader: vs, fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(vec3(1., .9, .68) * a, 1.); }' })); m.frustumCulled = false; m.renderOrder = 12; return m;
}

export const maavarRei = async (X) => { let kli = null; try { kli = (await loadKli('kiyor-12')).clone(true); } catch (e) { console.warn('[maavar] kiyor', e && e.message); return false; } return maavar({
  name: 'rei', len: T.LEN, sfx: X.sfx, score, time: 'zricha', field: { x0: -110, x1: 0, z0: -60, z1: 60 },
  lines: [[0.4, 2.3, 'קול העץ של הכיור<small>תמיד א, ד</small>'], [T.JET[0] + 0.3, T.RUN - 0.6, 'שנים עשר דדים לכיור<small>יומא ג, י</small>'], [T.RUN + 0.4, T.STILL - 0.5, 'המים רצים אל רגלי האולם<small>המחשה</small>'], [T.STILL + 0.5, T.DIVE + 0.3, 'עוד לא נבנה. וכבר משתקף'],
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
    const gone = new Set(), up = (o) => { while (o) { if (o === G) return true; o = o.parent; } return false; }, seek = () => scene.traverse((o) => { const n = o.name; if (!gone.has(o) && ((o.isPoints && !(o.parent && /^(sky|maavar-rei)/.test(o.parent.name)) && !up(o)) || (!n && o.parent === scene && o !== G && ((o.isMesh && o.material.blending === THREE.AdditiveBlending))) || (!n && o.isMesh && o.parent && Math.abs(o.position.x + 97.8) < 0.1 && Math.abs(o.position.y - 32) < 0.1) || n === 'h136-crane' || n === 'items' || n === 'iron' || n === 'h135-kiyor' || /^(h135-pit|h135-cut|h135-rod|water-|dmut:|crews-|hero-workpiece|site1|craft|fable20|yona-karov|h157-world|animal-)/.test(n))) { gone.add(o); away.push([o, o.visible]); } }); seek(); let look = 0;
    const front = (on, k = 0) => { for (const o of flip) o.visible = on; if (kod) for (const o of kod.children) o.visible = on && o === chaz; if (ulam) ulam.visible = on && !k; if (heich) heich.visible = on && !k; korot.visible = on && !k; };
    const homes = scene.children.filter((o) => /^bayit-/.test(o.name || '')), town = (on) => { for (const o of homes) o.layers.set(on ? 0 : 31); };   // (the city chooses its houses by itself before every picture: here they are only not looked at)
    const others = () => { world.length = 0; for (const o of scene.children) if (o !== G && o.name !== 'sky' && !o.isLight && !(o.isObject3D && o.type === 'Object3D') && o.visible) world.push(o); };

    // the carved and painted beams on the finished front as well, in the water and over it (the set's own are plain oak)
    const korot = new THREE.Group(); korot.visible = false; korot.userData.shared = true; G.add(korot); if (KOROT) MA.beams.forEach((b, i) => { const g = new THREE.PlaneGeometry(b.len, b.h).rotateY(Math.PI / 2), m = korahMat(i).clone(), o = new THREE.Mesh(g, m); for (const k of ['map', 'normalMap']) { const x = m[k] = m[k].clone(); x.repeat.set(x.repeat.x / 2, 0.6); x.offset.y = 0.2; own.push(x); } m.color.setRGB(0.9, 0.95, 1.25); own.push(g, m);   // (far off its mouldings melted all five into one brown: there only the painted field is seen, twice as large)
      o.position.set(FR.face + 0.84, b.y + b.h / 2, 0); o.receiveShadow = true; korot.add(o); });
    // ── the water
    const px = Math.min(1600, innerWidth * (W.renderer.getPixelRatio() || 1)), sea = new Reflector(new THREE.PlaneGeometry(4800, 4800, 96, 96), { textureWidth: Math.round(px * 0.75), textureHeight: Math.round(px * 0.75 * innerHeight / innerWidth), clipBias: 0.001, shader: WATER, multisample: 2 });
    sea.rotation.x = -Math.PI / 2; sea.position.y = SEA; sea.renderOrder = 4; sea.frustumCulled = false; const wm = sea.material, wu = wm.uniforms; wu.wave.value = waves(); wm.transparent = true; wm.depthWrite = true; wm.polygonOffset = true; wm.polygonOffsetFactor = -3; wm.polygonOffsetUnits = -3; G.add(sea);
    let other = false, fresh = true, basin = null; const draw = sea.onBeforeRender; sea.onBeforeRender = function (...a) { if (!fresh) return; fresh = false; const pv = basin && basin.visible; if (pv) basin.visible = false; if (!other) front(true); try { draw.apply(this, a); } finally { if (!other) front(false); if (pv) basin.visible = true; } };

    // ── the laver's spouts, and what comes out of them
    const near = new THREE.Group(); G.add(near); const sunV = new THREE.Vector3(0, 1, 0), cubeT = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: false }), cubeC = new THREE.CubeCamera(0.12, 6000, cubeT);
    const H0 = SEATS[0], lip = new THREE.Vector3(K.x + H0.c * (TIP.r + 0.02), TIP.y - 0.03, K.z + H0.s * (TIP.r + 0.02)), HIT = [lip.x, lip.z]; let seen = false;
    kli.scale.setScalar(LAV.k); kli.position.set(K.x, LAV.y + 0.767 * LAV.k, K.z); const pot = new THREE.Group(); pot.add(kli); near.add(pot); pot.userData.shared = true; kli.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const m = o.material = o.material.clone(); own.push(m); m.envMapIntensity = 1.5; m.roughness = 0.8; m.color.setRGB(1.75, 1.5, 1.2); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.50, .235, .085) * (.55 + 1.1 * smoothstep(0., .5, diffuseColor.g)), .55);'); }; m.customProgramCacheKey = () => 'kiyor-12'; for (const q of [m.map, m.normalMap, m.roughnessMap]) if (q) q.anisotropy = 8; m.needsUpdate = true; });
    // it stands (ירון 29.12: "התחתית של הכיור עומדת באוויר?!"): a round stone comes up from the pool's floor, a little wider than its foot, and carries it. המחשה
    let footR = 0; pot.updateMatrixWorld(true); { const v = new THREE.Vector3(); kli.traverse((o) => { if (!o.isMesh) return; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); if (v.y < LAV.y + 0.3) footR = Math.max(footR, Math.hypot(v.x - K.x, v.z - K.z)); } }); } const BASE = footR + 0.16;
    const baseM = new THREE.MeshStandardMaterial({ color: '#A39A88', roughness: 0.5, envMapIntensity: 0.9 }); own.push(baseM); baseM.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n varying vec3 bw;').replace('#include <begin_vertex>', '#include <begin_vertex>\n bw = position;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n varying vec3 bw; ${NOISE}`).replace('#include <map_fragment>', `#include <map_fragment>\n { vec2 q = vec2(atan(bw.z, bw.x) * 5., bw.y * 3.); float n = n2(q * 2.) * .5 + n2(q * 7.) * .3 + n2(q * 23.) * .2, wet = 1. - smoothstep(.02, .11, bw.y - ${POOL.y.toFixed(3)} - .05 * n2(q * 3.)); diffuseColor.rgb *= (.78 + .42 * n) * mix(1., .55, wet); }`); };   // (stone, dark where the water has wetted it)
    { const y0 = POOL.y - 1.2, y1 = LAV.y + 0.015, L = [[BASE, y0], [BASE, y1 - 0.05], [BASE - 0.015, y1 - 0.018], [BASE - 0.05, y1], [0, y1]].map(([x, y]) => new THREE.Vector2(x, y)), o = new THREE.Mesh(keep(new THREE.LatheGeometry(L, 72)), baseM); o.position.set(K.x, 0, K.z); o.castShadow = o.receiveShadow = true; o.userData.shared = true; near.add(o); }
    const brim = new THREE.Mesh(keep(new THREE.CircleGeometry(0.85 * LAV.k, 48).rotateX(-Math.PI / 2)), new THREE.MeshStandardMaterial({ color: '#0E3A44', roughness: 0.06, metalness: 0.1, envMapIntensity: 1.4 })); brim.position.set(K.x, LAV.y + 1.44 * LAV.k, K.z); near.add(brim);
    const curb = frontMarble(), kerb = (x0, y0, z0, x1, y1, z1) => { const o = new THREE.Mesh(keep(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0)), curb); o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); o.castShadow = o.receiveShadow = true; o.userData.shared = true; near.add(o); }; kerb(POOL.x1, F, POOL.z0 - 0.42, POOL.x1 + 0.42, POOL.y + 0.05, POOL.z1 + 0.42); kerb(POOL.x0, F, POOL.z0 - 0.42, POOL.x1, POOL.y + 0.05, POOL.z0); kerb(POOL.x0, F, POOL.z1, POOL.x1, POOL.y + 0.05, POOL.z1 + 0.42);
    const J = jets(cubeT.texture); near.add(J.m);
    const P = pool({ ...POOL, foot: [K.x, K.z, BASE], at: HIT, seats: J.land.map((l, i) => [l[0], l[2], wet(l[0], l[2]) ? T.JET[i] + 0.4 : 1e6]), cube: cubeT.texture, sun: sunV, px: px * 0.7 }); near.add(P.mesh, P.crown); basin = P.mesh; { const d = basin.onBeforeRender; basin.onBeforeRender = function (...a) { const v = sea.visible; sea.visible = false; try { d.apply(this, a); } finally { sea.visible = v; } }; }   // (two mirrors in one picture: neither may draw the other, or it is drawn for the wrong eye)
    const spl = drops(360, (i) => [...J.land[i % 12], i % 12], 'attribute vec4 r; uniform float t; uniform float at[12]; varying float a; void main(){ int j = int(mod(float(gl_VertexID / 2), 12.) + .5); float q = t - at[j] - .38, f = fract(q * 2.1 + r.y), c = f + r.w * .05; float an = r.y * 6.283 + floor(q * 2.1 + r.y) * 2.4 + r.z * 40.; vec3 p = position + vec3(cos(an), 0., sin(an)) * c * (.22 + r.z * .5); p.y += (c - c * c) * (.9 + r.z * 1.7); a = step(0., q) * (1. - f) * .95; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }'); near.add(spl);
    // the water that runs over the treads
    const film = (() => { const xr = S13.steps.xr, p = [], I = []; for (let i = 0; i < 6; i++) { const x1 = xr[i], x0 = xr[i + 1] || x1 - 3, y = F + 0.5 * (i + 1) + 0.012, k = p.length / 3; p.push(x0, y, -50, x1 + 0.012, y, -50, x0, y, 50, x1 + 0.012, y, 50, x1 + 0.014, y - 0.5, -50, x1 + 0.014, y - 0.5, 50); I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3, k + 1, k + 3, k + 4, k + 4, k + 3, k + 5); }
      { const a = POOL.x1 - 0.02, b = POOL.x1 + 0.435, y = POOL.y + 0.062, z0 = POOL.z0 - 0.42, z1 = POOL.z1 + 0.42, k = p.length / 3; p.push(a, y, z0, b, y, z0, a, y, z1, b, y, z1, b, ground(b) + 0.01, z0, b, ground(b) + 0.01, z1); I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3, k + 1, k + 3, k + 4, k + 4, k + 3, k + 5); }   // (and over the pool's edge)
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I);
      return new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { t: { value: 0 }, R: { value: 0 }, cube: { value: cubeT.texture }, sun: { value: sunV } }, vertexShader: 'varying vec3 w; void main(){ w = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
        fragmentShader: `uniform float t, R; uniform samplerCube cube; uniform vec3 sun; varying vec3 w; ${NOISE}
        vec3 cu(vec3 d){ vec3 c = textureCube(cube, vec3(-d.x, d.y, d.z)).rgb; return c.r >= 0. && c.g >= 0. && c.b >= 0. ? min(c, vec3(5.)) : vec3(.5); }
        float hh(vec2 p){ return n2(vec2(p.x * 1.7 - t * 2.1, p.y * 2.6)) + .5 * n2(vec2(p.x * 3.9 - t * 3.6, p.y * 6.1 + 3.)) + .22 * n2(vec2(p.x * 9. - t * 6., p.y * 13.)); }
        void main(){ float d = length((w.xz - vec2(-61., 20.)) * vec2(.8, 1.)) + (n2(w.xz * 1.3 + w.y) - .5) * 2.6, m = 1. - smoothstep(R - .5, R, d); if (m < .01 || (w.x < ${POOL.x1.toFixed(2)} - .05 && w.x > ${POOL.x0.toFixed(2)} && abs(w.z - 20.) < 3.4 && w.y < ${POOL.y.toFixed(2)})) discard;
          vec3 G = abs(normalize(cross(dFdx(w), dFdy(w)))), V = normalize(cameraPosition - w); bool fall = G.x > .7; vec2 p = fall ? vec2(w.y * -.5 + w.x * .1, w.z * 1.7) : w.xz; float e = .03, far = 1. / (1. + pow(length(cameraPosition - w) * .055, 2.)), h = hh(p); vec2 q = vec2(hh(p + vec2(e, 0.)) - h, hh(p + vec2(0., e)) - h) / e * (fall ? .07 : .085) * far; vec3 N = normalize(fall ? vec3(1., -q.x, -q.y) : vec3(-q.x, 1., -q.y)); float nv = clamp(dot(N, V), 0., 1.), F = .05 + .95 * pow(1. - nv, 4.); vec3 r = reflect(-V, N); r.y = abs(r.y);
          float edge = m * (1. - m) * 4., st = pow(n2(vec2(w.z * 13. + .6 * sin(w.y * 5.), w.y * 1.3 + t * 4.5)), 3.) + .6 * pow(n2(vec2(w.z * 31., w.y * 1.8 + t * 7.)), 3.), lipf = fall ? smoothstep(.34, .5, fract((w.y - 16.) * 2. - .02) * .5) : 0., foam = fall ? st * mix(.25, .6, far) + lipf * .35 * n2(vec2(w.z * 17., t * 6.)) : edge * .25; vec3 c = mix(vec3(.16, .2, .19), cu(r), clamp(F * 1.25 + .05, 0., 1.)) + vec3(1., .9, .7) * pow(max(dot(r, sun), 0.), 160.) * 2.2 * far; c = mix(c, vec3(.92, .96, 1.), foam);
          gl_FragColor = vec4(c, m * clamp((fall ? .12 : .16) + F * .85 + foam, 0., .96)); }` })); })(); film.frustumCulled = false; film.renderOrder = 5; near.add(film);
    // the first drop: it swells at the spout's lip, hangs, and lets go; then the blow, slowed
    const bead = bead3(cubeT.texture, sunV), kid = bead3(cubeT.texture, sunV), sp = spray(cubeT.texture, sunV, 34, 77); near.add(bead, kid, sp.mesh);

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
    MA.beams.forEach((b, i) => { const y0 = S13.opening.y1 + 2 * i, y1 = i === 4 ? MA.topCourse.y1 + 0.4 : y0 + 2; add(FR.x0 + 4, FR.face, y0, y1, -16, 16, T.BEAM[i] - 0.05); Object.assign(B[B.length - 1], { ox: 0, oz: 0, r: 0, h: 1 }); });   // (straight up behind the beams: flying in, they hid half a beam)
    const wall = new THREE.InstancedMesh(keep(new THREE.BoxGeometry(1, 1, 1)), M1, B.length); wall.castShadow = wall.receiveShadow = true; wall.frustumCulled = false; there.add(wall); { const c = new THREE.Color(1, 1, 1); B.forEach((b, i) => wall.setColorAt(i, c)); }
    const beams = MA.beams.map((b, i) => { const o = slab(KOROT ? [korahMat(i), oak, oak, oak, oak, oak] : oak, FR.face, b.y, -b.len / 2, FR.face + 0.75, b.y + b.h, b.len / 2); return o; }), cs = MA.courses.map((c, i) => slab(M2, FR.face, c.y0, -c.half, FR.face + 0.7, c.y1, c.half));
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
    const at = (c, s0, y) => [lip.x + H0.c * c - H0.s * s0, y, lip.z + H0.s * c + H0.c * s0], CUT = 1.94;
    const LIP = road([[0, ...at(0.62, -1.3, lip.y + 0.2), ...at(-0.16, 0.05, lip.y + 0.1), 38], [CUT + 0.01, ...at(0.74, -1.12, lip.y + 0.02), ...at(-0.1, 0.03, lip.y - 0.03), 36]]);
    const HERE = road([[CUT, ...at(1.5, -0.95, POOL.y + 0.82), ...at(-0.12, 0.05, POOL.y + 0.17), 38], [T.DROP + 0.9, ...at(1.4, -1.0, POOL.y + 0.74), ...at(-0.12, 0.03, POOL.y + 0.17), 38], [T.DROP + 2.5, ...at(1.6, -1.35, POOL.y + 1.0), ...at(-0.12, 0.03, POOL.y + 0.15), 42], [3.7 + SLOW, ...pol(-30, 5.8, 21.7), K.x + 0.9, 20.7, K.z - 0.1, 50], [6.4 + SLOW, ...pol(-2, 6.8, 21.4), K.x + 0.4, 20.6, K.z, 52], [9.4 + SLOW, ...pol(33, 8, 22.3), K.x + 0.2, 20.4, K.z, 52], [10.3 + SLOW, -55.6, 22.4, 23, -70, 18.4, 8, 52], [11.5 + SLOW, -56, 21.4, 3, -76, 14, -13, 60], [12.8 + SLOW, -47.5, 19.6, -27, -76, 7, -31, 66], [13.8 + SLOW, -31, 18.2, -44, -70, 0, -34, 70], [T.STILL - 0.3, -13.2, 17.5, -52.5, -58, -5, -16.4, 72], [T.DIVE, -13.7, 17.4, -52, -58, -5.6, -16.2, 71], [T.CROSS, -18.4, 17.05, -48, -44, -8, -28, 70]]);
    const THERE = road([[T.CROSS, -14, 16.9, -14, -76, 25, 0, 62], [T.GROUP[0], -10, 17.4, -7, -76, 27, 0, 60], [T.GROUP[2], -4, 19.5, 8, -76, 29, 0, 58], [T.GROUP[4], 8, 27, 22, -76, 38, 0, 56], [T.BEAM[0] + 0.1, -44, 54, 13, -76, 62.5, 1, 48], [T.BEAM[2], -54, 60, 7.5, -76, 65.6, 0.6, 47], [T.BEAM[4] + 0.15, -55.5, 63, 1.5, -76, 67, 0, 47], [T.SUN, 36, 24, 18, -76, 60, 0, 58], [T.SUN + 0.35, 37, 23.6, 16, -76, 60, 0, 58.5], [T.SUN + 1.7, 52, 20.4, 5, -76, 50, 0, 70], [T.BACK + 0.6, 60, 19.4, 0, -76, 49, 0, 71]]);
    const BACK = road([[T.BACK - 0.01, -31, 18.2, -40, -76, 10, -14, 56], [T.STONE - 0.25, -37.5, 18.9, -36.6, -76, 15, -16, 48], [T.LEN, -40.6, 19.6, -34.6, -76, 17, -16.6, 45]]);
    const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), p4 = new THREE.Vector3(), s4 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), C = new THREE.Color(), done = new Uint8Array(B.length); let mode = -1, stay = false, close = 0;
    const sunC = sun.color.clone(), hemiI = hemi.intensity, sunI = sun.intensity;
    return {
      tick(t, dt, eye, aim) {
        E.M.pre && E.M.pre(t); fresh = true; if (++look % 8 === 0) seek(); for (const [o] of away) o.visible = false;
        const md = t < T.CROSS ? 0 : t < T.BACK ? 1 : 2; other = md === 1; E.hour(md === 1 && t >= T.SUN - 0.02 ? 'golden' : 'zricha'); for (const o of world) o.visible = true; world.length = 0; front(false);
        if (md !== mode) { mode = md; town(!other); if (md === 1) { E.sunAt(17, 33, new THREE.Vector3(-70, 50, 0), 105); done.fill(0); } else { E.sunAt(md ? 24 : 27, md ? 40 : 28, new THREE.Vector3(-52, 20, md ? -8 : 14), 70); close = 0; } sun.color.set(md === 1 ? '#FFD9A6' : '#FFE0B4'); hemi.intensity = hemiI * (md === 1 ? 1.25 : 1.15); }
        { const c = md === 0 && t < T.JET[1] ? 1 : 0; if (md === 0 && c !== close) { close = c; E.sunAt(27, 28, c ? new THREE.Vector3(K.x + 2, 19, K.z) : new THREE.Vector3(-52, 20, 14), c ? 13 : 70); } }   // (while the eye is close, so are the shadows)
        if (other) { others(); for (const o of world) o.visible = false; if (globalThis.__T.renderer.shadowMap) E.shade(); }
        const R = md === 0 && t < CUT ? LIP : [HERE, THERE, BACK][md]; eye.set(R(t, 1), R(t, 2), R(t, 3)); aim.set(R(t, 4), R(t, 5), R(t, 6));
        near.visible = !other; there.visible = other; heart.visible = other; hit.visible = md === 2 || (other && t > T.BEAM[0] && t < T.ALL + 0.4); stone.visible = md === 2 && t > T.STONE - 0.42;
        // ── the water's face
        wu.t.value = t; wu.sea.value = other ? 1 : 0; sea.visible = other || t > T.RUN - 1.6; P.mesh.visible = near.visible && md === 0 && t > CUT - 0.05 && t < T.RUN + 2.2; wu.still.value = other ? 0 : md === 2 ? 1 : ss(T.RUN + 2, T.STILL, t); wu.gold.value = other ? 0.5 : t > T.DIVE ? 1.6 : 0.1;
        wu.R.value = md === 2 ? 95 : mix(0, 10, ss(T.RUN - 1.6, T.RUN, t)) + 74 * ss(T.RUN - 0.9, T.STILL - 0.7, t); wu.rip.value = other ? mix(0.5, 1.1, ss(T.ALL, T.SUN, t)) * mix(1, 0.35, ss(T.SUN, T.SUN + 1.5, t)) : md === 2 ? 0.08 : mix(1.5, 0.05, ss(T.RUN + 2.5, T.STILL, t));
        const rg = wu.ring.value, set = (i, x, z, at, w) => rg[i].set(x, z, at, t >= at ? w : 0);
        if (md === 0) { set(0, -27, -42, T.STILL, 0.35); set(1, -22, -45.4, T.DIVE, 0.9); set(2, -22, -45.4, T.DIVE + 0.35, 1.2); set(3, -22, -45.4, T.DIVE + 0.7, 1.4); }
        else if (md === 1) { const all = [...T.GROUP, ...T.BEAM, T.SUN].filter((a) => a <= t).slice(-3); set(0, -55, 0, T.CROSS, 1.2); for (let i = 0; i < 3; i++) set(i + 1, -52, 0, all[i] == null ? 99 : all[i], all[i] === T.SUN ? 2.4 : 1); }
        else { set(0, -48, -18, T.BACK, 0.4); set(1, -55, -19, T.STONE + 0.08, 2.2); set(2, -55, -19, T.STONE + 0.45, 1.1); set(3, 0, 0, 99, 0); }
        // ── the laver: the drop, the jets, the plugs
        if (near.visible) { J.m.material.uniforms.t.value = spl.material.uniforms.t.value = film.material.uniforms.t.value = t; J.m.visible = spl.visible = md === 0; film.material.uniforms.R.value = md === 2 ? 95 : 14 * ss(T.JET[2], T.RUN, t) + 70 * ss(T.RUN, 13.6 + SLOW, t);
          pot.visible = brim.visible = true; if (md === 0) { sunV.subVectors(sun.position, sun.target.position).normalize(); if (!seen) { seen = true; const v = [P.mesh.visible, bead.visible]; P.mesh.visible = P.crown.visible = bead.visible = kid.visible = sp.mesh.visible = J.m.visible = spl.visible = false; cubeC.position.set(HIT[0] + H0.c * 0.5, POOL.y + 0.9, HIT[1] + H0.s * 0.5); W.renderer.shadowMap.needsUpdate = true; if (W.sky) W.sky.dome.position.copy(cubeC.position); cubeC.update(W.renderer, scene); [P.mesh.visible, bead.visible] = v; J.m.visible = spl.visible = true; }
            P.set(t, T.DROP, ss(T.JET[0], T.JET[6], t)); const q = t - T.DROP, r = 0.2 * HOLLOW * 2.1 * Math.pow(clamp((t + 0.7) / 2.4), 0.5), nk = t < CUT ? ss(0.9, 1.72, t) * (1 - 0.7 * ss(1.72, 1.86, t)) : 0.12 * Math.max(0, 1 + q * 2); bead.material.uniforms.neck.value = nk; bead.visible = q < 0.03; const dq = -q, wob = t < CUT ? 0 : 0.07 * Math.sin(dq * 26); bead.scale.set(r * (1 - nk * 0.12 + wob), r * (1 + nk * 0.2 - wob), r * (1 - nk * 0.12 + wob));
            const fq = Math.max(0, t - 1.72); if (t < CUT) bead.position.set(lip.x, lip.y - r * (0.72 + nk * 0.75) - 14 * fq * fq, lip.z); else bead.position.set(lip.x, POOL.y + r * 0.7 + 2.1 * Math.max(0, dq) + 4.6 * dq * dq, lip.z);
            const c = child(q); kid.visible = !!c; if (c) { const o = 0.1 * Math.sin(q * 30) * Math.exp(-(q - 0.9) * 2); kid.scale.set(c[1] * (1 - o), c[1] * (1 + o), c[1] * (1 - o)); kid.position.set(HIT[0], POOL.y + c[0], HIT[1]); } sp.set(q, HIT[0], POOL.y, HIT[1]);
          } else bead.visible = kid.visible = sp.mesh.visible = P.crown.visible = false; }
        // ── the other court is built
        if (other) {
          const full = t > T.SUN - 0.03; steps.forEach((s, i) => { const u = clamp((t - T.STEP[i] + 0.35) / 0.35), e = 1 - Math.pow(1 - u, 3); s.position.y = s.userData.y - (1 - e) * (4 + i * 0.5); s.visible = u > 0; glint[i].visible = u > 0 && !full; glint[i].material.opacity = 0.9 * u * Math.exp(-Math.max(0, t - T.STEP[i]) * 2.2); });
          wall.visible = !full; if (!full) { let n = 0; B.forEach((b, i) => { const u = (t - b.at + b.d) / b.d; if (done[i] || (u <= 0 && t > T.CROSS + 0.3 && done[i] === 0 && t < b.at - b.d - 0.2 && i % 7 !== 0 && n < 0)) return; const v = clamp(u);
              if (u <= 0) { m4.makeScale(1e-4, 1e-4, 1e-4); wall.setMatrixAt(i, m4); return; }
              const e = v * v * (1.9 - 0.9 * v), k = 1 - e; p4.set(b.x + b.ox * k * k, mix(F - 3, b.y, Math.min(1, e * 1.06 - 0.06 * v)) + Math.sin(v * Math.PI) * b.h, b.z * (1 + 0.25 * k) + b.oz * k); q4.setFromAxisAngle(UP, b.r * k); const sc = mix(0.55, 1, ss(0, 0.8, v)); s4.set(mix(3.4, b.sx, ss(0.75, 1, v)), b.sy * mix(1.25, 1, v), b.sz * sc); if (v < 1) p4.x += (b.sx - s4.x) / 2; m4.compose(p4, q4, s4); wall.setMatrixAt(i, m4);
              const f = Math.exp(-Math.max(0, t - b.at) * 4.5), a = 1 - ss(0.35, 1, v); C.setRGB(mix(1, 0.42, a) + f * 0.75 * (v >= 1 ? 1 : 0), mix(1, 0.86, a) + f * 0.42 * (v >= 1 ? 1 : 0), mix(1, 0.95, a) + f * 0.08 * (v >= 1 ? 1 : 0)); wall.setColorAt(i, C); if (t > b.at + 1.4) done[i] = 1; }); wall.instanceMatrix.needsUpdate = true; wall.instanceColor.needsUpdate = true; }
          beams.forEach((o, i) => { const u = clamp((t - T.BEAM[i] + 0.9) / 0.9), e = u * u * (1.7 - 0.7 * u); o.visible = u > 0 && !full; o.position.set(FR.face + 0.375 + 9 * (1 - e) * (1 - e) + 8 * (1 - e), mix(F - 2, o.userData.y, e) + Math.sin(u * Math.PI) * 7, 0); o.rotation.y = (1 - e) * (i % 2 ? 0.35 : -0.35); cs[i].visible = t > T.BEAM[i] - 0.08 && !full; if (t >= T.BEAM[i]) { hit.position.set(FR.face + 2, o.userData.y, 0); hit.material.uniforms.k.value = 0.62 * Math.exp(-(t - T.BEAM[i]) * 6); } });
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
      dispose() { town(true); try { life.setFireLevel(1); life.setSmokeLevel(1); } catch (e) { /* */ } for (const o of world) o.visible = true; flip.forEach((o, i) => { o.visible = was0[i]; }); if (chaz) chaz.position.y = cy; sun.color.copy(sunC); sun.intensity = sunI; hemi.intensity = hemiI; SH13.freeze = was.freeze; for (const [o, v] of away) o.visible = v; for (const g of own) g.dispose(); P.dispose(); cubeT.dispose(); sea.getRenderTarget().dispose(); sea.material.dispose(); },
    };
  },
  cuts: [T.CROSS, T.BACK],
}); };
