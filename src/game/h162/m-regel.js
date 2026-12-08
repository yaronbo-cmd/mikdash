/* ── build 162 ── h162/m-regel.js — the regel's two (wave 6 nusach 1 §ח–ט + nusach 2 + the round-3 fixes; tools ח 9.3/9.2, ט 9.2/9.2).
 * Pure, no randomness, no clock.
 * ── ח תור הרגל (Chagigah 1:1–5 ✓): a family at the gate with its animals. Two needs that clash, both SEEN: the family's PURSE empties with
 *    every animal bought (coins leave it), and the family's TABLE in Jerusalem must fill, a plate for each eater (grandma with an empty
 *    plate = not enough meat for the simcha). Each animal has its price and its meat: a bull empties much and fills many plates, a lamb
 *    little and few; an olah fills no plate (all for the altar). The child chooses WHICH animals and WHERE (altar / table / home). A rich
 *    small family that gave the altar little: the purse stays round and the memune lifts a brow (Chagigah 1:5 — no formula; several
 *    good splits pass). THE KOHEN DOES NOT LEAN (the owner leans, seen). One kohen act per family: the olah's throw; the shelamim's
 *    TENUFAH — "כהן מניח ידו תחת יד הבעלים ומניף" (Menachot 61b ✓): both thumbs under the father's hands: out, back, up, down. THE COINS
 *    (Chagigah 1:3 ✓, fixed in round 3): re'iyah and chagigah from chulin; simchah may come from maaser sheni — level C, two purses.
 *    Three queues without a clock; at the end the table of the Panim is lifted ("ראו חיבתכם לפני המקום", Chagigah 26b).
 * ── ט לוח הרגל של המשפחה: placing tiles on a strip of days (Railbound / Unpacking). Three rules, each seen in the material:
 *    1. Shabbat takes no re'iyah or chagigah (they do not override Shabbat — the rule as the tools fixed it; the other tiles of the
 *       strip are individual offerings too, so the cold smooth stone takes none of them): the tile slides off. Deferred, not lost —
 *       "חוגג את כל הרגל" (Chagigah 1:6 ✓).
 *    2. Shelamim are eaten "לשני ימים ולילה אחד", a todah "ליום ולילה" (Zevachim 5:6–7 ✓): a shelamim tile covers two days of simchah,
 *       a todah one. Goal: no day of the regel without simchah meat.
 *    3. The same day: chatat, olah, shelamim (Zevachim 10:2 ✓), top to bottom in the slot.
 *    Feedback WHILE dragging, no text, no numbers: an open day's stone warms gold and rises; Shabbat's is smooth and cool; a day already
 *    covered shows a small laid table. */
import { base, clamp } from '../h160/m-common.js';

