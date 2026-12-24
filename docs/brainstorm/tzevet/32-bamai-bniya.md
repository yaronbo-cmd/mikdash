# 32 · Building works, stages 0–15: shot sheets (B1)

Report only; nothing in src was changed. Judged by the digest of 31-bamai-rashi.md.

**Evidence tags.** FILM = I filmed it and watched the frames; STILL = numbered still(s) pNNN plus code; CODE = code only.
**Every eye/aim/fov proposed here is computed for a 3.5-amah man and has not been rendered.** Film each once before merging.
File paths are relative to `src/game/`.

**How far to trust the stills.** For gvul the stills showed an empty place and the film showed two people well placed. So "nobody is there" from a still alone may be the moment, not the act. Where I write it, the code confirms the hero is hidden (line given), but film each such work before rebuilding it.

## A. How to read the sheets

**Named shots.** W = the contact point (where palm meets thing). f = the hero's front (unit vector, foot to W). s = his working-hand side. y0 = height of his feet.

| name | eye | aim | fov | man on screen |
|---|---|---|---|---|
| HANDS | W + 4.7·f + 3.9·s, y0 + 3.6 | W, y0 + 2.2 | 34 | ~93 % (cropped at the knees) |
| WORK | W + 6.6·f + 7.0·s, y0 + 5.2 | midway hero–W, y0 + 1.8 | 38 | ~50 % |
| PAIR | mid + 6·f + 9·s, y0 + 5.5 | midpoint, y0 + 1.8 | 42 | ~40 % |
| CREW | mid + 10·f + 12·s, y0 + 8 | midpoint, y0 + 1.6 | 44 | ~25 % |
| SHOULDER | W − 5.0·f + 3.2·s, y0 + 5.4 | W | 40 | his back and arm at the frame's side, the work in the middle |

SHOULDER is for precision games where the child must see the work itself. If a wall or the thing blocks f, use SHOULDER.

**Standard timeline (T).** Opening 1.2–1.8 s → ready .6–1.0 → per stroke: wind-up .12, contact .20–.35, recovery .4–.8 → peak .8–1.2 with .25 still → end 1.6–2.4 (look at the work, then the joy). One HANDS shot at the peak, one pull-back at the end. The camera is still while the finger is down.

**HOLD** = every frame, `X.hero.rope(point, reach 0..1, lean 0..1)` with the world point of the handle. It works already at h131/pit.js:134–141 and h130/raise.js:60. For crew figures the same is `g.userData.dmutReach = () => ({R, L})` (dmuyot/index.js:482).

## B. Six faults that repeat (fix once, gain many works)

1. **Hero of 6.96 amot** beside men of 3.5–3.9 (stages.js:900, hero-dmut.js OLD_H). B0's item. It alone repairs much of wood, pit, finale, dadim, mukhni, kelonsa. Re-film before touching their cameras.
2. **The work does itself.** No person or hand in: nail, orez, tikun, chilutz, chotem, light, wicket, golah, maltra, hakzaa, zahav, teivah, parochot. In bariach and neila people are there but the bolt and slab move without them. Remedy: hero shown (remove `X.kohen(false)`), placed at W, HOLD, SHOULDER shot. Often he was hidden on purpose because his stand blocks the lens (comments at wicket.js:42, gazit.js:58, orez.js:366, chilutz.js:151): so move the stand and the camera together; deleting the line alone is not enough.
3. **Hero present, arms hanging**: bkia at rest, wood, dadim, mukhni, kelonsa, hamshacha. Remedy: HOLD, or `X.hero.act(...)` on the finger's own events.
4. **Too far or too steep while working** (under 20 %, or over 35° down): medida, choma, miluy, kanaf, tliya, gallery, gazit, capstan, close, frame, form, fill, strip, malben, kevesh, hamshacha, pina.
5. **Walking clips on the spot.** `push` and `carry` tread; `pull` runs while nothing moves. Until the lever-on-spot clip arrives: figure that does not travel = `bent` or `idle` + HOLD.
6. **Joy in unison, or none for the hero.** Joy one after another, .18–.35 s apart; h109/director.js:1040 `endAct` should call `S0.hero.gesture(stars >= 3 ? 'proud' : 'gotit')`.

