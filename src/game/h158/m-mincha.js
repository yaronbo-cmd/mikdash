/* ── build 158 ── h158/m-mincha.js — the work card "מנחת נדבה" (family 3; spec §4.2; wave 2 nusach 2 §ז + round 3 + ChatGPT's
 * condition 4, tools 9.1/9.1). Pure. The card written out in full (§4.1).
 * THE NEW LAW: "אין דם — קמיצה". Menachot 5:8 [ב] (machavat: hard, flat; marcheshet: deep, soft); the five voluntary menachot
 * (Lev 2; Menachot 5:3 [ב]): סולת, מחבת, מרחשת, מאפה תנור חלות, מאפה תנור רקיקים. The kometz = three middle fingers, "not less, not
 * more" (Menachot 1:2 [ב]; Rambam Maase HaKorbanot 13:13 [ב]: "ומוחק באגודלו... מלמעלה ובאצבע קטנה מלמטה"); the frankincense is
 * gathered onto the kometz (Menachot 1:2 [ב] "ומלקט את הלבונה"); the remainder to the kohanim.
 *  1. WHICH MINCHA: level A: the card names it; B, C: the owner brings a vessel and the child names it from five (the lens shows the
 *     vessel's depth and the dough).
 *  2. OIL AND FRANKINCENSE: two drags — the oil over the flour, the frankincense to ONE SIDE (so it can be gathered later).
 *  3. THE KEMITZA, one hand, material that answers (Cooking Mama, forgiving; Unpacking's marked target depth — Gemini r3): the right
 *     thumb drags the hand DOWN into the flour; the depth = the amount. In the lens a spoon with THREE THIN LINES: חסר / קומץ / יתר; the
 *     flour rises in it as the hand goes in, the middle line lights gold when on it; a rising tone and a soft buzz growing near the full;
 *     one soft click when exactly full. CALIBRATION IS CONSISTENT (ChatGPT's condition 4): the drag for a kometz is the same on every
 *     visit with the same vessel; level B/C the vessel changes (a shallow pan, a deep pot) and so the depth: read the vessel.
 *     Release over the line = the excess falls from the sides — a SWIPE of the thumb over the spoon levels it (the real "מוחק"); under =
 *     a hollow shows, try again.
 *  4. THE FRANKINCENSE gathered onto the kometz (drag its grains on), into the service vessel, carried and burnt on the pyre.
 *  5. THE REMAINDER: the tray goes to the kohanim in the court.
 *  END: white smoke rising straight, "ריח ניחוח" in small gold.
 *  SCORE: which 40 (wrong: the memune shows, 10), oil+frankincense 40, kometz 40 (first release in the band or levelled) / 20 / 10,
 *  gathering + burning 40, remainder 40. */
