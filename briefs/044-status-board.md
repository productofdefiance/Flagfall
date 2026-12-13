# Brief 044 — Status board: Needs you, key indicators, self-closing flags

| | |
|---|---|
| Game version | **none** (tooling only: no game file changes) |
| Chat name | FF Build 044 Status Board |
| Lane | Lab (status page tooling) |
| Rule set | none |
| Date | 12 Dec 2026 (chat FF UI v4.00.01 - Status board) |
| Goal | The status page answers "what needs the Editor now?" first, and Trends shows three key indicators against their targets |
| Branch | Any branch your session may push to, started from `brief/044-status-board` |
| Flags | none to close; open new ones in `flags/044.md` |
| Waits on | none |
| Order | Can start now, beside 042 and 043. It touches only `sims/status/`, one new workflow and its tests; no game file |

## Context
The Editor called the Trends tab "borderline unusable" and said the Status tab didn't show him what needed him, so he was the bottleneck. On 12 Dec he set the targets and approved both tabs: **Approved UI v11**, four screens. Pictures are in `briefs/img/044/`: `01-status-desktop.png`, `02-status-phone.png`, `03-trends-desktop.png` and `04-trends-phone.png`. The same screens are in `briefs/img/044/ref/` as plain HTML with every size, colour and word inline; read the HTML for exact values. The pictures were rendered without the web fonts; the page keeps its own fonts (Barlow Condensed for headings, IBM Plex Sans for text, as `page.js` has today). The numbers in the pictures are the live data of 12 Dec. The page always shows live data.

Same build: the board's 012/012-2 label mix-up, F038-2 (a failed release run on main shows Broken), 9v9 and 13v13 on the Status tab, and flags that close themselves.

## Scope
**In:** `sims/status/board.js`, `page.js`, `trends.js`, a new `sims/status/targets.json`, their tests, `BOARD.md`'s order, and one new workflow for self-closing flags.
**Out:** any game file (`board/`, `sims/lab/` play or measures code, rule sets, brains); a Replays tab (it comes with the match replay build); a coaching kit tab (Ideas Log); the results index.

## What to build

### 1. Targets in one file
Add `sims/status/targets.json`, read by `trends.js` and `page.js`. A design chat changes a target by editing this file only. The same targets apply to all four formats.

```json
{
  "stalls":   { "name": "Stalls",    "what": "Share of games that end on the turn limit (single-round games, bot against bot).", "measure": "turn_limit",  "target": 0.10, "zone": [0, 0.15] },
  "fairness": { "name": "Fairness",  "what": "The first mover's share of decisive games (KO or TKO).",                         "measure": "first_mover", "target": 0.50, "zone": [0.45, 0.55] },
  "speed":    { "name": "Bot speed", "what": "The bot's slowest turn in the release run, in seconds on the lab machine.",      "measure": "ms_worst", "ceiling_ms": 10000, "median_measure": "ms_median", "median_ceiling_ms": 3000 }
}
```

**Verdicts** (one function, tested at the edges):
- Stalls and Fairness are judged on the **pooled value of the latest stretch**, the versions on the same rule set and brain (`trends.js` already pools stretches). `lo ≤ v ≤ hi` is **In zone**, above `hi` is **Above** and below `lo` is **Below**. Both edges count as in zone (0.15 is in, 0.1501 is above).
- Bot speed is judged on the **latest release run**. It is **Under** when the slowest side-turn is at most 10,000 ms and the median is at most 3,000 ms; otherwise **Over**.
- Pill words: **In zone**, **Above**, **Below**, **Under**, **Over**. Each pill carries a hidden full label for screen readers ("Above the good zone", "Under the ceiling", and so on). Colours: in zone and under use `#cfe8da` with a tick; above and below use `#f3dfa2` with the warning triangle; over uses `#f6cfc6` with the crossed circle (the icons `page.js` already has).

### 2. Trends data (`trends.js`)
- Keep every existing measure key (never renamed). KO/TKO wins stays in the data, but no screen shows it.
- Add three measures from the release runs' `games.csv` (brief 040's `hs_*` columns; runs before v3.25.00 have none, so they read null):
  - `holder_left`: share of sides (two per game) whose holder left its flag at least once (`hs_x_join + hs_x_threat + hs_x_free > 0`).
  - `holder_lost_after`: of those sides, the share that lost the game, tiebreak losses included.
  - `holder_fell_off`: of those sides, the share where any `hs_x_*_fell` is above 0.
  - Check against v4.01.00: 5v5 69.7% / 41.1% / 0.1%; 7v7 68.1% / 33.2% / 0.1%; 9v9 56.8% / 27.6% / 0.2%; 13v13 61.2% / 36.6% / 0.1%.
