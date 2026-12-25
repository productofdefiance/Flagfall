# onetype-mirrors-screen

**Question:** The Editor's one-type series (Games 18 to 25, Bot and evidence): does Brain 17 play each unit type in a one-type mirror the way it played against the Editor? Brain 17 against itself on v3.15, one-type squads on both sides: the six foot types at 7v7 (7 of one type) and the two Cavalry types at 13v13 (6 riders and a Heavy Anti-Cavalry keeper), 200 games each, each side and each move order equally. Readings: how games end and the turn-limit share by type, first-mover share, specials warmed, fired and lapsed by type, braces and braces with no threat, attacks per game. A screen: no pass mark; gaps under about 4 points are noise (F23).

**Answer:** 8 matchups, 1600 games (per-matchup numbers in tables/outcomes.csv). Mirrors ended on the turn limit in 31.3% of games.

**Key table** (v4.11.01+pr198, 1600 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| lm-7: brain17 v brain17, std7, mixed | 200 | 90 | 89 | 6 | 3 | 12 | 82.0% | 3.5% | 4.0% | 10.5% | 4.0% | 12.43 | 57.5% |
| la-7: brain17 v brain17, std7, mixed | 200 | 96 | 77 | 8 | 8 | 11 | 72.5% | 2.0% | 12.0% | 13.5% | 2.5% | 23.98 | 50.9% |
| hr-7: brain17 v brain17, std7, mixed | 200 | 28 | 24 | 2 | 2 | 144 | 15.0% | 1.0% | 10.0% | 74.0% | 1.0% | 29.94 | 71.2% |
| lr-7: brain17 v brain17, std7, mixed | 200 | 40 | 48 | 2 | 0 | 110 | 36.5% | 3.0% | 4.5% | 56.0% | 4.0% | 25.55 | 42.0% |
| hm-7: brain17 v brain17, std7, mixed | 200 | 73 | 63 | 7 | 4 | 53 | 67.0% | 0.0% | 1.0% | 32.0% | 0.0% | 33.8 | 83.8% |
| ha-7: brain17 v brain17, std7, mixed | 200 | 60 | 69 | 11 | 7 | 53 | 64.5% | 0.0% | 0.0% | 35.5% | 0.0% | 33.57 | 80.6% |
| lc-13: brain17 v brain17, s13, mixed | 200 | 74 | 89 | 20 | 11 | 6 | 79.5% | 0.0% | 2.0% | 18.5% | 0.0% | 18.82 | 44.2% |
| hc-13: brain17 v brain17, s13, mixed | 200 | 85 | 94 | 10 | 8 | 3 | 89.5% | 0.0% | 0.0% | 10.5% | 0.0% | 36.78 | 46.4% |

**Stalls** (`tables/stall.csv`):
- lm-7: first attack on turn 2.7 and last damage on turn 9.9 on average (turn-limit games: 2.3 and 10.7). Turn-limit games end with 49.3 side-turns without an attack or pull on average. 81.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- la-7: first attack on turn 1.6 and last damage on turn 22.0 on average (turn-limit games: 1.5 and 20.2). Turn-limit games end with 30.6 side-turns without an attack or pull on average. 81.5% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- hr-7: first attack on turn 3.2 and last damage on turn 10.3 on average (turn-limit games: 3.2 and 8.4). Turn-limit games end with 53.9 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- lr-7: first attack on turn 3.0 and last damage on turn 8.1 on average (turn-limit games: 2.4 and 3.8). Turn-limit games end with 62.6 side-turns without an attack or pull on average. 98.2% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- hm-7: first attack on turn 3.5 and last damage on turn 25.9 on average (turn-limit games: 3.2 and 10.2). Turn-limit games end with 50.4 side-turns without an attack or pull on average. 82.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- ha-7: first attack on turn 3.6 and last damage on turn 26.0 on average (turn-limit games: 3.2 and 13.8). Turn-limit games end with 43.2 side-turns without an attack or pull on average. 76.1% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- lc-13: first attack on turn 2.5 and last damage on turn 18.0 on average (turn-limit games: 2.1 and 45.6). Turn-limit games end with 9.0 side-turns without an attack or pull on average. 10.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- hc-13: first attack on turn 4.8 and last damage on turn 36.1 on average (turn-limit games: 4.4 and 43.6). Turn-limit games end with 13.1 side-turns without an attack or pull on average. 19.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- lm-7: A (brain17): join 69 (hit 0, fell 0), threatened 67 (hit 1, fell 1), free 33 (hit 2, fell 1). B (brain17): join 78 (hit 0, fell 0), threatened 60 (hit 1, fell 1), free 36 (hit 4, fell 4).
- la-7: A (brain17): join 81 (hit 0, fell 0), threatened 115 (hit 2, fell 2), free 120 (hit 1, fell 1). B (brain17): join 65 (hit 0, fell 0), threatened 107 (hit 0, fell 0), free 139 (hit 2, fell 1).
- hr-7: A (brain17): join 64 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 131 (hit 2, fell 2). B (brain17): join 53 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 156 (hit 0, fell 0).
- lr-7: A (brain17): join 36 (hit 0, fell 0), threatened 14 (hit 3, fell 3), free 48 (hit 1, fell 1). B (brain17): join 43 (hit 0, fell 0), threatened 13 (hit 2, fell 2), free 52 (hit 2, fell 0).
- hm-7: A (brain17): join 74 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 0 (hit 0, fell 0). B (brain17): join 50 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 0 (hit 0, fell 0).
- ha-7: A (brain17): join 53 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 7 (hit 0, fell 0). B (brain17): join 48 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 7 (hit 0, fell 0).
- lc-13: A (brain17): join 59 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 0 (hit 0, fell 0). B (brain17): join 65 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 0 (hit 0, fell 0).
- hc-13: A (brain17): join 13 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 2 (hit 0, fell 0). B (brain17): join 9 (hit 0, fell 0), threatened 0 (hit 0, fell 0), free 0 (hit 0, fell 0).

**Likely or proven:** lm-7: a mirror, so the A/B split is a check on noise (+0.3 standard errors from even). la-7: a mirror, so the A/B split is a check on noise (+1.3 standard errors from even). hr-7: a mirror, so the A/B split is a check on noise (+0.3 standard errors from even). lr-7: a mirror, so the A/B split is a check on noise (-0.4 standard errors from even). hm-7: a mirror, so the A/B split is a check on noise (+0.9 standard errors from even). ha-7: a mirror, so the A/B split is a check on noise (-0.4 standard errors from even). lc-13: a mirror, so the A/B split is a check on noise (-0.4 standard errors from even). hc-13: a mirror, so the A/B split is a check on noise (-0.5 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (5 turns, KO): seed 6FRS-K7KV-N7Z2 (lm-7, game 31) [watch](https://productofdefiance.github.io/Flagfall/pr/198/?watch=6FRS-K7KV-N7Z2&v=v4.11.01%2Bpr198&rules=v3.15&format=std7&n=brain17&s=brain17&mixn=mixed&mixs=mixed&first=S&ln=LM.LM.LM.LM.LM.LM.LM&ls=LM.LM.LM.LM.LM.LM.LM)
- longest game (50 turns, turn limit, more pull damage): seed WZQS-V3LC-UUDK (lc-13, game 60) [watch](https://productofdefiance.github.io/Flagfall/pr/198/?watch=WZQS-V3LC-UUDK&v=v4.11.01%2Bpr198&rules=v3.15&format=s13&n=brain17&s=brain17&mixn=mixed&mixs=mixed&first=N&ln=HA.LC.LC.LC.LC.LC.LC&ls=HA.LC.LC.LC.LC.LC.LC)
