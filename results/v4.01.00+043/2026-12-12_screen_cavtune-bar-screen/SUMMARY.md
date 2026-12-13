# cavtune-bar-screen

**Question:** Brief 043 Stage A 1 and 2 (F012-3, F012-7), the bar: cav.trampleBrace 0, 0.25 (Brain 11: 0.5) and cav.warmRide 0.5, 0.75, 1 (Brain 11: 0), each alone, against the untaught side (brain11:taught=0) on the bar's own deals (cavalry-bar, the first 400 of bar-9 and bar-13), v3.12, default lineups, 400 games (200 per side), with Brain 11 itself on the same deals. Pass as 012's bar: more than 2 standard errors above 50% of decisive games. Rider warm-ups lapsed per game (warmups, cavalry). A screen: gaps under about 4 points are noise (F23).

**Answer:** 12 matchups, 4800 games (per-matchup numbers in tables/outcomes.csv). A's share of games ranged from 43.9% (wr1-bar-9) to 56.0% (tb0-bar-9).

**Key table** (v4.01.00+043, 4800 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bar-9: brain11 v brain11:taught=0, s9, default | 400 | 182 | 171 | 27 | 20 | 0 | 84.0% | 0.8% | 3.5% | 11.8% | 0.8% | 16.48 | 43.3% |
| tb0-bar-9: brain11:trampleBrace=0 v brain11:taught=0, s9, default | 400 | 196 | 157 | 27 | 18 | 2 | 84.5% | 0.5% | 3.3% | 11.8% | 0.5% | 16.52 | 44.2% |
| tb025-bar-9: brain11:trampleBrace=0.25 v brain11:taught=0, s9, default | 400 | 180 | 171 | 28 | 19 | 2 | 84.3% | 0.3% | 3.3% | 12.3% | 0.3% | 16.57 | 44.2% |
| wr05-bar-9: brain11:warmRide=0.5 v brain11:taught=0, s9, default | 400 | 178 | 176 | 28 | 18 | 0 | 83.5% | 0.5% | 4.5% | 11.5% | 0.5% | 16.43 | 43.2% |
| wr075-bar-9: brain11:warmRide=0.75 v brain11:taught=0, s9, default | 400 | 171 | 179 | 24 | 24 | 2 | 84.5% | 0.0% | 3.0% | 12.5% | 0.3% | 16.64 | 40.9% |
| wr1-bar-9: brain11:warmRide=1 v brain11:taught=0, s9, default | 400 | 154 | 203 | 21 | 21 | 1 | 86.3% | 0.0% | 3.0% | 10.8% | 0.0% | 16.08 | 45.9% |
| bar-13: brain11 v brain11:taught=0, s13, default | 400 | 192 | 184 | 9 | 12 | 3 | 91.8% | 0.3% | 2.0% | 6.0% | 0.5% | 17 | 27.7% |
| tb0-bar-13: brain11:trampleBrace=0 v brain11:taught=0, s13, default | 400 | 189 | 193 | 3 | 9 | 6 | 93.0% | 0.5% | 2.0% | 4.5% | 0.5% | 16.58 | 24.3% |
| tb025-bar-13: brain11:trampleBrace=0.25 v brain11:taught=0, s13, default | 400 | 189 | 188 | 7 | 13 | 3 | 91.8% | 0.5% | 2.0% | 5.8% | 0.5% | 16.71 | 23.1% |
| wr05-bar-13: brain11:warmRide=0.5 v brain11:taught=0, s13, default | 400 | 193 | 184 | 7 | 13 | 3 | 91.8% | 0.5% | 2.0% | 5.8% | 0.8% | 16.94 | 28.6% |
| wr075-bar-13: brain11:warmRide=0.75 v brain11:taught=0, s13, default | 400 | 199 | 178 | 7 | 14 | 2 | 92.0% | 1.0% | 1.3% | 5.8% | 1.0% | 17.07 | 26.8% |
| wr1-bar-13: brain11:warmRide=1 v brain11:taught=0, s13, default | 400 | 184 | 191 | 11 | 13 | 1 | 92.5% | 0.3% | 1.0% | 6.3% | 0.5% | 17.32 | 28.5% |

**Checks:** all 64 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- bar-9: first attack on turn 2.1 and last damage on turn 13.5 on average (turn-limit games: 2.1 and 14.9). Turn-limit games end with 50.6 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tb0-bar-9: first attack on turn 2.1 and last damage on turn 13.5 on average (turn-limit games: 2.1 and 14.2). Turn-limit games end with 52.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tb025-bar-9: first attack on turn 2.1 and last damage on turn 13.4 on average (turn-limit games: 2.0 and 13.8). Turn-limit games end with 52.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- wr05-bar-9: first attack on turn 2.1 and last damage on turn 13.6 on average (turn-limit games: 2.1 and 15.1). Turn-limit games end with 50.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- wr075-bar-9: first attack on turn 2.1 and last damage on turn 13.4 on average (turn-limit games: 2.1 and 14.4). Turn-limit games end with 51.6 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- wr1-bar-9: first attack on turn 2.1 and last damage on turn 13.3 on average (turn-limit games: 2.0 and 14.0). Turn-limit games end with 52.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bar-13: first attack on turn 2.0 and last damage on turn 15.0 on average (turn-limit games: 2.0 and 16.7). Turn-limit games end with 67.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tb0-bar-13: first attack on turn 2.0 and last damage on turn 15.1 on average (turn-limit games: 2.0 and 16.1). Turn-limit games end with 68.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tb025-bar-13: first attack on turn 2.0 and last damage on turn 14.8 on average (turn-limit games: 2.0 and 16.1). Turn-limit games end with 68.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- wr05-bar-13: first attack on turn 2.0 and last damage on turn 14.9 on average (turn-limit games: 2.0 and 15.2). Turn-limit games end with 70.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- wr075-bar-13: first attack on turn 2.0 and last damage on turn 15.0 on average (turn-limit games: 2.0 and 14.2). Turn-limit games end with 72.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- wr1-bar-13: first attack on turn 2.0 and last damage on turn 15.2 on average (turn-limit games: 2.0 and 15.6). Turn-limit games end with 69.2 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- bar-9: A (brain11): join 171 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 61 (hit 1, fell 1). B (brain11:taught=0): join 147 (hit 0, fell 0), threatened 4 (hit 1, fell 1), free 64 (hit 1, fell 1).
- tb0-bar-9: A (brain11:trampleBrace=0): join 175 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 60 (hit 0, fell 0). B (brain11:taught=0): join 138 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 83 (hit 2, fell 2).
- tb025-bar-9: A (brain11:trampleBrace=0.25): join 164 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 62 (hit 0, fell 0). B (brain11:taught=0): join 147 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 82 (hit 1, fell 1).
- wr05-bar-9: A (brain11:warmRide=0.5): join 168 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 61 (hit 1, fell 1). B (brain11:taught=0): join 150 (hit 0, fell 0), threatened 4 (hit 1, fell 1), free 63 (hit 0, fell 0).
- wr075-bar-9: A (brain11:warmRide=0.75): join 166 (hit 0, fell 0), threatened 3 (hit 1, fell 0), free 57 (hit 0, fell 0). B (brain11:taught=0): join 151 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 65 (hit 0, fell 0).
- wr1-bar-9: A (brain11:warmRide=1): join 146 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 62 (hit 0, fell 0). B (brain11:taught=0): join 170 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 60 (hit 0, fell 0).
- bar-13: A (brain11): join 127 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 112 (hit 1, fell 0). B (brain11:taught=0): join 137 (hit 0, fell 0), threatened 3 (hit 1, fell 1), free 149 (hit 0, fell 0).
- tb0-bar-13: A (brain11:trampleBrace=0): join 126 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 117 (hit 0, fell 0). B (brain11:taught=0): join 130 (hit 0, fell 0), threatened 3 (hit 1, fell 1), free 159 (hit 1, fell 1).
- tb025-bar-13: A (brain11:trampleBrace=0.25): join 123 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 129 (hit 0, fell 0). B (brain11:taught=0): join 129 (hit 0, fell 0), threatened 3 (hit 1, fell 1), free 148 (hit 1, fell 1).
- wr05-bar-13: A (brain11:warmRide=0.5): join 125 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 101 (hit 1, fell 0). B (brain11:taught=0): join 136 (hit 0, fell 0), threatened 4 (hit 1, fell 1), free 145 (hit 1, fell 1).
- wr075-bar-13: A (brain11:warmRide=0.75): join 139 (hit 0, fell 0), threatened 2 (hit 1, fell 1), free 105 (hit 1, fell 1). B (brain11:taught=0): join 125 (hit 0, fell 0), threatened 4 (hit 1, fell 1), free 154 (hit 1, fell 1).
- wr1-bar-13: A (brain11:warmRide=1): join 136 (hit 0, fell 0), threatened 4 (hit 1, fell 0), free 122 (hit 1, fell 1). B (brain11:taught=0): join 140 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 124 (hit 0, fell 0).

**Likely or proven:** bar-9: within noise (0.9 standard errors; F23 asks for 2+ at 1,000+ games before ruling). tb0-bar-9: a real difference at this sample, 2.4 standard errors from even. tb025-bar-9: within noise (0.9 standard errors; F23 asks for 2+ at 1,000+ games before ruling). wr05-bar-9: within noise (0.6 standard errors; F23 asks for 2+ at 1,000+ games before ruling). wr075-bar-9: within noise (-0.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). wr1-bar-9: a real difference at this sample, -2.5 standard errors from even. bar-13: within noise (0.2 standard errors; F23 asks for 2+ at 1,000+ games before ruling). tb0-bar-13: within noise (-0.5 standard errors; F23 asks for 2+ at 1,000+ games before ruling). tb025-bar-13: within noise (-0.2 standard errors; F23 asks for 2+ at 1,000+ games before ruling). wr05-bar-13: within noise (0.2 standard errors; F23 asks for 2+ at 1,000+ games before ruling). wr075-bar-13: within noise (0.7 standard errors; F23 asks for 2+ at 1,000+ games before ruling). wr1-bar-13: within noise (-0.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed RB97-HJ3E-8ZEG (bar-9, game 281) [watch](https://productofdefiance.github.io/Flagfall/pr/129/?watch=RB97-HJ3E-8ZEG&v=v4.01.00%2B043&rules=v3.12&format=s9&n=brain11&s=brain11%3Ataught%3D0&mixn=default&mixs=default&first=S)
- longest game (50 turns, turn limit, fewer beings lost): seed G3RM-MY6G-KCMM (bar-13, game 320) [watch](https://productofdefiance.github.io/Flagfall/pr/129/?watch=G3RM-MY6G-KCMM&v=v4.01.00%2B043&rules=v3.12&format=s13&n=brain11&s=brain11%3Ataught%3D0&mixn=default&mixs=default&first=N)
