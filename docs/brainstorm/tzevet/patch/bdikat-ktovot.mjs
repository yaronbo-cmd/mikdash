#!/usr/bin/env node
/* bdikat-ktovot.mjs : THE ADDRESS CHECK (agent 12). Offline, reads only the repo, changes nothing.
 * Builds the world of every stage with the game's own builders (temple.js, mount.js, city.js, world.js terrainH), collects every
 * stall, cart, animal, well, pile, crane, tent, flag and group with its real numbers, and tests each one in each stage of its life.
 *
 *   cd /home/user/mikdash
 *   node docs/brainstorm/tzevet/patch/bdikat-ktovot.mjs                 today's addresses (exit code 1 when an S0 or S1 is found)
 *   node docs/brainstorm/tzevet/patch/bdikat-ktovot.mjs new             the proposed table (ktovot-chadashot.mjs beside this file)
 *        --stage=6      only this stage (0…9, a…f = 10…15, B = the finished House)
 *        --only=text    only items whose id or name holds the text
 *        --code=WALL    only one kind of conflict
 *        --s2           print the S2 rows too
 *        --table        print the address table (add --md for markdown)
 *        --json=file    everything as data (items, conflicts) for a map
 *        --find=id,id   the nearest place where an item (with all that belongs to it) has no S0 and no S1 [--r=40] [--strict]
 *        --root=dir     the repo, when the script lies elsewhere
 *
 * Codes: WALL inside a built wall, column or house · ROOF the place is under or on a roof (the game puts a figure on top of it) ·
 *   STEP across stairs or a kerb · SLOPE ground too steep · WATER · OVER two things in one place · INTHING a man inside a thing ·
 *   LAP a thing on a walkers' path · LAPWALL a path through a wall · ROAD on a cart road · GATE in a gateway, stairs or its approach ·
 *   SIGHT between the player's eye and his work · HOOK under a hanging stone · WORK inside the play zone of a work · MACH two cranes
 *   closer than 16 · ACT on a thing which the work itself sets out (the book's own entries) · REACH not on ground one can walk to. Severity: S0 absurd, S1 clearly wrong, S2 odd.
 * To test an address of your own: add it to ktovot-chadashot.mjs and run `new`. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const AV = process.argv.slice(2), opt = (k, d = null) => { const a = AV.find((q) => q === '--' + k || q.startsWith('--' + k + '=')); return a ? (a.includes('=') ? a.slice(a.indexOf('=') + 1) : true) : d; };
const NEW = AV.includes('new');
let ROOT = opt('root'); if (!ROOT) { let d = HERE; while (d !== '/' && !fs.existsSync(path.join(d, 'src/game/world/grid.js'))) d = path.dirname(d); ROOT = d === '/' ? process.cwd() : d; }
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const THREE = await imp('node_modules/three/build/three.module.js');
const { buildTemple } = await imp('src/temple.js'), { buildMount, buildStreet } = await imp('src/mount.js'), { buildJerusalem } = await imp('src/city.js'), { terrainH } = await imp('src/world.js');
const { BOOK } = await imp('src/game/world/grid.js');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
export const LET = '0123456789abcdef', ALLST = '0123456789abcdefB';
export const nOf = (c) => (c === 'B' ? 15 : LET.indexOf(c));
const ORDER = ['har', 'wall', 'sorag', 'gates', 'nashim', 'nikanor', 'lishka', 'yesod', 'sovev', 'guf', 'karnot', 'kiyor', 'ulam', 'heichal', 'kodesh'];
const bldNo = (st) => { const b = String(st).split(':')[0].split('-')[0], i = ORDER.indexOf(b); return i < 0 ? -1 : i + 1; };

/* ───────── the solid world: every box the game's own builders make ───────── */
const mat = () => ({ mat: new THREE.MeshStandardMaterial(), tile: 10 });
const mats = new Proxy({}, { get: (t, k) => (typeof k !== 'string' ? undefined : t[k] || (t[k] = mat())), has: () => true });
class Rec {
  constructor(out, geos) { this.mats = mats; this.cur = '_'; this.out = out; this.geos = geos; this.sets = {}; this.lists = {}; }
  stage(id) { this.cur = id; return this; }
  rec(kind, key, b) { this.out.push({ st: this.cur, kind, key, b }); }
  add(k, g) { this.geo(k, g); }
  box(k, x0, y0, z0, x1, y1, z1) { this.rec('box', k, [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)]); }
  pts(kind, k, p) { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const q of p) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], q[i]); b[i + 3] = Math.max(b[i + 3], q[i]); } this.rec(kind, k, b); }
  hexa(k, p) { this.pts('hexa', k, p); }
  slab(k, t, th) { this.pts('slab', k, [...t, ...t.map(([x, y, z]) => [x, y - th, z])]); }
  tri(k, a, b, c) { this.pts('tri', k, [a, b, c]); }
  cyl(k, cx, y0, cz, rt, rb, h) { const r = Math.max(rt, rb); this.rec('cyl', k, [cx - r, y0, cz - r, cx + r, y0 + h, cz + r]); }
  geo(k, g) { try { if (this.geos) this.geos.push([k, g]); g.computeBoundingBox(); const q = g.boundingBox; if (!this.geos) this.rec('geo', k, [q.min.x, q.min.y, q.min.z, q.max.x, q.max.y, q.max.z]); } catch (e) { /* */ } }
}
const SOL = [], STREET = [], CITY = [], CGEO = [];
const MNT = buildMount(new Rec(SOL), () => {}); buildTemple(new Rec(SOL), () => {});
buildStreet(new Rec(STREET), terrainH);
for (const [x, z] of MNT.cols) SOL.push({ st: 'har', kind: 'column', key: 'portico column', b: [x - 1.1, 0, z - 1.1, x + 1.1, 26, z + 1.1] });
for (const [x, z] of MNT.royal) SOL.push({ st: 'har', kind: 'column', key: 'royal stoa column', b: [x - 1.5, 0, z - 1.5, x + 1.5, 20, z + 1.5] });
const LAMPS = [[58, -26], [58, 26], [89, -26], [89, 26]].map(([x, z]) => ({ st: 'nashim', kind: 'box', key: 'great lamp', b: [x - 3.5, 6, z - 3.5, x + 3.5, 56, z + 3.5] }));
SOL.push(...LAMPS);
const scene = new THREE.Scene(); try { buildJerusalem(scene, new Rec(CITY, CGEO), () => {}, {}); } catch (e) { /* the texture part needs a browser; the houses are placed before it */ }
export const HOUSES = [], AWN = [];
scene.traverse((m) => {
  if (!m.isInstancedMesh || !/^city-(court|block|row|mansion|far|farL|awning)$/.test(m.name)) return;
  const M = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), e = new THREE.Euler();
  for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); M.decompose(p, q, s); e.setFromQuaternion(q, 'YXZ'); if (m.name === 'city-awning') { AWN.push([p.x, p.z]); continue; } HOUSES.push({ x: p.x, y: p.y, z: p.z, ang: e.y, hw: (m.name === 'city-mansion' ? 40 : 20) * s.x / 2, hd: 10 * s.z }); }
});
const HB = new Map(); HOUSES.forEach((h) => { const R = Math.hypot(h.hw, h.hd) + 1; for (let i = Math.floor((h.x - R) / 20); i <= Math.floor((h.x + R) / 20); i++) for (let j = Math.floor((h.z - R) / 20); j <= Math.floor((h.z + R) / 20); j++) { const k = i + ',' + j; if (!HB.has(k)) HB.set(k, []); HB.get(k).push(h); } });
export const inHouse = (x, z, r = 0.45) => (HB.get(Math.floor(x / 20) + ',' + Math.floor(z / 20)) || []).find((h) => { const dx = x - h.x, dz = z - h.z, ca = Math.cos(h.ang), sa = Math.sin(h.ang); return Math.abs(dx * ca - dz * sa) < h.hw + r && Math.abs(dx * sa + dz * ca) < h.hd + r; }) || null;

