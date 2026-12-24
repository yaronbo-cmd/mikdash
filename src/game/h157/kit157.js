/* ── build 157 ── h157/kit157.js — what the shift's acts share: the figures (a kohen in white with his torch, the second kohen who
 * mends, the owner and his lamb), the night's light (a torch's point light that moves with its flame), the floor's height, the mid-save,
 * the visit number, the act's result with its one full-screen moment for a perfect station (rule: full-screen dopamine in every minigame).
 * No randomness. */
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-9 ──
import { who, joy } from '../olam/tnu-poal.js';   // ── tzevet-7 ──
import { BOOK } from '../world/grid.js';
import { stand } from '../olam/tnu-pb.js';   // ── tzevet-5 ── (feet on the floor)
import { ambientDmut, dmutOn, GOVA } from '../dmuyot/index.js';   // ── m168 ── the kohanim and owners as Meshy figures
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
    try { ambientDmut(g, o.id || who(A, kohen) || id, GOVA.kit); (A.men7 || (A.men7 = [])).push(g); g.userData.dmut = id; } catch (e) { /* the old figure below */ }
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
  s.position.y = -h / 2 + 0.05; cup.position.y = 0.05; s.castShadow = true; t.add(s, cup); t.position.y += h > 2 ? 0 : h; return t;   // (over 2: the torch is already up there)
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
  // ── m168 ── the Meshy lamb (faces +z → turned to the old one's +x head), the old one's size; the old meshes stay in the group,
  // hidden once it is parsed (the acts still move their ears and head: nothing shows)
  // The acts that check the lamb for a blemish (olah, lishkot, shelamim, barkai) mark it on the OLD lamb's ear and spots, so they
  // ask for it: lambMesh(A, { old: true }). o.kind 'par' = the Meshy bull (the pilgrim's bull in act-rc-regel).
  // ── m168d ── the v3 animals walk and stand by themselves (a rig and clips): the lamb / the bull as an ambient figure; the static
  // kelim model stays as the fallback
  if (kelimOn() && !o.old && globalThis.__DMUT_FILES && globalThis.__DMUT_FILES.keves && new URLSearchParams(location.search).get('chayot') !== '0') {
    // ── m168e ── ירון 14.12: "הפר צנום נראה יותר כמו סוס" → the bull is the heavy ox (22-shor-masa) until a new bull comes
    const old = g.children.slice(), kind = o.kind === 'par' ? 'par' : 'keves';   // ── m168f ── the new heavy bull (19-par-v4) is the bull again
    try { const F = ambientDmut(g, kind, kind === 'par' ? 1.55 : 1.72); F.root.rotation.y = Math.PI / 2; F.ready.then((ok) => { if (ok) for (const q of old) q.visible = false; }); g.userData.dmut = kind; } catch (e) { /* */ }
  } else if (kelimOn() && !o.old) {
    const old = g.children.slice();
    const k = kliMesh(o.kind === 'par' ? 'par' : 'keves', { h: o.kind === 'par' ? 1.5 : 1.72, yaw: Math.PI / 2, onReady: () => { for (const q of old) q.visible = false; } });
    g.add(k);
  }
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
/** the world quiet for an act (rule: no idle figures; the altar's smoke column was a white wall over the altar's top at night): the
 *  people in the act's rect out, the altar's smoke out and its old fire low (the child's own pyre burns instead); back at the act's end */
export function quiet(on, rect, fire = 0.25) {
  let L = null; try { L = globalThis.__T && globalThis.__T.life; } catch (e) { L = null; }
  if (!L) return;
  try { if (on) { if (L.setSmokeLevel) L.setSmokeLevel(0); if (L.setFireLevel) L.setFireLevel(fire); if (rect && L.clearField) L.clearField(rect); } else { if (L.setSmokeLevel) L.setSmokeLevel(1); if (L.setFireLevel) L.setFireLevel(1); if (L.clearField) L.clearField(null); } } catch (e) { /* */ }
}
