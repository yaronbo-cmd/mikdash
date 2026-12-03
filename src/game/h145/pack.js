/* ── build 145 ── h145/pack.js — stage 03 "הסורג והחיל" (docs/specs/shlav-03-he.md nusach 15) as a pack for the stage director
 * (h109/director.js `pack`). FIRST STEP (spec §12, "שני אבטיפוסים קודם"): the two prototypes, in the real world, each on its own page:
 *   #proto1 — "מעמידים את הגבול": the beam, the direction pole and the target mast on the north side (N:1, N:2), the frame, the lattice
 *             layers, the push test, the wave and the wide-view pass; the eye test (10 hidden / 10 peeking); two modules side by side;
 *             the four eyes over the inscription pillars.
 *   #proto2 — "האות האדומה": Α, Ο, Ε; then the whole word ΑΛΛΟΓΕΝΗ (two rows) and ΜΗΘΕΝΑ, with the switches the spec asks to compare
 *             (a brush of 12 or 6, the stream closed by a tap or held, the dip by a tap or by carrying the brush).
 * The ring itself waits for the owner's answer on the openings (spec §5); the old stage 03 (h112) stays as it was. */
import { PROTO1_ACT } from './act-proto1.js';
import { PROTO2_ACT } from './act-proto2.js';

export const PLAN145 = Object.freeze([
  Object.freeze({ k: 'proto1', id: 'proto1', lv: 1, n: 0, work: 'proto1' }),
  Object.freeze({ k: 'proto2', id: 'proto2', lv: 1, n: 1, work: 'proto2' }),
]);
const byId = (id) => PLAN145.find((m) => m.id === id) || null;

export function createH145(save) {
  const st = save && save.v === 145 ? save : { v: 145, done: [], cur: null, res: {}, best: 0, flaws: [] };
  const M = {
    st,
    mission() { const id = st.cur || PLAN145.find((m) => !st.done.includes(m.id))?.id; return id ? byId(id) : null; },
    pick(id) { st.cur = id && byId(id) ? id : null; return M.mission(); },
    open() { return PLAN145.filter((m) => !st.done.includes(m.id)); },
    levelOf: () => 1,
    done(res = {}) { const m = M.mission(); if (m) { if (!st.done.includes(m.id)) st.done.push(m.id); st.res[m.id] = { stars: res.stars | 0 }; } st.cur = null; return { up: false }; },
    autoTo(want) { while (M.mission() && !want(M.mission())) M.done({ stars: 2 }); },
    finished: () => PLAN145.every((m) => st.done.includes(m.id)),
    progress: () => st.done.length / PLAN145.length,
    count: () => [st.done.length, PLAN145.length],
    streak(n) { if (n > st.best) st.best = n; return st.best; },
    flaw(f, o = {}) { st.flaws.push({ f, at: o.at || null }); return 0; },
  };
  return M;
}

export function makePack145() {
  return {
    id: 'sorag', key: 'h145', name: 'הסורג והחיל · אבטיפוס', PLAN: PLAN145, icon: '▦',
    ACTS: { proto1: PROTO1_ACT, proto2: PROTO2_ACT },
    create: (save) => createH145(save),
    count: (M) => M.count(),
    workLinks: true,
    endTitle: 'האבטיפוסים של שלב 3',
    endSub: 'מעמידים את הגבול · האות האדומה',
    film: [],
    /** the world while the prototypes play: the Mount and the courts' wall stand done (a pack without sync gets stage 01's Mount) */
    sync(M, S0) {
      for (const id of ['har', 'wall']) { try { const i = S0.siteInfo(id); if (i && i.status !== 'done') S0.setStage(id, 'done', 1, { instant: true }); } catch (e) { /* */ } }
    },
    dispose() {},
  };
}
