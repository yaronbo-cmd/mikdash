/* ── build 139 ── h139/pack.js — the NEW stage 01 "אתר הר הבית" (docs/specs/shlav-01-he.md v6) as a pack for the stage director
 * (h109/director.js `pack`): its plan and save (site.js createH139: each minigame remembers its level; the regions' chains), its acts
 * (act-*.js: the four minigames in the world), its world (world3d.js: what was built stays, the blueprint's gold turns to stone and earth).
 *  · THE OPENING (§1, 8 s, a tap skips): the gold blueprint over the whole Mount from high, then the dive to the south-west; then the first
 *    success in 10–15 s — a rope stretched between two stakes, the line turns gold (no points) — and straight after it the first split.
 *  · THE OPEN WORLD (§1): after it every minigame with work somewhere is open at its station (its own level); the compass points to the
 *    nearest want; each region's work board shows its three signs.
 *  · A REGION DONE (§4 "רגעי שיא"): its big moment (the title, the 250, the pull-back over it); the first gives the iron pick; the second
 *    reveals the Mount's centre from high. The chain bonus (50) when a stone that came down the road goes into a wall. */
import { PLAN, TITLES, ICONS, createH139, ON_REGIONS, NEED } from './site.js';
import { BKIA_ACT, rockSpot } from './act-bkia.js';
import { HOVALA_ACT } from './act-hovala.js';
import { CHOMA_ACT } from './act-choma.js';
import { MILUY_ACT, sectionOf, COLW } from './act-miluy.js';
import { shownGround } from './act3d.js';
import { initWorld, frameWorld, restWorld, sync as syncWorld, SH } from './world3d.js';
import { BOOK } from '../world/grid.js';

export const ACTS = {
  bkia: BKIA_ACT, hovala: HOVALA_ACT, choma: CHOMA_ACT, miluy: MILUY_ACT,
  __init: initWorld,
  __sh: () => SH,
  __frame(dt, X) { frameWorld(dt, X); },
};
const seen = {}; let X0 = null;   // (the director's X, kept by sync: pullView is given none)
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
/** the first success (§1; the rule-67 review of build 139: "a real act of the hand, and a physical result"): two stakes by the rock —
 *  touch the first and DRAG the rope to the second (a tap on each works too); the rope turns gold. Then a wedge stands on the rock on
 *  the rope's line: two taps drive it in and the first crack opens across the rock. No points, no way to fail: a wrong release lets the
 *  rope fall back, and after a long wait any touch goes on. */
