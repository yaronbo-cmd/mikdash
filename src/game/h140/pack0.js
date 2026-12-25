/* ── build 140 ── h140/pack0.js — stage 0 "התכנון" (docs/specs/shlav-00-he.md v5) in front of the new stage 01 (h139): ONE pack for the
 * stage director (h109/director.js), its plan the four documents' works (seker1 … ishur3) and stage 01's (bkia1 … miluy3), its save the
 * stage-01 save with stage 0's inside it (G.h139.s0), its world both.
 *  · THE OPENING (§1, 6 s, a tap skips): the Mount as it was from high — the old house in the middle, rock and valleys round it — down to
 *    the yard of the preparations, the empty approvals board; then the first success in 10–15 s: one levelling of the chorobates.
 *  · THE FIRST PASS (§1, 4–6 min): level A of the four documents in the south-west, in the chain's order (§7: each opens the next).
 *  · THE ENDING (§4, §14.3): each document dragged to its slot in the board; the camera over the old house, whole; three pulls of the
 *    plan's tab — it opens over the Mount and the lines the child locked stretch in gold; the full screen "הדרום־מערב מוכן לבנייה!";
 *    the dive to the south-west, where stage 01 opens (its rope between two stakes: h139/pack.js, without its own blueprint film).
 *  · AFTER IT THE WORLD IS OPEN (§1, §2): the documents stay at the yard and the table at their own levels; each region of stage 01 that
 *    opens has its sheet in all four; a region whose four level-A sheets are done turns full gold with a flash; all 16 — "ההר מוכן
 *    לבנייה!", the second full screen.
 *  · THE ACCOUNT IN STAGE 01 (§5, §14.12, §15.6): a missing item in the quantities or a yellow test = one more haul to that region; a
 *    depth off by knots = a hollow in that region's fill (1–3 more wagons, h139/act-miluy.js asks X.M.debtTake); never blocks, never
 *    takes what was built, mended by mending the sheet (§5). */
import { makePack01 } from '../h139/pack.js';
import { createH139, PLAN as PLAN1 } from '../h139/site.js';
import { BOOK } from '../world/grid.js';
import { PLAN0, DOCS, TITLES0, createS0, normS0, REGIONS } from './plan0.js';
import { SEKER_ACT } from './act-seker.js';
import { GRAM_ACT } from './act-gram.js';
import { KAMUT_ACT } from './act-kamut.js';
import { ISHUR_ACT } from './act-ishur.js';
import { initWorld0, frameWorld0, restWorld0, sync0, W0, groundLine, pointOf } from './world0.js';
import { shownGround } from '../h139/act3d.js';
// ── s0v2 ── (23.12: the rebuilt stage 0 — measuring, the plan, readiness — in place of the four documents; ?s0new=0 = as build 174) ── /s0v2 ──
import { V2 } from './plan0.js';
import { MEDIDA_ACT } from '../s0v2/act-medida.js';
import { TOCHNIT_ACT } from '../s0v2/act-tochnit.js';
import { MUCHANUT_ACT } from '../s0v2/act-muchanut.js';
import { allSegs } from '../s0v2/kit.js';
import { SH as SH1 } from '../h139/world3d.js';

