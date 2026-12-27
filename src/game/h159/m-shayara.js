/* ── build 159 ── h159/m-shayara.js — שיירת עצי המערכה, layer 3 opened for the first time (spec §6.1 layer 3 "עוטף ירושלים"; wave 3
 * brainstorm 01 §י + round 2 §8; tools 9.0/9.2). Pure. A PLANNING PUZZLE (Railbound; Mini Motorways only an inspiration): the camera
 * leaves the court for the map of the roads to Jerusalem; the child is an Israelite with a donkey. Taanit 4:5 [ב]: the families brought
 * the wood on their fixed days ("זמן עצי כהנים והעם תשעה").
 * TWO CARAVANS from two villages, each on its own way to the mountain's gate. ONE NARROW PASS (a bridge or a gorge) that only one caravan
 * passes at a time, and ONE WAITING PLAZA beside it. PLAN FIRST: draw each caravan's road in segments (cells), and set a "חכה כאן" sign
 * on the plaza. Then "צאו": the caravans walk by themselves. Met in the pass: both stop, the donkeys bray, back to planning (no penalty,
 * no clock). Loaded donkeys are slow uphill (an uphill cell takes two beats). A GOOD SOLUTION: both arrive with no stop. A 40 SOLUTION:
 * also by the shortest roads. THE ROADS STAY on the map: the next visit a third village joins the existing network, then a second narrow
 * pass. DELIVERY: the wood is stacked in the wood chamber → tomorrow's pyre is good (link.etzim). */
