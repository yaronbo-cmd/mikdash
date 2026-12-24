/* ── slice1 ── h165/slice1-bkia.js — the vertical slice of stage 1's first work, "מבקעים את הסלע", IN a living world (the owner, 20.12:
 * "אין עולם … כל המשחקונים מרגישים כמו פאזל של לבנים מרובעות על מסך נפרד"; the test: would a child of 10 want to play it again tomorrow).
 * The rules stay m165-bkia.js's, the touch stays act165-bkia.js's; this file only puts the work into the world:
 *  · a bedrock shelf (not a boulder): a limestone slab with a stone texture (mottled, specks, weathered patches, the old pick marks),
 *    chiselled (bevelled) edges, its FREE FACE on the far side, where an older cut left a step down; the vein (העורק) a dark band in it;
 *  · the gold ghost of the block the wall needs ON the rock (a gold frame lying in the slab), the live gold shadow of the block that will
 *    come out and the grey of the step that stays (spec v7 §3);
 *  · the wedges as iron (or wood) wedges standing in the line, sinking a notch at a time; their notches are cut in the wedge's side, so a
 *    notch driven is a notch under the stone; the crack between them a dark cut that widens, with its shadowed lip;
 *  · THE PLAYER'S KOHEN on the shelf behind the line, working: he sets each wedge with the mallet, swings the sledge on the wedge struck
 *    (the old rig's own 'split' stroke, two-bone IK to the head, the Meshy body over it), steps from wedge to wedge, stands proud at the
 *    split; chips and dust where the iron meets the iron;
 *  · the world around it: a second shelf with two masons at work (the Meshy "Heavy_Hammer_Swing" clip, a Meshy hammer in the hand) and a
 *    carrier going to and fro (the carry clip) — nobody stands idle; the beams beyond the face; the Upper City, its wall and the sky
 *    behind (the world's own, seen because the camera is lower and wider than before);
 *  · at the split the block is cut out of the slab along the child's own line and slides out over the face onto the beams, and STAYS in
 *    the world after the act (until this act is played again at the same station);
 *  · the camera over the kohen's right shoulder, ~28° down, easing in from the walking view (act3d's shot, 1.8 s).
 * `?slice1=0` restores the act exactly as build 165 had it (every old line is kept in act165-bkia.js). ── /slice1 ── */
import * as THREE from 'three';
import { CUT012 } from '../olam/tnu-cut012.js';   // ── bitul 0–2 ── ── /bitul ──
import { createDmut, idFor, GOVA, dmutOn } from '../dmuyot/index.js';
import { kliMesh, kelimOn } from '../dmuyot/kelim.js';

export const slice1On = () => { try { return new URLSearchParams(location.search).get('slice1') !== '0'; } catch (e) { return true; } };

/** sizes in amot (the player's kohen is drawn 1.6 × life: 6.6 amot; the shelf is sized to his reach) */
const COURSE = 1.9, BEAM = 0.28;   // the block's height (one course) and the beams under it
export const SL1 = Object.freeze({ unit: 2.3, halfL: 3.7, W: 10.4, D: 12, H: 2.2, protrude: 1.15, notch: 0.22, wedgeH: 1.75 });

// ── the persistent pieces (a split block on its beams, the slab that stayed), by station, and their floors for the kohen's feet ──
const KEEP = new Map();          // station → { g, floors: [{ poly: [[x, z]…], y }] }
let hookPrev = null;
function floorAt(x, z) {
  for (const f of LIVE.floors) if (inPoly(f.poly, x, z)) return f.y;
  if (hookPrev) { try { return hookPrev(x, z); } catch (e) { return null; } }
  return null;
}
const LIVE = { floors: [] };
function inPoly(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1] || 1e-9) + a[0]) c = !c; } return c; }
function installHook(X) {
  try { const S0 = X.stages; if (!S0 || !S0.floorHook) return; const now = S0.floorHookOf ? S0.floorHookOf() : null; if (now === floorAt) return; hookPrev = now; S0.floorHook(floorAt); } catch (e) { /* */ }
}

