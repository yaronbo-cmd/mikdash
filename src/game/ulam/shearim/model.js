/* ── u164 ── shearim/model.js — "שערי עולי הרגל" (copied from Mini Motorways), the pure engine. No DOM, no clock, no randomness in
 * outcomes: the arrivals of a level are a fixed seeded schedule, made once; the same lanes give the same day.
 *  · THE MOUNT (world units, 200 × 112, north up): the outer wall with its gates — חולדה מערב / מזרח (south) and קיפונוס (west) are
 *    the entries; טדי (north) and the eastern gate are drawn and closed. In the middle the inner block: the court (עזרה, west) and the
 *    women's court (east) with its three narrow gates (N, S, E), its four corner chambers (NW lepers, NE wood, SE nazirites, SW oil)
 *    and שער ניקנור (narrow, the steps) into the court.
 *  · THE LANES: a hidden net of points on the plaza (never drawn) and fixed points inside the women's court. The child pulls rope
 *    between neighbouring points; each stretch costs one rope piece; a tap on a stretch takes it back.
 *  · THE RULE (מידות ב, ב): on the plaza everyone walks to the RIGHT — around the inner block counter-clockwise as seen from above.
 *    A stretch walked against that turn is blocked to pilgrims (the stream pushes them back). Mourners (dark clothes) walk LEFT, so
 *    they need the opposite turn (in at one gate, out at the next gate to the left); when a pilgrim group meets a mourner group face to face on a stretch it bows (a meeting) — nobody
 *    stops. Stretches across the turn (towards / away from the block) are open both ways.
 *  · NARROW JUNCTIONS (the women's court gates and ניקנור): one group crosses at a time; when groups wait there in TWO streams at
 *    once (a stream = the stretch it comes from + the way it goes on), the crowd jams for JAM_T before one passes. Upgrades: wide steps (two at a time; a jam only
 *    from three streams) or a levite (one stream at a time, never a jam).
 *  · SOFT FAIL: a group that stands (no way / a queue) RING_T seconds is closed in by a crowd ring and goes home; three rings end
 *    the run. The grade is by the people who went up, as a share of everyone who came (levels.js GOAL_FR).
 *  · A DAY: dayT seconds; at its end the child picks one of two upgrades: 5 more rope pieces, or a junction (wide steps / a levite).
 */
import { LEVELS, levelOf, DEST_ORDER, GOAL_FR } from './levels.js';

export const W = 200, H = 112, DT = 1 / 30;
export const CFG = { speed: 11, cross: 0.75, jam: 3, ring: 24, dirK: 0.35, bowR: 2.6, spiralN: 3, spiralT: 3, ropesUp: 5 };
/** the inner block the stream turns around (the court + the women's court) */
export const BLOCK = { x0: 46, y0: 34, x1: 158, y1: 80 };
export const COURT = { x0: 46, y0: 36, x1: 116, y1: 78 };
export const WCOURT = { x0: 116, y0: 34, x1: 158, y1: 80 };
export const DEST_HE = { court: 'העזרה', oil: 'לשכת השמנים', nazir: 'לשכת הנזירים', wood: 'לשכת דיר העצים', leper: 'לשכת המצורעים' };
export const ITEM_DEST = { bikkurim: 'court', lamb: 'court', oil: 'oil', nazir: 'nazir', wood: 'wood', leper: 'leper' };

// ── the seeded generator (mulberry32) ──
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ── the points ── */
export const GATES = {
  cw: { x: 76, y: 106, he: 'שער חולדה המערבי', entry: true },
  ce: { x: 112, y: 106, he: 'שער חולדה המזרחי', entry: true },
  kp: { x: 6, y: 60, he: 'שער קיפונוס', entry: true },
  td: { x: 100, y: 6, he: 'שער טדי', entry: false },
  sh: { x: 194, y: 57, he: 'השער המזרחי', entry: false },
};
const INNER = {
  wn: { x: 137, y: 34, narrow: true, kind: 'wgate' }, ws: { x: 137, y: 80, narrow: true, kind: 'wgate' }, we: { x: 158, y: 57, narrow: true, kind: 'wgate' },
  wc: { x: 137, y: 57, kind: 'inner' }, nik: { x: 116, y: 57, narrow: true, kind: 'nik' },
  leper: { x: 124, y: 42, kind: 'dest', dest: 'leper' }, wood: { x: 150, y: 42, kind: 'dest', dest: 'wood' },
  nazir: { x: 150, y: 72, kind: 'dest', dest: 'nazir' }, oil: { x: 124, y: 72, kind: 'dest', dest: 'oil' },
  court: { x: 104, y: 57, kind: 'dest', dest: 'court' },
};
const INNER_LINKS = [['wn', 'wc'], ['ws', 'wc'], ['we', 'wc'], ['wn', 'leper'], ['wn', 'wood'], ['ws', 'oil'], ['ws', 'nazir'], ['we', 'wood'], ['we', 'nazir'],
  ['wc', 'leper'], ['wc', 'wood'], ['wc', 'nazir'], ['wc', 'oil'], ['wc', 'nik'], ['nik', 'court']];