export const PLAT = { x0: -300, x1: 277, z0: -480, z1: 400 };
export const onPlat = (x, z) => x >= PLAT.x0 && x <= PLAT.x1 && z >= PLAT.z0 && z <= PLAT.z1;
/** the walking floor on the Mount in stage N (≥ 2; the hill before) */
export function floorOf(x, z, N) {
  if (!onPlat(x, z)) return null;
  let y = 0;
  if (N >= 3) { const d = Math.max(-203 - x, x - 157, -83.5 - z, z - 83.5); if (d <= 0) y = 6; else if (d < 5.5) y = Math.max(0, 6 - Math.ceil(d / 0.5) * 0.5); }
  if (N >= 2 && x >= -187 && x <= 0 && Math.abs(z) <= 67.5) y = x < -11 ? 16 : x < -10 ? 15.5 : x < -9 ? 15 : x < -8 ? 14.5 : 13.5;
  if (N >= 5 && x >= 6 && x <= 141 && Math.abs(z) <= 67.5) y = 6;
  if (N >= 6 && x >= 10) { const R = Math.hypot(x - 10, z); if (R < 13.5) y = Math.max(y, 13.5 - 0.5 * Math.max(0, Math.ceil((R - 6.5) / 0.5))); }
  if (N >= 6 && x >= -4 && x <= 10 && Math.abs(z) <= 5) y = 13.5;
  if (N >= 13 && x >= -76.2 && x <= -55 && Math.abs(z) <= 50) { const xr = [-55, -56, -57, -60, -61, -62, -65, -66, -67, -70, -71, -72]; let k = 0; for (let i = 0; i < 12; i++) if (x <= xr[i]) k = i + 1; y = 16 + 0.5 * k; }
  if (N >= 7 && x > -100 && x < -62 && z > 58 && z < 82) y = 16;
  return y;
}
const upto = (N) => SOL.filter((s) => { const n = bldNo(s.st); if (n < 0 || n > N) return false; if (s.st === 'nikanor:cut' && N < 7) return false; if (s.st === 'nikanor:whole' && N >= 7) return false; if (/^nashim-/.test(s.st) && N < 6) return false; if (s.st.startsWith('nikanor') && s.key === 'pave') return false; return s.kind !== 'slab' && s.kind !== 'tri'; });
const BK = {}; const cell = 10;
function bucket(N) { if (BK[N]) return BK[N]; const m = new Map(); for (const s of upto(N)) { const b = s.b; if (b[4] <= 0.9 && b[1] < 0) continue; for (let i = Math.floor((b[0] - 1) / cell); i <= Math.floor((b[3] + 1) / cell); i++) for (let j = Math.floor((b[2] - 1) / cell); j <= Math.floor((b[5] + 1) / cell); j++) { const k = i * 1000 + j; if (!m.has(k)) m.set(k, []); m.get(k).push(s); } } return (BK[N] = m); }
/** gate passages stay open although their towers are solid in the box model */
const PASS = (x, z, N) => (N >= 6 && x > -4.6 && x < 11.6 && Math.abs(z) < 4.4) || (N >= 4 && x > 137.4 && x < 151 && Math.abs(z) < 4.4) || (N >= 4 && [-95, -38, -160].some((g) => Math.abs(x - g) < 4.2) && z < -57 && z > -84) || (N >= 4 && [-160, -118, -38].some((g) => Math.abs(x - g) < 4.2) && z > 57 && z < 84) || (N >= 7 && Math.abs(x + 139) < 1.6 && z > 57 && z < 60) || (N >= 7 && Math.abs(x + 81) < 1.6 && z > 57 && z < 60);
const nm = (s) => { const b = s.b; return `${s.st}/${s.key} x${b[0].toFixed(0)}..${b[3].toFixed(0)} z${b[2].toFixed(0)}..${b[5].toFixed(0)} y${b[1].toFixed(0)}..${b[4].toFixed(0)}`; };
export function solidAt(x, z, N, r = 0.45, up = 0.9) { const f = floorOf(x, z, N); if (f === null || PASS(x, z, N)) return null; for (const s of bucket(N).get(Math.floor(x / cell) * 1000 + Math.floor(z / cell)) || []) { const b = s.b; if (x < b[0] - r || x > b[3] + r || z < b[2] - r || z > b[5] + r) continue; if (b[1] < f + 3 && b[4] > f + up) return s; } return null; }
export function topAt(x, z, N) { let y = -1e9, w = null; for (const s of bucket(N).get(Math.floor(x / cell) * 1000 + Math.floor(z / cell)) || []) { const b = s.b; if (x >= b[0] && x <= b[3] && z >= b[2] && z <= b[5] && b[4] > y) { y = b[4]; w = s; } } return [y, w]; }

/* the hill of stages 0 and 1 (stages.js: makeNoise … hillY0, read from the source and run here) */
let hillY = null;
{ const s = read('src/stages.js'), u = read('src/util.js'); const a = s.indexOf('const HN1 = makeNoise('), b = s.indexOf('function makeHill('); const helpers = [...`${s}`.matchAll(/import \{([^}]*)\} from '\.\/util\.js'/g)].map((m) => m[1]).join(',');
  try { const U = await imp('src/util.js'); const names = helpers.split(',').map((q) => q.trim()).filter(Boolean).filter((q) => q in U); const wpl = await imp('src/world.js').catch(() => ({})); hillY = new Function(...names, 'PLAT', 'terrainH', s.slice(a, b) + '\nreturn hillY0;')(...names.map((q) => U[q]), wpl.PLAT || { X0: -300, X1: 277, Z0: -480, Z1: 400 }, terrainH); } catch (e) { console.error('hill formula not read:', e.message); } void u; }

/* outside the platform: a height map of what one sees from above (terrain, pavement, stairs, walls, houses) */
export const G0 = { x0: -640, z0: -640, w: 1040, h: 1220 };
const TOP = new Float32Array(G0.w * G0.h).fill(-1e9), gi = (x, z) => { const i = Math.floor(x - G0.x0), j = Math.floor(z - G0.z0); return i < 0 || j < 0 || i >= G0.w || j >= G0.h ? -1 : j * G0.w + i; };
const paint = (b) => { for (let j = Math.max(0, Math.ceil(b[2] - G0.z0 - 0.5)); j < Math.min(G0.h, b[5] - G0.z0 - 0.5); j++) for (let i = Math.max(0, Math.ceil(b[0] - G0.x0 - 0.5)); i < Math.min(G0.w, b[3] - G0.x0 - 0.5); i++) { const k = j * G0.w + i; if (b[4] > TOP[k]) TOP[k] = b[4]; } };
for (const s of [...SOL.filter((q) => bldNo(q.st) === 1 && q.kind === 'box'), ...STREET, ...CITY.filter((q) => q.kind === 'box')]) paint(s.b);
{ const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(); for (const [, g] of CGEO) { const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count; for (let t = 0; t < n; t += 3) { const v = [0, 1, 2].map((k) => (ix ? ix.getX(t + k) : t + k)); A.fromBufferAttribute(p, v[0]); B.fromBufferAttribute(p, v[1]); C.fromBufferAttribute(p, v[2]); const d = (B.z - C.z) * (A.x - C.x) + (C.x - B.x) * (A.z - C.z); if (Math.abs(d) < 1e-6) continue; const x0 = Math.min(A.x, B.x, C.x), x1 = Math.max(A.x, B.x, C.x), z0 = Math.min(A.z, B.z, C.z), z1 = Math.max(A.z, B.z, C.z); if (x1 < G0.x0 || z1 < G0.z0 || x0 > G0.x0 + G0.w || z0 > G0.z0 + G0.h) continue; for (let j = Math.max(0, Math.floor(z0 - G0.z0 - 0.5)); j <= Math.min(G0.h - 1, Math.ceil(z1 - G0.z0)); j++) for (let i = Math.max(0, Math.floor(x0 - G0.x0 - 0.5)); i <= Math.min(G0.w - 1, Math.ceil(x1 - G0.x0)); i++) { const x = G0.x0 + i + 0.5, z = G0.z0 + j + 0.5, a = ((B.z - C.z) * (x - C.x) + (C.x - B.x) * (z - C.z)) / d, b = ((C.z - A.z) * (x - C.x) + (A.x - C.x) * (z - C.z)) / d, c = 1 - a - b; if (a < -0.01 || b < -0.01 || c < -0.01) continue; const y = a * A.y + b * B.y + c * C.y, k = j * G0.w + i; if (y > TOP[k]) TOP[k] = y; } } } }
/** the surface one stands on outside the platform */
export function outY(x, z) { const k = gi(x, z), t = terrainH(x, z); return k < 0 ? t : Math.max(t, TOP[k]); }
/** the ground of an item, stage by stage */
const dOut = (x, z) => Math.max(PLAT.x0 - x, x - PLAT.x1, PLAT.z0 - z, z - PLAT.z1, 0);
export const yOf = (x, z, N) => (N <= 1 && dOut(x, z) < 130 ? Math.max(hillY ? hillY(x, z) : 0, dOut(x, z) > 0 ? terrainH(x, z) : -1e9) : onPlat(x, z) ? floorOf(x, z, N) : N <= 1 ? terrainH(x, z) : outY(x, z));
const OUTB = [...SOL.filter((q) => bldNo(q.st) === 1 && q.kind === 'box'), ...STREET, ...CITY.filter((q) => q.kind === 'box')].filter((s) => { const b = s.b; return b[0] < PLAT.x0 || b[3] > PLAT.x1 || b[2] < PLAT.z0 || b[5] > PLAT.z1; });
const TELL = (b) => (b[0] >= -309 && b[3] <= -181 && b[2] >= -579 && b[5] <= -479 ? 'the fortress Antonia' : b[0] >= -338 && b[3] <= -323 ? 'the shops of the street under the western wall' : null);
/** outside: the built thing that covers this point (its top is what the game reads as the floor), or null on open ground, streets and stairs */
export function builtOut(x, z) { const k = gi(x, z); if (k < 0 || RCH[k]) return null; let w = null; for (const s of OUTB) { const b = s.b; if (x >= b[0] && x <= b[3] && z >= b[2] && z <= b[5] && b[4] > terrainH(x, z) + 3 && (!w || b[4] > w.b[4])) w = s; } return w; }
/* what can be walked to (outside, once for all; on the Mount per stage) */
const RCH = new Uint8Array(G0.w * G0.h);
{ const Y = new Float32Array(G0.w * G0.h).fill(NaN), q = [], at = (k) => { if (Number.isNaN(Y[k])) { const i = k % G0.w, j = (k - i) / G0.w, x = G0.x0 + i + 0.5, z = G0.z0 + j + 0.5; Y[k] = Math.max(terrainH(x, z), TOP[k]); if (inHouse(x, z, 0.3) || (x > PLAT.x0 - 0.5 && x < PLAT.x1 + 0.5 && z > PLAT.z0 - 0.5 && z < PLAT.z1 + 0.5)) Y[k] = 1e6; } return Y[k]; };
  for (const [x, z] of [[0, -520], [-311, 0], [0, 446], [320, 60], [-200, -560], [-430, 60], [-520, -58]]) { const k = gi(x, z); if (k >= 0 && !RCH[k]) { RCH[k] = 1; q.push(k); } }
  while (q.length) { const k = q.pop(), i = k % G0.w, y = at(k); for (const d of [1, -1, G0.w, -G0.w]) { const n = k + d; if (n < 0 || n >= RCH.length || RCH[n] || (d === 1 && i === G0.w - 1) || (d === -1 && i === 0)) continue; if (Math.abs(at(n) - y) <= 1.1) { RCH[n] = 1; q.push(n); } } } }
