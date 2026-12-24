/* ── build 144 ── h144/pack4.js — the NEW stage 4 "שערי העזרה" (docs/specs/shlav-04-he.md nusach 7) as a pack for the stage director
 * (h109/director.js `pack`): its plan and save (plan4.js), its acts (the three minigames and the ending), its world (world4.js).
 *  · THE OPENING (§1.1, 15 s, a tap skips): the camera through שער הקרבן's opening, its gold blueprint of two leaves lit, down to the
 *    carpenters' yard's rack. Then the world is open: the compass points to the nearest free place and does not force (§1.2).
 *  · A GATE COMPLETE (§1.3): its moment and its bonus (100, §7); the opening itself is the last steps of the lock's visit.
 *  · THE END-OF-VISIT EVENT (§3.4): "הלילה שופט" (rain: the band tells) or "העולם מגיב" (the overseer pushes a leaf): a bonus 40, or
 *    one wedge to fix (20, once). Up to 20 s; never in the middle of a work.
 *  · THE ENDING (§3.5): "הגיע זמן הנעילה" (act-neila.js), then night, and the six gates shut with Nikanor's opening still open. */
import { MNOF } from '../olam/menof7.js';   // ── tzevet-10 ──
import { ish } from '../olam/tnu-mesi.js';   // ── tzevet-10 ──
import { PLAN, TITLES, ICONS, createH144, GATE } from './plan4.js';
import { KANAF_ACT } from './act-kanaf.js';
import { TLIYA_ACT } from './act-tliya.js';
import { BARIACH_ACT } from './act-bariach.js';
import { NEILA_ACT } from './act-neila.js';
import { frameWorld, initWorld, restWorld, sync as syncWorld, frameOf, FLOOR, gateOf } from './world4.js';
import { mag } from './m-swing.js';
import { BOOK } from '../world/grid.js';

