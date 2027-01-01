/* ── build 145 ── h145/pack3.js — the new stage 03 "הסורג והחיל" (docs/specs/shlav-03-he.md nusach 15) as a pack for the stage director
 * (h109/director.js `pack`), in place of h112's (kept, never deleted: ?h145=0 plays it). Two minigames and their short works:
 *   "מעמידים את הגבול" (act-gvul.js: five straight places, two completions, four corners, the closing; the events at a place),
 *   "האות האדומה" (act-ot.js: six inscription pillars; the night at a tablet), "המעלות" (act-maalot.js: six pairs of steps),
 *   "שלוש עשרה ההשתחוויות" (act-hish.js: the end).
 * Free mode (rule 54): the model's open() offers every open work as a stake; he walks to one. The opening (§1.1, once, 15 s) is the
 * pack's before(null) film: the gold drawing of the ring lights round the courts, the camera comes down to the first beam's place.
 * The world (world3.js) is drawn from the save every 0.5 s and after every act. The work links: every plan id (#gvul1 … #hishtachavaya). */
import { BOOK } from '../world/grid.js';
import { withGhost, ghostFence, goldMat } from '../olam/ghost.js';   // ── havana ── ── /havana ──
import { PLAN3, create3 } from './plan3.js'; import { GADER } from './gader-on.js';
import { GVUL_ACT } from './act-gvul.js'; import { GADER_ACT } from './act-gader.js';   // ── gader ──
import { OT_ACT } from './act-ot.js';
import { MAALOT_ACT } from './act-maalot.js'; import { MADREGOT_ACT } from './act-madregot.js'; import { MADREGOT } from './madregot-on.js';   // ── madregot ──
import { HISH_ACT } from './act-hish.js';
import { initWorld3, syncWorld3, frameWorld3, holesSync, keepRing3, W3 } from './world3.js';
import { B3 } from './ring.js';

let syncT = 0;
// ── havana ── (ירון 23.12: understand from the world what is built: the whole soreg round the Mount as a low gold outline, 10 tefachim
// high (Middot 2:3), while the boundary work runs: each beam he aims is a piece of THIS ring) ── /havana ──
const soregGhost = (X) => { const T = X.THREE, [x0, z0, x1, z1] = BOOK.s03.ring; let y = 0; try { y = +X.ground((x0 + x1) / 2, z1) || 0; } catch (e) { y = 0; } return ghostFence(T, goldMat(T, 0.35), x0, z0, x1, z1, y, y + 10 / 6, 0.6); };
const OLD_GVUL = withGhost(GVUL_ACT, soregGhost), isG = (m) => !!m && (m.kind === 'gad' || (!!m.gad && m.kind !== 'ev'));
const ACTS3 = {
  gvul: { ...OLD_GVUL, ...(GADER ? { title: 'בונים את גדר הסורג' } : {}), walkLine: (m) => (isG(m) ? GADER_ACT : OLD_GVUL).walkLine(m), stand: (m) => (isG(m) ? GADER_ACT : OLD_GVUL).stand(m), make: (m, X) => (isG(m) ? GADER_ACT : OLD_GVUL).make(m, X) },   // ── gader ── (no golden shadow over the real fence: he saw the beams behind it)
  ot: OT_ACT, maalot: MADREGOT ? MADREGOT_ACT : MAALOT_ACT, hish: HISH_ACT,
  __init(X) { initWorld3(X); try { if (X.M) syncWorld3(X, X.M.st); } catch (e) { /* */ } },
  __frame(dt, X) {
    frameWorld3(dt, X);
    syncT -= dt; if (syncT <= 0 && X.M) { syncT = 0.5; try { syncWorld3(X, X.M.st); } catch (e) { console.warn('[h145] world', e && e.message); } }
  },
};

