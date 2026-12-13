# Brief 049 — Turn-limit order (Game Laws 2.7) and Brain 13

| | |
|---|---|
| Game version | **YY** (a new rule set and a new default brain). Size only: the number is counted at merge. Add `releases/049.json` (`{ "brief": "049", "bump": "YY", "rules": "v3.13", "brain": "brain13", "ui": null }`; `"brain": null` if Brain 13 doesn't become the default, see item 2) and `changelog/049.md` |
| Chat name | FF Build 049 Turn Limit |
| Lane | Rules (with Bot) |
| Rule set | v3.13 (new) |
| Date | 13 Dec 2026, about 8:30 am EST (chat FF Rules v4.02.00) |
| Goal | Build 2.7's order (level on the flag at the turn limit is a draw), teach the default brain what each ending is worth, fix F012-2-1 and F045-1, and add a random-play test |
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

## Scope
In: rule set v3.13; Brain 13 (Brain 12 + victory values + an empty per-format block); the F012-2-1 engine fix; the five F045-1 comments; a random-play test; the screen text that names the turn-limit order.
Out: overtime (2.13 to 2.15: a separate build; computer-only matches skip it anyway, and a human match level at the limit is a draw until it is built); any other rule; the consistency pass; the opening-tempo values from the format lab (later brain build); Brains 5 to 12 (they keep playing exactly as now).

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

**Stage A (screen, 200 games a line, v3.13, release-run squads, same seeds):** Brain 13 against Brain 12 head to head in all four formats; Brain 12 mirror against Brain 13 mirror at 5v5 and 7v7. Settings review screen on 5v5: endWeight 10 and 40, finished −2, guardBlocks 0.
**Stage B (confirm, 1,000 games a line, overnight):** the same lines with the Stage A values. Brain 13 becomes the default (`DEFAULT_OPPONENT = "brain13"`) when all of the bar holds:
1. 5v5: Brain 13 mirror ends on the turn limit less often than Brain 12 mirror on the same seeds, by at least 8 points (the screen: 14.7).
2. 5v5: games ending with a lone holder against two or more units at the limit fall by at least half.
3. Head to head, every format: Brain 13 wins at least 50% of decisive games, less 2 standard errors (no format gets worse).
4. Slowest bot turn under 10 s in every format (status page target).
If 1 or 2 fails, or 3 fails in any format, it doesn't become the default: raise an `ASK` with the numbers. If a setting's best value differs between formats by more than the noise, raise an `ASK` (the per-format block exists, but which values go in it is the Editor's call).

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
Brain 13 as item 2, proved by the bar. Report the baseline table on v3.13 (holder KO, pull KO, TKO, win on the clock, draw, ended on the turn limit, pulls), Brain 12 and Brain 13 mirrors side by side, and the lone-holder count.

## Primer
No lesson changes: lessons 1 to 3 (brief 046) never reach the turn limit. It earns a line later in chapter 2's Match rules path (concept: the turn limit; goal: none yet), written when chapter 2 is built. Per Procedures, read the primer's lesson text for lines 2.7 makes wrong and say so in the Report.

## Must not change
Every preset up to v3.12 plays and replays identically (`regress_engine.js` hashes). Brains 5 to 12 unchanged (`sims/brainhash.js`). Watch links and lab orders that name older rule sets or brains play exactly as before.

## Checks before opening the pull request
- Every check in `README.md`; `regress_engine.js` against main's board, hashes pasted.
- Tests: v3.13's order (more flag damage wins; level with different UC lost is a draw; double knockout level is a draw); Brain 13 = Brain 12 + victory (with `playToFinish` 0 it plays Brain 12 game for game); the F012-2-1 cases; the random-play test.
- The release run plays v3.13 with Brain 13 if it becomes the default. Trends marks the rule change: the first mover's share and the stall share move partly because fewer games are decisive.

## The Editor's hands-on check
1. Open one lab game from the release run that ended level on the flag (the Report links one): it says "Draw at the turn limit".
2. Play one 5v5 against Brain 13 and get ahead on units late: it should press your flag in the last five turns rather than sit back.

## Report back
The bar's numbers (Stage A and B) with tiebreak wins, KOs and draws counted apart; the fort-flag interaction finding; the settings review; the random-play test's run time and anything it found; which old rule set hashes were checked.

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
