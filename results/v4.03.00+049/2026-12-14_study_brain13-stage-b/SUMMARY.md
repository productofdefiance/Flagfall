# brain13-stage-b

**Question:** Brief 049 Stage B (study, 1,000 games a line, v3.13, release-run squads, games 200 to 1,199 of the Stage A deals, so no game repeats Stage A): the default-brain bar. Brain 13 against Brain 12 head to head in all four formats (Brain 13 at 50% or better, less 2 standard errors); Brain 12 mirror against Brain 13 mirror at 5v5 and 7v7 (the 5v5 turn-limit share falls by 8 points or more; a lone holder against two or more units at the limit falls by half or more); each holder setting at 5v5 and 7v7, Brain 13 against Brain 13 with fortPull 0 and with loneHold 0 (a setting losing beyond 2 standard errors ships off). Holder lines at 9v9 and 13v13 and the settings-review lines are left at Stage A: they changed 4 or fewer games of 200 (14 for endWeight 10).

**Answer:** 12 matchups, 12000 games (per-matchup numbers in tables/outcomes.csv). A's share of games ranged from 48.3% (fortpull0-5) to 53.2% (h2h-13). Mirrors ended on the turn limit in 15.3% of games.

**Key table** (v4.03.00+049, 12000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| h2h-5: brain13 v brain12, blitz5, mixed | 1000 | 413 | 376 | 47 | 28 | 136 | 75.5% | 0.0% | 3.4% | 21.1% | 0.0% | 14.85 | 39.3% |
| h2h-7: brain13 v brain12, std7, mixed | 1000 | 441 | 438 | 53 | 24 | 44 | 85.1% | 0.1% | 2.7% | 12.1% | 0.1% | 16.68 | 50.3% |
| h2h-9: brain13 v brain12, s9, default | 1000 | 449 | 445 | 51 | 44 | 11 | 85.8% | 0.2% | 3.4% | 10.6% | 0.3% | 16.65 | 46.8% |
| h2h-13: brain13 v brain12, s13, default | 1000 | 500 | 444 | 23 | 15 | 18 | 92.1% | 0.1% | 2.2% | 5.6% | 0.1% | 17.73 | 32.6% |
| m12-5: brain12 v brain12, blitz5, mixed | 1000 | 382 | 364 | 41 | 33 | 180 | 72.8% | 0.1% | 1.7% | 25.4% | 0.4% | 14.47 | 39.4% |
| m13-5: brain13 v brain13, blitz5, mixed | 1000 | 449 | 443 | 43 | 36 | 29 | 84.6% | 0.1% | 4.5% | 10.8% | 0.1% | 14.39 | 35.9% |
| m12-7: brain12 v brain12, std7, mixed | 1000 | 405 | 436 | 40 | 37 | 82 | 81.5% | 0.3% | 2.3% | 15.9% | 0.4% | 16.89 | 49.2% |
| m13-7: brain13 v brain13, std7, mixed | 1000 | 450 | 458 | 32 | 31 | 29 | 87.6% | 0.1% | 3.1% | 9.2% | 0.1% | 16.86 | 49.7% |
| fortpull0-5: brain13 v brain13:fortPull=0, blitz5, mixed | 1000 | 427 | 453 | 32 | 41 | 47 | 83.1% | 0.0% | 4.9% | 12.0% | 0.0% | 14.79 | 36.6% |
| fortpull0-7: brain13 v brain13:fortPull=0, std7, mixed | 1000 | 445 | 470 | 37 | 27 | 21 | 88.4% | 0.1% | 3.0% | 8.5% | 0.2% | 16.66 | 50.0% |
| lonehold0-5: brain13 v brain13:loneHold=0, blitz5, mixed | 1000 | 425 | 454 | 36 | 39 | 46 | 82.9% | 0.0% | 5.0% | 12.1% | 0.0% | 14.79 | 36.8% |
| lonehold0-7: brain13 v brain13:loneHold=0, std7, mixed | 1000 | 445 | 471 | 35 | 28 | 21 | 88.5% | 0.1% | 3.0% | 8.4% | 0.1% | 16.66 | 50.1% |

**Checks:** all 73 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- h2h-5: first attack on turn 1.4 and last damage on turn 12.1 on average (turn-limit games: 1.3 and 12.0). Turn-limit games end with 26.3 side-turns without an attack or pull on average. 87.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- h2h-7: first attack on turn 2.2 and last damage on turn 14.6 on average (turn-limit games: 2.2 and 18.1). Turn-limit games end with 34.3 side-turns without an attack or pull on average. 83.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- h2h-9: first attack on turn 2.1 and last damage on turn 14.0 on average (turn-limit games: 2.1 and 15.4). Turn-limit games end with 49.7 side-turns without an attack or pull on average. 95.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- h2h-13: first attack on turn 2.0 and last damage on turn 16.3 on average (turn-limit games: 2.0 and 24.9). Turn-limit games end with 50.6 side-turns without an attack or pull on average. 83.9% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m12-5: first attack on turn 1.3 and last damage on turn 10.2 on average (turn-limit games: 1.2 and 8.1). Turn-limit games end with 34.2 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m13-5: first attack on turn 1.3 and last damage on turn 13.7 on average (turn-limit games: 1.3 and 19.0). Turn-limit games end with 12.3 side-turns without an attack or pull on average. 63.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m12-7: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.3 and 11.9). Turn-limit games end with 46.6 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- m13-7: first attack on turn 2.2 and last damage on turn 16.0 on average (turn-limit games: 2.3 and 25.4). Turn-limit games end with 19.7 side-turns without an attack or pull on average. 63.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- fortpull0-5: first attack on turn 1.4 and last damage on turn 14.2 on average (turn-limit games: 1.4 and 20.4). Turn-limit games end with 9.6 side-turns without an attack or pull on average. 63.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- fortpull0-7: first attack on turn 2.2 and last damage on turn 15.7 on average (turn-limit games: 2.2 and 24.2). Turn-limit games end with 22.0 side-turns without an attack or pull on average. 64.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- lonehold0-5: first attack on turn 1.4 and last damage on turn 14.2 on average (turn-limit games: 1.4 and 20.1). Turn-limit games end with 10.1 side-turns without an attack or pull on average. 62.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- lonehold0-7: first attack on turn 2.2 and last damage on turn 15.7 on average (turn-limit games: 2.2 and 23.8). Turn-limit games end with 22.8 side-turns without an attack or pull on average. 66.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- h2h-5: A (brain13): join 393 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 343 (hit 0, fell 0). B (brain12): join 422 (hit 0, fell 0), threatened 19 (hit 0, fell 0), free 318 (hit 0, fell 0).
- h2h-7: A (brain13): join 474 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 346 (hit 1, fell 1). B (brain12): join 474 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 308 (hit 0, fell 0).
- h2h-9: A (brain13): join 403 (hit 0, fell 0), threatened 9 (hit 1, fell 1), free 210 (hit 0, fell 0). B (brain12): join 379 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 181 (hit 2, fell 1).
- h2h-13: A (brain13): join 375 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 356 (hit 0, fell 0). B (brain12): join 340 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 293 (hit 1, fell 1).
- m12-5: A (brain12): join 416 (hit 0, fell 0), threatened 24 (hit 1, fell 1), free 353 (hit 0, fell 0). B (brain12): join 385 (hit 0, fell 0), threatened 32 (hit 3, fell 0), free 419 (hit 0, fell 0).
- m13-5: A (brain13): join 412 (hit 0, fell 0), threatened 5 (hit 1, fell 1), free 328 (hit 0, fell 0). B (brain13): join 397 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 381 (hit 0, fell 0).
- m12-7: A (brain12): join 473 (hit 0, fell 0), threatened 12 (hit 2, fell 2), free 307 (hit 1, fell 1). B (brain12): join 474 (hit 0, fell 0), threatened 12 (hit 1, fell 0), free 305 (hit 0, fell 0).
- m13-7: A (brain13): join 481 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 307 (hit 1, fell 1). B (brain13): join 482 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 302 (hit 0, fell 0).
- fortpull0-5: A (brain13): join 398 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 343 (hit 0, fell 0). B (brain13:fortPull=0): join 421 (hit 0, fell 0), threatened 17 (hit 0, fell 0), free 319 (hit 0, fell 0).
- fortpull0-7: A (brain13): join 479 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 344 (hit 1, fell 1). B (brain13:fortPull=0): join 472 (hit 0, fell 0), threatened 11 (hit 1, fell 0), free 308 (hit 0, fell 0).
- lonehold0-5: A (brain13): join 394 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 336 (hit 0, fell 0). B (brain13:loneHold=0): join 423 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 312 (hit 0, fell 0).
- lonehold0-7: A (brain13): join 479 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 344 (hit 1, fell 1). B (brain13:loneHold=0): join 473 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 309 (hit 0, fell 0).

