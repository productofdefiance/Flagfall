# Brief 053 — Primer, part 2: lessons 4 to 10

| | |
|---|---|
| Game version | **YY** (seven lessons, the opponent's turn in a lesson). Size only: the number is counted at merge. Add `releases/053.json` (`{ "brief": "053", "bump": "YY", "rules": null, "brain": null, "ui": "v14" }`) and `changelog/053.md` |
| Chat name | FF Build 053 Primer 2 |
| Lane | UI |
| Rule set | None. No rule changes. The opponent's turn in a lesson is played with the engine's own actions |
| Date | 15 Dec 2026 (chat FF UI v4.03.00 - Primer 2; screens approved by the Editor the same day as Approved UI v14) |
| Goal | Chapter 1 lessons 4 to 10 (Stamina, Command, Brace, Block the way, Special attacks, Take the flag, Hold the flag) as data on the 046 runner, with the few runner pieces they need |
| Branch | Any branch your session may push to, started from `brief/053-primer-2` |
| Flags | Closes F046-5 (lesson 5's own missed line is in §F). F046-6 stays open (chapters 2 and 3) |
| Waits on | none |
| Order | Can start now. Shares `board/app/` with 050 and 052 (scoreboard circles) if they are still open: whichever merges second syncs once. Brief 054 (lessons 11 to 13, Your first match) waits on this one |

## Context
Brief 046 built the primer's runner and lessons 1 to 3 (merged as v4.03.00). This brief adds the next seven chapter 1 lessons, as data, plus what the runner needs for them: an opponent that takes a turn, new goal types, a lesson over two turns, and the shared ability text file (it comes with lesson 8, as 046 planned).

Screens: **Approved UI v14** (15 artboards, `v14-01` to `v14-15`) draws Brace, Block the way, Take the flag, Hold the flag and Your first match on the primer as built. Lessons 4 (Stamina), 5 (Command) and 8 (Special attacks) keep their **v12** layouts with the new card text in §F. Where text here and a drawing disagree, the drawing wins on layout and this brief wins on wording. Your first match (v14-14, v14-15) is brief 054's, not this one's.

The rules for how a lesson reads are at the top of `board/primer/lessons.js` (F046-6). Every lesson below follows them; keep it that way.

## Scope
**In:** lessons 4 to 10 (§F); the opponent's turn (§A); goal types `hold`, `keepOut`, `flagDown`, `flagStands` and `removed` for several units (§B); two-turn lessons (§B.4); the set-up additions (§C); the shared ability text file (§D); the screen fixes (§E); the check's additions (§G).

**Out:** lessons 11 to 13 and Your first match (brief 054); chapters 2 and 3; the bot (untouched).

## What to build

### A. The opponent's turn
1. **A lesson's `opponent` field** says what the opponent's units do when the player ends the turn:
   - absent (lessons 1 to 5, 9): End turn ends the attempt, as in 046.
   - `"act"`: each opponent unit, in set-up order, pulls the player's flag if it can; else attacks the player's unit with the lowest HP it can hit from where it stands (ties: set-up order); else stays.
   - `{ walkTo: "<mark>" }`: each opponent unit moves to the hex it can reach this turn that is nearest any hex of that mark (fewest hexes; ties: the engine's hex order), and does nothing else. It never moves away.
   - `"hold"`: the opponent's units stand. Only for lessons of more than one turn (§B.4).
2. **Every opponent action goes through the engine** (`E.act`), like any match action, so every rule applies: Marks stop it, brace takes off its hit, a holder can't be pulled. It is scripted, not the bot: no brain, no thinking time, no "scheming" line.
3. **It plays like the computer's turn in a match**: the same turn tag, the same attack and move animations at the player's animation speed. The lesson card stays up. Then the goal is decided (§B.3).
4. **The card says what the opponent will do** whenever it acts. An opponent never acts unless the card says so.

### B. Goals
1. **New types** (objective, never a number):
   - `hold { unit, mark }`: once the opponent's turn ends, that unit is on the field and on that hex. Its missed sheet reacts: `missed.removed` when the unit was removed, `missed` when it stands off the hex.
   - `keepOut { unit, mark }`: once the opponent's turn ends, that opponent unit stands on none of the mark's hexes.
   - `flagDown { side: "enemy" }`: the opponent's flag has fallen.
   - `flagStands { side: "player" }`: once the opponent's turn ends, the player's flag still stands.
   - `removed { units: [...] }`: every unit listed is removed (the one-unit form stays as it is).
2. **Decided at once** (mid-turn, as in 046): `removed`, `flagDown`. A flag falling ends the match in the engine; in a lesson the lesson-done sheet replaces the end-of-match sheet, and nothing is recorded.
3. **Decided when the opponent's turn ends**: `hold`, `keepOut`, `flagStands`. Done or missed then.
4. **`turns`** (default 1). A lesson of 2 turns with `opponent: "hold"`: End turn on the first turn passes to the player's next turn (Stamina and Command refresh as in a match); End turn on the last turn ends the attempt. Lesson 8 is the only one this build needs.

### C. Set-up additions
1. **`marks: { name: { nextToFlag: "player" | "enemy" } }`**: every hex next to that flag. Drawn highlighted like a `reach` mark when the goal names it.
2. **The goal's marks are highlighted for `hold` and `keepOut`** as for `reach`. Other marks stay hidden.
3. **`hp: { mostThisTurn: true }`**: the most damage the player's side can deal to this unit this turn, found at load with the check's own search. Only the best plan removes it (lesson 5).
4. **`hp: { specialFrom: "<role>", centre: "<role>", placing: { role: mark } }`**: what that unit's special does to this unit when fired from the mark, centred on the named unit, read as the special sheet reads it (lesson 8).
5. **Lesson 6 starts your unit on one normal hit from the opponent's unit** (`hp: { normalHitFrom: "foe", placing: { you: "hold" } }`, the 046 rule used the other way round).

### D. The shared ability text file
1. **`board/abilities.js`**: every special and brace ability, keyed as `data.js` keys them, with its name and one plain line. The unit card's ability text moves here; the card and the lessons read the same file. No wording changes in this build beyond what the move needs.
2. **Token `{special:<code>}`**: the name of that class's special, from the file.

### E. Screens
1. **The lesson card's title line** ("Lesson 6 of 13 · Brace") stays on one line: `white-space: nowrap`, and an ellipsis if it ever runs out of room. Today every chapter 1 to 3 name fits at 360 px wide; the check in §G.4 keeps it so.
2. **Framing.** A lesson opens with every unit, every highlighted hex and any flag the goal names in view, in the field space between the card and the unit bar. Today only units within 3 hexes of the centre count, so the flag lessons would open with the flag under the card. Done and missed sheets frame the same set above the sheet.
3. **Everything else as drawn** in v14 (lessons 6, 7, 9, 10) and v12 (lessons 4, 5, 8). Desktop: the same, with the card in the left panel; not redrawn.

### F. The lessons
Places are steps from the centre, as in 046; hexes in brackets are what they give on the 5v5 field today, checked on v3.13. "foe" is the opponent's unit. Done sheets are titled "Lesson complete".

| # | id · name · subject | Set-up | Goal | Card: goal / why | Done line | Missed: title / line | mustFail |
|---|---|---|---|---|---|---|---|
| 4 | `ch1.stamina` · Stamina · Each unit's energy for the turn. | you HM at the centre (D9); foe HM 3 ahead (D6), HP = one normal hit from you placed 2 ahead. teaches move, attack | `removed` foe | "Remove the opponent's unit this turn." / "Your unit has {stamina} Stamina: each step costs {heavyHexCost} and an attack {game:attackCost}. Walk straight there." | "Your unit spent all its Stamina on its steps and the attack. Every unit gets its Stamina back next turn." | "Out of Stamina" / "Your unit had no Stamina left to attack. Walk straight to the opponent's unit, then attack." | Stamina −1: impossible |
| 5 | `ch1.command` · Command · Your side's orders for the turn. | foe HM 1 ahead (D8), `hp: mostThisTurn`; your four HM: behind (D10), behind ×2 (D11), aheadLeft ×2 (B8), aheadRight ×2 (F8). teaches move, attack | `removed` foe | "Remove the opponent's unit this turn." / "It takes an attack from all four of your units, and every step and attack spends your side's {command} Command." | "All four attacks landed on your side's last Command. Every unit shares it, and it comes back in full each turn." | "Out of Command" / "Your side's Command ran out with the opponent's unit still standing. Every step spends Command, even ones you didn't need." (F046-5) | Command −1: impossible |
| 6 | `ch1.brace` · Brace · Defending against attacks. | you **HA** 1 behind (D10), HP = one normal hit from foe at the mark; foe HM 1 ahead (D8); mark `hold` at the centre (D9). opponent `act`. teaches move, attack, brace | `hold` you on `hold` | "Keep your unit on the highlighted hex through the opponent's turn." / "The opponent's unit will attack it. Move there, then tap Brace: every hit on a braced unit loses {game:braceReduction}." | "Your unit braced, took {game:braceReduction} less from the hit and held the hex. Bracing ends that unit's turn." | removed: "Removed" / "The opponent's hit took your unit's last HP. Move onto the hex, then tap Brace before you end the turn." · off the hex: "Not on the hex" / "Your unit wasn't on the highlighted hex when the opponent's turn ended. Move there, then brace." | without teaching brace: impossible |
| 7 | `ch1.block` · Block the way · Stopping enemies who step close. | you HM behind ×4, behindLeft ×3 (A14); foe HM behind ×3 (D12); mark `flagSide`: next to your flag. opponent `walkTo flagSide`. teaches move, attack | `keepOut` foe from `flagSide` | "Stop the opponent's unit before it reaches your flag." / "On its turn it walks toward the highlighted hexes. An enemy that steps next to your unit must stop there." | "Your unit blocked the way, and the opponent's unit couldn't reach your flag. An enemy has to stop when it steps next to your unit." (F053-3) | "It got through" / "The opponent's unit reached a hex next to your flag. Stand where its path passes next to your unit." | without you: impossible |
| 8 | `ch1.special` · Special attacks · Big moves that take a turn to warm up. | you HM behind ×2 (D11); three foe HM at the centre (D9), behindLeft (C9), behindRight (E9), each HP = what your special does to it fired from behind (D10) centred on the middle one. `turns: 2`, opponent `hold`. teaches move, attack, special | `removed` all three | "Remove all three of the opponent's units with one attack." / "Move next to them and tap {special:HM} to warm it up. Next turn it hits all three at once." | "Your unit warmed up {special:HM}, then hit all three at once. A special always takes a turn to warm up." | "Not this time" / "Warm up {special:HM} on your first turn, then fire it on the next." | without teaching special: impossible |
| 9 | `ch1.flag` · Take the flag · How you win. | you HM 3 ahead (D6); foe HM ahead ×2, aheadLeft ×3 (A5), away from its flag. teaches move, attack, pull | `flagDown` enemy | "Bring down the opponent's flag." / "Stand next to it and tap Pull. A pull hits the flag like an attack; at 0 HP the flag falls and its side loses." | "Your unit pulled the opponent's flag down. Bringing down the other side's flag wins the match." | "Still standing" / "The turn ended with the opponent's flag still up. Walk next to it, then tap Pull." | none |
| 10 | `ch1.hold` · Hold the flag · Keeping your flag standing. | you HM behind ×3, behindRight (E12); foe HM behind ×5, behindLeft (C14), next to your flag. opponent `act`. teaches move, attack, brace | `flagStands` player | "Keep your flag standing through the opponent's turn." / "The opponent's unit will pull it. Step onto your flag: a flag with your unit on it can't be pulled." | "With your unit on the flag, the opponent's unit couldn't pull and attacked instead. Your unit and the flag share every hit." | "Flag down" / "The opponent's unit pulled your flag down. Step onto your flag before you end your turn." | without teaching move: impossible |

Why lesson 6 uses the Heavy Anti-Cavalry: a braced Heavy Melee hits back (Parry, 2 damage on v3.13), a second idea this lesson doesn't teach. The card never names the class (F046-6); the unit bar does (F046-7).

What the design chat found on v3.13 with the engine (an estimate of what the check will say, not a substitute for it): lesson 5's full plan costs exactly 10 Command and deals 34; with 9 Command the most is 24. Lesson 6: only move then Brace works. Lesson 7: 5 of 32 ways to end the turn work, all of them stopping the foe beside your unit. Lesson 8: from D10, the special centred on D9 hits all three for 7 each. Lesson 9: only move then pull. Lesson 10: only stepping onto your flag works.

### G. The check (`test_primer.js`) and the acceptance test
1. **The search plays the opponent's turn** (§A) before deciding a goal of §B.3, and plays both turns of a 2-turn lesson (each turn capped as today; the cap counts per turn).
2. **New `mustFail` forms**: `withoutTeach: [actions]` (those actions removed from `teaches`), `command: -1` and `stamina: -1` (the rule set's number lowered by one for that lesson only). Each lesson's mustFail is in §F.
3. **The acceptance test** (046's four copies: Heavy Melee Strength +2, Heavy hex cost halved, Stamina +1, Support doubled) must still pass for lessons 1 to 10 with no edit to `lessons.js`. Add one copy: brace reduction 0 must fail the check, naming `ch1.brace`.
4. **Every lesson's card title line fits** at 360 px wide (measured in the browser test, as "Lesson 13 of 13 · <name>").

## Rules it touches
- **Brace** (reduction per hit until the next turn; brace ends the unit's turn) and **Parry** (why lesson 6 uses the spear unit; test that no Parry fires in lesson 6).
- **Marks** (an enemy entering a hex next to a Heavy unit stops) for lesson 7, and the start-in-Mark shift.
- **Flag pull, the holder, pooled hits and the fort** for lessons 9 and 10.
- **Warm-up and Arc Hit** for lesson 8; Stamina and Command refresh between turns.
- **The match end on a fallen flag**: suppressed in a lesson, nothing recorded.

## Bot minimum
n/a. The opponent in a lesson is a script, not the bot, and nothing the bot does changes.

## Primer
This build is the primer: chapter 1 lessons 4 to 10.

## Must not change
- Every preset plays and replays identically; `regress_engine.js` hashes match `main`.
- Lessons 1 to 3 play exactly as today.
- Every approved play screen is pixel-identical outside a lesson. The unit card's ability text reads the same after its move to `abilities.js`.
- No lesson writes a match record, stats or a Matches entry.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes match `main`.
- `test_primer.js` passes on every shipped preset, with each lesson's mustFail failing.
- The acceptance test, with the new brace copy. Paste its output.
- **Browser test:** each of lessons 4 to 10 played to done; lessons 5, 6, 7 and 10 missed once each and retried; lesson 8 across both turns; the title line check at 360 px.
- **Screenshots at 393 × 665** next to v14-01 to v14-13 and the v12 artboards for lessons 4, 5 and 8.

## The Editor's hands-on check
1. On your phone, play lessons 4 to 10 in order.
2. In Brace, attack instead of bracing once: the opponent's hit, then the missed sheet.
3. In Block the way, end the turn without moving once: it gets through.
4. Look for any card that says more than one new thing, or any number that feels wrong.

## Report back
- The result and the play link.
- Each lesson's set-up as built on v3.13: hexes, HPs.
- The `test_primer.js` and acceptance-test output.
- Screenshots next to their v14 and v12 artboards.
- Anything beyond the brief, and why.

---

## Report
*Filled in by Claude Code.*

- **What's in:** everything in sections A to G. Lessons 4 to 10 are data in `board/primer/lessons.js`; the opponent's scripted turn, the new goals, marks and HP forms, two-turn lessons and the search are in `board/primer/primer.js`; the screens are in `board/app/primer.js`, with a small hook in `botturn.js`. `board/abilities.js` holds every brace and special ability's name and line; `ui.js` (the unit card) and the lessons read it. No engine change. Branch: `claude/wizardly-dirac-2h3ubq`, started from `brief/053-primer-2` (which already had `main` at `6792a4a`). `waits-on`: none.
  - **Set-ups on v3.13** (from `test_primer.js`; player South, opponent North, HM = Heavy Melee, HA = Heavy Anti-Cavalry; Command 10 in every lesson):
    - 4 Stamina: you HM D9; foe HM D6, HP 7 (one normal hit). Plan: move to D7, attack: 3 of 3 Stamina.
    - 5 Command: foe HM D8, HP **40** (the design chat estimated 34); you D10, D11, B8, F8. Plan: move C7, E7, C8, D9, then four attacks, all 10 Command. With 9 Command the most is 30.
    - 6 Brace: you **HA** D10, HP 7 (one normal hit from the foe on D9); foe HM D8; hold mark D9. Braced on D9 it is hit and keeps 2 HP; no Parry fires (tested).
    - 7 Block the way: you HM A14; foe HM D12; your flag's hexes C14, C15, D14, D16, E14, E15. 4 of 18 ways to end the turn (stay, or one move) keep it out: C13, C12 and D13 stop it beside you; D14 wins by a detour (F053-3). Done line as ruled on F053-3: "Your unit blocked the way, and the opponent’s unit couldn’t reach your flag. An enemy has to stop when it steps next to your unit."
    - 8 Special attacks: you HM D11; foes D9, C9, E9, HP 7 each (Arc Hit from D10 centred on D9). Turn 1 warm-up, turn 2 fire.
    - 9 Take the flag: you HM D6; foe HM A5. Move beside the flag, pull: the flag falls (the lesson-done sheet replaces the match end).
    - 10 Hold the flag: you HM E12; foe HM C14. Step onto D15 and end: it attacks instead of pulling, the flag stands with the hit shared.
  - **Lines:** exactly as §F (curly apostrophes), numbers and the special's name read from the rule set and `abilities.js`.
  - **The opponent's turn on screen:** End turn → the turn passes to North; the opponent's units act through `E.act` one by one with the match's turn tag, beats and animation pace (Skip works); the lesson card stays up; the unit bar reads "The opponent's turn" (no "scheming", no thinking time). Then the sheet.
  - **Screenshots:** `briefs/img/053/` at 393 × 665 (start, done, and for lessons 5, 6, 7 and 10 missed; the opponent's turn in 6, 7 and 10; lesson 8 aiming and its second turn), plus two at 1440 × 900. **The v14 and v12 artboards are not in this repository** and weren't given to Code, so the images stand alone: please compare them with v14-01 to v14-13 yourself.
- **Anything beyond the brief, and why:**
  - **`needs` on a lesson** (F053-1): lessons 5, 8, 9 and 10 rely on switches older rule sets lack; the check lists them as "not applicable" there instead of failing. Every lesson applies to the newest preset (tested).
  - **The acceptance test expects three failures** (F053-2): Stamina +1 and Heavy hex cost halved leave a spare point, so lessons 4 and 5's must-fail ("one less is impossible") becomes solvable. The test fails on any other result.
  - **Framing priority** (F053-4): when everything doesn't fit between card and unit bar, the view keeps your units first, then the opponent's and the goal's flag, then highlighted hexes. Only lesson 1's far opponent (D4) falls outside on a phone.
  - **The search** finds lesson 5's most damage with a bounded search (about 0.1 s at load) instead of trying every plan (over half a million positions), and tries the moves toward the targets first so lesson 5's must-fail on odd rule copies finishes.
  - The missed sheet after the opponent's turn says why from the match: "Removed" when your unit fell, the lesson's other missed line otherwise.
- **Checks run and results (paste regression hashes):**
  - `test_primer.js`: **455/455 passed**; **456/456** after the F053-3 line (one new check: lesson 7's done line no longer says the opponent stopped beside your unit; it fails on the old line).
    ```
Every lesson on every rule set the game ships (10 lessons: ch1.move, ch1.attack, ch1.support, ch1.stamina, ch1.command, ch1.brace, ch1.block, ch1.special, ch1.flag, ch1.hold)
  match3: all lessons ok; not applicable: ch1.command (needs supportPerUnit), ch1.special (needs specials), ch1.flag (needs fields), ch1.hold (needs fields, flagHolder)
  v1: all lessons ok; not applicable: ch1.special (needs specials), ch1.flag (needs fields), ch1.hold (needs fields, flagHolder)
  v2: all lessons ok; not applicable: ch1.special (needs specials), ch1.flag (needs fields), ch1.hold (needs fields, flagHolder)
  v3: all lessons ok; not applicable: ch1.special (needs specials), ch1.flag (needs fields), ch1.hold (needs fields)
  v3.1: all lessons ok; not applicable: ch1.special (needs specials), ch1.flag (needs fields), ch1.hold (needs fields)
  v3.2: all lessons ok; not applicable: ch1.special (needs specials), ch1.flag (needs fields), ch1.hold (needs fields)
  v3.3: all lessons ok; not applicable: ch1.special (needs specials), ch1.flag (needs fields), ch1.hold (needs fields)
  v3.4: all lessons ok; not applicable: ch1.special (needs specials), ch1.flag (needs fields), ch1.hold (needs fields)
  v3.5: all lessons ok; not applicable: ch1.special (needs specials), ch1.flag (needs fields), ch1.hold (needs fields)
  v3.6: all lessons ok; not applicable: ch1.special (needs specials), ch1.flag (needs fields), ch1.hold (needs fields)
  v3.7: all lessons ok; not applicable: ch1.flag (needs fields), ch1.hold (needs fields)
  v3.8: all lessons ok
  v3.9: all lessons ok
  v3.10: all lessons ok
  v3.11: all lessons ok
  v3.12: all lessons ok
  v3.13: all lessons ok
    ```
  - **Acceptance test** (copies of v3.13, no edit to `lessons.js`; card numbers: strength | Heavy hex cost | Stamina | support bonus | Heavy move cap | Command | brace reduction):
    ```
Acceptance test on copies of v3.13 (no edit to lessons.js):
  Heavy Melee strength +2: every lesson builds, is solvable, not trivial; must-fail still fails; card numbers 10|1|3|1|3|10|2 → 12|1|3|1|3|10|2; HP ch1.attack dummy 7 → 9, ch1.support dummy 8 → 10, ch1.stamina foe 7 → 9, ch1.command foe 40 → 48, ch1.brace you 7 → 9, ch1.special middle 7 → 9, ch1.special left 7 → 9, ch1.special right 7 → 9
  Heavy hex cost halved: ch1.stamina on v3.13 (Heavy hex cost halved): must-fail solvable; ch1.command on v3.13 (Heavy hex cost halved): must-fail solvable; card numbers 10|1|3|1|3|10|2 → 10|0.5|3|1|3|10|2; HP ch1.attack dummy 7 → 7, ch1.support dummy 8 → 8, ch1.stamina foe 7 → 7, ch1.command foe 40 → 40, ch1.brace you 7 → 7, ch1.special middle 7 → 7, ch1.special left 7 → 7, ch1.special right 7 → 7
  Stamina +1: ch1.stamina on v3.13 (Stamina +1): must-fail solvable; card numbers 10|1|3|1|3|10|2 → 10|1|4|1|3|10|2; HP ch1.attack dummy 7 → 7, ch1.support dummy 8 → 8, ch1.stamina foe 7 → 7, ch1.command foe 40 → 40, ch1.brace you 7 → 7, ch1.special middle 7 → 7, ch1.special left 7 → 7, ch1.special right 7 → 7
  support bonus doubled: every lesson builds, is solvable, not trivial; must-fail still fails; card numbers 10|1|3|1|3|10|2 → 10|1|3|2|3|10|2; HP ch1.attack dummy 7 → 7, ch1.support dummy 8 → 9, ch1.stamina foe 7 → 7, ch1.command foe 40 → 52, ch1.brace you 7 → 7, ch1.special middle 7 → 7, ch1.special left 7 → 7, ch1.special right 7 → 7
  support bonus 0: ch1.support on v3.13 (support bonus 0): must-fail solvable
  brace reduction 0: ch1.brace on v3.13 (brace reduction 0): impossible
    ```
    The three must-fail lines under "Heavy hex cost halved" and "Stamina +1" are the expected ones (F053-2); brace reduction 0 fails naming `ch1.brace`, as §G.3 asks.
  - `test_primerboard.js` (browser, 393 × 665 and 1440 × 900): **386/386 passed** in this session before the last change to the title check (it now measures the text, not the box); GitHub's `tests (board)` job passed on the pushed build. Lessons 1 to 10 played to done by taps (brace, warm-up, fire, pull and End turn included); the opponent's turn on screen (card up, no "scheming", no turn line); lesson 8 across both turns; lessons 5, 6, 7 and 10 missed once each and retried; every title line one line at 360 px ("Lesson 13 of 13 · <name>", widest 198 of 280 px).
  - Ability text: the unit card's text for every unit on every preset is identical before and after the move to `abilities.js` (972 lines compared in this session; `test_primer.js` section 10 checks card = file on every card).
  - Every check in `README.md`: GitHub's `tests (rules)`, `tests (board)`, `tests (brains)`, `tests (invariants)` and `tests (slow)` all passed on `5d5c7a0`. In this session 18 test files (the nine brain tests included) passed before I stopped the duplicate local run once GitHub's had passed.
  - **Replay hashes:** no game-key file changed (`engine.js`, `bot.js`, `brain.js`, `data.js`, `fields.js`, `watch.js`, `rng.js`, the lab's `play.js`, `order.js`, `plan.js`). My local `regress_engine.js <main board> 2 all` ran out of session time at line 258 of 264 on main's side, before this build's side started. GitHub's `version check and replay hashes` job (`regress_engine.js <board> 3`, every preset and the big formats) printed **all 28 lines identical** for `main` (`6792a4a`) and this build (`5d5c7a0`). `abilities.js` and `primer/` count as "other" board files, so it isn't a screen-only build and ran the 3-game form, not `all`. With the game key unchanged and the hashes equal, no release run should be due.

    <details><summary>The 28 hashes (this build; main prints the same)</summary>

    ```
    match3       37397ef2bd3ed86b {"turn limit, more pull damage":1,"TKO":2,"KO":1,"turn limit, draw":1,"turn limit, fewer beings lost":1}
    v1           7b25bca651c0cb31 {"turn limit, more pull damage":1,"TKO":2,"turn limit, fewer beings lost":1,"turn limit, draw":1,"KO":1}
    v2           ddbe5fc437ff4e9d {"turn limit, more pull damage":2,"KO":2,"TKO":1,"turn limit, draw":1}
    v3           26371927b53d4413 {"turn limit, fewer beings lost":1,"KO":2,"turn limit, draw":3}
    v3.1         c71e4cd12fc984b0 {"turn limit, draw":3,"turn limit, fewer beings lost":2,"turn limit, more pull damage":1}
    v3.2         f62a061d2c147d83 {"turn limit, fewer beings lost":3,"turn limit, draw":2,"turn limit, more pull damage":1}
    v3.3         e6151bf463d6c9f8 {"turn limit, fewer beings lost":1,"KO":1,"turn limit, draw":3,"turn limit, more pull damage":1}
    v3.4         ee6ce003ac760250 {"turn limit, fewer beings lost":2,"turn limit, more pull damage":1,"turn limit, draw":2,"KO":1}
    v3.5         fca989aecfaf21c9 {"turn limit, fewer beings lost":1,"turn limit, more pull damage":1,"turn limit, draw":3,"KO":1}
    v3.6         a6bf327b54f7d5a1 {"turn limit, fewer beings lost":1,"turn limit, more pull damage":1,"KO":2,"turn limit, draw":2}
    v3.7         dd3c27d9dc9aafbb {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1,"turn limit, draw":2}
    v3.8         022a298c49a02540 {"turn limit, fewer beings lost":1,"turn limit, more pull damage":1,"KO":4}
    v3.9         b3c2d4464b363ba0 {"turn limit, more pull damage":2,"turn limit, fewer beings lost":1,"KO":3}
    v3.10        0ceb5d4324aabdfe {"turn limit, fewer beings lost":2,"KO":3,"turn limit, more pull damage":1}
    v3.11        e15d49b1439a108e {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1,"KO":2}
    v3.12        0c2793601138bf16 {"KO":3,"turn limit, more pull damage":2,"turn limit, fewer beings lost":1}
    v3.11 9v9 brain11    85ad3d7e7ec1c2ae {"KO":3}
    v3.11 13v13 brain11  dc21fd7ecece7997 {"KO":2,"turn limit, more pull damage":1}
    v3.12 9v9 brain11    f0cdbe07971aba2b {"KO":3}
    v3.12 13v13 brain11  2b6e2cb3ce54e601 {"KO":3}
    v3.11 9v9 brain12    5901725c37fb9839 {"KO":2,"turn limit, more pull damage":1}
    v3.11 13v13 brain12  f8d014b884a03d21 {"KO":3}
    v3.12 9v9 brain12    fddff0fcfaa86be3 {"KO":3}
    v3.12 13v13 brain12  c3dc5092257b2135 {"turn limit, more pull damage":1,"turn limit, draw":1,"KO":1}
    v3.11 9v9 brain13    5901725c37fb9839 {"KO":2,"turn limit, more pull damage":1}
    v3.11 13v13 brain13  f8d014b884a03d21 {"KO":3}
    v3.12 9v9 brain13    fddff0fcfaa86be3 {"KO":3}
    v3.12 13v13 brain13  c54cf9489b1571bc {"KO":2,"turn limit, more pull damage":1}
    ```

    </details>
- **Baseline table (rule changes only):** n/a, no rule change.
- **Bot minimum (met / not met, with numbers):** n/a (the brief's own n/a): the lesson opponent is a script, the bot is unchanged.
- **Primer (lessons added or changed, or none):** added chapter 1 lessons 4 to 10 (`ch1.stamina`, `ch1.command`, `ch1.brace`, `ch1.block`, `ch1.special`, `ch1.flag`, `ch1.hold`). Lessons 1 to 3 unchanged (same set-ups, same checks).
- **Settings review (brain builds only):** n/a.
- **Known gaps:**
  - Lesson 1's opponent stays above the card on a phone (F053-4).
  - After an opponent turn the field's turn tag reads "North plays" behind the sheet (the turn still belongs to North); 046's sheets show "South plays" the same way, as v12-10 draws it.
- **Flags closed / opened:** closed F046-5 (lesson 5 has its own "Out of Command" missed line). Opened F053-1 to F053-4 (`flags/053.md`); the Editor ruled all four on 15 Dec (F053-1, -2, -4 as built; F053-3: lesson 7's done line reworded, built in this pull request after syncing `main` with 052).
- **Pull request:** #162.
