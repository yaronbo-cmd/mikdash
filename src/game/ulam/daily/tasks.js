/* ── u143 ── daily/tasks.js — "אתגר היום": which three steps a date has (docs/specs/mischakei-beinayim-gal-2-he.md §4.2, ג2/ג3/ג4).
 * Pure: no DOM, no clock. Everything is a function of the date only (the same for every child).
 *   i = (Date.UTC(y, m−1, d) − Date.UTC(2026, 11, 1)) / 86400000   (0 on 1.12.2026; UTC on the date, so no daylight-saving trap)
 *   step s (0 קל · 1 בינוני · 2 קשה): the game g = G6[(i + OFF[s]) mod 6], OFF = [0, 2, 3]
 *                                    the task POOL[g][s][floor(i/6) mod 5]
 * Five different tasks in every cell → a 30-day cycle: in any 30 days in a row no task (game, level, requirement) repeats and no
 * two days have the same three steps (test/u143-daily.test.mjs walks every window from i = 0 to 400).
 * Level ids as each game saves them: gazit / chevel / kela / migdal the number; chafira 's1'…; otzar 'otzar:<field>:<n>'.
 * A game missing from the registry (a fault) → the gazit task of the same tier and the same index (§4.2).
 * POOL is the final table: the spec's table with the replacements of tools/p143-daily-check.mjs (bands: easy ≥ 70%, medium 35–70%,
 * hard 5–35% for the game's own calibration bot) — every replacement is listed in REPLACED below.
 * ── u148 ── nine games (docs/specs/mischakei-beinayim-gal-3-he.md §1.4): the archive never changes after the fact —
 *   a date before SWITCH3 (i < iS) keeps the formula above, untouched (tasks6);
 *   from SWITCH3 on (j = i − iS): step s is from G9[(j + OFF9[s]) mod 9], OFF9 = [0, 2, 5], the task POOL[g][s][floor(j/9) mod 5] (tasks9).
 *   The differences 2, 3, 5 are not 0 mod 9 (three different games a day); a (game, tier) comes every 9 days, at most 4 times in 30
 *   days with four different pool indices; every game's 15 tasks differ; {0, 2, 5} is not shift-symmetric mod 9 (9 different
 *   triples). The cycle: 45 days. The new games' tasks: the spec's table after tools/p148-daily-check.mjs (REPLACED).
 * ── u153 ── eleven games (docs/specs/mischakei-beinayim-gal-4-he.md §1.4): a date before SWITCH4 keeps the nine-game formula (tasks9);
 *   from SWITCH4 on (j = i − iS4): step s is from G11[(j + OFF[s]) mod 11], OFF = [0, 2, 5], the task POOL[g][s][floor(j/11) mod 5]
 *   (tasks11). The cycle: 55 days. sefer is not in the daily challenge. arba levels = station numbers, maalot = level numbers.
 * ──────────────────────────────────────────────────────────────────────────── */
export const EPOCH = 20261201;
/** ── u148 ── the day the nine-game formula starts: the dayKey of build 148's publish day */
export const SWITCH3 = 20261203;
export const G9 = Object.freeze(['gazit', 'shir', 'chevel', 'kela', 'regel', 'chafira', 'migdal', 'shayara', 'otzar']);
export const OFF9 = Object.freeze([0, 2, 5]);
/** ── u153 ── the day the eleven-game formula starts: the day after build 153 is published (so today's three steps never change mid-day) */
export const SWITCH4 = 20261204;
export const G11 = Object.freeze(['gazit', 'arba', 'shir', 'chevel', 'maalot', 'kela', 'regel', 'chafira', 'migdal', 'shayara', 'otzar']);
export const G6 = Object.freeze(['gazit', 'chevel', 'kela', 'chafira', 'migdal', 'otzar']);
export const OFF = Object.freeze([0, 2, 3]);
export const TIERS = Object.freeze(['קל', 'בינוני', 'קשה']);
export const ARCHIVE_DAYS = 30;
/** the share symbols (§4.4) */
export const ICON = Object.freeze({ gazit: '▦', chevel: '◔', kela: '➶', chafira: '⛏', migdal: '▥', otzar: '◆', shir: '♫', regel: '➚', shayara: '∿', arba: '◫', maalot: '⌂' });   // ── u148 ── + shir, regel, shayara