- Expose per version: rule set, brain, date, games per format, the run folder, and whether the rule set or brain changed at that version. The hover card needs these.

### 3. Status tab (frames 01 and 02)
**Desktop order:** the status line (full width), Needs you (full width), then two columns (left: Builds, then Chats; right: Results), then Open flags and the Key (full width). Max width 1080 px, as today.
**Phone order:** status line, Needs you, Results, Builds, Open flags, Chats, Key.

1. **Status line** (replaces the four tiles). Three items:
   - **On main**: the version in Barlow 24 px bold, then "· Build N · rule set vX.YY · Brain N", where a brain id becomes its name ("brain11" becomes "Brain 11").
   - **Nightly checks**: a Pass or Broken pill and the time.
   - **Lab**: the queue line as today. The Heads up pill shows only when the queue already marks heads.
   - When main is broken, the On main item shows a Broken pill and the reason.
2. **Needs you · N**: a white card (`#fff`) with a 2 px `#1f2421` border and 12 px radius. The right of the heading reads "Clears as you act". Each row has the pill, a title (600, 15 px), one line of body (13 px, muted) and an action link on the right (600, with a chevron). Rows in this order:
   1. Main is broken (when it is): the reason, with the failing run or check linked.
   2. Each build waiting for review: "Review NNN Name". Body: "Your move: play it, then type “review” in a design chat." Action: Play this build.
   3. Each build labelled `review: merge`: "Hands-on check, then merge NNN Name". Action: the pull request.
   4. Each flag with status ASK or DECIDE, newest first: "FNNN-n · date". Body: the issue's first sentence, at most 160 characters. Action: "Read the flag", linking to its row on GitHub.
   5. Stale chats, as one row: "N chats look stale". Body: their names and the date each opened, then "Your move: say “end” in each, or carry on there." Action: "See chats", jumping to the Chats card.
   6. Always last, and not counted in N: the "Open questions" pill, "Questions waiting in the Dev Handover", body "This page can’t read the Dev Handover, so it can’t count them.", action "Roadmap, Open questions" → https://claude.ai/artifact/KhpffTCgS7PbfDPo5UMmct#159e39c5-a970.

   With nothing in rows 1 to 5, the heading reads "Needs you · 0" and one line reads "Nothing needs you."
3. **Builds**: as today, with four changes:
   - A build that's in Needs you says "· in Needs you" at the end of its line and loses its own Play link, so the action has one place.
   - When Ready to start and Waiting are both empty, they collapse to one line: "Ready to start: none · Waiting on another build: none".
   - No ZZ, YY or X on screen.
   - Merged, last 3, as today.
4. **Results · last 24 hours**:
   - **Latest release run**: "Release run vX · date · 1,000 games per format" (the real count) and a "Trends ›" link that opens the Trends tab. Below it, a plain table of 3 indicator rows × 4 formats. Each cell holds an icon and the value: tick `#2e7d4f` for in zone or under, triangle `#8a6100` for above or below, crossed circle `#a3201a` for over. With no release run in the last 24 hours, show the newest one anyway, with its date.
   - **Other runs**: the runs of the last 24 hours, leaving out nightly runs and the latest release. One row each: a title, the date, and one line taken from the first sentence of `run.json`'s `answer` (at most 160 characters). Titles: a screen is "NNN test screen", a same-games run is "Same games as vX", a study is its question cut short. Older release runs share one row: "Earlier release runs: vA and vB, both on Trends."
   - Nightly runs stay out of Results; their verdict is in the status line.
5. **Open flags · N**: flags with status OPEN or TEST, newest first, at most 8 (`pageFlags`). The right of the heading reads "Nothing needed from you · newest first". One line per flag: the name (700), the date, a pill (OPEN is "Heads up", TEST is "Being tested"), the issue's first sentence cut with an ellipsis, and a chevron. The whole row links to the flag on GitHub. Footer: "N older open flags are in FLAGS.md and flags/. A flag closes itself when the pull request that rules on it goes through."
6. **Chats · N open**: open chats only. A Stale? pill on any open longer than `staleDays`. Closed chats go behind a button "Closed chats · N" (a `<details>`).
7. **Key**: Review, Running, Needs an answer, Heads up, Stale? and Pass, plus Broken, Needs sync or Ready to merge only when the page shows them.

