# brain10-settings

**Question:** Brief 033 settings review (sim-only, 13v13 at Command 16, turn limit 50): the work cap at half (5,000) and double (20,000) Brain 10's 10,000, against Brain 8, 200 games per side, balanced and all-Light, on the same deals as brain10-cost's 13v13 Command 16 matchups: worst side-turn and win share.

**Answer:** 13v13-balanced-c16-cap5000: brain10:workCap=5000 took 47.1% of games against brain8 (decisive 152–184, tiebreak 33–24, draws 7); 13v13-balanced-c16-cap20000: brain10:workCap=20000 took 50.6% of games against brain8 (decisive 154–172, tiebreak 46–23, draws 5); 13v13-light-c16-cap5000: brain10:workCap=5000 took 27.4% of games against brain8 (decisive 103–282, tiebreak 6–8, draws 1); 13v13-light-c16-cap20000: brain10:workCap=20000 took 52.3% of games against brain8 (decisive 200–180, tiebreak 9–11, draws 0).

**Key table** (v3.21.00+033, 1600 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 13v13-balanced-c16-cap5000: brain10:workCap=5000 v brain8, s13, mixed | 400 | 152 | 184 | 33 | 24 | 7 | 1.5% | 79.8% | 2.8% | 16.0% | 79.8% | 23.01 | 44.9% |
| 13v13-balanced-c16-cap20000: brain10:workCap=20000 v brain8, s13, mixed | 400 | 154 | 172 | 46 | 23 | 5 | 2.3% | 77.3% | 2.0% | 18.5% | 77.3% | 23.71 | 46.3% |
| 13v13-light-c16-cap5000: brain10:workCap=5000 v brain8, s13, light | 400 | 103 | 282 | 6 | 8 | 1 | 25.0% | 52.8% | 18.5% | 3.8% | 52.8% | 13.86 | 52.2% |
| 13v13-light-c16-cap20000: brain10:workCap=20000 v brain8, s13, light | 400 | 200 | 180 | 9 | 11 | 0 | 19.0% | 56.5% | 19.5% | 5.0% | 56.8% | 14.29 | 48.9% |

**Checks:** all 49 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 13v13-balanced-c16-cap5000: first attack on turn 2.4 and last damage on turn 17.5 on average (turn-limit games: 2.4 and 15.9). Turn-limit games end with 68.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-balanced-c16-cap20000: first attack on turn 2.4 and last damage on turn 17.4 on average (turn-limit games: 2.3 and 15.7). Turn-limit games end with 69.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-light-c16-cap5000: first attack on turn 2.1 and last damage on turn 12.4 on average (turn-limit games: 2.1 and 12.1). Turn-limit games end with 76.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-light-c16-cap20000: first attack on turn 2.1 and last damage on turn 12.4 on average (turn-limit games: 2.2 and 12.0). Turn-limit games end with 76.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Likely or proven:** 13v13-balanced-c16-cap5000: within noise (-1.1 standard errors; F23 asks for 2+ at 1,000+ games before ruling). 13v13-balanced-c16-cap20000: within noise (0.2 standard errors; F23 asks for 2+ at 1,000+ games before ruling). 13v13-light-c16-cap5000: a real difference at this sample, -9.1 standard errors from even. 13v13-light-c16-cap20000: within noise (0.9 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed PJ3L-XJ4P-6MF8 (13v13-light-c16-cap5000, game 24) not replayable: rule numbers changed for this run
- longest game (50 turns, turn limit, fewer beings lost): seed JFKN-BHBZ-AKJZ (13v13-balanced-c16-cap5000, game 140) not replayable: rule numbers changed for this run
