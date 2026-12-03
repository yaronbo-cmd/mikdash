/* ── u142 ── chafira/model.js — "החפירה", the pure model (no DOM). Spec §6.1–6.3, §2.3 (the `sites` save fields).
 *
 * The grid: cols × rows, a cell is i = row * cols + col. A find is one or two shapes (the tiles: two 1×2 parts). Shapes:
 * a rect a×b lying (a wide) or standing (rotated 90° clockwise), the cup an L of 3 cells in its four rotations, no mirror.
 * Shapes never overlap and never touch each other, not even diagonally; never on a rock; never in the 3×3 of the first strike.
 *
 *   orients(find)                       → [{ w, h, rot, cells:[[r,c]…] }]
 *   generate(site, seed, first)         → { layout, k, strikes } | null   (tries seed, seed+1, … up to 500; placement from
 *                                          (seed+k, first); a board the logic solver cannot finish without a guess is rejected)
 *   numbers(site, layout)               → Int8Array: count of the 8 neighbours covering a find; −1 find cell, −2 rock
 *   solve(site, layout, firstIdx)       → { ok, strikes, info } (single-cell rule + subset rule, with the list's total as one more
 *                                          set, and the shape rule: a struck find cell shows which of the listed shapes it is)
 *   newState(site, runs) · needsPick(state) · beginEntry(state, site) · gradeOf(site, totalStrikes)
 *   createGame(site, state, { B })      → { strike(i), flag(i), layout, nums, isOpen(i), … }   (mutates `state`, plain JSON)
 *
 * state (G.ulam.sites[id]): { status:'new'|'active'|'done', seed, first:[row,col]|null, open:[i…], flags:[i…], totalStrikes,
 *   entryStrikes, runs, entry } — `entry` (1 while an entry is open: a pick was spent and its strikes are not used up) is the one
 *   field added to §2.3, so a quit in the middle of an entry keeps its remaining strikes and does not ask for a new pick.
 * ── /u142 ── */
import { FINDS } from './finds.js';

export const MAX_SEEDS = 500;

