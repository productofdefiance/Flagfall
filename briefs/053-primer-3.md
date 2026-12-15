# Brief 053 — Primer, part 3: lessons 11 to 13 and Your first match

| | |
|---|---|
| Game version | **YY** (three lessons and a way into a first real match). Size only: the number is counted at merge. Add `releases/053.json` (`{ "brief": "053", "bump": "YY", "rules": null, "brain": null, "ui": "v14" }`) and `changelog/053.md` |
| Chat name | FF Build 053 Primer 3 |
| Lane | UI |
| Rule set | None. No rule changes |
| Date | 15 Dec 2026 (chat FF UI v4.03.00 - Primer 2; Your first match approved by the Editor the same day as Approved UI v14-14 and v14-15; lessons 11 to 13 keep their v12 screens) |
| Goal | Finish chapter 1: Deploy, Real dice and How a match ends as data on the runner, then Your first match, a real 5v5 against the computer |
| Branch | Any branch your session may push to, started from `brief/053-primer-3` |
| Flags | None to close |
| Waits on | 052 |
| Order | After 052 merges (it builds on 052's runner pieces: the opponent's `hold`, goal types, two-turn lessons). 049 (the turn-limit order) has merged, so lesson 13 teaches the rule as it now stands |

## Context
Briefs 046 and 052 built lessons 1 to 10. This brief ends chapter 1 with the three lessons about a whole match (grouped "Your first match" in the chapter list) and then the match itself. The rules for how a lesson reads are at the top of `board/primer/lessons.js` (F046-6).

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
Places are steps from the centre, as in 046 and 052. "foe" is the opponent's unit. Checked on v3.13 by the design chat (an estimate of what the check will say).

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
4. **The acceptance test** (046's copies, 052's brace copy) still passes for lessons 1 to 13 with no edit to `lessons.js`.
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
- Lessons 1 to 10 play exactly as after 052.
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

## Report back
- The result and the play link.
- Lesson 13's set-up as built on v3.13, and the squad Pick lineup chose for the first match.
- The `test_primer.js` and acceptance-test output.
- Screenshots next to their v14 and v12 artboards.
- Anything beyond the brief, and why.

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
