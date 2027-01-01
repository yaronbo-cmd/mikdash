/* ── build 145 ── h145/world3.js — the world of stage 03 as the save has it (spec shlav-03 nusach 15 §2, §4 "מה נשאר בעולם"):
 *  · the gold drawing of the ring on the floor (the whole middle line, the opening left clear);
 *  · every group the child laid: its sills, posts, heads and lattice layers, in the direction its beam was locked (the line model:
 *    h145/ring.js), one or two layers as he left them, a bent or loose one as he left it; the corner sills where the eye set them;
 *  · the target masts he drove in, the closing pole; the inscription pillars, each where its group really ended, its tablet with the
 *    whole text cut and only his word red; the twelve steps on their prepared seats; the thirteen memory marks once laid.
 *  · the old stage-03 ring of temple.js (the 'sorag' site's lattice on the same line, with six gaps) is cut away under the new one
 *    (stages.siteOpen + siteHoles, as stage 04 does with the courts' wall), the Chel's podium and its skirt stay; the flight's place is
 *    open for the steps the child lays (stages.floorHook: he walks up them).
 * One group = two meshes (wood with vertex colours; both lattice layers on one tiling texture), its modules in order in the buffers,
 * so the WAVE (§2) reveals it module by module by the draw range. */
import { MADREGOT, stonesOf } from './madregot-on.js';
import { stepGeo } from '../olam/tnu-melacha.js'; import { OR } from '../olam/tnu-or.js'; import { over } from '../olam/tnu-tzevet.js';   // ── tzevet-10 ──
import { modsOf, BEAM } from './m-sorag.js';
import { PLACES, CORNER_IDS, CORNERS, TARGETS, TABLETS, TABLET_IDS, layPlace, layCorner, tabletAt, OUT, SIDE_OF, marksOf, B3 } from './ring.js';
import { paintTablet } from './tablet3.js';
import { floorAt } from './cam.js';
import { GADER } from './gader-on.js'; import { standing, dropGroup, grain, mt, SP, PW, RAIL_Y, RAIL_H, RAIL_D, CAP, PEG } from './gader-kit.js';   // ── gader ──

export const TF = 1 / 6;
export const W3 = { X: null, G: null, groups: {}, keys: {}, masts: {}, pillars: {}, steps: null, marks: null, pole: null, hidden: new Set(), mats: null, tex: null, t: 0, live: 0 };
const C_SILL = [0.37, 0.25, 0.14], C_POST = [0.54, 0.37, 0.21], C_HEAD = [0.50, 0.34, 0.19], C_TRANS = [0.43, 0.29, 0.16];

/* ───────── materials and the lattice's tile ───────── */
function latticeTile(T) {
  // one tile: 8 tefachim along × 8 high (the layer's height), strips at 45° every two tefachim (periodic along), the two rails
  const px = 32, S = 8 * px, cv = document.createElement('canvas'); cv.width = S; cv.height = S; const g = cv.getContext('2d');
  g.clearRect(0, 0, S, S);
  const strip = (x0) => { g.beginPath(); g.moveTo(x0, S); g.lineTo(x0 + S, 0); g.stroke(); };
  g.lineCap = 'butt';
  if (GADER) {   // ── gader ── (three slats to a tile, light wood, no rails of its own: the rails are real)
    for (let s = -3; s <= 3; s++) { const x = (s * S) / 3 + 7; g.strokeStyle = '#E0B27A'; g.lineWidth = px * 0.6; strip(x); g.strokeStyle = 'rgba(60,34,12,.6)'; g.lineWidth = 2; strip(x + px * 0.42); }
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = T.RepeatWrapping; tx.wrapT = T.ClampToEdgeWrapping; tx.anisotropy = 8;
    const F = globalThis.__GADER_FILES; if (F) { const im = new Image(); im.onload = () => { g.clearRect(0, 0, S, S); for (let s = -3; s <= 3; s++) { g.save(); g.translate((s * S) / 3 + 7, S); g.rotate(-Math.PI / 4); g.drawImage(im, 0, 40 + (s + 3) * 20, 1024, 60, -20, -px * 0.3, S * 1.5, px * 0.6); g.fillStyle = 'rgba(60,34,12,.55)'; g.fillRect(-20, px * 0.27, S * 1.5, 2.5); g.restore(); } tx.needsUpdate = true; }; im.src = F.bahir; }
    return tx;
  }
  for (let s = -8; s <= 8; s += 2) { g.strokeStyle = '#A0703F'; g.lineWidth = px * 0.42; strip(s * px); g.strokeStyle = 'rgba(40,24,10,.55)'; g.lineWidth = 2; strip(s * px + px * 0.2); }
  g.fillStyle = '#7A5230'; g.fillRect(0, S - px * 0.62, S, px * 0.25); g.fillRect(0, px * 0.38, S, px * 0.25);
  const tx = new T.CanvasTexture(cv); tx.wrapS = T.RepeatWrapping; tx.wrapT = T.ClampToEdgeWrapping; tx.anisotropy = 4; return tx;
}
export function mats3(X) {
  if (W3.mats) return W3.mats;
  const T = X.THREE, tile = latticeTile(T);
  W3.tex = tile;
  W3.mats = {
    wood: new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }),
    gad: GADER ? new T.MeshStandardMaterial({ vertexColors: true, map: mt().bahir, roughness: 0.88 }) : null,
    lat: new T.MeshStandardMaterial({ map: tile, transparent: true, alphaTest: 0.35, side: T.DoubleSide, roughness: 0.9 }),
    gold: new T.MeshBasicMaterial({ color: '#E8B84A', transparent: true, opacity: 0.8, depthWrite: false }),
    stone: new T.MeshStandardMaterial({ color: '#D9CBB0', roughness: 0.85, flatShading: true }),
    seat: new T.MeshStandardMaterial({ color: '#9A8564', roughness: 0.95, flatShading: true }),
    step: new T.MeshStandardMaterial({ color: '#E2D6BC', roughness: 0.8, flatShading: true }),
    mast: new T.MeshStandardMaterial({ color: '#4A3222', roughness: 0.9 }),
    red: new T.MeshBasicMaterial({ color: '#E0141C', side: T.DoubleSide }),
    white: new T.MeshBasicMaterial({ color: '#FFFFFF', side: T.DoubleSide }),
    mark: new T.MeshStandardMaterial({ color: '#F3E7C4', roughness: 0.6, emissive: '#3A2A08' }),
    markOn: new T.MeshStandardMaterial({ color: '#FFE9A0', roughness: 0.4, emissive: '#C08A10' }),
  };
  return W3.mats;
}

