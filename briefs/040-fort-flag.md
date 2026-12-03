# Brief 040 — Fort flag: the holder fights from its flag while the flag is under threat (Brain 11)

| | |
|---|---|
| Game version | **YY** (a new default brain). Size only: the number is counted at merge. Add `releases/040.json` (`"bump": "YY"`, `"brain": "brain11"`) and `changelog/040.md` |
| Lane | Bot (with Lab measures) |
| Rule set | none (measured on v3.10, the newest) |
| Date | 3 Dec 2026, evening EST (chat FF Cavalry v3.23.00) |
| Goal | The bot's flag holder stops walking off its flag when the enemy could then pull it down. It still leaves to join a storm, or whenever the flag isn't under threat |
| Branch | Any branch your session may push to, started from `brief/040-fort-flag` |
| Flags | Open new ones in `flags/040.md` |
| Waits on | none |
| Order | **Can start now**, beside 039. Recommended to merge before 012 (Cavalry), since 012's bot work and every Cavalry number would sit on top of this; the Editor confirms that order |

## Context
The Editor, 3 Dec, from a game against Brain 10 (seed 38Y2-KCUR-DNPA, turn 10). North's holder stood beside its empty flag with four South units next to it. In his words: leaving the flag to join an attack is fine, even to be encouraged. The problem is when the holder steps off and lets an adjacent unit pull the flag down. **Treat the flag like a fort: attack from within it, and step out only if the flag is not under threat.** Don't stop the holder from ever stepping off. There are situations where leaving helps, but never at the cost of ending the game.

A probe in the design chat (session run: 100 Brain 10 mirrors, 7v7, v3.10, seeds `probe:offflag` 0 to 99, played through `board/watch.js`):
- The holder stepped off its flag 166 times, every time with the reason "moves to X to attack Y".
- 91 of those were B4 (holder joins, when the enemy is down to its holder alone). None was punished.
- The other 75 happened with 2 to 6 enemy units alive. In **54** of them the flag fell before the holder got back. So 54 of the 100 games ended this way (61 KOs in all).
- 5v5 (`blitz5`): 161 leaves, flag fell 54 times. Brain 5 at 7v7: 74 leaves, flag fell 51 times. This has been there since Brain 5.

Likely cause, not isolated. `value5` charges an empty own flag at most `flagDanger` (20): `bot.js` `flagRisk` is 20 × min(1, enemy pulls in reach ÷ flag left). The holder's distance from home adds `home` (2.5 a hex). That's about one enemy unit's worth, so a good attack outweighs losing the match. A finished flag is worth ±1e5 only when it happens inside the bot's own plan; the bot doesn't look at the enemy's next turn.

## Scope
In: Brain 11 = Brain 10 plus one model setting that prices our empty flag by the threat to it; a lab measure that tracks holder sorties on every run; the measurements below.
Out: any rule change; changes to B4 (holder joins) or its race check; bracing or any new behaviour for a holder that stays on its flag (report it, see Measurement 4); Brains 5 to 10 (they keep playing exactly as now).

## What to build
1. **Brain 11** (`board/brain.js`): a copy of Brain 10 (work cap included), id `brain11`, name "Brain 11 (fort flag)". Add `model.fortFlag` (the price of a lost match; start at **400**, final number from Measurement 3). It becomes the default opponent (`DEFAULT_OPPONENT = "brain11"`). Add a label in `LABELS`: "Fort flag: the price of leaving our flag where the enemy could pull it down next turn. 0 = Brain 10's old cost."
2. **The fort cost** (`board/bot.js`, `value5`). When `model.fortFlag` is above 0, replace the `flagDanger` line (today `if (!join) v -= W.flagDanger * Math.min(1, flagRisk(...))`) with the following. Keep `!join` as it is, so B4 plays unchanged.
   - It applies only when our flag has no holder and has HP left.
   - **Threat** uses the same reading as `flagRisk`: each enemy unit that can pull next turn (`canPullNext`) and can reach our goal zone (`canThreaten` on `GOAL[team]`) adds its average pull (`avgDamage(pullStr)`).
   - **No threat:** cost 0. The holder may step out freely (the Editor: encouraged).
   - **The enemy could finish it** (threat ≥ flag left): cost `model.fortFlag`.
   - **Otherwise:** cost `model.pull` × the threat. That's the same price the model already puts on damage to our flag.
   - The design chat prototyped exactly this (about 15 lines). It is a sketch, not the spec: build it cleanly and test it.
