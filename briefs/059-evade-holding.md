# Brief 059 — Evade holding on the riding brain

| | |
|---|---|
| Game version | ZZ while Brain 16 ships as an opponent only; YY if it becomes the default (then `releases/059.json` changes with it). Order changed by Code, same meaning: the checks read the first size |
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
*Filled in by Claude Code. Status: **in progress** (19 Dec). Brain 16, the positions and the counts are built; the screen is running on GitHub; the confirm follows by the reading rule below.*

### Reading rule (written before the screen landed)
Brain 16's share of decisive games (KO/TKO) against Brain 15, tiebreak wins and draws apart; one SE is about 2.5 points at 200 games a side and about 1.1 at 1,000.
- **Screen** (`studies/queue/evade-holding-screen.json`, 200 a side, every format). It can't decide the default; it only stops a hopeless run. **Queue the confirm unless** Brain 16 is below 50% by more than 3 SE (about 7.5 points) in some format, or the slowest side-turn reaches 10 s, or Brain 16 lapses a held Evade at End turn (`ev_lapsed_a` above 0) or holds none in some format (`ev_held_a` 0). If any of those, no confirm: an `ASK` with the numbers.
- **Confirm** (`studies/queue/evade-holding-confirm.json`, 1,000 a side, overnight): the head to head every format, and F050-2's line: all Light (A) against the default lineup at 13v13, played once by Brain 16 and once by Brain 15 on the Light side, against Brain 15 on the default side, on the same deals. Read by the brief's item 4 exactly: Brain 16 becomes the default only if no format is below 50% by more than 2 SE, at least one is above 50% by more than 2 SE, and the slowest side-turn is under 10 s. Anything else is an `ASK`. F050-2: joining the brains "makes it worse" if Brain 16's Light side scores below Brain 15's by more than 2 SE and more than 4 points (F23).

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):**
- **Primer (lessons added or changed, or none):**
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):**
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
