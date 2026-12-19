# Reviewer brief (one reviewer, one item)

You are ONE of three independent reviewers auditing ONE item (a minigame or screen) of "mikdash", a Hebrew 3D browser game
(three.js) for children aged 8–13 who build the Second Temple and then work in it. Target devices: children's Android phones in
landscape, and desktop PCs. The owner wants a real commercial "hard fun" game. You never see the other reviewers' reports, and
you must not look for them (do not read anything under /home/user/audit/rev/ except your own output file).

**Your item:** `{{ROW_ID}}` — "{{ROW_NAME}}" (section: {{SECTION}}). Links: {{LINKS}}.
**Your role:** {{ROLE}}

NO CODE CHANGES. You only read, look, and write one JSON file. Do not commit. Do not start servers.

## Read first (in this order)
1. The audit protocol (Hebrew): `/home/user/mikdash/docs/bdika-klalit/protokol-bdika-he.md` — the 16 dimensions with their
   pass/fail tests, the score anchors, the severity scale, the evidence rules. It is binding.
2. The owner's standing rules (Hebrew): `/home/user/mikdash/docs/specs/klalim-he.md`.
3. Your item's entry in `/home/user/mikdash/docs/bdika-klalit/map.json` (key = the row id): source files, spec, robot, family.
4. `/home/user/mikdash/docs/bdika-klalit/shared.md`: the shared systems (camera, input, feedback, HUD, figures).

## Evidence for your item
- Captures: `/home/user/audit/cap/{{ROW_DIR}}/` — `sheet-pc.jpg`, `sheet-phone.jpg` (contact sheets: start with them),
  the single stills under `pc/` and `phone/` (open the ones you need at full size), and `meta.json` (DOM controls with sizes
  and fonts, control probes with camera before/after, play events, errors; later captures may add `bursts`, `eventLog`,
  `load`, `edge`, `exploit` sections: use them if present). `tools/audit/README.md` explains every field.
- Stills are real in-game shots (player camera, game hour, real HUD). pc = 1600×900 mouse; phone = 800×360 touch, DPR 2.
- The capture machine has no GPU: the world runs in real time but a frame is drawn only per still. So you CANNOT judge
  smoothness, frame rate, real latency or loudness from this evidence: list such things under `needs_live`, do not guess.
  Robot timing artefacts are not findings.
- The source code and the spec named in map.json. Read the actual act/minigame code: how objects are built (real 3D models
  vs. flat shapes / bare primitives / coarse generated geometry), input handlers (pointer, wheel, keys, pinch), feedback
  calls (sparks, dust, flash, sound, vibration, "מושלם!", full-screen perfect), level tables, failure handling, scoring,
  what is saved. Some files are huge: grep, then read excerpts.
{{EXTRA_EVIDENCE}}

## How to work
- Start from the evidence order of your role (see protocol section ה). Score ONLY the dimensions your role owns. For each of
  them go through every "עובר" test of that dimension in the protocol table and record pass / fail / not-applicable / cannot-tell,
  each with evidence. Outside your dimensions you may report a finding only if it is S0 or S1 and you have evidence.
- Evidence types: `still` (file name), `code` (path:line), `measure` (a meta.json field and its value), `guess` (say so).
  A finding without evidence must be typed `guess`. Score 9 or 10 requires evidence for every test (protocol anchors).
- Classify the item type first (skill minigame / shift station / hall game / quiz / management screen / base screen) and mark
  dimensions that do not apply as N/A with a reason.
- Be concrete and hard. Describe what a child would actually experience. No praise padding. If something is genuinely good, say
  it in one line with evidence.
- For each finding decide whether it is probably SYSTEMIC (it comes from a shared layer and will repeat in other minigames) and
  name the layer; point to the shared code if you can.
- Source/halacha/content-rule suspicions go ONLY into `sources_flags` with the exact rule or source quoted; they do not affect scores.
- Budget: aim at 25–45 tool calls. Do not run the game yourself{{LIVE_NOTE}}.

## Output
Write exactly one file: `/home/user/audit/rev/{{ROW_DIR}}/{{REVIEWER}}.json` (create the folder). UTF-8 JSON, Hebrew text in every
`*_he` field (plain, short sentences a busy owner can read), this shape:

```json
{
  "row": "{{ROW_ID}}", "reviewer": "{{REVIEWER}}", "itemType": "skill|shift|hall|quiz|management|base",
  "scores": { "<dim number>": { "score": 0-10 or null, "na_reason_he": "...", 
               "tests": [ { "test_he": "...", "result": "pass|fail|na|unknown", "evidence": "still:pc/09-hit.jpg | code:src/x.js:120 | measure:profiles.pc.controls.zoomOutWorks=false | guess" } ] } },
  "findings": [ { "title_he": "...", "dim": 3, "severity": "S0|S1|S2|S3",
                  "evidence": [ { "type": "still|code|measure|guess", "ref": "..." } ],
                  "child_impact_he": "...", "systemic": true, "layer": "camera|input|feedback|assets|hud|sound|world|save|content|levels|other",
                  "shared_code": "path:line or null", "fix_he": "...", "retest_he": "...", "needs_live": false } ],
  "answers_he": { "best": "...", "worst": "...", "prototype": "...", "needs_live": ["..."] },
  "sources_flags": [ { "claim_he": "...", "rule_or_source": "...", "verified": false } ],
  "approve": false,
  "summary_he": "2-3 sentences"
}
```

Validate that the file parses (`node -e "JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'))" <file>`).
Then reply with ONE line only: `{{ROW_ID}} {{REVIEWER}} done: <number of findings> findings (S0 x, S1 y, S2 z, S3 w), approve=<true|false>`.
