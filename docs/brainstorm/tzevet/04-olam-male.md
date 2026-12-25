# Agent 4: a full, natural world, every world stage (24.12.2026)

Status: done. Pictures today / possible with the same camera, Hebrew: /tmp/TZ/4/own/before-after-he.jpg. Coordinates = BOOK grid (`src/game/world/grid.js`): +x east, +z south, 1 = one amah. "[seen]" = I saw it in an image. "[code]" = read in the code. "[calc]" = my number test against the built walls. "[shot]" = my own robot shot in /tmp/TZ/4. 62 findings: 25 S0, 32 S1, 5 S2.

**The ten worst**
1. Stages 9-15 have no crew at all, and the world empties as the Temple grows: 149 fixed people in stage 4, 32 in stage 8, 0 from stage 9 (O4-02, O4-44).
2. A child who plays in the evening gets a dead world in every stage: no man, no crane, no cart (O4-01).
3. The finished Temple is an empty stage: 24 bodies for 1,257 people, 3 festivals with nobody (O4-05, O4-06); in 24 of the 79 stations nobody works (O4-12).
4. 175 pilgrims stand ON the roofs of the porticoes and the Royal Stoa in Phase B (O4-15).
5. Stages 2-5: a crew of masons works on the tile roof of the north portico (O4-17); stage 6: men on ledges in Nikanor's wall (O4-24); stages 6 and 7: masons hammer in the empty air, on a scaffold nobody draws (O4-62).
6. The hired crews of stages 8-13 walk over the altar, the kevesh and through the laver (O4-30, 31, 32).
7. One man in the act's ground switches off his whole crew, so round every work there is a ring of emptiness (O4-49).
8. Jerusalem: about 4,840 houses and nobody in the streets west and south of the Mount (O4-07).
9. The wide look before each work and the closing films show a deserted site (O4-48, O4-47).
10. Two women and their jars stand inside the well of the north market (O4-59).

**Order of work I propose.** (1) guards G2, G4, G7, G8, G10, G15: small, and they cure the men on roofs and the vanishing crews at once. (2) `SG` + the tables S8-S15 (they also need G11). (3) PB-day + PB-cast. (4) OUT + WC, city C, market M. (5) night N. (6) far crowd G13 and films G14. (7) G1 + the test G12, so that it never comes back. The owner decides one thing first: O4-53 (his old rule of 25.11 "no figures" in stages 12-15 against the new order "fill every stage").

## 1. How a figure gets its place today (short)
- `src/game/olam/hamon.js` = the city + the fixed crews of stages 0-8 (BOOK.hamon.s0…s8). Ground = `__OLAM.floor` (`src/game/dmuyot/olam.js` floorAt): the TOP surface under the sky, so over a wall it answers the wall's top, over a roof it answers the roof.
- `src/crews.js` = the hired crews; `src/crowd.js` = small scenes round the builder ('site'), the plaza, the festivals; `src/life.js` = the finished Temple's cast. Ground of crews + crowd = `stages.groundAt`: the floor, it does not know walls, so over a wall it answers the floor inside the wall.
- No layer asks "is this point inside a built wall in this stage?". No walker asks "does my line cross a wall?".

## 2. Findings

