/* ── knisa (26.12.2026) ── look/zricha.js — THE COURT AT SUNRISE (ירון 26.12: "איכות ורמה" of Excelsior, brought to the entry to the Azarah).
 * Everything here is on only between on() and off(); off() gives every material, light and shadow setting back as it was.
 *  · THE FRONT: white and blue marble in waves ("דמיחזי כאידוותא דימא", Bava Batra 4a): each stone its own cut, its own veins, a lip and a joint.
 *  · THE FLOOR: "שרצפה של שיש היתה כולה" (Rashi, Pesachim 64a), washed "עד שנעשית נקייה כחלב" (Tosefta Pesachim 4): white slabs that hold the
 *    House, the altar and the people as in still water (a planar mirror of the near world only, half size).
 *  · THE LIGHT: the sun rises over the Mount of Olives behind the kohen; the line of light comes down the House's front (`dawn` 0…1); the
 *    rays break between the ridge's trees and through Nikanor's gate (marched against the sun's own shadow map, a third of the size).
 *  · THE PILLAR OF SMOKE: straight, no wind moves it (Avot 5:5), dark below and gold where the sun has reached it.
 *  · QUEEN HELENA'S LAMP over the Heichal's opening: when the sun reaches it, sparks fly from it (Yoma 37b). Its size and form: המחשה.
 *  No gold on the front. No randomness at run time. */
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const FLOOR = 16, LAMP = new THREE.Vector3(-86.5, 52.2, 0), PYRE = new THREE.Vector3(-29, 26, -3.5), NEAR = 9;
const AZ = 12 * Math.PI / 180;

/* ───────── the marble's veins: one tiling picture, made once (R great veins · G thin ones · B clouds · A grain) ───────── */
let VEIN = null;
function veinTex(S = 512) {
  if (VEIN) return VEIN;
  let s = 20261226; const rnd = () => { s = Math.imul(s ^ (s >>> 15), 1 | s); s = (s + Math.imul(s ^ (s >>> 7), 61 | s)) ^ s; return ((s ^ (s >>> 14)) >>> 0) / 4294967296; };
  const lat = [4, 8, 16, 32, 64, 128].map((p) => { const L = new Float32Array(p * p); for (let i = 0; i < L.length; i++) L[i] = rnd(); return { p, L }; });
  const n = (k, u, v) => { const { p, L } = lat[k]; const x = u * p, y = v * p, xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const m = p - 1, a = xi & m, b = (xi + 1) & m, c = (yi & m) * p, d = ((yi + 1) & m) * p; const t = L[a + c] + (L[b + c] - L[a + c]) * fx, q = L[a + d] + (L[b + d] - L[a + d]) * fx; return t + (q - t) * fy; };
  const D = new Uint8Array(S * S * 4);
  for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) {
    const u = x / S, v = y / S, wx = (n(0, u, v) - 0.5) * 0.34 + (n(2, u + 0.3, v) - 0.5) * 0.07, wy = (n(0, v + 0.5, u) - 0.5) * 0.34 + (n(2, v, u + 0.7) - 0.5) * 0.07;
    const f = (k, a, b) => n(k, u + wx + a, v + wy + b);
    const g = 0.6 * f(0, 0.1, 0.2) + 0.28 * f(1, 0, 0) + 0.12 * f(3, 0, 0), t = 0.55 * f(1, 0.4, 0.1) + 0.3 * f(2, 0, 0) + 0.15 * f(4, 0, 0);
    const r1 = Math.pow(1 - Math.min(1, Math.abs(g - 0.5) * 9), 2.2), r2 = Math.pow(1 - Math.min(1, Math.abs(t - 0.5) * 13), 2);
    D[i] = 255 * r1; D[i + 1] = 255 * r2; D[i + 2] = 255 * Math.min(1, Math.max(0, (g - 0.2) * 1.7)); D[i + 3] = 255 * (0.5 * n(5, u, v) + 0.5 * n(4, u + 0.2, v));
  }
  const tx = new THREE.DataTexture(D, S, S, THREE.RGBAFormat); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.magFilter = THREE.LinearFilter; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.generateMipmaps = true; tx.anisotropy = 8; tx.needsUpdate = true;
  return (VEIN = tx);
}