/* ───────── one group's geometry (local: x along the group from its start, y up from its floor, z across) ───────── */
function pushBox(B, x0, y0, z0, x1, y1, z1, col) {
  const P = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
  const F = [[0, 3, 2, 1, [0, 0, -1]], [4, 5, 6, 7, [0, 0, 1]], [0, 4, 7, 3, [-1, 0, 0]], [1, 2, 6, 5, [1, 0, 0]], [3, 7, 6, 2, [0, 1, 0]], [0, 1, 5, 4, [0, -1, 0]]];
  for (const [a, b, c, d, n] of F) for (const i of [a, b, c, a, c, d]) { B.p.push(...P[i]); B.n.push(...n); B.c.push(...col); }
}
function pushQuad(B, s0, s1, y0, y1, z, flip) {
  const u0 = (flip ? -s0 : s0) / (8 * TF), u1 = (flip ? -s1 : s1) / (8 * TF);
  const V = [[s0, y0, z, u0, 0], [s1, y0, z, u1, 0], [s1, y1, z, u1, 1], [s0, y1, z, u0, 1]];
  for (const i of [0, 1, 2, 0, 2, 3]) { const v = V[i]; B.p.push(v[0], v[1], v[2]); B.n.push(0, 0, z > 0 ? 1 : -1); B.uv.push(v[3], v[4]); }
}
/** ── gader ── the same group as a real fence (gader-kit.js): posts standing in sockets of the paving, two rails through them, slats both ways */
const G_POST = [0.62, 0.54, 0.48], G_RAIL = [1, 1, 1], G_WEDGE = [1.1, 1.05, 0.95], G_PIT = [0.1, 0.09, 0.08];
function gaderGeo(T, row, o = {}) {
  const ms = modsOf(row), Bw = { p: [], n: [], c: [] }, Bl = { p: [], n: [], uv: [] }, endW = [], endL = [], layers = o.layers || 1, dy = o.dy || (() => 0), weak = o.weak || [], h = PW / 2, oz = o.outZ || 1;
  const post = (s, y) => { pushBox(Bw, s - 0.17, y + 0.02, -0.17, s + 0.17, y + 0.035, 0.17, G_PIT); pushBox(Bw, s - h, y, -h, s + h, y + 10 * TF, h, G_POST); for (const k of [-1, 1]) pushBox(Bw, Math.min(s + k * h, s + k * (h + 0.06)), y, -0.075, Math.max(s + k * h, s + k * (h + 0.06)), y + 0.22, 0.075, G_WEDGE); pushBox(Bw, s - h - CAP, y + 10 * TF - 0.06, -h - CAP, s + h + CAP, y + 10 * TF, h + CAP, G_WEDGE); for (const ry of RAIL_Y) pushBox(Bw, s - PEG / 2, y + ry - PEG / 2, -h - 0.025, s + PEG / 2, y + ry + PEG / 2, h + 0.025, G_WEDGE); };
  ms.forEach((m, i) => {
    const y = dy((m.s0 + m.s1) / 2), n = Math.max(1, Math.round(m.L / SP)), last = i === ms.length - 1;
    for (let k = 0; k < n; k++) post(m.s0 + (k * m.L) / n, y); if (last) post(m.s1, y);
    for (const ry of RAIL_Y) pushBox(Bw, m.s0, y + ry - RAIL_H / 2, -RAIL_D / 2, m.s1, y + ry + RAIL_H / 2, RAIL_D / 2, G_RAIL);
    endW.push(Bw.p.length / 3);
    const wk = weak.find((w) => w.mi === i); pushQuad(Bl, m.s0, m.s1, y + TF, y + 9 * TF, oz * 0.05, false);
    if (layers >= 2) { const e = wk && wk.k === 'loose' ? 0.3 : 0; pushQuad(Bl, m.s0 + e, m.s1 + e, y + TF, y + 9 * TF, -oz * (wk && wk.k === 'bent' ? 0.17 : 0.03), true); }
    endL.push(Bl.p.length / 3);
  });
  const gw = new T.BufferGeometry(); gw.setAttribute('position', new T.Float32BufferAttribute(Bw.p, 3)); gw.setAttribute('normal', new T.Float32BufferAttribute(Bw.n, 3)); gw.setAttribute('color', new T.Float32BufferAttribute(Bw.c, 3)); grain(gw, 36);
  const gl = new T.BufferGeometry(); gl.setAttribute('position', new T.Float32BufferAttribute(Bl.p, 3)); gl.setAttribute('normal', new T.Float32BufferAttribute(Bl.n, 3)); gl.setAttribute('uv', new T.Float32BufferAttribute(Bl.uv, 2));
  return { gw, gl, endW, endL, n: ms.length, ms };
}
/** a group as laid: o = { anchorPost (a post at its start), layers (1|2), weak: [{ mi, k: 'bent'|'loose' }], outZ (+1|−1: the Mount's side
 *  in local z), dy: (s) → floor offset along it }. → { wood, lat, ends: { wood[], lat[] } per module (the draw ranges) } */
