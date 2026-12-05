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
  - **Size from the format.** `newMatch` stores `opts.size` as `st.size`; `matchSize` returns it, else North's UC sum. Field, deploy area and turn limit all go through `matchSize` (`turnLimit` no longer repeats the sum). The board's new game and rematch (`app.js` `startMatch`, `rematchOf`) and watch links (`watch.js` `setupMatch`) pass `opts.size` from the format. A rematch of a record with no format gets no size.
  - **Old vs new records, in one line:** a match record with `opts.size` is from this build on; one without it (every saved match, watch link and lab record made before) sizes itself from North's lineup, exactly as before.
  - **One Command reader**, `E.commandFor(st, team, which)`: the side's Command for its turn (turn-1 Command for the first player on turn 1); `which` = `"full"` or `"first"` reads one of the two outright. It reads `command<size>` / `firstTurnCommand<size>` when the rule set has the key (any size), else `command` / `firstTurnCommand`. The nine readers:
    1. engine.js `startTurn` (the turn start)
    2. engine.js `enemyPreview` ("full")
    3. bot.js `risk5Detail` ("full")
    4. bot.js `steps7` ("full")
    5. bot.js `turnsTo7` ("full")
    6. bot.js `attack9` ("full")
    7. bot.js `flagPotential` ("full")
    8. app.js the top bar's Command pips (auto, and "full" for the pip count)
    9. app.js the start cover, "with N Command on turn 1" ("first")
  - `turnLimitFor` reads `turnLimit9` / `turnLimit13` when a rule set has them (no switch needed; no preset has them).
  - **Squads by UC.** `Squad.legalise`: when it must add a foot unit, it takes out units from the end worth at least the filler's UC, puts the filler in, then refills with it. Random (`mixCounts` "random") draws until the cap is filled in UC, skipping a card that would go over.
  - New check `board/tests/test_format_size.js` (job rules; quick 4, release 100 short-squad games per format), including the single-reader check: it fails if any file in `board/` other than `data.js` reads `.command` / `.firstTurnCommand` (or `["command…"]`) except through `commandFor`. The settings editor's label strings are not reads, so they pass.
- **Anything beyond the brief, and why:**
  - **F035-1, at the Editor's request (1 Dec):** the Heavy and Light mixes (`mixCounts` fill) and the balanced lineup (`balancedCounts`, also Mixed and Open's fallback) count UC the same way, skipping a card that would go over the cap. With every card 1 UC they are `main`'s exactly: every preset plus match3 × 5 and 7 × heavy, light, mixed, balanced, 224 of 224 identical (`mixCounts` and `balancedCounts` each). On a test list with Heavy Anti-Cavalry, Light Melee and Light Ranged at 2 UC, every mix fills 9 and 13 exactly. `main`'s code went over there: heavy/light/mixed came to 12/15/12 UC at 9v9 and 17/22/16 at 13v13.
  - The rematch passes `opts.size` too (it starts a new match, so it should get the fix).
