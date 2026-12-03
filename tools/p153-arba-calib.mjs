// ── u153 ── tools/p153-arba-calib.mjs — the calibration of "ארבע בנדבך" (spec gal-4 §2.9, §10.1.2, §10.1.4, §6.3). Node only.
//   node tools/p153-arba-calib.mjs            → measure every match station, adjust its builder grade (and, if needed, its
//                                               preference list) until its band passes, write CAL into levels.js (g, p, t, flag)
//                                               and the table to docs/brainstorm/build-153/arba-calib.md
//   node tools/p153-arba-calib.mjs --check    → measure the current CAL only (no search, no write of levels.js)
// The bands (§2.9): the depth-6 player bot wins 60–90% of the openings in stations 1–24, 35–70% in 25–48, 15–45% in 49–60. The
// openings: the bot's 7 different first moves (columns 0…6). A boss is measured from both starting sides (14 games). A station
// must also let the depth-10 bot win from its starting side(s), so its target number exists (§10.1.2: "no station whose target
// is impossible"). Grades are tried from the spec's grade outwards inside the §2.3 range, then one step outside it; then the
// other preference lists. A station that cannot pass keeps its closest candidate and is recorded (flag).
// Also printed: the depth-10 bot against grade 10 (§10.1.4), and the puzzle bands (depth-2 bot solves 2–12; fails ≥ half of 48–60).
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runPool, readCal, writeCal } from './p153-arba-solve.mjs';
import { TABLE, PREFS, gradeRange } from '../src/game/ulam/arba/levels.js';
import { PUZZLES } from '../src/game/ulam/arba/puzzles.js';
import { DEPTH, playPuzzle } from '../src/game/ulam/arba/bot.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, '../docs/brainstorm/build-153/arba-calib.md');
const CHECK = process.argv.includes('--check');
export const bandOf = (n) => (n <= 24 ? [0.6, 0.9] : n <= 48 ? [0.35, 0.7] : [0.15, 0.45]);
const inBand = (rate, [lo, hi]) => rate >= lo - 1e-9 && rate <= hi + 1e-9;
const dist = (rate, [lo, hi]) => (rate < lo ? lo - rate : rate > hi ? rate - hi : 0);

function gradesFor(n, base) {
  const [lo, hi] = gradeRange(n), inR = [], out = [];
  for (let g = lo; g <= hi; g++) inR.push(g);
  inR.sort((a, b) => Math.abs(a - base) - Math.abs(b - base) || a - b);
  for (const d of [1, 2]) { if (lo - d >= 1) out.push(lo - d); if (hi + d <= 10) out.push(hi + d); }
  return [...inR, ...out];
}
const startersOf = (S) => (S.boss ? ['child', 'builder'] : [S.first]);

/** the band games first (the depth-6 bot, 7 openings a starting side); the depth-10 games (the target) only when the band
 *  passes or `always` (they are the slow ones) */
async function measure(S, g, p, always = false) {
  const st = startersOf(S), jobs = [];
  for (const starter of st) for (let o = 0; o < 7; o++) jobs.push({ grade: g, pref: PREFS[p], pop: S.pop, depth: DEPTH.good, starter, opening: o });
  const games = await runPool(jobs);
  const wins = games.filter((x) => x.winner === 'child').length, rate = wins / games.length;
  let t = [null, null], feasible = false;
  if (always || inBand(rate, bandOf(S.n))) {
    const strong = await runPool(['child', 'builder'].map((starter) => ({ grade: g, pref: PREFS[p], pop: S.pop, depth: DEPTH.strong, starter, opening: null })));
    t = strong.map((x) => (x.winner === 'child' ? x.childMoves + 2 : null));
    feasible = st.every((s) => t[s === 'child' ? 0 : 1] != null);
  }
  return { g, p, wins, games: games.length, rate, t, feasible, strongDone: always || inBand(rate, bandOf(S.n)) };
}

