/* ── build 146 ── h146/pack2.js — the NEW stage 02 "חומת העזרה" (docs/specs/shlav-02-he.md v5) as a pack for the stage director
 * (h109/director.js `pack`): its plan and save (site2.js createH146: 32 visits, each minigame remembers its level, the events), its acts
 * (the three minigames, the closing stone, the two end-of-visit events), its world (world2.js: the gold blueprint of the ring turning to
 * stone exactly where the child built).
 *  · THE OPENING (§1, 20 s; a tap skips after the first time): the gold blueprint of the Azarah's wall, four sides, lights on the Mount;
 *    the child drives a stake at the corner (right, one blow), stretches a line to the next stake (left drags), the line sings taut and
 *    the north side's blueprint rises along it. Straight after it the first stone of stretch 1 comes down by the crane.
 *  · THE OPEN WORLD (§1): the compass points to the nearest free place and forces nothing; at a stretch first the crane, then the bosses;
 *    a gate's lintel after one crane visit on its side.
 *  · A SIDE COMPLETE: its camera moment (the director's big title and the 100) and the pull-back over that side.
 *  · THE END (§3.5): the closing stone; a gold wave runs round the four sides, the full screen, the camera draws back over the whole ring
 *    (Dorfromantik's closed loop). */
import { PLAN, TITLES, createH146, SIDES, SIDE_NAME, STRETCHES, segOf } from './site2.js';
import { sgiraFollows, CUT012 } from '../olam/tnu-cut012.js';   // ── bitul 0–2 ── ── /bitul ──
import { mashgiach, geshemShachar } from '../olam/tnu-siyum2.js';
import { MENOF_ACT } from './act-menof.js';
import { ZIZIM_ACT } from './act-zizim.js';
import { MASHKOF_ACT } from './act-mashkof.js';
import { SGIRA_ACT, LAYLA_ACT, MEMUNE_ACT, ENV } from './act-events.js';
import { initWorld, frameWorld, restWorld, sync as syncWorld, wave, SW } from './world2.js';
import { partFrame, N2, TOP, Y0 } from './geom2.js';
import { BOOK } from '../world/grid.js';

export const ACTS = {
  menof: MENOF_ACT, zizim: ZIZIM_ACT, mashkof: MASHKOF_ACT, sgira: SGIRA_ACT, layla: LAYLA_ACT, memune: MEMUNE_ACT,
  __init: initWorld,
  __frame(dt, X) { frameWorld(dt, X); },
};
let X0 = null;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const beat = (X, ms) => (X && X.wait ? X.wait(ms / 1000) : sleep(ms));
const near = (X, on) => { try { if (X.view && X.view.closeCam) X.view.closeCam(!!on, 'h146-film'); } catch (e) { /* */ } };
const L = N2.line;
const RING = { x: (L.W + L.E) / 2, z: 0 };
function tapOr(X, ms) {
  return new Promise((res) => {
    let done = false; const f = () => { if (done) return; done = true; removeEventListener('pointerdown', f, true); res(true); };
    setTimeout(() => addEventListener('pointerdown', f, true), 300);
    beat(X, ms).then(() => { if (!done) { done = true; removeEventListener('pointerdown', f, true); res(false); } });
  });
}
/** the whole ring's pieces (each side's line), for the waves */
function sideParts(side) { const out = []; for (const q of N2.seg) for (const p of q.parts) if (p[0] === side) out.push(p); return out.sort((a, b) => a[1] - b[1]); }
function waveSide(X, side, y) { for (const p of sideParts(side)) { const F = partFrame(p); wave(X, F, 0, y, F.len); } }
/** the opening's first success (§1): a stake driven at the north-west corner (right: one blow), the line dragged to the next stake (left);
 *  the line sings taut and the north side's blueprint rises along it. No points, no way to fail; after a long wait any touch goes on. */