/** the opening (§1.1): the gold ring lights round the courts, then the camera comes down to the east side's first beam */
function opening(X, M) {
  const st = M.st; st.intro = 1; try { X.save(); } catch (e) { /* */ }
  return new Promise((res) => {
    try { initWorld3(X); syncWorld3(X, st); } catch (e) { /* */ }
    const L = B3.line, cx = (L.x0 + L.x1) / 2, gold = W3.mats && W3.mats.gold;
    let t = 0, on = true; const t0 = performance.now();
    const tick = () => { if (!on) return; t = (performance.now() - t0) / 1000; if (gold) gold.opacity = Math.min(1, 0.15 + t * 0.35) * (0.75 + 0.25 * Math.sin(t * 5)); requestAnimationFrame(tick); };
    if (gold) gold.opacity = 0.1; requestAnimationFrame(tick);
    try { X.line('הסורג והחיל · שרטוט הזהב של הטבעת נדלק סביב העזרות', 0); } catch (e) { /* */ }
    X.shot([cx + 40, 330, 160], [cx, 0, 0], 0.01);
    try { X.play('rise'); } catch (e) { /* */ }
    setTimeout(() => { X.shot([L.x1 + 70, 120, -150], [L.x1, 0, -40], 3.2); }, 3200);
    setTimeout(() => { try { X.line('הגדר תקיף את כל העזרות, מפינה לפינה', 0); } catch (e) { /* */ } X.shot([L.x1 + 16, 9, -110], [L.x1, 2, -93.5], 2.6); }, 6800);
    setTimeout(() => { X.shot([L.x1 + 8, 4, 22], [L.x1, 1.4, -20], 2.4); try { X.line('ומכאן מתחילים: חוט ישר ושקע ראשון', 0); } catch (e) { /* */ } }, 10400);
    setTimeout(() => { on = false; if (gold) gold.opacity = 0.8; try { X.line('', 0); } catch (e) { /* */ } res(); }, 13600);
  });
}

export function makePack3() {
  return {
    id: 'sorag', key: 'h145', name: 'הסורג והחיל', PLAN: PLAN3, icon: '▦',
    ACTS: ACTS3,
    create: (save) => create3(save && save.v === 3 ? save : null),
    count: (M) => M.count(),
    workLinks: true,
    freeFilms: true,
    before(m, X, M) { if (m || M.st.intro) return null; return opening(X, M); },
    workSeed(M) { M.st.intro = 1; },
    endTitle: 'הסורג והחיל נבנו!',
    endSub: 'סורג עשרה טפחים סביב העזרות, שלושה עשר עמודי זיכרון ושש כתובות אזהרה (מידות ב, ג)',
    film: [
      [[B3.line.x1 + 90, 140, 160], [-25, 0, 0], 3.0],
      [[B3.steps.x1 + 14, 8, 12], [B3.steps.podium, 3, 0], 2.4],
    ],
    /** the world while the stage plays: the Mount and the courts' wall stand done; the old soreg cut away under the new ring */
    sync(M, S0, instant, X) {
      for (const id of ['har', 'wall']) { try { const i = S0.siteInfo(id); if (i && i.status !== 'done') S0.setStage(id, 'done', 1, { instant: true }); } catch (e) { /* */ } }
      if (X) { try { initWorld3(X); holesSync(X); syncWorld3(X, M.st); } catch (e) { console.warn('[h145] sync', e && e.message); } }
    },
    /** the stage's end: the ring stays as he built it (the director's frame stops after this; the keeper holds the old soreg's cut) */
    finale(X, M) { try { M.st.ended = 1; keepRing3(X, M.st); } catch (e) { console.warn('[h145] finale', e && e.message); } },
    /** a finished stage 03 after a reload, or under a later stage's page: the ring drawn from the save (G.h145), the old soreg cut */
    rest(X, M) { keepRing3(X, M.st); },
    unitEnd(m, M) {
      if (m.kind === 'gad' && m.part === 3) return { title: 'הגדר עומדת', sub: 'סורג גבוה עשרה טפחים (מידות ב, ג)', bonus: 'הגדר' };
      if (m.kind === 'close') return { title: 'הטבעת נסגרה', sub: 'הסורג שלם סביב העזרות', bonus: 'הטבעת נסגרה' };
      if (m.kind === 'pair' && m.pair === 5) return { title: 'שתים עשרה המעלות', sub: 'רום מעלה חצי אמה ושלחה חצי אמה', bonus: 'המעלות' };
      void M; return null;
    },
    dispose() {},
  };
}
