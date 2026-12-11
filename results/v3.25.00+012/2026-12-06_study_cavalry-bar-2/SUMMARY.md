# cavalry-bar-2

**Question:** The bar, second look (Brief 012, F012-3): the 1,000-game bar passed at 9v9 (53.5% of decisive games, +2.1 SE) and missed at 13v13 (51.5%, +0.9 SE, 0.13 points outside the near-miss zone). 1: 1,000 more 13v13 games on the current Brain 11 (new deals, after the bar's). 2: the settings review's one promising setting, trampleBrace 0, against the untaught side on the bar's own deals at 9v9 and 13v13. Pass as the bar: more than 2 standard errors above 50% of decisive games in each format.

**Answer:** bar-13-more: brain11 took 49.8% of games against brain11:taught=0 (decisive 466–469, tiebreak 30–32, draws 3); tb0-9: brain11:trampleBrace=0 took 54.4% of games against brain11:taught=0 (decisive 486–412, tiebreak 55–40, draws 7); tb0-13: brain11:trampleBrace=0 took 49.9% of games against brain11:taught=0 (decisive 466–465, tiebreak 27–31, draws 11).

**Key table** (v3.25.00+012, 3000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bar-13-more: brain11 v brain11:taught=0, s13, default | 1000 | 466 | 469 | 30 | 32 | 3 | 91.9% | 0.4% | 1.2% | 6.5% | 0.4% | 17.44 | 27.8% |
| tb0-9: brain11:trampleBrace=0 v brain11:taught=0, s9, default | 1000 | 486 | 412 | 55 | 40 | 7 | 85.9% | 0.4% | 3.5% | 10.2% | 0.4% | 16.22 | 43.9% |
| tb0-13: brain11:trampleBrace=0 v brain11:taught=0, s13, default | 1000 | 466 | 465 | 27 | 31 | 11 | 91.1% | 0.4% | 1.6% | 6.9% | 0.5% | 17.3 | 26.5% |

**Stalls** (`tables/stall.csv`):
- bar-13-more: first attack on turn 2.0 and last damage on turn 15.1 on average (turn-limit games: 2.0 and 14.4). Turn-limit games end with 71.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tb0-9: first attack on turn 2.1 and last damage on turn 13.5 on average (turn-limit games: 2.1 and 13.8). Turn-limit games end with 53.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tb0-13: first attack on turn 2.0 and last damage on turn 14.9 on average (turn-limit games: 2.0 and 14.7). Turn-limit games end with 70.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- bar-13-more: A (brain11): join 341 (hit 0, fell 0), threatened 6 (hit 1, fell 1), free 319 (hit 0, fell 0). B (brain11:taught=0): join 343 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 329 (hit 3, fell 3).
- tb0-9: A (brain11:trampleBrace=0): join 428 (hit 0, fell 0), threatened 18 (hit 0, fell 0), free 161 (hit 2, fell 2). B (brain11:taught=0): join 371 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 198 (hit 2, fell 2).
- tb0-13: A (brain11:trampleBrace=0): join 336 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 290 (hit 2, fell 1). B (brain11:taught=0): join 319 (hit 0, fell 0), threatened 5 (hit 1, fell 1), free 313 (hit 2, fell 2).

**Likely or proven:** bar-13-more: within noise (-0.2 standard errors; F23 asks for 2+ at 1,000+ games before ruling). tb0-9: a real difference at this sample, 2.8 standard errors from even. tb0-13: within noise (-0.1 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed X6V9-A5H7-RUM8 (tb0-9, game 541) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=X6V9-A5H7-RUM8&v=v3.25.00%2B012&rules=v3.11&format=s9&n=brain11%3AtrampleBrace%3D0&s=brain11%3Ataught%3D0&mixn=default&mixs=default&first=S)
- longest game (50 turns, turn limit, fewer beings lost): seed 47WR-B7FH-NN5K (bar-13-more, game 900) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=47WR-B7FH-NN5K&v=v3.25.00%2B012&rules=v3.11&format=s13&n=brain11&s=brain11%3Ataught%3D0&mixn=default&mixs=default&first=N)
