# Brief 064 — Quick features: Rematch from the game menu, Mirror on the Lineup screen

| | |
|---|---|
| Game version | YY (two new screen features; no rule, no brain) |
| Chat name | FF Build 064 Quick Features |
| Lane | UI |
| Rule set | none |
| Date | 20 Dec 2026 |
| Goal | Start a rematch without finishing the game, and give the bot your exact squad in one tap. |
| Branch | Any branch your session may push to, started from `brief/064-quick-features` |
| Flags | none |
| Waits on | none |
| Order | can start now, alongside 062 and 063. Screen only. 055 (waiting on 062) also edits the Lineup screen's UC counts: whichever merges second syncs once. |

## Context
The Editor's asks (Dev Handover, Roadmap, Open questions, UI asks (a) and (b)), settled with him in chat FF UI v4.10.00 - Quick features, 20 Dec 2026 ET. Not drawn on a canvas: both reuse screens already approved (the rematch sheet, Approved UI v7, brief 029; the Lineup screen and Pick lineup, brief 030), so this brief carries every word and placement and nothing needs his eye first.

## Scope
In: §A and §B below, their tests. Out: any rule, brain, engine or replay change; the end-of-match Rematch (unchanged); hot-seat Mirror; Mirror on a rematch's Lineup screen; a Match/Mirror toggle that keeps following your edits.

## What to build

### A. Rematch in the game menu
1. **The item.** In the Options menu (`board/app/bars.js`, `renderMenu`), a new item **Rematch** with the existing `replay` icon (the primer's looping arrow, `board/app/primer.js`). It sits below the separator, directly above *"<Side> surrenders"*, in plain style (not `danger`: red stays for Surrender). Action name `menu-rematch`.
2. **When it shows.** Whenever a match is in progress: phase `deploy` or `play`, on either side's turn (including the bot's turn and hot-seat), never when the match is over, and never in a primer lesson (`App.lesson`). Your first match (brief 054) is a real match and shows it. Surrender's own rule is unchanged (only on a human's turn in play), so on the bot's turn the separator shows with Rematch alone under it.
3. **Tapping it** closes the menu and opens the same rematch sheet the end of a match opens (`rematchSheet()`, `rematchHtml`): the same three Yes/No switches, the same help lines, the seed and Copy, all defaulting to Yes. Nothing on the sheet changes.
4. **While the sheet is open over an unfinished match,** the bot starts no new move (a bot turn in progress finishes its current animation and then holds); Cancel or the sheet's Escape closes the sheet and the game carries on where it was, bot included. Cancel never shows the end-of-match sheet here (today `rm-cancel` returns to it).
5. **The confirm.** When the player taps the sheet's go button (*Start rematch* or *Next: Lineup*) over an unfinished match, first the board's confirm box, the same as New game's:
   - Title: **Abandon the match in progress?**
   - Line: **It is saved under Matches as unfinished.**
   - Buttons: Cancel, and **Abandon and rematch** (`danger`).
   Cancel there leaves the sheet open with the choices as set. A rematch from a finished match asks nothing (as today).
6. **The match left.** It is saved under Matches as unfinished exactly as New game's `abandonCurrent()` saves it (same record, same `how`), at the moment the rematch starts (in `startRematch`, after the Lineup screen if the player went there). Backing out of the Lineup screen (its top arrow, `rematch-back`) returns to the sheet with the old match untouched and still live; nothing is saved as abandoned until the rematch actually starts.
7. **The new match** is built by `rematchOf` from the match left, exactly as from a finished one: same rule set, format, players, brains, names and view; Same lineups / sides / dice as chosen. *Same dice: Yes* reuses the left match's seed, so the rolls repeat from the start.

### B. Mirror on the Lineup screen
1. **The button.** In the Lineup screen's footer (`board/app/lineup.js`, `renderLineup`), between **Reset** and the main button: **Mirror**, plain style. Footer flex 1 : 1 : 2 (Reset, Mirror, main button). Labels never wrap; check at 393 px. Action name `lineup-mirror`.
2. **When it shows.** Only where the Pick-lineup box shows today: the human's last Lineup screen of a New game with exactly one bot side and a squad rule other than Random (`botSide()` returns a side). Everywhere else (hot-seat, two bots, Random, a rematch's Lineup screen, the bot's own Pick lineup screen) the footer stays Reset and the main button, as today.
3. **Tapping it** sets the bot side's pick for this game (`App.botPicks[side]`) to an exact copy of the player's current pick: every unit count and the Flagkeeper. The bot box below the rows then shows it, as a hand pick does today: *"North lineup: picked by you"*, its UC line, its chips, Edit and Clear. Clear undoes it. The board's dark pill above the footer says **North lineup now matches yours.** (the bot side's name) for 3 seconds.
4. **One copy per tap.** Editing the player's own pick afterwards does not change the bot's; tapping Mirror again copies again. Nothing new is stored beyond today's `App.botPicks`.
5. **Greyed** (`dis`, `aria-disabled`) while the player's pick is empty or blocked by the squad rule; tapping it then shows the reason in the pill: **Pick your units first.** (empty) or the squad check's own reason (blocked). A short squad may be mirrored; Start match's existing short-squad second tap is unchanged.
6. **Replay.** The bot's lineup goes into the match record as every picked bot lineup already does; nothing new to record.

## Rules it touches
No game rule. Screen behaviour each needing a test: New game's abandon (unchanged wording and save); the end-of-match Rematch (unchanged: Cancel still returns to the end sheet, no confirm); the rematch's Lineup back arrow; Pick lineup's Edit, Clear and Done; the squad check on Start match (a mirrored lineup passes the same rule as the player's); the bot's turn lock (`BOT_TURN_LOCKED`: Rematch is not in it, Surrender stays in it).

