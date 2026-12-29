# release-v4-14-00

**Question:** v4.14.00's final exam: how do games end with the default brain (Brain 17 (Breakaway weave)) against itself, newest rule set v3.18, 1,000 games per format?

**Answer:** 5v5: mirror, 8.0% ended on the turn limit, A/B 478–490; 7v7: mirror, 8.1% ended on the turn limit, A/B 475–501; 9v9: mirror, 7.7% ended on the turn limit, A/B 486–497; 13v13: mirror, 6.6% ended on the turn limit, A/B 510–482.

**Key table** (v4.14.00, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain17 v brain17, blitz5, mixed | 1000 | 457 | 463 | 21 | 27 | 32 | 89.2% | 0.0% | 2.8% | 8.0% | 0.0% | 13.69 | 35.5% |
| 7v7: brain17 v brain17, std7, mixed | 1000 | 446 | 473 | 29 | 28 | 24 | 87.5% | 0.2% | 4.2% | 8.1% | 0.2% | 16.2 | 51.2% |
| 9v9: brain17 v brain17, s9, default | 1000 | 458 | 465 | 28 | 32 | 17 | 89.3% | 0.1% | 2.9% | 7.7% | 0.1% | 17.58 | 32.5% |
| 13v13: brain17 v brain17, s13, default | 1000 | 477 | 457 | 33 | 25 | 8 | 91.8% | 0.4% | 1.2% | 6.6% | 0.4% | 18.78 | 51.7% |

**Checks:** all 109 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.3 and last damage on turn 13.4 on average (turn-limit games: 1.4 and 20.9). Turn-limit games end with 8.5 side-turns without an attack or pull on average. 52.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.0 and last damage on turn 15.5 on average (turn-limit games: 2.1 and 26.5). Turn-limit games end with 17.3 side-turns without an attack or pull on average. 59.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.4 and last damage on turn 16.0 on average (turn-limit games: 2.3 and 19.5). Turn-limit games end with 41.5 side-turns without an attack or pull on average. 83.1% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.5 and last damage on turn 17.8 on average (turn-limit games: 2.5 and 35.1). Turn-limit games end with 30.1 side-turns without an attack or pull on average. 59.1% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain17): join 370 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 338 (hit 0, fell 0). B (brain17): join 385 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 354 (hit 0, fell 0).
- 7v7: A (brain17): join 446 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 345 (hit 0, fell 0). B (brain17): join 468 (hit 0, fell 0), threatened 7 (hit 1, fell 1), free 315 (hit 1, fell 1).
- 9v9: A (brain17): join 396 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 210 (hit 1, fell 1). B (brain17): join 391 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 208 (hit 0, fell 0).
- 13v13: A (brain17): join 373 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 359 (hit 1, fell 1). B (brain17): join 371 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 338 (hit 3, fell 3).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-0.4 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-0.8 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (-0.3 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (+0.9 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed VZFL-NDU6-2KHN (5v5, game 800) [watch](https://productofdefiance.github.io/Flagfall/?watch=VZFL-NDU6-2KHN&v=v4.14.00&rules=v3.18&format=blitz5&n=brain17&s=brain17&mixn=mixed&mixs=mixed&first=N)
- longest game (50 turns, turn limit, more pull damage): seed QN3F-AMC8-D2XJ (13v13, game 900) [watch](https://productofdefiance.github.io/Flagfall/?watch=QN3F-AMC8-D2XJ&v=v4.14.00&rules=v3.18&format=s13&n=brain17&s=brain17&mixn=default&mixs=default&first=N)
