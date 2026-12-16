/* ── build 171 ── world/kelim69.js — rule 69 "כלי העבודה יורדים בסוף כל משימה" (spec docs/specs/klal-69-kelim-yordim-he.md, the
 * inventory docs/specs/klal-69-mlai-he.md). THE ONE LIST of the work tools a stage leaves in the persistent world, and the one function
 * that says whether a tool stands in the world now or is released ("ירד").
 *
 * Two layers (spec, "חזרה למשחקון שנגמר"):
 *   · the world layer: a tool stands only while its release condition has not come true, computed from the existing save (nothing new
 *     is written; an old save loads as is);
 *   · the minigame layer: while an act of the tool's own minigame runs (the first time or a return visit), the tool stands for that
 *     act — the director tells this module (actOn / actOff). When the act's summary closes, the world is computed again.
 * Release conditions: 'A' — the end of the visit (a tool that holds nothing: shown only while its own act runs); 'B' — the thing it
 * holds is finished (item.holds(M) true while it still holds: an existing save field); 'C' — the whole house built (no tool today).
 * "Released" = the world's file does not draw it (or hides it: not visible, no shadow), its floor and walls are not there, it is not
 * touched; the world file asks shown(id, M) only when it rebuilds (its own state key), never per frame.
 * Kill switch: ?k69=0 in the URL — build 168's world (every tool drawn as before). Old code is never deleted: each world file keeps its
 * drawing and only asks here first.
 *   KELIM · K69 · shown(id, M) · sig(pack) · actOn(pack, kind) · actOff(pack) · listen(pack, fn) · bookOf(id)
 */
import { BOOK } from './grid.js';

const flagOff = (() => { try { const q = new URLSearchParams((globalThis.location && globalThis.location.search) || ''); return q.get('k69') === '0'; } catch (e) { return false; } })();
/** the state of the rule: on (false with ?k69=0); run[pack] = the kind of the act running now in that pack (or absent) */
export const K69 = { on: !flagOff, run: {}, ver: 0 };

