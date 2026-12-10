# בקשת ביקורת (כלל 67): אב־טיפוס "קנה מידה אמיתי" במשחק בניית בית המקדש

אתם מבקרים בניית אב־טיפוס לפני שהיא מגיעה לבעל המשחק. משחק תלת־ממד לטלפוני אנדרואיד של ילדים, לרוחב. יחידת העולם = אמה אחת. המבנים במידות המקור (מסכת מידות): פתח האולם 40 אמה גובה ו־20 רוחב (מידות ג, ז), המזבח 32×32 בבסיס, 9 אמות מעל העזרה (מידות ג, א).

## הבעיה שהאב־טיפוס בודק
הכהן של השחקן מוגדל פי 1.6 (כ־6½ אמות, כמעט פי שניים מאדם של 3½ אמות). לכן המקדש לא נראה עצום. האפיון שאושר (שלושה כלים, 9.25–9.65) מבקש אב־טיפוס של יום: ארבע גרסאות להחלפה בכפתור, בלי לקודד את המשחק מחדש.

## מה נבנה (75 שורות קוד, הקוד הישן לא נמחק)
- קובץ קבועים אחד `src/game/world/scale.js`: `ADAM = 3.5`, גובה הדגם נמדד ברובוט `HERO_MODEL_H = 4.1`.
- `?gova=60` (היום), `40` (4 אמות), `35` (3½), `35k` (3½ + מצלמת כתף: נקודת המבט זזה לצד ב־20% מהמרחק, הכהן בשליש הצד). בלי `gova` המשחק בדיוק כמו היום.
- הכהן, השותף וכהני המשמרות נגזרים מהקבוע. מצלמת ההליכה מתקרבת באותו יחס כדי שהכהן יישאר באותו גודל על המסך.
- נמצא באג קיים: המצלמה של היום מבקשת 30 אמות אבל OrbitControls.minDistance = 35 עוצר אותה, כך שבפועל היא על 35. במעבדה גם הרצפה הזאת מוכפלת ביחס (35 × 0.53 בגרסת 3½).
- מתג של ארבעה כפתורים בצד שמאל של המסך, מתחת למונים, רק כש־`gova` בכתובת. לחיצה טוענת מחדש באותו שלב.
- מעשי העבודה (מיני־משחקים) משתמשים במצלמה של במאי השלב, שלא נגעתי בה: היא זהה בכל הגרסאות (מרחק 18 בחציבה, 16 בהזהבה).

## מדידות (רובוט Playwright, 900×420, 0 שגיאות דף בכל ריצה)
| גרסה | פתח האולם ÷ כהן, אותה מצלמה | גובה הכהן במצלמת ההליכה |
|---|---|---|
| 6 אמות (היום) | פי 7.0 | כ־73 פיקסלים (בפועל, אחרי עצירת 35) |
| 4 אמות | פי 11.7 | 78 |
| 3½ | פי 13.4 | 76 |
| 3½ + כתף | פי 13.3 | 76 |

תנאי המעבר באפיון: פתח ÷ כהן לפחות 5.5; הכהן לא קטן על המסך מהיום; קריאות העבודה לא יורדת.

## צילומים (לחצו לצפייה)
- פתח האולם, אותה מצלמה: 6 אמות https://raw.githubusercontent.com/yaronbo-cmd/mikdash/3c7b79e5/docs/brainstorm/proportziot/stills/60-ulam-reveal.jpg · 3½ https://raw.githubusercontent.com/yaronbo-cmd/mikdash/3c7b79e5/docs/brainstorm/proportziot/stills/35-ulam-reveal.jpg
- ליד האולם, מצלמת הליכה: 6 אמות https://raw.githubusercontent.com/yaronbo-cmd/mikdash/3c7b79e5/docs/brainstorm/proportziot/stills/60-ulam-follow.jpg · 3½ https://raw.githubusercontent.com/yaronbo-cmd/mikdash/3c7b79e5/docs/brainstorm/proportziot/stills/35-ulam-follow.jpg · כתף https://raw.githubusercontent.com/yaronbo-cmd/mikdash/3c7b79e5/docs/brainstorm/proportziot/stills/35k-ulam-follow.jpg
- המזבח: 6 אמות https://raw.githubusercontent.com/yaronbo-cmd/mikdash/3c7b79e5/docs/brainstorm/proportziot/stills/60-altar-reveal.jpg · 3½ https://raw.githubusercontent.com/yaronbo-cmd/mikdash/3c7b79e5/docs/brainstorm/proportziot/stills/35-altar-reveal.jpg
- ליד המזבח בהליכה: 6 אמות https://raw.githubusercontent.com/yaronbo-cmd/mikdash/3c7b79e5/docs/brainstorm/proportziot/stills/60-altar-follow.jpg · 3½ https://raw.githubusercontent.com/yaronbo-cmd/mikdash/3c7b79e5/docs/brainstorm/proportziot/stills/35-altar-follow.jpg
- מעשה החציבה: 6 אמות https://raw.githubusercontent.com/yaronbo-cmd/mikdash/3c7b79e5/docs/brainstorm/proportziot/stills/60-chatziva.jpg · 3½ + כתף https://raw.githubusercontent.com/yaronbo-cmd/mikdash/3c7b79e5/docs/brainstorm/proportziot/stills/35k-chatziva.jpg

