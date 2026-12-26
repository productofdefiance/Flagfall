# release-v4-12-00

**Question:** v4.12.00's final exam: how do games end with the default brain (Brain 17 (Breakaway weave)) against itself, newest rule set v3.16, 1,000 games per format?

**Answer:** 5v5: mirror, 9.2% ended on the turn limit, A/B 480–488; 7v7: mirror, 10.3% ended on the turn limit, A/B 469–501; 9v9: mirror, 7.6% ended on the turn limit, A/B 501–486; 13v13: mirror, 4.6% ended on the turn limit, A/B 496–500.

**Key table** (v4.12.00, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain17 v brain17, blitz5, mixed | 1000 | 454 | 454 | 26 | 34 | 32 | 86.7% | 0.0% | 4.1% | 9.2% | 0.1% | 13.95 | 34.9% |
| 7v7: brain17 v brain17, std7, mixed | 1000 | 443 | 454 | 26 | 47 | 30 | 86.0% | 0.3% | 3.4% | 10.3% | 0.5% | 17.23 | 47.8% |
| 9v9: brain17 v brain17, s9, default | 1000 | 468 | 456 | 33 | 30 | 13 | 90.6% | 0.1% | 1.7% | 7.6% | 0.1% | 17.23 | 34.4% |
| 13v13: brain17 v brain17, s13, default | 1000 | 474 | 480 | 22 | 20 | 4 | 94.1% | 0.2% | 1.1% | 4.6% | 0.3% | 17.87 | 50.0% |

**Checks:** all 101 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.4 and last damage on turn 13.5 on average (turn-limit games: 1.4 and 20.3). Turn-limit games end with 9.7 side-turns without an attack or pull on average. 56.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.1 and last damage on turn 15.9 on average (turn-limit games: 2.1 and 22.3). Turn-limit games end with 25.8 side-turns without an attack or pull on average. 74.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9: first attack on turn 2.4 and last damage on turn 15.8 on average (turn-limit games: 2.4 and 20.5). Turn-limit games end with 39.3 side-turns without an attack or pull on average. 82.9% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13: first attack on turn 2.5 and last damage on turn 17.1 on average (turn-limit games: 2.4 and 33.8). Turn-limit games end with 32.7 side-turns without an attack or pull on average. 54.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- 5v5: A (brain17): join 381 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 344 (hit 1, fell 0). B (brain17): join 412 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 345 (hit 0, fell 0).
- 7v7: A (brain17): join 461 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 354 (hit 1, fell 1). B (brain17): join 499 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 350 (hit 4, fell 2).
- 9v9: A (brain17): join 398 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 182 (hit 1, fell 1). B (brain17): join 397 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 173 (hit 0, fell 0).
- 13v13: A (brain17): join 353 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 332 (hit 2, fell 1). B (brain17): join 359 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 322 (hit 1, fell 1).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-0.3 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-1.0 standard errors from even). 9v9: a mirror, so the A/B split is a check on noise (+0.5 standard errors from even). 13v13: a mirror, so the A/B split is a check on noise (-0.1 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed H4L6-ZKBZ-F4RN (5v5, game 260) [watch](https://productofdefiance.github.io/Flagfall/?watch=H4L6-ZKBZ-F4RN&v=v4.12.00&rules=v3.16&format=blitz5&n=brain17&s=brain17&mixn=mixed&mixs=mixed&first=N)
- longest game (50 turns, turn limit, more pull damage): seed CTPJ-M3SV-FFNS (13v13, game 940) [watch](https://productofdefiance.github.io/Flagfall/?watch=CTPJ-M3SV-FFNS&v=v4.12.00&rules=v3.16&format=s13&n=brain17&s=brain17&mixn=default&mixs=default&first=N)
