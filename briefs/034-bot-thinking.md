# Brief 034 — The bot's turn: "scheming" in the unit bar, a turn line, and thinking off the screen's thread (Approved UI v9)

| | |
|---|---|
| Game version | **YY** (a real change to the screen), ZZ = 00. Size only; the number is counted at merge. `releases/034.json`: `"bump": "YY"`, `"rules": null`, `"brain": null`, `"ui": 9`. |
| Lane | UI |
| Rule set | none. No preset, no rule change, no engine change, no brain change. |
| Date | 1 Dec 2026 |
| Goal | While the computer opponent thinks, the game never looks frozen: the unit bar says "North is scheming" with moving dots before its first move, and a thin line on the unit bar's top edge shimmers while it thinks and fills as it plays its moves. To make anything move at all, the bot's thinking leaves the screen's thread. The bot picks exactly the same moves as before. |
| Branch | Any branch your session may push to, started from `brief/034-bot-thinking` |
| Flags | none to close. Open new ones in `flags/034.md`. |
| Waits on | none |
| Order | **Can start now**, beside 033 (work cap: `board/bot.js` only) and 031-2 (lab tooling). This brief should not need to touch `bot.js`; if it turns out it must (section 1), `sync` once after 033 merges. Must merge before 012 (in 012's `Waits on` row). |

## Context
The Editor, 1 Dec (design chats FF Roadmap v3.21.00 and FF UI v3.21.00): a typical bot turn of about 3 s is fine, but on the big Cavalry fields a turn can run much longer (brief 033 caps the worst case), and during a long think nothing on the screen moves, so the game looks frozen. Cause, read from the code: `botTick()` in `board/app.js` calls `Bot.chooseAction(st, B, rand)` directly on the screen's thread, so the browser cannot draw a single frame until it returns.

What exists today (v3.21.00, checked in `app.js`):
- The turn tag ("NORTH PLAYS") shows in every game type for the whole turn (`tagKey`, `renderTag`). **This brief leaves it untouched.**
- With no unit tapped, a bot's turn shows the bot's line in the unit bar (`renderUnitbarPhone`, and the desktop bar): the bot icon plus `ui.botReason`, or "Thinking…" before its first action of the turn.
- The default brain plans its whole turn at its first action and re-plans after every attack or flag pull (`chooseAction5` in `bot.js`); its reason ends "(plan: N steps left)", N counting the action it is returning.

Design: UI Brainstorm 2, **Bot thinking** page. Round 1 (the label under the turn tag) was dropped: only 13 px separate the tag from the menu button. **Round 2 (A1 to A6) was approved by the Editor on 1 Dec 2026, about 7:50 pm ET**, and is on the Approved UI canvas as page **v9**. Pictures in `briefs/img/034/` at 393 × 665, taken from one real 8-move bot turn on v3.21.00 (7v7, North the bot, turn 4): `01-scheming.png`, `02-quarter-thinking.png`, `03-half.png`, `04-full.png`, `05-gone.png`, `06-unit-tapped.png`. **This brief overrides the pictures where they differ.**

Rules that apply: Game Laws 1.13 (what is shown is the true state), 7.9 (symmetrical, elegant, clean). CLAUDE.md: old matches replay identically; everything shown is drawn from the engine's and the bot's real state.

## Scope
In: the bot's thinking moved off the screen's thread on the board; the unit bar's bot line before the first move; the turn line on the unit bar's top edge; the step count taken out of the reason shown on screen; desktop the same in its own layout.
Out: any change to which move the bot picks, to the rules, to a brain or its settings; the work cap (brief 033); the turn tag; a clock or timer of any kind (the Editor, 1 Dec: no clock on screen); a different word each turn (section 2: the list is built, the picking is not); a bespoke battle animation in place of the three dots (the Editor's idea for later, Ideas Log); deployment (the bot still deploys at once); the lab, `watch.js` and every simulator (they keep calling the bot directly).

## What to build

### 1. Thinking off the screen's thread
1. On the board, a bot's action is chosen in a **Web Worker** (a new file, for example `board/botworker.js`), not in `botTick()`'s own call. The screen stays live while it waits: animations run, the field scrolls, taps work.
2. **Same moves, exactly.** For every brain and every rule set, a match played on the board picks the same action at every step as it does today, and as the lab does. Things known to matter, from the code:
   - `bot.js` keeps the turn's plan in `WeakMap`s keyed by the match state object (`plan5`, `planMemory`, and `fmtCache9`). A worker that receives a fresh copy of the state for every action would lose the plan and re-plan each step: slower, and not guaranteed to choose the same steps. The worker must therefore keep **its own match state for the whole match** and apply every action to it exactly as the board does (the human's too), or reach the same result another way that the checks below prove.
   - `chooseAction` takes the board's `rand`, which draws from the **match's seeded dice** (`App.match.draws`). Brains with Sloppiness above 0, and `Bot.deploy`, use it. Whatever the worker draws must be the same values in the same order, and `App.match.draws` must end up where it would have today, so a reloaded match carries on identically.
   - Brain settings can be edited on the board (the Opponent screen); the worker must think with the brain the match actually uses (`brainOf(team)`).
3. **Prefer no change to the game files** (`engine.js`, `bot.js`, `brain.js`, `data.js`, `fields.js`, `watch.js`): they already load without a page (the simulators `require` them), so `importScripts` should work as they are. If one must change to load in a worker, make the smallest change, say so in the Report, and expect the release run that a game-file change triggers; the replay hashes must still be identical.
4. **A stale answer is thrown away.** The player can now act while the bot thinks: open the menu, start a new game, abandon, leave the match, reload. Every request carries a ticket (the match id plus the number of actions played); an answer is applied only if the match and its action count are still the ones it was asked about and it is still that bot's turn. Leaving a match stops or resets the worker. No move from an old match may ever land in a new one.
5. **The player cannot act for the bot's side or end its turn** while it thinks: every action button stays as it is today on a bot's turn (greyed), and Undo stays unavailable. Tapping units to look at them, scrolling, zoom, hex names, the match log and the menu all work.
6. **If a worker cannot start** (some browsers refuse one when `index.html` is opened straight from a folder), fall back to today's direct call, silently. The words and the line's fill still work; the shimmer and dots may not move. Never block the game on the worker. A worker that throws or dies mid-match falls back the same way for the rest of the match, with the error in the console.
7. The 700 ms pause between the bot's actions (`pauseMs`), the 420 ms after each action, the 40-action safety stop and the "Hit an error; ends its turn" guard all stay.
8. Computer vs Computer on the board (watch links, replays) uses the same path for both sides.

### 2. The unit bar's bot line (pictures 01 and 02)
1. Before the bot's first action of its turn, where the bar says "Thinking…" today, it says **"North is scheming"** followed by three moving dots: `<side's name> is <word>`, sentence case, same icon, type and colour as today's line (`.ub-empty`: 500 14 px, muted `#5f6762`; the bot icon 18 px). It shows from the moment the bot's turn starts, with no delay (the 1 s delay discussed for a label under the tag is dropped: "Thinking…" shows at once today, and a delay would leave the bar empty).
2. **The word comes from a list** that is one line to change: a named array (for example `BOT_THINKING_WORDS = ["scheming"]` in `ui.js`). Today it has one entry and the first is always used. Do not build a pick per turn. If a later brief adds one, the pick must not draw from the match's dice (`rand`).
3. **The dots:** three round dots, 4 px, 3 px apart, 7 px after the word, in the text's colour. One is lit at a time (opacity 1; the others 0.3), moving left to right, 0.4 s each, 1.2 s a round, for as long as the line shows. The dots never change the line's width.
4. After the bot's first action the bar shows that action's reason, as today, and keeps showing the last reason during later thinks (picture 02). "Thinking…" no longer appears anywhere.
5. **The step count leaves the reason on screen:** " (plan: N steps left)" is not shown in the unit bar or anywhere else on the board (the match log, if it shows reasons). Strip it where the reason is displayed; do not change the reason `bot.js` returns, and keep storing the full reason in `App.match.botMoves` as today, so saved matches and the lab are unchanged. Reasons saved in older matches are stripped the same way when shown.
6. With a unit tapped, the bar shows that unit as today (picture 06).

### 3. The turn line (pictures 01 to 06)
A line on the **top edge of the unit bar**, the full width of the bar, for the whole of a bot's turn.
1. **Look:** 3 px tall, sitting on the bar's top border (it covers the 1 px border; the bar's height stays 63 px on a phone and nothing below it moves). Track `#d3d8cf`. Fill from the left in the bot side's own colour from the skin (the dark team colour used for its tokens: North `#2f6b55`). Team colours stay a swappable layer: read them from `skin.js`, never write the hex in `app.js`.
2. **Fill = moves played out of the bot's current plan.** After the bot plays an action whose reason reported N steps left (N counts that action), with P actions played so far this turn including it: `fill = P / (P + N − 1)`. Picture 02: 2 played, the second reported 7, so 2 / 8 = 25%. Read N from the reason's "(plan: N steps left)" with one small tested function in `ui.js`; a reason without it (older brains, "Hit an error", "Safety stop") leaves the fill where it is. The turn starts at 0.
3. **Never backward.** `fill = max(fill so far this turn, the new value)`. If a re-plan adds moves the fill holds until play catches up; if it removes moves the fill jumps ahead. (The Editor, 1 Dec.)
4. The fill moves to each new value over 250 ms, ease-out.
5. **Shimmer = the bot is thinking.** A soft band in the side's light colour (`SK.tagColor(team)`: North `#8fd0b4`), 45% of the bar wide, fading to nothing at both ends, sweeps left to right across the **unfilled** part only, 1.3 s a pass, repeating. It runs:
   - from the start of the bot's turn until its first action lands (so with "North is scheming", picture 01);
   - during any later think, **once that think has run for 1 s** (picture 02), until its action lands. Keep the 1 s in one named number (for example `SHIMMER_AFTER_MS = 1000`), so quick re-plans don't flicker and the Editor can change it.
   It never runs while the bot is only pausing between actions or while an action animates.
