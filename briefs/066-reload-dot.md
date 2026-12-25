# Brief 066 — Reload dot

| | |
|---|---|
| Game version | ZZ (a screen fix: the board shows a wrong range) |
| Chat name | FF Build 066 Reload Dot |
| Lane | UI |
| Rule set | none |
| Date | 25 Dec 2026 |
| Goal | See at a glance which Heavy Ranged can't attack, and never see a range it can't use. |
| Branch | Any branch your session may push to, started from `brief/066-reload-dot` |
| Flags | none |
| Waits on | none |
| Order | can start now, beside 055, 064-2 and 065. 055 changes one line each in `bars.js` and `sheets.js`, away from these; sync only if GitHub shows a conflict |

## Context
A unit with Reload can't attack on the turn after one in which it attacked. Tap an enemy Heavy Ranged that has just attacked and the board still draws its range and puts sight marks on the units it "can hit", though it can't attack next turn. The Editor (25 Dec 2026): "One very important thing that needs to exist." The player's own reloading Heavy Ranged, tapped, also draws a range it can't use.

Cause: `E.enemyPreview` ignores Reload, and `renderBoard` draws the player's own range without asking. `E.status(st, u).reloading` is already right. **Fix it on the screen side; `engine.js` does not change.**

Look approved by the Editor 25 Dec 2026 (Approved UI v16; `releases/066.json` names it). Pictures: `briefs/img/066/`, made-up positions. This text overrides them.

## Scope
In: the dot on the field, the two wrong ranges, the unit bar's words, the key row. Out: rules, bot, the unit's colour (the Editor: never change it to show a state), any reload icon (rejected), the action panel.

## What to build
1. **The dot.** In play, a unit whose `E.status(st, u).reloading` is true carries the Attack button's red dot (`--attack`) with a white edge, at the token's top right (45°). No dot = Reload isn't stopping it. Both sides, no tap needed. In field units, so it scales with the hex:

   | Token shows | Dot radius | White edge | Centre, from the token's centre |
   |---|---|---|---|
   | icon and HP | 5.5 | 1.6 | `tr - 0.5` |
   | icon only (`iconsOnly`) | 8 | 3 | `tr` |

   Drawn above every token, ring and sight mark; it fades with its token (`done`); it takes no taps.
2. **When it shows** is exactly `status().reloading`: on the side to move, a unit that attacked last turn; on the other side, one that attacked on its last turn. So a unit that has just attacked gets no dot until its side's turn ends. Don't add a second condition.
3. **An enemy tapped** previews that enemy's *next* turn, so there the test is `E.card(st, enemy).reload && enemy.attackedThis`, not `status().reloading`. The two agree on the player's turn, but not if he taps during the bot's turn: a Heavy Ranged reloading *now* can attack next turn, and one that has just fired can't. When it can't: keep the move hexes; draw no range, no special range, no sight marks, and none of their key rows.
4. **The unit bar** (phone and desktop) in that case says **Can't attack next turn** where it says "Next turn" now. It must not clip or cover the name or (i) at 360 and 393 px with "Heavy Ranged 4".
5. **The player's own reloading unit, tapped:** no range outline on its reload turn. Its move hexes stay, and a previewed move keeps the "no attack after" badge it has now.
6. **The action panel does not change.** The Attack button's dot stays for the player's own reloading unit only. With an enemy tapped the panel is still the player's own controls, so no dot there (the Editor asked; settled).
7. **The key** gets a row per dotted unit, named **Reloading**, placed right after Enemy moves. Swatch: the plain grey token with the red dot at its top right. Lines:
   - side to move: `Heavy Ranged 1 attacked last turn: no attack this turn.`
   - other side, with its side's name because both sides can have a Heavy Ranged 1: `North's Heavy Ranged 1 just attacked: no attack next turn.`

A working sketch is `ui-mockups/reload-badge/r2.diff` on branch `ui/mockup-generators`. It holds rejected variants behind `window.RBV`: take the numbers, not the code.

## Rules it touches
No rule changes. Test each on a rule set with specials:
- a flag pull counts as an attack for Reload (`pullCountsForReload`), so a unit that pulled gets the dot;
- a fired special counts as an attack; warming up doesn't;
- on its reload turn a unit may still move, brace and warm up: the dot stays, clear of those rings;
- a unit without Reload never gets a dot.

## Bot minimum
n/a: nothing the bot can do changes.

## Primer
none: Reload isn't taught in the lessons built so far. When a lesson teaches it (chapter 3, Pierce and Reload), it should point at the dot.

## Must not change
Every preset plays and replays identically; replay hashes equal main's. No file in the game key changes, so there is no release run.

## Checks before opening the pull request
- Every check in `README.md` that a screen-only build runs.
- A new browser test (`board/tests/test_reloaddot.js`, with its `// @test` line) that fails on main's board and passes on yours: the dot on and off by the rule above, on both sides, at both zooms; tapping a reloading and a ready enemy; the bot's-turn case in item 3, both ways; the player's own; the panel with an enemy tapped; the bar's words and fit; the key rows.
- Screenshots at 393 × 665 of the four pictured states, both zooms at 5v5 and 13v13.

