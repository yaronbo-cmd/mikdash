/* ── maavar-shava (29.12.2026) ── olam/maavar-shava.js — THE LIGHT OF EACH ONE: from the finished Mount (stage 1) to the first work on it (stage 2); once.
 * ירון 29.12: "אלפי מאוד נקודות אור… יש לך יד חופשית… מ.ה.מ.ם! מפתיע ומפעים אקסטראווגנדי".
 * One take, and everything in it is points of light. The stars come down and are the House that Solomon built; it burns, and its sparks are carried east; they are the
 * lights by the rivers of Babylon, where the harps hang on the willows. One rises. Then forty-two thousand, three hundred and sixty (Ezra 2:64), and here the surprise:
 * come near, and every light is a person. They go up, the lights go round the Mount like a galaxy, and each finds its stone. The House stands and is asleep: one light is
 * missing. A child of today has it in his hand.
 * The walls are the game's own (tools/or-bayit.py reads them out of the running game), so the front is as it stands; the people are the game's own figures walking
 * (tools/or-adam.mjs). The first House and Babylon: or-tzurot.js. The score: shava-kol.js.
 * המחשה: every light, the willows' places, the road's shape, that the House of Herod is raised by those who came up from Babylon (it stands for all who built, from
 * Zerubbabel to Herod), and the child. No roll, no flicker, nothing iron is heard. */
import * as THREE from 'three';
import { ambientDmut } from '../dmuyot/index.js';
import { maavar, clamp, ss, mix } from './maavar.js';
import { T, score } from './shava-kol.js';
import { points, rishon, bavel } from './or-tzurot.js';
import BAYIT from '../../../assets/or/bayit.bin';
import ADAM from '../../../assets/or/adam.bin';

export const OLIM = 42360;   // (Ezra 2:64)
const N = BAYIT.length / 10, BX = 1500, LAMP = [-86, 56, 0], FR = 12, PT = 2400, FIGS = 6, SPAN = 1900;
const ADD = { transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending };
const small = () => { try { return (navigator.hardwareConcurrency || 8) <= 4 && (navigator.deviceMemory || 8) <= 3; } catch (e) { return false; } };

