/* ── build 145 ── h145/m-ot.js — the rules of "האות האדומה" (docs/specs/shlav-03-he.md nusach 15, §3.2), no THREE, no DOM:
 * a letter is a graph of V-grooves cut in a standing tablet; red paint comes off the brush in WHOLE drops and runs DOWN the grooves.
 *  · a drop wets 40 dp of groove (4 cells of 10 dp); a front runs at 60 dp/s; drops given faster wait as a bead at the feed point and
 *    go down at 1.5 drops/s (§3.2 "הקצב").
 *  · at a junction the drops go to the branches by turns, by capacity (the branch least filled for its size; §3.2 "בצומת").
 *  · a horizontal groove: a drop wets 20 dp to each side of the brush (two taps fill a short one; §3.2 "בקטע אופקי").
 *  · excess runs to the lowest point it can reach and pools there (one shared pool where two grooves end); a full pool and one more
 *    drop = a drip down the face of the stone, 40 dp/s, a 6 dp red streak; it enters a groove it meets below (§3.2, level C).
 *  · pool sizes by the capacity table (level A wide groove / level B narrow).
 * Units: dp in the letter's own box (120 high), y down. */

export const CELL = 10, DROP = 4, FRONT = 60, RATE = 1.5, DRIP_V = 40, BRUSH = 12;
const LONG = 120, SHORT = 80, TINY = 40;
/** the pool a low point holds beyond "all red", in drops: [level A, level B and up] (§3.2 the capacity table) */
const POOL = { long: [2, 1], down: [2, 1], h: [1, 0], tiny: [1, 0] };