## The Editor's hands-on check
In a game with Heavy Ranged on both sides: let one attack you, then tap it. Red dot, moves shown, no range. End your turn and look again next turn: the dot is gone if it didn't attack. Zoom out: the dots still show.

## Report back
The dot's size in pixels at the whole-field zoom in each format, with one line on whether it still reads at 13v13.

---

## Report
*Filled in by Claude Code.*

- **What's in:** Items 1 to 7, as written. Screenshots at 393 × 665 in `briefs/img/066/build/` (1 to 4 the pictured states, 5 both zooms at 5v5 and 13v13, 6 the desktop), made by `sims/shots_066.js`; positions are made up.
- **Dot size at the whole-field zoom** (393 × 665; the red alone / with its white edge, in CSS pixels):

  | Format | Dot | Token |
  |---|---|---|
  | 5v5 | 5.8 / 8.5 | 16.6 |
  | 7v7 | 5.2 / 7.6 | 14.9 |
  | 9v9 | 4.3 / 6.2 | 12.2 |
  | 13v13 | 3.9 / 5.7 | 11.2 |

  At 13v13 it still reads, but only just: clear on North's green tokens, weaker on South's red ones, where the white edge does most of the work.
- **Anything beyond the brief, and why:** (1) The dot rides and fades with its token while an action plays; drawn above everything, it would otherwise wait at the end hex while the unit walks there. (2) On desktop the bar's words sit on two short lines ("Can't attack / next turn"): on one line they pushed "Heavy Ranged 4" onto two. The phone keeps one line.
- **Checks run and results (paste regression hashes):** `test_reloaddot.js` 44/44 here; 28 of its 44 fail on main's board. `test_ui.js` 128/128. Every other board browser test passes: bankevade_ui, botworker, fxboard, gamestart, hexsize, hotseat, keepscroll, phone, primerboard, quickfeatures, rematch, scoreboard, spflow, turnview, weave_ui; also `board_check.js 10` (11 games, 0 different), the version, route, fx, tripwire, primer, tools and workflow tests. Replay: the board's game files (`engine.js`, `bot.js`, `brain.js`, `data.js`, `fields.js`, `watch.js`, `tests/rng.js`) are byte-identical to main's. A session run of `regress_engine.js <board> 1` on both boards, stopped early: all 42 lines both printed are identical, e.g. `v1 b85352ff37212a41 {"turn limit, more pull damage":1,"TKO":1}`, `v3.14 13v13 brain13 6a728bed2b2395bf {"KO":3}`. GitHub's checks compare the full set. Skipped here: the other rules tests and the brains, slow and invariants jobs, since no rule or bot file changed; GitHub's checks run them.
- **Baseline table (rule changes only):** n/a
- **Bot minimum (met / not met, with numbers):** n/a
- **Primer (lessons added or changed, or none):** none
- **Settings review (brain builds only):** n/a
- **Known gaps:** the 13v13 whole-field dot on South's tokens, above.
- **Flags closed / opened:** none.
- **Pull request:** #210, branch `claude/determined-darwin-my3af8`.