### 4. Trends tab (frames 03 and 04)
1. **Top strip**: "Latest · vX", then "date · Build N · rule set vX.YY · Brain N · 1,000 bot games per format". The key, shown once for every chart: Good zone, Target, Ceiling, This version, and New rule set or brain. Then this note: "One dot per version, from its release run. A verdict judges the average of the versions on the same rule set and brain, so one lucky run doesn’t flip it; this stretch has N run(s) so far."
2. **Three indicator cards**, in the order Stalls, Fairness, Bot speed.
   - **Desktop**: a 300 px panel on the left, with a 1 px `#dfe3dc` divider, and the chart on the right. The panel holds the name, the "what" line, and the two targets as label and value pairs (Target 10%, Good zone 0–15%; Target 50%, Good zone 45–55%; Ceiling 10 s, Median turn under 3 s). Under them, the latest version's label and four rows: a format swatch, the format, the value and the pill. Bot speed adds "median 0.09 s" under each value.
   - **Phone**: the panel, then the chart at full width, 200 px tall, with no marker labels.
3. **Charts** (one per indicator, all four formats as lines):
   - **x axis**: one point per version with its own release run; same-games versions are skipped. Points are evenly spaced. Label the first version and the latest (the latest in bold).
   - **y axis**: Stalls 0–70% with gridlines at 0, 20, 40 and 60. Fairness 0–100% at 0, 50 and 100. Bot speed 0–12 s at 0, 5 and 10.
   - **Zone and lines**: the good zone is a band filled `#d9ebde` (none on Bot speed). The target is a 1.2 px `#1f2421` line, dashed 5 4. The ceiling is a solid 1.4 px `#a3201a` line.
   - **Markers** for a new rule set or brain: thin `#b8beb6` dashed lines. On desktop, their labels sit at the top in two staggered rows.
   - **Latest version**: a column filled `#1f2421` at 7%.
   - **Format lines** (validated as a set on `#f8f9f5`; dash and dot shape are the second encoding):

     | Format | Colour | Dash | Dot |
     |---|---|---|---|
     | 5v5 | `#2f63a3` | solid | circle |
     | 7v7 | `#c75400` | 6 3 | square |
     | 9v9 | `#1b8a6b` | 2 3 | triangle |
     | 13v13 | `#6b4fa0` | 8 3 2 3 | diamond |

   - **Lines and dots**: lines are 1.8 px. Older dots have a 2.6 px radius. The latest dot has a 5 px radius and a 2 px `#f8f9f5` ring.
   - **Format names** sit at the right end of their lines, at least 13 px apart, so no colour legend is needed.
4. **Hover card**:
   - **Picking a version**: the pointer picks the nearest version column; the hit area is the column's full width and height, never a single dot. The chosen column gets a 10% fill and a 1.5 px `#1f2421` outline.
   - **The card**: 276 px wide, white, with a 1.5 px `#1f2421` border, 10 px radius and a soft shadow.
   - **What it shows**:
     - the version (Barlow 18 px bold);
     - "date · rule set vX · Brain N";
     - "New here: …" when the rule set or brain changed at that version;
     - one row per format at that version, sorted high to low as the dots sit: swatch, format, value, pill;
     - a footer with the game count and "Open this run" (its run folder).
   - **Placement**: the card sits beside the column on whichever side has room.
   - **Keyboard**: each chart can take focus; the arrow keys move the column and Esc closes the card.
   - **Phone**: a tap picks the column, and the card appears **under the chart**, not over it. A tap on the same column closes it. The card's last line reads "Tap another version to move the card; tap the same one to close."
