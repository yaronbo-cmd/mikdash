# 12 · MIKUMIM · the address (נ.צ) of every stall, cart, animal, well, pile, crane, tent and group

Agent 12. Report only: nothing in `src/` was touched, nothing was committed. World grid of `src/game/world/grid.js` (BOOK): 1 = 1 amah, +x east, +z south; yaw 0 looks south, 3.14 north, 1.57 east, -1.57 west. Stages 0 to 15, B = the finished House.

| what | file |
|---|---|
| the check, reusable (one command, 3 seconds, no browser) | `docs/brainstorm/tzevet/patch/bdikat-ktovot.mjs` |
| the proposed table, ready to paste into BOOK | `docs/brainstorm/tzevet/patch/ktovot-chadashot.mjs` |
| map for the owner, Hebrew, today beside proposed | `docs/brainstorm/tzevet/tmunot/mapa-ktovot-he.jpg` |
| eight photos of today from the running game, Hebrew | `docs/brainstorm/tzevet/tmunot/mikumim-hayom-he.jpg` |
| before and after, both from the running game, Hebrew | `docs/brainstorm/tzevet/tmunot/mikumim-lifne-ahare-he.jpg` |

**The numbers.** Today 330 addresses: 102 of them have at least one S0 or S1 (43 S0 and 107 S1 conflicts, 65 S2). Proposed: 868 addresses (market, street, plaza, valley, quarry road, agent 4's groups, agent 11's new groups, the men of the machines): 0 S0, 0 S1, 42 S2 (listed in chapter 4).

**One root for the things on roofs.** `olam.js:42 floorAt()` looks for the floor with a ray from the sky, so whatever has its address inside or under a building is lifted onto its ROOF. No height fix is needed: the addresses must be right, and `bdikat-ktovot.mjs` must run before every change of BOOK.

## 1. Findings

