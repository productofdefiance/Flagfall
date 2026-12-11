# Brief 012-3 — Rides trace their route

| | |
|---|---|
| Game version | **ZZ** (screen fix, no rule change). Size only: the number is counted at merge. A follow-up to merged brief 012: `releases/012-3.json` (`{ "brief": "012-3", "bump": "ZZ", "rules": null, "brain": null, "ui": null }`) and `changelog/012-3.md`; title `012-3 UI · Rides trace their route (ZZ)` |
| Chat name | FF Build 012-3 Ride Trace |
| Lane | UI |
| Rule set | none (every rule set plays and replays as today) |
| Date | 11 Dec 2026, written by Code from the Editor's request in the Code chat (no design-chat brief) |
| Goal | When a Charge or Breakaway fires, the attack animation shows the ride: the rider moves along its route with a line tracing it, hits each unit it rides over as it reaches it, then strikes |
| Branch | Any branch your session may push to, started from `main` after #118 merged |
| Flags | None to close. New ones in `flags/012-3.md` |
| Waits on | 012 |
| Order | Can start now. Touches only `board/fx.js` (the attack animation) and its test |

## Context
The Editor, 11 Dec: "When you are previewing the special attack, it shows your route, but when you hit attack, it straight away just attacks the last target. What should actually happen is that it should trace the route and hit the targets in order. The line should trace the route." Asked whether Charge should do the same, the Editor chose both rides. Asked where it should go, the Editor chose a new follow-up (this one) after #118 merged.

Today the animation (Brief 039, `fx.js`) draws every special as one line from where the rider stood to its target, hits everyone at once, and leaves the rider on its start hex until the beats end, when it jumps to the engine's end hex. The engine already records the whole ride (`ev.ride.path`, `ev.ride.overHits`, the set spears and Pursuits on the way), so this is display only.

## Scope
In: the attack animation of Charge (Heavy Cavalry) and Breakaway (Light Cavalry) when the rider moves at least one hex. Out: the preview before firing (unchanged), the match log (already lists the route), a Charge from where the rider stands (plays as before), plain moves.

## What to build
1. The rider slides along every hex of its route in order, as the engine walked it, at the ride speed (700 ms of Slow time for a ride of up to three hexes, a hex at least 120 ms), with the speed marks behind it.
2. A gold line (white edge) grows behind the rider along the route as it rides, hex by hex, and stays until the strike lands, then clears in 0.3 s (it would otherwise sit on the HP numbers of the units along the route).
3. Each unit ridden over (Breakaway) takes its hit, number and HP change, as the rider reaches its hex, not with the strike.
4. A set spear or Pursuit that hits the rider on the way floats where it happened, when it happened.
5. The strike (the lance) starts from where the ride ended, once the ride has ended; the target's hit lands after it; then the reactions (parry, taking the hex, a set spear, a Pursuit on taking the hex) as today.
6. After the beats, the field is the engine's state (no change to the rule that everything shown is drawn from the engine).

## Rules it touches
Display only. Each item has a test in `board/tests/test_fx.js` (the beats as numbers) and the board checks run the overlay in a browser (`test_fxboard.js`, `test_phone.js`, `test_spflow.js`).

## Bot minimum
n/a: nothing the bot can do changes.

## Must not change
Every rule set plays and replays identically. Only `board/fx.js` and its test change, no game file, so the replay hashes equal `main`'s by construction (the checks' screen-only guard confirms it).

## Checks before opening the pull request
- `test_fx.js`, `test_fxboard.js`, `test_phone.js`, `test_spflow.js` pass; `run-tests.js --check` passes.
- The new tests fail on the old `fx.js`.

## The Editor's hands-on check
Start a 9v9 or 13v13 game with Cavalry. Fire a Breakaway that rides over an enemy, and a Charge of two or three hexes. Watch: the rider moves along the route with the gold line behind it, the unit ridden over is hit as the rider passes, then the strike.

---

## Report
*Filled in by Claude Code.*

- **What's in:** items 1 to 6. A Breakaway now plays as: ride (line grows, rider slides, each unit ridden over hit on arrival), strike from the end hex, reactions. A Charge the same, without units ridden over. A Charge from where it stands plays as before.
- **Anything beyond the brief, and why:** item 2's "clears once the strike lands" came from looking at the animation in a headless browser: a route line that stayed to the end covered the HP number of the unit ridden over (a vertical ride runs straight through it), so the new HP wasn't readable until the end.
- **Checks run and results:** `test_fx.js` 132/132 (15 new checks, 117 on main: route, slide order, ridden-over hit timing, the line growing and clearing, strike after the ride, mid-ride HP, Charge 3-hex ride and the hex taken after a knockout, standing Charge unchanged); the old `fx.js` fails them (the test stops at the first ride check). `test_fxboard.js` 40/40, `test_phone.js` 90/90, `test_spflow.js` 61/61, `run-tests.js --check` all 62 test files declared. **Skipped**, because no game file changed (`engine.js`, `bot.js`, `brain.js`, `data.js`, `fields.js`, `watch.js` untouched): `regress_engine.js`, the brain hashes and the slow quick suite. The checks' screen-only guard compares the replay hashes on GitHub.
- **Baseline table:** n/a (no rule change).
- **Bot minimum:** n/a.
- **Known gaps:** at Fast speed the ride takes 0.08 × its Slow time like every beat, so it is a blur; that is the speed setting doing its job. Plain moves (a rider walking, Pursuit on a walk) still have no animation, as before this build.
- **Flags closed / opened:** none.
- **Pull request:** [#121](https://github.com/productofdefiance/Flagfall/pull/121), branch `claude/compassionate-volta-mmk8cl`.
