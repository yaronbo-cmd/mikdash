# Shared systems behind the 241 rows (build 168, static reading)

Companion to `map.json`. Line numbers are on branch `claude/project-thread-8d9o63` (build 168). Everything here is from
reading the code, not from running it; items marked (static) should be confirmed on a device.

Families: stageA = stages 0–15 acts, shiftB = Phase B stations/cards/chambers, yom = forced-day shift, nihulC = management
screens, ulam = games hall, midrash = beit midrash, machane = builders' camp, base = home/shop/collection/missions/profile.

## 1. Routing and the one director
- `src/main.js:979-990` startGame: only `#hatzaga`, `#siyur` (src/deeplink.js), `#avodah…`, `#shift`/`#shift=` (word boundary,
  so `#shift163`/`#shift164` do NOT match) go to the old Phase B (`src/avodah/`). No row in items.json reaches `src/avodah/`.
- Everything else boots `createGame` (`src/game/index.js`), which reads the hash once at load: `workFlag` (h109/director.js:61,
  plain `#<workId>` or `#work=`), `#only=` (index.js:181), `#stage=N` (index.js:188–316), Phase B `#b15N=/#b164=/#test/#shift/#yom164=`
  (index.js:324–407). Each flag wipes the save (fresh page) and builds a stage pack (`hNNMake`, index.js:3407–4813).
- ulam, midrash, machane, base and nihul modules are mounted after start (main.js:1023–1029) and read the hash themselves,
  some with a fixed setTimeout (nihul 2.2–3.6 s, base 1.5 s). They need the `#stage=1` prefix to get a page at all.
- Collision to know: plan id `sgira` exists in stage 2 and stage 3 plans; `#sgira` resolves to stage 3 (index.js:181 order).
  `#maalot` alone would open the games hall (ulam/index.js:251), hence `#work=maalot` for stage 3.
- `src/game/h109/director.js` (1299 lines) runs EVERY stageA and shiftB/yom row (one director per pack): camera, input
  routing, HUD line/hand/chip, score, perfect screens, end of act, summary. ulam/midrash/machane/base/nihulC do not use it.

## 2. Camera and zoom-out
- World camera = OrbitControls in main.js. `view.twinCam(on)` (main.js:434-439) turns its rotate/pan/ZOOM off while the twin
  follow camera runs. twin.js is ON whenever the window is landscape and >= 640 px wide (twin.js:11, :118, :209) — that
  includes every desktop browser. twin.js has a pinch zoom (twin.js:410+) but no wheel handler; main.js canvas wheel
  (main.js:509) only cancels a fly, index.js:1484 only records "looked". => (static) on desktop, outside an act, the mouse
  wheel does nothing in stageA/shiftB/yom walk mode.
- During an act the director owns the camera: `shot/track/workShot/camStep` (director.js:111-160), the act picks the shot
  (act3d `def.cam`, director X.shot). OrbitControls' polar limit is raised for level views (`X.polarUp`, director.js:913; main.js:441).
- Wheel during an act: `addEventListener('wheel', …, {capture:true, passive:false})` director.js:390 — preventDefault +
  stopImmediatePropagation; each notch moves LOOK.u by WHEEL_STEP 0.12 (h109/look.js:9); past u=1 → overview (`ovEnter`,
  director.js:354). Because it is capture + stopImmediatePropagation on window, any act's own window wheel listener is dead
  during the act: h134/orez.js:194/:363 (mouse-wheel turn of a pebble) never fires except in the overview (static).
- Pinch-out (touch) and right-drag/right-thumb look are handled in `onPtr` (director.js:413, window capture :483). Both are
  skipped when the touch lands on an element matching `.h109-ui` (hudEl, director.js:348). The act3d overlay canvas
  (h139/act3d.js:153, class `h109-ui h139-act`, full screen, pointer-events auto) and the stage-15 screen canvas
  (h138/kit15.js:14, class `h109-ui h138-screen`) match it. => (static) in stages 0–4, 15 and ALL shiftB/yom acts the pinch to
  the overview and the right-mouse/right-thumb look never start; only the wheel (desktop) reaches the overview. Stages 5–14
  (acts that take touches on the world canvas `#c`) do get pinch, right-drag look (`lookCandidate` director.js:172: mouse
  button 2 → look) and the right-half thumb look (via act.wants / h109/grips.js).
- "Back to work": DOM button `↩ חזרה לעבודה` (director.js:554, `ovLeave`), Esc, or wheel/pinch back in; `↩ מבט רגיל` (:558) for
  a partial look; the act waits while the camera is outside the play zone (`zone5`, `UI.wait`).
