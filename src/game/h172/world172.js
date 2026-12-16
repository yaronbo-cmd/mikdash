/* ── build 172 ── h172/world172.js — what a FORK puts in the world (spec v4.5.1 §1.1א; BOOK.sB172). Its own group in the props.
 *  · THE TWO LIGHT PATHS: from the child's feet to the two works, on the ground. The role's own side ("שלך") in the garments' white,
 *    the other in gold, both as bright; a soft pulse runs along each, outward. No menu, no clock: the fork waits as long as it needs.
 *  · AT EACH SIDE a kohen PREPARES THE VESSEL (no idle figure: he works — the knife at the ring, the tani by the golden altar, the
 *    kaf and the bazach on their table, the silver machta at the kevesh). When the child comes near (12 amot) a hand print shows over
 *    the vessel and a short haptic of the side's own character runs: heavy and sharp for the knife, light and rolling for the machta.
 *  · "צל חי": when the child takes a side, the other side's kohen starts that work at once and goes on in the background, in the same
 *    world, with his own small sound; the chosen side's kohen goes off to his next work. */
import { BOOK } from '../world/grid.js';
import { helperKohen } from '../h157/world157.js';
import { FORKS, roleSide, isMemune } from './tzmatim.js';

const F172 = BOOK.sB172;
export const W172 = { g: null, X: null, key: '', paths: [], marks: [], kohen: {}, shadow: null, near: {}, t: 0 };
const mat = (T, c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true, ...o });
const gy = (X, x, z, y0) => { try { const g = X.ground(x, z); return Number.isFinite(g) ? g : y0; } catch (e) { return y0; } };
export const placeOf = (fid) => F172[fid];

