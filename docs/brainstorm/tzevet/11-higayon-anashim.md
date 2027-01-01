# 11 · THE LOGIC OF THE PEOPLE (agent 11): how many of each kind, who walks with whom, what they do

Status: written 24.12, 09:07-09:50. 32 findings: 3 S0 (one in the running game, two in tables that are not in yet), 18 S1, 11 S2. It builds on agent 4 (04-olam-male.md: the places), agent 2 (02-dmuyot.md: the bodies) and agent 12 (12-mikumim.md: the exact addresses). Agent 4 answers "where", this file answers "WHO stands there, how many of each kind, and why".
Severity: S0 absurd, S1 clearly wrong, S2 odd. Marks: [code] read in the code, [calc] counted by a script on the game's own tables, [seen] seen in a picture, [guess] = for the look only, no source.
Sources from the Mishnah, Talmud, Bible and Josephus are quoted from memory: to be checked before any of them is written in the game.
Coordinates: BOOK grid, x east, z south, 1 = 1 amah. Kinds: W builder, M grown man, O old man, F woman, Z old woman, G girl, B boy, L Levite, K kohen.

## For the owner, in Hebrew (one look)

Picture: `docs/brainstorm/tzevet/tmunot/anashim-he.jpg` (today and possible, real screenshots of 24.12).

| ביום חול רגיל, בעיר ובשוק | היום במשחק | כמה צריך |
|---|---|---|
| גברים ופועלים | 30 (כ-5 מהם יוצאים ילדים בהגרלה) | 105 |
| נשים | 13 (כ-5 מהן יוצאות ילדות בהגרלה) | 62 |
| זקנים / זקנות | כ-6 בהגרלה / אפס | 21 / 15 |
| ילדים / ילדות, תמיד ליד מבוגר | כ-10, בהגרלה ולבד | 20 / 34 |
| סוחרים ובעלי מלאכה (מתוך האנשים שלמעלה) | 3, אחד מהם מנהל העבודה של הבנייה; ועוד 6 ליד הדיר | 23, ו-6 ליד הדיר |
| דוכנים פתוחים | 3, ועוד 44 סוככים ריקים | 19, ו-2 בתי מלאכה |
| חמורים, לכל אחד מוביל או בעלים | 3, ואף אחד לידם | 12 |
| עגלות, לכל אחת שני שוורים ונהג | 1, בלי נהג | 2 (שוק ועמק), ואפס על הר הבית |
| כבשים, עם רועה וילד | 48 בהמות בדיר עם 5 רועים, אבל הרועים בהגרלה: אחד יצא ילד | הדיר כמו היום, ועוד 25 כבשים בשלושה עדרים קטנים |

All of it can be done with bodies the game already owns, except one: **an old woman**.

## 0. Order of repair (start here)

| step | what | where | cures |
|---|---|---|---|
| 0 | One word: `worker: 'avoda'` in ROLE. All hired workers and cart drivers stop being kohanim | `src/game/dmuyot/crowd-dmut.js:16` | O11-32 |
| 1 | Before agent 4's tables go in: a body for every person, by name, from the list in section 6. Never by index | `patch/hamon.new.js:104-107`, `:184`, `:191`, `:204` | O11-01, 02, 03, 11, 12 |
| 2 | One rule picks the body everywhere: "take the CLOTHES whose nearest copy stands farthest away". 10 lines. Tested: men whose nearest neighbour wears the same clothes fall from 213 to 1 | one helper in `src/game/dmuyot/`, asked by hamon, crowd, crews, life | O11-03, 24 |
| 3 | A child is a child's body, never a shrunk man; always inside a group with a grown-up | `crowd-dmut.js:18-19`, `hamon.js`, `crowd.js` | O11-11 (and D2-03) |
| 4 | No animal or cart without its man: the pair is one address and appears and disappears together | `hamon.js`, `grid.js` props | O11-05, 07, 08, 21 |
| 5 | Which day is it? One question at the top of the world's crowd: weekday, Shabbat or Yom Tov, eve of a festival, festival, and hour | `src/calendar.js dayInfo` exists; `hamon.js`, `crowd.js`, `life.js` never ask | O11-15, 16, 17, 18 |
| 6 | Phone: about 40 living bodies instead of 168, and the order of section 4 decides who is dropped, not only the distance | `crowd-dmut.js:15`, `:64-68`; `hamon.js:47`; `life.js DAY_MAX` | O11-20, 21 |

## 1. TODAY: what the code holds

### 1.1 The bodies the game owns (27 people, 10 animals)

| kind | bodies in the game (id) | how many | who uses them today |
|---|---|---|---|
| builder, grown | banai-chason, uman-bniya, naar-avoda, naar-zakan-avoda | 4 | all crews use only the first three; naar-zakan-avoda is never used by a crew |
| working girl | naara-avoda | 1 | nobody |
| foreman | menahel-avoda | 1 | he SELLS GRAIN in the market (`hamon.js:27 SELLERS`) |
| merchant | socher | 1 | one stall |
| man of Israel | ole-regel, ole-regel-kehe | 2 | the lottery |
| old man | ole-regel-zaken | 1 | the lottery, 1 in 5 or 6; one stall |
| woman | olat-regel, isha-ola-regel, naara-chag | 3 | the lottery |
| old woman | none | **0** | |
| girl | yalda-a, yalda-b | 2 | the lottery, 2 in 5 "women" |
| boy | yeled, yeled-kehe | 2, but the child's own hero is taken out: **1 left** | the lottery |
| small child, baby | none | 0 | |
| kohen | kohen-shura, naar-kehuna, naar-zakan-kehuna, kohen-tzair-bahir, kohen-tzair-kehe, kohen-memune, 2 high priests | 6 + 2, the player's own one is taken out | |
| Levite | levi-meshorer, levi-shoer | 2 | |
| Levite boy (Arachin 2:6) | none | 0 | |
| animals that move | keves, par, sair (+ 3 colours), shor-masa, tor, ben-yona (+ white) | 6 models | |
| donkey | k12, k13, k14 | 3, stone still | the market |
| camel, shepherd | none | 0 | |

Every person is 5,000 to 10,800 triangles, one draw call, 22 to 74 bones, 12 clips [calc]. The cloth colours the code gives (`a.col`, list PIL) are never used by the Meshy layer, so every copy of a body wears the same clothes [code].

### 1.2 The building stages: people in fixed places (hamon.js + grid.js BOOK.hamon) [calc]

Every one of them is a grown man, a builder. No woman, no old man, no child, no Levite, no kohen, no foreman, no scribe.

| stage | groups | people | hammer / dig / rope / carry | twin is the nearest man | carts | driver or oxen at the cart |
|---|---|---|---|---|---|---|
| 0 | 21 | 159 | 90 / 31 / 24 / 14 | 33 of 145 | 0 | |
| 1 | 20 | 129 | 65 / 19 / 25 / 20 | 16 of 109 | 0 | |
| 2 | 13 | 101 | 66 / 10 / 16 / 9 | 17 of 92 | 0 | |
| 3 | 15 | 115 | 68 / 14 / 24 / 9 | 23 of 106 | 3 | none, nearest man 27, 69 and 10 amot |
| 4 | 21 | 156 | 103 / 14 / 32 / 7 | 34 of 149 | 1 | none, 19 amot |
| 5 | 20 | 152 | 82 / 20 / 40 / 10 | 34 of 142 | 1 | none, 37 amot |
| 6 | 6 | 43 | 21 / 11 / 8 / 2 | 10 of 41 | 1 | none, 22 amot |
| 7 | 5 | 36 | 21 / 6 / 8 / 1 | 9 of 35 | 1 | none, 4 amot (a mason) |
| 8 | 5 | 34 | 16 / 15 / 1 / 2 | 7 of 32 | 2 | none, 4 amot (diggers) |
| 9-15 | 0 | 0 | | | 0 | |