export const reachOut = (x, z) => { const k = gi(x, z); return k >= 0 && RCH[k] === 1; };
const RM = {};
export function reachMount(x, z, N) {
  if (N <= 1) return true;
  if (!RM[N]) { const W = 578, H = 881, R = new Uint8Array(W * H), F = (k) => { const i = k % W, j = (k - i) / W, X = PLAT.x0 + i, Z = PLAT.z0 + j; return solidAt(X, Z, N, 0.3, 1.2) ? NaN : floorOf(X, Z, N); }, C = new Float32Array(W * H).fill(-99), at = (k) => { if (C[k] === -99) C[k] = F(k); return C[k]; }, q = [];
    for (const [X, Z] of [[0, 250], [0, -250], [220, 0], [-245, 150]]) { const k = (Z - PLAT.z0) * W + (X - PLAT.x0); R[k] = 1; q.push(k); }
    while (q.length) { const k = q.pop(), i = k % W, y = at(k); for (const d of [1, -1, W, -W]) { const n = k + d; if (n < 0 || n >= R.length || R[n] || (d === 1 && i === W - 1) || (d === -1 && i === 0)) continue; const v = at(n); if (!Number.isNaN(v) && Math.abs(v - y) <= 1.1) { R[n] = 1; q.push(n); } } }
    RM[N] = { R, W }; }
  const { R, W } = RM[N]; return R[Math.round(z - PLAT.z0) * W + Math.round(x - PLAT.x0)] === 1;
}

/* ───────── the items ───────── */
/** half sizes (across, along) in amot at the height the game gives them; measured on the model files (agent 4, props.mjs) */
export const SIZE = { awn: [2.6, 2.05, 5], c75: [2.2, 4.1, 3], c7o: [2.2, 7.4, 3], kev: [0.5, 0.9, 1.7], sho: [0.9, 2.0, 3], log: [0.9, 3.2, 1.4], k01: [4.3, 4.1, 5.5], k02: [3.7, 2.3, 5.5], k17: [2.2, 2.1, 1.4], k06: [0.5, 0.5, 1.6], k07: [1.2, 0.8, 1.3], k08: [0.8, 0.8, 1.6], k09: [0.5, 0.5, 0.8], k10: [0.5, 0.5, 1.6], k18: [0.4, 0.4, 1.3], k12: [0.9, 1.4, 2.7], k14: [1.0, 1.5, 2.9], k13: [0.5, 1.8, 2.7], k04: [5.0, 2.2, 3.6], k05: [4.3, 2.2, 3.6], k03: [6.8, 6.7, 8], k19: [3.0, 3.0, 1.6], k37: [2.9, 2.7, 3.6], k38: [0.8, 0.8, 1.1], k20: [11.4, 7.1, 8.5], k21: [12.6, 12.7, 9], k39: [7.7, 5.9, 5], k41: [7.6, 4.1, 3.8], k11: [0.9, 0.9, 13], k15: [0.8, 0.8, 22], k95: [0.7, 0.7, 8.5], k96: [0.7, 0.7, 7] };
const KIND = { awn: 'stall', c75: 'cart', c7o: 'cart', kev: 'sheep', sho: 'ox', log: 'pile', k01: 'stall', k02: 'stall', k17: 'goods', k06: 'goods', k07: 'goods', k08: 'goods', k09: 'goods', k10: 'goods', k18: 'goods', k12: 'donkey', k13: 'donkey', k14: 'donkey', k04: 'cart', k05: 'cart', k03: 'workshop', k19: 'well', k37: 'mill', k38: 'mill', k20: 'house', k21: 'house', k39: 'tent', k41: 'tent', k11: 'tree', k15: 'tree', k95: 'tree', k96: 'tree' };
const PSIZE = { crane: { hx: 3.4, hz: 7, ov: -1, h: 27 }, cart: { hx: 2.6, hz: 5.9, ov: 2.1, h: 3.4 }, beams: { hx: 6.4, hz: 1.7, ov: 0, h: 2.4 }, wagon: { hx: 2.6, hz: 7.6, ov: 3.8, h: 3.4 }, sled: { hx: 1.7, hz: 3.2, ov: 0, h: 2 }, pile: { hx: 2, hz: 1.6, ov: 0, h: 1.8 } };
export const grow = (men) => { if (!men.length) return men; const kind = men[0][3], want = kind === 'pull' ? 8 : kind === 'hammer' ? 7 : 6, out = men.map((m) => [...m]); const [x0, z0, yaw] = men[0], last = men[men.length - 1]; let dx = last[0] - x0, dz = last[1] - z0, L = Math.hypot(dx, dz); if (L < 1) { dx = Math.cos(yaw); dz = -Math.sin(yaw); L = 1; } dx /= L; dz /= L; const step = kind === 'pull' ? 3 : 3.6; for (let k = 1; out.length < want; k++) { const side = k % 2 ? 1 : -1, n = Math.ceil(k / 2), b = side > 0 ? last : men[0]; out.push([b[0] + side * dx * step * n, b[1] + side * dz * step * n, yaw, kind === 'dig' && k % 3 === 0 ? 'hammer' : kind]); } return out; };
export const ITEMS = [];
const thing = (id, kind, name, x, z, yaw, s, st, src, more = {}) => { const I = { id, cls: 'thing', kind, name, x, z, yaw: yaw || 0, hx: s[0], hz: s[1], h: s[2] || 2, ov: 0, st, src, ...more }; ITEMS.push(I); return I; };
/** models that are not one block: [u0, v0, u1, v1] pieces (occupancy measured on the file) */
export const PARTS = { k21: [[-12.6, -12.6, -4.2, -2.4], [2.6, 0.6, 12.6, 12.6]] };
const model = (id, m, x, z, h, yaw, st, src, more = {}) => { const k = m.slice(0, 3), s = SIZE[k] || [1, 1, 2]; if (PARTS[k] && !more.whole) { let I = null; PARTS[k].forEach((q, i) => { I = thing(id + 'ab'[i], KIND[k], m + (i ? ' (wing b)' : ' (wing a)'), x, z, yaw, [(q[2] - q[0]) / 2, (q[3] - q[1]) / 2, h || s[2]], st, src, { ou: (q[0] + q[2]) / 2, ov: (q[1] + q[3]) / 2, own: id, ...more }); }); return I; } return thing(id, KIND[k] || 'goods', m, x, z, yaw, [s[0], s[1], h || s[2]], st, src, k === 'c7o' ? { ov: 3.3, ...more } : more); };
const GOODCRANE = { hx: 4.5, hz: 12, ov: -5, h: 27 };   // agent 1: base 9 wide, 17 behind with its back stays, 7 in front, the hook 10 in front
export const mk = { get thing() { return thing; }, get machine() { return machine; }, get model() { return model; }, get group() { return group; } };
const machine = (id, kind, x, z, yaw, st, src, more = {}) => { const s = NEW && kind === 'crane' ? GOODCRANE : PSIZE[kind]; const I = thing(id, kind, kind, x, z, yaw, [s.hx, s.hz, s.h], st, src, { ov: s.ov, ...more }); if (kind === 'crane') { const L = more.reach || (NEW ? 10 : 14); I.hook = [x + L * Math.sin(yaw || 0), z + L * Math.cos(yaw || 0)]; } return I; };
const group = (id, name, men, lap, st, src, more = {}) => { const c = men.length ? men : lap || [[0, 0]]; const I = { id, cls: 'people', kind: 'group', name, x: c.reduce((t, m) => t + m[0], 0) / c.length, z: c.reduce((t, m) => t + m[1], 0) / c.length, yaw: men[0] ? men[0][2] : 0, men, lap, st, src, hx: 0, hz: 0, h: 4, ...more }; I.r = Math.max(1, ...c.map((m) => Math.hypot(m[0] - I.x, m[1] - I.z))); ITEMS.push(I); return I; };
const block = (src, head) => { const a = src.indexOf(head), b0 = src.indexOf('{', a); let d = 0, i = b0; for (; i < src.length; i++) { if (src[i] === '{') d++; else if (src[i] === '}') { d--; if (!d) break; } } return src.slice(b0, i + 1).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''); };
const crewsSrc = read('src/crews.js'), stagesSrc = read('src/stages.js');
export const SITES = new Function('G_BOOK', 'return ' + block(crewsSrc, 'const SITES = {'))(BOOK); for (const id of ['sovev', 'guf', 'karnot']) SITES[id] = SITES.yesod;
export const LANES = new Function('return ' + block(stagesSrc, 'const CART_LANE = {'))(); for (const id of ['sovev', 'guf', 'karnot']) LANES[id] = LANES.yesod;
const OLDCR = [...stagesSrc.matchAll(/crane: \{ mode: '(\w+)', x: (-?[\d.]+), z: (-?[\d.]+), dir: \[([^\]]+)\], H: ([\d.]+), reach: ([\d.]+)/g)].slice(0, 15).map((m, i) => ({ id: ORDER[i], mode: m[1], x: +m[2], z: +m[3], dir: m[4].split(',').map(Number), H: +m[5], reach: +m[6] }));
const S01 = BOOK.s01.site, H = BOOK.hamon, O = BOOK.olam;
/* the animal market of the finished House, from its own code (src/pens.js): stalls, folds, dealers, buyers, shepherds */
let PENOBJ = null; try { PENOBJ = (await import(pathToFileURL(path.join(ROOT, 'src/pens.js')).href)).buildPens({ add() {} }, { add() { return {}; } }); } catch (e) { PENOBJ = null; }
function pens(P) { if (!PENOBJ) return; const src = 'src/pens.js:100-171';
  const ST = [['dove 0', 99, -512, 1.1, 2.5], ['dove 1', 99, -525, 1.1, 2.5], ['dove 2', 113, -514, 1.1, 2.5], ['dealer 0', 126, -514.5, 2.6, 2.1], ['dealer 1', 140, -514.5, 2.6, 2.1], ['dealer 2', 133, -529, 2.6, 2.1]];
  for (const [n, x, z, hx, hz] of ST) thing('pens:' + n, 'stall', n.startsWith('dove') ? 'dove table with cages' : 'awning of an animal dealer', x, z, 0, [hx, hz, 3], 'B', src);
  for (const f of PENOBJ.folds) thing('pens:fold ' + f.id, 'fold', 'fold for ' + [...new Set(f.kinds)].join(', '), (f.x0 + f.x1) / 2, (f.z0 + f.z1) / 2, 0, [(f.x1 - f.x0) / 2, (f.z1 - f.z0) / 2, 2], 'B', src, { plot: 1 });
  const L = PENOBJ.people, sell = L.filter((q) => q.role === 'seller' || q.role === 'dealer'), buy = L.filter((q) => q.role === 'buyer');
  const rows = P && P.PENS ? P.PENS : ST.map(([n], i) => [n, [sell[i].x, sell[i].z, sell[i].yaw], i < 3 ? [] : [buy[i - 3], ...(i === 3 ? [buy[3]] : [])].filter(Boolean).map((b) => [b.x, b.z, b.yaw])]);
  for (const [n, s, b] of rows) group('pens:' + n + ' men', n.startsWith('dove') ? 'dove seller' : 'animal dealer and buyers', [[...s, 'sell'], ...b.map((q) => [...q, 'idle'])], null, 'B', P && P.PENS ? 'PENS' : src, { stall: 'pens:' + n });
  L.filter((q) => q.role === 'shepherd').forEach((q, i) => group('pens:shepherd ' + i, 'shepherd in the pens', [[q.x, q.z, q.yaw, 'idle']], null, 'B', src)); }
