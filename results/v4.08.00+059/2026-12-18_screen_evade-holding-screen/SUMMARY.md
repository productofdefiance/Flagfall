# evade-holding-screen

**Question:** Brief 059 screen: Brain 16 (Brain 15 plus holdEvade 1) against Brain 15, head to head, v3.14, default lineups, all four formats, 400 games a line (200 per side). Share of decisive games (KO/TKO) for Brain 16, tiebreak wins apart. Evade counts per side (banked, evadehold), Light units lost (light), side-turn times (timing). A screen: gaps under about 4 points are noise (F23).

**Answer:** h2h-5: brain16 took 51.9% of games against brain15 (decisive 190–172, tiebreak 9–12, draws 17); h2h-7: brain16 took 57.6% of games against brain15 (decisive 216–159, tiebreak 8–4, draws 13); h2h-9: brain16 took 55.1% of games against brain15 (decisive 213–166, tiebreak 6–12, draws 3); h2h-13: brain16 took 55.9% of games against brain15 (decisive 217–166, tiebreak 6–10, draws 1).

**Key table** (v4.08.00+059, 1600 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| h2h-5: brain16 v brain15, blitz5, default | 400 | 190 | 172 | 9 | 12 | 17 | 86.8% | 0.3% | 3.5% | 9.5% | 0.3% | 14.27 | 36.5% |
| h2h-7: brain16 v brain15, std7, default | 400 | 216 | 159 | 8 | 4 | 13 | 91.0% | 0.0% | 2.8% | 6.3% | 0.0% | 16.09 | 45.6% |
| h2h-9: brain16 v brain15, s9, default | 400 | 213 | 166 | 6 | 12 | 3 | 90.5% | 0.0% | 4.3% | 5.3% | 0.0% | 16.94 | 53.8% |
| h2h-13: brain16 v brain15, s13, default | 400 | 217 | 166 | 6 | 10 | 1 | 94.5% | 1.0% | 0.3% | 4.3% | 1.0% | 17.86 | 49.1% |

**Checks:** all 85 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- h2h-5: first attack on turn 1.4 and last damage on turn 13.8 on average (turn-limit games: 1.5 and 19.7). Turn-limit games end with 10.9 side-turns without an attack or pull on average. 65.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- h2h-7: first attack on turn 2.1 and last damage on turn 15.5 on average (turn-limit games: 2.1 and 24.9). Turn-limit games end with 20.8 side-turns without an attack or pull on average. 84.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- h2h-9: first attack on turn 2.3 and last damage on turn 15.8 on average (turn-limit games: 2.0 and 17.9). Turn-limit games end with 44.6 side-turns without an attack or pull on average. 90.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- h2h-13: first attack on turn 2.3 and last damage on turn 17.6 on average (turn-limit games: 2.6 and 44.1). Turn-limit games end with 12.3 side-turns without an attack or pull on average. 35.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- h2h-5: A (brain16): join 159 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 121 (hit 0, fell 0). B (brain15): join 187 (hit 0, fell 0), threatened 1 (hit 1, fell 1), free 141 (hit 0, fell 0).
- h2h-7: A (brain16): join 215 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 111 (hit 0, fell 0). B (brain15): join 156 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 140 (hit 0, fell 0).
- h2h-9: A (brain16): join 166 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 51 (hit 0, fell 0). B (brain15): join 132 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 57 (hit 0, fell 0).
- h2h-13: A (brain16): join 140 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 92 (hit 2, fell 2). B (brain15): join 109 (hit 0, fell 0), threatened 4 (hit 1, fell 1), free 132 (hit 1, fell 1).

**Likely or proven:** h2h-5: within noise (0.8 standard errors; F23 asks for 2+ at 1,000+ games before ruling). h2h-7: a real difference at this sample, 3.1 standard errors from even. h2h-9: a real difference at this sample, 2.1 standard errors from even. h2h-13: a real difference at this sample, 2.3 standard errors from even. Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed G4M2-5JES-6XSV (h2h-5, game 20) [watch](https://productofdefiance.github.io/Flagfall/pr/180/?watch=G4M2-5JES-6XSV&v=v4.08.00%2B059&rules=v3.14&format=blitz5&n=brain16&s=brain15&mixn=default&mixs=default&first=N)
- longest game (50 turns, turn limit, more pull damage): seed NN87-WYUW-9KAM (h2h-13, game 101) [watch](https://productofdefiance.github.io/Flagfall/pr/180/?watch=NN87-WYUW-9KAM&v=v4.08.00%2B059&rules=v3.14&format=s13&n=brain16&s=brain15&mixn=default&mixs=default&first=S)
