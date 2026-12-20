# release-v4-09-00

**Question:** v4.09.00's final exam: how do games end with the default brain (Brain 16 (Evade holding)) against itself, newest rule set v3.14, 1,000 games per format?

**Answer:** 5v5: mirror, 8.1% ended on the turn limit, A/B 466–505; 7v7: mirror, 11.4% ended on the turn limit, A/B 487–483; 9v9: mirror, 7.7% ended on the turn limit, A/B 494–492; 13v13: mirror, 3.1% ended on the turn limit, A/B 494–498.

**Key table** (v4.09.00, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain16 v brain16, blitz5, mixed | 1000 | 433 | 486 | 33 | 19 | 29 | 88.5% | 0.0% | 3.4% | 8.1% | 0.0% | 13.98 | 33.1% |
| 7v7: brain16 v brain16, std7, mixed | 1000 | 446 | 440 | 41 | 43 | 30 | 84.1% | 0.1% | 4.4% | 11.4% | 0.2% | 16.9 | 49.5% |
| 9v9: brain16 v brain16, s9, default | 1000 | 466 | 457 | 28 | 35 | 14 | 89.3% | 0.1% | 2.9% | 7.7% | 0.1% | 17.3 | 48.8% |
| 13v13: brain16 v brain16, s13, default | 1000 | 484 | 485 | 10 | 13 | 8 | 94.8% | 0.1% | 2.0% | 3.1% | 0.1% | 17.22 | 42.3% |

**Checks:** all 86 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.3 and last damage on turn 13.6 on average (turn-limit games: 1.4 and 20.2). Turn-limit games end with 10.0 side-turns without an attack or pull on average. 54.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.1 and last damage on turn 15.6 on average (turn-limit games: 2.1 and 24.0). Turn-limit games end with 22.5 side-turns without an attack or pull on average. 74.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.4 and last damage on turn 15.7 on average (turn-limit games: 2.3 and 19.2). Turn-limit games end with 42.0 side-turns without an attack or pull on average. 85.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.4 and last damage on turn 16.8 on average (turn-limit games: 2.6 and 36.5). Turn-limit games end with 27.5 side-turns without an attack or pull on average. 67.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain16): join 403 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 368 (hit 0, fell 0). B (brain16): join 405 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 326 (hit 0, fell 0).
- 7v7: A (brain16): join 465 (hit 0, fell 0), threatened 10 (hit 1, fell 1), free 328 (hit 1, fell 0). B (brain16): join 442 (hit 0, fell 0), threatened 17 (hit 0, fell 0), free 362 (hit 0, fell 0).
- 9v9: A (brain16): join 371 (hit 0, fell 0), threatened 7 (hit 1, fell 1), free 170 (hit 0, fell 0). B (brain16): join 364 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 151 (hit 0, fell 0).
- 13v13: A (brain16): join 358 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 296 (hit 1, fell 1). B (brain16): join 320 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 341 (hit 0, fell 0).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-1.2 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (+0.1 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (+0.1 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (-0.1 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed YPH2-D5TU-W3JZ (5v5, game 552) [watch](https://productofdefiance.github.io/Flagfall/?watch=YPH2-D5TU-W3JZ&v=v4.09.00&rules=v3.14&format=blitz5&n=brain16&s=brain16&mixn=mixed&mixs=mixed&first=N)
- longest game (50 turns, turn limit, more pull damage): seed H84J-UMKS-L5UP (13v13, game 40) [watch](https://productofdefiance.github.io/Flagfall/?watch=H84J-UMKS-L5UP&v=v4.09.00&rules=v3.14&format=s13&n=brain16&s=brain16&mixn=default&mixs=default&first=N)
