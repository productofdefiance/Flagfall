# skewer-v317-read

**Question:** Brief 068's bot minimum: does the unchanged Brain 17 fire Skewer now that the enemy next to it takes 1.5 times a normal hit (v3.17)? Default mirrors, 400 games a line, all four formats, v3.16 and v3.17 on the same deals. Pass: 50 or more Skewers fired over the four v3.17 lines (F40's bar), each worth at least 1.5 normal hits (sp_skewer_dmg / sp_skewer_normal). A shortfall doesn't block the merge: F40 then stays open for brief 067.

**Answer:** 8 matchups, 3200 games (per-matchup numbers in tables/outcomes.csv). Mirrors ended on the turn limit in 7.2% of games.

**Key table** (v4.12.00+068, 3200 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| v316-5v5: brain17 v brain17, blitz5, mixed | 400 | 194 | 176 | 7 | 6 | 17 | 88.5% | 0.0% | 4.0% | 7.5% | 0.0% | 13.98 | 31.4% |
| v317-5v5: brain17 v brain17, blitz5, mixed | 400 | 200 | 170 | 7 | 6 | 17 | 88.5% | 0.0% | 4.0% | 7.5% | 0.0% | 13.77 | 32.2% |
| v316-7v7: brain17 v brain17, std7, mixed | 400 | 182 | 180 | 14 | 18 | 6 | 86.0% | 0.5% | 4.0% | 9.5% | 0.5% | 16.44 | 51.9% |
| v317-7v7: brain17 v brain17, std7, mixed | 400 | 183 | 182 | 13 | 16 | 6 | 86.0% | 0.5% | 4.8% | 8.8% | 0.5% | 16.45 | 50.4% |
| v316-9v9: brain17 v brain17, s9, default | 400 | 195 | 171 | 13 | 16 | 5 | 90.3% | 0.5% | 0.8% | 8.5% | 0.5% | 17.4 | 35.3% |
| v317-9v9: brain17 v brain17, s9, default | 400 | 197 | 171 | 14 | 14 | 4 | 91.0% | 0.3% | 0.8% | 8.0% | 0.3% | 17.29 | 35.3% |
| v316-13v13: brain17 v brain17, s13, default | 400 | 190 | 193 | 5 | 9 | 3 | 93.8% | 0.0% | 2.0% | 4.3% | 0.0% | 17.95 | 47.0% |
| v317-13v13: brain17 v brain17, s13, default | 400 | 196 | 190 | 5 | 9 | 0 | 95.0% | 0.0% | 1.5% | 3.5% | 0.0% | 17.75 | 48.4% |

**Checks:** all 104 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- v316-5v5: first attack on turn 1.4 and last damage on turn 13.8 on average (turn-limit games: 1.4 and 22.2). Turn-limit games end with 6.0 side-turns without an attack or pull on average. 60.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v317-5v5: first attack on turn 1.4 and last damage on turn 13.5 on average (turn-limit games: 1.4 and 22.0). Turn-limit games end with 6.2 side-turns without an attack or pull on average. 60.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v316-7v7: first attack on turn 2.1 and last damage on turn 15.6 on average (turn-limit games: 2.1 and 25.6). Turn-limit games end with 19.3 side-turns without an attack or pull on average. 55.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v317-7v7: first attack on turn 2.1 and last damage on turn 15.5 on average (turn-limit games: 2.0 and 24.4). Turn-limit games end with 21.7 side-turns without an attack or pull on average. 60.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v316-9v9: first attack on turn 2.5 and last damage on turn 15.5 on average (turn-limit games: 2.4 and 18.1). Turn-limit games end with 44.2 side-turns without an attack or pull on average. 88.2% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v317-9v9: first attack on turn 2.5 and last damage on turn 15.5 on average (turn-limit games: 2.4 and 17.8). Turn-limit games end with 44.8 side-turns without an attack or pull on average. 90.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v316-13v13: first attack on turn 2.5 and last damage on turn 17.8 on average (turn-limit games: 2.4 and 45.7). Turn-limit games end with 8.9 side-turns without an attack or pull on average. 35.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v317-13v13: first attack on turn 2.5 and last damage on turn 17.6 on average (turn-limit games: 2.4 and 44.6). Turn-limit games end with 11.1 side-turns without an attack or pull on average. 35.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- v316-5v5: A (brain17): join 174 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 131 (hit 0, fell 0). B (brain17): join 134 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 127 (hit 0, fell 0).
- v317-5v5: A (brain17): join 174 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 132 (hit 0, fell 0). B (brain17): join 129 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 129 (hit 0, fell 0).
- v316-7v7: A (brain17): join 198 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 131 (hit 1, fell 1). B (brain17): join 202 (hit 0, fell 0), threatened 5 (hit 1, fell 1), free 125 (hit 0, fell 0).
- v317-7v7: A (brain17): join 186 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 129 (hit 1, fell 1). B (brain17): join 204 (hit 0, fell 0), threatened 5 (hit 1, fell 1), free 125 (hit 0, fell 0).
- v316-9v9: A (brain17): join 170 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 62 (hit 1, fell 1). B (brain17): join 148 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 71 (hit 1, fell 1).
- v317-9v9: A (brain17): join 172 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 66 (hit 1, fell 1). B (brain17): join 148 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 68 (hit 0, fell 0).
- v316-13v13: A (brain17): join 140 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 133 (hit 0, fell 0). B (brain17): join 138 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 120 (hit 0, fell 0).
- v317-13v13: A (brain17): join 142 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 132 (hit 0, fell 0). B (brain17): join 141 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 132 (hit 0, fell 0).

**Likely or proven:** v316-5v5: a mirror, so the A/B split is a check on noise (+1.0 standard errors from even). v317-5v5: a mirror, so the A/B split is a check on noise (+1.5 standard errors from even). v316-7v7: a mirror, so the A/B split is a check on noise (-0.1 standard errors from even). v317-7v7: a mirror, so the A/B split is a check on noise (-0.1 standard errors from even). v316-9v9: a mirror, so the A/B split is a check on noise (+1.0 standard errors from even). v317-9v9: a mirror, so the A/B split is a check on noise (+1.3 standard errors from even). v316-13v13: a mirror, so the A/B split is a check on noise (-0.3 standard errors from even). v317-13v13: a mirror, so the A/B split is a check on noise (+0.1 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** F40

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed NEP2-N4L6-GTHC (v316-5v5, game 173) [watch](https://productofdefiance.github.io/Flagfall/pr/219/?watch=NEP2-N4L6-GTHC&v=v4.12.00%2B068&rules=v3.16&format=blitz5&n=brain17&s=brain17&mixn=mixed&mixs=mixed&first=S)
- longest game (50 turns, turn limit, more pull damage): seed GCLN-PAWX-7PAL (v316-13v13, game 381) [watch](https://productofdefiance.github.io/Flagfall/pr/219/?watch=GCLN-PAWX-7PAL&v=v4.12.00%2B068&rules=v3.16&format=s13&n=brain17&s=brain17&mixn=default&mixs=default&first=S)
