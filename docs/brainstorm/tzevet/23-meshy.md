# 23 · Meshy (agent 3) · 24.12.2026

Report only: nothing in src/, assets/ or dist/ was changed. Balance read on the subscription page: **1,787 before, 1,564 now** (part A 88, 15 concept images 135). The plan renews 13.1.2027 13:00; nothing about the plan was touched, nothing published.

## A. Done: walking donkey and camel

| file (in /mnt/project-files/mikdash/dmuyot/meshy/) | size | what it is | clips (length) |
|---|---|---|---|
| mikdash-97-chamor-v1.glb | 18.6 MB | grey-brown Near Eastern donkey, shoulder cross, rope halter, no load | horse_Walk 1.2 s, horse_Idle 2.0 s, horse_Idle1 4.17 s, horse_Canter 0.67 s |
| mikdash-98-gamal-v1.glb | 19.1 MB | one-humped camel, striped woven pack saddle on a wooden frame, rope halter | the same four |

- Checked in the files: 30,000 triangles; skeleton of 42 (donkey) and 50 (camel) bones; texture 2048; the hips do not travel (walk is in place, so the code moves the animal); no jump of the hips between first and last frame. Head points along the long axis z; which end was not checked: test on the first placing.
- Looked at in Meshy: walk three frames each, canter one (donkey) and two (camel), idles one or two. Not looked at in the game.
- They are raw. They must pass `tools/meshy-pack.mjs` (our other animals are about 200-300 KB after it). Loads (sacks, jars k06, baskets k09/k10) should be hung in code on the bone `chest` or `spine2`: one animal then gives empty, sacks, jars, wood.
- Camel walk uses a HORSE gait; a real camel paces (both legs of a side together). A child will hardly see it. A lying camel is not in the library.
- Speed: match clip speed to ground speed, or the feet slide.

## B1. Motions: the best value

Everybody shares one skeleton (measured by agent 1, board 18:40), so each motion is made ONCE, on 87-banai-chason, and shared in code.
**Trap:** the Text to Motion panel opens on "Motion Prime" (10 credits, with terms that forbid use in the EU, UK and South Korea). Choose **Motion Swift** (3 credits, price from our notes; I did not see it today).

**Free library motions (0 credits), only the names and icons were seen, not played on our figures:**
| need | preset | replaces |
|---|---|---|
| talk (554 standing people, 9 sellers) | Talk Passionately, Talk with Hands Open, Talk with Left Hand Raised, Talk with Right Hand Open, Talk with Left Hand on Hip, Agree Gesture | idle |
| walk and talk | Discuss While Moving | plain walk in pairs |
| bow from the waist | Formal Bow | t-greet, a frozen tilt |
| sit | Sit Cross-legged on Floor, Sitting Answering Questions, Sit and Drink | t-sit, frozen |
| sleep (Beit HaMoked) | Sleep Normally | t-sit |
| drink | Stand and Drink | none |
| carry | Carry Water Bucket Walk, Carry Heavy Object Walk | hands folded behind the back |

