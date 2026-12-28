/* ── build 161 ── h161/m-cards5.js — the four cards of rank 5 (spec §4.2 families 9–12; wave 5 nusach 1 §ו–ט + nusach 2 §4–7; tools
 * נזיר 9.2/9.2, מצורע 9.3/9.2, בכור ומעשר 9.2/9.3, צירופים 9.1/9.1). Pure. No new verb: each card's NEW thing is its law.
 * ── נזיר (Numbers 6:13–20; Nazir 6:7–9 ✓; Middot 2:5 ✓ the Nazirites' chamber "ששם הנזירים מבשלים את שלמיהם ומגלחים את שערם
 *    ומשלחים תחת הדוד"): SORT the three (a ewe = chatat, a lamb = olah, a ram = shelamim) and the basket onto their shelves (C: two lambs
 *    and no ram → returned); CONFIRM each with ONE touch where it is done (chatat on the horns above, olah below, shelamim anywhere in the
 *    court) — עוזר ההר does the rest; THE SHAVE, the heart: one long pass, then three exact ones following the head's curve; the hair
 *    gathered in the palm and sent UNDER THE CAULDRON (the fire flares); THE WAVING (the cooked shoulder, a loaf and a wafer on his palms).
 * ── מצורע (Leviticus 14:10–20; Negaim 14:7–10 ✓): THE EIGHTH DAY at Nikanor's gate: identify rich (three lambs and a log) / poor (a
 *    lamb, two birds and a log); the asham and the log WAVED; THE THREE POINTS in the lens — the RIGHT ear's lobe, the RIGHT thumb, the
 *    RIGHT big toe OF THE LEPER, who stands FACING the child (his right is on the child's left: the trap); THE OIL: from the log into the
 *    priest's left palm, SEVEN sprinklings toward the Holy of Holies, a dip for each (Negaim 14:10 ✓ "על כל הזיה טבילה" — checked on Sefaria
 *    in rule 67 r1; in play the dip and the sprinkle are ONE stroke from the palm upward); oil on the three points over the blood; the rest
 *    on his head. The chatat and the olah: עוזר ההר.
 * ── בכור ומעשר (Zevachim 5:8 ✓ "הבכור והמעשר... מתן אחת, ובלבד שיתן כנגד היסוד... ונאכלין בכל העיר לכל אדם... ליום ולילה"; the
 *    bechor to the priests; Bechorot 9:7 ✓ the tenth marked in red; Middot 3:1 ✓ no yesod under the SE horn): IDENTIFY (a red stripe =
 *    maaser; an Israelite handing the rope to a priest = bechor); ONE GIFT, low, on the wall WHERE THE YESOD IS (not the SE corner: he
 *    stands there at B–C and must move); WHO EATS. C: a bechor with a blemish is not offered: it goes with the priest (eaten in its
 *    blemish, Bechorot 4–5) — "out".
 * ── צירופים: SORT what the man brought onto the shelves (a thing with no shelf goes back), then ORDER the shelves as the source says;
 *    then one key touch each. Three cases: the poor leper (Lev. 14:21–22: the asham first, then chatat, olah), the defiled Nazirite
 *    (Num. 6:10–12; Nazir 6:6: two birds, chatat then olah, and a lamb for an asham; NO hair under the cauldron), two offerings for one
 *    man (Zevachim 10:2 ✓ "חטאת קודמת לעולה"). */
import { base, by } from './m-common.js';

