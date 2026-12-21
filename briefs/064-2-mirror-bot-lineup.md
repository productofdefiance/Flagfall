# Brief 064-2 — Mirror moves to the bot's lineup screen

| | |
|---|---|
| Game version | ZZ (a screen fix to brief 064) |
| Chat name | FF Build 064-2 Mirror |
| Lane | UI |
| Rule set | none |
| Date | 21 Dec 2026 |
| Goal | Mirror sits where the Editor picks the bot's squad, not on his own. |
| Branch | Any branch your session may push to, started from `brief/064-2-mirror-bot-lineup` |
| Flags | none |
| Waits on | 064 |
| Order | can start now (064 merged as v4.11.00) |

## Context
Brief 064 put Mirror in the footer of the human's own Lineup screen ("Your lineup": Reset, Mirror, Start match). The Editor played it on v4.11.00 (21 Dec 2026): he looks for it on the bot's lineup screen, the one "Pick North lineup" opens ("North lineup": Reset, Done). His ruling: it goes there, not on his own screen. Settled in chat FF UI v4.10.00 - Quick features.

## Scope
In: moving Mirror from the human's Lineup footer to the bot's Pick lineup footer, with what it copies into. Out: anything else on either screen; the Rematch item; hot-seat; a rematch's Lineup screen.

## What to build
1. **The human's Lineup screen** goes back to its footer before 064: Reset (flex 1) and the main button (flex 2). No Mirror there.
2. **The bot's Pick lineup screen** (`App.lineupMode === "bot"`, title "<Side> lineup", footer Reset and Done) gets **Mirror** between them: Reset, Mirror, Done at 1 : 1 : 2, labels never wrap at 393 px (as 064 built it). It shows whenever this screen shows (it is only reachable with one bot side and a squad rule other than Random).
3. **A tap** sets the pick on this screen (`App.botEdit`) to an exact copy of the human's pick it was opened from (`App.picks[App.botReturn]`): every unit count and the Flagkeeper. The screen redraws with the copied counts and UC pips, and stays open; the pill says **North lineup now matches yours.** (the bot side's name), 3 seconds. Done keeps it, as any pick here (the bot box on the human's screen then shows "picked by you" with Edit and Clear); the back arrow throws it away, as today. One copy per tap; Mirror again copies again.
4. **Greyed** (`dis`, `aria-disabled`) while the human's pick is empty or blocked by the squad rule; a tap then shows the reason in the pill: **Pick your own units first.** (empty; the wording changes from 064's because this screen is the bot's) or the squad check's own reason (blocked). A short squad may be mirrored; Done's short-squad second tap is unchanged.
5. **Tests:** update `board/tests/test_quickfeatures.js`: Mirror absent from the human's footer in every case; present on the bot's Pick lineup; after a tap `App.botEdit` equals the human's pick unit for unit and keeper; Done stores it in `App.botPicks`, the back arrow doesn't; greyed with the right pill when empty or blocked; a started match records both lineups equal.

## Rules it touches
No game rule. Pick lineup's Reset, Done, back arrow, Edit and Clear; Start match's squad check; the bot turn lock (unchanged).

## Bot minimum
n/a: nothing the bot can do changes.

## Primer
none: no rule or action a player must learn changes.

## Must not change
Every preset plays and replays identically; replay hashes equal main's (screen-only path). The Rematch item and everything else 064 built stay as built.

## Checks before opening the pull request
- Every check in `README.md` passes; `test_quickfeatures.js` fails on main's board (Mirror on the human's footer) and passes on yours.
- Screenshots at 393 × 665: the human's Lineup footer (two buttons), the bot's Pick lineup footer with Mirror, the same screen after a tap.

## The Editor's hands-on check
New game against the bot, pick your squad, Pick North lineup, Mirror, Done, Start match: North deploys the same units.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none
- **Settings review (brain builds only):** n/a
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