/* ───────── shared uniforms ───────── */
const U = {
  uVein: { value: null }, uRefl: { value: null }, uReflM: { value: new THREE.Matrix4() }, uReflK: { value: 1 },
  uLamp: { value: LAMP.clone() }, uSpark: { value: 0 }, uDawn: { value: 0 }, uT: { value: 0 },
};
/** a marble that knows where it stands: 'wall' (the front, the steps, the hall) or 'floor' (the slabs, with the mirror) */
function marble(mode, side, steps) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: mode === 'floor' ? 0.24 : 0.36, metalness: 0, envMapIntensity: mode === 'floor' ? 0.25 : 0.8, side: side || THREE.FrontSide });
  if (mode === 'floor') { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -4; }
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vZW; varying vec3 vZN;')
      .replace('#include <project_vertex>', `#include <project_vertex>
  { vec4 zw = vec4(transformed, 1.0); vec3 zn = objectNormal;
  #ifdef USE_INSTANCING
    zw = instanceMatrix * zw; mat3 zi = mat3(instanceMatrix); zn = zi * (zn / vec3(dot(zi[0], zi[0]), dot(zi[1], zi[1]), dot(zi[2], zi[2])));
  #endif
    vZW = (modelMatrix * zw).xyz; vZN = mat3(modelMatrix) * zn; }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vZW; varying vec3 vZN;
uniform sampler2D uVein, uRefl; uniform mat4 uReflM; uniform float uReflK, uSpark, uT, uDawn; uniform vec3 uLamp;
float zh(vec2 p) { p = fract(p * vec2(0.1031, 0.1137)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.31 + p.y * 3.7); }
vec2 zBev; float zRough, zId, zVeinK;`)
      .replace('#include <color_fragment>', '')   // (the courses' old flat tints are the stone's own now)
      .replace('#include <map_fragment>', `
  {
    vec3 an = abs(normalize(vZN)); bool flr = an.y > 0.6;
    vec2 p = flr ? vZW.xz : an.x > 0.6 ? vec2(vZW.z, vZW.y - ${FLOOR.toFixed(1)}) : vec2(vZW.x, vZW.y - ${FLOOR.toFixed(1)});
    vec2 S = ${mode === 'floor' ? 'vec2(9.0, 6.0)' : 'flr ? vec2(1000.0, 7.0) : vec2(12.0, 1.5)'};
    ${mode === 'floor' ? 'vec2 q = p.yx / S;' : 'vec2 q = (flr ? p.xy : p) / S;'}
    ${steps === 'col' ? 'p = vec2((vZW.x + vZW.z) * 0.7, vZW.y); flr = false; q = p / vec2(1000.0, 400.0);' : ''}
    float row = floor(q.y), off = zh(vec2(row, 7.0)); q.x += off; float col = floor(q.x);
    vec2 f = vec2(q.x - col, q.y - row), e = min(f, 1.0 - f) * S; zId = zh(vec2(col, row) + 3.0); float id2 = zh(vec2(row, col) + 91.0);
    vec2 px = max(fwidth(p), vec2(1e-4)); float w = max(px.x, px.y), far = smoothstep(0.25, 1.1, w);
    // every stone its own cut of the mountain
    float a = floor(id2 * 4.0) * 1.5708 + (zId - 0.5) * 0.7; vec2 c = mat2(cos(a), -sin(a), sin(a), cos(a)) * p / ${mode === 'floor' ? '15.0' : '10.0'} + vec2(zId, id2) * 7.0;
    vec4 v = texture2D(uVein, c); vec4 g = texture2D(uVein, p / 2.3);
    vec3 base; float vk = v.r * 0.75 + v.g * 0.35; zVeinK = vk;
    ${mode === 'floor' ? `
    base = mix(vec3(1.0, 0.955, 0.86), vec3(1.0, 0.985, 0.92), zId); base *= 0.97 + 0.06 * v.b; base = mix(base, vec3(0.62, 0.62, 0.62), vk * 0.42);
    base = mix(base, vec3(0.80, 0.82, 0.83), step(0.88, id2) * 0.3);` : `
    // the waves of the sea ("אפיק שפה ועייל שפה"): a white course comes out, a paler-blue one goes in (27.12: a breath of blue in a white
    // House, not stripes: the owner, "לא משנים את מה שהורדוס בנה"); and over the whole wall a slow swell of
    // deeper and paler water, soft from stone to stone
    float cx = p.x, cy = p.y; if (flr) { cx = p.y; cy = p.x * 0.3; }
    float sw = 0.5 + 0.5 * sin(cy * 0.21 + 1.25 * sin(cx * 0.075 + 0.6) + 0.55 * sin(cx * 0.19 - cy * 0.06) + (texture2D(uVein, vec2(cx, cy) / 95.0).b - 0.5) * 2.4);
    float inn = ${steps ? '0.0' : 'flr ? 0.0 : 1.0 - mod(row, 2.0)'}; ${steps ? 'sw *= 0.2;' : ''} sw = clamp(sw + (zId - 0.5) * 0.12, 0.0, 1.0);
    vec3 white = mix(vec3(0.90, 0.88, 0.84), vec3(0.97, 0.955, 0.93), id2), pale = vec3(0.86, 0.88, 0.89), blue = mix(vec3(0.66, 0.74, 0.81), vec3(0.74, 0.80, 0.85), id2);
    // on the blue stones the veins run along the course like foam
    float foam = texture2D(uVein, vec2(cx / 17.0 + 0.12 * zId, cy / 6.0 + 0.1 * id2)).r; float b2 = inn * smoothstep(0.1, 0.75, sw);
    base = mix(white, mix(pale, blue, smoothstep(0.15, 0.8, sw)), inn); base = mix(base, vec3(0.82, 0.86, 0.89), (1.0 - inn) * smoothstep(0.62, 1.0, sw) * 0.35);
    base *= ${steps ? '0.92' : '0.88'} + 0.13 * v.b; base = mix(base, vec3(0.86, 0.92, 0.95), inn * foam * 0.75);
    if (uDawn > 0.001 && vZW.x < -77.5 && abs(vZW.z) < 60.0 && !flr) base *= vec3(0.40, 0.44, 0.52);   // (deep in the Ulam: the lamp hangs before the dark)
    base = mix(base, mix(vec3(0.55, 0.60, 0.66), vec3(0.93, 0.95, 0.96), b2), vk * mix(0.42, 0.35, b2));`}
    base *= 0.96 + 0.08 * g.a;
    ${steps === 'sid' ? `{ // lime laid on with a cloth: soft strokes, thin places, soot under the fire, the foot worn
      vec4 l1 = texture2D(uVein, vec2(p.x * 0.055, p.y * 0.13)), l2 = texture2D(uVein, vec2(p.x * 0.21 + p.y * 0.05, p.y * 0.5)); float so = smoothstep(21.5, 26.5, vZW.y);
      base = vec3(0.95, 0.925, 0.875) * (0.80 + 0.17 * l1.b + 0.13 * l2.b) * (1.0 - 0.10 * l1.r) * (0.97 + 0.05 * g.a); base = mix(base, vec3(0.40, 0.33, 0.28), so * (0.12 + 0.4 * l1.b * l2.b)); base *= 1.0 - 0.18 * smoothstep(18.5, 16.0, vZW.y) * (0.5 + l2.b); }` : ''}
    // the joint, and the lip that catches the light
    float jw = ${mode === 'floor' ? '0.055' : '0.05'}, jn = min(e.x, e.y), j = (1.0 - smoothstep(jw, jw + max(w, 0.03), jn)) * (1.0 - 0.75 * far);
    ${steps === 'sid' ? 'e = vec2(9.0);' : `base *= 1.0 - ${mode === 'floor' ? '0.5' : '0.2'} * j;`}
    ${mode === 'floor' || steps ? '' : `if (!flr) { float sh = inn * smoothstep(0.7, 1.0, f.y) * 0.2 + inn * smoothstep(0.12, 0.0, f.y) * 0.08; base *= 1.0 - sh * (1.0 - 0.45 * far); base *= 1.0 + (1.0 - inn) * (smoothstep(0.86, 0.97, f.y) * 0.1 - smoothstep(0.14, 0.0, f.y) * 0.14) * (1.0 - far); }`}
    ${steps === 'col' ? 'e = vec2(9.0);' : ''}
    vec2 bv = (1.0 - smoothstep(vec2(0.0), vec2(0.2), e)) * sign(f - 0.5) * (1.0 - far); if (flr) bv *= 0.5; zBev = bv;
    zRough = v.b * 0.12 + g.a * 0.1 - 0.08;
    diffuseColor.rgb *= base;
  }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp(roughnessFactor + zRough + 0.12 * zVeinK, 0.06, 1.0);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  { vec3 wn = normalize(vZN), aw = abs(wn); vec2 jt = (vec2(zId, zh(vec2(zId * 97.0, 5.0))) - 0.5) * ${mode === 'floor' ? '0.012' : '0.05'};
    vec2 b = zBev * ${mode === 'floor' ? '0.12' : '0.42'} + jt;
    ${mode === 'floor' ? 'wn += vec3(b.y + 0.34, 0.0, b.x + 0.07);' : 'if (aw.y > 0.6) wn += vec3(b.x, 0.0, b.y); else if (aw.x > 0.6) wn += vec3(0.0, b.y, b.x); else wn += vec3(b.x, b.y, 0.0);'}
    normal = normalize((viewMatrix * vec4(normalize(wn), 0.0)).xyz) * (gl_FrontFacing ? 1.0 : -1.0); }`)
      .replace('#include <opaque_fragment>', `
  { // the lit front gives its light back to the court: warm, strongest before the steps
    { float bn = max(0.0, dot(normalize(vZN), normalize(vec3(-78.0, 70.0, 0.0) - vZW))); outgoingLight += diffuseColor.rgb * vec3(1.0, 0.80, 0.56) * (0.10 + 0.5 * uDawn) * bn * smoothstep(170.0, 20.0, length(vZW - vec3(-78.0, 40.0, 0.0))) * ${mode === 'floor' ? '0.85' : '0.35'}; }
    // the lamp's sparks: flecks of the sun thrown round the hall and over the floor, turning slowly
    if (uSpark > 0.001) { vec3 d = vZW - uLamp; float L = length(d); d /= L; float a = atan(d.z, d.x) + uT * 0.05, h = asin(clamp(d.y, -1.0, 1.0));
      vec2 q = vec2(a * 15.0, h * 17.0 + uT * 0.12), c = floor(q), f = fract(q) - 0.5; float r = zh(c + 11.0), tw = 0.55 + 0.45 * sin(uT * (1.5 + 3.0 * r) + r * 40.0);
      vec2 o = (vec2(zh(c + 1.7), zh(c + 5.1)) - 0.5) * 0.55; float s = smoothstep(0.17, 0.03, length((f - o) * vec2(1.0, 0.55))) * step(0.52, r) * tw;
      float face = max(0.15, dot(normalize(vZN), -d)); outgoingLight += vec3(1.0, 0.74, 0.34) * s * uSpark * face * 3.4 * smoothstep(105.0, 12.0, L); }
    ${mode === 'floor' ? `
    { // where the sun does come through the ridge's trees it lies on the white floor in long gold streaks (only where its light truly falls)
      vec3 dd = reflectedLight.directDiffuse; float ac = dot(vZW.xz, vec2(${Math.sin(AZ).toFixed(4)}, ${Math.cos(AZ).toFixed(4)})), al = dot(vZW.xz, vec2(${Math.cos(AZ).toFixed(4)}, ${(-Math.sin(AZ)).toFixed(4)}));
      float st = texture2D(uVein, vec2(ac / 46.0, al / 900.0 + 0.31)).b * 0.6 + texture2D(uVein, vec2(ac / 17.0 + 0.4, al / 700.0)).b * 0.4; outgoingLight += dd * vec3(1.0, 0.86, 0.60) * (0.25 + 2.2 * smoothstep(0.42, 0.62, st)) * (0.35 + 0.65 * uDawn); }
    if (uSpark > 0.001) { // the lamp on the polished floor: its own long glint toward the eye, and the gold streaks it throws over the court to the child's feet
      vec2 lz = uLamp.xz - cameraPosition.xz, dz = vZW.xz - cameraPosition.xz; float LL = length(lz); lz /= LL; float al = dot(dz, lz), la = abs(dz.x * lz.y - dz.y * lz.x) + 1.2 * (texture2D(uVein, vZW.xz / 7.0).b - 0.5);
      float gl = exp(-pow(la / (0.5 + 0.030 * al), 2.0)) * smoothstep(4.0, 16.0, al) * smoothstep(LL - 20.0, LL - 45.0, al);
      vec2 f2 = vZW.xz - uLamp.xz; float an2 = atan(f2.y, f2.x), r2 = length(f2), k2 = texture2D(uVein, vec2(an2 * 1.9 + 0.13, 0.37)).b * 0.55 + texture2D(uVein, vec2(an2 * 5.3, 0.71)).b * 0.45;
      float ry = smoothstep(0.50, 0.66, k2) * smoothstep(28.0, 36.0, r2) * smoothstep(92.0, 50.0, r2); outgoingLight += vec3(1.0, 0.66, 0.26) * uSpark * (1.7 * gl + 1.3 * ry) * (0.8 + 0.2 * sin(uT * 1.7 + an2 * 9.0)); }
    vec4 rp = uReflM * vec4(vZW, 1.0); vec2 ru = rp.xy / rp.w; vec3 V = normalize(cameraPosition - vZW); float D = length(cameraPosition - vZW);
    ru += zBev.yx * vec2(0.05, 0.03) * uReflK + (texture2D(uVein, vZW.xz / 3.1).ag - 0.45) * 0.0035;
    float fr = 0.36 + 0.54 * pow(1.0 - clamp(V.y, 0.0, 1.0), 3.0); fr *= 1.0 - 0.35 * zVeinK;
    vec3 rc = (textureLod(uRefl, ru, 0.0).rgb * 0.78 + textureLod(uRefl, ru + vec2(0.0, 0.004), 2.2).rgb * 0.22); if (!(rc.r + rc.g + rc.b < 1000.0)) { rc = textureLod(uRefl, ru + vec2(0.0, 0.03), 0.0).rgb; if (!(rc.r + rc.g + rc.b < 1000.0)) rc = vec3(0.55, 0.5, 0.45); } rc = clamp(rc, vec3(0.0), vec3(6.0));
    { float rl = dot(rc, vec3(0.33)); rc = mix(vec3(rl) * vec3(1.10, 1.0, 0.86), rc, 0.62); }
    { float rk = clamp(fr, 0.0, 0.86) * uReflK; outgoingLight = outgoingLight * (1.0 - 0.6 * rk) + rc * vec3(1.06, 1.02, 0.95) * rk;
      outgoingLight = mix(outgoingLight, vec3(dot(outgoingLight, vec3(0.3, 0.55, 0.15))) * vec3(1.10, 1.02, 0.90), 0.55) * 1.08; }   // (white as milk, not the sky's lilac)` : ''}
  }
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'zricha-' + mode + (steps || '');
  return m;
}