/* what does not change between today and the proposal: the works' own things, the hired crews, the lanes, the finished-House scenes */
function common(P) {
  if (P && P.SITEFIX) for (const [id, f] of Object.entries(P.SITEFIX)) { const S = SITES[id]; for (const k of ['pile', 'drop', 'saw', 'boss']) if (f[k]) S[k] = f[k]; for (const [a, b] of f.men || []) for (const L of [S.stand, S.rope || []]) for (const m of L) if (Math.hypot(m[0] - a[0], m[1] - a[1]) < 0.6) { m[0] = b[0]; m[1] = b[1]; } }
  if (P && P.OLDCRANES) for (const c of OLDCR) if (P.OLDCRANES[c.id]) [c.x, c.z] = P.OLDCRANES[c.id];
  ORDER.forEach((id, i) => { const S = SITES[id], st = LET[i + 1]; if (!S || i < 1) return; const src = 'src/crews.js:69 SITES.' + id;
    const men = [...S.stand.map((s) => [s[0], s[1], Math.atan2(s[2] - s[0], s[3] - s[1]), 'hammer']), ...(S.rope || []).map((r) => [r[0], r[1], 0, 'pull']), [S.boss[0], S.boss[1], 0, 'idle']];
    group('site:' + id, 'hired crew of the ' + id, men, [S.pile, S.drop], st, src, { hired: 1 });
    thing('site:' + id + ':pile', 'pile', 'the hired crew\'s stone pile', S.pile[0], S.pile[1], 0, [2.2, 1.8, 2], st, src, { own: 'site:' + id });
    if (S.saw) thing('site:' + id + ':saw', 'saw', 'saw bench', S.saw[0], S.saw[1], S.saw[2], [3.2, 1.2, 2], st, src, { own: 'site:' + id }); });
  OLDCR.forEach((c, i) => { const L = Math.hypot(...c.dir) || 1; thing('old crane:' + c.id, 'crane', 'the site\'s own crane (old model)', c.x, c.z, Math.atan2(c.dir[0], c.dir[1]), [2.6, 2.6, c.H], LET[i + 1], 'src/stages.js:42 DEF.' + c.id + '.crane', { hook: [c.x + c.dir[0] / L * c.reach, c.z + c.dir[1] / L * c.reach], top: c.mode === 'top', old: 1 }); });
  const cp = BOOK.camp, cd = (P && P.CAMP) || { dx: 0, dz: 0 }; for (const p of Object.values(cp.plots)) thing('machane:' + p.n, 'plot', 'builders\' camp, plot ' + p.n, p.x + cd.dx, p.z + cd.dz, 0, [14, 14, 8], '123456789abcdefB', 'grid.js camp()', { plot: 1 });
  thing('machane:unload', 'bay', 'the camp\'s unloading bay', cp.unload.x + cd.dx, cp.unload.z + cd.dz, 0, [4, 3, 1], '123456789abcdefB', 'grid.js camp()', { plot: 1 });
  pens(P);
}
function today() {
  O.shuk.forEach((q, i) => model('shuk:' + i, q[0], q[1], q[2], q[3], q[4], ALLST, 'grid.js:163 BOOK.olam.shuk'));
  O.camp.forEach((q, i) => model('camp-yard:' + i, q[0], q[1], q[2], q[3], q[4], ALLST, 'grid.js:169 BOOK.olam.camp'));
  O.kfar.forEach((q, i) => model('kfar:' + i, q[0], q[1], q[2], q[3], q[4], ALLST, 'grid.js:183 BOOK.olam.kfar'));
  for (const k of ['derech', 'kidron', 'peirot']) O[k].forEach((q, i) => model(k + ':' + i, q[0], q[1], q[2], q[3], q[4], ALLST, 'grid.js:174 BOOK.olam.' + k));
  const act = (m, a) => [...m.slice(0, 3), a];
  H.sell.forEach((m, i) => group('sell:' + i, ['fish seller', 'pottery seller', 'grain seller'][i], [act(m, 'sell')], null, ALLST, 'grid.js:207 hamon.sell', { stall: 'shuk:' + [0, 1, 2][i] }));
  group('buy', 'the buyers', [], H.buy, ALLST, 'grid.js:208 hamon.buy'); H.well.forEach((m, i) => group('well:' + i, 'woman at the well', [act(m, 'draw')], null, ALLST, 'grid.js:209 hamon.well'));
  H.mill.forEach((m, i) => group('mill:' + i, 'miller', [act(m, 'grind')], null, ALLST, 'grid.js:210 hamon.mill')); group('porter', 'porters', [], H.porter, ALLST, 'grid.js:211 hamon.porter'); group('village', 'village walkers', [], H.village, ALLST, 'grid.js:212 hamon.village');
  group('north', 'the north road to the Sheep Gate', [], H.north, ALLST, 'grid.js:213 hamon.north'); group('kidron', 'the Kidron road', [], H.kidron, ALLST, 'grid.js:214 hamon.kidron'); H.tents.forEach((m, i) => group('tent-man:' + i, 'pilgrim at his tent', [act(m, 'sit')], null, ALLST, 'grid.js:215 hamon.tents'));
  H.s1.forEach((q, g) => { const st = q[4] || (q[1] < -395 ? '012345' : '1'); group('s1#' + g, 'crew of stage 1', st === '1' && q[0] > -300 && g % 2 ? q[2] : grow(q[2]), q[3], st, 'grid.js:223 hamon.s1[' + g + ']', { ax: q[0], az: q[1] }); });
  for (const k of ['s0', 's2', 's3', 's4', 's5', 's6', 's7', 's8']) (H[k] || []).forEach((q, i) => group(k + '#' + i, 'crew of stage ' + k[1], grow(q[2]), q[3], k[1], 'grid.js hamon.' + k + '[' + i + ']', { ax: q[0], az: q[1] }));
  H.props.forEach(([st, k, x, z, yaw], i) => machine(`m${st}:${k}:${i}`, k, x, z, yaw, st, 'grid.js:284 hamon.props[' + i + ']'));
  /* the foreman and the merchant: computed in the code, no address in the book */
  const pull = (a, d) => { const L = Math.hypot(a[0], a[1]) || 1; return [a[0] - a[0] / L * d, a[1] - a[1] / L * d]; };
  for (let N = 1; N <= 8; N++) { const L = H['s' + N], f = BOOK.nihul.flags ? null : null; void f; const fl = [59, -430], c = N === 1 ? [fl[0] - 26, fl[1] + 34] : pull([L[0][0], L[0][1]], 7), pr = H.props.find((p) => p[0].includes(String(N)) && p[1] === 'cart'), m = N === 1 ? [15, -400] : pr ? pull([pr[2], pr[3]], 8) : pull([L[1][0], L[1][1]], 9);
    group('foreman:' + N, 'the foreman of the works', [[c[0], c[1], 0, 'write']], null, String(N), 'nihul154/index.js:104 campAt() (computed)');
    group('merchant:' + N, 'the merchant', [[m[0], m[1] + 1.6, 0, 'sell']], null, String(N), 'nihul155/index.js:445 merchAt() (computed)');
    thing('merchant:' + N + ':stones', 'pile', 'the merchant\'s stones', m[0] + 3, m[1], 0, [1.2, 1.2, 1.6], String(N), 'nihul155 merchAt() (computed)', { own: 'merchant:' + N });
    thing('merchant:' + N + ':cedars', 'pile', 'the merchant\'s cedar logs', m[0] - 3.4, m[1], 0, [0.9, 3, 1.2], String(N), 'nihul155 merchAt() (computed)', { own: 'merchant:' + N }); }
}
export const SMOL = { block: [1.3, 0.9], sledstone: [3, 1.7], board: [2.4, 0.6], trestle: [5, 1.4], metal: [1.1, 0.8], pail: [0.7, 0.7], jar: [0.8, 0.8], baskets: [1, 1], sandheap: [1.7, 1.7], stoneheap: [1.4, 1.2], cloth: [1.3, 1.1] };
async function proposed() {
  const T = await import(pathToFileURL(opt('table') && opt('table') !== true ? path.resolve(opt('table')) : path.join(HERE, 'ktovot-chadashot.mjs')).href);
  for (const [k, L] of Object.entries(T.OLAM)) L.forEach((q, i) => model(k + ':' + i, q[0], q[1], q[2], q[3], q[4], q[5] || ALLST, 'OLAM.' + k + '[' + i + ']', q[6] || {}));
  for (const k of ['derech', 'kidron', 'peirot']) O[k].forEach((q, i) => { const t = (T.TREES || {})[k + ':' + i] || [q[1], q[2]]; model(k + ':' + i, q[0], t[0], t[1], q[3], q[4], ALLST, 'grid.js:174 BOOK.olam.' + k); });
  T.PROPS.forEach(([st, k, x, z, yaw], i) => machine(`m${st}:${k}:${i}`, k, x, z, yaw, st, 'PROPS[' + i + ']'));
  const G = (key, q, st) => { const o = q[4] || {}; group(key, o.t || q.t || key, q[2], q[3], st || o.st || ALLST, 'GROUPS.' + key, { ax: q[0], az: q[1], n: o.n, stairs: o.stairs, night: o.night, free: o.free, stall: o.stall, top: o.top, wide: o.wide }); (o.o || []).forEach((s, i) => { const w = [s[4] / 2, s[6] / 2]; thing(key + ':' + s[0] + (i || ''), 'small', s[0], s[1], s[2], s[3], [w[0], w[1], s[5]], st || o.st || ALLST, 'GROUPS.' + key, { own: key }); }); };
  for (const [k, q] of Object.entries(T.GROUPS)) G(k, q, q[5]);
  if (T.MEN) for (const [k, q, st] of T.MEN()) G(k, q, st);
  for (const [N, q] of Object.entries(T.FOREMAN)) group('foreman:' + N, 'the foreman of the works', [[q[0], q[1], q[2], 'write']], null, N, 'FOREMAN[' + N + ']');
  for (const [N, q] of Object.entries(T.MERCHANT)) { group('merchant:' + N, 'the merchant', [[...q.man, 'sell']], null, N, 'MERCHANT[' + N + ']'); thing('merchant:' + N + ':stones', 'pile', 'the merchant\'s stones', q.stones[0], q.stones[1], q.stones[2] || 0, [1.2, 1.2, 1.6], N, 'MERCHANT', { own: 'merchant:' + N }); thing('merchant:' + N + ':cedars', 'pile', 'the merchant\'s cedar logs', q.cedars[0], q.cedars[1], q.cedars[2] || 0, [0.9, 3, 1.2], N, 'MERCHANT', { own: 'merchant:' + N }); }
  if (T.PEOPLE4) await T.PEOPLE4({ ROOT, read, G });
}
/* the flags, the store and the unloading area of stage 1 (both tables) */
const FLAGS = new Function('return ' + (() => { const s = read('src/game/world/grid.js'), a = s.indexOf('const NIHUL_FLAGS = ['); return s.slice(s.indexOf('[', a), s.indexOf('];', a) + 1).replace(/\/\/.*$/gm, ''); })())();
let TF = null, TN = null; if (NEW) { try { TN = await import(pathToFileURL(path.join(HERE, 'ktovot-chadashot.mjs')).href); TF = TN.FLAGS || null; } catch (e) { /* */ } }
for (const [id, x, z] of FLAGS) { const q = TF && TF[id]; thing('flag:' + id, 'flag', 'flag of ' + id, q ? q[0] : x, q ? q[1] : z, 0, [0.4, 0.4, 6], '1', 'grid.js:994 NIHUL_FLAGS'); }
common(TN); if (NEW) await proposed(); else today();