export function groupGeo(T, row, o = {}) {
  if (GADER) return gaderGeo(T, row, o);
  const ms = modsOf(row), Bw = { p: [], n: [], c: [] }, Bl = { p: [], n: [], uv: [] }, endW = [], endL = [];
  const outZ = o.outZ || 1, layers = o.layers || 1, dy = o.dy || (() => 0), weak = o.weak || [];
  if (o.anchorPost) pushBox(Bw, -TF / 2, TF + dy(0), -TF / 2, TF / 2, 9 * TF + dy(0), TF / 2, C_TRANS);
  ms.forEach((m, i) => {
    const y = dy((m.s0 + m.s1) / 2), last = i === ms.length - 1;
    pushBox(Bw, m.s0, y, -TF, m.s1, y + TF, TF, C_SILL);
    for (const s of m.posts) pushBox(Bw, s - TF / 2, y + TF, -TF / 2, s + TF / 2, y + 9 * TF, TF / 2, C_POST);
    if (last) pushBox(Bw, m.s1 - TF / 2, y + TF, -TF / 2, m.s1 + TF / 2, y + 9 * TF, TF / 2, C_TRANS);   // the transition post (§2)
    pushBox(Bw, m.s0, y + 9 * TF, -TF / 2, m.s1, y + 10 * TF, TF / 2, C_HEAD);
    endW.push(Bw.p.length / 3);
    // the layers: from the previous module's last post (the group's start for the first) to this one's last post (the group's end for the last)
    const a = i === 0 ? 0 : ms[i - 1].posts[ms[i - 1].posts.length - 1], b = last ? row.len : m.posts[m.posts.length - 1];
    const wk = weak.find((w) => w.mi === i), z1 = outZ * TF * 0.62, z2 = -outZ * TF * 0.62;
    pushQuad(Bl, a, b, y + TF, y + 9 * TF, z1, false);
    if (layers >= 2) {
      if (wk && wk.k === 'loose') pushQuad(Bl, a + 0.45, b + 0.45, y + TF + 0.05, y + 9 * TF - 0.06, z2, true);   // its loose end slid out of the notch
      else if (wk && wk.k === 'bent') pushQuad(Bl, a, b, y + TF, y + 9 * TF - 0.04, z2 * 1.9, true);            // bowed: away from the posts
      else pushQuad(Bl, a, b, y + TF, y + 9 * TF, z2, true);
    }
    endL.push(Bl.p.length / 3);
  });
  const gw = new T.BufferGeometry(); gw.setAttribute('position', new T.Float32BufferAttribute(Bw.p, 3)); gw.setAttribute('normal', new T.Float32BufferAttribute(Bw.n, 3)); gw.setAttribute('color', new T.Float32BufferAttribute(Bw.c, 3));
  const gl = new T.BufferGeometry(); gl.setAttribute('position', new T.Float32BufferAttribute(Bl.p, 3)); gl.setAttribute('normal', new T.Float32BufferAttribute(Bl.n, 3)); gl.setAttribute('uv', new T.Float32BufferAttribute(Bl.uv, 2));
  return { gw, gl, endW, endL, n: ms.length, ms };
}
/** the group's meshes in the world at its start, turned to its direction. reveal(k): the first k modules shown (the wave); k = n all */
export function groupMesh(X, row, o = {}) {
  const T = X.THREE, M = mats3(X), side = o.side || 'N', out = OUT[side];
  const ang = Math.atan2(-row.dir[1], row.dir[0]), lz = [Math.sin(ang), Math.cos(ang)];   // (local +z in the world)
  const outZ = lz[0] * out[0] + lz[1] * out[1] >= 0 ? 1 : -1;
  const y0 = floorAt(X, row.start[0], row.start[1]);
  const dy = (s) => floorAt(X, row.start[0] + row.dir[0] * s, row.start[1] + row.dir[1] * s) - y0;
  const G = groupGeo(T, row, { ...o, outZ, dy });
  const wood = new T.Mesh(G.gw, M.gad || M.wood), lat = new T.Mesh(G.gl, M.lat);
  wood.castShadow = true; wood.receiveShadow = true;
  const g = new T.Group(); g.position.set(row.start[0], y0, row.start[1]); g.rotation.y = ang; g.add(wood); g.add(lat);
  const H = { g, wood, lat, n: G.n, ms: G.ms, row, outZ, y0,
    reveal(k) { const kk = Math.max(0, Math.min(G.n, k)); if (kk >= G.n) { G.gw.setDrawRange(0, Infinity); G.gl.setDrawRange(0, Infinity); } else { G.gw.setDrawRange(0, kk ? G.endW[kk - 1] : 0); G.gl.setDrawRange(0, kk ? G.endL[kk - 1] : 0); } },
    dispose() { try { g.parent && g.parent.remove(g); G.gw.dispose(); G.gl.dispose(); } catch (e) { /* */ } } };
  return H;
}

