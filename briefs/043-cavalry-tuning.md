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
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):**
- **Bot minimum (met / not met, with numbers):**
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):**
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
