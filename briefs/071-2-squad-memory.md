# Brief 071-2 — Your squad is remembered per squad rule

| | |
|---|---|
| Game version | ZZ (screen fixes) |
| Chat name | FF Build 071-2 Squad memory |
| Lane | UI |
| Rule set | none |
| Date | 27 Dec 2026 |
| Goal | The Lineup screen always opens on a squad you can start |
| Branch | Any branch your session may push to, started from `brief/071-2-squad-memory` |
| Flags | F071-1 |
| Waits on | 071 |
| Order | After 071 merges; beside 069; before 072 |

## Context
The Editor, 27 Dec 2026: after a game on Open he chose Heavy only, and the Lineup screen opened on his Open squad with units marked not allowed. Reproduced on v4.13.00 and on 071's branch at 9v9: after one Open game, Heavy only, Light only, Foot only and Cavalry only all open on that Open squad and refuse to start.

Cause: started squads are kept under format and side only (`saved[format + ":" + t]` in `app/lineup.js`), and `setupNext` in `app/newgame.js` loads one if its cards exist in the rule set, without the squad check. A legal default for every rule already exists (`WT.squadCounts`); the kept squad is loaded over it.

## Scope
In: which squad the Lineup screen opens on for a human side, and F071-1. Out: the default squads, the bot's squad (071 fixed the one it was given by hand), the Lineup screen's layout, any rule.

## What to build
1. **Kept per format, squad rule and side.** Your Heavy squad comes back under Heavy only, your Open squad under Open.
2. **Never open on an illegal squad.** A kept squad loads only if `Squad.check` on the current rule set, format and squad rule doesn't say `blocked`. Otherwise, or with nothing kept, the side opens on the default for that rule, as a first game does today. A short squad is legal and loads.
3. **An unfinished squad survives.** Changing units and leaving the Lineup screen without starting (the back arrow, Home, or the app closed) keeps the squad as it stands, under the same key, so coming back to that format and rule shows it. An empty squad isn't kept: Clear, then leave, gives the default next time. A squad that is blocked when you leave isn't kept either, and what was kept before it stays.
4. **A rematch's Lineup screen** starts from the match's own squads, as today. It writes to the kept squads only when the rematch starts, under the finished match's format and squad rule. Backing out changes nothing kept.
5. **Swap ends** swaps the kept squads of the two sides under every key, as it does now for the old ones.
6. **Squads kept before this build** (no rule in the key) count as Open's, and pass through item 2 like any other.
7. **The note** under the title reads "Kept from last time." when a kept squad was loaded, in place of "Kept from your last 7v7 game."; nothing for a default.
8. **F071-1 (the Editor said yes, 27 Dec 2026).** Game settings' Reset, or choosing a rule set without Cavalry, moves the squad rule from Cavalry only to Open whenever it leaves the format at 5v5 or 7v7, as tapping 7v7 on New game already does. Do it inside 071's `changeSetup`, so a squad set for the bot clears too. Close the row in `flags/071.md`.

## Rules it touches
No game rule. Tests, each failing on 071's board where the behaviour changes:
- After an Open game at each format, every squad rule that format allows opens on a squad that can start, for both sides of a hot-seat game too.
- Two rules, two different squads kept: each comes back under its own rule and format.
- A kept squad made illegal by a rule-set change (riders, then a rule set without them) gives the default.
- Item 3: back arrow, Home and a reload keep an edited squad; an empty or blocked one isn't kept.
- Items 4, 5, 6 and 8.
- 071's tests still pass: the bot's set squad clears, placements survive.

## Bot minimum
n/a: nothing the bot can do changes.

## Primer
None: set-up isn't taught. Lessons and Your first match must not write to the kept squads.

## Must not change
Every preset and brain plays and replays identically (screen only). Clear, Mirror, Pick and Reset on both Lineup screens.

## Checks before opening the pull request
- Every check in `README.md` for a screen-only build.

## The Editor's hands-on check
1. Start a 9v9 on Open, go Home, New game, choose Heavy only, Next: Lineup. A ready Heavy squad, nothing red.
2. Change two units, go back, return. Your changes are still there.
3. Switch to Open. Your Open squad is back.

## Report back
Nothing beyond the standard items.

---

## Report
*Filled in by Claude Code.*

- **What's in:** Items 1 to 8 as written.
- **Anything beyond the brief, and why:** (1) The squad is saved after every change, not on leaving, because a phone can close the app without warning; what is saved is always what leaving at that moment would keep. (2) A default you never touched isn't kept until you start with it, so the note stays honest. In a hot-seat game, North tapping Next no longer keeps North's untouched squad if the match is then never started. (3) Three older checks put a forbidden squad in storage and expected the Lineup screen to open on it; they now put it on the screen directly, since the screen no longer does that. The greyed button and its reasons are still tested.
- **Checks run and results (paste regression hashes):** Screen-only build, so no replay run: the game files are identical to the base (`release_files.js --keyed-same`), and `test_game_files.js` passes. `test_squadmemory.js` (new) 74/74; 34 of the 74 fail on 071's board. `test_gamestart.js` 77/77, `test_quickfeatures.js` 119/119, `test_rematch.js` 49/49. The full quick list runs in the pull request's own checks, which must be green before it is marked Ready for review.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none. A lesson, and a match started as Your first match starts one, write nothing to the kept squads (tested).
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):** n/a
- **Known gaps:** none found.
- **Flags closed / opened:** closed F071-1; none opened.
- **Pull request:** #230, branch `claude/jolly-meitner-cwe8hk`.