/* ───────── roads, gates, works ───────── */
const SX = new Function('return ' + block(crewsSrc, 'const SITE_X = {'))();
const ROADS = [
  { id: 'the quarry road (main)', pts: S01.road.main, half: 3.2, st: '1' }, { id: 'the quarry road (south branch)', pts: S01.road.south, half: 3.2, st: '1' }, { id: 'the quarry road (east branch)', pts: S01.road.east, half: 3.2, st: '1' },
  { id: 'the supply caravans, in (lane z −112)', half: 2.6, st: '23456789abcdef', pts: [[-480, -55], [-304, -55], [-286, -56.5], [-250, -56.5], [-250, -112], [60, -112]] },
  { id: 'the supply caravans, out (lane z −126)', half: 2.6, st: '23456789abcdef', pts: [[70, -116], [68, -126], [-262, -126], [-262, -56.5], [-286, -56.5], [-304, -63], [-480, -63]] },
  ...ORDER.map((id, i) => ({ id, i })).filter((q) => LANES[q.id]).map(({ id, i }) => { const [a, b] = LANES[id], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { id: 'the ox carts\' lane of the site (' + id + ')', pts: [a, [b[0] + (b[0] - a[0]) / L * 20, b[1] + (b[1] - a[1]) / L * 20]], half: 2.6, st: LET[i + 1] }; }),
];
const R = (id, x0, z0, x1, z1, st) => ({ id, x0, z0, x1, z1, st });
const from = (n) => LET.slice(n) + 'B';
export const GATES = [
  R('exit of the western Chuldah gate', -110, 300, -92, 322, from(2)), R('exit of the eastern Chuldah gate', 16, 300, 46, 322, from(2)), R('Kiponus gate', -300, -68, -284, -50, from(1)), R('Shushan gate', 262, -10, 285, 10, from(2)),
  R('the Chuldah stairs', -152, 400, 72, 430.5, from(1)), R('Robinson\'s stairs', -347, 378, -325, 482, from(1)), R('Wilson\'s causeway', -470, -72, -304, -46, from(1)), R('mouth of the Ophel street', -166, 444, -149, 459, ALLST), R('the ramp of the Shushan gate', 284, -16, 296, 128, from(2)),
  ...[['korban', -95], ['nitzotz', -38], ['moked', -160]].map(([n, x]) => R('way to the gate ' + n, x - 4.5, -99, x + 4.5, -58, from(3))), ...[['delek', -160], ['bechorot', -118], ['mayim', -38]].map(([n, x]) => R('way to the gate ' + n, x - 4.5, 58, x + 4.5, 99, from(3))),
  R('way to the east gate', 138, -7, 174, 7, from(3)), R('Nikanor and the fifteen steps', -9, -4.5, 24, 4.5, from(6)), R('entrance of the pens', 79.3, -506, 90.7, -496, 'B')];
