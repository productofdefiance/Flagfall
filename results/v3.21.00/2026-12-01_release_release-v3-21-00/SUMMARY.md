# release-v3-21-00

**Question:** v3.21.00's final exam: how do games end with the default brain (Brain 8 (safe approach)) against itself, newest rule set v3.10, 1,000 games per format?

**Answer:** 5v5: mirror, 26.4% ended on the turn limit, A/B 480–498; 7v7: mirror, 14.6% ended on the turn limit, A/B 482–502.

**Key table** (v3.21.00, 2000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain8 v brain8, blitz5, mixed | 1000 | 352 | 384 | 128 | 114 | 22 | 4.9% | 56.6% | 12.1% | 26.4% | 56.8% | 14.8 | 42.4% |
| 7v7: brain8 v brain8, std7, mixed | 1000 | 416 | 438 | 66 | 64 | 16 | 4.8% | 63.1% | 17.5% | 14.6% | 63.1% | 16.55 | 48.1% |

**Checks:** all 47 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.3 and last damage on turn 10.3 on average (turn-limit games: 1.3 and 7.9). Turn-limit games end with 34.5 side-turns without an attack or pull on average. 99.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.2 and 11.8). Turn-limit games end with 47.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-0.6 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-0.6 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed 2MMC-FQ65-2J67 (7v7, game 548) [watch](https://productofdefiance.github.io/Flagfall/?watch=2MMC-FQ65-2J67&v=v3.21.00&rules=v3.10&format=std7&n=brain8&s=brain8&mixn=mixed&mixs=mixed&first=N)
- longest game (35 turns, turn limit, more pull damage): seed UREH-XVHV-3MJT (7v7, game 0) [watch](https://productofdefiance.github.io/Flagfall/?watch=UREH-XVHV-3MJT&v=v3.21.00&rules=v3.10&format=std7&n=brain8&s=brain8&mixn=mixed&mixs=mixed&first=N)
