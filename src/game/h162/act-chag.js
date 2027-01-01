/* ── build 162 ── h162/act-chag.js — the festivals' four in the world (rules: m-chag.js).
 *  · י שלוש כתות: the row of kohanim across the screen; the kohen on the RIGHT holds out a full bazich (no base: it sways): TAP it
 *    (right thumb); SWIPE it left toward the altar (kat 2: up = the silver row, down = the gold row); the empty comes back on the left:
 *    TAP it (left thumb) to give it back — only after you took the next full one. Kat 3: drag toward the yesod and let go = the throw.
 *    C: the gate (shut, then the blasts).
 *  · יא העומר: the field at night; "שאלו" (the right thumb) — the crowd roars "הן!"; swipe down three times = the sickle. B: HOLD to
 *    turn the tube over the fire, the grains' colour is the measure; "הורידו מן האש"; circle the millstone. C: the tower of sieves —
 *    what the flour does on the sieve says the motion: TAP the rim (lumps), CIRCLE (stuck at the edge), SHAKE sideways (flowing). Then
 *    the tenufah (out, back, up, down).
 *  · יב שני הספלים: part 1 — LEFT drags up = walk, RIGHT drags sideways against the flask's sway; part 2 — LEFT pours water, RIGHT pours
 *    wine (drag up = more); the thumbs' height on the screen = the hands' height ("הגבה ידך").
 *  · יג הפך: the overturned oil chamber — tap a jug to lift it (the wax shows), tap again for the lens (the seal), "זה הפך". Then drag oil
 *    from the jug to each of the menorah's seven lamps. Then drag the defiled stones to the chamber's door, rub a finger over
 *    each new stone (a flaw buzzes), and drag the whole ones onto the course. */
import { wrapPalms } from '../dmuyot/yadayim.js';
import { GOVA1 } from '../dmuyot/gova.js'; import { sefalimMan, SEFCAM, pachMan, PACHCAM, pachLamps } from './yad162.js';   // ── bamai-2, bamai-3 ──
import { torchMesh, onStand } from '../h157/kit157.js';
import * as THREE from 'three';
import { BOOK } from '../world/grid.js';
import { TNUOT } from '../dmuyot/tnuot.js';   // ── tzevet-9 ──
import { loadKli } from '../dmuyot/kelim.js';
import { OR as OR10 } from '../olam/tnu-or.js';   // ── tzevet-10 ──
import { roast, mill, sieve, earGeo } from '../olam/tnu-omer.js';   // ── tzevet-10 ──
import { bowl } from '../olam/tnu-pic.js'; import { shelves, jugPic, waxPic, rockPic, altarStack, doorPic } from '../olam/tnu-pach.js';   // ── tzevet-7 ──
import { trumpet7 } from './act-shabbat.js';
import { nagan, ish, seder } from '../olam/leviim/nagan.js';   // ── leviim ──
import { ALTAR } from '../olam/simanim.js';   // ── tzevet-4 ──
import { makeKitot, makeOmer, makeSefalim, makePach, CALLS, sieveState } from './m-chag.js';
import { person, hands, hen, hallel, splash } from './voice162.js';
import { guide, lost, stationAct, S6, FL, kohenMesh, bigBtn, hitBtn, inRect, bazich, flame, dirOf, clamp, feed162 } from './kit162.js';

const KI = S6.kitot, SF = GOVA1 ? { ...S6.sefalim, cups: { ...S6.sefalim.cups, z: 10.9 } } : S6.sefalim, PC = S6.pach;

/** ── tzevet-9 ── a bowl of the blood, true size: our own mizrak, silver or gold, full or empty */
function bowl3(A) {
  const g = new THREE.Group(), red = new THREE.Mesh(new THREE.CircleGeometry(0.36, 16).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#7A0C10', roughness: 0.25 })), M = []; red.position.y = 0.36; g.add(red); g.visible = false; A.G.add(g);
  loadKli('42-mizrak-v3').then((src) => { const o = src.clone(true); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), s = 0.82 / Math.max(0.01, b.max.x - b.min.x); o.scale.setScalar(s); o.position.y = -b.min.y * s; red.position.y = (b.max.y - b.min.y) * s * 0.86; o.traverse((q) => { if (q.isMesh) { q.material = q.material.clone(); M.push(q.material); } }); g.add(o); }).catch(() => {});
  return { g, set(p, silver, full) { g.visible = !!p; if (!p) return; g.position.copy(p); g.position.y -= 0.18; red.visible = full; if (g.userData.s9 === silver && g.userData.n9 === M.length) return; g.userData.s9 = silver; g.userData.n9 = M.length; for (const m of M) { m.map = null; m.color.set(silver ? '#DDE4EE' : '#F0B820'); m.metalness = 0.45; m.roughness = 0.34; if (m.emissive) { m.emissive.set(silver ? '#7C8AA2' : '#8A5A00'); m.emissiveIntensity = 0.55; m.emissiveMap = null; } m.needsUpdate = true; } } /* (bodkim 18: both looked copper in the evening light, and the children sorted by guess) */ };
}
/** the living row: five kohanim on the court's floor under the places the picture had, and three bowls that go from hand to hand */
function row3(A, D, S, y) {
  if (!S.r3) {
    if (!A.landed) return true; S.r3 = { m: [], b: [bowl3(A), bowl3(A), bowl3(A)], t: [] };
    for (let i = 0; i < 5; i++) { const p = A.onPlane(A.W * (0.1 + i * 0.2), y + 110, { x: 0, y: FL, z: 0 }), k = S.row[i]; if (!p || !k) { S.r3 = null; return false; } k.position.set(p.x, FL, p.z); const R = new THREE.Vector3(), L = new THREE.Vector3(), H3 = {}; S.r3.t[i] = null; k.userData.dmutReach = () => { const q = S.r3 && S.r3.t[i]; if (!q) return null; const v = k.position, dx = q.x - v.x, dz = q.z - v.z, l = Math.hypot(dx, dz) || 1; R.set(q.x - dz / l * 0.42, q.y, q.z + dx / l * 0.42); L.set(q.x + dz / l * 0.42, q.y, q.z - dx / l * 0.42); R.y += 0.12; L.y += 0.12; H3.R = R; H3.L = L; return wrapPalms(H3, 0.3); }; S.r3.m.push(k); }
  }
  const { m, b, t } = S.r3, f = A.has('pass'), pass = S.passT != null && A.t - S.passT < 1.1, back = S.retT != null && A.t - S.retT < 0.9, cam = A.X.camera.position;
  const hand = (i, j, k = 0.5) => { const a = m[i].position, c = m[j].position; return new THREE.Vector3(a.x + (c.x - a.x) * k * 0.55, FL + 1.9 + 0.05 * Math.sin(A.t * 2 + i), a.z + (c.z - a.z) * k * 0.55); }, front = (i) => { const a = m[i].position, dx = cam.x - a.x, dz = cam.z - a.z, l = Math.hypot(dx, dz) || 1; return new THREE.Vector3(a.x + dx / l * 0.75, FL + 1.8, a.z + dz / l * 0.75); };
  t.fill(null); let face = [1, 2, 3, 4, 3];
  b[0].set(null); b[1].set(null); b[2].set(null);
  if (D.offered && !D.full) { const p = hand(4, 3, 0.55); t[4] = p; face[4] = 2; b[0].set(p, D.color() === 'silver', true); }
  if (D.full) { const u = f ? clamp((f.x0 - f.x) / (A.W * 0.2), 0, 1) : 0, p = front(2).lerp(hand(1, 2, 0.6), u); t[2] = p; if (u > 0.5) t[1] = p; face[2] = u > 0.1 ? 1 : 3; b[1].set(p, D.full === 'silver', true); }
  if (D.empty) { const p = hand(0, 1, 0.6); t[0] = p; b[2].set(p, true, false); }
  /* (bodkim 18: the full bowl goes through every man's hands to the altar's side, and the empty one comes back the same way) */
  if (pass) { const u = (A.t - S.passT) / 1.1, w = u < 0.5 ? u * 2 : u * 2 - 1, p = u < 0.5 ? front(2).lerp(hand(1, 2, 0.6), w) : hand(1, 2, 0.6).lerp(hand(0, 1, 0.5), w); if (u < 0.5) t[2] = t[1] = p; else t[1] = t[0] = p; face[u < 0.5 ? 2 : 1] = u < 0.5 ? 1 : 0; b[2].set(p, S.passC === 'silver', true); }
  else if (back) { const u = (A.t - S.retT) / 0.9, i = Math.min(3, Math.floor(u * 4)), p = hand(i, i + 1, 0.4).lerp(hand(i + 1, i, 0.4), u * 4 - i); t[i] = t[i + 1] = p; b[2].set(p, true, false); }
  if (GOVA1) for (let i = 0; i < 5; i++) if (!t[i]) t[i] = hand(i, face[i], 0.42).add(new THREE.Vector3(0, -0.45 + 0.08 * Math.sin(A.t * (1.1 + 0.13 * i) + i * 2), 0));   /* (whoever waits holds his hands ready toward the next man; hanging arms made the row look asleep) */
  m.forEach((k, i) => { const q = m[face[i]].position, yaw = Math.atan2(q.x - k.position.x, q.z - k.position.z); let e = yaw - k.rotation.y; e = Math.atan2(Math.sin(e), Math.cos(e)); k.rotation.y += e * 0.12; });
  return true;
}

