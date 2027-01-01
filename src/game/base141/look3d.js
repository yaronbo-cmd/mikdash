/* ── b141 ── base141/look3d.js — build 141: the kohen as the collection shows him (osef-he.md §3, §4, §6, §7): ONE model (assets/kohen.glb,
 * the same skeleton and animations for every look), whose face and hands take the look's skin tone and hair, with low-poly props on its
 * bones: the hair's shape (curls, side locks, a young beard), the work garments (apron, sleeves, gloves, sandals, bag, case, belt, head
 * cloth), the tool in the right hand, and the finish of each (רגיל: raw wood · מהודר: oiled wood and leather · מופת: fine carving, a bronze
 * band, a small spark). A finish changes NOTHING but the look (the tools' gameplay lives in catalog.js, one object for all finishes).
 * No priestly garments while building (§7): the world's kohen keeps his cap and sash only when no work outfit is applied (applyToHero).
 *   createStage(canvas, o) → { set(look), play(clip), spin(dx), resize(), dispose(), kohen }
 *   applyToHero(api35, look) — the world's kohen (hero35) takes the same look */
import * as THREE from 'three';
import { createDmut } from '../dmuyot/index.js';   // ── m168p ── (the stage: the Meshy hero)
import { giborA } from '../dmuyot/gibor.js';
import * as C from './catalog.js';
import { dressDmut } from '../olam/tnu-levush.js';   // ── tzevet-10 ── (what he bought is seen on him)
const lvOpts = (look, where) => { const v = VARC(look, 'base-band'), it = look.tool && C.byId(look.tool); return { robe: robeOf(look), hem: (VARC(look, 'base-tunic') || {}).hem || null, band: v ? v.c : null, tool: it ? where : null, toolMesh: it ? toolMesh(it.shape, (look.fin && look.fin[look.tool]) || 'ragil') : null }; };

/* ───────── the texture: the skin tone and the hair, per mesh (the atlas is shared; each look gets its own copy) ───────── */
const hex = (h) => { const c = new THREE.Color(h); return [c.r * 255, c.g * 255, c.b * 255]; };
const TEXC = new Map();
const BASE_SKIN = [236, 186, 150], BASE_HAIR = [62, 44, 32], BASE_ROBE = [232, 226, 212];
function recolor(img, key, { skin, hair, robe, hem }) {
  const k = key + '|' + [skin, hair, robe, hem].join(','); if (TEXC.has(k)) return TEXC.get(k);
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const D = x.getImageData(0, 0, c.width, c.height), d = D.data, S = skin && hex(skin), H = hair && hex(hair), R = robe && hex(robe);
  const cw = c.width / 8;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), px = (i / 4) % c.width, py = Math.floor(i / 4 / c.width);
    const cell = Math.floor(px / cw) + 8 * Math.floor(py / cw);
    if (S && r > g && g > b && r - b > 45 && r > 150 && (r - b) / r < 0.56) { const f = [r / BASE_SKIN[0], g / BASE_SKIN[1], b / BASE_SKIN[2]]; d[i] = Math.min(255, S[0] * f[0]); d[i + 1] = Math.min(255, S[1] * f[1]); d[i + 2] = Math.min(255, S[2] * f[2]); }
    else if (H && cell === 1) { const f = (r + g + b) / (BASE_HAIR[0] + BASE_HAIR[1] + BASE_HAIR[2]); d[i] = Math.min(255, H[0] * f); d[i + 1] = Math.min(255, H[1] * f); d[i + 2] = Math.min(255, H[2] * f); }
    else if (R && mn > 170 && mx - mn < 40 && cell < 24) { const f = (r + g + b) / (BASE_ROBE[0] + BASE_ROBE[1] + BASE_ROBE[2]); d[i] = Math.min(255, R[0] * f); d[i + 1] = Math.min(255, R[1] * f); d[i + 2] = Math.min(255, R[2] * f); }
  }
  x.putImageData(D, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.magFilter = THREE.NearestFilter;
  TEXC.set(k, t); if (TEXC.size > 40) { const f = TEXC.keys().next().value; try { TEXC.get(f).dispose(); } catch (e) { /* */ } TEXC.delete(f); }
  return t;
}

