/* ── build 158 ── h158/act-barkai.js — station 9 "ברקאי והטלה" (rules: m-barkai.js).
 *  · ON THE ROOF of the Heichal at night: the camera is the child's eye. RIGHT drags the gaze along the horizon; LEFT up/down = the
 *    looking glass (zoom). Far in the world: the dark hills of the east, Hebron's hill SSE (yaw +28°), the moon low in the west (B),
 *    a shepherds' fire on a hill (B, C), clouds drifting over Hebron (C). The east brightens only while he looks east; when the light
 *    reaches Hebron its hilltop glows gold. "ברקאי!" — a big button; early = the memune sends him to look again.
 *  · THE LAMB before the chamber of the lambs: three lambs side by side, LEFT turns the one in front of him, RIGHT moves the torch over
 *    it: on a spot the lens shows the detail, and beside it the SAME detail of the next lamb (the comparison). A tap on "תמים" under a
 *    lamb picks it. The lamb checked in the chamber yesterday stands apart with its tag.
 *  · THE GOLD CUP: LEFT holds the cup in the ring at the lamb's mouth while it drinks.
 *  · THE THREE BLASTS at the upper gate: RIGHT taps on the memune's sign; three rings of sound spread over the city. */
import { GOVA1 } from '../dmuyot/gova.js';   // ── bamai-3 ──
import { barkaiMen } from './yad158.js';   // ── bamai-3 ──
import { TNUOT } from '../olam/tnu-poal.js';   // ── tzevet-7 ──
import { east, floorAt } from '../olam/tnu-barkai.js';   // ── tzevet-10 ──
import { zmanHold } from '../olam/tnu-zman.js';
import { makeBarkai, BK, BMUM } from './m-barkai.js';
import { act3d, DP } from '../h139/act3d.js';
import { S2, FL, lambMesh, kohenMesh, visitOf, midSave, midGet, finishAct, quiet, lens , pairLens } from './kit158.js';
import { TITLES } from './plan158.js';