export const NARROW = ['wn', 'ws', 'we', 'nik'];
/** the mourners walk LEFT: in at a gate, out at the next gate to the left (clockwise): חולדה מזרח → חולדה מערב → קיפונוס */
export const MOURN_FROM = ['ce', 'cw'], MOURN_EXIT = { ce: 'cw', cw: 'kp' };
export const XS = [16, 30, 44, 58, 72, 86, 100, 114, 128, 142, 156, 170, 184], YS = [16, 32, 48, 64, 80, 96];

/** the net: { nodes: { id: { id, x, y, kind, narrow?, dest?, entry? } }, cand: Map(key → [a, b, len]), nbr: { id: [ids] } } */
export function buildNet(open = ['cw', 'ce', 'kp']) {
  const nodes = {};
  for (const [id, g] of Object.entries(GATES)) nodes[id] = { id, x: g.x, y: g.y, kind: 'gate', entry: g.entry && open.includes(id), he: g.he };
  for (const x of XS) for (const y of YS) {
    if (x > 38 && x < 166 && y > 26 && y < 88) continue;   // the inner block and its margin
    if (x === 16 && y === 16) continue;   // the NW corner: the pause button's place (the ring cuts it on the diagonal)
    const id = `p${x}_${y}`; nodes[id] = { id, x, y, kind: 'plaza' };
  }
  for (const [id, n] of Object.entries(INNER)) nodes[id] = { id, ...n };
  const cand = new Map(), nbr = {};
  for (const id of Object.keys(nodes)) nbr[id] = [];
  const add = (a, b) => { const k = ekey(a, b); if (cand.has(k)) return; const A = nodes[a], B = nodes[b]; cand.set(k, [a, b, Math.hypot(A.x - B.x, A.y - B.y)]); nbr[a].push(b); nbr[b].push(a); };
  const ids = Object.keys(nodes), d = (a, b) => Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y);
  for (const a of ids) for (const b of ids) {
    if (a >= b) continue;
    const A = nodes[a], B = nodes[b];
    if (A.kind === 'plaza' && B.kind === 'plaza' && d(a, b) <= 22) add(a, b);
    else if ((A.kind === 'gate' && A.entry && B.kind === 'plaza') || (B.kind === 'gate' && B.entry && A.kind === 'plaza')) { if (d(a, b) <= 19.5) add(a, b); }
    else if ((A.kind === 'wgate' && B.kind === 'plaza') || (B.kind === 'wgate' && A.kind === 'plaza')) { if (d(a, b) <= 21) add(a, b); }
  }
  for (const [a, b] of INNER_LINKS) add(a, b);
  return { nodes, cand, nbr };
}
export const ekey = (a, b) => (a < b ? a + '|' + b : b + '|' + a);
const isInner = (n) => n.kind === 'inner' || n.kind === 'dest' || n.kind === 'nik' || (n.kind === 'wgate' && false);
/** the turn of walking a → b around the inner block: < 0 = to the right (counter-clockwise from above, y down), > 0 = to the left,
 *  ~0 = across (towards / away from the block); measured at the stretch's middle against the block's nearest point */
export function turnOf(net, a, b) {
  const A = net.nodes[a], B = net.nodes[b];
  if ((isInner(A) || A.kind === 'wgate') && (isInner(B) || B.kind === 'wgate')) return 0;   // inside the women's court: no turn rule
  const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
  const qx = Math.max(BLOCK.x0, Math.min(BLOCK.x1, mx)), qy = Math.max(BLOCK.y0, Math.min(BLOCK.y1, my));
  const ax = mx - qx, ay = my - qy, dx = B.x - A.x, dy = B.y - A.y, la = Math.hypot(ax, ay), ld = Math.hypot(dx, dy);
  if (la < 1e-6 || ld < 1e-6) return 0;
  return (ax * dy - ay * dx) / (la * ld);
}
export const pilgrimOK = (net, a, b) => turnOf(net, a, b) < CFG.dirK;
export const mournerOK = (net, a, b) => turnOf(net, a, b) > -CFG.dirK;

