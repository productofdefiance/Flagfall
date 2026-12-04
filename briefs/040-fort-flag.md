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

- **What's in:** Brain 11 (`brain11`, "Brain 11 (fort flag)"): Brain 10 (work cap included) plus `model.fortFlag` (400), the new default opponent. The fort cost in `bot.js` (`flagThreat`, `fortCost`, `canPullStep`) replaces Brain 10's `flagDanger` line only when `fortFlag` is above 0, and never while B4 (holder joins) is on. The lab measure `holder_sorties` runs on every run (in `ALWAYS`) and has its own lines in each `SUMMARY.md`. `test_brain11.js` (51 checks). Job orders `brain11-screen-h2`, `brain11-settings-h2` (screens) and `brain11-study` (1,000 games per matchup), all run on this pull request.
- **Anything beyond the brief, and why:**
  - **Threat reading changed from the brief's (red team H2, the Editor, 4 Dec).** The brief says threat = `canThreaten` on our goal zone, as `flagRisk` does. That adds attack range, but a pull is made standing on a goal-zone hex (engine `canPullFrom` on the unit's own hex). Brain 11 counts a foe only if it can step onto our goal zone next turn: its walk after the pull's Stamina cost, within its cap, no range added; a foe that can't afford a pull at all doesn't count. `flagRisk` is unchanged (Brains 5 to 10 must replay identically): F040-1.
  - The first screen (`brain11-screen`, `brain11-settings`) ran on the brief's reading, before that fix. Kept for comparison only; every number below is from the corrected reading.
  - `fortFlag` ships at 400, not the lowest value that holds the fix (100). The two play identical games on every screened deal: F040-2.
  - Under Brain 11, `model.flagDanger` does nothing (the fort cost replaces it; a test proves it). It still shows on the Opponent tab.
- **Checks run and results (paste regression hashes):**
  - Release run on the corrected code (2,000 games, Brain 11 mirrors): **all 59 checks passed**, regression hashes included.
  - Session: `regress_engine.js <board before> 2 all`: all **196** lines (every rule set × every brain up to Brain 10) identical to the board before; Brain 11 adds 14 new lines. v3.10 block: standard 25f542055300212f, easy f82af9817e8194d7, kitA 404a41c47c92a735, kitA2 0d695fdd2c77f6ae, kitC e1d80722f36c55eb, kitB 4ee9e77ef9a6127b, batchC 4ee9e77ef9a6127b, kitD bbdab25eb7f22051, brain5 19299557bfa787de, brain6 19299557bfa787de, brain7 9e3075c251cd66f2, brain8 c4ccd0da0720fbe4, brain9 058e04fa87ce895c, brain10 c4ccd0da0720fbe4 (the session hash run predates the H2 fix, which changes only Brain 11's code path).
  - Session: `test_brain11.js`, `test_brain8.js`, `test_brain10.js`, `sims/lab/self_test.js`, `tools/test_tools.js` pass. GitHub `checks` passed on every pushed head.
- **Measurement 1 (corrected reading, screen, 200 mirror games per brain per format, same deals; both sides added; hit / fell = the flag lost HP / fell before a unit stood on it again):**
  - 5v5, Brain 10: join 148 (0 / 0), threatened 150 (127 / **125**), free 0.
  - 5v5, Brain 11: join 156 (0 / 0), threatened 12 (2 / **0**), free 151 (0 / 0).
  - 7v7, Brain 10: join 208 (0 / 0), threatened 147 (120 / **120**), free 3 (0 / 0).
  - 7v7, Brain 11: join 211 (0 / 0), threatened 4 (0 / **0**), free 116 (2 / 1).
  - Wanted: threatened sorties that lose the flag to about 0 (125 → 0, 120 → 0: met); joins level (148 → 156, 208 → 211: met); free sorties don't drop (0 → 151, 3 → 116: met; Brain 10's holder almost never stepped out while its flag was safe).
  - Study, 1,000 mirror games per brain per format, same deals: 5v5 threatened sorties 722 → 62, flag fell after them 565 → **2**; free 3 → 759; joins 831 → 840. 7v7 threatened 836 → 20, fell 654 → **0**; free 30 → 590; joins 912 → 927.
  - Release run (1,000 Brain 11 mirrors per format): flag fell after a threatened sortie 0 times in 71; after a free sortie 2 times in 1,355.