In stages 0 to 5 thirty-six of them are the quarry in the north. Beside them there are the hired crews (`crews.js`: gangs of 4 to 5 men, 4 kinds, at most 18 drawn; today they all look like kohanim, O11-32) and the cart trains (3 carts, each with 2 oxen and 1 driver: this number is RIGHT and is the model for all other carts).

### 1.3 The city and the roads, by day [code]

| place | today | of them |
|---|---|---|
| SHUK (north market) | 17 | 3 sellers; 2 women who stand inside the well; 2 at the mills; 6 buyers who walk (4 M, 2 F); 3 porters; 1 in 3 of the village lane a "child" (a grown body at 0.78) |
| SHUK animals and stalls | 3 stalls, 3 donkeys, 1 ox cart | nobody at any of the four |
| NROAD | 6 | 3 M, 3 F, one by one |
| KIDRON | 8 | 2 in workmen's kind, 2 F, 4 M |
| tents | 2 (+ 1 ox cart in the camp, alone) | |
| stepped street from Siloam | 18 | 14 M (one a "child"), 4 F, in groups of 1 to 3 |
| STREET, CAUSEWAY, XYSTUS, VALLEY, CHULDAH, UPPER | **0** | about 4,840 houses, 44 awnings in the Upper Market |
| PENS (animal market at the Sheep Gate, finished Temple only; `src/pens.js:165-171`, people placed by `avodah3d.js:874-881`) | 15 | 3 dove sellers (1 F), 3 dealers, 4 buyers, 5 shepherds with a staff; 48 sheep, goats and cattle, doves in cages. The best thought-out market in the game: animals, sellers and shepherds in the right number |
| camels, water carriers with a skin | 0 | |

By lottery 1 in 5 of the men of the kind "pilgrim" and 2 in 5 of the women turn into children who walk alone: about 10 of these people, and about 5 into old men.

### 1.4 The finished Temple (life.js): 1,099 fixed places + 162 walkers, at most 24 drawn [calc]

| area | places | men / women by the code (every third = woman) |
|---|---|---|
| outer Mount S / E / N / W | 300 / 90 / 110 / 50 | 200/100 · 60/30 · 73/37 · 34/16 |
| porticoes, Royal Stoa | 90 / 110 | 60/30 · 73/37 |
| chel | 50 | 33/17 |
| women's court, room of the Nazirites | 150 / 8 | 100/50 · 6/2 |
| **court of Israel** | 44 | **30 / 14 women** |
| fifteen steps | 40 Levites, every day | |
| duchan / Azarah and altar | 20 / 33 | Levites / kohanim |
| "shepherds" north of the chel | 4 (3 M, 1 F by the same count) + 26 animals | |
| walkers | S 64, E 22, N 30, W 10, women's court 26, kohanim 6, kevesh 4 | each walks to a random point, then to another |

While building, 54 of the places are shown. About one in four of the lay people is a child without a parent, by lottery.

### 1.5 The small scenes (crowd.js)

Site: 1 scribe, 1 overseer, 1 helper, 2 workers, 1 water carrier, 1 woman with bread, 5 onlookers (2 of them "children" at 0.6). Plaza: circles of 1 to 4, 1 mourner, 1 sage and 7 pupils, 3 elders, 4 kohanim, 4 Levite guards, 1 dove seller, 4 with first fruits. These scenes have the right idea (each does something); there are too few and only near the Chuldah gate. At night while building: nobody.

## 2. WHAT IS ILLOGICAL (findings)

