# cavtune-cav-h2h-screen

**Question:** Brief 043 Stage A 1 and 2, head to head: cav.trampleBrace 0 and 0.25, cav.warmRide 0.5, 0.75 and 1, each alone against Brain 11, v3.12, 9v9 and 13v13 default lineups, 400 games (200 per side) on the same deals. Rider warm-ups warmed, fired and lapsed per side (warmups, cavalry). A screen: gaps under about 4 points are noise (F23).

**Answer:** 10 matchups, 4000 games (per-matchup numbers in tables/outcomes.csv). A's share of games ranged from 47.1% (wr1-h2h-13) to 56.9% (tb0-h2h-9).

**Key table** (v4.01.00+043, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| tb0-h2h-9: brain11:trampleBrace=0 v brain11, s9, default | 400 | 203 | 161 | 23 | 10 | 3 | 87.5% | 0.0% | 3.5% | 9.0% | 0.0% | 16.26 | 44.2% |
| tb025-h2h-9: brain11:trampleBrace=0.25 v brain11, s9, default | 400 | 204 | 161 | 18 | 11 | 6 | 88.5% | 0.0% | 2.8% | 8.8% | 0.0% | 16.21 | 44.1% |
| wr05-h2h-9: brain11:warmRide=0.5 v brain11, s9, default | 400 | 186 | 180 | 16 | 13 | 5 | 86.3% | 0.3% | 5.0% | 8.5% | 0.3% | 16.17 | 39.9% |
| wr075-h2h-9: brain11:warmRide=0.75 v brain11, s9, default | 400 | 178 | 181 | 24 | 12 | 5 | 86.3% | 0.3% | 3.3% | 10.3% | 0.3% | 16.39 | 41.2% |
| wr1-h2h-9: brain11:warmRide=1 v brain11, s9, default | 400 | 173 | 186 | 21 | 15 | 5 | 86.3% | 0.0% | 3.5% | 10.3% | 0.0% | 16.17 | 42.6% |
| tb0-h2h-13: brain11:trampleBrace=0 v brain11, s13, default | 400 | 189 | 189 | 5 | 15 | 2 | 92.8% | 0.0% | 1.8% | 5.5% | 0.0% | 16.99 | 30.2% |
| tb025-h2h-13: brain11:trampleBrace=0.25 v brain11, s13, default | 400 | 193 | 184 | 4 | 16 | 3 | 92.5% | 0.0% | 1.8% | 5.8% | 0.0% | 17.15 | 30.8% |
| wr05-h2h-13: brain11:warmRide=0.5 v brain11, s13, default | 400 | 185 | 192 | 4 | 16 | 3 | 91.8% | 0.0% | 2.5% | 5.8% | 0.0% | 17.46 | 31.0% |
| wr075-h2h-13: brain11:warmRide=0.75 v brain11, s13, default | 400 | 189 | 194 | 1 | 11 | 5 | 94.5% | 0.0% | 1.3% | 4.3% | 0.0% | 16.84 | 26.1% |
| wr1-h2h-13: brain11:warmRide=1 v brain11, s13, default | 400 | 175 | 196 | 11 | 13 | 5 | 91.3% | 0.3% | 1.3% | 7.3% | 0.3% | 17.73 | 27.2% |

**Checks:** all 64 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- tb0-h2h-9: first attack on turn 2.1 and last damage on turn 13.8 on average (turn-limit games: 2.1 and 13.1). Turn-limit games end with 54.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tb025-h2h-9: first attack on turn 2.1 and last damage on turn 13.8 on average (turn-limit games: 2.1 and 13.0). Turn-limit games end with 54.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- wr05-h2h-9: first attack on turn 2.1 and last damage on turn 13.9 on average (turn-limit games: 2.1 and 12.9). Turn-limit games end with 54.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- wr075-h2h-9: first attack on turn 2.1 and last damage on turn 13.8 on average (turn-limit games: 2.1 and 14.3). Turn-limit games end with 51.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- wr1-h2h-9: first attack on turn 2.1 and last damage on turn 13.6 on average (turn-limit games: 2.1 and 14.6). Turn-limit games end with 51.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tb0-h2h-13: first attack on turn 2.0 and last damage on turn 15.1 on average (turn-limit games: 2.0 and 15.7). Turn-limit games end with 68.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tb025-h2h-13: first attack on turn 2.0 and last damage on turn 15.2 on average (turn-limit games: 2.0 and 15.7). Turn-limit games end with 68.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- wr05-h2h-13: first attack on turn 2.0 and last damage on turn 15.5 on average (turn-limit games: 2.0 and 16.3). Turn-limit games end with 67.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- wr075-h2h-13: first attack on turn 2.0 and last damage on turn 15.4 on average (turn-limit games: 2.0 and 14.9). Turn-limit games end with 70.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- wr1-h2h-13: first attack on turn 2.0 and last damage on turn 15.2 on average (turn-limit games: 2.0 and 15.4). Turn-limit games end with 69.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- tb0-h2h-9: A (brain11:trampleBrace=0): join 183 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 65 (hit 0, fell 0). B (brain11): join 137 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 84 (hit 0, fell 0).
- tb025-h2h-9: A (brain11:trampleBrace=0.25): join 177 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 82 (hit 0, fell 0). B (brain11): join 146 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 84 (hit 0, fell 0).
- wr05-h2h-9: A (brain11:warmRide=0.5): join 160 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 85 (hit 1, fell 1). B (brain11): join 163 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 74 (hit 0, fell 0).
- wr075-h2h-9: A (brain11:warmRide=0.75): join 156 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 77 (hit 0, fell 0). B (brain11): join 166 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 76 (hit 1, fell 1).
- wr1-h2h-9: A (brain11:warmRide=1): join 153 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 97 (hit 0, fell 0). B (brain11): join 173 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 62 (hit 0, fell 0).
- tb0-h2h-13: A (brain11:trampleBrace=0): join 137 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 121 (hit 0, fell 0). B (brain11): join 135 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 119 (hit 0, fell 0).
- tb025-h2h-13: A (brain11:trampleBrace=0.25): join 139 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 133 (hit 0, fell 0). B (brain11): join 129 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 130 (hit 0, fell 0).
- wr05-h2h-13: A (brain11:warmRide=0.5): join 144 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 144 (hit 0, fell 0). B (brain11): join 130 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 155 (hit 0, fell 0).
- wr075-h2h-13: A (brain11:warmRide=0.75): join 139 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 154 (hit 0, fell 0). B (brain11): join 142 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 145 (hit 0, fell 0).
- wr1-h2h-13: A (brain11:warmRide=1): join 132 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 146 (hit 0, fell 0). B (brain11): join 141 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 145 (hit 0, fell 0).

**Likely or proven:** tb0-h2h-9: a real difference at this sample, 2.7 standard errors from even. tb025-h2h-9: a real difference at this sample, 2.5 standard errors from even. wr05-h2h-9: within noise (0.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). wr075-h2h-9: within noise (0.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). wr1-h2h-9: within noise (-0.3 standard errors; F23 asks for 2+ at 1,000+ games before ruling). tb0-h2h-13: within noise (-0.5 standard errors; F23 asks for 2+ at 1,000+ games before ruling). tb025-h2h-13: within noise (-0.1 standard errors; F23 asks for 2+ at 1,000+ games before ruling). wr05-h2h-13: within noise (-0.9 standard errors; F23 asks for 2+ at 1,000+ games before ruling). wr075-h2h-13: within noise (-0.7 standard errors; F23 asks for 2+ at 1,000+ games before ruling). wr1-h2h-13: within noise (-1.1 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed 55WE-PM94-6XZJ (tb0-h2h-9, game 395) [watch](https://productofdefiance.github.io/Flagfall/pr/129/?watch=55WE-PM94-6XZJ&v=v4.01.00%2B043&rules=v3.12&format=s9&n=brain11&s=brain11%3AtrampleBrace%3D0&mixn=default&mixs=default&first=S)
- longest game (50 turns, turn limit, fewer beings lost): seed U2LR-P9ZU-JALQ (tb025-h2h-13, game 280) [watch](https://productofdefiance.github.io/Flagfall/pr/129/?watch=U2LR-P9ZU-JALQ&v=v4.01.00%2B043&rules=v3.12&format=s13&n=brain11%3AtrampleBrace%3D0.25&s=brain11&mixn=default&mixs=default&first=N)
