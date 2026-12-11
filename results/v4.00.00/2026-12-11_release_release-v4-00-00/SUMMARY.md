# release-v4-00-00

**Question:** v4.00.00's final exam: how do games end with the default brain (Brain 11 (fort flag)) against itself, newest rule set v3.11, 1,000 games per format?

**Answer:** 5v5: mirror, 31.5% ended on the turn limit, A/B 492–483; 7v7: mirror, 17.4% ended on the turn limit, A/B 485–501; 9v9: mirror, 10.4% ended on the turn limit, A/B 516–478; 13v13: mirror, 7.2% ended on the turn limit, A/B 517–479.

**Key table** (v4.00.00, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain11 v brain11, blitz5, mixed | 1000 | 338 | 347 | 154 | 136 | 25 | 66.6% | 0.0% | 1.9% | 31.5% | 0.0% | 15.44 | 40.0% |
| 7v7: brain11 v brain11, std7, mixed | 1000 | 402 | 424 | 83 | 77 | 14 | 80.4% | 0.2% | 2.0% | 17.4% | 0.4% | 17.09 | 50.4% |
| 9v9: brain11 v brain11, s9, default | 1000 | 462 | 434 | 54 | 44 | 6 | 85.8% | 0.4% | 3.4% | 10.4% | 0.7% | 16.81 | 46.0% |
| 13v13: brain11 v brain11, s13, default | 1000 | 474 | 454 | 43 | 25 | 4 | 90.9% | 0.2% | 1.7% | 7.2% | 0.2% | 17.57 | 30.0% |

**Checks:** all 62 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.3 and last damage on turn 10.1 on average (turn-limit games: 1.2 and 8.0). Turn-limit games end with 34.4 side-turns without an attack or pull on average. 99.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.2 and last damage on turn 13.0 on average (turn-limit games: 2.3 and 11.8). Turn-limit games end with 47.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.1 and last damage on turn 14.1 on average (turn-limit games: 2.1 and 14.3). Turn-limit games end with 52.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.0 and last damage on turn 15.1 on average (turn-limit games: 2.0 and 15.9). Turn-limit games end with 68.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain11): join 397 (hit 0, fell 0), threatened 36 (hit 0, fell 0), free 368 (hit 0, fell 0). B (brain11): join 396 (hit 0, fell 0), threatened 29 (hit 0, fell 0), free 378 (hit 0, fell 0).
- 7v7: A (brain11): join 442 (hit 0, fell 0), threatened 10 (hit 1, fell 1), free 318 (hit 0, fell 0). B (brain11): join 473 (hit 0, fell 0), threatened 15 (hit 1, fell 0), free 305 (hit 2, fell 1).
- 9v9: A (brain11): join 392 (hit 0, fell 0), threatened 11 (hit 1, fell 0), free 182 (hit 2, fell 2). B (brain11): join 390 (hit 0, fell 0), threatened 11 (hit 1, fell 0), free 191 (hit 3, fell 2).
- 13v13: A (brain11): join 341 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 308 (hit 1, fell 1). B (brain11): join 334 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 308 (hit 1, fell 1).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (+0.3 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-0.5 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (+1.2 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (+1.2 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed NUYT-LKXA-UX5A (5v5, game 154) [watch](https://productofdefiance.github.io/Flagfall/?watch=NUYT-LKXA-UX5A&v=v4.00.00&rules=v3.11&format=blitz5&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=N)
- longest game (50 turns, turn limit, draw): seed 2RMC-5WWY-L6J5 (13v13, game 280) [watch](https://productofdefiance.github.io/Flagfall/?watch=2RMC-5WWY-L6J5&v=v4.00.00&rules=v3.11&format=s13&n=brain11&s=brain11&mixn=default&mixs=default&first=N)
