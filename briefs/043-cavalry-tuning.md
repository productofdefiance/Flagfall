# Brief 043 — Cavalry tuning round: what works when the bot plays Cavalry (Brain 12)

| | |
|---|---|
| Game version | **YY** (a new brain, Brain 12). Size only: the number is counted at merge. Add `releases/043.json` (`"bump": "YY"`, `"brain": "brain12"` if Brain 12 becomes the default, else `null`) and `changelog/043.md`. If the Report recommends no Brain 12 at all, raise an `ASK` before leaving Draft: the Editor then rules the size |
| Chat name | FF Build 043 Cavalry Tuning |
| Lane | Bot (with Lab measures) |
| Rule set | none (measured on v3.12, the newest). One sim-only rule probe (item 5) through an existing number (`game.pursuitDamagePct`), set only by a lab order's `set`, in no preset |
| Date | 12 Dec 2026, about 4:45 am EST (chat FF Bot v4.01.00); amended 12 Dec, about 8:35 am EST (see Amendments) |
| Goal | Tune the bot's brain settings so its Cavalry play, its fort defence and its 5v5 Arc Hit warm-ups stop wasting games, and measure one parked Pursuit rule idea, with no screen and no rule change |
| Branch | Any branch your session may push to, started from `brief/043-cavalry-tuning` |
| Flags | Takes up F012-3 (trampleBrace 0), F012-7, F040-3 and F041-1 (all ruled into this round by the Editor). Close F041-1 in `flags/041.md` when done. Open new ones in `flags/043.md` |
| Waits on | none |
| Order | **Can start now**, beside 042 (screens only; no shared file). Don't touch `board/app.js` or any screen file: the app.js split follows 042, and a label for a new setting comes from `LABELS` in `brain.js`. Rule changes stay one at a time: none is open, and this build changes no preset |

## Context
The Editor, 6 Dec: right after the Arc Hit build, a small Cavalry-only tuning round, "not coaching, but testing what works when the bot plays Cavalry", so his own Cavalry games aren't wasted. It is not the coaching kit (much larger, later). He added F040-3 and F041-1 to it (12 Dec, Dev Handover Roadmap 0b). Brain settings only, no screens.

What we know going in (all Brain 11 on v3.11 or v3.12; Reports and flags of 012, 040, 041):
- **The bot's Cavalry knowledge is worth little.** Brain 11 taught against untaught (`cav.taught` 0, riders played like foot units): 9v9 53.5% of decisive games; 13v13 50.7% over 2,000 games, level. `cav.trampleBrace` 0 gave 54.1% at 9v9 (+2.47 SE) and 50.05% at 13v13 (`results/v3.25.00+012/2026-12-06_study_cavalry-bar-2`).
- **Riders warm up for rides that never come** (F012-7). Breakaway warm-ups lapse unfired 31 to 47% of the time, Charge 20 to 28%; warming without riding costs about 8 points (session probe). The warm-up's worth is a flat guess (`cav.chargeGuess` 2, `cav.breakGuess` 2), whatever the ride next turn.
- **The holder dies on its own flag** (F040-3). Brain 11's KO losses to Brain 10: 65 of 69 (5v5) and 80 of 81 (7v7) were its holder finished on its flag. In a 160-game sample, every one: holder not braced, no friend within 2 hexes, 1 to 3 enemies next to it. Example seed AKG6-X9EU-QLJV, turn 12 (5v5, brain11 v brain10).
- **5v5 stalls rose with v3.12** (F041-1). Turn-limit games 31.0% to 36.8% on the same 400 seeds; release runs 26.9% to 33.6%. A brain with `model.arcEmpty` 0 plays v3.12 exactly as v3.11, so the gap is the bot's use of hex centres. Likely the warm-up estimate (37 more Arc Hits warmed, 29 more lapse, 4 hex centres fired), not isolated. The hex-centre pair is weighted like a friend next to the target, 0.5 (`bot.js` `specMult`). Example seed GRVX-RJNA-CB3D.
- **Pursuit without damage** (the Editor's idea, parked 6 Dec; corrected 12 Dec, see Amendments): a unit that is Pursued **only loses Stamina** (−1 next turn, as now) and **takes no HP damage** (today 20% of the Light Cavalry's Strength, 1.5). A sim-only variant beside today's rule; a rule change only on his lock, in its own rule set. Pursuit is rare in bot games: 3 Pursuits in 2,000 of brief 012's games, so the probe may show nothing (see item 9).

What this round can't do, said up front: F012-4 found two riders worth 5.0% (9v9) and 13.0% (13v13) of decisive games against the four foot units they replace. That gap is far bigger than any setting has moved so far. This round makes the bot ride less badly; it is not the balance study (after coaching, separating rider strength from holder depth) and won't make a rider worth 2 UC.