/* ───────── the corner sill (a ר: an amah each way, the corner post fixed in it) ───────── */
export function cornerSill(X, id, off = [0, 0]) {
  const T = X.THREE, M = mats3(X), C = CORNERS[id], c = [C.c[0] + off[0], C.c[1] + off[1]], B = { p: [], n: [], c: [] };
  const y0 = floorAt(X, c[0], c[1]), g = new T.Group(); g.position.set(c[0], y0, c[1]);
  if (GADER) {   // ── gader ── (the corner's own post, with a short pair of rails to each side)
    const h = PW / 2; pushBox(B, -h, 0, -h, h, 10 * TF, h, G_POST); pushBox(B, -h - CAP, 10 * TF - 0.06, -h - CAP, h + CAP, 10 * TF, h + CAP, G_WEDGE);
    for (const a of C.arms) { const u = [Math.sign(a.start[0] - C.c[0]), Math.sign(a.start[1] - C.c[1])], r = RAIL_D / 2; for (const y of RAIL_Y) pushBox(B, u[0] ? Math.min(0, u[0]) : -r, y - RAIL_H / 2, u[1] ? Math.min(0, u[1]) : -r, u[0] ? Math.max(0, u[0]) : r, y + RAIL_H / 2, u[1] ? Math.max(0, u[1]) : r, G_RAIL); }
  } else for (const a of C.arms) {
    const d = [a.start[0] - C.c[0], a.start[1] - C.c[1]], L = Math.hypot(d[0], d[1]) || 1, u = [d[0] / L, d[1] / L];
    const x0 = Math.min(0, u[0]) - TF * Math.abs(u[1]), x1 = Math.max(0, u[0]) + TF * Math.abs(u[1]), z0 = Math.min(0, u[1]) - TF * Math.abs(u[0]), z1 = Math.max(0, u[1]) + TF * Math.abs(u[0]);
    pushBox(B, x0, 0, z0, x1, TF, z1, C_SILL);
  }
  if (!GADER) pushBox(B, -TF / 2, TF, -TF / 2, TF / 2, 9 * TF, TF / 2, C_TRANS);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(B.p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(B.n, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(B.c, 3));
  if (GADER) grain(geo, 36); const m = new T.Mesh(geo, M.gad || M.wood); m.castShadow = true; g.add(m);
  return { g, c, dispose() { try { g.parent && g.parent.remove(g); geo.dispose(); } catch (e) { /* */ } } };
}

/* ───────── masts, pillars, steps, marks ───────── */
export function mastMesh(X, key) {
  const T = X.THREE, M = mats3(X), [x, z] = TARGETS[key], y = floorAt(X, x, z), G = new T.Group(); G.position.set(x, y, z);
  const p = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 4, 8), M.mast); p.position.y = 2; p.castShadow = true; G.add(p);
  const c = new T.Mesh(new T.PlaneGeometry(1, 1), M.red); c.position.set(0, 3.5, 0); c.scale.set(0.35, 1, 1); G.add(c);
  // the cloth faces the line it marks (across the line's direction, so the eye on the line sees its width)
  const line = key === 'E' || key === 'NE' || key === 'W' || key === 'Wn' ? 'z' : 'x'; c.rotation.y = line === 'z' ? 0 : Math.PI / 2;
  return { G, cloth: c, x, z, y };
}
export function pillarMesh(X, id, at, o = {}) {
  const T = X.THREE, M = mats3(X), y = floorAt(X, at.c[0], at.c[1]), G = new T.Group(); G.position.set(at.c[0], y, at.c[1]);
  G.rotation.y = Math.atan2(-at.dir[1], at.dir[0]);
  const len = (at.len || 11 / 6) - 0.02;
  const b = new T.Mesh(new T.BoxGeometry(len, 1.75, 1), M.stone); b.position.y = 0.875; b.castShadow = true; b.receiveShadow = true; G.add(b);
  const cap = new T.Mesh(new T.BoxGeometry(len + 0.12, 0.25, 1.15), M.stone); cap.position.y = 1.875; cap.castShadow = true; G.add(cap);
  // the tablet in the niche of the face toward the Mount (the entrance pair: toward the east)
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 360; paintTablet(cv, { word: TABLETS[id].word.join(''), red: !!o.red, stains: o.stains });
  const tx = new T.CanvasTexture(cv); tx.anisotropy = 4;
  const tab = new T.Mesh(new T.PlaneGeometry(len * 0.86, 1.1), new T.MeshStandardMaterial({ map: tx, roughness: 0.8 }));
  const f = at.face, lz = [Math.sin(G.rotation.y), Math.cos(G.rotation.y)], s = lz[0] * f[0] + lz[1] * f[1] >= 0 ? 1 : -1;
  tab.position.set(0, 1.0, s * 0.505); if (s < 0) tab.rotation.y = Math.PI;
  G.add(tab);
  return { G, tab, tx, cv, y };
}
/** a step (k 1…12, §3.3; h112/model.js stepOf: the podium's skirt in temple.js): its face, top and depth */
export function stepOf(k) {
  const S = B3.steps;
  if (k >= 12) return { k, face: S.podium, top: 6, D: 0.5 };
  return { k, face: S.podium + 6 - 0.5 * k, top: 0.5 * k, D: 1.0 };
}
/** ── madregot ── the raw slope of the mount where the steps are still missing (ירון 1.1: "כבר יש מדרגות חומות ברקע אז מה יש לי לעשות פה"): broken rock, no steps in it.
 *  It passes under the back edge of every stone (y = 161.5 − x), never above it */
