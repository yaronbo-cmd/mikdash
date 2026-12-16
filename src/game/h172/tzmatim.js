/* ── build 172 ── h172/tzmatim.js — the FORKS inside a Phase B shift (docs/specs/shlav-b-he.md v4.5.1 §1.1א, §13.2א; brainstorm
 * docs/brainstorm/shlav-b-bchirat-tachanot/05; ירון 16.12.2026 17:45 UTC "מאשר, לעדכן אפיון ולבנות"). Pure: no THREE, no DOM.
 *
 * Where the source has two kohanim working in the same step, the child chooses in the world which work to take in his hands. Only
 * there; the rest of the shift stays Rambam's order. The prototype has forks 1 and 2 (fork 3 only after the phone test).
 *  · fork 1 "שעת הפתיחה" (rank 4): the slaughter and the blood (13) ∥ the golden altar's dishun (11). Rambam Temidin 6:3 ✓:
 *    "והמדשן את המזבח מדשנו בשעה שהשוחט שוחט את התמיד".
 *  · fork 2 "לפני הקטורת" (rank 5): the kaf and the bazach ∥ the silver machta. Tamid 5:4 ✓ "מי שזכה בקטרת היה נוטל את הכף";
 *    5:5 ✓ "מי שזכה במחתה נטל מחתת הכסף ועלה לראש המזבח"; and 6:2 ✓ "מי שזכה במחתה צבר את הגחלים" — so the PILING (19) goes with
 *    the machta, and the kaf's side is the kaf itself (a short take-in-hand, 'kaf') and the burning (20) (6:3 ✓ "מי שזכה בקטרת היה
 *    נוטל את הבזך מתוך הכף"). Spec v4.5 had 19 on the kaf's side; the text puts it with the machta — v4.5.1 follows the text.
 *
 * The model's shift (h161/h164 newShift: seq, helper, helped, i) is changed only AT the fork, when the child picks a side:
 *  · a ROLE shift: the chosen side's stations stay (or come in) in seq; the other side's go to עוזר ההר and are marked done by the
 *    "צל חי" (the live shadow — he works the other side in the same picture while the child works; no watching clip).
 *  · the MEMUNE (the whole shift): both sides stay in seq, the chosen one first; nobody waits ([מח]: in the source two kohanim).
 *  · s.fork[id] = 'A' | 'B' is saved with the shift: leaving before the choice comes back to the fork; after it, to the chosen work.
 *  · the shift's diary (Majora's Mask): st.yoman[id] = { A: n, B: n } — which side the child did by his own hands. No bonus. */

export const FORKS = Object.freeze([
  Object.freeze({ id: 'ptiha', n: 1, rank: 4, name: 'שעת הפתיחה', A: Object.freeze(['dam']), B: Object.freeze(['zahav']),
    nameA: 'השחיטה (ואחריה הדם)', nameB: 'דישון מזבח הזהב', icon: { A: '🐑', B: '🏛️' }, hap: { A: [55], B: [10, 40, 10, 40, 10] },
    src: 'רמב"ם תמידין ו, ג: "והמדשן את המזבח מדשנו בשעה שהשוחט שוחט את התמיד"' }),
  Object.freeze({ id: 'ketoret', n: 2, rank: 5, name: 'לפני הקטורת', A: Object.freeze(['kaf', 'haktara']), B: Object.freeze(['machta', 'tzvira']),
    nameA: 'הכף והבזך', nameB: 'המחתה', icon: { A: '🥄', B: '🔥' }, hap: { A: [18, 30, 18], B: [8, 24, 8, 24, 8, 24, 8] },
    src: 'תמיד ה, ד–ה; ו, ב–ג' }),
]);
export const FORK_KEYS = Object.freeze(['kaf']);   // the one new step: the kaf taken in hand (fork 2's side A, before the burning)
export const KAF = Object.freeze({ k: 'kaf', id: 'kaf1', lv: 1, work: 'kaf', n: 9000, fork: 1 });
/** the role's own side ("שלך"): its path is tinted in the garments' white; the other is open as much */
export const ROLE_SIDE = Object.freeze({ makriv: { ptiha: 'A' }, madshen: { ptiha: 'B' }, ketoret: { ketoret: 'A' }, machtah: { ketoret: 'B' } });
/** source order of the dawn (h161 DAWN) with the kaf before the burning's chain */
const ORDER = ['siyur', 'payis', 'kiyor', 'deshen', 'tapuach', 'maaracha', 'maaracha2', 'barkai', 'chavitin', 'shaar', 'dam', 'zahav', 'nerot', 'nituach', 'evarim', 'gazit', 'kaf', 'machta', 'tzvira', 'haktara', 'magrefa', 'haalaa', 'birkat', 'nisuch', 'menorah'];
const ord = (k) => { const i = ORDER.indexOf(k); return i < 0 ? 99 : i; };
const sides = (f) => [...f.A, ...f.B];
const real = (f, side) => f[side].filter((k) => k !== 'kaf');   // the stations of a side that are stations of the plan

