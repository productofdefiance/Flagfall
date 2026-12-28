# quickdraw-weight-2

**Question:** Brief 069, F069-2: does the Editor's situational Quick Draw brace cost Brain 17 games on v3.18? quickDrawBrace 1.5 (a), counted only when the three conditions hold, against 0 (b), 400 games each at 7v7, 9v9 and 13v13 on quickdraw-weight's deals. Keep 1.5 in each format not below 50% of KO/TKO wins by 2 SE; 0 in any that is.

**Answer:** q15-7v7: brain17:quickDrawBrace=1.5 took 46.6% of games against brain17:quickDrawBrace=0 (decisive 168–198, tiebreak 14–11, draws 9); q15-9v9: brain17:quickDrawBrace=1.5 took 51.1% of games against brain17:quickDrawBrace=0 (decisive 194–182, tiebreak 8–11, draws 5); q15-13v13: brain17:quickDrawBrace=1.5 took 51.9% of games against brain17:quickDrawBrace=0 (decisive 198–186, tiebreak 9–6, draws 1).

**Key table** (v4.13.01+069, 1200 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| q15-7v7: brain17:quickDrawBrace=1.5 v brain17:quickDrawBrace=0, std7, mixed | 400 | 168 | 198 | 14 | 11 | 9 | 89.5% | 0.0% | 2.0% | 8.5% | 0.0% | 16.26 | 50.0% |
| q15-9v9: brain17:quickDrawBrace=1.5 v brain17:quickDrawBrace=0, s9, default | 400 | 194 | 182 | 8 | 11 | 5 | 91.3% | 0.3% | 2.5% | 6.0% | 0.3% | 16.51 | 36.4% |
| q15-13v13: brain17:quickDrawBrace=1.5 v brain17:quickDrawBrace=0, s13, default | 400 | 198 | 186 | 9 | 6 | 1 | 95.0% | 0.3% | 0.8% | 4.0% | 0.5% | 17.77 | 49.7% |

**Checks:** all 107 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- q15-7v7: first attack on turn 2.0 and last damage on turn 15.5 on average (turn-limit games: 2.1 and 26.0). Turn-limit games end with 18.5 side-turns without an attack or pull on average. 58.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- q15-9v9: first attack on turn 2.4 and last damage on turn 15.4 on average (turn-limit games: 2.4 and 21.0). Turn-limit games end with 38.3 side-turns without an attack or pull on average. 79.2% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- q15-13v13: first attack on turn 2.5 and last damage on turn 17.2 on average (turn-limit games: 2.4 and 35.8). Turn-limit games end with 28.8 side-turns without an attack or pull on average. 62.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- q15-7v7: A (brain17:quickDrawBrace=1.5): join 162 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 151 (hit 0, fell 0). B (brain17:quickDrawBrace=0): join 213 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 123 (hit 0, fell 0).
- q15-9v9: A (brain17:quickDrawBrace=1.5): join 162 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 60 (hit 1, fell 1). B (brain17:quickDrawBrace=0): join 157 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 69 (hit 0, fell 0).
- q15-13v13: A (brain17:quickDrawBrace=1.5): join 150 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 113 (hit 1, fell 0). B (brain17:quickDrawBrace=0): join 144 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 114 (hit 1, fell 1).

**Likely or proven:** q15-7v7: within noise (-1.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). q15-9v9: within noise (0.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). q15-13v13: within noise (0.8 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** F069-2

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed VPTR-5UKV-FVAW (q15-7v7, game 380) [watch](https://productofdefiance.github.io/Flagfall/pr/227/?watch=VPTR-5UKV-FVAW&v=v4.13.01%2B069&rules=v3.18&format=std7&n=brain17%3AquickDrawBrace%3D1.5&s=brain17%3AquickDrawBrace%3D0&mixn=mixed&mixs=mixed&first=N)
- longest game (50 turns, turn limit, more pull damage): seed HRC6-WSTP-L6Q9 (q15-13v13, game 240) [watch](https://productofdefiance.github.io/Flagfall/pr/227/?watch=HRC6-WSTP-L6Q9&v=v4.13.01%2B069&rules=v3.18&format=s13&n=brain17%3AquickDrawBrace%3D1.5&s=brain17%3AquickDrawBrace%3D0&mixn=default&mixs=default&first=N)
