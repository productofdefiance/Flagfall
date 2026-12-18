# Brief 051 — Riding

| | |
|---|---|
| Game version | YY (a new default brain, if it passes the rule for the default below; ZZ if it ships as a non-default brain) |
| Chat name | FF Build 051 Riding |
| Lane | Bot (with Lab) |
| Rule set | none. Measured on the newest preset on `main` when the build starts (v3.14 if brief 050 is locked, else v3.13) |
| Date | 15 Dec 2026 |
| Goal | Teach the bot to ride: its Cavalry knowledge should be worth real games against the same brain playing riders like foot, without changing any rule or unit number |
| Branch | Any branch your session may push to, started from `brief/051-riding` |
| Flags | F043-3 (F012-7, closed 6 Dec "to the first Cavalry coaching brief", is the same problem) |
| Waits on | 050 |
| Order | After brief 050's verdict (both change the default brain; one brain change at a time). If 050 closes unmerged, a design chat changes Waits on to `none` |

## Context
The bot's Cavalry knowledge is worth little: taught against untaught (`cav.taught` 0, riders played like foot) is 53.5% of decisive games at 9v9 and 50.7% at 13v13 (brief 043). The format lab's lineup screen (docs pull request #143, `results/v4.02.00+pr143/`) shows the more Cavalry a squad has, the worse it does: all foot beats one rider 82% (9v9) and 73% (13v13), and Cavalry only loses to every type. Measurement 3 (F012-4: the default squad against the same squad with HC → HM + LM and LC → LR + LA) gives the riders' side 5.0% (9v9) and 13.0% (13v13). The Editor's rule is bot before rules: no unit number moves until the bot rides well. This build is that step, and the 9v9 and 13v13 opening grid (move-order tuning) runs on its brain.

The evidence of what goes wrong, beyond the lab: the Editor's 13v13 games against Brain 11 and 12 (Dev Handover, Bot and evidence, Games 1 to 9 and the Bot behaviour queue items 2, 7 and 11): the Light Cavalry rides in alone on turn 2 and is dead by turn 3 (four of four games); it warms Breakaway six times over seven turns against a braced Heavy line and never fires; a Heavy Cavalry braces turn after turn. In the Editor's hands, three Light Cavalry fired Breakaway from behind cover for 47 damage and set up five kills (Game 1).

Game Laws: 6.12 (Pursuit), 6.11 (Trample), 6.16 and 6.17 (Charge, Breakaway), 1.12 (contact along a route), 3.13 (set spear).

## Scope
In: four brain settings (below), a new brain built from the winners, the screens and confirms that choose them, and the readings named in Report back. Brain settings only: no engine change.

Out: any rule or unit number (Pursuit's damage, Cavalry UC, Anti-Cavalry against Cavalry Armor); the Pursuit probe as a rule; Cavalry at 5v5 or 7v7; the first mover's tempo (`approach.tempoFirst`, the opening grid's job, after this build); `approach.respect` at 9v9 and 13v13 (Bot behaviour queue item 3, its own screen); late fort defence (F043-2, re-checked after 2.7 first); any screen.

## What to build
Base: the default brain on `main` when the build starts (Brain 14 if 050 is locked, else Brain 13). Each new setting sits on the base at a value that plays exactly as the base. Every setting is read only when the side has a mounted unit, so **5v5 and 7v7 games are identical, game for game**, to the base's.

1. **`cav.warmFromRide`** (F043-3; replaces the cliff of `cav.warmRide`, which stays, at 0). Today a warm-up is valued at a flat guess (`chargeGuess`, `breakGuess`). With this setting at w, the value is (1 − w) × guess + w × the best ride next turn, in the guess's units. "Best ride next turn": the ride planner (`cav.rides`) run once from the rider's own hex and its `cav.rideHexes` best move hexes, against the enemy as it stands now. At 0 it plays as the base; at 1 a rider with no ride next turn values its warm-up at nothing. A warm special held as cover is not waste (the Editor, 12 Dec): lapses are a reading here, never the goal alone.
2. **`cav.pursuitSetup`** (the missing setting from 043's review: the taught bot gets a Pursuit in about 1 game in 200). A Light Cavalry that ends its move braced, with Pursuit ready, gains `pursuitSetup` × (Pursuit's damage plus the Pursued Stamina loss) for each enemy next to it that has an open hex not next to the rider (it can step away, so it must choose: take the Pursuit or stay). Value the Stamina loss with whatever the model already uses for Stamina; if it uses nothing, raise an ASK and screen the damage part alone. Sits beside `cav.pursuitBrace`, which is unchanged. Base value 0.
3. **`cav.riderCaution`** (queue item 2: the lone ride on turn 2). The risk a rider takes where it ends its turn is multiplied by this (base 1 = as now), the way Light caution (×2.5) worked for foot. A ride that kills, or ends next to a friend, is scored as now.
4. **Charge lines** (the Roadmap's riding job: Charge lines, Vault, set spears, Pursuit): no new setting unless the screens show one is missing. Read `charge_mult`, `spear_riders` and `speared` for every value screened, and say in the Report whether the brain rides into set spears or takes short Charges it could have lined up.

**New brain:** a copy of the base with the winners, id `brain15` (next free number if 050 did not ship Brain 14), name "Brain 15 (Riding)". One value per setting for every format; a format split bigger than about 4 points on 1,000 games is an ASK with numbers.

## Rules it touches
None changed. Test positions where the bot reads: Charge and Breakaway warm-up and firing (6.16, 6.17), Pursuit and the Pursued status (6.12), set spear against a rider (3.13), Trample (6.11), contact along a route (1.12), the work cap (brief 033).

## Bot minimum
This build is the bot. Proof: the screens and confirms below, with the readings in Report back.

## Primer
None: no rule, unit or action changes; lessons read numbers from the rule set.

## Measurement
**Stage A, screens** (daytime, 200 games a side, 9v9 and 13v13, default squads; each setting alone on the base): `warmFromRide` 0, 0.25, 0.5, 0.75, 1; `pursuitSetup` 0, 0.5, 1, 2; `riderCaution` 1, 1.5, 2.5. Each against the base head to head, and on the bar (the setting's side taught against the same brain untaught, on the bar's deals, as in 043).

**Stage B, confirm** (overnight, 1,000 games a side): the new brain against the base head to head at 9v9 and 13v13; the bar at both; Measurement 3 at both; the lineup screen of #143 played by the new brain (all foot against one rider, the default and Cavalry only); one 5v5 and one 7v7 check of 200 games each showing every game identical to the base's.

**Rule for the default:** the new brain becomes the default only if it loses to the base beyond 2 SE in no format, 5v5 and 7v7 are identical, the slowest side-turn stays under 10 s, and it improves at least one of: the 9v9 bar, the 13v13 bar, Measurement 3 (more than 4 points). Anything mixed is an ASK with the numbers, not a call Code makes.

## Must not change
Every preset plays and replays identically (no engine change). Every older brain plays exactly as before. The work cap (10,000 positions a side-turn) stays; the Report shows the median didn't grow by more than 10%.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes unchanged.
- A test per setting: at its base value the brain's choice equals the base's on a fixed position; at a non-base value it changes the choice in the position built for it (a rider with no ride next turn; an LC beside an enemy that can step away; a rider alone in reach of three enemies).
- The 5v5 and 7v7 identity check.

## The Editor's hands-on check
Play one 9v9 or 13v13 game against the new brain with a squad that has riders (the play link). Watch its Light Cavalry on turns 2 to 4: does it still ride in alone and die, and does it fire Breakaway or circle?

## Report
*Filled in by Claude Code. Status: **done** (18 Dec). Stage A picked `riderCaution` 1.5 and left the other two settings off. Stage B passed the rule for the default on every count, so **Brain 15 is the new default opponent**. Two missing settings were raised (`F051-1`, `F051-2`); the Editor sent both to the coaching kit.*

- **What's in:**
  - **Base: Brain 13.** It is the default on `main` (050 locked v3.14 but kept Brain 13 as the default; Brain 14 is not the default). The brief's "Brain 14 if 050 is locked" assumed the lock would also make Brain 14 the default; it didn't, so the build follows "the default brain on `main`". Brain 15 therefore has no `holdEvade` (Brain 14's setting). Measured on v3.14, the newest preset.
  - **Brain 15 (Riding)** (`brain.js`): a copy of Brain 13 plus three settings in `cav`, at base values that play Brain 13 game for game (`warmFromRide` 0, `pursuitSetup` 0, `riderCaution` 1). Not the default yet. Settings lines on the Opponent tab; carried by watch links and lab orders (`brain15:warmFromRide=0.5`).
  - **`cav.warmFromRide`** (`bot.js`, `warmEdge`, `rideBest51`): a rider's warm-up is valued at (1 − w) × its guess + w × its best ride next turn, in the guess's units. The best ride is worked out once per warm-up reading, from the rider's own hex (the same sums as 043's `rideNext5`) and from its `rideHexes` (4) best move hexes next turn. Without a plan search, "best" move hexes are the hexes it could move to next turn that are next to no enemy, nearest an enemy off its flag first. Its friends are left off the board for this reading (they can move out of the way first next turn), so a plan that moves only friends reads it once (speed, below). `warmRide` stays at 0 and unchanged.
  - **`cav.pursuitSetup`** (`cav5`): a braced Light Cavalry with Pursuit ready gains `pursuitSetup` × (Pursuit's damage × `model.hp` + the Pursued Stamina loss × `model.stamina`) for each enemy next to it with an open hex (empty, not a flag) not next to the rider. The model already prices Stamina (`model.stamina`, 0.5 a point), so no ASK was needed. `pursuitBrace` unchanged.
  - **`cav.riderCaution`** (`risk5Detail`): the hits a rider could take next turn count `riderCaution` times when it ends with no friend next to it and no kill this turn. A kill is read two ways, so a plan made again after a roll still knows it: a mark on the planned position when the rider's attack removes an enemy, and, at the start of a plan, the match's own actions this turn (a rider whose attack target is now removed). As Light caution worked for foot, the multiplier also changes which hits the enemy is expected to make first.
  - **Charge lines:** no new setting yet; `charge_mult`, `spear_riders` and the speared counts are read in every screen line (below).
  - **New lab measure `riding`** (`sims/lab/measures.js`): the queue items, per side: riders removed before their side's 4th turn starts (by the end of the enemy turn after its 3rd), the longest run of Breakaway warm-ups with no firing between them (and runs of 3+), the longest run of a Heavy Cavalry's turns ending braced (and runs of 3+).
  - **Tests:** `test_brain15.js` (58 checks): Brain 15 differs from Brain 13 only in the three settings; base values play Brain 13's 9v9 game; the 5v5 and 7v7 identity at the shipped and at extreme values; untaught, the settings are never read; one position per setting where the base value plays as Brain 13 and a non-base value changes the choice (a Light Cavalry whose only ride next turn is the strike alone: Brain 13 warms, `warmFromRide` 1 braces; a Light Cavalry two hexes from a Light Ranged: Brain 13 attacks, `pursuitSetup` 2 rides beside it and braces; the turn-2 lone ride from a real 9v9 game: Brain 13 rides deep to hit an archer and ends alone in reach of 6 enemies, `riderCaution` 2.5 strikes nearer and steps back beside a friend). Four older tests (`test_brain11`, `12`, `13`, `regress_engine`) now allow Brain 15; no check loosened beyond that.
- **Anything beyond the brief, and why:**
  - A rider with a valued warm-up and **no ride at all** next turn did not occur in 7,000 random 5v5-field positions (Heavy and Light Cavalry, 4 enemies within 4 hexes): when the warm-up reading finds a target in reach, a ride nearly always exists. So `warmFromRide`'s work is mostly on weak rides (Breakaway with the strike alone, 1 hit against a guess of 2; Charge with a short run), not on none. The test position uses the one-hit Breakaway.
- **How Stage A picks each value (written 17 Dec, 6:30 pm ET, before Stage A landed; the Editor asked for Stage B to be queued overnight without him):**
  - **Readings per screened value:** four shares of decisive games (tiebreak wins and draws kept apart): head to head against Brain 13 at 9v9 and 13v13 (gain = share − 50), and the bar at 9v9 and 13v13 (gain = share − the base's bar on the same deals). At 400 games one SE is about 2.5 points.
  - **Harmful:** any of the four gains below −5 points (about 2 SE), or, at 13v13, a turn-limit share more than 4 points above the base's on the same deals (the Editor's guard), or a worst side-turn of 10 s or more.
  - **Helps:** not harmful, a mean gain over the four above 0, and at least one gain of +4 points or more (the noise floor, F23).
  - **Pick:** for each setting, the helping value with the largest mean gain. No helping value: the setting stays at its base value (Brain 13's play), listed under "no effect found".
  - **Mixed, so an ASK and no pick (the Editor rules in the morning):** a value with a gain of +4 or more in one reading and harmful in another; or two values whose mean gains are within 1 point of each other but that pull in opposite directions (one better at 9v9, the other at 13v13, each by 4+). A mixed setting stays at its base value in Brain 15 for Stage B, and Stage B adds that value alone, head to head against Brain 13 at 9v9 and 13v13, so the ruling has 1,000-a-side numbers.
  - **Then:** Brain 15 takes the picks, and the Stage B order goes in the same push (it starts the night's lab run). If every setting stays at its base, Brain 15 is Brain 13 again: no Stage B, an ASK instead.
  - **Stage B lines** (1,000 games a side, v3.14, default lineups unless named): Brain 15 against Brain 13 head to head at 9v9 and 13v13; the bar at both (Brain 15 and Brain 13, each against itself untaught, on the bar's deals); Measurement 3 at both (the default squad against HC → HM + LM and LC → LR + LA, Brain 15 and Brain 13); #143's lineup screen played by Brain 15 (all foot against one rider, against the default, against Cavalry only; 9v9 and 13v13); the 5v5 and 7v7 identity check (200 games each, Brain 15 mirror and Brain 13 mirror on the same deals, every game's hash).
  - **Stage B readings added by the Editor (17 Dec), readings only, no new setting** (new measure `rider_play`): rider attacks per game and Command left unspent while riders live; Charge warm-ups with no Charge to make on the rider's next turn; riders leaving the fight at full HP (start a side-turn within 2 hexes of an enemy, end it with none within 2, no attack: the guard on `riderCaution`); side-turns with two or more rider attacks (if no screened value moves it, an ASK, not a build); the 13v13 turn-limit share as a guard. In 6 session games (Brain 15 base against Brain 13) 3 of 13 Charge warm-ups had no Charge to make next turn: unlike the static positions above, the enemy moves first.
- **Stage A (screens, 17 Dec, played on GitHub; `results/v4.06.00+051/2026-12-17_screen_riding-h2h-screen/` and `..._riding-bar-screen/`).** v3.14, default lineups, 400 games a line (200 per side), the same deals for every line of a format. Share = Brain 15's side's KO/TKO wins over all KO/TKO wins, ± 1 SE (about 2.5); tiebreak wins and draws in each run's `SUMMARY.md`. Head to head is against Brain 13 (50 = level); the bar is against the same brain untaught, beside the base's bar on the same deals (9v9 54.8, 13v13 50.7). Gains in points: h2h 9 / h2h 13 / bar 9 / bar 13.
  - `warmFromRide` 0.25: 41.2 / 49.4 / 48.4 / 50.7 → −8.8, −0.6, −6.4, 0.0. **Harmful.**
  - `warmFromRide` 0.5: 38.1 / 51.5 / 45.5 / 47.5 → −11.9, +1.5, −9.3, −3.2. **Harmful.**
  - `warmFromRide` 0.75: 38.9 / 48.2 / 43.4 / 44.1 → −11.1, −1.8, −11.4, −6.6. **Harmful.**
  - `warmFromRide` 1: 38.6 / 50.1 / 43.0 / 44.9 → −11.4, +0.1, −11.8, −5.8. **Harmful.** Breakaway warm-ups fall from about 0.85 a game to 0.43 at 0.75 and 1 (9v9), and the 13v13 turn-limit share of the bar rises from 2.3% to 4 to 5%.
  - **`warmFromRide`: stays 0** (every value harmful at 9v9). Likely, not isolated: a warmed Breakaway is worth more than its next-turn ride (the enemy respects it; the Editor, 12 Dec: a warm special held as cover is not waste), and the ride reading undervalues it.
  - `pursuitSetup` 0.5: 47.8 / 52.0 / 55.0 / 50.7 → −2.2, +2.0, +0.2, 0.0. No effect.
  - `pursuitSetup` 1: 48.0 / 50.9 / 55.2 / 50.0 → −2.0, +0.9, +0.4, −0.7. No effect (Pursuits 0.01 to 0.08 a game).
  - `pursuitSetup` 2: 38.4 / 42.2 / 39.5 / 43.2 → −11.6, −7.8, −15.3, −7.5. **Harmful** (Pursuits 0.28 to 0.47 a game: it braces its Light Cavalry instead of riding).
  - **`pursuitSetup`: stays 0** (no value helps).
  - `riderCaution` 1.5: 51.5 / 64.4 / 64.2 / 61.6 → +1.5, +14.4, +9.4, +10.9, mean +9.1. **Helps.** 13v13 bar turn-limit share 5.0% (base 2.3%, +2.8, under the 4-point guard); worst side-turn 5.8 s.
  - `riderCaution` 2.5: 47.6 / 63.1 / 53.6 / 63.0 → −2.4, +13.1, −1.2, +12.3, mean +5.5. Helps, less.
  - **`riderCaution`: 1.5** (the largest mean gain; nothing mixed). Riders dead by their side's turn 3 fall from 0.65 to 0.71 a game to 0.34 to 0.38 (both formats, both screens); Breakaway warm-ups rise (0.87 to 1.3 a game at 9v9) and lapse more (0.21 to 0.42); the longest Breakaway run reaches 3 in 8 to 11% of games (base 1 to 3%). The 13v13 first mover's share moves from 26.6% to 34 to 44% (13v13 fairness reads Below on the board).
  - Charge lines: `charge_mult` averages 1.5 to 1.65 in every line (the Charge's multiplier when fired), unchanged by any setting; riders speared 0.00 to 0.02 a game: the brain does not ride into set spears. Short Charges it could have lined up aren't measured directly; the multiplier says the average Charge rides about one hex.
  - Bot speed: positions per side-turn, median, base bar → `riderCaution` 1.5 bar: 9v9 386 → 480 (+24%), 13v13 1,093 → 843; worst side-turn 1.8 s and 5.8 s. Different games, not the same positions: Stage B reads the median on the default decision's lines.
- **Stage B (confirm, overnight 17 to 18 Dec, played on GitHub; `results/v4.06.01+051/2026-12-17_study_riding-stage-b/` and `..._riding-bar-stage-b/`).** v3.14, 2,000 games a line (1,000 a side), fresh deals. Share = KO/TKO wins over all KO/TKO wins, ± 1 SE (about 1.1); tiebreak wins and draws listed apart.
  - **Head to head, Brain 15 vs Brain 13:** 9v9 **52.8** (978 to 876; tiebreak wins 58 to 72; 16 draws), 13v13 **66.8** (1,278 to 634; tiebreak 35 to 40; 13 draws). No loss in any format.
  - **The bar (taught vs untaught, the same deals), Brain 15 against Brain 13:** 9v9 **61.1 vs 54.2 (+7.0)** (1,141 to 725, tiebreak 66 to 59, 9 draws; against 965 to 816, tiebreak 107 to 94, 18 draws); 13v13 **64.7 vs 51.1 (+13.6)** (1,238 to 674, tiebreak 37 to 38, 13 draws; against 979 to 937, tiebreak 40 to 35, 9 draws).
  - **Measurement 3** (the default squad, the riders' side, against HC → HM + LM and LC → LR + LA, the same deals): 9v9 **7.0 vs 5.8 (+1.2)**, 13v13 **20.6 vs 11.9 (+8.8)**. The riders' squad still loses heavily; Brain 15 narrows it at 13v13.
  - **#143's lineup screen played by Brain 15** (1,000 games a line; all foot's share): against one rider 80.1 (9v9) and 65.8 (13v13); against the default 92.7 and 78.3; against Cavalry only 99.6 and 99.3. #143 (Brain 12, v3.12, 200 games) read 84.2 / 74.6, 93.8 / 89.4, 100 / 99.0. A different brain and rule set, so this is not a controlled comparison. Cavalry still costs a squad games at every count.
  - **5v5 and 7v7 identity:** 200 of 200 games identical to Brain 13's at each (the same actions hash, game for game).
  - **Guards.** 13v13 turn-limit share: bar 4.4% (Brain 13 4.2%), head to head 4.4%, Measurement 3 3.1% (2.4%), all well under +4 points. Slowest side-turn: 7.6 s (all foot against one rider, 13v13); Brain 15's bar and head to head 6.2 s; Measurement 3 at 13v13 6.8 s (Brain 13 7.8 s). All under 10 s. 13v13 first mover's share of the bar: 35.5% (Brain 13 28.5%), nearer to even.
  - **Median positions per side-turn (the brief's 10% guard).** In the lab's games (both sides' turns): bar 9v9 480 against Brain 13's 403 (+19%), bar 13v13 919 against 880 (+4%), Measurement 3 679 against 709 (−4%) and 1,141 against 1,192 (−4%). The games differ (Brain 15's riders live longer), so a session check timed both brains **on the same positions**: every taught side-turn of 30 bar games at 9v9 and 10 at 13v13, played by each brain, both brains choosing from the same position. Median 695 against 688 and 501 against 501 at 9v9; 433 against 412 and 1,185 against 1,184 at 13v13 (Brain 13 first). **Brain 15 does no more work per position (median change −5% to 0%).** The worst side-turn's positions rise a little (5,718 to 5,993; 7,746 to 8,327), under the 10,000 cap. The +19% comes from the games, not the brain (likely, not isolated: more riders alive means more moves to score). Session run, scripts not in the repository.
  - **The rule for the default: passed.** No loss beyond 2 SE in any format; 5v5 and 7v7 identical; slowest side-turn 7.6 s; the 9v9 bar +7.0, the 13v13 bar +13.6 and Measurement 3 at 13v13 +8.8 (each more than 4 points). Nothing mixed, so **Brain 15 becomes the default opponent** (`DEFAULT_OPPONENT`, `releases/051.json` `brain`).
  - **The Bot behaviour queue** (bar lines, per taught side, Brain 15 against Brain 13):
    - **Item 2 (lone ride on turn 2, dead by turn 3): fixed in most games.** Riders removed by their side's turn 3: 0.34 against 0.70 a game (9v9), 0.39 against 0.78 (13v13).
    - **Item 7 (Breakaway warmed again and again, never fired): worse.** Games with a run of 3 or more warm-ups: 7.4% against 0.75% (9v9), 10.4% against 2.4% (13v13). `F051-1`.
    - **Item 11 (a Heavy Cavalry braced turn after turn): not reproduced at default squads.** Runs of 3 or more in 0.1% of games under both brains.
  - **The Editor's readings** (`rider_play`, bar lines, per taught side, Brain 15 against Brain 13):
    - Rider attacks (attacks and specials) per game: 7.2 against 5.9 (9v9), 6.3 against 4.8 (13v13).
    - Command left unspent per side-turn while riders live: 4.2 against 3.6 (9v9), 3.8 against 2.8 (13v13). `F051-2`.
    - Charge warm-ups with no Charge to make next turn: 27.5% against 24.7% (9v9), 20.0% against 16.9% (13v13), of about 2,000 to 2,400 warm-ups. Up about 3 points, about 2 SE.
    - Riders leaving the fight at full HP (the guard on `riderCaution`): 0.21 against 0.14 a game (9v9), 0.64 against 0.51 (13v13). Per side-turn with a rider alive: 1.7% against 1.4% (9v9), 5.6% against 5.8% (13v13). A small rise, under one a game. Riders live longer, so they have more turns in which to do it. The guard holds.
    - Side-turns with two or more rider attacks: 1.02 against 0.39 a game (9v9), 0.81 against 0.32 (13v13). `riderCaution` moved it (about 2.6 times), so no ASK.
- **Release run (Brain 15 against itself, 1,000 games a format, posted 18 Dec):** all 84 checks passed. 5v5 and 7v7 are the same games as Brain 13's release run (turn limit 12.1% and 11.2%). Turn-limit share 9v9 6.3% (Brain 13 8.7%), 13v13 4.0% (3.8%). The 13v13 first mover's share of decisive games is 54.0% (Brain 13 30.0%), and 9v9 is 48.9% (48.3%).
- **Checks run and results (paste regression hashes):** session run, 17 Dec, Brain 15 at its base values:
  - `node tools/run-tests.js --level quick`: 81 of 81 pass (`board_check.js` 10: 11 games, 0 different; `test_version.js` failed once only because the copy was stamped before `releases/051.json` was added; re-stamped, 41 of 41).
  - `regress_engine.js` against `main`'s board (3 games a set): all 41 lines identical, e.g. `match3 37397ef2bd3ed86b`, `v3 26371927b53d4413`, `v3.12 9v9 brain13 fddff0fcfaa86be3`, `v3.13 13v13 brain14 840da267a4004391`. New lines (Brain 15) equal Brain 13's: `v3.11 9v9 brain15 5901725c37fb9839`, `v3.11 13v13 f8d014b884a03d21`, `v3.12 9v9 fddff0fcfaa86be3`, `v3.12 13v13 c54cf9489b1571bc`, `v3.13 9v9 abff2592cced08b4`, `v3.13 13v13 840da267a4004391`. No engine change.
  - Speed, one 13v13 session game, `warmFromRide` 1 against Brain 13: the ride reading costs about 1.2 s of a game side's 6 s; worst side-turn 2.2 s (limit 10 s). Positions scored per side-turn are unchanged by the reading (it scores none); the lab's timing over Stage A is below.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** met. Brain 15 uses its setting in every game with riders: riders lost by turn 3 halve (0.70 to 0.34 a game at 9v9, 0.78 to 0.39 at 13v13), rider attacks rise 23 to 30%, and side-turns with two rider attacks rise 2.6 times. The two settings left off (`warmFromRide`, `pursuitSetup`) are taught and read when set (tests), and lost games when on (Stage A).
- **Primer (lessons added or changed, or none):** none.
- **Settings review (brain builds only):**
  - **No effect found:** `cav.pursuitSetup` at 0.5 and 1 (gains −2.2, +2.0, +0.2, 0.0 and −2.0, +0.9, +0.4, −0.7 over h2h 9 / h2h 13 / bar 9 / bar 13, 400 games a line, all under the 4-point noise; Pursuits 0.01 to 0.08 a game). At 2 it is harmful (−7.5 to −15.3). Kept at 0; not retired.
  - **Has an effect, harmful:** `cav.warmFromRide` at every value 0.25 to 1 (9v9 −6.4 to −11.9). Kept at 0.
  - **Has an effect, helps:** `cav.riderCaution` (1 = Brain 13: Stage B above; 1.5 mean +9.1, 2.5 mean +5.5 in Stage A).
  - Brain 15's other settings are Brain 13's, screened in their own builds (043, 049). Not moved here.
  - **Missing settings (ASKs, harder to prove than the list above):** `F051-1` (Breakaway warm-up runs, item 7: `cav.warmRunCost`), `F051-2` (Command left unspent while riders live: `cav.idleCmdRide`). Each has its evidence and an example game in `flags/051.md`.
- **Known gaps:**
  - Item 7 is worse under Brain 15 (`F051-1`).
  - #143's comparison is not controlled (different brain, rule set and size).
  - The same-position speed check ran in this session (40 games), not in the lab.
  - The regression lines for Brain 15 above are from its base values, before the pick. Since the pick they differ from Brain 13's, as they should. The `checks` workflow's replay hashes passed on the pushed build (every older brain and preset identical).
- **Flags closed / opened:** opened `F051-1` and `F051-2` (ASK). The Editor, 18 Dec: both CLOSED into the coaching kit, no follow-up build. The kit notes in `flags/051.md` also record a check of `riderCaution` against Light Room Dodge: partly priced; the melee attacker's own blocking isn't counted for any Light unit.
- **Pull request:** #169, branch `claude/dazzling-fermat-861yuq` (started from `brief/051-riding`, `main` merged in).