// ── a seeded random ──
function rng(seed) { let s = (seed | 0) * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

// ── the stone's look: a tileable limestone (meleke) canvas: mottling in five octaves, specks, grey weathered patches, the old pick marks ──
const TEX = new Map();
function stoneTex(kind = 'old') {
  if (TEX.has(kind)) return TEX.get(kind);
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
  const r = rng(kind === 'old' ? 17 : kind === 'cut' ? 29 : 41);
  const oct = [4, 8, 16, 32, 64].map((s) => ({ s, v: Float32Array.from({ length: s * s }, r) }));
  const at = (o, x, y) => { const s = o.s, fx = (x / N) * s, fy = (y / N) * s, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0; const i = (a, b) => o.v[(((b % s) + s) % s) * s + (((a % s) + s) % s)]; const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty); return (i(x0, y0) * (1 - sx) + i(x0 + 1, y0) * sx) * (1 - sy) + (i(x0, y0 + 1) * (1 - sx) + i(x0 + 1, y0 + 1) * sx) * sy; };
  const W8 = [0.34, 0.26, 0.18, 0.13, 0.09];
  const base = kind === 'cut' ? [232, 220, 192] : kind === 'iron' ? [96, 94, 92] : [214, 196, 160];
  const img = g.createImageData(N, N), d = img.data;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let n = 0; for (let k = 0; k < 5; k++) n += at(oct[k], x, y) * W8[k];
    let sh = (n - 0.5) * (kind === 'cut' ? 70 : 110);
    if (r() < 0.035) sh -= 18 + r() * 26; else if (r() < 0.02) sh += 16;
    let R = base[0] + sh, G = base[1] + sh * 0.95, B = base[2] + sh * 0.85;
    if (kind === 'old') { const w = at(oct[1], x + 40, y + 90); if (w > 0.62) { const k = Math.min(1, (w - 0.62) * 3.2) * 0.55; R = R * (1 - k) + 150 * k; G = G * (1 - k) + 146 * k; B = B * (1 - k) + 134 * k; } const rust = at(oct[2], x + 7, y + 31); if (rust > 0.7) { const k = (rust - 0.7) * 1.4; R += 22 * k; G += 6 * k; B -= 14 * k; } }
    const i = (y * N + x) * 4; d[i] = Math.max(0, Math.min(255, R)); d[i + 1] = Math.max(0, Math.min(255, G)); d[i + 2] = Math.max(0, Math.min(255, B)); d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  if (kind !== 'iron') {
    // the pick marks of the old cut: short parallel strokes in rows (fresh: sharper, more)
    g.lineCap = 'round';
    for (let row = 0; row < 14; row++) {
      const y0 = row * 19 + r() * 6, slant = (row % 2 ? 1 : -1) * (0.5 + r() * 0.3);
      for (let k = 0; k < 16; k++) { const x = r() * N, y = y0 + r() * 8, L = 5 + r() * 7; g.strokeStyle = `rgba(80,62,38,${kind === 'cut' ? 0.32 : 0.2})`; g.lineWidth = 1.2 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + L * slant, y + L); g.stroke(); g.strokeStyle = 'rgba(255,248,230,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 1.2, y); g.lineTo(x + 1.2 + L * slant, y + L); g.stroke(); }
    }
    // a few hairline fissures
    for (let k = 0; k < 5; k++) { g.strokeStyle = 'rgba(70,52,30,.28)'; g.lineWidth = 1; g.beginPath(); let x = r() * N, y = r() * N; g.moveTo(x, y); for (let s = 0; s < 6; s++) { x += (r() - 0.5) * 40; y += r() * 26; g.lineTo(x, y); } g.stroke(); }
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.33, 0.33); t.anisotropy = 4;
  try { t.colorSpace = THREE.SRGBColorSpace; } catch (e) { /* */ }
  TEX.set(kind, t); return t;
}
/** a ragged dark band (the vein) / a crack's soft lip: alpha in a canvas */
function bandTex() {
  if (TEX.has('band')) return TEX.get('band');
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 32; const g = cv.getContext('2d'); const r = rng(5);
  for (let x = 0; x < 256; x += 2) { const w = 7 + r() * 7 + Math.sin(x / 13) * 3; const a = 0.55 + r() * 0.35; g.fillStyle = `rgba(74,52,30,${a})`; g.fillRect(x, 16 - w, 2, w * 2); g.fillStyle = 'rgba(48,32,16,.7)'; g.fillRect(x, 16 - w * 0.35, 2, w * 0.7); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; TEX.set('band', t); return t;
}

/** clip a polygon [[u, v]…] to the side of the line through (pu, pv) with direction (du, dv) where cross ≥ 0 (keep = +1) or ≤ 0 (−1) */
function clip(P, pu, pv, du, dv, keep) {
  const side = (q) => keep * (du * (q[1] - pv) - dv * (q[0] - pu));
  const out = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], sa = side(a), sb = side(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) { const k = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
  }
  return out;
}

/**
 * makeSlice1(A, X, getM) → the slice's world for one act. A: act3d's act (A.G, A.ground, A.scr, A.rock), X: the director, getM: the model.
 */
