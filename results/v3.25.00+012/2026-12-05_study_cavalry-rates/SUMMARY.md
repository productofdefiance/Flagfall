# cavalry-rates

**Question:** Bot minimum rates (Brief 012): Brain 11 against itself on v3.11, 400 seeded games per format: balanced 9v9 and 13v13 (default lineups) and the Cavalry-heavy 9v9 (HC HC LC HM HA HR). Charge and Breakaway rates, braces, vaults, Trample, Pursuit, holder sorties, games after a side lost its last foot unit, keepers lost.

**Answer:** rates-9: mirror, 11.5% ended on the turn limit, A/B 197–202; rates-13: mirror, 7.5% ended on the turn limit, A/B 215–182; rates-heavy-9: mirror, 7.0% ended on the turn limit, A/B 213–183.

**Key table** (v3.25.00+012, 1200 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| rates-9: brain11 v brain11, s9, default | 400 | 180 | 174 | 17 | 28 | 1 | 85.5% | 0.0% | 3.0% | 11.5% | 0.0% | 17.11 | 44.6% |
| rates-13: brain11 v brain11, s13, default | 400 | 202 | 168 | 13 | 14 | 3 | 91.8% | 0.0% | 0.8% | 7.5% | 0.0% | 17.95 | 28.9% |
| rates-heavy-9: brain11 v brain11, s9, mixed | 400 | 199 | 173 | 14 | 10 | 4 | 91.3% | 0.0% | 1.8% | 7.0% | 0.0% | 14.96 | 50.8% |

**Checks:** all 62 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- rates-9: first attack on turn 2.1 and last damage on turn 14.2 on average (turn-limit games: 2.2 and 14.5). Turn-limit games end with 51.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- rates-13: first attack on turn 2.0 and last damage on turn 15.3 on average (turn-limit games: 2.0 and 14.5). Turn-limit games end with 71.3 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- rates-heavy-9: first attack on turn 2.0 and last damage on turn 13.2 on average (turn-limit games: 1.8 and 14.1). Turn-limit games end with 52.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- rates-9: A (brain11): join 159 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 86 (hit 0, fell 0). B (brain11): join 151 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 90 (hit 0, fell 0).
- rates-13: A (brain11): join 150 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 128 (hit 0, fell 0). B (brain11): join 125 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 129 (hit 0, fell 0).
- rates-heavy-9: A (brain11): join 135 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 52 (hit 0, fell 0). B (brain11): join 110 (hit 0, fell 0), threatened 2 (hit 0, fell 0), free 47 (hit 0, fell 0).

**Likely or proven:** rates-9: a mirror, so the A/B split is a check on noise (-0.2 standard errors from even). rates-13: a mirror, so the A/B split is a check on noise (+1.7 standard errors from even). rates-heavy-9: a mirror, so the A/B split is a check on noise (+1.5 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (8 turns, KO): seed GJWQ-TL2N-93G2 (rates-heavy-9, game 310) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=GJWQ-TL2N-93G2&v=v3.25.00%2B012&rules=v3.11&format=s9&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=N&ln=HC.HC.LC.HM.HA.HR&ls=HC.HC.LC.HM.HA.HR)
- longest game (50 turns, turn limit, more pull damage): seed DBC3-RKAB-LAXD (rates-13, game 20) [watch](https://productofdefiance.github.io/Flagfall/pr/111/?watch=DBC3-RKAB-LAXD&v=v3.25.00%2B012&rules=v3.11&format=s13&n=brain11&s=brain11&mixn=default&mixs=default&first=N)
