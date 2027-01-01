# 21 · Motions of every figure (agent 1) · 24.12.2026

Report only. Nothing in src/, assets/ or dist/ was changed. Line numbers are of the tree at about 18:45 UTC (the lead edits at the same time: search the quoted word if a line moved).
Severity: S0 absurd · S1 wrong · S2 odd. "Code" = proved from the code; "measured" = the bones were run in node on the real files (/tmp/TZ2/1/meas.mjs); "film" = a sequence of frames.

## 1. Table: act name → clip actually played → where

Cuts are made at load in src/game/dmuyot/tnuot.js; `clipFor` (dmuyot/index.js:287) takes CUT, then ACTS, then falls back to the raw `Idle`.

| act | clip played | what the body does (measured) | where used | verdict |
|---|---|---|---|---|
| idle | t-stand | hands move up to .29 amot | 554 world places, all waiting men | good for waiting, but it is also every seller and talker |
| hammer | t-blow (sledge, from overhead to the floor) | hand travels 4 amot, loop closes | 299 world men, every mason | fits a pick on the floor, **poor stand-in** for a chisel on a block |
| dig | t-blow (the same) | same | 69 world men, lime pits, loaders | **poor stand-in**: a rake or a rammer swung like a sledge |
| pull | t-tug (standing) + lean | hands .27–.5, feet .2 | 108 world men, all rope teams | good standing; **wrong when he moves** |
| push | t-haul (cut of a WALK) | planted foot 1.2 amot/s | AIDES, `lever`, kit role push/lever | good moving; **wrong on the spot** |
| carry | t-load (cut of a WALK, hands folded behind the back) | planted foot 1.7–1.9 amot/s | 166 world laps, 38 Phase B men | good for a back load; **wrong on the spot**, wrong for a load in the arms |
| climb | t-tread | – | treadwheel | good |
| kneel | t-knee | hands move .14–.20, head .05; hands on his thighs | 386 world places, 14 Phase B | **frozen**, hands not on the work |
| bent (`bent work`, `pour`, `brace`) | t-bent, 2 s bob | one hand 1.14, head 1.0 | 27 kinds of Temple work, kit pour/brace | **one pose for all works** |
| sit / sleep | t-sit | .01–.06 | feasts, watchmen | **frozen** |
| sweep | t-ash | – | ash, coals | good |
| greet | t-greet | .10 | pilgrims | a frozen tilt |
| bless / signal / horn | t-bless / t-sign / t-horn | – | blessing, foremen, trumpets | good (signal has no pause) |
| walk / run | raw | speed = pace / 3.1·k, right | everyone who moves without an act | good |
| pickup / bow / cheer | raw, ONCE: hold the last frame (cheer 9.33 s) | – | see M10, M11 | frozen after the end |
| **grind** | **none → raw Idle (a crouch)** | – | world/ktovot.js:95, 96 (both millers) | **no clip** |
| **point** | **none → raw Idle** | – | world/ktovot.js:57, 62 (8 crane signallers) | **no clip** |
| **bent work** | **none → raw Idle** | – | h159/act-lishkot3.js:160 (incense kohen at his mortar) | **wrong key** (`bent`) |
| sell | mapped to idle | – | olam/hamon.js:112 (9 sellers) | **no selling at all** |
| unload | mapped to bent | – | olam/hamon.js:210 (3) | acceptable |

World places counted: idle 554, kneel 386, hammer 299, laps 304 (166 carry, 138 walk), pull 108, dig 69, cheer 14, sell 9, point 8, unload 3, grind 2, push 1.
Phase B crews (CAST_B): stand 121, carry 38, bent 22, kneel 14, blow 7, lever 4, sleep 2, signal 1, sit 1.

## 2. Findings

