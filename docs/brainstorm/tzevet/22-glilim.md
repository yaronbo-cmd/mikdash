# 22 · Leftover stand-ins (agent 2, the cylinder hunter)

24.12, final. Report only, nothing in src was changed. Line numbers are of the tree of 24.12 20:20 UTC.
S0 = absurd · S1 = wrong · S2 = odd. **Proof** column: `pic` = I saw it in a picture; `code` = read in the code only, no picture.
Pictures under `/tmp/TZ2/2/` unless a full path is given. "Hidden file" = found, but does not reach the player.

**The answer in one line: no, the game is not clean. 2 absurd, 21 wrong and 20 odd groups are left. Almost all can be fixed with models and helpers we already own.**

## S0

| id | where the player sees it | what is seen | proof | file:line | the fix |
|---|---|---|---|---|---|
| G01 | opening of the gallery work, stage 5, level 1, first time only; the 48 cross the women's court | 48 people, each an 8-sided cylinder and a ball | code | src/game/h130/gallery.js:589-597 (made), 644-672 (moved), 674 (condition) | our crowd men and women (olam/hamon), 6-8 different ones, walk clip, own phase and speed each; two groups by dress, not by colour of cylinder |
| G02 | Phase B `parochet`, fills the screen, fixed | the torn curtain is one flat purple box 0.2 x 8 x 9; over it a panel with 12 coloured lines | pic a-tzeruf_parochet_regluach/ (parochet-0, s3, alt) | src/game/h161/act-lishkot5.js:30, panel :44-52 | the curtain cloth the House already uses, one real tear with frayed edge, folds; the panel painted as weave of the same cloth |

## S1