const t = (level, need) => Object.freeze([level, need]);
const q = (n) => `otzar:quarry:${n}`, f = (n) => `otzar:forest:${n}`;
/** POOL[game][tier] = five [level, need] — the spec's table (§4.2) after the bands check (REPLACED) */
export const POOL = Object.freeze({
  gazit: [
    [t(3, 'ok'), t(6, 'ok'), t(11, 'ok'), t(4, 'ok'), t(9, 'ok')],
    [t(8, 'good'), t(13, 'good'), t(30, 'ok'), t(10, 'good'), t(18, 'ok')],
    [t(16, 'perfect'), t(29, 'good'), t(2, 'perfect'), t(12, 'perfect'), t(26, 'good')],
  ],
  chevel: [
    [t(1, 'ok'), t(2, 'good'), t(3, 'ok'), t(2, 'ok'), t(4, 'ok')],
    [t(4, 'good'), t(5, 'good'), t(7, 'ok'), t(10, 'ok'), t(6, 'ok')],
    [t(3, 'perfect'), t(11, 'good'), t(9, 'good'), t(4, 'perfect'), t(8, 'good')],
  ],
  kela: [
    [t(2, 'ok'), t(5, 'ok'), t(9, 'ok'), t(3, 'ok'), t(6, 'ok')],
    [t(7, 'good'), t(21, 'good'), t(9, 'good'), t(14, 'perfect'), t(19, 'perfect')],
    [t(15, 'perfect'), t(16, 'perfect'), t(24, 'good'), t(22, 'perfect'), t(3, 'perfect')],
  ],
  chafira: [
    [t('s1', 'ok'), t('s2', 'ok'), t('s3', 'ok'), t('s4', 'ok'), t('s1', 'good')],
    [t('s3', 'good'), t('s4', 'good'), t('s5', 'ok'), t('s2', 'good'), t('s5', 'good')],
    [t('s1', 'perfect'), t('s2', 'perfect'), t('s4', 'perfect'), t('s3', 'perfect'), t('s5', 'perfect')],
  ],
  migdal: [
    [t(1, 'ok'), t(7, 'ok'), t(13, 'ok'), t(2, 'ok'), t(8, 'ok')],
    [t(6, 'good'), t(17, 'good'), t(15, 'good'), t(26, 'good'), t(16, 'good')],
    [t(23, 'perfect'), t(22, 'perfect'), t(28, 'perfect'), t(24, 'perfect'), t(21, 'perfect')],
  ],
  otzar: [
    [t(q(2), 'ok'), t(q(4), 'ok'), t(q(5), 'ok'), t(q(3), 'ok'), t(f(1), 'ok')],
    [t(q(6), 'good'), t(q(8), 'good'), t(f(2), 'good'), t(q(10), 'good'), t(f(3), 'good')],
    [t(q(9), 'perfect'), t(q(12), 'perfect'), t(f(5), 'perfect'), t(q(14), 'perfect'), t(f(6), 'perfect')],
  ],
  // ── u148 ── the wave-3 games (gal-3 §1.4), after the bands check of tools/p148-daily-check.mjs
  shir: [
    [t(2, 'ok'), t(4, 'ok'), t(6, 'ok'), t(3, 'ok'), t(8, 'ok')],
    [t(11, 'good'), t(9, 'good'), t(22, 'ok'), t(19, 'good'), t(14, 'good')],
    [t(10, 'perfect'), t(23, 'good'), t(20, 'good'), t(13, 'perfect'), t(16, 'perfect')],
  ],
  regel: [
    [t(1, 'ok'), t(3, 'ok'), t(5, 'ok'), t(2, 'ok'), t(7, 'ok')],
    [t(19, 'good'), t(21, 'good'), t(20, 'good'), t(22, 'good'), t(23, 'ok')],
    [t(9, 'perfect'), t(16, 'perfect'), t(17, 'perfect'), t(12, 'perfect'), t(18, 'perfect')],
  ],
  shayara: [
    [t(1, 'ok'), t(2, 'ok'), t(4, 'ok'), t(3, 'ok'), t(6, 'ok')],
    [t(17, 'good'), t(2, 'perfect'), t(23, 'ok'), t(4, 'perfect'), t(24, 'ok')],
    [t(22, 'perfect'), t(21, 'perfect'), t(23, 'perfect'), t(14, 'perfect'), t(20, 'perfect')],
  ],
  // ── u153 ── the wave-4 games (gal-4 §1.4), after the bands check of tools/p153-daily-check.mjs
  arba: [
    [t(2, 'ok'), t(4, 'ok'), t(6, 'ok'), t(8, 'ok'), t(10, 'ok')],
    [t(27, 'good'), t(31, 'good'), t(39, 'good'), t(59, 'ok'), t(25, 'ok')],
    [t(54, 'perfect'), t(56, 'perfect'), t(58, 'perfect'), t(1, 'good'), t(5, 'good')],
  ],
  maalot: [
    [t(6, 'ok'), t(2, 'ok'), t(12, 'ok'), t(4, 'ok'), t(5, 'ok')],
    [t(8, 'good'), t(9, 'good'), t(10, 'ok'), t(27, 'ok'), t(13, 'ok')],
    [t(26, 'perfect'), t(29, 'perfect'), t(28, 'good'), t(23, 'perfect'), t(18, 'perfect')],
  ],
});
/** the replacements made by the bands check (game, tier, index: from → to, and why) — filled by the check's report */
export const REPLACED = Object.freeze([
  { game: 'gazit', tier: 1, index: 2, from: [21, 'ok'], to: [30, 'ok'], rate: [0.76, 0.53] },
  { game: 'gazit', tier: 2, index: 1, from: [22, 'good'], to: [29, 'good'], rate: [0.53, 0.23] },
  { game: 'gazit', tier: 2, index: 2, from: [26, 'ok'], to: [2, 'perfect'], rate: [0.46, 0.21] },
  { game: 'gazit', tier: 2, index: 4, from: [24, 'good'], to: [26, 'good'], rate: [0.37, 0.23] },
  { game: 'chevel', tier: 1, index: 3, from: [3, 'good'], to: [10, 'ok'], rate: [0.90, 0.70] },
  { game: 'chevel', tier: 2, index: 1, from: [6, 'good'], to: [11, 'good'], rate: [0.45, 0.20] },
  { game: 'chevel', tier: 2, index: 3, from: [2, 'perfect'], to: [4, 'perfect'], rate: [0.90, 0.15] },
  { game: 'migdal', tier: 1, index: 0, from: [3, 'good'], to: [6, 'good'], rate: [0.82, 0.50] },
  { game: 'migdal', tier: 1, index: 3, from: [10, 'good'], to: [30, 'good'], rate: [0.79, 0.55] },
  { game: 'migdal', tier: 2, index: 0, from: [5, 'perfect'], to: [29, 'perfect'], rate: [0.47, 0.19] },
  { game: 'migdal', tier: 2, index: 1, from: [11, 'perfect'], to: [22, 'perfect'], rate: [0.60, 0.21] },
  { game: 'migdal', tier: 2, index: 2, from: [19, 'good'], to: [4, 'perfect'], rate: [0.59, 0.16] },
  { game: 'migdal', tier: 2, index: 3, from: [17, 'perfect'], to: [19, 'perfect'], rate: [0.45, 0.25] },
  { game: 'migdal', tier: 2, index: 4, from: [23, 'good'], to: [25, 'perfect'], rate: [0.57, 0.27] },
  { game: 'kela', tier: 1, index: 1, from: [10, 'good'], to: [12, 'good'], rate: [0.76, 0.54] },
  { game: 'kela', tier: 1, index: 3, from: [11, 'good'], to: [20, 'good'], rate: [0.90, 0.62] },
  { game: 'kela', tier: 1, index: 4, from: [17, 'ok'], to: [19, 'perfect'], rate: [1.00, 0.56] },
  { game: 'kela', tier: 2, index: 0, from: [4, 'perfect'], to: [15, 'perfect'], rate: [0.36, 0.12] },
  { game: 'kela', tier: 2, index: 1, from: [13, 'perfect'], to: [16, 'perfect'], rate: [0.58, 0.28] },
  { game: 'kela', tier: 2, index: 2, from: [18, 'good'], to: [24, 'good'], rate: [0.76, 0.24] },
  { game: 'kela', tier: 2, index: 3, from: [8, 'perfect'], to: [22, 'perfect'], rate: [0.78, 0.07] },
  { game: 'kela', tier: 2, index: 4, from: [21, 'good'], to: [3, 'perfect'], rate: [0.44, 0.15] },
  { game: 'migdal', tier: 1, index: 1, from: [9, 'good'], to: [17, 'good'], rate: [0.73, 0.48] },
  { game: 'migdal', tier: 1, index: 3, from: [30, 'good'], to: [26, 'good'], rate: [0.02, 0.57] },
  { game: 'migdal', tier: 2, index: 2, from: [4, 'perfect'], to: [28, 'perfect'], rate: [0.72, 0.19] },
  { game: 'migdal', tier: 2, index: 3, from: [19, 'perfect'], to: [24, 'perfect'], rate: [0.63, 0.23] },
  { game: 'migdal', tier: 2, index: 4, from: [25, 'perfect'], to: [21, 'perfect'], rate: [0.46, 0.17] },
  { game: 'kela', tier: 1, index: 1, from: [12, 'good'], to: [21, 'good'], rate: [0.91, 0.44] },
  { game: 'kela', tier: 1, index: 2, from: [14, 'good'], to: [9, 'good'], rate: [0.93, 0.61] },
  { game: 'kela', tier: 1, index: 3, from: [20, 'good'], to: [14, 'perfect'], rate: [0.97, 0.53] },
  { game: 'migdal', tier: 2, index: 0, from: [29, 'perfect'], to: [23, 'perfect'], rate: [0.04, 0.21] },
  { game: 'shir', tier: 1, index: 0, from: [5, 'good'], to: [11, 'good'], rate: [0.84, 0.61] },
  { game: 'shir', tier: 1, index: 2, from: [12, 'ok'], to: [17, 'ok'], rate: [0.93, 0.65] },
  { game: 'shir', tier: 1, index: 3, from: [7, 'good'], to: [19, 'good'], rate: [0.73, 0.40] },
  { game: 'shir', tier: 1, index: 4, from: [14, 'ok'], to: [21, 'ok'], rate: [0.87, 0.66] },
  { game: 'shir', tier: 2, index: 1, from: [16, 'good'], to: [23, 'good'], rate: [0.61, 0.09] },
  { game: 'shir', tier: 2, index: 4, from: [22, 'ok'], to: [16, 'perfect'], rate: [0.67, 0.18] },
  { game: 'regel', tier: 1, index: 2, from: [11, 'ok'], to: [24, 'ok'], rate: [0.95, 0.51] },
  { game: 'regel', tier: 1, index: 4, from: [13, 'ok'], to: [23, 'ok'], rate: [0.76, 0.66] },
  { game: 'regel', tier: 2, index: 1, from: [15, 'good'], to: [16, 'perfect'], rate: [0.54, 0.22] },
  { game: 'regel', tier: 2, index: 2, from: [18, 'good'], to: [17, 'perfect'], rate: [0.51, 0.17] },
  { game: 'regel', tier: 2, index: 4, from: [21, 'ok'], to: [18, 'perfect'], rate: [0.76, 0.17] },
  { game: 'shayara', tier: 1, index: 0, from: [5, 'good'], to: [17, 'good'], rate: [0.85, 0.60] },
  { game: 'shayara', tier: 1, index: 1, from: [7, 'good'], to: [5, 'perfect'], rate: [0.83, 0.62] },
  { game: 'shayara', tier: 1, index: 3, from: [8, 'good'], to: [7, 'perfect'], rate: [0.95, 0.70] },
  { game: 'shayara', tier: 2, index: 0, from: [6, 'perfect'], to: [13, 'perfect'], rate: [0.52, 0.12] },
  { game: 'shayara', tier: 2, index: 1, from: [11, 'good'], to: [12, 'good'], rate: [0.03, 0.18] },
  { game: 'shayara', tier: 2, index: 2, from: [14, 'good'], to: [20, 'good'], rate: [0.03, 0.07] },
  { game: 'shayara', tier: 2, index: 4, from: [17, 'ok'], to: [11, 'ok'], rate: [0.77, 0.07] },
  { game: 'shayara', tier: 1, index: 2, from: [10, 'ok'], to: [19, 'ok'], rate: [0.77, 0.57] },
  { game: 'shayara', tier: 1, index: 4, from: [12, 'ok'], to: [24, 'ok'], rate: [0.78, 0.57] },
  { game: 'shayara', tier: 2, index: 0, from: [13, 'perfect'], to: [22, 'perfect'], rate: [0.40, 0.20] },
  { game: 'shayara', tier: 2, index: 1, from: [12, 'good'], to: [21, 'perfect'], rate: [0.53, 0.22] },
  { game: 'shayara', tier: 2, index: 4, from: [11, 'ok'], to: [10, 'perfect'], rate: [0.93, 0.23] },
  { game: 'regel', tier: 1, index: 0, from: [4, 'good'], to: [19, 'good'], rate: [0.87, 0.52] },
  { game: 'regel', tier: 1, index: 1, from: [8, 'good'], to: [21, 'good'], rate: [0.83, 0.52] },
  { game: 'regel', tier: 1, index: 3, from: [6, 'good'], to: [22, 'good'], rate: [0.80, 0.51] },
  { game: 'shayara', tier: 1, index: 1, from: [5, 'perfect'], to: [2, 'perfect'], rate: [0.30, 0.52] },
  { game: 'shayara', tier: 1, index: 3, from: [7, 'perfect'], to: [4, 'perfect'], rate: [0.27, 0.53] },
  { game: 'shayara', tier: 2, index: 2, from: [20, 'good'], to: [23, 'perfect'], rate: [0.37, 0.20] },
  { game: 'shayara', tier: 2, index: 3, from: [9, 'perfect'], to: [14, 'perfect'], rate: [0.38, 0.23] },
  { game: 'shayara', tier: 2, index: 4, from: [10, 'perfect'], to: [20, 'perfect'], rate: [0.42, 0.13] },
  { game: 'shir', tier: 1, index: 2, from: [17, 'ok'], to: [22, 'ok'], rate: [0.74, 0.67] },
  { game: 'shir', tier: 1, index: 4, from: [21, 'ok'], to: [14, 'good'], rate: [0.78, 0.51] },
  { game: 'regel', tier: 1, index: 2, from: [24, 'ok'], to: [20, 'good'], rate: [0.71, 0.50] },
  { game: 'shayara', tier: 1, index: 2, from: [19, 'ok'], to: [23, 'ok'], rate: [0.73, 0.67] },
  { game: 'arba', tier: 1, index: 0, from: [14, 'good'], to: [27, 'good'], rate: [0.99, 0.57] },
  { game: 'arba', tier: 1, index: 1, from: [18, 'good'], to: [31, 'good'], rate: [1.00, 0.57] },
  { game: 'arba', tier: 1, index: 2, from: [22, 'good'], to: [39, 'good'], rate: [1.00, 0.57] },
  { game: 'arba', tier: 1, index: 3, from: [16, 'ok'], to: [59, 'ok'], rate: [1.00, 0.57] },
  { game: 'arba', tier: 1, index: 4, from: [20, 'ok'], to: [25, 'ok'], rate: [1.00, 0.43] },
  { game: 'arba', tier: 2, index: 0, from: [28, 'perfect'], to: [54, 'perfect'], rate: [0.58, 0.21] },
  { game: 'arba', tier: 2, index: 1, from: [34, 'perfect'], to: [56, 'perfect'], rate: [0.82, 0.21] },
  { game: 'arba', tier: 2, index: 2, from: [40, 'perfect'], to: [58, 'perfect'], rate: [0.75, 0.24] },
  { game: 'arba', tier: 2, index: 3, from: [32, 'good'], to: [1, 'good'], rate: [1.00, 0.29] },
  { game: 'arba', tier: 2, index: 4, from: [38, 'good'], to: [5, 'good'], rate: [0.69, 0.29] },
  { game: 'maalot', tier: 0, index: 0, from: [1, 'ok'], to: [22, 'ok'], rate: [0.59, 0.90] },
  { game: 'maalot', tier: 0, index: 2, from: [3, 'ok'], to: [19, 'ok'], rate: [0.52, 0.77] },
  { game: 'maalot', tier: 1, index: 3, from: [12, 'ok'], to: [3, 'ok'], rate: [0.82, 0.52] },
  { game: 'maalot', tier: 1, index: 4, from: [8, 'ok'], to: [13, 'ok'], rate: [0.81, 0.47] },
  { game: 'maalot', tier: 2, index: 0, from: [16, 'perfect'], to: [26, 'perfect'], rate: [0.58, 0.20] },
  { game: 'maalot', tier: 2, index: 1, from: [19, 'perfect'], to: [29, 'perfect'], rate: [0.75, 0.20] },
  { game: 'maalot', tier: 2, index: 2, from: [21, 'good'], to: [28, 'good'], rate: [0.46, 0.30] },
  { game: 'maalot', tier: 2, index: 3, from: [24, 'good'], to: [23, 'perfect'], rate: [0.45, 0.29] },
  { game: 'maalot', tier: 2, index: 4, from: [27, 'good'], to: [18, 'perfect'], rate: [0.67, 0.34] },
  { game: 'maalot', tier: 0, index: 0, from: [22, 'ok'], to: [6, 'ok'], rate: [0.34, 0.77] },
  { game: 'maalot', tier: 0, index: 2, from: [19, 'ok'], to: [12, 'ok'], rate: [0.47, 0.74] },
  { game: 'maalot', tier: 1, index: 0, from: [7, 'good'], to: [8, 'good'], rate: [0.81, 0.52] },
  { game: 'maalot', tier: 1, index: 3, from: [3, 'ok'], to: [27, 'ok'], rate: [0.71, 0.48] },
]);

