# 34 · The films (B3) · 24.12.2026 night

Report only. Nothing in src/, assets/, dist/ was changed; nothing was generated, bought or signed up to.
Checked by eye: the festival film, numbered stills of `memuspar`. Everything else about existing scenes was read in the code and in `docs/bdika-klalit`, not watched.

**In short**
1. Claude alone does not make photographic films. The realistic ones are made by a video generator that Claude directs. Claude alone can make films from a 3D world, and these look like 3D.
2. The game has one real film (the festival, 37 s), approved by the owner on 16.11. All other "films" are live camera moves in the game.
3. The list has 21 films: 13 are live scenes in the game (no video file), 8 are video files (one exists, seven new).
4. First trial: film 2, "השער נפתח", 25 s.
5. Films will not cure the figures in the minigames. Section 5 says what will.

## 1. What exists

| what | where | state |
|---|---|---|
| Festival film, Simchat Beit HaShoeva, 37 s, 1280x720, 3.9 MB, with sound | `assets/film/sbh-film-v3-small.mp4`, played by `src/game/h130/film130.js` after the evening of stage 5 | good, approved |
| Openings of stages 1–15 | the `opening` in each stage's pack | live camera, about 8–15 s, a tap skips |
| Endings of stages 1–15 | `finale` in the packs; stage 9 `h132/ending.js`, stage 15 `h138/finale.js` | live; quality uneven |
| Walk-in before a work, about 2.8 s | `src/game/olam/mabat.js` | live |
| Rank ceremonies | `rite…` functions in `h158…h164/pack*.js`, copied from pack to pack | live; key, bolt, cloth and spoon are flat drawings over the picture (22-glilim G11) |
| Opening of a Temple shift | `h164/pack164.js:110` | live; the child opens the small gate himself; keep |
| Closing film, stage 16 | specified (`shlav-alef-v2-he.md`, item 16); an older live night of light is in `src/finale.js` | no film file |
| Ark-secret scenes | grey prototype of build 173 | not in this source tree |

**Why he rejected the first festival film (13.11, project memory):** "מאוד גרוע"; why is it in the style of the game, why not a real film; it must impress more. It used black silhouettes of the game's own figures. The version made in Google Flow (Veo) was approved after two repairs: a dancer lost his shirt in mid-clip, then his shoulders were bare.
**The lesson:** do not sell him an ordinary recording of the game as "a film". Live scenes are for understanding and reward; a film file must look better than the game.

**Faults of existing scenes already on the lists (not rechecked tonight):** the game's buttons stay on screen (reshimat-tikunim-he line 2434), a kohen lies in the air (2985), three men stand with backs to the camera (3383), a grey slab instead of the finished horn (4204), an opening blocked by a wall (4980).

**Two remarks on the festival film (his decision, it is approved):**
- At 4–5 s a round burst in the sky looks like fireworks, which our own stage-16 spec forbids as a later invention.
- Some dancers in the court look like women, while the women stood above (Sukkah 51b, as quoted in our prompts file).

## 2. How people make such films with Claude (web, read 24.12.2026)

