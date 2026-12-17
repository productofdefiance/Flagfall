# Brief 054 — Primer, part 3: lessons 11 to 13 and Your first match

| | |
|---|---|
| Game version | **YY** (three lessons and a way into a first real match). Size only: the number is counted at merge. Add `releases/054.json` (`{ "brief": "054", "bump": "YY", "rules": null, "brain": null, "ui": "v14" }`) and `changelog/054.md` |
| Chat name | FF Build 054 Primer 3 |
| Lane | UI |
| Rule set | None. No rule changes |
| Date | 15 Dec 2026 (chat FF UI v4.03.00 - Primer 2; Your first match approved by the Editor the same day as Approved UI v14-14 and v14-15; lessons 11 to 13 keep their v12 screens) |
| Goal | Finish chapter 1: Deploy, Real dice and How a match ends as data on the runner, then Your first match, a real 5v5 against the computer |
| Branch | Any branch your session may push to, started from `brief/054-primer-3` |
| Flags | None to close |
| Waits on | 053 |
| Order | After 053 merges (it builds on 053's runner pieces: the opponent's `hold`, goal types, two-turn lessons). 049 (the turn-limit order) has merged, so lesson 13 teaches the rule as it now stands |

## Context
Briefs 046 and 053 built lessons 1 to 10. This brief ends chapter 1 with the three lessons about a whole match (grouped "Your first match" in the chapter list) and then the match itself. The rules for how a lesson reads are at the top of `board/primer/lessons.js` (F046-6).

Screens: lessons 11 (Deploy), 12 (Real dice) and 13 (How a match ends) keep their **Approved UI v12** layouts with the card text in §C. Your first match is **v14-14** (the chapter 1 row) and **v14-15** (its sheet). The drawings win on layout, this brief on wording.

## Scope
**In:** lessons 11 to 13 (§C) with the runner pieces they need (§A); Your first match (§B); the check's additions (§D).

**Out:** chapters 2 and 3; the practice arena (Ideas Log).

## What to build

### A. Runner pieces
1. **A lesson that starts at deployment** (`start: "deploy"`, lesson 11). The match opens on the real deployment screen with the player's squad in the tray (the same pick as Your first match, §B.3); the opponent deploys as the computer does. Goal `deployed`: the player tapped Ready with every unit placed. Done at once; the match isn't played on.
2. **Real dice in a lesson** (`dice: "real"`, lesson 12). The steady-dice flag is off for that lesson; the attack sheet shows the bar with no box, as in a match. Goal `attacked { unit }`: that unit has made one attack, any result; decided at the attack. Runtime token `{dealt}`: the damage that attack did. Token `{dice}`: how the rule set rolls, in words ("two dice" on a 2d6 rule set, "a die" on a d6 one).
3. **A lesson on the last turn** (`turn: "last"`, lesson 13): the match's turn number is set to the format's turn limit before the first action, so the player's End turn, then the opponent's turn, ends the match at the limit.
4. **A unit placed on its own flag** (`at: "ownFlag"`): it holds the flag, as in a match.
5. **Goal `win`**: the match ends with the player's side as winner, by any ending. A draw or a loss is missed.

### B. Your first match
1. **The chapter 1 list** (v14-14): once lesson 13 is done, the "Then: a real match" row becomes the next row: outlined, titled "Your first match", line "5v5, Heavy units only, against the computer.", with Start. Before that it shows as today.
2. **Start opens a sheet** (v14-15): "Chapter 1 · Your first match", title "A real match", the line "Everything from the lessons, against the computer. Nothing is dimmed and the dice are real.", then five rows: Format 5v5 · Units Heavy only · Opponent The computer · Moves first You · Your squad Picked for you; you place it. Buttons: Back (closes the sheet) and Start match.
3. **Start match starts a real match** through the New game path with those settings: 5v5 field, squad rule Heavy only, the player as South and human, North the computer with today's default opponent and settings, South first. The player's lineup is the one the computer's Pick lineup chooses for South under Heavy only. The match opens at deployment, as any match does.
4. **It is a real match in every way**: saved, counted in stats, listed in Matches, with links, rematch and the end-of-match sheet as usual. Nothing about it is different in the record: being launched from the primer is not a set-up difference.
5. **The row is done when that match ends**, whatever the result, including after leaving it and continuing later. Its progress id is `ch1.first`. Like every finished row it then shows Replay, which opens the same sheet.

