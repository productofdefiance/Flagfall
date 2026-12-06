# cavalry-bar

**Question:** The bar (Brief 012, Bot minimum): Brain 11 taught (cav.taught 1) against untaught (cav.taught 0), v3.11, default lineups, 1,000 games per format, sides and move order swapped half the time. Pass: the taught side's share of decisive games more than 2 standard errors above 50% in each format.

**Answer:** bar-9: brain11 took 53.1% of games against brain11:taught=0 (decisive 474–412, tiebreak 56–55, draws 3); bar-13: brain11 took 51.6% of games against brain11:taught=0 (decisive 482–454, tiebreak 31–27, draws 6).

**Key table** (v3.25.00+012, 2000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bar-9: brain11 v brain11:taught=0, s9, default | 1000 | 474 | 412 | 56 | 55 | 3 | 85.4% | 0.3% | 2.9% | 11.4% | 0.3% | 16.52 | 43.8% |
| bar-13: brain11 v brain11:taught=0, s13, default | 1000 | 482 | 454 | 31 | 27 | 6 | 92.1% | 0.2% | 1.3% | 6.4% | 0.4% | 17.26 | 27.5% |

**Checks:** all 62 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- bar-9: first attack on turn 2.1 and last damage on turn 13.6 on average (turn-limit games: 2.1 and 14.2). Turn-limit games end with 51.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bar-13: first attack on turn 2.0 and last damage on turn 15.0 on average (turn-limit games: 2.0 and 15.0). Turn-limit games end with 70.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- bar-9: A (brain11): join 435 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 160 (hit 1, fell 1). B (brain11:taught=0): join 366 (hit 0, fell 0), threatened 9 (hit 1, fell 1), free 186 (hit 1, fell 1).
- bar-13: A (brain11): join 346 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 294 (hit 2, fell 0). B (brain11:taught=0): join 329 (hit 0, fell 0), threatened 5 (hit 1, fell 1), free 312 (hit 1, fell 1).

**Likely or proven:** bar-9: within noise (2.0 standard errors; F23 asks for 2+ at 1,000+ games before ruling). bar-13: within noise (1.0 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed X6V9-A5H7-RUM8 (bar-9, game 541) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=X6V9-A5H7-RUM8&v=v3.25.00%2B012&rules=v3.11&format=s9&n=brain11&s=brain11%3Ataught%3D0&mixn=default&mixs=default&first=S)
- longest game (50 turns, turn limit, more pull damage): seed G3RM-MY6G-KCMM (bar-13, game 320) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=G3RM-MY6G-KCMM&v=v3.25.00%2B012&rules=v3.11&format=s13&n=brain11&s=brain11%3Ataught%3D0&mixn=default&mixs=default&first=N)
