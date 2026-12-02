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

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):**
- **Bot minimum (met / not met, with numbers):**
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):**
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
