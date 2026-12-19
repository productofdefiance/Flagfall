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
*Filled in by Claude Code (branch `claude/clever-curie-1jjwtc`, started from `brief/054-primer-3` with `main` merged in).*

- **What's in:**
  - **Runner (`board/primer/primer.js`, §A):** `start: "deploy"` (the engine's own new match, still deploying, each side the computer's Pick lineup under `setup.squad`; the player deploys first, then the opponent as the computer does); `dice: "real"` (steady dice off; the check still builds it steady); `turn: "last"` (the turn set to the format's limit before the first action; End turn plays the opponent's turn and its end, so the match ends at the limit); `at: "ownFlag"`; goals `deployed`, `attacked { unit }` and `win`; tokens `{dice}`, `{deployRings}` and the runtime `{dealt}` (read from the match's own record of the attack).
  - **Lessons 11 to 13 (`board/primer/lessons.js`, §C)** with the brief's text, under the group "Your first match". Lesson 13 `needs` fields, flagHolder and limitFlagOnly (v3.13 on), as F053-1 ruled for such lessons; "Level is a draw" is only true from v3.13.
  - **Lesson 13 as built on v3.13 (and v3.14, the same):** your HM D5, the opponent's HM D3 (on North's flag, holding it), both 20 HP, both flags 10; turn 25 of 25; opponent `hold`. The plan the check finds: move D4, attack, End turn: 2.33 damage on the flag, "turn limit, more pull damage", you win. Ending at once: "turn limit, draw". Without Attack: impossible (mustFail). No pull is offered while the flag is held.
  - **The squad Pick lineup chose (lesson 11 and the first match):** HM, HM2, HR, HA, HA2 (Heavy Melee ×2, Heavy Ranged, Heavy Anti-Cavalry ×2), the same for any seed under Heavy only; the opponent's is the same.
  - **Your first match (§B):** the chapter's last row has three states (as before; then outlined "Your first match" with Start; done, with Replay); the sheet (v14-15); Start match goes through New game's own `startMatch` with a set-up of 5v5, Heavy only, South human and first, North the computer with the default opponent ("default", today's), and South's lineup from the computer's Pick lineup. **The computer moves first, not the player** (the Editor, 18 Dec, F054-3; the brief and v14-15 say "You"): the player's first turn then has full Command (10, not the first-turn 6). The sheet's row reads "Moves first · The computer". The computer deploys first too (at once), so its units are on the field while you place yours; and its ranged units can hit your squad before your first turn (in the test match: your HR down to 14 HP, both HA to 18). A match in progress is first abandoned with New game's own question (shared now). Which match is the first match is kept on this device only (`primerFirst`), never in the record; when any match ends and is saved, the row is marked done if it is that match (so leaving and continuing later counts too).
- **Anything beyond the brief, and why:**
  - Lesson 11 has a missed line ("Not placed …") although the brief says none: every lesson must have one for the runner and the check; it can never show (the lesson can't end without Ready).
  - Starting a lesson hides any dice line still showing from the one before (it carried "Dice 7" from lesson 12 into lesson 13). Display only.
  - The board's "Abandon the match in progress?" step moved into one shared function (`abandonCurrent`) so New game and Start match ask the same way; New game behaves as before.
- **Checks run and results (paste regression hashes):** all pass.
  - `test_primer.js` (this session): **612/612** passed, every lesson on every shipped rule set: "all lessons ok" on match3 to v3.14; lesson 13 not applicable before v3.13 (needs limitFlagOnly; before v3.8 also fields, before v3 flagHolder), lessons 1 to 10 as after 053. Acceptance test (046's copies, 053's brace copy, no edit to `lessons.js`): Strength +2 and support doubled "every lesson builds, is solvable, not trivial; must-fail still fails"; Heavy hex cost halved and Stamina +1 fail exactly the three F053-2 lines and nothing else; support bonus 0 fails naming `ch1.support`; brace reduction 0 fails naming only `ch1.brace`. Lessons 12 and 13 add nothing to it.
  - `test_primerboard.js` (this session, headless browser at 393 × 665 and 1440 × 900): **531/531** passed (after F054-3), including lessons 11 to 13 played to done by tapping, lesson 12 missed once (No attack) with real dice (bar without a box; the done line names the rolled damage), lesson 13 missed once (A draw) then won at the turn limit, and Your first match: next row, Start, Back, Start, Start match opens deployment with HM HM HR HA HA, the computer moves first and your first turn has full Command, live match saved with nothing marking the primer, Fill rest live, resign puts it in Matches and marks the row done (also after a reload), Replay opens the sheet.
  - GitHub `checks` on this pull request: tests (rules), (board), (invariants), (brains), (slow), version check and replay hashes: all success. No release run: no game file changed (engine, bot, brain, data, fields, watch, rng, lab play/order/plan untouched; no new rules or brain).
  - **Replay hashes** (`regress_engine.js … 3`, from GitHub's run): `main` (a16f6db) and this branch print the same 43 lines. 5v5 by rule set: match3 37397ef2bd3ed86b · v1 7b25bca651c0cb31 · v2 ddbe5fc437ff4e9d · v3 26371927b53d4413 · v3.1 c71e4cd12fc984b0 · v3.2 f62a061d2c147d83 · v3.3 e6151bf463d6c9f8 · v3.4 ee6ce003ac760250 · v3.5 fca989aecfaf21c9 · v3.6 a6bf327b54f7d5a1 · v3.7 dd3c27d9dc9aafbb · v3.8 022a298c49a02540 · v3.9 b3c2d4464b363ba0 · v3.10 0ceb5d4324aabdfe · v3.11 e15d49b1439a108e · v3.12 0c2793601138bf16 · v3.13 d6e351a7748d27b2; the 24 9v9/13v13 brain lines (brain11 to brain14 on v3.11 to v3.13) also match. A local `regress_engine.js … 2 all` run was stopped by the session's 30-minute limit before it finished, so these numbers are GitHub's.
  - Skipped locally: the rest of the quick suite (GitHub ran it, all green).
- **Baseline table (rule changes only):** n/a, no rule change.
- **Bot minimum (met / not met, with numbers):** n/a (the brief: the first match uses today's default opponent unchanged; lessons use no bot).
- **Primer (lessons added or changed, or none):** added lessons 11 (`ch1.deploy`), 12 (`ch1.dice`), 13 (`ch1.ends`) and the finale Your first match (`ch1.first`). Lessons 1 to 10 unchanged (`lessons.js` diff touches only the header and the new entries; their checks print the same set-ups and plans as after 053).
- **Settings review (brain builds only):** n/a.
- **Known gaps:**
  - The v14 and v12 artboards aren't in this repository, so the screenshots (`briefs/img/054/`, 393 × 665) stand alone: please compare them with v14-14, v14-15 and the v12 lesson artboards yourself. `v14-14-…` and `v14-15-…` are the two new screens; `chapter1-before-lesson13` shows the old "Then: a real match" row; `chapter1-first-match-done` the row after the match.
  - "Your first match"'s row line wraps to two lines at 393 px, so that row is taller than the lesson rows.
  - Lesson 13 shows the flag and unit as display-rounded halves (7.5 and 15.5) for 7.67 and 15.33; the done line names no number, so nothing reads wrong.
  - Learn to play's chapter card says "All done" before the first match is played (F054-1: kept, by the Editor's ruling).
- **Flags closed / opened:** none closed. Opened in `flags/054.md`: F054-1 (the chapter card before the first match; closed 18 Dec, leave it), F054-2 (`{dice}` wording on a one-die rule set; closed 18 Dec, folded into the primer's dice redesign); F054-3 (the computer moves first in Your first match) opened and closed by the Editor's ruling.
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/177 (`054 UI · Primer 3 (YY)`). Play this build: https://productofdefiance.github.io/Flagfall/pr/177/