/* ───────── the props (low-poly, our own) ───────── */
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r != null ? o.r : 0.85, metalness: o.m || 0, flatShading: true, emissive: o.e || '#000000', emissiveIntensity: o.ei || 0 });
const box = (w, h, d, m) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r1, r2, h, m, s = 8) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, s), m);
const ball = (r, m, s = 7) => new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), m);
/** the finish's materials: wood, leather/cloth, the band */
export function finishMats(f) {
  if (f === 'mofet') return { wood: M('#6E3F1F', { r: 0.45 }), cloth: M('#F4EFE2', { r: 0.7 }), leather: M('#5A3418', { r: 0.5 }), band: M('#C99A2E', { r: 0.3, m: 0.6 }), spark: true };
  if (f === 'mehudar') return { wood: M('#8A5A30', { r: 0.55 }), cloth: M('#F1ECDF', { r: 0.8 }), leather: M('#6A4024', { r: 0.6 }), band: M('#7A4A26', { r: 0.55 }) };
  return { wood: M('#B08A5A'), cloth: M('#DCD3BE'), leather: M('#8A6040'), band: null };
}
function hairProps(style, hairHex, covered) {
  const g = new THREE.Group(), m = M(hairHex, { r: 0.95 });
  if (covered) style = style === 'peotCurl' || style === 'peot' ? 'peot' : style === 'beard' ? 'beard' : 'short';
  if (style === 'curls' || style === 'peotCurl') { for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, rr = i % 2 ? 0.5 : 0.42, b = ball(0.14, m); b.position.set(Math.cos(a) * rr, 0.92 + (i % 3) * 0.06, Math.sin(a) * rr - 0.02); g.add(b); } for (let i = 0; i < 5; i++) { const b = ball(0.15, m); b.position.set((i - 2) * 0.18, 1.08, -0.05); g.add(b); } }
  if (style === 'volume') for (let ring = 0; ring < 3; ring++) { const n = [14, 10, 5][ring], rr = [0.5, 0.36, 0.16][ring]; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + ring, b = ball(0.19 - ring * 0.02, m); b.position.set(Math.cos(a) * rr, 0.9 + ring * 0.12, Math.sin(a) * rr - 0.04); g.add(b); } }
  if (style === 'peot' || style === 'peotCurl') for (const s of [-1, 1]) { const p = cyl(0.05, 0.035, 0.42, m, 6); p.position.set(s * 0.5, 0.38, 0.12); g.add(p); if (style === 'peotCurl') { const c = ball(0.07, m); c.position.set(s * 0.5, 0.15, 0.12); g.add(c); } }
  if (style === 'beard') { const bd = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.07, 5, 12, Math.PI), m); bd.rotation.z = Math.PI; bd.position.set(0, 0.24, 0.18); bd.rotation.x = -0.25; g.add(bd); }
  g.name = 'b141-hair'; return g;
}
/** a tool's model in the hand (its shape from the catalog), in the finish's materials */
export function toolMesh(shape, f) {
  const F = finishMats(f), g = new THREE.Group();
  const band = (y, r) => { if (!F.band) return; const b = new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 5, 12), F.band); b.rotation.x = Math.PI / 2; b.position.y = y; g.add(b); };
  if (shape === 'mallet') { const h = cyl(0.04, 0.05, 0.8, F.wood); h.position.y = 0.2; g.add(h); const hd = cyl(0.13, 0.13, 0.34, F.wood); hd.rotation.z = Math.PI / 2; hd.position.y = 0.62; g.add(hd); band(0.62, 0.14); const w = box(0.08, 0.16, 0.05, F.wood); w.position.set(0.22, 0.05, 0); g.add(w); }
  else if (shape === 'reed') { const r = cyl(0.025, 0.025, 1.6, F.wood); r.position.y = 0.5; g.add(r); for (let i = 0; i < 5; i++) { const n = box(0.06, 0.012, 0.06, F.leather); n.position.y = -0.2 + i * 0.3; g.add(n); } const coil = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 5, 10), F.cloth); coil.position.set(0, 0.05, 0.08); g.add(coil); band(1.25, 0.04); }
  else if (shape === 'compass') { for (const s of [-1, 1]) { const l = cyl(0.025, 0.012, 0.6, F.wood); l.position.set(s * 0.08, 0.3, 0); l.rotation.z = s * 0.25; g.add(l); } const k = ball(0.05, F.band || F.wood); k.position.y = 0.6; g.add(k); const ru = box(0.06, 0.7, 0.02, F.wood); ru.position.set(0.2, 0.25, 0); g.add(ru); }
  else if (shape === 'stylus') { const s = cyl(0.03, 0.006, 0.45, F.cloth); s.position.y = 0.2; g.add(s); band(0.3, 0.035); const t = box(0.28, 0.2, 0.03, F.wood); t.position.set(0.2, 0.05, 0.04); g.add(t); }
  else if (shape === 'cubit') { const c = box(0.07, 0.95, 0.03, F.wood); c.position.y = 0.35; g.add(c); for (let i = 0; i < 6; i++) { const n = box(0.08, 0.01, 0.035, F.leather); n.position.y = -0.05 + i * 0.16; g.add(n); } band(0.75, 0.06); }
  else if (shape === 'winch') { const ax = cyl(0.05, 0.05, 0.5, F.wood); ax.rotation.z = Math.PI / 2; ax.position.y = 0.3; g.add(ax); const dr = cyl(0.14, 0.14, 0.22, F.wood); dr.rotation.z = Math.PI / 2; dr.position.y = 0.3; g.add(dr); const r = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 5, 12), F.cloth); r.rotation.y = Math.PI / 2; r.position.y = 0.3; g.add(r); const hd = cyl(0.025, 0.025, 0.4, F.wood); hd.position.set(0.25, 0.1, 0); g.add(hd); band(0.3, 0.16); }
  else if (shape === 'plumb') { const s = cyl(0.008, 0.008, 0.7, F.cloth); s.position.y = -0.1; g.add(s); const bob = cyl(0.07, 0.01, 0.16, F.band || M('#5A5A60', { r: 0.4, m: 0.4 })); bob.position.y = -0.5; g.add(bob); const hd = box(0.12, 0.05, 0.05, F.wood); hd.position.y = 0.25; g.add(hd); }
  else if (shape === 'basket') { const b = cyl(0.3, 0.22, 0.3, F.leather, 10); b.position.y = -0.05; g.add(b); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 5, 14), F.wood); ring.rotation.x = Math.PI / 2; ring.position.y = 0.1; g.add(ring); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 5, 12, Math.PI), F.wood); hd.position.y = 0.12; g.add(hd); if (F.band) band(-0.12, 0.25); }
  if (F.spark) { const sp = new THREE.Mesh(new THREE.OctahedronGeometry(0.06), M('#FFE9A0', { e: '#FFD45A', ei: 1.4 })); sp.position.set(0.08, 0.7, 0.08); sp.name = 'b141-spark'; g.add(sp); }
  g.name = 'b141-tool'; return g;
}
/** a prop placed in the MODEL's space (upright, facing +z) around a bone's position, then carried by the bone (the bones' own axes differ) */
const V0 = new THREE.Vector3();
function attachAt(model, bone, obj) { model.updateMatrixWorld(true); bone.getWorldPosition(V0); model.worldToLocal(V0); obj.position.add(V0); model.add(obj); obj.updateMatrixWorld(true); bone.attach(obj); }
const VARC = (look, on) => { const v = look.vars && look.vars[on] && C.VARIANTS.find((x) => x.id === look.vars[on]); return v || null; };
/** the garments on the bones (slot → props); the finish of each garment by the same materials */
function wearProps(model, bones, look) {
  const out = [];
  const put = (bone, obj) => { const b = bones[bone] || bones[bone.replace(/\./g, '')]; if (b && obj) { obj.userData.b141 = 1; attachAt(model, b, obj); out.push(obj); } };
  const O = look.outfit || {};
  for (const [slot, id] of Object.entries(O)) {
    if (!id) continue;
    const f = (look.fin && look.fin[id]) || 'ragil', F = finishMats(f);
    if (id === 'base-band') { const v = VARC(look, 'base-band'); const t = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.05, 5, 18), M(v ? v.c : '#E9E1CC')); t.rotation.x = Math.PI / 2; t.position.y = 0.72; put('head', t); continue; }
    if (id === 'base-tunic') continue;   // (the robe's colour is the texture's: see robeOf)
    if (id === 'wear-1-1') { const a = cyl(0.3, 0.42, 0.56, F.leather, 6); a.scale.z = 0.1; a.position.set(0, -0.02, 0.33); a.rotation.x = -0.12; put('spine', a); const s = box(0.7, 0.06, 0.08, F.leather); s.position.set(0, 0.3, 0.33); put('spine', s); }   // the hewer's leather apron
    else if (id === 'wear-1-2') for (const s of ['l', 'r']) { const g = ball(0.16, F.leather); g.scale.set(1.1, 0.9, 1.1); put('hand.' + s, g); }   // gloves
    else if (id === 'wear-1-3') { const c = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), F.cloth); c.position.y = 0.66; put('head', c); const tail = box(0.5, 0.5, 0.04, F.cloth); tail.position.set(0, 0.45, -0.5); put('head', tail); }   // the sun cloth
    else if (id === 'wear-1-4') for (const s of ['l', 'r']) { const sd = box(0.32, 0.05, 0.5, F.leather); sd.position.set(0, -0.08, 0.06); put('foot.' + s, sd); const st = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.02, 4, 10), F.leather); st.rotation.x = Math.PI / 2; st.position.y = 0.02; put('foot.' + s, st); }   // sandals
    else if (id === 'wear-0-1') { const bag = cyl(0.17, 0.17, 0.7, F.leather); bag.rotation.z = 0.5; bag.position.set(0.05, 0.25, -0.42); put('chest', bag); const cap = cyl(0.18, 0.18, 0.06, F.wood); cap.rotation.z = 0.5; cap.position.set(0.22, 0.55, -0.42); put('chest', cap); }   // the scroll bag
    else if (id === 'wear-0-2') for (const s of ['l', 'r']) { const sl = cyl(0.17, 0.15, 0.36, F.cloth); sl.rotation.z = Math.PI / 2; sl.position.set(0, 0.16, 0); put('upperarm.' + s, sl); const tie = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 4, 10), F.leather); tie.rotation.y = Math.PI / 2; tie.position.set(0, 0.3, 0); put('upperarm.' + s, tie); }   // linen sleeves
    else if (id === 'wear-0-3') { const cs = box(0.3, 0.38, 0.1, F.wood); cs.position.set(0.45, -0.25, 0.08); put('spine', cs); }   // the wax tablets' case
    else if (id === 'wear-0-4' || id === 'excel-03') { const b = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 5, 18), id === 'excel-03' ? M('#7A4A26', { r: 0.45 }) : M('#B89A6A')); b.rotation.x = Math.PI / 2; b.position.y = -0.12; put('spine', b); if (id === 'excel-03') { const k = box(0.16, 0.14, 0.06, M('#C99A2E', { r: 0.3, m: 0.6 })); k.position.set(0, -0.12, 0.5); put('spine', k); } }   // the woven belt · the master's belt
    else if (id === 'excel-02') { const c = cyl(0.5, 0.56, 0.36, M('#F4EFE2', { r: 0.6 }), 12); c.position.y = 0.86; put('head', c); const b = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.035, 5, 16), M('#C99A2E', { r: 0.3, m: 0.6 })); b.rotation.x = Math.PI / 2; b.position.y = 0.76; put('head', b); }   // the carved head cover
  }
  return out;
}
const robeOf = (look) => { if (look.outfit && look.outfit.body === 'excel-01') return '#FBF9F3'; const v = VARC(look, 'base-tunic'); return v ? v.c : null; };

