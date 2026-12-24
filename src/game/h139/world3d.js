/* ── build 139 ── h139/world3d.js — the new stage 01's site in the one world, drawn from the save (spec v6 §4 "תחושת בנייה והתקדמות"):
 * every success leaves a permanent mark that is seen from afar, exactly where it was built (Dragon Quest Builders 2: the gold blueprint
 * replaced piece by piece by real material; Terra Nil: the ground changes to the eye).
 *  · the rock (sw:rock): a boulder until it is split; then a cut floor at its level with the break line and a block ready to drag;
 *  · the quarry (n:quarry): its cut face, and the blocks waiting (st.blocks);
 *  · each region's heap by its wall: the stones that came down the road (pile);
 *  · the walls: the courses laid (the site's count) in stone; the courses still wanting in transparent gold (the blueprint);
 *  · the fill: each column's height in packed earth, the rest to the line in gold; a stable valley lighter, with its lined channel;
 *  · the work board of each region (§1): its three big signs — a stone missing, a course missing, a fill missing — lit when wanting.
 * Every place from BOOK.s01.site (grid.js). The act's own things stand where the world's are while it runs: the world's ones at that
 * station are hidden then (no double rock, no double wall). */
import { over } from '../olam/tnu-tzevet.js';   // ── tzevet-5 ── (one switch: ?tzevet=0 = as before)
import { BOOK } from '../world/grid.js';
import { NEED, ON_REGIONS } from './site.js';
import { rockSpot } from './act-bkia.js';
import { facesOf, UNIT, COURSE_H } from './act-choma.js';
import { sectionOf, COLW, CELL } from './act-miluy.js';
import { boulderGeo, shownGround } from './act3d.js';