5. **Minor data points**:
   - **The picker**: a heading, then a version picker (a `<select>` styled as the button in the frames). It defaults to the latest release version and lists every version with a release run, newest first. Line under the heading: "Context, no targets. Pick a version to see an older run."; phone adds "Tap a row for what it counts."
   - **The tables**: four groups, each its own plain `<table>` with a header row (Measure, 5v5, 7v7, 9v9, 13v13):
     - **How games end**: Tiebreak wins, Draws, Holder KO, Pull KO, TKO.
     - **How games play**: Games with a pull; Average turn (written "15.7 / 25" with the format's turn limit on desktop, "15.7" on phone); First contact.
     - **Flag holder (per side)**: Left its flag, Lost after leaving, Flag fell while it was off.
     - **Bot turn**: 95th percentile (seconds), then Positions median, 95th and slowest.
   - **Descriptions**: desktop shows each row's description from frame 03; on phone a tap on a row shows it. A dash marks a value a version doesn't have.
   - **Footer**: "Flag holder numbers start at v3.25.00; bot-turn spreads at v3.23.00; a dash where a version has no number." with an "Open this release run" link.
6. **Removed**: the 20 tiles, the five old charts and the every-version table.

### 5. Board fixes (`board.js`)
1. **The 012/012-2 label mix-up.** The board numbers a brief from its branch with `/^(\d{3})-/`, so `brief/012-2-cavalry-follow-ups` counts as 012. `for-each-ref` lists it before `brief/012-cavalry`, and "two branches for one brief: keep the first" then gives 012 the 012-2 name ("012 2 cavalry follow ups"). `addedBrief` has the same flaw, and so do the brief-file matches at lines ~536 and ~566 (`startsWith(\`${num}-\`)` matches `012-2-…` for 012).
   - Fix: take the number as `\d{3}(?:-\d+)?`, as `briefFromTitle` already does, and match a brief file only when the number is followed by `-` and a non-digit.
   - Test with a fixture holding `brief/012-cavalry`, `brief/012-2-cavalry-follow-ups` and `brief/012-3-ride-trace`.
2. **F038-2.** Main counts as broken when either the `checks` workflow failed on main's head, or main's latest lab release run failed its release checks (the red lab run the lab already sets). The reason says which. This drives the status line's Broken pill, Needs you row 1 and `BOARD.md`.
3. **`BOARD.md`** (what the `status` command prints) starts with a NEEDS YOU section listing the same rows in the same order, then the rest as today. It stays under `maxBytes` (4,096); when it can't fit, it cuts from the bottom, never from NEEDS YOU.

### 6. Flags that close themselves (decided by the Editor, 12 Dec)
- A new workflow runs on `pull_request` (opened, synchronize, reopened, ready_for_review) to `main`.
- When **every** changed file is `FLAGS.md` or `flags/*.md`, the head branch is in this repository, and the pull request isn't a Draft, it turns on auto-merge with the same method and key the lab's results delivery uses (`gh pr merge --auto`). GitHub merges once the required checks pass.
- Any other file in the pull request means no auto-merge: it waits for the Editor as today.
- Use the lab's key where it has one, so the merge also starts the status board workflow. Without the key, the board catches up on its hourly run; say which applies in the Report.
- Never merge directly, never skip checks, never touch a Draft.

## Rules it touches
None (tooling). Data the page reads and must keep reading the same way: the `trends` block in `board.json`, `results/INDEX`, run folders, flags tables, `chats/`, pull request labels.

## Bot minimum
n/a.

## Must not change
- No file in `board/`, no rule set, no brain, no lab measure key. The game version doesn't move.
- `board.json` keeps its existing keys (new keys may be added; `schema` goes up if a reader would break).
- `BOARD.md` stays under 4,096 bytes.
- Every existing check passes.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes match main (nothing in the game changed).
- `test_board.js`: the 012 / 012-2 / 012-3 fixture names each correctly; F038-2 fixtures (checks fail; release checks fail; both pass); Needs you row order and count; the empty state; `BOARD.md` under 4,096 bytes with NEEDS YOU first in a crowded fixture.
- `test_trends.js`: verdict edges (0.15 in, 0.1501 above; 0.45 and 0.55 in; 10,000 ms under, 10,001 over; median 3,001 over); the three holder measures against v4.01.00's numbers above; same-games versions skipped on the x axis.
- `test_page.js`: both tabs render from the fixture with no script error; every pill has its hidden full label; the hover card shows for a version and moves with the arrow keys; the minor data points tables are plain `<table>` elements with one header row; at 393 px no horizontal scroll.
- A test for the auto-merge workflow's path guard: a pull request changing only `flags/041.md` qualifies; one also changing `CLAUDE.md` doesn't; a Draft doesn't.

## The Editor's hands-on check
1. Open the status page on your phone. Needs you shows what waits on you (reviews, flags to answer, stale chats) and nothing else. Tap through to one flag.
2. Open Trends. Each chart shows its target and good zone. Tap two versions and check the card moves under the chart. Pick an older version in Minor data points.
3. On desktop, hover the Fairness chart where 7v7 and 9v9 bunch: the card separates them.
4. After merge: the next docs pull request that only rules on a flag merges by itself, and the flag leaves the board within the hour.

## Report back
- Screenshots of both tabs at 393 px and 1280 px beside frames 01 to 04.
- The Needs you rows against the live board at the time.
- The Merged list showing 012 and 012-2 under their own names (or a fixture shot, if 012 has scrolled off).
- Which key the auto-merge uses, and whether the board refreshes on merge or hourly.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
  - **Status tab** (frames 01, 02): status line (On main with brain name, Nightly checks, Lab queue), **Needs you** (main broken, builds to review, builds to merge, flags asking a question newest first, stale chats as one row, the Dev Handover link last; count in the heading; one line when empty), Builds (Building, Ready to start, Waiting, Merged · last 3), Chats (closed ones folded), **Results** (latest release run, the three indicators for 5v5/7v7/9v9/13v13, Other runs), Open flags as links (ASK/DECIDE rows live in Needs you only), Key (Broken, Needs sync and Ready to merge only when on screen). Desktop and phone orders as the brief lists.
  - **Trends tab** (frames 03, 04): top strip (latest version, key, stretch note), three indicator cards with a 300 px panel and a chart of every release run (zone band, dashed target, red ceiling, new rule set / brain markers, latest column), hover/tap card with every format sorted high to low and "New here", arrow keys/Home/End/Esc, then Minor data points (four plain tables, version picker, tap a row for what it counts, average turn with "/ 25").
  - **Verdicts**: stalls and fairness judged on the pooled share of the version's stretch (same rule set and brain, its own release runs up to it), bot speed on the slowest turn ≤ 10 s and median ≤ 3 s. Every pill carries an icon and a word, plus a hidden full label for screen readers. Targets live in `sims/status/targets.json` only.
  - **012 / 012-2 names**: brief numbers read with their follow-up suffix (`012-2-…` is 012-2, not 012), so Merged reads "041 Arc empty centre · 012-3 Rides trace their route · 012-2 Cavalry follow ups" on the live board.
  - **F038-2**: main shows Broken (status line, Needs you row 1, BOARD.md VERSION) when the checks workflow failed on main's head **or** the newest release run on main has a failing `tables/checks.csv`; the reason names which.
  - **BOARD.md**: NEEDS YOU first, then the old sections; stays under 4,096 bytes (live: 4,042 bytes; a 30-question fixture still fits by folding).
  - **Flags close themselves**: `.github/workflows/flag-automerge.yml` with main's own guard `sims/status/flag_guard.js`. Only FLAGS.md / flags/*.md (added or modified), branch in this repository, not a Draft → `gh pr merge --auto --squash` (the lab's method). Never merges directly, never skips a check, never touches a Draft or a `lab/` branch.
