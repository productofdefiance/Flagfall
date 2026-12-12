# release-v4-01-00

**Question:** v4.01.00's final exam: how do games end with the default brain (Brain 11 (fort flag)) against itself, newest rule set v3.12, 1,000 games per format?

**Answer:** 5v5: mirror, 31.9% ended on the turn limit, A/B 476–496; 7v7: mirror, 16.8% ended on the turn limit, A/B 463–520; 9v9: mirror, 9.2% ended on the turn limit, A/B 466–529; 13v13: mirror, 6.5% ended on the turn limit, A/B 475–517.

**Key table** (v4.01.00, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain11 v brain11, blitz5, mixed | 1000 | 333 | 348 | 143 | 148 | 28 | 66.7% | 0.1% | 1.3% | 31.9% | 0.6% | 15.66 | 43.3% |
| 7v7: brain11 v brain11, std7, mixed | 1000 | 394 | 438 | 69 | 82 | 17 | 80.5% | 0.2% | 2.5% | 16.8% | 0.3% | 17.06 | 48.6% |
| 9v9: brain11 v brain11, s9, default | 1000 | 424 | 484 | 42 | 45 | 5 | 87.0% | 0.2% | 3.6% | 9.2% | 0.2% | 16.53 | 47.8% |
| 13v13: brain11 v brain11, s13, default | 1000 | 450 | 485 | 25 | 32 | 8 | 92.7% | 0.1% | 0.7% | 6.5% | 0.1% | 17.45 | 29.5% |

**Checks:** all 63 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.3 and last damage on turn 10.2 on average (turn-limit games: 1.2 and 7.8). Turn-limit games end with 34.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.2 and last damage on turn 13.1 on average (turn-limit games: 2.3 and 11.6). Turn-limit games end with 47.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.1 and last damage on turn 14.1 on average (turn-limit games: 2.2 and 13.5). Turn-limit games end with 53.6 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.0 and last damage on turn 15.2 on average (turn-limit games: 2.0 and 15.1). Turn-limit games end with 70.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain11): join 432 (hit 0, fell 0), threatened 30 (hit 2, fell 1), free 400 (hit 3, fell 0). B (brain11): join 447 (hit 0, fell 0), threatened 39 (hit 1, fell 0), free 429 (hit 0, fell 0).
- 7v7: A (brain11): join 452 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 340 (hit 1, fell 1). B (brain11): join 500 (hit 0, fell 0), threatened 12 (hit 1, fell 1), free 312 (hit 1, fell 0).
- 9v9: A (brain11): join 375 (hit 0, fell 0), threatened 12 (hit 0, fell 0), free 237 (hit 0, fell 0). B (brain11): join 418 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 181 (hit 2, fell 2).
- 13v13: A (brain11): join 328 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 333 (hit 0, fell 0). B (brain11): join 357 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 303 (hit 1, fell 1).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-0.6 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-1.8 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (-2.0 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (-1.3 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed R3UZ-DARF-AK4Z (5v5, game 648) [watch](https://productofdefiance.github.io/Flagfall/?watch=R3UZ-DARF-AK4Z&v=v4.01.00&rules=v3.12&format=blitz5&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=N)
- longest game (50 turns, turn limit, fewer beings lost): seed HVYN-ALQX-3SYV (13v13, game 600) [watch](https://productofdefiance.github.io/Flagfall/?watch=HVYN-ALQX-3SYV&v=v4.01.00&rules=v3.12&format=s13&n=brain11&s=brain11&mixn=default&mixs=default&first=N)
