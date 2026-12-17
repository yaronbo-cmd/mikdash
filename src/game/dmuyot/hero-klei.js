/* ── m168j (build 168) ── dmuyot/hero-klei.js — the player's work tools as the realistic Meshy models (ירון 15.12 21:59 UTC approved the
 * images of the redone building tools 23–41: "the problem is realism, not authenticity" — same shapes, real look).
 * Each Meshy tool is hung on the SAME tool bone of the old hero rig (tMallet, tHammer…), so every game rule stays as it was: which
 * tool shows, hung at the belt or in the hand (toolHang), the stroke, the plumb's swing, the tier's bigger head (the bone's scale).
 * The child's matrix is the bone's inverse bind × the mesh's bind matrix, so the model is placed in the old geometry's bind space:
 * the grip at GR (right) / GL (left), the handle along +z, the striking face down (−y) — exactly where the old code tool was.
 * The old tool's triangles leave the draw list once its model is in (hero-dmut stripBody); `?klei=0` keeps the old code tools.
 * Not replaced: the rope (stretched to its target at run time) and the carried stone. ── /m168j ── */
import * as THREE from 'three';
import { loadKli } from './kelim.js';

// meshy axis images (game bind frame) · s: scale · at: where the model's own point `from` goes (bind space)
const GR = [-0.5, 1.44, 0.02], GL = [0.5, 1.44, 0.02];
const R_HAMMER = [[0, 1, 0], [0, 0, 1], [1, 0, 0]];    // meshy x (the head's axis) → up · y (handle → head) → +z
const R_PICK = [[0, -1, 0], [0, 0, 1], [-1, 0, 0]];    // the long point (meshy +x) → down: the striking end below
const R_ALONGX = [[0, 0, 1], [0, 1, 0], [-1, 0, 0]];   // meshy +x (handle → head / butt → edge) → +z
const R_SAME = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
export const HERO_KLEI = Object.freeze({
  mallet: { file: '24-makevet-v4', bone: 'tMallet', R: R_ALONGX, s: 0.43, from: [-0.951, 0, 0], at: [GR[0], GR[1], GR[2] - 0.12] },
  hammer: { file: '23-patish-v4', bone: 'tHammer', R: R_HAMMER, s: 0.38, from: [0, -0.949, 0], at: [GR[0], GR[1], GR[2] - 0.12] },
  sledge: { file: '23-patish-v4', bone: 'tSledge', R: R_HAMMER, s: 0.64, from: [0, -0.949, 0], at: [GR[0], GR[1], GR[2] - 0.12] },
  pick: { file: '26-makosh-v4', bone: 'tPick', R: R_PICK, s: 0.74, from: [0, -0.951, 0], at: [GR[0], GR[1], GR[2] - 0.12] },
  chisel: { file: '25-izmel-v4', bone: 'tChisel', R: R_ALONGX, s: 0.3, from: [-0.952, 0, 0], at: [GL[0], GL[1], GL[2] - 0.25] },
  plumb: { file: '30-anach-v4', bone: 'tPlumb', R: R_SAME, s: 0.4, from: [0, 0.95, 0], at: [GR[0], GR[1] + 0.05, GR[2]] },
});
export const kleiOn = () => { try { return new URLSearchParams(location.search).get('klei') !== '0'; } catch (e) { return true; } };

/** attachHeroKlei({ HB, HD }) → { ready, state() } — HD.stripMore(boneIdx[]) takes the old tools out of the draw list */
export function attachHeroKlei({ HB, HD }) {
  const st = { on: kleiOn(), loaded: [], err: null };
  if (!st.on || !HB || !HB.mesh || !HB.mesh.skeleton) return { ready: Promise.resolve(false), state: () => st };
  const mesh = HB.mesh, sk = mesh.skeleton, strip = [];
  const jobs = Object.entries(HERO_KLEI).map(([k, T]) => loadKli(T.file).then((src) => {
    const i = sk.bones.findIndex((b) => b.name === 'hero-' + T.bone); if (i < 0) return;
    const bone = sk.bones[i];
    const holder = new THREE.Group(); holder.name = 'klei-' + k; holder.matrixAutoUpdate = false;
    holder.matrix.copy(sk.boneInverses[i]).multiply(mesh.bindMatrix);
    const m = src.clone(true);
    const R = new THREE.Matrix4().makeBasis(new THREE.Vector3(...T.R[0]), new THREE.Vector3(...T.R[1]), new THREE.Vector3(...T.R[2]));
    const f = new THREE.Vector3(...T.from).applyMatrix4(R).multiplyScalar(T.s);
    const M = new THREE.Matrix4().makeTranslation(T.at[0] - f.x, T.at[1] - f.y, T.at[2] - f.z).multiply(R).multiply(new THREE.Matrix4().makeScale(T.s, T.s, T.s));
    m.matrixAutoUpdate = false; m.matrix.copy(M);
    m.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.frustumCulled = false; const mt = n.material.clone(); mt.metalness = 0; mt.roughness = 0.8; n.material = mt; } });
    holder.add(m); bone.add(holder);
    strip.push(i); st.loaded.push(k);
  }).catch((e) => { st.err = String(e && (e.message || e)); }));
  const ready = Promise.all(jobs).then(() => { try { if (HD && HD.stripMore) HD.stripMore(strip); } catch (e) { /* */ } return true; });
  return { ready, state: () => st };
}
