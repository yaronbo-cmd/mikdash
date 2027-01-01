/* ── leviim (25.12.2026) ── dmuyot/pe.js — THE MOUTH. The bought figures are one skinned mesh with the lips painted on it: no jaw bone, no mouth to open. Here the
 * place of each singer's and blower's lips in the mesh's own bind space (read off tools/lab25 'face': straight from the front, a line every 0.02),
 * and the shader that opens them. Two things together, both driven by the song:
 *   · the lower half of the face goes down with the jaw (the vertices under the lips, the beard with them), a few hundredths;
 *   · between the lips a real opening: the painted lower lip slides down and the upper a little up (the colour map is read from the moved
 *     place), and in the gap a dark mouth, the upper teeth, the tongue.
 *   uPe = [open 0…1, round 0…1 (o, u), puff 0…1 (the cheeks of a man who blows), 0]
 *   PE[id] = { m: [x, y, z] the middle of the seam between the lips, w: half its width, c: how much its corners stand higher, chin: from the
 *   lips to the chin's end, eyes: [[x, y, z] × 2] (the grown men had no blinking eyes: eyes-data.js knows only the young) }
 * ?gova=0 = shut mouths, as before. */
import { GOVA1 } from './gova.js';
export const PE = {
  'levi-tzair': { m: [0.0025, 0.772, 0.108], w: 0.039, c: -0.002, chin: 0.082, eyes: [[-0.0425, 0.8465, 0.088], [0.0415, 0.8475, 0.088]], skin: [178, 122, 74] },
  'levi-meshorer': { m: [0, 0.7245, 0.124], w: 0.038, c: 0.013, chin: 0.084, eyes: [[-0.041, 0.817, 0.12], [0.0425, 0.817, 0.12]], skin: [219, 151, 123] },
  'levi-shoer': { m: [0, 0.759, 0.112], w: 0.043, c: 0.006, chin: 0.095, eyes: [[-0.044, 0.84, 0.1], [0.044, 0.84, 0.1]], skin: [206, 134, 98] },
  'kohen-shura': { m: [-0.0025, 0.771, 0.13], w: 0.034, c: 0.002, chin: 0.066, eyes: [[-0.039, 0.848, 0.1], [0.035, 0.848, 0.1]], skin: [205, 150, 118] },
  'kohen-memune': { m: [0.0025, 0.777, 0.125], w: 0.033, c: 0.001, chin: 0.09, eyes: [[-0.0365, 0.85, 0.1], [0.035, 0.85, 0.1]], skin: [160, 110, 80] },
  'kohen-zaken': { m: [0.0015, 0.6915, 0.1257], w: 0.03, c: -0.001, chin: 0.16, eyes: [[-0.041, 0.779, 0.1], [0.04, 0.779, 0.1]], skin: [185, 130, 95] },
  'kohen-tzair-kehe': { m: [0, 0.769, 0.112], w: 0.037, c: 0.002, chin: 0.065 },
};
export const peKey = (id) => (PE[id] ? id : String(id).replace(/-(tchelet|chum|afor)$/, ''));
export const peOf = (id) => (GOVA1 && PE[peKey(id)]) || null;
export const PE_VERT_HEAD = 'uniform vec4 uPe; uniform vec4 uPeM; uniform vec4 uPeS;';   // uPeM = the lips' middle and half width; uPeS = [corner, chin, lips' z, 0]
export const PE_VERT = `
  if (uPe.x + uPe.z > 0.001) {
    vec3 pq = position - uPeM.xyz; float side = abs(pq.x), front = smoothstep(-0.085, -0.03, pq.z);
    float low = smoothstep(0.0, -0.022, pq.y) * (1.0 - smoothstep(uPeS.y * 1.12, uPeS.y * 1.5, -pq.y)) * (1.0 - smoothstep(0.062, 0.1, side)) * front;
    transformed.y -= low * uPe.x * 0.02; transformed.z -= low * uPe.x * 0.006;
    float ck = exp(-pow((side - 0.046) / 0.02, 2.0) - pow((pq.y - 0.002) / 0.026, 2.0)) * smoothstep(-0.1, -0.05, pq.z);
    transformed += vec3(sign(pq.x) * 0.8, 0.1, 0.55) * ck * uPe.z * 0.017;
  }`;
export const PE_FRAG_HEAD = 'uniform vec4 uPe; uniform vec4 uPeM; uniform vec4 uPeS;';
export const PE_FRAG = `
  {
    vec2 pd = vEyeP.xy - uPeM.xy; vec3 pdx = dFdx(vEyeP), pdy = dFdy(vEyeP); vec2 udx = dFdx(vMapUv), udy = dFdy(vMapUv);
    float o = uPe.x * 0.026, wd = uPeM.w * mix(1.0, 0.62, max(uPe.y, uPe.z)), qx = pd.x / wd, pr = sqrt(max(0.0, 1.0 - qx * qx)), ln = pd.y - uPeS.x * (pd.x * pd.x) / (uPeM.w * uPeM.w);
    if (uPe.x > 0.004 && abs(pd.x) < 0.1 && abs(pd.y) < 0.16 && vEyeP.z > uPeM.z - 0.08) {
      float hi = 0.22 * o * pr, lo = -0.78 * o * pr, sh = 0.0, rim = 0.0;
      if (ln > hi) sh = -hi * (1.0 - smoothstep(0.0, 0.016, ln - hi)); else if (ln < lo) sh = -lo * (1.0 - smoothstep(0.0, 0.05, lo - ln));
      if (ln <= hi && ln >= lo) {
        float k = (hi - ln) / max(1e-5, hi - lo), ed = min(hi - ln, ln - lo);
        vec3 inn = mix(vec3(0.05, 0.008, 0.008), vec3(0.32, 0.07, 0.06), smoothstep(0.55, 1.0, k) * (1.0 - 0.5 * abs(qx)));
        float th = (1.0 - smoothstep(0.0052, 0.0066, hi - ln)) * smoothstep(0.006, 0.013, hi - lo) * (1.0 - smoothstep(0.5, 0.8, abs(qx)));
        inn = mix(inn, vec3(0.62, 0.56, 0.47) * (1.0 - 0.35 * abs(qx)), th);
        diffuseColor.rgb = mix(diffuseColor.rgb * 0.45, inn, smoothstep(0.0, 0.0022, ed));
      } else {
        float dt = pdx.x * pdy.y - pdx.y * pdy.x;
        if (abs(dt) > 1e-14) { vec2 a = vec2(-pdy.x * sh, pdx.x * sh) / dt; vec2 du = udx * a.x + udy * a.y; if (dot(du, du) < 0.01) diffuseColor.rgb = diffuse * textureGrad(map, vMapUv + du, udx, udy).rgb; }
      }
    }
  }`;
