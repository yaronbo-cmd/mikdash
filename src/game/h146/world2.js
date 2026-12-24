/* ── build 146 ── h146/world2.js — the new stage 02's ring in the world, drawn from the save (spec v5 §2 "קנה המידה", §4): the gold
 * blueprint of the Azarah's wall over the whole ring, and where the child has built, stone — exactly where, and only what (Dragon Quest
 * Builders 2's blueprint replaced piece by piece).
 *  · a stretch: three key stones (two at a great-stone stretch); each one seated turns ITS third of the stretch to stone (the lower, the
 *    middle, the upper: §2's table), from the bottom up; a third whose stone is not seated stays gold;
 *  · the key stones stand proud with their two bosses (the court's face and the back) and a narrow timber scaffold on both sides of the
 *    wall from the crane's visit until the bosses are off; a cracked stone keeps its crack; a wet joint (the rain) darkens;
 *  · a gate: its jambs and the wall over the opening gold until its lintel is set; then stone, the lintel and the course stone over it
 *    (the sparks gate: its three ascent stones on the lintel, bosses on, left for stage 4); a hairline crack where the release did harm;
 *  · the west corners: gold until their corner stones are set and dressed; the closing stone's gap in the west wall's top course gold;
 *  · the old world's wall (stages.js 'wall') stays in its survey (chalk lines) meanwhile; at the stage's end it stands done with its seven
 *    openings, and only what stays for ever is still drawn here: the closing stone's outer boss, the sparks gate's ascent.
 * An act running at a place hides the world's pieces it draws itself there (no double stones). */
import { BEIT } from '../olam/tnu-beit.js';
import { STRETCHES, GIANT, GATES, CORNERS, segOf } from './site2.js';
import { partFrame, mainFrame, keyStones, gateOf, closingFrame, cornerFrame, Y0, TOP, H, TH, N2 } from './geom2.js';
import { KELIM } from '../olam/tnu-kelim.js';   // ── tzevet-1 ── (tools and machines, 01-kelim.md; ?kelim=0 = as before)

