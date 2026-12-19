# health

**Question:** Do main's full checks still pass, and how do 20 games per format of the default brain against itself end?

**Answer:** passed: all 19 night checks

**Key table** (v4.07.00, 80 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain15 v brain15, blitz5, mixed | 20 | 11 | 7 | 0 | 0 | 2 | 80.0% | 0.0% | 10.0% | 10.0% | 0.0% | 14.55 | 33.3% |
| 7v7: brain15 v brain15, std7, mixed | 20 | 8 | 10 | 0 | 2 | 0 | 85.0% | 0.0% | 5.0% | 10.0% | 0.0% | 17.1 | 50.0% |
| 9v9: brain15 v brain15, s9, default | 20 | 9 | 11 | 0 | 0 | 0 | 95.0% | 0.0% | 5.0% | 0.0% | 0.0% | 13.8 | 65.0% |
| 13v13: brain15 v brain15, s13, default | 20 | 11 | 9 | 0 | 0 | 0 | 100.0% | 0.0% | 0.0% | 0.0% | 0.0% | 16.45 | 65.0% |

**Checks:** all 19 passed (`tables/checks.csv`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.4 and last damage on turn 14.2 on average (turn-limit games: 1.0 and 21.0). Turn-limit games end with 8.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.1 and last damage on turn 15.2 on average (turn-limit games: 2.0 and 15.5). Turn-limit games end with 39.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.6 and last damage on turn 13.8 on average (turn-limit games: - and -). Turn-limit games end with - side-turns without an attack or pull on average. - of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.3 and last damage on turn 16.4 on average (turn-limit games: - and -). Turn-limit games end with - side-turns without an attack or pull on average. - of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain15): join 12 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 5 (hit 0, fell 0). B (brain15): join 4 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 6 (hit 0, fell 0).
- 7v7: A (brain15): join 9 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 7 (hit 0, fell 0). B (brain15): join 11 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 6 (hit 0, fell 0).
- 9v9: A (brain15): join 7 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 6 (hit 0, fell 0). B (brain15): join 7 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 2 (hit 0, fell 0).
- 13v13: A (brain15): join 11 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 3 (hit 0, fell 0). B (brain15): join 7 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 3 (hit 0, fell 0).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (+0.9 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-0.9 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (-0.4 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed BLW2-THNP-SNRX (5v5, game 5) [watch](https://productofdefiance.github.io/Flagfall/?watch=BLW2-THNP-SNRX&v=v4.07.00&rules=v3.14&format=blitz5&n=brain15&s=brain15&mixn=mixed&mixs=mixed&first=S)
- longest game (47 turns, KO): seed VNRP-93FJ-A24A (13v13, game 3) [watch](https://productofdefiance.github.io/Flagfall/?watch=VNRP-93FJ-A24A&v=v4.07.00&rules=v3.14&format=s13&n=brain15&s=brain15&mixn=default&mixs=default&first=S)