| id | where the player sees it | what is seen | proof | file:line | the fix |
|---|---|---|---|---|---|
| G03 | beit midrash, blemish checker, lamb fills the screen, turns | the old low-poly lamb | pic h3/05-bodek-0 | src/game/midrash/bodek/view3d.js:9, 51 | 18-keves-tamim; place the blemish points again on the new body |
| G04 | beit midrash, first vessel of the viewer (altar), close, turns | grey untextured altar, cone fires on flat boxes, half-ball tapuach, prism ramp | pic h3/03-tsofe-0 | src/game/midrash/tsofe/vessels.js:30, 31 (not replaced by vessels10.js:85-95) | the finished altar with its plaster texture, flameMesh, logMesh10 piles, mound for the tapuach |
| G05 | beit midrash game "where am I" (`#eifo-look`), eye level, looking round | a whole court of flat boxes, laver a cylinder | pic h1/15-eifo-0 | src/game/midrash/games/eifo.js:48-73 | render from the real finished court (one still per question is enough) |
| G06 | camp, each delivery, moving | an ox of seven boxes, a box cart, 10-sided wheels, box crates | code | src/game/machane/scene.js:292-299 | 75-agala-v4 + 22-shor-masa (walk clip); load = foldedPile, wickerBasket, k jars |
| G07 | camp, bought things, fixed | 10 kinds campItem does not cover are primitives: situt, nagar, izmelim, argaz, korot, madaf, mizran, bor, megila, safsal | code | src/game/machane/scene.js:192-216 | extend campItem (tnu-melacha.js): woodMat, logMesh10, tableMesh, lyingCloth, stoneMesh |
| G08 | camp, decorations, fixed | all 12 kinds are primitives (basin, basket, small bench, mat, bread, board, copper lamp, tree, flowers, flag, jar and so on) | code | src/game/machane/scene.js:219-238 | bowlMesh, wickerBasket, lyingCloth, 48-teni-v3 loaves, tnu-etz tree, 52-kad-shemen-v3 |
| G09 | Phase B `shtei`, in the open court, close | the oven is a box 3 x 2.4 x 3 that reads as a wooden crate | pic /tmp/P5/x-pach:6_shtei/shtei-alt.jpg | src/game/h164/act-moadim.js:98 | 82-tanur with a glow in its mouth |
| G10 | Phase B `aravot`, each branch the child stands at the altar stays | a green cylinder 0.12 x 11 | code | src/game/h164/act-moadim.js:492 | bent rod + willow leaves, 3 versions, the tip leaning over the altar |
| G11 | the rank ceremonies, over the 3D view, moving with the finger | bolt = brown bar and yellow disc; priest's cloth = white patch; key = an emoji on a black rectangle over the Great Gate; spoon = two yellow ellipses | code | newest pack src/game/h164/pack164.js:88 (bolt), 198 (cloth), 240-250 (key), 283 (spoon); same functions copied in packs h158-h162, for example h162/pack162.js:86, 196, 238, 281 | one shared file instead of six copies; key and spoon through `thing()` (tnu-pic.js:200) or in 3D; bolt with woodMat; cloth = lyingCloth |
| G12 | Phase B `dam`, the receiving, close, moving | the bowl is a gold rounded rectangle, the blood a straight red line 6 px wide; in 3D the priest carries a yellow glowing cylinder | code | src/game/h159/act-stations3.js:172 (2D), 129 (3D) | 42-mizrak-v3 in the hand and in the drawing; stream that bends and breaks |
| G13 | `neila`, 7 gates at night, passing by | gate torches = pole and one flat orange cone 0.75 x 2.2 | code (h4/02, 03 were shot, no torch in frame) | src/game/h144/tnufa4.js:112-113 | 64-avuka-v3 + flameMesh, own flicker phase |
| G14 | `hamshacha`, night | torches = box post and cone | code | src/game/h135/hamshacha.js:64-65 | same as G13 |
| G15 | the building world, near the work, fixed | cart with solid 12-sided wheels and box stones, no animal; beams = bars | pic /tmp/P5/W-5/08-nashim.jpg | src/game/olam/hamon-props.js:32-38, beams :31 | 75-agala-v4 + 22-shor-masa standing and chewing; ashlars with stoneMesh; logMesh10 |
| G16 | stages 1-8, along every trench, near the player | spoil heaps = flattened icosahedra, look like beige surfboards; baskets the same | pic /tmp/P5/W-5/08-nashim.jpg | src/stages.js:1913-1916 (putF), 1982, 2106-2110, 2160-2170 | mound() in 3-4 versions with soilTex, stones on it; wickerBasket |
| G17 | the market street, 8-15 amot, walking past | stalls: awning of 6 rigid slats, goods of balls and cylinders; cedar logs plain cylinders | pic /tmp/P5/W-5/02-shuk1.jpg | src/game/dmuyot/olam.js:31-38 | the 3 stalls of agent 3 (05-07) or, before that, sagging cloth + k01, k02, wickerBasket; logMesh10 |
| G18 | near ring of the city, from the streets | boxes with black window rectangles beside good houses (k20, k21) | pic /tmp/P5/W-9/11-city-street, 04-pens | src/city.js:117, 232-241 | near ring: houses 02, 03 of agent 3; back rows: k20, k21 mirrored and re-tinted |
| G19 | Upper Market, square | awnings only: no table, no goods, no seller; ground pokes through the paving | pic /tmp/P5/W-9/10-upper-market.jpg | src/city.js:610-613 | the same stalls as G17 + 6-8 people |
| G20 | valley street | shops = black openings under a flat grey rigid awning | pic /tmp/P5/W-9 | src/mount.js:203-216 | vaulted shop of agent 3 (04), cloth awning, goods at the door |
| G21 | Phase B `machta`, the finger scoops, close | coals = flat orange discs on a transparent grid over the 3D fire | pic /tmp/P5/t-machta_lechem/machta-s3.jpg | src/game/h160/act-stations4.js:295-298 | real coals (coalLook, lumps); the pan is 43-machta; keep the grid only as a faint hint |
| G22 | altar site, stage 8 works, close, fixed | salt basket = cylinder + half ball + box step; wood bundle, shards, reject and kept stones = boxes and plain lumps | code | src/game/h133/world.js:178-208 | wickerBasket + mound, bundleMesh, lumps, stoneMesh in 3 versions |
| G23 | base stage `yafo` (nihul156), rope walk and lime kiln, moving | kiln fire = one flat orange box, smoke = balls, 10-sided logs, lime = cone, posts = boxes | code | src/game/nihul156/yafo7.js:36, 57-73 (fire :69, smoke :73) | flameMesh, limeKiln(), ropeWheel(), logMesh10, mound |

## S2

