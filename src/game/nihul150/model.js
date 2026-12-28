/* ── b150 ── nihul150/model.js — build 150: the management layer of the hill, PURE (docs/specs/nihul-habniya-v2-he.md v8, approved by
 * ירון 30.11.2026 23:21 UTC: "מאשר, מתחילים בלי שרת"). It reads stage 01's site (h139/site.js: G.h139) and keeps its own save G.n150.
 * Nothing random, no timers that press, no real money; a loss never goes below zero; nothing for absence (§3.11).
 *   §3.2   the FLAGS: one by every work site, in 5 states (פנוי · חסר חומר · צוות בעבודה · מוכן לידיים · שחקן עובד); a done site → the
 *          completion seal. Each flag knows "למה זה תקוע?": its conditions ✓/✗, and the work that frees it ("רד לעבודה").
 *   §3.3   the bill of quantities, live: table 7 (נדרש · במחסן פנוי · מוקצה · בדרך · נבנה · חסר), and the one short label over a region.
 *   §3.4–5 four materials (אבן · ארז · סיד · חבל) and the store: reserve / consume / release by a unique op id, atomic in the local save
 *          (the shared hill does it on the server: a later build). Stage 01 uses stone only; the others open with their first station.
 *   §5     the hill's WEEKLY GOAL (like Mega Pig, §10): physical building only, in three known tiers; everyone who built gets the prize.
 *   §5     Rosh Chodesh: a personal festive box that waits all month, opened on Rosh Chodesh; no double points.
 *   §6.4   the half shekel: once a year, in the real Adar, a free symbolic token laid in the hill's chest, the same for every child.
 *   §7.8   contributions (table 2): ידיים · אספקה · עזרה · חותמים.  §8.2 the first look is the hill's heritage: never counted, never lost.
 *   const N = createNihul({ G, site: () => M (h139 model), now, rest, heb: (t) => hebrewDate, base: () => G.b141 }) */
import { NEED, ON_REGIONS, TITLES } from '../h139/site.js';
import { BOOK } from '../world/grid.js';

export const MATS = Object.freeze([
  { k: 'even', n: 'אבן', ico: '🪨', open: 'stage1', why: 'נבקעת במחצבה, יורדת בדרך, ונכנסת לחומה' },
  { k: 'erez', n: 'ארז', ico: '🌲', open: 'erez', why: 'נפתח בתחנה הראשונה שצריכה ארז: מגיע בחוזי אספקה ובשיירות' },
  { k: 'sid', n: 'סיד', ico: '⚪', open: 'sid', why: 'נפתח כשצריך לטייח ולחבר: נשרף בכבשן ומגיע בחוזה' },
  { k: 'chevel', n: 'חבל', ico: '🪢', open: 'chevel', why: 'נפתח עם המנופים והגלגלות: נשזר ומגיע בחוזה' },
]);
/** the five states of a flag (§3.2) + the seal; colours read from afar, no red "failed" anywhere */
export const STATES = Object.freeze({
  free: { n: 'ממתין', c: '#F4EEDC', ink: '#3A2A12', ico: '⚑' },
  lack: { n: 'חסרה אבן', c: '#FFA23A', ink: '#3A1E00', ico: '🪨' },
  crew: { n: 'צוות בעבודה', c: '#B98A5A', ink: '#2A1800', ico: '👷' },
  ready: { n: 'אפשר לעבוד', c: '#5BD66A', ink: '#08320E', ico: '✋' },
  me: { n: 'אתה כאן', c: '#5BB8FF', ink: '#062A4A', ico: '⚒' },
  seal: { n: 'הושלם', c: '#FFD24A', ink: '#3A2A00', ico: '✓' },
});
/** the weekly goal's tiers (המחשה, to calibrate on children: §15): units of physical building this week → dinars to everyone who built */
export const WEEK_TIERS = Object.freeze([{ at: 6, d: 10 }, { at: 14, d: 10 }, { at: 24, d: 20 }]);
export const RC_DINARS = 15;   // (the Rosh Chodesh box: known in advance, the same for everyone; המחשה)
const DAY = 86400000;
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const flagOf = (id) => BOOK.nihul.flags.find((f) => f.station === id);
const RN = (r) => { try { return BOOK.s01.site.regions[r].name; } catch (e) { return r; } };

