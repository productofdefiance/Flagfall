# release-v4-13-00

**Question:** v4.13.00's final exam: how do games end with the default brain (Brain 17 (Breakaway weave)) against itself, newest rule set v3.17, 1,000 games per format?

**Answer:** 5v5: mirror, 9.9% ended on the turn limit, A/B 480–483; 7v7: mirror, 10.9% ended on the turn limit, A/B 502–462; 9v9: mirror, 8.2% ended on the turn limit, A/B 489–500; 13v13: mirror, 4.5% ended on the turn limit, A/B 460–534.

**Key table** (v4.13.00, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain17 v brain17, blitz5, mixed | 1000 | 443 | 458 | 37 | 25 | 37 | 85.9% | 0.1% | 4.1% | 9.9% | 0.1% | 13.89 | 34.5% |
| 7v7: brain17 v brain17, std7, mixed | 1000 | 463 | 428 | 39 | 34 | 36 | 85.7% | 0.0% | 3.4% | 10.9% | 0.0% | 16.92 | 49.4% |
| 9v9: brain17 v brain17, s9, default | 1000 | 457 | 461 | 32 | 39 | 11 | 88.6% | 0.1% | 3.1% | 8.2% | 0.2% | 17.66 | 34.6% |
| 13v13: brain17 v brain17, s13, default | 1000 | 440 | 515 | 20 | 19 | 6 | 92.6% | 0.8% | 2.1% | 4.5% | 0.8% | 17.73 | 51.0% |

**Checks:** all 106 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.3 and last damage on turn 13.4 on average (turn-limit games: 1.3 and 20.2). Turn-limit games end with 9.8 side-turns without an attack or pull on average. 58.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.1 and last damage on turn 15.7 on average (turn-limit games: 2.1 and 23.7). Turn-limit games end with 22.9 side-turns without an attack or pull on average. 70.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.4 and last damage on turn 15.9 on average (turn-limit games: 2.4 and 18.1). Turn-limit games end with 44.2 side-turns without an attack or pull on average. 86.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.5 and last damage on turn 17.0 on average (turn-limit games: 2.5 and 33.1). Turn-limit games end with 34.2 side-turns without an attack or pull on average. 64.4% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain17): join 376 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 329 (hit 1, fell 1). B (brain17): join 387 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 364 (hit 0, fell 0).
- 7v7: A (brain17): join 481 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 301 (hit 0, fell 0). B (brain17): join 457 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 343 (hit 0, fell 0).
- 9v9: A (brain17): join 386 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 177 (hit 0, fell 0). B (brain17): join 410 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 182 (hit 2, fell 1).
- 13v13: A (brain17): join 312 (hit 0, fell 0), threatened 7 (hit 1, fell 1), free 331 (hit 3, fell 3). B (brain17): join 379 (hit 0, fell 0), threatened 10 (hit 1, fell 1), free 314 (hit 3, fell 3).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-0.1 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (+1.3 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (-0.3 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (-2.3 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed 3UCM-AWH2-C47A (5v5, game 529) [watch](https://productofdefiance.github.io/Flagfall/?watch=3UCM-AWH2-C47A&v=v4.13.00&rules=v3.17&format=blitz5&n=brain17&s=brain17&mixn=mixed&mixs=mixed&first=S)
- longest game (50 turns, turn limit, more pull damage): seed S6L8-7CP5-7N4Y (13v13, game 620) [watch](https://productofdefiance.github.io/Flagfall/?watch=S6L8-7CP5-7N4Y&v=v4.13.00&rules=v3.17&format=s13&n=brain17&s=brain17&mixn=default&mixs=default&first=N)