/* ───────── ח תור הרגל ───────── */
export const BEAST = Object.freeze({ par: { cost: 4, meat: 6, he: 'פר' }, keves: { cost: 1, meat: 2, he: 'כבש' } });
/** the families of each level: eaters (plates), the purse (coins), the animals in the market; C adds a maaser purse */
export function familiesOf(lv) {
  const A = { he: 'משפחה מן הגליל', eaters: 6, purse: 5, beasts: ['par', 'keves', 'keves', 'keves', 'keves'] };       // (many eaters, little money)
  const B = { he: 'סוחר מיפו ואשתו', eaters: 2, purse: 9, beasts: ['par', 'par', 'keves', 'keves', 'keves'] };         // (rich and small: the altar should get more)
  const C = { he: 'משפחה מבית לחם', eaters: 4, purse: 6, beasts: ['par', 'keves', 'keves', 'keves', 'keves'] };
  if (lv === 1) return [A];
  if (lv === 2) return [A, B, C];
  return [{ ...A, maaser: 3 }, { ...B, maaser: 2 }, { ...C, maaser: 4 }];
}
export const TNUFA = Object.freeze(['out', 'in', 'up', 'down']);   // (מוליך ומביא, מעלה ומוריד)
export function makeRegel(o = {}) {
  const lv = o.lv | 0 || 1, fams = familiesOf(lv);
  const M = base(o, { phase: 'choose', fams, fi: 0, put: [], pay: [], bounces: 0, kohen: [], kohenErr: 0, lifted: false });
  M.max = o.scoreless ? 0 : fams.length * 80 + 40;
  M.fam = () => M.fams[M.fi];
  const reset = () => { const F = M.fam(); M.put = F.beasts.map(() => 'home'); M.pay = F.beasts.map(() => 'chulin'); M.bounces = 0; M.kohen = []; M.kohenErr = 0; };
  reset();
  /** where animal j goes: 'olah' (altar), 'chagiga' / 'simcha' (the table), 'home' */
  M.place = (j, where) => { if (M.phase !== 'choose' || M.put[j] == null) return null; M.put[j] = where; M.emit({ k: 'placed', j, where }); return where; };
  /** C: which purse pays for animal j */
  M.payFrom = (j, purse) => { if (M.phase !== 'choose' || lv < 3) return null; M.pay[j] = purse; return purse; };
  /** what the child SEES as he places: coins left in each purse, plates filled, the altar's share */
  M.view = () => {
    const F = M.fam(); let chulin = F.purse, maaser = F.maaser | 0, plates = 0, olot = 0, tables = 0, chag = 0, wrongPurse = 0;
    F.beasts.forEach((b, j) => {
      const w = M.put[j]; if (w === 'home') return; const B = BEAST[b];
      if (lv >= 3 && M.pay[j] === 'maaser') { maaser -= B.cost; if (w !== 'simcha') wrongPurse++; } else chulin -= B.cost;
      if (w === 'olah') olot++; else { plates += B.meat; tables++; if (w === 'chagiga' || lv < 3) chag++; }
    });
    return { chulin, maaser, plates, eaters: F.eaters, olot, tables, chag, wrongPurse, empty: Math.max(0, F.eaters - plates), round: chulin > F.purse / 2 };
  };
  /** send the family in: the material says what is wrong (a torn purse, an empty plate, no olah, a maaser coin for a re'iyah) */
  M.send = () => {
    if (M.phase !== 'choose') return null; const v = M.view(), F = M.fam();
    const why = v.chulin < 0 || v.maaser < 0 ? 'purse' : v.olot < 1 ? 'noOlah' : v.chag < 1 ? 'noChagiga' : v.empty > 0 ? 'emptyPlate' : v.wrongPurse ? 'maaser' : null;
    if (why) { M.bounces++; M.emit({ k: 'bounce', why }); return why; }
    const brow = v.round && F.purse >= 8;   // (a rich family with a full purse: the memune lifts a brow — still accepted)
    M.add(M.bounces === 0 && !brow ? 40 : M.bounces <= 1 ? 20 : 10, 'family'); if (brow) M.emit({ k: 'brow' });
    M.emit({ k: 'enter', fam: M.fi, olot: v.olot, tables: v.tables });
    M.phase = 'kohen'; return 'enter';
  };
  /** the kohen's one act: the olah's throw ('zerika') or the tenufah's four moves under the owner's hands */
  M.act = (what) => {
    if (M.phase !== 'kohen') return null;
    const v = M.view(), shel = v.tables > 0;
    if (!shel) { if (what !== 'zerika') { M.kohenErr++; return 'wrong'; } M.add(40, 'kohen'); return M.nextFam(); }
    if (what === 'smicha') { M.kohenErr++; M.emit({ k: 'ownerLeans' }); return 'owner'; }   // (the kohen does not lean: the owner does)
    const want = TNUFA[M.kohen.length];
    if (what !== want) { M.kohenErr++; M.emit({ k: 'wave', ok: false, want }); return 'wrong'; }
    M.kohen.push(what); M.emit({ k: 'wave', ok: true, n: M.kohen.length });
    if (M.kohen.length === TNUFA.length) { M.add(M.kohenErr === 0 ? 40 : M.kohenErr <= 1 ? 20 : 10, 'tnufa'); return M.nextFam(); }
    return 'ok';
  };
  M.nextFam = () => { M.emit({ k: 'familyOut', fam: M.fi }); M.fi++; if (M.fi >= M.fams.length) { M.phase = 'lift'; M.emit({ k: 'liftTable' }); return 'lift'; } M.phase = 'choose'; reset(); return 'next'; };
  /** the regel's moment: both thumbs lift the table; the crowd sees the steam */
  M.lift = (h) => { if (M.phase !== 'lift') return null; if (h >= 0.9) { M.lifted = true; M.add(40, 'lift'); M.emit({ k: 'chibah' }); return M.finish(); } return h; };
  M.out = () => ({ fams: M.fams.length });
  return M;
}

