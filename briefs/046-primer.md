# Brief 046 — The learn-to-play primer: the lesson runner and lessons 1 to 3

| | |
|---|---|
| Game version | **YY** (a new mode on screen, one small engine flag). Size only: the number is counted at merge. Add `releases/046.json` (`{ "brief": "046", "bump": "YY", "rules": null, "brain": null, "ui": "v12" }`) and `changelog/046.md` |
| Chat name | FF Build 046 Primer |
| Lane | UI |
| Rule set | None. No rule changes. Steady dice is a match flag that lessons switch on; a match without it plays and replays exactly as today |
| Date | 13 Dec 2026 (chat FF UI v4.01.01 - Primer; screens approved by the Editor the same day as Approved UI v12; Home order changed by him the same day: Learn to play under New game) |
| Goal | The primer's foundation, built once: lessons written as data, goals checked against the match, every number read from the rule set, and a check that fails the build when a rule change breaks a lesson. Ships with chapter 1's first three lessons: Move, Attack, Support |
| Branch | Any branch your session may push to, started from `brief/046-primer` |
| Flags | None to close. Open new ones in `flags/046.md` |
| Waits on | none |
| Order | Can start now, alongside 043 (tuning in `data.js`). If 043 merges first, merge `main` in before opening the pull request |

## Context
A new player has no way in today: the game opens on a real match against the bot. The Editor wants a learn-to-play primer (1 Dec, shaped 12–13 Dec): a super-basic walkthrough for an absolute beginner, built as a special state of the real game so that it follows every rule change without being rebuilt. "This is foundational. I want to build it once and have it be built." So this brief builds the machinery properly and only three lessons on top of it. Later briefs add lessons as data, plus the few engine pieces they need (for example, a dummy that attacks, for the Brace lesson).

The approved screens are **Approved UI v12** (18 artboards, `v12-01` to `v12-18`). Build what they show. Where this text and a drawing disagree, the drawing wins on layout and wording; numbers on the drawings are examples from rule set v3.12 and always come from the rule set at run time.

The full primer, for orientation (only lessons 1–3 are in this build):
- **Chapter 1, The rules** (a set path, 13 lessons, in this order): Move, Attack, Support, Stamina, Command, Brace, Block the way, Special attacks, Take the flag, Hold the flag, Deploy, Real dice, How a match ends. Then "Your first match": a real 5v5, Heavy only.
- **Chapter 2, Unit types**: Read a unit, then four short paths in any order (Light, Ranged, Mounted, Match rules).
- **Chapter 3, The units**: a library, one card per class.

## Scope
**In:**
- The lesson runner, lessons as data, objective goals, steady dice, dimmed untaught actions, the lesson card, the missed-goal and lesson-done sheets.
- Home's Learn to play card, the Learn to play screen and the chapter 1 list, all built from the lesson data. Progress kept on the device.
- Lessons 1 (Move), 2 (Attack) and 3 (Support).
- The every-lesson check in the automatic checks, and the acceptance test below.

**Out (later briefs):**
- Lessons 4–13, chapters 2 and 3, and Your first match. The screens for these exist in v12; they appear on their own once their lessons are in the data.
- A dummy that acts on its own turn (needed for Brace).
- The shared ability text file. Lessons 1–3 don't describe abilities, so it moves to the brief that first needs it (lesson 8, Special attacks).
- The practice arena, the set-up builder, and saved or exported positions. These are ideas in the Ideas Log, not designs.

## What to build

