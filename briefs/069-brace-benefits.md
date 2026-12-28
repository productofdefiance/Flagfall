# Brief 069 — Four brace benefits

| | |
|---|---|
| Game version | YY |
| Chat name | FF Build 069 Brace Benefits |
| Lane | Rules (with Bot and UI) |
| Rule set | v3.18: a copy of v3.17 with the changes below |
| Date | 27 Dec 2026 |
| Goal | Each brace benefit has its own flavour, and the ones that deal damage are about even |
| Branch | Any branch your session may push to, started from `brief/069-brace-benefits` |
| Flags | none |
| Waits on | 068 |
| Order | Can start now (068 is merged). Before 067 (Brain 18), which tunes the bot on these rules |

## Context
The Editor locked four changes on 27 Dec 2026 (Game Laws 3.14, 3.8, 5.2, 6.4, 6.11, 6.12). Cover Fire only gave a braced Heavy Ranged the Mark every other Heavy has for free, and Second Wind was weak. Side by side, the benefits after this build:

| Unit | Braced benefit | Size |
|---|---|---|
| Heavy Melee | Parry (unchanged) | 20% of the attacker's Strength: 1.5 to 2 |
| Heavy Anti-Cavalry | Set Spear (unchanged) | 2 |
| Heavy Ranged | **Hunker Down**, replaces Cover Fire | takes 4 less from each hit, not 2 |
| Heavy Cavalry | **Trample**, changed | 15% of its HP after the hit: 0.5 to 4 |
| Light Melee | Weave (unchanged) | Dodge doubles |
| Light Anti-Cavalry | Fend (unchanged) | no Support against it |
| Light Ranged | **Quick Draw**, replaces Second Wind | 25% of its own Strength: 2 |
| Light Cavalry | **Pursuit**, changed | 1 Stamina down next turn, no damage |

## Scope
In: preset v3.18, the engine, the bot's use of Quick Draw, the words and numbers on screen, two lab readings.
Out: Pierce (it still ignores Armor in full; its own test later); every unit number; Light Cavalry's HP; Brain 18 (067); any new screen element or picture.

## What to build
1. **Preset `v3.18`**, last in `PRESETS`, a copy of v3.17:
   - Heavy Ranged `brace: "hunker"`, Light Ranged `brace: "quickDraw"`.
   - `game.hunkerReduction` 4, `game.quickDrawPct` 25, `game.trampleHpPct` 15, `game.pursuitDamagePct` 0.
   - The numbers can be changed by a lab order's `set` and travel in the watch link, so each change can be switched off alone (see Lab).
2. **Hunker Down.** A braced Heavy Ranged takes `hunkerReduction` off a hit **in place of** `braceReduction`, never both. It is not Armor: Pierce doesn't ignore it. It works on every hit, specials and side hits included, with no limit per turn. It no longer projects a Mark, braced or not.
3. **Quick Draw.** When a hit **aimed at** a braced Light Ranged comes from **2 or 3 hexes** away and it survives, the attacker takes `quickDrawPct` of the Light Ranged's own Strength (7 × 25% = 1.75, which rounds to **2** in half points).
   - Set off by a normal shot, a Reach attack, Javelin, Arrow Storm, and Bullseye from 3 hexes or fewer.
   - The upper limit is the Light Ranged's own range, read from the card.
   - Once each enemy turn. A hit from an adjacent hex, or from 4 hexes, neither sets it off nor uses it up. A new brace makes it ready again, as for Parry.
   - Flat: no dice, Armor, Dodge, Support or multiplier, and not halved by an enemy next to the archer.
   - The brace costs 1 Stamina next turn, like any other. Second Wind's exemption goes with it.
4. **Trample.** The attacker takes `trampleHpPct` of the HP the Heavy Cavalry has **after the hit has landed**, rounded to half points, **at least 0.5**. The swap and everything else stay.
   - **Also in v3.18: any attack from an adjacent hex sets it off, a Ranged unit's shot included** (Game Laws 6.11, locked 14 Dec, awaiting build). Until v3.17 only attackers with range 1 do.
   - Put the amount in one engine function that the action, the previews and the bot all call. `trampleDamagePct` stays for the older rule sets.