/* works: [stage letter, name, stand x, z, target x, z] ; the play zone = the rectangle round both + 16 (director.js __H109_KEEP) */
export const WORKS = [['3', 'maalot', 166.4, 5.5, 161, 0], ['3', 'ot', 40, -96, 40, -91.5], ['3', 'hish', 122, -88, 122, -91.5], ['5', 'gallery N', 73.5, -52, 73.5, -62.5], ['5', 'gallery S', 73.5, 52, 73.5, 62.5], ['5', 'gallery E', 126, 0, 136, 0], ['5', 'wood', 117.2, -46.4, 121, -46], ['5', 'light', 30, 24, 26, 31.5], ['5', 'eve', 82.5, 33, 73.5, 24], ['6', 'capstan', -12, 0, 3, 0], ['6', 'table', 36, -10, 40, -14], ['6', 'wicket N', -6, -11, -2, -11], ['6', 'wicket S', -6, 11, -2, 11], ['7', 'gazit', -81, 72, -81, 60], ['7', 'golah', -139, 69, -139, 60], ['7', 'vault N', 3, -20, 3, -28], ['7', 'vault S', 3, 20, 3, 28], ['7', 'night', -160, -70.5, -160, -58], ['8', 'frame', -38, -27, -38, -20], ['8', 'pour', -38, -24, -38, -15.5], ['8', 'south', -48, 17, -48, 8.5], ['9', 'form', -16, -25, -23, -18.5], ['9', 'fill', -34, -46, -38, -20], ['9', 'strip', -16, 18, -23, 11.5], ['9', 'sikra', -21.8, 11.5, -23, -3.5], ['a', 'nail', -16, 9, -23, 9], ['a', 'nail2', 14, 9, 8, 9], ['a', 'nima', -14, -14, -23, -14], ['a', 'kevesh', -38, 45.5, -38, 30], ['a', 'malben', -38, 20, -38, 12], ['a', 'malben2', -26, 40, -33, 40], ['a', 'malben3', -51, 18, -51, 12], ['b', 'orez', 95, 22, 90, 18], ['b', 'chotem', -18, 30, -26, 22], ['c', 'dadim', -62.5, 28.6, -66, 25], ['c', 'mukhni', -74.5, 34, -70, 30], ['d', 'maltra', -54.5, 0, -72, 0], ['d', 'kelonsa N', -56.5, -22, -72, -22], ['d', 'kelonsa S', -56.5, 22, -72, 22], ['e', 'taim', -90, -8.6, -96, -8.6], ['e', 'hakzaa', 134, -37.4, 128, -40], ['e', 'zahav', -104, 0, -110, 0], ['f', 'parochot', -136.8, 8.8, -140, 0]].map(([st, n, x, z, tx, tz]) => ({ st, n, x, z, tx, tz, x0: Math.min(x, tx) - 16, x1: Math.max(x, tx) + 16, z0: Math.min(z, tz) - 16, z1: Math.max(z, tz) + 16 }));
/** the solid things that the works themselves set out (the address book's own entries, stage by stage) */
const ACTK = /^(column|beam|rack|yard|trough|sluice|table|crane|pile|heap|stock|trestle|trestles|rig|wagon|sled|capstan|well|ladder|post|fire|basin|mold|jar|cart|hearth|kiln|bench|raft|mast|stack|logs|slab)$/;
export const ACTS = []; for (let i = 1; i <= 15; i++) { const b = BOOK['s' + String(i).padStart(2, '0')], L = [...((b || {}).entries || []), ...(i === 3 ? BOOK.s03n.entries : [])]; for (const e of L) if (ACTK.test(e.kind)) ACTS.push({ st: LET[i], id: e.id, kind: e.kind, x: e.x, z: e.z, label: e.label }); }
const CAMS = []; { const bad = /film|intro|open|end|after|toSea|look|done|lift|sea|pit|chai|night/i; const isV = (v) => Array.isArray(v) && v.length === 3 && v.every((q) => typeof q === 'number'); const walk = (o, st, p, d) => { if (!o || typeof o !== 'object' || d > 7) return; if (Array.isArray(o) && o.length >= 2 && isV(o[0]) && isV(o[1])) { if (!bad.test(p) && /cam/i.test(p)) CAMS.push({ st, n: p, e: o[0], a: o[1] }); return; } if (isV(o.eye) && isV(o.aim)) { if (!bad.test(p)) CAMS.push({ st, n: p, e: o.eye, a: o.aim }); return; } for (const [k, v] of Object.entries(o)) if (k !== 'entries') walk(v, st, p + '.' + k, d + 1); }; for (let i = 0; i <= 15; i++) { const o = BOOK['s' + String(i).padStart(2, '0')]; if (o) walk(o, LET[i], 's' + String(i).padStart(2, '0'), 0); } if (BOOK.s03n) walk(BOOK.s03n, '3', 's03n', 0); for (const k of ['sB', 'sB2', 'sB3', 'sB4', 'sB5', 'sB6', 'sB7']) if (BOOK[k]) walk(BOOK[k], 'B', k, 0); }
for (const w of WORKS) { if (CAMS.some((c) => c.st === w.st && Math.hypot(c.a[0] - w.tx, c.a[2] - w.tz) < 12)) continue; const L = Math.hypot(w.tx - w.x, w.tz - w.z) || 1, f = floorOf(w.x, w.z, nOf(w.st)) || 0; CAMS.push({ st: w.st, n: w.n + ' (view from behind the player)', e: [w.x - (w.tx - w.x) / L * 14, f + 9, w.z - (w.tz - w.z) / L * 14], a: [w.tx, f + 2, w.tz] }); }

