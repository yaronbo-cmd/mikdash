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
export const K69 = { on: !flagOff, run: {}, ver: 0, hold: {}, aim: {} /* ── b171 run 9 ── (aim[pack]: the kind of the work the player is led to, see aimAt) ── /b171 ── */ };   // ── b171 run 6 ── (hold[pack]: the pending release, see holdBig) ── /b171 ──

/* ───────── the list: one row per tool; book = [section, entry id] in the address book (rule 65) ───────── */
const ORDER9 = ['site', 'formLying', 'formUp', 'filled', 'bare', 'lined'];
const blk9 = (M) => { try { return M && M.block ? M.block() : 'site'; } catch (e) { return 'site'; } };
export const KELIM = {
  // stage 13 · the Ulam: the gantry on the steps' top that lays the five lintels (h136/world.js crane(); the act maltra reads its hook)
  // ── b171 run 8 ── (the owner 17.12: "remove whatever is not needed" — a tool stays while a minigame of its stage still needs it. Of the
  //    stage's three works only the lintels' (maltra.js: the hook hangs from SH13.refs.crane) uses the crane: the cedar poles ride their own
  //    trolley on a rail (kelonsa.js), the chains are climbed (sharsheret.js). So it stands from the stage's start, between the works too,
  //    until the lintels' work is built (M.built('maltra'): st.done / st.crews, the save as it is), then comes down with the walk view's
  //    fade and light puff (holdBig: the maltra summary closes with it released). A return visit to maltra raises it for that act. Before
  //    run 8: cond 'A', the crane only while maltra ran.) ── /b171 ──
  's13.crane': { stage: 13, pack: 'h136', kinds: ['maltra'], cond: 'B', book: ['s13', 'maltra:crane'], label: 'המנוף שעל המעלות', big: true,
    holds: (M) => !(M && typeof M.built === 'function' && M.built('maltra')) },
  // stage 09 · the sovev: the strip's timber on the pile (h132/world.js pileWood: sills, braces, belts, the wedge)
  's09.pile': { stage: 9, pack: 'h132', kinds: ['strip'], cond: 'A', book: ['s09', 'strip:pile'], label: 'ערימת העץ של הפירוק' },
  // stage 09: the four form walls — they hold the fill until the strip ('B': the block before 'bare'); after it they lie where they
  // fell (h132/walls3d.js lieAfter) and hold nothing
  's09.walls': { stage: 9, pack: 'h132', kinds: ['strip'], cond: 'B', book: ['s09', 'form:wall:N'], label: 'ארבעת לוחות התבנית', big: true,
    holds: (M) => ORDER9.indexOf(blk9(M)) < ORDER9.indexOf('bare') },
  // ── b171 run 4: the owner's decision on question 6 — the per-level souvenirs GO (condition A: a station's things stand only while its
  //    own act runs; no act reads them: h132/world.js and h133/world.js draw them from the save's done list, nothing else touches them) ──
  's09.keep.form': { stage: 9, pack: 'h132', kinds: ['form'], cond: 'A', book: ['s09', 'keep:form'], label: 'ערמות הטריזים לפי רמות' },
  's09.keep.fill': { stage: 9, pack: 'h132', kinds: ['fill'], cond: 'A', book: ['s09', 'keep:fill'], label: 'סלי האבנים לפי רמות' },
  's09.keep.strip': { stage: 9, pack: 'h132', kinds: ['strip'], cond: 'A', book: ['s09', 'keep:strip'], label: 'שכבות קורות החגורה לפי רמות' },
  's09.keep.sikra': { stage: 9, pack: 'h132', kinds: ['sikra'], cond: 'A', book: ['s09', 'keep:sikra'], label: 'המחצלת וקערות הסיקרא לפי רמות' },
  's10.keep.malben': { stage: 10, pack: 'h133', kinds: ['malben'], cond: 'A', book: ['s10', 'keep:w2'], label: 'החבלים המגולגלים לפי רמות (עבודה 2)' },
  's10.keep.kevesh': { stage: 10, pack: 'h133', kinds: ['kevesh'], cond: 'A', book: ['s10', 'keep:w3'], label: 'הגלילים לפי רמות (עבודה 3)' },
  's10.keep.nima': { stage: 10, pack: 'h133', kinds: ['nima'], cond: 'A', book: ['s10', 'keep:w4'], label: 'היתדות עם הנוצה לפי רמות (עבודה 4)' },
  // stage 10 · the altar: the heap of the fit stones by the kevesh's foot (h133/world.js stockHeap; its floor in floorAt)
  // ── b171 run 5: condition B (the reviewers: it vanished between the choosing and the kevesh). It holds the fit stones the kevesh is
  //    built of: it stands from the choosing (build 168: h133/world.js draws it once nail is built) until the kevesh is built — the same
  //    save fact h133 reads for "kevesh done" (M.built('kevesh'), st.done / st.crews); its own acts (nail, kevesh) raise it too ──
  's10.stock': { stage: 10, pack: 'h133', kinds: ['nail', 'kevesh'], cond: 'B', book: ['s10', 'stock'], label: 'ערימת האבנים ליד רגל הכבש',
    holds: (M) => !(M && typeof M.built === 'function' && M.built('kevesh')) },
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
  // ── b171 run 8 ── the leftovers (the owner 17.12: "remove whatever is not needed"). act: false = the minigame layer never raises the row
  //    (its world file builds it once, before; nothing of an act needs it): only the save decides ──
  // stage 05 · the gallery's ladders (h130/world.js galDraw, BOOK.s05 ladder0..5): they stand while the stage is built (M.finished(): every
  // mission of its plan done, or the crews'); after it, only while the gallery's act (its own galDraw), the light's (light1 climbs the
  // gallery's practice ladder, BOOK n:practice) or the evening's (the women on the gallery) runs. No walk reaches the gallery: the walk's
  // floor (stages.js groundAt, no floorHook of stage 05) never goes up there, and the ladders are not climbed outside light1's act.
  's05.ladders': { stage: 5, pack: 'h130', kinds: ['gallery', 'light', 'eve'], cond: 'B', book: ['s05', 'ladder0'], label: 'סולמות הגזוזטרא',
    holds: (M) => !(M && typeof M.finished === 'function' && M.finished()) },
  // stage 05: the site's crews (h130/world.js siteBuild, BOOK.s05 n:scaff0..3): four scaffolds with a mason on each, the stone piles.
  // Until the stage is built; then the scaffolds, the piles AND their masons go together (no one left standing on air)
  's05.crews': { stage: 5, pack: 'h130', kinds: [], act: false, cond: 'B', book: ['s05', 'n:scaff0'], label: 'פיגומי הצוותים, הבנאים עליהם, ערימות האבן',
    holds: (M) => !(M && typeof M.finished === 'function' && M.finished()) },
  // stage 12 · the wooden platform by the mukhni's wheel and its stairs (h135/world.js mukhni(), floorAt12, wallsAt12; BOOK.s12
  // mukhni:platform). The mukhni itself (wheel, drum, chains, brake) is the Temple's and stays. The kohen stands on it in the mukhni's act
  // and in the stage's finale (pack.js sinking): it stands until the stage is built AND its first night played (st.finale; a save the
  // crews built has no finale), then only for a return visit to the mukhni. Phase B's kiyor station (h157/act-kiyor.js) stands at
  // BOOK.sB kiyor.stand on the court's floor and turns a wheel drawn on the screen: it reads neither the platform nor its floor.
  's12.platform': { stage: 12, pack: 'h135', kinds: ['mukhni'], cond: 'B', walk: true, book: ['s12', 'mukhni:platform'], label: 'במת העץ והמדרגות ליד גלגל המוכני',
    holds: (M) => !(M && typeof M.finished === 'function' && M.finished() && M.st && (M.st.finale || M.st.crews)) },
  // stage 00 · the fill's gold ghost (h140/world0.js mountMarks, 'h140-ghost'): the depth the survey measured at a region's depth points
  // (s0.knots). A plan's mark for the work of stage 01: it stands until that region is built (M.regionDone(r): rock, wall and fill, the
  // h139 save under the same key), region by region (holds(M, r))
  's00.ghost': { stage: 0, pack: 'h139', kinds: [], act: false, cond: 'B', book: ['s00', 'sw:d1'], label: 'רוח המילוי (זהב שקוף)',
    holds: (M, r) => !(M && typeof M.regionDone === 'function' && r && M.regionDone(r)) },
  // stage 10 · work 1's per-level fit stones at the pit in Beit Kerem (h133/world.js keeps, 'h133-keep-nail'): the owner's question 6
  // like works 2–4 (BOOK.s10 keep:w1, the pit's sheet in world amot)
  's10.keep.nail': { stage: 10, pack: 'h133', kinds: ['nail'], cond: 'A', book: ['s10', 'keep:w1'], label: 'אבני ההתאמה לפי רמות (עבודה 1, בבור)' },
  // ── /b171 run 8 ──
};

