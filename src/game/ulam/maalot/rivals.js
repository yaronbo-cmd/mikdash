/* ── u153 ── maalot/rivals.js — the computer priests of "מרוץ המעלות" (spec gal-4 §3.5, §10.2). Three types, all deterministic:
 *   A  האוסף (a basket)  collects up to 14 (or what its stair still needs), then goes to the nearest stair
 *   S  הקצר  (an arrow)  collects 10 and always tries a shortcut first (the gate, the plank bridge, the hanging box), paying stones
 *   G  השומר (a shield)  collects 8 and builds; a step of his that was taken he takes back when he climbs past it (once a step;
 *                        the toll itself is in model.js)
 * The numbers above are the types' own; a level may set each rival's threshold (levels.js CAL → L.rp, profOf), never its kind.
 * Each is a state machine `collect → go → climb → down` with its goal chosen by distance and its way found by A* on a 0.5-unit grid
 * of the floor (8 neighbours, no corner cutting, ties: f, then h, then the order the cells were opened). Line of sight cuts the
 * path short (a straight walk where nothing is in the way). The player's bot (bot.js) runs the same machine with its own
 * thresholds and noise. No Math.random: the bot's noise comes in as `prof.R` (rng(seed)).
 *   think(W, p)               a rival's wanted direction this step (radians) or null (stand)
 *   brain(W, p, m, prof)      the machine itself, with its memory m
 *   linkCost(W, p, ln, prof) · needOf(W, p, ln) · astar(grid, …) · gridOf(W, k) */
import { stepRule, stepIdx, stepsLike, onFloor, V, WID, R_WALK, CAP, BOX_COST, GATE_COST, LADDER_T, BOX_T, blockedFloor } from './model.js';

export const TYPES = {
  A: { thr: 14, gate: false, box: false, short: 1, literal: true, nearest: true, he: 'האוסף', sym: 'basket' },
  S: { thr: 10, gate: true, box: true, short: 0.55, literal: true, he: 'הקצר', sym: 'arrow' },
  G: { thr: 8, gate: false, box: false, short: 1, literal: true, nearest: true, he: 'השומר', sym: 'shield' },
};
/** rival i's profile in level L: its type, with the level's calibrated overrides (L.rp[i]: thr …) laid over it */
export function profOf(L, i, kind) {
  const o = (L && L.rp && L.rp[i]) || {};
  return { ...(TYPES[kind] || TYPES.A), ...o };
}
export const T_STONE = 1.2;     // seconds a stone is worth when a route is priced
const CELL = 0.5, hyp = Math.hypot;

export function think(W, p) {
  if (p.kind === 'X') return p.dir;   // a puppet (tests and tools steer it by hand)
  if (!p.prof) p.prof = profOf(W.L, p.id - 1, p.kind);
  return brain(W, p, p.ai, p.prof);
}

/* ── the floor grid (a cache on the world; it never changes during a level) ── */
export function gridOf(W, k) {
  W._grid = W._grid || [];
  if (W._grid[k]) return W._grid[k];
  const fl = W.floors[k], cols = Math.round(WID / CELL), rows = Math.ceil(fl.h / CELL);
  const block = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = (c + 0.5) * CELL, y = fl.top + (r + 0.5) * CELL;
    block[r * cols + c] = x < R_WALK || x > WID - R_WALK || y > fl.bot - R_WALK || blockedFloor(fl, x, y, R_WALK + 0.05) ? 1 : 0;
  }
  return (W._grid[k] = { k, fl, cols, rows, block });
}
const cellOf = (G, x, y) => [Math.max(0, Math.min(G.cols - 1, Math.floor(x / CELL))), Math.max(0, Math.min(G.rows - 1, Math.floor((y - G.fl.top) / CELL)))];
const NB = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];

