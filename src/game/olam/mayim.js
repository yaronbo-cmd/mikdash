/* ── maavar (29.12.2026) ── olam/mayim.js — TRUE WATER, for a close eye. ירון 29.12: "טיפת המים אנימציה אפורה. אין השתקפות אין אפקט של פגיעה במים. האדוות ניחוש."
 *   waves()      the rings a drop leaves, from the equation of water waves (Cauchy–Poisson: every length of wave runs at its own speed, ω² = gk + σk³/ρ;
 *                the hollow and its rim at the start, e^(−r²)(r²−1)); one small table, read by every water of the film: [height, slope] by [distance, time].
 *   pool(o)      a dug pool: a mirror of what stands over it, and through it its stone sides, bent as water bends them; the blow of the drop on it:
 *                hollow → crown → the pillar of water that leaps back → a droplet that parts from its head and falls again.
 *   drop(cube)   a drop: the world upside down inside it, and the bright world on its skin.
 * Lengths in amot. המחשה: the time of the blow is slowed, as in the pictures he sent. */
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

export const RM = 26, TM = 44;   // (the table's reach: 26 hollows away, 44 beats of √(a/g))
function J(n, x) {   // (Bessel J0, J1: Abramowitz & Stegun 9.4)
  const a = Math.abs(x);
  if (a < 3) { const y = (x / 3) ** 2; return n ? x * (0.5 + y * (-0.56249985 + y * (0.21093573 + y * (-0.03954289 + y * (0.00443319 - y * 0.00031761))))) : 1 + y * (-2.2499997 + y * (1.2656208 + y * (-0.3163866 + y * (0.0444479 - y * 0.0039444)))); }
  const y = 3 / a; return n ? Math.sign(x) / Math.sqrt(a) * (0.79788456 + y * (0.00000156 + y * (0.01659667 + y * 0.00017105))) * Math.cos(a - 2.35619449 + y * (0.12499612 + y * (0.0000565 - y * 0.00637879))) : 1 / Math.sqrt(a) * (0.79788456 + y * (-0.00000077 + y * (-0.0055274 - y * 0.00009512))) * Math.cos(a - 0.78539816 + y * (-0.04166397 + y * (-0.00003954 + y * 0.00262573)));
}
let TAB = null;
export function waves() {
  if (TAB) return TAB;
  const NR = 256, NT = 192, NK = 56, K1 = 7, dk = K1 / NK, h = THREE.DataUtils.toHalfFloat, out = new Uint16Array(NR * NT * 4), a0 = [], a1 = [];
  for (let i = 0; i < NK; i++) { const k = (i + 0.5) * dk, A = -(k * k / 8) * Math.exp(-k * k / 4) * k * dk * 2; a0.push(Float32Array.from({ length: NR }, (_, r) => A * J(0, k * r / (NR - 1) * RM))); a1.push(Float32Array.from({ length: NR }, (_, r) => -k * A * J(1, k * r / (NR - 1) * RM))); }
  const H = new Float32Array(NR), S = new Float32Array(NR);
  for (let j = 0; j < NT; j++) { H.fill(0); S.fill(0); const t = j / (NT - 1) * TM, end = Math.min(1, (NT - 1 - j) / 40);
    for (let i = 0; i < NK; i++) { const k = (i + 0.5) * dk, c = Math.cos(Math.sqrt(k + 0.012 * k * k * k) * t) * Math.exp(-0.004 * k * k * t) * end, x = a0[i], y = a1[i]; for (let r = 0; r < NR; r++) { H[r] += c * x[r]; S[r] += c * y[r]; } }
    for (let r = 0; r < NR; r++) { const e = Math.min(1, (NR - 1 - r) / 30), q = (j * NR + r) * 4; out[q] = h(H[r] * e); out[q + 1] = h(S[r] * e); } }
  TAB = new THREE.DataTexture(out, NR, NT, THREE.RGBAFormat, THREE.HalfFloatType); TAB.magFilter = TAB.minFilter = THREE.LinearFilter; TAB.needsUpdate = true; return TAB;
}
/** in a shader: vec2 wv(distance, seconds, the hollow's radius, beats a second) → height (in hollows), slope */
export const WV = `uniform sampler2D wave; vec2 wv(float r, float q, float a, float w){ if (q < 0.) return vec2(0.); vec2 u = vec2(r / a / ${RM.toFixed(1)}, q * w / ${TM.toFixed(1)}); if (u.x > .99 || u.y > .99) return vec2(0.); return texture2D(wave, u * vec2(255. / 256., 191. / 192.) + vec2(.5 / 256., .5 / 192.)).rg; }`;
const SKY = 'vec3 cu(vec3 d){ vec3 c = textureCube(cube, vec3(-d.x, d.y, d.z)).rgb; return c.r >= 0. && c.g >= 0. && c.b >= 0. ? min(c, vec3(5.)) : vec3(.5); }';

