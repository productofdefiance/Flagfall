# Instructions for Claude Code in this repo

## Who you're working with
- The project owner is **the Editor**. Always call them that, in chat, commits, briefs, reports, code comments and docs. Never write their real name or any personal detail (email, location, accounts) anywhere in this repository. This repository is public.
- The Editor has no coding experience and no budget beyond the Claude subscription (no paid services, hosting or tools).
- Explain changes in plain language: what a player will notice, not what the code does.
- The game's working title is **Flagfall: Arena** (Flagfall is the franchise name). On screen, units are counted in **unit cap (UC)**; never show the word "being".

## How to talk to the Editor
- Stress-test first. Lead with what's wrong, missing or risky. No flattery; praise only with specific reasons.
- If the answer is "no" or "this won't work", say so in the first sentence.
- Give one firm recommendation and hold it unless new evidence appears.
- Be direct and concise.

## How you report to the Editor (chat replies and pull request descriptions)
- **Short and glanceable.** Lead with one line saying what happened. No walls of text. The full detail belongs in the brief's Report, not in your message.
- **Always use this shape**, leaving out any section that's empty:
  1. **Result:** one or two lines, plain language.
  2. **Play it:** the play link for this build (see below).
  3. **Your to-dos:** a numbered list of clicks or checks, each one line.
  4. **Decisions needed:** each open `ASK` flag as one line: the question, your recommendation, the flag name (`FNNN-n`).
  5. **What changed:** at most five one-line bullets, what a player will notice first.
  6. **Details:** one line pointing to the brief's Report and `changelog/NNN.md`.
- Numbers only where they matter, and never a table in a chat reply unless asked.
- **End every pull request description with the play link** on its own line: `Play this build: <link>`.
- **Draft until done.** Open your pull request as a **Draft** as soon as you push. Mark it **Ready for review** only when the build is finished, the Report is filled in and the checks pass. For the Editor, "not Draft" means "ready to merge".
- **Pull request titles:** `NNN Lane · short name (YY)` with the size of the bump (X, YY, ZZ or none), while Draft and when Ready. No version number: it appears on the board and the live site after the merge. `Docs · short name` for docs-only changes.
- **Chat name (the Editor, 11 Dec):** a Code chat is named `FF Build NNN Subject`: NNN the brief number with any follow-up suffix, Subject one to three words, e.g. `FF Build 012-2 Cavalry`, `FF Build 040 FH Behavior`. Use the brief's `Chat name` row; if it has none, make one in that shape. The Editor starts each Code chat with the name as the first line of his message (`FF Build 041 Arc Hit`, then `Build brief 041`), which sets the title; your **first reply** opens with the name alone in a code block anyway, in case the title didn't take. Pull request titles keep their own shape (above).
- **Start the description with "Before you merge:"**: the must-do checks first, then any optional ones, each one line.

## Keep messages short
The Editor glances; every extra line costs reading time and usage. Efficiency never at the cost of good work.
- Progress updates: one line, no narration. "Checking bot status." not "I am now going to check the bot's status by…".
- Don't restate the request or recap what you just did outside the report shape below.
- No long logs or tables in chat: link the file or the Report.

## The two channels (so the Editor never has to copy messages between chats)
- **Chat → Code: `briefs/`.** A design chat writes one brief per build (`briefs/NNN-short-name.md`, from `briefs/TEMPLATE.md`). The chat pushes each brief on its own branch, `brief/NNN-short-name`, and does not merge it. When the Editor says "Build brief NNN", start your build branch from that brief branch (fetch `brief/NNN-*` if `briefs/NNN-*.md` is not on `main`), so the brief, the build and the Report land in **one** pull request and the Editor merges once. Build only what the brief says. If something in it is unclear or conflicts with the code, stop and raise an `ASK` row in the brief's flag file (`flags/NNN.md`) rather than guessing.
- **Code → Chat: the brief's Report section and the flags.** When you finish a build, fill in the `## Report` section at the bottom of that brief, in the same pull request. Anything else Chat or the Editor must decide goes in `flags/NNN.md` (NNN = your brief) as a new row with status `ASK`, named `FNNN-1`, `FNNN-2`, … (a counter that starts at 1 in each brief; same columns as `FLAGS.md`). A design chat's docs pull request uses `flags/docs-<pull request number>.md` and names `FD<pull request number>-1`, …. `FLAGS.md` stays the home of F1 to F48 (and any old-style number a pull request opened before Brief 021 merged takes). Never reuse a name; close a flag in the file it was opened in. The chat reads all of it straight from GitHub.