| id | where (stage / minigame / moment, image) | what is seen | what it should be in the real world | code place | sev | fix idea |
|---|---|---|---|---|---|---|
| O11-01 | Agent 4's tables, BEFORE they go in: city groups 12, 17, 18, 19, 21, 23, 24, 31 and service-day groups 11, 18, 20, 21, 23, 25, 26, 28, 32, 33, 35, 36 [calc] | A mother with two children, two women with baskets, a grandmother and two girls, a blind beggar, a scribe, the three women at the steps, a family with its lamb: all come out as BUILDERS in work clothes. | Each is what the table's own words say. | these 20 groups carry `who:'W'`; `patch/hamon.new.js:104-107` and `:184` turn W into a worker with CREW_IDS | S0 | Take the body from section 6 (one letter pair per person, lengths checked: 0 errors in 108 groups). |
| O11-02 | The same tables, groups with `who:'F'` in the city and the market [code] | The body comes from the index: number 1 a man, the others "woman", every third shrunk to 0.72. So a mother can be a man, a grown bearded man is 2.8 amot high (the others 3.9), and a child's body is shrunk twice (2.0 amot). | Father, mother, children, in the order of the table. | `patch/hamon.new.js:105-107` | S0 | As above; no scale at all, the child bodies already have the right size (0.72 in the DMUT registry). |
| O11-03 | Every crew, stages 0-8. Stage 4 today: /tmp/TZ/11/p4/03-quarry-before.jpg | 851 men in only three bodies, always in the same order (brown, grey, white, brown, grey, brown, white). For 213 of them the NEAREST man wears the same clothes; 293 have such a twin within 4 amot. | A gang of seven men has seven different looks from the eye of a child. | `src/game/olam/hamon.js:29 CREW_IDS`, used as `(g*3+i)%7`; the same in `patch/hamon.new.js:184` | S1 | Rule of 5.2: 1 instead of 213, 26 instead of 293, and 2 when naar-zakan-avoda gets a tunic of another colour. He is owned and not used, but he wears EXACTLY the clothes of naar-avoda (white, green belt), only a beard more: seen in my test /tmp/TZ/11/p4/06-quarry-after.jpg, where I chose by body and half the masons were in white. |
| O11-04 | All building stages | 159 workers in stage 0 and nobody leads, measures, writes or pays (only the small scene beside the child's own spot has one scribe and one overseer). The only foreman's body sells grain in the market. | One foreman to 6-10 men, one scribe to a yard, two Levites who oversee the work of the House (Ezra 3:8-9). | `hamon.js:27 SELLERS`, `:29` (the foreman was taken out of the crews on purpose, "his striped robe reads as a pilgrim") | S1 | He goes back as ONE foreman to a crew, a staff in his hand, facing the men (then he reads as a foreman); the grain seller becomes `ole-regel-kehe` or a woman. |
| O11-05 | Stages 3-8, the nine carts of the building site | A loaded cart, pole on the floor, no oxen, no driver; the nearest man is 27, 69, 10, 19, 37 and 22 amot away, in stages 7 and 8 four amot, but he is a mason with his back to it. | A cart has two oxen and one man at their heads. A cart without oxen stands in a yard and somebody loads or mends it. | `src/game/world/grid.js` BOOK.hamon.props, kind 'cart'; `olam/hamon-props.js` (see O4-04) | S1 | At most 3 carts at a time, each with 2 oxen (shor-masa) and a driver, as `crews.js:592-645` already does for its trains. |
| O11-06 | Stages 3, 4, 6, 7, 8, the eight treadwheel cranes | Nobody at the crane: the nearest man on a rope is 14 to 263 amot away. | A crane needs 5: two in the wheel, two on the guide ropes, one who gives the sign. | BOOK.hamon.props 'crane' | S1 | Agent 1's table F has the men; the number is 5 each. No men free = no crane there. |
| O11-07 | SHUK by day, /tmp/TZ/11/B/01-market-lane.jpg (today's build) | Three donkeys and an ox cart loaded with goods, and nobody near: 12, 7, 17 and 9 amot to the nearest person, who is busy with something else. The ox cart of the camp: no person anywhere near. | A tied donkey has its owner within 3 amot; a led donkey has a hand on its halter. | `grid.js` BOOK.olam: k12 (5,-514), k14 (9,-523), k13 (-55,-525), k04 (-50,-519), k05 (-248,-492) | S1 | Four men (cast M4, M14 and two more): two lead, two load. At night the animals go too (O11-17). |
| O11-08 | SHUK, the buyers, /tmp/TZ/11/B/01-market-lane.jpg: the fish seller and an empty square before him | They pass the stalls without stopping, walk to the end of the lane (20,-515), 23 amot from the nearest stall, and there hold out a hand to the empty air. A stall has a seller and nobody before him. | A buyer stops at the table, asks, looks, pays, goes on to the next one. | `hamon.js` lap() with `stopAt`: the stop is only at the last point; H.buy | S1 | The stop belongs to the stall: point (x, z + 3) of each stall, 6 to 12 s, look at the seller, then on. 1 to 3 buyers at a stall, others pass. |
| O11-09 | UPPER, the upper market, seen from the west wall and the causeway | 44 coloured awnings in the air over an empty square: no table, no goods, no seller, no buyer. | 44 stalls = the busiest place of the city. | `src/city.js:579-585` | S1 | Under every second awning a table with goods and a still far body of a seller, 2 buyers to each; the other awnings folded. All far (over 600 amot): baked still bodies, no skeletons. |
| O11-10 | SHUK, the sellers | Three sellers for a city of 4,840 houses (and six at the pens outside): a merchant, an old pilgrim, and the foreman of the building. In the market no woman sells. | Bread, eggs, wool and jars were sold by women too (women shopkeepers: Ketubot 9:4; buying wool from women in Judaea: Bava Kamma 10:9). | `hamon.js:27` | S2 | 23 sellers and craftsmen, 8 of them women: section 3.2 and the cast. |
| O11-11 | Whole game: city, finished Temple, plaza | Children are made by lottery and walk alone. Measured in the running game (service day, /tmp/TZ/11/people-B.json): of 156 lay people who got a body 38 are children (24%), and 25 of the 38 have no grown-up within 4 amot (median 8.5). In all of `life.js` it would be about 270 of 1,099. See /tmp/TZ/11/B/07-plaza-south.jpg: a boy alone in the middle of the plaza. Where a child is meant, a bearded man is shrunk to 0.6 or 0.78. | A child of 5 to 10 on the Temple Mount holds his father's hand or rides on his shoulders (Chagigah 1:1). | `crowd-dmut.js:18-19`, `hamon.js` (village, street: 0.78), `crowd.js:161, :182, :258, :286, :298` (0.6-0.66); the bodies: D2-03 | S1 | No child in the lottery. Children only by name, in a group with a grown-up within 4 amot (section 3.5). |
| O11-12 | The patch, kohanim of stages 7-15 and of the service day | Two of the four kohen bodies are the child's own two kohanim (light and dark): in stages 8-11 about 16 of the 65 kohanim would have his own face. | The child's face belongs to the child alone. | `patch/hamon.new.js:30 KOHEN_IDS` = kohen-tzair-bahir, kohen-tzair-kehe, … ; it bypasses NOT_ME | S1 | kohen-shura, naar-kehuna, naar-zakan-kehuna + the ONE young kohen the player did not choose (`giborB()`). Four bodies are enough (section 5.1). |
| O11-13 | Finished Temple by day, everywhere (life.js), /tmp/TZ/11/B/07-plaza-south.jpg | 1,099 people at random points and random directions; 162 walk to a random point and then to another. Nobody carries an offering, waits in a line, or brings a lamb. | Everybody comes for something: an offering, a vow, first fruits, to learn, to look for a lost thing, to bow at a gate. | `src/life.js` st (places), zones and W (walkers) | S1 | Agent 4's PB-day with my cast (section 3.3) instead of these; where life.js stays as the far mass, it stands facing the Temple, in groups of 3 to 5, and does not walk. |
| O11-14 | The court of Israel on every day (same as D2-71) | 14 of the 44 are women. | Men only; 24 men of the watch (ma'amad) stand there on a weekday morning. A woman enters only for her own offering (Tosefta Arachin 2:1). | `life.js:83`, `:110 kindOf` | S1 | Table 3.3: 24 M and O, no F, G, B. |
| O11-15 | Shabbat and Yom Tov, whole world [code] | The world does not know the day. Players on Shabbat (abroad, or a clock elsewhere) see the market sell, the carts roll and the crews hammer on the Temple Mount. | No trade, no loads, no carts, no building; the gates are guarded by Levites (Neh 10:32, 13:15-22; Jer 17:21-22). The building of the Temple does not push Shabbat or Yom Tov aside (Yevamot 6a; Shevuot 15b). | hamon.js, life.js: no question about the day at all; crowd.js knows only Sukkot (`:61`); `calendar.js dayInfo` has isShabbat and the holidays | S1 | Table 3.4. One value `DAY` for the three layers: first from the station itself (panim = Shabbat, pesach2 = 14 Nisan, bikurim = Shavuot, yk = Yom Kippur, hakhel and shoeva = Sukkot), because a child plays them on any day; else from the calendar. |
| O11-16 | Night in the building stages: the fix planned in O4-01 ("the crews work by lamp and torch") [guess on the plan, source on the rule] | If it goes in as it is written, children will see the Temple being built at night. | The Temple is not built at night (Shevuot 15b; Rambam, Beit HaBechira 1:12: from dawn until the stars come out). At night they guarded and by day they worked (Neh 4:16). | `hamon.js` night = nobody; O4-01 | S1 | Two ways, for the owner to choose: (a) the child's own act always runs in daylight, whatever the clock says; (b) night = a watch: 4 men at a fire, 2 guards who walk, tools stacked, oxen lying, sleepers in the camp. No hammer. |
| O11-17 | Night in the market and on the roads | All people vanish; the three donkeys, the loaded ox cart, the fish and the grain stay in the dark, unguarded. | At evening the goods are covered and taken in, the donkeys go home with their owners. | BOOK.olam props are static; `hamon.js` night | S2 | The animals belong to the group of their man and go with him; the fish and the grain get a cover. |
| O11-18 | Pesach, Shavuot, eves of the festivals, first fruits | Only 15 to 22 Tishrei change the crowd. On the 14th of Nisan the city looks like any Tuesday; no lamb is led to the Temple. And the family with first fruits and a flute walks up every day of the year, in winter too (they come only from Shavuot to Chanukah: Bikkurim 1:6). | One lamb to every 10 to 20 people (War 6.9.3), companies on the roads, first fruits with a flute and the craftsmen who stand up for them (Bikkurim 3:2-4). | `crowd.js:61, :349`; first fruits `:256` (scenes plaza and festival, no date) | S1 | Table 3.4. |
| O11-19 | Weekdays, the fifteen steps, /tmp/TZ/11/B/03-fifteen-steps.jpg [seen, station karoz, a weekday] | 40 Levites stand and sing on the fifteen steps every day of the year. | This belongs to the night of the water drawing on Sukkot (Sukkah 5:4). On a weekday 12 Levites sing on the duchan in the Azarah (Arachin 2:3-6). | `life.js` st: rows 1, 4, 7, 10, 13 × 8 | S2 | On a weekday: 2 Levites who come down with their harps, women and children who listen below (day group 20). |
| O11-20 | Phone and computer alike [code] | Five crowd layers, each with its own cap, do not know of each other: 90 + 24 + 18 + 18 + 18 = up to 168 living skeletons, 1.1 million triangles, on a child's phone the same as on a computer. | A phone draws about 40. | `hamon.js:47 dmutMax 90`, `life.js DAY_MAX 24`, `crowd-dmut.js:15 MAX 18` (crews, crowd, avodah3d); `main.js:64-65` knows the phone and changes only shadows and pixels | S1 | One common budget, asked by all layers: section 4. |
| O11-21 | Every full picture | Who is drawn is decided by the distance alone. So the donkey stays and its man is dropped, half a family goes, the seller disappears behind his full stall. | Whoever explains the picture stays: the man with the cart, the seller with the stall, the mother with the child. | `crowd-dmut.js:64-68`: distance², only `a.gang` counts four times nearer | S1 | A weight per group (section 4.3), and a group is taken or dropped as one. |
| O11-22 | Roads and streets | People walk alone, a man with a bowl in his hand, a man with a woman's jar, by a random pick. | A bowl is not carried on a road. Women carry jars on the shoulder (Gen 24:15), porters sacks and beams, pilgrims a bundle, a stick, a lamb, a basket of fruit. | `hamon.js` pick(['bowl','jar',null]); `patch/hamon.new.js:107` the same | S2 | Table 3.6. |
| O11-23 | Quarry, stages 0-5; stage 4 today: /tmp/TZ/11/s4/03-s4-quarry.jpg | Stages 0-1: 36 men cut stone all day and not one stone leaves: no cart, no loaders. Stages 2-5: the same men still "quarry" on the finished marble paving beside the white columns, some on the roof (O4-17, O4-18, seen again today). | 1 cart to every 10 men (Josephus: 1,000 wagons, 10,000 workmen, Ant. 15.11.2). No quarry where there is a floor. | BOOK.hamon.s1 groups with z < -395, letters '012345' (`hamon.js` ALL) | S1 | Stages 0-1: QUARRY 2 carts being loaded (2 drivers, 4 loaders), QROAD 2 on the way. From stage 2: gone, as in agent 4's patch (letters '01'). |
| O11-24 | Whole game | All copies of a body wear the same clothes. The code gives each person one of ten cloth colours, and nothing uses it. Checked in the textures of all 24 bodies: men, women and children all differ from each other; only the two young builders share one suit. (Kohanim and Levites are all in white, and that is right.) | Undyed wool, brown, blue and red cloth in many shades. | `crowd-dmut.js` never reads `a.col`; the lists PIL in hamon.js, crowd.js, life.js | S2 | One colour now: naar-zakan-avoda's white tunic to ochre or brown when the picture is loaded, with the tool that already makes three goats out of one (`dmuyot/index.js:182 tintPixels`). Later, one more shader value beside `uSkin` in `dmuyot/life.js:23` could colour every cloth (idea, not tested; not for kohanim). |
| O11-25 | Plaza by day | Four kohanim come up from the city through the Chuldah gate dressed for the service. | The priestly garments are not worn outside the Temple (Yoma 69a). They come in ordinary clothes, dress inside, and go up. | `crowd.js:222 mishmar` | S2 | Bodies of men (or, ok) with a bundle until the chel; the kohen bodies start inside. |
| O11-26 | "Shepherds" north of the chel | Four people of the lottery beside 26 animals: one of them a woman by the count, one a child, none with a staff, none looks at the flock. | One shepherd to 8-14 sheep, a boy with him, staff in hand, before and behind the flock. | `life.js` herd rows, kindOf | S2 | ole-regel-kehe + a staff (model 21 or the overseer's stick) + a boy; the same pair for SHUK and NROAD. |
| O11-27 | All crews of stages 0-8 | More than half of all men swing a hammer (532 of 925), none rests, eats, drinks, brings water or bread. | Of ten men on a site 4 strike, 2 pull or lift, 2 carry, 1 measures or gives the sign, 1 drinks or rests. | BOOK.hamon.s0-s8 | S2 | Agent 4's tables cure most of it (O7, P6, P11). Rule: at most 45% hammers in one picture. |
| O11-28 | The whole world | Old people hardly exist: one old man's body, no old woman; no place where the old sit. The old who had seen the first House and wept when the second was founded (Ezra 3:12) are missing in the game about that very day. | One in eight people in the street is old; they sit, talk, lean on a grandchild. | no model; 04 tables | S1 | L-ELDERS (stage 1 and 8), cast C0, C2, C7, C9-C11, C13, C18, C22, C26. The old woman: section 5.3. |
| O11-29 | Women and children in the building itself | Not one woman works on the building in nine stages. | Shallum built a part of the wall "he and his daughters" (Neh 3:12); men and women alike are bound to help build (Rambam, Beit HaBechira 1:12). Children are not taken from their lessons for it (there). | BOOK.hamon | S2 | L-FAMILY in stage 1; naara-avoda in the camp store, in P6 and P11 (she is owned and used by nobody). |
| O11-30 | Kidron road, all stages | Eight people pass the length of the east slope one by one, among them two in the kind "worker" with a pilgrim's body and a pilgrim's bowl. | Two families of 3 and a man with a donkey, or nobody. | `hamon.js` kidron loop, `k%4`, `k%3` | S2 | KIDRON = 8: two families (M F B / M F G) + donkey, driver, boy. |
| O11-31 | The first seconds after the page opens (on a weak device minutes) [measured, start-up only] | hamon keeps the people of ALL stages in its list (773) and shows 14 of them in the finished Temple, 154 in stage 4. While it starts, the floor is read by rays also for people who are not shown. One update of the world's people on this slow machine: finished Temple 522 ms with hamon, 298 without; stage 4: 641 and 293. The cost later, when all floors are known, was not measured. | Only the people of this stage are in the list. | `src/actors.js` update(), the PERCH block: it asks keepOff, cast, gang, path, but not `a.vis`; `hamon.js` makes all groups at the start | S2 | `a.vis > 0.5` in that condition; or make a stage's groups when the stage comes. |
| **O11-32** | **Every stage of the building. LOOK AT ONE PAIR: /tmp/TZ/11/p4/02-drivers-before.jpg (today, stage 4: three ox carts led by kohanim in white robe and belt) and 05-drivers-after.jpg (the same moment with builders); the crew: 01-crew-before.jpg, 04-crew-after.jpg [seen][measured]** | **Every hired worker is a KOHEN IN PRIESTLY GARMENTS: the crews the child hires, the drivers of the ox carts, the scribe, the overseer and the helper at the site, the sweepers, the plasterers. In stage 4 all 21 of 21 such workers with a body were kohen-shura (8), naar-kehuna (7) or naar-zakan-kehuna (6).** | Builders in work clothes. The garments of the kohanim are holy, are made only for the service and not worn at other work. Only the crews of the Ulam, the Heichal and the Holy of Holies are kohanim on purpose (`crews.js:24, :85-89`, kind 'kohen'). | `src/game/dmuyot/crowd-dmut.js:16` ROLE has no 'worker', and `:29` says `ROLE[a.variant] \|\| 'kohen'`. The right role exists and nobody asks for it: `dmuyot/index.js` ROLE_IDS `avoda` = the four builder bodies. Made as 'worker': `crews.js:300, :531, :643, :1575, :1619-1626`; `crowd.js:133, :136, :145` | **S0** | One word: `worker: 'avoda'` in ROLE (behind the usual switch). Tried in the robot's page by giving the 21 their builder bodies by hand: right at once. The one-word change itself is read in the code, not run. |

Belong to others, only counted here: two women stand inside the well (agent 8 / agent 12); emptiness itself (O4-02 to O4-07); who hovers or stands in a wall (O4-15 to O4-36, D2-78); the clips (agent 3).

## 3. THE RIGHT MIX

Names of places are those of agent 4 (C = city list from 0, M = market list, O and P = outer Mount, S = the stage's own court) plus my groups with L-. Addresses: agent 12.
How to read a number: a person who is REALLY there in the world. How many of them are drawn at once: section 4.

### 3.1 A building day, by stage

People of agent 4's tables with the right kinds (fixed + walking), and my additions in brackets [calc].

| stage | all | W | K | L | men | women | old men (old women) | girls | boys | carts (each 2 oxen + driver) | donkeys | my groups in it |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 169 (159 as today, +10) | 164 | 0 | 2 | 3 | 0 | 0 | 0 | 0 | QUARRY 2 | QROAD 3 | L-LEVI, L-QLOAD, L-QDON |
| 1 | 124 | 112 | 0 | 2 | 5 | 1 | 1 (1) | 1 | 1 | QUARRY 2, QROAD 2 | QROAD 3 | L-ELDERS 4, L-FAMILY 3, L-LEVI 2, L-QLOAD 6, L-QDON 2 |
| 2 | 82 | 80 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | OUT 2 | OUT 2 | L-LEVI |
| 3 | 159 | 131 | 0 | 8 | 6 | 7 | 2 | 3 | 2 | OUT 3 | OUT 3 | L-LEVI |
| 4 | 184 | 143 | 0 | 16 | 10 | 7 | 2 | 3 | 3 | OUT 3 or JAFFA 3 | OUT 3, JAFFA 2 | L-LEVI, L-JAFFA 9 (cedar) |
| 5 | 174 | 133 | 0 | 16 | 10 | 7 | 2 | 3 | 3 | the same | the same | the same |
| 6 | 218 | 177 | 0 | 16 | 10 | 7 | 2 | 3 | 3 | the same | the same | the same |
| 7 | 236 | 185 | 10 | 16 | 10 | 7 | 2 | 3 | 3 | the same | the same | the same |
| 8 | 226 | 118 | 65 | 16 | 10 | 7 | 3 (1) | 3 | 3 | OUT 3, courts 0 | OUT 3 | L-LEVI, L-ELDERS (outside the Azarah) |
| 9-11 | 222 | 118 | 65 | 16 | 9 | 7 | 2 | 3 | 2 | the same | OUT 3 | L-LEVI |
| 12 | 218 | 134 | 48 | 16 | 6 | 7 | 2 | 3 | 2 | the same | OUT 3 | L-LEVI |
| 13 | 227 | 144 | 42 | 16 | 10 | 7 | 2 | 3 | 3 | OUT 3 or JAFFA 3 | OUT 3, JAFFA 2 | L-LEVI, L-JAFFA (cedar for the roof) |
| 14 | 225 | 161 | 23 | 16 | 10 | 7 | 2 | 3 | 3 | the same | the same | the same |
| 15 | 225 | 130 | 42 | 28 | 10 | 7 | 2 | 3 | 3 | the same | the same | the same |

One in nine of the W is a foreman (menahel-avoda with a staff), one in a yard a scribe.

Why:
- **Builders fall, kohanim rise from stage 8.** From the altar inwards the work is holy: Josephus tells that the House itself was built by the priests (Ant. 15.11.6). From stage 8 a kohen leads every work in the Azarah; from stage 12 only kohanim and their craftsmen are west of the altar. No woman, child or animal in the Azarah in any stage; no cart in any court from stage 6.
- **Families stand OUTSIDE the works** (P2, P8, P10: they look up, a child points; P6, P11: women bring bread). Never inside a gang.
- **Stage 0 keeps its many people** (the owner asked for them on 23.12: "אין תנופת בנייה"), but the hill is only being measured: of the 90 who hammer 24 become surveyors, six teams of four (two hold the rope, one the rod, one writes) [guess].
- **Carts at most 3 in one picture** (agent 12 gives the quarry road an address in stages 2-5 too, from the north gate down to the courts: right, two more carts, far from O1, O2 and O6), cedar from the west only when beams are needed (stages 4-7, 13-15): from Lebanon by sea to Jaffa, then up the road (Ezra 3:7; 2 Chronicles 2:15).

### 3.2 A weekday in the city (all stages, and the finished Temple)

Counted from the cast of section 6 [calc]. The market row = agent 4's groups (47) + the 3 sellers and 2 millers who stand there today + my 3 new stalls (3 sellers, 6 buyers).

| area | all | men | women | old men | old women | girls | boys | builders, porters | Levites | stalls (seller + buyers) | carts | donkeys (man) | sheep |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| SHUK | 61 | 18 | 17 | 4 | 5 | 8 | 2 | 7 | 0 | 6: fish 1+3, pottery 1+3, grain 1+3, bread 1+2, vegetables and figs 1+2, cloth and rope 1+2; and 2 women on the ground with eggs and herbs | 1 | 4 (2 tied, 2 led) | 14, shepherd, boy |
| STREET (from stage 2) | 96 | 27 | 24 | 9 | 5 | 14 | 8 | 7 | 2 | 9 shops: cloth, bread, jars, oil, doves, sandals, fruit, lamps, spices, each 1 + 1 or 2 | 0 | 4 | 0 |
| CAUSEWAY (from stage 2) | 14 | 4 | 2 | 2 | 1 | 2 | 1 | 2 | 0 | 0 | 0 | 1 led | 0 |
| XYSTUS | 10 (+ L-SCHOOL 4 in the morning) | 6 | 2 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| VALLEY | 24 | 6 | 7 | 1 | 1 | 4 | 2 | 3 | 0 | 1 stall, 1 potter, 1 coppersmith | 1 | 3 (1 at the cistern) | 0 |
| PENS (finished Temple; may open from stage 12, when the altar stands: offerings began before the House was built, Ezra 3:6) | 20 (15 today) | 15 | 2 | 1 | 0 | 0 | 2 | 0 | 0 | 6 as today: 3 dealers, 3 dove sellers (1 F); buyers 4 -> 9 (2 to a dealer, 1 to a dove seller; two of them a father with his son who holds the rope) | 0 | 0 | 48, 5 shepherds (grown men, by name) |
| CHULDAH | 39 | 17 | 7 | 3 | 2 | 5 | 4 | 1 | 0 | 3: doves, water jars, bread and dates, each 1+2 | 0 | 0 | 3, shepherd |
| NROAD | 8 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 8, shepherd |
| CAMP and tents (M9, M10) | 7 | 1 | 2 | 0 | 0 | 0 | 1 | 3 | 0 | the crews' store | its cart is being unloaded | 0 | 4 oxen at the manger (O8) |
| **sum** without the pens | **259** | 81 | 62 | 21 | 15 | 34 | 20 | 24 | 2 | **19 open + 2 crafts** | 2 | 12 | 25 |
| KIDRON | 8 | 3 | 2 | 0 | 0 | 1 | 2 | 0 | 0 | 0 | 0 | 1 | 0 |
| UPPER | far, still | 22 sellers + 44 buyers, half of them women | | | | | | | | 22 of the 44 awnings | 0 | 0 | 0 |

In parts of a hundred: 41 men and builders, 24 women, 14 old, 21 children [guess, chosen so that every picture of ten people shows at least one of each kind]. Sellers and craftsmen 23, buyers about 45: two buyers to a seller.

### 3.3 The service, a weekday (finished Temple)

| area | all | K | L | men | old men | women | old women | girls | boys | carriers | animals | what they do |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Azarah | 75 | 35 | 12 on the duchan | 20 | 4 | 0 | 0 | 0 | 0 | 4 with wood | the daily lamb, 1 | the 24 of the ma'amad stand in the court of Israel; behind the altar ONLY kohanim |
| Heichal | 1-2 | the kohen of the lamp or the table | | | | | | | | | | **during the incense nobody** in the Heichal nor between the Ulam and the altar (Tamid 6:3; Kelim 1:9) |
| women's court | 62 | 6 | 2 | 19 | 5 | 14 | 4 | 6 | 3 | 3 | 0 | a line at the chest for birds, owners of offerings, women who listen to the song, old people who rest, Nazirites who cook |
| outer Mount | 72 | 0 | 9 guards | 23 | 7 | 13 | 4 | 7 | 8 | 1 | 2 lambs with their owners | come in on the right, go round, go out on the left (Middot 2:2), take off sandals, learn from an elder |
| **sum** | **209** | 41 | 23 | 62 | 16 | 27 | 8 | 13 | 11 | 8 | | |

- 0 stalls, 0 carts, 0 donkeys on the Mount and in the courts, ever. Doves and lambs are sold outside the Chuldah gates; inside there are only chests and seals (Shekalim 5-6). Money changers sit in the Temple only from the 25th of Adar (Shekalim 1:3).
- Israelites go beyond the court of Israel only to lay hands, to slaughter, to wave (Kelim 1:8): one at a time, with a kohen beside him.
- Women: women's court and outer Mount, 25 to 45% there; in the court of Israel 0 (a woman with her own offering stands at Nikanor's gate).
- A kohen in his garments is never outside the Temple.

### 3.4 Other days and hours

People in the world (stalls / carts / donkeys / sheep). Hour = the game's clock.

| area | dawn 5-7 | day 7-17 | dusk 17-19 | night 19-5 | Shabbat, Yom Tov | eve of a festival | days of the festival |
|---|---|---|---|---|---|---|---|
| building site (OUT + courts) | half: L-HOME 12 come in with tools on the shoulder, foremen give out work | table 3.1 | the last strokes; L-WAGE 8: scribe, foreman, six in a line (wages before the sun sets, Deut 24:15); L-HOME out | no building: 4 at a fire, 2 guards walk, tools stacked | no builder; tools stacked, oxen lie at the manger; L-SHABBAT families of 24 walk and look | half a day, then sweeping | no builder |
| SHUK | 20 (2/1/2/0) | 61 (6/1/4/14) | 26 (2/0/2/0), L-WELL2: women draw water (Gen 24:11) | 0, goods covered, no animal | 6 pass by (0/0/0/0), stalls covered | 80 (6/1/6/40) | 30 (2 food stalls/0/0/0) |
| STREET | 30 (3) | 96 (9/0/4/0) | 50 (4) | 2 Levites of the western posts | 28 in 8 families, nothing carried | 130 (9) | 150 in families |
| CAUSEWAY, XYSTUS, VALLEY | 14 | 48 (1/1/4/0) | 24 | 0 | 16 | 70 | 80 |
| CHULDAH | 14 (1) | 39 (3/0/0/3) | 16 | 2 Levites inside each gate | 28 (0) + L-SHGATE 2 | 90 (6: + second doves, lambs, fruit) | 120 (0) |
| NROAD, KIDRON, JAFFA | 8 | 16 (0/JAFFA 3/3/8) | 6 | 0 | 0 | companies: 3 × 12 people, 1 donkey each, 24 lambs | 20 |
| Mount and courts (finished) | 60: the first lamb | 209 | 90: the evening lamb | 24 posts: 21 of Levites, 3 of kohanim (Middot 1:1), the officer with torches | 209 without anyone carrying; the daily service + musaf | 300 | agent 4's festival tables: far rows still, 40 living |

- On Shabbat the count stays high, only the THINGS go: no stalls, loads, carts, tools or jars on shoulders; families in the street, two Levites at each gate on the city side (Neh 13:19-22).
- Pesach, 14 Nisan: one lamb to every ten people, led on a rope or carried on the shoulders; the lambs wait in the outer Mount and go in with three groups (Pesachim 5:5).
- First fruits (Shavuot to Chanukah): one company of 14 with an ox, a flute, baskets; the craftsmen of the street STAND UP as it passes (Bikkurim 3:3). A strong small scene, all bodies owned.

### 3.5 Who walks with whom

| group | people | how they go | speed (amot a second) |
|---|---|---|---|
| T1 family | M, F, 1-2 of G / B | the small one at the hand (within 1.5 amot), the other up to 4 before or behind | 1.5, the child's |
| T2 father and son | M, B | going up to the Mount, hand in hand | 1.5 |
| T3 grandparent | O or Z, 1-2 children | the old one's hand on the child's shoulder, stops every 20 amot | 1.0 |
| T4 women | 2-3 F, one may be Z | side by side with jars or baskets; to the well at evening | 1.7 |
| T5 talk | 3-4 of M and O | stand in a half circle, one speaks | 0 |
| T6 donkey | donkey, M at its head, B behind | string of 3 = 2 men | 1.7 |
| T7 cart | 2 oxen, driver with a goad beside their shoulders | loading: + 2-4 men | 1.2 |
| T8 porters | 2 on one pole, or 1 with a sack | never beside a family's path; everybody else gives way | 1.4 |
| T9 flock | 8-14 sheep, shepherd before, boy behind | | 1.2 |
| T10 company of pilgrims | 2-4 families, 1 donkey, 1 elder in front: 8-14 people | on the roads, eve of a festival | 1.4 |
| T11 gang | 4-8 W + 1 foreman | the foreman stands apart and faces them | |
| T12 guards | 2 L | at a gate, half turned to each other | |

### 3.6 Rules of proportion (for whoever adds a person later)

| rule | number | why |
|---|---|---|
| R1 stall | 1 seller, 1-3 buyers; no seller = covered | what a stall is |
| R2 cart | 2 oxen + 1 driver within 3 amot; loading + 2-4 | as `crews.js` does; Ant. 15.11.2 |
| R3 donkey | led: 1 man at its head; tied: ring or peg, owner within 3 amot | Bava Kamma: an animal is guarded |
| R4 flock | 1 shepherd + 1 boy to 8-14 | [guess] |
| R5 child | a grown-up within 4 amot; at most 3 children to a group; none inside a gang, none on a scaffold | Chagigah 1:1; the rest [guess] |
| R6 women | street 24-30%, market 40% with girls and old women, women's court 45%, court of Israel 0, gang 0 except L-FAMILY and the camp store | Kelim 1:8; Neh 3:12 |
| R7 old | 1 in 8; sit, lean, slow; none carries, none on a scaffold | [guess] |
| R8 gang | 1 foreman to 6-10; 1 scribe to a yard; hammers under 45%; 1 in 10 drinks or rests | the overseers of 1 Kings 5:29-30 were 1 to 45: too few for the eye |
| R9 crane | 5 men or no crane | agent 1 |
| R10 alone | at most 1 of 5 walkers goes alone | [guess] |
| R11 hands | road: M stick, bundle, lamb; F jar on the shoulder, basket; W sack, beam, tool; O stick; children nothing or a small bundle; bowl only at a table or a well | |
| R12 one picture | at least three kinds of people in every picture of ten; not two groups of the same type side by side | [guess] |

## 4. LIMITS: how many bodies

### 4.1 The caps in the code, same on a phone and on a computer

| layer | cap of living bodies | place |
|---|---|---|
| hamon (crews, market, roads) | 90, within 260 amot (`near`), bodies within 170 | `hamon.js:47`; `crowd-dmut.js:15` NEAR 170 |
| life (finished Temple) | 24 | `life.js DAY_MAX` |
| crews (hired crews, drivers) | 18 | `crews.js:141` gives no dmutMax |
| crowd (small scenes) | 18 | `crowd.js` |
| avodah3d (the act) | 18 | `avodah3d.js:273` |
| herd | 14 animals + 16 birds | `dmuyot/herd.js` |
| **together** | **up to 168 people + 30 animals** = 168 skeletons, 1.1 million triangles, 168 draw calls + their shadows | |

A person who does not get a body is not drawn at all (the old cylinder crowd was deleted): a cap is not "simpler people" but "nobody".

### 4.2 Measured

Two runs of the running game today, service day and stage 4, by day, a computer's screen (`/tmp/TZ/11/step11.cjs`, people lists `people-B.json`, `people-s4.json`). "Bodies" = skeletons alive in the scene at that moment.

| view | bodies | triangles of the bodies | triangles of the whole picture with its shadows |
|---|---|---|---|
| SHUK, from the well | 46 | 0.39 million | 4.95 million |
| fifteen steps | 32 | 0.19 | 3.76 |
| women's court | 34 | 0.29 | 4.28 |
| Herodian street (**nobody in the picture**) | 27, all behind walls | 0.23 | 3.90 |
| plaza south | 42 | 0.36 | 3.86 |
| stage 4, north side | 77 | 0.55 | 4.48 |
| **stage 4, the Azarah** | **112** | 0.79 | 5.27 |
| stage 4, "quarry" | 54 | 0.39 | 4.15 |

What this says:
- The bodies are only 5 to 15% of the triangles. What a person costs is his skeleton (22 to 74 bones moved in every frame) and one more thing to draw, in the picture and again in the shadow.
- 112 living bodies at once already happens today (measured on a computer's screen; by the code a phone gets the same). So a budget of 40 is LESS than today, and the full world needs the still bodies of 4.3 (one mesh for many people).
- In the Herodian street 27 bodies are alive although nobody is in the picture: people behind the wall take the places. Agent 4's rule "only who is really seen" would give these places to the street.

### 4.3 The proposal: one budget for all layers

| | phone | tablet, weak computer | computer |
|---|---|---|---|
| living bodies, all layers together | **40** | 60 | 90-110 |
| of them the act's own people (never dropped) | up to 18 | 18 | 18 |
| still bodies (one instanced mesh for each body and pose, no skeleton, over 60 amot away) | 120 | 200 | 400 |
| animals that move | 8 | 12 | 14 |

The number 40 is an estimate for a phone of a child, not measured on a phone here (no phone in this machine): agent 5 or the lead should try 40 on the owner's own phone.

Who is dropped first (a group goes as one):
1. walkers without a goal (all of `life.js` W, today's Kidron and north road);
2. far still people over 170 amot: replaced by still bodies, not dropped;
3. second and third pairs of buyers; every second walker of a lane;
4. families that only pass;
5. crews at the edge of the picture: from 7 men to 4, never to 1;
6. never: the act's own people, the driver of a visible cart, the man of a visible donkey, the seller of an open stall, one of a parent and child, a kohen at the altar, the guard at a gate.

In code: `near.sort` by distance² × weight: act 0.05 · man of a thing (driver, seller, shepherd) 0.35 · parent and child 0.6, taken together · gang 1 · passers-by 2 · walkers without a goal 4. If one of a pair is out, its partner and its cart or donkey are out as well.

## 5. VARIETY: no twins side by side

### 5.1 How many different bodies does each kind need? [calc]

I coloured all standing places of agent 4's tables (city, market, service day, stages 1-15) with the kinds of section 6 so that no two copies of one body stand within 8 amot (4 metres):

| kind | needed in the fullest area | the game owns and may use | left with a twin within 8 amot |
|---|---|---|---|
| builder W | 4 | 4 bodies but 3 suits of clothes: banai-chason grey, uman-bniya brown, naar-avoda and naar-zakan-avoda the same white | 2 to 5 men in stages 4, 6 and 7, else 0; 0 everywhere when one of the two gets another colour |
| man M | 3 | 4 (ole-regel, ole-regel-kehe, socher, menahel-avoda) | 0 |
| old man O | 1 | 1 | 0 |
| woman F | 3 | 3 | 0 |
| old woman Z | 1 | **0** | |
| girl G | 2 | 2 (1 if the player is a girl: then never two girls in one group) | 0 |
| boy B | 1 | 1 or 2 | 0 |
| kohen K | 5 (stage 15), else 4 | 4 without the player's own | 1 |
| Levite L | 3 (stage 15), else 2 | 2 | 2 |

So **no body has to be bought to end the twins**. What is missing is the rule, and one more colour for one builder.

### 5.2 The rule (ten lines, tested)

For each person, in the order of the table: go through the bodies of his kind, start at another one in each group; for each body find the nearest person already placed who wears the SAME CLOTHES; take the body for which he is the farthest.

```js
const POOL = { W:['banai-chason','uman-bniya','naar-avoda','naar-zakan-avoda'], /* M, O, F, G, B, K, L as in 5.1, without giborA() and giborB() */ };
const SUIT = { 'naar-zakan-avoda': 'naar-avoda' };           // same clothes; take this line out when he has his own colour
const suit = (id) => SUIT[id] || id;
export function bodyFor(kind, x, z, g, placed) {            // placed: [{ x, z, id }] of the people shown in this stage
  const P = POOL[kind], k = g % P.length; let best = P[k], bd = -1;
  for (const id of P.slice(k).concat(P.slice(0, k))) {
    let d = 1e9; for (const o of placed) if (suit(o.id) === suit(id)) d = Math.min(d, Math.hypot(o.x - x, o.z - z));
    if (d > bd + 0.01) { bd = d; best = id; }
  }
  placed.push({ x, z, id: best }); return best;
}
```

Played on today's 851 places of the crews (/tmp/TZ/11/looks.mjs):

| | the nearest man wears the same clothes | same clothes within 4 amot |
|---|---|---|
| today | 213 | 293 |
| the rule by body name only (my first try, WRONG: it forgets that two bodies wear one suit) | 132 | 153 |
| **this rule, with the bodies as they are** | **1** | **26** |
| this rule, naar-zakan-avoda in another colour | 1 | 2 |

Also: different heights (0.95 to 1.05, `dmuyot/index.js:311-313 varyH`, exists) and a different start of the clip for each man (agent 3). One place where twins are right: kohanim and Levites wear one garment; they differ only by face, beard and height.

### 5.3 Which kinds have no body

| kind | needed for | how |
|---|---|---|
| **old woman** | 15 places in the city and market, 8 on a service day | First try in code: isha-ola-regel with a grey veil (the tintPixels tool of `dmuyot/index.js:182` that already makes three goats of one), a stick, back bent by the `bow` clip at a third, speed 1.0. If it does not look right: **buy one** (only with the owner's approval). It is the only person I would ask for. |
| shepherd | 4 places | ole-regel-kehe + staff: owned |
| foreman | 6-12 a stage | menahel-avoda + staff: owned |
| water carrier with a skin | 3 | banai-chason + a skin (small object): code |
| Levite boy (below the duchan, Arachin 2:6) | 2-4 | yalda or yeled cannot do it (coloured clothes); tint yeled-kehe white: code |
| small child, baby | 2 | a bundle in the mother's arms: code |
| donkey that walks | 9 | the three donkeys are stiff; led donkeys need legs that move (agent 8's O8-E3): agent 8's list |
| camel | 0 now | agent 8 has it on the list (Z3). For the crowd it is not needed. If it is bought for the caravan game: 3 + 2 drivers on JAFFA only |

## 6. The cast: a body for every place of agent 4's lists

Checked: 47 city groups, 16 market groups, 38 service-day groups, 7 outer groups; number of letters = number of people in the tables, 0 errors. Fixed people first, after "/" the walkers. If a child's body is the player's own hero, the code takes the free one: `kid = id => id === giborA() ? 'yeled' : id`; at most two of one sex in a group. For K and W the rule of 5.2 decides, the letters are then only the kind.

```js
/* bc banai-chason · ub uman-bniya · na naar-avoda · nz naar-zakan-avoda · mg menahel-avoda · ga naara-avoda · so socher · or ole-regel · ok ole-regel-kehe · oz ole-regel-zaken (old)
   wo olat-regel · wi isha-ola-regel · wc naara-chag · zw OLD WOMAN (isha-ola-regel until there is one) · ya yalda-a · yb yalda-b · bk yeled-kehe
   ks kohen-shura · nk naar-kehuna · kz naar-zakan-kehuna · lm levi-meshorer · ls levi-shoer */
export const CITY = [
/*0 cloth*/'so wi wo', /*1 bread*/'wi or', /*2 jars*/'oz wo yb', /*3 oil*/'ok wi', /*4 doves*/'mg wo bk', /*5 sandals*/'so or', /*6 fruit*/'wo zw ya', /*7 lamps*/'oz wc', /*8 spices*/'ok wi or',
/*9 lane by the shops*/'/ ok wi yb or oz bk wo bc na zw ya so', /*10 southward*/'/ or wo ya ok bk nz oz wi yb ub wc mg', /*11 pilgrims by the wall*/'/ ok wi bk oz zw or wo yb ya ls',
/*12 a price*/'so ok', /*13 mother, 2 children*/'wi yb bk', /*14 porter*/'bc nz', /*15 water seller*/'na oz', /*16 hand on the stones*/'oz or wo', /*17 donkey and boy*/'ok bk', /*18 two women*/'wo zw',
/*19 blind man, coin*/'oz wc', /*20 children with nuts*/'bk ya yb', /*21 scribe, woman*/'so wo', /*22 rest*/'or ok', /*23 weaver, buyer*/'mg wi', /*24 father, son, daughter*/'ok bk ya', /*25 ask a Levite*/'ls or wi',
/*26 foot of the stair*/'oz zw ya / ok wi yb', /*27 causeway in*/'/ ok bk wo yb or oz wi na', /*28 causeway out*/'/ oz ok zw ya bc or', /*29 elder and pupils*/'oz or ok bk', /*30 xystus*/'so mg or / ok wi wc',
/*31 valley street*/'/ ok ub wo ya oz bk wi so', /*32 cistern*/'wi wo yb', /*33 stall*/'ok wi or', /*34 potter, smith, buyer*/'nz bc or', /*35 mother, 2 children*/'bk ya wi', /*36 lane*/'/ wo zw or yb',
/*37 mikveh*/'or ok oz / or wi yb ok bk', /*38 dove seller*/'so wo ok', /*39 jars*/'wi wc or / oz zw ok ya', /*40 a family eats*/'wo ok bk yb', /*41 a man of Jerusalem guides 5*/'mg or ok wo bk zw', /*42 bread and dates*/'wi or ya',
/*43 shepherd, buyer*/'ok or', /*44 three men, wet hair*/'or ok nz', /*45 old man, 2 grandchildren*/'oz bk ya', /*46 north road*/'/ ok bk wi yb or ub oz zw' ];
export const MARKET = [ /*0 fish*/'wo oz wc', /*1 pottery*/'or wi yb', /*2 grain*/'ok nz zw', /*3 well*/'wi wo yb wc ya', /*4 donkey drivers*/'ok na', /*5 eggs and herbs*/'wo zw or ya', /*6 elders talk*/'oz mg or', /*7 sheep*/'ok or bk',
/*8 spinners*/'zw wi ya', /*9 camp store*/'ga ub nz mg / na', /*10 tents*/'wi bk', /*11 village lane*/'/ wo yb or zw', /*12 lane west*/'/ oz wi bk ok wc', /*13 lane east*/'/ or wo ya so nz', /*14 porters*/'/ bc na', /*15 water*/'/ wc wo' ];
export const OUTX = { P2:'or wi bk ya', P6:'wi ga ub na', P8:'oz wo yb ok', P10:'ok wi yb bk', P11:'wo ga bc nz', P13:'mg so', P15:'oz mg' };   // all other groups of OUT: builders, one of them the foreman (mg)
export const DAY = [ /*0 ma'amad, men only*/'or ok oz so or ok mg oz or so ok or oz ok or mg so or ok oz or ok so or', /*1 duchan*/'lm lm lm lm lm lm lm lm lm lm lm lm', /*2 the lamb*/'ks kz nk ks kz nk', /*3 rinse*/'nk ks kz', /*4 limbs*/'ks kz nk ks kz nk', /*5 altar top*/'kz ks nk ks',
/*6 laver*/'nk ks', /*7 salt, rinse*/'kz nk ks', /*8 gatekeepers*/'ls ls ls ls ls ls ls ls', /*9 wood, blemishes*/'ks kz nk ks kz nk', /*10 Nazirites cook*/'ok or nz or', /*11 wine and oil*/'kz ks nk / ks', /*12 lepers*/'or ok oz',
/*13 women's court north*/'wo ya or zw wi bk ok', /*14 south*/'wi yb wc zw wo oz', /*15 in by the east gate*/'/ or wo ya ok bk zw oz wi', /*16 out*/'/ oz ok wi yb or', /*17 round the Mount*/'/ or wo ya ok bk oz zw or wi yb so ok wc wo oz or bk ok wi ya or nz zw ok',
/*18 elder, 2 boys, 2 men*/'oz bk na or ok', /*19 a family looks up*/'or wi bk ya', /*20 women at the steps*/'wc wo zw yb wi', /*21 owners of offerings*/'or ok so wo', /*22 the chest for birds*/'wi wo wc', /*23 two Levites*/'ls lm', /*24 Nazirites*/'nz or ok',
/*25 rest*/'or wo ok oz', /*26 grandmother, 2 girls*/'zw ya yb', /*27 wood*/'ks kz / bc na nz ub', /*28 owners go up, men*/'/ or ok oz', /*29 trumpets*/'ks kz', /*30 kohanim wait*/'nk ks kz', /*31 sandals off*/'ok or wo bk', /*32 a Levite asks father and son*/'ls or bk',
/*33 family with a lamb*/'ok wi bk yb', /*34 from the south gates*/'oz or wo ya', /*35 three women*/'wi wo zw', /*36 scholars*/'oz mg or bk', /*37 an elder teaches*/'oz or ok so bk' ];
```
Groups 9 (women's court lane), 14 and the like that a person of kind K must stand in keep agent 4's `who`. In the city C14, C15, C34 (porter, water seller, potter and smith) are workmen on purpose.

New stalls in the market (seller / buyers): bread 'wi / or ya' · vegetables and figs 'zw / ok wo' · cloth and rope 'so / or nz'. The three sellers of today (`hamon.js:27`): socher, ole-regel-zaken, and ole-regel-kehe instead of the foreman.

My new groups, in the order of agent 12's addresses (`patch/ktovot-chadashot.mjs`): L-ELDERS 'oz zw ok bk' (one old man only: there is one body) · L-LEVI 'ls lm' · L-FAMILY 'ok ga yb' (father, two daughters) · L-WAGE 'so mg bc ub na nz bc ub' (scribe, foreman, six in a line) · L-HOME 12 W by the rule · L-QLOAD 'nz bc ub ok na bc' (driver and two loaders, twice) · L-QDON 'ok na' · L-JAFFA 'ok nz or' (drivers) 'na bk' (donkeys) 'so' (merchant) 'mg' (scribe) 'bc ub' (guards) · L-SCHOOL 'oz bk ya yb' · L-SHGATE 'ls ls' (far apart) · L-SHABBAT, each 12: 'ok wi yb bk / or wo ya / oz zw / so wc yb' (a family of 4, one of 3, an old couple, 3 more) · L-WELL2 'wo wc'.

## 7. What I checked and what I could not

**Read in the code:** hamon.js, hamon-props.js (kinds and places), life.js, crowd.js, crews.js (crews, trains, yard), city.js (markets, streets), grid.js BOOK.hamon and BOOK.olam, crowd-dmut.js, dmuyot/index.js, life.js, gova.js, herd.js, actors.js (update), avodah3d.js (cap), calendar.js, and agent 4's patch and tables.
**Counted by scripts on the game's own tables:** all stages 0-8, the city, the roads, the finished Temple (/tmp/TZ/11/today.mjs, near.mjs); agent 4's tables of all stages, city, market, day and night (a4.mjs, stages.mjs, kinds.mjs); my cast (sum.mjs: 0 length errors).
**Seen in the running game today:** 4 robot runs, 15 cameras: market, fifteen steps, women's court, Herodian street, plaza, stage 4 north, Azarah and quarry. Pictures of agents 4 and 8 for the tents, stage 1 and the women's court. Three of my cameras stood too close to a wall and show nothing useful (B/02, B/04, B/05).
**Tried in the running game:** a third run of stage 4, the same cameras before and after (/tmp/TZ/11/step12.cjs, changed only in the robot's page, no file of the game): the 21 hired workers and 147 crew men got builder bodies. It proved O11-32 and showed the mistake of my first rule.
**Checked and all right:** in the building stages the people of the pens (shepherds, dealers) are in the list but the whole layer is switched off; the place is bare ground, nobody stands there without sheep (/tmp/TZ/11/p5/01-pens-all.jpg). The cart trains of `crews.js` have two oxen and one driver each.
**Not checked, and why:**
- the people INSIDE each minigame and station (who acts there): agents 2 and 3 have them; I counted only the world around;
- a real phone: there is none here; the number 40 is an estimate, and the frame rate was not measured;
- stages 0-3 and 5-15 and the night: counted from the code, not photographed by me;
- the small scenes `sea3d` (ship), `golah3d` (exile): only that they exist;
- the partner's figures in a game for two (`src/net/partner.js`);
- an old woman made from a woman's body with a veil: an idea, not tried;
- the sources: from memory, to be checked by somebody who knows, before a number or a verse goes into the game.
