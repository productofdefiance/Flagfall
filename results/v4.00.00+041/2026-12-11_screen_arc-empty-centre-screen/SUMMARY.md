# arc-empty-centre-screen

**Question:** Brief 041 (v3.12, Arc Hit on an empty centre or a friend's hex): does Brain 11 fire hex centres in real play, and how often? 1: Brain 11 mirrors on v3.11 and v3.12, 400 games per format (200 per side) at 5v5, 7v7, 9v9 and 13v13 with the default lineups, the same seeds on both rule sets (baseline table, Arc Hit counts by centre, thinking time). 2: with and without, v3.12, Brain 11 against itself with model.arcEmpty 0, on the same seeds. A screen: no pass mark; gaps under about 4 points are noise (F23).

**Answer:** 12 matchups, 4800 games (per-matchup numbers in tables/outcomes.csv). A's share of games ranged from 46.1% (off-5) to 51.6% (off-13). Mirrors ended on the turn limit in 17.9% of games.

**Key table** (v4.00.00+041, 4800 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| v311-5: brain11 v brain11, blitz5, default | 400 | 137 | 139 | 45 | 73 | 6 | 67.3% | 0.0% | 1.8% | 31.0% | 0.3% | 15.32 | 37.3% |
| v312-5: brain11 v brain11, blitz5, default | 400 | 131 | 122 | 51 | 89 | 7 | 61.3% | 0.0% | 2.0% | 36.8% | 0.3% | 16.29 | 39.9% |
| off-5: brain11 v brain11:arcEmpty=0, blitz5, default | 400 | 138 | 122 | 43 | 90 | 7 | 63.0% | 0.0% | 2.0% | 35.0% | 0.0% | 16.02 | 40.4% |
| v311-7: brain11 v brain11, std7, default | 400 | 157 | 168 | 37 | 33 | 5 | 77.5% | 1.0% | 2.8% | 18.8% | 1.0% | 17.56 | 48.6% |
| v312-7: brain11 v brain11, std7, default | 400 | 161 | 158 | 37 | 39 | 5 | 76.8% | 0.3% | 2.8% | 20.3% | 0.3% | 17.74 | 50.5% |
| off-7: brain11 v brain11:arcEmpty=0, std7, default | 400 | 160 | 160 | 36 | 38 | 6 | 77.0% | 0.3% | 2.8% | 20.0% | 0.3% | 17.75 | 49.4% |
| v311-9: brain11 v brain11, s9, default | 400 | 170 | 190 | 15 | 24 | 1 | 87.5% | 0.3% | 2.3% | 10.0% | 0.3% | 16.37 | 46.7% |
| v312-9: brain11 v brain11, s9, default | 400 | 170 | 190 | 15 | 24 | 1 | 87.5% | 0.3% | 2.3% | 10.0% | 0.3% | 16.38 | 46.7% |
| off-9: brain11 v brain11:arcEmpty=0, s9, default | 400 | 170 | 190 | 15 | 24 | 1 | 87.5% | 0.3% | 2.3% | 10.0% | 0.3% | 16.38 | 46.7% |
| v311-13: brain11 v brain11, s13, default | 400 | 187 | 179 | 12 | 18 | 4 | 91.0% | 0.0% | 0.5% | 8.5% | 0.0% | 17.82 | 27.9% |
| v312-13: brain11 v brain11, s13, default | 400 | 185 | 182 | 14 | 15 | 4 | 90.3% | 0.3% | 1.3% | 8.3% | 0.3% | 17.87 | 29.4% |
| off-13: brain11 v brain11:arcEmpty=0, s13, default | 400 | 193 | 178 | 12 | 14 | 3 | 92.5% | 0.0% | 0.3% | 7.3% | 0.0% | 17.49 | 29.6% |

**Checks:** FAILED: test_brain11.js (10) (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- v311-5: first attack on turn 1.3 and last damage on turn 10.1 on average (turn-limit games: 1.2 and 8.1). Turn-limit games end with 34.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v312-5: first attack on turn 1.3 and last damage on turn 10.0 on average (turn-limit games: 1.2 and 7.8). Turn-limit games end with 34.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- off-5: first attack on turn 1.3 and last damage on turn 10.0 on average (turn-limit games: 1.2 and 7.8). Turn-limit games end with 34.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v311-7: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.3 and 11.9). Turn-limit games end with 46.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v312-7: first attack on turn 2.2 and last damage on turn 13.1 on average (turn-limit games: 2.3 and 12.2). Turn-limit games end with 46.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- off-7: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.3 and 12.1). Turn-limit games end with 46.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v311-9: first attack on turn 2.1 and last damage on turn 13.8 on average (turn-limit games: 2.1 and 14.2). Turn-limit games end with 52.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v312-9: first attack on turn 2.1 and last damage on turn 13.8 on average (turn-limit games: 2.1 and 14.2). Turn-limit games end with 52.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- off-9: first attack on turn 2.1 and last damage on turn 13.8 on average (turn-limit games: 2.1 and 14.2). Turn-limit games end with 52.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v311-13: first attack on turn 2.0 and last damage on turn 14.9 on average (turn-limit games: 2.1 and 15.1). Turn-limit games end with 70.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v312-13: first attack on turn 2.0 and last damage on turn 15.0 on average (turn-limit games: 2.0 and 15.0). Turn-limit games end with 70.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- off-13: first attack on turn 2.0 and last damage on turn 14.9 on average (turn-limit games: 2.0 and 15.0). Turn-limit games end with 70.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- v311-5: A (brain11): join 167 (hit 0, fell 0), threatened 11 (hit 1, fell 0), free 162 (hit 0, fell 0). B (brain11): join 168 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 158 (hit 0, fell 0).
- v312-5: A (brain11): join 190 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 166 (hit 1, fell 0). B (brain11): join 178 (hit 0, fell 0), threatened 14 (hit 0, fell 0), free 154 (hit 0, fell 0).
- off-5: A (brain11): join 168 (hit 0, fell 0), threatened 12 (hit 0, fell 0), free 160 (hit 0, fell 0). B (brain11:arcEmpty=0): join 183 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 155 (hit 0, fell 0).
- v311-7: A (brain11): join 220 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 120 (hit 3, fell 3). B (brain11): join 180 (hit 0, fell 0), threatened 5 (hit 1, fell 1), free 130 (hit 0, fell 0).
- v312-7: A (brain11): join 224 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 110 (hit 1, fell 1). B (brain11): join 171 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 124 (hit 0, fell 0).
- off-7: A (brain11): join 238 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 107 (hit 1, fell 1). B (brain11:arcEmpty=0): join 168 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 129 (hit 0, fell 0).
- v311-9: A (brain11): join 149 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 81 (hit 1, fell 1). B (brain11): join 163 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 71 (hit 0, fell 0).
- v312-9: A (brain11): join 149 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 82 (hit 1, fell 1). B (brain11): join 163 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 71 (hit 0, fell 0).
- off-9: A (brain11): join 149 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 82 (hit 1, fell 1). B (brain11:arcEmpty=0): join 163 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 71 (hit 0, fell 0).
- v311-13: A (brain11): join 134 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 121 (hit 0, fell 0). B (brain11): join 120 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 130 (hit 0, fell 0).
- v312-13: A (brain11): join 140 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 115 (hit 1, fell 1). B (brain11): join 109 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 147 (hit 0, fell 0).
- off-13: A (brain11): join 138 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 114 (hit 0, fell 0). B (brain11:arcEmpty=0): join 110 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 138 (hit 0, fell 0).

**Likely or proven:** v311-5: a mirror, so the A/B split is a check on noise (-1.5 standard errors from even). v312-5: a mirror, so the A/B split is a check on noise (-1.5 standard errors from even). off-5: within noise (-1.6 standard errors; F23 asks for 2+ at 1,000+ games before ruling). v311-7: a mirror, so the A/B split is a check on noise (-0.3 standard errors from even). v312-7: a mirror, so the A/B split is a check on noise (+0.0 standard errors from even). off-7: within noise (-0.1 standard errors; F23 asks for 2+ at 1,000+ games before ruling). v311-9: a mirror, so the A/B split is a check on noise (-1.5 standard errors from even). v312-9: a mirror, so the A/B split is a check on noise (-1.5 standard errors from even). off-9: within noise (-1.5 standard errors; F23 asks for 2+ at 1,000+ games before ruling). v311-13: a mirror, so the A/B split is a check on noise (+0.1 standard errors from even). v312-13: a mirror, so the A/B split is a check on noise (+0.1 standard errors from even). off-13: within noise (0.6 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed 3KHH-D9AH-34WA (v311-5, game 53) [watch](https://productofdefiance.github.io/Flagfall/pr/120/?watch=3KHH-D9AH-34WA&v=v4.00.00%2B041&rules=v3.11&format=blitz5&n=brain11&s=brain11&mixn=default&mixs=default&first=S)
- longest game (50 turns, turn limit, fewer beings lost): seed 5LFS-5F4J-6Z5Z (v311-13, game 360) [watch](https://productofdefiance.github.io/Flagfall/pr/120/?watch=5LFS-5F4J-6Z5Z&v=v4.00.00%2B041&rules=v3.11&format=s13&n=brain11&s=brain11&mixn=default&mixs=default&first=N)
