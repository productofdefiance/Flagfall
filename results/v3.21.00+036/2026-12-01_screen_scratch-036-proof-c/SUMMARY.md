# scratch-036-proof-c

**Question:** Scratch run for brief 036's proof (closed unmerged, never merged): does a .md push leave a playing lab run alone, and does a job-order push cancel it cleanly?

**Answer:** b8-7v7: mirror, 13.0% ended on the turn limit, A/B 47–52.

**Key table** (v3.21.00+036, 100 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| b8-7v7: brain8 v brain8, std7, mixed | 100 | 42 | 45 | 5 | 7 | 1 | 9.0% | 59.0% | 19.0% | 13.0% | 59.0% | 15.82 | 46.0% |

**Stalls** (`tables/stall.csv`):
- b8-7v7: first attack on turn 2.2 and last damage on turn 12.8 on average (turn-limit games: 2.5 and 11.6). Turn-limit games end with 47.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Likely or proven:** b8-7v7: a mirror, so the A/B split is a check on noise (-0.5 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (10 turns, KO): seed 4VBG-CB3N-E3ZL (b8-7v7, game 40) [watch](https://productofdefiance.github.io/Flagfall/pr/91/?watch=4VBG-CB3N-E3ZL&v=v3.21.00%2B036&rules=v3.10&format=std7&n=brain8&s=brain8&mixn=mixed&mixs=mixed&first=N)
- longest game (35 turns, turn limit, more pull damage): seed XFQ5-7RPQ-9FZ5 (b8-7v7, game 0) [watch](https://productofdefiance.github.io/Flagfall/pr/91/?watch=XFQ5-7RPQ-9FZ5&v=v3.21.00%2B036&rules=v3.10&format=std7&n=brain8&s=brain8&mixn=mixed&mixs=mixed&first=N)
