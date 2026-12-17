# Brief 056 — Screens keep their place; your turn opens on your front unit

| | |
|---|---|
| Game version | **ZZ** (screen behaviour fixes; no rule, no brain, no new screen). `releases/056.json`: `"rules": null, "brain": null, "ui": null` |
| Chat name | FF Build 056 Screen Position |
| Lane | UI |
| Rule set | none. No preset, no engine change |
| Date | 17 Dec 2026 (chat FF Main v4.04.01) |
| Goal | (1) A screen that redraws after a tap keeps its scroll position (today the Lineup and New game screens jump back to the top on every tap). (2) At the start of each of a human side's turns, the field slides so that side's furthest-forward unit sits in the middle of the view, at the zoom the player chose |
| Branch | Any branch your session may push to, started from `brief/056-screen-position` |
| Flags | none to close; open new ones in `flags/056.md` |
| Waits on | none |
| Order | Can start now. Touches `board/app/` (likely `core.js`, `lineup.js`, `newgame.js`, `primer.js`, `matches.js`, `zoom.js`, `taps.js`) and nothing outside it. Shares `board/app/` with 053 (#162) if it is still open: one sync if 053 merges first |

## Context
The Editor's most-repeated annoyance (Dev Handover, Roadmap, Open questions, UI asks (5), 12 Dec: "the screen jumping whenever he selects a unit", "very annoying"; 17 Dec: "most painful outside of the game"). Two separate causes, found in this chat and checked in the code on `main` (v4.04.01, before 050's merge):

1. **Menu screens jump to the top.** Every screen redraws itself from scratch on a tap: `renderLineup()` sets `$("view-lineup").innerHTML` to a new `<div class="scroll">…`, so the scrolling element is replaced and its scroll position is lost. Reproduced headless at 393 × 665, 13v13, Lineup: scrolled to 241 px (the bottom), one tap on −, scroll 0. The same pattern (`innerHTML = \`<div class="scroll"…`) is in `newgame.js` (Home, New game, Game settings, Preferences) and `primer.js` (Learn to play), so those can jump too. `renderLineupCard()` already keeps its own body's scroll the right way (`keepScroll`): the fix generalises that.
2. **Your turn can open with none of your units in view.** Against the bot nothing moves the field when your turn starts: it stays where the bot's last action left it (`botturn.js`, `revealHex` after each bot action). In hot seat, `hotSeatSnap()` (`zoom.js`) moves to the mover's own flag end, which shows the back of the field once units have advanced.

Redrawing from scratch stays: it is what keeps every screen drawn from the state and never out of date (Pitfalls, first row). This brief only stops the redraw from moving the view.

The turn-start rule is the Editor's choice (17 Dec): the furthest-forward unit in the middle of the screen, zoom never changed. Claude recommended it over "the furthest-back unit" (usually the flag holder on its flag, which is today's hot-seat problem) and over "fit all units" (changes the zoom).

## Scope
**In:** scroll position on every non-play screen across redraws; focus on the tapped control across redraws; where the field sits at the start of a human side's turn, against the bot and in hot seat.
**Out:** the rules, the bot, `engine.js` and every game file; zoom; deployment's framing (`deployFit`, the deploying side's half); the play-start view when the bot moves first (Brief 012 decision D stays for that case); lessons (the primer frames its own field, `frameLesson`); watch links and replays; the reveals while a player acts (selecting a unit, previews, `revealAbove` for sheets) and while the bot acts (`revealAction`, `revealHex`); the "new version, tap to reload" notice (not agreed yet: a separate yes from the Editor; if he says yes before this build starts, this brief is amended).

## What to build

### 1. Screens keep their scroll position
1. A screen that is already showing and redraws (any tap, input or change that calls its render function) keeps its scroll position exactly: the same `scrollTop` (and `scrollLeft`) on its `.scroll` element after the redraw as before. Clamp only if the new content is shorter.
2. Scroll is set only when a screen is **entered** (`show()`), as today: the top, or New game's remembered spot (Brief 030).
3. Build it once, in `core.js`, as one helper every screen's render goes through (for example: read the old `.scroll` position, set the new HTML, restore it), so a screen added later gets it by using the helper. Use it in every render function that replaces a view's `.scroll` element: Home, New game, Game settings, Preferences, Lineup, Learn to play, the chapter screen, the opponent screen, the match view, Unit data and Rules (where they redraw), and any other found on the way (list them in the Report).
4. **Focus:** after a redraw, focus goes back to the control that had it, when an equivalent control exists in the new content (same `data-act` and the same `data-card`, `data-seg`/`data-val` or `id`). So a keyboard or screen-reader user stays on the + they pressed. If none matches, focus as today.
5. A check (in `board/tests/`, browser): at 393 × 665, for Lineup (13v13), New game and one more screen with a tap that redraws: scroll to the bottom, tap a control that redraws, assert the scroll position is unchanged. It must fail on `main` (Lineup gives 0 today).