**Paid, 3 credits each, 12 motions = 36, one retry each = 72 at most:**
| pr. | motion | who shows it | prompt |
|---|---|---|---|
| 1 | Kneel_Work | 386 world people, 14 Phase B (tnuot.js CUT.kneel) | A man kneels on both knees on the ground, leans forward and scrubs the stone in front of him with both hands in small steady strokes. Knees and feet stay still. Seamless loop, 4 seconds. |
| 1 | Chisel_Standing | 299 masons (CUT.hammer) | A man stands at a waist-high stone block, left hand holds a chisel on the block, right hand taps it with short light mallet blows from the elbow. Feet still. Seamless loop, 3 seconds. |
| 1 | Pour_Jug | dam, nisuch, zahav, nerot, chavitin (tnu-poal.js) | A man stands, holds a jug at chest height with both hands, slowly tips it forward to pour, holds, then brings it upright. Feet still. Loop, 4 seconds. |
| 1 | Lever_Push | gates and levers (kit.js, ezrach DO.lever) | A man stands with legs wide apart, both hands on a bar at chest height, leans in and strains, relaxes a little, strains again. Feet never leave the ground. Loop, 3 seconds. |
| 2 | Rope_Walk_Back | rope teams (tnufa4.js, h132/fill.js) | A man faces forward holding a rope with both hands, leans back and walks slowly backwards step by step while pulling. In place, loop, 3 seconds. |
| 2 | Shovel | 69 diggers, lime pits (CUT.dig) | A man bends slightly with a long-handled shovel held in both hands, scoops from the ground, lifts to waist height and throws to his left. Loop, 3 seconds. |
| 2 | Sprinkle_Bowl | dam, asham, parim (Zevachim 5:1) | A man stands holding a bowl in his right hand at waist height, swings it once forward and up with a short controlled throw, returns to waist height. Feet still. Loop, 3 seconds. |
| 2 | Offer_Goods | sellers (olam/hamon.js:112) | A seller stands behind a table, picks up something with his right hand, shows it with an open palm, nods, puts it back. Feet still. Loop, 6 seconds. |
| 3 | Trowel_Wall | whitewashing the altar, plaster (Middot 3:4) | A man stands facing a wall and spreads plaster with a flat tool in his right hand in wide slow strokes up and down at chest height. Loop, 4 seconds. |
| 3 | Saw_Pull | sawyers | A man stands with one foot forward, both hands on a saw handle at waist height, and rocks steadily pulling and pushing it. Feet still. Loop, 2 seconds. |
| 3 | Mill_Sit | the two millers (world/ktovot.js:95-96) | A person sits on the ground with legs to the side and turns the upright handle of a hand mill in a flat circle with the right hand. Loop, 3 seconds. |
| 3 | Joy_Dance | shoeva (Sukkah 5:4) | A dignified man dances with joy in place, steps from foot to foot, arms raised and open, turns gently, no jumps, no hip movements. Loop, 6 seconds. |

Broom: `t-ash` already sweeps, not needed. Carrying in the arms, beam on the shoulder, trumpet: BETTER IN CODE.

## B2. Models with a picture ready (each 9 already paid, 35 more to make in 3D = 525)

35 is today's price on the Model page (2K geometry and 2K texture); our notes say 30 through the Agent. Rig, remesh and library motions are free.
All pictures: /mnt/project-files/mikdash/tzevet2/meshy/ , sheet with numbers: **00-gilayon.jpg**.

| no. | picture | pr. | where | why code is not enough | versions | remark |
|---|---|---|---|---|---|---|
| 1 | 01-keves-ben-shnato.jpg | 1 | the lamb stations: tlaim, barkai, olah, shelamim, kitot, tzvira, flocks | 18-keves is a grown ram with horns; the daily offering is a lamb in its first year (Num 28:3; Tamid 3:4 checks it for blemishes). A living body with wool cannot be made well in code | 1; two more tints in code | looks more like a grown hornless sheep than a lamb: make him about 0.75 of the ram in the game, or ask for a younger one |
| 2 | 02-bayit-shtei-komot.jpg | 3 | near ring of the city, city.js:117, 232-241; market street | plain orange boxes stand beside the good k20/k21 (seen in /tmp/P5/W-12/11-city-street.jpg) | 1 + mirror + tint | parapet: Deut 22:8. Roof stair and mat like the houses of the period |
| 3 | 03-bayit-chatzer-aroch.jpg | 3 | near city, village by the north road (grid.js kfar) | the same | 1 + mirror + tint | from afar keep the code boxes, 30K triangles per house is too heavy for the whole city: use only the near ring, and make a 3K copy (remesh is free) |
| 4 | 04-chanut-kimron.jpg | 2 | valley street shops, mount.js:185-214 | black rectangles with flat doors | 1; goods changed in code | vaulted shops under Robinson's Arch street are known from the dig; it is a deep block, set it in a row |
| 5 | 05-duchan-lechem.jpg | 2 | markets, dmuyot/olam.js:31-38 | stalls with stiff slats and empty tables (seen in /tmp/P5/W-12/10-upper-market.jpg) | 1 | cloth folds need a model. For Passover days switch this stall off |
| 6 | 06-duchan-perot.jpg | 2 | markets, dmuyot/olam.js:31-38 | the same; balls instead of fruit | 1 | only fruits of the Land and time |
| 7 | 07-duchan-badim-tavlinim.jpg | 2 | markets, dmuyot/olam.js:31-38 | the same | 1 | cinnamon and spices are imported goods, right for a merchant |
| 8 | 08-levi-meshorer-tzair.jpg | 1 | song of the Levites: ulam/shir, shoeva, karoz, neilah | 12 Levites stand (Arachin 2:6) and we own ONE singer face | 1 | white linen for Levites: only late in the Second Temple (Josephus, Ant. 20). To check with the owner: ours (11) should match |
| 9 | 09-kohen-zaken.jpg | 1 | Beit HaMoked (elders, Tamid 1:1), overseers, blessing, chambers | no old priest exists; white beard cannot be added well in code | 1 | sash wound high, as he asked |
| 10 | 10-banai-zaken.jpg | 1 | 299 masons, stages 0-15 | 4 builder bodies for hundreds of men | 1 | apron must be watched when he kneels |
| 11 | 11-banai-kehe.jpg | 1 | carriers, diggers, stages 0-15 | the same | 1 | shoulder pad is part of the body: good for BACK loads |
| 12 | 12-isha-tzeira-kehe.jpg | 2 | women in the city, pilgrims, women's court | two or three women bodies in the whole game | 1 | belt pattern fine |
| 13 | 13-isha-zkena.jpg | 3 | the same, hakhel, markets | no old woman | 1 | shawl may stick to the arm in the rig |
| 14 | 14-melech-hakhel.jpg | 3 | hakhel, act-shana.js:536 | we own no king; the king reads (Sotah 7:8) | 1 | cape may stretch when arms go up; a sitting preset is free |
| 15 | 15-malach-yafo.jpg | 3 | Nicanor's ship (stage 6), port of Jaffa (yafo7.js) | builders play sailors; the owner asked for sailors on 15.12 | 1 | no tzitzit is seen on any of the short-tunic men: his decision, code can add |

