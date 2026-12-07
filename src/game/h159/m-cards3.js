/* ── build 159 ── h159/m-cards3.js — the three work cards of rank 3 (spec §4.2 families 4, 6, 7; wave 3 brainstorm 01 §ו–ח + round 2
 * §4–5; tools 9.0–9.3). Pure. Every card written out in full before code (§4.1).
 * ── תודה (family 4): THE NEW LAW big on top: "ארבעים לחמים, ארבעה מינים" (Menachot 7:1 [ב]: "התודה היתה באה חמש סאין ירושלמיות...
 *    עשרה לכל מין"; Menachot 7:2 [ב] the teruma "אחד מכל קרבן"; Zevachim 5:6 [ב] "נאכלין... ליום ולילה עד חצות").
 *    1. FOUR TRAYS OF TEN (Wilmot's Warehouse): the loaves come in the basket in CLUSTERS of 2–4 of one kind; drag a whole cluster to its
 *       tray; a full tray locks with a click and a flash. The puzzle is the LOOK: חלה (thick, matte), רקיק (thin, oil shines on it),
 *       רבוכה (scalded, shines all over), חמץ (puffed). Level B: two kinds alike to the eye (the lens tells); level C: one cluster lacks a
 *       loaf → one tray stays with an empty slot → hand the basket back to the owner ("חסר").
 *    2. THE TERUMA: one from each tray to the kohen (four drags).
 *    3. THE WAVING (as the shelamim card, short: the child knows it).
 *    4. "עד חצות" (Papers, Please): two time strips at the side — shelamim (two days and a night) and todah (a day and a night until
 *       midnight), sun and moon on them; put the right strip in the owner's hand.
 * ── אשם (family 6): "איל בן שתי סלעים" (Zevachim 5:5 [ב] "אשם... איל בן שתי שנים... כסף שקלים"; Kritot 6 / Rambam Maaseh
 *    haKorbanot 1:14 two sela). Two SEPARATE proofs (round 2 §5):
 *    1. AGE: the lens on horns and teeth, the rule book page beside it (a one-year / a two-year). Say "איל" or "כבש".
 *    2. VALUE: a scale; two fixed sela weights in one pan, the owner's silver in the other; balanced or lower = worth two sela.
 *       Level A both good; level B one of them fails on some visits; level C the fail is fine (a horn almost two years; a pan almost
 *       balanced, the lens on the scale's tongue). A failed proof = "החזר לבעלים" and he brings the right ram.
 *    3. THE NORTH (not "the whole court" of the shelamim: the trap is to be automatic).
 *    4. THE BLOOD as the olah: two gifts that are four, BELOW the line (Zevachim 5:5).
 *    5. WHO EATS: male kohanim, in the court, a day and a night until midnight: the meat goes to the kohanim's bowl IN THE COURT.
 * ── קינים (family 7): "מליקה, ופינה אחרת" (Kinim 1:1 [ב] "חטאת העוף נעשית למטה, ועולת העוף למעלה"; Zevachim 6:4–5 [ב]: chatat
 *    = melika, haza'a and mitzui at the bottom; olah = melika on the top, mitzui only; Middot 3:1 [ב] the red line; the south-west
 *    corner for the chatat, the south-east for the olah of the bird).
 *    1. WHO IS WHAT: the owner names one "לחטאת" (a ribbon). Level B: he named none, so the kohen sets it himself. Level C: two pairs of
 *       two owners got mixed: the lens on a bird shows its owner's mark; sort them to their owners first.
 *    2. MELIKA behind a linen screen (no touch).
 *    3. THE BLOOD ON THE WALL: chatat = LOW, south-west corner, haza'a then mitzui; olah = HIGH (climb to the sovev), south-east, mitzui.
 *    4. END: the olah up to the fire, the chatat to the kohanim. */
