/* ── s173 (build 173) ── the pre-code gate of docs/specs/sod-haaron-he.md §3.3 (rule 65): every NEW place of BOOK.sod checked against
 * the one address book and the built world's walls. Run: node tools/s173/gate.mjs  (exit 1 on a collision). It checks:
 *  · every new point (slab, stand, candle, the six new lights, the nine line points, the passage's walls) against every other address
 *    of the book (deep: entries and any {x, z} / [x, z] the sections keep) — nothing nearer than 2.5 amot (the lights: in plan only);
 *  · every new point and every stretch of the gold line against the walls the child cannot cross: the women's court and its chambers
 *    (BOOK.s05.walls), the courts' outer wall (BOOK.s02.side, 6 thick), the soreg's line (BOOK.s03n.line, open only at its east gap),
 *    the Mount's edge (mount.js PLAT) — the line walked in steps of 0.25 amah;
 *  · the slab, stand and candle inside the wood chamber and clear of its station's things (trestles, heaps, the second kohen);
 *  · the passage's box (x −300 … −282.5, z −22.5 … −17.5) against every address in it.
 * The report is printed (Markdown) and written to docs/makel/bniya-173-gate-he.md. ── /s173 ── */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BOOK } from '../../src/game/world/grid.js';
import { PLAT } from '../../src/mount.js';
import { WD, AX, pileSpot } from '../../src/game/h130/wood3d.js';

const S0 = BOOK.sod, S = process.env.SOD_SPEC ? { ...S0, slab: { ...S0.slab, z: S0.slab.specZ, specZ: null } } : S0, out = [], bad = [];   // (SOD_SPEC=1: the spec's own slab place, for the record)
const n = (v) => (Number.isInteger(v) ? String(v) : (+v).toFixed(2));
// every address of the book outside sod: entries, then any {x, z} or [x, z] the section keeps (labelled by its path)
const pts = [];
function walk(o, path, depth) {
  if (!o || typeof o !== 'object' || depth > 7) return;
  if (Array.isArray(o)) { if (o.length === 2 && typeof o[0] === 'number' && typeof o[1] === 'number') pts.push({ id: path, x: o[0], z: o[1], deep: 1 }); else o.forEach((v, i) => walk(v, path + '[' + i + ']', depth + 1)); return; }
  if (typeof o.x === 'number' && typeof o.z === 'number') pts.push({ id: o.id || path, x: o.x, z: o.z, deep: !o.id });
  for (const k of Object.keys(o)) if (k !== 'entries' && typeof o[k] === 'object') walk(o[k], path + '.' + k, depth + 1);
}
for (const k of Object.keys(BOOK)) {
  if (k === 'sod') continue;
  const sec = BOOK[k];
  if (sec && Array.isArray(sec.entries)) for (const e of sec.entries) if (typeof e.x === 'number') pts.push({ id: e.id, x: e.x, z: e.z });
  walk(sec, k, 0);
}
// the same place written twice in the book (an entry and its section's own key) counts once
const seen = new Set(), others = pts.filter((p) => { const key = p.x.toFixed(2) + ',' + p.z.toFixed(2); if (seen.has(key)) return false; seen.add(key); return true; });
// the walls: [x0, z0, x1, z1]
const walls = [];
// (BOOK.s05.walls also holds the east gate's passage box, gal.passage: an opening the child walks through, so not a wall here)
const PSG = BOOK.s05.gal.passage;
for (const r of BOOK.s05.walls) if (!(r[0] === PSG.x0 && r[1] === PSG.z0 && r[2] === PSG.x1 && r[3] === PSG.z1)) walls.push({ id: 's05.wall', r });
const SD = BOOK.s02.side, T2 = 3;   // the courts' outer wall: its middle line ± 3 (6 thick)
walls.push({ id: 's02.side.N', r: [SD.W.c - T2, SD.N.c - T2, SD.E.c + T2, SD.N.c + T2] }, { id: 's02.side.S', r: [SD.W.c - T2, SD.S.c - T2, SD.E.c + T2, SD.S.c + T2] },
  { id: 's02.side.W', r: [SD.W.c - T2, SD.N.c - T2, SD.W.c + T2, SD.S.c + T2] });
