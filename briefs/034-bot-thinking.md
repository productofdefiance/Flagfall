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
*Filled in by Claude Code.* Branch `claude/sleepy-hopper-vghz1f`, started from `brief/034-bot-thinking` with `main` merged in.

- **What's in:**
  - **Thinking off the screen's thread.** `board/botworker.js` (new) loads `fields.js`, `engine.js` and `bot.js` unchanged with `importScripts` and calls the same `Bot.chooseAction`. `botTick()` in `app.js` keeps its 700 ms pause, the 40-action safety stop and the "Hit an error" guard; after the pause it asks the worker instead of calling the bot, and plays the answer when it arrives. Computer vs Computer (watch links) uses the same path for both sides.
  - **How the plan and the dice stay in step (plain language).** The worker keeps its own copy of the match for as long as the board's match stays the same object. Each question carries every action played so far; the worker plays the new ones on its copy with the die the board rolled, so its copy is always the board's position, and the bot's turn plan (kept in memory against that copy) carries from one action to the next exactly as it did on the board. When the board's match becomes a new object (new game, reload, Undo, rematch), the board sends a fresh copy and the plan starts again, as it did before. For the dice, the board sends the match seed and its dice count; the worker draws seed#count, seed#count+1, … and says how many it used; the board moves its count on by exactly that many when it plays the answer, so `App.match.draws` ends where it always did and a reloaded match carries on identically. The brain sent is the one the match uses (`brainOf(team)`), kept as one object per side while its settings don't change.
  - **Tickets.** An answer is played only if the match id, the match state object, the action count, the dice count and the side to move are all unchanged. Starting a new game, Abandon, Rematch, Matches or Continue to a different match stops the worker; an answer that arrives while you are on another screen of the same match is kept and played when you come back. A stopped worker's last message or error counts for nothing (this was a real bug found by the test: a cancelled worker's error was blaming the next match).
  - **Locked while it thinks.** End turn, Undo, every action and Surrender are refused on a bot's turn even if tapped; looking at units, scrolling, zoom, hex names, the log and the menu work.
  - **Fallback.** If a worker can't start or dies, the bot thinks on the screen's thread for the rest of that match, with the error in the console.
  - **Unit bar:** "North is scheming" (the side's name in the match) plus three 4 px dots, one lit at a time, 0.4 s each; word list `BOT_THINKING_WORDS = ["scheming"]` in `ui.js`. After the first move: the last reason this turn, without " (plan: N steps left)". Both the words and the reason are read from the match record (`botMoves`), so a reload shows them correctly too. "Thinking…" is gone.
  - **Turn line:** 3 px on the unit bar's top edge (phone and desktop), track `#d3d8cf`, fill in the side's colour from the skin, 250 ms ease-out slide, never backward (`UI.turnFill`, read from the reasons), shimmer in `SK.tagColor` from the turn's start until the first move and in later thinks after `SHIMMER_AFTER_MS = 1000` (over the whole line when it is full), and it ends only when the bot's turn ends: full, a 0.5 s hold, a 150 ms fade (F034-2, the Editor, 1 Dec; it never fades while the bot is still playing), gone at once when the match ends, still dots and no shimmer under reduced motion, `aria-hidden`.
  - **Under a preview sheet (3.7):** the line **hides under a sheet and returns with the bar** (phone). The sheet's top edge has a drag handle and rounded corners, so the line could not sit on it without covering something. On desktop the unit bar never hides, so the line stays.
- **Anything beyond the brief, and why:**
  - A stall fixed (also in the code before this build): if the match changed during the bot's 700 ms pause (for example a new game where the bot moves first), the bot never started. It now looks again.
  - `#unitbar` now names its grid column (1 on phone). Without it the line pushed the unit bar into a new column on the phone.
  - `sims/lab/board_check.js` serves the board over a local web server, as GitHub Pages does, because Chromium refuses a worker for a page opened from a folder (that path silently falls back). It now fails a game that didn't go through the worker.
  - **The lab's release decision (the Editor, 2 Dec):** `board/botworker.js` added to the lab's list of screen files (`SCREEN` in `sims/lab/release_files.js`), with a test in `tools/test_tools.js`. Before, the lab treated the new file as unknown and replayed games on both boards to decide whether a release run was due; that ran past the plan job's 10-minute limit, so GitHub showed the lab as "cancelled" on every push. Now the decision reads "screen files only" in under a tenth of a second. The new test crashes without the fix (it tries the replay) and passes with it. The lab never loads the worker, so it can't change which games the lab plays; the next point is the proof.
  - **The board check runs on every pull request and goes through the worker (the Editor's condition, 2 Dec).** `board_check.js` is in the one test list (`// @test job=board quick=10`), and the `checks` workflow runs `run-tests.js --level quick --job board` on every pull request that touches more than docs, and on every push to `main` (a docs-only pull request skips the game tests). Since this build it serves the board over a local web server, as GitHub Pages does, and **fails any game that didn't go through the worker** (worker answers must be above 0 and direct-call answers exactly 0). From this PR's own GitHub run (`tests (board)`, commit `aa12f39`):

```
same  QCLP-R7SG-ZPLN blitz5 standard v brain5: board 207c206b:73 KO | worker 71, direct 0
same  6QW8-CQVJ-VMTF blitz5 brain5 v standard: board 726a4a5e:85 KO | worker 83, direct 0
same  LDQ9-U45Y-7MKX blitz5 brain5 v brain5: board 10c65b50:130 turn limit | worker 128, direct 0
same  QJFS-PSAK-RWRJ blitz5 standard v standard: board 9a574720:104 turn limit | worker 102, direct 0
same  L8EN-JLRZ-3WG5 std7 brain5 v brain5: board 3e34f652:131 KO | worker 129, direct 0
same  T7CS-HX9R-Z7YJ blitz5 brain5 v standard: board 449499ed:109 turn limit | worker 107, direct 0
same  F845-7HA4-A77C blitz5 standard v brain5: board 015862bf:76 KO | worker 74, direct 0
same  UA7M-VWJN-7DTV blitz5 brain5 v standard: board 2eea7cbb:80 KO | worker 78, direct 0
same  SUED-GUU2-5L56 blitz5 brain5 v brain5: board 9a765da9:149 turn limit, draw | worker 147, direct 0
same  NAEL-JXF9-BX6N std7 standard v standard: board a7b6dcc1:114 KO | worker 112, direct 0
10 games, 0 different
```
    Every one of the 1,031 bot actions in those games came from the worker; none from the fallback. The fallback has its own test (`test_botworker.js` (c): the browser refusing the worker, and a worker dying mid-match), so it's proven too, separately.
  - `releases/034.json` has `"ui": "v9"`: the release checker refuses a number there (the brief wrote `9`).
- **Checks run and results:**
  - No game file changed (`engine.js`, `bot.js`, `brain.js`, `data.js`, `fields.js`, `watch.js`, `rng.js`, lab `play.js`/`order.js`/`plan.js`): no release run due.
  - `board_check.js`: **10 games, 0 different, every one through the worker** (each line prints the worker's answer count and "direct 0"; e.g. `NAEL-JXF9-BX6N std7: worker 112, direct 0`). That's how I know the worker was used.
  - `test_botworker.js` (new, browser): 31/31. (a) Easy (Sloppiness 4) v Brain 5: same moves and same dice count (`draws`) through the worker, through the direct call and in the lab; (b) a new game started mid-think gets no old move, and End turn/Undo do nothing during the think; (c) worker refused at start, and worker dying after 6 answers: same moves to the end; (d) longest gap between frames during a 1.7 s think: **16.8 ms**; (e) reload mid-turn plays the same through worker and direct call; (g) F034-2: the line full mid-turn, then a re-plan after the last planned attack adds steps: no frame where it hid or faded while the bot was still playing, then gone about 0.9 s after the turn passed. (g) fails on the earlier behaviour (29 frames fading mid-turn) and passes now. Total 36/36.
  - `test_botline.js` (new): 26/26: the 8-move turn gives 12.5 … 100%, picture 02 gives 25%, growth holds, shrink jumps, no count changes nothing, and the default brain (Brain 8) reports the step count on every action (fails if it stops).
  - `test_phone.js` passes: unit bar 63 px in every play state with the line on it.
  - Regression hashes (`regress_engine.js <board> 2 all`, session run): **all 182 lines identical to `main`**: every preset (match3, v1 to v3.10, the newest included) and every brain. Full list:

<details><summary>182 hashes</summary>

```
match3 standard      9e3823bacc87624c {"turn limit, more pull damage":3,"TKO":1}
match3 easy          e5d74944b50de5e5 {"turn limit, more pull damage":2,"KO":2}
match3 kitA          2f0824553337f543 {"KO":2,"turn limit, more pull damage":2}
match3 kitA2         0ee5aa3c1b06fa6e {"KO":2,"turn limit, fewer beings lost":1,"TKO":1}
match3 kitC          8fcd16702426aed7 {"KO":3,"TKO":1}
match3 kitB          8fdc408fd2b365a7 {"turn limit, fewer beings lost":1,"TKO":2,"KO":1}
match3 batchC        8fdc408fd2b365a7 {"turn limit, fewer beings lost":1,"TKO":2,"KO":1}
match3 kitD          328da73d09a05369 {"turn limit, fewer beings lost":1,"TKO":3}
match3 brain5        8d04251dfed748de {"KO":3,"turn limit, more pull damage":1}
match3 brain6        8d04251dfed748de {"KO":3,"turn limit, more pull damage":1}
match3 brain7        767f4463c87355d2 {"KO":2,"TKO":1,"turn limit, draw":1}
match3 brain8        06db418e4761e319 {"TKO":2,"KO":1,"turn limit, fewer beings lost":1}
match3 brain9        06db418e4761e319 {"TKO":2,"KO":1,"turn limit, fewer beings lost":1}
v1 standard          a61b8a999bfce149 {"turn limit, more pull damage":2,"TKO":2}
v1 easy              e017ef4eeed57090 {"turn limit, more pull damage":2,"turn limit, fewer beings lost":1,"turn limit, draw":1}
v1 kitA              01c130691675558a {"turn limit, draw":1,"TKO":1,"KO":2}
v1 kitA2             254faf3f00e19d09 {"turn limit, fewer beings lost":1,"KO":2,"turn limit, more pull damage":1}
v1 kitC              6387ad27baac2106 {"turn limit, more pull damage":2,"turn limit, draw":2}
v1 kitB              d86beb0227aca07f {"turn limit, draw":1,"KO":1,"turn limit, fewer beings lost":1,"TKO":1}
v1 batchC            d86beb0227aca07f {"turn limit, draw":1,"KO":1,"turn limit, fewer beings lost":1,"TKO":1}
v1 kitD              3145150e9cdd505d {"turn limit, draw":1,"TKO":2,"turn limit, fewer beings lost":1}
v1 brain5            6f1b73d2ca73d363 {"KO":1,"TKO":1,"turn limit, more pull damage":1,"turn limit, fewer beings lost":1}
v1 brain6            6f1b73d2ca73d363 {"KO":1,"TKO":1,"turn limit, more pull damage":1,"turn limit, fewer beings lost":1}
v1 brain7            34d90755dabdde3a {"KO":2,"turn limit, fewer beings lost":1,"turn limit, more pull damage":1}
v1 brain8            160d96f8ebfa076a {"turn limit, more pull damage":1,"TKO":1,"KO":2}
v1 brain9            160d96f8ebfa076a {"turn limit, more pull damage":1,"TKO":1,"KO":2}
v2 standard          dfc6f605c786a1ef {"turn limit, more pull damage":2,"KO":1,"TKO":1}
v2 easy              d916fe61bb7ae714 {"turn limit, more pull damage":2,"TKO":2}
v2 kitA              c056c0b62d38bb56 {"TKO":2,"turn limit, draw":1,"turn limit, fewer beings lost":1}
v2 kitA2             ace221f995340345 {"KO":3,"TKO":1}
v2 kitC              14373cbc8b64a49f {"KO":1,"TKO":1,"turn limit, more pull damage":1,"turn limit, fewer beings lost":1}
v2 kitB              62cb8db770689457 {"KO":2,"TKO":1,"turn limit, more pull damage":1}
v2 batchC            62cb8db770689457 {"KO":2,"TKO":1,"turn limit, more pull damage":1}
v2 kitD              bf38bcf45f07b09c {"KO":1,"TKO":3}
v2 brain5            3f633aad1b3a8174 {"KO":3,"TKO":1}
v2 brain6            3f633aad1b3a8174 {"KO":3,"TKO":1}
v2 brain7            7e5985e95e36e5f5 {"KO":3,"turn limit, draw":1}
v2 brain8            d49f4e9baa835eae {"turn limit, more pull damage":1,"KO":2,"turn limit, fewer beings lost":1}
v2 brain9            5e7cc325a85bbb8a {"turn limit, more pull damage":1,"KO":2,"TKO":1}
v3 standard          7ad4314b71bc28a4 {"turn limit, fewer beings lost":2,"KO":1,"turn limit, draw":1}
v3 easy              2bc36efa8c829618 {"KO":3,"TKO":1}
v3 kitA              914dd3250a1fbcf0 {"turn limit, fewer beings lost":2,"turn limit, more pull damage":1,"turn limit, draw":1}
v3 kitA2             bc14e8e5ad3a839d {"KO":3,"turn limit, fewer beings lost":1}
v3 kitC              05f33b19629b361a {"turn limit, draw":1,"turn limit, more pull damage":2,"turn limit, fewer beings lost":1}
v3 kitB              8d66981ae7d2d8ac {"turn limit, draw":3,"KO":1}
v3 batchC            8d66981ae7d2d8ac {"turn limit, draw":3,"KO":1}
v3 kitD              dabe6e44d89e6bec {"turn limit, draw":1,"turn limit, more pull damage":2,"KO":1}
v3 brain5            7a1162a7d975ca34 {"turn limit, fewer beings lost":2,"turn limit, more pull damage":1,"KO":1}
v3 brain6            7b601031ca169614 {"turn limit, fewer beings lost":2,"turn limit, more pull damage":1,"KO":1}
v3 brain7            02f06ab9569b2d82 {"KO":3,"turn limit, fewer beings lost":1}
v3 brain8            1602fb40e54c4b74 {"turn limit, more pull damage":1,"KO":3}
v3 brain9            a15a31ae433b31a3 {"TKO":1,"KO":3}
v3.1 standard        9e7700b9ba877a36 {"turn limit, draw":1,"turn limit, fewer beings lost":2,"KO":1}
v3.1 easy            721e979054eec77b {"turn limit, more pull damage":2,"turn limit, draw":1,"KO":1}
v3.1 kitA            1df2ee7c9b950c0e {"turn limit, fewer beings lost":4}
v3.1 kitA2           ba4bdc7f1b3fa010 {"turn limit, more pull damage":3,"turn limit, draw":1}
v3.1 kitC            6e9d150fafc1f94e {"turn limit, more pull damage":1,"turn limit, fewer beings lost":2,"turn limit, draw":1}
v3.1 kitB            18554d7c7a33f924 {"turn limit, draw":2,"KO":1,"turn limit, more pull damage":1}
v3.1 batchC          18554d7c7a33f924 {"turn limit, draw":2,"KO":1,"turn limit, more pull damage":1}
v3.1 kitD            d17c28926a371eea {"turn limit, draw":2,"turn limit, more pull damage":1,"TKO":1}
v3.1 brain5          f2e6b03e127c2194 {"turn limit, fewer beings lost":1,"TKO":1,"KO":2}
v3.1 brain6          f2e6b03e127c2194 {"turn limit, fewer beings lost":1,"TKO":1,"KO":2}
v3.1 brain7          5ed6d28ba1be7428 {"KO":3,"TKO":1}
v3.1 brain8          62dd4f33adb72b03 {"KO":3,"TKO":1}
v3.1 brain9          62dd4f33adb72b03 {"KO":3,"TKO":1}
v3.2 standard        20a1316975dfb1a3 {"turn limit, fewer beings lost":2,"KO":2}
v3.2 easy            243c95d67ee089fc {"turn limit, more pull damage":3,"KO":1}
v3.2 kitA            b5b5dd9c87a12d45 {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1}
v3.2 kitA2           9065d92619dae890 {"turn limit, more pull damage":3,"KO":1}
v3.2 kitC            9c5550c12bac4928 {"turn limit, more pull damage":2,"turn limit, draw":1,"KO":1}
v3.2 kitB            ace5709173952db1 {"turn limit, draw":2,"KO":1,"turn limit, fewer beings lost":1}
v3.2 batchC          ace5709173952db1 {"turn limit, draw":2,"KO":1,"turn limit, fewer beings lost":1}
v3.2 kitD            b5d411d06bd208d9 {"turn limit, draw":2,"KO":1,"turn limit, more pull damage":1}
v3.2 brain5          850a72ea70e5e511 {"turn limit, fewer beings lost":2,"KO":2}
v3.2 brain6          850a72ea70e5e511 {"turn limit, fewer beings lost":2,"KO":2}
v3.2 brain7          ecd2616e53e64b97 {"KO":2,"TKO":2}
v3.2 brain8          d8abc7479c33c859 {"KO":4}
v3.2 brain9          d8abc7479c33c859 {"KO":4}
v3.3 standard        fcc78a544111a6fb {"turn limit, fewer beings lost":3,"KO":1}
v3.3 easy            25210cf5d93535ea {"KO":1,"turn limit, more pull damage":3}
v3.3 kitA            126e11002eb0ec53 {"turn limit, fewer beings lost":3,"turn limit, draw":1}
v3.3 kitA2           ed530e07cfa44034 {"turn limit, more pull damage":2,"turn limit, draw":1,"KO":1}
v3.3 kitC            45232bdbbac93033 {"turn limit, draw":1,"turn limit, fewer beings lost":2,"KO":1}
v3.3 kitB            6b65fff1bfe24797 {"turn limit, draw":2,"KO":1,"turn limit, more pull damage":1}
v3.3 batchC          6b65fff1bfe24797 {"turn limit, draw":2,"KO":1,"turn limit, more pull damage":1}
v3.3 kitD            ea89cb784de90475 {"turn limit, draw":2,"TKO":1,"KO":1}
v3.3 brain5          39da06ddc31fd2ef {"turn limit, more pull damage":1,"TKO":2,"KO":1}
v3.3 brain6          39da06ddc31fd2ef {"turn limit, more pull damage":1,"TKO":2,"KO":1}
v3.3 brain7          046390824771f296 {"turn limit, fewer beings lost":1,"KO":2,"TKO":1}
v3.3 brain8          918ed5bf0e5033bd {"turn limit, fewer beings lost":2,"KO":2}
v3.3 brain9          1d1e60ec431c87b1 {"turn limit, draw":1,"KO":2,"turn limit, more pull damage":1}
v3.4 standard        a8f8270aceb1eb9e {"turn limit, fewer beings lost":2,"turn limit, more pull damage":1,"KO":1}
v3.4 easy            4d9a73c80a3cb225 {"turn limit, more pull damage":3,"KO":1}
v3.4 kitA            f65eba492e49eaaa {"turn limit, draw":1,"turn limit, fewer beings lost":1,"turn limit, more pull damage":2}
v3.4 kitA2           31439db204aa5ac0 {"KO":2,"turn limit, fewer beings lost":1,"turn limit, more pull damage":1}
v3.4 kitC            de370a3a914caa7f {"turn limit, draw":1,"turn limit, more pull damage":3}
v3.4 kitB            88c03eedc951d875 {"turn limit, draw":2,"KO":2}
v3.4 batchC          88c03eedc951d875 {"turn limit, draw":2,"KO":2}
v3.4 kitD            73631bc545ab6f1a {"turn limit, draw":2,"KO":2}
v3.4 brain5          a8bc0b017ad55a10 {"turn limit, fewer beings lost":2,"TKO":1,"KO":1}
v3.4 brain6          a8bc0b017ad55a10 {"turn limit, fewer beings lost":2,"TKO":1,"KO":1}
v3.4 brain7          d7d8656b0a96c97a {"turn limit, fewer beings lost":2,"KO":2}
v3.4 brain8          42f1d356ab46fae3 {"KO":3,"turn limit, fewer beings lost":1}
v3.4 brain9          7f9883885f1a49a9 {"KO":3,"turn limit, fewer beings lost":1}
v3.5 standard        3b4d8fef6069ff6e {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1}
v3.5 easy            c4fd685946d0479a {"KO":3,"turn limit, more pull damage":1}
v3.5 kitA            87958ee26c312c45 {"turn limit, draw":1,"turn limit, fewer beings lost":2,"KO":1}
v3.5 kitA2           d706bac749f2c41b {"KO":3,"turn limit, draw":1}
v3.5 kitC            abfaa0c96e1fc84e {"turn limit, more pull damage":2,"KO":2}
v3.5 kitB            5aee7f383d6fae0f {"turn limit, draw":3,"KO":1}
v3.5 batchC          5aee7f383d6fae0f {"turn limit, draw":3,"KO":1}
v3.5 kitD            f19fee3f46e8a186 {"turn limit, draw":2,"KO":1,"turn limit, more pull damage":1}
v3.5 brain5          e36005ac8e28c39b {"turn limit, fewer beings lost":1,"TKO":1,"turn limit, draw":1,"KO":1}
v3.5 brain6          39d6c1623675a289 {"turn limit, fewer beings lost":2,"TKO":1,"KO":1}
v3.5 brain7          a0eb8e37baefa628 {"TKO":1,"KO":3}
v3.5 brain8          f658d289388a376b {"turn limit, more pull damage":3,"TKO":1}
v3.5 brain9          a1dbbef9f283ae20 {"TKO":3,"turn limit, more pull damage":1}
v3.6 standard        7cef7428821f4b6f {"turn limit, fewer beings lost":2,"turn limit, more pull damage":2}
v3.6 easy            a74f8f276aff5ed2 {"turn limit, more pull damage":3,"KO":1}
v3.6 kitA            490e28b917f2543e {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1}
v3.6 kitA2           c482f0be6d450aad {"KO":3,"turn limit, more pull damage":1}
v3.6 kitC            aa79d4eeb2586595 {"turn limit, more pull damage":1,"turn limit, fewer beings lost":2,"turn limit, draw":1}
v3.6 kitB            983474198c6369ef {"turn limit, more pull damage":1,"KO":3}
v3.6 batchC          983474198c6369ef {"turn limit, more pull damage":1,"KO":3}
v3.6 kitD            59bef5b405201ef0 {"KO":3,"turn limit, more pull damage":1}
v3.6 brain5          da8bf6315ff5ebca {"turn limit, fewer beings lost":1,"KO":2,"turn limit, draw":1}
v3.6 brain6          30809624beccfebb {"turn limit, fewer beings lost":1,"KO":2,"turn limit, more pull damage":1}
v3.6 brain7          a05555438780c486 {"turn limit, fewer beings lost":2,"turn limit, more pull damage":1,"KO":1}
v3.6 brain8          062e4586ac2b284e {"TKO":1,"KO":3}
v3.6 brain9          062e4586ac2b284e {"TKO":1,"KO":3}
v3.7 standard        293cc61e9cd9e9eb {"turn limit, fewer beings lost":3,"KO":1}
v3.7 easy            07cf196e66a09477 {"turn limit, more pull damage":3,"KO":1}
v3.7 kitA            7a6edea427b27a23 {"KO":1,"turn limit, fewer beings lost":3}
v3.7 kitA2           7d9c422129de5bd0 {"KO":2,"turn limit, fewer beings lost":1,"turn limit, more pull damage":1}
v3.7 kitC            8cf41a10d6b73b02 {"turn limit, more pull damage":1,"KO":1,"turn limit, fewer beings lost":2}
v3.7 kitB            56a72c4dfc3674cf {"turn limit, more pull damage":2,"KO":1,"turn limit, fewer beings lost":1}
v3.7 batchC          56a72c4dfc3674cf {"turn limit, more pull damage":2,"KO":1,"turn limit, fewer beings lost":1}
v3.7 kitD            14b985890bb8f54d {"KO":4}
v3.7 brain5          160781c5b3a6b068 {"KO":4}
v3.7 brain6          160781c5b3a6b068 {"KO":4}
v3.7 brain7          f7c47619471a3b89 {"KO":4}
v3.7 brain8          967233fb915da51a {"turn limit, more pull damage":1,"KO":2,"TKO":1}
v3.7 brain9          de15c87d5a7ddcf3 {"turn limit, more pull damage":1,"KO":2,"TKO":1}
v3.8 standard        d28fa9b9c05b1338 {"turn limit, fewer beings lost":1,"turn limit, more pull damage":3}
v3.8 easy            bdc596ffd85f50a9 {"KO":3,"turn limit, more pull damage":1}
v3.8 kitA            050bca2b3dc85080 {"turn limit, fewer beings lost":3,"turn limit, more pull damage":1}
v3.8 kitA2           a310c081d24103de {"KO":1,"turn limit, fewer beings lost":3}
v3.8 kitC            4b9910185f5520d8 {"turn limit, fewer beings lost":2,"KO":1,"turn limit, draw":1}
v3.8 kitB            724ded0ea8a8a1e3 {"KO":4}
v3.8 batchC          724ded0ea8a8a1e3 {"KO":4}
v3.8 kitD            cc877638e5a5b905 {"KO":1,"turn limit, more pull damage":2,"TKO":1}
v3.8 brain5          8f51cc9185148518 {"turn limit, more pull damage":2,"turn limit, fewer beings lost":1,"TKO":1}
v3.8 brain6          8f51cc9185148518 {"turn limit, more pull damage":2,"turn limit, fewer beings lost":1,"TKO":1}
v3.8 brain7          34b8222fd45c0bfb {"KO":3,"TKO":1}
v3.8 brain8          92ac15a2cb562570 {"KO":4}
v3.8 brain9          92ac15a2cb562570 {"KO":4}
v3.9 standard        8532f632ee81487d {"turn limit, more pull damage":2,"turn limit, fewer beings lost":2}
v3.9 easy            f633c5d91751e94e {"turn limit, more pull damage":2,"KO":2}
v3.9 kitA            c03796203eef4e2d {"turn limit, fewer beings lost":4}
v3.9 kitA2           cba6d74dbe54d054 {"turn limit, more pull damage":1,"turn limit, fewer beings lost":2,"KO":1}
v3.9 kitC            a3172505860875ac {"turn limit, fewer beings lost":2,"KO":1,"turn limit, more pull damage":1}
v3.9 kitB            c984be2882409f14 {"KO":4}
v3.9 batchC          c984be2882409f14 {"KO":4}
v3.9 kitD            07d7031480c6d37a {"KO":3,"turn limit, more pull damage":1}
v3.9 brain5          9ffd27f1174f842b {"turn limit, fewer beings lost":1,"TKO":1,"KO":1,"turn limit, more pull damage":1}
v3.9 brain6          9ffd27f1174f842b {"turn limit, fewer beings lost":1,"TKO":1,"KO":1,"turn limit, more pull damage":1}
v3.9 brain7          f52be94828dbcd7f {"KO":3,"TKO":1}
v3.9 brain8          d6362d330225307d {"turn limit, fewer beings lost":1,"KO":3}
v3.9 brain9          bfd79cf651b6ac84 {"turn limit, more pull damage":1,"KO":3}
v3.10 standard       25f542055300212f {"turn limit, fewer beings lost":4}
v3.10 easy           f82af9817e8194d7 {"turn limit, more pull damage":3,"KO":1}
v3.10 kitA           404a41c47c92a735 {"turn limit, draw":1,"turn limit, more pull damage":2,"turn limit, fewer beings lost":1}
v3.10 kitA2          0d695fdd2c77f6ae {"KO":3,"turn limit, more pull damage":1}
v3.10 kitC           e1d80722f36c55eb {"turn limit, more pull damage":1,"KO":1,"turn limit, fewer beings lost":2}
v3.10 kitB           4ee9e77ef9a6127b {"KO":3,"turn limit, draw":1}
v3.10 batchC         4ee9e77ef9a6127b {"KO":3,"turn limit, draw":1}
v3.10 kitD           bbdab25eb7f22051 {"KO":2,"turn limit, draw":1,"TKO":1}
v3.10 brain5         19299557bfa787de {"turn limit, fewer beings lost":1,"KO":2,"turn limit, more pull damage":1}
v3.10 brain6         19299557bfa787de {"turn limit, fewer beings lost":1,"KO":2,"turn limit, more pull damage":1}
v3.10 brain7         9e3075c251cd66f2 {"KO":3,"TKO":1}
v3.10 brain8         c4ccd0da0720fbe4 {"KO":3,"turn limit, fewer beings lost":1}
v3.10 brain9         058e04fa87ce895c {"KO":3,"turn limit, draw":1}
```
</details>

- **Frame gaps and think times (7v7, Brain 8 v Brain 8, two games, session run):** longest frame gap during a think: direct call 567 ms and 750 ms (the screen froze for the whole think); worker: 17 ms. The worker runs still show one gap of 130–376 ms, likely page start-up and the bot's deployment, which stays on the screen's thread as the brief says (likely, not isolated). Time to choose one action: median 4 ms through the worker vs 0–1 ms direct (the cost of passing the match); p90 77–113 ms vs 146–170 ms; worst 381–477 ms vs 568–760 ms; a whole game's thinking 3.4–3.5 s vs 4.9–5.1 s. The worker is not slower in practice.
- **Screenshots:** `briefs/img/034/build/01-scheming.png` to `06-unit-tapped.png` (393 × 665, 7v7, North Brain 8, turn 5, a 7-step plan), plus `desktop-*.png` at 1280 × 800. The turn is slowed with the test-only long-think setting so each state can be caught; picture 02 is 2 of 7 (29%) rather than the canvas's 2 of 8.
- **Baseline table:** n/a (no rule change).
- **Bot minimum:** n/a (nothing the bot can do changed); the proof that it picks the same moves is above.
- **Settings review:** n/a (no brain build).
- **Known gaps:** a match reloaded in the middle of a bot's turn re-plans, as it does today, so its remaining moves that turn can differ from a never-reloaded match (21% of mid-turn steps in a 7v7 sample). Saved replays are unaffected. Accepted by the Editor, 1 Dec (F034-1), no follow-up brief. The bot's deployment still runs on the screen's thread (out of scope). Dots restart when the bar redraws (a tap during "scheming").
- **Skipped:** slow simulations (no rule or bot change).
- **Flags closed / opened:** opened and closed in `flags/034.md` on the Editor's rulings, 1 Dec: F034-1 (reload re-plans: known gap), F034-2 (line stays full until the end of the bot's turn: built), F034-3 (Computer vs Computer: the previous side's line finishes first: kept as built).
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/87