export function makeNazir(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const items = lv === 3 && n % 2 === 0 ? ['kivsa', 'keves', 'keves', 'sal'] : ['kivsa', 'keves', 'ayil', 'sal'];
  const SHELF = { kivsa: 'chatat', keves: 'olah', ayil: 'shelamim', sal: 'sal' };
  const M = base(o, { phase: 'sort', items, placed: [], sortErr: 0, returned: false, conf: 0, confErr: 0, zones: { long: 0, right: 0, left: 0, back: 0 }, shaveErr: 0, hair: false, waves: [], waveErr: 0 });
  M.max = o.scoreless ? 0 : 160;
  M.wrongSet = () => items.filter((x) => x === 'keves').length > 1;
  M.sort = (j, shelf) => {
    if (M.phase !== 'sort') return null;
    const it = M.items[j]; if (!it || M.placed.includes(j)) return null;
    if (shelf === 'back') { if (M.wrongSet() && it === 'keves' && !M.returned) { M.returned = true; M.placed.push(j); M.items[j] = 'ayil*'; M.emit({ k: 'swap' }); return 'ok'; } M.sortErr++; M.emit({ k: 'keep' }); return 'wrong'; }
    if (M.wrongSet() && !M.returned && it === 'keves' && M.placed.some((q) => M.items[q] === 'keves')) { M.sortErr++; M.emit({ k: 'twoLambs' }); return 'wrong'; }
    if (SHELF[it] !== shelf) { M.sortErr++; M.emit({ k: 'shelf', it }); return 'wrong'; }
    M.placed.push(j); M.emit({ k: 'placed', it, shelf });
    if (M.placed.length === M.items.length) { M.add(by(M.sortErr, 1), 'sort'); M.phase = 'confirm'; M.emit({ k: 'confirm' }); }
    return 'ok';
  };
  const CONF = [['chatat', 'up'], ['olah', 'down'], ['shelamim', 'azara']];
  M.confNow = () => CONF[M.conf] || null;
  M.confirm = (where) => {
    if (M.phase !== 'confirm') return null;
    const [, ok] = CONF[M.conf]; if (where !== ok) { M.confErr++; M.emit({ k: 'stop', what: CONF[M.conf][0] }); return 'wrong'; }
    M.emit({ k: 'done1', what: CONF[M.conf][0] }); M.conf++;
    if (M.conf >= CONF.length) { M.add(by(M.confErr, 1), 'confirm'); M.phase = 'shave'; M.emit({ k: 'shave' }); }
    return 'ok';
  };
  /** one pass of the razor over a zone; `straight` 0..1 = how well it followed the curve (a pass under 0.55 leaves a tuft: again) */
  M.pass = (zone, straight) => {
    if (M.phase !== 'shave' || !(zone in M.zones) || M.zones[zone]) return null;
    if (zone !== 'long' && !M.zones.long) return 'first';
    if (straight < 0.55) { M.shaveErr++; M.emit({ k: 'tuft', zone }); return 'tuft'; }
    M.zones[zone] = 1; M.emit({ k: 'clean', zone });
    if (Object.values(M.zones).every(Boolean)) { M.phase = 'fire'; M.emit({ k: 'hair' }); }
    return 'ok';
  };
  M.hairTo = (where) => { if (M.phase !== 'fire') return null; if (where !== 'fire') { M.shaveErr++; M.emit({ k: 'notThere' }); return 'wrong'; } M.hair = true; M.add(by(M.shaveErr, 1), 'shave'); M.phase = 'wave'; M.emit({ k: 'flare' }); return 'ok'; };
  const WAVE = ['out', 'in', 'up', 'down'];
  M.wave = (dir) => { if (M.phase !== 'wave') return null; if (dir !== WAVE[M.waves.length]) { M.waveErr++; M.emit({ k: 'again' });   /* (rule 67 r1 ChatGPT: a wrong swipe undoes only itself) */ return 'wrong'; } M.waves.push(dir); M.emit({ k: 'wave', n: M.waves.length }); if (M.waves.length === 4) { M.add(by(M.waveErr, 1), 'wave'); M.emit({ k: 'wine' }); return M.finish(); } return 'ok'; };
  return M;
}

