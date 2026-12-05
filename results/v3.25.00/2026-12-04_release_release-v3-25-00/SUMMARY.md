# release-v3-25-00

**Question:** v3.25.00's final exam: how do games end with the default brain (Brain 11 (fort flag)) against itself, newest rule set v3.10, 1,000 games per format?

**Answer:** 5v5: mirror, 29.3% ended on the turn limit, A/B 483–498; 7v7: mirror, 18.3% ended on the turn limit, A/B 462–525.

**Key table** (v3.25.00, 2000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain11 v brain11, blitz5, mixed | 1000 | 344 | 363 | 139 | 135 | 19 | 68.4% | 0.1% | 2.2% | 29.3% | 0.1% | 15.03 | 43.3% |
| 7v7: brain11 v brain11, std7, mixed | 1000 | 385 | 432 | 77 | 93 | 13 | 79.9% | 0.0% | 1.8% | 18.3% | 0.0% | 17.27 | 48.6% |

**Checks:** all 59 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.4 and last damage on turn 10.1 on average (turn-limit games: 1.3 and 8.1). Turn-limit games end with 34.2 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.2 and last damage on turn 13.1 on average (turn-limit games: 2.2 and 12.0). Turn-limit games end with 46.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain11): join 377 (hit 0, fell 0), threatened 21 (hit 0, fell 0), free 354 (hit 1, fell 1). B (brain11): join 416 (hit 0, fell 0), threatened 18 (hit 0, fell 0), free 357 (hit 0, fell 0).
- 7v7: A (brain11): join 434 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 298 (hit 0, fell 0). B (brain11): join 494 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 293 (hit 0, fell 0).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-0.5 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-2.0 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed MHCE-QFPY-2L8F (5v5, game 280) [watch](https://productofdefiance.github.io/Flagfall/?watch=MHCE-QFPY-2L8F&v=v3.25.00&rules=v3.10&format=blitz5&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=N)
- longest game (35 turns, turn limit, more pull damage): seed AEMK-2LYB-KXST (7v7, game 160) [watch](https://productofdefiance.github.io/Flagfall/?watch=AEMK-2LYB-KXST&v=v3.25.00&rules=v3.10&format=std7&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=N)