## Bot minimum
n/a: nothing the bot can do changes. The bot plays a mirrored lineup like any picked one.

## Primer
none: no rule or action a player must learn changes.

## Must not change
Every preset plays and replays identically; replay hashes equal main's (057's screen-only path). The end-of-match sheets, New game, Matches and the Lineup screen read as today except for the two additions. Your first match's row in Learn to play is done only when that match ends; a rematch started from it leaves the row as it was.

## Checks before opening the pull request
- Every check in `README.md` passes.
- Screen tests: (A) the menu shows Rematch in deploy and play on both sides' turns and not when over or in a lesson; the confirm appears only over an unfinished match; after the rematch starts, the left match is in Matches as unfinished and the new match's lineups, sides and seed follow the switches; backing out of the Lineup screen leaves the old match live and unsaved; Cancel resumes, and the bot holds while the sheet is open. (B) Mirror shows only with one bot side and a non-Random rule; after a tap the bot pick equals the player's pick unit for unit and keeper; the started match's record holds both lineups equal; greyed with the right pill when empty or blocked.

## The Editor's hands-on check
On the phone: (1) mid-game against the bot, open the menu, Rematch, Start rematch, Abandon and rematch: a fresh game starts and the old one is in Matches as unfinished; (2) New game against the bot, pick a squad, tap Mirror, Start match: North deploys the same units.

## Report back
Screenshots at 393 × 665 of: the menu with Rematch (your turn and the bot's), the confirm, the Lineup footer with Mirror, the bot box after Mirror.

---

## Report
*Filled in by Claude Code.*

- **What's in:** §A and §B as written. **A.** *Rematch* (looping arrow, plain) in the Options menu under the separator, directly above Surrender, in deploy and play on either side's turn (alone under the separator on the bot's turn), never once over or in a lesson; it opens the unchanged rematch sheet. While that sheet is open over a match in progress the bot starts no new think and lands nothing (a move it was playing finishes, then it holds); Cancel and Escape go back to the game (an end-of-match rematch's Cancel still returns to the end sheet). The go button over a match in progress first shows *Abandon the match in progress?* / *It is saved under Matches as unfinished.* / *Abandon and rematch* (danger) / Cancel; Cancel keeps the sheet as set. The match left is filed by the same code New game uses (`fileAbandoned`, now shared with `abandonCurrent`: same record, same `how`), only inside `startRematch`, so the Lineup screen's back arrow leaves it live and unfiled. **B.** *Mirror* between Reset and the main button (1 : 1 : 2, no wrap at 393 px) on the human's last Lineup screen when `botSide()` gives a side; a tap copies the pick (counts and keeper) into `App.botPicks[side]`, the bot box shows it as a hand pick, the pill says *<Side> lineup now matches yours.*; greyed with *Pick your units first.* or the squad check's own reason. Screenshots at 393 × 665: `briefs/img/064/build/` (01 Lineup footer, 02 bot box after Mirror, 03 menu on your turn, 04 the sheet mid-game, 05 the confirm, 06 menu on the bot's turn); `sims/shots_064.js` makes them.
- **Anything beyond the brief, and why:** (1) While the rematch sheet is open over a match in progress, the field takes no taps and play and deploy buttons do nothing (desktop shows them beside the sheet). Without it a player could keep playing under the sheet, and the first action would close it. (2) Backing out of the Lineup screen for a rematch asked for during deployment brings back the deploy bench (`beginDeploy`, as Continue does); without it the bench was empty. (3) `replayState(m)` split out of `rebuild()` so `startRematch` can file the left match from its record; `rebuild()` behaves as before.
- **Checks run and results (paste regression hashes):** Session run, 21 Dec. `tools/run-tests.js --level quick`: every test up to `self_test.js` passed (90 pass lines, 0 fails); my session's 25-minute cap stopped the run at `board_check.js`, which I then ran alone: 11 games, 0 different. `invariants-check.js 30`: OK. After a late fix in `taps.js` (the deploy-bench back arrow), re-ran `test_quickfeatures.js` 67/67, `test_rematch.js` 49/49 and `test_gamestart.js` 64/64. `test_quickfeatures.js` fails on main's board (no Rematch item). Replay: `regress_engine.js <board> 2 all` on main's board and this one: **all 190 lines identical** (every rule set and brain, newest preset included; whole output sha256 `b8499a48dbfeda5b…` on both), e.g. `match3 standard 9e3823bacc87624c`, `v3.5 brain17 5abba40fa91d82ad`, `v3.6 standard 7cef7428821f4b6f`. No game file changed, so no release run. `sims/screens/compare.js` main vs this board: 49 of 52 shots identical; the 3 that differ are the Options menu (phone and desktop: the new Rematch row) and the desktop Lineup with a unit card open (Mirror in the footer behind the dim), as intended.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a (nothing the bot can do changes; it plays a mirrored lineup as any picked one: the test starts one and both recorded lineups are equal).
- **Primer (lessons added or changed, or none):** none
- **Settings review (brain builds only):** n/a
- **Known gaps:** Units placed but not yet confirmed in deployment are lost when the player goes to the Lineup screen and back (the same as Continue after leaving a match). Opening Home while the sheet is up and then Continue brings the match back with the sheet still open (the bot keeps holding until Cancel).
- **Flags closed / opened:** none.
- **Pull request:** see the pull request on branch `claude/lucid-turing-m9baxl`.