/** the finished front's own marble at every hour of the day (h136/world.js), the same stones as at sunrise */
const DAY = {}; export function frontMarble(k) { const n = k || 'wall'; if (!DAY[n]) { U.uVein.value = veinTex(); const m = DAY[n] = marble('wall', null, k); m.color.set(k ? '#FFF8EC' : '#F6E9D5'); m.envMapIntensity = k ? 0.8 : 0.5; m.name = 'chazit-' + n; } return DAY[n]; }

/* ───────── the rays and the pillar of smoke: marched through the sun's shadow map ───────── */
const FS_RAYS = /* glsl */`
precision highp float; precision highp sampler2DShadow;
varying vec2 vUv; uniform sampler2D tDepth, uVein; uniform sampler2DShadow tSh; uniform mat4 uInv, uShM; uniform vec3 uCam, uSun, uSunC, uSky, uPyre; uniform float uT, uK, uSmoke, uFrame; uniform vec2 uRes;
float lit(vec3 p) { vec4 s = uShM * vec4(p, 1.0); vec3 c = s.xyz / s.w; if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0) return 1.0; return texture(tSh, vec3(c.xy, c.z - 0.0004)); }
void main() {
  float z = texture2D(tDepth, vUv).x; vec4 w = uInv * vec4(vUv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0); vec3 P = w.xyz / w.w, d = P - uCam; float L = length(d); d /= L;
  float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))) + uFrame * 0.618);
  float M = min(L, 190.0), ph = 0.34 + 0.5 * pow(max(dot(d, uSun), 0.0), 6.0) + 0.42 * pow(max(-dot(d, uSun), 0.0), 3.0);
  vec3 sum = vec3(0.0); float st = M / float(STEPS), a = 0.0;
  for (int i = 0; i < STEPS; i++) { float t = (float(i) + n) * st; vec3 p = uCam + d * t; if (p.y > 118.0) break;
    float den = 0.0078 * exp(-max(p.y - 18.0, 0.0) / 46.0) * (0.55 + 0.9 * texture2D(uVein, p.xz * 0.006 + vec2(p.y * 0.004 - uT * 0.004, uT * 0.003)).b);
    float s = lit(p); sum += (uSunC * s * ph * 1.35 + uSky * 0.05) * den * st; a += den * st * 0.2; }
  sum *= uK; a = clamp(a * uK, 0.0, 0.4);
  // the pillar: the ray's nearest way to its axis
  vec2 o = uCam.xz - uPyre.xz, dd = d.xz; float dl = dot(dd, dd), tc = -dot(o, dd) / max(dl, 1e-5);
  if (uSmoke > 0.0 && tc > 0.0) { float y = uCam.y + d.y * tc, R = 0.75 + max(y - uPyre.y, 0.0) * 0.03, h = length(o + dd * tc);
    if (h < R * 1.5 && y > uPyre.y - 2.0 && y < 190.0) { float hl = sqrt(max(R * R * 2.25 - h * h, 0.0)) / sqrt(max(dl, 1e-4)); float s2 = 2.0 * hl / 6.0;
      for (int i = 0; i < 6; i++) { float t = tc - hl + (float(i) + n) * s2; if (t > L) break; vec3 p = uCam + d * t; float r2 = length(p.xz - uPyre.xz), Y = p.y - uPyre.y; if (Y < 0.0) continue;
        float ang = atan(p.z - uPyre.z, p.x - uPyre.x); vec2 q = vec2(ang * 0.159 + 0.1 * sin(Y * 0.07), Y * 0.022 - uT * 0.055);
        float nz = texture2D(uVein, q).b * 0.6 + texture2D(uVein, q * vec2(2.0, 2.3) + 0.37).b * 0.4; float ed = 1.0 - smoothstep(0.0, 1.35, r2 / R + (0.5 - nz) * 1.3); ed *= ed;
        float den = ed * (0.42 + 0.8 * nz) * smoothstep(0.0, 3.0, Y) * (1.0 - smoothstep(60.0, 175.0, Y)) * uSmoke * 1.15 / (0.6 + R * 0.55); float al = 1.0 - exp(-den * s2);
        vec3 side = vec3((p.xz - uPyre.xz) / max(r2, 0.01), 0.0).xzy; float wr = 0.55 + 0.45 * dot(side, normalize(vec3(uSun.x, 0.0, uSun.z)));
        vec3 c = uSky * 0.85 + vec3(0.16, 0.13, 0.12) + uSunC * (0.4 + 0.6 * lit(p + uSun * 0.5)) * wr * 0.42 + vec3(1.0, 0.36, 0.1) * exp(-Y * 0.35) * 1.4;
        sum += c * al * (1.0 - a); a += al * (1.0 - a); } } }
  gl_FragColor = vec4(sum, a);
}`;
const VQ = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
class RaysPass extends Pass {
  constructor(o) {
    super(); this.o = o; this.needsSwap = true; this.fr = 0;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    this.m1 = new THREE.ShaderMaterial({ vertexShader: VQ, fragmentShader: FS_RAYS, defines: { STEPS: o.phone ? 14 : 24 }, depthTest: false, depthWrite: false, uniforms: { tDepth: { value: null }, tSh: { value: null }, uVein: U.uVein, uInv: { value: new THREE.Matrix4() }, uShM: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uSunC: { value: new THREE.Color() }, uSky: { value: new THREE.Color() }, uPyre: { value: PYRE }, uT: U.uT, uK: { value: 1 }, uSmoke: { value: 1 }, uFrame: { value: 0 }, uRes: { value: new THREE.Vector2() } } });
    this.m2 = new THREE.ShaderMaterial({ vertexShader: VQ, depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tR: { value: this.rt.texture }, uPx: { value: new THREE.Vector2() } }, fragmentShader: `varying vec2 vUv; uniform sampler2D tC, tR; uniform vec2 uPx;
      void main(){ vec4 s = vec4(0.0); float W = 0.0; for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) { float w = 1.0 / (1.0 + float(x * x + y * y) * 0.35); s += texture2D(tR, vUv + vec2(float(x), float(y)) * uPx) * w; W += w; } s /= W; vec4 c = texture2D(tC, vUv); gl_FragColor = vec4(c.rgb * (1.0 - s.a) + s.rgb, c.a); }` });
    this.q = new FullScreenQuad(this.m1);
  }
  level(n) { this.lv = n; this.m1.defines.STEPS = [0, 12, 9, 7][n]; this.m1.needsUpdate = true; this.setSize(this.w0, this.h0); }
  setSize(w, h) { this.w0 = w; this.h0 = h; const k = [this.o.phone ? 0.34 : 0.42, 0.28, 0.22, 0.18][this.lv || 0]; this.rt.setSize(Math.max(4, Math.round(w * k)), Math.max(4, Math.round(h * k))); this.m2.uniforms.uPx.value.set(1 / this.rt.width, 1 / this.rt.height); }
  render(r, wb, rb) {
    const { sun, camera } = this.o, sm = sun.shadow.map, u = this.m1.uniforms; if (!rb.depthTexture || !sm || !sm.depthTexture) { this.m2.uniforms.uPx.value.set(0, 0); }
    u.tDepth.value = rb.depthTexture; u.tSh.value = sm && sm.depthTexture; u.uShM.value.copy(sun.shadow.matrix); u.uInv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); u.uCam.value.setFromMatrixPosition(camera.matrixWorld);
    u.uFrame.value = this.o.still ? 0 : (this.fr = (this.fr + 1) % 8); this.q.material = this.m1; r.setRenderTarget(this.rt); this.q.render(r);
    this.m2.uniforms.tC.value = rb.texture; this.q.material = this.m2; r.setRenderTarget(this.renderToScreen ? null : wb); this.q.render(r);
  }
  dispose() { this.rt.dispose(); this.m1.dispose(); this.m2.dispose(); this.q.dispose(); }
}