// a glyph: nodes { id: [x, y] }, segs [{ id, a, b, cls, len, h?, pts?, join? }] (a → b runs down; h: horizontal), feeds (the spec's numbers)
const S = (id, a, b, cls, o = {}) => ({ id, a, b, cls, len: cls === 'long' ? LONG : cls === 'tiny' ? TINY : SHORT, h: cls === 'h', ...o });
const arc = (cx, cy, rx, ry, a0, a1, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * (i / n); return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
export const GLYPHS = {
  Ι: { w: 40, nodes: { t: [20, 0], b: [20, 120] }, segs: [S('s', 't', 'b', 'long')], feeds: { t: 3 } },
  Λ: { w: 84, nodes: { t: [42, 0], l: [4, 120], r: [80, 120] }, segs: [S('l', 't', 'l', 'long'), S('r', 't', 'r', 'long')], feeds: { t: 6 } },
  Α: { w: 84, nodes: { t: [42, 0], l: [4, 120], r: [80, 120], hl: [22, 74], hr: [62, 74] }, segs: [S('l', 't', 'l', 'long'), S('r', 't', 'r', 'long'), S('x', 'hl', 'hr', 'h')], feeds: { t: 6, x: 2 } },
  // the broken crossbar (the CIIP gate's alternative): two 40 dp shorts, each from 6 dp off its leg, meeting in the middle (a stone sill keeps them apart)
  'Α~': { w: 84, nodes: { t: [42, 0], l: [4, 120], r: [80, 120], al: [27, 66], ar: [57, 66], m: [42, 84] }, segs: [S('l', 't', 'l', 'long'), S('r', 't', 'r', 'long'), S('a', 'al', 'm', 'tiny'), S('b', 'ar', 'm', 'tiny')], feeds: { t: 6, al: 1, ar: 1 } },
  Ο: { w: 80, nodes: { t: [40, 0], b: [40, 120] }, segs: [S('l', 't', 'b', 'long', { pts: arc(40, 60, 38, 60, -Math.PI / 2, -Math.PI * 1.5) }), S('r', 't', 'b', 'long', { pts: arc(40, 60, 38, 60, -Math.PI / 2, Math.PI / 2) })], feeds: { t: 6 } },
  Θ: { w: 80, nodes: { t: [40, 0], b: [40, 120], hl: [16, 60], hr: [64, 60] }, segs: [S('l', 't', 'b', 'long', { pts: arc(40, 60, 38, 60, -Math.PI / 2, -Math.PI * 1.5) }), S('r', 't', 'b', 'long', { pts: arc(40, 60, 38, 60, -Math.PI / 2, Math.PI / 2) }), S('x', 'hl', 'hr', 'h')], feeds: { t: 6, x: 2 } },
  Γ: { w: 70, nodes: { t: [8, 0], b: [8, 120], e: [68, 0] }, segs: [S('s', 't', 'b', 'long'), S('x', 't', 'e', 'h')], feeds: { t: 3, x: 2 } },
  Τ: { w: 80, nodes: { l: [2, 0], r: [78, 0], t: [40, 0], b: [40, 120] }, segs: [S('x', 'l', 'r', 'h'), S('s', 't', 'b', 'long')], feeds: { x: 2, t: 3 } },
  Ε: { w: 66, nodes: { t: [8, 0], b: [8, 120], m: [8, 60], e1: [64, 0], e2: [56, 60], e3: [64, 120] }, segs: [S('s', 't', 'b', 'long'), S('x1', 't', 'e1', 'h'), S('x2', 'm', 'e2', 'h'), S('x3', 'b', 'e3', 'h')], feeds: { t: 3, x1: 2, x2: 2, x3: 2 } },
  Η: { w: 76, nodes: { a: [6, 0], b: [6, 120], c: [70, 0], d: [70, 120], hl: [6, 60], hr: [70, 60] }, segs: [S('l', 'a', 'b', 'long'), S('r', 'c', 'd', 'long'), S('x', 'hl', 'hr', 'h')], feeds: { a: 3, c: 3, x: 2 } },
  Ν: { w: 78, nodes: { a: [6, 0], b: [6, 120], c: [72, 0], d: [72, 120] }, segs: [S('l', 'a', 'b', 'long'), S('g', 'a', 'd', 'long'), S('r', 'c', 'd', 'long')], feeds: { a: 6, c: 3 } },
  Μ: { w: 90, nodes: { a: [4, 0], b: [4, 120], c: [86, 0], d: [86, 120], m: [45, 74] }, segs: [S('l', 'a', 'b', 'long'), S('g', 'a', 'm', 'down'), S('h', 'c', 'm', 'down'), S('r', 'c', 'd', 'long')], feeds: { a: 5, c: 5 } },
  Ρ: { w: 66, nodes: { t: [8, 0], b: [8, 120], j: [8, 60] }, segs: [S('s', 't', 'b', 'long'), S('p', 't', 'j', 'down', { pts: arc(8, 30, 56, 30, -Math.PI / 2, Math.PI / 2), join: ['s', 6] })], feeds: { t: 5 } },
  Σ: { w: 72, nodes: { a: [4, 0], e1: [70, 0], m: [40, 60], b: [4, 120], e2: [70, 120] }, segs: [S('x1', 'a', 'e1', 'h'), S('g1', 'a', 'm', 'down'), S('g2', 'm', 'b', 'down'), S('x2', 'b', 'e2', 'h')], feeds: { a: 4, x1: 2, x2: 2 } },
};
GLYPHS.Λ.segs.forEach((s) => (s.cls = 'long'));
for (const k of Object.keys(GLYPHS)) for (const s of GLYPHS[k].segs) if (s.cls === 'down') s.len = SHORT;
/** a glyph's drops to fill (the spec's letter table): the sum of its segments' drops */
export const dropsOf = (ch) => GLYPHS[ch].segs.reduce((n, s) => n + s.len / (CELL * DROP), 0);

/** the polyline of a segment in the glyph's box */
export function segPts(G, s) { return s.pts || [G.nodes[s.a], G.nodes[s.b]]; }
/** the point at fraction u along a polyline */
export function along(pts, u) {
  const L = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let want = u * tot; for (let i = 0; i < L.length; i++) { if (want <= L[i] || i === L.length - 1) { const k = L[i] ? Math.min(1, want / L[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } want -= L[i]; }
  return pts[pts.length - 1];
}

/** a word on one tablet. rows: ['ΑΛΛΟ', 'ΓΕΝΗ'] or ['ΑΙΤΙΟΣ']. o: { lv 1|2|3, broken (the Α with the broken bar), gap (dp between letters), scale } */
export function makeWord(rows, o = {}) {
  const lv = o.lv || 1, narrow = lv >= 2, gap = o.gap == null ? 26 : o.gap, rowGap = o.rowGap == null ? 60 : o.rowGap;
  const letters = []; let y0 = 0;
  rows.forEach((row, ri) => {
    let x = 0;
    for (const ch0 of row) {
      const ch = ch0 === 'Α' && o.broken ? 'Α~' : ch0, G = GLYPHS[ch];
      const segs = G.segs.map((s) => ({ ...s, n: s.len / CELL, wet: new Array(s.len / CELL).fill(0), assigned: 0, pts: segPts(G, s).map(([px, py]) => [x + px, y0 + py]) }));
      letters.push({ ch: ch0, key: ch, row: ri, i: letters.length, x0: x, y0, w: G.w, h: 120, G, segs, pools: {}, stains: [], excess: 0, done: false, score: null, missing: 0, flowing: 0 });
      x += G.w + gap;
    }
    y0 += 120 + rowGap;
  });
  const W = {
    rows, lv, narrow, letters, packets: [], drips: [], beads: [], events: [], t: 0,
    grooveW: narrow ? 9 : 14,
    poolCap(L, node) {
      const inc = L.segs.filter((s) => s.b === node);
      const cls = inc.length ? inc[0].cls : 'h'; return POOL[cls][narrow ? 1 : 0];
    },
    /** where a drop given at (x, y) in the word's box goes: { L, seg, cell } | { L, node } | null (bare stone) */
    hitAt(x, y, snap = 18) {
      let best = null, bd = snap;
      for (const L of letters) {
        if (x < L.x0 - snap || x > L.x0 + L.w + snap || y < L.y0 - snap || y > L.y0 + 120 + snap) continue;
        for (const [id, p] of Object.entries(L.G.nodes)) {
          const out = L.segs.some((s) => s.a === id && !s.h), d = Math.hypot(L.x0 + p[0] - x, L.y0 + p[1] - y);
          if (out && d < Math.min(bd, 14)) { bd = d; best = { L, node: id }; }
        }
        if (best && best.node) continue;
        for (const s of L.segs) {
          for (let c = 0; c < s.n; c++) { const q = along(s.pts, (c + 0.5) / s.n), d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = { L, seg: s, cell: c }; } }
        }
      }
      return best;
    },
    /** one whole drop into the word at (x, y) → the event of what it did (the act draws it) */
    drop(x, y) {
      const h = W.hitAt(x, y);
      if (!h) { W.drip(null, x, y, 'stone'); return { k: 'stone' }; }
      const L = h.L;
      if (h.node) {
        const outs = L.segs.filter((s) => s.a === h.node && !s.h);
        if (!outs.length) { const hs = L.segs.find((s) => s.a === h.node && s.h); if (hs) return W.hDrop(L, hs, 0); }
        W.queue(L, { node: h.node }, x, y); return { k: 'feed', L };
      }
      if (h.seg.h) return W.hDrop(L, h.seg, h.cell);
      W.queue(L, { seg: h.seg, cell: h.cell }, x, y); return { k: 'feed', L };
    },
    /** the bead at a feed point: drops wait there and go down at 1.5 a second (§3.2) */
    queue(L, at, x, y) {
      const key = L.i + ':' + (at.node || at.seg.id + '@' + at.cell);
      let b = W.beads.find((q) => q.key === key); if (!b) { b = { key, L, at, x, y, n: 0, t: 0 }; W.beads.push(b); }
      b.n += 1; L.flowing += 1;
    },
    /** a drop on a horizontal groove: 20 dp to each side (the dry cells nearest the brush), the rest is excess */
    hDrop(L, s, c) {
      let left = DROP; const order = []; for (let k = 0; k < s.n; k++) order.push(k);
      order.sort((a, b) => Math.abs(a - c) - Math.abs(b - c));
      for (const k of order) { if (!left) break; if (Math.abs(k - c) > 2.5) break; if (!s.wet[k]) { s.wet[k] = 1; left -= 1; } }
      s.assigned += DROP;
      if (left >= 2) {   // the third tap on a full short line: level A it soaks, level B it runs over
        const key = 'h:' + s.id, cap = POOL.h[narrow ? 1 : 0], n = L.pools[key] | 0;
        if (n < cap) { L.pools[key] = n + 1; W.events.push({ k: 'pool', L: L.i }); }
        else { const q = along(s.pts, (c + 0.5) / s.n); W.drip(L, q[0], q[1] + 4, 'line'); }
      }
      W.check(L); return { k: 'h', L };
    },
    /** a full pool and one more drop: a drip runs down the stone from (x, y) */
    drip(L, x, y, why) {
      const d = { L: L ? L.i : null, x, y0: y, y, why, fresh: 0, dry: false, live: true, gone: false, into: null };
      W.drips.push(d); if (L) { L.stains.push(d); } W.events.push({ k: 'drip', L: L ? L.i : null, why }); return d;
    },
    /** route a moving packet at a node of its letter */
    route(p) {
      const L = p.L, outs = L.segs.filter((s) => s.a === p.node && !s.h);
      const dry = outs.filter((s) => s.wet.some((w) => !w));
      if (dry.length) {
        dry.sort((a, b) => a.assigned / a.n - b.assigned / b.n || 0);
        const s = dry[0]; s.assigned += DROP; p.seg = s; p.pos = 0; return true;
      }
      if (outs.length) { const s = outs.sort((a, b) => b.pts[b.pts.length - 1][1] - a.pts[a.pts.length - 1][1])[0]; p.seg = s; p.pos = 0; p.over = true; return true; }
      // the lowest point: the pool
      const cap = W.poolCap(L, p.node), n = L.pools[p.node] | 0;
      if (n < cap) { L.pools[p.node] = n + 1; L.excess += 1; W.events.push({ k: 'pool', L: L.i }); }
      else { const q = L.G.nodes[p.node]; W.drip(L, L.x0 + q[0], L.y0 + q[1] + 5, 'pool'); }
      return false;
    },
    step(dt) {
      W.t += dt;
      for (let i = W.beads.length - 1; i >= 0; i--) {
        const b = W.beads[i]; b.t -= dt; if (b.t > 0) continue;
        if (b.n <= 0) { W.beads.splice(i, 1); continue; }
        b.n -= 1; b.t = 1 / RATE;
        const p = { L: b.L, budget: DROP, seg: null, pos: 0, node: null, over: false };
        if (b.at.node) { p.node = b.at.node; if (!W.route(p)) { b.L.flowing -= 1; W.check(b.L); continue; } }
        else { p.seg = b.at.seg; p.pos = b.at.cell; p.seg.assigned += DROP; }
        W.packets.push(p);
      }
      for (let i = W.packets.length - 1; i >= 0; i--) {
        const p = W.packets[i]; let adv = (FRONT / CELL) * dt;
        while (adv > 0 && p.budget > 0) {
          const c = Math.floor(p.pos);
          if (c >= p.seg.n) {   // the end of the groove
            if (p.seg.join) { const [sid, cell] = p.seg.join; p.seg = p.L.segs.find((s) => s.id === sid); p.pos = cell; continue; }
            p.node = p.seg.b; if (!W.route(p)) { p.budget = 0; break; } continue;
          }
          if (!p.seg.wet[c]) { p.seg.wet[c] = 1; p.budget -= 1; W.events.push({ k: 'wet', L: p.L.i }); }
          const step = Math.min(adv, 1); p.pos += step; adv -= step;
        }
        if (p.budget <= 0) { W.packets.splice(i, 1); p.L.flowing -= 1; W.check(p.L); }
      }
      for (const d of W.drips) {
        if (!d.live) continue;
        d.y += DRIP_V * dt;
        const row0 = d.L != null ? letters[d.L].row : -1, hit = W.hitAt(d.x, d.y, 5);
        if (hit && hit.L.row > row0) {   // into a groove of a row below (level C, §3.2): an empty one takes it, a full one runs over
          d.live = false; d.into = hit.L.i;
          const s = hit.seg, dryHere = s ? s.wet.some((w) => !w) : true;
          if (dryHere) { d.gone = true; d.cleaned = 'into'; }
          if (s && s.h) W.hDrop(hit.L, s, hit.cell);
          else if (s) { hit.L.flowing += 1; hit.L.done = false; s.assigned += DROP; W.packets.push({ L: hit.L, budget: DROP, seg: s, pos: hit.cell, node: null }); }
          else if (hit.node) { hit.L.done = false; W.queue(hit.L, { node: hit.node }, d.x, d.y); }
          W.events.push({ k: 'dripIn', L: hit.L.i, full: !dryHere });
          continue;
        }
        if (d.y > W.H + 24) d.live = false;
      }
    },
    /** a right-hand action: every fresh drip ages one step (fresh up to three; §3.2 "טרייה") */
    act() { for (const d of W.drips) if (!d.gone && !d.dry) { d.fresh += 1; if (d.fresh > 3) d.dry = true; } },
    sponge(x, y, r = 24) {
      let n = 0; for (const d of W.drips) { if (d.gone || d.dry) continue; if (Math.abs(d.x - x) < r && y > d.y0 - r && y < d.y + r) { d.gone = true; d.cleaned = 'fresh'; n++; } }
      // a sponge on a full groove draws one drop back out of it
      if (!n) { const h = W.hitAt(x, y, 12); if (h && h.seg) { const s = h.seg; for (let k = s.n - 1, m = 0; k >= 0 && m < DROP; k--) if (s.wet[k]) { s.wet[k] = 0; m++; } s.assigned = Math.max(0, s.assigned - DROP); h.L.done = false; return { k: 'soak', L: h.L.i }; } }
      return n ? { k: 'clean', n } : null;
    },
    rub(x, y, r = 24) { let n = 0; for (const d of W.drips) { if (d.gone || !d.dry) continue; if (Math.abs(d.x - x) < r && y > d.y0 - r && y < d.y + r) { d.rubs = (d.rubs | 0) + 1; if (d.rubs >= 3) { d.gone = true; d.cleaned = 'dry'; n++; } } } return n; },
    check(L) {
      if (L.flowing > 0) return;
      // ── bodkim ── (the round ends of the strokes hid a dry cell or two: every letter looked red and the work never ended. A small hole
      // between two wet cells, or at a groove's end, fills by itself, as wet paint does)
      for (const s of L.segs) for (let i = 0; i < s.n; i++) if (!s.wet[i]) { let j = i; while (j < s.n && !s.wet[j]) j++; if (j - i <= 2 && j - i < s.n) for (let k = i; k < j; k++) s.wet[k] = 1; i = j; }
      const dry = L.segs.reduce((n, s) => n + s.wet.filter((w) => !w).length, 0);
      L.missing = dry;
      if (!dry && !L.done) { L.done = true; L.score = W.scoreOf(L); W.events.push({ k: 'done', L: L.i, score: L.score }); }
    },
    scoreOf(L) {
      const dry = L.segs.map((s) => s.wet.filter((w) => !w).length), short = dry.filter((n) => n > 0);
      if (short.length > 1 || (short[0] || 0) > DROP) return 0;
      let sc = short.length ? 20 : 40;
      for (const d of L.stains) { if (d.cleaned === 'dry' || d.dry) sc = Math.min(sc, 10); else sc = Math.min(sc, 20); }
      return sc;
    },
    allDone: () => letters.every((L) => L.done),
    H: y0 - rowGap,
    W: Math.max(...letters.map((L) => L.x0 + L.w)),
  };
  return W;
}