5. **Pursuit.** Damage 0; still 1 Stamina down next turn, once per unit. With no damage it can't remove a rider, so no Charge or Breakaway is refused for it. Nothing on screen or in the match log may read "for 0".
6. **Words and numbers on screen.** Text comes from `abilities.js`, with numbers from the rule set. Older rule sets keep their lines word for word.
   - Hunker Down: "When braced, takes 4 less from each hit instead of 2."
   - Quick Draw: "When braced, shoots back at the first enemy each turn that hits it from 2 or 3 hexes away: 25% of its own Strength."
   - Trample: "When braced, the first enemy to hit it from next to it each turn takes 15% of the HP it has left, then they swap hexes."
   - Pursuit: "When braced, an enemy stepping away from it is Pursued: 1 Stamina down next turn."
   - **Attack sheet.** Quick Draw uses Parry's row, icon and red number, named Quick Draw. Trample on a normal attack depends on the dice: show the range over the dice where the rider survives ("2 to 2.5"), and one number when the ends are equal. Specials don't roll, so they show one number. If a reaction might remove the attacker, say so as the sheet does for Parry today.
   - **Move preview, unit bar and match log.** Pursuit shows its Stamina loss where it showed damage. Quick Draw appears in the match log as Parry does.
   - **Played.** Quick Draw replays as the archer's normal shot at the attacker, then the number, in Parry's place in the order.
   - No Mark is drawn round a braced Heavy Ranged. The rule set page lists the new numbers.
   - **Lines outside `abilities.js` that go wrong on v3.18.** Fix each for v3.18 and leave older rule sets reading as they do now. Then search `board/` for the old names and for "melee", "Strength" and "every hit" beside these abilities, and list in the Report every line changed.
     - `ui.js`: Trample's rows in the attack sheet and the special's sheet ("first melee attacker", "% of its Strength"); the Brace row must say 4 for a braced Heavy Ranged.
     - `app/field.js`: the key's Pursuit line ("pursues … for N as it steps away").
     - `app/bars.js`: the unit bar's "Pursued −N" chip.
     - `app/datasheets.js`: "Taken off every hit on a braced unit" (not Heavy Ranged now), "Light Ranged's Second Wind cancels it", "Light Ranged keeps full Stamina".
     - `brain.js`: the Opponent tab's "Trample worth", "Pursuit worth" and "Pursuit set-up" lines, if v3.18 makes them wrong.

## Rules it touches
Each becomes a test on v3.18, and the same position on v3.17 gives its old result. Average dice, no Support:

| Hit on a braced Heavy Ranged | v3.17 | v3.18 |
|---|---|---|
| Heavy Melee | 6 | 4 |
| Light Melee | 5 | 3 |
| Light Ranged | 3 | 1 |
| Heavy Ranged (Pierce) | 7 | 5 |

- **Trample:** 28 HP hit for 5 deals 3.5; 28 hit for 10 deals 2.5; 14 hit for 5 deals 1.5; 3 HP left deals 0.5. An adjacent Light Ranged's shot sets it off.
- **Order (1.12):** the hit, then the one reaction, and only if the braced unit survives. Only the aimed unit reacts: a Light Ranged behind a skewered enemy, or in an Arc Hit's arc, never draws.
- **The fort (4.5):** against a holder attacking from its own flag there is no Quick Draw or Trample (and neither is used up), and Hunker Down takes only the shared 2.
- **Marks (3.8):** an enemy walks past a braced Heavy Ranged without stopping.
- **Ends of a match:** Quick Draw or Trample can remove the last enemy; the match ends as it does with Parry.
- **Evade (6.5):** an attacker that survives Quick Draw or Trample evades as today.
- **Breakaway (6.17):** a unit hit on the way never reacts, but Hunker Down still takes 4 off.
- **Stamina (2.12):** Pursued and brace tiredness still stack to 2, and the floor of 1 holds on every card.

## Bot minimum
**Brain 17 stays the default and plays every older rule set game for game.** On v3.18 it learns one thing: a braced archer is worth something.