function stakeLine(X) {
  return new Promise((res) => {
    const T = X.THREE, G = new T.Group(); G.name = 'h146-stakes'; X.props.root.add(G);
    const P = [{ x: L.W, z: L.N }, { x: L.W + 40, z: L.N }].map((p) => ({ ...p, y: 0 }));
    try { P.forEach((p) => { p.y = X.ground(p.x, p.z); }); } catch (e) { /* */ }
    const mk = (p, h) => { const m = new T.Mesh(new T.CylinderGeometry(0.2, 0.12, 2.6, 8), new T.MeshStandardMaterial({ color: '#7A5A3A' })); m.position.set(p.x, p.y + h, p.z); G.add(m); return m; };
    const s0 = mk(P[0], 2.4), s1 = mk(P[1], 1.1);
    const rope = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 1, 6), new T.MeshStandardMaterial({ color: '#C9A86A', emissive: '#000000' })); rope.visible = false; G.add(rope);
    near(X, true); X.shot([L.W + 20, 26, L.N - 34], [L.W + 18, 1, L.N], 1.1);
    const cv = document.createElement('canvas'); cv.className = 'h109-ui h146-stake'; cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:55;touch-action:none;pointer-events:auto';
    document.body.appendChild(cv); const g = cv.getContext('2d');
    let step = 0, t = 0, raf = 0, drag = null, tStep = 0, ended = false, gold = 0; const t0 = performance.now();
    const say = (s, ms = 0) => { try { X.line(s, ms); } catch (e) { /* */ } };
    const fx = (n, h) => { try { X.play(n); } catch (e) { /* */ } try { X.haptic && X.haptic(h); } catch (e) { /* */ } };
    const setStep = (n) => { step = n; tStep = t; globalThis.__H146_STAKE = n; };
    const scr = (p, y) => { const q = X.view.project(p.x, p.y + y, p.z); return { x: q.x, y: q.y }; };
    const ring = (q, r) => { g.beginPath(); g.arc(q.x, q.y, r + 4 * Math.sin(t * 6), 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = '#FFD24A'; g.stroke(); g.font = '34px system-ui'; g.textAlign = 'center'; g.fillText('👆', q.x + 24, q.y + 44 + 6 * Math.sin(t * 5)); };
    say('תוקעים יתד בפינה: הקישו עליה', 0);
    const stretched = () => {
      setStep(2); fx('rope', 14); rope.visible = true; try { X.sparks(P[1].x, P[1].y + 2, P[1].z, 12); } catch (e) { /* */ }
      say('הקו נמתח, ושרטוט הצלע הצפונית עולה לאורכו', 0);
      try { X.word({ x: P[1].x, y: P[1].y + 3, z: P[1].z }, 'מתחתם את הקו!'); X.play('chime'); } catch (e) { /* */ }   // (rule-67 fix: the child's own stretch, said big at the stake)
      try { waveSide(X, 'N', Y0 + 1); setTimeout(() => waveSide(X, 'N', TOP * 0.5), 350); setTimeout(() => waveSide(X, 'N', TOP - 1), 700); } catch (e) { /* */ }
      setTimeout(() => { if (ended) return; ended = true; cancelAnimationFrame(raf); cv.remove(); setTimeout(() => { try { G.parent && G.parent.remove(G); } catch (e) { /* */ } }, 3000); near(X, false); res(); }, 1800);
    };
    const draw = () => {
      t = (performance.now() - t0) / 1000; const dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(innerWidth * dpr)) { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      if (t > 1.0 && step === 0) ring(scr(P[0], 3.4), 34);
      if (step === 1) { const a = scr(P[0], 1.6), b = scr(P[1], 1.6); if (drag) { g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(drag.x, drag.y); g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = Math.hypot(drag.x - b.x, drag.y - b.y) < 72 ? '#FFD24A' : '#C9A86A'; g.stroke(); ring(b, 34); } else ring(t - tStep < 6 ? a : b, 32); }
      if (step >= 2) {
        const a = P[0], b = P[1], L2 = Math.hypot(b.x - a.x, b.z - a.z); rope.scale.set(1, L2, 1); rope.position.set((a.x + b.x) / 2, a.y + 1.6, (a.z + b.z) / 2); rope.lookAt(b.x, b.y + 1.6, b.z); rope.rotateX(Math.PI / 2);
        gold = Math.min(1, gold + 0.03); rope.material.color.lerpColors(new T.Color('#C9A86A'), new T.Color('#FFD24A'), gold); rope.material.emissive.setRGB(0.35 * gold, 0.22 * gold, 0);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const nearPt = (e, q, r) => Math.hypot(e.clientX - q.x, e.clientY - q.y) <= r;
    cv.addEventListener('pointerdown', (e) => {
      if (t < 1.0 || ended) return;
      if (step === 0) {
        const late = t > 12; if (!late && !nearPt(e, scr(P[0], 3.4), 80) && e.clientX < innerWidth * 0.5) return;
        s0.position.y = P[0].y + 1.1; fx('hammer', 22); try { X.dust(P[0].x, P[0].y, P[0].z, 8, 2); X.sparks(P[0].x, P[0].y + 1, P[0].z, 6); } catch (er) { /* */ }
        setStep(1); say('עכשיו שמאל: גררו את הקו מהיתד אל היתד הבאה', 0); return;
      }
      if (step === 1) { const late = t - tStep > 14; if (late || nearPt(e, scr(P[0], 1.6), 90) || e.clientX < innerWidth * 0.5) { drag = { x: e.clientX, y: e.clientY }; fx('rope', 8); if (late) stretched(); } }
    });
    cv.addEventListener('pointermove', (e) => { if (drag) { drag.x = e.clientX; drag.y = e.clientY; } });
    const up = (e) => { if (!drag || step !== 1) { drag = null; return; } drag = null; if (nearPt(e, scr(P[1], 1.6), 90)) stretched(); else say('הקו חזר ליתד. גררו אותו עד היתד הבאה', 0); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { drag = null; });
  });
}
export function makePack02N(env = {}) {
  Object.assign(ENV, env);
  const P = {
    time: env,
    id: 'wall', key: 'h146', name: 'חומת העזרה', PLAN, ACTS, icon: '🧱',
    create: (save) => createH146(save),
    count: (M) => M.count(),
    noSum: (m, M) => sgiraFollows(m, M),   // ── bitul 0–2 ── (the lintel and the closing stone are one work: after the last gate, straight on) ── /bitul ──
    freeFilms: true,
    workLinks: true,
    workSeed(M) { M.st.intro = 1; },
    endTitle: 'חומת העזרה נבנתה!',
    endSub: 'העזרה סגורה בחומה, ושבעה שערים בה (מדות א, ד; ב, ג)',
    film: BOOK.s02.cam.film,
    upStrip: true,
    visits: true,
    sync(M, S0, instant, X) { if (!X) return; X0 = X; try { if (!SW.g) initWorld(X); } catch (e) { /* */ } syncWorld(X, M); },
    /** a side complete (its every place built): the big moment, its 100 (a second side closed by the same visit: its 100 too) */
    unitEnd(m, M) {
      const st = M.st, due = (st.bonusDue || []).filter((b) => b.k === 'side'); if (!due.length) return null;
      st.bonusDue = (st.bonusDue || []).filter((b) => b.k !== 'side');
      for (const b of due.slice(1)) { try { X0 && X0.bonus(100, 'h146-side', `הצלע ${SIDE_NAME[b.side]}`); } catch (e) { /* */ } }
      const s = due[0].side; st.lastSide = s;
      try { if (X0) { waveSide(X0, s, Y0 + 2); setTimeout(() => waveSide(X0, s, TOP - 2), 500); } } catch (e) { /* */ }
      const n = st.units.length;
      return { title: `הצלע ${SIDE_NAME[s]} הושלמה!`, sub: n >= 4 ? 'ארבע הצלעות עומדות. נשארה אבן הסגירה' : `${n} מתוך 4 צלעות`, bonus: `הצלע ${SIDE_NAME[s]}`, pts: 100 };
    },
    /** the pull-back: over a side just closed, over the stretch just built (from inside the court, the stretch in its length) */
    pullView(m, M) {
      const st = M.st, s = st.lastSide; st.lastSide = null;
      if (s) { const parts = sideParts(s), a = parts[0], b = parts[parts.length - 1], F = partFrame([s, a[1], b[2]]); const e = F.at(0, -70, 70), t = F.at(0, 0, 10); return [[e.x, e.y, e.z], [t.x, t.y, t.z]]; }
      const p = st.last && st.last.place, q = p && segOf(p); if (!q) return null;
      const F = partFrame(q.parts[0]), e = F.at(0, -48, 36), t = F.at(0, 0, 14);
      return [[e.x, e.y, e.z], [t.x, t.y, t.z]];
    },
    before(m, X, M) {
      const st = M.st;
      if (m || st.intro) return null;
      return (async () => {
        st.intro = 1; X.save();
        try { initWorld(X); } catch (e) { /* */ }
        let film = false; if (!globalThis.__NO_OPENING || globalThis.__H146_OPEN || globalThis.__SHAVA) try { near(X, true); const { maavarShava } = await import('../olam/maavar-shava.js'); film = await maavarShava(X); } catch (e) { console.warn('[h146] shava', e && e.message); } finally { near(X, false); }   // ── maavar ── (the light of each one: those who came up to build; ?maavar=0 = without)
        if (!film && (!globalThis.__NO_OPENING || globalThis.__H146_OPEN)) {
          near(X, true);
          const [I0, I1] = BOOK.s02.cam.intro;
          X.line('חומת העזרה: השרטוט הזהוב של ארבע הצלעות נדלק על ההר. כל אבן שתורידו תחליף בו זהב באבן', 0);
          X.shot(I0[0], I0[1], 0.01); X.shot(I1[0], I1[1], 2.8);
          await tapOr(X, 3400);
          X.line(''); near(X, false);
        }
        await Promise.race([stakeLine(X), sleep(90000)]);
        const c = M.open().find((q) => q.k === 'menof' && q.place === 's1'); if (c) M.pick(c.id);
        try { const s = ACTS.menof.stand({ place: 's1' }); if (s) X.hero.setPos(s.x, s.z, Math.atan2(s.face[0] - s.x, s.face[1] - s.z)); } catch (e) { /* */ }
        X.save();
      })();
    },
    /** the ring closed: the gold wave round the four sides, the full screen, the camera round the whole ring from high */
    async finale(X, M) {
      // ── bitul 0–2 ── (26.12: the overseer's nod and the night of rain, promised when their two visits were cut)
      if (CUT012) { const C = { near: (on) => near(X, on), tapOr: (ms) => tapOr(X, ms), env: ENV }; for (const f of [mashgiach, geshemShachar]) { try { await f(X, C); } catch (e) { console.warn('[h146] siyum', e && e.message); } } }
      for (const s of ['N', 'E', 'S', 'W']) { try { waveSide(X, s, TOP - 1); } catch (e) { /* */ } await beat(X, 260); }
      try { await X.perfectScreen('חומת העזרה נסגרה · ארבע הצלעות', 'נסגרה!'); } catch (e) { /* */ }
      try { X.stages.setWork('wall', { phase: 'done' }); } catch (e) { /* */ }
      try { restWorld(X, M); } catch (e) { /* */ }
      const RD = BOOK.s02.cam.round, c = { x: RING.x, z: RING.z }, R = RD.R, y = RD.y;
      for (let k = 0; k <= 8; k++) { const a = Math.PI * 0.5 + (k / 8) * Math.PI * 2; X.shot([c.x + Math.cos(a) * R, y, c.z + Math.sin(a) * R * 0.8], [c.x, 14, c.z], 0.9); await beat(X, 650); }
    },
    rest(X, M) { try { X.stages.setWork('wall', { phase: 'done' }); } catch (e) { /* */ } restWorld(X, M); },
    dispose() {},
  };
  void TITLES; void SIDES; void STRETCHES;
  return P;
}
