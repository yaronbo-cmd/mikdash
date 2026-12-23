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
export const CUT = Object.freeze({ h128: ['sea1', 'sea3', 'wicketS', 'wickets'], h129: ['gazit1', 'gazit2'], h131: ['frame2', 'frame3'] });

/** give `ids` to the crews (each not done yet), keep the open work; `after(id)` lets the pack leave the crews' result in the save */
export function crewsTake(M, ids, after) {
  if (!TNU_CUT || !M || !M.st) return M;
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
