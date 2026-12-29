/* ── maavar-shava (29.12.2026) ── olam/or-tzurot.js — FORMS OF LIGHT: what olam/maavar-shava.js has no model for, as points (position, normal, class).
 * rishon(n): the House that Solomon built, by 1 Kings 6–7: sixty long, twenty wide, thirty high; the porch ten before it; three storeys of side chambers;
 *   Jachin and Boaz, eighteen and a crown of five, two hundred pomegranates; the sea on twelve oxen; ten lavers; the altar (2 Chr 4:1); three courses of hewn stone.
 *   The heights of the porch, the windows' places and every line not written there are המחשה.
 * bavel(n): a river, willows on both its banks, harps hung upon them (Psalm 137:1–2). Whole scene המחשה. */
export function points(seed) {
  let q = seed; const rnd = () => (q = (q * 16807) % 2147483647) / 2147483647, L = [];
  // every piece: [weight, () => [x, y, z, nx, ny, nz, class]]
  const add = (w, f) => L.push([w, f]);
  const face = (x0, y0, z0, x1, y1, z1, ax, s, w, c = 0) => { const a = ax === 0 ? (y1 - y0) * (z1 - z0) : ax === 1 ? (x1 - x0) * (z1 - z0) : (x1 - x0) * (y1 - y0); add(a * w, () => { const p = [x0 + (x1 - x0) * rnd(), y0 + (y1 - y0) * rnd(), z0 + (z1 - z0) * rnd()]; p[ax] = s > 0 ? [x1, y1, z1][ax] : [x0, y0, z0][ax]; const n = [0, 0, 0]; n[ax] = s; return [...p, ...n, c]; }); };
  const line = (a, b, w, c = 0, n = [0.58, 0.58, 0.58], r = 0.06) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); add(d * w, () => { const u = rnd(); return [a[0] + (b[0] - a[0]) * u + (rnd() - 0.5) * r, a[1] + (b[1] - a[1]) * u + (rnd() - 0.5) * r, a[2] + (b[2] - a[2]) * u + (rnd() - 0.5) * r, ...n, c]; }); };
  /** a box: its faces (skip: 'x-' …) with the courses of its stones, and its edges */
  const box = (x0, y0, z0, x1, y1, z1, w, { c = 0, e = 5, course = 0, skip = '', k: ck = 0.28 } = {}) => { const S = [[0, 1, '+x'], [0, -1, '-x'], [1, 1, '+y'], [1, -1, '-y'], [2, 1, '+z'], [2, -1, '-z']]; for (const [ax, s, k] of S) if (k !== '-y' && !skip.includes(k)) face(x0, y0, z0, x1, y1, z1, ax, s, w, c);
    const X = [x0, x1], Y = [y0, y1], Z = [z0, z1], dir = (i, j, k) => [i ? 0.6 : -0.6, j ? 0.5 : -0.2, k ? 0.6 : -0.6]; for (const j of [0, 1]) for (const k of [0, 1]) { line([x0, Y[j], Z[k]], [x1, Y[j], Z[k]], w * e, c, dir(1, j, k)); line([X[k], Y[j], z0], [X[k], Y[j], z1], w * e, c, dir(k, j, 1)); line([X[j], y0, Z[k]], [X[j], y1, Z[k]], w * e, c, dir(j, 1, k)); }
    if (course) for (let y = y0 + course; y < y1 - 0.2; y += course) for (const k of [0, 1]) { line([x0, y, Z[k]], [x1, y, Z[k]], w * e * ck, c, [0, 0, k ? 1 : -1]); line([X[k], y, z0], [X[k], y, z1], w * e * ck, c, [k ? 1 : -1, 0, 0]); } };
  /** a turned body: prof = [[y, r] …] */
  const turn = (x, y, z, prof, w, c = 0, sq = 0) => { for (let i = 0; i < prof.length - 1; i++) { const [a, r0] = prof[i], [b, r1] = prof[i + 1], h = Math.hypot(b - a, r1 - r0); add(Math.PI * (r0 + r1) * h * w, () => { const u = rnd(), th = rnd() * 6.2832, r = r0 + (r1 - r0) * u, f = sq ? 1 + 0.05 * Math.cos(th * sq) : 1, nr = (b - a) / (h || 1), ny = -(r1 - r0) / (h || 1); return [x + Math.cos(th) * r * f, y + a + (b - a) * u, z + Math.sin(th) * r * f, Math.cos(th) * nr, ny, Math.sin(th) * nr, c]; }); } };
  const ring = (x, y, z, r, w, c = 1) => add(6.2832 * r * w, () => { const th = rnd() * 6.2832; return [x + Math.cos(th) * r, y + (rnd() - 0.5) * 0.08, z + Math.sin(th) * r, Math.cos(th), 0.3, Math.sin(th), c]; });
  const ball = (x, y, z, r, w, c = 1, k = [1, 1, 1]) => add(12.566 * r * r * w, () => { const th = rnd() * 6.2832, v = rnd() * 2 - 1, s = Math.sqrt(1 - v * v); return [x + Math.cos(th) * s * r * k[0], y + v * r * k[1], z + Math.sin(th) * s * r * k[2], Math.cos(th) * s, v, Math.sin(th) * s, c]; });
  const make = (n) => { const cum = []; let S = 0; for (const [w] of L) cum.push(S += w); const out = new Float32Array(n * 7); for (let i = 0; i < n; i++) { const r = rnd() * S; let lo = 0, hi = L.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < r) lo = m + 1; else hi = m; } out.set(L[lo][1](), i * 7); } return out; };
  return { rnd, add, face, line, box, turn, ring, ball, make };
}

