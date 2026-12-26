# Brief 065-3 — Trades

**ON HOLD, don't build (the Editor, 26 Dec 2026).** The design below is out of date: he is rethinking what counts as a trade, including trades that play out over several turns. If this build was started, stop and say so.

| | |
|---|---|
| Game version | none (tooling; no `board/` change) |
| Chat name | FF Build 065-3 Trades |
| Lane | Lab |
| Rule set | none |
| Date | 26 Dec 2026 |
| Goal | The match report shows a trade as a trade, with counts for both sides and no verdict |
| Branch | Any branch your session may push to, started from `brief/065-3-trades` |
| Flags | F065-2-1 |
| Waits on | 065 |
| Order | On hold: don't start |

## Context
F065-2-1 asked whether `warm_reach` should drop units that had just acted and had no safe hex left. The Editor's answer, 26 Dec 2026 (chat FF Main v4.11.02 - Open items): neither drop them nor list them like mistakes. He often makes that trade on purpose, and whether it was worth it depends on the situation. So the report counts what each side got and gave, and the reader judges.

**Counts only.** No points for a kill or a special, no total score, no "good" or "bad". What a unit is worth is the bot's own setting and may change; a report must stay comparable when it does.

## Scope
**In:** `warm_reach` (version 3), the report, the exam, the README, the public bank if an item changes. **Out:** which units `warm_reach` flags (the same as version 2); `wounded_reach` and its `--all` list; any other check; any screen, brain, rule or lab job; any value for a kill or a special.

## What to build
1. **Kinds.** Every `warm_reach` moment gets one of three kinds:
   - `trade`: no safe hex was still open at the turn's end, and the unit attacked, pulled or fired that turn.
   - `setup`: no safe hex was still open, and it only warmed up or braced (with or without moving).
   - `plain`: everything else (a safe hex was still open, or it only moved or did nothing).
2. **The count**, on each `trade` and `setup`. All of it from the engine's own events:
   - **Got**, by this unit in this side-turn: HP removed (never more than the target had left), units removed, and for each one whether its special was still unfired; damage to the enemy flag. For a `setup`, also whether the special it warmed was fired later, and what that did, or that it lapsed or was lost.
   - **Gave**, in the enemy's next side-turn: HP this unit lost, whether it was removed, and, if it was, whether its own special was still unfired. A special fires once a match, so an unfired one is lost with the unit.
   - **Specials count one way, for both sides:** a unit removed before it fired takes its special with it. A special the enemy fired at this unit is not counted (the Editor, 26 Dec 2026): what it did is already in the HP lost.
   - If the match ended before the enemy's next side-turn, say so; don't print zeros.
3. **The report.**
   - `plain` moments first, then a section "Trades", then "Set-ups". One line each, for example: "Trade: LM dealt 9 HP and removed LC, Breakaway unfired; then lost 16 HP and was removed, Pick Off unfired."
   - One summary line a side: how many trades and set-ups, HP dealt and lost, units removed and lost, and specials lost unfired on each side. Count each unit and special once.
   - The words "mistake", "bad", "good", "worth it" and "fair" never appear in it. Say once, in the header, what the count can't see: position, cover for the flag, and what a teammate did with the opening.
   - A folder's report counts the three kinds apart. `--json` carries the kind and every count as fields.
4. **The exam.** A run that ends in a `trade` or `setup` for the item's unit is counted as `trade` or `setup`, in columns of their own, never as `failed`. `plain` stays `failed`. In the public bank, `warm_reach` items are `plain` ones only; replace any that aren't.
5. Close F065-2-1.

## Rules it touches
None. It reads specials (6.16, 6.17), Brace, pulls and flag damage from the engine.

## Bot minimum
n/a

## Primer
None: no rule, unit or screen changes.

## Must not change
Every game, preset and replay hash. The number of `warm_reach` moments over the bank's matches (368) and the units removed that they catch (141 of 165). The other five checks' moments.

## Checks before opening the pull request
- `test_checks.js`, a made-up position for each: attacked with no way back (`trade`); warmed up with no way back (`setup`); attacked with a safe hex still open (`plain`); only moved (`plain`); an overkill hit counts only the HP the target had; a unit lost with its special unfired, and one lost after firing; an enemy removed with its special unfired, and one removed after firing; a unit removed by two trading units' hits counts once in the summary; the match ends first.
- An exam run that ends in a trade isn't `failed`.
- `test_core.js`, `self_test.js`, `test_tools.js` and `test_game_files.js` pass.
- Human match records are private: every test and example uses made-up or computer-only positions.

## The Editor's hands-on check
None. The design chat runs the report on its own records and shows him the Trades section.

## Report back
- Over the bank's 72 matches: how many of each kind, and how many of each were removed next turn.
- The summary line of three computer-only matches, as printed.

---

## Report
*Filled in by Claude Code.*
