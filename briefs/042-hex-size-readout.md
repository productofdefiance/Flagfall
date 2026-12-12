# Brief 042 — Hex size readout (a tuning tool for the Editor), and Format on the New game screen

| | |
|---|---|
| Game version | **ZZ** (screens only). Size only: the number is counted at merge. Add `releases/042.json` (`{ "brief": "042", "bump": "ZZ", "rules": null, "brain": null, "ui": null }`) and `changelog/042.md` |
| Chat name | FF Build 042 Hex Sizer |
| Lane | UI |
| Rule set | None. No game file changes, so no release run; replay hashes must stay identical |
| Date | 11 Dec 2026 (chat FF Roadmap v3.25.00); same evening: switched on from Settings instead of the page address (the Editor). 12 Dec: Format moved onto the New game screen, folded in here (the Editor) |
| Goal | A live readout of the hex size on screen, switched on and off in the in-match Settings screen, so the Editor can find the hex size he likes on each phone and desktop he plays on, as a number. And the match format chosen on the New game screen itself, not in Game settings |
| Branch | Any branch your session may push to, started from `brief/042-hex-size-readout` |
| Flags | None to close. Open new ones in `flags/042.md` |
| Waits on | 012 |
| Order | 012 and 012-2 merged. Start after 041 (pull request #120) and 012-3 (pull request #121) merge: all three edit `board/app.js`, so each one open at once adds a sync. Must merge before the `app.js` split |

## Context
The Editor wants to fine-tune how big a hex is on the screen he is using, phone and desktop, by zooming and reading the size as he goes. Today the default zoom is a rule, not a size: a phone opens at the field's width (7v7's 9 columns, the view capped at 560 px wide; 9v9 and 13v13 open with 7v7's hexes, brief 012 decision D), a desktop opens on the whole field, desktop "zoom in" is 100 px hexes, a pinch reaches 120 px, and hexes under 50 px show icons only (brief 018 §8). `board/app.js` already computes the size: `hexPx() = 2 * R * curK()`, a hex's width corner to corner, in CSS pixels. This brief only shows that number. Changing any default is a later decision, made from what he reads here.

## What to build
**Part A: the hex size readout.**

1. **A switch in the in-match Settings screen** (`renderPrefs`, brief 039 §11.4). A new group under ANIMATIONS (and under HOT SEAT when that shows): group title `FIELD`, label `Hex size`, the same two-way segmented control the screen already uses, `Off` and `On`, Off by default. Hint under it: `Shows the hex size on the field as you zoom.` Kept on this phone only, like Animation speed (`Store.local("hexSize")`): in no match, link, record or replay. No address parameter.
2. **One line, in a small pill:** `Hex 56 px · view 393 × 665 · ×3 · 9v9 · default` where:
   - `Hex 56 px` is `hexPx()` rounded to a whole pixel (corner to corner, the same measure as "100 px hexes");
   - `view 393 × 665` is the field area's size in CSS px (`viewBox()`);
   - `×3` is `window.devicePixelRatio` (two decimals if not whole);
   - `9v9` is the match's format;
   - the last word is the zoom state: `default` (no zoom chosen), `in`, `out`, or `custom` (pinch, wheel or a deployment fit).
3. **Live.** It updates on every change of zoom or size: pinch, wheel, the zoom button, the + and − keys, a resize or rotation, the deployment fit, a new match or format. Hook it to `applyZoom()` so nothing is missed. Switching it on in Settings shows it as soon as the field is back.
4. **Placement.** The field area's top-left corner, inside the field, 12 px text on a translucent dark pill. It never covers the scoreboard, the turn tag, the field buttons (bottom right), the unit bar or an open sheet; if it would meet the turn tag, it sits just below it. Same on phone and desktop. It shows in play and deployment.
5. **Tap to copy.** A tap on the pill copies its line to the clipboard and shows "Copied" for 1 s, so the Editor can paste his numbers into a chat. Only the pill takes the tap; the field under it behaves as before.

**Part B: Format on the New game screen** (the Editor, 12 Dec). Since Cavalry (v4.00.00) the format decides the field, the turn limit, Command and whether the Cavalry-only squad rule is open, so it is the biggest set-up choice and no longer belongs behind the settings line.

6. **New game (`renderSetup`).** A `FORMAT` block is the first block on the screen, above North: the same segmented control Game settings uses today (`5v5 Blitz · 7v7 · 9v9 · 13v13`, same labels, same disabled rule and hint when a rule set has no mounted units), with a one-line hint under it giving the field's turn limit, e.g. `35 turns per player.` (`E.turnLimitFor`). Choosing a format does exactly what it does today (including turning Cavalry only back to Open when the format can't take it, and the squad rules hint).
7. **Game settings (`view-settings`).** The Format field leaves the MATCH group; Rule set, Overtime and Rounds stay. The Rule set hint keeps naming the turn limit at the chosen format. The note at the top reads: `Kept for your next game. Format, sides, moves first and squad rules are on the New game screen.`
8. **The settings line** on New game (`settingsLine`) no longer lists the format (it is on the screen now); the rest is unchanged, bold-when-different included.
9. Nothing else moves: the stored choice (`App.setup.format`, kept on this device), Reset in Game settings (still resets the format to 7v7), the Home menu's "New game" sub-line, links, records and replays are unchanged.

