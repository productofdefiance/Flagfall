# weave-bar-screen

**Question:** Brief 060 Stage A, the bar on v3.15: each brain against itself untaught (taught=0, riders played like foot) on the bar's own deals, 9v9 and 13v13 default lineups, 400 games a line (200 per side): Brain 16, Brain 17, and Brain 17 with cav.breakGuess 1.5, 2.5 and 3. The rule for the default needs Brain 17 better than Brain 16 on the 9v9 or 13v13 bar by more than 4 points.

**Answer:** 10 matchups, 4000 games (per-matchup numbers in tables/outcomes.csv). A's share of games ranged from 60.1% (bg25-bar-13) to 73.5% (bg25-bar-9).

**Key table** (v4.09.00+060, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| b16-bar-9: brain16 v brain16:taught=0, s9, default | 400 | 247 | 128 | 8 | 13 | 4 | 90.5% | 0.3% | 3.0% | 6.3% | 0.3% | 16.16 | 41.9% |
| base-bar-9: brain17 v brain17:taught=0, s9, default | 400 | 284 | 92 | 8 | 14 | 2 | 92.0% | 0.0% | 2.0% | 6.0% | 0.0% | 15.56 | 40.4% |
| bg15-bar-9: brain17:breakGuess=1.5 v brain17:taught=0, s9, default | 400 | 257 | 110 | 13 | 17 | 3 | 89.5% | 0.0% | 2.3% | 8.3% | 0.0% | 16.2 | 44.7% |
| bg25-bar-9: brain17:breakGuess=2.5 v brain17:taught=0, s9, default | 400 | 280 | 95 | 13 | 10 | 2 | 91.3% | 0.3% | 2.3% | 6.3% | 0.3% | 15.5 | 35.5% |
| bg3-bar-9: brain17:breakGuess=3 v brain17:taught=0, s9, default | 400 | 268 | 104 | 15 | 12 | 1 | 91.5% | 0.0% | 1.5% | 7.0% | 0.0% | 15.41 | 43.0% |
| b16-bar-13: brain16 v brain16:taught=0, s13, default | 400 | 257 | 132 | 5 | 5 | 1 | 94.8% | 0.3% | 2.3% | 2.8% | 0.3% | 16.82 | 30.9% |
| base-bar-13: brain17 v brain17:taught=0, s13, default | 400 | 251 | 130 | 9 | 9 | 1 | 91.5% | 0.3% | 3.5% | 4.8% | 0.3% | 17.24 | 33.6% |
| bg15-bar-13: brain17:breakGuess=1.5 v brain17:taught=0, s13, default | 400 | 244 | 141 | 4 | 9 | 2 | 92.3% | 0.3% | 3.8% | 3.8% | 0.5% | 17.28 | 30.1% |
| bg25-bar-13: brain17:breakGuess=2.5 v brain17:taught=0, s13, default | 400 | 233 | 151 | 6 | 7 | 3 | 93.3% | 0.0% | 2.8% | 4.0% | 0.0% | 17.17 | 31.5% |
| bg3-bar-13: brain17:breakGuess=3 v brain17:taught=0, s13, default | 400 | 251 | 136 | 4 | 7 | 2 | 94.5% | 0.0% | 2.3% | 3.3% | 0.0% | 16.86 | 33.9% |

**Checks:** all 90 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- b16-bar-9: first attack on turn 2.2 and last damage on turn 14.8 on average (turn-limit games: 2.2 and 18.0). Turn-limit games end with 44.4 side-turns without an attack or pull on average. 92.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- base-bar-9: first attack on turn 2.2 and last damage on turn 14.1 on average (turn-limit games: 2.2 and 16.4). Turn-limit games end with 47.8 side-turns without an attack or pull on average. 95.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg15-bar-9: first attack on turn 2.2 and last damage on turn 14.3 on average (turn-limit games: 2.2 and 16.4). Turn-limit games end with 47.7 side-turns without an attack or pull on average. 93.9% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg25-bar-9: first attack on turn 2.1 and last damage on turn 14.0 on average (turn-limit games: 2.0 and 15.8). Turn-limit games end with 49.0 side-turns without an attack or pull on average. 92.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg3-bar-9: first attack on turn 2.2 and last damage on turn 13.8 on average (turn-limit games: 2.3 and 17.3). Turn-limit games end with 46.0 side-turns without an attack or pull on average. 89.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- b16-bar-13: first attack on turn 2.0 and last damage on turn 16.4 on average (turn-limit games: 2.1 and 33.2). Turn-limit games end with 34.0 side-turns without an attack or pull on average. 63.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- base-bar-13: first attack on turn 2.0 and last damage on turn 16.3 on average (turn-limit games: 2.1 and 30.7). Turn-limit games end with 39.2 side-turns without an attack or pull on average. 63.2% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg15-bar-13: first attack on turn 2.0 and last damage on turn 16.8 on average (turn-limit games: 2.1 and 36.2). Turn-limit games end with 28.1 side-turns without an attack or pull on average. 46.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg25-bar-13: first attack on turn 2.0 and last damage on turn 16.5 on average (turn-limit games: 2.0 and 32.9). Turn-limit games end with 34.8 side-turns without an attack or pull on average. 62.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg3-bar-13: first attack on turn 2.1 and last damage on turn 16.3 on average (turn-limit games: 2.0 and 34.2). Turn-limit games end with 32.3 side-turns without an attack or pull on average. 69.2% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- b16-bar-9: A (brain16): join 224 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 55 (hit 1, fell 1). B (brain16:taught=0): join 92 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 76 (hit 0, fell 0).
- base-bar-9: A (brain17): join 258 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 54 (hit 0, fell 0). B (brain17:taught=0): join 74 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 82 (hit 0, fell 0).
- bg15-bar-9: A (brain17:breakGuess=1.5): join 230 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 58 (hit 0, fell 0). B (brain17:taught=0): join 90 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 56 (hit 0, fell 0).
- bg25-bar-9: A (brain17:breakGuess=2.5): join 257 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 57 (hit 1, fell 1). B (brain17:taught=0): join 64 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 69 (hit 0, fell 0).
- bg3-bar-9: A (brain17:breakGuess=3): join 244 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 61 (hit 0, fell 0). B (brain17:taught=0): join 87 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 50 (hit 0, fell 0).
- b16-bar-13: A (brain16): join 202 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 107 (hit 1, fell 1). B (brain16:taught=0): join 96 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 132 (hit 0, fell 0).
- base-bar-13: A (brain17): join 202 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 121 (hit 1, fell 1). B (brain17:taught=0): join 90 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 122 (hit 0, fell 0).
- bg15-bar-13: A (brain17:breakGuess=1.5): join 170 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 133 (hit 2, fell 1). B (brain17:taught=0): join 99 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 121 (hit 0, fell 0).
- bg25-bar-13: A (brain17:breakGuess=2.5): join 176 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 133 (hit 0, fell 0). B (brain17:taught=0): join 96 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 152 (hit 0, fell 0).
- bg3-bar-13: A (brain17:breakGuess=3): join 187 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 112 (hit 0, fell 0). B (brain17:taught=0): join 93 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 144 (hit 0, fell 0).

**Likely or proven:** b16-bar-9: a real difference at this sample, 5.7 standard errors from even. base-bar-9: a real difference at this sample, 9.3 standard errors from even. bg15-bar-9: a real difference at this sample, 7.1 standard errors from even. bg25-bar-9: a real difference at this sample, 9.4 standard errors from even. bg3-bar-9: a real difference at this sample, 8.3 standard errors from even. b16-bar-13: a real difference at this sample, 6.3 standard errors from even. base-bar-13: a real difference at this sample, 6.0 standard errors from even. bg15-bar-13: a real difference at this sample, 4.9 standard errors from even. bg25-bar-13: a real difference at this sample, 4.0 standard errors from even. bg3-bar-13: a real difference at this sample, 5.6 standard errors from even. Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed 6F6S-NN6S-CQKZ (base-bar-9, game 82) [watch](https://productofdefiance.github.io/Flagfall/pr/186/?watch=6F6S-NN6S-CQKZ&v=v4.09.00%2B060&rules=v3.15&format=s9&n=brain17%3Ataught%3D0&s=brain17&mixn=default&mixs=default&first=N)
- longest game (50 turns, turn limit, more pull damage): seed K7K5-XTLP-3LL2 (b16-bar-13, game 180) [watch](https://productofdefiance.github.io/Flagfall/pr/186/?watch=K7K5-XTLP-3LL2&v=v4.09.00%2B060&rules=v3.15&format=s13&n=brain16&s=brain16%3Ataught%3D0&mixn=default&mixs=default&first=N)
