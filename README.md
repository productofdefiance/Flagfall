# Flagfall Arena — playtest board

Flagfall Arena (working title) is a turn-based hex game that sits between a sport and a battle. Two squads defend one flag each. You win by knocking down the enemy flag, or by removing every enemy unit.

This repository holds the browser playtest board (rules engine and computer opponent), its tests, the simulation tools and the build briefs. The game's rules themselves are recorded in the **Game Laws**, kept outside this repository by the Editor.

## What is where

| Folder / file | What it is |
| --- | --- |
| `board/` | The playtest board. `engine.js` is the rules (no screen code). `fields.js` holds the fields, one per format (Brief 014). `data.js` holds the unit cards and the rule-set presets (match3, v1, v2, v3, v3.1 to v3.9). `bot.js` and `brain.js` are the computer opponent (Brain 8 is the default opponent since v3.15.00; Brain 5 plans its turn; Brain 6 knows the clock; Brain 7 keeps its lead; Brain 9 plays to finish). `app/` (the screen code, one file per screen area since Brief 045: `app/core.js` first, `app/main.js` last), `ui.js`, `skin.js` and `index.html` are the screen (`ui.js` holds the attack preview's and unit card's wording and logic, with no drawing, so it can be tested). `version.js` holds no number in the repository: `tools/stamp-version.js` counts the game version and build from merge order and stamps them into the published copy (Brief 031). `watch.js` sets up and plays a Computer vs Computer match from its seed, for watch links and the lab. `botworker.js` runs the bot's thinking for the board in a Web Worker, so the screen keeps drawing (Brief 034); the lab and simulators still call the bot directly. Open `index.html` in a browser to play, or use the play links below. |
| `board/tests/` | Automatic pass/fail checks (see below). |
| `sims/` | Scripts that play games and make results. `sims/lab/` is the lab: it plays job orders on GitHub and files the results (Brief 008). The older scripts (`baseline.js`, `h2h_*.js`, ...) still deal their old seeds, so old studies can be re-run. |
| `results/` | Every simulation result, one folder per run (`results/README.md` says how). Start at `results/INDEX.md`. The studies from before the lab are in `results/pre-v3.05.00/`. |
| `studies/` | Job orders for the lab: `queue/` waiting, `done/` played. |
| `redteam/` | Probe scripts from the independent evaluation. They target rule set v3 on purpose, to show the bugs v3.1 fixed. |
| `sims/moments/` | Match moments (Brief 065): a match record as a turn-by-turn story with its flagged moments, and an exam that plays a brain through saved ones (`sims/moments/README.md`). |
| `data/` | Match 3's move log, which the replay test uses. No other human match record belongs in this repository: they are private (Brief 065). |
| `briefs/` | **Chat → Code.** One brief per build, numbered. Claude Code adds a `## Report` section to the brief it built. |
| `FLAGS.md` | **Code → Chat.** Numbered open issues, including questions Claude Code needs answered (`ASK`). |
| `flags/` | New flags since Brief 021: one file per brief (`flags/NNN.md`, names `FNNN-1`, …) so two builds can't clash on a name. `FLAGS.md` keeps F1 to F48. |
| `sims/status/` | The status board (Brief 021; page redesign Brief 023): `board.js` builds it, `page.js` draws the page and runs its Refresh button, the `status board` workflow puts it on the `status` branch and at https://productofdefiance.github.io/Flagfall/status/. |
| `CLAUDE.md` | Standing instructions for Claude Code. |
| `CHANGELOG.md` | One entry per build, newest first, in plain language. |

## How work flows

1. The Editor and Claude (in chat) agree a change and record it in the Game Laws.
2. Chat writes a brief in `briefs/`.
3. The Editor tells Claude Code: "Build brief NNN."
4. Claude Code builds on a branch, runs every check, fills in the brief's Report, updates `FLAGS.md`, and opens a pull request.
5. The automatic checks run on the pull request. The Editor merges only when they pass.

## Play links

- `main`: https://productofdefiance.github.io/Flagfall/
- Each open pull request: `https://productofdefiance.github.io/Flagfall/pr/<number>/` (also the last line of its description). It's removed when the pull request closes.

The `play-links` workflow publishes these to the `gh-pages` branch. GitHub Pages must be switched on once: Settings → Pages → Source: Deploy from a branch → `gh-pages` / root → Save.

## Running the checks

First stamp the version into your working copy (Brief 031; it is never committed, so put `board/version.js` back with `git checkout board/version.js` before you commit):

