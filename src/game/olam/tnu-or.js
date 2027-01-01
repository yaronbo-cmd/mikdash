/* ── tzevet-8 (24.12.2026) ── olam/tnu-or.js — A SKIN FOR EVERY SMOOTH THING (object 8 of the list: some 900 pieces of one flat colour).
 * No picture is loaded and no body is changed: a flat-coloured material gets its grain in the shader, by its own colour — brown = wood (long
 * fibres along the piece's longest side, rings at its ends), grey and cream = stone (grain, pits, soft stains). It is laid in the piece's own
 * measure (amot), so it does not swim when the piece moves, and fades where it would be finer than a pixel.
 * Left alone: what already has a picture or its own shader, metal, what glows, what is seen through, painted vertices, and every figure.
 * ?or=0 = the flat colours as before. */
import * as THREE from 'three';
export const OR = (() => { try { return !/[?&]or=0/.test(location.search); } catch (e) { return false; } })();
const seen = new WeakSet();
const VP = `attribute vec3 aDim; varying vec3 vOr; varying float vOrBig;\n`;
const VM = `
{ mat4 oM = modelMatrix;
#ifdef USE_INSTANCING
  oM = modelMatrix * instanceMatrix;
#endif
  vec3 oS = vec3(length(oM[0].xyz), length(oM[1].xyz), length(oM[2].xyz)), oD = abs(aDim) * oS, oP = position * oS;
  vOrBig = step(26.0, max(oD.x, max(oD.y, oD.z)));
  vOr = oD.y > oD.x && oD.y > oD.z ? oP.yxz : oD.z > oD.x ? oP.zyx : oP;
  if (aDim.x < 0.0) { vec3 q = oD.y > oD.x && oD.y > oD.z ? oD.yxz : oD.z > oD.x ? oD.zyx : oD; if (q.z > q.y) { vOr = vOr.xzy; q = q.xzy; } if (q.y > 2.2) vOrBig = 2.0; else vOrBig = 0.0; } }
`;
const FP = `varying vec3 vOr; varying float vOrBig; float orH = 0.0;
float orR(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float orN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(orR(i), orR(i + vec3(1,0,0)), f.x), mix(orR(i + vec3(0,1,0)), orR(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(orR(i + vec3(0,0,1)), orR(i + vec3(1,0,1)), f.x), mix(orR(i + vec3(0,1,1)), orR(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
const FC = `
{ vec3 oc = pow(max(diffuseColor.rgb, vec3(0.0)), vec3(0.4545)); float mx = max(oc.r, max(oc.g, oc.b)), mn = min(oc.r, min(oc.g, oc.b)), sat = mx > 0.0 ? (mx - mn) / mx : 0.0;
  float warm = step(oc.b, oc.g + 0.02) * step(oc.g, oc.r) * step(oc.g * 1.0, oc.r * 0.94) * step(oc.r * 0.42, oc.g) * smoothstep(0.592, 0.622, oc.g / max(oc.r, 0.001));   /* (redder than that is fired clay, not timber) */
  float wood = warm * smoothstep(0.30, 0.42, sat) * (1.0 - smoothstep(0.80, 0.90, mx)) * smoothstep(0.12, 0.2, mx), stone = (1.0 - wood) * (1.0 - smoothstep(0.30, 0.45, sat)) * smoothstep(0.2, 0.35, mx);
  vec3 p = vOr; float px = length(fwidth(p));
  if (wood > 0.01 && vOrBig > 1.5) {   /* a wide wooden face is laid of boards: seams, butt joints, each board of its own tone */
    float a = 1.0 - smoothstep(0.10, 0.45, px), b = 1.0 - smoothstep(0.012, 0.05, px), bw = 0.95, k = floor(p.y / bw), t = orR(vec3(k, 7.0, 3.0)), v = fract(p.y / bw) * bw, x2 = p.x + t * 9.0, j = floor(x2 / 8.5), t2 = orR(vec3(k, j, 5.0)), e = min(v, bw - v), ex = fract(x2 / 8.5) * 8.5; ex = min(ex, 8.5 - ex);
    float w = max(0.035, px * 0.7), seam = max(1.0 - smoothstep(w * 0.5, w * 1.4, e), 1.0 - smoothstep(w * 0.4, w * 1.1, ex)) * min(1.0, 0.05 / w);
    float n = orN(vec3(p.x * 0.4 + t2 * 40.0, p.y * 5.5, p.z * 5.5)), f = orN(vec3(p.x * 2.2, p.yz * 38.0));
    orH = wood * ((t2 - 0.5) * 0.30 + (n - 0.5) * 0.30 * a + (f - 0.5) * 0.2 * b - seam * 0.55); }
  else if (wood > 0.01) { float a = 1.0 - smoothstep(0.05, 0.22, px), b = 1.0 - smoothstep(0.012, 0.05, px); vec3 q = vOrBig > 0.5 ? p * 3.0 : vec3(p.x * 0.55, p.yz * 6.5);
    float n = orN(q + 3.7), r = 0.5 + 0.5 * sin((length(p.yz + 0.13) * 34.0) + n * 5.5), f = orN(vec3(p.x * 2.2, p.yz * 38.0));
    orH = wood * ((n - 0.5) * 0.30 * a + (r - 0.5) * 0.13 * a * (1.0 - vOrBig) + (f - 0.5) * 0.22 * b); }
  if (stone > 0.01) { float a = 1.0 - smoothstep(0.2, 0.7, px), b = 1.0 - smoothstep(0.03, 0.13, px);
    vec3 p1 = vec3(0.80 * p.x + 0.60 * p.y, -0.48 * p.x + 0.64 * p.y + 0.60 * p.z, 0.36 * p.x - 0.48 * p.y + 0.80 * p.z), p2 = vec3(0.28 * p.x - 0.96 * p.z, 0.75 * p.x + 0.62 * p.y + 0.22 * p.z, -0.60 * p.x + 0.78 * p.y - 0.18 * p.z);   /* (turned, or the noise's own squares show from near) */
    float n = orN(p1 * 1.15 + 11.0), m = 0.62 * orN(p1 * 5.5) + 0.38 * orN(p2 * 11.3), f = 0.6 * orN(p2 * 17.0) + 0.4 * orN(p1 * 37.0);
    orH += stone * ((n - 0.5) * 0.15 * a + (m - 0.5) * 0.10 * a + (f - 0.5) * 0.12 * b - smoothstep(0.72, 0.84, m * 0.5 + f * 0.5) * 0.16 * b);
    float lime = stone * smoothstep(0.78, 0.92, mn); if (lime > 0.01) { float w = orN(p * vec3(0.32, 0.7, 0.32) + 5.0), s = orN(vec3(p.x * 0.9 + p.z * 2.6, p.y * 2.6, p.z * 0.9 - p.x * 2.2)); orH += lime * (-0.10 + (w - 0.5) * 0.22 * (1.0 - smoothstep(0.8, 3.0, px)) + (s - 0.5) * 0.12 * a); } }
  diffuseColor.rgb *= 1.0 + orH; }
