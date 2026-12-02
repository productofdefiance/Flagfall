# scratch-036-proof

**Question:** Scratch run for brief 036's proof (closed unmerged, never merged): does a .md push leave a playing lab run alone, and does a job-order push cancel it cleanly?

**Answer:** b8-7v7: mirror, 15.0% ended on the turn limit, A/B 48–52.

**Key table** (v3.21.00+036, 100 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| b8-7v7: brain8 v brain8, std7, mixed | 100 | 38 | 47 | 10 | 5 | 0 | 8.0% | 62.0% | 15.0% | 15.0% | 62.0% | 17.09 | 56.5% |

**Stalls** (`tables/stall.csv`):
- b8-7v7: first attack on turn 2.2 and last damage on turn 13.5 on average (turn-limit games: 2.4 and 11.1). Turn-limit games end with 48.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Likely or proven:** b8-7v7: a mirror, so the A/B split is a check on noise (-0.4 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (10 turns, KO): seed GUVD-BK3B-Z5YL (b8-7v7, game 0) [watch](https://productofdefiance.github.io/Flagfall/pr/91/?watch=GUVD-BK3B-Z5YL&v=v3.21.00%2B036&rules=v3.10&format=std7&n=brain8&s=brain8&mixn=mixed&mixs=mixed&first=N)
- longest game (35 turns, turn limit, more pull damage): seed QG86-TQES-LMBN (b8-7v7, game 24) [watch](https://productofdefiance.github.io/Flagfall/pr/91/?watch=QG86-TQES-LMBN&v=v3.21.00%2B036&rules=v3.10&format=std7&n=brain8&s=brain8&mixn=mixed&mixs=mixed&first=N)