/* ───────── Queen Helena's lamp and its sparks ───────── */
const starTex = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.globalCompositeOperation = 'lighter';
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,246,220,1)'); r.addColorStop(0.07, 'rgba(255,220,140,.8)'); r.addColorStop(0.25, 'rgba(255,170,70,.16)'); r.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 8; k++) { g.save(); g.translate(128, 128); g.rotate(k * Math.PI / 4 + 0.13); const L = k % 2 ? 62 : 126, q = g.createLinearGradient(0, 0, L, 0); q.addColorStop(0, 'rgba(255,238,190,.95)'); q.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, -2.6); g.lineTo(L, 0); g.lineTo(0, 2.6); g.fill(); g.restore(); }
  t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();
function helena() {
  const g = new THREE.Group(); g.name = 'zricha-nivreshet'; g.position.copy(LAMP);
  const gold = new THREE.MeshStandardMaterial({ color: '#F0B840', metalness: 1, roughness: 0.2, envMapIntensity: 1.6, emissive: '#5A3206', emissiveIntensity: 0.5, side: THREE.DoubleSide });
  const lathe = (P, n = 48) => new THREE.Mesh(new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), n), gold), add = (m) => { m.castShadow = true; g.add(m); return m; };
  add(lathe([[0, -2.5], [0.35, -2.35], [0.5, -1.9], [0.25, -1.6], [0.9, -1.35], [2.1, -0.75], [2.9, 0.05], [3.15, 0.75], [3.4, 0.82], [3.35, 0.95], [3.0, 0.95], [2.75, 0.2], [1.9, -0.5], [0.7, -1.0], [0, -1.05]]));
  add(lathe([[0.2, 0], [0.55, 0.5], [0.3, 1.2], [0.75, 1.9], [0.3, 2.6], [0.45, 3.4], [0.12, 4.2], [0.12, 9]]));
  add(lathe([[1.5, 2.55], [1.72, 2.7], [1.5, 2.85], [1.38, 2.7], [1.5, 2.55]]));
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, c = lathe([[0, -0.3], [0.34, -0.12], [0.46, 0.2], [0.38, 0.22], [0.25, 0]], 14); c.position.set(Math.cos(a) * 3.35, 1.15, Math.sin(a) * 3.35); g.add(c);
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 6), gold); if (k % 3 === 0) { const p0 = new THREE.Vector3(Math.cos(a) * 3.2, 0.9, Math.sin(a) * 3.2), p1 = new THREE.Vector3(0, 6.2, 0); ch.position.copy(p0).lerp(p1, 0.5); ch.scale.y = p0.distanceTo(p1); ch.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p1.clone().sub(p0).normalize()); g.add(ch); }
    if (k % 2 === 0) { const dr = lathe([[0, -0.9], [0.13, -0.6], [0, 0]], 8); dr.position.set(Math.cos(a) * 2.9, -0.25, Math.sin(a) * 2.9); g.add(dr); } }
  const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex(), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); star.position.set(3.2, 0.6, 0.4); star.renderOrder = 30; g.add(star);
  // the sparks that fly: fixed directions, out of the opening toward the court
  const N = 220, P = new Float32Array(N * 3), D = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const a = (i * 0.61803) % 1, b = (i * 0.41421) % 1, th = (a - 0.5) * 2.5, el = (b - 0.42) * 1.5; D.set([Math.cos(th) * Math.cos(el), Math.sin(el), Math.sin(th) * Math.cos(el), (i * 0.7548) % 1], i * 4); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(P, 3)); sg.setAttribute('aD', new THREE.BufferAttribute(D, 4));
  const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, uK: U.uSpark, uS: { value: 400 }, tS: { value: starTex() } },
    vertexShader: 'attribute vec4 aD; uniform float uT, uK, uS; varying float vA; void main(){ float u = fract(uT * (0.10 + 0.09 * aD.w) + aD.w * 7.0); vec3 p = aD.xyz * (3.0 + 46.0 * u); p.y -= 7.0 * u * u; vA = uK * smoothstep(0.0, 0.08, u) * (1.0 - u) * (0.55 + 0.45 * sin(uT * 9.0 + aD.w * 60.0)); vec4 m = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * m; gl_PointSize = uS * (0.5 + 0.9 * aD.w) / -m.z; }',
    fragmentShader: 'uniform sampler2D tS; varying float vA; void main(){ vec4 c = texture2D(tS, gl_PointCoord); gl_FragColor = vec4(c.rgb * c.a * vA * 2.6, 1.0); }' });
  const pts = new THREE.Points(sg, sm); pts.frustumCulled = false; g.add(pts);
  // the lamp throws the sun down into the court: a few narrow rays, seen only when it burns with it
  const bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: U.uSpark, uT: U.uT }, vertexShader: 'varying vec2 vUv; varying vec3 vN, vV; void main(){ vUv = uv; vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }', fragmentShader: 'varying vec2 vUv; varying vec3 vN, vV; uniform float uK, uT; void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(vec3(1.0, 0.62, 0.20) * f * uK * (0.55 + 0.45 * vUv.y) * 1.15 * (0.85 + 0.15 * sin(uT * 2.0 + vUv.y * 5.0)), 1.0); }' });
  for (const [x, z, r0] of [[36.6, -35.9, 3.6], [36.6, -35.9, 1.7], [36.6, -35.9, 0.8]]) { const e = new THREE.Vector3(x, -36.1, z), l = e.length(), c = new THREE.Mesh(new THREE.CylinderGeometry(0.15, r0, l, 20, 1, true), bm); c.position.copy(e).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), e.normalize()); c.userData.noMirror = true; c.frustumCulled = false; g.add(c); (g.userData.beams || (g.userData.beams = [])).push(c); }
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(24, 17).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: starTex(), color: '#FFC46A', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); p.position.set(36.8, -36.05, -36); p.rotation.z = -0.28; p.userData.noMirror = true; g.add(p); g.userData.pool = p; }
  const beams = g.userData.beams, pool = g.userData.pool, li = new THREE.PointLight('#FFC060', 0, 90, 1.3); li.position.set(6, 0, 0); g.add(li);
  g.userData = { star, li, pts, beams, pool };
  return g;
}