`;
const FN = `
if (abs(orH) > 0.0001) { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx); float dt = dot(dx, r1); vec3 gr = sign(dt) * (dFdx(orH) * r1 + dFdy(orH) * r2); normal = normalize(abs(dt) * normal - 0.045 * gr); }
`;
function dims(g) { if (g.attributes.aDim) return true; const n = g.attributes.position && g.attributes.position.count; if (!n || n > 6000) return false; if (!g.boundingBox) g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()), a = new Float32Array(n * 3), k = n === 24 && g.index && g.index.count === 36 ? -1 : 1; /* (minus = one plain box: its sides are known, so a wide one can be laid of boards) */ for (let i = 0; i < n; i++) { a[i * 3] = s.x * k; a[i * 3 + 1] = s.y; a[i * 3 + 2] = s.z; } g.setAttribute('aDim', new THREE.BufferAttribute(a, 3)); return true; }
const own = Object.prototype.hasOwnProperty;
function ok(m) {
  if (!m || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) || m.isMeshPhysicalMaterial) return false;
  if (m.map || m.normalMap || m.vertexColors || m.transparent || m.wireframe || m.alphaTest || m.userData.or === false) return false;
  if (own.call(m, 'onBeforeCompile') || own.call(m, 'customProgramCacheKey') || (m.metalness || 0) > 0.3) return false;
  if (m.emissive && m.emissive.getHexString() === '3a3730' && m.color.getHexString() === 'ffffff') { m.color.set('#EDE7DB'); m.emissive.set('#211F1B'); return true; }   // (the altar's lime: a white that burned out to one flat sheet)
  return !(m.emissive && (m.emissiveIntensity == null ? 1 : m.emissiveIntensity) > 0.05 && m.emissive.r + m.emissive.g + m.emissive.b > 0.08);
}
export function skin(m) {
  if (seen.has(m)) return !!m.userData.or7; seen.add(m); if (!ok(m)) return false; m.userData.or7 = 1;
  m.onBeforeCompile = (s) => { s.vertexShader = VP + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + VM); s.fragmentShader = FP + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + FC).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + FN); };
  m.customProgramCacheKey = () => 'or9'; m.needsUpdate = true; return true;
}
function pass(S) {
  S.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || o.userData.or7 === o.material || !o.material || Array.isArray(o.material) || !o.geometry) return;
    const g = o.geometry; if (g.morphAttributes && g.morphAttributes.position) return;
    const m = o.material; if (seen.has(m) && !m.userData.or7) return; if (!seen.has(m) && !ok(m)) { seen.add(m); return; }
    if (!dims(g)) return;   // (a material whose other body is too heavy: that body reads aDim = 0 and gets the pattern along x, which is right for merged ground pieces)
    skin(m); o.userData.or7 = m;
  });
}
if (OR && typeof window !== 'undefined') { const run = () => { const T = globalThis.__T; if (T && T.scene) try { pass(T.scene); } catch (e) { console.warn('[or]', e && e.message); } }; setInterval(run, 1600); globalThis.__OR = { run, skin, ok }; }