/** the address book's entry of a tool (or null): every tool has a fixed place */
export function bookOf(id) {
  const it = KELIM[id]; if (!it || !it.book) return null;
  const S = BOOK[it.book[0]]; const E = S && Array.isArray(S.entries) ? S.entries : null;
  return E ? E.find((e) => e.id === it.book[1]) || null : null;
}
/** does this tool stand in the world now? M: the pack's model (the save's state); never writes anything */
export function shown(id, M, part) {   // ── b171 run 8 ── (part: the row's own piece — a region of stage 0 — handed to holds(M, part)) ── /b171 ──
  if (!K69.on) return true;
  const it = KELIM[id]; if (!it) return true;   // (a thing not in the list is never taken down)
  const k = K69.run[it.pack];
  if (k && it.act !== false /* ── b171 run 8 ── ── /b171 ── */ && (!it.kinds || !it.kinds.length || it.kinds.includes(k))) return true;   // (the minigame layer: its own act is running)
  { const H = K69.hold[it.pack]; if (H && H.ids.includes(id)) return true; }   // ── b171 run 6 ── (a big far tool held after its act until the walk view is back: then it fades) ── /b171 ──
  if (it.walk && K69.aim[it.pack] && it.kinds && it.kinds.includes(K69.aim[it.pack])) return true;   // ── b171 run 9 ── (a tool the player must climb to begin its work — the mukhni's platform — stands already while he is led to that work: the walk line says to climb it) ── /b171 ──
  if (it.cond === 'B') { if (!it.holds) return true; try { return !!it.holds(M, part); } catch (e) { return true; } }   // (no holds: its world file draws it from the save itself)
  if (it.cond === 'C') return true;   // (no such tool today; the house's end is not read here)
  return false;   // 'A': not while no act of its own runs
}
/** a short signature for a world file's state key (the key changes when a tool's layer changes) */
export function sig(pack) { return K69.on ? 'k' + (K69.run[pack] || '-') + (K69.aim[pack] ? 'a' + K69.aim[pack] : '') + (K69.hold[pack] ? 'h' : '') /* ── b171 run 6 ── ── /b171 ── */ : 'k0'; }

