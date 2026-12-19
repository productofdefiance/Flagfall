# evade-holding-settings

**Question:** Brief 059 settings review: Brain 16 with holdEvade 2 (every Evade held until no other unit can act) against Brain 15, head to head, v3.14, default lineups, every format, 400 games a line (200 per side), on the screen's deals (holdEvade 0 is Brain 15 itself, so the screen's own lines read 1 against 0). Share of decisive games (KO/TKO) for brain A, tiebreak wins apart. A screen: gaps under about 4 points are noise (F23).

**Answer:** hold2-5: brain16:holdEvade=2 took 52.3% of games against brain15 (decisive 189–170, tiebreak 14–15, draws 12); hold2-7: brain16:holdEvade=2 took 57.0% of games against brain15 (decisive 211–162, tiebreak 12–5, draws 10); hold2-9: brain16:holdEvade=2 took 46.4% of games against brain15 (decisive 169–203, tiebreak 14–9, draws 5); hold2-13: brain16:holdEvade=2 took 45.9% of games against brain15 (decisive 176–207, tiebreak 6–8, draws 3).

**Key table** (v4.08.00+059, 1600 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| hold2-5: brain16:holdEvade=2 v brain15, blitz5, default | 400 | 189 | 170 | 14 | 15 | 12 | 86.3% | 0.0% | 3.5% | 10.3% | 0.0% | 14.28 | 37.6% |
| hold2-7: brain16:holdEvade=2 v brain15, std7, default | 400 | 211 | 162 | 12 | 5 | 10 | 89.3% | 0.0% | 4.0% | 6.8% | 0.0% | 16.34 | 52.8% |
| hold2-9: brain16:holdEvade=2 v brain15, s9, default | 400 | 169 | 203 | 14 | 9 | 5 | 89.5% | 0.5% | 3.0% | 7.0% | 0.5% | 17.72 | 51.9% |
| hold2-13: brain16:holdEvade=2 v brain15, s13, default | 400 | 176 | 207 | 6 | 8 | 3 | 93.5% | 0.3% | 2.0% | 4.3% | 0.3% | 17.82 | 47.3% |

**Checks:** all 85 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- hold2-5: first attack on turn 1.4 and last damage on turn 13.8 on average (turn-limit games: 1.5 and 19.9). Turn-limit games end with 10.4 side-turns without an attack or pull on average. 53.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- hold2-7: first attack on turn 2.1 and last damage on turn 15.7 on average (turn-limit games: 2.1 and 25.7). Turn-limit games end with 19.0 side-turns without an attack or pull on average. 74.1% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- hold2-9: first attack on turn 2.4 and last damage on turn 16.2 on average (turn-limit games: 2.4 and 18.0). Turn-limit games end with 44.6 side-turns without an attack or pull on average. 89.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- hold2-13: first attack on turn 2.4 and last damage on turn 16.9 on average (turn-limit games: 2.5 and 29.1). Turn-limit games end with 42.2 side-turns without an attack or pull on average. 70.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- hold2-5: A (brain16:holdEvade=2): join 169 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 119 (hit 0, fell 0). B (brain15): join 182 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 147 (hit 0, fell 0).
- hold2-7: A (brain16:holdEvade=2): join 227 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 101 (hit 0, fell 0). B (brain15): join 158 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 138 (hit 0, fell 0).
- hold2-9: A (brain16:holdEvade=2): join 136 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 54 (hit 0, fell 0). B (brain15): join 152 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 65 (hit 2, fell 2).
- hold2-13: A (brain16:holdEvade=2): join 116 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 109 (hit 0, fell 0). B (brain15): join 129 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 116 (hit 1, fell 1).

**Likely or proven:** hold2-5: within noise (0.9 standard errors; F23 asks for 2+ at 1,000+ games before ruling). hold2-7: a real difference at this sample, 2.8 standard errors from even. hold2-9: within noise (-1.5 standard errors; F23 asks for 2+ at 1,000+ games before ruling). hold2-13: within noise (-1.7 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed G4M2-5JES-6XSV (hold2-5, game 20) [watch](https://productofdefiance.github.io/Flagfall/pr/180/?watch=G4M2-5JES-6XSV&v=v4.08.00%2B059&rules=v3.14&format=blitz5&n=brain16%3AholdEvade%3D2&s=brain15&mixn=default&mixs=default&first=N)
- longest game (50 turns, turn limit, more pull damage): seed DFQ3-3MSS-GF9W (hold2-13, game 81) [watch](https://productofdefiance.github.io/Flagfall/pr/180/?watch=DFQ3-3MSS-GF9W&v=v4.08.00%2B059&rules=v3.14&format=s13&n=brain16%3AholdEvade%3D2&s=brain15&mixn=default&mixs=default&first=S)