/** A* from cell (sc, sr) to (gc, gr) → [[x, y]…] (cell centres, the start left out) or null */
export function astar(G, sc, sr, gc, gr, cap = 6000) {
  const { cols, rows, block } = G, N = cols * rows, start = sr * cols + sc;
  let goal = gr * cols + gc;
  if (block[goal]) {   // the goal in a wall: the nearest free cell (ring by ring, fixed order)
    let best = -1;
    for (let rad = 1; rad < 12 && best < 0; rad++) for (let dr = -rad; dr <= rad && best < 0; dr++) for (let dc = -rad; dc <= rad; dc++) {
      const c = gc + dc, r = gr + dr; if (c < 0 || r < 0 || c >= cols || r >= rows || block[r * cols + c]) continue; best = r * cols + c; break;
    }
    if (best < 0) return null; goal = best; gc = goal % cols; gr = (goal / cols) | 0;
  }
  const g = new Float64Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
  const H = (i) => { const dx = Math.abs((i % cols) - gc), dy = Math.abs(((i / cols) | 0) - gr); return Math.max(dx, dy) + 0.41421356 * Math.min(dx, dy); };
  const heap = []; let seq = 0;
  const less = (a, b) => (a[0] !== b[0] ? a[0] < b[0] : a[1] !== b[1] ? a[1] < b[1] : a[2] < b[2]);
  const push = (e) => { heap.push(e); let i = heap.length - 1; while (i > 0) { const pa = (i - 1) >> 1; if (!less(heap[i], heap[pa])) break; [heap[i], heap[pa]] = [heap[pa], heap[i]]; i = pa; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && less(heap[l], heap[m])) m = l; if (r < heap.length && less(heap[r], heap[m])) m = r; if (m === i) break; [heap[i], heap[m]] = [heap[m], heap[i]]; i = m; } } return top; };
  g[start] = 0; push([H(start), H(start), seq++, start]);
  let n = 0;
  while (heap.length && n < cap) {
    const [, , , cur] = pop();
    if (closed[cur]) continue;
    closed[cur] = 1; n++;
    if (cur === goal) break;
    const cc = cur % cols, cr = (cur / cols) | 0;
    for (const [dc, dr] of NB) {
      const c = cc + dc, r = cr + dr;
      if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
      const ni = r * cols + c;
      if (block[ni] || closed[ni]) continue;
      if (dc && dr && (block[cr * cols + c] || block[r * cols + cc])) continue;   // no corner cutting
      const ng = g[cur] + (dc && dr ? 1.41421356 : 1);
      if (ng < g[ni] - 1e-12) { g[ni] = ng; from[ni] = cur; const h = H(ni); push([ng + h, h, seq++, ni]); }
    }
  }
  if (from[goal] < 0 && goal !== start) return null;
  const out = [];
  for (let i = goal; i !== start && i >= 0; i = from[i]) out.push([((i % cols) + 0.5) * CELL, G.fl.top + (((i / cols) | 0) + 0.5) * CELL]);
  return out.reverse();
}
/** a straight walk from a to b on floor fl touches no wall */
export function sight(fl, x0, y0, x1, y1) {
  const d = hyp(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 0.25));
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
    if (blockedFloor(fl, x, y, R_WALK + 0.02) || x < R_WALK || x > WID - R_WALK || y > fl.bot - R_WALK) return false;
  }
  return true;
}
/** the direction toward (tx, ty) on floor k: straight when in sight, else along an A* path (kept 40 steps, or until the goal moves) */
export function nav(W, p, m, k, tx, ty) {
  const fl = W.floors[k];
  if (sight(fl, p.x, p.y, tx, ty)) { m.path = null; return Math.atan2(ty - p.y, tx - p.x); }
  const key = `${k}:${Math.round(tx * 2)}:${Math.round(ty * 2)}`;
  if (!m.path || m.pkey !== key || W.step - m.pt > 40) {
    const G = gridOf(W, k), [sc, sr] = cellOf(G, p.x, p.y), [gc, gr] = cellOf(G, tx, ty);
    m.path = astar(G, sc, sr, gc, gr) || []; m.pkey = key; m.pt = W.step;
  }
  const P = m.path;
  while (P.length && hyp(P[0][0] - p.x, P[0][1] - p.y) < 0.3) P.shift();
  if (!P.length) return Math.atan2(ty - p.y, tx - p.x);
  let pick = 0;
  for (let i = Math.min(P.length - 1, 10); i > 0; i--) if (sight(fl, p.x, p.y, P[i][0], P[i][1])) { pick = i; break; }
  return Math.atan2(P[pick][1] - p.y, P[pick][0] - p.x);
}