Priority: 1 = first. If he wants to spend little: 1, 8, 9, 10, 11 (175 credits) and the motions (72).

## B3. Second round, no picture yet (44 each: 9 + 35)

| pr. | item | where | why | versions | prompt (add the style line, see B8) |
|---|---|---|---|---|---|
| 2 | Nazir | nazir, regluach (Nazir 6:7-8) | the long hair is the whole story | 1 | Jewish man of Judea, first century, about 30, very long wavy dark hair falling below the shoulders, long full untrimmed beard, plain undyed ankle-length tunic, brown mantle, sandals. |
| 2 | fat-tailed ewe | flocks, market north of the Chel | the flock is all horned rams | 1 | Adult female fat-tailed sheep of Judea, no horns, cream wool, light brown head, broad fat tail (Lev 3:9). Strict side view facing LEFT, four separate legs. |
| 2 | Levite, older | choir of twelve | third face | 1 | Levite singer of the Temple, about 60, light skin, long grey beard, white head wrap, long white linen tunic, plain light blue belt, barefoot. |
| 2 | kohen, middle age | every shift | third face besides 91/92 | 1 | Priest of the Temple, about 45, olive skin, full reddish-brown beard, wrapped white turban, ankle-length white linen tunic, patterned sash above the waist, barefoot. |
| 3 | Babylonian pilgrim | roads, markets, regel | pilgrims came from every land | 1 | Jewish pilgrim from Babylonia, about 40, brown skin, squared black beard, tall soft wool cap, knee-length patterned wool coat over a long tunic, wide trousers, leather shoes. |
| 3 | small child, 4 | hakhel (Deut 31:12), Chagigah 1:1 | our children are about ten | 1 | Jewish child of Judea, about 4, curly brown hair, small cap, simple ochre tunic to the knees, sandals. |
| 3 | captain | ship of stage 6 | the owner's spec of 15.12 | 1 | Ship captain, Alexandria, first century, about 50, tanned, grey beard, dark red cloth cap, long-sleeved blue tunic to the shins, leather belt, brown cloak, sandals. |
| 3 | big house of the Upper City | near city | third house form | 1 | Large two-storey mansion of the Upper City, first century, dressed limestone with white plaster, flat roof with parapet, wide doorway with carved plain lintel, inner courtyard, small windows, no columns, no dome. |
| 3 | vaulted shop, second | mount.js | a row of equals looks copied | 1 | The arched shop of picture 4, now a potter's: shelves of oil lamps, jugs and stone cups, shutter closed on one side. |
| 4 | great lampstand of the women's court | shoeva (Sukkah 5:2) | hero of an act; the stage 5 one in code is first choice | 1 | Very tall plain golden lampstand, one slim round shaft on a stepped base, at the top four wide golden oil bowls on short arms, four long wooden ladders leaning on it, no seven branches. |
| 4 | open scroll | sofer, hakhel, beit midrash | 41 is closed only; he was asked 16.12 | 1 | Open parchment scroll on two plain wooden rollers, half unrolled, warm cream leather, visible sewn seams, completely blank, no writing. |

