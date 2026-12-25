# Brief 055 — Cavalry lab

| | |
|---|---|
| Game version | YY (locked 25 Dec 2026: rule set v3.16) |
| Chat name | FF Build 055 Cavalry Lab |
| Lane | Lab (with Rules, Units and UI) |
| Rule set | candidate presets on top of the newest preset on `main` when the build starts (v3.15, the Breakaway weave, once brief 060 merges); lab and hands-on only until the Editor locks one |
| Date | 16 Dec 2026 |
| Goal | Measure four candidate Cavalry changes, each adding one step, against a rider being worth 1.5 foot units |
| Branch | Any branch your session may push to, started from `brief/055-cavalry-lab` |
| Flags | none |
| Waits on | 051, 060, 062 |
| Order | After briefs 051 and 060 merge (060 itself waits on 059): the lab runs on the brain that rides and plans the weave (bot before rules), on the preset with the weave, so Light Cavalry is measured once with the Breakaway it keeps (the Editor, 18 Dec); and after 062, the replay hashes in parts, because this build's five candidate presets would push both hash checks past GitHub's time limits (the Editor, 20 Dec, F060-6) |

## Context
The riders do not earn their UC. Brief 043 and the format lab (docs pull request #143): all foot beats a squad with one rider 82% (9v9) and 73% (13v13), and Cavalry only loses to every type; Measurement 3 gives the riders' side 5.0% (9v9) and 13.0% (13v13). The Editor's games 10 to 17 (Dev Handover, Bot and evidence, running tally): the Cavalry-only squad won 0 of 8; Charge fired 5 times from 69 warm-ups, the nearest enemy sitting one hex outside its reach of 4 (Games 12 and 17); two Bullseyes (27) removed a full-health Heavy Cavalry (25 HP) in Game 17.

The Editor's target (16 Dec, chat FF Cavalry v4.04.01): a rider should feel as close to 1.5 foot units as possible, knowing it is one unit that strikes once and has one special; a higher-UC unit's one special must be a little better than the average foot special. Every Cavalry number is balanced toward 1.5 UC. Candidates, not locks (Ideas Log, Combat rules, 16 Dec entries).

Game Laws: 1.10 (UC), 2.2 (a squad may be under the cap, never over), 6.16 and 6.17 (specials, Charge, Javelin sizes), 3.4 (Anti-Cavalry against Cavalry Armor, unchanged).

## Scope
In: four candidate changes behind settings, the candidate presets that combine them, halves of a UC wherever a UC is counted or shown, the default 9v9 and 13v13 lineups for 1.5 UC, the lab below, a playable candidate for the Editor's hands-on.

Out: Anti-Cavalry's rules (unchanged by the Editor's ruling, 16 Dec); Light Cavalry HP; Heavy Cavalry Strength (kept at 10: Charge multiplies it); Breakaway's costs and rules (the weave, Game Laws 6.17 locked 18 Dec, is built by brief 060 and is version 0's Breakaway here); Heavy Ranged, including Pierce halving Armor (a base-eight question for the consistency pass); any brain setting (the brain is the default on `main` when the lab starts); 5v5 and 7v7 Cavalry; any lock.

## What to build
Each setting sits in the rule set at a value that plays exactly as today.

1. **Rider UC** (`game.riderUC`, default 2). Heavy and Light Cavalry count 1.5 UC each. Game Laws 1.10 counts the living things in a unit; under this setting a mounted unit's UC is this number instead. Add a card UC read (for example `uc` if set, else `beings`) and route every UC count through it: the squad check, the Lineup screen and its counters, Random, the bot's Pick lineup, the bot's value of a unit (bot.js reads `beings` for a kill and for material), the scoreboard and result screens, `capOfLineup`, `beingsLost`. Halves show as "1.5" and "8.5 / 9"; a squad may stand under the cap (2.2). List every reader in the Report.
2. **Default lineups at 1.5 UC.** Each loses 1 UC when its two riders drop to 1.5, so each gains one foot unit. 9v9: HC, LC, HM, HA, HR, LR, LA plus one Light Melee (the only foot type it lacks): 3 + 6 = 9. 13v13: today's eleven plus one Heavy Ranged: 3 + 10 = 13. Used only by the candidate presets.
3. **Javelin** (`specials.javelin.mult`, today 2): 1.5. Every format.
4. **Heavy Cavalry HP** (card `HC.hp`, today 25): 28, or 30 for version C+.
5. **Charge's ride** (version D only). `game.chargeRideCost` (Stamina per hex ridden, today 1 × hexCost) = 0.5; `game.chargeMaxHexes` (hexes a ride may cover, today 3) = 4; new `game.chargeCountHexes` (hexes the multiplier counts, default = chargeMaxHexes) = 3, so the peak stays ×2.25. The turn's 4-hex movement cap still covers any step taken before the ride plus the hexes ridden. Command is spent as Stamina is. Tackle, Marks, set spears and Vault stop or cost a ride exactly as today. Worked numbers the tests must reproduce on open ground: full Stamina (4): ride 4 straight and strike a unit 5 hexes away; one step, then a 3-hex ride, strike 5 away at full multiplier; braced last turn (3 Stamina): ride 4 straight, strike 5 away; one step then ride 2, strike 4 away; one step then ride 4: refused (5 hexes of movement).