- Today it almost never braces a Light Ranged, so Quick Draw would sit unused. In a session probe (scratch copy, 7v7 mixed mirrors, not a lab result) an untaught Brain 17 braced one 3 times in 1,124 archer turns.
- Add a setting, **`model.quickDrawBrace`**: a braced Light Ranged with Quick Draw ready is worth this many times its damage (× `model.hp`) while an enemy that can hit from 2 or 3 hexes could reach it next turn. It is read only where a card has Quick Draw, so older rule sets don't change. Label it on the Opponent tab and carry it in links and lab orders.
- **Don't judge it by how often Quick Draw fires.** At a value of 3 the probe braced 612 times in 1,218 archer turns, was hit 217 times, and fired 4 times in 120 games. The attacking bot sees the cost: it shoots from a distance when that removes the archer, and walks next to it otherwise. That is the deterrent working.
- The engine already gives the bot everything else: Hunker Down through the expected hit, Trample and Quick Draw through the played-out attack.

**Screen,** job order `quickdraw-weight`: Brain 17 with `quickDrawBrace` 1, 1.5 and 3 against 0, on v3.18, 200 games a side, four formats, default lineups (4,800 games).
- Ship the value with the best pooled KO/TKO share, if no format is below 50% by 2 SE.
- If none is above 50%, ship the largest value that is not below 50% by 2 SE, pooled or in any format.
- ~~**Pass:** at the shipped value a Light Ranged ends at least 5% of its turns braced.~~ Dropped by the Editor, 27 Dec. If no value passes, raise an `ASK`.

**The Editor's answer (F069-2, 27 Dec).** Bracing a Light Ranged is situational. `quickDrawBrace` is 1.5, and 0 at 5v5, counted only when all three hold at the end of the bot's turn:
1. an enemy could hit the archer from 2 or 3 hexes next turn (Reach, a Ranged unit not reloading, a warmed Arrow Storm or Javelin), and the braced archer would survive that hit;
2. no enemy that attacks only from next to it could get next to it next turn (a warmed Javelin counts as ranged);
3. no enemy is within the archer's own range, so it isn't giving up a shot.

The normal brace protection stays as it is. Screen `quickdraw-weight-2`: 1.5 against 0 at 7v7, 9v9 and 13v13, 400 games each, on `quickdraw-weight`'s deals. Keep it in each format not below 50% by 2 SE; 0 in any that is.

## Lab
One job order, `brace-benefits-read`, overnight, once the bot's value is set. Brain 17 mirrors, the same deals within a format, 400 games a line:

| Lines | Formats |
|---|---|
| v3.17 and v3.18, default lineups | all four |
| v3.18 with `quickDrawPct` 0; v3.18 with `hunkerReduction` 2 | 7v7, 13v13 |
| v3.17 and v3.18, all Light Ranged; the same, all Heavy Ranged | 7v7 |

6,400 games. Add one measure, `braces_by_unit`, per side and card: turns ended braced, hits taken while braced (adjacent, 2 or 3 hexes, further), and how many of those removed it; Parry, Set Spear, Trample, Quick Draw and Pursuit fired, damage dealt, and attackers removed.