(async () => {
  const t0 = Date.now();
  const cal = readCal();
  const rows = [], used = new Map();   // a builder that plays the same games as an earlier station's (same grade, list, mode, starters)
  const sig = (S, g, p) => `${g}|${p}|${S.pop ? 1 : 0}|${startersOf(S).join()}`;
  for (const S0 of TABLE) {
    if (S0.kind !== 'match') continue;
    const band = bandOf(S0.n), c0 = cal[S0.n];
    let chosen = null, tried = [];
    if (CHECK && c0) chosen = await measure(S0, c0.g, c0.p, true);
    else {
      // the grade is the knob (§2.9): inside the §2.3 range from the spec's grade outwards, then up to two steps outside; for
      // each grade every preference list (the station's own first) before the next grade
      // (the station's own list first, then the next ones round; a passing candidate that repeats an earlier station's builder is
      // kept aside and taken only when nothing fresh passes, so no two stations play the very same games)
      const ps = PREFS.map((_, i) => (S0.prefI + i) % PREFS.length);
      let dup = null;
      outer: for (const g of gradesFor(S0.n, S0.grade)) {
        for (const p of ps) {
          const m = await measure(S0, g, p);
          tried.push(m);
          process.stdout.write(`  ${S0.n}: grade ${g} pref ${p} → ${m.wins}/${m.games}${m.strongDone ? (m.feasible ? ' target ' + JSON.stringify(m.t) : ' (the depth-10 bot loses)') : ''}${used.has(sig(S0, g, p)) ? ' (= station ' + used.get(sig(S0, g, p)) + ')' : ''}\n`);
          if (inBand(m.rate, band) && m.feasible) { if (!used.has(sig(S0, g, p))) { chosen = m; break outer; } if (!dup) dup = m; }
          if (tried.length >= 48) break outer;
        }
      }
      if (!chosen && dup) chosen = dup;
      if (!chosen) {   // the closest to the band (then the closest grade to the spec's) that the depth-10 bot can win
        tried.sort((a, b) => dist(a.rate, band) - dist(b.rate, band) || Math.abs(a.g - S0.grade) - Math.abs(b.g - S0.grade));
        for (const m of tried.slice(0, 12)) {
          const f = m.strongDone ? m : await measure(S0, m.g, m.p, true);
          if (f.feasible) { chosen = f; break; }
        }
        if (!chosen) chosen = tried[0].strongDone ? tried[0] : await measure(S0, tried[0].g, tried[0].p, true);
      }
    }
    const [lo, hi] = gradeRange(S0.n);
    const flags = [];
    if (!inBand(chosen.rate, band)) flags.push(`band ${Math.round(chosen.rate * 100)}% outside ${band.map((x) => Math.round(x * 100)).join('–')}%`);
    if (!chosen.feasible) flags.push('the depth-10 bot does not win from the starting side');
    if (chosen.g < lo || chosen.g > hi) flags.push(`grade ${chosen.g} outside the spec's ${lo}–${hi}`);
    if (used.has(sig(S0, chosen.g, chosen.p))) flags.push(`the same builder as station ${used.get(sig(S0, chosen.g, chosen.p))}`);
    else used.set(sig(S0, chosen.g, chosen.p), S0.n);
    const flag = flags.join('; ') || null;
    cal[S0.n] = { g: chosen.g, p: chosen.p, t: chosen.t, ...(flag ? { flag } : {}) };
    rows.push({ S: S0, m: chosen, band, flag, tried: tried.length });
    console.log(`station ${S0.n}: grade ${S0.grade}→${chosen.g} pref ${chosen.p} ${chosen.wins}/${chosen.games} target ${JSON.stringify(chosen.t)} ${flag || 'PASS'}`);
  }
  if (!CHECK) writeCal(cal);

  // §10.1.4: the depth-10 bot against grade 10 (7 openings × both sides), and grade 10 against itself-ish (depth 6 too)
  const g10 = [];
  for (const starter of ['child', 'builder']) for (let o = 0; o < 7; o++) g10.push({ grade: 10, pref: PREFS[0], pop: false, depth: DEPTH.strong, starter, opening: o });
  const r10 = await runPool(g10);
  const w10 = r10.filter((x) => x.winner === 'child').length, d10 = r10.filter((x) => x.winner === 'draw').length;
  // §2.9 puzzles
  const pz = PUZZLES.map((p) => ({ n: p.n, d2: playPuzzle(p, DEPTH.start) }));
  const early = pz.filter((x) => x.n <= 12), late = pz.filter((x) => x.n >= 48);

  const pct = (x) => `${Math.round(x * 100)}%`;
  const md = [
    '# ארבע בנדבך: טבלת הכיול (בנייה 153)',
    '',
    `נכתב על ידי \`tools/p153-arba-calib.mjs\`${CHECK ? ' --check' : ''} (${new Date().toISOString().slice(0, 10)}). האפיון: \`docs/specs/mischakei-beinayim-gal-4-he.md\` §2.9, §10.1.2, §10.1.4.`,
    '',
    'הרצועות: הבוט־השחקן בעומק 6 מנצח 60–90% מהפתיחות בתחנות 1–24, 35–70% ב־25–48, 15–45% ב־49–60. פתיחה = אחד משבעת המהלכים הראשונים של הבוט (עמודות 0–6); בבוס נמדדים שני הצדדים (14 משחקים). מספר היעד = מהלכי הבוט בעומק 10 מאותו צד + 2 ([הילד מתחיל, הבנאי מתחיל]; null = הבוט החזק לא מנצח מהצד הזה). המשחקים דטרמיניסטיים, ולכן כל פתיחה היא משחק אחד.',
    '',
    '| תחנה | סוג | מתחיל | דרגה באפיון | דרגה | העדפה | עומק 6: ניצחונות | רצועה | יעד | הערה |',
    '|---|---|---|---|---|---|---|---|---|---|',
    ...rows.map(({ S, m, band, flag }) => `| ${S.n} | ${S.boss ? 'בוס' : 'משחק'}${S.pop ? ' · שליפה' : ''} | ${S.boss ? 'לסירוגין' : S.first === 'child' ? 'הילד' : 'הבנאי'} | ${S.grade} | ${m.g} | ${m.p} | ${m.wins}/${m.games} (${pct(m.rate)}) | ${band.map((x) => Math.round(x * 100)).join('–')}% | ${JSON.stringify(m.t)} | ${flag ? 'לא עובר: ' + flag : 'עובר'} |`),
    '',
    `**עוברות:** ${rows.filter((r) => !r.flag).length} מתוך ${rows.length} תחנות המשחק.`,
    '',
    '## דרגה 10 מול הבוט בעומק 10 (§10.1.4)',
    `הבוט בעומק 10 מול דרגה 10 (רשימת העדפה 0, בלי שליפה), 7 פתיחות × שני הצדדים: **${w10}/14 ניצחונות (${pct(w10 / 14)})**, ${d10} תיקו. הדרגה לא נקראת "מושלמת".`,
    '',
    '## החידות (§2.9)',
    `הבוט בעומק 2 פותר את חידות 2–12: ${early.filter((x) => x.d2).length}/${early.length} (${early.filter((x) => !x.d2).map((x) => x.n).join(', ') || 'כולן'}${early.every((x) => x.d2) ? '' : ' לא נפתרו'}).`,
    `הבוט בעומק 2 לא פותר ${late.filter((x) => !x.d2).length}/${late.length} מחידות 48–60 (הדרישה: לפחות חצי).`,
    '',
    `(זמן הריצה: ${((Date.now() - t0) / 1000).toFixed(0)} שניות)`,
    '',
  ].join('\n');
  mkdirSync(path.dirname(OUT), { recursive: true });
  writeFileSync(OUT, md);
  console.log(`grade 10 vs depth-10 bot: ${w10}/14; puzzles d2: early ${early.filter((x) => x.d2).length}/${early.length}, late unsolved ${late.filter((x) => !x.d2).length}/${late.length}`);
  console.log('written', OUT, `(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  process.exit(0);
})();
