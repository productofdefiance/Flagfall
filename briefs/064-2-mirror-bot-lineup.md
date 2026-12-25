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

### Amended by the Editor, 25 Dec 2026 (in the Code chat FF Build 064-2 Mirror, before merge)
6. **The bot box on your Lineup screen** shows the squad the bot side will field, always: header "<Side> lineup" (no "picked by you"), its UC line, its chips.
   - **The whole box opens the bot's lineup screen** (Pick when nothing is set, Edit when it is); no Pick or Edit button. A › after the title shows it opens; the corner button sits beside the title and UC line, with no gap between them (the Editor, 25 Dec).
   - **One button, top right:** **Mirror** while nothing is set (the bot's own squad, drawn from the seed exactly as Start match draws it, so it is known before the match), **Reset** once it is set (by Mirror or by Pick → Done). Mirror copies your squad (greyed and pills as item 4); Reset gives the bot its own squad back. The button opens nothing.
   - (Second amendment, same chat: the first build had a row of two buttons under the chips; the Editor found it took too much room, 25 Dec.)
7. **Reset means "back to the bot's own squad"** (the bot box's corner button). **A footer button that empties a squad reads Clear**: on your own Lineup screen (Reset before, brief 029; same behaviour) and on the bot's Pick lineup screen (Clear · Mirror · Done), where it empties the counts as before. (Third amendment, same chat, 25 Dec: the Editor first agreed the bot screen's Reset would go back to the bot's own squad, then ruled the footer buttons empty and read Clear.)
8. Mirror stays on the bot's Pick lineup screen as items 2 to 4 say.

## Rules it touches
No game rule. Pick lineup's Reset (now Clear), Done, back arrow, Edit and Clear; Start match's squad check; the bot turn lock (unchanged).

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

- **What's in:** Items 1 to 8 (6 to 8 are the Editor's amendment of 25 Dec, above). Your own Lineup footer is Clear (Reset before; it still empties your squad) and the main button. The bot box on your screen always shows the squad the bot side will field; tapping anywhere on it (or Enter) opens the bot's screen, and one 44 px button top right reads *Mirror* while nothing is set and *Reset* once it is (it opens nothing; a greyed Mirror only shows its reason). Mirror copies your pick (counts and Flagkeeper) into `App.botPicks`, with the pill *<Side> lineup now matches yours.*; Reset removes it, with the pill *<Side> picks its own lineup again.*. The bot's Pick lineup screen reads Clear · Mirror · Done: Mirror copies `App.picks[App.botReturn]` into `App.botEdit`; Clear empties it. Both Mirrors are greyed with *Pick your own units first.* or the squad check's reason. The bot's own squad comes from one function (`botOwnPick`) that draws exactly as Start match does; the test checks that a match started with nothing set fields what the box showed. Screenshots at 393 × 665 in `briefs/img/064-2/build/` (01 the box with the bot's own squad, 02 the box after Mirror, 03 the bot's screen with Reset · Mirror · Done, 04 the box at 13v13), made by `sims/shots_064_2.js`.
- **Anything beyond the brief, and why:** (1) A Reset tapped within 0.6 s of a Mirror on the box is ignored: Reset takes Mirror's spot, so a double tap would undo the copy at once. (2) The pill on the box's Reset, *<Side> picks its own lineup again.*, because the box changes only its chips and buttons. (3) Pick <Side> lineup now opens on exactly the squad the bot would field; before, it drew with the squad rule in place of the side's mix, which could differ under Open for a side saved with another mix. (4) Mirror clears a pending short-squad warning, as every other edit of the pick does. (5) The box answers Enter and Space like a button, and screen readers hear "<Side> lineup, N of M UC. Open to pick it."
- **Checks run and results (paste regression hashes):** Replay: `regress_engine.js <board> 2 all` on main's board and this one, session run: both stopped at my 20-minute cap (main's after 231 lines, this one after 234); **all 231 lines both printed are identical**, e.g. `match3 standard 9e3823bacc87624c`, `v3.5 brain17 5abba40fa91d82ad`, `v3.8 easy bdc596ffd85f50a9`. The full comparison is GitHub's "version check and replay hashes", which passed on this pull request (screen-only path: equal to main's). `test_quickfeatures.js` 96/96 on this board (after the third amendment); on main's board it fails (Mirror on your own footer, none on the bot's). Board screen tests that touch the Lineup screen or its neighbours, run here after the third amendment: `test_gamestart.js` 64/64 (updated: the box itself opens the bot's screen), `test_rematch.js` 49/49 (its footer label check now reads Clear), `test_hotseat.js` 47/47, `test_phone.js` 100/100, `test_keepscroll.js` 11/11. Skipped here: the rules, brains, slow and invariants jobs, since no rule, bot or game file changed (CLAUDE.md, Process); GitHub's checks run them all.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a (the test starts a match from a mirrored pick: both recorded lineups equal).
- **Primer (lessons added or changed, or none):** none
- **Settings review (brain builds only):** n/a
- **Known gaps:** none found.
- **Flags closed / opened:** none.
- **Pull request:** #201, branch `claude/lucid-turing-m9baxl`.
