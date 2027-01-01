/* ── build 157 ── h157/act-maaracha.js — station 7 "המערכה הגדולה" in the world (rules: m-maaracha.js; detail round 2 §ה; 9.5/9.3).
 * Copies Chillin' by the Fire: logs arranged so air flows; after every log a second of dust shows the air's way through.
 *  · WHAT IS SEEN: the altar's cleared top, east; the pile of logs by the kohen (each wood by its bark: fig smooth grey, walnut
 *    furrowed, oil-tree resin; olive twisted silver and vine thin and winding are פסולים and wobble). Level A: a gold template of two
 *    layers, fading from visit to visit. The base ember (from the deshen) glows when air reaches it, smokes when blocked.
 *  · RIGHT: take a log from the pile and drag it (drawn 72 dp above the thumb) onto the bed: layer 0 first (east–west), then the
 *    bridges across them (layer 1). A log off its supports rolls back. LEFT (from level B): turn the held log (its facing).
 *  · A placed log can be lifted again (tap it) to fix a gap. Level C: the west wind (lit leaves blow from the west): close the windward
 *    gap. THE END: the helper lights it — the fire runs along the logs by their gaps. */
import { logPic } from '../olam/tnu-pic.js';   // ── tzevet-10 ──
import { makeMaaracha, MAR, WOODS } from './m-maaracha.js';
import { act3d, DP } from '../h139/act3d.js';
import { SB, TOP, kohenMesh, visitN, midSave, midGet, finishAct, lift, CAP, quiet } from './kit157.js';
import { TITLES } from './plan157.js';
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-8 ──
import { lumps, coalLook } from '../olam/tnu-props.js';
import { zug } from '../olam/tnu-zug.js';
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-2 ──

