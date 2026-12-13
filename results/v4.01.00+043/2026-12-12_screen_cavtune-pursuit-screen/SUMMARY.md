# cavtune-pursuit-screen

**Question:** Brief 043 item 9, the Pursuit probe: Brain 12 mirrors at 9v9 and 13v13, v3.12, default lineups, 400 games each (200 per side), today's Pursuit (20% of the Light Cavalry's Strength) against Pursuit without damage (set game.pursuitDamagePct 0: still fires, still costs 1 Stamina next turn), on the same deals. First: how often Pursuit fires (games with a Pursuit, Pursuits per game, damage, units removed). Under about 1 game in 10: stop at the screen, the bot doesn't trigger Pursuit enough to judge. The bot isn't taught the variant. A screen: gaps under about 4 points are noise (F23).

**Answer:** today-9: mirror, 10.5% ended on the turn limit, A/B 210–189; nodamage-9: mirror, 10.3% ended on the turn limit, A/B 210–189; today-13: mirror, 8.0% ended on the turn limit, A/B 195–201; nodamage-13: mirror, 8.0% ended on the turn limit, A/B 195–201.

**Key table** (v4.01.00+043, 1600 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| today-9: brain12 v brain12, s9, default | 400 | 193 | 165 | 17 | 24 | 1 | 86.0% | 0.0% | 3.5% | 10.5% | 0.0% | 16.61 | 47.8% |
| nodamage-9: brain12 v brain12, s9, default | 400 | 194 | 165 | 16 | 24 | 1 | 86.0% | 0.3% | 3.5% | 10.3% | 0.3% | 16.54 | 47.9% |
| today-13: brain12 v brain12, s13, default | 400 | 180 | 188 | 15 | 13 | 4 | 90.5% | 0.3% | 1.3% | 8.0% | 0.3% | 17.9 | 29.6% |
| nodamage-13: brain12 v brain12, s13, default | 400 | 180 | 188 | 15 | 13 | 4 | 90.5% | 0.3% | 1.3% | 8.0% | 0.3% | 17.9 | 29.6% |

**Checks:** all 64 passed (`tables/checks.csv`, hashes in `tables/hashes.txt`).

**Stalls** (`tables/stall.csv`):
- today-9: first attack on turn 2.1 and last damage on turn 13.9 on average (turn-limit games: 2.2 and 14.0). Turn-limit games end with 52.4 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- nodamage-9: first attack on turn 2.1 and last damage on turn 13.9 on average (turn-limit games: 2.2 and 14.0). Turn-limit games end with 52.5 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- today-13: first attack on turn 2.0 and last damage on turn 15.1 on average (turn-limit games: 2.0 and 14.9). Turn-limit games end with 70.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- nodamage-13: first attack on turn 2.0 and last damage on turn 15.1 on average (turn-limit games: 2.0 and 14.9). Turn-limit games end with 70.8 side-turns without an attack or pull on average. 100.0% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- today-9: A (brain12): join 152 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 74 (hit 0, fell 0). B (brain12): join 155 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 78 (hit 0, fell 0).
- nodamage-9: A (brain12): join 151 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 74 (hit 0, fell 0). B (brain12): join 155 (hit 0, fell 0), threatened 4 (hit 1, fell 1), free 77 (hit 0, fell 0).
- today-13: A (brain12): join 135 (hit 0, fell 0), threatened 2 (hit 1, fell 1), free 147 (hit 0, fell 0). B (brain12): join 131 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 126 (hit 0, fell 0).
- nodamage-13: A (brain12): join 135 (hit 0, fell 0), threatened 2 (hit 1, fell 1), free 147 (hit 0, fell 0). B (brain12): join 131 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 126 (hit 0, fell 0).

**Likely or proven:** today-9: a mirror, so the A/B split is a check on noise (+1.0 standard errors from even). nodamage-9: a mirror, so the A/B split is a check on noise (+1.0 standard errors from even). today-13: a mirror, so the A/B split is a check on noise (-0.3 standard errors from even). nodamage-13: a mirror, so the A/B split is a check on noise (-0.3 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (9 turns, KO): seed G6MD-D2AF-G28D (today-9, game 80) [watch](https://productofdefiance.github.io/Flagfall/pr/129/?watch=G6MD-D2AF-G28D&v=v4.01.00%2B043&rules=v3.12&format=s9&n=brain12&s=brain12&mixn=default&mixs=default&first=N)
- longest game (50 turns, turn limit, fewer beings lost): seed UWH8-D9KT-8V4C (today-13, game 60) [watch](https://productofdefiance.github.io/Flagfall/pr/129/?watch=UWH8-D9KT-8V4C&v=v4.01.00%2B043&rules=v3.12&format=s13&n=brain12&s=brain12&mixn=default&mixs=default&first=N)