export const SY = Object.freeze({ W: 10, H: 6, LEN: 3 });   // (rule 67 r1, ChatGPT: 12 × 8 was too small for a finger: 10 × 6, big cells)
const key = (c) => c[0] + ',' + c[1];
/** the map by level: rocks, uphill cells, narrow passes, the plaza(s), the villages and the gate */
export function mapFor(lv, n) {
  const rocks = new Set(), up = new Set();
  for (let y = 0; y < SY.H; y++) if (y !== 3) rocks.add(key([7, y]));            // the ridge: one gap at (7,3) = the narrow pass
  if (lv === 3) for (let y = 0; y < SY.H; y++) if (y !== 1 && y !== 5) rocks.add(key([3, y]));  // level C: a second ridge
  ['8,3', '8,2', '8,4'].forEach((k) => up.add(k));                                // the climb to the gate
  ['5,1', '2,4'].forEach((k) => up.add(k));
  const narrow = [[7, 3]]; if (lv === 3) narrow.push([3, 5]);
  const plaza = [[6, 2]]; if (lv === 3) plaza.push([2, 5]);
  const V = [{ id: 'a', name: 'ענתות', at: [0, 0] }, { id: 'b', name: 'בית לחם', at: [0, 5] }, { id: 'c', name: 'מצפה', at: [5, 0] }];
  const villages = lv === 1 ? V.slice(0, 2) : V;
  const order = n % 2 ? villages.slice().reverse() : villages;
  return { rocks, up, narrow, plaza, villages: order, gate: [9, 3] };
}
export const isNb = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
/** BFS shortest path length (cells, start and end included) */
export function shortest(map, from) {
  const seen = new Map([[key(from), 1]]), q = [from];
  while (q.length) {
    const c = q.shift(), d = seen.get(key(c));
    if (key(c) === key(map.gate)) return d;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = [c[0] + dx, c[1] + dy];
      if (nx[0] < 0 || nx[1] < 0 || nx[0] >= SY.W || nx[1] >= SY.H || map.rocks.has(key(nx)) || seen.has(key(nx))) continue;
      seen.set(key(nx), d + 1); q.push(nx);
    }
  }
  return Infinity;
}
/** run the plan: paths {id: [[x,y]…]}, waits Set of 'id@x,y'. Returns { ok, stuck: {cell, t} | null, arrive: {id: t}, log } */
export function simulate(map, paths, waits) {
  const narrowK = new Set(map.narrow.map(key));
  const C = map.villages.map((v) => ({ id: v.id, path: paths[v.id], i: 0, hold: 0, inNarrow: 0, done: false, t: 0 }));
  const busy = new Map();   // narrow key -> caravan id while inside (LEN beats)
  const log = [];          // the caravans' cell index at each beat (the act plays it back)
  for (let t = 1; t < 200; t++) {
    log.push(C.map((c) => c.i));
    for (const c of C) {
      if (c.done) continue;
      if (c.inNarrow) { c.inNarrow--; if (!c.inNarrow) busy.delete(key(c.path[c.i])); else continue; }
      if (c.hold) { c.hold--; continue; }
      const nxt = c.path[c.i + 1]; if (!nxt) { c.done = true; c.t = t; continue; }
      const here = key(c.path[c.i]);
      // a wait sign: hold while the next narrow cell ahead is busy or another caravan stands next to it
      if (waits.has(c.id + '@' + here)) {
        const nk = c.path.slice(c.i + 1).map(key).find((k) => narrowK.has(k));
        const near = (o) => o.path.slice(o.i, o.i + 3).some((q) => key(q) === nk) && !waits.has(o.id + '@' + key(o.path[o.i]));
        if (nk && (busy.has(nk) || C.some((o) => o !== c && !o.done && near(o)))) continue;
      }
      const nk = key(nxt);
      if (narrowK.has(nk)) {
        if (busy.has(nk)) { log.push(C.map((q) => q.i)); return { ok: false, stuck: { cell: nxt, t, ids: [busy.get(nk), c.id] }, log }; }
        busy.set(nk, c.id); c.i++; c.inNarrow = SY.LEN; continue;
      }
      c.i++; if (map.up.has(nk)) c.hold = 1;
      if (c.i === c.path.length - 1) { c.done = true; c.t = t; }
    }
    if (C.every((c) => c.done)) { log.push(C.map((c) => c.i)); return { ok: true, stuck: null, arrive: Object.fromEntries(C.map((c) => [c.id, c.t])), log }; }
  }
  return { ok: false, stuck: null, log };
}
export function makeShayara(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, map = mapFor(lv, n);
  const roads = new Set(o.roads || []);   // the network from earlier visits (cells), kept in the save
  const M = { lv, n, map, events: [], pts: 0, done: false, phase: 'plan', paths: {}, waits: new Set(), roads, tries: 0, stops: 0, max: o.scoreless ? 0 : 40 * 2 };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { if (o.scoreless) return; M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  M.villages = map.villages;
  map.villages.forEach((v) => { M.paths[v.id] = [v.at.slice()]; });
  M.free = (c) => c[0] >= 0 && c[1] >= 0 && c[0] < SY.W && c[1] < SY.H && !map.rocks.has(key(c));
  /** extend caravan id's road by one cell (drag along the map); dragging back onto the previous cell takes the last one off */
  M.draw = (id, c) => {
    if (M.phase !== 'plan') return null;
    const P = M.paths[id]; if (!P) return null;
    if (P.length > 1 && key(P[P.length - 2]) === key(c)) { const gone = P.pop(); M.waits.delete(id + '@' + key(gone)); emit({ k: 'unroad', id }); return 'back'; }
    const last = P[P.length - 1];
    if (key(last) === key(map.gate) || !isNb(last, c) || !M.free(c) || P.some((q) => key(q) === key(c))) return 'no';
    P.push(c.slice()); emit({ k: 'road', id, c, old: roads.has(key(c)) }); return key(c) === key(map.gate) ? 'gate' : 'ok';
  };
  M.clear = (id) => { if (M.phase !== 'plan') return; M.paths[id] = [M.paths[id][0]]; for (const w of [...M.waits]) if (w.startsWith(id + '@')) M.waits.delete(w); };
  /** the road is taken up from one of its own cells: what came after it goes */
  M.cut = (id, c) => { const P = M.paths[id], i = P ? P.findIndex((q) => key(q) === key(c)) : -1; if (M.phase !== 'plan' || i < 0) return false; for (const q of P.splice(i + 1)) M.waits.delete(id + '@' + key(q)); return true; };
  /** what will happen on these roads (the act plays it first, and only then the answer is given) */
  M.look = () => simulate(map, M.paths, M.waits);
  /** a "חכה כאן" sign on a plaza cell that is on caravan id's road */
  M.wait = (id, c) => {
    if (M.phase !== 'plan' || !map.plaza.some((p) => key(p) === key(c)) || !M.paths[id].some((q) => key(q) === key(c))) return 'no';
    const k = id + '@' + key(c);
    if (M.waits.has(k)) { M.waits.delete(k); emit({ k: 'unwait', id }); return 'off'; }
    M.waits.add(k); emit({ k: 'wait', id, c }); return 'on';
  };
  M.ready = () => map.villages.every((v) => { const P = M.paths[v.id]; return key(P[P.length - 1]) === key(map.gate); });
  /** "צאו" */
  M.go = () => {
    if (M.phase !== 'plan') return null;
    if (!M.ready()) { emit({ k: 'notReady' }); return 'notReady'; }
    M.tries++;
    const R = simulate(map, M.paths, M.waits); M.last = R;
    if (!R.ok) { M.stops++; emit({ k: 'stuck', ...(R.stuck || {}) }); return 'stuck'; }
    const len = map.villages.reduce((s, v) => s + M.paths[v.id].length, 0), best = map.villages.reduce((s, v) => s + shortest(map, v.at), 0);
    add(M.stops === 0 ? 40 : 20, 'arrive'); add(len <= best + 2 ? 40 : 20, 'short');   // the shortest roads that work (one side step to the plaza allowed)
    for (const v of map.villages) for (const c of M.paths[v.id]) roads.add(key(c));
    M.phase = 'done'; M.done = true; emit({ k: 'arrived', arrive: R.arrive, len, best }); emit({ k: 'done' }); return 'done';
  };
  M.result = () => { const share = M.max ? M.pts / M.max : 1; return { stars: share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max, dmg: { light: 0, medium: 0 }, out: { q: share, roads: [...roads] } }; };
  return M;
}