- **Anything beyond the brief, and why:**
  - BOARD.md's TRENDS lines show the three indicator verdicts instead of the old measure list, so a design chat reads the same verdicts as the page (F044-3).
  - If a flag-only pull request later gains another file, the workflow turns its auto-merge off again, so a code push can't ride an earlier "flags only" decision. This is the brief's "any other file means no auto-merge", applied to later pushes.
  - Flag holder measures (left flag, lost after leaving, fell while off) added to the trend rows from the existing `hs_*` columns (no lab measure key changed), stored at 6 decimals so the page's 0.1% doesn't round twice.
  - BOARD.md FLAGS dates now read "11 Dec" for flags written with ISO dates (F012-2-1 showed "2026-12-11").
  - Removed `sims/status/fixtures/status-tab-036.html`: the old Status tab's byte-for-byte fixture, which the redesign replaces (nothing reads it now).
- **Report back:**
  - **Screenshots** (live data, 12 Dec 8:41 am ET), beside frames 01–04: `briefs/img/044/report/desk-status.png` (01), `phone-status.png` (02), `desk-trends.png` (03), `phone-trends.png` (04), plus the hover card `hover-desk.png` and the phone tap card `hover-phone.png`. Layout, order, words and colours match the frames; numbers differ only where the live data moved (e.g. lab using 2 of 20).
  - **Needs you vs the live board** (8:41 am ET): 1. Review 042 Hex size readout (play pr/127); 2. F043-1 · 12 Dec (flags/043.md on 043's branch); 3. F012-2-1 · 11 Dec (flags/012-2.md on main); 4. 2 chats look stale (FF UI v3.17.00, FF Rules v3.25.00); then the Dev Handover link. Checked against the open pull requests (#127 Ready, not reviewed; #129 Draft) and the ASK rows on main and in open pull requests: nothing missing, nothing extra. Main is not broken (checks pass, v4.01.00 release checks pass).
  - **Merged list**: 041 Arc empty centre (v4.01.00), 012-3 Rides trace their route (v4.00.02), 012-2 Cavalry follow ups (v4.00.01), each under its own name. 012 itself has scrolled off the last 3; a fixture with branches 012, 012-2, 012-3 checks all three names (`test_board.js`, "044:" checks).
  - **Key and refresh**: the workflow uses `LAB_TOKEN` where it exists, else the workflow's own token. The lab key is in use today: lab result pull request #128 was opened and auto-merged under the owner's account, not GitHub's bot (the secrets list itself can't be read from a Code session). So a flag-only merge counts as the Editor's push to main and **starts the status board workflow at once**. If the key is ever removed or expires, the merge still happens but starts nothing, and the board catches up on its **hourly** run (minute 41).
