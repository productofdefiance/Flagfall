# Brief 058 — Tests that don't break at the next rule set or brain

| | |
|---|---|
| Game version | **ZZ** (test files only; the checks count any `board/` change as at least ZZ. No game file, no screen file). `releases/058.json`: `"rules": null, "brain": null, "ui": null` |
| Chat name | FF Build 058 Test Cleanup |
| Lane | Lab (tooling: tests) |
| Rule set | none |
| Date | 17 Dec 2026 (chat FF Main v4.04.01) |
| Goal | Old tests stop asserting "X is the default brain" or "X is the newest preset" (and lists of what comes after X). The current default and newest are named in one tripwire test only, which the build that changes them updates |
| Branch | Any branch your session may push to, started from `brief/058-tests-that-age` |
| Flags | none to close; open new ones in `flags/058.md` |
| Waits on | none |
| Order | Start when a Code chat slot frees (051, 056 and 057 are building; three at once at most). Touches `board/tests/` only. Shares test files with 051 if 051 changes the default brain: whichever merges second syncs once |

## Context
The check review of the last 20 builds (17 Dec, chat FF Main v4.04.01; Dev Handover, Procedures) found that every rule-set or brain build breaks old tests that pinned the world as it was when they were written: "the default opponent is Brain 11", "v3.11 is the newest preset", "only v3.11, v3.12 and v3.13 have mounted units", "v3.8 follows v3.7 (v3.9 to v3.13 come after it)". In 4 of the last 20 builds (012, 041, 043, 050) they caused about 9 failed check runs, each fixed by editing someone else's test. None of those failures was a bug in the build.