- **Measurement 2 (head to head, Brain 11 against Brain 10, sides and move order balanced):** study, 1,000 games per format: 5v5 Brain 11 514 (378 KO/TKO, 136 tiebreak), Brain 10 467 (351, 116), 19 draws: +1.5 standard errors, not evidence (F23 asks for 2+). 7v7 Brain 11 491 (435, 56), Brain 10 486 (408, 78), 23 draws: even. Screen (200 per format) agreed: 5v5 97 to 99, 7v7 105 to 92. Brain 11's wins come largely from Brain 10's own bug: Brain 10 lost its flag after 299 (5v5) and 324 (7v7) of its threatened sorties in these games.
- **Measurement 3 (`fortFlag` sweep, screen, corrected reading):** 25: no fix (threatened sorties that lost the flag: 109 of 142 in 5v5 mirrors, 119 of 151 in 7v7). 50: fixed at 5v5 (0), not at 7v7 (8 falls in mirrors, 3 head to head). 100, 400, 800: 0 falls, and move-for-move identical games in all 2,000 screened games each. Win share against Brain 10 is the same at every value (5v5 49.5%, 7v7 53.3%). **Chosen: 400** (F040-2).
- **Measurement 4 (fort defence, report only):** the fix changes how Brain 11 loses, not how often. Its KO losses to Brain 10 (screen): 5v5 65 of 69 holder KOs on its flag (at fortFlag 25 the same deals gave 48 pull KOs, 19 TKOs, 2 holder KOs); 7v7 80 of 81. In a session sample of 160 games, the holder was never braced, never had a friend within 2 hexes, and usually stood alone or with one unit left. ASK F040-3 (brace in the fort when the pool can be finished next turn).
- **Measurement 5 (baseline, brain change, mark it as one on the Trends tab):** study, 1,000 mirror games per format, same deals, Brain 10 → Brain 11. 5v5: holder KO 52 → 672, pull KO 565 → 2, TKO 104 → 10, tiebreak wins 263 → 299, draws 16 → 17, ended on turn limit 27.9% → 31.6%, games with a pull 566 → 3, first mover's share of decisive 37.2% → 39.3%. 7v7: holder KO 41 → 834, pull KO 654 → 0, TKO 171 → 18, tiebreak wins 121 → 135, draws 13 → 13, turn limit 13.4% → 14.8%, games with a pull 654 → 2, first mover 50.0% → 50.1%. Pull KOs (and most TKOs) become holder KOs; turn-limit share and first-mover share move by under 4 points (not evidence). Release run (Brain 11 mirrors, its own seeds, 1,000 per format): 5v5 turn limit 28.3%, holder KO 69.4%, pull KO 0.0%, TKO 2.3%, first mover 39.6%; 7v7 16.1%, 81.2%, 0.2%, 2.5%, 49.3%.
- **Measurement 6 (bot turn time, study mirrors, positions per side-turn, median / 95th / worst, Brain 10 → Brain 11):** 5v5 211 / 1,417 / 2,746 → 202 / 1,417 / 2,746; 7v7 325 / 2,186 / 6,242 → 325 / 2,186 / 6,242. Unchanged. Milliseconds (GitHub's machines): 7v7 worst 1,282 → 1,265.
- **Baseline table (rule changes only):** no rule change; Measurement 5 above.
- **Bot minimum (met / not met, with numbers):** met. The bot plays the feature (study, 4,000 mirror games): threatened sorties 1,558 → 82 and flags lost after them 1,219 → 2; free sorties 33 → 1,349; joins 1,743 → 1,767.
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):**
  - No effect found: `fortFlag` between 100 and 800 (identical games, Measurement 3). `model.flagDanger` in Brain 11 (replaced by the fort cost; proven by a test). `model.home` (holder leash, 2.5) halved to 1.25 or doubled to 5, against Brain 10: 5v5 Brain 11 won 100 / 96 of 200 (shipped 97), 7v7 109 / 104 (shipped 105): all within noise. Doubling it does stop free sorties (5v5 77 → 0, 7v7 50 → 1), so it changes behaviour without moving results here. None retired.
  - Missing: fort defence (F040-3). The holder never braces when the enemy can finish its pool next turn, in every sampled loss.
- **Known gaps:** Measurement 4's brace and defender counts are from a session sample (160 games), not the lab. The fix doesn't make Brain 11 measurably stronger (Measurement 2); F040-3 is where more strength may be.
- **Flags closed / opened:** opened F040-1 (`flagRisk` keeps the range over-reach in Brains 5 to 10), F040-2 (`fortFlag` 400 vs 100), F040-3 (fort defence). None closed.
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/107, branch `claude/build-brief-040-knni2l`.