## Screens
No design round: a tuning switch in the existing Settings screen's style, plus a plain readout (the Editor, 11 Dec); Format moves as it is, built from this description (the Editor, 12 Dec), judged at the hands-on check. Players can see the switch; whether it stays, moves to a developer section or goes is decided before any public release.

## Must not change
- Any game file (engine, bot, brain, data, fields, watch); replay hashes identical for every preset and brain.
- With the switch Off: every approved play screen pixel-identical (screenshot compare at 393 × 665 and 1440 × 900). The in-match Settings screen gains only the new group. New game and Game settings change only as Part B says.
- Zoom behaviour, limits and defaults.

## Checks before opening the pull request
- A test that the readout's number equals `hexPx()` at default, in and out, at 393 × 665 and 1440 × 900, for 5v5, 7v7, 9v9 and 13v13.
- A test that the switch is Off on a fresh phone, is remembered across a reload, and never appears in a match record or link.
- A test that choosing each format on New game sets the same match as choosing it in Game settings did before (field, turn limit, Command, squad rule reset), and that Reset still returns 7v7.
- Screenshots at 393 × 665 and 1440 × 900: New game with the Format block (7v7 and 13v13 chosen), Game settings without it; the in-match Settings screen with the new group; the field with the readout On (default, in, out, a mid-pinch value) and Off (unchanged).
- The usual quick checks; `version check and replay hashes` green.

## The Editor's hands-on check
In a match, open Settings and turn Hex size On, on your phone and on desktop. Pinch, wheel and tap the zoom button: the number follows. Rotate the phone: it updates. Tap the pill and paste: the line comes through. Reload: still On. Turn it Off: the pill goes. On New game, Format is the first thing on the screen; pick 13v13, then Cavalry only is open; pick 7v7 and it goes back to Open. Game settings no longer shows Format.

## Report back
Result, play link, the default hex size per format at 393 × 665 and 1440 × 900 (a small table), anything beyond the brief and why.

Note for the Report: the number is in CSS pixels. The same CSS size looks about the same physical size across phones; a browser cannot reliably report millimetres, so the brief does not try.

## Report

**Result.** Built as briefed; the pill's place was changed by the Editor after review (F042-1, closed). Screens only: no game file changed, so no release run; replay hashes identical (below). With the switch Off the play screen is byte-identical to `main` at 393 × 665 and 1440 × 900 (7v7 and 13v13).

**Branch.** `claude/funny-gates-wa6nsb`, started from `brief/042-hex-size-readout` with `main` merged in (041, 012-2, 012-3 all in). Pull request #127.