## C. The sheets

### Stage 0 — measuring and preparing
**medida (h139/s0v2) · STILL p023 p024 + code · RE-DIRECT**
1. Story: a boy looks along the water level and learns where the hill is too high and where too low.
2. Stage: boy (`me`) at the beam's near end, eye along it; Yoav at its middle, hand on the leg; rod man at the far point, both hands on the rod; two diggers behind.
3. Motion: boy leans to the beam .6 s → rod man slides the ring (HOLD on the ring's height) → child stops it → rod man kneels .8 s and sets the stake → digger walks and strikes. Wrong: opening and work show men ~5 % high; diggers appear as specks.
4. Camera: opening max 1.6 s, then `camOf` D ~8–9 behind the boy: eye `r − u·7 + s·5, y+5.6`, aim `r + u·2, y+2.6`, fov 40 (boy ~50 %). The far rod is small, so the ring is shown in an inset or by one cut to the rod man (WORK), not by moving back.
5. Fixes: s0v2/act-medida.js:71 opening shorter and nearer; :138 `camOf` as above; :191 crew stand 2.6 from the beam.

**tochnit · CODE · SMALL FIX.** Plan drawn over the hill; the 820-high wide view (act-tochnit.js:95) is a map, legitimate for ≤ 2.5 s. Then the close view (:138) must show the boy with the reed in his hand: SHOULDER on `me`. Crew :158–159.
**muchanut · CODE · RE-DIRECT.** Stones are chosen and the cart pulled. Camera 26 high and ~33 away (act-muchanut.js:61) gives ~14 %. Use CREW on the cart: men in front with rope, boy pushing with HOLD on the cart's tail board (:~205 `me` 'push' 3 behind the cart: hands reach air; stand him at 1.6). Joy one after another.
**ishur (h140) · CODE · not judged.** Only the entry was read.

### Stage 1 — the hill
**bkia · FILM bkia1 · SMALL FIX**
1. Story: two men split a rock with wedges, blow for blow.
2. Stage: hero and partner on both sides of the line, 2.6 apart, turned 30° to the camera; two masons behind, not hidden by him; basket man carries.
3. Motion: hero raises .12, hits on the wedge, .5 back; partner answers after .42 (good). Rock cracks on the contact frame. Wrong in film: both stand 6 s with hanging arms; basket man nearly frozen looking down; a sheet of sand covers the slab for the first .5 s and then pops off.
4. Camera: hero ~44 % — good. Peak: HANDS on the last wedge.
5. Fixes: slice1-bkia.js `S.hideT > 0.5` → hide the sand before the first frame; :234–243 at rest both hold the hammer in two hands, partner looks hero → line → hero every 2–3 s; :206–227 basket man walks a 6-amah round trip; :265 cheer staggered.

**hovala · FILM hovala1, STILL p029 · RE-DIRECT (S0)**
1. Story: a huge stone slides down on rollers; ropes round a post hold it back.
2. Stage: stone; two rope men behind the post with the rope in their hands; roller boy at the front who takes a roller from the back; hero on the wraps.
3. Motion: tap "go" → rope men lean .5 s → stone moves → rope runs → brake: both lean back, stone stops, dust .3 s later. Wrong: for the entire film (18 frames) stone, sledge and crew are out of the picture while the text and the button "go" are already on; a dark rock hangs over the road. The rope starts at the post's 1.9 height, not from hands; the man on the left walks with empty hands; the man on the right pushes air 3.6 to the side.
4. Camera: open ON the sledge (CREW, 1.4 s). If the road must be seen, ≤ 2.2 s flight that ends at the sledge BEFORE text and button appear. Working view: `eye −13 fwd, +10 side, +7.5 up; aim +3 fwd, +1.5`, fov 42 (~26 %; now ~22 % and cut at the bottom-left).
5. Fixes: act165-hovala.js:116–121 (flight) and gate `goAt` :188 and the hint until `S.flown`; :187 view; slice1-hovala.js:75–76 left and right men 3.6 → 1.2 beyond the sledge's side, hands HOLD on its corners; :73 Yoav 'pull' only when the rope runs, and the rope passes through his hands; :91 staggered joy.

**choma · FILM choma1, STILL p030 p031 · RE-DIRECT**
1. Story: a course of the wall is laid with a tripod hoist.
2. Stage: hero at the stone's edge guiding it with his palm; two at the winch bars; mason with lever on the wall; Yoav points at the gap.
3. Motion: stone chosen → winch men lean .5 s → rises → swings, hero's hands on it → lands on contact, dust, mason taps it twice. Wrong in film: ~10 % men, only three figures: one bends after 4.3 s, one lifts a stone after 6 s, the third stands with his arms down throughout; big translucent gold boxes over them, nobody lifts anything.
4. Camera: `D = max(30, …)` at 15° → D 15, up 7, fov 44 for the current gap only; whole wall only in the last pull-back.
5. Fixes: act165-choma.js:194–200 (D); slice1-choma.js winch men's hands HOLD on the bars, mason 'chisel'/'tamp' instead of the sledge; gold box only at the target gap; :91–92 joy.

**miluy · STILL + code · RE-DIRECT**
1. Story: earth is poured into cells and levelled to the line.
2. Stage: two basket men tip at the cell's edge; hero rakes; roller man; next wagon arriving.
3. Motion: basket tilts .3 → earth falls .4 → rake draws it toward him (feet planted, 3 pulls) → line is reached → hand passes over it. Wrong: rake and roller men tread on the spot; loaders dig with empty hands; waiting drivers pull air; the wagon crosses in ~2 s.
4. Camera: act165-miluy.js:39 from 34/9 to CREW D 16 up 7 (~26 %).
5. Fixes: **slice1-miluy.js:55 real bug: `el.style.opacity` and `until` sit inside the comment, so the foreman's words never appear** → break the line before `el.style`; :79 :83 :91 waiting men 'idle' + look; wagon ≥ 6 s; basket in loaders' hands.

### Stage 2 — lifting (h146)
**menof · STILL p032 p033 + code · RE-DIRECT.** (Film menof1 is not evidence for the act: it caught only the station before it, seen steeply from above, the boy standing by a flag inside two rings, nobody moving in 6 s. Re-film.) A man in the tread wheel raises a giant stone. Stage: hero in the wheel or at its brake, two rope men, two masons waiting on the course. Beats: ropes tighten .6 → stone leaves the ground 2 cm, stops .3 → rises → turns → lands. Wrong: stone covers half the picture, a cut-off back stands in the foreground, first picture has an empty wheel; rope men always 'pull' (act-menof.js:~208), wheel men 'pull' when it stands (:~216), masons strike the course with sledges while the stone hangs. Camera :146 `back` 17 → keep, but side −11 → −14 and aim along +4 so that wheel and stone are side by side; HANDS on the brake at landing. Fixes: :146; :208 pull only while `moving`, else 'idle' + HOLD on the rope; :216 'idle'; :217 m1, m2 hands raised to receive, then 'tamp'.
**mashkof · STILL p034 p035 + code · RE-DIRECT.** (Film mashkof1 also stopped at the station before the act; re-film.) A lintel is lowered onto two jambs. Stage: hero at one end, mason at the other, both palms on the lintel, 3/4 to us. Wrong: two backs that never act until the child steps; one blow with no return (:319); rope men are 20 lower, out of the picture. Camera act-mashkof.js:126 `(0,−22,LY−2)` is from below and square: use eye (−11,−15,LY+4.5) aim LY+.5 fov 40 (~28→30 %), HANDS at landing. Fixes: :126; :319 blow must return (once → recovery .5 → idle); :314 one rope man visible on the deck.
**zizim · CODE · SMALL FIX.** act-zizim.js:216 mason's single blow has no return, and the peg must go in on contact; Yoav points then looks. Close shot HANDS on the peg.
**sgira, layla/geshem, memune (act-events.js) · not judged**, only the file was skimmed.

### Stage 3 — boundary, wood and stone (h145)
**gvul · FILM gvul1, STILL p036 p037 + code · SMALL FIX.** Two people set the red target pole on its mark. Film: good picture, man and boy ~60 % high, boy's face to us. Wrong: the pole stands by itself between them, nobody's hand on it; the man holds open palms beside it and both keep one pose for 6 s; the red cloth is behind the text line. (The two stills showed nobody at all; the film corrects them for this moment.) Beats: man grips the pole with both hands (HOLD), boy points at the mark, pole goes down on contact, boy looks up at the cloth. Fixes: act-gvul.js:367 pole man 'idle' + HOLD at pole heights 1.9 and 2.6, instead of 'pull'; aim +.8 so that the cloth is under the text line; later beam: `S.carry T` :173–181 1.4 → 3.2 (now ~6.6 amot/s; a man walks ~3.1), beam at shoulder height 2.7; :185 mason to 1.2 from the beam.
**ot · STILL p038 p039 + code · SMALL FIX → re-direct if hands fail.** Hero pushes a block, palms not on it, second man's head cut. Fixes: act-ot.js:129 WORK on hero + block; HOLD on the block's back face each frame; aides stand at the sides, not behind.
**maalot · STILL p040 p041 + code · RE-DIRECT.** Three men in a row, backs to us, hands above the block. Fix act-maalot.js:73: one at the end pushing (HOLD), one with a lever at the side, one ahead with raised hand; camera from the end, CREW; :60 joy staggered.
**pina · STILL p042 p043 · RE-DIRECT (camera only).** Good kneeler, 12 % high. HANDS/WORK on him; kneel → strike → look up at the other man.

### Stage 4 — the gates (h144)
**kanaf · STILL p044 p045 + code · RE-DIRECT.** A door leaf is built from boards. Men ~10 %, boards float. Beats: two men bring a board (3.1 amot/s) → stand it → hero presses the edge → batten → taps. Camera act-kanaf.js:66 d 62 up 14 → opening 1.6 s only, then d 17 up 5.5 with aim floor+3 (~30 %). Fixes: :66; board carried by two figures with HOLD at both ends; close look :180–182 d 24 → 13.
**tliya · FILM tliya1, STILL p046 p047 + code · RE-DIRECT.** (Film confirms: for 6 s nothing happens at the leaf; two small men, ~12 %, work on a log far to the side, one of them hammering; the round gauge hides the leaf.) The leaf is hung on its hinge. Round gauge covers the leaf's middle; delivery travels 40 amot in 6.5 s with a standing clip; masons strike air. Camera act-tliya.js:60: d 62 for the raising ≤ 2.5 s, then hinge shot: SHOULDER at the socket, hero HOLD on the leaf's edge. Fixes: :60; gauge to a corner; tnufa4.js:74–90 T 6.5 → 13 or start nearer, clip 'walk'; :54 :60–61 'idle' + HOLD instead of hammer/dig.
**bariach · STILL p048 p049 + code · RE-DIRECT.** The bolt slides home. A back, arms hanging, bolt moves alone. Fixes: act-bariach.js:59 d 22 square → WORK 40° from the side, d 11 up 5.5, aim floor+2.2; hero HOLD on the bolt's tail with lean = finger speed; aides 'idle' looking at the socket; click = .25 still.
**neila · STILL p050 p051 + code · RE-DIRECT.** Night closing: the slab opens by itself. Fix act-neila.js:37 slabCam: eye slab +(5.6, 5, 4.4), fov 40 (~48 %); a Levite kneels .8 s, both hands HOLD on the ring, lifts the slab .7 s, keys down, lowers it. Source and words unchanged.

### Stage 5 — gallery, wood, light (h130)
**gallery · STILL p052 p053 + code · RE-DIRECT.** Crowd gallery raised. ~45° down, 6–7 %, people are 48 cylinders (gallery.js:589–674, G01, S0). Fix: figures (or lathe-figures) for at least the 12 nearest; gallery.js:129 home → CREW at the current post; crowd view only at the end.
**raise · CODE · GOOD.** HOLD already in use (raise.js:60). Pullers :44 stagger .05–.25 s.
**wood · STILL p054 p055 + code · RE-DIRECT until the hero's size is fixed, then small.** Giant idle at the left edge, arms hanging. Fixes: hero size; wood.js:44 fov 30 D 13 is right for 3.5 (~50 %); :112 hero HOLD on plane or saw; :161 roller and :258 saw pair 'bent' + HOLD, half a period apart, feet planted.
**light · STILL p056 p057 + code · RE-DIRECT.** Table with cloth, nobody. light.js:88 `X.kohen(false)` → show him at the table's far side facing us; HANDS; HOLD on the wick being twisted.
**eve · STILL p058 p059 · SMALL FIX.** Beautiful picture. One man on the ladder with a jug, one below holding it. World shot, so 12–15 % is allowed for 2.5 s; then one WORK shot at the first lamp.

### Stage 6 — sea, capstan, Nicanor gate (h128)
**sea · STILL p060 p061 · SMALL FIX.** Crew works but is dark and small: lens +25 % nearer for the mooring moment, rope thrown and caught (hand to hand).
**capstan · STILL p062 p063 + code · RE-DIRECT.** Four men turn the drum. 15 %, two stand outside the bars' ends. Camera: CREW at CPS [−12, 16]: eye [−1, 8, 27.5], aim [−12, 1.8, 16], fov 42 (~27 %); check that the sledge is seen in the pull-back. Fixes: capstan.js:44 radius `BAR_R` − .4 and HOLD on the bar's end point; wedge man :48 strikes after every notch, not before.
**steps · CODE · SMALL FIX.** Pair 'push' in place (steps.js:163, :216) → 'bent' + HOLD on the block; mason :302 returns.
**close · CODE · RE-DIRECT.** Men close the great gate; D 31 → 13 %. Fix close.js:44 camera D 15 for the pushing, pull-back to 31 for the last .8 s; palms on the leaf.
**wicket · STILL p064 p065 + code · RE-DIRECT.** Bolt and rings move alone, kohen hidden (wicket.js:42). Show him; SHOULDER; HOLD on the ring.
**figgate · not judged.**

### Stage 7 — gazit, golah, vault, night (h129)
**gazit · STILL p066 p067 + code · RE-DIRECT.** 59° down, 15 %, 22 sages in the same bow. Fixes: camera D 32.5/59° → D 17, 28° down, fov 44; sages: 4 poses, offsets, two talk, one writes; gazit.js:88 pair with HOLD on the staff; :58 show the hero.
**golah · STILL p068 p069 + code · RE-DIRECT.** Wheel and bucket with no man. golah.js:458 → kohen shown at the wheel's side, HOLD on the nearest handle, lean by speed; WORK; bucket poured by a second kohen.
**vault · STILL p070 p071 + code · SMALL FIX.** Two men hammer at one stone (alternate them by half a period); at the end only legs are seen: vault.js:201–204 aim +1.5; the prop is pulled out by the man on the deck (HOLD), then .25 still, then dust.
**night · STILL p072 p073 · GOOD.** Warm. Only offset the heads: .1–.3 s each.

### Stage 8 — altar foundation (h131)
**pit · FILM pit1, STILL p074 p075 + code · RE-DIRECT (camera and size; the hand grip is good).** The first stone is levered in the round pit. Film: hero about twice the two diggers and right in front of one; diggers ~14 % high; the camera creeps in for the entire 6 s and never rests. The lever HOLD (pit.js:134–141) is the model for all other works. Fixes: hero size; pit.js:61 `work` back 11 up 13 fov 46 → back 9 up 7 fov 40 for the stone's side of the pit (~26–30 %), reached in one move ≤ 1.2 s; hero on the other side of the stone from the diggers (triangle); :211–222 carriers walk in and out, do not vanish.
**frame · STILL p076 p077 + code · RE-DIRECT.** Four timbers become a square. 8 % from [−26,28,40]; two witnesses inside one another; a kneeler buried behind the timber. Fixes: world/grid.js S8.stand.witness (used at frame.js:93) second witness 2.6 aside; :34–38 the corner view is the working view, D 12 fov 42; far view only 1.6 s first and last; two men per timber with HOLD, .15 s apart.
**pour · STILL p078 p079 + code · RE-DIRECT.** (Film pour1 caught the court before the act, with the station's light beam; p078 shows the same kind of view, so the verdict rests on code. Seen in it: some 20 men standing about the slab, most in place for 6 s.) 50° down, crew's hands not on the pole, chunks fly into hands. Fixes: pour.js:77 pitch 50° → 30°, dist 21.5 → 15, fov 38 (~34 %) and check that the surface can still be read; pour3d.js:240–241 dmutReach on the pole for both men; :252 knocker strikes only on the child's knock, else holds; :466–488 chunk goes from board to hand along an arc after the hand touches it (.3 s).
**finale · STILL p080 p081 · SMALL FIX (after hero size).** Giant beside small workers. One close shot of hands giving the jar.

### Stage 9 — altar body (h132)
**form · STILL p082 p083 + code · RE-DIRECT.** 8 %. form.js:32/:125: corner view D 13; wide view 1.6 s. Mallet man :239 changes places by walking. NW/NE/SE/SW corners are the four stops: one eased move of 1.1 s each.
**fill · FILM fill1, STILL p084 p085 + code · RE-DIRECT.** Film confirms: the whole court in the picture, ~7 % men, and in the second half of the film almost nobody changes place. 6 %, 30° down from D 60. Fix grid.js s09 w2: CREW at the current zone, D 17; whole block only at the end. fill.js:111–121 rakers planted, 'pull' only during a stroke, starts .2 s apart (rate 1.7 / 1.8 / 2.0); no gliding between zones faster than 3.1.
**strip · STILL p086 p087 + code · RE-DIRECT.** 9 %. The board falls: ropes tighten → creak .3 → two men lean back → it falls → dust → white face seen. strip.js:141 rope men D 16 in picture; pull-back on the fall (≤ ×2.2); men step aside BEFORE it falls.
**sikra · STILL p088 p089 + code · GOOD / SMALL FIX.** Model camera of the stage (~27 %). Bring it to D 11 for the line itself; pole's tip on the line, HOLD.

### Stage 10 — altar top (h133)
**nail · STILL p090 p091 + code · RE-DIRECT.** Only stone and basket from above; the kneeling kohen (nail.js:97) is out of the picture. SHOULDER, 35° down, fov 34, D 6.5: his hands and the stone; HOLD on the stone's two edges.
**malben · STILL p092 p093 + code · RE-DIRECT (S0).** 85° down: turbans only. Fix grid.js s10.cam.w2 + malben.js:84 with lens MA.FOV 62 → 46: eye 30–33° down, D 19, from the south-west corner, so two crews face us. If the square cannot be read, keep the top view as a small inset. Four crews lean .15 s apart; malben.js:115 pull only on the side the child pulls.
**kevesh · STILL p094 p095 + code · RE-DIRECT.** 11 %, line of men cut in front. grid s10 w3 D 34.5 → 16 at the roller; hero HOLD on the pole; kevesh.js:98 tail men 3 instead of 6 and beyond the ramp; :94 roller man does his work; :199 pointing staggered. Ball camera :155 good.
**nima · STILL p096 p097 + code · SMALL FIX.** nima.js:86 'push' on the spot → 'bent' + HOLD; the kohen's feather touches the stone; CLOSE_FOV 7 only for ≤ 1.2 s and with his fingertips in it.

### Stage 11 — vessels (h134)
**orez, tikun · STILL p098 p099 p104 p105 + code · RE-DIRECT.** Straight into the mould, fov 16. Precision needs it, but no hand is seen. Remedy: keep a 45°-down view, D 6, fov 26; orez.js:366 show the hero at the mould, HOLD on the tool; :119 and :246 pourers enter the picture for the pour.
**chilutz · STILL p100 p101 + code · RE-DIRECT.** chilutz.js:151 show him; WORK; two hands on the spike, core comes out after .4 s of strain.
**chotem · STILL p102 p103 + code · RE-DIRECT.** The bow drill turns alone. chotem.js:203 hero placed but out of the picture (eye D 2.8 fov 21): HANDS D 6.3 fov 34; right hand HOLD on the bow (moves with the finger), left on the cap; the smiths :71–72 behind him, soft.

### Stage 12 — the laver (h135)
**dadim · STILL p106 p107 + code · RE-DIRECT.** Twelve spigots are set. Hero behind the scaffold post, arms hanging, spigots fly from the basket. Fixes: dadim.js:227 / grid.js:2124 stand him at the seat's side, not at [−62.5, 28.6]; eye from the grid's line at D 10.5 fov 38; spigot travels in his hand (HOLD follows `sl`), screws in with two turns; passers-by behind, never in front.
**mukhni · STILL p108 p109 + code · RE-DIRECT (S0).** The wheel turns by itself beside a man whose arms hang.
Stage: hero at [−66.2, 26.1], y 25, facing the wheel; second kohen at the brake [−60.6, 30.3]. Motion: hand on the handle, pull down .5 s, change to the next handle, body sinks with each pull; laver rises a click later; brake man presses on the child's second finger. Camera: eye [−58.8, 29.8, 32.6] aim [−65, 27.4, 25.6] fov 38 (~50 %); picture-in-picture not over the hands. Fixes: mukhni.js:131 + in update: choose the handle nearest his chest, `X.hero.rope(p, .8, .3 + .5·|speed|)`; change handle when it drops under his waist.
**hamshacha · STILL p110 p111 + code · RE-DIRECT (S0).** A channel is dug and water follows. Night, almost black, 53° down, 10 %, hero kneels away from the finger, nobody digs, torches are cones. Fixes: grid.js:2171 geshem → eye follows the channel head: D 15, 32° down, fov 42; hamshacha.js:181 hero walks along with the dig point (max 3.1 amot/s), 'dig' on each finger stroke; :64–65 torches with flame and a warm light on earth and hands (×1.6 of today's fill); second kohen holds the board.

### Stage 13 — the great poles (h136)
**maltra · STILL p112 p113 + code · RE-DIRECT.** Beam turns in the sky, steer ropes end in air, hero stands far below (maltra.js:181, MA.handler). Fixes: two rope men on the wall top or ledge in the picture, ropes end in their hands (dmutReach); hero = one of them; camera PAIR on them with the beam above; world shot only at the opening.
**kelonsa · STILL p114 p115 + code · RE-DIRECT (S0).** Headless giant, arms hanging, while the pole passes. With a 3.5 hero ~10 from the lens the same view gives ~43 %. Fixes: hero size; kelonsa.js:119 stand 1.2 from the pole, HOLD on it and walk with it; mallet only for the wedge; steady the pole .25 s before it locks.
**sharsheret · STILL p116 p117 + code · SMALL FIX.** Climbs by golden chains; hands do hold (look.js:102–104, good). Head and hands at the bottom edge: look.js:72–77 aim `hi+2.2` → `hi−.3`, eye `lo−3.2` → `lo+.4`, fov 54 → 46. At the top a look down and a breath .8 s.

### Stage 14 — gold (h137)
**taim · STILL p118 p119 + code · NOT DECIDED.** No man in the stills; code has a walker (look.js:60) and hides the hero (taim.js:131). Film it first. If the walker is not in the work view: WALK shot, 30 %.
**hakzaa · STILL p120 p121 + code · RE-DIRECT.** Plane works alone, coloured balls as handles. hakzaa.js:119 show the hero behind the board, HOLD both handles; view :121–125 elevation 45° → 32°, D as WORK; curls fall; board is lifted by two men, not flying (:~262).
**zahav · STILL p122 p123 + code · RE-DIRECT.** Tools float before a bare wall. zahav.js:94 show him, SHOULDER; one hand holds the leaf's cushion, the other the brush; :81–82 box handles → tools in hand; breath .4 s, gold settles after the touch.

### Stage 15 — the Ark's box and the curtains (h138)
**teivah · STILL p124 p125 + code · RE-DIRECT.** A box is lowered in the shaft; brush and shutter float. kit15.js:23 hides the man for the whole stage: show the craftsman's arm and shoulder from behind only (SHOULDER). **Keep every rule and source of the stage as it is**, including who may be seen and where; B0/halacha check before showing any figure here.
**parochot · STILL p126 p127 + code · RE-DIRECT.** Clasps hook by themselves (parochot3d :75, :113), first picture almost black. Two kohanim at the curtain's two edges, HOLD, .2 s apart; first picture +1 stop. Same check as above.
**finale · not judged.**

## D. The 12 fixes a child notices most
1. **One size of man** (B0): stages.js:900, hero-dmut.js OLD_H. Seen in pit film: hero twice his friends.
2. **hovala: show the stone before the button**: act165-hovala.js:116–121, :187–188.
3. **mukhni: hands on the wheel**: mukhni.js:131 + per-frame HOLD.
4. **kelonsa: head in the picture, hands on the pole**: kelonsa.js:119.
5. **Gates near enough to see the men**: act-kanaf.js:66, act-tliya.js:60; gauge off the leaf.
6. **Bolt and slab moved by hands**: act-bariach.js:59, act-neila.js:37.
7. **malben from the side, not onto turbans**: malben.js:84, grid.js s10 w2.
8. **Altar works close**: grid.js s09 w1–w3 and s10 w3; frame.js:34–38; pour.js:77.
9. **A man in the craft close-ups** (stand and camera together): wicket.js:42, light.js:88, golah.js:458, orez.js:366, chilutz.js:151, hakzaa.js:119, zahav.js:94.
10. **hamshacha: light, near, and somebody digs**: grid.js:2171, hamshacha.js:181, :64–65.
11. **Gallery people instead of cylinders**: gallery.js:589–674.
12. **Speech and joy**: slice1-miluy.js:55 (words never shown); joy one by one, hero too: slice1-hovala.js:91, slice1-choma.js:91, kevesh.js:199, director.js:1040.

## E. What I did not cover
- Films that show the act itself: bkia, hovala, choma, gvul, tliya, pit, fill. menof, mashkof and pour were filmed but stopped at the station before the act (the filming tool should wait for the act's own first text, then start).
- Films cover about the first 6 s only: peaks, endings and mistakes were never watched moving, here or anywhere below.
- Not judged: ishur, sgira, geshem, memune, figgate, finale of stage 15. taim: undecided.
- Code only: tochnit, muchanut, zizim, raise, steps, close.
- All the rest: stills plus code.
- Proposed cameras: calculated, not rendered; blocking by walls, posts and other men is not checked.
