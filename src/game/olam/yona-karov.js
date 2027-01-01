/* ── maavar (28.12.2026) ── olam/yona-karov.js — DOVES SEEN FROM NEAR. ירון 28.12, on the film's first doves: "היונים קרטונים לא אמיתיות".
 * (The flock over the court, dmuyot/yonim.js, is made to be seen from 40–90 amot; the Meshy doves sit with their wings shut.)
 * One dove = a lofted body (head, breast, belly), 10 long hand feathers and 10 arm feathers on each side, two rows of coverts, a tail of 12, an eye, a
 * beak, feet drawn up. The wing has a shoulder and a wrist: it beats down wide open, and on the way up the wrist folds and the hand feathers shut like a
 * fan; the feathers bend against the air; the sun behind them shines through. White doves, and some rock doves (blue-grey, two dark bars, a green neck).
 *   flock(n) → { mesh, set(i, { p, yaw, pitch, roll, ph, beat, size }), done(), dispose() } — one draw for all. A dove's span ≈ 1.45 amot (70 cm). */
import * as THREE from 'three';

const SH = [0.075, 0.055, 0.1], WR = [0.33, 0.06, 0.19];   // the shoulder and the wrist (right side; +z = forward, +x = out)
const lerp = (a, b, t) => a + (b - a) * t;

