/* ── build 157 ── h157/m-olah.js — the day's work card "עולת נדבה" (docs/specs/shlav-b-he.md §13.2; detail rounds 2–3, card v3,
 * tools 9.2/9.2). The rules. Pure.
 *  1. THE INSPECTION, "find the blemish" (copies Differences – Find Difference: magnify + hints): the owner at the Nikanor gate with a
 *     lamb. The left thumb turns it (yaw), the right brings the torch close: in close light a blemish is MAGNIFIED and plain. The child
 *     taps it → "בעל מום", or taps "תמים". 40 a right decision. THE FIRST CARD EVER is the demo: the lamb has "נפגמה אזנו מן הסחוס"
 *     (Bechorot 6:1 [ב]); the memune first shows a whole ear (on the next owner's lamb in the line); the owner nods, leaves, and comes
 *     back with a second lamb, whole. Later cards (fixed by "לוח היום", no luck): whole at once, or one of: ear, "תבלול" (white
 *     entering the black of the eye, Bechorot 6:2 [ב]), split lip [ב] — and then a whole one. A spot the torch rested on 0.8 s with
 *     nothing in it gets a small "נבדק" spark. No guessing: every blemish is plain in close light.
 *     Wrong "תמים" on a blemished lamb = the memune stops and shows it (0, a stop). Wrong "מום" on a whole one = "בדוק שוב" (0).
 *  2. SEMICHA: both thumbs on the lamb's head together, the same lock as the kiyor (both within LOCK, held HOLD s). 40.
 *  3. THE NORTH: drag owner + lamb to the rings in the north. 40; elsewhere the memune stops and shows (a stop, 10 less: 30).
 *  4. THE SERVICE VESSEL: put the מזרק in the north by the ring (Zevachim 5:4 ✓ "וקבול דמה בכלי שרת בצפון"): ≤ 0.75 amah 40,
 *     ≤ 2 20, south of the altar's line = a stop, again. The blood itself: עוזר ההר behind a linen screen, no score ("דם כן, פגר לא").
 *  5. SALTING on the kevesh (Rambam, Maase HaKorbanot 6:4; Issurei Mizbeach 5:11–13 [א]; Lev 2:13): the linen-wrapped parts lie on the
 *     kevesh; the right thumb drags over the salt cellar and scatters white grains over each part; a part fully covered glints. 40.
 *     (The exact place "מחצי כבש ולמטה במערבו" is Tamid 4:3, said of the Tamid: not shown here as the law of every olah.)
 *  6. ON THE PYRE, an arranging puzzle: each part where THE CHILD'S OWN PYRE burns strong (link.spots from station 7, else from
 *     link.air). heat ≥ .9 = 40, ≥ .5 = 20, else 10. A well-aired pyre takes at once; a choked one smokes and takes slowly.
 *  7. THE END: the owner bows and leaves happy into the small Jerusalem. 40 for a card with no stop. */
export const OLAH = { LOCK: 48, HOLD: 0.6, NEAR: 0.12, DWELL: 0.8, PARTS: 4, RING: 0.75, RING2: 2 };
export const MUMIM = Object.freeze({
  ozen: { name: 'נפגמה אזנו מן הסחוס', src: 'בכורות ו, א', at: { yaw: 0.9, u: 0.78, v: 0.22 } },
  ein: { name: 'תבלול: לבן נכנס לשחור שבעין', src: 'בכורות ו, ב', at: { yaw: -0.5, u: 0.66, v: 0.34 } },
  safa: { name: 'שפה סדוקה', src: 'בכורות ו', at: { yaw: 0.1, u: 0.9, v: 0.5 } },
});
/** the lambs the owner brings, by card number (0 = the demo); fixed */
export function lambsFor(n) {
  if (!n) return [{ mum: 'ozen', demo: true }, { mum: null }];
  const L = [[{ mum: null }], [{ mum: 'ein' }, { mum: null }], [{ mum: null }], [{ mum: 'safa' }, { mum: null }], [{ mum: 'ozen' }, { mum: null }]];
  return L[(n - 1) % L.length].map((q) => ({ ...q }));
}
/** the rings in the north (x, z) and the altar's north line (z ≤ NORTH_Z is north) — the act uses the address book's rings */
import { MK } from '../world/mekomot.js';
export const RINGS = MK.rings;   // (BOOK.sB.olah.rings)
const angDist = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

