# Brief 012-2 — Cavalry follow-ups: the link guard, Breakaway's back door, the ride screens

| | |
|---|---|
| Game version | **ZZ** (fixes, no rule change). Size only: the number is counted at merge. A follow-up to merged brief 012: add `releases/012-2.json` (`{ "brief": "012-2", "bump": "ZZ", "rules": null, "brain": null, "ui": null }`) and `changelog/012-2.md`; title `012-2 Rules · Cavalry follow-ups (ZZ)` |
| Lane | Rules (also UI and Lab) |
| Rule set | none (no new preset; v3.11 plays every game it plays today) |
| Date | 6 Dec 2026 (chat FF Cavalry v3.25.00), from the two red team reports on pull request #111 (Project, `claude/redteam/2026-12-06_0535-ET_012-pr111/` and `…_0542-ET_012-pr111/`) and the Editor's rulings, locked 6 Dec (Game Laws change log, "6 Dec 2026") |
| Goal | Close the gaps the red teams found in brief 012 that change no game: a watch-link guard, an engine refusal no player can reach today, tracking fields in shared links, and the ride screens' wrinkles |
| Branch | Any branch your session may push to, started from `brief/012-2-cavalry-follow-ups` |
| Flags | None to close. Open new ones in `flags/012-2.md` |
| Waits on | 012 |
| Order | Starts once 012 (pull request #111) merges. Bring main in first. Can run beside 041 (Arc Hit on an empty centre): both touch `engine.js` and `app.js`, so whichever merges second syncs once. **Not in this build:** "a ride never uses a hex twice" (Game Laws 6.17, locked 6 Dec) changes games, so it goes behind a switch in 041's new rule set, not here |

## Context
Both red teams on #111 found no illegal state and no changed replay. They found a link field that can break the page, one Breakaway the engine accepts though the Laws forbid it (no board, bot or record can produce it), links refused because sharing apps add tracking fields, and five places where the ride screens offer or order things differently from the engine. None changes how any game plays. Where this brief and the Laws disagree, the Laws win: say so in the Report. A case neither covers is an `ASK`.

**Added 11 Dec, from the Editor's hands-on check of #111 (item 7 below):** when the fort blocks a parry (a holder attacks a braced Heavy Melee from its own flag), the attack animation still floats a parry icon reading "NaN", and the match log line likely shows "−NaN". Cause: the engine notes `parry { by, fort: true }` with no amount; `fx.js` (beat 2, `if (ev.parry)`) and the match log in `app.js` (`if (e.parry)`) read `ev.parry.amount` without checking. Fix: show no parry float and no parry line when `parry.fort` is set (no amount). Display only: replay hashes must stay identical. Test: a fort-blocked parry produces no parry float and no match log parry entry.

## Scope
In: the seven items below. Out: any change to how a game plays on any preset; the hex-twice rule (041); bot tuning (the Cavalry tuning round after 041); balance.

## What to build

### 1. The watch-link guard (red team M1, F9)
`watch.js` `rulesFor` walks any dotted path a link's `set=` and `off=` name. `set=__proto__.toString:1` passes `problem()` and changes every object on the page.
- Refuse any path segment `__proto__`, `prototype` or `constructor`.
- Walk and set **own keys only** (`Object.prototype.hasOwnProperty.call`), for the path and the last key, for both `set` and `off`.
- Refuse a non-number for a number (`set=game.attackCost:abc`).
- Refuse a switch that makes no sense for the format if the board can't play it (`off=cavalry` with mounted cards in the lineup): refuse with a reason, don't guess.
- Tests: each link above is refused with its reason; every link on `main`'s result files still opens (the red team counted 273,900).

### 2. Breakaway's back door (red team M2, F7; Game Laws 6.17 and 1.16, locked 6 Dec)
The engine accepts a Breakaway whose rider Pursuit removes before the strike (log: `… REMOVED (short of F13); no strike`); it refuses the same Charge. In `doRide`, refuse it when `plan.removed`, with the same reason Charge gives. The board and the bot already skip it, so no game changes: replay hashes for every preset, v3.11 included, stay identical. Test: the red team's position (Light Cavalry on 1 HP at F10 beside a braced enemy Light Cavalry at F9, Breakaway at a unit at F14, no taps) is refused.

### 3. Tracking fields in shared links (red team L2, F8)
Since brief 012 a link with a field the board doesn't know is refused, so a link shared through an app that adds `fbclid`, `gclid` or `utm_*` reads "a field this board doesn't know". Ignore those (a short list in `watch.js`, `utm_` as a prefix); still refuse every other unknown field. Test: a v3.11 link with `&fbclid=x&utm_source=y` opens and plays the same game as without.

### 4. The ride screens (red team F2 to F6, L3; decision I: built to be adjusted)
The engine is right each time; make the screen agree with it.
- **Tap order (F2):** Laws 6.17, "the player taps in order". Tap enemy, an empty hex beyond it, then a second enemy: the screen today puts the waypoint in front of the first enemy and refuses. Keep taps in the order tapped (the engine already accepts them so).
- **Undo (F3, L3):** "Undo steps back one tap". After two enemy taps, one Undo makes the first enemy the strike again (not greyed as ridden over).
- **After a spear stop (F4):** a rider stopped by a spear (6.15) is offered only what the engine allows: attack that spearman (a Light Cavalry's Breakaway at it included), brace, warm up. No attack on another unit, no pull.
- **Unit codes in pills (F5):** ride refusals reach the screen through the board's naming step: full names, no codes ("Heavy Ranged is out of reach…"), as since brief 026.
- **The rider's own hex (F6):** a rider starting in an enemy zone or beside a live spear never lists its own hex as a move, so it isn't shaded and "No movement available this turn" shows when true.
- **Also:** the Breakaway button shows the cost of the ride chosen, not a flat "−1 Stamina", once a ride is picked (before that, the warm-up's own cost).
- Keep the shading before the first tap as built (red team L4: it keeps the strike's cost back; the Editor judges it in play).
- Tests in `test_phone.js` for each.

### 5. A Cavalry game in the board check (red team F10)
`sims/lab/board_check.js` plays only v3.4 at 5v5 and 7v7. Add one v3.11 9v9 game with the default lineups (about 10 s), played on the real board through the worker against the simulator.

### 6. Paperwork (red team L7, F11)
- `markWhereStands` does nothing on its own (its rule lives under `cavalry`): say so beside it in `data.js` (don't remove it; retiring a switch is the Editor's call).
- A turn field `t=` on watch links if it is small (brief 012 asked for it if needed); otherwise say why not in the Report.

### 7. The fort's parry shows "NaN" (the Editor's hands-on check of #111, 11 Dec)
See Context. `fx.js` and the match log skip a parry with `fort` set. Test in `test_fx.js` (no parry float, no NaN) and `test_phone.js` (no match log parry entry).

## Rules it touches
- 6.17 and 1.16: the doomed Breakaway refused (item 2).
- 6.15: what a stopped rider may do (item 4, screen only).
- 6.17: taps in order, Undo one tap (item 4, screen only).
- Replay: every link from `main` opens; tracking fields ignored, other unknown fields refused.

## Bot minimum
None: no rule or action changes. Brain 11's games are unchanged (replay hashes).

## Must not change
- Every preset, v3.11 included, plays and replays identically (paste the hashes; `brainhash.js` too).
- Saved matches and every link the project has recorded open as before.

## Checks before opening the pull request
- Every check in `README.md`; `regress_engine.js` and `brainhash.js` identical to main.
- `engine.js` and `watch.js` change, so the release run plays: it must play the same games as main's v3.11 release run (a `same games as` line, or say why not).
- The new tests above.

## The Editor's hands-on check
On the pull request's play link, a 9v9 with a Light Cavalry:
1. Tap an enemy, an empty hex beyond it, then a second enemy: accepted, the route in that order.
2. Tap two enemies, Undo once: the first is the strike again.
3. Stop a rider on a spear with another enemy beside it: only the spearman is offered.
4. Read a refusal pill: full unit names.
5. Open a watch link from wherever you'd share one (a messaging app): it plays.

## Report back
- Each item, with its tests; the hashes; the release run's `same games as` line.
- Any `ASK`.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