/* ───────── the tests ───────── */
const toW = (I, u0, v) => { const c = Math.cos(I.yaw), s = Math.sin(I.yaw), w = v + (I.ov || 0), u = u0 + (I.ou || 0); return [I.x + u * c + w * s, I.z - u * s + w * c]; };
const toL = (I, x, z) => { const c = Math.cos(I.yaw), s = Math.sin(I.yaw), dx = x - I.x, dz = z - I.z; return [dx * c - dz * s - (I.ou || 0), dx * s + dz * c - (I.ov || 0)]; };
export const corners = (I) => [[-I.hx, -I.hz], [I.hx, -I.hz], [I.hx, I.hz], [-I.hx, I.hz]].map(([u, v]) => toW(I, u, v));
const samples = (I) => { const n = Math.max(1, Math.ceil(I.hx / 0.8)), m = Math.max(1, Math.ceil(I.hz / 0.8)), o = []; for (let i = -n; i <= n; i++) for (let j = -m; j <= m; j++) o.push(toW(I, I.hx * i / n * 0.97, I.hz * j / m * 0.97)); return o; };
const inside = (I, x, z, g = 0) => { const [u, v] = toL(I, x, z); return Math.abs(u) < I.hx + g && Math.abs(v) < I.hz + g; };
const sat = (A, B, g = 0) => { const a = corners(A), b = corners(B); for (const [p, q] of [[a, b], [b, a]]) for (let i = 0; i < 2; i++) { const nx = p[i + 1][0] - p[i][0], nz = p[i + 1][1] - p[i][1], L = Math.hypot(nx, nz) || 1, ax = [nx / L, nz / L], pr = (w) => { const d = w.map((c) => c[0] * ax[0] + c[1] * ax[1]); return [Math.min(...d), Math.max(...d)]; }, [a0, a1] = pr(p), [b0, b1] = pr(q); if (a1 + g <= b0 || b1 + g <= a0) return false; } return true; };
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
const polyD = (x, z, P) => { let d = 1e9; for (let i = 1; i < P.length; i++) d = Math.min(d, segD(x, z, P[i - 1], P[i])); return d; };
const walkP = (P, step, fn) => { for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], D = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (let d = 0; d <= D; d += step) fn(a[0] + (b[0] - a[0]) * d / D, a[1] + (b[1] - a[1]) * d / D); } };
export const BAD = [];
const put = (sev, code, I, st, why, other) => { if (I.plot && sev === 'S0') sev = 'S1'; const k = [code, I.id, other || why.replace(/-?\d+(\.\d+)?/g, '#')].join('|'), o = BAD.find((q) => q.k === k); if (o) { if (!o.st.includes(st)) o.st += st; return; } BAD.push({ k, sev, code, id: I.id, kind: I.kind, name: I.name, x: I.x, z: I.z, st, why, other: other || null, src: I.src }); };
const ground = (x, z, N) => { if (onPlat(x, z) && N >= 2) { const s = solidAt(x, z, N, 0); return { wall: s, y: floorOf(x, z, N) }; } if (onPlat(x, z)) return { wall: null, y: yOf(x, z, N) }; if (N <= 1) { const h1 = dOut(x, z) > 40 && inHouse(x, z, 0.3); return { wall: h1 ? { house: h1 } : null, y: yOf(x, z, N) }; } const h = inHouse(x, z, 0.3), y = outY(x, z), b = h ? null : builtOut(x, z); return { wall: h ? { house: h } : b ? { ...b, built: TELL(b.b) } : null, y, reach: reachOut(x, z) }; };
const OLDH = [-148, -88, -30, 30];
const stages = opt('stage') ? String(opt('stage')).split('') : ALLST.split(''), only = opt('only');
const pick = ITEMS.filter((I) => !only || only === true || (I.id + ' ' + I.name).includes(only));
/** all tests of one item in one stage; the conflicts are added to BAD. once: a pair of things is reported once only */
export function testItem(I, st, once = false) {
  const N = nOf(st), here = ITEMS.filter((q) => q.st.includes(st)), things = here.filter((q) => q.cls === 'thing');
  const roads = ROADS.filter((r) => r.st.includes(st)), gates = GATES.filter((g) => g.st.includes(st)), cams = CAMS.filter((c) => c.st === st), works = WORKS.filter((w) => w.st === st), cranes = things.filter((q) => q.hook);
  {
    const pts = I.cls === 'thing' ? samples(I) : I.men.map((m) => [m[0], m[1]]), tree = I.kind === 'tree';
    if (!I.top) {
      const ys = []; let hit = null, cnt = 0, un = 0, now = false;
      pts.forEach(([x, z], i) => { const g = ground(x, z, N); if (I.cls === 'people' && !g.wall && onPlat(x, z) && N >= 2) g.wall = solidAt(x, z, N, 0.45); if (N <= 1 && x > OLDH[0] && x < OLDH[1] && z > OLDH[2] && z < OLDH[3]) g.wall = { st: 'the old house of the Mount', key: '', b: [-148, 0, -30, -88, 60, 30], old: 1 }; if (N === 1 && !g.wall && !(I.kind === 'flag') && ((x > -302 && x < -296.5) || (x > 273.5 && x < 279) || (z > 396.5 && z < 402)) && dOut(x, z) < 3) g.wall = { st: 'har', key: '', edge: 1 }; if (g.wall) { cnt++; if (!hit) { hit = [x, z, g.wall, i]; now = g.wall.st && bldNo(g.wall.st) === N && st !== 'B'; } } else ys.push(g.y); if (g.reach === false && !g.wall) un++; });
      if (hit && !tree) { const w = hit[2], nmw = w.house ? 'a house of the city' : w.old ? 'the old house on the hill' : w.edge ? 'the line of the outer wall of the Mount, which this stage builds' : w.built ? w.built + ': the game sets it on the roof, ' + (w.b[4] - terrainH(hit[0], hit[1])).toFixed(0) + ' amot over the ground' : nm(w); put(now ? 'S1' : 'S0', 'WALL', I, st, `${I.cls === 'people' ? cnt + ' of ' + pts.length + ' men' : Math.round(100 * cnt / pts.length) + '% of it'} at (${hit[0].toFixed(0)},${hit[1].toFixed(0)}) in ${nmw}${now ? ' (what this stage builds)' : ''}`, w.house ? 'house' : w.built || w.st + '/' + w.key); }
      if (N >= 2 && !tree && !hit) for (const [x, z] of pts) if (onPlat(x, z) && !PASS(x, z, N)) { const [ty, tw] = topAt(x, z, N); if (ty > floorOf(x, z, N) + 4) { put('S0', 'ROOF', I, st, `(${x.toFixed(0)},${z.toFixed(0)}) lies under ${nm(tw)}: the game reads the roof as the floor`, tw.st); break; } }
      if (ys.length > 1 && !hit && !I.plot && !tree && I.kind !== 'flag') { const d = Math.max(...ys) - Math.min(...ys), sz = 2 * Math.max(I.hx, I.hz, 0.5); if (I.cls === 'thing') { if (onPlat(I.x, I.z) && N >= 2) { if (d > 0.3) put('S1', 'STEP', I, st, `stands across a step: ${d.toFixed(1)} amot of height under one thing`); } else if (d > Math.max(0.6, sz * 0.12)) put(d > sz * 0.36 ? 'S1' : 'S2', 'SLOPE', I, st, `${d.toFixed(1)} amot of height difference over ${sz.toFixed(0)}`); } }
      if (I.cls === 'people' && !hit) I.men.forEach((m) => { const e = [[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]].map(([a, b]) => yOf(m[0] + a, m[1] + b, N)); const d = Math.max(...e) - Math.min(...e); if (onPlat(m[0], m[1]) && N >= 2) { if (d > 0.3 && !I.stairs) put('S2', 'STEP', I, st, `man at (${m[0].toFixed(0)},${m[1].toFixed(0)}) on the edge of a step`); } else if (d > 1.0) put('S1', 'SLOPE', I, st, `man at (${m[0].toFixed(0)},${m[1].toFixed(0)}) on ground of 1:${(1.4 / d).toFixed(1)}`); });
      if (un && !tree && !hit && N >= 2) put('S1', 'REACH', I, st, `${un} of ${pts.length} points not on ground one can walk to`);
      if (I.cls === 'people' && N >= 2 && !hit) I.men.forEach((m) => { if (onPlat(m[0], m[1]) && !reachMount(m[0], m[1], N)) put('S2', 'REACH', I, st, `man at (${m[0].toFixed(0)},${m[1].toFixed(0)}) in a closed place`); });
    }
    if (I.cls === 'people' && I.lap) { let w = null, lev = null, pf = null, run = 0; walkP(I.lap, 0.7, (x, z) => { const g = ground(x, z, N); let s = g.wall; if (onPlat(x, z) && N >= 2) s = solidAt(x, z, N, 0.4); if (N <= 1 && x > OLDH[0] && x < OLDH[1] && z > OLDH[2] && z < OLDH[3]) s = { st: 'old house', key: '', b: [-148, 0, -30, -88, 60, 30] }; if (s && !w) w = [x, z, s]; if (pf !== null && !s && Math.abs(g.y - pf) > 1.6 && !lev) lev = [x, z, pf, g.y]; pf = s ? null : g.y; if (N >= 2 && !s && onPlat(x, z) && !PASS(x, z, N)) { const [ty, tw] = topAt(x, z, N); if (ty > floorOf(x, z, N) + 4) run += 0.7; else run = 0; if (run > 5 && run < 5.8) put('S0', 'ROOF', I, st, `path at (${x.toFixed(0)},${z.toFixed(0)}) under ${nm(tw)}: the walkers go up on the roof`, 'lap' + tw.st); } });
      if (w) put('S0', 'LAPWALL', I, st, `path at (${w[0].toFixed(0)},${w[1].toFixed(0)}) through ${w[2].house ? 'a house' : w[2].built || nm(w[2])}`, 'lap'); if (lev) put('S1', 'LAPWALL', I, st, `path jumps ${lev[2].toFixed(1)} to ${lev[3].toFixed(1)} at (${lev[0].toFixed(0)},${lev[1].toFixed(0)})`, 'jump'); }
    for (const J of things) { if (J === I || J.own === I.id || I.own === J.id || (I.own && I.own === J.own) || J.top || I.top) continue;
      if (I.cls === 'thing') { if (I.plot && J.plot) continue; if (!once || I.id < J.id || !pick.includes(J)) if (sat(I, J, 0)) put(tree || J.kind === 'tree' ? 'S2' : 'S1', 'OVER', I, st, `stands in ${J.name} (${J.id}) at (${J.x.toFixed(0)},${J.z.toFixed(0)})`, J.id); }
      else { for (const m of I.men) if (inside(J, m[0], m[1], 0.3) && !J.plot) { if (I.stall === J.id && J.name.startsWith('awn')) break; if (I.stall === J.id && J.kind !== 'mill') { put('S2', 'INTHING', I, st, `the seller stands inside the footprint of his own ${J.name}`, J.id); } else put('S0', 'INTHING', I, st, `man at (${m[0].toFixed(1)},${m[1].toFixed(1)}) inside ${J.name} (${J.id})`, J.id); break; }
        if (I.lap && J.kind !== 'bay') { let hit = null; walkP(I.lap, 0.5, (x, z) => { if (!hit && inside(J, x, z, I.wide || 0.35)) hit = [x, z]; }); if (hit) put('S1', 'LAP', J, st, `on the path of ${I.name} (${I.id}) at (${hit[0].toFixed(0)},${hit[1].toFixed(0)})`, I.id); } } }
    for (const r of roads) { const t = I.cls === 'thing' ? pts : I.men.map((m) => [m[0], m[1]]); let d = 1e9, at = null; for (const [x, z] of t) { const q = polyD(x, z, r.pts); if (q < d) { d = q; at = [x, z]; } } if (d < r.half + (I.cls === 'people' ? 0.4 : 0) && !I.plot && !(I.hired && r.id.includes('site')) && I.kind !== 'bay') put('S1', 'ROAD', I, st, `(${at[0].toFixed(0)},${at[1].toFixed(0)}) is ${d.toFixed(1)} from the middle of ${r.id}`, r.id); }
    if (!I.top && I.kind !== 'bay') for (const g of gates) { const hit = pts.find(([x, z]) => x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1); if (hit && !I.stairs && !(I.free && g.id.includes(I.free))) put(I.cls === 'thing' ? 'S1' : 'S2', 'GATE', I, st, `(${hit[0].toFixed(0)},${hit[1].toFixed(0)}) in the ${g.id}`, g.id); }
    if (I.cls === 'thing' && I.h >= 2.2 && !tree && !I.top && !I.plot) for (const c of cams) { let hit = null; const f = yOf(I.x, I.z, N), n = Math.ceil(Math.hypot(c.a[0] - c.e[0], c.a[2] - c.e[2]) / 0.7) + 1; for (let k = 1; k < n * 0.9 && !hit; k++) { const t = k / n, x = c.e[0] + (c.a[0] - c.e[0]) * t, y = c.e[1] + (c.a[1] - c.e[1]) * t, z = c.e[2] + (c.a[2] - c.e[2]) * t; if (y < f + I.h && y > f - 1 && inside(I, x, z, 0.2)) hit = [x, y, z, t]; } if (hit) put('S1', 'SIGHT', I, st, `hides the view ${c.n} (${Math.round(hit[3] * 100)}% of the way from the eye)`, c.n); }
    if (!I.old || I.cls === 'people') for (const C of cranes) { if (C === I || C.id === I.own) continue; const d = I.cls === 'thing' ? Math.min(...pts.map(([x, z]) => Math.hypot(x - C.hook[0], z - C.hook[1]))) : Math.min(...I.men.map((m) => Math.hypot(m[0] - C.hook[0], m[1] - C.hook[1]))); if (d < 5 && !(C.old && I.hired) && !I.plot) { if (I.cls === 'people') put('S0', 'HOOK', I, st, `a man ${d.toFixed(1)} from under the hanging stone of ${C.id} (${C.hook.map((q) => q.toFixed(0))})`, C.id); else if (I.kind !== 'flag') put('S1', 'HOOK', I, st, `${d.toFixed(1)} from under the hanging stone of ${C.id}`, C.id); } }
    if (I.cls === 'thing' && ['crane', 'cart', 'beams', 'wagon', 'pile', 'ox', 'stall'].includes(I.kind) && !I.old && !I.hired && !I.id.startsWith('site:')) for (const e of ACTS) if (e.st === st && inside(I, e.x, e.z, 1.2)) put('S1', 'ACT', I, st, `on ${e.kind} "${e.id}" (${e.x}, ${e.z}) that the work of this stage sets out`, e.id);
    if (I.cls === 'thing' && I.kind === 'crane' && !I.old) for (const C of cranes) if (C !== I && (C.old || !once || I.id < C.id)) { const d = Math.hypot(I.x - C.x, I.z - C.z); if (d < 16) put('S1', 'MACH', I, st, `${d.toFixed(0)} from ${C.id} (needs 16)`, C.id); }
    if (I.kind !== 'tree' && !I.plot) for (const w of works) { const hit = pts.find(([x, z]) => x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1); if (!hit) continue; if (I.cls === 'people') { if (!I.hired) put('S2', 'WORK', I, st, `in the play zone of ${w.n}: the whole group is switched off while the child plays it`, w.n); } else if (['crane', 'cart', 'beams', 'wagon'].includes(I.kind) && !I.old) { const d = Math.min(...pts.map(([x, z]) => segD(x, z, [w.x, w.z], [w.tx, w.tz]))); if (d < 8) put('S1', 'WORK', I, st, `${d.toFixed(0)} from the work ${w.n} (stand to target)`, w.n); } }
  }
}
/** a man standing in a man of another group */
export function testMen(st) { const here = ITEMS.filter((q) => q.st.includes(st)), mine = pick;
  const men = []; for (const I of here) if (I.cls === 'people' && !I.hired) for (const m of I.men) men.push([m[0], m[1], I]);
  const M = new Map(); men.forEach((m) => { const k = Math.floor(m[0] / 4) * 1000 + Math.floor(m[1] / 4); if (!M.has(k)) M.set(k, []); M.get(k).push(m); });
  for (const a of men) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const b of M.get((Math.floor(a[0] / 4) + i) * 1000 + Math.floor(a[1] / 4) + j) || []) if (a[2].id < b[2].id && mine.includes(a[2]) && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.1) put('S1', 'OVER', a[2], st, `a man stands in a man of ${b[2].id} at (${a[0].toFixed(0)},${a[1].toFixed(0)})`, b[2].id);
}
/** the conflicts of new things alone against the whole world, for a search of a free place (nothing is kept) */
export function probe(items, sts, sev = ['S0', 'S1']) { const keep = BAD.splice(0); const n = items.map((q) => { const old = ITEMS.findIndex((w) => w.id === q.id); return old >= 0 ? null : q; }).filter(Boolean); ITEMS.push(...n); for (const st of sts) for (const I of items) testItem(I, st); const out = BAD.splice(0).filter((b) => sev.includes(b.sev)); ITEMS.splice(ITEMS.length - n.length, n.length); BAD.push(...keep); return out; }
/** the other side: who stands, walks or hangs where this thing would be */
function reverse(J, st) { for (const G of ITEMS) { if (G.cls !== 'people' || !G.st.includes(st) || J.own === G.id || G.stall === J.id || J.plot || J.top) continue; if (G.men.some((m) => inside(J, m[0], m[1], 0.35))) return 'a man of ' + G.id; if (J.hook && !(J.old && G.hired) && G.men.some((m) => Math.hypot(m[0] - J.hook[0], m[1] - J.hook[1]) < 5)) return 'under its hook: ' + G.id; if (G.lap) { let h = false; walkP(G.lap, 0.6, (x, z) => { if (!h && inside(J, x, z, G.wide || 0.35)) h = true; }); if (h) return 'the path of ' + G.id; } } return null; }
/** the nearest free place for an item with all that belongs to it: [dx, dz] or null */
export function findFree(id, rad = 40, step = 1, okS2 = null) {
  const set = ITEMS.filter((q) => q.id === id || q.own === id || q.id.startsWith(id + ':')); if (!set.length) return null; const orig = set.map((q) => ({ x: q.x, z: q.z, men: q.men, lap: q.lap, hook: q.hook })), sts = [...new Set(set.map((q) => q.st).join(''))], keep = BAD.splice(0); let ans = null;
  const cand = []; for (let i = -rad; i <= rad; i += step) for (let j = -rad; j <= rad; j += step) if (Math.hypot(i, j) <= rad) cand.push([i, j]); cand.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  for (const [dx, dz] of cand) { set.forEach((q, k) => { const o = orig[k]; q.x = o.x + dx; q.z = o.z + dz; if (o.men) q.men = o.men.map((m) => [m[0] + dx, m[1] + dz, ...m.slice(2)]); if (o.lap && !set.fixLap) q.lap = o.lap.map((m) => [m[0] + dx, m[1] + dz]); if (o.hook) q.hook = [o.hook[0] + dx, o.hook[1] + dz]; });
    let bad = false; for (const st of sts) { for (const q of set) if (q.st.includes(st)) { testItem(q, st); if (q.cls === 'thing' && reverse(q, st)) bad = true; if (q.cls === 'people') for (const G of ITEMS) if (G.cls === 'people' && G !== q && G.st.includes(st) && !G.hired && G.men.some((m) => q.men.some((n) => Math.hypot(m[0] - n[0], m[1] - n[1]) < 1.6))) bad = true; } if (bad || BAD.some((b) => b.sev !== 'S2' || (okS2 && okS2.includes(b.code)))) { bad = true; break; } }
    BAD.splice(0); if (!bad) { ans = [dx, dz, set[0].x, set[0].z]; break; } }
  set.forEach((q, k) => { const o = orig[k]; q.x = o.x; q.z = o.z; q.men = o.men; q.lap = o.lap; q.hook = o.hook; }); BAD.push(...keep); return ans; }
