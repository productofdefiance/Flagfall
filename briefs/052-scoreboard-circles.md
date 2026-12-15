# Brief 052 — Scoreboard circles in two rows (Approved UI v13)

| | |
|---|---|
| Game version | **ZZ** (screen layout of one existing element; no new screen, no rule). The Editor may raise it to YY at review. `releases/052.json` carries `"ui": "v13"` |
| Chat name | FF Build 052 Scoreboard Circles |
| Lane | UI |
| Rule set | none. No preset, no engine change |
| Date | 15 Dec 2026 (chat FF UI v4.04.00) |
| Goal | On a phone the scoreboard's unit circles are squashed into slivers in the big formats (eleven or thirteen 6 px circles get about 68 px beside 16 Command squares). Draw them in two rows from 9 units up, never squashed, with the first row on the Command squares' line whatever the count |
| Branch | Any branch your session may push to, started from `brief/052-scoreboard-circles` |
| Flags | none to close; open new ones in `flags/052.md` |
| Waits on | none |
| Order | Can start now. Touches `board/app/bars.js` (`renderTopbar`) and `board/index.html` (scoreboard styles); builds on `main` as of v4.04.00 |

## Context
Reported by the Editor from his own 13v13 games (Ideas Log, UI, "Annoyance: the scoreboard's unit circles are cramped"). Designed on the UI Brainstorm 2 canvas, page **Scoreboard circles**, Rounds 1 and 2, and approved by the Editor on 15 Dec 2026 as the four frames **v13-01 to v13-04** on the Approved UI canvas, page **v13**. Pictures of the top of those frames (393 × 140) are in `briefs/img/052/`; **where a picture and this brief differ, the brief wins.** Code never needs to open a canvas.

What is wrong today, checked on the real board at 393 × 665 (13v13, Foot units, 13 a side): the scoreboard is 84 px tall; the centre row is 16 Command squares, 205 px wide, which leaves about 68 px beside it for each side's circles; thirteen 6 px circles with 3 px gaps need 114 px, so the browser shrinks them to slivers about 3 px wide. Two other things found on the way:
- **A style-name clash.** The scoreboard circles use the class `dots`; the bot's "scheming" dots in the unit bar (`index.html`, near line 641) use the same class and add `margin-left: 7px` to the scoreboard too. North's circles start 7 px in from the 16 px margin and lose 7 px of width.
- **The hollow direction is the same on both sides** (filled from the left of the row, hollow at the right end): on North that is toward the centre, on South toward the outer edge. The Editor decided to keep it (15 Dec).

## Scope
**In:** the phone scoreboard (under 900 px wide): the circles' layout, size, alignment and hollowing; the class clash. **Out:** the rules, the bot, the Command squares, the title row, the rope and flag numbers, every other screen. **Desktop (900 px and wider) is not drawn, so it is not approved:** it keeps one row of 6 px circles as today (it has the room: at 15 circles a side a row is 132 px), with the 7 px shift fixed. Formats are 5, 7, 9 and 13 and every unit is one circle, so 15 a side cannot occur; build for any count anyway.

## What to build

### 1. When there are two rows
`n` = the side's unit count (`count(t)`, as today; in Deploy every circle is filled). **8 or fewer: one row, as today. 9 or more: two rows.** The upper row has `ceil(n / 2)` circles, the lower row `floor(n / 2)`:
13 is 7 over 6, 12 is 6 over 6, 11 is 6 over 5, 10 is 5 over 5, 9 is 5 over 4. Each side decides for itself (13 against 7 is two rows beside one).

