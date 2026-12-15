# Brief 049 — Turn-limit order (Game Laws 2.7) and Brain 13

| | |
|---|---|
| Game version | **YY** (a new rule set and a new default brain). Size only: the number is counted at merge. Add `releases/049.json` (`{ "brief": "049", "bump": "YY", "rules": "v3.13", "brain": "brain13", "ui": null }`; `"brain": null` if Brain 13 doesn't become the default, see item 2) and `changelog/049.md` |
| Chat name | FF Build 049 Turn Limit |
| Lane | Rules (with Bot) |
| Rule set | v3.13 (new) |
| Date | 13 Dec 2026, about 8:00 am EST (chat FF Rules v4.02.00); amended about 8:15 am EST: the holder's two settings from Game 4 (item 2b) |
| Goal | Build 2.7's order (level on the flag at the turn limit is a draw), teach the default brain what each ending is worth and to keep its holder on a threatened flag, fix F012-2-1 and F045-1, and add a random-play test |
| Branch | Any branch your session may push to, started from `brief/049-turn-limit` |
| Flags | Closes F012-2-1 (`flags/012-2.md`) and F045-1 (`flags/045.md`). Opens rows in `flags/049.md` |
| Waits on | none |
| Order | Starts when a Code slot frees (046, 047, 048 are building). Shares `board/engine.js` with 046 (steady dice): whichever merges second syncs once. If 046 merged first, its every-lesson check (`test_primer.js`) must pass on v3.13 |

## Context
Game Laws 2.7 (locked 19 Nov, awaiting build): at the turn limit (a) more damage to the enemy flag wins; (b) level on the flag is a draw. Units lost no longer break a tie. 2.8 (double knockout) uses the same order. Today the board still gives level-flag games to the side that lost less UC.

Why now (Dev Handover, Project `claude/redteam/2026-12-12_1540-ET_v4-assessment/WEIGHED.md`, point 1): 5v5 stalls are the number furthest from target (Brain 12 release run: 24.7% on the turn limit, target 10%). In v4.01.00's 5v5 release run 224 of 319 turn-limit games were decided on fewer UC lost, and 260 of 319 ended with two or more units against a lone holder: the side ahead sits on its lead. Under 2.7 that lead is worth a draw, so the bot must learn to press it. Brain 9's victory values (brief 020) already value endings this way: finish 3, win on the clock 1, draw 0, lose on the clock −1, be finished −1. Brains 10 to 12 were copied from Brain 8 and don't have them.

Screen before this brief (chat FF Rules v4.02.00, session run, not a lab result): a scratch v3.13 (fewer-UC-lost step removed) and "Brain 12 + Brain 9's victory group", same seeds, Brain 12 mirror against the candidate's mirror, plus head to head:

| Format (games a line) | Turn-limit share, Brain 12 → candidate | Lone holder against 2+ units at the limit | Candidate against Brain 12 (share of decisive) |
|---|---|---|---|
| 5v5, release squads (300) | 24.0% → 9.3% (draws 19.7% → 5.7%) | 20.3% → 0.7% | 56.6% (+2.1 SE) |
| 7v7, balanced squad (400) | 14.8% → 9.2% | 9.2% → 1.5% | 55.3% (+2.1 SE) |

v4.02.00 board, games played with the lab's own `play.js`. Brain 12's 5v5 line matches its release run (24.7%). Slowest bot turn unchanged (under 1.2 s). Under 2.7 alone (Brain 12), about one 5v5 game in five becomes a draw. Not screened: 9v9 and 13v13 (Stage A below does).

Game 4 (the Editor's 13v13 against Brain 11, seed SWBG-YNVY-7PUT, rule set v3.12, turn 13; Dev Handover, Bot and evidence, Bot behaviour queue item 1): North's holder, its side's last unit, walked off its flag (G4 to G2) and the empty flag fell to one pull. Brain 11 and Brain 12 both do it on main. Cause: `flagThreat` adds each able puller's average pull with no Support (8, under the flag's 10), so `fortCost` charges `model.pull` × 8 (20) instead of `fortFlag`. Two South units stepped beside the puller: +2 Support, and the pull falls on a die of 6 or more (72%). Checked here on v4.02.00's board: in the position of item 2b's test, Brain 11 and Brain 12 both move the holder to G2; after the move `flagThreat` reads 8 against 10 left.

## Scope
In: rule set v3.13; Brain 13 (Brain 12 + victory values + an empty per-format block + two holder settings, 2b); the F012-2-1 engine fix; the five F045-1 comments; a random-play test; the screen text that names the turn-limit order.
Out: the risk reading on a holder that stays (`risk5` read 111 in Game 4 where the real threat was 3 damage): report it in the settings review, don't change `risk5` here; overtime (2.13 to 2.15: a separate build; computer-only matches skip it anyway, and a human match level at the limit is a draw until it is built); any other rule; the consistency pass; the opening-tempo values from the format lab (later brain build); Brains 5 to 12 (they keep playing exactly as now).

## What to build

### 1. Rule set v3.13
A copy of v3.12 plus one switch (suggested `limitFlagOnly`): `tiebreak()` skips the "fewer UC lost" step, so at the limit more flag damage wins and level is a draw. The double knockout (2.8) already calls `tiebreak()`, so it follows; test it. The result reads "Draw at the turn limit" (log and result screen). v3.13 becomes the newest preset (new-game default).
Screen text: wherever a screen states the turn-limit order for a rule set (the Rules sheet's switch list in `board/app/datasheets.js`; the result screen's reason), v3.13 says flag damage only; older rule sets keep their text. The result screen may still show UC lost as information, never as the reason.

### 2. Brain 13
A copy of Brain 12 (`brain13`, "Brain 13 (plays to finish)") plus:
- Brain 9's `victory` group exactly as shipped: playToFinish 1, finish 3, clockWin 1, draw 0, clockLoss −1, finished −1, endWeight 20, endTurns 5, guardBlocks 1.
- `perFormat: { 5: {}, 7: {}, 9: {}, 13: {} }`, empty, so the coming 13v13 opening value needs no new plumbing. Empty, it changes nothing: test that.
- Not Brain 9's `spend` group (it cost wins in brief 020).
`endValue9` already treats a "fewer UC lost" result as a draw, so Brain 13 values endings the same on every rule set; keep that.
Check one interaction and say what you found: Brain 11's fort flag (`model.fortFlag`, the price of a lost match when the enemy could finish our flag) and the victory term both price being finished. Test a position near the limit where the enemy could finish our flag: Brain 13 still guards it at least as Brain 12 does.

### 2b. Two holder settings on Brain 13 (Game 4)
Both are new settings on Brain 13 only, with a `LABELS` line each, carried in watch links and lab orders like any setting. A brain without them (Brains 5 to 12) plays exactly as now. Suggested names `model.fortPull` and `model.loneHold`; 1 on, 0 off; Brain 13 ships both on.
1. **Pull threat (`fortPull`).** When our flag would be empty and any enemy can pull next turn (`canPullNext` and `canPullStep`, as today), take that enemy's best pull: its pull Strength, plus the Support its friends can bring by standing next to it next turn (friends that can reach a hex beside one of its pull hexes), on the top die. If that reaches what is left of our flag, `fortCost` charges `fortFlag`. Otherwise today's reading stands (the sum of average pulls).
2. **Lone-holder guard (`loneHold`; the Editor's principle, 13 Dec).** When the holder is its side's last unit, it leaves the flag only when the race check says leaving wins: its attack brings the enemy flag down before the enemy can bring ours down. Otherwise it stays (and braces when that is legal and worth it). Run `race7` for this case even when the enemy has other units alive (B4 runs it only against a lone enemy holder). One change is needed for that: `race7` times the enemy side by its holder alone walking to our goal zone. For the guard, the enemy's time is the soonest any enemy unit can bring our flag down (its pulls, with the Support reading of 1). Otherwise "leaving wins" could be read against a weaker enemy than the one on the field.

**Scripted test (Game 4's position, rule set v3.12, 13v13, North to move on turn 13, specials spent, every other unit removed).** North: Heavy Melee on G4 (its flag), full HP, alone. South, full HP: HA3 G7, HM2 I7, HM3 E7, HA J6, HA2 D6, HR3 F8, HR4 H8, HR F9, HR2 H9. Brain 12 moves HM to G2 (checked here, above). Brain 13 must not leave the flag in three runs: both settings on; `fortPull` alone; `loneHold` alone. Also: with both off, Brain 13 may leave (it's Brain 12 + victory values, so say what it does). Plus one test each that the settings don't fire when they shouldn't: no enemy can pull next turn (the holder still steps out to attack); the holder isn't the last unit (`loneHold` is silent).

**Lab count (added to `sims/lab/measures.js`, never renamed):** per side, side-turns that end with its holder off its flag while an enemy could pull next turn (the `canPullStep` reading), and how many of those were followed by the flag falling on the enemy's turn.

**Stage A (screen, 200 games a line, v3.13, release-run squads, same seeds):** Brain 13 against Brain 12 head to head in all four formats; Brain 12 mirror against Brain 13 mirror at 5v5 and 7v7. Each holder setting gets its own line so the victory values' result stays readable: Brain 13 against Brain 13 with `fortPull` 0, and against Brain 13 with `loneHold` 0, head to head in all four formats. Report the turn-limit share with `loneHold` on and off (a lone holder that never leaves may push games to the limit). Settings review screen on 5v5: endWeight 10 and 40, finished −2, guardBlocks 0.
**Stage B (confirm, 1,000 games a line, overnight):** the same lines with the Stage A values. Brain 13 becomes the default (`DEFAULT_OPPONENT = "brain13"`) when all of the bar holds:
1. 5v5: Brain 13 mirror ends on the turn limit less often than Brain 12 mirror on the same seeds, by at least 8 points (the screen: 14.7).
2. 5v5: games ending with a lone holder against two or more units at the limit fall by at least half.
3. Head to head, every format: Brain 13 wins at least 50% of decisive games, less 2 standard errors (no format gets worse).
4. Slowest bot turn under 10 s in every format (status page target).
If 1 or 2 fails, or 3 fails in any format, it doesn't become the default: raise an `ASK` with the numbers. If a holder setting's own line loses beyond 2 SE in any format, ship it off and raise an `ASK`. If a setting's best value differs between formats by more than the noise, raise an `ASK` (the per-format block exists, but which values go in it is the Editor's call).

### 3. F012-2-1: a plain move never ends on the unit's own hex
`reachMapRider` lists the start hex when a rider starts in an enemy zone or beside a live spear (the search walks out and back in); the engine then refuses it. Stop listing it, in `E.options` for every rule set (a listing fix, not a rule). Still legal and still offered: two separate moves out and back; an Evade back to the hex the unit began its turn on; a Breakaway path through its own start hex (6.17, amended 13 Dec). Test: a rider starting in an enemy zone, and one starting beside a live spear, no longer list their own hex; the three legal cases still work. (The 6 Dec red team found 112 such listings in 73,142 moves on random positions, all riders.) Every older rule set's replay hash must stay identical; if one differs, put the fix behind the v3.13 switch instead and say so.

### 4. F045-1: five comments in `board/watch.js`
Lines 15, 110, 195, 233, 249 point to `app.js`. Now: the formats list is used by `app/core.js` and `app/newgame.js`; `rand()`, `startMatch` and `beginDeploy` live in `app/matches.js`; the `Squad.hasMounted` test is in `app/newgame.js`. Check each against the code before writing. Leave `brain.js`'s "moved here from app.js" line as it is.

### 5. Random-play test (`board/tests/test_random_play.js`)
Plays games with random legal actions on the newest preset, all four formats: deploy as the board does (`watch.js`), then each step a random action from `E.options` (moves, attacks, pulls, braces, specials, End unit, End turn), dice and choices from `tests/rng.js`. It fails on: a crash; anything `redteam/invariants.js` checks; a listed action the engine refuses; a game with no result. `// @test` line: quick a few games, night about 100 a format. Report its run time.
If it finds a listed-then-refused kind other than F012-2-1, don't fix it here: add it to a named allow-list inside the test with a new `ASK` row in `flags/049.md`, so the night checks stay green and the hole stays visible.

## Rules it touches
2.7 and 2.8 (tests above); 2.13 (overtime not built: a human match level at the limit ends as a draw); 1.16 (empty actions); 6.17 (Breakaway path through its start hex stays legal); the lab's end measures (`measures.js` reads "draw" and "fewer" from the result text: check `limit_decided_by` reads v3.13 results as `draw`).

## Bot minimum
Brain 13 as items 2 and 2b, proved by the bar, the scripted test and the lab count (Brain 12 against Brain 13 mirrors). Report the baseline table on v3.13 (holder KO, pull KO, TKO, win on the clock, draw, ended on the turn limit, pulls), Brain 12 and Brain 13 mirrors side by side, and the lone-holder count.

## Primer
No lesson changes: lessons 1 to 3 (brief 046) never reach the turn limit. It earns a line later in chapter 2's Match rules path (concept: the turn limit; goal: none yet), written when chapter 2 is built. Per Procedures, read the primer's lesson text for lines 2.7 makes wrong and say so in the Report.

## Must not change
Every preset up to v3.12 plays and replays identically (`regress_engine.js` hashes). Brains 5 to 12 unchanged (`sims/brainhash.js`). Watch links and lab orders that name older rule sets or brains play exactly as before.

## Checks before opening the pull request
- Every check in `README.md`; `regress_engine.js` against main's board, hashes pasted.
- Tests: v3.13's order (more flag damage wins; level with different UC lost is a draw; double knockout level is a draw); Brain 13 = Brain 12 + victory + the two holder settings (with `playToFinish`, `fortPull` and `loneHold` all 0 it plays Brain 12 game for game); the Game 4 position (2b); the F012-2-1 cases; the random-play test.
- The release run plays v3.13 with Brain 13 if it becomes the default. Trends marks the rule change: the first mover's share and the stall share move partly because fewer games are decisive.

## The Editor's hands-on check
1. Open one lab game from the release run that ended level on the flag (the Report links one): it says "Draw at the turn limit".
2. Play one 5v5 against Brain 13 and get ahead on units late: it should press your flag in the last five turns rather than sit back.
3. In any game, threaten its flag while its holder is alone: it should stay on the flag unless its own attack can win first.

## Report back
The bar's numbers (Stage A and B) with tiebreak wins, KOs and draws counted apart; each holder setting's line and the lab count; the turn-limit share with `loneHold` on and off; the fort-flag interaction finding; in the settings review, `risk5` on a holder that stays (Game 4: 111 against a real threat of 3), with a recommendation, not a change; the settings review; the random-play test's run time and anything it found; which old rule set hashes were checked.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
  - **Rule set v3.13** (`board/data.js`, the new-game default): v3.12 plus the switch `limitFlagOnly`. At the turn limit more flag damage wins; level on the flag is a draw, whatever UC each side lost. The double knockout (2.8) follows, because it calls the same `tiebreak()`. The log and result screen read "Draw at the turn limit" (`board/ui.js`). The Rules sheet's switch list has a v3.13 row, and its Turn limit and Double knockout lines say "flag damage only" for v3.13; older rule sets keep their text (`board/app/datasheets.js`). The lab reads v3.13's level results as `draw` in `limit_decided_by` (Stage A shows it).
  - **Brain 13** (`brain13`, "Brain 13 (plays to finish)", `board/brain.js`), **the new default opponent** (F049-1): Brain 12, plus Brain 9's `victory` group exactly as shipped, an empty `perFormat` for 5, 7, 9 and 13, and the two holder settings `model.fortPull` and `model.loneHold` (both on), each with a `LABELS` line. Not Brain 9's `spend` group. Brains 5 to 12 are unchanged (`sims/brainhash.js`).
  - **fortPull** (`board/bot.js`, `bestPull13`): when our flag would be empty and an enemy can pull next turn, it takes the enemy's best single pull: pull Strength plus Support, on the top die. If that reaches what's left of our flag, leaving costs `fortFlag`.
  - **loneHold** (`board/bot.js`, `race13`, `lone13Context`): when our holder is our last unit and an enemy could pull our flag next turn, a plan that takes it off the flag costs `fortFlag` unless the race says our attack brings the enemy flag down first. The enemy's time is the soonest any enemy unit can bring our flag down by pulls (with Support), not its holder walking.
  - **F012-2-1** (`board/engine.js`, `E.options`, every rule set): a plain move or Evade is never listed on the unit's own hex. Two moves out and back, an Evade back to the turn-start hex and a Breakaway path through the start hex stay legal (tested). Every older rule set replays identically, so it isn't behind the switch.
  - **F045-1**: the five `board/watch.js` comments now name `app/core.js`, `app/newgame.js` and `app/matches.js`, each checked against the code.
  - **Random-play test** (`board/tests/test_random_play.js`): random legal actions on v3.13 in all four formats. It found nothing; the allow-list is empty.
  - **Lab count** (`sims/lab/measures.js`, measure `open_flag`, always on): per side, side-turns that end with our flag empty while an enemy could pull it next turn (`of_a_turns`, `of_b_turns`), how many were followed by the flag falling on the enemy's turn (`of_*_fell`), and the same for a lone holder (`of_*_lone`, `of_*_lone_fell`).
- **Anything beyond the brief, and why:**
  - **Support in fortPull reads the engine's rule, not the brief's wording.** The brief says Support comes from friends "that can reach a hex beside one of its pull hexes". The engine counts Support as the puller's other friendly units standing in our goal zone (the six hexes round the flag), 1 each. So `bestPull13` counts the enemies that can walk onto a goal hex next turn, capped by the free goal hexes less the puller's own. Same idea, counted the way the engine scores it.
  - **loneHold only fires when an enemy could pull our flag next turn.** The brief says "it leaves the flag only when the race check says leaving wins". Without that condition it would also hold a lone holder that no enemy can reach, turning safe sorties into turn-limit draws. The `LABELS` text says so.
  - **The phone test (`test_phone.js`, F6)** asserted that `E.options` still listed the rider's own hex (the F012-2-1 bug) and that the screen hid it. It now asserts that neither lists it. The release checks caught this.
  - **Five tests that assumed v3.12 was the newest preset or that Brain 12 was the newest brain** now find presets by id, or count one more: test_v312, test_fields, test_squad, test_brain11, test_brain12.
  - **Making Brain 13 the default** changed three tests that pin the default: test_brain8 (it also strips Brain 13's victory group, perFormat, fortPull and loneHold when comparing the default with Brain 8), test_brain11 and test_brain12 (they accept Brain 13). test_brain13 now checks that Brain 13 is the default. The learn-to-play lessons play the default brain, so they now face Brain 13; `test_primer.js` and `test_primerboard.js` pass with it.
- **Checks run and results (paste regression hashes):**
  - Every quick check on the branch after syncing with main: 73 of 73 passed (a session run). GitHub's release checks in the Stage B run: all 73 passed. The first release run failed on `test_phone.js` (fixed above).
  - `regress_engine.js` against main's board (a copy from before this build): the 20 default lines are identical, so 3 games on each rule set up to v3.12 give the same hash. With `1 all`, all 264 old lines (every older rule set against every brain and kit) are identical, and 37 lines are new (v3.13, or Brain 13). Default lines, identical before and after:
    ```
    match3 37397ef2bd3ed86b · v1 7b25bca651c0cb31 · v2 ddbe5fc437ff4e9d · v3 26371927b53d4413 · v3.1 c71e4cd12fc984b0
    v3.2 f62a061d2c147d83 · v3.3 e6151bf463d6c9f8 · v3.4 ee6ce003ac760250 · v3.5 fca989aecfaf21c9 · v3.6 a6bf327b54f7d5a1
    v3.7 dd3c27d9dc9aafbb · v3.8 022a298c49a02540 · v3.9 b3c2d4464b363ba0 · v3.10 0ceb5d4324aabdfe · v3.11 e15d49b1439a108e
    v3.12 0c2793601138bf16 · v3.11 9v9 brain11 85ad3d7e7ec1c2ae · v3.11 13v13 brain11 dc21fd7ecece7997
    v3.12 9v9 brain11 f0cdbe07971aba2b · v3.12 13v13 brain11 2b6e2cb3ce54e601 · v3.11 9v9 brain12 5901725c37fb9839
    v3.11 13v13 brain12 f8d014b884a03d21 · v3.12 9v9 brain12 fddff0fcfaa86be3 · v3.12 13v13 brain12 c3dc5092257b2135
    ```
  - `sims/brainhash.js` for Brains 5 to 12: all 120 old lines identical; 8 new v3.13 lines.
  - New tests: `test_v313.js` (47 checks: the order, "Draw at the turn limit", the double knockout, F012-2-1's five cases, no own hex at deployment on any preset; its F012-2-1 checks fail on main's engine, 12 failures, and pass here); `test_brain13.js` (62 checks: identity, labels and watch links, Brains 5 to 12 frozen, all three off = Brain 12 game for game, the empty perFormat, Game 4 in four runs, the don't-fire cases, the fort-flag interaction, legal play in four formats); `test_random_play.js`.
  - **Random-play run time:** 4 games a format (10,413 actions) take about 10 s; 1 a format (the quick level) about 5 s; the night level of 100 a format, about 8 minutes (estimated from those, not timed). No problems found.
  - **The Editor's hands-on check 1**: a Stage B game that ended level on the flag (no flag damage either side; South lost 4 UC and North 3, which v3.12 would have scored as a North win), Brain 13 against Brain 12 at 5v5: [watch](https://productofdefiance.github.io/Flagfall/pr/150/?watch=JLU6-6DFB-G8VG&v=v4.03.00%2B049&rules=v3.13&format=blitz5&n=brain13&s=brain12&mixn=mixed&mixs=mixed&first=N). It should end "Draw at the turn limit".
- **Baseline table (rule changes only):** v3.13, Stage B, 1,000 games a line, the two mirrors on the same deals. Tiebreak wins (win on the clock) are counted apart from KOs and draws.

  | | 5v5 Brain 12 | 5v5 Brain 13 | 7v7 Brain 12 | 7v7 Brain 13 |
  |---|---|---|---|---|
  | Holder KO | 72.8% | 84.6% | 81.5% | 87.6% |
  | Pull KO | 0.1% | 0.1% | 0.3% | 0.1% |
  | TKO | 1.7% | 4.5% | 2.3% | 3.1% |
  | Win on the clock (tiebreak) | 7.4% | 7.9% | 7.7% | 6.3% |
  | Draw | 18.0% | 2.9% | 8.2% | 2.9% |
  | Ended on the turn limit | 25.4% | 10.8% | 15.9% | 9.2% |
  | Games with a pull | 0.4% | 0.1% | 0.4% | 0.1% |
  | Lone holder against 2+ at the limit | 13 | 9 | 12 | 12 |

  Brain 13 plays the same game as Brain 12 in 741 of the 1,000 5v5 deals and 845 of the 7v7. The drop in draws and turn-limit games comes from the other games. It is likely the victory group (the holder settings change 2% of games or fewer), not isolated. The first mover's share and the stall share move partly because more games are decisive.
- **Bot minimum (met / not met, with numbers):** met. The default-brain bar is three of four; the Editor ruled Brain 13 the default anyway (F049-1, 14 Dec), so `DEFAULT_OPPONENT` is `brain13` and the release run plays it.
  - **Stage B bar** (1,000 games a line):
    1. 5v5 turn-limit share: 25.4% (Brain 12 mirror) to 10.8% (Brain 13 mirror), down 14.6 points. **Pass** (8 needed). At 7v7: 15.9% to 9.2%.
    2. 5v5 lone holder against two or more at the limit: 13 to 9. **Fail** (half needed; about 1% of games, within the noise). At 7v7: 12 to 12.
    3. Head to head, Brain 13 against Brain 12, share of decisive games (KO and TKO plus tiebreak wins; draws left out):
       - 5v5: 460 to 404 (413 + 47 tiebreak against 376 + 28; 136 draws), 53.2%.
       - 7v7: 494 to 462 (441 + 53 against 438 + 24; 44 draws), 51.7%.
       - 9v9: 500 to 489 (449 + 51 against 445 + 44; 11 draws), 50.6%.
       - 13v13: 523 to 459 (500 + 23 against 444 + 15; 18 draws), 53.3%.

       **Pass** in every format: none is below 50%, and the bar is 50% less 2 standard errors, about 46.6%.
    4. Slowest bot turn: 0.7 s (5v5), 1.3 s (7v7), 2.1 s (9v9), 5.3 s (13v13). **Pass**.
  - **Stage A** (200 games a line, the screen) agreed: turn-limit share 25.0% to 9.5% at 5v5 and 18.0% to 11.0% at 7v7; head to head 52.8%, 47.5%, 48.0% and 48.8% of all games; lone holder 2 to 2 at 5v5 and 3 to 3 at 7v7; slowest turn 4.7 s.
  - **Each holder setting's own line** (Brain 13 against Brain 13 with the setting 0). Brain 13's share of decisive games:
    - fortPull: 5v5 48.2% (−1.1 SE), 7v7 49.2% (−0.5 SE) in Stage B; 9v9 −0.6 SE and 13v13 −0.7 SE in Stage A.
    - loneHold: 5v5 48.3% (−1.0 SE), 7v7 49.0% (−0.6 SE) in Stage B; 9v9 −0.6 SE and 13v13 −0.6 SE in Stage A.

    No line loses beyond 2 SE, so both ship on. These lines mostly measure the deals: fortPull 0 and loneHold 0 play the same game in 981 of 1,000 deals at 5v5 and 990 at 7v7. What the settings change is the sortie they target: a holder leaving its flag while an enemy could pull it next turn, at 5v5, 17 times with fortPull 0 against 3 with Brain 13, and 6 with loneHold 0. At 7v7: 11, 4 and 8. Brain 12 against itself does it 56 times at 5v5 and 24 at 7v7; Brain 13 against itself, 10 and 14.
  - **Turn-limit share with loneHold on and off:** the Brain 13 mirror with loneHold 0 on both sides played the same 400 games as with it on (Stage A): 9.5% at 5v5 and 11.0% at 7v7 either way. In Stage B's one-side lines, 12.0% (fortPull 0) against 12.1% (loneHold 0) at 5v5. A lone holder that stays didn't push games to the limit here.
  - **Lab count** (`open_flag`, side-turns ending with the flag empty while an enemy could pull it, and falls), Stage B, both sides together: 5v5 mirrors, Brain 12 5 (1 fell) and Brain 13 2 (1 fell); 7v7 mirrors, Brain 12 8 (3 fell) and Brain 13 4 (1 fell). Head to head at 9v9, Brain 13 1 (1 fell) against Brain 12 4 (1 fell); at 13v13, 1 (0) against 3 (1). Rare in both brains; Brain 13 has about half as many.
  - **Game 4** (scripted, `test_brain13.js`): Brain 12 moves the holder G4 to G2. Brain 13 stays with both settings on, with fortPull alone and with loneHold alone. With both off it moves G4 to G2 like Brain 12. The fort flag reads a threat of 8 against 10 left; the best single pull with Support is 18. The race is 11 turns for us against 2 for them.
  - **Fort flag and the victory term** (2, `test_brain13.js`, 5v5 near the limit with the enemy able to finish our flag): they add, never cancel. Off the flag, the fort flag costs 400. The victory term moves only from 0.92 to 1.00 chance of being finished (−0.92 to −1.00), because it already reads the position as nearly lost. The fort flag does the guarding, and Brain 13 guards at least as Brain 12 does.
- **Primer (lessons added or changed, or none):** none. Brief 046's lessons merged during this build; none of them mentions the turn limit, a tiebreak or UC lost (searched `board/primer/` and `board/app/primer.js`), so 2.7 makes no lesson line wrong.
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):**
  - **No effect found** (each against Brain 13 on 5v5, Stage A, 200 games, the same deals; the share of decisive games and the games whose result changed):
    - endWeight 10: −0.4 SE, 2 results changed.
    - endWeight 40: −0.9 SE, 4 results changed.
    - finished −2: −0.6 SE, no result changed.
    - guardBlocks 0: −0.5 SE, 1 result changed.
    - fortPull 0: 6 results changed in 200 (Stage A); its lines in all four formats are within 1.1 SE.
    - loneHold 0: no result changed in 200 (Stage A), and no game changed in 400 mirror games; within 1 SE in every format.

    The empty `perFormat` block changes nothing (tested game for game). None was retired. No setting's best value differs between formats beyond the noise, so there is no per-format ASK. The victory group's other values (finish, clockWin, draw, clockLoss, endTurns, playToFinish) were not re-screened here; the brief named the four above.
  - **Missing settings** (harder to prove than the list above):
    - The holder's `risk5` reading counts attackers that can't reach it (Game 4: 111 against a real threat of about 3, 7 of 9 South units counted). Recommendation: no change in this build. A later brain could count only attackers that can reach a free goal-zone hex with an attack paid, as `attack9` does. Evidence is one position (F049-2).
    - Nothing in Brain 13 presses a lone enemy holder harder when we have two or more units at the limit: the count in check 2 moved 13 to 9 at 5v5 and stayed at 12 at 7v7. Not proven to be a brain fault (the counts are small); folded into F049-1.
- **Known gaps:**
  - Check 2 of the bar can't be settled at 1,000 games (F049-1).
  - The holder lines at 9v9 and 13v13 and the settings-review lines stayed at Stage A's 200 games. They changed 6 or fewer results in 200, so 1,000 games would mostly re-measure the deals.
  - "flags merge themselves" fails to start on every branch since Brief 047. It was there before this build and is not caused by it.
  - Brain 13 became the default after Stage B, in this pull request (F049-1). The release run re-ran with Brain 13 as the default and passed all 75 checks. Turn-limit share: 11.0% (5v5), 10.7% (7v7), 8.2% (9v9), 4.5% (13v13), against main's Brain 12 run at 25.7, 14.1, 10.2 and 7.0. The first mover's share of decisive games at 5v5 fell from 44.1% to 34.7% (F049-3).
- **Flags closed / opened:** closed F012-2-1 (`flags/012-2.md`) and F045-1 (`flags/045.md`). Opened and closed in `flags/049.md`: F049-1 (make Brain 13 the default: yes, FIXED here) and F049-2 (`risk5` on a holder: no change, CLOSED), both ruled by the Editor on 14 Dec. Open: F049-3 (first mover's share at 5v5 after the release run, ASK).
- **Pull request:** #150, branch `claude/charming-albattani-tl50cq` (started from `brief/049-turn-limit`).
