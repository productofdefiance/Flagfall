# cavalry-measurements

**Question:** Brief 012 measurements 1 to 5 (Brain 11 against itself, same seeds per measurement). 1: the foot game at 5v5 and 7v7, v3.10 · v3.11 with only the fort (aimedReacts off) · v3.11. 2: the Cavalry formats at 9v9 and 13v13 (default lineups, and Cavalry only). 3: is a Cavalry unit worth 2 UC (the default lineup against HC → HM + LM, LC → LR + LA). 4: first-turn Command as the brief sets it (7, 10) against full Command (12, 16). 5: the watch-list (the cavalry measure).

**Answer:** 16 matchups, 16000 games (per-matchup numbers in tables/outcomes.csv). Mirrors ended on the turn limit in 12.8% of games.

**Key table** (v3.25.00+012, 16000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| m1-5-v310: brain11 v brain11, blitz5, mixed | 1000 | 374 | 350 | 139 | 121 | 16 | 70.8% | 0.0% | 1.6% | 27.6% | 0.2% | 14.86 | 38.0% |
| m1-5-fort: brain11 v brain11, blitz5, mixed | 1000 | 374 | 350 | 139 | 121 | 16 | 70.8% | 0.0% | 1.6% | 27.6% | 0.2% | 14.86 | 38.0% |
| m1-5-v311: brain11 v brain11, blitz5, mixed | 1000 | 374 | 350 | 139 | 121 | 16 | 70.8% | 0.0% | 1.6% | 27.6% | 0.2% | 14.86 | 38.0% |
| m1-7-v310: brain11 v brain11, std7, mixed | 1000 | 420 | 408 | 80 | 81 | 11 | 80.8% | 0.0% | 2.0% | 17.2% | 0.1% | 17.1 | 50.7% |
| m1-7-fort: brain11 v brain11, std7, mixed | 1000 | 420 | 408 | 80 | 81 | 11 | 80.8% | 0.0% | 2.0% | 17.2% | 0.1% | 17.1 | 50.7% |
| m1-7-v311: brain11 v brain11, std7, mixed | 1000 | 420 | 408 | 80 | 81 | 11 | 80.8% | 0.0% | 2.0% | 17.2% | 0.1% | 17.1 | 50.7% |
| m2-9: brain11 v brain11, s9, default | 1000 | 425 | 477 | 44 | 50 | 4 | 87.4% | 0.3% | 2.5% | 9.8% | 0.5% | 16.55 | 43.7% |
| m2-13: brain11 v brain11, s13, default | 1000 | 459 | 463 | 35 | 34 | 9 | 91.1% | 0.2% | 0.9% | 7.8% | 0.3% | 17.93 | 30.7% |
| m2-cav-9: brain11 v brain11, s9, mixed | 1000 | 436 | 460 | 47 | 52 | 5 | 88.3% | 0.0% | 1.3% | 10.4% | 0.2% | 14.49 | 48.7% |
| m2-cav-13: brain11 v brain11, s13, mixed | 1000 | 491 | 493 | 8 | 8 | 0 | 98.3% | 0.0% | 0.1% | 1.6% | 0.0% | 12.07 | 64.2% |
| m3-9: brain11 v brain11, s9, mixed | 1000 | 48 | 912 | 20 | 18 | 2 | 94.6% | 0.3% | 1.1% | 4.0% | 0.4% | 13.89 | 46.5% |
| m3-13: brain11 v brain11, s13, mixed | 1000 | 125 | 834 | 16 | 20 | 5 | 95.2% | 0.1% | 0.6% | 4.1% | 0.1% | 16.43 | 44.2% |
| m4-9-brief: brain11 v brain11, s9, default | 1000 | 431 | 450 | 55 | 56 | 8 | 84.1% | 0.2% | 3.8% | 11.9% | 0.5% | 17.13 | 46.4% |
| m4-9-full: brain11 v brain11, s9, default | 1000 | 460 | 437 | 50 | 51 | 2 | 86.3% | 0.4% | 3.0% | 10.3% | 0.6% | 16.48 | 50.7% |
| m4-13-brief: brain11 v brain11, s13, default | 1000 | 486 | 469 | 18 | 23 | 4 | 93.2% | 0.4% | 1.9% | 4.5% | 0.4% | 16.9 | 33.9% |
| m4-13-full: brain11 v brain11, s13, default | 1000 | 477 | 467 | 26 | 22 | 8 | 92.6% | 0.1% | 1.7% | 5.6% | 0.2% | 16.92 | 38.0% |

**Checks:** all 62 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- m1-5-v310: first attack on turn 1.3 and last damage on turn 10.1 on average (turn-limit games: 1.3 and 7.9). Turn-limit games end with 34.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m1-5-fort: first attack on turn 1.3 and last damage on turn 10.1 on average (turn-limit games: 1.3 and 7.9). Turn-limit games end with 34.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m1-5-v311: first attack on turn 1.3 and last damage on turn 10.1 on average (turn-limit games: 1.3 and 7.9). Turn-limit games end with 34.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m1-7-v310: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.3 and 12.2). Turn-limit games end with 46.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m1-7-fort: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.3 and 12.2). Turn-limit games end with 46.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m1-7-v311: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.3 and 12.2). Turn-limit games end with 46.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m2-9: first attack on turn 2.1 and last damage on turn 14.0 on average (turn-limit games: 2.1 and 14.4). Turn-limit games end with 51.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m2-13: first attack on turn 2.0 and last damage on turn 15.2 on average (turn-limit games: 2.0 and 14.9). Turn-limit games end with 70.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m2-cav-9: first attack on turn 2.0 and last damage on turn 11.5 on average (turn-limit games: 2.0 and 10.8). Turn-limit games end with 59.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m2-cav-13: first attack on turn 3.0 and last damage on turn 11.5 on average (turn-limit games: 3.0 and 14.1). Turn-limit games end with 72.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m3-9: first attack on turn 2.2 and last damage on turn 12.8 on average (turn-limit games: 2.4 and 13.8). Turn-limit games end with 53.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m3-13: first attack on turn 2.2 and last damage on turn 15.0 on average (turn-limit games: 2.3 and 15.3). Turn-limit games end with 69.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m4-9-brief: first attack on turn 2.1 and last damage on turn 14.1 on average (turn-limit games: 2.1 and 14.4). Turn-limit games end with 51.6 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m4-9-full: first attack on turn 2.1 and last damage on turn 13.8 on average (turn-limit games: 2.1 and 14.0). Turn-limit games end with 52.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m4-13-brief: first attack on turn 2.0 and last damage on turn 15.3 on average (turn-limit games: 2.0 and 15.0). Turn-limit games end with 70.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m4-13-full: first attack on turn 2.2 and last damage on turn 15.0 on average (turn-limit games: 2.1 and 15.3). Turn-limit games end with 69.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- m1-5-v310: A (brain11): join 432 (hit 0, fell 0), threatened 22 (hit 2, fell 0), free 366 (hit 0, fell 0). B (brain11): join 393 (hit 0, fell 0), threatened 21 (hit 0, fell 0), free 373 (hit 0, fell 0).
- m1-5-fort: A (brain11): join 432 (hit 0, fell 0), threatened 22 (hit 2, fell 0), free 366 (hit 0, fell 0). B (brain11): join 393 (hit 0, fell 0), threatened 21 (hit 0, fell 0), free 373 (hit 0, fell 0).
- m1-5-v311: A (brain11): join 432 (hit 0, fell 0), threatened 22 (hit 2, fell 0), free 366 (hit 0, fell 0). B (brain11): join 393 (hit 0, fell 0), threatened 21 (hit 0, fell 0), free 373 (hit 0, fell 0).
- m1-7-v310: A (brain11): join 485 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 302 (hit 0, fell 0). B (brain11): join 443 (hit 0, fell 0), threatened 16 (hit 1, fell 0), free 288 (hit 0, fell 0).
- m1-7-fort: A (brain11): join 485 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 302 (hit 0, fell 0). B (brain11): join 443 (hit 0, fell 0), threatened 16 (hit 1, fell 0), free 288 (hit 0, fell 0).
- m1-7-v311: A (brain11): join 485 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 302 (hit 0, fell 0). B (brain11): join 443 (hit 0, fell 0), threatened 16 (hit 1, fell 0), free 288 (hit 0, fell 0).
- m2-9: A (brain11): join 373 (hit 0, fell 0), threatened 15 (hit 1, fell 0), free 209 (hit 3, fell 2). B (brain11): join 408 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 217 (hit 1, fell 1).
- m2-13: A (brain11): join 341 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 313 (hit 1, fell 0). B (brain11): join 349 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 306 (hit 2, fell 2).
- m2-cav-9: A (brain11): join 191 (hit 0, fell 0), threatened 15 (hit 1, fell 0), free 20 (hit 0, fell 0). B (brain11): join 220 (hit 0, fell 0), threatened 12 (hit 1, fell 0), free 31 (hit 0, fell 0).
- m2-cav-13: A (brain11): join 65 (hit 0, fell 0), threatened 19 (hit 0, fell 0), free 15 (hit 0, fell 0). B (brain11): join 72 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 9 (hit 0, fell 0).
- m3-9: A (brain11): join 51 (hit 0, fell 0), threatened 16 (hit 2, fell 1), free 288 (hit 2, fell 2). B (brain11): join 855 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 58 (hit 0, fell 0).
- m3-13: A (brain11): join 86 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 499 (hit 0, fell 0). B (brain11): join 634 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 202 (hit 1, fell 1).
- m4-9-brief: A (brain11): join 383 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 185 (hit 3, fell 1). B (brain11): join 395 (hit 0, fell 0), threatened 14 (hit 1, fell 1), free 177 (hit 1, fell 0).
- m4-9-full: A (brain11): join 422 (hit 0, fell 0), threatened 12 (hit 2, fell 1), free 207 (hit 3, fell 2). B (brain11): join 400 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 217 (hit 1, fell 1).
- m4-13-brief: A (brain11): join 363 (hit 0, fell 0), threatened 7 (hit 2, fell 2), free 290 (hit 1, fell 1). B (brain11): join 332 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 326 (hit 1, fell 1).
- m4-13-full: A (brain11): join 337 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 306 (hit 1, fell 0). B (brain11): join 339 (hit 0, fell 0), threatened 5 (hit 1, fell 1), free 320 (hit 0, fell 0).