/** the great fire of the altar: tongues of flame on a sheet that turns to the eye (the old one's round sprites stood as a hard disc in a low view) */
function fire() {
  const g = new THREE.Group(); g.position.set(PYRE.x, PYRE.y - 0.4, PYRE.z); g.name = 'zricha-esh';
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uVein: U.uVein, uT: U.uT }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; vec4 o = modelViewMatrix * vec4(0.0, position.y, 0.0, 1.0); o.x += position.x; o.z += 1.5; gl_Position = projectionMatrix * o; }',
    fragmentShader: `varying vec2 vUv; uniform sampler2D uVein; uniform float uT; void main(){ vec2 p = vec2((vUv.x - 0.5) * 2.0, vUv.y); float n = texture2D(uVein, vec2(p.x * 0.22 + 0.3, p.y * 0.2 - uT * 0.34)).b * 0.6 + texture2D(uVein, vec2(p.x * 0.5, p.y * 0.42 - uT * 0.62)).b * 0.4;
      float t = 0.5 + 0.5 * sin(p.x * 11.0 + sin(uT * 2.1) * 1.4 + n * 4.0), h = p.y + abs(p.x) * abs(p.x) * 0.75 + (0.55 - n) * (0.35 + 1.1 * p.y) - 0.13 * t; float a = smoothstep(0.72, 0.2, h) * smoothstep(1.0, 0.72, abs(p.x)) * smoothstep(0.0, 0.04, p.y) * smoothstep(1.0, 0.7, p.y), c = smoothstep(0.42, -0.1, h);
      gl_FragColor = vec4(mix(vec3(1.0, 0.16, 0.02), mix(vec3(1.0, 0.45, 0.07), vec3(1.0, 0.86, 0.5), c * c), a) * a * (1.2 + 2.8 * c), 1.0); }` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(14, 17, 1, 8).translate(0, 8.5, 0), m); q.frustumCulled = false; g.add(q); const l = new THREE.PointLight('#FF7A28', 170, 60, 1.6); l.position.set(0, 4, 0); g.add(l); g.userData.l = l; return g;
}

