/* ── build 172 ── h172/pack172.js — the forks on wave 8's pack (h164/pack164.js makePack164, unchanged): one wrapper, switched by
 * b172.js (?b172=0 plays build 168's shift without forks). Spec docs/specs/shlav-b-he.md v4.5.1 §1.1א, §13.2א.
 *  · create(): wave 8's model, wrapped by plan172 (open/pick at a fork; the kaf).
 *  · before(): wave 8's own (the clips of עוזר ההר before the next work); then, once per fork per shift, the FORK'S OPENING: the
 *    camera wide on both works for a moment (both kohanim preparing their vessels), the child set at the fork's standing point, and
 *    the two light paths go out from his feet. No words but the fork's name; no menu; it waits as long as it needs.
 *  · the acts that open a side: their first second is the wide picture again, and the other side's kohen starts his work in it
 *    ("צל חי"), then the act's own camera. The kaf (fork 2, A) is the one new act.
 *  · sync/__frame: world172 (paths, preparers, hand print and haptic, the live shadow).
 *  · finale(): the shift's diary (which side of each fork the child has done by hand) for a moment, then wave 8's own end. */
import { wrapModel172 } from './plan172.js';
import { FORKS, roleSide, isMemune, diaryLine } from './tzmatim.js';
import { sync172, frame172, took172, clear172, placeOf } from './world172.js';
import { KAF_ACT } from './act-kaf.js';
import { openAt } from '../h164/plan164.js';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const beat = (X, ms) => (X && X.wait ? X.wait(ms / 1000) : sleep(ms));
export const ENV172 = { fork: null, role: null, done: false };

async function forkOpening(X, M, f) {
  const s = M.shift(), P = placeOf(f.id);
  (s.forkIntro = s.forkIntro || {})[f.id] = 1;
  try { X.save && X.save(); } catch (e) { /* */ }
  try { X.hero.dash({ x: P.stand.x, z: P.stand.z, face: [(P.A.x + P.B.x) / 2, (P.A.z + P.B.z) / 2] }); } catch (e) { /* */ }
  W(X, M);
  X.shot(P.cam.eye, P.cam.aim, 0.9);
  X.line(`✋ ${f.name}`, 0);
  try { X.play('bell'); } catch (e) { /* */ }
  await beat(X, 2300);
  X.line('');
}
const W = (X, M) => { try { sync172(X, M); } catch (e) { console.warn('[b172] sync', e && e.message); } };

export function wrapPack172(P, env = {}) {
  Object.assign(ENV172, env);
  const ACTS = { ...P.ACTS, kaf: KAF_ACT };
  const fr0 = P.ACTS.__frame, init0 = P.ACTS.__init;
  let Mref = null, Xref = null, seen = null;
  ACTS.__init = (X) => { if (init0) init0(X); Xref = X; };
  ACTS.__frame = (dt, X) => {
    if (fr0) fr0(dt, X);
    Xref = X;
    try {
      const M = Mref; if (!M) return;
      // the child took a side: the live shadow starts now (and the act's first second is the wide picture — wrapped make below)
      if (M.lastFork && M.lastFork !== seen) { seen = M.lastFork; took172(X, seen.f, seen.side, seen.memune); }
      frame172(dt, X, M);
    } catch (e) { /* */ }
  };
  // the acts that open a side: the wide picture for a moment first (the act's own shot is held back until then)
  const wide = (k0) => {
    const A0 = ACTS[k0]; if (!A0 || !A0.make || A0.__b172) return;
    const make0 = A0.make;
    ACTS[k0] = { ...A0, __b172: true, make(m, X) {
      const act = make0.call(A0, m, X); if (!act || !Mref || !Mref.lastFork || Mref.lastFork.used) return act;
      const LF = Mref.lastFork, f = FORKS.find((q) => q.id === LF.f); if (!f || f[LF.side][0] !== m.k) return act;
      LF.used = true;
      const P0 = placeOf(f.id), b0 = act.begin, u0 = act.update;
      let hold = 0, own = null;
      act.begin = () => { const sh = X.shot; X.shot = (e, a, d) => { own = [e, a, d]; }; try { b0(); } finally { X.shot = sh; } hold = 2.5;   /* rule 67 r1: 1.4 → 2.2 s; r3: +0.3 s at the end, the shadow at his work before the cut */ X.shot(P0.cam.eye, P0.cam.aim, 0.45); };
      act.update = (dt) => { if (hold > 0) { hold -= dt; if (hold <= 0 && own) X.shot(own[0], own[1], 0.7); return; } return u0(dt); };
      return act;
    } };
  };
  for (const f of FORKS) for (const side of ['A', 'B']) wide(f[side][0]);
  const create0 = P.create, before0 = P.before, sync0 = P.sync, finale0 = P.finale, noSum0 = P.noSum;
  return {
    ...P,
    ACTS,
    create(save) {
      const M = wrapModel172(create0.call(P, save), openAt);
      Mref = M; seen = M.lastFork || null;
      if (ENV172.fork && !ENV172.done) {
        ENV172.done = true;
        const role = ENV172.role || ({ ptiha: 'madshen', ketoret: 'ketoret' })[ENV172.fork] || 'memune';
        M.toFork(ENV172.fork, role, (r) => M.begin(r, 'regular', 'tzomet172'));
      }
      return M;
    },
    before(m, X, M) {
      const p = before0.call(P, m, X, M);
      if (p) return p;
      if (m) return null;
      const f = M.fork && M.fork();
      W(X, M);
      if (!f) return null;
      const s = M.shift();
      if (s && s.forkIntro && s.forkIntro[f.id]) return null;
      return forkOpening(X, M, f);
    },
    sync(M, S0, instant, X) { sync0.call(P, M, S0, instant, X); if (X) W(X, M); },
    noSum(m, M, res, stars) { if (m && m.k === 'kaf') return true; return noSum0.call(P, m, M, res, stars); },
    async finale(X, M) {
      const s = M.shift();
      const did = s && s.diary ? FORKS.filter((f) => s.diary[f.id]) : [];
      if (did.length) {
        X.line('📖 יומן המשמרת · ' + did.map((f) => diaryLine(M.st, f, s)).join('  ·  '), 0);
        await beat(X, 5500);   /* rule 67 r2: 4.2 → 5.5 s */
        X.line('');
      }
      try { clear172(); } catch (e) { /* */ }
      return finale0.call(P, X, M);
    },
  };
}
export { roleSide, isMemune };