function ropeStretch(X) {
  return new Promise((res) => {
    const T = X.THREE, R = rockSpot('n:quarry'), G = new T.Group(); G.name = 'h139-rope';
    const L = Math.hypot(R.x, R.z) || 1, bx = -R.x / L, bz = -R.z / L, sx = -bz, sz = bx;
    const P = [-1, 1].map((k) => { const x = R.x + bx * 7 + sx * 6 * k, z = R.z + bz * 7 + sz * 6 * k; return { x, z, y: shownGround(X, x, z) }; });
    const stake = (p) => { const m = new T.Mesh(new T.CylinderGeometry(0.16, 0.1, 2.2, 8), new T.MeshStandardMaterial({ color: '#7A5A3A' })); m.position.set(p.x, p.y + 1.1, p.z); G.add(m); };
    P.forEach(stake);
    const rope = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1, 6), new T.MeshStandardMaterial({ color: '#C9A86A' })); rope.visible = false; G.add(rope);
    // the wedge on the rock (the second half of the first success)
    const ry = shownGround(X, R.x, R.z), topY = ry + R.r * 0.86;
    const wedge = new T.Mesh(new T.CylinderGeometry(0.42, 0.06, 1.7, 4), new T.MeshStandardMaterial({ color: '#B8834A', flatShading: true })); wedge.position.set(R.x, topY + 0.95, R.z); wedge.visible = false; G.add(wedge);
    X.props.root.add(G);
    const mid = { x: (P[0].x + P[1].x) / 2, z: (P[0].z + P[1].z) / 2 };
    // the camera: on the Mount's side of the stakes, looking back at them and the quarry face behind; always well above the ground on the way
    let top = Math.max(P[0].y, P[1].y);
    for (let k = 0; k <= 18; k += 3) { try { top = Math.max(top, shownGround(X, mid.x + bx * k, mid.z + bz * k)); } catch (e) { /* */ } }
    const midY = (P[0].y + P[1].y) / 2;
    near(X, true); X.shot([mid.x + bx * 30, top + 15, mid.z + bz * 30], [mid.x - bx * 6, midY + 0.6, mid.z - bz * 6], 1.0);   // ── prusa1 ── (was 18 / 11: wider, the quarry at work around the two stakes) ── /prusa1 ──
    const cv = document.createElement('canvas'); cv.className = 'h109-ui h139-rope'; cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:55;touch-action:none;pointer-events:auto';
    document.body.appendChild(cv); const g = cv.getContext('2d');
    // step: 0 the rope waits · 1 the first stake touched (tap-tap way) · 2 the rope is stretched, the wedge waits · 3 one tap in · 4 the crack
    let step = 0, t = 0, raf = 0, gold = 0, tg = 0, drag = null, tStep = 0, crack = 0, ended = false; const t0 = performance.now();
    const say = (s, ms = 0) => { try { X.line(s, ms); } catch (e) { /* */ } };
    const fx = (name, n) => { try { X.play(name); } catch (e) { /* */ } try { X.haptic && X.haptic(n); } catch (e) { /* */ } };
    const setStep = (n) => { step = n; tStep = t; globalThis.__H139_ROPE = n; };
    say('מותחים חבל: געו ביתד הראשונה וגררו את החבל אל השנייה', 0);
    const scr = (p, y = 2.1) => { const q = X.view.project(p.x, p.y + y, p.z); return { x: q.x, y: q.y }; };
    const wScr = () => { const q = X.view.project(wedge.position.x, wedge.position.y + 0.5, wedge.position.z); return { x: q.x, y: q.y }; };
    const ring = (q, r) => { g.beginPath(); g.arc(q.x, q.y, r + 4 * Math.sin(t * 6), 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = '#FFD24A'; g.stroke(); g.font = '34px system-ui'; g.textAlign = 'center'; g.fillText('👆', q.x + 24, q.y + 44 + 6 * Math.sin(t * 5)); };
    const stretched = () => {
      setStep(2); fx('rope', 14); try { X.sparks(P[1].x, P[1].y + 2, P[1].z, 10); } catch (e) { /* */ }
      wedge.visible = true; say('הקו נמתח. עכשיו הטריז שעל הסלע: הקישו עליו פעמיים', 0);
      try { X.shot([R.x + bx * 17, topY + 9, R.z + bz * 17], [R.x, topY + 2.4, R.z], 0.9); } catch (e) { /* */ }
    };
    const finish = () => {
      if (ended) return; ended = true;
      say('סדק ראשון בסלע! כאן, במחצבה, נבקע הגוש הראשון, וממנו נפתחת הדרך', 3200);
      setTimeout(() => { cancelAnimationFrame(raf); cv.remove(); setTimeout(() => { try { G.parent && G.parent.remove(G); } catch (er) { /* */ } }, 4000); near(X, false); res(); }, 1700);
    };
    const draw = () => {
      t = (performance.now() - t0) / 1000; const dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(innerWidth * dpr)) { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      if (t > 1.1 && step < 2) {
        const a = scr(P[0]), b = scr(P[1]);
        if (drag) { g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(drag.x, drag.y); g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = Math.hypot(drag.x - b.x, drag.y - b.y) < 72 ? '#FFD24A' : '#C9A86A'; g.stroke(); ring(b, 34); }
        else ring(step === 0 ? a : b, 32);
      }
      if (step >= 2) {
        const a = P[0], b = P[1], L2 = Math.hypot(b.x - a.x, b.z - a.z); rope.visible = true; rope.scale.set(1, L2, 1); rope.position.set((a.x + b.x) / 2, a.y + 1.9, (a.z + b.z) / 2); rope.lookAt(b.x, b.y + 1.9, b.z); rope.rotateX(Math.PI / 2);
        if (gold < 1) { if (!tg) tg = t; gold = Math.min(1, (t - tg) / 0.7); rope.material.color.lerpColors(new T.Color('#C9A86A'), new T.Color('#FFD24A'), gold); rope.material.emissive = new T.Color('#5A3A00'); }
      }
      if ((step === 2 || step === 3) && t - tStep > 0.9) ring(wScr(), 34);
      if (step >= 3) {   // the crack across the rock, along the rope's line: short after the first tap, across the whole rock after the second
        const want = step === 3 ? 0.35 : 1; crack += (want - crack) * 0.18; const n = 9, half = R.r * 0.95 * crack;
        g.beginPath();
        for (let i = 0; i <= n; i++) { const u = -half + (2 * half * i) / n, j = (i % 2 ? 0.28 : -0.22) * (i === 0 || i === n ? 0 : 1); const q = X.view.project(R.x + sx * u + bx * (j + 0.6), topY - Math.abs(u) * 0.16, R.z + sz * u + bz * (j + 0.6)); if (i) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); }
        g.lineWidth = step === 3 ? 3 : 5; g.lineJoin = 'round'; g.strokeStyle = 'rgba(40,28,16,0.92)'; g.stroke();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const nearPt = (e, q, r) => Math.hypot(e.clientX - q.x, e.clientY - q.y) <= r;
    const onScr = (q) => q.x > 8 && q.x < innerWidth - 8 && q.y > 8 && q.y < innerHeight - 8;
    cv.addEventListener('pointerdown', (e) => {
      if (t < 1.1 || ended) return;
      if (step < 2) {
        const a = scr(P[0]), b = scr(P[1]), late = t > 14 || !onScr(a) || !onScr(b);
        if (step === 1 && (late || nearPt(e, b, 64))) return void stretched();           // (the second tap of the tap-tap way)
        if (late || nearPt(e, a, 64)) { drag = { x: e.clientX, y: e.clientY }; fx('rope', 10); if (late && step === 0) setStep(1); }
        return;
      }
      if (step === 2 || step === 3) {
        const w = wScr(), late = t - tStep > 12 || !onScr(w);
        if (!late && !nearPt(e, w, 72)) return;
        wedge.position.y -= 0.42; fx(step === 2 ? 'wedge' : 'crack', step === 2 ? 14 : 30);
        try { X.sparks(wedge.position.x, wedge.position.y, wedge.position.z, step === 2 ? 8 : 18); } catch (er) { /* */ }
        try { X.dust(R.x, topY, R.z, step === 2 ? 6 : 16); } catch (er) { /* */ }
        if (step === 2) { setStep(3); say('עוד מכה אחת: הסדק נפתח', 0); }
        else { setStep(4); try { X.shake(0.5); } catch (er) { /* */ } finish(); }
      }
    });
    cv.addEventListener('pointermove', (e) => { if (drag) { drag.x = e.clientX; drag.y = e.clientY; } });
    const up = (e) => {
      if (!drag || step >= 2) { drag = null; return; }
      const a = scr(P[0]), b = scr(P[1]); drag = null;
      if (nearPt(e, b, 72)) return void stretched();                                       // (dragged to the second stake)
      if (nearPt(e, a, 64)) { if (step === 0) setStep(1); return; }                         // (a tap on the first: now tap the second)
      say('החבל חזר ליתד. גררו אותו עד היתד השנייה', 0);
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { drag = null; });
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
      X0 = X;
      syncWorld(X, M);
      // a new course in a wall whose fill still waits: said once, as the safe line climbs
      try { for (const r of ON_REGIONS) { const c = M.st.regions[r] ? M.st.regions[r].courses | 0 : 0, was = seen[r]; seen[r] = c; if (was != null && c > was && NEED[r].fillCols.length && !M.fillDone(r) && !instant) X.line('נדבך חדש בחומה: הקו הבטוח עלה, ואפשר למלא עוד', 3600); } } catch (e) { /* */ }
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
      if (M.regionDone(r) && (M.st.units || []).includes(r)) {
        // build 152 (rule-67 ו5): a region done opens the next one — the camera goes on to it, and says what waits there
        try { const st = M.st; st.shownR = st.shownR || []; const nr = ON_REGIONS.find((q) => q !== r && M.regionOpen(q) && !M.regionDone(q) && !st.shownR.includes(q)), Q = nr && BOOK.s01.site.regions[nr];
          if (Q) { st.shownR.push(nr); const b = M.board(nr), need = [b.rock ? 'סלע לבקוע' : '', 'חומה לבנות', 'עמק למלא'].filter(Boolean).join(', ');
            setTimeout(() => { try { X0 && X0.line(`נפתח אזור ${RN(nr)}: ${need}`, 3800); } catch (e) { /* */ } }, 2300);
            return { shots: [[[R.x * 0.5, 160, R.z * 0.5 - 40], [R.x, -30, R.z], 2.2], [[Q.x * 0.6, 120, Q.z * 0.6 + 60], [Q.x, -30, Q.z], 3.0]] }; } } catch (e) { /* */ }
        return [[R.x * 0.5, 160, R.z * 0.5 - 40], [R.x, -30, R.z]];
      }
      // after a wall visit: the fill behind it, where the safe line climbs (world3d.js) — the wall is seen opening the fill's way
      try { if (m && m.k === 'choma' && NEED[r] && NEED[r].fillCols.length && !M.fillDone(r)) { const S = sectionOf(r), n = NEED[r].fillCols.length, cx = S.o.x + S.a.x * n * COLW / 2, cz = S.o.z + S.a.z * n * COLW / 2, y = shownGround(X0 || { ground: () => -46 }, cx, cz); return [[cx + S.b.x * 40, y + 24, cz + S.b.z * 40], [cx, y + 2, cz]]; } } catch (e) { /* */ }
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
        if ((!globalThis.__NO_OPENING || globalThis.__H139_OPEN) && !globalThis.__H140_UNFOLDED) {   // ── h140 ── (after stage 0's ending its unfolding WAS the blueprint over the Mount: no second film) ── /h140 ──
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
