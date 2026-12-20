# weave-h2h-screen

**Question:** Brief 060 Stage A, head to head on v3.15: Brain 17 (Brain 16 plus cav.weaveTaps 1) against Brain 16 (its base, the default) at 9v9 and 13v13 default lineups, 400 games a line (200 per side) on the same deals for every line; the screen of cav.breakGuess at 1.5 (down), 2 (the base), 2.5 and 3. cav.weaveTaps 0 is Brain 16 game for game (test_v315.js, test_brain17.js), so it needs no line.

**Answer:** 8 matchups, 3200 games (per-matchup numbers in tables/outcomes.csv). A's share of games ranged from 47.5% (bg3-h2h-13) to 59.4% (bg25-h2h-9).

**Key table** (v4.09.00+060, 3200 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| base-h2h-9: brain17 v brain16, s9, default | 400 | 206 | 168 | 11 | 11 | 4 | 90.5% | 0.3% | 2.8% | 6.5% | 0.3% | 16.64 | 48.1% |
| bg15-h2h-9: brain17:breakGuess=1.5 v brain16, s9, default | 400 | 200 | 176 | 12 | 8 | 4 | 91.5% | 0.3% | 2.3% | 6.0% | 0.3% | 17.08 | 42.3% |
| bg25-h2h-9: brain17:breakGuess=2.5 v brain16, s9, default | 400 | 223 | 147 | 12 | 13 | 5 | 89.0% | 0.0% | 3.5% | 7.5% | 0.0% | 17.46 | 45.7% |
| bg3-h2h-9: brain17:breakGuess=3 v brain16, s9, default | 400 | 199 | 168 | 11 | 16 | 6 | 88.8% | 0.5% | 2.5% | 8.3% | 0.5% | 18.39 | 49.0% |
| base-h2h-13: brain17 v brain16, s13, default | 400 | 211 | 176 | 2 | 9 | 2 | 94.8% | 0.5% | 1.5% | 3.3% | 0.5% | 17.29 | 41.6% |
| bg15-h2h-13: brain17:breakGuess=1.5 v brain16, s13, default | 400 | 201 | 187 | 3 | 9 | 0 | 95.5% | 0.3% | 1.3% | 3.0% | 0.3% | 16.72 | 46.7% |
| bg25-h2h-13: brain17:breakGuess=2.5 v brain16, s13, default | 400 | 201 | 186 | 7 | 5 | 1 | 94.5% | 0.3% | 2.0% | 3.3% | 0.3% | 16.71 | 43.4% |
| bg3-h2h-13: brain17:breakGuess=3 v brain16, s13, default | 400 | 185 | 199 | 3 | 9 | 4 | 95.8% | 0.0% | 0.3% | 4.0% | 0.0% | 16.95 | 37.8% |

**Checks:** all 90 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- base-h2h-9: first attack on turn 2.4 and last damage on turn 15.2 on average (turn-limit games: 2.5 and 17.7). Turn-limit games end with 45.0 side-turns without an attack or pull on average. 88.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg15-h2h-9: first attack on turn 2.5 and last damage on turn 15.7 on average (turn-limit games: 2.7 and 16.2). Turn-limit games end with 48.1 side-turns without an attack or pull on average. 95.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg25-h2h-9: first attack on turn 2.3 and last damage on turn 16.0 on average (turn-limit games: 2.5 and 20.7). Turn-limit games end with 39.1 side-turns without an attack or pull on average. 83.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg3-h2h-9: first attack on turn 2.3 and last damage on turn 16.8 on average (turn-limit games: 2.4 and 20.8). Turn-limit games end with 38.9 side-turns without an attack or pull on average. 75.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- base-h2h-13: first attack on turn 2.3 and last damage on turn 16.9 on average (turn-limit games: 2.4 and 39.3). Turn-limit games end with 21.8 side-turns without an attack or pull on average. 61.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg15-h2h-13: first attack on turn 2.4 and last damage on turn 16.5 on average (turn-limit games: 2.5 and 41.3). Turn-limit games end with 17.5 side-turns without an attack or pull on average. 50.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg25-h2h-13: first attack on turn 2.3 and last damage on turn 16.5 on average (turn-limit games: 2.1 and 42.1). Turn-limit games end with 16.4 side-turns without an attack or pull on average. 38.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg3-h2h-13: first attack on turn 2.4 and last damage on turn 16.4 on average (turn-limit games: 2.3 and 36.3). Turn-limit games end with 28.2 side-turns without an attack or pull on average. 68.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- base-h2h-9: A (brain17): join 170 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 50 (hit 0, fell 0). B (brain16): join 137 (hit 0, fell 0), threatened 4 (hit 1, fell 1), free 72 (hit 0, fell 0).
- bg15-h2h-9: A (brain17:breakGuess=1.5): join 167 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 55 (hit 0, fell 0). B (brain16): join 149 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 54 (hit 1, fell 1).
- bg25-h2h-9: A (brain17:breakGuess=2.5): join 185 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 58 (hit 0, fell 0). B (brain16): join 122 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 69 (hit 0, fell 0).
- bg3-h2h-9: A (brain17:breakGuess=3): join 151 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 65 (hit 1, fell 1). B (brain16): join 146 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 65 (hit 1, fell 1).
- base-h2h-13: A (brain17): join 151 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 112 (hit 1, fell 1). B (brain16): join 130 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 129 (hit 1, fell 1).
- bg15-h2h-13: A (brain17:breakGuess=1.5): join 138 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 121 (hit 1, fell 1). B (brain16): join 127 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 108 (hit 0, fell 0).
- bg25-h2h-13: A (brain17:breakGuess=2.5): join 138 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 116 (hit 0, fell 0). B (brain16): join 135 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 119 (hit 1, fell 1).
- bg3-h2h-13: A (brain17:breakGuess=3): join 131 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 109 (hit 0, fell 0). B (brain16): join 148 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 99 (hit 0, fell 0).

**Likely or proven:** base-h2h-9: within noise (1.9 standard errors; F23 asks for 2+ at 1,000+ games before ruling). bg15-h2h-9: within noise (1.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). bg25-h2h-9: a real difference at this sample, 3.8 standard errors from even. bg3-h2h-9: within noise (1.3 standard errors; F23 asks for 2+ at 1,000+ games before ruling). base-h2h-13: within noise (1.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). bg15-h2h-13: within noise (0.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). bg25-h2h-13: within noise (0.8 standard errors; F23 asks for 2+ at 1,000+ games before ruling). bg3-h2h-13: within noise (-1.0 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed TMTZ-B46E-U86N (bg25-h2h-9, game 373) [watch](https://productofdefiance.github.io/Flagfall/pr/186/?watch=TMTZ-B46E-U86N&v=v4.09.00%2B060&rules=v3.15&format=s9&n=brain17%3AbreakGuess%3D2.5&s=brain16&mixn=default&mixs=default&first=S)
- longest game (50 turns, TKO): seed SGUD-UZMY-B3L2 (base-h2h-13, game 0) [watch](https://productofdefiance.github.io/Flagfall/pr/186/?watch=SGUD-UZMY-B3L2&v=v4.09.00%2B060&rules=v3.15&format=s13&n=brain17&s=brain16&mixn=default&mixs=default&first=N)
