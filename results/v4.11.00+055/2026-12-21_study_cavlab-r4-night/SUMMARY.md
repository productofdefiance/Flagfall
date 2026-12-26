# cavlab-r4-night

**Question:** Brief 055 Reading 4 at 1,000 games a line, in the night window (the Editor, 21 Dec, F055-1): 5v5 and 7v7, version 0 (v3.15) against Javelin 1.5 times a normal hit alone (set specials.javelin.mult 1.5), Brain 17 mirrors, fresh deals, the same deals for both versions. Six lines: the default mirrors at 5v5 and 7v7 (the 5v5 default has no Light Anti-Cavalry, so its two lines should play the same games: the hash measure shows it) and HM HA LM LR LA mirrors at 5v5. Read Light Anti-Cavalry's share of damage first (card_damage: cd_LA / cd_total), then the turn-limit share and the first-mover share of decisive games. Target: turn-limit and first-mover shares within 2 SE of version 0.

**Answer:** r4-blitz5-0: mirror, 8.8% ended on the turn limit, A/B 469–482; r4-blitz5-jav15: mirror, 8.8% ended on the turn limit, A/B 469–482; r4-std7-0: mirror, 10.6% ended on the turn limit, A/B 480–481; r4-std7-jav15: mirror, 9.5% ended on the turn limit, A/B 507–465; r4-blitz5la-0: mirror, 17.5% ended on the turn limit, A/B 511–468; r4-blitz5la-jav15: mirror, 13.8% ended on the turn limit, A/B 515–471.

**Key table** (v4.11.00+055, 6000 games; tiebreak wins counted apart from KOs and draws)

| Matchup | Games | A wins (KO/TKO) | B wins (KO/TKO) | A tiebreak | B tiebreak | Draws | Holder KO | Pull KO | TKO | Ended on turn limit | Games with a pull | Avg turn | First mover's share of decisive |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| r4-blitz5-0: brain17 v brain17, blitz5, default | 1000 | 453 | 459 | 16 | 23 | 49 | 87.6% | 0.0% | 3.6% | 8.8% | 0.1% | 13.76 | 32.4% |
| r4-blitz5-jav15: brain17 v brain17, blitz5, default | 1000 | 453 | 459 | 16 | 23 | 49 | 87.6% | 0.0% | 3.6% | 8.8% | 0.1% | 13.76 | 32.4% |
| r4-std7-0: brain17 v brain17, std7, default | 1000 | 453 | 441 | 27 | 40 | 39 | 85.8% | 0.0% | 3.6% | 10.6% | 0.0% | 17.05 | 49.8% |
| r4-std7-jav15: brain17 v brain17, std7, default | 1000 | 469 | 436 | 38 | 29 | 28 | 88.5% | 0.2% | 1.8% | 9.5% | 0.2% | 16.15 | 45.5% |
| r4-blitz5la-0: brain17 v brain17, blitz5, default | 1000 | 429 | 396 | 82 | 72 | 21 | 72.7% | 0.0% | 9.8% | 17.5% | 0.0% | 14.09 | 54.2% |
| r4-blitz5la-jav15: brain17 v brain17, blitz5, default | 1000 | 444 | 418 | 71 | 53 | 14 | 75.2% | 0.0% | 11.0% | 13.8% | 0.0% | 13.31 | 44.8% |

**Stalls** (`tables/stall.csv`):
- r4-blitz5-0: first attack on turn 1.3 and last damage on turn 13.3 on average (turn-limit games: 1.4 and 20.1). Turn-limit games end with 10.1 side-turns without an attack or pull on average. 65.9% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- r4-blitz5-jav15: first attack on turn 1.3 and last damage on turn 13.3 on average (turn-limit games: 1.4 and 20.1). Turn-limit games end with 10.1 side-turns without an attack or pull on average. 65.9% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- r4-std7-0: first attack on turn 2.1 and last damage on turn 15.9 on average (turn-limit games: 2.1 and 24.2). Turn-limit games end with 22.0 side-turns without an attack or pull on average. 70.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- r4-std7-jav15: first attack on turn 2.1 and last damage on turn 15.4 on average (turn-limit games: 2.1 and 27.2). Turn-limit games end with 15.9 side-turns without an attack or pull on average. 56.8% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- r4-blitz5la-0: first attack on turn 1.0 and last damage on turn 12.2 on average (turn-limit games: 1.0 and 14.1). Turn-limit games end with 22.1 side-turns without an attack or pull on average. 73.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).
- r4-blitz5la-jav15: first attack on turn 1.4 and last damage on turn 11.5 on average (turn-limit games: 1.3 and 12.0). Turn-limit games end with 26.6 side-turns without an attack or pull on average. 95.7% of turn-limit games took their last damage 5 or more side-turns before the end (a starting cut for the stall study, not a definition of a stall).

