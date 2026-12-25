# Brief 065 — Match moments: one tool that finds the moments that matter in a match, and an exam for brains

| | |
|---|---|
| Game version | **none** (tooling; nothing a player sees). `releases/065.json`: `"bump": "none"` |
| Chat name | FF Build 065 Match Moments |
| Lane | Lab (tooling) |
| Rule set | none |
| Date | 25 Dec 2026 (chat FF Games v4.11.00) |
| Goal | One command turns a match record into a turn-by-turn story and a list of flagged moments, each an address that opens as a playable position; and an exam that plays a brain through saved moments |
| Branch | Any branch your session may push to, started from `brief/065-match-moments` |
| Flags | None to close (F060-5 is related: the exam gives it test positions). Open new ones in `flags/065.md` |
| Waits on | none |
| Order | Can start now. No `board/` file, no brain and no lab workflow changes, so it runs beside 055 and 064-2 |

## Context
Match analysis is done by hand today: each chat writes its own replay scripts, runs long play-outs, and files prose nobody can count. This build makes the counting part a shared, tested tool. The script finds facts; the chat that runs it judges them. The same core is meant to feed later work (match replay, puzzles, playing on from a position, the coaching kit), so its foundations matter more than its number of checks. The Editor approved the scope on 25 Dec. It is a tooling build; what earns it a place beside the game builds is the exam, which the next brain briefs need.

**Reuse first:** `sims/lab/record.js` (Brief 016) already replays a record through `measures.js`; `specialsafety` in `measures.js` already works out who stands in reach of a warm special; `watch.js` has `actionsHash`, `matchRand` and `playOut`. Extend or call these. Don't write second versions.

## Scope
**In:** `sims/moments/` (core, checks, command line, exam, a small public bank), tests, a README, one CLAUDE.md rule, and the clean-up in part 7.
**Out:** any screen (replay, "try again", puzzles); numbers for how exciting a match is; any change to a brain, a rule, the release run or the night checks; a lab job type; automatic verdicts ("blunder", "good move").

## What to build