export function makeSlice1(A, X, getM) {
  const R = A.rock, K = SL1;
  // the frame: f = outward (from the Mount's middle through the rock, toward the valley and the city), r = the camera's right
  const L0 = Math.hypot(R.x, R.z) || 1, f = { x: R.x / L0, z: R.z / L0 }, rr = { x: -f.z, z: f.x };
  const w2 = (u, v) => ({ x: R.x + rr.x * u + f.x * v, z: R.z + rr.z * u + f.z * v });
  const yawOut = Math.atan2(f.x, f.z);
  const S = { top: 0, base: 0, faceG: 0, slab: null, outline: null, wedges: [], sinkV: [], chips: [], workers: [], carrier: null, ghost: null, shadow: null, step: null, cracks: null, crackKey: '', lineKey: '', split: null, splitT: -1, pieces: null, t: 0, keepG: null, hard: [] };
  const G = new THREE.Group(); G.name = 'slice1'; A.G.add(G);
  const matOld = new THREE.MeshStandardMaterial({ map: stoneTex('old'), roughness: 0.93, metalness: 0, color: '#E6DCCB' });
  const matCut = new THREE.MeshStandardMaterial({ map: stoneTex('cut'), roughness: 0.9, metalness: 0, color: '#F2ECE0' });

  // ── the ground: sampled BEFORE the kohen's floor goes on the slab ──
  function ground() {
    let lo = 1e9, hi = -1e9; const pts = [];
    for (const u of [-K.W / 2, 0, K.W / 2]) for (const v of [-K.D / 2, 0, K.D / 2]) { const p = w2(u, v); const y = A.ground(p.x, p.z); pts.push(y); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const pf = w2(0, K.D / 2 + 3), yf = A.ground(pf.x, pf.z);
    return { lo, hi, face: yf };
  }
  /** the slab's outline (u, v): the free face (far, v = +D/2) straight, the other sides ragged as bedrock */
  function outline() {
    const r = rng(7 + Math.round(R.x)), P = [], hw = K.W / 2, hd = K.D / 2;
    P.push([-hw, hd], [hw, hd]);                                               // the free face (an older cut)
    for (let k = 1; k <= 4; k++) P.push([hw + (r() - 0.3) * 0.7, hd - (k * K.D) / 5]);   // the right side, ragged
    for (let k = 0; k <= 5; k++) P.push([hw - (k * K.W) / 5 + (r() - 0.5) * 0.5, -hd - r() * 0.9]);   // the near side
    for (let k = 4; k >= 1; k--) P.push([-hw - (r() - 0.3) * 0.7, hd - (k * K.D) / 5]);  // the left side
    return P;
  }
  /** a prism from a polygon in (u, v), its top at y0, its bottom at y1, chiselled (bevelled) edges */
  function prism(P, y0, y1, mat, bevel = 0.14) {
    const sh = new THREE.Shape(P.map(([u, v]) => new THREE.Vector2(-u, v)));
    const depth = Math.max(0.2, y0 - y1 - 2 * bevel);
    const geo = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 1 });
    geo.rotateX(Math.PI / 2);   // the shape onto the ground plane, extruded downward
    const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
    const H = new THREE.Group(); H.rotation.y = yawOut; H.position.set(R.x, y0 - bevel, R.z); H.add(m);
    return H;
  }
  /** a flat polygon lying on the slab's top (overlays): y over the top */
  function flat(P, mat, dy = 0.03) {
    const sh = new THREE.Shape(P.map(([u, v]) => new THREE.Vector2(-u, v)));
    const geo = new THREE.ShapeGeometry(sh); geo.rotateX(Math.PI / 2);   // (its face turns down: the overlays' materials are two-sided)
    const m = new THREE.Mesh(geo, mat); m.renderOrder = 3;
    const H = new THREE.Group(); H.rotation.y = yawOut; H.position.set(R.x, S.top + dy, R.z); H.add(m); return H;
  }
  const topPoly = (P) => P.map(([u, v]) => { const p = w2(u, v); return [p.x, p.z]; });

  function build() {
    globalThis.__SLICE_INWORLD = (globalThis.__SLICE_INWORLD || 0) + 1;   // ── prusa1 ── (no full-screen word: the crew cheers in the world) ── /prusa1 ──
    const gr = ground(); S.faceG = gr.face;
    S.top = Math.max(gr.hi + 1.05, gr.face + K.H); S.base = Math.min(gr.lo, gr.face) - 1.2;
    A.top = S.top;
    S.outline = outline();
    S.slab = prism(S.outline, S.top, S.base, matOld); G.add(S.slab);
    // the vein: a ragged dark band across the top (its place and angle the configuration's: the model's grain)
    const vm = new THREE.MeshBasicMaterial({ map: bandTex(), transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
    S.vein = new THREE.Group(); S.vein.rotation.y = yawOut; G.add(S.vein);
    S.veinM = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.62), vm); S.veinM.rotation.x = -Math.PI / 2; S.veinM.renderOrder = 2; S.vein.add(S.veinM);
    S.beams = [];
    // the gold ghost of the block the wall needs (a gold frame lying in the slab at its length from the free face, its top just over the
    //  stone), the live shadow of the block that will come out (gold) and of the step that stays (grey)
    S.ghost = new THREE.Group(); G.add(S.ghost);
    S.ghostMat = new THREE.MeshBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0.85, depthWrite: false });
    const ov = (c, o, k) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: k });
    S.ghostFill = ov('#FFD86A', 0.22, -1);
    S.shadowMat = ov('#FFE08A', 0.28, -3);
    S.stepMat = ov('#4A3A28', 0.16, -3);
    S.crackMat = ov('#1A1008', 0.95, -5);
    S.lipMat = ov('#4A3018', 0.45, -4);
    S.goldMat = ov('#FFD86A', 0.8, -6);
    S.hardMat = ov('#4C4C56', 0.55, -2);
    // the world around: the other masons and the carrier
    people(); partner();
    // what the world laid on this ground before (the rock's yard sheet, draped on the ground as it was) and the management flag of this
    //  station stand where the slab and the camera are now: out while the act is on, back at its end
    hideNear();
    // the kohen's feet on the slab while the act is on (only then: the world's own sheets and roads, rebuilt later, keep the ground)
    LIVE.floors = [{ poly: topPoly(S.outline), y: S.top }];
    installHook(X);
    // a split block of an earlier play at this station goes (a new rock stands here now)
    const old = KEEP.get(A.station || 'x'); if (old) { try { old.g.parent && old.g.parent.remove(old.g); } catch (e) { /* */ } KEEP.delete(A.station || 'x'); }
  }

  function hideNear() {
    S.hidden = S.hidden || []; S.scaled = S.scaled || []; S.pushed = S.pushed || new Set();
    const poly = topPoly(S.outline.map(([u, v]) => [u * 1.08, v * 1.08]));
    try {
      X.scene.traverse((o) => {
        const n = o.name || '';
        // the station's management flag (it raises itself every frame: it is made tiny, not hidden)
        if (n === 'n150-flag:' + (A.station || 'sw:rock') && !S.scaled.includes(o)) { S.scaled.push(o); o.userData.s1Scale = o.scale.x; o.scale.setScalar(1e-3); return; }
        if (!o.visible || S.hidden.includes(o) || !o.geometry) return;
        // the rock's yard sheet, draped on the ground: out
        if (n === 'h139-ground') { o.geometry.computeBoundingSphere(); const c = o.geometry.boundingSphere.center; if (Math.hypot(c.x - R.x, c.z - R.z) < 22) S.hidden.push(o); return; }
        // the quarry road passes here: where it crosses the slab it goes under the stone (the world rebuilds it whole after the act)
        if (n === 'h139-road' && !S.pushed.has(o.geometry)) { S.pushed.add(o.geometry); const p = o.geometry.attributes.position; let ch = false; for (let i = 0; i < p.count; i++) { if (inPoly(poly, p.getX(i), p.getZ(i))) { p.setY(i, Math.min(p.getY(i), S.top - 0.8)); ch = true; } } if (ch) { p.needsUpdate = true; o.geometry.computeBoundingSphere(); } }
      });
    } catch (e) { /* */ }
    for (const o of S.hidden) o.visible = false;
  }
  // (the world may rebuild its sheets while the act is on: looked for again twice a second)
  // ── the people around: two masons at a second shelf (left, beyond), and a carrier going to and fro ──
  function people() {
    if (!dmutOn()) return;
    const H0 = GOVA.adam * 1.25;   // (they stand nearer the camera's scale of the player's kohen, who is drawn 1.6 × life)
    const spots = [{ u: -14.5, v: 5.5, face: 0.9 }, { u: -19.5, v: 12, face: 2.2 }];
    spots.forEach((s, k) => {
      const p = w2(s.u, s.v), y = A.ground(p.x, p.z);
      // his rough stone, waist high, that he dresses
      const st = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.6, 2.2), matCut); const dir = yawOut + s.face; const q = { x: p.x + Math.sin(dir) * 2.4, z: p.z + Math.cos(dir) * 2.4 };
      st.position.set(q.x, A.ground(q.x, q.z) + 0.75, q.z); st.rotation.y = dir; st.castShadow = st.receiveShadow = true; G.add(st);
      const F = createDmut(idFor('avoda', 3 + k * 5), { scene: G, height: H0, act: 'hammer', crew: true });
      F.root.position.set(p.x, y, p.z); F.root.rotation.y = dir;
      F.ready.then(() => { F.play('hammer', { at: k * 0.37, speed: 0.9 + k * 0.12 }); hammerIn(F); });
        S.workers.push(F);
    });
    // the third: he gathers the chips of the shelf into a basket (bends, picks up, again)
    { const p = w2(-8.8, -3.2), y = A.ground(p.x, p.z), dir = yawOut + Math.PI / 2 + 0.5;
      const F = createDmut(idFor('avoda', 8), { scene: G, height: H0, act: 'pickup', crew: true }); F.root.position.set(p.x, y, p.z); F.root.rotation.y = dir;
      F.ready.then(() => F.play('pickup', { once: false, at: 0.2 })); S.workers.push(F);
      if (kelimOn()) { try { const b = kliMesh('k09-sal-netzarim', { h: 1.1 }); const q = { x: p.x + Math.sin(dir + 0.9) * 1.6, z: p.z + Math.cos(dir + 0.9) * 1.6 }; b.position.set(q.x, A.ground(q.x, q.z), q.z); G.add(b); } catch (e) { /* */ } }
      for (let k = 0; k < 9; k++) { const c = new THREE.Mesh(new THREE.TetrahedronGeometry(0.22 + (k % 3) * 0.08, 0), matCut); const q = { x: p.x + Math.sin(dir) * (1.2 + (k % 4) * 0.4) + (k - 4) * 0.25, z: p.z + Math.cos(dir) * (1.2 + (k % 3) * 0.5) }; c.position.set(q.x, A.ground(q.x, q.z) + 0.1, q.z); c.rotation.set(k, k * 2, 0); c.castShadow = true; G.add(c); } }
  }
  // ── the partner (ירון 22.12: "בראש ובראשונה פתור את בעיית הבדידות"): יואב החצב stands at the line's far end, ON the slab with the
  //  child. He does not do the child's work (the owner's figures law: no worker finishes a job alone): he answers it. A blow of the
  //  child → he swings once in the same beat on the stone beside the line; the split → he and the masons cheer, then go on. He speaks
  //  in a bubble over his head (a word, not a lecture). ──
  function partner() {
    if (!dmutOn()) return;
    const H0 = GOVA.adam * 1.25, q = w2(K.halfL + (CUT012 ? 0.45 : 1.2), K.D / 2 - 2.5 * K.unit + 0.6)   /* ── bitul 0–2 ── (the physics eye 23.12: 0.3 amot from the slab's edge, a foot over the drop; now a full amah in) ── /bitul ── */, c = w2(0, K.D / 2 - 2.5 * K.unit);
    const F = createDmut('banai-chason', { scene: G, height: H0, act: 'idle' });   // (a worker, not a young kohen)
    F.root.position.set(q.x, S.top, q.z); F.root.rotation.y = Math.atan2(c.x - q.x, c.z - q.z);
    F.ready.then(() => { F.play('idle'); hammerIn(F); });
    S.workers.push(F); S.mate = { F, swings: 0, said: {} };
    bubble('בוא, תעזור לי. מותחים קו לאורך הסלע', 4200);
  }
  /** his bubble: a DOM label over his head, projected every frame (dropped with the act) */
  function bubble(text, ms = 3000) {
    const M8 = S.mate; if (!M8) return;
    try {
      if (!M8.el) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;z-index:60;pointer-events:none;transform:translate(-50%,-100%);background:#FFF8E6;color:#3A2A14;font:700 17px/1.25 system-ui,sans-serif;direction:rtl;padding:7px 12px;border-radius:14px;border:2px solid #C9A25A;box-shadow:0 3px 10px rgba(0,0,0,.25);max-width:260px;text-align:center;white-space:normal;transition:opacity .25s'; document.body.appendChild(d); M8.el = d; }
      M8.el.textContent = text;   // (ירון 22.12: no name, only the instruction) ── tzevet-5: a line break (R16) ──
        M8.el.style.opacity = '1'; M8.until = S.t + ms / 1000;
    } catch (e) { /* */ }
  }
  function bubbleFrame() {
    const M8 = S.mate; if (!M8 || !M8.el) return;
    if (S.t > M8.until) { M8.el.style.opacity = '0'; return; }
    try { const v = new THREE.Vector3(); M8.F.root.getWorldPosition(v); v.y += GOVA.adam * 1.25 + 0.9; v.project(X.camera); const W = innerWidth, H = innerHeight; M8.el.style.left = ((v.x + 1) / 2 * W) + 'px'; M8.el.style.top = ((1 - v.y) / 2 * H) + 'px'; M8.el.style.display = v.z < 1 ? 'block' : 'none'; } catch (e) { /* */ }
  }
  /** the child struck: the partner swings in the same beat (on the stone beside the line, never on the child's wedge) */
  function mateBlow(clean) {
    const M8 = S.mate; if (!M8) return; M8.swings++;
    setTimeout(() => { try { M8.F.play('hammer', { restart: true, once: true, speed: 1.15 }); setTimeout(() => { try { M8.F.play('idle'); } catch (e) { /* */ } }, 1500); } catch (e) { /* */ } }, 420);
    if (M8.swings === 1) bubble('ככה! מכה ואני אחריך', 2600);
    else if (M8.swings === 4) bubble(clean ? 'שומע את הצליל? מכה נקייה' : 'באמצע הראש, ישר', 2600);
    else if (M8.swings === 9) bubble('הסדק הולך. עוד קצת', 2400);
  }
  function mateSplit() {
    bubble('יצא! זאת האבן שלך. הבנאים מחכים לה בחומה', 4500);
    for (const F of S.workers) { try { F.play('cheer', { restart: true }); } catch (e) { /* */ } }
    setTimeout(() => { S.workers.forEach((F, k) => { try { F.play(F === (S.mate && S.mate.F) ? 'idle' : k < 2 ? 'hammer' : 'pickup', { restart: true, once: false }); } catch (e) { /* */ } }); }, 3200);
  }
  /** a Meshy hammer in a mason's right hand */
  function hammerIn(F) {
    if (!kelimOn()) return;
    try {
      const b = F.bone('handR'); if (!b) return;
      const k = kliMesh('23-patish-v4', { h: 1.1 }); const s = new THREE.Vector3(); b.updateWorldMatrix(true, false); b.getWorldScale(s);
      k.scale.setScalar(1 / Math.max(1e-3, s.y)); k.rotation.set(Math.PI / 2, 0, 0); k.position.set(0, 0.08 / Math.max(1e-3, s.y), 0); b.add(k);
    } catch (e) { /* (no hammer: the swing alone) */ }
  }

  // ── the line, the wedges, the crack: all on the slab's top, in (u, v) ──
  /** the model's line: p units from the free face, ang degrees; t ∈ [−1, 1] along it → (u, v) */
  const lineUV = (p, ang, t) => { const a = (ang * Math.PI) / 180; return [Math.cos(a) * t * K.halfL, K.D / 2 - p * K.unit + Math.sin(a) * t * K.halfL]; };
  const lineW = (p, ang, t, dy = 0) => { const [u, v] = lineUV(p, ang, t), q = w2(u, v); return { x: q.x, y: S.top + dy, z: q.z }; };
  const tOf = (i, n) => (n === 1 ? 0 : -0.8 + (1.6 * i) / (n - 1));
  /** an iron (or wood) wedge: a tapered blade, a mushroomed head, its 4 notches cut in the side that faces the camera */
  function wedgeMesh(kind) {
    const g = new THREE.Group();
    const iron = kind !== 'wood';
    const body = new THREE.MeshStandardMaterial({ color: iron ? '#5A5A5E' : '#9A6A38', roughness: iron ? 0.55 : 0.85, metalness: iron ? 0.45 : 0 });
    const headM = new THREE.MeshStandardMaterial({ color: iron ? '#A8A8AE' : '#B88A50', roughness: 0.45, metalness: iron ? 0.6 : 0 });
    const bl = new THREE.BoxGeometry(0.95, K.wedgeH, 0.42, 1, 2, 1); const p = bl.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { p.setX(i, p.getX(i) * (0.25 + 0.75 * (1 + (2 * y) / K.wedgeH))); p.setZ(i, p.getZ(i) * 0.55); } }
    bl.computeVertexNormals();
    const m = new THREE.Mesh(bl, body); m.position.y = -K.wedgeH / 2; m.castShadow = true; g.add(m);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.22, 0.6), headM); hd.position.y = 0.0; hd.castShadow = true; g.add(hd);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 0.12, 8), headM); cap.scale.set(1.1, 1, 0.6); cap.position.y = 0.15; g.add(cap);
    // the 4 notches: light ticks down the side, 0.22 amah apart from the head down (each notch driven takes one under the stone)
    const tick = new THREE.MeshBasicMaterial({ color: '#F2E8D0' });
    for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.05), tick); t.position.set(0, -0.3 - k * K.notch, -0.23); g.add(t); }
    g.userData.body = body;
    // ── prusa1 ── an iron wedge is the Meshy wedge (33): point down, its butt where the code head was; the notches stay on its face
    if (iron && kelimOn()) {
      try {
        const w = new THREE.Group(); w.rotation.z = -Math.PI / 2; w.position.set(-0.38, -0.78, 0);
        const km = kliMesh('33-teriz-v4', { h: 0.76 }); w.add(km); g.add(w);
        km.userData.kli.ready.then(() => { m.visible = false; hd.visible = false; cap.visible = false; }).catch(() => { /* (the code wedge stays) */ });
        g.children.forEach((c) => { if (c.geometry && c.geometry.type === 'BoxGeometry' && c.material === tick) c.position.z = -0.4; });
      } catch (e) { /* (the code wedge) */ }
    }
    // ── /prusa1 ──
    return g;
  }
  /** a wedge set on the line (the model's i): stands with its head SL1.protrude over the stone, its blade along the line */
  function addWedge(i) {
    if (i === 0) bubble('יפה. עכשיו טריזים לאורך הקו', 2600);
    const M = getM(); const n = M.wedges.length, w = M.wedges[i];
    const foot = lineW(M.p, M.ang, tOf(i, n));
    const g = wedgeMesh(w.kind); g.position.set(foot.x, S.top + K.protrude + 0.6, foot.z);   // (it drops in: see frame)
    const a = (M.ang * Math.PI) / 180; g.rotation.y = yawOut + a;   // (its blade along the line, its notched side toward the camera)
    G.add(g); S.wedges[i] = g; S.sinkV[i] = { y: S.top + K.protrude, cur: S.top + K.protrude + 0.6 };
    if (w.hard) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.85, 10), S.hardMat); d.rotation.x = -Math.PI / 2; d.position.set(foot.x, S.top + 0.025, foot.z); d.renderOrder = 2; G.add(d); S.hard.push(d); }
    try { X.dust(foot.x, S.top + 0.1, foot.z, 4, 1.2); } catch (e) { /* */ }
  }
  /** the wedge sinks to its notch (eased in frame); called at the sledge's contact */
  function sink(i) { const M = getM(), w = M.wedges[i], s = S.sinkV[i]; if (!w || !s) return; s.y = S.top + K.protrude - w.d * K.notch; }
  function wood(i) { const M = getM(), w = M.wedges[i], g = S.wedges[i]; if (!w || !g || w.kind !== 'wood') return; const per = w.thirsty ? 6 : 3, k = Math.min(4, Math.floor(w.wet / per)); g.userData.body.color.set(['#B88A50', '#9A6E3E', '#7E5630', '#5E3E22', '#3E2614'][k]); }
  const headW = (i) => { const g = S.wedges[i]; if (g) return { x: g.position.x, y: g.position.y + 0.18, z: g.position.z }; const M = getM(); const q = lineW(M.p, M.ang, tOf(i, M.wedges.length || 1)); return { x: q.x, y: S.top + K.protrude, z: q.z }; };
  const headWModel = (i) => { const M = getM(), w = M.wedges[i], n = M.wedges.length || 1, q = lineW(M.p, M.ang, tOf(i, n)); return { x: q.x, y: S.top + K.protrude - (w ? w.d : 0) * K.notch + 0.18, z: q.z }; };
  const footW = (i) => { const M = getM(); return lineW(M.p, M.ang, tOf(i, M.wedges.length || 1)); };

  /** chips of stone (and of iron's scale) thrown from a blow */
  const chipGeo = new THREE.TetrahedronGeometry(0.16, 0);
  function chipsAt(p, n = 8, hex = '#E4D6B6') {
    const mat = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.9 });
    for (let k = 0; k < n; k++) {
      const c = new THREE.Mesh(chipGeo, mat); c.position.set(p.x, p.y, p.z); c.castShadow = true; G.add(c);
      const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 4;
      S.chips.push({ c, vx: Math.cos(a) * s, vy: 4 + Math.random() * 5, vz: Math.sin(a) * s, t: 0, spin: (Math.random() - 0.5) * 18 });
    }
  }

  /** the kohen's place to strike wedge i (behind the line, on the step that stays) */
  function standFor(i) {
    const M = getM(), n = M.wedges.length || 1, [u, v] = lineUV(M.p, M.ang, tOf(i, n)), a = (M.ang * Math.PI) / 180;
    // behind the line (toward the camera: −v rotated with the line), 3 amot
    const q = w2(u + Math.sin(a) * 3.0, v - Math.cos(a) * 3.0); return q;
  }
  function kohenTo(p, face) { try { X.hero.setPos(p.x, p.z, Math.atan2(face.x - p.x, face.z - p.z)); } catch (e) { /* */ } }
  function kohenStart() {
    const M = getM(), c = lineW(M ? M.p : 2.5, M ? M.ang : 0, 0), q = w2(-1.2, (M ? lineUV(M.p, M.ang, 0)[1] : 0) - 3.4);
    try { X.kohen(true); } catch (e) { /* */ }
    kohenTo(q, c);
  }
  /** a blow: the kohen swings the sledge on wedge i; at the contact the wedge sinks and the chips fly */
  function blow(i, clean) {
    mateBlow(clean);
    const M = getM(), h = headWModel(i), st = standFor(i);
    let done = false; const land = () => { if (done) return; done = true; sink(i); chipsAt({ x: h.x, y: h.y + 0.1, z: h.z }, clean ? 10 : 6, clean ? '#EFE4CC' : '#D9CBAA'); try { X.dust(h.x, S.top + 0.2, h.z, 5, 1.6); } catch (e) { /* */ } };
    try {
      const hp = X.hero.position; if (hp && Math.hypot(hp.x - st.x, hp.z - st.z) > 4.5) kohenTo(st, h);
      const pr = X.hero.act('split', { x: h.x, y: h.y, z: h.z }, {});
      if (pr && pr.then) { pr.then((ok) => land()); setTimeout(land, 900); } else land();
    } catch (e) { land(); }
    void M;
  }
  function setWedgeKohen(i) { const h = headWModel(i); try { const hp = X.hero.position, st = standFor(i); if (hp && Math.hypot(hp.x - st.x, hp.z - st.z) > 4.5) kohenTo(st, h); X.hero.act('tamp', { x: h.x, y: h.y, z: h.z }, {}); } catch (e) { /* */ } }
  function measure() { try { const M = getM(), c = lineW(M.p, M.ang, 0); X.hero.act('measure', { x: c.x, y: S.top + 0.4, z: c.z }, {}); } catch (e) { /* */ } }
  function gesture(k) { try { X.hero.gesture && X.hero.gesture(k); } catch (e) { /* */ } }

  // ── every frame: the overlays from the model, the wedges' fall and sink, the chips, the carrier, the split ──
  function frame(dt) {
    S.t += dt; S.hideT = (S.hideT || 0) + dt; if (S.hideT > 0.5) { S.hideT = 0; hideNear(); }
    const M = getM(); if (!M) return;
    // the vein
    { const g0 = lineW(M.grain.p, M.grain.a, 0); S.vein.position.set(g0.x, S.top + 0.02, g0.z); S.veinM.rotation.z = (M.grain.a * Math.PI) / 180; S.veinM.scale.set(K.halfL * 2.3, 1, 1); S.vein.visible = !S.split; }
    // the ghost (the needed length), pulsing; gone once the block is out
    const need = M.C.need, gk = 'g' + need;
    if (S.ghost.userData.k !== gk) { S.ghost.userData.k = gk; ghost(need); }
    S.ghostMat.opacity = 0.6 + 0.3 * Math.sin(S.t * 3.2); S.ghostFill.opacity = 0.16 + 0.08 * Math.sin(S.t * 3.2);
    S.ghost.visible = !S.split;
    // the live shadows: the block that will come out, the step that stays
    const lk = M.p.toFixed(3) + ',' + M.ang.toFixed(2) + (S.split ? 's' : '');
    if (lk !== S.lineKey) { S.lineKey = lk; shadows(M); }
    // the wedges: they drop in, then sink notch by notch
    for (let i = 0; i < S.wedges.length; i++) { const g = S.wedges[i], s = S.sinkV[i]; if (!g || !s) continue; s.cur += (s.y - s.cur) * Math.min(1, dt * 16); g.position.y = s.cur; if (M.wedges[i] && M.wedges[i].kind === 'wood') wood(i); }
    // the crack
    const ck = M.segs.map((s) => s.st + (s.closed ? 'c' : '') + (s.broke ? 'b' : '')).join('|') + M.placed;
    if (ck !== S.crackKey && M.lineSet) { S.crackKey = ck; cracks(M); }
    // the chips
    for (let k = S.chips.length - 1; k >= 0; k--) { const c = S.chips[k]; c.t += dt; c.vy -= 22 * dt; c.c.position.x += c.vx * dt; c.c.position.y += c.vy * dt; c.c.position.z += c.vz * dt; c.c.rotation.x += c.spin * dt; c.c.rotation.z += c.spin * 0.7 * dt;
      const fl = floorAt(c.c.position.x, c.c.position.z) ?? A.ground(c.c.position.x, c.c.position.z); if (c.c.position.y < fl + 0.08) { c.c.position.y = fl + 0.08; c.vy = Math.abs(c.vy) * 0.25; c.vx *= 0.5; c.vz *= 0.5; c.spin *= 0.5; }
      if (c.t > 2.4) { G.remove(c.c); S.chips.splice(k, 1); } }
    // the people
    for (const F of S.workers) F.update(dt);
    bubbleFrame();
    try { const ring = X.hero.ring; if (ring && ring.visible) ring.visible = false; } catch (e) { /* */ }   // (his walking ring: not on the stone)
    // the split
    if (S.split) splitFrame(dt);
  }
  function ghost(need) {
    while (S.ghost.children.length) S.ghost.remove(S.ghost.children[0]);
    const v1 = K.D / 2, v0 = K.D / 2 - need * K.unit, u0 = -K.halfL * 0.95, u1 = K.halfL * 0.95, h = 0.55;
    const P = [[u0, v1], [u1, v1], [u1, v0], [u0, v0]];
    const fill = flat(P, S.ghostFill, h); S.ghost.add(fill);
    // the frame's 12 edges as bars (a line of 1 px would vanish on a phone)
    const C = (u, v, y) => { const q = w2(u, v); return new THREE.Vector3(q.x, S.top + y, q.z); };
    const bar = (a, b) => { const L = a.distanceTo(b); const m = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, L), S.ghostMat); m.position.copy(a).add(b).multiplyScalar(0.5); m.lookAt(b); m.renderOrder = 4; S.ghost.add(m); };
    const cs = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    for (let k = 0; k < 4; k++) { const [ua, va] = cs[k], [ub, vb] = cs[(k + 1) % 4]; bar(C(ua, va, h), C(ub, vb, h)); bar(C(ua, va, 0.02), C(ub, vb, 0.02)); bar(C(ua, va, 0.02), C(ua, va, h)); }
  }
  function shadows(M) {
    for (const k of ['shadow', 'step']) if (S[k]) { G.remove(S[k]); S[k].traverse((o) => o.geometry && o.geometry.dispose()); S[k] = null; }
    if (S.split) return;
    const a = (M.ang * Math.PI) / 180, [pu, pv] = lineUV(M.p, M.ang, 0), du = Math.cos(a), dv = Math.sin(a);
    const blk = clip(S.outline, pu, pv, du, dv, 1), stay = clip(S.outline, pu, pv, du, dv, -1);
    if (blk.length > 2) { S.shadow = flat(blk, S.shadowMat, 0.035); G.add(S.shadow); }
    if (stay.length > 2) { S.step = flat(stay, S.stepMat, 0.035); G.add(S.step); }
  }
  function cracks(M) {
    if (S.cracks) { G.remove(S.cracks); S.cracks.traverse((o) => o.geometry && o.geometry.dispose()); }
    const g = new THREE.Group(); S.cracks = g; G.add(g);
    const n = M.wedges.length, a = (M.ang * Math.PI) / 180;
    const strip = (t0, t1, w, mat, dy) => { const [ua, va] = lineUV(M.p, M.ang, t0), [ub, vb] = lineUV(M.p, M.ang, t1), nu = -Math.sin(a) * w / 2, nv = Math.cos(a) * w / 2; const m = flat([[ua + nu, va + nv], [ub + nu, vb + nv], [ub - nu, vb - nv], [ua - nu, va - nv]], mat, dy); g.add(m); };
    for (const s of M.segs) {
      if (s.i + 1 >= n || (s.st <= 0 && !s.broke)) continue;
      const t0 = tOf(s.i, n), t1 = tOf(s.i + 1, n), e = Math.min(1, s.st / s.need);
      // it runs from both wedges toward the middle; closed: one cut, wide, with its gold glint (the rock's shade along it)
      const w = s.closed ? 0.34 : 0.08 + s.st * 0.07, tm = (t0 + t1) / 2, h = ((t1 - t0) / 2) * e;
      if (s.closed) { strip(t0, t1, w * 2.6, S.lipMat, 0.04); strip(t0, t1, w, S.crackMat, 0.05); strip(t0, t1, 0.07, S.goldMat, 0.06); }
      else if (e > 0) { strip(t0, t0 + h, w * 2.2, S.lipMat, 0.04); strip(t0, t0 + h, w, S.crackMat, 0.05); strip(t1 - h, t1, w * 2.2, S.lipMat, 0.04); strip(t1 - h, t1, w, S.crackMat, 0.05); }
      if (s.broke) { const [um, vm] = lineUV(M.p, M.ang, tm); const j = [[um, vm], [um + 0.9, vm - 0.5], [um + 1.3, vm - 1.4]]; for (let k = 0; k < 2; k++) { const [ua, va] = j[k], [ub, vb] = j[k + 1], L = Math.hypot(ub - ua, vb - va) || 1, nu = -(vb - va) / L * 0.07, nv = (ub - ua) / L * 0.07; g.add(flat([[ua + nu, va + nv], [ub + nu, vb + nv], [ub - nu, vb - nv], [ua - nu, va - nv]], S.crackMat, 0.05)); } }
    }
    // the wedges' own feet: a dark slot where each stands
    for (let i = 0; i < M.placed; i++) { const t = tOf(i, n), d = 0.5 / K.halfL; strip(t - d, t + d, 0.36, S.crackMat, 0.045); }
  }
  // ── the split: the block is cut out of the slab along the child's line and slides out over the face onto the beams ──
  function split(M) {
    const a = (M.ang * Math.PI) / 180, [pu, pv] = lineUV(M.p, M.ang, 0), du = Math.cos(a), dv = Math.sin(a);
    const blk = clip(S.outline, pu, pv, du, dv, 1), stay = clip(S.outline, pu, pv, du, dv, -1);
    G.remove(S.slab);
    // the block is one course (COURSE amot) cut off the top; under it the bedrock stays: the next step of the quarry, its top fresh
    const low = S.top - COURSE - BEAM;
    const stayM = prism(stay, S.top, S.base, matOld); G.add(stayM);
    const lowM = prism(blk, low, S.base, matCut, 0.08); G.add(lowM);
    const blkM = prism(blk, S.top, S.top - COURSE, matCut, 0.1); G.add(blkM);
    // two beams laid on the new step, under the block's way out (they run past the face)
    const [, v0] = lineUV(M.p, M.ang, 0), L = K.D / 2 - v0 + 3.5;
    for (const u of [-K.halfL * 0.45, K.halfL * 0.45]) { const q = w2(u, v0 + L / 2 - 0.3); const beam = new THREE.Mesh(new THREE.BoxGeometry(0.6, BEAM, L), new THREE.MeshStandardMaterial({ color: '#7A5634', roughness: 0.9 })); beam.position.set(q.x, low + BEAM / 2, q.z); beam.rotation.y = yawOut; beam.castShadow = beam.receiveShadow = true; G.add(beam); S.beams.push(beam); }
    S.pieces = { stay: stayM, low: lowM, blk: blkM, blkPoly: blk, stayPoly: stay, x0: blkM.position.x, y0: blkM.position.y, z0: blkM.position.z, lift: 0 };
    S.split = true; S.splitT = 0;
    S.lineKey = ''; if (S.shadow) { G.remove(S.shadow); S.shadow = null; } if (S.step) { G.remove(S.step); S.step = null; }
    if (S.cracks) S.cracks.visible = false;
    for (const d of S.hard) d.visible = false;
    // the wedges fall over beside the line
    S.wedges.forEach((g, i) => { if (!g) return; S.sinkV[i] = null; g.userData.fall = { t: 0, side: i % 2 ? 1 : -1 }; });
    // the floors: the step that stays; the block's while it moves is set when it rests
    LIVE.floors = [{ poly: topPoly(stay), y: S.top }, { poly: topPoly(blk), y: low }];
    const c = lineW(M.p, M.ang, 0); chipsAt({ x: c.x, y: S.top + 0.4, z: c.z }, 16, '#EFE4CC');
    mateSplit();
  }
  function splitFrame(dt) {
    S.splitT += dt; const P = S.pieces; if (!P) return;
    // 0–0.25 s: a jolt; 0.25–1.7 s: it slides out along the outward axis, dropping to the beams over the face; then it rests
    const k = Math.max(0, Math.min(1, (S.splitT - 0.25) / 1.45)), e = k * k * (3 - 2 * k), out = 3.4 * e;
    const jolt = S.splitT < 0.25 ? Math.sin(S.splitT * 80) * 0.05 : 0;
    P.blk.position.set(P.x0 + f.x * out, P.y0 + P.lift * e + jolt, P.z0 + f.z * out);
    for (const g of S.wedges) { if (!g || !g.userData.fall) continue; const F = g.userData.fall; F.t += dt; const q = Math.min(1, F.t / 0.5); g.rotation.z = F.side * 1.35 * q * q; g.position.y = Math.max(S.top + 0.25, g.position.y - dt * 2.5); }
    if (k >= 1 && !P.rest) { P.rest = true; try { X.dust(P.blk.position.x + f.x * 2, S.faceG + 0.6, P.blk.position.z + f.z * 2, 14, 4); X.shake(0.25, 0.4); } catch (e) { /* */ } gesture('proud');
      const dx = P.blk.position.x - P.x0, dz = P.blk.position.z - P.z0, dy = P.blk.position.y - P.y0;
      LIVE.floors.unshift({ poly: topPoly(P.blkPoly).map(([x, z]) => [x + dx, z + dz]), y: S.top + dy }); }
  }

  // ── the act's end: what the child cut stays in the world (the block on the beams, the slab that stayed); the people go with the act ──
  function persist() {
    const P = S.pieces; if (!P) { LIVE.floors = []; return; }
    const keep = new THREE.Group(); keep.name = 'slice1-keep:' + (A.station || 'x');
    for (const o of [P.stay, P.low, P.blk]) { G.remove(o); keep.add(o); }
    for (const o of S.beams || []) { G.remove(o); keep.add(o); }
    try { (X.props && X.props.root ? X.props.root : X.scene).add(keep); } catch (e) { /* */ }
    KEEP.set(A.station || 'x', { g: keep });
  }
  function dispose() { setTimeout(() => { globalThis.__SLICE_INWORLD = Math.max(0, (globalThis.__SLICE_INWORLD || 1) - 1); }, 4000); try { S.mate && S.mate.el && S.mate.el.remove(); } catch (e) { /* */ } for (const o of S.hidden || []) o.visible = true; for (const o of S.scaled || []) o.scale.setScalar(o.userData.s1Scale || 1); try { persist(); } catch (e) { /* */ } LIVE.floors = []; for (const F of S.workers) { try { F.destroy(); } catch (e) { /* */ } } }

  // ── the lens: from the walk's to 44° with the shot (1.8 s), back to the walk's at the end ──
  const LENS = { fov0: null, t: 0, to: 44 };
  function lens(dt) {
    const c = X.camera; if (!c) return;
    if (dt == null) { if (LENS.fov0 != null) { c.fov = LENS.fov0; c.updateProjectionMatrix(); } LENS.fov0 = null; return; }
    if (LENS.fov0 == null) LENS.fov0 = c.fov;
    LENS.t = Math.min(1.8, LENS.t + dt); const k = LENS.t / 1.8, e = k * k * (3 - 2 * k), want = LENS.fov0 + (LENS.to - LENS.fov0) * e;
    if (Math.abs(c.fov - want) > 0.01) { c.fov = want; c.updateProjectionMatrix(); }
  }
  // ── the camera: over the kohen's right shoulder, the line across the screen, the city and the sky beyond ──
  function cam() {
    const M = getM(), pv = M ? lineUV(M.p, M.ang, 0)[1] : K.D / 2 - 2.5 * K.unit;
    // (a small landscape phone: nearer, so that the wedges' heads stay big enough to tap and the HUD's top band covers sky, not stone)
    const small = (typeof innerHeight === 'number' ? innerHeight : 900) < 520;
    if (small) { const e = w2(10.5, pv - 12.5), t = w2(-2.5, pv + 12); return { eye: [e.x, S.top + 7.6, e.z], aim: [t.x, S.top - 4.6, t.z], t: 1.8 }; }
    const e = w2(11, pv - 16.5), t = w2(-2.5, pv + 14);
    return { eye: [e.x, S.top + 7.6, e.z], aim: [t.x, S.top - 3.6, t.z], t: 1.8 };
  }
  /** the kohen's stand before the act (the director walks him there): the near edge of the slab, facing the line */
  function standBefore() { return slice1Stand(R); }

  return { S, G, build, frame, cam, lens, standBefore, kohenStart, addWedge, sink, blow, setWedgeKohen, measure, gesture, split, dispose,
    lineW, lineUV, headW, headWModel, footW, tOf, w2, get top() { return S.top; } };
}
/** the stand before the act, without an act (the director asks it while the kohen walks there) */
export function slice1Stand(R) {
  const L0 = Math.hypot(R.x, R.z) || 1, f = { x: R.x / L0, z: R.z / L0 }, rr = { x: -f.z, z: f.x };
  const w2 = (u, v) => ({ x: R.x + rr.x * u + f.x * v, z: R.z + rr.z * u + f.z * v });
  const pv = SL1.D / 2 - 2.5 * SL1.unit, q = w2(-1.2, pv - 3.4), c = w2(0, pv); return { x: q.x, z: q.z, face: [c.x, c.z] };
}
