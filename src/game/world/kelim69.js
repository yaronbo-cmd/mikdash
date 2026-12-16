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
  's13.crane': { stage: 13, pack: 'h136', kinds: ['maltra'], cond: 'A', book: ['s13', 'maltra:crane'], label: 'המנוף שעל המעלות' },
  // stage 09 · the sovev: the strip's timber on the pile (h132/world.js pileWood: sills, braces, belts, the wedge)
  's09.pile': { stage: 9, pack: 'h132', kinds: ['strip'], cond: 'A', book: ['s09', 'strip:pile'], label: 'ערימת העץ של הפירוק' },
  // stage 09: the four form walls — they hold the fill until the strip ('B': the block before 'bare'); after it they lie where they
  // fell (h132/walls3d.js lieAfter) and hold nothing
  's09.walls': { stage: 9, pack: 'h132', kinds: ['strip'], cond: 'B', book: ['s09', 'form:wall:N'], label: 'ארבעת לוחות התבנית',
    holds: (M) => ORDER9.indexOf(blk9(M)) < ORDER9.indexOf('bare') },
  // stage 10 · the altar: the heap of the fit stones by the kevesh's foot (h133/world.js stockHeap; its floor in floorAt)
  's10.stock': { stage: 10, pack: 'h133', kinds: ['nail', 'kevesh'], cond: 'A', book: ['s10', 'stock'], label: 'ערימת האבנים ליד רגל הכבש' },
  // stage 11 · the horns: the goldsmith's corner in the women's court (h134/world.js workshop): bench and awning, the test stand, the
  // basin, the spare cups' shelf. The shelf of the REJECTED cups (rule 55, each kept) is NOT here: an open question to the owner.
  's11.tzoref': { stage: 11, pack: 'h134', kinds: ['chotem'], cond: 'A', book: ['s11', 'tzoref'], label: 'פינת הצורף: השולחן, הסוכך, המעמד, האגן, מדף הרזרבה' },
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
  if (it.cond === 'B') { try { return !!(it.holds && it.holds(M)); } catch (e) { return true; } }
  if (it.cond === 'C') return true;   // (no such tool today; the house's end is not read here)
  return false;   // 'A': not while no act of its own runs
}
/** a short signature for a world file's state key (the key changes when a tool's layer changes) */
export function sig(pack) { return K69.on ? 'k' + (K69.run[pack] || '-') : 'k0'; }

const LIS = {};
/** a world file's rebuild (called on a change of the minigame layer, never per frame) */
export function listen(pack, fn) { (LIS[pack] || (LIS[pack] = [])).push(fn); }
function tell(pack) { K69.ver++; for (const f of LIS[pack] || []) { try { f(); } catch (e) { console.warn('[k69] listen', pack, e && e.message); } } }
/** the director: an act of this pack begins (before the act is made: its tools stand when it looks for them) */
export function actOn(pack, kind) { if (!pack || K69.run[pack] === kind) return; K69.run[pack] = kind || '?'; tell(pack); }
/** the director: the act's summary closed, or the act ended any other way (a skip, a leave): the world computed from the save again */
export function actOff(pack) { if (!pack || !K69.run[pack]) return; delete K69.run[pack]; tell(pack); }
try { globalThis.__K69 = { K69, KELIM, shown, bookOf, actOn, actOff }; } catch (e) { /* (the probes' eyes) */ }