export function rishon(n) {
  const G = points(480), { box, line, turn, ring, ball, face } = G, F = 18, W = 4.2;
  // the House and its porch; the great door stands open and its inside is gold
  box(-144, F, -14, -74, F + 30, 14, W * 1.9, { course: 2.5, skip: '+x', e: 1.5, k: 0.6 }); box(-74, F, -14, -62, F + 34, 14, W * 2.1, { course: 2.5, skip: '+x-x', e: 1.5, k: 0.6 });
  for (const s of [-1, 1]) { const z0 = s > 0 ? 6 : -14, z1 = s > 0 ? 14 : -6; face(-62, F, z0, -62, F + 34, z1, 0, 1, W * 2.8); for (let y = F + 2.5; y < F + 34; y += 2.5) line([-62, y, z0], [-62, y, z1], 11, 0, [1, 0, 0]); line([-62, F, s * 6], [-62, F + 21, s * 6], 34, 1, [1, 0, 0]); line([-62, F, s * 14], [-62, F + 34, s * 14], 22, 0, [0.7, 0, s * 0.7]); }
  face(-62, F + 21, -6, -62, F + 34, 6, 0, 1, W * 2.8); line([-62, F + 21, -6], [-62, F + 21, 6], 34, 1, [1, 0, 0]); line([-62, F + 34, -14], [-62, F + 34, 14], 34, 1, [1, 0.4, 0]);
  face(-76, F, -6, -75, F + 20, 6, 0, 1, 4, 1); for (const y of [F + 5, F + 10, F + 15]) line([-75, y, -6], [-75, y, 6], 30, 1, [1, 0, 0]); line([-75, F, 0], [-75, F + 20, 0], 40, 1, [1, 0, 0]);
  for (const x of [-144, -74]) for (let z = -13; z <= 13; z += 2) line([x, F + 30, z], [x, F + 31.6, z], 12, 0); for (let x = -142; x < -74; x += 2) for (const s of [-14, 14]) line([x, F + 30, s], [x, F + 31.6, s], 12, 0, [0, 0.3, Math.sign(s)]);
  // the side chambers: three storeys, each a cubit wider than the one under it
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const z0 = 14, z1 = 20 + k * 0.8, y = F + k * 5; box(-150, y, s > 0 ? z0 : -z1, -78, y + 5, s > 0 ? z1 : -z0, W * 0.8, { skip: s > 0 ? '-z' : '+z' }); for (let x = -147; x < -80; x += 6) { line([x, y + 1.6, s * z1], [x, y + 3.6, s * z1], 26, 1, [0, 0, s]); } }
  for (const s of [-1, 1]) for (let x = -138; x < -80; x += 8) for (const d of [-0.7, 0, 0.7]) line([x + d, F + 19, s * 14.05], [x + d, F + 26, s * 14.05], 26, 1, [0, 0, s]);
  // Jachin and Boaz
  for (const s of [-1, 1]) { const x = -55, z = s * 8; turn(x, F, z, [[0, 2.6], [0.8, 2.6], [0.8, 1.95], [18, 1.9]], 11, 2, 12); turn(x, F + 18, z, [[0, 1.9], [0.8, 2.7], [2.2, 3], [3, 2.6], [3.8, 2.5], [5, 3.5]], 13, 1, 8); for (const y of [18.7, 20.9]) { ring(x, F + y, z, 3.05, 20); for (let i = 0; i < 25; i++) { const th = (i / 25) * 6.2832; ball(x + Math.cos(th) * 3.15, F + y - 0.35, z + Math.sin(th) * 3.15, 0.24, 60, 1); } } }
  // the court: the altar, the sea on its oxen, the lavers, three courses of hewn stone and a row of cedar
  box(-38, 16, -10, -18, 26, 10, 3, { c: 2, course: 0 }); for (let i = 0; i < 9; i++) line([-18 + i * 2.4, 25 - i, -5], [-18 + i * 2.4, 25 - i, 5], 20, 2, [0.7, 0.7, 0]); ball(-28, 27.4, 0, 3.4, 9, 3, [1.4, 0.7, 1.4]);
  turn(-46, 20, 34, [[0, 3.4], [1.2, 4.6], [4.4, 5], [5, 5.5]], 9, 2, 0); ring(-46, 25, 34, 5.5, 26); ring(-46, 22.6, 34, 5, 14); for (let i = 0; i < 12; i++) { const th = (Math.floor(i / 3) * Math.PI) / 2 + ((i % 3) - 1) * 0.42; ball(-46 + Math.cos(th) * 4.6, 18.2, 34 + Math.sin(th) * 4.6, 1.15, 9, 2, [1.1, 0.9, 1.1]); ball(-46 + Math.cos(th) * 6.4, 19.2, 34 + Math.sin(th) * 6.4, 0.6, 16, 2); }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = -132 + i * 13, z = s * 31; turn(x, 19, z, [[0, 1.2], [1.4, 1.9], [2, 2.1]], 9, 2); box(x - 1.8, 16, z - 1.8, x + 1.8, 19, z + 1.8, 4, { c: 2, e: 6 }); }
  for (const [x0, z0, x1, z1] of [[-172, -62, 18, -59], [-172, 59, 18, 62], [-172, -59, -169, 59], [15, -59, 18, -9], [15, 9, 18, 59]]) box(x0, 16, z0, x1, 21, z1, 1.5, { course: 1.6, e: 6 });
  face(-172, 16, -62, 18, 16, 62, 1, 1, 0.8); for (let x = -160; x < 18; x += 8) line([x, 16, -59], [x, 16, 59], 1.1, 0, [0, 1, 0]); for (let z = -56; z < 59; z += 8) line([-169, 16, z], [15, 16, z], 1.1, 0, [0, 1, 0]);
  return G.make(n);
}