/* ───────── the list: one row per tool; book = [section, entry id] in the address book (rule 65) ───────── */
const ORDER9 = ['site', 'formLying', 'formUp', 'filled', 'bare', 'lined'];
const blk9 = (M) => { try { return M && M.block ? M.block() : 'site'; } catch (e) { return 'site'; } };
export const KELIM = {
  // stage 13 · the Ulam: the gantry on the steps' top that lays the five lintels (h136/world.js crane(); the act maltra reads its hook)
  's13.crane': { stage: 13, pack: 'h136', kinds: ['maltra'], cond: 'A', book: ['s13', 'maltra:crane'], label: 'המנוף שעל המעלות', big: true },
  // stage 09 · the sovev: the strip's timber on the pile (h132/world.js pileWood: sills, braces, belts, the wedge)
  's09.pile': { stage: 9, pack: 'h132', kinds: ['strip'], cond: 'A', book: ['s09', 'strip:pile'], label: 'ערימת העץ של הפירוק' },
  // stage 09: the four form walls — they hold the fill until the strip ('B': the block before 'bare'); after it they lie where they
  // fell (h132/walls3d.js lieAfter) and hold nothing
  's09.walls': { stage: 9, pack: 'h132', kinds: ['strip'], cond: 'B', book: ['s09', 'form:wall:N'], label: 'ארבעת לוחות התבנית', big: true,
    holds: (M) => ORDER9.indexOf(blk9(M)) < ORDER9.indexOf('bare') },
  // stage 10 · the altar: the heap of the fit stones by the kevesh's foot (h133/world.js stockHeap; its floor in floorAt)
  's10.stock': { stage: 10, pack: 'h133', kinds: ['nail', 'kevesh'], cond: 'A', book: ['s10', 'stock'], label: 'ערימת האבנים ליד רגל הכבש' },
  // stage 11 · the horns: the goldsmith's corner in the women's court (h134/world.js workshop): bench and awning, the test stand, the
  // basin, the spare cups' shelf. The shelf of the REJECTED cups (rule 55, each kept) is NOT here: an open question to the owner.
  's11.tzoref': { stage: 11, pack: 'h134', kinds: ['chotem'], cond: 'A', book: ['s11', 'tzoref'], label: 'פינת הצורף: השולחן, הסוכך, המעמד, האגן, מדף הרזרבה' },
  // ── b171 wave 2: the other stages. A row with cond 'B' and no holds(M) = a tool its world file ALREADY draws from the save (build 168's
  //    code, unchanged): it is in the list so the list is the one list; shown() answers true for it and the world file decides ──
  // stage 00 · the planning (pack0's key is 'h139'): the survey's stakes with their pennants on the Mount (h140/world0.js mountMarks)
  's00.stakes': { stage: 0, pack: 'h139', kinds: ['seker'], cond: 'A', book: ['s00', 'sw:survey'], label: 'יתדות הסקר עם הדגלונים' },
  // stage 01 · the sledge with the block waiting at the quarry: it holds the block (a record) — drawn only while one waits (h165/world165.js)
  's01.sled': { stage: 1, pack: 'h165', kinds: ['hovala'], cond: 'B', book: ['nihul', 'flag:n:quarry'], label: 'המזחלת עם הגוש שמחכה במחצבה' },
  // stage 02 · the narrow scaffold on both sides of a key stone: from the crane's lift until the bosses are dressed (h146/world2.js: crane.done && !ziz.done)
  's02.scaffold': { stage: 2, pack: 'h146', kinds: ['zizim'], cond: 'B', book: ['s02', 'crane:N'], label: 'הפיגום הצר משני צדי החומה' },
  // stage 03 · the target masts and the closing pole: until the stage's end (h145/world3.js mastsBuild: st.masts[k] && !st.ended)
  's03.masts': { stage: 3, pack: 'h145', kinds: [], cond: 'B', book: ['s03n', 'pole:closing'], label: 'תרני הכיוון ומוט הסגירה' },
  // stage 04 · a gate's temporary frame and its two trestles: until its leaves are hung (h144/world4.js: Q.frame.visible = built && !hung)
  's04.frame': { stage: 4, pack: 'h144', kinds: ['tliya'], cond: 'B', book: ['s04', 'frame:nitzotz'], label: 'המסגרת הזמנית ושני החמורים' },
  // stage 05 · the broken raised column's halves by the gate's stone pile (a fragment, the owner's question 3; h130/world.js galSync)
  's05.broke': { stage: 5, pack: 'h130', kinds: ['gallery'], cond: 'A', book: ['s05', 'broke'], label: 'חצאי העמוד השבור ליד השער' },
  // stage 06 · the work ramp, its timbers (the broken one too), the sledge with the leaf, the capstan: they hold the leaf until the
  // capstan's work hangs the doors (h128/world.js stateOf: ramp = !cap)
  's06.ramp': { stage: 6, pack: 'h128', kinds: ['capstan'], cond: 'B', book: ['s06', 'ramp:foot'], label: 'רמפת העץ, הקורות, המזחלת עם הכנף, הכננת' },
  // stage 07 · the timber centering of the two small arches and the great vault's rings: until the arch is freed (h129/world.js rebuild)
  's07.centering': { stage: 7, pack: 'h129', kinds: ['vault'], cond: 'B', book: ['s07', 'vault:N'], label: 'טפסנות הקשתות והכיפה' },
  // stage 07: the fallen arch stone broken on the floor by the wall (a fragment, question 3); its replacement of another shade stays
  's07.fallen': { stage: 7, pack: 'h129', kinds: ['vault'], cond: 'A', book: ['s07', 'vault:N'], label: 'האבן שנפלה ליד הקיר' },
  // stage 08 · the witness's four stakes at the altar's corners (h131/world.js siteBuild; hidden in place)
  's08.stakes': { stage: 8, pack: 'h131', kinds: ['frame'], cond: 'A', book: ['s08', 'stake:NW'], label: 'ארבע יתדות העד' },
  // stage 08: the pit's stones' pile by the altar (h131-pile) until the pour takes them (h131/world.js siteSync)
  's08.pile': { stage: 8, pack: 'h131', kinds: ['pit', 'pour'], cond: 'A', book: ['s08', 'pile'], label: 'ערימת אבני הבור' },
  // stage 08: the wooden cradle at the pit in Beit Kerem (the pit lane's own, pit3d.js; hidden in place). The rejects' heap stays.
  's08.cradle': { stage: 8, pack: 'h131', kinds: ['pit'], cond: 'A', book: ['s08', 'stand:pit'], label: 'עריסת העץ בבור' },
  // stage 08: the frame and the two timbers hold the mix until the finale pulls them (h131/world.js siteSync: until 'finale')
  's08.frame': { stage: 8, pack: 'h131', kinds: ['frame', 'pour', 'finale'], cond: 'B', book: ['s08', 'frame:N'], label: 'המסגרת ושתי הקורות' },
  // stage 10 · the crews' scaffolds and the three fill heaps: until the upper body is built (h133/world.js: builtOf malben)
  's10.crews': { stage: 10, pack: 'h133', kinds: [], cond: 'B', book: ['s10', 'frame:crew:N'], label: 'פיגומי הצוותים וערימות המילוי' },
  // stage 11 · a horn's wooden frame, its core, the pebbles' baskets, the salt: by the horn's own state (h134/world.js hornGroup)
  's11.forms': { stage: 11, pack: 'h134', kinds: [], cond: 'B', book: ['s11', 'horn:SE:stand'], label: 'מסגרות העץ, הליבות, סלי החלוקים, גוש המלח' },
  // stage 12 · the knobs' rack and the thin rods to the plugs (the spigots' act reads its knobs: SH12.refs.knobs); Phase B's kiyor
  // station (h157/act-kiyor.js) draws its own and reads none of them (checked build 171)
  's12.rack': { stage: 12, pack: 'h135', kinds: ['dadim'], cond: 'A', book: ['s12', 'kiyor:rack'], label: 'מתלה הידיות והמוטות הדקים' },
  's12.basket': { stage: 12, pack: 'h135', kinds: ['dadim'], cond: 'A', book: ['s12', 'kiyor:basket'], label: 'סל הדדים' },
  // stage 14 · the carpenters' yard: the bench, the boards' pile, the chips' heap (the owner: all three come down; the act owns it while it runs)
  's14.yard': { stage: 14, pack: 'h137', kinds: ['hakzaa'], cond: 'A', book: ['s14', 'hakzaa:yard'], label: 'חצר הנגרים: השולחן, ערימת הקרשים, ערימת השבבים' },
};

