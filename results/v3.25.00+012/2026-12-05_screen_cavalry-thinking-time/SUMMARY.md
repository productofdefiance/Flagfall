# cavalry-thinking-time

**Question:** Bot thinking time (Brief 012, decision F, a v4 check): Brain 11 against itself on v3.11 at 9v9 and 13v13 with the default lineups and under the squad rules Foot only, Light only, Cavalry only and Random, 200 games each. Median, 95th percentile and worst side-turn, the share over 3, 10 and 15 s, how often the work cap bit and how far it stepped down. No pass mark; 30 s is the hard limit.

**Answer:** 10 matchups, 2000 games (per-matchup numbers in tables/outcomes.csv). Mirrors ended on the turn limit in 11.1% of games.

**Key table** (v3.25.00+012, 2000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 9v9-default: brain11 v brain11, s9, default | 200 | 80 | 106 | 8 | 3 | 3 | 90.5% | 0.0% | 2.5% | 7.0% | 0.0% | 15.22 | 46.2% |
| 9v9-foot: brain11 v brain11, s9, mixed | 200 | 67 | 75 | 29 | 23 | 6 | 70.0% | 0.0% | 1.0% | 29.0% | 0.0% | 22.52 | 62.7% |
| 9v9-light: brain11 v brain11, s9, mixed | 200 | 85 | 93 | 10 | 11 | 1 | 83.5% | 1.5% | 4.0% | 11.0% | 2.0% | 14.2 | 27.5% |
| 9v9-cavalry: brain11 v brain11, s9, mixed | 200 | 94 | 84 | 12 | 8 | 2 | 89.0% | 0.0% | 0.0% | 11.0% | 0.0% | 14.47 | 65.2% |
| 9v9-random: brain11 v brain11, s9, mixed | 200 | 83 | 84 | 12 | 19 | 2 | 81.0% | 0.5% | 2.0% | 16.5% | 0.5% | 17.04 | 46.1% |
| 13v13-default: brain11 v brain11, s13, default | 200 | 92 | 97 | 5 | 4 | 2 | 94.0% | 0.0% | 0.5% | 5.5% | 0.0% | 17.11 | 27.5% |
| 13v13-foot: brain11 v brain11, s13, mixed | 200 | 83 | 94 | 11 | 10 | 2 | 88.0% | 0.0% | 0.5% | 11.5% | 0.0% | 21.01 | 38.4% |
| 13v13-light: brain11 v brain11, s13, mixed | 200 | 107 | 82 | 4 | 7 | 0 | 89.0% | 1.0% | 4.5% | 5.5% | 1.0% | 14.58 | 59.3% |
| 13v13-cavalry: brain11 v brain11, s13, mixed | 200 | 105 | 87 | 3 | 5 | 0 | 95.5% | 0.0% | 0.5% | 4.0% | 0.0% | 13.24 | 66.1% |
| 13v13-random: brain11 v brain11, s13, mixed | 200 | 79 | 101 | 12 | 8 | 0 | 88.5% | 0.5% | 1.0% | 10.0% | 0.5% | 17.39 | 35.6% |

**Checks:** all 62 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 9v9-default: first attack on turn 2.1 and last damage on turn 13.3 on average (turn-limit games: 2.1 and 13.2). Turn-limit games end with 54.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9-foot: first attack on turn 2.8 and last damage on turn 14.2 on average (turn-limit games: 2.8 and 11.2). Turn-limit games end with 58.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9-light: first attack on turn 2.3 and last damage on turn 10.8 on average (turn-limit games: 2.3 and 9.2). Turn-limit games end with 62.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9-cavalry: first attack on turn 2.2 and last damage on turn 11.2 on average (turn-limit games: 2.2 and 9.8). Turn-limit games end with 60.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9-random: first attack on turn 2.2 and last damage on turn 12.1 on average (turn-limit games: 2.2 and 10.4). Turn-limit games end with 59.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-default: first attack on turn 2.0 and last damage on turn 15.2 on average (turn-limit games: 2.0 and 15.0). Turn-limit games end with 70.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-foot: first attack on turn 2.0 and last damage on turn 17.1 on average (turn-limit games: 2.0 and 15.8). Turn-limit games end with 68.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-light: first attack on turn 2.4 and last damage on turn 12.6 on average (turn-limit games: 2.3 and 13.2). Turn-limit games end with 74.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-cavalry: first attack on turn 3.0 and last damage on turn 11.8 on average (turn-limit games: 3.0 and 12.9). Turn-limit games end with 75.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-random: first attack on turn 2.2 and last damage on turn 13.7 on average (turn-limit games: 2.3 and 12.9). Turn-limit games end with 75.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 9v9-default: A (brain11): join 62 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 35 (hit 0, fell 0). B (brain11): join 76 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 25 (hit 0, fell 0).
- 9v9-foot: A (brain11): join 57 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 54 (hit 0, fell 0). B (brain11): join 69 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 49 (hit 0, fell 0).
- 9v9-light: A (brain11): join 82 (hit 0, fell 0), threatened 31 (hit 1, fell 1), free 121 (hit 2, fell 1). B (brain11): join 139 (hit 0, fell 0), threatened 24 (hit 0, fell 0), free 105 (hit 1, fell 1).
- 9v9-cavalry: A (brain11): join 42 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 5 (hit 0, fell 0). B (brain11): join 39 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 7 (hit 0, fell 0).
- 9v9-random: A (brain11): join 75 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 53 (hit 0, fell 0). B (brain11): join 74 (hit 0, fell 0), threatened 5 (hit 1, fell 1), free 53 (hit 0, fell 0).
- 13v13-default: A (brain11): join 63 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 81 (hit 0, fell 0). B (brain11): join 68 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 58 (hit 0, fell 0).
- 13v13-foot: A (brain11): join 59 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 106 (hit 0, fell 0). B (brain11): join 69 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 76 (hit 0, fell 0).
- 13v13-light: A (brain11): join 151 (hit 0, fell 0), threatened 32 (hit 0, fell 0), free 43 (hit 0, fell 0). B (brain11): join 115 (hit 0, fell 0), threatened 35 (hit 0, fell 0), free 55 (hit 2, fell 2).
- 13v13-cavalry: A (brain11): join 24 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 3 (hit 0, fell 0). B (brain11): join 23 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 3 (hit 0, fell 0).
- 13v13-random: A (brain11): join 62 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 47 (hit 1, fell 1). B (brain11): join 77 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 77 (hit 0, fell 0).

**Likely or proven:** 9v9-default: a mirror, so the A/B split is a check on noise (-1.5 standard errors from even). 9v9-foot: a mirror, so the A/B split is a check on noise (-0.1 standard errors from even). 9v9-light: a mirror, so the A/B split is a check on noise (-0.6 standard errors from even). 9v9-cavalry: a mirror, so the A/B split is a check on noise (+1.0 standard errors from even). 9v9-random: a mirror, so the A/B split is a check on noise (-0.6 standard errors from even). 13v13-default: a mirror, so the A/B split is a check on noise (-0.3 standard errors from even). 13v13-foot: a mirror, so the A/B split is a check on noise (-0.7 standard errors from even). 13v13-light: a mirror, so the A/B split is a check on noise (+1.6 standard errors from even). 13v13-cavalry: a mirror, so the A/B split is a check on noise (+1.1 standard errors from even). 13v13-random: a mirror, so the A/B split is a check on noise (-1.3 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed L6ZR-H8LU-QRCV (9v9-random, game 59) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=L6ZR-H8LU-QRCV&v=v3.25.00%2B012&rules=v3.11&format=s9&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=S&squad=random)
- longest game (50 turns, turn limit, fewer beings lost): seed 6MN8-VQ8Y-QAD9 (13v13-foot, game 21) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=6MN8-VQ8Y-QAD9&v=v3.25.00%2B012&rules=v3.11&format=s13&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=S&squad=foot)
