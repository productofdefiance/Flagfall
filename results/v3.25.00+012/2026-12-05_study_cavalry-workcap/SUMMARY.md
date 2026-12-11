# cavalry-workcap

**Question:** The work cap's cost with Cavalry (Brief 012, decision F): Brain 11 against Brain 11, and Brain 11 with plan5.workCap 0 against Brain 11, on the same deals, balanced 13v13 and the Cavalry-heavy 9v9, 200 games per side. How many games differ at all, and the win share among those (tiebreak wins apart).

**Answer:** cap-13: mirror, 7.3% ended on the turn limit, A/B 203–194; nocap-13: brain11:workCap=0 took 51.4% of games against brain11 (decisive 192–179, tiebreak 12–14, draws 3); cap-heavy-9: mirror, 6.3% ended on the turn limit, A/B 184–214; nocap-heavy-9: brain11:workCap=0 took 46.3% of games against brain11 (decisive 173–202, tiebreak 11–12, draws 2).

**Key table** (v3.25.00+012, 1600 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| cap-13: brain11 v brain11, s13, default | 400 | 191 | 180 | 12 | 14 | 3 | 90.0% | 0.3% | 2.5% | 7.3% | 1.0% | 17.88 | 31.0% |
| nocap-13: brain11:workCap=0 v brain11, s13, default | 400 | 192 | 179 | 12 | 14 | 3 | 90.0% | 0.3% | 2.5% | 7.3% | 1.0% | 17.86 | 31.3% |
| cap-heavy-9: brain11 v brain11, s9, mixed | 400 | 173 | 202 | 11 | 12 | 2 | 92.5% | 0.3% | 1.0% | 6.3% | 0.3% | 14.52 | 55.7% |
| nocap-heavy-9: brain11:workCap=0 v brain11, s9, mixed | 400 | 173 | 202 | 11 | 12 | 2 | 92.5% | 0.3% | 1.0% | 6.3% | 0.3% | 14.52 | 55.7% |

**Checks:** all 62 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- cap-13: first attack on turn 2.0 and last damage on turn 15.4 on average (turn-limit games: 2.0 and 16.0). Turn-limit games end with 68.6 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- nocap-13: first attack on turn 2.0 and last damage on turn 15.4 on average (turn-limit games: 2.0 and 16.0). Turn-limit games end with 68.6 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- cap-heavy-9: first attack on turn 2.0 and last damage on turn 12.9 on average (turn-limit games: 1.8 and 13.7). Turn-limit games end with 53.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- nocap-heavy-9: first attack on turn 2.0 and last damage on turn 12.9 on average (turn-limit games: 1.8 and 13.7). Turn-limit games end with 53.1 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- cap-13: A (brain11): join 135 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 138 (hit 1, fell 0). B (brain11): join 131 (hit 0, fell 0), threatened 3 (hit 2, fell 1), free 147 (hit 1, fell 0).
- nocap-13: A (brain11:workCap=0): join 137 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 138 (hit 1, fell 0). B (brain11): join 130 (hit 0, fell 0), threatened 3 (hit 2, fell 1), free 147 (hit 1, fell 0).
- cap-heavy-9: A (brain11): join 117 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 53 (hit 0, fell 0). B (brain11): join 139 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 51 (hit 1, fell 1).
- nocap-heavy-9: A (brain11:workCap=0): join 117 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 53 (hit 0, fell 0). B (brain11): join 139 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 51 (hit 1, fell 1).

**Likely or proven:** cap-13: a mirror, so the A/B split is a check on noise (+0.4 standard errors from even). nocap-13: within noise (0.6 standard errors; F23 asks for 2+ at 1,000+ games before ruling). cap-heavy-9: a mirror, so the A/B split is a check on noise (-1.5 standard errors from even). nocap-heavy-9: within noise (-1.5 standard errors; F23 asks for 2+ at 1,000+ games before ruling). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed G74D-Q48R-NWU6 (cap-heavy-9, game 361) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=G74D-Q48R-NWU6&v=v3.25.00%2B012&rules=v3.11&format=s9&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=S&ln=HC.HC.LC.HM.HA.HR&ls=HC.HC.LC.HM.HA.HR)
- longest game (50 turns, turn limit, draw): seed YK3V-CA3X-6P7X (cap-13, game 0) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=YK3V-CA3X-6P7X&v=v3.25.00%2B012&rules=v3.11&format=s13&n=brain11&s=brain11&mixn=default&mixs=default&first=N)
