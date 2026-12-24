# 05 · THE UNITED LIST (agent 5, supervisor)

24.12.2026. Made from the files of agents 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, the board and the patches, and from my own checks in the code and in the running game.
Severity: S0 absurd · S1 clearly wrong · S2 odd. A "row" is one line of one agent: the same fault can be a row with three agents, so rows are NOT the number of faults. The number of faults is the number of roots plus the objects.
Coordinates: BOOK grid, 1 = 1 amah, x east, z south. All code places are in `src/` of today's tree, before any patch.

## 0. In one minute

- **59 root causes** hold 250 S0 and 774 S1 rows together with **114 objects** (section 5).
- **Batch 1 is written and waits:** three patches, 22 roots, **41 S0 and 62 S1 rows** (18 of them only partly: 5 S0 and 13 S1, marked with a star). Everything behind a switch.
- **Batch 2** (Phase B stands on its floor): 25 S0 and 17 S1 rows, about 110 lines.
- **Places first.** Agent 12 tested every stall, cart, crane, tent and group: 102 of 330 places of today are impossible (a workshop on the roof of the fortress, a cart on the roof of the east gate, two women in the well). His table of 868 places has none left (tested by numbers, not yet seen). It is the first job of batch 5: 46 S0 and 70 S1 rows in that batch, the largest of all.
- **Do not apply agent 4's people tables as they are.** They dress mothers and children as builders (agent 11), and his diff file is corrupt. First R56, then R31.
- **Agent 9's shadow numbers are wrong as written.** Use −0.0001 and 0.25.
- **At night nobody builds.** Agent 4's cure (torches and hammers at night) is against the law of the building; agent 11 is right. It is question 4 for the owner.
- What nobody looked at: a phone, sound, texts, levels 2 and 3 as pictures. Section 6.

## 1. The batches

| batch | what | roots | S0 rows | S1 rows | S2 rows | state |
|---|---|---|---|---|---|---|
| 1 | READY: three patches, about one hour with the checks | 22 | 41 | 62 | 6 | **ready as three patches** |
| 2 | PHASE B STANDS ON ITS FLOOR AND IS SEEN | 5 | 25 | 17 | 3 | to write |
| 3 | THE FINISHED HOUSE IS WHOLE AND ANSWERS | 4 | 12 | 19 | 2 | to write |
| 4 | SIGNS AND GATES | 5 | 7 | 14 | 1 | to write |
| 5 | THE PEOPLE, part 1: tested places, bodies, guards, stages 0–8 | 5 | 46 | 70 | 18 | tables ready and tested by numbers |
| 6 | THE PEOPLE, part 2: stages 9–15, the service day, the city | 1 | 0 | 1 | 0 | question 1 |
| 7 | EVERY MAN DOES HIS OWN WORK, part 1: names of acts | 4 | 18 | 95 | 0 | to write |
| 8 | EVERY MAN DOES HIS OWN WORK, part 2: he walks, and somebody is at every work | 2 | 3 | 41 | 0 | to write |
| 9 | HANDS AND REAL PEOPLE INSTEAD OF PAPER ONES | 3 | 21 | 30 | 0 | to write |
| 10 | MACHINES | 6 | 9 | 34 | 0 | to write |
| – | NOT NOW: waits for the owner, or is not in play | 2 | 3 | 10 | 0 | question 2 |
| 11… | OBJECTS (section 5) and single rows left with their agents | 114 objects | 65 | 381 | 258 | to write, one family an hour |
| | **all rows of eleven agents** | 59 roots | 250 | 774 | 288 | |

Batches 7 to 10 can change places with the objects. Batches 1 to 5 should stay in this order: 2 needs the floor of 1, 5 needs places and the body rule before the tables, 7 needs people to be there. If the owner wants to SEE the city full first, batch 5 can come directly after batch 1.

## 2. The patches: order and conflicts (tested with `git apply --check` in copies under /tmp)

| patch | what | switch | state |
|---|---|---|---|
| `patch/kelim.diff` | agent 1: missing wall and platform, crane in the sky, small numbers | `?kelim=0` | clean, 20 files |
| `patch/roots.diff` | agent 2: floor under every man, stone before the team | `?feet=0` | clean, but only with `-p0 --unidiff-zero` |
| `patch/05-batch1.diff` | mine: 34 files, about 140 lines, new file `src/game/olam/tnu-tzevet.js` | `?tzevet=0` | clean AFTER kelim.diff (it needs it in h136/world.js) |
| `patch/05-hamon-people.diff` + `patch/05-people.new.js` | agent 4's people, made applicable by me | `?olam=old` | clean after kelim.diff ALONE; **not ready to be used** (R56 first) |
| `patch/05-roots-olam-only.diff` | the part of roots.diff that does not touch hamon.js | `?feet=0` | for the way with people |
| `patch/ktovot-chadashot.mjs` | agent 12: 868 tested places (not a diff: to paste, batch 5) | `?olam=old` | passes his check: S0 0, S1 0 (run by me) |
| `patch/bdikat-ktovot.mjs` | agent 12: the check of all places, 3 seconds, no browser | | run it after every change of BOOK |
| `patch/11-cast.mjs` | agent 11: which body for which group | `?olam=old` | a list, batch 5 |
| `patch/hamon.diff`, `hamon.new.js`, `hamon.orig.js` | agent 4's originals | | **the diff is corrupt at line 124** and wants a file that is not in the folder. Do not use |

**Now (batch 1), in the repo root:**
```
P=docs/brainstorm/tzevet/patch
git apply $P/kelim.diff
git apply -p0 --unidiff-zero $P/roots.diff
git apply $P/05-batch1.diff
node build.mjs
```
The three were applied together in a fresh copy, bundled without a warning and run in the browser: a child's own finished house, the same ten cameras before and after, no error in the console. Picture: `tmunot/today-batch1-he.jpg`. **After that test I added three small things that nobody has seen yet:** the corner stakes of stage 9 go away (`h132/world.js:136`), the ramp's sides turn white (`h133/world.js:139`), finished walls stay in the shading pass (`stages.js` siteOpen, `main.js` HideDuring). Look at them first: the altar's corner and the pier of Nikanor's gate in a child's own finished house.

**Save the tools.** The checks named below lie in /tmp and go with this machine: copy `/tmp/TZ/9/calc` (11 MB) and `/tmp/TZ/11` (6 MB) before it closes.

**Conflicts.** roots.diff ✕ 05-hamon-people.diff: `olam/hamon.js:20`. 05-batch1.diff ✕ 05-hamon-people.diff: `olam/hamon.js:137`. So the people come in batch 5 by hand on top of batch 1: only two places in hamon.js, line 20 (the import and the new-people switch) and lines 137–142 (letters of the quarry, places of the team). Every other order of the three patches of batch 1 works, except 05-batch1 before kelim.

**To check batch 1 (one robot run each, or by eye):** `#stage=4` · `#menof1` · `#b164=hakhel1` · `#b164=nazir1` · `#stage=10` at noon in high quality · a child's own finished house (agent 10's way: `__H151.seedOld()`, then `__audKeep='1'`, then load the page without a hash).

## 3. The root causes, in the order to fix them

How to read: "cures" = rows whose visible fault goes away here (one home for each row); a star = only partly; "helps" = rows that become better here and are finished elsewhere.

### Batch 1 · READY: three patches, about one hour with the checks

**Rows cured: S0 41, S1 62, S2 6.** apply in this order: `patch/kelim.diff` → `patch/roots.diff` → `patch/05-batch1.diff`

**1. R01 · The walls and the platform of a finished stage are not drawn (siteOpen)** · S0 6, S1 3, S2 0
- where: `src/stages.js:1657` siteOpen()
- change: before `requestShadow(true)`: `if (on && st.lay && st.lay.kind !== 'cast') stonesTo(st, st.lay.N, true)`: the count of laid courses stood at 0, and the reveal shader threw the wall, the court's floor and the platform away
- switch: ?kelim=0 · size: 12 lines, in kelim.diff · owner's decision: no
- risk: a stage that is really half built must still show half: tested offline by agent 1 for stages 3–8
- check: `#stage=4`: the court wall stands behind the gates; `#stage=6`, `#b164=siyur1`: the men stand on the chel (steps at x 30, y 6)
- cures: K1-27 K1-73 K1-74 K1-31 D2-78 D2-32 O6-4-10 O10-48 O10-49* · helps: F9-30

**2. R02 · The game still measures on the old hill after it was levelled** · S0 1, S1 1, S2 0
- where: `src/game/h139/act3d.js:17` shownGround()
- change: the hill counts only while its mesh is visible and stage `har` is not done
- switch: ?kelim=0 · size: 3 lines, in kelim.diff · owner's decision: no
- risk: stage 0–1 works stand on the hill: must be looked at once
- check: `#menof1`: the crane's legs on the paving (tmunot/menof_cured.jpg)
- cures: K1-95 K1-60 · helps: K1-93

**3. R03 · Pages opened by a link seed the save too late: gate doors, wooden tower, masts 17 amot too high** · S0 3, S1 0, S2 1
- where: `src/game/index.js:3490` seedPage()
- change: before `restNew()`: `W.setStage(id, 'done', 1, { instant: true })` for the seeded stages har, wall, sorag, gates
- switch: ?kelim=0 · size: 4 lines, in kelim.diff · owner's decision: no
- risk: only link pages (this is what the owner is shown); a child's own save is not touched
- check: `#stage=8`: door tops at y 36, not 54
- cures: K1-59 O6-B13 O6-5-18 O6-10-20

**4. R04 · No wall is drawn under the first crane's bed and its five men** · S0 2, S1 0, S2 0
- where: `src/game/h146/world2.js:99`
- change: the wall's courses up to the bed are shown while the act runs
- switch: ?kelim=0 · size: 9 lines, in kelim.diff · owner's decision: no
- risk: on the short pieces s5–s8 some men still stand past the wall's end (K1-92 stays partly open)
- check: `#menof1`, level 1: stone courses under the golden rectangle
- cures: K1-92* D2-26* · helps: K1-93

**5. R05 · What the child made vanishes in the first half second of the closing film** · S0 0, S1 1, S2 0
- where: `src/game/h109/director.js:1063`
- change: one more `ACTS.__frame` before the first film picture
- switch: ?kelim=0 · size: 2 lines, in kelim.diff · owner's decision: no
- risk: none seen
- check: `#strip1`: play to the end, the white block stays
- cures: K1-82

**6. R06 · Small wrong numbers: ropes one amah thick, helpers inside the hill, tripod feet, crane of stage 13 that never leaves, leaf driving through people** · S0 2, S1 10, S2 1
- where: 20 files, see 01-kelim.md "Ready small repairs"
- change: as in the patch
- switch: ?kelim=0 · size: about 90 lines, in kelim.diff · owner's decision: no
- risk: played offline before and after by agent 1
- check: `#kevesh1` (thin ropes), `#hovala1` (both helpers on the slope), `#b164=parim1` (no 60-amah poles)
- cures: K1-30 K1-17 K1-38 K1-61 K1-83 K1-87 K1-15 K1-94 K1-43 O6-10-2 O6-10-13 O6-10-21 O6-15-16 · helps: K1-21 K1-89 D2-23

**7. R07 · Crews climb into the sky on their own ropes, on golden plans, on roofs; a stutter every 20 s** · S0 3, S1 5, S2 0
- where: `src/actors.js` separate()/PERCH, `src/game/olam/hamon.js:46, :142`, `src/game/dmuyot/olam.js`
- change: floor = the first DRAWN floor under the man, glass plans excluded; the pulled stone 3.5 amot before the first man; the floor memory is cleared five in a hundred each second, not all at once
- switch: ?feet=0 and ?tzevet=0 · size: 40 lines, in roots.diff + 3 in 05-batch1 · owner's decision: no
- risk: a man may stand 1–2 frames lower while the floor loads
- check: `#stage=0` and `#stage=2` (first 20 s): no man in the sky, the rope team on one level
- cures: D2-79 D2-154 D2-155 D2-69 K1-03 O4-38 O4-34* T3-28 · helps: K1-81 K1-07 F9-02

**8. R08 · The altar's ramp is inside out** · S0 2, S1 4, S2 0
- where: `src/game/h133/world.js:69` wedge()
- change: the face order turns when `(x1-x0)*(z1-z0) > 0`: `[a,b,c,a,c,d]`; and when stage 10 is over the rough sides are whitened like the altar (Middot 3:4), `:139`
- switch: ?tzevet=0 · size: 3 lines, in 05-batch1 · owner's decision: no
- risk: none: volume measured before −40, after +40; the closed ramp was seen live, the white sides were added after it: not seen
- check: `#kevesh1`, `#b164=hakhel1`: a closed ramp, no brown boards inside
- cures: O6-B10 O6-10-10* O6-10-11* O6-10-16* D2-05 O10-31 · helps: F9-07

**9. R09 · Grey ghost furniture round the people, black plates across signs (computer only)** · S0 0, S1 4, S2 0
- where: `src/main.js:204–215` HideDuring
- change: before the shading pass hide everything that is a sprite, transparent, a rig (`iA`), an `items` batch, or drawn by the reveal shader (`BCLIP`) while its stage is still being built; show it again after. **9 lines, not one**
- switch: ?tzevet=0 · size: 9 lines, in 05-batch1 · owner's decision: no
- risk: cost: one walk over the scene per frame (measured: 74 objects hidden). My first version left out finished walls too, and the stairs behind Nikanor's pier were painted on the pier (seen in my live test); corrected by one word on the mesh (`stages.js` siteOpen → `whole5`), tested offline, not seen live. Old vessels hidden INSIDE their material (`sanctuary.js:696` uVis, O10-14) are not cured by it
- check: `#stage=10`, quality high, foot of the altar: no trestle (tmunot/today-shading-he.jpg)
- cures: O6-B7 O6-7-17 O8-S7 O8-R2 · helps: O10-14

**10. R10 · The man's act is guessed from the old doll's arms: workers fall on their faces, hammer with empty hands** · S0 6, S1 2, S2 0
- where: `src/game/dmuyot/crowd-dmut.js:42–51` actOf()
- change: bow only if his pose is really `bow`/`kneel`, else push (walking) or stand; hammer only with a hammer, mallet or pick in his hand; `src/avodah3d.js:777` whoever bowed gets up
- switch: ?tzevet=0 · size: 12 lines, in 05-batch1 · owner's decision: no
- risk: some men now only stand where they should do something: that is R37
- check: `#stage=3` two minutes: no carrier lies down; `#b164=shoeva1` night: the officer walks upright
- cures: T3-01 T3-02 T3-53 T3-85* T3-104 T3-107 T3-108* T3-128* · helps: T3-43 T3-44 T3-51 T3-55 T3-60 T3-83 T3-84 T3-95 T3-105 T3-106 T3-111 K1-35 D2-41

**11. R11 · Shadows without men; no shadow at the foot of things** · S0 0, S1 2, S2 0
- where: `src/main.js:161`, `src/game/dmuyot/index.js:219`, `hero-dmut.js:42`
- change: bias −0.0001 and normalBias 0.25, only when the map is 4096; figures throw a real shadow. **Agent 9's −0.00004 / 0.12 is wrong:** it draws jagged teeth on the chel's steps
- switch: ?tzevet=0 · size: 4 lines, in 05-batch1 · owner's decision: no
- risk: more bodies in the shadow map; it is drawn only when something changes. The 2048 map (normal quality) is not touched: not tested
- check: `#stage=10` noon: the shadow begins at the foot; no stripes on the steps
- cures: D2-156 F9-46

