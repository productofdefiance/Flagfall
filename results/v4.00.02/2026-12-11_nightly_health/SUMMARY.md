# health

**Question:** Do main's full checks still pass, and how do 20 games per format of the default brain against itself end?

**Answer:** passed: all 11 night checks

**Key table** (v4.00.02, 80 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain11 v brain11, blitz5, mixed | 20 | 8 | 3 | 4 | 5 | 0 | 55.0% | 0.0% | 0.0% | 45.0% | 0.0% | 17 | 54.5% |
| 7v7: brain11 v brain11, std7, mixed | 20 | 8 | 9 | 2 | 1 | 0 | 80.0% | 0.0% | 5.0% | 15.0% | 0.0% | 17 | 47.1% |
| 9v9: brain11 v brain11, s9, default | 20 | 10 | 8 | 1 | 1 | 0 | 85.0% | 0.0% | 5.0% | 10.0% | 10.0% | 17.25 | 44.4% |
| 13v13: brain11 v brain11, s13, default | 20 | 9 | 9 | 1 | 0 | 1 | 90.0% | 0.0% | 0.0% | 10.0% | 0.0% | 18.85 | 33.3% |

**Checks:** all 11 passed (`tables/checks.csv`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.4 and last damage on turn 9.4 on average (turn-limit games: 1.0 and 8.2). Turn-limit games end with 34.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.1 and last damage on turn 14.1 on average (turn-limit games: 2.3 and 15.7). Turn-limit games end with 39.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.1 and last damage on turn 14.6 on average (turn-limit games: 2.0 and 13.5). Turn-limit games end with 53.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.1 and last damage on turn 15.3 on average (turn-limit games: 2.0 and 14.0). Turn-limit games end with 73.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain11): join 13 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 6 (hit 0, fell 0). B (brain11): join 5 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 6 (hit 0, fell 0).
- 7v7: A (brain11): join 10 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 6 (hit 0, fell 0). B (brain11): join 10 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 6 (hit 0, fell 0).
- 9v9: A (brain11): join 10 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 4 (hit 0, fell 0). B (brain11): join 8 (hit 0, fell 0), threatened 3 (hit 2, fell 0), free 6 (hit 0, fell 0).
- 13v13: A (brain11): join 6 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 6 (hit 0, fell 0). B (brain11): join 6 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 7 (hit 0, fell 0).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (+0.9 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (+0.0 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (+0.2 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed BLW2-THNP-SNRX (5v5, game 5) [watch](https://productofdefiance.github.io/Flagfall/?watch=BLW2-THNP-SNRX&v=v4.00.02&rules=v3.11&format=blitz5&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=S)
- longest game (50 turns, turn limit, draw): seed BZA4-8T6M-CQ5D (13v13, game 0) [watch](https://productofdefiance.github.io/Flagfall/?watch=BZA4-8T6M-CQ5D&v=v4.00.02&rules=v3.11&format=s13&n=brain11&s=brain11&mixn=default&mixs=default&first=N)
