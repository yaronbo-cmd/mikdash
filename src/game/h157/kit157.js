/* ── build 157 ── h157/kit157.js — what the shift's acts share: the figures (a kohen in white with his torch, the second kohen who
 * mends, the owner and his lamb), the night's light (a torch's point light that moves with its flame), the floor's height, the mid-save,
 * the visit number, the act's result with its one full-screen moment for a perfect station (rule: full-screen dopamine in every minigame).
 * No randomness. */
import { flameMesh } from '../olam/tnu-props.js'; import { OR } from '../olam/tnu-or.js';   // ── tzevet-8 ──
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-9 ──
import { who, joy } from '../olam/tnu-poal.js';   // ── tzevet-7 ──
import { BOOK } from '../world/grid.js';
import { stand } from '../olam/tnu-pb.js';   // ── tzevet-5 ── (feet on the floor)
import { ambientDmut, dmutOn, GOVA } from '../dmuyot/index.js';   // ── m168 ── the kohanim and owners as Meshy figures
import { GOVA1, BEAST } from '../dmuyot/gova.js';   // ── middot ──
import { kliMesh, kelimOn } from '../dmuyot/kelim.js';   // ── m168 ── the lamb as the Meshy lamb
export const SB = BOOK.sB;
export const FL = SB.floor, TOP = SB.top;
const WHITE = '#F4F1E8', SKIN = '#D9A877', BELT = '#7A5AA8';