/** a tool hidden in place (built once, not redrawn): the group AND each of its meshes (the game's sight rays — stages.js gwSeen,
 *  avodah/works/common.js seen — ask only the hit mesh's own visible flag); called on a change of the layer, never per frame */
export function showDeep(o, on) { if (!o) return; o.visible = !!on; try { o.traverse((q) => { if (q !== o && q.isMesh) { if (q.userData.k69cast === undefined) q.userData.k69cast = q.castShadow; q.visible = !!on; q.castShadow = !!on && q.userData.k69cast; } }); } catch (e) { /* */ } }
/** ── b171 fix ── a tool hidden deep that OTHER code shows again at group level (stage 09's form walls: form.js / strip.js / world.js set
 *  grp.visible): on false the group and every mesh under it hidden (each mesh's own flag and shadow kept in userData, so a mesh hidden
 *  for its own reason stays hidden on the way back); on true only what this hid comes back. The sight rays (stages.js gwSeen,
 *  avodah/works/common.js seen) then never meet a released tool. A group already in the asked state is not walked again (k69deep;
 *  whoever rebuilds its children clears it). Called on a change of the layer or of the stage's state, never per frame. */
export function holdDeep(o, on) {
  if (!o) return; on = !!on;
  if (o.visible === on && o.userData.k69deep === on) return;
  o.visible = on; o.userData.k69deep = on;
  try {
    o.traverse((q) => {
      if (q === o || !q.isMesh) return;
      if (!on) { if (!q.userData.k69hid) { q.userData.k69hid = 1; q.userData.k69vis = q.visible; q.userData.k69sh = q.castShadow; } q.visible = false; q.castShadow = false; }
      else if (q.userData.k69hid) { q.userData.k69hid = 0; q.visible = q.userData.k69vis !== false; q.castShadow = !!q.userData.k69sh; }
    });
  } catch (e) { /* */ }
}
const LIS = {};
/** a world file's rebuild (called on a change of the minigame layer, never per frame) */
export function listen(pack, fn) { (LIS[pack] || (LIS[pack] = [])).push(fn); }
/** ── b171 run 9 ── the director's frame: the kind of the work the player is led to now (or null); tells the pack only on a change, and
 *  only when a row of that pack asks for it (walk: true) ── */