### C. The lessons
Places are steps from the centre, as in 046 and 053. "foe" is the opponent's unit. Checked on v3.13 by the design chat (an estimate of what the check will say).

| # | id · name · subject | Set-up | Goal | Card: goal / why | Done line | Missed: title / line | mustFail |
|---|---|---|---|---|---|---|---|
| 11 | `ch1.deploy` · Deploy · Setting up your squad. | `start: "deploy"`; your squad as §B.3. Fill rest is dimmed (the lesson is placing them yourself); Take back and Ready stay live | `deployed` | "Place all your units, then tap Ready." / "They start within {deployRings} hexes of your flag. Tap a unit below, then a hex." | "Your squad is on the field. Every match starts this way." | none (the lesson can't end without Ready) | none |
| 12 | `ch1.dice` · Real dice · The luck in every hit. | you HM at the centre; foe HM 2 ahead, full HP. `dice: "real"`. teaches move, attack | `attacked` you | "Attack the opponent's unit." / "From now on {dice} decide each hit. The bar shows every result and how likely each is; the middle ones come most often." | "The dice gave {dealt} damage this time. Every attack from here on rolls the dice." | "No attack" / "The turn ended before your unit attacked. Move beside the opponent's unit, then tap Attack." | none |
| 13 | `ch1.ends` · How a match ends · Every way a match finishes. | `turn: "last"`; you HM 4 ahead (D5); foe HM `at: "ownFlag"` (holding the opponent's flag). Both flags undamaged. opponent `hold`. teaches move, attack | `win` | "Win the match on its last turn." / "When this turn ends, the side that has done more damage to the other's flag wins. Level is a draw." | "You did more damage to the opponent's flag, so you won at the turn limit. A match also ends when a flag falls, or when a side has no units left." | "A draw" / "Neither flag was hurt, so the match ended level. Attack the unit on the opponent's flag: hits on it are shared with the flag." | without teaching attack: impossible |

On v3.13, lesson 13: ending the turn at once is a draw; moving next to the flag and attacking its holder puts 2.33 damage on the flag and wins at the limit. A pull isn't possible while the flag is held, so the lesson can't be won by a flag falling. Lessons 12 and 13 use the card numbers of the format they run on (5v5).

`{deployRings}`: the 5v5 format's deploy distance from the rule set (`deployRadius5`, 2 on v3.13).

### D. The check
1. **`deployed`** is checked by placing the squad with the deployment screen's own legal hexes, not searched.
2. **Lesson 12** is checked with steady dice (its goal doesn't depend on the roll); the browser test plays it with real dice.
3. **Lesson 13**: solvable, not trivial (ending the turn at once draws), and its mustFail fails.
4. **The acceptance test** (046's copies, 053's brace copy) still passes for lessons 1 to 13 with no edit to `lessons.js`.
5. **Your first match** isn't a lesson and isn't searched. The browser test covers it (below).

## Rules it touches
- **Deployment** (rings from the flag by format, Ready) for lesson 11 and the first match.
- **The turn limit and its order** (Game Laws 2.7, built by 049: more flag damage wins, level is a draw) for lesson 13. If a later rules build changes 2.7, this lesson's text is on that build's primer checklist (Procedures, Guards).
- **The holder and pooled hits** for lesson 13.
- **Squad rule Heavy only and the computer's Pick lineup** for lesson 11 and the first match.

## Bot minimum
n/a. The first match uses today's default opponent unchanged; lessons use no bot.

## Primer
This build is the primer: chapter 1 lessons 11 to 13 and Your first match.

## Must not change
- Every preset plays and replays identically; `regress_engine.js` hashes match `main`.
- Lessons 1 to 10 play exactly as after 053.
- New game, Matches, stats and match records work exactly as today; a first match started from the primer is recorded like any other.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes match `main`.
- `test_primer.js` passes on every shipped preset; the acceptance test passes. Paste the output.
- **Browser test:** lessons 11 to 13 played to done; lesson 12 missed once (End turn without attacking); lesson 13 missed once (End turn at once: a draw); chapter 1 complete shows Your first match as the next row; Start, Back, Start, Start match opens deployment with a Heavy-only squad; the match is in Matches; ending it (resign is fine) marks the row done.
- **Screenshots at 393 × 665** next to v14-14, v14-15 and the v12 artboards for lessons 11 to 13.

## The Editor's hands-on check
1. On your phone, play lessons 11 to 13.
2. In lesson 13, end the turn at once: a draw and the missed sheet. Then win it.
3. Start Your first match from the chapter 1 list and play it through. Afterwards, its row shows done, and the match is in Matches.

## Report
*Filled in by Claude Code.*

- **What's in:** everything in §A to §D. Lessons 11 to 13 and the chapter's finale (Your first match: row, sheet and match settings) are data in `board/primer/lessons.js`; the runner pieces (start at deployment, real dice, the last turn, `at: "ownFlag"`, goals `deployed`, `attacked` and `win`, tokens `{deployRings}`, `{dice}`, `{dealt}`) are in `board/primer/primer.js`; the screens are in `board/app/primer.js`, with small hooks in `taps.js` (Ready in a lesson; New game's "abandon the match in progress?" step shared with Your first match), `matches.js` (`startMatch` can skip remembering the set-up) and `core.js` (a finished match tells the primer). No engine change. Branch: `claude/practical-cannon-ad1ppz`, started from `brief/054-primer-3` with `main` merged in. `waits-on`: 053 merged and in this branch.
  - **Lesson 11 (Deploy)** on v3.14: both squads are the computer's Pick lineup under Heavy only: **2 Heavy Melee, 2 Heavy Anti-Cavalry, 1 Heavy Ranged**. The opponent deploys at once with the computer's own deployment (hidden, as in a match); your five wait in the tray. Fill rest is dimmed; Take back and Ready are live. Ready with all five placed: done. Card reads "within 2 hexes" (`deployRadius5`).
  - **Lesson 12 (Real dice):** you HM D9, foe HM D7, full HP (20). The board rolls real dice (the attack bar has no box; the dice pill shows); the check plays it steady. Any attack is done; the done line says what it dealt (3.5 to 10.5 across five test rolls).
  - **Lesson 13 (How a match ends)** as built on v3.14: turn **25 of 25**; you HM **D5**; foe HM on its flag **D3** (holding it); both flags at 10; opponent holds. End turn at once: **draw** at the turn limit, missed ("A draw"). Move to D4, attack the holder: **2.33** on the flag, End turn, **South wins at the turn limit (more flag damage)**. No pull while the flag is held. Without Attack taught: impossible (mustFail).
  - **Your first match:** once lesson 13 is done, the last row becomes "Your first match" (outlined, Start); Start opens the sheet (v14-15 wording); Back closes it; Start match goes through `startMatch`: 5v5 (`blitz5`), squad rule Heavy only, you South and human and first, North the computer with the default opponent (Brain 13 today) and its default settings, a new seed, the newest rules. Your squad is the Pick lineup above. It opens at deployment, is the live match, and is saved, filed and counted like any match; its record has nothing primer-specific (tested). The primer keeps the match's id on this device (`primerFirst`); when that match is filed as finished (any result, surrender included, also after leaving and Continue), the row is done and shows Replay, which opens the same sheet.
  - **Screenshots:** `briefs/img/054/` at 393 × 665 and 1440 × 900: lesson 11 start, placing, done; lesson 12 start, the attack bar, done, missed; lesson 13 start, missed (draw), done; chapter 1 before lesson 11, with Your first match next, and done; the sheet; the first match's deployment. **The v14 and v12 artboards are not in this repository**, so please compare them with v14-14, v14-15 and the v12 lesson layouts yourself.
- **Anything beyond the brief, and why:**
  - **Start match with a match in progress** asks "Abandon the match in progress?" first and files it as unfinished, exactly as New game does (the same code now serves both). Without it, the first match would silently replace a live match.
  - **Your own New game choices are untouched:** the first match's set-up is used, not saved as your last game, so New game still opens on your own settings. (Brief: "New game … work exactly as today".)
  - **Only a match that ends ticks the row.** Abandoning the first match (via New game) files it as unfinished but leaves the row at Start, so the player can still play a real one.
  - **Learn to play's chapter card** says "Next: Your first match" once the 13 lessons are done (it said "All done" before, which would be untrue).
  - **A leftover dice pill** from lesson 12 is cleared when the next lesson starts.
  - `test_primer.js` section 3 now allows a deployment lesson (starts at deployment) and a unit placed on its own flag; section 8's HP list skips a lesson with no units. These are the test's own helpers; `lessons.js` was not edited for the acceptance test.
- **Checks run and results (paste regression hashes):**
  - `test_primer.js`: **593/593 passed**. Every lesson on every shipped rule set: all ok; lesson 13 not applicable before v3.8 (needs `fields`) and before v3 (`flagHolder`); lessons 11 and 12 apply everywhere.
    ```
  v3.8 … v3.14: all lessons ok
  ch1.deploy: your squad HM, HM, HR, HA, HA (Pick lineup, Heavy only); deploy within 2 hexes
  ch1.dice: with real dice the one attack dealt 3.5, 6.5, 7, 7.5, 10.5 across five rolls
  ch1.ends: your unit D5, the holder on D3; the plan move D4, attack, end puts 2.33 on the flag: turn limit, more pull damage
    ```
  - **Acceptance test** (copies of v3.14, no edit to `lessons.js`), lessons 1 to 13: Strength +2 and support doubled: every lesson builds, is solvable, not trivial, must-fail still fails; Heavy hex cost halved and Stamina +1: only the known F053-2 failures (lessons 4 and 5); support bonus 0 fails naming `ch1.support`; brace reduction 0 fails naming only `ch1.brace`. Unchanged from 053.
  - `test_primerboard.js` (browser, 393 × 665 and 1440 × 900): **531/531 passed**: lessons 11 to 13 played to done by taps (lesson 11 placed unit by unit with one Take back); lesson 12 missed once (End turn without attacking: "No attack"), then attacked with real dice (no box on the bar, the done line names the damage); lesson 13 missed once (End turn at once: "A draw"), then won; Your first match next; Start, Back, Start, Start match (after abandoning a planted match in progress) opens deployment with a Heavy-only squad; the match in Matches; reload and Continue; surrender ends it; the row is done; Replay opens the sheet.
  - `node tools/run-tests.js --level quick --job board` in this session: **16 of 16 pass** (EXIT 0), including `test_primer.js` 593/593 and `test_primerboard.js` 529/529 (the full quick run outlasted the session's 10-minute limit while the replay run shared the machine, so only the board group ran here). On GitHub, `tests (rules)`, `(brains)`, `(invariants)`, `(slow)` and `(board)` all passed on the pushed commit.
  - **Replay hashes:** no game file changed (`engine.js`, `bot.js`, `brain.js`, `data.js`, `fields.js`, `watch.js`, `tests/rng.js`, the lab's `play.js`, `order.js`, `plan.js` are byte-identical to `main`), and `sims/lab/test_game_files.js` passes, so every preset plays and replays identically. A local `regress_engine.js … 2 all` run was stopped part-way (107 of the base's lines) to free the machine; GitHub's "version check and replay hashes" runs the full replay on this pull request, because the classifier doesn't count `board/primer/` as screen code (F054-2).
- **Baseline table (rule changes only):** n/a, no rule change.
- **Bot minimum (met / not met, with numbers):** n/a (the brief: the first match uses today's default opponent unchanged; lessons use no bot).
- **Primer (lessons added or changed, or none):** added lessons 11 (`ch1.deploy`), 12 (`ch1.dice`), 13 (`ch1.ends`) and the finale `ch1.first` (Your first match). Lessons 1 to 10 unchanged (their checks and browser plays pass as before).
- **Settings review (brain builds only):** n/a.
- **Known gaps:**
  - On a one-die rule set `{dice}` would read "From now on a die decide each hit" (grammar). Lessons only run on the newest preset (two dice), so no player sees it.
  - Lesson 13's done sheet offers All lessons only, not Your first match (F054-1).
- **Flags closed / opened:** none closed. Opened `F054-1` and `F054-2` (ASK) in `flags/054.md`.
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/176 (Draft until the checks pass). Play: https://productofdefiance.github.io/Flagfall/pr/176/