/** a low-poly kohen (white robe, belt, turban); h ≈ 3 amot. Returns the group (feet at y 0) */
export function kohenMesh(A, o = {}) {
  const T = A.T, g = new T.Group();
  // ── m168 ── a Meshy person in the group: a kohen in white (a light robe), an owner (a coloured robe) a pilgrim. The old parts stay
  // in the group, hidden (callers reach for children[3], the turban). His height: today's 2.87 (GOVA.kit; the proportions choice moves it)
  if (dmutOn()) {
    const c = new T.Color(o.robe || WHITE), lum = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b, kohen = lum > 0.62;
    const ids = kohen ? ['kohen-shura', 'naar-kehuna', 'naar-zakan-kehuna'] : ['ole-regel', 'olat-regel'];
    const id = o.id || ids[(KN++) % ids.length];
    try { g.userData.dmutF = ambientDmut(g, o.id || who(A, kohen) || id, GOVA.kit); (A.men7 || (A.men7 = [])).push(g); g.userData.dmut = id; } catch (e) { /* the old figure below */ }
  }
  // ── /m168 ──
  // ── m168o ── (ירון 16.12: "להעיף לגמרי מהקוד"): the old cylinder parts are deleted; empty places keep the children's order (callers
  // reach for children[3], the turban's place)
  for (const y of [1.05, 1.45, 2.45, 2.72]) { const p = new T.Object3D(); p.position.y = y; g.add(p); }
  A.G.add(g); stand(A, g);
  return g;
}
let KN = 0;   // ── m168 ── (the figures in turn, so a row is not one face)
/** ── tzevet-9 ── (D2-10: a burning torch stood on the floor by itself) a torch that nobody holds stands in a stone socket, h high */
export function onStand(A, t, h = 1.5) {
  if (!TNUOT) return t; const T = A.T, s = new T.Mesh(new T.CylinderGeometry(0.2, 0.42, h, 9), new T.MeshStandardMaterial({ color: '#B9AB8E', roughness: 0.95 })), cup = new T.Mesh(new T.CylinderGeometry(0.34, 0.2, 0.34, 9), new T.MeshStandardMaterial({ color: '#6A4A2A', roughness: 0.6, metalness: 0.4 }));
  if (OR) {   // ── tzevet-10 ── (nine-sided cones: a turned stone foot, a bronze bowl with its lip)
    const L = (P, m) => { const q = new T.Mesh(new T.LatheGeometry(P.map(([x, y]) => new T.Vector2(x, y)), 30), m); q.castShadow = q.receiveShadow = true; t.add(q); return q; };
    L([[0, 0.02], [0.17, 0.02], [0.2, -0.05], [0.15, -0.12], [0.15, -h * 0.5], [0.2, -h * 0.62], [0.17, -h * 0.68], [0.26, -h * 0.8], [0.42, -h + 0.22], [0.46, -h + 0.18], [0.46, -h]], new T.MeshStandardMaterial({ color: '#C9BB9C', roughness: 0.9 }));
    L([[0.12, -0.02], [0.24, 0.02], [0.34, 0.16], [0.38, 0.24], [0.41, 0.25], [0.4, 0.21], [0.35, 0.2], [0.22, 0.08], [0, 0.06]], new T.MeshStandardMaterial({ color: '#A8763E', roughness: 0.42, metalness: 0.7, side: T.DoubleSide })); t.position.y += h > 2 ? 0 : h; return t;
  }
  s.position.y = -h / 2 + 0.05; cup.position.y = 0.05; s.castShadow = true; t.add(s, cup); t.position.y += h > 2 ? 0 : h; return t;   // (over 2: the torch is already up there)
}
/** a torch: a stick, a flame, and a warm point light that moves with it (the night's only light near the kohen) */
export function torchMesh(A, o = {}) {
  const T = A.T, g = new T.Group();
  const stick = new T.Mesh(new T.CylinderGeometry(0.06, 0.08, 1.4, 12), A.mat('#6B4A2A')); stick.position.y = 0.7; g.add(stick);
  if (OR && TNUOT) { const rag = new T.MeshStandardMaterial({ color: '#4A3020', roughness: 1, emissive: '#FF5A10', emissiveIntensity: 0.12 }); for (let i = 0; i < 6; i++) { const q = new T.Mesh(new T.TorusGeometry(0.075 + 0.035 * Math.sin(0.6 + i * 0.45), 0.042, 8, 18), rag); q.rotation.set(Math.PI / 2 + 0.22 * Math.sin(i * 2.1), 0.2 * Math.cos(i * 1.7), 0); q.position.y = 1.24 + i * 0.058; g.add(q); } }
  else if (TNUOT) { const h = new T.Mesh(new T.SphereGeometry(0.15, 14, 10).scale(1, 1.5, 1), new T.MeshStandardMaterial({ color: '#3A2416', roughness: 1, emissive: '#FF5A10', emissiveIntensity: 0.35 })); h.position.y = 1.42; g.add(h); }   // ── tzevet-8 ── (rags in oil round its head)
  const flame = TNUOT ? flameMesh(T, 0.22, 0.85) : new T.Mesh(new T.ConeGeometry(0.22, 0.6, 7), new T.MeshBasicMaterial({ color: '#FFB347' })); flame.position.y = TNUOT ? 1.45 : 1.65; g.add(flame);
  const light = new T.PointLight(o.color || '#FFB35C', o.i || 60, o.dist || 16, 1.6); light.position.y = 1.8; g.add(light);
  g.userData = { flame, light };
  A.G.add(g);
  return g;
}
export function flick(tg, t, k = 1) { const u = tg.userData; if (!u) return; const f = 1 + 0.12 * Math.sin(t * 17) + 0.07 * Math.sin(t * 29); u.flame.scale.set(1, f * k, 1); u.light.intensity = (u.base || (u.base = u.light.intensity)) * (0.85 + 0.15 * f) * k; }
/** a lamb (low poly): body, head, ears (the ear notch is its own mesh: shown when the lamb has 'ozen') */
/** ── tzevet-7 ── the lamb whose ear is looked at (its marks sit on this one): a body of curls, a long face, eyes, soft ears, hooves; ?tnuot=0 = the faceted one */
function woolly(T, A, g, body, head, ears) {
  const wool = new T.MeshStandardMaterial({ color: '#EFE8D8', roughness: 1 }), skin = new T.MeshStandardMaterial({ color: '#C9AB8E', roughness: 0.9 }), dark = new T.MeshStandardMaterial({ color: '#2A211A', roughness: 0.5 });
  const curl = (r, f, a) => { const q = new T.SphereGeometry(r, 56, 40), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + a * (Math.abs(Math.sin(x * f + 1.3 * Math.sin(y * f * 0.6)) * Math.sin(y * f + 1.1 * Math.sin(z * f * 0.7)) * Math.sin(z * f + x * 3)) ** 0.5 - 0.5); P.setXYZ(i, x * k, y * k, z * k); } q.computeVertexNormals(); return q; };
  body.geometry = curl(0.75, 15, 0.16); body.material = wool; body.scale.set(1.3, 0.86, 0.82);
  head.geometry = new T.SphereGeometry(0.33, 28, 20); head.material = skin; head.scale.set(1.35, 0.92, 0.8);
  const nz = new T.Mesh(new T.SphereGeometry(0.2, 20, 14), skin); nz.scale.set(1.2, 0.8, 0.9); nz.position.set(1.42, 1.24, 0); g.add(nz);
  const cap = new T.Mesh(curl(0.3, 16, 0.2), wool); cap.position.set(0.93, 1.6, 0); cap.scale.set(1, 0.7, 0.95); g.add(cap);
  const neck = new T.Mesh(curl(0.42, 15, 0.18), wool); neck.position.set(0.72, 1.24, 0); g.add(neck);
  const tail = new T.Mesh(curl(0.2, 16, 0.2), wool); tail.position.set(-1, 1.05, 0); tail.scale.set(0.7, 1.4, 0.8); g.add(tail);
  for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.05, 12, 8), dark); e.position.set(1.28, 1.46, s * 0.2); g.add(e); const n = new T.Mesh(new T.SphereGeometry(0.024, 8, 6), dark); n.position.set(1.64, 1.27, s * 0.07); g.add(n); }
  for (const ear of ears) { ear.geometry = new T.SphereGeometry(0.21, 20, 12).scale(0.42, 0.24, 1); ear.material = skin; }
  for (const leg of g.children.filter((q) => q.geometry && q.geometry.type === 'CylinderGeometry')) { leg.geometry = new T.CylinderGeometry(0.1, 0.07, 0.72, 12); leg.material = skin; const h = new T.Mesh(new T.CylinderGeometry(0.075, 0.095, 0.1, 12), dark); h.position.set(leg.position.x, 0.05, leg.position.z); g.add(h); }
}
export function lambMesh(A, o = {}) {
  const T = A.T, g = new T.Group(), wool = A.mat('#EEE8DA', { flatShading: true }), skin = A.mat('#C9A78A', { flatShading: true });
  const body = new T.Mesh(new T.SphereGeometry(0.75, 9, 7), wool); body.scale.set(1.35, 0.85, 0.85); body.position.y = 1; g.add(body);
  const head = new T.Mesh(new T.SphereGeometry(0.36, 8, 6), skin); head.position.set(1.05, 1.35, 0); head.scale.set(1.2, 1, 0.9); g.add(head);
  const ears = [];
  for (const s of [-1, 1]) { const ear = new T.Mesh(new T.BoxGeometry(0.12, 0.08, 0.42), skin); ear.position.set(0.98, 1.55, s * 0.36); ear.rotation.x = s * 0.5; g.add(ear); ears.push(ear); }
  for (const [x, z] of [[0.6, 0.35], [0.6, -0.35], [-0.6, 0.35], [-0.6, -0.35]]) { const leg = new T.Mesh(new T.CylinderGeometry(0.09, 0.08, 0.7, 5), skin); leg.position.set(x, 0.35, z); g.add(leg); }
  g.userData = { ears, head };
  if (TNUOT && o.old) woolly(T, A, g, body, head, ears);   // ── tzevet-7 ──
  g.traverse((q) => { q.castShadow = true; });
  // ── m168 ── the Meshy lamb (faces +z → turned to the old one's +x head), the old one's size; the old meshes stay in the group,
  // hidden once it is parsed (the acts still move their ears and head: nothing shows)
  // The acts that check the lamb for a blemish (olah, lishkot, shelamim, barkai) mark it on the OLD lamb's ear and spots, so they
  // ask for it: lambMesh(A, { old: true }). o.kind 'par' = the Meshy bull (the pilgrim's bull in act-rc-regel).
  // ── m168d ── the v3 animals walk and stand by themselves (a rig and clips): the lamb / the bull as an ambient figure; the static
  // kelim model stays as the fallback
  if (kelimOn() && !o.old && globalThis.__DMUT_FILES && globalThis.__DMUT_FILES.keves && new URLSearchParams(location.search).get('chayot') !== '0') {
    // ── m168e ── ירון 14.12: "הפר צנום נראה יותר כמו סוס" → the bull is the heavy ox (22-shor-masa) until a new bull comes
    const old = g.children.slice(), kind = o.kind === 'par' ? 'par' : 'keves';   // ── m168f ── the new heavy bull (19-par-v4) is the bull again
    try { const F = ambientDmut(g, kind, kind === 'par' ? (GOVA1 ? BEAST.par : 1.55) : 1.72); F.root.rotation.y = Math.PI / 2; F.ready.then((ok) => { if (ok) for (const q of old) q.visible = false; }); g.userData.dmut = kind; } catch (e) { /* */ }
  } else if (kelimOn() && !o.old) {
    const old = g.children.slice();
    const k = kliMesh(o.kind === 'par' ? 'par' : 'keves', { h: o.kind === 'par' ? 1.5 : 1.72, yaw: Math.PI / 2, onReady: () => { for (const q of old) q.visible = false; } });
    g.add(k);
  }
  if (GOVA1 && TNUOT && o.old) g.scale.setScalar(0.89);   // ── middot ── (the lamb of the inspection: his back was at 1.64 amot, now 1.46)
  A.G.add(g); stand(A, g);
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
  if (A.finished || A.joy7) return;
  if (r.perfect && r.stars >= 3) { try { A.X.perfect(word || 'מושלם!', A.at()); } catch (e) { /* */ } }
  const w7 = joy(A); if (w7) { setTimeout(() => { if (!A.finished) A.finish({ ...r, word }, out); }, w7); return; }   // ── tzevet-7 ── (he is glad before the picture leaves him)
  A.finish({ ...r, word }, out);
}
/** a short world-anchored label (a stand's place name, a finding's word) drawn on the act's canvas */
export function tag(A, p, y, s, c) { const q = A.scr(p.x, y, p.z); if (q.on === false) return; A.text(s, q.x, q.y, { px: 14, c: c || '#FFE9A0' }); }
/** the fixed hand rule (§ח): a dragged thing drawn 72 dp above the finger */
export const LIFT = 72;
/** the lift at this height of the screen: near the bottom edge it shrinks to nothing, or what is dragged could never reach a low target
 *  (the wave-9 testers: the right foot at the kiyor stood 20 dp above the edge) */