```
node tools/stamp-version.js --local
```

Outside a GitHub workflow the stamp refuses to run without `--local` (Brief 032), so a session can't stamp and commit the number by accident.

Every test declares how it runs in its `// @test` line; `node tools/run-tests.js --level quick` runs them all (add `--job rules` for one group, `--list` to see them). Or one at a time, from the `board/` folder, with Node.js:

```
node tests/test_rules.js
node tests/test_v1.js
node tests/test_v3.js
node tests/test_v31.js
node tests/test_v32.js
node tests/test_v33.js
node tests/test_v34.js
node tests/test_v35.js
node tests/test_v36.js
node tests/test_v37.js
node tests/test_v313.js
node tests/test_v317.js
node tests/test_v318.js
node tests/test_current.js
node tests/test_fields.js
node tests/test_route.js
node tests/test_riderange.js
node tests/test_v310.js
node tests/test_stamina.js
node tests/test_reasons.js
node tests/test_kitd.js
node tests/test_brain5.js
node tests/test_brain6.js
node tests/test_brain7.js
node tests/test_brain8.js
node tests/test_brain9.js
node tests/test_brain10.js
node tests/test_brain11.js
node tests/test_brain12.js
node tests/test_brain13.js
node tests/test_brain18.js
node tests/test_version.js
node tests/test_watch.js
node tests/test_ui.js
node tests/test_phone.js
node tests/test_scoreboard.js
node tests/test_spflow.js
node tests/test_spengine.js
node tests/test_hotseat.js
node tests/test_botline.js
node tests/test_botworker.js
node tests/test_rematch.js
node tests/test_opponent_tab.js
node tests/test_events.js
node tests/test_groundwork.js
node tests/test_invariants.js
node tests/test_random_play.js
node tests/test_rng.js
node tests/test_replay.js ../data/match3_log.txt
node tests/regress_engine.js <copy of the previous board folder> 3
```

From the repository's top folder:

```
node sims/lab/self_test.js
node sims/lab/test_stall.js
node sims/lab/test_lead.js
node sims/lab/test_capacity.js
node sims/lab/test_deliver.js
node sims/lab/test_workflows.js
node sims/lab/test_queue_now.js
node sims/lab/test_night_once.js
node sims/lab/test_night_start.js
node tools/test_pages_deploy.js
node sims/moments/test_core.js
node sims/moments/test_checks.js
node sims/status/test_board.js
node tools/test_tools.js
node tools/test_tag_versions.js
node sims/lab/board_check.js 10
```

`board_check.js` plays 10 simulated games and opens the same 10 on the board in a headless browser; their moves must be identical. It needs Playwright (pre-installed in Claude sessions).

`test_phone.js` opens the board at 393 × 665 (the Editor's phone in its browser) in the same headless browser and checks the phone layout (Brief 025): no title bar or key tab in a match, the 84 px top bar, 63 px unit bar and 116 px action panel in every state, the unit bar hidden under a preview sheet, and that no action button's label wraps. It needs Playwright too; GitHub runs it with `board_check.js`.

## The lab

Simulations run on GitHub, not in a Claude session (Brief 008). Put a job order in `studies/queue/` (the format is in `results/README.md`) and the lab plays it: every night after the night checks, on demand (Actions tab → lab → Run workflow), or in a pull request that adds it. It splits the games over up to 18 machines, writes a run folder in `results/` and a line in `results/INDEX.md`, and gets them to `main` through a pull request that merges itself once the checks pass. Every game in a run's `games.csv` has a `replay` link that opens it on the board. A pull request whose game key changes (the six game files, `board/tests/rng.js` and the lab's play scripts) or whose releases file names new rules or a new brain also gets a `release` run: the baseline table at 1,000 games per format, posted as a comment with its game key, and filed after the merge under the version the build got. A screen-only build gets none; on `main` every version gets its release run or a `same games as` line (Brief 031).

Lab runs on `main` wait in line, up to 100 of them (Brief 070-2). When its turn comes, a run asks what is left to play: a job order or release run that an earlier run played is skipped, even while that run's results pull request is still open. A night or rush run takes 18 of the 20 machines, less those other lab runs are using as it starts; if that made its share smaller, it plays a short first wave and then chooses again. Known limit: a share is chosen only at the start of a wave, so a run that starts small and grows, or two that start in the same minute, can still overlap and fill all 20.

`regress_engine.js` prints one hash per rule set, leaving out only the newest preset. Run it on the board before and after a change: every rule set the change was not meant to alter must print the same hash.