function doveGeo() {
  const P = [], N = [], C = [], G = [], A = [], F = [], I = [];   // colour of the white one, of the rock dove; A = (side, hand 0…1, fan, bend); F = (u, v, feather?, light through)
  const vert = (p, n, c, g, a, f) => { P.push(...p); N.push(...n); C.push(...c); G.push(...g); A.push(...a); F.push(...f); return P.length / 3 - 1; };
  const W = [0.93, 0.915, 0.89], BL = [0.36, 0.4, 0.47], LIGHT = [0.56, 0.6, 0.66], DARK = [0.13, 0.14, 0.17];
  // ── the body: rings from the brow to the root of the tail [z, y, half width, half height]
  const R = [[0.405, 0.108, 0.012, 0.012], [0.398, 0.112, 0.03, 0.032], [0.375, 0.118, 0.047, 0.05], [0.34, 0.12, 0.054, 0.058], [0.3, 0.108, 0.053, 0.06], [0.262, 0.085, 0.056, 0.066], [0.22, 0.055, 0.071, 0.083], [0.165, 0.026, 0.092, 0.103], [0.1, 0.008, 0.106, 0.114], [0.02, 0, 0.108, 0.111], [-0.07, 0.003, 0.098, 0.097], [-0.16, 0.012, 0.077, 0.074], [-0.24, 0.022, 0.053, 0.049], [-0.31, 0.029, 0.034, 0.027], [-0.36, 0.031, 0.016, 0.01]], SG = 18, B0 = P.length / 3;
  R.forEach(([z, y, w, h], i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], sl = ((a[2] + a[3]) - (b[2] + b[3])) / 2 / Math.max(1e-3, a[0] - b[0]);
    for (let k = 0; k <= SG; k++) { const t = k / SG * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), n = new THREE.Vector3(c / w, s / h, 0).normalize(); n.z = -sl; n.normalize(); const neck = THREE.MathUtils.smoothstep(z, 0.15, 0.24) * (1 - THREE.MathUtils.smoothstep(z, 0.3, 0.33)), under = Math.max(0, -s) * 0.1;
      const g = [0, 1, 2].map((j) => lerp(z > 0.31 ? BL[j] * 0.85 : BL[j] * 1.1, (s > 0.1 ? [0.16, 0.36, 0.3] : [0.36, 0.24, 0.4])[j], neck)); vert([c * w, y + s * h * (s < 0 ? 1.04 : 0.94), z], n.toArray(), W.map((q) => q * (1 - under)), g, [0, 0, 0, 0], [k / SG, z * 3, 0.35, 0]); } });
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < SG; k++) { const a = B0 + i * (SG + 1) + k, b = a + SG + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const add = (g, col, gr) => { const p = g.attributes.position, n = g.attributes.normal, b = P.length / 3; for (let i = 0; i < p.count; i++) vert([p.getX(i), p.getY(i), p.getZ(i)], [n.getX(i), n.getY(i), n.getZ(i)], col, gr || col, [0, 0, 0, 0], [0, 0, 0, 0]); for (const k of g.index.array) I.push(b + k); g.dispose(); };
  add(new THREE.ConeGeometry(0.0135, 0.06, 7).rotateX(Math.PI / 2 + 0.22).scale(0.85, 1, 1).translate(0, 0.1, 0.43), [0.72, 0.5, 0.45], [0.16, 0.15, 0.16]); add(new THREE.SphereGeometry(0.0115, 7, 5).translate(0, 0.114, 0.408), [0.93, 0.88, 0.84]);
  for (const s of [-1, 1]) { add(new THREE.SphereGeometry(0.0125, 8, 6).translate(s * 0.0435, 0.128, 0.362), [0.75, 0.42, 0.3], [0.85, 0.35, 0.1]); add(new THREE.SphereGeometry(0.0092, 7, 5).translate(s * 0.0482, 0.1285, 0.3635), [0.02, 0.015, 0.015]); add(new THREE.CapsuleGeometry(0.009, 0.06, 2, 5).rotateX(Math.PI / 2 - 0.15).translate(s * 0.032, -0.098, -0.05), [0.68, 0.24, 0.2]); }
  /** a feather: from (x, y, z), pointing at `ang` (0 = out, −90° = back), long, wide; its vane narrower on the leading side */
  const feather = (x, y, z, ang, len, wid, o) => { const dx = Math.cos(ang), dz = Math.sin(ang), S = o.side || 0, m = S || 1, st = o.st || 7, base = P.length / 3; const prof = (v) => Math.min(1, 0.45 + v * 2.4) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (v - 0.62) / 0.38), 2.4)));
    for (let i = 0; i <= st; i++) { const v = i / st, w = wid * prof(v), bow = (o.sweep || 0) * v * v * len, cx = x + dx * v * len + dz * bow, cz = z + dz * v * len - dx * bow, cy = y - (o.drop || 0) * v * v * len; for (const u of [-1, 0, 1]) { const k = u * w * (u > 0 ? (o.lead || 0.6) : 1) * 0.5; const c = o.col ? o.col(v) : W, g = o.grey(v);
      const n = new THREE.Vector3(-dz * u * 0.35, 1, dx * u * 0.35).normalize(); vert([m * (cx - dz * k), cy + (u ? -0.004 : 0.003) + (u < 0 ? -0.0035 : 0), cz + dx * k], [m * n.x, n.y, n.z], c, g, [S, o.hand || 0, o.fan || 0, (o.bend || 0) * v * v], [u, v, 1, o.thin ?? 1]); } }
    for (let i = 0; i < st; i++) for (let u = 0; u < 2; u++) { const a = base + i * 3 + u, b = a + 3; if (m > 0) I.push(a, a + 1, b, a + 1, b + 1, b); else I.push(a, b, a + 1, a + 1, b, b + 1); } };
  const tip = (v) => { const k = THREE.MathUtils.smoothstep(v, 0.55, 1); return LIGHT.map((q, j) => lerp(q, DARK[j], k)); }, bar = (at) => (v) => (v > at && v < at + 0.17 ? DARK : LIGHT), plain = () => LIGHT;
  for (const s of [1, -1]) {
    for (let i = 0; i < 10; i++) { const t = i / 9; feather(lerp(WR[0] - 0.02, WR[0] + 0.12, t), 0.058 - i * 0.0012, lerp(WR[2] - 0.045, WR[2] - 0.005, t), lerp(-1.36, -0.2, Math.pow(t, 0.92)), [0.255, 0.27, 0.29, 0.31, 0.33, 0.345, 0.355, 0.355, 0.34, 0.31][i], 0.062, { side: s, hand: 1, fan: t, bend: 1, sweep: 0.13, drop: 0.05, lead: 0.42, grey: tip }); }   // the hand: from the inner one, pointing back, to the outer one, pointing out
    for (let i = 0; i < 10; i++) { const t = i / 9; feather(lerp(0.075, WR[0] - 0.03, t), 0.05 + t * 0.006 - i * 0.0008, lerp(0.045, WR[2] - 0.05, t), lerp(-1.66, -1.42, t), lerp(0.2, 0.25, t), 0.07, { side: s, hand: t * t * 0.35, bend: 0.55, sweep: 0.05, drop: 0.09, grey: bar(0.68) }); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const t = (i + r * 0.33) / 9; feather(lerp(0.07, WR[0] + 0.02, t), 0.064 + r * 0.007, lerp(0.085, WR[2] - 0.012, t) + r * 0.02, lerp(-1.7, -1.35, t), [0.135, 0.1, 0.07][r], 0.062, { side: s, st: 4, hand: Math.max(0, t - 0.6) * 1.2, bend: 0.15, drop: 0.16, thin: 0.35, grey: r === 0 ? bar(0.62) : plain }); }   // coverts
    for (let i = 0; i < 8; i++) { const t = i / 7; feather(lerp(WR[0] - 0.01, WR[0] + 0.125, t), 0.066, lerp(WR[2] - 0.005, WR[2] + 0.012, t), lerp(-1.3, -0.3, t), 0.12, 0.05, { side: s, st: 4, hand: 1, fan: t, bend: 0.2, sweep: 0.1, thin: 0.35, grey: plain }); }
    // the front edge: the arm and the hand themselves, a thin roll under the coverts
    { const Q = [[0.05, 0.05, 0.1, 0.034, 0], [0.13, 0.058, 0.135, 0.028, 0], [0.23, 0.064, 0.178, 0.022, 0], [WR[0], 0.066, WR[2] + 0.004, 0.019, 0.5], [0.4, 0.064, WR[2] + 0.012, 0.014, 1], [0.47, 0.06, WR[2] + 0.004, 0.006, 1]], b = P.length / 3; Q.forEach(([x, y, z, r, h]) => { for (let k = 0; k <= 8; k++) { const t = k / 8 * Math.PI * 2, c = Math.cos(t), q = Math.sin(t); vert([s * x, y + q * r * 0.62, z + c * r], [0, q, c], W, LIGHT, [s, h, h, 0], [0.5, 0.5, 0.35, 0]); } });
      for (let i = 0; i < Q.length - 1; i++) for (let k = 0; k < 8; k++) { const a = b + i * 9 + k, c = a + 9; if (s < 0) I.push(a, a + 1, c, c, a + 1, c + 1); else I.push(a, c, a + 1, c, c + 1, a + 1); } }
  }
  for (let i = 0; i < 12; i++) { const t = i / 11 * 2 - 1; feather(t * 0.022, 0.034 - Math.abs(t) * 0.008, -0.27, -Math.PI / 2 + t * 0.4, 0.25 - Math.abs(t) * 0.02, 0.058, { st: 5, bend: 0.12, lead: 1, grey: (v) => (v > 0.78 ? DARK : BL) }); }
  const g = new THREE.BufferGeometry(), at = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); at('position', P, 3); at('normal', N, 3); at('color', C, 3); at('aGrey', G, 3); at('aA', A, 4); at('aF', F, 4); g.setIndex(I); return g;
}