**12. R12 · White chalk lines round every figure at night, a black statue by day** · S0 1, S1 1, S2 0
- where: `src/game/dmuyot/index.js:102–109` rim
- change: the edge light uses `abs(dot)` and is multiplied by the strength of the sun
- switch: ?tzevet=0 · size: 3 lines, in 05-batch1 · owner's decision: no
- risk: figures at night become darker: they need a lamp near them (D2-76 only partly cured)
- check: `#b164=deshen1` at night
- cures: D2-76* O8-R5

**13. R13 · The 19th man does not exist; judges and grown men come out as children** · S0 2, S1 1, S2 0
- where: `crowd-dmut.js:15` (not :16) CROWD.MAX, :26–30 pickId
- change: cap 48 for the crews' and the old service's layer; a child's body only for a person made small (`s < 0.9`)
- switch: ?tzevet=0 · size: 6 lines, in 05-batch1 · owner's decision: no
- risk: 30 more skeletons on a weak phone: R57 must follow. Not measured on a phone
- check: `#gazit31` and `#b164=gazit1`: 14 pupils, 2 scribes, 7 judges, none a boy
- cures: D2-11 D2-03* F9-05 · helps: D2-39 O4-09 O4-56

**14. R14 · Giants after a look from afar** · S0 0, S1 1, S2 0
- where: `src/crews.js:1056` farScale
- change: = 1
- switch: ?tzevet=0 · size: 1 line, in 05-batch1 · owner's decision: no
- risk: far crews look as small as they are
- check: `#frame1`, first picture
- cures: D2-12

**15. R15 · Two men in one place** · S0 0, S1 3, S2 0
- where: `src/actors.js:462` SEP_R
- change: 0.62 → 1.2, search cell 1 → 1.3
- switch: ?tzevet=0 · size: 2 lines, in 05-batch1 · owner's decision: no
- risk: men on a narrow scaffold may be pushed to its edge: look at stage 6
- check: `#b164=avtinas1`, `#stage=0`
- cures: F9-32* D2-06* D2-15* · helps: O4-40 O4-42 D2-44 D2-118

**16. R16 · Code swallowed by `//` on one line: white wire cages, a mallet without a man, words on faces** · S0 0, S1 4, S2 3
- where: 14 places (20 exist, not 21; 6 in cut or old works)
- change: the swallowed statement on its own line
- switch: ?tzevet=0 · size: 28 lines, in 05-batch1 · owner's decision: no
- risk: statements that never ran now run: each was read by me
- check: `#pour1` (the knocker is there), `#stage=1` (no wire cages), any praise word above the head
- cures: O6-B1 O6-B2 O6-B3 O6-B4 O6-B5 O6-B6 O6-8-12

**17. R17 · The building site never goes home: brown boards round the altar, glass sheets at Nikanor, flat curtain, flat ceiling, flickering gold walls, earth in the court** · S0 7, S1 17, S2 1
- where: `h132/walls3d.js:91`, `h132/world.js:175`, `h133/world.js:122–129`, `h134/world.js:148–151`, `h135/world.js:200`, `h136/world.js:108`, `h137/world.js:50–96`, `h138/world.js:47–58`, `h139/world3d.js:62`, `h144/world4.js:169`
- change: one question `over(X, stage)` in the new file `olam/tnu-tzevet.js`: when the stage is over, its own site is not drawn; the finished horn is a white block; the House's own curtain, ceiling, doors and gold are seen
- switch: ?tzevet=0 · size: 60 lines, in 05-batch1 · owner's decision: no
- risk: a RETURN to a finished work shows its site only through the act itself. With the flat lid gone the ceiling beams are nearly black (seen live). One number to try by eye, NOT in the patch: `sanctuary.js:428` uTopDark 0.35 → about 0.8. The four corner stakes (`h132/world.js:136`) went in after my live test: not seen
- check: a child's own finished house and `#b164=hakhel1`: see the pair tmunot/today-batch1-he.jpg
- cures: O6-W12 O6-W6* O6-B9 O6-6-1 O6-9-2 O6-9-16 O7-W20 O7-W21 O7-W3 O7-W23 O7-W24 O7-W25 O7-W26 O7-W32 D2-62 F9-31* F9-08 O10-01 O10-06* O10-07 O10-19 O10-23 O10-34 O10-35 O10-42 · helps: D2-99 O7-mincha-1

**18. R19 · Hired masons hammer in empty air on a scaffold nobody draws** · S0 1, S1 0, S2 0
- where: `src/crews.js:237` scaffOf()
- change: null when that scaffold's mesh is not visible
- switch: ?tzevet=0 · size: 2 lines, in 05-batch1 · owner's decision: no
- risk: they stand on the ground instead
- check: `#stage=6`, `#stage=7` north
- cures: O4-62

**19. R20 · Quarrymen of stage 1 still cut stone on the finished marble in stages 2–5** · S0 1, S1 1, S2 0
- where: `src/game/olam/hamon.js:139`
- change: letters `'012345'` → `'01'`
- switch: ?tzevet=0 · size: 1 line, in 05-batch1 · owner's decision: no
- risk: the north becomes empty until R31
- check: `#stage=3` north
- cures: O4-17 O4-18

**20. R21 · "השער נפתח: undefined"** · S0 0, S1 1, S2 0
- where: `src/game/h144/act-bariach.js:169`
- change: a fixed word
- switch: ?tzevet=0 · size: 1 line, in 05-batch1 · owner's decision: no
- risk: none
- check: `#bariach1`, end
- cures: O6-B14

**21. R36 · A break that never ends, men with their arms out** · S0 3, S1 1, S2 0
- where: `src/game/dmuyot/index.js:292, :333, :282`
- change: no breaks for kneel and push; a cut break sets the next one forward; an unknown act name = stand (dig = strike)
- switch: ?tzevet=0 · size: 6 lines, in 05-batch1 · owner's decision: no
- risk: none seen
- check: `#kanaf1`: the carpenter by the pile stands naturally; `#stage=2`: masons go on striking
- cures: T3-42 T3-08 T3-09 T3-78 · helps: T3-109 T3-54 T3-56

**22. R54 · EVERY HIRED WORKER IS DRAWN AS A KOHEN IN THE HOLY GARMENTS (found last, by agent 11)** · S0 1, S1 0, S2 0
- where: `src/game/dmuyot/crowd-dmut.js:17` ROLE
- change: `worker: 'avoda'` (there was no such role, the default is kohen)
- switch: ?tzevet=0 · size: 1 word, in 05-batch1 · owner's decision: no
- risk: none: the four builder bodies are loaded anyway
- check: `#stage=4`: 21 of 21 hired men in work clothes (pair of agent 11 in tmunot/poalim-kohanim-he.jpg)
- cures: O11-32


### Batch 2 · PHASE B STANDS ON ITS FLOOR AND IS SEEN

**Rows cured: S0 25, S1 17, S2 3.** one guard, one table of places, one table of cameras

**23. R22 · Stations put their man at one fixed height: 10 amot over the women's court, or inside the altar, or in the stairs** · S0 18, S1 7, S2 3
- where: `src/game/h157/kit157.js:13` kohenMesh, :43 lambMesh; the places: 02-dmuyot.md table 3a, 09 rows F9-14…26
- change: (a) guard after build and each frame: `if (!g.freeY && x > -92 && Math.abs(z) < 67.5) g.position.y = A.ground(x, z)`. **Never west of −92 or in a chamber: there `ground` gives the roof.** (b) new places: chavitin → x −14 · bechor → (−21, 13) · musafs lanes stop at z −21 and climb with `S10.rampY(z)` · malbish → z 53 · machta pour → (−50, 20), eye (−58, 23, 32) · siyur route z −62 · nisuch singers x −11.5 · kiyor stand x −53.5 · women's court floor 6: nazir, shoeva, pesach2, kupot, hakhel
- switch: ?pB=0 (new) · size: about 60 lines · owner's decision: no
- risk: a man on purpose above the floor (on a ladder, on the pyre) needs `freeY`: kupot, shoeva ladder, olah top
- check: the offline tool `/tmp/TZ/9/calc/acts/run.mjs`, then `#b164=nazir1`, `bechor1`, `malbish1`, `musafs1`: feet on a floor
- cures: D2-80 D2-81 D2-82 D2-83 D2-84 D2-85 D2-86 D2-87 D2-88 D2-90 D2-91 D2-98 F9-14 F9-15 F9-16 F9-17 F9-18 F9-19 F9-20 F9-21 F9-22 F9-23 F9-24 F9-25 F9-26 F9-29 T3-23 D2-09 · helps: D2-96 D2-97 D2-124 D2-125 D2-126 D2-108 D2-109

**24. R24 · The camera of the Gazit looks at the roof** · S0 1, S1 0, S2 0
- where: `src/game/h158/kit158.js:43` gazitOpen(); callers `h161/act-stations5.js:46` (gazit), `h163/act-yachad.js:199` (chelki)
- change: call gazitOpen() in these two stations as payis does
- switch: ?pB=0 · size: 4 lines · owner's decision: no
- risk: the roof must come back when the station ends
- check: `#b164=gazit1`, `chelki1`
- cures: D2-95 · helps: O7-gazit-1 O7-chelki-1

**25. R23 · Cameras inside stone; the open wicket of Nikanor stands before the lens (a child's own game only)** · S0 2, S1 4, S2 0
- where: `src/game/world/grid.js` sB…sB8 cam.eye; list: 09 rows F9-36, F9-47
- change: F9-47: eye (−17, 27, 7) → (−4, 14.5, 0) for yoledet, metzora, tzeruf, bechor, chatat, regel; the 13 others move 3–8 amot out of the stone
- switch: ?pB=0 · size: 30 numbers · owner's decision: no
- risk: each new eye must be tested in BOTH houses (link and own save): `/tmp/TZ/9/calc/newgatecam.mjs`
- check: the six stations in a child's own save
- cures: F9-47 F9-12 F9-03 D2-117 O7-W18 O7-barkai-2 · helps: D2-93

**26. R34 · Men placed by hand beyond the edge: beside the ramp, in the air at the altar's corners** · S0 4, S1 2, S2 0
- where: `h133/nima.js:73`, `h146/act-mashkof.js:298`, `h133/pack.js:67`, `h134/pack.js:62`, `h134/orez.js:65, :112`
- change: nima: side 9.2 → 6.8 and height `S10.rampY(z)`; pack 133/134: side = ramp half width − 1.4 and rampY; orez: pot −1.2, men −1.6; mashkof: men one amah inside the deck
- switch: ?pB=0 · size: 12 numbers · owner's decision: no
- risk: nima levels 2 and 3 need other sides (F9-39)
- check: `#nima1`, `#orezSE1`, `#mashkof1`
- cures: D2-27 D2-59 D2-157 D2-158 F9-39 F9-40

**27. R35 · On stairs the floor is remembered for a square of 2 × 2 amot: singers float over the fifteen steps** · S0 0, S1 4, S2 0
- where: `src/life.js:107` floorAt()
- change: cells of half an amah where the floor is a stair (x −14…32, |z| < 24)
- switch: ?pB=0 · size: 3 lines · owner's decision: no
- risk: more floor questions in the first seconds
- check: `#b164=karoz1`: feet on the steps
- cures: D2-04 F9-45 F9-07 F9-30


### Batch 3 · THE FINISHED HOUSE IS WHOLE AND ANSWERS

**Rows cured: S0 12, S1 19, S2 2.** switch on what the last building stages switched off; let the real vessels move

**28. R25 · The best things of the finished House were switched off by the last building stages: both pyres, ash heap, 24 rings, blood holes, tables of the Ulam, Queen Helena's lamp, the crown of the House** · S0 5, S1 6, S2 1
- where: `h133/world.js:246` (guf), `h134/world.js:176` (karnot), `h136/world.js:230` (ulam), `h137/world.js:135` (heichal); the things: `src/temple.js:175–177, :249–256, :259–289, :530–590`
- change: `stageOwn('guf', true)` hides everything of that set. Leave out the five sub-sets `kodesh:maaracha`, `:maaracha2`, `:tapuach`, `:kli`, `:chazit`. Who steps aside and when: 07, 8.0. The two silver bowls stay off (stage 11 has its own)
- switch: ?beit=0 (new) · size: about 50 lines · owner's decision: **yes, only the four columns** (question 3)
- risk: the pyre must hide in maaracha, haalaa, tapuach, maaracha2, deshen; the ash heap in tapuach, deshen
- check: `#b164=olah1`: a real pyre; `#b164=dam1`: rings; pictures tmunot/real-before-after.jpg
- cures: O7-W0 O7-W1 O7-W2 O7-W6 O7-W30 O7-W11 F9-41 O10-28 O10-29 O10-33 O10-39 O10-44 · helps: O7-K2

**29. R26 · The real vessels never answer the child: the gate stays shut, all lamps already burn, the table is always full** · S0 6, S1 6, S2 0
- where: `X.stages.sanctuary.setDoors / setLamps / setGoldAltar / setBread / setParochot` (`src/sanctuary.js:1317`), `X.stages.water.kiyor / pour`; who needs which: 07, 8.0
- change: two to six calls in each of: shaar, knafayim, nerot, menorah, tzvira, haktara, zahav, panim, lechem, parochet, kiyor, siyur
- switch: ?beit=0 · size: about 50 lines · owner's decision: no
- risk: two traps in the lamps (their numbers run the other way, mirror): row O7-W31
- check: `#b164=shaar1`: the leaves move; tmunot/gate-room-he.jpg
- cures: O7-W31 O7-shaar-1 O7-nerot-1 O7-menorah-1 O7-parochet-1 O7-panim-1 O7-panim-2 O7-tzvira-1 O7-W16 O7-kiyor-2 O7-kiyor-3 O7-shift-5 · helps: O7-zahav-2 O7-haktara-1

**30. R59 · Red flags stand inside the Heichal for ever** · S0 1, S1 0, S2 0
- where: the work markers of stage 15 (opened again for return visits)
- change: no marker inside the House; the return is in the menu
- switch: ?beit=0 · size: 5 lines · owner's decision: no
- risk: the child must still find the way back to the work
- check: a child's own finished house, `#b164=nerot1`
- cures: O10-21

**31. R60 · What still stays behind: the 50-amah lamp with its ladders across the women's court, yellow wire boxes over stage 2, the wax tables of stage 0** · S0 0, S1 7, S2 1
- where: `h130/light3d.js:144–152`, `h130/world.js:260`, `h146/world2.js:99`, `h140/world0.js`, `h137/world.js:97` yard()
- change: lamp and ladders only in stage 5, in shoeva and in the nights of Sukkot; the wire boxes only while he chooses a wall
- switch: ?beit=0 · size: 15 lines · owner's decision: no
- risk: shoeva needs the lamp
- check: `#b164=hakhel1` in a child's own save: nothing crosses the picture
- cures: O6-2-14 O6-0-8 O6-0-10 O6-0-13 O7-W27 O7-W29 O7-W22 O10-69


### Batch 4 · SIGNS AND GATES

**Rows cured: S0 7, S1 14, S2 1.** foreign signs out; a gate one can see from inside

**32. R18 · Signs of other faiths and of today: crosses (coin, seal, gate), Buddhist wheel, Shinto gate, church, nine-branched lamp, funeral urn, steel crane** · S0 4, S1 4, S2 1
- where: `src/ui`-wide emoji; the places: 08 rows S1–S9; the coin and seal pictures
- change: one function `siman(name)`: the sign of a thing is a small picture of OUR thing (42 are already drawn: `src/match3/art.js:365`, `src/tiles/art.js:35–139`, `src/kings/art.js:61`); until then a plain Hebrew word. The ✠ over Nikanor is already ◆ in 05-batch1
- switch: ?simanim=0 (new) · size: about 80 lines · owner's decision: no (he decides nothing; it must go)
- risk: about 60 places; nothing else depends on them
- check: `grep` for the nine characters must return nothing; the coin on the home page has no cross
- cures: O8-S1 O8-S2 O8-S3 O8-S4 O8-S5 O8-S6 O8-S8 O8-S9 O7-neilah-3 · helps: O7-K15 O6-W13

**33. R55 · Gates are painted on a solid block: from inside there is no gate, people walk through stone; Nikanor and the east gate are shut at noon** · S0 1, S1 2, S2 0
- where: `src/batch.js:463–480` door(), gate(); `src/temple.js:87–91, :318`; `src/game/h128/world.js:377`
- change: first the quick one: `closedGate: d('close') && night`. Then a real passage 10 × 20 through the block, leaves against the jambs, a lintel
- switch: ?shaar=0 (new) · size: 1 line + about 60 · owner's decision: no
- risk: the block is also a wall for the walkers' map: leave its box out of the map only in the passage
- check: `#stage=7` from the court: seven openings; people go through them
- cures: O10-46 O4-61 F9-48

**34. R30 · By night a child's building site is empty and black** · S0 1, S1 3, S2 0
- where: `src/game/olam/hamon.js:217` night = nobody
- change: a child's work always runs by daylight; the free walk at night shows a watch: 4 men at a fire, 2 who walk. **Not torches and hammers (agent 4's idea): the Temple is not built at night (Shevuot 15b), agent 11 is right**
- switch: ?yom=0 (new) · size: 10 lines · owner's decision: **yes** (question 4)
- risk: the clock on the wall and the light disagree for the length of one work
- check: clock at 21:00, `#kevesh1`: daylight; the free walk: a fire
- cures: O4-01 O4-13 D2-159 O11-16