const inR = (x, z, r, m = 0) => x >= Math.min(r[0], r[2]) - m && x <= Math.max(r[0], r[2]) + m && z >= Math.min(r[1], r[3]) - m && z <= Math.max(r[1], r[3]) + m;
const SL = BOOK.s03n.line, GAP = BOOK.s03n.gap;
function soregCross(a, b) {   // does the stretch a→b cross the soreg's line (a thin fence on the rectangle), outside its east gap?
  const sides = [[SL.x0, SL.z0, SL.x1, SL.z0], [SL.x0, SL.z1, SL.x1, SL.z1], [SL.x0, SL.z0, SL.x0, SL.z1], [SL.x1, SL.z0, SL.x1, SL.z1]];
  for (const [x0, z0, x1, z1] of sides) {
    const d = (b.x - a.x) * (z1 - z0) - (b.z - a.z) * (x1 - x0); if (Math.abs(d) < 1e-9) continue;
    const t = ((x0 - a.x) * (z1 - z0) - (z0 - a.z) * (x1 - x0)) / d, u = ((x0 - a.x) * (b.z - a.z) - (z0 - a.z) * (b.x - a.x)) / d;
    if (t > 1e-6 && t < 1 - 1e-6 && u >= 0 && u <= 1) { const z = a.z + t * (b.z - a.z), x = a.x + t * (b.x - a.x); if (x0 === x1 && x0 === SL.x1 && z >= GAP[0] && z <= GAP[1]) continue; return [x, z]; }
  }
  return null;
}
const newPts = [S.slab, S.stand, S.candle].map((p, i) => ({ id: ['sod:slab', 'sod:stand', 'sod:candle'][i], x: p.x, z: p.z }))
  .concat(S.lights.filter((l) => /^sod:/.test(l.id)), S.line, S.entries.filter((e) => /pass|parapet/.test(e.id)));
