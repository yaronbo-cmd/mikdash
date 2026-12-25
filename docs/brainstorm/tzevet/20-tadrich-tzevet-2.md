# Team brief 2 (24.12.2026 evening): motions, leftovers, Meshy

Order of the game's owner: (1) someone must check the MOTIONS of every figure; (2) someone must check that NO cylinders / balls / boxes / grey stand-ins are left; (3) a Meshy agent makes a walking donkey and camel now, and goes over everything else worth making with Meshy before the paid month ends, so that it is not wasted. The three work as one team.

The game: a Hebrew 3D children's game about building and serving in the Second Temple. Repo /home/user/mikdash, code src/game. READ FIRST: 00-tadrich-tzevet.md here (map of the game). Findings of the first team: 01–12 here; the merged list 05-reshima-meuchedet.md. Most of it is ALREADY FIXED today (src/game/olam/tnu-*.js, commits of 24.12, `git log --oneline -60`). Report only what is wrong in TODAY's code and pictures.

## Rules
- Report only. Do NOT change src/, assets/, dist/, do not build, commit or push. The lead fixes at the same time in the same tree.
- Pictures from the last hours (use them first): /tmp/P5/<lane>-<name>/*.jpg (newest wins: `ls -t /tmp/P5/*/*.jpg`). `-0`, `-s3`, `-alt`, `-wide` = the same station at different moments. /tmp/P5/D-9, E-9, W-* = views of the world.
- A robot of your own only through the lock: `flock /tmp/robot.lock <command>`; helpers /tmp/kohen.sh, /tmp/batch4.sh, /tmp/world.sh (read them), output under /tmp/TZ2/<your number>/. The lead's two robots run beside it, so never more than one of yours. The picture lags on a robot (1–3 frames a second): a slow frame rate is not a finding. If a page hangs on "טוען…", the lead rebuilt: run again. Stop only processes you started, by pid.
- An animation is judged from a SEQUENCE (6–10 frames about 0.4 s apart) or from the code, never from one picture.
- docs/hidden: never use the owner's name, email or other personal details in anything typed into an outside site; only game material.
- Write your file as you go (every 15 minutes at least), so nothing is lost.

## The shared board: /mnt/project-files/mikdash/tzevet2/luach.md
Append only (`cat >> file`), one line each: `[agent number] time UTC · what`. Read it when you start, every 20 minutes and before you finish. Agents 1 and 2 write there every need that only Meshy can fill, as `NEED: item · why · where in code · how many versions`. Agent 3 reads these, answers `TAKEN / HAVE IT ALREADY (file) / BETTER IN CODE`, and asks questions. If two of you found the same thing, the lower number keeps it.

## Output
Agent 1: docs/brainstorm/tzevet/21-tnuot.md · Agent 2: 22-glilim.md · Agent 3: 23-meshy.md. Table: id · severity (S0 absurd, S1 wrong, S2 odd) · where the player sees it · what is seen (picture path or frames) · file:line · the fix, concrete. End with "checked and fine", "not checked and why". Honest coverage counts more than length.