**35. R29 · The opening of every shift: the memune knocks at a wall** · S0 1, S1 3, S2 0
- where: `src/game/h157/pack157.js:76–93`, `world/grid.js:2424`
- change: stage 7's night already has the whole scene (`h129/night.js:190–208, :256–275`): use it
- switch: ?pB=0 · size: 30 lines · owner's decision: no
- risk: two scenes share one place: one must be put away
- check: the first look of any shift
- cures: O7-shift-1 O7-shift-2 D2-75 F9-34

**36. R28 · 24 stations: the man turns his back to his work** · S0 0, S1 2, S2 0
- where: rotation stays 0; list D2-89
- change: `g.lookAt(work)` once in kit157 build; a turn when the work moves
- switch: ?pB=0 · size: 8 lines · owner's decision: no
- risk: none
- check: `#b164=kinim1`, `chavitin1`
- cures: D2-89 D2-102 · helps: D2-105 D2-128 T3-118


### Batch 5 · THE PEOPLE, part 1: tested places, bodies, guards, stages 0–8

**Rows cured: S0 46, S1 70, S2 18.** two hours. The three late agents give everything: places (12), bodies and numbers (11), groups (4). Do not start R31 before R56: with today's tables families come out as builders

**37. R46 · No place was ever tested: a workshop on a fortress roof, a cart on the east gate, cranes and carts in walls, on stairs, across the lanes, no market street** · S0 10, S1 16, S2 2
- where: `src/game/world/grid.js` BOOK.olam `:163–183`, BOOK.hamon.props `:284`, BOOK.camp; `src/game/dmuyot/olam.js:26–30`; `src/crews.js:69` SITES; `src/stages.js:42` DEF…crane; `src/game/nihul154/index.js:104` campAt, `nihul155/index.js:445` merchAt
- change: paste `patch/ktovot-chadashot.mjs` (agent 12): first OLAM.camp and PROPS (six S0), then the market, trees, flags, camp, SITEFIX, OLDCRANES, FOREMAN, MERCHANT. The loop in olam.js learns two new fields: the stages of a row, and `fix: 1` = no random turn and size. This file REPLACES table F of 01-kelim.md
- switch: ?olam=old · size: about 60 lines of code and 120 rows of numbers · owner's decision: no
- risk: the child's camp moves by 30 amot east and south: its own stand points move with BOOK.camp, look at one visit to the camp. The proposal was tested by numbers only, never seen
- check: `node docs/brainstorm/tzevet/patch/bdikat-ktovot.mjs new`: S0 0, S1 0 (I ran it: today: 330 places, S0 43, S1 107; the proposal: 868 places, S0 0, S1 0); then `#stage=5`, `#stage=8` and the market from a man's eye. **Run it after every change of BOOK from now on**
- cures: K1-66 K1-67 K1-08 K1-09 K1-76 K1-12 O4-54 O12-01 O12-02 O12-03 O12-04 O12-05 O12-06 O12-14 O12-16 O12-18 O12-19 O12-20 O12-21 O12-22 O12-23 O12-24 O12-25 O12-26 O12-27 O12-28 O12-34 O12-35

**38. R56 · One body for each person: families as builders, twins side by side, the child sees himself ten times** · S0 0, S1 3, S2 1
- where: `src/game/olam/hamon.js:29`, `crowd-dmut.js:18–19, :30`; the finished list: `/tmp/TZ/11/cast.mjs` (copy: patch/11-cast.mjs)
- change: every group of agent 4's tables gets agent 11's body list by name; everywhere else "the body whose nearest copy stands farthest" (8 lines, tested: twins 213 → 1); never the player's own body. **A seam between two agents:** the 64 new groups of agent 12 carry no body list and their keys are not agent 11's. The L- groups and the three new stalls: 11-higayon-anashim.md, end of section 6; the other market groups by their theme from MARKET in 11-cast.mjs (fish, pottery, grain, well …). A group left without a list falls to `who: F` and gets bodies by index: a father comes out as a woman
- switch: ?olam=old · size: 20 lines + the list · owner's decision: no
- risk: none: only owned bodies; an old woman does not exist (use a grown one that sits)
- check: `#stage=3`, `#b164=hakhel1`: a mother is a woman
- cures: O11-03 O11-11 O11-12 O11-24 · helps: D2-03 D2-39

**39. R31 · The world is empty or its people stand in walls, on roofs, under hooks** · S0 35, S1 47, S2 14
- where: agent 4: `patch/hamon.new.js` + guards G1–G15, his groups with agent 12's small moves (FIX4) and new groups (GROUPS, market, street, quarry road); **my split `patch/05-hamon-people.diff` + `patch/05-people.new.js`** (agent 4's own hamon.diff is corrupt and imports a file that is not in the folder)
- change: order: guard G2 (the floor question) → R56 → tables of stages 0–8 → 9–11 → service day → city
- switch: ?olam=old · size: about 700 lines of tables, 150 of code · owner's decision: stages 12–15: **yes** (question 1)
- risk: the largest change of all: 700 lines. It conflicts with roots.diff and 05-batch1 in hamon.js: two places by hand, section 2
- check: per stage one look from above and one from a man's eye; the offline test `/tmp/TZ/9/calc/perch/perch.mjs 6` = 0 men on walls
- cures: O4-02 O4-03 O4-04 O4-05 O4-06 O4-07 O4-08 O4-09 O4-10 O4-14 O4-15 O4-16 O4-19 O4-20 O4-21 O4-22 O4-23 O4-24 O4-25 O4-26 O4-27 O4-28 O4-29 O4-30 O4-31 O4-32 O4-33 O4-35 O4-36 O4-37 O4-39 O4-40 O4-42 O4-43 O4-44 O4-45 O4-48 O4-49 O4-50 O4-51 O4-53 O4-55 O4-56 O4-57 O4-58 O4-59 O4-60 T3-112 T3-114 T3-130 F9-01 D2-71 D2-13 D2-14 D2-68 D2-34 O11-01 O11-02 O11-04 O11-05 O11-06 O11-07 O11-08 O11-09 O11-10 O11-13 O11-14 O11-15 O11-17 O11-18 O11-19 O11-21 O11-22 O11-23 O11-25 O11-26 O11-27 O11-28 O11-29 O11-30 O12-07 O12-08 O12-09 O12-10 O12-11 O12-12 O12-13 O12-15 O12-17 O12-29 O12-30 O12-31 O12-32 O12-33 O12-36 O12-37

**40. R57 · Five crowd layers, each with its own cap: up to 168 skeletons also on a phone** · S0 0, S1 1, S2 1
- where: `hamon.js:47`, `life.js:101`, `crowd-dmut.js:15`, `crews.js`, `avodah3d.js`
- change: one budget for all: phone 40, computer 120 (11, section 4); a group is taken or dropped as one
- switch: ?olam=old · size: 60 lines · owner's decision: no
- risk: without it batch 1 (cap 48) and R31 make weak phones slower. **Nobody has measured a real phone**
- check: frames per second on a phone, before and after
- cures: O11-20 O11-31

**41. R32 · The crew is thrown in one frame to the edge of the picture when a work opens** · S0 1, S1 3, S2 0
- where: `src/crews.js:1063–1145` keepClear, offHold
- change: they walk away (2.6 amot a second) before the camera closes, or are simply not hired there
- switch: ?tnuot=0 (new) · size: 25 lines · owner's decision: no
- risk: a late man may cross the picture
- check: `#kevesh1`, first 3 s
- cures: T3-135 D2-53 D2-152 D2-142 · helps: O4-40


### Batch 6 · THE PEOPLE, part 2: stages 9–15, the service day, the city

**Rows cured: S0 0, S1 1, S2 0.** needs decision 1 (stages 12–15)

**42. R33 · Closing films with no people** · S0 0, S1 1, S2 0
- where: the finales of 9–14
- change: agent 4's groups S9–S14 walk in for the film
- switch: ?olam=old · size: 20 lines · owner's decision: with question 1
- risk: needs decision 1
- check: end of `#kevesh1`
- cures: O4-47


### Batch 7 · EVERY MAN DOES HIS OWN WORK, part 1: names of acts

**Rows cured: S0 18, S1 95, S2 0.** one table of roles and one of stations

**43. R37 · A role has no act of its own: 12 absurd and 53 wrong moments** · S0 12, S1 53, S2 0
- where: `src/game/h109/kit.js` createGang, `src/crews.js` states, `src/game/dmuyot/index.js:67` ACTS
- change: one table role → act (03, lists 1b and 3g); 14 short acts cut out of the 12 clips we own (03, table 1b: from, to, loop)
- switch: ?tnuot=0 · size: about 150 lines · owner's decision: no
- risk: no clip exists for dig, saw, pour, sit, sweep: they come from cuts; the hands will not be exact
- check: offline film tool of agent 3 (03, 6e), then `#stage=3`
- cures: T3-03 T3-04 T3-05 T3-06 T3-07 T3-43 T3-44 T3-45 T3-48 T3-50 T3-51 T3-52 T3-54 T3-55 T3-56 T3-57 T3-59 T3-60 T3-61 T3-62 T3-80 T3-81 T3-82 T3-83 T3-84 T3-86 T3-87 T3-88 T3-92 T3-93 T3-94 T3-95 T3-96 T3-100 T3-101 T3-102 T3-103 T3-105 T3-106 T3-109 T3-120 T3-121 T3-122 T3-123 T3-124 T3-127 T3-129 T3-113 T3-110 K1-35 D2-19 D2-35 D2-38 D2-41 D2-44 D2-45 D2-48 D2-24 D2-50 D2-51 D2-54 D2-55 D2-56 D2-57 O4-41

**44. R42 · The man of the station does nothing: 5 absurd, 29 wrong** · S0 5, S1 29, S2 0
- where: `src/game/h157/kit157.js`: one table station → who → act → where
- change: agent 3's item 5, agent 2's poses (02, table of 12 poses)
- switch: ?tnuot=0 · size: about 120 lines · owner's decision: no
- risk: 79 rows of table: half a line each
- check: ten stations, two pictures each
- cures: D2-07 D2-100 D2-101 D2-103 D2-104 D2-105 D2-106 D2-107 D2-108 D2-109 D2-110 D2-111 D2-112 D2-127 D2-128 D2-129 D2-130 D2-135 D2-136 D2-137 D2-138 D2-134 D2-118 T3-10 T3-12 T3-13 T3-14 T3-19 T3-22 T3-24 T3-116 T3-117 T3-118 F9-38

**45. R38 · All cheer in one frame, some for ever** · S0 0, S1 4, S2 0
- where: `src/game/h146/slice2.js:25` and its copies
- change: each man starts 0–0.9 s later, half only look up, then back to work
- switch: ?tnuot=0 · size: 12 lines · owner's decision: no
- risk: none
- check: end of `#menof1`
- cures: T3-30 T3-31 T3-68 T3-141

**46. R27 · In Phase B the player's own man is hidden in all 79 stations** · S0 1, S1 9, S2 0
- where: `src/game/h139/act3d.js:163` `if (!def.kohen) X.kohen(false)`; `director.js` endAct()
- change: he stays in the picture beside his work (where: R22, table) and is glad at the end
- switch: ?tnuot=0 · size: 20 lines · owner's decision: no
- risk: he must not stand before the thing the finger touches: 09, F9-38 has the free side
- check: `#b164=olah1`
- cures: D2-18 D2-113 D2-119 D2-120 D2-139 D2-114 F9-27 T3-11 O4-11 O4-12 · helps: D2-07


### Batch 8 · EVERY MAN DOES HIS OWN WORK, part 2: he walks, and somebody is at every work

**Rows cured: S0 3, S1 41, S2 0.** 

**47. R39 · Men jump from place to place: 25 works** · S0 2, S1 25, S2 0
- where: `src/game/s0v2/kit.js:50` walk() exists; callers: slice2.js put(), slice1-*.js place(), act-menof, act-mashkof, act-gvul, act-medida
- change: a man whose place moved more than one amah WALKS there
- switch: ?tnuot=0 · size: 60 lines · owner's decision: no
- risk: the act must wait for him or go on without him: decide per act
- check: `#menof1`, `#gvul1`
- cures: T3-33 T3-39 T3-40 T3-41 T3-63 T3-67 T3-69 T3-72 T3-73 T3-74 T3-76 T3-77 T3-136 T3-137 T3-138 T3-139 T3-140 T3-15 T3-20 T3-26 T3-115 T3-132 T3-133 F9-37 D2-73 D2-74 D2-30

**48. R41 · Nobody is at the work of a building stage: a saw saws alone** · S0 1, S1 16, S2 0
- where: the works listed in 02 (D2-17, 28, 33…) and 03 (T3-49, 71…)
- change: one or two men per work from agent 4's tables, with an act of R37
- switch: ?tnuot=0 · size: about 100 lines · owner's decision: no
- risk: needs R37 first
- check: `#wood1`, `#malben1`, `#mukhni1`
- cures: D2-17 D2-28 D2-33 D2-36 D2-43 D2-60 D2-63 D2-65 D2-72 T3-27 T3-49 T3-71 T3-75 T3-79 T3-89 T3-91 T3-142


### Batch 9 · HANDS AND REAL PEOPLE INSTEAD OF PAPER ONES

**Rows cured: S0 21, S1 30, S2 0.** 

**49. R40 · The tool floats beside the hand, hands stay open** · S0 0, S1 15, S2 0
- where: `src/game/dmuyot/index.js` reachArms, `kelim.js` kliMesh
- change: agent 2's poses: tool fixed to the hand bone, fingers closed (drawn proof: tmunot/own-figures-he.jpg)
- switch: ?yad=0 (new) · size: 80 lines · owner's decision: no
- risk: bone names differ in 3 bodies
- check: `#nail1`, `#bkia1` from close
- cures: D2-02 D2-70 D2-16 D2-22 D2-23 D2-37 D2-39 D2-40 D2-42 D2-66 D2-141 K1-16 K1-47 K1-77 T3-17