## השינויים בקוד (diff)
```diff
diff --git a/src/game/h157/kit157.js b/src/game/h157/kit157.js
--- a/src/game/h157/kit157.js
+++ b/src/game/h157/kit157.js
@@ -3,6 +3,7 @@
  * the visit number, the act's result with its one full-screen moment for a perfect station (rule: full-screen dopamine in every minigame).
  * No randomness. */
 import { BOOK } from '../world/grid.js';
+import { SCALE as G167 } from '../world/scale.js';   // ── gova167 ──
 export const SB = BOOK.sB;
 export const FL = SB.floor, TOP = SB.top;
 const WHITE = '#F4F1E8', SKIN = '#D9A877', BELT = '#7A5AA8';
@@ -17,6 +18,7 @@ export function kohenMesh(A, o = {}) {
   const tur = new T.Mesh(new T.CylinderGeometry(0.3, 0.33, 0.3, 8), robe); tur.position.y = 2.72; g.add(tur);
   for (const s of [-1, 1]) { const arm = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 1.1, 6), robe); arm.position.set(s * 0.55, 1.6, 0.1); arm.rotation.x = -0.5; g.add(arm); }
   g.traverse((q) => { q.castShadow = true; });
+  if (G167.kohen !== 1) { const k = G167.kohen, s0 = g.scale; const set = s0.setScalar.bind(s0); s0.setScalar = (v) => set(v * k); set(1); }   // ── gova167 ── (3½ amot; a caller's own setScalar keeps its ratio) ── /gova167 ──
   A.G.add(g);
   return g;
 }
diff --git a/src/game/twin.js b/src/game/twin.js
--- a/src/game/twin.js
+++ b/src/game/twin.js
@@ -114,7 +114,9 @@ const CSS_CA = `
 // ── /crafta19 ──
 const R = 60, DEAD = 8, SPEED = 11, PIPS = 3, PIP_MS = 330, PIP_WAIT = 300;   // ── crafta19 ── (PIP_WAIT 700 → 300: at the rhythm's ≈ 1 act a second the pips never run dry — a touch that does nothing is the bug; a mash still dries them) ── /crafta19 ──   // ── twin18 ── (PIP_WAIT 380 → 700: the pips really run dry under a quick thumb) ── /twin18 ──
 const CA19 = true;   // ── crafta19 ── FUN19 §2's rule under two thumbs (one switch for a bisect) ── /crafta19 ──
+import { SCALE as G167 } from './world/scale.js';   // ── gova167 ──
 const CAM = { az: 0.42, el: 0.995, d: 30, lead: 0.32 };   // (az from +x toward +z, el 57°, 30 amot: him ≈ 80 px at 390 tall)
+CAM.d *= G167.cam;   // ── gova167 ── (the kohen smaller → the camera nearer in the same ratio: he keeps his size on the screen; 1 with no `gova`) ── /gova167 ──
 const isLand = () => typeof innerWidth === 'number' && innerWidth > innerHeight && innerWidth >= 640;
 const noTwin = () => { try { return /[?&]twin=0\b/.test(location.search || ''); } catch (e) { return false; } };
 