/* ── pricing a link ── */
/** the stones priest p still needs to get up link ln (Infinity: a rival stands above one of its steps) */
export function needOf(W, p, ln) {
  if (stepsLike(ln)) {
    let n = 0;
    const from = Math.max(0, stepIdx(ln, p.y) + 1);
    for (let i = from; i < ln.n; i++) { const r = stepRule(W, p, ln, i).r; if (r === 'lock') return Infinity; if (r !== 'own') n++; }
    return n;
  }
  if (ln.kind === 'gate') return ln.gate.open ? 0 : GATE_COST - ln.gate.paid;
  if (ln.kind === 'box') return BOX_COST;
  return 0;
}
export const entryOf = (ln) => ({ x: ln.x, y: ln.yBot + (ln.kind === 'ladder' || ln.kind === 'box' ? 0.6 : 0.5) });
/** seconds: the walk to the entry, the stones still needed, the ride or the climb; Infinity when the type will not take it */
export function linkCost(W, p, ln, prof, m) {
  if (m && m.ban && (m.ban[ln.id] || 0) > W.step) return Infinity;
  if (ln.kind === 'gate' && !ln.gate.open && !prof.gate) return Infinity;
  if (ln.kind === 'box' && !prof.box) return Infinity;
  const need = needOf(W, p, ln);
  if (!Number.isFinite(need)) return Infinity;
  const v = V * p.v, e = entryOf(ln);
  if (prof.nearest) {   // the nearest stair; one another priest has started is worth 4 s less (they keep to their own)
    let t = hyp(p.x - e.x, p.y - e.y) / v + (ln.kind === 'ladder' && ln.occ >= 0 ? 1.5 : 0);
    if (ln.own && ln.own.some((o) => o >= 0 && o !== p.id)) t += 4;
    return t;
  }
  let t = hyp(p.x - e.x, p.y - e.y) / v + Math.max(0, need - (ln.kind === 'box' || ln.kind === 'gate' ? p.stack : 0)) * T_STONE;
  if (ln.kind === 'ladder') t += LADDER_T / 60 + (ln.occ >= 0 ? 1.5 : 0);
  else if (ln.kind === 'box') t += BOX_T / 60;
  else t += (ln.yBot - ln.yTop) / v;
  if (ln.kind === 'gate' || ln.kind === 'plank' || ln.kind === 'box') t *= prof.short;
  // the others heading for it or on it (a crowd on a stair is a fight)
  for (const q of W.ps) if (q !== p && !q.fin && q.ai && q.ai.link === ln.id && q.ai.k === ln.k) t += 0.8;
  return t;
}
function chooseLink(W, p, m, prof, k) {
  let best = null, bc = Infinity, second = null, sc = Infinity;
  for (const ln of W.links) {
    if (ln.k !== k) continue;
    const c = linkCost(W, p, ln, prof, m);
    if (c < bc - 1e-9) { second = best; sc = bc; best = ln; bc = c; } else if (c < sc - 1e-9) { second = ln; sc = c; }
  }
  if (prof.R && prof.badRoute && second && Number.isFinite(sc) && prof.R() < prof.badRoute) best = second;
  if (!best) best = W.links.find((l) => l.k === k && l.kind === 'ladder') || W.links.find((l) => l.k === k && stepsLike(l)) || null;
  return best;
}

/* ── the machine ── */
/** the link whose corridor holds p above its foot (p is on the stairs themselves) */
function onLink(W, p) {
  for (const ln of W.links) {
    if (ln.kind === 'ladder' || ln.kind === 'box') continue;
    if (p.y < ln.yBot && p.y >= ln.yTop - 0.01 && Math.abs(p.x - ln.x) <= ln.w / 2) return ln;
  }
  return null;
}
const UP = -Math.PI / 2, DOWN = Math.PI / 2;
const steerX = (p, x, base) => { const c = Math.max(-0.6, Math.min(0.6, (x - p.x) * 0.8)); return base < 0 ? base + c : base - c; };