### 2. Where they sit
- Each side's block is pinned to its outer edge: the upper row's first circle on the 16 px margin on North, its last circle on the margin on South (as the single row is today).
- On an **odd** count the lower row is half a pitch in from that outer edge (pitch = circle size + gap; 4.5 px at 6 and 3): to the right of the upper row's first circle on North, to the left of its last circle on South. Each lower circle then sits in the gap between two upper ones. On an **even** count the rows sit one exactly over the other.
- **The first row of each side is centred on the Command squares' line**, whatever the count, so a single row of 7 and a two-row 13 have their first rows level with each other and with the squares. The second row hangs below it, 3 px under the first. Place the circle block so the first row's vertical centre equals the centre of the 11 px Command squares (so its top is `(11 − size) / 2` = 2.5 px below the row's top at 6 px), and let the scoreboard grow by the second row; do not centre the whole block in the bar.
- Phone scoreboard height: **84 px today, 91 px with two rows** (the field loses 7 px of its 402; every layout under the bar moves down with it, as the layout already allows). With a single row on both sides it stays 84 px. Check 91 ± 1 at 393 × 665 with two rows.

### 3. Size
- Circles are **6 px with a 3 px gap**, filled or hollow exactly as today (`background: LIGHT[t]` filled; `border: 1px solid LIGHT[t]; opacity: .6` hollow, `border-radius: 50%`, `box-sizing: border-box`, `flex: none`). Nothing may shrink a circle by accident: set `flex: none` and a fixed width and height.
- The room per side is the width of its grid column (`.tb-row`'s `minmax(0, 1fr)` columns). If the longest row does not fit, take the gap down first (never below 1 px), then the circle size (never below 4 px). Worked numbers: 13v13 with 13 a side: top row of 7 at 6 px and 3 px = 60 px, room about 68 px, fits as drawn. A single row of 8 at 13v13 needs 69 px at 6 and 3: it uses a 2 px gap (62 px). The 360 px phone was not measured in the design chat: measure it and say in the Report what the rule gives there.
- The bigger sizes the Editor looked at (7 px; 8 px with a 2 px gap) are not chosen. 6 px stays.

### 4. Hollow order (the Editor, 15 Dec)
`lost = count − alive`, today's `alive` (play) or `count` (Deploy). **Hollow from the right on both sides.** One row: the last circles of the row go hollow first (today's order). Two rows: the lower row goes hollow first, from its right end to its left; once it is all hollow, the upper row, from its right end to its left. The same on North and on South (not mirrored). Example, 13 with 5 lost: the lower row's right 5 circles are hollow and its left one is filled; with 9 lost the lower row is all hollow and the upper row's right 3 are hollow.

### 5. The clash
Give the scoreboard circles their own class (`sb-dots`, or any name that no other rule uses) and delete the scoreboard's old rules (`.dots`, `.dots span`, `index.html` near line 109). Leave the bot's "scheming" dots as they are. `aria-label` and `role="img"` stay: "North: 8 of 13 units on the field".

## Rules it touches
No game rule. The display reads only `count`, `alive` and the team's colour, as now (CLAUDE.md pitfall: everything on the board is drawn from the engine's state). The Command squares, `many` class (n > 14) and the Deploy label are unchanged. Each of these gets a check (below).

## Bot minimum
n/a: nothing the computer opponent can do changes.

## Primer
none: no rule, unit or action changes and no lesson shows the scoreboard's circles by count.

