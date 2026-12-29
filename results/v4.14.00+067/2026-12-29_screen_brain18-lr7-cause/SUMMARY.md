# brain18-lr7-cause

**Question:** Brief 067, F069-3: why the first mover wins only 12.0% of decided games in seven Light Ranged mirrors on v3.18 (31.2% on v3.17). Brain 17 mirrors on the filed lines' own deals (brace-benefits-read, brace-all-lr): Quick Draw off, then Quick Draw at a quarter of its damage with the bot bracing for it as much as today.

**Answer:** lr7-no-quickdraw: mirror, 82.5% ended on the turn limit, A/B 41–42; lr7-quarter-quickdraw: mirror, 14.3% ended on the turn limit, A/B 186–189.

**Key table** (v4.14.00+067, 800 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| lr7-no-quickdraw: brain17 v brain17, std7, mixed | 400 | 31 | 39 | 10 | 3 | 317 | 16.8% | 0.3% | 0.5% | 82.5% | 0.5% | 33.95 | 37.1% |
| lr7-quarter-quickdraw: brain17:quickDrawBrace=6 v brain17:quickDrawBrace=6, std7, mixed | 400 | 175 | 168 | 11 | 21 | 25 | 70.8% | 3.5% | 11.5% | 14.3% | 6.8% | 15.9 | 13.4% |

**Stalls** (`tables/stall.csv`):
- lr7-no-quickdraw: first attack on turn 2.6 and last damage on turn 9.0 on average (turn-limit games: 2.6 and 4.8). Turn-limit games end with 61.7 side-turns without an attack or pull on average. 97.6% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- lr7-quarter-quickdraw: first attack on turn 2.0 and last damage on turn 14.2 on average (turn-limit games: 2.1 and 23.0). Turn-limit games end with 24.8 side-turns without an attack or pull on average. 73.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- lr7-no-quickdraw: A (brain17): join 33 (hit 0, fell 0), threatened 17 (hit 1, fell 1), free 58 (hit 0, fell 0). B (brain17): join 33 (hit 0, fell 0), threatened 12 (hit 0, fell 0), free 56 (hit 1, fell 0).
- lr7-quarter-quickdraw: A (brain17:quickDrawBrace=6): join 188 (hit 0, fell 0), threatened 73 (hit 5, fell 1), free 249 (hit 10, fell 4). B (brain17:quickDrawBrace=6): join 167 (hit 0, fell 0), threatened 81 (hit 6, fell 3), free 283 (hit 6, fell 6).

**Likely or proven:** lr7-no-quickdraw: a mirror, so the A/B split is a check on noise (-0.0 standard errors from even). lr7-quarter-quickdraw: a mirror, so the A/B split is a check on noise (-0.1 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** F069-3

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed ZVQG-LKGR-8RU3 (lr7-quarter-quickdraw, game 57) [watch](https://productofdefiance.github.io/Flagfall/pr/234/?watch=ZVQG-LKGR-8RU3&v=v4.14.00%2B067&rules=v3.18&format=std7&n=brain17%3AquickDrawBrace%3D6&s=brain17%3AquickDrawBrace%3D6&mixn=mixed&mixs=mixed&first=S&ln=LR.LR.LR.LR.LR.LR.LR&ls=LR.LR.LR.LR.LR.LR.LR&set=game.quickDrawPct%3A8)
- longest game (35 turns, turn limit, draw): seed 9YPL-WWSU-ACBD (lr7-no-quickdraw, game 0) [watch](https://productofdefiance.github.io/Flagfall/pr/234/?watch=9YPL-WWSU-ACBD&v=v4.14.00%2B067&rules=v3.18&format=std7&n=brain17&s=brain17&mixn=mixed&mixs=mixed&first=N&ln=LR.LR.LR.LR.LR.LR.LR&ls=LR.LR.LR.LR.LR.LR.LR&set=game.quickDrawPct%3A0)
