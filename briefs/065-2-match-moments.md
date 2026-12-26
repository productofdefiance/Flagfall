# Brief 065-2 — Match moments, less noise

| | |
|---|---|
| Game version | none (tooling; no `board/` change) |
| Chat name | FF Build 065-2 Match Moments |
| Lane | Lab |
| Rule set | none |
| Date | 26 Dec 2026 |
| Goal | Three noisy checks flag only moments worth a look, without losing the real ones |
| Branch | Any branch your session may push to, started from `brief/065-2-match-moments` |
| Flags | F065-1, F065-2, F065-3, F065-4 |
| Waits on | 065 |
| Order | After 065 merges; changes no game, so it can run beside any build |

## Context
Brief 065's Report found three checks too noisy to read. The Editor ruled on its four flags on 26 Dec 2026 (chat FF Main v4.11.02 - Open items): F065-3 and F065-4 as recommended, F065-1 and F065-2 amended, because as recommended they drop real finds. Two cases show why:
- **Warm specials remove units together.** Three warm Breakaways can each hit the same 16 HP unit for about 6. None removes it alone; all three do.
- **A wounded unit that only moved gave nothing up.** It walked into reach when it could have walked somewhere safe. "Still open" at the turn's end misses it, because its move was spent.

A design chat's count on the 28 different matches in the public bank (damage by `Bot.specHit`, a rough estimate, not the engine's own):

| | Version 1 | As recommended | As ruled |
|---|---|---|---|
| `warm_reach` moments | 566 | 35 | 69 |
| of the 59 units a warm special removed | 59 | 12 | 23 |
| `wounded_reach` moments | 169 | 6 | 15 |

So even as ruled, `warm_reach` misses units that a special finished after other hits. Part 1's second list catches those.

## Scope
**In:** version 2 of `warm_reach`, `wounded_reach` and `missed_kill`; the public bank rebuilt for them; the README; the four flags closed.
**Out:** new checks; `idle`, `luck` and `lone_holder`; kills needing two units; any screen, brain, rule or lab job.

## What to build
Raise `version` to 2 in each changed check.

1. **`warm_reach` (F065-1).** Flag a unit when the enemy specials already warm and in reach of it could remove it **together**: add up what each would do to it next turn and compare with its HP.
   - Each special's damage comes from the engine, tried on a copy after the turn ends, from the best hex that unit can legally reach and still fire. One special counts once. Two may use the same hex; say so in the README under what the check can't see.
   - A Breakaway that can only hit the unit on its way still counts that hit.
   - The moment lists each special with its damage and the total against the unit's HP, and says whether the unit could have left: a legal move that turn to a hex where the total no longer removes it. Mark this and count it; don't drop the moment for it.
   - **Second list, in the report only:** units a warm special did remove next turn that the sum didn't flag. Print them under their own line, "lost to a warm special, not flagged", with their address, and count them apart. They are hindsight, so they are never exam items and never in the check's own count.
2. **`wounded_reach` (F065-2).** Leave out the flag holder. Flag a unit when the safe hex was **still open** at the turn's end, or when the unit **only moved** that turn (its actions are only `move`, `swap` or `done`). A unit that attacked, fired, warmed up or braced and has no safe hex still open goes behind the option `--all`; the report prints how many were left out. Say in the moment which of the two it is.
3. **`missed_kill` (F065-3).** Drop nothing. Mark a moment `swap` when the same attacker removed another unit that turn, and `holder` when it was holding its flag. The report counts plain, `swap` and `holder` apart, and lists plain ones first within a side-turn. `bank.js` uses the marks in place of its own test in `worthAsking`.
4. **`luck` (F065-4).** No change: it stays out of the exam. Close the flag.
5. **The public bank.** Rebuild it with version 2: still 40 items, at least 12 `certain`, all four formats, at most 2 from a match, computer-only. No `swap` or `holder` item. Read each new `certain` item by hand and bring `DROPPED` up to date, as brief 065 asked.
6. **README.** What each check now flags, what it can't see, and the `--all` option.

## Rules it touches
None. The checks read reach, movement, Stamina, Command, Vault and each special through the engine.

## Bot minimum
n/a: nothing the bot can do changes.

## Primer
none: nothing a player must learn changes.

## Must not change
- No file in `board/`, and no game-key file. `specialsafety` in `measures.js` gives the same numbers as today.
- `idle`, `luck` and `lone_holder` find exactly what they find now.
- Human match records stay private (CLAUDE.md): every example and test is made up or from a computer-only match.

## Checks before opening the pull request
- Every check in `README.md` passes.
- `test_checks.js` gains, for each: two warm specials that remove a unit only together (fires), and the same pair 1 HP short (silent); a unit removed next turn that the sum didn't flag (second list only); a wounded unit that only moved (fires), one that attacked first (only with `--all`), a holder (silent); a `swap` and a `holder` mark, each beside a plain one.
- The report on the longest 13v13 match in the bank's pool still takes 60 seconds or less on two cores.

## The Editor's hands-on check
None. A design chat runs it on its own records before the merge.

## Report back
- Moments per check over the bank's 72 matches, version 1 against version 2, and how many units removed by a warm special each version flags.
- Of 20 random moments per changed check, how many looked worth a person's time (065's reading: 4, 4 and 10). If a check still scores under 8, raise an `ASK`; don't redefine it.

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