function sela(T, W) {
  const nx = 26, nz = 34, P = [], C = [], I = [], x0 = B3.steps.podium - 0.5, x1 = B3.maalot.rock[1], c = new T.Color(), h = (i, j) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return q - Math.floor(q); };
  const n2 = (x, z) => { const a = Math.floor(x), b = Math.floor(z), u = x - a, v = z - b; return (h(a, b) * (1 - u) + h(a + 1, b) * u) * (1 - v) + (h(a, b + 1) * (1 - u) + h(a + 1, b + 1) * u) * v; };
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    const x = x0 + ((x1 - x0) * i) / nx, z = -W / 2 + (W * j) / nz, e = j === 0 || j === nz, d = 0.05 + 0.38 * n2(x * 1.15 + 7, z * 0.9 + 20) + 0.16 * h(i, j), jx = e || !i || i === nx ? 0 : (h(i + 9, j) - 0.5) * 0.14, jz = e ? 0 : (h(i, j + 9) - 0.5) * 0.14;
    P.push(x + jx, Math.max(-0.06, B3.maalot.rock[0] - x - jx - d), z + jz); const g = 0.72 + 0.3 * n2(x * 0.8 + 3, z * 0.7 + 11) + (h(i + 3, j + 5) - 0.5) * 0.16; c.set(n2(x * 0.6 + 40, z * 0.5) > 0.62 ? '#8C7350' : '#A79C86').multiplyScalar(g); C.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = i * (nz + 1) + j, b = a + nz + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setIndex(I); G.computeVertexNormals(); return G;
}
function stepsBuild(X, st) {
  const T = X.THREE, M = mats3(X), S = B3.steps, W = S.z1 - S.z0, zc = (S.z0 + S.z1) / 2;
  if (W3.steps) { W3.G.remove(W3.steps); W3.steps.traverse((o) => o.geometry && o.geometry.dispose()); }
  const G = new T.Group(); W3.steps = G; W3.G.add(G);
  const n = (st.steps && st.steps.n) | 0, err = (st.steps && st.steps.err) || [];
  for (let k = 1; k <= 12; k++) {
    const s = stepOf(k), laid = k <= n;
    // the prepared seat (§3.3: a stepped bed, ready like a scaffold): its top half an amah under the step's top, set back a hand
    if (MADREGOT) {   // ── madregot ── (the bed is the raw slope of the mount, sela() below; each stone lies on the one under it and, behind, on the slope; two stones to a step, their joints broken)
      if (laid) for (const [z, L] of stonesOf(k)) { const o = new T.Mesh(OR ? stepGeo(T, s.D, 0.5, L, 0.012) : new T.BoxGeometry(s.D, 0.5, L), M.step); o.position.set(s.face - s.D / 2, s.top - 0.25, zc + z); o.castShadow = o.receiveShadow = true; G.add(o); }
      continue;
    }
    const seat = new T.Mesh(new T.BoxGeometry(s.D, s.top - (laid ? 0.5 : 0.45), W - 0.04), M.seat); seat.position.set(s.face - s.D / 2, (s.top - (laid ? 0.5 : 0.45)) / 2, zc); seat.receiveShadow = true; G.add(seat);
    if (laid) { const e = err[k - 1] || 0, m = new T.Mesh(OR ? stepGeo(T, s.D, 0.5, W - 0.06, 0.02) : new T.BoxGeometry(s.D, 0.5, W - 0.06), M.step); m.position.set(s.face - s.D / 2 + e, s.top - 0.25, zc); m.castShadow = true; m.receiveShadow = true; G.add(m); }
  }
  if (MADREGOT && n < 12) { const r = new T.Mesh(sela(T, W - 0.02), W3.sela || (W3.sela = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }))); r.position.z = zc; r.receiveShadow = true; G.add(r); }
  // the podium's own core behind the flight (the opening is keyed half an amah into it)
  const ch = n >= 12 ? 6 : MADREGOT && n < 11 ? 5 : 5.5, c = new T.Mesh(new T.BoxGeometry(S.podium - S.x0, ch, W - 0.02), M.stone); c.position.set((S.x0 + S.podium) / 2, ch / 2, zc); G.add(c);
  W3.stepsN = n;
}
/** the floor of the flight as laid (stages.floorHook): the stones and seats; null outside it */
export function flightFloor(x, z) {
  const S = B3.steps; if (x < S.x0 || x > S.x1 || z < S.z0 || z > S.z1) return null;
  const n = W3.stepsN | 0; if (x < S.podium) return n >= 12 ? 6 : 5.5;
  let y = 0; for (let k = 1; k <= 12; k++) { const s = stepOf(k); if (x <= s.face + 1e-3 && x >= s.face - s.D - 1e-3) y = Math.max(y, k <= n ? s.top : s.top - 0.45); }
  return y;
}

