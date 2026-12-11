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
