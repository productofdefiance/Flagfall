# cavtune-fort-screen

**Question:** Brief 043 Stage A 4 (F040-3): fort defence, each setting alone against Brain 11, v3.12, 5v5 and 7v7, 400 games (200 per side) on the same deals: model.fortBrace 0.5, 1 and 2 (2 is beyond the brief: in the test position 1 doesn't make the holder brace, 2 does) and model.fortGuard 0.5 and 1; a Brain 11 mirror on the same deals for the fort-deaths baseline. Wanted: holder KOs on its flag down, games not lost elsewhere instead, free sorties (holder_sorties) not frozen. A screen: gaps under about 4 points are noise (F23).

**Answer:** 12 matchups, 4800 games (per-matchup numbers in tables/outcomes.csv). A's share of games ranged from 48.4% (b05-7) to 48.6% (b05-5). Mirrors ended on the turn limit in 24.5% of games.

**Key table** (v4.01.00+043, 4800 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| b05-5: brain11:fortBrace=0.5 v brain11, blitz5, default | 400 | 130 | 145 | 58 | 54 | 13 | 66.5% | 0.0% | 2.3% | 31.3% | 0.0% | 15.54 | 45.8% |
| b1-5: brain11:fortBrace=1 v brain11, blitz5, default | 400 | 130 | 145 | 58 | 54 | 13 | 66.5% | 0.0% | 2.3% | 31.3% | 0.0% | 15.54 | 45.8% |
| b2-5: brain11:fortBrace=2 v brain11, blitz5, default | 400 | 130 | 145 | 58 | 54 | 13 | 66.5% | 0.0% | 2.3% | 31.3% | 0.0% | 15.59 | 45.8% |
| g05-5: brain11:fortGuard=0.5 v brain11, blitz5, default | 400 | 130 | 145 | 58 | 54 | 13 | 66.5% | 0.0% | 2.3% | 31.3% | 0.0% | 15.54 | 45.8% |
| g1-5: brain11:fortGuard=1 v brain11, blitz5, default | 400 | 130 | 145 | 58 | 54 | 13 | 66.5% | 0.0% | 2.3% | 31.3% | 0.0% | 15.54 | 45.8% |
| mirror-5: brain11 v brain11, blitz5, default | 400 | 130 | 145 | 58 | 54 | 13 | 66.5% | 0.0% | 2.3% | 31.3% | 0.0% | 15.54 | 45.8% |
| b05-7: brain11:fortBrace=0.5 v brain11, std7, default | 400 | 157 | 172 | 34 | 32 | 5 | 79.8% | 0.0% | 2.5% | 17.8% | 0.0% | 17.3 | 55.0% |
| b1-7: brain11:fortBrace=1 v brain11, std7, default | 400 | 157 | 171 | 34 | 33 | 5 | 79.5% | 0.0% | 2.5% | 18.0% | 0.0% | 17.38 | 54.9% |
| b2-7: brain11:fortBrace=2 v brain11, std7, default | 400 | 157 | 171 | 34 | 33 | 5 | 79.5% | 0.0% | 2.5% | 18.0% | 0.0% | 17.43 | 54.9% |
| g05-7: brain11:fortGuard=0.5 v brain11, std7, default | 400 | 157 | 172 | 34 | 32 | 5 | 79.8% | 0.0% | 2.5% | 17.8% | 0.0% | 17.3 | 55.0% |
| g1-7: brain11:fortGuard=1 v brain11, std7, default | 400 | 157 | 172 | 34 | 32 | 5 | 79.8% | 0.0% | 2.5% | 17.8% | 0.0% | 17.3 | 55.0% |
| mirror-7: brain11 v brain11, std7, default | 400 | 157 | 172 | 34 | 32 | 5 | 79.8% | 0.0% | 2.5% | 17.8% | 0.0% | 17.3 | 55.0% |

**Checks:** all 64 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- b05-5: first attack on turn 1.4 and last damage on turn 10.2 on average (turn-limit games: 1.2 and 7.8). Turn-limit games end with 34.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- b1-5: first attack on turn 1.4 and last damage on turn 10.2 on average (turn-limit games: 1.2 and 7.8). Turn-limit games end with 34.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- b2-5: first attack on turn 1.4 and last damage on turn 10.2 on average (turn-limit games: 1.2 and 7.8). Turn-limit games end with 34.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- g05-5: first attack on turn 1.4 and last damage on turn 10.2 on average (turn-limit games: 1.2 and 7.8). Turn-limit games end with 34.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- g1-5: first attack on turn 1.4 and last damage on turn 10.2 on average (turn-limit games: 1.2 and 7.8). Turn-limit games end with 34.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- mirror-5: first attack on turn 1.4 and last damage on turn 10.2 on average (turn-limit games: 1.2 and 7.8). Turn-limit games end with 34.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- b05-7: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.2 and 11.8). Turn-limit games end with 46.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- b1-7: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.2 and 11.8). Turn-limit games end with 46.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- b2-7: first attack on turn 2.2 and last damage on turn 13.3 on average (turn-limit games: 2.2 and 11.8). Turn-limit games end with 46.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- g05-7: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.2 and 11.8). Turn-limit games end with 46.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- g1-7: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.2 and 11.8). Turn-limit games end with 46.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- mirror-7: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.2 and 11.8). Turn-limit games end with 46.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- b05-5: A (brain11:fortBrace=0.5): join 173 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 140 (hit 0, fell 0). B (brain11): join 167 (hit 0, fell 0), threatened 14 (hit 0, fell 0), free 163 (hit 0, fell 0).
- b1-5: A (brain11:fortBrace=1): join 173 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 140 (hit 0, fell 0). B (brain11): join 167 (hit 0, fell 0), threatened 14 (hit 0, fell 0), free 163 (hit 0, fell 0).
- b2-5: A (brain11:fortBrace=2): join 173 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 140 (hit 0, fell 0). B (brain11): join 167 (hit 0, fell 0), threatened 14 (hit 0, fell 0), free 163 (hit 0, fell 0).
- g05-5: A (brain11:fortGuard=0.5): join 173 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 140 (hit 0, fell 0). B (brain11): join 167 (hit 0, fell 0), threatened 14 (hit 0, fell 0), free 163 (hit 0, fell 0).
- g1-5: A (brain11:fortGuard=1): join 173 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 140 (hit 0, fell 0). B (brain11): join 167 (hit 0, fell 0), threatened 14 (hit 0, fell 0), free 163 (hit 0, fell 0).
- mirror-5: A (brain11): join 173 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 140 (hit 0, fell 0). B (brain11): join 167 (hit 0, fell 0), threatened 14 (hit 0, fell 0), free 163 (hit 0, fell 0).
- b05-7: A (brain11:fortBrace=0.5): join 165 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 129 (hit 0, fell 0). B (brain11): join 200 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 122 (hit 0, fell 0).
- b1-7: A (brain11:fortBrace=1): join 165 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 129 (hit 0, fell 0). B (brain11): join 200 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 121 (hit 0, fell 0).
- b2-7: A (brain11:fortBrace=2): join 165 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 129 (hit 0, fell 0). B (brain11): join 200 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 121 (hit 0, fell 0).
- g05-7: A (brain11:fortGuard=0.5): join 165 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 129 (hit 0, fell 0). B (brain11): join 200 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 122 (hit 0, fell 0).
- g1-7: A (brain11:fortGuard=1): join 165 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 129 (hit 0, fell 0). B (brain11): join 200 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 122 (hit 0, fell 0).
- mirror-7: A (brain11): join 165 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 129 (hit 0, fell 0). B (brain11): join 200 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 122 (hit 0, fell 0).

