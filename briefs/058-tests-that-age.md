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

## Report back
- Each test changed, one line each: what it pinned, what it checks now.
- The item 5 counts, before and after.
- Any assertion left pinning the current state on purpose, with the reason.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none
- **Settings review (brain builds only):** n/a
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