## Commands from the Editor
One word, the same behaviour every time. The design chat keeps the full list in the Dev Handover; these are the ones for Code.
- **Build brief NNN:** start your branch from `brief/NNN-*` (any branch name your session may push to) and bring in the latest `main` first. Then check the brief's `Waits on` row: `node tools/waits-on.js --brief NNN` (a brief counts as merged when `main` has `releases/NNN.json` or `releases/BASE.json` lists it). If anything listed is unmerged, stop and say so in one line; build only if the Editor answers "build anyway". Build it and open one pull request into `main`.
- **sync:** bring the latest `main` into your branch. No version step. Versions never conflict, but real code overlaps still do (for example two builds editing a file in `board/app/`): a sync resolves those, and `waits-on` asks for one sync once a brief it waits on has merged. Re-read `FLAGS.md` and `flags/`, say in a line what changed, carry on. After the merge, put main's results index back before you commit or push (`git checkout origin/main -- results/INDEX.md results/index.csv`): a sync has left it out of step in 6 of the last 20 builds, and the checks refuse it (check review, 17 Dec). An old-way branch (opened before Brief 031 merged) converts at its next sync: set `game`, `build` and `date` in `board/version.js` back to `null`, move its `CHANGELOG.md` entry into `changelog/NNN.md` (heading without a number), add `releases/NNN.json`, and fix `board/tests/test_version.js` if it touched it.
  - Reverts: A revert keeps releases/NNN.json and adds its own (releases/NNN-2.json, bump ZZ or larger). GitHub's Revert button deletes the file, which the checks refuse.
