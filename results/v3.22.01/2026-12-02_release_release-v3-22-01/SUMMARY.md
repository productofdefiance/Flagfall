# release-v3-22-01

**Question:** v3.22.01's final exam: how do games end with the default brain (Brain 8 (safe approach)) against itself, newest rule set v3.10, 1,000 games per format?

**Answer:** 5v5: mirror, 23.9% ended on the turn limit, A/B 474–506; 7v7: mirror, 16.2% ended on the turn limit, A/B 487–498.

**Key table** (v3.22.01, 2000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5: brain8 v brain8, blitz5, mixed | 1000 | 375 | 386 | 99 | 120 | 20 | 5.1% | 57.4% | 13.6% | 23.9% | 57.7% | 14.48 | 39.8% |
| 7v7: brain8 v brain8, std7, mixed | 1000 | 420 | 418 | 67 | 80 | 15 | 4.9% | 63.4% | 15.5% | 16.2% | 63.5% | 16.73 | 48.3% |

**Checks:** all 53 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5: first attack on turn 1.3 and last damage on turn 10.4 on average (turn-limit games: 1.3 and 8.1). Turn-limit games end with 34.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7: first attack on turn 2.2 and last damage on turn 13.0 on average (turn-limit games: 2.3 and 12.0). Turn-limit games end with 46.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Likely or proven:** 5v5: a mirror, so the A/B split is a check on noise (-1.0 standard errors from even). 7v7: a mirror, so the A/B split is a check on noise (-0.3 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed LTN9-ZCXG-A833 (5v5, game 69) [watch](https://productofdefiance.github.io/Flagfall/?watch=LTN9-ZCXG-A833&v=v3.22.01&rules=v3.10&format=blitz5&n=brain8&s=brain8&mixn=mixed&mixs=mixed&first=S)
- longest game (35 turns, turn limit, more pull damage): seed N6W7-6AKK-LGCD (7v7, game 100) [watch](https://productofdefiance.github.io/Flagfall/?watch=N6W7-6AKK-LGCD&v=v3.22.01&rules=v3.10&format=std7&n=brain8&s=brain8&mixn=mixed&mixs=mixed&first=N)
