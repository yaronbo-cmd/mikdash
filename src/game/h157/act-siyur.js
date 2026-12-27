/* ── build 157 ── h157/act-siyur.js — station 1 "הסיור באבוקות" in the world at night (rules: m-siyur.js; detail round 2 §ב).
 *  · WHAT IS SEEN: the dark Azarah, the kohen's torch the warm light round him; the camera behind and above him, following (X.track).
 *    The places of the route: a faint stone ring each; a place the light rested on 0.8 s steady gets a small white spark "נבדק".
 *    A finding is a small thing in its place (a vessel on a wrong hook, a swinging ring, a smoking wick, a leaf…); it is seen only in light.
 *  · LEFT (anywhere on the left half): drag up = walk forward along the route, down = back (the farther, the faster).
 *  · RIGHT (anywhere on the right half): the torch's light where the finger is (within the kohen's reach). A short tap = a report
 *    there ("לא שלום"): the second kohen comes and mends it in front of the child. The torch button (bottom right) = a pulse of light:
 *    a finding near it trembles and sounds from its side (stereo by its screen side) and is REVEALED for 1.6 s in a gold glow even
 *    outside the torch's light (rule 67 r1, ChatGPT: Luigi's Mansion). The light near a finding: a tick that climbs as it comes closer.
 *  · LEVEL C: the two groups — left drives the east group, right the west one; both reach the meeting place together.
 *  · THE END (A, B): at the route's end the button "סיימנו: שלום, הכל שלום". */
import { OR } from '../olam/tnu-or.js';
import { findMesh, glowFind } from '../olam/tnu-siyur.js';   // ── tzevet-10 ──
import { TNUOT } from '../dmuyot/tnuot.js';
import { PB } from '../olam/tnu-pb.js';   // ── tzevet-5 ──
import { makeSiyur, SIY, PLACE_NAME } from './m-siyur.js';
import { act3d, DP } from '../h139/act3d.js';
import { SB, FL, kohenMesh, torchMesh, flick, visitN, midSave, midGet, finishAct, tag, CAP, quiet } from './kit157.js';
import { TITLES } from './plan157.js';

