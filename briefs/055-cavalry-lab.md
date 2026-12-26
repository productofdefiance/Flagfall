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
*Filled in by Claude Code. Branch `claude/eager-ramanujan-x08c43`, started from `brief/055-cavalry-lab` with `main` merged in (051, 060 and 062 merged). The Editor locked v3.16 on 25 Dec; the sections below the lock are the lab build of 21 Dec, kept as the record. F055-4 answered on 26 Dec: ready for review.*

### The lock (25 Dec 2026): what ships
- **Sync:** `main` and `brief/055-cavalry-lab` (6bc265d) merged in; the brief's conflict was only this Report's place (the brief's "Report back" heading is back above it).
- **Why "version check and replay hashes" failed:** not the branch being behind. The lab's results commits on this branch (21 to 25 Dec) rewrote `results/INDEX.md` and `results/index.csv`, which a build may not commit (the log: "FAIL: results/INDEX.md changed"). The replay hashes in that job are report-only and were fine. Fixed by putting main's copies back (`git checkout origin/main -- results/INDEX.md results/index.csv`); the check now passes locally (`check-release.js`: "OK: releases/055.json (bump YY)"). The lab will rewrite them again with the next results commit: put them back at the final sync before merge.
- **v3.16** (`data.js`, last in `PRESETS`, the new-game default): v3.15 plus `game.riderUC` 1.5, `cards.HC.hp` 28, `game.chargeRideCost` 0.5, `game.chargeMaxHexes` 4, `game.chargeCountHexes` 3, the Javelin left at ×2, and the lineups 9v9 + Light Melee, 13v13 + Heavy Ranged (F055-4: kept). A test lists every field that differs from v3.15: exactly those, plus its id, name and note. Not a candidate (no flag, no word). v3.15 and older untouched.
- **v3.16 plays Stage B's "D with the Javelin at ×2" game for game:** on the same deals, two 13v13 Reading 1 games give the same move fingerprints (`c7630b90:242`, `a7e37bea:242`) on both, so Stage B's djav2 lines are v3.16's numbers.
- **The candidates** stay in `CANDIDATES` with their `candidate` flag; New game's Rule set list and the rule-set editor's list leave them out by that flag, and a set-up kept from a game on one plays the newest preset. The board, the watch link reader, the match log and the lab still find them by id, so old links, saved matches and lab orders open and replay: candidate D's link `?watch=CAVL-AB55-0D01&rules=v3.15-055D&format=s9…` plays `1054c0a8:153` on this build and on the code Stage B played (pinned in `test_cavlab.js`).
- **The short-squad warning** (`squad.js` `check` gains `room`: one more unit the squad rule allows still fits, the Lineup + button's own test; `app/lineup.js` warns only with `room`). Every rule set, both Lineup screens (yours and the bot's: one function). The check's status and every other caller are unchanged.
- **Texts:** the Charge line, the unit card's UC and Heavy Cavalry's HP already read the rule set (21 Dec build); right on both v3.15 and v3.16 (tested). The field key's Charge note names no numbers. The primer has no Cavalry text and needed nothing.
- **Merge files:** `releases/055.json` now names `rules: "v3.16"` (bump YY, brain and ui null: no screen version moved); `changelog/055.md` rewritten for what ships.
- **Tests:** `test_cavlab.js` (now 133 checks) adds §7 (v3.16 against v3.15 field by field, the Javelin on v3.16 = v3.15's 11, the Charge line, the 1.5 UC card, the candidate link replay) and §8 (the four warning cases, plus two); §5 and §6 (D's worked numbers, Command, Mark, spear, tackle, Vault, the bot's reach readings) run on both candidate D and v3.16. New `test_cavlab_ui.js` (browser): no candidate on either Rules list; 13v13 at 12.5 UC starts on the first tap; at 11.5 UC it warns "You're 1.5 UC short.". The tripwire `test_current.js` moves to v3.16. `test_format_size.js` §3 built its "2-UC riders" from the newest preset, whose `riderUC` now overrides them: it drops `riderUC` from its own copy (the test meant 2-UC cards). Three more old tests run on every preset with riders, now v3.16 too, and assumed 2-UC riders: `test_groundwork.js` (its over-cap lineup is 10 UC at 1.5, so it gained two Heavy Melee; "full" now also means "short with no unit that fits"), `test_invariants.js` (its fixed 9v9 and 13v13 lineups are topped up with Heavy Melee while a unit fits; on 2-UC rule sets they are already full and stay as they were; 30 games on v3.16: 0 problems, 0 bot errors), `test_phone.js` (on v3.16 the test position's Charge also reaches the Heavy Anti-Cavalry from F13, so two targets: the test arms it with the big special, as its Breakaway steps already do; the board behaves as designed).
- **Checks run (session):** the quick level of the rules, board and invariants jobs (80 tests): 77 passed first time; the three above failed on their 2-UC assumptions and pass after the fixes (rerun one by one). `check-release.js` passes. The brains and slow jobs and the replay hashes run on GitHub with this push; the 2,000-game release run follows (new rules).
- **The 13v13 extra slot (What ships 6):** job order `cavlab-r1-slot13`, Reading 1 on v3.16 at 13v13, the extra unit on both sides, 1,008 games a line in six blocks of 168 by the foot side's third unit, on Stage B's deals. Riders' side, share of decisive games (tiebreak wins inside, listed apart):
  - Heavy Ranged: 60.4% ± 1.6% of 954 decisive (576 KO/TKO, 26 tiebreak wins, 5 draws, 23 tiebreak losses, 378 losses). Game for game Stage B's "D with the Javelin at x2" line, as predicted: the run checks itself.
  - Light Ranged: 60.4% ± 1.6% of 951 decisive (574, 27, 8, 22, 377).
  - Light Anti-Cavalry: 58.4% ± 1.6% of 971 decisive (567, 16, 6, 15, 404).
  - No measurable difference (every gap under 2 points; F23); none reaches the 45 to 55% target. Charge 66 to 68% of warm-ups fired, ×1.70 to 1.72, 14.6 to 14.7 damage a firing; bot speed 74 to 89 ms median side-turn, slowest 5.7 to 6.6 s. **The Editor, 26 Dec (F055-4): a second Heavy Ranged, as built.** The 13v13 default stays as shipped.
- **Sync, 26 Dec:** `main` merged in (064-2, Mirror, among others). `board/app/lineup.js` conflicted in the bot side's lineup box: kept 064-2's new box (Mirror / Reset, the bot's own pick shown) with this build's half-UC count (`fmt`, so "12.5 of 13 UC"); the short-squad warning (`chk.room`) merged cleanly. Main's results index put back. Quick level of the rules, board and invariants jobs after the sync (session run): 81 of 81 tests pass.
- **Half a UC short is now common:** Random and the bot's fills on v3.16 often leave a squad 0.5 UC under its cap (an odd number of riders and nothing that fits). Legal under 2.2, and the warning no longer fires for it; noted, not flagged.
- **Known gap the extra slot doesn't touch:** at 9v9, v3.16's riders' side wins 40.2% ± 1.6% of decisive games (target 45 to 55%). The Editor's lock stands; noted only so it isn't lost.

### Stage A and Stage B tables
Riders' side shares count tiebreak wins inside "decisive" and list them apart; SE is one standard error.

<details><summary>Stage A (screens, 21 Dec: about 200 games a line)</summary>

## Reading 1: a rider against 1.5 foot units (the riders' side, brain A)

- 9v9, version 0: 46.3% ± 3.5% of 205 decisive · overall 47.9% ± 3.4% · 95 KO/TKO, 8 tiebreak wins, 1 draws, 2 tiebreak losses, 110 losses (216 games)
- 9v9, version A: 36.4% ± 3.4% of 198 decisive · overall 37.7% ± 3.3% · 72 KO/TKO, 7 tiebreak wins, 5 draws, 6 tiebreak losses, 126 losses (216 games)
- 9v9, version B: 32.7% ± 3.3% of 202 decisive · overall 35.9% ± 3.3% · 66 KO/TKO, 10 tiebreak wins, 3 draws, 1 tiebreak losses, 136 losses (216 games)
- 9v9, version C: 40.3% ± 3.5% of 201 decisive · overall 40.0% ± 3.3% · 81 KO/TKO, 5 tiebreak wins, 1 draws, 9 tiebreak losses, 120 losses (216 games)
- 9v9, version C+: 39.5% ± 3.4% of 205 decisive · overall 39.8% ± 3.3% · 81 KO/TKO, 4 tiebreak wins, 2 draws, 5 tiebreak losses, 124 losses (216 games)
- 9v9, version D: 43.3% ± 3.6% of 194 decisive · overall 44.2% ± 3.4% · 84 KO/TKO, 9 tiebreak wins, 5 draws, 8 tiebreak losses, 110 losses (216 games)
- 13v13, version 0: 47.1% ± 3.5% of 206 decisive · overall 47.2% ± 3.4% · 97 KO/TKO, 5 tiebreak wins, 0 draws, 5 tiebreak losses, 109 losses (216 games)
- 13v13, version A: 52.0% ± 3.5% of 202 decisive · overall 52.8% ± 3.4% · 105 KO/TKO, 8 tiebreak wins, 2 draws, 4 tiebreak losses, 97 losses (216 games)
- 13v13, version B: 47.2% ± 3.4% of 212 decisive · overall 46.3% ± 3.4% · 100 KO/TKO, 0 tiebreak wins, 0 draws, 4 tiebreak losses, 112 losses (216 games)
- 13v13, version C: 53.9% ± 3.5% of 206 decisive · overall 53.7% ± 3.4% · 111 KO/TKO, 4 tiebreak wins, 2 draws, 4 tiebreak losses, 95 losses (216 games)
- 13v13, version C+: 56.4% ± 3.4% of 211 decisive · overall 56.0% ± 3.4% · 119 KO/TKO, 2 tiebreak wins, 0 draws, 3 tiebreak losses, 92 losses (216 games)
- 13v13, version D: 57.6% ± 3.5% of 205 decisive · overall 57.6% ± 3.4% · 118 KO/TKO, 6 tiebreak wins, 1 draws, 4 tiebreak losses, 87 losses (216 games)
- 9v9, version 0, Measurement 3 (2-for-1): 9.0% ± 2.1% of 188 decisive · overall 11.0% ± 2.2% · 17 KO/TKO, 4 tiebreak wins, 2 draws, 6 tiebreak losses, 171 losses (200 games)
- 13v13, version 0, Measurement 3 (2-for-1): 21.9% ± 3.0% of 187 decisive · overall 23.3% ± 3.0% · 41 KO/TKO, 5 tiebreak wins, 1 draws, 7 tiebreak losses, 146 losses (200 games)

## Reading 3: specials (both sides, every Reading 1 game)

- 9v9, version 0:
  - Charge: warmed 207, fired 134 (64.7% of warm-ups), × 1.60, head-on 58, damage 12.79 and kills 0.75 a firing
  - Breakaway: warmed 202, fired 138 (68.3% of warm-ups), hits 2.30 a firing, damage 15.18 and kills 0.60 a firing
  - Foot specials: arcHit 39 fired, 12.67 dmg / 0.54 kills a firing; pickOff 111 fired, 14.49 dmg / 0.63 kills a firing; bullseye 328 fired, 13.32 dmg / 0.41 kills a firing; arrowStorm 247 fired, 10.28 dmg / 0.47 kills a firing; skewer 0 fired, – dmg / – kills a firing; javelin 253 fired, 10.94 dmg / 0.26 kills a firing. All foot specials: 12.04 damage a firing.
- 9v9, version A:
  - Charge: warmed 208, fired 120 (57.7% of warm-ups), × 1.55, head-on 42, damage 13.23 and kills 0.82 a firing
  - Breakaway: warmed 205, fired 129 (62.9% of warm-ups), hits 2.41 a firing, damage 16.50 and kills 0.48 a firing
  - Foot specials: arcHit 29 fired, 12.33 dmg / 0.62 kills a firing; pickOff 176 fired, 14.31 dmg / 0.65 kills a firing; bullseye 320 fired, 12.94 dmg / 0.51 kills a firing; arrowStorm 316 fired, 10.70 dmg / 0.50 kills a firing; skewer 2 fired, 8.25 dmg / 1.00 kills a firing; javelin 350 fired, 11.54 dmg / 0.33 kills a firing. All foot specials: 12.12 damage a firing.
- 9v9, version B:
  - Charge: warmed 209, fired 130 (62.2% of warm-ups), × 1.57, head-on 46, damage 13.39 and kills 0.87 a firing
  - Breakaway: warmed 221, fired 114 (51.6% of warm-ups), hits 2.46 a firing, damage 17.11 and kills 0.45 a firing
  - Foot specials: arcHit 25 fired, 11.34 dmg / 0.68 kills a firing; pickOff 193 fired, 14.59 dmg / 0.69 kills a firing; bullseye 329 fired, 12.89 dmg / 0.51 kills a firing; arrowStorm 337 fired, 10.66 dmg / 0.52 kills a firing; skewer 0 fired, – dmg / – kills a firing; javelin 294 fired, 9.23 dmg / 0.37 kills a firing. All foot specials: 11.58 damage a firing.
- 9v9, version C:
  - Charge: warmed 212, fired 134 (63.2% of warm-ups), × 1.57, head-on 46, damage 13.48 and kills 0.83 a firing
  - Breakaway: warmed 222, fired 109 (49.1% of warm-ups), hits 2.47 a firing, damage 17.28 and kills 0.44 a firing
  - Foot specials: arcHit 25 fired, 12.50 dmg / 0.48 kills a firing; pickOff 200 fired, 14.69 dmg / 0.70 kills a firing; bullseye 334 fired, 12.86 dmg / 0.45 kills a firing; arrowStorm 338 fired, 10.65 dmg / 0.53 kills a firing; skewer 0 fired, – dmg / – kills a firing; javelin 295 fired, 9.25 dmg / 0.38 kills a firing. All foot specials: 11.64 damage a firing.
- 9v9, version C+:
  - Charge: warmed 217, fired 136 (62.7% of warm-ups), × 1.60, head-on 49, damage 13.77 and kills 0.85 a firing
  - Breakaway: warmed 221, fired 112 (50.7% of warm-ups), hits 2.48 a firing, damage 17.30 and kills 0.43 a firing
  - Foot specials: arcHit 22 fired, 11.57 dmg / 0.18 kills a firing; pickOff 202 fired, 14.70 dmg / 0.68 kills a firing; bullseye 336 fired, 12.95 dmg / 0.43 kills a firing; arrowStorm 339 fired, 10.66 dmg / 0.52 kills a firing; skewer 0 fired, – dmg / – kills a firing; javelin 292 fired, 9.25 dmg / 0.37 kills a firing. All foot specials: 11.66 damage a firing.
- 9v9, version D:
  - Charge: warmed 259, fired 182 (70.3% of warm-ups), × 1.65, head-on 67, damage 14.05 and kills 0.87 a firing
  - Breakaway: warmed 220, fired 114 (51.8% of warm-ups), hits 2.47 a firing, damage 17.28 and kills 0.40 a firing
  - Foot specials: arcHit 27 fired, 10.96 dmg / 0.41 kills a firing; pickOff 195 fired, 14.58 dmg / 0.68 kills a firing; bullseye 325 fired, 12.83 dmg / 0.50 kills a firing; arrowStorm 342 fired, 10.65 dmg / 0.55 kills a firing; skewer 1 fired, 7.50 dmg / 0.00 kills a firing; javelin 297 fired, 9.26 dmg / 0.38 kills a firing. All foot specials: 11.55 damage a firing.
- 13v13, version 0:
  - Charge: warmed 240, fired 150 (62.5% of warm-ups), × 1.58, head-on 58, damage 13.41 and kills 0.71 a firing
  - Breakaway: warmed 290, fired 191 (65.9% of warm-ups), hits 2.45 a firing, damage 17.17 and kills 0.47 a firing
  - Foot specials: arcHit 129 fired, 13.32 dmg / 0.40 kills a firing; pickOff 251 fired, 14.64 dmg / 0.72 kills a firing; bullseye 368 fired, 13.45 dmg / 0.54 kills a firing; arrowStorm 298 fired, 10.73 dmg / 0.60 kills a firing; skewer 4 fired, 8.75 dmg / 0.75 kills a firing; javelin 359 fired, 12.06 dmg / 0.43 kills a firing. All foot specials: 12.71 damage a firing.
- 13v13, version A:
  - Charge: warmed 259, fired 139 (53.7% of warm-ups), × 1.58, head-on 45, damage 13.31 and kills 0.73 a firing
  - Breakaway: warmed 289, fired 189 (65.4% of warm-ups), hits 2.40 a firing, damage 16.67 and kills 0.42 a firing
  - Foot specials: arcHit 85 fired, 13.30 dmg / 0.28 kills a firing; pickOff 286 fired, 14.53 dmg / 0.65 kills a firing; bullseye 708 fired, 13.34 dmg / 0.51 kills a firing; arrowStorm 276 fired, 10.49 dmg / 0.60 kills a firing; skewer 1 fired, 7.00 dmg / 1.00 kills a firing; javelin 354 fired, 12.16 dmg / 0.45 kills a firing. All foot specials: 12.83 damage a firing.
- 13v13, version B:
  - Charge: warmed 252, fired 145 (57.5% of warm-ups), × 1.57, head-on 57, damage 12.99 and kills 0.72 a firing
  - Breakaway: warmed 268, fired 190 (70.9% of warm-ups), hits 2.47 a firing, damage 17.65 and kills 0.35 a firing
  - Foot specials: arcHit 91 fired, 12.95 dmg / 0.34 kills a firing; pickOff 284 fired, 14.51 dmg / 0.66 kills a firing; bullseye 698 fired, 13.35 dmg / 0.54 kills a firing; arrowStorm 318 fired, 10.63 dmg / 0.57 kills a firing; skewer 1 fired, 6.00 dmg / 1.00 kills a firing; javelin 311 fired, 9.49 dmg / 0.50 kills a firing. All foot specials: 12.30 damage a firing.
- 13v13, version C:
  - Charge: warmed 259, fired 143 (55.2% of warm-ups), × 1.55, head-on 50, damage 12.99 and kills 0.76 a firing
  - Breakaway: warmed 269, fired 193 (71.7% of warm-ups), hits 2.46 a firing, damage 17.62 and kills 0.34 a firing
  - Foot specials: arcHit 106 fired, 12.70 dmg / 0.37 kills a firing; pickOff 289 fired, 14.52 dmg / 0.68 kills a firing; bullseye 712 fired, 13.36 dmg / 0.53 kills a firing; arrowStorm 309 fired, 10.72 dmg / 0.57 kills a firing; skewer 2 fired, 6.75 dmg / 0.00 kills a firing; javelin 312 fired, 9.47 dmg / 0.50 kills a firing. All foot specials: 12.33 damage a firing.
- 13v13, version C+:
  - Charge: warmed 274, fired 156 (56.9% of warm-ups), × 1.60, head-on 68, damage 13.44 and kills 0.74 a firing
  - Breakaway: warmed 267, fired 191 (71.5% of warm-ups), hits 2.46 a firing, damage 17.60 and kills 0.33 a firing
  - Foot specials: arcHit 99 fired, 13.04 dmg / 0.33 kills a firing; pickOff 273 fired, 14.59 dmg / 0.68 kills a firing; bullseye 683 fired, 13.30 dmg / 0.54 kills a firing; arrowStorm 309 fired, 10.74 dmg / 0.56 kills a firing; skewer 1 fired, 16.50 dmg / 1.00 kills a firing; javelin 313 fired, 9.43 dmg / 0.48 kills a firing. All foot specials: 12.30 damage a firing.
- 13v13, version D:
  - Charge: warmed 275, fired 196 (71.3% of warm-ups), × 1.68, head-on 80, damage 14.46 and kills 0.85 a firing
  - Breakaway: warmed 266, fired 188 (70.7% of warm-ups), hits 2.46 a firing, damage 17.59 and kills 0.32 a firing
  - Foot specials: arcHit 103 fired, 12.86 dmg / 0.36 kills a firing; pickOff 270 fired, 14.60 dmg / 0.67 kills a firing; bullseye 673 fired, 13.41 dmg / 0.52 kills a firing; arrowStorm 312 fired, 10.78 dmg / 0.56 kills a firing; skewer 3 fired, 9.67 dmg / 0.67 kills a firing; javelin 319 fired, 9.48 dmg / 0.52 kills a firing. All foot specials: 12.32 damage a firing.

## Bot speed (Reading 1 games)

- 9v9, version 0: median side-turn 27 ms / 403 positions; slowest 2040 ms / 7851 positions (7016 side-turns)
- 9v9, version A: median side-turn 31 ms / 421 positions; slowest 2840 ms / 8946 positions (7584 side-turns)
- 9v9, version B: median side-turn 36 ms / 480 positions; slowest 3331 ms / 8399 positions (7304 side-turns)
- 9v9, version C: median side-turn 36 ms / 480 positions; slowest 3133 ms / 8399 positions (7302 side-turns)
- 9v9, version C+: median side-turn 36 ms / 459 positions; slowest 2981 ms / 8406 positions (7284 side-turns)
- 9v9, version D: median side-turn 25 ms / 354 positions; slowest 3101 ms / 9277 positions (7864 side-turns)
- 13v13, version 0: median side-turn 81 ms / 807 positions; slowest 6594 ms / 11019 positions (7716 side-turns)
- 13v13, version A: median side-turn 85 ms / 807 positions; slowest 6961 ms / 11258 positions (8416 side-turns)
- 13v13, version B: median side-turn 110 ms / 1002 positions; slowest 6844 ms / 11577 positions (7829 side-turns)
- 13v13, version C: median side-turn 89 ms / 843 positions; slowest 7238 ms / 11579 positions (8225 side-turns)
- 13v13, version C+: median side-turn 131 ms / 1141 positions; slowest 7636 ms / 11579 positions (7538 side-turns)
- 13v13, version D: median side-turn 92 ms / 880 positions; slowest 7025 ms / 11579 positions (8089 side-turns)

## Reading 2: lineup screen (the first-named type's share)

- 9v9, version 0, foot-v-rider1: overall 81.3% ± 2.8%; decisive 84.1% of 189; 159/2/3/6/30 (200 games)
- 9v9, version 0, foot-v-default: overall 88.5% ± 2.3%; decisive 89.3% of 197; 176/1/0/2/21 (200 games)
- 9v9, version 0, foot-v-cav: overall 99.0% ± 0.7%; decisive 99.0% of 199; 197/1/0/0/2 (200 games)
- 9v9, version 0, foot-v-random: overall 79.8% ± 2.8%; decisive 83.5% of 182; 152/5/5/8/30 (200 games)
- 9v9, version 0, rider1-v-default: overall 67.0% ± 3.3%; decisive 68.1% of 188; 128/5/2/5/60 (200 games)
- 9v9, version 0, rider1-v-cav: overall 98.0% ± 1.0%; decisive 99.0% of 195; 193/3/0/2/2 (200 games)
- 9v9, version 0, rider1-v-random: overall 50.2% ± 3.5%; decisive 53.1% of 177; 94/5/3/15/83 (200 games)
- 9v9, version 0, default-v-cav: overall 87.5% ± 2.3%; decisive 88.6% of 193; 171/3/2/2/22 (200 games)
- 9v9, version 0, default-v-random: overall 42.8% ± 3.5%; decisive 42.2% of 187; 79/5/3/5/108 (200 games)
- 9v9, version 0, cav-v-random: overall 8.3% ± 1.9%; decisive 7.6% of 197; 15/1/1/1/182 (200 games)
- 9v9, version C, foot-v-rider1: overall 81.3% ± 2.8%; decisive 82.6% of 195; 161/1/1/3/34 (200 games)
- 9v9, version C, foot-v-default: overall 67.0% ± 3.3%; decisive 69.1% of 188; 130/2/4/6/58 (200 games)
- 9v9, version C, foot-v-cav: overall 89.5% ± 2.2%; decisive 90.3% of 196; 177/1/2/1/19 (200 games)
- 9v9, version C, foot-v-random: overall 74.0% ± 3.1%; decisive 76.1% of 188; 143/3/4/5/45 (200 games)
- 9v9, version C, rider1-v-default: overall 41.5% ± 3.5%; decisive 40.6% of 187; 76/6/2/5/111 (200 games)
- 9v9, version C, rider1-v-cav: overall 75.5% ± 3.0%; decisive 77.0% of 183; 141/7/6/4/42 (200 games)
- 9v9, version C, rider1-v-random: overall 39.3% ± 3.5%; decisive 39.1% of 184; 72/6/1/9/112 (200 games)
- 9v9, version C, default-v-cav: overall 87.0% ± 2.4%; decisive 89.8% of 187; 168/5/2/6/19 (200 games)
- 9v9, version C, default-v-random: overall 54.3% ± 3.5%; decisive 54.8% of 188; 103/5/1/6/85 (200 games)
- 9v9, version C, cav-v-random: overall 27.5% ± 3.2%; decisive 25.9% of 185; 48/4/6/5/137 (200 games)
- 9v9, version D, foot-v-rider1: overall 81.3% ± 2.8%; decisive 82.6% of 195; 161/1/1/3/34 (200 games)
- 9v9, version D, foot-v-default: overall 62.0% ± 3.4%; decisive 62.8% of 191; 120/4/0/5/71 (200 games)
- 9v9, version D, foot-v-cav: overall 83.5% ± 2.6%; decisive 84.2% of 190; 160/6/2/2/30 (200 games)
- 9v9, version D, foot-v-random: overall 64.8% ± 3.4%; decisive 65.3% of 190; 124/4/3/3/66 (200 games)
- 9v9, version D, rider1-v-default: overall 30.3% ± 3.2%; decisive 28.1% of 185; 52/8/1/6/133 (200 games)
- 9v9, version D, rider1-v-cav: overall 54.3% ± 3.5%; decisive 55.1% of 185; 102/5/3/7/83 (200 games)
- 9v9, version D, rider1-v-random: overall 33.3% ± 3.3%; decisive 33.3% of 189; 63/3/1/7/126 (200 games)
- 9v9, version D, default-v-cav: overall 78.5% ± 2.9%; decisive 81.4% of 188; 153/3/2/7/35 (200 games)
- 9v9, version D, default-v-random: overall 57.5% ± 3.5%; decisive 58.2% of 182; 106/8/2/8/76 (200 games)
- 9v9, version D, cav-v-random: overall 36.8% ± 3.4%; decisive 35.3% of 187; 66/7/1/5/121 (200 games)
- 13v13, version 0, foot-v-rider1: overall 73.5% ± 3.1%; decisive 73.7% of 194; 143/3/2/1/51 (200 games)
- 13v13, version 0, foot-v-default: overall 80.0% ± 2.8%; decisive 80.4% of 194; 156/4/0/2/38 (200 games)
- 13v13, version 0, foot-v-cav: overall 98.0% ± 1.0%; decisive 98.5% of 199; 196/0/0/1/3 (200 games)
- 13v13, version 0, foot-v-random: overall 77.0% ± 3.0%; decisive 77.3% of 194; 150/4/0/2/44 (200 games)
- 13v13, version 0, rider1-v-default: overall 67.3% ± 3.3%; decisive 68.2% of 192; 131/2/3/3/61 (200 games)
- 13v13, version 0, rider1-v-cav: overall 95.0% ± 1.5%; decisive 94.9% of 198; 188/2/0/0/10 (200 games)
- 13v13, version 0, rider1-v-random: overall 55.8% ± 3.5%; decisive 57.0% of 193; 110/1/1/5/83 (200 games)
- 13v13, version 0, default-v-cav: overall 96.8% ± 1.3%; decisive 96.9% of 195; 189/4/1/0/6 (200 games)
- 13v13, version 0, default-v-random: overall 55.3% ± 3.5%; decisive 56.7% of 187; 106/3/3/7/81 (200 games)
- 13v13, version 0, cav-v-random: overall 6.5% ± 1.7%; decisive 6.2% of 194; 12/1/0/5/182 (200 games)
- 13v13, version C, foot-v-rider1: overall 66.5% ± 3.3%; decisive 67.2% of 192; 129/4/0/4/63 (200 games)
- 13v13, version C, foot-v-default: overall 33.8% ± 3.3%; decisive 33.3% of 192; 64/1/5/2/128 (200 games)
- 13v13, version C, foot-v-cav: overall 81.8% ± 2.7%; decisive 82.3% of 198; 163/0/1/1/35 (200 games)
- 13v13, version C, foot-v-random: overall 51.5% ± 3.5%; decisive 52.6% of 190; 100/3/0/7/90 (200 games)
- 13v13, version C, rider1-v-default: overall 23.3% ± 3.0%; decisive 22.5% of 191; 43/3/1/5/148 (200 games)
- 13v13, version C, rider1-v-cav: overall 66.5% ± 3.3%; decisive 66.5% of 197; 131/2/0/1/66 (200 games)
- 13v13, version C, rider1-v-random: overall 31.3% ± 3.3%; decisive 31.1% of 196; 61/1/1/2/135 (200 games)
- 13v13, version C, default-v-cav: overall 91.5% ± 2.0%; decisive 91.5% of 200; 183/0/0/0/17 (200 games)
- 13v13, version C, default-v-random: overall 52.0% ± 3.5%; decisive 54.3% of 188; 102/1/2/9/86 (200 games)
- 13v13, version C, cav-v-random: overall 25.8% ± 3.1%; decisive 24.1% of 191; 46/3/5/1/145 (200 games)
- 13v13, version D, foot-v-rider1: overall 66.5% ± 3.3%; decisive 67.2% of 192; 129/4/0/4/63 (200 games)
- 13v13, version D, foot-v-default: overall 27.3% ± 3.1%; decisive 26.6% of 192; 51/2/3/3/141 (200 games)
- 13v13, version D, foot-v-cav: overall 69.5% ± 3.3%; decisive 69.9% of 193; 135/3/2/2/58 (200 games)
- 13v13, version D, foot-v-random: overall 46.5% ± 3.5%; decisive 45.2% of 188; 85/7/2/3/103 (200 games)
- 13v13, version D, rider1-v-default: overall 24.3% ± 3.0%; decisive 23.0% of 191; 44/4/1/4/147 (200 games)
- 13v13, version D, rider1-v-cav: overall 53.3% ± 3.5%; decisive 53.9% of 193; 104/2/1/4/89 (200 games)
- 13v13, version D, rider1-v-random: overall 28.2% ± 3.2%; decisive 27.7% of 188; 52/3/3/6/136 (200 games)
- 13v13, version D, default-v-cav: overall 86.5% ± 2.4%; decisive 87.2% of 195; 170/2/2/1/25 (200 games)
- 13v13, version D, default-v-random: overall 58.5% ± 3.5%; decisive 58.9% of 192; 113/2/4/2/79 (200 games)
- 13v13, version D, cav-v-random: overall 32.8% ± 3.3%; decisive 31.4% of 191; 60/4/3/2/131 (200 games)

Bot speed with the Cavalry-only squad in play:
- 9v9, version 0: median side-turn 36 ms / 459 positions; slowest 2555 ms / 10300 positions (23059 side-turns)
- 9v9, version C: median side-turn 26 ms / 370 positions; slowest 2862 ms / 10880 positions (31730 side-turns)
- 9v9, version D: median side-turn 21 ms / 311 positions; slowest 3096 ms / 11178 positions (33000 side-turns)
- 13v13, version 0: median side-turn 63 ms / 622 positions; slowest 5153 ms / 12055 positions (25678 side-turns)
- 13v13, version C: median side-turn 60 ms / 596 positions; slowest 7496 ms / 12035 positions (31775 side-turns)
- 13v13, version D: median side-turn 39 ms / 459 positions; slowest 7638 ms / 11874 positions (35289 side-turns)

## Reading 4: 5v5 and 7v7, version 0 against Javelin x1.5 alone

- blitz5, version 0: Light Anti-Cavalry 0.0% of damage; turn limit 7.0% ± 1.8%; first mover 36.0% ± 3.5% of 186 decisive; Javelin fired 0, – damage a firing (200 games)
- blitz5, Javelin x1.5: Light Anti-Cavalry 0.0% of damage; turn limit 7.0% ± 1.8%; first mover 36.0% ± 3.5% of 186 decisive; Javelin fired 0, – damage a firing (200 games)
- std7, version 0: Light Anti-Cavalry 10.1% of damage; turn limit 8.5% ± 2.0%; first mover 55.7% ± 3.7% of 183 decisive; Javelin fired 284, 10.64 damage a firing (200 games)
- std7, Javelin x1.5: Light Anti-Cavalry 12.7% of damage; turn limit 8.5% ± 2.0%; first mover 43.2% ± 3.7% of 183 decisive; Javelin fired 216, 8.24 damage a firing (200 games)
- blitz5la, version 0: Light Anti-Cavalry 11.3% of damage; turn limit 20.5% ± 2.9%; first mover 53.5% ± 4.0% of 159 decisive; Javelin fired 267, 11.41 damage a firing (200 games)
- blitz5la, Javelin x1.5: Light Anti-Cavalry 18.7% of damage; turn limit 15.5% ± 2.6%; first mover 49.1% ± 3.8% of 169 decisive; Javelin fired 277, 8.51 damage a firing (200 games)

</details>

<details><summary>Stage B (confirm, 24 Dec, and Reading 4 at night, 21 Dec: about 1,000 games a line)</summary>

## Reading 1: a rider against 1.5 foot units (the riders' side, brain A)

- 9v9, version C: 39.0% ± 1.6% of 939 decisive · overall 40.2% ± 1.5% · 366 KO/TKO, 34 tiebreak wins, 11 draws, 24 tiebreak losses, 573 losses (1008 games)
- 9v9, version D: 43.0% ± 1.6% of 939 decisive · overall 43.5% ± 1.6% · 404 KO/TKO, 27 tiebreak wins, 15 draws, 27 tiebreak losses, 535 losses (1008 games)
- 9v9, version D with the Javelin at x2: 40.2% ± 1.6% of 938 decisive · overall 41.3% ± 1.6% · 377 KO/TKO, 32 tiebreak wins, 15 draws, 23 tiebreak losses, 561 losses (1008 games)
- 13v13, version C: 55.3% ± 1.6% of 951 decisive · overall 54.8% ± 1.6% · 526 KO/TKO, 23 tiebreak wins, 7 draws, 27 tiebreak losses, 425 losses (1008 games)
- 13v13, version D: 61.1% ± 1.6% of 944 decisive · overall 61.2% ± 1.5% · 577 KO/TKO, 35 tiebreak wins, 9 draws, 20 tiebreak losses, 367 losses (1008 games)
- 13v13, version D with the Javelin at x2: 60.4% ± 1.6% of 954 decisive · overall 60.0% ± 1.5% · 576 KO/TKO, 26 tiebreak wins, 5 draws, 23 tiebreak losses, 378 losses (1008 games)

## Reading 3: specials (both sides, every Reading 1 game)

- 9v9, version C:
  - Charge: warmed 1012, fired 615 (60.8% of warm-ups), × 1.59, head-on 225, damage 13.53 and kills 0.82 a firing
  - Breakaway: warmed 1023, fired 544 (53.2% of warm-ups), hits 2.47 a firing, damage 17.22 and kills 0.49 a firing
  - Foot specials: arcHit 139 fired, 12.81 dmg / 0.51 kills a firing; pickOff 974 fired, 14.70 dmg / 0.68 kills a firing; bullseye 1549 fired, 12.86 dmg / 0.49 kills a firing; arrowStorm 1585 fired, 10.64 dmg / 0.53 kills a firing; skewer 2 fired, 8.25 dmg / 1.00 kills a firing; javelin 1321 fired, 9.13 dmg / 0.34 kills a firing. All foot specials: 11.66 damage a firing.
- 9v9, version D:
  - Charge: warmed 1291, fired 846 (65.5% of warm-ups), × 1.69, head-on 394, damage 14.39 and kills 0.83 a firing
  - Breakaway: warmed 1030, fired 545 (52.9% of warm-ups), hits 2.45 a firing, damage 17.01 and kills 0.47 a firing
  - Foot specials: arcHit 153 fired, 12.26 dmg / 0.58 kills a firing; pickOff 972 fired, 14.78 dmg / 0.67 kills a firing; bullseye 1504 fired, 12.89 dmg / 0.49 kills a firing; arrowStorm 1593 fired, 10.65 dmg / 0.54 kills a firing; skewer 4 fired, 10.50 dmg / 0.75 kills a firing; javelin 1316 fired, 9.11 dmg / 0.34 kills a firing. All foot specials: 11.66 damage a firing.
- 9v9, version D with the Javelin at x2:
  - Charge: warmed 1318, fired 841 (63.8% of warm-ups), × 1.70, head-on 391, damage 14.31 and kills 0.83 a firing
  - Breakaway: warmed 929, fired 555 (59.7% of warm-ups), hits 2.48 a firing, damage 16.90 and kills 0.47 a firing
  - Foot specials: arcHit 138 fired, 12.59 dmg / 0.41 kills a firing; pickOff 864 fired, 14.51 dmg / 0.64 kills a firing; bullseye 1510 fired, 13.01 dmg / 0.47 kills a firing; arrowStorm 1492 fired, 10.66 dmg / 0.53 kills a firing; skewer 3 fired, 6.83 dmg / 0.67 kills a firing; javelin 1588 fired, 11.53 dmg / 0.33 kills a firing. All foot specials: 12.18 damage a firing.
- 13v13, version C:
  - Charge: warmed 1216, fired 698 (57.4% of warm-ups), × 1.60, head-on 285, damage 13.45 and kills 0.77 a firing
  - Breakaway: warmed 1256, fired 886 (70.5% of warm-ups), hits 2.49 a firing, damage 17.66 and kills 0.30 a firing
  - Foot specials: arcHit 472 fired, 13.14 dmg / 0.35 kills a firing; pickOff 1252 fired, 14.53 dmg / 0.64 kills a firing; bullseye 3254 fired, 13.42 dmg / 0.49 kills a firing; arrowStorm 1448 fired, 10.82 dmg / 0.60 kills a firing; skewer 11 fired, 7.95 dmg / 0.27 kills a firing; javelin 1441 fired, 9.51 dmg / 0.51 kills a firing. All foot specials: 12.38 damage a firing.
- 13v13, version D:
  - Charge: warmed 1347, fired 872 (64.7% of warm-ups), × 1.74, head-on 409, damage 14.87 and kills 0.87 a firing
  - Breakaway: warmed 1272, fired 875 (68.8% of warm-ups), hits 2.50 a firing, damage 17.66 and kills 0.31 a firing
  - Foot specials: arcHit 473 fired, 12.91 dmg / 0.39 kills a firing; pickOff 1239 fired, 14.57 dmg / 0.65 kills a firing; bullseye 3256 fired, 13.44 dmg / 0.51 kills a firing; arrowStorm 1472 fired, 10.76 dmg / 0.59 kills a firing; skewer 11 fired, 9.41 dmg / 0.64 kills a firing; javelin 1454 fired, 9.52 dmg / 0.50 kills a firing. All foot specials: 12.36 damage a firing.
- 13v13, version D with the Javelin at x2:
  - Charge: warmed 1359, fired 901 (66.3% of warm-ups), × 1.70, head-on 387, damage 14.57 and kills 0.86 a firing
  - Breakaway: warmed 1339, fired 878 (65.6% of warm-ups), hits 2.52 a firing, damage 17.52 and kills 0.42 a firing
  - Foot specials: arcHit 506 fired, 13.11 dmg / 0.38 kills a firing; pickOff 1270 fired, 14.78 dmg / 0.67 kills a firing; bullseye 3198 fired, 13.49 dmg / 0.50 kills a firing; arrowStorm 1395 fired, 10.66 dmg / 0.62 kills a firing; skewer 8 fired, 9.38 dmg / 0.38 kills a firing; javelin 1605 fired, 12.18 dmg / 0.46 kills a firing. All foot specials: 12.91 damage a firing.

## Bot speed (Reading 1 games)

- 9v9, version C: median side-turn 37 ms / 480 positions; slowest 3183 ms / 10414 positions (34318 side-turns)
- 9v9, version D: median side-turn 34 ms / 440 positions; slowest 3300 ms / 10021 positions (34537 side-turns)
- 9v9, version D with the Javelin at x2: median side-turn 31 ms / 403 positions; slowest 3366 ms / 8872 positions (35334 side-turns)
- 13v13, version C: median side-turn 89 ms / 843 positions; slowest 7667 ms / 11349 positions (38620 side-turns)
- 13v13, version D: median side-turn 97 ms / 880 positions; slowest 7105 ms / 11349 positions (38021 side-turns)
- 13v13, version D with the Javelin at x2: median side-turn 105 ms / 919 positions; slowest 6683 ms / 11341 positions (37263 side-turns)

## Reading 2: lineup screen (the first-named type's share)

- 9v9, version C, foot-v-default: overall 65.5% ± 1.5%; decisive 66.2% of 937; 620/29/11/23/317 (1000 games)
- 9v9, version C, foot-v-cav: overall 89.6% ± 1.0%; decisive 90.8% of 970; 881/9/12/9/89 (1000 games)
- 9v9, version C, default-v-cav: overall 84.9% ± 1.1%; decisive 86.0% of 942; 810/27/23/8/132 (1000 games)
- 9v9, version D, foot-v-default: overall 57.7% ± 1.6%; decisive 58.9% of 939; 553/19/10/32/386 (1000 games)
- 9v9, version D, foot-v-cav: overall 77.5% ± 1.3%; decisive 78.6% of 963; 757/13/9/15/206 (1000 games)
- 9v9, version D, default-v-cav: overall 75.9% ± 1.4%; decisive 77.3% of 949; 734/19/13/19/215 (1000 games)
- 9v9, version D with the Javelin at x2, foot-v-default: overall 61.5% ± 1.5%; decisive 62.1% of 937; 582/29/7/27/355 (1000 games)
- 9v9, version D with the Javelin at x2, foot-v-cav: overall 79.0% ± 1.3%; decisive 80.2% of 951; 763/23/9/17/188 (1000 games)
- 9v9, version D with the Javelin at x2, default-v-cav: overall 82.3% ± 1.2%; decisive 83.8% of 961; 805/14/8/17/156 (1000 games)
- 13v13, version C, foot-v-default: overall 41.9% ± 1.6%; decisive 41.7% of 944; 394/22/7/27/550 (1000 games)
- 13v13, version C, foot-v-cav: overall 78.6% ± 1.3%; decisive 79.4% of 980; 778/4/8/8/202 (1000 games)
- 13v13, version C, default-v-cav: overall 90.6% ± 0.9%; decisive 90.7% of 997; 904/2/0/1/93 (1000 games)
- 13v13, version D, foot-v-default: overall 38.3% ± 1.5%; decisive 38.1% of 959; 365/13/10/18/594 (1000 games)
- 13v13, version D, foot-v-cav: overall 73.5% ± 1.4%; decisive 73.4% of 986; 724/8/6/0/262 (1000 games)
- 13v13, version D, default-v-cav: overall 86.1% ± 1.1%; decisive 86.4% of 988; 854/5/4/3/134 (1000 games)
- 13v13, version D with the Javelin at x2, foot-v-default: overall 36.7% ± 1.5%; decisive 36.3% of 951; 345/18/8/23/606 (1000 games)
- 13v13, version D with the Javelin at x2, foot-v-cav: overall 73.4% ± 1.4%; decisive 73.4% of 983; 722/7/9/1/261 (1000 games)
- 13v13, version D with the Javelin at x2, default-v-cav: overall 84.4% ± 1.1%; decisive 84.7% of 986; 835/7/3/4/151 (1000 games)

Bot speed with the Cavalry-only squad in play:
- 9v9, version C: median side-turn 29 ms / 386 positions; slowest 2744 ms / 10245 positions (76754 side-turns)
- 9v9, version D: median side-turn 23 ms / 325 positions; slowest 3041 ms / 10628 positions (81026 side-turns)
- 9v9, version D with the Javelin at x2: median side-turn 23 ms / 325 positions; slowest 2846 ms / 10190 positions (80362 side-turns)
- 13v13, version C: median side-turn 85 ms / 709 positions; slowest 7591 ms / 11711 positions (72740 side-turns)
- 13v13, version D: median side-turn 53 ms / 546 positions; slowest 8139 ms / 11601 positions (79989 side-turns)
- 13v13, version D with the Javelin at x2: median side-turn 48 ms / 523 positions; slowest 7882 ms / 11643 positions (82265 side-turns)

## Reading 4: 5v5 and 7v7, version 0 against Javelin x1.5 alone

- blitz5, version 0: Light Anti-Cavalry 0.0% of damage; turn limit 8.8% ± 0.9%; first mover 32.3% ± 1.5% of 912 decisive; Javelin fired 0, – damage a firing (1000 games)
- blitz5, Javelin x1.5: Light Anti-Cavalry 0.0% of damage; turn limit 8.8% ± 0.9%; first mover 32.3% ± 1.5% of 912 decisive; Javelin fired 0, – damage a firing (1000 games)
- std7, version 0: Light Anti-Cavalry 10.7% of damage; turn limit 10.6% ± 1.0%; first mover 49.8% ± 1.7% of 894 decisive; Javelin fired 1475, 10.59 damage a firing (1000 games)
- std7, Javelin x1.5: Light Anti-Cavalry 12.4% of damage; turn limit 9.5% ± 0.9%; first mover 45.5% ± 1.7% of 905 decisive; Javelin fired 1143, 8.27 damage a firing (1000 games)
- blitz5la, version 0: Light Anti-Cavalry 10.8% of damage; turn limit 17.5% ± 1.2%; first mover 54.2% ± 1.7% of 825 decisive; Javelin fired 1284, 11.42 damage a firing (1000 games)
- blitz5la, Javelin x1.5: Light Anti-Cavalry 18.0% of damage; turn limit 13.8% ± 1.1%; first mover 44.8% ± 1.7% of 862 decisive; Javelin fired 1227, 8.54 damage a firing (1000 games)

</details>

### The lab build (21 Dec 2026)

- **What's in:**
  - **Five candidate rule sets**, `v3.15-055A`, `-055B`, `-055C`, `-055Cplus` (C+) and `-055D`, each v3.15 plus the steps its letter names. They live in `CANDIDATES` in `data.js`, **not** in `PRESETS`, so v3.15 stayed the newest preset until the lock (every reader that takes the last preset as the newest is untouched). The board listed them under Rules as "v3.15-055X candidate (Cavalry lab)" until the lock; watch links, the lab (`plan.js`) and the match log find them by id. Version 0 is v3.15 itself.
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
- **Baseline table (rule changes only):** no preset changed. Candidates only; their tables are the readings above. v3.16's are Stage B's "D with the Javelin at x2" lines (same games).
- **Bot minimum (met / not met, with numbers):** check (a) built and tested (`test_cavlab.js` §6: a warmed Charge reads 5 hexes of threat under D, 4 under C). Charge counts per version (warmed, fired, ×, damage, kills): Reading 3 in the tables above.
- **Primer (lessons added or changed, or none):** none. The primer reads ability lines from `abilities.js`; it is 5v5 and 7v7 foot only.
- **Settings review (brain builds only):** n/a
- **Stage A job orders** (`studies/queue/`, 200-odd games a line, Brain 17 mirrors, same deals for every version):
  - `cavlab-r1-screen`: Reading 1 and Reading 3; 9v9 and 13v13, versions 0, A, B, C, C+, D. The third foot unit runs in six blocks of 36 deals (HM, LM, HR, LR, HA, LA), 216 games a line. At version 0 riders still count 2 UC, so the swapped side is 1 UC smaller there. Plus Measurement 3 on version 0 (200 a format).
  - `cavlab-r2-screen`: Reading 2, versions 0, C and D, the ten pairings of different types (F055-3), 200 a pairing.
  - `cavlab-r4-screen`: Reading 4, 5v5 and 7v7, version 0 against Javelin ×1.5 alone (`set`), plus the two extra 5v5 lines.
- **Reading 4 at 1,000 games (F055-1, the Editor 21 Dec):** `cavlab-r4-night`, all six Reading 4 lines at 1,000 games each on fresh deals, read Light Anti-Cavalry's damage share first, then the turn-limit and first-mover shares. A pull request's job order plays as soon as it is pushed (the lab has no hold-until-night), so it is pushed at the start of the night window (7 pm ET, 21 Dec), not with this Report. The 200-game `cavlab-r4-screen` stays as the daytime look.
- **Known gaps:** (21 Dec; the tables are now above.) Target 5's "eight riders" at 13v13 is read from Reading 2's Cavalry-only lines (4 HC + 4 LC at 1.5 UC).
- **Flags closed / opened:** opened and closed in `flags/055.md`: F055-1 (two extra 5v5 lines kept; Reading 4 at 1,000 a line at night), F055-2 (8.5 dealt, Game Laws 3.2), F055-3 (no mirrors, Heavy Anti-Cavalry keeper on every version), the Editor's rulings of 21 Dec; F055-4 (the 13v13 extra slot: a second Heavy Ranged), the Editor's ruling of 26 Dec. No flag left open.
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/202