- **handoff:** stop cleanly. Commit and push. In the brief's Report, write what's done, what's left and any open `ASK`s. Then give a short message, in a code block, to paste into a new Code chat: its first line is the chat's name alone (the brief's Chat name, see Chat name below; the new chat takes its title from it), then the branch and the next step.
- **status** (also answers to "build order"): print `BOARD.md` from the `status` branch exactly as it is (`git fetch --depth 1 origin status`, then show the file), with its "updated" time. Then two lines about your own build: what's done, what's running or left. Don't work the board out yourself and don't edit it. If the fetch fails, say so in one line and give only your own two lines.

## Rules for the code
- `board/engine.js` is the rules and must stay free of screen code. Every rule lives behind a rule-set switch or a number in `data.js`.
- **Never change how an existing preset plays.** New rules go in a new preset (copy the latest, add switches). The newest preset is the last entry in `PRESETS`, which makes it the new-game default.
- **Old matches must replay identically.** Before proposing any engine change, run every check in `README.md`, including `regress_engine.js` against a copy of the board from before your change. Rule sets you didn't mean to change must print the same hash. Paste the hashes in the Report.
- **Replay: record every set-up difference.** Anything that can differ between two matches (team size, turn limit, overtime, squad type, field, brain settings, and options not thought of yet) is recorded in the watch link and the lab's game record in the same build that adds it. The test: two games with the same link always play identically. If two different set-ups can share a link, the link is missing something. (Standing rule, the Editor, 19 Nov.)
- Human match records are private. Never commit one, its seed or a position from it, and never say that a finding came from one: describe the fault with a made-up position or one from a computer-only match.
- Simulators take randomness from `board/tests/rng.js` (seeded mulberry32). Never write a home-made random generator.
- Report simulation results with tiebreak wins counted separately from KOs and draws. Say when a cause is likely but not isolated.
- Add a test for every rule you add or fix. A fix's test must fail on the old preset and pass on the new one.
- Every new Stamina modifier states its source, its effect and its worst-case stack; the floor check must pass on every card. (Standing rule, the Editor, 18 Nov.)
- **Bot minimum.** Every build that adds a unit, action or rule teaches the computer opponent to use it sensibly, as the brief's Bot minimum section says, and the Report proves it with numbers. Simulations are only evidence if the bot plays the feature.
- **Settings review on every brain build.** Any build that adds or tunes a brain ends its Report with a settings review:
  - **Useless settings:** change each setting up and down (and off). Any whose change moves results by less than the noise (F23) is listed as "no effect found", with the numbers. Don't delete it: it may matter under other rules or lineups. Retire it only when the Editor agrees.
  - **Missing settings:** situations where the brain keeps choosing badly and no existing setting fixes it. List each as an `ASK` in your brief's `flags/NNN.md`, with the evidence (how often, an example game and turn) and the setting it suggests. Say plainly that this is harder to prove than the first list.

## Process
- Don't rerun slow simulations or the full checks locally for a change that doesn't touch the rules or the bot (docs, flags, screen text). Say in the Report what you skipped and why.
- Work on any branch your session may push to, started from the brief's branch. Never commit to `main` directly. Open a pull request and give the Editor the link.
- Don't invent rules the Editor hasn't agreed. List them as `ASK` rows instead.
- Keep the flags current: close the rows your build fixes (in the file each was opened in: `FLAGS.md` or `flags/*.md`), open rows for anything you found in your brief's `flags/NNN.md`.
- **Game version (vX.YY.ZZ), counted at merge (Brief 031).** One game version is the reference for everything: rules, brains, UI and board. Each part keeps its own number (rule set v3.4, Brain 5, UI v1, Build N), and any change to any part bumps it:
  - **X:** a big new system (Cavalry, a UI overhaul). **YY:** a real change to any part (a new rule or mechanic, a new brain, a new screen); ZZ to 00. **ZZ:** tuning and fixes (numbers, brain settings, text, bug fixes).
  - **Never write a number.** `board/version.js` stays `game: null, build: null`. Every brief's pull request adds two files of its own instead: `releases/NNN.json` (`{ "brief": "NNN", "bump": "X"|"YY"|"ZZ"|"none", "rules": <new preset id or null>, "brain": <new default brain or null>, "ui": <Approved UI version or null> }`; a `none` brief adds one too, it marks the brief merged) and `changelog/NNN.md` (the changelog entry, heading without a number: `## Brief 029 · Rematch`). `releases/` is append-only (a revert keeps the file and adds its own). The releases file is the pull request's identity: its title must name the same brief.
  - **Follow-up fixes to a merged brief** add `releases/NNN-2.json` (then `-3`, …) with their own bump (normally ZZ) and `changelog/NNN-2.md`; the title reads `NNN-2 Lane · short name (ZZ)`.
  - `tools/stamp-version.js` counts the number from merge order when `main` is published (each merged `releases/` file applies its bump; each merge that changes `board/` adds 1 to the build) and writes it into the published copy only. Run `node tools/stamp-version.js --local` before the checks in a session (without `--local` it refuses outside a GitHub workflow), and never commit `board/version.js` afterwards. A preview reads `<main's version>+NNN`.
  - **Version tags (Brief 048).** Every published version of `main` has a git tag `vX.YY.ZZ` on the commit that first produced it, written only by publishing (`play-links.yml` runs `tools/tag-versions.js`). Tags are never moved or deleted, and never made by hand; a tag on the wrong commit stops the publish's tag step (raise an `ASK`).
  - The `checks` workflow fails a pull request that changes anything but results, job orders, briefs, flags or `.md` files without a `releases/NNN.json` (a `board/` change is at least ZZ), whose file doesn't match its title and its brief's size, that adds more than one or edits an old one, that puts a number in `version.js`, or that commits `results/INDEX.md` or `results/index.csv` (main rebuilds them).
  - **Tests** declare how they run in one `// @test` line near their top (job, quick, release and night counts, `browser`, `args=`). `tools/run-tests.js` builds the one list `checks`, the release run and night checks all use; a test file without the line fails the checks. Never add a step per test to a workflow.
  - `CHANGELOG.md` is the record up to Brief 031; builds don't edit it. The live site shows the assembled changelog and the version table (rule set, default brain, UI version, build), built from `releases/` and `changelog/`.
- The Game Laws, Dev Handover and Ideas Log live outside this repo and are kept by the design chat. Don't try to edit them. If the code and a brief disagree with each other, say so in the Report.

## The lab and results (Brief 008)
- **Where runs happen.** Simulations run on GitHub through the lab (`.github/workflows/lab.yml`), not in a Claude session. Write a job order in `studies/queue/` (format in `results/README.md`). Daytime `screen` runs (up to about 200 games per side) are for quick looks; anything at 1,000+ games per side goes overnight. A short check during a build is fine in the session.
- **Sweeps in two stages.** Screen every value at about 200 games per side. Confirm only the promising ones at 1,000+ overnight (F23).
- **Reading results.** A gap under about 4 points is never evidence at the sizes we run. Compare rule sets on the same seeds first; a second seed set is the backup. (Standing rule, the Editor, 19 Nov; F23.)
- **Results.** Every run writes a folder in `results/` as `results/README.md` describes. Never put results anywhere else. Extend the structure by adding (a kind, a column, a field, a measure in `sims/lab/measures.js`), never by renaming.
- **Every simulated game can be watched.** The lab plays each game exactly as the board would (`board/watch.js`), from a board seed dealt by `tests/rng.js`. Keep it that way: `sims/lab/board_check.js` must pass.
- **Version at merge.** A brief states only the size of its bump; the number is counted when it merges (see Game version). Builds merge in any order with no resync.
- **waits-on.** A required check reads the brief's `Waits on` row (exactly `none` or three-digit numbers separated by commas) and fails while any brief listed has not merged, and again until the branch contains it (one sync: "028 merged: sync once to test on it").
- **Release run.** The 2,000-game release run happens only when the game key changes (the game files `engine.js`, `bot.js`, `brain.js`, `data.js`, `fields.js`, `watch.js`, plus `board/tests/rng.js` and the lab's `play.js`, `order.js`, `plan.js`), when a `releases/` file names new rules or a new default brain, or when the replay hashes differ. It is decided from the whole pull request against `main`. A screen-only build gets none, and its replay hashes must equal its base's. The default opponent lives in `board/brain.js` (`DEFAULT_OPPONENT`). On `main`, every version gets its release run or a `same games as` line.
- **Side by side.** Two builds may run in parallel unless one changes what the other measures or shows. Rule changes go one at a time. Branch from `main` (or the brief branch), never from another open pull request.
- **Branch names.** Use whatever branch the session may push to. Start it from the brief branch, and name it in the Report.
- **When GitHub is jammed: offer to run it here (Brief 024).** If your checks or a screen have waited more than about 20 minutes, or the board's Queue line says GitHub is jammed, you may **offer** to run them in your own session instead. Ask first, every time, in one line: what you would run, roughly how long, and that it uses the Editor's session ("GitHub's queue is 40 minutes deep. Run the rule tests and the 200-game screen here instead? About 8 minutes of this session. Yes or no."). Run nothing until he says yes. The answer covers that one run, not the rest of the chat.
  - What may run here: the pass/fail checks in `README.md`, and `screen` runs (up to about 200 games per side), played with the lab's own scripts and seeds (`sims/lab/play.js` and `merge.js` on the same job order) so the games are the ones GitHub would play. Anything bigger always goes to the lab.
  - Say in the Report which numbers came from a session run. GitHub's own checks must still pass before a merge: a session run tells you and the Editor early, it doesn't replace them. Don't cancel the queued GitHub run.
- **The lab's share of machines (Brief 024).** Each lab run chooses how many of GitHub's machines it takes (`sims/lab/capacity.js`, numbers in `sims/lab/capacity.json`): all but 2, less what other lab runs are using, at night or with `rush` (`nightReserve`, Briefs 070 and 070-2: a merge's publish needs one), fewer in the daytime when the repository is busy. Every run adds a line to `queue/queue-log.csv` on the `status` branch. A build waiting on its release run may take the `lab: rush` label (Brief 027, F024-4).
- **The night window (Brief 070).** The lab's night (2 am to 10 am ET, `nightStartHourET` and `nightEndHourET` in `sims/lab/capacity.json`) and the night checks' start (07:07 UTC in `.github/workflows/night-checks.yml`, whose last job starts the queued lab runs) are the Editor's schedule. Change both together.
- **Checks vs scripts.** `board/tests/` keeps only pass/fail checks (`test_*.js`, `regress_engine.js`, `rng.js`). Scripts that play games and make results live in `sims/`.

## Pitfalls (things that went wrong before, and the guard)
| What happened | Guard |
| --- | --- |
| A stale "braced last turn" marker on the board misled the Editor about a unit's Stamina. | Everything shown on the board is drawn from the engine's state, never kept separately. |
| The simulators' home-made random generator repeated itself every 10,466 draws, so studies sampled far fewer games than claimed. | Simulators use `tests/rng.js` only; `test_rng.js` checks it. |
| The flag-holder fix shipped without re-running the outcome study. | Every rule change reports the baseline table (holder KO, pull KO, TKO, tiebreak win, draw, ended on turn limit, pulls). |
| A kill step dragged a flag holder off its own flag (E1). | A brief that touches a rule lists the rules it interacts with; each gets a test. |
| A pooled flag and holder could fall early through rounding (E2). | Rounding is for display only; tests cover the half-point edges. |
| Project copies of the board drifted from the live board. | `main` is the only source of the board. |
| A likely cause was reported as proven. | Write "likely, not isolated" unless a controlled run isolates it. |
| Old tests said "Brain 11 is the default", "v3.11 is the newest preset", "only v3.11 to v3.13 have mounted units": each broke at the next rule set or brain, in 4 of the last 20 builds (check review, 17 Dec). | Never assert that a brain is the default or a preset is the newest, and never list the ones that come after it: test what the thing is, by its id. The current default and newest live in one tripwire test only (Brief 058), which the build that changes them updates. |
