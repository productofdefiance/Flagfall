# cavalry-bar-screen

**Question:** Bot minimum, screen stage (Brief 012): does Brain 11 with its Cavalry knowledge (cav.taught 1) beat Brain 11 that plays riders like foot units (cav.taught 0) on v3.11, 200 games per format, sides and move order swapped half the time? And the rates (Charge, Breakaway, braces, vaults, Trample, Pursuit) with both sides taught, on the balanced 9v9 and 13v13 lineups and the Cavalry-heavy 9v9 (HC HC LC HM HA HR).

**Answer:** bar-9: brain11 took 47.3% of games against brain11:taught=0 (decisive 82–90, tiebreak 11–14, draws 3); bar-13: brain11 took 51.2% of games against brain11:taught=0 (decisive 96–91, tiebreak 6–6, draws 1); rates-9: mirror, 12.0% ended on the turn limit, A/B 98–101; rates-13: mirror, 6.5% ended on the turn limit, A/B 104–93; rates-heavy-9: mirror, 11.5% ended on the turn limit, A/B 92–108.

**Key table** (v3.25.00+012, 1000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| bar-9: brain11 v brain11:taught=0, s9, default | 200 | 82 | 90 | 11 | 14 | 3 | 82.5% | 0.5% | 3.0% | 14.0% | 0.5% | 17.48 | 50.6% |
| bar-13: brain11 v brain11:taught=0, s13, default | 200 | 96 | 91 | 6 | 6 | 1 | 91.5% | 1.0% | 1.0% | 6.5% | 1.0% | 16.96 | 24.6% |
| rates-9: brain11 v brain11, s9, default | 200 | 88 | 88 | 10 | 13 | 1 | 85.5% | 0.0% | 2.5% | 12.0% | 0.0% | 17 | 46.6% |
| rates-13: brain11 v brain11, s13, default | 200 | 101 | 86 | 3 | 7 | 3 | 92.0% | 0.0% | 1.5% | 6.5% | 0.0% | 17.44 | 33.2% |
| rates-heavy-9: brain11 v brain11, s9, mixed | 200 | 82 | 95 | 10 | 13 | 0 | 86.0% | 0.0% | 2.5% | 11.5% | 0.0% | 16.45 | 67.8% |

**Checks:** all 62 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- bar-9: first attack on turn 2.1 and last damage on turn 13.8 on average (turn-limit games: 2.0 and 13.7). Turn-limit games end with 53.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bar-13: first attack on turn 2.0 and last damage on turn 14.6 on average (turn-limit games: 2.0 and 13.7). Turn-limit games end with 73.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- rates-9: first attack on turn 2.1 and last damage on turn 13.9 on average (turn-limit games: 2.1 and 14.3). Turn-limit games end with 52.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- rates-13: first attack on turn 2.0 and last damage on turn 15.1 on average (turn-limit games: 2.0 and 14.2). Turn-limit games end with 71.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- rates-heavy-9: first attack on turn 2.2 and last damage on turn 13.5 on average (turn-limit games: 2.2 and 14.3). Turn-limit games end with 51.6 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- bar-9: A (brain11): join 66 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 38 (hit 0, fell 0). B (brain11:taught=0): join 81 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 39 (hit 1, fell 1).
- bar-13: A (brain11): join 77 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 46 (hit 2, fell 2). B (brain11:taught=0): join 55 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 51 (hit 0, fell 0).
- rates-9: A (brain11): join 81 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 33 (hit 0, fell 0). B (brain11): join 81 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 34 (hit 0, fell 0).
- rates-13: A (brain11): join 75 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 60 (hit 0, fell 0). B (brain11): join 66 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 85 (hit 0, fell 0).
- rates-heavy-9: A (brain11): join 61 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 21 (hit 0, fell 0). B (brain11): join 73 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 26 (hit 0, fell 0).

**Likely or proven:** bar-9: within noise (-0.8 standard errors; F23 asks for 2+ at 1,000+ games before ruling). bar-13: within noise (0.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). rates-9: a mirror, so the A/B split is a check on noise (-0.2 standard errors from even). rates-13: a mirror, so the A/B split is a check on noise (+0.8 standard errors from even). rates-heavy-9: a mirror, so the A/B split is a check on noise (-1.1 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (9 turns, KO): seed PBHX-K8U8-DLYL (bar-9, game 140) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=PBHX-K8U8-DLYL&v=v3.25.00%2B012&rules=v3.11&format=s9&n=brain11&s=brain11%3Ataught%3D0&mixn=default&mixs=default&first=N)
- longest game (50 turns, turn limit, more pull damage): seed W36W-C3HV-VMT8 (bar-13, game 0) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=W36W-C3HV-VMT8&v=v3.25.00%2B012&rules=v3.11&format=s13&n=brain11&s=brain11%3Ataught%3D0&mixn=default&mixs=default&first=N)