**Read it for stalls.** All-Light-Ranged mirrors ended on the turn limit 56% of the time and all-Heavy-Ranged 74% (docs #198, v3.15), and a stronger brace could make both sides wait. If any v3.18 line's turn-limit share is above its v3.17 line by more than 2 SE of the difference, raise an `ASK` and say which switch brings it back. Fallbacks the Editor has heard, never applied without him: Hunker Down at 3 less, Trample at 10%.

Trample and Pursuit fire too rarely in bot games to be read (4 and 0 in 230 games). Say so; don't call them balanced.

## Primer
One line changes; no new lesson.
- **Brace lesson (`ch1.brace`).** Its text says "every hit on a braced unit loses 2", which v3.18 makes wrong for Heavy Ranged. Make it about the unit in the lesson: "every hit on it loses 2" (the number still read from the rule set). The lesson's unit is a Heavy Anti-Cavalry, so what happens in it doesn't change.
- Run the check that every lesson can still be finished on v3.18.
- The unit types and units chapters have no lessons on these four benefits yet. They are written later, against the rules of the day.

## Must not change
Every preset up to v3.17 and brief 055's candidates play and replay identically. Brains 5 to 17 play them game for game.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes for every older rule set match the previous board.
- The tests above, and v3.18 against v3.17 setting by setting.
- What the attack sheet says each reaction will deal is what the engine deals, over every dice result.
- `sims/lab/board_check.js` passes.

## The Editor's hands-on check
One 13v13 with a Light Ranged, a Heavy Ranged and both riders.
1. Shoot a braced Light Ranged from 3 hexes: the sheet shows Quick Draw 2, and you take it.
2. Hit a braced Heavy Ranged: the sheet shows −4 Brace.
3. Hit a braced Heavy Cavalry: Trample shows a range, and it is smaller on a wounded one.
4. Step away from a braced Light Cavalry: Stamina down, no damage.

## Report back
- The baseline table (rule change), from the release run, tiebreak wins and draws apart, with the first mover's share in all four formats. 5v5 and 9v9 are known to be low and belong to brief 067: report them, no `ASK`.
- `quickdraw-weight` against its rule, and `brace-benefits-read` line by line.
- `braces_by_unit` for v3.17 and v3.18: which braces get used and which don't.

---

## Report
*Filled in by Claude Code.*

- **What's in:** rule set v3.18, the new-game default: Hunker Down, Quick Draw, Trample from the HP left, Pursuit without damage, each behind its own number (`hunkerReduction`, `quickDrawPct`, `trampleHpPct`, `pursuitDamagePct`), so a watch link or lab order can switch each off alone. The sheets, key, unit bar, match log and replay follow. Brain 17's `quickDrawBrace`. The lab measure `braces_by_unit`. `test_v318.js`, and Quick Draw's replay in `test_fx.js`.
- **Anything beyond the brief, and why:**
  - Trample's number, in red, on the closed attack sheet where Parry's goes, on every rule set with Trample (F069-1, the Editor). Checked at 393 px and 1280 px: beside Armor and Brace on one line; for an Anti-Cavalry attacker, whose Armor shows twice, it takes a second line and nothing is cut.
  - **Added by the Editor, 27 Dec: the range shown for a warm enemy rider.** Tapping it showed Charge and Breakaway with the Stamina left after warming up, so the range stopped short. It is now worked out from the same next-turn copy as its moves (next turn's Stamina, full Command), and takes in every hex it could strike after moving first; "It can hit you" follows. Display only: no rule and no bot reads it.
    - `test_riderange.js`: a warm Heavy Cavalry with 1 Stamina left and a target 5 hexes away in a straight line; one it must step first to reach; the same for Breakaway (a target 6 away). On 224 seeded random positions (v3.11, v3.15, v3.16, v3.18), all 338 strikes the engine allows next turn are inside the shown range. On the old code 6 of its 16 checks fail, the first included, and 292 of the 338 are missed.
    - Tried once in the session: two moves in a row before the strike (64 positions), and 11,632 Breakaways that hit one enemy on the way and strike another: nothing outside the range.
    - Phone check at 393 px: not readable as it was. The range can cover most of the field, and a double line in every hex made a purple grid. It is now the same double line once, round the edge of the area. The targets' marks and the move shading read clearly. Your own rider's range is drawn as before.
    - The key now says "with Charge next turn" for a target it can't hit from where it stands.
  - One switch, `trampleAnyAdjacent`: "any attack from an adjacent hex sets Trample off" needed a switch of its own, since the older rule sets keep "melee only".
  - A special aimed at a braced Heavy Cavalry now names Trample in its sheet on v3.18. Older rule sets never showed it there, and still don't.
  - Trample's range is written "−3 to −4" in the row's title and "takes 3 to 4" in its sentence: "−3 to 4" read as minus to plus.
  - Old tests changed: `test_current.js` (newest preset), `test_brain17.js` (one more setting allowed; v3.17 plays the same at 0 and 3), `test_stamina.js` (reads each preset's own Light Ranged brace; its Second Wind check now runs on v3.17 by name), `test_v315.js` (the same extra setting allowed), `test_invariants.js` (accepts a Pursuit line without a damage number).
- **Screen lines changed** (on v3.18 only; older rule sets read as before, unless marked *all*):
  - `abilities.js`: Hunker Down and Quick Draw (new), Trample, Pursuit.
  - `ui.js`: attack sheet: the Brace row for a Heavy Ranged; Quick Draw's red number, row and "No Quick Draw" (fort); Trample's row, "No Trample" (fort), "could remove it"; the evade line ("only if it survives the Trample"). Special's sheet: the same Quick Draw and Trample notes, the fort notes, and the hex-centred Arc Hit's Trample row.
  - `app/field.js`: the key's Pursuit line; the key's Trample line (its range).
  - `app/bars.js`: the unit bar's chip, "Pursued −1", now the Stamina.
  - `app/matchlog.js`: Quick Draw's number, as Parry's; Pursuit's "−1 Stamina next turn".
  - `app/datasheets.js`: "Brace damage reduction" (not Heavy Ranged), "Brace tiredness" (no Second Wind); new rows for the numbers and the switch. "Stamina after bracing" only shows on rule sets before v3.4, where it is still right.
  - `brain.js` (*all*, the Opponent tab has no rule set of its own): "Trample worth", "Pursuit worth", "Pursuit set-up" say what v3.18 changes; "Quick Draw worth" is new.
  - `primer/lessons.js` (*all*): the Brace lesson, "every hit on it loses 2".
  - Searched and left: Parry's "first melee attacker" and "% of the attacker's Strength", Armor's "every hit", "Every hit and pull does at least this": all still true.
- **Checks run and results (paste regression hashes):** GitHub: every pull request check passes on the final code, and all 109 checks of the last lab run, `board_check.js` included. Replay hashes: all 119 lines, match3 to v3.17, are the same on the previous board and this one.
  <details><summary>Hashes (previous board = this board)</summary>

  ```
  match3               37397ef2bd3ed86b
  v1                   7b25bca651c0cb31
  v2                   ddbe5fc437ff4e9d
  v3                   26371927b53d4413
  v3.1                 c71e4cd12fc984b0
  v3.2                 f62a061d2c147d83
  v3.3                 e6151bf463d6c9f8
  v3.4                 ee6ce003ac760250
  v3.5                 fca989aecfaf21c9
  v3.6                 a6bf327b54f7d5a1
  v3.7                 dd3c27d9dc9aafbb
  v3.8                 022a298c49a02540
  v3.9                 b3c2d4464b363ba0
  v3.10                0ceb5d4324aabdfe
  v3.11                e15d49b1439a108e
  v3.12                0c2793601138bf16
  v3.13                d6e351a7748d27b2
  v3.14                70a4a651884bb9c5
  v3.15                9bf0bb194c5fc2a7
  v3.16                7aa923882ec72cad
  v3.17                bcb2fe72e8917d47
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
  v3.17 9v9 brain11    82aeb52c9e6a63f5
  v3.17 13v13 brain11  fd768434f6833a23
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
  v3.17 9v9 brain12    ff441022a916e6ab
  v3.17 13v13 brain12  3c7a2fbc34b56684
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
  v3.17 9v9 brain13    6104ebb6ad0988da
  v3.17 13v13 brain13  3c7a2fbc34b56684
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
  v3.17 9v9 brain14    34770b95f83352bb
  v3.17 13v13 brain14  7e6e962364a49eb3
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
  v3.17 9v9 brain15    a7497f34a9406115
  v3.17 13v13 brain15  71dcba0feecf44f3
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
  v3.17 9v9 brain16    1cc2b468d304f476
  v3.17 13v13 brain16  f0ae254ebf3deacd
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
  v3.17 9v9 brain17    75ea4ca41160bbf0
  v3.17 13v13 brain17  1fe84f8650f3767e
  ```
  </details>

  In the session: Brains 5 to 16 at 7v7 and Brain 17 at 13v13 on v3.17, and Brain 17 at 9v9 on v3.11 and v3.13 to v3.17, one game each: the same actions and log on the previous board and this one.
- **Baseline table (rule changes only):** release runs, Brain 17 mirrors, 1,000 games a format, v3.17 (main's filed v4.13.00 run) → v3.18 (v4.13.02+069, the version to merge). Tiebreak wins and draws are apart from KOs.

  | | 5v5 | 7v7 | 9v9 | 13v13 |
  |---|---|---|---|---|
  | Holder KO | 85.9% → 86.7% | 85.7% → 87.5% | 88.6% → 90.0% | 92.6% → 93.5% |
  | Pull KO | 0.1% → 0.0% | 0.0% → 0.2% | 0.1% → 0.3% | 0.8% → 0.3% |
  | TKO | 4.1% → 3.8% | 3.4% → 3.7% | 3.1% → 2.3% | 2.1% → 1.8% |
  | Tiebreak wins | 6.2% → 5.1% | 7.3% → 6.6% | 7.1% → 5.9% | 3.9% → 3.8% |
  | Draws | 3.7% → 4.4% | 3.6% → 2.0% | 1.1% → 1.5% | 0.6% → 0.6% |
  | Ended on turn limit | 9.9% → 9.5% | 10.9% → 8.6% | 8.2% → 7.4% | 4.5% → 4.4% |
  | Games with a pull | 0.1% → 0.0% | 0.0% → 0.2% | 0.2% → 0.4% | 0.8% → 0.4% |
  | First mover, of decisive games | 34.5% → 37.0% | 49.4% → 53.9% | 34.6% → 36.8% | 51.0% → 53.2% |

  The largest moves are at 7v7, about 2 standard errors each: fewer draws (3.6% → 2.0%) and a higher first mover's share (49.4% → 53.9%). Two of that size among 32 comparisons is about what chance gives. Each release run deals its own games, so the like-for-like comparison is `brace-benefits-read`, below. An earlier release run with the same bot (v4.13.01+069) ended 8.8 / 10.1 / 8.8 / 4.5% on the turn limit. The first mover's low share at 5v5 and 9v9 is known and belongs to brief 067.
- **Bot minimum (met / not met, with numbers):** **met, by the Editor's rule of 27 Dec.** `quickDrawBrace` is 1.5 and 0 at 5v5, counted only when the three conditions hold. `quickdraw-weight-2`, 1.5 against 0, 400 games each on `quickdraw-weight`'s deals:

  | | 7v7 | 9v9 | 13v13 | Pooled |
  |---|---|---|---|---|
  | KO/TKO wins | 168 of 366, 45.9% (−1.6 SE) | 194 of 376, 51.6% (+0.6) | 198 of 384, 51.6% (+0.6) | 560 of 1,126, 49.7% (−0.2) |
  | Tiebreak wins, 1.5 v 0 | 14 v 11 | 8 v 11 | 9 v 6 | 31 v 28 |
  | Draws | 9 | 5 | 1 | 15 |
  | Light Ranged turns ended braced (at 0) | 7.8% (0.2%) | 3.7% (0.5%) | 4.2% (0.5%) | 5.2% (0.4%) |
  | Quick Draw fired | 5 | 0 | 1 | 6 |

  - No format is below 50% by 2 SE, so 1.5 stays in all three. 7v7 is the nearest to the line; at this size that is not evidence that it loses.
  - What it shows is that the rule doesn't cost the bot games, not that it wins any. In bot games Quick Draw almost never fires (6 times in 1,200) and removed nobody: a person playing against the bot will rarely see it.

  First screen, before the Editor's rule: no value passed (F069-2). `quickdraw-weight`, 4,800 games, share of KO/TKO wins against `quickDrawBrace` 0 (in brackets, standard errors from 50%), and how often a Light Ranged ends its turn braced:

  | Value | 5v5 | 7v7 | 9v9 | 13v13 | Pooled | Pooled without 5v5 | Braced, all four |
  |---|---|---|---|---|---|---|---|
  | 1 | **42.9% (−2.7)** | 50.1% | 50.9% | 49.6% | 48.4% (−1.2) | 50.2% | 6.2% |
  | 1.5 | **42.2% (−3.0)** | 50.7% | 46.8% (−1.2) | 49.3% | **47.2% (−2.1)** | 48.9% (−0.7) | 12.6% |
  | 3 | **18.7% (−12.1)** | **32.4% (−6.7)** | **39.8% (−3.9)** | **43.7% (−2.5)** | **33.8% (−12.6)** | 38.8% | 45.6% |

  - 5v5 fails at every value; that is what sinks 1 and 1.5. The untaught bot (0) braces a Light Ranged on 0.3% of its turns.
  - At 1, the 6.2% is mostly 5v5 (16.4%); the other three formats sit at 3.6%, under the 5% bar.
  - At 1.5, a braced Light Ranged was hit from next to it 144 times, from 2 or 3 hexes 93 times and from further 20 times in 1,600 games, and Quick Draw fired 51 times. It never removed an attacker.
- **`brace-benefits-read` (6,400 games, Brain 17 mirrors, the same deals within a format; run in the daytime, as the Editor asked):** **no stall. No `ASK` under the stall rule:** no v3.18 line ends on the turn limit more often than its v3.17 line by 2 standard errors.

  | Line (400 games) | Holder KO | Pull KO | TKO | Tiebreak | Draw | Turn limit | Against v3.17 | First mover |
  |---|---|---|---|---|---|---|---|---|
  | v3.17, 5v5 | 90.8% | 0.0% | 2.8% | 4.2% | 2.2% | 6.5% |  | 38.0% |
  | v3.18, 5v5 | 90.5% | 0.0% | 2.8% | 4.5% | 2.2% | 6.8% | +0.3 (+0.1 SE) | 38.1% |
  | v3.17, 7v7 | 86.2% | 0.0% | 3.5% | 5.5% | 4.8% | 10.2% |  | 49.3% |
  | v3.18, 7v7 | 88.8% | 0.0% | 3.5% | 6.2% | 1.5% | 7.8% | -2.5 (-1.2 SE) | 50.9% |
  | v3.18, 7v7, no Quick Draw | 88.2% | 0.0% | 3.8% | 6.0% | 2.0% | 8.0% | -2.2 (-1.1 SE) | 51.6% |
  | v3.18, 7v7, Heavy Ranged brace 2 | 87.5% | 0.2% | 3.0% | 6.5% | 2.8% | 9.2% | -1.0 (-0.5 SE) | 52.1% |
  | v3.17, 9v9 | 88.0% | 0.2% | 3.2% | 7.0% | 1.5% | 8.5% |  | 34.7% |
  | v3.18, 9v9 | 88.5% | 0.0% | 3.2% | 6.8% | 1.5% | 8.2% | -0.3 (-0.1 SE) | 33.0% |
  | v3.17, 13v13 | 91.8% | 0.8% | 2.8% | 3.8% | 1.0% | 4.8% |  | 48.3% |
  | v3.18, 13v13 | 93.8% | 0.5% | 1.5% | 3.5% | 0.8% | 4.2% | -0.5 (-0.3 SE) | 49.4% |
  | v3.18, 13v13, no Quick Draw | 92.8% | 0.5% | 2.0% | 4.0% | 0.8% | 4.8% | +0.0 (+0.0 SE) | 50.1% |
  | v3.18, 13v13, Heavy Ranged brace 2 | 92.8% | 0.5% | 2.0% | 4.0% | 0.8% | 4.8% | +0.0 (+0.0 SE) | 53.3% |
  | v3.17, all Light Ranged | 37.5% | 1.0% | 5.5% | 1.2% | 54.8% | 56.0% |  | 31.2% |
  | v3.18, all Light Ranged | 72.2% | 2.0% | 9.0% | 10.0% | 6.8% | 16.8% | -39.3 (-12.6 SE) | 12.0% |
  | v3.17, all Heavy Ranged | 16.0% | 0.8% | 13.2% | 4.8% | 65.2% | 70.0% |  | 70.0% |
  | v3.18, all Heavy Ranged | 13.5% | 0.8% | 14.8% | 3.2% | 67.8% | 71.0% | +1.0 (+0.3 SE) | 68.1% |

  - **5v5 first:** 6.5% → 6.8% on the same deals, one game in 400 more. The 12.7% of the first release run came from the bot bracing archers at 5v5 (it was the only difference in play there; likely, as that run also dealt other games).
  - **All Light Ranged:** the turn limit falls from 56.0% to 16.8% (−12.6 SE) and draws from 54.8% to 6.8%. The feared stall went the other way. Likely the bot's bracing and Quick Draw together; not isolated.
  - **But the side that moves first now wins only 12.0% of decided all-Light-Ranged games (31.2% on v3.17).** Outside the stall rule, so raised on its own: F069-3.
  - **All Heavy Ranged:** 70.0% → 71.0%: still stalls most of the time, no worse for Hunker Down.
  - **Each benefit alone:** taking out Quick Draw, or putting the Heavy Ranged's brace back to 2, moves no line by more than the noise at 7v7 or 13v13. With default lineups these two benefits change little in bot games.

  **`braces_by_unit`,** default lineups, four formats together, v3.17 → v3.18 (both sides, 1,600 games each):

  | Unit | Turns ended braced | Hit while braced: next to it / 2–3 hexes / further | Removed by those hits | Its benefit fired | Damage dealt | Attackers removed |
  |---|---|---|---|---|---|---|
  | Heavy Melee (Parry) | 7.9% → 8.2% | 2092/42/28 → 2190/42/19 | 19 → 26 | 1049 → 1090 | 1979.5 → 2050 | 0 → 2 |
  | Light Melee | 2.2% → 2.2% | 347/149/24 → 351/151/13 | 118 → 126 | – | – | – |
  | Heavy Anti-Cavalry (Set Spear) | 0.9% → 0.9% | 97/50/78 → 85/69/70 | 20 → 19 | 65 → 60 | 130 → 120 | 0 → 0 |
  | Light Anti-Cavalry | 0.5% → 0.5% | 30/16/4 → 34/12/5 | 6 → 8 | – | – | – |
  | Heavy Ranged (Hunker Down) | 1.8% → 2.7% | 239/94/31 → 314/84/35 | 103 → 74 | – | – | – |
  | Light Ranged (Quick Draw) | 2.1% → 4.2% | 39/16/5 → 21/10/8 | 32 → 21 | 0 → 5 | 0 → 10 | 0 → 0 |
  | Heavy Cavalry (Trample) | 1.0% → 1.0% | 17/19/36 → 5/10/23 | 3 → 3 | 10 → 1 | 25 → 1.5 | 0 → 0 |
  | Light Cavalry (Pursuit) | 0.1% → 0.1% | 2/2/0 → 1/1/1 | 2 → 3 | 1 → 1 | 1.5 → 0 | 0 → 0 |

  - Used: Parry, by far; the Heavy Ranged and Light Ranged brace more often than on v3.17. Barely used: every other brace.
  - **Trample and Pursuit fired too rarely to be read** (1 each on v3.18). Nothing here says they are balanced.
- **Primer (lessons added or changed, or none):** one line, the Brace lesson. Every lesson can be finished on v3.18 (`test_primer.js`, 612 checks).
- **Settings review (brain builds only): settings with no effect found; settings that seem to be missing (with evidence):** **`model.quickDrawBrace`: no effect found on results** under its new rule: 1.5 against 0 (off) wins 49.7% of 1,126 KO/TKO games. It does change play (5.2% of archer turns braced against 0.4%). Values above and below 1.5 were screened only under the first rule (1 and 3, the table above), not again. `cav.pursuitBrace` does nothing on v3.18: it multiplies Pursuit's damage, which is 0. `cav.trampleBrace` still counts only melee enemies in reach, though a shot from next to the rider now sets Trample off too. Neither was tuned: brief 067's job.
- **Known gaps:** The bot's condition 1 looks at one enemy at a time, by its average hit: two shooters who together would remove the archer don't stop it bracing. `canThreaten` ignores blockers, so condition 2 errs towards not bracing. Trample and Pursuit fire too rarely in bot games to be read (4 and 0 in 230 games), so nothing here says they are balanced.
- **Flags closed / opened:** F069-1 and F069-2, both opened and closed here; F069-3 opened, and given to brief 067 by the Editor on 28 Dec: it doesn't hold the merge (`flags/069.md`).
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/227 (branch `claude/youthful-keller-sj0xv7`).
