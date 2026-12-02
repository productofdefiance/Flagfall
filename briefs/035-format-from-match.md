# Brief 035 — Format from the match: field, turn limit and Command follow the format chosen

| | |
|---|---|
| Game version | **ZZ** (a fix; no rule change). Size only: the number is counted at merge. Add `releases/035.json` (`"bump": "ZZ"`, `"rules": null`, `"brain": null`, `"ui": null`) and `changelog/035.md` |
| Lane | Rules (engine plumbing; also touches Bot and UI) |
| Rule set | none. No preset is added or changed |
| Date | 2 Dec 2026 (1 Dec, evening ET) |
| Goal | A match plays on the field, turn limit and deploy area of the format the player chose, however many UC each side fields. Every place that reads Command reads it through one function, so per-format Command (brief 012) needs no further plumbing. The squad fixer and Random count UC, so 2-UC cards can't leave a squad short by accident |
| Branch | Any branch your session may push to, started from `brief/035-format-from-match` |
| Flags | none to close. Open new ones in `flags/035.md` |
| Waits on | none |
| Order | **Can start now**, beside 033 and 034. It edits a few lines of `board/bot.js` (Command reads) and `board/app.js` (two Command displays): if 033 or 034 merges first and a conflict shows, `sync` once. **Must merge before 012 (Cavalry)** (the Editor, 1 Dec; added to 012's Waits on row) |

## Context
Found rechecking brief 012 against `main` (chat FF Cavalry v3.21.00, 1 Dec; the Project, `claude/runway/012-v4-runway.md`). The Editor said yes to this build on 1 Dec.

1. **The engine works out the format from North's UC total.** `matchSize(st)` (engine.js) adds up North's cards; `newMatch` passes it to `fieldFor`, and `turnLimit` and `deployRadiusFor` use it too. The board already passes the chosen format as `opts.format` (app.js `startMatch`, watch.js `setupMatch`), and the engine ignores it. Since brief 030 a squad may start short after a warning, so a short North squad plays on the wrong field. Probe on v3.10 (`main`, 1 Dec): North 7 / South 7 UC → 7v7 field, limit 35; **North 6 / South 7 → legacy field (139 hexes), limit 25**; North 4 / South 5 → legacy field. A short South squad is unaffected.
2. **`legalise()` can leave a squad short** (squad.js, the last foot-unit step): with no foot unit left it swaps the last unit for a 1-UC foot filler. If that unit is 2 UC (Cavalry, brief 012) the squad ends 1 UC short. Random's draw (`mixCounts`, watch.js) counts slots, not UC, and relies on `legalise()` to trim.
3. **Command has no single reader.** Nine places read `rs.game.command` or `rs.game.firstTurnCommand` directly: engine.js `enemyPreview` and the turn start; bot.js five places (search `g.command`); app.js the top bar's Command pips and the start cover ("with N Command on turn 1"). Brief 012 adds Command per format (9v9 12 and 7, 13v13 16 and 10); with these readers left alone the bot would plan with 10 at 13v13 while the turn has 16.

## Scope
In: the match's size taken from the chosen format; one Command reader; per-format turn-limit keys for 9v9 and 13v13 read when a rule set has them; `legalise()` and Random by UC; tests.
Out: any rule set, preset or number change (012 adds `command9`, `command13`, `turnLimit9`, `turnLimit13` and the rest); Cavalry; any screen change beyond the two Command displays reading the new function; the 5v5 Command number (under test in move-order tuning).

## What to build

### 1. The match's size comes from the format chosen
- `newMatch` takes the format's size from `opts.size` when present, and stores it on the match (`st.size`). The board (app.js) and watch links (watch.js) set `opts.size` from the format they already pass (`FORMATS[…].size`).
- `matchSize(st)` returns `st.size` when it is set, else today's sum of North's UC. `fieldFor`, `deployRadiusFor` and `turnLimit` (which today repeats the sum itself) all go through `matchSize`.
- **Old records replay exactly.** A saved match, watch link or lab record without `opts.size` keeps today's behaviour, so it replays identically, even one played short on the wrong field. Only matches started after this build get the fix. The lab and every simulator pass no `opts.size` unless a study asks for it, so their games are unchanged.
- An `opts.size` the rule set has no field for (an older rule set without `fields`, or a size with no field) plays exactly as today: legacy field, the rule set's own turn limit.

### 2. One Command reader
- `E.commandFor(st, team)`: the Command a side gets for its turn, first turn included. It reads `firstTurnCommand<size>` / `command<size>` when the rule set has those keys and the match's size matches (keys for 5 and 7 too, so a later preset can set any format), else `firstTurnCommand` / `command`, exactly as today. No preset has the per-format keys yet, so every game plays as before.
- Every one of the nine readers goes through it: the turn start, `enemyPreview`, the five bot reads, the top bar's pips, the start cover. Keep the bot's existing logic; only where the number comes from changes. Add a check that fails if `board/` reads `.command` or `.firstTurnCommand` from a rule set anywhere else (the settings editor's labels excepted).
- `turnLimitFor(rs, size)` reads `turnLimit9` and `turnLimit13` the same way when present.

### 3. Squads by UC
- `legalise()`: when it must add a foot unit, the squad's UC total after the swap is never lower than before it, where the cards allow (take out units worth at least the filler's UC, then refill with the filler). Prove it on a test card list with a 2-UC mounted card (brief 030 did the same for its squad check): every squad rule × 9 and 13 × short, full, over-cap, no-foot and forbidden-unit picks.
- Random (`mixCounts` "random"): draws until the cap is filled in UC, skipping a card that would go over. **When every card is 1 UC, the draw must be exactly today's** (same cards, same order, same seed): prove it on every preset at 5 and 7 for 200 seeds.

## Rules it touches
None. Each of these becomes a test:
- v3.10, North 6 / South 7 with `opts.size: 7` → 7v7 field, limit 35, deploy radius of 7v7; the same without `opts.size` → legacy field, limit 25 (old records unchanged).
- North 4 / South 5 with `opts.size: 5` → 5v5 field, deploy radius 2.
- `commandFor` gives today's numbers on every preset, both sides, turn 1 and later; with a test rule set carrying `command9: 12` / `firstTurnCommand9: 7` at size 9 it gives 12 and 7; at size 7 it ignores them.
- `turnLimitFor` with a test rule set carrying `turnLimit13: 50` at 13 gives 50; without the key, today's value.
- The `legalise()` and Random tests in section 3.

## Bot minimum
Nothing the bot does changes. The proof is that it plays identically: replay hashes for every preset and brain equal `main`'s (`regress_engine.js … all` and `brainhash.js`), and a short-squad game started with `opts.size` finishes with no illegal action on 5v5 and 7v7 (100 seeded games each, North one UC short).

## Must not change
- Every existing preset plays and replays identically (paste the hashes).
- Saved matches, watch links and lab records replay identically, including any recorded short.
- The lab's game records and `App.match.draws`.
- Random's draws when every card is 1 UC.

## Checks before opening the pull request
- Every check in `README.md` passes.
- `regress_engine.js` hashes for every preset match `main` (with `all`).
- The new tests above are in `checks` with their `// @test` line, plus the single-reader check (section 2).
- This build changes `engine.js`, so it gets a release run; its outcomes must equal `main`'s game for game.

## The Editor's hands-on check
On the pull request's play link: New game, 7v7, against the bot; on the Lineup screen take one unit out and play short (two taps). The field must be the 7v7 field (9 columns, flags at E3 and E17, rows down to 19), and the top bar must show 35 turns. Then a normal 5v5: everything as before.

## Report back
- How old records are told apart from new ones, in one line.
- The nine Command readers, each with its file and function.
- The Random proof (seeds and presets compared) and the `legalise()` table.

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