**50. R43 · Flat paper people and emoji faces in 23 stations** · S0 19, S1 11, S2 0
- where: list: 07 object 4, 02 rows D2-92…97, 124…133
- change: `mk(kind)` of the crowd at the same places
- switch: ?pB=0 · size: about 200 lines · owner's decision: no
- risk: a crowd of 72 (yk) must come from the budget R57
- check: `#b164=kitot1`, `birkat1`, `yk1`
- cures: D2-92 D2-93 D2-94 D2-96 D2-97 D2-124 D2-125 D2-126 D2-131 D2-132 D2-133 D2-08 D2-10 D2-115 D2-116 T3-21 F9-42 F9-43 O7-K9 O7-kitot-1 O7-birkat-1 O7-yk-1 O7-pesach2-1 O7-musafs-1 O7-musafrc-1 O7-gazit-1 O7-chelki-1 O7-karoz-1 O7-omer-1 O7-regel-1

**51. R44 · The player is 1.6 times as high as his mates in some works, a child in others** · S0 2, S1 4, S2 0
- where: `src/stages.js:886` HERO_S 1.6; `dmuyot/gova.js`
- change: life size 3.5 amot for everyone, the player at most ×1.15
- switch: ?gova=0 (new) · size: 5 lines + looks · owner's decision: **yes** (question 5)
- risk: his place on narrow planks changes
- check: `#kanaf1` beside his mates
- cures: D2-01 D2-20 D2-49 D2-52 D2-151 D2-31


### Batch 10 · MACHINES

**Rows cured: S0 9, S1 34, S2 0.** 

**52. R45 · The world's crane: nobody inside, the rope goes nowhere** · S0 3, S1 4, S2 0
- where: `src/game/olam/hamon-props.js` crane
- change: agent 1's rule R1: two men walk in the wheel, wheel angle and stone height are one number
- switch: ?mnof=0 (new) · size: 80 lines · owner's decision: no
- risk: none
- check: `#stage=3`
- cures: K1-01 K1-02 K1-04 K1-05 T3-97 O6-W2 O8-B8

**53. R47 · Rope teams: eight ropes out of one point, the load without a sledge** · S0 1, S1 5, S2 0
- where: `hamon.js:142, :205–211`
- change: agent 1's rule R2: one rope, a sledge under the stone, the end on the ground
- switch: ?mnof=0 · size: 50 lines · owner's decision: no
- risk: none
- check: `#stage=2`
- cures: K1-06 K1-07 K1-81 F9-02 O8-B4 O8-B7

**54. R48 · The child's own crane and lifting gear** · S0 0, S1 9, S2 0
- where: `h146/act-menof.js`, `h144/act-tliya.js`, `h137/taim.js`
- change: rows K1-19…39: hook, sling, load hang on one line
- switch: ?mnof=0 · size: 80 lines · owner's decision: no
- risk: none
- check: `#menof1`, `#tliya1`
- cures: K1-19 K1-20 K1-21 K1-22 K1-93 K1-28 K1-29 K1-39 K1-90

**55. R49 · Loads that move by themselves** · S0 0, S1 7, S2 0
- where: rows K1-25, 34, 41, 75, 80, 84, 85
- change: a man or a rope at each load
- switch: ?mnof=0 · size: 60 lines · owner's decision: no
- risk: needs R37
- check: `#sgira1`, `#golah1`
- cures: K1-25 K1-75 K1-34 K1-41 K1-80 K1-84 K1-85

**56. R50 · Things that must stand and do not** · S0 3, S1 9, S2 0
- where: rows K1-37, 42, 45, 46, 48, 52–55, 62, 86
- change: feet, braces, numbers
- switch: ?mnof=0 · size: 60 lines · owner's decision: no
- risk: none
- check: `#vault1`, `#gallery1`
- cures: K1-86 K1-37 K1-48 K1-42 K1-45 K1-46 K1-52 K1-53 K1-54 K1-55 K1-62 D2-46

**57. R51 · The hauling road goes uphill the wrong way** · S0 2, S1 0, S2 0
- where: `h139/world3d.js` road, `h165/slice1-hovala.js`
- change: turn the road along the hill (K1-89, K1-91)
- switch: ?mnof=0 · size: 40 lines · owner's decision: no
- risk: the act's own numbers hang on it
- check: `#hovala1`
- cures: K1-89 K1-91


### Outside the batches · NOT NOW: waits for the owner, or is not in play

**Rows cured: S0 3, S1 10, S2 0.** 

**58. R52 · The old service: 28 flat games behind two buttons** · S0 2, S1 4, S2 0
- where: `src/game/ui.js:1113, :1114`, `#hatzaga`, `#siyur`
- change: close the two buttons (the code stays); 27 of 28 have a real twin today
- switch: ?yashan=1 opens it again (new) · size: 4 lines · owner's decision: **yes** (question 2)
- risk: the 28th has no twin
- check: the home page: no gold button to it
- cures: D2-77 T3-111 T3-143 O8-O1 O8-O2 O8-O3

**59. R53 · Faults inside works that are not played any more** · S0 1, S1 6, S2 0
- where: 
- change: nothing
- switch: none · size: 0 · owner's decision: no
- risk: 
- check: 
- cures: T3-38 T3-34 T3-36 T3-37 T3-47 T3-64 T3-70


## 4. Doubt: 36 heavy claims checked against the code

| # | claim | agent, rows | place | my verdict | how |
|---|---|---|---|---|---|
| 1 | A finished stage's walls and platform vanish because the count of laid courses stands at 0 | 1 (K1-27, 73, 74) | `src/stages.js:1657` | CONFIRMED | read; the cure is one line in siteOpen, the patch bundles |
| 2 | Link pages hang the gate doors 17 amot too high because the seed comes after the hanging | 1 (K1-59) | `src/game/index.js:3490` | CONFIRMED | read the order seedNew → restNew |
| 3 | The old hill still answers for the ground | 1 (K1-95, 60) | `src/game/h139/act3d.js:19` | CONFIRMED | read; picture before and after by agent 1 |
| 4 | Shadow values −0.00004 / 0.12 cure the missing foot shadow "in one line" | 9 (F9-46) | `src/main.js:161` | **WRONG AS WRITTEN** | tried live: the fault is real, these numbers draw jagged teeth on the chel's steps and a smear on the wall top. −0.0001 / 0.25 is almost clean. Only for the 4096 map |
| 5 | The grey ghost furniture is the shading pass; "one line" | 6 (B7), 8 (S7, R2) | `src/main.js:204–215` | CONFIRMED, **not one line** | tried live, before and after with one camera; nine lines, 74 objects must step out. My own first version made a new fault on finished walls; corrected |
| 6 | No wall under the first crane | 1, 2 (K1-92, D2-26) | `src/game/h146/world2.js:99` | CONFIRMED | read |
| 7 | The ramp is inside out | 6 (B10) | `src/game/h133/world.js:69` | CONFIRMED | own calculation: volume −40 → +40; five wedges turned live, the ramp closes |
| 8 | Finished stages keep their site: the world never asks whether a stage is over | 6, 7, 9, 10 | `src/game/h139/world3d.js:162`, `:59` | CONFIRMED | read; the same in h132…h138 |
| 9 | A break that is cut never ends | 3 (T3-42) | `src/game/dmuyot/index.js:333` | CONFIRMED | read: `nextBrk` is not moved when play() cuts |
| 10 | Workers fall on their faces: the act is guessed from the old arms | 3 (T3-01, 02) | `crowd-dmut.js:42–51` | CONFIRMED | read: `a.bow > 0.6 → bow` for everybody |
| 11 | An unknown act name gives arms out | 3 (T3-08, 09) | `dmuyot/index.js:282` | CONFIRMED | read |
| 12 | Every 20 s all floors are asked again | 3 (T3-28) | `hamon.js:46` | CONFIRMED | read |
| 13 | The 19th man is not drawn | 2 (D2-11) | `crowd-dmut.js:15` | CONFIRMED, line 15 not 16 | read |
| 14 | One in three grown pilgrims becomes a child | 2 (D2-03) | `crowd-dmut.js:18–19` | CONFIRMED | read: yeled, yalda in the lists of grown people |
| 15 | Far crews are drawn as giants | 2 (D2-12) | `src/crews.js:1056` | CONFIRMED | read |
| 16 | Every hired worker is drawn as a kohen | 11 (O11-32) | `crowd-dmut.js:17` (he writes 19) | CONFIRMED | read: ROLE has no `worker`, the default is `kohen`; `crews.js:300` makes `worker` |
| 17 | Masons stand on a scaffold that is not drawn | 4 (O4-62) | `src/crews.js:237` | CONFIRMED | read: no question about visible |
| 18 | The quarry of stage 1 works on in stages 2–5 | 4 (O4-17, 18) | `hamon.js:139` | CONFIRMED | read: letters 012345 |
| 19 | The people of the world need new tables: today's places are in walls and on roofs | 4 (O4-15…36) | `hamon.js:170`, BOOK.hamon | CONFIRMED in 8 places by arithmetic | the other places not recounted |
| 20 | agent 4's hamon.diff can be applied | 4 | `patch/hamon.diff` | **WRONG** | `git apply`: corrupt patch at line 124; it imports `../world/people.js`, which is not in the folder. I made a clean one |
| 21 | The people tables are ready to go in | 4 | `patch/hamon.new.js:104, :184` | **WRONG** | agent 11 is right: 20 groups carry `who: 'W'` and come out as builders, mothers and children among them; kind F takes bodies by index |
| 22 | The service objects are modelled and switched off | 7 (O7-W0, W30) | `src/temple.js:175, :249, :259, :530–590`; four modelHide lines | CONFIRMED | read all of them |
| 23 | The real vessels can move, nobody asks them | 7 (O7-W31) | `src/sanctuary.js:1317` | CONFIRMED | read; no file of h157–h164 calls them |
| 24 | Two walls of gold in one plane flicker | 7, 10 (O7-W32, O10-06) | `h137/world.js:80–86` ↔ `sanctuary.js:463` | CONFIRMED | read: 0.03 amah apart; a live picture shows the broken edge |
| 25 | The flat purple boards hide the good curtain; the flat board hides the good ceiling | 10 (O10-01, 07) | `h138/world.js:47`, `h137/world.js:50–62` | CONFIRMED | live, before and after in a child's own finished house: today-batch1-he.jpg |
| 26 | 21 statements are swallowed by `//` | 6 (B1–B6) | 14 files | **20, not 21** | counted by script; 6 of them in cut or old works; I cured 14 |
| 27 | Stations stand at a constant height | 2, 9 (D2-80…88, F9-14…26) | `h157/kit157.js:9` | CONFIRMED (12 places counted by me) | two agents reached the same list by two ways; the simple cure `y = groundAt` is a TRAP inside rooms (roof) |
| 28 | The curtain house of Nikanor closes the lens in a child's own game | 9 (F9-47, 48) | `h128/world.js:377` | CONFIRMED | read: closedGate has no question about night |
| 29 | The mashkof men are "fixed" (old finding P6) | 9 | `h146/act-mashkof.js:298` | **WRONG** | they stand 1.4 amot past the deck's edge (D2-27) |
| 30 | Edge light shines by itself at night | 8 (R5), 2 (D2-76) | `dmuyot/index.js:102–109` | CONFIRMED | read: no sun in the formula |
| 31 | The old service is still open by two buttons | 2, 3, 8 | `src/game/ui.js:1113–1114` | CONFIRMED | read. That dolls live there: from code only, nobody saw them |
| 32 | The crews should work at night by torch | 4 (O4-01, 13) | `hamon.js:217` | **CONTRADICTED** by 11 (O11-16) | the emptiness is real; the cure is against the law of the building (Shevuot 15b). I follow agent 11 |
| 33 | Of 330 places of today 102 are impossible; the new table of 868 has no S0 and no S1 | 12 (O12-01…37) | `patch/bdikat-ktovot.mjs`, `grid.js:163–284` | CONFIRMED by his own tool, **not seen** | I ran it twice: today S0 43, S1 107; the proposal S0 0, S1 0, S2 42. His eight photos show roof, well, tents, empty street. No photo of the proposal exists |
| 34 | Hiding what is hidden is enough for the ghosts in the Heichal | 6 ↔ 10 (O10-14) | `sanctuary.js:696–706` | UNPROVEN | the old vessels are hidden inside their material; not tried |
| 35 | The tapping hand and all signs land on faces | 6 (B6) | six acts | CONFIRMED | `L` is not declared: the guard throws and is swallowed |
| 36 | The missing motion clips can be cut from the 12 we own | 3 (list 1b) | `dmuyot/index.js:67` | UNPROVEN | no cut was tried in the game; sewing, sitting and pouring will not be exact |

Also corrected on the way: K1-60's first cause (agent 1 himself) · "a third of the crews hang" (agent 4 himself; it was the measuring method) · D2-154 is the start-up only, not a permanent state (agent 2 himself) · agent 7's "black star = the pyre": it is the six boards of stage 10 · `y = groundAt` is a trap inside rooms (agent 2 himself).

## 5. The objects to replace: one list, 114 objects (72 of them with the highest urgency)

The same table for a spreadsheet: `05-chafatzim.csv`. What to do, counted: לבנות בקוד: 64 · לחבר: 33 · לחבר ולבנות בקוד: 7 · לצלם מהדגמים: 4 · להחזיר מה שכובה: 2 · בתיקון 1: 1 · בתיקון 1, ואז בד בקוד: 1 · לבנות בקוד וגם לחבר: 1 · החלטה שלך: 1. **Nothing must be bought.** "בתיקון 1" = batch 1 already does it. The numbers of the agents: 6 = 06-chafatzim-shlavim.md (N…), 7 = 07-chafatzim-shlav-b.md, 8 = 08-chafatzim-olam.md, O10 = 10-bayit.md. "בכמה מקומות" counts the rows and stations of all agents together, so it is a measure of weight, not an exact number.
Where three agents asked for the same thing (fire, log, ashlar, gate-leaf, table, jar, rope, basket), it must be built ONCE, in one file, and called from everywhere: this is the rule that saves the most work.

