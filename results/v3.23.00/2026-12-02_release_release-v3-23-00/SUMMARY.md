# release-v3-23-00

**Question:** v3.23.00's final exam: how do games end with the default brain (Brain 10 (work cap)) against itself, newest rule set v3.10, 1,000 games per format?

**Answer:** 5v5: mirror, 25.5% ended on the turn limit, A/B 483–497; 7v7: mirror, 15.0% ended on the turn limit, A/B 510–481.

**Key table** (v3.23.00, 2000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain10 v brain10, blitz5, mixed | 1000 | 359 | 386 | 124 | 111 | 20 | 5.8% | 55.7% | 13.0% | 25.5% | 56.0% | 14.68 | 36.2% |
| 7v7: brain10 v brain10, std7, mixed | 1000 | 438 | 412 | 72 | 69 | 9 | 5.3% | 61.3% | 18.4% | 15.0% | 61.3% | 16.61 | 47.3% |

**Checks:** all 56 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.3 and last damage on turn 10.4 on average (turn-limit games: 1.2 and 8.0). Turn-limit games end with 34.2 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.2 and last damage on turn 13.3 on average (turn-limit games: 2.3 and 12.8). Turn-limit games end with 44.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-0.4 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (+0.9 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed 97MF-SYUF-BB3K (5v5, game 507) [watch](https://productofdefiance.github.io/Flagfall/?watch=97MF-SYUF-BB3K&v=v3.23.00&rules=v3.10&format=blitz5&n=brain10&s=brain10&mixn=mixed&mixs=mixed&first=S)
- longest game (35 turns, turn limit, more pull damage): seed UE9D-6LPT-ABKC (7v7, game 60) [watch](https://productofdefiance.github.io/Flagfall/?watch=UE9D-6LPT-ABKC&v=v3.23.00&rules=v3.10&format=std7&n=brain10&s=brain10&mixn=mixed&mixs=mixed&first=N)