/* ── the random source: a fixed generator (mulberry32) seeded from (seed, first) ── */
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const mix = (a, b) => { let h = Math.imul((a | 0) ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul((b | 0) + 0x632BE5AB, 0xC2B2AE35); h ^= h >>> 15; h = Math.imul(h, 0x27D4EB2F); return (h ^ (h >>> 13)) >>> 0; };

/* ── shapes ── */
const rotCW = (cells) => { const H = Math.max(...cells.map(([r]) => r)) + 1; return cells.map(([r, c]) => [c, H - 1 - r]); };
const norm = (cells) => { const r0 = Math.min(...cells.map((x) => x[0])), c0 = Math.min(...cells.map((x) => x[1])); return cells.map(([r, c]) => [r - r0, c - c0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); };
const box = (cells) => ({ h: Math.max(...cells.map((x) => x[0])) + 1, w: Math.max(...cells.map((x) => x[1])) + 1 });
const ORI = new Map();
export function orients(findId) {
  if (ORI.has(findId)) return ORI.get(findId);
  const f = FINDS[findId], out = [];
  if (f.shape.kind === 'L3') {
    let cells = [[0, 0], [1, 0], [1, 1]];
    for (let rot = 0; rot < 4; rot++) { const n = norm(cells); out.push({ ...box(n), rot, cells: n }); cells = rotCW(cells); }
  } else {
    const { a, b } = f.shape, lying = [];
    for (let r = 0; r < b; r++) for (let c = 0; c < a; c++) lying.push([r, c]);
    out.push({ w: a, h: b, rot: 0, cells: lying });
    if (a !== b) { const n = norm(rotCW(lying)); out.push({ ...box(n), rot: 1, cells: n }); }
  }
  ORI.set(findId, out);
  return out;
}
export const cellsOfFind = (findId) => orients(findId)[0].cells.length;

/* ── the grid ── */
export const sizeOf = (site) => site.cols * site.rows;
export function neigh(site, i) {
  const C = site.cols, R = site.rows, r = (i / C) | 0, c = i % C, out = [];
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
    if (!dr && !dc) continue;
    const rr = r + dr, cc = c + dc;
    if (rr >= 0 && rr < R && cc >= 0 && cc < C) out.push(rr * C + cc);
  }
  return out;
}
export const rockSet = (site) => new Set((site.rocks || []).map(([r, c]) => r * site.cols + c));
export const legalFirsts = (site) => { const rk = rockSet(site), out = []; for (let i = 0; i < sizeOf(site); i++) if (!rk.has(i)) out.push(i); return out; };

/* place the site's shapes at random (rng), largest first in the site's order; null when one does not fit */
export function place(site, R, firstIdx) {
  const N = sizeOf(site), C = site.cols, rocks = rockSet(site);
  const forbid = new Uint8Array(N);
  for (const i of rocks) forbid[i] = 1;
  forbid[firstIdx] = 1; for (const j of neigh(site, firstIdx)) forbid[j] = 1;
  const order = site.shapes.map((s, k) => ({ s, k, n: cellsOfFind(s.find) })).sort((a, b) => b.n - a.n || a.k - b.k);
  const layout = new Array(site.shapes.length);
  for (const { s, k } of order) {
    const cand = [];
    for (const o of orients(s.find)) {
      for (let r = 0; r + o.h <= site.rows; r++) for (let c = 0; c + o.w <= C; c++) {
        let ok = true;
        for (const [dr, dc] of o.cells) if (forbid[(r + dr) * C + c + dc]) { ok = false; break; }
        if (ok) cand.push([o, r, c]);
      }
    }
    if (!cand.length) return null;
    const [o, r, c] = cand[Math.floor(R() * cand.length)];
    const cells = o.cells.map(([dr, dc]) => (r + dr) * C + c + dc);
    for (const i of cells) { forbid[i] = 1; for (const j of neigh(site, i)) if (!rocks.has(j)) forbid[j] = 1; }
    layout[k] = { find: s.find, part: s.part, r, c, w: o.w, h: o.h, rot: o.rot, cells };
  }
  return layout;
}

export function numbers(site, layout) {
  const N = sizeOf(site), nums = new Int8Array(N), find = new Uint8Array(N);
  for (const sh of layout) for (const i of sh.cells) find[i] = 1;
  const rocks = rockSet(site);
  for (let i = 0; i < N; i++) {
    if (rocks.has(i)) { nums[i] = -2; continue; }
    if (find[i]) { nums[i] = -1; continue; }
    let n = 0; for (const j of neigh(site, i)) n += find[j];
    nums[i] = n;
  }
  return nums;
}
/* the free cascade: open i, and from every 0 open its neighbours (rocks and find cells are never opened by a cascade) */
export function cascade(site, nums, isOpen, setOpen, i) {
  const out = [], stack = [i], seen = new Set([i]);
  while (stack.length) {
    const k = stack.pop();
    if (nums[k] < 0 && k !== i) continue;
    if (nums[k] === -2) continue;
    if (!isOpen(k)) { setOpen(k); out.push(k); }
    if (nums[k] === 0) for (const j of neigh(site, k)) if (!seen.has(j) && nums[j] >= 0 && !isOpen(j)) { seen.add(j); stack.push(j); }
  }
  return out;
}

/* ── the logic solver: minesweeper rules on the numbers; a cell is known as a find (struck at the end, one strike each) or as
 * empty (struck only when its number is needed). Stuck with unknown cells left = would need a guess → { ok:false }. ── */
const UNK = 0, OPEN = 1, FIND = 2, SAFE = 3, ROCK = 4;
export function solve(site, layout, firstIdx) {
  const N = sizeOf(site), nums = numbers(site, layout), st = new Uint8Array(N);
  let total = 0;
  for (let i = 0; i < N; i++) { if (nums[i] === -2) st[i] = ROCK; if (nums[i] === -1) total++; }
  if (nums[firstIdx] < 0) return { ok: false, strikes: 0, info: 0 };
  const openAt = (i) => cascade(site, nums, (k) => st[k] === OPEN, (k) => { st[k] = OPEN; }, i);
  openAt(firstIdx);
  let info = 1, known = 0;
  // a find cell is struck as soon as it is known (it costs its one strike either way), and then it shows which find it is
  const owner = new Int16Array(N).fill(-1); layout.forEach((sh, k) => sh.cells.forEach((i) => { owner[i] = k; }));
  const ident = new Int16Array(N).fill(-1);
  const mark = (i, v) => { if (st[i] === UNK) { st[i] = v; if (v === FIND) { known++; ident[i] = owner[i]; } return true; } return false; };
  const PL = placements(site);
  for (let guard = 0; guard < 4 * N; guard++) {
    // deduce until nothing changes
    for (let changed = true; changed;) {
      changed = false;
      const cons = [];
      for (let i = 0; i < N; i++) {
        if (st[i] !== OPEN || nums[i] <= 0) continue;
        const u = []; let need = nums[i];
        for (const j of neigh(site, i)) { if (st[j] === UNK) u.push(j); else if (st[j] === FIND) need--; }
        if (u.length) cons.push({ u, need });
      }
      const allU = []; for (let i = 0; i < N; i++) if (st[i] === UNK) allU.push(i);
      if (!allU.length) break;
      cons.push({ u: allU, need: total - known });    // the list on the left: how many find cells remain
      // single-cell rule
      for (const c of cons) {
        if (c.need === 0) { for (const j of c.u) changed = mark(j, SAFE) || changed; }
        else if (c.need === c.u.length) { for (const j of c.u) changed = mark(j, FIND) || changed; }
      }
      if (changed) continue;
      // subset rule
      const sets = cons.map((c) => new Set(c.u));
      outer: for (let a = 0; a < cons.length; a++) for (let b = 0; b < cons.length; b++) {
        if (a === b || cons[a].u.length >= cons[b].u.length) continue;
        const A = sets[a]; let sub = true;
        for (const j of cons[a].u) if (!sets[b].has(j)) { sub = false; break; }
        if (!sub) continue;
        const diff = cons[b].u.filter((j) => !A.has(j)), need = cons[b].need - cons[a].need;
        if (need === 0) { for (const j of diff) changed = mark(j, SAFE) || changed; }
        else if (need === diff.length) { for (const j of diff) changed = mark(j, FIND) || changed; }
        if (changed) break outer;
      }
      if (changed) continue;
      changed = shapeRule(site, layout, PL, st, ident, mark);
    }
    if (known === total) {
      let strikes = info + total;
      return { ok: true, strikes, info };
    }
    // strike the known-empty cell that borders the most unknown cells (for its number)
    let best = -1, bn = 0;
    for (let i = 0; i < N; i++) {
      if (st[i] !== SAFE) continue;
      let n = 0; for (const j of neigh(site, i)) if (st[j] === UNK) n++;
      if (n > bn) { bn = n; best = i; }
    }
    if (best < 0) return { ok: false, strikes: 0, info };
    st[best] = UNK; openAt(best); info++;
  }
  return { ok: false, strikes: 0, info };
}

/* every placement of every find on this site's grid (rocks excluded), cached per site: find → [{ cells, ring }] */
const PLC = new Map();
export function placements(site) {
  const key = site.id + ':' + site.cols + 'x' + site.rows;
  if (PLC.has(key)) return PLC.get(key);
  const rocks = rockSet(site), C = site.cols, out = {};
  for (const sh of site.shapes) {
    if (out[sh.find]) continue;
    const list = [];
    for (const o of orients(sh.find)) for (let r = 0; r + o.h <= site.rows; r++) for (let c = 0; c + o.w <= C; c++) {
      const cells = o.cells.map(([dr, dc]) => (r + dr) * C + c + dc);
      if (cells.some((i) => rocks.has(i))) continue;
      const inS = new Set(cells), ring = new Set();
      for (const i of cells) for (const j of neigh(site, i)) if (!inS.has(j)) ring.add(j);
      list.push({ cells, set: inS, ring: [...ring] });
    }
    out[sh.find] = list;
  }
  PLC.set(key, out);
  return out;
}
/* the shape rule: the list shows each find's exact shape, and a struck find cell shows which find (which part) it is. For every
 * shape with struck cells, its possible placements (covering those cells, on no cell known empty, open, a rock or another shape's
 * struck cell, touching no other shape's struck cell); a cell in all of them is a find cell, and a cell around all of them and in
 * none is empty (finds never touch). */
function shapeRule(site, layout, PL, st, ident, mark) {
  const N = sizeOf(site);
  const byK = layout.map(() => []);
  for (let i = 0; i < N; i++) if (ident[i] >= 0) byK[ident[i]].push(i);
  let changed = false;
  for (let k = 0; k < layout.length; k++) {
    const mine = byK[k];
    if (!mine.length || mine.length === layout[k].cells.length) continue;
    const cand = [];
    for (const p of PL[layout[k].find]) {
      let ok = true;
      for (const i of mine) if (!p.set.has(i)) { ok = false; break; }
      if (!ok) continue;
      for (const i of p.cells) { const v = st[i]; if (v === OPEN || v === SAFE || v === ROCK || (ident[i] >= 0 && ident[i] !== k)) { ok = false; break; } }
      if (!ok) continue;
      for (const j of p.ring) if (ident[j] >= 0 && ident[j] !== k) { ok = false; break; }
      if (ok) cand.push(p);
    }
    if (!cand.length) continue;
    for (const i of cand[0].cells) if (cand.every((p) => p.set.has(i))) changed = mark(i, FIND) || changed;
    for (const j of cand[0].ring) if (cand.every((p) => !p.set.has(j) && p.ring.includes(j))) changed = mark(j, SAFE) || changed;
  }
  return changed;
}

export function generate(site, seed, first, max = MAX_SEEDS) {
  const fi = Array.isArray(first) ? first[0] * site.cols + first[1] : first;
  for (let k = 0; k < max; k++) {
    const layout = place(site, rng(mix(seed + k, fi)), fi);
    if (!layout) continue;
    const sol = solve(site, layout, fi);
    if (sol.ok) return { layout, k, strikes: sol.strikes };
  }
  return null;
}

/* ── grades and entries ── */
export function gradeOf(site, total) { return total <= site.P ? 'perfect' : total <= site.Q ? 'good' : 'ok'; }
export function newState(site, runs = 0) {
  return { status: 'new', seed: site.seed + runs, first: null, open: [], flags: [], totalStrikes: 0, entryStrikes: 0, runs, entry: 0 };
}
export function cleanState(site, s) {
  if (!s || typeof s !== 'object' || !['new', 'active', 'done'].includes(s.status)) return newState(site);
  const ok = (a) => (Array.isArray(a) ? a.filter((i) => Number.isInteger(i) && i >= 0 && i < sizeOf(site)) : []);
  return {
    status: s.status, seed: Number.isFinite(s.seed) ? s.seed : site.seed, first: Array.isArray(s.first) && s.first.length === 2 ? [s.first[0] | 0, s.first[1] | 0] : null,
    open: ok(s.open), flags: ok(s.flags), totalStrikes: s.totalStrikes | 0, entryStrikes: s.entryStrikes | 0, runs: s.runs | 0, entry: s.entry ? 1 : 0,
  };
}
/* does starting this run spend a pick? (a new site, a replay of a done site, or the last entry used all its strikes) */
export function needsPick(state) { return !(state && state.status !== 'done' && state.entry); }
/* open an entry: a done site starts over with seed + runs; a new entry gets B fresh strikes; a quit entry continues */
export function beginEntry(state, site) {
  let s = cleanState(site, state);
  if (s.status === 'done') s = newState(site, s.runs);
  if (!s.entry) { s.entry = 1; s.entryStrikes = 0; }
  return s;
}

/* ── one game on a site state ── */
export function createGame(site, state, o = {}) {
  const B = o.B != null ? o.B : site.B;
  const N = sizeOf(site);
  let layout = null, nums = null, owner = null;
  const open = new Uint8Array(N), flags = new Uint8Array(N);
  function build() {
    const fi = state.first[0] * site.cols + state.first[1];
    let g = generate(site, state.seed, fi);
    if (!g) g = generate(site, state.seed + MAX_SEEDS, fi, 5000);                       // (never for the stored sites: the test covers them)
    if (!g) { for (let k = 0; k < 5000 && !layout; k++) { const l = place(site, rng(mix(state.seed + k, fi)), fi); if (l) layout = l; } }
    else layout = g.layout;
    nums = numbers(site, layout);
    owner = new Int16Array(N).fill(-1);
    layout.forEach((sh, k) => sh.cells.forEach((i) => { owner[i] = k; }));
  }
  for (const i of state.open) open[i] = 1;
  for (const i of state.flags) flags[i] = 1;
  if (state.status !== 'new' && state.first) build();
  const rocks = rockSet(site);
  const save = () => {
    state.open = []; state.flags = [];
    for (let i = 0; i < N; i++) { if (open[i]) state.open.push(i); if (flags[i] && !open[i]) state.flags.push(i); }
  };
  const shapeDone = (k) => layout[k].cells.every((i) => open[i]);
  const findDone = (f) => layout.every((sh, k) => sh.find !== f || shapeDone(k));
  const allDone = () => layout && layout.every((sh, k) => shapeDone(k));
  const api = {
    site, state, B,
    get layout() { return layout; }, get nums() { return nums; },
    isOpen: (i) => !!open[i], isFlag: (i) => !!flags[i], isRock: (i) => rocks.has(i),
    ownerOf: (i) => (owner ? owner[i] : -1),
    left: () => Math.max(0, B - state.entryStrikes),
    out: () => state.status !== 'done' && state.entryStrikes >= B,
    done: () => state.status === 'done',
    grade: () => (state.status === 'done' ? gradeOf(site, state.totalStrikes) : null),
    shapeDone, findDone,
    /* one strike of the pick. Returns { counted, opened:[i…], shape:k|-1, shapeDone, find:id|null (fully exposed now), done, out } */
    strike(i) {
      const res = { counted: false, opened: [], shape: -1, shapeDone: false, find: null, done: false, out: false, why: '' };
      if (!(i >= 0 && i < N)) { res.why = 'range'; return res; }
      if (state.status === 'done') { res.why = 'done'; return res; }
      if (rocks.has(i)) { res.why = 'rock'; return res; }
      if (open[i]) { res.why = 'open'; return res; }               // a strike on an open cell is not counted
      if (flags[i]) { res.why = 'flag'; return res; }              // a flagged cell is protected (long-press removes the flag)
      if (state.entryStrikes >= B) { res.why = 'out'; res.out = true; return res; }
      if (state.status === 'new') {
        state.first = [(i / site.cols) | 0, i % site.cols]; state.status = 'active'; build();
      }
      state.entryStrikes++; state.totalStrikes++; res.counted = true;
      if (nums[i] === -1) {
        open[i] = 1; res.opened.push(i);
        const k = owner[i]; res.shape = k;
        if (shapeDone(k)) { res.shapeDone = true; if (findDone(layout[k].find)) res.find = layout[k].find; }
      } else {
        res.opened = cascade(site, nums, (k) => !!open[k], (k) => { open[k] = 1; flags[k] = 0; }, i);
      }
      if (allDone()) { state.status = 'done'; state.entry = 0; state.runs = (state.runs | 0) + 1; res.done = true; }
      else if (state.entryStrikes >= B) { state.entry = 0; res.out = true; }
      save();
      return res;
    },
    /* the flag "כאן יש משהו" — free; toggles; never on an open cell or a rock */
    flag(i) {
      if (!(i >= 0 && i < N) || open[i] || rocks.has(i) || state.status === 'done') return false;
      flags[i] = flags[i] ? 0 : 1; save(); return !!flags[i];
    },
  };
  return api;
}