## B4. Vessels: 308 kept aside, no pictures made

He stopped the vessel pictures of 16.12 ("not good yet") and wants to scan the book closer. So 7 vessels x 44 wait for his scans: showbread loaf, its mold, the table, thick menorah, golden altar, laver, mizrak. **If no scan comes by 6.1.2027, he should choose whether to use this money otherwise.** The loaf must not be guessed again.

Style line for figures and for objects: at the end of the prompts in B8.

## B5. The sum

| block | credits |
|---|---|
| 12 motions, one retry each | 72 |
| 15 pictures to 3D | 525 |
| second round, 11 x 44 | 484 |
| vessels by the book, 7 x 44 | 308 |
| **planned** | **1,389** |
| reserve | 150 |
| free over | 25 |
| **balance now** | **1,564** |

Order: motions, then 1, 8-11, then 4-7, 12-15, 2-3, then the second round. **Finish and download all by 10.1.2027.** Whether credits survive a cancelled plan was never checked; do not count on it.

## B6. We own it already: do NOT make again

- Downloaded, not in assets at all: 34 basket, 53 lamp tongs, 60 lyre, 61 harp, 62 cymbals, 63 flute, 66 first-fruits basket (the instruments in the game are built in code, tnu-neginah.js: compare the two).
- Free models downloaded, not in the game: 22-25 cranes, 26-27 scaffolds, 29-30 winches, 31 stone heap, 32 pulley, 33-34 ladders, 35 hand cart, 36 quarry, 42-43 clay lamps, 44-46 stone wall and fences.
- In assets, name not found in src: 31 measuring cord, 32 hand lever, 72 platform, 73 loom.
- Cart with stones and oxen (agent 2): 75 + 22 owned. City (agent 2): use k20/k21 mirrored and tinted for the back rows; pictures 2-3 only for the near ring.
- Better in code: logs, stones, fire, planks, cloth, water, dust, folded garments, bush, cypress, balance, chains.
- Birds: Meshy cannot animate them.

## B7. What failed or is open

- The first click for the sailor missed (window changed its height); nothing was charged; made on the second.
- Page notes: Image page gives one picture without the Agent (GPT Image 2, 1 image, 9 credits); set Texture ON in the small wheel beside "Image to 3D" (it was off); 698 or 744 window height moves all buttons; choosing Quadruped turns the animal to the left by itself.
- Needs of agents 1 and 2 that came after 19:05 UTC are not in this list. Agent 2's file was still a draft.
- Our note of 15.12 says he wants to approve a written spec before ANY credit, also for pictures. The 15 pictures (135) were made on the lead's order.

## B8. Exact prompts of the 15 pictures