**Likely or proven:** b05-5: within noise (-0.5 standard errors; F23 asks for 2+ at 1,000+ games before ruling). b1-5: within noise (-0.5 standard errors; F23 asks for 2+ at 1,000+ games before ruling). b2-5: within noise (-0.5 standard errors; F23 asks for 2+ at 1,000+ games before ruling). g05-5: within noise (-0.5 standard errors; F23 asks for 2+ at 1,000+ games before ruling). g1-5: within noise (-0.5 standard errors; F23 asks for 2+ at 1,000+ games before ruling). mirror-5: a mirror, so the A/B split is a check on noise (-0.5 standard errors from even). b05-7: within noise (-0.6 standard errors; F23 asks for 2+ at 1,000+ games before ruling). b1-7: within noise (-0.6 standard errors; F23 asks for 2+ at 1,000+ games before ruling). b2-7: within noise (-0.6 standard errors; F23 asks for 2+ at 1,000+ games before ruling). g05-7: within noise (-0.6 standard errors; F23 asks for 2+ at 1,000+ games before ruling). g1-7: within noise (-0.6 standard errors; F23 asks for 2+ at 1,000+ games before ruling). mirror-7: a mirror, so the A/B split is a check on noise (-0.6 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed 6RF2-VWMP-RK6D (b05-5, game 52) [watch](https://productofdefiance.github.io/Flagfall/pr/129/?watch=6RF2-VWMP-RK6D&v=v4.01.00%2B043&rules=v3.12&format=blitz5&n=brain11%3AfortBrace%3D0.5&s=brain11&mixn=default&mixs=default&first=N)
- longest game (35 turns, turn limit, more pull damage): seed N8BP-5SDV-YS9U (b05-7, game 60) [watch](https://productofdefiance.github.io/Flagfall/pr/129/?watch=N8BP-5SDV-YS9U&v=v4.01.00%2B043&rules=v3.12&format=std7&n=brain11%3AfortBrace%3D0.5&s=brain11&mixn=default&mixs=default&first=N)