| מספר | החפץ | איך נראה היום | מה צריך להיות | איפה בקוד | קבוע או זז | גרסאות | מה עושים | דגם שכבר שלנו | בכמה מקומות | דחיפות (5 = הכי) | מספרי הסוכנים |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | סמלי התחנות והשלטים: תמונות קטנות מהדגמים שלנו | אימוג'י: לק, ברז, כנסייה, גלגל בודהיסטי, חנוכייה, צלב | צילום קטן של הכלי האמיתי. קודם כול הסמלים הזרים | h160/m-lishkot4.js:92, h135/dadim.js:253, h128/wicket.js:31, h128/capstan.js:22, h146/act-menof.js:152 | קבוע | 60 סמלים · 16 שלטים · 7 שערים | לצלם מהדגמים | 42 כבר מצוירים | 119 | 5 | 6:N36 7:48 7:28 8:2 |
| 2 | אש אחת לכל המשחק: מדורה, להבה, גחלים | עיגולים שחורים ואדומים, חרוטים כתומים, כדור זוהר | להבות רכות על עצים אמיתיים, גחלים לוחשות, עשן דק | h129/night.js:37, temple.js:444–449, midrash/tsofe/vessels.js:20–33, h144/tnufa4.js:93–99, h130/light3d.js:98–106 | זז | כבויה · קטנה · חזקה · גחלים · אפר | לחבר | האש של שלב 7 כבר טובה | 68 | 5 | 6:N5 7:1 7:52 8:15 O10-53 |
| 3 | כתר הבית, קירות הבית מבחוץ, מעקה וכלה עורב | שלושה בניינים שלא מתאימים זה לזה, קירות כמו קרטון | בית אחד: שיש לבן בשורות, זהב, מעקה וקוצים למעלה. עמודים: החלטה שלך | temple.js:259, h136/world.js:42–60, h165/act165-choma.js:42, h139/world3d.js:103, stages.js | קבוע | גמור | להחזיר מה שכובה | הכול כבר בנוי וכבוי | 36 | 5 | 6:N10 7:3b O10-26 |
| 4 | בול עץ וגזיר (כולל לשכת העצים) | צינורות פלסטיק חלקים בצבע אחד | גזע עקום מעט, קליפה, טבעות בקצה, ענף קטוע | h130/wood3d.js:66, temple.js:344–351, h129/night.js:37–92, h165/slice1-hovala.js:24–25, h128/steps.js:209–211 | זז | עם קליפה · מקולף · מבוקע · מתולע · רטוב · בוער · חרוך | לבנות בקוד | להתחיל מהבול של שלב 5 | 34 | 5 | 6:N9 7:6 8:5 O10-64 |
| 5 | כד, פך, שק, דלי ושברי חרס | צינורות, שעוני חול, 24 כדים זהים | כדי חרס אמיתיים, כמה צורות, שק עם קשר | h130/light3d.js:180–185, h131/pit3d.js:131–143, h131/world.js:111–113, h131/finale.js:222–226, h132/fill3d.js:172–205 | זז | עומד · נוטה · ריק · שבור · חתום בשעווה | לחבר | k06 · k07 · k08 · k17 · k18 · 35 · 52 | 31 | 5 | 6:N32 7:8 8:16 O10-65 |
| 6 | כלי העבודה שכובו בטעות: שתי המערכות, התפוח, 24 הטבעות, נקבי הדם, שולחנות האולם, מנורת הילני | אין: העובדים מצביעים על רצפה ריקה | להדליק אותם מחדש | temple.js:175, :530-590, :249-256, h134/world.js:176, h133/world.js:185, h133/world.js:246, h137/world.js:135 | זז | נמוך · גבוה · שרוף | להחזיר מה שכובה | הכול כבר בנוי | 29 | 5 | 7:3 8:48 O10-28 O10-29 O10-33 O10-39 O10-44 |
| 7 | שולחן, ספסל, מדף (שיש, כסף, עץ) | קרשים על רגלי קופסה, פטריות | שולחנות שיש עם רגליים (8 בבית המטבחיים, 2 ליד הכבש), ספסל נגר | temple.js:183, h140/world0.js:106–111, h140/world0.js:146–153, h144/act-tliya.js:48–51, h144/world4.js:95 | קבוע | שיש · כסף · עץ · שולחן סופר | לחבר ולבנות בקוד | 71-shulchan-shayish-v3 · k03 | 28 | 5 | 6:N30 7:13 8:17 O10-38 O10-43 |
| 8 | עור לכל המשטחים החלקים: עץ, אבן, אדמה, בד | כ-900 חתיכות בצבע אחד חלק | אותו גוף עם תמונה של עץ, אבן, אדמה או בד | tex.js, olam/hamon.js, olam/hamon-props.js, h129/golah3d.js:16, stages.js:2119–2122 | לפי החפץ | עץ 4 · אבן 3 · אדמה 2 · בד 5 | לבנות בקוד | התמונות כבר במשחק | 27 | 5 | 8:1 |
| 9 | דמויות אמיתיות במקום בובות, אנשי נייר ופרצופים | צילינדרים עם כדורים, אימוג'י של פרצופים | הדמויות התלת ממדיות שכבר יש | dmuyot/files.js, h146/act-events.js:199–206, h144/act-kanaf.js:256, h130/gallery.js:580–600, h162/voice162.js:59 | זז | כהנים · לויים · עולים · נשים · ילדים · כהן גדול | לחבר | כל הדמויות שלנו | 26 | 5 | 6:N21 7:4 |
| 10 | קורה וערימת קורות | קופסאות חומות חלקות שנראות כמו מכולה | קורה מרובעת עם סיבים וטבעות בקצה, על אדני עץ | olam/hamon-props.js, stages.js:2247–2318, h165/slice1-bkia.js:444, h146/act-mashkof.js:68–70, h146/act-mashkof.js:60–61 | זז | ארוכה · קצרה · סדוקה; ערימה מלאה · חצי | לבנות בקוד | תמונת העץ במשחק | 26 | 5 | 6:N27 8:19 |
| 11 | אבן גזית | קובייה חלקה בצבע שמנת, כולן אותו דבר (554 רק אצל הצוותים) | אבן מסותתת עם שוליים, פנים מחוספסות ופינה שבורה מעט | tex.js, olam/hamon.js, h146/act-menof.js:42, h140/world0.js:122–123, s0v2/act-muchanut.js:46–57 | זז | גולמית · חצי מסותתת · גמורה (ארוכה, קצרה, פינה) · ענקית | לבנות בקוד | תמונות האבן כבר במשחק | 25 | 5 | 6:N1 8:3 |
| 12 | סל ואלונקה | חרוטים ואימבטיות | סל קלוע, סל זהב, אלונקת עץ | h130/light3d.js:180–185, h131/pit3d.js:131–143, h131/world.js:111–113, h131/finale.js:222–226, h132/fill3d.js:172–205 | זז | ריק · חצי · מלא | לחבר | 34 · 66 · 37 · k09 · k10 | 25 | 5 | 6:N32 7:16 8:16 |
| 13 | החפץ עצמו נגרר, לא אימוג'י | אימוג'י מרחף אחרי האצבע ב-24 תחנות | הדבר האמיתי נישא עם צל במקום שייפול | h158/kit158.js:26, h157/act-olah.js:139, h157/act-deshen.js:111 | זז | לפי החפץ | לבנות בקוד | A.onPlane קיים | 24 | 5 | 7:2 |
| 14 | כבש, איל, עז, פר, תור ויונה | ערימות ואימוג'י; כבש על הכתפיים = כדור וקופסה | בעלי החיים שלנו: מובלים בחבל, עומדים, על הכתפיים | dmuyot/index.js:36, animals.js:343, h158/world158.js:23, h160/world160.js:19–22, h161/world161.js:19–22 | זז | תמים · עם מום; לבן · חום | לחבר | 17-22 · k12-k14 | 23 | 5 | 7:5 8:30 O10-57 |
| 15 | שער: כנף, פשפש, מעבר ומשקוף | לוח חרדל דבוק על קיר אטום; מבפנים אין שער | מעבר אמיתי בקיר, שתי כנפיים עם לוחות ומסמרים שנפתחות | batch.js:463, h129/night.js:256–275, h144/world4.js:46, h144/world4.js:61–62, sanctuary.js:592–594 | זז | עץ · ארד · זהב; פתוח · סגור · פשפש | לחבר ולבנות בקוד | 94-delet-nikanor · שערי שלב 4 ושלב 7 | 23 | 5 | 6:N11 7:7 8:7 O10-46 O10-47 O10-49 |
| 16 | מזרק ושאר 93 כלי הכסף והזהב | קערות כתומות, ובבית אין אף כלי | מזרקי זהב וכסף, מלאים ונוטים, על שולחנות ליד הכבש | h158/m-lishkot.js:90, h158/world158.js:24, h164/pack164.js:345, ulam/shir/view.js:736, ulam/daily/view.js:95 | זז | ריק · מלא · נוטה; זהב · כסף | לחבר | 42-mizrak-v3 | 16 | 5 | 7:11 8:29 O10-73 |
| 17 | עפר, בור, תעלה וערימות | משטחים חדים כמו עלים, שני פסים שחורים על הרצפה | בור עם דפנות, ערימה גבשושית עם שוליים רכים | stages.js:2125–2156, h165/act165-hovala.js:51–56, h165/slice1-bkia.js:225, h139/world3d.js:116, h165/world165.js | זז | יבש · בוץ · ערימת עפר · ערימת שברים · תעלה | לבנות בקוד | אין | 16 | 5 | 6:N2 8:6 8:12 |
| 18 | אבני שדה, חלוקים וחזית המחצבה | קוביות, כדורים, "קלקר" | אבנים עגולות שלמות, כל אחת בגוון אחר, סלע אמיתי במחצבה | h139/world3d.js:75, stages.js:551, h139/act3d.js, h165/slice1-bkia.js:45–80, h131/pit3d.js:41–60 | זז | גדולה · קטנה · חלוק נחל · נקייה · מלוכלכת · סדוקה | לבנות בקוד | 36 מחצבה (חינם) | 15 | 5 | 6:N3 8:26 |
| 19 | אברים עטופים בבד, ושרידים חרוכים | הלוחות החומות והכדורים במנחה ובשלמים | שבע צורות עטופות בד, מלוחות, על האש; ארבעה שרידים שחורים | h158/kit158.js:19, h158/act-evarim.js:34, h157/act-olah.js:38, h158/act-shelamim.js:48, h159/act-stations3.js:184 | זז | עטוף · מלוח · בוער · חרוך | לבנות בקוד | אם לא יצליח: לקנות | 13 | 5 | 7:9 7:43 |
| 20 | בגדי כהונה מקופלים, סודר, מצעים, סחבות | מלבנים שטוחים, גושים חומים | בד עם קפלים ושוליים רכים; ארונות בגדים | h130/light.js:97, h130/light3d.js:157–162, h129/night.js:97–121, h129/night.js:252–255, h129/world.js:81–104 | זז | פרוש · מקופל · ערימה · בלוי · רצועות · מונף | לבנות בקוד | אין | 12 | 5 | 6:N14 7:31 7:59 O10-76 |
| 21 | הכיור, 12 הדדים ואבן הרחיצה | דלי כתום תלוי בחבלים בלי רגל | קערת נחושת על כן, ברזים קטנים, אבן עם שתי כפות רגליים | h135/world.js:89, h135/look.js:70–90, h135/look.js:44–49, dmuyot/files.js, h135/look.js:50–59 | זז | למעלה · בבור; דד סגור · זורם | לחבר | 70-kiyor (ביקשת לעשות אותו שוב לפי הספר) | 12 | 5 | 6:N18 7:33 8:9 O10-40 |
| 22 | לחמים, בצק וסולת | עיגולים חומים | סולת, בצק, ארבעה מיני לחם, 12 חביתין, מצה | temple.js:459–466, h159/world159.js:20–26 | זז | יבש · בשמן · תפוח · אפוי | לבנות בקוד | אין | 12 | 5 | 7:10 |
| 23 | מנעול, בריח ומפתחות | קופסה כהה, פסים צבעוניים | מנעול עם פינים שנופלים, מפתח עץ עם שיניים, צרור מפתחות | h129/night.js:256, h144/act-neila.js:41–42, h144/world4.js:143, h144/act-bariach.js:39, h144/world4.js:113–114 | זז | נעול · פתוח · שבעה מפתחות שונים | לחבר ולבנות בקוד | 45-mafteach-v3 | 12 | 5 | 6:N13 7:18 O10-74 |
| 24 | ספלי הכסף לניסוך, צלוחית הזהב, שולחן הצורף | דליי פלסטיק לבנים | ספל כסף עם חוטם נקוב, צלוחית זהב | h134/world.js:112, h134/look.js:80–92, h134/chotem.js:46, h134/chotem.js:49–56, h134/chotem.js:64–66 | זז | ריק · מלא · מתרוקן; שלם · קרוע | לחבר | 51-sefel-v3 · 50-tzlochit-v3 | 12 | 5 | 6:N17 7:29 8:29 O10-39 |
| 25 | בדיקת מום מקרוב | צורות חומות שטוחות בעדשה | מצלמה שנייה על אותו בעל חיים | h158/kit158.js:21–25, h157/act-olah.js:112–115, midrash/bodek/loupe.js, midrash/bodek/view3d.js | זז | אוזן · עין · שפה · שן · טלף | לבנות בקוד | הכבש שלנו | 11 | 5 | 7:53 8:35 |
| 26 | אבן המזבח והכבש | קופסת פלסטיק לבנה, כבש מקרטון | אבנים שלמות מסוידות, גבשושיות, פינות רכות, קו אדום מצויר | h133/world.js, h131/world.js:177–182, h132/world.js:144, h133/world.js:108, h133/malben.js:65 | קבוע | חדש · מסויד · עם פיח | לבנות בקוד | אין | 10 | 5 | 6:N6 O10-32 O10-37 |
| 27 | מחתה | קופסה עם ידית | מחתת כסף ומחתת זהב עם גחלים | h158/m-lishkot.js:90, h160/world160.js:19–22, h161/world161.js:19–22, h157/world157.js:67–68, h158/world158.js:44 | זז | ריקה · גחלים · אפר | לחבר | 43-machta-v3 | 10 | 5 | 7:12 |
| 28 | מנופים וגלגלות | מנופים מקופסאות בלי אנשים, כדור במקום גלגלת | מנוף גלגל עם שני אנשים בתוכו, חצובה, גלגלת אמיתית | olam/hamon-props.js, h136/world.js:180–191, world/grid.js, h165/slice1-choma.js:23–25, h146/crane3d.js:13–36 | זז | טעון · ריק | לחבר | 74 · 77 · 24 · 38 | 10 | 5 | 6:N8 8:23 O10-23 |
| 29 | קרש ותבנית יציקה | לוחות חומים חלקים | קרשים עבים עם סיבי עץ, עיקולים וראשי מסמרים | h128/world.js:112–137, h131/frame3d.js:39–48, h132/world.js:70–98, h132/walls3d.js:40–70, h132/world.js:40–47 | זז | גולמי · מוקצע · סדוק · מלוכלך בזפת או סיד | לבנות בקוד | תמונת העץ במשחק | 10 | 5 | 6:N4 |
| 30 | אפר ותפוח | ריבועים אפורים (מה שלא הבנת) | ערימת אפר רכה אחת שנגרפת וגדלה | h158/m-tapuach.js, temple.js:544–554, h134/world.js:176, temple.js:567–568, h133/world.js:246 | זז | שכבה · תלם · ערימה · ערימה גבוהה | לבנות בקוד | אין | 9 | 5 | 7:15 |
| 31 | בזך וכף הקטורת | קופסה וכפית | בזך עם מכסה, כף ארוכה | h158/m-lishkot.js:90 | זז | סגור · פתוח · מעשן | לחבר | 47-bazach-v3 · 46-kaf-v4 | 9 | 5 | 7:14 |
| 32 | דרך, חצר ושטח דרוך | דפי נייר על המדרון עם שוליים חדים, ובתחנות לוח שחמט | דרך עם שוליים רכים, חריצי גלגלים, אבנים, עשב יבש | h139/world3d.js:45–53, stages.js, city.js, mount.js:187–191 | קבוע | דרך · חצר · בור · תעלת מים | לבנות בקוד | אין | 8 | 5 | 7:20 8:42 |
| 33 | הפרוכת, ו-13 הפרוכות של הבית | לוחות סגולים שמסתירים את הפרוכת הטובה; מזרן מפוספס | בד כבד ארוג עם קפלים, שוליים ולולאות. ציורים: החלטה שלך | sanctuary.js:244-322, :423, h138/parochot3d.js:47–68, h138/world.js:40–51, h138/parochot3d.js:71, h138/world.js:51 | זז | סגורה · פינה מקופלת · מתנופפת; שני גדלים | בתיקון 1, ואז בד בקוד | הפרוכת של ההיכל כבר מתקפלת | 8 | 5 | 6:N16 7:38 O10-02 O10-03 |
| 34 | מאזניים, מטבעות, כיס ותיבה | מקל עם שתי צלחות, אימוג'י | מאזניים שנוטים, מחצית השקל, סלע, תיבת עץ | match3/art.js:249, pens.js:126–142, nihul155/index.js:453–462, nihul150/screens.js:104, machane/scene.js:192–196 | זז | ישר · נוטה; תיבה סגורה · מלאה | לבנות בקוד | המטבעות כבר מצוירים | 8 | 5 | 7:25 8:33 |
| 35 | עגלה עם שני שוורים ונהג | קרש על שני גלגלים, בלי שור ובלי אדם | עגלה, שני שוורים, נהג לידם; שיירת עצים | olam/hamon-props.js, crews.js:149, h140/world0.js:125, machane/scene.js:292–299, crews.js:150 | זז | ריקה · אבנים · קורות | לחבר | 75 · k04 · k05 · 22-shor-masa | 8 | 5 | 6:N38 7:36 8:8 |
| 36 | ריקוע זהב וכלי המצפים | לוח חלק בצבע חרדל, אריח אדום, מקלות | לוחות זהב אמה על אמה עם מסמרים קטנים, כרית, מברשת, אבן ליטוש | sanctuary.js:460, h137/zahav.js:44–57, h137/zahav.js:47–57, h137/zahav.js:59–72, h137/zahav.js:78–81 | זז | אדום · עמום · מלוטש · קצה מורם · קרוע | לבנות בקוד | תמונת לוחות הזהב במשחק | 8 | 5 | 6:N7 O10-06 |
| 37 | חצוצרות כסף ושופרות | חרוטים | חצוצרת כסף ארוכה, שופר ישר ושופר כפוף | h158/m-lishkot.js:90, h162/world162.js:26 | זז | מונח · בפה | לחבר | 58-chatzotzra · 59-shofar | 7 | 5 | 7:17 O10-74 |
| 38 | מנורות הזהב של עזרת הנשים | צינור צהוב עם ארבעה חרוטים, שני סולמות ענק עומדים תמיד | בסיס מדורג, עמוד מעוצב, ארבע קערות; סולמות רק כשמטפסים | h130/light3d.js:69, temple.js:645–660, h130/wood3d.js:66, h130/light.js:97 | זז | ריק · מלא · דולק | לחבר | המנורה של שלב 5 | 7 | 5 | 6:N26 7:24 8:45 O10-69 |
| 39 | בית המוקד בלילה: מדורה, ישנים ורובדין | עשר קוביות אבן, שישה "ארונות" | אח גדולה, ספסלי אבן לאורך הקירות, כהנים ישנים | h129/night.js:37-92, :190-208, temple.js:433, h164/pack164.js:108–129, world/grid.js:2424 | זז | ישנים · מתעוררים; אש נמוכה · גדולה | לחבר ולבנות בקוד | הלילה של שלב 7 | 6 | 5 | 7:22 O10-53 O10-54 |
| 40 | לחם הפנים | קופסאות זהב | כיכר מקופלת לפי המידות. הצורה: תמונה מחכה לאישור שלך | sanctuary.js:215, temple.js:459–466, h160/world160.js:19–22, h161/world161.js:19–22 | זז | חם · ישן · שש בערימה | לבנות בקוד | loafGeo קיים | 6 | 5 | 7:21 O10-15 |
| 41 | סימן דרך במקום עמודי אור וזכוכיות | עמוד אור בגובה 60, כלובי חוט, טבעות ירוקות, דגלים אדומים בהיכל | דגל על תורן, אדם שמנופף | olam/mabat.js:12–14, olam/ghost.js:11–41, h146/world2.js:37, stages.js:1757–1800, nihul150/flags3d.js:99–106 | זז | פתוח עכשיו · הבא · גמור | לבנות בקוד | אין | 6 | 5 | 8:22 O10-21 |
| 42 | חמשת הכלים בבית המדרש | מטרייה, שולחן בית ספר, פח אשפה, משפך עם הגה | הכלים האמיתיים שלנו בקטן | sanctuary.js:412, midrash/tsofe/vessels.js:43–64, midrash/tsofe/vessels.js:86–100, midrash/tsofe/vessels.js:77–84, midrash/tsofe/vessels.js:66–74 | זז | אחת | לחבר | 67 · 68 · 80 · 69 · 70 | 5 | 5 | 8:9 |
| 43 | כלונס המשואה והרי הלילה | מקל עם כדור, שלושה פסים | כלונס ארז עם קנים ונעורת, אור קופץ מהר להר | h162/act-rc-regel.js:85 (masuot), h164/act-moadim.js:312 (yk), h162/act-shabbat.js:23 (tekiot) | זז | ערום · קשור · בוער; לילה · שחר | לבנות בקוד | אין | 5 | 5 | 7:46 7:58 |
| 44 | כלי הצבע וחוט הסיקרא | עיגולים ופסים בקצה המסך, סרט אדום | קערת צבע, מכחול קנה, ספוג, חוט על קשת | h145/act-ot.js:71–80, h145/world3.js:136–141, h145/act-ot.js:82–95, h145/act-ot.js:402–420, h132/world.js:177–181 | זז | מלא · חצי; חוט רטוב · יבש | לבנות בקוד | אין | 5 | 5 | 6:N15 |
| 45 | מברשת רכה אחת לסיוד, זפת, פחם וזהב | ריבועים שנדלקים אחד אחד (הריבועים שראית באפר) | משיחות מכחול עגולות שגדלות תחת האצבע | h131/finale.js:228–243, h134/orez.js:89–95, h134/orez.js:240–243, h134/world.js:52–54, h137/zahav.js:47–57 | זז | רטוב · יבש · חצי | לבנות בקוד | אין | 5 | 5 | 6:N12 |
| 46 | סוכך, סוכת גפן, דגל ושטיח | שתי קופסאות ירוקות, דף על שני מקלות (463 על הגגות) | ארבעה עמודים, בד ששוקע, עלי גפן | city.js:496–500, city.js:579–584, nihul150/flags3d.js:76–98, nihul150/model.js:25–30, machane/scene.js:197–201 | זז | 6 פסים · ירוק · סתיו | לבנות בקוד | אין | 5 | 5 | 8:40 |
| 47 | תנור ודפוס הלחם | כד עם חור שחור, תיבה אדומה | תנור חרס עם אש, דפוסי זהב | temple.js:459 | קבוע | קר · בוער | לחבר | 82-tanur · 81-dfus | 5 | 5 | 7:23 O10-56 |
| 48 | חותם שעווה, מכתב ומפה | עיגול אדום, משולשים אפורים | חותם שנשבר, מכתב, מפה עם ספינה שזזה | kings/art.js:61, nihul155/model.js:37, nihul155/index.js:216, nihul155/index.js:285–330, nihul155/model.js:81 | זז | שלם · שבור | לחבר | k06 · k08 · החותם והמפה כבר מצוירים | 4 | 5 | 7:47 8:34 |
| 49 | חזית בית: דלת, חלון, מדרגות | מלבנים שחורים דבוקים, מדרגות בגובה אדם | דלת בעומק, חלון, מדרגות אמיתיות | mount.js:82–84, city.js:117, mount.js:97–104, city.js:232–241, mount.js:185–199 | זז | חלון צר · מרובע · מקושת; דלת 3 | לבנות בקוד | k20 · k21 | 4 | 5 | 8:21 |
| 50 | מידות: סאה, קב, לוג | קופסאות | כלי עץ עם חישוקים, קנקנים | h130/light3d.js:125 | זז | ריק · עד הקו · גדוש | לחבר | כלי המידה של שלב 5 | 4 | 5 | 7:27 |
| 51 | מכתשת, סממנים, קטורת, לשכת אבטינס | שלוש קופסאות עם אצבע | מכתש ועלי, 11 ערימות סממנים, עמוד עשן ישר | temple.js:620, sanctuary.js:1317–1322, main.js:788, h138/finale.js:248, avodah/works/places24.js:205–278 | זז | גס · דק; קטורת על גחלים | לבנות בקוד | אין | 4 | 5 | 7:19 O10-59 |
| 52 | נר, פתילה ודשן במנורה | ציור מעל הנר האמיתי | הנר האמיתי של המנורה: פתילה, שמן, פיח, להבה שנדלקת ונכבית | sanctuary.js:1317, main.js:788, h138/finale.js:248, avodah/works/places24.js:205–278 | זז | דולק · כבוי · עם פיח · נקי · מלא | לחבר | המנורה שבהיכל כבר יודעת להידלק | 4 | 5 | 7:26 |
| 53 | אבן מעלה | קוביות עם קצה חד | אבן ארוכה עם קצה שחוק; מעוגלת ל-15 המעלות | h145/act-maalot.js:31, h145/world3.js:161–165, h128/world.js:239–252, h165/slice1-bkia.js:45–80, temple.js | זז | ישרה · מעוגלת · עם סימן סתת | לבנות בקוד | אין | 3 | 5 | 6:N19 |
| 54 | ביכורים ומאכלים | כדורים צבעוניים | שבעת המינים, צלי על שיפוד רימון, מרור | h164/act-moadim.js:179 (bikurim), h164/act-shana.js:251 (pesach2), h162/act-rc-regel.js:146 (regel) | זז | בסל · על השולחן | לבנות בקוד | 95 · 96 · k07 | 3 | 5 | 7:32 |
| 55 | דוכן וחנות עם סחורה | שוק בלי סחורה, דלתות שחורות | דוכן עם סחורה, מוכר וקונים | city.js:579, mount.js:185–199, nihul155/index.js:453–462 | זז | חרס · אוכל · בד · סגור בלילה | לחבר ולבנות בקוד | k01 · k02 · k07 · k09 · k17 | 3 | 5 | 8:25 |
| 56 | המגרפה (כלי הנגינה) | מגרפת אפר | כלי שנזרק. הצורה: שאלת מקורות | h160/act-stations4.js:274 (magrefa) | זז | ביד · באוויר · על הרצפה | לחבר | 55-magrefa-v3 | 3 | 5 | 7:34 O10-75 |
| 57 | טבלת השיש והטבעת בבית המוקד | דף לבן עם טבעת שחורה | לוח שיש שקוע ברצפה, טבעת, שרשרת ומפתחות מתחתיו | h129/night.js:215, temple.js:441–442, temple.js:439–442 | זז | סגורה · מורמת | לחבר | הטבלה של שלב 7 | 3 | 5 | 7:37 O10-55 |
| 58 | טני וכוז | דליים | סל זהב לאפר, כד זהב לפתילות | h160/act-stations4.js:110 (zahav), h160/act-stations4.js:167 (nerot), h161/act-stations5.js:196 (birkat) | זז | ריק · מלא | לחבר | 48-teni-v3 · 49-kuz-v3 | 3 | 5 | 7:30 |
| 59 | מפלס מים ומוט מדידה | ספסל עם פס כחול זוהר | קורה עם תעלת מים ושני אנכים, מוט מסומן | s0v2/act-medida.js:48–52, s0v2/act-medida.js:55–57, h145/act-gvul.js:119–126 | זז | ישר · נטוי | לבנות בקוד | אין | 3 | 5 | 6:N20 |
| 60 | ספר תורה, בימת המלך ודוכן הלויים | מגילה בז' ואימוג'י, שש לבני צעצוע | מגילה, בימת עץ, דוכן אבן עם שלוש מעלות | places.js:101, temple.js:132–137 | זז | סגור · פתוח; בימה בחלקים · בנויה | לחבר | 41-megila · 72-duchan-v3 | 3 | 5 | 7:35 O10-52 |
| 61 | שיח | גוש ירוק חד | ענפים עם עלים | stages.js:510–519, stages.js:516 | זז | ירוק · קוץ יבש · עקור | לבנות בקוד | אין | 3 | 5 | 6:N40 8:11 |
| 62 | גלעין הקרן וגוש המלח | קובייה חומה, אריח לבן באוויר | גלעין עץ עם לולאת חבל, גוש מלח גבישי ביד | h134/chilutz.js:40–42, h134/world.js:59–64, h134/salt.js:14–17 | זז | במקומו · נשלף · מרוח | לבנות בקוד | אין | 2 | 5 | 6:N22 |
| 63 | גפן הזהב | צינור כתום עם כוכבי נייר | גזע מתפתל, עלים כפופים, אשכולות תלויים | stages.js:5050, temple.js:244–248 | גדלה | מעט עלים · מלאה | לבנות בקוד | אין | 2 | 5 | 6:N24 O10-24 |
| 64 | העיר שנעצרת לשבת | שלטים | דוכנים נסגרים, חלונות נדלקים בזה אחר זה | h162/act-shabbat.js:23 (tekiot), h164/act-moadim.js:312 (yk) | זז | פתוח · סגור; כהה · דולק | לבנות בקוד | אין | 2 | 5 | 7:41 |
| 65 | זיתים וחיות מרחוק | 2,300 כדורי זכוכית ירוקה | כרטיסי עלים שצולמו מהדגמים | world.js:202–212, city.js, dmuyot/herd.js:13–14, animals.js:217–341 | זז | עץ קרוב · רחוק · 4 חיות | לצלם מהדגמים | k11 · keves · sair · par | 2 | 5 | 8:41 |
| 66 | מחבת ומרחשת | עיגולים | מחבת שטוחה, מרחשת עמוקה עם מכסה | h159/act-stations3.js:28 (chavitin) | זז | ריקה · עם מנחה | לבנות בקוד | אין | 2 | 5 | 7:39 |
| 67 | מקצועה ושבבים | שתי קופסאות וגלגל | גוף עץ ארוך עם להב וידיות, שבבים מסתלסלים | h137/hakzaa.js:88–99, h137/world.js:101 | זז | להב רדוד · בינוני · עמוק | לבנות בקוד | אין | 2 | 5 | 6:N23 |
| 68 | בית הטוויה: גלגל, פשתן, שוזר חבלים | מלבן חום עם עיגול | גלגל קטן ואדם שהולך אחורה | nihul156/rope-game.js:71–107 | זז | חבל רפוי · טוב · מפותל | לבנות בקוד | אחד הפועלים שלנו | 1 | 5 | 8:14 |
| 69 | סורג | תמונה על דף | רצועות עץ שזורות מעל ומתחת | h145/world3.js:22–33, h145/act-gvul.js:84–99 | קבוע | לוח · פינה · שער | לבנות בקוד | אין | 1 | 5 | 6:N25 |
| 70 | ערבות של 11 אמה | פסים ירוקים | ענף כפוף עם עלים תלויים | h164/act-moadim.js:384 (aravot) | זז | מונח · נישא · על המזבח | לבנות בקוד | 65 לולב לידו | 1 | 5 | 7:40 |
| 71 | שדה העומר: מגל, אבוב, נפות | פסים צהובים | שיבולים, מגל, צינור קלייה, 13 נפות | h162/act-chag.js:80 (omer) | זז | עומד · קשור · קצור | לבנות בקוד | ציורים שהתחלת ועצרת ב-16.12: לשאול לפני שמציירים | 1 | 5 | 7:45 |
| 72 | שמונת ממצאי הסיור | שמונה ציורים על זכוכית | כל ממצא בעולם: כלי על וו לא נכון, טבעת מתנדנדת, עלה | חדש: אין עדיין מקום בקוד | זז | לא בסדר · תוקן | לבנות בקוד | 42-mizrak | 1 | 5 | 7:44 |
| 73 | מים, יין, שמן, דם | עיגולים שטוחים, צינורות | זרם דק, טיפות, פני נוזל שנוטים בכלי | water.js, h130/light3d.js:93, h130/light.js:336, h131/pour3d.js:75–90, h134/chotem.js:43–46 | זז | חוט דק · זרם · טפטוף · התזה | לחבר | המים כבר במשחק | 22 | 4 | 6:N42 7:49 O10-63 |
| 74 | לפיד (אבוקה) | מקל עם כדור כתום, או אימוג'י | לפיד עץ עם להבה, ביד ובמעמד | midrash/tsofe/vessels.js:20–33, h157/kit157.js:32–40, life.js:25–100, actors.js:132, machane/scene.js:202–211 | זז | ביד · במעמד · כבוי | לחבר | 64-avuka-v3 | 21 | 4 | 7:54 8:15 O10-74 |
| 75 | חבל מתוח וסליל חבל | מוטות חומים עבים, צלחות חומות | חבל שזור עם שקיעה וקשר, סליל על הרצפה | olam/hamon.js, h146/slice2.js, h165/slice1-hovala.js:17–22, h165/act165-hovala.js:67, h128/sea.js:90–111 | זז | מתוח · רפוי · כרוך · סליל | לבנות בקוד וגם לחבר | 31-chevel-mida (הסליל) | 18 | 4 | 6:N29 8:4 |
| 76 | יתד, חבל מתיחה ודגלון | עמוד מרובע עם דגל מפלסטיק | יתד מחודד, חבל אמיתי, סמרטוט שזז ברוח | stages.js:2110–2122, s0v2/act-medida.js:54, s0v2/act-medida.js:157, s0v2/act-tochnit.js:142, h140/world0.js:51–64 | זז | תקוע · שבור · עם חבל · עם סמרטוט | לבנות בקוד | אין | 18 | 4 | 6:N28 8:20 |
| 77 | ידיים בשרוולי בד | אצבע צהובה, ידיים שטוחות | זוג ידיים אמיתי שעושה את התנועה | h163/act-yachad.js:41 | זז | פתוחה · סגורה · חפניים · קמיצה | לבנות בקוד | אין | 13 | 4 | 7:50 |
| 78 | קרן המזבח הגמורה | ארובת לבנים עם חור שחור | גוש לבן שלם, אמה על אמה | h134/world.js:49, temple.js:162 | קבוע | גמורה | בתיקון 1 | אין | 13 | 4 | 7:51 O10-34 |
| 79 | כלי הנגינה של הלויים, ולשכת כלי השיר | נקניקיות; הלשכה ריקה | כינור, נבל, מצלתיים, חליל; מתלים בלשכה | ulam/shir/view.js:736, ulam/daily/view.js:95, temple.js | זז | ביד · על המתלה | לחבר | 60 · 61 · 62 · 63 | 11 | 4 | 7:56 8:29 O10-68 O10-75 |
| 80 | כלי עבודה ביד | מקל עם קופסה | פטיש, מקבת, איזמל, מכוש, מסור, גרזן, את | actors.js:170–266, h146/act-zizim.js:53–56, stages.js:2308–2311, stages.js:2278–2290, base141/look3d.js:45–120 | זז | ביד · על המדף | לחבר | 23-28 · 32 · 39 · 40 · 55 | 8 | 4 | 6:N39 8:18 |
| 81 | עמוד, אבן קשת, חלון, קורה מצוירת | צינורות לבנים, מלבנים כחולים, רכבת לגו | עמוד שיש מחורט עם כותרת, חלון משופע לעומק, חמש קורות אלון מגולפות | h136/look.js:47, world.js:110, h136/world.js:110, h130/world.js:75–96, h130/raise.js:172, h130/gallery.js:90–94 | זז | עמוד שוכב · עומד · סדוק | לבנות בקוד | העמוד העגול שבסטיו | 8 | 4 | 6:N33 8:44 O10-22 O10-27 |
| 82 | ננסים, אונקליות וטבעות בית המטבחיים | קורה אדומה אחת, שורה אחת של מקלות | שמונה עמודים עם גוש ארז, ווים בשלוש שורות, טבעות שנפתחות | temple.js:175-183, h134/world.js:176, h133/world.js:246, h137/world.js:135, h136/world.js:230 | זז | וו ריק · עם חלק; טבעת פתוחה · סגורה | לבנות בקוד | 24 הטבעות בנויות וכבויות | 7 | 4 | 7:57 O10-43 O10-44 |
| 83 | סיר זפת, סיר עופרת, גיגית סיד | עיגולים, גזע, שלושה כובעי מסיבה | סיר עם שפה עבה וזפת מבריקה, גיגית עם סיד רטוב | h165/act165-choma.js, h131/pour3d.js:201–210, h131/pour3d.js:239–247, h131/finale.js:216–221, h133/world.js:105 | זז | מלא · חצי · ריק · נשפך | לבנות בקוד | אין | 6 | 4 | 6:N31 |
| 84 | כננת ומזחלת | תוף חלק, קופסה שמחליקה | כננת עם חבל, מזחלת עץ מתחת לכל אבן נגררת | h165/world165.js, h128/world.js:183–198, h128/world.js:139–149, olam/hamon.js | זז | ריקה · טעונה | לחבר | 30 (חינם) · 79-mizchelet | 4 | 4 | 6:N34 8:10 |
| 85 | סכין, מזלג, מגרפת אפר | מקלות | הכלים שלנו ביד | h159/act-stations3.js:177 (nituach) | זז | מונח · ביד | לחבר | 56 · 44 · 55 | 4 | 4 | 7:55 |
| 86 | פיגום וסולם | ארבעה עמודים וקרש, סולם ממקלות | פיגום קשור בחבלים, סולם עם שלבים | h130/light3d.js:69, h130/world.js:229–236, stages.js:2348–2385, h113/pack.js:66, machane/scene.js:270–279 | קבוע | נמוך · שתי קומות · מגדל | לחבר | 26 · 27 · 33 · 34 (חינם) · 36-sulam | 4 | 4 | 7:42 8:24 |
| 87 | שיער הנזיר, הדוד והפסכתר | תוף ארד על קופסה | תלתל שנשרף, דוד רותח, פסכתר על הגחלים | temple.js:356, life.js:154 | זז | קר · רותח; עומד · הפוך | לחבר ולבנות בקוד | 54-psachter-v3 | 4 | 4 | 7:60 7:61 O10-66 |
| 88 | ציר אבן, טריז, מוט ברזל | קופסאות, מחט אפורה | אבן עם שקע מלוטש, טריז אחד, מוט אחד | h144/act-tliya.js:44–47, h144/world4.js:98–107, h128/capstan.js:39, h131/pit3d.js:112–130 | זז | נקי · שחור · מלוטש | לבנות בקוד | 33-teriz · 32 | 3 | 4 | 6:N35 |
| 89 | כבשן סיד | אימוג'י של אש; בעולם אין כלום | כבשן אבן שמעשן שלושה ימים | nihul156/index.js:99 | זז | נטען · בוער · נפתח | לבנות בקוד | אין | 2 | 4 | 8:27 |
| 90 | שרשרת | מקלות וטבעות | חוליות אמיתיות, ברזל וזהב | h135/world.js:149, h136/look.js:68–69, h136/world.js:159–167 | זז | מתוחה · כרוכה | לבנות בקוד | אין | 2 | 4 | 6:N37 |
| 91 | תקרת ההיכל ורצפתו | הקורות יוצאות כמעט שחורות; רצפה של חצר | אור על קורות הזהב, רצפת שיש בהירה ומבריקה | sanctuary.js:462, :467-488, h137/world.js:50–62 | קבוע | אחת | לבנות בקוד | התקרה כבר בנויה | 2 | 4 | O10-07 O10-08 |
| 92 | אבן קלע וכדי מטרה | כדור פלדה, פעמוני קבלה | אבן, כדי חרס שנשברים | ulam/kela/art.js:251 | זז | שלם · שבור | לצלם מהדגמים | k06 | 1 | 4 | 8:37 |
| 93 | ברוש | 230 חרוטים ירוקים בלי גזע | גזע ועלים, זז ברוח | world.js:215–221 | זז | קרוב · רחוק | לבנות בקוד | אין | 1 | 4 | 8:32 |
| 94 | כור, סדן ומפוח | גלילים ושלוש קופסאות | כור עם גחלים, סדן, מפוח שנושם | machane/scene.js:209–211 | זז | קר · לוהט | לבנות בקוד | אין | 1 | 4 | 8:28 |
| 95 | לשון של זהורית | פס אדום | רצועת צמר שמלבינה | h164/act-moadim.js:312 (yk) | זז | אדום · ורוד · לבן | לבנות בקוד | אין | 1 | 4 | 7:62 |
| 96 | לשכת הגזית: מקום הסנהדרין | שבע ספות לבנות, פסי זהב | ספסל אבן בחצי עיגול, שני סופרים, שלוש שורות תלמידים | h129/world.js:58 | קבוע | ריקה · יושבים | לבנות בקוד | אין | 1 | 4 | O10-62 |
| 97 | לשכת הטלאים | אבוס כמו מטוס, פודינג צהוב, בלי טלאים | שישה טלאים, קש, מים, שער נמוך | temple.js:450, pens.js | זז | אחת | לחבר | keves · הקש של העיר | 1 | 4 | O10-57 |
| 98 | מה שהילד קנה נראה על הכהן שלו | שום דבר לא משתנה | אבנט, מגבעת או כלי ביד | base141/look3d.js:45–120 | זז | 31 פריטים | לחבר | המנגנון קיים | 1 | 4 | 8:36 |
| 99 | עשן המערכה | כדור לבן ברוחב חצי מזבח, מכסה את המזבח ואת הבית | עמוד עשן ישר ודק, שקוף למעלה | life.js:155 | זז | גבוה · נמוך | לבנות בקוד | אין | 1 | 4 | O10-36 |
| 100 | שלושה עשר שופרות לנדבה | אין | 13 תיבות עם פה צר, על כל אחת כתובת | חדש: אין עדיין מקום בקוד | קבוע | 13 כתובות | לחבר | 76-shofar-nedava-v3 | 1 | 4 | O10-70 |
| 101 | דברים קטנים: אנך, נוצה, שבבים, כן, מקל | קופסאות קטנות | דגם קטן אחד לכל דבר | h146/act-mashkof.js, h130/raise.js:112–124, h128/sea3d.js:593–620, h128/sea.js:118–149, h128/sea3d.js:764–782 | זז | לפי הדבר | לבנות בקוד | 30-anach | 11 | 3 | 6:N41 8:47 |
| 102 | מסך פשתן, לוח היום, מדפים | מלבנים | בד על שני עמודים, לוח עץ, מדף | h162/world162.js:14–25, world/grid.js:2609, h164/pack164.js | זז | פתוח · סגור | לבנות בקוד | אין | 8 | 3 | 7:63 |
| 103 | המוכני: גלגל הכיור | מתקן אתר בנייה עם סולם | גלגל עץ נמוך ליד הכיור | h135/world.js:118, temple.js:479–527 | זז | למעלה · למטה · מסתובב | לחבר ולבנות בקוד | 38-galgelet | 5 | 3 | 7:65 O10-41 |
| 104 | מלח (במזבח ובלשכת המלח) | שלושה חרוטים לבנים | ערימת מלח גס אפור-לבן, מלח מפוזר | temple.js:599 | זז | ערימה · מפוזר · רטוב | לבנות בקוד | אין | 5 | 3 | 7:64 O10-60 |
| 105 | התיבה התלויה של האומנים | קרשים מוארים כמו דף אחד | תיבת עץ עבה, פתח, נר חרס, חבלים | h138/teivah3d.js:62–73, h138/teivah-view.js:74, h138/teivah3d.js:74, h138/teivah-view.js:69, h138/parochot3d.js:74–76 | זז | תריס פתוח · חצי · סגור | לבנות בקוד | אין | 3 | 3 | 6:N43 |
| 106 | חיות העץ של לוח הפר | אימוג'י | הדגמים שלנו בקטן, מעץ | h164/act-shana.js:178 (parim), h162/act-rc-regel.js:221 (regluach), h161/act-cards5.js:165 (tzeruf) | זז | ארבעה סוגים | לצלם מהדגמים | par · keves · sair | 3 | 3 | 7:66 |
| 107 | לשכת הפרווה ולשכת המדיחין | עורות כמו דלתות מסבאה, פטריות | עורות פרושים ומלוחים, שקתות עם מים, מקווה על הגג | temple.js:602-617, places.js:73 | קבוע | אחת | לבנות בקוד | אין | 3 | 3 | 6:N45 O10-60 O10-61 |
| 108 | שוקת, ערימת קש, סככה | קופסת אבן, עוגה צהובה | שוקת חצובה, קש, סככת קנים | pens.js | קבוע | מלא · ריק | לבנות בקוד | הקש של לשכת הטלאים | 3 | 3 | 8:39 |
| 109 | כלוב נצרים ליונים | 8 מקלות בין שתי עוגות | כלוב קלוע | pens.js:102–119 | זז | מלא · ריק | לבנות בקוד | אין | 2 | 3 | 8:38 |
| 110 | סדקים וסימנים | פסים שחורים | סדק משונן עם קצה כהה | h128/world.js:165–169, h136/world.js:153, h136/kelonsa.js | גדל | קטן · ארוך | לבנות בקוד | אין | 2 | 3 | 6:N44 |
| 111 | עטרות באולם | חצאי טבעות כהות עם קוצים | עטרות זהב שלמות עומדות בחלון | h136/look.js:71 | קבוע | ארבע שונות | לבנות בקוד | אין | 1 | 3 | O10-25 |
| 112 | תבליט שושן ומצבות קדרון | שבע קופסאות צהובות, חרוטים | תבליט, מצבות חצובות | mount.js:149–150, city.js:445–452 | קבוע | אחת | לבנות בקוד | אין | 2 | 2 | 8:46 |
| 113 | גמל הולך וחמור הולך | החמורים שלנו פסלים, גמל אין | בעל חיים עם שלד. קנייה: רק אם תרצה | חדש: אין עדיין מקום בקוד | זז | הולך · עומד · טעון | החלטה שלך | אין לנו | 1 | 2 | 8:Z3 |
| 114 | טבלת הזהב של הסוטה | אין | לוח זהב עם שורות קטנות, בלי שם כתוב | חדש: אין עדיין מקום בקוד | קבוע | אחת | לבנות בקוד | אין | 1 | 2 | O10-30 |