export function aimAt(pack, kind) {
  if (!pack) return false; const k = kind || null; if ((K69.aim[pack] || null) === k) return false;
  if (k) K69.aim[pack] = k; else delete K69.aim[pack];
  if (Object.values(KELIM).some((it) => it.pack === pack && it.walk)) tell(pack);
  return true;
}
function tell(pack) { K69.ver++; for (const f of LIS[pack] || []) { try { f(); } catch (e) { console.warn('[k69] listen', pack, e && e.message); } } }
/** the director: an act of this pack begins (before the act is made: its tools stand when it looks for them) */
export function actOn(pack, kind) { if (!pack || K69.run[pack] === kind) return; K69.run[pack] = kind || '?'; tell(pack); }
/** the removal's look (the owner, spec question 2: "with dust, light"): when the act's layer goes, a BIG tool (big: true) that stood for
 *  that act and is released now, its NEAREST point (the bounding box of what its world file placed with place(); the address book's
 *  point when none is placed) 20 amot or more from the camera, gets ONE small light dust puff where it stood (the stages' pooled
 *  dustBurst; at most 3 at once) and a 0.5 s fade: a stand-in copy of it with its OWN cloned materials (the tool's materials are
 *  shared and never touched), no sight ray (raycast off), no shadow, removed and its cloned materials disposed after the fade.
 *  Nearer or small tools are simply gone behind the summary. cam: { x, y, z }; dust(x, y, z, n, size, spread, up) */
export const FX = { t: [], fades: 0, run: [] };   // ── b171 run 6 ── (exported: the tests read it) ── /b171 ──
const OBJ = {};
/** a world file says where a tool is drawn now (its groups; T = THREE): only for the distance and the fade; [] when not drawn */
export function place(id, objs, T) { OBJ[id] = { objs: (objs || []).filter(Boolean), T }; }
function nearOf(id, cam) {
  const P = OBJ[id]; if (!P || !P.T || !P.objs.length) return null;
  try {
    let best = Infinity; const b = new P.T.Box3(), v = new P.T.Vector3(cam.x, cam.y, cam.z);
    for (const o of P.objs) { if (!o.parent || !o.visible) continue; o.updateWorldMatrix(true, true); b.setFromObject(o); if (b.isEmpty()) continue; best = Math.min(best, b.distanceToPoint(v)); }
    return Number.isFinite(best) ? best : null;
  } catch (e) { return null; }
}
/* ── b171 run 7 ── the foot of a placed tool nearest the camera (the puff's place: the address book's point of a long tool can be far
 * from the end the player stands by) ── */