const P = SB.maaracha;
// the bed in the world: across = z (x along the screen), along = x (each log of layer 0 lies east–west)
const U = 0.55;   // (amot per log thickness)
const bedZ = (x) => P.z + (x - MAR.BED / 2) * U;
const BARK = { teena: '#9A9690', egoz: '#6B4A2E', shemen: '#8A6A3A', zayit: '#B8BEC4', gefen: '#5A3A2A' };
export const MAARACHA_ACT = {
  icon: '🪵', title: TITLES.maaracha,
  walkLine: () => `${TITLES.maaracha} · עלו לראש המזבח, המערכה במזרח`,
  stand() { const s = P.stand; return { x: s.x, z: s.z, face: [P.x, P.z] }; },
  prepare() {},
  make(m, X) {
    const lv = m.lv | 0 || 1;
    const M = makeMaaracha({ lv, n: visitN(X, m), goodWood: (() => { try { const L = X.M.link ? X.M.link() : null; return !!(L && L.etzim); } catch (e) { return false; } })() });   // ── b158 ── (the wood from לשכת העצים) ── /b158 ──
    { const d = midGet({ X }, 'maaracha'); if (d) M.restore(d); }
    const logs = new Map(); let ember = null, held = null, drag = null, ev = 0, airT = 0, airGaps = [], fire = null, lit = 0, wind = 0;
    const pileXY = (A, i) => ({ x: A.W - 70 - (i % 3) * 70, y: 190 + Math.floor(i / 3) * 62 });
    // ── bamai-2 ── (Tamid 2:3–4: they arranged the great pile. The logs dropped into place by themselves and the men stood by: now two
    //  kohanim hold each log by its two ends; the finger's drag is their walk, and they lay it down together)
    const slots = [];
    /** level 1: the free line of the layer now being laid that is nearest to the hand (a log let go near a line lies on it) */
    const free = () => { const L = M.need()[0] > 0 ? 0 : 1; return slots.filter((s) => s.L === L && !M.layers[L].some((q) => Math.abs(q.x - s.x) < 1)); };
    function slotAt(p) { if (lv > 1) return null; let b = null, bd = 3.4; for (const s of free()) { const d = s.L ? Math.abs(P.x - (s.x - MAR.BED / 2) * U - p.x) : Math.abs(bedZ(s.x) - p.z); if (d < bd) { bd = d; b = s; } } return b; }
    let pr = null, lg = null; const HOMEZ = P.z + 4.4;
    function pairOn(A, k) {
      lg = A.cyl(0.24, MAR.LEN * U, A.mat(BARK.teena, { flatShading: true }), A.G, 9); lg.visible = false;
      for (let i = 0; i < 4; i++) { const s = A.cyl(0.24, MAR.LEN * U, A.mat(BARK[['teena', 'egoz', 'shemen', 'teena'][i]], { flatShading: true }), A.G, 9); s.rotation.z = Math.PI / 2; s.position.set(P.x, TOP + 0.25 + (i > 2 ? 0.42 : 0), HOMEZ + 0.55 + (i % 3) * 0.5 + (i > 2 ? 0.25 : 0)); s.castShadow = true; }
      pr = zug(A, [k, kohenMesh(A)], { len: MAR.LEN * U, top: TOP, wide: 0.5, home: { x: P.x, z: HOMEZ, y: TOP + 0.5, a: 0 } });
    }
    function pairStep(dt, A) {
      let w = null; const p = held && drag ? A.onPlane(drag.x, drag.y, { x: 0, y: TOP + 1.2, z: 0 }) : null;
      if (p) { const x = Math.max(P.x - 3, Math.min(P.x + 3, p.x)); lg.material = A.mat(BARK[held.w], { flatShading: true }); w = { src: lg, x, z: Math.max(P.z - 3, Math.min(HOMEZ, p.z)), y: TOP + 1.75, a: lv > 1 ? M.rot : Math.abs(x - P.x) > MAR.LEN * U * 0.35 && M.layers[0].length >= 2 ? Math.PI / 2 : 0 }; }
      pr.step(dt, w, M.done);
    }
    const def = {
      build(A) { A.hintY = 52;
        A.model = M;
        ember = A.box(0.6, 0.15, 0.6, A.mat('#FF6A1A', { emissive: '#FF4A00', emissiveIntensity: 0.4 }), P.x, TOP + 0.08, P.z); if (TNUOT) { ember.geometry = lumps(A.T, 1.1, 5, 26); ember.scale.set(1, 1, 1); ember.material = coalLook(ember.material.clone()); ember.material.color.set('#241612'); ember.position.y = TOP + 0.02; }
        const k = kohenMesh(A); k.position.set(P.x - 5, TOP, P.z + 5); k.rotation.y = 2.2; if (GOVA1 && TNUOT) pairOn(A, k);
        // the gold template (level A), fading by visit
        if (M.template && M.templateAlpha > 0) for (const [L, xs] of M.template.entries()) for (const x of xs) { const t = A.box(L ? 0.5 : MAR.LEN * U, 0.06, L ? MAR.LEN * U : 0.5, new A.T.MeshBasicMaterial({ color: '#FFD24A', transparent: true, opacity: 0.45 * M.templateAlpha, depthWrite: false })); if (L) t.position.set(P.x - (x - MAR.BED / 2) * U, TOP + 0.62, P.z); else t.position.set(P.x, TOP + 0.05, bedZ(x)); slots.push({ L, x, t }); }
        fire = new A.T.PointLight('#FF8A3A', 0, 30, 1.6); fire.position.set(P.x, TOP + 3, P.z); A.G.add(fire);
        for (const L of [0, 1]) for (const q of M.layers[L]) addLog(A, q, L);
        A.stand = { x: P.x, z: P.z };
        quiet(true, { x0: -60, x1: -10, z0: -25, z1: 30 }, 0);
      },
      cam() { return { eye: P.cam.eye, aim: P.cam.aim }; },
      ready(A) { A.hint = lv === 1 ? 'ימין: גוררים גזר מן הערימה אל קווי הזהב. קודם השכבה התחתונה, אחר כך הגשרים' : lv === 2 ? 'בחרו רק עצים כשרים. שמאל מסובב את הגזר. רווח — לא צפוף ולא רחב' : 'רוח מערבית הלילה: סגרו את המרווח שבצד המערב'; },
      claim(f, A) {
        if (M.done) return null;
        if (held && f.x < A.W * 0.4) { f.data = { r0: M.rot }; return 'turn'; }
        // a log from the pile
        for (let i = 0; i < M.pile.length; i++) { const p = pileXY(A, i); if (Math.hypot(f.x - p.x, f.y - p.y) < 34) { const q = M.pile[i]; M.take(q.id); held = q; drag = { x: f.x, y: f.y - lift(f.y) }; A.snd('tap'); return 'log'; } }
        // a placed log: lifted back into the hand
        for (const [id, mesh] of logs) { const s = A.scr(mesh.position.x, mesh.position.y, mesh.position.z); if (Math.hypot(f.x - s.x, f.y - s.y) < 30) { const q = M.lift(id); if (q) { A.G.remove(mesh); logs.delete(id); held = q; drag = { x: f.x, y: f.y - lift(f.y) }; return 'log'; } } }
        return null;
      },
      move(f, A) { if (f.role === 'log') drag = { x: f.x, y: f.y - lift(f.y) }; if (f.role === 'turn') M.rot = Math.max(-1.6, Math.min(1.6, f.data.r0 + (f.x - f.x0) / 80)); },
      up(f, A) {
        if (f.role !== 'log' || !held) return;
        const p = A.onPlane(f.x, f.y - lift(f.y), { x: 0, y: TOP + 0.3, z: 0 }); drag = null;
        if (!p) { M.held = null; held = null; return; }
        const near = slotAt(p), L = near ? near.L : M.layers[0].length >= MAR.N0 ? 1 : Math.abs(p.x - P.x) > MAR.LEN * U * 0.35 && M.layers[0].length >= 2 ? 1 : 0;
        const x = near ? near.x : L ? MAR.BED / 2 - (p.x - P.x) / U : (p.z - P.z) / U + MAR.BED / 2;
        const e = M.place(L, x); const q = held; held = null;
        if (!e) return;
        if (e.k === 'wobble') { A.pop(f.x, f.y - 90, `${WOODS[q.w].name}: מתנדנד ולא מתייצב — פסול`, '#FFC0A0'); A.snd('crack'); }
        else if (e.k === 'slide') A.pop(f.x, f.y - 90, 'הגזר גלש: סובבו אותו בכיוון הנכון', '#DDE6FF');
        else if (e.k === 'roll') A.pop(f.x, f.y - 90, e.why === 'support' ? 'גשר צריך שני גזרים מתחתיו' : 'אין מקום: הגזר התגלגל', '#DDE6FF');
        else if (e.k === 'full') A.pop(f.x, f.y - 90, 'השכבה מלאה', '#DDE6FF');
      },
      frame(dt, A) {
        airT = Math.max(0, airT - dt); wind += dt;
        if (slots.length) { const F = free(), p = held && drag ? A.onPlane(drag.x, drag.y, { x: 0, y: TOP + 0.3, z: 0 }) : null, on = p && slotAt(p); for (const s of slots) { s.t.visible = F.includes(s); s.t.material.opacity = s === on ? 0.95 : 0.45 * M.templateAlpha * (on ? 0.6 : 1); } } if (pr) pairStep(dt, A);
        for (; ev < M.events.length; ev++) {
          const e = M.events[ev];
          if (e.k === 'settle') { const q = M.layers[e.L].find((r) => r.id === e.id); if (q) { addLog(A, q, e.L); if (pr) pr.land(logs.get(q.id), e.L ? Math.PI / 2 : 0); } A.snd('thud'); try { X.sparks(P.x, TOP + 1, P.z, 4); } catch (er) { /* */ } midSave(A, 'maaracha', M.snapshot()); }
          if (e.k === 'air') { airT = 1.2; airGaps = e.air.gaps; ember.material.emissiveIntensity = e.air.ember === 'glow' ? 1.4 : e.air.ember === 'smoke' ? 0.15 : 0.5; if (e.air.ember === 'smoke') try { X.dust(P.x, TOP + 0.5, P.z, 6, 1); } catch (er) { /* */ } }
          if (e.k === 'built') light(A);
        }
        if (lit > 0) { lit += dt; fire.intensity = Math.min(46, lit * 22); for (const o of M.light().order) { const mesh = logs.get(o.id); if (mesh && lit > o.d + 0.3) mesh.material = A.mat('#FF7A2A', { emissive: '#FF4A00', emissiveIntensity: 0.9 }); } if (lit > 3.2 && !A.finished) { const r = M.result(); finishAct(A, r, r.out, 'המערכה בוערת'); } }
        A.drain(M, () => A.at());
      },
      draw(g, A) {
        // the pile (each wood by its bark), and the held log
        for (let i = 0; i < M.pile.length; i++) { const p = pileXY(A, i), w = M.pile[i].w; if (TNUOT) logPic(A, p.x, p.y, 64, 24, BARK[w]); else A.rr(p.x - 30, p.y - 12, 60, 24, 10, BARK[w], 'rgba(255,240,210,.7)', 2); if (w === 'gefen') A.seg({ x: p.x - 26, y: p.y + 4 }, { x: p.x + 26, y: p.y - 4 }, '#3A2A1A', 2); if (w === 'zayit') A.text('〰', p.x, p.y, { px: 14, stroke: false, c: '#FFFFFF' }); }
        A.text('ערימת הגזרים', A.W - 140, 160, { px: 13 });
        if (drag && held) { const g2 = A.g; g2.save(); g2.translate(drag.x, drag.y); g2.rotate(lv > 1 ? M.rot : 0); if (TNUOT) logPic(A, 0, 0, 104, 34, BARK[held.w]); else A.rr(-46, -12, 92, 24, 10, BARK[held.w], '#FFF6E0', 2); g2.restore(); }
        if (held && lv > 1) { const L = A.left(); A.button(L.x, L.y, 40, '↻', { label: 'סיבוב הגזר' }); }
        // the air: a second of dust through the gaps after each log (steady = right, swirling = choked, broken = wide)
        if (airT > 0) for (const q of airGaps) {
          const z = q.a && M.layers[0].some((r) => r.id === q.a) ? bedZ(q.x) : P.z, x = M.layers[0].some((r) => r.id === q.a) ? P.x : P.x - (q.x - MAR.BED / 2) * U;
          const s = A.scr(x, TOP + 0.4, z), k = 1.2 - airT;
          for (let j = 0; j < 4; j++) { const off = q.kind === 'flow' ? (k * 120 + j * 22) : q.kind === 'choke' ? Math.sin(k * 9 + j) * 14 : Math.min(40, k * 120 + j * 22); A.disc(s.x + (q.kind === 'choke' ? off : 0), s.y - (q.kind === 'choke' ? Math.cos(k * 9 + j) * 10 : off), 3, q.kind === 'flow' ? 'rgba(255,240,200,.85)' : q.kind === 'choke' ? 'rgba(150,150,150,.8)' : 'rgba(255,240,200,.35)'); }
        }
        if (lv === 3) { const t = wind * 60 % (A.W + 80); A.text('🍃', t - 40, 230, { px: 20, stroke: false }); A.text('רוח מערבית', 60, 200, { px: 13 }); }
        const [n0, n1] = M.need(); A.text(n0 > 0 ? `שכבה תחתונה: עוד ${n0}` : n1 > 0 ? `גשרים: עוד ${n1}` : 'המערכה סודרה', A.W / 2, CAP, { px: 15 });
      },
      at() { return { x: P.x, y: TOP + 2, z: P.z }; },
      dispose() { quiet(false); },
      dbg() { return { l0: M.layers[0].map((q) => +q.x.toFixed(2)), l1: M.layers[1].map((q) => +q.x.toFixed(2)), pile: M.pile.map((q) => q.w), air: M.air().share, pts: M.pts, done: M.done, pasul: M.pasul }; },
    };
    function addLog(A, q, L) {
      const m3 = A.cyl(0.24, MAR.LEN * U, A.mat(BARK[q.w], { flatShading: true }), A.G, 7);
      if (L === 0) { m3.rotation.z = Math.PI / 2; m3.position.set(P.x, TOP + 0.26, bedZ(q.x)); }
      else { m3.rotation.x = Math.PI / 2; m3.position.set(P.x - (q.x - MAR.BED / 2) * U, TOP + 0.74, P.z); }
      logs.set(q.id, m3);
    }
    function light(A) { A.hint = ''; try { X.line('עוזר ההר מצית: האש עוברת בגזרים לפי המרווחים', 2600); } catch (e) { /* */ } A.snd('light'); lit = 0.01; void A; }
    const act = act3d(m, X, def);
    act.bot = () => ({ M, pileXY: (i) => pileXY(act.probe(), i) });
    return act;
  },
};
void DP;