3. **Lab measure** `holder_sorties` (`sims/lab/measures.js`, added, never renamed). Per game and per side, count each time a holder leaves its own flag, split three ways at the moment it leaves: **join** (B4 active), **threatened** (some enemy could pull the empty flag next turn) and **free** (none could). For each, record whether the flag lost HP, or fell, before the holder came back. Show it in the run's `SUMMARY.md`. This is the number the Editor and the coaching kit follow from now on.
4. **Tests:** a new `board/tests/test_brain11.js` with a `// @test` line:
   - a set position where Brain 10 steps off and lets an adjacent enemy finish the flag, and Brain 11 attacks from the flag instead;
   - a position with no enemy in reach of the flag where Brain 11 still steps out to attack;
   - a B4 position where Brain 11 joins exactly as Brain 10 does;
   - `fortFlag` 0 plays game for game as Brain 10.

## Rules it touches
None changed. The bot reads these, and each needs a test position: the flag holder's pool (a holder shares damage with its flag, one pool), flag pulls (an empty flag is pulled by an adjacent unit; pulls count for Reload), the goal zone, B4's race check.

## Bot minimum
This build is the bot. The Report proves it with Measurements 1 and 2.

## Measurements (on v3.10, same seeds for both brains)
1. **The fix works** (screen, 200 mirror games per brain per format, 5v5 and 7v7, Brain 10 and Brain 11, the new measure). Wanted:
   - threatened sorties that lose the flag fall to about 0;
   - joins stay level with Brain 10 (within noise);
   - **free sorties don't drop** (the holder still steps out when nothing threatens the flag).

   Prototype (100 games each): flag fell after a non-join sortie, Brain 10 → Brain 11: 7v7 54 → 0, 5v5 54 → 0. Joins 91 → 88 at 7v7, 94 → 91 at 5v5. Non-join sorties fell from 75 to 3 at 7v7. Check that this isn't over-cautious: split those 75 into threatened and free.
2. **Head to head**, Brain 11 against Brain 10: a 200-game screen per format, then 1,000 overnight per format. Prototype screen (200 games, sides and move order balanced, seeds `probe:h2h`):
   - 7v7: Brain 11 won 107, lost 91, drew 2.
   - 5v5: Brain 11 won 92, lost 103, drew 5. Every one of its 79 KO losses was its pooled holder being finished **on** the flag (Measurement 4).
   - Report wins split as KO, TKO, tiebreak and draw.
3. **`fortFlag` sweep** (screen): 100, 200, 400 and 800 against Brain 10, plus Measurement 1's numbers at each. Pick the lowest value that holds the fix. Too high may freeze the holder whenever any enemy is near.
4. **Fort defence, report only:** how Brain 11's games against Brain 10 end when its holder stayed on the flag and the pool was finished. Is the holder bracing, and are defenders nearby? List what would fix it as `ASK` rows (for example a brace in the fort when the pool can be finished next turn). Don't build it.
5. **Baseline table:** Brain 11 mirrors against Brain 10 mirrors, both formats, 1,000 games each. Show turn-limit share, KO, TKO, tiebreak wins, draws, pulls and first mover's share. About half of Brain 10's mirror KOs came from this bug, so turn-limit and move-order numbers may move. Say so plainly, with the change marked as a brain change for the Trends tab.
6. **Bot turn time:** median and worst positions per side-turn (the lab's existing measure), Brain 11 against Brain 10. It should be unchanged within noise. Brain 11 keeps Brain 10's work cap.

## Settings review
Required (brain build): the standard useless-settings and missing-settings lists. `fortFlag` itself is swept in Measurement 3.

## Must not change
- Every rule set, and every brain from the standard brain to Brain 10, plays and replays identically. Replay hashes must equal `main`'s for every preset and brain pair; only `brain11` is new.
- Watch links with `n=brain10` / `s=brain10` play exactly as before.
- B4 and its race check.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes for every existing preset and brain match the previous board.
- `board_check.js` passes with Brain 11 as the default.
- The release run (new default brain) passes, with every release check reporting (brief 038).

## The Editor's hands-on check
On your phone, 7v7 against the bot (Brain 11 is now the default):
1. Put two or three units next to the bot's flag while its holder is on it. The holder attacks from the flag and doesn't step off.
2. Keep every unit of yours well away from the bot's flag. The holder may still step out to join a fight.
3. Get the bot down to its holder alone and watch it join a storm, as before.

## Report back
- Measurement 1's table, split into join, threatened and free, for both brains and both formats.
- The `fortFlag` value chosen and why.
- Measurement 4's ASK rows.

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
