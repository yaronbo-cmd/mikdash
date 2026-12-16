/* ── build 157 ── h157/kit157.js — what the shift's acts share: the figures (a kohen in white with his torch, the second kohen who
 * mends, the owner and his lamb), the night's light (a torch's point light that moves with its flame), the floor's height, the mid-save,
 * the visit number, the act's result with its one full-screen moment for a perfect station (rule: full-screen dopamine in every minigame).
 * No randomness. */
import { BOOK } from '../world/grid.js';
import { SCALE as G167 } from '../world/scale.js';   // ── gova167 ──
export const SB = BOOK.sB;
export const FL = SB.floor, TOP = SB.top;
const WHITE = '#F4F1E8', SKIN = '#D9A877', BELT = '#7A5AA8';

/** a low-poly kohen (white robe, belt, turban); h ≈ 3 amot. Returns the group (feet at y 0) */
export function kohenMesh(A, o = {}) {
  const T = A.T, g = new T.Group();
  const robe = A.mat(o.robe || WHITE, { flatShading: true, emissive: '#3A3A44', emissiveIntensity: 0.25 });
  const body = new T.Mesh(new T.CylinderGeometry(0.42, 0.62, 2.1, 8), robe); body.position.y = 1.05; g.add(body);
  const belt = new T.Mesh(new T.CylinderGeometry(0.46, 0.46, 0.18, 8), A.mat(BELT, { flatShading: true })); belt.position.y = 1.45; g.add(belt);
  const head = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), A.mat(SKIN, { flatShading: true })); head.position.y = 2.45; g.add(head);
  const tur = new T.Mesh(new T.CylinderGeometry(0.3, 0.33, 0.3, 8), robe); tur.position.y = 2.72; g.add(tur);
  for (const s of [-1, 1]) { const arm = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 1.1, 6), robe); arm.position.set(s * 0.55, 1.6, 0.1); arm.rotation.x = -0.5; g.add(arm); }
  g.traverse((q) => { q.castShadow = true; });
  if (G167.kohen !== 1) { const k = G167.kohen; for (const c of g.children) { c.position.multiplyScalar(k); c.scale.multiplyScalar(k); } }   // ── gova167 ── (3½ amot, baked into the parts: the group's own scale, and its children's order, stay the callers') ── /gova167 ──
  A.G.add(g);
  return g;
}
/** a torch: a stick, a flame, and a warm point light that moves with it (the night's only light near the kohen) */
export function torchMesh(A, o = {}) {
  const T = A.T, g = new T.Group();
  const stick = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 1.4, 6), A.mat('#6B4A2A')); stick.position.y = 0.7; g.add(stick);
  const flame = new T.Mesh(new T.ConeGeometry(0.22, 0.6, 7), new T.MeshBasicMaterial({ color: '#FFB347' })); flame.position.y = 1.65; g.add(flame);
  const light = new T.PointLight(o.color || '#FFB35C', o.i || 60, o.dist || 16, 1.6); light.position.y = 1.8; g.add(light);
  g.userData = { flame, light };
  A.G.add(g);
  return g;
}
export function flick(tg, t, k = 1) { const u = tg.userData; if (!u) return; const f = 1 + 0.12 * Math.sin(t * 17) + 0.07 * Math.sin(t * 29); u.flame.scale.set(1, f * k, 1); u.light.intensity = (u.base || (u.base = u.light.intensity)) * (0.85 + 0.15 * f) * k; }
/** a lamb (low poly): body, head, ears (the ear notch is its own mesh: shown when the lamb has 'ozen') */
export function lambMesh(A, o = {}) {
  const T = A.T, g = new T.Group(), wool = A.mat('#EEE8DA', { flatShading: true }), skin = A.mat('#C9A78A', { flatShading: true });
  const body = new T.Mesh(new T.SphereGeometry(0.75, 9, 7), wool); body.scale.set(1.35, 0.85, 0.85); body.position.y = 1; g.add(body);
  const head = new T.Mesh(new T.SphereGeometry(0.36, 8, 6), skin); head.position.set(1.05, 1.35, 0); head.scale.set(1.2, 1, 0.9); g.add(head);
  const ears = [];
  for (const s of [-1, 1]) { const ear = new T.Mesh(new T.BoxGeometry(0.12, 0.08, 0.42), skin); ear.position.set(0.98, 1.55, s * 0.36); ear.rotation.x = s * 0.5; g.add(ear); ears.push(ear); }
  for (const [x, z] of [[0.6, 0.35], [0.6, -0.35], [-0.6, 0.35], [-0.6, -0.35]]) { const leg = new T.Mesh(new T.CylinderGeometry(0.09, 0.08, 0.7, 5), skin); leg.position.set(x, 0.35, z); g.add(leg); }
  g.userData = { ears, head };
  g.traverse((q) => { q.castShadow = true; });
  A.G.add(g);
  return g;
}
/** the visit's number of a kind (its plays so far: the fixed scenario of "לוח היום") */
export const visitN = (X, m) => { try { const p = X.M.st.plays || {}; return p[m.id] | 0; } catch (e) { return 0; } };
export const cardN = (X) => { try { const p = X.M.st.plays || {}; return (p.olah1 | 0) + (p.olah2 | 0) + (p.olah3 | 0); } catch (e) { return 0; } };
/** the act's save point inside the station (§3.0): the model's snapshot into the shift, and the game saved */
export function midSave(A, k, snap) { try { if (snap) { A.X.M.mid(k, snap); A.X.save(); } } catch (e) { /* */ } }
export function midGet(A, k) { try { return A.X.M.mid(k); } catch (e) { return null; } }
/** the end of a station: a perfect one gets the stamp and the sparks here, and the director's full screen after it (director endAct) */
export function finishAct(A, r, out, word) {
  if (A.finished) return;
  if (r.perfect && r.stars >= 3) { try { A.X.perfect(word || 'מושלם!', A.at()); } catch (e) { /* */ } }
  A.finish({ ...r, word }, out);
}
/** a short world-anchored label (a stand's place name, a finding's word) drawn on the act's canvas */
export function tag(A, p, y, s, c) { const q = A.scr(p.x, y, p.z); if (q.on === false) return; A.text(s, q.x, q.y, { px: 14, c: c || '#FFE9A0' }); }
/** the fixed hand rule (§ח): a dragged thing drawn 72 dp above the finger */
export const LIFT = 72;
/** the world quiet for an act (rule: no idle figures; the altar's smoke column was a white wall over the altar's top at night): the
 *  people in the act's rect out, the altar's smoke out and its old fire low (the child's own pyre burns instead); back at the act's end */
export function quiet(on, rect, fire = 0.25) {
  let L = null; try { L = globalThis.__T && globalThis.__T.life; } catch (e) { L = null; }
  if (!L) return;
  try { if (on) { if (L.setSmokeLevel) L.setSmokeLevel(0); if (L.setFireLevel) L.setFireLevel(fire); if (rect && L.clearField) L.clearField(rect); } else { if (L.setSmokeLevel) L.setSmokeLevel(1); if (L.setFireLevel) L.setFireLevel(1); if (L.clearField) L.clearField(null); } } catch (e) { /* */ }
}