/** the ridge of the Mount of Olives with its trees, seen only by the sun: it holds the morning back and lets it down the front */
function ridge() {
  const s = new THREE.Shape(), W = 190; s.moveTo(-W, -190); s.lineTo(-W, 0); let z = -W, k = 0;
  while (z < W) { const r = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); }, gap = 5 + 13 * r(k), base = 1.8 * Math.sin(z * 0.045) + 0.9 * Math.sin(z * 0.13);
    s.lineTo(z + gap, base); const tw = 1.6 + 3.6 * r(k + 40), th = (r(k + 80) > 0.55 ? 8 + 6 * r(k + 9) : 3 + 3 * r(k + 9)); const x0 = z + gap;
    s.quadraticCurveTo(x0 + tw * 0.1, base + th * 0.8, x0 + tw * 0.5, base + th); s.quadraticCurveTo(x0 + tw * 0.95, base + th * 0.75, x0 + tw, base); z = x0 + tw; k++; }
  s.lineTo(W, -190); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 5), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
  m.rotation.y = Math.PI / 2; m.castShadow = true; m.frustumCulled = false; m.name = 'zricha-ridge';
  // one gap in the ridge, kept straight between the sun and Nikanor's gate: the first ray of the day comes in through it
  const u = { uGap: { value: new THREE.Vector3() } }; m.userData.gap = u.uGap.value; const dm = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  dm.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, u); sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying vec3 vRW;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n  vRW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying vec3 vRW; uniform vec3 uGap;\nvoid main() {\n  if (abs(vRW.z - uGap.z) < 7.5 && abs(vRW.y - uGap.y) < 12.0) discard;'); };
  m.customDepthMaterial = dm; return m;
}

