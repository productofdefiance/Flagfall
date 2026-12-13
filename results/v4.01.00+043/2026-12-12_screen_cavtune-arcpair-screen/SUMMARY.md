# cavtune-arcpair-screen

**Question:** Brief 043 Stage A 3 (F041-1): model.arcPair 0, 0.25, 0.5 at 5v5, v3.12, Brain 11 mirrors on F041-1's 400 seeds (arc-empty-centre-screen v311-5; v3.11 31.0% and v3.12 36.8% turn-limit games there), with a v3.11 mirror on the same seeds as the yardstick: turn-limit share, Arc Hits warmed, fired, lapsed, hex centres fired. Then arcPair 0 and 0.25 head to head against Brain 11 (400 games, 200 per side). A screen: gaps under about 4 points are noise (F23).

**Answer:** pair0-mirror-5: mirror, 28.3% ended on the turn limit, A/B 182–212; pair025-mirror-5: mirror, 31.3% ended on the turn limit, A/B 181–213; pair05-mirror-5: mirror, 36.8% ended on the turn limit, A/B 182–211; v311-mirror-5: mirror, 31.0% ended on the turn limit, A/B 182–212; pair0-h2h-5: brain11:arcPair=0 took 49.5% of games against brain11 (decisive 131–140, tiebreak 62–57, draws 10); pair025-h2h-5: brain11:arcPair=0.25 took 49.0% of games against brain11 (decisive 128–141, tiebreak 63–58, draws 10).

**Key table** (v4.01.00+043, 2400 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| pair0-mirror-5: brain11:arcPair=0 v brain11:arcPair=0, blitz5, default | 400 | 140 | 147 | 42 | 65 | 6 | 70.0% | 0.0% | 1.8% | 28.3% | 0.0% | 14.95 | 36.6% |
| pair025-mirror-5: brain11:arcPair=0.25 v brain11:arcPair=0.25, blitz5, default | 400 | 137 | 138 | 44 | 75 | 6 | 67.0% | 0.0% | 1.8% | 31.3% | 0.0% | 15.38 | 37.5% |
| pair05-mirror-5: brain11:arcPair=0.5 v brain11:arcPair=0.5, blitz5, default | 400 | 131 | 122 | 51 | 89 | 7 | 61.3% | 0.0% | 2.0% | 36.8% | 0.3% | 16.29 | 39.9% |
| v311-mirror-5: brain11 v brain11, blitz5, default | 400 | 137 | 139 | 45 | 73 | 6 | 67.3% | 0.0% | 1.8% | 31.0% | 0.3% | 15.32 | 37.3% |
| pair0-h2h-5: brain11:arcPair=0 v brain11, blitz5, default | 400 | 131 | 140 | 62 | 57 | 10 | 66.3% | 0.0% | 1.5% | 32.3% | 0.0% | 15.52 | 45.4% |
| pair025-h2h-5: brain11:arcPair=0.25 v brain11, blitz5, default | 400 | 128 | 141 | 63 | 58 | 10 | 65.5% | 0.0% | 1.8% | 32.8% | 0.0% | 15.61 | 47.2% |

**Checks:** all 64 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- pair0-mirror-5: first attack on turn 1.3 and last damage on turn 10.1 on average (turn-limit games: 1.2 and 7.8). Turn-limit games end with 34.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- pair025-mirror-5: first attack on turn 1.3 and last damage on turn 10.1 on average (turn-limit games: 1.2 and 8.1). Turn-limit games end with 34.2 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- pair05-mirror-5: first attack on turn 1.3 and last damage on turn 10.0 on average (turn-limit games: 1.2 and 7.8). Turn-limit games end with 34.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- v311-mirror-5: first attack on turn 1.3 and last damage on turn 10.1 on average (turn-limit games: 1.2 and 8.1). Turn-limit games end with 34.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- pair0-h2h-5: first attack on turn 1.4 and last damage on turn 10.0 on average (turn-limit games: 1.2 and 8.0). Turn-limit games end with 34.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- pair025-h2h-5: first attack on turn 1.4 and last damage on turn 10.0 on average (turn-limit games: 1.3 and 8.0). Turn-limit games end with 34.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- pair0-mirror-5: A (brain11:arcPair=0): join 162 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 162 (hit 0, fell 0). B (brain11:arcPair=0): join 165 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 158 (hit 0, fell 0).
- pair025-mirror-5: A (brain11:arcPair=0.25): join 170 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 164 (hit 0, fell 0). B (brain11:arcPair=0.25): join 167 (hit 0, fell 0), threatened 14 (hit 0, fell 0), free 155 (hit 0, fell 0).
- pair05-mirror-5: A (brain11:arcPair=0.5): join 190 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 166 (hit 1, fell 0). B (brain11:arcPair=0.5): join 178 (hit 0, fell 0), threatened 14 (hit 0, fell 0), free 154 (hit 0, fell 0).
- v311-mirror-5: A (brain11): join 167 (hit 0, fell 0), threatened 11 (hit 1, fell 0), free 162 (hit 0, fell 0). B (brain11): join 168 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 158 (hit 0, fell 0).
- pair0-h2h-5: A (brain11:arcPair=0): join 176 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 134 (hit 0, fell 0). B (brain11): join 166 (hit 0, fell 0), threatened 12 (hit 0, fell 0), free 153 (hit 0, fell 0).
- pair025-h2h-5: A (brain11:arcPair=0.25): join 177 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 140 (hit 0, fell 0). B (brain11): join 167 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 156 (hit 0, fell 0).

**Likely or proven:** pair0-mirror-5: a mirror, so the A/B split is a check on noise (-1.5 standard errors from even). pair025-mirror-5: a mirror, so the A/B split is a check on noise (-1.6 standard errors from even). pair05-mirror-5: a mirror, so the A/B split is a check on noise (-1.5 standard errors from even). v311-mirror-5: a mirror, so the A/B split is a check on noise (-1.5 standard errors from even). pair0-h2h-5: within noise (-0.2 standard errors; F23 asks for 2+ at 1,000+ games before ruling). pair025-h2h-5: within noise (-0.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed VJEJ-NG29-YGR8 (pair0-h2h-5, game 36) [watch](https://productofdefiance.github.io/Flagfall/pr/129/?watch=VJEJ-NG29-YGR8&v=v4.01.00%2B043&rules=v3.12&format=blitz5&n=brain11%3AarcPair%3D0&s=brain11&mixn=default&mixs=default&first=N)
- longest game (25 turns, turn limit, fewer beings lost): seed WNXR-9D6K-8NK7 (pair0-mirror-5, game 160) [watch](https://productofdefiance.github.io/Flagfall/pr/129/?watch=WNXR-9D6K-8NK7&v=v4.01.00%2B043&rules=v3.12&format=blitz5&n=brain11%3AarcPair%3D0&s=brain11%3AarcPair%3D0&mixn=default&mixs=default&first=N)