## 6. Coverage: who looked at what

L = live in today's build with own measurement · P = in pictures (today's, or older ones whose code has not changed) · O = played offline or read in the code, no picture · empty = nobody.

### 6.1 The building stages

| stage | minigame | 1 tools | 2 people | 3 motion | 4 crowd round it | 6 objects | 9 physics | levels 2–3 | hole |
|---|---|---|---|---|---|---|---|---|---|
| 0 | seker | P | L | O | L (stage) | P | P | O |  |
| 0 | gram | P | P | O | L (stage) | P | P | O |  |
| 1 | bkia | P | P | O | L (stage) | P | P | O |  |
| 1 | hovala | P | P | O | L (stage) | P | P | O |  |
| 1 | choma | P | P | O | L (stage) | P | P | O |  |
| 2 | menof | P | L | O | L (stage) | P | P | O |  |
| 2 | mashkof | P | P | O | L (stage) | P | P | O |  |
| 2 | sgira | P | P | O | L (stage) | P | P | O |  |
| 3 | gvul | P | P | O | L (stage) | P | P | O |  |
| 3 | ot | P | P | O | L (stage) | P | P | O |  |
| 3 | maalot | P | P | O | L (stage) | P | P | O |  |
| 3 | hish | P | P | O | L (stage) | P | P | O |  |
| 4 | kanaf | P | L | O | L (stage) | P | P | O | level 3 from code |
| 4 | tliya | P | L | O | L (stage) | P | P | O |  |
| 4 | bariach | P | L | O | L (stage) | P | P | O |  |
| 4 | neila | P | L | O | L (stage) | P | P | O |  |
| 5 | gallery | P | P | P | L (stage) | P | P | O |  |
| 5 | wood | P | P | P | L (stage) | P | P | O | today's build not seen by agent 2 |
| 5 | light | P | P | P | L (stage) | P | P | O | today's build not seen by agent 2 |
| 5 | eve | P | P | P | L (stage) | P | P | O |  |
| 6 | sea2 | P | L | P | L (stage) | P | P | O |  |
| 6 | capstan | P | L | P | L (stage) | P | P | O |  |
| 6 | ring | P | P | P | L (stage) | P | P | O | levels 8 and 15 of the ring never seen; today not reached |
| 6 | wicketN | P | P | P | L (stage) | P | P | O | today not seen |
| 6 | close | P | P | P | L (stage) | P | P | O | today not reached (the link opens the film of stage 3) |
| 7 | gazit3 | P | L | P | L (stage) | P | P | O |  |
| 7 | golah | P | L | P | L (stage) | P | P | O | levels 2–3 from code |
| 7 | vault | P | L | P | L (stage) | P | P | O | level M from code |
| 7 | night | P | L | P | L (stage) | P | P | O |  |
| 8 | pit | P | L | P | L (stage) | P | P | O | levels 2–3 from code |
| 8 | frame | P | L | P | L (stage) | P | P | O |  |
| 8 | pour | P | L | P | L (stage) | P | P | O | levels 2–3 from code |
| 8 | finale | P | L | P | L (stage) | P | P | O |  |
| 9 | form | P | P | P | O (stage) | P | P | O |  |
| 9 | fill | P | P | P | O (stage) | P | P | O |  |
| 9 | strip | P | P | P | O (stage) | P | P | O |  |
| 9 | sikra | P | P | P | O (stage) | P | P | O |  |
| 10 | nail | P | P | P | O (stage) | P | P | O |  |
| 10 | malben | P | P | P | O (stage) | P | P | O |  |
| 10 | kevesh | P | P | P | O (stage) | P | P | O |  |
| 10 | nima | P | P | P | O (stage) | P | P | O |  |
| 11 | orez | P | P | P | O (stage) | P | P | O |  |
| 11 | chilutz | P | P | P | O (stage) | P | P | O |  |
| 11 | fix | P | P | P | O (stage) | P | P | O |  |
| 11 | chotem | P | P | P | O (stage) | P | P | O |  |
| 12 | dadim | P | P | P | O (stage) | P | P | O |  |
| 12 | mukhni | P | P | P | O (stage) | P | P | O |  |
| 12 | hamshacha | P | P | P | O (stage) | P | P | O |  |
| 13 | maltra | P | P | P | L (stage) | P | P | O |  |
| 13 | kelonsa | P | P | P | L (stage) | P | P | O |  |
| 13 | sharsheret | P | P | P | L (stage) | P | P | O |  |
| 14 | taim | P | P | P | O (stage) | P | P | O |  |
| 14 | hakzaa | P | P | P | O (stage) | P | P | O |  |
| 14 | zahav | P | P | P | O (stage) | P | P | O |  |
| 15 | teivah | P | P | P | O (stage) | P | P | O |  |
| 15 | parochot | P | P | P | O (stage) | P | P | O |  |
| 15 | finale | O | O | P | O (stage) | O | O | O | **the finale is known from the code only** |