**Likely or proven:** h2h-5: within noise (1.8 standard errors; F23 asks for 2+ at 1,000+ games before ruling). h2h-7: within noise (1.0 standard errors; F23 asks for 2+ at 1,000+ games before ruling). h2h-9: within noise (0.3 standard errors; F23 asks for 2+ at 1,000+ games before ruling). h2h-13: a real difference at this sample, 2.0 standard errors from even. m12-5: a mirror, so the A/B split is a check on noise (+0.8 standard errors from even). m13-5: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). m12-7: a mirror, so the A/B split is a check on noise (-0.9 standard errors from even). m13-7: a mirror, so the A/B split is a check on noise (-0.2 standard errors from even). fortpull0-5: within noise (-1.1 standard errors; F23 asks for 2+ at 1,000+ games before ruling). fortpull0-7: within noise (-0.5 standard errors; F23 asks for 2+ at 1,000+ games before ruling). lonehold0-5: within noise (-1.0 standard errors; F23 asks for 2+ at 1,000+ games before ruling). lonehold0-7: within noise (-0.6 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed V64P-47HM-9JWP (h2h-5, game 656) [watch](https://productofdefiance.github.io/Flagfall/pr/150/?watch=V64P-47HM-9JWP&v=v4.03.00%2B049&rules=v3.13&format=blitz5&n=brain13&s=brain12&mixn=mixed&mixs=mixed&first=N)
- longest game (50 turns, turn limit, more pull damage): seed FYKP-PJCQ-BNYY (h2h-13, game 120) [watch](https://productofdefiance.github.io/Flagfall/pr/150/?watch=FYKP-PJCQ-BNYY&v=v4.03.00%2B049&rules=v3.13&format=s13&n=brain13&s=brain12&mixn=default&mixs=default&first=N)