export const SW = { X: null, g: null, key: '', mats: null, live: null, gold: [], wave: [], pulse: 0, rest: false };
function mats(X) {
  if (SW.mats) return SW.mats; const T = X.THREE, std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.86, ...o });
  SW.mats = {
    stone: std(TNUFA() ? '#BFAE8A' : '#E4D8BC', { flatShading: true }), stone2: std(TNUFA() ? '#B3A27F' : '#D7C9AB', { flatShading: true }), key: std('#EEE4CC', { flatShading: true }), boss: std('#CBBE9F', { flatShading: true }),
    ghost: new T.MeshBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0.18, depthWrite: false }), edge: new T.LineBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0.6 }),
    wood: std('#8B6A44'), woodD: std('#6E5233'), crack: std('#3A2E22'), wet: std('#9C907A', { flatShading: true }), lintel: std('#E8DDC4', { flatShading: true }), gold: std('#FFD24A', { emissive: '#B07A00', emissiveIntensity: 0.8 }),
  };
  return SW.mats;
}
const clear = (G) => { for (let i = G.children.length - 1; i >= 0; i--) { const o = G.children[i]; G.remove(o); o.traverse && o.traverse((q) => { if (q.geometry && !q.geometry.userData.keep) q.geometry.dispose(); }); } };
let GEO = null;
const geo = (X) => GEO || (GEO = (() => { const g = new X.THREE.BoxGeometry(1, 1, 1); g.userData.keep = true; return g; })());
function box(X, D, mat, F, along, out, y0, L, h, d, name) {
  const m = new X.THREE.Mesh(geo(X), mat), p = F.at(along, out, y0 + h / 2);
  m.position.set(p.x, p.y, p.z); m.rotation.y = F.yaw; m.scale.set(L, h, d); m.castShadow = m.receiveShadow = true; m.name = name || 'h146'; D.add(m); return m;
}
function ghost(X, D, F, along, y0, L, h) {
  if (L <= 0.01 || h <= 0.01) return null;
  const M = mats(X), m = box(X, D, M.ghost, F, along, 0, y0, L, h, TH + 0.04, 'h146-ghost'); m.castShadow = false; m.receiveShadow = false;
  const e = new X.THREE.LineSegments(new X.THREE.EdgesGeometry(geo(X)), M.edge); m.add(e); SW.gold.push(m); return m;
}
/** a piece of wall in courses of stones (two tones, staggered): along a … b of frame F, y0 … y1, `hole` an [a, b, y0, y1] left open */
function masonry(X, D, F, a, b, y0, y1, holes = []) {
  // ── tnufa ── (ירון 23.12: "קיר אפור בלי אבנים נפרדות… אבנים ענקיות כמו של הכותל") Herodian courses: 4.5 amot high, stones 9–14 long
  //  (lengths vary by a fixed pattern, joints never over the joint below), a drafted margin round every stone: the dark margin is the
  //  stone's own box, its boss a lighter face 0.25 proud on both sides, 0.8 in from every edge. ?tnufa=0 = build 146's 2.5 × 6. ──
  const TN = TNUFA(), M = mats(X), CH = TN ? 4.5 : 2.5, n = Math.max(1, Math.round((y1 - y0) / CH)), ch = (y1 - y0) / n;
  const LENS = [12, 9.5, 14, 10.5, 13, 11];
  for (let r = 0; r < n; r++) {
    const ya = y0 + r * ch, off = TN ? (r % 2) * 5.5 + (r % 3) * 1.5 : (r % 2) * 3;
    let x = a; const cuts = [];
    if (TN) { let k = a - off + LENS[r % 6], j = r; while (k < b) { if (k > a + 0.5) cuts.push(k); k += LENS[++j % 6]; } }
    else for (let k = a - off + 6; k < b; k += 6) if (k > a + 0.5) cuts.push(k);
    cuts.push(b);
    for (const c of cuts) {
      let s0 = x, s1 = c;
      for (const h of holes) if (ya + ch > h[2] + 0.01 && ya < h[3] - 0.01) { if (s1 > h[0] && s0 < h[1]) { if (s0 < h[0]) { put(s0, h[0]); } s0 = Math.max(s0, h[1]); } }
      if (s1 - s0 > 0.05) put(s0, s1);
      x = c;
      function put(p, q) { const P = F.at((p + q) / 2 - F.mid, 0, ya + 0.03 + (ch - 0.08) / 2); const gap = TN ? 0.3 : 0.1; INST[(Math.round(p) + r) % 2 ? 0 : 1].push([P.x, P.y, P.z, F.yaw, q - p - gap, ch - (TN ? 0.3 : 0.08), TH]);
        if (TN && q - p > 2.2 && ch > 2.2) INST[2].push([P.x, P.y, P.z, F.yaw, q - p - 1.6, ch - 1.6, TH + 0.5]); }
    }
  }
}
const INST = [[], [], []];
const TNUFA = () => { try { return new URLSearchParams(location.search).get('tnufa') !== '0'; } catch (e) { return true; } };
/** the masonry's stones as two instanced meshes (one draw call a tone: ~2000 stones on a phone) */
function flushInst(X, D) {
  const T = X.THREE, Mt = mats(X), o = new T.Object3D();
  [Mt.stone, Mt.stone2, Mt.face || (Mt.face = new T.MeshStandardMaterial({ color: '#EFE6D0', roughness: 0.8, flatShading: true }))].forEach((mat, k) => {
    const L = INST[k]; if (!L.length) return;
    const im = new T.InstancedMesh(geo(X), mat, L.length); im.name = 'h146-masonry'; im.castShadow = im.receiveShadow = true;
    L.forEach(([x, y, z, yaw, sx, sy, sz], i) => { o.position.set(x, y, z); o.rotation.set(0, yaw, 0); o.scale.set(sx, sy, sz); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere && im.computeBoundingSphere(); D.add(im); L.length = 0;
  });
}
function busy(X) { try { if (!X.acting || !X.acting()) return null; const w = X.M && X.M.st.where; return w ? w.place : null; } catch (e) { return null; } }

export function sync(X, M) {
  if (!SW.g || !M) return;
  const st = M.st, B = busy(X), L = SW.live, key = JSON.stringify([st.crane, st.ziz, st.gate, st.sgira, B, L, SW.rest]);
  if (key === SW.key) return; SW.key = key;
  const D = SW.g, Mt = mats(X); clear(D); SW.gold = []; INST[0].length = INST[1].length = INST[2].length = 0;
  if (SW.rest) { restExtras(X, D, M); return; }
  try { drawAll(X, M, D, Mt, B, L); } finally { flushInst(X, D); }
}
function drawAll(X, M, D, Mt, B, L) {
  const st = M.st;
  const C = closingFrame();
  // ── the stretches ──
  for (const s of STRETCHES) {
    const q = segOf(s), c = st.crane[s] || {}, z = st.ziz[s] || {}, big = GIANT.includes(s);
    const live = L && L.place === s ? L : null;
    const nSeat = live && live.n != null ? live.n : c.done ? (c.stones || []).length || (big ? 2 : 3) : 0;
    const parts = big ? 2 : 3, step = H / parts;
    for (const part of q.parts) {
      const F = partFrame(part);
      for (let j = 0; j < parts; j++) {
        const y0 = Y0 + j * step, y1 = y0 + step;
        // the closing stone's gap in the west wall's top course (between stretches 3 and 4)
        const holes = part[0] === 'W' && j === parts - 1 && !st.sgira && part[1] <= C.b && part[2] >= C.a ? [[C.a, C.b, C.y, TOP + 1]] : [];
        if (j < nSeat) masonry(X, D, F, part[1], part[2], y0, y1, holes);
        else if (KELIM && live && j === nSeat && !live.hideKeys) { const bed = keyStones(s)[j].y; masonry(X, D, F, part[1], part[2], y0, bed); ghost(X, D, F, 0, bed, F.len, y1 - bed); }   // ── tzevet-1 ── (K1-92: the courses under the stone that is being lowered stand; the crew stands on them)
        else if (BEIT && !live) { if (j === nSeat) ghost(X, D, F, 0, y0, F.len, 0.3); }   // ── tzevet-5 ── (O6-2-14: a gold cord on the ground where the wall will rise, not a forest of wire boxes)
        else ghost(X, D, F, 0, y0, F.len, step);
        if (holes.length && j < nSeat) { /* the gap stays gold */ }
      }
    }
    // the key stones (proud, with bosses while not dressed), the scaffold, the wet joint
    const F = mainFrame(s), K = keyStones(s), bossesOn = (live && live.bosses != null ? live.bosses : (c.done && !z.done)) && B !== s;
    if (B === s && live && live.hideKeys) continue;
    K.forEach((k, i) => {
      if (i >= nSeat || (live && live.lift === i)) return;   // (the rain's re-seat: the crane holds that stone)
      const sd = (c.stones || [])[i] || {}, mat = sd.wet ? Mt.wet : Mt.key;
      box(X, D, TNUFA() && !sd.wet ? Mt.stone : mat, F, k.along, 0, k.y, k.L - 0.3, k.h - 0.3, TH + 0.14, 'h146-key');
      if (TNUFA() && k.L > 2.5 && k.h > 2.5) box(X, D, mat, F, k.along, 0, k.y + 0.8, k.L - 1.6, k.h - 1.6, TH + 0.6, 'h146-key');   // ── tnufa ── its drafted margin
      if (sd.cracked) box(X, D, Mt.crack, F, k.along + k.L / 2 - 0.7, TH / 2 + 0.08, k.y + 0.3, 0.12, k.h - 0.6, 0.06);
      const humps = z.humps || [];
      if (bossesOn && !(live && live.bossOff && live.bossOff.includes(i))) for (const side of [-1, 1]) box(X, D, Mt.boss, F, k.along, side * (TH / 2 + 0.35), k.y + k.h / 2 - 0.45, 1.3, 0.9, 0.7, 'h146-boss');
      else if (z.done) for (const side of [-1, 1]) { const hi = side < 0 ? i : (K.length * 2 - 1 - i); if (humps[hi] > 0) box(X, D, Mt.stone2, F, k.along, side * (TH / 2 + 0.06), k.y + k.h / 2 - 0.4, 0.9, 0.8, 0.12, 'h146-hump'); }
    });
    if (c.done && !z.done) scaffold(X, D, F, K);
  }
  // ── the corners ──
  for (const cp of CORNERS) {
    const q = segOf(cp), z = st.ziz[cp] || {}, done = !!z.done || (L && L.place === cp && L.n >= 2);
    for (const part of q.parts) { const F = partFrame(part); if (done) masonry(X, D, F, part[1], part[2], Y0, TOP); else ghost(X, D, F, 0, Y0, F.len, H); }
    const F = cornerFrame(cp); if (done) box(X, D, Mt.key, F, 0, 0, TOP - 3.2, TH + 0.12, 3, TH + 0.12, 'h146-corner');
  }
  // ── the gates ──
  for (const g of GATES) {
    const G = gateOf(g), q = segOf(g), d = st.gate[g] || {}, F = partFrame(q.parts[0]), at = G.k === 'E' ? 0 : G.at - F.mid;
    const live = L && L.place === g ? L : null, done = !!d.done || (live && live.done);
    const hole = [G.at - G.w / 2 + (G.k === 'E' ? 0 : 0), G.at + G.w / 2, G.y0, G.y1];
    if (G.k === 'E') { hole[0] = -G.w / 2; hole[1] = G.w / 2; }
    if (B === g && live && live.hideAll) continue;
    if (done) {
      masonry(X, D, F, F.a, F.b, Y0, G.lintel.y, [hole]);
      box(X, D, Mt.lintel, F, at, 0, G.lintel.y, G.lintel.L, G.lintel.h, TH + 0.1, 'h146-lintel');
      if (d.hair) box(X, D, Mt.crack, F, at + 1.5, -TH / 2 - 0.06, G.lintel.y + 0.2, 0.08, G.lintel.h - 0.4, 0.04);
      const yc = G.lintel.y + G.lintel.h;
      // (the sparks gate: its ascent course ON the lintel — three stones at −4, 0, 4 with their bosses, left for stage 4 — and the wall over it)
      masonry(X, D, F, F.a, F.b, yc, TOP, g === 'g2' ? [[at - 6, at + 6, yc, yc + G.course.h]] : []);
      if (g === 'g2' && !(live && live.noAscent)) ascent(X, D, F, G, at, true);
    } else if (live && live.open) {
      masonry(X, D, F, F.a, F.b, Y0, G.lintel.y, [hole]);   // (an act at the gate: the jambs stand, the act draws its lintel)
    } else {
      ghost(X, D, F, 0, Y0, F.len, TOP - Y0);
    }
  }
  // ── the closing stone ──
  if (!st.sgira) { const F = closingFrame(); ghost(X, D, F, 0, C.y, C.gap, C.h); }
  else restExtras(X, D, M, true);
}
function ascent(X, D, F, G, at, bosses) {
  const Mt = mats(X), y = G.course.y;   // (on the lintel: y 38; build 146's first note to stage 4 said the wall top — corrected)
  for (const s of G.seats) { box(X, D, Mt.key, F, at + s, 0, y, 3.6, G.course.h, TH + 0.1, 'h146-ascent'); if (bosses) for (const side of [-1, 1]) box(X, D, Mt.boss, F, at + s, side * (TH / 2 + 0.35), y + 0.8, 1.1, 0.8, 0.6); }
}
/** what stays for ever after the stage (§3.5): the closing stone with its outer boss; the sparks gate's ascent with its bosses */
function restExtras(X, D, M, inStage = false) {
  const Mt = mats(X), C = closingFrame();
  if (M.st.sgira) { if (!inStage) {} box(X, D, Mt.key, C, 0, 0, C.y, C.gap - 0.06, C.h - 0.04, TH + 0.12, 'h146-closing'); box(X, D, Mt.boss, C, 0, TH / 2 + 0.35, C.y + 1, 1.3, 0.9, 0.7, 'h146-closing-boss'); }
  if (M.st.gate.g2 && M.st.gate.g2.done) { const G = gateOf('g2'), F = G.F; ascent(X, D, F, G, 0, true); }   // (the rest view: the old wall's g2 opening has no course over the lintel)
}
function scaffold(X, D, F, K) {
  const Mt = mats(X), top = Math.max(...K.map((k) => k.y + k.h)) + 1.5, span = 14;
  for (const side of [-1, 1]) {
    const out = side * (TH / 2 + 1.4);
    for (const a of [-span / 2 - 0.4, span / 2 + 0.4]) box(X, D, Mt.wood, F, a, out, Y0, 0.35, top - Y0, 0.35);   // (the poles at the ends: none before a boss)
    for (const k of K) box(X, D, Mt.woodD, F, 0, out, k.y - 1.2, span + 0.6, 0.25, 1.6);
  }
}
/** an act's live state at its place (n stones seated so far, bosses off, hide flags) — the world redraws at once */
export function setLive(v) { SW.live = v ? { ...v } : null; SW.key = ''; if (SW.X && SW.X.M) sync(SW.X, SW.X.M); }
function build(X) { const g = new X.THREE.Group(); g.name = 'h146-ring'; X.props.root.add(g); SW.g = g; }
export function initWorld(X) {
  SW.X = X; mats(X); SW.rest = false;
  hideOld(X);
  try { window.__H146_SW = SW; } catch (e) { /* (the probes' eyes) */ }
  if (!SW.g || !SW.g.parent) build(X);
  try { X.stages.setWork('wall', { phase: 'survey', stones: 0, ghost: 0, instant: true }); } catch (e) { /* */ }
  SW.key = ''; sync(X, X.M);
}
let jT = 0;
/** the old world's wall (stages.js 'stage-wall', temple.js's pieces) is out while the new ring is built: in its survey phase some of its
 *  pieces still stood (the west wall's, full height, over the gold of stretch 4); it comes back whole at the stage's end (restWorld) */
function hideOld(X) { try { const g = SW.old || (SW.old = X.scene.getObjectByName('stage-wall')); if (g && !SW.rest && g.visible) g.visible = false; } catch (e) { /* */ } }
export function frameWorld(dt, X) {
  if (!SW.X) return; jT -= dt; if (jT <= 0) { jT = 0.5; sync(X, X.M); hideOld(X); }
  SW.pulse += dt; if (SW.mats) SW.mats.ghost.opacity = (/[?&]slice1=0/.test(location.search) ? 0.15 + 0.05 * Math.sin(SW.pulse * 2.2) : 0.035 + 0.015 * Math.sin(SW.pulse * 2.2));   // ── prusa2 ── (the plan's gold washed the whole picture yellow, as in stage 1) ── /prusa2 ──
  for (let i = SW.wave.length - 1; i >= 0; i--) { const w = SW.wave[i]; w.t += dt; w.m.material.emissiveIntensity = Math.max(0, 1.2 - w.t); w.m.position.y = w.y0 + w.t * 2; if (w.t > 1.4) { w.m.parent && w.m.parent.remove(w.m); SW.wave.splice(i, 1); } }
}
/** a short gold wave along a piece (a stone seated, a stretch turned to stone, the finale's ring) */
export function wave(X, F, along, y, L) {
  try { const m = new X.THREE.Mesh(geo(X), mats(X).gold.clone()); const p = F.at(along, 0, y); m.position.set(p.x, p.y, p.z); m.rotation.y = F.yaw; m.scale.set(L, 0.3, TH + 0.3); X.props.root.add(m); SW.wave.push({ m, t: 0, y0: p.y }); } catch (e) { /* */ }
}
export function restWorld(X, M) { SW.X = X; mats(X); if (!SW.g || !SW.g.parent) build(X); SW.rest = true; SW.key = ''; sync(X, M); try { const g = SW.old || X.scene.getObjectByName('stage-wall'); if (g) g.visible = true; } catch (e) { /* */ } }
void N2; void CORNERS;
