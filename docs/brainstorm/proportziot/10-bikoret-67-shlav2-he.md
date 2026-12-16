# ביקורת בנייה (כלל 67): פרופורציות, שלב 2

אתם מבקרים בנייה של משחק תלת־ממד לילדים על בניית בית המקדש (Three.js, טלפוני אנדרואיד במצב רוחב). יחידת העולם = אמה אחת. הבניינים והכלים כבר נאמנים למקור (משנה מידות). הבעיה שנמצאה: הכהן של השחקן היה מוגדל ×1.6 (כ־6 אמות), ולכן המקדש לא נראה עצום לידו.

בסבב הקודם אישרתם אב־טיפוס (Gemini 9, ChatGPT 9.0) עם מתג `?gova=60|40|35|35k`, והמלצתם על 3½ אמות עם 4 כגיבוי. בעל המשחק החליט: "3.5 עם גרסת גיבוי של 4". זה שלב 2: 3½ הופך לברירת המחדל לכל הדמויות.

## מה השתנה (הקוד המלא של השינוי למטה)
1. `scale.js`: `DEFAULT_MODE = '35'`. בלי פרמטר המשחק ב־3½ והמתג מוסתר. `?gova=40` גיבוי, `?gova=60` המצב הישן — הקוד הישן לא נמחק.
2. `actors.js`: `ACTOR_S = SCALE.actor` — הצוותים וההמון נמדדו כ־3.9 אמות בפועל (גובה מודל 3.555 × 1.1), עכשיו 3½ אמיתיות (ADAM / ACTOR_MODEL_H).
3. `hero35.js`: הכהן של שלב ב (glTF) בגודל `SCALE.hero35` (ביחס של הגיבור).
4. בכוונה בלי שינוי: מטפס (h136), הולך (h137), נושאי שערי ניקנור.
5. נשאר מהסבב הקודם: מצלמת המעקב מתקרבת ביחס (CAM.d = 35×יחס×0.92) ומחזיקה מפתח closeCam רק כשהיא שולטת בתצוגה; מצלמות המעשים (director) שומרות את רצפת ה־35 ונשארות זהות בכל המצבים; ראש ×1.08 וידיים ×1.15 דרך עצמות לקריאוּת.

## תוצאות בדיקה
- רובוט על 58 מעשים בשלב א, 60 מול 35, מסך 844×390: 0 שגיאות דף. כמעט בכל המעשים הגיבור מוסתר או שקוף בזמן המעשה ומצלמת המעשה זהה בשני המצבים — אין כשל. שלב 8 בור 1: הגיבור נראה במעשה, 40 פיקסלים במקום 80, באותו גובה של הפועלים לידו. שלבים 5–7: קישורי עבודה נופלים לבור 1 בשני המצבים (עניין ניתוב קיים, לא נסיגה, לא נבדק כאן).
- הליכה בשלב 14: ברירת מחדל מול `?gova=60`: הכהן באותו גודל על המסך (המצלמה מתקרבת), העולם סביבו כפול, הפועלים בגובהו. מרחק מצלמה 18.5 מול 31.4. 0 שגיאות דף.
- טסטים: 1,680 עוברים, 8 נכשלים — אותם 8 ידועים מהגרסה הקודמת (טסטים טקסטואליים ישנים).

## מה אנחנו מבקשים
1. ציון 1–10 לשלב הזה (רצפה 9), ואישור או אי־אישור.
2. רשימה אחת שלמה של תיקונים חובה, אם יש. בלי הצעות לעתיד שאינן חובה.
3. שאלה ממוקדת: האם יש סיכון שהשארנו בכוונה (מטפס/הולך/ניקנור, שלבים 5–7) שמחייב תיקון לפני מסירה?

ענו בעברית, קצר.