@@ -125,6 +127,7 @@ export function createTwin(o = {}) {
   const st = { on: false, force: null, camOn: false, stamped: false, hold: false, t: 0, chk: 0, prevMs: 0, az: CAM.az, camAz: CAM.az, camEl: CAM.el /* ── stages21 ── (the follow camera's elevation: raised when no bearing clears the built masses) ── /stages21 ── */ };   // ── nav19 ── (az: the stick's, read from the camera · camAz: the follow camera's bearing) ── /nav19 ──
   const camQ = { px: 0, py: 0, pz: 0, tx: 0, ty: 0, tz: 0 };   // ── nav19 ── (the camera read each frame: one object) ── /nav19 ──
   const T = { on: false };
+  if (G167.lab) globalThis.__TW167 = T;   // ── gova167 ── (the prototype's robot: the same camera hook the shift uses, T.camOver) ── /gova167 ──
   if (!doc || !doc.body) { T.update = () => {}; T.pips = () => PIPS; T.feedback = () => {}; T.event = () => {}; T.destroy = () => {}; T.onWork = () => () => {}; return T; }
   if (!doc.getElementById('tw-css')) { const s = doc.createElement('style'); s.id = 'tw-css'; s.textContent = CSS + CSS_NAV + CSS_CA + CSS_28; doc.head.appendChild(s); }   /* ── crafta19 ── (+ CSS_CA) ── /crafta19 ── */   // ── nav19 ── (+ CSS_NAV) ── /nav19 ──
   const root = () => o.root || (o.ui && o.ui.root) || doc.body;
@@ -691,6 +694,10 @@ export function createTwin(o = {}) {
       // high course from its foot — else the wall stands between the camera and him); eased the short way round, ~0.7 s
       { const want = OV.on ? null : call('camSide', d, cEl, cAz) /* ── shift29 ── */,   /* ── stages21 ── (the camera's distance and elevation: a bearing is asked for only if a built mass stands between it and him) ── /stages21 ── */ aw = typeof want === 'number' && Number.isFinite(want) ? want : cAz; let da = aw - st.camAz; da = Math.atan2(Math.sin(da), Math.cos(da)); st.camAz += da * (CO && CO.shift30 && !OV.on ? 1 : 1 - Math.exp(-dt * 3)); }   /* ── shift30 ── (the shift's follow camera eases its own bearing, round the clear side: taken as it is, no second lag) ── /shift30 ── */
       let px = bX + ce * Math.cos(st.camAz) * d, py = bY + se * d, pz = bZ + ce * Math.sin(st.camAz) * d, tx = bX, ty = bY, tz = bZ;
+      // ── gova167 ── (35k: the work camera over the shoulder: the look point slides to his side on the screen, so he stands in a side third
+      // and his hands and what he works on fill the middle; God of War 2018's shoulder offset. Not in the overview or a lift)
+      if (G167.shoulder && !OV.on && OV.k < 0.05 && LIFT.k < 0.05) { const sx = -Math.sin(st.camAz), sz = Math.cos(st.camAz), off = d * 0.2; tx += sx * off; tz += sz * off; px += sx * off; pz += sz * off; }
+      // ── /gova167 ──
       // ── /nav19 ──
       // ── /nav19 ──
       // ── places24 ── the place's view (CBC.vl), blended by CBC.vk (smooth): the follow camera's pose → the view's
diff --git a/src/game/world/scale.js b/src/game/world/scale.js
new file mode 100644
--- /dev/null
+++ b/src/game/world/scale.js
@@ -0,0 +1,58 @@
+/* ── gova167 ── world/scale.js — ONE place for the size of people against the Temple (spec docs/specs/proportziot-he.md v1.0,
+ * approved by the owner 10.12.2026 for a one-day prototype).
+ *
+ * The buildings and vessels are already drawn to the sources (1 unit = 1 amah). The people were not one size: the player's
+ * kohen 1.6× life (≈ 6 amot), the crews 3.6, the shift's kohanim 2.9. A man is ≈ 3½ amot ("גופו שלש אמות" and the head).
+ *
+ * THE SWITCH (prototype): `?gova=` in the address.
+ *   60  today: the player's kohen 1.6× (the default with no `gova` at all: the game is byte-for-byte what it was)
+ *   40  the player's kohen 4 amot (×1.15 over life), the shift's kohanim 3½
+ *   35  everyone 3½ amot
+ *   35k everyone 3½ amot + the work camera over the shoulder (the kohen in the side third, the hands and the work in the middle)
+ * The follow camera comes closer in the same ratio, so the kohen keeps his size on the screen and the house grows around him.
+ * With `gova` in the address a small switch shows on the screen, to flip between the four on the phone.
+ *
+ * Pure: no three.js, no DOM at import time. */
+
+/** the hero's model height in its own units (stages.js buildHero: feet at 0, the top of the migba'at), measured by the
+ *  prototype robot (tools/p167/scene.cjs: the skinned mesh box at HERO_S = 1: −0.08 to 4.05) */
+export const HERO_MODEL_H = 4.1;
+/** the shift's kohen (h157/kit157.js kohenMesh): the turban's top */
+export const KOHEN_MESH_H = 2.87;
+/** a man's height in amot (Eruvin 48a: "גופו שלש אמות", and the head) */
+export const ADAM = 3.5;
+
+export const MODES = Object.freeze({
+  60: { id: '60', label: '6 אמות (היום)', hero: 1.6, kohen: 1, shoulder: false },
+  40: { id: '40', label: '4 אמות', hero: 4.0 / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: false },
+  35: { id: '35', label: '3½ אמות', hero: ADAM / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: false },
+  '35k': { id: '35k', label: '3½ + כתף', hero: ADAM / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: true },
+});
+
+const qs = () => { try { return String(globalThis.__QS56 || location.search || '') + String(globalThis.__QH56 || location.hash || ''); } catch (e) { return ''; } };
+const pick = () => { const m = /[?&#]gova=(60|40|35k|35)\b/.exec(qs()); return m ? m[1] : null; };
+
+const ID = pick();
+const HASH0 = (() => { try { return location.hash || ''; } catch (e) { return ''; } })();   // (main.js clears a deep link's hash after boot: the switch keeps it)
+/** the mode now: { id, label, hero (HERO_S), kohen (kohenMesh's scale), shoulder, cam (the follow camera's distance ×), lab } */
+export const SCALE = Object.freeze({
+  ...(MODES[ID] || MODES[60]),
+  lab: ID != null,
+  cam: (MODES[ID] || MODES[60]).hero / 1.6,
+});
+
+/** the lab's switch: four buttons over the game (only with `gova` in the address); a tap reloads with the other mode */
+export function scaleSwitch() {
+  if (!SCALE.lab || typeof document === 'undefined' || document.getElementById('gova167')) return;
+  const box = document.createElement('div'); box.id = 'gova167';
+  box.style.cssText = 'position:fixed;top:108px;left:8px;z-index:99999;display:flex;flex-direction:column;gap:4px;direction:rtl;font:600 12px system-ui,sans-serif;pointer-events:auto';
+  for (const k of ['60', '40', '35', '35k']) {
+    const b = document.createElement('button'), on = k === SCALE.id;
+    b.textContent = MODES[k].label;
+    b.style.cssText = `padding:5px 8px;border-radius:14px;border:1px solid #C9A24A;background:${on ? '#C9A24A' : 'rgba(30,22,12,.72)'};color:${on ? '#2A2016' : '#F4E6C0'}`;
+    b.onclick = (e) => { e.stopPropagation(); try { const u = new URL(location.href); u.searchParams.set('gova', k); u.hash = HASH0; location.replace(u.toString()); } catch (err) { /* */ } };
+    box.appendChild(b);
+  }
+  document.body.appendChild(box);
+}
+// ── /gova167 ──
diff --git a/src/main.js b/src/main.js
--- a/src/main.js
+++ b/src/main.js
@@ -44,7 +44,8 @@ import { runWaterLook } from './game/h129/look.js';   // ── h129 ── (bui
 import FACTS from '../content/facts.json';
 import { setFacts, bootFact } from './game/facts.js';
 import { PRESENT_URL } from './game/present.js';   // ── present132 ── ── /present132 ──
-import { deepLinkOf } from './deeplink.js';   // ── deep132 ── (#hatzaga / #siyur: the presentation links) ── /deep132 ──
+import { deepLinkOf } from './deeplink.js';
+import { scaleSwitch, SCALE as G167 } from './game/world/scale.js';   // ── gova167 ── (the prototype's switch: only with `gova` in the address) ── /gova167 ──   // ── deep132 ── (#hatzaga / #siyur: the presentation links) ── /deep132 ──
 import { mountMidrash } from './game/midrash/index.js';   // ── m147 ── (build 147) בית המדרש: the home button, #midrash #bodek1–4 #tik ── /m147 ──
 import { mountUlam } from './game/ulam/index.js';   // ── u142 ── (build 142) "אולם המשחקים": the hall's button, its #ulam / #otzar / #gazit / #chevel / #chafira links, the base's home slot ── /u142 ──
 import { mountNihul } from './game/nihul150/index.js';
@@ -86,7 +87,7 @@ setCam28(camera);   // ── light28 ── (nearDim: the glows and the torches
 const controls = new OrbitControls(camera, canvas);
 controls.target.set(-60, 20, 0);
 controls.enableDamping = true; controls.dampingFactor = 0.08;
-controls.minDistance = 35; controls.maxDistance = 2400;
+controls.minDistance = 35 * Math.min(1, G167.cam); controls.maxDistance = 2400;   // ── gova167 ── (the orbit's floor on the distance scales with the kohen: the follow camera draws at 35 today, nearer in step for a smaller kohen) ── /gova167 ──
 controls.maxPolarAngle = 1.46;
 controls.screenSpacePanning = false;
 controls.autoRotateSpeed = 0.35;
@@ -968,6 +969,7 @@ const finale = createFinale({
 globalThis.__BH_FINALE = finale;
 // ── /world12 ──
 function startGame() {
+  try { scaleSwitch(); } catch (e) { /* ── gova167 ── */ }
   // ── deep132 ── '#hatzaga' → the Phase B preview, '#siyur' → the tour (src/deeplink.js), as the menu's entries open them; the
   // hash is used once (closing the tour or "back to building" calls startGame again: Phase A then, from the save)
   { const dl = deepLinkOf(location.hash);
diff --git a/src/net/partner.js b/src/net/partner.js
--- a/src/net/partner.js
+++ b/src/net/partner.js
@@ -16,10 +16,11 @@
  * ──────────────────────────────────────────────────────────────────────────── */
 import { Vector3 } from 'three';
 import { createActors, ACTOR_S } from '../actors.js';
+import { SCALE as G167 } from '../game/world/scale.js';   // ── gova167 ──
 
 const CV = new Vector3();
 
-const SCALE = 1.6 / ACTOR_S;           // the builder's size (stages.js HERO_S 1.6)
+const SCALE = G167.hero / ACTOR_S;     // the builder's size (stages.js HERO_S)   // ── gova167 ── (was 1.6 / ACTOR_S) ── /gova167 ──
 const HEAD = 3.5;                      // plate height over his feet, in the rig's units (× his size: 5.6 amot)
 const SWING = 0.5;                     // one blow (s): up 0.3, down 0.08, settle
 
diff --git a/src/stages.js b/src/stages.js
--- a/src/stages.js
+++ b/src/stages.js
@@ -3,6 +3,7 @@
 // crane, workers, and the builder hero (הבנאי). The game logic drives it through createStages(ctx).
 // 1 unit = 1 amah; +x east, +z south, +y up. Hot loops reuse preallocated objects (no per-frame garbage).
 import * as THREE from 'three';
+import { SCALE } from './game/world/scale.js';   // ── gova167 ──
 import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
 import { buildMaterial, setBuilding, buildDepthMaterial, BUILD_TIME, revealUniforms, jointUniforms, XRAY, xrayCode } from './batch.js';   // ── twin18 ── (XRAY) ── /twin18 ──
 import { rng, makeNoise, smooth, lerp, clamp } from './util.js';
@@ -924,7 +925,7 @@ function tintMaterial() {
    Sources for the look: barefoot on the Temple Mount (Berakhot 9:5, "לא יכנס להר הבית ... במנעלו"); the Herodian ashlar's
    drafted margins and flat boss (the stones of the Western Wall, archaeology); the tools (mallet, hammer, chisel, pick,
    wedges, plumb line): illustration of Roman-period masonry. The tunic, head cloth and sash: illustration. */
-const HERO_S = 1.6;
+const HERO_S = SCALE.hero;   // ── gova167 ── (was 1.6: world/scale.js holds it; 1.6 with no `gova` in the address) ── /gova167 ──
 const HJ = {   // joints in model space (bind pose)
   hips: [0, 1.15, 0], waist: [0, 1.62, 0], neck: [0, 3.0, 0], shL: [0.5, 2.7, 0], elL: [0.5, 2.1, 0], wrL: [0.5, 1.55, 0],
   hipL: [0.2, 1.15, 0], knL: [0.2, 0.63, 0], anL: [0.2, 0.13, 0],
```

## מה לבקש מכם
1. ציון 1–10 לאב־טיפוס כאב־טיפוס (האם הוא עונה על השאלה "האם בגובה אדם המקדש מרשים יותר והמשחק עדיין כיפי וקריא").
2. באגים או סיכונים בקוד (למשל: מה עוד עלול לקרוא ל־minDistance; האם הקטנת כהני המשמרות דרך עטיפת setScalar בטוחה).
3. מה חסר כדי שבעל המשחק יוכל לבחור בין הגרסאות בטלפון.
4. המלצה: איזו גרסה, ולמה. הכלל המנחה: כיף הוא הכלל היחיד; אם יש מקור נצמדים אליו.
רשימת תיקונים אחת שלמה, בלי חזרות.
