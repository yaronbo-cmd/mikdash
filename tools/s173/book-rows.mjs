/* ── s173 (build 173) ── writes BOOK.sod's rows into docs/specs/sefer-ktovot-he.md between its own markers (the file's other sections,
 * some added by hand in builds 149–165, are left as they are; tools/book-table.mjs would rewrite them). Run: node tools/s173/book-rows.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BOOK } from '../../src/game/world/grid.js';
const f = fileURLToPath(new URL('../../docs/specs/sefer-ktovot-he.md', import.meta.url));
const n = (v) => (Number.isInteger(v) ? String(v) : String(+(+v).toFixed(2)));
const S = BOOK.sod, A = '<!-- s173 -->', B = '<!-- /s173 -->';
const L = [A, '### סוד גניזת הארון — `BOOK.sod` (בנייה 173)', '',
  'האפיון `docs/specs/sod-haaron-he.md` גרסה 1.3.1 פרק 3. נבדק מול הספר והעולם הבנוי בשער שלפני הקוד: `node tools/s173/gate.mjs` (הדוח `docs/makel/bniya-173-gate-he.md`). שבעת השערים של 13 האורות ושער ניקנור נקראים מהספר ואינם מוקלדים שוב.', '',
  '| מזהה | סוג | תיאור | x | z | y | תא | מקור |', '|---|---|---|---|---|---|---|---|'];
for (const e of S.entries) L.push(`| \`${e.id}\` | ${{ slab: 'מרצפת', stand: 'עמדה', candle: 'נר', light: 'נקודת אור', line: 'נקודת קו', gate: 'שער', wall: 'קיר' }[e.kind] || e.kind} | ${e.label} | ${n(e.x)} | ${n(e.z)} | ${e.y != null ? n(e.y) : ''} | ${e.cell} | ${e.src} |`);
L.push('', 'סדר 13 האורות (שקלים ו, ג): ' + S.lights.map((l) => '`' + l.id + '`').join(' · ') + '.', B);
let t = readFileSync(f, 'utf8');
const i = t.indexOf(A), j = t.indexOf(B);
t = i >= 0 && j > i ? t.slice(0, i) + L.join('\n') + t.slice(j + B.length) : t.replace(/\n*$/, '\n\n') + L.join('\n') + '\n';
writeFileSync(f, t);
console.log('sefer-ktovot: BOOK.sod', S.entries.length, 'rows');