/** the whole run's arrivals, fixed by the level's seed: per day [{ t, gate, kind:'p'|'m', dest, item, size }] */
export function schedule(L) {
  const r = rng(L.seed), out = [];
  L.days.forEach((D, d) => {
    const last = d === L.days.length - 1, tail = last ? 18 : 6, span = L.dayT - 4 - tail, list = [];
    const act = DEST_ORDER.slice(0, Math.min(DEST_ORDER.length, L.dests + d));
    for (let i = 0; i < D.n; i++) {
      let f = (i + 0.15 + 0.7 * r()) / D.n;
      if (D.rush) f = f < 0.5 ? f * 0.8 : 0.4 + (f - 0.5) * 1.2;   // the festival: denser in the morning and again at midday
      const gate = L.gates[(i + Math.floor(r() * L.gates.length)) % L.gates.length];
      const fresh = d > 0 && r() < 0.35;
      const dest = fresh ? act[act.length - 1] : act[Math.floor(r() * act.length)];
      const item = dest === 'court' ? (r() < 0.5 ? 'bikkurim' : 'lamb') : dest;
      list.push({ t: +(4 + f * span).toFixed(2), gate, kind: 'p', dest, item, size: 3 + Math.floor(r() * 3) });
    }
    for (let j = 0; j < (D.m || 0); j++) {
      const f = (j + 0.3 + 0.4 * r()) / D.m;
      const from = MOURN_FROM.filter((x) => L.gates.includes(x) && L.gates.includes(MOURN_EXIT[x]));
      const gate = from[Math.floor(r() * from.length)];
      if (gate) list.push({ t: +(6 + f * (span - 6)).toFixed(2), gate, kind: 'm', dest: MOURN_EXIT[gate], item: 'mourn', size: 2 + Math.floor(r() * 2) });
    }
    list.sort((a, b) => a.t - b.t);
    out.push(list);
  });
  return out;
}
export function totalOf(L) { return schedule(L).flat().reduce((s, g) => s + g.size, 0); }
export function goalsOf(L) { const t = totalOf(L); return { total: t, ok: Math.ceil(t * GOAL_FR.ok), good: Math.ceil(t * GOAL_FR.good), perfect: Math.ceil(t * GOAL_FR.perfect) }; }
export const gradeOf = (up, g) => (up >= g.perfect ? 'perfect' : up >= g.good ? 'good' : up >= g.ok ? 'ok' : 'fail');

/**
 * makeShearim({ level }) → the model:
 *   link(a, b) → 'ok' | 'have' | 'none' | 'empty' (no rope left)  ·  cut(a, b) → bool  ·  step() (DT)  ·  drain() → events
 *   choose('ropes' | 'wide' | 'levite')  ·  place(nodeId) → bool (the junction upgrade's spot)  ·  grade()  ·  stats()
 */
