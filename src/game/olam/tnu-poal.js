/* ── tzevet-7 (24.12.2026) ── olam/tnu-poal.js — the men of the Phase B stations DO the station's work (agent 3, T3-10: in all 79 the
 * kohen only stood there), and the child's own kohen is the one who does it (T3-27, R27: he was hidden in every one of them).
 *   who(A, white)   the body of the first kohen of a station: the child's own (kit157 kohenMesh asks)
 *   works(A, dt)    each frame, after the act's: while the child's finger works (and a moment after it) the man works too; one who is
 *                   being moved walks; the others of a row join each at his own moment
 *   joy(A)          the end: outside he lifts his hands, inside the House he bows and withdraws. Returns how long to wait (ms)
 * ?tnuot=0 = as before. */
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-2 ──
import { TNUOT } from '../dmuyot/tnuot.js';
import { giborB } from '../dmuyot/gibor.js';

const ACT = {};
const set = (act, kinds) => { for (const k of kinds.split(' ')) ACT[k] = act; };
set('bent', 'deshen maaracha kiyor olah dam nituach nisuch zahav nerot machta tzvira haktara menorah nazir bechor chatat metzora nezirim chavitin kinim avtinas kupot lechem chotamot');
set('push', 'shaar neilah mafteach'); set('carry', 'evarim musafs'); set('horn', 'tekiot tekiotrh'); set('signal', 'karoz hakhel magrefa payis');
/** a whole row does it, not only the first man */
const ALL = new Set(['tekiot', 'tekiotrh', 'musafs']);
/** the first man is an officer, a potter, one of a ring: not the child */
const OTHER = new Set(['barkai', 'payis', 'gazit', 'chelki', 'chaluka', 'kitot', 'karoz', 'regel', 'malbish', 'shelamim', 'mincha']);
const INSIDE = new Set(['zahav', 'nerot', 'machta', 'haktara', 'menorah', 'neilah', 'birkat']);

export function who(A, white) {
  if (!TNUOT || !white || A.me7 || OTHER.has(A.kind7)) return null;
  A.me7 = true; return giborB();
}
export function works(A, dt) {
  if (!TNUOT || !A.men7) return;
  if (A.F && A.F.size) A.busy7 = A.t;
  const act = ACT[A.kind7], on = act && A.landed && !A.joy7 && A.t - (A.busy7 == null ? -9 : A.busy7) < 1.4;
  A.men7.forEach((g, i) => {
    const u = g.userData, p = g.position; if (u.own7) return;   // (the act itself names what he does)
    if (u.px7 != null && dt > 0) { const v = Math.hypot(p.x - u.px7, p.z - u.pz7) / dt; if (v > 0.4) u.mv7 = A.t; }
    u.px7 = p.x; u.pz7 = p.z;
    if (A.joy7) return;
    const walks = u.mv7 != null && A.t - u.mv7 < 0.25;
    if (walks) { u.dmutAct = act === 'carry' ? 'carry' : null; return; }
    const mine = i === 0 || ALL.has(A.kind7); if (!mine) return;
    if (on && act !== 'carry') { if (u.at7 == null) u.at7 = A.t + (i ? 0.12 * i + 0.1 * ((i * 7) % 3) : 0); if (A.t >= u.at7) u.dmutAct = act; } else { u.at7 = null; u.dmutAct = null; }
  });
}
/** a whole row lifts (or lowers) its hands, each at his own moment */
export function row(A, men, act) {
  men.forEach((g, i) => { const u = g.userData; u.own7 = true; if (u.w7 !== act) { u.w7 = act; u.at7 = A.t + 0.09 * ((i * 5) % 4) + 0.05 * i; } if (A.t >= u.at7) u.dmutAct = act; });
}
export function joy(A) {
  if (!TNUOT || !A.men7 || !A.men7.length || A.joy7) return 0;
  A.joy7 = true;
  A.men7.forEach((g, i) => { if (!GOVA1 && i > 0 && i % 2) return; const u = g.userData; setTimeout(() => { u.own7 = true; u.dmutAct = INSIDE.has(A.kind7) ? 'greet' : GOVA1 ? (i % 3 === 1 ? 'signal' : 'greet') : i ? 'signal' : 'cheer'; }, i ? 250 + 140 * i + (GOVA1 ? 90 * ((i * 5) % 4) : 0) : 0); });   // ── bamai-2 ── (in the court: a slow bow, every man at his own moment; no fists in the air)
  return 1300;
}
export { TNUOT };