### 2. Your turn opens on your furthest-forward unit
1. **When:** once at the start of each turn of a **human** side in the play phase: against the bot, as soon as the bot's turn has finished playing out (after its last action's animation or Skip); in hot seat, when the cover is dismissed (where `hotSeatSnap()` runs today, which this replaces; the `App.ui.snapped` once-per-turn marker stays). Also on the first turn of play when a human moves first, and when a saved match is reopened on a human's turn. Not in deployment, not in a lesson (`App.lesson`), not in a bot-against-bot match, not when watching.
2. **Which unit:** the moving side's living unit furthest forward: the one whose hex is nearest the **enemy's end of the field** along the field's length (its row toward the enemy flag, from the field's own coordinates, so it is the same in every rotation view). Ties: the one with fewer hexes to the enemy flag (`dist`); then the lower unit id, so it is deterministic.
3. **Where:** that unit's hex in the middle of the visible field, vertically, and horizontally when the field is wider than the view; clamped at the field's edges (a unit near an edge sits as near the middle as the scroll allows). On a phone the visible field is the field area between the scoreboard and the unit bar, as `revealHex` measures it.
4. **Zoom is never changed.** The slide uses the zoom the player has at that moment.
5. **Motion:** a smooth scroll; instant under reduced motion. If the slide would move the view by less than one hex's height and width, don't move (no jitter turn after turn). If the player touches or scrolls the field during the slide, the player's scroll wins and the slide stops.
6. It does not move again during that turn: every later move of the view in that turn comes from the player's own taps and scrolls, or the existing reveals.
7. The edge chips ("2 North units below") are unchanged and still point to units out of view.
8. Hot seat keeps its rotation views and `turnAnim` exactly as today; only the scroll target after the cover changes (from the mover's flag end to its furthest-forward unit).
9. Play start: when the bot moves first, the opening view stays as Brief 012 decision D built it (own half at 9v9 and 13v13, the centre at 5v5 and 7v7); when a human moves first, section 2, item 1 gives the first view instead. If the two fight (one view, then a slide), raise an `ASK`.
10. A check (browser): a seeded 9v9 game against the bot with a human unit moved far forward and the view scrolled away: at the start of the human's next turn the furthest-forward unit's hex is within a few pixels of the view's centre (or clamped at an edge), and the zoom is unchanged. One hot-seat case: after the cover, the same. One lesson: the view does not move at the turn change.

## Rules it touches
None. No game file changes, so every rule set plays and replays exactly as before.

## Bot minimum
n/a: nothing the bot can do changes.

## Primer
None: no rule, unit or action changes, and lessons keep their own framing (section 2, item 1 skips lessons).

## Must not change
- Every preset plays and replays identically; replay hashes equal `main`'s (screen-only build: no release run).
- Zoom, deployment framing, rotation views, the hot-seat cover, the bot's per-action reveals, the reveals when the player selects a unit or opens a sheet, Brief 012 decision D when the bot moves first.
- The approved look of every screen (`sims/screens/compare.js`, Brief 045: the screenshots of every approved screen state are pixel-identical, since nothing drawn changes; only scroll positions and focus do).

## Checks before opening the pull request
- Every check in `README.md` passes.
- `regress_engine.js` hashes for all rule sets match the previous board.
- The two new browser checks (sections 1.5 and 2.10) fail on `main` and pass on the branch.
- `sims/screens/compare.js` against `main`: 0 pixels differ in its scripted states.

## The Editor's hands-on check
1. New game → 13v13 → Lineup: scroll to the bottom, tap + and − a few times. The screen stays put.
2. New game: scroll down, change a setting near the bottom. The screen stays put.
3. Play a 9v9 or 13v13 against the computer for a few turns, pushing one unit well ahead. At each of your turns the field slides once so your front unit sits in the middle; your zoom stays as you set it.
4. Optional: a hot-seat game: after each cover, the same.

## Report back
- Every screen given the scroll helper, and any left without it (with the reason).
- The turn-start rule's hook points (bot turn end, cover dismissed, play start, reopened match).
- Anything that fought the rule (a reveal firing in the same frame, decision D at play start) and what was done.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):**
- **Settings review (brain builds only):** n/a
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