export function makeOlah(o = {}) {
  const n = o.n | 0, link = o.link || { air: 0, spots: null };
  const lambs = lambsFor(n);
  const spots = (link.spots && link.spots.length ? link.spots : defaultSpots(link.air || 0));
  const M = {
    n, events: [], pts: 0, phase: 'inspect', lamb: 0, lambs, yaw: 0, torch: null, seen: false, checked: [], stops: 0, wrong: 0,
    lock: { L: false, R: false }, hold: 0, salt: Array(OLAH.PARTS).fill(0), placed: [], spots, air: link.air || 0,
    max: o.scoreless ? 0 : 40 * (lambs.length + 3 + 1 + OLAH.PARTS + 1), done: false,
  };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { if (o.scoreless) return; M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  const stop = (why) => { M.stops++; return emit({ k: 'stop', why }); };
  M.cur = () => lambs[M.lamb] || null;
  // 1. inspection
  M.turn = (da) => { if (M.phase === 'inspect') M.yaw += da; return M.yaw; };
  /** torch at (u, v) on the lamb's face-plane (0..1), for dt seconds. Returns what the light shows. */
  M.shine = (u, v, dt = 0) => {
    if (M.phase !== 'inspect') return null;
    const c = M.cur(), m = c && c.mum && MUMIM[c.mum];
    const near = m && angDist(M.yaw, m.at.yaw) < (c.demo ? 1.3 : 0.6) && Math.hypot(u - m.at.u, v - m.at.v) < OLAH.NEAR * (c.demo ? 2 : 1);
    if (near && !M.seen) { M.seen = true; emit({ k: 'magnify', mum: c.mum, name: m.name }); }
    const key = Math.round(u * 8) + ':' + Math.round(v * 8) + ':' + Math.round(M.yaw * 2);
    if (!near) { M.torch = M.torch && M.torch.key === key ? { key, t: M.torch.t + dt } : { key, t: dt }; if (M.torch.t >= OLAH.DWELL && !M.checked.includes(key)) { M.checked.push(key); emit({ k: 'checked', u, v }); } }
    return { near: !!near };
  };
  /** the verdict: 'mum' (tap on the blemish) or 'tamim' */
  M.verdict = (say) => {
    if (M.phase !== 'inspect') return null;
    const c = M.cur(), has = !!(c && c.mum);
    if (say === 'mum' && has) { add(40, 'mum'); emit({ k: 'owner-back', demo: !!c.demo }); M.lamb++; M.seen = false; M.checked = []; M.yaw = 0; return 'right'; }
    if (say === 'tamim' && !has) { add(40, 'tamim'); M.phase = 'semicha'; emit({ k: 'phase', phase: 'semicha' }); return 'right'; }
    M.wrong++;
    if (say === 'tamim') { stop('mum-missed'); emit({ k: 'show', mum: c.mum }); M.seen = true; }
    else emit({ k: 'again', why: 'no-mum' });
    return 'wrong';
  };
  // 2. semicha (the kiyor's lock)
  M.thumb = (side, on, d = 0) => { if (M.phase !== 'semicha') return; M.lock[side] = !!on && d <= OLAH.LOCK; if (!M.lock.L || !M.lock.R) M.hold = 0; };
  M.step = (dt) => {
    if (M.phase === 'semicha' && M.lock.L && M.lock.R) { M.hold += dt; if (M.hold >= OLAH.HOLD) { add(40, 'semicha'); M.phase = 'north'; emit({ k: 'phase', phase: 'north' }); } }
  };
  // 3. to the north
  M.lead = (x, z) => {
    if (M.phase !== 'north') return null;
    if (z <= RINGS.NORTH_Z) { add(M.stops && M.events.some((e) => e.why === 'not-north') ? 30 : 40, 'north'); M.phase = 'mezrak'; emit({ k: 'phase', phase: 'mezrak' }); return 'north'; }
    stop('not-north'); return 'stop';
  };
  // 4. the vessel by the ring
  M.mezrak = (x, z) => {
    if (M.phase !== 'mezrak') return null;
    if (z > RINGS.NORTH_Z) { stop('mezrak-south'); return 'stop'; }
    const d = Math.hypot(x - RINGS.x, z - RINGS.z);
    add(d <= OLAH.RING ? 40 : d <= OLAH.RING2 ? 20 : 10, 'mezrak');
    M.phase = 'blood'; emit({ k: 'phase', phase: 'blood' }); emit({ k: 'helper', what: 'blood', secs: 3 });
    return 'ok';
  };
  /** the act calls it when the helper's 3 s behind the linen screen are over */
  M.bloodDone = () => { if (M.phase === 'blood') { M.phase = 'salt'; emit({ k: 'phase', phase: 'salt' }); } };
  // 5. salting: grains over part i (amount 0..1 per drag pass)
  M.scatter = (i, amount) => {
    if (M.phase !== 'salt' || i < 0 || i >= OLAH.PARTS) return null;
    const was = M.salt[i]; M.salt[i] = Math.min(1, was + Math.max(0, amount));
    if (was < 1 && M.salt[i] >= 1) emit({ k: 'glint', i });
    if (M.salt.every((s) => s >= 1)) { add(40, 'salt'); M.phase = 'pyre'; emit({ k: 'phase', phase: 'pyre' }); }
    return M.salt[i];
  };
  // 6. on the pyre
  M.heatAt = (x) => { let best = null; for (const s of M.spots) if (!best || Math.abs(s.x - x) < Math.abs(best.x - x)) best = s; return best && Math.abs(best.x - x) <= 0.8 ? best.heat : 0.2; };
  M.put = (i, x) => {
    if (M.phase !== 'pyre' || M.placed.some((p) => p.i === i)) return null;
    const h = M.heatAt(x), take = M.air >= 0.66 ? 0.3 : M.air >= 0.33 ? 1 : 2.2;
    M.placed.push({ i, x, h }); add(h >= 0.9 ? 40 : h >= 0.5 ? 20 : 10, 'part');
    emit({ k: 'take', i, x, heat: h, after: take, smoke: M.air < 0.33 });
    if (M.placed.length >= OLAH.PARTS) { M.phase = 'end'; if (!M.stops) add(40, 'clean'); M.done = true; emit({ k: 'phase', phase: 'end' }); emit({ k: 'owner-leaves' }); }
    return h;
  };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1;
    const stars = share >= 0.8 && !M.wrong ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max && !M.wrong, dmg: { light: 0, medium: 0 }, out: { stops: M.stops, wrong: M.wrong } };
  };
  // save points: after the verdict(s), after the semicha, after salting
  M.snapshot = () => (M.phase === 'inspect' ? null : { phase: M.phase === 'blood' ? 'salt' : M.phase, pts: M.pts, stops: M.stops, wrong: M.wrong, lamb: M.lamb, salt: M.salt.slice(), placed: M.placed.slice() });
  M.restore = (d) => { if (!d) return; Object.assign(M, { phase: d.phase, pts: d.pts | 0, stops: d.stops | 0, wrong: d.wrong | 0, lamb: d.lamb | 0 }); M.salt = d.salt || M.salt; M.placed = d.placed || []; };
  return M;
}
/** without a built pyre's spots (the helper built it): spots by the pyre's air share */
export function defaultSpots(air) {
  const h = air >= 0.66 ? 1 : air >= 0.33 ? 0.5 : 0.2;
  return [{ x: 2.1, heat: h }, { x: 2.9, heat: Math.max(h, 0.5) }, { x: 4.5, heat: h }, { x: 5.3, heat: 0.5 }];
}
