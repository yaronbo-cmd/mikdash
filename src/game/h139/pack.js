/* ── build 139 ── h139/pack.js — the NEW stage 01 "אתר הר הבית" (docs/specs/shlav-01-he.md v6) as a pack for the stage director
 * (h109/director.js `pack`): its plan and save (site.js createH139: each minigame remembers its level; the regions' chains), its acts
 * (act-*.js: the four minigames in the world), its world (world3d.js: what was built stays, the blueprint's gold turns to stone and earth).
 *  · THE OPENING (§1, 8 s, a tap skips): the gold blueprint over the whole Mount from high, then the dive to the south-west; then the first
 *    success in 10–15 s — a rope stretched between two stakes, the line turns gold (no points) — and straight after it the first split.
 *  · THE OPEN WORLD (§1): after it every minigame with work somewhere is open at its station (its own level); the compass points to the
 *    nearest want; each region's work board shows its three signs.
 *  · A REGION DONE (§4 "רגעי שיא"): its big moment (the title, the 250, the pull-back over it); the first gives the iron pick; the second
 *    reveals the Mount's centre from high. The chain bonus (50) when a stone that came down the road goes into a wall. */
import { PLAN, TITLES, ICONS, createH139, ON_REGIONS } from './site.js';
import { BKIA_ACT, rockSpot } from './act-bkia.js';
import { HOVALA_ACT } from './act-hovala.js';
import { CHOMA_ACT } from './act-choma.js';
import { MILUY_ACT } from './act-miluy.js';
import { shownGround } from './act3d.js';
import { initWorld, frameWorld, restWorld, sync as syncWorld, SH } from './world3d.js';
import { BOOK } from '../world/grid.js';