/* ───────── ט לוח הרגל ───────── */
export const TILE = Object.freeze({
  reiyah: { he: 'עולת ראייה', order: 1, meat: 0, len: 0 }, chagiga: { he: 'חגיגה', order: 2, meat: 2, len: 2 }, simcha: { he: 'שלמי שמחה', order: 2, meat: 2, len: 2 },
  todah: { he: 'תודה', order: 2, meat: 1, len: 1 }, kinim: { he: 'קן של יולדת', order: 0, meat: 0, len: 0 },
});
/** the strip and the tiles of each level: A three tiles, no Shabbat · B a Shabbat in the middle · C a debt from the year and a todah */
export function stripOf(lv) {
  if (lv === 1) return { days: ['yt', 'ch', 'ch'], tiles: ['reiyah', 'chagiga', 'simcha'] };
  if (lv === 2) return { days: ['yt', 'ch', 'shabbat', 'ch', 'ch'], tiles: ['reiyah', 'chagiga', 'simcha', 'simcha'] };
  return { days: ['yt', 'ch', 'ch', 'shabbat', 'ch', 'ch'], tiles: ['kinim', 'reiyah', 'chagiga', 'simcha', 'simcha', 'todah'] };
}
export function makeRegLuach(o = {}) {
  const lv = o.lv | 0 || 1, S = stripOf(lv);
  const M = base(o, { phase: 'plan', days: S.days, tiles: S.tiles.map((k, i) => ({ id: i, k, day: null })), slides: 0, orderErr: 0, hungry: 0 });
  M.max = o.scoreless ? 0 : 120;
  M.slot = (d) => M.tiles.filter((t) => t.day === d).sort((a, b) => TILE[a.k].order - TILE[b.k].order);
  /** the days that have simchah meat (a shelamim covers its day and the next) */
  M.covered = () => { const c = M.days.map(() => false); for (const t of M.tiles) if (t.day != null) for (let i = 0; i < TILE[t.k].len; i++) if (t.day + i < c.length) c[t.day + i] = true; return c; };
  /** what the strip shows while tile id is dragged over day d: 'open' (warms gold, rises) · 'shabbat' (smooth, cool) · 'covered' (a small table) */
  M.preview = (id, d) => { const t = M.tiles[id]; if (!t || d == null || d < 0 || d >= M.days.length) return null; if (M.days[d] === 'shabbat') return 'shabbat'; return TILE[t.k].meat && M.covered()[d] ? 'covered' : 'open'; };
  /** drop tile id on day d (null = back to the hand) */
  M.drop = (id, d) => {
    if (M.phase !== 'plan') return null; const t = M.tiles[id]; if (!t) return null;
    if (d == null) { t.day = null; M.emit({ k: 'lifted', id }); return 'hand'; }
    if (M.days[d] === 'shabbat') { M.slides++; M.emit({ k: 'slide', id, tile: t.k }); return 'shabbat'; }   // (it slides off: not today — "חוגג את כל הרגל")
    const later = M.tiles.find((q) => q.day === d && TILE[q.k].order > TILE[t.k].order);
    if (later) { M.orderErr++; M.emit({ k: 'order', id, tile: t.k, above: later.k }); return 'order'; }  // (the same day: chatat, olah, shelamim — top to bottom)
    t.day = d; M.emit({ k: 'set', id, d, tile: t.k });
    if (M.tiles.every((q) => q.day != null)) return M.check();
    return 'ok';
  };
  /** all placed: the days light one by one; a day with no meat stays dark (the family is hungry there), and the child moves a tile */
  M.check = () => {
    const c = M.covered(), dark = c.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);   // (Shabbat too needs meat: Friday's shelamim cover it)
    if (dark.length) { M.hungry++; M.emit({ k: 'hungry', days: dark }); return 'hungry'; }
    M.add(M.slides === 0 ? 40 : M.slides <= 1 ? 20 : 10, 'shabbat'); M.add(M.orderErr === 0 ? 40 : M.orderErr <= 1 ? 20 : 10, 'order'); M.add(M.hungry === 0 ? 40 : M.hungry <= 1 ? 20 : 10, 'meat');
    M.emit({ k: 'feast', days: M.days.length }); return M.finish();
  };
  M.out = () => ({ days: M.days.length });
  return M;
}
export { clamp };