## Scope
In: four brain settings (two new, two swept), the fort-defence settings for F040-3, Brain 12 built from the winners, one sim-only rule probe through a number every Cavalry rule set already has (no engine change for it), the measurements below.
Out: any preset change or new rule set; any screen; the coaching kit and its sliders plan; move-order tuning (13v13's first mover 32.1% is a known reading, not this brief's); Brains 5 to 11 (they keep playing exactly as now); retiring any setting (no setting is retired, the Editor, 18 Nov).

## What to build

### 1. New settings on Brain 11, each at a value that plays exactly as today
Adding them to Brain 11 at today's values needs no new brain number and must leave `sims/brainhash.js` unchanged for every brain. Each gets a `LABELS` line, travels in watch links and lab orders (`watch.js` `brainFromSpec`, `bot.js` groups, `sims/brainhash.js`), and gets a test that a spec carrying it replays.

1. **`cav.warmRide`** (F012-7; Brain 11 value 0 = off). A rider warms Charge or Breakaway only when its best ride next turn, from where it will stand, is worth at least `warmRide` × its guess (`chargeGuess` for Charge, `breakGuess` for Breakaway, in the same units the guess uses). "Best ride next turn" uses the enemy positions as they stand now and the rider's reach next turn (no new search: the work cap of 10,000 positions per side-turn stays, and the Report shows it didn't grow the median). Read only when `cav.taught` is 1, so the untaught side of the bar is unchanged.
2. **`model.arcPair`** (F041-1; Brain 11 value 0.5). The weight of a hex-centre pair (two enemies a hex centre could catch together) in `specMult`'s Arc Hit estimate, split from the friend-next-to-target weight, which stays 0.5. At 0.5 it must reproduce today's formula exactly (today's `0.5 × min(2, max(near, min(1, arcPairs)))` equals `max(0.5 × min(2, near), arcPair × min(1, arcPairs))` at 0.5; test it game for game). The same estimate reads an enemy's warmed Arc Hit in the threat reading, as now.
3. **Fort defence** (F040-3; both 0 on Brain 11). Two settings, each read only when our holder is on its flag and the enemy could finish its pool next turn (the same "could finish" reading `model.fortFlag` uses):
   - **`model.fortBrace`**: bracing the holder on its flag is worth `fortBrace` × the pool HP the brace would save over the enemy's next turn (the shared brace reduction on each hit it could take), on top of what the model already scores.
   - **`model.fortGuard`**: each friend that ends its turn within 2 hexes of that holder adds `fortGuard` × `model.pull` (counting up to 2 friends). It must not pull a friend off its own task when no enemy can finish the pool: no threat, no value.

### 2. Settings swept, not built
- **`cav.trampleBrace`**: 0, 0.25 and 0.5 (Brain 11 is 0.5).
- `cav.chargeGuess` and `cav.breakGuess` stay at 2 unless the `warmRide` screen shows the guess itself is off; if so, say so as an `ASK` with numbers, don't sweep them here.

### 3. Brain 12
A copy of Brain 11 with the winning values from Stage A (below), id `brain12`, name "Brain 12 (Cavalry tuning)". One value per setting for every format. If the best value of a setting differs between formats by more than the noise (about 4 points on 1,000 games), raise an `ASK` with the numbers rather than building per-format values: the Editor agreed per-format bot behaviour in principle (F022-10), but there is no per-format plumbing yet and it gets its own brief. Brain 12 becomes the default (`DEFAULT_OPPONENT = "brain12"`) only if Stage B's rule for the default holds.

### 4. Lab measures (added, never renamed; `sims/lab/measures.js`)
- **Warm-ups per special**: warmed, fired, lapsed, per game and per side, for every special (riders and foot). This answers F012-7 and F041-1 directly and shows whether other specials lapse too (Arrow Storm did, F028-3).
- **Fort deaths**: per side, holder finished on its own flag, split by braced or not and friends within 2 hexes (0, 1, 2+), as F040-3's sample read it.
- **Ride-overs**: units ridden over by Breakaway, and how many were braced.

### 5. The Pursuit probe (sim-only; no engine change)
Every Cavalry rule set already has `game.pursuitDamagePct` (20: the unit leaving contact takes 20% of the braced Light Cavalry's Strength, flat) and `game.pursuitStamina` (1). The probe is a lab order with `set: { "game.pursuitDamagePct": 0 }`: Pursuit still fires as today and still costs the Pursued unit 1 Stamina next turn, but deals no damage. The replay link already carries `set=`. No new Stamina modifier, so the floor check is unchanged.

Read through for the 0 case and say in the Report if anything else reads the damage: the ride's "Pursuit removes the rider on the way" refusals (Charge and Breakaway) and the bot's danger reading should simply never trigger at 0. Test: with the number at 0, a Pursuit deals 0 and still records Pursued (−1 Stamina next turn); with no `set`, every preset replays exactly as now. The bot is not taught the variant: say so beside the numbers.

### 6. Tests
A new `board/tests/test_brain12.js` with a `// @test` line:
- `warmRide`: a rider with no ride next turn doesn't warm; the same rider with a ride there does; at 0 it plays as Brain 11.
- `arcPair` 0.5 plays game for game as Brain 11 on v3.12; at 0 a hex-centre pair adds nothing to the warm-up value.
- `fortBrace` and `fortGuard`: seed AKG6-X9EU-QLJV turn 12 or a set position like it: with the setting on, the holder braces or a friend stays within 2 hexes; with no enemy able to finish the pool, neither changes anything.
- Every new setting at its Brain 11 value: Brain 11 hash-identical (`sims/brainhash.js`).

## Rules it touches
None changed by Brain 12. Each needs a test position where the bot reads it: Charge and Breakaway warm-up and firing (6.16, 6.17), Trample and the one-reactor rule (1.12), the fort (4.5: no brace benefit against a holder entering, holding, attacking from or leaving its flag; the holder's own brace still reduces its hits), the holder's pool, Arc Hit's hex centres (6.17, v3.12). The probe touches Pursuit (6.12) and the rides' doomed-ride refusal (6.17, 1.16) only.

## Bot minimum
This build is the bot. The Report proves it with Stage A and B below.

## Measurements
All on v3.12, default lineups, same seeds across the values compared. Reading: a gap under about 4 points is never evidence (CLAUDE.md, F23); head to head, 400 games is ±5 points around 50%. Report wins split as KO, TKO, tiebreak and draw. Daytime screens, overnight confirms, machines as the lab's capacity rules set them.

### Stage A: screens (200 games per side, each setting alone against Brain 11, everything else at Brain 11's values)
1. **`cav.trampleBrace`** 0, 0.25, 0.5 at 9v9 and 13v13: against the untaught side on the bar's own deals (pass: more than 2 SE above 50% of decisive games, as 012's bar) and head to head against Brain 11.
2. **`cav.warmRide`** 0, 0.5, 0.75, 1 at 9v9 and 13v13: the same two readings, plus rider warm-ups lapsed per game (wanted: well under 012's 31 to 47% for Breakaway and 20 to 28% for Charge, without fewer rides fired).
3. **`model.arcPair`** 0, 0.25, 0.5 at 5v5 (the Editor, 12 Dec): turn-limit share (wanted: back toward v3.11's 31.0% on the same seeds; F041-1's seeds), Arc Hits warmed, fired, lapsed, hex centres fired; head to head against Brain 11. Then the chosen value at 7v7, 9v9 and 13v13 to show it costs nothing there.
4. **Fort defence**: `fortBrace` 0, 0.5, 1 and `fortGuard` 0, 0.5, 1 (each alone, then the best pair) at 5v5 and 7v7, head to head against Brain 11 and the fort-deaths measure. Wanted: holder KOs on the flag down, games not lost elsewhere instead; free sorties (040's `holder_sorties`) not frozen. Then the chosen values at 9v9 and 13v13, with a word on the foot keeper (in Cavalry squads it is the only unit that can hold the flag).

### Stage B: confirm (overnight, 1,000 games per side)
5. **Brain 12 against Brain 11** head to head in all four formats.
6. **The bar** at 9v9 and 13v13: Brain 12 against Brain 12 untaught, on the bar's deals.
7. **Baseline table**, Brain 12 mirrors beside Brain 11 mirrors, all four formats: holder KO, pull KO, TKO, tiebreak win, draw, ended on the turn limit, games with a pull, average turn, first mover's share of decisive games. Marked as a brain change for the Trends tab.
8. **Bot turn time**: median and worst positions per side-turn, Brain 12 beside Brain 11 per format. The work cap stays 10,000; any side-turn over 30 s keeps the pull request Draft.
9. **The Pursuit probe**, played by Brain 12 (or Brain 11 if no Brain 12) at 9v9 and 13v13: a 200-game-per-side screen of the variant against today's rule on the same seeds. Report first how often Pursuit fires (012's `pursuit` and `cv_pursuit_*` columns: Pursuits per game, damage, units removed, Stamina taken). If Pursuit fires in fewer than about 1 game in 10, stop at the screen and say so plainly: the bot doesn't trigger Pursuit, so the lab can't judge the idea yet. Otherwise 1,000 overnight if any of these moves more than 4 points: Pursuits per game, units removed by Pursuit, Light Cavalry braces, 012's Measurement 3 recipe (default lineup against the same lineup with HC → HM + LM and LC → LR + LA), turn-limit share. No recommendation to lock; the Editor decides.

**Rule for the default:** Brain 12 becomes the default only if it loses to Brain 11 beyond 2 SE in no format, and it improves at least one of: the 13v13 bar, the 9v9 bar, 5v5 turn-limit share, or fort deaths. Anything mixed (better in one format, worse in another) is an `ASK` with the numbers, not a call Code makes.

## Settings review
Required (brain build): the standard useless-settings and missing-settings lists for Brain 12. Beyond the standard: say whether a general "warm only when a fire is there next turn" for every special looks worth a later brief (the Editor's one-rule-everywhere principle), using the warm-ups-per-special measure.

## Must not change
- Every rule set, and every brain from the standard brain to Brain 11, plays and replays identically. Replay hashes must equal `main`'s for every preset and brain pair; only `brain12` is new.
- Watch links with `n=brain11` / `s=brain11` play exactly as before.
- No screen file changes.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes for every preset and brain match the previous board; `sims/brainhash.js` unchanged for Brains 1 to 11.
- `board_check.js` passes with the default brain (Brain 12 if it becomes the default).
- The release run (new default brain) passes, with every release check reporting (brief 038).

## The Editor's hands-on check
On your phone, against the bot (the default after merge):
1. 9v9 or 13v13 with Cavalry. Watch the bot's riders: a rider warms Charge or Breakaway when it has a ride next turn, and fires it; few warm-ups lapse unfired.
2. 5v5: put two or three units next to the bot's holder on its flag. It braces, or a friend stays close, instead of standing alone.
3. 5v5 again: the game shouldn't drift to the turn limit around Arc Hit warm-ups that never fire.

## Report back
- Stage A's tables per setting and the values chosen, with the reason in a line each.
- Stage B's results and whether the rule for the default holds.
- The probe's table: how often Pursuit fired, and a plain-language read of what the variant did (or that the bot doesn't trigger it enough to tell).
- Warm-ups per special (all specials) and fort deaths, Brain 12 beside Brain 11.


## Amendments
**12 Dec 2026, about 8:35 am EST (chat FF Bot v4.01.00, the Editor's yes).** The probe in item 5 was a misreading. On 6 Dec the Editor meant **Pursuit** (a Pursued unit loses only Stamina, no HP), not Breakaway's ridden-over hits. So:
- The Breakaway probe is dropped: remove the engine's `specials.breakaway.overBrace` and `overStamina` reads, their `OPTIONAL_SET` entries in `watch.js`, the `riddenOver` Stamina effect and its block in `test_stamina.js`. Every preset already played without them, so replay hashes are unchanged.
- F043-1 (the ridden-over Stamina stack under the floor) no longer applies: close it in `flags/043.md` with "Probe replaced by the Pursuit probe (the Editor, 12 Dec)".
- Item 5 is now the Pursuit probe, through the existing `game.pursuitDamagePct` (0), with no engine change; item 9 measures how often Pursuit fires before reading anything else.
- The ride-overs measure stays (count and braced), without the Stamina column.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
  - Four new brain settings on Brain 11, each at a value that plays exactly as before: `cav.warmRide` 0, `model.arcPair` 0.5, `model.fortBrace` 0, `model.fortGuard` 0.
  - **Brain 12 (Cavalry tuning)**: Brain 11 with `model.arcPair` 0 and `cav.trampleBrace` 0, one value per setting for every format. It is now **the default opponent** (`DEFAULT_OPPONENT = "brain12"`), because the rule for the default holds (below). `releases/043.json`: YY, brain `brain12`.
  - Lab measures: `warmups` (warm-ups per special), `fort_deaths`, `rideovers` (count, braced, removed; no Stamina column after the amendment).
  - The Pursuit probe runs through a lab order (`set { "game.pursuitDamagePct": 0 }`), with no engine change, and is tested.
  - The Breakaway probe was dropped per the amendment.
  - Branch: `claude/optimistic-dijkstra-no6ziq`, started from `brief/043-cavalry-tuning`.
- **Anything beyond the brief, and why:** one extra screen (`cavtune-arcpair-sizes-screen`, Brain 11 with arcPair 0 against Brain 11 at 7v7, 9v9 and 13v13). Stage A screened arcPair only at 5v5, and the brief asks for one value for every format.
- **Checks run and results (paste regression hashes):**
  - Local, Brain 12 build: `test_brain12` 82/0, the quick brains and rules tests (51) pass, `test_watch` 51/0, `test_groundwork` 287/0, `board_check` 11 games with 0 different, `self_test` 35/0, `waits-on` OK.
  - After making Brain 12 the default: `test_brain8` 42/0, `test_brain10` 94/0, `test_brain11` 53/0 (one check that named Brain 11 as the default now accepts Brain 12), `test_brain12` 83/0 (now also checks the default), `test_botline` 26/0, `board_check` 11 games, 0 different.
  - `regress_engine.js 2 all` against the board from before the change: all 244 existing lines are identical, and 20 new Brain 12 lines were added. The default change moves no hash, since `regress_engine` names its brains.
  - `brainhash.js`: Brains 1 to 11 unchanged.
  - Browser tests (`test_botworker` and the like) were not run in the session; they run on GitHub's checks.
  - Sample hashes:

    | Line | Brain 11 | Brain 12 |
    |---|---|---|
    | v3.11 (5/7) | 292defb61f6a4c35 | 292defb61f6a4c35 (equal) |
    | v3.12 (5/7) | d017b7f1349b373c | 038311a04af0d608 |
    | v3.11 9v9 | 85ad3d7e7ec1c2ae | 5901725c37fb9839 |
    | v3.11 13v13 | dc21fd7ecece7997 | f8d014b884a03d21 |
    | v3.12 9v9 | f0cdbe07971aba2b | fddff0fcfaa86be3 |
    | v3.12 13v13 | 2b6e2cb3ce54e601 | c3dc5092257b2135 |
  - Release run for the new default (Brain 12 mirrors, v3.12, 1,000 games per format, lab run 49058155421 on add119a): **all 68 release checks passed**. Turn-limit share: 5v5 24.7%, 7v7 14.6%, 9v9 9.5%, 13v13 5.4% (Brain 11's release run on this branch: 34.3%, 15.9%, 12.0%, 6.6%). Every mirror's A/B split is within 2 SE.
- **Baseline table (rule changes only):** no rule changed. As item 7 asks, this is the brain change, with Brain 12 mirrors beside Brain 11 mirrors on the same 1,000 deals per format (`results/v4.01.00+043/2026-12-12_study_cavtune-stage-b`). A, B and tiebreak counts are games; "Share" is the first mover's share of decisive games.

  | Format | Brain | A / B finishes | A / B tiebreak | Draws | Holder KO | Pull KO | TKO | Turn limit | Games with a pull | Avg turn | Share |
  |---|---|---|---|---|---|---|---|---|---|---|---|
  | 5v5 | **12** | 362 / 365 | 128 / 126 | 19 | 71.7% | 0.1% | 0.9% | **27.3%** | 0.2% | 14.66 | 37.7% |
  | 5v5 | 11 | 332 / 344 | 152 / 147 | 25 | 66.3% | 0.1% | 1.2% | 32.4% | 0.2% | 15.59 | 42.3% |
  | 7v7 | **12** | 436 / 407 | 72 / 75 | 10 | 81.7% | 0.1% | 2.5% | 15.7% | 0.1% | 16.80 | 49.4% |
  | 7v7 | 11 | 432 / 417 | 72 / 72 | 7 | 82.7% | 0.3% | 1.9% | 15.1% | 0.3% | 16.60 | 47.7% |
  | 9v9 | **12** | 444 / 463 | 38 / 50 | 5 | 87.2% | 0.0% | 3.5% | 9.3% | 0.0% | 16.28 | 47.7% |
  | 9v9 | 11 | 439 / 462 | 43 / 45 | 11 | 86.5% | 0.2% | 3.4% | 9.9% | 0.2% | 16.61 | 45.8% |
  | 13v13 | **12** | 465 / 471 | 29 / 27 | 8 | 91.7% | 0.5% | 1.4% | 6.4% | 0.6% | 17.49 | 28.7% |
  | 13v13 | 11 | 455 / 481 | 31 / 28 | 5 | 91.3% | 0.5% | 1.8% | 6.4% | 0.8% | 17.32 | 30.2% |

  Only one gap is beyond the noise: at 5v5 the turn-limit share falls 5.1 points (about 2.5 SE) and holder KOs rise 5.4 points. Every other line moves under 2 points. The 5v5 first mover's share (37.7% against 42.3%) moves 4.6 points, at the edge of the noise on about 700 decisive games. It is likely, not isolated.

- **Bot minimum (met / not met, with numbers):** met; this build is the bot.

  **Stage A** (screens, 400 games = 200 per side, v3.12, default lineups, same deals across values):

  **1. `cav.trampleBrace`**

  | Value | 9v9 bar | 9v9 head to head vs Brain 11 | 13v13 bar | 13v13 head to head |
  |---|---|---|---|---|
  | 0.5 (Brain 11) | 51.6%: 182–171, tb 27–20 | — | 51.1%: 192–184, tb 9–12, d 3 | — |
  | 0.25 | 51.3% | 55.9% | 50.1% | 51.2% |
  | **0** | **55.5% (+2.1 SE)**: 196–157, tb 27–18, d 2 | **55.8% (+2.2)**: 203–161, tb 23–10, d 3 | 49.5% | 50.0% |

  Chosen 0: it was the only value to pass the 9v9 bar and win 9v9 head to head. 13v13 was flat for every value, so there is no format split and no ASK. **Stage B did not confirm the 9v9 gain:** the bar is 52.0% and head to head 49.5%, both noise. The screen's +5 was likely luck of 400 games. What 0 measurably does is brace less: braces by all units, both sides, per 9v9 mirror game fell from 5.9 to 4.4. The setting touches only Heavy Cavalry, so this is likely the HC bracing for Trample. Tramples fell from 38 to 16 per 1,000 games, and no result moved.

  **2. `cav.warmRide`** (9v9 bar; Breakaway warmed / fired / lapsed per game, side A)

  | Value | 9v9 bar | 9v9 h2h | 13v13 bar | Breakaway, 9v9 bar |
  |---|---|---|---|---|
  | 0 (Brain 11) | 51.6% | — | 51.1% | 0.88 / 0.52 / 0.29 (33%) |
  | 0.5 | 50.3% | 50.8% | 51.2% | 0.88 / 0.52 / 0.30 |
  | 0.75 | 48.9% | 49.6% | 52.8% | 0.20 / 0.13 / 0.02 |
  | 1 | **43.1% (−2.6 SE)** | 48.2% | 49.1% | 0.24 / 0.12 / 0.02 |

  Chosen 0 (off). At 0.5 nothing changes. 0.75 and 1 cut lapses only by firing three quarters fewer Breakaways, which the brief rules out, and 1 loses the 9v9 bar. See F043-3.

  **3. `model.arcPair`** (5v5, F041-1's 400 deals; v3.11 on the same deals: 31.0% turn limit)

  | Value | Turn limit | Mirror finishes / tiebreak / draws | Arc Hit warmed / fired / lapsed per game | h2h vs Brain 11 |
  |---|---|---|---|---|
  | 0.5 (Brain 11) | 36.8% | 253 / 140 / 7 | 0.27 / 0.12 / 0.14 | — |
  | 0.25 | 31.3% | 275 / 119 / 6 | 0.23 / 0.12 / 0.11 | 47.6% (−0.8 SE) |
  | **0** | **28.3%** | 287 / 107 / 6 | 0.24 / 0.14 / 0.10 | 48.3% (−0.6 SE) |

  Chosen 0: the turn-limit share falls 8.5 points, below v3.11, and Stage B confirms 5.1 points of that at 1,000 games. The extra screen of arcPair 0 alone against Brain 11 (400 games each) gave 7v7 45.4% (−2.2 SE on decisive games), 9v9 55.5% and 13v13 46.4%. Brain 12 against Brain 11 at 2,000 games, which includes arcPair 0, gave 7v7 49.6% (−0.7 SE) and 13v13 49.5% (−0.5 SE). So the 7v7 dip did not hold, and one value fits every format.

  **4. Fort defence** (5v5 and 7v7 head to head vs Brain 11): no value changes a result. The 5v5 games are identical, and at 7v7 one game differs. At `fortBrace` 2 the holder braces, but it dies on the flag just as often (0.35 per game), only braced. Chosen 0 and 0. With nothing to pick there was no best pair and no 9v9/13v13 check, so a word on the foot keeper does not apply. See F043-2.

  **Stage B** (overnight; head to head and the bar at 2,000 games = 1,000 per side; mirrors 1,000; v3.12, default lineups). Each row gives A's share of all games, the decisive share's SE from even, then finishes A–B, tiebreak wins A–B and draws.
  - **Brain 12 against Brain 11:**
    - 5v5: 52.0% (+0.7 SE): 721–694, tb 305–250, d 30.
    - 7v7: 49.6% (−0.7): 854–885, tb 124–110, d 27.
    - 9v9: 49.5% (0.0): 896–897, tb 88–109, d 10.
    - 13v13: 49.5% (−0.5): 920–943, tb 64–59, d 14.
    - **No format loses beyond 2 SE.**
  - **The bar** (the brain against itself untaught):
    - 9v9: Brain 12 52.0% (+1.9 SE): 934–855, tb 101–99, d 11. Brain 11 50.9% (+0.9): 923–884, tb 90–94, d 9.
    - 13v13: Brain 12 50.9% (+1.1): 953–906, tb 56–69, d 16. Brain 11 49.5% (−0.2): 926–934, tb 57–71, d 12.
    - Both gaps are about 1 to 1.5 points: noise. **Neither brain passes the bar at 2 SE, at either size.**
  - **Rule for the default: holds.**
    - Brain 12 loses beyond 2 SE in no format.
    - It improves 5v5 turn-limit share: 32.4% → 27.3% in mirrors on the same deals, 5.1 points (about 2.5 SE), repeating Stage A's 8.5 points.
    - The bars and fort deaths do not improve (below).
    - The result is not mixed: nothing is worse beyond the noise in any format. So Brain 12 is the default.
    - The only proven gain is fewer 5v5 stalemates. trampleBrace 0 earned nothing measurable at 1,000 games and costs nothing either.
  - **Fort deaths** (holder removed on its own flag; both sides per 1,000 mirror games; braced / open):

    | Format | Brain 12 | Brain 11 |
    |---|---|---|
    | 5v5 | 717 (4 / 713) | 663 (2 / 661) |
    | 7v7 | 817 (7 / 810) | 827 (6 / 821) |
    | 9v9 | 872 (13 / 859) | 865 (13 / 852) |
    | 13v13 | 917 (11 / 906) | 913 (9 / 904) |

    Nearly every holder KO is a fort death, and the holder has no friend within 2 hexes in 88% of them at 5v5 and 99% at 7v7, 9v9 and 13v13. Fort deaths rise at 5v5 only because fewer games reach the turn limit; there is no change per decisive game.
  - **Warm-ups per special** (per side per game, mirrors; warmed / fired / lapsed, lapsed share):

    | Format | Special | Brain 12 | Brain 11 |
    |---|---|---|---|
    | 5v5 | Arc Hit | 0.18 / 0.10 / 0.07 (41%) | 0.21 / 0.10 / 0.11 (51%) |
    | 5v5 | Pick Off | 0.64 / 0.37 / 0.03 (5%) | 0.64 / 0.37 / 0.03 (5%) |
    | 5v5 | Arrow Storm | 0.60 / 0.55 / 0.05 (8%) | 0.60 / 0.55 / 0.05 (8%) |
    | 7v7 | Arc Hit | 0.22 / 0.10 / 0.07 (32%) | 0.26 / 0.12 / 0.10 (38%) |
    | 7v7 | Pick Off | 0.69 / 0.40 / 0.09 (13%) | 0.69 / 0.39 / 0.09 (14%) |
    | 7v7 | Bullseye | 0.97 / 0.68 / 0.10 (10%) | 0.97 / 0.67 / 0.10 (10%) |
    | 7v7 | Arrow Storm | 0.86 / 0.67 / 0.16 (19%) | 0.85 / 0.67 / 0.16 (19%) |
    | 7v7 | Javelin | 1.02 / 0.74 / 0.10 (10%) | 1.02 / 0.74 / 0.10 (10%) |
    | 9v9 | Bullseye | 1.03 / 0.71 / 0.15 (15%) | 1.00 / 0.72 / 0.13 (13%) |
    | 9v9 | Arrow Storm | 0.85 / 0.58 / 0.14 (16%) | 0.82 / 0.56 / 0.14 (17%) |
    | 9v9 | Javelin | 0.94 / 0.64 / 0.17 (18%) | 0.96 / 0.61 / 0.20 (20%) |
    | 9v9 | Charge | 1.24 / 0.56 / 0.64 (52%) | 1.26 / 0.59 / 0.64 (50%) |
    | 9v9 | Breakaway | 0.83 / 0.51 / 0.27 (33%) | 0.87 / 0.51 / 0.31 (35%) |
    | 13v13 | Arc Hit | 0.28 / 0.15 / 0.07 (27%) | 0.32 / 0.16 / 0.10 (31%) |
    | 13v13 | Pick Off | 1.31 / 0.77 / 0.23 (18%) | 1.30 / 0.76 / 0.23 (18%) |
    | 13v13 | Bullseye | 1.06 / 0.82 / 0.13 (12%) | 1.07 / 0.81 / 0.13 (12%) |
    | 13v13 | Arrow Storm | 0.76 / 0.60 / 0.12 (16%) | 0.74 / 0.58 / 0.11 (15%) |
    | 13v13 | Javelin | 0.93 / 0.80 / 0.07 (8%) | 0.92 / 0.80 / 0.06 (7%) |
    | 13v13 | Charge | 1.24 / 0.68 / 0.51 (41%) | 1.23 / 0.67 / 0.51 (42%) |
    | 13v13 | Breakaway | 0.79 / 0.34 / 0.39 (49%) | 0.79 / 0.34 / 0.40 (50%) |

    Skewer is warmed under 0.02 per game. Arc Hit at 9v9 is under 0.01 (the lineup barely has it).
  - **Ride-overs** (per side per 1,000 mirror games, count / braced / removed): 9v9 Brain 12 650 / 1 / 9, Brain 11 645 / 1 / 11; 13v13 513 / 22 / 89, Brain 11 527 / 18 / 90.
  - **Bot turn time** (positions per side-turn, mirrors, median / worst; the work cap stays 10,000):

    | Format | Brain 12 | Brain 11 |
    |---|---|---|
    | 5v5 | 211 / 2,921 | 193 / 2,921 |
    | 7v7 | 311 / 5,293 | 325 / 5,293 |
    | 9v9 | 421 / 8,341 | 403 / 7,376 |
    | 13v13 | 880 / 11,090 | 880 / 11,090 |

    The slowest side-turn in all 24,000 Stage B games took 5.6 s (a Brain 11 bar game at 13v13); Brain 12's slowest was 5.5 s. **None is over 30 s.** The medians move both ways by under 10%. Brain 12 adds no search (warmRide, the setting that would, is off), so these are different games, not more work per turn. The 13v13 worst passes 10,000 because the cap stops new plans and doesn't cut the plan that crosses it (Brief 033's design), the same for both brains.
  - **The Pursuit probe (item 9): stopped at the screen.** **Pursuit almost never fires**, so the lab can't judge the idea yet.
    - In the probe screen (Brain 12 mirrors, 400 games each at 9v9 and 13v13, today's rule against `pursuitDamagePct` 0 on the same seeds): **1 Pursuit in 1,600 games** (nodamage-13: 1 Pursuit, 0 damage, 0 units removed, 1 Stamina taken; the other three: none).
    - Stage B with both sides taught: 10 games with a Pursuit in 2,000 head-to-head 13v13 games (10 Pursuits, 15 damage, 0 removed, 10 Stamina), 2 in 2,000 at 9v9, and 1 to 4 in each 1,000-game mirror. That is about 1 game in 200, far under 1 in 10.
    - The exception is the 9v9 bar: 215 of 2,000 games (Brain 12; Brain 11 213) have a Pursuit, about 1 in 9. Every one was made by the **untaught** side's Light Cavalry. The 13v13 bar has 2 to 4.
    - The variant's results equal today's: 9v9 52.6% both, 10.5% / 10.3% turn limit; 13v13 identical. Braces are unchanged (9v9: 1.87 and 2.27 per game per side under both rules; the lab's braces count covers all units, not only Light Cavalry).
    - Likely, not isolated: the taught bot rarely leaves its own Light Cavalry braced for Pursuit beside an enemy that then steps away. The untaught side's riders do, and the taught side still walks away from them. To judge Pursuit, the bot first has to set it up. A probe run in the bar games is not a fix: those Pursuits come from the side that plays badly on purpose.
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):**
  - **No effect found** (kept, not deleted; retire only with the Editor's yes):
    - `model.fortBrace` 0.5 and 1, and `model.fortGuard` 0.5 and 1: games identical to 0 at 5v5, one game in 400 different at 7v7.
    - `fortBrace` 2 changes who dies braced (0.003 → 0.225 per game), not how many (0.33 → 0.33).
    - `cav.warmRide` 0.5: within one game of 0 on every reading.
    - `cav.trampleBrace` 0 against 0.5, at 1,000 games: no result moves beyond the noise (the bars +1.1 and +1.4 points, head to head −0.5 to +2.0 points). It only lowers HC braces. It is kept at 0 in Brain 12 because Stage A chose it, and Stage B shows no cost.
  - **Missing settings** (harder to prove than the list above, with the evidence in each flag):
    - **F043-2:** fort defence acts too late. The holder is already lost when the trigger fires, which suggests an earlier guard, such as "a friend within 2 hexes of the holder while an enemy can reach the flag in two turns". 95% of fort deaths have no friend within 2 hexes.
    - **F043-3:** Breakaway warm-ups lapse 33% at 9v9 and 49% at 13v13, and Charge 41 to 52%, in Stage B mirrors. `warmRide` is a cliff, not a dial. Likely cause, not isolated: the Breakaway ride value it compares against.
    - **Pursuit is never set up.** The taught bot gets a Pursuit in about 1 game in 200 (the untaught side gets one in 1 in 9 at 9v9). No setting makes it try. This is a missing setting, but I have not opened a flag: it overlaps the Pursuit probe, which the Editor decides.
  - **"Warm only when a fire is there", for every special: worth a later brief, but not as a copy of `warmRide`.**
    - The measure shows where lapses are: Charge (41 to 52%), Breakaway (33 to 49%) and Arc Hit (27 to 41%) lapse heavily. Foot specials lapse 5 to 20%, little to gain.
    - Stage A showed a single cut-off on the guess fires a third as often. A later brief should compare the warm-up's worth against the best fire next turn (F043-3), and screen Charge and Arc Hit first.
- **Known gaps:**
  - Brain 12's one proven gain is fewer 5v5 stalemates. Stage A's 9v9 bar gain was a screen fluke, so the Cavalry formats play as Brain 11 within noise.
  - Neither brain passes the bar at 9v9 or 13v13 at 1,000 games per side (Brain 12 +1.9 SE at 9v9, just short).
  - The Pursuit idea is untested for want of Pursuits.
  - Browser tests run only on GitHub.
- **Flags closed / opened:**
  - Closed: F043-1 (probe replaced by the Pursuit probe, the Editor, 12 Dec) and F041-1 (Brain 12 has arcPair 0; 5v5 turn limit 32.4% → 27.3%).
  - Opened: F043-2 and F043-3 (ASK).
- **Pull request:** #129.
