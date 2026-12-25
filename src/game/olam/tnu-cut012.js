/* ── bitul 0–2 (23.12.2026) ── olam/tnu-cut012.js — the works of stages 0–2 the "keep / change / merge / cut" brainstorm gave to the
 * crews (docs/brainstorm/bitul-0-2/04-sikum-he.md, approved by ירון 23.12 20:30 UTC: "מקבל ההמלצה שבתמונה. גו."; the definition
 * 06-hagdara-kod-he.md). 13 works → 7. ?tnufa=0 / #tnufa=0 = every work in play, as before (TNU_CUT, olam/tnu-skip.js).
 *   stage 0: "מוכנים לבנייה" (kamut) — the carts are loaded by the yard crew; the stage is the measuring and the plan (plan0.js DOCS).
 *   stage 1: "ממלאים את העמק" (miluy) — the fill crew fills behind every course the child lays: the fill rises to the wall's safe line,
 *            and the region is stable when its wall stands (Josephus, War 5.5.1: the valley filled behind the wall).
 *   stage 2: "מסירים את זיזי ההרמה" (zizim) — the masons dress the bosses off after the crane; the corners when both their sides stand.
 *            "הלילה שופט" and "העולם מגיב" (layla, memune) — no event visits. The lintel and the closing stone are one work: after the
 *            last gate, straight on to the closing stone, no summary between (the pack's noSum).
 * Old code is not touched: each model is wrapped here, at its end. */
import { TNU_CUT } from './tnu-skip.js';

export const CUT012 = TNU_CUT;

/** stage 1 (h139/site.js createH139, under build 165's v7 too): the fill to the crews */
export function cut1(M) {
  if (!CUT012 || !M || !M.st || M.__cut1) return M;
  M.__cut1 = true;
  const st = M.st;
  const fill = () => {
    for (const r of Object.keys(st.regions || {})) {
      const R = st.regions[r]; if (!R || !R.cols) continue;
      const safe = M.safeOf(r);
      R.cols = R.cols.map((h, i) => Math.max(h, safe[i] || 0));
      if (R.courses > 0 && M.wallDone(r)) R.stable = 1;
    }
  };
  const so = M.stationOf;
  M.stationOf = (k) => (k === 'miluy' && !st.link ? null : so(k));
  const dn = M.done;
  M.done = (res) => { const back = dn(res); fill(); return back; };
  fill();
  return M;
}

/** stage 2 (h146/site2.js createH146): the bosses and the corners to the masons, no event visits */
export function cut2(M, o = {}) {
  if (!CUT012 || !M || !M.st || M.__cut2) return M;
  M.__cut2 = true;
  const st = M.st, S = o.STRETCHES || [], C = o.CORNERS || [], SIDE_OF = o.SIDE_OF || {}, SIDES = o.SIDES || {};
  const masons = () => {
    for (const s of S) if (M.craneDone(s) && !M.zizDone(s)) st.ziz[s] = { done: true, humps: [], lv: 1, tnu: 1 };
    for (const c of C) {
      if (M.zizDone(c)) continue;
      const sides = c === 'cNW' ? ['N', 'W'] : ['S', 'W'];
      if (sides.every((sd) => S.filter((s) => SIDE_OF[s] === sd).every((s) => M.craneDone(s)))) { st.corner[c] = { done: true, stones: [], tnu: 1 }; st.ziz[c] = { done: true, humps: [], lv: 3, tnu: 1 }; }
    }
    for (const sd of Object.keys(SIDES)) if (M.sideDone(sd) && !st.units.includes(sd)) { st.units.push(sd); st.bonusDue.push({ k: 'side', side: sd }); }
  };
  M.eventAfter = () => null;
  if (st.ev && st.ev.due) { st.ev.due = null; if (st.cur && /^(layla|memune)@/.test(st.cur)) { st.cur = null; st.where = null; } }
  const op = M.open;
  M.open = () => op().filter((m) => m.k !== 'zizim' || st.link);
  const dn = M.done;
  M.done = (res) => { const back = dn(res); masons(); return back; };
  // a save from before: what was half done stays, the masons catch up (no bonus for a side closed before the cut)
  const u0 = st.units.slice(); masons(); st.bonusDue = st.bonusDue.filter((b) => b.k !== 'side' || u0.includes(b.side) || false);
  return M;
}

/** stage 2: the lintel and the closing stone are one work — after the last gate, straight on, no summary between */
export const sgiraFollows = (m, M) => CUT012 && !!m && m.k === 'mashkof' && !!M && M.allBuilt && M.allBuilt() && !M.st.sgira;
