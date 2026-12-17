# release-v4-04-00

**Question:** v4.04.00's final exam: how do games end with the default brain (Brain 13 (plays to finish)) against itself, newest rule set v3.13, 1,000 games per format?

**Answer:** 5v5: mirror, 11.0% ended on the turn limit, A/B 489–465; 7v7: mirror, 9.0% ended on the turn limit, A/B 495–480; 9v9: mirror, 9.1% ended on the turn limit, A/B 481–512; 13v13: mirror, 4.8% ended on the turn limit, A/B 490–502.

**Key table** (v4.04.00, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain13 v brain13, blitz5, mixed | 1000 | 453 | 437 | 36 | 28 | 46 | 84.3% | 0.0% | 4.7% | 11.0% | 0.1% | 14.36 | 35.4% |
| 7v7: brain13 v brain13, std7, mixed | 1000 | 461 | 449 | 34 | 31 | 25 | 88.2% | 0.2% | 2.6% | 9.0% | 0.3% | 16.83 | 51.2% |
| 9v9: brain13 v brain13, s9, default | 1000 | 444 | 465 | 37 | 47 | 7 | 88.2% | 0.2% | 2.5% | 9.1% | 0.2% | 16.09 | 48.1% |
| 13v13: brain13 v brain13, s13, default | 1000 | 471 | 481 | 19 | 21 | 8 | 93.4% | 0.2% | 1.6% | 4.8% | 0.4% | 17.78 | 30.6% |

**Checks:** all 75 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.3 and last damage on turn 13.8 on average (turn-limit games: 1.4 and 19.6). Turn-limit games end with 11.2 side-turns without an attack or pull on average. 65.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.2 and last damage on turn 15.9 on average (turn-limit games: 2.2 and 25.0). Turn-limit games end with 20.5 side-turns without an attack or pull on average. 62.2% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.1 and last damage on turn 13.9 on average (turn-limit games: 2.1 and 16.0). Turn-limit games end with 48.6 side-turns without an attack or pull on average. 93.4% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.0 and last damage on turn 17.0 on average (turn-limit games: 2.0 and 34.6). Turn-limit games end with 31.3 side-turns without an attack or pull on average. 54.2% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain13): join 427 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 361 (hit 0, fell 0). B (brain13): join 382 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 370 (hit 1, fell 0).
- 7v7: A (brain13): join 481 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 273 (hit 2, fell 1). B (brain13): join 447 (hit 0, fell 0), threatened 15 (hit 0, fell 0), free 305 (hit 1, fell 1).
- 9v9: A (brain13): join 379 (hit 0, fell 0), threatened 14 (hit 0, fell 0), free 170 (hit 1, fell 1). B (brain13): join 402 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 195 (hit 1, fell 1).
- 13v13: A (brain13): join 348 (hit 0, fell 0), threatened 9 (hit 1, fell 1), free 323 (hit 2, fell 1). B (brain13): join 360 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 338 (hit 1, fell 0).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (+0.8 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (+0.5 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (-1.0 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (-0.4 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed V6C2-48EU-3GU5 (5v5, game 920) [watch](https://productofdefiance.github.io/Flagfall/?watch=V6C2-48EU-3GU5&v=v4.04.00&rules=v3.13&format=blitz5&n=brain13&s=brain13&mixn=mixed&mixs=mixed&first=N)
- longest game (50 turns, turn limit, more pull damage): seed MG8U-MJP4-GZQQ (13v13, game 180) [watch](https://productofdefiance.github.io/Flagfall/?watch=MG8U-MJP4-GZQQ&v=v4.04.00&rules=v3.13&format=s13&n=brain13&s=brain13&mixn=default&mixs=default&first=N)
