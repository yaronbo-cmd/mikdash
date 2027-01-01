# Brief: the director and the director's team (24.12.2026 night)

The game's owner: "The game needs a DIRECTOR… a super agent with a team, who directs everything: the figures' motions, the tools, the camera." And: "we have a very serious problem with the figures." He is right that single pictures hid it.
The game: a Hebrew 3D children's game (age about 10, Android phone in landscape) about building and serving in the Second Temple. Map of the game: 00-tadrich-tzevet.md. Faults already found (do not repeat, build on them): 21-tnuot.md (motions), 22-glilim.md (stand-ins), 05-reshima-meuchedet.md, 09-ayin-fizika.md.

## The film camera (new)
`/tmp/film.sh <outdir> '<hash>' "<kind kind …>" [seconds=6] ["yaw,dist,height"]` films REAL motion: the game's clock is moved by hand, so slow drawing does not show. It gives `<kind>-film-0.jpg`, `-1.jpg` = 9 frames each, 0.33 s apart, and single frames in `<kind>-film/`. The 5th argument films from a free side camera round the hero instead (for example "1.2,9,3"). A film takes 1–2 minutes. It waits by itself for a free slot (three for the whole team): run ONE at a time each, in the background or with a 10-minute timeout, and read files meanwhile.
- Temple stations: hash '#b164=<kind>1', kinds as in the head of /home/user/sl/stepL9b.cjs, several of one page in one call: `/tmp/film.sh /tmp/BM/2/a '#b164=shaar1' "shaar zahav nerot"`. The kinds' own bot plays them while the film runs. siyur deshen olah kiyor maaracha go second in the list, as siyur1 deshen1 olah1 kiyor1 maaracha1.
- Building works: hash '#<work>1', same id in the list: `/tmp/film.sh /tmp/BM/1/a '#menof1' "menof1"` (stage 0–2 medida1 bkia1 hovala1 choma1 menof1 mashkof1; 3 gvul1 ot1; 4 kanaf1 tliya1 bariach1; 8 pit1 frame1 pour1; 9–15 form1 fill1 strip1 sikra1 nail1 malben1 kevesh1 nima1 orezSE1 chotem1 dadim1 mukhni1 hamshacha1 maltra1 kelonsa1 sharsheret1 taim1 hakzaa1 zahav1 teivah1 parochot1). These are filmed at rest: read the act's code for what happens in play.
- Newest stills of everything: /mnt/project-files/mikdash/memuspar/pNNN.jpg, names in /mnt/project-files/mikdash/memuspar-idx.json.

## What a director decides for each minigame ("shot sheet")
1. THE STORY in one line: who is here, what do they want, what changes at the end.
2. THE STAGE: where the hero stands, where partners stand, which way each faces, what is in each hand; nobody without a task.
3. THE MOTION: beat by beat (start, effort, result, joy): which of our clips or cuts each figure plays, its speed and its own offset; what the tool does; when the thing itself moves. Name what is wrong now, with the film frame.
4. THE CAMERA: opening shot, working shot (where, how close, what must be in frame, on a phone), one moment of close-up, closing shot. Concrete: eye, aim, fov in world amot, or relative to the hero.
5. VERDICT: good / small fix / re-direct. Fix list with file:line, in order of what the child sees most.
Rules: men are 3.5 amot tall; 1 unit = 1 amah; nobody idle, nobody in step with a neighbour; feet do not slide; hands touch what they hold; no cut minigames and no new minigames; no time pressure; no divine name; every fact stays with its source.

## Working rules
Report only: change nothing in src/, assets/, dist/; do not build, commit or push. Your films go under /tmp/BM/<number>/. Stop only processes you started. Shared board (append only): /mnt/project-files/mikdash/tzevet2/luach.md, lines `[B1] time · what`. HARD LIMIT: finish and hand in within 35 minutes of your start, even if part is not covered; say what is not. Save your file as you go. The owner's name or details go nowhere.
