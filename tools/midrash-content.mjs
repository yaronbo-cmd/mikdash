#!/usr/bin/env node
/* ── m147 גל 1 ── tools/midrash-content.mjs — בית המדרש: the content gate (docs/specs/beit-midrash-he.md v3 §10, §14 "גל 1 מתחיל בתוכן").
 *   node tools/midrash-content.mjs            → checks content/midrash/source/*.json, writes src/game/midrash/content.js + the report
 *   node tools/midrash-content.mjs --check    → checks only (exit 1 on any error): build.mjs runs this, so unverified content blocks a build
 * The rules (§10):
 *   · item: id, group 1–12, level 1–4, type ∈ zihui/makom/retzef/miyun/midot/bdika, he, source, evidence_scope{proves,not_proves}, status
 *   · question: id, item, type, q, a[≥2], ok (index in a), ex, source, its own evidence_scope + status (not inherited)
 *   · only a verified question of a verified item enters the pool the game draws from; anything else in the ACTIVE pool = build blocked
 *   · no explicit divine name in any text (rule of the house, §13)
 *   · a level opens with ≥8 items and ≥8 questions, on top of an open level below it; the games that can play it are listed
 *     (wave 1: שמות, מפת העזרה, סדר העבודה; the spec's gate is two games, a level with one is marked gate 'wave1')
 * Chains for "סדר העבודה" (Timeline) come only from a verified item whose own sentence states the order (seq.json names the item and
 * the steps; the tool checks that every step is a substring of the item's text, in the same order). Map tasks (map.json) name a verified
 * makom question and the map spots of its answers; the tool checks that every question and spot exists.
 * ──────────────────────────────────────────────────────────────────────────── */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { playNumber } from '../src/game/midrash/num.js';
import { BOOK as BODEK_BOOK } from '../src/game/midrash/bodek/rules.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'content/midrash/source');
export const WAVE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];   // §14 wave 1 (1, 2, 9, 10, 12) + wave 2 (4, 5, 7, 11) + wave 3 (3, 6, 8): all 12
export const TYPES = ['zihui', 'makom', 'retzef', 'miyun', 'midot', 'bdika'];
export const GAME_OF = { zihui: 'shemot', makom: 'mapa', retzef: 'seder', miyun: 'shearim', midot: 'midot', bdika: 'bodek' };
export const WAVE_GAMES = ['shemot', 'mapa', 'seder', 'shearim', 'midot'];   // wave 2 adds השערים and בנה במידות
// explicit divine names (and their common spellings); "ה'" in a quote is a substitute, allowed
const NAMES = [/יהוה/, /(^|[^א-ת])אלהים/, /(^|[^א-ת])אלוהים/, /(^|[^א-ת])אדני([^א-ת]|$)/, /(^|[^א-ת])שדי([^א-ת]|$)/, /(^|[^א-ת])אלהי([^א-ת]|$)/, /(^|[^א-ת])אלוהי([^א-ת]|$)/, /(^|[^א-ת])צבאות([^א-ת]|$)/];
const strip = (s) => String(s || '').replace(/[֑-ׇ]/g, '');
export const MIN = { items: 8, questions: 8, unit: 4 };
/** review round 1 (ChatGPT): one round's size per game (seder: one chain a round), to show short rounds and whether two rounds can differ */
export const ROUND = { shemot: 10, mapa: 10, seder: 1, shearim: 9, midot: 10 };      // §10; a game counts for a level with ≥ unit playable things

