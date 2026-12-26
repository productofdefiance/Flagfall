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
2. **9v9 default squad: OPEN, waiting on the Editor.** Until this item says "ruled", ask him before you build it, because a merged preset can't change. The proposal: in `v3.17`'s `lineups[9]`, the extra foot unit becomes a second Light Anti-Cavalry instead of the Light Melee (`HC LC HM HA HR LR LA LA`). Why: on v3.16 the 9v9 first mover wins only 34.9% of decisive games; with that swap 46.8%, the only one of the six foot units that lands in the 45 to 55% zone (docs #215, 1,000 games a line). 13v13's squad stays as it is.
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

**Proof.** One daytime job order, `skewer-v317-read`, queued once `board/` is final: default mirrors, Brain 17, 400 games a line, all four formats, v3.16 and v3.17 on the same deals, measures `specials`, `warmups`, `play` (3,200 games). If item 2 is ruled yes, give both 9v9 lines the new squad, so that only Skewer differs.
- **Pass:** 50 or more Skewers fired over the four v3.17 lines (F40's bar), each worth at least 1.5 normal hits (`sp_skewer_dmg` ÷ `sp_skewer_normal`).
- If the count falls short, that doesn't block the merge: report it, and leave F40 open for 067.

## Primer
None. No lesson fires Skewer or names it, and lessons read numbers from the rule set. Run the check that every lesson can still be finished, and read the lesson text for a line v3.17 makes wrong.

## Must not change
Every preset up to v3.16 and brief 055's candidates play and replay identically. Brains 5 to 17 are untouched. v3.17 differs from v3.16 only by the settings in items 1 and 2 (a test).

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes for every older rule set match the previous board.
- The tests above; v3.17 against v3.16, setting by setting.
- `sims/lab/board_check.js` passes.

## The Editor's hands-on check
One 7v7 or 13v13 with a Heavy Anti-Cavalry. Warm Skewer up, then aim at an enemy with another right behind it: the sheet shows the first taking half as much again as a normal hit, and the second a normal hit. Then aim at one with nobody behind: a single hit at 1.5.

## Report back
- The table for `skewer-v317-read`: Skewers warmed, fired and lapsed, removed before firing, kills, hits and worth a firing, by format and rule set.
- The baseline table (rule change), from the release run, tiebreak wins and draws apart.
- **First mover, all four formats, from the release run.** If 9v9 is outside 45 to 55%, raise an `ASK` with the number. The ninth-unit test was played on v3.16, before this Skewer.
- F40: close it with the counts, or say what stays open.

---

## Report
*Filled in by Claude Code.*

- **What's in:**
- **Anything beyond the brief, and why:**
- **Checks run and results (paste regression hashes):**
- **Baseline table (rule changes only):**
- **Bot minimum (met / not met, with numbers):**
- **Primer (lessons added or changed, or none):**
- **Known gaps:**
- **Flags closed / opened:**
- **Pull request:**
