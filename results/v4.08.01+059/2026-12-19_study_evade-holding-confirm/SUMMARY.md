# evade-holding-confirm

**Question:** Brief 059 confirm (overnight, v3.14, 1,000 games a side, fresh deals): Brain 16 against Brain 15 head to head, default lineups, every format (the rule for the default, brief item 4); and F050-2's line: all Light (A) against the default lineup at 13v13, the Light side played by Brain 16 and by Brain 15, the default side by Brain 15, on the same deals. Share of decisive games (KO/TKO) for brain A, tiebreak wins apart. Gaps under about 4 points are noise (F23).

**Answer:** h2h-5: brain16 took 50.0% of games against brain15 (decisive 910–900, tiebreak 52–63, draws 75); h2h-7: brain16 took 52.0% of games against brain15 (decisive 955–864, tiebreak 60–71, draws 50); h2h-9: brain16 took 53.1% of games against brain15 (decisive 996–874, tiebreak 55–54, draws 21); h2h-13: brain16 took 54.7% of games against brain15 (decisive 1045–870, tiebreak 41–27, draws 17); f0502-brain16: brain16 took 65.5% of games against brain15 (decisive 1230–628, tiebreak 77–59, draws 6); f0502-brain15: mirror, 5.2% ended on the turn limit, A/B 1371–623.

**Key table** (v4.08.01+059, 12000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| h2h-5: brain16 v brain15, blitz5, default | 2000 | 910 | 900 | 52 | 63 | 75 | 86.0% | 0.1% | 4.5% | 9.5% | 0.1% | 14.3 | 35.8% |
| h2h-7: brain16 v brain15, std7, default | 2000 | 955 | 864 | 60 | 71 | 50 | 87.9% | 0.1% | 3.0% | 9.1% | 0.2% | 16.82 | 49.8% |
| h2h-9: brain16 v brain15, s9, default | 2000 | 996 | 874 | 55 | 54 | 21 | 90.3% | 0.1% | 3.0% | 6.5% | 0.1% | 16.94 | 50.5% |
| h2h-13: brain16 v brain15, s13, default | 2000 | 1045 | 870 | 41 | 27 | 17 | 93.5% | 0.3% | 1.9% | 4.3% | 0.4% | 17.93 | 46.6% |
| f0502-brain16: brain16 v brain15, s13, mixed | 2000 | 1230 | 628 | 77 | 59 | 6 | 91.5% | 0.4% | 1.1% | 7.1% | 0.4% | 24.14 | 50.0% |
| f0502-brain15: brain15 v brain15, s13, mixed | 2000 | 1315 | 581 | 56 | 42 | 6 | 93.4% | 0.7% | 0.7% | 5.2% | 0.9% | 21.44 | 54.1% |

**Stalls** (`tables/stall.csv`):
- h2h-5: first attack on turn 1.3 and last damage on turn 13.8 on average (turn-limit games: 1.4 and 20.3). Turn-limit games end with 9.8 side-turns without an attack or pull on average. 60.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- h2h-7: first attack on turn 2.1 and last damage on turn 15.8 on average (turn-limit games: 2.1 and 24.0). Turn-limit games end with 22.6 side-turns without an attack or pull on average. 66.9% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- h2h-9: first attack on turn 2.4 and last damage on turn 15.7 on average (turn-limit games: 2.2 and 20.7). Turn-limit games end with 39.1 side-turns without an attack or pull on average. 78.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- h2h-13: first attack on turn 2.3 and last damage on turn 17.4 on average (turn-limit games: 2.3 and 37.1). Turn-limit games end with 26.2 side-turns without an attack or pull on average. 63.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- f0502-brain16: first attack on turn 2.7 and last damage on turn 23.7 on average (turn-limit games: 2.6 and 43.1). Turn-limit games end with 14.2 side-turns without an attack or pull on average. 41.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- f0502-brain15: first attack on turn 2.7 and last damage on turn 21.1 on average (turn-limit games: 2.8 and 43.4). Turn-limit games end with 13.6 side-turns without an attack or pull on average. 37.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- h2h-5: A (brain16): join 825 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 712 (hit 2, fell 1). B (brain15): join 833 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 720 (hit 0, fell 0).
- h2h-7: A (brain16): join 1030 (hit 0, fell 0), threatened 11 (hit 0, fell 0), free 625 (hit 3, fell 1). B (brain15): join 868 (hit 0, fell 0), threatened 20 (hit 0, fell 0), free 688 (hit 1, fell 1).
- h2h-9: A (brain16): join 795 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 288 (hit 3, fell 2). B (brain15): join 678 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 253 (hit 0, fell 0).
- h2h-13: A (brain16): join 713 (hit 0, fell 0), threatened 18 (hit 0, fell 0), free 516 (hit 4, fell 3). B (brain15): join 616 (hit 0, fell 0), threatened 12 (hit 1, fell 1), free 601 (hit 3, fell 2).
- f0502-brain16: A (brain16): join 1071 (hit 0, fell 0), threatened 257 (hit 6, fell 6), free 1026 (hit 2, fell 2). B (brain15): join 511 (hit 0, fell 0), threatened 24 (hit 0, fell 0), free 141 (hit 0, fell 0).
- f0502-brain15: A (brain15): join 925 (hit 0, fell 0), threatened 237 (hit 9, fell 7), free 1074 (hit 5, fell 4). B (brain15): join 447 (hit 0, fell 0), threatened 26 (hit 4, fell 3), free 92 (hit 0, fell 0).

**Likely or proven:** h2h-5: within noise (-0.0 standard errors; F23 asks for 2+ at 1,000+ games before ruling). h2h-7: within noise (1.8 standard errors; F23 asks for 2+ at 1,000+ games before ruling). h2h-9: a real difference at this sample, 2.8 standard errors from even. h2h-13: a real difference at this sample, 4.2 standard errors from even. f0502-brain16: a real difference at this sample, 13.8 standard errors from even. f0502-brain15: a mirror, so the A/B split is a check on noise (+16.7 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed QA69-QCCX-HD4R (h2h-5, game 265) [watch](https://productofdefiance.github.io/Flagfall/pr/180/?watch=QA69-QCCX-HD4R&v=v4.08.01%2B059&rules=v3.14&format=blitz5&n=brain16&s=brain15&mixn=default&mixs=default&first=S)
- longest game (50 turns, turn limit, more pull damage): seed EWA5-4LCH-7YJZ (h2h-13, game 80) [watch](https://productofdefiance.github.io/Flagfall/pr/180/?watch=EWA5-4LCH-7YJZ&v=v4.08.01%2B059&rules=v3.14&format=s13&n=brain16&s=brain15&mixn=default&mixs=default&first=N)