/* ── dates ── */
const utc = (key) => Date.UTC(Math.floor(key / 10000), Math.floor(key / 100) % 100 - 1, key % 100);
const keyOf = (ms) => { const d = new Date(ms); return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate(); };
/** the day number of a date key (0 on 1.12.2026) */
export const dayIndex = (key) => Math.round((utc(+key) - utc(EPOCH)) / 86400000);
/** the date key n days after `key` (n may be negative) */
export const addDays = (key, n) => keyOf(utc(+key) + n * 86400000);
/** "1.12" / "1.12.2026" */
export const dateHe = (key, year = false) => `${key % 100}.${Math.floor(key / 100) % 100}${year ? '.' + Math.floor(key / 10000) : ''}`;
/** the weekday of a date (0 Sunday … 6 Saturday) */
export const weekday = (key) => new Date(utc(+key)).getUTCDay();
/** the archive: the last 30 dates including today, newest first, never before 1.12.2026 */
export function archiveKeys(today) {
  const out = [];
  for (let k = 0; k < ARCHIVE_DAYS; k++) { const d = addDays(today, -k); if (d < EPOCH) break; out.push(d); }
  return out;
}
/** is a date playable today (in the archive window)? */
export const inArchive = (key, today) => +key <= +today && +key >= EPOCH && dayIndex(today) - dayIndex(key) < ARCHIVE_DAYS;

