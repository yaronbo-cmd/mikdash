/* ── batim (Yaron, 25.12.2026: "go over all the houses in the background and make them better... these cubes are rather lame") ──
 * src/batim.js — the houses of Jerusalem round the Mount, in place of city.js buildHouses() (kept whole: ?batim=0 brings it back).
 *   · nine houses built here (two storeys, a courtyard house, a one-storey house with an upper room, a tall house, a row, a row of
 *     shops, a terraced house for the slopes, a house with a shallow vault, a mansion of the Upper City), each at three distances:
 *     near (frames, arches, leaves of doors, stairs, jars, laundry, vines), middle, far;
 *   · the three approved Meshy models (110 two storeys, 111 courtyard, 112 pottery shop) at fixed addresses (world/ktovot.js BATIM);
 *   · one material: a texture array of eight stones (tools/batim-atlas.py, out of the same models' own textures); a house's walls take
 *     their stone, their tint and the colour of its cloths from the instance, so that no two neighbours are alike;
 *   · each frame only the houses the camera sees are sent, each at its own distance (sort(), in scene.onBeforeRender).
 * The house stands on its threshold (y 0 = the ground at the street door) and its walls go down to the rock.
 * 1 unit = 1 amah; +z = the front. Deut 22:8 (the parapet), BB 3:6, 4:1 and Betzah 5:1-2 (roofs in use, ladders, upper rooms). The looks: ⚑ illustration */
import * as THREE from 'three';
import { terrainH } from './world.js';
import { rng } from './util.js';
import { loadKli } from './game/dmuyot/kelim.js';
import { BATIM, GROUPS, OLAM } from './game/world/ktovot.js';
import { BOOK } from './game/world/grid.js';
import { ROADS } from './game/dmuyot/chamorim.js';
import { REAL, NOISE } from './look/teva.js';   // ── knisa ──
import ATLAS from '../assets/olam/batim-atlas.webp';

