# first-mover-9v9-v316

**Question:** Why did the 9v9 first mover fall on v3.16? Brief 055's release run gives the first mover 35.7% of decisive games in the 9v9 default mirror (1,000 games), against 46.0 to 48.1% in three runs on v3.15 (zone 45 to 55%). Brain 17 mirrors at 9v9, nine lines on one deal set, 1,000 games each: v3.15's default squad; v3.16 with each of the six foot units in the slot riders at 1.5 UC opened (Light Melee is the shipped default); and the shipped squad with Heavy Cavalry back at 25 HP, and with Charge's ride back at v3.15's cost and length. Reads: first mover's share of decisive games, turn-limit share, first unit lost. Question: does another ninth unit bring 9v9 back into the zone, and if none does, which rider change moved it? No default changes from this; one SE is about 1.6 points.

**Answer:** 9 matchups, 9000 games (per-matchup numbers in tables/outcomes.csv). Mirrors ended on the turn limit in 7.4% of games.

**Key table** (v4.12.00+pr215, 9000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| v315-default: brain17 v brain17, s9, default | 1000 | 421 | 492 | 37 | 35 | 15 | 89.7% | 0.2% | 1.4% | 8.7% | 0.2% | 17.47 | 45.6% |
| v316-lm: brain17 v brain17, s9, default | 1000 | 463 | 456 | 35 | 29 | 17 | 88.6% | 0.2% | 3.1% | 8.1% | 0.2% | 17.73 | 34.9% |
| v316-hm: brain17 v brain17, s9, default | 1000 | 440 | 482 | 40 | 25 | 13 | 89.5% | 0.3% | 2.4% | 7.8% | 0.3% | 17.28 | 41.4% |
| v316-ha: brain17 v brain17, s9, default | 1000 | 441 | 465 | 40 | 37 | 17 | 88.6% | 0.2% | 1.8% | 9.4% | 0.2% | 19.09 | 36.5% |
| v316-hr: brain17 v brain17, s9, default | 1000 | 482 | 467 | 24 | 21 | 6 | 91.7% | 0.4% | 2.8% | 5.1% | 0.5% | 17.18 | 33.1% |
| v316-lr: brain17 v brain17, s9, default | 1000 | 489 | 463 | 20 | 24 | 4 | 92.2% | 0.1% | 2.9% | 4.8% | 0.1% | 17.02 | 31.6% |
| v316-la: brain17 v brain17, s9, default | 1000 | 482 | 435 | 46 | 26 | 11 | 86.9% | 0.2% | 4.6% | 8.3% | 0.3% | 18.29 | 46.8% |
| v316-lm-hp25: brain17 v brain17, s9, default | 1000 | 462 | 459 | 29 | 38 | 12 | 90.0% | 0.1% | 2.0% | 7.9% | 0.1% | 16.83 | 30.3% |
| v316-lm-oldcharge: brain17 v brain17, s9, default | 1000 | 503 | 431 | 29 | 27 | 10 | 90.6% | 0.1% | 2.7% | 6.6% | 0.1% | 17.2 | 29.9% |

**Stalls** (`tables/stall.csv`):
- v315-default: first attack on turn 2.5 and last damage on turn 15.8 on average (turn-limit games: 2.4 and 20.7). Turn-limit games end with 39.0 side-turns without an attack or pull on average. 80.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v316-lm: first attack on turn 2.4 and last damage on turn 16.3 on average (turn-limit games: 2.4 and 22.2). Turn-limit games end with 36.2 side-turns without an attack or pull on average. 77.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v316-hm: first attack on turn 2.5 and last damage on turn 16.1 on average (turn-limit games: 2.5 and 25.0). Turn-limit games end with 30.5 side-turns without an attack or pull on average. 67.9% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v316-ha: first attack on turn 2.5 and last damage on turn 17.3 on average (turn-limit games: 2.5 and 21.2). Turn-limit games end with 38.1 side-turns without an attack or pull on average. 76.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v316-hr: first attack on turn 2.5 and last damage on turn 16.3 on average (turn-limit games: 2.5 and 22.8). Turn-limit games end with 34.7 side-turns without an attack or pull on average. 76.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v316-lr: first attack on turn 2.1 and last damage on turn 16.3 on average (turn-limit games: 2.1 and 25.4). Turn-limit games end with 29.6 side-turns without an attack or pull on average. 64.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v316-la: first attack on turn 2.6 and last damage on turn 16.8 on average (turn-limit games: 2.6 and 22.1). Turn-limit games end with 36.1 side-turns without an attack or pull on average. 75.9% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v316-lm-hp25: first attack on turn 2.5 and last damage on turn 15.1 on average (turn-limit games: 2.5 and 17.7). Turn-limit games end with 45.0 side-turns without an attack or pull on average. 87.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v316-lm-oldcharge: first attack on turn 2.4 and last damage on turn 16.0 on average (turn-limit games: 2.4 and 21.4). Turn-limit games end with 37.7 side-turns without an attack or pull on average. 78.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- v315-default: A (brain17): join 336 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 154 (hit 0, fell 0). B (brain17): join 405 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 149 (hit 2, fell 2).
- v316-lm: A (brain17): join 391 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 175 (hit 1, fell 1). B (brain17): join 389 (hit 1, fell 0), threatened 8 (hit 0, fell 0), free 187 (hit 1, fell 1).
- v316-hm: A (brain17): join 361 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 210 (hit 1, fell 1). B (brain17): join 387 (hit 0, fell 0), threatened 2 (hit 1, fell 1), free 212 (hit 1, fell 1).
- v316-ha: A (brain17): join 374 (hit 0, fell 0), threatened 3 (hit 1, fell 1), free 273 (hit 0, fell 0). B (brain17): join 398 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 314 (hit 1, fell 1).
- v316-hr: A (brain17): join 405 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 159 (hit 2, fell 2). B (brain17): join 378 (hit 0, fell 0), threatened 6 (hit 1, fell 1), free 149 (hit 2, fell 1).
- v316-lr: A (brain17): join 387 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 126 (hit 1, fell 1). B (brain17): join 358 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 118 (hit 0, fell 0).
- v316-la: A (brain17): join 400 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 184 (hit 2, fell 2). B (brain17): join 358 (hit 0, fell 0), threatened 10 (hit 1, fell 0), free 206 (hit 0, fell 0).
- v316-lm-hp25: A (brain17): join 410 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 180 (hit 1, fell 1). B (brain17): join 431 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 218 (hit 0, fell 0).
- v316-lm-oldcharge: A (brain17): join 397 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 183 (hit 0, fell 0). B (brain17): join 353 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 177 (hit 1, fell 1).

**Likely or proven:** v315-default: a mirror, so the A/B split is a check on noise (-2.2 standard errors from even). v316-lm: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). v316-hm: a mirror, so the A/B split is a check on noise (-0.9 standard errors from even). v316-ha: a mirror, so the A/B split is a check on noise (-0.7 standard errors from even). v316-hr: a mirror, so the A/B split is a check on noise (+0.6 standard errors from even). v316-lr: a mirror, so the A/B split is a check on noise (+0.7 standard errors from even). v316-la: a mirror, so the A/B split is a check on noise (+2.1 standard errors from even). v316-lm-hp25: a mirror, so the A/B split is a check on noise (-0.2 standard errors from even). v316-lm-oldcharge: a mirror, so the A/B split is a check on noise (+2.3 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed XAVV-45SR-DPF6 (v316-lm-hp25, game 645) [watch](https://productofdefiance.github.io/Flagfall/pr/215/?watch=XAVV-45SR-DPF6&v=v4.12.00%2Bpr215&rules=v3.16&format=s9&n=brain17&s=brain17&mixn=default&mixs=default&first=S&ln=HC.LC.HM.HA.HR.LR.LA.LM&ls=HC.LC.HM.HA.HR.LR.LA.LM&set=cards.HC.hp%3A25)
- longest game (40 turns, turn limit, more pull damage): seed WP3J-X7B3-U385 (v315-default, game 80) [watch](https://productofdefiance.github.io/Flagfall/pr/215/?watch=WP3J-X7B3-U385&v=v4.12.00%2Bpr215&rules=v3.15&format=s9&n=brain17&s=brain17&mixn=default&mixs=default&first=N)
