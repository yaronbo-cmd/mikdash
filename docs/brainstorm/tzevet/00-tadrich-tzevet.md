# Team brief: make the game look normal (24.12.2026)

Owner ("בעל המשחק") order: a team of agents goes through EVERY minigame and screen of the game and REPORTS findings.
You do NOT change game code (src/). You only look, shoot when needed, and write findings. The lead fixes afterwards.

## The game
Hebrew 3D children's game about building the Second Temple. Repo /home/user/mikdash (src/game/...). Build is already in dist/, served at http://localhost:8168/play.html
- Phase A, building stages 0–15: packs src/game/h140 (stage 0), h139+h165 (1), h146 (2), h145 (3), h144 (4), h130 (5), h128 (6), h129 (7), h131 (8), then stages 9–15 (h132…h138). World address book: src/game/world/grid.js (BOOK). World crowds: src/game/olam/hamon.js, hamon-props.js, src/actors.js, src/game/dmuyot/ (Meshy figures, crowd-dmut.js).
- Phase B, the Temple service shifts: src/game/h157…h164 (about 80 stations).
- Phase C, management screens: src/game/nihul150, nihul154, nihul155, nihul156; base141 (home menu), games hall, beit midrash, machane.

## Images that already exist (use them first, do not reshoot what you can see)
- /tmp/B/<N><work>/ : stages 1–15 works (e.g. /tmp/B/1bkia, /tmp/B/6capstan, /tmp/B/12dadim). 01-start, 02-a, 03-b.
- /tmp/PB/<station>/ : Phase B stations (siyur, kiyor, tapuach, etzim, mincha, shelamim, …).
- /tmp/PC/<screen>/ : management screens.
- Earlier physics-eye lists: docs/brainstorm/bitul-0-2/01-ayin-fizika-he.md, bitul-3-5/01-…, bitul-6-8/01-…, ayin-9-15/02-ayin-fizika-yom-he.md, ayin-b/02-ayin-fizika-he.md.
- The 241-minigame audit lists: docs/bdika-klalit/ (chafatzim-lehachlafa-he.md = an older objects-to-replace draft).
Read images with the Read tool. Many small images cost context: look at what your role needs.

## Shooting again (allowed, but the machine has 4 cores: ONE robot at a time)
Always through the lock, never two at once, never start/stop the server:
  cd /home/user/sl && flock /tmp/robot.lock env DAY=1 NOACT=1 STEP=<step>.cjs timeout 300 node play.cjs '<hash>' /tmp/TZ/<your-agent-number>/<name> pc
- Stage works: hash '#<work>1' for stages 9–15 (e.g. '#form1', '#kevesh1'); stages 0–8 as in /tmp/runD.sh; a stage's free walk: '#stage=N'.
- Phase B station: '#b164=<station>1' (P163 kinds: '#b163=<kind>1') with STEP=stepS.cjs. Management: see /tmp/runC.sh.
- STEP=stepNi.cjs = wait, shot a, wait, shot b. You may write your own step file in /tmp/TZ/<n>/ (module.exports=async({pg,wait,shot})=>{…}); page API: window.__T.game.h109 (phase(), state(), goTo(), X.actors(), X.camera, X.scene). A sequence for motion = several shots 400 ms apart.
- One run takes 1–3 minutes. Budget: at most ~25 runs per agent. Do not use any other port or browser.

## The shared board (work as ONE team)
- Board: docs/brainstorm/tzevet/luach.md. Before you start, and again every ~10 findings, READ it. Append with:
  flock /tmp/luach.lock sh -c 'cat >> /home/user/mikdash/docs/brainstorm/tzevet/luach.md' <<'X' … X
  One line per note: `[agent N] <done|found|for agent M|question> : …`. If you see something that belongs to another agent's role, write `for agent M` instead of analysing it yourself. Mark every minigame you finished as `done`.
- Your own findings file: docs/brainstorm/tzevet/<NN>-<role>.md (English or Hebrew, plain). Write to it as you go, not only at the end.
- Do not git commit, do not push, do not edit src/, do not touch /mnt/project-files.

## A finding (one table row)
| id | where (stage / minigame / moment, image path) | what is seen | what it should be in the real world | code place (file:line, function) if you found it | severity S0 absurd / S1 clearly wrong / S2 odd | fix idea |
Be concrete and physical. No general advice. Cover EVERYTHING in your scope: list at the end which minigames you checked and which you could not see (and why).

## Standing rules of the owner (judge by them)
- Every figure has a fixed world address and does one visible work; nobody stands idle or walks aimlessly; crews must NOT move in sync ("dancers").
- Goal / what I do / why must be understood from the world itself. The world is alive and full: a building site and a city.
- Nobody inside walls, nobody on wall tops without scaffolding, nothing held by nothing, nothing hanging over a person.
- Old code is never deleted; fixes go behind switches. No purchases without his approval.
- Final answer to the lead: under 300 words: counts by severity, the 10 worst findings, what you could not check.