/* ───────── the ring as the save has it ───────── */
const keyOf = (st, id) => JSON.stringify([st.gv[id] || null, id === 'C' ? st.gv.W || null : null]);
function placeBuild(X, st, id) {
  const old = W3.groups[id]; if (old) for (const h of old) h.dispose();
  W3.groups[id] = [];
  const s = st.gv[id];
  if (GADER && s && !(s.built | 0) && (s.part | 0) > 0) {   // ── gader ── (between two visits the fence waits exactly where he stopped)
    const r = layPlace(id, st)[0], g = standing(s.part | 0); g.position.set(r.start[0], floorAt(X, r.start[0], r.start[1]), r.start[1]); g.rotation.y = Math.atan2(-r.dir[1], r.dir[0]);
    W3.G.add(g); g.visible = !W3.hidden.has(id); W3.groups[id].push({ g, dispose: () => dropGroup(g) }); W3.keys[id] = keyOf(st, id); return;
  }
  if (!s || !(s.built | 0)) { W3.keys[id] = keyOf(st, id); return; }
  const corner = CORNER_IDS.includes(id);
  const rows = corner ? layCorner(id, st) : layPlace(id, st);
  rows.forEach((row, gi) => {
    if (gi >= (s.built | 0)) return;
    const side = corner ? CORNERS[id].arms[gi].side : SIDE_OF[id];
    const anchorPost = !corner && (gi === 0 ? id !== 'C' : !!rows[gi - 1].pillar);
    const weak = (s.weak || []).filter((w) => w.gi === gi).map((w) => ({ mi: 0, k: w.k }));
    const h = groupMesh(X, row, { side, layers: (s.layers && s.layers[gi]) || 1, weak, anchorPost });
    W3.G.add(h.g); W3.groups[id].push(h);
  });
  if (corner) { const cs = cornerSill(X, id, s.off || [0, 0]); W3.G.add(cs.g); W3.groups[id].push(cs); }
  for (const h of W3.groups[id]) h.g.visible = !W3.hidden.has(id);
  W3.keys[id] = keyOf(st, id);
}
function pillarsBuild(X, st) {
  for (const id of TABLET_IDS) {
    const o = st.ot[id], at = o && o.built ? tabletAt(id, st) : null, key = at ? JSON.stringify([at.c.map((v) => +v.toFixed(3)), !!o.done, o.stains || []]) : null;
    if (W3.pillars[id] && W3.pillars[id].key === key) continue;
    if (W3.pillars[id]) { W3.G.remove(W3.pillars[id].G); W3.pillars[id].G.traverse((q) => q.geometry && q.geometry.dispose()); W3.pillars[id] = null; }
    if (!at) continue;
    const P = pillarMesh(X, id, at, { red: !!o.done, stains: (o.stains || []).map((s) => ({ u: s.u, len: s.len, dry: s.dry, gone: s.gone, cleaned: s.cleaned })) });
    P.key = key; W3.pillars[id] = P; W3.G.add(P.G); P.G.visible = !W3.hidden.has('t:' + id);
  }
}
function mastsBuild(X, st) {
  for (const k of Object.keys(TARGETS)) {
    const on = !!st.masts[k] && !st.ended;
    if (on && !W3.masts[k]) { W3.masts[k] = mastMesh(X, k); W3.G.add(W3.masts[k].G); }
    if (!on && W3.masts[k]) { W3.G.remove(W3.masts[k].G); W3.masts[k] = null; }
  }
  const pc = !!(st.gv.SW && st.gv.SW.poleC) && !st.ended;
  if (pc && !W3.pole) {
    const T = X.THREE, M = mats3(X), [x, z] = B3.poleClosing, y = floorAt(X, x, z), G = new T.Group(); G.position.set(x, y, z);
    const p = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1, 6), M.mast); p.position.y = 0.5; G.add(p);
    const r = new T.Mesh(new T.PlaneGeometry(0.3, 0.12), M.white); r.position.set(0.15, 0.92, 0); G.add(r);
    W3.pole = G; W3.G.add(G);
  }
  if (!pc && W3.pole) { W3.G.remove(W3.pole); W3.pole = null; }
}
function marksBuild(X, st) {
  const n = st.marks | 0; if (W3.marksN === n && W3.marksEnded === !!st.ended) return;
  if (W3.marks) { W3.G.remove(W3.marks); W3.marks = null; }
  W3.marksN = n; W3.marksEnded = !!st.ended; if (!n) return;
  const T = X.THREE, M = mats3(X), G = new T.Group(); W3.marks = G; W3.G.add(G);
  marksOf(st).slice(0, n).forEach((mk) => {
    const y = floorAt(X, mk.p[0], mk.p[1]), b = new T.Mesh(new T.BoxGeometry(0.9, 0.05, 0.36), st.ended ? M.markOn : M.mark);
    b.position.set(mk.p[0], y + TF + 0.03, mk.p[1]); b.rotation.y = Math.atan2(-mk.dir[1], mk.dir[0]); G.add(b);
  });
}
function goldBuild(X) {
  const T = X.THREE, M = mats3(X), L = B3.line, G = new T.Group(); G.name = 'h145-gold';
  const seg = (a, b) => { const L2 = Math.hypot(b[0] - a[0], b[1] - a[1]), m = new T.Mesh(new T.BoxGeometry(L2, 0.02, 0.1), M.gold), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; m.position.set(mx, floorAt(X, mx, mz) + 0.025, mz); m.rotation.y = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); G.add(m); };
  seg([L.x0, L.z0], [L.x1, L.z0]); seg([L.x0, L.z1], [L.x1, L.z1]); seg([L.x0, L.z0], [L.x0, L.z1]);
  seg([L.x1, L.z0], [L.x1, B3.gap[0]]); seg([L.x1, B3.gap[1]], [L.x1, L.z1]);
  W3.gold = G; W3.G.add(G);
}