function footOf(id, cam) {
  const P = OBJ[id]; if (!P || !P.T || !P.objs.length) return null;
  try {
    const u = new P.T.Box3(), b = new P.T.Box3();
    for (const o of P.objs) { if (!o.parent || !o.visible) continue; o.updateWorldMatrix(true, true); b.setFromObject(o); if (!b.isEmpty()) u.union(b); }
    if (u.isEmpty()) return null;
    const v = u.clampPoint(new P.T.Vector3(cam.x, cam.y, cam.z), new P.T.Vector3());
    return { x: v.x, y: u.min.y, z: v.z };
  } catch (e) { return null; }
}
const DUR = 0.5;
function fadeCopy(id, byDt) {
  const P = OBJ[id]; if (!P || !P.T || !P.objs.length) return 0;
  let n = 0;
  for (const o of P.objs) {
    try {
      if (!o.parent || !o.visible) continue;
      let root = o; while (root.parent) root = root.parent; if (!root.isScene) continue;
      o.updateWorldMatrix(true, true);
      const c = o.clone(true); c.name = 'k69-fade'; c.matrixAutoUpdate = false; c.matrix.copy(o.matrixWorld); c.matrixWorldNeedsUpdate = true;
      const mats = new Map(), list = [], geos = new Set();
      c.traverse((q) => {
        if (!q.isMesh) return;
        q.raycast = () => {}; q.castShadow = false; q.receiveShadow = false;
        const sw = (m) => { if (!m) return m; let k = mats.get(m); if (!k) { k = m.clone(); k.transparent = true; k.depthWrite = false; k.userData = { op: m.opacity == null ? 1 : m.opacity }; mats.set(m, k); list.push(k); } return k; };
        q.material = Array.isArray(q.material) ? q.material.map(sw) : sw(q.material);
        if (q.geometry) geos.add(q.geometry);
      });
      // (a geometry its world file disposes while the copy still shows it would be uploaded again: it is disposed again after the fade)
      const gone = new Set(), on = (ev) => gone.add(ev.target); for (const g of geos) g.addEventListener('dispose', on);
      root.add(c); FX.fades++; n++;
      const t0 = (globalThis.performance && performance.now()) || Date.now();
      // ── b171 run 6 ── (the game's own time: the director's tick (fxTick, its dt) moves the fade, as on a slow phone the game itself
      //  moves; the wall-clock loop below is kept for a caller with no tick) ── /b171 ──
      if (byDt) { FX.run.push({ c, list, geos, gone, on, u: 0 }); continue; }
      const step = () => {
        const u = Math.min(1, (((globalThis.performance && performance.now()) || Date.now()) - t0) / 1000 / DUR);
        for (const m of list) m.opacity = m.userData.op * (1 - u);
        if (u < 1 && c.parent) { (globalThis.requestAnimationFrame || ((f) => setTimeout(f, 16)))(step); return; }
        if (c.parent) c.parent.remove(c);
        for (const m of list) m.dispose();
        for (const g of geos) { g.removeEventListener('dispose', on); if (gone.has(g)) g.dispose(); }
        FX.fades--;
      };
      step();
    } catch (e) { /* */ }
  }
  return n;
}
export function releaseFx(pack, cam, dust, M) {
  if (!K69.on || !pack || !cam || typeof dust !== 'function') return 0;
  const k = K69.run[pack]; if (!k) return 0;
  const now = (globalThis.performance && performance.now()) || Date.now(); FX.t = FX.t.filter((t) => now - t < 1600);
  let n = 0;
  for (const [id, it] of Object.entries(KELIM)) {
    if (!it.big || it.pack !== pack || (it.kinds && it.kinds.length && !it.kinds.includes(k))) continue;
    if (it.cond === 'B') { try { if (!it.holds || it.holds(M)) continue; } catch (e) { continue; } }   // (still holding: it stays)
    const e = bookOf(id); if (!e) continue;
    const y = Number.isFinite(+e.y) ? +e.y : cam.y - 6;
    const d = nearOf(id, cam); FX.last = { id, d, book: Math.hypot(e.x - cam.x, y - cam.y, e.z - cam.z) };
    if ((d == null ? FX.last.book : d) < 20) continue;
    fadeCopy(id);
    if (FX.t.length >= 3) continue;
    try { dust(e.x, y, e.z, 6, 2.2, 2, 1.2); FX.t.push(now); n++; } catch (ee) { /* */ }
  }
  return n;
}
/* ── b171 run 6 ── THE REMOVAL SEEN (the reviewers: the fade and the puff ran behind the act's own view, before the camera was back).
 *  At the summary's close the director asks holdBig(pack, M): every BIG tool of the act that is released now (its kinds, cond B no
 *  longer holding) is HELD standing — one pending-release record K69.hold[pack] { ids, t, k, M } — and the act's layer comes down at
 *  once (actOff: the small tools are gone behind the summary, as before). The director's frame calls holdTick(pack, dt, ready, cam,
 *  dust) with its own dt; the record's time runs only while ready (the walk: no act, no film); after WAIT69 of it (the follow camera's
 *  0.9 s glide in from the director's frame, twin.js, and a margin) the distance is measured NOW to the tool's nearest point: 20 amot
 *  or more → the 0.5 s fade (fxTick, the same dt) and its one light dust puff; nearer → simply gone (run 7: the gate is lifted for a held tool, see holdTick). holdDrop(pack): another act
 *  begins, the stage ends or he leaves before the fade — the record goes at once, no effect. One record per pack, no scene walk. */