/** the fork open now in this shift, or null. Open when: the rank has both sides (all their stations open), the shift is a role's
 *  or the memune's dawn shift (not a chamber, not the learning, not the evening), the next station of the child is one of a side's
 *  and the fork is not decided. `opened(rank)` is the plan's openAt. */
export function forkNow(s, rank, opened) {
  if (!s || s.kind === 'lishka' || String(s.role).startsWith('learn') || s.role === 'erev' || String(s.role).startsWith('lishka:')) return null;
  const k = s.seq[s.i]; if (!k) return null;
  const open = opened(rank | 0);
  for (const f of FORKS) {
    if ((rank | 0) < f.rank) continue;
    if (s.fork && s.fork[f.id]) continue;
    if (!sides(f).filter((q) => q !== 'kaf').every((q) => open.includes(q))) continue;
    if (sides(f).includes(k)) return f;
  }
  return null;
}
/** the two works the child may walk to at the fork: the first station of each side ('kaf' for fork 2's A) */
export function forkFirsts(f) { return { A: f.A[0], B: f.B[0] }; }
/** which side a station key opens at the fork */
export function sideOf(f, k) { return f.A[0] === k ? 'A' : f.B[0] === k ? 'B' : null; }
export const isMemune = (s) => !!s && s.role === 'memune';
export function roleSide(s, f) { const r = s && ROLE_SIDE[s.role]; return (r && r[f.id]) || null; }

/** the child picked `side` at fork `f`: rewrite the rest of the shift. Returns { shadow: [keys עוזר ההר does as the live shadow] } */
export function resolveFork(s, f, side) {
  if (!s.fork) s.fork = {};
  s.fork[f.id] = side;
  const other = side === 'A' ? 'B' : 'A';
  const done = s.seq.slice(0, s.i), rest = s.seq.slice(s.i);
  const tail = rest.filter((k) => ord(k) === 99);   // the card and the day's items stay at the end, as they were
  let work = rest.filter((k) => ord(k) !== 99 && !sides(f).includes(k));
  let shadow = [];
  if (isMemune(s)) {
    // both sides, the chosen first; inside a side the source's order; the rest of the dawn after them
    const mine = f[side].slice(), then = f[other].slice();
    const after = work.filter((k) => ord(k) > Math.max(...sides(f).map(ord)));
    const before = work.filter((k) => !after.includes(k));
    // (fork 2's burning cannot come before the piling: the kaf first means kaf, then the machta's two, then the burning)
    let both = [...mine, ...then];
    if (f.id === 'ketoret' && side === 'A') both = ['kaf', 'machta', 'tzvira', 'haktara'];
    s.seq = [...done, ...before, ...both, ...after, ...tail];
  } else {
    work = [...work, ...f[side]].sort((a, b) => ord(a) - ord(b));
    s.seq = [...done, ...work, ...tail];
    shadow = real(f, other);
    for (const k of real(f, side)) { s.helper = (s.helper || []).filter((h) => h !== k); s.helped = (s.helped || []).filter((h) => h !== k); }
    for (const k of shadow) { if (!(s.helper || []).includes(k)) (s.helper = s.helper || []).push(k); }
    // fork 2 side B: the burning is after the child's piling — עוזר ההר's short clip in its place, not the shadow
    if (f.id === 'ketoret' && side === 'B') shadow = shadow.filter((k) => k !== 'haktara');
    for (const k of shadow) { if (!(s.helped || []).includes(k)) (s.helped = s.helped || []).push(k); }
  }
  s.shadow = { f: f.id, side: other, keys: shadow.slice(), at: Date.now() };
  return { shadow };
}
/** the diary: the child did `side` of fork `f` by his own hands */
export function diaryMark(st, fid, side) {
  if (!st.yoman) st.yoman = {};
  const d = st.yoman[fid] || (st.yoman[fid] = { A: 0, B: 0 });
  d[side] = (d[side] | 0) + 1;
  return d;
}
/** the diary's line for a fork: ✋ on a side done by hand, ○ on one not yet */
export function diaryLine(st, f, s) {
  // rule 67 r1: both sides shown — today's side "✋", a side done in an earlier shift "✓", a side never done "○ טרם ביצעת"
  const d = (st.yoman && st.yoman[f.id]) || { A: 0, B: 0 }, today = s && s.diary && s.diary[f.id] ? (isMemune(s) ? 'AB' : s.diary[f.id]) : null;
  const one = (side) => { const n = side === 'A' ? f.nameA : f.nameB; if (today === side || (today === 'AB')) return `✋ ${n}`; if (d[side]) return `✓ ${n}`; return `○ ${n} (טרם ביצעת)`; };
  return `${f.name}: ${one('A')} · ${one('B')}`;
}
/** the stations of fork sides the shift shows to the child (for the summary/diary) */
export const forkOf = (k) => FORKS.find((f) => sides(f).includes(k)) || null;