**Default hex size per format** (corner to corner, CSS px; the "in" and "out" columns are what the zoom button gives; the phone's "in" is its default view):

| Screen | Format | Default | In | Out |
|---|---|---|---|---|
| 393 × 665 | 5v5 | 68 | 68 | 27 |
| 393 × 665 | 7v7 | 54 | 54 | 24 |
| 393 × 665 | 9v9 | 54 | 54 | 20 |
| 393 × 665 | 13v13 | 54 | 54 | 18 |
| 1440 × 900 | 5v5 | 50 | 100 | 50 |
| 1440 × 900 | 7v7 | 45 | 100 | 45 |
| 1440 × 900 | 9v9 | 37 | 100 | 37 |
| 1440 × 900 | 13v13 | 34 | 100 | 34 |

The phone's field area is 393 × 402 in a match (the scoreboard, unit bar and action panel take the rest), not 393 × 665. The number is in CSS pixels: the same CSS size looks about the same physical size across phones; a browser can't reliably report millimetres, so nothing here tries.

**Part A, the readout.**
- In-match Settings: a FIELD group (under ANIMATIONS, and under HOT SEAT when that shows), Hex size Off/On, Off by default, the brief's hint. Kept with `Store.local("hexSize")` on this device only; not in the match, its record, the set-up, a link or the address (tested).
- The pill reads `Hex 54 px · view 393 × 402 · ×3 · 7v7 · default`. It is refreshed from `applyZoom()`, so pinch, wheel, the zoom button, + and −, a resize or rotation, the deployment fit and a new match all update it. A tap copies the line and shows "Copied" for 1 s; the tap doesn't reach the field (the pill has its own listener, so it doesn't even cancel a pending End turn confirm).
- **Zoom word:** `default` whenever no zoom is chosen. The zoom button sets "no zoom" when it lands on the default view, so on a phone the button's "in" reads `default` and on desktop its "out" reads `default`; `in` and `out` show when the button lands on the other one. A pinch, the wheel or the deployment fit reads `custom`, unless it lands exactly on the in or out size.
- **Placement (F042-1, closed):** first built at the top left under the corner button (Options on a phone, the log on desktop), since a pill at the very top would have jumped between three heights. The Editor (12 Dec, after review): just above the unit preview. Now: the field's bottom left, 46 px up, on phone (directly above the unit bar) and desktop (the field's bottom left; the unit bar is in the right-hand column there). 46 px puts it just over the "more field below" chip (10 to 40 px up), which the pill would otherwise cover on a phone. It sits under the sheet, scrim, log and hot-seat cover, and under the aiming hint ("Tap a target", 52 px up, centred): while that hint shows, the hint covers part of the pill.

**Part B, Format on New game.**
- FORMAT is the first block on New game, with the Game settings control unchanged: labels `5v5 · 7v7 · 9v9 · 13v13`, the same disabled rule and hint for a rule set without mounted units. The brief writes "5v5 Blitz", but Game settings showed "5v5" and the brief also says "same labels", so I kept "5v5". The hint gives the turn limit (`35 turns per player.`, from `E.turnLimitFor`).
- Choosing a format does what Game settings did: it saves the set-up and turns Cavalry only back to Open when the format can't take it. The test plays each format and squad rule both ways (the old Game settings path and the new New game button) and compares the match options, field columns, turn limit, Command and squad rule: identical.
- Game settings: Format gone from MATCH, the note updated as briefed, and the Rule set hint still names the turn limit at the chosen format. Reset still returns 7v7 (tested, including the copy kept on the device).
- The settings line no longer lists the format. "Different from your last game" bolding is unchanged for the rest. A game started before this build remembers a format item, which is now simply ignored.

**Tests.**
- New `board/tests/test_hexsize.js` (quick, browser), 93 checks: readout = `hexPx()` at default/in/out for all four formats at both sizes; the line's view, ratio (×2.63 at 2.625), format and zoom word; a pinch-like zoom, the wheel and a rotation update it; Off on a fresh phone, kept across a reload, never in the match, record, set-up or address; the pill sits at the field's bottom left just above the unit bar and clashes with nothing in play or deployment; a tap copies (clipboard read back), shows Copied for 1 s and changes nothing on the field; Off removes it; Format on New game equals the old Game settings path; Cavalry only resets; Reset gives 7v7.
- `test_gamestart.js` updated for the move: six blocks on New game, FORMAT first, the settings line without the format, no Format in Game settings and the new note, Reset back to 7v7.
- Screenshots: `briefs/img/042/build/` (`sims/shots_042.js`), phone and desktop: New game at 7v7 and 13v13, Game settings, in-match Settings Off/On, readout default/in/out/mid-pinch/Copied, 13v13 default, and the field with the readout Off.

**Checks run in this session.**
- Board and rules quick jobs (`run-tests.js --level quick --job board,rules`): 52 of 52 pass, `test_hexsize.js` and `test_gamestart.js` included. `test_version.js` failed once only because my local stamp predated my own commit; re-stamped, 41/41 pass.
- Brain jobs not run here (slow, and no brain or game file changed); GitHub ran them: green.
- Replay hashes: no game file differs from `main` (engine, bot, brain, data, fields, watch, squad, `tests/rng.js`, the lab's play scripts). `regress_engine.js <board> 2 all` before the change printed 34 lines; the session run on the new board was stopped by its time limit after 24 lines, all 24 identical. GitHub's `version check and replay hashes` (the full compare): green.
- Off-screen compare: `sims/shots_042.js off` on a copy of the board from before the build and on this one: the play screen at 393 × 665 and 1440 × 900 (7v7 and 13v13) byte-identical.
- No simulations: screens only, no release run (the brief says so).

**Open.** Nothing.