export const batimOn = () => { try { return !/[?&#]batim=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } };
const ASH = 0, FIELD = 1, ROUGH = 2, WORN = 3, ROOF = 4, WOOD = 5, MAT = 6, PLAS = 7, W1 = 10, W2 = 11, CLOTH = 12;   // (10, 11 = the house's own stones; 12 = its cloths)
const TILE = 13, DEEP = -18;
const DARK = [0.13, 0.1, 0.075], WHITE = [1, 1, 1], OAK = [0.92, 0.78, 0.62], CLAY = [0.86, 0.52, 0.36];

/* ───────── geometry ───────── */
class Geo {
  constructor(D, lite) { this.D = D; this.lite = lite && !D; this.nth = 0;   /* (lite: a phone's far houses) */ this.p = []; this.n = []; this.uv = []; this.c = []; this.l = []; this.i = []; this.L = W1; this.C = WHITE; this.r = rng(99); }
  k(layer, c = WHITE, f = 1) { this.L = layer; this.C = f === 1 ? c : c.map((v) => v * f); return this; }
  quad(a, b, c, d, n, uv) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const f = (uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2], q = f >= 0 ? [a, b, c, d] : [a, d, c, b], b0 = this.p.length / 3;
    const ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]);
    q.forEach((v) => {
      this.p.push(...v); this.n.push(...n); this.c.push(...this.C); this.l.push(this.L);
      if (uv) this.uv.push(...uv[[a, b, c, d].indexOf(v)]);
      else this.uv.push(...(ay >= ax && ay >= az ? [v[0] / TILE, v[2] / TILE] : ax >= az ? [v[2] / TILE + 0.37, -v[1] / TILE] : [v[0] / TILE, -v[1] / TILE]));
    });
    this.i.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3);
  }
  box(x0, x1, y0, y1, z0, z1, no = '') {
    if (!no.includes('t')) this.quad([x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [0, 1, 0]);
    if (!no.includes('b')) this.quad([x0, y0, z0], [x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [0, -1, 0]);
    if (!no.includes('s')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    if (!no.includes('n')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]);
    if (!no.includes('e')) this.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], [1, 0, 0]);
    if (!no.includes('w')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
    return this;
  }
  /* a block of the house: outer walls from the rock to the parapet's top, the parapet's coping and inner faces, the rolled-mud roof at yR */
  wing(x0, x1, z0, z1, yR, o = {}) {
    const L = o.w || W1, hp = o.hp || 1.5, y0 = o.y0 === undefined ? DEEP : o.y0, yT = yR + hp, t = 0.55, D = this.D, no = 'tb' + (o.no || '');
    this.k(L); this.box(x0, x1, y0, yT, z0, z1, no);
    if (!D) { this.k(ROOF, WHITE, 0.94); this.quad([x0, yT - 0.02, z0], [x0, yT - 0.02, z1], [x1, yT - 0.02, z1], [x1, yT - 0.02, z0], [0, 1, 0]); return this; }
    const X0 = x0 + t, X1 = x1 - t, Z0 = z0 + t, Z1 = z1 - t, e = D > 1 ? 0.16 : 0, q = (a, b, c, d, n) => this.quad(a, b, c, d, n);
    this.k(PLAS, WHITE, 1.02);
    if (e) { const a = yT - 0.05, b = yT + 0.26; this.box(x0 - e, x1 + e, a, b, z0 - e, Z0, ''); this.box(x0 - e, x1 + e, a, b, Z1, z1 + e, ''); this.box(x0 - e, X0, a, b, Z0, Z1, 'ns'); this.box(X1, x1 + e, a, b, Z0, Z1, 'ns'); }
    else { q([x0, yT, z0], [x1, yT, z0], [x1, yT, Z0], [x0, yT, Z0], [0, 1, 0]); q([x0, yT, Z1], [x1, yT, Z1], [x1, yT, z1], [x0, yT, z1], [0, 1, 0]); q([x0, yT, Z0], [X0, yT, Z0], [X0, yT, Z1], [x0, yT, Z1], [0, 1, 0]); q([X1, yT, Z0], [x1, yT, Z0], [x1, yT, Z1], [X1, yT, Z1], [0, 1, 0]); }
    this.k(PLAS, WHITE, 0.86); q([X0, yR, Z0], [X1, yR, Z0], [X1, yT, Z0], [X0, yT, Z0], [0, 0, 1]); q([X0, yR, Z1], [X1, yR, Z1], [X1, yT, Z1], [X0, yT, Z1], [0, 0, -1]); q([X0, yR, Z0], [X0, yR, Z1], [X0, yT, Z1], [X0, yT, Z0], [1, 0, 0]); q([X1, yR, Z0], [X1, yR, Z1], [X1, yT, Z1], [X1, yT, Z0], [-1, 0, 0]);
    this.k(ROOF); q([X0, yR, Z0], [X0, yR, Z1], [X1, yR, Z1], [X1, yR, Z0], [0, 1, 0]);
    // the roof's beams come out through the wall under it, on the front; a wooden spout for the rain
    if (D > 1 && o.beams !== 0 && !(o.no || '').includes('s')) { for (let x = x0 + 1.4; x < x1 - 0.8; x += 2.3) { this.k(WOOD, OAK, 0.62 + 0.2 * this.r()); this.box(x - 0.17, x + 0.17, yR - 0.75, yR - 0.4, z1, z1 + 0.55, 'n'); } }
    if (D > 1 && !(o.no || '').includes('e')) { this.k(WOOD, OAK, 0.7); const z = z0 + (z1 - z0) * 0.3; this.box(x1, x1 + 1.1, yR + 0.05, yR + 0.3, z - 0.2, z + 0.2, 'w'); }
    return this;
  }
  /* a frame of reference on a wall: [axis, plane, side]; u along it, d out of it */
  at(F, u, y, d) { return F[0] === 'z' ? [u, y, F[1] + F[2] * d] : [F[1] + F[2] * d, y, u]; }
  fq(F, u0, u1, y0, y1, d) { const n = F[0] === 'z' ? [0, 0, F[2]] : [F[2], 0, 0], w = u1 - u0, h = y1 - y0; this.quad(this.at(F, u0, y0, d), this.at(F, u1, y0, d), this.at(F, u1, y1, d), this.at(F, u0, y1, d), n, this.L === WOOD ? [[0, h / 7], [w / 5.2, h / 7], [w / 5.2, 0], [0, 0]] : null); }
  fb(F, u0, u1, y0, y1, d) { const a = F[1], b = F[1] + F[2] * d, [m, M] = a < b ? [a, b] : [b, a], hide = F[0] === 'z' ? (F[2] > 0 ? 'n' : 's') : (F[2] > 0 ? 'w' : 'e'); if (F[0] === 'z') this.box(u0, u1, y0, y1, m, M, hide); else this.box(m, M, y0, y1, u0, u1, hide); }
  /* an opening: door (arched or under a lintel, its leaf shut or ajar) or window (a lattice or a shutter) */
  open(F, u, y, w, h, o = {}) {
    const D = this.D, a = u - w / 2, b = u + w / 2, door = h > 3, N = 6, r = w / 2, ys = o.arch ? y + h - r : y + h, nrm = F[0] === 'z' ? [0, 0, F[2]] : [F[2], 0, 0];
    const arc = (k, R) => [u - Math.cos(Math.PI * k / N) * R, ys + Math.sin(Math.PI * k / N) * R];
    const fill = (d) => { this.fq(F, a, b, y, ys, d); if (o.arch) { for (let k = 0; k < N; k += 2) { const p = arc(k, r), q = arc(k + 1, r), s = arc(k + 2, r); this.quad(this.at(F, u, ys, d), this.at(F, ...p, d), this.at(F, ...q, d), this.at(F, ...s, d), nrm); } } };
    if (this.lite && this.nth++ % 2) return this; if (!D) { this.k(door && !o.shop ? WOOD : PLAS, door && !o.shop ? OAK : DARK, door && !o.shop ? 0.5 : 1.3); this.fq(F, a, b, y, y + h, 0.08); return this; }
    this.k(PLAS, DARK); fill(0.05);
    if (D === 1) {
      if (door && !o.shop) { this.k(WOOD, OAK, 0.85); this.fq(F, a + 0.1, b - 0.1, y, ys, 0.07); }
      this.k(ASH, WHITE, 1.12); const t = door ? 0.5 : 0.3; this.fq(F, a - t, a, y, y + h, 0.09); this.fq(F, b, b + t, y, y + h, 0.09); this.fq(F, a - t, b + t, y + h, y + h + t, 0.09); return this;
    }
    const t = door ? 0.55 : 0.32, dp = door ? 0.34 : 0.2, st = (q) => this.k(ASH, WHITE, q);
    if (door) for (let j = 0, n = Math.max(3, Math.round((ys - y) / 1.1)); j < n; j++) { const e = j % 2 ? 0.16 : 0; st(1.04 + 0.12 * this.r()); this.fb(F, a - t - e, a, y + (ys - y) * j / n, y + (ys - y) * (j + 1) / n - 0.03, dp); st(1.04 + 0.12 * this.r()); this.fb(F, b, b + t + e, y + (ys - y) * j / n, y + (ys - y) * (j + 1) / n - 0.03, dp); }
    else { st(1.1); this.fb(F, a - t, a, y, ys, dp * 0.7); this.fb(F, b, b + t, y, ys, dp * 0.7); st(1.16); this.fb(F, a - t - 0.15, b + t + 0.15, y - 0.26, y, dp + 0.18); }
    if (o.arch) for (let k = 0; k < N; k++) {
      const p = arc(k, r), q = arc(k + 1, r), P = arc(k, r + t), Q = arc(k + 1, r + t), m = Math.PI * (k + 0.5) / N, un = -Math.cos(m), yn = Math.sin(m), v3 = (s) => (F[0] === 'z' ? [un * s, yn * s, 0] : [0, yn * s, un * s]);
      st(1.03 + 0.15 * this.r()); this.quad(this.at(F, ...p, dp), this.at(F, ...q, dp), this.at(F, ...Q, dp), this.at(F, ...P, dp), nrm); this.quad(this.at(F, ...P, 0), this.at(F, ...Q, 0), this.at(F, ...Q, dp), this.at(F, ...P, dp), v3(1)); st(0.7); this.quad(this.at(F, ...p, 0), this.at(F, ...q, 0), this.at(F, ...q, dp), this.at(F, ...p, dp), v3(-1));
    } else if (o.oak) { this.k(WOOD, OAK, 0.75); this.fb(F, a - t - 0.3, b + t + 0.3, y + h, y + h + 0.5, dp + 0.06); } else { st(1.17); this.fb(F, a - t - 0.2, b + t + 0.2, y + h, y + h + (door ? 0.75 : 0.42), dp + 0.04); }
    if (door && !o.shop) {
      const m = o.ajar ? u + 0.1 : b - 0.06; this.k(WOOD, OAK, 1); this.fq(F, a + 0.06, m, y + 0.1, ys, 0.12); this.k(WOOD, OAK, 0.6); for (const yy of [0.18, 0.72]) this.fb(F, a + 0.1, m - 0.04, y + h * yy, y + h * yy + 0.3, 0.2);
      this.k(ROUGH, WHITE, 1.05); this.fb(F, a - 0.6, b + 0.6, y - 0.6, y + 0.1, 1.1);
    } else if (!door) {
      if (o.shut) { this.k(WOOD, OAK, 0.8); this.fq(F, a, u - 0.03, y, ys, 0.1); this.fq(F, u + 0.03, b, y, ys, 0.1); }
      else { this.k(WOOD, OAK, 0.62); for (let j = 1; j < 3; j++) { const x = a + w * j / 3; this.fq(F, x - 0.06, x + 0.06, y, ys, 0.09); const yy = y + (ys - y) * j / 3; this.fq(F, a, b, yy - 0.05, yy + 0.05, 0.1); } }
    }
    return this;
  }
  /* solid steps along x (from xa up to xb), against the wall whose plane is z0, w wide */
  steps(xa, xb, z0, w, y0, y1) {
    const n = this.D > 1 ? Math.max(4, Math.round((y1 - y0) / 0.75)) : this.D ? 5 : this.lite ? 1 : 2, dir = Math.sign(xb - xa);
    for (let i = 0; i < n; i++) { const a = xa + (xb - xa) * i / n, b = xa + (xb - xa) * (i + 1) / n, y = y0 + (y1 - y0) * (i + 1) / n; this.k(FIELD, WHITE, 1.03 + 0.06 * (i % 2)); this.box(Math.min(a, b), Math.max(a, b), DEEP, y, z0, z0 + w, 'bn' + (i === n - 1 ? '' : dir > 0 ? 'e' : 'w')); }
    return this;
  }
  jar(x, y, z, h, tint = 1) {
    if (!this.D) return this; const P = this.D > 1 ? [[0.16, 0], [0.36, 0.3], [0.4, 0.55], [0.2, 0.82], [0.24, 1]] : [[0.24, 0], [0.38, 0.5], [0.2, 1]], N = this.D > 1 ? 7 : 4;
    this.k(PLAS, CLAY, tint);
    for (let j = 1; j < P.length; j++) for (let k = 0; k < N; k++) { const a = k / N * 6.2832, b = (k + 1) / N * 6.2832, m = (a + b) / 2, q = (t, [r, v]) => [x + Math.cos(t) * r * h, y + v * h, z + Math.sin(t) * r * h]; this.quad(q(a, P[j - 1]), q(b, P[j - 1]), q(b, P[j]), q(a, P[j]), [Math.cos(m), 0.1, Math.sin(m)]); }
    this.k(PLAS, DARK); const R = P[P.length - 1][0] * h * 0.8; this.quad([x - R, y + h, z], [x, y + h, z + R], [x + R, y + h, z], [x, y + h, z - R], [0, 1, 0]); return this;
  }
  two(a, b, c, d, n) { this.quad(a, b, c, d, n); this.quad(a, b, c, d, n.map((v) => -v)); }
  /* laundry between two poles */
  laundry(x0, x1, y, z) {
    if (!this.D) return this; this.k(WOOD, OAK, 0.7); for (const x of [x0, x1]) this.box(x - 0.09, x + 0.09, y, y + 3.9, z - 0.09, z + 0.09, 'tb');
    const n = this.D > 1 ? 4 : 2, w = (x1 - x0) / n; if (this.D > 1) { this.k(MAT, WHITE, 0.8); this.two([x0, y + 3.7, z], [x1, y + 3.7, z], [x1, y + 3.64, z], [x0, y + 3.64, z], [0, 0, 1]); }
    for (let i = 0; i < n; i++) { const a = x0 + w * i + 0.2, b = x0 + w * (i + 1) - 0.15, h = 1.6 + this.r() * 0.9, s = (this.r() - 0.5) * 0.5; if (i % 3 === 1) this.k(MAT, WHITE, 1.2); else this.k(CLOTH, WHITE, 0.9 + i * 0.05); this.two([a, y + 3.68, z], [b, y + 3.68, z], [b, y + 3.7 - h, z + s], [a, y + 3.72 - h, z + s * 0.6], [0, 0.1, 1]); }
    return this;
  }
  /* a pergola with a vine; its stem climbs a post */
  vine(x0, x1, z0, z1, y, h) {
    if (this.lite) return this;
    if (!this.D) { this.k(PLAS, [0.3, 0.4, 0.16]); this.quad([x0, y + h, z0], [x0, y + h, z1], [x1, y + h, z1], [x1, y + h, z0], [0, 1, 0]); return this; }
    this.k(WOOD, OAK, 0.72); for (const x of [x0, x1]) for (const z of [z0, z1]) this.box(x - 0.14, x + 0.14, y, y + h, z - 0.14, z + 0.14, 'tb');
    if (this.D > 1) for (let i = 0; i <= 5; i++) { const x = x0 + (x1 - x0) * i / 5; this.box(x - 0.08, x + 0.08, y + h, y + h + 0.16, z0 - 0.5, z1 + 0.5); }
    const n = this.D > 1 ? 70 : 12, s0 = this.D > 1 ? 0.52 : 1.3;
    for (let i = 0; i < n; i++) { const r = this.r, edge = i % 5 === 0, x = x0 - 0.4 + r() * (x1 - x0 + 0.8), z = edge ? z1 + 0.4 : z0 - 0.4 + r() * (z1 - z0 + 0.8), yy = y + h + 0.15 + (edge ? -r() * 0.8 : r() * 0.45), a = r() * 6.28, s = s0 * (0.7 + r() * 0.7), g = 0.7 + r() * 0.7, u = [Math.cos(a) * s, (r() - 0.5) * s, Math.sin(a) * s], v = [-Math.sin(a) * s, (r() - 0.5) * s, Math.cos(a) * s]; this.k(PLAS, [0.33 * g, 0.44 * g, 0.16 * g]); this.two([x + u[0], yy + u[1], z + u[2]], [x + v[0], yy + v[1], z + v[2]], [x - u[0], yy - u[1], z - u[2]], [x - v[0], yy - v[1], z - v[2]], [0, 1, 0]); }
    return this;
  }
  /* a cloth awning out of the wall z = zw over a door */
  awn(u, y, zw, w, out) {
    if (this.lite) return this;
    if (!this.D) { this.k(CLOTH); this.quad([u - w / 2, y, zw], [u + w / 2, y, zw], [u + w / 2, y - 1, zw + out], [u - w / 2, y - 1, zw + out], [0, 1, 0.4]); return this; }
    const m = this.D > 1 ? 6 : 2, n = this.D > 1 ? 3 : 1, f = (t) => y - 1.1 * t - 0.35 * Math.sin(Math.PI * t);
    for (let i = 0; i < m; i++) { const a = u - w / 2 + w * i / m, b = a + w / m; if (i % 2) this.k(MAT, WHITE, 1.2); else this.k(CLOTH); for (let j = 0; j < n; j++) this.two([a, f(j / n), zw + out * j / n], [b, f(j / n), zw + out * j / n], [b, f((j + 1) / n), zw + out * (j + 1) / n], [a, f((j + 1) / n), zw + out * (j + 1) / n], [0, 0.93, 0.36]); if (this.D > 1) this.two([a, y - 1.1, zw + out], [b, y - 1.1, zw + out], [b - 0.1, y - 1.55, zw + out + 0.03], [a + 0.1, y - 1.55, zw + out + 0.03], [0, 0, 1]); }
    this.k(WOOD, OAK, 0.72); for (const x of [u - w / 2 + 0.1, u + w / 2 - 0.1]) this.box(x - 0.09, x + 0.09, -1.5, y - 1.05, zw + out - 0.12, zw + out + 0.06, 'tb'); return this;
  }
  mat(x, y, z, w, d, food) { if (this.D < 2) return this; this.k(MAT, [1, 0.92, 0.74]); this.quad([x - w / 2, y + 0.05, z - d / 2], [x - w / 2, y + 0.05, z + d / 2], [x + w / 2, y + 0.05, z + d / 2], [x + w / 2, y + 0.05, z - d / 2], [0, 1, 0]); if (food) { this.k(PLAS, [0.5, 0.26, 0.16]); for (let i = 0; i < 10; i++) { const a = x + (this.r() - 0.5) * w * 0.8, b = z + (this.r() - 0.5) * d * 0.8; this.box(a - 0.16, a + 0.16, y + 0.05, y + 0.22, b - 0.16, b + 0.16, 'b'); } } return this; }
  ladder(x, z, y0, y1, lean) { if (this.D < 2) return this; const n = Math.round((y1 - y0) / 0.9); this.k(WOOD, OAK, 0.85); for (const s of [-0.5, 0.5]) this.two([x + s - 0.08, y0, z + lean], [x + s + 0.08, y0, z + lean], [x + s + 0.08, y1, z], [x + s - 0.08, y1, z], [0, 0.2, 1]); for (let i = 1; i < n; i++) { const t = i / n, yy = y0 + (y1 - y0) * t, zz = z + lean * (1 - t); this.two([x - 0.5, yy, zz + 0.02], [x + 0.5, yy, zz + 0.02], [x + 0.5, yy + 0.14, zz + 0.02], [x - 0.5, yy + 0.14, zz + 0.02], [0, 0.2, 1]); } return this; }
  /* a low vault (a dome flattened) */
  dome(x, z, y, rx, rz, h) { const N = this.D > 1 ? 14 : this.D ? 8 : 6, M = this.D > 1 ? 4 : 2; this.k(PLAS, WHITE, 1.02); const q = (i, j) => { const a = i / N * 6.2832, b = j / M * Math.PI / 2; return [x + Math.cos(a) * Math.cos(b) * rx, y + Math.sin(b) * h, z + Math.sin(a) * Math.cos(b) * rz]; }; for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * 6.2832, b = (j + 0.5) / M * Math.PI / 2; this.quad(q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), [Math.cos(a) * Math.cos(b), Math.sin(b) * 1.3, Math.sin(a) * Math.cos(b)]); } return this; }
  floor(x0, x1, z0, z1, y) { this.k(ROUGH, WHITE, 0.82); this.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], [0, 1, 0]); return this; }
  done() {
    const g = new THREE.BufferGeometry(), nv = this.p.length / 3, c = new Uint8Array(nv * 4), n = new Int8Array(nv * 4), pos = new Float32Array(this.p);
    for (let i = 0; i < nv; i++) { const L = Math.hypot(this.n[i * 3], this.n[i * 3 + 1], this.n[i * 3 + 2]) || 1; for (let k = 0; k < 3; k++) { c[i * 4 + k] = Math.min(255, this.c[i * 3 + k] * 180); n[i * 4 + k] = Math.round(this.n[i * 3 + k] / L * 127); } c[i * 4 + 3] = this.l[i]; }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('aC', new THREE.BufferAttribute(c, 4, false));   // (aC: a colour 0..1.41 and the stone's number)
    g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}