out.push('# בנייה 173: שער ההתנגשות לפני הקוד (אפיון סוד הארון, פרק 3.3)', '', 'נוצר על ידי `node tools/s173/gate.mjs`. ' + others.length + ' כתובות קיימות בספר נבדקו מול ' + newPts.length + ' כתובות חדשות.', '');
out.push('## 1. כל נקודה חדשה מול הספר', '', '| מזהה | x | z | הכתובת הקרובה בספר | מרחק | קיר? | תוצאה |', '|---|---|---|---|---|---|---|');
for (const p of newPts) {
  let best = null; for (const o of others) { const d = Math.hypot(o.x - p.x, o.z - p.z); if (!best || d < best.d) best = { o, d }; }
  // the lights are a symbolic vision 30 amot over the floor (§3.2): reported, never a collision; the line's points stand by design in
  // the openings it passes (the chamber's door, the court's east gate, the soreg's gap): an opening near them is no collision
  const isLight = /light/.test(p.id), OPEN = /^door:|^gate|^gap:|eastGate|passage|soreg:east|nikanor|^flight/;   // (flight:foot = the foot of the steps in the soreg's own gap)
  const wall = isLight || /pass|parapet|gate:west|mouth/.test(p.id) ? null : walls.find((w) => inR(p.x, p.z, w.r));
  if (/^sod:line|^sod:jump|^sod:mouth|^gate:west/.test(p.id)) { best = null; for (const o of others) { if (OPEN.test(o.id)) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (!best || d < best.d) best = { o, d }; } }
  const edge = p.x < PLAT.X0 || p.x > PLAT.X1 || p.z < PLAT.Z0 || p.z > PLAT.Z1;
  const need = /candle/.test(p.id) ? 1 : 2.5, ok = (isLight || best.d >= need) && !wall && !edge;
  if (!ok) bad.push(p.id);
  out.push(`| \`${p.id}\` | ${n(p.x)} | ${n(p.z)} | \`${best.o.id}\` (${n(best.o.x)}, ${n(best.o.z)}) | ${best.d.toFixed(1)} | ${wall ? wall.id : edge ? 'מחוץ להר' : 'לא'} | ${ok ? (isLight ? 'תקין (אור 30 אמות מעל הרצפה)' : 'תקין') : '**התנגשות**'} |`);
}
out.push('');
// the line, stretch by stretch
out.push('## 2. קו הזהב: כל מקטע נבדק בצעדים של רבע אמה', '', '| מקטע | אורך | חוצה קיר? | חוצה את הסורג? | עובר ליד כתובת (פחות מ־1.5; לידיעה, הקו הוא אור על הרצפה) | תוצאה |', '|---|---|---|---|---|---|');
let total = 0;
for (let i = 0; i + 1 < S.line.length; i++) {
  const a = S.line[i], b = S.line[i + 1], L = Math.hypot(b.x - a.x, b.z - a.z); total += L;
  let wall = null, near = null;
  for (let s = 0; s <= L; s += 0.25) {
    const x = a.x + ((b.x - a.x) * s) / L, z = a.z + ((b.z - a.z) * s) / L;
    // (the line leaves the chamber by its door and the women's court by its east gate: those openings are where the walls are not)
    if (!wall) { const w = walls.find((q) => inR(x, z, q.r)); if (w) wall = w.id + ` (${n(x)}, ${n(z)})`; }
    if (!near) for (const o of others) if (!o.deep && Math.hypot(o.x - x, o.z - z) < 1.5 && !/^gate:|^door:|^gap:|eastGate|nikanor/.test(o.id)) { near = `\`${o.id}\` (${n(o.x)}, ${n(o.z)})`; break; }
  }
  const sor = soregCross(a, b), ok = !wall && !sor;
  if (!ok) bad.push(a.id + '→' + b.id);
  out.push(`| ${a.id} → ${b.id} | ${L.toFixed(1)} | ${wall || 'לא'} | ${sor ? `כן (${n(sor[0])}, ${n(sor[1])})` : 'לא'} | ${near || 'לא'} | ${ok ? 'תקין' : '**חסום**'} |`);
}
out.push('', `אורך המסלול כולו: ${total.toFixed(0)} אמות (האפיון: כ־675).`, '');
// the station's things in the wood chamber
const ch = S.chamber, st = BOOK.s05.entries.filter((e) => /^n:wood:/.test(e.id));
out.push('## 3. בתוך לשכת העצים', '', `הלשכה: x ${ch.x0} עד ${ch.x1}, z ${ch.z0} עד ${ch.z1}; הדלת x ${ch.door[0]} עד ${ch.door[1]} ב־z ${ch.doorZ}.`, '');
out.push('| מזהה | בתוך הלשכה (שוליים 1)? | הדבר הקרוב של התחנה | מרחק |', '|---|---|---|---|');
for (const p of newPts.slice(0, 3)) {
  const inside = p.x > ch.x0 + 1 && p.x < ch.x1 - 1 && p.z > ch.z0 + 1 && p.z < ch.z1 - 1;
  let b = null; for (const o of st) { const d = Math.hypot(o.x - p.x, o.z - p.z); if (!b || d < b.d) b = { o, d }; }
  if (!inside) bad.push(p.id + ':outside');
  out.push(`| \`${p.id}\` | ${inside ? 'כן' : '**לא**'} | \`${b.o.id}\` | ${b.d.toFixed(1)} |`);
}
// the slab's 2×2 square clear of the walls
const sq = [S.slab.x - 1, S.slab.z - 1, S.slab.x + 1, S.slab.z + 1], sw = walls.find((w) => w.r[0] < sq[2] && w.r[2] > sq[0] && w.r[1] < sq[3] && w.r[3] > sq[1]);
out.push('', `ריבוע המרצפת (x ${sq[0]} עד ${sq[2]}, z ${sq[1]} עד ${sq[3]}): ${sw ? '**נוגע בקיר ' + sw.id + '**' : 'רחוק מהקירות'}.`, '');
if (sw) bad.push('sod:slab:wall');
// the sightline from the stand to the slab (§6) past station 2's things as the game draws them (h130/wood3d.js): the two trestles,
// and the two piles FULL (a child who finished the station's three levels: 9 logs each, 4–6 long; the worst case)
{
  const W5 = BOOK.s05.wood, logs = [];
  const LOGS9 = [[4, 0.35], [3.8, 0.33], [4.1, 0.35], [4.2, 0.36], [4, 0.34], [4, 0.36], [6, 0.5], [6, 0.5], [6.1, 0.51]], rmax = 0.52;
  for (const side of ['out', 'clean']) LOGS9.forEach(([L, r], n) => { const p = pileSpot(side, n, rmax), ax = side === 'clean' ? [0, 1] : [Math.cos(p.yaw), -Math.sin(p.yaw)];
    logs.push({ id: 'pile:' + side + ':' + n, a: [p.x - ax[0] * L / 2, p.z - ax[1] * L / 2], b: [p.x + ax[0] * L / 2, p.z + ax[1] * L / 2], r, top: p.y + r }); });
  for (const sgn of [-1, 1]) { const c = [W5.trestles[0] + AX.U[0] * WD.SPAN * sgn, W5.trestles[1] + AX.U[1] * WD.SPAN * sgn]; logs.push({ id: 'trestle' + (sgn < 0 ? 'A' : 'B'), a: c, b: c, r: WD.TW / 2, top: WD.TH }); }
  const segD = (p, q) => { const dx = q.b[0] - q.a[0], dz = q.b[1] - q.a[1], L2 = dx * dx + dz * dz; const t = L2 ? Math.max(0, Math.min(1, ((p[0] - q.a[0]) * dx + (p[1] - q.a[1]) * dz) / L2)) : 0; return Math.hypot(p[0] - q.a[0] - t * dx, p[1] - q.a[1] - t * dz); };
  const sl = S.slab, sd = S.stand, Ls = Math.hypot(sl.x - sd.x, sl.z - sd.z);
  out.push('## 5. קו הראייה מנקודת העמידה אל המרצפת (פרק 6)', '', `נבדק מול החמורים ומול שתי הערמות של תחנה 2 **מלאות** (ילד שסיים את שלוש הרמות: 9 בולים בכל ערמה, כפי ש־\`pileSpot\` מציירת אותן). הקו: מ־(${sd.x}, ${sd.z}) אל (${sl.x}, ${sl.z}), ${Ls.toFixed(1)} אמות. בעין בגובה 5 אמות מעל הרצפה.`, '');
  let block = null, nearest = null;
  for (let s2 = 0; s2 <= Ls - 1; s2 += 0.1) { const x = sd.x + ((sl.x - sd.x) * s2) / Ls, z = sd.z + ((sl.z - sd.z) * s2) / Ls, eyeH = 5 * (1 - s2 / Ls);
    for (const q of logs) { const d = segD([x, z], q) - q.r; if (!nearest || d < nearest.d) nearest = { d, q, s2 }; if (d < 0.15 && q.top >= eyeH - 0.05) block = block || { q, x, z }; } }
  // the slab's square against the piles
  let touch = null; for (const q of logs) { const d = Math.max(0, segD([sl.x, sl.z], q) - q.r - 1); if (!touch || d < touch.d) touch = { d, q }; }
  out.push(`- הכי קרוב לקו: \`${nearest.q.id}\`, ${Math.max(0, nearest.d).toFixed(2)} אמות ממנו.`, `- חסימה: ${block ? '**כן**, ' + block.q.id : 'אין'}.`, `- הרווח בין ריבוע המרצפת לבול הקרוב: ${touch.d.toFixed(2)} אמות (\`${touch.q.id}\`).`, '');
  if (sl.specZ != null && sl.specZ !== sl.z) out.push(`**הזזה:** באפיון המרצפת ב־(${sl.x}, ${sl.specZ}). שם היא 1.2 אמות מערמת הפסולים, והערמה המלאה עומדת על קו הראייה. לפי כלל השער (הזזה לאורך z בלבד, עד 10 אמות) היא הוזזה ל־z ${sl.z} (${Math.abs(sl.z - sl.specZ)} אמות דרומה). x לא השתנה.`, '');
  if (block || touch.d < 0.5) bad.push('sod:slab:sightline');
}
// the passage's box
const P = S.pass, box = [P.x0, P.parapet.N, P.parapet.E, P.parapet.S], inBox = others.filter((o) => inR(o.x, o.z, box, 1));
out.push('## 4. המעבר המערבי', '', `תיבת המעבר עם המעקה: x ${box[0]} עד ${box[2]}, z ${box[1]} עד ${box[3]} (ועוד אמה סביב). כתובות קיימות בתוכה: ${inBox.length ? inBox.map((o) => '`' + o.id + '`').join(', ') : 'אין'}.`, '');
out.push(`המדרגות: ${P.steps} × שלח ${P.tread} = ${P.steps * P.tread} אמות, ועוד רחבה של ${P.landing}: מ־x ${P.x1} עד ${P.x1 - P.steps * P.tread - P.landing} (שפת הרחבה ${PLAT.X0}). ירידה ${P.steps * P.rise} אמות: הסף ב־y ${P.sill}.`, '');
if (inBox.length) bad.push('pass:box');
if (Math.abs(P.x1 - P.steps * P.tread - P.landing - PLAT.X0) > 1e-6) bad.push('pass:length');
const moved = S.slab.specZ != null && S.slab.specZ !== S.slab.z;
out.push('## תוצאה', '', bad.length ? '**נמצאו התנגשויות:** ' + bad.join(', ') : moved ? `אין התנגשות. כתובת אחת זזה: \`sod:slab\` (z ${S.slab.specZ} → ${S.slab.z}, פרק 5). כל השאר במקומן.` : 'אין התנגשות. אף כתובת לא זזה.', '');
const file = fileURLToPath(new URL('../../docs/makel/bniya-173-gate-he.md', import.meta.url));
writeFileSync(file, out.join('\n'));
console.log(out.join('\n'));
process.exit(bad.length ? 1 : 0);
