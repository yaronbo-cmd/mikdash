# 33 · The kohanim's service: a shot sheet for every station (B2) · 24.12.2026 night

Report only. Nothing in src/, assets/, dist/ was changed. Paths are under `/home/user/mikdash/src/game/`. Judged by the book, `31-bamai-rashi.md`.
All eyes and aims are for a man of 3.5 amot and the page's lens, fov 32 (`../main.js:91`), in world x, y, z. FL = 16 (court), HF = 22 (House floor), TOP = 25 (altar top), women's court = 6.
**Every new eye is worked out from the plan, not yet tried in the page: pass it through the same ray test the older eyes passed (`09-ayin-fizika.md` F9-36) before it is kept.** Evidence is written per kind: FILM / still (p-number) / code.

# A. FIVE THINGS THAT ARE WRONG EVERYWHERE (mend these first: they lift about 60 kinds at once)

| # | What the child sees | Where | What to do |
|---|---|---|---|
| X1 | The kohen in front is smaller than the kohanim behind him | `dmuyot/gova.js:19` (`kit: num \|\| 2.87`) | 3.5. All shots below suppose it |
| X2 | **He works in the air.** For 24 kinds the only work motion is one pose, "bent" (a slow nod of the back over nothing), the same for pouring, sweeping, washing, cutting, sprinkling | `olam/tnu-poal.js:13` (the `set('bent', …)` line) and `works()` line 25 | One helper, `yad7(k, toolId, path)`, built as `grip` in `olam/tnu-machta.js` (his two palms on the handle by `userData.dmutReach`, the tool moves, the hands follow). Six paths: **sweep** (tool's end goes .9 amot side to side), **pour** (vessel tips 0→70°), **scoop** (down, in, up), **cut/stroke** (.5 amot along the thing), **lay** (from chest to the place, let go, hands back), **sprinkle/apply** (dip, arc or finger to the corner). The path's phase is the finger's own progress, so the hand answers within .1 s |
| X3 | He is 8–28 % of the picture's height, or out of it | `world/grid.js` (lines below) | Section B's table |
| X4 | **The picture is covered by its own drawing.** The act is a 2D board in the middle, exactly over the man who does it | the `draw()` of each act (lines below) | Board to the side he turns his back to, at most 30 % of the width; or the finger works straight on the thing in the world (`A.onPlane`), as machta, nerot and panim already do, which are the best three of the series |
| X5 | Joy in the Azarah is a victory cheer with two fists; every second man none | `olam/tnu-poal.js:47` (`'cheer'`, and `if (i > 0 && i % 2) return`) | Every kind of this file: hero `greet` slow (a bow, hands folded, 1.6 s), the partner .3–.9 s after; then back to `idle`. `cheer` only for omer, hakhel, shoeva, bikurim, masuot |

Two more, for partners (they come from `world/people.js:369–425`): **X6** `carry` = walking on the spot (`olam/tnu-ezrach.js:17`, and the clip `t-load` in `dmuyot/tnuot.js:48`): either he really walks his 6–10 amot, sets down, comes back, or he STANDS with the load (clip held at its passing frame, breath .02). **X7** `stand` = `null` = hanging arms: give it `watch` (head and eyes to the hero's contact point, body 15°, a weight shift every 4–8 s, own phase).

# B. THE NEW CAMERAS (eye → aim; "hero" = where he stands, feet; share at 3.5 amot; "off" = angle from his front)

| shot | hero | eye | aim | share | down | off | put it in |
|---|---|---|---|---|---|---|---|
| kiyor work | -60.4, 17.2, 20 | -65.5, 21.7, 28.8 | -60.9, 18.6, 20 | 58 % | 17° | 60° | `world/grid.js:2476` |
| kiyor hands | -60.4, 17.2, 20 | -63.3, 20.6, 26.2 | -60.8, 18.5, 20 | 87 % | 17° | 65° | close-up in `h157/act-kiyor.js:86` |
| deshen heap | -36, 25, -0.6 | -27.2, 29.2, -6.8 | -36, 26.3, -1.5 | 55 % | 16° | 55° | `world/grid.js:127` |
| deshen down | -34, 16, 36 | -22.3, 21.5, 42.8 | -31, 17.2, 34.5 | 44 % | 20° | 57° | `world/grid.js:2478` (down) |
| maaracha | -32.6, 25, -2 | -21.4, 30, 1 | -31.8, 26.5, -2.8 | 51 % | 17° | 58° | `world/grid.js:2479` |
| tapuach | -38, 25, 2 | -27.9, 31, -5.1 | -38, 26.4, 0.3 | 47 % | 22° | 55° | `world/grid.js:2501` |
| maaracha2 | -47, 25, 8.4 | -57.3, 29.6, 11.2 | -47.8, 26.3, 7.7 | 55 % | 18° | 56° | `world/grid.js:2503` |
| dam ring | -45.2, 16, -31.8 | -43.7, 20, -40.4 | -45.8, 17.5, -32.4 | 68 % | 16° | 53° | `world/grid.js:2539` |
| dam corner ne | -19.4, 16, -21.6 | -17, 21, -8.2 | -21, 18.9, -20.3 | 44 % | 9° | 60° | same line |
| dam corner sw | -56.6, 16.6, 15.1 | -59.7, 21.6, 1.8 | -55, 19.3, 13.6 | 44 % | 10° | 60° | same line |
| nituach | -36.8, 16, -57.9 | -32, 20.6, -49.6 | -37.1, 17.9, -57 | 61 % | 16° | 49° | `world/grid.js:2543` |
| haalaa | -33, 25, 1 | -21.1, 30, 3.1 | -32, 26.4, -0.3 | 49 % | 17° | 61° | `world/grid.js:2545` |
| nisuch pour | -47.5, 25, 10.3 | -55.5, 29.2, 14.9 | -48.3, 26.4, 9.8 | 64 % | 17° | 62° | `world/grid.js:2547` |
| nisuch song | -11.5, 16.8, -0.5 | -26.6, 22.3, 6.5 | -15.8, 18.6, -0.5 | 36 % | 16° | 25° | same |
| chatat corner | -24.2, 22, 10.8 | -19.3, 26, 2.3 | -24.6, 24.4, 10.2 | 61 % | 9° | 62° | `world/grid.js:2623` (sovev) |
| magrefa | -57, 16, 0 | -63.7, 20.6, 9.6 | -58.5, 17.4, 0 | 51 % | 16° | 55° | `world/grid.js:131` |
| shaar push | -99.2, 22, 2.2 | -101.6, 26, 9.1 | -98.6, 23.9, 2.6 | 80 % | 16° | 75° | `world/grid.js:2610` (gate); neilah, knafayim alike |
| zahav | -119.7, 22, 0.3 | -124, 25.6, 4.9 | -120.3, 23.9, 0.1 | 94 % | 15° | 60° | `world/grid.js:2613` |
| tzvira/haktara | -119.7, 22, 0.3 | -124, 25.6, 4.9 | -120.3, 23.9, 0.1 | 94 % | 15° | 60° | `h161/act-stations5.js:99` (KNEAR) |
| musafs top | -36, 25, -1 | -23.1, 31, 2.5 | -35, 26.4, -2 | 44 % | 20° | 60° | `world/grid.js:137` |
| musafrc | -38, 17.5, 39 | -27.7, 23.5, 30.4 | -38, 18.9, 37.5 | 44 % | 20° | 50° | `world/grid.js:2661` |
| aravot stood | -23, 16, 17 | -12.9, 20.4, 13.3 | -23, 17.9, 15.8 | 55 % | 13° | 70° | `h164/act-moadim.js:428` (AC) |
| neilah gate | -5.4, 16, 2 | -6.4, 20.6, -9.6 | -4.7, 17.9, 1.8 | 51 % | 13° | 75° | new, for each picked gate `h160/act-lishkot4.js:127` |
| malbish | -71, 16, 53 | -65.3, 19.8, 59.7 | -70.5, 18.2, 53 | 68 % | 11° | 50° | `world/grid.js:123` |
| chavitin | -11.4, 16, 13.6 | -11.4, 20.4, 23.3 | -11.7, 17.7, 13.8 | 61 % | 16° | 56° | `world/grid.js:122` |
| kinim | -36.2, 16, 14.6 | -45.3, 20.2, 17.9 | -36.6, 17.9, 14.3 | 61 % | 13° | 57° | `h159/act-cards3.js:120` |
| asham/todah scale | -14.4, 16, 14.6 | -22.6, 20.4, 21.5 | -15.2, 17.9, 14.3 | 55 % | 13° | 61° | `h159/act-cards3.js:19, 65` |
| nazir | 120.6, 6, 46.6 | 119, 10, 37.5 | 119.8, 7.7, 46.3 | 64 % | 15° | 59° | `world/grid.js:134` |
| bechor | -21, 16, 13 | -18.2, 20.4, 2.7 | -22, 17.4, 12 | 55 % | 16° | 60° | `world/grid.js` card5 yesod |
| payis, gazit, chelki (ring) | men on the ring | -81, 22.5, 58.9 | -81, 17.8, 70.8 | near men 64 %, far 37 % | 22° | into their faces across the ring | `world/grid.js:2499, 2578` |

Rules for all of them: OPEN = the same shot from 1.6 times the distance, ease in 1.2 s; the act's text comes only when it has landed. CLOSING = back to the opening distance in 1.4 s while he bows. Nothing else moves the camera, except where a sheet says so.

# C. THE SHOT SHEETS

Letters: ST story · SG stage · MO motion now → as it should be · CA camera · V verdict · FX fixes in order. "Hero" is the kohen the child plays.

## C1. The morning (h157)

**siyur · the patrol with torches** (FILM, 18 frames)
- ST: in the dark, two kohanim go round with torches and look whether everything is in its place.
- SG: hero alone with the torch raised in his right hand, seen from above and behind; the second one enters behind a beam.
- MO now: he turns for .7 s, then stands with a raised torch and nothing else moves; at a finding the second kohen appears out of nothing and vanishes after 3 s. Should be: the torch arm leads, .3 s later the head, toward what the finger points at (yaw up to 40°, arm forward .5 amot); at a finding he stops, holds the torch over it .6 s, turns his head to his friend; the friend WALKS in from 8 amot (2 s), bends, sets the thing right with his hand on it (`pickup` once, 1.4 s), nods, walks off.
- CA now: `X.track([cx-6.5, FL+13.5, cz+6.8] …)`: 45° down and a roof beam lies across the lower right in every frame, he is 20 %. Working: eye = hero + (−4.5, +5.2, +10.5) in the walking frame (behind his right shoulder, 12 amot, 45 %), aim = hero + 5 ahead, +2.2. Close-up at a finding: 7 amot from the thing, 35° to its side, eye +3.
- V: **re-direct** (size, steepness, a beam on him).
- FX: 1 `h157/act-siyur.js:111` the special north-wall branch: same shot as the rest, from the court's side (+z), eye FL+5.2. 2 `:112` 11→10 back, FL+8→FL+5.2. 3 `:106` second kohen: a path in and out instead of `visible`. 4 torch arm toward the finger (`dmutReach` on the torch).

**kiyor · washing hands and feet** (FILM, 18 frames)
- ST: before any service, the kohen puts his hand on his foot and the water runs on both.
- SG: laver in the middle, hero at the bottom right with his BACK to us and 7–10 amot from the water; the two others bend over dry floor, hands hanging above the stones; the fourth stands with hanging arms by the crane.
- MO now: stands still, hands at his sides, for the whole 6 s; the gold rings of the "feet" lie on the floor beside him and are cut by the lower edge; the stream falls at x −61.3 on empty stones. Should be: steps up to the tap (.8 s); bends (.4 s), right palm ON his right foot, left palm on the left (`dmutReach` to the foot bones + .15 up); the finger's hold turns the tap: the stream falls ON the hands, water runs off the feet as a dark wet patch that grows (r .3→1.1); shakes the hands once, straightens (.8 s). The two partners do the same at the other taps, 1.3 and 2.1 s off.
- CA: working and hands rows of B. Close-up is the act itself: hands, feet, water.
- V: **re-direct** (0 % of the water touches a man).
- FX: 1 `world/grid.js:116` `sB.kiyor.stand` (−53.5) → (−60.4, 20), and `h157/act-kiyor.js:33`. 2 `h157/act-kiyor.js:37` stream over his feet: (hero.x−.5, from tap height to foot, hero.z), not at the laver's middle. 3 `:86` 'bent' → two palms on the feet. 4 the rings follow the foot bones through `A.scr`, `:103` draw. 5 `world/people.js:369` partners to 1.1 from the laver's rim (r 2.3), each before his own tap. 6 `world/grid.js:2476` camera.

**deshen · lifting the ash** (FILM, 18 frames)
- ST: he clears the coals this way and that, takes a panful of the burnt inner ones and sets it by the ramp.
- SG: hero cut in half by the left edge; the bed of coals is a thin line in the middle; a wide empty floor below.
- MO now: he nods up and down with his fingers on BARE STONE, 2 amot from the nearest coal; no pan anywhere; then in the descent he slides and at "place" jumps to (−34, FL, 38). Should be: the long pan in both hands (kli `43-machta-v3`, as machta has it); each swipe pushes the coals .9 amot aside with the pan's edge, sparks from the edge, the red heart opens; scoop: knees 20°, pan in .5 s, up .7 s, glowing coals on it; he turns .5 s, walks down the ramp at ground speed, pan level, a thread of smoke; kneels .8 s, tips it beside the small ramp, a soft grey puff.
- CA: rows "deshen heap", then track down at his side (12 amot, eye +4.5), then "deshen down". Close-up: scoop, 6.5 amot, eye +3.
- V: **re-direct**; most of the cure exists in `olam/tnu-machta.js` and can be used as it is (`machta10`: aside, scoop, grip).
- FX: 1 `h157/act-deshen.js:37` stand at (H.x, TOP, H.z+2.9) with machta10's pan. 2 `:77` walk to the place, no jump. 3 `:113` the spoon icon off. 4 `world/grid.js:127`. 5 the bed: round, 2.6 wide, not a line of 11.

**maaracha · the great pyre** (FILM, 18 frames)
- ST: they lay the big wood logs in two crossed layers and light the great fire.
- SG: a ghost grid lies on the floor; behind it two men with logs, two bending, and a heap of ash bigger than the pyre, in the middle of the picture.
- MO now: the two carriers TREAD ON THE SPOT for all 6 s, logs in arms, never arriving; the benders reach toward each other over nothing; the child's log comes from a picture list at the right and falls into place with nobody. Should be: hero and a partner at the two ends of each log (they are longer than a man): lift from the stack (.25 s strain), four steps, lower together to the knees, let go; the log lands with a knock and rolls 3°. The finger's drag IS their walk. Last: hero kneels, touches the fire in at the side; flame climbs through the gaps in 2 s, both step back .8 amot with a hand before the face.
- CA: row "maaracha"; closing: 26 amot, the fire and four men around.
- V: **re-direct**. The stage is good: four men are there, only nobody lays anything.
- FX: 1 `h157/act-maaracha.js:75` + `:101 addLog`: the log travels between two pairs of hands. 2 `:38` hero at the log's end, partner opposite. 3 X6 for `world/people.js:370`. 4 the ghost grid `:40`: only the ONE next place glows. 5 the ash heap: half its size, 5 amot further back.

**olah · the burnt offering's card** (still p146, code)
- ST: the owner leans both hands on his lamb's head; it is led in; its parts go up in fire.
- MO: the leaning is the heart and it is missed: the owner bends double BESIDE the lamb. Should be: he stands behind its shoulder, both palms between the horns (`dmutReach` = the lamb's head bone, as `h158/act-shelamim.js:97` already does), the back goes down 25°, the lamb's head sinks .1 and it stands still; eyes closed, 2 s.
- CA: `world/grid.js:129` gate view is good in place; the torch stand between us and the kohen goes 3 amot north. Salt and pyre: hero behind the thing, 10 amot.
- V: small fix (gate) / re-direct (salt, pyre from 17–20 amot).
- FX: 1 `h157/act-olah.js:36` build: owner's reach on the head. 2 the torch. 3 the fire phase: use the haalaa shot.

## C2. Lots, light, wood and flock (h158)

**payis, gazit, chelki · the ring of the lots** (payis FILM, 18 frames; stills p130, p157; code)
- ST: they stand in a ring, put out fingers, and the count falls on one of them.
- MO now: seen from the roof (69° down), 8 % high; half of the ring stands with hanging arms, two or three wave an arm in the clip's own time, the finger ICON hangs over the turban and belongs to no hand; the memune in the middle waves without looking at the man counted. At the next lot all are removed and made again in one frame. Should be: each holds one hand forward at chest height with the finger out (`signal`, held, own height ±.15); the counting hand of the memune sweeps from man to man at the count's own pace; the man counted lifts his head and his finger dips .1; the last four beats slower; the chosen one lifts his turban/steps out .8 amot, his neighbours turn to him one after another, he bows.
- CA: B's ring row; at the last four counts ease to 9 amot on the chosen one's half of the ring.
- V: **re-direct** (size and steepness). The game itself is right.
- FX: 1 `world/grid.js:2499` (payis) and `:2578` (gazit; the act's own cam, 28 amot over the ring). 2 `h158/act-payis.js:107` + `h161/act-stations5.js:56` + `h163/act-yachad.js:203`: hand and finger on each man; the icon only at the memune's hand. 3 `h158/act-payis.js:103` men change by walking out, one second. 4 memune `:31` in the ring's middle turns with the count (`rotation.y` to the counted man). 5 the winner gets a floating spoon in a gold disc (`:98`): the memune hands him the real tool of his work, one arm's length, 1.2 s.

**barkai · is there light up to Hevron** (still p129, code)
- ST: the watcher on the wall looks east; the memune asks from below, he answers, the horns sound.
- MO: watchers are statues; one should shade his eyes, lean .3 out, throw an arm to the east at the right moment; the memune cups his hands up to him (call and answer, not both at once). The cup and lamb are icons on the horizon.
- CA: first look (fov 52/zoom) is the finest long view of the series, keep. Blast: 43 amot over an empty court → [SH.x+6, FL+4.6, SH.z+11] → memune's chest, the horns behind him.
- V: small fix. (Its film broke off: judged from still and code.)
- FX: 1 `world/grid.js:2508` blast camera. 2 `h158/act-barkai.js:112` text off the horizon's middle band. 3 `:47` watcher 1 'signal' when light has come. 4 `:49` two trumpeters by him (trumpet7, as sefalim).

**tapuach and maaracha2 · raking the ash, the second pyre** (stills p133, p135; code)
- ST: they rake the ash to the middle of the altar like an apple; then lay the small pyre for the incense.
- MO: tapuach is the only act whose man really follows the finger (`rake()` `h158/act-tapuach.js:110`): good. Missing: the rake's head on the ash with a furrow, and in turning he crosses the heap's rim. Maaracha2: the partner treads on the spot with logs; hero places by picture.
- CA: rows of B (from 27 amot and 35° down to 13 and 11).
- V: tapuach **small fix**, maaracha2 **re-direct** (as maaracha).
- FX: 1 `world/grid.js:2501, 2503`. 2 `h158/act-tapuach.js:34` rake kli in both hands, head at the ash. 3 `:112` done: 'cheer' → 'greet'. 4 `h158/act-maaracha2.js:33` hero = lays with hands. 5 `world/people.js:373`.

**evarim · the parts go up the ramp** (code, still in the album)
- ST: one behind the other they carry the parts up to the altar.
- MO: hero carries the real thing with both hands; the step moves him. Good. The row of eight beside him treads on the spot at fixed places while he passes: they should go up with him, 3.2 apart, own pace.
- CA: follows at 20 amot, 30 %, right for a walk. In phase 'row' it goes to 30 amot over the ramp: 24 amot, eye FL+13.
- V: **small fix**.
- FX: 1 `world/people.js:375` row moves with `D.pos`. 2 `h158/act-evarim.js:91` camera. 3 G24 (known): `:38–39` glowing slabs on the ramp.

**etzim, kelim, tlaim · wood, vessels, lambs** (stills p136–p138; code)
- ST: choose good wood; take out the ninety-three vessels; check the lamb by torchlight.
- MO now: nobody handles anything: logs, vessels and lambs answer the finger alone. etzim: partner frozen half bent (known M12). kelim: a big back fills the front. tlaim: hero is absent; the check is a tap. Should be: etzim: hero turns the log over in both hands before his face, a split shows the worm, throws it to the side or hands it on. kelim: a chain of three hands (shelf → hero → carrier), every drag is one handing-over. tlaim: he kneels, one hand on the lamb's back, the torch in the other; the lamb lifts its head to him.
- CA: all three at 10–11 amot, eye +4.4: etzim [126.5, 10.4, −36.5] → [118.9, 7.8, −43.6]; kelim [−12.6, 20.4, −54.2] → [−19.8, 18.0, −61.8]; tlaim [−17.4, 19.8, −51.2] → [−24.5, 17.0, −57.5].
- V: **re-direct** ×3.
- FX: 1 `h158/act-lishkot.js:39` pickup → turn-the-log. 2 `:153` kelim build: add hero and the chain. 3 `:104` tlaim build: add hero kneeling. 4 `world/people.js:379` the man at (−17.2, −59.2) out of the front. 5 `world/grid.js:119, 120, 2517`.

**shelamim, mincha** (stills p147, p148; code)
- ST: the owner and his peace offering, breast and thigh lifted together; the flour, a handful for the altar.
- MO: shelamim's leaning is right (`:97` hands on the head). The waving should be: owner's hands on the plate, the kohen's hands under them, out-back-up-down together (two pairs of hands, .7 s each way). Mincha: carrier treads on the spot; NO hand goes into the bowl; the closing fist is a drawing. Should be: kohen's right hand goes down into the flour, closes, wipes with the thumb, comes up; a trickle falls back.
- CA: mincha close-up 6 amot: [TB.x+3.4, FL+3.7, TB.z+4.9] → [TB.x, FL+1.9, TB.z]. shelamim 'sort' shows bare floor: aim at the table, 10 amot.
- V: shelamim **small fix**, mincha **re-direct** (its one great moment is not seen).
- FX: 1 `h158/act-mincha.js:109` palm drawing → the man's hand (`dmutReach` in the bowl). 2 `:42` three kohanim walk, not tread. 3 `h158/act-shelamim.js:165` camera for 'sort'. 4 `:126` board to the side.

## C3. The daily offering (h159)

**chavitin · the griddle cakes** (still p145, code)
- ST: he kneads, rolls and fries the cakes that are offered each day.
- MO: 'bent' over the table for all six works; the jug and the comb have no hand. Paths of X2: pour (oil), knead (both palms press .15, 1.1 s), cut, roll between palms, turn on the pan with a flick; the cake lands on the flick's end.
- CA: B row; the hands close-up at the frying: 6.5 amot.
- V: **re-direct**. FX: 1 `world/grid.js:122`. 2 `h159/act-stations3.js:48–49` hero within .7 of the table's edge; stands beside the PAN when it fries (`:62` frame). 3 `:93` boards. 4 the crowd in one line behind: leave three, in depth.

**dam · receiving the blood and the four corners** (FILM, 12 frames; still p140; code)
- ST: he receives in a bowl, walks with it level to the altar, and throws it at two corners.
- SG now: four men, a good size (45–55 %); hero has his back to us and hides the lamb with his own body; the biggest man in the picture is an onlooker at the left who stands ON a ring with hanging arms and does not move in 4 s; the kneeling one kneels before nothing, palms on his thighs. For the corners the camera flies 34 amot off to a corner where NOBODY stands.
- MO now: while the child binds the lamb's feet, hero nods over a tall yellow cylinder (the bowl) and touches neither foot nor lamb; the linen screen pops up whole in one frame, and hero stands in FRONT of it, nodding at cloth. In the walk each tap JUMPS him about .8/STEPS of the way (`:138`, no ease). Should be: hero on his knees holds the two feet together, the kneeling partner winds the cord (two turns, 1.6 s); two men draw the screen along its rail (.8 s, rings run); hero half kneeling BEHIND it, head and shoulders seen over the cloth, bowl held low with both hands; rises .8 s, eyes on the rim; walks at ground speed .6 s a step, the surface tilts with the finger and he leans against it; at the corner he plants the left foot, bowl back .3 s, throws .25 s, a red arc to the lower half of the wall, a mark on two faces; empties the rest at the base, pouring away from himself.
- CA: rows "dam ring", side track (hero + (8, 4.4, −6)), "corner ne", "corner sw".
- V: **re-direct**. FX: 1 `h159/act-stations3.js:135–136` hero moves to the corner with the view. 2 `:138` ease (`x += (want−x)·dt·6`) + walk clip. 3 `:169` strokes → his throw. 4 `:128` own act by phase. 5 `:129` bowl (G12, known: kli 42-mizrak-v3). 6 `world/grid.js:2539`. 7 `world/people.js:382` the man at (−46.8, −29.3) off the ring, 3 amot further, and holding the screen's post.

**nituach · by the marble tables** (FILM, 12 frames; still p141; code)
- ST: each part is separated at its joint, nothing broken, and rinsed at the table.
- MO now: a flat red drawing six amot long, ribs and backbone, lies in the air over the table and over all three workers: hero is a turban behind it, one partner's head comes through its end; the two at the ends bow to the paving stones beside the table with one arm thrown back, the two behind stand with hanging arms. The cut is a yellow line; no hand and no knife come near it, and nothing comes apart. The men are 20–25 % of the height. Should be: left palm on the piece, knife in the right, the finger's line is the blade's way (.5 amot), the piece comes free and he hands it to the kohen at his side, who takes it with both hands. (Wrapped shares as today, nothing bloody.)
- CA: B row, 10 amot, from the hooks' open side.
- V: **re-direct**. FX: 1 `h159/act-stations3.js:225` (side8) the drawing off the men: the real wrapped shares on the table (`share(i)`, already used by haalaa and evarim), the joint shown by a thin gold line on them. 2 `:202` knife in hand, path = finger. 3 the two partners `world/people.js:385` 'bent work' → one takes, one rinses at (−61.5, −62). 4 `world/grid.js:2543`.

**haalaa · the parts on the great fire** (still p142, code)
- ST: they lay the parts on the fire, each where it burns well.
- MO: there is no hero at all: the share FLOATS at the height of a man's chest after the finger, and three carriers tread beside it. Should be: hero stands on the finger's side of the fire with the share on both forearms, walks round its rim as the finger goes, swings back .3 s and throws/lays; it lands .35 s later with sparks; the heat pushes his head back 10°, he lifts a sleeve.
- CA: B row. V: **re-direct**. FX: 1 `h159/act-stations3.js:282, 293` S.load belongs to a kohenMesh's two hands (copy evarim `h158/act-evarim.js:36–37`), man at the nearest point of the pyre's rim. 2 `world/grid.js:2545`. 3 `world/people.js:383` carriers bring him the next one, one at a time.

**nisuch · the libation and the Levites' song** (stills p143, p144; code)
- ST: at the moment he bends to pour the wine, the cloth is waved, the cymbal sounds and the Levites sing.
- MO: the whole chain hangs on one bend, and the pourer never bends: "bow" is an icon. The eight Levites are in one line 3.4 apart (a row the source allows), swaying .045; their hands hold nothing visible in the picture.
- CA now: pour 20 amot; song 46 amot over an empty altar floor, Levites tiny at the edge. Rows "nisuch pour" and "nisuch song"; the song phase must hold BOTH: a cut from the pourer's bend (1.2 s) to the Levites is allowed here, two places that cannot be joined.
- V: **re-direct**; it is the best scene of the day and it is not seen.
- FX: 1 `world/grid.js:2547` song. 2 `h159/act-stations3.js:348` hero: back 35° down over 1.0 s while the finger tilts, flask in both hands, stream into the bowl. 3 `world/people.js:384` the memune waves the cloth ONCE, up→down 1.2 s, at the bend (today 'signal' goes on forever). 4 `:349` 12 Levites, ±.4 depth, harps and lyres in hand; mouths/heads up on the phrase; hands on strings, right hand 1.8–2.4 Hz each his own.

**todah, asham, kinim, shayara** (stills p153, p154; code)
- todah/asham: the owner stands like a picture beside the animal; the scale's pan sinks alone. He should put the coins/loaves in with his hand, step back, look at the pan. CA: B "scale". V: **small fix**. FX: `h159/act-cards3.js:26, 72`; `world/people.js:388, 386`; boards `:43, :93`.
- kinim: bare floor and a screen 28 amot off; hero jumps between two places (`h159/act-cards3.js:128`). He should hold the bird in both hands against his chest, it looks about, he turns behind the screen. CA: B "kinim". V: **re-direct**. FX: `:127–128`, `:151`.
- shayara: a map game, nobody acts; keep it, but open with 2 s of a real wagon and driver at the gate. V: **small fix**. FX: `h159/act-lishkot3.js:193, 214`.

**chotamot, malbish, avtinas** (stills p150–p152; code)
- chotamot: officer at a table, buyers in a queue: good. The seal should pass from hand to hand: he puts it in the buyer's palm. CA from 16 to 10 amot. V: **small fix**. FX `world/grid.js:121`, `h159/act-lishkot3.js:32, 46`.
- malbish: the wall fills the left half, the man is beside a post, and the dressing is done on a paper doll. He should dress HIM: finger brings the tunic, he puts his arms up into it; the sash goes round three times while he turns .5 s each; the turban last with his own two hands. CA: B "malbish". V: **re-direct**. FX: 1 `world/grid.js:123`. 2 `h159/act-lishkot3.js:105–110` doll → the man. 3 `:90` arms.
- avtinas: seen from straight above: a turban and two hands in the air; his act is called 'bent work', which no clip answers to (known M6), so he stands. Should be: both hands on the pestle, pestle in the mortar: pound = up .5 drop .12; circle = hips and shoulders go round; the second kohen says the measure with a hand's beat. CA: [−42, 20.4, 55.2] → [−37, 17.8, 60.2] (8 amot, 40° off his front, from the open court). V: **re-direct**. FX `h159/act-lishkot3.js:160` ('bent' at once; then reach on the pestle), `:156` cam, `:173`.

## C4. The House and the altar (h160)

**shaar, knafayim, neilah · the great leaves** (shaar FILM, 12 frames; stills p155, p165; code)
- ST: with two keys the great gate is opened, and its voice is heard far away; at night seven gates are locked.
- MO now: both men already push and MARCH on one spot (known M2) while the child is still turning the KEY and drawing the BOLT: three acts, one motion, nobody holds a key; their palms stop .3–.5 amot short of the gold; the near one is cut at the thighs by the lower edge; the gold leaf fills 60 % of the picture and nothing on it moves. In the third act the leaf slides from under their palms; at neilah hero runs at the air by the slab and then the camera leaves for 335 amot, where he is one point. Should be: hands flat at chest height on the leaf, .5–.8 s of strain (knees 25°, head low) with NOTHING moving, a crack of light, then leaf and men move as one: his x/z = leaf's point at r .8 of its width, every frame; steps at ground speed; the light falls on their faces; at the wall he stops it with both hands. One man to each leaf.
- CA: shaar opening: key view (good, 9.6 amot); working "shaar push"; peak: from OUTSIDE [−84, 26, 6] → [−98, 26, 0], the leaves part and the two men stand in the light. neilah: "neilah gate", moved to each picked gate; the night view of 335 only as the first 2 s and the last 2.
- V: **re-direct** ×3.
- FX: 1 `h160/act-stations4.js:41, 48` hero and a second man bound to `S.piv[i]`. 2 `world/grid.js:2610`. 3 `h160/act-lishkot4.js:126, 136` cam per gate `D.cur` (d 12), hero walks to it (6–10 amot are seen, the rest cut). 4 `h163/act-yachad.js:156` + `world/people.js:417`. 5 push clip only in phase 'gate' and while the leaf's speed > 0 (`olam/tnu-poal.js:14` sets 'push' for the whole act; `world/people.js` the partner's `lever`): key = one man, arm through the hatch to the shoulder, cheek on the wood, turns (.6 s); bolt = two hands on the bar, it slides with the finger, drawn on the bar itself, not as a meter in the air (`:84`).

**zahav, tzvira, haktara · at the golden altar** (haktara FILM, 12 frames; stills p158, p161, p162; code)
- ST: he clears the ash with his hands; another spreads the coals; he who has never done it lays the incense and all withdraw.
- MO now: the top of the altar as a flat square seen from above, no man in the picture; the act OPENS with "withdraw": three men of 12 % beside a fourth, at the far top of a picture that is three quarters bare steps; they stand 1–2 s, then walk off one by one with their BACKS to the House. Should be: his chest, two hands and face over the coals, the light from BELOW on his beard; zahav: sweeps the ash with cupped palms into the basket (`48-teni-v3`, already there); tzvira: presses with the pan's underside, bows, goes backward; haktara: spoon tips into his palms, the palms sink over the far side and come toward him (every grain further from him first is the act's own rule), a pillar of smoke rises straight past his face; he bows 1.5 s and walks out BACKWARD, face to the altar.
- CA: row "zahav / haktara" 6.5 amot. The finger keeps working on the altar's top: the plane is found by `A.onPlane`. Peak: slow rise with the smoke, 1.5 amot in 2 s.
- V: **re-direct** ×3. Highest worth in the file: the holiest moments have no person in them.
- FX: 1 `h161/act-stations5.js:99` KNEAR, `:158–160`. 2 `world/grid.js:2613`. 3 `h160/act-stations4.js:135`, `h161/act-stations5.js:107, 161` stand (KE.x+1.3, KE.z+.3), hands to the altar's top (`dmutReach`). 4 `h160/act-stations4.js:159`, `h161/act-stations5.js:132, 192` boards off the middle. 5 `:165` withdraw: backwards (rotation.y −π/2, not +), camera [−60, 21, −9] → [−73, 23.4, 0], 16 amot.

**nerot, menorah** (stills p159, p164; code)
- ST: he trims and lights the seven lamps, standing on the stone.
- MO: the hand really goes to the lamp (`lampHand`). This is the model for the others. Missing: the wick catching (.4 s blue, then gold), his other hand sheltering the flame, and a step back to look.
- V: **good**. FX: 1 joy: bow (X5). 2 `h161/act-stations5.js:273` left hand near the flame. 3 one eased push-in at lamp five.

**machta** (still p160, code; tnu-machta.js)
- ST: he scoops coals with the silver pan and pours them into the gold one below.
- MO: real pan, real hands, real coals: the best worked act. The walk down between the two pictures is a cut; the partner with the gold pan faces us stiffly.
- V: **good / small fix**. FX: 1 `h160/act-stations4.js:281` grid board over the men → side. 2 partner bends his knees as the pan fills. 3 3 s of his walk down the ramp between 'top' and 'foot' (`:263`).

**magrefa** (still p139, code)
- ST: he throws the great shovel between the Ulam and the altar, and its sound calls everybody.
- MO now: a drawn field of tiles, a pick icon flies over it; the kohen (half of him at the right edge) has no shovel and does not throw. Should be: hero faces west, the shovel in both hands; finger back = he winds up, trunk 40° away, weight on the back foot; release = step, swing .25 s, let go; the shovel turns once, lands with a bounce of .4 and .1, slides, a ring of dust; the sound; far kohanim turn their heads one after another and start to run.
- CA: B "magrefa" (from the north, so the flight goes across the picture); peak: the landing at 9 amot.
- V: **re-direct**; every child would want to do this one. FX: 1 `h160/act-stations4.js:321` shovel in his hands + throw. 2 `:333–345` icon and tiles → the real floor, marks on the stones by `A.onPlane`. 3 `world/grid.js:131`.

**chatat, yoledet** (stills p149, p169; code)
- chatat: a numbered square drawn over the altar; the kohen is somewhere on the sovev. ST: he goes round the four corners and puts it with his finger on each horn. MO: walks 27 amot along the sovev (cut to 3 s), dips the finger in the bowl held in the left, wipes it on the corner, wipes the finger on the rim. CA: row "chatat corner", mirrored for each. V: **re-direct**. FX `h160/act-cards4.js:25, 35, 46`; `world/grid.js:2623`.
- yoledet: small women seen from above; the mother should hold the baby/the birds and give them hand to hand. CA: from [−17,27,7] (40° down) to [−14.4, 20.4, 5.8] → [−6, 17.6, 1]. V: **re-direct**. FX `world/grid.js:112` (the `gate` view, which serves chatat, yoledet, metzora, bechor, regel: ONE number, five kinds), `h160/act-cards4.js:72, 81`.

**lechem, benachiya, shichin, ama** (stills p171; code)
- lechem: four men bent over dough: knead with palms, the shovel into the oven, hands on its handle. CA 18.7 → 10. V: **re-direct**. FX `h160/act-lishkot4.js:53, 69`, `world/grid.js` `lechem.cam`, `world/people.js:400` (four with one pose: knead / carry / oven / watch).
- benachiya: hero does not act: he should hold the cup to the light and hand it to the man on the bench. V: **re-direct**. FX `:90, 102`.
- shichin, ama: plans of water; no person acts. Keep the plan small at the side and let two men dig / open the sluice in the picture. V: **re-direct** (no person at all). FX `h160/act-lishkot4.js:167, 181, 199, 216`.

## C5. Cards, chambers, blessing (h161)

**birkat · the priestly blessing** (still p163, code): row on the steps, hands lifted: the source's own row, good size. Small life: heads bowed, sleeves ±.03, voices left to right; the people below bow, own time. V: **good**. FX: 1 `h161/act-stations5.js:246` letters above the heads, never over hands. 2 end: hands sink one after another, .15 s apart.

**nazir, metzora, bechor, tzeruf** (stills p168, p170, p175; code)
- nazir: the man is cut by the lower edge at his pot. ST: he shaves his hair and puts it under the pot. MO: he kneels, hand opens over the fire, hair flares .3 s. CA: B "nazir". V **re-direct**. FX `world/grid.js:134`, `h161/act-cards5.js:35, 66`.
- metzora: a good man, good size when the gate view is lowered; the rings on ear, thumb and toe should be a kohen's finger touching them: put a kohen opposite, 1.3 off, reach to the ear/hand/foot. V **small fix**. FX `h161/act-cards5.js:105, 119`, `world/grid.js:112`.
- bechor: people small and all walking away. CA: B "bechor". Pour at the base: X2 pour. V **re-direct**. FX `h161/act-cards5.js:149, 157`, `world/people.js:403`.
- tzeruf: a table of cards, nobody. A kohen and an owner behind the table who point at the card just chosen. V **small fix**. FX `:176, 192`.

**parochet** (code; G02 known): ST: a tear is found and mended. MO: hero 3 amot from a flat violet box; needle is a drawing. He should hold the cloth's edge with the left, the right goes in and out along the finger's way; the cloth is a hanging sheet that dents (.1) at each stitch. The two women kneeling at it (`world/people.js:408`) are good company: give them two ends of the hem. CA 7 amot: good distance. V **re-direct** (the thing itself). FX `h161/act-lishkot5.js:30, 44`.

**karoz** (still p156, code): crier on the step and people who answer: good idea, he is small in the middle. CA: [KZ.at.x−7, FL+5, KZ.at.z+9.5] → his chest; 45 %. He cups his hands, chest goes out, .2 s breath before the call; groups answer by walking, near ones first. V **small fix**. FX `h161/act-lishkot5.js` KZ7 cam (`:71–80`), `world/people.js:407`.

**drachim, tzon, masuot, regluach** (stills p166, p167, p180; code): boards and maps with no person. Not faults of motion, but four games in which no one is seen. The least: a living strip of the same work behind the board (a road gang of three with hoes; a shepherd at the sheep gate counting with his staff; the man on the hill waving the torch, up-down, side to side; a family at its table), 40 % of the picture. V **re-direct** as scenes, low rank. FX `h161/act-lishkot5.js:121, 145`; `h162/act-rc-regel.js:92, 117` (torch in a man's hands: the whole message is his swing); `:255`.

## C6. Sabbath and festivals (h162, h163, h164)

**tekiot, tekiotrh** (stills p186, p187; code): tekiotrh **good**: 9 amot, horn at the lips, own order. tekiot: he blows with his back to us in the lower corner and the camera looks 120 amot away. CA: [−285.2, 38.6, 391.5] → [−291.6, 36.4, 399.2], 45°, 9 amot, the city behind him; turn to the city only at the peak. V **small fix**. FX `h162/act-shabbat.js:42`. Chest fills .4 s before each blast, cheeks/shoulders; ring of birds rises on the long one.

**panim · the changing of the showbread** (still p172, code): ST: these draw the old, those lay the new, and the table is never empty. Two living men and the real table: right. The four with loads behind tread on the spot (X6) and stand in one cluster; the two lines should be two rows by the source, 2.4 apart, waiting still, moving up one place at each change. V **small fix**. FX `world/people.js:411`, `h162/act-shabbat.js:108`.

**chaluka, kitot** (stills p173, p177; code): chaluka **good** (hands held out by who is still owed; loaf goes from hand to hand). kitot (fresh still, 20:48): best size of the series (38 %), faces seen; but only the first man holds a bowl, and it hangs between his open palms; the other four stand in the middle of a step with hanging arms, two with their backs to the bowl: a full one passes right to left, the empty back; each man: receive (.3), turn (.35), give (.3), eyes on the bowl. V **small fix**. FX `h162/act-chag.js:61` (`dmutReach` = bowl's place while it is within 1.6 of him), `:87`.

**musafs, musafrc** (stills p174, p179; code): from 55 and 41 amot; two boards with small dolls; men GLIDE by `D.prog` without a load; the bull's 24 carriers are dolls in a line. Should be: near row walks with his load along the lane, second row behind; musafrc: hero with the first share going up the ramp and 23 real ones behind him, two and two, 3 apart (a long row the source orders: heads and pace differ). CA: "musafs top", lane shot = follow at 14; "musafrc". V **re-direct** ×2. FX 1 `world/grid.js:137, 2661`. 2 `h162/act-shabbat.js:132, 144` load in hand, walk clip by speed. 3 `h162/act-rc-regel.js:30, 60` row = crowd figures, not drawings. 4 boards `h162/act-shabbat.js:159`.

**sefalim · water and wine** (FILM, 12 frames; still p182; code): ST: the golden flask from the Shiloach; horns at the gate; two bowls on the altar emptied together. Size good in both pictures (40–50 %). Faults: 1 at 2.3 s a SECOND man with a golden flask appears beside the hero out of nothing (the partners' table brings its own bearer, `world/people.js:416`, first man) and so there are four trumpets, one of them pointing at the ground; they blow from the first frame, before anybody comes through the gate; 2 hero steps for 3 s and hardly advances, his feet slide; 3 then in ONE frame he is on the altar; 4 there he holds the flask before his own face, his head under the text line; 5 the two real cups stand 3 amot from him at the lower left and nothing goes into them: the water goes into a DRAWN cup over the floor. (The three frozen men: known M23.) Should be: elbow up, flask at chest height, neck to the bowl's lip, real stream .06 thick into the real silver bowl (there on the altar); the people below call "lift your hand" and he lifts it: that lift is the joke, the child must see it. V **re-direct**. FX 0 `world/people.js:416` drop the bearer and three blowers (the act has its own, `h162/act-chag.js:221`). 1 `h162/act-chag.js:228–229` hero .8 from the real cups and facing them; flask over the cup's lip: (cups.x, floor+1.9), tip 1.1 not 1.5, tilted away from his face. Eye 9 amot, +4, from the cups' free side, head under the text by .4 of his height. 2 `:254–270` drawn bowls → the two real ones side by side, eye 6 amot. 3 `:222`. 4 `:237` the horns lift only at the gate.

**omer · the reaping** (still p178, code): evening field, three sickles, a crowd answering: the finest stage of the series. Hero has his back to us and bends with no sickle in hand; the crowd cheers on. After the field come drawn boards (roast, grind, sieve). V **small fix** (field) / **re-direct** (boards). FX 1 `h162/act-chag.js:122` sickle in the right, a bunch in the left, swing .35 s = the finger's stroke, sheaf stays in the left hand. 2 `:129` 'cheer' → 'signal' once, then back (known M24). 3 `:142` eye round to his right front [OF+9, y+4.6, OF−3]. 4 `:180–186` one man at the mill, one at the sieve beside the board.

**regel, pesach2, pach, maftechot, mafteach, madaf** (stills p176, p185, p190; code)
- regel: two boards hide the family. Lower the gate view (`world/grid.js:138`), one board, right third. Family: father points, the child pulls the lamb. V **re-direct**. FX `h162/act-rc-regel.js:154, 189`.
- pesach2: queue at a gate, he answers each: good. V **small fix**: hero turns his head to who speaks, hand open/closed; the one answered goes in. FX `h164/act-shana.js:289–291`.
- pach: from 28 amot, no hero; three bend over nothing. ST: one small sealed flask is found. He lifts jar after jar to the lamp, puts down the broken, holds up the one: the only light in the picture. CA 8 amot at the shelf. V **re-direct**. FX `h162/act-chag.js:274, 314`, `world/grid.js:2668`, `world/people.js:415`.
- mafteach **small fix** (kneels, lifts the slab by its ring; reach on the ring `h163/act-yachad.js:241`); maftechot **small fix** (keys thrown/given hand to hand, both hands visible `:290, 306`); madaf **re-direct**: two men beside a shelf with their arms down while loads pass: each puts and takes with both hands, eyes meet once (`:86–87, 124`), shot 12 instead of 22–26 amot (`world/grid.js:139`).

**shtei, bikurim** (stills p181, p193; code): the board of dough covers all, hero stands by a brown box (G09 known) 3 amot away; bikurim's people are covered by the drawn basket, heads stick out over a table. shtei: two men, four hands on one dough, the horns pinched at the corners; the waving with hands under. bikurim: the owner's hands on the basket, the kohen's hand beneath, out-back-up-down; the procession with ox and flute on the road, seen at 16, not 66 amot. V **re-direct** ×2. FX `h164/act-moadim.js:98, 142` and `:208, 252`; `world/grid.js:2727, 2729`; `world/people.js:420–421`.

**yk · the prostration** (still p188, code): the wave of bows through the rows is right and moving. The rest is a drawn desert (the goat's way). V **small fix**. FX: 1 each row .12–.3 s after the one before, rise slower than fall (1.6 s), nobody rises first alone. 2 `h164/act-moadim.js:384` the desert board: a man with the goat in a real strip of land.

**aravot · willows at the altar** (FILM, 12 frames; still p183; code): ST: tall willows are stood up at the altar's sides, bent over its top; they go round. MO now: the willow stands and leans by itself, a hand ICON on it, a flat branch drawn over the picture; three kohanim stroll away from it with their backs to us and forty people in a line look at nothing; nobody at all is at the branch, and the court is empty exactly where the work is; a green cylinder for the ones already stood (G10 known). Should be: hero holds the branch (11 amot!) with both hands at 1.2 and 2.2 up, walks it up hand over hand, foot against its base, the top falls over the altar's edge with a rustle, leaves drop; a second man holds the base. CA: B "aravot stood", opening AC with a man in it. V **re-direct**. FX 1 `h164/act-moadim.js:452` hero + helper; 2 `:525` icon off, `dmutReach` = the points S.g and S.g+1; 3 `:428` AC; 4 `:492`; 5 the ring of 22 (`:470`): two paces, not one circle in step.

**shoeva · the lamps of the rejoicing** (FILM, 12 frames; still p184; code): the young kohen rises up the ladder at 26 %, his back to us, BOTH HANDS HANGING: he holds no rung; the jar, as big as his chest, floats beside his hip without a hand; the text lies over the ladder's upper part, where he is going, and higher up his head leaves the picture. The feast below is alive and good. Should be: the jar on the left shoulder, left hand on its neck, right hand and feet on the rungs (hand and foot opposite); looks down once at half way; pours at the top with both hands, sways; lights, the glow runs over the court below and the crowd lifts its faces. CA: eye [p.x+8.5, p.y+3.5, p.z+7.5], aim p.y+2.0 (from 12.5/6.5/12). Juggle: hero in front of the crowd, torches real (his hand under each). V **re-direct** (worth it). FX 0 `h164/act-shana.js:113` a `dmutReach` for the right hand (and the left at a rest): the rung nearest to his chest, changing hand at each step. 1 `:114` jar → his left shoulder, .9 high, not 1.5. 2 `:81`. 3 `:152–173` boards.

**parim, kupot, hakhel, knafayim** (stills p189, p191, p192; code)
- parim: a round board covers the room; four stand. Hero points at a ram's place with a rod, the elders bend over the same table and disagree with hands. V **re-direct** low rank. FX `h164/act-shana.js:214, 255`, `world/people.js:424`.
- kupot: he should come out with hands open and sleeves shaken, dip the measure in the basket, both hands. V **small fix**. FX `:378, 449`, `world/grid.js:142`.
- hakhel: the platform and the nation are good; the king is small; the scroll passes from hand to hand as a drawing. It should go chazan → head → segan → gadol → king, each receives with two hands and a small bow, .9 s each; the king stands while he takes it, sits/stands to read. CA for the handing: 12 amot, eye 6+5. V **small fix**. FX `:541, 585`, `world/grid.js:128`, `world/people.js:422`.

# D. THE TWELVE A CHILD WOULD SEE FIRST

1. **The golden altar has no kohen in it** (zahav, tzvira, haktara): bring the eye down to 6.5 amot from his front: `h161/act-stations5.js:99, 158–160`, `world/grid.js:2613`.
2. **He washes beside the water, not in it** (kiyor): `world/grid.js:116`, `h157/act-kiyor.js:37, 86`.
3. **He gathers coals from a bare stone with empty fingers** (deshen): machta10's pan, stand and scoop: `h157/act-deshen.js:37`.
4. **Porters who walk and never arrive** (maaracha, maaracha2, haalaa, evarim, etzim, kelim, mincha, todah, panim, shtei, bikurim, hakhel): `olam/tnu-ezrach.js:17`, `dmuyot/tnuot.js:48`.
5. **Things that fly by themselves**: the share of haalaa `h159/act-stations3.js:282, 293`; the logs `h157/act-maaracha.js:75, 101`; the jar of shoeva `h164/act-shana.js:114`; the willow `h164/act-moadim.js:525`.
6. **The great shovel is a small drawing and nobody throws it** (magrefa): `h160/act-stations4.js:321, 333–345`.
7. **The gate runs from under the hands, the feet march in place** (shaar, neilah, knafayim): `h160/act-stations4.js:41, 48`.
8. **The blood is thrown at the corner with nobody there** (dam): `h159/act-stations3.js:135–138`.
9. **The pourer does not bow and the Levites are ants** (nisuch): `h159/act-stations3.js:348`, `world/grid.js:2547`.
10. **The lots from the roof**: ring at 8 % and drawn fingers (payis, gazit, chelki): `world/grid.js:2499, 2578`, `h158/act-payis.js:107`.
11. **A board over the man who works** (nituach `h159/act-stations3.js:225`, shtei `h164/act-moadim.js:142`, bikurim `:252`, regel `h162/act-rc-regel.js:189`, musafs `h162/act-shabbat.js:159`, omer `h162/act-chag.js:176`, chatat `h160/act-cards4.js:46`).
12. **The hero is a head shorter than those behind him, and rejoices with fists in the Azarah**: `dmuyot/gova.js:19`, `olam/tnu-poal.js:47`.

Order of work I would give: X1 → X2 helper (tnu-machta's grip made general) → cameras of B in one pass with the ray test → X6, X7 → then the stations 1, 2, 3, 6, 8, 9 of this list one by one, each filmed.

# E. ALL KINDS IN ONE TABLE

| kind | seen by | verdict | main fix |
|---|---|---|---|
| siyur | film | re-direct | `h157/act-siyur.js:111` the steep view under a beam |
| kiyor | film | re-direct | `world/grid.js:116` stand at the tap; `h157/act-kiyor.js:37, 86` |
| deshen | film | re-direct | `h157/act-deshen.js:37` stand + real pan |
| maaracha | film | re-direct | `h157/act-maaracha.js:75, 101` logs in two men's hands |
| payis | film | re-direct | `world/grid.js:2499`; `h158/act-payis.js:107` |
| olah | still | small fix (gate), re-direct (fire) | `h157/act-olah.js:36` hands on the head |
| barkai | still | small fix | `world/grid.js:2508` blast camera |
| tapuach | still | small fix | `world/grid.js:2501`; rake in hand `h158/act-tapuach.js:34` |
| maaracha2 | still | re-direct | `h158/act-maaracha2.js:33`; `world/grid.js:2503` |
| evarim | code | small fix | `world/people.js:375` the row climbs with him |
| shelamim | still | small fix | `h158/act-shelamim.js:165` 'sort' camera |
| mincha | still | re-direct | `h158/act-mincha.js:109` the real hand in the bowl |
| etzim | still | re-direct | `h158/act-lishkot.js:39` |
| tlaim | still | re-direct | `h158/act-lishkot.js:104` hero kneels by the lamb |
| kelim | still | re-direct | `h158/act-lishkot.js:153` chain of hands |
| chavitin | still | re-direct | `h159/act-stations3.js:48`; `world/grid.js:122` |
| dam | film | re-direct | `h159/act-stations3.js:135–138` |
| nituach | film | re-direct | `h159/act-stations3.js:225` board aside |
| haalaa | still | re-direct | `h159/act-stations3.js:282, 293` hero carries it |
| nisuch | still | re-direct | `h159/act-stations3.js:348`; `world/grid.js:2547` |
| todah | code | small fix | `h159/act-cards3.js:26` |
| asham | code | small fix | `h159/act-cards3.js:72` |
| kinim | still | re-direct | `h159/act-cards3.js:127–128` |
| chotamot | still | small fix | `world/grid.js:121` |
| malbish | still | re-direct | `h159/act-lishkot3.js:105–110`; `world/grid.js:123` |
| avtinas | still | re-direct | `h159/act-lishkot3.js:157, 160` |
| shayara | still | small fix | `h159/act-lishkot3.js:192–193` 2 s of a real wagon |
| shaar | film | re-direct | `h160/act-stations4.js:41, 48` |
| zahav | still | re-direct | `world/grid.js:2613`; `h160/act-stations4.js:135` |
| nerot | still | good | bow at the end |
| machta | still | good / small fix | `h160/act-stations4.js:281` board aside |
| magrefa | still | re-direct | `h160/act-stations4.js:321, 333–345` |
| chatat | still | re-direct | `h160/act-cards4.js:25, 46`; `world/grid.js:2623` |
| yoledet | still | re-direct | `world/grid.js:112`; `h160/act-cards4.js:72` |
| lechem | still | re-direct | `h160/act-lishkot4.js:53` |
| benachiya | code | re-direct | `h160/act-lishkot4.js:90` |
| neilah | still | re-direct | `h160/act-lishkot4.js:127, 136` a camera at each gate |
| shichin | code | re-direct | `h160/act-lishkot4.js:172` people beside the plan |
| ama | code | re-direct | `h160/act-lishkot4.js:204` the same |
| gazit | still | re-direct | `world/grid.js:2578`; `h161/act-stations5.js:56` |
| tzvira | still | re-direct | `h161/act-stations5.js:99, 107` |
| haktara | film | re-direct | `h161/act-stations5.js:99, 160–161, 165` |
| birkat | still | good | `h161/act-stations5.js:246` letters off the hands |
| menorah | still | good | `h161/act-stations5.js:273` second hand by the flame |
| nazir | still | re-direct | `world/grid.js:134`; `h161/act-cards5.js:35` |
| metzora | still | small fix | `h161/act-cards5.js:105` a kohen opposite |
| bechor | still | re-direct | `h161/act-cards5.js:149` |
| tzeruf | code | small fix | `h161/act-cards5.js:192` |
| parochet | code | re-direct | `h161/act-lishkot5.js:30, 44` |
| karoz | still | small fix | `h161/act-lishkot5.js:64` |
| drachim | still | re-direct (low) | `h161/act-lishkot5.js:112, 121` |
| tzon | still | re-direct (low) | `h161/act-lishkot5.js:140, 145` |
| tekiot | still | small fix | `h162/act-shabbat.js:42` |
| panim | still | small fix | `world/people.js:411` |
| musafs | still | re-direct | `world/grid.js:137`; `h162/act-shabbat.js:144` |
| chaluka | still | good | - |
| musafrc | still | re-direct | `h162/act-rc-regel.js:30, 60`; `world/grid.js:2661` |
| kitot | still | good / small fix | `h162/act-chag.js:61` hands on the bowls |
| omer | still | small fix (field), re-direct (boards) | `h162/act-chag.js:122, 142` |
| regel | still | re-direct | `h162/act-rc-regel.js:189`; `world/grid.js:138` |
| sefalim | film | re-direct | `h162/act-chag.js:229, 254–270` |
| pach | still | re-direct | `h162/act-chag.js:274, 314` |
| masuot | still | re-direct (low) | `h162/act-rc-regel.js:91–92` |
| regluach | code | re-direct (low) | `h162/act-rc-regel.js:255` |
| shtei | still | re-direct | `h164/act-moadim.js:98, 142` |
| bikurim | still | re-direct | `h164/act-moadim.js:208, 252` |
| tekiotrh | still | good | - |
| yk | still | small fix | `h164/act-moadim.js:384` |
| aravot | film | re-direct | `h164/act-moadim.js:428, 452, 525` |
| shoeva | film | re-direct | `h164/act-shana.js:81, 114` |
| parim | still | re-direct (low) | `h164/act-shana.js:255` |
| pesach2 | still | small fix | `h164/act-shana.js:289` |
| kupot | still | small fix | `h164/act-shana.js:378` |
| hakhel | still | small fix | `h164/act-shana.js:585` |
| madaf | code | re-direct | `h163/act-yachad.js:86–87` |
| knafayim | code | re-direct | `h163/act-yachad.js:156` |
| chelki | code | re-direct | `h163/act-yachad.js:201, 203` |
| mafteach | code | small fix | `h163/act-yachad.js:241` |
| maftechot | code | small fix | `h163/act-yachad.js:290` |

# F. WHAT THIS IS BUILT ON

- **FILM (real motion, frame by frame, 4–6 s each):** siyur, kiyor, deshen, maaracha, payis, shaar, dam, haktara (only its opening, the withdrawing), nituach, sefalim, aravot, shoeva. Sheets of frames: `/tmp/BM/2/a`, `/b`, `/c`. Only level 1 and only the act's first phases were filmed; later phases are from code.
- **Stills only (the numbered album, p128–p193) with the code read:** all kinds marked "still" in E. A still cannot show rhythm, sliding feet or the time an act takes: where these are named without a film, they come from the code.
- **Code only:** the kinds marked "code" in E.
- **Not done:** no new camera of B was tried in the page; no kind of level 2 or 3; sound was not heard; the phone's shape was not checked. barkai, kitot and haalaa were on the film list, and their films broke off.
- Known findings of `21-tnuot.md` (M…) and `22-glilim.md` (G…) are only named here, not counted again.