export const ACTS = {
  bkia: BKIA_ACT, hovala: HOVALA_ACT, choma: CHOMA_ACT, miluy: MILUY_ACT,
  __init: initWorld,
  __sh: () => SH,
  __frame(dt, X) { frameWorld(dt, X); },
};
const RN = (r) => BOOK.s01.site.regions[r].name;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const beat = (X, ms) => (X && X.wait ? X.wait(ms / 1000) : sleep(ms));
const near = (X, on) => { try { if (X.view && X.view.closeCam) X.view.closeCam(!!on, 'h139-film'); } catch (e) { /* */ } };
function tapOr(X, ms) {
  return new Promise((res) => {
    let done = false; const f = () => { if (done) return; done = true; removeEventListener('pointerdown', f, true); res(true); };
    setTimeout(() => addEventListener('pointerdown', f, true), 300);
    beat(X, ms).then(() => { if (!done) { done = true; removeEventListener('pointerdown', f, true); res(false); } });
  });
}
/** the first success (§1): two stakes by the rock; tap the first, then the second — the rope stretches and the line turns gold */
function ropeStretch(X) {
  return new Promise((res) => {
    const T = X.THREE, R = rockSpot('n:quarry'), G = new T.Group(); G.name = 'h139-rope';
    const L = Math.hypot(R.x, R.z) || 1, bx = -R.x / L, bz = -R.z / L, sx = -bz, sz = bx;
    const P = [-1, 1].map((k) => { const x = R.x + bx * 7 + sx * 6 * k, z = R.z + bz * 7 + sz * 6 * k; return { x, z, y: shownGround(X, x, z) }; });
    const stake = (p) => { const m = new T.Mesh(new T.CylinderGeometry(0.16, 0.1, 2.2, 8), new T.MeshStandardMaterial({ color: '#7A5A3A' })); m.position.set(p.x, p.y + 1.1, p.z); G.add(m); };
    P.forEach(stake);
    const rope = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1, 6), new T.MeshStandardMaterial({ color: '#C9A86A' })); rope.visible = false; G.add(rope);
    X.props.root.add(G);
    const mid = { x: (P[0].x + P[1].x) / 2, z: (P[0].z + P[1].z) / 2 };
    // the camera: on the Mount's side of the stakes, looking back at them and the quarry face behind; always well above the ground on the way
    let top = Math.max(P[0].y, P[1].y);
    for (let k = 0; k <= 18; k += 3) { try { top = Math.max(top, shownGround(X, mid.x + bx * k, mid.z + bz * k)); } catch (e) { /* */ } }
    const midY = (P[0].y + P[1].y) / 2;
    near(X, true); X.shot([mid.x + bx * 18, top + 11, mid.z + bz * 18], [mid.x - bx * 3, midY + 0.6, mid.z - bz * 3], 1.0);
    const cv = document.createElement('canvas'); cv.className = 'h109-ui h139-rope'; cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:55;touch-action:none;pointer-events:auto';
    document.body.appendChild(cv); const g = cv.getContext('2d');
    let step = 0, t = 0, raf = 0, gold = 0; const t0 = performance.now(); let tg = 0;
    try { X.line('מותחים חבל בין שתי היתדות: הקישו על היתד הראשונה, ואז על השנייה', 0); } catch (e) { /* */ }
    const scr = (p, y = 2.1) => { const q = X.view.project(p.x, p.y + y, p.z); return { x: q.x, y: q.y }; };
    const draw = () => {
      t = (performance.now() - t0) / 1000; const dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(innerWidth * dpr)) { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      if (t > 1.1 && step < 2) { const q = scr(P[step]); g.beginPath(); g.arc(q.x, q.y, 32 + 4 * Math.sin(t * 6), 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = '#FFD24A'; g.stroke(); g.font = '34px system-ui'; g.textAlign = 'center'; g.fillText('👆', q.x + 24, q.y + 44 + 6 * Math.sin(t * 5)); }
      if (step >= 1) { const a = P[0], b = step >= 2 ? P[1] : null; if (b) { const L2 = Math.hypot(b.x - a.x, b.z - a.z); rope.visible = true; rope.scale.set(1, L2, 1); rope.position.set((a.x + b.x) / 2, a.y + 1.9, (a.z + b.z) / 2); rope.lookAt(b.x, b.y + 1.9, b.z); rope.rotateX(Math.PI / 2); if (gold < 1) { if (!tg) tg = t; gold = Math.min(1, (t - tg) / 0.7); rope.material.color.lerpColors(new T.Color('#C9A86A'), new T.Color('#FFD24A'), gold); rope.material.emissive = new T.Color('#5A3A00'); } } }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    cv.addEventListener('pointerdown', (e) => {
      if (t < 1.1 || step >= 2) return; const q = scr(P[step]);
      const off = !(q.x > 8 && q.x < innerWidth - 8 && q.y > 8 && q.y < innerHeight - 8);   // (a stake off the frame, or a long wait: any tap stretches)
      if (!off && t < 14 && Math.hypot(e.clientX - q.x, e.clientY - q.y) > 64) return;
      step++; globalThis.__H139_ROPE = step; try { X.play('rope'); } catch (er) { /* */ } try { X.haptic && X.haptic(12); } catch (er) { /* */ }
      if (step === 2) {
        try { X.line('הקו נמתח. כאן, במחצבה, נבקע הגוש הראשון, וממנו נפתחת הדרך', 3200); } catch (er) { /* */ }
        try { X.sparks(P[1].x, P[1].y + 2, P[1].z, 10); } catch (er) { /* */ }
        setTimeout(() => { cancelAnimationFrame(raf); cv.remove(); setTimeout(() => { try { G.parent && G.parent.remove(G); } catch (er) { /* */ } }, 4000); near(X, false); res(); }, 1500);
      }
    });
  });
}
export function makePack01(env = {}) {
  const P = {
    time: env,
    id: 'har', key: 'h139', name: 'אתר הר הבית', PLAN, ACTS, icon: '⛏',
    create: (save) => createH139(save),
    count: (M) => M.count(),
    freeFilms: true,
    workLinks: true,
    workSeed(M) { M.st.intro = 1; },
    endTitle: 'אתר הר הבית נבנה!',
    endSub: 'החומה עומדת מעל הגיא, והעמק מתמלא (מלחמות ה, ה, א)',
    film: BOOK.s01.cam.film,
    upStrip: true,
    /** the world against the save; the chain bonus; the milestones' marks */
    sync(M, S0, instant, X) {
      if (!X) return;
      syncWorld(X, M);
      const st = M.st;
      if ((st.chainDue | 0) > 0 && !(X.acting && X.acting())) { const n = st.chainDue | 0; st.chainDue = 0; for (let i = 0; i < n; i++) { try { X.bonus(50, 'h139-chain', 'שרשרת: האבן שהובאה נכנסה לחומה'); } catch (e) { /* */ } } X.save(); }
    },
    /** a region done: its big moment (§4): the title and the 250 (the director's), the pull-back over it */
    unitEnd(m, M) {
      const st = M.st; st.units = st.units || [];
      const r = ON_REGIONS.find((q) => M.regionDone(q) && !st.units.includes(q)); if (!r) return null;
      st.units.push(r); const n = st.units.length;
      for (const k of M.milestonesDue()) M.mark(k);
      return { title: `אזור ${RN(r)} הושלם!`, sub: n === 1 ? 'החומה הראשונה עומדת. מכוש ברזל נפתח, והמזרח נפתח' : n === 2 ? 'מרכז ההר מתגלה. ראש ההר בצפון נפתח' : n === 3 ? 'שלושה אזורים: השרטוט של שלב 2 נדלק במרכז ההר' : 'ההר כולו מיושר ומוקף', bonus: `אזור ${RN(r)}` };
    },
    pullView(m, M) {
      const r = M.st.last && M.st.last.region; const R = r && BOOK.s01.site.regions[r]; if (!R) return null;
      if (M.regionDone(r) && (M.st.units || []).includes(r)) return [[R.x * 0.5, 160, R.z * 0.5 - 40], [R.x, -30, R.z]];
      return null;
    },
    visits: false,
    before(m, X, M) {
      const st = M.st;
      if (m || st.intro) return null;
      return (async () => {
        st.intro = 1; X.save();
        try { initWorld(X); } catch (e) { /* */ }
        // the opening: the blueprint over the whole Mount from high, then the dive to the south-west (a tap skips)
        if (!globalThis.__NO_OPENING || globalThis.__H139_OPEN) {
          near(X, true);
          X.line('אתר הר הבית: השרטוט הזהוב פרוש על ההר. כל אבן וכל שכבה שתבנו יחליפו בו זהב בחומר', 0);
          X.shot([40, 620, 520], [0, 0, 60], 0.01);
          X.shot([-60, 360, 520], [-200, -20, 260], 3.2);   // (the south-west: the deep valley, the wall's place)
          const skipped = await tapOr(X, 3600);
          if (!skipped) { X.line('הגוש הראשון יוצא מהמחצבה שבצפון', 0); X.shot([110, 60, -380], [60, -30, -430], 3.0); await tapOr(X, 3200); }
          X.line('');
          near(X, false);
        }
        // the first success (no points), and straight after it the first split
        await Promise.race([ropeStretch(X), sleep(90000)]);   // (never stuck in the opening)
        const b = M.visitOf('bkia'); if (b) M.pick(b.id);
        // the kohen is by the stakes, a few steps from the rock: the first split is right there (no long walk after the rope)
        try { const Q = rockSpot('n:quarry'), L = Math.hypot(Q.x, Q.z) || 1, x = Q.x - Q.x / L * 16, z = Q.z - Q.z / L * 16; X.hero.setPos(x, z, Math.atan2(Q.x - x, Q.z - z)); } catch (e) { /* */ }
        X.save();
      })();
    },
    rest(X, M) { restWorld(X, M); },
    dispose() {},
  };
  void TITLES; void ICONS;
  return P;
}
