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
  - **Set-ups on v3.12** (from `test_primer.js`; the player is South, the opponent's unit North), after the Editor's play-test (14 Dec):
    - ch1.move: your unit D9 (HP 20); the highlighted hex D7 (two steps, 2 of 3 Stamina); the opponent's unit far off at D4 (HP 20); Command 10.
    - ch1.attack: you D9, the opponent's unit D7, two hexes off, with HP 7 = your normal hit from D8 (strength 10 − its armour 3). You step beside it, then attack (lessons stack).
    - ch1.support: you D9, your other unit B10 (three hexes from the target), the opponent's unit D8 with HP 8. Unsupported hit 7, supported hit 8 (+1 with the other unit walked in to C8). The first attack decides: a lone hit leaves it on 1 HP and the lesson is missed at once. Without the other unit the lesson can't be done (the must-fail check).
  - **Lines on v3.12** (no class names, no "dummy", "Lesson complete" on every done sheet):
    - Lesson 1 card: "Move your unit to the highlighted hex." / "Tap your unit, then tap the highlighted hex twice. Or drag your unit there."
    - Lesson 1 done: "Lesson complete" / "Your unit stepped onto the highlighted hex. Each step costs Stamina, and every unit gets more next turn."
    - Lesson 1 missed: "Not there yet" / "The turn ended before your unit reached the highlighted hex."
    - Lesson 2 card: "Attack the opponent’s unit." / "Move beside it and tap Attack. The boxed number on the bar is the damage you’ll deal; a unit at 0 HP is removed."
    - Lesson 2 done: "Lesson complete" / "Your unit attacked the opponent’s unit and took it to 0 HP. A unit at 0 HP is removed."
    - Lesson 2 missed: "Still standing" / "The turn ended with the opponent’s unit still on the field. Move beside it and tap Attack."
    - Lesson 3 card: "Remove the opponent’s unit with one attack." / "One unit alone can’t do it. Move your other unit beside it first: each friend beside the target adds to the attack."
    - Lesson 3 done: "Lesson complete" / "Your other unit beside the target added to the attack, and one attack was enough."
    - Lesson 3 missed, lone attack: "One short" / "Your attack left it on 1 HP. Move your other unit beside it first, then attack." (the HP is read from the match)
    - Lesson 3 missed, turn ended: "Still standing" / "The turn ended with the opponent’s unit still on the field. Move your other unit beside it, then attack."
  - **The Editor's play-test (14 Dec), built into this pull request:** no labels on the field (the v12 drawings' "Dummy" and "Go here" pills are gone); no class names in chapter 1's text; "Lesson complete" as every done title, with the lesson's name in the sheet's small heading; plain move instructions (tap, or drag); "removed" for a unit at 0 HP (the match log's word; "KO" is a match result); no steady-dice jargon (the box is explained instead); lessons stack (lesson 2 needs a step before the attack; lesson 3's other unit walks in); lesson 3's first attack decides, and its missed line says how much HP was left. These are written as rules for every chapter at the top of `lessons.js` and in F046-6, so chapters 2 and 3 follow them.
  - **Screenshots next to their v12 artboards:** `briefs/img/046/` (393-… phone at 393 × 665, 1440-… desktop at 1440 × 900; desktop artboards are drawn at 1280 × 800 and scaled to match). Lesson 1 has no artboard, so its image shows the build alone. `393-lesson3-one-short` / `1440-lesson3-one-short` show lesson 3's lone-attack sheet next to v12-10.
- **Anything beyond the brief, and why:**
  - The player is **South**, not North as section B says: every lesson drawing has the player as South, and the brief says the drawing wins on layout (F046-1).
  - The steady attack bar keeps every segment with a gold box round the normal one, as v12-06 draws it, not "only the boxed result" (F046-2).
  - Undo is never dimmed in lessons and works as in a match (the Editor's ruling on F046-3). The brief's never-dimmed list (Cancel, End unit, End turn) now includes Undo.
  - The game's "Dice 7" toast is skipped under steady dice (nothing was rolled), and the top bar shows nothing instead of "FULL TIME" when the dummy's knockout ends the lesson match.
  - On the phone the field scrolls so the lesson's hexes sit below the card, also when the attack sheet opens.
  - `test_primer.js` also runs on the legacy `match3` rule set, the only d6 one, so steady dice is tested with d6 and 2d6.
- **Checks run and results (paste regression hashes):**
  - `test_primer.js`: 153/153 passed (after the play-test changes; it also checks that lesson 3's other unit starts away and the solution walks it in, that a lone first attack is missed at once, and that the missed line names the HP left). Every lesson ok on all 16 shipped rule sets (match3, v1 to v3.12); no old preset needed skipping.
  - Acceptance test (copies of v3.12, no edit to `lessons.js`):
    ```
    Heavy Melee strength +2: every lesson builds, is solvable, not trivial; must-fail still fails; card numbers 10|1|3|1|3|10 → 12|1|3|1|3|10; ch1.attack dummy HP 7 → 9, ch1.support dummy HP 8 → 10
    Heavy hex cost halved: every lesson builds, is solvable, not trivial; must-fail still fails; card numbers 10|1|3|1|3|10 → 10|0.5|3|1|3|10; ch1.attack dummy HP 7 → 7, ch1.support dummy HP 8 → 8
    Stamina +1: every lesson builds, is solvable, not trivial; must-fail still fails; card numbers 10|1|3|1|3|10 → 10|1|4|1|3|10; ch1.attack dummy HP 7 → 7, ch1.support dummy HP 8 → 8
    support bonus doubled: every lesson builds, is solvable, not trivial; must-fail still fails; card numbers 10|1|3|1|3|10 → 10|1|3|2|3|10; ch1.attack dummy HP 7 → 7, ch1.support dummy HP 8 → 9
    support bonus 0: ch1.support on v3.12 (support bonus 0): must-fail solvable
    ```
    (Card numbers: strength | Heavy hex cost | Stamina | support bonus | Heavy move cap | Command.)
  - `test_primerboard.js` (browser, phone and desktop): 142/142 passed (124; 6 for Undo after F046-3; 12 after the play-test: no labels on the field, no class or "dummy" on the card, "Lesson complete", and lesson 3's lone attack showing "One short … left it on 1 HP" then Try again). Home order with and without a match in progress, the chapter rows (done / next / locked, a locked row does nothing), each lesson played to done by taps, a missed turn and Try again, untaught actions dimmed and inert, the steady box, Next / All lessons, progress after a reload, Replay, Exit, and no match record, Matches entry or saved live match written by a lesson (and a match in progress left untouched).
  - Steady dice (in `test_primer.js`): an attack and a pull land the normal result on d6 and 2d6 rule sets; a special on 2d6 lands the same with and without the flag when the roll is the normal one, and a different roll changes nothing under the flag.
  - Every check in `README.md`: `node tools/run-tests.js --level quick` ran all 69 test files (board, lab, status and tools, including `board_check.js 10`, `test_phone.js`, `test_ui.js`, `test_replay.js` and the two new tests): 68 passed first time. `test_version.js` failed only because the board had been stamped before `releases/046.json` was committed (it read v4.02.00, the count was v4.03.00); re-stamped, it passes 41/41. Run in this session.
  - `regress_engine.js <board> 2 all`, main (`02f5732`) against this build, every preset and brain: all 264 lines identical (every preset, the newest included, for every brain, plus the 9v9 and 13v13 lines). Run in this session; GitHub's release run checks it again.

    <details><summary>The 264 hashes (this build; main prints the same)</summary>

    ```
    match3 standard      9e3823bacc87624c {"turn limit, more pull damage":3,"TKO":1}
    match3 easy          e5d74944b50de5e5 {"turn limit, more pull damage":2,"KO":2}
    match3 kitA          2f0824553337f543 {"KO":2,"turn limit, more pull damage":2}
    match3 kitA2         0ee5aa3c1b06fa6e {"KO":2,"turn limit, fewer beings lost":1,"TKO":1}
    match3 kitC          8fcd16702426aed7 {"KO":3,"TKO":1}
    match3 kitB          8fdc408fd2b365a7 {"turn limit, fewer beings lost":1,"TKO":2,"KO":1}
    match3 batchC        8fdc408fd2b365a7 {"turn limit, fewer beings lost":1,"TKO":2,"KO":1}
    match3 kitD          328da73d09a05369 {"turn limit, fewer beings lost":1,"TKO":3}
    match3 brain5        8d04251dfed748de {"KO":3,"turn limit, more pull damage":1}
    match3 brain6        8d04251dfed748de {"KO":3,"turn limit, more pull damage":1}
    match3 brain7        767f4463c87355d2 {"KO":2,"TKO":1,"turn limit, draw":1}
    match3 brain8        06db418e4761e319 {"TKO":2,"KO":1,"turn limit, fewer beings lost":1}
    match3 brain9        06db418e4761e319 {"TKO":2,"KO":1,"turn limit, fewer beings lost":1}
    match3 brain10       06db418e4761e319 {"TKO":2,"KO":1,"turn limit, fewer beings lost":1}
    match3 brain11       06db418e4761e319 {"TKO":2,"KO":1,"turn limit, fewer beings lost":1}
    match3 brain12       06db418e4761e319 {"TKO":2,"KO":1,"turn limit, fewer beings lost":1}
    v1 standard          a61b8a999bfce149 {"turn limit, more pull damage":2,"TKO":2}
    v1 easy              e017ef4eeed57090 {"turn limit, more pull damage":2,"turn limit, fewer beings lost":1,"turn limit, draw":1}
    v1 kitA              01c130691675558a {"turn limit, draw":1,"TKO":1,"KO":2}
    v1 kitA2             254faf3f00e19d09 {"turn limit, fewer beings lost":1,"KO":2,"turn limit, more pull damage":1}
    v1 kitC              6387ad27baac2106 {"turn limit, more pull damage":2,"turn limit, draw":2}
    v1 kitB              d86beb0227aca07f {"turn limit, draw":1,"KO":1,"turn limit, fewer beings lost":1,"TKO":1}
    v1 batchC            d86beb0227aca07f {"turn limit, draw":1,"KO":1,"turn limit, fewer beings lost":1,"TKO":1}
    v1 kitD              3145150e9cdd505d {"turn limit, draw":1,"TKO":2,"turn limit, fewer beings lost":1}
    v1 brain5            6f1b73d2ca73d363 {"KO":1,"TKO":1,"turn limit, more pull damage":1,"turn limit, fewer beings lost":1}
    v1 brain6            6f1b73d2ca73d363 {"KO":1,"TKO":1,"turn limit, more pull damage":1,"turn limit, fewer beings lost":1}
    v1 brain7            34d90755dabdde3a {"KO":2,"turn limit, fewer beings lost":1,"turn limit, more pull damage":1}
    v1 brain8            160d96f8ebfa076a {"turn limit, more pull damage":1,"TKO":1,"KO":2}
    v1 brain9            160d96f8ebfa076a {"turn limit, more pull damage":1,"TKO":1,"KO":2}
    v1 brain10           160d96f8ebfa076a {"turn limit, more pull damage":1,"TKO":1,"KO":2}
    v1 brain11           160d96f8ebfa076a {"turn limit, more pull damage":1,"TKO":1,"KO":2}
    v1 brain12           160d96f8ebfa076a {"turn limit, more pull damage":1,"TKO":1,"KO":2}
    v2 standard          dfc6f605c786a1ef {"turn limit, more pull damage":2,"KO":1,"TKO":1}
    v2 easy              d916fe61bb7ae714 {"turn limit, more pull damage":2,"TKO":2}
    v2 kitA              c056c0b62d38bb56 {"TKO":2,"turn limit, draw":1,"turn limit, fewer beings lost":1}
    v2 kitA2             ace221f995340345 {"KO":3,"TKO":1}
    v2 kitC              14373cbc8b64a49f {"KO":1,"TKO":1,"turn limit, more pull damage":1,"turn limit, fewer beings lost":1}
    v2 kitB              62cb8db770689457 {"KO":2,"TKO":1,"turn limit, more pull damage":1}
    v2 batchC            62cb8db770689457 {"KO":2,"TKO":1,"turn limit, more pull damage":1}
    v2 kitD              bf38bcf45f07b09c {"KO":1,"TKO":3}
    v2 brain5            3f633aad1b3a8174 {"KO":3,"TKO":1}
    v2 brain6            3f633aad1b3a8174 {"KO":3,"TKO":1}
    v2 brain7            7e5985e95e36e5f5 {"KO":3,"turn limit, draw":1}
    v2 brain8            d49f4e9baa835eae {"turn limit, more pull damage":1,"KO":2,"turn limit, fewer beings lost":1}
    v2 brain9            5e7cc325a85bbb8a {"turn limit, more pull damage":1,"KO":2,"TKO":1}
    v2 brain10           d49f4e9baa835eae {"turn limit, more pull damage":1,"KO":2,"turn limit, fewer beings lost":1}
    v2 brain11           d49f4e9baa835eae {"turn limit, more pull damage":1,"KO":2,"turn limit, fewer beings lost":1}
    v2 brain12           d49f4e9baa835eae {"turn limit, more pull damage":1,"KO":2,"turn limit, fewer beings lost":1}
    v3 standard          7ad4314b71bc28a4 {"turn limit, fewer beings lost":2,"KO":1,"turn limit, draw":1}
    v3 easy              2bc36efa8c829618 {"KO":3,"TKO":1}
    v3 kitA              914dd3250a1fbcf0 {"turn limit, fewer beings lost":2,"turn limit, more pull damage":1,"turn limit, draw":1}
    v3 kitA2             bc14e8e5ad3a839d {"KO":3,"turn limit, fewer beings lost":1}
    v3 kitC              05f33b19629b361a {"turn limit, draw":1,"turn limit, more pull damage":2,"turn limit, fewer beings lost":1}
    v3 kitB              8d66981ae7d2d8ac {"turn limit, draw":3,"KO":1}
    v3 batchC            8d66981ae7d2d8ac {"turn limit, draw":3,"KO":1}
    v3 kitD              dabe6e44d89e6bec {"turn limit, draw":1,"turn limit, more pull damage":2,"KO":1}
    v3 brain5            7a1162a7d975ca34 {"turn limit, fewer beings lost":2,"turn limit, more pull damage":1,"KO":1}
    v3 brain6            7b601031ca169614 {"turn limit, fewer beings lost":2,"turn limit, more pull damage":1,"KO":1}
    v3 brain7            02f06ab9569b2d82 {"KO":3,"turn limit, fewer beings lost":1}
    v3 brain8            1602fb40e54c4b74 {"turn limit, more pull damage":1,"KO":3}
    v3 brain9            a15a31ae433b31a3 {"TKO":1,"KO":3}
    v3 brain10           1602fb40e54c4b74 {"turn limit, more pull damage":1,"KO":3}
    v3 brain11           b853c40186873ce2 {"turn limit, more pull damage":1,"KO":3}
    v3 brain12           b853c40186873ce2 {"turn limit, more pull damage":1,"KO":3}
    v3.1 standard        9e7700b9ba877a36 {"turn limit, draw":1,"turn limit, fewer beings lost":2,"KO":1}
    v3.1 easy            721e979054eec77b {"turn limit, more pull damage":2,"turn limit, draw":1,"KO":1}
    v3.1 kitA            1df2ee7c9b950c0e {"turn limit, fewer beings lost":4}
    v3.1 kitA2           ba4bdc7f1b3fa010 {"turn limit, more pull damage":3,"turn limit, draw":1}
    v3.1 kitC            6e9d150fafc1f94e {"turn limit, more pull damage":1,"turn limit, fewer beings lost":2,"turn limit, draw":1}
    v3.1 kitB            18554d7c7a33f924 {"turn limit, draw":2,"KO":1,"turn limit, more pull damage":1}
    v3.1 batchC          18554d7c7a33f924 {"turn limit, draw":2,"KO":1,"turn limit, more pull damage":1}
    v3.1 kitD            d17c28926a371eea {"turn limit, draw":2,"turn limit, more pull damage":1,"TKO":1}
    v3.1 brain5          f2e6b03e127c2194 {"turn limit, fewer beings lost":1,"TKO":1,"KO":2}
    v3.1 brain6          f2e6b03e127c2194 {"turn limit, fewer beings lost":1,"TKO":1,"KO":2}
    v3.1 brain7          5ed6d28ba1be7428 {"KO":3,"TKO":1}
    v3.1 brain8          62dd4f33adb72b03 {"KO":3,"TKO":1}
    v3.1 brain9          62dd4f33adb72b03 {"KO":3,"TKO":1}
    v3.1 brain10         62dd4f33adb72b03 {"KO":3,"TKO":1}
    v3.1 brain11         f38eb5f62db46ae6 {"KO":4}
    v3.1 brain12         f38eb5f62db46ae6 {"KO":4}
    v3.2 standard        20a1316975dfb1a3 {"turn limit, fewer beings lost":2,"KO":2}
    v3.2 easy            243c95d67ee089fc {"turn limit, more pull damage":3,"KO":1}
    v3.2 kitA            b5b5dd9c87a12d45 {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1}
    v3.2 kitA2           9065d92619dae890 {"turn limit, more pull damage":3,"KO":1}
    v3.2 kitC            9c5550c12bac4928 {"turn limit, more pull damage":2,"turn limit, draw":1,"KO":1}
    v3.2 kitB            ace5709173952db1 {"turn limit, draw":2,"KO":1,"turn limit, fewer beings lost":1}
    v3.2 batchC          ace5709173952db1 {"turn limit, draw":2,"KO":1,"turn limit, fewer beings lost":1}
    v3.2 kitD            b5d411d06bd208d9 {"turn limit, draw":2,"KO":1,"turn limit, more pull damage":1}
    v3.2 brain5          850a72ea70e5e511 {"turn limit, fewer beings lost":2,"KO":2}
    v3.2 brain6          850a72ea70e5e511 {"turn limit, fewer beings lost":2,"KO":2}
    v3.2 brain7          ecd2616e53e64b97 {"KO":2,"TKO":2}
    v3.2 brain8          d8abc7479c33c859 {"KO":4}
    v3.2 brain9          d8abc7479c33c859 {"KO":4}
    v3.2 brain10         d8abc7479c33c859 {"KO":4}
    v3.2 brain11         9972b6f32f43f089 {"KO":4}
    v3.2 brain12         9972b6f32f43f089 {"KO":4}
    v3.3 standard        fcc78a544111a6fb {"turn limit, fewer beings lost":3,"KO":1}
    v3.3 easy            25210cf5d93535ea {"KO":1,"turn limit, more pull damage":3}
    v3.3 kitA            126e11002eb0ec53 {"turn limit, fewer beings lost":3,"turn limit, draw":1}
    v3.3 kitA2           ed530e07cfa44034 {"turn limit, more pull damage":2,"turn limit, draw":1,"KO":1}
    v3.3 kitC            45232bdbbac93033 {"turn limit, draw":1,"turn limit, fewer beings lost":2,"KO":1}
    v3.3 kitB            6b65fff1bfe24797 {"turn limit, draw":2,"KO":1,"turn limit, more pull damage":1}
    v3.3 batchC          6b65fff1bfe24797 {"turn limit, draw":2,"KO":1,"turn limit, more pull damage":1}
    v3.3 kitD            ea89cb784de90475 {"turn limit, draw":2,"TKO":1,"KO":1}
    v3.3 brain5          39da06ddc31fd2ef {"turn limit, more pull damage":1,"TKO":2,"KO":1}
    v3.3 brain6          39da06ddc31fd2ef {"turn limit, more pull damage":1,"TKO":2,"KO":1}
    v3.3 brain7          046390824771f296 {"turn limit, fewer beings lost":1,"KO":2,"TKO":1}
    v3.3 brain8          918ed5bf0e5033bd {"turn limit, fewer beings lost":2,"KO":2}
    v3.3 brain9          1d1e60ec431c87b1 {"turn limit, draw":1,"KO":2,"turn limit, more pull damage":1}
    v3.3 brain10         918ed5bf0e5033bd {"turn limit, fewer beings lost":2,"KO":2}
    v3.3 brain11         2c44e66dea7e0c3f {"turn limit, fewer beings lost":2,"KO":2}
    v3.3 brain12         2c44e66dea7e0c3f {"turn limit, fewer beings lost":2,"KO":2}
    v3.4 standard        a8f8270aceb1eb9e {"turn limit, fewer beings lost":2,"turn limit, more pull damage":1,"KO":1}
    v3.4 easy            4d9a73c80a3cb225 {"turn limit, more pull damage":3,"KO":1}
    v3.4 kitA            f65eba492e49eaaa {"turn limit, draw":1,"turn limit, fewer beings lost":1,"turn limit, more pull damage":2}
    v3.4 kitA2           31439db204aa5ac0 {"KO":2,"turn limit, fewer beings lost":1,"turn limit, more pull damage":1}
    v3.4 kitC            de370a3a914caa7f {"turn limit, draw":1,"turn limit, more pull damage":3}
    v3.4 kitB            88c03eedc951d875 {"turn limit, draw":2,"KO":2}
    v3.4 batchC          88c03eedc951d875 {"turn limit, draw":2,"KO":2}
    v3.4 kitD            73631bc545ab6f1a {"turn limit, draw":2,"KO":2}
    v3.4 brain5          a8bc0b017ad55a10 {"turn limit, fewer beings lost":2,"TKO":1,"KO":1}
    v3.4 brain6          a8bc0b017ad55a10 {"turn limit, fewer beings lost":2,"TKO":1,"KO":1}
    v3.4 brain7          d7d8656b0a96c97a {"turn limit, fewer beings lost":2,"KO":2}
    v3.4 brain8          42f1d356ab46fae3 {"KO":3,"turn limit, fewer beings lost":1}
    v3.4 brain9          7f9883885f1a49a9 {"KO":3,"turn limit, fewer beings lost":1}
    v3.4 brain10         42f1d356ab46fae3 {"KO":3,"turn limit, fewer beings lost":1}
    v3.4 brain11         5a88795f6faf0f99 {"KO":3,"turn limit, fewer beings lost":1}
    v3.4 brain12         5a88795f6faf0f99 {"KO":3,"turn limit, fewer beings lost":1}
    v3.5 standard        3b4d8fef6069ff6e {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1}
    v3.5 easy            c4fd685946d0479a {"KO":3,"turn limit, more pull damage":1}
    v3.5 kitA            87958ee26c312c45 {"turn limit, draw":1,"turn limit, fewer beings lost":2,"KO":1}
    v3.5 kitA2           d706bac749f2c41b {"KO":3,"turn limit, draw":1}
    v3.5 kitC            abfaa0c96e1fc84e {"turn limit, more pull damage":2,"KO":2}
    v3.5 kitB            5aee7f383d6fae0f {"turn limit, draw":3,"KO":1}
    v3.5 batchC          5aee7f383d6fae0f {"turn limit, draw":3,"KO":1}
    v3.5 kitD            f19fee3f46e8a186 {"turn limit, draw":2,"KO":1,"turn limit, more pull damage":1}
    v3.5 brain5          e36005ac8e28c39b {"turn limit, fewer beings lost":1,"TKO":1,"turn limit, draw":1,"KO":1}
    v3.5 brain6          39d6c1623675a289 {"turn limit, fewer beings lost":2,"TKO":1,"KO":1}
    v3.5 brain7          a0eb8e37baefa628 {"TKO":1,"KO":3}
    v3.5 brain8          f658d289388a376b {"turn limit, more pull damage":3,"TKO":1}
    v3.5 brain9          a1dbbef9f283ae20 {"TKO":3,"turn limit, more pull damage":1}
    v3.5 brain10         f658d289388a376b {"turn limit, more pull damage":3,"TKO":1}
    v3.5 brain11         bdd3157575aeea98 {"turn limit, more pull damage":3,"KO":1}
    v3.5 brain12         bdd3157575aeea98 {"turn limit, more pull damage":3,"KO":1}
    v3.6 standard        7cef7428821f4b6f {"turn limit, fewer beings lost":2,"turn limit, more pull damage":2}
    v3.6 easy            a74f8f276aff5ed2 {"turn limit, more pull damage":3,"KO":1}
    v3.6 kitA            490e28b917f2543e {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1}
    v3.6 kitA2           c482f0be6d450aad {"KO":3,"turn limit, more pull damage":1}
    v3.6 kitC            aa79d4eeb2586595 {"turn limit, more pull damage":1,"turn limit, fewer beings lost":2,"turn limit, draw":1}
    v3.6 kitB            983474198c6369ef {"turn limit, more pull damage":1,"KO":3}
    v3.6 batchC          983474198c6369ef {"turn limit, more pull damage":1,"KO":3}
    v3.6 kitD            59bef5b405201ef0 {"KO":3,"turn limit, more pull damage":1}
    v3.6 brain5          da8bf6315ff5ebca {"turn limit, fewer beings lost":1,"KO":2,"turn limit, draw":1}
    v3.6 brain6          30809624beccfebb {"turn limit, fewer beings lost":1,"KO":2,"turn limit, more pull damage":1}
    v3.6 brain7          a05555438780c486 {"turn limit, fewer beings lost":2,"turn limit, more pull damage":1,"KO":1}
    v3.6 brain8          062e4586ac2b284e {"TKO":1,"KO":3}
    v3.6 brain9          062e4586ac2b284e {"TKO":1,"KO":3}
    v3.6 brain10         062e4586ac2b284e {"TKO":1,"KO":3}
    v3.6 brain11         8d1c215326563d70 {"KO":4}
    v3.6 brain12         8d1c215326563d70 {"KO":4}
    v3.7 standard        293cc61e9cd9e9eb {"turn limit, fewer beings lost":3,"KO":1}
    v3.7 easy            07cf196e66a09477 {"turn limit, more pull damage":3,"KO":1}
    v3.7 kitA            7a6edea427b27a23 {"KO":1,"turn limit, fewer beings lost":3}
    v3.7 kitA2           7d9c422129de5bd0 {"KO":2,"turn limit, fewer beings lost":1,"turn limit, more pull damage":1}
    v3.7 kitC            8cf41a10d6b73b02 {"turn limit, more pull damage":1,"KO":1,"turn limit, fewer beings lost":2}
    v3.7 kitB            56a72c4dfc3674cf {"turn limit, more pull damage":2,"KO":1,"turn limit, fewer beings lost":1}
    v3.7 batchC          56a72c4dfc3674cf {"turn limit, more pull damage":2,"KO":1,"turn limit, fewer beings lost":1}
    v3.7 kitD            14b985890bb8f54d {"KO":4}
    v3.7 brain5          160781c5b3a6b068 {"KO":4}
    v3.7 brain6          160781c5b3a6b068 {"KO":4}
    v3.7 brain7          f7c47619471a3b89 {"KO":4}
    v3.7 brain8          967233fb915da51a {"turn limit, more pull damage":1,"KO":2,"TKO":1}
    v3.7 brain9          de15c87d5a7ddcf3 {"turn limit, more pull damage":1,"KO":2,"TKO":1}
    v3.7 brain10         967233fb915da51a {"turn limit, more pull damage":1,"KO":2,"TKO":1}
    v3.7 brain11         88a45f16a13a5238 {"turn limit, more pull damage":1,"KO":3}
    v3.7 brain12         88a45f16a13a5238 {"turn limit, more pull damage":1,"KO":3}
    v3.8 standard        d28fa9b9c05b1338 {"turn limit, fewer beings lost":1,"turn limit, more pull damage":3}
    v3.8 easy            bdc596ffd85f50a9 {"KO":3,"turn limit, more pull damage":1}
    v3.8 kitA            050bca2b3dc85080 {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1}
    v3.8 kitA2           a310c081d24103de {"KO":1,"turn limit, fewer beings lost":3}
    v3.8 kitC            4b9910185f5520d8 {"turn limit, fewer beings lost":2,"KO":1,"turn limit, draw":1}
    v3.8 kitB            724ded0ea8a8a1e3 {"KO":4}
    v3.8 batchC          724ded0ea8a8a1e3 {"KO":4}
    v3.8 kitD            cc877638e5a5b905 {"KO":1,"turn limit, more pull damage":2,"TKO":1}
    v3.8 brain5          8f51cc9185148518 {"turn limit, more pull damage":2,"turn limit, fewer beings lost":1,"TKO":1}
    v3.8 brain6          8f51cc9185148518 {"turn limit, more pull damage":2,"turn limit, fewer beings lost":1,"TKO":1}
    v3.8 brain7          34b8222fd45c0bfb {"KO":3,"TKO":1}
    v3.8 brain8          92ac15a2cb562570 {"KO":4}
    v3.8 brain9          92ac15a2cb562570 {"KO":4}
    v3.8 brain10         92ac15a2cb562570 {"KO":4}
    v3.8 brain11         37210237f8cc8151 {"KO":4}
    v3.8 brain12         37210237f8cc8151 {"KO":4}
    v3.9 standard        8532f632ee81487d {"turn limit, more pull damage":2,"turn limit, fewer beings lost":2}
    v3.9 easy            f633c5d91751e94e {"turn limit, more pull damage":2,"KO":2}
    v3.9 kitA            c03796203eef4e2d {"turn limit, fewer beings lost":4}
    v3.9 kitA2           cba6d74dbe54d054 {"turn limit, more pull damage":1,"turn limit, fewer beings lost":2,"KO":1}
    v3.9 kitC            a3172505860875ac {"turn limit, fewer beings lost":2,"KO":1,"turn limit, more pull damage":1}
    v3.9 kitB            c984be2882409f14 {"KO":4}
    v3.9 batchC          c984be2882409f14 {"KO":4}
    v3.9 kitD            07d7031480c6d37a {"KO":3,"turn limit, more pull damage":1}
    v3.9 brain5          9ffd27f1174f842b {"turn limit, fewer beings lost":1,"TKO":1,"KO":1,"turn limit, more pull damage":1}
    v3.9 brain6          9ffd27f1174f842b {"turn limit, fewer beings lost":1,"TKO":1,"KO":1,"turn limit, more pull damage":1}
    v3.9 brain7          f52be94828dbcd7f {"KO":3,"TKO":1}
    v3.9 brain8          d6362d330225307d {"turn limit, fewer beings lost":1,"KO":3}
    v3.9 brain9          bfd79cf651b6ac84 {"turn limit, more pull damage":1,"KO":3}
    v3.9 brain10         d6362d330225307d {"turn limit, fewer beings lost":1,"KO":3}
    v3.9 brain11         3a2f492acb8e04ac {"turn limit, fewer beings lost":1,"KO":3}
    v3.9 brain12         3a2f492acb8e04ac {"turn limit, fewer beings lost":1,"KO":3}
    v3.10 standard       25f542055300212f {"turn limit, fewer beings lost":4}
    v3.10 easy           f82af9817e8194d7 {"turn limit, more pull damage":3,"KO":1}
    v3.10 kitA           404a41c47c92a735 {"turn limit, draw":1,"turn limit, more pull damage":2,"turn limit, fewer beings lost":1}
    v3.10 kitA2          0d695fdd2c77f6ae {"KO":3,"turn limit, more pull damage":1}
    v3.10 kitC           e1d80722f36c55eb {"turn limit, more pull damage":1,"KO":1,"turn limit, fewer beings lost":2}
    v3.10 kitB           4ee9e77ef9a6127b {"KO":3,"turn limit, draw":1}
    v3.10 batchC         4ee9e77ef9a6127b {"KO":3,"turn limit, draw":1}
    v3.10 kitD           bbdab25eb7f22051 {"KO":2,"turn limit, draw":1,"TKO":1}
    v3.10 brain5         19299557bfa787de {"turn limit, fewer beings lost":1,"KO":2,"turn limit, more pull damage":1}
    v3.10 brain6         19299557bfa787de {"turn limit, fewer beings lost":1,"KO":2,"turn limit, more pull damage":1}
    v3.10 brain7         9e3075c251cd66f2 {"KO":3,"TKO":1}
    v3.10 brain8         c4ccd0da0720fbe4 {"KO":3,"turn limit, fewer beings lost":1}
    v3.10 brain9         058e04fa87ce895c {"KO":3,"turn limit, draw":1}
    v3.10 brain10        c4ccd0da0720fbe4 {"KO":3,"turn limit, fewer beings lost":1}
    v3.10 brain11        08fee117056f40d2 {"KO":3,"turn limit, fewer beings lost":1}
    v3.10 brain12        08fee117056f40d2 {"KO":3,"turn limit, fewer beings lost":1}
    v3.11 standard       7bc9bccb1f9d17f7 {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1}
    v3.11 easy           2bf9625fe2f435d7 {"KO":2,"turn limit, fewer beings lost":1,"turn limit, more pull damage":1}
    v3.11 kitA           e32e2e351805605d {"turn limit, fewer beings lost":3,"KO":1}
    v3.11 kitA2          90eb605efeaef79d {"KO":2,"turn limit, more pull damage":1,"turn limit, fewer beings lost":1}
    v3.11 kitC           8889b520471d5ad9 {"turn limit, more pull damage":1,"KO":1,"turn limit, fewer beings lost":2}
    v3.11 kitB           af683c84ed6be282 {"KO":2,"turn limit, draw":1,"turn limit, more pull damage":1}
    v3.11 batchC         af683c84ed6be282 {"KO":2,"turn limit, draw":1,"turn limit, more pull damage":1}
    v3.11 kitD           4e0a266db53bae46 {"turn limit, more pull damage":3,"KO":1}
    v3.11 brain5         5975a577e90015e8 {"turn limit, more pull damage":4}
    v3.11 brain6         12eda2bfaae459d0 {"turn limit, more pull damage":4}
    v3.11 brain7         f88b6c270c8f235e {"turn limit, more pull damage":1,"KO":2,"TKO":1}
    v3.11 brain8         7f0d45f139644f72 {"KO":3,"TKO":1}
    v3.11 brain9         7f0d45f139644f72 {"KO":3,"TKO":1}
    v3.11 brain10        7f0d45f139644f72 {"KO":3,"TKO":1}
    v3.11 brain11        292defb61f6a4c35 {"KO":4}
    v3.11 brain12        292defb61f6a4c35 {"KO":4}
    v3.12 standard       e32647126ad72793 {"KO":1,"turn limit, more pull damage":2,"turn limit, draw":1}
    v3.12 easy           8d44de44c962f3b8 {"KO":4}
    v3.12 kitA           5a2db99acd273abf {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1}
    v3.12 kitA2          5748c0bf43c8133d {"turn limit, more pull damage":1,"turn limit, fewer beings lost":1,"KO":2}
    v3.12 kitC           4d7be5380861aad6 {"turn limit, fewer beings lost":2,"turn limit, draw":1,"turn limit, more pull damage":1}
    v3.12 kitB           00adccd5a85bd870 {"KO":3,"turn limit, more pull damage":1}
    v3.12 batchC         00adccd5a85bd870 {"KO":3,"turn limit, more pull damage":1}
    v3.12 kitD           1155b846260105fd {"turn limit, more pull damage":2,"KO":2}
    v3.12 brain5         6269550da2290068 {"KO":1,"turn limit, more pull damage":3}
    v3.12 brain6         6269550da2290068 {"KO":1,"turn limit, more pull damage":3}
    v3.12 brain7         cadf0b66abdc1042 {"KO":3,"TKO":1}
    v3.12 brain8         2b7bd012f92aae11 {"turn limit, fewer beings lost":1,"KO":2,"TKO":1}
    v3.12 brain9         9110f5173537e39a {"KO":3,"TKO":1}
    v3.12 brain10        2b7bd012f92aae11 {"turn limit, fewer beings lost":1,"KO":2,"TKO":1}
    v3.12 brain11        d017b7f1349b373c {"turn limit, fewer beings lost":1,"KO":3}
    v3.12 brain12        038311a04af0d608 {"turn limit, fewer beings lost":1,"KO":3}
    v3.11 9v9 brain11    85ad3d7e7ec1c2ae {"KO":3}
    v3.11 13v13 brain11  dc21fd7ecece7997 {"KO":2,"turn limit, more pull damage":1}
    v3.12 9v9 brain11    f0cdbe07971aba2b {"KO":3}
    v3.12 13v13 brain11  2b6e2cb3ce54e601 {"KO":3}
    v3.11 9v9 brain12    5901725c37fb9839 {"KO":2,"turn limit, more pull damage":1}
    v3.11 13v13 brain12  f8d014b884a03d21 {"KO":3}
    v3.12 9v9 brain12    fddff0fcfaa86be3 {"KO":3}
    v3.12 13v13 brain12  c3dc5092257b2135 {"turn limit, more pull damage":1,"turn limit, draw":1,"KO":1}
    ```
    </details>
  - GitHub: every pull request check passed, and the release run (4,000 games on v3.12, Brain 12 against itself, posted on the pull request) passed all 70 of its checks, regression hashes included.
  - Screens outside a lesson: `sims/screens/compare.js` main against this build: 52 shots (26 states × 393 × 665 and 1280 × 800); 50 are 0 pixels different. The 2 that differ are Home at both sizes (32,472 and 43,160 pixels): the new Learn to play card, as intended (v12-01). The body HTML differs on every shot only because the hidden Home view holds that card. Run in this session.
- **Baseline table (rule changes only):** n/a, no rule change (steady dice is off in every match but a lesson).
- **Bot minimum (met / not met, with numbers):** n/a (the brief: the bot takes no part in lessons).
- **Settings review (brain builds only):** n/a.
- **Primer (lessons added or changed, or none):** added chapter 1 lessons 1 Move, 2 Attack, 3 Support.
- **Known gaps:**
  - The game's own unit bar and attack sheet still name the class ("Heavy Melee") in chapter 1 lessons, although the lesson text doesn't (F046-7).
  - Learn to play shows only chapters that have lessons, so for now it holds chapter 1 alone (v12-02 draws all three); chapters 2 and 3 appear, from the data, once their lessons are built. The chapter 1 list shows the three built lessons plus the "Then: a real match" line.
  - The Learn to play card's line counts only built lessons.
  - Lessons use the 5v5 Blitz format for the match name in the left panel on desktop; nothing records it.
- **Flags closed / opened:** opened in `flags/046.md` and ruled by the Editor in this chat, so closed: F046-1 (South), F046-2 (full bar with the box), F046-3 (Undo allowed in lessons). Open: F046-4 (`commandFor` argument, no decision needed), F046-5 (v12-10 shows lesson 5, no decision needed), F046-6 (how lessons read: rules for every chapter, for the design chat), F046-7 (ASK: class names on the game's own sheets during chapter 1).
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/147. Play this build: https://productofdefiance.github.io/Flagfall/pr/147/