- **01-keves-ben-shnato** (4:3): Realistic yearling male lamb for a 3D game in ancient Judea, about ten months old, clean unblemished off-white wool, short tight fleece, NO horns at all, young soft face, ears hanging sideways, broad fat tail of the Near Eastern fat-tailed sheep, slim straight legs with small hooves. Healthy and gentle. Strict full side view, the whole animal facing LEFT, standing still, all four legs straight, clearly separated and fully visible down to the hooves. No collar, no rope, no bell. Natural proportions, detailed wool, soft even light, plain light grey background, no ground, no shadow, no text.
- **02-bayit-shtei-komot** (4:3): Two-storey stone house in Jerusalem, first century, Second Temple period: walls of local cream limestone blocks, partly covered with worn lime plaster, flat roof of rolled clay on wooden beams with a low stone parapet all around, a narrow open stone staircase along the outside wall up to the roof, a low wooden plank door with a stone lintel, a few small high windows with wooden lattice, a reed mat awning on the roof. No dome, no arches of a later age, no glass, no roof tiles, no chimney. Realistic detailed 3D game asset, one single object, whole object in frame, three-quarter view from slightly above, soft even light, plain light grey background, no ground plate, no people, no animals, no text, no letters, no symbols, nothing modern.
- **03-bayit-chatzer-aroch** (4:3): Long low one-storey stone house with a small walled courtyard, Jerusalem, first century: fieldstone and cream limestone walls with patches of lime plaster, flat clay roof on wooden beams with a low parapet, wooden gate in the courtyard wall, inside the yard a clay bread oven, a stone cistern mouth and two large jars, a wooden ladder leaning to the roof, tiny lattice windows. No dome, no glass, no roof tiles, no chimney, no potted plants. Realistic detailed 3D game asset, one single object, whole object in frame, three-quarter view from slightly above, soft even light, plain light grey background, no ground plate, no people, no animals, no text, no letters, no symbols, nothing modern.
- **04-chanut-kimron** (3:4): Front of one small vaulted street shop from first-century Jerusalem, under a paved Herodian street: a round arch of finely dressed cream limestone blocks with narrow drafted margins, a wide opening with a stone sales counter, a wooden plank shutter half folded open, inside a shallow room with shelves, clay jars, baskets and a few hanging strings of garlic and dried figs, a stone threshold. The shop is a flat-backed block that can stand in a row beside others. No sign, no glass, no metal shutter. Realistic detailed 3D game asset, one single object, whole object in frame, three-quarter view from slightly above, soft even light, plain light grey background, no ground plate, no people, no animals, no text, no letters, no symbols, nothing modern.
- **05-duchan-lechem** (4:3): Bread seller market stall, Judea, first century: four rough wooden posts, a sagging awning of undyed linen cloth with folds, tied with rope, a wooden trestle table full of round flat barley and wheat loaves in stacks, wicker trays of loaves, a sack of flour leaning on the leg, a small stone weight and a wooden scoop. Cloth clearly soft and hanging between the posts. No paper bags, no French bread, no glass. Realistic detailed 3D game asset, one single object, whole object in frame, three-quarter view from slightly above, soft even light, plain light grey background, no ground plate, no people, no animals, no text, no letters, no symbols, nothing modern.
- **06-duchan-perot** (4:3): Fruit and vegetable market stall, Judea, first century: four rough wooden posts, a sagging awning of faded red and cream striped wool cloth with folds, tied with rope, a sloping wooden table with wicker baskets of figs, pomegranates, dark grapes, olives, dates, cucumbers, leeks, onions and garlic, one basket on the ground. Only fruits of the ancient Land of Israel: no tomatoes, no oranges, no lemons, no bananas, no peppers, no corn, no potatoes. Realistic detailed 3D game asset, one single object, whole object in frame, three-quarter view from slightly above, soft even light, plain light grey background, no ground plate, no people, no animals, no text, no letters, no symbols, nothing modern.
- **07-duchan-badim-tavlinim** (4:3): Cloth and spice merchant market stall, Judea, first century: four rough wooden posts, a sagging awning of blue-grey wool cloth with folds, tied with rope, a wooden table with folded and rolled woven cloth in undyed linen, madder red, indigo blue and ochre, a cloth hanging over a pole at the side, a row of small open linen sacks with brown, yellow and red spice powders and cinnamon sticks, a small bronze hand balance. No price tags, no glass jars. Realistic detailed 3D game asset, one single object, whole object in frame, three-quarter view from slightly above, soft even light, plain light grey background, no ground plate, no people, no animals, no text, no letters, no symbols, nothing modern.
- **08-levi-meshorer-tzair** (3:4): Young Levite singer of the Temple in Jerusalem, about 30, brown skin, short curly black beard, small round undyed cap, long plain white linen tunic to the ankles with long sleeves, simple light blue woven belt at the waist, a short white mantle on the shoulders, barefoot, calm happy face with visible pupils. Stylized realistic 3D character for a family adventure game, natural proportions, warm lively face with clear eyes. Full body from head to feet, strict front view, relaxed A-pose, arms away from the body, hands open and empty, feet apart, all visible. Clothing hangs close, nothing dangling. Plain light grey background, soft even light, no shadow, no props, no letters, no symbols.
- **09-kohen-zaken** (3:4): Old priest of the Temple in Jerusalem, about 70, wise kind face with wrinkles, long full white beard, high white wrapped linen turban, one-piece white linen tunic down to the ankles with long narrow sleeves, a long woven sash of white linen with blue, purple and crimson pattern wound at the height of the elbows, above the waist, one end hanging in front, barefoot. No breastplate, no gold, no mantle, no jewels. Stylized realistic 3D character for a family adventure game, natural proportions, warm lively face with clear eyes. Full body from head to feet, strict front view, relaxed A-pose, arms away from the body, hands open and empty, feet apart, all visible. Clothing hangs close, nothing dangling. Plain light grey background, soft even light, no shadow, no props, no letters, no symbols.
- **10-banai-zaken** (3:4): Older master stonemason of Judea, first century, about 60, short grey beard, weathered light brown skin, strong hands, cloth headband wrapped around grey hair, knee-length coarse brown wool tunic with rolled sleeves, thick leather apron with white stone dust, rope belt, leather sandals, dusty legs. No tools on him. Stylized realistic 3D character for a family adventure game, natural proportions, warm lively face with clear eyes. Full body from head to feet, strict front view, relaxed A-pose, arms away from the body, hands open and empty, feet apart, all visible. Clothing hangs close, nothing dangling. Plain light grey background, soft even light, no shadow, no props, no letters, no symbols.
- **11-banai-kehe** (3:4): Young construction worker of Judea, first century, about 25, dark brown skin, short curly black beard, friendly strong face, ochre cloth wrapped as a cap, sleeveless knee-length undyed linen tunic with dust, wide leather belt, folded cloth pad on one shoulder for carrying, leather sandals. No tools on him. Stylized realistic 3D character for a family adventure game, natural proportions, warm lively face with clear eyes. Full body from head to feet, strict front view, relaxed A-pose, arms away from the body, hands open and empty, feet apart, all visible. Clothing hangs close, nothing dangling. Plain light grey background, soft even light, no shadow, no props, no letters, no symbols.
- **12-isha-tzeira-kehe** (3:4): Young Jewish woman of Judea on pilgrimage, first century, about 28, dark brown skin, gentle smile, all hair covered by an ochre yellow wrapped head scarf that falls on the shoulders, long modest loose dress to the ankles in deep green wool with long sleeves and a closed neck, wide woven belt, cream shawl over the shoulders, leather sandals. Stylized realistic 3D character for a family adventure game, natural proportions, warm lively face with clear eyes. Full body from head to feet, strict front view, relaxed A-pose, arms away from the body, hands open and empty, feet apart, all visible. Clothing hangs close, nothing dangling. Plain light grey background, soft even light, no shadow, no props, no letters, no symbols.
- **13-isha-zkena** (3:4): Elderly Jewish woman of Judea, first century, about 70, kind wrinkled face, light olive skin, all hair covered by a cream linen head scarf wrapped around the head and neck, long modest loose brown-grey wool dress to the ankles with long sleeves, dark blue shawl over the shoulders, simple belt, leather sandals, slightly bent back. Stylized realistic 3D character for a family adventure game, natural proportions, warm lively face with clear eyes. Full body from head to feet, strict front view, relaxed A-pose, arms away from the body, hands open and empty, feet apart, all visible. Clothing hangs close, nothing dangling. Plain light grey background, soft even light, no shadow, no props, no letters, no symbols.
- **14-melech-hakhel** (3:4): Jewish king of the late Second Temple period, about 50, humble dignified face, trimmed dark beard with grey, plain thin gold headband over a white cloth cap, long cream tunic to the ankles, deep purple mantle fastened on the shoulder with a simple round gold pin, leather sandals. Plain gold without pictures, no eagle, no cross, no scepter, no sword, no medieval crown with points. Stylized realistic 3D character for a family adventure game, natural proportions, warm lively face with clear eyes. Full body from head to feet, strict front view, relaxed A-pose, arms away from the body, hands open and empty, feet apart, all visible. Clothing hangs close, nothing dangling. Plain light grey background, soft even light, no shadow, no props, no letters, no symbols.
- **15-malach-yafo** (3:4): Sailor of the port of Jaffa, first century, about 35, sun-tanned skin, short dark beard, wind-worn cheerful face, blue-grey cloth wrapped tight on the head, short sleeveless undyed tunic to the knees patched at the side, rope belt, bare feet, strong forearms. No tattoos, no earring, no pirate style, no weapon. Stylized realistic 3D character for a family adventure game, natural proportions, warm lively face with clear eyes. Full body from head to feet, strict front view, relaxed A-pose, arms away from the body, hands open and empty, feet apart, all visible. Clothing hangs close, nothing dangling. Plain light grey background, soft even light, no shadow, no props, no letters, no symbols.