export const PLAN = Object.freeze([...PLAN0, ...PLAN1]);
const RN = (r) => (BOOK.s01.site.regions[r] ? BOOK.s01.site.regions[r].name : r);
const E0 = (id) => BOOK.s00.entries.find((e) => e.id === id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const beat = (X, ms) => (X && X.wait ? X.wait(ms / 1000) : sleep(ms));
const near = (X, on) => { try { if (X.view && X.view.closeCam) X.view.closeCam(!!on, 'h140-film'); } catch (e) { /* */ } };
function tapOr(X, ms) {
  return new Promise((res) => {
    let done = false; const f = () => { if (done) return; done = true; removeEventListener('pointerdown', f, true); res(true); };
    setTimeout(() => addEventListener('pointerdown', f, true), 300);
    beat(X, ms).then(() => { if (!done) { done = true; removeEventListener('pointerdown', f, true); res(false); } });
  });
}
/** where a document's sheet is made (BOOK.s00): the survey in its region, the plan at the table, the tablets at their table, the tests at
 *  the rig (the sages' level at the sample wall) */
export function stationOf0(doc, lv, region) {
  if (doc === 'seker') return { region, station: region + ':survey' };
  if (doc === 'gram') return V2 ? { region: 'sw', station: 'sw:p4' } : { region, station: 'table' };
  if (doc === 'kamut') return V2 ? { region: 'sw', station: 'sw:c2' } : { region, station: 'yard:wax' };
  return { region, station: lv === 2 ? 'yard:wall' : 'yard:rig' };
}

/** the one model: stage 01's site (h139/site.js) and stage 0's documents (plan0.js) */
export function createH140(save, mk = createH139) {   // ── ichud ── (build 166: mk = the stage-01 model under stage 0 — h139's, or build 165's v7 createSite165)
  const M1 = mk(save);
  const st = M1.st;
  const old = !st.s0 && (st.intro || (st.done && st.done.length));   // (a save from build 139: its stage 01 goes on, stage 0 behind it)
  st.s0 = normS0(st.s0);
  if (old || globalThis.__H140_SKIP0) { st.s0.intro = 1; st.s0.ended = 1; }
  const s0 = st.s0;
  const S = createS0(s0, { regionOpen: (r) => M1.regionOpen(r) });
  const byId = (id) => PLAN.find((m) => m.id === id) || null;
  const visit0 = (k) => byId(k + S.levelOf(k));
  const open0 = () => {
    if (!s0.intro) return [];
    if (!s0.ended) { const k = DOCS.find((d) => !S.has(d, 'sw', 1)); return k && S.unlocked(k) ? [visit0(k)] : []; }
    return DOCS.filter((d) => S.unlocked(d)).map(visit0);
  };
  const M = Object.assign(Object.create(null), M1, {
    st, S0: S,
    get plan() { return PLAN; },
    isDone: (id) => (byId(id) && byId(id).s0 ? !!s0.plays[id] : M1.isDone(id)),
    stationOf(k) { if (DOCS.includes(k)) { const lv = S.levelOf(k); return stationOf0(k, lv, S.regionFor(k, lv)); } return s0.ended ? M1.stationOf(k) : null; },
    standOf(k) { const s = M.stationOf(k); const e = s && (E0(s.station) || BOOK.s01.site.entries.find((q) => q.id === s.station)); return e ? { x: e.x, z: e.z, region: s.region, station: s.station } : null; },
    mission() { if (s0.cur) return byId(s0.cur); return st.cur ? byId(st.cur) : null; },
    visitOf(k) { return DOCS.includes(k) ? visit0(k) : M1.visitOf(k); },
    canDo(m) { if (!m) return false; if (m.s0) return open0().some((q) => q && q.id === m.id); return !!s0.ended && M1.canDo(m); },
    open() { return [...open0().filter(Boolean), ...(s0.ended ? M1.open() : [])]; },
    next() { return M.open()[0] || null; },
    pick(id) {
      const m = id ? byId(id) : null;
      if (m && m.s0) { if (!M.canDo(m) && !st.link) { s0.cur = null; return null; } s0.cur = m.id; st.cur = null; st.where = M.stationOf(m.k); return M.mission(); }
      s0.cur = null; return M1.pick(id);
    },
    count() { return s0.ended ? M1.count() : [DOCS.filter((d) => S.has(d, 'sw', 1)).length, DOCS.length]; },
    finished() { return !!s0.ended && M1.finished(); },
    done(res = {}) {
      const m = M.mission(); if (!m) return null;
      if (!m.s0) {
        const r = (st.where && st.where.region) || null, pile0 = r && st.regions[r] ? st.regions[r].pile | 0 : 0;
        const out = M1.done(res);
        // the account (§14.12, §15.6): a haul into a region that owes one (a missing item in the tablets, a yellow first stretch) pays it
        if (m.k === 'hovala' && r && st.regions[r] && (st.regions[r].pile | 0) > pile0) {
          const ow = S.owed(r), kind = ow.rounds > 0 ? 'rounds' : ow.tie > 0 ? 'tie' : null;
          if (kind) { st.regions[r].pile--; if (st.regions[r].chainPending > 0) st.regions[r].chainPending--; S.pay(r, kind); st.debtSaid = kind === 'rounds' ? 'הסבב הזה השלים את מה שחסר בכתב הכמויות. עוד סבב, והאבן תחכה בערימה' : 'הבדיקה נשארה בצהוב: האבן הזאת היא אבן הקשירה הנוספת. עוד סבב, והאבן תחכה בערימה'; }
        }
        return out;
      }
      const where = st.where || {}, region = where.region || 'sw', stars = Math.max(0, Math.min(3, res.stars | 0)), out = res.out || {};
      const r = S.finish(m.k, m.lv, region, { q: out.q || (stars >= 3 ? 'exact' : stars >= 2 ? 'partial' : 'exact'), stars, errs: out.errs | 0, extra: out.extra || null });
      // what the sheet leaves in the world (§0: the document and the world change together)
      if (m.k === 'seker' && region !== 'global') { if (out.knots) s0.knots[region] = out.knots; if (out.drain) s0.drain[region] = out.drain; if (!s0.measured) s0.measured = 1; }
      if (m.k === 'gram' && out.lines && region !== 'global') { const L = new Set([...(s0.lines[region] || []), ...out.lines]); s0.lines[region] = [...L]; }
      if (m.k === 'kamut' && out.heaps) for (const [k, v] of Object.entries(out.heaps)) s0.heaps[k] = Math.max(s0.heaps[k] | 0, v | 0);
      if (m.k === 'ishur' && m.lv === 2) s0.carved = 1;
      if (S.allC()) s0.gilded = 1;
      st.last = { id: m.id, region, stars, up: r.up, s0: true, gold: r.gold, mount: r.mount };
      s0.res[m.id] = { stars, q: r.rec.q };
      s0.cur = null; st.cur = null; st.where = null;
      return { up: r.up };
    },
    /** the account for stage 01's acts: take a debt of a kind if it can be paid now (miluy: avail = what the column holds) */
    debtTake(region, kind, avail = Infinity) { if (!s0.ended) return 0; const n = S.owed(region)[kind] | 0; if (!n || avail < n) return 0; S.pay(region, kind, n); return n; },
    owed: (region) => S.owed(region),
    autoTo(want) {
      const off = PLAN.find((m) => want(m)); if (!off) return null;
      st.link = 1;
      if (off.s0) {
        s0.intro = 1;
        // what the document needs from the chain before it (§7): the earlier documents' south-west sheets, seeded exact
        const need = DOCS.slice(0, DOCS.indexOf(off.k));
        for (const d of need) if (!S.has(d, 'sw', 1)) s0.sheets[`${d}:sw:1`] = { q: 'exact', stars: 3, errs: 0, seeded: 1 };
        if (off.k === 'gram' || off.k === 'kamut' || off.k === 'ishur') { if (!s0.lines.sw) s0.lines.sw = []; }
        s0.lv[off.k] = off.lv; s0.cur = off.id; st.cur = null; st.where = stationOf0(off.k, off.lv, off.k === 'kamut' && off.lv === 3 && !V2 ? 'global' : 'sw');
        return M.mission();
      }
      s0.intro = 1; s0.ended = 1; s0.cur = null;
      return M1.autoTo(want);
    },
  });
  return M;
}

let X0 = null, M0 = null;
/** the ending (§4): the slots, the old house, the three pulls, the full screen, the dive */
async function ending(X, M) {
  if (V2) return endingV2(X, M);
  const s0 = M.st.s0, e = E0('yard:board'), by = shownGround(X, e.x, e.z);
  globalThis.__H140_ENDING = true;   // (s0.ended only after the pulls: the director may ask before() again meanwhile — no second film over it)
  near(X, true);
  // 1. the three documents into their slots (a drag, or a tap on each: no way to fail; a long wait goes on by itself)
  X.shot([e.x + 9, by + 7.5, e.z - 4], [e.x, by + 4.2, e.z], 1.0);
  await beat(X, 1100);
  await slotsDrag(X, M);
  // 2. the board: all three there; the camera passes slowly over the old house, whole
  X.line('שלושת המסמכים בלוח. בבית הישן נוגעים רק כשהכול מוכן', 0);
  const H = BOOK.s00.oldhouse, hx = (H.x0 + H.x1) / 2, hy = W0.house ? W0.house.y0 : shownGround(X, hx, 0);
  X.shot([hx + 110, hy + 70, 60], [hx, hy + 30, 0], 1.5); await tapOr(X, 1500);   // (the review of build 140: short, the pulls are the peak)
  // 3. the plan's tab: three pulls, the leaves open over the Mount and the locked lines stretch in gold
  await unfold(X, M);
  s0.ended = 1; X.save();
  // 4. the full screen
  try { X.sparks(-280, shownGround(X, -280, 325) + 6, 325, 40); } catch (er) { /* */ }
  try { await X.perfectScreen('השרטוט נפרש על ההר', 'הדרום־מערב מוכן לבנייה!'); } catch (er) { /* */ }
  try { X.bonus(250, 'h140-ready', 'הדרום־מערב מוכן לבנייה'); } catch (er) { /* */ }
  // 5. the dive to the south-west: stage 01 opens there
  X.line('');
  X.shot([-200, 120, 470], [-280, 0, 330], 2.2); await beat(X, 2300);
  near(X, false);
  globalThis.__H140_UNFOLDED = true;   // (stage 01's own opening goes on without its blueprint film: this was it)
  globalThis.__H140_ENDING = false;
  sync0(X, M);
}
/** ── s0v2 ── the ending of the rebuilt stage 0: no slots and no tab. The camera over the old house, the whole plan in gold on the Mount
 *  (what the child drew), the full screen, and down to the south-west corner where the stakes are in. ── /s0v2 ── */
async function endingV2(X, M) {
  const s0 = M.st.s0;
  globalThis.__H140_ENDING = true;
  near(X, true);
  const T = X.THREE, G = new T.Group(); G.name = 's0v2-ending'; X.props.root.add(G);
  const gold = new T.MeshBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: T.DoubleSide });
  for (const sg of allSegs()) groundLine(X, G, gold, { x: sg[0], z: sg[1] }, { x: sg[2], z: sg[3] }, 7, 0.7);
  const H = BOOK.s00.oldhouse, hx = (H.x0 + H.x1) / 2, hy = W0.house ? W0.house.y0 : shownGround(X, hx, 0);
  X.line(DOCS.includes('kamut') ? 'המדידה, התוכנית והאבנים מוכנות. בבית הישן נוגעים רק כשהכול מוכן' : 'המדידה והתוכנית מוכנות, והעגלות כבר מועמסות. בבית הישן נוגעים רק כשהכול מוכן', 0);   // ── bitul 0–2 ── ── /bitul ──
  X.shot([hx + 150, hy + 120, 140], [hx, hy + 20, 0], 1.6);
  const t0 = performance.now(), fade = () => { const k = Math.min(1, (performance.now() - t0) / 1800); gold.opacity = 0.9 * k; if (k < 1) requestAnimationFrame(fade); }; requestAnimationFrame(fade);
  await tapOr(X, 1800);
  X.shot([20, 760, 820], [-10, 0, 40], 2.0); await tapOr(X, 2400);
  s0.ended = 1; X.save(); globalThis.__H140_SHOW1 = true;
  try { X.sparks(-280, shownGround(X, -280, 380) + 6, 380, 40); } catch (er) { /* */ }
  try { await X.perfectScreen('הכול מוכן', 'הדרום־מערב מוכן לבנייה!'); } catch (er) { /* */ }
  try { X.bonus(250, 'h140-ready', 'הדרום־מערב מוכן לבנייה'); } catch (er) { /* */ }
  X.line('');
  X.shot([-200, 120, 470], [-280, 0, 330], 2.2); await beat(X, 2300);
  near(X, false);
  setTimeout(() => { try { G.parent && G.parent.remove(G); } catch (er) { /* */ } }, 8000);
  globalThis.__H140_UNFOLDED = true;
  globalThis.__H140_ENDING = false;
  sync0(X, M);
}
function slotsDrag(X, M) {
  return new Promise((res) => {
    const s0 = M.st.s0; s0.slots = s0.slots || {};
    const e = E0('yard:board'), by = shownGround(X, e.x, e.z);
    const cv = document.createElement('canvas'); cv.className = 'h109-ui h140-slots'; cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:56;touch-action:none;pointer-events:auto';
    document.body.appendChild(cv); const g = cv.getContext('2d');
    const K = ['seker', 'gram', 'kamut'], ICON = { seker: '📜', gram: '📐', kamut: '🧮' }, SND = { seker: 'rope', gram: 'swoosh', kamut: 'stone' };
    const ang = -Math.PI / 2 + 0.5, ca = Math.cos(ang), sa = Math.sin(ang);
    const slotScr = (i) => { const lx = (i - 1) * 2.3, q = X.view.project(e.x + lx * ca, by + 4.3, e.z - lx * sa); return { x: q.x, y: q.y }; };
    const home = (i) => ({ x: innerWidth / 2 + (i - 1) * 120, y: innerHeight - 78 });
    let drag = null, t = 0, raf = 0, ended = false; const t0 = performance.now();
    X.line('גררו כל מסמך אל החריץ שלו. פסי השעווה עליהם הם האישורים', 0);
    const put = (k) => { if (s0.slots[k]) return; s0.slots[k] = 1; X.save(); try { X.play(SND[k]); } catch (er) { /* */ } try { X.haptic && X.haptic(k === 'kamut' ? [20, 30, 20] : 18); } catch (er) { /* */ } sync0(X, M); if (K.every((q) => s0.slots[q]) && !ended) { ended = true; setTimeout(() => { cancelAnimationFrame(raf); cv.remove(); res(); }, 900); } };
    const draw = () => {
      t = (performance.now() - t0) / 1000; const dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(innerWidth * dpr)) { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      K.forEach((k, i) => {
        if (s0.slots[k]) return;
        const s = slotScr(i); g.beginPath(); g.arc(s.x, s.y, 30 + 5 * Math.sin(t * 6 + i), 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = 'rgba(255,210,74,.9)'; g.stroke();
        const p = drag && drag.k === k ? drag : home(i);
        g.fillStyle = 'rgba(30,20,10,.7)'; g.beginPath(); g.arc(p.x, p.y, 40, 0, Math.PI * 2); g.fill(); g.lineWidth = 3; g.strokeStyle = '#FFE9A0'; g.stroke();
        g.font = '40px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ICON[k], p.x, p.y + 2);
      });
      const nx = K.findIndex((k) => !s0.slots[k]); if (nx >= 0 && !drag) { const h = home(nx); g.font = '34px system-ui'; g.fillText('👆', h.x + 24, h.y + 40 + 6 * Math.sin(t * 5)); }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    cv.addEventListener('pointerdown', (ev) => {
      if (t > 20) { const k = K.find((q) => !s0.slots[q]); if (k) put(k); return; }   // (a long wait: any touch puts the next one in)
      K.forEach((k, i) => { if (s0.slots[k]) return; const h = home(i); if (Math.hypot(ev.clientX - h.x, ev.clientY - h.y) <= 48) drag = { k, i, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY }; });
    });
    cv.addEventListener('pointermove', (ev) => { if (drag) { drag.x = ev.clientX; drag.y = ev.clientY; } });
    const up = (ev) => { if (!drag) return; const d = drag; drag = null; const s = slotScr(d.i); if (Math.hypot(ev.clientX - s.x, ev.clientY - s.y) <= 64 || Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) < 12) put(d.k); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { drag = null; });
    setTimeout(() => { if (!ended) for (const k of K) put(k); }, 60000);   // (never stuck)
  });
}
/** three pulls of the plan's tab: a leaf a pull, the south-west's locked lines in full gold, the other regions' wall lines pale */
function unfold(X, M) {
  return new Promise((res) => {
    const s0 = M.st.s0, T = X.THREE, G = new T.Group(); G.name = 'h140-unfold'; X.props.root.add(G);
    const gold = new T.MeshBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0, depthWrite: false }), pale = new T.MeshBasicMaterial({ color: '#FFE9A0', transparent: true, opacity: 0, depthWrite: false });
    const SW = (s0.lines.sw && s0.lines.sw.length ? s0.lines.sw : ['c1-c2', 'c1-p1', 'c2-p4', 'p1-p2', 'p2-p3', 'p3-p4']);
    const layers = [[], [], []];
    SW.forEach((sg, i) => { const [a, b] = sg.split('-').map((id) => pointOf('sw', id)); if (a && b) layers[i % 2].push(groundLine(X, G, gold, a, b, 4.2, 0.6)); });
    for (const r of REGIONS) if (r !== 'sw') { const a = pointOf(r, 'c1'), b = pointOf(r, 'c2'); layers[2].push(groundLine(X, G, pale, a, b, 3.2, 0.5)); }
    // (round 2 of the review: what the plan lacks is marked now, in red, before it costs in stage 01)
    const ALL = ['c1-c2', 'c1-p1', 'c2-p4', 'p1-p2', 'p2-p3', 'p3-p4'], missing = ALL.filter((sg) => !SW.includes(sg) && !SW.includes(sg.split('-').reverse().join('-')));
    const red = new T.MeshBasicMaterial({ color: '#E0583A', transparent: true, opacity: 0, depthWrite: false });
    for (const sg of missing) { const [a, b] = sg.split('-').map((id) => pointOf('sw', id)); if (a && b) layers[1].push(groundLine(X, G, red, a, b, 3.0, 0.62)); }
    const owed = (M.owed && M.owed('sw')) || {}, OWE = { stakes: 'יתדות', course: 'נדבך', rounds: 'סבב הובלה', carts: 'עגלות', tie: 'אבן קשירה', drainWrong: 'גומה בניקוז' };
    const lacks = Object.entries(OWE).filter(([k]) => (owed[k] | 0) > 0).map(([k, n]) => (owed[k] > 1 ? `${n} ×${owed[k]}` : n));
    // (round 2 of the review: the camera goes with the pulls — close on the south-west, then up, then the whole Mount)
    const EYE = [-150, 250, 560], AIM = [-255, -25, 315], at = (f) => EYE.map((v, i) => AIM[i] + (v - AIM[i]) * f);
    X.shot(at(0.55), AIM, 1.4);
    const cv = document.createElement('canvas'); cv.className = 'h109-ui h140-tab'; cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:56;touch-action:none;pointer-events:auto';
    document.body.appendChild(cv); const g = cv.getContext('2d');
    let pulls = 0, drag = null, raf = 0, t = 0, op = [0, 0, 0], ended = false; const t0 = performance.now();
    X.line('משכו את לשונית הגרמושקה: שלוש משיכות, והיא נפרשת על ההר', 0);
    const pull = () => {
      if (pulls >= 3) return; pulls++;
      try { X.play(pulls === 3 ? 'fanfare' : 'swoosh'); } catch (er) { /* */ } try { X.haptic && X.haptic(pulls === 3 ? [30, 40, 60] : 24); } catch (er) { /* */ }
      try { X.shake(0.15, 0.2); } catch (er) { /* */ }
      try { X.shot(at(pulls === 1 ? 0.75 : pulls === 2 ? 1 : 1.6), AIM, pulls === 3 ? 1.6 : 0.9); } catch (er) { /* */ }
      if (pulls === 2) X.line(lacks.length ? `באדום: מה שחסר בתוכנית (${lacks.join(' · ')}). זה יעלה בשלב 1` : 'בלי חוסרים: התוכנית שלמה!', 0);
      if (pulls === 3) { ended = true; globalThis.__H140_SHOW1 = true; setTimeout(() => { cancelAnimationFrame(raf); cv.remove(); X.line(''); setTimeout(() => { try { G.parent && G.parent.remove(G); } catch (er) { /* */ } sync0(X, M); }, 6000); res(); }, 1400); }
    };
    const tab = () => ({ x: innerWidth / 2, y: innerHeight - 90 });
    const draw = () => {
      t = (performance.now() - t0) / 1000; const dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(innerWidth * dpr)) { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = 0; i < 3; i++) { const want = pulls > i ? 1 : 0; op[i] += (want - op[i]) * 0.06; }
      gold.opacity = Math.min(0.95, Math.max(op[0], op[1] * 0.95)); pale.opacity = op[2] * 0.5; red.opacity = op[1] * (0.55 + 0.3 * Math.sin(t * 5));
      for (let i = 0; i < 2; i++) for (const m of layers[i]) m.visible = op[i] > 0.02;
      if (!ended) {
        const p = tab(), dy = drag ? Math.max(0, Math.min(140, drag.y0 - drag.y)) : 0;
        g.fillStyle = 'rgba(217,199,154,.95)'; g.strokeStyle = '#7A5A3A'; g.lineWidth = 3; g.beginPath(); g.rect(p.x - 48, p.y - 32 - dy, 96, 64); g.fill(); g.stroke();
        g.font = '800 15px Heebo, system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3A2810'; g.fillText(`${pulls} / 3`, p.x, p.y - dy);
        if (!drag) { g.font = '34px system-ui'; g.fillText('👆', p.x + 30, p.y + 30 + 6 * Math.sin(t * 5)); g.font = '28px system-ui'; g.fillText('⬆', p.x, p.y - 56 - 6 * Math.sin(t * 5)); }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    cv.addEventListener('pointerdown', (ev) => { if (t < 1.2 || ended) return; const p = tab(); if (Math.hypot(ev.clientX - p.x, ev.clientY - p.y) <= 80 || t > 20) drag = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY }; });
    cv.addEventListener('pointermove', (ev) => { if (drag) { drag.x = ev.clientX; drag.y = ev.clientY; if (drag.y0 - drag.y >= 120) { drag = null; pull(); } } });
    cv.addEventListener('pointerup', () => { if (drag && Math.hypot(drag.x - drag.x0, drag.y - drag.y0) < 12) pull(); drag = null; });   // (a tap counts too)
    setTimeout(() => { while (!ended && pulls < 3) pull(); }, 60000);
  });
}