/* ── the three steps ── */
const mod = (a, n) => ((a % n) + n) % n;
/** the game of step s on day i (the six-game formula, dates before SWITCH3) */
export const gameOf = (i, s) => G6[mod(i + OFF[s], 6)];
/** the pool index on day i (the six-game formula) */
export const poolIndex = (i) => mod(Math.floor(i / 6), 5);
/** ── u148 ── the day number of SWITCH3, and the nine-game formula on j = i − iS */
export const iS = dayIndex(SWITCH3);
export const gameOf9 = (j, s) => G9[mod(j + OFF9[s], 9)];
export const poolIndex9 = (j) => mod(Math.floor(j / 9), 5);
/**
 * the three steps of a date → [{ step, tier, game, level, need, swapped }]
 *   has(game) → false for a game missing from the registry: its step becomes the gazit task of the same tier and index
 * ── u148 ── before SWITCH3 the six-game formula (tasks6, exactly as in build 143), from it on the nine-game one (tasks9)
 */
export function tasksOf(key, has = () => true) {
  const i = dayIndex(key);
  return i < iS ? tasks6(key, has) : i < iS4 ? tasks9(key, has) : +key < SWITCH5 ? tasks11(key, has) : tasks11(key, has).map((s) => daySong(key, s));
}
/** the Levites' song of the weekday (משנה, תמיד ז, ד): the levels of שיר הלויים by weekday, Sunday to Shabbat. From SWITCH5 on, a day whose
 *  step is a song of ANOTHER weekday gets its own day's song (the other songs of the pool belong to no day and stay) */
