# Brief 059 — Evade holding on the riding brain

| | |
|---|---|
| Game version | YY: Brain 16 became the default (the confirm passed item 4); it would have been ZZ as an opponent only. Order changed by Code, same meaning: the checks read the first size |
| Chat name | FF Build 059 Evade Holding |
| Lane | Bot (with Lab) |
| Rule set | none (plays on v3.14, the newest preset) |
| Date | 18 Dec 2026 |
| Goal | Give the riding brain (Brain 15) Brain 14's skill with Banked Evade, and test it against the Editor's own way of playing it, without hard-coding his way |
| Branch | Any branch your session may push to, started from `brief/059-evade-holding` |
| Flags | none to close; re-read F050-2 (report whether this brain makes it worse) |
| Waits on | 051 |
| Order | after 051 merges; before the Breakaway weave brief and 055 (both must measure on the brain the Editor will play) |

## Context
Brief 050 made Banked Evade law (Game Laws 6.5, rule set v3.14) and built Brain 14: Brain 13 plus `model.holdEvade`. Against Brain 13 at 1,000 games a side Brain 14 scored 49.3 (5v5), 55.2 (7v7), 52.3 (9v9) and 57.1 (13v13), and missed the bar for the default only at 5v5 and 9v9. Brief 051 then built Brain 15 (Riding) on Brain 13, so the new default rides better but plays Banked Evade as if it didn't exist. This build joins the two.

The Editor's view of Banked Evade (18 Dec), as input, not as a rule for the bot: a held Evade lets units that haven't struck yet give Support, and the step waits until every hit has landed. It is a team decision, not a unit one: Command spent on one more hit may be the Command a unit needed for its Evade; and in a kill, ruling 1 (a killed unit cancels the Evades of every unit that attacked it) makes "who finishes" a choice. If the target survives every hit, hold and step to safety after the last one. If the kill is coming and the attackers' spots are safe, kill. If not, reposition first and finish with a Heavy (it can't Evade anyway), or let the unit live. In an all-Light squad, finish with the attacker that has the most HP left rather than the one likely to die next turn, or pick a sacrifice on purpose. **The Editor says this is how he thinks today, not the whole truth**: the bot's own plan search may see things he doesn't (threats next turn, the flag, specials, Command), and it keeps the final say.

## Scope
In: Brain 16 = a copy of Brain 15 plus `model.holdEvade` at the value Brain 14 ships (1); the position checks and counts below; the default decision.
Out: any rule change; any hard-coded step such as "finish with a Heavy" or "the healthiest unit kills"; new settings beyond `holdEvade` (if the positions show one is missing, raise an ASK with evidence, as F050-2 did); Cavalry numbers; the Breakaway weave.

## What to build
1. **Brain 16** (`brain.js`): a copy of Brain 15 plus `model.holdEvade` 1, name "Brain 16 (Evade holding)". Settings line on the Opponent tab; carried in watch links and lab orders. Not the default unless item 4 says so.
2. **Positions** (`board/tests/test_brain16.js` plus a short table in the Report). Six positions on v3.14, built from real games where possible:
   - P1, **pass/fail**: a Light unit attacks a target that survives every hit its side makes this turn. Brain 16 must hold the Evade, let the later attacks land, then step to a hex that scores safer than staying. Brain 15 is shown beside it.
   - P2 to P6, **reported, not judged**: for each, the choice Brain 16 makes, the plan's top three alternatives with their scores, and one line on why the chosen plan won. P2: the kill is coming and the attackers' landing spots are safe. P3: the kill strands the Light attackers, and a Heavy can finish. P4: the same as P3 with no Heavy. P5: an all-Light kill where one attacker is healthy and one is low on HP. P6: Command is short: one more hit, or the Command for an Evade.
   Disagreements with the Editor's view are expected and fine. The Report lists them for him to judge.