const VERT = `
attribute vec3 aGrey; attribute vec4 aA; attribute vec4 aF; attribute vec4 iB; varying vec4 vF; varying vec3 vG;
vec3 yy(vec3 v, float t) { float c = cos(t), s = sin(t); return vec3(v.x * c + v.z * s, v.y, v.z * c - v.x * s); }
vec3 yz(vec3 v, float t) { float c = cos(t), s = sin(t); return vec3(v.x * c - v.y * s, v.x * s + v.y * c, v.z); }
vec3 yx(vec3 v, float t) { float c = cos(t), s = sin(t); return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c); }
/* iB = (phase, beat 0…1, rock dove?, tail) ; the stroke: down with the wing wide, up with the wrist folded */
vec3 wing(vec3 p, float w) {
  float s = sign(aA.x), ph = iB.x, b = iB.y, up = smoothstep(-.35, .85, cos(ph)) * b, th = b * (.98 * sin(ph) + .16) + (1. - b) * .13, lag = b * .62 * sin(ph - 1.05), fold = up * .95 + (1. - b) * .16, tw = b * .3 * cos(ph);
  vec3 q = vec3(p.x * s, p.yz), S = w * vec3(${SH.join(', ')}), W = w * vec3(${WR.join(', ')});
  float air = -cos(ph) * b; q.y += w * aA.w * (.075 * air + .012);
  vec3 h = q - W; h = yy(h, fold * (.42 + .72 * aA.z)); h = yx(h, -tw * .5); h = yz(h, lag); h += W;
  q = mix(q, h, aA.y); q -= S; q = yy(q, fold * -.3); q = yx(q, -tw); q = yz(q, th); q += S; return vec3(q.x * s, q.yz);
}`;

