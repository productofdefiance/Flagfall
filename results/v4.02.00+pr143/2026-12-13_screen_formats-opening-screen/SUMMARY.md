# formats-opening-screen

**Question:** 13v13 and 9v9 opening screen (the Editor, 13 Dec: no 13v13 rule change until the bot is taught; openings later tried by coaches). Brain 12 mirrors, default lineups, v3.12, 200 games per arm on one deal set per format: as shipped; the first mover's opening tempo (approach.tempoFirst) at -0.25, -0.5 and -0.75; respect for a warmed special (approach.respect) on. The first mover's share of decisive games (13v13 31.7% and 9v9 46.7% in Brain 12's release run; zone 45 to 55%), units lost by each side, turn-limit share. No default changes from this. A screen: gaps under about 4 points are noise (F23).

**Answer:** 10 matchups, 2000 games (per-matchup numbers in tables/outcomes.csv). Mirrors ended on the turn limit in 7.3% of games.

**Key table** (v4.02.00+pr143, 2000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| base-9: brain12 v brain12, s9, default | 200 | 71 | 102 | 10 | 15 | 2 | 83.5% | 0.0% | 3.0% | 13.5% | 0.0% | 17.5 | 42.2% |
| tf025-9: brain12:tempoFirst=-0.25 v brain12:tempoFirst=-0.25, s9, default | 200 | 75 | 100 | 12 | 12 | 1 | 84.5% | 0.5% | 2.5% | 12.5% | 1.0% | 17.07 | 49.1% |
| tf050-9: brain12:tempoFirst=-0.5 v brain12:tempoFirst=-0.5, s9, default | 200 | 85 | 93 | 13 | 8 | 1 | 86.0% | 0.5% | 2.5% | 11.0% | 0.5% | 17.02 | 55.6% |
| tf075-9: brain12:tempoFirst=-0.75 v brain12:tempoFirst=-0.75, s9, default | 200 | 81 | 100 | 12 | 7 | 0 | 88.0% | 0.0% | 2.5% | 9.5% | 0.0% | 16.16 | 39.2% |
| respect-9: brain12:respect=1 v brain12:respect=1, s9, default | 200 | 99 | 91 | 6 | 4 | 0 | 91.5% | 2.0% | 1.5% | 5.0% | 2.0% | 17.3 | 51.0% |
| base-13: brain12 v brain12, s13, default | 200 | 84 | 104 | 3 | 8 | 1 | 92.0% | 0.5% | 1.5% | 6.0% | 0.5% | 17.48 | 33.5% |
| tf025-13: brain12:tempoFirst=-0.25 v brain12:tempoFirst=-0.25, s13, default | 200 | 99 | 94 | 3 | 3 | 1 | 96.5% | 0.0% | 0.0% | 3.5% | 0.0% | 15.91 | 49.7% |
| tf050-13: brain12:tempoFirst=-0.5 v brain12:tempoFirst=-0.5, s13, default | 200 | 90 | 95 | 5 | 7 | 3 | 92.0% | 0.0% | 0.5% | 7.5% | 0.0% | 18.13 | 49.7% |
| tf075-13: brain12:tempoFirst=-0.75 v brain12:tempoFirst=-0.75, s13, default | 200 | 94 | 97 | 4 | 5 | 0 | 95.0% | 0.5% | 0.0% | 4.5% | 0.5% | 16.87 | 86.9% |
| respect-13: brain12:respect=1 v brain12:respect=1, s13, default | 200 | 94 | 105 | 0 | 1 | 0 | 99.5% | 0.0% | 0.0% | 0.5% | 0.0% | 15.54 | 38.2% |

**Stalls** (`tables/stall.csv`):
- base-9: first attack on turn 2.1 and last damage on turn 13.9 on average (turn-limit games: 2.1 and 13.3). Turn-limit games end with 53.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tf025-9: first attack on turn 2.0 and last damage on turn 13.9 on average (turn-limit games: 2.0 and 14.6). Turn-limit games end with 51.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tf050-9: first attack on turn 2.1 and last damage on turn 14.2 on average (turn-limit games: 2.0 and 14.6). Turn-limit games end with 51.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tf075-9: first attack on turn 2.1 and last damage on turn 13.7 on average (turn-limit games: 2.1 and 14.0). Turn-limit games end with 52.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- respect-9: first attack on turn 3.0 and last damage on turn 16.3 on average (turn-limit games: 2.7 and 19.6). Turn-limit games end with 41.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- base-13: first attack on turn 2.1 and last damage on turn 15.4 on average (turn-limit games: 2.2 and 15.4). Turn-limit games end with 69.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tf025-13: first attack on turn 2.4 and last damage on turn 14.7 on average (turn-limit games: 2.4 and 14.6). Turn-limit games end with 71.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tf050-13: first attack on turn 2.1 and last damage on turn 15.4 on average (turn-limit games: 2.1 and 14.3). Turn-limit games end with 71.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- tf075-13: first attack on turn 2.2 and last damage on turn 15.3 on average (turn-limit games: 2.0 and 15.7). Turn-limit games end with 69.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- respect-13: first attack on turn 4.2 and last damage on turn 15.4 on average (turn-limit games: 3.0 and 21.0). Turn-limit games end with 59.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- base-9: A (brain12): join 68 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 44 (hit 0, fell 0). B (brain12): join 88 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 32 (hit 0, fell 0).
- tf025-9: A (brain12:tempoFirst=-0.25): join 62 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 55 (hit 2, fell 1). B (brain12:tempoFirst=-0.25): join 89 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 31 (hit 0, fell 0).
- tf050-9: A (brain12:tempoFirst=-0.5): join 79 (hit 0, fell 0), threatened 2 (hit 1, fell 1), free 52 (hit 0, fell 0). B (brain12:tempoFirst=-0.5): join 87 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 52 (hit 0, fell 0).
- tf075-9: A (brain12:tempoFirst=-0.75): join 79 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 35 (hit 0, fell 0). B (brain12:tempoFirst=-0.75): join 80 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 39 (hit 0, fell 0).
- respect-9: A (brain12:respect=1): join 38 (hit 0, fell 0), threatened 7 (hit 2, fell 2), free 27 (hit 2, fell 2). B (brain12:respect=1): join 30 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 43 (hit 0, fell 0).
- base-13: A (brain12): join 62 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 59 (hit 0, fell 0). B (brain12): join 73 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 69 (hit 1, fell 1).
- tf025-13: A (brain12:tempoFirst=-0.25): join 76 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 38 (hit 0, fell 0). B (brain12:tempoFirst=-0.25): join 74 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 57 (hit 0, fell 0).
- tf050-13: A (brain12:tempoFirst=-0.5): join 68 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 68 (hit 0, fell 0). B (brain12:tempoFirst=-0.5): join 74 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 76 (hit 0, fell 0).
- tf075-13: A (brain12:tempoFirst=-0.75): join 59 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 47 (hit 0, fell 0). B (brain12:tempoFirst=-0.75): join 63 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 55 (hit 1, fell 1).
- respect-13: A (brain12:respect=1): join 5 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 13 (hit 0, fell 0). B (brain12:respect=1): join 7 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 19 (hit 0, fell 0).

**Likely or proven:** base-9: a mirror, so the A/B split is a check on noise (-2.5 standard errors from even). tf025-9: a mirror, so the A/B split is a check on noise (-1.8 standard errors from even). tf050-9: a mirror, so the A/B split is a check on noise (-0.2 standard errors from even). tf075-9: a mirror, so the A/B split is a check on noise (-1.0 standard errors from even). respect-9: a mirror, so the A/B split is a check on noise (+0.7 standard errors from even). base-13: a mirror, so the A/B split is a check on noise (-1.8 standard errors from even). tf025-13: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). tf050-13: a mirror, so the A/B split is a check on noise (-0.5 standard errors from even). tf075-13: a mirror, so the A/B split is a check on noise (-0.3 standard errors from even). respect-13: a mirror, so the A/B split is a check on noise (-0.8 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed ADPZ-46PP-HSLV (respect-13, game 192) [watch](https://productofdefiance.github.io/Flagfall/pr/143/?watch=ADPZ-46PP-HSLV&v=v4.02.00%2Bpr143&rules=v3.12&format=s13&n=brain12%3Arespect%3D1&s=brain12%3Arespect%3D1&mixn=default&mixs=default&first=N)
- longest game (50 turns, turn limit, more pull damage): seed 74C8-N935-U24Z (tf050-13, game 40) [watch](https://productofdefiance.github.io/Flagfall/pr/143/?watch=74C8-N935-U24Z&v=v4.02.00%2Bpr143&rules=v3.12&format=s13&n=brain12%3AtempoFirst%3D-0.5&s=brain12%3AtempoFirst%3D-0.5&mixn=default&mixs=default&first=N)