**Holder sorties** (the holder leaves its own flag: join = B4, threatened = an enemy could pull the empty flag next turn, free = none could; hit / fell = the flag lost HP / fell before a unit stood on it again):
- r4-blitz5-0: A (brain17): join 361 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 354 (hit 0, fell 0). B (brain17): join 394 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 343 (hit 1, fell 0).
- r4-blitz5-jav15: A (brain17): join 361 (hit 0, fell 0), threatened 4 (hit 0, fell 0), free 354 (hit 0, fell 0). B (brain17): join 394 (hit 0, fell 0), threatened 3 (hit 0, fell 0), free 343 (hit 1, fell 0).
- r4-std7-0: A (brain17): join 471 (hit 0, fell 0), threatened 14 (hit 0, fell 0), free 352 (hit 0, fell 0). B (brain17): join 487 (hit 0, fell 0), threatened 5 (hit 0, fell 0), free 350 (hit 0, fell 0).
- r4-std7-jav15: A (brain17): join 491 (hit 0, fell 0), threatened 6 (hit 0, fell 0), free 249 (hit 0, fell 0). B (brain17): join 423 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 311 (hit 2, fell 2).
- r4-blitz5la-0: A (brain17): join 464 (hit 0, fell 0), threatened 8 (hit 0, fell 0), free 405 (hit 0, fell 0). B (brain17): join 434 (hit 0, fell 0), threatened 7 (hit 0, fell 0), free 438 (hit 0, fell 0).
- r4-blitz5la-jav15: A (brain17): join 489 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 426 (hit 0, fell 0). B (brain17): join 460 (hit 0, fell 0), threatened 1 (hit 0, fell 0), free 445 (hit 0, fell 0).

**Likely or proven:** r4-blitz5-0: a mirror, so the A/B split is a check on noise (-0.4 standard errors from even). r4-blitz5-jav15: a mirror, so the A/B split is a check on noise (-0.4 standard errors from even). r4-std7-0: a mirror, so the A/B split is a check on noise (-0.0 standard errors from even). r4-std7-jav15: a mirror, so the A/B split is a check on noise (+1.3 standard errors from even). r4-blitz5la-0: a mirror, so the A/B split is a check on noise (+1.4 standard errors from even). r4-blitz5la-jav15: a mirror, so the A/B split is a check on noise (+1.4 standard errors from even). Any cause behind a difference is likely, not isolated, unless a run was built to isolate it.

**Flags raised:** none

**Replay the odd games:** each row of `games.csv` has a `replay` link that opens that game on the board.
- shortest game (6 turns, KO): seed WCDM-9TF9-2QEF (r4-blitz5la-jav15, game 280) [watch](https://productofdefiance.github.io/Flagfall/pr/202/?watch=WCDM-9TF9-2QEF&v=v4.11.00%2B055&rules=v3.15&format=blitz5&n=brain17&s=brain17&mixn=default&mixs=default&first=N&ln=HM.HA.LM.LR.LA&ls=HM.HA.LM.LR.LA&set=specials.javelin.mult%3A1.5)
- longest game (35 turns, turn limit, more pull damage): seed WJ9T-WW35-C7Q3 (r4-std7-0, game 120) [watch](https://productofdefiance.github.io/Flagfall/pr/202/?watch=WJ9T-WW35-C7Q3&v=v4.11.00%2B055&rules=v3.15&format=std7&n=brain17&s=brain17&mixn=default&mixs=default&first=N)
