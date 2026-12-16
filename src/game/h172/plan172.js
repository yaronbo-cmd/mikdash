/* ── build 172 ── h172/plan172.js — the forks put on wave 8's shift model (h164/plan164.js createH164, which stays as it was): the
 * same save (G.h164), with two new fields — the shift's s.fork / s.shadow and the child's diary st.yoman. Pure.
 *  · open(): at a fork, BOTH works (the first station of each side) — the director's free walk puts a stake at each; the child
 *    walks to one and it is his (h109 director: a work is picked at its stake, 9 amot). Elsewhere the model's own open().
 *  · pick(): picking a side's work at the fork resolves the fork (tzmatim.resolveFork) before the work begins.
 *  · 'kaf' (fork 2's side A): a short take-in-hand of the kaf and the bazach (Tamid 5:4); not a station with stars — when done it
 *    leaves the shift's list, so the shift's stars and its summary are the stations' only (no side gives more: spec §1.1א). */
import { FORKS, KAF, forkNow, forkFirsts, sideOf, resolveFork, diaryMark, isMemune, roleSide } from './tzmatim.js';

const ORDER = ['siyur', 'payis', 'kiyor', 'deshen', 'tapuach', 'maaracha', 'maaracha2', 'barkai', 'chavitin', 'shaar', 'dam', 'zahav', 'nerot', 'nituach', 'evarim', 'gazit', 'kaf', 'machta', 'tzvira', 'haktara', 'magrefa', 'haalaa', 'birkat', 'nisuch', 'menorah'];
const ordOf = (k) => { const i = ORDER.indexOf(k); return i < 0 ? 99 : i; };

export function wrapModel172(M, openAt) {
  if (!M || M.__b172) return M;
  const st = M.st;
  const o = { open: M.open, canDo: M.canDo, pick: M.pick, mission: M.mission, done: M.done, helperBefore: M.helperBefore, levelOf: M.levelOf, nowK: M.nowK };
  const fork = () => forkNow(st.shift, st.rank | 0 || 1, openAt);
  const kafM = () => KAF;
  M.__b172 = true;
  M.fork = fork;
  M.forks = FORKS;
  M.open = () => {
    const f = fork(); if (!f) { const k = M.nowK(); return k === 'kaf' ? [KAF] : o.open(); }
    const F = forkFirsts(f);
    return [F.A === 'kaf' ? KAF : M.visitOf(F.A), F.B === 'kaf' ? KAF : M.visitOf(F.B)].filter(Boolean);
  };
  M.canDo = (m) => {
    if (!m) return false;
    const f = fork(); if (f && sideOf(f, m.k)) return true;
    if (m.k === 'kaf') return !!st.shift && st.shift.seq[st.shift.i] === 'kaf';
    return o.canDo(m);
  };
  M.pick = (id) => {
    if (!id) return o.pick(id);
    const k = String(id).replace(/\d+$/, '');
    const f = fork();
    if (f && sideOf(f, k)) {
      const side = sideOf(f, k);
      resolveFork(st.shift, f, side);
      M.lastFork = { f: f.id, side, memune: isMemune(st.shift) };
    }
    if (k === 'kaf') { if (st.shift && st.shift.seq[st.shift.i] === 'kaf') { st.cur = KAF.id; return KAF; } st.cur = null; return null; }
    return o.pick(id);
  };
  M.mission = () => (st.cur === KAF.id ? kafM() : o.mission());
  M.levelOf = (m) => (m && m.k === 'kaf' ? 1 : o.levelOf(m));
  M.done = (res = {}) => {
    const m = M.mission(); if (!m) return null;
    const s = st.shift;
    // the diary: a side of a fork done by the child's own hands (the first station of the side marks it)
    if (s && s.fork) for (const f of FORKS) { const side = s.fork[f.id]; if (side && f[side][0] === m.k && !(s.diary || {})[f.id]) { (s.diary = s.diary || {})[f.id] = side; diaryMark(st, f.id, side); } }
    if (m.k === 'kaf') {
      if (s && s.seq[s.i] === 'kaf') s.seq.splice(s.i, 1);   // (not a station with stars: it leaves the list; i now points at the next)
      if (s) s.kaf = 1;
      st.cur = null; st.last = { id: KAF.id, k: 'kaf', stars: 3, up: false, feat: null };
      return { up: false, feat: null };
    }
    return o.done(res);
  };
  M.helperBefore = (k) => {
    // (at an open fork the two sides are the child's choice — never a clip of עוזר ההר before it)
    const f = fork(); if (f) return o.helperBefore(k).filter((h) => !f.A.includes(h) && !f.B.includes(h));
    if (k !== 'kaf') return o.helperBefore(k);
    const s = st.shift; if (!s) return [];
    const at = ordOf('kaf');
    return s.helper.filter((h) => ordOf(h) < at && !s.helped.includes(h));
  };
  /** rule 67 r2: the top pill's count leaves the kaf out (a moment, not a work: it left the list when done, the count jumped 5 → 4) */
  //  and at an open fork it already counts the role's own side (as if taken), so the count does not jump when that side is taken
  M.count = () => {
    let s = st.shift; if (!s) return [0, 0];
    const f = fork(); if (f) { try { const c = JSON.parse(JSON.stringify(s)); resolveFork(c, f, roleSide(s, f) || 'A'); s = c; } catch (e) { /* */ } }
    return [s.i, s.seq.filter((k) => k !== 'kaf').length];
  };
  /** the diary for the summary and the roles board */
  M.diary = () => FORKS.map((f) => ({ id: f.id, name: f.name, nameA: f.nameA, nameB: f.nameB, open: (st.rank | 0) >= f.rank, d: (st.yoman && st.yoman[f.id]) || { A: 0, B: 0 } }));
  /** (the test pages) set the shift at a fork: a fresh shift of `role`, every station before the fork done by עוזר ההר */
  M.toFork = (fid, role, begin) => {
    const f = FORKS.find((q) => q.id === fid) || FORKS[0];
    if ((st.rank | 0) < f.rank) st.rank = f.rank;
    st.intro = 1; st.learned = Math.max(2, st.learned | 0); st.shift = null; st.cur = null;
    begin(role);
    const s = st.shift; if (!s) return null;
    const first = Math.min(...[...f.A, ...f.B].map(ordOf));
    while (s.i < s.seq.length && ordOf(s.seq[s.i]) < first) { const k = s.seq[s.i]; s.res[k] = { stars: 2, pts: 40, lv: 1, perfect: false }; s.i++; }
    for (const h of s.helper) if (ordOf(h) < first && !s.helped.includes(h)) s.helped.push(h);
    return f;
  };
  return M;
}