/* ───────── י שלוש כתות ───────── */
export const KITOT_ACT = stationAct({
  k: 'kitot', walk: 'העזרה · ערב פסח',
  stand: { x: KI.rows[0].x, z: KI.rows[0].z1 }, quiet: { x0: -50, x1: -26, z0: -34, z1: -16 },
  model: (lv, n) => makeKitot({ lv, n }),
  place: () => ({ x: KI.yesod.x, y: FL + 2, z: KI.yesod.z }),
  cam: () => (TNUOT ? KI.near : KI.cam),
  build(A, D, S) { S.row = (TNUOT ? [0, 1, 2, 3, 4] : [0, 1, 2, 3]).map((i) => { const k = kohenMesh(A); k.position.set(KI.rows[0].x, FL, KI.rows[0].z0 + i * 3); return k; }); },
  claim(f, A, D, S) {
    if (D.phase === 'gate') { if (hitBtn(f, S.g)) { const r = D.gate(); A.snd(r === 'shut' ? 'thud' : 'fanfare'); } return null; }
    if (D.phase === 'throw') return 'aim';
    if (f.x > A.W * 0.6 && D.offered && !D.full) { D.take(A.t); A.snd('pop'); return null; }
    if (f.x > A.W * 0.35 && D.full) return 'pass';
    if (f.x < A.W * 0.35 && D.empty) { const r = D.giveBack(); A.snd(r === 'ok' ? 'ui' : 'thud'); return null; }
    return null;
  },
  up(f, A, D) {
    if (f.role === 'pass') { const dx = f.x - f.x0, dy = f.y - f.y0; if (dx < -60) { const row = D.kat.rows === 2 ? (dy < 0 ? 'silver' : 'gold') : null; const r = D.pass(row); A.snd(r === 'ok' || r === 'kat' || r === 'gate' ? 'pop' : 'thud'); } }
    if (f.role === 'aim') { const aim = (f.x - A.W / 2) / (A.W * 0.3); if (f.y0 - f.y > 60) { const r = D.throwAt(aim, A.t); A.snd(r === 'miss' ? 'ui' : 'splash'); } }
  },
  on: {
    fullFirst(e, A) { A.buzz(25); A.pop(A.W / 2, A.H - 84, 'הכהן שלידך עומד עם בזיך מלא: מקבלים את המלא, ואז מחזירים את הריקן', '#FFC0A0'); },
    mix(e, A) { A.buzz(25); A.pop(A.W / 2, A.H - 40, `שורה שכולה ${e.want === 'gold' ? 'זהב' : 'כסף'}: לא מערבים`, '#FFC0A0'); },
    passed(e, A, D, S) { S.passT = A.t; S.passC = e.color; }, returned(e, A, D, S) { S.retT = A.t; A.buzz(8); },
    voices(e, A, D, S, X) { hallel(X, e.n); },   /* r1: the Hallel's note belongs to the kohen's pass: each bazich passed sings one more */
    miss(e, A) { A.pop(A.W / 2, A.H - 84, 'כנגד היסוד: זריקה אחת', '#FFE9C0'); },
    kat(e, A) { A.pop(A.W / 2, A.H - 54, ['', 'כת שנייה: שתי שורות, כסף וזהב', 'כת שלישית: אתם הקרוב אצל המזבח'][e.ki] || ''); },
    gate(e, A) { A.pop(A.W / 2, A.H - 84, 'הכת יוצאת. נעלו את דלתות העזרה'); },
    tekiot(e, A) { A.snd('fanfare'); A.buzz([30, 20, 10, 10, 10, 20, 30]); },   // (תקעו, הריעו ותקעו: heard and felt, no words over the next kat's)
    hallelFull(e, A, D, S, X) { A.snd('fanfare'); try { X.sparks(KI.yesod.x, FL + 2, KI.yesod.z, 30); } catch (er) { /* */ } },
  },
  snapAt: ['katDone'],
  hint(D) { if (D.phase === 'gate') return D.gateShut ? 'הקישו: תקיעה, תרועה, תקיעה' : 'נעלו את השער'; if (D.phase === 'throw') return 'גררו למעלה אל היסוד ושחררו: זריקה אחת'; return D.full && D.empty ? 'הקישו משמאל: החזירו את הריקן. ואז העבירו את המלא' : D.full ? (D.kat.rows === 2 ? 'החליקו שמאלה: כסף — למעלה, זהב — למטה' : 'החליקו שמאלה, אל המזבח') : D.empty && !D.offered ? 'הקישו משמאל: החזירו את הריקן' : 'הקישו מימין: קבלו את המלא'; },
  law: 'מקבל את המלא ומחזיר את הריקן (פסחים ה, ו)', lawFor: 8,
  draw(A, D, S) {
    const y = A.H / 2 + 20;
    for (let v = 0; v < D.voices; v++) A.text('♪', 60 + v * 22, 110 + 4 * Math.sin(A.t * 4 + v), { px: 18, c: '#E0D4FF' });
    if (D.phase === 'gate') { A.rr(A.W / 2 - 80, y - 90, 160, 180, 10, D.gateShut ? '#6A4A2A' : 'rgba(106,74,42,.4)', '#E9C46A', 4); S.g = bigBtn(A, A.right().x, A.right().y, D.gateShut ? '📯' : '🚪', D.gateShut ? 'תקעו' : 'נעלו'); return; }
    if (D.phase === 'throw') { A.rr(A.W / 2 - 160, 120, 320, 40, 8, 'rgba(150,140,120,.9)', '#E9C46A', 3); A.text('היסוד', A.W / 2, 140, { px: 15 }); const col = D.color(); bazich(A, A.W / 2, A.H - 130, 26, { silver: col === 'silver', blood: true }); const f = A.has('aim'); if (f) A.seg({ x: A.W / 2, y: A.H - 130 }, f, 'rgba(160,20,20,.6)', 4); return; }
    A.text(`${ALTAR} המזבח`, 60, y - 80, { px: 16 });
    if (lost(A, D)) { if (D.full && D.empty) guide(A, { x: A.W * 0.2 + 30, y: y + 40 }, { x: A.W * 0.2, y: y - 6 }); else if (D.full) guide(A, { x: A.W * 0.52, y: y + 20 }, { x: A.W * 0.32, y: y + 20 }); else if (D.offered) guide(A, { x: A.W * 0.8 - 30, y: y + 40 }, { x: A.W * 0.8, y: y - 6 }); else if (D.empty) guide(A, { x: A.W * 0.2 + 30, y: y + 40 }, { x: A.W * 0.2, y: y - 6 }); }
    const sway = Math.sin(A.t * 3) * 6, fp = A.has('pass'), pass = S.passT != null && A.t - S.passT < 0.5;
    /* r1: the row is people: the right one holds the full bazich out to you, you (the middle) take and pass it, the left one reaches back
       for the empty; after a pass the next kohen leftward swings his arms on */
    const r3 = TNUOT && row3(A, D, S, y);
    if (!r3) for (let i = 0; i < 5; i++) {
      const px = A.W * 0.1 + i * A.W * 0.2, py = y + 110; let arms = 'down';
      if (i === 4 && D.offered && !D.full) arms = { x: A.W * 0.8 + sway, y: y - 6 };
      else if (i === 2 && (D.full || fp)) arms = { x: (fp ? fp.x : A.W / 2) + sway, y: (fp ? fp.y : y - 20) + 12 };
      else if (i === 0 && D.empty) arms = { x: A.W * 0.2 - sway, y: y - 6 };
      else if ((i === 1 || i === 0) && pass) arms = 'out';
      person(A, px, py, 1.5, { arms, ph: i, bob: i === 2 });
    }
    if (r3) { if (D.kat.rows === 2 && D.full) { A.text('כסף ↖', A.W * 0.36, y - 50, { px: 16, c: '#E6ECF6' }); A.text('זהב ↙', A.W * 0.36, y + 60, { px: 16, c: '#FFD070' }); } return; }
    if (D.offered && !D.full) { const c = D.color(); bazich(A, A.W * 0.8 + sway, y - 20, 22, { silver: c === 'silver', blood: true }); }
    const f = A.has('pass'); if (D.full) { const p = f || { x: A.W / 2, y: y - 20 }; bazich(A, p.x + sway, p.y, 24, { silver: D.full === 'silver', blood: true }); }
    if (D.empty) bazich(A, A.W * 0.2 - sway, y - 20, 20, { silver: true, empty: true });
    if (D.kat.rows === 2) { A.rr(A.W * 0.3, y - 78, A.W * 0.34, 12, 6, 'rgba(220,226,236,.55)'); A.rr(A.W * 0.3, y + 82, A.W * 0.34, 12, 6, 'rgba(255,214,90,.55)'); }   // (the silver row above, the gold row below: the rows themselves)
  },
});

/** ── tzevet-9 ── THE FIELD OF THE OMER (Menachot 10:3): the barley in the Kidron valley at night, the townspeople in a half ring with torches,
 *  the reaper with his sickle and his basket. It was a look at the dark city from the sky, and little pictures along the screen's edge. */
