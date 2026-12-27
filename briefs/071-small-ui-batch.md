# Brief 071 — Small UI batch

| | |
|---|---|
| Game version | ZZ |
| Chat name | FF Build 071 Small UI |
| Lane | UI |
| Rule set | none |
| Date | 27 Dec 2026 |
| Goal | A set bot squad never outlives the setting it was made for; Breakaway's targets can be tapped in any order; nothing is lost or stuck on a trip to another screen |
| Branch | Any branch your session may push to, started from `brief/071-small-ui-batch` |
| Flags | none |
| Waits on | none |
| Order | Can start now, beside 069 (see Beside 069) |

## Context
Three repairs the Editor ruled on 26 Dec 2026. Screen only: `engine.js`, `bot.js`, `brain.js`, `data.js`, `fields.js` and `watch.js` don't change, and Game Laws 6.17 stays as written. All the faults below were reproduced on v4.13.00 in a browser (design chat, 27 Dec).

## Scope
In: the three parts below and their tests.
Out: new screen elements, new words on screen, the New game redesign (brief 072), any rule or bot change.

## What to build

### A. The bot's set squad clears with the format or the squad rule
Today, set the bot's squad (Mirror, or Pick then Done), go back to New game and choose Random: the bot still fields the set squad, and nothing says so.

1. When the format or the squad rule **changes value**, clear `App.botPicks` for both sides. Tapping the value already chosen clears nothing. Going back to the old value doesn't bring the squad back.
2. It holds for every way the value can change, not only a tap on New game:
   - Game settings' **Reset**, which puts the format back to 7v7;
   - choosing a rule set without Cavalry while on 9v9 or 13v13, which moves the format to 7v7;
   - leaving 9v9 or 13v13 with Cavalry only chosen, which moves the squad rule to Open.
   
   One helper that compares before and after is safer than a line in each place.
3. No message. The bot box on the Lineup screen already shows the squad it will field.
4. The player's own kept lineups don't change.

### B. Breakaway: targets in any order
Only on rule sets with `breakawayWeave` (v3.15 on). Older rule sets keep today's taps.

Today the ride hits targets strictly in the order tapped, and refuses a tap when that order has no path, even if another order hits the same units. In a session probe (40 crowded 9v9 and 13v13 positions on v3.17, not a lab result), of the three-target groups that some order can hit, only 46% of the tap orders work today; for two targets, 81%.

1. **Only targets tapped:** the screen finds an order that hits them all. It tries them in this preference:
   1. the order tapped;
   2. the last target tapped still the strike, the others swapped;
   3. another target as the strike: the most recently tapped one that works.
   
   Within a step, take the order closest to the order tapped, so the same taps always give the same ride.
2. **Step 3 matters.** In the same probe 16% of three-target tap orders were rescued by step 2, and 38% only by step 3; for two targets, step 3 is the only rescue (19%). So the strike is not always the last unit tapped. The red ring, the lance, the numbers and the sheet must follow the ride found, not the taps: the sheet opens on the real strike and shows its Parry or Trample.
3. **Hexes tapped too:** a tapped hex keeps its place. Targets tapped before it are hit before the ride reaches it, targets tapped after it are hit after. Targets tapped in a row, with no hex between them, may still swap as in item 1. So a hex tapped right after an enemy still chooses the side it is hit from (brief 060, item 4).
4. **What may be tapped next** follows the same rule: an enemy is ringed when the group with it added can be hit in some order. An enemy that can't be hit yet, but can once one more target is added, is still taken as a hit on the way (veiled, no sheet), as today. A tap is refused only when no order works, with today's words for the order tapped.
5. **Undo** takes off the last thing tapped, whatever its place in the ride, and works the ride out again. Keep the taps as tapped (`seq`) and derive `taps` and `strike` from them.
6. The confirmed action carries the order found, so the engine, the match record, replays and watch links need nothing new.
7. The hint, the key and every other word stay.
8. **Speed.** Three targets give at most 6 orders, and one plan takes about 0.3 ms on a session machine (7.5 ms at worst). Stop at the first order that works and keep the results for the current taps, as `spTargets` does today. Report the slowest tap over the fuzz positions.

### C. Two gaps from brief 064
1. **Units placed but not confirmed in deployment are kept.** Today they are lost on a trip to the Lineup screen from the rematch sheet, and on Continue after the page reloads.
   - Keep the placements on this phone only (`Store.local`), with the match's id and the side deploying. Put them back when deployment opens again for the same match and side.
   - Not in the match, its record, its links or a copied record.
   - Drop them on Ready, and when the match is left for good (abandoned, or replaced by a rematch).
   - Skip any placement that is no longer legal: a unit not in the squad, a hex outside the zone, a hex used twice.
   - Hot seat: the "look away" cover still goes up first. One side's placements are never shown to the other.
   - Not for lessons or watched games.
2. **The rematch sheet closes when you leave the match screen.** Today, open Rematch during a match, go Home and tap Continue: the sheet is back and the bot waits until Cancel. The same happens through Matches.
   - Leaving the match screen by any way closes the sheet over a match in progress, and the bot carries on when you come back.
   - Two things stay: the Lineup screen's back arrow during a rematch returns to the sheet with its choices as left, and a finished match's sheet behaves as now.

## Beside 069
069 (brace benefits) adds a rule set and changes the attack sheet. It can build at the same time: this brief changes no game, and 069 changes neither the taps nor New game.
- This build's Breakaway code belongs in `app/ride.js` and, for Undo, `app/overlay.js`. 069 works in `ui.js`, `abilities.js`, `app/field.js`, `app/bars.js` and `app/datasheets.js`. If you need one of those, keep the change small and say so in the Report.
- Take what the sheet says about a reaction (Parry, Trample) from the preview of the strike found. Write no amount and no ability name here: 069 changes Trample's number.
- Tests for part B use v3.15 and v3.17 by id, never "the newest".
- Whichever merges second syncs only if GitHub shows a conflict.

