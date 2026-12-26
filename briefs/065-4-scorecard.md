# Brief 065-4 — Unit scorecard

| | |
|---|---|
| Game version | none (tooling; no `board/` change) |
| Chat name | FF Build 065-4 Scorecard |
| Lane | Lab |
| Rule set | none |
| Date | 26 Dec 2026 |
| Goal | Every match report opens with a cricket-style scorecard for each side |
| Branch | Any branch your session may push to, started from `brief/065-4-scorecard` |
| Flags | none |
| Waits on | 065 |
| Order | Can start now; changes no game, so it can run beside any build. Brief 065-3 (trades) is on hold and not needed |

## Context
The Editor wants to read a match the way cricket's batting and bowling cards are read: when each unit fell, to whom, and what it did. He set the layout on 26 Dec 2026 (chat FF Main v4.11.02 - Open items). Build it exactly; he has already cut what he doesn't want.

## Scope
**In:** the scorecard in `sims/moments/report.js` (one record), in `--json`, and in the README. **Out:** the after-match screen on the board (a separate design round); trades; the six checks, the exam and the bank; any score, rating or verdict.

## What to build
1. **One table a side**, the winner's first, before the moments. Heading: the side, who played it, and how it ended ("South (human): won by KO, 1 lost"). Made-up example:

   | Unit | Turn lost | By | Damage taken | Damage dealt (kills) |
   |---|---|---|---|---|
   | LC | 3 | LA2 | 18/18 | 24 (1)* |
   | HC | – | – | 23.5/25 | 14 (1)* |
   | HM ⚑ | – | – | 6/20 | 33 (3) |
   | **Total** | **1 lost** | | **47.5** | **71 (5)** |

   One line under the tables: "* special fired · ⚑ held the flag · damage dealt includes the flag".
2. **Order:** by the order the units fell, also within one turn. Units never lost come last, most damage taken first.
3. **Turn lost** and **By:** the turn, and the enemy unit whose action or answer removed it. Both show "–" for a unit never lost. Never write "not out": the dash says it.
4. **Damage taken:** HP lost over the unit's starting HP, as `23.5/25`. Never more than the HP the unit had left, so overkill isn't counted. If the flag took damage while this unit held it, add it: `20/20 + flag 10`.
5. **Damage dealt (kills):** HP removed, overkill not counted, plus damage to the enemy flag from pulls and from hits on its holder. Every way of dealing it counts for the unit that dealt it: attacks, specials (each unit hit), pulls, and any answer in the enemy's turn. A star after it means the unit fired its special. Warming up alone earns no star.
6. **⚑:** the unit that held its side's flag at the end of the most side-turns (a tie: the later holder). Under a rule set with a designated Flagkeeper, that unit instead. No mark if nobody ever held it.
7. **Numbers:** kept exact, shown to the nearest half. Totals are rounded from the exact sum, never summed from rounded rows.
8. **`--json`:** the same rows as fields, exact numbers, with HP and flag damage apart, and each unit's special as fired, warmed only, unused, or none.

## Rules it touches
None. It reads removals, specials (6.16, 6.17), pulls and the holder's pooled flag from the engine.

## Bot minimum
n/a

## Primer
None: no rule, unit or screen changes.

## Must not change
Every game, preset and replay hash; every check's moments; the report's existing COUNTS lines.

## Checks before opening the pull request
- In every one of the bank's 72 matches: one side's damage taken plus flag damage equals the other side's damage dealt; kills equal the units the other side lost; each side's damage by type equals the report's own COUNTS line. If something in the engine deals damage that belongs to no unit, say so in the Report rather than forcing the sum.
- `test_checks.js` or a new test, with made-up positions: overkill; one special that removes two units (order and kills); a hit on a holder split between HP and flag; a pull; a special warmed but never fired (no star); a holder that changes mid-match.
- `test_core.js`, `self_test.js`, `test_tools.js` and `test_game_files.js` pass.
- Human match records are private: tests and examples use made-up or computer-only positions.

## The Editor's hands-on check
None. The design chat shows him the scorecard of his next game.

## Report back
The scorecard of one computer-only 13v13 match, as printed, and the result of the 72-match check.

---

## Report
*Filled in by Claude Code.*