/** dress one kohen (its meshes and bones) in a look → a function that takes it all off again */
export function dress(model, look) {
  const bones = {}, meshes = []; model.traverse((n) => { if (n.name) bones[n.name] = bones[n.name] || n; if (n.isMesh) meshes.push(n); });
  const L = look.look || C.LOOKS[0];
  const added = [];
  for (const m of meshes) {
    if (!m.userData.b141base) m.userData.b141base = { map: m.material.map, mat: m.material };
    const base = m.userData.b141base; if (!base.map || !base.map.image) continue;
    const isBody = /Body/.test(m.name) || /Body/.test(m.parent && m.parent.name || '');
    const isHead = /Head/.test(m.name) || /Head/.test(m.parent && m.parent.name || '');
    const tex = recolor(base.map.image, m.name, { skin: L.skin, hair: isHead ? L.hair : null, robe: isBody ? robeOf(look) : null });
    if (!m.userData.b141mat) { m.userData.b141mat = base.mat.clone(); }
    m.userData.b141mat.map = tex; m.userData.b141mat.needsUpdate = true; m.material = m.userData.b141mat;
  }
  const covered = ['wear-1-3', 'excel-02'].includes((look.outfit || {}).head);
  if (bones.head && L.style !== 'short') { const h = hairProps(L.style, L.hair, covered); attachAt(model, bones.head, h); added.push(h); }
  added.push(...wearProps(model, bones, look));
  if (look.tool) { const it = C.byId(look.tool); const hs = bones.handslotr || bones.handr || bones['handslot.r']; if (it && hs) { const t = toolMesh(it.shape, (look.fin && look.fin[look.tool]) || 'ragil'); t.scale.setScalar(0.8); t.position.set(0, -0.15, 0.08); attachAt(model, hs, t); added.push(t); } }
  return () => { for (const a of added) { try { a.parent && a.parent.remove(a); } catch (e) { /* */ } } };
}