export function freshN150() {
  return { v: 1, snap: null, heritage: null, ev: [], week: { k: '', n: 0, paid: [] }, contrib: { hands: 0, supply: 0, help: 0 }, rc: { paid: [] }, adar: { years: [] },
    store: { even: { have: 0, held: {} }, erez: { have: 0, held: {} }, sid: { have: 0, held: {} }, chevel: { have: 0, held: {} } }, done: {}, doneN: [], seen: {}, rankSeen: null };
}
export function ensureN150(G) {
  if (!G) return null;
  if (!isObj(G.n150)) G.n150 = freshN150();
  const n = G.n150, F = freshN150();
  for (const [k, v] of Object.entries(F)) if (n[k] === undefined || (isObj(v) && !isObj(n[k])) || (Array.isArray(v) && !Array.isArray(n[k]))) n[k] = v;
  for (const m of MATS) if (!isObj(n.store[m.k])) n.store[m.k] = { have: 0, held: {} };
  return n;
}
/** the Sunday of t's week, local (the week the goal counts; Shabbat is its last day, and the hill rests on it) */
export function weekKey(t) { const d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - d.getDay()); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }

export function createNihul(o = {}) {
  const gG = typeof o.G === 'function' ? o.G : () => o.G;
  const now = typeof o.now === 'function' ? o.now : () => Date.now();
  const rest = () => { try { return !!(o.rest && o.rest()); } catch (e) { return false; } };
  const site = () => { try { return o.site ? o.site() : null; } catch (e) { return null; } };
  const N = () => ensureN150(gG());
  const heb = (t) => { try { return o.heb ? o.heb(new Date(t)) : null; } catch (e) { return null; } };
  const b141 = () => { try { return o.base ? o.base() : (gG() || {}).b141; } catch (e) { return null; } };

  /* ───────── what was physically built (the one count of the weekly goal and the contributions) ───────── */
  function count(M = site()) {
    const st = M && M.st; if (!st) return null;
    let rocks = 0, courses = 0, fill = 0, stable = 0;
    for (const r of ON_REGIONS) { const R = st.regions[r]; if (!R) continue; rocks += Math.min(R.rock | 0, NEED[r].rock); courses += R.courses | 0; fill += Math.floor((R.cols || []).reduce((a, h) => a + (+h || 0), 0)); stable += R.stable ? 1 : 0; }
    return { quarried: st.quarried | 0, rocks, delivered: st.delivered | 0, courses, fill, stable };
  }
  const KINDS = { quarried: 'hands', rocks: 'hands', courses: 'hands', fill: 'hands', stable: 'hands', delivered: 'supply' };
  /** compare with the last look → the new units (the first look is the hill's heritage: kept, not counted — §8.2) */
  function observe(M = site()) {
    const n = N(), c = count(M); if (!n || !c) return [];
    if (!n.snap) { n.snap = c; n.heritage = { ...c, t: now() }; return []; }
    const out = [];
    for (const k of Object.keys(c)) { const d = (c[k] | 0) - (n.snap[k] | 0); if (d > 0) out.push({ k, n: d }); }
    n.snap = c;
    if (!out.length) return out;
    const t = now(), wk = weekKey(t);
    if (n.week.k !== wk) n.week = { k: wk, n: 0, paid: [] };
    for (const x of out) {
      if (!rest()) n.week.n += x.n;   // (Shabbat: the hill rests — nothing gathers, nothing is lost)
      n.contrib[KINDS[x.k] || 'hands'] = (n.contrib[KINDS[x.k] || 'hands'] | 0) + x.n;
      n.ev.unshift({ t, k: x.k, n: x.n });
    }
    if (n.ev.length > 60) n.ev.length = 60;
    return out;
  }
  /** the weekly goal as it stands: tiers reached / paid, the next one */
  function week() {
    const n = N(), wk = weekKey(now()); if (!n) return null;
    const cur = n.week.k === wk ? n.week : { k: wk, n: 0, paid: [] };
    const tiers = WEEK_TIERS.map((T, i) => ({ ...T, i, reached: cur.n >= T.at, paid: cur.paid.includes(i) }));
    const next = tiers.find((T) => !T.reached) || null;
    const d = new Date(now()); const left = 6 - d.getDay();   // (days to Shabbat, said gently: no countdown clock)
    return { k: wk, n: cur.n, tiers, next, top: WEEK_TIERS[WEEK_TIERS.length - 1].at, daysLeft: left, due: tiers.filter((T) => T.reached && !T.paid) };
  }
  /** take a reached tier's prize (once, by its op id; closed on Shabbat) → { ok, d } */
  function claimWeek(i) {
    const n = N(), b = b141(), w = week(); if (!n || !b || !w) return { ok: false };
    const T = w.tiers[i]; if (!T || !T.reached) return { ok: false, notYet: true };
    if (T.paid) return { ok: true, again: true, d: 0 };
    if (rest()) return { ok: false, closed: true };
    const op = `w150:${w.k}:${i}`;
    if (!grant(b, op, T.d)) return { ok: true, again: true, d: 0 };
    if (n.week.k !== w.k) n.week = { k: w.k, n: w.n, paid: [] };
    n.week.paid.push(i);
    return { ok: true, d: T.d };
  }
  /** dinars into the purse (b141.grants), once per op id (the purse's own ledger of ops) */
  function grant(b, op, d) {
    if (!b || !isObj(b.ops)) return false;
    if (b.ops[op]) return false;
    b.grants = (b.grants | 0) + Math.max(0, d | 0); b.ops[op] = 1; if (Array.isArray(b.opsN)) { b.opsN.push(op); while (b.opsN.length > 400) delete b.ops[b.opsN.shift()]; }
    return true;
  }

  /* ───────── the store (§3.5): atomic by op id; an op reserved and not confirmed is released; confirmed once only ───────── */
  const store = {
    free(mat) { const s = N().store[mat]; return s ? Math.max(0, s.have - Object.values(s.held).reduce((a, x) => a + x, 0)) : 0; },
    add(op, mat, k) { const n = N(); if (n.done[op]) return { ok: true, again: true }; const s = n.store[mat]; if (!s) return { ok: false }; s.have += Math.max(0, k | 0); mark(n, op); return { ok: true }; },
    reserve(op, mat, k) {
      const n = N(), s = n.store[mat]; if (!s || !op) return { ok: false };
      if (n.done[op] || s.held[op]) return { ok: true, again: true };
      k = Math.max(1, k | 0); if (store.free(mat) < k) return { ok: false, lack: k - store.free(mat) };
      s.held[op] = k; return { ok: true };
    },
    consume(op, mat) { const n = N(), s = n.store[mat]; if (!s) return { ok: false }; if (n.done[op]) return { ok: true, again: true }; const k = s.held[op]; if (!k) return { ok: false, none: true }; delete s.held[op]; s.have = Math.max(0, s.have - k); mark(n, op); return { ok: true, k }; },
    release(op, mat) { const s = N().store[mat]; if (!s || !s.held[op]) return { ok: false }; delete s.held[op]; return { ok: true }; },
  };
  const mark = (n, op) => { n.done[op] = 1; n.doneN.push(op); while (n.doneN.length > 400) delete n.done[n.doneN.shift()]; };

  /* ───────── the materials (the top bar) and the bill of quantities (table 7) ───────── */
  /** busy = the act now ({ k, region, station } | null) */
  function mats(M = site(), busy = null) {
    const st = M && M.st; const out = [];
    for (const m of MATS) {
      if (m.k !== 'even') { const s = N().store[m.k]; out.push({ ...m, on: (s && s.have > 0) || false, free: store.free(m.k) }); continue; }
      if (!st) { out.push({ ...m, on: false, free: 0 }); continue; }
      const alloc = ON_REGIONS.reduce((a, r) => a + ((st.regions[r] && st.regions[r].pile) | 0), 0);
      out.push({ ...m, on: true, free: st.blocks | 0, alloc, way: busy && busy.k === 'hovala' ? 1 : 0 });
    }
    return out;
  }
  function kamut(M = site(), busy = null) {
    const st = M && M.st; if (!st) return [];
    const rows = [];
    for (const r of ON_REGIONS) {
      const R = st.regions[r], need = NEED[r], open = M.regionOpen(r); if (!R) continue;
      if (need.rock) rows.push({ id: r + ':rock', region: r, k: 'bkia', n: `${RN(r)}: סלע לבקוע`, unit: 'סלע', need: need.rock, built: Math.min(R.rock | 0, need.rock), free: 0, alloc: 0, way: 0, open });
      if (need.courses) {
        const way = busy && busy.k === 'hovala' && busy.region === r ? 1 : 0, alloc = R.pile | 0, built = R.courses | 0;
        rows.push({ id: r + ':wall', region: r, k: 'choma', n: `${RN(r)}: נדבכי חומה`, unit: 'נדבך', need: need.courses, built, free: st.blocks | 0, alloc, way, open });
      }
      const colsN = need.fillCols.reduce((a, x) => a + x, 0);
      if (colsN) rows.push({ id: r + ':fill', region: r, k: 'miluy', n: `${RN(r)}: מילוי העמק (אמות)`, unit: 'אמה', need: colsN, built: Math.floor((R.cols || []).reduce((a, h) => a + (+h || 0), 0)), free: 0, alloc: 0, way: 0, open });
    }
    for (const x of rows) x.lack = Math.max(0, x.need - x.built - x.alloc - x.way);
    return rows;
  }
  /** the one short label over a region (§3.3): "חסרים 6 נדבכים" / "בדרך 1" / "הושלם" */
  function label(r, M = site(), busy = null) {
    const st = M && M.st; if (!st || !st.regions[r]) return '';
    if (M.regionDone(r)) return 'הושלם ✓';
    if (!M.regionOpen(r)) return 'עוד סגור';
    const R = st.regions[r], need = NEED[r];
    if (busy && busy.k === 'hovala' && busy.region === r) return 'אבן בדרך';
    if (!M.rockDone(r)) return 'הסלע עוד לא נבקע';
    if (need.courses && R.courses < need.courses) { const k = need.courses - R.courses; return `חסרים ${k} נדבכים`; }
    const cols = need.fillCols.reduce((a, x) => a + x, 0), have = (R.cols || []).reduce((a, h) => a + (+h || 0), 0);
    if (cols - have > 0.05) return `חסרות ${Math.ceil(cols - have)} אמות מילוי`;
    return 'חסר הידוק אחרון';
  }

  /* ───────── the flags (§3.2) and "why is it stuck?" ───────── */
  /** act = { k, region, station } of the minigame playing now, or null */
  function flags(M = site(), act = null, crews = {}) {
    const st = M && M.st; if (!st) return [];
    const nowSt = {}; for (const k of ['bkia', 'hovala', 'choma', 'miluy']) { const s = M.stationOf(k); if (s) nowSt[k] = s.station; }
    const canK = (k) => { try { const m = M.visitOf(k); return !!(m && M.canDo(m)); } catch (e) { return false; } };
    const out = [];
    for (const F of BOOK.nihul.flags) {
      const id = F.station, g = F.game, r = F.region;
      const f = { id, station: id, x: F.x, z: F.z, region: r, game: g === 'quarry' ? 'bkia' : g, name: '', state: 'free', conds: [], go: null, show: true, title: '' };
      const k = f.game; f.title = TITLES[k] || '';
      const open = r === 'w' ? true : M.regionOpen(r);
      const regionN = RN(r === 'w' ? 'sw' : r);
      if (g === 'quarry') {
        const want = ON_REGIONS.some((q) => M.regionOpen(q) && !M.wallDone(q));
        f.name = 'המחצבה';
        f.conds = [{ ok: want, txt: want ? 'יש חומה שמחכה לאבנים' : 'כל החומות עומדות: אין צורך באבנים' }, { ok: (st.blocks | 0) < 3, txt: `אבנים מחכות בחצר: ${st.blocks | 0}` }];
        f.state = !want ? 'free' : nowSt.bkia === id && canK('bkia') ? 'ready' : 'free';
        f.go = want ? 'bkia' : null;
        if (!ON_REGIONS.some((q) => !M.wallDone(q))) f.state = 'seal';
      } else if (g === 'bkia') {
        f.name = `הסלע ב${regionN}`;
        const done = M.rockDone(r);
        f.conds = [{ ok: open, txt: open ? 'האזור פתוח' : lockWhy(M, r) }, { ok: done, txt: done ? 'הסלע נבקע' : 'הסלע עוד לא נבקע' }];
        f.state = done ? 'seal' : !open ? 'free' : nowSt.bkia === id && canK('bkia') ? 'ready' : 'free';
        f.go = !done && open ? 'bkia' : null; f.prefer = r;
        if (!NEED[r] || !NEED[r].rock) f.show = false;
      } else if (g === 'hovala') {
        f.name = 'הדרך מהמחצבה';
        const here = nowSt.hovala === id, any = !!nowSt.hovala;
        const wantWall = ON_REGIONS.some((q) => M.regionOpen(q) && !M.wallDone(q) && ((st.regions[q] && st.regions[q].pile) | 0) < 1);
        // (only the road where the transport works now shows its flag; with no transport at all, the first road shows why)
        f.show = here || (!any && id === (wantWall ? 'road:n' : '__none'));
        f.conds = [{ ok: (st.blocks | 0) > 0, txt: (st.blocks | 0) > 0 ? `יש ${st.blocks} אבנים בחצר המחצבה` : 'אין אבן בחצר המחצבה', fix: 'bkia', fixN: 'מבקעים את הסלע במחצבה' }, { ok: wantWall, txt: wantWall ? 'חומה מחכה לאבן' : 'בכל חומה יש אבן מחכה' }];
        f.state = here && canK('hovala') ? 'ready' : !(st.blocks | 0) && wantWall ? 'lack' : 'free';
        f.go = 'hovala';
      } else if (g === 'choma') {
        f.name = `החומה ב${regionN}`;
        const R = st.regions[r] || {}, done = M.wallDone(r);
        f.conds = [
          { ok: open, txt: open ? 'האזור פתוח' : lockWhy(M, r) },
          ...(NEED[r].rock ? [{ ok: M.rockDone(r), txt: M.rockDone(r) ? 'הסלע נבקע' : 'הסלע עוד לא נבקע', fix: 'bkia', fixN: 'מותחים חבל לסימון, ואז מבקעים את הסלע' }] : []),
          { ok: (R.pile | 0) > 0, txt: (R.pile | 0) > 0 ? `יש ${R.pile} אבנים בערימה` : 'אין אבן בערימה ליד החומה', fix: (st.blocks | 0) > 0 ? 'hovala' : 'bkia', fixN: (st.blocks | 0) > 0 ? 'מביאים אבן מהמחצבה' : 'בוקעים אבן במחצבה' },
          { ok: true, txt: `נבנו ${R.courses | 0} מתוך ${NEED[r].courses} נדבכים`, info: 1 },
        ];
        f.state = done ? 'seal' : !open ? 'free' : (R.pile | 0) < 1 ? 'lack' : nowSt.choma === id && canK('choma') ? 'ready' : 'ready';
        f.go = 'choma'; f.prefer = r;
      } else if (g === 'miluy') {
        f.name = `העמק ב${regionN}`;
        const R = st.regions[r] || {}, done = M.fillDone(r), safe = M.safeOf(r), room = safe.some((h, i) => (R.cols || [])[i] < h - 1e-6) || (M.wallDone(r) && !R.stable);
        f.conds = [
          { ok: open, txt: open ? 'האזור פתוח' : lockWhy(M, r) },
          { ok: (R.courses | 0) > 0, txt: (R.courses | 0) > 0 ? 'יש נדבכים בחומה שמחזיקים את המילוי' : 'אין עדיין נדבך בחומה', fix: 'choma', fixN: 'בונים נדבך בחומה' },
          { ok: room, txt: room ? 'קו הבטיחות גבוה מהמילוי' : 'המילוי הגיע לקו הבטיחות: צריך עוד נדבך', fix: 'choma', fixN: 'בונים עוד נדבך' },
        ];
        f.state = done ? 'seal' : !open ? 'free' : !room || !(R.courses | 0) ? 'lack' : 'ready';
        f.go = 'miluy'; f.prefer = r;
      }
      if (act && act.station === id) f.state = 'me';
      if (crews[id]) f.state = f.state === 'me' ? 'me' : 'crew';
      // the work that frees it: the first ✗ with a fix, else its own work when it is ready
      const bad = f.conds.find((c) => !c.ok && c.fix);
      f.fix = f.state === 'ready' ? { k: f.go, n: f.title, prefer: f.prefer } : bad ? { k: bad.fix, n: bad.fixN, prefer: r === 'w' ? 'sw' : r } : f.go && open && f.state !== 'seal' ? { k: f.go, n: f.title, prefer: f.prefer } : null;
      f.stuck = f.state === 'lack' || (f.state === 'free' && !open);
      f.label = label(r === 'w' ? 'sw' : r, M, act);
      out.push(f);
    }
    return out;
  }
  function lockWhy(M, r) {
    if (r === 's') return 'הדרך לדרום נפתחת אחרי שבוקעים את הסלע בדרום־מערב';
    if (r === 'e') return 'המזרח נפתח אחרי שאזור ראשון הושלם';
    if (r === 'n') return 'ראש ההר בצפון נפתח אחרי שני אזורים';
    return 'האזור עוד סגור';
  }

  /* ───────── Rosh Chodesh (§5) and the half shekel (§6.4) ───────── */
  /** the box of this month: { key, isRC, days (to the next Rosh Chodesh), paid } */
  function rcBox() {
    const t = now(), h = heb(t); if (!h) return null;
    const isRC = h.day === 1 || h.day === 30;
    const keyOf = (x) => { const a = heb(x); if (!a) return ''; const b = a.day === 30 ? heb(x + DAY) : a; return `${b.year}-${b.month}`; };
    let days = 0, k = keyOf(t);
    if (!isRC) { for (let i = 1; i <= 31; i++) { const a = heb(t + i * DAY); if (a && (a.day === 1 || a.day === 30)) { days = i; k = keyOf(t + i * DAY); break; } } }
    const nm = (() => { const tt = isRC ? t : t + days * DAY, a = heb(tt), b = a && a.day === 30 ? heb(tt + DAY) : a; return b ? b.monthHe : ''; })();
    return { key: k, isRC, days, paid: N().rc.paid.includes(k), d: RC_DINARS, month: nm };
  }
  function openRC() {
    const x = rcBox(), b = b141(); if (!x || !b) return { ok: false };
    if (!x.isRC) return { ok: false, notYet: true, days: x.days };
    if (x.paid) return { ok: true, again: true, d: 0 };
    if (rest()) return { ok: false, closed: true };
    if (!grant(b, 'rc150:' + x.key, x.d)) { N().rc.paid.push(x.key); return { ok: true, again: true, d: 0 }; }
    N().rc.paid.push(x.key); if (N().rc.paid.length > 24) N().rc.paid.shift();
    return { ok: true, d: x.d };
  }
  /** the real Adar (Adar in a plain year, Adar II in a leap year): the token waits until he lays it */
  function adar() { const h = heb(now()); if (!h) return null; const on = h.month === 'Adar' || h.month === 'AdarII'; return { on, year: h.year, placed: N().adar.years.includes(h.year), monthHe: h.monthHe }; }
  function placeShekel() { const a = adar(); if (!a || !a.on) return { ok: false }; if (a.placed) return { ok: true, again: true }; if (rest()) return { ok: false, closed: true }; N().adar.years.push(a.year); return { ok: true }; }

  /* ───────── the contributions (table 2) and the national project (view only until the server) ───────── */
  function contrib() {
    const n = N(), b = b141() || {};
    return { hands: n.contrib.hands | 0, supply: n.contrib.supply | 0, help: n.contrib.help | 0, seals: Math.max(0, b.seals | 0), heritage: n.heritage, ev: n.ev.slice(0, 20) };
  }

  return { get n() { return N(); }, count, observe, week, claimWeek, store, mats, kamut, label, flags, rcBox, openRC, adar, placeShekel, contrib, weekKey: () => weekKey(now()) };
}