export const POINTS = Object.freeze(['ear', 'thumb', 'toe']);
export function makeMetzora(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const rich = lv === 1 ? true : n % 2 === 0;
  const M = base(o, { phase: lv === 1 ? 'wave' : 'id', rich, idErr: 0, waves: 0, blood: [], bloodErr: 0, sprinkles: 0, dipped: false, sprErr: 0, oil: [], oilErr: 0 });
  M.max = o.scoreless ? 0 : 160;
  M.say = (what) => { if (M.phase !== 'id') return null; if ((what === 'rich') !== M.rich) { M.idErr++; M.emit({ k: 'look' }); return 'wrong'; } M.emit({ k: 'id', rich: M.rich }); M.phase = 'wave'; return 'ok'; };
  M.wave = () => { if (M.phase !== 'wave') return null; M.waves++; M.emit({ k: 'waved', n: M.waves }); if (M.waves >= 2) { M.add(by(M.idErr, 0), 'id'); M.phase = 'blood'; M.emit({ k: 'lens' }); } return 'ok'; };
  /** a touch at a point; `side` = HIS side ('R' | 'L'), as the act maps the screen to the leper facing the child */
  M.touch = (part, side) => {
    const ph = M.phase; if (ph !== 'blood' && ph !== 'oil') return null;
    const list = ph === 'blood' ? M.blood : M.oil, want = POINTS[list.length];
    if (part !== want || side !== 'R') { if (ph === 'blood') M.bloodErr++; else M.oilErr++; M.emit({ k: side !== 'R' ? 'leftSide' : 'order', part }); return 'wrong'; }
    list.push(part); M.emit({ k: ph === 'blood' ? 'dab' : 'anoint', part });
    if (list.length === 3) {
      if (ph === 'blood') { M.add(by(M.bloodErr, 1), 'blood'); M.phase = 'sprinkle'; M.emit({ k: 'palm' }); }
      else { M.add(by(M.oilErr, 1), 'oil'); M.phase = 'head'; M.emit({ k: 'head' }); }
    }
    return 'ok';
  };
  M.dip = () => { if (M.phase !== 'sprinkle') return null; if (M.dipped) return 'wet'; M.dipped = true; M.emit({ k: 'dip' }); return 'ok'; };
  M.sprinkle = (dir) => {
    if (M.phase !== 'sprinkle') return null;
    if (!M.dipped) { M.sprErr++; M.emit({ k: 'dipFirst' }); return 'wrong'; }
    if (dir !== 'west') { M.sprErr++; M.dipped = false; M.emit({ k: 'west' }); return 'wrong'; }
    M.dipped = false; M.sprinkles++; M.emit({ k: 'drop', n: M.sprinkles });
    if (M.sprinkles >= 7) { M.add(by(M.sprErr, 1), 'seven'); M.phase = 'oil'; M.emit({ k: 'oilOn' }); }
    return 'ok';
  };
  M.headOil = () => { if (M.phase !== 'head') return null; M.emit({ k: 'pure' }); return M.finish(); };
  return M;
}

export function makeBechor(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const herd = lv === 1 ? [n % 2 ? 'maaser' : 'bechor'] : lv === 2 ? ['bechor', 'maaser'] : (n % 2 ? ['maaser', 'mum'] : ['mum', 'bechor', 'maaser']).slice(0, 2);
  const M = base(o, { phase: 'id', herd, hi: 0, idErr: 0, at: lv === 1 ? 'w' : 'se', wallErr: 0, eatErr: 0, scored: 0 });
  M.max = o.scoreless ? 0 : herd.reduce((s, h) => s + (h === 'mum' ? 40 : 120), 0);
  M.now = () => M.herd[M.hi];
  M.say = (what) => {
    if (M.phase !== 'id') return null;
    const h = M.now();
    if (h === 'mum') { if (what === 'out') { M.add(40, 'mum'); M.emit({ k: 'blemish' }); return M.nextH(); } M.idErr++; M.emit({ k: 'look', h }); return 'wrong'; }
    if (what !== h) { M.idErr++; M.emit({ k: 'look', h }); return 'wrong'; }
    M.add(by(M.idErr, 0), 'id'); M.idErr = 0; M.phase = 'blood'; M.emit({ k: 'wall' }); return 'ok';
  };
  M.moveTo = (side) => { if (M.phase !== 'blood') return null; M.at = side; M.emit({ k: 'walk', side }); return 'ok'; };
  /** the one gift, low on the wall where he stands: over the yesod (north, west, south — not the SE corner) */
  M.give = () => {
    if (M.phase !== 'blood') return null;
    if (M.at === 'se') { M.wallErr++; M.emit({ k: 'noYesod' }); return 'wrong'; }
    M.add(by(M.wallErr, 0), 'blood'); M.wallErr = 0; M.phase = 'eat'; M.emit({ k: 'gift' }); return 'ok';
  };
  M.eatBy = (who) => {
    if (M.phase !== 'eat') return null;
    const ok = M.now() === 'bechor' ? 'kohen' : 'owner';
    if (who !== ok) { M.eatErr++; M.emit({ k: 'notHim', who }); return 'wrong'; }
    M.add(by(M.eatErr, 0), 'eat'); M.eatErr = 0; M.emit({ k: 'feast', who }); return M.nextH();
  };
  M.nextH = () => { M.hi++; if (M.hi >= M.herd.length) return M.finish(); M.phase = 'id'; M.at = lv === 1 ? 'w' : 'se'; M.emit({ k: 'next' }); return 'next'; };
  return M;
}