3. **Counts** (extend the lab's Evade measure from brief 050; name the fields in the Report): per side per game, held Evades taken, lost to a kill, and lapsed; kills where a Light attacker lost its Evade and a Heavy was in reach to finish instead; in all-Light lineups, how often the finisher was the attacker with the most HP left; Lights ending their side's turn within reach of two or more enemies; Evades not taken for lack of Command. If one of these can't be measured cheaply, say why and leave it out.
4. **Rule for the default**: Brain 16 becomes the default only if, against Brain 15 at 1,000 games a side on v3.14 default lineups, it loses beyond 2 SE in no format, it wins one format or more by over 2 SE, and the slowest side-turn stays under 10 s. Anything mixed is an ASK with the numbers, not a call Code makes. If it becomes the default, set `DEFAULT_OPPONENT` in `board/brain.js`, update `tests/test_current.js` (brief 058's tripwire, once 058 has merged) and say both in the Report.

## Measurement
- **Screen** (daytime, 200 games a side): Brain 16 against Brain 15, head to head, all four formats, default lineups.
- **Confirm** (overnight, 1,000 games a side): the same head to head; plus F050-2's line (all-Light against the default lineup, 13v13) for Brain 16 and Brain 15, to show whether joining the brains makes that fall worse.
- Write in the Report, before the screen lands, the rule for reading it (as 051 did), so a night run can be queued without the Editor.

## Rules it touches
6.5 Banked Evade and ruling 1 (a killed unit cancels the Evades of every unit that attacked it); Support (`evadeWaitSupport`); Command; 6.9 (Light Cavalry slips zones) and every 051 rider setting, unchanged.

## Bot minimum
In the confirm run, Brain 16 holds Evades in every format and lapses none at End turn (as 050's bar); P1 passes.

## Primer
None: a brain change, no rule a player must learn.

## Must not change
Every preset plays and replays identically; Brains 13, 14 and 15 play exactly as before (regression hashes); 051's three rider settings keep their values.

## Checks before opening the pull request
- Every check in `README.md` passes.
- `regress_engine.js` hashes for untouched rule sets and brains match the previous board.
- P1 passes; P2 to P6 run and print their table.

## The Editor's hands-on check
One 7v7 against Brain 16 with a Light-leaning squad on its side: watch whether it holds Evades until its hits land, and who finishes its kills.

## Report back
The six-position table (choice, top alternatives, why); the counts beside Brain 15's; the default decision with numbers; the settings review, including any setting that seems missing (with evidence and a game code).

---

## Report
*Filled in by Claude Code. Status: **done** (19 Dec). The screen and the confirm passed; by item 4's rule **Brain 16 is the new default opponent**. Three disagreements with the Editor's view of Banked Evade are listed under the positions; two missing settings are raised (`F059-1`, `F059-2`).*

### Reading rule (written before the screen landed)
Brain 16's share of decisive games (KO/TKO) against Brain 15, tiebreak wins and draws apart; one SE is about 2.5 points at 200 games a side and about 1.1 at 1,000.
- **Screen** (`studies/queue/evade-holding-screen.json`, 200 a side, every format). It can't decide the default; it only stops a hopeless run. **Queue the confirm unless** Brain 16 is below 50% by more than 3 SE (about 7.5 points) in some format, or the slowest side-turn reaches 10 s, or Brain 16 lapses a held Evade at End turn (`ev_lapsed_a` above 0) or holds none in some format (`ev_held_a` 0). If any of those, no confirm: an `ASK` with the numbers.
- **Confirm** (`studies/queue/evade-holding-confirm.json`, 1,000 a side, overnight): the head to head every format, and F050-2's line: all Light (A) against the default lineup at 13v13, played once by Brain 16 and once by Brain 15 on the Light side, against Brain 15 on the default side, on the same deals. Read by the brief's item 4 exactly: Brain 16 becomes the default only if no format is below 50% by more than 2 SE, at least one is above 50% by more than 2 SE, and the slowest side-turn is under 10 s. Anything else is an `ASK`. F050-2: joining the brains "makes it worse" if Brain 16's Light side scores below Brain 15's by more than 2 SE and more than 4 points (F23).

### Screen (landed 19 Dec, 200 games a side; `results/v4.08.00+059/2026-12-18_screen_evade-holding-screen/`)
Brain 16's share of decisive games against Brain 15 (KO/TKO; tiebreak wins and draws apart), ± 1 SE about 2.6: **5v5 52.5** (190 to 172; tiebreak 9 to 12, draws 17), **7v7 57.6** (216 to 159; 8 to 4, 13), **9v9 56.2** (213 to 166; 6 to 12, 3), **13v13 56.7** (217 to 166; 6 to 10, 1). Slowest side-turn 6.0 s (13v13); median 11 ms to 93 ms. No lapsed hold (`ev_lapsed_a` 0 in every format); holds in every format. **Against the reading rule: confirm queued.** A screen: not a ruling (F23).

### Confirm (landed 19 Dec, 1,000 games a side, fresh deals; `results/v4.08.01+059/2026-12-19_study_evade-holding-confirm/`)
Brain 16's share of decisive games against Brain 15 (KO/TKO; tiebreak wins and draws apart), ± 1 SE about 1.2:

| Format | Brain 16 | KO/TKO wins | Tiebreak wins | Draws | From even |
|---|---|---|---|---|---|
| 5v5 | 50.3 | 910 to 900 | 52 to 63 | 75 | +0.2 SE |
| 7v7 | 52.5 | 955 to 864 | 60 to 71 | 50 | +2.1 SE |
| 9v9 | 53.3 | 996 to 874 | 55 to 54 | 21 | +2.8 SE |
| 13v13 | 54.6 | 1045 to 870 | 41 to 27 | 17 | +4.0 SE |

Counting tiebreak wins as wins changes no reading by more than 0.6 points (7v7 then reads 1.8 SE; 9v9 and 13v13 stay past 2 SE). Slowest side-turn in the head to head 6.3 s (13v13); median 10 to 81 ms. The screen's 57.6 at 7v7 settled to 52.5: screen noise, as F23 warns.

**The rule for the default (item 4): passed.** No format loses beyond 2 SE (lowest 5v5, +0.2 SE); 9v9 and 13v13 win by more than 2 SE; slowest side-turn 6.3 s. Nothing mixed, so **Brain 16 becomes the default opponent**: `DEFAULT_OPPONENT` in `board/brain.js` is `brain16`, `tests/test_current.js` (Brief 058's tripwire) expects `brain16`, `releases/059.json` is `YY` with `"brain": "brain16"`. The release run follows on this pull request.

**F050-2's line** (all Light against the default lineup at 13v13, same deals, Brain 15 on the default side): the Light side's share of decisive games is **66.2 played by Brain 16** (1,230 to 628) and **69.4 played by Brain 15** (1,315 to 581): **−3.2 points, about 2 SE, under the 4-point bar** (F23). By the reading rule, joining the brains does not measurably make F050-2 worse; it still costs the Light side a little. The counts show the same pattern as F050-2: on the Light side Brain 16 takes 5.5 Evades a game against Brain 15's 10.1, loses 4.6 to its own kills (Brain 15: 4.4), and lapses none (Brain 15 leaves 3.3 a game untaken at End turn). Slowest side-turn on this line 9.3 s (both brains; under 10 s, but the closest to the limit anywhere). Likely, not isolated: the holdEvade 3 follow-up (`050-2`) is the test.

Confirm counts, per side per game, Brain 16 / Brain 15 (5v5 · 7v7 · 9v9 · 13v13): held 0.32/0.31 · 0.91/0.93 · 2.06/2.01 · 2.78/2.87; taken 0.30/0.29 · **0.50/0.88 · 1.37/2.13 · 1.26/2.58**; lost to a kill 0.08/0.04 · 0.38/0.36 · 0.77/0.62 · 1.45/1.40; **lapsed 0 / 0.13 · 0 / 0.26 · 0 / 0.53 · 0 / 0.43**; kills costing a Light unit its Evade 0.26/0.22 · 1.23/1.19 · 1.22/1.11 · 2.65/2.50, of which a Heavy could have struck 0.07/0.05 · 0.30/0.29 · 0.25/0.20 · 0.48/0.45; all-Light kills finished by the healthiest 98%/93% · 51%/49% · 44%/56% · 46%/46%; Lights ending within reach of two or more enemies 39%/41% · 52%/53% · 48%/46% · 56%/53%; Evades missed for lack of Command 0.01/0.03 · 0.08/0.05 · 0.11/0.04 · 0.17/0.10; Light units lost 1.86/1.88 · 2.85/2.87 · 2.77/2.77 · 4.87/4.86.

### The six positions (`test_brain16.js`; real Brain 16 games on v3.14, found by `sims/find_evade_positions.js`)
Each is the moment just before Brain 16 acts, rebuilt from the seed. "Alone" scores are each unit's best next activation scored as the plan scores it (the position after it, over the dice); the plan score is the whole turn's.

| Position | Game (seed, format, action) | Brain 16 | Top alternatives (score alone, gap) | Brain 15 | Why it won |
|---|---|---|---|---|---|
| **P1** pass/fail: target survives every hit | `6K4H-54B3-RGCW` 7v7, North all Light, action 94, turn 8 | **Holds** N-LM3's Evade; N-LR moves and hits S-HM while it waits; S-HM survives; N-LM3 then steps to D15, where its expected damage next turn falls from 8.5 to 8.0 (safer, but only just). **Passes.** | (pass/fail; no table) | Steps N-LM3 to D15 at once, before N-LR acts | Holding lets N-LR strike first with the waiting unit still beside the target; the step still comes before End turn |
| **P2** kill coming, attackers' spots safe | `HUC9-39RH-RWC9` 7v7 default, action 39, turn 3 (N-LA waiting on S-LA, 8 HP) | Kills with N-LM (1.5 HP left); N-LA's Evade is lost (ruling 1); then Heavy Ranged warms up | N-LM hits 46.6; N-LR moves and hits 41.0 (−5.7); N-HR warms up 34.2 (−12.4); N-HA moves 32.4 (−14.3) | Same kill | The kill is worth 16 over doing nothing, and the waiting N-LA's spot is safe, so the lost Evade costs little. Finisher is the unit at 1.5 HP: likely a sacrifice by value, not chosen as one |
| **P3** kill strands the Lights; a Heavy can finish | `B472-NMJM-MWAH` 7v7 default, action 25, turn 2 (N-LM waiting on S-LM, 8.5 HP) | **Heavy Ranged finishes** | N-HR hits −13.2; N-HM2 moves −24.7 (−11.5); N-HA moves −27.1 (−13.9); N-HM braces −28.2 (−15.0) | Same | Only N-HR could reach; the kill outscores waiting by 14.5. Agrees with the Editor's view |
| **P4** as P3, no Heavy can finish | `5JMQ-QQMT-ZWFZ` 7v7 default, action 38, turn 3 (S-LM waiting on N-LM, 7 HP) | **Kills at once** with the Light Ranged (4.5 HP); S-LM loses its Evade where it stands | S-LR hits 16.6; **S-LM steps to F11 6.2 (−10.5)**; S-HM2 moves 5.1 (−11.6); S-HA moves 3.4 (−13.2) | **Steps S-LM to F11 first** (its evader decides first), then the kill | The kill is worth more than the step in its value, and the step can't come after a kill. **Disagrees with the Editor's view** (reposition first, or let it live) |
| **P5** all-Light kill, one healthy, one low | `MG5X-VCKW-SJXU` 7v7, North all Light, action 81, turn 6 (N-LM3, 16 HP, waiting on S-HA, 4 HP) | N-LM2 (8.5 HP) finishes | N-LM2 60.8; N-LR2 (0.5 HP) 60.5 (−0.3); N-LR (12 HP) 60.2 (−0.6); N-LM3 steps 47.6 (−13.1) | Same | The three finishers score within 0.6: the value barely sees who finishes. The healthiest that can strike (N-LR, 12 HP, Ranged) was not picked. **Disagrees mildly**; see the settings review |
| **P6** Command short: one more hit or the Evade | `HUC9-39RH-RWC9` 7v7 default, action 58, turn 4, Command 1 (N-LR waiting on S-HR) | **Spends the last Command on N-LA's hit**; N-LR's Evade goes for lack of Command | N-LA hits 78.3; N-HA moves 73.4 (−4.9); **N-LR steps 73.0 (−5.4)**; N-HM2 moves 72.2 (−6.1) | Same hit | The hit is worth 5.4 more than the step in its value. **Disagrees with the Editor's view** that the Command may be the Evade's |

Disagreements for the Editor to judge: **P4** (kills without repositioning; Brain 15, forced to settle the Evade first, repositions), **P6** (one more hit over the Evade), **P5** (finisher not the healthiest; the value is nearly blind to it). P2's finisher at 1.5 HP fits the Editor's "pick a sacrifice on purpose", but it is likely chance, not intent.

### Counts (lab measure `evadehold`, new; screen, per side per game, Brain 16 / Brain 15, 5v5 · 7v7 · 9v9 · 13v13)
- `ev_pending` (Evades left pending with a legal step): 0.50/0.44 · 1.15/0.91 · 2.67/2.25 · 3.14/3.12
- `ev_held` (still waiting after another friendly unit acted; for Brain 15 this is an Evade it left untaken while others acted): 0.36/0.30 · 0.98/0.72 · 2.31/1.84 · 2.91/2.87
- `ev_taken`: 0.38/0.32 · 0.52/0.70 · 1.59/1.99 · **1.45/2.64**
- `ev_lost_kill` (ruling 1): 0.04/0.05 · 0.42/0.32 · 0.83/0.53 · 1.45/1.36
- `ev_lapsed` (pending at End turn with a legal step): **0 / 0.14 · 0 / 0.18 · 0 / 0.51 · 0 / 0.38**
- `kill_ev_lost` (kills that cost a Light unit its Evade, the finisher's own included): 0.19/0.21 · 1.31/1.20 · 1.33/1.01 · 2.70/2.52; of those `kill_ev_lost_heavy` (a Heavy could have struck the target instead): 0.08/0.05 · 0.34/0.28 · 0.27/0.21 · 0.42/0.42
- `light_kills_top_hp` / `light_kills` (kills by two or more attackers, all Light; finisher had the most HP left): 94%/93% · 49%/45% · 47%/52% · 46%/45%
- `light_exposed` / `light_turn_end` (Light units ending their side's turn within reach of two or more enemies): 40%/41% · 53%/56% · 47%/46% · 56%/52%
- `ev_no_cmd` (Evades missed for lack of Command): 0.01/0.02 · 0.08/0.04 · 0.11/0.03 · 0.15/0.09
Reading: Brain 16 takes fewer Evades than Brain 15 at 9v9 and 13v13 and loses more to its own kills, yet wins the head to head there; it never lapses one, where Brain 15 leaves 0.1 to 0.5 a game. It misses more for lack of Command (P6's pattern). Who finishes all-Light kills is no better than Brain 15's (about half the time the healthiest). "Within reach" uses the bot's own reach check (`canThreaten`).

- **What's in:**
  - **Brain 16 (Evade holding)** (`brain.js`): a copy of Brain 15 plus `model.holdEvade` 1 (Brain 14's value). 051's three rider settings keep their values (1.5, 0, 0). No step is hard-coded: who strikes, in which order, and whether a waiting unit steps is left to the plan search. On the Opponent tab with its settings line (holdEvade's existing line); carried in watch links and lab orders (`brain16:holdEvade=N`). **The default opponent** since the confirm (see the default decision).
  - **Positions** (`tests/test_brain16.js`, 28 checks): what Brain 16 is; holdEvade 0 plays Brain 15 game for game on v3.14 (5v5, 9v9); on v3.13 it plays Brain 15 at holdEvade 1; P1 pass/fail; P2 to P6 printed. The positions come from real Brain 16 games (`sims/find_evade_positions.js` finds them; the test rebuilds each from its seed and action number).
  - **Counts** (`sims/lab/measures.js`): new measure `evadehold`, every column per side (`_a` brain A, `_b` brain B), named above. Nothing renamed; `banked` unchanged.
  - **Lab orders:** the screen, the holdEvade 2 settings screen (both played and filed), and the confirm (`studies/queue/evade-holding-confirm.json`).
- **Anything beyond the brief, and why:**
  - `bot.js` gained two read-only lines for the positions test: the plans the search kept at the end (`stats5.lastBeam`, a copy) and `context5` in the exports. Neither is read in play; every replay hash is unchanged.
  - The alternatives in P2 to P6 are each unit's best next activation scored alone, not the beam's other plans: the beam keeps 3 plans and they differ only in an idle unit's last move, so they said nothing about who finishes.
  - I first rewrote the "frozen" checks in `test_brain11/12/13` to list the older brains by id, so a Brain 16 wouldn't break them. Brief 058 merged meanwhile and fixed the same tests by brain number; at the sync I took 058's version and dropped mine.
  - The brief's Game version row was reworded twice so its first size is the true one (the checks read the first size named): ZZ while Brain 16 was an opponent only, YY once the confirm made it the default. Same meaning.
- **Checks run and results (paste regression hashes):**
  - Quick level, all 85 tests (`tools/run-tests.js --level quick`, a session run before the sync): 84 passed first time; `test_version` failed on a stale local stamp (stamped before `releases/059.json` was added) and passed after re-stamping. After the sync: `test_current` (058's tripwire), `test_brain11`, `test_brain12`, `test_brain13`, `test_brain16` pass (session run). GitHub's checks pass on the pull request.
  - `regress_engine.js`, 3 games a set, **all** mode (every preset including v3.14, one line per rule set and brain), main's board against this one (a session run): **all 382 of main's lines identical**; the 26 new lines are Brain 16's. E.g. `v3.14 brain15 f7bbfcc653bdf46c`, `v3.14 brain14 03bd5d20862a4134`, `v3.14 brain13 f7bbfcc653bdf46c`, `v3.14 9v9 brain15 ab8c6f160575200b`, `v3.14 13v13 brain15 6b53c937977f17f5`, `v3.13 9v9 brain15 405979bdff382c13`. New: `v3.14 brain16 03bd5d20862a4134` (equal to Brain 14's: no riders at the default size, so Brain 16 plays Brain 14 there), `v3.14 9v9 brain16 3d869f74181d83f1`, `v3.14 13v13 brain16 d908c26f416fc649`; on v3.13 Brain 16's lines equal Brain 15's (e.g. `v3.13 13v13 9432bb0ceeed0355`): holdEvade can't fire without bankEvade.
  - The lab's own release checks on the pull request: all 85 passed in both screens (`tables/checks.csv`).
  - **Release run** (the lab on this pull request, Brain 16 against itself on v3.14, 1,000 games a format; filed under `results/` after the merge): **all 86 checks passed**. A wins / B wins (KO/TKO), A / B tiebreak, draws, ended on the turn limit, first mover's share of decisive: 5v5 452 / 453, 19 / 31, 45, 9.5%, 33.3%; 7v7 470 / 437, 20 / 38, 35, 9.3%, 51.2%; 9v9 462 / 489, 23 / 22, 4, 4.9%, 44.1%; 13v13 468 / 494, 13 / 16, 9, 3.8%, 38.1%. Holder KO 86.7 / 85.8 / 91.8 / 94.5%, pull KO 0.1 / 0.1 / 0.5 / 0.2%, TKO 3.7 / 4.8 / 2.8 / 1.5%, games with a pull 0.1 / 0.1 / 0.5 / 0.3%. Every mirror split within 1 SE.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** **met.** In the confirm Brain 16 holds Evades in every format (0.3 · 0.9 · 2.1 · 2.8 a game; 9.7 on the all-Light side at 13v13) and **lapses none at End turn** (0 in 12,000 games; the screen too); P1 passes.
- **Primer (lessons added or changed, or none):** none (a brain change).
- **Settings review (brain builds only):** Brain 16's one setting beyond Brain 15 is `model.holdEvade`.
  - **0** is Brain 15 itself (game for game, `test_brain16`), so the screen's lines are 1 against 0: 52.5 / 57.6 / 56.2 / 56.7.
  - **2** (hold every Evade until no other unit can act), same deals: 52.6 / 56.6 / **45.4 / 46.0**. Level with 1 at 5v5 and 7v7; about 11 points worse at 9v9 and 13v13 (about 4 SE). The setting has an effect; 1 stays.
  - Brain 15's other settings were reviewed in Briefs 049 to 051 and are unchanged; not re-swept here.
  - **Settings that seem to be missing** (harder to prove than the list above): (1) **who finishes**: in P5 the three possible finishers score within 0.6, and across the screen the healthiest attacker finishes all-Light kills only about half the time (46 to 49% at 7v7 to 13v13), no better than Brain 15. The value counts a unit's HP but not that a finisher loses its Evade and stays next to the dead unit's friends. (2) **the step before the kill**: in P4 it kills and leaves its waiting unit unmoved; a step can't follow a kill, and nothing in the value weighs that. Both overlap `F050-2` (hold only when a friend's attack will use the Support), which the Editor sent to the follow-up `050-2`. Raised as `F059-1` (the finisher and the step before a kill) and `F059-2` (Command for a held Evade), with the confirm's numbers.
- **Known gaps:** positions are rebuilt fresh, so the work cap starts full: in a real turn the cap may be part spent. "A Heavy could finish" counts any Heavy that can hit the target (from where it stands or after a move), not one that would kill. `ev_no_cmd` counts only when Command, not Stamina or the cap, is the reason the step is missing.
- **Flags closed / opened:** none closed. F050-2 re-read: not measurably worse with Brain 16 (−3.2, under the 4-point bar), still open for `050-2`. Opened `F059-1`, `F059-2` (ASK).
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/180 (branch `claude/cool-darwin-uhtxgy`, started from `brief/059-evade-holding`).