const ST = (id) => BOOK.s01.site.entries.find((e) => e.id === id);
export const SH = { X: null, g: null, key: '', mats: null, boards: {}, safe: [], safeAt: {}, pulse: 0 };
function mats(X) {
  if (SH.mats) return SH.mats; const T = X.THREE, std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.88, ...o });
  SH.mats = {
    rock: std('#C8B898', /[?&]boulder=old/.test(location.search) ? { flatShading: true } : { vertexColors: true }),   // ── prusa1 ── (the new outcrop carries its tones) ── /prusa1 ──
     cut: std('#D9CDB2'), stone: std('#E2D6BA', { flatShading: true }), stone2: std('#D6C8AA', { flatShading: true }),
    ghost: new T.MeshBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0.03, depthWrite: false }),   // ── prusa1 ── (0.16 → 0.03: ירון's "צלליות רפאים": the plan's fill washed the site's men and tools white; the gold edges stay) ── /prusa1 ──
    ghostEdge: new T.LineBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0.55 }),
    safe: std('#FFD24A', { emissive: '#B07A00', emissiveIntensity: 0.55, transparent: true, opacity: 0.9 }),
    road: std('#9C8460', { side: T.DoubleSide }), yard: std('#B7A684', { side: T.DoubleSide }), chips: std('#D2C6A6', { side: T.DoubleSide }),
    earth: std('#8A6A44'), packed: std('#A88A60'), drain: std('#6E8FA8'), quarry: std('#BBAE95', { flatShading: true }), line: std('#5A4428'),
  };
  return SH.mats;
}
const clear = (G) => { for (let i = G.children.length - 1; i >= 0; i--) { const o = G.children[i]; G.remove(o); o.traverse && o.traverse((q) => { if (q.geometry) q.geometry.dispose(); if (q.material && q.material.map) { q.material.map.dispose(); q.material.dispose(); } }); } };
function box(X, D, mat, w, h, d, x, y, z, name) { const T = X.THREE, m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; m.name = name || 'h139'; D.add(m); return m; }
function ghostBox(X, D, w, h, d, x, y, z) { const T = X.THREE, M = mats(X), m = box(X, D, M.ghost, w, h, d, x, y, z, 'h139-ghost'); m.castShadow = false; const e = new T.LineSegments(new T.EdgesGeometry(m.geometry), M.ghostEdge); m.add(e); return m; }
const gnd = (X, x, z) => shownGround(X, x, z);
/** a sheet draped on the shown ground (a hand's breadth over it): the rectangle c ± a·la ± b·lb, n × n cells */
function drape(X, D, mat, cx, cz, ax, az, la, bx, bz, lb, n = 6, up = 0.14) {
  const T = X.THREE, pos = [], idx = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const u = (i / n * 2 - 1) * la, v = (j / n * 2 - 1) * lb, x = cx + ax * u + bx * v, z = cz + az * u + bz * v; pos.push(x, gnd(X, x, z) + up, z); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + 1, c = a + n + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, mat); m.receiveShadow = true; m.name = 'h139-ground'; D.add(m); return m;
}
/** a road of the site (BOOK.s01.site.road): a ribbon of packed earth 5 amot wide along its line, seen from afar */
function roadRibbon(X, D, mat, line) {
  const T = X.THREE, pts = [];
  for (let i = 0; i < line.length - 1; i++) { const [x0, z0] = line[i], [x1, z1] = line[i + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 6)); for (let k = i ? 1 : 0; k <= n; k++) pts.push({ x: x0 + (x1 - x0) * k / n, z: z0 + (z1 - z0) * k / n }); }
  const pos = [], idx = [];
  pts.forEach((p, i) => { const q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q.x - o.x, dz = q.z - o.z, L = Math.hypot(dx, dz) || 1, sx = -dz / L, sz = dx / L;
    for (const k of [-2.6, 2.6]) { const x = p.x + sx * k, z = p.z + sz * k; pos.push(x, gnd(X, x, z) + 0.1, z); } if (i) { const b = i * 2; idx.push(b - 2, b, b - 1, b - 1, b, b + 1); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, mat); m.receiveShadow = true; m.name = 'h139-road'; D.add(m); return m;
}
/** what the act now running covers (its station's world things are hidden meanwhile) */
function busy(X) { try { if (!X.acting || !X.acting()) return null; const m = X.mission, w = X.M && X.M.st.where; return m && w ? { k: m.k, region: w.region, station: w.station } : null; } catch (e) { return null; } }

export function sync(X, M) {
  if (!SH.g || !M) return;
  const st = M.st, B = busy(X), late = !B && over(X, 'har'), key = JSON.stringify([late, st.regions, st.blocks, st.opened, B, st.milestones]);
  if (key === SH.key) return; SH.key = key;
  const D = SH.g, Mt = mats(X), T = X.THREE; clear(D);
  SH.safe = [];
  if (late) return;   // ── tzevet-5 ── (R17: the Mount is paved: its work site is gone; a visit draws it again)
  // ── the stations read from afar by their matter (the rule-67 review of build 139): the roads in packed earth, the quarry's pale
  //    yard of fresh-cut rock, a strip of pale chips at each wall's foot; the fill is earth in layers, the rocks stand on a pale pad ──
  try {
    const RD = BOOK.s01.site.road; for (const k of ['main', 'south', 'east']) if (RD[k] && !(B && B.k === 'hovala')) roadRibbon(X, D, Mt.road, RD[k]);
    const q = ST('n:quarry'); drape(X, D, Mt.yard, q.x - 6, q.z + 16, 1, 0, 26, 0, 1, 20, 16, 0.3);
  } catch (e) { /* */ }
  // ── the rocks of the regions (the south-west's split opens the way to it; the east's, the north's top) ──
  for (const rg of ['sw', 'e', 'n']) {
    const R = rockSpot(rg + ':rock'), y = gnd(X, R.x, R.z), r = st.regions[rg]; if (!r) continue;
    try { drape(X, D, Mt.yard, R.x, R.z, 1, 0, 10, 0, 1, 10, 8, 0.3); } catch (e) { /* */ }
    if (B && B.k === 'bkia' && B.region === rg) continue;
    if (!r.rock) { const m = new T.Mesh(boulderGeo(T, R.r, (1 * 13 + R.x) | 0, 0.62), Mt.rock); m.position.set(R.x, y + R.r * 0.28, R.z); m.castShadow = m.receiveShadow = true; D.add(m); }
    else { box(X, D, Mt.cut, 10, 0.5, 8, R.x, y + 0.25, R.z); box(X, D, Mt.line, 9, 0.06, 0.18, R.x, y + 0.52, R.z); box(X, D, Mt.stone, 3.2, 1.8, 2.4, R.x + 6.5, y + 0.9, R.z + 2); }
  }
  // ── the quarry: its face, the blocks waiting ──
  {
    const q = ST('n:quarry'), R = rockSpot('n:quarry'), y = gnd(X, R.x, R.z);
    // ── prusa1 ── (the cut face behind the rock, away from the Mount) in steps, as a quarry is cut: a tall back, two benches, and
    //  blocks half-cut out of the lowest; the cutters stand on the ground in front of it (BOOK.hamon.s1), never on its top ── /prusa1 ──
    box(X, D, Mt.quarry, 24, 7, 3, q.x - 14, y + 3.5, q.z + 9);
    box(X, D, Mt.quarry, 22, 4.6, 1.6, q.x - 14, y + 2.3, q.z + 11.2);
    box(X, D, Mt.quarry, 20, 2.2, 1.4, q.x - 14, y + 1.1, q.z + 12.6);
    for (let i = 0; i < 3; i++) box(X, D, Mt.stone, 2.6, 1.6, 1.3, q.x - 21 + i * 7, y + 0.8, q.z + 13.9);
    if (!(B && B.k === 'bkia' && B.station === 'n:quarry')) { const m = new T.Mesh(boulderGeo(T, R.r, 5, 0.62), Mt.rock); m.position.set(R.x, y + R.r * 0.28, R.z); m.castShadow = true; D.add(m); }
    for (let i = 0; i < Math.min(6, st.blocks | 0); i++) box(X, D, Mt.stone, 3.2, 1.8, 2.4, q.x + 4 + (i % 3) * 4, y + 0.9 + Math.floor(i / 3) * 1.8, q.z + 10);
  }
  for (const rg of ON_REGIONS) {
    const r = st.regions[rg], N = NEED[rg]; if (!r) continue;
    if (!N.courses) { board(X, D, rg, M); continue; }
    // ── the wall: the courses laid in stone, the rest in gold ──
    const len = rg === 's' ? 16 : 12, F = facesOf(1, rg, len).A, mid = { x: F.o.x + F.dir.x * len * UNIT / 2, z: F.o.z + F.dir.z * len * UNIT / 2 }, foot = gnd(X, mid.x, mid.z);
    const hideGhost = B && B.k === 'choma' && B.region === rg;
    try { drape(X, D, Mt.chips, mid.x + F.n.x * 3.2, mid.z + F.n.z * 3.2, F.dir.x, F.dir.z, len * UNIT / 2 + 3, F.n.x, F.n.z, 2.6, 14, 0.3); } catch (e) { /* */ }
    for (let c = 0; c < N.courses; c++) {
      const y = foot + 0.6 + c * COURSE_H + COURSE_H / 2, ox = -F.n.x * (UNIT / 2 - 0.05), oz = -F.n.z * (UNIT / 2 - 0.05);
      if (c < r.courses) {
        // the course in stones of 2 and 3 units, staggered (the joints bound: the pattern of the spec's table, A: 3, 6, 8, 10 / 2, 5, 7, 9)
        const cuts = c % 2 ? [0, 2, 5, 7, 9, len] : [0, 3, 6, 8, 10, len];
        if (len === 16) cuts.splice(0, cuts.length, ...(c % 2 ? [0, 2, 5, 8, 10, 13, 16] : [0, 3, 6, 9, 11, 14, 16]));
        for (let i = 0; i + 1 < cuts.length; i++) { const a = cuts[i], b = cuts[i + 1], w = (b - a) * UNIT - 0.14, cx = F.o.x + F.dir.x * (a + b) / 2 * UNIT, cz = F.o.z + F.dir.z * (a + b) / 2 * UNIT; box(X, D, (i + c) % 2 ? Mt.stone : Mt.stone2, Math.abs(F.dir.x) * w + Math.abs(F.n.x) * (UNIT - 0.1), COURSE_H - 0.1, Math.abs(F.dir.z) * w + Math.abs(F.n.z) * (UNIT - 0.1), cx + ox, y, cz + oz); }
      } else if (!hideGhost) ghostBox(X, D, Math.abs(F.dir.x) * len * UNIT + Math.abs(F.n.x) * UNIT, COURSE_H, Math.abs(F.dir.z) * len * UNIT + Math.abs(F.n.z) * UNIT, mid.x + ox, y, mid.z + oz);
    }
    // ── the heap by the wall ──
    const hp = { x: mid.x - F.n.x * 14 + F.dir.x * 10, z: mid.z - F.n.z * 14 + F.dir.z * 10 }, hy = gnd(X, hp.x, hp.z);
    for (let i = 0; i < Math.min(8, r.pile | 0); i++) box(X, D, Mt.stone, 3.2, 1.8, 2.4, hp.x + (i % 3) * 3.6 * F.dir.x, hy + 0.9 + Math.floor(i / 3) * 1.8, hp.z + (i % 3) * 3.6 * F.dir.z);
    // ── the fill ──
    if (!(B && B.k === 'miluy' && B.region === rg)) {
      const S = sectionOf(rg), n = N.fillCols.length, dMax = Math.max(...N.fillCols), yTop = gnd(X, S.o.x + S.a.x * n * COLW / 2, S.o.z + S.a.z * n * COLW / 2) + dMax + 0.6;
      const safe = M.safeOf(rg);
      N.fillCols.forEach((need, c) => {
        const bot = yTop - need, h = Math.min(need, r.cols[c] || 0), p = { x: S.o.x + S.a.x * (c * COLW + COLW / 2), z: S.o.z + S.a.z * (c * COLW + COLW / 2) };
        const sx = Math.abs(S.a.x) * (COLW - 0.1) + Math.abs(S.b.x) * (3 * CELL), sz = Math.abs(S.a.z) * (COLW - 0.1) + Math.abs(S.b.z) * (3 * CELL);
        if (h > 0.02) box(X, D, r.stable ? Mt.packed : Mt.earth, sx, h, sz, p.x, bot + h / 2, p.z);
        if (need - h > 0.02) ghostBox(X, D, sx, need - h, sz, p.x, bot + h + (need - h) / 2, p.z);
        // the safe line (the rule-67 review of build 139: "a new course is laid, and the line is SEEN rising"): a gold plate at the
        // height the wall allows; it climbs from where it stood (SH.safeAt remembers) to its new height (frameWorld)
        { const sf = Math.min(need, safe[c] || 0), k = rg + ':' + c, was = SH.safeAt[k] != null ? SH.safeAt[k] : sf;
          if (sf < need - 0.02 || was < sf - 0.02) { for (const e of [-1, 1]) { const m = box(X, D, Mt.safe, Math.abs(S.a.x) * COLW + Math.abs(S.b.x) * 0.5, 0.3, Math.abs(S.a.z) * COLW + Math.abs(S.b.z) * 0.5, p.x + S.b.x * e * 1.5 * CELL, bot + was + 0.1, p.z + S.b.z * e * 1.5 * CELL); m.castShadow = false; SH.safe.push({ m, k, bot, want: sf }); } }
          else SH.safeAt[k] = sf; }
      });
      if (r.drain) { const a0 = { x: S.o.x + S.a.x * n * COLW * 0.55 - S.b.x * CELL * 1.4, z: S.o.z + S.a.z * n * COLW * 0.55 - S.b.z * CELL * 1.4 }; box(X, D, Mt.drain, Math.abs(S.b.x) * CELL * 3 + 0.6, 0.12, Math.abs(S.b.z) * CELL * 3 + 0.6, a0.x + S.b.x * CELL * 1.5, yTop + 0.08, a0.z + S.b.z * CELL * 1.5); }
    }
    board(X, D, rg, M);
  }
}
/** the work board of a region: three big signs over it (a stone, a course, a fill missing), lit when wanting; ✓ when done */
function board(X, D, rg, M) {
  const T = X.THREE, b = M.board(rg), done = M.regionDone(rg), open = M.regionOpen(rg);
  const cv = document.createElement('canvas'); cv.width = 384; cv.height = 128; const g = cv.getContext('2d');
  g.fillStyle = 'rgba(30,20,10,.72)'; g.beginPath(); g.roundRect ? g.roundRect(4, 4, 376, 120, 26) : g.rect(4, 4, 376, 120); g.fill();
  g.strokeStyle = done ? '#9EF08A' : '#FFD24A'; g.lineWidth = 5; g.stroke();
  g.font = '800 26px Heebo, system-ui'; g.textAlign = 'center'; g.fillStyle = '#FFF6E0'; g.direction = 'rtl';
  g.fillText(BOOK.s01.site.regions[rg].name + (done ? ' ✓' : !open ? ' 🔒' : ''), 192, 36);
  const icons = [['🪨', b.stone], ['🧱', b.course], ['🟫', b.fill]];
  icons.forEach(([ic, on], i) => { const x = 72 + i * 120; g.globalAlpha = on ? 1 : 0.28; g.font = '44px system-ui'; g.fillText(ic, x, 96); if (on) { g.globalAlpha = 1; g.fillStyle = '#FF7A5A'; g.beginPath(); g.arc(x + 28, 64, 9, 0, Math.PI * 2); g.fill(); g.fillStyle = '#FFF6E0'; } });
  g.globalAlpha = 1;
  const tex = new T.CanvasTexture(cv); tex.anisotropy = 4;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
  const R = BOOK.s01.site.regions[rg], y = gnd(X, R.x, R.z) + 30; sp.position.set(R.x, y, R.z); sp.scale.set(36, 12, 1); sp.name = 'h139-board'; sp.renderOrder = 5; D.add(sp);
}
function build(X) { const g = new X.THREE.Group(); g.name = 'h139-site'; X.props.root.add(g); SH.g = g; }
export function initWorld(X) {
  SH.X = X; mats(X);
  try { window.__H139_SH = SH; } catch (e) { /* (the probes' eyes) */ }
  if (!SH.g || !SH.g.parent) build(X);
  SH.key = ''; sync(X, X.M);
}
let jT = 0;
export function frameWorld(dt, X) {
  if (!SH.X) return; jT -= dt; if (jT <= 0) { jT = 0.5; sync(X, X.M); }
  SH.pulse = (SH.pulse || 0) + dt;
  const moved = {};
  for (const q of SH.safe) {   // the safe lines climb to their height, glowing while they move (two bars a column, one step a frame)
    if (!(q.k in moved)) { const at = SH.safeAt[q.k] != null ? SH.safeAt[q.k] : q.want, d = q.want - at; SH.safeAt[q.k] = at + Math.sign(d) * Math.min(Math.abs(d), dt * 1.1); moved[q.k] = Math.abs(d) > 0.01; }
    q.m.position.y = q.bot + SH.safeAt[q.k] + 0.1;
  }
  if (SH.mats && SH.mats.safe) SH.mats.safe.emissiveIntensity = Object.values(moved).some(Boolean) ? 1.4 + 0.6 * Math.sin(SH.pulse * 12) : 0.55;
}
export function restWorld(X, M) { SH.X = X; mats(X); if (!SH.g || !SH.g.parent) build(X); SH.key = ''; sync(X, M); }