export const MN = { BAND: 0.045, MID: 0.5, LO: 0.4, HI: 0.6, GRAINS: 5 };
export const MINCHOT = Object.freeze({
  solet: { name: 'מנחת סולת', vessel: 'כלי שרת', depth: 160, look: 'סולת ושמן, לא אפויה' },
  machavat: { name: 'מנחת מחבת', vessel: 'מחבת שטוחה', depth: 110, look: 'קשה, שטוחה' },
  marcheshet: { name: 'מנחת מרחשת', vessel: 'מרחשת עמוקה', depth: 210, look: 'רכה, רוחשת' },
  challot: { name: 'מאפה תנור: חלות', vessel: 'תנור', depth: 140, look: 'חלות בלולות בשמן' },
  rekikim: { name: 'מאפה תנור: רקיקים', vessel: 'תנור', depth: 125, look: 'רקיקים משוחים בשמן' },
});
export const MKEYS = Object.freeze(Object.keys(MINCHOT));
export function minchaFor(lv, n) { const order = lv === 1 ? ['solet', 'machavat', 'challot'] : ['marcheshet', 'solet', 'rekikim', 'machavat', 'challot']; return order[n % order.length]; }
export function makeMincha(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, kind = minchaFor(lv, n), V = MINCHOT[kind];
  const M = {
    lv, n, kind, V, events: [], pts: 0, done: false, phase: lv === 1 ? 'oil' : 'which', stops: 0, oil: false, levona: false, depth: 0, tries: 0,
    kometz: null, grains: 0, max: o.scoreless ? 0 : 40 * (lv === 1 ? 4 : 5),
  };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { if (o.scoreless) return; M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  const go = (ph) => { M.phase = ph; emit({ k: 'phase', phase: ph }); };
  if (lv === 1) emit({ k: 'named', kind });
  M.which = (k) => { if (M.phase !== 'which') return null; if (k !== kind) { M.stops++; emit({ k: 'whichStop', got: k, want: kind }); return 'stop'; } add(M.stops ? 10 : 40, 'which'); go('oil'); return 'ok'; };
  M.pour = (what, side) => {
    if (M.phase !== 'oil') return null;
    if (what === 'oil') { M.oil = true; emit({ k: 'oil' }); }
    if (what === 'levona') { if (side !== 'side') { emit({ k: 'levonaMid' }); return 'mid'; } M.levona = true; emit({ k: 'levona' }); }
    if (M.oil && M.levona) { add(40, 'oil'); go('kemitza'); }
    return 'ok';
  };
  /** the hand's depth from the drag (dp down from the touch): the vessel's own calibration */
  M.depthOf = (dy) => Math.max(0, Math.min(1, dy / (V.depth * 2)));
  M.dig = (dy) => { if (M.phase !== 'kemitza') return 0; const d = M.depthOf(dy); if (Math.abs(d - MN.MID) < MN.BAND && Math.abs(M.depth - MN.MID) >= MN.BAND) emit({ k: 'full' }); M.depth = d; return d; };
  M.zone = (d = M.depth) => (d < MN.MID - MN.BAND ? 'less' : d > MN.MID + MN.BAND ? 'more' : 'kometz');
  M.release = () => {
    if (M.phase !== 'kemitza') return null;
    M.tries++; const z = M.zone();
    if (z === 'less') { emit({ k: 'hollow' }); M.depth = 0; return 'less'; }
    M.kometz = z; emit({ k: 'lift', zone: z });
    if (z === 'kometz') { add(M.tries === 1 ? 40 : M.tries === 2 ? 20 : 10, 'kometz'); go('gather'); return 'kometz'; }
    go('wipe'); return 'more';
  };
  /** the thumb's swipe over the spoon: levels the excess (the real "מוחק") */
  M.wipe = () => { if (M.phase !== 'wipe') return null; M.kometz = 'kometz'; emit({ k: 'wiped' }); add(M.tries === 1 ? 40 : 20, 'kometz'); go('gather'); return 'ok'; };
  M.gather = () => { if (M.phase !== 'gather') return null; M.grains++; emit({ k: 'grain', n: M.grains }); if (M.grains >= MN.GRAINS) go('burn'); return M.grains; };
  M.burn = (onPyre) => { if (M.phase !== 'burn') return null; if (!onPyre) return 'miss'; add(40, 'burn'); emit({ k: 'burnt' }); go('rest'); return 'ok'; };
  M.rest = (toKohanim) => { if (M.phase !== 'rest') return null; if (!toKohanim) return 'miss'; add(40, 'rest'); emit({ k: 'eaten' }); M.done = true; go('end'); emit({ k: 'owner-leaves' }); return 'ok'; };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1;
    const stars = share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max, dmg: { light: 0, medium: 0 }, out: { kind } };
  };
  M.snapshot = () => (['gather', 'burn', 'rest'].includes(M.phase) ? { phase: M.phase, pts: M.pts, grains: M.grains } : null);
  M.restore = (d) => { if (!d) return; M.phase = d.phase; M.pts = d.pts | 0; M.grains = d.grains | 0; M.oil = M.levona = true; M.kometz = 'kometz'; };
  return M;
}
