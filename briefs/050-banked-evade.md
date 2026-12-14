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
- `evadePreview` and `evadeHexes` unchanged in meaning. The attack preview gains `loses`: the uids of friends whose Evade would be lost if this attack removes its target (their `evadeFrom` is this target), with the kill chance already computed.
- Set spear, tackle and Pursuit apply to a later Evade step exactly as to an immediate one (3.13, 3.9, 6.6, 6.12).

### 3. Screen (v3.14 only; older rule sets keep today's behaviour)
- Picking another unit no longer ends a pending Evade (`taps.js`, both `endEvade` calls, behind `bankEvade`). The waiting unit keeps its Evade chip in the unit bar; picking it again shows its Evade hexes as today.
- End turn while any unit still has an Evade asks once: "**N** units can still Evade. End turn?" (End turn / Back). One unit: "**LM** can still Evade. End turn?".
- Attack and special sheets: when `loses` is not empty, one line: "If **HM** falls, **LM** loses its Evade." (names joined with "and").
- Rules sheet (`app/datasheets.js`, the Evade row): v3.14 adds "It may wait until the end of the turn; it still gives Support while it waits, and loses the Evade if its target is removed."
- Unit names, never codes, in every line.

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

**Then stop and raise an `ASK`** with the table: the pull request stays Draft. Proposed reading, for the Editor to confirm when he decides (not a bar Code applies):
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
- Tests: rulings 1 to 4 (including a target moved by Trample, a target removed by a friend's attack and by a special, a split Evade across two moves with another unit acting between, End turn clearing waiting Evades); v3.14 with `bankEvade` off equals v3.13 game for game; the brake switch; Brain 14 with `holdEvade` 0 equals its parent, and on v3.13 at any value; the random-play test (049) on v3.14; the screen lines in item 3.

## The Editor's hands-on check
On the pull request's play link, rule set v3.14, a Light-heavy squad against Brain 14:
1. Attack with a Light unit, then attack the same target with a second unit: the preview counts the first unit's Support. Then step both away.
2. Pick another unit while one has its Evade: nothing is lost. Tap End turn while one still has it: the game asks first.
3. Line up a kill on a target a friend is Evading from: the sheet says the friend loses its Evade.

## Report back
Item 5's tables (Stage A and B) with the lineups used; the ASK; Brain 14's head to head and turn times against its parent; which parent brain Brain 14 copied; the settings review; the primer check.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):**
- **Bot minimum (met / not met, with numbers):**
- **Primer (lessons added or changed, or none):**
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):**
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
