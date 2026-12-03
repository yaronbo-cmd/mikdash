/* ── build 140 ── h140/m-kamut.js — document 3 "כתב הכמויות", the rules exactly as docs/specs/shlav-00-he.md v5 §3.3, §12.3, §14.7, §14.8,
 * §15.4. Pure. The loop of about 10 s (Unpacking, The Room): SORT, PRESS, STAMP.
 *  · the tablets: a row (a section) for each item of the sheet; a row is groups of ten pits; the template's silhouette over each row is
 *    what is missing. The tray: the tokens, mixed.
 *  1. SELECT: the left hand lays the measuring rod on a silhouette (select(i)): its row is the one in work.
 *  2. SORT: the left hand sets the sorting rail under it (setRail: one detent a type; the rail lets only its type through); the right
 *     sweeps a group from the tray into the pits (sweep()): tokens that fit the row's shape settle one by one, a token that does not fit
 *     JUMPS out back to the tray (light). The group needs 10 settled.
 *  3. PRESS: the right pulls the press's handle down (press(k), k 0..1): released before 100% it springs back and nothing is pressed.
 *     At 100% the tokens sink and the wax rises round them.
 *  4. STAMP: a tap on the group's seal (stamp()): the ten marks become one sign of ten. Ten tens close to a hundred (a lock); ten
 *     hundreds to a thousand (the row rolls).
 *  · LEVEL A "האבנים": every stone must go into the template of its own section (the rail by the stone's kind; the giant's template is
 *    25 × 8 × 12 amot, Ant. 15.392). LEVEL B "שתי האמות" (Kelim 17:9: "נוטלין בקטנה ומחזירין בגדולה"): two measuring frames, the big
 *    half a finger larger; each row is marked by its direction — into the tablet (taken: the SMALL one) or out of it (returned: the BIG
 *    one); setFrame() before the press. Pressed in the wrong frame = a reddish mark (medium): scrape it (three strokes, scrape()) and
 *    press again. LEVEL C "אלף ועשרת אלפים" (§14.8; Ant. 15.390): ONE global sheet, the tokens are HUNDREDS; the rows: a thousand wagons
 *    (1 loop), a thousand priestly garments (1), the priests trained (1, and then two tool tokens — the chisel and the saw — split it in
 *    two groups with no number: §15.4, illustration), ten thousand craftsmen (10 loops, and the last stamp makes the ten thousand).
 *    No double counting: the priest-artisans are a group of their own; a priest's token in the craftsmen's row (or a craftsman's in the
 *    priests') fits the people's pits — a tap on it before the press takes it out; pressed with it = a reddish mark (medium).
 *  · quality (§14.11): exact — every row full and right; partial — one row went wrong once; wrong — two and more. (A row "went wrong" =
 *    a reddish mark in it; at level A, three jumps in one row.)
 *  Score (§8, §14.13): a group stamped clean (no token jumped, no mark, the press in one pull) 40; with one slip 20; else 10.
 *  The numbers of the regions' sheets are an illustration (§14.7); Josephus's numbers are the whole enterprise's (level C). */
export const KAMUT = { group: 10, scrape: 3, pts: { clean: 40, one: 20, ok: 10 } };
export const TOKENS = Object.freeze({
  long: { name: 'אבן ארוכה', icon: '▬', c: '#E2D6BA' }, short: { name: 'אבן קצרה', icon: '▪', c: '#D8CBAE' }, corner: { name: 'אבן פינה', icon: '⌐', c: '#CFC2A2' },
  giant: { name: 'אבן ענק', icon: '⬛', c: '#EDE3CC' }, cart: { name: 'עגלה', icon: '🛒', c: '#8A6440' }, man: { name: 'בעל מלאכה', icon: '👷', c: '#B88A5A' },
  priest: { name: 'כהן־אומן', icon: '🧑', c: '#F0F0F0' }, garment: { name: 'בגד כהונה', icon: '👘', c: '#E8E0F8' },
});
/** the sheets (§14.7: the regions' numbers an illustration; 6–9 loops each) */
export const SHEETS = Object.freeze({
  sw: [['long', 30, 'in'], ['short', 20, 'in'], ['corner', 10, 'out'], ['cart', 20, 'in']],
  s: [['long', 30, 'in'], ['short', 20, 'out'], ['giant', 10, 'in'], ['cart', 10, 'in']],
  e: [['long', 30, 'in'], ['short', 10, 'out'], ['corner', 10, 'in'], ['cart', 10, 'out']],
  n: [['short', 30, 'in'], ['giant', 10, 'in'], ['corner', 10, 'out'], ['cart', 10, 'in']],
  global: [['cart', 1000, 'in'], ['garment', 1000, 'in'], ['priest', 1000, 'in'], ['man', 10000, 'in']],
});
const PEOPLE = new Set(['man', 'priest']);
/** the rail's detents at a level: the sheet's own kinds (A, B); the wagons, the garments and the people (C) */
export function railOf(lv, region) { if (lv === 3) return ['cart', 'garment', 'people']; return [...new Set(SHEETS[region === 'global' ? 'sw' : region].map((r) => r[0]))]; }
/** does a token pass the rail; does it fit a row's pits */
export const passes = (rail, t) => rail === t || (rail === 'people' && PEOPLE.has(t));
export const fits = (rowType, t) => rowType === t || (PEOPLE.has(rowType) && PEOPLE.has(t));