export function brain(W, p, m, prof) {
  if (!m.st) { m.st = 'collect'; m.k = -1; m.ban = {}; m.tgt = null; m.tt = 0; m.lx = p.x; m.ly = p.y; m.lt = W.step; m.stall = 0; }
  // no progress for 1.5 s: the target was bad (a wall, a crowd): drop it
  if (W.step - m.lt >= 90) {
    const d = hyp(p.x - m.lx, p.y - m.ly);
    if (d < 0.4 && m.st !== 'wait') { m.stall++; if (m.st === 'go' || m.st === 'climb') { if (m.link != null) m.ban[m.link] = W.step + 360; m.st = 'collect'; m.link = null; } if (m.tgt) { m.skip = m.tgt; m.tgt = null; } m.path = null; }
    m.lx = p.x; m.ly = p.y; m.lt = W.step;
  }
  const cl = onLink(W, p);
  if (cl) {
    if (m.st === 'climb' && m.link === cl.id) {
      if (stepsLike(cl)) {
        const i = stepIdx(cl, p.y), nx = i + 1;
        if (nx < cl.n) {
          const r = stepRule(W, p, cl, nx), dist = p.y - (cl.yBot - nx * cl.len);
          if (!r.ok && dist < 0.3) {
            if (r.r === 'lock') m.ban[cl.id] = W.step + 600;
            m.st = 'down';
          }
        }
      }
      if (m.st === 'climb') return steerX(p, cl.x, UP);
    }
    if (m.st !== 'climb') m.st = 'down';
    else m.st = 'down';
    return steerX(p, cl.x, DOWN);
  }
  const k = onFloor(W, p);
  if (k < 0) { // between a corridor's foot and the floor proper: step down onto the floor (or up to the landing)
    return p.y < W.land.y + W.land.h + 1 ? UP : DOWN;
  }
  if (k !== m.k) { m.k = k; m.st = 'collect'; m.link = null; m.tgt = null; m.path = null; m.thr = null; }
  if (m.st === 'down') { m.st = 'collect'; m.link = null; m.thr = null; }
  const fl = W.floors[k];
  // the link to take: chosen when collecting starts, re-checked while collecting and going (a lock, a ban)
  if (m.link == null || !Number.isFinite(linkCost(W, p, W.links[m.link], prof, m)) || (m.st === 'collect' && W.step % 30 === p.id)) {
    const ln = chooseLink(W, p, m, prof, k); m.link = ln ? ln.id : null;
  }
  const ln = m.link != null ? W.links[m.link] : null;
  if (!ln) return null;
  const need = needOf(W, p, ln);
  if (m.thr == null) m.thr = prof.R && prof.thrJit ? Math.max(3, prof.thr + Math.floor(prof.R() * (2 * prof.thrJit + 1)) - prof.thrJit) : prof.thr;
  // the rivals collect their threshold and then go (§3.5: "אוסף עד 14 ואז הולך"); the player's bot collects what its route still
  // needs, up to its threshold (§3.8: the route chosen by its computed cost)
  const want = prof.literal ? (need > 0 ? Math.min(CAP, m.thr) : 0) : Math.min(CAP, m.thr, need);
  if (m.st === 'collect') {
    if (p.stack >= want) { m.st = 'go'; m.path = null; }
    else {
      // the nearest stone of my colour on this floor (ties: the order of the stones)
      if (m.tgt && (!m.tgt.on || W.step - m.tt > 45)) m.tgt = null;
      if (!m.tgt) {
        let b = null, bd = Infinity, b2 = null, bd2 = Infinity;
        for (const s of W.stones) {
          if (!s.on || s.k !== k || s.col !== p.col || s === m.skip) continue;
          const d = hyp(s.x - p.x, s.y - p.y);
          if (d < bd - 1e-9) { b2 = b; bd2 = bd; b = s; bd = d; } else if (d < bd2 - 1e-9) { b2 = s; bd2 = d; }
        }
        if (prof.R && prof.pick2 && b2 && prof.R() < prof.pick2) b = b2;
        m.tgt = b; m.tt = W.step;
      }
      if (!m.tgt) {
        if (p.stack > 0) { m.st = 'go'; m.path = null; }
        else {
          // nothing to pick: wait by the nearest quarry of this floor
          let q = null, qd = Infinity;
          for (const Q of W.quarries) if (Q.k === k) { const d = hyp(Q.x - p.x, Q.y - p.y); if (d < qd) { qd = d; q = Q; } }
          if (!q || qd < 1.6) return null;
          return nav(W, p, m, k, q.x, q.y + 1.6);
        }
      } else return nav(W, p, m, k, m.tgt.x, m.tgt.y);
    }
  }
  const e = entryOf(ln);
  if (m.st === 'go') {
    if (ln.kind === 'box' && p.stack < BOX_COST) { m.st = 'collect'; return null; }
    if (ln.kind === 'gate' && !ln.gate.open && p.stack === 0) { m.st = 'collect'; return null; }
    if (hyp(p.x - e.x, p.y - e.y) < 0.45) m.st = 'climb';
    else return nav(W, p, m, k, e.x, e.y);
  }
  if (m.st === 'climb') {
    // still on the floor: walk up into the stairs (a ladder, the box and the gate act at the floor's top edge)
    if (hyp(p.x - e.x, p.y - e.y) > 1.6) { m.st = 'go'; return nav(W, p, m, k, e.x, e.y); }
    if (ln.kind === 'gate' && !ln.gate.open && p.stack === 0) { m.st = 'collect'; return null; }
    if (ln.kind === 'box' && p.stack < BOX_COST && ln.occ !== p.id) { m.st = 'collect'; return null; }
    if (stepsLike(ln) && p.y - fl.top < 0.9) {
      const r = stepRule(W, p, ln, 0);
      if (!r.ok) { if (r.r === 'lock') m.ban[ln.id] = W.step + 600; m.st = 'collect'; m.link = null; return null; }
    }
    return steerX(p, ln.x, UP);
  }
  return null;
}