### 2A. The empty world (nobody where somebody must be)
| id | where | what is seen | what it should be | code place | sev | fix idea |
|---|---|---|---|---|---|---|
| O4-01 | Every stage and Phase B, real clock 19:00-05:00. Pictures: /tmp/B/2menof, 2mashkof, 2sgira, 3gvul, 3hish, 3maalot, 3ot, 4kanaf, 4bariach, 4neila, 5gallery, 5light, 5eve | [seen][code] A child who plays in the evening gets a dead world: no crew, no crane, no cart, no beam pile, no city, no pilgrim. Only the act's own 0-2 men, in the dark. | Building goes on by lamp and torch, a watch stands at the gates (24 posts, Middot 1:1), lamps burn in the city's windows. | hamon.js:211 `PROPS.sync(want && !night…)`, :217 `on = want && … !night`, :246 `if (night) a.visT = 0`; crowd.js:348 'night' = guards, officer; life.js phase by night = nobody | S0 | (1) While an act is open, world light = day (or a lit dusk). (2) Night cast instead of "off": see table N (night). |
| O4-02 | Stages 9-15, all works (/tmp/D/09form/01-start, 09sikra, 10malben, 10kevesh, 10nail, 11orez, 11chotem, 11fix, 13kelonsa, 14taim, 15teivah, 15parochot) | [seen][code] The first picture of 12 of the 17 works has zero people. The site of the altar, the Ulam and the Heichal is an empty stone floor. | The busiest stages: whole stones, lime and sand come in, scaffold men, timber, gold and bronze workers, kohanim who learned to build. | hamon.js:205 `SG` map ends at yesod (8); BOOK.hamon has no s9-s15; crews.js:81-90 gives 3 crews (cap 18 bodies) near the act only | S0 | Tables S8 (it also serves 9, 10, 11), S12, S13, S14, S15. SG gets the seven missing names, one letter each (section 3, point 2), because `G.st.includes('10')` also matches '1' and '0'. |
| O4-03 | Women's court during the works, stages 6-15 and Phase B (/tmp/s68/capstan/01-start, wicket/01-start, close/02-a+03-b, vault/01-start) | [seen] 135 x 135 amot of empty paving; one man (close) or nobody. In the free walk of stage 6 by day about 20 people stand there, all in the north-east quarter (/tmp/PC/lime156/02-a). | Stage 6-15: the building's workshop yard (carpenters, bronze men, oil and wine store, Levites rehearsing on the 15 steps). Phase B: men and women coming in, 4 lamps, 13 collection chests, the four corner chambers at work. | s6 has 2 groups here, s7 and s8 none; life.js:78 150 places but cap 24 bodies in all (life.js:101 `DAY_MAX`) | S0 | Tables WC, S6-S15 and PB-day. |
| O4-04 | The whole outer Mount, stages 5-15 (/tmp/s68/golah/01-start, vault/01-start; /tmp/D/*/01-start; /tmp/TZ/8/s5/a-sw.jpg = one man on 300 amot of paving) | [seen] 577 x 880 amot of white floor with three ox carts WITHOUT oxen or drivers standing still, and nobody. | The stone yard: masons, cart lane with drivers, water and bread carriers, guards at the soreg. | s6-s8 have no address outside the courts; the carts are the site train of crews.js (siteTrain, lines ~993-1040; its oxen are made hidden, crews.js:638: agent 1) | S0 | Table OUT (O1-O8, the guards G and eighteen small groups P1-P18), 103 people and 14 walkers, the same in every stage from 3 on. |
| O4-05 | Phase B weekday, outer Mount and courts (walk pictures of /tmp/PB/tlaim, kelim, chotamot, malbish, avtinas, shayara, shichin, ama, karoz, drachim, menorah, bikurim, kupot) | [seen][code] The finished Temple by day is an empty stage: 0-3 people on the plaza, nobody in the women's court, 0-14 in the azarah. | Dawn tamid: 24 ma'amad Israelites, 12+ Levites on the duchan, 13 kohanim at the lamb, 6-9 with the limbs on the kevesh, gatekeepers at every gate, pilgrims circling the Mount. | life.js:101 `DAY_MAX = 24` nearest of 1257, dmut NEAR 170; crowd.js cap 18; hamon.js has nothing inside the Mount after stage 8 | S0 | Table PB-day; a second, cheap crowd layer (instanced, still or 2-frame bakes of the same owned figures) for everybody beyond 40 amot, so that 24 is only the number of LIVING skeletons, not of people. |
| O4-06 | Festivals: /tmp/PB/regel, yk, pesach2, hakhel, shoeva, kitot, omer, birkat | [seen] regel/yk/pesach2: nobody or a handful. hakhel: about 20 in the women's court for "all Israel". shoeva: about 20 Levites on the steps, no dancers, no public. kitot: 5 flat pawns and 4 boys for "the azarah filled" (Pesachim 5:5). omer, birkat: flat pawns. | Filled courts: rows of hundreds, a lane kept free for the service. | Phase B acts draw their own few; life.js cap 24 | S0 | Table PB-festivals: rows with fixed seats, living figures in front, still figures behind. |
| O4-07 | Jerusalem, all stages and Phase B (/tmp/PB/tekiot/03-b, /tmp/B/1bkia/03-b, 1miluy/01-start) | [seen][code] About 4,840 houses, streets, shops, a xystus, a causeway, a paved plaza at the Chuldah gates, and not one person in them. People exist only at the north market (about 19), the north road (6), the Kidron road (8), two tents, the stepped street (18). | A city: open shops, water carriers, donkeys, children, smoke. | BOOK.hamon has no address in the Herodian street, Wilson's causeway, the Tyropoeon, the xystus, the upper market, the Chuldah plaza; crowd.js:235-256 doves + mikveh on the Chuldah plaza play only in 'plaza'/'festival' (never while building) | S0 | Table C (city). Near figures living, far ones still. |
| O4-08 | Stage 1, 1miluy start; stage 0-1 west slope and the south fill (/tmp/B/1miluy/01-start) | [seen] The slope to be filled is bare; the crowd of 8 diggers stands in one lump by the act. | Baskets coming down the slope in a chain, rammers in a row, donkeys with sacks. | s1 groups stand at 21 points, 5 of them in the quarry | S1 | Table S1. |
| O4-09 | Sanhedrin in the Chamber of Hewn Stone: /tmp/PB/gazit (icons on black), /tmp/s68/gazit/01-start, 02-a | [seen] Phase B: icons on a black page, no court of 71. Stage 7: 7 sages, 4 after the first answer, in an empty hall. | 71 in a half circle, two scribes at the ends, three rows of 23 disciples on the floor (Sanhedrin 4:3-4). | h129 gazit; Phase B gazit panel | S1 | 23 living + 48 still in a half circle; 2 scribes; 3 rows. |
| O4-10 | Acts with NOBODY at the work: 2sgira, 2layla, 2memune, 3gvul, 3ot, 3maalot, 4bariach, 4neila, 5light (/tmp/B/…) | [seen] The child closes a ring, sets steps, closes a gate alone. | The three men who do this work beside him. | act packs without `crews` | S1 | Each act: 2 helpers + 1 overseer at fixed places (list per act in table S2-S5). |
| O4-11 | Phase B altar stations: /tmp/PB/tapuach, maaracha, maaracha2, haalaa, machta, kinim | [seen] One hand of the player over the altar; the altar top and the kevesh are empty. | Tamid 2:1: the brothers of the one who won run, wash and come up with rakes and forks: 5-13 kohanim. Tamid 4:3: nine carry the limbs. (deshen: one kohen ALONE is right, Tamid 1:4.) | h157-h159 stations bring no helpers | S1 | Table PB-day, rows "altar". |
| O4-12 | Phase B chambers and stations by the House: etzim (/tmp/TZ/7/r1/02-etzim1-s0.jpg), tlaim, kelim, chotamot (/tmp/TZ/9/l1/02, 04, 06), malbish (/tmp/TZ/9/l2/malbish-0.jpg: empty stairs and a pictogram of a man), chaluka (/tmp/TZ/9/l3/chaluka-0.jpg: two stacks of open hands with sleeves and no bodies), magrefa, haktara, chavitin (/tmp/PB) | [seen] During the work itself nobody is in the picture: no kohen sorts wood, no lamb-keeper, nobody who hands out seals or clothes; "the kohanim withdraw" over empty steps. [calc] 24 of the 79 stations build no man at all, in 20 more the man is never seen (agent 9, F9-27). | etzim: kohanim with a blemish sort the wood (Middot 2:5). magrefa: Levites run to the song, kohanim to bow (Tamid 5:6). chaluka: the watch that comes in and the one that goes out share the bread (Sukkah 5:7-8). | the station packs h157-h164 build no helpers | S0 | Table PB-cast: 210 people and 42 walkers for 58 stations (yoledet, metzora, tzeruf, bechor, chatat, regel: places chosen for agent 9's new camera, F9-47); the other 21 with the reason why nobody is missing. |
| O4-13 | Day offerings played in the dark: olah, shelamim, todah, asham, mincha, dam, nituach, evarim, nisuch (/tmp/PB/…; fresh: /tmp/TZ/7/r1/04-mincha1-s0.jpg, 07-shelamim1-s0.jpg = one man in the dark) | [seen] The slaughter of a day offering stands under a night sky with nobody round. | By day only ("on the day he offers", Megillah 2:5); owner of the offering, kohen, Levite, onlookers in Ezrat Yisrael. | world light follows the player's clock | S1 | Station decides its hour: day stations force day light. People: PB-cast + PB-day. |
| O4-14 | All stages, first 2-8 seconds of every work | [seen] 01-start pictures are empty and people "appear" later: the child's first look is an empty place. | Full from the first frame. | s1Sync runs every 700 ms, figures load one by one, PERCH reads 3 men a frame | S2 | Keep the loading curtain until the act's near cast is loaded and placed. |
| O4-47 | The closing films of stages 6, 7, 9-14 | [code] While the ending runs, every person of the world is hidden ("no idle figures: only the kohen"): the film that should say "look what we all built" shows a deserted Temple. | The people stop their work, look up and rejoice; the kohen in front. | h128/figgate.js:176 `filmFigs()`, called in h128/pack.js:129, h129:112, h132:110, h133:170, h134:214, h135:190, h136:183, h137:251 and director.js:1057 (`film.own`) | S1 | Keep the gate's test (b) (hide only who stands between the camera and the work), drop the blanket `off`; crews get `stand + look at the building` for the film. See G14. |
| O4-48 | The 2.8 s wide look before the first visit of every work, and every camera farther than 170 amot (/tmp/TZ/4/r1/02-s3-over.jpg, 03-s2-over.jpg) | [shot] From above one sees stones, carts and ropes lying in rows on the paving and NO people: bodies are drawn only up to 170 amot. The look that should show "where am I" shows a deserted site. | The same people, still and simple when far. | crowd-dmut.js:17 `NEAR: 170`; olam/mabat.js | S0 | G13: a far layer (one still bake per figure, instanced) for 40-600 amot. |
| O4-49 | Round every work, stages 2-8 | [calc] A ring of emptiness: if ONE man of a crew stands in the act's rectangle, the whole crew goes; also a crew under a hook. Stage 8, frame and pour: 14 of 34 fixed people stay, all of them off camera. Stage 6, table and yard: 29 of 43. City walkers go within 70 amot more. It happens in FILMS too (director.js:1254 acting() is true there): the crew in the middle of an opening picture loses first its ropes and stone, then its men: /tmp/TZ/8/s3/cart-196.jpg and pull-192.jpg, seven seconds apart (agent 2). | The work goes on all round; only the spot itself is free. | hamon.js:216-217 (KEEP, camera target < 12), :231 keepPass; director.js:1019 `__H109_KEEP` | S0 | With the new addresses nobody has to step aside in 33 of the 38 stands of stages 6-15, in the other five 3 to 7 people of about 217; and G8. |
| O4-50 | Stages 2-3, INSIDE the new walls (/tmp/TZ/4/r1/04-s3-court.jpg, 05-s3-nashim.jpg) | [shot] The whole women's court (135 x 135) and the whole Azarah (187 x 135) have not one person; three cranes stand in them with nobody. The dump of stage 3 counts 261 people, 0 of them visible inside the ring. | Pavers, plasterers, crane men. | BOOK.hamon.s3 has addresses only outside; hired crew of 24, 3 visible | S0 | Tables S2, S3 (pavers of the Azarah, masons in the women's court) + CR. |
| O4-51 | Work 8pit, Ein Kerem (/tmp/s68/pit/01-start, 02-a) | [seen] One man and two small figures in a round hole in the middle of an endless empty green field. | A digging place: a second pit, sorters, an ox cart bedded with straw, a water jar and a shade, the road to Jerusalem with a cart on it. | h131/pit.js; BOOK.s08.pit (origin -13900, 2200) | S1 | Table "8pit" below. |
| O4-52 | Stage 0 (/tmp/m0-seker, gram, kamut, ishur; pictures of 22.12, before the new crews of stage 0) | [seen] Dusk, rows of houses with dark windows, 2-3 people. | Morning; surveyors with rods and ropes, donkeys, curious neighbours, children. | – | S2 (old pictures; the 145 men of s0 are not in them) | See 5, not seen. |
| O4-53 | Stages 12-15 | [code] An old rule of 25.11 ("no figures") is written into h135/dadim-model.js:4, h136/pack.js:183, h137/world.js:3, h138/world.js:2; the new order is "fill every stage with workers". | The owner chooses (agent 3 has it as T3-89). | – | S1 | My tables S12-S15 keep both: people all round, nobody at the work's own place, nobody inside the House. |

### 2B. People inside walls, on roofs and wall tops, across the altar
| id | where | what is seen | what it should be | code place | sev | fix idea |
|---|---|---|---|---|---|---|
| O4-15 | Phase B (finished Temple), whole Mount (/tmp/PB/tekiot/02-a = 4-5 pilgrims on the tiles of the Royal Stoa; regel, tekiotrh, musafs; shtei/03-b = two on the top of Nikanor's gatehouse) | [seen][calc] 220 of the 1,099 fixed places of the day crowd stand on something high: all 90 "in the porticoes" are ON the portico roofs (y 33), all 110 "in the Royal Stoa" are on its roofs (y 37-68), 12 of 50 on the chel are on gate tops (y 50), on the Moked's dome (y 43) and on the Gazit's roof (y 37), 2 of Ezrat Yisrael on the Nikanor gatehouse (y 50), 3 kohanim of the "Ulam steps" on the Ulam's cornice at y 100, 1 kohen on the Golah's roof. The newest guard (PERCH) hides only 45 of them: **175 are still drawn on roofs**. | Pilgrims walk UNDER the porticoes between the columns; nobody ever on a roof except a repairman with a rope. | life.js:71-76 (porticoes, stoa), :77 (chel), :83, :91; ground = life.js:107 `floorAt` = `__OLAM.floor` = the top surface (dmuyot/olam.js:42-47); PERCH actors.js:503-507 compares only 4 points 6 amot away, so the middle of a wide roof passes | S0 | Guard G2 (walkable floor nearest the asked level y) + life.js passes its own `y` as the asked level: `floorAt(X,Z,y)` already receives y and throws it away. |
| O4-16 | Building stages 2-15, the few pilgrims "wandering the new platform" (life.js FEW, 54 places) | [calc] About 14 of the 54 are among the same roof places. | On the ground. | life.js:94 `i < 750 && i % 14 === 3` | S1 | Same guard. |
| O4-17 | Stages 2-5, quarry group [60,-470] | [shot] /tmp/TZ/4/r1/02-s2-nroof.jpg, 01-s2-quarry.jpg, 01-s3-quarry.jpg: 7 masons, their seven stones and the carrier work ON the tile roof of the northern portico (y 32), against the sky; PERCH lets them through because the roof is wide. The portico was built in stage 1 over their place. | Stage 2 on: this side is a finished portico; the masons are gone from there. | hamon.js:139 gives every s1 group with z < -395 the stages '012345'; the group's place is under har/roof x -294…271, z -474…-441 | S0 | The quarry groups are valid in stages '01' only; from stage 2 the people work in table S2/OUT. |
| O4-18 | Stages 2-5, quarry groups [45,-425], [64,-414], [33,-412], [57,-412] | [shot] same pictures: about 30 men strike the finished, paved platform (floor 0 since stage 1) in one crowded half circle, 15 amot from the new portico; round them hundreds of amot of empty paving. | No quarry on a finished floor. | same line | S1 | '01' only; their work goes on in the stone yards O1, O2 of table OUT (loose blocks, a cart, two carriers). |
| O4-19 | Stage 1, west and south wall lines | [calc] Men and stones standing in the wall that this stage builds: [0,392] men (3,398),(6,399.5) + 3 stones in the south wall z 394-400; [-292,340] man (-298,336) in the west wall x -300…-294, man (-284.6,332) in a stoa column; [-291,334] men (-296,326),(-300,330); [265,97] men (272,107),(274.6,109.5) and the load (276,108) in the east wall x 271-277. Three men in the ghost wall are visible in /tmp/B/1choma. | Beside the wall line, 2-4 amot inside it; on top only with a scaffold. | grid.js:214, 216, 221, 227 | S1 | New addresses in table S1. |
| O4-20 | Stage 1, carriers | [calc] Four laps go through columns: (59,-460), (52,-445), (257,101), (-287,331), (14,350), (240,84). | Between the columns (9 amot apart). | same, lap lists; no path test in hamon.js:58 `lap()` | S1 | Table S1 laps; guard G3. |
| O4-21 | Stage 2, group [30,-60] | [calc] The carrier walks through the north wall of the women's court at (40,-70). | Round it or through a gap. | grid.js:276 lap [[40,-70],[56,-84]] | S1 | Lap [[34,-50],[60,-40],[90,-10]] inside. |
| O4-22 | Stage 5, groups [40,±58], [100,±58] | [calc] Man (44,±58) and his stone are inside the chamber wall x 44-46; the grown row runs from inside the chamber, through its wall, out to the court. | A crew works inside one room or in the court. | grid.js:332-335 + `grow()` hamon.js:142 | S0 | Table S5. |
| O4-23 | Stage 5, carriers of [120,-40], [118,-44], [118,-34] | [calc] Walk through the wood chamber's walls at (110,-30), (103,-47), (114,-30); the chamber's door is x 117-125 at z -28.5. | Through the door. | grid.js:336, 340, 350-351 laps | S0 | Laps via door point (121,-28.5): table S5. |
| O4-24 | Stage 6, groups [-2,±18] | [shot] all in one picture of today: /tmp/TZ/4/m4/01-s6w-white.jpg (one on the ledge (738,570), two on the gatehouse wall top (645,355), (700,365)). [seen] /tmp/PC/rope156/02-a.jpg (375,195 and 935,70), lime156/02-a.jpg (480,310 and 893,205): on both sides of Nikanor's gate a man stands on a ledge half way up the wall, 15 amot over the court, no ladder, no scaffold. [calc] man (0,±19) and (3.5,±20) INSIDE the wall (x 0-6), (7,±21) inside the instrument chamber; one row stands on three different floors (6, 13.5, 15.5). | Masons on a scaffold in front of the gatehouse, or on the court floor, x 12-16 and more. | grid.js:360-361 | S0 | Table S6 (nobody nearer than x 26 on the court side, x -14 on the Azarah side). |
| O4-25 | Stage 7, group [-150,-62] | [calc] Man (-144.5,-60) and two stones inside the Moked's inner walls. | In front of its door, z -55…-52. | grid.js:370 | S1 | Table S7. |
| O4-26 | Stage 4, all masons at z ±88/±86 and [160,14] (49 men) | [calc] They stand on the chel's stairs (12 half-amah steps): the man on one step, his stone 1.5 higher on another; on the south side the stone is stuck in the step. | A level place: the top of the chel (z ±76…±83) or the ground outside the stairs (z ±95). | grid.js:310-319 | S1 | z ±88 becomes ±80 beside the gates (x -108, -82, -51, -25; tested), [160,14] becomes [152,20]. |
| O4-27 | Stage 4, groups [-20,±58] | [calc] One row of seven runs over the duchan's steps: 16, 14.5, 13.5. | One level. | grid.js:323, 327 + grow() | S1 | Turn the row along z, or `noGrow`. |
| O4-28 | Stage 3, hired crew (crews.js) | [calc] The three rope men walk in a straight line from [215,40] to (88,-94)…(104,-95): through the soreg's lattice, the east wall and the north wall of the women's court, and the lattice again. | Around the ring or through the gaps N x -44…-32, E z -8…8. | crews.js:68 `rope`, `enter`; crews.js:193 `walkTo` = one straight line | S0 | Enter for the rope men = [120,-110] (free, tested) + G3. |
| O4-29 | Stage 4, hired crew | [calc] The crew crosses the finished lattice x 165 five times, one man stands IN it (165,12), the pile-to-drop loop crosses it on every trip. | Through the east gap z -8…8. | crews.js:69-70 | S0 | Via point (165,0); stand (160,12). |
| O4-30 | Stages 8-11 (altar), hired crew | [calc] 3 of 6 setters walk from [-72,-30] straight over the altar (x -54…-22). | Nobody steps on the altar's foundation except to lay it; they go round its north side (z -26). | crews.js:81-82 | S0 | Via point (-18,-27). |
| O4-31 | Stage 12 (kiyor), hired crew | [calc][seen] Everybody enters over the kevesh from [-40,52]; the third man walks through the laver itself to (-69,12). /tmp/D/12dadim/01-start: about 20 people between the kevesh and the laver, some on the kevesh. | Nobody walks on the kevesh ("not by steps", Exodus 20:23; it is a holy way). They come from the west side of the Golah, z 45-56. | crews.js:83-84 | S0 | enter [-100,50], stand 3 = [-70,26]. |
| O4-32 | Stage 13 (Ulam), hired crew | [calc][seen] Everybody from [-30,56] over the kevesh AND over the altar to z -30…-42. /tmp/D/13sharsheret/01-start, 13maltra/01-start: pilgrims and workers on the kevesh and on the altar. | From the korban gate (-95,-63) for the north half, from the water gate (-38,63) west of the kevesh for the south half. | crews.js:85-86 | S0 | Two enters, chosen by the sign of the stand's z. |
| O4-33 | All stages, north road (BOOK.hamon.north) | [calc] 6 walkers of the road from the market walk through the Mount's north wall at (92,-480) and then on the roofs of the north and east porticoes (floor from the sky): the road ends at (262,-380) inside the Mount. | The road runs outside, along the north wall, to the Sheep Gate corner. | grid.js:203 `north` | S0 | New road, tested (no wall, no house, slope under 1 amah a step): [[20,-515],[90,-500],[180,-498],[262,-500]]. Not round the corner: the Kidron slope there falls 21 amot in 30. |
| O4-34 | Stage 6, /tmp/B/6close/01-start; stage 2, dump /tmp/TZ/4/r1/s2.json | [seen] a person on the roof line of Nikanor's gate; [shot] a boy pilgrim (yeled-kehe) stands on the west portico's roof at (-278,-54), y 30.5. | Nobody. | floorAt + walker (PERCH skips `a.path`) | S1 | G2 + G4. |
| O4-35 | Stage 10-11 works, /tmp/D/10kevesh/03-b, 12dadim/01-start | [seen] Three workers stand on the finished kevesh while it is being limed. | Only the two men with the trowels on it, on a plank. | crowd.js 'site' offsets (scribe, overseer, onlookers) take the floor under them, whatever it is | S1 | 'site' spots only on the builder's own floor (difference up to 1 amah), never on altar, kevesh, laver. |
| O4-36 | Stage 8, masons beside the altar | [code] The men at [-58,16] and [-20,-24] swing an IRON hammer/mallet beside the altar's foundation. | "Iron does not touch them" (Middot 3:4, Exodus 20:22): whole stones, wooden beaters, plaster, cloths. | grid.js s8 'hammer'; hamon.js:165 gives 23-patish / 24-makevet to every 'hammer' | S1 | s8 uses 'carry', 'kneel' (a wooden beater), 'dig' (lime mixing); never `dmutTool` iron in s8-s11. |
| O4-62 | Stage 6 from the first second (/tmp/TZ/4/m4/01-s6w-white.jpg (627,300); m3/01-s6-nashim-before.jpg (523,58)); stage 7 (/tmp/TZ/4/m5/01-s7-moked.jpg (772,258)); a child's own save (/tmp/TZ/1/s2/02-s6saved-nik.jpg (681,83)) | [shot][code] MASONS ON A SCAFFOLD THAT NOBODY DRAWS. A hired mason hammers in the empty air: stage 6 at (12.2, y 50.2, -6.2), 44 amot over the court; stage 7 at (-168, y 28.2, -83.9), 23 over the pavement before Beit HaMoked. Read live from the game: his height is exactly the top level of the old model's scaffold, which the new stages do not draw. At the first second of stages 2, 4, 5 nobody flies (read live); in stage 5 the level is on the floor at the start and by the code rises to y 18 as the stage grows [calc]. | On the ground, or on a scaffold one can see. | crews.js:318 (every second mason, up to 3 a site, goes up), scaffOf :237, scaffY :253, assignUp :429 | S0 | One condition in scaffOf(): return null unless that scaffold is really drawn (its mesh visible and count over 0); then they get work on the ground. |
| O4-61 | The women's court's east gate, stages 6-15 and Phase B by day (/tmp/TZ/4/m2/03-B-east-before.jpg; stages 6 and 13: test of run m3) | [shot][calc] The main entrance is shut at noon: golden leaves in Phase B, a dark panel at (150.1, 8.2, 0) in stages 6 and 13. Pilgrims, porters and carts walk through it. Nikanor's bronze leaves are the same case (agent 9, F9-48). | Open from morning till evening, shut at night (keys and doors: Middot 1:9; Ben Gever over the locking of the gates: Shekalim 5:1). | meshes stage-gates/gold (x 150.3), /dark (150.1), /ash (138); stage-nikanor/bronze (10.3), /dark (10.1), /ash (-4) | S1 | By day the leaves stand turned against the side walls, or are hidden. Tried live (hidden): m4/01-B-nashim-after.jpg, the view opens through both gates to the altar. |
| O4-59 | The north market and its village (stages 0-1 and the free walk): /tmp/TZ/8/s1/market.jpg, zoom /tmp/TZ/4/sheets/well.png; /tmp/TZ/8/s1/tents.jpg, zoom /tmp/TZ/4/sheets/tents-zoom.jpg | [seen] TWO WOMEN AND THEIR JARS STAND INSIDE THE WELL. A woman stands half in the cloth of the black tent. [calc] Both tents stand on steep ground (43 and 26 degrees): one side hangs, the other is buried (agent 8's root, olam.js:31). The buyers' road goes through the ox cart, the village road through the walls of both stone houses, the porter through a basket. [seen] Round this: three sellers without a buyer, 8-20 amot of bare sand between the stalls, the camp's store with nobody, a cart without a driver. | One woman draws at the edge of the well, others wait their turn; a lane full of buyers. | grid.js BOOK.hamon.well: 1.5 and 1.7 amot from the middle of a well that is 3 amot in radius (k19, 1.6 high); tents[1], buy, porter, village; nobody compares a man with the props of BOOK.olam (olam.js) | S0 (the well), S1 | Table M (16 groups, tested against every prop's true size: `/tmp/TZ/4/pop/props.mjs`); the tents go down to the valley floor, (346,-212) and (346,-188), a quarter turned. G1 must know the props too. |
| O4-60 | Phase B, chambers of the lambs and of the seals (grid.js:2477, :2512) | [code][calc] tlaim is played at (-24,-58), 140 amot from the room of the lambs, which IS built in Beit HaMoked with its pens (-176…-173, -66…-60) and stands empty. chotamot is played at (-70,62) on the kohanim's court: its customers are men of Israel, who may not stand there (Kelim 1:8). | Both rooms belong to Beit HaMoked (Tamid 3:3; for the lambs also Middot 1:6). | the stations were put "at the door" where the camera is easy | S2 | tlaim: in the hall at the door of that room, (-164,-62). chotamot: in the outer half of that hall, (-160,-78), which is not holy ground, so men of Israel may come in from the chel (Middot 1:6-7); the queue of PB-cast goes with it. |
| O4-54 | Stage 6, second crane (-2,26) | [calc] Its legs stand inside the Azarah's east wall (x 0…6) and its stone hangs at (-2,12), inside the masonry of Nikanor's gatehouse (x -4…10, z -14…14). Stage 4 crane (-74,-100): the stone hangs over the chel's stairs. | A crane stands on a floor, its stone hangs over the place it is going to. | grid.js BOOK.hamon.props | S1 (for agent 1) | Take the second crane of stage 6 away or put it at (24,30) yaw π. |
| O4-55 | My own tables, a warning | [code] PERCH hides every standing man whose floor is 5 amot over the ground 6 amot from him. That is right for walls, wrong for the kohanim on the altar's top and on the upper half of the kevesh (table PB-day), and for masons on a real scaffold. | – | actors.js:503-507 | S1 when the tables go in | A field `top: 1` on such a man (or `a.cast = true`, which PERCH already respects). |

### 2C. Crews that vanish, clump, or stand in rows
| id | where | what is seen | what it should be | code place | sev | fix idea |
|---|---|---|---|---|---|---|
| O4-37 | Stage 4 carpenters' yard [-74,-88] (7 men + carrier); stage 8 stone carriers [-14,20] (6 men + carrier) | [calc] Always switched off: their own crane's hook (-74,-86) and (-14,20) is above their place, and the "nobody under a stone" rule removes the WHOLE group. | The yard works, and nobody is under the stone. | hamon.js:217 + props grid.js:284-291 | S1 | The new addresses in tables S4 and S8 are outside the hook's circle, so the cranes may stay. And the rule should hide only the man under the hook, never his group (G8). |
| O4-38 | Rope teams, 9 groups: s0 [-200,250], [-232,372]; s2 [-100,-98]; s3 [192,20], [60,100]; s4 [-92,-94], [16,18], [-38,-48]; s6 [60,12] (also [64,-414], [-233,-97] with 2 behind) | [calc] After growing to 8 the block lies in the middle of the team: one man inside it, 2-3 behind it. | All men on one side, the block 4 amot in front of the first. | hamon.js:168-171 load = centre − 7, 142 grow() | S1 (agent 1 owns the fix) | load = centre − dir·(half the row + 4). |
| O4-39 | All fixed crews, stages 0-8. Clearest picture: /tmp/PC/msg154/02-a.jpg (stage 4) | [seen][code] Five rows of seven identical masons, 3.6 amot apart, all facing one way at the same distance from their stones: a drill, not a building site. | Clusters of 3-5: one cuts, one holds the measure, one carries, one brings water; different angles. | hamon.js:142 grow() | S1 | A group may say `n: 0` (no growing); all tables below give every man by hand. |
| O4-40 | Lumps: /tmp/PC/orders155/02-a.jpg + letter155/02-a.jpg (stage 5: 17-20 men in one heap at the foot of the golden lamp while two thirds of the court are empty); /tmp/PC/lime156/02-a.jpg (stage 6: 15 in one heap at (1080,630)); /tmp/D/09form/03-b, 10nima/01-start, 11chilutz/01-start (5-6 at the altar's NW corner), 10malben/03-b (5), 12dadim/01-start (about 20 between kevesh and laver), /tmp/B/1miluy/03-b (8 diggers), /tmp/s68/frame/01-start (8 in one corner), finale/03-b, steps/02-a, /tmp/PB/avtinas/03-b (about 10 at the duchan) | [seen] 4-20 bodies in one heap, arms through each other, the rest of the court empty. | 2.5 amot between shoulders; one job = one spot. | crews.js keepClear :1048 pushes everybody to the NEAREST EDGE of the act's rect, all to the same edge; crowd.js 'site' offsets fixed around the builder; two layers (hired crew + fixed crew) use the same yard | S1 | keepClear: each man gets his own seat along the edge (2.5 apart), the rest leave the frame. The tables keep 1.9 amot at least between any two men, also between the layers. |
| O4-41 | /tmp/s68/night/02-a, 7night | [seen] About ten sleepers in one heap round and partly over the hearth, heads toward the fire. | Tamid 1:1: the elders sleep in rows with the keys, the young kohanim each on his cloth on the FLOOR along the walls; the hearth is free. | h129 night | S1 | 2 rows along the walls, 3 amot apart, feet to the fire. |
| O4-42 | Stage 5, [64,±54] and [84,±54] | [calc] The two grown rows overlap at x 72…79: six pairs stand 0.6-1.2 amot apart, inside each other. | 2.5 apart. | grid.js:342-345 + grow() | S1 | Table S5. |
| O4-43 | Stages 0, 4, 5 | [calc] 145, 149 and 142 fixed men want a body; the cap is 90 for all of them AND the city. The farthest crews are not drawn at all. | Every man in the picture has a body. | hamon.js:47 `dmutMax: 90` | S2 | Tables give 60-85 per stage, spread by view. |
| O4-44 | Fixed men per stage today: 0:145, 1:109, 2:92, 3:106, 4:149, 5:142, 6:41, 7:35, 8:32, 9-15: 0 | [calc] The world gets EMPTIER as the Temple grows. | The other way round. | BOOK.hamon | S0 (with O4-02) | Tables. |
| O4-45 | Phase B day crowd | [code] Every fixed place has a random yaw, no work, and 158 walkers go to random points in a rectangle, 4 of them back and forth on the kevesh. | Owner's rule: a fixed address, a visible work, nobody walks aimlessly. | life.js:61 (random yaw), :115-126 | S1 | Table PB-day: lists with yaw and work. |
| O4-46 | /tmp/PB/yoledet | [seen] The woman after childbirth is a man. | A woman, with one helper. | station's figure id | S2 (agent 2 has it too) | id 'isha-ola-regel'. |
| O4-56 | Ropes and stones without people: /tmp/TZ/4/r1/01-s3-quarry.jpg (a rope of eight men, one man drawn, seven pieces of rope hang in the air); /tmp/PC/letter155/02-a.jpg (stage 5, (1170,235): a fan of eight ropes to an empty floor); r1/02-s3-over.jpg (rows of stones, nobody) | [shot][seen] The rope and the stone stay when the man is not drawn. | No man, no rope. | hamon.js ropeOf(): hides a rope only for `keepOff`, `vis < 0.01`, too far from his place; a man without a body (over the cap of 90, farther than 170 amot, figure not loaded yet) still has vis 1. STONE has no such test at all | S1 | One flag "this man is drawn now" (`CD.take(a)`) for his rope and his stone. |
| O4-57 | Every world crane, stages 3, 4, 6, 7, 8 | [calc] 0 men within 8 amot of the cranes (stage 3: three cranes; 4, 6, 7: one each); only the two misplaced ones have 1-2 men by chance. The wheel turns by itself. | Two men walk in the wheel, one holds the guide rope, one gives the signs. | BOOK.hamon.props has no people | S1 | Table CR (tested) + agent 1's K1-02 (the two men in the wheel). |
| O4-58 | Fixed crews without their stones, stage 5 and on | see agent 9, F9-01 (STONE pool of 420 for all stages together). | – | hamon.js:124 | S1 (agent 9) | With my tables the need is 47 to 102 stones and things a stage: fill the pool for the running stage only (G11). |

## 3. Population: who, where, doing what, how many

**How it was made.** 312 different groups (1,143 people in fixed places, 243 walkers, 231 things they work on) and 58 station casts (210 + 42), 764 group-and-stage tests. Every man, every thing before him and every half amah of every walking line was tested by numbers against what stands in that stage: walls, columns, roofs, gate towers, stairs, lamps, laver, altar, machines, crane hooks, the hired crews' own places, the other men, the pools, the steep ground outside, and the 850 pieces that stages 5-7 leave only in a child's own game (agent 7). Result: nobody and nothing in a wall, in water or on an open edge, no two standing men nearer than 1.9 amot, no line through a wall, also when the walkers keep to their right-hand lanes (deliberate exceptions: the steps of Nikanor, the kevesh, the altar top).

**Then the same tables ran in the game's own crowd code** (`src/game/olam/hamon.js` + `src/actors.js`, without a browser, 20 to 120 seconds for every stage; tool `/tmp/TZ/4/real/real.mjs`):

| stage | today's groups | the tables below |
|---|---|---|
| 2 | 5 places in walls, 7 men on the portico's roof | 61 stand, 19 walk, 0 wrong |
| 3 | 7 men on the portico's roof | 136 + 21, 0 wrong |
| 4 | 8 men on the portico's roof | 154 + 19, 0 wrong |
| 5 | 10 places in walls, 9 men on a wrong level | 142 + 21, 0 wrong |
| 6 | 6 men in the walls of Nikanor's gate | 186 + 21, 0 wrong |
| 7 | 1 in a wall, 5 on the vault of Beit HaMoked (y 42.7) | 197 + 28, 0 wrong |
| 8 | 26 people in all | 195 + 25 (*) |
| 9-15 | nobody | 187 to 195 + 23 to 27 (*) |
| Phase B, day | no group of this layer | 164 + 45, 0 wrong |
| Phase B, night | nobody | 27 + 3 |
| city + market | 3 sellers, 2 at the well (inside it), about 25 on roads | about 206 seen (102 in stage 1) |

(*) one thing remains: the carriers of stages 8-11, 14 and 15 walk through Nikanor's gate, whose bronze leaves are drawn shut. By day they must stand open; agent 9 found the same from the child's side (F9-48); the women's court's east gate too (O4-61).

**What the child sees** (his eye, 8 directions round every work, only people really in the picture and not behind a wall), median before and after: stage 6: 4 → 9 · 7: 1 → 2.5 · 8: 7 → 11 · 9: 5 → 10 · 10: 4 → 9.5 · 11: 3 → 5.5 · 12: 4.5 → 12.5 · 13: 1 → 5.5 · 14: 0.5 → 4 · 15: 0 → 4.5 ("before" = an older, thinner version of these tables; today's game gives 0 from stage 9 on). From a wide view: Azarah 32-46, women's court 42-57 in stages 6-15, Phase B 37 and 90 people in one picture; the layer can draw 90. Beyond 170 amot only the far crowd G13 fills the picture.

**The crews stay while the child works:** in 33 of the 38 stands of stages 6-15 nobody has to step aside; in the other five 3 to 7 people of 214 to 220.

**How to put it in.**
1. New file `src/game/world/people.js` = the code block of section 6, exactly as it stands.
2. The change of `src/game/olam/hamon.js` in section 7 (93 changed lines, written and run, behind the switch `?olam=old`; nothing is deleted). It gives stages 9-15 their letter (one letter each: 9, a, b, c, d, e, f; with '10' the test `includes` would also match '1' and '0'), lets stage 15 and Phase B in, takes the groups as written, spreads the walkers, draws the things, moves the act's ground from the crew to the man (G8), gives the walkers right-hand lanes, frees the men of the tables from PERCH (`cast`: their places are tested; G8 is asked in the sync instead), and carries two repairs of agent 2: the ropes are no floor (D2-79) and a man out of the picture gets his floor too (D2-154). Agent 2's line alone would leave the crews under the ground for up to 26 seconds, because `ground()` keeps its first answer, given before the floor reader starts, for 20 seconds; one more line cures it (run: with today's code the unseen men of stage 3 are still 50 amot down after 45 seconds, with the change all stand right one second after the reader starts). Agent 2 ran this file in the real start order: nobody under the ground, nobody on a wall top; with it, take from his /tmp/TZ/2/patch/roots.diff ONLY the line of dmuyot/olam.js (glass things are no floor).
3. Before it: G2 (floor nearest to the asked level), else the four oil and wine carriers of the women's court jump onto the lintels of the chamber doors (y 20); and the platform round the courts, one line in `siteOpen()` (agent 1, K1-27): 6 of my men in stage 3 and 14 in stage 4 stand on it. Test it with a page opened by a link AND with a saved game: they break differently.
4. With it: Nikanor's bronze leaves open by day; `life.js` gives up its own fixed places when PB-day is on; two small models that nobody has yet: the curtain cloth of S15 (12.4 x 5.2, lying at the height of the knees) and the sieve.
5. The cranes: if agent 1's table F goes in, take the crane men from there; my table CR belongs to today's crane places.

**The words of the tables.** strike = the mason's blow · kneel work = on his knees at a stone, a pot, a cloth · bent work = digs, stirs, rakes · on the rope: three men or more = agent 3's `haul`: they walk away from the load, the load stands behind the last man; one man alone (crane, well) = `tug`: he looks at the load · lever = pushes from behind · stand = holds the measure, gives the sign, counts, waits for the load; he looks at the work. Agent 3's clips (03-tnua.md, table 1b) give every word its movement, agent 1's recipe R2 gives every team ONE rope (tested on my ten teams: every man within 0.6 amah of it). The two teams of stage 5 that lift joists, (80,-49) and (66,49), have no sled: their rope goes up over a block on the wall's top (pattern: h130/raise.js). From stage 8 on, inside the Azarah: wooden tools, cloths and plaster only, no iron (Middot 3:4; 1 Kings 6:7).

**People per stage (fixed + walking), against today:**

| stage | today | new | | stage | today | new |
|---|---|---|---|---|---|---|
| 1 | 109 | 41 + 18 in ten new groups, 36 + 12 of the old ones without growing (107 in all) | | 8-11 | 32 / 0 / 0 / 0 | 195 + 25 |
| 2 | 92 | 61 + 19 | | 12 | 0 | 192 + 24 |
| 3 | 106 | 136 + 21 (+ 6 at cranes) | | 13 | 0 | 193 + 23 |
| 4 | 149 | 154 + 19 (+ 2) | | 14 | 0 | 189 + 25 |
| 5 | 142 | 142 + 21 | | 15 | 0 | 187 + 27 |
| 6 | 41 | 186 + 21 (+ 2) | | city | about 50 | + 108 + 83, and 1,283 far (C-far) |
| 7 | 35 | 197 + 28 (+ 2) | | Phase B day | 24 bodies | 164 + 45 near, + far rows |
| market | about 19 | + 35 + 19 (table M) | | Phase B stations | 24 of 79 without a man | + 210 + 42 (PB-cast) |

**T: the things they work on** (field `o` of the code; kind, how many of the 234 (some stages share a group, so its things are written once or twice), size w x h x d in amot, what it is made of now and later). The patch draws them at once as plain blocks in the right colour, size and place, so no crew works on air on the first day; the model comes later without touching an address. N-numbers = agent 6's list "build once" (06, chapter 21).

| kind | n | size | model we own, or the one to build |
|---|---|---|---|
| block | 41 | 1.3 x 0.55 x 0.9 | N1 dressed stone (a mason who strikes brings his own: 1.9 x 0.95 x 1.2) |
| slab | 29 | 1.6 to 2.2 x 0.3 to 0.7 x 1.4 to 1.8 | N1 / N19 |
| pail | 27 | 0.7 | N31 pail of lime with a brush |
| metal | 17 | 1.1 x 0.5 x 0.8 | a low wooden block with the bronze or gold piece on it |
| board | 14 | 2.4 x 0.4 x 0.6 | N4 plank |
| sledstone | 12 | 3 x 1.5 x 1.7 | owned: 79-mizchelet-avanim-v3 |
| sledbeam | 1 | 5 x 1.5 x 1.7 | the same sled, a lintel on it |
| beam | 4 | 8.4 x 1 x 1 | N9 cedar pole on short rollers |
| jar | 14 | 0.8 x 1.2 | owned: k06, k08 |
| baskets | 13 | 0.9 x 0.5 | owned: k09, k10 |
| sack, pot | 1, 2 | 0.9 / 1 | owned: k18, k07 |
| trough, basin | 8, 4 | 2.2 x 0.6 x 1.2 / 1.2 to 1.9 | N31 |
| cord, rope | 6, 1 | 8 / 10 long | owned: 31-chevel-mida-v4; N29 |
| stoneheap, sandheap | 5, 3 | 1.5 to 1.9 x 0.6 to 1 | N3, N2 |
| trestle, frame, scaletable, plantable | 4, 4, 3, 1 | 5 to 7.4 x 1.4 / 2.4 x 0.5 / 1.8 x 1.2 / 1.7 x 1.2 | N30, N4; the plan itself is owned: 41-megila-v4 |
| logs, beamonblocks | 5, 2 | 1.6 x 0.5 / 9 x 1.1 | N9, N27 |
| cloth, curtain | 4, 1 | 1.5 x 0.2 / 12.4 x 5.2 | N14, N16 |
| tiles, bowls, lavermodel, plan | 2, 2, 1, 3 | 1.2 / 2.2 / 1.7 x 2.2 / 1.4 | tiles and bowls in code; 70-kiyor small; 41-megila-v4 |

#### OUT: the outer Mount (shared by stages 3-15; stage 2 without O2, O6, G)

| key | who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|---|
| O1 | stone dressers + 2 carriers | W | x 109…125, z -144…-133 | 3 strike, 1 kneel work, 1 stand · block | 5 + 2 walkin551 lines 58242 chars
sing yard | W | x 182…189, z -98…-90 | 2 strike, 1 kneel work · block | 3 + 1 walking |
| O3 | carpenters (beams for the gates and roofs) | W | x -36…-19, z 131…140 | 3 strike, 1 kneel work, 1 stand · board | 5 + 2 walking |
| O4 | plank planers | W | x 55…66, z 124…133 | 2 strike, 1 kneel work, 1 stand · board | 4 + 1 walking |
| O5 | lime pit: slaking and stirring | W | x -243…-232, z 17…26 | 3 bent work, 1 kneel work · pail | 4 + 2 walking |
| O6 | cart unloading by the east gap; porters in through the east gate | W | x 192…203, z 16…24 | 1 stand, 1 kneel work, 1 strike · block | 3 + 3 walking |
| O7 | water jars and bread for the crews | W | x 97…103, z 110…111 | 1 kneel work, 1 stand · jar | 2 + 2 walking |
| O8 | the drovers camp: fodder and water for the oxen | W | x -214…-207, z -146…-138 | 2 kneel work, 1 stand · 2 x jar | 3 + 1 walking |
| G | guards at the soreg gaps | Lg | x -165.5…168, z -94.5…94.5 | 8 stand | 8 |
| P1 | a stone on a sled: five on the rope, one lays the rollers | W | x 94.4…98.1, z 259.3…273.4 | 5 on the rope, 1 kneel work · stone on a sled behind the last man | 6 |
| P2 | pilgrims stop to look at the building, a child points | F | x -162.2…-157.7, z 145.5…148.2 | 4 stand | 4 |
| P3 | a stone on a sled: five on the rope, one lays the rollers (2) | W | x -48.4…-34.5, z -332.7…-328.8 | 5 on the rope, 1 kneel work · stone on a sled behind the last man | 6 |
| P4 | stone dressers in a yard | W | x 115.5…124.2, z -306…-297.8 | 3 strike, 1 kneel work · block | 4 |
| P5 | a stone on a sled: five on the rope, one lays the rollers (3) | W | x -40.7…-38.4, z 292…306.3 | 5 on the rope, 1 kneel work · stone on a sled behind the last man | 6 |
| P6 | women from the city bring bread and a jar, two builders eat | F | x -120.7…-115.3, z -143.3…-138.6 | 2 stand, 2 kneel work · cloth on the ground | 4 |
| P7 | stone dressers in a yard (2) | W | x 17.5…26.1, z -151.9…-143.8 | 3 strike, 1 kneel work · block | 4 |
| P8 | pilgrims stop to look at the building, a child points (2) | F | x 194.9…199.4, z -64.5…-61.9 | 4 stand | 4 |
| P9 | sifting sand and lime | W | x 124.7…127.7, z 150.5…155.3 | 2 bent work, 1 kneel work · heap of sand and a sieve | 3 |
| P10 | pilgrims stop to look at the building, a child points (3) | F | x -239.2…-234.8, z 54.6…57.2 | 4 stand | 4 |
| P11 | women from the city bring bread and a jar, two builders eat (2) | F | x 187.2…192.5, z -157.3…-152.5 | 2 stand, 2 kneel work · cloth on the ground | 4 |
| P12 | carpenters plane a plank on two trestles | W | x -260.9…-255.1, z -64.8…-62.3 | 1 strike, 1 kneel work, 1 stand · board on two trestles | 3 |
| P13 | scribe counts stones: one calls the number, one writes | I | x 146.1…148.6, z 145.1…147.7 | 2 stand · heap of stones | 2 |
| P14 | Levite guards, two and two | Lg | x 190…190.3, z -226.4…-223.6 | 2 stand | 2 |
| P15 | scribe counts stones: one calls the number, one writes (2) | I | x 20.4…23.8, z -231.7…-230.7 | 2 stand · heap of stones | 2 |
| P16 | Levite guards, two and two (2) | Lg | x -168.4…-165.7, z 166.7…167.6 | 2 stand | 2 |
| P17 | Levite guards, two and two (3) | Lg | x 111.6…114.4, z -337…-336.7 | 2 stand | 2 |
| P18 | stone dressers in a yard (3) | W | x 207.7…215.3, z 30…37.5 | 3 strike, 1 kneel work · block | 4 |

Sum: 103 + 14 walking.

#### WC: the women's court as the building's workshop (stages 6-15)

| key | who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|---|
| C1 | bronze smiths in the SE chamber (its hearth) | W | x 110…131, z 40…58 | 3 strike, 1 kneel work, 1 stand · metal plate on a block | 5 + 1 walking |
| C2 | carpenters in the wood chamber (NE) | W | x 112…135.5, z -57…-46.5 | 2 kneel work, 3 strike · 2 x board | 5 + 2 walking |
| C3 | plasterers and water drawers in the NW chamber | W | x 20…36, z -56…-40 | 2 kneel work, 2 strike · 2 x pail | 4 + 1 walking |
| C4 | oil and wine store: jars counted and carried | W | x 20…38, z 35…44 | 2 kneel work, 1 stand · 2 x jar | 3 + 1 walking |
| C5 | stone dressers, north side | W | x 68…79, z -50…-41 | 3 strike, 1 kneel work · block | 4 |
| C6 | gold and bronze beaters, south side | W | x 69…80, z 40…49 | 1 kneel work, 2 strike, 1 stand · metal plate on a block | 4 + 1 walking |

Sum: 25 + 6 walking.

#### CR: two men at every world crane (stages 3, 4, 6, 7, 8), beside the two walking in its wheel (agent 1, K1-02)

| stage | crane | guide rope man (x, z, yaw) | sign giver (x, z, yaw) |
|---|---|---|---|
| 3 | (128, 56) | (121.6, 42, 1.57) | (135, 46, -2.09) |
| 3 | (-172, -52) | (-165.6, -38, -1.57) | (-179, -42, 1.05) |
| 3 | (128, -56) | (134.4, -42, -1.57) | (121, -46, 1.05) |
| 4 | (-74, -100) | (-66.5, -94, -0.75) | (-82, -95, 0.73) |
| 6 | (66, -34) | (59.6, -20, 1.57) | (73, -24, -1.05) |
| 7 | (-108, 46) | (-101.6, 60, -1.57) | (-115, 56, 1.05) |
| 8 | (-14, 34) | (-20.4, 20, 1.57) | (-20.5, 25.5, 2.27) |

#### S1 (replaces the groups that stand in walls; the others of BOOK.hamon.s1 stay, without grow())

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| south wall masons (was [0,392]) | W | x -9…13, z 384…390.5 | 3 strike, 1 kneel work, 1 stand · block | 5 + 1 walking |
| west wall masons (was [-292,340]) | W | x -291.5…-283, z 338…349 | 2 strike, 1 kneel work, 1 stand · block | 4 + 2 walking |
| west wall, second gang (was [-291,334]) | W | x -291…-285, z 304…314 | 2 strike, 1 kneel work, 1 stand · block | 4 + 1 walking |
| east wall masons (was [265,97]) | W | x 261…267.5, z 90…102 | 2 strike, 1 kneel work, 1 stand · block | 4 + 2 walking |
| east fill (was [245,100]) | W | x 243.5…251, z 112…126 | 3 bent work, 1 kneel work · basket | 4 + 2 walking |
| south fill, basket chain | W | x -7…7, z 356…366 | 4 bent work | 4 + 3 walking |
| south fill, rammers | W | x -27…-14, z 362…371 | 1 kneel work, 3 bent work · basket | 4 |
| quarry: splitters (instead of [60,-470], roofed from stage 2) | W | x 49…68, z -427…-417 | 3 strike, 1 kneel work, 1 stand · block | 5 + 2 walking |
| west fill by the stoa (was the same place, one man in a column) | W | x -251…-240, z 336…346 | 3 bent work, 1 kneel work · basket | 4 + 2 walking |
| south slope: baskets from the hill to the fill | W | x -66…-54, z 324…327 | 3 bent work | 3 + 3 walking |
 Sum of this list: 41 at work + 18 walking.

#### S2

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| block dressers, west wall; carriers from the west road | W | x -229…-218, z -46…-29 | 3 strike, 1 kneel work, 1 stand · block | 5 + 2 walking |
| block dressers, west wall south half | W | x -223…-218, z 34…51 | 3 strike, 1 kneel work · block | 4 + 1 walking |
| a block on its sled dragged west along the north wall: 6 on the rope, one lays rollers, one levers behind | W | x -141…-119, z -104…-96 | 6 on the rope, 1 kneel work, 1 lever · stone on a sled behind the last man | 8 |
| stone yard, north-east | W | x -34…-16, z -102…-94 | 3 strike, 1 kneel work, 1 stand · block | 5 + 2 walking |
| stone yard, south-west | W | x -152…-140, z 96…104 | 3 strike, 1 kneel work · block | 4 + 1 walking |
| filling the footing trench | W | x -72…-59, z 97…104 | 3 bent work, 1 kneel work · basket | 4 + 2 walking |
| masons inside the women's court walls | W | x 28…41, z -51…-41 | 3 strike, 1 kneel work · block | 4 + 1 walking |
| masons inside the women's court walls, south | W | x 28…41, z 42…51 | 3 strike, 1 kneel work · block | 4 |
 Sum of this list: 38 at work + 9 walking. With OUT O1, O3, O4, O5, O7, O8.

#### S3

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| post dressers, north-east | W | x 197…207, z -57…-45 | 2 strike, 1 kneel work, 1 stand · block | 4 + 1 walking |
| lattice carpenters, north side | W | x -77…-64, z -103…-97 | 3 strike, 1 kneel work · board | 4 + 1 walking |
| a step block of the chel dragged west | W | x -189…-168, z -102.4…-98 | 6 on the rope, 1 kneel work · stone on a sled behind the last man | 7 |
| step layers, south | W | x -104…-92, z 97…104 | 2 strike, 1 kneel work, 1 stand · slab | 4 + 2 walking |
| post dressers, south | W | x 15…28, z 97…104 | 3 strike, 1 kneel work · block | 4 + 1 walking |
| post dressers, west | W | x -224…-218, z -40…-22 | 3 strike, 1 kneel work · block | 4 + 1 walking |
| pavers on the chel, north | W | x -20…-8, z -80…-78 | 2 kneel work, 1 strike · 2 x slab | 3 |
| pavers on the chel, south | W | x -86…-74, z 78…80 | 2 kneel work, 1 strike · 2 x slab | 3 |
| pavers of the Azarah | W | x -77…-63, z -11…-1 | 2 kneel work, 2 strike · 2 x slab | 4 + 1 walking |
| pavers of the Azarah, west | W | x -147…-133, z 7…18 | 2 kneel work, 2 strike · 2 x slab | 4 |
 Sum of this list: 41 at work + 7 walking. With OUT O1-O8.

#### S4

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| hinge smiths on the chel, north | W | x -124…-112, z -80.5…-78.5 | 2 strike, 1 kneel work · metal plate on a block | 3 |
| socket cutters on the chel, north-east | W | x -18…-6, z -80.5…-78.5 | 2 strike, 1 kneel work · block | 3 |
| gate carpenters (planks to wings) | W | x -66…-54, z -103…-96.5 | 2 strike, 1 kneel work, 1 stand · board | 4 + 2 walking |
| a lintel dragged to the Moked gate | W | x -141…-120, z -102.4…-97.5 | 6 on the rope, 1 kneel work · lintel on a sled behind the last man | 7 |
| hinge smiths on the chel, south | W | x -92…-80, z 78…80 | 2 strike, 1 kneel work · metal plate on a block | 3 |
| socket cutters on the chel, south-west | W | x -142…-136, z 78…79 | 1 strike, 1 kneel work · block | 2 |
| gate carpenters, south | W | x -82…-70, z 96.5…103.5 | 3 strike, 1 kneel work · board | 4 + 1 walking |
| smiths at the east gate, on the chel | W | x 153…154, z -57…-43 | 2 strike, 1 kneel work · metal plate on a block | 3 |
| Nikanor: a threshold stone dragged west | W | x 24…42, z 15…20.4 | 5 on the rope, 1 kneel work · stone on a sled behind the last man | 6 |
| pavers of the Azarah | W | x -73…-59, z -11…-1 | 2 kneel work, 2 strike · 2 x slab | 4 + 1 walking |
| bolt makers inside the water gate | W | x -26…-14, z 24…35 | 2 strike, 1 kneel work, 1 stand · board | 4 |

+ the shared groups WC.C5, WC.C6. Sum of this list: 51 at work + 5 walking. With all OUT.

#### S5

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| beam sawyers by the east gate | W | x 99…111, z -17…-6 | 3 strike, 1 kneel work · board | 4 + 2 walking |
| masons under Nikanor (the first round steps) | W | x 26…38, z -4…7 | 3 strike, 1 kneel work · block | 4 |
| lamp-stand masons | W | x 45…54, z 1…10 | 3 strike, 1 kneel work · block | 4 |
| joist hoisters, north gallery (load at the wall) | W | x 79.5…80.6, z -49…-37 | 5 on the rope | 5 |
| joist hoisters, south gallery | W | x 65.5…66.6, z 37…49 | 5 on the rope | 5 |

+ the shared groups WC.C1, WC.C2, WC.C3, WC.C4. Sum of this list: 39 at work + 7 walking. With all OUT.

#### S6

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| step-stone masons | W | x 33…46, z 20…24.5 | 2 strike, 1 kneel work, 1 stand · block | 4 |
| bronze polishers round the second door | W | x 76…85, z -18…-10 | 2 kneel work, 1 strike, 1 stand · 2 x metal plate on a block | 4 |
| a step stone dragged in from the east gate | W | x 104…116, z -4.2…-3.2 | 5 on the rope · stone on a sled behind the last man | 5 |
| pavers inside the gate, north | W | x -26…-14, z -39…-30 | 3 strike, 1 kneel work · slab | 4 |
| pavers inside the gate, south | W | x -26…-14, z 29…38 | 3 strike, 1 kneel work · slab | 4 + 1 walking |
| a paving slab on rollers: four on the rope, one lays the rollers | W | x -37.4…-34.3, z -17.6…-6.5 | 4 on the rope, 1 kneel work · stone on a sled behind the last man | 5 |
| surveyors: a cord between two, one marks the line | W | x -7…-5.4, z 50.4…59.6 | 2 stand, 1 kneel work · measuring cord | 3 |
| lime mixers: two stir, one pours the water | W | x -5.5…-2.1, z -55.2…-51.1 | 2 bent work, 1 stand · trough | 3 |
| pavers of the Azarah: two set a slab, one rams it down | W | x -120.7…-115.5, z 55.7…60.4 | 2 kneel work, 1 bent work, 1 stand · slab | 4 |
| surveyors: a cord between two, one marks the line (2) | W | x 12.4…21.6, z -26…-24.4 | 2 stand, 1 kneel work · measuring cord | 3 |
| masons rest a moment with the water jar, one goes on polishing | W | x 121…124.1, z 1.7…6.3 | 2 stand, 1 kneel work · jar | 3 |
| lime mixers: two stir, one pours the water (2) | W | x -35.8…-32.3, z 53.2…57.1 | 2 bent work, 1 stand · trough | 3 |
| pavers of the Azarah: two set a slab, one rams it down (2) | W | x -48.6…-43.4, z -61.2…-56.7 | 2 kneel work, 1 bent work, 1 stand · slab | 4 |
| pavers of the Azarah: two set a slab, one rams it down (3) | W | x -120.6…-115.4, z 1.8…6.3 | 2 kneel work, 1 bent work, 1 stand · slab | 4 |
| a paving slab on rollers: four on the rope, one lays the rollers (2) | W | x 51.2…62.5, z -58.6…-56 | 4 on the rope, 1 kneel work · stone on a sled behind the last man | 5 |

+ the shared groups WC.C1, WC.C2, WC.C3, WC.C4, WC.C5, WC.C6. Sum of this list: 83 at work + 7 walking. With all OUT.

#### S7

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| masons of the south-west wall | W | x -179…-160, z 43…53 | 3 strike, 1 kneel work, 1 stand · block | 5 + 1 walking |
| masons before the Gazit | W | x -96…-84, z 38…46 | 3 strike, 1 kneel work · block | 4 |
| roof carpenters (cedar beams) | W | x -45…-31, z 42…51 | 3 strike, 1 kneel work · board | 4 + 2 walking |
| masons before the Moked | W | x -172…-148, z -51…-48 | 3 strike, 1 kneel work · block | 4 |
| masons before the salt, parvah and rinsing rooms | K | x -81…-65, z -50…-43 | 2 strike, 1 kneel work, 1 stand · basin turned over | 4 + 2 walking |
| polishers at the marble tables | K | x -48…-27, z -53.2…-52.8 | 4 kneel work | 4 |
| pavers of the west court | W | x -137…-123, z -7…3 | 2 kneel work, 2 strike · 2 x slab | 4 |
| water carriers from the Golah well | W | lap (-139, 54) → (-62, 24) | – | 0 + 3 walking |
| duchan masons | W | x -22…-15, z -26…-16 | 2 strike, 1 kneel work, 1 stand · block | 4 |
| plasterers fill their boards at the trough | W | x -120.2…-116.1, z 56.1…59.5 | 1 bent work, 1 kneel work, 1 stand · trough | 3 |
| door carpenters: two fit a frame on the ground, one brings pegs | W | x 119.7…122.9, z -1.5…3.4 | 2 kneel work, 1 stand · wooden frame | 3 |
| surveyors: a cord between two, one marks the line | W | x -16.3…-14.5, z 53.4…62.5 | 2 stand, 1 kneel work · measuring cord | 3 |
| a cedar beam on rollers: five on the rope, one lays the rollers | W | x 60.4…64.1, z 7.3…21.4 | 5 on the rope, 1 kneel work · cedar beam on rollers behind the last man | 6 |
| plasterers fill their boards at the trough (2) | W | x -41.4…-38, z 25.8…30 | 1 bent work, 1 kneel work, 1 stand · trough | 3 |
| door carpenters: two fit a frame on the ground, one brings pegs (2) | W | x -185.5…-181.9, z -58.4…-53.8 | 2 kneel work, 1 stand · wooden frame | 3 |
| surveyors: a cord between two, one marks the line (2) | W | x -142.7…-140.4, z -0.5…8.5 | 2 stand, 1 kneel work · measuring cord | 3 |
| pavers of the Azarah: two set a slab, one rams it down | W | x -21.6…-16.4, z -7.3…-2.7 | 2 kneel work, 1 bent work, 1 stand · slab | 4 |
| pavers of the Azarah: two set a slab, one rams it down (2) | W | x -102.6…-97.4, z 46.7…51.3 | 2 kneel work, 1 bent work, 1 stand · slab | 4 |
| pavers of the Azarah: two set a slab, one rams it down (3) | W | x -141.7…-136.5, z -55.3…-50.6 | 2 kneel work, 1 bent work, 1 stand · slab | 4 |

+ the shared groups WC.C1, WC.C2, WC.C3, WC.C4, WC.C5, WC.C6. Sum of this list: 94 at work + 14 walking. With all OUT.

#### S8, S9, S10, S11 (the altar)

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| choosing whole stones (a nail drawn over each) | K | x -83…-73, z -19…-9 | 3 kneel work, 1 stand · 3 x heap of stones | 4 |
| lime basin; water from the Golah | K | x -78…-67, z 5…15 | 3 bent work, 1 kneel work · pail | 4 + 2 walking |
| kohanim-masons, House foundation north | K | x -109…-95, z -47…-38 | 3 strike, 1 kneel work · block | 4 |
| kohanim-masons, House foundation south | K | x -111…-97, z 40…49 | 3 strike, 1 kneel work · block | 4 |
| a foundation block dragged west | K | x -160…-145, z -2.4…-1.3 | 6 on the rope · stone on a sled behind the last man | 6 |
| kohanim-masons, House west | K | x -157…-143, z 25…34 | 3 strike, 1 kneel work · block | 4 |
| whole stones carried up through Nikanor | K | lap (34, 0) → (-17, -20) | – | 0 + 3 walking |
| carpenters of the altar frame | W | x -21…-13, z 47…54 | 3 strike, 1 kneel work · board | 4 |
| polishers at the marble tables | K | x -48…-27, z -53.2…-52.8 | 4 kneel work | 4 |
| the elders with the plan and the measuring reed | I | x -20…-13.5, z -47.5…-42 | 2 stand, 1 kneel work · the plan on the ground | 3 |
| lime stirred in a wooden trough | K | x -6.1…-1.8, z 59.8…63 | 2 bent work, 1 stand · trough | 3 |
| sieving sand for the lime: one shakes, one shovels, one carries off | K | x -60.1…-55.7, z 53.6…57.1 | 1 bent work, 1 kneel work, 1 stand · heap of sand and a sieve | 3 |
| pavers: two set a slab, one rams it down with wood | K | x -17.8…-14.2, z -60.7…-56.8 | 2 kneel work, 1 bent work · slab | 3 |
| wooden forms pegged together, no iron | K | x 116.4…121.5, z -2.9…0.3 | 2 kneel work, 1 stand · wooden frame | 3 |
| measure: a cord between two, one marks the line | K | x -7…-5.4, z 35.4…44.6 | 2 stand, 1 kneel work · measuring cord | 3 |
| sieving sand for the lime: one shakes, one shovels, one carries off (2) | K | x -75.1…-71.8, z -55.2…-50.7 | 1 bent work, 1 kneel work, 1 stand · heap of sand and a sieve | 3 |
| pavers: two set a slab, one rams it down with wood (2) | K | x 64.4…67.2, z -1.2…3.4 | 2 kneel work, 1 bent work · slab | 3 |
| measure: a cord between two, one marks the line (2) | K | x -128.4…-119.8, z 56.6…59.8 | 2 stand, 1 kneel work · measuring cord | 3 |
| lime stirred in a wooden trough (2) | K | x 10.3…13.1, z -25.1…-20.7 | 2 bent work, 1 stand · trough | 3 |
| wooden forms pegged together, no iron (2) | K | x 91.3…94.3, z 40.6…45.6 | 2 kneel work, 1 stand · wooden frame | 3 |

+ the shared groups WC.C1, WC.C2, WC.C3, WC.C4, WC.C5, WC.C6. Sum of this list: 92 at work + 11 walking. With all OUT.

#### S12 (the laver)

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| kohanim-masons, House foundation north | K | x -109…-95, z -47…-38 | 3 strike, 1 kneel work · block | 4 |
| a foundation block dragged west | K | x -160…-145, z -2.4…-1.3 | 6 on the rope · stone on a sled behind the last man | 6 |
| kohanim-masons, House west | K | x -157…-143, z 25…34 | 3 strike, 1 kneel work · block | 4 |
| bronze workers of the laver (before the Gazit) | W | x -96…-84, z 47…55 | 3 strike, 1 kneel work · metal plate on a block | 4 |
| water carriers Golah to laver | W | lap (-139, 54) → (-76, 27) | – | 0 + 3 walking |
| wheelwrights (the muchni) | W | x -21…-13, z 47…54 | 3 strike, 1 kneel work · board | 4 |
| kohanim whitening the altar with a cloth, no iron (Middot 3:4) | K | x -49…-26, z -21.9…-21.6 | 4 kneel work · 4 x pail | 4 |
| the same, east face; lime pails | K | x -19.8…-19.5, z -12…5 | 3 kneel work · 3 x pail | 3 + 1 walking |
| polishers at the marble tables | K | x -48…-27, z -53.2…-52.8 | 4 kneel work | 4 |
| kohanim wash the paving on their knees, a pail between them | K | x -44.6…-40.8, z 52.4…57.4 | 3 kneel work · pail | 3 |
| bronze polishers: sand and cloth on a basin turned over | W | x 119.8…122.8, z -1.4…3.3 | 2 kneel work, 1 stand · basin turned over | 3 |
| rope makers twist the laver's rope: one at each end, one in the middle | W | x -125…-122.6, z 46.1…57.9 | 2 bent work, 1 stand · rope being twisted | 3 |
| pavers: two set a slab, one rams it down with wood | K | x 64.4…67.2, z -1.2…3.4 | 2 kneel work, 1 bent work · slab | 3 |
| kohanim practise washing hand and foot together at a wooden model | K | x -66.4…-61.7, z -10.7…-5.5 | 2 bent work, 2 stand · wooden model of the laver | 4 |
| bronze polishers: sand and cloth on a basin turned over (2) | W | x -6.3…-2, z -25…-21.5 | 2 kneel work, 1 stand · basin turned over | 3 |
| kohanim wash the paving on their knees, a pail between them (2) | K | x -24.4…-19.4, z 29.4…33.2 | 3 kneel work · pail | 3 |
| pavers: two set a slab, one rams it down with wood (2) | K | x 68.9…72, z 10.7…15.3 | 2 kneel work, 1 bent work · slab | 3 |
| kohanim wash the paving on their knees, a pail between them (3) | K | x -49.6…-45.8, z -65.6…-60.6 | 3 kneel work · pail | 3 |
| pavers: two set a slab, one rams it down with wood (3) | K | x -75.2…-70.7, z 50.8…54.1 | 2 kneel work, 1 bent work · slab | 3 |

+ the shared groups WC.C1, WC.C2, WC.C3, WC.C4, WC.C5, WC.C6. Sum of this list: 89 at work + 10 walking. With all OUT.

#### S13 (the Ulam)

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| marble dressers, north yard | W | x -44…-30, z -41…-31 | 3 strike, 1 kneel work · block | 4 |
| beam carpenters (the five oak beams, Middot 3:7) | W | x -24…-13, z 46…55 | 3 strike, 1 kneel work · board | 4 |
| gold chain makers | W | x -19…-13, z 22…30 | 2 kneel work, 1 strike · 2 x metal plate on a block | 3 |
| a cedar beam dragged east from the Moked side | W | x -136…-121, z -53.4…-52.5 | 6 on the rope · cedar beam on rollers behind the last man | 6 |
| kohanim-masons, Heichal walls north | K | x -137…-123, z -23…-14 | 3 strike, 1 kneel work · block | 4 |
| kohanim-masons, Heichal walls south | K | x -137…-123, z 15…24 | 3 strike, 1 kneel work · block | 4 |
| water and lime from the Golah to the south yard | W | lap (-139, 54) → (-34, 50) | – | 0 + 3 walking |
| polishers at the marble tables | K | x -48…-34, z -53.2…-52.8 | 3 kneel work | 3 |
| pavers: two set a slab, one rams it down with wood | K | x -51.2…-47.3, z 56.2…59.8 | 2 kneel work, 1 bent work · slab | 3 |
| the plumb line: two look up at the front, one writes | K | x -55.1…-52.6, z -60.5…-57.4 | 3 stand | 3 |
| plaster: two stir, one pours the water | K | x 119.9…122.9, z -1.3…3.2 | 2 bent work, 1 stand · trough | 3 |
| polishers: wet sand on marble | K | x -6.8…-1.2, z -22.5…-17.5 | 3 kneel work, 1 stand · slab | 4 |
| carvers of the oak beam, a beam across two blocks | K | x -128.1…-120.5, z 45.3…48.7 | 3 kneel work, 1 stand · beam on two blocks | 4 |
| polishers: wet sand on marble (2) | K | x 65.1…70.6, z -4.4…0.6 | 3 kneel work, 1 stand · slab | 4 |
| plaster: two stir, one pours the water (2) | K | x -6.1…-3.3, z 46.6…51.1 | 2 bent work, 1 stand · trough | 3 |
| carvers of the oak beam, a beam across two blocks (2) | K | x -29.3…-22, z -54.3…-50.5 | 3 kneel work, 1 stand · beam on two blocks | 4 |
| the plumb line: two look up at the front, one writes (2) | K | x -53.6…-50.5, z 39.7…42.3 | 3 stand | 3 |
| a marble slab on a sled: five on the rope, one lays the rollers | W | x -174.9…-161.8, z 1.2…6.8 | 5 on the rope, 1 kneel work · stone on a sled behind the last man | 6 |

+ the shared groups WC.C1, WC.C2, WC.C3, WC.C4, WC.C5, WC.C6. Sum of this list: 90 at work + 9 walking. With all OUT.

#### S14 (the Heichal)

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| kohanim-masons, north side (the annex cells) | K | x -173…-159, z -50…-40.5 | 3 strike, 1 kneel work · block | 4 |
| gold beaters, south side | W | x -127…-106, z 42…51 | 3 strike, 1 kneel work, 1 stand · metal plate on a block | 5 |
| cedar carvers, south side | W | x -173…-159, z 42…51 | 3 strike, 1 kneel work · board | 4 |
| masons behind the House | K | x -182…-181, z -8…8 | 2 strike, 1 kneel work · block | 3 |
| water carriers round the south side | W | lap (-139, 54) → (-16, 0) | – | 0 + 2 walking |
| cedar and gold carried up through Nikanor to the north side | W | lap (34, 0) → (-96, -52.6) | – | 0 + 3 walking |
| goldsmiths, north yard | W | x -44…-30, z -41…-31 | 2 strike, 1 kneel work, 1 stand · metal plate on a block | 4 |
| lamp makers | W | x -20…-13, z 27…40 | 2 kneel work, 2 strike · 2 x metal plate on a block | 4 |
| the plan of the House: an elder shows, three look | K | x -57.6…-52.7, z 52.9…57.3 | 4 stand · table with the plan | 4 |
| cedar boards rubbed smooth on two trestles | W | x 124.7…131.5, z -6.8…-3.1 | 2 kneel work, 1 bent work · board on two trestles | 3 |
| cedar boards rubbed smooth on two trestles (2) | W | x -55.7…-52.4, z -65.6…-58.6 | 2 kneel work, 1 bent work · board on two trestles | 3 |
| cedar boards rubbed smooth on two trestles (3) | W | x -17.7…-15, z -8.8…-1.4 | 2 kneel work, 1 bent work · board on two trestles | 3 |
| goldsmiths weigh the plates on a scale, a scribe writes | K | x 71.8…76.2, z 0…3 | 1 kneel work, 2 stand · table with a scale | 3 |
| a cedar beam on rollers: five on the rope, one lays the rollers | W | x -31.2…-17.6, z -52.8…-48 | 5 on the rope, 1 kneel work · cedar beam on rollers behind the last man | 6 |
| a cedar beam on rollers: five on the rope, one lays the rollers (2) | W | x -50.5…-36.4, z 57.6…60.7 | 5 on the rope, 1 kneel work · cedar beam on rollers behind the last man | 6 |
| polishers of gold leaf: soft cloth on a plate | K | x -129.3…-124.6, z 56.7…60.2 | 3 kneel work · cloth on the ground | 3 |
| kohanim wash the paving on their knees, a pail between them | K | x -51.1…-47, z -52.1…-47.5 | 3 kneel work · pail | 3 |
| goldsmiths weigh the plates on a scale, a scribe writes (2) | K | x 110.8…115.3, z 4.9…7.8 | 1 kneel work, 2 stand · table with a scale | 3 |

+ the shared groups WC.C1, WC.C2, WC.C3, WC.C4, WC.C5, WC.C6. Sum of this list: 86 at work + 11 walking. With all OUT.

#### S15 (the Holy of Holies: nobody inside the House)

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| floor washers, north court (on their knees, pails) | K | x -26…-14, z -40…-28.9 | 5 kneel work · 5 x pail | 5 + 1 walking |
| floor washers, south court | K | x -24…-13, z 26…37 | 4 kneel work · 4 x pail | 4 |
| the vessels carried up in pairs (table, lamp, altar of gold) | K | lap (34, 0) → (-50, -27.4) | – | 0 + 4 walking |
| the last masons | K | x -171…-157, z -51…-46 | 1 strike, 1 kneel work, 1 stand · block | 3 |
| gold beaters finishing | W | x -127…-113, z 42…51 | 2 kneel work, 1 strike, 1 stand · 2 x metal plate on a block | 4 |
| water for the washers | W | lap (-139, 54) → (-27, 46) | – | 0 + 2 walking |
| Levites rehearsing at the foot of the fifteen steps (harp, lyre, cymbal) | Ls | x 23.5…27, z -12.8…12.8 | 6 stand | 6 |
| polishers of the silver bowls, a row of vessels on a cloth | K | x -42.8…-37.4, z 55.7…60.5 | 3 kneel work, 1 stand · row of bowls on a cloth | 4 |
| Levites tune their harps | Ls | x 119.9…122.9, z -1.3…3.2 | 3 stand | 3 |
| kohanim wash the paving on their knees, a pail between them | K | x -16.3…-12.3, z 7.8…12.6 | 3 kneel work · pail | 3 |
| polishers of the silver bowls, a row of vessels on a cloth (2) | K | x -36.7…-31.3, z -52.4…-47.6 | 3 kneel work, 1 stand · row of bowls on a cloth | 4 |
| tilers of the last corner | W | x -57.2…-53.7, z 52.7…57.4 | 2 kneel work, 1 stand · pile of tiles | 3 |
| kohanim wash the paving on their knees, a pail between them (2) | K | x -153.4…-148.4, z 50.4…54.2 | 3 kneel work · pail | 3 |
| Levites tune their harps (2) | Ls | x 64.3…67.1, z -1.1…3.3 | 3 stand | 3 |
| the great curtain spread out to dry: eight kohanim hold it by the edge (Shekalim 8:5) | K | x -53.5…-44.3, z -53.6…-40.4 | 8 stand · the curtain, held at 2 amot | 8 |
| tilers of the last corner (2) | W | x -53.9…-49.7, z -24.8…-21 | 2 kneel work, 1 stand · pile of tiles | 3 |
| kohanim wash the paving on their knees, a pail between them (3) | K | x -20.8…-16.8, z -10.6…-5.8 | 3 kneel work · pail | 3 |

+ the shared groups WC.C1, WC.C2, WC.C3, WC.C4, WC.C5, WC.C6. Sum of this list: 84 at work + 13 walking. With all OUT.

#### C (city), every stage and Phase B; stages 0-1 without the Herodian street and the causeway

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| shop: cloth | F | x -321.5…-317.3, z -21.2…-18.6 | 3 stand | 3 |
| shop: bread | F | x -321.5…-317.3, z 18.8…20 | 2 stand | 2 |
| shop: jars | F | x -321.5…-317.3, z 58.8…61.4 | 3 stand | 3 |
| shop: oil | F | x -321.5…-317.3, z 98.8…100 | 2 stand | 2 |
| shop: doves and birds | F | x -321.5…-317.3, z 138.8…141.4 | 3 stand | 3 |
| shop: sandals | F | x -321.5…-317.3, z 178.8…180 | 2 stand | 2 |
| shop: fruit | F | x -321.5…-317.3, z 218.8…221.4 | 3 stand | 3 |
| shop: lamps | F | x -321.5…-317.3, z 258.8…260 | 2 stand | 2 |
| shop: spices | F | x -321.5…-317.3, z 298.8…301.4 | 3 stand | 3 |
| Herodian street, northward lane by the shops: buyers, a porter, a donkey with jars | F | lap (-311, 342) → (-311, -38) | – | 0 + 12 walking |
| Herodian street, southward lane | F | lap (-307.5, -38) → (-307.5, 342) | – | 0 + 12 walking |
| Herodian street, northward lane by the wall: pilgrims in twos and threes | F | lap (-304.4, 342) → (-304.4, -38) | – | 0 + 10 walking |
| two men agree on a price, hand on hand | W | x -314.2…-313, z -1…0.8 | 2 stand | 2 |
| a mother breaks a loaf for two children | F | x -314.6…-312.9, z 38.6…41.5 | 3 stand | 3 |
| a porter has put his load down by the wall, his friend waits | W | x -302.2…-301.9, z 58.6…62.4 | 1 kneel work, 1 stand · basket | 2 |
| a water seller with a skin pours a cup | W | x -314.2…-313, z 79.2…80.8 | 2 stand | 2 |
| three pilgrims lay a hand on the great stones of the Mount | F | x -302.8…-302.2, z 108.4…112.8 | 3 stand | 3 |
| a man tightens the load on his donkey, his boy holds the rope | W | x -314.4…-313, z 120…122.4 | 2 stand | 2 |
| two women with baskets stop to talk | W | x -314.2…-313, z 160.2…161.8 | 2 stand | 2 |
| a blind man sits by the wall, a woman puts a coin in his hand | W | x -302.6…-302, z 169.2…171.8 | 1 kneel work, 1 stand | 2 |
| three children play with nuts | F | x -314.6…-312.9, z 199.4…202.7 | 2 kneel work, 1 stand | 3 |
| a scribe on a mat writes a letter for a woman | W | x -314.4…-313, z 239.4…241 | 1 kneel work, 1 stand · the plan on the ground | 2 |
| two pilgrims rest by the wall beside their bundles | F | x -302.1…-302, z 235…237.4 | 2 kneel work · basket | 2 |
| a basket weaver at work, a buyer tries a handle | W | x -314.4…-313, z 280.2…282 | 1 kneel work, 1 stand · basket | 2 |
| a father shows his two sons how high the wall is | W | x -302.6…-302.2, z 298.6…303.4 | 3 stand | 3 |
| pilgrims ask the way, a Levite points up the stair | F | x -314.8…-313, z 324…326.6 | 3 stand | 3 |
| pilgrims at the foot of the stair | F | x -318…-312, z 409…414 | 3 stand | 3 + 3 walking |
| causeway, south edge: into the Mount | F | lap (-468, -51) → (-303, -51) | – | 0 + 8 walking |
| causeway, north edge: out of the Mount | F | lap (-303, -68) → (-468, -68) | – | 0 + 6 walking |
| xystus: an elder and pupils | F | x -530…-523, z -12…-5 | 4 stand | 4 |
| xystus: money and talk; walkers | F | x -509…-503, z 14…19 | 3 stand | 3 + 3 walking |
| the street on the valley's west terrace (Tyropoeon): the level strip along the last houses | W | lap (-473, -36) → (-472, 478) | – | 0 + 8 walking |
| women at a cistern: one fills a jar, two wait with theirs | F | x -478.6…-474.2, z 57…60.4 | 1 kneel work, 2 stand · jar | 3 |
| a stall by the street: the seller behind his board, two buyers | F | x -476.6…-472.6, z 149…151.6 | 3 stand · table with a scale | 3 |
| a potter and a coppersmith at their doors, a buyer looks on | W | x -479…-473.2, z 251.2…255 | 1 kneel work, 1 strike, 1 stand · metal plate on a block | 3 |
| two children play with nuts on the ground, their mother looks on | F | x -479…-475.4, z 369.4…372.6 | 1 kneel work, 2 stand | 3 |
| the lane behind the street | F | lap (-387.7, -20) → (-388.1, 235) | – | 0 + 4 walking |
| Chuldah plaza: at the mikveh; pilgrims up to the double gate | F | x -134…-116, z 441…446 | 3 stand | 3 + 5 walking |
| Chuldah plaza: dove seller and buyers | F | x -38…-30, z 448.6…454.5 | 3 stand | 3 |
| Chuldah plaza: water jars; pilgrims to the triple gate | F | x 14…24, z 444…449 | 2 stand, 1 kneel work · jar | 3 + 4 walking |
| Chuldah plaza: a family eats on the ground before going up | F | x -72.4…-67.8, z 461.8…466 | 3 kneel work, 1 stand · cloth on the ground | 4 |
| Chuldah plaza: a man of Jerusalem explains to five pilgrims which gate is in and which is out (Middot 2:2) | F | x -11…-4.4, z 464.6…470.4 | 6 stand | 6 |
| Chuldah plaza: bread and dates from a basket | F | x 50…53.6, z 444…447.4 | 3 stand · basket | 3 |
| Chuldah plaza: a shepherd and his three lambs, a buyer feels the wool | F | x 82…85.6, z 456.4…457 | 2 stand | 2 |
| Chuldah plaza: three men with wet hair, in white, on the way up | F | x -106…-101.8, z 430.8…432.4 | 3 stand | 3 |
| Chuldah plaza: an old man leans on his two grandsons and looks at the steps | F | x -12…-7.6, z 432.4…434.4 | 3 stand | 3 |
| the north road along the wall to the Sheep Gate corner (instead of BOOK.hamon.north) | F | lap (20, -515) → (262, -500) | – | 0 + 8 walking |
 Sum of this list: 108 at work + 83 walking.

#### M (the market in the north), stages 0-15 and Phase B; beside the three sellers and the two millers of BOOK.hamon

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| buyers at the fish stall: one smells a fish, one counts coins | F | x -32.6…-26.6, z -522.6…-521.4 | 3 stand | 3 |
| buyers at the pottery stall: one knocks on a jar, a mother and her child | F | x -15.2…-9.6, z -522.4…-521.6 | 3 stand | 3 |
| grain: one pours with the measure, one holds the sack open | I | x -3.6…2.6, z -530.6…-524.7 | 2 stand, 1 kneel work · sack | 3 |
| the well: ONE draws with the rope, two wait beside, two in the line with their jars (instead of the two who stand inside the well) | F | x -48…-38, z -514.6…-507.9 | 1 on the rope, 4 stand | 5 |
| donkey drivers: one ties the load, one leads by the halter | I | x 7.4…11.6, z -522…-513.4 | 2 stand | 2 |
| two women on the ground with baskets of eggs and herbs, two buyers | F | x 16…21, z -524.2…-519.4 | 2 kneel work, 2 stand · 2 x basket | 4 |
| three elders at the lane's end talk business: hands move | I | x -64…-60.6, z -518…-513.6 | 3 stand | 3 |
| sheep market: shepherd with 14 sheep (herd.js), a pilgrim feels a lamb's back, his son holds the rope; the pens themselves stand only in Phase B | I | x 38…47.6, z -533.5…-527.4 | 3 stand | 3 |
| the village: two women spin wool at the wall of their house, a girl brings a basket | F | x -28.4…-23.4, z -553.4…-550.8 | 2 kneel work, 1 stand · 2 x basket | 3 |
| the camp's store: one stirs the pot, two count sacks, the ox driver holds the yoke, one carries bread to the site | W | x -272.6…-242.4, z -492.6…-486.4 | 1 kneel work, 3 stand · jar | 4 + 1 walking |
| the two tents, MOVED from the steep slope to the valley floor, (346, -212) and (346, -188), turned a quarter: she bakes between them, her son brings twigs | F | x 343…345.4, z -202.6…-199.2 | 1 kneel work, 1 stand | 2 |
| village lane, between the two houses (instead of the road through their walls) | F | lap (-18.8, -549.6) → (-5, -518.5) | – | 0 + 4 walking |
| the lane, going west | F | lap (24, -517.6) → (-45.4, -521) | – | 0 + 5 walking |
| the lane, going east | F | lap (-38, -517.6) → (30, -514) | – | 0 + 5 walking |
| porters from the ox cart to the stalls: sack on the back | I | lap (-46.4, -525.6) → (-36.6, -521.2) | – | 0 + 2 walking |
| water from the well to the village, jar on the shoulder | F | lap (-47.2, -512.2) → (-46.2, -548) | – | 0 + 2 walking |
 Sum of this list: 35 at work + 19 walking.

#### N (night, 19:00-05:00), the watch of Middot 1:1-2

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| Levites at the Mount gates (the north gate's man stands under the portico, only after guard G2: [0,-466]) | Lg | x -257…234, z -52…314 | 4 stand | 4 |
| Levites at the Mount corners, inside | Lg | x -255…232, z -434…318 | 4 stand | 4 |
| Levites at the five gates of the Azarah | Lg | x -154…-44, z -80.5…80.5 | 5 stand | 5 |
| Levites at the court corners, outside | Lg | x -198…152, z -78.5…78.5 | 4 stand | 4 |
| behind the House; chamber of the offering; chamber of the curtain (places: illustration) | Lg | x -181.5…-70, z -54.5…55 | 3 stand | 3 |
| kohanim: Moked door, Nitzotz, Avtinas (by the water gate) | K | x -160…-24, z -62.5…61 | 3 stand | 3 |
| the officer with torches before him, on his round | Lg | lap (-101, 310) → (31, 310) | – | 0 + 3 walking |
| building stages 6-15: night shift round a fire basket in the women's court | W | x 66…74, z 0.5…8 | 2 kneel work, 2 stand | 4 |
 Sum of this list: 27 at work + 3 walking.

#### PB-day: a weekday at the dawn tamid

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| the ma'amad: 24 Israelites in their court, facing the altar (Taanit 4:2) | I | x -6.6…-2.6, z -58.2…57.6 | 24 stand | 24 |
| Levites on the duchan: lyres, harps, cymbal (Arachin 2:3-6) | Ls | x -12.2…-12.2, z -23.6…23.7 | 12 stand | 12 |
| the lamb at the rings: slaughter, bowl, holding (Tamid 4:1) | K | x -47…-35, z -41.5…-34 | 2 kneel work, 4 stand | 6 |
| rinsing at the marble tables (Tamid 4:2) | K | x -48…-34, z -53.2…-52.8 | 3 kneel work | 3 |
| limb bearers on the lower western half of the kevesh (Tamid 4:3) | K | x -43.8…-43.4, z 20.5…38 | 6 stand | 6 |
| on the altar's top with rakes and forks (Tamid 2:1-3) | K | x -48.8…-27.5, z -14…6 | 4 stand | 4 |
| washing hands and feet at the laver | K | x -58.8…-58.6, z 18.5…22 | 2 kneel work | 2 |
| salt and rinsing rooms at work | K | x -80…-61, z -53.6…-53 | 2 stand, 1 kneel work · basin turned over | 3 |
| gatekeepers at the soreg gaps | Lg | x -165.5…168, z -94.5…94.5 | 8 stand | 8 |
| kohanim with a blemish pick worms from the wood (Middot 2:5) | K | x 111…135.5, z -57…-46.5 | 4 kneel work, 2 stand · 4 x logs | 6 |
| Nazirites cooking their peace offering, hair in the fire (Middot 2:5) | I | x 113…128, z 47…56 | 2 kneel work, 2 stand · 2 x pot on the fire | 4 |
| wine and oil chamber | W | x 20…38, z 35…44 | 2 kneel work, 1 stand · 2 x jar | 3 + 1 walking |
| lepers' chamber: immersion | I | x 18…36, z -56…-40 | 1 kneel work, 2 stand | 3 |
| women's court north: families, coins into the chests | F | x 62…95, z -47…-36 | 7 stand | 7 |
| women's court south | F | x 60…97, z 38…46 | 6 stand | 6 |
| those who come in by the east gate | F | lap (230, 6) → (60, 8) | – | 0 + 8 walking |
| those who go out | F | lap (60, -8) → (230, -8) | – | 0 + 5 walking |
| round the Mount to the right (Middot 2:2), in twos and threes | F | lap (31, 312) → (-101, 312) | – | 0 + 24 walking |
| an elder with a scroll on his knees, three boys sit before him, a father listens | W | x 81.4…88.4, z -14.6…-10.4 | 4 kneel work, 1 stand · the plan on the ground | 5 |
| a family that has just come in: they stop and look up at the House | F | x 107.4…111.8, z 13.2…18 | 4 stand | 4 |
| women stand near the fifteen steps and listen to the song from inside | W | x 46.6…52.2, z 13.2…18.4 | 5 stand | 5 |
| owners of offerings wait their turn before the steps, one with a lamb, one with a basket of flour | W | x 31…40.4, z 8.4…9.9 | 4 stand | 4 |
| women at the chest of the bird pairs: a coin goes in (Shekalim 6:5) | F | x 102.4…105.4, z -21.8…-18.4 | 3 stand | 3 |
| two Levites inside the east gate | W | x 133.8…133.8, z -8.6…8.6 | 2 stand | 2 |
| three Nazirites wait at their chamber's door, baskets on the ground | I | x 114.4…119.4, z 20.4…22.6 | 2 stand, 1 kneel work · basket | 3 |
| people rest by the north wall under the gallery, a jar of water between them | W | x 68.4…76.6, z -59.6…-57.8 | 3 kneel work, 1 stand · jar | 4 |
| by the south wall: a grandmother and two girls, a jar of water between them | W | x 77.4…82.6, z 57.4…59.6 | 2 kneel work, 1 stand · jar | 3 |
| wood for the altar: taken over at the Kindling Gate, carried along the south side to the foot of the kevesh (Middot 1:4) | W | x -162.6…-157, z 59.4…60.6 | 2 stand · logs | 2 + 4 walking |
| owners of offerings go up through Nikanor to the court of Israel and come back | W | lap (66, 12) → (-5.8, 12.6) | – | 0 + 3 walking |
| two kohanim with silver trumpets at the table of the fats, west of the kevesh (Tamid 7:3) | K | x -51.4…-51.2, z 22.2…26 | 2 stand | 2 |
| kohanim of the watch wait for the next lot | K | x -86.4…-81.2, z 55.2…56.4 | 3 stand | 3 |
| pilgrims take off their sandals, put down staff and purse, wipe the dust (Berakhot 9:5) | F | x 201.6…207, z -22.4…-17.4 | 3 kneel work, 1 stand | 4 |
| a Levite at the gate asks a man and his son: "are you clean? what do you bring?" | W | x 178.4…181.2, z 20.4…24 | 3 stand | 3 |
| a family with a lamb, their eyes on the House | W | x 223.6…228.2, z 32.6…38 | 4 stand | 4 |
| pilgrims from the south gates: the whole House is before them, a child points | F | x -36.4…-31, z 178.4…183.6 | 4 stand | 4 |
| three women with a jar and bread, they share it with those who come from far | W | x 57.8…62.4, z 227.6…230.2 | 2 kneel work, 1 stand · jar | 3 |
| two scholars argue a law, two pupils listen, hands move | W | x -152.4…-148.4, z 198…202.6 | 4 stand | 4 |
| an elder teaching on the chel side | F | x 184…194, z 54…64 | 5 stand | 5 |
 Sum of this list: 164 at work + 45 walking.

#### PB: Birkat kohanim

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| Birkat kohanim: 20 kohanim on the Ulam steps facing east, the five with the vessels to the south of them (Tamid 7:2) | K | x -68.5…-58.5, z -27…40.2 | 25 stand | 25 |
 Sum of this list: 25 at work + 0 walking.

#### PB: Pesach, one of the three groups (rows of kohanim)

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| four rows of kohanim, silver bowls in one, gold in the next, from the slaughter place to the altar (Pesachim 5:5-6) | K | x -49.5…-27.3, z -49…-23.8 | 28 stand | 28 |
 Sum of this list: 28 at work + 0 walking.

#### PB: Simchat Beit HaShoeva, the dancers

| who, doing what | body | where (BOOK grid) | the visible work | how many |
|---|---|---|---|---|
| the pious and the men of deed dance with torches (Sukkah 5:4), each on his own beat | I | x 62…85, z -11.5…11.5 | 14 dance | 14 |
 Sum of this list: 14 at work + 0 walking.

#### PB-cast: who stands at each of the 79 stations of Phase B (addresses: CAST_B in section 6)

"men now" = figures the station builds today at level 1 (agent 9's offline build). For 32 stations a program picked the addresses: inside the picture of the station's own camera, seen by it (no wall between), beside the work and not in front of it. For 26 stations I set them by hand at the place where the work belongs, because the camera or the man stands wrong today or the place is a line, a gate or a room. All of them are tested: not in a wall, on a flat floor (or the ramp), 1.9 amot and more from the next man. Rule of place (Kelim 1:8): a man of Israel stands in the kohanim's court only to lay hands, slaughter or wave; women and children look on from the gate; whoever still lacks atonement (mother, healed leper) stands in the gate itself. The remark in the last column says what must be repaired first (F9 = agent 9's row). While a station plays, the PB-day group with the same work goes off, else two men stand in one place (kiyor: washing hands; evarim, musafrc: limb bearers; etzim: wood sorters; nituach: rinsing; nisuch: altar's top; pach: the oil chamber; chavitin: the nearest man of the ma'amad; hakhel: the lane).

| station | men now | who is added, doing what | source, remark |
|---|---|---|---|
| siyur | 1 | 4 kohen: his half, north side, two torches (walk); 5 kohen: the other half, south side; they meet at the chavitin chamber: "all is well" (walk) | Tamid 1:3 · the route must first leave the north wall (F9-21); the other half (5) walks the south side and meets him at the chavitin chamber: "all is well" |
| kiyor | 1 | 3 kohen: brothers who wash hands and feet at the next spigots (bent work); 1 kohen: waits his turn, dries his hands (stand) | Tamid 2:1; Yoma 37a |
| deshen | 1 | - | right as it is: "no man goes in with him … they do not see him and do not hear his voice" (Tamid 1:4) |
| maaracha | 1 | 2 kohen: bring fig, nut and oil-wood logs (carry); 1 kohen: opens the coals with a rake (bent work) | Tamid 2:1-4 |
| olah | 1 | 1 kohen: holds the silver bowl (stand); 1 Levite guard: the Levite who brought the lamb in (stand); 2 man of Israel: the owner's son looks on from the gate (stand) | Lev. 1:3-5; Tamid 4:1 |
| payis | 9 | - | enough: eight in the ring and the appointed one in the middle (Yoma 25a) |
| tapuach | 0 | 4 kohen: push the ash up to the heap with rakes and shovels, from all sides (bent work) | Tamid 2:1-2 |
| maaracha2 | 0 | 1 kohen: brings good fig logs (carry); 1 kohen: kindles both piles with small wood (kneel work) | Tamid 2:4-5 |
| barkai | 0 | 1 the appointed: the appointed one, head up: "is the whole east light?" (stand); 3 kohen: waits for the answer (stand) | Tamid 3:2; Yoma 3:1 · the camera looks west from the roof, away from them; they answer from below |
| evarim | 1 | 1 kohen: one line of nine up the west half of the ramp: the head and a leg (carry); 1 kohen: two forelegs (carry); 1 kohen: tail and leg (carry); 1 kohen: chest and neck (carry); 1 kohen: two flanks (carry); 1 kohen: the innards in a bowl (carry); 1 kohen: the fine flour (carry); 1 kohen: chavitin and wine (carry) | Tamid 4:3 |
| shelamim | 1 | 1 kohen: puts his hands under the owner's hands and waves with him (stand); 1 woman: his wife, in the gate (stand); 2 child: his child, in the gate (stand) | Lev. 3:2; 7:30 |
| mincha | 1 | 1 kohen: brings the incense to the bowl (carry); 1 man of Israel: the owner, who brought the flour, at the edge of his court (stand) | Lev. 2:2; Menachot 1:2 · 1 of them outside the picture |
| etzim | 0 | 3 kohen: kohanim with a blemish split and search the logs for worms (kneel work); 1 kohen: takes good logs out (carry); 1 the appointed: keeps count (stand) | Middot 2:5 |
| kelim | 0 | 3 kohen: bring out the ninety-three vessels of silver and gold (carry); 1 kohen: sets them in rows (kneel work); 1 the appointed: reads the list (stand) | Tamid 3:4 |
| tlaim | 0 | 1 kohen: holds the torch ("they look it over by torchlight") (stand); 1 kohen: holds the lamb (kneel work); 1 the appointed: the appointed one (stand) | Tamid 3:3-4 |
| chavitin | 1 | 1 kohen: keeps the fire under the griddle (kneel work); 1 kohen: mixes flour with oil (bent work) | Tamid 1:3; Menachot 11:3 |
| dam | 1 | 1 kohen: holds the lamb ("he who won the limbs held it") (kneel work); 2 kohen: bowls ready, in a line to the altar (stand) | Tamid 4:1 · 1 of them outside the picture |
| haalaa | 0 | 3 kohen: hand up the limbs one after another (carry); 1 the appointed: the deputy at the corner with the cloth (stand) | Tamid 7:3 |
| nisuch | 9 | 1 the appointed: the deputy waves the cloth (signal); 2 kohen: two silver trumpets, beside Ben Arza (stand) | Tamid 7:3 |
| nituach | 1 | 2 kohen: rinse the innards on the marble tables (bent work); 2 kohen: hold the limbs he hands them (stand) | Tamid 4:2-3; Middot 3:5 |
| asham | 1 | 1 kohen: the bowl (stand); 1 man of Israel: the owner, at the edge of his court (stand) | Lev. 5; 7 · 1 of them outside the picture |
| kinim | 1 | 1 kohen: holds the second bird (stand); 1 woman: the woman who brought the pair, at the edge of the court of Israel (stand) | Lev. 1:14; 12:8 · the man first goes up to the south-west corner of the ledge (F9-16) |
| todah | 1 | 1 man of Israel: the man who gives thanks: he waves with the kohen (stand); 1 kohen: a basket of the forty loaves (carry); 1 kohen: the breast and the thigh (carry) | Lev. 7:12; Menachot 7:1 |
| avtinas | 1 | 1 craftsman: pounds the spices ("grind well, grind well") (bent work); 1 craftsman: sifts (kneel work); 1 craftsman: weighs on the scales (stand) | Keritot 6a; Yoma 3:11 |
| chotamot | 1 | 1 the appointed: Achiya over the libations, with the jugs (stand); 3 man of Israel: pilgrims in a queue with their coins (stand) | Shekalim 5:3-4; Tamid 3:3 · they may not stand in the kohanim's court: goes with the station to the outer half of Beit HaMoked (O4-60) |
| malbish | 1 | 1 the appointed: Pinchas the dresser hands out the clothes (bent work); 2 kohen: the next to be dressed (stand) | Shekalim 5:1; Tamid 5:3 |
| shayara | 0 | - | a map: no place in the world (see O4-08: the walk to the real place) |
| machta | 1 | 1 kohen: holds the gold pan of three kavim (stand); 1 kohen: sweeps the spilled coals to the drain (bent work) | Tamid 5:5 · the pouring place first leaves the ramp (F9-17); west of the ramp |
| magrefa | 1 | 5 kohen: run in to bow (walk); 3 Levite singer: run to the song (walk) | Tamid 5:6 |
| nerot | 1 | 1 kohen: his partner clears the ashes of the gold altar (kneel work) | Tamid 3:9; 6:1 |
| shaar | 1 | 1 kohen: his partner at the other leaf (lever) | Tamid 3:7-8 |
| zahav | 1 | 1 kohen: his partner clears the menorah (bent work) | Tamid 3:9 · close-up: seen only in the opening look |
| chatat | 1 | 1 kohen: the next bowl (stand); 1 woman: the owner's wife looks on from the gate (stand); 1 man of Israel: the next man, his goat on a rope (stand) | Lev. 4:25-30 · the two in the gate are for the first part (the hands on its head), seen with the new camera of F9-47 |
| yoledet | 1 | 1 woman: the mother (today a man) (stand); 1 woman: her mother holds the baby (stand); 2 woman: the next woman, with two doves (stand) | Sotah 1:5; Kelim 1:8 · she has not brought her atonement yet, so her place is in the gate, not in the court (floor 13.5, F9-23) |
| ama | 0 | - | a map: no place in the world (see O4-08: the walk to the real place) |
| benachiya | 1 | 1 the appointed: Ben Achiya the physician mixes herbs and wine (bent work); 1 kohen: the sick kohen (sit); 1 kohen: the next one, a hand on his belly (stand) | Shekalim 5:1 |
| lechem | 1 | 2 kohen: knead and set the dough in the mould (house of Garmu) (bent work); 1 kohen: at the oven (kneel work) | Middot 1:6; Shekalim 5:1 |
| neilah | 1 | 1 Levite guard: pushes a leaf (lever); 1 Levite guard: pushes the other leaf (lever); 1 Levite guard: holds the torch (stand) | Shekalim 5:1 (Ben Gever) · the camera looks from very far; a close look at each gate is needed |
| shichin | 0 | - | a map: no place in the world (see O4-08: the walk to the real place) |
| birkat | 3 | - | crowd: table PB: Birkat kohanim (25) + the ma'amad rows of PB-day (24) |
| gazit | 9 | - | crowd: O4-09: 71 in a half circle, two scribes, three rows of 23 |
| haktara | 4 | - | enough: "the people withdraw from between the Ulam and the altar" (Tamid 6:3; Kelim 1:9) |
| menorah | 1 | 1 kohen: holds the oil jug and the cloth (stand) | Tamid 6:1 |
| tzvira | 1 | - | right: he is alone in the House with the incense (Lev. 16:17; Tamid 6:3) |
| bechor | 1 | 1 kohen: the bowl (stand); 1 man of Israel: the man who raised the calf and gave it, in the gate (stand); 1 child: his boy (stand) | Num. 18:17; Deut. 15:19 · 1 of them outside the picture |
| metzora | 1 | 1 man of Israel: the man who was healed, in the gate, puts head, hand and foot in (stand); 1 man of Israel: his brother (stand); 1 woman: his wife (stand); 1 kohen: the log of oil in his palm (stand) | Negaim 14:8-9; Sotah 1:5 · he may not come in: head, hand and foot only (floor 13.5, F9-23) |
| nazir | 1 | 1 man of Israel: puts his hair in the fire under the pot (stand); 2 man of Israel: cook their peace offering (kneel work) | Middot 2:5; Nazir 6:7-8 |
| tzeruf | 0 | 1 man of Israel: the owner with the calf's rope (stand); 1 man of Israel: the next, a lamb on his shoulders (stand); 1 woman: the next, two doves (stand); 1 kohen: the kohen of the gate, asks each one what he brings (stand) | Sotah 1:5 |
| drachim | 0 | - | a map: no place in the world (see O4-08: the walk to the real place) |
| karoz | 1 | 4 kohen: "stand, kohanim, to your service" (walk); 4 Levite singer: "and Levites to your platform" (walk); 3 man of Israel: "and Israel to your ma'amad" (walk) | Shekalim 5:1; Tamid 3:8 · the camera first comes over the wall (F9-27) |
| parochet | 1 | 1 craftsman: sews the lower edge (Elazar's people) (kneel work); 1 craftsman: sews the lower edge (kneel work); 2 kohen: holds the cloth stretched (stand) | Shekalim 5:1; 8:5 · close-up: seen only in the opening look |
| tzon | 0 | - | a map: no place in the world (see O4-08: the walk to the real place) |
| chaluka | 0 | 1 kohen: the watch that comes in, north side: six loaves (stand); 3 kohen: the watch that comes in (stand); 1 kohen: the watch that goes out, south side: six loaves (stand); 3 kohen: the watch that goes out (stand) | Sukkah 5:7-8 · four of them just outside the close picture |
| musafs | 2 | 4 kohen: up with the limbs of the added offering (carry); 2 kohen: at the horn (stand) | Num. 28 |
| panim | 0 | 2 kohen: brings the new bread (carry); 2 kohen: brings the new incense bowl (carry); 1 kohen: takes the old bread: "one hand's breadth beside the other" (stand); 1 kohen: takes the old bread (stand); 2 kohen: takes the old bowl (stand) | Menachot 11:7 · close-up: seen only in the opening look |
| tekiot | 1 | - | one kohen is right (Josephus, War 4.582). What is missing is below him: the street of table C (buyers, sellers) that stops and closes its stalls |
| masuot | 0 | - | a map: no place in the world (see O4-08: the walk to the real place) |
| musafrc | 0 | 4 kohen: bulls, ram and lambs of the new moon, up the ramp (carry); 2 kohen: two trumpets (blow) | Num. 28:11-15 |
| regel | 3 | 1 woman: mother (stand); 1 child: holds her hand, first time here, looks up (stand); 1 man of Israel: father, a small child on his shoulders (stand); 1 man of Israel: a lamb on his shoulders (stand); 1 man of Israel: a basket on his arm (stand); 1 woman: grandmother (stand) | Chagigah 1:1; Deut. 16:16 · places for the NEW camera of agent 9 (F9-47: eye (-17,27,7), aim (-4,14.5,0)); with today's camera the wall of the gate house hides everybody. The middle of the passage stays free for those who come up to him |
| regluach | 0 | 1 man of Israel: pilgrims of the festival days, clean and trimmed (stand); 2 man of Israel: pilgrim (stand); 2 woman: pilgrim (stand); 2 child: child (stand) |  |
| kitot | 4 | - | crowd: table PB: Pesach (28 kohanim in four rows) + 76 Israelites in Ezrat Yisrael |
| omer | 0 | - | a map: no place in the world (see O4-08: the walk to the real place) |
| pach | 0 | 3 kohen: search the store for one sealed cruse (bent work) | Shabbat 21b |
| sefalim | 0 | 1 kohen: the golden flask of three log, from Siloam (carry); 1 kohen: a long, a broken, a long blast (blow); 2 kohen: blows (blow); 1 man of Israel: lulav; "lift your hand!" (stand); 6 man of Israel: lulav (stand); 1 child: on his father's side (stand) | Sukkah 4:9 · the water gate; the camera first comes over the south wall |
| chelki | 6 | - | enough: six in the ring; the appointed one is the caller (Tamid 5:2) |
| knafayim | 0 | 1 kohen: his partner at the other leaf, both push together (lever); 1 kohen: holds the lamp (stand) | Tamid 3:7 |
| madaf | 2 | - | two are enough on the altar's edge |
| mafteach | 0 | 1 kohen: the elder lifts the marble slab by its ring; the keys hang on the chain below (kneel work); 1 the appointed: trustee with his key (seven in all, the child is one) (stand); 3 the appointed: trustee with his key (stand); 1 kohen: the young sleep on the floor, clothes under their heads (sleep); 1 kohen: the young sleep on the floor (sleep) | Shekalim 5:2; Middot 1:8-9 · the wall of the wicket hides the room (F9-27) |
| maftechot | 2 | - | two are enough |
| aravot | 0 | 14 kohen: willow branches eleven amot high; once every day, seven times on the seventh (walk) | Sukkah 4:5 · the ramp closes the south side: the ring goes round its foot too |
| bikurim | 1 | 1 man of Israel: the owner, basket on his shoulder; the kohen puts his hand under it (carry); 1 kohen: takes the basket before (carry) | Bikurim 3:2-6 · the next stand in Ezrat Yisrael: PB-day |
| shtei | 1 | 1 kohen: holds the two lambs (stand); 1 kohen: the second loaf (carry) | Menachot 5:6; 11:4 |
| tekiotrh | 3 | - | crowd: the ma'amad rows of PB-day (24), all faces to the blowers |
| yk | 0 | - | crowd: PB-festivals: 38 + 38 men in Ezrat Yisrael; at the Name they kneel and fall on their faces (Yoma 6:2). Between the Ulam and the altar: the high priest, his deputy, the head of the father's house and the bull (Yoma 3:8) |
| hakhel | 1 | 1 high priest: hands the scroll to the king (stand); 1 the appointed: the deputy (stand); 2 man of Israel: head and servant of the synagogue (stand); 2 kohen: gold trumpets (blow) | Sotah 7:8 · and the 515 places round the platform |
| kupot | 1 | 1 kohen: fills the three baskets: no shoes, no sleeves, no hem (bent work); 1 man of Israel: treasurer: "draw! draw! draw!" (stand); 2 man of Israel: treasurer (stand); 1 Levite guard: holds the lamp (stand) | Shekalim 3:2-4 · the floor there is 6, not 16 (F9-14) |
| parim | 1 | 1 kohen: heads of the watches at the board: who offers today (stand); 3 kohen: head of a watch (stand) | Num. 29:12-34; Sukkah 5:6 · the wall of the hewn-stone hall hides it (F9-27): open its roof as payis does |
| pesach2 | 1 | 2 man of Israel: who were far away (stand); 1 woman: pilgrim (stand); 2 child: pilgrim (stand) | Num. 9:6-12; Pesachim 9:3 |
| shoeva | 1 | - | crowd: table PB: Simchat Beit HaShoeva (14 dancers) + 164 along the walls + 15 Levites on the steps |

#### A: carts and animals (all are models we own; tested against2197
s, men, walking lines)

| what | model | places (x, z, yaw) | beside | stages |
|---|---|---|---|---|
| ox cart with stones, waiting | k05-agalat-shvarim-etzim / 75-agala-v4 + 22-shor-masa | (100, -150, 1.57) | O1 | 2-15 |
| ox cart, being loaded | k05-agalat-shvarim-etzim | (207, -106, 1.57) | O2 | 3-15 |
| cart being unloaded by the east gap | 75-agala-v4 (pole on the ground) | (197.5, 18, 0) | O6 | 3-15 |
| 4 oxen at the manger | 22-shor-masa-v3 | (-217, -133, 0.6) (-212, -131, 0.2) (-194, -151, -2.2) (-190, -146, -1.8) | O8 | 2-15 |
| donkey with water jars | k14-chamor-masa | (107, 107, -0.8) | O7 | 2-15 |
| donkey with sacks of lime | k14-chamor-masa | (-236, 32, 1.2) | O5 | 2-15 |
| donkey at the plank yard | k13-chamor-ritma | (71, 134, -2.4) | O4 | 2-15 |
| donkey tied by the jar shop | k12-chamor | (-316, 72, 2.4) | city | all + Phase B |
| donkey tied by the fruit shop | k14-chamor-masa | (-316, 232, 0.8) | city | all + Phase B |
| donkey drinking at the cistern | k14-chamor-masa | (-477, 65, 0.4) | city | all + Phase B |
| sheep for sale at the Sheep Gate road, 8, a shepherd | keves | (238, -508, 0) (241, -511, 0) (244, -507.5, 0) (236, -512, 0) (247, -511.5, 0) (239, -515, 0) (244.5, -515, 0) (250, -508.5, 0) | city | all + Phase B |
| the shepherd | ole-regel-kehe | (253, -513, -1.2) | city | all + Phase B |
| donkey whose load is tied up, by the shops | k14-chamor-masa | (-315.6, 122.4, 0.1) | city | all + Phase B |
| three lambs of the shepherd on the Chuldah plaza | keves | (83, 460.4, 0.6) (85, 461.4, -0.4) (87.4, 460, -1.4) | city | all + Phase B |
| lamb of an owner before the fifteen steps | keves | (35.6, 11.4, -1.2) | day | B-15 |
| lamb of the family before the east gate | keves | (222.4, 35.6, -1.2) | day | B-15 |
| dove cages by the seller | (cage: agent 8) | (-31.5, 455.5, 3.14) | city | all + Phase B |

Two of the pilgrims on the valley road, two on the Herodian street and one on the causeway lead a donkey (k12, k14) at their side, 1.4 amot to the right. The three ox carts of the site train (crews.js) keep their lane; they need their oxen and a driver (agent 1).

#### 8pit: Ein Kerem (local x east, z south of the pit's middle; world = -13900 + x, 2200 + z)

| who, doing what | body | where | the visible work | how many |
|---|---|---|---|---|
| second pit, two metres deep, earth thrown up | W | x -30…-22, z -20…-12 | 3 bent work in the pit, 2 with baskets up the side | 5 |
| sorters: a nail drawn over every stone ("any stone the iron touched is unfit", Middot 3:4) | K | (10, 9), (13.5, 7), (15, 3.5) round the rejects (12, 6) | 2 kneel work, 1 stand | 3 |
| an ox cart bedded with straw, stones laid on it by hand | W | cart (24, 11), men (21.5, 8.5), (26, 8), (21, 13.5) | 2 lift, 1 lays straw | 3 + the driver by the oxen (30, 11) |
| a shade of four poles, water jars, a woman who pours | F | (-20, 16), (-17.5, 18), (-22, 18.5) | 1 pours, 2 drink sitting | 3 |
| carts and walkers on the road to Jerusalem | F, W | (22, 10) → (48, 0) → (58, -6) | walk | 4 |
| shepherd with six sheep on the slope | F | (-44, 30)…(-52, 38) | stand | 1 |

#### C-far: the still, far people of the city (for the instanced layer G13; every place tested)

Grid step, then each place moved by a fixed jitter; knots of 1 to 3 people; shown from 40 amot on; weak devices take every second place.

| where | x | z | step | places |
|---|---|---|---|---|
| street under the west wall | -316…-302 | -38…342 | 4.4 x 7 | 165 |
| deck of the causeway | -466…-304 | -70…-50 | 8 x 5 | 80 |
| plaza before the Chuldah gates | -200…110 | 424…472 | 9 x 8 | 245 |
| xystus | -545…-480 | -30…34 | 7 x 7 | 100 |
| terrace street of the valley | -478…-469 | -36…478 | 4.5 x 9 | 132 |
| lane behind the shops | -390…-386 | -20…235 | 4 x 10 | 32 |
| north market and its road | -70…90 | -548…-502 | 8 x 8 | 121 |
| north road | 90…262 | -503…-497 | 9 x 4 | 40 |
| lanes of the upper city | -900…-545 | -260…420 | 17 x 17 | 264 |
| lanes of the lower city | -290…60 | 480…760 | 17 x 17 | 104 |

Together 1,283. A place counts only where no house stands (script: /tmp/TZ/4/pop/far.mjs, places: far.json). Roofs near the Mount: one person on every eighth house.

#### PB-festivals: rows of the far, still crowd (instanced), with living people in front

Tested free places in the finished Temple (no wall, no lamp, no step; `rows(x0, x1, z0, z1, dx, dz)`, every second row shifted by half a place; give each man ±0.3 amah and ±0.25 rad so that it is a crowd and not a parade):

| scene | area | places | faces | sources / what is seen |
|---|---|---|---|---|
| every service with a crowd | Ezrat Yisrael N and S: x -10…-2, z ±6…±62, step 2.6 x 2.8 | 38 + 38 | west | Israelites stand in their court (Middot 2:6) |
| kitot, pesach2 | + north yard x -21…-13, z -46…-18 and south yard x -60…-22, z 46…62 | 42 + 84 | the altar | "the Azarah was filled" (Pesachim 5:5): each man with a lamb; the tested rows of 28 kohanim between them; the doors closed; Levites sing Hallel on the duchan |
| yk | the same four areas, step 2.6 x 4 | about 140 | west | "they stood crowded and bowed with room" (Avot 5:5): the step along the row is wide so that the bow has room; nobody nearer than 22 amot to the altar's west side during the incense (Kelim 1:9) |
| regel, bikurim | women's court N and S: x 46…100, z ±6…±62, step 2.8 | 358 + 358 | Nikanor | families; a lane z -5…5 stays free from the east gate to the fifteen steps |
| hakhel | round the wooden platform (73, 0), radius 10…40 | 515 | the platform | "the men, the women and the children" (Deut. 31:12; Sotah 7:8); trumpeters at the gaps |
| shoeva | men along the walls x 46…100, z ±50…±64; women on the gallery above them | 164 + the gallery | the middle | the middle (radius 12) belongs to the 14 dancers of the table; 15 Levites on the fifteen steps, one or two on each; young kohanim with oil jars on the lamps' ladders (Sukkah 5:2-4) |
| the plaza before the east gate on every festival | x 170…230, z ±12…±90, step 3.4 | 828 | the gate | pilgrims who wait to go in, with their animals |

Living people for a festival = table PB-day (164 + 45) plus the scene's own; the first two rows nearest the camera are living, the rest are still figures of the SAME owned bodies in three standing poses, so no purchase is needed.

## 4. The guards that are missing (so that nobody enters a wall again)

Root: four figure layers place people by a bare (x, z), and nobody ever asks "what stands here in THIS stage". One layer asks for the ground from the sky (`__OLAM.floor`: over a roof it answers the roof), the others from the plan (`stages.groundAt`: over a wall it answers the floor inside the wall).

| id | guard | where it goes | exactly what | cures |
|---|---|---|---|---|
| G1 | A map of solid things per stage | new small file, e.g. `src/game/olam/solid.js`: `solidAt(x, z, stage, r)` | built once per stage from the book's own boxes (temple.js, mount.js: walls, towers, chambers, columns, stairs, lamps, altar, kevesh, laver, House); my file `/tmp/TZ/4/calc/boxes.mjs` does it already offline. It must also know the props of BOOK.olam (the well, the stalls, the tents), the 850 pieces that stages 5-7 leave in a child's own game (`/tmp/TZ/7/own/own567.json`; a page opened by a link never shows them) and the slope: nobody stands on ground steeper than about 1 in 3 (12 of my own people in the valley did, now moved). Asked ONCE when a figure is placed, by every layer: hamon groups INCLUDING the men grow() adds, their stones and loads, crews.js SITES stands, crowd.js offsets, life.js rectangles. A place that fails: next free place up to 6 amot away, else the man is not made, with one console line | O4-15…36 |
| G2 | The floor a man can stand on | `dmuyot/olam.js:42-47` floorAt(x, z, y0) | collect ALL hits of the ray, keep surfaces with at least 4 free amot above them, answer the one nearest to the asked level y0 (the book's floor there: 0 plaza, 6 women's court, 16 Azarah…; olam.js already holds it as `groundFn`). The ray must see back faces too (`DoubleSide` while it reads): from above only the TOP of a wall is hit, so the paving under the wall would look like a free floor and PERCH would hide the men who work beside the wall (this happened in my own run with a floor that did not know the walls). life.js:107 already receives y and throws it away; hamon.js:41 passes the book's level. With it three lines of agent 2: ropes are no floor (`userData.kli`, D2-79; G2 alone does not cure it), a man out of the picture gets his floor too (D2-154), the glass plan of stage 0 is no floor (D2-155) | O4-15, 16, 17, 34; carriers under a lintel; men on blueprint walls; rope teams that climb into the sky |
| G3 | A way is a way, not a line | hamon.js:58 lap(), crews.js:193 walkTo(), life.js walkers | test every leg every 0.5 amah with solidAt when the table is loaded; crews.js walkers go through named doors: east gap (165, 0), wood chamber door (121, -28.5), round the altar (-18, -27), korban gate (-95, -63), water gate (-38, 63). And two directions on one line pass through each other: each walker 0.6 or 1.1 amot to his right (in the patch of section 7; people who touched in 120 s in stage 8: 37 before, 2 after) | O4-20, 21, 23, 28-33 |
| G4 | PERCH for walkers and wide roofs too | actors.js:503-507 | compare the man's floor with the book's level at his place (difference over 3 = not drawn), not with four points 6 amot away; no exception for `a.path`; a field `top: 1` for the few who belong up there | O4-17, 34, 55 |
| G5 | Ground nobody crosses | `setNoGo(rects)` in actors.js exists and is empty in the building stages | from stage 8 the altar x -54…-22, z -16…16 and the kevesh x -46…-30, z 10…43; from 12 the laver (radius 5 round (-63.5, 20)); from 14 the House; trenches of 5, 12; only men with the act's own flag may enter | O4-30, 31, 32, 35 |
| G6 | The small scene round the builder | crowd.js 'site' offsets (scribe, overseer, children) | a place counts only when its floor equals the builder's own floor (up to 1 amah) and solidAt is free; never altar, kevesh, laver | O4-35 |
| G7 | An address has a time | BOOK.hamon groups | the stages of a group are written in the group; no rule like "z < -395 works in 0-5" (hamon.js:139) | O4-17, 18 |
| G8 | The act's ground takes the MAN, not the crew | hamon.js:216-217 | hide only the men inside KEEP, under a hook or within 12 amot of the camera's target; the group stays on, his stone and rope go with him | O4-37, 49 |
| G9 | The load stands clear of the team | hamon.js:168-171 | today: 7 amot from the MIDDLE of the row, so in a long row it lies among the last men. Right: the last man's place - dir x (3.7 + half the load's length). My tables carry the load's address in `o` (agents 1 and 2 own the rope, K1 / D2-79) | O4-38 |
| G10 | No automatic rows | hamon.js:142 grow() | a group with the fifth element is taken as written | O4-22, 27, 39, 42 |
| G11 | Stones for the running stage only | hamon.js:124 | on a stage change count = 0 and lay the stones of the groups that are on (47 to 102 a stage with the things of my tables; all stages together 489, more than the pool of 420) | O4-58, F9-01 |
| G12 | A test that keeps it so | `test/book.test.mjs` (or a new `test/people.test.mjs`) | two halves, both exist: by numbers, `test()` of `/tmp/TZ/4/pop/lib.mjs` with `objtest.mjs` (things), `slope.mjs`, `pools.mjs`, `perch2.mjs` (edges), `own567b.mjs` (a child's own pieces); and in the game's own code, `/tmp/TZ/4/real/real.mjs st=<stage>`: it runs 40 seconds of hamon.js without a browser and names every man in a wall or on a wrong level. A new wall or crew that collides turns the test red before anyone sees it ; the same tests with the right-hand lanes: `lanes.sh`, `citytest.mjs` | all of 2B, for ever |
| G13 | A far crowd | new instanced layer | one still picture-mesh per owned figure (3 poses) for 40-600 amot, same addresses, no skeleton: from the wide look and from the walls the site and the city are alive | O4-05, 06, 07, 48 |
| G14 | Films keep the people | h128/figgate.js:176 and its nine callers | instead of `off for all`: hide only who fails test (b); the crews' work changes to "stand, look at the building" while the film runs | O4-47 |
| G15 | No man on a scaffold that is not drawn | crews.js:237 scaffOf() | null unless the scaffold mesh of that site is visible with count over 0 | O4-62 |

## 5. What I checked, what I could not see

**Seen in pictures, building:** 0 seker, gram, kamut, ishur (old pictures of 22.12) · 1 bkia, choma, hovala, miluy · 2 layla, mashkof, memune, menof, sgira, zizim · 3 gvul, hish, maalot, ot · 4 bariach, kanaf, neila, tliya · 5 eve, gallery, light, wood · 6 capstan, close, sea, steps, wicket · 7 gazit, golah, night, vault · 8 finale, frame, pit, pour · 9 fill, form, sikra, strip · 10 kevesh, malben, nail, nima · 11 chilutz, chotem, fix, orez · 12 dadim, hamshacha, mukhni · 13 kelonsa, maltra, sharsheret · 14 hakzaa, taim, zahav · 15 parochot, teivah.
**Phase B:** 63 stations in /tmp/PB, the rest in the pictures of agent 9 (/tmp/TZ/9/l1 to l4, s9) and agent 7 (/tmp/TZ/7/r1). **Free walk:** stages 4, 5, 6 by day (/tmp/PC), stage 1 (agent 8, /tmp/TZ/8/s1). **My own shots:** /tmp/TZ/4/r1 (stages 2 and 3, with a list of all 261 figures and their floors); and runs m1 to m6 (/tmp/TZ/4/m1 … m6): my tables laid over the running game in the browser page only, with rays along every walking line and round every man:

| run | scene | result |
|---|---|---|
| m1 | stages 3, 8 | stage 3: 136 men, nothing hit; stage 8: only the oil store's lintel (needs G2) |
| m2 | stage 2, Phase B with city | stage 2: nothing hit; Phase B: with today's floor from the sky my men at the east gate stood on its tower (sheets/tower-men.png): the proof that G2 comes first |
| m3 | stages 6, 13 | 186 and 193 men, nobody moved or hidden; hit: the oil store's lintel, and the shut east gate (O4-61) |
| m4 | Phase B by day with city, G2 and open gates imitated | 272 men, none hit; four hits of walking lines, all the straight test ray cutting the steps or sill of the two gates |
| m5 | stages 2, 4, 5, 7 as they are today | O4-62: seen in stage 7, not at the start of 2, 4, 5 |

m6 repeats m4 after the last small moves (right-hand lanes), with the same cameras before and after: street under the west wall, Chuldah plaza, women's court, causeway: 272 men, none hit, the same four gate steps.

**By numbers and by running the game's own crowd code, not by eye:** every fixed man, stone, load and walking line of BOOK.hamon s0-s8, the north road, the market, the Kidron, the stepped street; all stands and ways of the hired crews (crews.js SITES) in stages 2-15; the 1,099 fixed places of the Phase B day crowd (life.js) against the finished Temple; all tables of this file. My drawings of the tables from above and from the child's eye (outlines, not the game): /tmp/TZ/4/prev/stage1.jpg, stage2.jpg, cast1.jpg to cast3.jpg.

**Not seen, and why:** 6 ring (the only picture is the stage 0 map) · the new crews of stage 0 by my own eye (agent 2 measured them: not one stands on the hill, D2-155) · everything after about 10 seconds of play · the closing films (O4-47 is from the code) · a festival in the free walk · a child's own saved game (every page we open by a link leaves out what stages 5-7 built; I tested against agent 7's list of those pieces) · weak phones (how many bodies they carry).

## 6. Appendix: the tables as code

Format = BOOK.hamon with a fifth element: `[anchor x, anchor z, [[x, z, yaw, act]…], lap or null, { n: carriers on the lap, who }]`. `who`: W builders (banai-chason, uman-bniya, naar-avoda; the one who only stands = menahel-avoda), K kohanim (kohen-tzair-bahir, kohen-tzair-kehe, naar-kehuna, kohen-shura), Lg Levite guards (levi-shoer), Ls Levite singers (levi-meshorer), I men of Israel (ole-regel, -kehe, -zaken, socher), F families (isha-ola-regel, olat-regel, naara-chag, yalda-a/b, yeled, men): give the id by hand, not by lottery (agent 2, D2-03).

More fields: `o: [[kind, x, z, turn, w, h, d]…]` = the things they work on (turn = rotation.y, w along its own x; kinds: table T in section 3) · `only: 1` = no second stone or heap from hamon.js:159-161, all they work on is in `o` · `top: 1` = he stands high on purpose (altar, kevesh): PERCH leaves him (`a.cast = true`) · `one: 1` = a one-way road · `night: 1` = by night only. Act words of the code: hammer = strike, dig = bent work, pull = on the rope, push = lever, kneel, idle = stand, cheer = dance.

```js
const OUT = {   // the outer Mount
  O1: [120, -140, [[114, -138, 0.6, 'hammer'], [119, -143, 2.4, 'hammer'], [125, -139, -0.9, 'hammer'], [122, -133, 3, 'kneel'], [109, -144, 1.2, 'idle']], [[70, -118], [92, -130], [108, -133]], { n: 2, who: 'W', o: [['block', 122.2, -134.39, 3, 1.3, 0.55, 0.9]] }],   // stone dressers + 2 carriers
  O2: [185, -95, [[182, -98, 0.8, 'hammer'], [189, -96, -0.7, 'hammer'], [186, -90, 2.8, 'kneel']], [[196, -120], [192, -104], [178, -88]], { n: 1, who: 'W', o: [['block', 186.47, -91.32, 2.8, 1.3, 0.55, 0.9]] }],   // second dressing yard
  O3: [-30, 135, [[-36, 132, 1.3, 'hammer'], [-29, 131, -1, 'kneel'], [-24, 137, -2.2, 'hammer'], [-34, 140, 2.6, 'hammer'], [-19, 131, -1.5, 'idle']], [[-10, 160], [-13, 146], [-13, 124], [-26, 112], [-38, 104]], { n: 2, who: 'W', o: [['board', -30.18, 131.76, -1, 2.4, 0.4, 0.6]] }],   // carpenters (beams for the gates and roofs)
  O4: [60, 128, [[55, 126, 0.9, 'hammer'], [62, 124, -0.6, 'kneel'], [66, 130, -1.9, 'hammer'], [57, 133, 2.5, 'idle']], [[90, 150], [76, 140], [70, 120]], { n: 1, who: 'W', o: [['board', 61.21, 125.16, -0.6, 2.4, 0.4, 0.6]] }],   // plank planers
  O5: [-240, 20, [[-243, 17, 0.8, 'dig'], [-236, 18, -0.8, 'dig'], [-240, 25, 3.1, 'dig'], [-232, 26, -2.4, 'kneel']], [[-255, 60], [-248, 38], [-247, 10], [-228, 6], [-218, 6]], { n: 2, who: 'W', o: [['pail', -232.95, 24.97, -2.4, 0.7, 0.7, 0.7]] }],   // lime pit: slaking and stirring
  O6: [195, 20, [[192, 24, 2.2, 'idle'], [199, 23, -2, 'kneel'], [203, 16, -1.2, 'hammer']], [[232, 2], [205, 6], [180, 3], [168, 0], [152, 0], [128, 0]], { n: 3, who: 'W', o: [['block', 197.73, 22.42, -2, 1.3, 0.55, 0.9]] }],   // cart unloading by the east gap; porters in through the east gate
  O7: [100, 112, [[97, 110, 0.4, 'kneel'], [103, 111, -0.6, 'idle']], [[100, 116], [40, 114], [-30, 116], [-100, 114]], { n: 2, who: 'W', o: [['jar', 97.55, 111.29, 0.4, 0.8, 1.2, 0.8]] }],   // water jars and bread for the crews
  O8: [-210, -120, [[-214, -138, 1, 'kneel'], [-207, -140, -0.8, 'idle'], [-211, -146, 0.1, 'kneel']], [[-232, -160], [-220, -152], [-203, -148], [-200, -136], [-180, -134]], { n: 1, who: 'W', o: [['jar', -212.82, -137.24, 1, 0.8, 1.2, 0.8], ['jar', -210.86, -144.61, 0.1, 0.8, 1.2, 0.8]] }],   // the drovers camp: fodder and water for the oxen
  G: [0, 0, [[-165.5, -94.5, 3.14, 'idle'], [-88, -94.5, 3.14, 'idle'], [-45.5, -94.5, 3.14, 'idle'], [-165.5, 94.5, 0, 'idle'], [-111.5, 94.5, 0, 'idle'], [-31, 94.5, 0, 'idle'], [168, -9.5, 1.57, 'idle'], [168, 9.5, 1.57, 'idle']], null, { n: 0, who: 'Lg' }],   // guards at the soreg gaps
  P1: [99, 272, [[98.1, 270.7, -2.82, 'pull'], [98, 267.6, -2.82, 'pull'], [96.4, 265, -2.82, 'pull'], [96, 261.9, -2.82, 'pull'], [94.4, 259.3, -2.82, 'pull'], [96.6, 273.4, 1.89, 'kneel']], null, { n: 0, who: 'W', o: [['sledstone', 100.19, 275.61, -1.25, 3, 1.5, 1.7]] }],   // a stone on a sled: five on the rope, one lays the rollers
  P2: [-160, 146, [[-162.2, 145.9, 1.53, 'idle'], [-159.7, 145.5, -0.54, 'idle'], [-157.7, 146.8, -1.91, 'idle'], [-160, 148.2, 3.14, 'idle']], null, { n: 0, who: 'F' }],   // pilgrims stop to look at the building, a child points
  P3: [-48, -330, [[-46.5, -330.3, 1.49, 'pull'], [-43.5, -329.2, 1.49, 'pull'], [-40.5, -329.7, 1.49, 'pull'], [-37.6, -328.8, 1.49, 'pull'], [-34.5, -329.3, 1.49, 'pull'], [-48.4, -332.7, -0.08, 'kneel']], null, { n: 0, who: 'W', o: [['sledstone', -51.79, -330.31, 3.06, 3, 1.5, 1.7]] }],   // a stone on a sled: five on the rope, one lays the rollers (2)
  P4: [120, -302, [[119.7, -297.8, 3.07, 'hammer'], [124.2, -303.5, -1.23, 'hammer'], [119.5, -306, 0.12, 'kneel'], [115.5, -302.4, 1.48, 'hammer']], null, { n: 0, who: 'W', o: [['block', 120, -302, -0.09, 2.6, 1.5, 1.9]] }],   // stone dressers in a yard
  P5: [-41, 293, [[-40.4, 294.4, 0.16, 'pull'], [-40.7, 297.5, 0.16, 'pull'], [-39.5, 300.4, 0.16, 'pull'], [-39.6, 303.4, 0.16, 'pull'], [-38.5, 306.3, 0.16, 'pull'], [-38.4, 292, -1.41, 'kneel']], null, { n: 0, who: 'W', o: [['sledstone', -41.59, 289.25, 1.73, 3, 1.5, 1.7]] }],   // a stone on a sled: five on the rope, one lays the rollers (3)
  P6: [-118, -141, [[-118.8, -138.6, 2.82, 'idle'], [-115.3, -141.3, -1.46, 'idle'], [-117.8, -143.3, -0.09, 'kneel'], [-120.7, -141.9, 1.25, 'kneel']], null, { n: 0, who: 'F', o: [['cloth', -118, -141, -0.32, 1.3, 0.3, 1.1]] }],   // women from the city bring bread and a jar, two builders eat
  P7: [22, -148, [[22, -143.8, 3.14, 'hammer'], [26.1, -149.8, -1.16, 'hammer'], [21.2, -151.9, 0.2, 'kneel'], [17.5, -148, 1.57, 'hammer']], null, { n: 0, who: 'W', o: [['block', 22, -148, 0, 2.6, 1.5, 1.9]] }],   // stone dressers in a yard (2)
  P8: [197, -64, [[194.9, -63.4, 1.85, 'idle'], [197.1, -64.5, -0.2, 'idle'], [199.4, -64, -1.57, 'idle'], [197.7, -61.9, -2.82, 'idle']], null, { n: 0, who: 'F' }],   // pilgrims stop to look at the building, a child points (2)
  P9: [127, 153, [[127.6, 155.3, -2.89, 'dig'], [127.7, 150.5, -0.27, 'dig'], [124.7, 152.9, 1.53, 'kneel']], null, { n: 0, who: 'W', only: 1, o: [['sandheap', 127, 153, 0.24, 1.7, 0.6, 1.7]] }],   // sifting sand and lime
  P10: [-237, 55, [[-239.2, 54.6, 1.39, 'idle'], [-236.7, 54.6, -0.64, 'idle'], [-234.8, 56.1, -2.03, 'idle'], [-237.3, 57.2, 3.01, 'idle']], null, { n: 0, who: 'F' }],   // pilgrims stop to look at the building, a child points (3)
  P11: [190, -155, [[190, -152.5, 3.14, 'idle'], [192.5, -156.1, -1.16, 'idle'], [189.5, -157.3, 0.21, 'kneel'], [187.2, -155, 1.57, 'kneel']], null, { n: 0, who: 'F', o: [['cloth', 190, -155, 0, 1.3, 0.3, 1.1]] }],   // women from the city bring bread and a jar, two builders eat (2)
  P12: [-258, -64, [[-260.9, -63.3, 2.9, 'hammer'], [-257.8, -62.3, 2.76, 'kneel'], [-255.1, -64.8, -0.14, 'idle']], null, { n: 0, who: 'W', only: 1, o: [['trestle', -258, -64, -0.25, 5, 1.4, 0.9]] }],   // carpenters plane a plank on two trestles
  P13: [148, 146, [[148.6, 147.7, -2.8, 'idle'], [146.1, 145.1, 1.13, 'idle']], null, { n: 0, who: 'I', o: [['stoneheap', 148, 146, 0.31, 1.4, 1, 1.2]] }],   // scribe counts stones: one calls the number, one writes
  P14: [190, -225, [[190, -223.6, 1.97, 'idle'], [190.3, -226.4, 1.27, 'idle']], null, { n: 0, who: 'Lg' }],   // Levite guards, two and two
  P15: [22, -232, [[23.8, -231.7, -1.74, 'idle'], [20.4, -230.7, 2.25, 'idle']], null, { n: 0, who: 'I', o: [['stoneheap', 22, -232, 1.43, 1.4, 1, 1.2]] }],   // scribe counts stones: one calls the number, one writes (2)
  P16: [-167, 167, [[-168.4, 166.7, 0.16, 'idle'], [-165.7, 167.6, -0.54, 'idle']], null, { n: 0, who: 'Lg' }],   // Levite guards, two and two (2)
  P17: [113, -337, [[111.6, -337, 0.4, 'idle'], [114.4, -336.7, -0.3, 'idle']], null, { n: 0, who: 'Lg' }],   // Levite guards, two and two (3)
  P18: [211, 34, [[209.7, 30, 0.31, 'hammer'], [207.7, 37, 2.31, 'hammer'], [213, 37.5, -2.62, 'kneel'], [215.3, 32.6, -1.26, 'hammer']], null, { n: 0, who: 'W', o: [['block', 211, 34, -2.83, 2.6, 1.5, 1.9]] }],   // stone dressers in a yard (3)
};
const WC = {    // the women's court as the workshop
  C1: [118, 50, [[110, 44, 0.9, 'hammer'], [115, 40, -0.5, 'kneel'], [131, 42, -1.2, 'hammer'], [130, 57, -2.2, 'hammer'], [111, 58, 1.9, 'idle']], [[121, 38], [121, 24], [112, 14], [96, 12]], { n: 1, who: 'W', o: [['metal', 114.33, 41.23, -0.5, 1.1, 0.5, 0.8]] }],   // bronze smiths in the SE chamber (its hearth)
  C2: [120, -50, [[112, -52, 1.6, 'kneel'], [117.6, -47.6, -2.6, 'hammer'], [120, -57, 0.3, 'hammer'], [134, -52, -1.5, 'kneel'], [135.5, -46.5, -2.2, 'hammer']], [[120, -38], [121, -24], [112, -21.5], [96, -22]], { n: 2, who: 'W', o: [['board', 113.4, -52.04, 1.6, 2.4, 0.4, 0.6], ['board', 132.6, -51.9, -1.5, 2.4, 0.4, 0.6]] }],   // carpenters in the wood chamber (NE)
  C3: [26, -46, [[20, -40, -1.6, 'kneel'], [22, -52, 0.5, 'hammer'], [31, -49, -0.9, 'hammer'], [36, -56, -2, 'kneel']], [[24, -37], [26, -24], [40, -21]], { n: 1, who: 'W', o: [['pail', 18.6, -40.04, -1.6, 0.7, 0.7, 0.7], ['pail', 34.73, -56.58, -2, 0.7, 0.7, 0.7]] }],   // plasterers and water drawers in the NW chamber
  C4: [26, 36, [[20, 35, 0.4, 'kneel'], [33, 36, -0.8, 'idle'], [38, 44, -1.6, 'kneel']], [[30.4, 33.6], [29.8, 30.2], [26, 28.6], [26, 22], [42, 11.5], [60, 11.5]], { n: 1, who: 'W', o: [['jar', 20.55, 36.29, 0.4, 0.8, 1.2, 0.8], ['jar', 36.6, 43.96, -1.6, 0.8, 1.2, 0.8]] }],   // oil and wine store: jars counted and carried
  C5: [74, -45, [[68, -46, 0.9, 'hammer'], [73, -50, 0.2, 'kneel'], [79, -46, -1, 'hammer'], [75, -41, 2.9, 'hammer']], null, { n: 0, who: 'W', o: [['block', 73.28, -48.63, 0.2, 1.3, 0.55, 0.9]] }],   // stone dressers, north side
  C6: [74, 44, [[69, 42, 0.8, 'kneel'], [75, 40, -0.2, 'hammer'], [80, 45, -1.4, 'hammer'], [73, 49, 2.7, 'idle']], [[84, 34], [86, 48], [70, 54]], { n: 1, who: 'W', o: [['metal', 70, 42.98, 0.8, 1.1, 0.5, 0.8]] }],   // gold and bronze beaters, south side
};
const s1 = [   // stage 1: replaces the groups that stand in walls; the others stay, without grow()
  [2, 387, [[-9, 390, 0.1, 'hammer'], [-2, 389, 0.3, 'kneel'], [6, 390.5, -0.2, 'hammer'], [13, 388, -0.7, 'hammer'], [1, 384, 0.2, 'idle']], [[24, 368], [21, 382], [18, 386]], { n: 1, who: 'W', o: [['block', -1.59, 390.34, 0.3, 1.3, 0.55, 0.9]] }],   // south wall masons (was [0,392])
  [-289, 341, [[-291.5, 338, -1.57, 'hammer'], [-290.5, 343.5, -1.8, 'kneel'], [-291, 349, -1.4, 'hammer'], [-283, 342, -1.57, 'idle']], [[-272, 320], [-279, 326], [-283, 337.5]], { n: 2, who: 'W', o: [['block', -291.86, 343.18, -1.8, 1.3, 0.55, 0.9]] }],   // west wall masons (was [-292,340])
  [-288, 308, [[-291, 304, -1.7, 'hammer'], [-289.5, 309, -1.57, 'kneel'], [-291, 314, -1.3, 'hammer'], [-285, 311, -1.57, 'idle']], [[-271.5, 286], [-272, 300], [-285, 304.5]], { n: 1, who: 'W', o: [['block', -290.9, 309, -1.57, 1.3, 0.55, 0.9]] }],   // west wall, second gang (was [-291,334])
  [265, 97, [[267.5, 90, 1.5, 'hammer'], [267, 96, 1.7, 'kneel'], [267.5, 102, 1.4, 'hammer'], [261, 97, 1.57, 'idle']], [[230, 78], [248.5, 80], [248.5, 105.5], [262, 106]], { n: 2, who: 'W', o: [['block', 268.39, 95.82, 1.7, 1.3, 0.55, 0.9]] }],   // east wall masons (was [265,97])
  [245, 118, [[246, 112, -1.2, 'dig'], [250, 118, -2, 'dig'], [243.5, 119.5, 0.9, 'dig'], [251, 126, -2.6, 'kneel']], [[226, 130], [235, 123.6], [248.4, 123.6], [248.4, 116]], { n: 2, who: 'W', o: [['baskets', 250.28, 124.8, -2.6, 1, 0.6, 1]] }],   // east fill (was [245,100])
  [0, 360, [[-7, 357, 0.4, 'dig'], [1, 359, 0, 'dig'], [7, 356, -0.6, 'dig'], [0, 366, 3, 'dig']], [[24, 318], [22, 338], [9, 344], [9.5, 350.5]], { n: 3, who: 'W' }],   // south fill, basket chain
  [-20, 366, [[-27, 364, 0.6, 'kneel'], [-20, 362, 0.1, 'dig'], [-14, 366, -0.8, 'dig'], [-21, 371, 2.9, 'dig']], null, { n: 0, who: 'W', o: [['baskets', -26.21, 365.16, 0.6, 1, 0.6, 1]] }],   // south fill, rammers
  [56, -425, [[49, -424, 2.6, 'hammer'], [56, -427, 3.1, 'hammer'], [63, -424, -2.6, 'hammer'], [57, -419, 2.9, 'kneel'], [68, -417, -2, 'idle']], [[92, -372], [80, -392], [70, -408]], { n: 2, who: 'W', o: [['block', 57.33, -420.36, 2.9, 1.3, 0.55, 0.9]] }],   // quarry: splitters (instead of [60,-470], roofed from stage 2)
  [-247, 342, [[-243, 338, -0.4, 'dig'], [-251, 336, 0.3, 'dig'], [-249.5, 343.5, 2.8, 'dig'], [-240, 346, -1.2, 'kneel']], [[-240, 290], [-232, 312], [-238, 330]], { n: 2, who: 'W', o: [['baskets', -241.3, 346.51, -1.2, 1, 0.6, 1]] }],   // west fill by the stoa (was the same place, one man in a column)
  [-60, 330, [[-66, 326, 0.5, 'dig'], [-60, 324, 0, 'dig'], [-54, 327, -0.7, 'dig']], [[-100, 280], [-84, 300], [-70, 316]], { n: 3, who: 'W' }],   // south slope: baskets from the hill to the fill
];
const s2 = [   // stage 2 + OUT.O1 O3 O4 O5 O7 O8
  [-222, -36, [[-219, -46, 1.4, 'hammer'], [-223, -39, 1.9, 'hammer'], [-218, -34, 1.1, 'kneel'], [-224, -29, 2.2, 'hammer'], [-229, -36, 1.57, 'idle']], [[-246, -70], [-236, -56], [-228, -47]], { n: 2, who: 'W', o: [['block', -216.75, -33.36, 1.1, 1.3, 0.55, 0.9]] }],   // block dressers, west wall; carriers from the west road
  [-222, 44, [[-219, 34, 1.3, 'hammer'], [-223, 40, 0.8, 'kneel'], [-218, 45, 1.9, 'hammer'], [-223, 51, 2.3, 'hammer']], [[-246, 80], [-236, 64], [-227, 56]], { n: 1, who: 'W', o: [['block', -222, 40.98, 0.8, 1.3, 0.55, 0.9]] }],   // block dressers, west wall south half
  [-126, -100, [[-141, -100.3, -1.57, 'pull'], [-138, -99.5, -1.57, 'pull'], [-135, -100.4, -1.57, 'pull'], [-132, -99.7, -1.57, 'pull'], [-129, -100.2, -1.57, 'pull'], [-126, -99.6, -1.57, 'pull'], [-121, -96, -1.57, 'kneel'], [-119, -104, -1.57, 'push']], null, { n: 0, who: 'W', o: [['sledstone', -120.8, -99.96, -3.14, 3, 1.5, 1.7]] }],   // a block on its sled dragged west along the north wall: 6 on the rope, one lays rollers, one levers behind
  [-28, -100, [[-34, -99, 0.4, 'hammer'], [-28, -102, 0.1, 'kneel'], [-22, -98, -0.5, 'hammer'], [-26, -94, 2.9, 'hammer'], [-16, -101, -1.57, 'idle']], [[10, -108], [-4, -104], [-12, -96]], { n: 2, who: 'W', o: [['block', -27.86, -100.61, 0.1, 1.3, 0.55, 0.9]] }],   // stone yard, north-east
  [-146, 100, [[-152, 98, 2.8, 'hammer'], [-146, 96, 3.1, 'kneel'], [-140, 99, -2.8, 'hammer'], [-149, 104, 2.6, 'hammer']], [[-176, 118], [-164, 108], [-157, 99]], { n: 1, who: 'W', o: [['block', -145.94, 94.6, 3.1, 1.3, 0.55, 0.9]] }],   // stone yard, south-west
  [-66, 100, [[-72, 98, 0.9, 'dig'], [-65, 97, -0.9, 'dig'], [-69, 104, 2.6, 'dig'], [-59, 102, -2, 'kneel']], [[-30, 124], [-44, 112], [-56, 106]], { n: 2, who: 'W', o: [['baskets', -60.27, 101.42, -2, 1, 0.6, 1]] }],   // filling the footing trench
  [34, -46, [[28, -48, 0.7, 'hammer'], [35, -51, 0, 'hammer'], [41, -46, -0.9, 'kneel'], [33, -41, 2.9, 'hammer']], [[90, -10], [64, -30], [46, -42]], { n: 1, who: 'W', o: [['block', 39.9, -45.13, -0.9, 1.3, 0.55, 0.9]] }],   // masons inside the women's court walls
  [34, 46, [[28, 45, 0.9, 'hammer'], [35, 42, 0, 'kneel'], [41, 47, -1.2, 'hammer'], [34, 51, 3, 'hammer']], null, { n: 0, who: 'W', o: [['block', 35, 43.4, 0, 1.3, 0.55, 0.9]] }],   // masons inside the women's court walls, south
];
const s3 = [   // stage 3 + OUT.O1-O8
  [202, -50, [[197, -52, 0.8, 'hammer'], [203, -50, -0.9, 'hammer'], [199, -45, 2.7, 'kneel'], [207, -57, -1.2, 'idle']], [[226, -74], [216, -62], [208, -47]], { n: 1, who: 'W', o: [['block', 199.6, -46.27, 2.7, 1.3, 0.55, 0.9]] }],   // post dressers, north-east
  [-70, -102, [[-77, -100, 0.7, 'hammer'], [-70, -103, 0.1, 'kneel'], [-64, -99, -0.8, 'hammer'], [-72, -97, 2.8, 'hammer']], [[-40, -106], [-50, -104], [-58, -97]], { n: 1, who: 'W', o: [['board', -69.86, -101.61, 0.1, 2.4, 0.4, 0.6]] }],   // lattice carpenters, north side
  [-176, -102, [[-189, -102.3, -1.57, 'pull'], [-186, -101.5, -1.57, 'pull'], [-183, -102.4, -1.57, 'pull'], [-180, -101.7, -1.57, 'pull'], [-177, -102.2, -1.57, 'pull'], [-174, -101.6, -1.57, 'pull'], [-168, -98, -1.57, 'kneel']], null, { n: 0, who: 'W', o: [['sledstone', -168.8, -101.96, -3.14, 3, 1.5, 1.7]] }],   // a step block of the chel dragged west
  [-98, 100, [[-104, 99, 2.8, 'hammer'], [-98, 97, -2.9, 'kneel'], [-92, 100, -2.7, 'hammer'], [-99, 104, 3.1, 'idle']], [[-60, 118], [-74, 110], [-86, 104]], { n: 2, who: 'W', o: [['slab', -98.33, 95.64, -2.9, 1.6, 0.3, 1.4]] }],   // step layers, south
  [22, 100, [[15, 99, 2.8, 'hammer'], [22, 97, 3.1, 'kneel'], [28, 100, -2.6, 'hammer'], [20, 104, 2.9, 'hammer']], [[60, 114], [46, 107], [34, 101]], { n: 1, who: 'W', o: [['block', 22.06, 95.6, 3.1, 1.3, 0.55, 0.9]] }],   // post dressers, south
  [-222, -30, [[-219, -40, 1.3, 'hammer'], [-223, -33, 1.8, 'hammer'], [-218, -28, 1.2, 'kneel'], [-224, -22, 2.1, 'hammer']], [[-246, -60], [-236, -48], [-228, -40]], { n: 1, who: 'W', o: [['block', -216.7, -27.49, 1.2, 1.3, 0.55, 0.9]] }],   // post dressers, west
  [-14, -78.5, [[-20, -78, 1.4, 'kneel'], [-14, -80, 0.1, 'hammer'], [-8, -78, -1.4, 'kneel']], null, { n: 0, who: 'W', o: [['slab', -18.62, -77.76, 1.4, 1.6, 0.3, 1.4], ['slab', -9.38, -77.76, -1.4, 1.6, 0.3, 1.4]] }],   // pavers on the chel, north
  [-80, 78.5, [[-86, 78, 1.4, 'kneel'], [-80, 80, 3, 'hammer'], [-74, 78, -1.4, 'kneel']], null, { n: 0, who: 'W', o: [['slab', -84.62, 78.24, 1.4, 1.6, 0.3, 1.4], ['slab', -75.38, 78.24, -1.4, 1.6, 0.3, 1.4]] }],   // pavers on the chel, south
  [-70, -4, [[-77, -8, 0.8, 'kneel'], [-70, -11, 0.2, 'hammer'], [-63, -7, -0.9, 'hammer'], [-71, -1, 2.9, 'kneel']], [[-20, -30], [-40, -22], [-56, -14]], { n: 1, who: 'W', o: [['slab', -76, -7.02, 0.8, 1.6, 0.3, 1.4], ['slab', -70.67, -2.36, 2.9, 1.6, 0.3, 1.4]] }],   // pavers of the Azarah
  [-140, 14, [[-147, 10, 0.9, 'kneel'], [-140, 7, 0, 'hammer'], [-133, 11, -1, 'kneel'], [-141, 18, 3, 'hammer']], null, { n: 0, who: 'W', o: [['slab', -145.9, 10.87, 0.9, 1.6, 0.3, 1.4], ['slab', -134.18, 11.76, -1, 1.6, 0.3, 1.4]] }],   // pavers of the Azarah, west
];
const s4 = [   // stage 4 + all OUT
  [-118, -79, [[-124, -79, 1.3, 'hammer'], [-118, -80.5, 0.2, 'kneel'], [-112, -78.5, -1.3, 'hammer']], null, { n: 0, who: 'W', o: [['metal', -117.72, -79.13, 0.2, 1.1, 0.5, 0.8]] }],   // hinge smiths on the chel, north
  [-12, -79, [[-18, -79, 1.3, 'hammer'], [-12, -80.5, 0.1, 'kneel'], [-6, -78.5, -1.4, 'hammer']], null, { n: 0, who: 'W', o: [['block', -11.86, -79.11, 0.1, 1.3, 0.55, 0.9]] }],   // socket cutters on the chel, north-east
  [-60, -102, [[-66, -100, 0.8, 'hammer'], [-60, -103, 0.1, 'hammer'], [-54, -99, -0.9, 'kneel'], [-61, -96.5, 3, 'idle']], [[-20, -107], [-34, -106], [-47, -101]], { n: 2, who: 'W', o: [['board', -55.1, -98.13, -0.9, 2.4, 0.4, 0.6]] }],   // gate carpenters (planks to wings)
  [-126, -102, [[-141, -102.3, -1.57, 'pull'], [-138, -101.5, -1.57, 'pull'], [-135, -102.4, -1.57, 'pull'], [-132, -101.7, -1.57, 'pull'], [-129, -102.2, -1.57, 'pull'], [-126, -101.6, -1.57, 'pull'], [-120, -97.5, -1.57, 'kneel']], null, { n: 0, who: 'W', o: [['sledbeam', -119.8, -101.96, -3.14, 5, 1.5, 1.7]] }],   // a lintel dragged to the Moked gate
  [-86, 78.5, [[-92, 78.5, 1.3, 'hammer'], [-86, 80, 3, 'kneel'], [-80, 78, -1.3, 'hammer']], null, { n: 0, who: 'W', o: [['metal', -85.8, 78.61, 3, 1.1, 0.5, 0.8]] }],   // hinge smiths on the chel, south
  [-138, 79, [[-142, 79, 1.3, 'hammer'], [-136, 78, -1.3, 'kneel']], null, { n: 0, who: 'W', o: [['block', -137.35, 78.37, -1.3, 1.3, 0.55, 0.9]] }],   // socket cutters on the chel, south-west
  [-76, 101, [[-82, 100, 0.9, 'hammer'], [-76, 103.5, 0.1, 'kneel'], [-70, 100, -0.9, 'hammer'], [-77, 96.5, 3, 'hammer']], [[-46, 120], [-56, 110], [-64, 103]], { n: 1, who: 'W', o: [['board', -75.86, 104.89, 0.1, 2.4, 0.4, 0.6]] }],   // gate carpenters, south
  [153, -50, [[153, -57, 0.1, 'hammer'], [154, -50, 0.2, 'kneel'], [153, -43, 3, 'hammer']], null, { n: 0, who: 'W', o: [['metal', 154.28, -48.63, 0.2, 1.1, 0.5, 0.8]] }],   // smiths at the east gate, on the chel
  [32, 20, [[24, 20.3, -1.57, 'pull'], [27, 19.5, -1.57, 'pull'], [30, 20.4, -1.57, 'pull'], [33, 19.7, -1.57, 'pull'], [36, 20.2, -1.57, 'pull'], [42, 15, -1.57, 'kneel']], null, { n: 0, who: 'W', o: [['sledstone', 41.2, 20.01, -3.14, 3, 1.5, 1.7]] }],   // Nikanor: a threshold stone dragged west
  [-66, -4, [[-73, -8, 0.8, 'kneel'], [-66, -11, 0.2, 'hammer'], [-59, -7, -0.9, 'hammer'], [-67, -1, 2.9, 'kneel']], [[-20, -30], [-36, -22], [-52, -14]], { n: 1, who: 'W', o: [['slab', -72, -7.02, 0.8, 1.6, 0.3, 1.4], ['slab', -66.67, -2.36, 2.9, 1.6, 0.3, 1.4]] }],   // pavers of the Azarah
  [-20, 30, [[-26, 27, 0.8, 'hammer'], [-20, 24, 0.1, 'kneel'], [-14, 29, -1.2, 'hammer'], [-21, 35, 2.9, 'idle']], null, { n: 0, who: 'W', o: [['board', -19.86, 25.39, 0.1, 2.4, 0.4, 0.6]] }],   // bolt makers inside the water gate
  WC.C5, WC.C6,
];
const s5 = [   // stage 5 + all OUT
  [105, -10, [[99, -12, 0.9, 'hammer'], [105, -17, 3.1, 'kneel'], [111, -11, -1, 'hammer'], [104, -6, 2.9, 'hammer']], [[150, 0], [130, 0], [118, -4]], { n: 2, who: 'W', o: [['board', 105.06, -18.4, 3.1, 2.4, 0.4, 0.6]] }],   // beam sawyers by the east gate
  [32, 2, [[26, 0, 0.9, 'hammer'], [32, -4, 0.1, 'kneel'], [38, 1, -1.1, 'hammer'], [31, 7, 2.9, 'hammer']], null, { n: 0, who: 'W', o: [['block', 32.14, -2.61, 0.1, 1.3, 0.55, 0.9]] }],   // masons under Nikanor (the first round steps)
  [50, 6, [[45, 3, 0.8, 'hammer'], [52, 1, -0.5, 'kneel'], [54, 8, -2, 'hammer'], [46, 10, 2.4, 'hammer']], null, { n: 0, who: 'W', o: [['block', 51.33, 2.23, -0.5, 1.3, 0.55, 0.9]] }],   // lamp-stand masons
  [80, -40, [[80, -49, 0, 'pull'], [80.6, -46, 0, 'pull'], [79.5, -43, 0, 'pull'], [80.4, -40, 0, 'pull'], [79.7, -37, 0, 'pull']], null, { n: 0, who: 'W' }],   // joist hoisters, north gallery (load at the wall)
  [66, 44, [[66, 49, 3.14, 'pull'], [66.6, 46, 3.14, 'pull'], [65.5, 43, 3.14, 'pull'], [66.4, 40, 3.14, 'pull'], [65.7, 37, 3.14, 'pull']], null, { n: 0, who: 'W' }],   // joist hoisters, south gallery
  WC.C1, WC.C2, WC.C3, WC.C4,
];
const s6 = [   // stage 6 + all OUT
  [37, 22, [[33, 21.5, 0.8, 'hammer'], [37, 24.5, 2.9, 'kneel'], [42, 23.5, -2.4, 'hammer'], [46, 20, -1.2, 'idle']], null, { n: 0, who: 'W', o: [['block', 37.33, 23.14, 2.9, 1.3, 0.55, 0.9]] }],   // step-stone masons
  [80, -14, [[76, -17, 0.8, 'kneel'], [82, -18, -0.4, 'hammer'], [85, -12, -1.9, 'kneel'], [78, -10, 2.6, 'idle']], null, { n: 0, who: 'W', o: [['metal', 77, -16.02, 0.8, 1.1, 0.5, 0.8], ['metal', 83.68, -12.45, -1.9, 1.1, 0.5, 0.8]] }],   // bronze polishers round the second door
  [112, -2, [[104, -4, -1.57, 'pull'], [107, -3.2, -1.57, 'pull'], [110, -4.2, -1.57, 'pull'], [113, -3.4, -1.57, 'pull'], [116, -4.1, -1.57, 'pull']], null, { n: 0, who: 'W', o: [['sledstone', 121.2, -3.79, -3.14, 3, 1.5, 1.7]] }],   // a step stone dragged in from the east gate
  [-20, -34, [[-26, -36, 0.9, 'hammer'], [-20, -39, 0.1, 'kneel'], [-14, -35, -1.1, 'hammer'], [-20, -30, 3, 'hammer']], null, { n: 0, who: 'W', o: [['slab', -19.86, -37.61, 0.1, 1.6, 0.3, 1.4]] }],   // pavers inside the gate, north
  [-20, 34, [[-26, 32, 0.9, 'hammer'], [-20, 29, 0.1, 'kneel'], [-14, 33, -1.1, 'hammer'], [-20, 38, 3, 'hammer']], [[-60, 10], [-46, 20], [-32, 30]], { n: 1, who: 'W', o: [['slab', -19.86, 30.39, 0.1, 1.6, 0.3, 1.4]] }],   // pavers inside the gate, south
  [-37, -17, [[-36.6, -15.5, 0, 'pull'], [-37.4, -12.5, 0, 'pull'], [-36.7, -9.5, 0, 'pull'], [-37.3, -6.5, 0, 'pull'], [-34.3, -17.6, -1.57, 'kneel']], null, { n: 0, who: 'W', o: [['sledstone', -37, -20.8, 1.57, 3, 1.5, 1.7]] }],   // a paving slab on rollers: four on the rope, one lays the rollers
  [-7, 55, [[-6.6, 59.6, -3.06, 'idle'], [-7, 50.4, 0.08, 'idle'], [-5.4, 54.6, -1.49, 'kneel']], null, { n: 0, who: 'W', o: [['cord', -6.8, 54.98, 1.66, 8, 0.05, 0.05]] }],   // surveyors: a cord between two, one marks the line
  [-4, -53, [[-3.6, -55.2, -0.18, 'dig'], [-5.5, -51.1, 2.47, 'dig'], [-2.1, -52.2, -1.97, 'idle']], null, { n: 0, who: 'W', only: 1, o: [['trough', -4, -53, 2.99, 2.2, 0.6, 1.2]] }],   // lime mixers: two stir, one pours the water
  [-118, 58, [[-118.4, 60.4, 2.98, 'kneel'], [-115.5, 57.4, -1.34, 'kneel'], [-118.1, 55.7, 0.04, 'dig'], [-120.7, 57.6, 1.42, 'idle']], null, { n: 0, who: 'W', only: 1, o: [['slab', -118, 58, -0.15, 1.8, 0.35, 1.8]] }],   // pavers of the Azarah: two set a slab, one rams it down
  [17, -26, [[12.4, -25.6, 1.65, 'idle'], [21.6, -26, -1.49, 'idle'], [17.4, -24.4, -3.06, 'kneel']], null, { n: 0, who: 'W', o: [['cord', 17.02, -25.8, 0.09, 8, 0.05, 0.05]] }],   // surveyors: a cord between two, one marks the line (2)
  [122, 4, [[121.8, 1.7, 0.09, 'idle'], [121, 6.3, 2.73, 'idle'], [124.1, 4.3, -1.71, 'kneel']], null, { n: 0, who: 'W', o: [['jar', 122, 4, -3.05, 0.9, 1.4, 0.9]] }],   // masons rest a moment with the water jar, one goes on polishing
  [-34, 55, [[-34.5, 57.1, 2.91, 'dig'], [-32.3, 53.2, -0.76, 'dig'], [-35.8, 54, 1.06, 'idle']], null, { n: 0, who: 'W', only: 1, o: [['trough', -34, 55, -0.24, 2.2, 0.6, 1.2]] }],   // lime mixers: two stir, one pours the water (2)
  [-46, -59, [[-46.8, -56.7, 2.81, 'kneel'], [-43.4, -59.2, -1.49, 'kneel'], [-45.8, -61.2, -0.09, 'dig'], [-48.6, -59.8, 1.27, 'idle']], null, { n: 0, who: 'W', only: 1, o: [['slab', -46, -59, -0.3, 1.8, 0.35, 1.8]] }],   // pavers of the Azarah: two set a slab, one rams it down (2)
  [-118, 4, [[-118.8, 6.3, 2.81, 'kneel'], [-115.4, 3.8, -1.49, 'kneel'], [-117.8, 1.8, -0.09, 'dig'], [-120.6, 3.2, 1.27, 'idle']], null, { n: 0, who: 'W', only: 1, o: [['slab', -118, 4, -0.3, 1.8, 0.35, 1.8]] }],   // pavers of the Azarah: two set a slab, one rams it down (3)
  [52, -56, [[53.5, -56.5, 1.65, 'pull'], [56.5, -56, 1.65, 'pull'], [59.5, -56.9, 1.65, 'pull'], [62.5, -56.5, 1.65, 'pull'], [51.2, -58.6, 0.08, 'kneel']], null, { n: 0, who: 'W', o: [['sledstone', 48.21, -55.71, -3.07, 3, 1.5, 1.7]] }],   // a paving slab on rollers: four on the rope, one lays the rollers (2)
  ...Object.values(WC),
];
const s7 = [   // stage 7 + all OUT
  [-172, 48, [[-179, 46, 0.8, 'hammer'], [-172, 43, 0.1, 'kneel'], [-165, 47, -1, 'hammer'], [-174, 53, 2.6, 'hammer'], [-160, 53, -2, 'idle']], [[-182, 12], [-178, 28], [-166, 38]], { n: 1, who: 'W', o: [['block', -171.86, 44.39, 0.1, 1.3, 0.55, 0.9]] }],   // masons of the south-west wall
  [-90, 41, [[-96, 41, 0.8, 'hammer'], [-90, 38, 0, 'kneel'], [-84, 42, -0.9, 'hammer'], [-90, 46, 3, 'hammer']], null, { n: 0, who: 'W', o: [['block', -90, 39.4, 0, 1.3, 0.55, 0.9]] }],   // masons before the Gazit
  [-38, 46, [[-45, 45, 0.8, 'hammer'], [-38, 42, 0, 'hammer'], [-31, 46, -1, 'kneel'], [-39, 51, 3, 'hammer']], [[-13, 24], [-20, 34], [-27, 41]], { n: 2, who: 'W', o: [['board', -32.18, 46.76, -1, 2.4, 0.4, 0.6]] }],   // roof carpenters (cedar beams)
  [-160, -48, [[-172, -51, 2.7, 'hammer'], [-164, -49, 3.1, 'kneel'], [-156, -51, 3, 'hammer'], [-148, -48, -2.7, 'hammer']], null, { n: 0, who: 'W', o: [['block', -163.94, -50.4, 3.1, 1.3, 0.55, 0.9]] }],   // masons before the Moked
  [-72, -49, [[-81, -50, 2.8, 'hammer'], [-73, -48, 3.1, 'kneel'], [-65, -50, -2.8, 'hammer'], [-75, -43, 2.9, 'idle']], [[-122, -20], [-106, -30], [-90, -43]], { n: 2, who: 'K', o: [['basin', -72.94, -49.4, 3.1, 1.2, 0.7, 1.2]] }],   // masons before the salt, parvah and rinsing rooms
  [-38, -53, [[-48, -52.8, 3.14, 'kneel'], [-41, -53.2, 3, 'kneel'], [-34, -52.8, 3.2, 'kneel'], [-27, -53.1, 3.14, 'kneel']], null, { n: 0, who: 'K' }],   // polishers at the marble tables
  [-130, 0, [[-137, -4, 0.9, 'kneel'], [-130, -7, 0.1, 'hammer'], [-123, -3, -1, 'kneel'], [-131, 3, 3, 'hammer']], null, { n: 0, who: 'W', o: [['slab', -135.9, -3.13, 0.9, 1.6, 0.3, 1.4], ['slab', -124.18, -2.24, -1, 1.6, 0.3, 1.4]] }],   // pavers of the west court
  [0, 0, [], [[-139, 54], [-126, 34], [-112, 32], [-100, 30], [-78, 30], [-62, 24]], { n: 3, who: 'W' }],   // water carriers from the Golah well
  [-18, -20, [[-22, -26, 0.8, 'hammer'], [-16, -24, -0.8, 'kneel'], [-15, -17, -2.2, 'hammer'], [-22, -16, 2.2, 'idle']], null, { n: 0, who: 'W', o: [['block', -17, -23.02, -0.8, 1.3, 0.55, 0.9]] }],   // duchan masons
  [-118, 58, [[-120.2, 57.7, 1.44, 'dig'], [-116.1, 59.5, -2.24, 'kneel'], [-117.2, 56.1, -0.4, 'idle']], null, { n: 0, who: 'W', only: 1, o: [['trough', -118, 58, -1.72, 2.2, 0.6, 1.2]] }],   // plasterers fill their boards at the trough
  [122, 1, [[122.4, 3.4, -2.98, 'kneel'], [122.9, -1.5, -0.35, 'kneel'], [119.7, 0.8, 1.48, 'idle']], null, { n: 0, who: 'W', o: [['frame', 122, 1, 0.17, 2.6, 0.25, 1.5]] }],   // door carpenters: two fit a frame on the ground, one brings pegs
  [-16, 58, [[-15.3, 62.5, -2.98, 'idle'], [-16.3, 53.4, 0.16, 'idle'], [-14.5, 57.5, -1.41, 'kneel']], null, { n: 0, who: 'W', o: [['cord', -15.8, 57.97, 1.72, 8, 0.05, 0.05]] }],   // surveyors: a cord between two, one marks the line
  [65, 20, [[64.1, 18.7, -2.82, 'pull'], [64, 15.6, -2.82, 'pull'], [62.4, 13, -2.82, 'pull'], [62, 9.9, -2.82, 'pull'], [60.4, 7.3, -2.82, 'pull'], [62.6, 21.4, 1.89, 'kneel']], null, { n: 0, who: 'W', o: [['beam', 67.06, 26.27, -1.25, 8.4, 1, 1]] }],   // a cedar beam on rollers: five on the rope, one lays the rollers
  [-40, 28, [[-39.8, 25.8, -0.09, 'dig'], [-41.4, 30, 2.53, 'kneel'], [-38, 28.7, -1.91, 'idle']], null, { n: 0, who: 'W', only: 1, o: [['trough', -40, 28, 3.05, 2.2, 0.6, 1.2]] }],   // plasterers fill their boards at the trough (2)
  [-184, -56, [[-183.8, -58.4, -0.08, 'kneel'], [-185.5, -53.8, 2.54, 'kneel'], [-181.9, -55.2, -1.93, 'idle']], null, { n: 0, who: 'W', o: [['frame', -184, -56, 3.06, 2.6, 0.25, 1.5]] }],   // door carpenters: two fit a frame on the ground, one brings pegs (2)
  [-142, 4, [[-142.7, 8.5, 2.98, 'idle'], [-140.9, -0.5, -0.16, 'idle'], [-140.4, 4, -1.73, 'kneel']], null, { n: 0, who: 'W', o: [['cord', -141.8, 4.03, 1.42, 8, 0.05, 0.05]] }],   // surveyors: a cord between two, one marks the line (2)
  [-19, -5, [[-19.6, -2.7, 2.89, 'kneel'], [-16.4, -5.4, -1.42, 'kneel'], [-19, -7.3, 0, 'dig'], [-21.6, -5.6, 1.34, 'idle']], null, { n: 0, who: 'W', only: 1, o: [['slab', -19, -5, -0.23, 1.8, 0.35, 1.8]] }],   // pavers of the Azarah: two set a slab, one rams it down
  [-100, 49, [[-100.6, 51.3, 2.89, 'kneel'], [-97.4, 48.6, -1.42, 'kneel'], [-100, 46.7, 0, 'dig'], [-102.6, 48.4, 1.34, 'idle']], null, { n: 0, who: 'W', only: 1, o: [['slab', -100, 49, -0.23, 1.8, 0.35, 1.8]] }],   // pavers of the Azarah: two set a slab, one rams it down (2)
  [-139, -53, [[-139.4, -50.6, 2.98, 'kneel'], [-136.5, -53.6, -1.34, 'kneel'], [-139.1, -55.3, 0.04, 'dig'], [-141.7, -53.4, 1.42, 'idle']], null, { n: 0, who: 'W', only: 1, o: [['slab', -139, -53, -0.15, 1.8, 0.35, 1.8]] }],   // pavers of the Azarah: two set a slab, one rams it down (3)
  ...Object.values(WC),
];
const s8 = [   // stages 8, 9, 10, 11 + all OUT
  [-78, -14, [[-83, -17, 0.9, 'kneel'], [-77, -19, -0.2, 'kneel'], [-73, -13, -1.6, 'idle'], [-80, -9, 2.8, 'kneel']], null, { n: 0, who: 'K', o: [['stoneheap', -81.9, -16.13, 0.9, 1.5, 0.7, 1.3], ['stoneheap', -77.28, -17.63, -0.2, 1.5, 0.7, 1.3], ['stoneheap', -79.53, -10.32, 2.8, 1.5, 0.7, 1.3]] }],   // choosing whole stones (a nail drawn over each)
  [-73, 10, [[-78, 9, 1.2, 'dig'], [-72, 5, 0, 'dig'], [-67, 10, -1.5, 'dig'], [-73, 15, 3, 'kneel']], [[-136.4, 50], [-130, 34], [-110, 24], [-85, 16]], { n: 2, who: 'K', o: [['pail', -72.8, 13.61, 3, 0.7, 0.7, 0.7]] }],   // lime basin; water from the Golah
  [-102, -42, [[-109, -44, 0.8, 'hammer'], [-102, -47, 0.1, 'hammer'], [-95, -43, -0.9, 'kneel'], [-103, -38, 3, 'hammer']], null, { n: 0, who: 'K', o: [['block', -96.1, -42.13, -0.9, 1.3, 0.55, 0.9]] }],   // kohanim-masons, House foundation north
  [-104, 44, [[-111, 43, 0.9, 'hammer'], [-104, 40, 0, 'kneel'], [-97, 44, -1, 'hammer'], [-105, 49, 3, 'hammer']], null, { n: 0, who: 'K', o: [['block', -104, 41.4, 0, 1.3, 0.55, 0.9]] }],   // kohanim-masons, House foundation south
  [-150, -2, [[-160, -2, -1.57, 'pull'], [-157, -1.3, -1.57, 'pull'], [-154, -2.4, -1.57, 'pull'], [-151, -1.5, -1.57, 'pull'], [-148, -2.2, -1.57, 'pull'], [-145, -1.4, -1.57, 'pull']], null, { n: 0, who: 'K', o: [['sledstone', -139.8, -1.81, -3.14, 3, 1.5, 1.7]] }],   // a foundation block dragged west
  [-150, 30, [[-157, 28, 0.9, 'hammer'], [-150, 25, 0, 'kneel'], [-143, 29, -1, 'hammer'], [-151, 34, 3, 'hammer']], null, { n: 0, who: 'K', o: [['block', -150, 26.4, 0, 1.3, 0.55, 0.9]] }],   // kohanim-masons, House west
  [0, 0, [], [[34, 0], [24, 0], [10, 0], [-4, 0], [-12.5, 0], [-16.5, -6], [-17, -20]], { n: 3, who: 'K' }],   // whole stones carried up through Nikanor
  [-17, 50, [[-21, 48, 0.9, 'hammer'], [-15, 47, -0.7, 'kneel'], [-13, 53, -2.2, 'hammer'], [-20, 54, 2.4, 'hammer']], null, { n: 0, who: 'W', o: [['board', -15.9, 48.07, -0.7, 2.4, 0.4, 0.6]] }],   // carpenters of the altar frame
  [-38, -53, [[-48, -52.8, 3.14, 'kneel'], [-41, -53.2, 3, 'kneel'], [-34, -52.8, 3.2, 'kneel'], [-27, -53.1, 3.14, 'kneel']], null, { n: 0, who: 'K' }],   // polishers at the marble tables
  [-16, -44, [[-20, -46, 0.9, 'idle'], [-15, -47.5, -0.4, 'idle'], [-13.5, -42, -2.2, 'kneel']], null, { n: 0, who: 'I', o: [['plan', -14.63, -42.82, -2.2, 1.4, 0.05, 1.1]] }],   // the elders with the plan and the measuring reed
  [-4, 61, [[-1.8, 61, -1.57, 'dig'], [-6.1, 59.8, 1.05, 'dig'], [-4.5, 63, 2.9, 'idle']], null, { n: 0, who: 'K', only: 1, o: [['trough', -4, 61, 1.57, 2.2, 0.6, 1.2]] }],   // lime stirred in a wooden trough
  [-58, 55, [[-55.7, 55.2, -1.66, 'dig'], [-60.1, 53.6, 0.98, 'kneel'], [-58.7, 57.1, 2.82, 'idle']], null, { n: 0, who: 'K', only: 1, o: [['sandheap', -58, 55, 1.48, 1.7, 0.6, 1.7]] }],   // sieving sand for the lime: one shakes, one shovels, one carries off
  [-16, -59, [[-16.7, -56.8, 2.83, 'kneel'], [-14.2, -60.7, -0.81, 'kneel'], [-17.8, -60.1, 1.02, 'dig']], null, { n: 0, who: 'K', only: 1, o: [['slab', -16, -59, -0.31, 1.8, 0.35, 1.8]] }],   // pavers: two set a slab, one rams it down with wood
  [119, -2, [[121.5, -2.4, -1.41, 'kneel'], [116.4, -2.9, 1.24, 'kneel'], [118.8, 0.3, 3.05, 'idle']], null, { n: 0, who: 'K', o: [['frame', 119, -2, 1.73, 2.4, 0.5, 1.4]] }],   // wooden forms pegged together, no iron
  [-7, 40, [[-6.6, 44.6, -3.06, 'idle'], [-7, 35.4, 0.08, 'idle'], [-5.4, 39.6, -1.49, 'kneel']], null, { n: 0, who: 'K', o: [['cord', -6.8, 39.98, 1.66, 8, 0.05, 0.05]] }],   // measure: a cord between two, one marks the line
  [-73, -53, [[-73, -50.7, 3.14, 'dig'], [-71.8, -55.2, -0.5, 'kneel'], [-75.1, -53.5, 1.34, 'idle']], null, { n: 0, who: 'K', only: 1, o: [['sandheap', -73, -53, 0, 1.7, 0.6, 1.7]] }],   // sieving sand for the lime: one shakes, one shovels, one carries off (2)
  [65, 1, [[64.5, -1.2, 0.22, 'kneel'], [64.4, 3.4, 2.9, 'kneel'], [67.2, 1, -1.57, 'dig']], null, { n: 0, who: 'K', only: 1, o: [['slab', 65, 1, -2.89, 1.8, 0.35, 1.8]] }],   // pavers: two set a slab, one rams it down with wood (2)
  [-124, 58, [[-128.4, 56.6, 1.25, 'idle'], [-119.8, 59.8, -1.89, 'idle'], [-124.2, 59.6, 2.82, 'kneel']], null, { n: 0, who: 'K', o: [['cord', -124.06, 58.19, -0.32, 8, 0.05, 0.05]] }],   // measure: a cord between two, one marks the line (2)
  [11, -23, [[10.5, -25.1, 0.23, 'dig'], [10.3, -20.7, 2.85, 'dig'], [13.1, -23, -1.57, 'idle']], null, { n: 0, who: 'K', only: 1, o: [['trough', 11, -23, -2.92, 2.2, 0.6, 1.2]] }],   // lime stirred in a wooden trough (2)
  [92, 43, [[91.4, 40.6, 0.24, 'kneel'], [91.3, 45.6, 2.88, 'kneel'], [94.3, 43.1, -1.61, 'idle']], null, { n: 0, who: 'K', o: [['frame', 92, 43, -2.91, 2.4, 0.5, 1.4]] }],   // wooden forms pegged together, no iron (2)
  ...Object.values(WC),
];
const s12 = [   // stage 12 + all OUT
  [-102, -42, [[-109, -44, 0.8, 'hammer'], [-102, -47, 0.1, 'hammer'], [-95, -43, -0.9, 'kneel'], [-103, -38, 3, 'hammer']], null, { n: 0, who: 'K', o: [['block', -96.1, -42.13, -0.9, 1.3, 0.55, 0.9]] }],   // kohanim-masons, House foundation north
  [-150, -2, [[-160, -2, -1.57, 'pull'], [-157, -1.3, -1.57, 'pull'], [-154, -2.4, -1.57, 'pull'], [-151, -1.5, -1.57, 'pull'], [-148, -2.2, -1.57, 'pull'], [-145, -1.4, -1.57, 'pull']], null, { n: 0, who: 'K', o: [['sledstone', -139.8, -1.81, -3.14, 3, 1.5, 1.7]] }],   // a foundation block dragged west
  [-150, 30, [[-157, 28, 0.9, 'hammer'], [-150, 25, 0, 'kneel'], [-143, 29, -1, 'hammer'], [-151, 34, 3, 'hammer']], null, { n: 0, who: 'K', o: [['block', -150, 26.4, 0, 1.3, 0.55, 0.9]] }],   // kohanim-masons, House west
  [-90, 51, [[-96, 50, 0.9, 'hammer'], [-90, 47, 0, 'kneel'], [-84, 51, -1, 'hammer'], [-91, 55, 3, 'hammer']], null, { n: 0, who: 'W', o: [['metal', -90, 48.4, 0, 1.1, 0.5, 0.8]] }],   // bronze workers of the laver (before the Gazit)
  [0, 0, [], [[-139, 54], [-122, 42], [-106, 34], [-86, 31], [-76, 27]], { n: 3, who: 'W' }],   // water carriers Golah to laver
  [-17, 50, [[-21, 48, 0.9, 'hammer'], [-15, 47, -0.7, 'kneel'], [-13, 53, -2.2, 'hammer'], [-20, 54, 2.4, 'hammer']], null, { n: 0, who: 'W', o: [['board', -15.9, 48.07, -0.7, 2.4, 0.4, 0.6]] }],   // wheelwrights (the muchni)
  [-38, -22, [[-49, -21.6, 0, 'kneel'], [-42, -21.8, 0, 'kneel'], [-34, -21.6, 0, 'kneel'], [-26, -21.9, 0, 'kneel']], null, { n: 0, who: 'K', o: [['pail', -49, -20.2, 0, 0.7, 0.7, 0.7], ['pail', -42, -20.4, 0, 0.7, 0.7, 0.7], ['pail', -34, -20.2, 0, 0.7, 0.7, 0.7], ['pail', -26, -20.5, 0, 0.7, 0.7, 0.7]] }],   // kohanim whitening the altar with a cloth, no iron (Middot 3:4)
  [-20, -4, [[-19.7, -12, -1.57, 'kneel'], [-19.5, -4, -1.57, 'kneel'], [-19.8, 5, -1.57, 'kneel']], [[-13, 20], [-13, 4], [-13, -14]], { n: 1, who: 'K', o: [['pail', -21.1, -12, -1.57, 0.7, 0.7, 0.7], ['pail', -20.9, -4, -1.57, 0.7, 0.7, 0.7], ['pail', -21.2, 5, -1.57, 0.7, 0.7, 0.7]] }],   // the same, east face; lime pails
  [-38, -53, [[-48, -52.8, 3.14, 'kneel'], [-41, -53.2, 3, 'kneel'], [-34, -52.8, 3.2, 'kneel'], [-27, -53.1, 3.14, 'kneel']], null, { n: 0, who: 'K' }],   // polishers at the marble tables
  [-43, 55, [[-42.8, 52.4, -0.08, 'kneel'], [-44.6, 57.4, 2.55, 'kneel'], [-40.8, 55.8, -1.92, 'kneel']], null, { n: 0, who: 'K', o: [['pail', -43, 55, 3.06, 0.7, 0.7, 0.7]] }],   // kohanim wash the paving on their knees, a pail between them
  [122, 1, [[122.4, 3.3, -2.97, 'kneel'], [122.8, -1.4, -0.32, 'kneel'], [119.8, 0.8, 1.48, 'idle']], null, { n: 0, who: 'W', o: [['basin', 122, 1, 0.18, 1.9, 0.9, 1.9]] }],   // bronze polishers: sand and cloth on a basin turned over
  [-124, 52, [[-125, 57.9, 2.98, 'dig'], [-122.7, 46.1, -0.16, 'dig'], [-122.6, 52.2, -1.73, 'idle']], null, { n: 0, who: 'W', only: 1, o: [['rope', -123.9, 52.02, 1.4, 10, 0.12, 0.12]] }],   // rope makers twist the laver's rope: one at each end, one in the middle
  [65, 1, [[64.5, -1.2, 0.22, 'kneel'], [64.4, 3.4, 2.9, 'kneel'], [67.2, 1, -1.57, 'dig']], null, { n: 0, who: 'K', only: 1, o: [['slab', 65, 1, -2.89, 1.8, 0.35, 1.8]] }],   // pavers: two set a slab, one rams it down with wood
  [-64, -8, [[-66.4, -8.4, 1.41, 'dig'], [-63.4, -5.5, -2.91, 'dig'], [-61.7, -8.1, -1.53, 'idle'], [-63.6, -10.7, -0.15, 'idle']], null, { n: 0, who: 'K', only: 1, o: [['lavermodel', -64, -8, -1.72, 1.7, 2.2, 1.7]] }],   // kohanim practise washing hand and foot together at a wooden model
  [-4, -23, [[-6.3, -23.4, 1.4, 'kneel'], [-2, -21.5, -2.21, 'kneel'], [-3.2, -25, -0.38, 'idle']], null, { n: 0, who: 'W', o: [['basin', -4, -23, -1.71, 1.9, 0.9, 1.9]] }],   // bronze polishers: sand and cloth on a basin turned over (2)
  [-22, 31, [[-19.4, 31.2, -1.65, 'kneel'], [-24.4, 29.4, 0.98, 'kneel'], [-22.8, 33.2, 2.79, 'kneel']], null, { n: 0, who: 'K', o: [['pail', -22, 31, 1.49, 0.7, 0.7, 0.7]] }],   // kohanim wash the paving on their knees, a pail between them (2)
  [71, 13, [[71.2, 15.3, -3.05, 'kneel'], [72, 10.7, -0.41, 'kneel'], [68.9, 12.7, 1.43, 'dig']], null, { n: 0, who: 'K', only: 1, o: [['slab', 71, 13, 0.09, 1.8, 0.35, 1.8]] }],   // pavers: two set a slab, one rams it down with wood (2)
  [-48, -63, [[-47.8, -65.6, -0.08, 'kneel'], [-49.6, -60.6, 2.55, 'kneel'], [-45.8, -62.2, -1.92, 'kneel']], null, { n: 0, who: 'K', o: [['pail', -48, -63, 3.06, 0.7, 0.7, 0.7]] }],   // kohanim wash the paving on their knees, a pail between them (3)
  [-73, 52, [[-70.7, 52, -1.57, 'kneel'], [-75.2, 50.8, 1.07, 'kneel'], [-73.5, 54.1, 2.91, 'dig']], null, { n: 0, who: 'K', only: 1, o: [['slab', -73, 52, 1.57, 1.8, 0.35, 1.8]] }],   // pavers: two set a slab, one rams it down with wood (3)
  ...Object.values(WC),
];
const s13 = [   // stage 13 + all OUT
  [-37, -36, [[-44, -38, 0.9, 'hammer'], [-37, -41, 0.1, 'hammer'], [-30, -37, -1, 'kneel'], [-38, -31, 3, 'hammer']], null, { n: 0, who: 'W', o: [['block', -31.18, -36.24, -1, 1.3, 0.55, 0.9]] }],   // marble dressers, north yard
  [-17, 50, [[-24, 49, 0.9, 'hammer'], [-17, 46, 0, 'kneel'], [-13, 51, -1.6, 'hammer'], [-20, 55, 2.8, 'hammer']], null, { n: 0, who: 'W', o: [['board', -17, 47.4, 0, 2.4, 0.4, 0.6]] }],   // beam carpenters (the five oak beams, Middot 3:7)
  [-16, 30, [[-19, 24, 0.6, 'kneel'], [-13.5, 22, -0.6, 'hammer'], [-13, 30, -1.8, 'kneel']], null, { n: 0, who: 'W', o: [['metal', -18.21, 25.16, 0.6, 1.1, 0.5, 0.8], ['metal', -14.36, 29.68, -1.8, 1.1, 0.5, 0.8]] }],   // gold chain makers
  [-124, -53, [[-136, -52.6, 1.57, 'pull'], [-133, -53.4, 1.57, 'pull'], [-130, -52.5, 1.57, 'pull'], [-127, -53.3, 1.57, 'pull'], [-124, -52.7, 1.57, 'pull'], [-121, -53.4, 1.57, 'pull']], null, { n: 0, who: 'W', o: [['beam', -143.9, -53, 0, 8.4, 1, 1]] }],   // a cedar beam dragged east from the Moked side
  [-130, -18, [[-137, -20, 0.9, 'hammer'], [-130, -23, 0.1, 'hammer'], [-123, -19, -1, 'kneel'], [-131, -14, 3, 'hammer']], null, { n: 0, who: 'K', o: [['block', -124.18, -18.24, -1, 1.3, 0.55, 0.9]] }],   // kohanim-masons, Heichal walls north
  [-130, 20, [[-137, 18, 0.9, 'hammer'], [-130, 15, 0.1, 'kneel'], [-123, 19, -1, 'hammer'], [-131, 24, 3, 'hammer']], null, { n: 0, who: 'K', o: [['block', -129.86, 16.39, 0.1, 1.3, 0.55, 0.9]] }],   // kohanim-masons, Heichal walls south
  [0, 0, [], [[-139, 54], [-126, 53.5], [-104, 53.5], [-70, 53.5], [-52, 52], [-34, 50]], { n: 3, who: 'W' }],   // water and lime from the Golah to the south yard
  [-38, -53, [[-48, -52.8, 3.14, 'kneel'], [-41, -53.2, 3, 'kneel'], [-34, -52.8, 3.2, 'kneel']], null, { n: 0, who: 'K' }],   // polishers at the marble tables
  [-49, 58, [[-51.2, 57.3, 1.26, 'kneel'], [-47.3, 59.8, -2.38, 'kneel'], [-47.9, 56.2, -0.55, 'dig']], null, { n: 0, who: 'K', only: 1, o: [['slab', -49, 58, -1.89, 1.8, 0.35, 1.8]] }],   // pavers: two set a slab, one rams it down with wood
  [-55, -59, [[-55.1, -57.4, 3.08, 'idle'], [-55.1, -60.5, 0.07, 'idle'], [-52.6, -58.8, -1.65, 'idle']], null, { n: 0, who: 'K' }],   // the plumb line: two look up at the front, one writes
  [122, 1, [[122.4, 3.2, -2.96, 'dig'], [122.9, -1.3, -0.37, 'dig'], [119.9, 0.8, 1.48, 'idle']], null, { n: 0, who: 'K', only: 1, o: [['trough', 122, 1, 0.15, 2.2, 0.6, 1.2]] }],   // plaster: two stir, one pours the water
  [-4, -20, [[-4.6, -17.5, 2.91, 'kneel'], [-1.2, -20.5, -1.39, 'kneel'], [-3.9, -22.5, -0.04, 'kneel'], [-6.8, -20.7, 1.33, 'idle']], null, { n: 0, who: 'K', o: [['slab', -4, -20, -0.24, 2.2, 0.7, 1.4]] }],   // polishers: wet sand on marble
  [-124, 47, [[-128.1, 48.2, 3.06, 'kneel'], [-124.5, 48.7, 2.92, 'kneel'], [-120.5, 48.7, -3.08, 'kneel'], [-122.7, 45.3, 0.02, 'idle']], null, { n: 0, who: 'K', o: [['beamonblocks', -124, 47, -0.07, 9, 1.1, 0.9]] }],   // carvers of the oak beam, a beam across two blocks
  [68, -2, [[68, 0.6, 3.14, 'kneel'], [70.6, -3.1, -1.17, 'kneel'], [67.5, -4.4, 0.21, 'kneel'], [65.1, -2, 1.57, 'idle']], null, { n: 0, who: 'K', o: [['slab', 68, -2, 0, 2.2, 0.7, 1.4]] }],   // polishers: wet sand on marble (2)
  [-4, 49, [[-3.3, 51.1, -2.82, 'dig'], [-3.5, 46.6, -0.21, 'dig'], [-6.1, 49.2, 1.67, 'idle']], null, { n: 0, who: 'K', only: 1, o: [['trough', -4, 49, 0.31, 2.2, 0.6, 1.2]] }],   // plaster: two stir, one pours the water (2)
  [-25, -53, [[-29.3, -52.8, 2.82, 'kneel'], [-25.9, -51.5, 2.68, 'kneel'], [-22, -50.5, 2.96, 'kneel'], [-23.3, -54.3, -0.22, 'idle']], null, { n: 0, who: 'K', o: [['beamonblocks', -25, -53, -0.31, 9, 1.1, 0.9]] }],   // carvers of the oak beam, a beam across two blocks (2)
  [-52, 40, [[-53.6, 39.7, 1.39, 'idle'], [-50.5, 40.2, -1.7, 'idle'], [-52.6, 42.3, 2.89, 'idle']], null, { n: 0, who: 'K' }],   // the plumb line: two look up at the front, one writes (2)
  [-175, 4, [[-173.4, 4, 1.33, 'pull'], [-170.7, 5.5, 1.33, 'pull'], [-167.6, 5.5, 1.33, 'pull'], [-164.9, 6.8, 1.33, 'pull'], [-161.8, 6.8, 1.33, 'pull'], [-174.9, 1.2, -0.24, 'kneel']], null, { n: 0, who: 'W', o: [['sledstone', -178.69, 3.1, 2.9, 3, 1.5, 1.7]] }],   // a marble slab on a sled: five on the rope, one lays the rollers
  ...Object.values(WC),
];
const s14 = [   // stage 14 + all OUT
  [-166, -47, [[-173, -46, 0.9, 'hammer'], [-166, -50, 0.1, 'kneel'], [-159, -45, -1, 'hammer'], [-167, -40.5, 3, 'hammer']], null, { n: 0, who: 'K', o: [['block', -165.86, -48.61, 0.1, 1.3, 0.55, 0.9]] }],   // kohanim-masons, north side (the annex cells)
  [-120, 46, [[-127, 45, 0.9, 'hammer'], [-120, 42, 0, 'kneel'], [-113, 46, -1, 'hammer'], [-121, 51, 3, 'hammer'], [-106, 49, -1.57, 'idle']], null, { n: 0, who: 'W', o: [['metal', -120, 43.4, 0, 1.1, 0.5, 0.8]] }],   // gold beaters, south side
  [-166, 46, [[-173, 45, 0.9, 'hammer'], [-166, 42, 0, 'kneel'], [-159, 46, -1, 'hammer'], [-167, 51, 3, 'hammer']], null, { n: 0, who: 'W', o: [['board', -166, 43.4, 0, 2.4, 0.4, 0.6]] }],   // cedar carvers, south side
  [-181, 0, [[-182, -8, 0.4, 'hammer'], [-181, 0, 2.8, 'kneel'], [-182, 8, 0.2, 'hammer']], null, { n: 0, who: 'K', o: [['block', -180.53, -1.32, 2.8, 1.3, 0.55, 0.9]] }],   // masons behind the House
  [0, 0, [], [[-139, 54], [-130, 55], [-104, 54.5], [-70, 53.8], [-52, 52.4], [-26, 46.6], [-20, 20], [-16, 0]], { n: 2, who: 'W' }],   // water carriers round the south side
  [0, 0, [], [[34, 0], [24, 0], [10, 0], [-4, 0], [-13, 0], [-13, -13.4], [-17.4, -21], [-26, -25], [-50, -27], [-53, -52.5], [-76, -53.8], [-96, -52.6]], { n: 3, who: 'W' }],   // cedar and gold carried up through Nikanor to the north side
  [-37, -36, [[-44, -38, 0.9, 'hammer'], [-37, -41, 0.1, 'hammer'], [-30, -37, -1, 'kneel'], [-38, -31, 3, 'idle']], null, { n: 0, who: 'W', o: [['metal', -31.18, -36.24, -1, 1.1, 0.5, 0.8]] }],   // goldsmiths, north yard
  [-16, 34, [[-19, 28, 0.6, 'kneel'], [-13.5, 27, -0.6, 'hammer'], [-13, 35, -1.8, 'kneel'], [-20, 40, 2.6, 'hammer']], null, { n: 0, who: 'W', o: [['metal', -18.21, 29.16, 0.6, 1.1, 0.5, 0.8], ['metal', -14.36, 34.68, -1.8, 1.1, 0.5, 0.8]] }],   // lamp makers
  [-55, 55, [[-55, 57.3, 3.14, 'idle'], [-52.7, 54, -1.16, 'idle'], [-55.4, 52.9, 0.19, 'idle'], [-57.6, 55, 1.57, 'idle']], null, { n: 0, who: 'K', o: [['plantable', -55, 55, 0, 1.7, 1.2, 1.2]] }],   // the plan of the House: an elder shows, three look
  [128, -5, [[131.5, -6.8, 0.08, 'kneel'], [127.7, -6.7, -0.06, 'dig'], [124.7, -3.1, -2.96, 'kneel']], null, { n: 0, who: 'W', only: 1, o: [['trestle', 128, -5, -3.06, 7.4, 1.4, 1]] }],   // cedar boards rubbed smooth on two trestles
  [-54, -62, [[-55.5, -65.6, 1.57, 'kneel'], [-55.7, -61.8, 1.43, 'dig'], [-52.4, -58.6, -1.47, 'kneel']], null, { n: 0, who: 'W', only: 1, o: [['trestle', -54, -62, -1.57, 7.4, 1.4, 1]] }],   // cedar boards rubbed smooth on two trestles (2)
  [-16, -5, [[-16.9, -8.8, 1.41, 'kneel'], [-17.7, -5.1, 1.27, 'dig'], [-15, -1.4, -1.63, 'kneel']], null, { n: 0, who: 'W', only: 1, o: [['trestle', -16, -5, -1.73, 7.4, 1.4, 1]] }],   // cedar boards rubbed smooth on two trestles (3)
  [74, 1, [[76.2, 0.8, -1.48, 'kneel'], [71.8, 0, 1.14, 'idle'], [73.7, 3, 2.99, 'idle']], null, { n: 0, who: 'K', o: [['scaletable', 74, 1, 1.66, 1.3, 1.2, 0.9]] }],   // goldsmiths weigh the plates on a scale, a scribe writes
  [-31, -50, [[-29.5, -50.2, 1.41, 'pull'], [-26.6, -48.9, 1.41, 'pull'], [-23.5, -49.1, 1.41, 'pull'], [-20.7, -48, 1.41, 'pull'], [-17.6, -48.2, 1.41, 'pull'], [-31.2, -52.8, -0.16, 'kneel']], null, { n: 0, who: 'W', o: [['beam', -37.51, -51.07, 2.98, 8.4, 1, 1]] }],   // a cedar beam on rollers: five on the rope, one lays the rollers
  [-37, 58, [[-38.5, 58.4, -1.57, 'pull'], [-41.5, 57.6, -1.57, 'pull'], [-44.5, 58.3, -1.57, 'pull'], [-47.5, 57.7, -1.57, 'pull'], [-50.5, 58.4, -1.57, 'pull'], [-36.4, 60.7, -3.14, 'kneel']], null, { n: 0, who: 'W', o: [['beam', -30.4, 58, 0, 8.4, 1, 1]] }],   // a cedar beam on rollers: five on the rope, one lays the rollers (2)
  [-127, 58, [[-124.6, 58, -1.57, 'kneel'], [-129.3, 56.7, 1.06, 'kneel'], [-127.6, 60.2, 2.88, 'kneel']], null, { n: 0, who: 'K', o: [['cloth', -127, 58, 1.57, 1.5, 0.2, 1.3]] }],   // polishers of gold leaf: soft cloth on a plate
  [-49, -50, [[-49.6, -47.5, 2.91, 'kneel'], [-47, -52.1, -0.76, 'kneel'], [-51.1, -51.1, 1.09, 'kneel']], null, { n: 0, who: 'K', o: [['pail', -49, -50, -0.25, 0.7, 0.7, 0.7]] }],   // kohanim wash the paving on their knees, a pail between them
  [113, 7, [[110.8, 7.4, 1.75, 'kneel'], [115.3, 7.8, -1.91, 'idle'], [113.2, 4.9, -0.09, 'idle']], null, { n: 0, who: 'K', o: [['scaletable', 113, 7, -1.39, 1.3, 1.2, 0.9]] }],   // goldsmiths weigh the plates on a scale, a scribe writes (2)
  ...Object.values(WC),
];
const s15 = [   // stage 15 + all OUT
  [-20, -34, [[-26, -37, 1.2, 'kneel'], [-20, -40, 0.4, 'kneel'], [-14, -35, -0.8, 'kneel'], [-21, -29, 2.6, 'kneel'], [-15, -28.9, -2.2, 'kneel']], [[-13, -56], [-16, -50], [-30, -46]], { n: 1, who: 'K', o: [['pail', -24.7, -36.49, 1.2, 0.7, 0.7, 0.7], ['pail', -19.45, -38.71, 0.4, 0.7, 0.7, 0.7], ['pail', -15, -34.02, -0.8, 0.7, 0.7, 0.7], ['pail', -20.28, -30.2, 2.6, 0.7, 0.7, 0.7], ['pail', -16.13, -29.72, -2.2, 0.7, 0.7, 0.7]] }],   // floor washers, north court (on their knees, pails)
  [-18, 32, [[-24, 29, 1, 'kneel'], [-18, 26, 0, 'kneel'], [-13, 31, -1.2, 'kneel'], [-19, 37, 2.8, 'kneel']], null, { n: 0, who: 'K', o: [['pail', -22.82, 29.76, 1, 0.7, 0.7, 0.7], ['pail', -18, 27.4, 0, 0.7, 0.7, 0.7], ['pail', -14.3, 31.51, -1.2, 0.7, 0.7, 0.7], ['pail', -18.53, 35.68, 2.8, 0.7, 0.7, 0.7]] }],   // floor washers, south court
  [0, 0, [], [[34, 0], [24, 0], [10, 0], [-4, 0], [-12.5, 0], [-16, -12], [-18.6, -26.8], [-50, -27.4]], { n: 4, who: 'K' }],   // the vessels carried up in pairs (table, lamp, altar of gold)
  [-164, -47, [[-171, -46, 0.9, 'hammer'], [-164, -51, 0.1, 'kneel'], [-157, -46, -1, 'idle']], null, { n: 0, who: 'K', o: [['block', -163.86, -49.61, 0.1, 1.3, 0.55, 0.9]] }],   // the last masons
  [-120, 46, [[-127, 45, 0.9, 'kneel'], [-120, 42, 0, 'hammer'], [-113, 46, -1, 'kneel'], [-121, 51, 3, 'idle']], null, { n: 0, who: 'W', o: [['metal', -125.9, 45.87, 0.9, 1.1, 0.5, 0.8], ['metal', -114.18, 46.76, -1, 1.1, 0.5, 0.8]] }],   // gold beaters finishing
  [0, 0, [], [[-139, 54], [-130, 55], [-104, 54.5], [-70, 53.5], [-50, 50], [-27, 46]], { n: 2, who: 'W' }],   // water for the washers
  [28, 0, [[26, -8.5, 1.2, 'idle'], [27, -4.5, 1.4, 'idle'], [27, 4.5, 1.7, 'idle'], [26, 8.5, 1.9, 'idle'], [23.5, 12.8, 2.1, 'idle'], [23.5, -12.8, 1, 'idle']], null, { n: 0, who: 'Ls' }],   // Levites rehearsing at the foot of the fifteen steps (harp, lyre, cymbal)
  [-40, 58, [[-40.2, 60.5, 3.06, 'kneel'], [-37.4, 57.1, -1.24, 'kneel'], [-40.3, 55.7, 0.13, 'kneel'], [-42.8, 57.8, 1.5, 'idle']], null, { n: 0, who: 'K', o: [['bowls', -40, 58, -0.07, 2.2, 0.5, 1.3]] }],   // polishers of the silver bowls, a row of vessels on a cloth
  [122, 1, [[122.4, 3.2, -2.96, 'idle'], [122.9, -1.3, -0.37, 'idle'], [119.9, 0.8, 1.48, 'idle']], null, { n: 0, who: 'Ls' }],   // Levites tune their harps
  [-14.5, 10.4, [[-14.1, 7.8, -0.15, 'kneel'], [-16.3, 12.6, 2.46, 'kneel'], [-12.3, 11.4, -2, 'kneel']], null, { n: 0, who: 'K', o: [['pail', -14.5, 10.4, 2.97, 0.7, 0.7, 0.7]] }],   // kohanim wash the paving on their knees, a pail between them
  [-34, -50, [[-34.6, -47.6, 2.9, 'kneel'], [-31.3, -50.5, -1.39, 'kneel'], [-33.9, -52.4, -0.04, 'kneel'], [-36.7, -50.7, 1.32, 'idle']], null, { n: 0, who: 'K', o: [['bowls', -34, -50, -0.25, 2.2, 0.5, 1.3]] }],   // polishers of the silver bowls, a row of vessels on a cloth (2)
  [-55, 55, [[-55, 57.4, 3.14, 'kneel'], [-53.7, 52.7, -0.51, 'kneel'], [-57.2, 54.4, 1.3, 'idle']], null, { n: 0, who: 'W', o: [['tiles', -55, 55, 0, 1.2, 0.5, 1]] }],   // tilers of the last corner
  [-151, 52, [[-148.4, 52.2, -1.65, 'kneel'], [-153.4, 50.4, 0.98, 'kneel'], [-151.8, 54.2, 2.79, 'kneel']], null, { n: 0, who: 'K', o: [['pail', -151, 52, 1.49, 0.7, 0.7, 0.7]] }],   // kohanim wash the paving on their knees, a pail between them (2)
  [65, 1, [[64.5, -1.1, 0.23, 'idle'], [64.3, 3.3, 2.85, 'idle'], [67.1, 1, -1.57, 'idle']], null, { n: 0, who: 'Ls' }],   // Levites tune their harps (2)
  [-49, -47, [[-48.2, -40.4, -1.89, 'idle'], [-46.8, -44.2, -1.89, 'idle'], [-45.7, -48.1, -1.89, 'idle'], [-44.3, -51.7, -1.89, 'idle'], [-53.5, -42.2, 1.25, 'idle'], [-52.5, -46, 1.25, 'idle'], [-51, -49.8, 1.25, 'idle'], [-50, -53.6, 1.25, 'idle']], null, { n: 0, who: 'K', o: [['curtain', -49, -47, 1.25, 12.4, 0.05, 5.2]] }],   // the great curtain spread out to dry: eight kohanim hold it by the edge (Shekalim 8:5)
  [-52, -23, [[-49.7, -22.4, -1.83, 'kneel'], [-53.9, -24.8, 0.81, 'kneel'], [-53.1, -21, 2.64, 'idle']], null, { n: 0, who: 'W', o: [['tiles', -52, -23, 1.33, 1.2, 0.5, 1]] }],   // tilers of the last corner (2)
  [-19, -8, [[-18.6, -10.6, -0.15, 'kneel'], [-20.8, -5.8, 2.46, 'kneel'], [-16.8, -7, -2, 'kneel']], null, { n: 0, who: 'K', o: [['pail', -19, -8, 2.97, 0.7, 0.7, 0.7]] }],   // kohanim wash the paving on their knees, a pail between them (3)
  ...Object.values(WC),
];
const city = [   // the city, every stage and Phase B (stage 0-1: without the Herodian street and the causeway)
  [-320, -20, [[-321.5, -20, 1.57, 'idle'], [-317.3, -21.2, -1.27, 'idle'], [-317.6, -18.6, -1.97, 'idle']], null, { n: 0, who: 'F' }],   // shop: cloth
  [-320, 20, [[-321.5, 20, 1.57, 'idle'], [-317.3, 18.8, -1.27, 'idle']], null, { n: 0, who: 'F' }],   // shop: bread
  [-320, 60, [[-321.5, 60, 1.57, 'idle'], [-317.3, 58.8, -1.27, 'idle'], [-317.6, 61.4, -1.97, 'idle']], null, { n: 0, who: 'F' }],   // shop: jars
  [-320, 100, [[-321.5, 100, 1.57, 'idle'], [-317.3, 98.8, -1.27, 'idle']], null, { n: 0, who: 'F' }],   // shop: oil
  [-320, 140, [[-321.5, 140, 1.57, 'idle'], [-317.3, 138.8, -1.27, 'idle'], [-317.6, 141.4, -1.97, 'idle']], null, { n: 0, who: 'F' }],   // shop: doves and birds
  [-320, 180, [[-321.5, 180, 1.57, 'idle'], [-317.3, 178.8, -1.27, 'idle']], null, { n: 0, who: 'F' }],   // shop: sandals
  [-320, 220, [[-321.5, 220, 1.57, 'idle'], [-317.3, 218.8, -1.27, 'idle'], [-317.6, 221.4, -1.97, 'idle']], null, { n: 0, who: 'F' }],   // shop: fruit
  [-320, 260, [[-321.5, 260, 1.57, 'idle'], [-317.3, 258.8, -1.27, 'idle']], null, { n: 0, who: 'F' }],   // shop: lamps
  [-320, 300, [[-321.5, 300, 1.57, 'idle'], [-317.3, 298.8, -1.27, 'idle'], [-317.6, 301.4, -1.97, 'idle']], null, { n: 0, who: 'F' }],   // shop: spices
  [-311, 150, [], [[-311, 342], [-311, 200], [-311, 80], [-311, -38]], { n: 12, who: 'F', one: 1 }],   // Herodian street, northward lane by the shops: buyers, a porter, a donkey with jars
  [-307.5, 150, [], [[-307.5, -38], [-307.5, 80], [-307.5, 200], [-307.5, 342]], { n: 12, who: 'F', one: 1 }],   // Herodian street, southward lane
  [-304.4, 150, [], [[-304.4, 342], [-304.4, 200], [-304.4, 80], [-304.4, -38]], { n: 10, who: 'F', one: 1 }],   // Herodian street, northward lane by the wall: pilgrims in twos and threes
  [-313.6, 0, [[-314.2, -1, 0.7, 'idle'], [-313, 0.8, -2.5, 'idle']], null, { n: 0, who: 'W' }],   // two men agree on a price, hand on hand
  [-313.6, 40, [[-314.2, 38.6, 0.4, 'idle'], [-312.9, 40.3, -2.2, 'idle'], [-314.6, 41.5, 2.2, 'idle']], null, { n: 0, who: 'F' }],   // a mother breaks a loaf for two children
  [-302, 60, [[-301.9, 58.6, 0.1, 'kneel'], [-302.2, 62.4, 2.9, 'idle']], null, { n: 0, who: 'W', o: [['baskets', -301.76, 59.99, 0.1, 0.9, 0.5, 0.9]] }],   // a porter has put his load down by the wall, his friend waits
  [-313.6, 80, [[-314.2, 79.2, 0.8, 'idle'], [-313, 80.8, -2.4, 'idle']], null, { n: 0, who: 'W' }],   // a water seller with a skin pours a cup
  [-302, 110, [[-302.4, 108.4, 1.5, 'idle'], [-302.8, 110.6, 1.7, 'idle'], [-302.2, 112.8, 1.4, 'idle']], null, { n: 0, who: 'F' }],   // three pilgrims lay a hand on the great stones of the Mount
  [-313.6, 121, [[-314.4, 120, 1.2, 'idle'], [-313, 122.4, -2, 'idle']], null, { n: 0, who: 'W' }],   // a man tightens the load on his donkey, his boy holds the rope
  [-313.6, 161, [[-314.2, 160.2, 0.6, 'idle'], [-313, 161.8, -2.4, 'idle']], null, { n: 0, who: 'W' }],   // two women with baskets stop to talk
  [-302, 170, [[-302, 169.2, -1.5, 'kneel'], [-302.6, 171.8, 2.8, 'idle']], null, { n: 0, who: 'W' }],   // a blind man sits by the wall, a woman puts a coin in his hand
  [-313.6, 201, [[-314.6, 199.4, 0.9, 'kneel'], [-312.9, 200.9, -1.8, 'kneel'], [-314.2, 202.7, 2.8, 'idle']], null, { n: 0, who: 'F' }],   // three children play with nuts
  [-313.6, 240, [[-314.4, 239.4, 1.2, 'kneel'], [-313, 241, -2.2, 'idle']], null, { n: 0, who: 'W', o: [['plan', -313.1, 239.91, 1.2, 1.1, 0.05, 0.8]] }],   // a scribe on a mat writes a letter for a woman
  [-302, 236, [[-302, 235, -1.5, 'kneel'], [-302.1, 237.4, -1.7, 'kneel']], null, { n: 0, who: 'F', o: [['baskets', -301.9, 236.2, 0, 0.8, 0.5, 0.8]] }],   // two pilgrims rest by the wall beside their bundles
  [-313.6, 281, [[-314.4, 280.2, 1.2, 'kneel'], [-313, 282, -2.2, 'idle']], null, { n: 0, who: 'W', o: [['baskets', -313.1, 280.71, 1.2, 0.9, 0.5, 0.9]] }],   // a basket weaver at work, a buyer tries a handle
  [-302, 300, [[-302.6, 298.6, 1.3, 'idle'], [-302.4, 301, 1.6, 'idle'], [-302.2, 303.4, 1.9, 'idle']], null, { n: 0, who: 'W' }],   // a father shows his two sons how high the wall is
  [-313.6, 325, [[-314.4, 324, 0.8, 'idle'], [-313, 325.6, -2.4, 'idle'], [-314.8, 326.6, 2.2, 'idle']], null, { n: 0, who: 'F' }],   // pilgrims ask the way, a Levite points up the stair
  [-312, 420, [[-318, 412, 1, 'idle'], [-314, 409, -0.6, 'idle'], [-312, 414, -2.2, 'idle']], [[-313.2, 401.6], [-307.8, 411], [-308, 440], [-312, 464]], { n: 3, who: 'F' }],   // pilgrims at the foot of the stair
  [-385, -51, [], [[-468, -51], [-385, -51], [-303, -51]], { n: 8, who: 'F', one: 1 }],   // causeway, south edge: into the Mount
  [-385, -68, [], [[-303, -68], [-385, -68], [-468, -68]], { n: 6, who: 'F', one: 1 }],   // causeway, north edge: out of the Mount
  [-520, -5, [[-530, -10, 0.8, 'idle'], [-526, -12, 0, 'idle'], [-523, -9, -0.9, 'idle'], [-527, -5, 3, 'idle']], null, { n: 0, who: 'F' }],   // xystus: an elder and pupils
  [-505, 18, [[-509, 16, 1, 'idle'], [-504, 14, -0.6, 'idle'], [-503, 19, -2, 'idle']], [[-535, 27], [-520, 26], [-492, 24], [-476, 30]], { n: 3, who: 'F' }],   // xystus: money and talk; walkers
  [-470, 220, [], [[-473, -36], [-471, 40], [-470.2, 100], [-470.2, 240], [-469.7, 262], [-469, 296], [-469, 308], [-470.6, 330], [-471, 440], [-472, 478]], { n: 8, who: 'W' }],   // the street on the valley's west terrace (Tyropoeon): the level strip along the last houses
  [-476, 58, [[-474.2, 57.4, -1.57, 'kneel'], [-478.6, 57, 1.57, 'idle'], [-476.2, 60.4, 3.14, 'idle']], null, { n: 0, who: 'F', o: [['jar', -475.6, 57.4, -1.57, 0.8, 1.2, 0.8]] }],   // women at a cistern: one fills a jar, two wait with theirs
  [-474.5, 150, [[-476.6, 150, 1.57, 'idle'], [-472.6, 149, -1.57, 'idle'], [-472.8, 151.6, -1.9, 'idle']], null, { n: 0, who: 'F', o: [['scaletable', -474.5, 150, 1.57, 1.8, 1.2, 1]] }],   // a stall by the street: the seller behind his board, two buyers
  [-476, 253, [[-479, 254.6, 2.2, 'kneel'], [-475.4, 255, 2.7, 'hammer'], [-473.2, 251.2, -1.2, 'idle']], null, { n: 0, who: 'W', o: [['metal', -477.87, 253.78, 2.2, 1.1, 0.5, 0.8]] }],   // a potter and a coppersmith at their doors, a buyer looks on
  [-476, 371, [[-476.6, 369.4, 0.4, 'kneel'], [-475.4, 372.6, -2.7, 'idle'], [-479, 372, 1.4, 'idle']], null, { n: 0, who: 'F' }],   // two children play with nuts on the ground, their mother looks on
  [-388, 120, [], [[-387.7, -20], [-388.1, 60], [-387.7, 145], [-388.1, 235]], { n: 4, who: 'F' }],   // the lane behind the street
  [-40, 446, [[-134, 446, 0.8, 'idle'], [-120, 441, -0.7, 'idle'], [-116, 446, -1.57, 'idle']], [[-300, 470], [-250, 468], [-160, 454], [-100, 446], [-94, 436]], { n: 5, who: 'F' }],   // Chuldah plaza: at the mikveh; pilgrims up to the double gate
  [-34, 452, [[-34, 454.5, 3.14, 'idle'], [-38, 449, 0.6, 'idle'], [-30, 448.6, -0.6, 'idle']], null, { n: 0, who: 'F' }],   // Chuldah plaza: dove seller and buyers
  [20, 446, [[14, 448, 1, 'idle'], [19, 444, 0.2, 'kneel'], [24, 449, -1.2, 'idle']], [[60, 472], [44, 456], [34, 440], [31, 433]], { n: 4, who: 'F', o: [['jar', 19.28, 445.37, 0.2, 0.8, 1.2, 0.8]] }],   // Chuldah plaza: water jars; pilgrims to the triple gate
  [-70, 464, [[-72.4, 463, 0.9, 'kneel'], [-70, 461.8, 0.1, 'idle'], [-67.8, 463.6, -1.1, 'kneel'], [-70.4, 466, 3, 'kneel']], null, { n: 0, who: 'F', o: [['cloth', -70, 464.2, 0, 1.4, 0.1, 1.2]] }],   // Chuldah plaza: a family eats on the ground before going up
  [-8, 468, [[-8, 464.6, 0, 'idle'], [-11, 467.4, 2.7, 'idle'], [-8.6, 468.6, 3.1, 'idle'], [-6, 467.6, -2.8, 'idle'], [-4.4, 469.6, -2.6, 'idle'], [-10.4, 470.4, 2.9, 'idle']], null, { n: 0, who: 'F' }],   // Chuldah plaza: a man of Jerusalem explains to five pilgrims which gate is in and which is out (Middot 2:2)
  [52, 446, [[50, 444.8, 1.1, 'idle'], [53.6, 444, -0.9, 'idle'], [53.4, 447.4, -2.2, 'idle']], null, { n: 0, who: 'F', o: [['baskets', 52.3, 445.6, 0, 0.9, 0.5, 0.9]] }],   // Chuldah plaza: bread and dates from a basket
  [84, 458, [[82, 457, 0.9, 'idle'], [85.6, 456.4, -0.8, 'idle']], null, { n: 0, who: 'F' }],   // Chuldah plaza: a shepherd and his three lambs, a buyer feels the wool
  [-104, 430, [[-106, 431.4, 2.2, 'idle'], [-103.6, 432.4, 2.9, 'idle'], [-101.8, 430.8, -2.4, 'idle']], null, { n: 0, who: 'F' }],   // Chuldah plaza: three men with wet hair, in white, on the way up
  [-10, 432, [[-12, 433, 1, 'idle'], [-9.4, 434.4, 2.9, 'idle'], [-7.6, 432.4, -1.6, 'idle']], null, { n: 0, who: 'F' }],   // Chuldah plaza: an old man leans on his two grandsons and looks at the steps
  [150, -500, [], [[20, -515], [90, -500], [180, -498], [262, -500]], { n: 8, who: 'F' }],   // the north road along the wall to the Sheep Gate corner (instead of BOOK.hamon.north)
];
const market = [   // the north market, stages 0-15 and Phase B; well: [] and village: [] of BOOK.hamon go
  [-30, -522, [[-32.6, -521.9, 3.14, 'idle'], [-29.2, -521.4, 2.9, 'idle'], [-26.6, -522.6, -2.7, 'idle']], null, { n: 0, who: 'F' }],   // buyers at the fish stall: one smells a fish, one counts coins
  [-13, -522, [[-15.2, -522.4, 2.8, 'idle'], [-12.2, -521.6, 3.14, 'idle'], [-9.6, -522.3, -2.6, 'idle']], null, { n: 0, who: 'F' }],   // buyers at the pottery stall: one knocks on a jar, a mother and her child
  [-1, -522, [[-3.6, -524.9, 2.2, 'idle'], [2.6, -524.7, -2.5, 'kneel'], [2.3, -530.6, -0.6, 'idle']], null, { n: 0, who: 'I', o: [['sack', 1.76, -525.82, -2.5, 0.9, 1, 0.9]] }],   // grain: one pours with the measure, one holds the sack open
  [-42, -514, [[-38, -514.6, -1.7, 'pull'], [-44.8, -510.8, 2.4, 'idle'], [-39.2, -509.9, -2.5, 'idle'], [-46.2, -509.2, 2.3, 'idle'], [-48, -507.9, 2.2, 'idle']], null, { n: 0, who: 'F' }],   // the well: ONE draws with the rope, two wait beside, two in the line with their jars (instead of the two who stand inside the well)
  [6, -513, [[7.4, -513.4, -1.57, 'idle'], [11.6, -522, -1.8, 'idle']], null, { n: 0, who: 'I' }],   // donkey drivers: one ties the load, one leads by the halter
  [18, -521, [[16, -523.5, 0.4, 'kneel'], [19.6, -524.2, 0, 'kneel'], [17.4, -519.4, 3.14, 'idle'], [21, -519.8, -2.9, 'idle']], null, { n: 0, who: 'F', o: [['baskets', 16.55, -522.21, 0.4, 0.9, 0.5, 0.9], ['baskets', 19.6, -522.8, 0, 0.9, 0.5, 0.9]] }],   // two women on the ground with baskets of eggs and herbs, two buyers
  [-62, -517, [[-60.6, -516.6, -0.6, 'idle'], [-64, -518, 1.4, 'idle'], [-62.6, -513.6, 3.14, 'idle']], null, { n: 0, who: 'I' }],   // three elders at the lane's end talk business: hands move
  [40, -530, [[38, -528, 1, 'idle'], [44, -533.5, -0.7, 'idle'], [47.6, -527.4, -1.5, 'idle']], null, { n: 0, who: 'I' }],   // sheep market: shepherd with 14 sheep (herd.js), a pilgrim feels a lamb's back, his son holds the rope; the pens themselves stand only in Phase B
  [-27, -551, [[-28.4, -551.4, 0.5, 'kneel'], [-25.4, -550.8, -0.7, 'kneel'], [-23.4, -553.4, -1.2, 'idle']], null, { n: 0, who: 'F', o: [['baskets', -27.73, -550.17, 0.5, 0.9, 0.5, 0.9], ['baskets', -26.3, -549.73, -0.7, 0.9, 0.5, 0.9]] }],   // the village: two women spin wool at the wall of their house, a girl brings a basket
  [-262, -487, [[-272.6, -486.4, 0.3, 'kneel'], [-262.4, -487.2, -2.7, 'idle'], [-259.6, -491.4, -1.2, 'idle'], [-242.4, -492.6, -1.57, 'idle']], [[-262, -484.6], [-250, -484.4], [-236, -484.4], [-222, -484.4]], { n: 1, who: 'W', o: [['jar', -272.19, -485.06, 0.3, 0.8, 1.2, 0.8]] }],   // the camp's store: one stirs the pot, two count sacks, the ox driver holds the yoke, one carries bread to the site
  [344, -200, [[345.4, -199.2, 2.6, 'kneel'], [343, -202.6, 1.2, 'idle']], null, { n: 0, who: 'F' }],   // the two tents, MOVED from the steep slope to the valley floor, (346, -212) and (346, -188), turned a quarter: she bakes between them, her son brings twigs
  [-20, -540, [], [[-18.8, -549.6], [-21, -536], [-21, -521.5], [-5, -518.5]], { n: 4, who: 'F' }],   // village lane, between the two houses (instead of the road through their walls)
  [-20, -519, [], [[24, -517.6], [-6, -518.6], [-36, -518.8], [-45.4, -521]], { n: 5, who: 'F', one: 1 }],   // the lane, going west
  [-20, -517, [], [[-38, -517.6], [-24, -516.4], [-2, -516.6], [14, -516.6], [30, -514]], { n: 5, who: 'F', one: 1 }],   // the lane, going east
  [-46, -526, [], [[-46.4, -525.6], [-37, -524.4], [-36.6, -521.2]], { n: 2, who: 'I' }],   // porters from the ox cart to the stalls: sack on the back
  [-45, -535, [], [[-47.2, -512.2], [-54.6, -512.4], [-59.4, -526], [-46.2, -548]], { n: 2, who: 'F' }],   // water from the well to the village, jar on the shoulder
];
const night = [   // the watch, 19:00-05:00
  [0, 0, [[-101, 314, 3.14, 'idle'], [31, 314, 3.14, 'idle'], [-257, -52, -1.57, 'idle'], [234, 3, 1.57, 'idle']], null, { n: 0, who: 'Lg', night: 1 }],   // Levites at the Mount gates (the north gate's man stands under the portico, only after guard G2: [0,-466])
  [0, 0, [[-255, -434, 0.8, 'idle'], [232, -434, -0.8, 'idle'], [232, 318, -2.4, 'idle'], [-255, 318, 2.4, 'idle']], null, { n: 0, who: 'Lg', night: 1 }],   // Levites at the Mount corners, inside
  [0, 0, [[-101, -80.5, 3.14, 'idle'], [-44, -80.5, 3.14, 'idle'], [-154, 80.5, 0, 'idle'], [-124, 80.5, 0, 'idle'], [-44, 80.5, 0, 'idle']], null, { n: 0, who: 'Lg', night: 1 }],   // Levites at the five gates of the Azarah
  [0, 0, [[-198, -78.5, -2.4, 'idle'], [-198, 78.5, -0.8, 'idle'], [152, -78.5, 2.4, 'idle'], [152, 78.5, 0.8, 'idle']], null, { n: 0, who: 'Lg', night: 1 }],   // Levites at the court corners, outside
  [0, 0, [[-181.5, 0, -1.57, 'idle'], [-88, 55, 3.14, 'idle'], [-70, -54.5, 0, 'idle']], null, { n: 0, who: 'Lg', night: 1 }],   // behind the House; chamber of the offering; chamber of the curtain (places: illustration)
  [0, 0, [[-160, -53, 0, 'idle'], [-51, -62.5, 0, 'idle'], [-24, 61, 3.14, 'idle']], null, { n: 0, who: 'K', night: 1 }],   // kohanim: Moked door, Nitzotz, Avtinas (by the water gate)
  [0, 0, [], [[-101, 310], [-200, 300], [-235, 0], [-230, -300], [0, -330], [215, -300], [215, 0], [200, 290], [31, 310]], { n: 3, who: 'Lg', one: 1, night: 1 }],   // the officer with torches before him, on his round
  [70, 4, [[66, 2, 1.2, 'kneel'], [71, 0.5, -0.2, 'idle'], [74, 4, -1.8, 'idle'], [70, 8, 3, 'kneel']], null, { n: 0, who: 'W', night: 1 }],   // building stages 6-15: night shift round a fire basket in the women's court
];
const day = [   // Phase B, a weekday at the dawn tamid
  [-5, 0, [[-6.2, -58.2, -1.75, 'idle'], [-3.9, -57.1, -1.57, 'idle'], [-6.5, -55.4, -1.39, 'idle'], [-2.6, -49.3, -1.66, 'idle'], [-4.8, -47.8, -1.48, 'idle'], [-6.6, -41.8, -1.75, 'idle'], [-4.6, -40.4, -1.57, 'idle'], [-6.1, -38.2, -1.39, 'idle'], [-3.1, -31.8, -1.66, 'idle'], [-6.6, -27.4, -1.48, 'idle'], [-4.4, -25.8, -1.75, 'idle'], [-2.7, -18.8, -1.57, 'idle'], [-6.4, 17.1, -1.39, 'idle'], [-4.1, 18.4, -1.66, 'idle'], [-3, 22.7, -1.48, 'idle'], [-6.6, 27.7, -1.75, 'idle'], [-4.5, 29.1, -1.57, 'idle'], [-6.3, 30.8, -1.39, 'idle'], [-2.8, 37.4, -1.66, 'idle'], [-6.5, 41.3, -1.48, 'idle'], [-4.2, 42.9, -1.75, 'idle'], [-3.6, 50.3, -1.57, 'idle'], [-6.1, 51.5, -1.39, 'idle'], [-6.6, 57.6, -1.66, 'idle']], null, { n: 0, who: 'I' }],   // the ma'amad: 24 Israelites in their court, facing the altar (Taanit 4:2)
  [-12, 0, [[-12.2, -23.6, -1.57, 'idle'], [-12.2, -19.3, -1.57, 'idle'], [-12.2, -15, -1.57, 'idle'], [-12.2, -10.7, -1.57, 'idle'], [-12.2, -6.4, -1.57, 'idle'], [-12.2, -2.1, -1.57, 'idle'], [-12.2, 2.2, -1.57, 'idle'], [-12.2, 6.5, -1.57, 'idle'], [-12.2, 10.8, -1.57, 'idle'], [-12.2, 15.1, -1.57, 'idle'], [-12.2, 19.4, -1.57, 'idle'], [-12.2, 23.7, -1.57, 'idle']], null, { n: 0, who: 'Ls' }],   // Levites on the duchan: lyres, harps, cymbal (Arachin 2:3-6)
  [-43, -37, [[-47, -39.5, 0.9, 'kneel'], [-43.5, -41.5, 0, 'idle'], [-40, -40, -0.9, 'kneel'], [-40.5, -34, -2.4, 'idle'], [-46.5, -34, 2.5, 'idle'], [-35, -38.5, -1.57, 'idle']], null, { n: 0, who: 'K' }],   // the lamb at the rings: slaughter, bowl, holding (Tamid 4:1)
  [-38, -53, [[-48, -52.8, 3.14, 'kneel'], [-41, -53.2, 3, 'kneel'], [-34, -52.8, 3.2, 'kneel']], null, { n: 0, who: 'K' }],   // rinsing at the marble tables (Tamid 4:2)
  [-38, 30, [[-43.5, 38, 3.14, 'idle'], [-43.8, 34.5, 3.14, 'idle'], [-43.4, 31, 3.14, 'idle'], [-43.7, 27.5, 3.14, 'idle'], [-43.5, 24, 3.14, 'idle'], [-43.8, 20.5, 3.14, 'idle']], null, { n: 0, who: 'K', top: 1 }],   // limb bearers on the lower western half of the kevesh (Tamid 4:3)
  [-38, -3, [[-48.5, -12, 0.8, 'idle'], [-28, -14, -0.6, 'idle'], [-48.8, 4, 1.9, 'idle'], [-27.5, 6, -2, 'idle']], null, { n: 0, who: 'K', top: 1 }],   // on the altar's top with rakes and forks (Tamid 2:1-3)
  [-60, 20, [[-58.8, 18.5, -1.57, 'kneel'], [-58.6, 22, -1.57, 'kneel']], null, { n: 0, who: 'K' }],   // washing hands and feet at the laver
  [-66, -53, [[-80, -53.5, 3.14, 'idle'], [-70, -53, 3.14, 'kneel'], [-61, -53.6, 3.14, 'idle']], null, { n: 0, who: 'K', o: [['basin', -70, -54.4, 3.14, 1.2, 0.7, 1.2]] }],   // salt and rinsing rooms at work
  [0, 0, [[-165.5, -94.5, 3.14, 'idle'], [-88, -94.5, 3.14, 'idle'], [-45.5, -94.5, 3.14, 'idle'], [-165.5, 94.5, 0, 'idle'], [-111.5, 94.5, 0, 'idle'], [-31, 94.5, 0, 'idle'], [168, -9.5, 1.57, 'idle'], [168, 9.5, 1.57, 'idle']], null, { n: 0, who: 'Lg' }],   // gatekeepers at the soreg gaps
  [120, -50, [[112, -52, 1.6, 'kneel'], [117.6, -47.6, -2.6, 'kneel'], [120, -57, 0.3, 'kneel'], [134, -52, -1.57, 'kneel'], [135.5, -46.5, -2.2, 'idle'], [111, -47, 0.8, 'idle']], null, { n: 0, who: 'K', o: [['logs', 113.4, -52.04, 1.6, 1.6, 0.5, 0.8], ['logs', 116.88, -48.8, -2.6, 1.6, 0.5, 0.8], ['logs', 120.41, -55.66, 0.3, 1.6, 0.5, 0.8], ['logs', 132.6, -52, -1.57, 1.6, 0.5, 0.8]] }],   // kohanim with a blemish pick worms from the wood (Middot 2:5)
  [120, 50, [[113, 47, 1.2, 'kneel'], [114, 56, 2.2, 'idle'], [128, 48, -1.4, 'idle'], [127, 55, -2.2, 'kneel']], null, { n: 0, who: 'I', o: [['pot', 114.3, 47.51, 1.2, 1, 1, 1], ['pot', 125.87, 54.18, -2.2, 1, 1, 1]] }],   // Nazirites cooking their peace offering, hair in the fire (Middot 2:5)
  [26, 36, [[20, 35, 0.4, 'kneel'], [33, 36, -0.8, 'idle'], [38, 44, -1.6, 'kneel']], [[30.4, 33.6], [29.8, 30.2], [26, 28.6], [26, 22], [20, 14], [16.5, 14.5]], { n: 1, who: 'W', o: [['jar', 20.55, 36.29, 0.4, 0.8, 1.2, 0.8], ['jar', 36.6, 43.96, -1.6, 0.8, 1.2, 0.8]] }],   // wine and oil chamber
  [26, -46, [[18, -40, -1.6, 'kneel'], [31, -49, -0.9, 'idle'], [36, -56, -2, 'idle']], null, { n: 0, who: 'I' }],   // lepers' chamber: immersion
  [70, -40, [[62, -44, 1.1, 'idle'], [65, -41, -0.4, 'idle'], [67, -46, -1.8, 'idle'], [76, -36, 0.7, 'idle'], [79, -39, -0.9, 'idle'], [95, -44, -1.57, 'idle'], [92, -47, 0.6, 'idle']], null, { n: 0, who: 'F' }],   // women's court north: families, coins into the chests
  [72, 42, [[60, 40, 1, 'idle'], [64, 38, -0.6, 'idle'], [74, 46, 2.5, 'idle'], [77, 43, -2.3, 'idle'], [94, 38, -1.4, 'idle'], [97, 42, -2, 'idle']], null, { n: 0, who: 'F' }],   // women's court south
  [100, 0, [], [[230, 6], [200, 3], [168, 0], [150, 0], [138, 0], [100, 2], [60, 8]], { n: 8, who: 'F', one: 1 }],   // those who come in by the east gate
  [100, 0, [], [[60, -8], [100, -3], [138, -1.5], [150, -1.5], [168, -1.5], [200, -4], [230, -8]], { n: 5, who: 'F', one: 1 }],   // those who go out
  [0, 0, [], [[31, 312], [120, 300], [215, 240], [215, 0], [215, -300], [0, -330], [-230, -300], [-235, 0], [-230, 250], [-101, 312]], { n: 24, who: 'F', one: 1 }],   // round the Mount to the right (Middot 2:2), in twos and threes
  [84, -13, [[84, -14, 0.1, 'kneel'], [81.4, -11.2, 2.4, 'kneel'], [84.2, -10.4, 3.1, 'kneel'], [87, -11.6, -2.3, 'kneel'], [88.4, -14.6, -1.7, 'idle']], null, { n: 0, who: 'W', o: [['plan', 84, -12.6, 0, 1.2, 0.05, 0.8]] }],   // an elder with a scroll on his knees, three boys sit before him, a father listens
  [109, 15, [[107.4, 13.4, -1.2, 'idle'], [109.8, 15.2, -1.5, 'idle'], [111.8, 13.2, -1.7, 'idle'], [109.6, 18, -2.2, 'idle']], null, { n: 0, who: 'F' }],   // a family that has just come in: they stop and look up at the House
  [48, 15, [[47, 13.2, -1.9, 'idle'], [49.4, 15.4, -1.9, 'idle'], [46.6, 17.4, -2.2, 'idle'], [50.8, 18.4, -2, 'idle'], [52.2, 13.4, -1.7, 'idle']], null, { n: 0, who: 'W' }],   // women stand near the fifteen steps and listen to the song from inside
  [37, 8, [[31, 8.4, -1.57, 'idle'], [34, 9.6, -1.57, 'idle'], [37.2, 8.8, -1.5, 'idle'], [40.4, 9.9, -1.6, 'idle']], null, { n: 0, who: 'W' }],   // owners of offerings wait their turn before the steps, one with a lamb, one with a basket of flour
  [104, -20, [[102.4, -21.4, 0.9, 'idle'], [105.4, -21.8, -0.6, 'idle'], [104.6, -18.4, 3, 'idle']], null, { n: 0, who: 'F' }],   // women at the chest of the bird pairs: a coin goes in (Shekalim 6:5)
  [128, 0, [[133.8, 8.6, -1.57, 'idle'], [133.8, -8.6, -1.57, 'idle']], null, { n: 0, who: 'W' }],   // two Levites inside the east gate
  [116, 21, [[114.4, 22, 0.8, 'idle'], [117, 20.4, 0.3, 'idle'], [119.4, 22.6, -0.5, 'kneel']], null, { n: 0, who: 'I', o: [['baskets', 118.73, 23.83, -0.5, 0.9, 0.5, 0.9]] }],   // three Nazirites wait at their chamber's door, baskets on the ground
  [72, -58, [[68.4, -58.4, 0.7, 'kneel'], [71.2, -59.6, 0.1, 'kneel'], [73.8, -57.8, -0.8, 'kneel'], [76.6, -59.2, -0.9, 'idle']], null, { n: 0, who: 'W', o: [['jar', 71.2, -57.5, 0, 0.8, 1.2, 0.8]] }],   // people rest by the north wall under the gallery, a jar of water between them
  [80, 58, [[77.4, 57.6, 1.1, 'kneel'], [80, 59.6, 2.9, 'kneel'], [82.6, 57.4, -1.2, 'idle']], null, { n: 0, who: 'W', o: [['jar', 80, 57.4, 0, 0.8, 1.2, 0.8]] }],   // by the south wall: a grandmother and two girls, a jar of water between them
  [-100, 55, [[-162.6, 59.4, 1.2, 'idle'], [-157, 60.6, -0.9, 'idle']], [[-160, 57.4], [-150, 55.8], [-102, 55.4], [-91, 52.2], [-50, 52.2], [-40, 47.8]], { n: 4, who: 'W', o: [['logs', -159.9, 61, 0, 1.6, 0.5, 0.8]] }],   // wood for the altar: taken over at the Kindling Gate, carried along the south side to the foot of the kevesh (Middot 1:4)
  [30, 4, [], [[66, 12], [40, 4.4], [25, 3.2], [6, 2.4], [-5.8, 2.6], [-5.8, 12.6]], { n: 3, who: 'W' }],   // owners of offerings go up through Nikanor to the court of Israel and come back
  [-51, 24, [[-51.2, 22.2, 1.4, 'idle'], [-51.4, 26, 1.6, 'idle']], null, { n: 0, who: 'K' }],   // two kohanim with silver trumpets at the table of the fats, west of the kevesh (Tamid 7:3)
  [-84, 56, [[-86.4, 55.2, 1, 'idle'], [-83.8, 56.4, -2.4, 'idle'], [-81.2, 55.6, -1.4, 'idle']], null, { n: 0, who: 'K' }],   // kohanim of the watch wait for the next lot
  [204, -20, [[201.6, -20.8, 0.9, 'kneel'], [204.6, -22.4, 0.1, 'kneel'], [207, -19.6, -1.3, 'kneel'], [203.8, -17.4, 3, 'idle']], null, { n: 0, who: 'F' }],   // pilgrims take off their sandals, put down staff and purse, wipe the dust (Berakhot 9:5)
  [180, 22, [[178.4, 20.4, 0.7, 'idle'], [181.2, 21.2, -0.7, 'idle'], [180.2, 24, 3, 'idle']], null, { n: 0, who: 'W' }],   // a Levite at the gate asks a man and his son: "are you clean? what do you bring?"
  [226, 34, [[223.6, 33.2, -1.9, 'idle'], [226.4, 35.4, -1.9, 'idle'], [228.2, 32.6, -1.7, 'idle'], [225.4, 38, -2.3, 'idle']], null, { n: 0, who: 'W' }],   // a family with a lamb, their eyes on the House
  [-34, 180, [[-36.4, 178.6, 3, 'idle'], [-33.6, 180.6, 3.1, 'idle'], [-31, 178.4, -2.9, 'idle'], [-34.4, 183.6, 3, 'idle']], null, { n: 0, who: 'F' }],   // pilgrims from the south gates: the whole House is before them, a child points
  [60, 230, [[57.8, 229, 0.8, 'kneel'], [60.4, 227.6, 0.1, 'idle'], [62.4, 230.2, -1.2, 'kneel']], null, { n: 0, who: 'W', o: [['jar', 60.2, 230, 0, 0.8, 1.2, 0.8]] }],   // three women with a jar and bread, they share it with those who come from far
  [-150, 200, [[-152.4, 199, 1, 'idle'], [-149.6, 198, -0.4, 'idle'], [-148.4, 201.2, -1.9, 'idle'], [-151.2, 202.6, 2.4, 'idle']], null, { n: 0, who: 'W' }],   // two scholars argue a law, two pupils listen, hands move
  [190, 60, [[184, 58, 1, 'idle'], [187, 54, 0.3, 'idle'], [192, 55, -0.6, 'idle'], [194, 60, -1.57, 'idle'], [188, 64, 2.8, 'idle']], null, { n: 0, who: 'F' }],   // an elder teaching on the chel side
];
const birkat = [   // Birkat kohanim
  [-62, 0, [[-58.5, -27, 1.57, 'idle'], [-58.5, -21, 1.57, 'idle'], [-58.5, -15, 1.57, 'idle'], [-58.5, -9, 1.57, 'idle'], [-58.5, -3, 1.57, 'idle'], [-58.5, 3, 1.57, 'idle'], [-58.5, 9, 1.57, 'idle'], [-58.5, 15, 1.57, 'idle'], [-58.5, 21, 1.57, 'idle'], [-58.5, 27, 1.57, 'idle'], [-63.5, -24, 1.57, 'idle'], [-63.5, -18.4, 1.57, 'idle'], [-63.5, -12.8, 1.57, 'idle'], [-63.5, -7.2, 1.57, 'idle'], [-63.5, -1.6, 1.57, 'idle'], [-63.5, 4, 1.57, 'idle'], [-63.5, 9.6, 1.57, 'idle'], [-63.5, 29, 1.57, 'idle'], [-63.5, 34.6, 1.57, 'idle'], [-63.5, 40.2, 1.57, 'idle'], [-68.5, 8, 1.57, 'idle'], [-68.5, 13, 1.57, 'idle'], [-68.5, 18, 1.57, 'idle'], [-68.5, 23, 1.57, 'idle'], [-68.5, 28, 1.57, 'idle']], null, { n: 0, who: 'K' }],   // Birkat kohanim: 20 kohanim on the Ulam steps facing east, the five with the vessels to the south of them (Tamid 7:2)
];
const pesach = [   // Pesach, one of the three groups
  [-38, -34, [[-49.5, -49, 1.57, 'idle'], [-49.5, -44.8, 1.57, 'idle'], [-49.5, -40.6, 1.57, 'idle'], [-49.5, -36.4, 1.57, 'idle'], [-49.5, -32.2, 1.57, 'idle'], [-49.5, -28, 1.57, 'idle'], [-49.5, -23.8, 1.57, 'idle'], [-42.1, -49, -1.57, 'idle'], [-42.1, -44.8, -1.57, 'idle'], [-42.1, -40.6, -1.57, 'idle'], [-42.1, -36.4, -1.57, 'idle'], [-42.1, -32.2, -1.57, 'idle'], [-42.1, -28, -1.57, 'idle'], [-42.1, -23.8, -1.57, 'idle'], [-34.7, -49, 1.57, 'idle'], [-34.7, -44.8, 1.57, 'idle'], [-34.7, -40.6, 1.57, 'idle'], [-34.7, -36.4, 1.57, 'idle'], [-34.7, -32.2, 1.57, 'idle'], [-34.7, -28, 1.57, 'idle'], [-34.7, -23.8, 1.57, 'idle'], [-27.3, -49, -1.57, 'idle'], [-27.3, -44.8, -1.57, 'idle'], [-27.3, -40.6, -1.57, 'idle'], [-27.3, -36.4, -1.57, 'idle'], [-27.3, -32.2, -1.57, 'idle'], [-27.3, -28, -1.57, 'idle'], [-27.3, -23.8, -1.57, 'idle']], null, { n: 0, who: 'K' }],   // four rows of kohanim, silver bowls in one, gold in the next, from the slaughter place to the altar (Pesachim 5:5-6)
];
const shoeva = [   // Simchat Beit HaShoeva
  [73.5, 0, [[81.5, 0, -1.6, 'cheer'], [77.5, 6.9, -2.6, 'cheer'], [69.5, 6.9, 2.6, 'cheer'], [65.5, 0, 1.6, 'cheer'], [69.5, -6.9, 0.5, 'cheer'], [77.5, -6.9, -0.5, 'cheer'], [85, 4.8, -2, 'cheer'], [78.3, 11.5, -2.7, 'cheer'], [68.7, 11.5, 2.7, 'cheer'], [62, 4.8, 2, 'cheer'], [62, -4.8, 1.2, 'cheer'], [68.7, -11.5, 0.4, 'cheer'], [78.3, -11.5, -0.4, 'cheer'], [85, -4.8, -1.2, 'cheer']], null, { n: 0, who: 'I' }],   // the pious and the men of deed dance with torches (Sukkah 5:4), each on his own beat
];
export const CAST_B = {   // Phase B, one line a station: m = [x, z, yaw, who, act], l = [who, how many, road], top: 1 = he stands high on purpose (altar, kevesh)
  siyur: { m: [], l: [['K',4,[[-50,-61],[-10,-61],[-10,-36]]],['K',5,[[-170,55],[-14,55],[-14,24]]]] },
  kiyor: { m: [[-59.1,22.7,-2.55,'K','bent work'],[-59.2,17.3,-0.59,'K','bent work'],[-62.7,14.7,0.38,'K','bent work'],[-64.1,26.3,2.68,'K','stand']] },
  maaracha: { m: [[-32.6,-8.7,0.43,'K','carry'],[-31.8,2.2,2.88,'K','carry'],[-31.3,-6.7,0.4,'K','bent work']], top: 1 },
  olah: { m: [[-14.2,-3.6,0.55,'K','stand'],[-16.8,-5.4,0.7,'Lg','stand'],[-2.1,3.6,-1.57,'I','stand'],[-1.9,-3.4,-1.57,'I','stand']] },
  tapuach: { m: [[-39.2,-8,0.11,'K','bent work'],[-39.8,1.2,3.03,'K','bent work'],[-42.7,-0.9,2.19,'K','bent work'],[-42.6,-7,0.79,'K','bent work']], top: 1 },
  maaracha2: { m: [[-49.6,0.2,0.51,'K','carry'],[-44.5,5.7,-2.11,'K','kneel work']], top: 1 },
  barkai: { m: [[-24,-47,-2.4,'KM','stand'],[-20.5,-45.5,-2.5,'K','stand'],[-17,-47.5,-2.6,'K','stand'],[-26.5,-44,-2.3,'K','stand']] },
  evarim: { m: [[-42.8,45.6,3.14,'K','carry'],[-42.4,43.4,3.14,'K','carry'],[-42.9,41.2,3.14,'K','carry'],[-42.4,38.9,3.14,'K','carry'],[-42.8,36.6,3.14,'K','carry'],[-42.3,34.4,3.14,'K','carry'],[-42.8,32.1,3.14,'K','carry'],[-42.4,29.8,3.14,'K','carry']] },
  shelamim: { m: [[-14.2,-3.4,0.6,'K','stand'],[-1.9,-3.4,-1.57,'IW','stand'],[-2.1,3.6,-1.57,'C','stand'],[0.3,3.2,-1.57,'C','stand']] },
  mincha: { m: [[-14.8,15.7,-1.57,'K','carry'],[-6.8,24.1,-2.2,'I','stand']] },
  etzim: { m: [[111.9,-45.7,1.11,'K','kneel work'],[117.9,-47.2,-0.79,'K','kneel work'],[116.1,-49.2,0,'K','kneel work'],[117,-35.8,-3.02,'K','carry'],[120.9,-44.7,-1.37,'KM','stand']] },
  kelim: { m: [[-14.2,-57.8,2.6,'K','carry'],[-17.2,-62.9,1.57,'K','carry'],[-11.7,-55.7,3,'K','carry'],[-13.9,-63.1,1.57,'K','kneel work'],[-12.3,-59,2.9,'KM','stand']] },
  tlaim: { m: [[-21.9,-56.7,-1.89,'K','stand'],[-25.9,-61.2,0.32,'K','kneel work'],[-21.7,-61.8,-0.64,'KM','stand']] },
  chavitin: { m: [[-5.9,14.7,3.14,'K','kneel work'],[-6.7,17.1,2.94,'K','bent work']] },
  dam: { m: [[-44.3,-34.4,-1.25,'K','kneel work'],[-46.8,-29.3,3.14,'K','stand'],[-52,-33.6,1.57,'K','stand']] },
  haalaa: { m: [[-33.4,-0.1,2.36,'K','carry'],[-33.3,-7.2,0.79,'K','carry'],[-30.2,2.3,3.05,'K','carry'],[-36.4,-6.2,1.2,'KM','stand']], top: 1 },
  nisuch: { m: [[-43.8,7.7,-1.34,'KM','signal'],[-48.8,4.3,-0.11,'K','stand'],[-45.5,5.8,-0.83,'K','stand']], top: 1 },
  nituach: { m: [[-40.7,-53.1,2.5,'K','bent work'],[-34.2,-54.2,-2.21,'K','bent work'],[-38.3,-59.9,0,'K','stand'],[-35,-58.3,-1.25,'K','stand']] },
  asham: { m: [[-16.2,11.1,0,'K','stand'],[-7.2,21.3,-2.23,'I','stand']] },
  kinim: { m: [[-50.5,16,-2.42,'K','stand'],[-4.5,24,-1.57,'IW','stand']] },
  todah: { m: [[-17.9,11.9,0.79,'I','stand'],[-16.1,18.1,3.14,'K','carry'],[-21.1,12.1,1.19,'K','carry']] },
  avtinas: { m: [[-38.2,58.9,0,'W','bent work'],[-40.7,66.2,2.5,'W','kneel work'],[-39.7,57.2,0.38,'W','stand']] },
  chotamot: { m: [[-69.8,56.3,0,'KM','stand'],[-73.2,55.7,0.46,'I','stand'],[-69.1,54.1,-0.12,'I','stand'],[-71.9,54,0.24,'I','stand']] },
  malbish: { m: [[-63.9,43.9,-1.57,'KM','bent work'],[-64.2,47.3,-2.03,'K','stand'],[-62.9,40.7,-1.17,'K','stand']] },
  machta: { m: [[-51.6,17.5,1.2,'K','stand'],[-49.2,23.5,3.14,'K','bent work']] },
  magrefa: { m: [], l: [['K',5,[[-57.5,-26],[-58,-8],[-66,-4],[-75,-2]]],['Ls',3,[[-38,52],[-24,40],[-15,20]]]] },
  nerot: { m: [[-127.3,8.2,2.03,'K','kneel work']] },
  shaar: { m: [[-99.8,2.6,1.57,'K','lever']] },
  zahav: { m: [[-126.5,5.2,-0.4,'K','bent work']] },
  chatat: { m: [[-21.7,-5.3,-1.45,'K','stand'],[-1.9,-3.3,-1.57,'IW','stand'],[0.5,3.4,-1.57,'I','stand']] },
  yoledet: { m: [[-2.6,-3,-1.57,'IW','stand'],[0.2,-3.6,-1.57,'IW','stand'],[0.6,3.4,-1.57,'IW','stand'],[3.2,3,-1.57,'IW','stand']] },
  benachiya: { m: [[-54.7,-60.3,0,'KM','bent work'],[-54.9,-53.3,3.14,'K','sit'],[-55.7,-50.9,2.98,'K','stand']] },
  lechem: { m: [[-145.1,-55.8,-1.89,'K','bent work'],[-151.2,-55.8,1.89,'K','bent work'],[-148.8,-51.2,2.98,'K','kneel work']] },
  neilah: { m: [[-162.6,-61.5,3.14,'Lg','lever'],[-157.4,-61.5,3.14,'Lg','lever'],[-160,-56.6,3.14,'Lg','stand']] },
  menorah: { m: [[-127.9,7.7,1.57,'K','stand']] },
  bechor: { m: [[-4.9,-2.7,0,'K','stand'],[-5.1,-6.2,0,'I','stand'],[0,2.9,-2.11,'C','stand']] },
  metzora: { m: [[-3,2.6,-1.57,'I','stand'],[2.4,3.4,-1.57,'I','stand'],[0.3,-3.4,-1.57,'IW','stand'],[-6.4,3.4,1.6,'K','stand']] },
  nazir: { m: [[116.9,43.2,0.64,'I','stand'],[114.8,44.8,1.19,'I','kneel work'],[119.9,39.9,0,'I','kneel work']] },
  tzeruf: { m: [[-2.4,-3.2,-1.57,'I','stand'],[0.4,3.3,-1.57,'I','stand'],[0.4,-3.4,-1.57,'IW','stand'],[-6.2,3.6,1.6,'K','stand']] },
  karoz: { m: [], l: [['K',4,[[-14,-20],[-18,-36],[-24,-46]]],['Ls',4,[[-16,46],[-15,30],[-15,19]]],['I',3,[[-5,52],[-5,26]]]] },
  parochet: { m: [[-136.4,-5,-1.57,'W','kneel work'],[-136.4,5.2,-1.57,'W','kneel work'],[-136.2,-8,-1.57,'K','stand'],[-136.2,8,-1.57,'K','stand']] },
  chaluka: { m: [[-90.8,3,0.3,'K','stand'],[-90.4,1,0.3,'K','stand'],[-87.6,-1.2,0,'K','stand'],[-89.8,-1.2,0.2,'K','stand'],[-90.8,11,2.9,'K','stand'],[-88.8,11.8,3.1,'K','stand'],[-90.4,12.9,2.9,'K','stand'],[-88.4,14,-3,'K','stand']] },
  musafs: { m: [[-38,14.3,3.14,'K','carry'],[-42.7,14.8,2.82,'K','carry'],[-33.9,13.8,-2.86,'K','carry'],[-35.2,18.2,-2.98,'K','carry'],[-41.3,18.8,2.98,'K','stand'],[-31.1,18.1,-2.77,'K','stand']], top: 1 },
  panim: { m: [[-129,-8.8,1.57,'K','carry'],[-129,-6.7,1.57,'K','carry'],[-121,-8.8,-1.57,'K','carry'],[-121,-6.7,-1.57,'K','carry'],[-127.5,-4.6,3.14,'K','stand'],[-125.4,-4.4,3.14,'K','stand'],[-123.3,-4.6,3.14,'K','stand'],[-131,-5.2,2.6,'K','stand']] },
  musafrc: { m: [[-44.2,35.3,1.74,'K','carry'],[-41.9,30.1,0.79,'K','carry'],[-34.3,29.3,-0.67,'K','carry'],[-38.7,28.1,0.17,'K','carry'],[-38.7,40.7,3,'K','blow'],[-30.7,35.2,-1.71,'K','blow']] },
  regel: { m: [[-2.4,-3.5,-1.57,'IW','stand'],[-0.4,-3.2,-1.7,'C','stand'],[1,-3.7,-1.57,'I','stand'],[-1.3,3.8,-1.57,'I','stand'],[0.7,4,-1.7,'I','stand'],[2.6,3.7,-1.57,'IW','stand']] },
  regluach: { m: [[33.5,22.4,-2.3,'I','stand'],[34.4,19.6,-1.6,'I','stand'],[32,16.4,-0.5,'IW','stand'],[29.6,15.6,0,'C','stand'],[27,16.8,0.8,'IW','stand'],[26,19.8,1.57,'C','stand'],[27.4,22.6,2.4,'I','stand']] },
  pach: { m: [[26.9,32.7,-1.77,'K','bent work'],[25.1,35.7,-2.5,'K','bent work'],[19.2,35.7,2.5,'K','bent work']] },
  sefalim: { m: [[-38,60,3.14,'K','carry'],[-42.5,58,3.14,'K','blow'],[-33.5,58,3.14,'K','blow'],[-31,56,3.14,'K','blow'],[-54,53,2,'I','stand'],[-51.4,55,2,'I','stand'],[-56.5,56,2,'I','stand'],[-49,52.6,2.4,'I','stand'],[-27,52.6,-2.4,'I','stand'],[-24.6,55,-2,'I','stand'],[-22,52.4,-2,'I','stand'],[-20,55.4,-2,'C','stand']] },
  knafayim: { m: [[-101,3,1.57,'K','lever'],[-104.5,7.2,1.9,'K','stand']] },
  mafteach: { m: [[-163.2,-70.2,0.1,'K','kneel work'],[-164.8,-73.2,0.3,'KM','stand'],[-162.4,-73,-0.1,'KM','stand'],[-164.6,-65.2,2.7,'KM','stand'],[-162.2,-64.6,-2.9,'KM','stand'],[-156.2,-78.4,0,'K','sleep'],[-159.6,-78.8,0,'K','sleep']] },
  aravot: { m: [], l: [['K',14,[[-19,-23],[-57.5,-23],[-57.5,46],[-19,46],[-19,-23]]]] },
  bikurim: { m: [[-53.7,18.2,0.79,'I','carry'],[-52.1,14,0,'K','carry']] },
  shtei: { m: [[-48.8,-34.3,1.57,'K','stand'],[-43.8,-36.8,-0.59,'K','carry']] },
  hakhel: { m: [[59.2,-0.2,1.57,'KG','stand'],[59.9,-3.9,0.46,'KM','stand'],[65.7,-5.2,-0.67,'I','stand'],[58.2,4.8,2.47,'I','stand'],[60.9,8.7,3.03,'K','blow'],[60.7,-8.8,0.11,'K','blow']] },
  kupot: { m: [[11,-61,-2.5,'K','bent work'],[15.4,-63.6,-1.57,'I','stand'],[16.6,-61,-1.8,'I','stand'],[15,-58,-2.4,'I','stand'],[9.2,-57.6,2.9,'Lg','stand']] },
  parim: { m: [[-86.5,62.6,1,'K','stand'],[-85,66.4,1.8,'K','stand'],[-77.6,67.6,-2.3,'K','stand'],[-75.6,61.6,-1.2,'K','stand']] },
  pesach2: { m: [[34,-7.7,0.94,'I','stand'],[36.3,-10.3,0.73,'I','stand'],[30.7,-3.2,1.36,'IW','stand'],[37.7,-13.3,0.49,'C','stand'],[31.7,-6.3,1.14,'C','stand']] },
};
export const PEOPLE = { OUT, WC, s1, s2, s3, s4, s5, s6, s7, s8, s12, s13, s14, s15, city, market, night, day, birkat, pesach, shoeva };
```

## 7. Appendix: the change of src/game/olam/hamon.js that takes the tables in

Written and run by me on a copy outside the repository (`/tmp/TZ/4/real/hamon.new.js`); `src/` is untouched. Switch: `?olam=old` = the people as they are today. The new file `src/game/world/people.js` = the block of section 6 exactly as it stands (also as a file: `/tmp/TZ/4/real/people.mjs`). Not in this change: the station casts (CAST_B: each station pack builds its own), Birkat, Pesach and Shoeva rows (life.js / h164), the far crowd G13, the curtain cloth.

```diff
--- src/game/olam/hamon.js
+++ hamon.js with the tables
@@ -22,0 +23 @@
+import { PEOPLE } from '../world/people.js';   // ── tzevet-4 ── the tables of 04-olam-male.md, section 6
@@ -28,0 +30 @@
+const KOHEN_IDS = ['kohen-tzair-bahir', 'kohen-tzair-kehe', 'kohen-shura', 'naar-kehuna'];   // ── tzevet-4 ──
@@ -34,0 +37 @@
+  const NEWP = (() => { try { return !/[?&#](olam=old|tnufa=0)\b/.test(String(location.search) + String(location.hash)); } catch (e) { return true; } })();   // ── tzevet-4 ── ?olam=old = the people of BOOK.hamon as before
@@ -41 +44,2 @@
-      try { const f = globalThis.__OLAM && globalThis.__OLAM.floor ? globalThis.__OLAM.floor(x, z) : null; y = Number.isFinite(f) ? f : terrainH(x, z); } catch (e) { y = terrainH(x, z); }
+      try { const f = globalThis.__OLAM && globalThis.__OLAM.floor ? globalThis.__OLAM.floor(x, z) : null; if (NEWP && !Number.isFinite(f)) return terrainH(x, z);   // ── tzevet-4 ── (the crews are made before the floor reader answers: do not keep the valley's ground, 50 amot down, for 20 seconds; agent 2)
+        y = Number.isFinite(f) ? f : terrainH(x, z); } catch (e) { y = terrainH(x, z); }
@@ -60 +64 @@
-    const L = { st: 'wait', t: o.delay || 0, back: false };
+    const L = { st: 'wait', t: o.delay || 0, back: !!o.back };
@@ -64 +68 @@
-        let P = o.both && L.back ? pts.slice().reverse() : pts;
+        let P = o.both && L.back ? o.back2 || pts.slice().reverse() : pts;
@@ -75,0 +80,5 @@
+  // ── tzevet-4 ── a road cut into steps of 6 amot, so that n walkers start evenly spread along it and not at its few corners
+  const dense = (P) => { const o = [P[0]]; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } return o; };
+  // everyone keeps to his right hand: those who go and those who come pass each other 1.2 to 2.2 amot apart; one carrier alone walks in the middle (narrow doors); equal speed in equal lanes, so nobody walks through a man before him
+  const side = (P, s) => (s ? P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / L * s, p[1] + (b[0] - a[0]) / L * s]; }) : P);
+  const road = (a, P0, v, k, n, one, gap) => { const D = dense(P0), j = one ? k % 3 : (k >> 1) & 1, w = n < 2 ? 0 : one ? (j - 1) * 0.6 : 0.6 + 0.5 * j; lap(a, side(D, w), v + 0.2 * j, { both: !one, back: !one && k % 2 === 1, back2: one ? null : side(D.slice().reverse(), w), pre: (k + 0.5) / n, gap }); };
@@ -84 +93 @@
-  H.well.forEach(([x, z, yaw], i) => { const a = person('woman', x, z, { yaw, item: 'jar' }); a.dmutAct = i === 0 ? 'pull' : 'idle'; work(a, [{ pose: 'lift' }, { pose: 'carry' }, { pose: 'bow' }], 2.0); });
+  (NEWP ? [] : H.well).forEach(([x, z, yaw], i) => { const a = person('woman', x, z, { yaw, item: 'jar' }); a.dmutAct = i === 0 ? 'pull' : 'idle'; work(a, [{ pose: 'lift' }, { pose: 'carry' }, { pose: 'bow' }], 2.0); });
@@ -86,3 +95,3 @@
-  for (let k = 0; k < 6; k++) { const a = person(k % 3 === 2 ? 'woman' : 'pilgrim', H.buy[0][0], H.buy[0][1], { item: pick(['bowl', 'jar', 'bread', null]) }); a.visT = 0; a.vis = 0; lap(a, H.buy, 2.1, { both: true, delay: k * 2.4, pre: k / 6, stopAt: k % 2 === 0, gap: 4 }); }
-  for (let k = 0; k < 3; k++) { const a = person('worker', H.porter[0][0], H.porter[0][1], { id: PORTERS[k], item: k === 1 ? 'jar' : 'log' }); a.visT = 0; a.vis = 0; a.dmutAct = 'carry'; lap(a, H.porter, 1.8, { both: true, delay: k * 3.5, pre: k / 3, gap: 2.5 }); }
-  for (let k = 0; k < 3; k++) { const a = person(k === 1 ? 'woman' : 'pilgrim', H.village[0][0], H.village[0][1], { item: k === 2 ? 'bowl' : null, scale: k === 0 ? 0.78 : undefined }); a.visT = 0; a.vis = 0; if (k === 0) a.young = true; lap(a, H.village, k === 0 ? 3.2 : 2.0, { both: true, delay: k * 4, pre: k / 3, gap: 5 }); }
+  if (!NEWP) for (let k = 0; k < 6; k++) { const a = person(k % 3 === 2 ? 'woman' : 'pilgrim', H.buy[0][0], H.buy[0][1], { item: pick(['bowl', 'jar', 'bread', null]) }); a.visT = 0; a.vis = 0; lap(a, H.buy, 2.1, { both: true, delay: k * 2.4, pre: k / 6, stopAt: k % 2 === 0, gap: 4 }); }
+  if (!NEWP) for (let k = 0; k < 3; k++) { const a = person('worker', H.porter[0][0], H.porter[0][1], { id: PORTERS[k], item: k === 1 ? 'jar' : 'log' }); a.visT = 0; a.vis = 0; a.dmutAct = 'carry'; lap(a, H.porter, 1.8, { both: true, delay: k * 3.5, pre: k / 3, gap: 2.5 }); }
+  if (!NEWP) for (let k = 0; k < 3; k++) { const a = person(k === 1 ? 'woman' : 'pilgrim', H.village[0][0], H.village[0][1], { item: k === 2 ? 'bowl' : null, scale: k === 0 ? 0.78 : undefined }); a.visT = 0; a.vis = 0; if (k === 0) a.young = true; lap(a, H.village, k === 0 ? 3.2 : 2.0, { both: true, delay: k * 4, pre: k / 3, gap: 5 }); }
@@ -90 +99 @@
-  for (let k = 0; k < 6; k++) { const a = person(k % 2 ? 'woman' : 'pilgrim', H.north[0][0], H.north[0][1], { item: pick(['bowl', 'jar', null]) }); a.visT = 0; a.vis = 0; lap(a, H.north, 2.3, { both: true, delay: k * 5, pre: k / 6, gap: 4 }); }
+  if (!NEWP) for (let k = 0; k < 6; k++) { const a = person(k % 2 ? 'woman' : 'pilgrim', H.north[0][0], H.north[0][1], { item: pick(['bowl', 'jar', null]) }); a.visT = 0; a.vis = 0; lap(a, H.north, 2.3, { both: true, delay: k * 5, pre: k / 6, gap: 4 }); }
@@ -92 +101,8 @@
-  H.tents.forEach(([x, z, yaw], i) => { const a = person(i ? 'woman' : 'pilgrim', x, z, { yaw, item: i ? 'bread' : 'jar' }); work(a, [{ pose: 'sit' }, { pose: 'offer' }, { pose: 'talk' }], 3); });
+  (NEWP ? [] : H.tents).forEach(([x, z, yaw], i) => { const a = person(i ? 'woman' : 'pilgrim', x, z, { yaw, item: i ? 'bread' : 'jar' }); work(a, [{ pose: 'sit' }, { pose: 'offer' }, { pose: 'talk' }], 3); });
+  // ── tzevet-4 ── the city and the market (tables C and M): fixed places and lanes, by day, in every stage and in Phase B
+  if (NEWP) for (const G of [...PEOPLE.city, ...PEOPLE.market]) {
+    const w = G[4].who || 'F', late = G[0] < -295 && G[0] > -400;   // (the Herodian street and the causeway lie on the western fill: not in stages 0-1)
+    const body = (i) => (w === 'W' ? 'worker' : w === 'F' && i % 3 !== 1 ? 'woman' : 'pilgrim');
+    G[2].forEach(([x, z, yaw, act], i) => { const a = person(body(i), x, z, { yaw, id: w === 'W' ? CREW_IDS[i % CREW_IDS.length] : undefined, scale: w === 'F' && i % 3 === 2 ? 0.72 : undefined }); a.dmutAct = act; a.late = late; });
+    for (let k = 0; k < (G[3] ? G[4].n : 0); k++) { const a = person(body(k), G[3][0][0], G[3][0][1], { item: pick(['bowl', 'jar', null]) }); a.visT = 0; a.vis = 0; a.late = late; road(a, G[3], 1.7, k, G[4].n, !!G[4].one, 3); }
+  }
@@ -124 +140 @@
-  const STONE = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#CDBB92', roughness: 0.95, flatShading: true }), 420);
+  const STONE = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.95, flatShading: true }), 1400);
@@ -128 +144,2 @@
-  const stoneAdd = (x, z, yaw, w, h, d) => { const i = STONE.count; if (i >= 420) return -1; STONE.userData[i] = { x, z, yaw, w, h, d }; STONE.count = i + 1; stoneSet(i, false); return i; };
+  const TINT = { beam: '#8A5A34', board: '#A8743F', trestle: '#A8743F', frame: '#8A5A34', beamonblocks: '#8A5A34', sledbeam: '#8A5A34', logs: '#7A5230', trough: '#8A5A34', scaletable: '#8A5A34', plantable: '#8A5A34', lavermodel: '#A8743F', pail: '#6E4A2C', baskets: '#B58A4A', sack: '#B79C6A', fodder: '#C9A94E', metal: '#B8862F', basin: '#B8862F', bowls: '#C9CBD0', jar: '#B5653A', pot: '#9A4F2E', tiles: '#B0573A', oven: '#9A6A48', cloth: '#E8E2D2', plan: '#E8DFC6', sandheap: '#D9BE86', slab: '#E9E6DE' }, tintC = new THREE.Color();   // ── tzevet-4 ──
+  const stoneAdd = (x, z, yaw, w, h, d, tint) => { const i = STONE.count; if (i >= 1400) return -1; STONE.setColorAt(i, tintC.set(tint || '#CDBB92')); STONE.userData[i] = { x, z, yaw, w, h, d }; STONE.count = i + 1; stoneSet(i, false); return i; };
@@ -139 +156,10 @@
-  const ALL = [...(H.s1 || []).map((q) => [q[0], q[1], q[2], q[3], q[4] || (TNUFA && q[1] < -395 ? '012345' : '1')])].concat(TNUFA ? [...(H.s0 || []).map((q) => [q[0], q[1], q[2], q[3], '0']), ...(H.s2 || []).map((q) => [q[0], q[1], q[2], q[3], '2']), ...(H.s3 || []).map((q) => [q[0], q[1], q[2], q[3], '3']), ...(H.s4 || []).map((q) => [q[0], q[1], q[2], q[3], '4']), ...(H.s5 || []).map((q) => [q[0], q[1], q[2], q[3], '5']), ...(H.s6 || []).map((q) => [q[0], q[1], q[2], q[3], '6']), ...(H.s7 || []).map((q) => [q[0], q[1], q[2], q[3], '7']), ...(H.s8 || []).map((q) => [q[0], q[1], q[2], q[3], '8'])] : []);
+  const GONE = [[60, -470], [0, 392], [245, 100], [-292, 340], [-291, 334], [0, 362], [265, 97], [-247, 342]];   // (stage 1's groups that stand in walls: PEOPLE.s1 takes their place)
+  const listNew = () => {   // a group is written once and carries the letters of its stages: '1'…'9', 'a' = 10 … 'f' = 15
+    const M = new Map(), put = (L, st) => (L || []).forEach((g) => { const e = M.get(g); if (e) { if (!e[4].includes(st)) e[4] += st; } else M.set(g, [g[0], g[1], g[2], g[3], st, g[4] || {}]); });
+    put(PEOPLE.s1, '1'); put(PEOPLE.s2, '2'); put(PEOPLE.s3, '3'); put(PEOPLE.s4, '4'); put(PEOPLE.s5, '5'); put(PEOPLE.s6, '6'); put(PEOPLE.s7, '7'); for (const c of '89ab') put(PEOPLE.s8, c); put(PEOPLE.s12, 'c'); put(PEOPLE.s13, 'd'); put(PEOPLE.s14, 'e'); put(PEOPLE.s15, 'f');
+    put(Object.keys(PEOPLE.OUT).filter((k) => k !== 'G').map((k) => PEOPLE.OUT[k]), '3'); for (const c of '456789abcdef') put(Object.values(PEOPLE.OUT), c); put(['O1', 'O3', 'O4', 'O5', 'O7', 'O8'].map((k) => PEOPLE.OUT[k]), '2');
+    put(PEOPLE.day, 'B'); put(PEOPLE.night.slice(0, -1), 'B'); put(PEOPLE.night.slice(-1), '6789abcdef');   // 'B' = the finished Temple
+    const old = (H.s1 || []).filter((q) => !GONE.some((g) => g[0] === q[0] && g[1] === q[1])).map((q) => [q[0], q[1], q[2], q[3], q[1] < -395 ? '01' : '1', {}]);
+    return old.concat((H.s0 || []).map((q) => [q[0], q[1], q[2], q[3], '0', {}]), [...M.values()]);
+  };
+  const ALL = NEWP ? listNew() : [...(H.s1 || []).map((q) => [q[0], q[1], q[2], q[3], q[4] || (TNUFA && q[1] < -395 ? '012345' : '1')])].concat(TNUFA ? [...(H.s0 || []).map((q) => [q[0], q[1], q[2], q[3], '0']), ...(H.s2 || []).map((q) => [q[0], q[1], q[2], q[3], '2']), ...(H.s3 || []).map((q) => [q[0], q[1], q[2], q[3], '3']), ...(H.s4 || []).map((q) => [q[0], q[1], q[2], q[3], '4']), ...(H.s5 || []).map((q) => [q[0], q[1], q[2], q[3], '5']), ...(H.s6 || []).map((q) => [q[0], q[1], q[2], q[3], '6']), ...(H.s7 || []).map((q) => [q[0], q[1], q[2], q[3], '7']), ...(H.s8 || []).map((q) => [q[0], q[1], q[2], q[3], '8'])] : []);
@@ -155,3 +181,4 @@
-  const S1 = ALL.map(([ax, az, men0, carry, st], g) => {
-    const men = st === '1' && !/0|2/.test(st) && ax > -300 && g % 2 ? men0 : grow(men0);
-    const G = { ax, az, on: false, men: [], stones: [], tick: 0, st: TNUFA ? st : '1' };
+  const S1 = ALL.map(([ax, az, men0, carry, st, opt], g) => {
+    const men = opt ? men0 : st === '1' && !/0|2/.test(st) && ax > -300 && g % 2 ? men0 : grow(men0);   // ── tzevet-4 ── (a new group stands as it is written: no rows)
+    const G = { ax, az, on: false, men: [], stones: [], tick: 0, st: TNUFA ? st : '1', opt: opt || null };
+    const WHO = { K: ['kohen', KOHEN_IDS], Lg: ['levite', ['levi-shoer']], Ls: ['levite', ['levi-meshorer']], I: ['pilgrim', null], F: ['pilgrim', null] }[opt && opt.who] || ['worker', CREW_IDS], body = (i) => (opt && opt.who === 'F' && i % 3 !== 1 ? 'woman' : WHO[0]);
@@ -160 +187,2 @@
-      if (act === 'hammer') G.stones.push(stoneAdd(sx, sz, yaw + 0.2 * i, 1.9, 0.95, 1.2));
+      if (opt && opt.only) { /* everything they work on is in opt.o */ }
+      else if (act === 'hammer') G.stones.push(stoneAdd(sx, sz, yaw + 0.2 * i, 1.9, 0.95, 1.2));
@@ -163 +191 @@
-      const a = person('worker', x, z, { yaw, id: CREW_IDS[(g * 3 + i) % CREW_IDS.length], item: null }   /* ── prusa1 ── (no old-rig item beside a Meshy body: it was drawn where the old hand would be, a pale ghost; the rope is ropeOf's) */);
+      const a = person(body(i), x, z, { yaw, id: WHO[1] ? WHO[1][(g * 3 + i) % WHO[1].length] : undefined, item: null }   /* ── prusa1 ── (no old-rig item beside a Meshy body: it was drawn where the old hand would be, a pale ghost; the rope is ropeOf's) */);
@@ -164,0 +193 @@
+      if (opt) a.cast = true;   // (every place of the tables is tested by numbers: PERCH, which measures 6 amot round him, leaves him; the act's ground and the hooks are asked in the sync below)
@@ -168 +197,3 @@
-    if (G.pull) {   // ── prusa1 ── the load they pull: a block on its sled IN FRONT of the team (they face it and lean back), 7 amot ahead of its middle
+    for (const [kd, ox, oz, oy, w, h, d] of (opt && opt.o) || []) if (kd !== 'curtain' && kd !== 'rope') G.stones.push(stoneAdd(ox, oz, oy, w, h, d, TINT[kd]));   // (first as plain coloured blocks; table T names the model for each kind)
+    if (opt && G.pull && opt.o && opt.o.length) G.load = [opt.o[0][1], opt.o[0][2], G.pull[0][2]];
+    if (G.pull && G.pull.length > 2 && !G.load) {   // ── prusa1 ── the load they pull: a block on its sled IN FRONT of the team (they face it and lean back), 7 amot ahead of its middle
@@ -173 +204 @@
-    if (carry) { const a = person('worker', carry[0][0], carry[0][1], { id: CREW_IDS[(g + 5) % CREW_IDS.length], item: null }); a.dmutAct = 'carry'; a.visT = 0; a.vis = 0; a.s1 = true; a.s1lap = true; G.men.push(a); G.lapA = a; G.lapPts = carry; }
+    if (carry) { G.lapPts = carry; G.laps = []; const nc = (opt && opt.n) || 1; for (let k = 0; k < nc; k++) { const a = person(body(k), carry[0][0], carry[0][1], { id: WHO[1] ? WHO[1][(g + 5 + k) % WHO[1].length] : undefined, item: null }); a.dmutAct = opt && /[IF]/.test(opt.who || '') ? null : 'carry'; a.visT = 0; a.vis = 0; a.s1 = true; a.s1lap = true; a.nightP = !!(opt && opt.night); G.men.push(a); G.laps.push(a); } G.lapA = G.laps[0]; }
@@ -182 +213 @@
-    if (!G.ropes) G.ropes = G.pull.map(() => { const m = new THREE.Mesh(ropeGeo, ROPE_M); m.castShadow = true; m.frustumCulled = false; scene.add(m); return m; });
+    if (!G.ropes) G.ropes = G.pull.map(() => { const m = new THREE.Mesh(ropeGeo, ROPE_M); m.castShadow = true; m.frustumCulled = false; m.userData.kli = true; scene.add(m); return m; });   // ── tzevet-4 ── (kli: the floor reader does not take a rope for the floor, agent 2's D2-79)
@@ -205 +236 @@
-        { const SG = { wall: '2', sorag: '3', gates: '4', nashim: '5', nikanor: '6', lishka: '7', yesod: '8' }[H9.site]; if (TNUFA && SG) { want = true; stg = SG; act = !!(H9.acting && H9.acting()); } }   // ── tnufa ── (stages 2–5: their fixed crews)
+        { const SG = { wall: '2', sorag: '3', gates: '4', nashim: '5', nikanor: '6', lishka: '7', yesod: '8', ...(NEWP ? { sovev: '9', guf: 'a', karnot: 'b', kiyor: 'c', ulam: 'd', heichal: 'e' } : {}) }[H9.site]; if (TNUFA && SG) { want = true; stg = SG; act = !!(H9.acting && H9.acting()); } }   // ── tnufa ── (stages 2–5: their fixed crews)
@@ -206,0 +238 @@
+      if (NEWP && !want) { const own = !!(H9 && H9.owns && H9.owns()); if (own && H9.site === 'kodesh') { want = true; stg = 'f'; act = !!(H9.acting && H9.acting()); } else if ((own && H9.site === 'mishmar') || (life && life.phase === 'complete' && !own)) { want = true; stg = 'B'; act = !!(own && H9.acting && H9.acting()); } }   // ── tzevet-4 ── stage 15: the crews stand outside the House; B: the finished Temple
@@ -212 +244 @@
-    if (hookStg !== (want ? stg : '')) { hookStg = want ? stg : ''; globalThis.__HAMON_HOOKS = HOOKS.filter((k) => hookStg && k.st.includes(hookStg)).map((k) => [k.x, k.z]); }   // ── ayin-b ── (actors.js reads them too: the Meshy passers-by)
+    if (hookStg !== (want ? stg : '')) { if (NEWP) gcache.clear(); hookStg = want ? stg : ''; globalThis.__HAMON_HOOKS = HOOKS.filter((k) => hookStg && k.st.includes(hookStg)).map((k) => [k.x, k.z]); }   // ── ayin-b ── (actors.js reads them too: the Meshy passers-by)
@@ -215 +247 @@
-      if (G.on && !(++G.tick % 8)) { for (const i of G.stones) stoneSet(i, true); ropeOf(G); for (const m of G.ropes || []) m.visible = !m.userData.off; }   // (the ground read again: the world's floor comes in late)
+      if (G.on && !(++G.tick % 8)) { if (NEWP) for (const a of G.men) if (!a.s1lap) a.y = ground(a.x, a.z); for (const i of G.stones) stoneSet(i, true); ropeOf(G); for (const m of G.ropes || []) m.visible = !m.userData.off; }   // (the ground read again: the world's floor comes in late)
@@ -216,0 +249,8 @@
+      if (G.opt && NEWP) {   // ── tzevet-4 ── G8: the act's ground takes the MAN, not his crew
+        const on = want && G.st.includes(stg) && !!night === !!G.opt.night;
+        for (const a of G.men) if (!a.s1lap) a.visT = on && !(K && inK(a.x, a.z)) && !(hookStg && underHook(a.x, a.z)) ? 1 : 0;
+        if (on && G.laps) G.laps.forEach((a, k) => { if (!a.hamonLap) road(a, G.lapPts, 1.6, k, G.laps.length, !!G.opt.one, 2); });
+        for (const a of G.laps || []) a.s1off = !on;
+        if (on !== G.on) { G.on = on; if (on) for (const a of G.men) if (!a.s1lap) a.y = ground(a.x, a.z); for (const i of G.stones) stoneSet(i, on); if (G.pull) { ropeOf(G); for (const m of G.ropes || []) m.visible = on && !m.userData.off; } }
+        continue;
+      }
@@ -234,0 +275 @@
+    const early = NEWP && /^[01]$/.test(hookStg);
@@ -236,2 +277,2 @@
-      if (a.s1) continue;
-      const inK = (!!K && a.x > K[0] - m && a.x < K[2] + m && a.z > K[1] - m && a.z < K[3] + m) || (!!hookStg && underHook(a.x, a.z));   // ── ayin-b ── (or under a crane's stone)
+      if (a.s1) continue; if (a.late) a.s1off = early;
+      const inK = (!!K && a.x > K[0] - m && a.x < K[2] + m && a.z > K[1] - m && a.z < K[3] + m) || (!!hookStg && underHook(a.x, a.z)) || (early && a.late);   // ── ayin-b ── (or under a crane's stone)
@@ -248 +289 @@
-    if (night) { actors.update(dt); return; }
+    if (night) { if (NEWP) for (const A of acts) if (A.a.nightP) A.update(dt); actors.update(dt); return; }
```
