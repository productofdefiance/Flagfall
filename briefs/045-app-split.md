# Brief 045 — Split the screen code (app.js into one file per screen area)

| | |
|---|---|
| Game version | **ZZ** (the checks count any `board/` change as at least ZZ; nothing a player sees changes) |
| Chat name | FF Build 045 App Split |
| Lane | Lab (tooling; screen code) |
| Rule set | none |
| Date | 12 Dec 2026 (chat FF Lab v4.01.00) |
| Goal | `board/app.js` (3,835 lines, one closure) becomes a set of smaller files, one per screen area, with the game, every screen and every replay exactly as before |
| Branch | Any branch your session may push to, started from `brief/045-app-split` |
| Flags | none to close; open new ones in `flags/045.md` |
| Waits on | none |
| Order | Can start now. No other screen build is open (042 and 044 merged 12 Dec; 043 touches only `board/bot.js` and `board/brain.js`). Any screen brief pushed after this one waits on 045. Runs unattended overnight: see "Working unattended" |

## Context
Every UI build edits `board/app.js`, so two screen builds can't run side by side without a painful sync, and every reviewer reads a 3,835-line file. The Editor agreed on 1 Dec (chat FF Roadmap v3.21.00) to split it into a file per screen in its own tooling brief after Cavalry, before the learn-to-play primer, the journey and the mini modes add screens. He left the how to Claude, with one condition: keep the game nimble. Agreed proof (Dev Handover, Roadmap, Foundations (b)): the code moves without changing, so the replay hashes and the screenshots of every approved screen stay identical. Next in line after this build: one UI fixes brief (the screen jumping when a unit is selected, and the Editor's other annoyances), which is far cheaper on split files.

## Scope
**In:** `board/app.js` split into files under a new folder `board/app/`; `board/index.html`'s script tags; every file, test and list that names `app.js` (below); one screenshot comparison script, kept for later refactors.
**Out:** any behaviour change, however small: no bug fixes, no renames a player can see, no new features, no tidying of logic, no change to `engine.js`, `bot.js`, `brain.js`, `data.js`, `fields.js`, `watch.js`, `squad.js`, `ui.js`, `fx.js`, `skin.js` or `botworker.js`. A bug found on the way goes in `flags/045.md` as an `ASK` with the file and line, and stays as it is. No bundler, no build step, no new package: the page keeps loading plain scripts, as GitHub Pages serves them today.

## What to build

### 1. The files
`app.js` is one function `(function () { "use strict"; … })()` whose sections are marked `// ---------- Name ----------`. Split along those sections. Starting map (sections as on main, 12 Dec):

