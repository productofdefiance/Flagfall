# health

**Question:** Do main's full checks still pass, and how do 20 games per format of the default brain against itself end?

**Answer:** passed: all 11 night checks

**Key table** (v4.01.01, 80 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain11 v brain11, blitz5, mixed | 20 | 6 | 5 | 6 | 3 | 0 | 55.0% | 0.0% | 0.0% | 45.0% | 0.0% | 17.15 | 54.5% |
| 7v7: brain11 v brain11, std7, mixed | 20 | 6 | 10 | 1 | 3 | 0 | 75.0% | 0.0% | 5.0% | 20.0% | 0.0% | 17.55 | 50.0% |
| 9v9: brain11 v brain11, s9, default | 20 | 10 | 8 | 1 | 1 | 0 | 85.0% | 0.0% | 5.0% | 10.0% | 10.0% | 17.25 | 44.4% |
| 13v13: brain11 v brain11, s13, default | 20 | 10 | 9 | 1 | 0 | 0 | 95.0% | 0.0% | 0.0% | 5.0% | 0.0% | 17.6 | 36.8% |

**Checks:** all 11 passed (`tables/checks.csv`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.4 and last damage on turn 9.2 on average (turn-limit games: 1.0 and 7.3). Turn-limit games end with 35.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.1 and last damage on turn 13.8 on average (turn-limit games: 2.3 and 16.0). Turn-limit games end with 38.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.1 and last damage on turn 14.6 on average (turn-limit games: 2.0 and 13.5). Turn-limit games end with 53.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.1 and last damage on turn 15.9 on average (turn-limit games: 2.0 and 16.0). Turn-limit games end with 69.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain11): join 12 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 6 (hit 0, fell 0). B (brain11): join 7 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 6 (hit 0, fell 0).
- 7v7: A (brain11): join 8 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 5 (hit 0, fell 0). B (brain11): join 12 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 3 (hit 0, fell 0).
- 9v9: A (brain11): join 10 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 4 (hit 0, fell 0). B (brain11): join 8 (hit 0, fell 0), threatened 3 (hit 2, fell 0), free 6 (hit 0, fell 0).
- 13v13: A (brain11): join 7 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 6 (hit 0, fell 0). B (brain11): join 7 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 8 (hit 0, fell 0).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (+0.9 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-1.3 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed E2BL-7YQZ-MFY8 (5v5, game 8) [watch](https://productofdefiance.github.io/Flagfall/?watch=E2BL-7YQZ-MFY8&v=v4.01.01&rules=v3.12&format=blitz5&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=N)
- longest game (50 turns, turn limit, more pull damage): seed BKR5-WK34-PWQX (13v13, game 14) [watch](https://productofdefiance.github.io/Flagfall/?watch=BKR5-WK34-PWQX&v=v4.01.01&rules=v3.12&format=s13&n=brain11&s=brain11&mixn=default&mixs=default&first=N)