/* ───────── the old ring cut away, the flight's place open ───────── */
const HOLES = () => {
  const L = B3.line, S = B3.steps, w = 0.75;
  return [[L.x0 - 1.5, L.z0 - w, L.x1 + 1.5, L.z0 + w], [L.x0 - 1.5, L.z1 - w, L.x1 + 1.5, L.z1 + w], [L.x0 - w, L.z0 - 1.5, L.x0 + w, L.z1 + 1.5], [L.x1 - w, L.z0 - 1.5, L.x1 + w, L.z1 + 1.5], [S.x0, S.z0, S.x1, S.z1]];
};
export function holesSync(X) {
  const S0 = X.stages; if (!S0) return;
  // (siteOpen recompiles the site's materials: only once, and again only after the site's status was set anew)
  let fresh = !W3.opened;
  try { const i = S0.siteInfo ? S0.siteInfo('sorag') : null; if (i && i.status !== 'done') { S0.setStage('sorag', 'done', 1, { instant: true }); fresh = true; } } catch (e) { /* */ }
  if (fresh) { try { if (S0.siteOpen) W3.opened = !!S0.siteOpen('sorag', true); } catch (e) { /* */ } }
  try { if (S0.siteHoles) S0.siteHoles('sorag', HOLES(), -1, 6.02); } catch (e) { /* */ }
}