### 1. The core (`sims/moments/core.js`)
No screen code and no file access, in the module shape `watch.js` uses, so a browser can load it later. It works for both sides, human or bot, in every format and on every rule set the engine still plays.
- **`replay(record)`**: applies the record's actions with their saved dice. If an action is refused, or the result differs from the saved one, it stops and says where. An unfinished match (`result` null) is allowed and labelled.
- **An address** is `{ match, step }`: `match` is the `actionsHash` of the full record, `step` the number of actions already applied (0 = before deployment). Text form `<match>@<step>`. A moment also carries turn, side, units, hexes, check id and check version.
- **`open(record, step)`** returns the engine state at that step, for every step from 0 to the end. This is what a watch-only replay will walk through.
- **`playOn(record, step, { dice, seed, brains })`** continues from there on a separate copy; the record is never changed. `dice: "same"` gives the draws the match itself would give from that step (`matchRand`; a record doesn't save the draw counter, so derive it and check it against the saved dice); `"fresh"` draws from `seed`.
- **Bots plan at the start of a side-turn.** Opening mid-turn makes a brain plan again and play differently, which once swung a hand-made study the wrong way. So `turnStart(record, step)` gives the step where that side-turn began; the exam and deep mode always use it. Playing on from mid-turn is allowed and labelled `midTurn: true`.

### 2. The checks (`sims/moments/checks/`, one file each)
Each exports `id`, `version`, `about` and a function returning moments. Adding one must need no edit to another. Raise a check's `version` whenever its meaning changes. Every threshold is a named number at the top of its file.

| id | Flags |
|---|---|
| `missed_kill` | At any point in a side-turn, one unit that could still act had a legal move and attack (or a warm special) that removes an enemy with a chance of 90% or more, within the Command left, and that enemy was alive when the turn ended. One moment per enemy: the best chance, the unit, the hex. 100% is marked `certain`. Kills needing two attackers are out of version 1 |
| `warm_reach` | A unit (not a flag holder) ends its side's turn in reach of an enemy special that is already warm. Says whether it entered or stayed, which special, and whether that special hit or removed it next turn |
| `wounded_reach` | A unit ends its side's turn where one enemy could remove it next turn on an average roll, and it had a legal move to a hex where none could. Says what then happened |
| `idle` | A unit that is not the holder does nothing for 3 or more of its side's turns in a row while at least 3 Command went unused in each |
| `luck` | A kill with a chance of 10% or less that landed, or of 90% or more that failed. Also, per side, damage dealt minus the damage expected |
| `lone_holder` | A side's last unit holds its flag, ends the turn unbraced with the Command and Stamina to brace, and an enemy can attack it next turn; or it leaves the flag |

Chances come from the engine, by trying every roll on a copy, never from a second damage formula.

### 3. The report (`node sims/moments/report.js <record.json>`)
Prints, in this order: the replay check; squads, brains, versions; the story (each side-turn: actions, damage, removals, HP left, Command left); the moments by turn, each with its address; counts per side (damage and removals by unit type, specials warmed, fired and lapsed, braces, unused Command, luck).
- `--json <file>`: the same as data, stamped with game version, rule set, brains and every check's version.
- `--note "<text>"`: what the player was trying; printed at the top and stored.
- `--compact <file>`: a small private copy of the record. Leaves out `started`, `uiTrail` and `botMoves`; replaces the rule set and brains with their ids when they equal the shipped ones exactly, and keeps them whole when they don't. It must replay to the same `actionsHash` and result.
- `--deep <turns>` (e.g. `5S,7S`): from the start of each side-turn named, plays the match on N times (default 40, fresh dice, the record's brain on both sides, all cores) and prints wins, losses and draws, with the line "bots on both sides: read the direction, not the odds".
- **Folder mode:** a folder in place of a file gives one row per match and totals per check, split by human and bot, brain and format. The same match twice (same `actionsHash`) counts once. Moments from different check versions are never added together: it says so and recomputes from the records.

**Speed:** the report without `--deep` takes 60 seconds or less on the longest 13v13 record in the tests, on two cores. A plain scan of every attack at each turn's start took about 6 seconds on one 13v13 match; `missed_kill` looks at every step, so skip what can't have changed and work out exact chances only when the highest roll would remove the target.

### 4. The exam (`node sims/moments/exam.js --bank <folder> --brain <spec>`)
- A bank item is a compact record, a step, a check id and the units involved.
- The brain plays the whole side-turn from `turnStart`, on 5 fixed dice seeds. An item is **passed** when the same check raises no moment for the same enemy or unit, **failed** when it does, and **not reached** when the situation never comes up (counted apart, never as a pass).
- `--brain` takes `watch.js` specs (`brain17`, `brain17:model.unit=9`). `--against <spec>` adds a second column and lists every item that changed.
- It reports and never gates: a flagged moment isn't always a mistake. Print that line under the table.
- **Public bank** (`sims/moments/bank/`): 40 items from computer-only matches on the newest rule set, at least 12 `missed_kill` marked `certain`, all four formats, no more than 2 items from one match. A script (`bank.js`) builds it from seeds, so it can be rebuilt. Read each `certain` item once by hand; drop any that is a sensible choice, and say so in the Report.

### 5. Privacy
Human match records are private. **None is ever committed, in full or in part: no moves, no seed, no position.** The tools take any path, so private records are read from wherever the chat keeps them. No tool writes into the repository unless given a path there. Add to CLAUDE.md, under Rules for the code: "Human match records are private. Never commit one, its seed or a position from it, and never say that a finding came from one: describe the fault with a made-up position or one from a computer-only match."

### 6. README (`sims/moments/README.md`)
How to run each command, how to add a check, what each check can't see, and how the later uses would plug in (a replay walks `open`; a puzzle is an address plus `playOn`). One screen.

### 7. Clean-up that goes with the rule
Remove `data/human_matches.csv` and `data/human_records/` (it holds only a README asking for records to be committed), and correct the lines that point to them in `results/README.md` and `sims/lab/record.js`. A private copy of the csv is kept outside the repository. `data/match3_log.txt` stays: `test_replay.js` uses it as the oldest replay baseline, and it is the one exception to part 5. Leave history alone.

## Rules it touches
None changed. The checks read Command and Stamina costs, Marks, Evade, Vault, the fort rule and specials through the engine only.

## Bot minimum
n/a: no brain changes.

## Primer
None: nothing a player must learn changes.

## Must not change
- Every preset and brain plays and replays identically; no file in the game key changes.
- `record.js` gives the same row for the same record as before.

## Checks before opening the pull request
- Every check in `README.md` passes.
- New tests with `// @test` lines, on computer-only matches, kept to about a minute in `quick`:
  - `open` at every step of one match per format equals the state reached by playing it; stepping back equals stepping forward.
  - `playOn` with the same dice, from every side-turn start of a computer-only match, gives the original match again.
  - `playOn` and the exam leave the record unchanged.
  - Each check: one hand-built position where it must fire and one near miss where it must stay silent.
  - A `certain` missed kill really removes its target on all 11 rolls.
  - A compact copy replays to the same hash and result, with a shipped rule set and with a changed one.
  - A record with one action altered is refused, with the step named.
  - No file in the pull request holds a match with a human side (checks the bank and fixtures).

## The Editor's hands-on check
Nothing to play. The design chat runs the report and the exam on its private records before the merge and says whether they find what was found by hand. Put that first under "Before you merge:".

## Report back
- Time and number of moments per check on one match per format, and how many of 20 random moments per check looked worth a person's time (your reading).
- The exam on the public bank: Brain 17 against Brain 17 with `model.unit` 9 and 12, as a demonstration, not a recommendation.
- Any check whose definition here turned out wrong or too noisy: raise an `ASK`, don't redefine it quietly.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):**
- **Bot minimum (met / not met, with numbers):**
- **Primer (lessons added or changed, or none):**
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):**
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