## Rules it touches
None change. Tests, each failing on v4.13.00 where it should:
- **A:** each of the four ways a value can change clears the squad; tapping the same value doesn't; a match started under Random after a Mirror fields the drawn squad.
- **B, on the screen:** two targets tapped in an order with no path give a ride, with the ring, sheet and reaction on the real strike; the same taps in a working order give today's ride exactly; a tapped hex keeps its place; Undo after a swap returns the earlier preview; v3.14 behaves as today.
- **B, fuzz (`test_weave_fuzz.js`, whose copy of the tap rules changes to match):** every Breakaway the board offers is accepted by the engine; every group of two that some order can hit can be tapped in both orders; for groups of three, report how many tap orders get stuck (12 of 9,672 in the probe, all needing two further targets before the first is legal; those may stay refused).
- **C:** placements survive the Lineup trip and a reload; they don't survive Ready, an abandon or a started rematch, and don't cross sides or matches; a copied record doesn't hold them; Rematch, Home, Continue shows no sheet and the bot moves; the same through Matches; the Lineup back arrow still returns to the sheet as left.

## Bot minimum
n/a: nothing the bot can do changes.

## Primer
None: the lessons are foot only and no rule changes. Check that a lesson started during deployment leaves the match's placements alone.

## Must not change
Every preset plays and replays identically, and the replay hashes equal the base's (screen-only build, no release run).

## Checks before opening the pull request
- Every check in `README.md` that a screen-only build runs.
- `test_weave_ui.js`, `test_weave_fuzz.js`, `test_quickfeatures.js`, `test_rematch.js` and `test_gamestart.js` pass, with the new cases above.

## The Editor's hands-on check
1. Mirror the bot's squad, go back, choose Random, start: the bot's squad is not yours.
2. 13v13 with a charged Light Cavalry: tap three enemies in an awkward order. It finds a ride, and the red ring shows which one is the strike.
3. Place a few units, open Rematch with Same lineups off, tap the back arrow, then Cancel: your units are still placed.
4. Open Rematch during a match, go Home, tap Continue: no sheet, and the bot plays on.

## Report back
The fuzz counts and the slowest tap (part B), and any file shared with 069.

---

## Report
*Filled in by Claude Code.*

- **What's in:** Parts A, B and C as written.
- **Breakaway counts** (`test_weave_fuzz.js`, 1,100 made-up crowded positions, half 9v9 and half 13v13, half on v3.15 and half on v3.17; a session run, not a lab result):

  | | Two targets | Three targets |
  |---|---|---|
  | Groups some order can hit | 2,544 | 1,106 |
  | Tap orders tried | 5,088 | 6,636 |
  | Work as tapped (before this build) | 85% | 51% |
  | Give a ride now | 100% | all but 4 |

  Of the three-target orders, about 16% are saved with the last tap still the strike and 33% only by striking another target. The 4 stuck ones are the kind the brief allows: the first enemy needs two more targets before any ride is legal. All 2,320 Breakaways the board built by random taps were accepted by the engine.
- **Slowest tap:** 72 ms on this machine (5 ms on average), the rings after it included. A phone is slower; not measured on one.
- **Files shared with 069:** none. This build changes `app/ride.js`, `app/taps.js`, `app/matches.js`, `app/newgame.js` and `app/core.js`. `app/overlay.js` needed no change: Undo already takes off the last tap, and the ride is worked out again from the taps.
- **Anything beyond the brief, and why:** (1) The fuzz test no longer copies the tap rules: it loads `app/ride.js` and taps through it, so test and board can't drift apart. (2) The brief's item B3 pulls two ways when two enemies are tapped and then a hex next to the second one: "targets in a row may swap", and "a hex tapped right after an enemy still chooses the side". The second wins: that enemy stays just before the hex. If the hex isn't next to it, the two may swap. (3) The shaded hexes after a tap show where the next tap can reach in any order the ride may still take.
- **Checks run and results (paste regression hashes):** Screen-only build, so no replay run: `release_files.js --keyed-same` reports the 11 game files identical to the base, and `test_game_files.js` passes. I started the hashes on both boards and stopped them part-way as redundant; the 14 rule sets reached (match3, v1, v2, v3 to v3.10) were equal. Run in the session at the quick level: rules 62 of 62, brains 13 of 13, slow 3 of 3, and all 21 board tests, among them `test_weave_ui.js` 35/35, `test_gamestart.js` 76/76, `test_quickfeatures.js` 119/119, `test_rematch.js` and `board_check.js 10`. The impossible-state games (`invariants`) were left to GitHub: they play only the unchanged game files.
- **New cases on the board from before this build:** they fail where they should: `test_gamestart.js` 7, `test_weave_ui.js` 10, `test_quickfeatures.js` 12 before it stops with the bot stuck, `test_weave_fuzz.js` 432 of 1,551 at 40 positions.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none. A lesson started during deployment leaves the match's placements alone (tested).
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):** n/a
- **Known gaps:** When the ride found strikes an enemy tapped earlier, and the field has been scrolled since, that enemy and its red ring can be off the screen; the sheet still names it and shows its reaction. The field isn't scrolled to it (not in the brief).
- **Flags closed / opened:** opened F071-1 (Reset, or a rule set without Cavalry, leaves Cavalry only chosen at 7v7).
- **Pull request:** #228, branch `claude/jolly-meitner-cwe8hk`.