| way | what Claude does | what another tool does | how it looks | source |
|---|---|---|---|---|
| Code film in three.js | everything visible | voice (ElevenLabs) | Karpathy's Lord of the Rings scene, Opus 5, about 2 hours, 5,500 lines: "surprisingly high quality", below handmade | [Gigazine 4.8.2026](https://gigazine.net/gsc_news/en/20260804-ai-test-cg/) |
| Blender scripts | builds, lights, moves the camera, renders, looks and corrects | Blender (free) | 37 s house tour; the author calls it rough but coherent | [MindStudio 5.9.2026](https://www.mindstudio.ai/blog/claude-fable-5-1-blender-video-generation) |
| Blender, people | simple motion only | – | rigging people "not realistic" that way | [MindStudio 6.5.2026](https://www.mindstudio.ai/blog/claude-blender-mcp-real-world-performance) |
| **3D layout, then real look** | builds the grey scene with camera and timing, writes prompts, edits | image model makes key frames, `render-to-real` makes the pixels; a person chooses | the nearest thing to what he describes; it took 132 clips | [fal 13.7.2026](https://blog.fal.ai/from-clay-3d-render-to-a-real-action-short-a-3d-to-ai-pipeline-with-total-control/) |
| Generator through a connector | shots, prompts, price check, editing | Seedance 2.5 and others | 75 s film with reference pictures for each character | [fal 18.12.2026](https://fal.ai/learn/tools/how-to-make-narrative-films-with-ai-using-mcp), [Higgsfield 9.12.2026](https://higgsfield.ai/blog/Generate-AI-Videos-From-Claude-with-Higgsfield-MCP) |

fal, Higgsfield and MindStudio sell or promote these tools: read their praise with care. I found no Unreal example worth relying on (not searched in depth). Which films he saw is not known; a link would tell us which row it was.
Remotion (films from code) is free for a person or a company of up to 3, else from $25 a month ([licence FAQ](https://www.remotion.dev/docs/license/faq)). We do not need it: our own page plus ffmpeg do the same.

**Prices**

| tool | cost | clip | keeps a character | use in a sold game | source |
|---|---|---|---|---|---|
| **Google Flow** (he used it) | 50 free credits a day; Veo 3.1 Lite 10 credits a clip = 5 clips a day; Omni Flash 720p 3 credits a second | Veo 4/6/8 s; Omni 10 s free, 15 s paid | from a key picture (it worked in November) | Google does not claim the content; no explicit yes for free Flow found | [credits](https://support.google.com/flow/answer/16526234), [Flow help](https://support.google.com/flow/answer/16353333), [terms 30.7.2026](https://policies.google.com/terms/changes?gl=GB) |
| Veo 3.1 Lite by API | $0.05 a second at 720p, no free tier | 8 s | key picture | not checked | [BenchLM, prices of 13.10.2026](https://benchlm.ai/media-pricing/veo) |
| fal render-to-real (LTX 2.3) | about $0.053 a second at 720p, 24 frames (my sum from their price) | about 6 s at 720p | follows our own render | **licence not stated: check first** | [fal](https://fal.ai/models/fal-ai/ltx-2.3-quality/render-to-real/llms.txt), [model card](https://huggingface.co/fal/LTX-2.3-3DREAL-LoRA) |
| Seedance 2.5 on fal | about $0.47 a second at 720p | 4–30 s | up to 30 pictures | not stated on the page | [fal](https://fal.ai/models/bytedance/seedance-2.5/reference-to-video/llms.txt) |
| Higgsfield | $19 / $59 / $129 a month; 10 s of Seedance 720p about $3.44 | 10 s documented | "Soul Character" | not stated | [PC Tech 1.12.2026](https://pctechmag.com/2026/12/higgsfield-ai-pricing-in-2026-what-a-video-clip-really-costs/) |
| Kling | 66 free credits a day, **watermark, no commercial use**; from $10 a month | 3–15 s | "elements", 3 pictures each | paid plans only | [eesel, edited 29.11.2026](https://eesel.ai/blog/kling-ai-pricing), [DataCamp](https://www.datacamp.com/tutorial/kling-3-0) |

Flow: users 18+; an invisible mark is always inside; without a subscription it may refuse at 16:00–19:00 Israel time. This cloud machine could not reach the video services in November, so the work ran in the owner's browser.

## 3. The recommended method

- **A · live scene in the game.** Camera, light and our figures play on the phone. Cost 0, size 0. For anything that must show the child's own building.
- **B · film file, free.** (1) We take a still from our own world: right measures, right place, our Meshy figure. (2) Flow's image tool turns it into a rich picture; the layout must not change. (3) Veo moves it for 4–8 s. (4) Claude checks every frame, cuts, adds Hebrew titles, sound and music with ffmpeg. This is how the approved film was made, plus our own world as the ground plan.
- **C · paid.** render-to-real over a render of ours. Only if B breaks the building or the faces, and only with his approval of the sum and a checked licence.

**Claude does:** script, sources, stills, prompts, control of frames, editing, titles, the player code. **Claude does not do:** the photographic pixels, a human voice. Music so far came from Gemini.

**Fixed rules for B:** long sleeves to the wrist and closed collar already in the key picture; no writing in the picture; no fireworks; not more than 3 faces near the camera; the same key picture of the hero in every shot; a crowd only far away; reject any clip in which the building changes.

**Size and loading.** The festival film costs about 0.107 MB a second. All eight files (190 s) would be about 20 MB, against a page of 41 MB. Never put them inside the page. Keep one folder `film/` for all versions; load a film only when its moment comes near, play while it loads, skip after 4 s without a picture (film130.js already does this).
**To fix first:** `.github/versions/build_site.py` copies only `index.html` of each version, so a film lying beside the page does not reach the site; until now the workaround was to build the film into the page (`FILM=1`, about a third bigger as text). The script must also copy the film folder. I could not open the live site from here to check what is there now.

**Every film:** once by itself, later only from a "films" shelf; a visible "דלגו ›" and a tap anywhere; buttons of the game hidden; captions; silent if the game is muted; a reload in the middle never loses points.

## 4. The list

Way A = live, 0 cost, 0 MB. Way B = file, 0 cost on free credits. "Tag" = must carry the word המחשה.

### Priority 1

| no. | film | when | s | shots | purpose | state, way, size | source |
|---|---|---|---|---|---|---|---|
| 1 | **ההר שלך גדל** | end of every stage, 0–15 | 8 | 1 the Mount from one fixed point as it was before the stage · 2 the child's works rise one by one · 3 the camera comes down to the new part, crews look at it · 4 the hero before it | reward: "I built this" | new; one tool for 16 endings; A | the child's own save |
| 2 | **השער נפתח** | once, before the first Temple shift | 25 | section 6 | feeling: a holy morning, and what waits for me | new; **trial**; B; 2.7 MB | Tamid 1:3–4, 3:2, 3:7–8 |
| 3 | **חנוכת הבית** | once, after stage 15 (stage 16) | 30 | 1 last sun on the finished House · 2 torches pass from hand to hand along the porticoes · 3 Levites on the steps, silver trumpets · 4 pilgrims from many lands, herds far off · 5 the boy among the builders looks up · 6 the whole Mount alight; "הבית נבנה. מחר בבוקר — העבודה" | the greatest reward | specified, not made; B; 3.2 MB | Josephus, Ant. 15.421–423: a year and six months, a feast, 300 oxen. Torches and pilgrims: tag |
| 4 | **Repair of the 15 stage endings** | end of each stage | 6–10 | 1 the last act at rest · 2 crews straighten and look, one after another · 3 pull back until the finished part is whole · 4 film 1 begins | reward | exist, uneven; A | each stage's spec |

### Priority 2

| no. | film | when | s | shots | purpose | state, way, size | source |
|---|---|---|---|---|---|---|---|
| 5 | **אלף כהנים** | once, first start of the game | 22 | 1 the bare hill at dawn · 2 a long line of wagons with stones · 3 kohanim learn to cut stone and to plane wood · 4 a boy's hand on the first stone · 5 the hill again, and he runs to it | understanding: who am I, what is being built | new; B; 2.4 MB. Shot 4 only if the tool allows a child's figure, else a young kohen | Ant. 15.390: 1,000 wagons, 10,000 workmen, 1,000 priests, some taught stone-cutting, others carpentry. The boy: tag |
| 6 | **הדלתות בים** | once, stage 6, before the sea work | 18 | 1 two bronze leaves on the deck, sun · 2 the storm rises · 3 one leaf goes overboard · 4 Nicanor holds the second · 5 silence, flat sea · 6 Akko, the lost leaf shows under the hull | feeling; explains why these gates are not gilded | live parts exist; new B file; 2 MB | Yoma 38a (from our spec, not reopened today); Yoma 3:10; Middot 2:3 |
| 7 | **שמחת בית השואבה** | stage 5; may return at station `shoeva` | 37 | as it is | feeling | **exists**; 3.9 MB; optional repair of the burst and the dancers | Sukkah 5:2–4; 53a |
| 8 | **אבן בלי ברזל** | once, before the altar works, stage 8 | 12 | 1 valley of Beit Kerem, men dig below the untouched ground · 2 a whole stone lifted by hand and wood · 3 an iron chisel is put aside far away · 4 the stone reaches the altar | understanding: why no iron | new; A | Middot 3:4 |
| 9 | **האומנים בתיבות** | once, stage 15, before `teivah1` | 12 | 1 the upper floor, the openings in it · 2 a craftsman enters the closed box · 3 the box goes down, seen from above only · 4 cut to the child's hands on the gold plate | understanding: why he sees only a small window | new; A. The camera never looks into the Holy of Holies | Middot 4:5 |
| 10 | **Repair of the openings** | first entry to stages 1–15 | 8 | 1 the whole Mount, the place lit · 2 down in one move · 3 the hero walks in, a crew already works | understanding: where am I, what is missing | exist; A; hide buttons, free the blocked views | each stage's spec |
| 11 | **Rank ceremonies** | each new rank | 8 each | 1 the memune faces the hero · 2 close: a real key, cloth or spoon from hand to hand · 3 the child does the act · 4 the new stations light up | reward | exist; A; real things instead of flat drawings, one shared file instead of copies | Tamid 3:7 for the gate key; others as in the packs |
| 12 | **הגיע שעיר למדבר** | end of the Yom Kippur station | 15 | 1 men on posts wave cloths, post after post · 2 the last cloth, seen from Jerusalem · 3 evening, the High Priest walks home among the people · 4 light in his house, friends at the table | feeling: relief and joy | new; A. No prayer and no Name is heard, nothing of the inside is shown; the station itself stays active | Yoma 6:8, 7:4 |
| 13 | **משואות** | end of `masuot` | 12 | 1 one torch waves on the Mount of Olives · 2 Sartaba answers · 3 hill after hill · 4 the whole plain like one fire | reward for the act | new; A; tiny figures, so little risk | Rosh Hashanah 2:3–4 |

### Priority 3

| no. | film | when | s | shots | purpose | state, way, size | source |
|---|---|---|---|---|---|---|---|
| 14 | **קומו ונעלה** | once, before `bikurim` | 18 | 1 people asleep in a town square, the call at dawn · 2 the ox with gilded horns and olive wreath, the flute · 3 craftsmen of Jerusalem stand up · 4 baskets on shoulders at the Mount | feeling | new; B; 1.9 MB | Bikkurim 3:2–4 |
| 15 | **מים מן השילוח** | once, before `sefalim` | 15 | 1 the golden flask fills · 2 up the road with singers · 3 trumpets at the Water Gate · 4 up the ramp, two silver bowls | understanding: where the water comes from | new; A | Sukkah 4:9. Singers on the road: tag |
| 16 | **שלוש כיתות** | once, before `kitot` | 15 | 1 the court fills, the doors close · 2 rows of kohanim, one row silver, one row gold · 3 bowls pass from hand to hand · 4 doors open, the next group | understanding of the chain he will play | new; A; only after the pass-along motion is good. No slaughter shown | Pesachim 5:5–7 |
| 17 | **פך אחד** | once, before `pach` | 15 | 1 ruined court, dark · 2 many broken jars · 3 a hand finds one sealed jar · 4 one flame, then eight evenings | feeling | new; B; 1.6 MB | Shabbat 21b (not reopened today) |
| 18 | **ארזים בים** | once, before the beams of stage 13 or the cedar surfing | 12 | 1 cedars roll to the shore · 2 rafts at sea · 3 Jaffa · 4 beams on the road up | understanding | new; A | Ezra 3:7 is about the return from Babylon; for the later building: tag |
| 19 | **סוף היום** | end of a full shift | 8 | 1 gates close one after another · 2 the watch takes its places · 3 lamps in the city · 4 the hero sits by the fire | reward, a quiet end; no "come back" call | new; A | Middot 1:1–2 |
| 20 | **אותו שער** | the Ark-secret, western gate | 10 | one camera, three times: 1 Second Temple · 2 1981 · 3 today, sealed | feeling: a riddle that stays a riddle | in the approved spec; A. No Ark in any frame, never "here it is"; the tradition is only quoted | Shekalim 6:1–2 and the approved spec |
| 21 | **Trailer** | outside the game | 25 | the best 1–2 s of films 2, 3, 5, 6, 7 and real play | invites | new; editing only; 2.7 MB; must also show real play | – |

**Not recommended:** a film before each minigame (the 2.8 s look and a good opening shot do it better); a film of a sacrifice being slaughtered; films instead of the Yom Kippur or Hakhel stations.
**Order:** 2 (trial) → 1 and 4 → 3 → 5, 6 → the rest.

## 5. Would films solve the problem of the figures?

**No.** A film lasts seconds and the child plays for minutes. A beautiful film before a minigame in which a man marches on the spot makes the minigame look worse. A film also cannot answer a finger.

What does solve it, in this order (from 21, 22, 23 and 31 of this folder):
1. **Wrong clips (code, free):** men who tread on the spot with `carry` and `push` (21: M1, M2), sliding feet (M3, M4), wrong or missing acts (M5, M6).
2. **Hands on the thing (code, free):** palms on the leaf, rope or load; contact in the same moment as sound and dust (M20, M30, M31).
3. **Missing motions (small cost):** 12 motions in Meshy, about 36 credits and 72 at most, plus free library ones; first Kneel_Work, Chisel_Standing, Pour_Jug, Lever_Push (23-meshy B1).
4. **Camera (code, free):** the working man at 45–60 % of the screen's height, hands and tool in the frame (31, A2).
5. **Last stand-ins** out (22-glilim).
6. **Proof by motion:** every minigame passes the film camera before it is called done, never one still.

Films help in three other things: why I do this, what the whole looks like, and the feeling at a great moment.

## 6. The trial film: "השער נפתח", 25 s

**Why this one:** every child who reaches the Temple service sees it; almost all of it is in the Mishnah; night and dawn hide weak details; adults only, so no question about a child's figure in the generator; one hero, few faces; at the end the game itself goes on. The hero is our young kohen (91 bahir or 92 kehe, as the child chose; the trial is made with one).

| shot | s | what is seen | camera | sound | caption | source |
|---|---|---|---|---|---|---|
| 1 | 4 | Night. Jerusalem asleep, the Temple dark, one red glow: the fire on the altar | high from the south-east, slow glide forward | wind, a cock far away | "לפני עלות השחר" | the fire at night: Tamid 1:4 |
| 2 | 5 | Two torches come out of a small door; the kohanim part into two lines, one along the east, one along the west; light runs over the columns | low between columns, sideways | steps on stone; "הכל שלום" | "שלום. הכל שלום" | Tamid 1:3 |
| 3 | 5 | The hero alone, no lamp in his hand, at the laver; the glow of the altar on his face; he lifts his eyes | chest and hands, slow push in | the wooden wheel of the laver creaks, water | "ולא נר בידו, אלא מהלך לאור המערכה" | Tamid 1:4; the wheel also Yoma 3:10 |
| 4 | 3 | A watchman on a high place, the whole east turns bright toward Hebron; he lifts his arm | from behind his shoulder | one voice: "ברקאי!" | "ברקאי!" | Tamid 3:2; the high place: tag |
| 5 | 5 | The great gate of the Heichal from the court: bolt sound, the two gold leaves move inward, the first light runs over the gold. Inside only warm light | from the court, on the middle line, very slow approach; never goes in | heavy bolt, a deep long sound | "קול שער הגדול שנפתח" | Tamid 3:7 |
| 6 | 3 | Jericho at dawn, palms; a man by his house stops and turns his head to the hills | still | the same sound, faint and far | "מיריחו היו שומעין" | Tamid 3:8 |
| – | – | Black. Two knocks. The live opening of the shift: the memune at the door, the child opens the small gate | the game | knocks | (the game's own line) | Tamid 1:2 |

**How:** 6 stills from our world as ground plan → 6 key pictures → 3 tries a shot = 18 clips = 180 free credits, about 4 days of free credits → edit, sound, captions here. By paid API the same 18 clips of 8 s would be about $7 (Veo 3.1 Lite); render-to-real about $5 for four tries of 25 s. Neither is needed now.
**He sees first:** shots 2 and 5 only, 10 s, about 1–2 days of credits. If the style is wrong we stop there.
**It passes if:** the building is ours in every frame (7 checks: gate, steps, columns, altar with ramp from the south, laver, walls, no foreign towers); the hero is the same man in shot 3 as in the game; sleeves and collar closed; no Name, no writing, no parochet and nothing behind it; a child of ten can say in one line what he saw.
**Check in the source before drawing:** the way the leaves turn. Middot 4:1 has outer and inner pairs and a dispute; follow the leaf motion already chosen for station `shaar`.

**Needed from the owner:** his yes to work again in his Flow account in his browser (free credits only). Nothing else.

## 7. Uncertain
- Which films he saw. A link would settle it.
- Commercial use of clips from a **free** Flow account: Google's general terms leave the content to the user, but I found no explicit sentence for this case; a user's question about it has [no answer on Google's forum](https://discuss.ai.google.dev/t/inquiry-about-commercial-use-of-videos-generated-via-google-labs-flow-free-tier-for-a-contest/169174). To close before the game is sold.
- Whether Flow keeps our exact building, and whether it accepts a child's figure (film 5). Not tried.
- Prices come from pages saved between October and today and change often. The page's own price list for Veo could not be read; the numbers are from BenchLM.
- Sources read today: Tamid, Yoma, Sukkah, Middot, Bikkurim, Rosh Hashanah, Pesachim, Shekalim (Mishnah text); Josephus as a summary of the English page. From our own files only: Yoma 38a, Sukkah 51b and 53a, Shabbat 21b, Ezra 3:7, Middot 1:1.
- Existing endings and ceremonies were not filmed tonight; their faults come from the audit list and some may be fixed already.