| id | sev | where the player sees it | what is seen | file:line | the fix |
|---|---|---|---|---|---|
| M1 | **S0** | Phase B: 14 stations (maaracha, maaracha2, mincha, etzim, kelim, haalaa, todah, musafs, panim, musafrc, sefalim, bikurim, shtei, hakhel), 38 people | a man at a FIXED place with act `carry` plays a walking clip: his feet tread 1.7–1.9 amot/s and he goes nowhere. FILM: maaracha, etzim, panim: body moved 0.0, each foot travelled 4.4–6.5 amot in .9 s of game; /tmp/TZ2/1/m-maaracha.jpg, m-etzim.jpg, m-panim.jpg (the arms on the load are right) | olam/tnu-ezrach.js:17 (`DO.carry:'carry'`), :52–54 | `carry: null` for men with a fixed place (the load and `under()` arms already exist, line 54). Keep `carry`/walk only for the moving `C.l` men |
| M2 | **S0** | gates (shaar, neilah, knafayim), AIDES at hash / bariach / neila; stages 2–5: bond, raising, sawyers, sweepers | `push`/`lever` on the spot = walking clip without moving: he marches in front of the thing. FILM: shaar, body 0.0, feet 3 amot in .5 s, and his palms close in the air before the leaf, not on it: /tmp/TZ2/1/m-shaar.jpg | tnu-ezrach.js:17, 19–20; tnu-poal.js:14; h109/kit.js:8; used at h111/bond.js:148, h113/acts.js:123,342,407, h113/acts2.js:404, h113/world.js:150, h128/steps.js:216, h128/capstan.js:44, h128/close.js:44, h129/gazit.js:88, h130/wood.js:258, h130/gallery.js:242, h131/pour.js:108, h133/nima.js:86, h109/acts3.js:141,219,527,785 | in index.js when act is `push` and ground speed < .3: hold t-haul on one frame and move it ±.05 s back and forth (a shove); above .3: speed = v/1.3. Best: the new motion LEVER/PUSH ON THE SPOT |
| M3 | S1 | every carrier and pusher that really moves | `carry` and `push` run at a fixed speed whatever the man's pace: feet skate (only `walk`/`run` are matched) | dmuyot/index.js:359 (`else if (p.act …) play(p.act, p.actOpt)`), and the ambient loop in the same file | for the two walking acts pass `speed: clamp(v/1.8)` (carry), `clamp(v/1.3)` (push), 0 under .3, each frame like line 358 |
| M4 | S1 | gate yard (delivery of the leaf), stage 5 rakers, stage-1 cart driver, sledge pullers at the Mount | rope men glide 10–40 amot with still legs: `pull` is a standing clip (feet travel .2). At the leaf the peak is about 9 amot/s, backwards | h144/tnufa4.js:74, 80–85; h132/fill.js:117,122; h165/slice1-miluy.js:91; stages.js:2846 (`mkPull`) with 3040 | moving > .3 → turn him to his way and play t-haul by speed (rope over the shoulder); slow the leaf: 40 amot in 12 s at least. Best: new motion PULL WALKING BACKWARDS |
| M5 | S1 | the cranes of stages 2–4: 8 foremen; both millers in the market | unknown acts `point`, `grind` → raw `Idle`, a half crouch with open arms, among upright men. FILM: /tmp/TZ2/1/m-point.jpg | world/ktovot.js:57, 62 (point), 95–96 (grind) | point → `signal`, grind → `bent` (woman: `kneel`) until a mill motion exists; and in dmuyot/index.js:291 return `clips[CUT.idle]` before `clips.Idle`, with one console warning per unknown name |
| M6 | S1 | station of the incense makers | the kohen at the mortar: act `'bent work'` is no key → raw crouch instead of work | h159/act-lishkot3.js:160 | `'bent'`, or `'idle'` + dmutReach on the pestle (as done in the same file for others) |
| M7 | S1 | world, building stages: 166 carriers on their laps | walk with both hands folded behind the back and nothing there: `item: null` with act `carry`. FILM: /tmp/TZ2/1/m-lapcarry.jpg (the man at the back, frames 2–6) | olam/hamon.js:225 | give the load: `a.item = pick(['stone','basket','log'])` (all in BACK, drawn on spine2 by crowd-dmut.js:135) by the group's work; if no load on the way back, act null on that leg |
| M8 | S1 | market, city: 9 sellers and nearly all buyers | `sell` → `idle`: the `offer / talk / point` poses written for them never show, because dmutAct wins over the pose. The market stands with hanging arms (/tmp/TZ2/1/m-sell.jpg) | olam/hamon.js:112 | do not set dmutAct for sell (leave `null`) and map in crowd-dmut `POSE_ACT`: offer → idle + reach forward, talk → `signal`-like small gesture; best: new motion TALK |
| M9 | S1 | end of every minigame, stages 0–15 | the player's hero does nothing on success (Phase B has it) | h109/director.js:1040 (`endAct`); the gesture exists: stages.js:4324 | right after `const stars`: `if (stars > 0 && !KOH.off) S0.hero.gesture(stars >= 3 ? 'proud' : 'gotit')` in a try |
| M10 | S1 | hill cisterns act `zizim`, lintel act `mashkof` | one blow and he stays bent at the hit, for good (`once:true`, no `then`); the mason of mashkof also stands up out of his kneeling; the blow lands about 1.3 s after the child's | h146/act-zizim.js:216; h146/act-mashkof.js:319 | add `then: 'idle'` / `then: 'kneel'`, and `at: .3` (just before the fall) so the contact falls on the tap |
| M11 | S1 | building site of the altar's stages (yesod, sovev, guf, karnot): masons | `pickup` plays once, then the mason stands frozen; after each breather he goes back to the same frozen frame | stages.js:2846; dmuyot/index.js:86 (ONCE) | give `CUT.pickup` (cut the down and the up of the raw clip as a loop with 1 s of standing between), or use `bent`/`kneel` here |
| M12 | S1 | chambers station: second kohen | the same `pickup` freeze after about 7 s | h158/act-lishkot.js:39 | `'bent'` (each with his own start) |
| M13 | S1 | cranes at the walls: man in the wheel; sledge levers | every `mk…` role is `pull`: the man in the treadwheel leans on a rope that is not there while the wheel turns; the two lever men behind the sledge lean BACK | stages.js:2846, roles at 3024–3042 | mkTread → `climb` when walking else null; mkLever → `push`; mkTag, mkHaul stay `pull` |
| M14 | S1 | stage 1: end of each work (bkia, choma, miluy, hovala) | the whole crew cheers on the same frame: dancers | h165/slice1-bkia.js:265, slice1-choma.js:91–92, slice1-miluy.js:110, slice1-hovala.js:91 | as slice2 does: delay 0–.9 s each, about half `signal`, one stays at work |
| M15 | S1 | everywhere: 386 kneeling people in the world, 14 in Phase B, all seated | statue: hands lie on the thighs (y .7–.8, z .25), move .2 at most; the block they "work" on is 1.6 amot ahead | tnuot.js cuts t-knee, t-sit; world/people.js | now: a small loop in code on spine and right arm (reach to the block ±.3, 1.6–2.4 s, own phase) for those whose group has a block; best: new motion KNEEL-WORK |
| M16 | S1 | all masons at a block (most of 299) | a sledge blow from over the head to the FLOOR in front of a block at waist height; the hammer goes down beside the block or into its side. FILM: /tmp/TZ2/1/m-mason.jpg | CUT.hammer in tnuot.js; olam/hamon.js:210; masons on gate towers h144/tnufa4.js:51 strike the air at the planks' edge | now: tower masons → `bent` or `signal`; stones on benches → `bent` + mallet; best: new motion CHISEL STANDING |
| M17 | S1 | 69 diggers, lime pits, sand heaps | a rake or rammer is swung like a sledge | hamon.js:195 (toolFor) with CUT.dig = t-blow | until SHOVEL/RAKE exists: `sweep` (t-ash) for rake, `bent` for the trough |
| M18 | S1 | stage 1 filling: loaders, waiting drivers | loaders strike with empty hands; drivers of waiting carts lean on a rope of air, for ever | h165/slice1-miluy.js:79, 83 | loaders: gripTool of the spade, or `bent`; waiting driver: `idle` |
| M19 | S1 | stage 5, pouring: the two men of the cauldron and the knocker | the pair stand with hanging arms while the pole and the cauldron hang between them; at the tear-down the chunks rise from the ground to the men by themselves (old arms are animated, but hidden). The knocker runs an endless sledge blow at home and while walking; his mallet follows the old hidden arm | h131/pour3d.js:240–255, 417, 458, 471–488 | crew: `userData.dmutReach` on the pole's two ends (as sea3d.js:734), in tear-down on the chunk; act `bent` when bend > 0. Knocker: dmutAct = `S.phase==='knock' && S.knockerThere ? 'hammer' : null`, mallet as `gripTool` |
| M20 | S1 | all packs of stages 0–13 with pick/hammer crews | dust, sound and `onHit` fall on the music's beat, the Meshy blow runs on its own clock: the hit is heard when the hammer is up | h109/kit.js:86–105 (`hitNow`) against dmuyot/index.js SPD | the scrub already exists (index.js:360, `p.scrub`): `a.hit7 = u` in kit.js, and in crowd-dmut.js:123 scrub t-blow so that contact = u .66. Offsets `w.off` keep the men out of step |
| M21 | S2 | port of Jaffa: rope twister and kiln stoker | `push` on the spot (as M2); the crank turns away from the hands | nihul156/yafo7.js (`ropewalk`, `kiln`: `'push'`) | twister: `idle` + dmutReach on the crank's end; stoker: `bent` |
| M22 | S2 | caravan of cedars | three beams on shoulders, arms swing freely | nihul156/yafo7.js `caravan` | reach of the inner arm to the beam |
| M23 | S2 | libation of water | three men `greet` (frozen tilt) / `cheer` (freezes after 9.3 s, hands up) / `bless` | h162/act-chag.js:222 | change act every 5–8 s per man; cheer → `signal` |
| M24 | S2 | omer reaping | 24 people cheer within .45 s | h162/act-chag.js:129 | spread 0–1.6 s, a third `signal` |
| M25 | S2 | Shabbat of 24 watches etc.: 27 kinds of Temple work | pour, sprinkle, wash, cut, light = one `bent` bob; it starts 0 s after a touch and stops 1.4 s after it | olam/tnu-poal.js:13, 28 | new motion POUR for dam, nisuch, zahav, nerot, machta, chavitin; reach on the vessel for the rest |
| M26 | S2 | stations where the child's kohen has no act | siyur, maaracha2, shelamim, mincha, kelim, tlaim, haalaa, asham, todah, malbish, yoledet, benachiya, tzeruf, parochet, chaluka, panim, musafrc, regel, regluach, pach, knafayim, aravot, bikurim, shtei, parim, pesach2: he stands while the player works | olam/tnu-poal.js:13–14 | add to the `bent` list: shelamim, asham, todah, yoledet, tzeruf, panim, pach, bikurim, shtei, parim; `idle`+reach: kelim, malbish, parochet |
| M27 | S2 | wheel and rope crews | the breather lets go of the rope or stops climbing while the load goes on moving; two men in the wheel `pull` when it stands | dmuyot/index.js:299, 380; h146/act-menof.js:209, 216 | no breather while `p.busy`; when still: `idle` |
| M28 | S2 | stage 2 and 7 signallers (4 + 6 men in a row) | `point` → endless wave, no pause | h109/kit.js:8; h111/acts2.js:347; h134/pack.js:63 | signal for 3 s, idle 6–12 s, own clock |
| M29 | S2 | exit from the haktara | all begin with `greet`, .4 s apart, then walk | h161/act-stations5.js:165 | fine in idea; use the new BOW FROM THE WAIST |
| M30 | S1 | market, roads: everyone with a jar or a bowl | the jar hangs in the air about an amah behind the carrier's back, touching nothing, his hands folded under it (/tmp/TZ2/1/r1/s3.jpg, m-sell.jpg frames 2, 4); a bowl is a flat disc at the hip | crowd-dmut.js:131–143, actors.js:545; pictures /tmp/P5/E-9/02-shuk2.jpg, /tmp/P5/D-9/06-marketg.jpg | line 138: .62 behind spine2 → about .34, and y −.1 → −.35 (the item adds its own `def.y`), or better hang it as a child of the spine bone, so it also follows the lean and is not a frame late. Women: jar on the shoulder with one hand reached. Bowl: hold it with both hands (reachArms), else drop it |
| M31 | S1 | every big rope team of the world (108 men; seen at the Mount's west, x −141…−126 z −102) | the hands are open and empty; ONE rope passes under them through the hips: it is drawn at a fixed 2.05 above the ground, the hands are at 2.15–2.75. FILM: /tmp/TZ2/1/r1/t3.jpg, m-team.jpg | olam/hamon.js, `ropeOf`, the line `ground(P.x, P.z) + 2.05` | give each man `P.dmutReach` with both hands on the rope's own line (.35 and .75 before him, y 2.2) and draw the rope at the same y; or read F.hand('R'/'L') and pass the rope through their middle |
| M32 | S2 | same films | a mixer change of act when a body changes owner in the pool: for one frame the new man shows the act of the last one (kneeling, striking, then the right one): "TWITCH" on 11 of 18 figures in m-point.jpg frame 1, m-team.jpg frame 1 | dmuyot/crowd-dmut.js `get()` takes from `free`, the change then fades .2 s | on taking a body from `free`: play the new act with `fade: 0` |

## 3. New motions worth making, ranked

One clip of each is enough: a clip of banai-chason played on nine other bodies puts the hands .01–.49 amot off and the feet .05–.62 (measured, /tmp/TZ2/1/retarget.mjs). So make it ONCE and share it at load (dmuyot/index.js `loadDmut`).
Agent 3 answered (18:58): TALK, SIT, BOW are free presets (0 credits) and taken; the others cost about 3 credits each.

| # | motion | for whom | where, how often seen | state |
|---|---|---|---|---|
| 1 | KNEEL AND WORK (hands on a thing 1.6 ahead at .8) | builders, women, kohanim | 386 world places + 14; every stage and Phase B | asked, paid |
| 2 | CHISEL STANDING at a waist-high block | masons | most of 299; stages 0–15 | asked, paid |
| 3 | TALK / OFFER with one or both hands | pilgrims, sellers, women | 554 standing people, market, city, courts | free, taken |
| 4 | LEVER / PUSH ON THE SPOT | builders, gate kohanim, Levites | 20 acts, gates of Phase B | asked, paid |
| 5 | POUR from a jug or bowl | kohanim | dam, nisuch, zahav, nerot, machta, chavitin, sefalim | asked, paid |
| 6 | PULL A ROPE WALKING BACKWARDS | builders | leaf, sledge, concrete | asked, paid |
| 7 | SHOVEL / RAKE | builders | 69 | asked, paid |
| 8 | SIT AND TALK / EAT | pilgrims | feasts, tents | free, taken |
| 9 | BOW FROM THE WAIST | kohanim, pilgrims | withdrawals, greetings | free, taken |
| later | two-man saw, hand mill, ring dance, broom | | 1–2 places each | paid, low |

Not to buy, better in code: carrying in the arms, beam on the shoulder, trumpet, raised hands. Nobody in the game sows.

## 4. Checked and fine

- Seams of all cut loops: at most .03 amot. Walk speed fits the ground (planted foot 3.2–3.5 against 3.1·k).
- No person of the old rig is drawn as a body: actors.js draws people only through crowd-dmut (what remains is the items in their hands). Far animals beyond the limit still use the old shape (dmuyot/herd.js): agent 2's subject.
- Each world figure has its own pace (.82–1.18), start and breather; slice2's joy (h146) runs from man to man.
- Fixed since 03-tnua and seen in the code: carriers falling on their faces, hammer in empty hands, A-pose for unknown acts, kneelers standing up, birkat hands, exit from the haktara, barkai signal, karoz walkers, shares in the hands (evarim), fists on handles.
- Treadwheel men (menof7: FILM m-point.jpg, they climb with the wheel), blowers of trumpets, water-drawing feast ring, herds' walk and graze, doves (each its own phase), blink and breath (life.js), ship's crew with reach (sea3d.js), climber on the chains (h136/look.js), rower-like reach on machta and ash work.

## 5. Not checked, and why

- Films cover only: stage 4's world (market, west rope team, south masons, a family, the terraces, a crane) and maaracha, shaar, etzim, panim. The film steps are short (.3–1 s of game each, the robot is slow and shared by four), so every statement on speed, freeze or loop rests on the code and on the measured bones, not on the film.
- No film of stages 0–3 and 5–15 minigames: M4, M9–M14, M17–M20, M27–M28 are from the code only.
- M26: from the table in tnu-poal.js; some of these acts may pose their kohen in their own file. Check each before changing.
- Not read: crews.js states in full, avodah3d.js, life.js cast, roles in nihul154/155/156 but for yafo7.js, h133–h135 and h138 acts in detail, golah3d, menus (base141). Donkeys and oxen stand as still models in olam.js; new donkey and camel with walk and idle are ready from agent 3.
- Arms through the body: only looked at in the films (none seen); not measured.
- Phone layout, night light: not looked at.