const B = S2.barkai, TL = S2.taleh, SH = S2.shaar;
const dirOf = (yaw) => { const a = yaw * Math.PI / 180; return { x: Math.cos(a), z: Math.sin(a) }; };
const SPOTL = { ozen: [0.98, 1.6, 0.36], ein: [1.25, 1.42, 0.22], safa: [1.45, 1.22, 0], regel: [0.6, 0.12, 0.35], zanav: [-1.15, 1.1, 0] };
const ICON = { ozen: '👂', ein: '👁', safa: '👄', regel: '🦶', zanav: '〰' };
export const BARKAI_ACT = {
  icon: '🌄', title: TITLES.barkai,
  walkLine: () => `${TITLES.barkai} · "צאו וראו אם הגיע זמן השחיטה"`,
  stand() { return { x: TL.x + 4, z: TL.z + 4, face: [TL.x, TL.z] }; },
  prepare() {},
  make(m, X) {
    const lv = m.lv | 0 || 1;
    const link = X.M.link ? X.M.link() : {};
    const D = makeBarkai({ lv, n: visitOf(X, 'barkai'), checked: !!link.tlaim });
    { const d = midGet({ X }, 'barkai'); if (d) D.restore(d); }
    let ev = 0, dawnM = null, hebronM = null, moonM = null, fireM = null, clouds = [], lambs = [], cur = 1, tor = null, cupAt = null, waves = [], camPh = '', fov0 = null, memune = null, E = null, men9 = null, look2 = [];
    const H = (() => { const d = dirOf(BK.HEBRON); return { x: B.eye[0] + d.x * B.far, z: B.eye[2] + d.z * B.far }; })();
    const def = {
      build(A) { A.hintY = 52;
        A.model = D; const T = A.T;
        // the east's light: a wide band low over the eastern horizon; Hebron's hilltop; the moon; the shepherds' fire; clouds
        dawnM = new T.Mesh(new T.SphereGeometry(B.far * 1.1, 24, 8, -Math.PI / 2.2, Math.PI / 1.1, Math.PI / 2 - 0.06, 0.2), new T.MeshBasicMaterial({ color: '#2A2A55', side: T.BackSide, transparent: true, opacity: 0.0 }));
        dawnM.position.set(B.eye[0], 0, B.eye[2]); dawnM.rotation.y = 0; A.G.add(dawnM);
        hebronM = new T.Mesh(new T.ConeGeometry(120, 70, 7), new T.MeshBasicMaterial({ color: '#1A1A2A' })); hebronM.position.set(H.x, 30, H.z); A.G.add(hebronM);
        const md = dirOf(BK.MOON); moonM = new T.Mesh(new T.SphereGeometry(22, 16, 10), new T.MeshBasicMaterial({ color: '#F3F0DD' })); moonM.position.set(B.eye[0] + md.x * B.far, 140, B.eye[2] + md.z * B.far); moonM.visible = lv >= 2; A.G.add(moonM);
        const fd = dirOf(BK.FIRE); fireM = new T.Mesh(new T.SphereGeometry(5, 8, 6), new T.MeshBasicMaterial({ color: '#FF9A3A' })); fireM.position.set(B.eye[0] + fd.x * B.far * 0.6, 40, B.eye[2] + fd.z * B.far * 0.6); fireM.visible = lv >= 2; A.G.add(fireM);
        if (lv === 3) for (let i = 0; i < 4; i++) { const c = new T.Mesh(new T.SphereGeometry(90, 10, 6), new T.MeshBasicMaterial({ color: '#3A3A4A', transparent: true, opacity: 0.85 })); c.scale.set(1.6, 0.35, 1); A.G.add(c); clouds.push(c); }
        E = east(T, { eye: B.eye, heb: BK.HEBRON, fire: lv >= 2, fireAt: BK.FIRE, moon: lv >= 2, moonAt: BK.MOON, clouds: lv === 3 });   // (the far ridge, the light behind it)
        if (E) { A.G.add(E.g); for (const m of [dawnM, hebronM, moonM, fireM, ...clouds]) m.visible = false; if (D.phase === 'barkai') zmanHold('night');
          const y = floorAt(T, A.G, B.eye[0] - 0.4, B.eye[1], B.eye[2] + 8); if (y != null) for (const [x, z, f] of [[-0.3, -7.5, 0.1], [-0.2, 8.5, -0.5], [-0.6, 11.5, -0.2]]) { const k = kohenMesh(A); k.position.set(B.eye[0] + x, y, B.eye[2] + z); k.rotation.y = Math.PI / 2 + f; k.visible = D.phase === 'barkai'; look2.push(k); } }
        D.lambs.forEach((q, i) => { const l = lambMesh(A, { old: true }); l.position.set(TL.x - 4 + i * 4 + (q.pre ? 3 : 0), FL, TL.z + (q.pre ? 4 : 0)); l.rotation.y = -Math.PI / 2; lambs.push(l); });
        memune = kohenMesh(A); memune.position.set(SH.x - 3, FL, SH.z + 3); memune.visible = false;
        { const l = new A.T.PointLight('#FFD9A0', 45, 18, 1.6); l.position.set(TL.x, FL + 6, TL.z + 2); A.G.add(l); }   // (the probe: the three lambs were shadows; the chamber's lamp over them)
        if (GOVA1) men9 = barkaiMen(A, { D, eye: B.eye, floor: (x, z) => floorAt(T, A.G, x, B.eye[1], z), lambs, cur: () => cur, SH });   // ── bamai-3 ──
        A.stand = { x: TL.x, z: TL.z };
        quiet(true, { x0: -40, x1: 0, z0: -70, z1: 10 });
        try { fov0 = X.camera.fov; } catch (e) { fov0 = null; }
      },
      cam() { return D.phase === 'barkai' ? { eye: B.eye, aim: aimOf() } : TL.cam; },
      ready(A) { hintFor(A); if (D.phase === 'barkai') X.line('הממונה: "צאו וראו אם הגיע זמן השחיטה"', 2600); },
      claim(f, A) {
        if (D.done) return null;
        if (D.phase === 'barkai') {
          const b = callBtn(A); if (Math.hypot(f.x - b.x, f.y - b.y) < 52) { const r = D.call(); A.snd(r === 'barkai' ? 'fanfare' : 'ui'); return null; }
          f.data = { yaw: D.yaw, zoom: D.zoom }; return f.x < A.W * 0.35 ? 'zoom' : 'look';
        }
        if (D.phase === 'lamb') {
          for (let i = 0; i < lambs.length; i++) { const p = pickBtn(A, i); if (p && Math.hypot(f.x - p.x, f.y - p.y) < 40) { const r = D.pick(i); A.snd(r === 'ok' ? 'chime' : 'ui'); return null; } }
          if (f.x < A.W * 0.3) { f.data = { y0: lambs[cur].rotation.y }; return 'turn'; }
          const i = lambAt(A, f.x, f.y); if (i >= 0 && !D.lambs[i].pre) cur = i; tor = { x: f.x, y: f.y }; return 'torch';
        }
        if (D.phase === 'cup') { cupAt = { x: f.x, y: f.y }; return 'cup'; }
        if (D.phase === 'blast') { const r = D.blast(); if (r === 'blast') { waves.push({ t: 0 }); A.snd('fanfare'); A.buzz(30); } else A.pop(A.W / 2, 220, 'חכו לסימן של הממונה', '#DDE6FF'); return null; }
        return null;
      },
      move(f, A) {
        if (f.role === 'look') D.view(f.data.yaw + (f.x - f.x0) * 0.22 / D.zoom);
        if (f.role === 'zoom') D.view(D.yaw, f.data.zoom + (f.y - f.y0) / (DP.slider / 2));
        if (f.role === 'turn') lambs[cur].rotation.y = f.data.y0 + (f.x - f.x0) / 70;
        if (f.role === 'torch') tor = { x: f.x, y: f.y };
        if (f.role === 'cup') cupAt = { x: f.x, y: f.y };
      },
      up(f, A) { if (f.role === 'torch') tor = null; if (f.role === 'cup') { cupAt = null; D.cup(false); } },
      frame(dt, A) {
        D.tick(dt); if (men9) men9(dt);
        if (D.phase === 'barkai') {
          try { X.track(B.eye, aimOf(), 9); X.camera.fov = 52 / D.zoom; X.camera.updateProjectionMatrix(); } catch (e) { /* */ }
          dawnM.material.opacity = Math.min(0.95, D.dawn * 1.1); dawnM.material.color.setRGB(0.16 + 0.8 * D.dawn, 0.16 + 0.5 * D.dawn, 0.33 + 0.2 * D.dawn);
          hebronM.material.color.setRGB(0.1 + 0.85 * Math.max(0, D.dawn - 0.6) / 0.4, 0.1 + 0.6 * Math.max(0, D.dawn - 0.6) / 0.4, 0.16);
          if (E) { E.set(D.dawn, A.t); if (lv === 3) for (let i = 0; i < 4; i++) { const u = ((D.clock / BK.CLOUD) + i * 0.25) % 1; E.cloud(i, BK.HEBRON - 40 + 80 * u, D.hidden() || Math.abs(u - 0.5) > 0.3); } } else
          if (fireM.visible) fireM.scale.setScalar(1 + 0.3 * Math.sin(A.t * 13));
          if (!E) clouds.forEach((c, i) => { const u = ((D.clock / BK.CLOUD) + i * 0.25) % 1; const d = dirOf(BK.HEBRON - 40 + 80 * u); c.position.set(B.eye[0] + d.x * B.far * 0.85, 70 + i * 6, B.eye[2] + d.z * B.far * 0.85); c.visible = D.hidden() || Math.abs(u - 0.5) > 0.3; });
        } else if (camPh !== D.phase) {
          camPh = D.phase; restoreFov(); if (E) { zmanHold('dawn');   // (27.12: the day stays: with the hold let go the night came back at once)
            E.g.visible = false; for (const k of look2) k.visible = false; }
          if (D.phase === 'blast') { memune.visible = true; X.shot(SH.cam.eye, SH.cam.aim, 1.2); } else X.shot(TL.cam.eye, TL.cam.aim, 1.4);
          hintFor(A);
        }
        if (D.phase === 'lamb' && tor) { const s = spotAt(A, cur, tor); if (s) D.lens(cur, s, sideOf(cur)); }
        if (D.phase === 'cup') { const r = ringAt(A); D.cup(!!cupAt && Math.hypot(cupAt.x - r.x, cupAt.y - r.y) <= 48); }
        if (D.phase === 'blast' && memune) { if (TNUOT) { memune.userData.own7 = !A.joy7; if (!A.joy7) memune.userData.dmutAct = D.sign ? 'signal' : null; } else memune.rotation.z = D.sign ? 0.18 : 0; }
        for (const w of waves) w.t += dt;
        for (; ev < D.events.length; ev++) {
          const e = D.events[ev];
          if (e.k === 'early') A.pop(A.W / 2, 220, e.why === 'moon' ? 'זה אור הלבנה במערב! (יומא כח, ב) — בדקו שוב' : e.why === 'fire' ? 'זו מדורת רועים — בדקו שוב' : e.why === 'cloud' ? 'ענן מסתיר את חברון — חכו לפער' : e.why === 'where' ? 'הביטו אל חברון, וקרבו את המבט' : 'עוד לא האיר — הממונה שולח לבדוק שוב', '#FFC0A0');
          if (e.k === 'lit') { A.snd('chime'); }
          if (e.k === 'barkai') { try { X.perfect('ברקאי!', { x: B.eye[0], y: B.eye[1], z: B.eye[2] }); X.line('"האיר פני כל המזרח עד שבחברון"', 2800); } catch (er) { /* */ } }
          if (e.k === 'magnify') { A.snd('find'); A.buzz(12); }
          if (e.k === 'show') { try { X.line('הממונה עוצר: ' + BMUM[e.mum].name, 2600); } catch (er) { /* */ } }
          if (e.k === 'picked') { const l = lambs[e.i]; try { X.sparks(l.position.x, FL + 2, l.position.z, 16); } catch (er) { /* */ } midSave(A, 'barkai', D.snapshot()); hintFor(A); }
          if (e.k === 'drank') { A.snd('chime'); hintFor(A); }
          if (e.k === 'sign') A.buzz(6);
          if (e.k === 'done') { const r = D.result(); setTimeout(() => finishAct(A, r, r.out, 'השערים נפתחים'), 1400); }
        }
        A.drain(D, () => A.at());
      },
      draw(g, A) {
        if (D.phase === 'barkai') {
          const b = callBtn(A); A.button(b.x, b.y, 50, '🌄', { label: 'ברקאי!', fill: D.dawn >= 1 ? 'rgba(192,138,26,.85)' : 'rgba(30,20,10,.6)' });
          const L = A.left(); A.vslider(L.x, L.y - 150, (D.zoom - 1) / 2, { icon: '🔭', label: 'משקפת' });
          const d7 = dirOf(BK.HEBRON), h = E ? A.scr(B.eye[0] + d7.x * 900, B.eye[1] + 118, B.eye[2] + d7.z * 900) : A.scr(H.x, 80, H.z); if (h.on !== false && D.dawn > 0.6) A.text('חברון', h.x, Math.max(142, h.y - 30), { px: 13, c: '#FFE9A0' });
          A.text(D.dawn < 0.2 ? 'חושך. הביטו מזרחה' : D.dawn < 1 ? 'המזרח מתבהר…' : 'האור הגיע. איפה חברון?', A.W / 2, 106, { px: 15 });
        }
        if (D.phase === 'lamb') {
          for (let i = 0; i < lambs.length; i++) { const p = pickBtn(A, i); if (!p) continue; if (D.lambs[i].pre) A.text('נבדק בלשכה: מום', p.x, p.y, { px: 13, c: '#DDE6FF' }); else A.button(p.x, p.y, 30, '✓', { label: 'תמים', px: 20, line: i === cur ? '#FFD24A' : undefined }); }
          if (tor) { A.disc(tor.x, tor.y, 40, 'rgba(255,220,150,.16)', 'rgba(255,233,160,.9)', 3); const s = spotAt(A, cur, tor); if (s) { const r = D.lens(cur, s, sideOf(cur)); const nb = cur === 0 ? 1 : cur - 1; const r2 = D.lambs[nb] && !D.lambs[nb].pre ? D.lens(nb, s, sideOf(nb)) : null; { const w = worldSpot(cur, s), fq = A.scr(w.x, w.y, w.z); pairLens(A, tor.x, tor.y, ICON[s], !!r.mum, r.mum ? BMUM[r.mum].name : 'השוו: זה מול השכן', !!(r2 && r2.mum), fq); } } }
          A.text(lv === 3 ? 'יש מום שרואים רק מצד אחד: סובבו (שמאל)' : 'מי מהם תמים? השוו פרט מול פרט', A.W / 2, 106, { px: 15 });
        }
        if (D.phase === 'cup') { const r = ringAt(A); A.disc(r.x, r.y, 48, D.cupIn ? 'rgba(255,210,90,.35)' : 'rgba(255,233,160,.1)', '#FFD24A', 3); if (!men9) A.text('🏆', cupAt ? cupAt.x : r.x - 90, cupAt ? cupAt.y : r.y + 60, { px: 34, stroke: false }); A.rr(A.W / 2 - 80, 170, 160, 10, 5, 'rgba(30,20,10,.5)'); A.rr(A.W / 2 - 80, 170, 160 * Math.min(1, D.hold / BK.HOLD), 10, 5, '#FFD24A'); A.text('הטלה שותה רק כשהכוס יציבה', A.W / 2, 106, { px: 15 }); }
        if (D.phase === 'blast') {
          const s = A.scr(memune.position.x, FL + 3.4, memune.position.z); if (D.sign) { A.disc(s.x, s.y, 30 + 6 * Math.sin(A.t * 10), 'rgba(255,210,90,.3)', '#FFD24A', 4); A.text('תקעו!', s.x, s.y - 44, { px: 18, c: '#FFE9A0' }); }
          for (const w of waves) if (w.t < 2) A.disc(A.W / 2, A.H / 2, 40 + w.t * 260, null, `rgba(255,233,160,${Math.max(0, 0.8 - w.t * 0.4)})`, 4);
          A.text(`תקיעות: ${D.blasts} מתוך 3`, A.W / 2, 106, { px: 15 }); const R = A.right(); A.button(R.x, R.y, 44, '📯');
        }
      },
      at() { return D.phase === 'blast' || D.phase === 'end' ? { x: SH.x, y: FL + 3, z: SH.z } : { x: TL.x, y: FL + 2, z: TL.z }; },
      dbg() { return { phase: D.phase, yaw: Math.round(D.yaw), zoom: +D.zoom.toFixed(2), dawn: +D.dawn.toFixed(2), hidden: D.hidden(), picked: D.picked, blasts: D.blasts, pts: D.pts, done: D.done }; },
      dispose() { zmanHold(null); restoreFov(); quiet(false); },
    };
    function restoreFov() { try { if (fov0) { X.camera.fov = fov0; X.camera.updateProjectionMatrix(); } } catch (e) { /* */ } }
    function aimOf() { const d = dirOf(D.yaw); return [B.eye[0] + d.x * 120, B.eye[1] - 14 + (E ? 20 * Math.min(1, (D.zoom - 1) / 0.6) : 0), B.eye[2] + d.z * 120]; }   // (nearer: the gaze rises to the hills)
    function hintFor(A) { A.hint = D.phase === 'barkai' ? 'ימין: הזיזו את המבט לאורך האופק. שמאל: משקפת. קראו "ברקאי" כשהאור מגיע לחברון' : D.phase === 'lamb' ? 'ימין: האבוקה על הטלה. שמאל: לסובב. בחרו את התמים' : D.phase === 'cup' ? 'שמאל: החזיקו את כוס הזהב בטבעת שליד פי הטלה' : D.phase === 'blast' ? 'שלוש תקיעות לפתיחת השערים: הקישו כשהממונה מסמן' : ''; }
    function callBtn(A) { const R = A.right(); return { x: R.x, y: R.y - 10 }; }
    function pickBtn(A, i) { const l = lambs[i]; if (!l) return null; const s = A.scr(l.position.x, FL - 0.4, l.position.z); return { x: Math.max(50, Math.min(A.W - 50, s.x)), y: Math.min(A.H - 52, s.y + 26) }; }
    function lambAt(A, x, y) { let best = -1, bd = 90; lambs.forEach((l, i) => { const s = A.scr(l.position.x, FL + 1, l.position.z), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = i; } }); return best; }
    function worldSpot(i, s) { const l = lambs[i], [lx, ly, lz] = SPOTL[s], a = l.rotation.y; const c = Math.cos(a), si = Math.sin(a); return { x: l.position.x + lx * c + lz * si, y: FL + ly, z: l.position.z - lx * si + lz * c }; }
    function spotAt(A, i, p) { let best = null, bd = 40; for (const s of Object.keys(SPOTL)) { const w = worldSpot(i, s), q = A.scr(w.x, w.y, w.z), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = s; } } return best; }
    function sideOf(i) { const a = lambs[i].rotation.y + Math.PI / 2; return a > 0.6 ? 1 : a < -0.6 ? -1 : 0; }
    function ringAt(A) { const l = lambs[D.picked != null ? D.picked : cur]; const w = worldSpot(D.picked != null ? D.picked : cur, 'safa'); const s = A.scr(w.x, w.y + 0.1 * Math.sin(A.t * 1.6), w.z); void l; return s; }
    const act = act3d(m, X, def);
    act.bot = () => ({ D });
    return act;
  },
};