if (opt('find')) { for (const id of String(opt('find')).split(',')) { const r = findFree(id, +(opt('r') || 40), +(opt('step') || 1), opt('strict') ? ['WORK', 'STEP', 'GATE'] : null); console.log(id, r ? `move by (${r[0]}, ${r[1]}) : (${r[2].toFixed(1)}, ${r[3].toFixed(1)})` : 'no free place inside the radius'); } process.exit(0); }
if (!globalThis.__KTOVOT_LIB) {
for (const st of stages) { for (const I of pick) if (I.st.includes(st)) testItem(I, st, true); testMen(st); }
/* ───────── the answer ───────── */
const stText = (s) => { const q = [...new Set(s.split(''))].sort((a, b) => ALLST.indexOf(a) - ALLST.indexOf(b)); const out = []; let a = null, p = null; for (const c of q) { const i = ALLST.indexOf(c); if (a !== null && i === p + 1 && c !== 'B') { p = i; continue; } if (a !== null) out.push(a === p ? '' + a : a + '-' + p); if (c === 'B') { a = null; out.push('B'); continue; } a = p = i; } if (a !== null) out.push(a === p ? '' + a : a + '-' + p); return out.join(', '); };
const W = { S0: 0, S1: 1, S2: 2 }; BAD.sort((a, b) => W[a.sev] - W[b.sev] || a.code.localeCompare(b.code) || a.id.localeCompare(b.id));
const cnt = (f) => BAD.filter(f).length;
if (opt('json')) fs.writeFileSync(opt('json'), JSON.stringify({ items: ITEMS, bad: BAD.map(({ k, ...q }) => q), gates: GATES, roads: ROADS, works: WORKS, walls: Object.fromEntries(['8', 'f'].map((c) => [c, upto(nOf(c)).filter((s) => { const b = s.b, f = floorOf((b[0] + b[3]) / 2, (b[2] + b[5]) / 2, nOf(c)); return f !== null && b[4] > f + 0.9 && b[1] < f + 3 && b[3] - b[0] < 640; }).map((s) => [s.b[0], s.b[2], s.b[3], s.b[5], bldNo(s.st)].map((v) => +v.toFixed(1)))])), street: STREET.map((s) => [s.b[0], s.b[2], s.b[3], s.b[5], s.key]), out: OUTB.filter((s) => s.b[4] - s.b[1] > 3).map((s) => [s.b[0], s.b[2], s.b[3], s.b[5], s.key].map((v) => (typeof v === 'number' ? +v.toFixed(1) : v))), corners: Object.fromEntries(ITEMS.filter((I) => I.cls === 'thing').map((I) => [I.id, corners(I).map((c) => c.map((v) => +v.toFixed(1)))])), houses: HOUSES.filter((h) => Math.abs(h.x + 100) < 560 && Math.abs(h.z) < 660), cams: CAMS }, null, 0));
if (opt('table')) { const rows = ITEMS.map((I) => { const b = BAD.filter((q) => q.id === I.id && q.sev !== 'S2'); return [I.id, I.kind, I.name, I.x.toFixed(1), I.z.toFixed(1), I.cls === 'people' && I.men.length !== 1 ? '' : (I.yaw || 0).toFixed(2), I.cls === 'people' ? (I.r || 1).toFixed(0) + ' (' + I.men.length + (I.lap ? ' + path' : '') + ')' : I.hx.toFixed(1) + ' x ' + I.hz.toFixed(1), stText(I.st), [...new Set(b.map((q) => q.code))].join(' ') || 'ok', I.src]; }); for (const r of rows) console.log(opt('md') ? '| ' + r.join(' | ') + ' |' : r.join('\t')); }
else { for (const b of BAD) { if (opt('code') && opt('code') !== b.code) continue; if (b.sev === 'S2' && !opt('s2')) continue; console.log(`${b.sev} ${b.code.padEnd(8)} ${b.id.padEnd(22)} stage ${stText(b.st).padEnd(12)} ${b.why}`); }
  console.log(`\n${NEW ? 'PROPOSED' : 'TODAY'}: ${ITEMS.length} addresses (${ITEMS.filter((I) => I.cls === 'thing').length} things, ${ITEMS.filter((I) => I.cls === 'people').length} groups) · S0 ${cnt((b) => b.sev === 'S0')} · S1 ${cnt((b) => b.sev === 'S1')} · S2 ${cnt((b) => b.sev === 'S2')} · items with an S0 or S1: ${new Set(BAD.filter((b) => b.sev !== 'S2').map((b) => b.id)).size}`); }
if (!opt('json') || opt('exit')) process.exitCode = BAD.some((b) => b.sev !== 'S2') ? 1 : 0;
}