/** the three cases: what he brought, what each is, and the order the source gives */
export const CASES = Object.freeze({
  metzoraAni: { who: 'מצורע עני', items: ['keves', 'tor', 'tor'], as: ['asham', 'chatat', 'olah'], order: ['asham', 'chatat', 'olah'], src: 'ויקרא יד, כא–כב' },
  nazirTamei: { who: 'נזיר שנטמא', items: ['tor', 'tor', 'keves'], as: ['chatat', 'olah', 'asham'], order: ['chatat', 'olah', 'asham'], src: 'במדבר ו, י–יב; נזיר ו, ו' },
  shnayim: { who: 'שני קרבנות לאיש אחד', items: ['keves', 'seira'], as: ['olah', 'chatat'], order: ['chatat', 'olah'], src: 'זבחים י, ב' },
});
export function makeTzeruf(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const key = ['metzoraAni', 'nazirTamei', 'shnayim'][n % 3 === 2 || lv === 1 ? n % 3 : (n + lv - 1) % 3], C = CASES[key];
  const items = C.items.map((it, j) => ({ it, as: C.as[j] }));
  if (lv === 3) items.push({ it: key === 'nazirTamei' ? 'ayil' : 'log2', as: null });   // (C: one thing too many: back to him)
  const M = base(o, { phase: 'sort', key, C, items, placed: {}, back: [], sortErr: 0, row: [], orderErr: 0, acts: 0, actErr: 0 });
  M.max = o.scoreless ? 0 : 80;   // (rule 67 r1, Gemini: the order itself locks the card — no second confirm touch per offering)
  M.sort = (j, shelf) => {
    if (M.phase !== 'sort' || M.placed[j] || M.back.includes(j)) return null;
    const x = M.items[j]; if (!x) return null;
    if (shelf !== 'back' && x.as && x.as !== shelf) { const y = M.items.find((q, i) => i !== j && !M.placed[i] && !M.back.includes(i) && q.it === x.it && q.as === shelf); if (y) { y.as = x.as; x.as = shelf; } }   // (bodkim 16: two birds of one kind: he may take either for either)
    if (shelf === 'back') { if (x.as) { M.sortErr++; M.emit({ k: 'keep' }); return 'wrong'; } M.back.push(j); M.emit({ k: 'returned' }); }
    else { if (x.as !== shelf) { M.sortErr++; M.emit({ k: 'shelf' }); return 'wrong'; } M.placed[j] = shelf; M.emit({ k: 'placed', shelf }); }
    if (Object.keys(M.placed).length + M.back.length === M.items.length) { M.add(by(M.sortErr, 1), 'sort'); M.phase = 'order'; M.emit({ k: 'order' }); }
    return 'ok';
  };
  M.shelves = () => [...new Set(Object.values(M.placed))];
  /** the next shelf in the row (right to left) */
  M.next = (shelf) => {
    if (M.phase !== 'order') return null;
    if (shelf !== C.order[M.row.length]) { M.orderErr++; M.emit({ k: 'before', want: C.order[M.row.length] }); return 'wrong'; }
    M.row.push(shelf); M.emit({ k: 'click', shelf });
    if (M.row.length === C.order.length) { M.add(by(M.orderErr, 0), 'order'); M.emit({ k: 'reader' }); return M.finish(); }
    return 'ok';
  };
  const WHERE = { chatat: 'up', olah: 'down', asham: 'down' };
  M.actNow = () => C.order[M.acts];
  M.act = (where) => {
    if (M.phase !== 'act') return null;
    if (where !== WHERE[M.actNow()]) { M.actErr++; M.emit({ k: 'stop' }); return 'wrong'; }
    M.acts++; M.emit({ k: 'did', what: C.order[M.acts - 1] });
    if (M.acts >= C.order.length) { M.add(by(M.actErr, 1), 'act'); M.emit({ k: 'reader' }); return M.finish(); }
    return 'ok';
  };
  return M;
}