export function createZricha(E) {
  const life = E.life; const { renderer, scene, camera, sun, hemi, sky, setTime, getTime } = E, phone = !!E.phone;
  const cA = new THREE.Color('#FFC27C'); const S = { on: false, dawn: 0, spark: 0, rays: 1, smoke: 1 }; let G = null, keep = null, pass = null, mrt = null, mraw = null, clean = null, mcam = null, scan = 0, pre0 = 0; const swapped = [], cast = [], mute = []; let fr = 0, lvl = 0, slow = 0, seen = 0;
  const v = new THREE.Vector3(), v2 = new THREE.Vector3(), mM = new THREE.Matrix4(), pl = new THREE.Plane(), v4 = new THREE.Vector4(), q4 = new THREE.Vector4(), box = new THREE.Box3(), HERE = new THREE.Box3(new THREE.Vector3(-190, 4, -86), new THREE.Vector3(30, 130, 86)), sp = new THREE.Sphere();
  const tight = (o) => { if (!o.isMesh || !o.geometry) return false; if (o.isInstancedMesh || o.isSkinnedMesh) { if (o.isInstancedMesh && /^(davar|bayit|city|animal|pens|stage-har)/.test(o.name || '')) return false; let q = o; while (q) { if (/^(stage-har|stage-nashim|stage-gates|h131-pit|pens|city)/.test(q.name || '')) return false; q = q.parent; } if (o.isSkinnedMesh) { v.setFromMatrixPosition(o.matrixWorld); return HERE.containsPoint(v); } if (!o.boundingBox) o.computeBoundingBox(); box.copy(o.boundingBox).applyMatrix4(o.matrixWorld); return HERE.intersectsBox(box); }
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (!HERE.intersectsBox(box)) return false; box.getSize(v); return v.x < 700; };
  /** the little things (a nail, a leaf, a cup) neither stand in the floor nor throw a shade of their own while it lasts: a phone's work */
  const small = (o) => { if (o.isSkinnedMesh || o.isInstancedMesh || !o.geometry.boundingBox) return false; box.getSize(v); if (Math.max(v.x, v.y, v.z) > 1.7) return false; let q = o; while (q) { if (q === G || q.name === 'knisa') return false; q = q.parent; } if (o.castShadow) { o.castShadow = false; mute.push(o); } return true; };
  /** what the floor mirrors: the near world (its own layer) */
  function tag() { scene.traverse((o) => { if (o.isLight) { o.layers.enable(NEAR); return; } if (o.isSkinnedMesh && !o.castShadow && tight(o)) { o.castShadow = true; cast.push(o); } if (o.isMesh && !o.userData.noMirror) { if (tight(o) && !small(o)) o.layers.enable(NEAR); else o.layers.disable(NEAR); } }); sky.dome.layers.enable(NEAR); G.traverse((o) => { if (o.isSprite || o.isPoints) o.layers.enable(NEAR); }); for (const f of G.userData.floors) f.layers.disable(NEAR); }
  function dress() {
    const Mw = marble('wall'), Ms = marble('wall', null, true), g0 = scene.getObjectByName('h136-site'); G.userData.mw = Mw;
    const put = (o) => { swapped.push([o, o.material]); o.material = /^h136-(step|hallfloor)$/.test(o.name) ? Ms : Mw; };
    const Msid = marble('wall', null, 'sid'); Msid.roughness = 0.85; scene.traverse((o) => { if (!o.isMesh || !/^h13[2-4]-(block|drawn|upper|horn-done|horn-top)$/.test(o.name) || !o.material || !o.material.isMeshStandardMaterial) return; const c = o.material.color; if (!(c.r > 0.3 && c.r < c.b * 1.9)) return;
const m = Msid; swapped.push([o, o.material]); o.material = m; });   // (Middot 3:4: whitened with lime)
    // the four columns, the beam over them and the crown: white marble of long veins
    const cr = scene.getObjectByName('kodesh:chazit'), Mc = marble('wall', null, 'col'); if (cr) cr.traverse((o) => { if (o.isMesh && o.material && !(o.material.metalness > 0.2)) { swapped.push([o, o.material]); o.material = Mc; } });
    if (g0) g0.traverse((o) => { if (o.isMesh && (/^h136-(front|over|step|wing|hallfloor|course)$/.test(o.name) || (o.material && o.material.color && o.material.type === 'MeshStandardMaterial' && !o.material.map && o.material.metalness === 0 && ['e2d9c5', 'ede6d6'].includes(o.material.color.getHexString())))) put(o); });
  }
  function build() {
    U.uVein.value = veinTex(); G = new THREE.Group(); G.name = 'zricha';
    const Mf = marble('floor'), fl = (x0, x1, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 135).rotateX(-Math.PI / 2), Mf); m.position.set((x0 + x1) / 2, y, 0); m.receiveShadow = true; m.name = 'zricha-floor'; G.add(m); return m; };
    G.userData.floors = [fl(-187, -11, FLOOR + 0.012), fl(-8, 0, 13.512)];
    { // the rings of the slaughter place (Middot 3:5), four and four in six rows: polished iron over the thin old ones
      const rg = new THREE.InstancedMesh(new THREE.TorusGeometry(0.62, 0.085, 12, 40).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#C9A27A', metalness: 1, roughness: 0.34, envMapIntensity: 1.2, emissive: '#2E1C0C', emissiveIntensity: 0.5 }), 24), q = new THREE.Matrix4(); let i = 0;
      for (let k = 0; k < 6; k++) for (const x of [-47, -41, -35, -29]) rg.setMatrixAt(i++, q.makeRotationX(0.09).setPosition(x, 16.14, -29.5 - 4 * k)); rg.castShadow = rg.receiveShadow = true; rg.frustumCulled = false; rg.name = 'zricha-rings'; G.add(rg); }
    G.userData.lamp = helena(); G.add(G.userData.lamp); G.userData.esh = fire(); G.add(G.userData.esh); G.userData.ridge = ridge(); G.add(G.userData.ridge);
  }
  function size() { const w = Math.max(64, Math.round(innerWidth * renderer.getPixelRatio() * [phone ? 0.55 : 0.75, 0.5, 0.4, 0.3][lvl])), h = Math.max(64, Math.round(innerHeight * renderer.getPixelRatio() * [phone ? 0.55 : 0.75, 0.5, 0.4, 0.3][lvl]));
    if (!mrt) { mraw = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); mrt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
      // (a broken number in one point of the mirror spread through its smaller copies into a grey square on the floor: cleaned first)
      clean = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: mraw.texture } }, vertexShader: VQ, fragmentShader: 'uniform sampler2D t; varying vec2 vUv; bool bad(vec3 c){ return any(isnan(c)) || any(isinf(c)) || !(c.r + c.g + c.b < 4000.0); } void main(){ ivec2 S = textureSize(t, 0), p = ivec2(gl_FragCoord.xy); vec3 c = texelFetch(t, p, 0).rgb; for (int r = 1; r < 9 && bad(c); r++) for (int k = 0; k < 4 && bad(c); k++) { ivec2 o = k == 0 ? ivec2(r, 0) : k == 1 ? ivec2(-r, 0) : k == 2 ? ivec2(0, r) : ivec2(0, -r); c = texelFetch(t, clamp(p + o, ivec2(0), S - 1), 0).rgb; } if (bad(c)) c = vec3(0.6, 0.56, 0.5); gl_FragColor = vec4(clamp(c, 0.0, 12.0), 1.0); }' })); mcam = new THREE.PerspectiveCamera(); mcam.layers.set(NEAR); U.uRefl.value = mrt.texture; } else if (mrt.width !== w || mrt.height !== h) { mrt.setSize(w, h); mraw.setSize(w, h); } }
  /** the near world seen from under the floor */
  function mirror() {
    if (camera.position.y <= FLOOR + 0.2) { U.uReflK.value = 0; return; } U.uReflK.value = 1; size(); camera.updateMatrixWorld();
    const n = v2.set(0, 1, 0); mcam.position.setFromMatrixPosition(camera.matrixWorld); mcam.position.y = 2 * FLOOR - mcam.position.y;
    v.set(0, 0, -1).applyQuaternion(camera.quaternion); v.y *= -1; v.add(mcam.position); mcam.up.set(0, 1, 0).applyQuaternion(camera.quaternion); mcam.up.y *= -1; mcam.up.negate(); mcam.lookAt(v);
    mcam.near = camera.near; mcam.far = camera.far; mcam.updateMatrixWorld(); mcam.projectionMatrix.copy(camera.projectionMatrix);
    U.uReflM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(n, v.set(0, FLOOR - 0.02, 0)).applyMatrix4(mcam.matrixWorldInverse); v4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const p = mcam.projectionMatrix.elements;
    q4.set((Math.sign(v4.x) + p[8]) / p[0], (Math.sign(v4.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]); v4.multiplyScalar(2 / v4.dot(q4)); p[2] = v4.x; p[6] = v4.y; p[10] = v4.z + 1; p[14] = v4.w; mcam.projectionMatrixInverse.copy(mcam.projectionMatrix).invert();
    const T0 = renderer.getRenderTarget(), a = renderer.shadowMap.autoUpdate, nu = renderer.shadowMap.needsUpdate, dp = sky.dome.position.clone(); renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; sky.dome.position.copy(mcam.position); sky.dome.updateMatrixWorld();
    U.uRefl.value = null; renderer.setRenderTarget(mraw); renderer.clear(); try { renderer.render(scene, mcam); renderer.setRenderTarget(mrt); clean.render(renderer); } finally { renderer.setRenderTarget(T0); renderer.shadowMap.autoUpdate = a; renderer.shadowMap.needsUpdate = nu; sky.dome.position.copy(dp); sky.dome.updateMatrixWorld(); U.uRefl.value = mrt.texture; }
  }
  /** the sun at `dawn`: the ridge's edge comes down over the front, the light warms and grows */
  function light() {
    const k = S.dawn, el = (5.2 + 4.6 * k) * Math.PI / 180, dir = v.set(Math.cos(el) * Math.cos(AZ), Math.sin(el), Math.cos(el) * Math.sin(AZ));
    sun.target.position.set(-52, 58, 0); sun.target.updateMatrixWorld(); sun.position.copy(sun.target.position).addScaledVector(dir, 900); sun.updateMatrixWorld();
    const c = sun.shadow.camera; if (c.right !== 98) { c.left = -98; c.right = 98; c.top = 72; c.bottom = -62; c.near = 300; c.far = 1120; c.updateProjectionMatrix(); }
    // where the line of light stands on the front (y at x −76): from above the roof to the hall's floor
    const y = 116 - 108 * Math.pow(k, 0.8), R = G.userData.ridge, rx = 230; R.position.set(rx, y + (rx + 76) * Math.tan(el) / Math.cos(AZ), 40);
    { const t = (rx - 7) / (Math.cos(el) * Math.cos(AZ)); R.userData.gap.set(rx, 25 + t * Math.sin(el), t * Math.cos(el) * Math.sin(AZ)); }
    sun.color.set('#FF9E50').lerp(cA, k); sun.intensity = 2.5 + 0.45 * k; hemi.intensity = 0.4 + 0.12 * k;
    if (pass) { const u = pass.m1.uniforms; u.uSun.value.copy(dir); u.uSunC.value.copy(sun.color).multiplyScalar(sun.intensity * 0.55); u.uSky.value.set('#8FA9D6').multiplyScalar(0.34 + 0.16 * k); u.uK.value = S.rays * (0.95 - 0.4 * k); u.uSmoke.value = S.smoke; }
    renderer.shadowMap.needsUpdate = true;
  }
  function composerOn() {
    const C = E.composer(); if (!C) return; for (const rt of [C.renderTarget1, C.renderTarget2]) if (!rt.depthTexture) { rt.dispose(); rt.depthTexture = new THREE.DepthTexture(rt.width, rt.height, THREE.UnsignedIntType); }
    pass = new RaysPass({ sun, camera, phone }); C.insertPass(pass, 1); const pr = renderer.getPixelRatio(); pass.setSize(innerWidth * pr, innerHeight * pr);
  }
  return {
    S, get active() { return S.on; }, get group() { return G; }, LAMP, FLOOR,
    on(o = {}) {
      if (S.on) return; S.on = true; Object.assign(S, { dawn: 0, spark: 0, rays: 1, smoke: 1 }, o);
      const c = sun.shadow.camera; keep = { time: getTime(), tp: sun.target.position.clone(), c: [c.left, c.right, c.top, c.bottom, c.near, c.far], nb: sun.shadow.normalBias, b: sun.shadow.bias, near: camera.near };
      if (!G) build(); scene.add(G); setTime('zricha'); try { life.setSmokeLevel(0); life.setFireLevel(0); } catch (e) { /* */ } dress(); composerOn(); light(); scene.updateMatrixWorld(); tag(); scan = 0; fr = 0; pre0 = 0;
    },
    /** before every frame: the light, the mirror, the lamp */
    pre(dt) {
      if (!S.on) return; dt = dt > 0 ? Math.min(dt, 0.1) : 0; U.uT.value += dt; if (S.cam) { S.cam(dt); camera.updateMatrixWorld(); sky.dome.position.copy(camera.position); } sun.shadow.normalBias = 0.12; sun.shadow.bias = -0.00025;
      scan += dt; if (scan > 1.2) { scan = 0; tag(); try { life.setSmokeLevel(0); life.setFireLevel(0); } catch (e) { /* */ } }   // (the shift lights the old round fire again)
      // the shade and the mirror take turns, a frame each; a phone that lags gets a smaller mirror, thinner rays and a rarer shade
      fr++; const r0 = performance.now(); if (pre0) { const d = r0 - pre0; if (d < 400) { seen++; slow += d > 42 ? 1 : 0; if (seen >= 45) { if (slow > 27 && lvl < 3) { lvl++; if (pass) pass.level(lvl); } seen = slow = 0; } } } pre0 = r0;
      if (fr % (lvl > 1 ? 4 : 2) === 0 || fr < 3) light();
      const L = G.userData.lamp.userData, k = S.spark; U.uSpark.value = k; U.uDawn.value = S.dawn; L.star.material.opacity = Math.min(1, k * 1.3); const s = 5 + 8 * k + 2.2 * Math.sin(U.uT.value * 7) * k; L.star.scale.setScalar(s); L.star.material.rotation = U.uT.value * 0.12; L.li.intensity = 90 * k; G.userData.esh.userData.l.intensity = 170 + 30 * Math.sin(U.uT.value * 11) * Math.sin(U.uT.value * 6.3); L.pts.visible = k > 0.01; for (const b of L.beams) b.visible = k > 0.01; L.pool.material.opacity = k; L.pool.visible = k > 0.01; L.pts.material.uniforms.uS.value = innerHeight * renderer.getPixelRatio() * 0.85;
      if (fr % 2 === 1 || fr < 3 || !phone) mirror();
    },
    off() {
      if (!S.on) return; S.on = false; U.uDawn.value = U.uSpark.value = 0; for (const [o, m] of swapped) o.material = m; swapped.length = 0; for (const o of cast) o.castShadow = false; cast.length = 0; for (const o of mute) o.castShadow = true; mute.length = 0; scene.remove(G); const c = sun.shadow.camera; [c.left, c.right, c.top, c.bottom, c.near, c.far] = keep.c; c.updateProjectionMatrix(); sun.shadow.normalBias = keep.nb; sun.shadow.bias = keep.b; sun.target.position.copy(keep.tp); sun.target.updateMatrixWorld();
      const C = E.composer(); if (C && pass) { C.removePass(pass); pass.dispose(); pass = null; for (const rt of [C.renderTarget1, C.renderTarget2]) if (rt.depthTexture) { const d = rt.depthTexture; rt.dispose(); rt.depthTexture = null; d.dispose(); } }
      if (mrt) { mrt.dispose(); mraw.dispose(); clean.material.dispose(); clean.dispose(); mrt = mraw = clean = null; } setTime(keep.time); S.cam = null; try { life.setSmokeLevel(1); life.setFireLevel(1); } catch (e) { /* */ } renderer.shadowMap.needsUpdate = true;
    },
  };
}
