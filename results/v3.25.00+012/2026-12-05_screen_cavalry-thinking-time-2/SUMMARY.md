# cavalry-thinking-time-2

**Question:** Bot thinking time, rerun on the tuned bot (Charge and Breakaway guess 2) (Brief 012, decision F, a v4 check): Brain 11 against itself on v3.11 at 9v9 and 13v13 with the default lineups and under the squad rules Foot only, Light only, Cavalry only and Random, 200 games each. Median, 95th percentile and worst side-turn, the share over 3, 10 and 15 s, how often the work cap bit and how far it stepped down. No pass mark; 30 s is the hard limit.

**Answer:** 10 matchups, 2000 games (per-matchup numbers in tables/outcomes.csv). Mirrors ended on the turn limit in 10.4% of games.

**Key table** (v3.25.00+012, 2000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 9v9-default: brain11 v brain11, s9, default | 200 | 81 | 101 | 7 | 11 | 0 | 89.5% | 0.0% | 1.5% | 9.0% | 0.0% | 16.1 | 38.5% |
| 9v9-foot: brain11 v brain11, s9, mixed | 200 | 77 | 73 | 20 | 25 | 5 | 74.5% | 0.0% | 0.5% | 25.0% | 0.0% | 21.04 | 55.3% |
| 9v9-light: brain11 v brain11, s9, mixed | 200 | 107 | 82 | 4 | 6 | 1 | 90.5% | 0.5% | 3.5% | 5.5% | 1.5% | 12.5 | 30.7% |
| 9v9-cavalry: brain11 v brain11, s9, mixed | 200 | 91 | 84 | 14 | 10 | 1 | 86.5% | 0.0% | 1.0% | 12.5% | 0.0% | 15.1 | 54.9% |
| 9v9-random: brain11 v brain11, s9, mixed | 200 | 85 | 81 | 16 | 18 | 0 | 81.0% | 0.0% | 2.0% | 17.0% | 0.5% | 17.42 | 44.6% |
| 13v13-default: brain11 v brain11, s13, default | 200 | 93 | 91 | 9 | 6 | 1 | 91.0% | 0.5% | 0.5% | 8.0% | 0.5% | 18.14 | 28.3% |
| 13v13-foot: brain11 v brain11, s13, mixed | 200 | 81 | 98 | 10 | 9 | 2 | 86.5% | 1.5% | 1.5% | 10.5% | 1.5% | 21.1 | 44.1% |
| 13v13-light: brain11 v brain11, s13, mixed | 200 | 104 | 88 | 4 | 3 | 1 | 88.5% | 0.5% | 7.0% | 4.0% | 0.5% | 13.9 | 58.3% |
| 13v13-cavalry: brain11 v brain11, s13, mixed | 200 | 92 | 101 | 3 | 4 | 0 | 96.5% | 0.0% | 0.0% | 3.5% | 0.0% | 12.72 | 60.6% |
| 13v13-random: brain11 v brain11, s13, mixed | 200 | 92 | 89 | 8 | 9 | 2 | 88.0% | 1.5% | 1.0% | 9.5% | 2.0% | 17.36 | 36.5% |

**Checks:** all 62 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 9v9-default: first attack on turn 2.1 and last damage on turn 13.8 on average (turn-limit games: 2.0 and 14.3). Turn-limit games end with 51.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9-foot: first attack on turn 2.8 and last damage on turn 13.9 on average (turn-limit games: 2.7 and 11.6). Turn-limit games end with 57.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9-light: first attack on turn 2.3 and last damage on turn 10.9 on average (turn-limit games: 2.1 and 10.6). Turn-limit games end with 59.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9-cavalry: first attack on turn 2.0 and last damage on turn 11.4 on average (turn-limit games: 2.0 and 10.5). Turn-limit games end with 59.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9-random: first attack on turn 2.2 and last damage on turn 12.5 on average (turn-limit games: 2.3 and 11.0). Turn-limit games end with 58.6 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-default: first attack on turn 2.0 and last damage on turn 15.4 on average (turn-limit games: 2.0 and 16.2). Turn-limit games end with 68.2 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-foot: first attack on turn 2.0 and last damage on turn 17.4 on average (turn-limit games: 2.0 and 14.5). Turn-limit games end with 71.6 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-light: first attack on turn 2.4 and last damage on turn 12.4 on average (turn-limit games: 2.0 and 11.8). Turn-limit games end with 77.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-cavalry: first attack on turn 3.0 and last damage on turn 11.5 on average (turn-limit games: 3.0 and 14.0). Turn-limit games end with 72.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-random: first attack on turn 2.2 and last damage on turn 14.0 on average (turn-limit games: 2.4 and 14.1). Turn-limit games end with 72.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 9v9-default: A (brain11): join 64 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 37 (hit 0, fell 0). B (brain11): join 92 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 40 (hit 0, fell 0).
- 9v9-foot: A (brain11): join 63 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 52 (hit 0, fell 0). B (brain11): join 67 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 50 (hit 0, fell 0).
- 9v9-light: A (brain11): join 111 (hit 0, fell 0), threatened 36 (hit 0, fell 0), free 87 (hit 1, fell 0). B (brain11): join 114 (hit 0, fell 0), threatened 44 (hit 0, fell 0), free 65 (hit 2, fell 1).
- 9v9-cavalry: A (brain11): join 45 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 6 (hit 0, fell 0). B (brain11): join 40 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 2 (hit 0, fell 0).
- 9v9-random: A (brain11): join 76 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 69 (hit 0, fell 0). B (brain11): join 83 (hit 0, fell 0), threatened 7 (hit 1, fell 0), free 47 (hit 0, fell 0).
- 13v13-default: A (brain11): join 69 (hit 0, fell 0), threatened 4 (hit 1, fell 1), free 72 (hit 0, fell 0). B (brain11): join 69 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 65 (hit 0, fell 0).
- 13v13-foot: A (brain11): join 55 (hit 0, fell 0), threatened 1 (hit 1, fell 1), free 98 (hit 1, fell 1). B (brain11): join 70 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 81 (hit 1, fell 1).
- 13v13-light: A (brain11): join 148 (hit 0, fell 0), threatened 42 (hit 0, fell 0), free 51 (hit 1, fell 1). B (brain11): join 95 (hit 0, fell 0), threatened 30 (hit 0, fell 0), free 63 (hit 0, fell 0).
- 13v13-cavalry: A (brain11): join 8 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 3 (hit 0, fell 0). B (brain11): join 18 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 2 (hit 0, fell 0).
- 13v13-random: A (brain11): join 68 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 95 (hit 1, fell 1). B (brain11): join 70 (hit 0, fell 0), threatened 5 (hit 2, fell 1), free 44 (hit 1, fell 1).

**Likely or proven:** 9v9-default: a mirror, so the A/B split is a check on noise (-1.7 standard errors from even). 9v9-foot: a mirror, so the A/B split is a check on noise (-0.1 standard errors from even). 9v9-light: a mirror, so the A/B split is a check on noise (+1.6 standard errors from even). 9v9-cavalry: a mirror, so the A/B split is a check on noise (+0.8 standard errors from even). 9v9-random: a mirror, so the A/B split is a check on noise (+0.1 standard errors from even). 13v13-default: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). 13v13-foot: a mirror, so the A/B split is a check on noise (-1.1 standard errors from even). 13v13-light: a mirror, so the A/B split is a check on noise (+1.2 standard errors from even). 13v13-cavalry: a mirror, so the A/B split is a check on noise (-0.7 standard errors from even). 13v13-random: a mirror, so the A/B split is a check on noise (+0.1 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed GSQR-5E2H-RH9D (13v13-cavalry, game 0) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=GSQR-5E2H-RH9D&v=v3.25.00%2B012&rules=v3.11&format=s13&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=N&squad=cavalry)
- longest game (50 turns, turn limit, draw): seed WJAJ-V2RF-YH4G (13v13-random, game 100) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=WJAJ-V2RF-YH4G&v=v3.25.00%2B012&rules=v3.11&format=s13&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=N&squad=random)