6. **End of the turn:** when the fill reaches 100% (the last planned action, or the bot's `end` action if the fill was short of full: then it runs to 100% first) it holds **0.5 s**, then fades out over 150 ms (pictures 04 and 05). This adds no wait to the game: the turn passes when it would today, and if the hold is still running when the other side's turn starts, the line finishes its hold and fade over that turn's bar. A match that ends on the bot's action removes the line at once.
7. **It stays when a unit is tapped** (picture 06): the line belongs to the bar's edge, whatever the bar shows, including while a preview sheet replaces the unit bar only if the sheet's top edge can carry it without covering anything; otherwise it hides under a sheet and returns with the bar. Say in the Report which you built.
8. **Less motion:** when the device asks for reduced motion (`prefers-reduced-motion: reduce`), no shimmer and still dots (all three at opacity 0.6); the fill still steps, without the 250 ms slide.
9. No line on a human's turn, in deployment, on the cover screens of a hot-seat game, or after the match is over.
10. For screen readers the line is decoration (`aria-hidden="true"`); the bar's words already say whose turn it is and what the bot did.
11. **Desktop** (900 px and wider): the same line on the top edge of the unit bar in the side column, the same words and dots. Not drawn; keep desktop's own layout.

## Rules it touches
None. Interactions to test instead:
- A reloaded match in the middle of a bot's turn carries on and plays the same moves as one that was never reloaded.
- Undo after the bot's turn (the human's own turn) is unchanged.
- The turn animation and hot-seat snap (`ui.anim`) are unchanged; the bot does not act during them, as today.
- Rematch, New game, Abandon, Continue and Matches (brief 029's paths) each leave no worker answer behind.

## Bot minimum
n/a: nothing the bot can do changes. The proof asked for is the opposite one: that it does exactly what it did (Checks, below).

## Must not change
- Every existing preset plays and replays identically; the replay hashes equal `main`'s.
- The moves a bot picks: every brain, every rule set, every format, on the board and in the lab.
- `App.match.draws`, saved matches, watch links and the lab's game records.
- The turn tag, the scoreboard, the action panel, the 63 px unit bar and 116 px action panel on a phone (`test_phone.js`).
- The lab, `watch.js`' own loop and every simulator: they keep calling `Bot.chooseAction` directly.

## Checks before opening the pull request
- Every check in `README.md` passes. `regress_engine.js` hashes match `main`.
- **`board_check.js` passes with the worker in use** (it plays 10 lab games and the same 10 on the board in a headless browser; their moves must be identical). Make sure the browser run really goes through the worker and say how you know.
- A new browser test (`board/tests/test_botworker.js`, with its `// @test` line): (a) one match with a brain whose Sloppiness is above 0 plays identically through the worker and through the direct call, and `App.match.draws` ends equal; (b) a new game started while the bot is thinking receives no action from the old match; (c) with the worker made to fail at start, a bot match still plays to the end with the same moves; (d) during a think made artificially long (a test-only hook, nothing a player can reach), animation frames keep arriving: no gap over 100 ms.
- A unit test for the step-count reader and the fill rule in `ui.js`: the 8-move turn in the pictures gives 12.5, 25, … 100%; a re-plan that grows the plan holds the fill; one that shrinks it jumps ahead; a reason without a count changes nothing.
- A test that fails if the default brain's reason stops carrying "(plan: N steps left)", so the fill cannot silently go dead.
- `test_phone.js` still passes: the unit bar is 63 px in every play state with the line on it.
- No player-visible text says "Thinking…".

## The Editor's hands-on check
On his phone, on the pull request's play link, a 7v7 game against the bot:
1. On the bot's turn the bar says "North is scheming" (or South) with moving dots, and the line shimmers.
2. As the bot plays, the line fills in its colour, and the reasons no longer end "(plan: N steps left)".
3. After its last move the line is full for a moment, then gone, and it is his turn.
4. Tap one of his own units during the bot's turn: the bar shows the unit, the line stays.
5. During a bot turn, open the menu and start a new game: the new game starts clean, no stray bot move.
6. Does the pale track read well against the field, or should it be darker (he was asked on the canvas; change it here if he says so).

## Report back
Beyond the standard items: how the worker keeps the bot's plan and the dice in step (one paragraph, plain language); whether any game file changed and why; the longest gap between animation frames during a long think, before and after; which choice was made for the line under a preview sheet (section 3.7); screenshots at 393 × 665 of the six pictures' states from the build; and how long a typical and a worst 7v7 bot action takes to choose through the worker against the direct call (the worker must not make turns noticeably slower).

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