/** the stage (the lobby's centre, the collection's left 40%): our own small renderer, a round spotlight, a slow idle, drag to turn */
export function createStage(canvas, o = {}) {
  // ── m168p ── (ירון 17.12: "הדמות הישנה בטבלאות עדיין שם. גם התחתית שהיא עומדת עליה קטועה בצדדים. לתקן כל האזור הזה"): the old
  // KayKit kohen is deleted from the stage; the player's own Meshy hero (gibor.js, the one he walks the world as) stands on it, and
  // the camera always frames the whole disc (its distance follows the canvas' width, so a narrow card no longer cuts its sides)
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  R.setPixelRatio(Math.min(2, globalThis.devicePixelRatio || 1)); R.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#FFF6E6', '#6A5A48', 1.6));
  const key = new THREE.DirectionalLight('#FFF2DA', 2.4); key.position.set(2, 5, 4); scene.add(key);
  const rim = new THREE.DirectionalLight('#9FC4FF', 1.0); rim.position.set(-3, 3, -4); scene.add(rim);
  const DISC = 1.1;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(DISC, DISC + 0.08, 0.12, 48), new THREE.MeshStandardMaterial({ color: o.disc || '#E9D9B0', roughness: 0.7 })); disc.position.y = -0.06; scene.add(disc);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(DISC + 0.05, 0.035, 6, 56), new THREE.MeshStandardMaterial({ color: '#E8B83A', roughness: 0.35, metalness: 0.5, emissive: '#6A4A08', emissiveIntensity: 0.4 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.0; scene.add(ring);
  const H = 2.45, cam = new THREE.PerspectiveCamera(28, 1, 0.1, 60), aim = new THREE.Vector3(0, H * 0.5, 0);
  const holder = new THREE.Group(); scene.add(holder);
  let F = null, yaw = o.yaw || 0.35, vyaw = 0, raf = 0, alive = true, last = 0;
  const ACT = { Idle: 'idle', Cheer: 'cheer', Interact: 'pickup', Victory: 'cheer', Wave: 'cheer' };
  const st = { ready: Promise.resolve().then(() => {
    F = createDmut(giborA(), { scene: holder, sun: false, blob: false, vary: false, height: H });
    return F.ready.then((ok) => { if (ok) F.root.traverse((n) => { if (n.isMesh) n.frustumCulled = false; }); return !!ok && alive; });
  }) };
  function play(name, once) { if (!F) return; const a = ACT[name] || 'idle'; F.play(a, { once: !!once && a !== 'idle', restart: true, then: 'idle' }); }
  let undress = null, wantLook = null;
  st.ready.then((ok) => { if (ok && wantLook) set(wantLook); });
  function set(look) { wantLook = look; if (!look || !F || !F.loaded) return; try { if (undress) undress(); undress = dressDmut(F, look, lvOpts(look, 'hand')); } catch (e) { console.warn('[b141] stage look', e && e.message); } }
  function setOld() { /* (the looks dressed the old model's bones; the Meshy hero wears his own clothes) */ }
  function resize() {
    const w = canvas.clientWidth || 300, h = canvas.clientHeight || 300; R.setSize(w, h, false);
    cam.aspect = w / h;
    // (the whole disc and the whole figure: the distance that fits the disc's width and the figure's height, whichever is farther)
    const tv = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), th = tv * cam.aspect;
    const dist = Math.max((DISC + 0.2) / th + DISC * 0.6, (H * 0.5 + 0.2) / tv + 0.3);
    cam.position.set(0, aim.y + 0.55, dist); cam.lookAt(aim); cam.updateProjectionMatrix();
  }
  function frame(t) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    if (!canvas.isConnected || canvas.offsetParent === null) return;
    if (F) F.update(dt);
    yaw += vyaw * dt; vyaw *= Math.pow(0.04, dt); if (Math.abs(vyaw) < 0.02) { yaw += ((o.yaw || 0.35) - yaw) * Math.min(1, dt * 0.6) * (o.home === false ? 0 : 1); }
    holder.rotation.y = yaw;
    R.render(scene, cam);
  }
  // drag to turn (§4: "גרירה באצבע מסובבת אותו")
  let dx0 = null;
  const pd = (e) => { dx0 = e.clientX; try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* */ } };
  const pm = (e) => { if (dx0 == null) return; const d = e.clientX - dx0; dx0 = e.clientX; yaw += d * 0.012; vyaw = d * 0.6; };
  const pu = () => { dx0 = null; };
  if (o.drag !== false) { canvas.addEventListener('pointerdown', pd); canvas.addEventListener('pointermove', pm); canvas.addEventListener('pointerup', pu); canvas.addEventListener('pointercancel', pu); canvas.style.touchAction = 'none'; }
  resize(); raf = requestAnimationFrame(frame);
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => resize()) : null; if (ro) ro.observe(canvas);
  return {
    ready: st.ready, set, play, resize, spin: (v) => { vyaw = v; },
    get model() { return F && F.model; },
    dispose() { alive = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (F) F.destroy(); try { R.dispose(); R.forceContextLoss(); } catch (e) { /* */ } },
  };
}

