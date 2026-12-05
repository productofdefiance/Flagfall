# brain11-study

**Question:** Brief 040 Measurements 2, 5 and 6 (v3.10, corrected threat reading, fortFlag 400): Brain 11 against Brain 10 at 1,000 games per format (sides and move order balanced; KO, TKO, tiebreak wins and draws apart), and Brain 11 mirrors against Brain 10 mirrors on the same deals at 1,000 games per format: the baseline table (turn-limit share, holder KO, pull KO, TKO, tiebreak wins, draws, pulls, first mover's share), holder sorties, and side-turn work.

**Answer:** h2h5: brain11 took 52.3% of games against brain10 (decisive 378–351, tiebreak 136–116, draws 19); mirror5-brain10: mirror, 27.9% ended on the turn limit, A/B 496–488; mirror5-brain11: mirror, 31.6% ended on the turn limit, A/B 497–486; h2h7: brain11 took 50.2% of games against brain10 (decisive 435–408, tiebreak 56–78, draws 23); mirror7-brain10: mirror, 13.4% ended on the turn limit, A/B 512–475; mirror7-brain11: mirror, 14.8% ended on the turn limit, A/B 512–475.

**Key table** (v3.24.00+040, 6000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| h2h5: brain11 v brain10, blitz5, mixed | 1000 | 378 | 351 | 136 | 116 | 19 | 35.9% | 29.9% | 7.1% | 27.1% | 30.2% | 14.79 | 37.6% |
| mirror5-brain10: brain10 v brain10, blitz5, mixed | 1000 | 362 | 359 | 134 | 129 | 16 | 5.2% | 56.5% | 10.4% | 27.9% | 56.6% | 14.97 | 37.2% |
| mirror5-brain11: brain11 v brain11, blitz5, mixed | 1000 | 341 | 343 | 156 | 143 | 17 | 67.2% | 0.2% | 1.0% | 31.6% | 0.3% | 15.34 | 39.3% |
| h2h7: brain11 v brain10, std7, mixed | 1000 | 435 | 408 | 56 | 78 | 23 | 41.6% | 32.4% | 10.3% | 15.7% | 32.5% | 16.84 | 47.6% |
| mirror7-brain10: brain10 v brain10, std7, mixed | 1000 | 444 | 422 | 68 | 53 | 13 | 4.1% | 65.4% | 17.1% | 13.4% | 65.4% | 16.27 | 50.0% |
| mirror7-brain11: brain11 v brain11, std7, mixed | 1000 | 435 | 417 | 77 | 58 | 13 | 83.4% | 0.0% | 1.8% | 14.8% | 0.2% | 16.65 | 50.1% |

**Checks:** all 59 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- h2h5: first attack on turn 1.3 and last damage on turn 10.2 on average (turn-limit games: 1.3 and 8.1). Turn-limit games end with 34.2 side-turns without an attack or pull on average. 99.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- mirror5-brain10: first attack on turn 1.3 and last damage on turn 10.2 on average (turn-limit games: 1.3 and 7.9). Turn-limit games end with 34.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- mirror5-brain11: first attack on turn 1.3 and last damage on turn 9.9 on average (turn-limit games: 1.3 and 7.9). Turn-limit games end with 34.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- h2h7: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.3 and 11.6). Turn-limit games end with 47.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- mirror7-brain10: first attack on turn 2.2 and last damage on turn 13.1 on average (turn-limit games: 2.2 and 11.7). Turn-limit games end with 47.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- mirror7-brain11: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.2 and 11.8). Turn-limit games end with 46.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- h2h5: A (brain11): join 431 (hit 0, fell 0), threatened 30 (hit 2, fell 0), free 359 (hit 1, fell 0). B (brain10): join 353 (hit 0, fell 0), threatened 379 (hit 299, fell 299), free 4 (hit 0, fell 0).
- mirror5-brain10: A (brain10): join 428 (hit 0, fell 0), threatened 366 (hit 279, fell 278), free 2 (hit 0, fell 0). B (brain10): join 403 (hit 0, fell 0), threatened 356 (hit 287, fell 287), free 1 (hit 0, fell 0).
- mirror5-brain11: A (brain11): join 433 (hit 0, fell 0), threatened 34 (hit 3, fell 2), free 361 (hit 0, fell 0). B (brain11): join 407 (hit 0, fell 0), threatened 28 (hit 0, fell 0), free 398 (hit 0, fell 0).
- h2h7: A (brain11): join 469 (hit 0, fell 0), threatened 20 (hit 0, fell 0), free 306 (hit 0, fell 0). B (brain10): join 485 (hit 0, fell 0), threatened 420 (hit 325, fell 324), free 16 (hit 0, fell 0).
- mirror7-brain10: A (brain10): join 469 (hit 0, fell 0), threatened 404 (hit 323, fell 323), free 11 (hit 0, fell 0). B (brain10): join 443 (hit 0, fell 0), threatened 432 (hit 331, fell 331), free 19 (hit 0, fell 0).
- mirror7-brain11: A (brain11): join 479 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 272 (hit 1, fell 0). B (brain11): join 448 (hit 0, fell 0), threatened 12 (hit 1, fell 0), free 318 (hit 0, fell 0).

**Likely or proven:** h2h5: within noise (1.5 standard errors; F23 asks for 2+ at 1,000+ games before ruling). mirror5-brain10: a mirror, so the A/B split is a check on noise (+0.3 standard errors from even). mirror5-brain11: a mirror, so the A/B split is a check on noise (+0.3 standard errors from even). h2h7: within noise (0.2 standard errors; F23 asks for 2+ at 1,000+ games before ruling). mirror7-brain10: a mirror, so the A/B split is a check on noise (+1.2 standard errors from even). mirror7-brain11: a mirror, so the A/B split is a check on noise (+1.2 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed J5EX-UWBA-23D9 (mirror5-brain10, game 791) [watch](https://productofdefiance.github.io/Flagfall/pr/107/?watch=J5EX-UWBA-23D9&v=v3.24.00%2B040&rules=v3.10&format=blitz5&n=brain10&s=brain10&mixn=mixed&mixs=mixed&first=S)
- longest game (35 turns, turn limit, fewer beings lost): seed FMCP-FY4M-J8HD (h2h7, game 0) [watch](https://productofdefiance.github.io/Flagfall/pr/107/?watch=FMCP-FY4M-J8HD&v=v3.24.00%2B040&rules=v3.10&format=std7&n=brain11&s=brain10&mixn=mixed&mixs=mixed&first=N)
