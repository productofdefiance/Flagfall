# Brief 050 — Banked Evade (candidate rule set v3.14) and Brain 14

| | |
|---|---|
| Game version | **YY** if the Editor locks the rule (item 5); the pull request is closed unmerged if he doesn't. Size only: the number is counted at merge. Add `releases/050.json` (`{ "brief": "050", "bump": "YY", "rules": "v3.14", "brain": "brain14", "ui": null }`; `"brain": null` if Brain 14 doesn't become the default) and `changelog/050.md` |
| Chat name | FF Build 050 Banked Evade |
| Lane | Rules (with Bot and UI) |
| Rule set | v3.14 (new; candidate until the Editor locks it) |
| Date | 13 Dec 2026, about 5:15 pm EST (chat FF Banked Evade v4.02.00) |
| Goal | Let a Light unit keep its Evade until the end of its side's turn, teach the bot to hold it when that pays, and measure what it does to Light squads before the Editor decides |
| Branch | Any branch your session may push to, started from `brief/050-banked-evade` |
| Flags | Opens rows in `flags/050.md` |
| Waits on | 049 |
| Order | After 049 merges (rule changes go one at a time, and this builds on v3.13 and 049's default brain). Shares `board/engine.js` and `board/app/` with 046 if 046 is still open: whichever merges second syncs once |

## Context
Game Laws 6.5 (Evade) says a Light unit "may keep moving" after an adjacent attack that leaves its target standing, and is silent on when. Since v3.3 the engine ends a pending Evade as soon as any other unit acts or the turn ends (`act()`, the `sw(st, "evade")` block: `x.evadeFrom = null; x.done = true`), and the screen ends it when another unit is picked (`board/app/taps.js`, `endEvade`). Plain moves can already be split around other units' actions, so Evade is the odd one out. In the Editor's Game 9, two Light Melee lost their Evade this way and died where they stood.

The risk: today a Light attacker chooses between stepping away and staying to give Support. Banked, a group of Lights can all attack with full Support and then all step away. That is a strength change for Light squads of unknown size, so this build measures it before anything is locked. The bot is written around "an Evade is now or never" (`board/bot.js`: the evader is forced first, in the beam at depth 0 and in the single-action picker), so a bot that never holds an Evade would measure nothing.

Rulings this brief builds (all four agreed by the Editor, 14 Dec 2026; the lock itself comes after item 5):
1. If the attacked unit is removed before the Evade is finished, the Evade is lost (as after a kill, 3.6).
2. A unit waiting on its Evade still gives Support (the engine's default: every friend next to the target counts). Brake, if the lab shows it too strong: no Support while waiting.
3. A waiting unit may only Evade or end its turn (no attack, pull, brace, warm-up, special or swap, as a partner either). The Evade ends when its side's turn ends.
4. The Evade may be split into as many moves as movement, Stamina and Command allow, as a plain move can, and the unit gives Support from any hex it stands on, part-way through included. Every step must take it further from the attacked unit, measured from where that unit stands when the step is taken (a Trample swap by another attack can move it). The zone exception (it may leave a zone entered that turn) applies to its first Evade step only, as today.

### Game Laws 6.5 as the Editor approved it (14 Dec 2026, about 7:50 am EST)
Written into the Game Laws only when he locks it after item 5; until then the Laws keep today's 6.5. The Rules sheet and screen text follow it.

> **Article 6.5 — Evade (Light class ability).** After attacking from an adjacent hex, and only then, a Light unit may keep moving, every step taking it further from the unit it attacked. It may leave a zone it entered that turn, but stops on entering a new one. Every Light unit has Evade, Light Cavalry included. It may use its remaining movement, Stamina and Command (decided 18 Nov).
>
> **When.** The Evade lasts until the end of its side's turn. Other units may act first, and the unit may split its Evade into as many moves as its movement, Stamina and Command allow, as with any move. Until it has finished, the unit may only Evade or end its turn: no attack, pull, brace, warm-up, special or swap. Wherever it stands, before or part-way through its Evade, it gives Support like any other unit.
>
> **Direction.** Each step is measured from where the attacked unit stands when the step is taken. If that unit has been moved (for example, a friend's attack set off its Trample, 6.11), the steps go away from its new hex. If the attacker's own attack sets off a Trample, the swap uses none of its movement, and its Evade steps away from the Heavy Cavalry's new hex.
>
> **Ends.** The Evade ends when the turn ends. It is lost, including any part not yet taken, if the attacked unit is removed. There is no Evade after a kill: the attacker's turn ends, whether it takes the hex or, as a Ranged unit, stays put (Article 3.6). Evade does not ignore tackle: stepping away from a Tackle unit pays the tackle cost and its hex of the cap, like any move (Editor ruling, 18 Nov). Only an adjacent attack gives Evade; a Reach or ranged attack from further away does not, and neither does a pull.

## Scope
In: rule set v3.14 with two switches; Brain 14; the screen changes in item 3; the lab screen in item 5; lab counts.
Out: any other rule; the stray-tap fix on older rule sets (a UI fixes brief); Evade's distance, cost and who has it (unchanged); Brains 5 to 13 (they play exactly as now).

## What to build

### 1. Rule set v3.14
A copy of v3.13 plus two switches:
- `bankEvade` (true): a pending Evade survives other units' actions. Only the turn ending, the unit ending its turn, or the attacked unit being removed ends it (rulings 1, 3, 4). In `act()`, the loop that ends every other unit's Evade runs only when `bankEvade` is off.
- `evadeWaitSupport` (true): a waiting unit counts for Support. False is the brake (ruling 2's alternative): `breakdown()` skips friends with a pending Evade. Stays true in the preset; the lab flips it with `set`.
With `bankEvade` off, v3.14 plays exactly as v3.13: test it.
v3.14 is not the newest preset (New game's default stays v3.13) until the Editor locks the rule (item 5).

### 2. Engine details
- `evadeTarget()`: a removed target returns null and clears `evadeFrom` (ruling 1), so the unit's options become those of a unit that has attacked: End unit only.
- Every Evade step is measured from the target's current hex (ruling 4). Today `reachMap` and `planRoute` already read `ev.hex` live: keep that, and test a target moved by Trample between the attack and the step.
- `evadeMoved` and the zone modes keep today's meaning across split Evade moves.
- `evadePreview` and `evadeHexes` unchanged in meaning.
- Set spear, tackle and Pursuit apply to a later Evade step exactly as to an immediate one (3.13, 3.9, 6.6, 6.12).

### 3. Screen (v3.14 only; older rule sets keep today's behaviour)
- Picking another unit no longer ends a pending Evade (`taps.js`, both `endEvade` calls, behind `bankEvade`). The waiting unit keeps its Evade chip in the unit bar; picking it again shows its Evade hexes as today.
- Nothing else new on screen (the Editor, 14 Dec: the Evade behaves like a move, so players catch on without extra lines). No End turn question, no line in the attack sheet.
- Rules sheet (`app/datasheets.js`, the Evade row), v3.14 only: "After an adjacent attack that leaves the target standing, a unit with Evade may keep moving, each step further from the target, with its remaining movement, Stamina and Command. It still gives Support; no attack, brace, pull or swap after."

### 4. Brain 14
A copy of the default brain after 049 (Brain 13, or Brain 12 if 13 did not become the default; say which) plus one setting, `model.holdEvade` (`LABELS` line, carried in watch links and lab orders):
- 0: as today (the evader decides first; Brain 14 plays its parent game for game).
- 1 (ships on): the Evade becomes a step-only activation that stays in the beam's `left` list instead of being forced at depth 0, so the plan can put other units' attacks first and take the step later. Before ending the turn, take every held Evade that scores above staying. Weigh ruling 1: before an attack likely to remove a target that friends are Evading from, the plan compares stepping first (no Support from them) against attacking with their Support and losing the steps. The single-action picker (`chooseAction`, used when the beam is off) gets the same choice.
- 2 (lab only, an upper bound): always hold every Evade until no other unit can act, then step. It tells how strong banking could get in the hands of a player who uses it every time.
On rule sets without `bankEvade`, `holdEvade` can't fire: test that Brain 14 plays its parent game for game on v3.13.
Turn time: holding adds candidates to the beam. Keep the work cap (brief 033) in charge, and report the slowest and median turn per format against the parent brain.

### 5. The lab screen, then the Editor's decision
All on v3.14, the same seeds for each pair of lines; "old" is v3.14 with `switches_off: ["bankEvade"]` (identical to v3.13), "brake" is `set: { "switches.evadeWaitSupport": false }`. Brain 14 on both sides (on "old" it plays as its parent). Three matchups per format, each side's lineup a fixed card list (`lineup_a`, `lineup_b`, legal under 2.16), the same lists for every line, stated in the Report:
- (a) Light against Heavy: all Light foot against all Heavy foot at 5v5 and 7v7; at 9v9 and 13v13 Light foot and Light Cavalry against Heavy foot and Heavy Cavalry.
- (b) Light-leaning against default: about two thirds Light (at 9v9 and 13v13 including Light Cavalry) against the format's default lineup.
- (c) Default mirror.

**Stage A (screen, 200 games a line):** (a) old, new, brake, and new with `holdEvade` 2 on the Light side; (b) old, new, brake; (c) old, new. All four formats. Plus Brain 14 against its parent head to head on v3.14, default lineups, all four formats.
**Stage B (confirm, 1,000 games a line, overnight):** (a) and (b) old and new in every format, and any other Stage A line whose result moved by more than 1 SE.

Readings per line: the Light side's share of decisive games (a, b), first mover's share (c), turn-limit share, Light units lost per game, and the lab counts (added to `sims/lab/measures.js`, never renamed): Evades taken; Evades held past another unit's action; held Evades lost to a kill (ruling 1); held Evades lost at turn end; Support points added by waiting units; Support points added by a unit standing part-way through a split Evade (ruling 4: it supports, then steps on), counted apart so the Editor can see whether that use matters.

**Then stop and raise an `ASK`** with the table: the pull request stays Draft. Code reports the numbers and the design chat reads them for the Editor (he leans on that reading, 14 Dec). The reading guide (not a bar Code applies):
1. Strength: in (a) and (b), the Light side's share of decisive games rises by no more than 5 points over old, in every format. If it rises more, the brake line decides: under 5 points with the brake means lock with the brake (`evadeWaitSupport` false in the preset).
2. Side effects: in (c), the turn-limit share rises by no more than 2 points and the first mover's share doesn't move beyond 2 SE.
3. Split Evades: if the Light side's gain is past the line in 1 and Support from part-way through an Evade is a large part of it, the fix to weigh first is "once its first step is taken, the Evade runs to the end" (a fallback if ruling 4 is kept, not the plan).
4. The bot uses it: Brain 14 holds at least one Evade a game in (a), and the holdEvade 2 line shows the ceiling.
5. Speed: slowest bot turn under 10 s in every format.

On the Editor's answer: **lock** → v3.14 becomes the newest preset, Brain 14 the default if it wins head to head (at least 50% of decisive games less 2 SE, every format) and holds the speed line; then the release run. **Lock with the brake** → the same, with `evadeWaitSupport` false. **No** → close the pull request unmerged; the branch stays for the record.

## Rules it touches
6.5 (the article amended); 3.6 (no Evade after a kill: unchanged for the attacker's own kill); the Stopping in an enemy zone (the article on Marks; Evade may leave a zone entered that turn); 3.9 and 6.6 (tackle on a later step); 3.13 and 6.15 (set spear on a later step); 6.11 (Trample moves the target: steps measured from its new hex); 6.12 (Pursuit); 6.17 (Breakaway's leftover is its Evade, now bankable); Arrow Storm's adjacent Evade; Support (ruling 2 and the brake); swaps (ruling 3); 6.16 (no warm-up while waiting); 1.16 (a held Evade with no legal step leaves End unit only); 2.12's actions table. Each is a test.

## Bot minimum
Brain 14 as item 4, proved by item 5's counts: in (a), held Evades per game, how many were followed by an attack they gave Support to, and how many were lost to a kill or the turn end. A bot that holds an Evade and loses it at turn end more than once in 20 holds is misusing it: report and fix before the screen.

## Primer
None now: lessons 1 to 3 (brief 046) don't teach Evade. When a lesson on Evade is written (chapter 1 or 3, with the next primer brief), it teaches the rule in force; if the rule locks, the concept is "the Evade waits until the end of your turn". Per Procedures, read the primer's lesson text for lines this makes wrong and say so in the Report.

## Must not change
Every preset up to v3.13 plays and replays identically (`regress_engine.js` hashes). Brains 5 to 13 unchanged (`sims/brainhash.js`). On older rule sets the screen ends an Evade on a pick, as today. Watch links and lab orders naming older rule sets or brains play exactly as before.

## Checks before opening the pull request
- Every check in `README.md`; `regress_engine.js` against main's board, hashes pasted.
- Tests: rulings 1 to 4 (including a target moved by Trample, a target removed by a friend's attack and by a special, a split Evade across two moves with another unit acting between, End turn clearing waiting Evades); v3.14 with `bankEvade` off equals v3.13 game for game; the brake switch; Brain 14 with `holdEvade` 0 equals its parent, and on v3.13 at any value; the random-play test (049) on v3.14; the Rules sheet line and the pick behaviour in item 3.

## The Editor's hands-on check
On the pull request's play link, rule set v3.14, a Light-heavy squad against Brain 14:
1. Attack with a Light unit, then attack the same target with a second unit: the preview counts the first unit's Support. Then step both away.
2. Pick another unit while one has its Evade: nothing is lost; pick it again and its Evade hexes show.
3. Kill a target a friend is Evading from: the friend's Evade is gone.

## Report
*Filled in by Claude Code. Status: **locked** (the Editor, 17 Dec: lock without the brake, `F050-1`). v3.14 is the newest preset; Brain 13 stays the default opponent. Stage A, Stage B and the release run below.*

- **What's in:**
  - **Rule set v3.14** (`data.js`): v3.13 plus `bankEvade` and `evadeWaitSupport` (both on). Built as a candidate before v3.13 in `PRESETS`; on the Editor's lock (17 Dec) it moved to the end, so it is the newest preset and the new-game default, and lessons (primer) run on it.
  - **Engine** (`engine.js`): with `bankEvade` on, another unit's action no longer ends a pending Evade; End turn and End unit do. After every action, a waiting unit whose target has been removed loses its Evade (ruling 1) and its turn ends, as after a kill (3.6); the log says "X's Evade is lost: Y was removed". `evadeTarget()` returns null for a removed target. Steps are measured from the target's hex when each step is taken (as before: `reachMap` and `planRoute` read it live). `evadeMoved` and the zone modes keep their meaning across split moves. The brake (`evadeWaitSupport` off) takes a waiting unit out of Support in `breakdown()` and, for the same reason, out of Pull Support (see below).
  - **Screen** (`app/taps.js`, `app/datasheets.js`): on v3.14, picking or dragging another unit keeps a waiting Evade (both `endEvade` calls); the unit keeps its Evade chip and shows its Evade hexes when picked again. The Rules sheet's Evade row reads as item 3 says (and says "No Support while it waits" if the brake is on); the two new switches have rows.
  - **Brain 14** (`brain.js`, `bot.js`): a copy of **Brain 13** (the default after 049) plus `model.holdEvade` (settings line added; carried in watch links and lab orders as `brain14:holdEvade=N`). 1 (ships): the waiting unit is no longer forced first in the beam, so the plan may order other units' attacks before its step; the plan is made again after a special as after a roll; before End turn it takes the best held Evade step that scores above staying and ends the unit otherwise (so no held Evade lapses by oversight). Ruling 1 is weighed by the beam itself: a step replayed after a friend's killing attack is refused, so that branch carries no step. 2 (lab only): every Evade waits until no other unit can act. On rule sets without `bankEvade`, `holdEvade` can't fire.
  - **Lab** (`sims/lab/measures.js`): new measure `banked` (held, held then used for Support, lost to a kill, lapsed at End turn, ended with no step, declined, split, cut by the old rule, Support points from waiting units and from units part-way through a split Evade, Light units lost per side). Nothing renamed.
  - **Tests:** `test_v314.js` (61 checks: rulings 1 to 4, the brake, Trample by a friend's attack and by its own, a target removed by a friend's attack and by a special, a split Evade with another unit acting between, End turn and End unit clearing it, tackle and set spear on a later step, the zone exception, 1.16, older rule sets, v3.14 with `bankEvade` off = v3.13 game for game at 5v5, 7v7, 9v9); `test_brain14.js` (27 checks); `test_bankevade_ui.js` (11 browser checks: the pick behaviour on v3.14 and v3.13, the Rules sheet); `test_random_play.js` now also plays v3.14 (0 problems).
- **Anything beyond the brief, and why:**
  - **Fixed a crash on main:** the Rules sheet's switch table drew nothing. Brief 049 left a comma out after the Routes row, so JavaScript read the next row as an index and the table's loop threw. One character; `test_bankevade_ui.js` checks every switch row draws.
  - **Ruling 1, "End unit only":** I end the unit's turn (`done`) when its target is removed, rather than leaving a live unit with only an End unit button. The player sees the same thing (nothing more to do with it), and it matches 3.6's "the attacker's turn ends". Say if the design chat meant otherwise.
  - **The brake also applies to Pull Support.** The brief names `breakdown()` only; a waiting unit in the enemy goal zone would otherwise still add Pull Support under "no Support while waiting". The brake is off in the preset, so this only matters if the Editor locks with the brake.
  - **The single-action picker** (`chooseAction`'s evader block) is unchanged: Brain 14, like every brain from Brain 5 on, always plans with the beam (`chooseAction5`); that picker is only used by the older non-plan brains, which have no `holdEvade`.
  - **Settings-review line** in the screen: new with `holdEvade` 0 on the Light side (matchup (a), all formats).
  - **Five older tests** assumed v3.13 is the last preset with its switches or that Brain 13 is the last brain; they now allow v3.14 and Brain 14 (`test_v313`, `test_fields`, `test_squad`, `test_brain11`, `test_brain12`, `test_brain13`). No check was loosened beyond that.
- **Checks run and results (paste regression hashes):**
  - **Release run** (the lab on GitHub, after the lock: Brain 13 against itself on v3.14, 1,000 games a format, all 80 checks passed; posted on the pull request, filed under `results/` after the merge). A wins / B wins (KO/TKO), A / B tiebreak, draws, ended on the turn limit, first mover's share of decisive: 5v5 452 / 445, 38 / 32, 33, 10.3%, 36.3%; 7v7 457 / 457, 34 / 30, 22, 8.6%, 49.2%; 9v9 446 / 456, 44 / 48, 6, 9.8%, 48.3%; 13v13 467 / 481, 9 / 36, 7, 5.2%, 32.6%. Holder KO 84.7 / 88.8 / 87.3 / 92.5%, pull KO 0.0 / 0.0 / 0.1 / 0.5%, TKO 5.0 / 2.6 / 2.8 / 1.8%, games with a pull 0.0 / 0.3 / 0.1 / 0.5%.
  - After the lock (v3.14 moved to the end of `PRESETS`): quick level, all 80 tests pass (a session run), the primer's lessons on v3.14 included. `test_v314` now checks v3.14 is the newest preset with the brake off; `test_v313`, `test_squad` and `test_random_play` follow the new order.
  - Quick level, all 77 tests (`tools/run-tests.js --level quick`, a session run): 72 passed first time; the 5 that failed were the old-test assumptions above and a stale local stamp, each fixed and passing on re-run.
  - `regress_engine.js`, 3 games a set, main's board against this one (a session run, with v3.13 hashed instead of skipped, since v3.14 is not last): **every line identical**, 35 lines. Rule sets: `match3 37397ef2bd3ed86b`, `v1 7b25bca651c0cb31`, `v2 ddbe5fc437ff4e9d`, `v3 26371927b53d4413`, `v3.1 c71e4cd12fc984b0`, `v3.2 f62a061d2c147d83`, `v3.3 e6151bf463d6c9f8`, `v3.4 ee6ce003ac760250`, `v3.5 fca989aecfaf21c9`, `v3.6 a6bf327b54f7d5a1`, `v3.7 dd3c27d9dc9aafbb`, `v3.10 0ceb5d4324aabdfe`, `v3.11 e15d49b1439a108e`, `v3.12 0c2793601138bf16`, `v3.13 d6e351a7748d27b2`; 9v9 and 13v13 lines for Brains 11, 12 and 13 on v3.11 to v3.13 identical too (e.g. `v3.13 9v9 brain13 abff2592cced08b4`, `v3.13 13v13 brain13 840da267a4004391`).
  - `sims/brainhash.js`, Brains 5 to 13 on every preset: **all 144 lines on presets up to v3.13 identical** to main's; v3.14 lines are new (e.g. `brain13 v3.14 aa9a38086f2b5fe9`).
  - v3.14's own regress lines (3 games a set, a session run; new, so nothing to match): `v3.14 70a4a651884bb9c5`; 9v9 / 13v13 Brain 11 `79112d2829f23a0f` / `8f85f1fd5da48fb2`, Brain 12 `c147bacda901700f` / `6a728bed2b2395bf`, Brain 13 `c147bacda901700f` / `6a728bed2b2395bf`, Brain 14 `90b91171d48a31d7` / `bad1efd8cfb8ec39`. On v3.11 and v3.12, Brain 14's lines equal Brain 13's (e.g. `v3.12 9v9` `fddff0fcfaa86be3`, `13v13` `c54cf9489b1571bc`): holdEvade can't fire without `bankEvade`.
- **Baseline table (rule changes only):** **Stage A**, 200 games a line, all on v3.14, Brain 14 both sides (on "old" it plays as Brain 13), the same deals for every line of a group and format (`results/v4.04.00+050/2026-12-15_screen_banked-evade-stage-a/`, played on GitHub). Share = the Light (or Light-leaning) side's KO/TKO wins over all KO/TKO wins, ± 1 SE; tiebreak wins and draws are in the run's `SUMMARY.md` and counting tiebreak wins as wins changes no reading by more than 2 points. A screen: gaps under about 4 points are noise.

  (a) all Light against all Heavy (A = Light):

  | Format | old | new | brake | holdEvade 2 | holdEvade 0 |
  |---|---|---|---|---|---|
  | 5v5 | 56.7 ± 4.0 | 65.4 ± 3.8 (+8.7) | 58.6 ± 4.1 (+1.9) | 54.5 ± 4.0 | 57.2 ± 3.9 |
  | 7v7 | 43.0 ± 4.1 | 39.0 ± 3.7 (−4.0) | 25.7 ± 3.3 (−17.3) | 26.4 ± 3.5 | 42.1 ± 4.0 |
  | 9v9 | 48.6 ± 3.8 | 50.0 ± 3.7 (+1.4) | 35.8 ± 3.7 (−12.8) | 21.3 ± 3.0 | 47.6 ± 3.9 |
  | 13v13 | 27.5 ± 3.2 | 14.7 ± 2.6 (−12.8) | 15.1 ± 2.6 (−12.4) | 11.7 ± 2.3 | 32.5 ± 3.4 |

  (b) about two thirds Light against the default lineup (A = Light-leaning):

  | Format | old | new | brake |
  |---|---|---|---|
  | 5v5 | 45.7 ± 3.9 | 39.0 ± 3.8 (−6.7) | 50.0 ± 4.0 (+4.3) |
  | 7v7 | 40.3 ± 3.6 | 43.8 ± 3.7 (+3.5) | 40.4 ± 3.7 (+0.1) |
  | 9v9 | 45.4 ± 3.7 | 59.4 ± 3.7 (+14.0) | 48.6 ± 3.8 (+3.2) |
  | 13v13 | 54.3 ± 3.6 | 44.7 ± 3.6 (−9.6) | 53.0 ± 3.7 (−1.3) |

  (c) default mirror, old → new: first mover's share of decisive games 37.6 → 35.9 (5v5), 51.1 → 44.3 (7v7), 50.3 → 51.7 (9v9), 29.4 → 29.3 (13v13), each about ± 3.6; **ended on the turn limit** 11.0 → 9.5, 10.0 → 8.5, **7.5 → 11.0, 3.0 → 8.0**.

  Light units lost a game, old → new: (a) 3.62 → 3.34, 5.86 → 5.92, 6.54 → 6.33, 9.84 → 10.31; (b) 2.78 → 2.73, 4.51 → 4.46, 4.46 → 4.42, 7.19 → 7.42. Holder KO, pull KO, TKO, pulls and the rest of the baseline columns are in the run's `SUMMARY.md`; none moves beyond noise except the turn-limit shares above.

  Lab counts, (a) new, Light side, per game (5v5 / 7v7 / 9v9 / 13v13): Evades taken at once 3.2 / 3.9 / 5.6 / 7.0 (old 4.5 / 6.5 / 9.0 / 11.6); **held past another unit's action 5.9 / 6.7 / 10.6 / 10.3**; held, then a friend's attack counted its Support 3.7 / 3.7 / 5.4 / 4.3; **held, lost to a kill (ruling 1) 1.9 / 2.3 / 3.9 / 3.8**; **lapsed at End turn 0 / 0 / 0 / 0**; Support points from waiting units 5.0 / 4.8 / 7.5 / 5.9; Support points from a unit part-way through a split Evade 0.00 / 0.03 / 0.06 / 0.09.

  Lineups (fixed card lists; the same for every line): Light 5v5 `LM LM LA LA LR`, 7v7 `LM LM LM LA LA LR LR`, 9v9 `LC LM LM LM LA LA LR LR`, 13v13 `LC LC LM LM LM LA LA LA LR LR LR`; Heavy `HM HM HA HA HR`, `HM HM HM HA HA HR HR`, `HC HM HM HM HA HA HR HR`, `HC HC HM HM HM HA HA HA HR HR HR`; Light-leaning `LM LM LR HM HA`, `LM LM LM LA LR HM HA`, `LC LM LM LA LR HC HM`, `LC LM LM LM LA LA LR LR HC HM HA`; default `HM HM HA LM LR`, `HM HM LM HR LR HA LA`, `HC LC HM HA HR LR LA`, `HC LC HM HM HA HA HR LR LA LM LM`.

  Against the reading guide: 1 strength **past the line** at (a) 5v5 and (b) 9v9, under it with the brake; 2 side effects **past the line** (turn limit +3.5 at 9v9, +5.0 at 13v13); 3 split Evades negligible; 4 the bot holds 6 to 11 a game, none lapsed; 5 speed met. In (a) at 7v7 to 13v13 the falls are likely Brain 14's holding, not the rule (`F050-2`; likely, not isolated): holdEvade 0 on the same deals is level with old.

  **Stage B** (`studies/queue/banked-evade-stage-b.json`, 34 lines, 1,000 games a line, fresh deals): (a) and (b) old and new every format; the lines that moved by more than 1 SE: (a) brake and holdEvade 2 at 7v7, 9v9, 13v13, (a) holdEvade 0 at 13v13, (b) brake at 5v5, (c) old and new at 7v7, 9v9, 13v13; and the head to head every format (the default decision needs every format). Played overnight on GitHub (`results/v4.04.01+050/2026-12-15_study_banked-evade-stage-b/`), share as above, ± 1 SE (about 1.7 points at this size):

  | Line | 5v5 | 7v7 | 9v9 | 13v13 |
  |---|---|---|---|---|
  | (a) old | 66.4 | 43.9 | 48.0 | 31.1 |
  | (a) new | 63.5 (−2.9) | 40.6 (−3.3) | 49.5 (+1.5) | **17.2 (−13.9)** |
  | (a) brake | | 26.5 (−17.4) | 35.2 (−12.8) | 12.3 (−18.8) |
  | (a) holdEvade 2 | | 29.8 | 26.0 | 11.4 |
  | (a) holdEvade 0 | | | | 26.4 (−4.7) |
  | (b) old | 41.0 | 40.2 | 45.7 | 55.1 |
  | (b) new | 38.9 (−2.1) | 44.9 (+4.7) | 48.0 (+2.3) | 52.9 (−2.2) |
  | (b) brake | 40.0 (−1.0) | | | |
  | (c) first mover, old → new | | 52.0 → 53.9 | 46.7 → 45.9 | 30.9 → 27.3 |
  | (c) turn limit, old → new | | 9.0 → 9.4 | 9.2 → 9.5 | 4.3 → 4.6 |
  | Brain 14 v Brain 13 | 49.3 | 55.2 | 52.3 | 57.1 |

  Counting tiebreak wins as wins moves no line by more than 4.6 points and changes no reading. Light units lost a game, (a) old → new: 3.33 → 3.36, 5.80 → 5.86, 6.41 → 6.42, 9.74 → 10.24. Lab counts, (a) new, per game: held 5.7 / 6.8 / 10.1 / 10.6, then used for Support 3.5 / 3.9 / 5.2 / 4.7, lost to a kill 1.7 / 2.3 / 3.9 / 3.8, **lapsed at End turn 0 everywhere**, Support from a split Evade at most 0.06. Slowest side-turn anywhere 7.6 s (13v13); new is no slower than old in any format.

  **Stage A's alarms did not hold up** on fresh deals at five times the games: (a) 5v5 +8.7 became −2.9, (b) 9v9 +14.0 became +2.3, the 13v13 mirror's turn-limit rise of +5.0 became +0.3. They were screen noise (F23). Against the reading guide: **1 strength met** (largest rise +4.7, (b) 7v7, about 2 SE); **2 side effects met** (turn limit at most +0.4; first mover at most 1.7 SE); **3** split Evades negligible; **4** the bot holds 6 to 11 a game, none lapsed; **5** speed met (7.6 s).

  One line falls hard: (a) 13v13, Light −13.9 (about 7 SE). The rule only adds choices for a player (stepping at once is still allowed, and a step taken first can't be lost to ruling 1), so a fall can only come from how the bot uses them: likely Brain 14's holding (holdEvade 0 on the same deals: −4.7), not isolated. See `F050-2`. The brake makes every (a) line worse, so it has nothing to fix.
- **Bot minimum (met / not met, with numbers):** **met by the brief's measures**: in (a), Brain 14 holds 5.9 to 10.6 Evades a game, 3.7 to 5.4 of them then give Support to a friend's attack, 1.9 to 3.9 are lost to a kill, and **0 lapse at End turn** (the misuse line is 1 in 20). But see `F050-2`: in all-Light 13v13 its holding likely loses more than it gains.
  - **Brain 14 against Brain 13**, v3.14, default lineups, Brain 14's share of decisive games (KO/TKO; tiebreak wins apart): 5v5 48.4 ± 3.7, 7v7 58.6 ± 3.7, 9v9 56.2 ± 3.7, 13v13 54.0 ± 3.6. The default bar (50% less 2 SE, every format) is met at 7v7 only; at 200 games it can't be met unless the gap is large, so Stage B played these at 1,000: **49.3 ± 1.7, 55.2 ± 1.7, 52.3 ± 1.7, 57.1 ± 1.6. Not met at 5v5 and 9v9: Brain 14 does not become the default**, whatever the lock answer.
  - **Turn times**, slowest side-turn, "old" (Brain 14 playing as Brain 13) → new, (a): 5v5 0.63 → 0.66 s, 7v7 1.40 → 1.79 s, 9v9 2.79 → 3.43 s, 13v13 6.92 → 7.50 s; slowest anywhere 8.3 s (13v13, brake). Median side-turn 11 ms to 0.11 s everywhere, no format slower by more than its noise. Parent copied: **Brain 13** (the default after 049).
- **Primer (lessons added or changed, or none):** none. Lessons 1 to 3 never mention Evade; they now run on v3.14 (the newest preset) and `test_primer.js` passes every lesson on it, so no line is made wrong.
- **Settings review (brain builds only):** Brain 14's one new setting, `model.holdEvade`, on the Light side of (a), against 1 (ships):
  - **0** (as today): 5v5 57.2 vs 65.4 (holding helps, +8.2, about 1.5 SE); 7v7 42.1 vs 39.0 and 9v9 47.6 vs 50.0 (noise); **13v13 32.5 vs 14.7 (holding hurts, −17.8, about 4 SE)**.
  - **2** (lab only): worse than 1 everywhere: 5v5 −10.9, 7v7 −12.6, 9v9 −28.7, 13v13 −3.0. Holding every Evade is bad play, so 2 is **not** the upper bound the brief expected; Stage B keeps it at 7v7 to 13v13 for the record.
  - **Useless settings:** none found: the one setting moves results beyond noise both ways. The other settings are Brain 13's, unchanged, and were reviewed in 049.
  - **Missing settings:** `F050-2` (hold only when a friend's attack this turn will count the Support; never under the brake). Harder to prove than the first list: the evidence is one matchup and the cause is likely, not isolated.
- **Known gaps:** Support from units waiting on their Evade is counted on normal attacks only, not specials. The workflow "flags merge themselves" fails to start on this and other branches; not from this build.
- **Flags closed / opened:** opened `F050-1` (the lock decision) and `F050-2` (Brain 14's holding), both `ASK`. None closed.
- **Pull request:** #157, branch `claude/intelligent-albattani-wocvqc`.
