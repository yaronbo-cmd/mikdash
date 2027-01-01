/* ── tnufa 6–8 (23.12.2026) ── olam/tnu-skip.js — the works the stages 6–8 brainstorm cut (Gemini + ChatGPT, docs/brainstorm/
 * shlav-06-08-tnufa/03-sikum-he.md): given to the crews in the world (done, no stars, no points, st.res[id].skip + .tnu), as the sea
 * and the Golah were given before (h128 seaSkip, h129 golahSkip). The pack's count leaves them out. ?tnufa=0 = every work in play.
 *   stage 6: sea1 (the ropes before the storm) and sea3 (the hoist at Akko) to the crews: the sea is one short story, sea2, from the
 *            throw (Yoma 38a); the wickets once (wicketN), the south and the pair to the masons.
 *   stage 7: the bench of seven stones and the rows (gazit1, gazit2: no source for the game) to the crews: the Gazit is the court
 *            itself, gazit3 (the semicha, Sanhedrin 4:4).
 *   stage 8: the frame once (frame1), frame2/3 to the carpenters: the frame goes straight on to the pour.
 */
export const TNU_CUT = (() => { try { return !/[?&#]tnufa=0\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();
/* ── 26.12.2026 ── ירון 23.12 22:02: "אל תקצץ כלום. לא אישרתי קיצוץ." — these eight rounds are IN PLAY again until he decides; ?kitzur=1 / #kitzur=1
 * = the crews do them (the brainstorm's proposal). The works of stages 0–2 (tnu-cut012.js) he did approve: they go by TNU_CUT, as before. */
export const CUT68 = TNU_CUT && (() => { try { return /[?&#]kitzur=1\b/.test(String(location.search) + String(location.hash)); } catch (e) { return false; } })();
export const CUT = Object.freeze({ h128: ['sea1', 'sea3', 'wicketS', 'wickets'], h129: ['gazit1', 'gazit2'], h131: ['frame2', 'frame3'] });

/** a save the crews' rounds came in: those with no work of his after them in the plan go back to him */
function giveBack(M, ids) {
  const st = M.st, crews = (id) => !!(st.res && st.res[id] && st.res[id].tnu);
  if (!ids.some(crews)) return M;
  let last = -1; M.plan.forEach((m, i) => { if (M.isDone(m.id) && !(st.res[m.id] && st.res[m.id].skip)) last = i; });
  M.plan.forEach((m, i) => { if (i > last && ids.includes(m.id) && crews(m.id)) { delete st.res[m.id]; st.done = st.done.filter((x) => x !== m.id); } });
  st.i = st.done.length; if (st.cur && ids.includes(st.cur)) st.cur = null;
  return M;
}

/** give `ids` to the crews (each not done yet), keep the open work; `after(id)` lets the pack leave the crews' result in the save */
export function crewsTake(M, ids, after) {
  if (!M || !M.st) return M;
  if (!CUT68) return giveBack(M, ids);
  const st = M.st, cur = st.cur;
  for (const id of ids) {
    if (M.isDone(id) || !M.plan.some((m) => m.id === id)) continue;
    st.cur = id; M.done({ stars: 0, q: 0, pts: 0 });
    if (st.res[id]) { st.res[id].skip = 1; st.res[id].tnu = 1; }
    if (after) { try { after(id); } catch (e) { /* */ } }
  }
  st.cur = cur && !M.isDone(cur) ? cur : null;
  return M;
}
export const tnuSkipped = (M, plan) => plan.filter((m) => M.st.res[m.id] && M.st.res[m.id].skip).length;
