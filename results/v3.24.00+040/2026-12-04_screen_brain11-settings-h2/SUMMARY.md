# brain11-settings-h2

**Question:** Re-run on the corrected threat reading (red team H2: a foe counts only if it can step onto our goal zone and pull; brain11-settings ran before that fix), same deals. Brief 040 settings review (v3.10, 5v5 and 7v7, 200 games per matchup, on brain11-screen's head-to-head deals): Brain 11 with its holder's leash (model.home, 2.5) halved and doubled, against Brain 10: win share (tiebreak wins apart) and holder sorties.

**Answer:** h2h5-home1-25: brain11:home=1.25 took 51.5% of games against brain10 (decisive 77–69, tiebreak 23–25, draws 6); h2h5-home5: brain11:home=5 took 49.0% of games against brain10 (decisive 70–74, tiebreak 26–26, draws 4); h2h7-home1-25: brain11:home=1.25 took 55.0% of games against brain10 (decisive 99–75, tiebreak 10–14, draws 2); h2h7-home5: brain11:home=5 took 52.8% of games against brain10 (decisive 97–81, tiebreak 7–12, draws 3).

**Key table** (v3.24.00+040, 800 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| h2h5-home1-25: brain11:home=1.25 v brain10, blitz5, mixed | 200 | 77 | 69 | 23 | 25 | 6 | 34.5% | 28.0% | 10.5% | 27.0% | 28.5% | 15.01 | 36.3% |
| h2h5-home5: brain11:home=5 v brain10, blitz5, mixed | 200 | 70 | 74 | 26 | 26 | 4 | 38.5% | 26.5% | 7.0% | 28.0% | 27.0% | 15.36 | 36.8% |
| h2h7-home1-25: brain11:home=1.25 v brain10, std7, mixed | 200 | 99 | 75 | 10 | 14 | 2 | 38.0% | 36.5% | 12.5% | 13.0% | 36.5% | 15.81 | 48.9% |
| h2h7-home5: brain11:home=5 v brain10, std7, mixed | 200 | 97 | 81 | 7 | 12 | 3 | 43.0% | 35.0% | 11.0% | 11.0% | 35.0% | 15.51 | 47.8% |

**Checks:** all 59 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- h2h5-home1-25: first attack on turn 1.3 and last damage on turn 10.4 on average (turn-limit games: 1.3 and 8.1). Turn-limit games end with 34.2 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- h2h5-home5: first attack on turn 1.3 and last damage on turn 10.5 on average (turn-limit games: 1.3 and 7.7). Turn-limit games end with 34.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- h2h7-home1-25: first attack on turn 2.2 and last damage on turn 12.9 on average (turn-limit games: 2.1 and 12.7). Turn-limit games end with 45.2 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- h2h7-home5: first attack on turn 2.2 and last damage on turn 13.0 on average (turn-limit games: 2.1 and 12.4). Turn-limit games end with 45.7 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- h2h5-home1-25: A (brain11:home=1.25): join 78 (hit 0, fell 0), threatened 12 (hit 0, fell 0), free 124 (hit 0, fell 0). B (brain10): join 72 (hit 0, fell 0), threatened 78 (hit 57, fell 56), free 0 (hit 0, fell 0).
- h2h5-home5: A (brain11:home=5): join 80 (hit 0, fell 0), threatened 10 (hit 0, fell 0), free 0 (hit 0, fell 0). B (brain10): join 80 (hit 0, fell 0), threatened 70 (hit 54, fell 53), free 0 (hit 0, fell 0).
- h2h7-home1-25: A (brain11:home=1.25): join 98 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 100 (hit 2, fell 2). B (brain10): join 90 (hit 0, fell 0), threatened 93 (hit 71, fell 71), free 4 (hit 0, fell 0).
- h2h7-home5: A (brain11:home=5): join 99 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 1 (hit 0, fell 0). B (brain10): join 92 (hit 0, fell 0), threatened 92 (hit 70, fell 70), free 4 (hit 0, fell 0).

**Likely or proven:** h2h5-home1-25: within noise (0.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). h2h5-home5: within noise (-0.3 standard errors; F23 asks for 2+ at 1,000+ games before ruling). h2h7-home1-25: within noise (1.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). h2h7-home5: within noise (0.8 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed W6JG-U555-FXKQ (h2h5-home1-25, game 30) [watch](https://productofdefiance.github.io/Flagfall/pr/107/?watch=W6JG-U555-FXKQ&v=v3.24.00%2B040&rules=v3.10&format=blitz5&n=brain10&s=brain11%3Ahome%3D1.25&mixn=mixed&mixs=mixed&first=N)
- longest game (35 turns, turn limit, fewer beings lost): seed LKYD-8VQA-XW79 (h2h7-home1-25, game 20) [watch](https://productofdefiance.github.io/Flagfall/pr/107/?watch=LKYD-8VQA-XW79&v=v3.24.00%2B040&rules=v3.10&format=std7&n=brain11%3Ahome%3D1.25&s=brain10&mixn=mixed&mixs=mixed&first=N)