const S = ['z', 0, 1];
const Z = (w, s = 1) => ['z', w, s], X = (w, s = 1) => ['x', w, s];
void S;

/* ───────── the nine houses ───────── each: [half width of its cell, its height, draw] */
export const HOUSES = {
  // two storeys at the back, a lower wing before them whose roof is the upper floor's terrace; stairs up its front
  two: [10, 13, (g) => {
    g.wing(-9.6, 9.6, -9.6, 0.5, 13).wing(-9.6, 2.4, 0.5, 8.6, 6.4, { no: 'n', w: W2 });
    g.steps(9.4, 2.6, 0.5, 2.6, 0, 6.4).k(FIELD); if (g.D) g.box(2.4, 3.6, DEEP, 6.4, 0.5, 3.1, 'bn');
    g.open(Z(8.6), -5.4, 0, 2.3, 4.5, { arch: 1 }).open(Z(8.6), -0.4, 2.6, 1.2, 1.5).open(Z(0.5), -1.8, 6.5, 2, 4.1, { oak: 1, ajar: 1 }).open(Z(0.5), 6, 8.6, 1.3, 1.8, { shut: 1 }).open(Z(0.5), -7, 8.6, 1.3, 1.8);
    if (g.D) { g.open(X(9.6), -5, 9, 1.2, 1.7).open(X(9.6), -4, 2.6, 1, 1.3).open(X(-9.6, -1), -6, 9, 1.2, 1.7, { shut: 1 }).open(X(-9.6, -1), 4.6, 2.8, 1, 1.4).open(Z(-9.6, -1), -4, 9, 1.2, 1.7).open(Z(-9.6, -1), 4, 9, 1.2, 1.7, { shut: 1 }).open(Z(-9.6, -1), 5, 2.4, 1, 1.3); }
    g.laundry(-8.6, -2.8, 6.4, 5.6).jar(1.2, 6.4, 7.4, 1.5).jar(0.2, 6.4, 7.7, 1.1, 0.9).jar(7.8, 13, -1.2, 1.3).mat(5.6, 13, -6.4, 4, 3, 1); if (g.D > 1) g.jar(4.6, 0, 4, 1.6).jar(6, 0, 3.8, 1.2, 0.85);
  }],
  // a house round a court: a high back wing, low sides, a gate in the wall
  court: [10, 12.4, (g) => {
    g.wing(-9.6, 9.6, -9.6, -3.2, 12.4).wing(-9.6, -4, -3.2, 9.6, 6.2, { no: 'n', w: W2 }).wing(4.4, 9.6, -3.2, 5, 6.6, { no: 'n' });
    g.k(FIELD); g.box(-4, 9.6, DEEP, 5.6, 8.9, 9.6, 'bw'); g.box(8.9, 9.6, DEEP, 5.6, 5, 8.9, 'bns'); g.floor(-4, 8.9, -3.2, 8.9, 0.1);
    if (g.D > 1) { g.k(PLAS); g.box(-4, 9.8, 5.6, 5.9, 8.7, 9.8, 'b'); }
    g.open(Z(9.6), 1.6, 0, 2.6, 4.6, { arch: 1 }).open(Z(-3.2), -1, 0, 2, 4.2, { ajar: 1 }).open(Z(-3.2), -1, 8, 1.4, 1.9, { arch: 1 }).open(Z(-3.2), 6.8, 8.2, 1.2, 1.6, { shut: 1 }).open(X(-4), 3, 0, 1.8, 4, { oak: 1 }).open(Z(9.6), -6.8, 2.8, 1.1, 1.4);
    if (g.D) { g.open(X(-9.6, -1), 1, 2.8, 1.1, 1.4).open(X(-9.6, -1), -6.4, 8.2, 1.2, 1.6).open(X(9.6), -6.4, 8.2, 1.2, 1.6, { shut: 1 }).open(X(9.6), 1.4, 2.8, 1.1, 1.4).open(Z(-9.6, -1), -5, 8.2, 1.2, 1.6).open(Z(-9.6, -1), 4, 8.2, 1.2, 1.6, { shut: 1 }).open(Z(-9.6, -1), -1, 2.4, 1, 1.3); }
    g.ladder(2.6, -3.2, 0.1, 13.6, 2.4).jar(3.6, 0.1, 7.6, 1.6).jar(5, 0.1, 7.9, 1.2, 0.9).vine(5, 9, -2.4, 4.2, 6.6, 3.4).mat(-6.8, 6.2, 5, 3.4, 4.6, 1);
    if (g.D > 1) { g.k(ROUGH, WHITE, 1.1); g.box(0.2, 2.6, 0, 1.2, 1.6, 4, 'b'); g.k(PLAS, DARK); g.quad([0.7, 1.22, 2.1], [0.7, 1.22, 3.5], [2.1, 1.22, 3.5], [2.1, 1.22, 2.1], [0, 1, 0]); }   // the cistern's mouth
  }],
  // one storey and an upper room, stairs along the front
  one: [10, 7.2, (g) => {
    g.wing(-9.6, 9.6, -9.6, 5.4, 7.2).wing(-9, -1.4, -9, -2.4, 12.4, { y0: 7.2, w: W2, hp: 1 });
    g.steps(-9.4, -1.5, 5.4, 2.5, 0, 7.2); g.open(Z(5.4), 3.4, 0, 2.3, 4.5, { oak: 1 }).open(Z(5.4), 7.4, 2.9, 1.2, 1.5).open(Z(-2.4), -5.4, 7.3, 1.9, 3.7, { arch: 1 });
    if (g.D) { g.open(X(9.6), -6, 2.9, 1.1, 1.4, { shut: 1 }).open(X(9.6), 1.4, 2.9, 1.1, 1.4).open(X(-9.6, -1), -4, 2.9, 1.1, 1.4).open(Z(-9.6, -1), 5, 2.9, 1.1, 1.4).open(Z(-9.6, -1), -4, 2.9, 1.1, 1.4, { shut: 1 }).open(X(-1.4), -6, 9, 1, 1.3); }
    g.awn(3.4, 6.2, 5.4, 4.6, 3).laundry(1, 8.4, 7.2, -6).mat(5, 7.2, 1.6, 4.6, 3, 1).jar(-0.6, 7.2, -3, 1.4).jar(8.4, 0, 6.6, 1.7).jar(7, 0, 6.5, 1.2, 0.85); if (g.D > 1) { g.k(WOOD, OAK, 0.8); g.box(5.4, 8, 0, 0.9, 7.8, 8.7, 'b'); }
  }],
  // a tall narrow house beside a low one
  tall: [10, 18.6, (g) => {
    g.wing(-9.6, 0.4, -9.6, 5.2, 18.6).wing(0.4, 9.6, -8.4, 7.4, 7, { no: 'w', w: W2 });
    g.open(Z(5.2), -6.4, 0, 2.2, 4.4, { arch: 1 }).open(Z(5.2), -6.4, 8.2, 1.4, 2, { arch: 1 }).open(Z(5.2), -2.2, 8.2, 1.4, 2, { arch: 1 }).open(Z(5.2), -4.4, 14, 1.3, 1.8, { shut: 1 }).open(Z(7.4), 5, 0, 2.1, 4.3, { oak: 1, ajar: 1 }).open(X(0.4), -2, 7.1, 1.9, 3.8, { oak: 1 });
    if (g.D) { g.open(X(-9.6, -1), -5, 14, 1.2, 1.7).open(X(-9.6, -1), 0, 8.4, 1.2, 1.7, { shut: 1 }).open(X(0.4), -6, 14, 1.2, 1.7).open(Z(-9.6, -1), -6.6, 14, 1.2, 1.7, { shut: 1 }).open(Z(-9.6, -1), -3, 8.4, 1.2, 1.7).open(X(9.6), 1, 2.9, 1.1, 1.4).open(Z(-8.4, -1), 5, 2.9, 1.1, 1.4); }
    g.mat(6, 7, 3.6, 3.6, 3, 1).jar(1.6, 7, 5.8, 1.4).ladder(8.4, 7.4, 0, 8.3, 1.8); if (g.D > 1) g.jar(-3, 0, 6.3, 1.7).jar(-1.8, 0, 6.2, 1.2, 0.9);
    if (g.D > 1) { g.k(PLAS, DARK); for (const y of [6.7, 12.8]) { g.k(ASH, WHITE, 1.1); g.box(-9.75, 0.55, y, y + 0.35, 5.2, 5.4, 'n'); } }
  }],
  // three small houses under broken roofs, doors to the street
  row: [10, 8.2, (g) => {
    g.wing(-9.6, -3.2, -9.6, 7, 6.6).wing(-3.2, 3.6, -9.6, 7.8, 8.6, { w: W2 }).wing(3.6, 9.6, -9.6, 6.4, 7.4);
    g.open(Z(7), -6.4, 0, 2.1, 4.3, { oak: 1 }).open(Z(7.8), -0.8, 0, 2.2, 4.4, { arch: 1 }).open(Z(6.4), 6.2, 0, 2, 4.2, { ajar: 1 }).open(Z(7.8), 2, 5.6, 1, 1.3).open(Z(6.4), 8.4, 3, 1, 1.3, { shut: 1 });
    if (g.D) g.open(Z(-9.6, -1), -6, 2.8, 1, 1.3).open(Z(-9.6, -1), 0, 5, 1, 1.3, { shut: 1 }).open(Z(-9.6, -1), 6.6, 3, 1, 1.3).open(X(-9.6, -1), -1, 2.8, 1, 1.3).open(X(9.6), -2, 3, 1, 1.3);
    g.awn(-6.4, 6, 7, 4.4, 2.6).vine(4.4, 8.8, -8, -3, 7.4, 3.3).mat(-6.4, 6.6, -2, 4, 5, 1).jar(-8.6, 6.6, 5.4, 1.3).jar(3, 0, 8.8, 1.7).jar(8.8, 0, 7.5, 1.4).ladder(-4.4, 7, 0, 8, 1.6); if (g.D > 1) g.jar(1.9, 0, 8.9, 1.2, 0.8).jar(-9, 0, 8, 1.5, 0.9);
  }],
  // three arched shops with goods, dwellings above and behind
  shops: [10, 12.8, (g) => {
    g.wing(-9.6, 9.6, -9.6, 1, 12.8).wing(-9.6, 9.6, 1, 8, 6.6, { no: 'n', w: ASH });
    for (const [i, x] of [-6.4, 0, 6.4].entries()) { g.open(Z(8), x, 0, 3.6, 5, { arch: 1, shop: 1 }); if (g.D) { g.k(ROUGH, WHITE, 1.05); g.box(x - 1.7, x + 1.1, -1, 1.5, 8, 9.1, 'bn'); g.k(WOOD, OAK); g.box(x - 1.85, x + 1.2, 1.5, 1.68, 7.9, 9.25, 'n'); } for (let k = 0; k < 4 && g.D > 1; k++) { if (i === 1) { g.k(CLOTH, WHITE, 0.8 + k * 0.12); g.box(x - 1.6 + k * 0.68, x - 1 + k * 0.68, 1.68, 1.95 + (k % 2) * 0.3, 8.3, 9.1, 'b'); } else g.jar(x - 1.3 + k * 0.68, 1.68, 8.6, i ? 0.62 : 0.8, 0.85 + k * 0.08); } }
    g.open(Z(1), -5.6, 6.7, 2, 4.1, { oak: 1 }).open(Z(1), 0, 8.6, 1.3, 1.8, { shut: 1 }).open(Z(1), 5.6, 8.6, 1.3, 1.8);
    if (g.D) g.open(X(9.6), -5, 8.8, 1.2, 1.7).open(X(-9.6, -1), -5, 8.8, 1.2, 1.7, { shut: 1 }).open(X(9.6), -4, 2.6, 1, 1.3).open(Z(-9.6, -1), -5, 8.8, 1.2, 1.7).open(Z(-9.6, -1), 4, 8.8, 1.2, 1.7, { shut: 1 }).open(Z(-9.6, -1), 1, 0, 2, 4.2, { oak: 1 });
    g.awn(6.4, 6.4, 8, 5, 3).awn(-6.4, 6.3, 8, 5, 2.8).vine(-8.8, -2.6, 2.4, 7.2, 6.6, 3.5).mat(-4, 12.8, -5, 5, 3.4, 1).jar(8, 12.8, -3, 1.4).jar(3, 6.6, 6.6, 1.3);
  }],
  // a house that climbs its slope: three roofs, one over the other
  slope: [10, 19, (g) => {
    g.wing(-9.6, 9.6, 3, 9.6, 6.2, { no: 'n' }).wing(-9.6, 9.6, -4, 3, 12.4, { no: 'n', w: W2 }).wing(-6.4, 9.6, -9.6, -4, 18.4, { no: '' });
    g.k(FIELD); g.box(-9.6, -6.4, DEEP, 12.4, -9.6, -4, 'bse');
    g.open(Z(9.6), -4, 0, 2.3, 4.5, { arch: 1 }).open(Z(9.6), 1.6, 2.7, 1.1, 1.4).open(Z(9.6), 6.4, 2.7, 1.1, 1.4, { shut: 1 }).open(Z(3), 4.4, 6.3, 2, 4.1, { oak: 1 }).open(Z(3), -2, 8.4, 1.2, 1.7).open(Z(3), -7, 8.4, 1.2, 1.7, { shut: 1 }).open(Z(-4), 0, 12.5, 1.9, 3.9, { arch: 1 }).open(Z(-4), 6, 14.4, 1.2, 1.7);
    if (g.D) g.open(X(9.6), -7, 14.4, 1.2, 1.7).open(X(9.6), 0, 8.4, 1.2, 1.7, { shut: 1 }).open(X(-9.6, -1), 0, 8.4, 1.2, 1.7).open(X(-9.6, -1), 6.4, 2.7, 1.1, 1.4).open(X(-6.4, -1), -7, 14.4, 1.2, 1.7).open(Z(-9.6, -1), 0, 14.4, 1.2, 1.7).open(Z(-9.6, -1), 6, 14.4, 1.2, 1.7, { shut: 1 });
    g.vine(-8.8, -2.4, 3.8, 8.8, 6.2, 3.6).jar(8.2, 6.2, 8.2, 1.5).jar(7, 6.2, 8.4, 1.1, 0.85).ladder(-8, 3, 6.2, 13.8, 1.5).mat(-6, 12.4, -1, 4, 3.4, 1);
  }],
  // a plastered house with a low vault, a walled yard before it
  vault: [10, 8.4, (g) => {
    g.wing(-9.6, 9.6, -9.6, 1.6, 7.2, { hp: 1.1 }).dome(-3.6, -4, 7.3, 5.2, 4.8, 3); g.k(FIELD); g.box(-9.6, 9.6, DEEP, 4.4, 8.9, 9.6, 'b'); g.box(-9.6, -8.9, DEEP, 4.4, 1.6, 8.9, 'bns'); g.box(8.9, 9.6, DEEP, 4.4, 1.6, 8.9, 'bns'); g.floor(-8.9, 8.9, 1.6, 8.9, 0.1);
    g.open(Z(9.6), -2, 0, 2.3, 3.9, { oak: 1 }).open(Z(1.6), 3, 0, 2.2, 4.4, { arch: 1 }).open(Z(1.6), -4, 2.9, 1.3, 1.6, { arch: 1 }).open(Z(1.6), 7.2, 2.9, 1.2, 1.5, { shut: 1 });
    if (g.D) g.open(X(9.6), -4, 2.9, 1.1, 1.4).open(X(-9.6, -1), -5, 2.9, 1.1, 1.4, { shut: 1 }).open(Z(-9.6, -1), -4, 2.9, 1.1, 1.4).open(Z(-9.6, -1), 5, 2.9, 1.1, 1.4);
    g.vine(-8.4, -3, 2.4, 7.8, 0.1, 4.4).jar(7.8, 0.1, 3, 1.7).jar(6.4, 0.1, 2.9, 1.3, 0.9).ladder(8, 1.6, 0.1, 8.2, 2); if (g.D > 1) { g.k(ROUGH, WHITE, 1.1); g.box(1.6, 4, 0, 1.3, 5, 7.4, 'b'); g.k(PLAS, DARK); g.quad([2.1, 1.32, 5.5], [2.1, 1.32, 6.9], [3.5, 1.32, 6.9], [3.5, 1.32, 5.5], [0, 1, 0]); }
  }],
  // a mansion of the Upper City (two cells): a hall, side wings, a portico round its court, an arched gate
  man: [20, 15.4, (g) => {
    g.wing(-19.6, 19.6, -9.6, -1.6, 14.4, { w: ASH }).wing(-19.6, -11.4, -1.6, 9.6, 8, { no: 'n' }).wing(11.4, 19.6, -1.6, 9.6, 8, { no: 'n' }).wing(12.4, 19, -9, -2.2, 19.4, { y0: 14.4, w: W2, hp: 1.1 });
    g.k(ASH); g.box(-11.4, 11.4, DEEP, 6, 8.9, 9.6, 'bew'); g.floor(-11.4, 11.4, -1.6, 8.9, 0.15); g.k(PLAS); if (g.D > 1) g.box(-11.4, 11.4, 6, 6.35, 8.7, 9.8, 'bew');
    if (g.D) { g.k(ASH, WHITE, 1.14); for (let x = -9.6; x <= 9.7; x += 4.8) { g.box(x - 0.5, x + 0.5, 0, 6.2, 1.5, 2.5, 'tb'); if (g.D > 1) g.box(x - 0.75, x + 0.75, 5.7, 6.2, 1.25, 2.75, 't'); } g.box(-11.4, 11.4, 6.2, 7.2, 1.3, 2.7, 'ew'); } g.k(ROOF); g.box(-11.4, 11.4, 7.2, 7.5, -1.6, 2.9, 'bewn');
    g.open(Z(9.6), 0, 0, 3.2, 5.4, { arch: 1 }); for (const x of [-15.5, 15.5]) g.open(Z(9.6), x, 2.8, 1.5, 2.2, { arch: 1 }); for (const x of [-15, -7.5, 0, 7.5]) g.open(Z(-1.6), x, 9.4, 1.6, 2.6, { arch: 1 }); g.open(Z(-2.2), 15.6, 14.5, 1.9, 3.8, { arch: 1 });
    if (g.D) { g.open(Z(-1.6), 0, 0.2, 2.6, 5, { arch: 1 }); for (const x of [-15, -5, 5, 15]) g.open(Z(-9.6, -1), x, 9.4, 1.5, 2.3, { arch: 1 }).open(Z(-9.6, -1), x + 2, 3, 1.1, 1.4); g.open(X(-19.6, -1), 4, 3, 1.2, 1.7).open(X(-19.6, -1), -5.6, 9.4, 1.5, 2.3, { arch: 1 }).open(X(19.6), 4, 3, 1.2, 1.7).open(X(19.6), -5.6, 9.4, 1.5, 2.3, { arch: 1 }); }
    if (g.D > 1) { g.k(ASH, WHITE, 1.14); g.box(-19.8, 19.8, 7.6, 8, -9.8, -9.6, 's'); g.box(-19.8, 12.4, 14.1, 14.5, -1.6, -1.35, 'n'); }
    g.vine(-18.6, -12.6, 0.4, 8.4, 8, 3.7).mat(15.4, 8, 5, 4, 4, 1).laundry(-12, -4, 14.4, -6).jar(-10, 0.2, 7.6, 1.7).jar(9.8, 0.2, 7.4, 1.6).mat(4, 14.4, -5.6, 5, 3, 1).jar(10.8, 14.4, -3, 1.4);
  }],
};
const build = (key, D, lite) => { const g = new Geo(D, lite); HOUSES[key][2](g); return g.done(); };