## הקוד של השינוי (git diff)
```diff
diff --git a/src/actors.js b/src/actors.js
index 671848e7..f82056ee 100644
--- a/src/actors.js
+++ b/src/actors.js
@@ -20,11 +20,12 @@
 // Items: machta mizrak kaf bazach teni kuz flask limb salt log lamb oil trumpet bread torch cage kinor nevel cymbals
 // staff rope. "limb" is a neutral, non-anatomical portion on a small tray (PROJECT.md §2.9).
 // 1 unit = 1 amah; every model faces +z; no per-frame allocations.
+import { SCALE } from './game/world/scale.js';   // ── gova167 ──
 import * as THREE from 'three';
 import { rigPart, rigMaterial, rigMesh, rigWrite, rigEnd, merge, sph, cyl, rod, box, tube, lathe, lambStatic } from './animals.js';
 
 const P = rigPart;
-export const ACTOR_S = 1.1;          // a touch over life size, for a phone screen
+export const ACTOR_S = SCALE.actor;  // ── gova167 ── (was 1.1, a touch over life size for a phone screen, ≈ 3.9 amot; now 3½ amot, world/scale.js; ?gova=60 keeps 1.1) ── /gova167 ──
 /* ───────────────────────── the human rig ─────────────────────────
    bones 0 robe below the waist · 1 torso · 2 head · 3 left arm · 4 right arm · 5 left foot · 6 right foot
    iA = (walk phase, walk amount, bow, kneel) · iB = (left arm raise, left arm spread, right raise, right spread)
diff --git a/src/avodah/shift/hero35.js b/src/avodah/shift/hero35.js
index b9f35250..ba1e145e 100644
--- a/src/avodah/shift/hero35.js
+++ b/src/avodah/shift/hero35.js
@@ -8,12 +8,13 @@
  *   const K = createHero35({ THREE, scene, S, url, scale }) → K.update(dt) · K.play(name, { once, speed, fade }) · K.stop() ·
  *   K.bone(name) (a THREE.Object3D) · K.handR() / K.handL() / K.head() (world positions) · K.ready (Promise) · K.destroy() · K.state()
  * Never a Divine Name. ── /fable32 ── */
+import { SCALE as G167 } from '../../game/world/scale.js';   // ── gova167 ──
 import * as THREE from 'three';
 import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
 import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
 import KOHEN_URL from '../../../assets/kohen.glb';
 
-export const HERO35 = Object.freeze({ scale: 1.6, yawOff: 0, walkAt: 1.2, runAt: 16, fade: 0.18, walkClip: 'Walking_A', runClip: 'Running_A', idleClip: 'Idle', walkRate: 0.9, runRate: 1.0,
+export const HERO35 = Object.freeze({ scale: G167.hero35 /* ── gova167 ── (was 1.6) ── /gova167 ── */, yawOff: 0, walkAt: 1.2, runAt: 16, fade: 0.18, walkClip: 'Walking_A', runClip: 'Running_A', idleClip: 'Idle', walkRate: 0.9, runRate: 1.0,
   cap: { r: 0.5, h: 0.42, y: 0.98, hex: '#F7F3E8' }, sash: { y: 0.12, r: 0.46, h: 0.34 }, stripes: ['#F1ECE0', '#2A4A9C', '#6B2E8F', '#B1263A'] });
 
 export function createHero35(o = {}) {
diff --git a/src/game/world/scale.js b/src/game/world/scale.js
index db6d3bcc..0d957d89 100644
--- a/src/game/world/scale.js
+++ b/src/game/world/scale.js
@@ -4,18 +4,16 @@
  * The buildings and vessels are already drawn to the sources (1 unit = 1 amah). The people were not one size: the player's
  * kohen 1.6× life (≈ 6 amot), the crews 3.6, the shift's kohanim 2.9. A man is ≈ 3½ amot ("גופו שלש אמות" and the head).
  *
- * THE SWITCH (prototype): `?gova=` in the address.
- *   60  today: the player's kohen 1.6× (the default with no `gova` at all: the game is byte-for-byte what it was)
- *   40  the player's kohen 4 amot (×1.15 over life), the shift's kohanim 3½
- *   35  the player's kohen, his partner and the shift's kohanim 3½ amot
- *   35k as 35 + the WALK camera set to the side (the kohen in a side third); the acts' own (director) cameras are not changed
- * The prototype's scope: the player's kohen, his partner and the shift's kohanim (kohenMesh). Not yet tied to the constant (step 2
- * of the spec): the crowd and crews (actors.js ACTOR_S, ≈ 3.9), stage 13's climber, stage 14's walker, the ship's Nicanor,
- * the shift's animated hero (HERO35).
- * In 40/35/35k (spec §4): his head ×1.08 and hands ×1.15 (the tools in them with the hands: ≈ true size), and his stone at true
- * size (1, not his scale). The follow camera's distance and its floor come closer in the same ratio while it holds the view,
- * so the kohen keeps his size on the screen and the house grows around him; the acts' cameras keep today's floor.
- * With `gova` in the address a small switch shows on the screen, to flip between the four on the phone.
+ * THE GAME'S MODE (ירון 16.12.2026: "3.5 עם גרסת גיבוי של 4"): 3½ amot, with no `gova` in the address.
+ *   35  (default) the player's kohen, his partner, the shift's kohanim, the crowd and crews, the glTF kohen: 3½ amot; his head ×1.08
+ *       and hands ×1.15 (the tools in them ≈ true size); his stone and banker at true size
+ *   40  the backup: the player's kohen (and partner, glTF kohen) 4 amot, everyone else 3½
+ *   60  the old game: the player's kohen 1.6× (≈ 6½ amot), crowd 1.1 (≈ 3.9), shift kohanim 2.9: byte-for-byte what it was
+ *   35k as 35 + the WALK camera set to the side (the prototype's experiment)
+ * With `gova` in the address a small switch shows on the screen. The follow camera comes nearer in the hero's ratio (and lets go of
+ * the orbit's 35-amah floor only while it holds the view), so the kohen keeps his size on the screen and the house grows around him.
+ * Left as they are, by design (the acts draw them at their own close cameras): stage 13's climber (h136), stage 14's walker (h137,
+ * the cells' corridors are sized to him), the ship's Nicanor (h128 HOLD_S, larger to read at the act's lift).
  *
  * Pure: no three.js, no DOM at import time. */
 
@@ -29,24 +27,28 @@ export const ADAM = 3.5;
 /** the crowd's actor model (actors.js, a kohen to the mitznefet's top) in its own units, before ACTOR_S 1.1 (rule 67 round 2,
  *  ChatGPT: 3.555; so the crowd stands ≈ 3.9 amot, a little over the audit's 3.6) */
 export const ACTOR_MODEL_H = 3.555;
+/** the glTF kohen (avodah/shift/hero35.js; the camp, the old shift) was set at 1.6 to stand in for the world's hero at 1.6: it
+ *  shrinks in the hero's own ratio (its model's own height not yet measured by the robot) */
 
 export const MODES = Object.freeze({
-  60: { id: '60', label: '6 אמות (היום)', hero: 1.6, kohen: 1, shoulder: false, headK: 1, handK: 1, wp: 1.6, partner: 1.6 },
-  40: { id: '40', label: '4 אמות', partner: 4.0 / ACTOR_MODEL_H, hero: 4.0 / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: false, headK: 1.08, handK: 1.15, wp: 1 },
-  35: { id: '35', label: '3½ אמות', partner: ADAM / ACTOR_MODEL_H, hero: ADAM / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: false, headK: 1.08, handK: 1.15, wp: 1 },
-  '35k': { id: '35k', label: '3½ + מצלמה מהצד', partner: ADAM / ACTOR_MODEL_H, hero: ADAM / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: true, headK: 1.08, handK: 1.15, wp: 1 },
+  60: { id: '60', label: '6 אמות (היום)', hero: 1.6, kohen: 1, shoulder: false, headK: 1, handK: 1, wp: 1.6, partner: 1.6, actor: 1.1, hero35: 1.6 },
+  40: { id: '40', label: '4 אמות', partner: 4.0 / ACTOR_MODEL_H, hero: 4.0 / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: false, headK: 1.08, handK: 1.15, wp: 1, actor: ADAM / ACTOR_MODEL_H, hero35: 4.0 / HERO_MODEL_H },
+  35: { id: '35', label: '3½ אמות', partner: ADAM / ACTOR_MODEL_H, hero: ADAM / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: false, headK: 1.08, handK: 1.15, wp: 1, actor: ADAM / ACTOR_MODEL_H, hero35: ADAM / HERO_MODEL_H },
+  '35k': { id: '35k', label: '3½ + מצלמה מהצד', partner: ADAM / ACTOR_MODEL_H, hero: ADAM / HERO_MODEL_H, kohen: ADAM / KOHEN_MESH_H, shoulder: true, headK: 1.08, handK: 1.15, wp: 1, actor: ADAM / ACTOR_MODEL_H, hero35: ADAM / HERO_MODEL_H },
 });
 
 const qs = () => { try { return String(globalThis.__QS56 || location.search || '') + String(globalThis.__QH56 || location.hash || ''); } catch (e) { return ''; } };
 const pick = () => { const m = /[?&#]gova=(60|40|35k|35)\b/.exec(qs()); return m ? m[1] : null; };
 
 const ID = pick();
+/** the game's own mode (ירון 16.12.2026: "3.5 עם גרסת גיבוי של 4"): 3½ amot; `?gova=40` the backup, `?gova=60` the old 1.6 */
+export const DEFAULT_MODE = '35';
 const HASH0 = (() => { try { return location.hash || ''; } catch (e) { return ''; } })();   // (main.js clears a deep link's hash after boot: the switch keeps it)
 /** the mode now: { id, label, hero (HERO_S), kohen (kohenMesh's scale), shoulder, cam (the follow camera's distance ×), lab } */
 export const SCALE = Object.freeze({
-  ...(MODES[ID] || MODES[60]),
+  ...(MODES[ID || DEFAULT_MODE]),
   lab: ID != null,
-  cam: (MODES[ID] || MODES[60]).hero / 1.6,
+  cam: MODES[ID || DEFAULT_MODE].hero / 1.6,
 });
 
 /** the lab's switch (only with `gova` in the address): one small pill with the mode now ("גובה: 3½ אמות"); a tap opens the four
```
