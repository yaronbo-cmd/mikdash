/* ── build 151 ── h151/seed.js — one world (spec olam-patuach-ramot §10): the new stages 01–04 "built by the crews" for a page that
 * opens on a later stage (#stage=5 … #stage=15, a work page of a later stage) and for the probes. Each stage's own model is played
 * through by its own rules (the same loop as its tests), so the save is one the stage could have made: nothing is drawn that the
 * stage would not draw. The levels stay at what the play-through left; a save that already has the stage is never touched, and a
 * PART-built save is continued from where the child left it, never replaced (rule 67, ChatGPT 3.12).
 *   seedNew(G, upTo) — fills G.h139 (stages 0 + 01), G.h146 (02), G.h145 (03), G.h144 (04) for the stages before `upTo` (1…5)
 * Pure: no world, no DOM. */
import { createH140 } from '../h140/pack0.js';
import { createH146, freshH146 } from '../h146/site2.js';
import { create3, fresh3 } from '../h145/plan3.js';
import { createH144, freshH144 } from '../h144/plan4.js';

const OUT0 = { seker: { q: 'exact', knots: [1, 1, 1] }, gram: { q: 'exact', lines: ['c1-c2'] }, kamut: { q: 'exact', heaps: { long: 10 } }, ishur: { q: 'exact' } };

// the child's own part-built save when there is one (a copy, so a model that cannot read it leaves the save as it was); else a fresh one
function from(saved, make, fresh) { if (saved) { try { const M = make(JSON.parse(JSON.stringify(saved))); if (M && M.st) return M; } catch (e) { /* (falls back) */ } } return make(fresh()); }
function playThrough(M, outOf, max = 600, prefer = null) {
  for (let i = 0; i < max && !M.finished(); i++) {
    const L = M.open ? M.open().filter(Boolean) : [];
    const m0 = (M.mission && M.mission()) || (prefer && L.find(prefer)) || M.next(); if (!m0) return false;
    M.pick(m0.id); const m = M.mission(); if (!m) return false;
    M.done({ stars: 3, pts: 100, q: 1, out: outOf(M, m) });
    if (M.st && 'cur' in M.st) M.st.cur = null;
  }
  return M.finished();
}
export function seed01(G) {
  if (G.h139) { try { if (createH140(JSON.parse(JSON.stringify(G.h139))).finished()) return false; } catch (e) { /* (a save the model cannot read is continued below from a fresh one) */ } }   // rule 67 r2 (ChatGPT): the planning ended is not the Mount built
  const M = from(G.h139, (x) => createH140(x), () => null); const s0 = M.st.s0; s0.intro = 1; M.st.intro = 1;
  for (let i = 0; i < 40 && !M.S0.ready(); i++) { const m = M.next(); if (!m) break; M.pick(m.id); M.done({ stars: 3, out: OUT0[m.k] || {} }); }
  s0.ended = 1; s0.mountSeen = 1;
  const ok = playThrough(M, (M1, m) => {
    const r = (M1.st.where && M1.st.where.region) || null;
    if (m.k === 'choma') return { courses: 3 };
    if (m.k === 'miluy' && r) return { cols: M1.safeOf(r), stable: true };
    if (DOC.has(m.k)) return OUT0[m.k] || {};
    return {};
  }, 600, (m) => !DOC.has(m.k));
  M.st.milestones = ['region1', 'region2', 'region3', 'region4']; M.st.cur = null; s0.cur = null;
  G.h139 = M.st; return ok;
}
const DOC = new Set(['seker', 'gram', 'kamut', 'ishur']);
export function seed02(G) {
  if (G.h146 && G.h146.sgira) return false;
  const M = from(G.h146, (x) => createH146(x), freshH146); M.st.intro = 1;
  const ok = playThrough(M, (M1, m) => (m.k === 'menof' ? { stones: [0, 1, 2].slice(0, m.lv === 3 ? 2 : 3).map((i) => ({ i, dev: 0.5 + i, pts: 40 })) } : m.k === 'zizim' ? { humps: [0, 1, 0, 0, 0, 0] } : {}));
  M.st.ev.due = null; M.st.cur = null; M.st.where = null; G.h146 = M.st; return ok;
}
export function seed03(G) {
  if (G.h145 && G.h145.v === 3 && G.h145.ended) return false;
  const M = from(G.h145 && G.h145.v === 3 ? G.h145 : null, (x) => create3(x, { random: () => 0.5 }), fresh3); M.st.intro = 1;
  const ok = playThrough(M, () => ({}));
  M.st.pend = null; M.st.cur = null; M.st.ended = 1; G.h145 = M.st; return ok;
}
export function seed04(G) {
  if (G.h144 && G.h144.neila) return false;
  const M = from(G.h144, (x) => createH144(x), () => freshH144(144)); M.st.intro = 1;
  const ok = playThrough(M, () => ({}));
  M.st.cur = null; M.st.where = null; G.h144 = M.st; return ok;
}
/** the new stages before `upTo` (1 … 5), each only if its save is not there yet → the list of the stages seeded, with ok */
export function seedNew(G, upTo) {
  const L = [];
  const want = [[1, seed01], [2, seed02], [3, seed03], [4, seed04]];
  for (const [n, f] of want) if (n < upTo) { try { const before = JSON.stringify(G['h' + ({ 1: 139, 2: 146, 3: 145, 4: 144 })[n]] || null); const ok = f(G); if (ok || before !== JSON.stringify(G['h' + ({ 1: 139, 2: 146, 3: 145, 4: 144 })[n]] || null)) L.push([n, !!ok]); } catch (e) { L.push([n, false, e && e.message]); } }
  return L;
}
/** (probes) stages 05–07 finished by their own models, as a real save would have them — for the return-visit robots on a stage page */
export function seedOld(G, list) {
  const out = [];
  for (const [key, create] of list) {
    if (G[key]) { out.push([key, 'kept']); continue; }
    const M = create(null); if (M.st && 'intro' in M.st) M.st.intro = 1;
    for (let i = 0; i < 800 && !M.finished(); i++) { const L = M.open ? M.open() : []; const m0 = (M.mission && M.mission()) || L[0] || (M.next && M.next()); if (!m0) break; if (M.pick) M.pick(m0.id); M.done({ stars: 3, q: 1, pts: 40, out: {} }); }
    if (M.st) M.st.cur = null; G[key] = M.st; out.push([key, M.finished()]);
  }
  return out;
}
