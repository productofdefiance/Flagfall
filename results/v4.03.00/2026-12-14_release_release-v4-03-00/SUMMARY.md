# release-v4-03-00

**Question:** v4.03.00's final exam: how do games end with the default brain (Brain 12 (Cavalry tuning)) against itself, newest rule set v3.12, 1,000 games per format?

**Answer:** 5v5: mirror, 25.7% ended on the turn limit, A/B 482–506; 7v7: mirror, 14.1% ended on the turn limit, A/B 462–525; 9v9: mirror, 10.2% ended on the turn limit, A/B 469–525; 13v13: mirror, 7.0% ended on the turn limit, A/B 492–504.

**Key table** (v4.03.00, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain12 v brain12, blitz5, mixed | 1000 | 355 | 388 | 127 | 118 | 12 | 72.0% | 0.0% | 2.3% | 25.7% | 0.1% | 14.49 | 44.1% |
| 7v7: brain12 v brain12, std7, mixed | 1000 | 405 | 454 | 57 | 71 | 13 | 82.7% | 0.1% | 3.1% | 14.1% | 0.1% | 16.51 | 49.5% |
| 9v9: brain12 v brain12, s9, default | 1000 | 423 | 475 | 46 | 50 | 6 | 86.7% | 0.3% | 2.8% | 10.2% | 0.7% | 16.4 | 47.0% |
| 13v13: brain12 v brain12, s13, default | 1000 | 454 | 476 | 38 | 28 | 4 | 90.5% | 0.6% | 1.9% | 7.0% | 0.7% | 17.52 | 32.3% |

**Checks:** all 70 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.4 and last damage on turn 10.1 on average (turn-limit games: 1.3 and 7.7). Turn-limit games end with 34.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.3 and 11.8). Turn-limit games end with 47.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.1 and last damage on turn 13.8 on average (turn-limit games: 2.1 and 14.6). Turn-limit games end with 51.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.0 and last damage on turn 15.1 on average (turn-limit games: 2.0 and 15.0). Turn-limit games end with 70.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain12): join 414 (hit 0, fell 0), threatened 24 (hit 0, fell 0), free 366 (hit 0, fell 0). B (brain12): join 394 (hit 0, fell 0), threatened 29 (hit 1, fell 0), free 336 (hit 0, fell 0).
- 7v7: A (brain12): join 422 (hit 0, fell 0), threatened 16 (hit 0, fell 0), free 326 (hit 0, fell 0). B (brain12): join 498 (hit 0, fell 0), threatened 13 (hit 1, fell 1), free 280 (hit 0, fell 0).
- 9v9: A (brain12): join 385 (hit 0, fell 0), threatened 13 (hit 3, fell 1), free 235 (hit 3, fell 2). B (brain12): join 398 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 178 (hit 1, fell 0).
- 13v13: A (brain12): join 334 (hit 0, fell 0), threatened 8 (hit 1, fell 1), free 319 (hit 3, fell 2). B (brain12): join 350 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 309 (hit 3, fell 3).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-0.8 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-2.0 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (-1.8 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (-0.4 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed GEAM-VAK5-3VBH (5v5, game 331) [watch](https://productofdefiance.github.io/Flagfall/?watch=GEAM-VAK5-3VBH&v=v4.03.00&rules=v3.12&format=blitz5&n=brain12&s=brain12&mixn=mixed&mixs=mixed&first=S)
- longest game (50 turns, turn limit, more pull damage): seed 8ETF-YXEM-NKW5 (13v13, game 720) [watch](https://productofdefiance.github.io/Flagfall/?watch=8ETF-YXEM-NKW5&v=v4.03.00&rules=v3.12&format=s13&n=brain12&s=brain12&mixn=default&mixs=default&first=N)