// ── what all the shaders share: the road and its hills, the wind, a turn about the upright
const f1 = (x) => (Number.isInteger(x) ? x + '.' : String(+x.toFixed(4)));   // (a number as the shader reads it)
const SST = 'float sst(float a, float b, float x){ float k = clamp((x - a) / (b - a), 0., 1.); return k * k * (3. - 2. * k); }\n';   // (as smoothstep, and safe when its edges are given from high to low: some phones paint those white)
const LIB = `${SST}
#define PI2 6.2831853
float sat(float x){ return clamp(x, 0., 1.); } float ease(float x){ x = sat(x); return x * x * (3. - 2. * x); }
vec3 rotY(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }
vec3 wind(vec3 p, float t){ return vec3(sin(p.y * .13 + t * .9) + sin(p.z * .071 - t * .6), sin(p.z * .11 + t * .7) + sin(p.x * .083 + t * .5), sin(p.x * .12 - t * .8) + sin(p.y * .091 + t * .55)); }
float road(float s){ return (62. * sin(s * .0083) + 18. * sin(s * .0171 + 1.)) * sst(20., 200., s) * sst(1330., 1000., s); }
float hill(float x, float z){ float k = sst(1380., 1180., x) * sst(250., 420., x), r = abs(z - road(${f1(BX)} - 36. - x)); return k * (9. * sin(x * .013 + .6) * sin(z * .017 + 1.) + 5. * sin(x * .029 + z * .021)) * mix(.45, 2.2, sst(20., 160., r)) + k * sst(40., 260., r) * 26.; }
`;
const VERT = `attribute vec4 nk, r, s3; attribute vec3 s1; attribute vec4 n1; uniform float t, px, S, flip, R, R2, beat, foc, ap; uniform vec3 eye; varying vec3 C; varying float q;
// (the walls of the first House hide what is behind them: its front, whose door is open, and its side)
float hid(vec3 e, vec3 p){ float o = 1.; vec3 d = p - e; float u = (-61.7 - e.x) / d.x; vec3 h = e + d * u; if (u > 0. && u < .996 && abs(h.z) < 13.9 && h.y > 18. && h.y < 51.8 && !(abs(h.z) < 6. && h.y < 39.)) o = .05; float zs = 14.3 * sign(e.z); if (abs(e.z) > 14.3) { u = (zs - e.z) / d.z; h = e + d * u; if (u > 0. && u < .996 && h.x > -144. && h.x < -62. && h.y > 18. && h.y < (h.x > -74. ? 51.8 : 47.8)) o = .05; } return o; }
${LIB}
void main(){
  bool who = gl_VertexID < ${OLIM}; vec3 P5 = position * vec3(600., 200., 900.) + vec3(-310., -60., -490.); float k5 = floor(nk.w * 127. + .5), edge = step(3.5, k5); k5 -= edge * 4.;
  bool star = !who && r.w < .2; vec3 p, c = vec3(0.); float a = 0., w = .5, V;
  // ── the stars: a clear night, and a river of them across it
  float th = r.x * PI2, sy = r.y; if (r.z > .55) { float b = (r.y + r.w - 1.) * .22; vec3 m = normalize(vec3(cos(th), .75 * sin(th), .66 * sin(th)) + b * vec3(0., -.66, .75)); th = atan(m.z, m.x); sy = abs(m.y); }
  vec3 dir = vec3(cos(th) * sqrt(max(0., 1. - sy * sy)), sy + .015, sin(th) * sqrt(max(0., 1. - sy * sy))); vec3 p0 = eye * vec3(1., 0., 1.) + dir * 900.;
  float tw = .75 + .25 * sin(t * (1. + 2. * r.w) + r.x * 90.), mag = .16 + 1.6 * pow(r.w, 9.) + .25 * r.z * r.z; vec3 c0 = mix(vec3(.55, .7, 1.), vec3(1., .82, .6), step(.7, fract(r.y * 37.)));
  p = p0; c = c0; a = mag * tw * sst(.0, 2.4, t + r.x); w = 2.3;
  vec3 O = vec3(-90., 30., 0.);
  if (star) { a *= .8 * (1. - .6 * sst(${f1(T.BUILD)}, ${f1(T.BUILD + 3)}, t)); p.y += 0.; }
  else {
    // ── they come down, turning, and are a House
    float e1 = sat((t - ${f1(T.FALL)} - r.z * 1.5) / 1.9), z1 = 1. - e1; V = dot(n1.xyz, normalize(eye - s1)); vec3 cl = n1.w * 127. < .5 ? vec3(1., .84, .62) : n1.w * 127. < 1.5 ? vec3(1.5, .84, .24) : n1.w * 127. < 2.5 ? vec3(1.15, .62, .3) : vec3(1.6, .45, .12);
    if (e1 > 0.) { float g = e1 * e1 * e1; p = O + rotY(mix(p0 - O, s1 - O, g), z1 * z1 * 2.6); c = mix(c0, cl, ease(e1)); a = mix(a, (V > 0. ? .32 + .6 * sat(dot(n1.xyz, vec3(.75, .5, .43))) : .05) * (s1.y < 16.4 ? .3 : .34) * (n1.w * 127. < .5 && min(abs(n1.x), abs(n1.z)) > .4 ? .42 : 1.25) * mix(1., hid(eye, s1), g), ease(e1 * 1.6 - .6)) + .5 * exp(-pow((e1 - .93) * 14., 2.)) * min(1., z1 * 24.); w = mix(2.3, .34, g); a *= 1. + .5 * exp(-max(t - ${f1(T.HOUSE)}, 0.) * 1.6) * step(${f1(T.HOUSE)}, t); }
    // ── it burns from its foot; the sparks go up, and the wind takes them to the east
    float b = t - ${f1(T.BURN)} - sat((s1.y - 16.) / 50.) * 1.5 - r.x * .9 - sat((s1.x + 60.) / 80.) * .6;
    if (b > -.5) { float hot = exp(-pow(b * 3.4, 2.)); c = mix(c, vec3(1.7, .42, .07), ease(b * 1.6 + .6)); a = a * (1. + 1.6 * hot); if (b > 0.) { float f = sat(b); p += vec3(4. * b * b * (.6 + r.y), b * (4. + 9. * r.z) + 1.6 * b * b, 0.) + wind(s1 * 1.4 + vec3(0., -b * 7., 0.), t * 1.6) * 1.5 * f * (1. + b * .8); a = mix(a, .3 + .7 * r.w * r.w, f) * (.7 + .3 * sin(b * (5. + 6. * r.x) + r.y * 40.)); w = mix(w, .42, f); } }
    // ── the rivers of Babylon
    float e3 = ease((t - ${f1(T.BURN + 2.1)} - r.y * 1.7) / 3.1), k3 = floor(s3.w + .5); vec3 q3 = s3.xyz + vec3(${f1(BX)}, 0., 0.);
    if (e3 > 0.) { vec3 c3 = k3 < .5 ? vec3(1.3, .72, .32) : k3 < 1.5 ? vec3(.16, .42, .85) : k3 < 2.5 ? vec3(.42, .82, .62) : k3 < 3.5 ? vec3(1.5, .92, .36) : vec3(.14, .34, .36); float a3 = k3 < .5 ? .55 : k3 < 1.5 ? .34 : k3 < 2.5 ? .2 : k3 < 3.5 ? .13 : .3, w3 = k3 < .5 ? .5 : k3 < 1.5 ? .3 : k3 < 3.5 && k3 > 2.5 ? .1 : .2;
      if (k3 > .5 && k3 < 1.5) { q3.z = mod(q3.z + 420. + t * 2.2, 640.) - 420.; float h = .16 * sin(q3.x * .9 + q3.z * .5 + t * 1.6) + .12 * sin(q3.z * 1.3 - q3.x * .4 - t * 1.9); q3.y += h; a3 *= .5 + 5. * max(h - .06, 0.) * 1.6; }
      if (k3 > 1.5 && k3 < 2.5) { float hg = sat(1. - q3.y / 12.); q3.x += hg * .7 * sin(t * .8 + q3.z * .3); q3.z += hg * .4 * sin(t * .66 + q3.x * .4); } if (k3 < .5) a3 *= .8 + .2 * sin(t * 1.4 + r.x * 50.);
      p = mix(p, q3, e3) + wind(q3 * .4, t) * 9. * e3 * (1. - e3) * 4. * .5; c = mix(c, c3, e3 * e3); a = mix(a, a3, e3); w = mix(w, w3, e3); }
    // ── the road. Who is a person goes; what is not is the ground under him
    float s = 24. - r.x * ${f1(SPAN)} + S, e4 = who ? ease((t - ${f1(T.ONE + 1.9)} - r.z * 1.7) / 1.9) : ease((t - ${f1(T.ROAD)} - r.z * 2.4 - (k3 > .5 && k3 < 3.5 ? 3.4 : 0.)) / 2.4);
    if (e4 > 0.) { vec3 q4; vec3 c4; float a4, w4;
      if (who) { s -= 46. * pow(fract(r.z * 17.3), 2.) * sst(5., 30., eye.y); q4.x = ${f1(BX)} - 36. - s; q4.z = road(s) + (r.y - .5) * mix(28., 23., sst(6., 40., eye.y)) * (.55 + .45 * abs(r.y - .5) * 2.) * (1. + .3 * sin(s * .02)); q4.y = hill(q4.x, q4.z); float near = sst(-74., -66., s - S) * sst(38., 34., s - S); c4 = mix(vec3(1.35, .74, .3), vec3(1.5, 1., .62), step(.8, r.w)); a4 = .85 * (1. - near * (1. - sst(${f1(T.RISE)}, ${f1(T.RISE + .7)}, t))); a4 *= (1. + .16 * beat) * mix(.024, 3.3, sst(7., 46., eye.y)); float hi = sst(4.6, 12., eye.y); w4 = mix(3.6, 1.35, hi); q = 1. - hi; float dd = distance(eye, q4); a4 *= mix(1., .5 * 90. / (90. + dd), hi); c4 = mix(c4, mix(vec3(1.4, .56, .16), vec3(1.5, .86, .4), step(.8, r.w)), hi); q4.y += 1.8 + .12 * abs(sin(s * 1.85 + r.z * 9.)); }
      else { float X = eye.x - 260. + mod(r.x * 760. - eye.x + 260., 760.), Z = eye.z + (mod(r.y * 520. - eye.z + 260., 520.) - 260.); q4 = vec3(X, hill(X, Z) - .1, Z); float d = abs(Z - road(${f1(BX)} - 36. - X)); c4 = mix(vec3(.2, .3, .7), vec3(1., .5, .2), exp(-d * d * .0016)); a4 = (.5 + 1.1 * exp(-d * d * .003)) * mix(.5, 1., sst(4., 30., eye.y)) * sst(1500., 1400., X) * sst(240., 330., X); w4 = .3; }
      p = mix(p, q4, e4); c = mix(c, c4, e4); a = mix(a, a4, e4); w = mix(w, who ? w4 : w4, e4); if (who) q *= e4; }
    // ── the lights go round the Mount, and every one finds its stone
    bool low = !who && P5.y < 9.; float at = low ? ${f1(T.ALL - 4)} + r.z * 2.6 : ${f1(T.BUILD + 2.6)} + r.x * 5.6 + r.z * .7, dur = low ? 1.6 : 1.9, g = (t - at) / dur, ga = low ? 0. : ease((t - ${f1(T.ALL - 2)} - r.x * 3.8) / 2.1); vec3 n5 = nk.xyz, M = vec3(-70., 0., 0.);
    if (ga > 0.) { float h = fract(r.w * 7.31), rr = 34. + 250. * pow(r.w, .62), ph = floor(r.z * 2.999) * 2.0944 + log(rr) * 2.5 + (h - .5) * (h - .5) * sign(h - .5) * 5.4 - (t - ${f1(T.ALL)}) * (.35 + 26. / rr); vec3 G = vec3(-70. + cos(ph) * rr, 104. + (r.y - .5) * 34. * exp(-rr * .011) + 6. * sin(ph * 2. + rr * .02), sin(ph) * rr);
      p = mix(p, G, ga) + vec3(0., ga * (1. - ga) * 90., 0.); vec3 cg = mix(vec3(1.5, .95, .5), vec3(.55, .6, 1.4), sst(60., 260., rr)); c = mix(c, cg, ga); a = mix(a, (.5 + .7 * r.y * r.y) * mix(.12, 1., sst(2., 46., abs(eye.y - 104.))), ga); w = mix(w, .7, ga); if (who) q *= 1. - ga; }
    if (g > 0.) { float x = sat(g), y = 1. - x; vec3 d = P5 - M; vec3 v = P5 + vec3(0., low ? 0. : y * y * 30., 0.);
      float in5 = x * x * (3. - 2. * x); p = mix(p, v, in5); V = dot(n5, normalize(eye - P5)); float sh = V > 0. ? .34 + .66 * sat(dot(n5, vec3(.72, .5, .48))) : .06, since = max(g - 1., 0.) * dur, hot = exp(-since * 1.5);
      vec3 gold = k5 < .5 ? vec3(1., .85, .64) : k5 < 1.5 ? vec3(1.6, .88, .22) : k5 < 2.5 ? vec3(1.1, .6, .28) : vec3(.5, .3, .2); vec3 cold = vec3(.2, .4, .95);
      float home = sst(-190., -170., P5.x) * sst(20., 0., P5.x) * sst(90., 70., abs(P5.z)); sh *= (1. + 1.1 * edge) * mix(.75, 1., home);
      float D = distance(P5, vec3(${LAMP.map(f1)})), lit = sst(0., 14., R - D), front = exp(-pow((R - D - 6.) / (7. + D * .05), 2.)) * step(.01, R) + (P5.y < 24. ? 3.4 : 1.1) * exp(-pow((R2 - D - 6.) / (12. + D * .08), 2.)) * step(.01, R2);
      gold *= mix(vec3(1.), vec3(1.14, .82, .3), sst(${f1(T.H3 + 1.8)}, ${f1(T.H3 + 3.4)}, t)); c = mix(c, mix(mix(cold, vec3(1.5, .9, .4), hot), gold, lit), in5); float a5 = sh * mix(.34 + .9 * hot, .72 * (1. + .28 * beat), lit) + front * .7 * (.3 + sh);
      a = mix(a + .5 * x * y, a5, ease(x * 1.5 - .5)); w = mix(w, .42, ease(x * 3.)); if (who) q = 0.; p += wind(P5 * .3, t) * .07; }
  }
  if (flip > .5) { float yy = p.y; p.y = -p.y; vec3 h = eye + (p - eye) * (eye.y / max(eye.y - p.y, .01)); float bx = abs(h.x - ${f1(BX)}); p.x += .5 * sin(h.z * 1.7 + t * 2.) * min(1., yy * .3); p.y += .35 * sin(h.z * .8 + h.x * .6 + t * 1.4); a *= .5 * sst(15., 14., bx) * step(.25, yy) * step(-1., p.x) * sst(60., 20., yy); if (star) a *= .5; }
  vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; float z = max(-m.z, .01), s0 = w * px / z, lo = who && q > .01 ? mix(1.5, 1.5, q) : 1.5;
  float far = who ? q * sst(12., 5., s0) : 0.; s0 = mix(s0, max(1.7, s0 * .55), far); q *= 1. - far;   // (a person far off is only his light)
  float coc = star ? 0. : abs(1. / z - 1. / foc) * ap * px; float ps = max(s0, lo); a *= pow(min(1., s0 / lo), mix(1.7, 1.1, step(.5, float(star)) ) ); if (q < .3 && coc > .3) { float n = sqrt(ps * ps + coc * coc); a *= pow(ps / n, 1.7); ps = n; } ps = min(ps, q > .3 ? 400. : 90.);
  a *= sst(.8, 3., z) * mix(1., sst(16., 30., z), q); gl_PointSize = ps * (q > .3 ? 1. : 1.7); C = c * a; if (a < .003 || z < .5) gl_Position = vec4(2., 2., 2., 1.);
}`;
const FRAG = `varying vec3 C; varying float q; ${SST}void main(){ vec2 u = gl_PointCoord - .5; float d = length(u) * 2., k = exp(-d * d * 4.5) - .011;
  if (q > .3) { vec2 h = u - vec2(0., -.4); float man = sst(.075, .05, length(h)); float y = u.y + .32; man = max(man, sst(.02, 0., abs(u.x) - mix(.085, .16, clamp(y / .8, 0., 1.))) * step(0., y) * sst(.5, .47, u.y)); vec2 g = u - vec2(0., -.14); float e = length(g); k = mix(k, man * .1 * sst(.8, .25, y) + exp(-e * e * 420.) * 1.5 + exp(-e * 13.) * .32 * sst(.5, .3, d * .5), sst(.3, .8, q)); }
  gl_FragColor = vec4(C * max(k, 0.), 1.); }`;