- **Checks run and results (paste regression hashes):**
  - Replay hashes, `regress_engine.js <board before> 3` (session run): every preset match3 to v3.9 the same as the board before this build: match3 37397ef2bd3ed86b · v1 7b25bca651c0cb31 · v2 ddbe5fc437ff4e9d · v3 26371927b53d4413 · v3.1 c71e4cd12fc984b0 · v3.2 f62a061d2c147d83 · v3.3 e6151bf463d6c9f8 · v3.4 ee6ce003ac760250 · v3.5 fca989aecfaf21c9 · v3.6 a6bf327b54f7d5a1 · v3.7 dd3c27d9dc9aafbb · v3.8 022a298c49a02540 · v3.9 b3c2d4464b363ba0. The `all` run (every preset × every brain) was too slow for this session: it hit the 30-minute limit. It runs in GitHub's "version check and replay hashes" (passed) and the release run's regression-hash job.
  - `sims/brainhash.js` (every brain on every preset, v3.10 included; session run): all 13 the same as before: standard 7b48b842b8da68e9 · easy a5eeff9de2bd62e9 · kitA 7c19438e41d55891 · kitA2 24da4efae060f647 · kitC 8b82674c789cbb74 · kitB 2022a3bbb5d2a408 · batchC 7e09bc832fbf63b3 · kitD 3f4e527d7b753662 · brain5 ba1a2a892a870bf2 · brain6 09675e32a0463805 · brain7 48c6b5bf9f929d3c · brain8 a226ac12c02098f4 · brain9 c70096c09696091d.
  - `sims/lab/board_check.js`: lab and board games identical (session runs: 4 games before F035-1, 6 games after it, 0 different).
  - `test_watch.js` (bot lineups the same as the pre-008 fixtures; pinned game unchanged): passed. `test_format_size.js`: 444 of 444. GitHub `checks`: tests (rules, board, brains, slow, invariants), version check and replay hashes, all passed.
  - The fix tests fail on the old board: copied onto the board from before this build, `test_format_size.js` fails 8 size checks before it stops at `E.commandFor` missing; the old `legalise` turns 5 Heavy Cavalry at a 10-UC cap into 9 UC, the new one into 10.
  - **Release run** (GitHub, PR #88 comment, release key 01878d8f9183ddc2): 2,000 games, all 36 release checks passed. Release runs deal seeds by version name, so its totals can't be set against `main`'s game for game. Instead, the first 100 games per format of `main`'s last release run (v3.20.01, `results/v3.20.01/2026-11-28_release_release-v3-20-01/games.csv`) were replayed on this build from their watch links: 200 of 200 gave the same winner, ending and turn (session run).
  - Skipped locally: the full quick suite (it hit the 30-minute limit with the hash runs beside it). GitHub ran it.
- **Baseline table (rule changes only):** not applicable: no rule change, and every preset replays identically.
- **Bot minimum (met / not met, with numbers):** met. Nothing the bot does changes (hashes above). Short-squad games started with `opts.size` on v3.10 with the default opponent (Brain 8), North one random unit short: on the release count, 100 games at 5v5 and 100 at 7v7, 0 illegal actions, 0 unfinished, 0 on the wrong field (`test_format_size.js 100`, release run).
- **Random proof:** 200 seeds (dealt by `tests/rng.js`, seed "f035-random") × 13 presets × 5 and 7 × both sides = 10,400 draws, every one identical to the old draw (same cards, same order). With 2-UC cards at 9 and 13: 400 draws, 0 over the cap, 0 short.
- **`legalise()` table** (test list: v3.10's cards plus Heavy and Light Cavalry at 2 UC; UC before → after; `node tests/test_format_size.js --table` prints every row). At 9v9 and 13v13, for Open, Light only, Heavy only, Foot only and Random, all six picks end exactly at the cap, with a foot unit, and pass the squad check: short (7→9, 11→13), full (9→9, 13→13), over cap (11→9, 15→13), no foot (8→9, 12→13), no foot and over cap, forbidden unit. Cavalry only: legalise fills with the foot filler, so short and forbidden picks come out with two foot units (blocked). The bot never uses legalise there (Cavalry only has its own picker, `cavalryCounts`); this is unchanged from `main`. At 9 and 13 the odd cap always leaves room for a 1-UC filler, so the foot swap itself is only reached on an even cap. It is proved on a 10-UC test cap: 5 Heavy Cavalry → 10 UC (main: 9).
- **Settings review:** not a brain build.
- **Known gaps:** `matchSize` on a record without `opts.size` still uses North's sum (on purpose, so old records replay). A watch link from before this build that was played short would replay on the old field; none can exist, because every bot lineup fills its cap.
- **Flags closed / opened:** opened and closed F035-1 (fixed in this build, the Editor, 1 Dec) and F035-2 (keep as built, the Editor, 1 Dec), both in `flags/035.md`.
- **Pull request:** #88, branch `claude/peaceful-newton-94xevq`.