6. **The short-squad warning** (added 24 Dec 2026, the Editor's yes, chat FF Main v4.11.00). With an odd number of riders a squad can stand half a UC under its cap with nothing that fits, and the Lineup screen says "You're 0.5 UC short. Tap Start match again to play short." every game. Warn only when at least one more unit the squad rule allows would still fit under the cap; otherwise the first tap starts the match (or Done, or Next). A squad with room for another unit warns as before. Same rule on the bot's lineup screen. Tests: 13v13 at 12.5 UC, no warning; 13v13 at 11.5 UC, warning; Cavalry only at 9v9 with 8.5 UC, no warning; a foot squad 1 UC short on v3.15, warning as before.

**Locked (the Editor, 24 and 25 Dec 2026):** step 1 (riders at 1.5 UC), step 4 at **28 HP**, step 5 (Charge's ride); step 6 is agreed. **Not taken: step 3; the Javelin stays at ×2.** See "What ships" near the end.

**Candidate presets** (each the newest preset plus the steps named; ids `v3.x-055A` and so on, marked as candidates on New game):

| Version | Steps |
|---|---|
| 0 | today (the newest preset as it is) |
| A | riders at 1.5 UC, lineups as in 2 |
| B | A + Javelin ×1.5 |
| C | B + Heavy Cavalry 28 HP |
| C+ | B + Heavy Cavalry 30 HP |
| D | C + Charge's ride as in 5 |

## Rules it touches
Squad and cap (2.2), Random and the Lineup screen; Charge (6.17: lines, multiplier, head-on, may move first), the movement cap, Tackle on a ride (6.17), Marks stopping a ride, set spear stopping a rider (3.13), Vault (6.14); Javelin's range 2 to 3 and Reach's 1 less (6.17); Anti-Cavalry's Armor halving on the Heavy Cavalry (3.4, unchanged); the turn-limit order (2.7) reads no UC. Each becomes a test on the candidate it changes.

## Bot minimum
No new behaviour to teach: the brain plays the numbers through the engine. Two checks. (a) The bot's ride planner reads Charge's rides from `chargeRides`; every reach or threat estimate that works out a rider's steps from `hexCost` (bot.js, for example the warm-up and threat readings near lines 58, 202, 614, 784 and 904) must read the ride's cost and length under D, or the bot misjudges both its own Charge and the enemy's; fix what reads the rule set, ASK on anything else. (b) Under A to D the bot's Pick lineup and its value of a kill read the new UC. Report the Charge counts per version (warmed, fired, ×, damage) as proof it rides under D.

## Primer
None: the primer is 5v5 and 7v7, foot only, and its lessons read every number from the rule set. Check that the shared ability text (brief 053) reads the Javelin's multiplier from the rule set; if it states ×2 anywhere, ASK.

## Measurement
Brain: the default on `main` when the lab starts (051's if it became the default). Same seeds for every version. Capacity as `capacity.json` and the night window say.

**Stage A, screens** (200 games a line; day and the first night):
- 9v9 and 13v13, versions 0, A, B, C, C+, D:
  - **Reading 1, a rider against 1.5 foot units.** The default lineup against the same lineup with its Heavy and Light Cavalry swapped for three foot units (3 UC each side): Heavy Melee, Light Melee and a third drawn from the six foot types in turn by deal, the same draw on the same seed for every version. Version 0 reports Measurement 3 (today's 2-for-1 swap) beside it, for continuity.
  - **Reading 3, specials.** In every game played: Charge and Breakaway warmed, fired, damage and kills per firing, beside the six foot specials.
- 9v9 and 13v13, versions 0, C and D: **Reading 2**, #143's lineup screen (all foot, one rider, the default, Cavalry only, random; each against each). At 1.5 UC, Cavalry only is as many riders as the cap allows beside a Heavy Anti-Cavalry keeper, Heavy first and alternating (13v13: 4 HC, 4 LC; 9v9: 3 HC, 2 LC at 8.5), and one rider means one rider and foot to the cap.
- 5v5 and 7v7, version 0 against Javelin ×1.5 alone, default mirrors: **Reading 4**, turn-limit share, first-mover share of decisive games, Light Anti-Cavalry's share of damage.

**Stage B, confirm** (1,000 games a line, overnight): Reading 1 and Reading 2 for version 0 and the two versions that come closest to the targets below; Reading 4 if Stage A shows a move beyond 2 SE.

**Targets** (the design chat reads them for the Editor; nothing locks here):
1. Reading 1: the riders' side wins 45 to 55% of decisive games at both 9v9 and 13v13.
2. Reading 2: Cavalry only beats no more than three of the other four types; all foot wins at least 30% against each type.
3. Reading 3: Charge fires on more of its warm-ups than today, and Charge and Breakaway each do more damage per firing than the average foot special.
4. Reading 4: turn-limit share and first-mover share within 2 SE of version 0.
5. Bot speed: the slowest 13v13 side-turn stays under 10 s with eight riders; the median grows less than 10%.

Then the pull request stays Draft on an ASK with the tables. A design chat reads them for the Editor; he plays the leading version (hands-on below) and locks a version, locks some of its steps, or locks nothing (closed unmerged). On a lock, the chosen version becomes the newest preset and the default lineups change with it, in this pull request.

## Must not change
Every existing preset plays and replays identically: `regress_engine.js` hashes unchanged for every preset. Every older brain plays exactly as before. The work cap (10,000 positions a side-turn) stays. On version 0, 5v5 to 13v13 games are identical, game for game, to the newest preset's.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes for every existing preset unchanged.
- One test per setting: at its default it plays as today on a fixed position; at the candidate value it changes the outcome on a position built for it (a 9v9 squad at 8.5 UC accepted, 9.5 refused; a Javelin on a Heavy Cavalry from 3 hexes doing 8.25 under B; a Heavy Cavalry on 28 HP alive after two Bullseyes under C; each of D's five worked numbers in What to build, 5).
- The UC readers: every place listed in the Report shows and counts 1.5 under A, and 2 on the newest preset.

## The Editor's hands-on check
Play the leading version at 13v13 with the Cavalry-only squad against the computer (the play link, the candidate picked on New game). Does a rider feel like about 1.5 foot units? Under D: do you get your Charges in?

## Report back
- Stage A and Stage B tables per reading, by format and version, with SE.
- Every UC reader changed, by file and function.
- Charge counts per version (warmed, fired, ×, damage, kills) and the bot check (a) result.
- Bot speed per version (median and slowest 13v13 side-turn).
- Anything a target needs that the lab could not measure.

---

## Stage B as ordered (24 Dec 2026)
The Editor chose three versions: C, D, and D with the Javelin left at ×2 (`set` `specials.javelin.mult` 2 on `v3.15-055D`), so the Javelin step is isolated. Job orders `cavlab-r1-confirm` (Reading 1 and 3, 1,008 games a line) and `cavlab-r2-confirm` (three of Reading 2's ten pairings, 1,000 games each), pushed to the build's branch by chat FF Main v4.11.00 on 24 Dec, about 10:27 am EST. **Push nothing to the build's branch until their results are committed there:** a push that touches `board/`, `sims/lab/`, `releases/` or `studies/queue/` cancels the run.

## What ships (the Editor's lock, 25 Dec 2026, chat FF Main v4.11.00)
Stage B is read and closed; the hands-on is done (six games on `v3.15-055D`). Finish the build in this pull request.

1. **New preset `v3.16`**, last in `PRESETS`: v3.15 plus candidate D's settings, with the Javelin left at ×2. That is `riderUC` 1.5, Heavy Cavalry 28 HP, `chargeRideCost` 0.5, `chargeMaxHexes` 4, `chargeCountHexes` 3. Not a candidate: no "candidate" in its name or note. v3.15 and older stay untouched.
2. **Default lineups** as in What to build, 2: 9v9 gains a Light Melee, 13v13 a second Heavy Ranged. The 13v13 unit is still open: see 6.
3. **The candidates** (`v3.15-055A` to `D`) leave the Rules list for new games. Their old watch links, saved matches and lab orders must still open and replay by id.
4. **The short-squad warning** (What to build, 6), on every rule set.
5. **Texts:** the ability cards, the key and anything else that states Charge's ride or cost, a rider's UC or Heavy Cavalry's HP reads it from the rule set, right on both v3.15 and v3.16. Check primer text too (it should need nothing).
6. **One lab order, queued last,** once nothing more will be pushed to `board/`: which foot unit fills the 13v13 squad's extra slot. Reading 1 on v3.16 at 13v13, 1,000 games a line, same seeds, three lines: the extra unit as Heavy Ranged, Light Ranged, Light Anti-Cavalry. The riders' side was 60% (target 45 to 55%). Put the table on an `ASK` with your recommendation; the default lineup is settled **before** the merge, because a merged preset can't change.
7. **Merge files:** `releases/055.json` (bump YY, rules `v3.16`, brain null, ui null unless the screens' version moved) and `changelog/055.md`. Close the flags this settles.

**Tests to add:** v3.16 differs from v3.15 only by the settings in 1 and the lineups; a Javelin on v3.16 does what it does on v3.15; D's worked numbers (What to build, 5) hold on v3.16; a candidate's old link still replays; the two warning cases in What to build, 6. The newest-preset tripwire test moves to v3.16.

**First step: sync.** The branch is behind `main`, and its `checks` run fails on "version check and replay hashes", probably for that reason (not proven). If it still fails after the sync, find the cause.

## Report
*Filled in by Claude Code. Branch `claude/eager-ramanujan-x08c43`, started from `brief/055-cavalry-lab` with `main` merged in (051, 060 and 062 merged). Draft until the Editor locks a version.*

- **What's in:**
  - **Five candidate rule sets**, `v3.15-055A`, `-055B`, `-055C`, `-055Cplus` (C+) and `-055D`, each v3.15 plus the steps its letter names. They live in `CANDIDATES` in `data.js`, **not** in `PRESETS`, so v3.15 stays the newest preset and the new-game default (every reader that takes the last preset as the newest is untouched). The board lists them under Rules as "v3.15-055X candidate (Cavalry lab)"; watch links, the lab (`plan.js`) and the match log find them by id. Version 0 is v3.15 itself.
  - **Settings** (each at a value that plays as today; no preset sets the new ones): `game.riderUC` (unset = the card's own count; 1.5 in A to D), `specials.javelin.mult` (1.5 from B), `cards.HC.hp` (28 in C and D, 30 in C+), `game.chargeRideCost` (unset = 1; 0.5 in D), `game.chargeMaxHexes` (4 in D), new `game.chargeCountHexes` (unset = all hexes ridden; 3 in D). Default lineups at 1.5 UC: 9v9 + Light Melee, 13v13 + Heavy Ranged.
  - **Charge's ride under D**: the ride pays `chargeRideCost` × hex cost a hex in Stamina and Command (`walkPath` option, Charge only); the multiplier counts at most `chargeCountHexes`; the movement cap, tackle, Marks, set spears and Vault act exactly as today (same walk).
  - **UC readers changed** (every one reads `ucOf`: `game.riderUC` for a mounted card when set, else `beings`):
    - `board/engine.js`: new `ucOf`; `matchSize` (a match sized from its lineup), `beingsLost` (unit cap lost: scoreboard, result screens, match list, lab `units_lost_*`), `capOfLineup`.
    - `board/squad.js`: `ucOf(card, rs)` (the same rule; squad.js loads without the engine) and through it `used`, `row` (Lineup + button), `check` (the squad check; "0.5 UC over the unit cap"), `legalise` (the bot's pick), `cavalryCounts` (Cavalry only).
    - `board/watch.js`: `balancedCounts`, `mixCounts` (the fills and Random), `rulesById` (finds the candidates).
    - `board/bot.js`: the value of a kill in the special scorer, `beingsOf` (material, Brain 7's lead), `squadCounts` (Pick lineup).
    - Board: `app/core.js` `beingsOf` (the Lineup counter and the bot pick's line), `app/lineup.js` (the + button, the "1.5 UC" tag, "8.5/9" with half a pip), `ui.js` `cardTypeLine` (the unit card's "1.5 UC"; `app/sheets.js` passes the rule set), `app/datasheets.js` (the new numbers on the Rules screen, shown only where a rule set has them).
    - Lab: `sims/lab/measures.js` `lead` and `alone` measures' UC sums.
  - **Bot check (a)**: `bot.js` `chargeSteps` and `chargeMoveCost` (null on every rule set without `chargeRideCost`, so every brain counts as before there) feed `canThreaten` for a warmed Charge (the enemy's threat, also the specialsafety measure), `warmEdge` (its own warm-up reach) and the enemy-special cost in the threat sum. Everything else reads `chargeRides` (the engine), which already plays the ride. Nothing else in `bot.js` works out a Charge's steps; the other hex-cost readings are moves and pulls.
  - Ability text: the Charge line under D names the ride's cost and the 3 hexes counted; v3.15's line is unchanged. The Javelin line already read its multiplier from the rule set (no ×2 hard-coded anywhere, so no ASK).
  - **Lab**: new measure `card_damage` (damage dealt in each unit type's own actions, both sides; `cd_LA / cd_total` for Reading 4); `sims/lab/report055.js` (the reading tables from the run folders); three Stage A job orders (below).
- **Anything beyond the brief, and why:** two extra 5v5 lines in Reading 4 (F055-1: the 5v5 default has no Light Anti-Cavalry; kept by the Editor); the `hash` measure on Reading 4 to prove the 5v5 default lines identical.
- **Checks run and results (paste regression hashes):**
  - `regress_engine.js` (20 games a rule set, session run): all 74 lines (match3, v1 to v3.14, and the Brain 11 to 17 lines at 9v9 and 13v13) print exactly the hashes Brief 060's Report recorded, so no existing rule set or brain plays differently. v3.15 (left out by the script as the newest) checked separately: 12 Brain 17 mirrors (3 each at 5v5, 7v7, 9v9, 13v13, seeds from `tests/rng.js`) give the same action fingerprints on the board before and after this build (session run, script not in the repository). So version 0 is v3.15 game for game.
  - GitHub checks on the first push: tests (board, rules, brains, invariants, slow) all pass. `test_cavlab.js` 84/84.
  - Seven smoke games from the three job orders through `sims/lab/play.js` (session run) played and filled every reading's columns.
  <details><summary>Replay hashes (this build)</summary>

  ```
  match3       ddf688a3163aa93b {"turn limit, more pull damage":7,"TKO":12,"KO":9,"turn limit, draw":5,"turn limit, fewer beings lost":7}
  v1           08e9585a14023c3b {"turn limit, more pull damage":4,"TKO":9,"turn limit, fewer beings lost":4,"turn limit, draw":13,"KO":10}
  v2           b31cd6031d13dc16 {"turn limit, more pull damage":4,"KO":8,"TKO":11,"turn limit, draw":15,"turn limit, fewer beings lost":2}
  v3           d5fe2a214c035316 {"turn limit, fewer beings lost":10,"KO":11,"turn limit, draw":15,"turn limit, more pull damage":4}
  v3.1         174bdb87819c7562 {"turn limit, draw":15,"turn limit, fewer beings lost":11,"turn limit, more pull damage":7,"KO":7}
  v3.2         11397f5ba999c38e {"turn limit, fewer beings lost":14,"turn limit, draw":16,"turn limit, more pull damage":4,"KO":6}
  v3.3         1aa4b2ac7b7420d3 {"turn limit, fewer beings lost":12,"KO":12,"turn limit, draw":14,"turn limit, more pull damage":2}
  v3.4         07f7183a62431a7e {"turn limit, fewer beings lost":12,"turn limit, more pull damage":3,"turn limit, draw":14,"KO":11}
  v3.5         5fbacd83f814140a {"turn limit, fewer beings lost":11,"turn limit, more pull damage":6,"turn limit, draw":14,"KO":9}
  v3.6         58b6d960f8b1894f {"turn limit, fewer beings lost":8,"turn limit, more pull damage":7,"KO":17,"turn limit, draw":8}
  v3.7         3bf4cfd680095034 {"turn limit, fewer beings lost":10,"turn limit, more pull damage":6,"turn limit, draw":8,"KO":16}
  v3.8         1ee8d6ff90f6d44b {"turn limit, fewer beings lost":8,"turn limit, more pull damage":8,"KO":24}
  v3.9         989439bfafde78e9 {"turn limit, more pull damage":14,"turn limit, fewer beings lost":6,"KO":16,"turn limit, draw":4}
  v3.10        9cf1a4630697be16 {"turn limit, fewer beings lost":10,"KO":19,"turn limit, more pull damage":9,"turn limit, draw":2}
  v3.11        85fed824151b56b8 {"turn limit, fewer beings lost":14,"turn limit, more pull damage":6,"KO":18,"turn limit, draw":2}
  v3.12        4fdf5101382ff173 {"KO":15,"turn limit, more pull damage":9,"turn limit, fewer beings lost":15,"turn limit, draw":1}
  v3.13        65302161dd8d0048 {"turn limit, draw":15,"turn limit, more pull damage":8,"KO":17}
  v3.14        ca88f4ffe20f0a2a {"turn limit, draw":10,"KO":26,"turn limit, more pull damage":4}
  v3.11 9v9 brain11    85ad3d7e7ec1c2ae {"KO":3}
  v3.11 13v13 brain11  dc21fd7ecece7997 {"KO":2,"turn limit, more pull damage":1}
  v3.12 9v9 brain11    f0cdbe07971aba2b {"KO":3}
  v3.12 13v13 brain11  2b6e2cb3ce54e601 {"KO":3}
  v3.13 9v9 brain11    96b76104e3d3bc02 {"KO":2,"TKO":1}
  v3.13 13v13 brain11  e5c661145c5feb62 {"KO":3}
  v3.14 9v9 brain11    79112d2829f23a0f {"KO":3}
  v3.14 13v13 brain11  8f85f1fd5da48fb2 {"KO":3}
  v3.11 9v9 brain12    5901725c37fb9839 {"KO":2,"turn limit, more pull damage":1}
  v3.11 13v13 brain12  f8d014b884a03d21 {"KO":3}
  v3.12 9v9 brain12    fddff0fcfaa86be3 {"KO":3}
  v3.12 13v13 brain12  c3dc5092257b2135 {"turn limit, more pull damage":1,"turn limit, draw":1,"KO":1}
  v3.13 9v9 brain12    abff2592cced08b4 {"KO":2,"TKO":1}
  v3.13 13v13 brain12  840da267a4004391 {"KO":3}
  v3.14 9v9 brain12    c147bacda901700f {"KO":3}
  v3.14 13v13 brain12  6a728bed2b2395bf {"KO":3}
  v3.11 9v9 brain13    5901725c37fb9839 {"KO":2,"turn limit, more pull damage":1}
  v3.11 13v13 brain13  f8d014b884a03d21 {"KO":3}
  v3.12 9v9 brain13    fddff0fcfaa86be3 {"KO":3}
  v3.12 13v13 brain13  c54cf9489b1571bc {"KO":2,"turn limit, more pull damage":1}
  v3.13 9v9 brain13    abff2592cced08b4 {"KO":2,"TKO":1}
  v3.13 13v13 brain13  840da267a4004391 {"KO":3}
  v3.14 9v9 brain13    c147bacda901700f {"KO":3}
  v3.14 13v13 brain13  6a728bed2b2395bf {"KO":3}
  v3.11 9v9 brain14    5901725c37fb9839 {"KO":2,"turn limit, more pull damage":1}
  v3.11 13v13 brain14  f8d014b884a03d21 {"KO":3}
  v3.12 9v9 brain14    fddff0fcfaa86be3 {"KO":3}
  v3.12 13v13 brain14  c54cf9489b1571bc {"KO":2,"turn limit, more pull damage":1}
  v3.13 9v9 brain14    abff2592cced08b4 {"KO":2,"TKO":1}
  v3.13 13v13 brain14  840da267a4004391 {"KO":3}
  v3.14 9v9 brain14    90b91171d48a31d7 {"KO":1,"turn limit, draw":1,"turn limit, more pull damage":1}
  v3.14 13v13 brain14  bad1efd8cfb8ec39 {"turn limit, more pull damage":1,"KO":2}
  v3.11 9v9 brain15    c95135f90335840a {"KO":3}
  v3.11 13v13 brain15  392a6bfad231e578 {"KO":3}
  v3.12 9v9 brain15    1ee8d82305ff05de {"KO":3}
  v3.12 13v13 brain15  8868b5f498d1bf95 {"KO":3}
  v3.13 9v9 brain15    405979bdff382c13 {"turn limit, more pull damage":1,"KO":2}
  v3.13 13v13 brain15  9432bb0ceeed0355 {"KO":3}
  v3.14 9v9 brain15    ab8c6f160575200b {"KO":3}
  v3.14 13v13 brain15  6b53c937977f17f5 {"KO":3}
  v3.11 9v9 brain16    c95135f90335840a {"KO":3}
  v3.11 13v13 brain16  392a6bfad231e578 {"KO":3}
  v3.12 9v9 brain16    1ee8d82305ff05de {"KO":3}
  v3.12 13v13 brain16  8868b5f498d1bf95 {"KO":3}
  v3.13 9v9 brain16    405979bdff382c13 {"turn limit, more pull damage":1,"KO":2}
  v3.13 13v13 brain16  9432bb0ceeed0355 {"KO":3}
  v3.14 9v9 brain16    3d869f74181d83f1 {"KO":3}
  v3.14 13v13 brain16  d908c26f416fc649 {"KO":3}
  v3.11 9v9 brain17    c95135f90335840a {"KO":3}
  v3.11 13v13 brain17  392a6bfad231e578 {"KO":3}
  v3.12 9v9 brain17    1ee8d82305ff05de {"KO":3}
  v3.12 13v13 brain17  8868b5f498d1bf95 {"KO":3}
  v3.13 9v9 brain17    405979bdff382c13 {"turn limit, more pull damage":1,"KO":2}
  v3.13 13v13 brain17  9432bb0ceeed0355 {"KO":3}
  v3.14 9v9 brain17    3d869f74181d83f1 {"KO":3}
  v3.14 13v13 brain17  d908c26f416fc649 {"KO":3}
  ```
  </details>
- **Baseline table (rule changes only):** no preset changed. Candidates only; their tables are the Stage A readings (pending).
- **Bot minimum (met / not met, with numbers):** check (a) built and tested (`test_cavlab.js` §6: a warmed Charge reads 5 hexes of threat under D, 4 under C). Charge counts per version (warmed, fired, ×, damage, kills): pending Stage A (Reading 3).
- **Primer (lessons added or changed, or none):** none. The primer reads ability lines from `abilities.js`; it is 5v5 and 7v7 foot only.
- **Settings review (brain builds only):** n/a
- **Stage A job orders** (`studies/queue/`, 200-odd games a line, Brain 17 mirrors, same deals for every version):
  - `cavlab-r1-screen`: Reading 1 and Reading 3; 9v9 and 13v13, versions 0, A, B, C, C+, D. The third foot unit runs in six blocks of 36 deals (HM, LM, HR, LR, HA, LA), 216 games a line. At version 0 riders still count 2 UC, so the swapped side is 1 UC smaller there. Plus Measurement 3 on version 0 (200 a format).
  - `cavlab-r2-screen`: Reading 2, versions 0, C and D, the ten pairings of different types (F055-3), 200 a pairing.
  - `cavlab-r4-screen`: Reading 4, 5v5 and 7v7, version 0 against Javelin ×1.5 alone (`set`), plus the two extra 5v5 lines.
- **Reading 4 at 1,000 games (F055-1, the Editor 21 Dec):** `cavlab-r4-night`, all six Reading 4 lines at 1,000 games each on fresh deals, read Light Anti-Cavalry's damage share first, then the turn-limit and first-mover shares. A pull request's job order plays as soon as it is pushed (the lab has no hold-until-night), so it is pushed at the start of the night window (7 pm ET, 21 Dec), not with this Report. The 200-game `cavlab-r4-screen` stays as the daytime look.
- **Known gaps:** Stage A and Stage B results, Charge counts and bot speed per version are pending the lab. Target 5's "eight riders" at 13v13 is read from Reading 2's Cavalry-only lines (4 HC + 4 LC at 1.5 UC).
- **Flags closed / opened:** opened and closed in `flags/055.md`: F055-1 (two extra 5v5 lines kept; Reading 4 at 1,000 a line at night), F055-2 (8.5 dealt, Game Laws 3.2), F055-3 (no mirrors, Heavy Anti-Cavalry keeper on every version), the Editor's rulings of 21 Dec.
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/202