### A. Lessons are data
1. **One data file**, `board/primer/lessons.js`, lists every lesson in order. No lesson-specific code anywhere else. Each lesson has:
   - `id`: a stable string such as `ch1.move`. Progress is keyed by id, never by position, so reordering lessons keeps a player's progress.
   - `chapter`, `name` (the row title) and `subject` (the row's grey line, a subject and not the goal).
   - `teaches`: the actions that are live in this lesson. Everything else in the action panel is dimmed (§C.3).
   - `setup`: the field, and the units by class and place (§B).
   - `goal`: one entry from the objective vocabulary (§A.3).
   - `text`: `goal` and `why`, as on the lesson card, with `{tokens}` for any number (§A.4).
   - `done`: the lesson-done sheet's title and line.
   - `missed`: the missed-goal sheet's title and line.
   - `mustFail` (optional): a variant of the set-up in which the goal must be impossible (§D.2).
2. **Chapters and lesson counts come from the data.** "Lesson 2 of 3" in this build becomes "of 13" on its own as lessons are added. A chapter with no lessons doesn't show. Chapter 1's "Your first match" row shows only once lesson 13 exists.
3. **Objective goals, never a number.** A goal is checked against the match state after every action. This build needs:
   - `reach`: a named unit stands on a named hex.
   - `removed`: a named unit has left the field (0 HP).

   Later briefs add more types the same way (for example, flag taken, unit still standing at the end of the dummy's turn). A goal never says "deal 7 damage".
4. **Numbers in lesson text come from the rule set.** The text holds tokens such as `{stamina}`, `{heavyHexCost}`, `{heavyMoveCap}` and `{command}`. They are filled when the lesson loads from the rule set it runs on (the newest preset, as a real match uses). The same goes for unit class names and action names: the text says `{unit:HM}`, and the player sees the name the game uses today. Lessons 1–3 need no number tokens; build and test the filler anyway, because lesson 4 depends on it.

### B. A lesson is a real match
1. **Built with the engine's own new-match path**, as a real match is, on the 5v5 field, with the human side North. The set-up then places the units and sets the dummy's HP before the first action. The lesson starts on a normal turn, not the first turn, so Command is `commandFor(st, team, "command")`, not the first-turn amount.
2. **Units are named by class and by a place relative to an anchor hex** (the field's centre, "ahead" meaning toward the enemy end), never by a hex id that a field change could move.
3. **The dummy** is an ordinary enemy unit, chosen by class. Its HP is computed when the lesson loads, from the same numbers the attack sheet shows: `breakdown(...)` then `applyDie(st, value, normalDie(st), dodge)`. Call this the normal hit. "Exactly one hit" means HP equal to the normal hit, so the attack knocks it out.
4. **Steady dice.** A match flag (for example `opts.steadyDice: true`). With it set, every roll is `normalDie(st)`, and the attack bar shows only the boxed normal result, as drawn in v12-06. Add it at the one place a roll is drawn, so pulls and specials follow too. With the flag absent nothing changes, and every replay hash stays identical. This is the build's only engine change.
5. **The dummy never takes a turn in lessons 1–3.** In a lesson, End turn ends the attempt. If the goal is met by then, the lesson is done; if not, the goal was missed.
6. **The lesson is done as soon as its goal is met**, mid-turn. Show the lesson-done sheet; there's no need to press End turn.
7. **Lessons stay out of the record.** No match record, no stats, no Matches list, no "match in progress" on Home, no links. Leaving a lesson discards it.

### C. Screens (phone 393 × 665 first; desktop as drawn)
1. **Home** (v12-01 with no match in progress, v12-18 with one): a Learn to play card with chapter progress, e.g. "Chapter 1 · 1 of 3", directly under New game, so under Continue match and New game when a match is in progress. Never first (the Editor, 13 Dec). Same look and weight as the other secondary cards (Unit data and rules, Opponent, Matches). The rest of Home is unchanged.
2. **Learn to play** (v12-02, desktop v12-16) lists the chapters that have lessons. **Chapter 1** (v12-03) shows the lessons in order:
   - All rows are the same height, with room for two lines; the body text is pulled in from the right, as drawn.
   - Each row shows its title and subject line, plus a state: done, next (outlined) or locked. Chapter 1 is a set path, so only the next lesson and finished ones can be opened.
   - A finished row has Replay (the icon, as drawn).
3. **In a lesson** (v12-06 to v12-08; desktop v12-17):
   - The lesson card sits at the top of the field on a phone and in the left panel on desktop. It shows "Lesson N of M · Name", then the goal, then the why line. The goal hex is marked "Go here" for `reach`.
   - The field has no tint and looks like a real match.
   - Actions not in `teaches` are dimmed and do nothing when tapped. This is display only: the engine still allows them. Cancel, End unit and End turn are never dimmed.
   - There is a way back to Learn to play, as drawn.
4. **Missed goal** (v12-10): a sheet titled with what went wrong, from `missed`, plus one plain line. It has two buttons: All lessons, and Try again (the main button). There is no hint. Try again rebuilds the lesson from scratch.
5. **Lesson done** (v12-11): a sheet titled from `done` (e.g. "Knocked out"), plus one line. Next: <next lesson> is the main button, with All lessons beside it and Replay (icon and word) under them. After the last built lesson, Next becomes "All lessons".
6. **Progress is kept on this device** (`Store.local("primer")`: ids of finished lessons). It is never sent anywhere and isn't part of any match. Replaying a finished lesson keeps it finished.
7. Words are the game's own: Stamina, Command, the unit names, Attack. No new terms.

### D. The three lessons (text as drawn; numbers from the rule set)
| # | id | Name · subject | Set-up | Goal | Card text |
|---|---|---|---|---|---|
| 1 | `ch1.move` | Move · Getting around the field. | One Heavy Melee. Goal hex 2 hexes ahead (reachable this turn on v3.12). No enemy near | `reach` | "Move your {unit:HM} to the marked hex." / "Tap a hex it can reach, then tap it again to go." |
| 2 | `ch1.attack` | Attack · Striking an enemy beside you. | Heavy Melee next to a Heavy Melee dummy with HP = one normal hit | `removed` (dummy) | "Knock out the dummy: tap Attack." / "A unit at 0 HP leaves the field. Lessons use steady dice: every attack lands its normal result, boxed on the bar." |
| 3 | `ch1.support` | Support · Teaming up on one target. | Heavy Melee next to the dummy, and a friendly Heavy Melee already beside the dummy. Dummy HP = one supported normal hit, which must be more than one unsupported hit | `removed` (dummy) | "Knock out the dummy in one hit." / "Alone, your {unit:HM} can't do it. Each friend beside the target adds to your hit, and one is already there." |

Done and missed lines are as drawn for lesson 2 (v12-11 and v12-10). For the other two, write lines in the same style, one plain sentence each, and list them in the Report.

1. **Lesson 3's must-fail variant:** the same set-up without the friend. The goal must be impossible.
2. **Lessons 1 to 3 teach** Move (lesson 1), and Move and Attack (lessons 2 and 3).

### E. The every-lesson check
1. **`board/tests/test_primer.js`**, in the quick board job. It runs in node, with no browser, on every rule set the game ships (the presets). For each lesson it:
   - builds the set-up and fills the text, then fails on any unfilled `{token}` or unknown class;
   - searches the human side's possible actions within the turn, using the engine's own action functions, with a depth cap of 8 actions and a cap of 20,000 positions;
   - fails if the goal can't be reached ("impossible"), if it is already met with no action ("trivial"), or if a `mustFail` variant can reach it ("must-fail solvable").
2. **Failures name the lesson and the rule set**, e.g. `ch1.support on v3.12: must-fail solvable`. A lesson over the search cap fails as "too big to check": a lesson should be small.
3. **The check only runs on the presets the game offers.** Old presets that no longer play may be skipped, if the test says which ones and why.

## Rules it touches
- **Rolls and dice** (`rollWith`, `normalDie`, `applyDie`): only under the steady-dice flag. Test that steady dice gives the normal result for an attack, a pull and a special, with d6 and with 2d6 rule sets.
- **Movement and Stamina** (Heavy hex cost, move cap): lesson 1's goal hex must stay reachable or the check fails.
- **Support** (+ per friend beside the target): lesson 3 depends on it.
- **Command per turn** (`commandFor`): lessons start on a normal turn.
- **Match records and stats:** lessons write none.

## Bot minimum
n/a. The bot takes no part in lessons, and nothing it can do changes.

## Primer
This build is the primer itself: it adds chapter 1 lessons 1 (Move), 2 (Attack) and 3 (Support). (`briefs/TEMPLATE.md` gains this section in pull request #140; until that merges, this line stands in for it.)

## Must not change
- Every existing preset plays and replays identically. `regress_engine.js` hashes match `main`. Without the flag, steady dice changes nothing.
- Every approved play screen is pixel-identical at 393 × 665 and 1440 × 900, outside a lesson. Home gains only the Learn to play card under New game (v12-01, v12-18).
- New game, Matches, the match record, stats, links and the bot are untouched.

## Checks before opening the pull request
- Every check in `README.md` passes.
- `regress_engine.js` hashes for every preset match `main`.
- `test_primer.js` passes on every shipped preset.
- **Acceptance test (the build-once promise).** The test makes copies of the newest rule set with changed numbers and checks that the lessons still work with no edit to `lessons.js`:
  - Heavy Melee strength +2;
  - Heavy hex cost halved;
  - Stamina +1;
  - support bonus doubled.

  On each copy, every lesson must still build, be solvable and not trivial; its card numbers must change to match; and lesson 3's must-fail must still fail. Then a copy with the support bonus at 0 must make the check fail, naming `ch1.support`. Paste the output in the Report.
- **A browser test:**
  - Home → Learn to play → Chapter 1 → each lesson played to done, and once missed via End turn → Try again.
  - Progress survives a reload, and Replay works.
  - Untaught actions are dimmed and inert.
  - No match record or Matches entry is written.
- **Screenshots at 393 × 665 and 1440 × 900**, matched against the v12 artboards with the same names: Home, Learn to play, Chapter 1 (fresh, and with lesson 1 done), lessons 1–3 open, the missed sheet and the done sheet.

## The Editor's hands-on check
1. On your phone, open the game: Learn to play sits under New game (and under Continue match when a match is in progress).
2. Do Move, Attack and Support in order. On Attack, tap End turn without attacking once: the missed sheet, then Try again.
3. Close the game and reopen it: your progress is still there. Replay Move from its row.
4. Then the same on desktop: the card is in the left panel.
5. Look for any number on the cards that feels wrong.

## Report back
- The result and the play link.
- The set-up each lesson computed on v3.12: goal hex, dummy HP, unsupported and supported hit.
- The done and missed lines you wrote for lessons 1 and 3.
- The `test_primer.js` and acceptance-test output.
- Screenshots next to their v12 artboards.
- Anything beyond the brief, and why.

---

## Report
*Filled in by Claude Code.*

- **What's in:** everything in sections A to E. Lessons are data in `board/primer/lessons.js`; the runner, goal checks, number tokens and the search are in `board/primer/primer.js`; the screens are in `board/app/primer.js` with small hooks in `core.js`, `matches.js`, `botturn.js`, `taps.js`, `bars.js`, `field.js`, `sheets.js` and `newgame.js`. The one engine change is the steady-dice flag (`opts.steadyDice` in `newMatch`, read in `apply`). Branch: `claude/admiring-dijkstra-xljneg`, started from `brief/046-primer` with `main` merged in.
  - **Set-ups on v3.12** (from `test_primer.js`; the player is South, the dummy North):
    - ch1.move: your Heavy Melee D9 (HP 20); goal hex D7 (two steps, 2 of 3 Stamina); a dummy far off at D4 (HP 20); Command 10.
    - ch1.attack: you D9, dummy D8 with HP 7 = your normal hit (strength 10 − its armour 3).
    - ch1.support: you D9, friend C8, dummy D8 with HP 8. Unsupported hit 7, supported hit 8 (+1 for the friend). Without the friend the lesson can't be done (the must-fail check).
  - **Lines written for lessons 1 and 3** (lesson 2's are as drawn in v12-11 and the brief):
    - Lesson 1 done: "Moved" / "Your Heavy Melee stepped onto the marked hex. Each step costs Stamina, and every unit gets more next turn."
    - Lesson 1 missed: "Not there yet" / "The turn ended before your Heavy Melee reached the marked hex."
    - Lesson 3 done: "Teamed up" / "Your friend beside the dummy added to the hit, and one hit was enough."
    - Lesson 3 missed: "Still standing" / "The turn ended with the dummy still on the field. Attack it while your friend is beside it."
    - (Lesson 2 missed, written too: "Still standing" / "The turn ended with the dummy still on the field. Tap Attack to hit it.")
  - **Screenshots next to their v12 artboards:** `briefs/img/046/` (393-… phone at 393 × 665, 1440-… desktop at 1440 × 900; desktop artboards are drawn at 1280 × 800 and scaled to match). Lesson 1 has no artboard, so its image shows the build alone.
- **Anything beyond the brief, and why:**
  - The player is **South**, not North as section B says: every lesson drawing has the player as South, and the brief says the drawing wins on layout (F046-1).
  - The steady attack bar keeps every segment with a gold box round the normal one, as v12-06 draws it, not "only the boxed result" (F046-2).
  - Undo is dimmed in lessons (it isn't in the never-dimmed list; F046-3).
  - The game's "Dice 7" toast is skipped under steady dice (nothing was rolled), and the top bar shows nothing instead of "FULL TIME" when the dummy's knockout ends the lesson match.
  - On the phone the field scrolls so the lesson's hexes sit below the card, also when the attack sheet opens.
  - `test_primer.js` also runs on the legacy `match3` rule set, the only d6 one, so steady dice is tested with d6 and 2d6.
- **Checks run and results (paste regression hashes):**
  - `test_primer.js`: 149/149 passed. Every lesson ok on all 16 shipped rule sets (match3, v1 to v3.12); no old preset needed skipping.
  - Acceptance test (copies of v3.12, no edit to `lessons.js`):
    ```
    Heavy Melee strength +2: every lesson builds, is solvable, not trivial; must-fail still fails; card numbers 10|1|3|1|3|10 → 12|1|3|1|3|10; ch1.attack dummy HP 7 → 9, ch1.support dummy HP 8 → 10
    Heavy hex cost halved: every lesson builds, is solvable, not trivial; must-fail still fails; card numbers 10|1|3|1|3|10 → 10|0.5|3|1|3|10; ch1.attack dummy HP 7 → 7, ch1.support dummy HP 8 → 8
    Stamina +1: every lesson builds, is solvable, not trivial; must-fail still fails; card numbers 10|1|3|1|3|10 → 10|1|4|1|3|10; ch1.attack dummy HP 7 → 7, ch1.support dummy HP 8 → 8
    support bonus doubled: every lesson builds, is solvable, not trivial; must-fail still fails; card numbers 10|1|3|1|3|10 → 10|1|3|2|3|10; ch1.attack dummy HP 7 → 7, ch1.support dummy HP 8 → 9
    support bonus 0: ch1.support on v3.12 (support bonus 0): must-fail solvable
    ```
    (Card numbers: strength | Heavy hex cost | Stamina | support bonus | Heavy move cap | Command.)
  - `test_primerboard.js` (browser, phone and desktop): 124/124 passed. Home order with and without a match in progress, the chapter rows (done / next / locked, a locked row does nothing), each lesson played to done by taps, a missed turn and Try again, untaught actions dimmed and inert, the steady box, Next / All lessons, progress after a reload, Replay, Exit, and no match record, Matches entry or saved live match written by a lesson (and a match in progress left untouched).
  - Steady dice (in `test_primer.js`): an attack and a pull land the normal result on d6 and 2d6 rule sets; a special on 2d6 lands the same with and without the flag when the roll is the normal one, and a different roll changes nothing under the flag.
  - Every check in `README.md`: `node tools/run-tests.js --level quick` ran all 69 test files (board, lab, status and tools, including `board_check.js 10`, `test_phone.js`, `test_ui.js`, `test_replay.js` and the two new tests): 68 passed first time. `test_version.js` failed only because the board had been stamped before `releases/046.json` was committed (it read v4.02.00, the count was v4.03.00); re-stamped, it passes 41/41. Run in this session.
  - `regress_engine.js <board> 2 all`, main (MAINSHA) against this build, every preset and brain: HASHRESULT
  - Screens outside a lesson: `sims/screens/compare.js` main against this build: 52 shots (26 states × 393 × 665 and 1280 × 800); 50 are 0 pixels different. The 2 that differ are Home at both sizes (32,472 and 43,160 pixels): the new Learn to play card, as intended (v12-01). The body HTML differs on every shot only because the hidden Home view holds that card. Run in this session.
- **Baseline table (rule changes only):** n/a, no rule change (steady dice is off in every match but a lesson).
- **Bot minimum (met / not met, with numbers):** n/a (the brief: the bot takes no part in lessons).
- **Settings review (brain builds only):** n/a.
- **Primer (lessons added or changed, or none):** added chapter 1 lessons 1 Move, 2 Attack, 3 Support.
- **Known gaps:**
  - Learn to play shows only chapters that have lessons, so for now it holds chapter 1 alone (v12-02 draws all three); chapters 2 and 3 appear, from the data, once their lessons are built. The chapter 1 list shows the three built lessons plus the "Then: a real match" line.
  - The Learn to play card's line counts only built lessons.
  - Lessons use the 5v5 Blitz format for the match name in the left panel on desktop; nothing records it.
- **Flags closed / opened:** none closed. Opened in `flags/046.md`: F046-1 (player side, ASK), F046-2 (steady bar, ASK), F046-3 (Undo dimmed, ASK), F046-4 (`commandFor` argument, OPEN), F046-5 (v12-10 shows lesson 5, OPEN).
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/147 (Draft). Play this build: https://productofdefiance.github.io/Flagfall/pr/147/