export const lift = (y) => { const H = globalThis.innerHeight || 360; return LIFT * Math.max(0, Math.min(1, (H - 14 - y) / 110)); };
/** a finger that starts anywhere: the first takes the nearer side, the second the other (two thumbs, or two fingers of one hand) */
export const sideOf = (A, f, mid, a, b) => (A.has(a) ? (A.has(b) ? null : b) : A.has(b) ? a : f.x < mid ? a : b);
/** the teaching hand: while no finger is on the screen it shows the drag itself, from a to b (27.12: in five works of six the testers of
 *  wave 10 saw no hand at all and guessed) */
export function guide(A, a, b) {
  if (A.F.size) { A.guide0 = A.t; return; }
  const t = A.t - (A.guide0 || 0) - 1; if (t < 0) return;
  const u = Math.min(1, (t % 2.4) / 1.5), e = u * u * (3 - 2 * u); A.hand(a.x + (b.x - a.x) * e, a.y + (b.y - a.y) * e);
}
/** is it time for the teaching hand: always in round 1, and in every other round after `s` seconds without a finger (bodkim 17: from round 2 on it
 *  never came back to a child who was stuck) */
export function lost(A, D, s = 7) { if (A.F.size || A.lost0 == null) A.lost0 = A.t; return D.lv === 1 || A.t - A.lost0 > s; }
/** the caption's line in a station of the shift, right under the hint (the picture's work begins below it) */
export const CAP = 106;
/** the world quiet for an act (rule: no idle figures; the altar's smoke column was a white wall over the altar's top at night): the
 *  people in the act's rect out, the altar's smoke out and its old fire low (the child's own pyre burns instead); back at the act's end */
export function quiet(on, rect, fire = 0.25) {
  try { document.body.classList.toggle('phb-act', !!on); } catch (e) { /* */ }   // ("the next stage is being built" has no place over the service: ui.css phb-act)
  let L = null; try { L = globalThis.__T && globalThis.__T.life; } catch (e) { L = null; }
  if (!L) return;
  try { if (on) { if (L.setSmokeLevel) L.setSmokeLevel(0); if (L.setFireLevel) L.setFireLevel(fire); if (rect && L.clearField) L.clearField(rect); } else { if (L.setSmokeLevel) L.setSmokeLevel(1); if (L.setFireLevel) L.setFireLevel(1); if (L.clearField) L.clearField(null); } } catch (e) { /* */ }
}