**Likely or proven:** m1-5-v310: a mirror, so the A/B split is a check on noise (+1.3 standard errors from even). m1-5-fort: a mirror, so the A/B split is a check on noise (+1.3 standard errors from even). m1-5-v311: a mirror, so the A/B split is a check on noise (+1.3 standard errors from even). m1-7-v310: a mirror, so the A/B split is a check on noise (+0.3 standard errors from even). m1-7-fort: a mirror, so the A/B split is a check on noise (+0.3 standard errors from even). m1-7-v311: a mirror, so the A/B split is a check on noise (+0.3 standard errors from even). m2-9: a mirror, so the A/B split is a check on noise (-1.8 standard errors from even). m2-13: a mirror, so the A/B split is a check on noise (-0.1 standard errors from even). m2-cav-9: a mirror, so the A/B split is a check on noise (-0.9 standard errors from even). m2-cav-13: a mirror, so the A/B split is a check on noise (-0.1 standard errors from even). m3-9: a mirror, so the A/B split is a check on noise (-27.3 standard errors from even). m3-13: a mirror, so the A/B split is a check on noise (-22.6 standard errors from even). m4-9-brief: a mirror, so the A/B split is a check on noise (-0.6 standard errors from even). m4-9-full: a mirror, so the A/B split is a check on noise (+0.7 standard errors from even). m4-13-brief: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). m4-13-full: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed 254H-NV9M-FTDP (m2-cav-9, game 722) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=254H-NV9M-FTDP&v=v3.25.00%2B012&rules=v3.11&format=s9&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=N&squad=cavalry)
- longest game (50 turns, turn limit, more pull damage): seed GPH6-4CT6-A5R4 (m2-13, game 840) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=GPH6-4CT6-A5R4&v=v3.25.00%2B012&rules=v3.11&format=s13&n=brain11&s=brain11&mixn=default&mixs=default&first=N)
