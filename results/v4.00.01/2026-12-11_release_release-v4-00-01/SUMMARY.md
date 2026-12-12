# release-v4-00-01

**Question:** v4.00.01's final exam: how do games end with the default brain (Brain 11 (fort flag)) against itself, newest rule set v3.11, 1,000 games per format?

**Answer:** 5v5: mirror, 26.9% ended on the turn limit, A/B 463–516; 7v7: mirror, 15.5% ended on the turn limit, A/B 477–508; 9v9: mirror, 11.1% ended on the turn limit, A/B 465–529; 13v13: mirror, 7.7% ended on the turn limit, A/B 486–506.

**Key table** (v4.00.01, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain11 v brain11, blitz5, mixed | 1000 | 324 | 407 | 139 | 109 | 21 | 70.8% | 0.0% | 2.3% | 26.9% | 0.1% | 14.77 | 39.7% |
| 7v7: brain11 v brain11, std7, mixed | 1000 | 408 | 437 | 69 | 71 | 15 | 82.3% | 0.2% | 2.0% | 15.5% | 0.3% | 16.84 | 51.8% |
| 9v9: brain11 v brain11, s9, default | 1000 | 416 | 473 | 49 | 56 | 6 | 85.1% | 0.0% | 3.8% | 11.1% | 0.1% | 16.82 | 46.9% |
| 13v13: brain11 v brain11, s13, default | 1000 | 455 | 468 | 31 | 38 | 8 | 90.8% | 0.3% | 1.2% | 7.7% | 0.4% | 18.02 | 32.1% |

**Checks:** all 62 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.4 and last damage on turn 10.2 on average (turn-limit games: 1.3 and 7.9). Turn-limit games end with 34.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.2 and last damage on turn 13.3 on average (turn-limit games: 2.2 and 12.3). Turn-limit games end with 45.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.1 and last damage on turn 13.9 on average (turn-limit games: 2.1 and 14.2). Turn-limit games end with 52.2 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.0 and last damage on turn 15.3 on average (turn-limit games: 2.0 and 15.1). Turn-limit games end with 70.2 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain11): join 371 (hit 0, fell 0), threatened 31 (hit 0, fell 0), free 382 (hit 0, fell 0). B (brain11): join 414 (hit 0, fell 0), threatened 25 (hit 1, fell 0), free 345 (hit 0, fell 0).
- 7v7: A (brain11): join 430 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 334 (hit 0, fell 0). B (brain11): join 494 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 306 (hit 3, fell 2).
- 9v9: A (brain11): join 365 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 200 (hit 1, fell 0). B (brain11): join 416 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 199 (hit 0, fell 0).
- 13v13: A (brain11): join 341 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 344 (hit 0, fell 0). B (brain11): join 358 (hit 0, fell 0), threatened 9 (hit 1, fell 1), free 328 (hit 3, fell 2).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-1.7 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-1.0 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (-2.0 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (-0.6 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed 5R6G-397D-4NRA (5v5, game 960) [watch](https://productofdefiance.github.io/Flagfall/?watch=5R6G-397D-4NRA&v=v4.00.01&rules=v3.11&format=blitz5&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=N)
- longest game (50 turns, turn limit, more pull damage): seed 639Z-BMRH-4F36 (13v13, game 300) [watch](https://productofdefiance.github.io/Flagfall/?watch=639Z-BMRH-4F36&v=v4.00.01&rules=v3.11&format=s13&n=brain11&s=brain11&mixn=default&mixs=default&first=N)