const OF7 = [346, 66];
function field3(A) {
  const [cx, cz] = OF7, gy = (x, z) => { let y = 0; try { y = A.ground(x, z); } catch (e) { /* */ } return Number.isFinite(y) ? y : 0; }, W = { m: [], cut: [] };
  const geo = new THREE.CylinderGeometry(OR10 ? 0.018 : 0.03, OR10 ? 0.028 : 0.045, 2, 4).translate(0, 1, 0), ear = OR10 ? earGeo(THREE) : new THREE.ConeGeometry(0.11, 0.5, 5).translate(0, 2.15, 0), N = 900, sm = new THREE.MeshStandardMaterial({ color: '#C9A94E', roughness: 1 }), em = new THREE.MeshStandardMaterial({ color: '#E3C468', roughness: 1 });
  const a = new THREE.InstancedMesh(geo, sm, N), b = new THREE.InstancedMesh(ear, em, N), o = new THREE.Object3D(); W.o = [];
  for (let i = 0; i < N; i++) { const r = (i * 0.6180339) % 1, q = (i * 0.7548777) % 1, x = cx - 9 + r * 18, z = cz - 12 + q * 13.5; o.position.set(x, gy(x, z), z); o.rotation.set(0.1 * Math.sin(i * 3.7), i, 0.12 * Math.cos(i * 2.1)); o.scale.setScalar(0.85 + 0.3 * ((i * 0.313) % 1)); o.updateMatrix(); a.setMatrixAt(i, o.matrix); b.setMatrixAt(i, o.matrix); W.o.push([x, z]); }
  a.castShadow = true; A.G.add(a, b); W.a = a; W.b = b;
  W.k = kohenMesh(A, { robe: '#8A6A3A', id: 'naar-zakan-avoda' }); W.k.position.set(cx, gy(cx, cz + 3), cz + 3); W.k.rotation.y = Math.PI;
  const IDS = ['ole-regel', 'isha-ola-regel', 'ole-regel-zaken', 'olat-regel', 'ole-regel-kehe', 'naara-chag', 'ole-regel', 'yalda-a', 'yeled-kehe'];
  for (let i = 0; i < 24; i++) { const u = (i % 12) / 11, an = Math.PI * (0.06 + 0.88 * u), R = 13.5 + (i > 11 ? 3.1 : 0) + 0.7 * Math.sin(i * 2.7), x = cx + Math.cos(an) * R * 1.05, z = cz - 3 - Math.sin(an) * R * 0.95, id = IDS[(i * 4 + (i > 11 ? 1 : 0)) % IDS.length], k = kohenMesh(A, { robe: '#8A6A3A', id }); k.position.set(x, gy(x, z), z); k.rotation.y = Math.atan2(cx - x, cz + 2 - z); if (/^ye?l/.test(id) || id === 'yalda-a') k.scale.setScalar(GOVA1 ? 1 : 0.72); W.m.push({ k, ph: 0.45 * ((i * 7) % 11) / 11, t: 0 }); }
  for (const [dx, dz] of [[-12.5, -4], [12.5, -4], [-6, 3.5], [6.5, 4]]) { const t = torchMesh(A, { i: 46, dist: 30 }); t.position.set(cx + dx, gy(cx + dx, cz + dz), cz + dz); onStand(A, t, 1.8); }
  W.bk = [-2.6, 2.4, 4.2].map((dx, i) => { const g = new THREE.Group(); g.position.set(cx + dx, gy(cx + dx, cz + 4.2), cz + 4.2 - (i === 2 ? 1 : 0)); A.G.add(g); loadKli('k09-sal-netzarim').then((s) => { const q = s.clone(true); q.updateMatrixWorld(true); const bx = new THREE.Box3().setFromObject(q), c = 1.3 / Math.max(0.01, bx.max.y - bx.min.y); q.scale.setScalar(c); q.position.y = -bx.min.y * c; g.add(q); }).catch(() => {}); const h = OR10 ? new THREE.InstancedMesh(earGeo(THREE), em, 60) : new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.8, 9).translate(0, 1.5, 0), em); if (OR10) for (let j = 0; j < 60; j++) { const a = j * 2.4, q = 0.5 * Math.sqrt(j / 60); o.position.set(Math.cos(a) * q, -1.05 + 0.25 * (1 - q), Math.sin(a) * q); o.rotation.set(Math.sin(a) * q * 0.9, a, -Math.cos(a) * q * 0.9); o.scale.setScalar(1); o.updateMatrix(); h.setMatrixAt(j, o.matrix); } h.visible = false; g.add(h); return h; });
  const zero = new THREE.Matrix4().makeScale(0, 0, 0); let sw = 0;
  W.frame = (dt, D) => {
    for (const q of W.m) { const up = D.busy > 0.15; if (up !== q.up) { q.t += dt; if (q.t > q.ph) { q.up = up; q.t = 0; } } else q.t = 0; q.k.userData.dmutAct = q.up ? 'cheer' : 'idle'; }
    if (GOVA1) reaper9(A, W, D, dt, cx, cz, gy); else W.k.userData.dmutAct = D.phase === 'reap' ? 'bent' : D.busy > 0.15 ? 'signal' : 'idle';
    if (D.swings > sw) { sw = D.swings; const x0 = cx - 4.5 + (sw - 1) * 3; W.o.forEach(([x, z], i) => { if (x > x0 && x < x0 + 3 && z > cz - 3) { a.setMatrixAt(i, zero); b.setMatrixAt(i, zero); } }); a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = true; if (W.bk[sw - 1]) W.bk[sw - 1].visible = true; }
  };
  return W;
}

/** ── bamai-2 ── the reaper's hands: he bent with nothing in them. The sickle is in his right, the left holds the bunch; the finger's stroke is
 *  the sickle's stroke, and after each he steps on to the next patch */
function reaper9(A, W, D, dt, cx, cz, gy) {
  const T = THREE, k = W.k; let S = W.r9;
  if (!S) {
    const iron = new T.MeshStandardMaterial({ color: '#8C9096', roughness: 0.35, metalness: 0.9, side: T.DoubleSide }), wood = new T.MeshStandardMaterial({ color: '#7E5530', roughness: 0.8 }), g = new T.Group(), P = [], I = [];
    for (let i = 0; i <= 18; i++) { const u = i / 18, a = -0.35 + 3.0 * u, r = 0.52, w = 0.085 * Math.sin(Math.PI * Math.min(1, 0.2 + 0.8 * (1 - u))); P.push(Math.sin(a) * r, 0, r - Math.cos(a) * r, Math.sin(a) * (r - w), 0.004, r - Math.cos(a) * (r - w)); if (i) { const q = i * 2; I.push(q - 2, q - 1, q, q, q - 1, q + 1); } }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setIndex(I); b.computeVertexNormals(); g.add(new T.Mesh(b, iron)); const h = new T.Mesh(new T.CylinderGeometry(0.045, 0.055, 0.42, 10).rotateX(Math.PI / 2), wood); h.position.set(-0.16, 0, -0.2); h.rotation.y = 0.35; g.add(h); A.G.add(g);
    const sh = new T.Group(), st = new T.MeshStandardMaterial({ color: '#CDAE58', roughness: 1 }); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.018 * Math.sqrt(i), m = new T.Mesh(new T.CylinderGeometry(0.01, 0.014, 1.5, 4), st); m.position.set(Math.cos(a) * r, 0.35, Math.sin(a) * r); m.rotation.set(Math.sin(a) * r * 2.2, 0, -Math.cos(a) * r * 2.2); sh.add(m); } A.G.add(sh);
    S = W.r9 = { g, sh, R: new T.Vector3(), L: new T.Vector3(), t: 1, n: 0, on: false }; k.userData.own7 = true; k.userData.dmutReach = () => (S.on ? S : null);
  }
  if (D.swings > S.n) { S.n = D.swings; S.t = 0; } S.t = Math.min(1, S.t + dt / 0.6);
  const reap = D.phase === 'reap', x = reap ? cx - 3 + 3 * Math.min(2, S.t < 0.7 ? Math.max(0, S.n - 1) : S.n) : cx, p = k.position, d = x - p.x, m = Math.abs(d) > 0.1; p.x += Math.sign(d) * Math.min(Math.abs(d), dt * 2.6); p.y = gy(p.x, p.z);
  k.rotation.y = m ? Math.sign(d) * Math.PI / 2 : Math.PI; k.userData.dmutAct = m ? null : 'idle'; S.on = !m; S.up = (S.up || 0) + (((!reap && D.busy > 0.15) ? 1 : 0) - (S.up || 0)) * Math.min(1, dt * 9); S.g.visible = S.sh.visible = true; S.sh.scale.setScalar(S.n ? 1 : 0.001);
  const f = A.has('sickle'), w = f ? Math.min(1, Math.max(0, (f.y - f.y0) / 120)) : 0, s = S.t < 1 ? Math.sin(Math.PI * S.t) : 0, u = reap ? -0.55 * w + 1.15 * s : 0;   // (drawn back with the finger, through the stalks when it lets go)
  const X = p.x, Z = p.z, y = p.y, low = reap ? 0.95 : 2.0 + 0.95 * S.up; if (m) { const c = Math.sign(d); S.g.position.set(X, y + 1.5, Z + 0.42 * c); S.sh.position.set(X, y + 1.6, Z - 0.42 * c); return; }
  S.g.position.set(X + 0.5 - 0.85 * Math.max(0, u) - 0.6 * Math.min(0, u), y + low + 0.1 * Math.abs(u), Z - 0.85 + 0.35 * Math.min(0, u)); S.g.rotation.set(0.05, Math.PI - 0.5 + 1.3 * u, 0); S.R.set(S.g.position.x + 0.1, S.g.position.y + 0.02, S.g.position.z + 0.2); S.L.set(X - 0.38, y + low + 0.3, Z - 0.92); S.sh.position.copy(S.L);
}