export const WAIT69 = 1.2;
function outBig(pack, k, M) {
  const out = [];
  for (const [id, it] of Object.entries(KELIM)) {
    if (!it.big || it.pack !== pack || (it.kinds && it.kinds.length && !it.kinds.includes(k))) continue;
    if (it.cond === 'B') { try { if (!it.holds || it.holds(M)) continue; } catch (e) { continue; } }
    out.push(id);
  }
  return out;
}
export function holdBig(pack, M) {
  if (!K69.on || !pack) return 0;
  const k = K69.run[pack]; if (!k) return 0;
  const ids = outBig(pack, k, M); if (!ids.length) return 0;
  K69.hold[pack] = { ids, t: 0, k, M };
  return ids.length;
}
export function holdDrop(pack) { if (!pack || !K69.hold[pack]) return false; delete K69.hold[pack]; tell(pack); return true; }
export function holdTick(pack, dt, ready, cam, dust) {
  const H = pack && K69.hold[pack]; if (!H) return 0;
  if (!ready) return 0;
  H.t += Math.max(0, +dt || 0); if (H.t < WAIT69) return 0;
  delete K69.hold[pack];
  const now = (globalThis.performance && performance.now()) || Date.now(); FX.t = FX.t.filter((t) => now - t < 1600);
  let n = 0;
  for (const id of H.ids) {
    const e = bookOf(id); if (!e || !cam) continue;
    const y = Number.isFinite(+e.y) ? +e.y : cam.y - 6;
    const d = nearOf(id, cam); FX.last = { id, d, book: Math.hypot(e.x - cam.x, y - cam.y, e.z - cam.z), held: +H.t.toFixed(2) };
    // ── b171 run 7 ── (the second review: in the walk's own view the tool stands a few amot away, so the 20-amot gate left the fade
    // and the owner's light dust never seen. A held big tool is in the walk's view by now: it always fades, with its one light puff at
    // its foot nearest the camera, sized by the distance so it reads near and far. The old immediate path, releaseFx, keeps its gate.)
    const dd = d == null ? FX.last.book : d; const f = footOf(id, cam) || { x: e.x, y, z: e.z };
    if (fadeCopy(id, true)) n++;
    if (FX.t.length >= 3 || typeof dust !== 'function') continue;
    try { dust(f.x, f.y, f.z, 6, Math.max(1, Math.min(5, dd * 0.06)), 2, 1.2); FX.t.push(now); FX.puffs = (FX.puffs | 0) + 1; FX.last.puff = [+f.x.toFixed(1), +f.y.toFixed(1), +f.z.toFixed(1)]; } catch (ee) { /* */ }
  }
  tell(pack);   // (the world rebuilt once: the held tool is not drawn; its stand-in fades)
  return n;
}
/** the director's frame: the stand-ins' fades in the game's time (no copy → nothing to do) */
export function fxTick(dt) {
  if (!FX.run.length) return;
  const d = Math.max(0, +dt || 0) * (Number.isFinite(+globalThis.__K69_SLOW) && +globalThis.__K69_SLOW > 0 ? +globalThis.__K69_SLOW : 1);   // (__K69_SLOW: the robots' eye only, a slower fade to photograph on SwiftShader's 2 fps)
  for (let i = FX.run.length - 1; i >= 0; i--) {
    const R = FX.run[i]; R.u = Math.min(1, R.u + d / DUR);
    for (const m of R.list) m.opacity = m.userData.op * (1 - R.u);
    if (R.u < 1 && R.c.parent) continue;
    FX.run.splice(i, 1);
    if (R.c.parent) R.c.parent.remove(R.c);
    for (const m of R.list) m.dispose();
    for (const g of R.geos) { g.removeEventListener('dispose', R.on); if (R.gone.has(g)) g.dispose(); }
    FX.fades--;
  }
}
/** the director: the act's summary closed, or the act ended any other way (a skip, a leave): the world computed from the save again */
export function actOff(pack) { if (!pack || !K69.run[pack]) return; delete K69.run[pack]; tell(pack); }
try { globalThis.__K69 = { K69, KELIM, shown, bookOf, actOn, actOff, releaseFx, FX, holdDeep, place, OBJ, holdBig, holdTick, holdDrop, fxTick, WAIT69, aimAt }; } catch (e) { /* (the probes' eyes) */ }