export function load(dir = SRC) {
  const files = fs.readdirSync(dir).filter((f) => /^tochen-(sevev-\d+|menachot-avoda|hashlama-gal3)\.json$/.test(f)).sort();
  const groups = {}, items = [], questions = [];
  for (const f of files) {
    const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    Object.assign(groups, d.groups || {});
    for (const i of d.items || []) items.push({ ...i, _f: f });
    for (const q of d.questions || []) questions.push({ ...q, _f: f });
  }
  const read = (n) => { const p = path.join(dir, '..', n); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
  return { files, groups, items, questions, seq: read('seq.json') || { chains: [] }, map: read('map.json') || { spots: [], tasks: [] }, decoys: read('decoys.json') || { veto: {} } };
}

/** every check of §10 → { errors[], warnings[], pool: { items, questions }, levels } */
export function check(c, { wave = WAVE } = {}) {
  const errors = [], warnings = [];
  const err = (m) => errors.push(m), warn = (m) => warnings.push(m);
  const byId = new Map();
  for (const i of c.items) {
    const at = `${i._f}: ${i.id}`;
    if (!i.id || byId.has(i.id)) err(`${at}: id missing or repeated`);
    byId.set(i.id, i);
    if (!(i.group >= 1 && i.group <= 12)) err(`${at}: group ${i.group}`);
    if (!(i.level >= 1 && i.level <= 4)) err(`${at}: level ${i.level}`);
    if (!TYPES.includes(i.type)) err(`${at}: type ${i.type}`);
    if (!i.he || !i.source) err(`${at}: he/source missing`);
    if (!i.evidence_scope || !i.evidence_scope.proves || !('not_proves' in i.evidence_scope)) err(`${at}: evidence_scope missing`);
    if (!['verified', 'draft'].includes(i.status)) err(`${at}: status ${i.status}`);
  }
  const qIds = new Set();
  for (const q of c.questions) {
    const at = `${q._f}: ${q.id}`;
    if (!q.id || qIds.has(q.id)) err(`${at}: id missing or repeated`);
    qIds.add(q.id);
    const it = byId.get(q.item);
    if (!it) err(`${at}: item ${q.item} not found`);
    if (!TYPES.includes(q.type)) err(`${at}: type ${q.type}`);
    if (!Array.isArray(q.a) || q.a.length < 2 || new Set(q.a).size !== q.a.length) err(`${at}: answers`);
    if (!(Number.isInteger(q.ok) && q.ok >= 0 && q.ok < (q.a || []).length)) err(`${at}: ok index`);
    if (!q.q || !q.source) err(`${at}: q/source missing`);
    if (!q.evidence_scope || !q.evidence_scope.proves) err(`${at}: own evidence_scope missing (not inherited, §10)`);
    if (!['verified', 'draft'].includes(q.status)) err(`${at}: status ${q.status}`);
  }
  // the names scan covers every text a child can see
  const texts = [];
  for (const i of c.items) texts.push([i.id, i.he, i.more, i.source]);
  for (const q of c.questions) texts.push([q.id, q.q, ...(q.a || []), q.ex, q.source]);
  for (const ch of c.seq.chains || []) texts.push([ch.id, ch.title, ...(ch.steps || [])]);
  for (const s of c.map.spots || []) texts.push([s.id, s.he]);
  for (const [id, ...ts] of texts) for (const t of ts) for (const re of NAMES) if (re.test(strip(t))) err(`${id}: explicit divine name in "${t}"`);
  // the active pool: wave groups, verified question of a verified item
  const inWave = (i) => i && wave.includes(i.group);
  const pool = { items: c.items.filter((i) => inWave(i) && i.status === 'verified') };
  pool.questions = c.questions.filter((q) => { const it = byId.get(q.item); return inWave(it) && q.status === 'verified' && it.status === 'verified'; });
  for (const q of c.questions) { const it = byId.get(q.item); if (inWave(it) && (q.status !== 'verified' || it.status !== 'verified')) warn(`${q.id}: not verified → left out of the pool`); }
  // chains (Timeline): every step must stand, in order, in its verified item's text
  const chains = [];
  for (const ch of c.seq.chains || []) {
    const it = byId.get(ch.item);
    if (!it) { err(`seq ${ch.id}: item ${ch.item} not found`); continue; }
    if (it.status !== 'verified') { err(`seq ${ch.id}: item ${ch.item} not verified`); continue; }
    const txt = strip(it.he);
    let at = 0;
    for (const s of ch.match || ch.steps) { const k = txt.indexOf(strip(s), at); if (k < 0) { err(`seq ${ch.id}: step "${s}" not in order in ${it.id}`); break; } at = k + strip(s).length; }
    if ((ch.steps || []).length < 4) err(`seq ${ch.id}: fewer than 4 steps`);
    if (inWave(it)) chains.push({ ...ch, group: it.group, level: it.level, source: it.source });
  }
  // map tasks: a verified makom question and existing spots
  const spots = new Map((c.map.spots || []).map((s) => [s.id, s]));
  const tasks = [];
  const qById = new Map(c.questions.map((q) => [q.id, q]));
  for (const t of c.map.tasks || []) {
    const q = qById.get(t.q);
    if (!q) { err(`map ${t.q}: question not found`); continue; }
    if (q.type !== 'makom') err(`map ${t.q}: not a makom question`);
    if ((t.opts || []).length !== q.a.length) err(`map ${t.q}: ${t.opts && t.opts.length} spots for ${q.a.length} answers`);
    for (const o of t.opts || []) if (!spots.has(o)) err(`map ${t.q}: spot ${o} not found`);
    if (t.ref && !spots.has(t.ref)) err(`map ${t.q}: ref ${t.ref} not found`);
    if (pool.questions.includes(q)) tasks.push(t);
  }
  for (const q of pool.questions) if (q.type === 'makom' && !tasks.some((t) => t.q === q.id)) warn(`${q.id}: makom without a map task (not in מפת העזרה yet)`);
  // levels: what opens (§10) and which wave games can play them
  const levels = {};
  for (const g of wave) for (let l = 1; l <= 4; l++) {
    const its = pool.items.filter((i) => i.group === g && i.level === l);
    const ids = new Set(its.map((i) => i.id));
    const qs = pool.questions.filter((q) => ids.has(q.item));
    const units = {
      shemot: qs.filter((q) => q.type === 'zihui').length,
      mapa: tasks.filter((t) => ids.has(qById.get(t.q).item)).length,
      seder: chains.filter((ch) => ch.group === g && ch.level === l).reduce((n, ch) => n + ch.steps.length, 0),
      shearim: qs.filter((q) => q.type === 'miyun').length,
      midot: qs.filter((q) => playNumber(q) != null).length,
    };
    const games = WAVE_GAMES.filter((k) => units[k] >= MIN.unit);
    // review r1: (a) a level opens only on top of an open level below it (spec §5.2: level N+1 after N), so content alone never
    // opens a level the child cannot reach; (b) the spec's gate is TWO games; wave 1 opens with one and marks it (gate: 'wave1')
    const below = l === 1 || (levels[`${g}-${l - 1}`] || {}).open;
    const open = its.length >= MIN.items && qs.length >= MIN.questions && games.length >= 1 && !!below;
    levels[`${g}-${l}`] = { items: its.length, questions: qs.length, units, chains: chains.filter((ch) => ch.group === g && ch.level === l).length, games, open, solo: games.length === 1, gate: games.length >= 2 ? 'spec' : 'wave1' };
    // every pair on a שמות board must be the only match: two zihui questions of a level with the same right answer are reported
    const seen = new Map();
    for (const q of qs.filter((x) => x.type === 'zihui')) { const a = q.a[q.ok]; if (seen.has(a)) warn(`${q.id}: same answer as ${seen.get(a)} ("${a}"); never on the same board`); else seen.set(a, q.id); }
  }
  // שמות decoys: the hand-audited veto list names real questions and their real wrong options (decoys.json)
  const veto = (c.decoys && c.decoys.veto) || {};
  for (const [qid, texts] of Object.entries(veto)) {
    const q = c.questions.find((x) => x.id === qid);
    if (!q) { err(`decoys: ${qid} not found`); continue; }
    if (q.type !== 'zihui') err(`decoys: ${qid} is not a שמות question`);
    for (const t of texts) if (!c.questions.some((x) => x.a.some((a, i) => a === t && i !== x.ok))) err(`decoys: "${t}" is not a wrong option of any question`);
  }
  // one kind of thinking per game (spec §3): a question belongs to exactly one wave game by its type
  const TYPE_GAME = { zihui: 'shemot', makom: 'mapa', miyun: 'shearim', midot: 'midot' };
  for (const q of pool.questions) if (TYPE_GAME[q.type] !== 'mapa' && tasks.some((t) => t.q === q.id)) err(`${q.id}: in two games`);
  // בנה במידות plays a midot question only when its answer is ONE number (src/game/midrash/num.js); the rest wait for a scale game
  for (const q of pool.questions) if (q.type === 'midot' && playNumber(q) == null) warn(`${q.id}: midot without one number ("${q.a[q.ok]}") → not in בנה במידות yet`);
  // review round 1: warnings in two kinds — "not suited to a game" (the question is fine, its shape doesn't fit) and "missing content"
  // (a game needs something the content doesn't have yet: a map spot)
  const kinds = { fit: warnings.filter((w) => /without one number/.test(w)), miss: warnings.filter((w) => /without a map task/.test(w)) };
  kinds.other = warnings.filter((w) => !kinds.fit.includes(w) && !kinds.miss.includes(w));
  return { errors, warnings, kinds, pool, chains, tasks, levels, spots: [...spots.values()] };
}

const pick = (o, ks) => Object.fromEntries(ks.filter((k) => o[k] != null && o[k] !== '').map((k) => [k, o[k]]));
/** the module the game imports: the active pool only, in short keys */
export function emit(c, r) {
  const items = r.pool.items.map((i) => ({ ...pick(i, ['id', 'group', 'level', 'type', 'he', 'more', 'source']), proves: i.evidence_scope.proves, np: i.evidence_scope.not_proves || '' }));
  const questions = r.pool.questions.map((q) => pick(q, ['id', 'item', 'type', 'q', 'a', 'ok', 'ex', 'source']));
  const groups = Object.fromEntries(Object.entries(c.groups).map(([k, v]) => [k, v]));
  const data = { v: 1, wave: WAVE, groups, items, questions, chains: r.chains.map((ch) => pick(ch, ['id', 'item', 'group', 'level', 'title', 'steps', 'source', 'from', 'to'])), spots: r.spots, tasks: r.tasks, levels: r.levels, veto: (c.decoys && c.decoys.veto) || {} };
  return `/* ── m147 גל 1–2 ── midrash/content.js — GENERATED by tools/midrash-content.mjs from content/midrash/source/*.json (+ seq.json, map.json).
 * Do not edit: edit the source and run the tool. Only verified content of the wave groups is here (spec §10). ── */
export const CONTENT = ${JSON.stringify(data)};
export default CONTENT;
`;
}

export function report(c, r) {
  const L = ['# בית המדרש — דוח תוכן (נוצר אוטומטית)', '', `קבצים: ${c.files.join(', ')}. קבוצות הגל: ${WAVE.join(', ')}.`, '',
    `במאגר הפעיל: ${r.pool.items.length} פריטים, ${r.pool.questions.length} שאלות, ${r.chains.length} שרשראות, ${r.tasks.length} משימות מפה. שגיאות: ${r.errors.length}. אזהרות: ${r.warnings.length} (${r.kinds.fit.length} לא מתאימות למשחק, ${r.kinds.miss.length} תוכן חסר${r.kinds.other.length ? `, ${r.kinds.other.length} אחרות` : ''}).`, '',
    '## כיסוי לפי משחק', '',
    `בכל תא: יחידות במאגר / גודל סיבוב. ✓✓ = שני סיבובים יכולים להיות שונים (המאגר גדול מסיבוב). ✓ = סיבוב מלא אחד. ק = סיבוב קצר (פחות יחידות מסיבוב; הציון באחוזים מתוך מה ששוחק). — = המשחק לא משחק ברמה הזו (פחות מ-${MIN.unit} יחידות). סדר: שרשרת אחת בכל סיבוב.`, '',
    '| קבוצה-רמה | פריטים | שאלות | שמות | מפה | סדר | שערים | מידות | בודק המומים | נפתחת | שליטה |', '|---|---|---|---|---|---|---|---|---|---|---|'];
  const cell = (n, k) => { if (n < MIN.unit) return n ? `${n} —` : '—'; const R = ROUND[k]; return `${n}/${R} ${n > R ? '✓✓' : n === R ? '✓' : 'ק'}`; };
  const cellSeder = (n) => (n >= 2 ? `${n} שרשראות ✓✓` : n === 1 ? '1 שרשרת ✓' : '—');
  for (const [k, v] of Object.entries(r.levels)) {
    const [g, l] = k.split('-').map(Number);
    const bodek = g === 4 ? (l <= 2 ? `נוצר ✓✓ (${BODEK_BOOK.filter((x) => x.lv <= l).length} סעיפים)` : `מדרגה 5 (${BODEK_BOOK.filter((x) => x.lv <= l).length} סעיפים)`) : '';
    const games = v.games.length + (g === 4 && l <= 2 ? 1 : 0);
    const mastery = !v.open ? '—' : games >= 2 ? `מלאה (${games} משחקים)` : 'במשחק אחד';
    L.push(`| ${k} | ${v.items} | ${v.questions} | ${cell(v.units.shemot, 'shemot')} | ${cell(v.units.mapa, 'mapa')} | ${v.games.includes('seder') ? cellSeder(v.chains) : '—'} | ${cell(v.units.shearim, 'shearim')} | ${cell(v.units.midot, 'midot')} | ${bodek} | ${v.open ? 'כן' : 'לא'} | ${mastery} |`);
  }
  L.push('', 'בודק המומים לא בונה על פריטי התוכן: הבהמות נוצרות בכל סיבוב מספר הבדיקה (src/game/midrash/bodek/rules.js), ולכן אין לו סיבוב קצר.');
  if (r.errors.length) L.push('', '## שגיאות', ...r.errors.map((e) => '- ' + e));
  if (r.kinds.miss.length) L.push('', '## אזהרות: תוכן חסר (משחק צריך משהו שעוד אין)', ...r.kinds.miss.map((e) => '- ' + e));
  if (r.kinds.fit.length) L.push('', '## אזהרות: לא מתאים למשחק (השאלה תקינה, הצורה שלה לא מתאימה)', ...r.kinds.fit.map((e) => '- ' + e));
  if (r.kinds.other.length) L.push('', '## אזהרות אחרות', ...r.kinds.other.map((e) => '- ' + e));
  return L.join('\n') + '\n';
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const c = load(), r = check(c);
  const checkOnly = process.argv.includes('--check');
  if (!checkOnly) {
    fs.writeFileSync(path.join(ROOT, 'src/game/midrash/content.js'), emit(c, r));
    fs.writeFileSync(path.join(ROOT, 'content/midrash/report-he.md'), report(c, r));
  }
  const open = Object.entries(r.levels).filter(([, v]) => v.open).map(([k]) => k);
  console.log(`midrash content: ${r.pool.items.length} items, ${r.pool.questions.length} questions, ${r.chains.length} chains, ${r.tasks.length} map tasks; open levels ${open.join(' ')}; ${r.errors.length} errors, ${r.warnings.length} warnings`);
  if (r.errors.length) { for (const e of r.errors.slice(0, 40)) console.error('  ✗ ' + e); process.exit(1); }
}