/* ───────── יא העומר ───────── */
export const OMER_ACT = stationAct({
  k: 'omer', walk: 'שדה העומר · מוצאי יום טוב',
  stand: { x: 40, z: 40 }, quiet: false,
  model: (lv, n) => makeOmer({ lv, n }),
  place: () => ({ x: 0, y: 30, z: 0 }),
  cam: (A) => { if (!TNUOT) return S6.map.cam; let y = 0; try { y = A.ground(OF7[0], OF7[1]); } catch (e) { /* */ } if (OR10) globalThis.__EYE10 = { k: 'omer', y: Math.max(y, A.ground(OF7[0] + 7, OF7[1] + 18)) + 3 }; return GOVA1 ? { eye: [OF7[0] + 11.5, y + 5.6, OF7[1] + 7.4], aim: [OF7[0] - 1.5, y + 3.7, OF7[1] - 0.2] } : { eye: [OF7[0] + 7, y + 9.5, OF7[1] + 18], aim: [OF7[0], y + 1.6, OF7[1] - 4] }; },
  build(A, D, S) { S.sw = 0; if (TNUOT) S.f3 = field3(A); },
  claim(f, A, D, S) {
    if (D.phase === 'call') { if (hitBtn(f, S.ask)) { const r = D.ask(); A.snd(r === 'hen' ? 'fanfare' : 'thud'); } return null; }
    if (D.phase === 'reap') return 'sickle';
    if (D.phase === 'roast') { if (hitBtn(f, S.off)) { D.off(); A.snd('ui'); return null; } return 'turn'; }
    if (D.phase === 'grind') { f.data = { a: Math.atan2(f.y - A.H / 2, f.x - A.W / 2) }; return 'mill'; }
    if (D.phase === 'sieve') { f.data = { rev: 0, sx: 0, ang: 0, a: Math.atan2(f.y - A.H / 2, f.x - A.W / 2), lx: f.x }; return 'sift'; }
    if (D.phase === 'tnufa') return 'wave';
    return null;
  },
  move(f, A, D) {
    if (f.role === 'mill') { const a = Math.atan2(f.y - A.H / 2, f.x - A.W / 2); let d = a - f.data.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; f.data.a = a; D.mill(d); }
    if (f.role === 'sift') { const a = Math.atan2(f.y - A.H / 2, f.x - A.W / 2); let d = a - f.data.a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; f.data.a = a; f.data.ang += d; const sx = Math.sign(f.x - f.data.lx); if (sx && sx !== f.data.sx) { f.data.rev++; f.data.sx = sx; } f.data.lx = f.x; }
  },
  up(f, A, D) {
    if (f.role === 'sickle' && f.y - f.y0 > 80) { D.reap(); A.snd('crack'); }
    if (f.role === 'turn') D.turn(false);
    if (f.role === 'sift') { const m = Math.abs(f.data.ang) > Math.PI * 1.2 ? 'turn' : f.data.rev >= 3 ? 'shake' : Math.hypot(f.x - f.x0, f.y - f.y0) < 20 ? 'tap' : null; if (m) { const r = D.sift(m); A.snd(r === 'ok' ? 'pop' : 'ui'); } }
    if (f.role === 'wave') { const d = dirOf(f); if (d) { D.tnufa(d); A.snd('pop'); } }
  },
  frame(dt, A, D, S) { D.time(dt); if (S.f3) S.f3.frame(dt, D); if (D.phase === 'roast') { D.turn(!!A.has('turn')); if (A.has('turn')) S.rot = (S.rot || 0) + dt * 6; } },
  on: {
    hen(e, A, D, S, X) { A.buzz([20, 20, 40]); hen(X); },   /* r1: a crowd's voice, not a word */
    clash(e, A) { A.buzz(30); A.pop(A.W / 2, A.H - 84, 'ההמון עוד עונה: חכו לסוף ה"הן!"', '#FFC0A0'); },
    ktzor(e, A) { A.pop(A.W / 2, A.H - 84, '"קצור!" — שלוש הנפות מגל'); },
    burnt(e, A) { A.snd('crack'); A.pop(A.W / 2, A.H - 84, 'הגרגרים השחירו: אבוב חדש', '#FFC0A0'); },
    pale(e, A) { A.pop(A.W / 2, A.H - 84, 'עוד לבנבן: עוד סיבוב על האש', '#FFE9C0'); },
    gold(e, A) { A.snd('starPop'); },
    dust(e, A) { A.buzz(15); },
    issaron(e, A) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'עשרון אחד, צח כשלג'); },
  },
  snapAt: ['ktzor', 'gold', 'issaron'],
  teach(A, D, S) {
    const m = { x: A.W / 2, y: A.H / 2 }, to = (b) => (b ? [{ x: b.x - 30, y: b.y + 50 }, { x: b.x, y: b.y }] : null);
    if (D.phase === 'call') return D.busy > 0 ? null : to(S.ask);
    if (D.phase === 'reap') return [{ x: m.x + 60, y: 130 }, { x: m.x + 60, y: 270 }];
    if (D.phase === 'roast') return D.color >= 0.6 ? to(S.off) : [{ x: m.x, y: m.y + 20 }, { x: m.x, y: m.y - 24 }];
    if (D.phase === 'grind') return [{ x: m.x - 80, y: m.y + 40 }, { x: m.x + 80, y: m.y + 40 }];
    if (D.phase === 'sieve') { const s = D.state(), y = A.H * 0.6; return s === 'lumps' ? [{ x: m.x + 120, y: y + 40 }, { x: m.x + 120, y }] : [{ x: m.x - 70, y: y + (s === 'edge' ? 30 : 0) }, { x: m.x + 70, y: y - (s === 'edge' ? 30 : 0) }]; }
    if (D.phase === 'tnufa') { const y = m.y + 20; return [[{ x: m.x + 60, y }, { x: m.x - 60, y }], [{ x: m.x - 60, y }, { x: m.x + 60, y }], [{ x: m.x, y: y + 60 }, { x: m.x, y: y - 40 }], [{ x: m.x, y: y - 40 }, { x: m.x, y: y + 60 }]][D.wave.length] || null; }
    return null;
  },
  hint(D) { return { call: `שאלו: "${D.callText()}" — וחכו ל"הן!"`, reap: 'החליקו למטה: הנפת מגל', roast: 'החזיקו: מסובבים את האבוב על האש. זהוב? הורידו', grind: 'סובבו את הרחיים באצבע', sieve: 'מה הקמח עושה? גושים — הקשה בשוליים · נתקע בצד — סיבוב · זורם — ניעור', tnufa: 'מוליך ⟵, מביא ⟶, מעלה ⇡, מוריד ⇣' }[D.phase] || ''; },
  draw(A, D, S) {
    if (!(S.f3 && (D.phase === 'call' || D.phase === 'reap'))) A.rr(0, 0, A.W, A.H, 0, 'rgba(8,10,24,.6)');
    if (S.f3 && D.phase === 'reap') return;
    if (D.phase === 'call') { if (!S.f3) for (let i = 0; i < 40; i++) person(A, 20 + (i * 97) % (A.W - 40), A.H - 30 - (i % 4) * 20, 0.55, { robe: ['#B07A4A', '#6A8A5A', '#8A6AA0', '#D8D0C0'][i % 4], hat: false, arms: D.busy > 0.15 ? 'up' : 'down', ph: i }); if (D.busy > 0) A.text('הן!', A.W / 2, A.H / 2, { px: 40 + 20 * D.busy, c: 'rgba(255,226,122,.8)' });   /* r1: all the crowd's arms go up together with the voice; the word is only a smaller echo */ S.ask = bigBtn(A, A.right().x, A.right().y, '🗣', CALLS[Math.floor(D.call / 3)] || 'קצור!', D.busy <= 0); for (let i = 0; i < 12; i++) A.disc(A.W / 2 - 132 + i * 24, 120, 6, i < D.call ? '#FFD24A' : 'rgba(255,240,200,.2)'); return; }
    if (D.phase === 'reap') { for (let i = 0; i < 9; i++) A.text('🌾', A.W / 2 - 160 + i * 40, A.H / 2 + (i < D.swings * 3 ? 40 : 0), { px: 34 }); for (let i = 0; i < 3; i++) A.text(i < D.swings ? '🧺' : '◯', A.W / 2 - 60 + i * 60, A.H - 90, { px: 30 }); return; }
    if (D.phase === 'roast') { const c = D.color, r = Math.round(240 - 80 * c), g = Math.round(220 - 140 * c), b = Math.round(150 - 130 * c); if (TNUOT && A.g) roast(A.g, A.W / 2, A.H / 2 - 30, S.rot || 0, c, A.t); else { A.rr(A.W / 2 - 150, A.H / 2 - 24, 300, 48, 24, 'rgba(60,40,20,.9)', '#5A3A1A', 4); for (let i = 0; i < 22; i++) { const a = (S.rot || 0) + i * 1.7; A.disc(A.W / 2 - 135 + (i * 13) % 270, A.H / 2 + 12 * Math.sin(a), 6, `rgb(${r},${g},${Math.max(10, b)})`); }   /* the grains in the perforated tube, tumbling as it turns: their colour is the measure */ for (let i = 0; i < 8; i++) flame(A, A.W / 2 - 120 + i * 34, A.H / 2 + 70, 0.4, { ph: i }); } S.off = bigBtn(A, A.left().x, A.left().y, '🤚', 'הורידו', c >= 0.55); return; }
    if (D.phase === 'grind') { if (TNUOT && A.g) { mill(A.g, A.W / 2, A.H / 2, 125, D.grind * Math.PI * 2, clamp(D.grind / 4, 0, 1)); return; } A.disc(A.W / 2, A.H / 2, 110, '#8A8070', '#5A5040', 6); A.disc(A.W / 2 + 80 * Math.cos(D.grind * Math.PI * 2), A.H / 2 + 80 * Math.sin(D.grind * Math.PI * 2), 14, '#5A3A1A'); return; }
    if (D.phase === 'tnufa' && A.g) {   /* (bodkim 19: he waved an empty sieve; the fine flour is waved in its vessel) */
      const g = A.g, f = A.has('wave'), x = A.W / 2 + (f ? clamp(f.x - f.x0, -120, 120) : 0), y = A.H * 0.62 + (f ? clamp(f.y - f.y0, -70, 50) : 5 * Math.sin(A.t * 2)); g.save();
      g.fillStyle = '#FFFDF4'; g.strokeStyle = 'rgba(150,130,90,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 92, y - 18); g.quadraticCurveTo(x, y - 78, x + 92, y - 18); g.closePath(); g.fill(); g.stroke();
      const c = g.createLinearGradient(x - 110, 0, x + 110, 0); c.addColorStop(0, '#9A6A1C'); c.addColorStop(0.35, '#FFE79A'); c.addColorStop(0.7, '#D7A53A'); c.addColorStop(1, '#8A5A14'); g.fillStyle = c; g.strokeStyle = '#6A4410'; g.beginPath(); g.moveTo(x - 110, y - 20); g.lineTo(x + 110, y - 20); g.bezierCurveTo(x + 100, y + 34, x + 50, y + 44, x + 34, y + 46); g.lineTo(x - 34, y + 46); g.bezierCurveTo(x - 50, y + 44, x - 100, y + 34, x - 110, y - 20); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x - 60 + i * 15, y - 30 - 12 * Math.sin(i * 0.4 + 0.2), 2, 0, 7); g.fill(); } g.restore(); return;
    }
    if (D.phase === 'sieve' || D.phase === 'tnufa') {
      const st = D.phase === 'sieve' ? D.state() : null, w = D.sieve / 13;
      const cy = A.H * 0.6;
      for (let i = 0; i < 4; i++) { const k = D.sieve + i - 1; if (k < 0 || k > 12) continue; const y = cy - (i - 1) * 50; if (y < 150) continue; if (TNUOT && A.g) { sieve(A.g, A.W / 2, y, k, k === D.sieve); continue; } A.rr(A.W / 2 - 130, y - 14, 260, 28, 14, k === D.sieve ? 'rgba(180,150,100,.95)' : 'rgba(120,100,70,.6)', '#E9C46A', k === D.sieve ? 4 : 1); for (let h = 0; h < 18; h++) A.disc(A.W / 2 - 110 + h * 13, y, 1 + (12 - k) * 0.18, 'rgba(30,20,10,.7)'); }   // (each mesh finer than the one above it)
      const fc = `rgb(${Math.round(220 + 35 * w)},${Math.round(190 + 65 * w)},${Math.round(120 + 135 * w)})`, y0 = A.H * 0.6;
      /* r1: three looks nobody confuses — LUMPS: big round balls with a shadow, sitting still in the middle; EDGE: a thick crescent caked
         against both rims, nothing in the middle; FLOW: a fine curtain of powder falling through, with a mist under the sieve */
      if (st === 'lumps') for (let i = 0; i < 6; i++) { const lx = A.W / 2 - 75 + i * 30, ly = y0 - 8 - (i % 2) * 5; A.disc(lx + 3, ly + 4, 13, 'rgba(60,40,20,.35)'); A.disc(lx, ly, 13, fc, '#7A5A2A', 2); A.disc(lx - 4, ly - 4, 4, 'rgba(255,255,255,.5)'); }
      if (st === 'edge') for (const sd of [-1, 1]) { const g = A.g; if (g) { g.save(); g.fillStyle = fc; g.strokeStyle = '#7A5A2A'; g.lineWidth = 2; g.beginPath(); g.ellipse(A.W / 2 + sd * 118, y0 - 4, 22, 16, 0, sd < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, sd < 0 ? Math.PI * 1.5 : Math.PI * 0.5, sd > 0); g.fill(); g.stroke(); g.restore(); } }
      if (st === 'flow') { for (let i = 0; i < 26; i++) A.disc(A.W / 2 - 100 + i * 8, y0 + 18 + ((A.t * (50 - 20 * w) + i * 13) % 50), 1.2 + 1.2 * (1 - w), fc); A.rr(A.W / 2 - 110, y0 + 60, 220, 16, 8, 'rgba(255,250,235,.25)'); }
      if (A.g) { const g = A.g, x = A.W * 0.8, y = A.H - 40, r = 22 + 30 * w; g.save(); g.fillStyle = fc; g.strokeStyle = 'rgba(120,96,60,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - r * 1.3, y); g.quadraticCurveTo(x - r * 0.4, y - r * 0.2, x, y - r); g.quadraticCurveTo(x + r * 0.4, y - r * 0.2, x + r * 1.3, y); g.closePath(); g.fill(); g.stroke(); g.restore(); } else A.disc(A.W * 0.8, A.H - 60, 16 + 24 * w, fc);   // (the white flour heaping up)
    }
  },
});