On GitHub the hashes run in parts side by side (Brief 062): `node tests/regress_engine.js <board> 3 [all] --part 2/3` hashes only part 2 of 3 and starts with a `# part` line; `node sims/lab/join_hashes.js <part files>` puts the parts back into exactly what one whole run prints, and refuses, naming it, a part that is missing, cut short or given twice. The pull request check splits each board into the parts listed in `checks.yml` (`hashes` job); the release run into the hash rows of `lab.yml`'s `release-checks` matrix. `sims/lab/test_hash_parts.js` checks both scripts.

`test_v32.js` ends with a double-knockout count over 400 bot games at 7v7 and 400 at 5v5, spread over the computer's processor cores (about 15 minutes on 4 cores; up to 35 on GitHub). Give it a smaller number to try it quickly, e.g. `node tests/test_v32.js 20`; the full check is the default.

`test_stamina.js` checks the Stamina model (Brief 013): base Stamina per card, next-turn modifiers, and the floor check, which tries every combination of the shipped modifiers on every card of every preset (add `--worst` to print each card's worst case).

`test_brain7.js` checks Brain 7 (Brief 019): with all five lead behaviours off it plays exactly as Brain 5, the five test positions (each printing the model's reasoning), and legal play. `sims/brainhash.js <board> brain7:lead=0@brain5` hashes a brain with changed settings on another brain's seeds. `sims/lab/test_lead.js` checks the lead and alone measures on five saved games.

For a build that must not change play at all, `node tests/regress_engine.js <board folder> 2 all` also hashes the newest preset and prints one hash per rule set and brain (every brain, Brain 5 included). Run it on the board before and after: every line must match.

`test_brain9.js` checks Brain 9 (Brief 020): with victory values and the spent opening off it plays exactly as Brain 8, the five victory positions (press, hold, level, guard, off), each printing the model's reading of how the game will end, how finished games are valued, the spent opening at 5v5 Command 8, per-format settings in watch links (`brain9:tempoSecond.5=0` sets a 5v5-only value), and legal play.

`test_brain11.js` checks Brain 11 (Brief 040): the fort flag (`model.fortFlag`). The brief's four positions (the holder attacks from its flag where Brain 10 steps off and loses it; it still steps out when no enemy can reach the flag; B4 joins as Brain 10; `fortFlag` 0 plays game for game as Brain 10), the fort cost's three cases, and legal play. The lab's `holder_sorties` measure counts every holder sortie on every run.

`test_brain12.js` checks Brief 043's Cavalry tuning round: the four settings added to Brain 11 at values that play as before (`cav.warmRide`, `model.arcPair`, `model.fortBrace`, `model.fortGuard`), each one's test position (a rider with and without a ride next turn, the hex-centre pair at 0 and 0.5, the fort position from seed 9XUU-W3YG-CHDB turn 12), and the sim-only Pursuit probe (`game.pursuitDamagePct` 0 through a lab order's `set`: Pursuit still fires and costs 1 Stamina, with no damage; no engine change), and Brain 12 (Brain 11 with `arcPair` 0 and `trampleBrace` 0, nothing else; with Brain 11's two values written out it plays Brain 11's games). The lab's `warmups`, `fort_deaths` and `rideovers` measures count warm-ups per special, holders finished on their flag and units ridden over.

`test_v313.js` checks rule set v3.13 (Brief 049, Game Laws 2.7 and 2.8): at the turn limit more flag damage wins and level on the flag is a draw (fewer units lost no longer counts), the double knockout the same, the "Draw at the turn limit" wording, and F012-2-1: no unit is offered a move onto its own hex (every rule set), while two moves out and back, an Evade back to where the unit began its turn and a Breakaway through its own start hex stay legal.

`test_v317.js` checks rule set v3.17 (Brief 068, Game Laws 6.17): Skewer at 1.5 times a normal hit on the enemy next to it and a normal hit on the one behind, each position on v3.16 too with its old number (Armor, Brace, Dodge and Support count first, a unit on a flag is never hit, only the first enemy reacts and only if it survives, Skewer never takes the hex), the ability line, the special sheet, and Brain 17 reading the multiplier.

`test_v318.js` checks rule set v3.18 (Brief 069, Game Laws 3.14, 3.8, 5.2, 6.4, 6.11, 6.12): Hunker Down (4 less from each hit on a braced Heavy Ranged, no Mark), Quick Draw (a braced Light Ranged shoots back at the first hit from 2 or 3 hexes), Trample from the HP left (any attack from next to it) and Pursuit without damage, each position on v3.17 too with its old result; the fort, only the aimed unit reacting, Evade, Breakaway, the ends of a match and the Stamina floor; the sheet's numbers against what the engine deals over every dice result; Brain 17's `quickDrawBrace`; and the lab's `braces_by_unit` measure.

`test_brain13.js` checks Brain 13 (Brief 049): Brain 12 plus Brain 9's victory values, an empty per-format block and two holder settings (`model.fortPull`, `model.loneHold`); with the victory values and both settings off it plays Brain 12 game for game; Game 4's position (13v13, turn 13: Brain 12 walks its lone holder off its flag, Brain 13 doesn't); the settings staying silent where they shouldn't fire; the fort flag and the victory term together near the limit. The lab's `open_flag` measure counts side-turns ending with a side's flag empty while an enemy could pull it next turn, and how often it then fell.

`test_brain18.js` checks Brain 18 (Brief 067): with every new setting off it plays Brain 17 game for game in all four formats; `approach.respect` 0.5 and 1 play the same game (it is a switch; the weight is `warmedRespect`); a position for each new setting that differs with it on (`respectOnce`, `standoff`, `holdEvade` 3, `killBonus`, `fortSoon`); six hand-made positions printed for Brain 17 and Brain 18 (P1, the stand-off against warm Charges, is pass or fail); and the lab's `together`, `unfinished` and `archer_wait` readings.

`test_current.js` is the tripwire (Brief 058): the one test that names the current default opponent and the newest preset. Every other test checks a brain or a rule set by its id and never which one is current, so a build that changes the default or adds a rule set updates only this file among the old tests, and says so in its Report.

`test_random_play.js` plays games of random legal actions on the newest preset in all four formats (Brief 049): deployed as the board does, then each step a random kind and a random action of that kind from `E.options`, dice from `tests/rng.js`. It fails on a crash, an impossible state, a listed action the engine refuses (unless its kind is on the test's allow-list, each with an `ASK` row) or a game with no result. `node tests/test_random_play.js 25` plays 25 games a format.

`test_riderange.js` checks the range shown for a warm enemy rider (Brief 069): next turn's Stamina, a move first where it helps, and that every Charge or Breakaway the engine allows next turn, on 224 seeded random positions, is inside it.

`test_route.js` checks routes (Brief 017, Game Laws 2.11, rule set v3.9): each set-up in the brief and its mirror, that older rule sets still jump, that the move hexes offered don't change, the board's preview functions, and that `route()` names exactly where a move ends and what it meets on 1,000 random legal moves.

`test_ui.js` checks UI v2 (Brief 009): the outcome bar merges equal neighbours, changed numbers are red only when they hurt the side to move, the preview's Evade equals the engine's, every unit card's text, and that nothing the board shows says "being" (units are counted in unit cap, UC).

`test_events.js` checks the match log's facts (Brief 018): one entry per log line, rebuilt the same on replay, never in a saved record, a holder's HP from the display split. `test_hotseat.js` opens the board at 393 × 665 and checks the turn cue, the three hot-seat views, zoom, gestures (a touch that moves more than 8 px never taps) and the match log; it needs Playwright. `sims/shots_018.js` makes Brief 018's screenshots.

`test_invariants.js` plays 30 bot games on the newest preset and fails on any impossible state.

On GitHub, `checks` runs the quick set on every pull request, in parallel jobs, in a few minutes. `test_v32.js` runs there with a short count (`node tests/test_v32.js 40`). The `night-checks` workflow runs the full 400 + 400 count and 100 impossible-state games every night at 07:07 UTC (2:07 am ET in winter, 3:07 am in summer), early in the lab's night window (2 am to 10 am ET, Brief 070), then starts the lab. It can also be started from the Actions tab (night-checks → Run workflow), or by giving a pull request the label `full checks`. A failing night run opens a "Night checks failed" issue. A pull request that changes `board/` must add `releases/NNN.json` for its brief (at least ZZ) and `changelog/NNN.md`, and never writes a number in `board/version.js`: the number is counted at merge (`tools/check-release.js`, Brief 031). The `waits-on` check fails while a brief in the brief's `Waits on` row has not merged. A docs-only pull request skips the game jobs.

Last full pass: 17 Nov 2026 (replay: 386 checks, 0 mismatches; match3, v1, v2 and v3 hashes identical to the previous board).