/* ───────── the stones: one material over a texture array ───────── */
let TEX = null;
/** the low sun: what it does not meet is blue and dark (only from the far hill) */
function sh2(mat) { const old = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { old(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
    #if NUM_DIR_LIGHTS > 0
    if (uReal > .5) { float nl = max(0.0, dot(normal, directionalLights[0].direction)); outgoingLight *= mix(vec3(.50, .54, .66), vec3(1.10, 1.05, .98), smoothstep(.04, .6, nl)); }
    #endif
#include <opaque_fragment>`); }; }
function stones(hq, farT) {   // (farT ── knisa ── the far houses, plain boxes until now: from the far hill they have windows, stains and shaded lanes)
  const tex = TEX || (TEX = stoneTex(hq));
  const mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.94 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uStones = { value: tex }; sh.uniforms.uReal = REAL;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aC; attribute vec4 iK; attribute vec3 iG; varying vec3 vBC; varying vec3 vBU; varying vec2 vBW; varying float vBY; varying vec4 vBR; uniform float uReal;
      vec3 cloth(float s) { s = floor(mod(s, 7.0)); return s < 1.0 ? vec3(.74,.30,.20) : s < 2.0 ? vec3(.86,.62,.28) : s < 3.0 ? vec3(.36,.45,.62) : s < 4.0 ? vec3(1.2,1.12,.98) : s < 5.0 ? vec3(.62,.40,.27) : s < 6.0 ? vec3(.48,.55,.32) : vec3(.60,.26,.34); }`)
      .replace('#include <color_vertex>', `
      { float l = aC.a, own = 0.0; vec3 c = aC.rgb / 180.0; vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)), an = abs(normal);
        vec2 u = uv * vec2(an.x > .7 ? sc.z : sc.x, an.y > .7 ? sc.z : sc.y);   // (a stone keeps its size on a house drawn narrower)
       
        if (l > 11.5) { c *= cloth(iK.w * 13.0 + floor(position.x * .3)); l = 6.0; } else if (l > 9.5) { l = l > 10.5 ? iK.y : iK.x; own = 1.0; u += iK.zw; }
        vec3 t = instanceColor; if (own < .5) t = mix(vec3(1.0), t, l < 3.5 || l > 6.5 ? .75 : l < 4.5 ? .5 : .15);
        float g = position.y - iG.x - iG.y * position.x - iG.z * position.z;           // the height over the ground right here: dark and earthy at the foot
        float k = smoothstep(-0.4, 2.8, g); c *= t * mix(vec3(.5, .45, .39), vec3(1.0), k);
        vBC = c; vBU = vec3(u, l); vBY = own > .5 ? position.y : 9.0; vBW = vec2(uv.x * .19 + iK.z, uv.y * .23 + iK.w); vBR = vec4(normal.y, fract(iK.z * 7.31 + iK.w * 3.17), g, 0.0); if (uReal > .5) vBC *= mix(.34, 1.0, smoothstep(-.5, 9.0, g)); }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      precision highp sampler2DArray; uniform sampler2DArray uStones; varying vec3 vBC; varying vec3 vBU; varying vec2 vBW; varying float vBY; float bL, bT; varying vec4 vBR; uniform float uReal; ${NOISE}`)
      .replace('#include <map_fragment>', `
      { float l = vBY < -1.2 ? 2.0 : floor(vBU.z + .5); bT = l; vec3 q = texture(uStones, vec3(vBU.xy, l)).rgb; ${hq ? 'bL = dot(texture(uStones, vec3(vBU.xy, l), .7).rgb, vec3(.3, .5, .2));' : ''}
        ${hq ? 'float w = texture(uStones, vec3(vBW, 3.0)).g; q *= mix(1.0, .62 + w * .56, l < 3.5 || l > 6.5 ? 1.0 : .35);' : ''}
        diffuseColor.rgb *= q * vBC * (1.0 - .45 * smoothstep(-2.2, -1.25, vBY) * step(vBY, -1.2)); }   // (under the threshold: a terrace wall of rough stones, with a shade under its ledge)
      if (uReal > .5) { vec3 c = diffuseColor.rgb; float h = vBR.y, l = dot(c, vec3(.3, .59, .11)); vec2 p = vec2(vBU.x * 13.0, vBY);
        c = mix(vec3(l) * mix(vec3(1.08, 1.0, .86), vec3(1.0, 1.0, .97), fract(h * 5.3)), c, .3 + .3 * fract(h * 9.7)); c *= .66 + .55 * fract(h * 3.7);   // (white lime, grey stone, honey stone: no two alike)
        if (vBR.x < .5) { float a = tn2(vec2(p.x * .7, p.y * .11) + h * 40.0), b = tn2(p * .45 + h * 17.0); c *= (.74 + .4 * a) * (.84 + .3 * b);
          ${farT ? `if (vBY < 8.99 || vBY > 9.01) { vec2 q = vec2(p.x / 3.7, (p.y - .3) / 4.7), i = floor(q), f = fract(q); float k = th2(i + floor(h * 97.0)), up = step(.5, i.y), w = mix(.13, .15, k), hh = mix(.12, .2, fract(k * 7.0));
            vec2 d = abs(f - vec2(.5 + .2 * (fract(k * 13.0) - .5), .5)); float e = fwidth(q.x) * .6 + .01, win = smoothstep(w + e, w, d.x) * smoothstep(hh + e, hh, d.y) * step(k, up > .5 ? .55 : .3) * step(0.0, i.y);
            c = mix(c, vec3(.05, .042, .036), win * .88); }` : ''} }
        else c *= vec3(.80, .77, .74) * (.8 + .4 * tn2(vBU.xy * 6.0 + h * 9.0));
        diffuseColor.rgb = c; }`)
      .replace('#include <color_fragment>', '');
    if (hq) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', `
      { vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition); float l = bT, far = 1.0 - smoothstep(40.0, 190.0, vViewPosition.z);   // the relief of the stones, out of their own light and shade
        if (far > 0.0) { float hx = dot(texture(uStones, vec3(vBU.xy + dFdx(vBU.xy), l), .7).rgb, vec3(.3, .5, .2)) - bL, hy = dot(texture(uStones, vec3(vBU.xy + dFdy(vBU.xy), l), .7).rgb, vec3(.3, .5, .2)) - bL;
        vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); vec3 g = sign(det) * (hx * r1 + hy * r2) * .18 * far; normal = normalize(abs(det) * normal - g); } }`);
  };
  sh2(mat);
  mat.customProgramCacheKey = () => 'batim-' + (hq ? 1 : 0) + (farT ? 'f' : '');
  return mat;
}
function stoneTex(hq) {
  const N = 512, data = new Uint8Array(N * N * 4 * 8), avg = [[214, 199, 172], [209, 193, 165], [196, 180, 152], [216, 203, 180], [178, 153, 124], [118, 98, 78], [196, 180, 150], [222, 209, 186]];
  for (let l = 0; l < 8; l++) for (let i = 0, o = l * N * N * 4; i < N * N; i++, o += 4) { data[o] = avg[l][0]; data[o + 1] = avg[l][1]; data[o + 2] = avg[l][2]; data[o + 3] = 255; }
  const tex = new THREE.DataArrayTexture(data, N, N, 8); tex.format = THREE.RGBAFormat; tex.type = THREE.UnsignedByteType; tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true; tex.anisotropy = hq ? 8 : 2; tex.needsUpdate = true;
  try {
    const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 2048, 1024); for (let l = 0; l < 8; l++) data.set(x.getImageData((l % 4) * N, (l >> 2) * N, N, N).data, l * N * N * 4); tex.needsUpdate = true; STATE.atlas = true; } catch (e) { STATE.err = String(e); } };
    im.onerror = () => { STATE.err = 'atlas'; }; im.src = ATLAS;
  } catch (e) { STATE.err = String(e); }
  return tex;
}

/* ───────── the layout ───────── */
/* the ground as buildTerrain() draws it: its own grid, not the formula between its points */
const GN = 260, GX = new Float32Array(GN + 1), GH = new Map(); for (let i = 0; i <= GN; i++) { const t = i / GN * 2 - 1; GX[i] = 910 * t + 2730 * t * t * t; }
const cell = (v) => { let a = 0, b = GN; while (b - a > 1) { const m = (a + b) >> 1; if (GX[m] <= v) a = m; else b = m; } return a; };
const gh = (i, j) => { const k = j * 300 + i; let h = GH.get(k); if (h === undefined) { h = terrainH(GX[i], GX[j]); GH.set(k, h); } return h; };
export function ground(x, z) {
  const i = cell(x), j = cell(z), u = (x - GX[i]) / (GX[i + 1] - GX[i]), v = (z - GX[j]) / (GX[j + 1] - GX[j]), a = gh(i, j), b = gh(i + 1, j), c = gh(i, j + 1);
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : gh(i + 1, j + 1) + (c - gh(i + 1, j + 1)) * (1 - u) + (b - gh(i + 1, j + 1)) * (1 - v);
}
/* everything that has an address or a road keeps its room */
function kept() {
  const P = [], L = [], pt = (q) => Array.isArray(q) && typeof q[0] === 'number' && typeof q[1] === 'number' && Math.abs(q[0]) + Math.abs(q[1]) > 60;
  const line = (A, w) => { for (let i = 1; i < A.length; i++) if (pt(A[i - 1]) && pt(A[i])) L.push([...A[i - 1].slice(0, 2), ...A[i].slice(0, 2), w]); };
  for (const [ax, az, men, path] of Object.values(GROUPS)) { if (!men.length && !path) P.push([ax, az, 4]); for (const m of men) if (pt(m)) P.push([m[0], m[1], 3]); if (path) line(path, 4); }
  for (const A of Object.values(OLAM)) for (const q of A) P.push([q[1], q[2], 9]);
  for (const k of ['derech', 'kidron', 'peirot']) for (const q of (BOOK.olam && BOOK.olam[k]) || []) P.push([q[1], q[2], 5]);
  const walk = (o, d) => { if (!o || typeof o !== 'object' || d > 6) return; if (Array.isArray(o) && o.length > 1 && o.every(pt)) { line(o, 4); return; } for (const v of Array.isArray(o) ? o : Object.values(o)) walk(v, d + 1); };
  try { walk(BOOK.hamon, 0); } catch (e) { /* */ }
  for (const R of ROADS) line(R[0], 5);
  return { P, L };
}
const seg = (px, pz, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };

/** the plan of all the houses: deterministic (seed BATIM.seed). C = city.js's own lines and tests. → [{ key, x, y, z, ang, sx, sy, sz, tint, K, G, model }] */
export function plan(C, B = BATIM) {
  const r = rng(B.seed), out = [], hash = new Map(), K = kept(), HC = 44;
  const cellsOf = (x, z) => { const a = Math.floor(x / HC), b = Math.floor(z / HC), o = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) o.push((a + i) * 5000 + b + j); return o; };
  const hit = (q) => { for (const k of cellsOf(q.x, q.z)) for (const o of hash.get(k) || []) { const dx = o.x - q.x, dz = o.z - q.z; if (Math.hypot(dx, dz) > q.R + o.R) continue; let apart = false; for (const s of [q, o]) for (const [ax, az] of [[Math.cos(s.ang), -Math.sin(s.ang)], [Math.sin(s.ang), Math.cos(s.ang)]]) { const ext = (b) => Math.abs((Math.cos(b.ang) * ax - Math.sin(b.ang) * az) * b.hw) + Math.abs((Math.sin(b.ang) * ax + Math.cos(b.ang) * az) * b.hd); if (Math.abs(dx * ax + dz * az) > ext(q) + ext(o) - 0.35) { apart = true; break; } } if (!apart) return true; } return false; };
  const keep = (q) => { const k = Math.floor(q.x / HC) * 5000 + Math.floor(q.z / HC); if (!hash.has(k)) hash.set(k, []); hash.get(k).push(q); };
  const inside = (q, px, pz, m) => { const dx = px - q.x, dz = pz - q.z, c = Math.cos(q.ang), s = Math.sin(q.ang); return Math.abs(dx * c - dz * s) < q.hw + m && Math.abs(dx * s + dz * c) < q.hd + m; };
  const foot = (x, z, ang, hw, hd) => [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd], [0, hd], [0, -hd]].map(([u, v]) => [x + u * Math.cos(ang) + v * Math.sin(ang), z - u * Math.sin(ang) + v * Math.cos(ang)]);
  const free = (q, test) => {
    const F = foot(q.x, q.z, q.ang, q.hw, q.hd); if (!F.every(([a, b]) => C.clearOf(a, b) && (!test || test(a, b)))) return null;
    if (K.P.some(([a, b, m]) => Math.hypot(a - q.x, b - q.z) < 40 && inside(q, a, b, m))) return null;
    for (const s of K.L) if (seg(q.x, q.z, s) < q.R + s[4]) { const n = Math.ceil(Math.hypot(s[2] - s[0], s[3] - s[1]) / 3); for (let i = 0; i <= n; i++) if (inside(q, s[0] + (s[2] - s[0]) * i / n, s[1] + (s[3] - s[1]) * i / n, s[4])) return null; }
    return hit(q) ? null : F;
  };
  const TINT = [[1, 0.98, 0.94], [1.05, 1.0, 0.9], [0.9, 0.85, 0.78], [1.2, 1.18, 1.14], [1.0, 0.89, 0.77], [0.84, 0.82, 0.8], [1.04, 0.95, 0.82], [1.14, 1.13, 1.12], [1.02, 0.87, 0.78], [0.8, 0.72, 0.62], [1.24, 1.2, 1.12], [0.92, 0.9, 0.9]];
  const wall = (rich) => { const a = r(); return rich ? (a < 0.36 ? ASH : a < 0.64 ? WORN : a < 0.88 ? PLAS : FIELD) : (a < 0.3 ? FIELD : a < 0.64 ? WORN : a < 0.82 ? ROUGH : a < 0.92 ? ASH : PLAS); };
  const put = (x, z, ang, w, d, key, rich, test, far, street) => {
    const [half, H] = HOUSES[key]; let q = { x, z, ang, hw: w / 2, hd: d / 2, R: Math.hypot(w, d) / 2 }; let F = free(q, test); if (!F) return null;
    const lvl = (F) => { const h = F.map(([a, b]) => ground(a, b)); return { h, y: Math.max(h[4], Math.max(h[2], h[3]) - 1.4) + 0.1 }; }; let L = lvl(F), hi = Math.max(...L.h), lo = Math.min(...L.h); if (street) { const y = C.streetLevel(...F[4]); if (y !== null && y > L.y && y - L.y < 6) L.y = y; q.apron = y !== null; }
    if (hi - lo > 17) return null;
    if (hi - L.y > H - 4.5 || L.y - lo > 10) { q = { ...q, ang: ang + Math.PI }; F = foot(x, z, q.ang, q.hw, q.hd); L = lvl(F); if (hi - L.y > H - 3.5 || L.y - lo > 10) return null; }   // the door on the side that opens down the hill
    const sx = w / (2 * half), sz = d / 20, sy = 0.93 + r() * 0.16, h = L.h, t = TINT[Math.floor(r() * TINT.length)], f = 0.95 + r() * 0.09;
    Object.assign(q, { key, y: L.y, sx, sy, sz, far, tint: t.map((v) => v * f), K: [wall(rich), wall(rich), r(), r()], H: H * sy,
      G: [((h[0] + h[1] + h[2] + h[3]) / 4 - L.y) / sy, ((h[1] + h[2] - h[0] - h[3]) / 2) / (2 * half) / sy, ((h[2] + h[3] - h[0] - h[1]) / 2) / 20 / sy] });
    keep(q); out.push(q); return q;
  };
  // 1. the approved models at their addresses
  for (const [model, x, z, yaw, w, d, h] of B.models) { const q = { x, z, ang: yaw, hw: w / 2, hd: d / 2, R: Math.hypot(w, d) / 2, model, H: h, sx: w / 20, sz: d / 20, sy: 1 }; const F = foot(x, z, yaw, w / 2, d / 2), g = F.map(([a, b]) => ground(a, b)); q.y = Math.max(...g.slice(2, 5), (Math.max(...g) + Math.min(...g)) / 2) + 0.15; { const y = C.streetLevel(...F[4]); if (y !== null && y - q.y < 6 && y - q.y > -4) { q.y = Math.max(q.y, y); q.apron = true; } } q.key = { koma: 'two', chatzer: 'court', chanut: 'row' }[model]; q.sy = h / HOUSES[q.key][1]; q.tint = TINT[Math.floor(r() * 4)]; q.K = [ASH, WORN, r(), r()]; q.G = [Math.min(...g) - q.y, 0, 0]; keep(q); out.push(q); }
  // 2. the street fronts: both sides of the stepped street and of the way to the Chuldah plaza, doors to the street
  for (const line of [C.STEPPED, C.OPHEL]) for (const side of [-1, 1]) for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1], [bx, bz] = line[i], len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, nx = -uz * side, nz = ux * side, ang = Math.atan2(-nx, -nz);
    for (let s = 2; s < len - 8;) { const w = 14.5 + r() * 6, d = 15 + r() * 5, off = 11.2 + d / 2 + r() * 1.2, a = r(), key = a < 0.34 ? 'shops' : a < 0.54 ? 'row' : a < 0.74 ? 'two' : a < 0.88 ? 'one' : 'tall'; const ok = put(ax + ux * (s + w / 2) + nx * off, az + uz * (s + w / 2) + nz * off, ang, w, d, key, false, null, false, line === C.STEPPED); s += ok ? w + (r() < 0.16 ? 4 : 0.15) : 4; }
  }
  // 3. the quarters: blocks of houses between lanes that bend with the hill
  for (const R of C.REGIONS) {
    const ca = Math.cos(R.ang), sa = Math.sin(R.ang), [bx0, bx1, bz0, bz1] = R.bb, cs = [[bx0, bz0], [bx1, bz0], [bx1, bz1], [bx0, bz1]].map(([x, z]) => [x * ca - z * sa, x * sa + z * ca]), rich = R.id === 'upper' || R.id === 'second';
    const at = (u, v) => { const x = u * ca + v * sa, z = -u * sa + v * ca; return [x + 9 * Math.sin(z / 95 + 1) + 5 * Math.sin((x + z) / 61), z + 9 * Math.sin(x / 88 + 2) + 5 * Math.sin((x - z) / 57 + 1)]; };
    const u0 = Math.min(...cs.map((c) => c[0])) - 20, u1 = Math.max(...cs.map((c) => c[0])) + 20, v0 = Math.min(...cs.map((c) => c[1])) - 20, v1 = Math.max(...cs.map((c) => c[1])) + 20;
    const lot = (cu, cv, w, d, back, key) => {
      const [x, z] = at(cu, cv); if (!R.test(x, z)) return false; const [xa, za] = at(cu - w / 2, cv), [xb, zb] = at(cu + w / 2, cv), [xc, zc] = at(cu, cv - d / 2), [xd, zd] = at(cu, cv + d / 2);
      const W = Math.hypot(xb - xa, zb - za) - 0.3, Dd = Math.hypot(xd - xc, zd - zc) - 0.3, ang = Math.atan2(-(zb - za), xb - xa) + (back ? Math.PI : 0);
      if (key) return put(x, z, ang, Math.min(W, w), Math.min(Dd, d), key, rich, R.test);
      const e = 9, sl = Math.hypot(ground(x + e, z) - ground(x - e, z), ground(x, z + e) - ground(x, z - e)), a = r();
      const pick = sl > 6.5 ? (a < 0.6 ? 'slope' : a < 0.8 ? 'tall' : 'two') : rich ? (a < 0.28 ? 'two' : a < 0.56 ? 'court' : a < 0.72 ? 'one' : a < 0.84 ? 'tall' : a < 0.93 ? 'vault' : 'shops') : (a < 0.24 ? 'row' : a < 0.44 ? 'one' : a < 0.62 ? 'court' : a < 0.76 ? 'two' : a < 0.86 ? 'tall' : a < 0.95 ? 'vault' : 'shops');
      return put(x, z, ang, Math.min(W, w), Math.min(Dd, d), pick, rich, R.test) || put(x, z, ang, 13, 13, 'slope', rich, R.test) || put(x, z, ang, 13, 13, 'one', rich, R.test);
    };
    for (let ub = u0; ub < u1;) {
      const bu = Math.max(2, R.bu + (r() < 0.3 ? -1 : r() < 0.25 ? 1 : 0)), stU = R.st + (r() < 0.16 ? 6 : r() < 0.3 ? -1.5 : 0), cw = Array.from({ length: bu }, () => R.cell * (0.84 + r() * 0.36)), bw = cw.reduce((a, b) => a + b, 0);
      for (let vb = v0 - r() * R.cell; vb < v1;) {
        const bv = Math.max(1, R.bv + (r() < 0.25 ? 1 : r() < 0.15 ? -1 : 0)), stV = R.st + (r() < 0.16 ? 5 : r() < 0.3 ? -1.5 : 0), dv = R.cell * (0.9 + r() * 0.2);
        for (let j = 0; j < bv; j++) { let u = ub; for (let i = 0; i < bu; i++) { const w = cw[i], cv = vb + (j + 0.5) * dv, back = j === 0 && bv > 1; if (r() < R.dens + 0.03) { if (i + 1 < bu && r() < R.man && lot(u + (w + cw[i + 1]) / 2, cv, w + cw[i + 1], dv, back, 'man')) { u += w + cw[++i]; continue; } lot(u + w / 2, cv, w, dv, back); } u += w; } }
        vb += bv * dv + stV;
      }
      ub += bw + stU;
    }
  }
  return out;
}

/** ── knisa ── a small quarter that stands in its own place and is drawn whole (no distances): rows of [x, z, turn, width, depth, house] → meshes */
export function quarter(rows, seed, phone) {
  const r = rng(seed), mat = stones(!phone), by = {}, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S3 = new THREE.Vector3(), out = [];
  const TINT = [[1, 0.98, 0.94], [1.05, 1.0, 0.9], [0.9, 0.85, 0.78], [1.2, 1.18, 1.14], [1.0, 0.89, 0.77], [0.84, 0.82, 0.8], [1.14, 1.13, 1.12], [1.02, 0.87, 0.78]], W = [FIELD, WORN, ROUGH, ASH, PLAS, WORN];
  for (const q of rows) (by[q[5]] = by[q[5]] || []).push(q);
  for (const [key, L] of Object.entries(by)) {
    const g = build(key, 1, phone), n = L.length, m = new THREE.InstancedMesh(g, mat, n), iK = new Float32Array(n * 4), iG = new Float32Array(n * 3), [half] = HOUSES[key]; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    L.forEach(([x, z, ang, w, d], i) => {
      const c = Math.cos(ang), s = Math.sin(ang), h = [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1]].map(([u, v]) => ground(x + u * w / 2 * c + v * d / 2 * s, z - u * w / 2 * s + v * d / 2 * c)), y = Math.max(h[4], Math.max(h[2], h[3]) - 1.4) + 0.1, sy = 0.93 + r() * 0.2, t = TINT[Math.floor(r() * TINT.length)];
      Q.setFromAxisAngle(UP, ang); m.setMatrixAt(i, M.compose(P.set(x, y, z), Q, S3.set(w / (2 * half), sy, d / 20))); m.instanceColor.array.set(t, i * 3); iK.set([W[Math.floor(r() * 6)], W[Math.floor(r() * 6)], r(), r()], i * 4);
      iG.set([((h[0] + h[1] + h[2] + h[3]) / 4 - y) / sy, ((h[1] + h[2] - h[0] - h[3]) / 2) / (2 * half) / sy, ((h[2] + h[3] - h[0] - h[1]) / 2) / 20 / sy], i * 3);
    });
    g.setAttribute('iK', new THREE.InstancedBufferAttribute(iK, 4)); g.setAttribute('iG', new THREE.InstancedBufferAttribute(iG, 3)); m.frustumCulled = false; m.receiveShadow = false; m.castShadow = false; m.name = 'shchuna-' + key; out.push(m);
  }
  return out;
}

/* ───────── on the screen ───────── */
const STATE = { atlas: false, err: null, houses: 0, seen: null };
/** { scene, C, phone } → { lamps, smoke, courtTrees, meshes, count } (as city.js buildHouses gave) */
export function buildBatim(scene, C, o = {}) {
  const phone = !!o.phone, list = plan(C), mat = stones(!phone), matF = stones(!phone, true), keys = Object.keys(HOUSES), r = rng(515);
  const NEAR = phone ? 95 : 210, MID = phone ? 270 : 600, REAL = phone ? 130 : 330;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const lamps = [], smoke = [], courtTrees = [], mats = new Float32Array(list.length * 16);
  list.forEach((q, i) => {
    Q.setFromAxisAngle(UP, q.ang); M.compose(P3.set(q.x, q.y, q.z), Q, S3.set(q.sx, q.sy, q.sz)); M.toArray(mats, i * 16); q.tier = 2; q.k = keys.indexOf(q.key);
    const loc = (u, y, v) => { const c = Math.cos(q.ang), s = Math.sin(q.ang), a = u * q.sx, b = v * q.sz; return [q.x + a * c + b * s, q.y + y * q.sy, q.z - a * s + b * c]; };
    const near = C.distMount(q.x, q.z) < 450, court = { court: [1.4, 5], vault: [5, 5], man: [-5, 5.5] }[q.key];
    if (!q.model && near && court && r() < 0.24) { const p = loc(court[0], 1.4, court[1]); smoke.push(p); }
    if (!q.model && near && court && q.key !== 'court' && r() < 0.2) { const p = loc(court[0] + 1, 0, court[1]); courtTrees.push([p[0], p[2]]); }
    if (near ? r() < 0.55 : r() < 0.24) lamps.push(...loc((r() - 0.5) * 9, 3.6 + (r() < 0.4 ? q.H * 0.5 : 0), 10.3));
  });
  const cap = keys.map((k) => list.filter((q) => q.key === k).length), T = [2, 1, 0].map((D) => keys.map((k, i) => {   // T[tier][house]
    const g = build(k, D, phone), n = cap[i], m = new THREE.InstancedMesh(g, D ? mat : matF, n); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
    g.setAttribute('iK', new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('iG', new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3));
    for (const a of [m.instanceMatrix, m.instanceColor, g.attributes.iK, g.attributes.iG]) a.setUsage(THREE.DynamicDrawUsage);
    m.count = 0; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = 'bayit-' + k + '-' + D; scene.add(m); return m;
  }));
  // the shadows: the whole neighbourhood in its simplest shape, drawn by the sun only (the shadow map is made once, whatever the camera sees then)
  const caster = new THREE.MeshBasicMaterial();
  keys.forEach((k, i) => {
    const L = list.map((q, j) => [q, j]).filter(([q]) => q.key === k && Math.abs(q.x) < 1000 && Math.abs(q.z) < 1000), m = new THREE.InstancedMesh(T[2][i].geometry, caster, Math.max(1, L.length)); L.forEach(([, j], n) => { M.fromArray(mats, j * 16); m.setMatrixAt(n, M); });
    m.count = 0; m.onBeforeShadow = () => { m.count = L.length; }; m.onAfterShadow = () => { m.count = 0; }; m.castShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = 'bayit-tzel-' + k; scene.add(m);
  });
  // the approved models, each on a socle of rough stone where the ground falls away
  const FILE = { koma: '110-bayit-koma-v1', chatzer: '111-bayit-chatzer-v1', chanut: '112-chanut-v1' }, REALS = {};
  { const g = new Geo(1); g.k(ROUGH); g.box(-10, 10, DEEP, -0.02, -10, 10, 'b'); const n = Math.max(1, list.filter((q) => q.model || q.apron).length + list.filter((q) => q.model && q.apron).length), geo = g.done(), m = new THREE.InstancedMesh(geo, mat, n); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); const iK = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), iG = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); geo.setAttribute('iK', iK); geo.setAttribute('iG', iG);
    list.filter((q) => q.model).forEach((q, i) => { Q.setFromAxisAngle(UP, q.ang); M.compose(P3.set(q.x, q.y, q.z), Q, S3.set(q.sx, 1, q.sz)); m.setMatrixAt(i, M); iG.setX(i, q.G[0]); iK.setXYZW(i, 2, 2, q.K[2], q.K[3]); }); let at = list.filter((q) => q.model).length;
    for (const q of list) if (q.apron) { const e = q.hd * 0.75 + 2.1; Q.setFromAxisAngle(UP, q.ang); M.compose(P3.set(q.x + e * Math.sin(q.ang), q.y - 0.12, q.z + e * Math.cos(q.ang)), Q, S3.set(q.hw / 10, 1, (q.hd * 0.5 + 4.3) / 20)); m.setMatrixAt(at, M); iG.setX(at, -3); iK.setXYZW(at, 2, 2, q.K[2], q.K[3]); at++; }   // (the paving between the street's curb and the thresholds)
    m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = 'bayit-socle'; scene.add(m); }
  for (const [k, f] of Object.entries(FILE)) loadKli(f).then((src) => {
    let mesh = null; src.updateMatrixWorld(true); src.traverse((n) => { if (n.isMesh && !mesh) mesh = n; }); if (!mesh) return; const L = list.filter((q) => q.model === k); if (!L.length) return;
    const box = new THREE.Box3().setFromObject(src), z = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3()), mt = mesh.material.clone(); mt.metalness = 0; mt.roughness = 0.92; mt.emissive = new THREE.Color(0, 0, 0);
    const fix = new THREE.Matrix4().makeScale(1 / z.x, 1 / z.y, 1 / z.z).multiply(new THREE.Matrix4().makeTranslation(-c.x, -box.min.y, -c.z)).multiply(mesh.matrixWorld), m = new THREE.InstancedMesh(mesh.geometry, mt, L.length);
    m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(L.length * 3), 3); m.count = 0; m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false; m.name = 'bayit-' + k; 
    for (const q of L) { Q.setFromAxisAngle(UP, q.ang); q.real = new THREE.Matrix4().compose(P3.set(q.x, q.y - 0.05, q.z), Q, S3.set(q.hw * 2, q.H * 1.1, q.hd * 2)).multiply(fix).toArray(); }
    REALS[k] = m; scene.add(m); last = '';
  }).catch((e) => { STATE.err = 'model ' + k + ': ' + (e && e.message); });
  // which houses, at which distance: just before every picture, if the camera moved
  const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), sp = new THREE.Sphere(); let last = '';
  const flush = (m, n) => { m.count = n; m.visible = n > 0 || m.name.startsWith('bayit-tzel'); if (!n) return; const g = m.geometry.attributes; for (const [a, s] of [[m.instanceMatrix, 16], [m.instanceColor, 3], [g.iK, 4], [g.iG, 3]]) if (a) { a.clearUpdateRanges(); a.addUpdateRange(0, n * s); a.needsUpdate = true; } };
  const sort = (cam) => {
    if (!cam || !cam.isPerspectiveCamera) return; pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const e = pm.elements; let key = ''; for (let i = 0; i < 16; i++) key += e[i].toFixed(3) + ','; if (key === last) return; last = key;
    fr.setFromProjectionMatrix(pm); const cx = cam.matrixWorld.elements[12], cy = cam.matrixWorld.elements[13], cz = cam.matrixWorld.elements[14], f = Math.tan(cam.fov * Math.PI / 360) / 0.4142;
    const N = [keys.map(() => 0), keys.map(() => 0), keys.map(() => 0)], R = {};
    for (let i = 0; i < list.length; i++) {
      const q = list[i]; sp.center.set(q.x, q.y + q.H * 0.35, q.z); sp.radius = q.R + q.H * 0.6; if (!fr.intersectsSphere(sp)) continue;
      const d = Math.max(0, Math.hypot(q.x - cx, q.y + 5 - cy, q.z - cz) - q.R) * f;
      if (q.real && d < REAL) { const m = REALS[q.model], n = R[q.model] || 0; m.instanceMatrix.array.set(q.real, n * 16); m.instanceColor.array.set(q.tint, n * 3); R[q.model] = n + 1; continue; }
      const up = q.tier === 0 ? NEAR * 1.08 : NEAR, um = q.tier === 2 ? MID : MID * 1.06, t = q.tier = d < up ? 0 : d < um ? 1 : 2, m = T[t][q.k], n = N[t][q.k]++, g = m.geometry.attributes;
      m.instanceMatrix.array.set(mats.subarray(i * 16, i * 16 + 16), n * 16); m.instanceColor.array.set(q.tint, n * 3); g.iK.array.set(q.K, n * 4); g.iG.array.set(q.G, n * 3);
    }
    for (let t = 0; t < 3; t++) keys.forEach((k, j) => flush(T[t][j], N[t][j])); for (const k of Object.keys(REALS)) flush(REALS[k], R[k] || 0);
    STATE.seen = N.map((a) => a.reduce((x, y) => x + y, 0)).concat(Object.values(R).reduce((x, y) => x + y, 0));
  };
  const prev = scene.onBeforeRender; scene.onBeforeRender = function (rr, s, cam, rt) { sort(cam); if (prev) prev.call(this, rr, s, cam, rt); };
  STATE.houses = list.length; globalThis.__BATIM = { state: STATE, list, sort, tris: () => T.map((A) => A.map((m) => [m.name, m.geometry.index.count / 3])) };
  return { meshes: Object.fromEntries(T.flat().map((m) => [m.name, m])), lamps, smoke, courtTrees, count: Object.fromEntries(keys.map((k, i) => [k, cap[i]])) };
}