/* ───────── יב שני הספלים ───────── */
const pour7 = (c) => c.eff > 0.02 && c.src > 0;
const SF7 = { walk: { eye: [SF.gate.x + 7.5, FL + 5.6, SF.gate.z - 24], aim: [SF.gate.x - 0.5, FL + 2.6, SF.gate.z - 8] }, pour: { eye: [SF.cups.x - 3.4, SF.cups.y + 4.4, SF.cups.z + 6], aim: [SF.cups.x + 0.2, SF.cups.y + 1.2, SF.cups.z - 0.9] } };
// ── tzevet-7 ── he who carries the flask comes in through the Water gate, two kohanim blow at its sides (Sukkah 4:9); then he stands on the altar by the two bowls
function flask7(A, k, S) {
  const w = new THREE.Group(); A.G.add(w); S.fl = w;
  loadKli('50-tzlochit-v3').then((s) => { if (!s) return; const o = s.clone(true), b = new THREE.Box3().setFromObject(o), z = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); o.position.sub(c); w.add(o); w.scale.setScalar(0.95 / Math.max(z.x, z.y, z.z)); }).catch(() => {});
  const H = { R: new THREE.Vector3(), L: new THREE.Vector3() }; k.userData.own7 = true; k.userData.dmutReach = () => { const p = w.position, y = k.rotation.y, c = Math.cos(y) * 0.27, s = -Math.sin(y) * 0.27; H.R.set(p.x - c, p.y - 0.1, p.z - s); H.L.set(p.x + c, p.y - 0.1, p.z + s); return H; };
}
/** ── tzevet-10 ── the wine's flask, of silver (the water's is of gold: Sukkah 4:9), its neck up; the caller tips it */
function flaskPic(g, gold) {
  const c = g.createLinearGradient(-26, 0, 26, 0), k = gold ? ['#8A5F1C', '#FFE08A', '#C99A38', '#7A5216'] : ['#6E7680', '#F4F8FC', '#AEB7C2', '#5E6670']; k.forEach((v, i) => c.addColorStop([0, 0.34, 0.66, 1][i], v));
  g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 8; g.fillStyle = c; g.beginPath(); g.moveTo(-9, -44); g.quadraticCurveTo(0, -49, 9, -44); g.lineTo(6, -38); g.bezierCurveTo(6, -20, 9, -16, 17, -8); g.bezierCurveTo(32, 6, 27, 30, 11, 35); g.lineTo(13, 41); g.lineTo(-13, 41); g.lineTo(-11, 35); g.bezierCurveTo(-27, 30, -32, 6, -17, -8); g.bezierCurveTo(-9, -16, -6, -20, -6, -38); g.closePath(); g.fill(); g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(40,30,20,.45)'; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-14, 2); g.quadraticCurveTo(-20, 14, -12, 26); g.stroke(); g.strokeStyle = 'rgba(60,44,20,.4)'; g.lineWidth = 1.4; for (const y of [-12, 4]) { g.beginPath(); g.ellipse(0, y, y < 0 ? 12 : 25, 4, 0, 0.1, 3.04); g.stroke(); } g.restore();
}
export const SEFALIM_ACT = stationAct({
  k: 'sefalim', walk: 'מן השילוח לשער המים',
  stand: { x: SF.gate.x, z: SF.gate.z - 3 }, quiet: { x0: -56, x1: -30, z0: 0, z1: 75 },
  model: (lv, n) => makeSefalim({ lv, n }),
  place: () => ({ x: SF.cups.x, y: SF.cups.y + 1, z: SF.cups.z }),
  cam: (A, D) => (TNUOT ? (D.phase === 'walk' ? SF7.walk : GOVA1 ? SEFCAM(SF.cups) : SF7.pour) : D.phase === 'walk' ? SF.walk : SF.cam),
  build(A, D, S) {
    S.d = 0; S.tilt = 0; if (!TNUOT) return;
    S.k = kohenMesh(A); flask7(A, S.k, S); S.gx = SF.gate.x; S.gz = SF.gate.z; S.tr = [-1, 1].map((d) => { if (GOVA1) { const g = ish(A, d < 0 ? 'kohen-shura' : 'kohen-tzair-kehe', S.gx + d * 4.6, FL, S.gz - 10, -d * 2), q = nagan(g, 'chatzotzra', { seed: 8 + d }); (S.tq9 = S.tq9 || []).push(q); return g; }   // ── leviim ── ("they blew, sounded and blew", Sukkah 4:9)
      const k = kohenMesh(A); k.position.set(S.gx + d * 5.4, FL, S.gz - 11); k.rotation.y = Math.PI - d * 0.55; trumpet7(A, k); return k; });
    S.men = [[-6.8, -17], [7.4, -16.2], [-8.4, -13.4]].map(([x, z], i) => { const k = kohenMesh(A, i === 1 ? { robe: '#8A6A3A' } : {}); k.position.set(S.gx + x, FL, S.gz + z); k.rotation.y = Math.atan2(-x, 12); k.userData.own7 = true; k.userData.dmutAct = ['greet', 'cheer', 'bless'][i]; return k; });
    if (GOVA1) { S.two = D.cups.length > 1; S.men9 = sefalimMan(A, S, SF); }
  },
  claim(f, A, D) { if (D.phase === 'walk') return f.x < A.W / 2 ? 'walk' : 'bal'; if (D.phase === 'pour') return f.x < A.W / 2 ? 'mayim' : 'yayin'; return null; },
  frame(dt, A, D, S, X) {
    if (S.tq9) { S.b9 = (S.b9 == null ? -1.2 : S.b9) + dt; const q = D.phase === 'pour' && S.b9 > 8 && !S.p9 ? ((S.p9 = 1), (S.b9 = 0.6), seder(S.b9, 9)) : seder(Math.max(0, S.b9 + 0.6), 9); for (const e of S.tq9) if (e) { e.on = q.on; e.short = q.short; e.soon = q.soon; e.ready = !!q.up; } }   // ── leviim ──
    if (S.k) {   // ── tzevet-7 ──
      const k = S.k; if (D.phase === 'walk') { const q = D.walked || 0, z = GOVA1 ? S.gz - 5 - 11 * q : S.gz + 3 - 15 * q; let y = FL; try { const g = A.ground(S.gx, z); if (Number.isFinite(g) && Math.abs(g - FL) < 4) y = g; } catch (e) { /* */ } k.position.set(S.gx, y, z); k.rotation.y = Math.PI; k.userData.dmutAct = A.has('walk') ? null : 'idle'; }
      else { k.position.set(SF.cups.x + 0.2, SF.cups.y, SF.cups.z - 1.7); k.rotation.y = 0; k.userData.dmutAct = 'idle'; S.tr.forEach((t) => { t.visible = true; }); }
      const y = k.rotation.y, p = D.phase === 'pour' && D.cups.some((c) => c.eff > 0.02); S.fl.position.set(k.position.x + Math.sin(y) * 0.72, k.position.y + (D.phase === 'walk' ? 2.25 : 2.5), k.position.z + Math.cos(y) * 0.72); S.fl.rotation.set(p ? (OR10 ? 1.5 : 0.9) : 0, y, D.phase === 'walk' ? -0.5 * S.tilt : 0); if (S.men9) S.men9(dt, D);
    }
    if (D.phase === 'walk') { const w = A.has('walk'), b = A.has('bal'); const v = w ? clamp((w.y0 - w.y) / 140, 0, 1) : 0; S.d += v * dt; const sway = Math.sin(S.d * 5) * 0.6; const hand = b ? clamp((b.x - b.x0) / 120, -1, 1) : 0; S.tilt = sway + hand; D.walk(v, S.tilt, dt); return; }
    if (D.phase === 'pour') { S.sp = (S.sp || 0) + dt; if (S.sp > 0.22) { S.sp = 0; const e = Math.max(...D.cups.map((c) => (c.src > 0 ? c.eff : 0))); if (e > 0.02) splash(X, e); }
      const m = A.has('mayim'), y = A.has('yayin'); const rate = (f) => (f ? clamp(0.34 + (f.y0 - f.y) / 140, 0, 1) : 0);   /* (a thumb held still pours gently; higher = more, lower = less) */ const fs = [m, y].filter(Boolean); const h = fs.length ? clamp(1 - fs.reduce((a, f) => a + f.y, 0) / fs.length / A.H, 0, 1) * 1.3 : 1; D.pour([rate(m), rate(y)], h, dt); }
  },
  on: {
    drip(e, A) { A.buzz(4); },
    gate(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'בשער המים: תקעו, הריעו ותקעו. עולים בכבש ופונים לשמאל'); try { { const c = TNUOT ? (GOVA1 ? SEFCAM(SF.cups) : SF7.pour) : SF.cam; X.shot(c.eye, c.aim, TNUOT ? 0.1 : 1.6); } } catch (er) { /* */ } },
    over(e, A) { A.buzz(20); A.pop(A.W / 2, A.H - 84, 'הספל עולה על גדותיו: לאט יותר', '#FFC0A0'); },
    murmur(e, A, D, S) { A.snd('ui'); if (!S.men9) A.pop(A.W / 2, A.H - 54, '"הגבה ידך!"', '#FFE9C0'); },
    etrog(e, A) { A.snd('pop'); A.pop(A.W / 2, A.H - 54, '🍋 אתרוג עף! (צחוק בהמון) — הרימו את הידיים', '#FFE9C0'); },
    together(e, A) { A.snd('fanfare'); A.buzz([30, 30, 60]); A.pop(A.W / 2, A.H - 84, 'שני הזרמים נגמרו בבת אחת'); },
    apart(e, A) { A.pop(A.W / 2, A.H - 84, 'אחד הספלים התרוקן לפני חברו', '#FFE9C0'); },
    shitin(e, A, D, S, X) { try { X.sparks(SF.cups.x, SF.cups.y, SF.cups.z, 30); } catch (er) { /* */ } },
  },
  snapAt: ['gate'],
  teach(A, D) {
    const L = A.W * 0.22, y = A.H * 0.72; if (D.phase === 'walk') return [{ x: L, y }, { x: L, y: y - 110 }];
    if (D.phase === 'pour') { const R = A.W * 0.78, q = [{ x: L, y }, { x: L, y: y - 40 }]; return D.cups.length > 1 ? [...q, { x: R, y }, { x: R, y: y - 40 }] : q; }
    return null;
  },
  hint(D) { return D.phase === 'walk' ? 'שמאל למעלה: הולכים. ימין לצדדים: מאזנים את הצלוחית' : D.lv === 1 ? 'החזיקו משמאל: המים נמזגים. שלא יעלו על גדותיו' : `החזיקו: שמאל מים, ימין יין. למעלה = יותר. שיתרוקנו בבת אחת${D.lv === 3 ? '. אגודלים גבוהים במסך = ידיים גבוהות' : ''}`; },
  law: 'אחד מעובה ואחד דק, כדי שיהו שניהם כלין בבת אחת (סוכה ד, ט)', lawFor: 8,
  draw(A, D, S) {
    if (D.phase === 'walk') { if (TNUOT && S.k) { if (Math.abs(S.tilt) > 0.3) { const p = A.scr(S.fl.position.x, S.fl.position.y, S.fl.position.z); for (let i = 0; i < 4; i++) A.disc(p.x - Math.sign(S.tilt) * (10 + 3 * i), p.y + ((A.t * 120 + i * 17) % 60), 3, '#A0D0FF'); } return; } A.text('🏺', A.W / 2, A.H / 2, { px: 70 }); A.seg({ x: A.W / 2 - 50, y: A.H / 2 - 50 }, { x: A.W / 2 + 50 * Math.cos(S.tilt), y: A.H / 2 - 50 + 50 * Math.sin(S.tilt) }, 'rgba(160,210,255,.8)', 4); if (Math.abs(S.tilt) > 0.3) for (let i = 0; i < 3; i++) A.disc(A.W / 2 + Math.sign(S.tilt) * 50, A.H / 2 - 30 + ((A.t * 120 + i * 20) % 60), 3, '#A0D0FF'); return; }
    if (S.men9) { if (D.murmur) A.text('הגבה ידך!', A.W / 2, A.H - 60, { px: 24 }); return; }   /* ── bamai-3 ── (the bowls, the flasks and the streams are real, in his hands) */
    D.cups.forEach((c, i) => {
      const one = D.cups.length === 1, x = one ? A.W / 2 : i ? A.W * 0.64 : A.W * 0.36, cy = A.H - 150, col = c.k === 'mayim' ? '#7AB8FF' : '#8A1A3A', side = i ? 1 : -1, H = 104;
      const own = OR10 && TNUOT && S.fl && i === 0, q3 = own ? A.scr(S.fl.position.x, S.fl.position.y, S.fl.position.z) : null, fx = own ? x + side * 24 + clamp(q3.x - x, -70, 70) : x + side * 92, fy = own ? Math.min(cy - 90, q3.y + 34) : cy - 96 - 20 * (1 - c.src);   // (the flask beside the cup, tilted to pour; lighter as it empties)
      if (TNUOT) { const g = A.g; g.save(); g.translate(fx, fy); if (own) { /* the water's flask is the one in his hands */ } else if (OR10) { g.rotate(-side * (pour7(c) ? 1.25 : 0.25)); flaskPic(g, c.k === 'mayim'); } else { g.rotate(-side * (pour7(c) ? 1.25 : 0.25)); A.text('🫗', 0, 0, { px: 62, stroke: false }); } g.restore(); } else A.rr(fx - 26, fy - 22, 52, 44, 14, c.k === 'mayim' ? '#D9B24A' : '#C9CED6', '#FFE27A', 2);
      const sy = cy + H / 2 - 4 - (H - 8) * clamp(c.lvl, 0, 1), hit = x - side * 10, pouring = c.eff > 0.02 && c.src > 0;
      if (pouring) A.seg({ x: fx - side * 24, y: fy }, { x: hit, y: sy }, col, 2 + 10 * c.eff);   // (the stream: its thickness is the pace)
      if (TNUOT) bowl(A, x, cy, 124, H, c.lvl, col); else {
      A.rr(x - 52, cy - H / 2, 104, H, 16, 'rgba(210,215,225,.35)', '#E6ECF4', 4);
      A.rr(x - 48, sy, 96, (H - 8) * clamp(c.lvl, 0, 1), 10, col); }
      /* r1: the water is matter — where the stream meets the surface it rings out in ripples and splashes, the surface catches the light */
      if (c.lvl > 0.02) { const g = A.g; if (g) { g.save(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, sy + 2, 46, 4, 0, 0, Math.PI * 2); g.stroke();
        if (pouring) for (let k = 0; k < 3; k++) { const u = ((A.t * (1.4 + c.eff * 2) + k / 3) % 1); g.strokeStyle = `rgba(255,255,255,${0.55 * (1 - u)})`; g.beginPath(); g.ellipse(hit, sy + 2, 6 + 34 * u, 1.5 + 4 * u, 0, 0, Math.PI * 2); g.stroke(); }
        g.restore(); } if (pouring) for (let k = 0; k < 3; k++) A.disc(hit + Math.sin(A.t * 17 + k * 2) * 10, sy - 4 - Math.abs(Math.sin(A.t * 11 + k)) * 10 * c.eff, 2, col); }
      if (c.lvl > 0.005) A.seg({ x, y: cy + H / 2 }, { x, y: cy + H / 2 + 40 }, col, c.k === 'mayim' ? 2 : 6);   // (out of the holes: the water's thin, the wine's thick)
      A.text(c.k === 'mayim' ? '💧 מים · מערבי' : '🍷 יין · מזרחי', x, cy + H / 2 + 54, { px: 13 });
    });
    if (D.murmur) for (let i = 0; i < 6; i++) A.text('🍋', 50 + i * (A.W - 100) / 5, A.H - 40 - 10 * Math.abs(Math.sin(A.t * 6 + i)), { px: 20 });
  },
});

