# weave-h2h-confirm

**Question:** Brief 060 Stage B, head to head on v3.15 (1,000 games a line, 500 per side, fresh deals): Brain 17 against Brain 16 (its base, the default) at 9v9 and 13v13 default lineups, and Brain 17 with cav.breakGuess 2.5 (the screen's best at 9v9, worst on the 13v13 bar). The default rule: no loss beyond 2 standard errors in any format.

**Answer:** base-h2h-9: brain17 took 54.9% of games against brain16 (decisive 521–424, tiebreak 24–23, draws 8); bg25-h2h-9: brain17:breakGuess=2.5 took 60.2% of games against brain16 (decisive 567–364, tiebreak 31–31, draws 7); base-h2h-13: brain17 took 50.4% of games against brain16 (decisive 482–470, tiebreak 19–22, draws 7); bg25-h2h-13: brain17:breakGuess=2.5 took 45.1% of games against brain16 (decisive 433–522, tiebreak 12–20, draws 13).

**Key table** (v4.09.00+060, 4000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| base-h2h-9: brain17 v brain16, s9, default | 1000 | 521 | 424 | 24 | 23 | 8 | 90.5% | 0.1% | 3.9% | 5.5% | 0.3% | 16.83 | 50.4% |
| bg25-h2h-9: brain17:breakGuess=2.5 v brain16, s9, default | 1000 | 567 | 364 | 31 | 31 | 7 | 89.9% | 0.2% | 3.0% | 6.9% | 0.3% | 17.3 | 46.1% |
| base-h2h-13: brain17 v brain16, s13, default | 1000 | 482 | 470 | 19 | 22 | 7 | 93.2% | 0.7% | 1.3% | 4.8% | 0.7% | 17.62 | 40.6% |
| bg25-h2h-13: brain17:breakGuess=2.5 v brain16, s13, default | 1000 | 433 | 522 | 12 | 20 | 13 | 93.2% | 0.5% | 1.8% | 4.5% | 0.5% | 17.31 | 44.5% |

**Stalls** (`tables/stall.csv`):
- base-h2h-9: first attack on turn 2.4 and last damage on turn 15.6 on average (turn-limit games: 2.5 and 17.1). Turn-limit games end with 46.2 side-turns without an attack or pull on average. 92.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg25-h2h-9: first attack on turn 2.3 and last damage on turn 15.9 on average (turn-limit games: 2.3 and 19.9). Turn-limit games end with 40.7 side-turns without an attack or pull on average. 82.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- base-h2h-13: first attack on turn 2.4 and last damage on turn 16.8 on average (turn-limit games: 2.3 and 33.9). Turn-limit games end with 32.4 side-turns without an attack or pull on average. 56.3% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- bg25-h2h-13: first attack on turn 2.3 and last damage on turn 16.7 on average (turn-limit games: 2.3 and 37.0). Turn-limit games end with 26.2 side-turns without an attack or pull on average. 55.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- base-h2h-9: A (brain17): join 422 (hit 0, fell 0), threatened 9 (hit 0, fell 0), free 144 (hit 1, fell 1). B (brain16): join 344 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 177 (hit 2, fell 0).
- bg25-h2h-9: A (brain17:breakGuess=2.5): join 453 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 129 (hit 1, fell 1). B (brain16): join 292 (hit 0, fell 0), threatened 13 (hit 0, fell 0), free 164 (hit 2, fell 1).
- base-h2h-13: A (brain17): join 352 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 317 (hit 3, fell 3). B (brain16): join 332 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 302 (hit 4, fell 4).
- bg25-h2h-13: A (brain17:breakGuess=2.5): join 308 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 316 (hit 2, fell 2). B (brain16): join 380 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 301 (hit 3, fell 3).

**Likely or proven:** base-h2h-9: a real difference at this sample, 3.1 standard errors from even. bg25-h2h-9: a real difference at this sample, 6.4 standard errors from even. base-h2h-13: within noise (0.3 standard errors; F23 asks for 2+ at 1,000+ games before ruling). bg25-h2h-13: a real difference at this sample, -3.1 standard errors from even. Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed QV4M-GDWW-TUBT (bg25-h2h-9, game 537) [watch](https://productofdefiance.github.io/Flagfall/pr/186/?watch=QV4M-GDWW-TUBT&v=v4.09.00%2B060&rules=v3.15&format=s9&n=brain17%3AbreakGuess%3D2.5&s=brain16&mixn=default&mixs=default&first=S)
- longest game (50 turns, KO): seed JUDR-WA3K-G986 (base-h2h-13, game 260) [watch](https://productofdefiance.github.io/Flagfall/pr/186/?watch=JUDR-WA3K-G986&v=v4.09.00%2B060&rules=v3.15&format=s13&n=brain17&s=brain16&mixn=default&mixs=default&first=N)