- Own cameras outside the director: machane/index.js:124 sets `controls.enabled=false` and adds its own wheel (:791) and pinch;
  midrash/bodek/view3d.js:81 and midrash/tsofe/index.js:183 run their own three.js views with their own wheel zoom. ulam,
  base, nihulC have no camera (DOM/2D).

## 3. "Close camera" (near limits) and figure gate
- `view.closeCam(on, key)` keyed hold (main.js:1131 overrides the single-slot version at :473): lowers OrbitControls
  minDistance 35 → 0.5 and camera.near 4 → 1.5 while any key holds. Users: director (`act.close` at beginAct director.js:1003,
  overview :365/:377, key 'h109'), twin.js place views (:434 'p24', :220 'cam28i'), pack films (h157/pack157.js:30, h135/pack.js:23),
  old avodah closeup.js (unkeyed → key 'f24'). act3d acts all return `close: true`.
- Figure gate (h128/figgate.js, director `figGate` :189): hides world figures that cut the act's frame; acts report their own.
- Render scale: `view.workRes` (main.js:446) raises pixel ratio during an act (director.js:1165); quality `Q.level` is chosen once
  from the user agent (main.js:64-65: mobile 'normal', else 'high') and lowered only by the frame-time guard `perf()` (main.js:615).
  No act reads Q; quality is global (shadows, MSAA, AO, pixel ratio).

## 4. Input layers (touch vs mouse)
- act3d (h139/act3d.js:44-197): one transparent full-screen canvas per act; `claim(finger)` decides ownership, pointer capture,
  dp sizes (target 64, snap 48, slider 160); left/right corner controls; mouse = one "finger". Used by stages 0, 1, 2, 3, 4
  (via h144/act4.js), all Phase B kits (h157–h164 → kit160 `stationAct`), h163 together acts, nihul150 flags3d.
- Old act registry (h113/acts.js): `fingers()` two-finger handling over the world canvas, `MOUSE` = `(hover:hover) and
  (pointer:fine)` (h113/acts.js:17); used by stages 5–14. Own MOUSE checks: h131/pour.js:36 (different instruction line),
  h134/orez.js:33. h109/grips.js: grip radii so a right-half touch away from a grip becomes the camera look.
- Stage 15: h138/screen.js 640×360 dp 2D canvas; left mouse = work hand, right held = helper.
- Twin thumbs (twin.js): left stick + right work button in walk mode (landscape only).
- ulam: DOM/canvas 2D per game (`view.js`), no three.js anywhere under src/game/ulam. midrash: DOM, except bodek/tsofe/eifo 3D.

## 5. HUD: chips, instruction line, hint hand
- Top bar `.gm-top` with the score capsule `.gm-sc` (src/game/ui.js); director's streak chip 🔥 is inserted beside it
  (director.js:562, `placeChip` :565, `chipSync` :591; "קצב!" at 3).
- Instruction line `UI.line` (director.js:571 `line(text, ms)`): stage 5–14 acts call `X.line`; act3d acts call `A.say` → X.line,
  and ALSO draw their own hint pill on the act canvas (`A.hint`, act3d.js:177).
- Hint hand: director DOM `👆` anchored to a world point (`hand()` director.js:574, hidden after first touch `hintSeen`). act3d
  draws its own canvas hand `A.hand` (act3d.js:149). Used by stages 0–14 and waves 1–3 (h157–h159) + h163; waves 4–8
  (h160, h161, h162, h164 = most shiftB rows and all yom) have NO hand, only the text hint from kit160 `stationAct`.
  Stage 15 (h138) has no hand. ulam/midrash/base/machane have their own DOM tutorials, not the director hand.

## 6. Feedback / juice
- `createJuice18` (src/game/juice.js:55): `J.hit` (+N float that flies to the score capsule, flash, perfect gold vignette),
  `J.result` (stars pop), `J.big` (course/stage banner). Reached through director `hit()` (:598) → only director families.
- Per-step "מושלם!" (rule 64): director `quick()` (:850-903) — gold flash on the mesh, climbing ting, the word, 15 ms buzz.
  Called by act3d `A.drain` on every gold grade (act3d.js:75) → stages 0–4 and all Phase B; called directly by stages 5–10
  (h130/h128/h129/h131/h132/h133). Stages 11–15 (h134–h138) never call X.quick: gold there gives the juice vignette only,
  no per-step word (static, by grep).
- Exact-stop moment `X.perfect(text, at)` (director.js:937): stamp + levelUp/fanfare + haptic [20,40,30] + spark fountain + shake.
  Phase B uses it at the end of a perfect act (h157/kit157.js:77 finishAct).
- Full-screen perfect / dopamine screen `perfectScreen` (director.js:614): at endAct when stars>=3, not lost, perfect flag or
  q>=0.999 (:1022-1024). All stageA/shiftB/yom acts; the word is the act's own only where the pack sets `wordScreen`
  (stage 9, 15) or the act passes `res.word` (Phase B: finishAct). Phase B packs also use it for rank rites and shift end.