export const ACTS = {
  kanaf: KANAF_ACT, tliya: TLIYA_ACT, bariach: BARIACH_ACT, neila: NEILA_ACT,
  __init: initWorld,
  __frame(dt) { frameWorld(dt); },   // ── tzevet-4 ──
};
const CAM4 = BOOK.s04.cam;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const beat = (X, ms) => (X && X.wait ? X.wait(ms / 1000) : sleep(ms));
const near = (X, on) => { try { if (X.view && X.view.closeCam) X.view.closeCam(!!on, 'h144-film'); } catch (e) { /* */ } };
function tapOr(X, ms) {
  return new Promise((res) => {
    let done = false; const f = () => { if (done) return; done = true; removeEventListener('pointerdown', f, true); res(true); };
    setTimeout(() => addEventListener('pointerdown', f, true), 300);
    beat(X, ms).then(() => { if (!done) { done = true; removeEventListener('pointerdown', f, true); res(false); } });
  });
}
/** §3.4 the event: a small overlay of its own (one button for the one wedge), at most 20 s; its bonus or its fix */
function eventPlay(X, M, kind, gk) {
  return new Promise((res) => {
    const x = M.st.gates[gk], F = frameOf(gk), Q = gateOf(gk);
    const hang = x.hang || [{ L: [0, 0] }, { L: [0, 0] }];
    const good = kind === 'rain' ? !(x.band != null && Math.abs(x.band) > 2) && hang.every((h) => mag(h.L || [0, 0]) < 2.5) : mag((hang[1] || hang[0]).L || [0, 0]) < 2;
    near(X, true); X.shot([F.c + 6, FLOOR + 12, F.inn(26)], [F.c, FLOOR + 8, F.f], 1.2);
    const E = X.pack && X.pack.time;
    if (kind === 'rain') { try { E && E.rain && E.rain(true); } catch (e) { /* */ } X.line('הלילה שופט: גשם, והעץ התנפח. האם הכנפיים נסגרות כמו אתמול?', 0); }
    else X.line('העולם מגיב: ממונה הבנייה בא ודוחף כנף ביד אחת', 0);
    let t = 0, done = false; const tStart = performance.now();
    // the leaves close (rain) or one is pushed (the overseer): a good gate meets its stop quietly
    const L = Q ? Q.leaves : [];
    const anim = () => { if (done) return; t = (performance.now() - tStart) / 1000; const k = Math.min(1, t / 2.2); L.forEach((lf, i) => { if (kind === 'rain' || i === 1) lf.setTheta(1.45 * (1 - k) + (good ? 0 : 0.08) * k); }); if (t < 2.4) requestAnimationFrame(anim); };
    requestAnimationFrame(anim);
    // ── tzevet-10 ── (T3-142: the words said that he comes and pushes; nobody came) his palm on the leaf's free edge, he walks with it to the stop
    const ov7 = MNOF && kind !== 'rain' && L[1] ? ish(X, 'uman-bniya') : null;
    if (ov7) { let px = null, pz = 0; const go7 = () => { if (!X.scene || ov7.off) return; const e = L[1].edge(1.6), th = L[1].th, k = Q ? F.k : 1, x = e.x + 0.4, z = e.z + k * 0.95, m = px != null && Math.hypot(x - px, z - pz) > 0.004; ov7.at(x, FLOOR, z, m ? Math.atan2(x - px, z - pz) : th > 0.2 ? Math.PI * (k > 0 ? 1 : 0) : ov7.g.rotation.y, m ? 'push' : done ? 'signal' : 'idle'); px = x; pz = z; requestAnimationFrame(go7); }; go7(); setTimeout(() => { if (!ov7.off) { ov7.off = true; ov7.stop(); } }, 26000); }
    const end = (txt, n, why) => { if (done) return; done = true; try { E && E.rain && E.rain(false); } catch (e) { /* */ } if (n) { try { X.bonus(n, why, txt); } catch (e) { /* */ } } X.line(txt, 2400); x.evDone = 1; L.forEach((lf) => { lf.th0 = null; }); setTimeout(() => { if (ov7) { ov7.off = true; ov7.stop(); } near(X, false); res(); }, 1600); };
    setTimeout(() => {
      try { X.play(good ? 'wood' : 'grind'); } catch (e) { /* */ }
      if (good) return end(kind === 'rain' ? 'יבש: הכנפיים נסגרות כמו אתמול' : 'שטה: הכנף הגיעה למעצור בשקט. הממונה מהנהן', 40, kind === 'rain' ? 'h144-dry' : 'h144-float');
      // one wedge: a button of its own
      X.line(kind === 'rain' ? 'הכנף השנייה מתחככת בשפת הראשונה: מקישים על טריז אחד בחבק' : 'הכנף נעצרה בדרך: מקישים על טריז אחד, והממונה דוחף שוב', 0);
      const b = document.createElement('button'); b.className = 'h109-ui h144-ev'; b.textContent = '🔨 טריז'; b.style.cssText = 'position:fixed;right:24px;bottom:24px;width:128px;height:128px;border-radius:64px;z-index:60;font:800 22px Heebo,system-ui;background:rgba(30,20,10,.7);color:#FFF6E0;border:3px solid rgba(255,235,190,.85)';
      document.body.appendChild(b);
      const off = () => { try { b.remove(); } catch (e) { /* */ } };
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); off(); try { X.play('wedge'); } catch (er) { /* */ } L.forEach((lf) => lf.setTheta(0)); end('הטריז הזיז את ראש הציר, והכנף נסגרה עד המעצור', 20, 'h144-evfix'); });
      setTimeout(() => { if (!done) { off(); end('הכנף נשארה כך. אפשר לכוון אותה בביקור הבא', 0); } }, 15000);
    }, 2600);
  });
}
export function makePack144(env = {}) {
  let X0 = null, evBusy = false;
  const P = {
    time: env,
    id: 'gates', key: 'h144', name: 'שערי העזרה', PLAN, ACTS, icon: '🚪',
    create: (save) => createH144(save),
    count: (M) => M.count(),
    freeFilms: true,
    workLinks: true,
    workSeed(M) { M.st.intro = 1; },
    endTitle: 'ששת השערים נעולים',
    endSub: 'הגיע זמן הנעילה (מידות א, ט). פתח ניקנור מחכה לדלתותיו',
    film: CAM4.film,
    upStrip: true,
    sync(M, S0, instant, X) {
      if (!X) return;
      X0 = X;
      try { M.hero(X.heroAt()); } catch (e) { /* */ }
      syncWorld(X, M);
      const st = M.st;
      if (st.evDue && !evBusy && !(X.acting && X.acting())) {
        const { kind, gate } = st.evDue; st.evDue = null; evBusy = true; X.save();
        eventPlay(X, M, kind, gate).then(() => { evBusy = false; X.save(); }, () => { evBusy = false; });
      }
    },
    /** a gate complete: its moment and its 100 (§7: not the director's 250); then the draw of the end-of-visit event (§3.4) */
    unitEnd(m, M) {
      const gk = M.unitDue();
      if (gk) { M.markUnit(gk); try { X0.bonus(100, 'h144-gate', `${GATE[gk].name} הושלם`); X0.line(`${GATE[gk].name} הושלם: נבנה, נתלה, ויש לו מנעול ומפתח`, 3200); } catch (e) { /* */ } }
      if (m && m.k !== 'neila') { const kind = M.eventDue(); if (kind) { const gate = M.eventGate(kind); if (gate) M.st.evDue = { kind, gate }; } }
      return null;
    },
    pullView(m, M) {
      const g = M.st.last && M.st.last.gate; if (!g) return null;
      const F = frameOf(g); return [[F.c + 8, FLOOR + 30, F.inn(48)], [F.c, FLOOR + 8, F.f]];
    },
    visits: false,
    before(m, X, M) {
      const st = M.st;
      if (m || st.intro) return null;
      return (async () => {
        st.intro = 1; X.save();
        try { initWorld(X); syncWorld(X, M); } catch (e) { /* */ }
        if (!globalThis.__NO_OPENING || globalThis.__H144_OPEN) {
          near(X, true);
          const F = frameOf('korban');
          X.line('שערי העזרה: בכל פתח שבחומה יעמדו שתי כנפיים', 0);
          X.shot([F.c, FLOOR + 14, F.out(40)], [F.c, FLOOR + 10, F.f], 0.01);
          X.shot([F.c, FLOOR + 9, F.inn(14)], [F.c, FLOOR + 9, F.inn(40)], 4.0);   // (through the open opening, as the wind and a leaf)
          let skipped = await tapOr(X, 4200);
          if (!skipped) { X.line('שרטוט הזהב של שתי הכנפיים דולק בפתח', 0); X.shot([F.c + 4, FLOOR + 11, F.inn(26)], [F.c, FLOOR + 10, F.f], 2.4); skipped = await tapOr(X, 3600); }
          if (!skipped) { X.line('הלוחות מחכים במתלה שבחצר הנגרים', 0); X.shot(CAM4.rack[0], CAM4.rack[1], 2.6); await tapOr(X, 3600); }
          X.line('');
          near(X, false);
        }
        X.save();
      })();
    },
    async finale(X, M) {
      try { syncWorld(X, M); } catch (e) { /* */ }
      try { env.setTime && env.setTime('night'); } catch (e) { /* */ }
      near(X, true);
      X.line('לילה. אור אבוקה בבית המוקד', 0);
      X.shot([-80, 140, 150], [-80, 0, 0], 3.0); await beat(X, 3200);
      const [nx, nz] = BOOK.s04.nikanor;
      X.line('ששת השערים סגורים. בפתח ניקנור דולק שרטוט זהב: זה מה שעוד חסר', 0);
      X.shot([nx - 60, 40, nz + 30], [nx, 12, nz], 2.6); await beat(X, 3000);
      X.line(''); near(X, false);
    },
    rest(X, M) { restWorld(X, M); },
    dispose() {},
  };
  void TITLES; void ICONS;
  return P;
}
