# brain10-identical

**Question:** Brief 033 section 4 and Bot minimum: does Brain 10 (Brain 8 with a work cap) play every game exactly as Brain 8 at balanced 5v5 and 7v7 on v3.10 (the cap never bites), on the release run's seeds (v3.20.01's release, first 400 per format)? And at all-Light 7v7 (today's slowest foot game): how often does the cap bite, and the worst side-turn with and without it.

**Answer:** 5v5-b10-vs-b8: brain10 took 50.9% of games against brain8 (decisive 145–143, tiebreak 54–49, draws 9); 5v5-b8-mirror: mirror, 28.0% ended on the turn limit, A/B 199–192; 7v7-b10-vs-b8: brain10 took 49.9% of games against brain8 (decisive 167–180, tiebreak 32–20, draws 1); 7v7-b8-mirror: mirror, 13.3% ended on the turn limit, A/B 199–200; light-7v7-b10-vs-b8: brain10 took 50.9% of games against brain8 (decisive 182–175, tiebreak 20–20, draws 3); light-7v7-b8-mirror: mirror, 10.8% ended on the turn limit, A/B 202–195.

**Key table** (v3.21.00+033, 2400 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5v5-b10-vs-b8: brain10 v brain8, blitz5, mixed | 400 | 145 | 143 | 54 | 49 | 9 | 3.8% | 55.8% | 12.5% | 28.0% | 55.8% | 15.09 | 37.9% |
| 5v5-b8-mirror: brain8 v brain8, blitz5, mixed | 400 | 145 | 143 | 54 | 49 | 9 | 3.8% | 55.8% | 12.5% | 28.0% | 55.8% | 15.09 | 37.9% |
| 7v7-b10-vs-b8: brain10 v brain8, std7, mixed | 400 | 167 | 180 | 32 | 20 | 1 | 2.0% | 70.0% | 14.8% | 13.3% | 70.0% | 16.22 | 49.6% |
| 7v7-b8-mirror: brain8 v brain8, std7, mixed | 400 | 167 | 180 | 32 | 20 | 1 | 2.0% | 70.0% | 14.8% | 13.3% | 70.0% | 16.22 | 49.6% |
| light-7v7-b10-vs-b8: brain10 v brain8, std7, light | 400 | 182 | 175 | 20 | 20 | 3 | 17.3% | 50.5% | 21.5% | 10.8% | 50.8% | 12.71 | 57.7% |
| light-7v7-b8-mirror: brain8 v brain8, std7, light | 400 | 182 | 175 | 20 | 20 | 3 | 17.3% | 50.5% | 21.5% | 10.8% | 50.8% | 12.71 | 57.7% |

**Checks:** all 49 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 5v5-b10-vs-b8: first attack on turn 1.3 and last damage on turn 10.2 on average (turn-limit games: 1.2 and 7.7). Turn-limit games end with 34.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 5v5-b8-mirror: first attack on turn 1.3 and last damage on turn 10.2 on average (turn-limit games: 1.2 and 7.7). Turn-limit games end with 34.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7-b10-vs-b8: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.1 and 12.3). Turn-limit games end with 45.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 7v7-b8-mirror: first attack on turn 2.2 and last damage on turn 13.2 on average (turn-limit games: 2.1 and 12.3). Turn-limit games end with 45.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- light-7v7-b10-vs-b8: first attack on turn 2.1 and last damage on turn 9.9 on average (turn-limit games: 2.2 and 8.7). Turn-limit games end with 53.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- light-7v7-b8-mirror: first attack on turn 2.1 and last damage on turn 9.9 on average (turn-limit games: 2.2 and 8.7). Turn-limit games end with 53.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Likely or proven:** 5v5-b10-vs-b8: within noise (0.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). 5v5-b8-mirror: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). 7v7-b10-vs-b8: within noise (-0.0 standard errors; F23 asks for 2+ at 1,000+ games before ruling). 7v7-b8-mirror: a mirror, so the A/B split is a check on noise (-0.0 standard errors from even). light-7v7-b10-vs-b8: within noise (0.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). light-7v7-b8-mirror: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed DABY-U54E-36EV (light-7v7-b10-vs-b8, game 153) [watch](https://productofdefiance.github.io/Flagfall/pr/85/?watch=DABY-U54E-36EV&v=v3.21.00%2B033&rules=v3.10&format=std7&n=brain10&s=brain8&mixn=light&mixs=light&first=S)
- longest game (35 turns, turn limit, more pull damage): seed 2DWP-E3YS-754E (7v7-b10-vs-b8, game 80) [watch](https://productofdefiance.github.io/Flagfall/pr/85/?watch=2DWP-E3YS-754E&v=v3.21.00%2B033&rules=v3.10&format=std7&n=brain10&s=brain8&mixn=mixed&mixs=mixed&first=N)