export function makePack00(env = {}, base = makePack01) {   // ── ichud ── (build 166: base = the stage-01 pack stage 0 stands in front of — build 165's v7 in the one version)
  const P1 = base(env);
  const P = {
    ...P1,
    id: 'har', key: 'h139', icon: '📜',
    get name() { return M0 && M0.st && M0.st.s0 && !M0.st.s0.ended ? 'התכנון' : 'אתר הר הבית'; },
    PLAN,
    ACTS: {
      ...P1.ACTS, seker: V2 ? MEDIDA_ACT : SEKER_ACT, gram: V2 ? TOCHNIT_ACT : GRAM_ACT, kamut: V2 ? MUCHANUT_ACT : KAMUT_ACT, ishur: ISHUR_ACT,
      __init(X) { P1.ACTS.__init(X); initWorld0(X); },
      __sh: P1.ACTS.__sh,
      __frame(dt, X) { P1.ACTS.__frame(dt, X); frameWorld0(dt, X); try { if (SH1.g) SH1.g.visible = !(M0 && M0.st && M0.st.s0 && !M0.st.s0.ended) || !!globalThis.__H140_SHOW1; } catch (e) { /* */ } },   // (stage 01's blueprint and stations are not on the Mount before the plan is drawn: they appear with the ending's third pull)
    },
    create: (save) => { M0 = createH140(save, P1.create); return M0; },   // ── ichud ── (P1.create: h139's model or v7's)
    count: (M) => M.count(),
    sync(M, S0, instant, X) {
      M0 = M; if (X) X0 = X;
      if (X) { try { sync0(X, M); } catch (e) { /* */ } }
      if (M.st.s0 && M.st.s0.ended) P1.sync(M, S0, instant, X);
      if (X && M.st.debtSaid && !(X.acting && X.acting())) { X.line(M.st.debtSaid, 4200); M.st.debtSaid = null; }
    },
    unitEnd(m, M) {
      if (!m || !m.s0) return P1.unitEnd(m, M);
      const L = M.st.last || {};
      if (L.mount) return { title: 'ההר מוכן לבנייה!', sub: V2 ? (DOCS.includes('kamut') ? 'המדידה, התוכנית והאבנים, בכל ארבעת האזורים' : 'המדידה והתוכנית, בכל ארבעת האזורים') : 'ארבעת המסמכים, בכל ארבעת האזורים', bonus: 'ההר מוכן לבנייה' };
      if (L.gold && L.gold.length && M.st.s0.ended) return { title: `${RN(L.gold[0])}: מוכן לבנייה`, sub: V2 ? 'כל הפעולות של האזור מוכנות' : 'ארבעת המסמכים של האזור. הקווים שלו בזהב מלא', bonus: `גיליון ${RN(L.gold[0])}` };
      return null;
    },
    pullView(m, M) {
      if (m && m.s0) { const e = E0('yard'); return m.k === 'seker' || m.k === 'gram' ? null : [[e.x + 40, shownGround(X0 || { ground: () => 0 }, e.x, e.z) + 30, e.z + 30], [e.x, shownGround(X0 || { ground: () => 0 }, e.x, e.z), e.z]]; }
      return P1.pullView(m, M);
    },
    workSeed(M, id) { if (PLAN0.some((m) => m.id === id)) return; P1.workSeed(M, id); },
    before(m, X, M) {
      M0 = M; X0 = X;
      const s0 = M.st.s0;
      if (m) return null;
      if (!s0.intro) return opening0(X, M);
      if (globalThis.__H140_ENDING) return null;
      if (!s0.ended && M.S0.ready()) return (async () => { await ending(X, M); const p = P1.before(null, X, M); if (p && p.then) await p; })();
      if (!s0.ended) return null;
      return P1.before(null, X, M);
    },
    rest(X, M) { P1.rest(X, M); restWorld0(X, M); },
  };
  return P;
}
/** the opening (§1): the Mount as it was, the old house in its middle, down to the yard; then the first station (the first success) */
function opening0(X, M) {
  return (async () => {
    const s0 = M.st.s0; s0.intro = 1; X.save();
    try { initWorld0(X); } catch (e) { /* */ }
    if (!globalThis.__NO_OPENING || globalThis.__H140_OPEN) {
      near(X, true);
      const H = BOOK.s00.oldhouse, hx = (H.x0 + H.x1) / 2;
      X.line('ההר כפי שהיה: הבית הישן באמצע, וסביבו סלע ועמקים. לפני שנוגעים בסלע, מתכננים', 0);
      X.shot([180, 520, 520], [hx, 0, 60], 0.01);
      X.shot([60, 260, 300], [hx, 20, 0], 3.0);
      const skipped = await tapOr(X, 3000);
      if (!skipped && !V2) { const y = E0('yard'); X.line('בחצר ההכנות מחכה לוח האישורים, וחריציו ריקים', 0); X.shot([y.x + 30, 40, y.z + 34], [y.x, 0, y.z], 2.4); await tapOr(X, 2600); }
      X.line(''); near(X, false);
    }
    // the first success: the first survey station of the south-west (the act starts as he stands there)
    const v = M.visitOf('seker'); if (v) M.pick(v.id);
    try { const sp = (V2 ? MEDIDA_ACT : SEKER_ACT).stand(v, X); X.hero.setPos(sp.x - 6, sp.z, Math.atan2(6, 0)); } catch (e) { /* */ }
    X.save();
  })();
}
void TITLES0;
