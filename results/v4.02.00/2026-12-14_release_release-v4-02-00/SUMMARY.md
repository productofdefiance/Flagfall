# release-v4-02-00

**Question:** v4.02.00's final exam: how do games end with the default brain (Brain 12 (Cavalry tuning)) against itself, newest rule set v3.12, 1,000 games per format?

**Answer:** 5v5: mirror, 26.2% ended on the turn limit, A/B 501–483; 7v7: mirror, 16.0% ended on the turn limit, A/B 508–480; 9v9: mirror, 9.3% ended on the turn limit, A/B 498–498; 13v13: mirror, 6.9% ended on the turn limit, A/B 488–504.

**Key table** (v4.02.00, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain12 v brain12, blitz5, mixed | 1000 | 370 | 368 | 131 | 115 | 16 | 71.8% | 0.2% | 1.8% | 26.2% | 0.2% | 14.66 | 40.9% |
| 7v7: brain12 v brain12, std7, mixed | 1000 | 428 | 412 | 80 | 68 | 12 | 80.9% | 0.2% | 2.9% | 16.0% | 0.4% | 17.03 | 48.6% |
| 9v9: brain12 v brain12, s9, default | 1000 | 451 | 456 | 47 | 42 | 4 | 87.9% | 0.4% | 2.4% | 9.3% | 0.6% | 16.24 | 47.2% |
| 13v13: brain12 v brain12, s13, default | 1000 | 461 | 470 | 27 | 34 | 8 | 91.6% | 0.3% | 1.2% | 6.9% | 0.4% | 17.75 | 31.5% |

**Checks:** all 68 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.3 and last damage on turn 10.2 on average (turn-limit games: 1.2 and 8.2). Turn-limit games end with 34.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.2 and last damage on turn 13.4 on average (turn-limit games: 2.2 and 12.3). Turn-limit games end with 46.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.1 and last damage on turn 13.8 on average (turn-limit games: 2.1 and 14.1). Turn-limit games end with 52.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.0 and last damage on turn 15.4 on average (turn-limit games: 2.0 and 15.5). Turn-limit games end with 69.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain12): join 371 (hit 0, fell 0), threatened 26 (hit 0, fell 0), free 394 (hit 1, fell 1). B (brain12): join 425 (hit 0, fell 0), threatened 34 (hit 0, fell 0), free 401 (hit 1, fell 1).
- 7v7: A (brain12): join 452 (hit 0, fell 0), threatened 16 (hit 1, fell 1), free 333 (hit 1, fell 0). B (brain12): join 481 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 346 (hit 2, fell 1).
- 9v9: A (brain12): join 382 (hit 0, fell 0), threatened 10 (hit 1, fell 0), free 168 (hit 1, fell 1). B (brain12): join 395 (hit 0, fell 0), threatened 9 (hit 1, fell 1), free 231 (hit 3, fell 2).
- 13v13: A (brain12): join 337 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 311 (hit 2, fell 2). B (brain12): join 340 (hit 0, fell 0), threatened 9 (hit 1, fell 0), free 288 (hit 1, fell 1).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (+0.6 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (+0.9 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (+0.0 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (-0.5 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed FEM4-QKKL-EDFN (5v5, game 921) [watch](https://productofdefiance.github.io/Flagfall/?watch=FEM4-QKKL-EDFN&v=v4.02.00&rules=v3.12&format=blitz5&n=brain12&s=brain12&mixn=mixed&mixs=mixed&first=S)
- longest game (50 turns, turn limit, fewer beings lost): seed 8S3J-L3PU-DTDT (13v13, game 460) [watch](https://productofdefiance.github.io/Flagfall/?watch=8S3J-L3PU-DTDT&v=v4.02.00&rules=v3.12&format=s13&n=brain12&s=brain12&mixn=default&mixs=default&first=N)