export function initWorld3(X) {
  if (W3.G && W3.X === X) return;
  W3.X = X; mats3(X); globalThis.__H145_W3 = W3;   // (tests)
  const T = X.THREE; W3.G = new T.Group(); W3.G.name = 'h145-world';
  try { X.props.root.add(W3.G); } catch (e) { X.scene.add(W3.G); }
  goldBuild(X);
  try { if (X.stages.floorHook) X.stages.floorHook(flightFloor); } catch (e) { /* */ }
  holesSync(X);
}
/** the world against the save (cheap when nothing changed) */
export function syncWorld3(X, st) {
  if (!W3.G) initWorld3(X);
  if (W3.gold) W3.gold.visible = !over(X, 'sorag');   // ── tzevet-10 ── (the drawing on the floor goes when the ring stands: it lay there for ever)
  for (const id of [...PLACES, 'C', ...CORNER_IDS]) if (W3.keys[id] !== keyOf(st, id)) placeBuild(X, st, id);
  pillarsBuild(X, st); mastsBuild(X, st); marksBuild(X, st);
  const sk = JSON.stringify(st.steps); if (W3.stepsKey !== sk) { W3.stepsKey = sk; stepsBuild(X, st); }
}
/** an act works on a place: its standing pieces hidden while its own are on (id: a place, or 't:N1' for a pillar) */
export function hide3(id, on) {
  if (on) W3.hidden.add(id); else W3.hidden.delete(id);
  if (id.startsWith('t:')) { const P = W3.pillars[id.slice(2)]; if (P) P.G.visible = !on; return; }
  for (const h of W3.groups[id] || []) h.g.visible = !on;
}
/** the finished ring kept in the world after the stage (and after a reload: pack3 rest): the director's frame no longer runs, and the
 *  game sets the old 'sorag' site anew when it completes the stage (its materials lose the cut) — so a light keeper puts the cut back
 *  every 2.5 s (siteOpen is a no-op on materials already cut; siteHoles only sets uniforms) */
export function keepRing3(X, st) {
  initWorld3(X); syncWorld3(X, st);
  if (W3.keeper) return;
  W3.keeper = setInterval(() => { try { W3.opened = false; holesSync(X); if (W3.G && !W3.G.parent) { try { X.scene.add(W3.G); } catch (e) { /* */ } } } catch (e) { /* */ } }, 2500);
  W3.opened = false; holesSync(X);
}
export function rebuild3(X, st, id) { if (id && id.startsWith('t:')) { pillarsBuild(X, st); return; } if (id) placeBuild(X, st, id); }
let hT = 0;
export function frameWorld3(dt, X) {
  W3.t += dt; hT -= dt;
  if (hT <= 0) { hT = 1.5; holesSync(X); }
  // the cloth of a mast stirs (§3.1: the west's light wind)
  for (const [k, m] of Object.entries(W3.masts)) if (m) m.cloth.rotation.z = Math.sin(W3.t * (k === 'W' || k === 'Wn' ? 3.1 : 1.3)) * (k === 'W' || k === 'Wn' ? 0.06 : 0.015);
}
export { BEAM };