- **Checks run and results (paste regression hashes):**
  - `node tools/stamp-version.js --local`, `node tools/run-tests.js --check` (65 test files declare how they run), `node tools/run-tests.js --level quick`: 64 of 64 tests ran, 0 failed (session run, 12 Dec).
  - New and changed checks: `test_board.js` (all pass, incl. 012/012-2/012-3, F038-2, Needs you order, crowded BOARD.md), `test_trends.js`, `test_page.js`, new `test_page_browser.js` (Playwright at 1280 and 393 px: no errors, no sideways scroll, card orders, hover anywhere in a column, arrow keys keep focus, Esc, picker, phone tap opens and closes, no phone marker labels), new `test_flag_guard.js` (only flags/041.md qualifies; plus CLAUDE.md doesn't; Draft, fork, other base, lab branch, deleted/renamed flag file don't; a later code file turns auto-merge off).
  - **Game untouched**: no file under `board/` or `sims/lab/` changed. `regress_engine.js` on this branch's board and on main's: every hash identical (`node tests/regress_engine.js <board> 3`, 17 lines, `diff` empty):
    ```
    match3 37397ef2bd3ed86b · v1 7b25bca651c0cb31 · v2 ddbe5fc437ff4e9d · v3 26371927b53d4413 · v3.1 c71e4cd12fc984b0
    v3.2 f62a061d2c147d83 · v3.3 e6151bf463d6c9f8 · v3.4 ee6ce003ac760250 · v3.5 fca989aecfaf21c9 · v3.6 a6bf327b54f7d5a1
    v3.7 dd3c27d9dc9aafbb · v3.8 022a298c49a02540 · v3.9 b3c2d4464b363ba0 · v3.10 0ceb5d4324aabdfe · v3.11 e15d49b1439a108e
    v3.11 9v9 brain11 85ad3d7e7ec1c2ae · v3.11 13v13 brain11 dc21fd7ecece7997
    ```
    The `all` mode (every rule set × brain) was cut off by a session time limit after 21 lines; those 21 also match main
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Settings review (brain builds only):** n/a
- **Skipped:** no simulations and no release run (no game file changed, so the game key is the same as main's); the full release/night test levels (quick level run instead; the board-only browser test runs in `checks`).
- **Known gaps:**
  - A release run that failed before its folder reached `results/` can't mark main Broken (F044-4); the checks workflow on main still does.
  - On an absurd board (dozens of open questions), BOARD.md drops the lower sections and folds Needs you ("+N more on the status page") to stay under 4,096 bytes; the page shows everything.
  - The Dev Handover's questions can't be counted (the page can't read it), so they're a link at the end of Needs you, not numbered rows.
  - The auto-merge only works while Settings → General → Allow auto-merge stays on (it is on today); if it's turned off, the workflow warns and the pull request waits for a click.
- **Flags closed / opened:** none closed. Opened in `flags/044.md`: F044-1 (ASK, UI column for "Approved UI v11"), F044-2 (ASK, queue's Running pill dropped as the frames show), F044-3 (ASK, BOARD.md TRENDS shows the indicators), F044-4 (OPEN, release runs that never filed results).
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/131 (branch `claude/epic-franklin-5g2fn6`)