The intent behind some of them is good: a default brain or a newest preset should never change by accident. That stays, in one place. The CLAUDE.md pitfalls row (docs pull request #170) is the rule for every future test; this brief fixes the tests already written.

## Scope
**In:** `board/tests/*.js` and the test-like checks in `sims/lab/` that pin the current default brain, the newest preset, or the list of presets or brains after a given one. **Out:** every game file, every screen file, what any test proves about a rule or a brain's behaviour (each rewritten check must still fail on the bug it was written for), test counts and job settings (`// @test` lines), the release run.

## What to build
1. **One tripwire test**, `board/tests/test_current.js` (`// @test` in the quick rules job): names the current default opponent (`brain.js` `DEFAULT_OPPONENT`, today `brain13`) and the newest preset (the last entry in `PRESETS`, today `v3.14`), and nothing else. Its failure message says what to do: "The default opponent changed to X. If the Editor agreed, update this test and say so in the Report." A build that changes either updates this one file.
2. **Every other test: no pinned "current" facts.** Rewrite each assertion of these kinds:
   - "Brain N is (or stays) the default opponent", or "the default is one of [brain11, brain12, …]": test what Brain N is (its settings, by id), and if the check matters for whatever brain is the default, test that property of `DEFAULT_BRAINS[DEFAULT_OPPONENT]` without naming it.
   - "vX is the newest preset", "vX is followed only by vY", "`PRESETS.length - N`": test vX's place relative to the presets **before** it (it comes right after its parent), never what comes after it.
   - "Only vX has switch S" or "only vX to vY have mounted units": test that no preset **older** than vX has S, and that vX has it. A later preset copying vX keeps S and must not break the test.
   - A number "in the newest preset today" (test_fields: the furthest turn-1 reach is 7): keep it only where the test's job is the newest preset, and say in a comment that the number is meant to be revisited when the rule set changes; otherwise pin the preset by id.
3. **Tests of one brain's or one rule set's behaviour run on a pinned preset**, by id, the one they were written for (`test_brain5.js` to `test_brain11.js` use `PRESETS[PRESETS.length - 1]` today), unless the test's job is "on the newest rules" (`test_invariants.js`, `test_kitd.js`, `test_stamina.js`'s bot games, `test_events.js`' newest check, `test_random_play.js`): those keep following the newest preset by design. List each test and which kind it is in the Report.
4. **Known instances** (checked on `main` at v4.05.00; the list is a start, find the rest): `test_brain11.js:48`, `test_brain12.js:233`, `test_brain13.js:149`, `test_brain14.js:26-27`, `test_fields.js:24` and `:130`, `test_route.js:20`, `test_squad.js:19` and `:76`, `test_v311.js:54`, `test_v313.js:32-34`, `test_v314.js:23` and `:26`, `test_brain8.js:52` (the default opponent "is Brain 8, or Brain 8 with only a work cap and a fort flag added": keep its point, that the default is a Brain 8 descendant, as a property), `test_gamestart.js:92-94` (the newest rule set's version named in a comment and check).
5. **Prove it, locally, without committing the experiment:** on a scratch copy, (a) add a new preset that is an exact copy of the newest plus one unused switch, and (b) make Brain 14 the default opponent. Run every test: only `test_current.js` may fail, plus any test whose job is the newest rules and which genuinely depends on the new content (name each, with why). Then undo the scratch changes. Paste the before and after list of failing tests in the Report (on `main` today the same experiment should fail many more: show that count too).
6. Every rewritten check must still fail on the bug it guards. Where a check guarded something specific (for example that Brain 11 is Brain 10 plus a fort flag), say in the Report that its meaning is kept.

## Rules it touches
None.

## Bot minimum
n/a.

## Primer
None.

## Must not change
- Every game file and screen file; replay hashes equal `main`'s; no release run.
- What each test proves about the rules and the brains.
- The total number of tests running in `checks` may only grow (one new file).

## Checks before opening the pull request
- Every check in `README.md` passes.
- The experiment in item 5, before and after.

## The Editor's hands-on check
None: nothing a player sees changes. The proof is the next rule or brain build (the consistency pass, or 051 if it becomes the default): it should touch only `test_current.js` among the old tests.

## Report
*Filled in by Claude Code, 18 Dec. Branch `claude/beautiful-brown-nh0zrn`, started from `brief/058-tests-that-age` with `main` merged in.*

- **What's in:**
  - **The tripwire**, `board/tests/test_current.js` (rules job, every level): names the default opponent (`brain13`, `brain15` since the 051 sync) and the newest preset (`v3.14`) and nothing else. Its failure says "The default opponent changed to X … If the Editor agreed, update DEFAULT_OPPONENT in tests/test_current.js and say so in the Report" (the same for the newest preset). Listed in `README.md`.
  - **Each test changed** (what it pinned → what it checks now):
    - `test_brain5.js` to `test_brain11.js` (7 files): seeded games on "the newest preset" → on v3.14 by id (see F058-1).
    - `test_brain8.js`: "the default is Brain 8 plus a list of named additions (work cap, fort flag, Cavalry, arcEmpty, …, loneHold)" → the default is a Brain 8 descendant: every Brain 8 setting kept at Brain 8's value, only additions allowed; plus a check that this tells Brain 5 from Brain 8. Meaning kept.
    - `test_brain10.js:63`: message no longer says "Brain 11 is the default" (the check was already a property: the default keeps Brain 10's work cap).
    - `test_brain11.js:46`: "only brain11 to brain14 may have a fort flag" → every brain older than Brain 11 (the kits, Brain 5 to Brain 10) has none. `:48`: "the default is Brain 11, 12, 13 or 14 with the fort flag" → the default keeps Brain 11's fort flag, whichever it is. Meaning kept.
    - `test_brain12.js:233`, `test_brain13.js:149`, `test_brain14.js:26`: "Brain 12 / Brain 13 is (stays) the default" → removed; the tripwire holds it.
    - `test_brain14.js:27`, `test_v314.js:26`: "only v3.14 has bankEvade (and evadeWaitSupport)" → v3.14 has them and no older preset has.
    - `test_v314.js:23`: "v3.14 is the newest preset" → v3.14 follows v3.13, with its date in its name; which is newest is the tripwire's.
    - `test_v313.js:32`: "v3.13 is followed only by v3.14" → v3.13 follows v3.12. `:34`: "only v3.13 and v3.14 have limitFlagOnly" → v3.13 has it and no older preset has.
    - `test_squad.js:19-22`: the Cavalry rule set was "the newest preset" → v3.14 by id (its cards are v3.11's, unchanged). `:76`: "exactly v3.11, v3.12, v3.13, v3.14 have mounted units" → v3.11 has them and no older preset has.
    - `test_fields.js:24`: "v3.8 follows v3.7 and is at least 7th from the end" → v3.8 follows v3.7. `:130`: "the newest preset's turn-1 reach is 7" → v3.14's turn-1 reach is 7 (by id, with a comment to revisit when a rule set changes a card's reach); the gap check (every field's gap beats the turn-1 reach) still runs on the newest preset by design.
    - `test_route.js:20`, `test_v311.js:54`: wording only ("v3.10 is the newest", "newer rule sets come after it" dropped); the checks only looked backwards already.
    - `test_gamestart.js:92-94`: "the newest rule set (v3.11)" dropped from the comment and the check's message; the check's job is the newest rule set, whichever it is.
  - **Which kind each test is (item 3):**
    - *Pinned by id* (now): `test_brain5.js` to `test_brain11.js`, `test_squad.js` (Cavalry set), `test_fields.js` (the number 7). Already pinned: `test_brain12.js` (v3.12), `test_brain13.js` (v3.13, v3.12), `test_brain14.js` (v3.14, v3.13), every `test_v*.js`, `test_foot_identity.js`, `test_groundwork.js`, `test_format_size.js`' v3.10 checks, `sims/lab/test_stall.js` (v3.5), `board_check.js` (v3.11 Cavalry game).
    - *Follow the newest preset by design*: `test_invariants.js`, `test_kitd.js`, `test_stamina.js` (bot games and floor check on every preset), `test_events.js` (the last four presets and its newest check), `test_random_play.js`, `test_reasons.js`, `test_spengine.js`, `test_ui.js`, `test_fx.js`, `test_format_size.js` (newest draw), `test_fields.js` (gap check), and the screen tests that open a match on the newest rule set (`test_gamestart.js`, `test_hotseat.js`, `test_phone.js`, `test_rematch.js`, `test_scoreboard.js`, `test_spflow.js`, `test_turnview.js`, `test_primerboard.js`, `test_fxboard.js`).
    - *Follow the default opponent by design*: `test_botline.js` (the default's reasons carry the step count), `test_brain8.js`, `test_brain10.js`, `test_brain11.js` (properties above).
- **Sync after Brief 051 merged (19 Dec):** 051 made Brain 15 the default and added `test_brain15.js`, editing the same lines of `test_brain11.js` to `test_brain14.js` (the overlap the brief's Order row foresaw). Kept this brief's versions of those lines and 051's other changes. The tripwire now names `brain15` (051's Stage B, merged by the Editor); `test_brain15.js` plays v3.14 by id. Two lists the first pass missed, both "the brains after X", now check only older brains: `test_brain12.js` (Brain 11's tuning settings: was `brain11` to `brain15` exempt) and `test_brain13.js` (the holder settings: was `brain13`, `brain14`, `brain15` exempt). Both still catch their bug (Brain 10 given arcPair; Brain 12 given fortPull). The experiment again on the merged tree (v3.15 copy, Brain 14 as default): **1 of 85 tests fails**, `test_current.js` only.
- **Anything beyond the brief, and why:** none. One choice differs from the brief's words: F058-1.
- **Checks run and results:**
  - **Item 5, the experiment** (scratch copies of the whole repository, not committed: a v3.15 that is v3.14 plus an unused switch `unusedProbe`, and Brain 14 as the default opponent; every test at the quick level, all five jobs):
    - Before (this branch's base, `main` plus the brief): **8 of 83 tests fail**, 11 checks: `test_brain8.js` (default not Brain 8 plus the listed additions), `test_brain12.js`, `test_brain13.js`, `test_brain14.js` (×2: default, only v3.14 has bankEvade), `test_fields.js` (v3.8's place from the end), `test_squad.js` (mounted list), `test_v313.js` (×2), `test_v314.js` (×2).
    - After: **1 of 84 tests fails**: `test_current.js`, both its lines, with the messages above. No test whose job is the newest rules depended on the new content.
  - **Item 6, each rewritten check still fails on its bug** (scratch copies, 12 plants, 12 caught): the default set to Brain 5 (`test_brain8.js`); the default set to Brain 10 (`test_brain11.js`, fort flag); Brain 10 given a fort flag; v3.12 given bankEvade (`test_brain14.js` and `test_v314.js`); v3.12 given limitFlagOnly; v3.13 and v3.14 swapped; v3.12 and v3.13 swapped; a mounted card in v3.10 (`test_squad.js`); v3.14's caps +1 (`test_fields.js`: reach 8, and the gap check fails at 5v5 and 7v7); the tripwire for each of its two lines.
  - Each changed test passes on this branch run alone (`test_brain5.js` to `test_brain14.js`, `test_fields`, `test_route`, `test_squad`, `test_v311`, `test_v313`, `test_v314`, `test_current`, `test_version`).
  - **Skipped, and why:** the regression hashes and the full checks on the plain branch. No game file, screen file or brain changed (test files, `README.md` and docs only), so every hash equals `main`'s by construction and there is no release run; the experiment's "after" run already played every quick test on this branch's tests. GitHub's checks run them all.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none
- **Settings review (brain builds only):** n/a
- **Known gaps:**
  - Left following "current" on purpose: `test_brain8.js` (the default carries every Brain 8 setting at Brain 8's value), `test_brain10.js` (the default keeps Brain 10's work cap) and `test_brain11.js` (the default keeps Brain 11's fort flag). They name no brain, but a future default that changes one of those values will trip them. That is the point of each check; the build that does it should change the check with the Editor's agreement.
  - `test_events.js` plays the last four presets, so each new rule set moves its window by one (v3.11 drops out at the next one). By design (the brief lists it as newest-following); it did not fail in the experiment.
  - `test_v31.js` to `test_v37.js` keep "still offered, behind the newest preset" (index < last). It looks forward but stays true whenever a preset is added, so it never breaks; left as is.
- **Flags closed / opened:** opened F058-1 (pinned to v3.14, not to the preset each brain test was first written for); closed by the Editor, 18 Dec: keep v3.14.
- **Pull request:** #178 (https://github.com/productofdefiance/Flagfall/pull/178).
