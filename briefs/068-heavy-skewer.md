# Brief 068 — Skewer at 1.5 times

| | |
|---|---|
| Game version | YY |
| Chat name | FF Build 068 Skewer |
| Lane | Rules (with Bot and UI) |
| Rule set | v3.17: a copy of v3.16 with the changes below |
| Date | 26 Dec 2026 |
| Goal | Skewer is worth its warm-up: the enemy next to it takes 1.5 times a normal hit, the one behind a normal hit |
| Branch | Any branch your session may push to, started from `brief/068-heavy-skewer` (not `brief/068-night-and-publish`, an empty leftover) |
| Flags | F40 |
| Waits on | 055 |
| Order | Can start now (055 is merged). Before 069 (Quick Draw), then 067 (Brain 18): one rule change at a time |

## Context
Skewer (Heavy Anti-Cavalry; Game Laws 6.17) hits the enemy next to it for 1 time a normal hit and the enemy behind it for 1 time. An enemy stands behind in only about 1 firing in 4, so most Skewers are a plain hit that cost a turn of warming up, and the bot rightly almost never uses it (F40).

The Editor locked 1.5 times on the first enemy on 25 Dec 2026; the one behind stays at 1. In the lab (docs #213, Brain 17, v3.15, 1,200 games a size) a firing is then worth 1.74 normal hits, level with the other foot specials, and it moved no win share, turn-limit share or first-mover share beyond noise.

## Scope
In: the new preset, the ability line, the tests, one lab reading, F40.
Out: Quick Draw and Second Wind (069); every brain setting (067); every other number; any new screen element.

## What to build
1. **Preset `v3.17`**, last in `PRESETS`: v3.16 with `specials.skewer.first` 1.5. `behind` stays 1 and `behindReach` stays false. The engine already reads these numbers, so no engine change is expected; if you need one, say why in the Report.
2. **9v9 default squad: ruled (the Editor, 26 Dec 2026): it stays as in v3.16**, one of each foot unit (`HC LC HM HA HR LR LA LM`). On v3.16 the 9v9 first mover wins only 34.9% of decisive games (docs #215); the Editor wants the bot to learn to play the squad instead, so brief 067 takes it up. Change no lineup here.
3. **The ability line** (`abilities.js`). At 1.5 and 1 it reads today "1.5 times a hit on the enemy next to it and 1 times a hit on the enemy behind that one." Make it: **"1.5 times a normal hit on the enemy next to it, and a normal hit on the enemy behind that one."** Numbers from the rule set. v3.7 to v3.16 keep their line word for word.
4. **The special sheet** needs no new design. With two enemies it already shows Strength 8 and "×1.5 / ×1", in the order of the rows, and each row's exact damage. Add a test that it does.
5. **`note` and the tripwire:** the preset's note says what changed; `test_current.js` moves to v3.17.

## Rules it touches
Each becomes a test on v3.17, and the same position on v3.16 gives its old number. No Support in these positions; damage dealt:

| First enemy (next to it) | v3.16 | v3.17 |
|---|---|---|
| Heavy Melee | 5 | 7.5 |
| Heavy Melee, braced | 3, then its parry | 4.5, then its parry |
| Heavy Cavalry (half its Armor counts) | 6.5 | 10 (9.75, rounded to the half point) |
| Light Melee with 10% Dodge | 7 | 11 |

- **Behind (6.17):** a Heavy Melee behind takes 5 on both, without Reach's 1 less. With nobody behind, or a friend there, it is one hit at 1.5.
- **Flag (4.9, 6.16):** the first enemy is never a unit on a flag, and a unit on a flag behind is skipped.
- **Reactions (1.12):** only the first enemy can react (parry, Trample), and only if it survives; the one behind never does and doesn't use its reaction up.
- **After a kill (6.16):** Skewer never takes the hex.
- **Support (3.x) and Brace** count before the 1.5, as for every special (6.16).

## Bot minimum
**Brain 17 stays the default, unchanged.** It reads the multiplier from the rule set, so it values the new Skewer by itself, both its own and the enemy's.

The design chat checked its warm-up guess (session probe, not a lab result: v3.16 with Skewer at 1.5, 80 games at 7v7 and 24 at 13v13 a line, 180 firings). The guess is sound:
- It expects 1.5, plus half a hit when the target has a friend next to it. Over those firings that averages about 1.65; the real worth was about 1.73.
- What holds Skewer back is how the brain weighs **every** warm-up: `model.special` 0.5 and `model.warmSlack` 1. For Skewer alone, `special` 1 gave 90 warm-ups, 45 fired and 10 lapsed; `warmSlack` 0 gave 98, 35 and 50; as shipped, 9, 6 and 3.
- None of them won more games (44 of 99, 48 of 100, as shipped 47 of 99). Brief 067 already screens both settings for every unit, so nothing is tuned here.

**Proof.** One daytime job order, `skewer-v317-read`, queued once `board/` is final: default mirrors, Brain 17, 400 games a line, all four formats, v3.16 and v3.17 on the same deals, measures `specials`, `warmups`, `play` (3,200 games).
- **Pass:** 50 or more Skewers fired over the four v3.17 lines (F40's bar), each worth at least 1.5 normal hits (`sp_skewer_dmg` ÷ `sp_skewer_normal`).
- If the count falls short, that doesn't block the merge: report it, and leave F40 open for 067.

## Primer
None. No lesson fires Skewer or names it, and lessons read numbers from the rule set. Run the check that every lesson can still be finished, and read the lesson text for a line v3.17 makes wrong.

## Must not change
Every preset up to v3.16 and brief 055's candidates play and replay identically. Brains 5 to 17 are untouched. v3.17 differs from v3.16 only by the setting in item 1 (a test).

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes for every older rule set match the previous board.
- The tests above; v3.17 against v3.16, setting by setting.
- `sims/lab/board_check.js` passes.

## The Editor's hands-on check
One 7v7 or 13v13 with a Heavy Anti-Cavalry. Warm Skewer up, then aim at an enemy with another right behind it: the sheet shows the first taking half as much again as a normal hit, and the second a normal hit. Then aim at one with nobody behind: a single hit at 1.5.

## Report back
- The table for `skewer-v317-read`: Skewers warmed, fired and lapsed, removed before firing, kills, hits and worth a firing, by format and rule set.
- The baseline table (rule change), from the release run, tiebreak wins and draws apart.
- **First mover, all four formats, from the release run.** 9v9 is known to sit near 35% (item 2) and belongs to brief 067: report the number, no `ASK`. If another format falls outside 45 to 55% where v3.16 was inside, raise an `ASK`.
- F40: close it with the counts, or say what stays open.

---

## Report
*Filled in by Claude Code.*

- **What's in:** rule set v3.17, the new-game default: Skewer's first hit 1.5 (`specials.skewer.first`), nothing else changed; the new ability line; `test_v317.js`; `test_current.js` moved to v3.17. No engine, bot or brain change was needed.
- **Anything beyond the brief, and why:** three small edits to old tests. `test_cavlab.js` said "no preset but v3.16" has the Cavalry settings; it now says no older preset has them. `test_cavlab_ui.js` expected a kept set-up on a trial rule set to fall back to v3.16; it now expects the newest rule set. `README.md` lists the new test.
- **Checks run and results (paste regression hashes):** GitHub: the pull request checks are green and all 104 checks of the lab run passed, `board_check.js` included. In the session: 99 of 100 quick tests passed in one run; `test_version.js` failed only because a commit was made mid-run (the version stamp was then out of date) and passes on a fresh stamp. The 19 older presets and brief 055's five candidates are setting-for-setting identical to the previous board's.
  - Replay hashes: all 104 lines, match3 to v3.16, are the same on the previous board and this one.
  <details><summary>Hashes (previous board = this board)</summary>

  ```
  match3       37397ef2bd3ed86b
  v1           7b25bca651c0cb31
  v2           ddbe5fc437ff4e9d
  v3           26371927b53d4413
  v3.1         c71e4cd12fc984b0
  v3.2         f62a061d2c147d83
  v3.3         e6151bf463d6c9f8
  v3.4         ee6ce003ac760250
  v3.5         fca989aecfaf21c9
  v3.6         a6bf327b54f7d5a1
  v3.7         dd3c27d9dc9aafbb
  v3.8         022a298c49a02540
  v3.9         b3c2d4464b363ba0
  v3.10        0ceb5d4324aabdfe
  v3.11        e15d49b1439a108e
  v3.12        0c2793601138bf16
  v3.13        d6e351a7748d27b2
  v3.14        70a4a651884bb9c5
  v3.15        9bf0bb194c5fc2a7
  v3.16        7aa923882ec72cad
  v3.11 9v9 brain11    85ad3d7e7ec1c2ae
  v3.11 13v13 brain11  dc21fd7ecece7997
  v3.12 9v9 brain11    f0cdbe07971aba2b
  v3.12 13v13 brain11  2b6e2cb3ce54e601
  v3.13 9v9 brain11    96b76104e3d3bc02
  v3.13 13v13 brain11  e5c661145c5feb62
  v3.14 9v9 brain11    79112d2829f23a0f
  v3.14 13v13 brain11  8f85f1fd5da48fb2
  v3.15 9v9 brain11    d3e4c17f69b1974f
  v3.15 13v13 brain11  b2dfab7974d30054
  v3.16 9v9 brain11    3547c4f163c02578
  v3.16 13v13 brain11  bd5c29ca8d86feac
  v3.11 9v9 brain12    5901725c37fb9839
  v3.11 13v13 brain12  f8d014b884a03d21
  v3.12 9v9 brain12    fddff0fcfaa86be3
  v3.12 13v13 brain12  c3dc5092257b2135
  v3.13 9v9 brain12    abff2592cced08b4
  v3.13 13v13 brain12  840da267a4004391
  v3.14 9v9 brain12    c147bacda901700f
  v3.14 13v13 brain12  6a728bed2b2395bf
  v3.15 9v9 brain12    19a0916a2cbd2a38
  v3.15 13v13 brain12  077f152904599ab0
  v3.16 9v9 brain12    e6d5e7d8719c1c4d
  v3.16 13v13 brain12  9522825f731b5f9e
  v3.11 9v9 brain13    5901725c37fb9839
  v3.11 13v13 brain13  f8d014b884a03d21
  v3.12 9v9 brain13    fddff0fcfaa86be3
  v3.12 13v13 brain13  c54cf9489b1571bc
  v3.13 9v9 brain13    abff2592cced08b4
  v3.13 13v13 brain13  840da267a4004391
  v3.14 9v9 brain13    c147bacda901700f
  v3.14 13v13 brain13  6a728bed2b2395bf
  v3.15 9v9 brain13    19a0916a2cbd2a38
  v3.15 13v13 brain13  077f152904599ab0
  v3.16 9v9 brain13    e6d5e7d8719c1c4d
  v3.16 13v13 brain13  9522825f731b5f9e
  v3.11 9v9 brain14    5901725c37fb9839
  v3.11 13v13 brain14  f8d014b884a03d21
  v3.12 9v9 brain14    fddff0fcfaa86be3
  v3.12 13v13 brain14  c54cf9489b1571bc
  v3.13 9v9 brain14    abff2592cced08b4
  v3.13 13v13 brain14  840da267a4004391
  v3.14 9v9 brain14    90b91171d48a31d7
  v3.14 13v13 brain14  bad1efd8cfb8ec39
  v3.15 9v9 brain14    b3202fd54a24b18d
  v3.15 13v13 brain14  b10031ce514b0466
  v3.16 9v9 brain14    acc3fa69ad8ce47b
  v3.16 13v13 brain14  18f5c0ffcc8b2a73
  v3.11 9v9 brain15    c95135f90335840a
  v3.11 13v13 brain15  392a6bfad231e578
  v3.12 9v9 brain15    1ee8d82305ff05de
  v3.12 13v13 brain15  8868b5f498d1bf95
  v3.13 9v9 brain15    405979bdff382c13
  v3.13 13v13 brain15  9432bb0ceeed0355
  v3.14 9v9 brain15    ab8c6f160575200b
  v3.14 13v13 brain15  6b53c937977f17f5
  v3.15 9v9 brain15    252d92164533d5da
  v3.15 13v13 brain15  202e08a266e37150
  v3.16 9v9 brain15    96a67785cd4bc55c
  v3.16 13v13 brain15  c8f7a368a66f9056
  v3.11 9v9 brain16    c95135f90335840a
  v3.11 13v13 brain16  392a6bfad231e578
  v3.12 9v9 brain16    1ee8d82305ff05de
  v3.12 13v13 brain16  8868b5f498d1bf95
  v3.13 9v9 brain16    405979bdff382c13
  v3.13 13v13 brain16  9432bb0ceeed0355
  v3.14 9v9 brain16    3d869f74181d83f1
  v3.14 13v13 brain16  d908c26f416fc649
  v3.15 9v9 brain16    708d194a7a854b74
  v3.15 13v13 brain16  ab8b53e96bbf5ed0
  v3.16 9v9 brain16    cd8c09da8ca5c85d
  v3.16 13v13 brain16  88dd14b5d6f9eea0
  v3.11 9v9 brain17    c95135f90335840a
  v3.11 13v13 brain17  392a6bfad231e578
  v3.12 9v9 brain17    1ee8d82305ff05de
  v3.12 13v13 brain17  8868b5f498d1bf95
  v3.13 9v9 brain17    405979bdff382c13
  v3.13 13v13 brain17  9432bb0ceeed0355
  v3.14 9v9 brain17    3d869f74181d83f1
  v3.14 13v13 brain17  d908c26f416fc649
  v3.15 9v9 brain17    e320b1a455313aa2
  v3.15 13v13 brain17  95d00b7239271ef9
  v3.16 9v9 brain17    5667e1173a978c3d
  v3.16 13v13 brain17  e3d710200d3e9acd
  ```
  </details>
- **Baseline table (rule changes only):** release runs, Brain 17 mirrors, 1,000 games a format, v3.16 (v4.12.00) → v3.17. The two runs may deal different games, so read the first-mover row beside the same-deals reading below.

  | | 5v5 | 7v7 | 9v9 | 13v13 |
  |---|---|---|---|---|
  | Holder KO | 86.7% → 88.5% | 86.0% → 87.4% | 90.6% → 90.4% | 94.1% → 92.8% |
  | Pull KO | 0.0% → 0.1% | 0.3% → 0.3% | 0.1% → 0.0% | 0.2% → 0.4% |
  | TKO | 4.1% → 3.1% | 3.4% → 2.9% | 1.7% → 2.7% | 1.1% → 1.5% |
  | Tiebreak wins | 6.0% → 4.3% | 7.3% → 6.9% | 6.3% → 5.4% | 4.2% → 4.7% |
  | Draws | 3.2% → 4.0% | 3.0% → 2.5% | 1.3% → 1.5% | 0.4% → 0.6% |
  | Ended on turn limit | 9.2% → 8.3% | 10.3% → 9.4% | 7.6% → 6.9% | 4.6% → 5.3% |
  | Games with a pull | 0.1% → 0.2% | 0.5% → 0.5% | 0.1% → 0.0% | 0.3% → 0.6% |
  | First mover, of decisive games | 34.9% → 31.3% | 47.8% → 47.5% | 34.4% → 35.9% | 50.0% → 47.6% |

  Every gap is under 4 points: no evidence that v3.17 changes how games end. **First mover:** 7v7 and 13v13 stay inside 45 to 55%. 9v9 (35.9%) belongs to brief 067. 5v5 (31.3%) was already outside on v3.16, so no `ASK`; on the same deals it reads 31.4% → 32.2% (400 games a line).
- **Bot minimum (met / not met, with numbers):** **met.** `skewer-v317-read`, Brain 17 mirrors, 400 games a line, same deals: 111 Skewers fired over the four v3.17 lines (the bar is 50), against 3 on v3.16, worth 1.76 normal hits a firing (at least 1.61 on every line). Read per game, the lowest is 1.46: the lab's average for a normal hit includes dice (5.03 against a Heavy Melee, where Skewer deals 7.5) and hits round to the half point.

  | | Warmed | Fired | Lapsed | Removed before firing | Kills | Hits a firing | Worth a firing |
  |---|---|---|---|---|---|---|---|
  | v3.16, 5v5 | 0 | 0 | 0 | 0 | 0 | – | – |
  | v3.17, 5v5 | 34 | 16 | 7 | 11 | 2 | 1.12 | 1.61 |
  | v3.16, 7v7 | 0 | 0 | 0 | 0 | 0 | – | – |
  | v3.17, 7v7 | 32 | 21 | 8 | 3 | 5 | 1.29 | 1.80 |
  | v3.16, 9v9 | 1 | 0 | 1 | 0 | 0 | – | – |
  | v3.17, 9v9 | 29 | 11 | 11 | 7 | 5 | 1.18 | 1.67 |
  | v3.16, 13v13 | 13 | 3 | 7 | 3 | 1 | 1.67 | 1.59 |
  | v3.17, 13v13 | 134 | 63 | 49 | 22 | 24 | 1.32 | 1.81 |
  | **v3.17, all** | 229 | 111 | 75 | 43 | 36 | 1.27 | 1.76 |

- **Primer (lessons added or changed, or none):** none. No lesson names Skewer or has a line v3.17 makes wrong; the check that every lesson can be finished passes.
- **Known gaps:** still rare: 111 firings, in 104 of 1,600 games, and under half of warm-ups fire (75 of 229 lapse, 43 are removed first). That is the brain's weighing of every warm-up, which brief 067 screens.
- **Flags closed / opened:** F40 closed. None opened.
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/219 (branch `claude/festive-davinci-1pvtf5`). Results: `results/v4.12.00+068/2026-12-26_screen_skewer-v317-read`.