/** x is from the river's own middle; class: 0 a light on the bank, 1 water, 2 willow, 3 harp, 4 grass. The first `people` points are the lights */
export const WILLOWS = [[-19, 30, 1], [-20, -24, 0.9], [-19, 78, 1.1], [-21, 122, 0.9], [-20, -72, 1.05], [21, 8, 1.05], [23, 58, 0.95], [22, -44, 1.1], [24, 104, 1], [22, -110, 1]];
export function bavel(n, people) {
  const G = points(137), { rnd, add, line, make } = G;
  add(30, () => { const z = -420 + 640 * rnd(), x = -15 + 30 * rnd(); return [x, 0, z, 0, 1, 0, 1]; });
  add(4, () => { const s = rnd() < 0.5 ? -1 : 1, x = s * (15 + Math.pow(rnd(), 2) * 90), z = -300 + 460 * rnd(); return [x, 0.4 + rnd() * 1.2, z, 0, 1, 0, 4]; });
  for (const [x, z, k] of WILLOWS) { const H = 11 * k, lean = x < 0 ? 2.6 : -2.6;
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.2832; line([x + Math.cos(a) * 0.7, 0, z + Math.sin(a) * 0.7], [x + lean * 0.5 + Math.cos(a) * 0.4, H * 0.62, z + Math.sin(a) * 0.4], 0.055, 2, [Math.cos(a), 0, Math.sin(a)], 0.5); line([x + lean * 0.5, H * 0.6, z], [x + lean * 0.6 + Math.cos(a) * 3.4 * k, H * 0.98, z + Math.sin(a) * 3.4 * k], 0.04, 2, [Math.cos(a), 0.4, Math.sin(a)], 0.35); }
    const S = []; for (let i = 0; i < 90; i++) { const a = rnd() * 6.2832, r = Math.sqrt(rnd()) * 6.2 * k; S.push([x + lean * 0.6 + Math.cos(a) * r, H * (1.06 - 0.3 * (r / (6.2 * k)) ** 2), z + Math.sin(a) * r, H * (0.45 + 0.42 * rnd()), Math.cos(a), Math.sin(a)]); }
    add(5.2, () => { const q = S[Math.floor(rnd() * S.length)], u = Math.pow(rnd(), 0.8); return [q[0] + q[4] * u * 0.9 + (rnd() - 0.5) * 0.22, q[1] - q[3] * u, q[2] + q[5] * u * 0.9 + (rnd() - 0.5) * 0.22, q[4] * 0.8, 0.4, q[5] * 0.8, 2]; }); }
  // the harps: two arms, a yoke, a sound-box and eight strings, hung from a branch
  for (const [x, y, z, a] of [[-14.8, 5.7, 27.4, 0.5], [-15.4, 5.3, 33.4, -0.6], [-16.6, 5.7, -21.6, 0.4], [-14.9, 5.5, 75, 0.7], [-15.8, 6, 81, -0.3], [17.4, 5.8, 11, 2.6], [-15.8, 5.7, -69.6, 0.6]]) { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + u * c * 1.5, y - 1 + v * 1.5, z + u * s * 1.5], N = [-s, 0.2, c], C = []; for (let i = 0; i <= 10; i++) { const u = i / 10; C.push([0.62 + 0.42 * Math.sin(u * 2.6), u * 2.1]); }
    for (const q of [-1, 1]) for (let i = 0; i < 10; i++) line(P(q * C[i][0], C[i][1]), P(q * C[i + 1][0], C[i + 1][1]), 0.32, 3, N, 0.09); line(P(-1, 1.95), P(1, 1.95), 0.34, 3, N, 0.1); for (const v of [0, 0.18, 0.36, 0.54]) line(P(-0.7, v), P(0.7, v), 0.2, 3, N, 0.08); for (let i = 0; i < 8; i++) line(P(-0.5 + i / 7, 0.5), P(-0.62 + (i * 1.24) / 7, 1.95), 0.11, 3, N, 0.012); line(P(0, 1.95), P(0, 3.5), 0.022, 2, N, 0.03); }
  const out = new Float32Array(n * 7), rest = make(n - people); out.set(rest, people * 7);
  for (let i = 0; i < people; i++) { const s = i % 5 < 2 ? -1 : 1, d = Math.pow(rnd(), 1.7) * 900, x = s < 0 ? -26 - d * 0.5 : 28 + d, z = -520 + 760 * rnd(); out.set([x, 1.2 + rnd() * 0.6, z, 0, 1, 0, 0], i * 7); }
  return out;
}