| id | where | what is seen | proof | file:line | the fix |
|---|---|---|---|---|---|
| G24 | `evarim`, ramp | flat gold and grey slabs as step marks | pic a-evarim…/evarim-s3 | src/game/h158/act-evarim.js:38-39 | light on the ramp itself, no slab |
| G25 | gold plating works | the worker's hands = boxes | code | src/game/h137/pack.js:79-80, zahav.js:81-82 | the hands of our figures |
| G26 | same pack | birds = boxes | code | src/game/h137/pack.js:151 | the game's doves (tnu yonim) |
| G27 | `hakzaa` | bright balls | code | src/game/h137/hakzaa.js:100 | lumps with coalLook |
| G28 | stage 9-10 works | hands = circles and strokes | code | src/game/h135/look.js:79 | painted hand, or none |
| G29 | court works | mortar basket = solid cylinder | code | src/game/h135/world.js:253 | wickerBasket |
| G30 | hero in the shop, tool in hand | tools of boxes and cylinders | code | src/game/base141/look3d.js:60-80 (used by tnu-levush.js:92) | the k-models of the same tools |
| G31 | management, flags | emoji or icon on a plain cloth, 8-sided base | code | src/game/nihul150/flags3d.js | sewn emblem, stone base |
| G32 | management, profile and merchant | faces are emoji | code | src/game/nihul150/screens.js:276-280; nihul155/index.js:232, 377 | people() of dmuyot/tmuna.js |
| G33 | `yachad` | shelf = boxes, slab and ring | code | src/game/h163/act-yachad.js:84-85, 241 | woodMat, stoneMesh; hook 🪝 at :309 is not mapped in tmuna.js |
| G34 | `shelamim` | white box for the screen (others have linen), notice board a box | code | src/game/h158/act-shelamim.js:43, 46 | linenScreen, wood frame |
| G35 | `kiyor` | bowl = primitive | code | src/game/h157/act-kiyor.js:38 | bowlMesh |
| G36 | `ama`, `chatat`, `magrefa` | flat 2D hill section; squares with numbered circles; tile grid floating in the air | pic a-benachiya…/ama-s3; q-magrefa_chatat/ | src/game/h160/act-lishkot4.js; the acts of the two others | paint soil layers; put the grid down on the floor |
| G37 | slaughter place | iron rings look like tyres, hooks are flat black strips | pic /tmp/P5/t-barkai…/tlaim-s3.jpg | src/temple.js:195 | thinner forged ring with a pin; bent hook |
| G38 | the court | the laver reads as a riveted bucket | pic | src/temple.js | take the basin and spouts of midrash/tsofe/vessels10.js (h3/04-tsofe2-0), far better |
| G39 | portico, camera near a pillar | flat white pillar | pic /tmp/P5/W-9/07-chel-east.jpg | src/mount.js | marbleTex |
| G40 | `omer` | torch stands half sunk in the slope | pic /tmp/P5/t-omer_masuot/omer-s3.jpg | the omer act | sealFoot, height from the ground |
| G41 | `kupot`, `pach` | niche shelf floats; steps to the menorah are plain boxes | pic /tmp/P5/t-kupot_hakhel/kupot-s3.jpg | the two acts | wallWindow niche; stoneMesh |
| G42 | small stage pieces | knob = ball; pulley, nail stock, ramp and closing-film pieces, two pieces of the House | code | h134/chotem.js:67; h136/world.js:195; h133/nail.js:68; h133/kevesh.js:143; h138/finale.js:150; temple.js:661, 694 | 74-manof-galgal for the pulley, the rest stoneMesh or woodMat |
| G43 | oil chamber | 24 identical jars in rows | pic | temple.js | 3 jar models, turned and scaled by a few percent |

## To buy (Meshy)
Only what agent 3 already took from me: 2 houses (near ring), 3 stalls, 1 vaulted shop. Everything else is owned or better in code.

## Coverage
* 841 js files, 202,530 lines under src were swept by search. All **1,134** geometry calls (386 cylinders, 108 balls, 352 boxes, 68 cones, 132 planes, 88 circles) and about 110 `A.box` / `A.cyl` helper calls of h146 and h157-h165 were listed, and each one read in its context. Files without a hit were NOT read line by line.
* A search finds what is built by name. A primitive built through a helper of an unknown name can be missed.
* Pictures: Phase B stations in the newest shots, the world walks W-5 and W-9, beit midrash (5 screens), the opening, stages 0, 8, 13, 14 from afar, hall games in play: 5 of 12 (pilgrims, caravan, gates, guards, sling).
* Census of visible primitives inside the running game: 5 places only (hamshacha, menof, teivah, vault, wood), then stopped.
* 23 of the 43 rows have no picture and stand on the code alone.

## Checked and fine
* Emoji inside the Phase B acts: `A.text` (h139/act3d.js:130) turns them into painted pictures through tnu-pic.js:200 and dmuyot/tmuna.js. Only raw `fillText` ones (G11) are left.
* Nazir pot and flames, chavitin, haalaa coals, nisuch cup and jug, mincha and shelamim tables, tlaim lambs, dam linen screen, golden altar and teni, etzim logs, kapa shares, todah loaves, omer field, masuot, shichin, tzeruf, regluach, doors, chotem bow drill, hakhel, bikurim, panim, barkai, payis, gazit, golah, sea ship, capstan, parochet of the House, lime pits, sled, merchant goods of nihul155.
* Hall games: 2D illustrated games with one style, no 3D shapes in src/game/ulam at all. The five I saw in play are fine.
* Opening: rocks, workers and the drawn-light House are fine.
* Old cut works (kamut, miluy, zizim, sea1, sea3, wickets, gazit1-2, frame2-3, packs h111-h113) hold many primitives but do not reach the player.

## Not checked, and why
* Gallery opening (G01): no address opens it, `#gal1` falls back to stage 1. **Must be played once to confirm.**
* Camp (G06-G08): the robot never got into it. Same for the torches of neila and hamshacha.
* Management buildings in 3D, and the films, except the opening: code only.
* Hall games migdal, chafira, chevel, arba, maalot, shir, sefer in play: menus only.
* Five stations of h163 have no new picture.
* src/avodah/shift and works (old Phase B, started by startAvodah, src/main.js:1074): full of primitives. By the note in build.mjs:48 a LINE=new build offers no way into it (no menu entry, no `#avodah` or `#shift`); an old-line build does. Not looked at.