| id | where (stage / moment, image) | what is seen | what it should be | code place | sev | fix idea |
|---|---|---|---|---|---|---|
| O12-01 | stages 2 to 15 and B, north-west; photo 1 of `mikumim-hayom-he.jpg`, /tmp/TZ/12/r4/01-yard-near.jpg | the carpenters' workshop, its jars and sacks and an ox cart stand on the ROOF of the fortress Antonia, 70 amot over the ground (measured in the game: y 36.2; the jars of (-284,-489) on the tower's battlement, y 62.4). From far away they are inside the rock of the fortress; when the child comes within 200 amot they jump up | on the ground by the market road | grid.js:169 BOOK.olam.camp (all 8 entries); olam.js:42 floorAt | S0 | new place round (-112,-520), between market and fortress: OLAM.camp |
| O12-02 | stage 5, always; photo 2, /tmp/TZ/12/r5/01-s5-gate.jpg, 02-s5-court.jpg | a cart with stones stands on the roof of the east gate, 32 amot over the court (y 38.3); its address (140,8) is 82 % inside the gate's tower | on the court's floor, clear of the gate | grid.js:284 hamon.props[14] | S0 | (126,16), yaw 1.57 |
| O12-03 | stage 4, always (measured, not photographed) | a cart with stones on top of the Azarah's east wall, 38 amot over the court (y 44.3). The merchant and his stones, computed from this cart, are inside the same wall at (0,34) | on the floor | grid.js:284 hamon.props[12] (0,40); nihul155/index.js:445 merchAt | S0 | cart (20,44), merchant (16,36) |
| O12-04 | stage 6 | the crane (-2,26) has 18 % of its foot in the Azarah's east wall; 3 of 7 men of each rope team s6#3 and s6#4 stand in that wall | machine and men on free floor | grid.js:284 props[21]; hamon.s6[3], [4] | S0 | crane (51,41) looking north; agent 4's stage 6 table |
| O12-05 | stage 3 | the pile of beams (140,62) is 41 % inside the women's court wall | beside the wall | props[3] | S0 | (-54,-95) and (60,-100) for the piles of stage 3 |
| O12-06 | stage 8, always; photo 4, /tmp/TZ/12/r8/03-s8-top.jpg | two carts (-8,-30) and (-8,24) stand ACROSS the steps of the duchan (2.5 amot of height under one cart), their poles against the wall; two men stand inside them; the merchant's logs lie on the same steps | on level floor, nobody in the cart | props[25], [26]; hamon.s8[1], [2]; merchAt | S0 | carts (-20,-40) and (-24,28); merchant (-30,-44) |
| O12-07 | all stages; photo 3, /tmp/TZ/12/r4/04-well.jpg | two women stand INSIDE the well, in the water shaft | beside it: one draws, the others wait in a line | grid.js:209 hamon.well | S0 | GROUPS M-well: (-38,-514.6) draws, four wait |
| O12-08 | all stages; /tmp/TZ/12/r4/03-market.jpg | the miller stands inside the big mill | at its beam | grid.js:210 hamon.mill[0] (7,-529.6) | S0 | (7,-528.3) |
| O12-09 | all stages, east valley | the second pilgrim sits inside the black tent's cloth | before the opening | grid.js:215 hamon.tents[1] (333,-194) | S0 | M-tents |
| O12-10 | stages 2 to 15 and B | the road from the market to the Sheep Gate goes THROUGH the Mount's north wall and over the portico's roof: at (91,-481) the walkers jump from y -34 to y 30 | round the wall, outside | grid.js:213 hamon.north | S0 | R-north: (20,-515) (90,-500) (180,-498) (262,-500) |
| O12-11 | stages 2 to 5 | the quarry crew s1#0 stands under the north portico (the floor reader puts it on the roof) and its path crosses columns | in the quarry's open ground | grid.js:223 hamon.s1[0] (59…81,-460) | S0 | L-QLOAD at (34,-400) and (84,-398) with two carts |
| O12-12 | stages 4, 6, 7, 8; photo 7, /tmp/TZ/12/r6/03-s6-cart.jpg | men under a hanging stone: s4#0 4.5 amot from the hook, s8#2 2.0; stage 6: kohanim of the walking crowd pass under the stone at head height (66,-20). s7#4 and s8#4 stand under the hook of the OLD site crane, on the days when it is drawn | nobody within 5 amot of a hook | hamon.s4[0], s8[2], s7[4], s8[4]; src/crowd.js (walkers) | S0 | groups moved; for the walkers one rule: a circle of 5 round every hook is closed ground |
| O12-13 | stages 2 and 5 | paths through walls: s2#6 through the court wall (40,-70); s5#4, s5#13, s5#14 through the walls of the corner chambers (110,-30) (103,-47) (114,-29) | through a door or round | grid.js hamon.s2[6], s5[4], [13], [14] | S0 | agent 4's stage tables |
| O12-14 | stages 4 and 5, the crews the child hires | stage 4: the carriers walk through the soreg (165,36) and one man stands in its lattice (165,12); stage 5: they walk through the great lamp (87,-22), one man inside the other lamp's place (57,-24) | through a gap of the soreg; round the lamp | src/crews.js:69 SITES.gates, .nashim | S0 | SITEFIX: 6 numbers |
| O12-15 | stages 1, 7, 8 | men inside things: s7#3 in the pile of beams (-117,50), s8#0 in the crew's stone pile (-63,-27), s8#1 in cart (-12,-28), s8#2 in cart and crane (-12,23.6) (-12,30.8), s1#10 in the flag of the road's bend | beside them | hamon.s7[3], s8[0..2], s1[10]; NIHUL_FLAGS grid.js:994 | S0 | agent 4's tables; flag to (-230,-92) |
| O12-16 | all stages; photo 6, /tmp/TZ/12/r4/03-market.jpg | the north market is no market: three stalls 15 amot apart, no lane, the ox cart across the only way (-50,-519), sellers standing in their own goods | a street: two rows, a lane 6 amot wide between them, sellers behind the tables, buyers before them | grid.js:163 BOOK.olam.shuk; :207 hamon.sell; :208 hamon.buy | S1 | OLAM.shuk + GROUPS M-…: lane z -520.5…-514.5, fish, jars, grain north; bread, vegetables, cloth south |
| O12-17 | all stages | the village path runs through the house (-32,-556) and the jar stall; the porters walk through the sacks (-2,-525), a basket (-23,-523), the ox cart and the well's edge | free lanes | grid.js:211, :212 hamon.porter, .village | S1 | M-porters, M-lane-…, M-water |
| O12-18 | all stages; photo 5, /tmp/TZ/12/r4/05-tents.jpg | the two tents stand on a hillside: 16.6 amot (7 m) of height under the first, half of it is in the earth; 6.1 under the second | on the level valley floor | grid.js:183 BOOK.olam.kfar[6], [7] | S1 | (346,-212) and (346,-188) |
| O12-19 | the child's camp, from stage 2 | columns of the finished porticoes stand inside 6 of the 10 plots and in the unloading bay | free ground | BOOK.camp in grid.js (X0 -296, X1 -228, Z0 -476, Z1 -312) | S1 | the whole camp +30 east, +30 south: X0 -266, X1 -198, Z0 -446, Z1 -282 |
| O12-20 | stages 1 to 8 | the foreman and the merchant have no address, only a formula: the goods land in the cart (5, 6, 7), on a cart road (1, 6, 8), on steps (8), in a wall (4) | one fixed place per stage | nihul154/index.js:104 campAt; nihul155/index.js:445 merchAt | S1 | tables FOREMAN and MERCHANT (8 + 8 places); the two functions read them |
| O12-21 | stages 3, 5, 6, 8 | rope teams and machines stand on the ox carts' own lane, the carts drive through them: s3#2, s5#2, s5#9, s6#0, s8#1, s8#2; beams (56,60), (58,18); carts and crane of stage 8 | the lane stays open, 2.4 to each side | stages.js CART_LANE; hamon.props, .s3 … .s8 | S1 | PROPS and agent 4's tables |
| O12-22 | stages 8 to 11, when the site's own crane is drawn | the OLD crane model stands on the duchan's steps and in the middle of its own carts' lane (-13,-31). None stood in my photo of stage 8: from the code only | on level floor beside the lane | src/stages.js:42 DEF.yesod / sovev / guf / karnot .crane | S1 | OLDCRANES: (-17,-31), sovev (-17,-33) |
| O12-23 | stages 4, 8 (9 and 12 when the old crane is drawn) | a machine stands between the child's eye and his work: crane (-74,-100) in view s04.cam.toKorban, crane (-14,34) in s08.work.cam pullS and rise; old cranes in s09.cam.w1, w4corner.NE and s12.cam.mukhni | the view is free | props[9], [28]; DEF.sovev, .kiyor | S1 | (-80,-104), (-33,41), kiyor (-64,30) |
| O12-24 | stage 3 | the piles (-60,88) and (60,-88) lie across the steps of the soreg: 3 amot of height under one pile | on one level | props[4], [5] | S1 | see O12-05 |
| O12-25 | stage 4 | the pile (-80,-76) reaches into the gate tower that rises in this stage | clear of it | props[10] | S1 | (-84,-81) and (-54,-77), clear of the carpenters' yard of this stage |
| O12-26 | stages 5 and 7 | our own props lie on what the child's work itself uses: piles (56,-60) (56,60) (76,-60) on the gallery's columns and beams; pile (-122,50) and crane (-108,46) on the troughs and sluices of the Golah | beside them | props[15..17], [22], [23] | S1 | (60,-44) (92,56) (92,-56); (-98,54); crane (-114,41) |
| O12-27 | stages 2 to 15 and B | a pomegranate tree stands in the ramp of the Shushan gate (284,30) | beside the road | grid.js:174 olam.peirot[1] | S1 | (306,34) |
| O12-28 | stages 3, 5, 15 | the hired crews' saw bench or stone pile on the lane: sorag saw (189,9), nashim pile (54,-14), kodesh pile (-182,-52) and saw (-153,-53) | beside it | crews.js:69 SITES | S1 | SITEFIX |
| O12-29 | stage 1 | six crews on the quarry road or its south branch (s1#5, 8, 9, 11, 13, 15), four with men in the very line of the rising outer wall (s1#2, 4, 6, 12); the merchant's logs on the road (12,-403) | beside road and wall | grid.js:223 hamon.s1; merchAt | S1 | agent 4's stage 1 table with my two small shifts |
| O12-30 | stage 5 | two men stand in one another at (71,54) and at (72,-54) | 2 amot apart | hamon.s5[7..10] | S1 | agent 4's table |
| O12-31 | stages 0 and 1 | crews on ground steeper than 1:1.3 (s0#2 (-282,-32), s0#3 (-285,114), s0#5 (-124,46), s1#10 (-229,-101)): nobody can work there | terraces or the ridge | hamon.s0, .s1 | S1 | agent 4's stage 0 and 1 tables |
| O12-32 | stages 5 and 7 | one man of s5#0, s5#2 and s7#4 stands in a wall that this stage raises (44,-58) (44,58) (-145,-60) | before it | hamon.s5[0], [2], s7[4] | S1 | agent 4's tables |
| O12-33 | stages 2 to B; photo 8, /tmp/TZ/12/r6/02-s6-street.jpg | the great paved street under the western wall, the Chuldah plaza, the causeway, the xystus and the lower city have NO address: no stall, no cart, no person | nine shops with a counter, walkers in both directions, three stalls on the plaza, a well, a potter, a coppersmith | nothing in BOOK.hamon | S1 | agent 4's city table (tested again, 2 small changes) + S-counters, P-doves, P-jars, P-bread |
| O12-34 | all props of BOOK.olam | every thing is turned at random up to 8 degrees and scaled up to 6 %: stalls can not stand in a row | a stall row has one front line | src/game/dmuyot/olam.js:27-28 (size 1 ± 0.06, yaw ± 0.15) | S2 | `fix: 1` in the extra field of the new rows: no random turn, no random size for stalls, tents, houses |
| O12-35 | stages 3 to 8; photo 7 | the carts in the courts have no ox and no man and their pole hangs in the air | the pole on a prop, a driver beside it | hamon-props.js cart | S2 | one stone under the pole; X-…-cart men (3.4, 9) of each cart |
| O12-36 | stages 3 to 8 | 25 groups stand within 16 amot of a work and vanish as soon as the child begins it | groups that stay in sight while he works | hamon.js keep zones | S2 | agent 4's tables stand farther away; 15 groups and the men of 4 machines remain |
| O12-37 | stage 4 | 7 groups and the hired crew in the way to a gate, 6 in courts that are still closed, 10 with a man on the edge of a step | free approaches | hamon.s4 | S2 | agent 4's stage 4 table; 2 closed groups remain (s4#9, s4#10) |

| O12-38 | stage B, the animal market by the Sheep Gate (from the code, not photographed) | the three animal dealers look north, their backs to their own tables, and a buyer stands 1 amah beside the dealer, behind the table; the market's north road runs through the goats' fold (20,-515) | the dealer looks over his table, the buyers stand before it | src/pens.js:155 (yaw: Math.PI), :165 people; grid.js:213 hamon.north | S1 | table PENS: yaw 0 and nine buyers before the tables (agent 11's number); R-north passes south of the folds |

| O12-39 | stage 7 (started by #stage=7; the code has no condition for the stage); /tmp/TZ/12/r7c/03-o8.jpg, 04-house7.jpg | the leftovers that agents 1, 6 and 9 reported (K1-60, O6-W12, O6-9-16, F9-31) are also read as FLOOR: stage 1's earth road hangs 6 amot over the pavement and lifts whoever stands at (-211,-146), the oxen's manger O8; stage 0's gold rope round the House hangs 15 to 20 amot over the Azarah and lifts the walkers of s7#4 at (-106,-30) and s7#7 at (-100,30) into the sky; stage 1's bare ground lies 2 amot over the paved street at (-304,342) | old works go when their stage ends | src/game/h139/world3d.js:66-67 roadRibbon; src/game/h140/world0.js:52-62 houseMark, called by sync0 in every stage | S1 | draw both only in their own stages (0 to 2), before agent 4's tables go in |

**Sum: 39 findings: 15 S0, 20 S1, 4 S2.**

## 2. The full address table of today (330)

Made by `node docs/brainstorm/tzevet/patch/bdikat-ktovot.mjs --table --md`. Half size = half width x half depth in amot before the turn. Stage 1 to 15 props of the works themselves (their own entries in BOOK.sNN) are not repeated here; the check tests against them (code ACT).

| id | kind | what | x | z | facing | half size, or radius (men) | stages | today | code place |
|---|---|---|---|---|---|---|---|---|---|
| flag:n:quarry | flag | flag of n:quarry | 59 | -430 | 0.00 | 0.4 x 0.4 | 1 | ok | grid.js:994 NIHUL_FLAGS |
| flag:n:rock | flag | flag of n:rock | -49 | -342 | 0.00 | 0.4 x 0.4 | 1 | ok | grid.js:994 NIHUL_FLAGS |
| flag:e:rock | flag | flag of e:rock | 222 | -58 | 0.00 | 0.4 x 0.4 | 1 | ok | grid.js:994 NIHUL_FLAGS |
| flag:sw:rock | flag | flag of sw:rock | -194 | 194 | 0.00 | 0.4 x 0.4 | 1 | ok | grid.js:994 NIHUL_FLAGS |
| flag:road:n | flag | flag of road:n | -117 | -293 | 0.00 | 0.4 x 0.4 | 1 | ok | grid.js:994 NIHUL_FLAGS |
| flag:road:bend | flag | flag of road:bend | -233 | -97 | 0.00 | 0.4 x 0.4 | 1 | ok | grid.js:994 NIHUL_FLAGS |
| flag:road:steep | flag | flag of road:steep | -262 | 249 | 0.00 | 0.4 x 0.4 | 1 | ok | grid.js:994 NIHUL_FLAGS |
| flag:road:e | flag | flag of road:e | 233 | -97 | 0.00 | 0.4 x 0.4 | 1 | ok | grid.js:994 NIHUL_FLAGS |
| flag:sw:wall | flag | flag of sw:wall | -291 | 334 | 0.00 | 0.4 x 0.4 | 1 | S1 LAP | grid.js:994 NIHUL_FLAGS |
| flag:s:wall | flag | flag of s:wall | 0 | 388 | 0.00 | 0.4 x 0.4 | 1 | ok | grid.js:994 NIHUL_FLAGS |
| flag:e:wall | flag | flag of e:wall | 265 | 97 | 0.00 | 0.4 x 0.4 | 1 | ok | grid.js:994 NIHUL_FLAGS |
| flag:sw:fill | flag | flag of sw:fill | -247 | 342 | 0.00 | 0.4 x 0.4 | 1 | ok | grid.js:994 NIHUL_FLAGS |
| flag:s:fill | flag | flag of s:fill | 0 | 362 | 0.00 | 0.4 x 0.4 | 1 | ok | grid.js:994 NIHUL_FLAGS |
| flag:e:fill | flag | flag of e:fill | 238 | 97 | 0.00 | 0.4 x 0.4 | 1 | ok | grid.js:994 NIHUL_FLAGS |
| site:wall | men | hired crew of the wall | 79.3 | -91.1 | path | 58.7 (12 + path) | 2 | ok | src/crews.js:69 SITES.wall |
| site:wall:pile | pile | the hired crew's stone pile | 78 | -106 | 0.00 | 2.2 x 1.8 | 2 | ok | src/crews.js:69 SITES.wall |
| site:wall:saw | saw | saw bench | 100 | -105 | 0.00 | 3.2 x 1.2 | 2 | ok | src/crews.js:69 SITES.wall |
| site:sorag | men | hired crew of the sorag | 152.3 | -25.8 | path | 100.8 (10 + path) | 3 | ok | src/crews.js:69 SITES.sorag |
| site:sorag:pile | pile | the hired crew's stone pile | 192 | 40 | 0.00 | 2.2 x 1.8 | 3 | ok | src/crews.js:69 SITES.sorag |
| site:sorag:saw | saw | saw bench | 190 | 6 | 1.57 | 3.2 x 1.2 | 3 | S1 ROAD | src/crews.js:69 SITES.sorag |
| site:gates | men | hired crew of the gates | 162.5 | 6.8 | path | 40.8 (8 + path) | 4 | S0 LAPWALL, S0 WALL | src/crews.js:69 SITES.gates |
| site:gates:pile | pile | the hired crew's stone pile | 171 | 44 | 0.00 | 2.2 x 1.8 | 4 | ok | src/crews.js:69 SITES.gates |
| site:gates:saw | saw | saw bench | 169 | -46 | 0.00 | 3.2 x 1.2 | 4 | ok | src/crews.js:69 SITES.gates |
| site:nashim | men | hired crew of the nashim | 58.6 | -17.3 | path | 49.1 (10 + path) | 5 | S0 LAPWALL, S1 WALL | src/crews.js:69 SITES.nashim |
| site:nashim:pile | pile | the hired crew's stone pile | 56 | -12 | 0.00 | 2.2 x 1.8 | 5 | S1 ROAD | src/crews.js:69 SITES.nashim |
| site:nashim:saw | saw | saw bench | 84 | 15 | 0.00 | 3.2 x 1.2 | 5 | ok | src/crews.js:69 SITES.nashim |
| site:nikanor | men | hired crew of the nikanor | 36.9 | -4.4 | path | 31.4 (8 + path) | 6 | ok | src/crews.js:69 SITES.nikanor |
| site:nikanor:pile | pile | the hired crew's stone pile | 52 | -22 | 0.00 | 2.2 x 1.8 | 6 | ok | src/crews.js:69 SITES.nikanor |
| site:nikanor:saw | saw | saw bench | 50 | 22 | 1.57 | 3.2 x 1.2 | 6 | ok | src/crews.js:69 SITES.nikanor |
| site:lishka | men | hired crew of the lishka | -85.9 | -25.4 | path | 86.2 (8 + path) | 7 | ok | src/crews.js:69 SITES.lishka |
| site:lishka:pile | pile | the hired crew's stone pile | -42 | -5 | 0.00 | 2.2 x 1.8 | 7 | ok | src/crews.js:69 SITES.lishka |
| site:lishka:saw | saw | saw bench | -58 | -4 | 1.57 | 3.2 x 1.2 | 7 | ok | src/crews.js:69 SITES.lishka |
| site:yesod | men | hired crew of the yesod | -27.3 | -15.2 | path | 26.8 (10 + path) | 8 | ok | src/crews.js:69 SITES.yesod |
| site:yesod:pile | pile | the hired crew's stone pile | -62 | -25 | 0.00 | 2.2 x 1.8 | 8 | ok | src/crews.js:69 SITES.yesod |
| site:sovev | men | hired crew of the sovev | -27.3 | -15.2 | path | 26.8 (10 + path) | 9 | ok | src/crews.js:69 SITES.sovev |
| site:sovev:pile | pile | the hired crew's stone pile | -62 | -25 | 0.00 | 2.2 x 1.8 | 9 | ok | src/crews.js:69 SITES.sovev |
| site:guf | men | hired crew of the guf | -27.3 | -15.2 | path | 26.8 (10 + path) | 10 | ok | src/crews.js:69 SITES.guf |
| site:guf:pile | pile | the hired crew's stone pile | -62 | -25 | 0.00 | 2.2 x 1.8 | 10 | ok | src/crews.js:69 SITES.guf |
| site:karnot | men | hired crew of the karnot | -27.3 | -15.2 | path | 26.8 (10 + path) | 11 | ok | src/crews.js:69 SITES.karnot |
| site:karnot:pile | pile | the hired crew's stone pile | -62 | -25 | 0.00 | 2.2 x 1.8 | 11 | ok | src/crews.js:69 SITES.karnot |
| site:kiyor | men | hired crew of the kiyor | -61.4 | 22.1 | path | 12.7 (7 + path) | 12 | ok | src/crews.js:69 SITES.kiyor |
| site:kiyor:pile | pile | the hired crew's stone pile | -51 | 34 | 0.00 | 2.2 x 1.8 | 12 | ok | src/crews.js:69 SITES.kiyor |
| site:kiyor:saw | saw | saw bench | -52 | 45 | 1.57 | 3.2 x 1.2 | 12 | ok | src/crews.js:69 SITES.kiyor |
| site:ulam | men | hired crew of the ulam | -50.1 | -12 | path | 44 (8 + path) | 13 | ok | src/crews.js:69 SITES.ulam |
| site:ulam:pile | pile | the hired crew's stone pile | -50 | 44 | 0.00 | 2.2 x 1.8 | 13 | ok | src/crews.js:69 SITES.ulam |
| site:ulam:saw | saw | saw bench | -20 | 28 | 1.57 | 3.2 x 1.2 | 13 | ok | src/crews.js:69 SITES.ulam |
| site:heichal | men | hired crew of the heichal | -122.2 | -49.2 | path | 24.3 (8 + path) | 14 | ok | src/crews.js:69 SITES.heichal |
| site:heichal:pile | pile | the hired crew's stone pile | -112 | -54 | 0.00 | 2.2 x 1.8 | 14 | ok | src/crews.js:69 SITES.heichal |
| site:heichal:saw | saw | saw bench | -99 | -55 | 0.00 | 3.2 x 1.2 | 14 | ok | src/crews.js:69 SITES.heichal |
| site:kodesh | men | hired crew of the kodesh | -164.6 | -49.4 | path | 18.7 (8 + path) | 15 | ok | src/crews.js:69 SITES.kodesh |
| site:kodesh:pile | pile | the hired crew's stone pile | -184 | -54 | 0.00 | 2.2 x 1.8 | 15 | S1 ROAD | src/crews.js:69 SITES.kodesh |
| site:kodesh:saw | saw | saw bench | -150 | -54 | 0.00 | 3.2 x 1.2 | 15 | S1 ROAD | src/crews.js:69 SITES.kodesh |
| old crane:har | crane | the site's own crane (old model) | 270 | 72 | 1.57 | 2.6 x 2.6 | 1 | ok | src/stages.js:42 DEF.har.crane |
| old crane:wall | crane | the site's own crane (old model) | 44 | -96 | 0.00 | 2.6 x 2.6 | 2 | ok | src/stages.js:42 DEF.wall.crane |
| old crane:sorag | crane | the site's own crane (old model) | 96 | -104 | 0.00 | 2.6 x 2.6 | 3 | ok | src/stages.js:42 DEF.sorag.crane |
| old crane:gates | crane | the site's own crane (old model) | 143 | 6 | 1.57 | 2.6 x 2.6 | 4 | ok | src/stages.js:42 DEF.gates.crane |
| old crane:nashim | crane | the site's own crane (old model) | 88 | -14 | 2.47 | 2.6 x 2.6 | 5 | ok | src/stages.js:42 DEF.nashim.crane |
| old crane:nikanor | crane | the site's own crane (old model) | 3 | -7 | 1.57 | 2.6 x 2.6 | 6 | ok | src/stages.js:42 DEF.nikanor.crane |
| old crane:lishka | crane | the site's own crane (old model) | -160 | -44 | 3.14 | 2.6 x 2.6 | 7 | ok | src/stages.js:42 DEF.lishka.crane |
| old crane:yesod | crane | the site's own crane (old model) | -13 | -31 | -0.76 | 2.6 x 2.6 | 8 | S1 LAP, S1 ROAD, S1 STEP | src/stages.js:42 DEF.yesod.crane |
| old crane:sovev | crane | the site's own crane (old model) | -13 | -31 | -0.76 | 2.6 x 2.6 | 9 | S1 ROAD, S1 SIGHT, S1 STEP | src/stages.js:42 DEF.sovev.crane |
| old crane:guf | crane | the site's own crane (old model) | -13 | -31 | -0.76 | 2.6 x 2.6 | 10 | S1 ROAD, S1 STEP | src/stages.js:42 DEF.guf.crane |
| old crane:karnot | crane | the site's own crane (old model) | -13 | -31 | -0.76 | 2.6 x 2.6 | 11 | S1 ROAD, S1 STEP | src/stages.js:42 DEF.karnot.crane |
| old crane:kiyor | crane | the site's own crane (old model) | -63 | 30 | 3.14 | 2.6 x 2.6 | 12 | S1 SIGHT | src/stages.js:42 DEF.kiyor.crane |
| old crane:ulam | crane | the site's own crane (old model) | -84 | -30 | 1.57 | 2.6 x 2.6 | 13 | ok | src/stages.js:42 DEF.ulam.crane |
| old crane:heichal | crane | the site's own crane (old model) | -104 | -26 | 3.14 | 2.6 x 2.6 | 14 | ok | src/stages.js:42 DEF.heichal.crane |
| old crane:kodesh | crane | the site's own crane (old model) | -168 | -26 | 3.14 | 2.6 x 2.6 | 15 | ok | src/stages.js:42 DEF.kodesh.crane |
| machane:1 | plot | builders' camp, plot 1 | -278 | -330 | 0.00 | 14 x 14 | 1-15, B | S1 WALL | grid.js camp() |
| machane:2 | plot | builders' camp, plot 2 | -278 | -362 | 0.00 | 14 x 14 | 1-15, B | S1 WALL | grid.js camp() |
| machane:3 | plot | builders' camp, plot 3 | -278 | -394 | 0.00 | 14 x 14 | 1-15, B | S1 WALL | grid.js camp() |
| machane:4 | plot | builders' camp, plot 4 | -278 | -426 | 0.00 | 14 x 14 | 1-15, B | S1 WALL | grid.js camp() |
| machane:5 | plot | builders' camp, plot 5 | -278 | -458 | 0.00 | 14 x 14 | 1-15, B | S1 WALL | grid.js camp() |
| machane:6 | plot | builders' camp, plot 6 | -246 | -330 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:7 | plot | builders' camp, plot 7 | -246 | -362 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:8 | plot | builders' camp, plot 8 | -246 | -394 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:9 | plot | builders' camp, plot 9 | -246 | -426 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:10 | plot | builders' camp, plot 10 | -246 | -458 | 0.00 | 14 x 14 | 1-15, B | S1 WALL | grid.js camp() |
| machane:unload | bay | the camp's unloading bay | -262 | -307 | 0.00 | 4 x 3 | 1-15, B | S1 WALL | grid.js camp() |
| pens:dove 0 | stall | dove table with cages | 99 | -512 | 0.00 | 1.1 x 2.5 | B | ok | src/pens.js:100-171 |
| pens:dove 1 | stall | dove table with cages | 99 | -525 | 0.00 | 1.1 x 2.5 | B | ok | src/pens.js:100-171 |
| pens:dove 2 | stall | dove table with cages | 113 | -514 | 0.00 | 1.1 x 2.5 | B | ok | src/pens.js:100-171 |
| pens:dealer 0 | stall | awning of an animal dealer | 126 | -514.5 | 0.00 | 2.6 x 2.1 | B | ok | src/pens.js:100-171 |
| pens:dealer 1 | stall | awning of an animal dealer | 140 | -514.5 | 0.00 | 2.6 x 2.1 | B | ok | src/pens.js:100-171 |
| pens:dealer 2 | stall | awning of an animal dealer | 133 | -529 | 0.00 | 2.6 x 2.1 | B | ok | src/pens.js:100-171 |
| pens:fold sheepA | fold | fold for lamb, ram | 34.3 | -554.7 | 0.00 | 13.8 x 14.8 | B | ok | src/pens.js:100-171 |
| pens:fold sheepB | fold | fold for lamb, ram | 63.5 | -554.7 | 0.00 | 15.5 x 14.8 | B | ok | src/pens.js:100-171 |
| pens:fold goats | fold | fold for goat | 34.3 | -520.2 | 0.00 | 13.8 x 14.8 | B | S1 LAP | src/pens.js:100-171 |
| pens:fold sheepC | fold | fold for lamb, goat | 63.5 | -520.2 | 0.00 | 15.5 x 14.8 | B | ok | src/pens.js:100-171 |
| pens:fold bulls | fold | fold for bull, calf | 106 | -553.7 | 0.00 | 15 x 15.8 | B | ok | src/pens.js:100-171 |
| pens:fold rams | fold | fold for ram, lamb, calf | 135.3 | -553.7 | 0.00 | 14.3 x 15.8 | B | ok | src/pens.js:100-171 |
| pens:fold market0 | fold | fold for lamb, ram | 126 | -509.3 | 0.00 | 1.8 x 1.3 | B | ok | src/pens.js:100-171 |
| pens:fold market1 | fold | fold for goat, lamb, calf | 139.8 | -509.3 | 0.00 | 1.8 x 1.3 | B | ok | src/pens.js:100-171 |
| pens:fold market2 | fold | fold for lamb, calf, goat | 138.6 | -529 | 0.00 | 1.8 x 1.3 | B | ok | src/pens.js:100-171 |
| pens:dove 0 men | men | dove seller | 100.9 | -512 | -1.57 | 1 (1) | B | ok | src/pens.js:100-171 |
| pens:dove 1 men | men | dove seller | 100.9 | -525 | -1.57 | 1 (1) | B | ok | src/pens.js:100-171 |
| pens:dove 2 men | men | dove seller | 114.9 | -514 | -1.57 | 1 (1) | B | ok | src/pens.js:100-171 |
| pens:dealer 0 men | men | animal dealer and buyers | 126.5 | -513.6 | group | 5.7 (3) | B | ok | src/pens.js:100-171 |
| pens:dealer 1 men | men | animal dealer and buyers | 140.7 | -516.4 | group | 1 (2) | B | ok | src/pens.js:100-171 |
| pens:dealer 2 men | men | animal dealer and buyers | 134.6 | -530.9 | group | 1.7 (2) | B | ok | src/pens.js:100-171 |
| pens:shepherd 0 | men | shepherd in the pens | 85 | -520 | 0.30 | 1 (1) | B | ok | src/pens.js:100-171 |
| pens:shepherd 1 | men | shepherd in the pens | 62 | -548 | -2.40 | 1 (1) | B | ok | src/pens.js:100-171 |
| pens:shepherd 2 | men | shepherd in the pens | 105 | -545 | 2.80 | 1 (1) | B | ok | src/pens.js:100-171 |
| pens:shepherd 3 | men | shepherd in the pens | 34 | -520 | 1.20 | 1 (1) | B | ok | src/pens.js:100-171 |
| pens:shepherd 4 | men | shepherd in the pens | 86 | -560 | 3.10 | 1 (1) | B | ok | src/pens.js:100-171 |
| shuk:0 | stall | k01-duchan-dagim | -30 | -529 | 0.00 | 4.3 x 4.1 | 0-15, B | ok | grid.js:163 BOOK.olam.shuk |
| shuk:1 | stall | k02-duchan-kadim | -13 | -529 | 0.15 | 3.7 x 2.3 | 0-15, B | S1 LAP | grid.js:163 BOOK.olam.shuk |
| shuk:2 | goods | k17-sakei-tvua | -1 | -527.5 | 0.60 | 2.2 x 2.1 | 0-15, B | S1 LAP | grid.js:163 BOOK.olam.shuk |
| shuk:3 | goods | k06-kad-cheres-atik | -6.5 | -524 | 0.40 | 0.5 x 0.5 | 0-15, B | ok | grid.js:163 BOOK.olam.shuk |
| shuk:4 | goods | k09-sal-netzarim | -23.5 | -524 | 1.20 | 0.5 x 0.5 | 0-15, B | S1 LAP | grid.js:163 BOOK.olam.shuk |
| shuk:5 | goods | k07-klei-cheres | -20 | -512 | 3.14 | 1.2 x 0.8 | 0-15, B | ok | grid.js:163 BOOK.olam.shuk |
| shuk:6 | goods | k08-kad-mechuse | -35 | -512.5 | 2.10 | 0.8 x 0.8 | 0-15, B | ok | grid.js:163 BOOK.olam.shuk |
| shuk:7 | goods | k06-kad-cheres-atik | -33 | -511 | 0.90 | 0.5 x 0.5 | 0-15, B | ok | grid.js:163 BOOK.olam.shuk |
| shuk:8 | donkey | k12-chamor | 5 | -514 | -1.20 | 0.9 x 1.4 | 0-15, B | ok | grid.js:163 BOOK.olam.shuk |
| shuk:9 | donkey | k14-chamor-masa | 9 | -523 | -1.90 | 1 x 1.5 | 0-15, B | ok | grid.js:163 BOOK.olam.shuk |
| shuk:10 | cart | k04-agalat-shvarim-katzir | -50 | -519 | -1.57 | 5 x 2.2 | 0-15, B | S1 LAP | grid.js:163 BOOK.olam.shuk |
| shuk:11 | goods | k18-sak | 2 | -511.5 | 0.30 | 0.4 x 0.4 | 0-15, B | ok | grid.js:163 BOOK.olam.shuk |
| camp-yard:0 | workshop | k03-beit-melacha | -276 | -494 | 3.14 | 6.8 x 6.7 | 0-15, B | S0 WALL, S1 OVER | grid.js:169 BOOK.olam.camp |
| camp-yard:1 | goods | k10-sal-gavoha | -268 | -490.5 | 0.50 | 0.5 x 0.5 | 0-15, B | S0 WALL | grid.js:169 BOOK.olam.camp |
| camp-yard:2 | goods | k10-sal-gavoha | -266.5 | -492.5 | 2.20 | 0.5 x 0.5 | 0-15, B | S0 WALL | grid.js:169 BOOK.olam.camp |
| camp-yard:3 | goods | k18-sak | -264.5 | -489.5 | 1.10 | 0.4 x 0.4 | 0-15, B | S0 WALL | grid.js:169 BOOK.olam.camp |
| camp-yard:4 | goods | k18-sak | -263 | -490.8 | 2.40 | 0.4 x 0.4 | 0-15, B | S0 WALL | grid.js:169 BOOK.olam.camp |
| camp-yard:5 | goods | k08-kad-mechuse | -270 | -488.5 | 0.20 | 0.8 x 0.8 | 0-15, B | S0 WALL | grid.js:169 BOOK.olam.camp |
| camp-yard:6 | goods | k07-klei-cheres | -284 | -489 | 1.40 | 1.2 x 0.8 | 0-15, B | S0 WALL | grid.js:169 BOOK.olam.camp |
| camp-yard:7 | cart | k05-agalat-shvarim-etzim | -248 | -492 | 1.57 | 4.3 x 2.2 | 0-15, B | S0 WALL | grid.js:169 BOOK.olam.camp |
| kfar:0 | well | k19-beer-even | -42 | -514 | 0.30 | 3 x 3 | 0-15, B | S1 LAP | grid.js:183 BOOK.olam.kfar |
| kfar:1 | mill | k37-rechayim-gdolot | 7 | -532 | 1.10 | 2.9 x 2.7 | 0-15, B | ok | grid.js:183 BOOK.olam.kfar |
| kfar:2 | house | k20-bayit-even | -32 | -561 | 3.14 | 11.4 x 7.1 | 0-15, B | S1 LAP | grid.js:183 BOOK.olam.kfar |
| kfar:3a | house | k21-bayit-chatzer (wing a) | -4 | -564 | 3.14 | 4.2 x 5.1 | 0-15, B | ok | grid.js:183 BOOK.olam.kfar |
| kfar:3b | house | k21-bayit-chatzer (wing b) | -4 | -564 | 3.14 | 5 x 6 | 0-15, B | ok | grid.js:183 BOOK.olam.kfar |
| kfar:4 | mill | k38-rechayim-yad | -16 | -553 | 0.60 | 0.8 x 0.8 | 0-15, B | ok | grid.js:183 BOOK.olam.kfar |
| kfar:5 | donkey | k13-chamor-ritma | -55 | -525 | 1.40 | 0.5 x 1.8 | 0-15, B | ok | grid.js:183 BOOK.olam.kfar |
| kfar:6 | tent | k39-ohel-pasim | 320 | -210 | 0.50 | 7.7 x 5.9 | 0-15, B | S1 SLOPE | grid.js:183 BOOK.olam.kfar |
| kfar:7 | tent | k41-ohel-shachor | 338 | -190 | 2.00 | 7.6 x 4.1 | 0-15, B | S1 SLOPE | grid.js:183 BOOK.olam.kfar |
| derech:0 | tree | k11-etz-zayit | 290 | -250 | 0.00 | 0.9 x 0.9 | 0-15, B | ok | grid.js:174 BOOK.olam.derech |
| derech:1 | tree | k11-etz-zayit | 300 | -200 | 1.70 | 0.9 x 0.9 | 0-15, B | ok | grid.js:174 BOOK.olam.derech |
| derech:2 | tree | k11-etz-zayit | 288 | -150 | 3.40 | 0.9 x 0.9 | 0-15, B | ok | grid.js:174 BOOK.olam.derech |
| derech:3 | tree | k11-etz-zayit | 305 | -90 | 5.10 | 0.9 x 0.9 | 0-15, B | ok | grid.js:174 BOOK.olam.derech |
| derech:4 | tree | k11-etz-zayit | 292 | 140 | 6.80 | 0.9 x 0.9 | 0-15, B | ok | grid.js:174 BOOK.olam.derech |
| derech:5 | tree | k11-etz-zayit | 300 | 200 | 8.50 | 0.9 x 0.9 | 0-15, B | ok | grid.js:174 BOOK.olam.derech |
| derech:6 | tree | k11-etz-zayit | 310 | 260 | 10.20 | 0.9 x 0.9 | 0-15, B | ok | grid.js:174 BOOK.olam.derech |
| derech:7 | tree | k11-etz-zayit | 288 | 320 | 11.90 | 0.9 x 0.9 | 0-15, B | ok | grid.js:174 BOOK.olam.derech |
| kidron:0 | tree | k15-dekel-tamar | 335 | -40 | 0.00 | 0.8 x 0.8 | 0-15, B | ok | grid.js:174 BOOK.olam.kidron |
| kidron:1 | tree | k15-dekel-tamar | 345 | 20 | 2.30 | 0.8 x 0.8 | 0-15, B | ok | grid.js:174 BOOK.olam.kidron |
| kidron:2 | tree | k15-dekel-tamar | 332 | 80 | 4.60 | 0.8 x 0.8 | 0-15, B | ok | grid.js:174 BOOK.olam.kidron |
| kidron:3 | tree | k15-dekel-tamar | 350 | -110 | 6.90 | 0.8 x 0.8 | 0-15, B | ok | grid.js:174 BOOK.olam.kidron |
| kidron:4 | tree | k15-dekel-tamar | 355 | 60 | 9.20 | 0.8 x 0.8 | 0-15, B | ok | grid.js:174 BOOK.olam.kidron |
| peirot:0 | tree | k95-etz-teena | 296 | -30 | 0.40 | 0.7 x 0.7 | 0-15, B | ok | grid.js:174 BOOK.olam.peirot |
| peirot:1 | tree | k96-etz-rimon | 284 | 30 | 1.90 | 0.7 x 0.7 | 0-15, B | S1 GATE | grid.js:174 BOOK.olam.peirot |
| peirot:2 | tree | k95-etz-teena | 303 | 100 | 3.10 | 0.7 x 0.7 | 0-15, B | ok | grid.js:174 BOOK.olam.peirot |
| peirot:3 | tree | k96-etz-rimon | 297 | 170 | 0.80 | 0.7 x 0.7 | 0-15, B | ok | grid.js:174 BOOK.olam.peirot |
| peirot:4 | tree | k95-etz-teena | 286 | 230 | 2.20 | 0.7 x 0.7 | 0-15, B | ok | grid.js:174 BOOK.olam.peirot |
| peirot:5 | tree | k96-etz-rimon | 302 | -120 | 4.00 | 0.7 x 0.7 | 0-15, B | ok | grid.js:174 BOOK.olam.peirot |
| peirot:6 | tree | k96-etz-rimon | 312 | -170 | 5.10 | 0.7 x 0.7 | 0-15, B | ok | grid.js:174 BOOK.olam.peirot |
| peirot:7 | tree | k95-etz-teena | 296 | 290 | 1.30 | 0.7 x 0.7 | 0-15, B | ok | grid.js:174 BOOK.olam.peirot |
| sell:0 | men | fish seller | -30 | -526.5 | 0.00 | 1 (1) | 0-15, B | ok | grid.js:207 hamon.sell |
| sell:1 | men | pottery seller | -13 | -526.5 | 0.15 | 1 (1) | 0-15, B | ok | grid.js:207 hamon.sell |
| sell:2 | men | grain seller | -1 | -524.5 | 2.83 | 1 (1) | 0-15, B | ok | grid.js:207 hamon.sell |
| buy | men | the buyers | -16.6 | -520 | path | 43.4 (0 + path) | 0-15, B | ok | grid.js:208 hamon.buy |
| well:0 | men | woman at the well | -40.6 | -514.6 | -1.20 | 1 (1) | 0-15, B | S0 INTHING | grid.js:209 hamon.well |
| well:1 | men | woman at the well | -43.2 | -512.8 | 2.30 | 1 (1) | 0-15, B | S0 INTHING | grid.js:209 hamon.well |
| mill:0 | men | miller | 7 | -529.6 | 3.14 | 1 (1) | 0-15, B | S0 INTHING | grid.js:210 hamon.mill |
| mill:1 | men | miller | -16 | -551.5 | 3.14 | 1 (1) | 0-15, B | ok | grid.js:210 hamon.mill |
| porter | men | porters | -23.4 | -521 | path | 24.9 (0 + path) | 0-15, B | ok | grid.js:211 hamon.porter |
| village | men | village walkers | -16.4 | -543.2 | path | 21.3 (0 + path) | 0-15, B | ok | grid.js:212 hamon.village |
| north | men | the north road to the Sheep Gate | 142 | -453.8 | path | 140.9 (0 + path) | 0-15, B | S0 LAPWALL | grid.js:213 hamon.north |
| kidron | men | the Kidron road | 298.8 | 2.5 | path | 277.6 (0 + path) | 0-15, B | ok | grid.js:214 hamon.kidron |
| tent-man:0 | men | pilgrim at his tent | 326 | -206 | 0.50 | 1 (1) | 0-15, B | S1 SLOPE | grid.js:215 hamon.tents |
| tent-man:1 | men | pilgrim at his tent | 333 | -194 | 2.60 | 1 (1) | 0-15, B | S0 INTHING, S1 SLOPE | grid.js:215 hamon.tents |
| s1#0 | men | crew of stage 1 | 65.8 | -465.9 | path | 17.6 (7 + path) | 0-5 | S0 LAPWALL, S0 ROOF | grid.js:223 hamon.s1[0] |
| s1#1 | men | crew of stage 1 | -114 | -294 | path | 2.8 (2 + path) | 1 | ok | grid.js:223 hamon.s1[1] |
| s1#2 | men | crew of stage 1 | -1 | 395.1 | path | 14.5 (7 + path) | 1 | S1 WALL | grid.js:223 hamon.s1[2] |
| s1#3 | men | crew of stage 1 | 245 | 107 | path | 5.1 (2 + path) | 1 | ok | grid.js:223 hamon.s1[3] |
| s1#4 | men | crew of stage 1 | -290.8 | 333.8 | path | 14.7 (7 + path) | 1 | S1 WALL | grid.js:223 hamon.s1[4] |
| s1#5 | men | crew of stage 1 | -258.2 | 244 | path | 15.5 (4 + path) | 1 | S1 ROAD | grid.js:223 hamon.s1[5] |
| s1#6 | men | crew of stage 1 | -293.9 | 328.1 | path | 13.6 (7 + path) | 1 | S1 WALL | grid.js:223 hamon.s1[6] |
| s1#7 | men | crew of stage 1 | -245.2 | 342 | path | 8.3 (4 + path) | 1 | ok | grid.js:223 hamon.s1[7] |
| s1#8 | men | crew of stage 1 | -223.1 | 172 | path | 13.2 (7 + path) | 1 | S1 ROAD | grid.js:223 hamon.s1[8] |
| s1#9 | men | crew of stage 1 | -165.3 | 234 | path | 8 (3 + path) | 1 | S1 ROAD | grid.js:223 hamon.s1[9] |
| s1#10 | men | crew of stage 1 | -224.8 | -105.2 | path | 11.9 (8 + path) | 1 | S0 INTHING, S1 SLOPE | grid.js:223 hamon.s1[10] |
| s1#11 | men | crew of stage 1 | 0 | 362 | path | 7.2 (3 + path) | 1 | S1 ROAD | grid.js:223 hamon.s1[11] |
| s1#12 | men | crew of stage 1 | 264.6 | 98.6 | path | 15.2 (7 + path) | 1 | S1 WALL | grid.js:223 hamon.s1[12] |
| s1#13 | men | crew of stage 1 | 35.7 | -422.3 | path | 17.5 (7 + path) | 0-5 | S1 ROAD | grid.js:223 hamon.s1[13] |
| s1#14 | men | crew of stage 1 | 70.2 | -413.8 | path | 11.9 (8 + path) | 0-5 | ok | grid.js:223 hamon.s1[14] |
| s1#15 | men | crew of stage 1 | 33.9 | -414.1 | path | 11.6 (7 + path) | 0-5 | S1 ROAD | grid.js:223 hamon.s1[15] |
| s1#16 | men | crew of stage 1 | 56.1 | -414.1 | path | 11.6 (7 + path) | 0-5 | ok | grid.js:223 hamon.s1[16] |
| s1#17 | men | crew of stage 1 | -119.7 | -278.7 | path | 5.5 (3 + path) | 1 | ok | grid.js:223 hamon.s1[17] |
| s1#18 | men | crew of stage 1 | -150.1 | -276 | path | 11.1 (7 + path) | 1 | ok | grid.js:223 hamon.s1[18] |
| s1#19 | men | crew of stage 1 | -129 | -235 | path | 3.6 (2 + path) | 1 | ok | grid.js:223 hamon.s1[19] |
| s0#0 | men | crew of stage 0 | 254.2 | -102.7 | path | 11.9 (6 + path) | 0 | ok | grid.js hamon.s0[0] |
| s0#1 | men | crew of stage 0 | 250 | 60 | path | 12.9 (6 + path) | 0 | ok | grid.js hamon.s0[1] |
| s0#2 | men | crew of stage 0 | -282 | -37.9 | group | 13.3 (7) | 0 | S1 SLOPE | grid.js hamon.s0[2] |
| s0#3 | men | crew of stage 0 | -279.4 | 118.9 | group | 11 (7) | 0 | S1 SLOPE | grid.js hamon.s0[3] |
| s0#4 | men | crew of stage 0 | -117.9 | 382 | group | 13.3 (7) | 0 | ok | grid.js hamon.s0[4] |
| s0#5 | men | crew of stage 0 | -119.9 | 52.4 | path | 11.2 (6 + path) | 0 | S1 SLOPE | grid.js hamon.s0[5] |
| s0#6 | men | crew of stage 0 | -251.1 | 330.3 | path | 13 (7 + path) | 0 | ok | grid.js hamon.s0[6] |
| s0#7 | men | crew of stage 0 | -198.7 | 240.7 | group | 13.5 (8) | 0 | ok | grid.js hamon.s0[7] |
| s0#8 | men | crew of stage 0 | 60 | 382 | path | 11.2 (6 + path) | 0 | ok | grid.js hamon.s0[8] |
| s0#9 | men | crew of stage 0 | -241.1 | -330.6 | path | 11.8 (7 + path) | 0 | ok | grid.js hamon.s0[9] |
| s0#10 | men | crew of stage 0 | -290 | 352.1 | path | 13.3 (7 + path) | 0 | ok | grid.js hamon.s0[10] |
| s0#11 | men | crew of stage 0 | -292 | 302.1 | group | 13.3 (7) | 0 | ok | grid.js hamon.s0[11] |
| s0#12 | men | crew of stage 0 | -259.9 | 392 | group | 13.3 (7) | 0 | ok | grid.js hamon.s0[12] |
| s0#13 | men | crew of stage 0 | -262 | 334 | path | 11.2 (6 + path) | 0 | ok | grid.js hamon.s0[13] |
| s0#14 | men | crew of stage 0 | -238 | 372 | group | 11 (8) | 0 | ok | grid.js hamon.s0[14] |
| s0#15 | men | crew of stage 0 | -223.9 | 330 | path | 13.3 (7 + path) | 0 | ok | grid.js hamon.s0[15] |
| s2#0 | men | crew of stage 2 | -214.6 | -41.1 | group | 11 (7) | 2 | ok | grid.js hamon.s2[0] |
| s2#1 | men | crew of stage 2 | -212 | 42.1 | path | 13.3 (7 + path) | 2 | ok | grid.js hamon.s2[1] |
| s2#2 | men | crew of stage 2 | -110 | -98 | group | 12 (8) | 2 | ok | grid.js hamon.s2[2] |
| s2#3 | men | crew of stage 2 | -37.9 | -96 | path | 13.3 (7 + path) | 2 | ok | grid.js hamon.s2[3] |
| s2#4 | men | crew of stage 2 | -141.1 | 96.6 | group | 11 (7) | 2 | ok | grid.js hamon.s2[4] |
| s2#5 | men | crew of stage 2 | -60.1 | 97.1 | path | 9.9 (6 + path) | 2 | ok | grid.js hamon.s2[5] |
| s2#6 | men | crew of stage 2 | 28.9 | -57.4 | path | 11 (7 + path) | 2 | S0 LAPWALL | grid.js hamon.s2[6] |
| s2#7 | men | crew of stage 2 | 32.1 | 60 | group | 13.3 (7) | 2 | ok | grid.js hamon.s2[7] |
| s3#0 | men | crew of stage 3 | 180 | -47.9 | path | 13.3 (7 + path) | 3 | ok | grid.js hamon.s3[0] |
| s3#1 | men | crew of stage 3 | 180 | 52.1 | group | 13.3 (7) | 3 | ok | grid.js hamon.s3[1] |
| s3#2 | men | crew of stage 3 | 198 | 20 | group | 11 (8) | 3 | S1 ROAD | grid.js hamon.s3[2] |
| s3#3 | men | crew of stage 3 | 150 | -60 | path | 11.2 (6 + path) | 3 | ok | grid.js hamon.s3[3] |
| s3#4 | men | crew of stage 3 | 150 | 62.1 | group | 13.3 (7) | 3 | ok | grid.js hamon.s3[4] |
| s3#5 | men | crew of stage 3 | -57.9 | -100 | path | 13.3 (7 + path) | 3 | ok | grid.js hamon.s3[5] |
| s3#6 | men | crew of stage 3 | 60 | -100 | group | 11.2 (6) | 3 | ok | grid.js hamon.s3[6] |
| s3#7 | men | crew of stage 3 | -57.9 | 100 | group | 13.3 (7) | 3 | ok | grid.js hamon.s3[7] |
| s3#8 | men | crew of stage 3 | 54 | 100 | group | 11 (8) | 3 | ok | grid.js hamon.s3[8] |
| s3#9 | men | crew of stage 3 | -222 | 2.1 | path | 13.3 (7 + path) | 3 | ok | grid.js hamon.s3[9] |
| s4#0 | men | crew of stage 4 | -71.9 | -88 | path | 13.3 (7 + path) | 4 | S0 HOOK | grid.js hamon.s4[0] |
| s4#1 | men | crew of stage 4 | -98 | -94 | group | 11 (8) | 4 | ok | grid.js hamon.s4[1] |
| s4#2 | men | crew of stage 4 | -35.9 | -88 | group | 13.3 (7) | 4 | ok | grid.js hamon.s4[2] |
| s4#3 | men | crew of stage 4 | -125.9 | -88 | group | 13.3 (7) | 4 | ok | grid.js hamon.s4[3] |
| s4#4 | men | crew of stage 4 | -157.9 | -86 | group | 13.3 (7) | 4 | ok | grid.js hamon.s4[4] |
| s4#5 | men | crew of stage 4 | -35.9 | 88 | group | 13.3 (7) | 4 | ok | grid.js hamon.s4[5] |
| s4#6 | men | crew of stage 4 | -115.9 | 88 | path | 13.3 (7 + path) | 4 | ok | grid.js hamon.s4[6] |
| s4#7 | men | crew of stage 4 | -160 | 88 | group | 11.2 (6) | 4 | ok | grid.js hamon.s4[7] |
| s4#8 | men | crew of stage 4 | 18 | 22 | group | 11 (8) | 4 | ok | grid.js hamon.s4[8] |
| s4#9 | men | crew of stage 4 | 160 | 16.1 | group | 13.3 (7) | 4 | ok | grid.js hamon.s4[9] |
| s4#10 | men | crew of stage 4 | -53.9 | -58 | group | 13.3 (7) | 4 | ok | grid.js hamon.s4[10] |
| s4#11 | men | crew of stage 4 | -17.9 | -58 | group | 13.3 (7) | 4 | ok | grid.js hamon.s4[11] |
| s4#12 | men | crew of stage 4 | -44 | -48 | group | 11 (8) | 4 | ok | grid.js hamon.s4[12] |
| s4#13 | men | crew of stage 4 | -107.9 | -58 | group | 13.3 (7) | 4 | ok | grid.js hamon.s4[13] |
| s4#14 | men | crew of stage 4 | -53.9 | 58 | group | 13.3 (7) | 4 | ok | grid.js hamon.s4[14] |
| s4#15 | men | crew of stage 4 | -20 | 58 | group | 11.2 (6) | 4 | ok | grid.js hamon.s4[15] |
| s5#0 | men | crew of stage 5 | 42.1 | -58 | group | 13.3 (7) | 5 | S1 WALL | grid.js hamon.s5[0] |
| s5#1 | men | crew of stage 5 | 102.1 | -58 | group | 13.3 (7) | 5 | ok | grid.js hamon.s5[1] |
| s5#2 | men | crew of stage 5 | 42.1 | 58 | group | 13.3 (7) | 5 | S1 ROAD, S1 WALL | grid.js hamon.s5[2] |
| s5#3 | men | crew of stage 5 | 100 | 58 | group | 13 (8) | 5 | ok | grid.js hamon.s5[3] |
| s5#4 | men | crew of stage 5 | 124 | -36 | path | 11.2 (6 + path) | 5 | S0 LAPWALL | grid.js hamon.s5[4] |
| s5#5 | men | crew of stage 5 | 72.1 | 30 | path | 13.3 (7 + path) | 5 | ok | grid.js hamon.s5[5] |
| s5#6 | men | crew of stage 5 | 123.3 | -40 | path | 14.5 (7 + path) | 5 | ok | grid.js hamon.s5[6] |
| s5#7 | men | crew of stage 5 | 66.1 | -54 | group | 13.3 (7) | 5 | S1 OVER | grid.js hamon.s5[7] |
| s5#8 | men | crew of stage 5 | 84 | -54 | group | 13 (8) | 5 | ok | grid.js hamon.s5[8] |
| s5#9 | men | crew of stage 5 | 66.1 | 54 | group | 13.3 (7) | 5 | S1 ROAD | grid.js hamon.s5[9] |
| s5#10 | men | crew of stage 5 | 84 | 54 | group | 13 (8) | 5 | S1 OVER | grid.js hamon.s5[10] |
| s5#11 | men | crew of stage 5 | 73.5 | 34 | group | 13.5 (8) | 5 | ok | grid.js hamon.s5[11] |
| s5#12 | men | crew of stage 5 | 62 | 26.1 | group | 13.3 (7) | 5 | ok | grid.js hamon.s5[12] |
| s5#13 | men | crew of stage 5 | 116.2 | -46 | path | 9 (6 + path) | 5 | S0 LAPWALL | grid.js hamon.s5[13] |
| s5#14 | men | crew of stage 5 | 118.2 | -30 | path | 9 (6 + path) | 5 | S0 LAPWALL | grid.js hamon.s5[14] |
| s6#0 | men | crew of stage 6 | 63.6 | 12.3 | group | 11.6 (8) | 6 | S1 ROAD | grid.js hamon.s6[0] |
| s6#1 | men | crew of stage 6 | 39.6 | -18.4 | group | 8.7 (7) | 6 | ok | grid.js hamon.s6[1] |
| s6#2 | men | crew of stage 6 | 38 | -10.2 | path | 9 (6 + path) | 6 | ok | grid.js hamon.s6[2] |
| s6#3 | men | crew of stage 6 | -0.2 | -18.9 | group | 11.1 (7) | 6 | S0 WALL | grid.js hamon.s6[3] |
| s6#4 | men | crew of stage 6 | -0.2 | 18.9 | group | 11.1 (7) | 6 | S0 WALL | grid.js hamon.s6[4] |
| s6#5 | men | crew of stage 6 | 112 | 9.8 | path | 9 (6 + path) | 6 | ok | grid.js hamon.s6[5] |
| s7#0 | men | crew of stage 7 | -88.2 | 52.9 | group | 11.1 (7) | 7 | ok | grid.js hamon.s7[0] |
| s7#1 | men | crew of stage 7 | -70.2 | 52 | group | 11 (7) | 7 | ok | grid.js hamon.s7[1] |
| s7#2 | men | crew of stage 7 | -139 | 52 | group | 11 (8) | 7 | ok | grid.js hamon.s7[2] |
| s7#3 | men | crew of stage 7 | -117 | 48.2 | path | 9 (6 + path) | 7 | S0 INTHING | grid.js hamon.s7[3] |
| s7#4 | men | crew of stage 7 | -148.2 | -61.1 | group | 11.1 (7) | 7 | S0 HOOK, S1 WALL | grid.js hamon.s7[4] |
| s8#0 | men | crew of stage 8 | -61.5 | -27.5 | group | 8.8 (6) | 8 | S0 INTHING | grid.js hamon.s8[0] |
| s8#1 | men | crew of stage 8 | -12 | -26.2 | path | 9 (6 + path) | 8 | S0 INTHING, S1 ROAD | grid.js hamon.s8[1] |
| s8#2 | men | crew of stage 8 | -12 | 21.8 | path | 9 (6 + path) | 8 | S0 HOOK, S0 INTHING, S1 ROAD | grid.js hamon.s8[2] |
| s8#3 | men | crew of stage 8 | -55.3 | 18 | group | 10.1 (7) | 8 | ok | grid.js hamon.s8[3] |
| s8#4 | men | crew of stage 8 | -17.7 | -21.5 | group | 10.2 (7) | 8 | S0 HOOK | grid.js hamon.s8[4] |
| m3:crane:0 | crane | crane | 128 | 56 | 3.14 | 3.4 x 7 | 3 | ok | grid.js:284 hamon.props[0] |
| m3:crane:1 | crane | crane | -172 | -52 | 0.00 | 3.4 x 7 | 3 | ok | grid.js:284 hamon.props[1] |
| m3:crane:2 | crane | crane | 128 | -56 | 0.00 | 3.4 x 7 | 3 | ok | grid.js:284 hamon.props[2] |
| m3:beams:3 | beams | beams | 140 | 62 | 0.00 | 6.4 x 1.7 | 3 | S0 WALL | grid.js:284 hamon.props[3] |
| m3:beams:4 | beams | beams | -60 | 88 | 0.00 | 6.4 x 1.7 | 3 | S1 STEP | grid.js:284 hamon.props[4] |
| m3:beams:5 | beams | beams | 60 | -88 | 0.00 | 6.4 x 1.7 | 3 | S1 STEP | grid.js:284 hamon.props[5] |
| m3:cart:6 | cart | cart | 140 | 100 | 1.57 | 2.6 x 5.9 | 3 | ok | grid.js:284 hamon.props[6] |
| m3:cart:7 | cart | cart | -140 | -100 | 1.57 | 2.6 x 5.9 | 3 | ok | grid.js:284 hamon.props[7] |
| m3:cart:8 | cart | cart | 196 | 30 | 0.00 | 2.6 x 5.9 | 3 | ok | grid.js:284 hamon.props[8] |
| m4:crane:9 | crane | crane | -74 | -100 | 0.00 | 3.4 x 7 | 4 | S1 SIGHT | grid.js:284 hamon.props[9] |
| m4:beams:10 | beams | beams | -80 | -76 | 0.00 | 6.4 x 1.7 | 4 | S1 WALL | grid.js:284 hamon.props[10] |
| m4:beams:11 | beams | beams | -66 | -76 | 0.00 | 6.4 x 1.7 | 4 | ok | grid.js:284 hamon.props[11] |
| m4:cart:12 | cart | cart | 0 | 40 | 1.57 | 2.6 x 5.9 | 4 | S0 WALL | grid.js:284 hamon.props[12] |
| m5:beams:13 | beams | beams | 128 | -36 | 0.00 | 6.4 x 1.7 | 5 | ok | grid.js:284 hamon.props[13] |
| m5:cart:14 | cart | cart | 140 | 8 | 1.57 | 2.6 x 5.9 | 5 | S0 WALL, S1 GATE, S1 OVER, S1 WORK | grid.js:284 hamon.props[14] |
| m5:beams:15 | beams | beams | 56 | -60 | 0.00 | 6.4 x 1.7 | 5 | S1 ACT | grid.js:284 hamon.props[15] |
| m5:beams:16 | beams | beams | 56 | 60 | 0.00 | 6.4 x 1.7 | 5 | S1 ACT, S1 ROAD | grid.js:284 hamon.props[16] |
| m5:beams:17 | beams | beams | 76 | -60 | 0.00 | 6.4 x 1.7 | 5 | S1 ACT, S1 WORK | grid.js:284 hamon.props[17] |
| m6:crane:18 | crane | crane | 66 | -34 | 0.00 | 3.4 x 7 | 6 | ok | grid.js:284 hamon.props[18] |
| m6:beams:19 | beams | beams | 58 | 18 | 0.00 | 6.4 x 1.7 | 6 | S1 ROAD | grid.js:284 hamon.props[19] |
| m6:cart:20 | cart | cart | 72 | -10 | 1.57 | 2.6 x 5.9 | 6 | S1 OVER | grid.js:284 hamon.props[20] |
| m6:crane:21 | crane | crane | -2 | 26 | 3.14 | 3.4 x 7 | 6 | S0 WALL | grid.js:284 hamon.props[21] |
| m7:crane:22 | crane | crane | -108 | 46 | 0.00 | 3.4 x 7 | 7 | S1 ACT, S1 LAP | grid.js:284 hamon.props[22] |
| m7:beams:23 | beams | beams | -122 | 50 | 0.00 | 6.4 x 1.7 | 7 | S1 ACT, S1 LAP | grid.js:284 hamon.props[23] |
| m7:cart:24 | cart | cart | -60 | 48 | 1.57 | 2.6 x 5.9 | 7 | S1 OVER | grid.js:284 hamon.props[24] |
| m8:cart:25 | cart | cart | -8 | -30 | 1.57 | 2.6 x 5.9 | 8 | S0 ROOF, S1 LAP, S1 OVER, S1 ROAD, S1 STEP | grid.js:284 hamon.props[25] |
| m8:cart:26 | cart | cart | -8 | 24 | 1.57 | 2.6 x 5.9 | 8 | S0 ROOF, S1 HOOK, S1 LAP, S1 ROAD, S1 STEP | grid.js:284 hamon.props[26] |
| m8:beams:27 | beams | beams | -62 | 22 | 0.00 | 6.4 x 1.7 | 8 | ok | grid.js:284 hamon.props[27] |
| m8:crane:28 | crane | crane | -14 | 34 | 3.14 | 3.4 x 7 | 8 | S1 ROAD, S1 SIGHT, S1 STEP | grid.js:284 hamon.props[28] |
| foreman:1 | men | the foreman of the works | 33 | -396 | 0.00 | 1 (1) | 1 | ok | nihul154/index.js:104 campAt() (computed) |
| merchant:1 | men | the merchant | 15 | -398.4 | 0.00 | 1 (1) | 1 | ok | nihul155/index.js:445 merchAt() (computed) |
| merchant:1:stones | pile | the merchant's stones | 18 | -400 | 0.00 | 1.2 x 1.2 | 1 | ok | nihul155 merchAt() (computed) |
| merchant:1:cedars | pile | the merchant's cedar logs | 11.6 | -400 | 0.00 | 0.9 x 3 | 1 | S1 LAP, S1 ROAD | nihul155 merchAt() (computed) |
| foreman:2 | men | the foreman of the works | -205.1 | -38.7 | 0.00 | 1 (1) | 2 | ok | nihul154/index.js:104 campAt() (computed) |
| merchant:2 | men | the merchant | -203.2 | 39.9 | 0.00 | 1 (1) | 2 | ok | nihul155/index.js:445 merchAt() (computed) |
| merchant:2:stones | pile | the merchant's stones | -200.2 | 38.3 | 0.00 | 1.2 x 1.2 | 2 | ok | nihul155 merchAt() (computed) |
| merchant:2:cedars | pile | the merchant's cedar logs | -206.6 | 38.3 | 0.00 | 0.9 x 3 | 2 | ok | nihul155 merchAt() (computed) |
| foreman:3 | men | the foreman of the works | 173.3 | -48.1 | 0.00 | 1 (1) | 3 | ok | nihul154/index.js:104 campAt() (computed) |
| merchant:3 | men | the merchant | 133.5 | 97 | 0.00 | 1 (1) | 3 | ok | nihul155/index.js:445 merchAt() (computed) |
| merchant:3:stones | pile | the merchant's stones | 136.5 | 95.4 | 0.00 | 1.2 x 1.2 | 3 | ok | nihul155 merchAt() (computed) |
| merchant:3:cedars | pile | the merchant's cedar logs | 130.1 | 95.4 | 0.00 | 0.9 x 3 | 3 | ok | nihul155 merchAt() (computed) |
| foreman:4 | men | the foreman of the works | -69.5 | -82.6 | 0.00 | 1 (1) | 4 | ok | nihul154/index.js:104 campAt() (computed) |
| merchant:4 | men | the merchant | 0 | 33.6 | 0.00 | 1 (1) | 4 | S0 WALL | nihul155/index.js:445 merchAt() (computed) |
| merchant:4:stones | pile | the merchant's stones | 3 | 32 | 0.00 | 1.2 x 1.2 | 4 | S0 WALL | nihul155 merchAt() (computed) |
| merchant:4:cedars | pile | the merchant's cedar logs | -3.4 | 32 | 0.00 | 0.9 x 3 | 4 | ok | nihul155 merchAt() (computed) |
| foreman:5 | men | the foreman of the works | 36 | -52.2 | 0.00 | 1 (1) | 5 | ok | nihul154/index.js:104 campAt() (computed) |
| merchant:5 | men | the merchant | 132 | 9.1 | 0.00 | 1 (1) | 5 | ok | nihul155/index.js:445 merchAt() (computed) |
| merchant:5:stones | pile | the merchant's stones | 135 | 7.5 | 0.00 | 1.2 x 1.2 | 5 | ok | nihul155 merchAt() (computed) |
| merchant:5:cedars | pile | the merchant's cedar logs | 128.6 | 7.5 | 0.00 | 0.9 x 3 | 5 | ok | nihul155 merchAt() (computed) |
| foreman:6 | men | the foreman of the works | 53.1 | 10.6 | 0.00 | 1 (1) | 6 | ok | nihul154/index.js:104 campAt() (computed) |
| merchant:6 | men | the merchant | 64.1 | -7.3 | 0.00 | 1 (1) | 6 | ok | nihul155/index.js:445 merchAt() (computed) |
| merchant:6:stones | pile | the merchant's stones | 67.1 | -8.9 | 0.00 | 1.2 x 1.2 | 6 | ok | nihul155 merchAt() (computed) |
| merchant:6:cedars | pile | the merchant's cedar logs | 60.7 | -8.9 | 0.00 | 0.9 x 3 | 6 | S1 ROAD | nihul155 merchAt() (computed) |
| foreman:7 | men | the foreman of the works | -83.9 | 48.5 | 0.00 | 1 (1) | 7 | ok | nihul154/index.js:104 campAt() (computed) |
| merchant:7 | men | the merchant | -53.8 | 44.6 | 0.00 | 1 (1) | 7 | ok | nihul155/index.js:445 merchAt() (computed) |
| merchant:7:stones | pile | the merchant's stones | -50.8 | 43 | 0.00 | 1.2 x 1.2 | 7 | ok | nihul155 merchAt() (computed) |
| merchant:7:cedars | pile | the merchant's cedar logs | -57.2 | 43 | 0.00 | 0.9 x 3 | 7 | ok | nihul155 merchAt() (computed) |
| foreman:8 | men | the foreman of the works | -55.5 | -23.3 | 0.00 | 1 (1) | 8 | ok | nihul154/index.js:104 campAt() (computed) |
| merchant:8 | men | the merchant | -5.9 | -20.7 | 0.00 | 1 (1) | 8 | ok | nihul155/index.js:445 merchAt() (computed) |
| merchant:8:stones | pile | the merchant's stones | -2.9 | -22.3 | 0.00 | 1.2 x 1.2 | 8 | ok | nihul155 merchAt() (computed) |
| merchant:8:cedars | pile | the merchant's cedar logs | -9.3 | -22.3 | 0.00 | 0.9 x 3 | 8 | S1 ROAD, S1 STEP | nihul155 merchAt() (computed) |

## 3. The conflicts of today, one line each (S0 and S1)

Codes: WALL in a built wall · ROOF under or on a roof · STEP across stairs · SLOPE too steep · OVER two things in one place · INTHING a man inside a thing · LAP a thing on a path · LAPWALL a path through a wall · ROAD on a cart road · GATE in a gateway · SIGHT before the child's eye · HOOK under a hanging stone · WORK in the play zone · ACT on a thing of the work itself · REACH closed ground.

| sev | code | id | stages | what the script measured |
|---|---|---|---|---|
| S0 | HOOK | s4#0 | 4 | a man 4.5 from under the hanging stone of m4:crane:9 (-74,-86) |
| S0 | HOOK | s7#4 | 7 | a man 3.9 from under the hanging stone of old crane:lishka (-160,-60) |
| S0 | HOOK | s8#2 | 8 | a man 2.0 from under the hanging stone of m8:crane:28 (-14,20) |
| S0 | HOOK | s8#4 | 8 | a man 3.8 from under the hanging stone of old crane:yesod (-22,-22) |
| S0 | INTHING | mill:0 | 0-15, B | man at (7.0,-529.6) inside k37-rechayim-gdolot (kfar:1) |
| S0 | INTHING | s1#10 | 1 | man at (-233.2,-96.8) inside flag of road:bend (flag:road:bend) |
| S0 | INTHING | s7#3 | 7 | man at (-117.0,50.0) inside beams (m7:beams:23) |
| S0 | INTHING | s8#0 | 8 | man at (-63.0,-27.0) inside the hired crew's stone pile (site:yesod:pile) |
| S0 | INTHING | s8#1 | 8 | man at (-12.0,-28.0) inside the site's own crane (old model) (old crane:yesod) |
| S0 | INTHING | s8#1 | 8 | man at (-12.0,-28.0) inside cart (m8:cart:25) |
| S0 | INTHING | s8#2 | 8 | man at (-12.0,23.6) inside cart (m8:cart:26) |
| S0 | INTHING | s8#2 | 8 | man at (-12.0,30.8) inside crane (m8:crane:28) |
| S0 | INTHING | tent-man:1 | 0-15, B | man at (333.0,-194.0) inside k41-ohel-shachor (kfar:7) |
| S0 | INTHING | well:0 | 0-15, B | man at (-40.6,-514.6) inside k19-beer-even (kfar:0) |
| S0 | INTHING | well:1 | 0-15, B | man at (-43.2,-512.8) inside k19-beer-even (kfar:0) |
| S0 | LAPWALL | north | 2-15, B | path at (91,-481) through har/ash x-300..277 z-481..-480 y29..30 |
| S0 | LAPWALL | s1#0 | 2-5 | path at (59,-460) through har/portico column x59..61 z-460..-458 y0..26 |
| S0 | LAPWALL | s2#6 | 2 | path at (40,-70) through wall/ash x6..141 z-74..-68 y0..6 |
| S0 | LAPWALL | s5#13 | 5 | path at (103,-47) through nashim/ash x101..103 z-68..-28 y6..13 |
| S0 | LAPWALL | s5#14 | 5 | path at (114,-29) through nashim/ash x101..117 z-30..-28 y6..13 |
| S0 | LAPWALL | s5#4 | 5 | path at (110,-30) through nashim/ash x101..117 z-30..-28 y6..13 |
| S0 | LAPWALL | site:gates | 4 | path at (166,36) through sorag/wmarble x165..165 z8..92 y2..2 |
| S0 | LAPWALL | site:nashim | 5 | path at (87,-22) through nashim/great lamp x86..93 z-30..-23 y6..56 |
| S0 | ROOF | m8:cart:25 | 8 | (-0,-27) lies under wall:whole/ash x-1..7 z-74..-14 y43..44: the game reads the roof as the floor |
| S0 | ROOF | m8:cart:26 | 8 | (-0,27) lies under wall:whole/ash x-1..7 z14..74 y43..44: the game reads the roof as the floor |
| S0 | ROOF | s1#0 | 2-5 | (81,-460) lies under har/wmarble x-294..271 z-460..-458 y26..27: the game reads the roof as the floor |
| S0 | WALL | camp-yard:0 | 2-15, B | 100% of it at (-269,-488) in the fortress Antonia: the game sets it on the roof, 70 amot over the ground |
| S0 | WALL | camp-yard:1 | 2-15, B | 100% of it at (-269,-491) in the fortress Antonia: the game sets it on the roof, 70 amot over the ground |
| S0 | WALL | camp-yard:2 | 2-15, B | 100% of it at (-267,-492) in the fortress Antonia: the game sets it on the roof, 70 amot over the ground |
| S0 | WALL | camp-yard:3 | 2-15, B | 100% of it at (-265,-489) in the fortress Antonia: the game sets it on the roof, 70 amot over the ground |
| S0 | WALL | camp-yard:4 | 2-15, B | 100% of it at (-263,-490) in the fortress Antonia: the game sets it on the roof, 70 amot over the ground |
| S0 | WALL | camp-yard:5 | 2-15, B | 100% of it at (-271,-489) in the fortress Antonia: the game sets it on the roof, 70 amot over the ground |
| S0 | WALL | camp-yard:6 | 2-15, B | 100% of it at (-285,-488) in the fortress Antonia: the game sets it on the roof, 94 amot over the ground |
| S0 | WALL | camp-yard:7 | 2-15, B | 100% of it at (-250,-488) in the fortress Antonia: the game sets it on the roof, 70 amot over the ground |
| S0 | WALL | m3:beams:3 | 3 | 41% of it at (142,60) in wall/ash x141..147 z13..74 y6..22 |
| S0 | WALL | m4:cart:12 | 4 | 47% of it at (1,43) in wall:whole/ash x0..6 z14..74 y6..44 |
| S0 | WALL | m5:cart:14 | 5 | 82% of it at (139,11) in gates/ash x138..150 z-13..13 y6..38 |
| S0 | WALL | m6:crane:21 | 6 | 18% of it at (1,34) in wall:whole/ash x0..6 z14..74 y6..44 |
| S0 | WALL | merchant:4 | 4 | 1 of 1 men at (0,34) in wall:whole/ash x0..6 z14..74 y6..44 |
| S0 | WALL | merchant:4:stones | 4 | 100% of it at (2,31) in wall:whole/ash x0..6 z14..74 y6..44 |
| S0 | WALL | s6#3 | 6 | 3 of 7 men at (0,-19) in wall:whole/ash x0..6 z-74..-14 y6..44 |
| S0 | WALL | s6#4 | 6 | 3 of 7 men at (0,19) in wall:whole/ash x0..6 z14..74 y6..44 |
| S0 | WALL | site:gates | 4 | 1 of 8 men at (165,12) in sorag/lattice x165..165 z8..92 y0..2 |
| S1 | ACT | m5:beams:15 | 5 | on column "col:N1" (57, -62.5) that the work of this stage sets out |
| S1 | ACT | m5:beams:15 | 5 | on beam "beam:NB0" (51.5, -62.5) that the work of this stage sets out |
| S1 | ACT | m5:beams:15 | 5 | on beam "beam:NB1" (62.5, -62.5) that the work of this stage sets out |
| S1 | ACT | m5:beams:16 | 5 | on column "col:S1" (57, 62.5) that the work of this stage sets out |
| S1 | ACT | m5:beams:16 | 5 | on beam "beam:SB0" (51.5, 62.5) that the work of this stage sets out |
| S1 | ACT | m5:beams:16 | 5 | on beam "beam:SB1" (62.5, 62.5) that the work of this stage sets out |
| S1 | ACT | m5:beams:17 | 5 | on column "col:N3" (79, -62.5) that the work of this stage sets out |
| S1 | ACT | m5:beams:17 | 5 | on beam "beam:NB2" (73.5, -62.5) that the work of this stage sets out |
| S1 | ACT | m7:beams:23 | 7 | on trough "golah:troughB" (-125, 50) that the work of this stage sets out |
| S1 | ACT | m7:beams:23 | 7 | on sluice "golah:sluiceB" (-125, 52) that the work of this stage sets out |
| S1 | ACT | m7:crane:22 | 7 | on trough "golah:troughC" (-111, 50) that the work of this stage sets out |
| S1 | ACT | m7:crane:22 | 7 | on sluice "golah:sluiceC" (-111, 52) that the work of this stage sets out |
| S1 | GATE | m5:cart:14 | 5 | (139,7) in the way to the east gate |
| S1 | GATE | peirot:1 | 2-15, B | (284,31) in the the ramp of the Shushan gate |
| S1 | HOOK | m8:cart:26 | 8 | 2.8 from under the hanging stone of m8:crane:28 |
| S1 | LAP | flag:sw:wall | 1 | on the path of crew of stage 1 (s1#4) at (-291,333) |
| S1 | LAP | kfar:0 | 0-15, B | on the path of porters (porter) at (-42,-518) |
| S1 | LAP | kfar:2 | 0-15, B | on the path of village walkers (village) at (-32,-556) |
| S1 | LAP | m7:beams:23 | 7 | on the path of crew of stage 7 (s7#3) at (-129,51) |
| S1 | LAP | m7:crane:22 | 7 | on the path of crew of stage 7 (s7#3) at (-112,49) |
| S1 | LAP | m8:cart:25 | 8 | on the path of crew of stage 8 (s8#1) at (-10,-30) |
| S1 | LAP | m8:cart:26 | 8 | on the path of crew of stage 8 (s8#2) at (-10,22) |
| S1 | LAP | merchant:1:cedars | 1 | on the path of crew of stage 1 (s1#13) at (13,-399) |
| S1 | LAP | old crane:yesod | 8 | on the path of crew of stage 8 (s8#1) at (-10,-30) |
| S1 | LAP | pens:fold goats | B | on the path of the north road to the Sheep Gate (north) at (20,-515) |
| S1 | LAP | shuk:1 | 0-15, B | on the path of village walkers (village) at (-15,-526) |
| S1 | LAP | shuk:10 | 0-15, B | on the path of the buyers (buy) at (-53,-519) |
| S1 | LAP | shuk:10 | 0-15, B | on the path of porters (porter) at (-48,-517) |
| S1 | LAP | shuk:2 | 0-15, B | on the path of porters (porter) at (-2,-525) |
| S1 | LAP | shuk:4 | 0-15, B | on the path of porters (porter) at (-23,-523) |
| S1 | OVER | camp-yard:0 | 0-15, B | stands in k08-kad-mechuse (camp-yard:5) at (-270,-489) |
| S1 | OVER | m5:cart:14 | 5 | stands in the merchant's stones (merchant:5:stones) at (135,8) |
| S1 | OVER | m6:cart:20 | 6 | stands in the merchant's stones (merchant:6:stones) at (67,-9) |
| S1 | OVER | m7:cart:24 | 7 | stands in the merchant's cedar logs (merchant:7:cedars) at (-57,43) |
| S1 | OVER | m8:cart:25 | 8 | stands in the site's own crane (old model) (old crane:yesod) at (-13,-31) |
| S1 | OVER | s5#10 | 5 | a man stands in a man of s5#9 at (71,54) |
| S1 | OVER | s5#7 | 5 | a man stands in a man of s5#8 at (72,-54) |
| S1 | ROAD | m5:beams:16 | 5 | (52,58) is 0.1 from the middle of the ox carts' lane of the site (nashim) |
| S1 | ROAD | m6:beams:19 | 6 | (58,16) is 0.0 from the middle of the ox carts' lane of the site (nikanor) |
| S1 | ROAD | m8:cart:25 | 8 | (-10,-33) is 0.2 from the middle of the ox carts' lane of the site (yesod) |
| S1 | ROAD | m8:cart:26 | 8 | (-10,21) is 0.2 from the middle of the ox carts' lane of the site (yesod) |
| S1 | ROAD | m8:crane:28 | 8 | (-11,41) is 0.7 from the middle of the ox carts' lane of the site (yesod) |
| S1 | ROAD | merchant:1:cedars | 1 | (12,-403) is 0.1 from the middle of the quarry road (main) |
| S1 | ROAD | merchant:6:cedars | 6 | (60,-12) is 1.8 from the middle of the ox carts' lane of the site (nikanor) |
| S1 | ROAD | merchant:8:cedars | 8 | (-10,-25) is 0.2 from the middle of the ox carts' lane of the site (yesod) |
| S1 | ROAD | old crane:guf | 10 | (-10,-32) is 0.1 from the middle of the ox carts' lane of the site (guf) |
| S1 | ROAD | old crane:karnot | 11 | (-10,-32) is 0.1 from the middle of the ox carts' lane of the site (karnot) |
| S1 | ROAD | old crane:sovev | 9 | (-10,-32) is 0.1 from the middle of the ox carts' lane of the site (sovev) |
| S1 | ROAD | old crane:yesod | 8 | (-10,-32) is 0.1 from the middle of the ox carts' lane of the site (yesod) |
| S1 | ROAD | s1#11 | 1 | (0,368) is 1.7 from the middle of the quarry road (south branch) |
| S1 | ROAD | s1#13 | 1 | (40,-426) is 1.5 from the middle of the quarry road (main) |
| S1 | ROAD | s1#15 | 1 | (37,-421) is 0.7 from the middle of the quarry road (main) |
| S1 | ROAD | s1#5 | 1 | (-268,256) is 1.0 from the middle of the quarry road (main) |
| S1 | ROAD | s1#8 | 1 | (-218,166) is 2.0 from the middle of the quarry road (south branch) |
| S1 | ROAD | s1#9 | 1 | (-172,236) is 0.9 from the middle of the quarry road (south branch) |
| S1 | ROAD | s3#2 | 3 | (187,20) is 0.0 from the middle of the ox carts' lane of the site (sorag) |
| S1 | ROAD | s5#2 | 5 | (51,58) is 0.8 from the middle of the ox carts' lane of the site (nashim) |
| S1 | ROAD | s5#9 | 5 | (53,54) is 0.8 from the middle of the ox carts' lane of the site (nashim) |
| S1 | ROAD | s6#0 | 6 | (58,12) is 0.0 from the middle of the ox carts' lane of the site (nikanor) |
| S1 | ROAD | s8#1 | 8 | (-12,-17) is 2.0 from the middle of the ox carts' lane of the site (yesod) |
| S1 | ROAD | s8#2 | 8 | (-12,31) is 2.0 from the middle of the ox carts' lane of the site (yesod) |
| S1 | ROAD | site:kodesh:pile | 15 | (-182,-52) is 1.9 from the middle of the ox carts' lane of the site (kodesh) |
| S1 | ROAD | site:kodesh:saw | 15 | (-153,-53) is 0.8 from the middle of the ox carts' lane of the site (kodesh) |
| S1 | ROAD | site:nashim:pile | 5 | (54,-14) is 1.9 from the middle of the ox carts' lane of the site (nashim) |
| S1 | ROAD | site:sorag:saw | 3 | (189,9) is 1.8 from the middle of the ox carts' lane of the site (sorag) |
| S1 | SIGHT | m4:crane:9 | 4 | hides the view s04.cam.toKorban (32% of the way from the eye) |
| S1 | SIGHT | m8:crane:28 | 8 | hides the view s08.work.cam.pullS (3% of the way from the eye) |
| S1 | SIGHT | m8:crane:28 | 8 | hides the view s08.work.cam.rise (2% of the way from the eye) |
| S1 | SIGHT | old crane:kiyor | 12 | hides the view s12.cam.mukhni (57% of the way from the eye) |
| S1 | SIGHT | old crane:sovev | 9 | hides the view s09.cam.w1 (11% of the way from the eye) |
| S1 | SIGHT | old crane:sovev | 9 | hides the view s09.cam.w4corner.NE (4% of the way from the eye) |
| S1 | SLOPE | kfar:6 | 0-15, B | 16.6 amot of height difference over 15 |
| S1 | SLOPE | kfar:7 | 0-15, B | 6.1 amot of height difference over 15 |
| S1 | SLOPE | s0#2 | 0 | man at (-282,-32) on ground of 1:1.3 |
| S1 | SLOPE | s0#3 | 0 | man at (-285,114) on ground of 1:0.6 |
| S1 | SLOPE | s0#5 | 0 | man at (-124,46) on ground of 1:0.7 |
| S1 | SLOPE | s1#10 | 1 | man at (-229,-101) on ground of 1:0.5 |
| S1 | SLOPE | tent-man:0 | 0-15, B | man at (326,-206) on ground of 1:1.1 |
| S1 | SLOPE | tent-man:1 | 0-15, B | man at (333,-194) on ground of 1:1.4 |
| S1 | STEP | m3:beams:4 | 3 | stands across a step: 3.0 amot of height under one thing |
| S1 | STEP | m3:beams:5 | 3 | stands across a step: 3.0 amot of height under one thing |
| S1 | STEP | m8:cart:25 | 8 | stands across a step: 2.5 amot of height under one thing |
| S1 | STEP | m8:cart:26 | 8 | stands across a step: 2.5 amot of height under one thing |
| S1 | STEP | m8:crane:28 | 8 | stands across a step: 0.5 amot of height under one thing |
| S1 | STEP | merchant:8:cedars | 8 | stands across a step: 1.0 amot of height under one thing |
| S1 | STEP | old crane:guf | 10 | stands across a step: 1.0 amot of height under one thing |
| S1 | STEP | old crane:karnot | 11 | stands across a step: 1.0 amot of height under one thing |
| S1 | STEP | old crane:sovev | 9 | stands across a step: 1.0 amot of height under one thing |
| S1 | STEP | old crane:yesod | 8 | stands across a step: 1.0 amot of height under one thing |
| S1 | WALL | m4:beams:10 | 4 | 6% of it at (-86,-78) in gates/ash x-104..-86 z-78..-64 y6..50 (what this stage builds) |
| S1 | WALL | machane:1 | 2-15, B | 3% of it at (-280,-341) in har/portico column x-280..-278 z-341..-339 y0..26 |
| S1 | WALL | machane:10 | 2-15, B | 3% of it at (-256,-460) in har/portico column x-256..-254 z-460..-458 y0..26 |
| S1 | WALL | machane:2 | 2-15, B | 3% of it at (-280,-376) in har/portico column x-280..-278 z-377..-375 y0..26 |
| S1 | WALL | machane:3 | 2-15, B | 3% of it at (-280,-404) in har/portico column x-280..-278 z-404..-402 y0..26 |
| S1 | WALL | machane:4 | 2-15, B | 3% of it at (-280,-440) in har/portico column x-280..-278 z-440..-438 y0..26 |
| S1 | WALL | machane:5 | 2-15, B | 3% of it at (-280,-467) in har/portico column x-280..-278 z-467..-465 y0..26 |
| S1 | WALL | machane:unload | 2-15, B | 4% of it at (-264,-305) in har/portico column x-265..-263 z-305..-303 y0..26 |
| S1 | WALL | s1#12 | 1 | 1 of 7 men at (275,110) in the line of the outer wall of the Mount, which this stage builds (what this stage builds) |
| S1 | WALL | s1#2 | 1 | 3 of 7 men at (3,398) in the line of the outer wall of the Mount, which this stage builds (what this stage builds) |
| S1 | WALL | s1#4 | 1 | 2 of 7 men at (-298,336) in the line of the outer wall of the Mount, which this stage builds (what this stage builds) |
| S1 | WALL | s1#6 | 1 | 1 of 7 men at (-300,330) in the line of the outer wall of the Mount, which this stage builds (what this stage builds) |
| S1 | WALL | s5#0 | 5 | 1 of 7 men at (44,-58) in nashim/ash x44..46 z-68..-28 y6..13 (what this stage builds) |
| S1 | WALL | s5#2 | 5 | 1 of 7 men at (44,58) in nashim/ash x44..46 z28..68 y6..13 (what this stage builds) |
| S1 | WALL | s7#4 | 7 | 1 of 7 men at (-145,-60) in lishka/clay x-146..-144 z-62..-60 y16..18 (what this stage builds) |
| S1 | WALL | site:nashim | 5 | 1 of 10 men at (57,-24) in nashim/great lamp x55..62 z-30..-23 y6..56 (what this stage builds) |
| S1 | WORK | m5:beams:17 | 5 | 0 from the work gallery N (stand to target) |
| S1 | WORK | m5:cart:14 | 5 | 5 from the work gallery E (stand to target) |

## 4. What still is odd in the proposal (42 S2, no S0, no S1)

| code | id | stages | what |
|---|---|---|---|
| GATE | day#27 | B | (-163,61) in the way to the gate delek |
| GATE | s14#14 | 14 | (-36,60) in the way to the gate mayim |
| GATE | s15#7 | 15 | (-40,60) in the way to the gate mayim |
| GATE | s6#8 | 6 | (-118,59) in the way to the gate bechorot |
| GATE | site:gates | 4 | (163,1) in the way to the east gate |
| GATE | X-3-crane-2 | 3 | (-95,-97) in the way to the gate korban |
| REACH | s3#8 | 3 | man at (-77,-8) in a closed place |
| REACH | s3#9 | 3 | man at (-147,10) in a closed place |
| REACH | s4#10 | 4 | man at (-26,27) in a closed place |
| REACH | s4#9 | 4 | man at (-73,-8) in a closed place |
| SLOPE | camp:0 | 0-1 | 4.0 amot of height difference over 14 |
| SLOPE | camp:7 | 0-1 | 2.5 amot of height difference over 9 |
| SLOPE | kfar:0 | 0-1 | 1.1 amot of height difference over 6 |
| SLOPE | kfar:1 | 0-1 | 1.0 amot of height difference over 6 |
| SLOPE | shuk:0 | 0-1 | 1.9 amot of height difference over 9 |
| SLOPE | shuk:2 | 0-1 | 1.0 amot of height difference over 4 |
| SLOPE | shuk:3 | 0-1 | 0.8 amot of height difference over 5 |
| SLOPE | shuk:4 | 0-1 | 1.1 amot of height difference over 5 |
| STEP | site:gates | 4 | man at (158,30) on the edge of a step |
| WORK | C2 | 5 | in the play zone of wood: the whole group is switched off while the child plays it |
| WORK | C2 | 14 | in the play zone of hakzaa: the whole group is switched off while the child plays it |
| WORK | C4 | 5 | in the play zone of light: the whole group is switched off while the child plays it |
| WORK | G | 3 | in the play zone of maalot: the whole group is switched off while the child plays it |
| WORK | s12#3 | 12 | in the play zone of mukhni: the whole group is switched off while the child plays it |
| WORK | s5#0 | 5 | in the play zone of gallery E: the whole group is switched off while the child plays it |
| WORK | s5#2 | 5 | in the play zone of light: the whole group is switched off while the child plays it |
| WORK | s5#3 | 5 | in the play zone of gallery N: the whole group is switched off while the child plays it |
| WORK | s5#4 | 5 | in the play zone of gallery S: the whole group is switched off while the child plays it |
| WORK | s5#4 | 5 | in the play zone of eve: the whole group is switched off while the child plays it |
| WORK | s6#9 | 6 | in the play zone of table: the whole group is switched off while the child plays it |
| WORK | s6#9 | 6 | in the play zone of wicket N: the whole group is switched off while the child plays it |
| WORK | s7#1 | 7 | in the play zone of gazit: the whole group is switched off while the child plays it |
| WORK | s7#3 | 7 | in the play zone of night: the whole group is switched off while the child plays it |
| WORK | s8#14 | 11 | in the play zone of chotem: the whole group is switched off while the child plays it |
| WORK | s8#7 | 10 | in the play zone of malben2: the whole group is switched off while the child plays it |
| WORK | s8#8 | 9 | in the play zone of fill: the whole group is switched off while the child plays it |
| WORK | s8#9 | 9 | in the play zone of fill: the whole group is switched off while the child plays it |
| WORK | X-5-cart-8 | 5 | in the play zone of gallery E: the whole group is switched off while the child plays it |
| WORK | X-7-crane-12 | 7 | in the play zone of golah: the whole group is switched off while the child plays it |
| WORK | X-8-cart-15 | 8 | in the play zone of frame: the whole group is switched off while the child plays it |
| WORK | X-8-cart-15 | 8 | in the play zone of pour: the whole group is switched off while the child plays it |
| WORK | X-8-crane-14 | 8 | in the play zone of south: the whole group is switched off while the child plays it |

## 5. The new addresses (250 of the 868: mine; the others are agent 4's groups, see 5.2)

The code form, ready to paste, is `patch/ktovot-chadashot.mjs`: OLAM, PROPS, MEN, PENS, TREES, FLAGS, FOREMAN, MERCHANT, CAMP, SITEFIX, OLDCRANES, GROUPS, FIX4. Every line passed the check in every stage of its life.

### 5.1 The table

| id | kind | what | x | z | facing | half size, or radius (men) | stages | check | code place |
|---|---|---|---|---|---|---|---|---|---|
| machane:1 | plot | builders' camp, plot 1 | -248 | -300 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:2 | plot | builders' camp, plot 2 | -248 | -332 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:3 | plot | builders' camp, plot 3 | -248 | -364 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:4 | plot | builders' camp, plot 4 | -248 | -396 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:5 | plot | builders' camp, plot 5 | -248 | -428 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:6 | plot | builders' camp, plot 6 | -216 | -300 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:7 | plot | builders' camp, plot 7 | -216 | -332 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:8 | plot | builders' camp, plot 8 | -216 | -364 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:9 | plot | builders' camp, plot 9 | -216 | -396 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:10 | plot | builders' camp, plot 10 | -216 | -428 | 0.00 | 14 x 14 | 1-15, B | ok | grid.js camp() |
| machane:unload | bay | the camp's unloading bay | -232 | -277 | 0.00 | 4 x 3 | 1-15, B | ok | grid.js camp() |
| pens:dove 0 men | men | dove seller | 98.9 | -512.3 | group | 2 (2) | B | ok | PENS |
| pens:dove 1 men | men | dove seller | 98.9 | -524.6 | group | 2 (2) | B | ok | PENS |
| pens:dove 2 men | men | dove seller | 112.9 | -513.7 | group | 2 (2) | B | ok | PENS |
| pens:dealer 0 men | men | animal dealer and buyers | 126.4 | -512.5 | group | 4.7 (3) | B | ok | PENS |
| pens:dealer 1 men | men | animal dealer and buyers | 140 | -514.1 | group | 1.9 (3) | B | ok | PENS |
| pens:dealer 2 men | men | animal dealer and buyers | 133 | -528.6 | group | 1.9 (3) | B | ok | PENS |
| shuk:0 | stall | k01-duchan-dagim | -30 | -529 | 0.00 | 4.3 x 4.1 | 0-15, B | ok | OLAM.shuk[0] |
| shuk:1 | stall | k02-duchan-kadim | -13 | -527.3 | 0.00 | 3.7 x 2.3 | 0-15, B | ok | OLAM.shuk[1] |
| shuk:2 | goods | k17-sakei-tvua | -1 | -527.5 | 0.60 | 2.2 x 2.1 | 0-15, B | ok | OLAM.shuk[2] |
| shuk:3 | stall | awn-lechem | -27 | -509 | 3.14 | 2.6 x 2.1 | 0-15, B | ok | OLAM.shuk[3] |
| shuk:4 | stall | awn-peirot | -18 | -509 | 3.14 | 2.6 x 2.1 | 0-15, B | ok | OLAM.shuk[4] |
| shuk:5 | stall | awn-bad | -9 | -509 | 3.14 | 2.6 x 2.1 | 0-15, B | ok | OLAM.shuk[5] |
| shuk:6 | cart | k04-agalat-shvarim-katzir | -49.5 | -529.2 | 0.00 | 5 x 2.2 | 0-15, B | ok | OLAM.shuk[6] |
| shuk:7 | donkey | k13-chamor-ritma | -55.5 | -524.6 | 1.40 | 0.5 x 1.8 | 0-15, B | ok | OLAM.shuk[7] |
| shuk:8 | donkey | k12-chamor | 5 | -511.5 | -1.20 | 0.9 x 1.4 | 0-15, B | ok | OLAM.shuk[8] |
| shuk:9 | donkey | k14-chamor-masa | 9 | -523.4 | -1.90 | 1 x 1.5 | 0-15, B | ok | OLAM.shuk[9] |
| shuk:10 | goods | k06-kad-cheres-atik | -6.6 | -523.9 | 0.40 | 0.5 x 0.5 | 0-15, B | ok | OLAM.shuk[10] |
| shuk:11 | goods | k09-sal-netzarim | -24.2 | -525.4 | 1.20 | 0.5 x 0.5 | 0-15, B | ok | OLAM.shuk[11] |
| shuk:12 | goods | k07-klei-cheres | -18.4 | -526 | 0.20 | 1.2 x 0.8 | 0-15, B | ok | OLAM.shuk[12] |
| shuk:13 | goods | k08-kad-mechuse | -34.4 | -509 | 2.10 | 0.8 x 0.8 | 0-15, B | ok | OLAM.shuk[13] |
| shuk:14 | goods | k06-kad-cheres-atik | -32.6 | -508 | 0.90 | 0.5 x 0.5 | 0-15, B | ok | OLAM.shuk[14] |
| shuk:15 | goods | k18-sak | 1.6 | -510.6 | 0.30 | 0.4 x 0.4 | 0-15, B | ok | OLAM.shuk[15] |
| camp:0 | workshop | k03-beit-melacha | -112 | -520 | 3.14 | 6.8 x 6.7 | 0-15, B | ok | OLAM.camp[0] |
| camp:1 | goods | k10-sal-gavoha | -103.6 | -514 | 0.50 | 0.5 x 0.5 | 0-15, B | ok | OLAM.camp[1] |
| camp:2 | goods | k10-sal-gavoha | -102 | -515.6 | 2.20 | 0.5 x 0.5 | 0-15, B | ok | OLAM.camp[2] |
| camp:3 | goods | k18-sak | -100.6 | -512.6 | 1.10 | 0.4 x 0.4 | 0-15, B | ok | OLAM.camp[3] |
| camp:4 | goods | k18-sak | -99.2 | -513.8 | 2.40 | 0.4 x 0.4 | 0-15, B | ok | OLAM.camp[4] |
| camp:5 | goods | k08-kad-mechuse | -105.4 | -511.6 | 0.20 | 0.8 x 0.8 | 0-15, B | ok | OLAM.camp[5] |
| camp:6 | goods | k07-klei-cheres | -120.6 | -513 | 1.40 | 1.2 x 0.8 | 0-15, B | ok | OLAM.camp[6] |
| camp:7 | cart | k05-agalat-shvarim-etzim | -88 | -519 | 1.57 | 4.3 x 2.2 | 0-15, B | ok | OLAM.camp[7] |
| agalot:0 | cart | k05-agalat-shvarim-etzim | 100 | -150 | 1.57 | 4.3 x 2.2 | 2-15 | ok | OLAM.agalot[0] |
| agalot:1 | cart | k05-agalat-shvarim-etzim | 207 | -106 | 1.57 | 4.3 x 2.2 | 3-15 | ok | OLAM.agalot[1] |
| agalot:2 | cart | c75-agala | 197.5 | 17.2 | 0.00 | 2.2 x 4.1 | 3-15 | ok | OLAM.agalot[2] |
| agalot:3 | cart | c7o-agala-shvarim | -46 | -138 | -1.57 | 2.2 x 7.4 | 4-7, 13-15 | ok | OLAM.agalot[3] |
| agalot:4 | pile | log-arazim | -37 | -137 | 1.57 | 0.9 x 3.2 | 4-7, 13-15 | ok | OLAM.agalot[4] |
| agalot:5 | cart | c7o-agala-shvarim | 34 | -400 | -0.90 | 2.2 x 7.4 | 2-5 | ok | OLAM.agalot[5] |
| agalot:6 | cart | c7o-agala-shvarim | 84 | -398 | -0.90 | 2.2 x 7.4 | 2-5 | ok | OLAM.agalot[6] |
| chayot:0 | ox | sho-shor | -217 | -133 | 0.60 | 0.9 x 2 | 2-15 | ok | OLAM.chayot[0] |
| chayot:1 | ox | sho-shor | -212 | -131 | 0.20 | 0.9 x 2 | 2-15 | ok | OLAM.chayot[1] |
| chayot:2 | ox | sho-shor | -194 | -151 | -2.20 | 0.9 x 2 | 2-15 | ok | OLAM.chayot[2] |
| chayot:3 | ox | sho-shor | -190 | -146 | -1.80 | 0.9 x 2 | 2-15 | ok | OLAM.chayot[3] |
| chayot:4 | donkey | k14-chamor-masa | 107 | 107 | -0.80 | 1 x 1.5 | 2-15 | ok | OLAM.chayot[4] |
| chayot:5 | donkey | k14-chamor-masa | -236 | 32 | 1.20 | 1 x 1.5 | 2-15 | ok | OLAM.chayot[5] |
| chayot:6 | donkey | k13-chamor-ritma | 71 | 134 | -2.40 | 0.5 x 1.8 | 2-15 | ok | OLAM.chayot[6] |
| chayot:7 | donkey | k12-chamor | -316 | 72 | 2.40 | 0.9 x 1.4 | 2-15, B | ok | OLAM.chayot[7] |
| chayot:8 | donkey | k14-chamor-masa | -316 | 232 | 0.80 | 1 x 1.5 | 2-15, B | ok | OLAM.chayot[8] |
| chayot:9 | donkey | k14-chamor-masa | -315.6 | 122.4 | 0.10 | 1 x 1.5 | 2-15, B | ok | OLAM.chayot[9] |
| chayot:10 | donkey | k14-chamor-masa | -477 | 65 | 0.40 | 1 x 1.5 | 0-15, B | ok | OLAM.chayot[10] |
| chayot:11 | sheep | kev-keves | 238 | -508 | 0.00 | 0.5 x 0.9 | 0-15, B | ok | OLAM.chayot[11] |
| chayot:12 | sheep | kev-keves | 241 | -511 | 0.00 | 0.5 x 0.9 | 0-15, B | ok | OLAM.chayot[12] |
| chayot:13 | sheep | kev-keves | 244 | -507.5 | 0.00 | 0.5 x 0.9 | 0-15, B | ok | OLAM.chayot[13] |
| chayot:14 | sheep | kev-keves | 236 | -512 | 0.00 | 0.5 x 0.9 | 0-15, B | ok | OLAM.chayot[14] |
| chayot:15 | sheep | kev-keves | 247 | -511.5 | 0.00 | 0.5 x 0.9 | 0-15, B | ok | OLAM.chayot[15] |
| chayot:16 | sheep | kev-keves | 239 | -515 | 0.00 | 0.5 x 0.9 | 0-15, B | ok | OLAM.chayot[16] |
| chayot:17 | sheep | kev-keves | 244.5 | -515 | 0.00 | 0.5 x 0.9 | 0-15, B | ok | OLAM.chayot[17] |
| chayot:18 | sheep | kev-keves | 250 | -508.5 | 0.00 | 0.5 x 0.9 | 0-15, B | ok | OLAM.chayot[18] |
| chayot:19 | sheep | kev-keves | 35.6 | 11.4 | -1.50 | 0.5 x 0.9 | B | ok | OLAM.chayot[19] |
| chayot:20 | sheep | kev-keves | 222.4 | 35.6 | -1.50 | 0.5 x 0.9 | B | ok | OLAM.chayot[20] |
| chayot:21 | sheep | kev-keves | 83 | 460.4 | 0.60 | 0.5 x 0.9 | 2-15, B | ok | OLAM.chayot[21] |
| chayot:22 | sheep | kev-keves | 85 | 461.4 | -0.40 | 0.5 x 0.9 | 2-15, B | ok | OLAM.chayot[22] |
| chayot:23 | sheep | kev-keves | 87.4 | 460 | -1.40 | 0.5 x 0.9 | 2-15, B | ok | OLAM.chayot[23] |
| chayot:24 | sheep | kev-keves | 39.5 | -532.6 | 0.00 | 0.5 x 0.9 | 0-15 | ok | OLAM.chayot[24] |
| chayot:25 | sheep | kev-keves | 41.3 | -530.4 | 1.30 | 0.5 x 0.9 | 0-15 | ok | OLAM.chayot[25] |
| chayot:26 | sheep | kev-keves | 42.6 | -528.2 | 2.60 | 0.5 x 0.9 | 0-15 | ok | OLAM.chayot[26] |
| chayot:27 | sheep | kev-keves | 42.2 | -533.4 | 3.90 | 0.5 x 0.9 | 0-15 | ok | OLAM.chayot[27] |
| chayot:28 | sheep | kev-keves | 44.6 | -530.6 | 5.20 | 0.5 x 0.9 | 0-15 | ok | OLAM.chayot[28] |
| chayot:29 | sheep | kev-keves | 46.2 | -532.6 | 6.50 | 0.5 x 0.9 | 0-15 | ok | OLAM.chayot[29] |
| chayot:30 | sheep | kev-keves | 38.4 | -530.6 | 7.80 | 0.5 x 0.9 | 0-15 | ok | OLAM.chayot[30] |
| chayot:31 | sheep | kev-keves | 45.8 | -529.4 | 9.10 | 0.5 x 0.9 | 0-15 | ok | OLAM.chayot[31] |
| kfar:0 | well | k19-beer-even | -42 | -514 | 0.30 | 3 x 3 | 0-15, B | ok | OLAM.kfar[0] |
| kfar:1 | mill | k37-rechayim-gdolot | 7 | -532 | 1.10 | 2.9 x 2.7 | 0-15, B | ok | OLAM.kfar[1] |
| kfar:2 | house | k20-bayit-even | -32 | -561 | 3.14 | 11.4 x 7.1 | 0-15, B | ok | OLAM.kfar[2] |
| kfar:3a | house | k21-bayit-chatzer (wing a) | -4 | -564 | 3.14 | 4.2 x 5.1 | 0-15, B | ok | OLAM.kfar[3] |
| kfar:3b | house | k21-bayit-chatzer (wing b) | -4 | -564 | 3.14 | 5 x 6 | 0-15, B | ok | OLAM.kfar[3] |
| kfar:4 | mill | k38-rechayim-yad | -16 | -553 | 0.60 | 0.8 x 0.8 | 0-15, B | ok | OLAM.kfar[4] |
| kfar:5 | tent | k39-ohel-pasim | 346 | -212 | 1.57 | 7.7 x 5.9 | 0-15, B | ok | OLAM.kfar[5] |
| kfar:6 | tent | k41-ohel-shachor | 346 | -188 | 1.57 | 7.6 x 4.1 | 0-15, B | ok | OLAM.kfar[6] |
| m3:crane:0 | crane | crane | 171 | -55 | 0.00 | 4.5 x 12 | 3 | ok | PROPS[0] |
| m3:crane:1 | crane | crane | 173 | 50 | 0.00 | 4.5 x 12 | 3 | ok | PROPS[1] |
| m3:crane:2 | crane | crane | -100 | -104 | 1.57 | 4.5 x 12 | 3 | ok | PROPS[2] |
| m3:beams:3 | beams | beams | -54 | -95 | 0.00 | 6.4 x 1.7 | 3 | ok | PROPS[3] |
| m3:beams:4 | beams | beams | 60 | -100 | 0.00 | 6.4 x 1.7 | 3 | ok | PROPS[4] |
| m3:cart:5 | cart | cart | 140 | 100 | 1.57 | 2.6 x 5.9 | 3 | ok | PROPS[5] |
| m3:cart:6 | cart | cart | -140 | -100 | 1.57 | 2.6 x 5.9 | 3 | ok | PROPS[6] |
| m3:cart:7 | cart | cart | 200 | 30 | 0.00 | 2.6 x 5.9 | 3 | ok | PROPS[7] |
| m4:crane:8 | crane | crane | -80 | -104 | 1.57 | 4.5 x 12 | 4 | ok | PROPS[8] |
| m4:beams:9 | beams | beams | -84 | -81 | 0.00 | 6.4 x 1.7 | 4 | ok | PROPS[9] |
| m4:beams:10 | beams | beams | -54 | -77 | 0.00 | 6.4 x 1.7 | 4 | ok | PROPS[10] |
| m4:cart:11 | cart | cart | 20 | 44 | 1.57 | 2.6 x 5.9 | 4 | ok | PROPS[11] |
| m5:beams:12 | beams | beams | 128 | -36 | 0.00 | 6.4 x 1.7 | 5 | ok | PROPS[12] |
| m5:beams:13 | beams | beams | 60 | -44 | 1.57 | 6.4 x 1.7 | 5 | ok | PROPS[13] |
| m5:beams:14 | beams | beams | 92 | 56 | 0.00 | 6.4 x 1.7 | 5 | ok | PROPS[14] |
| m5:beams:15 | beams | beams | 92 | -56 | 0.00 | 6.4 x 1.7 | 5 | ok | PROPS[15] |
| m5:cart:16 | cart | cart | 126 | 16 | 1.57 | 2.6 x 5.9 | 5 | ok | PROPS[16] |
| m6:crane:17 | crane | crane | 76 | -36 | -1.57 | 4.5 x 12 | 6 | ok | PROPS[17] |
| m6:crane:18 | crane | crane | 51 | 41 | 3.14 | 4.5 x 12 | 6 | ok | PROPS[18] |
| m6:beams:19 | beams | beams | 70 | 18 | 0.00 | 6.4 x 1.7 | 6 | ok | PROPS[19] |
| m6:cart:20 | cart | cart | 84 | 0 | 1.57 | 2.6 x 5.9 | 6 | ok | PROPS[20] |
| m7:crane:21 | crane | crane | -114 | 41 | -1.57 | 4.5 x 12 | 7 | ok | PROPS[21] |
| m7:beams:22 | beams | beams | -98 | 54 | 0.00 | 6.4 x 1.7 | 7 | ok | PROPS[22] |
| m7:cart:23 | cart | cart | -60 | 48 | 1.57 | 2.6 x 5.9 | 7 | ok | PROPS[23] |
| m8:crane:24 | crane | crane | -33 | 41 | 3.14 | 4.5 x 12 | 8 | ok | PROPS[24] |
| m8:beams:25 | beams | beams | -68 | 30 | 0.00 | 6.4 x 1.7 | 8 | ok | PROPS[25] |
| m8:cart:26 | cart | cart | -20 | -40 | -1.57 | 2.6 x 5.9 | 8 | ok | PROPS[26] |
| m8:cart:27 | cart | cart | -24 | 28 | 1.57 | 2.6 x 5.9 | 8 | ok | PROPS[27] |
| M-sell-fish | men | fish seller at the end of his table | -35.6 | -526.4 | 0.80 | 1 (1) | 0-15, B | ok | GROUPS.M-sell-fish |
| M-buy-fish | men | buyers at the fish: one smells a fish, one counts coins | -29.5 | -522.3 | group | 3.1 (3) | 0-15, B | ok | GROUPS.M-buy-fish |
| M-sell-jars | men | potter at the end of his table | -8.2 | -526.6 | -0.75 | 1 (1) | 0-15, B | ok | GROUPS.M-sell-jars |
| M-buy-jars | men | buyers at the jars: one knocks on a jar, a mother and her child | -12.3 | -522.3 | group | 2.9 (3) | 0-15, B | ok | GROUPS.M-buy-jars |
| M-grain | men | grain: the seller fills the measure, one holds the sack open | 0 | -526.1 | group | 5.3 (4) | 0-15, B | ok | GROUPS.M-grain |
| M-grain:sack | small | sack | 1.8 | -525.9 | -2.50 | 0.5 x 0.5 | 0-15, B | ok | GROUPS.M-grain |
| M-miller | men | the miller turns the big mill | 7 | -528.3 | 3.14 | 1 (1) | 0-15, B | ok | GROUPS.M-miller |
| M-miller-hand | men | a woman at the hand mill | -16 | -551.4 | 3.14 | 1 (1) | 0-15, B | ok | GROUPS.M-miller-hand |
| M-bread | men | bread: seller behind his table, two buyers | -27.1 | -512 | group | 3.2 (3) | 0-15, B | ok | GROUPS.M-bread |
| M-veg | men | vegetables and figs: seller, two buyers | -18 | -511.9 | group | 3.1 (3) | 0-15, B | ok | GROUPS.M-veg |
| M-cloth | men | cloth and rope: seller, two buyers | -9.1 | -512 | group | 3.2 (3) | 0-15, B | ok | GROUPS.M-cloth |
| M-well | men | the well: ONE draws with the rope, two wait beside, two in line with their jars | -43.2 | -510.1 | group | 6.9 (5) | 0-15, B | ok | GROUPS.M-well |
| M-drivers | men | donkey drivers: one ties the load, one leads, one gives water | -11.1 | -518.8 | group | 42 (3) | 0-15, B | ok | GROUPS.M-drivers |
| M-carter | men | the driver of the ox cart hands down a sheaf | -49.5 | -525.2 | 3.14 | 1 (1) | 0-15, B | ok | GROUPS.M-carter |
| M-eggs | men | two women on the ground with baskets of eggs and herbs, two buyers | 16.6 | -522.6 | group | 4.3 (4) | 0-15, B | ok | GROUPS.M-eggs |
| M-eggs:baskets | small | baskets | 16.6 | -522.2 | 0.40 | 0.5 x 0.5 | 0-15, B | ok | GROUPS.M-eggs |
| M-eggs:baskets1 | small | baskets | 18.6 | -525 | 0.00 | 0.5 x 0.5 | 0-15, B | ok | GROUPS.M-eggs |
| M-elders | men | three elders at the end of the lane talk business | -62.4 | -516.1 | group | 2.5 (3) | 0-15, B | ok | GROUPS.M-elders |
| M-sheep | men | sheep market: a shepherd with 14 sheep (x 38…47.6, z -533.5…-527.4), a pilgrim feels a back, his son holds the rope | 43.2 | -529.6 | group | 5.5 (3) | 0-15 | ok | GROUPS.M-sheep |
| M-spin | men | the village: two women spin wool, a girl brings a basket | -25.7 | -551.9 | group | 2.8 (3) | 0-15, B | ok | GROUPS.M-spin |
| M-spin:baskets | small | baskets | -27.7 | -550.2 | 0.50 | 0.5 x 0.5 | 0-15, B | ok | GROUPS.M-spin |
| M-spin:baskets1 | small | baskets | -26.3 | -549.7 | -0.70 | 0.5 x 0.5 | 0-15, B | ok | GROUPS.M-spin |
| M-yard | men | the builders' yard: one stirs the pot, two count sacks, the ox driver, two carpenters at the open front | -103 | -511.1 | group | 15.1 (6) | 0-15, B | ok | GROUPS.M-yard |
| M-yard:jar | small | jar | -105.9 | -507.9 | 0.30 | 0.4 x 0.4 | 0-15, B | ok | GROUPS.M-yard |
| M-tents | men | the two tents on the valley floor: she bakes, her son brings twigs | 344.2 | -200.9 | group | 2.1 (2) | 0-15, B | ok | GROUPS.M-tents |
| M-lane-village | men | village lane between the two houses | -16.4 | -531.4 | path | 18.4 (4 + path) | 0-15, B | ok | GROUPS.M-lane-village |
| M-lane-west | men | the lane, going west; one leads a donkey | -19.9 | -519.8 | path | 38.3 (5 + path) | 0-15, B | ok | GROUPS.M-lane-west |
| M-lane-east | men | the lane, going east | -14.2 | -517.1 | path | 41.9 (5 + path) | 0-15, B | ok | GROUPS.M-lane-east |
| M-porters | men | porters from the ox cart to the stalls: sack on the back | -36.2 | -522.6 | path | 12.4 (2 + path) | 0-15, B | ok | GROUPS.M-porters |
| M-water | men | water from the well to the village, jar on the shoulder | -52.6 | -524.6 | path | 24.2 (2 + path) | 0-15, B | ok | GROUPS.M-water |
| M-yard-road | men | bread and jars from the market to the builders' yard | -76.8 | -515 | path | 20.7 (2 + path) | 0-15, B | ok | GROUPS.M-yard-road |
| P-doves | men | dove seller and two buyers | -51.9 | 465.1 | group | 3.5 (3) | 2-15, B | ok | GROUPS.P-doves |
| P-doves:scaletable | small | scaletable | -52 | 466.4 | 0.00 | 1.5 x 0.6 | 2-15, B | ok | GROUPS.P-doves |
| P-jars | men | water jars: seller and two buyers | -39.9 | 465.1 | group | 3.5 (3) | 2-15, B | ok | GROUPS.P-jars |
| P-jars:scaletable | small | scaletable | -40 | 466.4 | 0.00 | 1.5 x 0.6 | 2-15, B | ok | GROUPS.P-jars |
| P-bread | men | bread and dates: seller and two buyers | -27.9 | 465.1 | group | 3.5 (3) | 2-15, B | ok | GROUPS.P-bread |
| P-bread:scaletable | small | scaletable | -28 | 466.4 | 0.00 | 1.5 x 0.6 | 2-15, B | ok | GROUPS.P-bread |
| P-fest-lambs | men | before a pilgrim festival: lambs, seller and two buyers | 10.1 | 465.1 | group | 3.5 (3) | B | ok | GROUPS.P-fest-lambs |
| P-fest-doves | men | before a pilgrim festival: second dove seller | 22.1 | 465.1 | group | 3.5 (3) | B | ok | GROUPS.P-fest-doves |
| P-fest-doves:scaletable | small | scaletable | 22 | 466.4 | 0.00 | 1.5 x 0.6 | B | ok | GROUPS.P-fest-doves |
| P-fest-fruit | men | before a pilgrim festival: fruit | 34.1 | 465.1 | group | 3.5 (3) | B | ok | GROUPS.P-fest-fruit |
| P-fest-fruit:scaletable | small | scaletable | 34 | 466.4 | 0.00 | 1.5 x 0.6 | B | ok | GROUPS.P-fest-fruit |
| P-way-east | men | pilgrims to the eastern Chuldah gate | 42.3 | 450.3 | path | 28.1 (4 + path) | 2-15, B | ok | GROUPS.P-way-east |
| S-counters | men | the counters of the nine shops of the street | 0 | 0 | group | 1 (0) | 2-15, B | ok | GROUPS.S-counters |
| S-counters:scaletable | small | scaletable | -319.5 | -20 | 1.57 | 1.3 x 0.5 | 2-15, B | ok | GROUPS.S-counters |
| S-counters:scaletable1 | small | scaletable | -319.5 | 20 | 1.57 | 1.3 x 0.5 | 2-15, B | ok | GROUPS.S-counters |
| S-counters:scaletable2 | small | scaletable | -319.5 | 60 | 1.57 | 1.3 x 0.5 | 2-15, B | ok | GROUPS.S-counters |
| S-counters:scaletable3 | small | scaletable | -319.5 | 100 | 1.57 | 1.3 x 0.5 | 2-15, B | ok | GROUPS.S-counters |
| S-counters:scaletable4 | small | scaletable | -319.5 | 140 | 1.57 | 1.3 x 0.5 | 2-15, B | ok | GROUPS.S-counters |
| S-counters:scaletable5 | small | scaletable | -319.5 | 180 | 1.57 | 1.3 x 0.5 | 2-15, B | ok | GROUPS.S-counters |
| S-counters:scaletable6 | small | scaletable | -319.5 | 220 | 1.57 | 1.3 x 0.5 | 2-15, B | ok | GROUPS.S-counters |
| S-counters:scaletable7 | small | scaletable | -319.5 | 260 | 1.57 | 1.3 x 0.5 | 2-15, B | ok | GROUPS.S-counters |
| S-counters:scaletable8 | small | scaletable | -319.5 | 300 | 1.57 | 1.3 x 0.5 | 2-15, B | ok | GROUPS.S-counters |
| R-shepherd | men | the shepherd of the eight sheep by the Sheep Gate road | 253 | -513 | -1.20 | 1 (1) | 0-15, B | ok | GROUPS.R-shepherd |
| R-north | men | the north road along the wall to the Sheep Gate corner | 113.6 | -503 | path | 148.4 (8 + path) | 0-15, B | ok | GROUPS.R-north |
| R-kidron | men | the Kidron road | 299.3 | 2.5 | path | 277.6 (8 + path) | 0-15, B | ok | GROUPS.R-kidron |
| L-ELDERS-1 | men | old people who saw the first House weep (Ezra 3:12) | -221.3 | 372.7 | group | 3.1 (4) | 1 | ok | GROUPS.L-ELDERS-1 |
| L-ELDERS-8 | men | old people who saw the first House weep, before the Nikanor gate | 30 | 7.8 | group | 2 (4) | 8 | ok | GROUPS.L-ELDERS-8 |
| L-FAMILY | men | a father and his two daughters lay a stone of the wall (Neh 3:12) | -60 | 389.3 | group | 2.4 (3) | 1 | ok | GROUPS.L-FAMILY |
| L-FAMILY:block | small | block | -59.6 | 391.4 | 0.00 | 0.8 x 0.5 | 1 | ok | GROUPS.L-FAMILY |
| L-WAGE | men | dusk: the wages are paid on the same day (Deut 24:15), a scribe, the foreman, six in line | 197.8 | -14.1 | group | 7.7 (8) | 3-15 | ok | GROUPS.L-WAGE |
| L-HOME | men | dusk: the workers go home, tools on the shoulder, by the Chuldah gate; dawn: back | 132.5 | 131.3 | path | 193.4 (12 + path) | 3-15 | ok | GROUPS.L-HOME |
| L-QLOAD | men | the quarry: two ox carts being loaded, two drivers and four loaders | 61.2 | -399.1 | group | 31.3 (6) | 2-5 | ok | GROUPS.L-QLOAD |
| L-SCHOOL | men | mornings: a teacher and three children on the xystus | -540 | -26.1 | group | 2.9 (4) | 2-15, B | ok | GROUPS.L-SCHOOL |
| L-SHGATE-S | men | Shabbat: a Levite at each Chuldah gate, no loads go in (Neh 13:19-22) | -43.2 | 434.4 | group | 67.2 (2) | B | ok | GROUPS.L-SHGATE-S |
| L-SHGATE-N | men | Shabbat: two Levites at the Sheep Gate corner | 254 | -495 | group | 2 (2) | B | ok | GROUPS.L-SHGATE-N |
| L-SHABBAT-1 | men | Shabbat: families without loads, up to the Chuldah gate | -114.7 | 446.7 | path | 36.5 (12 + path) | B | ok | GROUPS.L-SHABBAT-1 |
| L-SHABBAT-2 | men | Shabbat: families without loads, from the Chuldah gate to the courts | -68.7 | 202 | path | 102.7 (12 + path) | B | ok | GROUPS.L-SHABBAT-2 |
| L-LEVI-1 | men | two Levite overseers beside the biggest work (Ezra 3:8-9) | -272.2 | 352.8 | group | 1 (2) | 1 | ok | GROUPS.L-LEVI-1 |
| L-LEVI-2 | men | two Levite overseers beside the biggest work (Ezra 3:8-9) | -205.7 | -30.8 | group | 1 (2) | 2 | ok | GROUPS.L-LEVI-2 |
| L-LEVI-3 | men | two Levite overseers beside the biggest work (Ezra 3:8-9) | 144.3 | 11.2 | group | 1 (2) | 3 | ok | GROUPS.L-LEVI-3 |
| L-LEVI-4 | men | two Levite overseers beside the biggest work (Ezra 3:8-9) | -99.2 | -103.3 | group | 1 (2) | 4 | ok | GROUPS.L-LEVI-4 |
| L-LEVI-5 | men | two Levite overseers beside the biggest work (Ezra 3:8-9) | 79.3 | -29.4 | group | 1 (2) | 5 | ok | GROUPS.L-LEVI-5 |
| L-LEVI-6 | men | two Levite overseers beside the biggest work (Ezra 3:8-9) | 19.3 | -12.2 | group | 1 (2) | 6 | ok | GROUPS.L-LEVI-6 |
| L-LEVI-7 | men | two Levite overseers beside the biggest work (Ezra 3:8-9) | -89.3 | 43.5 | group | 1 (2) | 7 | ok | GROUPS.L-LEVI-7 |
| L-LEVI-89ab | men | two Levite overseers beside the biggest work (Ezra 3:8-9) | -57.9 | -10.8 | group | 1 (2) | 8-11 | ok | GROUPS.L-LEVI-89ab |
| L-LEVI-c | men | two Levite overseers beside the biggest work (Ezra 3:8-9) | -45.7 | 43.8 | group | 1 (2) | 12 | ok | GROUPS.L-LEVI-c |
| L-LEVI-d | men | two Levite overseers beside the biggest work (Ezra 3:8-9) | -39.9 | -21.1 | group | 1 (2) | 13 | ok | GROUPS.L-LEVI-d |
| L-LEVI-e | men | two Levite overseers beside the biggest work (Ezra 3:8-9) | -93 | -37.1 | group | 1 (2) | 14 | ok | GROUPS.L-LEVI-e |
| L-LEVI-f | men | two Levite overseers beside the biggest work (Ezra 3:8-9) | -139.7 | -45.2 | group | 1 (2) | 15 | ok | GROUPS.L-LEVI-f |
| L-QROAD-down | men | an ox cart comes down with a stone, a driver beside the left ox | -6.5 | -270.2 | path | 139.2 (1 + path) | 2-5 | ok | GROUPS.L-QROAD-down |
| L-QROAD-up | men | an ox cart goes up empty | -0.5 | -270.2 | path | 139.2 (1 + path) | 2-5 | ok | GROUPS.L-QROAD-up |
| L-QDON | men | a string of three donkeys with sand and lime, two drivers | 11.5 | -269.7 | path | 138.4 (2 + path) | 2-5 | ok | GROUPS.L-QDON |
| L-JAFFA-yard | men | cedar from Jaffa (Ezra 3:7) comes off the cart: a driver, three unload; the carts come by the causeway and the Kiponus gate on the supply lane | -43.2 | -137.4 | group | 10.2 (4) | 4-7, 13-15 | ok | GROUPS.L-JAFFA-yard |
| L-WELL2 | men | dusk: two more women come out to draw (Gen 24:11) | -36.3 | -509 | group | 3 (2) | 0-15, B | ok | GROUPS.L-WELL2 |
| X-3-crane-0 | men | the rope man and the signaller of the crane | 170.8 | -47.5 | group | 7.2 (2) | 3 | ok | GROUPS.X-3-crane-0 |
| X-3-crane-1 | men | the rope man and the signaller of the crane | 172.8 | 57.5 | group | 7.2 (2) | 3 | ok | GROUPS.X-3-crane-1 |
| X-3-crane-2 | men | the rope man and the signaller of the crane | -93.5 | -102.8 | group | 6 (2) | 3 | ok | GROUPS.X-3-crane-2 |
| X-3-cart-3 | men | the driver of the cart | 149 | 96.6 | 1.57 | 1 (1) | 3 | ok | GROUPS.X-3-cart-3 |
| X-3-cart-4 | men | the driver of the cart | -131 | -103.4 | 1.57 | 1 (1) | 3 | ok | GROUPS.X-3-cart-4 |
| X-3-cart-5 | men | the driver of the cart | 203.4 | 39 | 0.00 | 1 (1) | 3 | ok | GROUPS.X-3-cart-5 |
| X-4-crane-6 | men | the rope man and the signaller of the crane | -73.5 | -102.8 | group | 6 (2) | 4 | ok | GROUPS.X-4-crane-6 |
| X-4-cart-7 | men | the driver of the cart | 29 | 40.6 | 1.57 | 1 (1) | 4 | ok | GROUPS.X-4-cart-7 |
| X-5-cart-8 | men | the driver of the cart | 135 | 12.6 | 1.57 | 1 (1) | 5 | ok | GROUPS.X-5-cart-8 |
| X-6-crane-9 | men | the rope man and the signaller of the crane | 68.5 | -36.2 | group | 7.2 (2) | 6 | ok | GROUPS.X-6-crane-9 |
| X-6-crane-10 | men | the rope man and the signaller of the crane | 50.6 | 26 | group | 3.2 (2) | 6 | ok | GROUPS.X-6-crane-10 |
| X-6-cart-11 | men | the driver of the cart | 93 | -3.4 | 1.57 | 1 (1) | 6 | ok | GROUPS.X-6-cart-11 |
| X-7-crane-12 | men | the rope man and the signaller of the crane | -121.5 | 40.8 | group | 7.2 (2) | 7 | ok | GROUPS.X-7-crane-12 |
| X-7-cart-13 | men | the driver of the cart | -51 | 44.6 | 1.57 | 1 (1) | 7 | ok | GROUPS.X-7-cart-13 |
| X-8-crane-14 | men | the rope man and the signaller of the crane | -32.8 | 33.5 | group | 7.2 (2) | 8 | ok | GROUPS.X-8-crane-14 |
| X-8-cart-15 | men | the driver of the cart | -29 | -36.6 | -1.57 | 1 (1) | 8 | ok | GROUPS.X-8-cart-15 |
| X-8-cart-16 | men | the driver of the cart | -15 | 24.6 | 1.57 | 1 (1) | 8 | ok | GROUPS.X-8-cart-16 |
| foreman:1 | men | the foreman of the works | 33 | -396 | 0.00 | 1 (1) | 1 | ok | FOREMAN[1] |
| foreman:2 | men | the foreman of the works | -205 | -46 | 1.57 | 1 (1) | 2 | ok | FOREMAN[2] |
| foreman:3 | men | the foreman of the works | 172 | -39 | 1.57 | 1 (1) | 3 | ok | FOREMAN[3] |
| foreman:4 | men | the foreman of the works | -66 | -82 | 0.00 | 1 (1) | 4 | ok | FOREMAN[4] |
| foreman:5 | men | the foreman of the works | 40 | -36 | 0.00 | 1 (1) | 5 | ok | FOREMAN[5] |
| foreman:6 | men | the foreman of the works | 50 | 12 | 0.00 | 1 (1) | 6 | ok | FOREMAN[6] |
| foreman:7 | men | the foreman of the works | -84 | 44 | 0.00 | 1 (1) | 7 | ok | FOREMAN[7] |
| foreman:8 | men | the foreman of the works | -56 | -22 | 0.00 | 1 (1) | 8 | ok | FOREMAN[8] |
| merchant:1 | men | the merchant | 17 | -394.4 | 0.00 | 1 (1) | 1 | ok | MERCHANT[1] |
| merchant:1:stones | pile | the merchant's stones | 20 | -396 | 0.00 | 1.2 x 1.2 | 1 | ok | MERCHANT |
| merchant:1:cedars | pile | the merchant's cedar logs | 13.6 | -396 | 0.00 | 0.9 x 3 | 1 | ok | MERCHANT |
| merchant:2 | men | the merchant | -203 | 40 | 0.00 | 1 (1) | 2 | ok | MERCHANT[2] |
| merchant:2:stones | pile | the merchant's stones | -200 | 38.4 | 0.00 | 1.2 x 1.2 | 2 | ok | MERCHANT |
| merchant:2:cedars | pile | the merchant's cedar logs | -206.6 | 38.4 | 0.00 | 0.9 x 3 | 2 | ok | MERCHANT |
| merchant:3 | men | the merchant | 133.5 | 97 | 0.00 | 1 (1) | 3 | ok | MERCHANT[3] |
| merchant:3:stones | pile | the merchant's stones | 136.5 | 95.4 | 0.00 | 1.2 x 1.2 | 3 | ok | MERCHANT |
| merchant:3:cedars | pile | the merchant's cedar logs | 130 | 95.4 | 0.00 | 0.9 x 3 | 3 | ok | MERCHANT |
| merchant:4 | men | the merchant | 16 | 36 | 0.00 | 1 (1) | 4 | ok | MERCHANT[4] |
| merchant:4:stones | pile | the merchant's stones | 19 | 34.4 | 0.00 | 1.2 x 1.2 | 4 | ok | MERCHANT |
| merchant:4:cedars | pile | the merchant's cedar logs | 12.6 | 34.4 | 0.00 | 0.9 x 3 | 4 | ok | MERCHANT |
| merchant:5 | men | the merchant | 109 | 19 | 0.00 | 1 (1) | 5 | ok | MERCHANT[5] |
| merchant:5:stones | pile | the merchant's stones | 112 | 17.4 | 0.00 | 1.2 x 1.2 | 5 | ok | MERCHANT |
| merchant:5:cedars | pile | the merchant's cedar logs | 105.6 | 17.4 | 0.00 | 0.9 x 3 | 5 | ok | MERCHANT |
| merchant:6 | men | the merchant | 83 | -13 | 0.00 | 1 (1) | 6 | ok | MERCHANT[6] |
| merchant:6:stones | pile | the merchant's stones | 86 | -14.6 | 0.00 | 1.2 x 1.2 | 6 | ok | MERCHANT |
| merchant:6:cedars | pile | the merchant's cedar logs | 79.6 | -14.6 | 0.00 | 0.9 x 3 | 6 | ok | MERCHANT |
| merchant:7 | men | the merchant | -46 | 47 | 0.00 | 1 (1) | 7 | ok | MERCHANT[7] |
| merchant:7:stones | pile | the merchant's stones | -43 | 45.4 | 0.00 | 1.2 x 1.2 | 7 | ok | MERCHANT |
| merchant:7:cedars | pile | the merchant's cedar logs | -49.4 | 45.4 | 0.00 | 0.9 x 3 | 7 | ok | MERCHANT |
| merchant:8 | men | the merchant | -30 | -44 | 0.00 | 1 (1) | 8 | ok | MERCHANT[8] |
| merchant:8:stones | pile | the merchant's stones | -27 | -45.6 | 0.00 | 1.2 x 1.2 | 8 | ok | MERCHANT |
| merchant:8:cedars | pile | the merchant's cedar logs | -33.4 | -45.6 | 0.00 | 0.9 x 3 | 8 | ok | MERCHANT |

### 5.2 What changes in lists that already exist

**The hired crews (src/crews.js:69 SITES), 8 numbers:** sorag saw (191,9) · gates pile (171,9.5), drop (156,1), the man (165,12) to (170,14) · nashim pile (57,-9), drop (96,-22), the man (57,-24) to (64,-19) · kodesh pile (-184,-57), saw (-150,-56).

**The old site cranes (src/stages.js:42 DEF.….crane):** yesod, guf, karnot (-17,-31) · sovev (-17,-33) · kiyor (-64,30).

**Trees and flags:** olam.peirot[1] (306,34) · NIHUL_FLAGS sw:wall (-286,332), road:bend (-230,-92).

**The child's camp (BOOK.camp):** X0 -266, X1 -198, Z0 -446, Z1 -282 (everything in it moves by +30, +30).

**Agent 4's groups (04-olam-male.md, section 6), tested again together with everything else.** They hold, with these small changes (dx, dz for the whole group with its things):

| group | change | why (measured) |
|---|---|---|
| P12 | +14, +1 | stood on the supply caravans' way out (lane z -126) |
| O2 | 0, -2 | 2.2 amot from the middle of the ox carts' lane (stage 3) |
| s1#5 / s1#9 | 0, -1 / +1, -1 | on the south branch of the quarry road |
| s5#2 | -5, 0 | on the ox carts' lane x 52 |
| s13#2 | -4, +2 | in the hired crew's saw bench, and on the lane |
| s14#10 / s15#3 | +6, +8 / -2, +2 | on the ox carts' lane |
| s6#8 / s7#9 / s8#17 | 0, -1 / 0, -2 / 0, -2 | their slab, trough and cord lay before the gate of the firstborn |
| s14#14 / s15#7 | 0, -1 / 0, -1 | their beam and bowls lay before the Water Gate |
| day#27 | -6, 0 | the logs lay before the gate of the kindling |
| day#17 | new path: (31,312) (120,300) (215,240) (215,0) (215,-300) (0,-330) (-180,-300) (-190,-250) (-235,-190) (-235,0) (-230,250) (-101,312) | goes round the camp's new place |
| C43 | -1.4, 0 | one man on ground of 1:1.4 |
| C30 | new path (-535,24) (-520,24) (-492,24) (-476,24) | the path jumped 13 amot at (-534,27) |
| his market list M, C38, C39, C42, C46 | replaced by my M-…, P-…, P-way-east, R-north | they stood on the old market plan |

## 6. How to paste it (for the LEAD)

1. **Order:** the camp yard and the props first (these rows alone cure O12-01 to O12-06), then the market, then the groups. Agent 4's order (his G2 before the tables) stands.
2. **Two new fields in BOOK.olam rows:** the 6th is the string of stages (today every row is drawn always), the 7th an object. the loop in `src/game/dmuyot/olam.js:26-30` has to skip a row whose stage is not now, and to leave out the random turn and size when `fix: 1`. Everything behind a switch, the old rows stay.
3. **Names that are not files yet:** `awn-…` = the dealers' awning of `src/pens.js`; `c75` = 75-agala-v4 without oxen; `c7o` = the same with two of 22-shor-masa-v3; `sho` = 22-shor-masa-v3; `kev` = 18-keves; `log` = cedar beams. All are bodies and pieces we own: nothing to buy.
4. **Foreman and merchant:** `campAt()` and `merchAt()` read FOREMAN[N] and MERCHANT[N]; the formula stays for a stage that has no row.
5. **Hooks:** the check keeps fixed groups 5 amot from every hook; the walkers of src/crowd.js need the same circle as closed ground (O12-12, seen in stage 6).
6. **After every change of BOOK:** `node docs/brainstorm/tzevet/patch/bdikat-ktovot.mjs`. Exit code 1 = an S0 or S1 is back. A free place for anything: `--find=id`.

**The stall rule used:** rows along a street, 6 amot free between the rows, 3 amot between neighbours, table toward the lane, seller behind it, buyers before it and not in the lane; nothing within 30 amot of the Chuldah stairs, nothing in a gateway; no stall on the Mount and none in the courts, in any stage.

**The numbers of agent 11 (11-higayon-anashim.md):** market 6 stalls and 2 women with baskets, street 9 shops, plaza 3 (6 before a pilgrim festival), valley 1 with potter and coppersmith, quarry 2 carts, quarry road 2 carts and 3 donkeys, outer court 3 carts and 4 oxen, the wage line, the old people of Ezra 3:12, the Levites beside each work: each has an address above. As a rule only, not as addresses: the 44 awnings of the upper market (`src/city.js:579`): a seller under every second one, two buyers before him. The two led donkeys of the valley walk with agent 4's groups there.

## 7. Agent 1's table F (machines), tested with everything else

Good in itself, but in the whole world these places collide: cranes (184,-44) and (184,40) stand on the ox train's lane x 187; (-160,-110) and (-74,-104) across the caravans' lane z -112; (76,-35.5) and (51.5,42) touch the lane x 58 and the beams (58,18) lie on it; beams (-54,-108) on a crew's path; crane (-25.5,42) hides the view s08.work.cam.frame. PROPS in chapter 5 replaces them, one to one. His rule for the men stands and moves with the machine: rope man 6.6 to the side and 10 before the crane, signaller 7 to the other side and 5 before, cart driver 3.4 beside and 9 before. Three cranes stand by a lane or a wall, their men have places of their own (MENFIX).

## 8. What was checked, what was not

**Checked by the script, for every address in every stage 0 to 15 and B:** the game's own buildings (temple, Mount, street, city), the ground, stairs, roads and lanes, gates, camera views of the works, hooks, play zones, the works' own things, reachability on foot.
**Checked in the running game (6 of 6 robot runs):** stages 4, 5, 6, 7, 8. Today: the heights of all props, and photos. The proposal: in stage 7 the game's own floor reader was asked at all 739 points of the new table (every thing, every man, every corner of a path): 713 agree with the script within 0.6 amah. The other 26: 7 on slopes (0.8 to 1.0), 12 at the edges of the city's terraces and streets (1 to 3), 1 cart that already stands there, 1 door lintel (C4's path at (26,28.6): the reader answers 20.4, the top of the chamber's wall), 5 over the leftovers of O12-39. The builders' yard, the market row, the well and the tents were moved in that page only and photographed: all stand on the ground (r7/02-new-yard.jpg, r7/03-new-tents.jpg, r7c/01-market-after.jpg, 02-market-after-top.jpg; the turn of the ox cart in these photos is not the proposed one).
**Also seen, belongs to agent 4 (O4-62):** masons hammer in the empty air in stage 5 too: /tmp/TZ/12/r5/03-s5-nw.jpg (north-west chamber), 02-s5-court.jpg (left and right).
**Not checked:**
- no photo of stages 0 to 3, 9 to 15 and B; of the proposal only the yard, the market row and the tents were photographed, the groups of people, the new south row of stalls and the machines were tested by numbers only;
- the ox trains and caravans were taken from their code, not seen moving;
- the walkers of src/crowd.js and src/life.js have no address; only their closed grounds can be tested;
- the old site cranes were not seen in stage 8: whether they are drawn depends on the crew the child hired;
- the day crowd of phase B on roofs (agent 4's O4-15) was not repeated;
- the animal market of src/pens.js (finished House): stalls, folds, dealers, buyers and shepherds are in the table; its 48 animals were not tested one by one.