/* ───────── יג חנוכה: הפך ───────── */
const jugAt = (A, D, i) => { const n = D.jugs.length, cols = Math.min(6, n), w = Math.min(120, (A.W - 100) / cols); return { x: A.W / 2 - ((cols - 1) * w) / 2 + (i % cols) * w, y: A.H / 2 - 40 + Math.floor(i / cols) * 120 }; };
/* ── yaron 25.12.2026 ── "להעיף את החנוכיה הזו מהמשחק, למחוק מהקוד לחלוטין. יש מנורה אחת, רק היא נדלקת": the drawn stand is deleted; the seven lamps are
 * the House's own menorah's, 0 = the easternmost (on the right of the screen). */
const LM = BOOK.sB4.nerot, lampAt = (A, i) => { const p = A.scr(LM.x + (3 - i) * 0.4, LM.top + 0.04, LM.z); return { x: p.x, y: p.y }; };
const STK = (A) => ({ x: A.W / 2 - 180, y: A.H < 480 ? 78 : 120, w: 360, h: A.H < 480 ? 210 : 220, top: A.H < 480 ? 92 : 140 });   /* (bodkim 19: on a phone the new course lay under the stones, and a stone was taken only at the very top of the screen) */
const stoneAt = (A, D, i) => { if (A.H < 480) { const m = D.stones.length; if (m <= 7) return { x: A.W / 2 - ((m - 1) * 104) / 2 + i * 104, y: A.H - 40 }; const L = i % 2, k = i >> 1; return { x: (L ? A.W - 60 : 60) + (L ? -1 : 1) * 98 * (k % 2), y: 130 + 78 * (k >> 1) }; } const n = D.stones.length, w = Math.min(110, (A.W - 80) / Math.min(n, 7)); return { x: A.W / 2 - ((Math.min(n, 7) - 1) * w) / 2 + (i % 7) * w, y: A.H - 150 + Math.floor(i / 7) * 80 }; };
export const PACH_ACT = stationAct({
  k: 'pach', walk: 'לשכת השמנים · חנוכה',
  stand: { x: PC.lishka.x + 3, z: PC.lishka.z - 3 },
  fire: 0,   // (the altar was put aside: no fire burns on it)
  model: (lv, n, X) => { const f = feed162(X); return makePach({ lv, n, course: f.course, again: f.again }); },
  place: (D) => (D.phase === 'search' ? { x: PC.lishka.x, y: FL + 2, z: PC.lishka.z } : D.phase === 'menorah' ? { x: PC.menorah.x, y: S6.hfloor + 2, z: PC.menorah.z } : { x: PC.altar.x, y: FL + 3, z: PC.altar.z }),
  cam: (A, D) => (D.phase === 'search' ? (GOVA1 ? PACHCAM(A) : PC.cam.lishka) : D.phase === 'menorah' ? LM.front : PC.cam.altar),
  build(A, D, S) { S.oil = 0; S.at = 0; if (GOVA1 && D.phase === 'search') S.men9 = pachMan(A, S, D); S.lamp9 = pachLamps(A, S); },
  claim(f, A, D, S) {
    if (D.phase === 'search') {
      if (hitBtn(f, S.take) && S.sel != null) { const r = D.take(S.sel); A.snd(r === 'found' ? 'fanfare' : 'thud'); S.sel = null; return null; }
      const near = D.jugs.map((_j, i) => { const p = S.jp ? S.jp(i) : jugAt(A, D, i); return { i, d: Math.hypot(f.x - p.x, f.y - p.y) - (i === S.sel ? 14 : 0) }; }).filter((q) => q.d < 40).sort((a, b) => a.d - b.d);   /* (the one in his hand first, then the nearest) */
      if (near.length) { const i = near[0].i; { const j = D.jugs[i]; if (!j.up) { D.lift(i); A.snd('ui'); } else if (!j.lens) { D.lens(i); A.snd('pop'); } S.sel = i; return null; } }
      return null;
    }
    if (D.phase === 'menorah') return 'oil';   // (the jug is in his hand: a finger over a lamp pours, and a full lamp takes the flame)
    if (D.phase === 'carry') { if (f.x > A.W * 0.5) return 'stoneOut'; return null; }
    if (D.phase === 'stones') { for (let i = 0; i < D.stones.length; i++) { const p = stoneAt(A, D, i); if (!D.stones[i].used && Math.hypot(f.x - p.x, f.y - p.y) < 40) { f.data = { i, moved: 0 }; return 'stone'; } } }
    return null;
  },
  move(f, A, D, S) {
    if (f.role === 'stone') { const p = stoneAt(A, D, f.data.i); if (Math.abs(f.y - p.y) < 40) { const x = clamp((f.x - (p.x - 40)) / 80, 0, 1); if (D.feel(f.data.i, x)) A.buzz(25); } f.data.moved = Math.max(f.data.moved, p.y - f.y); }
  },
  up(f, A, D) {
    if (f.role === 'stoneOut' && f.x < A.W * 0.25) { D.carryOne(); A.snd('thud'); }
    if (f.role === 'stone' && (inRect(f, STK(A)) || f.data.moved > 120)) { const r = D.lay(f.data.i); A.snd(r === 'flawed' ? 'thud' : 'starPop'); }
  },
  frame(dt, A, D, S) {
    if (S.men9) S.men9(dt, D); const f = A.has('oil'); S.pour = false;
    if (f && D.phase === 'menorah') { let b = -1, bd = 60; for (let i = 0; i < 7; i++) { const p = lampAt(A, i), d = Math.abs(f.x - p.x); if (d < bd && Math.abs(f.y - p.y) < 150) { bd = d; b = i; } }
      if (b >= 0) { S.at = b; if (!D.lit.includes(b)) { if (D.lamps[b] < 1) { S.pour = true; D.fill(b, dt * 0.9); } else { D.light(b); A.snd('chime'); } } } }
    if (S.lamp9) S.lamp9(dt, D);
  },
  on: {
    wax(e, A) { A.pop(A.W / 2, A.H - 84, e.wax === 'whole' ? 'השעווה שלמה' : 'השעווה פרוצה', e.wax === 'whole' ? '#CFF0C0' : '#FFC0A0'); },
    seal(e, A) { A.pop(A.W / 2, A.H - 54, { kg: 'בעדשה: חותמו של כהן גדול', other: 'בעדשה: חותם אחר', none: 'בעדשה: אין חותם' }[e.seal], e.seal === 'kg' ? '#CFF0C0' : '#FFE9C0'); },
    tamei(e, A) { A.buzz(30); A.pop(A.W / 2, A.H - 84, 'הפך הזה נגעו בו: הניחו אותו', '#FFC0A0'); },
    found(e, A, D, S, X) { A.pop(A.W / 2, A.H - 84, 'פך אחד של שמן, מונח בחותמו של כהן גדול'); try { X.sparks(PC.lishka.x, FL + 2, PC.lishka.z, 24); X.shot(LM.front.eye, LM.front.aim, 0.05); } catch (er) { /* */ } },   // (to the menorah: the camera follows the jug)
    dry(e, A) { A.pop(A.W / 2, A.H - 84, 'הפתילה יבשה: קודם שמן', '#FFE9C0'); },
    spill(e, A) { A.buzz(10); },
    lightOut(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, 'האור יוצא מן ההיכל ונופל על המזבח'); try { X.sparks(PC.menorah.x, S6.hfloor + 3, PC.menorah.z, 30); setTimeout(() => { try { X.shot(PC.cam.altar.eye, PC.cam.altar.aim, 1.6); } catch (er) { /* */ } }, 1200); } catch (er) { /* */ } },
    geniza(e, A) { A.pop(A.W / 2, A.H - 84, 'בה גנזו בני חשמונאי את אבני המזבח (מידות א, ו)'); },
    flawed(e, A) { A.buzz(30); A.pop(A.W / 2, A.H - 84, 'אבן פגומה: נשארת בצד', '#FFC0A0'); },
    course(e, A, D, S, X) { A.snd('fanfare'); A.pop(A.W / 2, A.H - 84, `נדבך ${e.n} של המזבח החדש`); try { X.sparks(PC.altar.x, FL + 4, PC.altar.z, 30); } catch (er) { /* */ } },
  },
  snapAt: ['found', 'lightOut'],
  teach(A, D, S) {
    if (D.phase === 'search') { if (S.take && S.sel != null) { const j = D.jugs[S.sel]; if (j.dust === 'whole' && j.wax === 'whole' && j.seal === 'kg') return [{ x: S.take.x - 30, y: S.take.y + 50 }, { x: S.take.x, y: S.take.y }]; }
      const i = S.sel != null && D.jugs[S.sel].up && !D.jugs[S.sel].lens ? S.sel : D.jugs.findIndex((j) => !j.up); if (i < 0) return null; const p = S.jp ? S.jp(i) : jugAt(A, D, i); return [{ x: p.x - 20, y: p.y + 56 }, { x: p.x, y: p.y + 8 }]; }
    if (D.phase === 'menorah') { for (let i = 0; i < 7; i++) if (!D.lit.includes(i)) { const p = lampAt(A, i); return [{ x: p.x - 16, y: p.y + 50 }, { x: p.x, y: p.y + 6 }]; } return null; }
    if (D.phase === 'carry') return [{ x: A.W * 0.62 + 30, y: A.H - 128 }, { x: 70, y: A.H / 2 }];
    if (D.phase === 'stones') { const i = D.stones.findIndex((s) => !s.used && s.flaw == null); if (i < 0) return null; const p = stoneAt(A, D, i), q = STK(A); return [p, { x: A.W / 2 + clamp(p.x - A.W / 2, -90, 90), y: q.top + 11 + 22 * (7 - Math.min(7, D.course)) }]; }
    return null;
  },
  hint(D) { return { search: 'הביטו באבק. הקישו על כד: מרימים, ושוב: העדשה על החותם. ואז "זה הפך"', menorah: D.again ? 'הפך עדיין כבד: החזיקו אצבע על כל נר, השמן נמזג והנר נדלק' : 'החזיקו אצבע על כל אחד משבעת נרות המנורה: השמן נמזג, והנר נדלק', carry: 'גררו את אבני המזבח שחולל אל הלשכה (שמאלה)', stones: 'העבירו אצבע על אבן: פגם רוטט. גררו אבן שלמה אל המסגרת שבמזבח' }[D.phase] || ''; },
  draw(A, D, S) {
    if (D.phase === 'search' && S.men9) {   /* ── bamai-3 ── (the shelf and the jars are real; under the lens, the wax of the one in his hand) */
      const j = S.sel != null ? D.jugs[S.sel] : null; if (j && j.lens) { const p = S.jp(S.sel), g = A.g, x = Math.min(A.W - 90, p.x + 120), y = Math.max(130, p.y - 50); g.save(); g.strokeStyle = 'rgba(255,230,170,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x + 6, p.y - 18); g.lineTo(x - 40, y + 14); g.stroke(); g.fillStyle = 'rgba(30,18,10,.92)'; g.beginPath(); g.arc(x, y, 48, 0, 7); g.fill(); g.strokeStyle = '#D9B24A'; g.lineWidth = 5; g.stroke(); g.restore(); waxPic(A.g, x, y, 36, j.wax === 'whole', j.seal === 'kg' ? 'kg' : j.seal === 'other' ? 'other' : null, S.sel + 2); }
      S.take = j && j.lens ? bigBtn(A, A.right().x, A.right().y, '🏺', 'זה הפך') : null; return;
    }
    if (D.phase === 'search' && OR10 && A.g) {   // ── tzevet-10 ── (olam/tnu-pach.js)
      const P = D.jugs.map((j, i) => jugAt(A, D, i)), R = {}; P.forEach((p) => { const r = R[p.y] || (R[p.y] = { x0: 1e9, x1: -1e9, y: p.y + 40 }); r.x0 = Math.min(r.x0, p.x - 50); r.x1 = Math.max(r.x1, p.x + 50); }); shelves(A.g, Object.values(R));
      D.jugs.forEach((j, i) => { const p = P[i], u = j.up ? 9 : 0; jugPic(A.g, p.x, p.y - u, 80, { seed: i * 7 + 3, dust: j.dust === 'whole' ? 'whole' : 'wiped', wax: j.up ? j.wax === 'whole' ? 'whole' : 'broken' : null, sel: i === S.sel }); });
      D.jugs.forEach((j, i) => { if (!j.lens) return; const p = P[i], g = A.g, x = p.x + 26, y = p.y - 52; g.save(); g.strokeStyle = 'rgba(255,230,170,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(p.x, p.y - 50); g.lineTo(x - 10, y + 8); g.stroke(); g.fillStyle = 'rgba(30,18,10,.92)'; g.beginPath(); g.arc(x, y, 23, 0, 7); g.fill(); g.strokeStyle = '#D9B24A'; g.lineWidth = 3; g.stroke(); g.restore(); waxPic(A.g, x, y, 17, j.wax === 'whole', j.seal === 'kg' ? 'kg' : j.seal === 'other' ? 'other' : null, i + 2); });
      S.take = S.sel != null && D.jugs[S.sel].lens ? bigBtn(A, A.right().x, A.right().y, '🏺', 'זה הפך') : null; return;
    }
    if (D.phase === 'search') {
      D.jugs.forEach((j, i) => { const p = jugAt(A, D, i); A.rr(p.x - 26, p.y - 34, 52, 68, 18, j.up ? 'rgba(170,120,70,.98)' : 'rgba(140,100,60,.9)', i === S.sel ? '#FFD24A' : '#5A3A1A', i === S.sel ? 4 : 2); /* r1: seen at first glance — an untouched jug wears a thick even grey coat with specks; a touched one has the coat wiped through by
   fingers: three dark clean streaks down its shoulder */
if (j.dust === 'whole') { A.rr(p.x - 24, p.y - 32, 48, 34, 10, 'rgba(205,205,195,.8)'); for (let d = 0; d < 7; d++) A.disc(p.x - 16 + ((d * 11) % 32), p.y - 26 + ((d * 7) % 18), 1.6, 'rgba(150,150,140,.9)'); }
else { A.rr(p.x - 24, p.y - 32, 48, 34, 10, 'rgba(205,205,195,.55)'); for (let d = 0; d < 3; d++) A.seg({ x: p.x - 12 + d * 9, y: p.y - 32 }, { x: p.x - 8 + d * 9, y: p.y }, 'rgba(120,80,40,.95)', 5); } if (j.up) A.disc(p.x, p.y - 34, 10, j.wax === 'whole' ? '#B02020' : 'rgba(176,32,32,.4)', j.wax === 'whole' ? '#FF8080' : null); if (j.lens) A.text(j.seal === 'kg' ? '👑' : j.seal === 'other' ? '✳' : '·', p.x, p.y + 6, { px: 20 }); });
      S.take = S.sel != null && D.jugs[S.sel].lens ? bigBtn(A, A.right().x, A.right().y, '🏺', 'זה הפך') : null; return;
    }
    if (D.phase === 'menorah') {   /* (the House's menorah itself; only the lamp under the finger is marked, and how full it is) */
      for (let i = 0; i < 7; i++) { if (D.lit.includes(i)) continue; const p = lampAt(A, i), u = clamp(D.lamps[i], 0, 1), g = A.g; if (g) { g.save(); g.lineWidth = 4; g.strokeStyle = 'rgba(20,12,4,.45)'; g.beginPath(); g.arc(p.x, p.y, 17, 0, 7); g.stroke(); g.strokeStyle = '#FFE27A'; if (u > 0) { g.beginPath(); g.arc(p.x, p.y, 17, -Math.PI / 2, -Math.PI / 2 + 6.283 * u); g.stroke(); } g.restore(); } }
      return;
    }
    // the altar: its courses (the new ones whole), the chamber's door on the left
    if (OR10 && A.g) {   // ── tzevet-10 ── (olam/tnu-pach.js)
      const g = A.g; g.save(); g.fillStyle = D.phase === 'carry' ? 'rgba(24,16,10,.25)' : 'rgba(24,16,10,.55)'; g.fillRect(0, 0, A.W, A.H); g.restore(); if (D.phase !== 'carry') { altarStack(g, A.W / 2, STK(A).top, D.course, A.t); const L9 = D.stones.filter((s) => s.used && s.flaw == null), w9 = (280 - D.course * 8) / Math.max(1, D.need); L9.forEach((s, k) => rockPic(g, A.W / 2 - (280 - D.course * 8) / 2 + w9 * (k + 0.5), STK(A).top + (7 - Math.min(7, D.course)) * 22 + 11, w9 - 2, 24, s.i * 3 + 2)); }   /* (a laid stone stays in its course) */
      if (D.phase === 'carry') { doorPic(g, 24, A.H / 2 - 60, 84, 128); A.text('הלשכה', 66, A.H / 2 + 90, { px: 14 }); for (let i = D.carried + (A.has('stoneOut') ? 1 : 0); i < D.carry; i++) rockPic(g, A.W * 0.62 + (i % 2) * 70 + 30, A.H - 150 + Math.floor(i / 2) * 60 + 22, 64, 46, i + 5, 1); const f = A.has('stoneOut'); if (f) rockPic(g, f.x, f.y, 66, 48, D.carried + 5, 1); return; }
      D.stones.forEach((s, i) => { if (s.used) return; const p = stoneAt(A, D, i), f = A.has('stone'), drag = f && f.data.i === i && f.data.moved > 30, q = drag ? f : p; g.save(); g.fillStyle = `rgba(0,0,0,${drag ? 0.2 : 0.4})`; g.beginPath(); g.ellipse(q.x + 3, q.y + (drag ? 44 : 25), 38, 8, 0, 0, 7); g.fill(); g.restore(); rockPic(g, q.x, q.y, 84, 54, i * 3 + 2); if (s.flaw != null) { const dx = q.x - 40 + 80 * s.flaw; g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(92,78,58,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(dx - 1, q.y - 15); g.lineTo(dx - 4, q.y - 3); g.lineTo(dx, q.y + 3); g.lineTo(dx - 3, q.y + 13); g.stroke(); g.strokeStyle = 'rgba(255,255,248,.75)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(dx + 2, q.y - 14); g.lineTo(dx - 1, q.y - 3); g.lineTo(dx + 3, q.y + 3); g.lineTo(dx, q.y + 13); g.stroke(); g.restore(); } });
      return;
    }
    const n = D.course; for (let c = 0; c < 8; c++) A.rr(A.W / 2 - 140 + c * 4, 140 + (7 - c) * 22, 280 - c * 8, 20, 4, c < n ? 'rgba(220,215,200,.95)' : c === n ? 'rgba(220,215,200,.35)' : 'rgba(120,110,100,.15)', c < n ? '#8A8070' : null, 1);
    if (D.phase === 'carry') { A.rr(20, A.H / 2 - 60, 90, 120, 12, 'rgba(60,40,20,.9)', '#E9C46A', 3); A.text('🚪 הלשכה', 65, A.H / 2 + 80, { px: 13 }); for (let i = D.carried; i < D.carry; i++) A.rr(A.W * 0.62 + (i % 2) * 70, A.H - 150 + Math.floor(i / 2) * 60, 60, 44, 8, 'rgba(110,100,90,.95)', '#3A3020', 2); const f = A.has('stoneOut'); if (f) A.rr(f.x - 30, f.y - 22, 60, 44, 8, 'rgba(110,100,90,.95)'); return; }
    D.stones.forEach((s, i) => { if (s.used) return; const p = stoneAt(A, D, i), f = A.has('stone'), drag = f && f.data.i === i && f.data.moved > 30; const q = drag ? f : p; A.rr(q.x - 40, q.y - 26, 80, 52, 10, 'rgba(225,220,205,.98)', '#8A8070', 2);
      /* r1: the flaw is not only a buzz: a shallow dent the raking light just catches — a thin shadow and a thin bright lip beside it */
      if (s.flaw != null) { const dx = q.x - 40 + 80 * s.flaw; A.seg({ x: dx - 1, y: q.y - 14 }, { x: dx - 3, y: q.y + 12 }, 'rgba(110,100,85,.45)', 3); A.seg({ x: dx + 2, y: q.y - 14 }, { x: dx, y: q.y + 12 }, 'rgba(255,255,250,.6)', 1.5); } });
  },
});