export function flock(n) {
  const geo = doveGeo(), iB = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); iB.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('iB', iB);
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nif (abs(aA.x) > .5) objectNormal = normalize(wing(objectNormal, 0.));')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (abs(aA.x) > .5) transformed = wing(transformed, 1.); else { transformed.y += aA.w * iB.w; if (aF.z > .9) transformed.x *= 1. + iB.w * 1.4 * aF.y; } transformed.y -= .035 * iB.y * sin(iB.x); vF = aF; vG = mix(vec3(-1.), aGrey, step(.5, iB.z));');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vF; varying vec3 vG;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vG.x >= 0.) diffuseColor.rgb = vG;
        { float q = clamp(vF.z, 0., 1.), e = abs(vF.x), fe = step(.9, q);
          float barb = sin((vF.y * 46. - e * 9.) * 6.2832 * .5), rib = 1. - smoothstep(.02, .1, e), edge = smoothstep(.72, 1., e), root = smoothstep(.0, .34, vF.y);
          diffuseColor.rgb *= mix(1., (.985 + .03 * barb) * (1. - .16 * rib) * (1. - .2 * edge) * mix(.8, 1., root), fe);
          if (q > .1 && fe < .5) { vec2 g = vec2(vF.x * 26., vF.y * 13.); g.x += .5 * mod(floor(g.y), 2.); vec2 f = fract(g) - vec2(.5, .15); diffuseColor.rgb *= 1. - .05 * smoothstep(.32, .52, length(f * vec2(1., .8))); } }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        { vec3 L = directionalLights[0].direction; float th = max(0., -dot(normal, L)), look = pow(max(0., dot(-normalize(vViewPosition), L)), 3.); reflectedLight.directDiffuse += directionalLights[0].color * diffuseColor.rgb * vF.w * vec3(1., .86, .66) * (th * .13 + look * .1); }
        #endif`);
  };
  mat.customProgramCacheKey = () => 'yona-karov';
  const mesh = new THREE.InstancedMesh(geo, mat, n); mesh.name = 'yona-karov'; mesh.frustumCulled = false; mesh.receiveShadow = true;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), S = new THREE.Vector3(), O = new THREE.Vector3(0, -80, 0);
  return { mesh,
    set(i, d) { if (!d) { M.makeScale(0, 0, 0).setPosition(O); mesh.setMatrixAt(i, M); return; } E.set(-d.pitch, d.yaw, d.roll); Q.setFromEuler(E); M.compose(d.p, Q, S.setScalar(d.size || 1)); mesh.setMatrixAt(i, M); iB.setXYZW(i, d.ph, d.beat, d.grey ? 1 : 0, d.tail || 0); },
    done() { mesh.instanceMatrix.needsUpdate = true; iB.needsUpdate = true; },
    dispose() { geo.dispose(); mat.dispose(); mesh.dispose(); } };
}
