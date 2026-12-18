# riding-bar-stage-b

**Question:** Brief 051 Stage B, the bar (overnight, v3.14, default lineups): Brain 15 against itself untaught and Brain 13 against itself untaught (riders played like foot), on the bar's own deals (cavalry-bar: bar-9 and bar-13, as in 043 and Stage A), 2,000 games each (1,000 per side). Share of decisive games for the taught side; gaps under about 4 points are noise (F23).

**Answer:** bar-9-brain15: brain15 took 60.6% of games against brain15:taught=0 (decisive 1141–725, tiebreak 66–59, draws 9); bar-9-brain13: brain13 took 54.0% of games against brain13:taught=0 (decisive 965–816, tiebreak 107–94, draws 18); bar-13-brain15: brain15 took 64.1% of games against brain15:taught=0 (decisive 1238–674, tiebreak 37–38, draws 13); bar-13-brain13: brain13 took 51.2% of games against brain13:taught=0 (decisive 979–937, tiebreak 40–35, draws 9).

**Key table** (v4.06.01+051, 8000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bar-9-brain15: brain15 v brain15:taught=0, s9, default | 2000 | 1141 | 725 | 66 | 59 | 9 | 90.2% | 0.1% | 3.0% | 6.7% | 0.2% | 15.96 | 45.4% |
| bar-9-brain13: brain13 v brain13:taught=0, s9, default | 2000 | 965 | 816 | 107 | 94 | 18 | 85.2% | 0.3% | 3.6% | 10.9% | 0.3% | 16.4 | 44.1% |
| bar-13-brain15: brain15 v brain15:taught=0, s13, default | 2000 | 1238 | 674 | 37 | 38 | 13 | 94.0% | 0.3% | 1.4% | 4.4% | 0.3% | 17.5 | 35.5% |
| bar-13-brain13: brain13 v brain13:taught=0, s13, default | 2000 | 979 | 937 | 40 | 35 | 9 | 94.1% | 0.2% | 1.5% | 4.2% | 0.3% | 17.45 | 28.5% |

**Checks:** all 84 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- bar-9-brain15: first attack on turn 2.1 and last damage on turn 14.5 on average (turn-limit games: 2.1 and 18.6). Turn-limit games end with 43.2 side-turns without an attack or pull on average. 88.1% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bar-9-brain13: first attack on turn 2.1 and last damage on turn 13.7 on average (turn-limit games: 2.1 and 15.7). Turn-limit games end with 49.1 side-turns without an attack or pull on average. 95.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bar-13-brain15: first attack on turn 2.0 and last damage on turn 16.8 on average (turn-limit games: 2.0 and 34.3). Turn-limit games end with 32.0 side-turns without an attack or pull on average. 60.2% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bar-13-brain13: first attack on turn 2.0 and last damage on turn 16.8 on average (turn-limit games: 2.0 and 34.0). Turn-limit games end with 32.5 side-turns without an attack or pull on average. 64.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- bar-9-brain15: A (brain15): join 978 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 303 (hit 2, fell 0). B (brain15:taught=0): join 510 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 275 (hit 2, fell 2).
- bar-9-brain13: A (brain13): join 866 (hit 0, fell 0), threatened 22 (hit 0, fell 0), free 317 (hit 3, fell 3). B (brain13:taught=0): join 725 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 393 (hit 3, fell 3).
- bar-13-brain15: A (brain15): join 876 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 585 (hit 3, fell 3). B (brain15:taught=0): join 426 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 576 (hit 3, fell 3).
- bar-13-brain13: A (brain13): join 693 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 576 (hit 1, fell 0). B (brain13:taught=0): join 666 (hit 0, fell 0), threatened 6 (hit 1, fell 1), free 662 (hit 3, fell 3).

**Likely or proven:** bar-9-brain15: a real difference at this sample, 9.4 standard errors from even. bar-9-brain13: a real difference at this sample, 3.6 standard errors from even. bar-13-brain15: a real difference at this sample, 12.6 standard errors from even. bar-13-brain13: within noise (1.1 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed X6V9-A5H7-RUM8 (bar-9-brain13, game 541) [watch](https://productofdefiance.github.io/Flagfall/pr/169/?watch=X6V9-A5H7-RUM8&v=v4.06.01%2B051&rules=v3.14&format=s9&n=brain13&s=brain13%3Ataught%3D0&mixn=default&mixs=default&first=S)
- longest game (50 turns, turn limit, more pull damage): seed ZDJY-P4LT-CCUZ (bar-13-brain15, game 440) [watch](https://productofdefiance.github.io/Flagfall/pr/169/?watch=ZDJY-P4LT-CCUZ&v=v4.06.01%2B051&rules=v3.14&format=s13&n=brain15&s=brain15%3Ataught%3D0&mixn=default&mixs=default&first=N)