function group(X) {
  if (W172.g && W172.g.parent) return W172.g;
  const T = X.THREE, g = new T.Group(); g.name = 'h172-world';
  try { X.props.root.add(g); } catch (e) { X.scene.add(g); }
  W172.g = g; W172.X = X; W172.key = '';
  return g;
}
/** a sprite with an emoji/text drawn on a canvas (the hand print, the diary's check) */
function label(T, text, o = {}) {
  const CW = o.wide ? 640 : 256; const cv = document.createElement('canvas'); cv.width = CW; cv.height = 128; const g = cv.getContext('2d');
  g.font = `${o.px || 84}px system-ui, "Noto Color Emoji", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (o.plate) { g.fillStyle = 'rgba(20,14,6,.72)'; g.beginPath(); g.roundRect ? g.roundRect(8, 14, CW - 16, 100, 46) : g.rect(8, 14, CW - 16, 100); g.fill(); g.lineWidth = 6; g.strokeStyle = o.plate; g.stroke(); }
  if (o.ring) { g.beginPath(); g.arc(128, 64, 56, 0, Math.PI * 2); g.lineWidth = 8; g.strokeStyle = o.ring; g.stroke(); }
  g.fillStyle = o.c || '#FFF6E0'; g.fillText(text, CW / 2, 66);
  const tex = new T.CanvasTexture(cv); const s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  s.scale.set(o.w || 3.2, (o.w || 3.2) / (CW / 128), 1); s.renderOrder = 30; return s;
}
/** one light path along the book's points (on the ground, a ribbon of short glowing tiles) */
function path(X, pts, color, y0) {
  const T = X.THREE, g = new T.Group(); g.name = 'h172-path';
  const tiles = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 1.45));
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u;
      const m = new T.Mesh(new T.BoxGeometry(1.7, 0.07, 1.15), new T.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, depthWrite: false }));
      m.position.set(x, gy(X, x, z, y0) + 0.08, z); m.rotation.y = Math.atan2(bx - ax, bz - az); g.add(m); tiles.push(m);
    }
  }
  g.userData.tiles = tiles; return g;
}
const VESSEL = {
  dam: (T) => { const g = new T.Group(); const b = new T.Mesh(new T.BoxGeometry(0.08, 0.06, 0.9), mat(T, '#D8DDE4', { metalness: 0.8, roughness: 0.3 })); b.position.y = 1.2; g.add(b); const h = new T.Mesh(new T.BoxGeometry(0.12, 0.12, 0.3), mat(T, '#6B4A2E')); h.position.set(0, 1.2, 0.55); g.add(h); return g; },
  zahav: (T) => { const g = new T.Group(); const p = new T.Mesh(new T.CylinderGeometry(0.42, 0.32, 0.22, 12), mat(T, '#D9B24A', { metalness: 0.7, roughness: 0.35 })); p.position.y = 1.0; g.add(p); return g; },
  kaf: (T) => { const g = new T.Group(); const t = new T.Mesh(new T.BoxGeometry(1.4, 0.1, 0.9), mat(T, '#EDE6D6')); t.position.y = 0.9; g.add(t); for (const [x, z] of [[-0.6, -0.35], [0.6, -0.35], [-0.6, 0.35], [0.6, 0.35]]) { const l = new T.Mesh(new T.BoxGeometry(0.1, 0.9, 0.1), mat(T, '#D9D2C2')); l.position.set(x, 0.45, z); g.add(l); } const k = new T.Mesh(new T.CylinderGeometry(0.42, 0.3, 0.34, 14), mat(T, '#D9B24A', { metalness: 0.7, roughness: 0.35 })); k.position.y = 1.12; g.add(k); const z0 = new T.Mesh(new T.CylinderGeometry(0.22, 0.18, 0.18, 12), mat(T, '#F0E6C8', { metalness: 0.4 })); z0.position.y = 1.32; g.add(z0); const c = new T.Mesh(new T.SphereGeometry(0.2, 8, 5), mat(T, '#E8DCC0')); c.scale.y = 0.5; c.position.y = 1.42; g.add(c); return g; },
  machta: (T) => { const g = new T.Group(); const p = new T.Mesh(new T.CylinderGeometry(0.5, 0.4, 0.18, 12), mat(T, '#C9CED6', { metalness: 0.8, roughness: 0.3 })); p.position.y = 0.95; g.add(p); const h = new T.Mesh(new T.BoxGeometry(0.12, 0.08, 1.1), mat(T, '#C9CED6', { metalness: 0.8 })); h.position.set(0, 0.98, 0.75); g.add(h); return g; },
};
/** the fork as it stands now (paths, preparers, hand prints) — redrawn only when it changed */
export function sync172(X, M) {
  const g = group(X), T = X.THREE;
  const f = M && M.fork ? M.fork() : null, s = M && M.shift ? M.shift() : null;
  const key = f ? f.id + ':' + (s && s.role) : '';
  if (key === W172.key) return; W172.key = key;
  for (const c of g.children.slice()) if (c.name !== 'h172-shadow' && c.name !== 'h172-leave' && c.name !== 'h172-wait') g.remove(c);
  W172.paths = []; W172.marks = []; W172.kohen = {}; W172.near = {};
  if (!f) return;
  const P = F172[f.id], mine = roleSide(s, f), memune = isMemune(s), st = M.st || {};
  for (const side of ['A', 'B']) {
    const Q = P[side], k = f[side][0];
    const col = mine === side ? '#F6F2E6' : '#FFD24A';
    const p = path(X, Q.path, col, Q.y); p.userData.side = side; g.add(p); W172.paths.push(p);
    // the preparer and his vessel
    const v = (VESSEL[k] || VESSEL.zahav)(T); const vy = gy(X, Q.x, Q.z, Q.y); v.position.set(Q.x, vy, Q.z); v.name = 'h172-vessel'; v.userData.side = side; g.add(v);
    const kh = helperKohen(T); const off = side === 'A' ? 1.3 : -1.3; kh.position.set(Q.x + off, vy, Q.z + 0.9); kh.rotation.y = Math.atan2(-off, -0.9) - Math.PI / 2; kh.name = 'h172-prep'; kh.userData.side = side; kh.userData.base = vy; g.add(kh); W172.kohen[side] = kh;
    // a warm light where the vessel waits (the dawn is still dark: the work must be seen from the fork); fork 1's B also at the open gate
    { const L = new T.PointLight('#FFC27A', Q.y > 20 ? 12 : 40, 16, 1.6); L.position.set(Q.x, vy + 4, Q.z); g.add(L); if (Q.door) { const D = new T.PointLight('#FFD08A', 60, 30, 1.4); D.position.set(Q.door.x - 4, (Q.y || 22) + 6, Q.door.z); g.add(D); } }
    // the hand print (hidden until near) and the diary's check (a side done before by his own hands)
    // rule 67 r1: at the START of each path a fixed sign — the work's icon and short name — before any hand print
    { const p1 = Q.path[1] || Q.path[0], p0 = Q.path[0], ux = p1[0] - p0[0], uz = p1[1] - p0[1], L = Math.hypot(ux, uz) || 1, sx = p0[0] + ux / L * 4.2, sz = p0[1] + uz / L * 4.2;
      const sg = label(T, `${(f.icon || {})[side] || ''} ${side === 'A' ? f.nameA : f.nameB}`, { wide: 1, px: 54, w: 7.5, plate: mine === side ? '#F6F2E6' : '#FFD24A' }); sg.position.set(sx, gy(X, sx, sz, Q.y) + 2.6, sz); sg.name = 'h172-sign'; g.add(sg); }
    const hand = label(T, side === 'A' ? '✋━' : '✋┅', { ring: mine === side ? '#F6F2E6' : '#FFD24A', px: 70 });   // (the haptic's rhythm drawn beside the hand: one long / short ones) hand.position.set(Q.x, vy + 3.4, Q.z); hand.visible = false; hand.userData.side = side; g.add(hand); W172.marks.push(hand);
    const done = st.yoman && st.yoman[f.id] && st.yoman[f.id][side];
    if (done) { const c = label(T, '✓', { c: '#9FD08A', px: 70, w: 1.6 }); c.position.set(Q.x + 1.2, vy + 4.4, Q.z); g.add(c); }
  }
  void memune;
}
/** each frame: the paths' pulse, the preparers' work, the hand print and the haptic when near, the live shadow */
export function frame172(dt, X, M) {
  if (!W172.g) return;
  W172.t += dt; const t = W172.t;
  for (const p of W172.paths) { const tl = p.userData.tiles || []; tl.forEach((m, i) => { const w = 0.5 + 0.5 * Math.sin(t * 4 - i * 0.55); m.material.opacity = 0.45 + 0.45 * w; m.scale.y = 1 + w; }); }
  for (const side of ['A', 'B']) { const k = W172.kohen[side]; if (k) { k.position.y = k.userData.base + 0.06 * Math.abs(Math.sin(t * 3 + (side === 'A' ? 0 : 1.3))); k.rotation.z = 0.06 * Math.sin(t * 3); } }
  const f = M && M.fork ? M.fork() : null;
  { const s = M && M.shift ? M.shift() : null, key = f ? f.id + ':' + (s && s.role) : ''; if (key !== W172.key) sync172(X, M); }   // (the fork taken: the paths and prints go at once)
  if (f && X.heroAt) {
    let h = null; try { h = X.heroAt(); } catch (e) { h = null; }
    if (h && Number.isFinite(h.x)) {
      const P = F172[f.id];
      for (const m of W172.marks) {
        const Q = P[m.userData.side], d = Math.hypot(h.x - Q.x, h.z - Q.z), on = d < 14;
        m.visible = on; if (on) { const s = 3.2 * (1 + 0.12 * Math.sin(t * 6)); m.scale.set(s, s / 2, 1); }
        const was = W172.near[m.userData.side];
        if (on && !was) { try { X.haptic && X.haptic(f.hap[m.userData.side]); X.play(m.userData.side === 'A' && f.id === 'ptiha' ? 'thud' : 'chime'); } catch (e) { /* */ } }
        if (!on && d > 15) W172.near[m.userData.side] = false; else if (on) W172.near[m.userData.side] = true;
      }
    }
  }
  shadowFrame(dt, X);
}
/** the child took `side` of fork `fid`: the chosen side's preparer goes off; the other's starts the live shadow (unless memune) */
export function took172(X, fid, side, memune) {
  const g = group(X), T = X.THREE, P = F172[fid], other = side === 'A' ? 'B' : 'A';
  const go = W172.kohen[side];
  if (go) { go.name = 'h172-leave'; go.userData.leave = { t: 0, dx: 0.9, dz: -1.4 }; }
  W172.kohen[side] = null;
  if (memune) { const w = W172.kohen[other]; W172.kohen[other] = null; if (w) { w.name = 'h172-wait'; W172.wait = { k: w, key: FORKS.find((q) => q.id === fid)[other][0], P: P[other] }; } W172.key = ''; return; }
  const sh = W172.kohen[other]; W172.kohen[other] = null;
  const S = P['shadow' + other];
  const k = sh || helperKohen(T);
  if (!sh) g.add(k);
  { const key = FORKS.find((q) => q.id === fid)[other][0]; const mk = VESSEL[key === 'kaf' ? 'zahav' : key] || VESSEL.zahav; const v = mk(T); v.scale.setScalar(0.8); v.position.set(0.55, -0.15, 0); v.name = 'h172-carry'; k.add(v); }   // (rule 67 r1: he carries his vessel — the work is seen, not only sparks)
  k.name = 'h172-shadow';
  const y0 = gy(X, S.from.x, S.from.z, P[other].y);
  k.position.set(S.from.x, y0, S.from.z);
  W172.shadow = { k, S, fid, side: other, t: -1.3, dur: 14, y: P[other].y, beat: 0, lean: 1 };   // (rule 67 r2: a first whole work cycle in the wide picture — he bends, takes up his vessel and rises — then walks)
  W172.key = '';
}
function shadowFrame(dt, X) {
  const g = W172.g; if (!g) return;
  for (const c of g.children.slice()) {
    if (c.name !== 'h172-leave') continue;
    const L = c.userData.leave; L.t += dt; c.position.x += L.dx * dt * 3; c.position.z += L.dz * dt * 3;
    if (L.t > 3.5) g.remove(c);
  }
  const Wt = W172.wait;   // (the memune's other side: its kohen goes on preparing until the child comes to that work)
  if (Wt) { Wt.k.position.y = gy(X, Wt.k.position.x, Wt.k.position.z, Wt.P.y) + 0.04 * Math.abs(Math.sin(W172.t * 3)); { const ph = W172.t % 3.2; Wt.k.rotation.z = ph < 1.2 ? -0.3 * Math.sin(Math.PI * ph / 1.2) : 0; }   /* rule 67 r2: a slow bend (1.2 s), then a 2 s pause */ /* (rule 67 r1: he checks and arranges the vessel, bending to it again and again) */ let h = null; try { h = X.heroAt(); } catch (e) { h = null; } if (h && Math.hypot(h.x - Wt.P.x, h.z - Wt.P.z) < 5 && X.M && X.M.nowK && X.M.nowK() === Wt.key) { Wt.k.name = 'h172-leave'; Wt.k.userData.leave = { t: 0, dx: 0.9, dz: -1.4 }; W172.wait = null; } }
  const H = W172.shadow; if (!H) return;
  H.t += dt; if (H.t < 0) { H.lean = Math.max(0, H.lean - dt / 1.3); H.k.rotation.z = -0.5 * Math.sin(Math.PI * H.lean); return; }
  const u = Math.min(1, H.t / H.dur), k = H.k, S = H.S;
  const x = S.from.x + (S.to.x - S.from.x) * Math.min(1, u * 1.6), z = S.from.z + (S.to.z - S.from.z) * Math.min(1, u * 1.6);
  k.position.set(x, gy(X, x, z, H.y) + (u * 1.6 < 1 ? 0.05 * Math.abs(Math.sin(H.t * 9)) : 0), z);
  k.rotation.y = Math.atan2(S.to.x - S.from.x, S.to.z - S.from.z) - Math.PI / 2;
  H.beat -= dt;
  if (u * 1.6 >= 1 && H.beat <= 0 && u < 0.95) { H.beat = 1.3; H.lean = 1; try { X.sparks(S.to.x, gy(X, S.to.x, S.to.z, H.y) + 0.9, S.to.z, 3); X.play('pop', { vol: 0.25 }); } catch (e) { /* */ } }
  H.lean = Math.max(0, H.lean - dt * 1.6); k.rotation.z = -0.42 * Math.sin(Math.PI * H.lean);   // (the work itself: he bends over the vessel on each beat, and rises)
  if (u >= 1) { g.remove(k); W172.shadow = null; }
}
export function clear172() { if (W172.g) { for (const c of W172.g.children.slice()) W172.g.remove(c); } W172.key = ''; W172.shadow = null; W172.wait = null; W172.paths = []; W172.marks = []; W172.kohen = {}; }
export { FORKS };
