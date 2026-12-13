# cavtune-arcpair-sizes-screen

**Question:** Brief 043 Stage A item 3, the chosen arcPair (0) at 7v7, 9v9 and 13v13: brain11:arcPair=0 against Brain 11, v3.12, default lineups, 400 games each (200 per side), to show it costs nothing there. Arc Hit warm-ups (warmups). A screen: gaps under about 4 points are noise (F23).

**Answer:** arcpair0-7: brain11:arcPair=0 took 45.4% of games against brain11 (decisive 147–187, tiebreak 33–30, draws 3); arcpair0-9: brain11:arcPair=0 took 55.5% of games against brain11 (decisive 198–169, tiebreak 23–8, draws 2); arcpair0-13: brain11:arcPair=0 took 46.4% of games against brain11 (decisive 174–204, tiebreak 11–10, draws 1).

**Key table** (v4.01.00+043, 1200 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| arcpair0-7: brain11:arcPair=0 v brain11, std7, default | 400 | 147 | 187 | 33 | 30 | 3 | 82.0% | 0.5% | 1.0% | 16.5% | 0.8% | 16.94 | 49.4% |
| arcpair0-9: brain11:arcPair=0 v brain11, s9, default | 400 | 198 | 169 | 23 | 8 | 2 | 86.0% | 0.5% | 5.3% | 8.3% | 0.5% | 16.07 | 50.4% |
| arcpair0-13: brain11:arcPair=0 v brain11, s13, default | 400 | 174 | 204 | 11 | 10 | 1 | 92.5% | 0.0% | 2.0% | 5.5% | 0.3% | 17.19 | 32.5% |

**Checks:** all 64 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- arcpair0-7: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.2 and 12.0). Turn-limit games end with 46.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- arcpair0-9: first attack on turn 2.1 and last damage on turn 14.0 on average (turn-limit games: 2.2 and 14.7). Turn-limit games end with 51.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- arcpair0-13: first attack on turn 2.0 and last damage on turn 15.3 on average (turn-limit games: 2.0 and 15.1). Turn-limit games end with 70.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- arcpair0-7: A (brain11:arcPair=0): join 159 (hit 1, fell 0), threatened 5 (hit 0, fell 0), free 109 (hit 2, fell 2). B (brain11): join 196 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 135 (hit 1, fell 0).
- arcpair0-9: A (brain11:arcPair=0): join 166 (hit 0, fell 0), threatened 4 (hit 1, fell 1), free 78 (hit 1, fell 1). B (brain11): join 149 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 61 (hit 0, fell 0).
- arcpair0-13: A (brain11:arcPair=0): join 129 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 152 (hit 0, fell 0). B (brain11): join 153 (hit 0, fell 0), threatened 3 (hit 1, fell 0), free 141 (hit 0, fell 0).

**Likely or proven:** arcpair0-7: within noise (-1.9 standard errors; F23 asks for 2+ at 1,000+ games before ruling). arcpair0-9: a real difference at this sample, 2.2 standard errors from even. arcpair0-13: within noise (-1.5 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed HH7H-LZQ7-MCFC (arcpair0-9, game 245) [watch](https://productofdefiance.github.io/Flagfall/pr/129/?watch=HH7H-LZQ7-MCFC&v=v4.01.00%2B043&rules=v3.12&format=s9&n=brain11%3AarcPair%3D0&s=brain11&mixn=default&mixs=default&first=S)
- longest game (50 turns, turn limit, more pull damage): seed JE3M-728X-QSE3 (arcpair0-13, game 241) [watch](https://productofdefiance.github.io/Flagfall/pr/129/?watch=JE3M-728X-QSE3&v=v4.01.00%2B043&rules=v3.12&format=s13&n=brain11%3AarcPair%3D0&s=brain11&mixn=default&mixs=default&first=S)