/** the address book's entry of a tool (or null): every tool has a fixed place */
export function bookOf(id) {
  const it = KELIM[id]; if (!it || !it.book) return null;
  const S = BOOK[it.book[0]]; const E = S && Array.isArray(S.entries) ? S.entries : null;
  return E ? E.find((e) => e.id === it.book[1]) || null : null;
}
/** does this tool stand in the world now? M: the pack's model (the save's state); never writes anything */
export function shown(id, M) {
  if (!K69.on) return true;
  const it = KELIM[id]; if (!it) return true;   // (a thing not in the list is never taken down)
  const k = K69.run[it.pack];
  if (k && (!it.kinds || !it.kinds.length || it.kinds.includes(k))) return true;   // (the minigame layer: its own act is running)
  if (it.cond === 'B') { if (!it.holds) return true; try { return !!it.holds(M); } catch (e) { return true; } }   // (no holds: its world file draws it from the save itself)
  if (it.cond === 'C') return true;   // (no such tool today; the house's end is not read here)
  return false;   // 'A': not while no act of its own runs
}
/** a short signature for a world file's state key (the key changes when a tool's layer changes) */
export function sig(pack) { return K69.on ? 'k' + (K69.run[pack] || '-') : 'k0'; }

/** a tool hidden in place (built once, not redrawn): the group AND each of its meshes (the game's sight rays — stages.js gwSeen,
 *  avodah/works/common.js seen — ask only the hit mesh's own visible flag); called on a change of the layer, never per frame */
export function showDeep(o, on) { if (!o) return; o.visible = !!on; try { o.traverse((q) => { if (q !== o && q.isMesh) { if (q.userData.k69cast === undefined) q.userData.k69cast = q.castShadow; q.visible = !!on; q.castShadow = !!on && q.userData.k69cast; } }); } catch (e) { /* */ } }
const LIS = {};
/** a world file's rebuild (called on a change of the minigame layer, never per frame) */
export function listen(pack, fn) { (LIS[pack] || (LIS[pack] = [])).push(fn); }
function tell(pack) { K69.ver++; for (const f of LIS[pack] || []) { try { f(); } catch (e) { console.warn('[k69] listen', pack, e && e.message); } } }
/** the director: an act of this pack begins (before the act is made: its tools stand when it looks for them) */
export function actOn(pack, kind) { if (!pack || K69.run[pack] === kind) return; K69.run[pack] = kind || '?'; tell(pack); }
/** the removal's look (the owner, spec question 2: "with dust, light"): when the act's layer goes, a BIG tool (big: true) that stood for
 *  that act and is released now, its place 20 amot or more from the camera, gets ONE small light dust puff where it stood (the stages'
 *  pooled dustBurst; at most 3 at once). Nearer or small tools are simply gone behind the summary. No fade: the tools' materials are
 *  shared (a fade would need cloning them) — the removal is instant. cam: { x, y, z }; dust(x, y, z, n, size, spread, up) */
const FX = { t: [] };
export function releaseFx(pack, cam, dust, M) {
  if (!K69.on || !pack || !cam || typeof dust !== 'function') return 0;
  const k = K69.run[pack]; if (!k) return 0;
  const now = (globalThis.performance && performance.now()) || Date.now(); FX.t = FX.t.filter((t) => now - t < 1600);
  let n = 0;
  for (const [id, it] of Object.entries(KELIM)) {
    if (!it.big || it.pack !== pack || (it.kinds && it.kinds.length && !it.kinds.includes(k))) continue;
    if (it.cond === 'B') { try { if (!it.holds || it.holds(M)) continue; } catch (e) { continue; } }   // (still holding: it stays)
    const e = bookOf(id); if (!e || FX.t.length >= 3) continue;
    const y = Number.isFinite(+e.y) ? +e.y : cam.y - 6;
    if (Math.hypot(e.x - cam.x, y - cam.y, e.z - cam.z) < 20) continue;
    try { dust(e.x, y, e.z, 6, 2.2, 2, 1.2); FX.t.push(now); n++; } catch (ee) { /* */ }
  }
  return n;
}
/** the director: the act's summary closed, or the act ended any other way (a skip, a leave): the world computed from the save again */
export function actOff(pack) { if (!pack || !K69.run[pack]) return; delete K69.run[pack]; tell(pack); }
try { globalThis.__K69 = { K69, KELIM, shown, bookOf, actOn, actOff, releaseFx, FX }; } catch (e) { /* (the probes' eyes) */ }
