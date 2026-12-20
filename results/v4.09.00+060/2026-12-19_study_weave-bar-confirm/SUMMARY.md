# weave-bar-confirm

**Question:** Brief 060 Stage B, the bar on v3.15 (1,000 games a line, fresh deals): each brain against itself untaught (taught=0) at 9v9 and 13v13 default lineups: Brain 16, Brain 17, and Brain 17 with cav.breakGuess 2.5. The rule for the default needs Brain 17 better than Brain 16 on the 9v9 or 13v13 bar by more than 4 points (Stage A: +9.0 at 9v9, -0.5 at 13v13, 400 a line).

**Answer:** b16-bar-9: brain16 took 66.1% of games against brain16:taught=0 (decisive 623–293, tiebreak 31–39, draws 14); b16-bar-13: brain16 took 63.7% of games against brain16:taught=0 (decisive 615–342, tiebreak 18–16, draws 9); base-bar-9: brain17 took 71.6% of games against brain17:taught=0 (decisive 669–248, tiebreak 42–31, draws 10); base-bar-13: brain17 took 64.8% of games against brain17:taught=0 (decisive 629–329, tiebreak 16–21, draws 5); bg25-bar-9: brain17:breakGuess=2.5 took 74.9% of games against brain17:taught=0 (decisive 707–224, tiebreak 38–24, draws 7); bg25-bar-13: brain17:breakGuess=2.5 took 66.0% of games against brain17:taught=0 (decisive 635–313, tiebreak 19–20, draws 13).

**Key table** (v4.09.00+060, 6000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| b16-bar-9: brain16 v brain16:taught=0, s9, default | 1000 | 623 | 293 | 31 | 39 | 14 | 88.9% | 0.0% | 2.7% | 8.4% | 0.1% | 16.16 | 44.3% |
| b16-bar-13: brain16 v brain16:taught=0, s13, default | 1000 | 615 | 342 | 18 | 16 | 9 | 94.6% | 0.1% | 1.0% | 4.3% | 0.1% | 16.74 | 31.7% |
| base-bar-9: brain17 v brain17:taught=0, s9, default | 1000 | 669 | 248 | 42 | 31 | 10 | 88.9% | 0.1% | 2.7% | 8.3% | 0.2% | 15.96 | 42.8% |
| base-bar-13: brain17 v brain17:taught=0, s13, default | 1000 | 629 | 329 | 16 | 21 | 5 | 94.2% | 0.3% | 1.3% | 4.2% | 0.3% | 16.79 | 33.7% |
| bg25-bar-9: brain17:breakGuess=2.5 v brain17:taught=0, s9, default | 1000 | 707 | 224 | 38 | 24 | 7 | 90.2% | 0.2% | 2.7% | 6.9% | 0.2% | 15.6 | 42.6% |
| bg25-bar-13: brain17:breakGuess=2.5 v brain17:taught=0, s13, default | 1000 | 635 | 313 | 19 | 20 | 13 | 93.7% | 0.3% | 0.8% | 5.2% | 0.3% | 17.55 | 34.9% |

**Stalls** (`tables/stall.csv`):
- b16-bar-9: first attack on turn 2.2 and last damage on turn 14.3 on average (turn-limit games: 2.3 and 17.6). Turn-limit games end with 45.2 side-turns without an attack or pull on average. 86.9% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- b16-bar-13: first attack on turn 2.1 and last damage on turn 16.0 on average (turn-limit games: 2.0 and 32.2). Turn-limit games end with 35.9 side-turns without an attack or pull on average. 65.1% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- base-bar-9: first attack on turn 2.2 and last damage on turn 14.2 on average (turn-limit games: 2.2 and 18.3). Turn-limit games end with 43.9 side-turns without an attack or pull on average. 84.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- base-bar-13: first attack on turn 2.1 and last damage on turn 16.2 on average (turn-limit games: 2.0 and 36.6). Turn-limit games end with 27.2 side-turns without an attack or pull on average. 57.1% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg25-bar-9: first attack on turn 2.1 and last damage on turn 14.0 on average (turn-limit games: 2.1 and 16.4). Turn-limit games end with 47.7 side-turns without an attack or pull on average. 88.4% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg25-bar-13: first attack on turn 2.1 and last damage on turn 16.6 on average (turn-limit games: 2.0 and 32.0). Turn-limit games end with 36.3 side-turns without an attack or pull on average. 67.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- b16-bar-9: A (brain16): join 571 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 131 (hit 1, fell 0). B (brain16:taught=0): join 238 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 169 (hit 0, fell 0).
- b16-bar-13: A (brain16): join 456 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 304 (hit 0, fell 0). B (brain16:taught=0): join 247 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 316 (hit 1, fell 1).
- base-bar-9: A (brain17): join 612 (hit 0, fell 0), threatened 12 (hit 1, fell 1), free 134 (hit 1, fell 0). B (brain17:taught=0): join 208 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 169 (hit 0, fell 0).
- base-bar-13: A (brain17): join 467 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 275 (hit 1, fell 1). B (brain17:taught=0): join 234 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 326 (hit 2, fell 2).
- bg25-bar-9: A (brain17:breakGuess=2.5): join 654 (hit 0, fell 0), threatened 10 (hit 1, fell 1), free 150 (hit 1, fell 1). B (brain17:taught=0): join 173 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 183 (hit 0, fell 0).
- bg25-bar-13: A (brain17:breakGuess=2.5): join 468 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 299 (hit 1, fell 1). B (brain17:taught=0): join 227 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 328 (hit 2, fell 2).

**Likely or proven:** b16-bar-9: a real difference at this sample, 10.2 standard errors from even. b16-bar-13: a real difference at this sample, 8.7 standard errors from even. base-bar-9: a real difference at this sample, 13.7 standard errors from even. base-bar-13: a real difference at this sample, 9.3 standard errors from even. bg25-bar-9: a real difference at this sample, 15.7 standard errors from even. bg25-bar-13: a real difference at this sample, 10.2 standard errors from even. Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed JXW3-MWLX-C9X4 (base-bar-9, game 301) [watch](https://productofdefiance.github.io/Flagfall/pr/186/?watch=JXW3-MWLX-C9X4&v=v4.09.00%2B060&rules=v3.15&format=s9&n=brain17&s=brain17%3Ataught%3D0&mixn=default&mixs=default&first=S)
- longest game (50 turns, turn limit, more pull damage): seed NS6D-BFSU-4748 (b16-bar-13, game 200) [watch](https://productofdefiance.github.io/Flagfall/pr/186/?watch=NS6D-BFSU-4748&v=v4.09.00%2B060&rules=v3.15&format=s13&n=brain16&s=brain16%3Ataught%3D0&mixn=default&mixs=default&first=N)
