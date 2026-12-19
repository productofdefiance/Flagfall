# release-v4-07-00

**Question:** v4.07.00's final exam: how do games end with the default brain (Brain 15 (Riding)) against itself, newest rule set v3.14, 1,000 games per format?

**Answer:** 5v5: mirror, 10.2% ended on the turn limit, A/B 460–511; 7v7: mirror, 8.7% ended on the turn limit, A/B 492–483; 9v9: mirror, 6.2% ended on the turn limit, A/B 484–507; 13v13: mirror, 3.3% ended on the turn limit, A/B 502–491.

**Key table** (v4.07.00, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain15 v brain15, blitz5, mixed | 1000 | 428 | 470 | 32 | 41 | 29 | 86.4% | 0.1% | 3.3% | 10.2% | 0.1% | 14.46 | 38.5% |
| 7v7: brain15 v brain15, std7, mixed | 1000 | 464 | 449 | 28 | 34 | 25 | 88.0% | 0.2% | 3.1% | 8.7% | 0.2% | 16.54 | 49.8% |
| 9v9: brain15 v brain15, s9, default | 1000 | 462 | 476 | 22 | 31 | 9 | 90.9% | 0.1% | 2.8% | 6.2% | 0.1% | 17.22 | 46.6% |
| 13v13: brain15 v brain15, s13, default | 1000 | 491 | 476 | 11 | 15 | 7 | 95.5% | 0.2% | 1.0% | 3.3% | 0.3% | 17.38 | 54.7% |

**Checks:** all 84 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.3 and last damage on turn 13.9 on average (turn-limit games: 1.2 and 19.1). Turn-limit games end with 12.2 side-turns without an attack or pull on average. 66.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.2 and last damage on turn 15.6 on average (turn-limit games: 2.3 and 23.7). Turn-limit games end with 23.0 side-turns without an attack or pull on average. 70.1% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.4 and last damage on turn 16.0 on average (turn-limit games: 2.4 and 20.1). Turn-limit games end with 40.2 side-turns without an attack or pull on average. 83.9% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.2 and last damage on turn 16.6 on average (turn-limit games: 2.2 and 27.5). Turn-limit games end with 45.3 side-turns without an attack or pull on average. 84.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain15): join 382 (hit 0, fell 0), threatened 9 (hit 1, fell 1), free 355 (hit 0, fell 0). B (brain15): join 419 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 330 (hit 0, fell 0).
- 7v7: A (brain15): join 543 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 322 (hit 0, fell 0). B (brain15): join 482 (hit 0, fell 0), threatened 13 (hit 1, fell 1), free 276 (hit 1, fell 1).
- 9v9: A (brain15): join 350 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 159 (hit 0, fell 0). B (brain15): join 351 (hit 0, fell 0), threatened 6 (hit 1, fell 1), free 139 (hit 0, fell 0).
- 13v13: A (brain15): join 327 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 265 (hit 1, fell 1). B (brain15): join 305 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 245 (hit 2, fell 1).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-1.6 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (+0.3 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (-0.7 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (+0.3 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed EX8U-D4QH-9UXX (5v5, game 840) [watch](https://productofdefiance.github.io/Flagfall/?watch=EX8U-D4QH-9UXX&v=v4.07.00&rules=v3.14&format=blitz5&n=brain15&s=brain15&mixn=mixed&mixs=mixed&first=N)
- longest game (50 turns, turn limit, more pull damage): seed 267J-ZR34-6993 (13v13, game 80) [watch](https://productofdefiance.github.io/Flagfall/?watch=267J-ZR34-6993&v=v4.07.00&rules=v3.14&format=s13&n=brain15&s=brain15&mixn=default&mixs=default&first=N)
