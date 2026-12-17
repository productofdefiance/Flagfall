# health

**Question:** Do main's full checks still pass, and how do 20 games per format of the default brain against itself end?

**Answer:** passed: all 15 night checks

**Key table** (v4.04.01, 80 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain13 v brain13, blitz5, mixed | 20 | 11 | 7 | 0 | 0 | 2 | 80.0% | 0.0% | 10.0% | 10.0% | 0.0% | 14.35 | 33.3% |
| 7v7: brain13 v brain13, std7, mixed | 20 | 8 | 10 | 0 | 2 | 0 | 85.0% | 0.0% | 5.0% | 10.0% | 0.0% | 16.95 | 50.0% |
| 9v9: brain13 v brain13, s9, default | 20 | 8 | 8 | 2 | 1 | 1 | 80.0% | 0.0% | 0.0% | 20.0% | 0.0% | 19.15 | 62.5% |
| 13v13: brain13 v brain13, s13, default | 20 | 14 | 6 | 0 | 0 | 0 | 100.0% | 0.0% | 0.0% | 0.0% | 0.0% | 14.6 | 40.0% |

**Checks:** all 15 passed (`tables/checks.csv`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.4 and last damage on turn 13.9 on average (turn-limit games: 1.0 and 21.0). Turn-limit games end with 8.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.1 and last damage on turn 15.0 on average (turn-limit games: 2.0 and 15.5). Turn-limit games end with 39.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.1 and last damage on turn 13.3 on average (turn-limit games: 2.0 and 10.5). Turn-limit games end with 59.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.1 and last damage on turn 14.6 on average (turn-limit games: - and -). Turn-limit games end with - side-turns without an attack or pull on average. - of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain13): join 11 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 6 (hit 0, fell 0). B (brain13): join 4 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 6 (hit 0, fell 0).
- 7v7: A (brain13): join 9 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 7 (hit 0, fell 0). B (brain13): join 11 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 5 (hit 0, fell 0).
- 9v9: A (brain13): join 10 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 4 (hit 0, fell 0). B (brain13): join 8 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 15 (hit 0, fell 0).
- 13v13: A (brain13): join 9 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 0 (hit 0, fell 0). B (brain13): join 5 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 7 (hit 0, fell 0).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (+0.9 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-0.9 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (+0.2 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (+1.8 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed BLW2-THNP-SNRX (5v5, game 5) [watch](https://productofdefiance.github.io/Flagfall/?watch=BLW2-THNP-SNRX&v=v4.04.01&rules=v3.13&format=blitz5&n=brain13&s=brain13&mixn=mixed&mixs=mixed&first=S)
- longest game (40 turns, turn limit, more pull damage): seed 3ECZ-8PBU-8ST6 (9v9, game 3) [watch](https://productofdefiance.github.io/Flagfall/?watch=3ECZ-8PBU-8ST6&v=v4.04.01&rules=v3.13&format=s9&n=brain13&s=brain13&mixn=default&mixs=default&first=S)
