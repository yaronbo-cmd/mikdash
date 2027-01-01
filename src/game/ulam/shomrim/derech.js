/* ── shomrim/derech.js — the ways of the guards on foot: nobody walks through a wall, the House or the altar.
 *  A stretch between two posts goes round the court and the women's court, or in and out through their gates (the shortest of these).
 *  Pure: way(ax, ay, bx, by) → { pts: [[x, y], …], len } (world units, cached). */
export const COURT = { x0: 48, y0: 36, x1: 134, y1: 78 }, WCOURT = { x0: 134, y0: 40, x1: 164, y1: 74 };
/** the gates of the two courts: the only places where a wall is crossed */
export const DOORS = [[70, 36], [102, 36], [70, 78], [102, 78], [134, 57], [164, 57]];
/** what stands inside: the House (with the wide porch) and the altar with its ramp */
const SOLID = [[59, 49, 87, 65], [81, 45.5, 87.5, 68.5], [95, 50.5, 108, 63.5], [98.5, 62, 104.5, 70.5]];
const OUT = 3, IN = 2.2, DOOR_R = 2.6;
const HUBS = [
  ...DOORS,
  [COURT.x0 - OUT, COURT.y0 - OUT], [COURT.x1 + OUT, COURT.y0 - OUT], [COURT.x0 - OUT, COURT.y1 + OUT], [COURT.x1 + OUT, COURT.y1 + OUT],
  [WCOURT.x1 + OUT, WCOURT.y0 - OUT], [WCOURT.x1 + OUT, WCOURT.y1 + OUT],
  ...SOLID.flatMap(([a, b, c, d]) => [[a - IN, b - IN], [c + IN, b - IN], [a - IN, d + IN], [c + IN, d + IN]]),
];
const inR = (r, x, y) => x > r.x0 + 0.01 && x < r.x1 - 0.01 && y > r.y0 + 0.01 && y < r.y1 - 0.01;
const room = (x, y) => (inR(COURT, x, y) ? 1 : inR(WCOURT, x, y) ? 2 : 0);
const solid = (x, y) => SOLID.some(([a, b, c, d]) => x > a && x < c && y > b && y < d);
const atDoor = (x, y) => DOORS.some(([dx, dy]) => Math.hypot(dx - x, dy - y) <= DOOR_R);
/** may one walk straight from a to b */
export function free(ax, ay, bx, by) {
  const l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(l / 0.4));
  let was = null;
  for (let i = 0; i <= n; i++) {
    const x = ax + ((bx - ax) * i) / n, y = ay + ((by - ay) * i) / n;
    if (solid(x, y)) return false;
    const r = room(x, y);
    if (was !== null && r !== was && !atDoor(x, y)) return false;
    was = r;
  }
  return true;
}
let NET = null;
const net = () => NET || (NET = HUBS.map((a, i) => HUBS.map((b, j) => (i !== j && free(a[0], a[1], b[0], b[1]) ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0))));
const cache = new Map();
export function way(ax, ay, bx, by) {
  const k = [ax, ay, bx, by].map((v) => v.toFixed(1)).join(',');
  const had = cache.get(k); if (had) return had;
  let r;
  if (free(ax, ay, bx, by)) r = { pts: [[ax, ay], [bx, by]], len: Math.hypot(bx - ax, by - ay) };
  else {
    const N = net(), n = HUBS.length, dist = HUBS.map(([x, y]) => (free(ax, ay, x, y) ? Math.hypot(x - ax, y - ay) : Infinity)), prev = Array(n).fill(-1), done = Array(n).fill(false);
    let end = -1, best = Infinity;
    for (;;) {
      let u = -1; for (let i = 0; i < n; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
      if (u < 0 || dist[u] >= best) break;
      done[u] = true;
      const [ux, uy] = HUBS[u];
      if (free(ux, uy, bx, by)) { const d = dist[u] + Math.hypot(bx - ux, by - uy); if (d < best) { best = d; end = u; } }
      for (let v = 0; v < n; v++) if (N[u][v] && dist[u] + N[u][v] < dist[v]) { dist[v] = dist[u] + N[u][v]; prev[v] = u; }
    }
    if (end < 0) r = { pts: [[ax, ay], [bx, by]], len: Math.hypot(bx - ax, by - ay) };   // no way found (does not happen for the posts): straight
    else { const mid = []; for (let u = end; u >= 0; u = prev[u]) mid.unshift(HUBS[u]); r = { pts: [[ax, ay], ...mid, [bx, by]], len: best }; }
  }
  if (cache.size > 900) cache.clear();
  cache.set(k, r);
  return r;
}
/** the place at the share f (0…1) of a way: { x, y, an } */
export function along(w, f) {
  let d = Math.max(0, Math.min(1, f)) * w.len; const p = w.pts;
  for (let i = 1; i < p.length; i++) {
    const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], l = Math.hypot(dx, dy);
    if (d <= l || i === p.length - 1) { const q = l > 0 ? Math.min(1, d / l) : 0; return { x: p[i - 1][0] + dx * q, y: p[i - 1][1] + dy * q, an: Math.atan2(dy, dx) }; }
    d -= l;
  }
  return { x: p[0][0], y: p[0][1], an: 0 };
}