const RISEN = [0.4, 2.6, 2.75, 2.9, 3.0, 3.1, 3.25, 3.4, 3.5];   // (the first nine rise on the drum: shava-kol.js)
/** the people near the eye: FIGS walks of FR moments, every one PT points of light, and a light in the breast */
function people(n, U) {
  const g = new THREE.InstancedBufferGeometry(); g.instanceCount = n; g.setAttribute('position', new THREE.BufferAttribute(new Uint8Array(PT * 3), 3)); const G = points(903), A = new Float32Array(n * 4), F = new Float32Array(n);
  // the first stands alone in the middle; the others about and behind him, none on another's heels
  const P = [[14, 0]]; let guard = 0; while (P.length < n && guard++ < 9000) { const s = 22 - G.rnd() * 86, z = (G.rnd() - 0.5) * 27; if (P.every(([a, b]) => Math.hypot(a - s, (b - z) * 1.25) > 2.5) && !(s > 13 && Math.abs(z) < 4)) P.push([s, z]); } while (P.length < n) P.push([-60 - G.rnd() * 20, (G.rnd() - 0.5) * 30]);
  const [P0, ...PR] = P; PR.sort((a, b) => Math.hypot(a[0] - 14, a[1]) - Math.hypot(b[0] - 14, b[1])); P.splice(0, P.length, P0, ...PR);   // (the nearest rise first, each on his own beat)
  P.forEach(([s, z], i) => { A.set([s, z, i ? Math.floor(G.rnd() * 5.999) : 0, i ? G.rnd() : 0.1], i * 4); F[i] = i ? (i < 9 ? RISEN[i] - 0.6 : 2.6 + Math.min(2.2, Math.hypot(s - 14, z) * 0.045 + G.rnd() * 0.5)) : 0; });
  g.setAttribute('i', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('f', new THREE.InstancedBufferAttribute(F, 1));
  const tex = new THREE.DataTexture(new Uint8Array(ADAM.buffer, ADAM.byteOffset, ADAM.length).slice(), PT, FIGS * (FR + 1), THREE.RGBAFormat); tex.needsUpdate = true;
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ ...ADD, uniforms: { ...U, map: { value: tex }, out0: { value: 1 } }, vertexShader: `attribute vec4 i; attribute float f; uniform sampler2D map; uniform float t, px, S, out0, foc, ap, beat; uniform vec3 eye; varying vec3 C; varying float q; ${LIB}
    float h1(float x){ return fract(sin(x * 127.1) * 43758.5); }
    void main(){ q = 0.; int v = gl_VertexID, F0 = int(i.z + .5) * ${FR + 1}; float s = i.x + S, on = ease((t - ${f1(T.ONE)} - f) / 1.5), ph = fract((s / 3.5 + i.w) * step(.001, S) + i.w * step(S, .001) * 0. + .02) * ${f1(FR)}, k = floor(ph);
      vec4 A = texelFetch(map, ivec2(v, F0 + int(k)), 0), B = texelFetch(map, ivec2(v, F0 + int(mod(k + 1., ${f1(FR)}))), 0); vec3 l = (mix(A.xyz, B.xyz, ph - k) - vec3(.5, 0., .5)) * vec3(3.2, 4., 3.2), n = texelFetch(map, ivec2(v, F0 + ${FR}), 0).xyz * 2. - 1.;
      bool heart = v < 26; float hh = h1(float(v) + .5); if (heart) l = vec3((hh - .5) * .12, (i.z > 2.5 && i.z < 3.5 ? 1.75 : 2.35) + (h1(float(v) + 7.) - .5) * .16, .32 + .1 * hh);
      float x = ${f1(BX)} - 36. - s, z = road(s) + i.y, yaw = atan(-1., (road(s + 1.) - road(s - 1.)) * .5); yaw += .0; vec3 L = vec3(l.x * cos(yaw) + l.z * sin(yaw), l.y, -l.x * sin(yaw) + l.z * cos(yaw)); n = vec3(n.x * cos(yaw) + n.z * sin(yaw), n.y, -n.x * sin(yaw) + n.z * cos(yaw));
      vec3 p = vec3(x, hill(x, z), z) + L; float u = 1. - on; float a2 = hh * PI2, up = h1(float(v) + 3.); p += vec3(cos(a2 + u * 4.), 0., sin(a2 + u * 4.)) * u * (2. + 7. * up) + vec3(0., u * (up * 9. - l.y * .8), 0.); p += wind(p * 2., t * 1.4) * .03;
      vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; float Z = max(-m.z, .01), V = dot(n, normalize(eye - p)), rim = pow(1. - abs(V), 2.); float lum = .25 + 1.1 * A.w; float a = (V > -.1 ? lum * (.34 + .5 * sat(dot(n, normalize(vec3(-.6, .5, .5))))) + rim * .75 : .02) * .29; float w = .075; vec3 c = mix(vec3(1., .62, .3), vec3(1., .86, .64), A.w);
      if (heart) { a = .009 * (1. + .8 * beat); w = .95; c = vec3(1.5, .92, .42); V = 1.; } a *= on * out0; float s0 = w * px / Z, ps = max(s0, 1.4); a *= pow(min(1., s0 / 1.4), 1.2); float co = abs(1. / Z - 1. / foc) * ap * px; float N = sqrt(ps * ps + co * co); a *= pow(ps / N, 1.6); gl_PointSize = min(N * 1.7, 120.); a *= sst(3., 6.5, Z); C = c * a; if (a < .002) gl_Position = vec4(2., 2., 2., 1.); }`, fragmentShader: FRAG }));
  m.frustumCulled = false; m.renderOrder = 32; m.userData.tex = tex; return m;
}