- World fx: `X.sparks` / `X.dust` / `X.shake` → stages.js sparkBurst/dustBurst/twinShake (director.js:930-931). Damage words
  `X.loss` (red-free "−20/−40" pop, crack sound, haptic [30,40,60], director.js:959). Phase B waves 4+ (h160–h164) use no dust and
  no shake; their damage goes through act3d `A.damage` only.
- Sound: `createAudio` (src/game/audio.js:66), via `X.play` / `A.snd`; per-stage voice files (h128/sound128, h129/sound129,
  h162/voice162, ulam/shir/audio.js). Vibration: `haptic` (src/game/index.js:627, respects settings.haptics); ulam/midrash/machane
  call navigator.vibrate through their own `buzz`/`haptic` helpers (ulam/base.js:91, machane/index.js:29).

## 7. Scoring, stars, end-of-minigame
- One score: `createScore` (src/game/score.js:32): ok 10 / good 20 / gold 40, gold streak 50; damage subtracts (max 80/act).
  Stage 10–14 kits multiply by level (×2, ×4: h133/kit10.js `award/extra`, reused by kit11–kit14).
- Stars: the act's model gives `stars` (act3d rule: 3 = no medium/severe damage and >= 80 %); else `starsOf(q)` (h109/model.js:249: q>=0.9 → 3);
  +50/100/200 bonus by stars (director.js:1026).
- Summary after every act: base141/ui.js:440 `summary()` (three buttons, dinars, seal run, unlock ceremony :408) — passed to
  every director by `dirNew` (index.js:3420). Inside a Phase B shift it is replaced by a one-line strip (h157/pack157.js:146
  `noSum`, director.js:1061); the shift's own summary at its end; h163 has its own (h163/ui163.js).
- ulam: games return only a grade; points/crowns/summary via ulam/base.js:42 → BASE.summary, else ulam/chain.js. midrash:
  `B.summary` through ulam/base.js (midrash/index.js:230). machane: own HUD; credits via base141/api.js. nihulC: no scoring.

## 8. Figures and props
- Meshy figures: src/game/dmuyot/index.js (`loadDmut`, `createDmut` :292, `ambientDmut` :409, `swapDmut` :425), 17 rigged GLBs
  in assets/dmuyot/, inlined base64; off switch `?dmut=0` (gova.js `dmutOn`). Old primitive people were deleted (kit157.js:24).
- Who gets Meshy people: world crowd/actors/crews (actors.js, crews.js, life.js, stages.js); Phase B via `kohenMesh`/`lambMesh`
  (h157/kit157.js:13/:43; the lamb keeps the old primitive body when an act asks `{old:true}` for blemish marks); stage 3
  (act-gvul/ot/hish), stage 2 act-menof (kelim GLB tools), stage 1 hovala (kelim), stage 8 pour3d, stage 13/14 look.js, base look3d.
  Stages 0, 4, 5, 6 (except sea3d), 7, 9, 10, 11, 12, 15 build no figures of their own (they rely on world crews / the hero).
- GLB tools (kelim): dmuyot/kelim.js `kliMesh` :49. Everything else in acts is procedural: Box/Cylinder/Cone/Sphere geometry
  in every stage dir and wave 1–6 kits; low-poly rocks `boulderGeo` (act3d.js:199, icosahedron + seed) in stages 1, 8, 9.
  ulam = 2D procedural art (`art.js`), midrash tsofe vessels procedural (tsofe/vessels.js).

## 9. Gaps that repeat (for the audit)
1. Pinch-out and right-drag look are blocked on the act3d / h138 overlay canvases (stages 0–4, 15, all Phase B) — §2.
2. Desktop: no mouse-wheel zoom in walk mode whenever twin is on (landscape >= 640 px) — §2.
3. Act-level wheel listeners are swallowed by the director's capture handler (h134/orez.js) — §2.
4. Per-step "מושלם!" missing in stages 11–15 — §6.
5. No hint hand in Phase B waves 4–8 (most shiftB rows, all yom) and stage 15 — §5.
6. No dust/shake in Phase B waves 4–8 — §6.
7. Spec docs cited by code are absent from the repo (never committed on any branch): docs/specs/shlav-00, -02, -04, -10, -12,
   -13, -14, -15, shlav-b-he.md, machane-habonim-he.md. Baton files docs/makel/bniya-NNN-he.md are the only written source.
8. Three different end/summary paths (director+base141, ulam chain/BASE.summary, h163 own) and two hint systems (DOM hand vs
   act3d canvas hand/text) — consistency checks must be per family.
