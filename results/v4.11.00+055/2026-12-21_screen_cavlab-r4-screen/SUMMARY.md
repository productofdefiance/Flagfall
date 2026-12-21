# cavlab-r4-screen

**Question:** Brief 055 Stage A, Reading 4: at 5v5 and 7v7 (foot only), version 0 (v3.15) against v3.15 with Javelin 1.5 times a normal hit alone (set specials.javelin.mult 1.5), default mirrors, Brain 17, 200 games a line on the same deals. Turn-limit share, first-mover share of decisive games, Light Anti-Cavalry's share of damage (card_damage: cd_LA / cd_total). Target: turn-limit share and first-mover share within 2 SE of version 0. Beyond the brief (F055-1): the 5v5 default lineup (HM HM LM LR HA) has no Light Anti-Cavalry, so its two lines should play the same games (the hash measure shows it); two more 5v5 lines play HM HA LM LR LA mirrors, version 0 and Javelin x1.5, to see the Javelin at 5v5.

**Answer:** r4-blitz5-0: mirror, 7.0% ended on the turn limit, A/B 84–111; r4-blitz5-jav15: mirror, 7.0% ended on the turn limit, A/B 84–111; r4-std7-0: mirror, 8.5% ended on the turn limit, A/B 90–106; r4-std7-jav15: mirror, 8.5% ended on the turn limit, A/B 104–93; r4-blitz5la-0: mirror, 20.5% ended on the turn limit, A/B 88–108; r4-blitz5la-jav15: mirror, 15.5% ended on the turn limit, A/B 96–100.

**Key table** (v4.11.00+055, 1200 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| r4-blitz5-0: brain17 v brain17, blitz5, default | 200 | 81 | 105 | 3 | 6 | 5 | 89.5% | 0.0% | 3.5% | 7.0% | 0.0% | 13.47 | 36.0% |
| r4-blitz5-jav15: brain17 v brain17, blitz5, default | 200 | 81 | 105 | 3 | 6 | 5 | 89.5% | 0.0% | 3.5% | 7.0% | 0.0% | 13.47 | 36.0% |
| r4-std7-0: brain17 v brain17, std7, default | 200 | 83 | 100 | 7 | 6 | 4 | 87.5% | 0.0% | 4.0% | 8.5% | 0.0% | 16.43 | 55.7% |
| r4-std7-jav15: brain17 v brain17, std7, default | 200 | 96 | 87 | 8 | 6 | 3 | 89.0% | 0.0% | 2.5% | 8.5% | 0.0% | 16.39 | 43.2% |
| r4-blitz5la-0: brain17 v brain17, blitz5, default | 200 | 70 | 89 | 18 | 19 | 4 | 69.5% | 0.0% | 10.0% | 20.5% | 0.0% | 14.56 | 53.5% |
| r4-blitz5la-jav15: brain17 v brain17, blitz5, default | 200 | 81 | 88 | 15 | 12 | 4 | 71.5% | 0.0% | 13.0% | 15.5% | 0.0% | 13.63 | 49.1% |

**Checks:** all 99 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- r4-blitz5-0: first attack on turn 1.3 and last damage on turn 13.2 on average (turn-limit games: 1.4 and 20.5). Turn-limit games end with 9.4 side-turns without an attack or pull on average. 50.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- r4-blitz5-jav15: first attack on turn 1.3 and last damage on turn 13.2 on average (turn-limit games: 1.4 and 20.5). Turn-limit games end with 9.4 side-turns without an attack or pull on average. 50.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- r4-std7-0: first attack on turn 2.1 and last damage on turn 15.6 on average (turn-limit games: 2.2 and 24.6). Turn-limit games end with 21.0 side-turns without an attack or pull on average. 70.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- r4-std7-jav15: first attack on turn 2.1 and last damage on turn 15.7 on average (turn-limit games: 2.2 and 26.5). Turn-limit games end with 17.4 side-turns without an attack or pull on average. 64.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- r4-blitz5la-0: first attack on turn 1.0 and last damage on turn 12.2 on average (turn-limit games: 1.0 and 13.5). Turn-limit games end with 23.3 side-turns without an attack or pull on average. 75.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- r4-blitz5la-jav15: first attack on turn 1.3 and last damage on turn 11.5 on average (turn-limit games: 1.2 and 11.4). Turn-limit games end with 27.7 side-turns without an attack or pull on average. 96.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- r4-blitz5-0: A (brain17): join 67 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 64 (hit 0, fell 0). B (brain17): join 89 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 65 (hit 0, fell 0).
- r4-blitz5-jav15: A (brain17): join 67 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 64 (hit 0, fell 0). B (brain17): join 89 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 65 (hit 0, fell 0).
- r4-std7-0: A (brain17): join 79 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 75 (hit 0, fell 0). B (brain17): join 96 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 51 (hit 0, fell 0).
- r4-std7-jav15: A (brain17): join 117 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 77 (hit 0, fell 0). B (brain17): join 89 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 82 (hit 0, fell 0).
- r4-blitz5la-0: A (brain17): join 82 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 83 (hit 0, fell 0). B (brain17): join 93 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 82 (hit 0, fell 0).
- r4-blitz5la-jav15: A (brain17): join 98 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 92 (hit 0, fell 0). B (brain17): join 91 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 105 (hit 0, fell 0).

**Likely or proven:** r4-blitz5-0: a mirror, so the A/B split is a check on noise (-1.9 standard errors from even). r4-blitz5-jav15: a mirror, so the A/B split is a check on noise (-1.9 standard errors from even). r4-std7-0: a mirror, so the A/B split is a check on noise (-1.1 standard errors from even). r4-std7-jav15: a mirror, so the A/B split is a check on noise (+0.8 standard errors from even). r4-blitz5la-0: a mirror, so the A/B split is a check on noise (-1.4 standard errors from even). r4-blitz5la-jav15: a mirror, so the A/B split is a check on noise (-0.3 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (7 turns, KO): seed HT9R-DVZQ-4G58 (r4-blitz5la-jav15, game 195) [watch](https://productofdefiance.github.io/Flagfall/pr/202/?watch=HT9R-DVZQ-4G58&v=v4.11.00%2B055&rules=v3.15&format=blitz5&n=brain17&s=brain17&mixn=default&mixs=default&first=S&ln=HM.HA.LM.LR.LA&ls=HM.HA.LM.LR.LA&set=specials.javelin.mult%3A1.5)
- longest game (35 turns, turn limit, draw): seed EEB4-77PS-9B77 (r4-std7-0, game 80) [watch](https://productofdefiance.github.io/Flagfall/pr/202/?watch=EEB4-77PS-9B77&v=v4.11.00%2B055&rules=v3.15&format=std7&n=brain17&s=brain17&mixn=default&mixs=default&first=N)