const grade = (k) => (k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok');
function base(o, extra) {
  const M = { lv: o.lv | 0 || 1, n: o.n | 0, events: [], pts: 0, done: false, ...extra };
  M.emit = (e) => { M.events.push(e); return e; };
  M.add = (k, why) => { if (o.scoreless) return; M.pts += k; M.emit({ k: 'score', grade: grade(k), n: k, why }); };
  M.result = () => { const share = M.max ? M.pts / M.max : 1; return { stars: share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max, dmg: { light: 0, medium: 0 }, out: { q: share } }; };
  M.snapshot = () => JSON.parse(JSON.stringify({ ...M, events: [] }, (k, v) => (typeof v === 'function' ? undefined : v)));
  M.restore = (s) => { for (const k of Object.keys(s)) if (typeof M[k] !== 'function' && k !== 'events') M[k] = s[k]; };
  return M;
}

/* ───────── תודה ───────── */
export const LECHEM = Object.freeze({
  chala: { name: 'חלות מצה', look: 'עבה, מט' }, rakik: { name: 'רקיקים', look: 'דק, שמן מבריק עליו' },
  revucha: { name: 'רבוכה', look: 'חלוטה, מבריקה כולה' }, chametz: { name: 'חמץ', look: 'תפוח' },
});
export const LK4 = Object.freeze(Object.keys(LECHEM));
/** the basket's clusters: each { id, kind, c }; ten of each kind, in clusters of 2–4; level C one cluster lacks a loaf */
export function basketFor(lv, n) {
  const splits = [[4, 3, 3], [3, 4, 3], [2, 4, 4], [4, 2, 4], [3, 3, 4]];
  const out = [];
  LK4.forEach((kind, i) => splits[(n + i) % splits.length].forEach((c, j) => out.push({ id: kind + j, kind, c })));
  const order = out.map((q, i) => [((i * 7 + n * 3) % out.length) + i / 100, q]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  let missing = null;
  if (lv === 3) { const q = order[(n * 5 + 2) % order.length]; q.c -= 1; missing = q.kind; }
  return { clusters: order, missing, alike: lv >= 2 ? (n % 2 ? ['rakik', 'revucha'] : ['chala', 'chametz']) : null };
}
export function makeTodah(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, B = basketFor(lv, n);
  const M = base(o, { phase: 'sort', clusters: B.clusters, missing: B.missing, alike: B.alike, trays: Object.fromEntries(LK4.map((k) => [k, 0])), locked: [], wrongs: 0, returned: false, teruma: [], waved: false, strip: null, stripTries: 0 });
  M.max = o.scoreless ? 0 : 40 * (4 + (lv === 3 ? 1 : 0) + 3);
  M.left = () => M.clusters.filter((q) => !q.at);
  M.toTray = (id, tray) => {
    const q = M.clusters.find((x) => x.id === id); if (!q || q.at || M.phase !== 'sort') return null;
    if (q.kind !== tray) { M.wrongs++; q.wrong = (q.wrong || 0) + 1; M.emit({ k: 'notThis', id, tray, kind: q.kind }); return 'wrong'; }
    q.at = tray; M.trays[tray] += q.c; M.emit({ k: 'tray', id, tray, c: M.trays[tray] });
    if (M.trays[tray] === 10) { M.locked.push(tray); M.add(M.clusters.some((x) => x.kind === tray && x.wrong) ? 20 : 40, 'tray'); M.emit({ k: 'lock', tray }); }
    return M.afterSort() || 'ok';
  };
  M.afterSort = () => {
    if (M.left().length) return null;
    if (M.missing && !M.returned) { M.emit({ k: 'gap', tray: M.missing }); return 'gap'; }
    M.phase = 'teruma'; M.emit({ k: 'teruma' }); return 'teruma';
  };
  /** level C: hand the basket back ("חסר") — right only when a tray has a gap */
  M.giveBack = () => {
    if (M.phase !== 'sort' || M.returned) return null;
    if (!M.missing || M.left().length) { M.emit({ k: 'notYet' }); return 'wrong'; }
    M.returned = true; M.trays[M.missing] = 10; M.locked.push(M.missing); M.add(M.clusters.some((x) => x.kind === M.missing && x.wrong) ? 20 : 40, 'tray'); M.add(40, 'giveBack'); M.emit({ k: 'returned', tray: M.missing });
    return M.afterSort();
  };
  M.lift = (tray) => {
    if (M.phase !== 'teruma' || M.teruma.includes(tray)) return null;
    M.teruma.push(tray); M.trays[tray]--; M.emit({ k: 'lifted', tray });
    if (M.teruma.length === 4) { M.add(40, 'teruma'); M.phase = 'wave'; M.emit({ k: 'wave' }); }
    return 'ok';
  };
  M.wave = () => { if (M.phase !== 'wave') return null; M.waved = true; M.add(40, 'wave'); M.phase = 'strip'; M.emit({ k: 'strip' }); return 'ok'; };
  M.giveStrip = (which) => {
    if (M.phase !== 'strip') return null;
    if (which !== 'todah') { M.stripTries++; M.emit({ k: 'wrongStrip', which }); return 'wrong'; }
    M.strip = which; M.add(M.stripTries ? 20 : 40, 'chatzot'); M.phase = 'done'; M.done = true; M.emit({ k: 'done' }); return 'done';
  };
  return M;
}

/* ───────── אשם ───────── */
/** the ram at the gate: { age: 2 | 1, horn: 0..1 (how near two years shows), silver: weight in sela units } by level and visit */
export function ramFor(lv, n, second) {
  if (second || lv === 1) return { age: 2, horn: 1, silver: 2 + (n % 3) * 0.25 };
  const fail = lv === 2 ? [null, 'age', null, 'value'][n % 4] : ['age', 'value', 'age', 'value'][n % 4];
  const fine = lv === 3;
  return { age: fail === 'age' ? 1 : 2, horn: fail === 'age' ? (fine ? 0.82 : 0.4) : 1, silver: fail === 'value' ? (fine ? 1.92 : 1.5) : 2 + (n % 2) * 0.5 };
}
export const AS = Object.freeze({ LINE: 1, SELA: 2 });
export function makeAsham(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const M = base(o, { phase: 'age', ram: ramFor(lv, n), swapped: false, said: {}, wrongs: 0, place: null, gifts: [], meat: null });
  M.max = o.scoreless ? 0 : 40 * 5;
  M.okAge = () => M.ram.age === 2;
  M.okValue = () => M.ram.silver >= AS.SELA;
  M.tilt = () => Math.max(-1, Math.min(1, (M.ram.silver - AS.SELA) * 2));   // >0: the silver pan is lower
  /** (rule 67 r1, ChatGPT: horns are no sure sign of age; the permanent incisors are) a one-year has 2 broad permanent incisors, a
   *  two-year 4 [an illustration of the check; the law: Zevachim 5:5]; level C's 'almost' = the next pair just showing, still milk */
  M.teeth = () => (M.ram.age === 2 ? 4 : 2);
  M.lens = (spot) => { if (spot === 'horn' || spot === 'teeth') { M.emit({ k: 'magnify', spot, age: M.ram.age, teeth: M.teeth() }); return M.ram.age; } if (spot === 'tongue') return M.tilt(); return null; };
  function verdict(kind, right) {
    if (!right) { M.wrongs++; M.said[kind] = 'wrong'; M.emit({ k: 'wrongSay', kind }); return 'wrong'; }
    if (M.said[kind] !== 'wrong') M.add(40, kind); else M.add(20, kind);
    M.said[kind] = 'right'; return 'right';
  }
  /** proof 1: say 'ayil' or 'keves' */
  M.sayAge = (say) => {
    if (M.phase !== 'age') return null;
    const r = verdict('age', (say === 'ayil') === M.okAge()); if (r === 'wrong') return r;
    if (!M.okAge()) return swap();
    M.phase = 'value'; M.emit({ k: 'value' }); return 'ok';
  };
  /** proof 2: say 'shaveh' (worth two sela) or 'lo' */
  M.sayValue = (say) => {
    if (M.phase !== 'value') return null;
    const r = verdict('value', (say === 'shaveh') === M.okValue()); if (r === 'wrong') return r;
    if (!M.okValue()) return swap();
    M.phase = 'place'; M.emit({ k: 'place' }); return 'ok';
  };
  function swap() {   // the owner brings the right ram; the proof that passed already stays proven
    M.swapped = true; const was = M.phase; M.ram = ramFor(lv, n, true); M.emit({ k: 'swap', was });
    if (was === 'age') { M.phase = 'value'; M.emit({ k: 'value' }); } else { M.phase = 'place'; M.emit({ k: 'place' }); }
    return 'swap';
  }
  M.toPlace = (area) => {
    if (M.phase !== 'place') return null;
    if (area !== 'north') { M.wrongs++; M.emit({ k: 'stop', area }); M.place = 'stopped'; return 'stop'; }
    M.add(M.place === 'stopped' ? 10 : 40, 'north'); M.place = 'north'; M.phase = 'blood'; M.emit({ k: 'blood' }); return 'ok';
  };
  /** a gift at a corner (ne / sw) at height h (0..2; the line is 1): below the line */
  M.gift = (corner, h) => {
    if (M.phase !== 'blood' || M.gifts.includes(corner)) return null;
    if (h >= AS.LINE) { M.wrongs++; M.emit({ k: 'aboveLine', corner }); M.bloodSlip = true; return 'wrong'; }
    M.gifts.push(corner); M.emit({ k: 'gift', corner });
    if (M.gifts.length === 2) { M.add(M.bloodSlip ? 20 : 40, 'blood'); M.phase = 'eat'; M.emit({ k: 'eat' }); }
    return 'ok';
  };
  M.meatTo = (bowl) => {
    if (M.phase !== 'eat') return null;
    if (bowl !== 'kohanim') { M.wrongs++; M.meatSlip = true; M.emit({ k: 'notThis', bowl }); return 'wrong'; }
    M.meat = bowl; M.add(M.meatSlip ? 20 : 40, 'eat'); M.phase = 'done'; M.done = true; M.emit({ k: 'done' }); return 'done';
  };
  return M;
}

/* ───────── קינים ───────── */
/** the birds: { id, owner, named: 'chatat'|null }; level C two pairs of two owners mixed */
export function birdsFor(lv, n) {
  const kind = n % 2 ? 'yona' : 'tor';
  if (lv === 3) {
    const owners = [0, 1, 0, 1], perm = [[0, 2, 1, 3], [2, 0, 3, 1], [1, 3, 0, 2]][n % 3];
    return { kind, birds: perm.map((p, i) => ({ id: 'b' + i, owner: owners[p], named: p === 0 || p === 1 ? 'chatat' : null })) };
  }
  return { kind, birds: [{ id: 'b0', owner: 0, named: lv === 1 ? 'chatat' : null }, { id: 'b1', owner: 0, named: null }] };
}
export const KN = Object.freeze({ LINE: 1 });
export function makeKinim(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, B = birdsFor(lv, n);
  const M = base(o, { phase: lv === 3 ? 'sortOwners' : 'name', kind: B.kind, birds: B.birds.map((b) => ({ ...b, role: null, blood: [], gone: null })), wrongs: 0 });
  M.max = o.scoreless ? 0 : 40 + M.birds.length * 40 + 40;
  M.lens = (id) => { const b = M.birds.find((x) => x.id === id); if (!b) return null; M.emit({ k: 'magnify', id, owner: b.owner }); return b.owner; };
  /** level C: put a bird with its owner (0 / 1) */
  M.toOwner = (id, owner) => {
    if (M.phase !== 'sortOwners') return null;
    const b = M.birds.find((x) => x.id === id); if (!b) return null;
    if (b.owner !== owner) { M.wrongs++; M.sortSlip = true; M.emit({ k: 'notThis', id }); return 'wrong'; }
    b.sorted = true; M.emit({ k: 'sorted', id, owner });
    if (M.birds.every((x) => x.sorted)) { M.phase = 'name'; M.emit({ k: 'name' }); }
    return 'ok';
  };
  /** set a bird's role; a bird the owner named must keep his name; one chatat and one olah per owner */
  M.setRole = (id, role) => {
    if (M.phase !== 'name') return null;
    const b = M.birds.find((x) => x.id === id); if (!b) return null;
    if (b.named && b.named !== role) { M.wrongs++; M.nameSlip = true; M.emit({ k: 'named', id, named: b.named }); return 'wrong'; }
    const twin = M.birds.find((x) => x !== b && x.owner === b.owner);
    if (twin.named && twin.named === role) { M.wrongs++; M.nameSlip = true; M.emit({ k: 'named', id: twin.id, named: twin.named }); return 'wrong'; }
    b.role = role; twin.role = role === 'chatat' ? 'olah' : 'chatat'; M.emit({ k: 'role', id, role });
    if (M.birds.every((x) => x.role)) { M.add(M.sortSlip || M.nameSlip ? 20 : 40, 'who'); M.phase = 'melika'; M.emit({ k: 'melika' }); }
    return 'ok';
  };
  M.melikaDone = () => { if (M.phase !== 'melika') return null; M.phase = 'blood'; M.emit({ k: 'blood' }); return 'ok'; };
  /** the blood of bird id: at corner ('sw' | 'se'), height h (0..2, line 1), act ('haza' | 'mitzui') */
  M.blood = (id, corner, h, act) => {
    if (M.phase !== 'blood') return null;
    const b = M.birds.find((x) => x.id === id); if (!b || b.bloodDone) return null;
    const low = h < KN.LINE, need = b.role === 'chatat' ? { corner: 'sw', low: true, acts: ['haza', 'mitzui'] } : { corner: 'se', low: false, acts: ['mitzui'] };
    const want = need.acts[b.blood.length];
    if (corner !== need.corner || low !== need.low || act !== want) { M.wrongs++; b.slip = true; M.emit({ k: 'wrongBlood', id, corner, low, act, want }); return 'wrong'; }
    b.blood.push(act); M.emit({ k: 'bloodOn', id, act });
    if (b.blood.length === need.acts.length) { b.bloodDone = true; M.add(b.slip ? 20 : 40, b.role); }
    if (M.birds.every((x) => x.bloodDone)) { M.phase = 'end'; M.emit({ k: 'end' }); }
    return 'ok';
  };
  M.send = (id, to) => {
    if (M.phase !== 'end') return null;
    const b = M.birds.find((x) => x.id === id); if (!b || b.gone) return null;
    if ((b.role === 'olah') !== (to === 'altar')) { M.wrongs++; M.endSlip = true; M.emit({ k: 'notThis', id, to }); return 'wrong'; }
    b.gone = to; M.emit({ k: 'sent', id, to });
    if (M.birds.every((x) => x.gone)) { M.add(M.endSlip ? 20 : 40, 'end'); M.phase = 'done'; M.done = true; M.emit({ k: 'done' }); }
    return 'ok';
  };
  return M;
}
