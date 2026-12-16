/* ── build 172 ── h172/act-kaf.js — fork 2's side A begins with the kaf taken in hand (Tamid 5:4 ✓: "מי שזכה בקטרת היה נוטל את
 * הכף, והכף דומה לתרקב גדול של זהב מחזיק שלשת קבין, והבזך היה בתוכו מלא וגדוש קטרת, וכסוי היה לו, וכמין מטוטלת היה לו מלמעלה").
 * A short moment, not a station: no score, no stars (it leaves the shift's list when done — plan172). The child lifts the kaf off
 * its table with the RIGHT thumb held on it (a hand print on the kaf, a light double haptic), the bazach heaped with incense inside,
 * its cover and the little cloth on top; it rises level into his hands and he goes up with it. [מח: the table's place, the gesture] */
import { stationAct, S4, FL } from '../h161/kit161.js';
import { base } from '../h161/m-common.js';
import { BOOK } from '../world/grid.js';

const K = BOOK.sB172.ketoret.A;
export function makeKaf() {
  const M = base({ scoreless: true }, { phase: 'take', held: 0 });
  M.max = 0;
  const r0 = M.result; M.result = () => ({ ...r0(), stars: 0, perfect: false });   // (no stars, no points: neither side gives more — spec §1.1א)
  M.hold = (on, dt) => { if (M.phase !== 'take') return null; if (!on) { M.held = Math.max(0, M.held - dt * 2); return 'down'; } M.held += dt; if (M.held >= 0.9) { M.phase = 'up'; M.emit({ k: 'lift' }); return M.finish(); } return 'up'; };
  return M;
}
export const KAF_ACT = (() => {
  const a = stationAct({
    k: 'kaf', walk: 'הכף והבזך · על השולחן',
    stand: { x: K.x + 1.8, z: K.z - 0.4, face: [K.x, K.z] }, quiet: false,
    model: () => makeKaf(),
    place: () => ({ x: K.x, y: FL + 1.2, z: K.z }),
    cam: () => ({ eye: [K.x + 4.2, FL + 3.4, K.z - 2.6], aim: [K.x, FL + 1.1, K.z] }),
    claim(f, A) { return f.x >= A.W / 2 ? 'lift' : null; },
    frame(dt, A, D) { D.hold(!!A.has('lift'), dt); if (D.flash > 0) D.flash = Math.max(0, D.flash - dt); },
    on: { lift(e, A, D, S, X) { D.flash = 0.45; A.buzz([18, 30, 18]); A.snd('chime'); try { X.sparks(K.x, FL + 1.6, K.z, 14); } catch (er) { /* */ } A.pop(A.W / 2, 164, 'הכף בידיכם. עולים במעלות האולם'); } },
    endMs: 1300,
    hint(D) { return D.phase === 'take' ? 'החזיקו את האגודל על הכף' : ''; },
    draw(A, D) {
      const R = A.right(), x = R.x, y = R.y - 30, up = Math.min(1, D.held / 0.9);
      A.disc(x, y - up * 40, 46, 'rgba(217,178,74,.95)', '#FFE27A', 4);   // the kaf
      { const g = A.g; g.save(); g.globalAlpha = 0.25 + 0.5 * up; g.beginPath(); g.arc(x, y - up * 40, 46 + 30 * up, 0, Math.PI * 2); g.fillStyle = 'rgba(255,226,122,.55)'; g.fill(); g.restore(); }   // (rule 67 r1: the light fills as the thumb holds)
      const wob = D.phase === 'take' ? Math.sin(Date.now() / 90) * 5 * (1 - up) : 0;   // (the bazach settles into the kaf as it rises)
      A.disc(x + wob, y - 6 - up * 40, 24, '#F0E6C8', '#C9A23A', 2);             // the bazach, heaped
      A.disc(x + wob, y - 14 - up * 40, 12, '#E8DCC0');
      if (D.phase !== 'take') { const g = A.g; g.save(); g.beginPath(); g.arc(x, y - 40, 54, 0, Math.PI * 2); g.lineWidth = 7; g.strokeStyle = '#9FE08A'; g.stroke(); g.restore(); }   // (rule 67 r2: the ring full and green once lifted)
      if (D.flash > 0) { const g = A.g; g.save(); g.globalAlpha = D.flash / 0.45; g.beginPath(); g.arc(x, y - 40, 90, 0, Math.PI * 2); g.fillStyle = '#FFFBE0'; g.fill(); g.restore(); }   // (a soft flash as it is lifted)
      if (D.phase === 'take') { A.text('✋', x + 36, y + 30, { px: 34, stroke: false }); const g = A.g; g.save(); g.beginPath(); g.arc(x, y - up * 40, 54, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * up); g.lineWidth = 6; g.strokeStyle = '#FFF6A0'; g.stroke(); g.restore(); }
    },
  });
  a.icon = '🥄'; a.title = 'הכף והבזך'; a.walkLine = () => 'הכף והבזך · על השולחן';
  return a;
})();
void S4;