export const A = 0.15, W = 8.2, OPEN = 0.16;   // (the hollow's radius, the beats of a second, how long it takes to open)
/** the pillar: its height above the water, seconds after the blow; and the droplet that parts from it: [height, radius] or null */
export const pillar = (q) => { const u = (q - 0.56) / 1.06; return u <= 0 || u >= 1 ? 0 : 3.9 * A * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 1.15); };
const P0 = 1.0, YP = pillar(P0) + 0.02; export const LAND = P0 + 0.86;
export const child = (q) => (q < P0 || q > LAND ? null : [Math.max(0, YP + 0.62 * (q - P0) - (0.62 / 0.86 + YP / 0.86 / 0.86) * (q - P0) ** 2), 0.3 * A]);

/** o = { x0, x1, z0, z1, y, at: the blow's place, seats: [[x, z, from]] (where the jets fall), cube, sun, px } → { mesh, set(t, blow), crown, dispose } */
export function pool(o) {
  const NA = 96, rs = []; for (let i = 0; i <= 230; i++) { const u = i / 230; rs.push(u < 0.3 ? u / 0.3 * 0.36 : 0.36 + Math.pow((u - 0.3) / 0.7, 1.7) * 7.2); }
  const p = [], I = []; rs.forEach((r, i) => { for (let j = 0; j <= NA; j++) { const a = j / NA * Math.PI * 2; p.push(r * Math.cos(a), r * Math.sin(a), 0); if (i && j < NA) { const k = i * (NA + 1) + j, b = k - NA - 1; I.push(b, k, b + 1, b + 1, k, k + 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I);
  const shader = { name: 'mayim', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, wave: { value: waves() }, cube: { value: o.cube }, t: { value: 0 }, q: { value: -1 }, h: { value: 0 }, run: { value: 0 }, sun: { value: o.sun }, box: { value: new THREE.Vector4(o.x0, o.z0, o.x1, o.z1) }, y0: { value: o.y }, foot: { value: new THREE.Vector3(...(o.foot || [0, 0, 0])) }, hit: { value: new THREE.Vector2(...o.at) }, seat: { value: o.seats.map((s) => new THREE.Vector3(...s)) } },
    vertexShader: `${WV} uniform mat4 textureMatrix; uniform float q, h; varying vec4 u; varying vec3 w, n; varying float up, vr, vc;
    const float A = ${A}, RB = ${(2.3 * A).toFixed(4)};
    float eta(float r){ float o = q / ${OPEN}; if (q < 0.) return 0.; if (o < 1.) { float s = sqrt(max(o, .02)); return 1.2 * A * s * wv(r / s, 0., A, ${W.toFixed(1)}).x; } float q2 = q - ${LAND.toFixed(3)}; return A * (1.2 * wv(r, q - ${OPEN}, A, ${W.toFixed(1)}).x + .15 * wv(r, q - .1, A * .42, ${(W * 1.54).toFixed(2)}).x + .1 * wv(r, q - .55, A * .42, ${(W * 1.54).toFixed(2)}).x + .75 * wv(r, q2, A * .72, ${(W * 1.18).toFixed(2)}).x + .12 * wv(r, q2 - .1, A * .4, ${(W * 1.58).toFixed(2)}).x + .2 * wv(r, q2 - .75, A * .5, ${(W * 1.4).toFixed(2)}).x); }
    vec2 prof(float r){ float e = eta(r); { float hd = smoothstep(.16, .24, q) * (1. - smoothstep(.48, .66, q)) * (1. - smoothstep(1.1 * A, 2.2 * A, r)); e = mix(e, -.62 * A * exp(-r * r / (1.5 * A * A)), hd); }   // (the hollow stays open till the crown has fallen; only then the pillar)
      float c = smoothstep(0., .1, h); if (r >= RB || c <= 0.) return vec2(r, e); float v = r / RB, wd = .3 * A * (1. + .25 * (1. - min(1., h / (4. * A)))), rc, yc;
      if (v < .22) { float th = v / .22 * 1.5708; rc = wd * 1.2 * sin(th); yc = h - wd * 1.2 * (1. - cos(th)); }
      else { float k = (v - .22) / .78, fl = pow(k, 5.); rc = mix(wd * (1.2 - .5 * smoothstep(0., .22, k) + .55 * smoothstep(.2, .9, k)), RB, fl); yc = (h - wd * 1.2) * (1. - pow(k, 1.15)) * (1. - .55 * fl) ; }
      float edge = smoothstep(.75, 1., v); return vec2(mix(r, rc, c), mix(e * mix(1., .25, c), yc + e * edge, c)); }
    void main(){ float r0 = length(position.xy), an = atan(position.y, position.x), d = .0025 + r0 * .006; vec2 a = prof(max(0., r0 - d)), b = prof(r0 + d), m = prof(r0); vec2 tg = b - a; if (r0 < .0005) tg = vec2(1., 0.); tg = normalize(tg + vec2(1e-6, 0.)); vec2 nn = vec2(-tg.y, tg.x);
      vec3 P = vec3(m.x * cos(an), m.x * sin(an), m.y); n = vec3(nn.x * cos(an), nn.y, -nn.x * sin(an)); up = m.y; vr = r0; vc = smoothstep(0., .1, h); vec4 Q = modelMatrix * vec4(P, 1.); w = Q.xyz; u = textureMatrix * vec4(P.xy, 0., 1.); gl_Position = projectionMatrix * viewMatrix * Q; }`,
    fragmentShader: `${WV} uniform sampler2D tDiffuse; uniform samplerCube cube; uniform float t, run, y0; uniform vec3 sun; uniform vec4 box; uniform vec3 foot; uniform vec3 seat[12]; varying vec4 u; varying vec3 w, n; varying float up, vr, vc; uniform float q; uniform vec2 hit; ${SKY}
    float sl0(float r, float q, float k, float a, float w){ return k * ${A} / a * wv(r, q, a, w).y; }
    float h2(vec2 p){ return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
    vec3 stone(vec3 o, vec3 d){ // the pool's sides and floor, seen through the bent ray
      vec3 lo = vec3(box.x, y0 - 5.5, box.y), hi = vec3(box.z, y0 + 9., box.w), k = (mix(lo, hi, step(0., d)) - o) / (d + (step(0., d) - .5) * 2e-4); float s = min(k.x, min(k.y, k.z)), cy = 0.; { vec2 oc = o.xz - foot.xy; float qa = dot(d.xz, d.xz), qb = dot(oc, d.xz), qc = dot(oc, oc) - foot.z * foot.z, di = qb * qb - qa * qc; if (di > 0.) { float sc = (-qb - sqrt(di)) / qa; if (sc > 0. && sc < s) { s = sc; cy = 1.; } } } vec3 p = o + d * s; if (cy > .5) { vec2 e = (p.xz - foot.xy) / foot.z; float an = atan(e.y, e.x) * foot.z, rw = floor(p.y / .9); vec2 b = vec2(an / 1.5 + mod(rw, 2.) * .5, p.y / .9), f = fract(b); float j = smoothstep(0., .04, min(f.x, 1. - f.x) * 1.5) * smoothstep(0., .04, min(f.y, 1. - f.y) * .9), lt = .55 + .45 * max(0., dot(e, normalize(sun.xz))); vec3 st = vec3(.60, .52, .40) * (.85 + .2 * h2(floor(b))) * mix(.74, 1., j) * lt * exp(-max(0., y0 - p.y) * .42); return mix(vec3(.014, .05, .075), st * vec3(.72, .84, .9), exp(-s * vec3(.74, .5, .44))); } vec2 c = s == k.y ? p.xz : (s == k.x ? p.zy : p.xy); float row = floor(c.y / .9); vec2 b = vec2(c.x / 1.7 + mod(row, 2.) * .5, c.y / .9), f = fract(b); float j = smoothstep(0., .045, min(f.x * 1.7, f.y * .9)) * smoothstep(0., .045, min((1. - f.x) * 1.7, (1. - f.y) * .9));
      float dp = max(0., y0 - p.y); vec3 st = vec3(.78, .70, .54) * (.82 + .25 * h2(floor(b))) * mix(.45, 1., j) * exp(-dp * .42) * (s == k.x ? .85 : 1.);
      return mix(vec3(.014, .05, .075), st * vec3(.72, .84, .9), exp(-s * vec3(.74, .5, .44))); }
    void main(){
      if (w.x < box.x || w.x > box.z || w.z < box.y || w.z > box.w) discard;
      vec3 N = normalize(n), V = normalize(cameraPosition - w); vec2 s = vec2(0.);
      // away from the pillar the slope is read at every point of the picture, not at the net's corners: the rings stay round and smooth
      if (q > ${OPEN}) { vec2 c = w.xz - hit; float r = length(c), q2 = q - ${LAND.toFixed(3)}, k = smoothstep(${(A * 2.0).toFixed(3)}, ${(A * 2.5).toFixed(3)}, vr); float g = sl0(r, q - ${OPEN}, 1.2, ${A}, ${W.toFixed(1)}) + sl0(r, q - .1, .15, ${(A * .42).toFixed(4)}, ${(W * 1.54).toFixed(2)}) + sl0(r, q - .55, .1, ${(A * .42).toFixed(4)}, ${(W * 1.54).toFixed(2)}) + sl0(r, q2, .75, ${(A * .72).toFixed(4)}, ${(W * 1.18).toFixed(2)}) + sl0(r, q2 - .1, .12, ${(A * .4).toFixed(4)}, ${(W * 1.58).toFixed(2)}) + sl0(r, q2 - .75, .2, ${(A * .5).toFixed(4)}, ${(W * 1.4).toFixed(2)}); if (r > .01) N = normalize(mix(N, normalize(vec3(-g * c.x / r, 1., -g * c.y / r)), k)); }
      for (int i = 0; i < 12; i++) { float q = t - seat[i].z; if (q < 0.) continue; vec2 c = w.xz - seat[i].xy; float r = length(c); if (r < .02) continue; vec2 e = c / r; float on = min(1., q * 2.); s += e * wv(r, q, .2, 8.).y * .9; s += e * sin(r * 17. - t * 23. + float(i) * 2.1) * exp(-r * 1.5) * .34 * on * (1. - smoothstep(q * 1.6 - .4, q * 1.6, r)) ; }
      s += vec2(sin(w.x * 5.1 + w.z * 3.7 + t * 2.1), sin(w.z * 5.9 - w.x * 2.9 - t * 1.8)) * mix(.0035, .02, run);
      N = normalize(vec3(N.x - s.x * N.y, N.y, N.z - s.y * N.y)); if (dot(N, V) < 0.) N = normalize(N - 1.02 * dot(N, V) * V);
      float sl = length(N.xz), ste = smoothstep(.16, .5, sl), nv = clamp(dot(N, V), 0., 1.); vec3 R = reflect(-V, N); if (R.y < 0.) R.y = -R.y * .4;
      vec2 pj = u.xy / u.w; vec3 mir = texture2D(tDiffuse, clamp(pj + N.xz * vec2(.32, .32), .002, .998)).rgb; mir = mir.r >= 0. && mir.g >= 0. && mir.b >= 0. ? min(mir, vec3(5.)) : vec3(.5);
      float hi0 = smoothstep(.03, .14, up); vec3 re = mix(mir, cu(R), ste); float F = mix(.07 + .93 * pow(1. - nv, 3.3), .04 + .96 * pow(1. - nv, 5.), hi0);
      vec3 T = refract(-V, N, .752), under = stone(w, normalize(T)); float hi = hi0; under = mix(under, mix(cu(T), cu(refract(T, -N, 1.2)), .35) * vec3(.80, .93, .96), hi * .85);
      vec3 col = mix(under, re, F); float g = max(dot(R, sun), 0.); col += vec3(1., .86, .62) * (pow(g, 900.) * 9. + pow(g, 90.) * .35); 
      gl_FragColor = vec4(col, 1.);
    }` };
  const m = new Reflector(g, { textureWidth: Math.round(o.px), textureHeight: Math.round(o.px * innerHeight / innerWidth), clipBias: 0.002, shader, multisample: 4 }); m.rotation.x = -Math.PI / 2; m.position.set(o.at[0], o.y, o.at[1]); m.frustumCulled = false; m.renderOrder = 4; const U = m.material.uniforms; U.wave.value = waves(); U.cube.value = o.cube; U.sun.value = o.sun; m.material.side = THREE.DoubleSide;

  // the crown (ירון 29.12: "הכתר נראה מצויר מידי"): not a net any more but a BODY of water. Every point of the picture walks into it: a wall thicker at its
  // foot, a round lip that the wall's own skin draws together, uneven fingers that grow out of the lip and swell to beads, and beads that part from them.
  // The light bends going in and again coming out; where the wall is thin the pool is seen straight through it.
  const NF = 13, S = 3.6 * A, cg = new THREE.BoxGeometry(2 * S, S * 1.05, 2 * S).translate(0, S * 0.525 - 0.02, 0);
  const crown = new THREE.Mesh(cg, new THREE.ShaderMaterial({ transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { q: { value: 0 }, h: { value: 0 }, cube: { value: o.cube }, sun: { value: o.sun }, c0: { value: new THREE.Vector3(o.at[0], o.y, o.at[1]) } },
    vertexShader: 'varying vec3 w; void main(){ vec4 W = modelMatrix * vec4(position, 1.); w = W.xyz; gl_Position = projectionMatrix * viewMatrix * W; }',
    fragmentShader: `uniform samplerCube cube; uniform vec3 sun, c0; uniform float q, h; uniform mat4 projectionMatrix; varying vec3 w; ${SKY}
    const float A = ${A}, N = ${NF}.; float h1(float n){ return fract(sin(n * 91.7 + 4.1) * 43758.5); }
    float smn(float a, float b, float k){ float e = max(k - abs(a - b), 0.) / k; return min(a, b) - e * e * k * .25; }
    float U, R, HW, RT, FG; // (how far it has gone; the foot's radius; the wall's height; the lip's thickness; the fingers' growth)
    void prep(){ U = clamp(q / .74, 0., 1.); R = A * (.55 + 1.3 * pow(U, .5)); HW = A * 1.25 * pow(sin(3.1416 * pow(U, .6)), .9) * (1. - .55 * smoothstep(.5, .92, U)); RT = A * mix(.05, .115, smoothstep(.05, .6, U)); FG = smoothstep(.06, .5, U) * (1. - .55 * smoothstep(.68, 1., U)); }
    float cap(vec3 p, vec3 a, vec3 b, float r0, float r1){ vec3 e = b - a, d = p - a; float k = clamp(dot(d, e) / dot(e, e), 0., 1.); return length(d - e * k) - mix(r0, r1, k); }
    float map(vec3 p){
      float r = length(p.xz), a = atan(p.z, p.x), f = a / 6.28318 * N, id = floor(f);
      float hw = HW * (1. + .10 * sin(a * 2. + 1.1) + .07 * sin(a * 5. + .3)), v = clamp(p.y / max(hw, .001), 0., 1.), lean = .10 * v + .34 * v * v;
      float rw = R + lean * hw + .02 * A * sin(a * 9. + q * 5.) * v, th = A * (.045 + .06 * (1. - v) * (1. - v)) + .11 * A * exp(-max(p.y, 0.) / (.10 * A)), sl = 1. / sqrt(1. + .45 * v);
      float d = max((abs(r - rw) - th) * sl, p.y - hw);
      vec2 L = vec2(R + .44 * hw, hw); d = smn(d, length(vec2(r, p.y) - L) - RT * (1. + .28 * sin(a * 4. + 1.) + .24 * sin(a * 7. + 2.4) + .12 * sin(a * 17.)), .12 * A);
      for (float j = -1.; j < 2.; j++) { float i = mod(id + j + N, N), u1 = h1(i), u2 = h1(i + 31.), u3 = h1(i + 67.), an = (id + j + .5 + (u1 - .5) * .85) / N * 6.28318; vec3 e = vec3(cos(an), 0., sin(an)), t = vec3(-e.z, 0., e.x), dir = normalize(e * (.3 + .75 * h1(i + 11.)) + vec3(0., 1. - .5 * smoothstep(.5, 1., U), 0.) + t * (u3 - .5) * .7);
        float len = A * (.10 + .9 * u2 * u2 + .16 * u3) * FG, b = A * (.06 + .075 * u1 * u1); vec3 P0 = e * L.x + vec3(0., L.y, 0.), P1 = P0 + dir * len; float big = step(.45, u2), pt = big * smoothstep(.42 + .25 * u3, .9 + .1 * u3, U);
        d = smn(d, cap(p, P0, P1, A * (.10 + .06 * u3), A * mix(.045, .028, pt)), .24 * A); d = smn(d, length(p - P1) - b * mix(1., .62, pt), .05 * A);
        if (big > .5) { vec3 P2 = P1 + dir * A * .95 * pt; P2.y -= A * .5 * pt * pt; d = smn(d, length(p - P2) - b * .95 * smoothstep(0., .12, pt), .07 * A * (1. - pt)); } }
      return d; }
    vec3 nor(vec3 p){ vec2 e = vec2(1., -1.) * .0022 * A * 8.; return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx)); }
    // what a ray meets once it has left the body: the court and the sky, or the pool under it, which gives the court back
    vec3 env(vec3 d){ if (d.y > -.02) return cu(normalize(vec3(d.x, max(d.y, .0), d.z))); float F = .06 + .94 * pow(1. + d.y, 4.); return mix(vec3(.05, .11, .13) + vec3(.16, .15, .11) * smoothstep(-.2, -.9, d.y), cu(vec3(d.x, -d.y, d.z)), F); }
    float glo(vec3 r){ float g = max(dot(r, sun), 0.); return pow(g, 900.) * 9. + pow(g, 80.) * .22; }
    void main(){ prep(); vec3 o = cameraPosition - c0, d = normalize(w - cameraPosition), D0 = d; float t = distance(w, cameraPosition), tE = t + ${(S * 2.9).toFixed(3)}, first = -1., soft = 1.; vec3 C = vec3(0.); float T = 1.;
      if (d.y < 0.) tE = min(tE, (.004 - o.y) / d.y);   // (the pool closes it from below)
      for (int k = 0; k < 3; k++) { bool hit = false; for (int i = 0; i < 46; i++) { vec3 p = o + d * t; float s = map(p); if (s < .0012) { hit = true; break; } t += max(s * .82, .0014); if (t > tE) break; if (h > .02 && p.y < h && length(p.xz) < A * .34) { t = tE + 1.; break; } }
        if (!hit || t > tE) break; if (first < 0.) first = t; vec3 p = o + d * t, n = nor(p); float nv = clamp(-dot(n, d), 0., 1.), F = .02 + .98 * pow(1. - nv, 5.); vec3 r = reflect(d, n); if (k == 0) soft = smoothstep(.0, .3, nv); C += T * (F * env(r) + vec3(1., .9, .72) * glo(r));
        vec3 g = refract(d, n, .752), x = p - n * .004; float s = 0.; for (int i = 0; i < 22; i++) { float m = -map(x + g * s); if (m < .0008 && i > 0) break; s += max(m * .9, .0016); } vec3 y = x + g * s, m = -nor(y), e = refract(g, m, 1.33); bool tir = dot(e, e) < .1; if (tir) e = reflect(g, m); float thick = smoothstep(.07 * A, .24 * A, s), bend = smoothstep(.02, .22, 1. - dot(e, d)), B = tir ? 1. : max(bend, thick * .6); vec3 tint = exp(-s * vec3(1.5, .55, .4));
        C += T * (1. - F) * B * (env(e) * tint + vec3(1., .86, .6) * pow(max(dot(e, sun), 0.), 24.) * .8); T *= (1. - F) * (1. - B) * mix(1., .93, thick); if (T < .04) break;
        t = max(t + .004, dot(y - o, d) + .006); for (int i = 0; i < 8; i++) { float m = map(o + d * t); if (m > .0025) break; t += max(.004, -m); } }
      if (first < 0.) discard; float fade = (1. - smoothstep(.66, .74, q)) * soft; vec4 z = projectionMatrix * viewMatrix * vec4(c0 + o + D0 * first, 1.); gl_FragDepth = clamp(z.z / z.w * .5 + .5, 0., .99999); gl_FragColor = vec4(C * fade, (1. - T) * fade); }` })); crown.position.set(o.at[0], o.y, o.at[1]); crown.frustumCulled = false; crown.renderOrder = 7;
  return { mesh: m, crown, set(t, blow, run) { const q = t - blow; U.t.value = t; U.q.value = q; U.h.value = pillar(q); U.run.value = run; crown.visible = q > 0 && q < 0.74; crown.material.uniforms.q.value = q; crown.material.uniforms.h.value = pillar(q); }, dispose() { m.getRenderTarget().dispose(); m.material.dispose(); g.dispose(); cg.dispose(); crown.material.dispose(); } };
}

/** a drop (a ball of radius 1; scale it) */
export function drop(cube, sun) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.ShaderMaterial({ transparent: true, uniforms: { cube: { value: cube }, sun: { value: sun }, neck: { value: 0 } }, vertexShader: 'uniform float neck; varying vec3 n, w; void main(){ vec3 p = position; float u = max(p.y, 0.); p.xz *= 1. - neck * .62 * smoothstep(.05, 1., u); p.y += neck * u * u * .9; n = normalize(mat3(modelMatrix) * vec3(normal.x, normal.y + neck * .5 * u, normal.z)); vec4 q = modelMatrix * vec4(p, 1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
    fragmentShader: `uniform samplerCube cube; uniform vec3 sun; varying vec3 n, w; ${SKY} void main(){ vec3 N = normalize(n), V = normalize(cameraPosition - w); float nv = clamp(dot(N, V), 0., 1.), F = .03 + .97 * pow(1. - nv, 5.); vec3 T = refract(-V, N, .75), M = normalize(N - 2. * dot(T, N) * T), T2 = refract(T, -M, 1.333); if (dot(T2, T2) < .1) T2 = T; vec3 R = reflect(-V, N), c = mix(cu(T2) * mix(1., .55, pow(1. - nv, 2.)), cu(R), F); c += vec3(1., .9, .7) * pow(max(dot(R, sun), 0.), 350.) * 7. + vec3(1., .8, .5) * pow(max(dot(-T2, -sun), 0.), 14.) * .5; gl_FragColor = vec4(c, 1.); }` }));
  m.renderOrder = 9; return m;
}

/** the splinters of the blow: little drops thrown out and up, each on its own true arc; (geometry of small balls, one draw) */
export function spray(cube, sun, n, seed) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), drop(cube, sun).material, n), L = []; m.material.vertexShader = 'varying vec3 n, w; void main(){ n = normalize(normal); vec4 q = modelMatrix * instanceMatrix * vec4(position, 1.); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }';
  for (let i = 0; i < n; i++) L.push({ a: (i + rnd() * 0.7) / n * Math.PI * 2 * 3, v: 0.55 + rnd() * 0.75, u: 1.5 + rnd() * 1.5, r: A * (0.022 + Math.pow(rnd(), 3) * 0.17), d: 0.05 + rnd() * 0.2 });
  m.frustumCulled = false; m.renderOrder = 9; const M = new THREE.Matrix4();
  return { mesh: m, set(q, x, y, z) { L.forEach((e, i) => { const k = q - e.d, h = A * 0.5 + e.u * k - 4.6 * k * k, r = A * 0.9 + e.v * k; if (k < 0 || h < 0) M.makeScale(1e-5, 1e-5, 1e-5); else { { const o = 0.3 * Math.exp(-k * 7) * Math.cos(k * 40 + e.a); M.makeScale(e.r * (1 - o * 0.5), e.r * (1 + o), e.r * (1 - o * 0.5)); } M.setPosition(x + Math.cos(e.a) * r, y + h, z + Math.sin(e.a) * r); } m.setMatrixAt(i, M); }); m.instanceMatrix.needsUpdate = true; m.visible = q > 0 && q < 1.2; } };
}
