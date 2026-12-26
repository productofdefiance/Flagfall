# health

**Question:** Do main's full checks still pass, and how do 20 games per format of the default brain against itself end?

**Answer:** passed: all 24 night checks

**Key table** (v4.12.00, 80 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain17 v brain17, blitz5, mixed | 20 | 10 | 7 | 0 | 1 | 2 | 75.0% | 0.0% | 10.0% | 15.0% | 0.0% | 15.15 | 41.2% |
| 7v7: brain17 v brain17, std7, mixed | 20 | 12 | 5 | 0 | 1 | 2 | 80.0% | 0.0% | 5.0% | 15.0% | 0.0% | 17.1 | 41.2% |
| 9v9: brain17 v brain17, s9, default | 20 | 10 | 7 | 1 | 2 | 0 | 80.0% | 0.0% | 5.0% | 15.0% | 0.0% | 19.2 | 35.3% |
| 13v13: brain17 v brain17, s13, default | 20 | 11 | 8 | 1 | 0 | 0 | 95.0% | 0.0% | 0.0% | 5.0% | 0.0% | 16.75 | 52.6% |

**Checks:** all 24 passed (`tables/checks.csv`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.4 and last damage on turn 14.1 on average (turn-limit games: 1.0 and 17.7). Turn-limit games end with 15.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.0 and last damage on turn 13.3 on average (turn-limit games: 2.0 and 10.0). Turn-limit games end with 50.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.5 and last damage on turn 15.6 on average (turn-limit games: 2.3 and 16.0). Turn-limit games end with 48.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.5 and last damage on turn 16.8 on average (turn-limit games: 3.0 and 50.0). Turn-limit games end with 0.0 side-turns without an attack or pull on average. 0.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain17): join 10 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 4 (hit 0, fell 0). B (brain17): join 5 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 6 (hit 0, fell 0).
- 7v7: A (brain17): join 10 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 5 (hit 0, fell 0). B (brain17): join 5 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 10 (hit 0, fell 0).
- 9v9: A (brain17): join 10 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 3 (hit 0, fell 0). B (brain17): join 10 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 3 (hit 0, fell 0).
- 13v13: A (brain17): join 9 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 4 (hit 0, fell 0). B (brain17): join 5 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 9 (hit 0, fell 0).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (+1.3 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (+0.9 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed 9UHD-PZYR-34BF (5v5, game 13) [watch](https://productofdefiance.github.io/Flagfall/?watch=9UHD-PZYR-34BF&v=v4.12.00&rules=v3.16&format=blitz5&n=brain17&s=brain17&mixn=mixed&mixs=mixed&first=S)
- longest game (50 turns, turn limit, more pull damage): seed CTAR-TUXB-4U2J (13v13, game 5) [watch](https://productofdefiance.github.io/Flagfall/?watch=CTAR-TUXB-4U2J&v=v4.12.00&rules=v3.16&format=s13&n=brain17&s=brain17&mixn=default&mixs=default&first=S)