export function makeKamut(o = {}) {
  const lv = Math.max(1, Math.min(3, o.lv | 0 || 1)), region = lv === 3 ? 'global' : (SHEETS[o.region] ? o.region : 'sw');
  const unit = lv === 3 ? 100 : 1;
  const rows = SHEETS[region].map(([type, n, dir], i) => ({ i, type, n, dir, groups: Math.round(n / unit / KAMUT.group), filled: 0, marks: 0, jumps: 0, wrong: 0, split: type === 'priest' && lv === 3 ? 0 : null }));
  // the tray: a queue of tokens, mixed (deterministic): every kind of the sheet, enough for its groups, and in level C the people
  // interleaved — a priest's token comes early among the craftsmen's
  const tray = [];
  { const want = rows.map((r) => ({ t: r.type, k: r.groups * KAMUT.group + 6 })); let i = 0, left = true;
    while (left) { left = false; for (const w of want) if (w.k > 0) { const take = Math.min(w.k, w.t === 'man' ? 9 : 3); for (let j = 0; j < take; j++) tray.push({ id: i++, t: w.t }); w.k -= take; left = true; } } }
  const M = {
    lv, region, unit, rows, tray, events: [], pts: 0, max: 0, dmg: { light: 0, medium: 0, severe: 0 }, done: false,
    sel: -1, rail: railOf(lv, region)[0], frame: null,
    /** the group in work: its pits (tokens settled), pressed, a reddish mark, the press's pulls, its slips */
    g: null, loops: 0, splitDue: false,
  };
  M.max = rows.reduce((a, r) => a + r.groups * KAMUT.pts.clean, 0);
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n) => { M.pts += n; return n; };
  const newGroup = (r) => ({ row: r.i, pits: [], pressed: false, mark: false, pulls: 0, slips: 0, scrapes: 0 });
  M.rowOf = () => (M.sel >= 0 ? rows[M.sel] : null);
  M.left = () => rows.filter((r) => r.filled < r.groups || r.split === 0).length;
  /** 1. the rod on a silhouette */
  M.select = (i) => {
    const r = rows[i]; if (!r || M.done) return null;
    if (r.filled >= r.groups && r.split !== 0) return ev({ k: 'full', row: i });
    if (M.g && (M.g.pits.length || M.g.pressed) && M.g.row !== i) return ev({ k: 'busy', row: M.g.row });   // (a group half made stays where it is)
    M.sel = i; if (!M.g || M.g.row !== i) M.g = r.filled < r.groups ? newGroup(r) : null;
    if (r.split === 0 && r.filled >= r.groups) M.splitDue = true;
    return ev({ k: 'select', row: i });
  };
  M.setRail = (t) => { if (!railOf(lv, region).includes(t)) return null; M.rail = t; return ev({ k: 'rail', t }); };
  M.setFrame = (f) => { if (lv !== 2) return null; M.frame = f; return ev({ k: 'frame', f }); };
  /** 2. the sweep: the first tokens of the tray that pass the rail, as many as the group still wants; each fits or jumps */
  M.sweep = () => {
    const r = M.rowOf(); if (!r || !M.g || M.g.pressed || M.done) return null;
    const want = KAMUT.group - M.g.pits.length; if (want <= 0) return ev({ k: 'groupFull', row: r.i });
    const took = []; for (let i = 0; i < tray.length && took.length < want; i++) if (passes(M.rail, tray[i].t)) took.push(i);
    if (!took.length) return ev({ k: 'empty', rail: M.rail });
    const toks = took.map((i) => tray[i]); for (let j = took.length - 1; j >= 0; j--) tray.splice(took[j], 1);
    const settled = [], jumped = [];
    for (const t of toks) { if (fits(r.type, t.t)) { M.g.pits.push(t); settled.push(t); } else { jumped.push(t); tray.push(t); } }
    if (jumped.length) { M.g.slips++; r.jumps += jumped.length; M.dmg.light += jumped.length; ev({ k: 'damage', level: 'light', why: 'אסימון קפץ', n: jumped.length }); }
    return ev({ k: 'sweep', row: r.i, settled, jumped, full: M.g.pits.length >= KAMUT.group });
  };
  /** a tap on a settled token before the press: back to the tray (the people's double count, level C; any slip, any level) */
  M.unsettle = (id) => { if (!M.g || M.g.pressed) return null; const i = M.g.pits.findIndex((t) => t.id === id); if (i < 0) return null; const [t] = M.g.pits.splice(i, 1); tray.push(t); return ev({ k: 'unsettle', id, t: t.t }); };
  /** 3. the press: k 0..1 while pulling; done at 1 */
  M.press = (k) => {
    const r = M.rowOf(); if (!r || !M.g || M.g.pressed || M.g.pits.length < KAMUT.group) return null;
    if (k < 1) return null;
    M.g.pressed = true; M.g.pulls++;
    const bad = (lv === 2 && M.frame !== (r.dir === 'in' ? 'small' : 'big')) ? 'frame' : M.g.pits.some((t) => t.t !== r.type) ? 'double' : null;
    if (bad) { M.g.mark = bad; r.marks++; M.dmg.medium++; ev({ k: 'damage', level: 'medium', why: bad === 'frame' ? 'נמדד באמה הלא נכונה' : 'ספירה כפולה' }); return ev({ k: 'mark', row: r.i, why: bad }); }
    return ev({ k: 'pressed', row: r.i });
  };
  M.release = () => { if (M.g && !M.g.pressed && M.g.pits.length >= KAMUT.group) { M.g.pulls++; return ev({ k: 'spring' }); } return null; };
  /** the scraping of a reddish mark: three strokes, the group's tokens back to the tray, the streak reset */
  M.scrape = () => {
    if (!M.g || !M.g.mark) return null; M.g.scrapes++;
    if (M.g.scrapes < KAMUT.scrape) return ev({ k: 'stroke', n: M.g.scrapes });
    const r = rows[M.g.row]; for (const t of M.g.pits) tray.push(t); M.g = newGroup(r); M.g.slips = 1;
    return ev({ k: 'scraped', row: r.i });
  };
  /** 4. the stamp: ten marks become one sign; the hundreds and thousands close by themselves */
  M.stamp = () => {
    const r = M.rowOf(); if (!r || !M.g || !M.g.pressed || M.g.mark) return null;
    const g = M.g, clean = !g.slips && g.pulls <= 1, pts = clean ? KAMUT.pts.clean : g.slips + Math.max(0, g.pulls - 1) <= 1 ? KAMUT.pts.one : KAMUT.pts.ok;
    gain(pts); ev({ k: 'score', pts, grade: pts === 40 ? 'gold' : pts === 20 ? 'good' : 'ok', row: r.i });
    r.filled++; M.loops++;
    const value = r.filled * KAMUT.group * unit;
    ev({ k: 'ten', row: r.i, value, unit: KAMUT.group * unit });
    if ((r.filled * KAMUT.group * unit) % 100 === 0 && unit === 1 && r.filled % 10 === 0) ev({ k: 'hundred', row: r.i });
    if (unit === 100) ev({ k: 'thousand', row: r.i, n: r.filled });
    if (r.type === 'man' && lv === 3 && r.filled === r.groups) ev({ k: 'tenThousand', row: r.i });
    M.g = r.filled < r.groups ? newGroup(r) : null;
    if (r.filled >= r.groups) { if (r.split === 0) { M.splitDue = true; ev({ k: 'splitNow', row: r.i }); } else ev({ k: 'row', row: r.i, clean: !r.marks && r.jumps < 3 }); }
    check();
    return ev({ k: 'stamped', row: r.i, clean });
  };
  /** level C: the chisel and the saw dragged onto the priests' thousand: two groups with no number (§15.4) */
  M.split = (tool) => {
    const r = rows.find((q) => q.split === 0 && q.filled >= q.groups); if (!r) return null;
    r.tools = r.tools || []; if (!r.tools.includes(tool)) r.tools.push(tool);
    ev({ k: 'tool', tool, row: r.i });
    if (r.tools.length >= 2) { r.split = 1; M.splitDue = false; ev({ k: 'row', row: r.i, clean: !r.marks }); check(); }
    return r;
  };
  function check() { if (!M.done && rows.every((r) => r.filled >= r.groups && r.split !== 0)) { M.done = true; ev({ k: 'sheet' }); } }
  M.quality = () => { const bad = rows.filter((r) => r.marks > 0 || r.jumps >= 3).length; return bad === 0 ? 'exact' : bad === 1 ? 'partial' : 'wrong'; };
  M.heaps = () => { const h = {}; for (const r of rows) h[r.type] = (h[r.type] || 0) + Math.min(r.filled, r.groups) * KAMUT.group * unit; return h; };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 0, big = M.dmg.medium + M.dmg.severe, q = M.quality();
    const stars = !big && share >= 0.8 && q !== 'wrong' ? 3 : share >= 0.5 ? 2 : 1;
    const perfect = stars === 3 && !M.dmg.light && M.pts === M.max;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect, q, errs: rows.reduce((a, r) => a + r.marks, 0) };
  };
  return M;
}
