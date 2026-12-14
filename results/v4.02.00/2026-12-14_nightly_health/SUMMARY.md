# health

**Question:** Do main's full checks still pass, and how do 20 games per format of the default brain against itself end?

**Answer:** passed: all 12 night checks

**Key table** (v4.02.00, 80 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain12 v brain12, blitz5, mixed | 20 | 9 | 5 | 3 | 3 | 0 | 70.0% | 0.0% | 0.0% | 30.0% | 0.0% | 14.5 | 42.9% |
| 7v7: brain12 v brain12, std7, mixed | 20 | 8 | 9 | 1 | 2 | 0 | 80.0% | 0.0% | 5.0% | 15.0% | 0.0% | 17.1 | 47.1% |
| 9v9: brain12 v brain12, s9, default | 20 | 8 | 8 | 2 | 1 | 1 | 80.0% | 0.0% | 0.0% | 20.0% | 5.0% | 19 | 62.5% |
| 13v13: brain12 v brain12, s13, default | 20 | 14 | 6 | 0 | 0 | 0 | 100.0% | 0.0% | 0.0% | 0.0% | 0.0% | 14.6 | 40.0% |

**Checks:** all 12 passed (`tables/checks.csv`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.4 and last damage on turn 9.3 on average (turn-limit games: 1.0 and 7.8). Turn-limit games end with 35.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.1 and last damage on turn 14.0 on average (turn-limit games: 2.3 and 14.3). Turn-limit games end with 42.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.1 and last damage on turn 13.1 on average (turn-limit games: 2.0 and 10.5). Turn-limit games end with 59.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.1 and last damage on turn 14.6 on average (turn-limit games: - and -). Turn-limit games end with - side-turns without an attack or pull on average. - of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain12): join 11 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 6 (hit 0, fell 0). B (brain12): join 4 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 6 (hit 0, fell 0).
- 7v7: A (brain12): join 9 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 7 (hit 0, fell 0). B (brain12): join 11 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 6 (hit 0, fell 0).
- 9v9: A (brain12): join 9 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 4 (hit 0, fell 0). B (brain12): join 8 (hit 0, fell 0), threatened 1 (hit 1, fell 0), free 15 (hit 0, fell 0).
- 13v13: A (brain12): join 9 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 0 (hit 0, fell 0). B (brain12): join 5 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 7 (hit 0, fell 0).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (+0.9 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-0.4 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (+0.2 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (+1.8 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed BLW2-THNP-SNRX (5v5, game 5) [watch](https://productofdefiance.github.io/Flagfall/?watch=BLW2-THNP-SNRX&v=v4.02.00&rules=v3.12&format=blitz5&n=brain12&s=brain12&mixn=mixed&mixs=mixed&first=S)
- longest game (40 turns, turn limit, more pull damage): seed 3ECZ-8PBU-8ST6 (9v9, game 3) [watch](https://productofdefiance.github.io/Flagfall/?watch=3ECZ-8PBU-8ST6&v=v4.02.00&rules=v3.12&format=s9&n=brain12&s=brain12&mixn=default&mixs=default&first=S)