export const SWITCH5 = 20261229;
export const DAY_SONG = Object.freeze([6, 12, 15, 18, 21, 23, 24]);
export function daySong(key, s) {
  if (s.game !== 'shir' || !DAY_SONG.includes(s.level)) return s;
  const level = DAY_SONG[weekday(key)];
  return level === s.level ? s : { ...s, level, need: s.step === 0 ? 'ok' : s.step === 1 ? (level < 18 ? 'good' : 'ok') : (level < 18 ? 'perfect' : 'good') };
}
/** ── u153 ── the day number of SWITCH4, and the eleven-game formula on j = i − iS4 */
export const iS4 = dayIndex(SWITCH4);
export const gameOf11 = (j, s) => G11[mod(j + OFF9[s], 11)];
export const poolIndex11 = (j) => mod(Math.floor(j / 11), 5);
/** the eleven-game formula (gal-4 §1.4) for any date (meaningful from SWITCH4 on) */
export function tasks11(key, has = () => true) {
  const j = dayIndex(key) - iS4, k = poolIndex11(j);
  return [0, 1, 2].map((s) => stepOf(s, gameOf11(j, s), k, has));
}
const stepOf = (s, game, k, has) => {
  let swapped = false;
  if (!has(game)) { game = 'gazit'; swapped = true; }
  const [level, need] = POOL[game][s][k];
  return { step: s, tier: TIERS[s], game, level, need, swapped };
};
/** the nine-game formula (gal-3 §1.4) for any date (j = i − iS; meaningful from SWITCH3 on) */
export function tasks9(key, has = () => true) {
  const j = dayIndex(key) - iS, k = poolIndex9(j);
  return [0, 1, 2].map((s) => stepOf(s, gameOf9(j, s), k, has));
}
/** the six-game formula of build 143 (gal-2 §4.2) for any date — the archive before SWITCH3 */
export function tasks6(key, has = () => true) {
  const i = dayIndex(key), k = poolIndex(i);
  return [0, 1, 2].map((s) => {
    let game = gameOf(i, s), swapped = false;
    if (!has(game)) { game = 'gazit'; swapped = true; }
    const [level, need] = POOL[game][s][k];
    return { step: s, tier: TIERS[s], game, level, need, swapped };
  });
}
/** a task's key for the "no repeat" rule: game|level|need */
export const taskKey = (x) => `${x.game}|${x.level}|${x.need}`;