/** ── tzevet-10 ── the hero who walks the world (stages.js, hero-dmut.js): dressed once a model, again whenever the look changes */
let gUndress = null, gModel = null, gKey = '';
export function dressWorld(look) {
  const F = globalThis.__GIBOR; if (!F || !F.loaded || !F.model || !look) return false;
  const key = F.id + JSON.stringify([look.look && look.look.id, look.outfit, look.tool, look.fin, look.vars]); if (gModel === F.model && gKey === key) return true;
  if (gUndress) gUndress(); gModel = F.model; gKey = key; gUndress = /^(yeled|yalda)/.test(F.id) ? dressDmut(F, look, lvOpts(look, 'belt')) : null; return true;
}
/** the same child standing in an act */
export function dressFig(F, look) { return F && F.model && look && /^(yeled|yalda)/.test(F.id || '') ? dressDmut(F, look, lvOpts(look, 'belt')) : null; }
/** the world's kohen (hero35) in the chosen look: his face and hair, the work outfit; the priestly cap and sash off while building (§7) */
let heroUndress = null;
export function applyToHero(api, look) {
  try {
    if (!api || !api.root || !api.loaded) return false;
    if (api.dmut && api.fig && api.fig.loaded) { if (heroUndress) heroUndress(); heroUndress = /^(yeled|yalda)/.test(api.fig.id) ? dressDmut(api.fig, look, lvOpts(look, 'belt')) : null; return true; }   // ── tzevet-10 ── (only while he builds: the shift's young kohen keeps the priestly garments)
    if (api.dmut) return false;   // ── m168 ── the Meshy kohen wears his own garments (the work outfit's props fit the KayKit bones only) ── /m168 ──
    const model = api.root.children.find((c) => c.isObject3D) || api.root;
    if (heroUndress) heroUndress();
    api.root.traverse((n) => { if (n.name === 'cap35' || n.name === 'sash35' || (n.isMesh && n.geometry && n.geometry.type === 'TorusGeometry' && n.parent && n.parent.name === 'head' && !n.userData.b141)) n.visible = false; });
    heroUndress = dress(model, look);
    return true;
  } catch (e) { console.warn('[b141] hero look', e && e.message); return false; }
}