export function makeShearim(o = {}) {
  const L = typeof o.level === 'object' && o.level ? o.level : levelOf(o.level || 1);
  const net = buildNet(L.gates), nodes = net.nodes, sched = schedule(L), goals = goalsOf(L);
  const built = new Set();
  const nar = {}; for (const id of NARROW) nar[id] = { id, q: [], jam: 0, jams: 0, up: null, last: null };
  const M = {
    L, net, nodes, built, nar, goals, sched,
    t: 0, day: 0, phase: 'play', over: false, reason: null, ropes: L.ropes, ropesMax: L.ropes,
    groups: [], up: 0, upGroups: 0, upDay: L.days.map(() => 0), rings: 0, ringMarks: [], meetings: 0, ver: 0,
    options: null, pending: null, spiralT: 0, spirals: 0, spiralDay: -1, nextId: 1, si: 0, ev: [], came: 0,
  };
  M.active = () => DEST_ORDER.slice(0, Math.min(DEST_ORDER.length, L.dests + M.day));
  const emit = (e) => M.ev.push(e);
  M.drain = () => { const e = M.ev; M.ev = []; return e; };
  // ── the lanes ──
  M.canLink = (a, b) => net.cand.has(ekey(a, b));
  /** the neighbouring points that lead from a to b when the finger ran past some of them: [b1, …, b] or null; it keeps to the
   *  stream's side where it can, goes through no gate of the Mount and no chamber, and never wanders much farther than the finger */
  M.bridge = (a, b) => {
    const D0 = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y), max = D0 * 1.7 + 26, dist = { [a]: 0 }, real = { [a]: 0 }, prev = {}, done = new Set(), open = [a];
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[bi]]) bi = i;
      const u = open.splice(bi, 1)[0]; if (done.has(u)) continue; done.add(u);
      if (u === b) { const out = []; for (let k = b; k !== a; k = prev[k]) out.unshift(k); return out; }
      if (u !== a && (nodes[u].kind === 'gate' || nodes[u].kind === 'dest')) continue;
      for (const v of net.nbr[u]) {
        if (done.has(v)) continue;
        const l = len(u, v), c = dist[u] + l * (pilgrimOK(net, u, v) ? 1 : 1.6) - (built.has(ekey(u, v)) ? l * 0.3 : 0);
        if (real[u] + l > max) continue;
        if (dist[v] == null || c < dist[v]) { dist[v] = c; real[v] = real[u] + l; prev[v] = u; open.push(v); }
      }
    }
    return null;
  };
  M.has = (a, b) => built.has(ekey(a, b));
  M.link = (a, b) => {
    const k = ekey(a, b);
    if (!net.cand.has(k)) return 'none';
    if (built.has(k)) return 'have';
    if (M.ropes <= 0) return 'empty';
    built.add(k); M.ropes--; M.ver++; emit({ k: 'link', a, b });
    return 'ok';
  };
  M.cut = (a, b) => {
    const k = ekey(a, b); if (!built.has(k)) return false;
    built.delete(k); M.ropes++; M.ver++; emit({ k: 'cut', a, b });
    return true;
  };
  /** the stream's direction on a built stretch: [from, to] for a turned stretch, null when across */
  M.streamOf = (a, b) => { const z = turnOf(net, a, b); return z <= -CFG.dirK ? [a, b] : z >= CFG.dirK ? [b, a] : null; };
  const len = (a, b) => net.cand.get(ekey(a, b))[2];
  const okFor = (g, a, b) => (g.kind === 'm' ? mournerOK(net, a, b) : pilgrimOK(net, a, b));
  const isTarget = (g, id) => (g.kind === 'm' ? id === g.dest : nodes[id].dest === g.dest);
  /** the cheapest next step for a group standing at g.at (Dijkstra over the built stretches it may walk) → node id | null */
  function route(g, ignoreDir) {
    const dist = { [g.at]: 0 }, first = {}, done = new Set();
    const open = [g.at];
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[bi]]) bi = i;
      const u = open.splice(bi, 1)[0];
      if (done.has(u)) continue; done.add(u);
      if (u !== g.at && isTarget(g, u)) return { next: first[u], cost: dist[u] };
      const nu = nodes[u];
      if (u !== g.at && (nu.kind === 'gate' || nu.kind === 'dest')) continue;   // a gate or another chamber is not a way through
      for (const v of net.nbr[u]) {
        if (!built.has(ekey(u, v)) || done.has(v)) continue;
        if (!ignoreDir && !okFor(g, u, v)) continue;
        if (g.kind === 'm' && nodes[v].kind !== 'plaza' && v !== g.dest) continue;   // the mourners keep to the plaza
        let c = dist[u] + len(u, v);
        if (g.kind === 'p' && nar[v]) c += 4 + 5 * nar[v].q.length + (nar[v].jam > 0 ? 6 : 0);
        if (dist[v] == null || c < dist[v]) { dist[v] = c; first[v] = u === g.at ? v : first[u]; open.push(v); }
      }
    }
    return null;
  }
  M.route = route;
  // ── the groups ──
  function spawn(s) {
    const gn = nodes[s.gate];
    const g = { id: M.nextId++, kind: s.kind, dest: s.dest, item: s.item, size: s.size, gate: s.gate, at: s.gate, from: null, to: null, s: 0, len: 0,
      state: 'stand', wait: 0, crossT: 0, bow: 0, met: new Set(), push: null, x: gn.x, y: gn.y, day: M.day, born: M.t };
    M.groups.push(g); M.came += g.size; emit({ k: 'come', id: g.id, gate: s.gate, kind: s.kind });
  }
  function walk(g, next) {
    g.from = g.at; g.to = next; g.at = null; g.s = 0; g.len = len(g.from, next); g.state = 'walk'; g.wait = 0; g.push = null;
  }
  function arrive(g) {
    const id = g.to; g.at = id; g.from = g.from; g.x = nodes[id].x; g.y = nodes[id].y;
    if (isTarget(g, id)) {
      g.state = 'done'; M.up += g.size; M.upGroups++; M.upDay[M.day] += g.size;
      emit({ k: 'up', id: g.id, at: id, size: g.size, kind: g.kind, item: g.item });
      return;
    }
    if (g.kind === 'p' && nar[id]) {
      // a stream = where the group comes from and where it goes on after the junction (people heading different ways jam a door)
      const r = route(g, false);
      g.state = 'queue'; nar[id].q.push({ g, from: g.from, s: g.from + '>' + (r ? r.next : '?') }); emit({ k: 'queue', id: g.id, at: id }); return;
    }
    g.state = 'stand';
    think(g);
  }
  function think(g) {
    const r = route(g, false);
    if (r) { walk(g, r.next); return; }
    const u = route(g, true);
    g.push = u ? [g.at, u.next] : null;   // a way exists, but against the stream: the crowd on that stretch pushes back
  }
  function serve(n, item) {
    n.q.splice(n.q.indexOf(item), 1);
    const g = item.g; g.state = 'cross'; g.crossT = CFG.cross * g.size; g.wait = 0; n.last = item.s;
    emit({ k: 'pass', at: n.id, id: g.id });
  }
  function ring(g) {
    g.state = 'gone';
    for (const n of Object.values(nar)) { const i = n.q.findIndex((x) => x.g === g); if (i >= 0) n.q.splice(i, 1); }
    M.rings++;
    const at = g.at || g.from;
    M.ringMarks.push({ x: g.x, y: g.y, at, size: g.size });
    emit({ k: 'ring', id: g.id, at, x: g.x, y: g.y, n: M.rings });
    if (M.rings >= 3) end('rings');
  }
  function end(why) { if (M.over) return; M.over = true; M.phase = 'over'; M.reason = why; emit({ k: 'over', why, up: M.up }); }
  M.step = () => {
    if (M.phase !== 'play') return;
    const dt = DT;
    M.t += dt;
    const today = sched[M.day];
    while (M.si < today.length && today[M.si].t <= M.t) spawn(today[M.si++]);
    // the groups
    for (const g of M.groups) {
      if (g.bow > 0) g.bow = Math.max(0, g.bow - dt);
      if (g.state === 'walk') {
        g.s += CFG.speed * dt;
        const A = nodes[g.from], B = nodes[g.to], f = Math.min(1, g.s / g.len);
        g.x = A.x + (B.x - A.x) * f; g.y = A.y + (B.y - A.y) * f;
        if (g.s >= g.len) arrive(g);
      } else if (g.state === 'cross') {
        g.crossT -= dt;
        if (g.crossT <= 0) { g.state = 'stand'; think(g); }
      } else if (g.state === 'stand') {
        think(g);
      }
      if (g.state === 'stand' || g.state === 'queue') { g.wait += dt; if (g.wait >= CFG.ring) ring(g); }
      if (M.over) break;
    }
    // the narrow junctions
    for (const n of Object.values(nar)) {
      n.q = n.q.filter((x) => x.g.state === 'queue');
      if (!n.q.length) { n.jam = 0; continue; }
      if (n.jam > 0) { n.jam -= dt; if (n.jam <= 0) { n.jam = 0; serve(n, n.q[0]); } continue; }
      const cap = n.up === 'wide' ? 2 : 1;
      const crossing = M.groups.filter((g) => g.state === 'cross' && g.at === n.id).length;
      if (crossing >= cap) continue;
      const streams = new Set(n.q.map((x) => x.s));
      if (n.up !== 'levite' && streams.size > cap) { n.jam = CFG.jam; n.jams++; emit({ k: 'jam', at: n.id }); continue; }
      let pick = n.q[0];
      if (n.up === 'levite' && streams.size > 1) pick = n.q.find((x) => x.s !== n.last) || pick;
      serve(n, pick);
    }
    // meetings: a mourner and a pilgrim group face to face on one stretch (nobody stops)
    for (const m of M.groups) {
      if (m.kind !== 'm' || m.state !== 'walk') continue;
      for (const p of M.groups) {
        if (p.kind !== 'p' || p.state !== 'walk' || p.from !== m.to || p.to !== m.from || m.met.has(p.id)) continue;
        if (Math.abs(m.s - (p.len - p.s)) < CFG.bowR) { m.met.add(p.id); p.bow = 1.4; M.meetings++; emit({ k: 'bow', p: p.id, m: m.id, x: (p.x + m.x) / 2, y: (p.y + m.y) / 2 }); }
      }
    }
    M.groups = M.groups.filter((g) => g.state !== 'done' && g.state !== 'gone');
    if (M.over) return;
    // the spiral: the whole Mount flowing — enough groups walking, nobody standing, no jam
    const walking = M.groups.filter((g) => g.kind === 'p' && g.state === 'walk').length;
    const stuck = M.groups.some((g) => g.state === 'stand' && g.wait > 1.5) || Object.values(nar).some((n) => n.jam > 0 || n.q.length > 1);
    if (walking >= CFG.spiralN && !stuck) { M.spiralT += dt; if (M.spiralT >= CFG.spiralT && M.spiralDay !== M.day) { M.spiralDay = M.day; M.spirals++; emit({ k: 'spiral' }); } }
    else M.spiralT = 0;
    // the day's end
    if (M.t >= L.dayT) {
      if (M.day < L.days.length - 1) {
        M.phase = 'choose';
        M.options = ['ropes', M.day % 2 === 0 ? 'wide' : 'levite'];
        emit({ k: 'dayEnd', day: M.day, up: M.upDay[M.day], options: M.options.slice() });
      } else end('done');
    }
  };
  function nextDay() {
    M.day++; M.t = 0; M.si = 0; M.phase = 'play'; M.options = null; M.pending = null; M.spiralT = 0;
    emit({ k: 'day', day: M.day, dest: M.active()[M.active().length - 1] });
  }
  M.choose = (k) => {
    if (M.phase !== 'choose' || !M.options || !M.options.includes(k)) return false;
    if (k === 'ropes') { M.ropes += CFG.ropesUp; M.ropesMax += CFG.ropesUp; emit({ k: 'ropes', n: CFG.ropesUp }); nextDay(); return true; }
    M.pending = k; M.phase = 'place'; emit({ k: 'placeAsk', up: k });
    return true;
  };
  M.placeable = () => (M.phase === 'place' ? NARROW.filter((id) => nar[id].up == null) : []);
  M.place = (id) => {
    if (M.phase !== 'place' || !nar[id] || nar[id].up != null) return false;
    nar[id].up = M.pending; emit({ k: 'placed', at: id, up: M.pending }); nextDay(); return true;
  };
  /** the fewest new rope pieces that would give group g a way (the robot, the tests, and a hint for a stuck child's eye):
   *  → [node ids from g's place to its target] | null. Built stretches cost almost nothing; the turn rule holds. */
  M.suggest = (g) => {
    const start = g.at || g.to; if (!start) return null;
    const dist = { [start]: 0 }, prev = {}, done = new Set(), open = [start];
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[bi]]) bi = i;
      const u = open.splice(bi, 1)[0];
      if (done.has(u)) continue; done.add(u);
      if (u !== start && isTarget(g, u)) { const p = [u]; while (prev[p[0]] != null) p.unshift(prev[p[0]]); return p; }
      const nu = nodes[u];
      if (u !== start && (nu.kind === 'gate' || nu.kind === 'dest')) continue;
      for (const v of net.nbr[u]) {
        if (done.has(v) || !okFor(g, u, v)) continue;
        if (g.kind === 'm' && nodes[v].kind !== 'plaza' && v !== g.dest) continue;
        if (nodes[v].kind === 'gate' && !(g.kind === 'm' && v === g.dest)) continue;
        const c = dist[u] + (built.has(ekey(u, v)) ? 0.01 : 1) * len(u, v) / 14;
        if (dist[v] == null || c < dist[v]) { dist[v] = c; prev[v] = u; open.push(v); }
      }
    }
    return null;
  };
  /** "סיים" from the pause card: the run ends now with what went up */
  M.finish = () => end('stop');
  M.grade = () => gradeOf(M.up, goals);
  M.stats = () => ({ up: M.up, groups: M.upGroups, rings: M.rings, meetings: M.meetings, day: M.day + 1, days: L.days.length, upDay: M.upDay.slice(), spirals: M.spirals, jams: NARROW.reduce((s, id) => s + nar[id].jams, 0), ropesLeft: M.ropes });
  return M;
}

/** a level's plan of lanes that a careful child might pull (the robot and the tests): lists of point ids, each a drag */
export const PLANS = {
  1: [['cw', 'p86_96', 'p100_96', 'p114_96', 'p128_96', 'ws', 'oil'], ['ws', 'nazir'], ['ws', 'wc', 'nik', 'court']],
};
export { LEVELS };