### 6.2 The service, 79 stations

| pack | station | 1 tools | 2 people | 3 motion | 4 crowd | 7 objects | 9 physics | own save | hole |
|---|---|---|---|---|---|---|---|---|---|
| h157 | siyur | O | P | O | O | P | P | O | not seen in a running page today |
| h157 | kiyor | O | L | O | O | P | P | O |  |
| h157 | deshen | O | P | O | O | P | P | O | not seen in a running page today |
| h157 | maaracha | O | P | O | O | P | P | O | not seen in a running page today |
| h157 | olah | O | P | O | O | P | P | O | not seen in a running page today |
| h158 | payis | O | L | O | O | P | P | O |  |
| h158 | tapuach | O | P | O | O | P | P | O | not seen in a running page today |
| h158 | maaracha2 | O | P | O | O | P | P | O | not seen in a running page today |
| h158 | barkai | O | P | O | O | P | P | O | not seen in a running page today |
| h158 | evarim | O | P | O | O | P | P | O | not seen in a running page today |
| h158 | shelamim | O | P | O | O | P | P | O |  |
| h158 | mincha | O | P | O | O | P | P | O |  |
| h158 | etzim | O | P | O | O | P | P | P |  |
| h158 | tlaim | O | P | O | O | P | L | O |  |
| h158 | kelim | O | P | O | O | P | L | O |  |
| h159 | chavitin | O | L | O | O | P | P | O |  |
| h159 | dam | O | P | O | O | P | P | O | not seen in a running page today |
| h159 | nituach | O | P | O | O | P | P | O | not seen in a running page today |
| h159 | haalaa | O | P | O | O | P | P | O | not seen in a running page today |
| h159 | nisuch | O | P | O | O | P | P | O |  |
| h159 | todah | O | P | O | O | P | P | O | not seen in a running page today |
| h159 | asham | O | P | O | O | P | P | O | not seen in a running page today |
| h159 | kinim | O | L | O | O | P | P | O |  |
| h159 | chotamot | O | P | O | O | P | L | O |  |
| h159 | malbish | O | P | O | O | P | L | O |  |
| h159 | avtinas | O | P | O | O | P | L | O |  |
| h159 | shayara | O | P | O | O | P | L | O |  |
| h160 | shaar | O | P | O | O | P | P | O | not seen in a running page today |
| h160 | zahav | O | P | O | O | P | P | O | not seen in a running page today |
| h160 | nerot | O | P | O | O | P | P | O | not seen in a running page today |
| h160 | machta | O | P | O | O | P | P | O | not seen in a running page today |
| h160 | magrefa | O | P | O | O | P | P | O | not seen in a running page today |
| h160 | chatat | O | P | O | O | P | P | O | not seen in a running page today |
| h160 | yoledet | O | P | O | O | P | P | O | not seen in a running page today |
| h160 | lechem | O | P | O | O | P | P | O | not seen in a running page today |
| h160 | benachiya | O | P | O | O | P | P | O | not seen in a running page today |
| h160 | neilah | O | P | O | O | P | P | O | not seen in a running page today |
| h160 | shichin | O | P | O | O | P | L | O |  |
| h160 | ama | O | P | O | O | P | P | O | not seen in a running page today |
| h161 | gazit | O | L | O | O | P | P | O |  |
| h161 | tzvira | O | P | O | O | P | P | O | not seen in a running page today |
| h161 | haktara | O | P | O | O | P | P | O | not seen in a running page today |
| h161 | birkat | O | L | O | O | P | P | O |  |
| h161 | menorah | O | P | O | O | P | P | O | not seen in a running page today |
| h161 | nazir | O | L | O | O | P | P | O |  |
| h161 | metzora | O | L | O | O | P | P | O |  |
| h161 | bechor | O | L | O | O | P | P | O |  |
| h161 | tzeruf | O | P | O | O | P | P | O | not seen in a running page today |
| h161 | parochet | O | P | O | O | P | P | O | not seen in a running page today |
| h161 | karoz | O | P | O | O | P | L | O |  |
| h161 | drachim | O | P | O | O | P | P | O | not seen in a running page today |
| h161 | tzon | O | P | O | O | P | P | O | not seen in a running page today |
| h162 | tekiot | O | P | O | O | P | L | O |  |
| h162 | panim | O | P | O | O | P | L | O |  |
| h162 | musafs | O | P | O | O | P | L | O |  |
| h162 | chaluka | O | P | O | O | P | L | O |  |
| h162 | musafrc | O | P | O | O | P | P | O | not seen in a running page today |
| h162 | kitot | O | L | O | O | P | P | O |  |
| h162 | omer | O | P | O | O | P | P | O | not seen in a running page today |
| h162 | regel | O | P | O | O | P | P | O | not seen in a running page today |
| h162 | sefalim | O | P | O | O | P | P | O | not seen in a running page today |
| h162 | pach | O | P | O | O | P | P | P |  |
| h162 | masuot | O | P | O | O | P | P | O | not seen in a running page today |
| h162 | regluach | O | P | O | O | P | P | O | not seen in a running page today |
| h163 | madaf | O | P | O | O | P | P | O | not seen in a running page today |
| h163 | knafayim | O | P | O | O | P | P | O | not seen in a running page today |
| h163 | chelki | O | P | O | O | P | P | O | not seen in a running page today |
| h163 | mafteach | O | P | O | O | P | P | O | not seen in a running page today |
| h163 | maftechot | O | P | O | O | P | P | O | not seen in a running page today |
| h164 | shtei | O | P | O | O | P | P | O | not seen in a running page today |
| h164 | bikurim | O | P | O | O | P | L | O |  |
| h164 | tekiotrh | O | P | O | O | P | L | O |  |
| h164 | yk | O | P | O | O | P | L | O |  |
| h164 | aravot | O | P | O | O | P | L | O |  |
| h164 | shoeva | O | L | O | O | P | P | P |  |
| h164 | parim | O | P | O | O | P | L | O |  |
| h164 | pesach2 | O | P | O | O | P | L | O |  |
| h164 | kupot | O | P | O | O | P | P | O | not seen in a running page today |
| h164 | hakhel | O | P | O | O | P | P | P |  |

