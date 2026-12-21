# release-v4-10-00

**Question:** v4.10.00's final exam: how do games end with the default brain (Brain 17 (Breakaway weave)) against itself, newest rule set v3.15, 1,000 games per format?

**Answer:** 5v5: mirror, 9.9% ended on the turn limit, A/B 471–481; 7v7: mirror, 10.3% ended on the turn limit, A/B 476–501; 9v9: mirror, 7.5% ended on the turn limit, A/B 505–479; 13v13: mirror, 4.1% ended on the turn limit, A/B 497–494.

**Key table** (v4.10.00, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain17 v brain17, blitz5, mixed | 1000 | 444 | 457 | 27 | 24 | 48 | 86.2% | 0.0% | 3.9% | 9.9% | 0.0% | 14.21 | 35.9% |
| 7v7: brain17 v brain17, std7, mixed | 1000 | 435 | 462 | 41 | 39 | 23 | 85.8% | 0.2% | 3.7% | 10.3% | 0.3% | 16.86 | 50.4% |
| 9v9: brain17 v brain17, s9, default | 1000 | 471 | 454 | 34 | 25 | 16 | 88.9% | 0.3% | 3.3% | 7.5% | 0.3% | 17.01 | 47.2% |
| 13v13: brain17 v brain17, s13, default | 1000 | 475 | 484 | 22 | 10 | 9 | 94.2% | 0.3% | 1.4% | 4.1% | 0.3% | 16.71 | 44.5% |

**Checks:** all 91 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.3 and last damage on turn 13.7 on average (turn-limit games: 1.3 and 20.3). Turn-limit games end with 9.7 side-turns without an attack or pull on average. 60.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.1 and last damage on turn 15.6 on average (turn-limit games: 2.1 and 23.2). Turn-limit games end with 24.1 side-turns without an attack or pull on average. 63.1% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.5 and last damage on turn 15.6 on average (turn-limit games: 2.4 and 20.9). Turn-limit games end with 38.6 side-turns without an attack or pull on average. 77.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.3 and last damage on turn 15.9 on average (turn-limit games: 2.3 and 30.3). Turn-limit games end with 39.9 side-turns without an attack or pull on average. 70.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain17): join 413 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 362 (hit 0, fell 0). B (brain17): join 396 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 315 (hit 0, fell 0).
- 7v7: A (brain17): join 460 (hit 0, fell 0), threatened 11 (hit 1, fell 1), free 355 (hit 1, fell 0). B (brain17): join 544 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 348 (hit 1, fell 1).
- 9v9: A (brain17): join 373 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 160 (hit 1, fell 1). B (brain17): join 375 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 155 (hit 2, fell 2).
- 13v13: A (brain17): join 340 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 318 (hit 0, fell 0). B (brain17): join 333 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 306 (hit 3, fell 3).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-0.3 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-0.8 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (+0.8 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (+0.1 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed PSGY-QRGW-KGNC (5v5, game 181) [watch](https://productofdefiance.github.io/Flagfall/?watch=PSGY-QRGW-KGNC&v=v4.10.00&rules=v3.15&format=blitz5&n=brain17&s=brain17&mixn=mixed&mixs=mixed&first=S)
- longest game (50 turns, turn limit, more pull damage): seed 9SQD-RANK-RUFW (13v13, game 240) [watch](https://productofdefiance.github.io/Flagfall/?watch=9SQD-RANK-RUFW&v=v4.10.00&rules=v3.15&format=s13&n=brain17&s=brain17&mixn=default&mixs=default&first=N)