export const maavarShava = (X) => maavar({
  name: 'shava', len: T.LEN, sfx: X.sfx, score, time: 'night', field: { x0: -330, x1: 300, z0: -500, z1: 420 }, room: null,
  lines: [[0.8, 3.6, 'לפני הבית שאתם בונים, עמד כאן בית אחר'], [T.HOUSE + 0.5, T.BURN - 0.5, 'הבית שבנה שלמה<small>מלכים א, ו</small>'], [T.BURN + 0.5, T.BAVEL - 1.2, 'והבית נשרף<small>מלכים ב כה, ט</small>'],
    [T.BAVEL + 0.4, T.ONE - 1.4, '״על נהרות בבל, שם ישבנו גם בכינו, בזכרנו את ציון״<small>תהלים קלז, א</small>'], [T.ONE + 0.5, T.ROAD - 0.2, 'ואז קם אחד'], [T.ROAD + 1.4, T.RISE - 0.8, 'ואחריו עוד אחד. ועוד אחד'],
    [T.RISE + 0.8, T.ALL - 0.4, '״כל הקהל כאחד, ארבע ריבוא אלפיים שלוש מאות ושישים״<small>עזרא ב, סד</small>'], [T.BUILD + 2.4, T.DONE - 1.6, 'כל אור הוא אדם אחד שבא לבנות'], [T.CHILD, T.LIGHT + 1.4, 'חסר רק אור אחד'], [T.HIT + 0.7, T.H2 + 1.2, 'זה האור שלכם']],
  build(E) {
    const { G, scene, sun, hemi } = E, W = globalThis.__T, cam = E.camera, ren = W.renderer, lite = small(), n = lite ? 120000 : N;
    try { X.kohen && X.kohen(false); } catch (e) { /* */ }
    // ── nothing of the world is seen: only light. (What shows itself again is hidden again, each frame.)
    const glow = (W.composer.passes || []).find((o) => o.strength !== undefined && o.radius !== undefined), g0 = glow && [glow.strength, glow.radius, glow.threshold]; const grade = (W.composer.passes || []).find((o) => o.uniforms && o.uniforms.uLift), li = grade && grade.uniforms.uLift.value, li0 = li && li.clone(); if (li) li.set(0, 0, 0);   // (the night here is truly dark)
    const was = new Map(), bg = scene.background, fog = scene.fog, quiet = () => { for (const o of scene.children) if (o !== G && !o.isLight) { if (!was.has(o)) was.set(o, o.visible); o.visible = false; } }; quiet(); const eyeL = cam.layers.mask, lit0 = [sun.layers.mask, hemi.layers.mask], ONLY = (o) => { if (o.layers.mask !== 128) o.layers.set(7); }; scene.background = new THREE.Color('#03050d');   // (and the eye itself sees one layer: ours)
    scene.fog = null;
    // ── the points: where each one is in every world of the film
    const g = new THREE.BufferGeometry(), raw = new Uint8Array(BAYIT.buffer, BAYIT.byteOffset, BAYIT.length).slice(), pos = new Uint16Array(raw.buffer, 0, N * 3), nk = new Int8Array(raw.buffer, N * 6, N * 4), Q = points(4242), r = new Uint16Array(N * 4), s1 = new Float32Array(N * 3), n1 = new Int8Array(N * 4), s3 = new Float32Array(N * 4);
    for (let i = 0; i < N * 4; i++) r[i] = Q.rnd() * 65535;
    { // the first on the road lays the lowest stone: the people by their place in the column, the rest by height
      const by = (a, b) => { const I = Array.from({ length: b - a }, (_, i) => a + i), y = (i) => pos[i * 3 + 1] + ((i * 7919) % 97) * 9; I.sort((p, q) => y(p) - y(q)); I.forEach((i, k) => { r[i * 4] = (65535 * k) / (b - a); }); }; by(0, OLIM); by(OLIM, N); }
    { const A = rishon(N); for (let i = 0; i < N; i++) { const o = i * 7; s1.set([A[o], A[o + 1], A[o + 2]], i * 3); n1.set([A[o + 3] * 127, A[o + 4] * 127, A[o + 5] * 127, A[o + 6]], i * 4); } }
    { const A = bavel(N, OLIM); for (let i = 0; i < N; i++) { const o = i * 7; s3.set([A[o], A[o + 1], A[o + 2], A[o + 6]], i * 4); } }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3, true)); g.setAttribute('nk', new THREE.BufferAttribute(nk, 4, true)); g.setAttribute('r', new THREE.BufferAttribute(r, 4, true)); g.setAttribute('s1', new THREE.BufferAttribute(s1, 3)); g.setAttribute('n1', new THREE.BufferAttribute(n1, 4, true)); g.setAttribute('s3', new THREE.BufferAttribute(s3, 4)); g.setDrawRange(0, n);
    const U = { t: { value: 0 }, px: { value: 500 }, S: { value: 0 }, R: { value: 0 }, R2: { value: 0 }, beat: { value: 0 }, foc: { value: 60 }, ap: { value: 0.02 }, eye: { value: cam.position } };
    const mk = (flip) => { const m = new THREE.Points(g, new THREE.ShaderMaterial({ ...ADD, uniforms: { ...U, flip: { value: flip } }, vertexShader: VERT, fragmentShader: FRAG })); m.material.depthTest = !flip; m.frustumCulled = false; m.renderOrder = 30; G.add(m); return m; }, all = mk(0), glass = mk(1);
    const ppl = people(lite ? 34 : 64, U); G.add(ppl);
    // ── the sparks of the end: gold palms that open over the House, one crown to every wave of the music
    const NS = lite ? 12000 : 44000, sp = (() => { const q = new THREE.BufferGeometry(), a = new Float32Array(NS * 4), P = new Float32Array(NS * 3); for (let i = 0; i < NS; i++) { const j = Math.floor(Q.rnd() * OLIM); P.set([pos[j * 3] / 65535 * 600 - 310, pos[j * 3 + 1] / 65535 * 200 - 60, pos[j * 3 + 2] / 65535 * 900 - 490], i * 3); a.set([Q.rnd(), Q.rnd(), Q.rnd(), Q.rnd()], i * 4); } q.setAttribute('position', new THREE.BufferAttribute(P, 3)); q.setAttribute('r', new THREE.BufferAttribute(a, 4));
      const m = new THREE.Points(q, new THREE.ShaderMaterial({ ...ADD, uniforms: U, vertexShader: `attribute vec4 r; uniform float t, px, beat; varying vec3 C; varying float q; ${LIB} void main(){ q = 0.; bool first = r.w < .16; float b = first ? t - ${f1(T.HIT + 0.15)} - r.x * .5 : t - ${f1(T.H2 - 0.5)} - r.x * 5.2, L = first ? 2.8 : 4.6, x = sat(b / L), rr = 26. + 300. * pow(r.y, .6), h = r.z - .5, ph = floor(fract(r.x * 97.) * 2.999) * 2.0944 + log(rr) * 2.5 + h * abs(h) * 5.4 - (t - ${f1(T.H2)}) * (.3 + 24. / rr); vec3 p;
        if (first) { float e = r.y * PI2; p = vec3(${LAMP.map(f1)}) + vec3(.35 + .65 * abs(cos(e)), 0., 1.3 * sin(e)) * (10. + 52. * r.z) * (1. - exp(-b * 1.6)) + vec3(4., (14. + 40. * fract(r.x * 31.)) * (1. - exp(-b * 1.4)) - 5. * b * b, 0.); }
        else { float u = 1. - pow(1. - x, 1.8), rad = mix(length(position.xz - vec2(-120., 0.)), 24., ease(x * 3.)); rad = mix(rad, rr, ease(x * 1.7 - .7)); float an = mix(atan(position.z, position.x + 120.) - b * 1.7, ph, ease(x * 1.5 - .5)); p = vec3(mix(-120., -90., x) + cos(an) * rad, mix(position.y, 250. + 130. * sst(${f1(T.H3 + 1.4)}, ${f1(T.LEN)}, t) + 2. * sin(ph * 2. + rr * .02) + h * 34. * exp(-rr * .01), u), sin(an) * rad); }
        vec4 m = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; float s0 = 1.05 * px / max(-m.z, 1.), a = step(0., b) * (first ? sst(2.8, 1., b) * (.7 + .5 * sin(b * 20. + r.x * 40.)) : .62 + .5 * r.w * r.w + .2 * beat) * (first ? 1. : mix(.16, 1., ease(x * 1.7 - .7))); a *= pow(min(1., s0 / 1.8), 1.4); gl_PointSize = max(s0, 1.8) * 1.7; C = mix(vec3(1.6, 1., .5), mix(vec3(1.6, 1.05, .6), vec3(.7, .72, 1.5), sst(60., 300., rr)), first ? 0. : ease(x)) * a; if (a < .004) gl_Position = vec4(2., 2., 2., 1.); }`, fragmentShader: FRAG })); m.frustumCulled = false; m.renderOrder = 33; G.add(m); return m; })();
    // ── the city round the Mount: its lamps, lit when the light comes to them
    const city = (() => { const NC = lite ? 12000 : 42000, p = new Float32Array(NC * 3), a = new Float32Array(NC * 2); for (let i = 0; i < NC; i++) { let x = 0, z = 0; for (let j = 0; j < 9; j++) { const th = Q.rnd() * 6.2832, d = 330 + 1500 * Math.pow(Q.rnd(), 1.5); x = Math.cos(th) * d * 0.9 - 40; z = Math.sin(th) * d * 1.05 - 60; if (Math.sin(x * 0.011 + 1) + Math.sin(z * 0.013) + 0.6 * Math.sin((x + z) * 0.027) > -0.2 && !(x > -320 && x < 270 && z > -520 && z < 360)) break; }
      const d = Math.hypot(x + 40, z + 60); p.set([x, -46 + 34 * Math.sin(x * 0.0042 + 0.8) * Math.cos(z * 0.0037) + Q.rnd() * 9 + Math.max(0, d - 700) * 0.11, z], i * 3); a.set([Q.rnd(), Q.rnd()], i * 2); }
      const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(p, 3)); q.setAttribute('r', new THREE.BufferAttribute(a, 2)); const m = new THREE.Points(q, new THREE.ShaderMaterial({ ...ADD, uniforms: { ...U, far: { value: 0 } }, vertexShader: `attribute vec2 r; uniform float t, px, far, beat; varying vec3 C; varying float q; ${SST}void main(){ q = 0.; float d = distance(position.xz, vec2(-86., 0.)), l = sst(0., 60., far - d), f = exp(-pow((far - d - 30.) / 50., 2.)); vec4 m = viewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; float s0 = mix(.8, 2.2, r.x * r.x * r.x) * px / max(-m.z, 1.); gl_PointSize = max(s0, 1.6) * 1.7; float a = .025 + l * (.16 + 1.1 * r.x * r.x * r.x) * (1. + .2 * beat) + f * 1.3; C = mix(vec3(.2, .35, .8), mix(vec3(1.4, .66, .2), vec3(1.4, .95, .5), r.y), l) * a; if (far < .01) gl_Position = vec4(2., 2., 2., 1.); }`, fragmentShader: FRAG })); m.frustumCulled = false; m.renderOrder = 29; G.add(m); return m; })();
    // ── the sky: never black. Its colour is the mood of each part, and at the end it is the first dawn
    const skyU = { h: { value: new THREE.Color() }, z: { value: new THREE.Color() } }, dome = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms: skyU, vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); }', fragmentShader: SST + 'uniform vec3 h, z; varying vec3 d; void main(){ float y = normalize(d).y; vec3 c = mix(mix(z * .55, h, sst(-.09, .0, y)), z, sst(-.02, .42, y)) * mix(.3, 1., sst(-.16, .02, y)); gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) - .5) * .002, 1.); }' })); dome.frustumCulled = false; dome.renderOrder = -10; G.add(dome);
    const SKY = [[0, '#0d1a40', '#060a20'], [T.HOUSE, '#2b2140', '#0a0d28'], [T.BURN, '#2b2140', '#0a0d28'], [13, '#4a170f', '#160a1c'], [T.BAVEL, '#12324a', '#070d26'], [T.ONE, '#15304e', '#070d26'], [T.RISE, '#33264e', '#0a0f2c'], [T.BUILD, '#2c2a5c', '#0a0f2e'], [T.DONE, '#121c42', '#070b22'], [T.HIT, '#121c42', '#070b22'], [T.HIT + 0.7, '#5a3430', '#101436'], [T.H2, '#4a2f48', '#10153a'], [T.H3, '#6a3c40', '#131a46'], [T.H3 + 2.4, '#a4603e', '#18235a'], [T.LEN, '#8a5630', '#101a50']].map(([t, a, b]) => [t, new THREE.Color(a), new THREE.Color(b)]);
    // ── a light by itself: the one that is missing
    const one = new THREE.Points(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3()]), new THREE.ShaderMaterial({ ...ADD, uniforms: { ...U, k: { value: 0 } }, vertexShader: 'uniform float px, k; void main(){ vec4 m = modelViewMatrix * vec4(0., 0., 0., 1.); gl_Position = projectionMatrix * m; gl_PointSize = clamp(k * 7. * px / max(-m.z, 1.), 24., 420.); }', fragmentShader: 'uniform float k; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4((vec3(1., .92, .72) * exp(-d * d * 90.) * 4. + vec3(1., .62, .2) * max(exp(-d * 5.) - .0067, 0.) * 1.5) * min(k * 2., 1.), 1.); }' })); one.frustumCulled = false; one.renderOrder = 34; G.add(one);
    // ── the child
    const kid = new THREE.Group(), KP = new THREE.Vector3(30, 6.2, 9); kid.position.copy(KP); kid.rotation.y = -Math.PI / 2 - 0.08; G.add(kid); let KF = null; try { KF = ambientDmut(kid, 'naar-avoda', 3.75); } catch (e) { /* */ } if (!KF || !KF.bone) KF = kid.userData.dmut || null; const lamp = new THREE.PointLight('#FFB45C', 0, 16, 1.6); lamp.castShadow = false; lamp.visible = false; G.add(lamp); const hand = new THREE.Vector3(), up = { v: 0 }; kid.userData.dmutReach = () => (up.v > 0.02 ? { R: hand, L: null, lean: false } : null);

    // ── one road for the eye. [t, eye, aim, lens, what is sharp (amot away), how open]
    const EYE = [[0, 250, 20, 60, 60, 120, 0, 56, 900, 0], [3.4, 215, 24, 84, 20, 96, 0, 54, 700, 0], [T.HOUSE, 46, 25, 58, -76, 34, 0, 50, 110, 0.03], [9.4, 12, 25, 31, -78, 33, 2, 50, 80, 0.04], [T.BURN, 4, 38, 14, -78, 34, 0, 54, 80, 0.04], [13.2, 30, 26, -44, -60, 44, 0, 58, 90, 0.05], [14.2, 60, 30, -50, -60, 40, 0, 60, 90, 0.05], [15.3, 640, 34, 10, 1100, 24, 40, 60, 120, 0.05],
      [T.BAVEL, BX - 3, 9, 128, BX - 11, 5.4, 78, 54, 40, 0.09], [18.4, BX - 4.5, 5.6, 66, BX - 13.5, 5, 32, 50, 24, 0.11], [21, BX - 7.5, 4, 41, BX - 15.4, 4.9, 26, 46, 14, 0.12], [T.ONE - 0.2, BX - 57, 2.6, 8, BX - 47, 3.4, -1, 42, 10, 0.12], [T.ONE + 2.3, BX - 57.2, 1.9, 3.4, BX - 48.4, 2.75, -0.5, 42, 8, 0.13], [T.ROAD, BX - 66, 3.3, 3.4, BX - 48, 3, 0, 46, 14, 0.1]];
    // (from here the eye goes with the people: x is before the first of them)
    const WITH = [[T.ROAD, 16, 3.3, 3.4, -2, 3, 0, 46, 14, 0.1], [29.4, 9, 3.1, 4.6, -8, 2.9, -1, 48, 10, 0.12], [31.4, -10, 3.2, 1.2, -34, 3, 0, 50, 10, 0.12], [T.RISE, -24, 4.6, 0.6, -60, 4, 0, 54, 16, 0.08]];
    const FLY = [[T.RISE, 0, 4.6, 0, 0, 4, 0, 54, 16, 0.08], [34.2, 0, 9.7, 4, 0, 5, 0, 55, 24, 0.012], [35, 0, 24, 14, 0, 6, 0, 58, 60, 0.006], [36.6, 0, 60, 30, 0, 0, -10, 60, 120, 0.01], [39.6, 0, 74, 40, 0, 10, -16, 58, 200, 0]];
    const HOME = [[39.6, 0, 0, 0, 0, 0, 0, 58, 200, 0], [T.BUILD + 0.6, 380, 150, 170, -70, 60, 0, 58, 330, 0], [44, 300, 158, 250, -70, 80, 0, 58, 330, 0], [46.4, 150, 96, 250, -72, 74, 0, 60, 280, 0], [48.8, 70, 34, 190, -80, 60, 0, 62, 220, 0.01], [50.6, 84, 20, 92, -84, 52, 0, 60, 170, 0.02], [T.DONE, 74, 14, 24, -84, 47, 0, 56, 160, 0.03], [T.CHILD + 0.6, 40.4, 8.6, 14.9, -84, 55, 3, 60, 30, 0.05], [T.LIGHT, 39.4, 8.5, 14.5, -84, 55, 2, 60, 30, 0.05], [57.6, 39, 8.6, 14, -84, 55, 1, 60, 60, 0.03], [T.HIT, 38.4, 8.8, 13.2, -84, 50, 0, 58, 130, 0.01], [61.6, 42, 10, 12, -84, 60, 0, 62, 150, 0.01], [T.H2, 76, 30, 76, -90, 74, 0, 64, 200, 0], [65.6, 104, 70, 196, -104, 90, 0, 64, 300, 0], [T.H3, 140, 92, 248, -108, 94, 0, 66, 500, 0], [T.H3 + 1, 168, 86, 210, -104, 93, 0, 68, 500, 0], [T.H3 + 2.4, 156, 46, 106, -90, 82, 0, 70, 300, 0], [T.H3 + 4.2, 90, 19, 28, -84, 72, 0, 70, 190, 0], [T.LEN, 46, 11, 13, -84, 67, 0, 66, 150, 0]];
    const road = (s) => (62 * Math.sin(s * 0.0083) + 18 * Math.sin(s * 0.0171 + 1)) * ss(20, 200, s) * ss(1330, 1000, s);
    const sp3 = (K, t, j) => { let i = 1; while (i < K.length - 1 && t > K[i][0]) i++; const a = K[i - 1], b = K[i], z = K[i - 2] || a, y = K[i + 1] || b, h = b[0] - a[0], u = clamp((t - a[0]) / h); const m = (p, q, o) => { const d0 = (q[j] - p[j]) / (q[0] - p[0] || 1), d1 = (o[j] - q[j]) / (o[0] - q[0] || 1); return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1); }, m0 = i > 1 ? m(z, a, b) : 0, m1 = i < K.length - 1 ? m(a, b, y) : 0, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * h * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * h * m1; };
    // how far the people have gone: at a walk, and then the days run
    const gone = (t) => { const a = clamp(t - T.ROAD, 0, 99), w = 4.4 * (a < 0.8 ? (a * a) / 1.6 : a - 0.4), f = clamp(t - T.RISE - 0.6, 0, 99); return w + (f < 4 ? 26 * f * f : 416 + 208 * (f - 4)) * 1.55; };
    const el = document.querySelector('.maavar:last-of-type') || document.querySelector('.maavar'), num = document.createElement('div'); num.style.cssText = 'position:absolute;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));text-align:center;font:800 clamp(34px,13vh,84px)/1 Heebo,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#FFE7AE;opacity:0;pointer-events:none;text-shadow:0 0 3px rgba(60,26,4,.9),0 0 22px rgba(255,168,52,.75);direction:ltr'; if (el) el.appendChild(num); let said = '';
    const call = document.createElement('div'); call.textContent = 'עכשיו תורכם לבנות אותו'; call.style.cssText = 'position:absolute;left:0;right:0;bottom:max(7vh,env(safe-area-inset-bottom));text-align:center;font:900 clamp(28px,11vh,76px)/1.1 Heebo,system-ui,sans-serif;color:#FFEBB8;opacity:0;pointer-events:none;text-shadow:0 0 3px rgba(60,26,4,.95),0 2px 10px rgba(40,16,4,.7),0 0 30px rgba(255,168,52,.8)'; if (el) el.appendChild(call); const fly = new THREE.Vector3(), k0 = new THREE.Vector3(); let foc = 60, ap = 0;
    return {
      light() { quiet(); },
      tick(t, dt, eye, aim) {
        E.M.pre && E.M.pre(t); quiet(); G.traverse(ONLY); sun.layers.enable(7); hemi.layers.enable(7); cam.layers.set(7); if (glow) { glow.strength = 0.34; glow.radius = 0.55; glow.threshold = 0.85; } const S = gone(t); let v, F = 50;
        // the eye
        const put = (K, j0 = 0) => { eye.set(sp3(K, t, 1), sp3(K, t, 2), sp3(K, t, 3)); aim.set(sp3(K, t, 4), sp3(K, t, 5), sp3(K, t, 6)); F = sp3(K, t, 7); foc = sp3(K, t, 8); ap = sp3(K, t, 9); };
        const withS = (d) => BX - 36 - (d + S);   // (a place d before the column's own zero)
        if (t < T.ROAD) put(EYE); else if (t < T.RISE) { put(WITH); const d = eye.x + 14, e = aim.x + 14; eye.x = withS(d); aim.x = withS(e); eye.z += road(d + S); aim.z += road(e + S); }
        else if (t < T.BUILD + 0.6) { put(FLY); const u = clamp((t - T.RISE) / (39.6 - T.RISE)), e = ss(0, 1, u), back = ss(T.RISE + 0.4, 37.4, t), s = Math.min(S - mix(10, 330, back), 1010), turn = ss(T.RISE, 36.2, t); eye.x = BX - 36 - s; eye.z += road(s) * (1 - 0.5 * e); aim.x = eye.x + mix(36, -120, turn); const side = Math.sin(turn * Math.PI) * -9; aim.z += road(BX - 36 - aim.x) + side; const h = ss(37.2, T.BUILD + 0.6, t); if (h > 0) { const Hx = 380, Hy = 150, Hz = 170; eye.set(mix(eye.x, Hx, h), mix(eye.y, Hy, h), mix(eye.z, Hz, h)); aim.set(mix(aim.x, -70, h), mix(aim.y, 60, h), mix(aim.z, 0, h)); F = mix(F, 58, h); } }
        else put(HOME);
        // the light in the child's hand, and its way to the lamp over the door
        const c1 = ss(T.CHILD - 0.3, T.CHILD + 0.7, t); kid.visible = t > T.DONE - 1.2 && t < T.H2 + 0.6; up.v = ss(T.CHILD + 0.1, T.CHILD + 1.4, t) * (1 - ss(T.HIT + 1, T.HIT + 2, t)); if (kid.visible) { kid.updateWorldMatrix(true, false); kid.localToWorld(hand.set(mix(-0.7, -1.05, up.v), mix(1.6, 3.5 + 0.6 * ss(T.LIGHT - 0.4, T.LIGHT + 0.3, t), up.v), 0.5)); }
        const fl = clamp((t - T.LIGHT) / (T.HIT - T.LIGHT)), fe = fl * fl * (3 - 2 * fl); one.visible = t > T.CHILD - 0.3 && t < T.HIT + 0.5; lamp.visible = one.visible; if (one.visible) { const h = KF && KF.bone && KF.bone('handR'); if (h) { h.getWorldPosition(k0); k0.y += 0.36; } else { k0.copy(hand); k0.y += 0.55; } fly.set(LAMP[0], LAMP[1], LAMP[2]); one.position.copy(k0).lerp(fly, fe); one.position.y += Math.sin(fe * Math.PI) * 5; const sw = Math.sin(fe * Math.PI) * 16; one.position.z += Math.sin(fe * 9.5) * sw; one.position.x += (1 - Math.cos(fe * 9.5)) * sw * 0.4; lamp.position.copy(one.position); lamp.intensity = 7 * c1 * (1 - ss(0.25, 0.7, fe)); one.material.uniforms.k.value = (0.34 * c1 + 0.7 * ss(0, 0.5, fl)) * (1 + 0.1 * Math.sin(t * 5)) * (1 + 2.5 * ss(T.HIT - 0.25, T.HIT, t)) * ss(T.HIT + 0.5, T.HIT + 0.1, t); }
        const lit = ss(T.HIT, T.HIT + 0.7, t); if (kid.visible) { E.sunAt(26, t < T.HIT ? 150 : 176, KP, 14); sun.color.set(t < T.HIT ? '#FFC27A' : '#FFD9A0'); sun.intensity = 1.2 + 4.6 * c1 * (1 - 0.7 * fe) + 6 * lit; hemi.color.set('#5E78C8'); hemi.groundColor.set('#1a1c30'); hemi.intensity = 2.4 + 1.2 * lit; }
        { let i = 1; while (i < SKY.length - 1 && t > SKY[i][0]) i++; const a = SKY[i - 1], b = SKY[i], k = ss(a[0], b[0], t); skyU.h.value.copy(a[1]).lerp(b[1], k); skyU.z.value.copy(a[2]).lerp(b[2], k); }
        // the uniforms
        const pulse = (b) => { const f = b % 1; return Math.min(1, f * 6) * Math.exp(-f * 3.6); };   // (it swells and goes; never a flash)
        const bt = t >= T.ROAD && t < T.DONE ? pulse((t - T.ROAD) / T.B) : t >= T.HIT ? pulse((t - T.HIT) / T.B) : 0;
        U.t.value = t; U.S.value = S; U.beat.value = bt; U.px.value = (innerHeight * (ren.getPixelRatio() || 1)) / (2 * Math.tan((F * Math.PI) / 360)); U.foc.value = Math.max(1, foc); U.ap.value = ap; U.eye.value = eye;
        U.R2.value = t < T.H3 + 2.4 ? 0 : 80 * (t - T.H3 - 2.4) + 30 * Math.pow(t - T.H3 - 2.4, 2); U.R.value = t < T.HIT ? 0 : 70 * (t - T.HIT) + 34 * Math.pow(t - T.HIT, 2); city.material.uniforms.far.value = t < T.H2 - 0.6 ? (t > T.HIT ? 0.02 : 0) : 200 + 90 * (t - T.H2 + 0.6) + 60 * Math.pow(Math.max(0, t - T.H2 + 0.6), 2);
        glass.visible = t > T.BURN + 3 && t < T.RISE + 2; ppl.visible = t > T.ONE - 0.2 && t < T.RISE + 2.2; ppl.material.uniforms.out0.value = ss(T.RISE + 2.2, T.RISE + 0.9, t); sp.visible = t > T.HIT; city.visible = t > T.HIT; 
        // the count
        let c = 0; if (t > T.ONE + 0.4) { if (t < T.ROAD) c = RISEN.filter((d) => t > T.ONE + d).length; else if (t < T.HIT) c = Math.min(OLIM, Math.floor(9 * Math.pow(OLIM / 9, Math.pow(clamp((t - T.ROAD) / (T.ALL - 1 - T.ROAD)), 0.8)))); else c = OLIM + 1; }
        const s = c ? c.toLocaleString('en-US') : ''; if (s !== said) { said = s; num.textContent = s; } const hop = t >= T.HIT ? 1 + 0.35 * Math.exp(-(t - T.HIT) * 3) : 1; num.style.opacity = (ss(T.ONE + 0.4, T.ONE + 0.9, t) * (1 - ss(T.ALL + 1.4, T.ALL + 2.2, t)) + ss(T.CHILD, T.CHILD + 0.6, t) * (1 - ss(T.H2 + 1.6, T.H2 + 2.4, t))).toFixed(3); num.style.transform = `translateX(${(t > T.CHILD - 0.5 ? -9 : 12 * (1 - ss(T.ONE + 2.7, T.ROAD + 0.8, t))).toFixed(2)}vw) scale(${hop.toFixed(3)})`;
        const cu = t - T.H3 - 2.4; call.style.opacity = ss(-0.05, 0.25, cu).toFixed(3); call.style.transform = `scale(${(1 + 0.25 * Math.exp(-Math.max(0, cu) * 5)).toFixed(3)})`;
        return F;
      },
      dispose() { if (li) li.copy(li0); cam.layers.mask = eyeL; sun.layers.mask = lit0[0]; hemi.layers.mask = lit0[1]; ppl.userData.tex.dispose(); if (glow) [glow.strength, glow.radius, glow.threshold] = g0; for (const [o, v] of was) o.visible = v; scene.background = bg; scene.fog = fog; num.remove(); call.remove(); },
    };
  },
});
