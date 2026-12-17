# release-v4-05-00

**Question:** v4.05.00's final exam: how do games end with the default brain (Brain 13 (plays to finish)) against itself, newest rule set v3.14, 1,000 games per format?

**Answer:** 5v5: mirror, 11.9% ended on the turn limit, A/B 459–492; 7v7: mirror, 9.9% ended on the turn limit, A/B 492–478; 9v9: mirror, 11.2% ended on the turn limit, A/B 512–478; 13v13: mirror, 4.2% ended on the turn limit, A/B 494–500.

**Key table** (v4.05.00, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain13 v brain13, blitz5, mixed | 1000 | 418 | 463 | 41 | 29 | 49 | 84.0% | 0.0% | 4.1% | 11.9% | 0.0% | 14.44 | 37.1% |
| 7v7: brain13 v brain13, std7, mixed | 1000 | 461 | 440 | 31 | 38 | 30 | 87.5% | 0.3% | 2.3% | 9.9% | 0.5% | 16.79 | 52.5% |
| 9v9: brain13 v brain13, s9, default | 1000 | 456 | 432 | 56 | 46 | 10 | 85.8% | 0.0% | 3.0% | 11.2% | 0.0% | 16.79 | 47.0% |
| 13v13: brain13 v brain13, s13, default | 1000 | 471 | 487 | 23 | 13 | 6 | 93.8% | 0.4% | 1.6% | 4.2% | 0.6% | 17.35 | 32.4% |

**Checks:** all 80 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.4 and last damage on turn 13.9 on average (turn-limit games: 1.4 and 20.4). Turn-limit games end with 9.7 side-turns without an attack or pull on average. 65.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.2 and last damage on turn 15.8 on average (turn-limit games: 2.2 and 25.2). Turn-limit games end with 20.0 side-turns without an attack or pull on average. 61.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.1 and last damage on turn 14.1 on average (turn-limit games: 2.1 and 15.7). Turn-limit games end with 49.3 side-turns without an attack or pull on average. 95.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.0 and last damage on turn 16.7 on average (turn-limit games: 2.0 and 34.8). Turn-limit games end with 30.9 side-turns without an attack or pull on average. 50.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain13): join 396 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 370 (hit 0, fell 0). B (brain13): join 419 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 330 (hit 0, fell 0).
- 7v7: A (brain13): join 487 (hit 0, fell 0), threatened 9 (hit 1, fell 0), free 308 (hit 1, fell 1). B (brain13): join 441 (hit 0, fell 0), threatened 13 (hit 2, fell 2), free 311 (hit 1, fell 0).
- 9v9: A (brain13): join 386 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 237 (hit 0, fell 0). B (brain13): join 382 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 201 (hit 0, fell 0).
- 13v13: A (brain13): join 323 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 317 (hit 3, fell 2). B (brain13): join 363 (hit 0, fell 0), threatened 10 (hit 1, fell 1), free 339 (hit 2, fell 1).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-1.0 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (+1.1 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (-0.2 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed B26C-39KK-U22M (5v5, game 241) [watch](https://productofdefiance.github.io/Flagfall/?watch=B26C-39KK-U22M&v=v4.05.00&rules=v3.14&format=blitz5&n=brain13&s=brain13&mixn=mixed&mixs=mixed&first=S)
- longest game (50 turns, turn limit, more pull damage): seed SY7B-EN5E-ZZDY (13v13, game 180) [watch](https://productofdefiance.github.io/Flagfall/?watch=SY7B-EN5E-ZZDY&v=v4.05.00&rules=v3.14&format=s13&n=brain13&s=brain13&mixn=default&mixs=default&first=N)