**44 stations nobody saw in a running page today:** siyur, deshen, maaracha, olah, tapuach, maaracha2, barkai, evarim, dam, nituach, haalaa, todah, asham, shaar, zahav, nerot, machta, magrefa, chatat, yoledet, lechem, benachiya, neilah, ama, tzvira, haktara, menorah, tzeruf, parochet, drachim, tzon, musafrc, omer, regel, sefalim, masuot, regluach, madaf, knafayim, chelki, mafteach, maftechot, shtei, kupot. Their pictures are of 22–23.12.

### 6.3 Everything else

| place | who | how | hole |
|---|---|---|---|
| home (base141), management 150–156, letters, store, orders, map | 2, 6, 8, 9 | P | no motion; levels of a tired save not seen |
| games hall (16 games) | 1, 2, 8 | P | played by nobody to the end |
| study house, camp, nine old small games, kings' court | 2, 8 | P | the exact old games `minigames/` crane, pull, tread: no way in from the stages |
| the old service (28 flat games) | 2, 3, 8 | O, its court P | nobody saw a single game run; question 2 |
| free walk of stages 0–8 and 13 | 1, 2, 4, 8, 9, 11, 12 | L | **stages 9–12, 14, 15 in the free walk: only by agent 4's numbers** |
| the city, roads, markets | 4, 8, 11, 12 | P, O | the city from inside the lanes |
| the finished House, every item | 10 | L (90 views, a child's own house) | the pool of the lepers, the stair of the immersion, the stones room |
| opening and closing films | 1, 2, 3 | O, some P | **the films of 6, 7, 9–14 and the finale of 15 from code only** |
| rank ceremonies, "delivered!", openings of the feasts, helper clips | 3, 7 | O | nobody saw them |

### 6.4 Holes: what nobody checked

1. **A phone and a tablet.** All pictures are 1600 × 900 on a computer. No touch, no small screen, no portrait.
2. **Speed.** Nobody measured frames per second on a weak device, not before and not after the new caps (R13, R57). This is the largest risk of batches 1 and 5.
3. **Sound and speech:** nobody. **Hebrew texts** on cards and buttons: nobody, only the "undefined".
4. **Levels 2 and 3 as pictures:** almost nowhere (played offline only).
5. **A child's own save** in the middle of the way (stages 5, 7, 9–12, 14, 15): agent 7 and 10 saw the finished one, agent 1 stages 6, 8, 13.
6. **Two children in one game**, the festivals in the free walk, Shabbat.
7. Motion was judged offline and in sequences; nobody watched a whole work played at real speed.


## 7. שאלות לבעל המשחק

רק מה שבאמת צריך אותו. שאלות 1 עד 4 קודם: בלעדיהן אי אפשר להתחיל את החלק שלהן. שאלות 5 עד 8 יכולות לחכות. כל תמונה נמצאת בתיקייה `docs/brainstorm/tzevet/tmunot/`.

| מספר | השאלה | אפשרות א | אפשרות ב | אפשרות ג | מה אני ממליץ | תמונה | מה מחכה לתשובה |
|---|---|---|---|---|---|---|---|
| 1 | בשלבים האחרונים (הכיור, האולם, ההיכל, קודש הקדשים) ביקשת פעם שלא יהיו דמויות. עכשיו ביקשת למלא כל שלב באנשים. מה עושים שם? | אנשים מסביב, בחצרות. ליד העבודה עצמה ובתוך ההיכל אין איש | אנשים בכל מקום, גם כהנים אומנים בתוך ההיכל | להשאיר ריק כמו היום | **א** | olam-male-he.jpg | R31, R33 |
| 2 | יש עוד 28 משחקונים ישנים ושטוחים, ונכנסים אליהם משני כפתורים. 27 מהם כבר קיימים בגרסה חדשה. מה עושים? | סוגרים את שני הכפתורים. שום דבר לא נמחק | משאירים כמו היום | מתקנים גם אותם (עבודה גדולה) | **א** | yashan-chadash-he.jpg | R52 |
| 3 | החזית של הבית: עם ארבעה עמודים או בלי? הזהב, המעקה והקוצים חוזרים בכל מקרה | בלי עמודים. במשנה הם לא נזכרים | עם ארבעה עמודים, כמו על מטבע בר כוכבא | | **א**. להחליף אחר כך זה מתג אחד | amudim-he.jpg | R25 |
| 4 | ילד משחק בערב: אתר הבנייה חשוך ואין בו איש. מה הוא צריך לראות? | בזמן עבודה תמיד אור יום. בטיול בלילה: שומרים ומדורה | לילה אמיתי גם בעבודה, עם שומרים בלבד | פועלים עם לפידים. לפי ההלכה לא בונים את המקדש בלילה | **א** | layla-he.jpg | R30 |
| 5 | בחלק מהמשחקונים השחקן ענק: גבוה כמעט פי שניים מהאנשים לידו. מה הגובה הנכון? | גובה אדם. השחקן גבוה מהם בחצי ראש, כדי שיראו אותו | כולם בדיוק באותו גובה | להשאיר ענק | **א** | gova-he.jpg | R44 |
| 6 | יש ארבעה עשר משחקונים שהצוות הציע לבטל או לאחד (השמות והתמונות בדף). לבנות להם עכשיו חפצים חדשים? | לא. קודם מחליטים על כל אחד | כן, לבנות לכולם | | **א** | levatel-he.jpg | כ-35 שורות של חפצים (06, סעיף 21-E): ot, kanaf, form, strip, malben, nima, fix, dadim, hamshacha, maltra, kelonsa, taim, hakzaa, teivah |
| 7 | על הפרוכת: ציורים ארוגים או בד בלי ציורים? יש דעה שבבית השני לא היו עליה כרובים | בד ארוג בתכלת, ארגמן, תולעת שני ושש, עם שוליים, בלי ציורים | עם ציורים | | **א** | bayit-he.jpg | החפץ "הפרוכת" |
| 8 | גמל וחמור שהולכים: אין לנו. החמורים שלנו הם פסלים. לקנות? | לא עכשיו. יש שוורים ועגלות | חמור אחד הולך | חמור וגמל | **א** | shuk-hayom.jpg | הדרכים והשיירות |

לא שאלות, רק לידיעה: הצלבים (על המטבע, על החותם ועל שער ניקנור), הכנסייה, הגלגל הבודהיסטי והחנוכייה של תשעה קנים יוצאים מהמשחק בלי לשאול.

## 8. What I did and did not do

- Read all files; checked 36 claims in the code; wrote `05-batch1.diff`; tested the patches in fresh copies; four robot runs (the fourth opened an empty new game by my own mistake: it only shows that a new game starts without an error with the patch). No change in `src/`, no commit.
- Not checked by me: agent 4's places one by one (I recounted 8), agent 7's 850 pieces, agent 9's 554 readings, the sources of the Mishnah and the Gemara (agents 10 and 11 marked theirs [not checked]).
- The number of S0 and S1 rows cured is what SHOULD go away by the code. Only R01 (the pier at Nikanor), R08, R09, R11 and R17 were seen by me before and after in the running game; R54 was seen by agent 11. Each batch needs its own look.
