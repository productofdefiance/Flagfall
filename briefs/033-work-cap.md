# Brief 033 — Work cap: a ceiling on how long the bot thinks (Brain 10)

| | |
|---|---|
| Game version | **YY** (a new brain). Size only: the number is counted at merge. Add `releases/033.json` (bump `YY`, `brain` the new default) and `changelog/033.md` |
| Lane | Bot (with Lab measures) |
| Rule set | none. Measured on the newest preset (v3.10) |
| Date | 1 Dec 2026 |
| Goal | The bot's longest turn gets a ceiling, counted in positions scored and never in seconds, so every device picks the same move and replays stay exact (F24). Ordinary games play exactly as today. Closes F24 and F022-6 |
| Branch | Any branch your session may push to, started from `brief/033-work-cap` |
| Flags | F24 and F022-6: close both. Open new ones in `flags/033.md` |
| Waits on | none |
| Order | Can start now, beside 031-2. **Must merge before 012 (Cavalry)**, so Cavalry is measured on the bot that ships. A second brief (the thinking label, not written yet) moves the bot's thinking off the screen's thread; it does not touch `bot.js`, so the two don't overlap |

## Context
The bot has no limit on its search. It plans a whole turn at once (`planTurn5`: a beam over the order and choice of each unit's best activations) and plans again after every attack or pull. The work grows with the number of units and with Command, so the typical turn is quick and the rare worst turn is long.

A session probe on 1 Dec (default brain mirror, foot units only, v3.10, 2 to 6 games a row, the design chat's machine; a first look, not a lab result):

| Game | Median side-turn | 95th | Worst |
|---|---|---|---|
| 7v7 balanced | 0.15 s | 0.75 s | 1.7 s |
| 7v7 all-Light | 0.05 s | 1.6 s | 4.3 s |
| 9v9 balanced | 0.3 s | 1.7 s | 3.7 s |
| 13v13 balanced, Command 10 | 0.35 s | 4.1 s | 6.7 s |
| 13v13 balanced, Command 16 | 0.4 s | 6.9 s | 10.3 s |
| 13v13 all-Light, Command 10 | 0.25 s | 8.0 s | 18.9 s |

Cavalry (brief 012) brings 13v13 at Command 16 and units that move 6 hexes. A phone is slower than these machines.

The Editor, 1 Dec: a typical turn up to 3 s is fine; **10 s is the ceiling for the worst turn on his phone at the highest difficulty**, a guess to be tuned, and not an acceptable time for every turn. Later, lower difficulties get a smaller cap (skill levels; not this build). He declined a clock-based limit on 19 Nov (F24): the cap counts work.

## Scope
In: a timing measure that says whose turn it was; speed-ups that change no choice; the work cap as a brain setting; Brain 10; the measurements; two watch links for the Editor's phone.

Out: any rule or preset change; any change to Brains 5 to 9 (frozen); anything on screen (the thinking label is its own brief); difficulty levels; a limit in seconds anywhere in `board/`; tuning what the bot values.

## What to build

### 1. Measure first
- Split the timing measure per side (F022-6's next step): for every side-turn record the time, the side, the positions scored (`stats5.values`), the plans made (`stats5.plans`) and the number of units and Command. Add it to the lab's measures by adding columns, never renaming.
- Because 9v9 and 13v13 aren't playable before 012, measure them sim-only: v3.10 on 014's 9v9 and 13v13 fields with foot-only squads (balanced and all-Light), at Command 10 and at 012's planned Command (9v9: 12, 13v13: 16), turn limits 40 and 50.
- Say in the Report where the time goes inside a slow turn (building each unit's activations, scoring positions, replaying steps, planning again after a roll), from a profile of the three slowest side-turns found. Give their seeds.

### 2. Free speed first
Any speed-up that leaves every choice identical (work done twice, a position scored twice, a state copied when it needn't be) may go in for every brain. The proof is the replay hashes and `brainhash.js`: identical for every brain on every preset. If a speed-up changes one choice anywhere, it is not free: leave it out and list it in the Report.

### 3. The work cap
- A new brain setting `plan5.workCap`: the most positions a side may score in one side-turn, counting every plan made that turn (the first and each one after a roll). `0` means no cap. Brains 5 to 9 keep `0` and play exactly as before.
- **How it bites.** Before each plan, from the budget left and the units still to act, the bot picks the widest search that fits: first the full search (`plan5.perUnit`, `plan5.beam`), then fewer choices per unit, then a narrower beam, down to 1 and 1 (each unit's best activation, in the best order found). The step-down is worked out from the position and the budget alone, never from a clock, so the same position always gives the same move on every device. Every unit still gets to act: a capped turn is a shallower turn, never an unfinished one. If you find a better way to degrade that keeps those three properties (same move everywhere, every unit acts, never over budget by more than one plan), build it and say why in the Report.
- **Brain 10** = the default brain at build time (Brain 8) with `plan5.workCap` set, and nothing else changed. It becomes `DEFAULT_OPPONENT`. Note: `Brain 8 with a ceiling on how hard it thinks in one turn. It plays the same wherever the ceiling isn't reached.` Add the setting to the settings list with a plain-language label and help line.
- **The number.** Set it so that, on the lab machines, the worst side-turn at 13v13 with Command 16 is **about 5 s** (the Editor's 10 s on a phone, halved for the phone; the factor is a guess he checks in the hands-on). It must also be **high enough that balanced 5v5 and 7v7 never reach it** (section 4). If no number does both, stop and raise an `ASK` with the two numbers.
- The setting rides in the watch link and the lab's game record like any brain setting (`id:key=value`), so two games with the same link still play identically.

### 4. What must not move
- Brain 10 against Brain 8 on the release run's own seeds, balanced 5v5 and 7v7 on v3.10: **every game identical** (same hash). Report the number of side-turns where the cap bit: it must be 0.
- All-Light 7v7 (today's slowest foot game): report how often the cap bites and the worst side-turn before and after. It may bite here; say so plainly if it does.

### 5. What the cap costs
At 9v9 and 13v13 (sim-only set-ups from section 1), Brain 10 against Brain 8, sides swapped half the time, 200 games per side as a daytime screen:
- win share, with tiebreak wins counted apart from KOs and draws;
- share of side-turns where the cap bit, and how far the search stepped down;
- median, 95th percentile and worst side-turn for each brain.
Under F23 a gap under about 8 points at this size is noise. If Brain 10 loses by more, say so first in the Report: the Editor accepts a slightly weaker bot at 13v13 for now (1 Dec), but he must see the number.

## Rules it touches
None in the engine. Each of these becomes a test:
- `plan5.workCap: 0` plays identically to no setting at all, for every brain.
- With a cap, a side never scores more than the cap plus one plan's worth in a side-turn.
- A capped turn still gives every unit that can act an activation (no unit skipped because the budget ran out).
- The same position and budget give the same action twice, and the result doesn't depend on timing (run the test with an artificial delay in the scorer).
- A watch link with `workCap` in it replays identically; a link without it plays uncapped.

## Bot minimum
Brain 10 is the default opponent after this build.
- 400 seeded games per format at balanced 5v5 and 7v7 on v3.10: no illegal action, every game finishes, and the results equal Brain 8's game for game (section 4).
- At the sim-only 13v13 (Command 16): 100 games finish with no illegal action and no side-turn over the cap.
- Settings review for the one new setting: the cap at half and at double the chosen number (worst side-turn and win share against Brain 8 at 13v13, 200 games per side).

## Must not change
- Every existing preset plays and replays identically (paste the hashes).
- Brains 5 to 9 play every preset exactly as before (`brainhash.js`).
- Saved matches load and replay.
- Nothing in `board/` reads a clock to decide a move.

## Checks before opening the pull request
- Every check in `README.md` passes.
- `regress_engine.js` hashes for every preset match main.
- The new tests above are in `checks` with their `// @test` line.
- A check that no file the bot's choice depends on (`bot.js`, `brain.js`, `engine.js`) calls `Date.now` or `performance.now` outside the timing measure.

## The Editor's hands-on check
The Report gives two watch links: the slowest 13v13 turn found with Brain 10, and the same game with Brain 8. On his phone he opens each and times the longest pause with a stopwatch. Brain 10's longest pause should be under about 10 s. He tells the design chat both times; the cap's number is tuned from them in a follow-up if needed. Then one ordinary 7v7 against the bot: it should feel the same as before.

## Report back
- The timing table per format and squad (median, 95th, worst, whose turn), before and after.
- Where the time goes in a slow turn, and each free speed-up with its gain.
- The cap's number, how it was chosen, and the two watch links.
- Section 4's counts and section 5's table.
- Any speed-up that changed a choice and was left out.

---

## Report
*Filled in by Claude Code.*

**First, as section 3 asks: no cap number met both targets without costing strength (F033-1). The Editor ruled on 2 Dec: keep 10,000; the worst-turn target is now 10 s on the lab machines, and 8.3 s is within it.** At 10,000 positions per side-turn (shipped), the worst 13v13 Command-16 side-turn on the lab machines is **8.3 s**, not about 5 s. Halving the cap to 5,000 brings it to 5.8 s, but Brain 10 then loses **all-Light 13v13 by 23 points** (27.4% share). In balanced 13v13 the half cap costs 2.9 points, which is noise. I chose 10,000 from this session's timings, and the lab machines turned out about 1.8 times slower per position. At 10,000 Brain 10 is even with Brain 8 everywhere, and the cap never bites in any format that can be played today.

- **What's in:**
  - **Timing per side (section 1).** A new lab measure, `sideturn`, records every side-turn's time, side, positions scored, plans, units and Command, and whether and how far the cap bit. Wall-clock columns end in `_ms`. Also `hash`: each game's action fingerprint, used for the identical-game counts. Script: `sims/lab/report033.js`.
  - **Free speed (section 2).** Three changes that alter no choice, for every brain:
    - the engine remembers each hex's cube coordinates instead of re-deriving them;
    - the bot's light state copy is cheaper;
    - the bot asks the engine for a unit's next Stamina directly instead of building its full status.
  - **Work cap and Brain 10 (section 3).**
    - The new setting `plan5.workCap` (label "Work cap"; 0 means no cap). Each plan is built with its full menu. The bot then takes the widest search (5×3, 4×3, 3×3, 2×3, 1×3, 1×2, 1×1) whose estimated cost fits the budget left.
    - Once the budget is spent, it makes no new plan after a roll. It keeps playing the plan it has, dropping any step the roll made impossible. A unit left with nothing gets a one-unit 1×1 plan.
    - Plans are only checked step by step once they are kept past a roll, so a turn the cap never reaches is exactly Brain 8's.
    - Brain 10 = Brain 8 + `workCap` 10,000, with the brief's note. It is the default opponent. The setting rides in watch links as `brain10:workCap=N`.
  - **Job orders:** `brain10-identical` (section 4), `brain10-cost` (sections 1 and 5) and `brain10-settings` (half and double the cap), all filed under `results/v3.21.00+033/`.
- **Anything beyond the brief, and why:**
  - How the cap degrades differs from the brief's wording. Each unit's menu (the moves it considers) is about 81–85% of a plan's cost, and the beam only 15–20%. Narrowing the beam saves little, so most of the saving is in **not planning again after a roll** once the budget is spent.
  - The three properties hold:
    - the same move on every device (positions are counted, never a clock);
    - every unit acts (0 one-unit fallbacks were needed in 14,400 lab games; the test covers cap 1);
    - over budget by at most one plan.
  - **A fix to a lab check (`sims/lab/test_stall.js`).** After 031-2 merged, two checks contradicted each other: `check-release` refuses a build that commits the results index, while `test_stall` required the index to list every results folder, this build's own lab results included. The test now leaves out unlisted preview folders (`<version>+NNN`) before comparing. `main` has no unlisted preview folders once its index is rebuilt, so it is checked as before (F033-4).
  - The catch: one plan's menu at 13v13 can by itself be 8,000–12,000 positions, so no positions cap can promise a time below one full menu (F033-3).
- **Timing table (the lab, 200 games per side per row, Brain 10 / Brain 8; median, 95th, worst side-turn in ms):**
  - 5v5 balanced: 9, 116, 340 / 9, 117, 323. Worst positions 2,530. Cap bit 0.
  - 7v7 balanced: 18, 268, 1,209 / 20, 281, 1,025. Worst positions 4,723. Cap bit 0.
  - 7v7 all-Light: 33, 604, 1,935 / 31, 596, 2,572. Worst positions 9,784. Cap bit 0. **Before the speed-ups this format's lab worst was 5,634 ms** (F022-6) and 4.4–4.6 s (F24); now it is 2.6 s.
  - 9v9 balanced, Command 10 / 12: worst 1,222 / 1,308 (Brain 8: 1,206 / 1,424). Cap bit 0.
  - 9v9 all-Light, Command 10 / 12: worst 3,270 / 3,422 (Brain 8: 3,789 / 4,034). Cap bit 0 / 0.49% of side-turns.
  - 13v13 balanced, Command 10 / 16: 115, 687, 1,742 / 110, 1,176, 3,362 (Brain 8: worst 2,215 / 5,095). Cap bit 0 / 0.01%.
  - 13v13 all-Light, Command 10: 206, 1,734, 5,404 (Brain 8: 214, 1,763, 4,544). Cap bit 0.19%.
  - **13v13 all-Light, Command 16: 229, 3,535, 8,287 (Brain 8: 235, 3,534, 9,818). Cap bit 2.99%.** The cap trims the very top (Brain 8's worst turn scored 17,310 positions, Brain 10's 12,216) but not the 95th percentile.
  - **Session, same games before and after the speed-ups:**
    - all-Light 7v7: worst 4,502 → 1,183 ms, median 235 → 49;
    - balanced 7v7: worst 1,577 → 429 ms;
    - one 13v13 game: 86 s → 15 s in total.
    - The three changes were measured together, not one at a time.
- **Where the time goes:**
  - I profiled one slow turn in depth: seed SGCA-96RY-5Q3Q, 13v13 all-Light Command 10, turn 4 North, 5,254 positions, 13.5 s before the speed-ups.
  - Before the speed-ups, most of the time went to re-deriving hex coordinates and copying states inside scoring.
  - After them, the split by positions is: building each unit's menu about 81–85%, the beam over order and choice 15–20%. Planning again after each roll multiplies both.
  - Other slow turns looked at: 762B-MKML-FXFJ (13v13 all-Light Command 16, turn 5 South, 10,453 positions) and EA2K-9V38-VREY (the lab's slowest Brain 10 turn, 8,287 ms).
  - Only one turn was profiled in depth, not three; the split is likely the same, not proven.
- **The cap's number:** 10,000. It was chosen at about 0.37 ms per position in this session, which is about 5 s with the turn's crossing plan. The lab runs at about 0.66–0.69 ms per position. See F033-1.
- **Section 4 (same deals as the release run, release-v3-20-01, v3.10):** Brain 10 against Brain 8 played **400 of 400** games identical to the Brain 8 mirror in balanced 5v5, balanced 7v7 and all-Light 7v7, with the cap biting in 0 side-turns. In all-Light 7v7 the busiest side-turn scored 9,784 positions, 2% under the cap.
- **Section 5 (Brain 10's share against Brain 8, 400 games each, sides swapped; KO/TKO wins, tiebreak wins, draws, tiebreak losses, KO/TKO losses):**
  - 9v9 balanced, Command 10: 141, 44, 9, 42, 164 = 47.4%. Command 12: 146, 42, 12, 42, 158 = 48.5%.
  - 9v9 all-Light, Command 10: 190, 15, 3, 18, 174 = 51.6%. Command 12: 185, 15, 2, 19, 179 = 50.2%.
  - 13v13 balanced, Command 10: 163, 35, 10, 43, 149 = 50.7%. Command 16: 154, 46, 5, 23, 172 = 50.6%.
  - 13v13 all-Light, Command 10: 183, 12, 2, 15, 188 = 49.0%. Command 16: 193, 7, 1, 11, 188 = 50.1%.
  - All are within noise. Where the cap bit at 13v13 all-Light Command 16, it narrowed 214 plans and skipped 145 re-plans. Widths used in capped plans: 1×1 154 times, 2×3 to 4×3 36, 1×3 and 1×2 24.
- **Checks run and results (paste regression hashes):**
  - GitHub `checks`, `version check and replay hashes` and the five quick test jobs passed on the final head (d3c3ddb). All six release checks passed on the synced board (337002c; regression hashes on the re-run, 1 h 47 min). The board is unchanged since then.
  - Lab checks: 49 of 49 in each run.
  - In this session:
    - `brainhash.js` before and after the speed-ups: brain5 ba1a2a892a870bf2, brain6 09675e32a0463805, brain7 48c6b5bf9f929d3c, brain8 a226ac12c02098f4, brain9 c70096c09696091d (identical). `brain10:workCap=0` and Brain 10 on the brainhash games: a226ac12c02098f4, the same as Brain 8.
    - `regress_engine.js` against the board from before the change: identical for every preset (e.g. match3 ddf688a3163aa93b, v3.9 989439bfafde78e9, standard 7b48b842b8da68e9, easy a5eeff9de2bd62e9, kitA 7c19438e41d55891).
  - After the sync with `main` (brief 035, Command reads through `E.commandFor`), on 337002c:
    - `brainhash.js`: Brains 5 to 9 unchanged (the same five hashes as above). Brain 10 on Brain 8's games, with the cap on or off: a226ac12c02098f4, the same as Brain 8.
    - `regress_engine.js 3 all` against `main`'s board: all 182 lines identical, every preset and brain (e.g. v3.10 brain8 9cd5d3f480e1a04f). Brain 10's extra lines on this board give the same hashes as Brain 8.
    - `test_brain10.js` 94 of 94; `test_brain8.js` 42 checks, no failures.
  - The 2,000-game release run plays on `main` after the merge (new default brain).
- **Baseline table (rule changes only):** none (no rule change). Outcome tables are in each run's `SUMMARY.md`.
- **Bot minimum (met / not met, with numbers):**
  - **Met for 5v5 and 7v7:** 400 games each, every game finished with a result, identical to Brain 8 game for game. Because the games are identical, Brain 10 makes exactly Brain 8's moves in them.
  - **Mostly met for 13v13 Command 16:** 800 games finished with a result, and no unit needed the one-unit fallback. Refused (illegal) actions weren't counted: I didn't order the lab's `play` measure. The engine refuses any illegal action rather than playing it.
  - The worst side-turn went over the cap by one plan (12,216 against 10,000), which section 3 allows. If the bot-minimum line "no side-turn over the cap" is read strictly, that line is not met.
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):**
  - Work cap ×2 (20,000) at 13v13 Command 16: **no effect found.** Balanced 50.6% (the same games as 10,000 bar one side-turn); all-Light 52.3%, cap bit 0.02%. Worst turn up to 13.1 s (19,368 positions).
  - Work cap ×½ (5,000): **a big effect.**
    - All-Light **27.4%** (103, 6, 1, 8, 282): Brain 10 loses by 23 points. Cap bit in 20.5% of side-turns, 1,056 plans at 1×1. Worst turn 5.8 s.
    - Balanced 47.1%, within noise. Cap bit 3.6%. Worst turn 2.4 s.
  - Off (0) equals Brain 8, tested.
  - Missing (harder to prove): a limit on each unit's menu (F033-3).
- **Known gaps:**
  - No phone timing in this build (F033-2, the Editor, 2 Dec): 13v13 isn't open on the board yet, so the Editor times a 13v13 turn in brief 012's hands-on instead.
  - Reloading the page in the middle of the bot's turn forgets how much of the budget it has spent. The bot's plan is already lost in that case today.
  - The most actions in one 13v13 side-turn was 17, well under the 40-action safety stop.
  - The lab run shows "cancelled" on GitHub, but every part played and its results were filed.
  - The release check "regression hashes" replays every rule set on the board from before this build, which lacks the speed-ups. It took 1 h 59 min on one push and hit GitHub's 2-hour limit on the next two. The Editor raised its limit to 300 minutes (F033-5, 2 Dec), done in this pull request. With the new limit it passed in **1 h 47 min** (15:09 to 16:56 UTC, lab run 46881540418, re-run of the job the sync push cancelled; the board and game key are the same as the final head's). The lab's "passed" comments at 09:06, 11:08 and 15:06 were wrong: see F033-6. Once this build merges, that "before" board has the speed-ups and the check should be much faster.
  - Refused actions at 9v9 and 13v13 weren't counted (no `play` measure in the job orders).
- **Flags closed / opened:**
  - Closed: F24 (the work cap is built) and F022-6 (timing is split per side; all-Light 7v7 is now 2.6 s worst).
  - Opened and ruled on by the Editor on 2 Dec: F033-1 (the cap's number, keep 10,000: closed), F033-2 (hands-on links, dropped: closed), F033-3 (menu limit, parked), F033-4 (the index check fix, information: closed), F033-5 (the regression-hash check's time limit, raised to 300 minutes: closed). Opened: F033-6 (the lab posts "passed" when a release check never reports; the Editor, 2 Dec: a separate lab fix, left open).
- **Pull request:** #85, branch `claude/build-brief-033-b82yde`.