| New file | Sections from app.js |
|---|---|
| `board/app/core.js` | the header constants (`E`, `D`, `SK`, `$`, `esc`, `say`, `fmt`, …), Skin, Line icons, Storage, Formats, App state, Unit-type icons, Navigation, Dialog |
| `board/app/matches.js` | Matches (both sections: saving and the Matches screen), Rematch, Watch a simulated game |
| `board/app/botturn.js` | Bot turns (named so it can't be confused with `board/bot.js`) |
| `board/app/overlay.js` | The attack overlay |
| `board/app/newgame.js` | Home, New game, Game settings, Settings in a match, Personality sheet and the discard prompt |
| `board/app/lineup.js` | Lineup |
| `board/app/field.js` | Board geometry, Drawing: field |
| `board/app/zoom.js` | Field zoom, gestures, hot-seat views and the turn cue; The hot-seat snap |
| `board/app/bars.js` | Drawing: top bar, Options menu, Drawing: unit bar, Drawing: action bar |
| `board/app/ride.js` | Charge and Breakaway, aimed on the field (Brief 012) |
| `board/app/sheets.js` | Drawing: sheet; The phone's sheet |
| `board/app/matchlog.js` | The match log |
| `board/app/taps.js` | Drawing: side column, Hint over the field, Covers, Taps on the field, Drag one unit onto a friend to swap, Actions |
| `board/app/datasheets.js` | Data sheet: rule sets, Opponent: brains (named so it can't be confused with `board/data.js`) |
| `board/app/main.js` | Wiring, Start-up (always loaded last) |

Grouping may change where a dependency forces it (for example two sections that share a private variable). Keep every file under about 700 lines and give the final map, with line counts, in the Report.

### 2. How the files share what the closure shared
- One internal namespace object, `window.GGApp`, created by `core.js`. Each file is its own `(function () { "use strict"; … })()` that reads what it needs from `GGApp` at the top and puts what other files call on `GGApp`.
- Mutable shared state (the App state object, the bot turn line `Line`, zoom state and the like) lives on one object on `GGApp` that every file reads and writes through, so no file keeps a stale copy of a value another file changes. A `let` that two files both reassign is the one trap here: turn it into a property of that object, never two copies.
- Function bodies move unchanged. The only edits allowed inside them: the prefix needed to reach something now on `GGApp` (or a destructured local at the file's top that is a function or a constant, never a value that changes).
- Start-up order stays exactly as today: `main.js` runs what `app.js`'s Start-up ran, in the same order, after every other file has loaded.
- `index.html` loads `version.js` … `fx.js` as now, then `app/core.js`, the other `app/` files, and `app/main.js` last. `board/app.js` is deleted (not left as a stub).
- Nothing outside the board page may start reading `GGApp`: the lab, `watch.js` and the tests that load the engine directly don't know it exists.

### 3. Everything that names app.js
- `sims/lab/release_files.js`: `SCREEN` covers every file in `board/app/` (match the folder, so a later screen file is never counted as a game file or as "other"), and stays a screen file for the release decision. Add a case to `sims/lab/test_release_checks.js` (or its nearest test): a change under `board/app/` is screen-only.
- `board/tests/test_ui.js` (its file lists at about lines 168 and 218) and every other test that reads `app.js` by name: read all of `board/app/*.js` instead, so a check that greps the screen code still sees all of it.
- `README.md`'s `board/` row, `CLAUDE.md`'s `sync` line example (`app.js` becomes `a file in board/app/`), the comment in `.github/workflows/checks.yml` (about line 127), and code comments in `watch.js`, `ui.js`, `brain.js`, `sims/lab/record.js` and `board/tests/test_watch.js` that point readers to `app.js` (comments only; in the game files this is a comment-only change, so their git ids change: see Must not change).
- The play-links and Pages workflows: check that `board/app/` is published (a folder under `board/`); the pull request's own play link is the proof.

### 4. Screenshot comparison (kept for later refactors)
Add `sims/screens/compare.js`: given two board folders (main's and the branch's), it opens each in the headless browser the tests already use (Playwright), drives the same scripted states, and compares the screenshots pixel for pixel. Animations are set to Fast or skipped and the clock frozen where needed so two runs of the same folder compare equal; prove that first (main against main: 0 pixels differ).
States, each at **393 × 665** (the Editor's phone) and **1280 × 800**:
1. Home. 2. New game (default, and with Format 13v13). 3. Game settings. 4. Lineup, with a unit's (i) card open. 5. Deployment, mid-way. 6. Play: a unit selected (move and range preview). 7. An attack preview sheet. 8. A special's row and its sheet, warmed. 9. A Charge aimed and a Breakaway with a route (9v9 seed). 10. The bot's turn with the turn line showing. 11. The attack overlay mid-beat (Fast). 12. Options menu. 13. In-match Settings. 14. The match log open. 15. End of match, and the rematch sheet. 16. Unit data, Rules, Opponent and Matches screens. 17. Hot-seat Flip view (human against human). 18. The hex size readout switched on (042).
Every state: **0 pixels differ** between main and the branch. If a state can't be reached by script, say which and why in the Report.

## Rules it touches
None. Every rule lives in `engine.js`, which doesn't change.

## Bot minimum
n/a (the bot isn't touched; the board still calls it through `botworker.js` as today).

## Must not change
- What a player sees, taps or saves: every screen, every word, every timing, saved matches and settings already on a phone (same storage keys and shapes), watch links, match records ("Copy match record for Claude").
- Replay hashes: every rule set and every brain identical to main (`regress_engine.js`, both modes). No release run: the game key is unchanged as long as no game file changes. If a comment edit in a game file (section 3) would change the game key and start a release run, leave that comment as it is and list it in the Report instead.
- `board.json`, the lab, the status page: untouched.

## Checks before opening the pull request
- Every check in `README.md`, every test in `tools/run-tests.js` at the quick level, and every `browser` test (they drive the real page, so they are the first proof the split works).
- `regress_engine.js` against main's board: every hash identical, `all` mode too.
- `sims/screens/compare.js`, main against main (0 differ), then main against the branch: 0 differ in every state, both sizes.
- A whole Computer vs Computer game played through the page on main and on the branch from the same seed at 9v9: the copied match records are byte-identical.
- `sims/lab/board_check.js` passes.
- A search of the repository for `app.js` finds only the history (`CHANGELOG.md`, old briefs and Reports) and comments listed in the Report.

## Working unattended
The Editor starts this before bed and won't answer for about 8 hours. Don't stop to ask: where something is unclear, take the choice that moves code without changing it, write an `ASK` row in `flags/045.md`, and carry on. Stop only if the checks above can't be made to pass without changing behaviour; then push what you have as a Draft and write in the Report exactly where it broke. Leave the pull request as a Draft until every check above passes, then mark it Ready.

## The Editor's hands-on check
1. Open the pull request's play link on your phone. Start a 9v9 game against the bot and play a few turns: select units, attack, warm a special, open the match log, open Settings.
2. Nothing should look or feel different from the live game. That is the whole test.

## Report
*Filled in by Claude Code. Branch `claude/ecstatic-pasteur-rv7bua`, started from `brief/045-app-split` with `main` merged in (already up to date).*

- **What's in:**
  - `board/app.js` is deleted. Its code is in 15 files under `board/app/`, loaded by `index.html` after `fx.js`, `core.js` first and `main.js` last. Final map (lines include each file's header, its imports from `GGApp` and its exports):

    | Load order | File | Lines | Sections from app.js |
    |---|---|---|---|
    | 1 | `core.js` | 303 | header constants, Skin, Line icons, Storage, Formats, App state, Unit-type icons, Navigation, Dialog |
    | 2 | `matches.js` | 234 | Matches (saving), Rematch, Watch a simulated game, Matches (the screen) |
    | 3 | `field.js` | 481 | Board geometry, Drawing: field |
    | 4 | `ride.js` | 179 | Charge and Breakaway, aimed on the field |
    | 5 | `sheets.js` | 302 | Drawing: sheet, The phone's sheet |
    | 6 | `zoom.js` | 331 | Field zoom, gestures, hot-seat views and the turn cue; The hot-seat snap |
    | 7 | `overlay.js` | 158 | The attack overlay |
    | 8 | `bars.js` | 392 | Drawing: top bar, Options menu, Drawing: unit bar, Drawing: action bar |
    | 9 | `newgame.js` | 304 | Home, New game, Game settings, Settings in a match, Personality sheet and the discard prompt |
    | 10 | `lineup.js` | 139 | Lineup |
    | 11 | `botturn.js` | 196 | Bot turns |
    | 12 | `datasheets.js` | 222 | Data sheet: rule sets, Opponent: brains |
    | 13 | `matchlog.js` | 184 | The match log |
    | 14 | `taps.js` | 450 | Drawing: side column, Hint over the field, Covers, Taps on the field, Drag one unit onto a friend to swap, Actions |
    | 15 | `main.js` | 155 | Wiring, Start-up |

    The grouping is the brief's map exactly. Only the load order of the middle files differs from the brief's listing: it was chosen to put as many files as possible after the files they call, which cut the `GGApp.` prefixes from 117 to 67.
  - How the files share: `core.js` creates `window.GGApp`. Each file is its own `(function () { "use strict"; … })()`. At its top it reads, in one line per source file, the functions and constants it uses from files loaded before it. At its end it puts what other files use on `GGApp` with one `Object.assign`. **The shared-`let` trap didn't come up.** app.js had exactly one top-level `let` (`Line`, the bot turn line), and it's used only in `botturn.js`. Every other piece of shared state (App, Anim, Think, the zoom state in `App.ui`, …) was already a `const` object changed through its properties, so every file holds the same object. No value was copied.
  - Start-up is unchanged: `main.js` runs `boot()` and sets up `GGShots` exactly as app.js's Start-up did, after every other file has loaded. No top-level code runs out of order where it matters. The only load-time statements that reach into another file read earlier files (`SK`, `P` from core, `R` from field). The extra icons that `zoom.js` and `matchlog.js` add to `P` are added in the same order as before.
  - `sims/screens/compare.js`, the screenshot comparison, is kept for later refactors. Its top comment lists the 18 states and how it stays deterministic.
  - `sims/lab/release_files.js`: every file under `board/app/` is a screen file (it matches the folder). `board/app.js` stays on the screen list so the pull request that deletes it, and older commits, still read as screen-only. The new case is in `sims/lab/test_release_checks.js`: board/app/ files (a later one too) are screen, none is in the game key, and the split itself (app.js deleted, board/app/ added) gets no release run. Without the folder rule its first check fails.
- **Every edit inside a function body that isn't a pure move:** only `GGApp.` prefixes, 67 of them, each on a reference to a function or constant defined in a file that loads later. No shorthand properties needed rewriting. By file:
  - core 17: Think×2, stopWorker, ticketLive, renderHome, renderSetup, renderSettings, renderPrefs, renderPersona, renderLineupCard, renderLineup, renderMenu, render, renderUnits, renderRules, renderOpponent, renderMatchView
  - field 14: fxPaint, hexPx, spTargets, spKey×4, spPick×5, rideMarks, fieldRoom
  - matches 11: buildNote, rsIdOf, brainIdOf, rememberGame, openLineup, fld×2, viewer, ownHalf, logHtml, TRAIL
  - ride 6: reasonPill×4, specialSheet, render
  - overlay 4: Think, botTick, render×2
  - bars 4: botBarLine×2, renderHint×2
  - botturn 3: render×3
  - zoom 2: sizeLabel, render
  - newgame 2: openLineup, render
  - sheets 2: stamSquares, hpLine
  - lineup 1: showCover
  - matchlog 1: render

  **Proof that nothing else changed (session check).** Rebuilding app.js's body from the 15 files (drop each file's wrapper, imports and exports, strip the 67 prefixes, put the sections back in app.js's order) gives app.js line for line. The only difference is 12 blank lines that ended a section at what is now the end of a file.
- **Anything beyond the brief, and why:**
  - Tool tests that use `board/app.js` as a sample board file in scratch git histories (`tools/test_tools.js`, `tools/test_count_git.js`, `board/tests/test_version.js`, `sims/lab/test_release_checks.js`) now use `board/app/main.js`. This keeps their "a screen file changed" cases meaning what they say.
  - `test_groundwork.js`: one test message said "the same test as app.js". It now says "the board's screen code".
- **Checks run and results:**
  - The quick level of `tools/run-tests.js` (session): 66 tests ran, 65 passed. `test_version.js` failed because the local version stamp was older than my commits. Re-stamped, it passes 41/41. The run included every `browser` test: botworker 50/50, gamestart 64, rematch 49/49, hotseat 47, hexsize 93, phone 100/100, spflow 61/61, fxboard 40/40, status page browser OK, and `sims/lab/board_check.js` (10): 11 games, 0 different.
  - **Replay hashes** (`regress_engine.js`, main's board against the branch's): identical in the default mode. The `all` mode: see the line below the hashes. No game file changed (`git diff main` on engine, bot, brain, data, fields, watch, squad, fx, skin and botworker is empty), so the game key is unchanged (`2a409f154235fad3`). `release_files.js` says "screen files only": no release run.

```
match3       37397ef2bd3ed86b {"turn limit, more pull damage":1,"TKO":2,"KO":1,"turn limit, draw":1,"turn limit, fewer beings lost":1}
v1           7b25bca651c0cb31 {"turn limit, more pull damage":1,"TKO":2,"turn limit, fewer beings lost":1,"turn limit, draw":1,"KO":1}
v2           ddbe5fc437ff4e9d {"turn limit, more pull damage":2,"KO":2,"TKO":1,"turn limit, draw":1}
v3           26371927b53d4413 {"turn limit, fewer beings lost":1,"KO":2,"turn limit, draw":3}
v3.1         c71e4cd12fc984b0 {"turn limit, draw":3,"turn limit, fewer beings lost":2,"turn limit, more pull damage":1}
v3.2         f62a061d2c147d83 {"turn limit, fewer beings lost":3,"turn limit, draw":2,"turn limit, more pull damage":1}
v3.3         e6151bf463d6c9f8 {"turn limit, fewer beings lost":1,"KO":1,"turn limit, draw":3,"turn limit, more pull damage":1}
v3.4         ee6ce003ac760250 {"turn limit, fewer beings lost":2,"turn limit, more pull damage":1,"turn limit, draw":2,"KO":1}
v3.5         fca989aecfaf21c9 {"turn limit, fewer beings lost":1,"turn limit, more pull damage":1,"turn limit, draw":3,"KO":1}
v3.6         a6bf327b54f7d5a1 {"turn limit, fewer beings lost":1,"turn limit, more pull damage":1,"KO":2,"turn limit, draw":2}
v3.7         dd3c27d9dc9aafbb {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1,"turn limit, draw":2}
v3.8         022a298c49a02540 {"turn limit, fewer beings lost":1,"turn limit, more pull damage":1,"KO":4}
v3.9         b3c2d4464b363ba0 {"turn limit, more pull damage":2,"turn limit, fewer beings lost":1,"KO":3}
v3.10        0ceb5d4324aabdfe {"turn limit, fewer beings lost":2,"KO":3,"turn limit, more pull damage":1}
v3.11        e15d49b1439a108e {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1,"KO":2}
v3.11 9v9 brain11    85ad3d7e7ec1c2ae {"KO":3}
v3.11 13v13 brain11  dc21fd7ecece7997 {"KO":2,"turn limit, more pull damage":1}
```
  - `all` mode (1 game per set, as the checks run it for a screen-only build; 3 games per set ran past the session's 30-minute limit): main and branch print the same 244 lines (sha-256 of the output `e78ce1fbae250fca`).
  - **Screenshot comparison** (`sims/screens/compare.js`, session): main against main showed 0 pixels differing on all 52 shots in five full runs. Main against the branch: **0 pixels differing in every state at both sizes**, body HTML equal on every shot (script tags aside), no page or console errors, 73 s a run. Every row below is 0 at both 393 × 665 and 1280 × 800:
    1 Home · 2 New game (default, 13v13) · 3 Game settings · 4 Lineup with a unit card · 5 Deployment, 3 placed · 6 Unit selected, Move previewed · 7 Attack sheet · 8 Special row, Special sheet (warmed) · 9 Charge aimed, Breakaway route (9v9) · 10 Bot's turn with the turn line · 11 Overlay mid-beat (Fast) · 12 Options menu · 13 Settings · 14 Match log open · 15 End sheet, Rematch sheet · 16 Unit data, Rules, Opponent, Matches · 17 Flip view (hot seat) · 18 Hex size on.
    No state was unreachable. Limits, to be read with the result: the script blocks requests to other hosts, so both boards draw with the same fallback fonts, not the web fonts. The bot thinks on the page's own thread, not in its worker (worker timing can't be frozen). The worker path is covered by test_botworker and board_check above.
  - **Match record:** a whole Computer vs Computer 9v9 game played through the page (seed APPS-PLIT-0045, newest rules, default brain, same clock), on main and on the branch. 147 actions, North won by KO. The copied records are **byte-identical** (sha-256 `feb32b92…6f536a`).
  - `tools/check-release.js` against main: OK (releases/045.json, bump ZZ, matches the title and the brief). `waits-on`: none.
  - **Play link:** `pr/137/` on gh-pages holds `app/` with all 15 files.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Settings review (brain builds only):** n/a
- **Where `app.js` was renamed:**
  - README's `board/` row, CLAUDE.md's `sync` example, and the comment in `.github/workflows/checks.yml`
  - the comments in `board/ui.js`, `sims/lab/record.js` and `board/tests/test_watch.js` (the last now reads "app.js before Brief 045", as it describes history)
  - the file lists in `test_ui.js` (both), `test_fields.js` and `test_botworker.js`, which now read every file in `board/app/`
  - the source reads in `test_brain8.js`, `test_format_size.js`, `test_fx.js` (both) and `test_version.js`, which now read all of `board/app/*.js`

  **Left as they were:**
  - `board/watch.js` (lines 15, 110, 195, 233, 249) and `board/brain.js` (line 334): game files, where a comment edit would change the game key and start a release run. See F045-1.
  - `sims/lab/release_files.js` keeps `board/app.js` on its screen list, with a comment saying why.
  - `board/app/main.js`'s header, `CHANGELOG.md`, old briefs, Reports, changelog entries and flags: history.
- **Known gaps:** none in the code. The screenshot comparison uses fallback fonts and the page-thread bot, as noted above. No bug was found in the moved code, so no bug flag was opened.
- **Flags closed / opened:** none closed. Opened F045-1 (ASK): the `app.js` comments left in watch.js and brain.js.
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/137
