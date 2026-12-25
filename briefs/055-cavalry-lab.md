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
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):**
- **Bot minimum (met / not met, with numbers):**
- **Primer (lessons added or changed, or none):**
- **Settings review (brain builds only):** n/a
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