## Must not change
Every preset plays and replays identically (no engine, bot or data change; `regress_engine.js` hashes equal the previous board's). Every other screen is pixel-identical to main, except the phone scoreboard: with the class clash fixed, **North's single-row circles move 7 px left** (they start on the 16 px margin) and have 7 px more room. `sims/screens/compare.js`: expect that difference in the Play states and nowhere else; say so in the Report.

## Checks before opening the pull request
- Every check in `README.md` passes; add the new test below (one `// @test` line, `job=board quick=yes release=yes night=no browser`).
- **New `board/tests/test_scoreboard.js`** (headless Chromium at 393 × 665, as `test_botworker.js` does): for counts of 5, 7, 8, 9, 10, 11, 12, 13 on one side and 13 on the other: rows, upper and lower counts per section 1; the odd-count offset of the lower row (half a pitch toward the inside, mirrored on South); the first row's vertical centre equals the Command squares' centre (within 1 px) with 7, 9 and 13 circles; with 13 a side and with 9 a side, every circle is at least 4 px wide and tall and no circle overflows its column; hollow order for 0, 5, 6, 7 and 9 lost out of 13 and for 3 of 7, on both sides; the scoreboard is 84 px tall with one row each and 91 ± 1 px with two rows; North's first circle starts at the 16 px margin; no element carries the class that the bot's dots use inside `#topbar`. The test must fail on `main` and pass on the branch.
- The screenshot comparison above, with the expected differences named.

## The Editor's hands-on check
On the play link, at his phone's size: start a 13v13 match with Foot units only and see 13 circles a side, 7 over 6, none squashed; lose a few units and see the lower row go hollow from the right, then the upper row; start one side all-Cavalry (7) against all-Foot (13) and check that the two first rows line up with the Command squares; a 5v5 and a 9v9 match still look right.

## Report back
Beyond the standard items: the measured scoreboard heights (one row, two rows) at 393 × 665 and at 360 × 640, the width each side gets at 13v13, what the sizing rule gives at 360 px, the screenshot comparison result, and the test's failing-on-main proof.

---

## Report
*Filled in by Claude Code.*

- **Branch:** `claude/amazing-brown-1ghtd2`, started from `brief/052-scoreboard-circles` with `main` (v4.04.00) merged in.
- **What's in:** sections 1 to 5 as written. Phone (under 900 px): one row up to 8 units, two rows from 9 (upper `ceil(n/2)`, lower `floor(n/2)`), each side on its own; odd counts put the lower row half a pitch in from the outer edge (mirrored on South); the first row's centre is the Command squares' centre and the second row hangs 3 px below, so the bar grows only when a side has two rows. 6 px circles, 3 px gap, `flex: none`, fixed size; if the longest row doesn't fit its column the gap drops first (to 1 px), then the circle (to 4 px), in whole pixels, re-measured on every scoreboard draw and on a window resize. Hollow from the right on both sides, lower row first. The scoreboard circles now use `sb-dots` (`sb-row`, `sb-N`, `sb-S`); the old `.dots`/`.dots span` scoreboard rule is gone, the bot's scheming dots are untouched. Desktop: one row of 6 px circles, 3 px gap, the 7 px shift gone.
- **Measured (headless Chromium):**
  - 393 × 665: 84 px with one row each; 90.5 px with two rows (9v9 and 13v13), so 91 ± 1. Each side's column at 13v13 (16 Command squares): **68.0 px**; the 13-a-side top row of 7 is 60 px at 6 px / 3 px, as drawn. 8 in one row beside 13v13's squares: 6 px circles, 2 px gap (62 px), as the brief worked out.
  - 360 × 640: 84 px one row, 90.5 px two rows. Each side gets **51.5 px** at 13v13. What the rule gives there: 13 (7 over 6) at 6 px with a 1 px gap (48 px); 9 (5 over 4) at 6 px / 3 px (33 px); a single row of 7 beside 16 squares at 6 px / 1 px (48 px); a single row of 8 beside 16 squares is the only case that shrinks circles: **5 px with a 1 px gap** (47 px). Nothing drops to the 4 px floor at 360.
- **Anything beyond the brief, and why:** F052-1 (the Editor, 15 Dec): the "version check and replay hashes" job's time limit is now 75 minutes, not 45, so a screen-only build's every-preset, every-brain replay check can finish (it needs about 46). `test_phone.js` checked that the 13v13 scoreboard stays 84 px; its 13v13 lineup has 11 units, so by this brief it is now two rows. The check now expects 91 ± 1 px with two rows (84 px with one) and that the scoreboard and field together stay 486 px (field 395.5 px). README's test list names the new test.
- **Checks run and results (paste regression hashes):**
  - New `board/tests/test_scoreboard.js`: **144/144 pass** on the branch. On `main`'s board (`node tests/test_scoreboard.js <main board>`): **56 of 124 checks fail** (no two rows, North's circles at 23 px instead of 16, `.dots` inside `#topbar`, one-row hollow order, no 2 px gap for 8 in a row), so it fails on main and passes here.
  - The `board` job at the quick level, run in this session (`node tools/run-tests.js --level quick --job board`): 13 of 13 pass after the `test_phone.js` update (botworker, fxboard, gamestart, hexsize, hotseat, phone 100/100, primer, primerboard, rematch, scoreboard, spflow, status page, board_check 10). `run-tests.js --check`: all 78 test files declare how they run.
  - Skipped here, and why: the rules, slow, brains and invariants jobs. No game file changed (`engine.js`, `bot.js`, `brain.js`, `data.js`, `fields.js`, `watch.js`, `rng.js` and the lab's scripts are untouched; only `board/app/bars.js`, `board/app/main.js` and `board/index.html`), so per CLAUDE.md they are left to GitHub's checks. No release run is due (game key unchanged).
  - Replay hashes: no game file changed. GitHub's screen-only replay check (`regress_engine.js <board> 1 all`, every preset × every brain, base then build) hashed all 290 lines on the base and 275 on this build before its 45-minute limit cancelled it: **all 275 equal**, e.g. `v1 brain13`, `v3.13 brain13 c3f2a30eb0dd220d {"KO":2}`, `v3.11 9v9 brain11 85ad3d7e7ec1c2ae`, `v3.12 9v9 brain11 f0cdbe07971aba2b` on both. With the limit raised to 75 minutes (F052-1) the full check ran on commit `b3e23b1` (15:57 to 17:04 UTC, 67 minutes) and passed: "Screen-only build: every preset replays exactly as on its base." A local `2 all` run in this session was stopped by the session's 30-minute limit before it reached the build's board, so it proves nothing and isn't used.
- **Screenshot comparison** (`sims/screens/compare.js <main board> <branch board>`): 52 shots, 32 differ, every one a play-screen state (5 to 18, phone and desktop), 310 to 312 pixels each, and in every one all differing pixels sit in North's circle strip (phone x 16–82, y 65–70; desktop x 280–346, y 129–134): North's 7 circles moved 7 px left. South's circles and every other screen are pixel-identical. Those states are 7v7, so there are no two-row shots in this comparison; two rows are covered by `test_scoreboard.js`. Desktop shows the same 7 px move, as section 5 intends. The script logged one page error, `.for is not iterable`, in state 16 on **both** boards (main too): not from this build.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none.
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):** n/a
