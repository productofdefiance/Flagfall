# Brief 065-3 — Trades

| | |
|---|---|
| Game version | none (tooling; no `board/` change) |
| Chat name | FF Build 065-3 Trades |
| Lane | Lab |
| Rule set | none |
| Date | 26 Dec 2026 |
| Goal | The match report shows every trade in one table, under the unit scorecard |
| Branch | Any branch your session may push to, started from `brief/065-3-trades` |
| Flags | F065-2-1 |
| Waits on | 065 |
| Order | Start after 065-4 (the scorecard) merges: both change `sims/moments/report.js`, and this table sits under the scorecard. It changes no game, so it can run beside any other build |

## Context
F065-2-1 asked whether `warm_reach` should drop units that had just acted. The Editor's answer, 26 Dec 2026 (chat FF Main v4.11.02 - Open items): whether such a move was worth it depends on the situation, so the report should show the trade and let the reader judge. He then defined a trade and set the table's layout. This replaces every earlier version of this brief.

**The Editor's definition.** A trade is one unit over two turns: what it deals on its own turn, and what it takes on the enemy's next turn. It must deal damage and take damage, and at least one unit must be lost.

## Scope
**In:** the trade table in `sims/moments/report.js` (one record), `--json`, the exam's `traded` column, the README. **Out:** which units any check flags; the public bank; the after-match screen; a value for a kill, a special or a unit; any verdict.

## What to build
1. **Find the trades.** For each unit and each of its side's turns:
   - **Dealt:** the damage it dealt by its own actions in that turn, to any enemy.
   - **Took:** the damage it took in the enemy's next turn, from any enemy.
   - It is a trade if both are above 0 and at least one unit was removed by those hits: an enemy it hit, or the unit itself.
   - A loss two or more turns later is not part of it. A teammate hit instead is not part of it. A turn the match ended in, or that was never answered, makes no trade.
2. **Join trades that share a hit.** Two trades that contain the same hit become one row, and so on through the chain. Each hit then counts once, so nobody's loss appears twice.
3. **The table**, one for the match. Made-up example:

   | You lost | HP | Turn | HP | Bot lost |
   |---:|---:|:---:|:---|:---|
   | | 5.5 | 2 | 16 | **LM** |
   | **LC2** | 18 | 2–3 | 4 | **LM2, LA** |
   | **LC** | 13 | 6–7 | 18.5 | **LR2** |
   | **2 units** | **36.5** | **Total** | **38.5** | **4 units** |

   - The turn is the middle column. HP is on the inside, the units removed on the outside, each in the order they fell. A side that lost no unit gets an empty cell.
   - Left is the human, right the opponent. With two bots or two humans, South is left and North right, and the headings say so.
   - Rows are ordered by first turn, then by first hit. A row that spans turns shows both ends.
   - HP is damage taken in that row by that side: overkill not counted, shown to the nearest half. Damage to a side's flag is added as `9 + flag 3`. Totals are rounded from the exact sum.
   - One line under the table names every unit lost outside a trade, with its turn. The units in the Total row plus that line equal the units lost in the scorecard.
   - It never says who started a trade, and never "good", "bad", "mistake", "worth it" or "fair".
4. **`--json`:** each row with its trades (unit, side, turn, dealt, took), exact numbers.
5. **The exam.** In a `warm_reach` item, when the brain's unit is flagged but dealt damage in that turn, count the run as `traded`, in a column of its own, not as `failed`. Whether the enemy's reply would have made it a full trade isn't known at that point, and the README says so. The other checks' results don't change.
6. Close F065-2-1 with the Editor's answer.

## Rules it touches
None. It reads hits, specials (6.16, 6.17), pulls and flag damage from the engine.

## Bot minimum
n/a

## Primer
None: no rule, unit or screen changes.

## Must not change
Every game, preset and replay hash; every check's moments and counts; the scorecard and the COUNTS lines.

## Checks before opening the pull request
- Made-up positions: a kill for a kill; damage for a kill, and the reverse; damage both ways with nobody lost (no trade); a unit lost two turns after its kill (no trade); a kill never answered; a teammate hit instead; an overkill hit; one special that removes three units; three trades in a chain (one row, each hit once); two trades in the same turns with no shared hit (two rows); the match ending before the reply.
- In every one of the bank's 72 matches: no hit is in two rows; units in the Total row plus the line under the table equal the units lost.
- An exam run whose flagged unit dealt damage is `traded`; one that only moved or warmed up is still `failed`.
- `test_core.js`, `self_test.js`, `test_tools.js` and `test_game_files.js` pass.
- Human match records are private: tests and examples use made-up or computer-only positions.

## The Editor's hands-on check
None. The design chat shows him the table of his next game.

## Report back
- Over the bank's 72 matches: trades, rows after joining, the longest row in turns, and units lost outside a trade. If any row spans more than four turns, print one: joining may be going too far.
- The table of one computer-only 13v13 match, as printed.

---

## Report
*Filled in by Claude Code.*