const THINGS = { ring: '#C0C6CF', clink: '#9C8A5A', smoke: '#8A8A8A', drip: '#4E9A3A', wood: '#A87A4A', creak: '#6B5A3A', glint: '#DCE6F0' };
/** ── tzevet-10 ── the torch in his raised left hand as he walks: it swayed in the air an amah beside him */
function held(k, t, u) {
  const y = k.rotation.y, c = Math.cos(y), n = Math.sin(y), sd = 0.62, f = 0.72, up = 1.72 + 0.04 * Math.sin(u * 5.5); t.position.set(k.position.x + c * sd + n * f, k.position.y + up, k.position.z - n * sd + c * f); t.rotation.set(0.12 * c, 0, -0.12 * n);
  if (!k.userData.dmutReach) { const L = t.position.clone(); k.userData.dmutReach = () => { L.copy(t.position); L.y += 0.42; return { R: null, L }; }; }
}
export const SIYUR_ACT = {
  icon: '🔥', title: TITLES.siyur,
  walkLine: () => `${TITLES.siyur} · צאו מן הפשפש, האבוקה ביד`,
  stand() { const p = SB.route[0]; return { x: p[0], z: p[1], face: [SB.route[1][0], SB.route[1][1]] }; },
  prepare() {},
  make(m, X) {
    const lv = m.lv | 0 || 1, short = X.M.st.shift && X.M.st.shift.role === 'learn1';
    const M = makeSiyur({ lv, n: visitN(X, m), route: SB.route, routeW: SB.routeW, places: SB.places, short });
    M.restore(midGet({ X }, 'siyur'));
    let kE = null, kW = null, tE = null, tW = null, light = null, second = null, mend = null, ev = 0, endBtn = false;
    let lead = null; const things = new Map(), rings = new Map(), trem = new Map(), checkedT = new Map(), reveal = new Map(); let hotT = 0;
    const y0 = (A, x, z) => { const g = A.ground(x, z); return Number.isFinite(g) ? (PB ? g : Math.max(g, FL - 0.2)) : FL; };
    const def = {
      build(A) { A.hintY = 52;
        A.model = M;
        kE = kohenMesh(A); tE = torchMesh(A, { i: 14, dist: 12 });
        if (lv === 3) { kW = kohenMesh(A); tW = torchMesh(A, { i: 14, dist: 12 }); }
        // the torch's pool of light where the right thumb aims (a soft disc on the floor)
        light = new A.T.Mesh(new A.T.CircleGeometry(SIY.NEAR, 24), new A.T.MeshBasicMaterial({ color: '#FFD79A', transparent: true, opacity: 0, depthWrite: false })); light.rotation.x = -Math.PI / 2; A.G.add(light);
        for (const p of M.places) {
          const r = new A.T.Mesh(new A.T.RingGeometry(1.1, 1.35, 20), new A.T.MeshBasicMaterial({ color: '#E9DCC0', transparent: true, opacity: 0.35, depthWrite: false })); r.rotation.x = -Math.PI / 2; r.position.set(p.x, y0(A, p.x, p.z) + 0.05, p.z); A.G.add(r); rings.set(p.id, r);
        }
        for (const f of M.finds) {
          const real = TNUOT && findMesh(A.T, f); if (real) { A.G.add(real); const up = f.what.includes('עלה') ? (f.at === 'kiyor' ? 2.4 : 0.1) : 0.02; real.position.set(f.x + 0.6, y0(A, f.x, f.z) + up, f.z + 0.4); real.visible = !f.found; things.set(f.i, real); continue; }
          const c = THINGS[f.hint] || '#CCC';
          const th = f.leaf ? A.box(0.5, 0.05, 0.35, A.mat('#4E9A3A', { emissive: '#1A3A10', emissiveIntensity: 0.3 })) : f.hint === 'smoke' ? A.cyl(0.08, 0.5, A.mat('#3A3A3A')) : A.box(0.45, 0.45, 0.45, A.mat(c, { metalness: 0.3, emissive: '#222', emissiveIntensity: 0.2 }));
          th.position.set(f.x + 0.6, y0(A, f.x, f.z) + (f.leaf ? 2.4 : 0.9), f.z + 0.4); th.visible = !f.found; things.set(f.i, th);
        }
        second = kohenMesh(A, { robe: '#E8E2D2' }); second.visible = false;
        A.stand = { x: SB.route[0][0], z: SB.route[0][1] };
        quiet(true, { x0: -175, x1: 10, z0: -80, z1: 80 }, 0.6);
      },
      cam() { const k = M.kohen(); return { eye: [k.x - 9, FL + 12, k.z + 9], aim: [k.x + 3, FL + 1, k.z] }; },
      ready(A) {
        A.hint = lv === 3 ? 'שמאל: הקבוצה המזרחית הולכת. ימין: הקבוצה המערבית. להגיע יחד למקום המפגש' : 'שמאל: גררו למעלה = הולכים. ימין: האבוקה מאירה. עוצרים את האור על כל מקום עד הניצוץ';
        try { X.line(M.finds.length ? 'משהו אחד לא שלום הלילה. מצאו אותו באור' : TITLES.siyur, 4500); } catch (e) { /* */ }
      },
      claim(f, A) {
        if (M.done) return null;
        if (endBtn) { const b = endPos(A); if (Math.hypot(f.x - b.x, f.y - b.y) < 90) return 'end'; }
        if (lv !== 3) { const R = A.right(); if (Math.hypot(f.x - R.x, f.y - R.y) < DP.target) return 'pulse'; }
        if (lv === 3) return f.x < A.W / 2 ? 'walkE' : 'walkW';
        if (ringNear(A, f.x, f.y, 62)) return 'aim';   // (a place's ring under the walk's half: the finger on it is the light)
        return f.x < A.W * 0.42 ? 'walk' : 'aim';
      },
      move(f, A) { if (f.role === 'aim') aim(f, A); },
      up(f, A) {
        if (f.role === 'pulse') { const hit = M.pulse(lv); if (!hit.length && lv < 3) { const w = M.finds.find((q) => !q.found); if (w) lead = { x: w.x, z: w.z, t: 4 }; } A.snd(hit.length ? 'chime' : 'ui'); A.buzz(10); return; }
        if (f.role === 'end') { M.finishRoute(); return; }
        if (f.role === 'aim' || f.role === 'walk') {
          const tap = A.t - f.t0 < 0.3 && Math.hypot(f.x - f.x0, f.y - f.y0) < 14;
          if (tap) { const p = A.onPlane(f.x, f.y, { x: 0, y: FL, z: 0 }); if (p) { M.aimAt(p.x, p.z); const r = M.report(p.x, p.z); if (!r) { A.pop(f.x, f.y - 30, lv >= 2 ? 'כאן הכל שלום (−10)' : 'כאן הכל שלום', '#DDE6FF'); A.snd('ui'); } } }
          else if (f.role === 'aim') M.aimOff();
        }
      },
      frame(dt, A) {
        // the walk: how far the left thumb is pulled up from where it landed
        for (const f of A.F.values()) {
          const k = Math.max(-1, Math.min(1, -(f.y - f.y0) / DP.slider));
          if (f.role === 'walk' || f.role === 'walkE') M.walk(k * SIY.SPEED * dt);
          if (f.role === 'walkW') M.walkW(k * SIY.SPEED * dt);
          if (f.role === 'aim') aim(f, A);
        }
        M.step(dt);
        // the figures
        const k = M.kohen(); kE.position.set(k.x, y0(A, k.x, k.z), k.z); kE.rotation.y = k.yaw;
        if (OR) held(kE, tE, A.t); else tE.position.set(k.x + Math.cos(k.yaw) * 1.1, kE.position.y + 1.2, k.z - Math.sin(k.yaw) * 1.1); flick(tE, A.t);
        if (kW) { const w = M.kohenW(); kW.position.set(w.x, y0(A, w.x, w.z), w.z); kW.rotation.y = w.yaw; if (OR) held(kW, tW, A.t + 2); else tW.position.set(w.x + 0.5, kW.position.y + 1.2, w.z + 0.3); flick(tW, A.t + 1); }
        // the light's pool
        if (M.aim) { light.position.set(M.aim.x, y0(A, M.aim.x, M.aim.z) + 0.07, M.aim.z); light.material.opacity = 0.22 + 0.05 * Math.sin(A.t * 9); } else light.material.opacity = 0;
        // a finding is seen only in light (or near the kohen) and from its side
        for (const f of M.finds) { const th = things.get(f.i); if (!th) continue; const lit = (M.aim && Math.hypot(f.x - M.aim.x, f.z - M.aim.z) < SIY.PULSE + 1) || Math.hypot(f.x - k.x, f.z - k.z) < SIY.NEAR + 3; const rv = reveal.get(f.i) || 0; if (rv > 0) reveal.set(f.i, rv - dt); th.visible = !f.found && M.visible(f) && (!!lit || rv > 0); if (th.isGroup) { if (th.visible) { if (th.userData.tick) th.userData.tick(A.t); glowFind(th, rv > 0); } } else if (th.material && th.material.emissive) { th.material.emissive.set(rv > 0 ? '#FFC040' : '#222'); th.material.emissiveIntensity = rv > 0 ? 0.9 : 0.2; } const tr = trem.get(f.i); if (tr != null && th.visible) { th.rotation.z = Math.sin(A.t * 40) * 0.25 * Math.max(0, tr); trem.set(f.i, tr - dt); } else th.rotation.z = f.hint === 'clink' ? Math.sin(A.t * 3) * 0.15 : 0; }
        // rule 67 r1 (Gemini: Monument Valley / Little Nightmares): the closer the light comes to a thing not in its place, the faster and
        // higher a soft tick climbs, and a light buzz when it is right under the light — the hunt is heard, not only seen
        if (M.aim && !M.done) {
          let d = 99; for (const f of M.finds) if (!f.found && M.visible(f)) d = Math.min(d, Math.hypot(f.x - M.aim.x, f.z - M.aim.z));
          if (d < 7) { hotT -= dt; if (hotT <= 0) { hotT = 0.12 + d * 0.07; try { X.play('xpTick', { n: Math.max(1, Math.min(8, Math.round(8 - d))) }); } catch (e) { /* */ } if (d < 2) A.buzz(4); } }
        }
        for (const p of M.places) { const r = rings.get(p.id); if (!r) continue; r.material.opacity = p.checked ? 0.85 : 0.25 + 0.5 * Math.min(1, p.rest / SIY.REST); r.material.color.set(p.checked ? '#FFFFFF' : '#E9DCC0'); }
        // the second kohen mends a finding in front of the child (3 s), then goes
        if (mend) { mend.t -= dt; second.visible = mend.t > 0; second.position.set(mend.x - 1.2, y0(A, mend.x, mend.z), mend.z - 1); if (mend.t <= 0) mend = null; }
        // the camera follows the kohen (at C: between the two groups)
        // (behind him along the route, and to the court's middle side: the walls of the chambers never stand between)
        let cx = k.x, cz = k.z; if (kW) { const w = M.kohenW(); cx = (k.x + w.x) / 2; cz = (k.z + w.z) / 2; }
        const far = kW ? 1.9 : 1, dx = Math.sin(k.yaw), dz = Math.cos(k.yaw), side = cz < 0 ? 1 : -1;
        if (OR && !kW && cz < -52) { try { X.track([cx - 6.5, FL + 13.5, cz + 6.8], [cx + 1.5, FL + 2, cz - 0.6], 2.2); } catch (e) { /* */ } } else   // (tzevet-10: along the north wall over the hooks' rail; the gate's posts stood before the eye)
        try { X.track([cx - dx * 11 * far, FL + 8 * far, cz - dz * 11 * far + side * 3 * far], [cx + dx * 5, FL + 2.6, cz + dz * 5], 2.2); } catch (e) { /* */ }
        // the model's events
        for (; ev < M.events.length; ev++) {
          const e = M.events[ev];
          if (e.k === 'checked') { const w = M.finds.find((q) => q.at === e.id && !q.found && M.visible(q)); if (w) { reveal.set(w.i, 8); trem.set(w.i, 1.6); A.hint = 'משהו כאן לא שלום! געו בו'; } checkedT.set(e.id, A.t); A.snd('tap'); try { X.sparks(e.x, FL + 1.2, e.z, 6); } catch (er) { /* */ } midSave(A, 'siyur', M.snapshot()); }
          if (e.k === 'tremble') { trem.set(e.i, 1.2); reveal.set(e.i, 1.6); const q = A.scr(e.x, FL + 1, e.z); A.pop(q.x, q.y - 20, q.x < A.W / 2 ? '◀ ♪' : '♪ ▶', '#FFE9A0'); }
          if (e.k === 'found') { mend = { x: e.x, z: e.z, t: 3 }; const q = A.scr(e.x, FL + 2, e.z); A.pop(q.x, q.y, 'לא שלום! ' + e.what, '#FFD24A'); setTimeout(() => { try { X.line('הכהן השני: ' + (e.fix || 'תוקן'), 2500); } catch (er) { /* */ } }, 600); A.buzz(18); midSave(A, 'siyur', M.snapshot()); }
          if (e.k === 'wrong') { A.snd('ui'); }
          if (e.k === 'atEnd') { endBtn = true; A.hint = 'סוף המסלול. אפשר לחזור ולבדוק שוב, או לסיים'; }
          if (e.k === 'arrive') A.hint = e.g === 'E' ? 'המזרחית הגיעה. עכשיו המערבית' : 'המערבית הגיעה. עכשיו המזרחית';
          if (e.k === 'meet' && e.good) { try { X.line('שלום, הכל שלום!', 2500); } catch (er) { /* */ } }
          if (e.k === 'done') {
            const r = M.result();
            try { X.line(e.skipped.length ? `דילגתם על ${e.skipped.map((id) => PLACE_NAME[id]).join(', ')}` : 'שלום, הכל שלום!', 2600); } catch (er) { /* */ }
            finishAct(A, r, r.out, 'שלום, הכל שלום');
          }
        }
        A.drain(M, () => A.at());
      },
      draw(g, A) {
        for (const p of M.places) { const t = checkedT.get(p.id); if (t != null && A.t - t < 1.6) tag(A, p, FL + 3, 'נבדק ✓', '#FFFFFF'); else if (!p.checked && Math.hypot(p.x - M.kohen().x, p.z - M.kohen().z) < 14) tag(A, p, FL + 3, p.name, 'rgba(255,233,160,.8)'); }
        if (lv !== 3) { const R = A.right(); A.button(R.x, R.y, 40, '🔥', { label: 'פעימת אור' }); const L = A.left(); A.vslider(L.x, L.y - 110, 0.5 - Math.max(-0.5, Math.min(0.5, walkK(A) / 2)), { icon: '🚶', label: 'הליכה' }); }
        if (lead) { lead.t -= 0.016; toward(A, lead, 'משם נשמע משהו'); if (lead.t <= 0) lead = null; }
        else if (endBtn && !M.done) { const w = M.places.find((p) => !p.checked) || (() => { const q = M.finds.find((r) => !r.found); return q && M.places.find((p) => p.id === q.at); })(); if (w) toward(A, w, w.name); }
        if (endBtn && !M.done) { const b = endPos(A); A.rr(b.x - 120, b.y - 26, 240, 52, 26, 'rgba(192,138,26,.92)', '#FFF6E0', 3); A.text('סיימנו: שלום, הכל שלום', b.x, b.y + 1, { px: 17 }); }
        const nC = M.places.filter((p) => p.checked).length; A.text(`נבדקו ${nC} מתוך ${M.places.length} מקומות · נמצאו ${M.finds.filter((f) => f.found).length} מתוך ${M.finds.length}`, A.W / 2, CAP, { px: 15 });
      },
      at() { const k = M.kohen(); return { x: k.x, y: FL + 3, z: k.z }; },
      dispose() { quiet(false); },
      dbg() { return { s: +M.s.toFixed(1), len: +M.R.len.toFixed(1), checked: M.places.filter((p) => p.checked).length, of: M.places.length, found: M.finds.filter((f) => f.found).length, finds: M.finds.map((f) => ({ at: f.at, x: f.x, z: f.z, s: +f.s.toFixed(1), vis: f.vis })), pts: M.pts, done: M.done }; },
    };
    /** a ring of a place not yet checked under the finger (px) */
    function ringNear(A, x, y, r) { let b = null, bd = r; for (const p of M.places) { if (p.checked || Math.hypot(p.x - M.kohen().x, p.z - M.kohen().z) > SIY.REACH + SIY.NEAR) continue; const q = A.scr(p.x, y0(A, p.x, p.z), p.z), d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; b = p; } } return b; }
    function aim(f, A) { const r = lv === 1 && ringNear(A, f.x, f.y, 70), p = r || A.onPlane(f.x, f.y - 20, { x: 0, y: FL, z: 0 }); if (p) M.aimAt(p.x, p.z); }   // (level 1: the light sticks to a ring the finger is near, also while the picture moves)
    /** an arrow at the picture's edge to what is still waiting */
    function toward(A, p, s) {
      const q = A.scr(p.x, FL + 1.5, p.z), k = M.kohen(), far = Math.hypot(p.x - k.x, p.z - k.z); if (q.on !== false && far < 16) return;
      const dx = p.x - k.x, dz = p.z - k.z, L = Math.hypot(dx, dz) || 1, o = A.scr(k.x, FL + 1.5, k.z), e = A.scr(k.x + dx / L * 3, FL + 1.5, k.z + dz / L * 3); let ux = e.x - o.x, uy = e.y - o.y; const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n;
      const x = Math.max(170, Math.min(A.W - 170, A.W / 2 + ux * 230)), y = Math.max(150, Math.min(A.H - 60, A.H * 0.6 + uy * 110)), b = 6 * Math.sin(A.t * 5), g = A.g;
      g.save(); g.translate(x + ux * b, y + uy * b); g.rotate(Math.atan2(uy, ux)); g.beginPath(); g.moveTo(26, 0); g.lineTo(-10, -18); g.lineTo(-3, 0); g.lineTo(-10, 18); g.closePath(); g.fillStyle = '#FFD24A'; g.strokeStyle = 'rgba(40,20,4,.8)'; g.lineWidth = 3; g.fill(); g.stroke(); g.restore(); A.text(s, x, y + 34, { px: 14, c: '#FFE9A0' });
    }
    function walkK(A) { for (const f of A.F.values()) if (f.role === 'walk') return Math.max(-1, Math.min(1, -(f.y - f.y0) / DP.slider)); return 0; }
    function endPos(A) { return { x: A.W / 2, y: A.H - 70 }; }
    const act = act3d(m, X, def);
    act.bot = () => ({ M, places: SB.places });
    return act;
  },
};
