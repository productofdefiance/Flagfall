# brain10-cost

**Question:** Brief 033 sections 1, 3 and 5 (sim-only: v3.10 on brief 014's 9v9 and 13v13 fields, foot squads, Command and turn limit set for the run): what does the work cap cost? Brain 10 against Brain 8, sides swapped half the time, 200 games per side: win share (tiebreak wins apart), side-turns where the cap bit and how far the search stepped down, and each brain's median, 95th percentile and worst side-turn. 13v13 at Command 16 also checks the cap's number (worst side-turn about 5 s) and that no side-turn goes over the cap plus one plan.

**Answer:** 8 matchups, 3200 games (per-matchup numbers in tables/outcomes.csv). A's share of games ranged from 47.4% (9v9-balanced-c10) to 51.6% (9v9-light-c10).

**Key table** (v3.21.00+033, 3200 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 9v9-balanced-c10: brain10 v brain8, s9, mixed | 400 | 141 | 164 | 44 | 42 | 9 | 3.3% | 62.8% | 10.3% | 23.8% | 63.3% | 21.72 | 39.7% |
| 9v9-balanced-c12: brain10 v brain8, s9, mixed | 400 | 146 | 158 | 42 | 42 | 12 | 2.5% | 69.5% | 4.0% | 24.0% | 69.5% | 20.52 | 40.8% |
| 9v9-light-c10: brain10 v brain8, s9, light | 400 | 190 | 174 | 15 | 18 | 3 | 15.5% | 57.0% | 18.5% | 9.0% | 57.3% | 14.71 | 38.7% |
| 9v9-light-c12: brain10 v brain8, s9, light | 400 | 185 | 179 | 15 | 19 | 2 | 15.0% | 57.3% | 18.8% | 9.0% | 57.5% | 13.54 | 37.6% |
| 13v13-balanced-c10: brain10 v brain8, s13, mixed | 400 | 163 | 149 | 35 | 43 | 10 | 2.3% | 70.8% | 5.0% | 22.0% | 70.8% | 29.5 | 45.8% |
| 13v13-balanced-c16: brain10 v brain8, s13, mixed | 400 | 154 | 172 | 46 | 23 | 5 | 2.3% | 77.3% | 2.0% | 18.5% | 77.3% | 23.71 | 46.3% |
| 13v13-light-c10: brain10 v brain8, s13, light | 400 | 183 | 188 | 12 | 15 | 2 | 22.0% | 49.3% | 21.5% | 7.3% | 49.3% | 19.02 | 48.5% |
| 13v13-light-c16: brain10 v brain8, s13, light | 400 | 193 | 188 | 7 | 11 | 1 | 18.8% | 58.8% | 17.8% | 4.8% | 59.0% | 14.18 | 48.3% |

**Checks:** all 49 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- 9v9-balanced-c10: first attack on turn 2.3 and last damage on turn 15.2 on average (turn-limit games: 2.2 and 12.5). Turn-limit games end with 55.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9-balanced-c12: first attack on turn 2.3 and last damage on turn 13.6 on average (turn-limit games: 2.3 and 11.3). Turn-limit games end with 57.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9-light-c10: first attack on turn 2.8 and last damage on turn 12.0 on average (turn-limit games: 2.9 and 10.3). Turn-limit games end with 60.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 9v9-light-c12: first attack on turn 2.4 and last damage on turn 10.8 on average (turn-limit games: 2.4 and 9.7). Turn-limit games end with 61.2 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-balanced-c10: first attack on turn 2.3 and last damage on turn 22.9 on average (turn-limit games: 2.4 and 19.9). Turn-limit games end with 60.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-balanced-c16: first attack on turn 2.4 and last damage on turn 17.4 on average (turn-limit games: 2.3 and 15.7). Turn-limit games end with 69.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-light-c10: first attack on turn 2.2 and last damage on turn 16.4 on average (turn-limit games: 2.2 and 14.2). Turn-limit games end with 72.0 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- 13v13-light-c16: first attack on turn 2.1 and last damage on turn 12.4 on average (turn-limit games: 2.3 and 11.9). Turn-limit games end with 76.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Likely or proven:** 9v9-balanced-c10: within noise (-1.0 standard errors; F23 asks for 2+ at 1,000+ games before ruling). 9v9-balanced-c12: within noise (-0.6 standard errors; F23 asks for 2+ at 1,000+ games before ruling). 9v9-light-c10: within noise (0.6 standard errors; F23 asks for 2+ at 1,000+ games before ruling). 9v9-light-c12: within noise (0.1 standard errors; F23 asks for 2+ at 1,000+ games before ruling). 13v13-balanced-c10: within noise (0.3 standard errors; F23 asks for 2+ at 1,000+ games before ruling). 13v13-balanced-c16: within noise (0.2 standard errors; F23 asks for 2+ at 1,000+ games before ruling). 13v13-light-c10: within noise (-0.4 standard errors; F23 asks for 2+ at 1,000+ games before ruling). 13v13-light-c16: within noise (0.0 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed FRP2-K5KV-YKJ9 (9v9-light-c12, game 301) not replayable: rule numbers changed for this run
- longest game (50 turns, turn limit, fewer beings lost): seed S8AR-5YPE-KB29 (13v13-balanced-c10, game 80) not replayable: rule numbers changed for this run
