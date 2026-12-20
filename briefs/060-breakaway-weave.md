# Brief 060 — Breakaway weave

| | |
|---|---|
| Game version | YY (a new rule in a new preset, and a new default brain if it passes the bar) |
| Chat name | FF Build 060 Breakaway Weave |
| Lane | Rules (with Bot and UI) |
| Rule set | v3.15: the newest preset on `main` (v3.14) plus the switch `breakawayWeave` |
| Date | 18 Dec 2026 |
| Goal | Breakaway hits every enemy it passes, of any type, so it works against any lineup (Game Laws 6.17, locked 18 Dec) |
| Branch | Any branch your session may push to, started from `brief/060-breakaway-weave` |
| Flags | none |
| Waits on | 051, 059 |
| Order | After 051 and 059 (Evade holding) merge: one brain change at a time, and the weave brain is built on the default those leave. Before 055, which waits on this |

## Context
Today Breakaway rides over only Melee and Ranged units; a Cavalry or Anti-Cavalry unit can only be its strike, and tapping one ends the taps (Game Laws 6.17 as built in v3.11 to v3.14). Against riders and spear lines it is one hit. The Editor (18 Dec, chat FF Main v4.06.00, then chat FF Cavalry v4.06.01): no other special is limited by the target's type; Light Cavalry should weave around Cavalry and Anti-Cavalry and hit each as it passes; Breakaway is the Light Cavalry's normal kit plus damage, so any unit can be hit on the way, by Vault or from the side. Locked 18 Dec as Game Laws 6.17 (Breakaway row) with 1.12 and 6.12 wording; awaiting this build.

How limited it is today (brief 051 Stage B, Brain 15, 1,000 games a side): 41 to 71% of Breakaway warm-ups fire; 1.4 to 2.3 hits a firing (2.0 is the strike plus one unit ridden over). Hits a firing are lowest where the enemy fields riders and spears: 1.42 against the 9v9 default lineup, 1.95 against all foot. A position count on Brain 15's own games (design chat, session run, not a lab result): at the start of a turn with Breakaway ready, the most enemies a Breakaway could hit averages 1.16 against the default lineup today and 2.14 under the weave at 9v9 (1.93 and 2.63 at 13v13), and 0.9 against Cavalry only today against 2.3 under the weave; mocks of the rule in real positions are on UI Brainstorm 2, page Breakaway weave (Round 2 is the rule as locked; in Round 1, frames a2, b1, c3, d2, e1 and e2). The locked rule gives the same numbers as that count's "any unit" column (checked on 52 ready positions, session run).

Brief 055 (Cavalry lab) waits on this, so its Light Cavalry readings measure the Breakaway it keeps.

## Scope
In: the weave in the engine behind `breakawayWeave` in preset v3.15; the board's taps, preview, log and animation reading it; the ability line; the bot planning weaves (a new brain); tests; the measurements below.

Out: every number (Breakaway stays 1 time a hit, at most 3 enemies, Light Cavalry's Stamina 4, 0.5 a hex, 6-hex cap, the strike's cost of 1); Charge's rules (its preview gains only the set spear badge, item 6); set spear, Vault and the spear ring (6.14, 6.15) as they stand; the parked "before and after the strike on different sides" idea; any balance change (brief 055 measures that); 5v5 and 7v7 (foot only).

## What to build
All of it only when `breakawayWeave` is on (v3.15). v3.11 to v3.14 play and replay exactly as today.

1. **Who can be tapped.** Any enemy not on a flag hex, of any type. Up to `breakawayMaxTargets − 1` (2) hit on the way, then the strike. Tapping a Cavalry or Anti-Cavalry unit no longer ends the taps. Each enemy is tapped at most once.
2. **Hits on the way.** Each enemy tapped, except the last, is hit on the way: the path either rides over it with Vault (its hex is on the path; Vault's own limits, 6.14: a Melee or Ranged unit not on a flag and not in a live spear's ring) or goes through an empty hex next to it from which a normal attack could hit it (any type; never a hex where the rider arrives next to a live spear, which ends the ride, 6.15). The hex a hit on the way is taken from:
   - ridden over: the last empty hex before it, as v3.14 counts it;
   - from the side: a hex of the path the rider rides into (never its start hex as it starts; the start hex counts if the path comes back to it), next to the unit, after the hex of the previous tap's hit.
3. **One hex, one hit.** Each hit on the way is taken from its own hex: two never come from the same hex, and none comes from the landing hex, which gives only the strike. (Mock frame bw-r1-e1 is refused; bw-r1-e2 is legal.)
4. **The route.** `breakawayPlan` fills the path through the taps in order, deciding for each tapped enemy whether it is ridden over or hit from the side, and from which hex, as any route is chosen (2.11: cheapest in Stamina, then cap, then Command; then fewer dangers; then the default direction). A waypoint next to a tapped enemy, tapped right after it, makes that hex the one its hit is taken from (the player's way to choose a side). Everything else is as today: never vaults an untapped enemy, friends vaulted freely, a hex may be used more than once, tackle judged from the start hex to the landing, the strike's cost kept back, arriving next to a live spear ends the ride (only the landing, only when the strike is that spearman, 6.15), a rider already next to the spearman or one that already took a spear this turn is not limited.
5. **The hits.** Each enemy hit on the way takes 1 time, counted with the rider standing on the hex its hit is taken from (Dodge room and Support from there), no dice; its own brace defence applies (the shared 2 less, Weave, Fend; 1.12). Its brace benefit never fires against the rider: no parry, Trample or Pursuit from a unit tapped in this Breakaway, even when the rider leaves contact with it during the ride (1.12, 6.12, locked 18 Dec). A braced Light Cavalry beside the route that is not tapped Pursues as on any move. A unit removed in passing doesn't stop the rider. The strike: 1 time, may react, Evade after, as today.
6. **Previews and taps (board): the look as built, plus three additions.** Approved UI v15 (Approved UI canvas, page v15: copies of UI Brainstorm 2, Breakaway weave page, Round 5, left column; approved by the Editor 18 Dec 2026, 9:38 am EST). This brief overrides the pictures where they differ.
   - **Kept as built:** the aim (`GGFx.breakawayAim`) draws a gold ring and number on every unit in its `over` list, so it is fed every unit hit on the way, ridden over or from the side; the dashed gold route, the dashed landing hex, the red ring and lance on the strike, the veil on tapped units, the reach shading, the red rings on tappable enemies (now Cavalry and Anti-Cavalry too), the special sheet's rows (one per hit, in tap order) and the buttons stay as they are.
   - **Tap order.** The preview is worked out again after every tap, as today: the last enemy tapped is always the strike (red ring, lance, hit from the hex beside it), and its sheet row shows its brace benefit (Parry, Trample) as an attack preview does. Once another enemy is tapped, the earlier one becomes a hit on the way: its row keeps its brace defence and loses the benefit, and its route changes to ridden over or from the side, whichever the new route uses. Undo of a tap puts it back.
   - **Addition 1, the hit from the side.** A unit hit on the way from the side gets the same short gold lance as the strike (`GGFx.lance`, the Cavalry line, shared by Light and Heavy Cavalry as v10 settled), drawn from the hex its hit is taken from to the unit. A unit ridden over gets no lance, as built.
   - **Addition 2, the number.** A hit's numbered disc sits top right of the unit, as built, unless its lance comes in from the right; then it sits top left, so a lance never covers a number.
   - **Addition 3, the set spear badge.** When a ride (Breakaway or Charge, on every rule set) would take a set spear (the ride's own events say so), the field shows the red spear badge (`badge(h,'spear')`) on the braced spearman, exactly as a move preview does; the ride stays legal. Today rides show none.
   - **Words that change, v3.15 only:** the first hint "Tap enemies to hit on the way, then the strike" (was "Tap enemies to ride over, then the strike"); the key's Breakaway line "Breakaway: tap enemies to hit on the way, by riding over them or from the side; the last one is the strike; tap an empty hex to ride through it."; the refused-tap reason "… is already ridden over" becomes "… is already hit on the way", plus a reason for a tap the one-hex rule refuses ("No hex left to hit … from"); the log line "hits X from the side (hex)" beside "rides over X (hex)".
   - The attack animation plays a hit from the side as it plays a ridden-over one, when the rider reaches the hex the hit is taken from, with the hit's lance. If anything above can't be shown, raise an ASK.
7. **The ability line** (`abilities.js`, for v3.15): "Rides past up to 2 enemies, hitting each once as it goes, then strikes a last one. A normal hit each." (number from `breakawayMaxTargets`). Older presets keep today's line.
8. **Lab measure.** Add to the `cavalry` measure (adding columns, never renaming): per side, Breakaway hits taken from the side (`break_pass`), of them on Cavalry or Anti-Cavalry (`break_pass_ca`), and firings with three hits (`break_three`).

## Rules it touches
Each becomes a test on v3.15, and the same position on v3.14 gives today's answer:
- The mock scenes (Rounds 1 and 2 on UI Brainstorm 2; positions in the Report of the design chat's numbers, below): the Editor's line, spear unit nearest and unbraced (v3.14: 2 hits; v3.15: 3); the line archer-first (3 on both); spear unit braced (1 on v3.14; 2 on v3.15, hitting the Heavy Melee from the side wide of the ring, landing beside the spearman); Cavalry only (1; 3); three riders round one hex (the two-from-one-hex path refused; 3 by separate hexes); the Editor's example, two Light Cavalry hit from the side on the way to a Heavy Anti-Cavalry (1; 3), and the same with the spearman braced (3, the rider taking the spear as it lands).
- 6.15: a rider arriving next to a live spear while passing stops there, and the spearman is the only strike; a rider that starts next to a braced Heavy Anti-Cavalry passes it along the ring and hits it.
- 6.14: two units in a row are ridden over in one ride and both hit, with no empty hex between them, as a plain move vaults them (the Editor, 18 Dec: keep Breakaway's Vault the same as a move's).
- 6.14: the closed ring still stops vaulting over an occupied hex next to a live spear; that unit can still be hit from the side from a hex not next to the spear.
- 6.12: a tapped braced Light Cavalry never Pursues during the ride; an untapped one beside the route does; the struck one Pursues on the rider's Evade as today.
- 1.12: no reaction from any unit hit on the way (a braced Heavy Melee ridden over: 2 less, no parry; a braced Heavy Cavalry hit from the side: no Trample).
- Tap order (board): tap a braced Heavy Melee, and its row shows Parry; tap a second enemy, and the Heavy Melee's row keeps its 2 less and loses Parry, while the new strike shows its own benefit; the same with a braced Heavy Cavalry tapped first and Trample. Undo of the second tap brings Parry or Trample back.
- Set spear badge (board, every rule set): a Charge or Breakaway that would take a set spear shows the spear badge on the spearman, and one that wouldn't shows none.
- 1.16: a target is offered only if a legal ride to it exists; the next-tap ring lights only enemies a legal ride can still pass.
- 4.5 and 4.9: a flag holder is never tapped or hit; a flag hex is never on the path.
- 3.9 and 6.6: tackle from the start hex to the landing only; passing beside a Melee unit mid-ride costs nothing more.
- 6.5: Evade after the strike uses what is left, as today.

## Bot minimum
The bot must plan weaves. A new brain, **Brain 17**: the default brain on `main` when the build starts (Brain 16 if brief 059 makes it the default, else Brain 15) plus one setting, `cav.weaveTaps` (0 = Brain 15's candidates; 1 = tap candidates from every enemy in reach of any type, nearest first, the same caps on how many). At 0 it plays its base brain game for game on every preset. Screen `cav.breakGuess` (today 2) at 2, 2.5 and 3 on v3.15, since a warmed Breakaway now expects more hits. Brain 17 becomes the default opponent only by the usual rule: no loss beyond 2 SE in any format, 5v5 and 7v7 identical, slowest 13v13 side-turn under 10 s, median positions per side-turn up less than 10% on the same positions, and better than its base brain on v3.15 on the 9v9 or 13v13 bar by more than 4 points. If it isn't, the build still merges v3.15 with the base brain as default and an ASK.

Proof the bot weaves (v3.15, Brain 17, 200 games a line, the same seeds as the matching v3.14 line played by the base brain):
- Breakaway warmed, fired, hits, hits from the side, hits on Cavalry or Anti-Cavalry on the way, damage and kills per firing, against: the default lineup, all foot, the Heavy mix (Heavy Melee, Ranged and Anti-Cavalry only) and Cavalry only, at 9v9 and 13v13, the Light Cavalry's side playing the default lineup; plus the Cavalry-only squad against all foot.
- Pass: hits per firing higher than v3.14's against the default lineup and Cavalry only at both formats; at least one hit on a Cavalry or Anti-Cavalry unit on the way in 25% or more of firings against the default lineup.

## Primer
None: the primer's lessons are 5v5 and 7v7, foot only. The shared ability line (item 7) changes for v3.15; check any primer screen that shows Light Cavalry's ability reads it from `abilities.js`.

## Must not change
Every existing preset plays and replays identically (`regress_engine.js` hashes unchanged for v3.1 to v3.14). Every older brain plays exactly as before, Brains 15 and 16 included. 5v5 and 7v7 on v3.15 are identical, game for game, to v3.14 (no riders). The work cap (10,000 positions a side-turn) stays.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes for every existing preset unchanged.
- The tests in Rules it touches, each failing on the old rule where it should and passing on v3.15.
- `board_check.js` passes (every lab game replays on the board).
- On v3.15, a fuzz check: on 2,000 random crowded positions (from the format lab's deals), every Breakaway the board offers is one the engine accepts and every one the engine accepts can be built from the taps the board offers.

## Measurement
Stage A, screens (200 games a line, day): the bot proof above; Brain 17 against its base brain head to head on v3.15 at 9v9 and 13v13; the bar (each brain against itself untaught) at both; Measurement 3 and #143's lineup screen (all foot against one rider, the default and Cavalry only) on v3.14 with Brain 15 and v3.15 with Brain 17, so the design chat sees how far the weave alone moves Light Cavalry before 055. 5v5 and 7v7 identity, 200 games each. Stage B, overnight (1,000 a line): head to head and the bar, only if Stage A shows Brain 17 ahead.

## The Editor's hands-on check
Play 13v13 with the Cavalry-only squad against the computer on v3.15. Tap a Heavy Cavalry, then a Light Cavalry, then a third unit with a Breakaway: does the route go round them as you expect, and does the preview show who gets hit, and from where, before you confirm? Try one braced spear: it should still stop you, with the red set spear badge on the spearman before you confirm. Tap a braced unit first: does its Parry or Trample show, and go once you tap another?

## Report
*Filled in by Claude Code. Branch `claude/zealous-davinci-lx7ybr`, started from `brief/060-breakaway-weave` with `main` merged in (051 and 059 merged).*

- **What's in:**
  - Rule set **v3.15** = v3.14 + `breakawayWeave` (the newest preset, so the new-game default; `test_current.js` updated). Every number kept.
  - Engine: `weavePlan` / `weaveReach` / `weaveHook` (only read under the switch; v3.11 to v3.14 run the old code untouched). Any enemy off a flag may be tapped; each one before the strike is hit on the way, ridden over (Vault as a move, counted from the last empty hex) or from the side (an empty hex the route rides into, next to it, never the start hex as it starts). One hex, one hit; none from the landing. Hits in tap order along the route. A waypoint tapped right after an enemy and next to it is the hex its hit comes from. Route by 2.11, then on one route the earliest hit (F060-3). No unit tapped in the Breakaway reacts or Pursues during the ride (F060-2); an untapped braced Light Cavalry beside the route Pursues as on any move. The strike, Evade, spear stop, tackle and cap as today.
  - Board: the first hint, the key's line, "already hit on the way", "No hex left to hit … from", the log's "hits X from the side (hex, from hex)"; the aim feeds every hit on the way (ridden over or from the side) into `GGFx.breakawayAim`; a hit from the side gets its gold lance and its disc moves top left when the lance comes from the right; the animation plays a side hit when the rider reaches its hex, with its lance; the strike's row shows Trample as well as Parry (every rule set); Undo of a Breakaway tap reopens the previous strike's sheet (Parry or Trample back); the set spear badge for Charge and Breakaway on every rule set (from the ride's own events).
  - Ability line for v3.15 (older presets keep theirs). The primer reads it from `abilities.js` (no copy).
  - **Brain 17** = Brain 16 + `cav.weaveTaps` 1 (tap pool: every enemy in reach, any type, nearest first, at most 3). At 0, or on any rule set without the weave, it plays Brain 16 game for game. **The new default opponent** (`DEFAULT_OPPONENT`, `test_current.js` and `releases/060.json` updated): Stage B passed the rule (below).
  - Lab: `cavalry` measure gains `break_pass`, `break_pass_ca`, `break_three` and `break_ca_firings` per side (added after every old column).
  - Stage A job orders in `studies/queue/`: `weave-proof-screen` (the bot proof, 20 lines × 200), `weave-h2h-screen` (Brain 17 and its `breakGuess` 1.5 / 2.5 / 3 against Brain 16, 400 a line), `weave-bar-screen` (the bar, Brains 16 and 17 and the `breakGuess` values, 400 a line), `weave-lineups-screen` (Measurement 3 and #143's lineup screen on v3.14 Brain 15 and v3.15 Brain 17, plus 5v5 / 7v7 identity hashes).
- **Anything beyond the brief, and why:**
  - `break_ca_firings` column: the bot-minimum bar is counted per firing; the three named columns count hits.
  - The board takes a tap on an enemy that can't be the strike yet as a hit on the way (v3.15 only), so every ride the engine accepts can be built from taps (the fuzz check found 2 of 4,530 it couldn't; F060-4).
  - Fixed a stale cache in the board's Breakaway previews (keyed without the match, so a new match with the same taps could show the old previews).
  - `breakawayPlan` takes an optional 5th argument (`relaxOneHex` for the board's refusal words, `full` for the fuzz check's route-rule comparison); no caller passes it in play.
- **Checks run and results (paste regression hashes):**
  - `regress_engine.js` against a copy of the board from before this build: all 66 old lines print the same hash (v1 to v3.14, every brain). The 8 new Brain 17 lines (v3.11 to v3.14, 9v9 and 13v13) equal Brain 16's line for line, so Brain 17 plays Brain 16 on every rule set without the weave. v3.15 is the newest preset, which the script leaves out by design.
  - Quick checks in the session (`tools/run-tests.js --level quick`, stamped): every test passes. Two needed fixing for v3.15 being the default: `test_fx.js` (the ridden-over animation scene now pins v3.14; a new v3.15 check covers the side hit's timing and lance) and `test_phone.js` (F2's log line reads the weave switch). Four lab tests (`test_capacity`, `test_sideturn`, `test_stall`, `self_test`) had failed only because `version.js` was unstamped during that run; all pass stamped.
  - New: `test_v315.js` 79/79, `test_brain17.js` 11/11, `test_weave_fuzz.js` 12,678/12,678 (2,000 positions), `test_weave_ui.js` 15/15. `board_check.js`: 11 games, 0 different.
  <details><summary>Replay hashes (this build)</summary>

  ```
  match3       ddf688a3163aa93b {"turn limit, more pull damage":7,"TKO":12,"KO":9,"turn limit, draw":5,"turn limit, fewer beings lost":7}
  v1           08e9585a14023c3b {"turn limit, more pull damage":4,"TKO":9,"turn limit, fewer beings lost":4,"turn limit, draw":13,"KO":10}
  v2           b31cd6031d13dc16 {"turn limit, more pull damage":4,"KO":8,"TKO":11,"turn limit, draw":15,"turn limit, fewer beings lost":2}
  v3           d5fe2a214c035316 {"turn limit, fewer beings lost":10,"KO":11,"turn limit, draw":15,"turn limit, more pull damage":4}
  v3.1         174bdb87819c7562 {"turn limit, draw":15,"turn limit, fewer beings lost":11,"turn limit, more pull damage":7,"KO":7}
  v3.2         11397f5ba999c38e {"turn limit, fewer beings lost":14,"turn limit, draw":16,"turn limit, more pull damage":4,"KO":6}
  v3.3         1aa4b2ac7b7420d3 {"turn limit, fewer beings lost":12,"KO":12,"turn limit, draw":14,"turn limit, more pull damage":2}
  v3.4         07f7183a62431a7e {"turn limit, fewer beings lost":12,"turn limit, more pull damage":3,"turn limit, draw":14,"KO":11}
  v3.5         5fbacd83f814140a {"turn limit, fewer beings lost":11,"turn limit, more pull damage":6,"turn limit, draw":14,"KO":9}
  v3.6         58b6d960f8b1894f {"turn limit, fewer beings lost":8,"turn limit, more pull damage":7,"KO":17,"turn limit, draw":8}
  v3.7         3bf4cfd680095034 {"turn limit, fewer beings lost":10,"turn limit, more pull damage":6,"turn limit, draw":8,"KO":16}
  v3.8         1ee8d6ff90f6d44b {"turn limit, fewer beings lost":8,"turn limit, more pull damage":8,"KO":24}
  v3.9         989439bfafde78e9 {"turn limit, more pull damage":14,"turn limit, fewer beings lost":6,"KO":16,"turn limit, draw":4}
  v3.10        9cf1a4630697be16 {"turn limit, fewer beings lost":10,"KO":19,"turn limit, more pull damage":9,"turn limit, draw":2}
  v3.11        85fed824151b56b8 {"turn limit, fewer beings lost":14,"turn limit, more pull damage":6,"KO":18,"turn limit, draw":2}
  v3.12        4fdf5101382ff173 {"KO":15,"turn limit, more pull damage":9,"turn limit, fewer beings lost":15,"turn limit, draw":1}
  v3.13        65302161dd8d0048 {"turn limit, draw":15,"turn limit, more pull damage":8,"KO":17}
  v3.14        ca88f4ffe20f0a2a {"turn limit, draw":10,"KO":26,"turn limit, more pull damage":4}
  v3.11 9v9 brain11    85ad3d7e7ec1c2ae {"KO":3}
  v3.11 13v13 brain11  dc21fd7ecece7997 {"KO":2,"turn limit, more pull damage":1}
  v3.12 9v9 brain11    f0cdbe07971aba2b {"KO":3}
  v3.12 13v13 brain11  2b6e2cb3ce54e601 {"KO":3}
  v3.13 9v9 brain11    96b76104e3d3bc02 {"KO":2,"TKO":1}
  v3.13 13v13 brain11  e5c661145c5feb62 {"KO":3}
  v3.14 9v9 brain11    79112d2829f23a0f {"KO":3}
  v3.14 13v13 brain11  8f85f1fd5da48fb2 {"KO":3}
  v3.11 9v9 brain12    5901725c37fb9839 {"KO":2,"turn limit, more pull damage":1}
  v3.11 13v13 brain12  f8d014b884a03d21 {"KO":3}
  v3.12 9v9 brain12    fddff0fcfaa86be3 {"KO":3}
  v3.12 13v13 brain12  c3dc5092257b2135 {"turn limit, more pull damage":1,"turn limit, draw":1,"KO":1}
  v3.13 9v9 brain12    abff2592cced08b4 {"KO":2,"TKO":1}
  v3.13 13v13 brain12  840da267a4004391 {"KO":3}
  v3.14 9v9 brain12    c147bacda901700f {"KO":3}
  v3.14 13v13 brain12  6a728bed2b2395bf {"KO":3}
  v3.11 9v9 brain13    5901725c37fb9839 {"KO":2,"turn limit, more pull damage":1}
  v3.11 13v13 brain13  f8d014b884a03d21 {"KO":3}
  v3.12 9v9 brain13    fddff0fcfaa86be3 {"KO":3}
  v3.12 13v13 brain13  c54cf9489b1571bc {"KO":2,"turn limit, more pull damage":1}
  v3.13 9v9 brain13    abff2592cced08b4 {"KO":2,"TKO":1}
  v3.13 13v13 brain13  840da267a4004391 {"KO":3}
  v3.14 9v9 brain13    c147bacda901700f {"KO":3}
  v3.14 13v13 brain13  6a728bed2b2395bf {"KO":3}
  v3.11 9v9 brain14    5901725c37fb9839 {"KO":2,"turn limit, more pull damage":1}
  v3.11 13v13 brain14  f8d014b884a03d21 {"KO":3}
  v3.12 9v9 brain14    fddff0fcfaa86be3 {"KO":3}
  v3.12 13v13 brain14  c54cf9489b1571bc {"KO":2,"turn limit, more pull damage":1}
  v3.13 9v9 brain14    abff2592cced08b4 {"KO":2,"TKO":1}
  v3.13 13v13 brain14  840da267a4004391 {"KO":3}
  v3.14 9v9 brain14    90b91171d48a31d7 {"KO":1,"turn limit, draw":1,"turn limit, more pull damage":1}
  v3.14 13v13 brain14  bad1efd8cfb8ec39 {"turn limit, more pull damage":1,"KO":2}
  v3.11 9v9 brain15    c95135f90335840a {"KO":3}
  v3.11 13v13 brain15  392a6bfad231e578 {"KO":3}
  v3.12 9v9 brain15    1ee8d82305ff05de {"KO":3}
  v3.12 13v13 brain15  8868b5f498d1bf95 {"KO":3}
  v3.13 9v9 brain15    405979bdff382c13 {"turn limit, more pull damage":1,"KO":2}
  v3.13 13v13 brain15  9432bb0ceeed0355 {"KO":3}
  v3.14 9v9 brain15    ab8c6f160575200b {"KO":3}
  v3.14 13v13 brain15  6b53c937977f17f5 {"KO":3}
  v3.11 9v9 brain16    c95135f90335840a {"KO":3}
  v3.11 13v13 brain16  392a6bfad231e578 {"KO":3}
  v3.12 9v9 brain16    1ee8d82305ff05de {"KO":3}
  v3.12 13v13 brain16  8868b5f498d1bf95 {"KO":3}
  v3.13 9v9 brain16    405979bdff382c13 {"turn limit, more pull damage":1,"KO":2}
  v3.13 13v13 brain16  9432bb0ceeed0355 {"KO":3}
  v3.14 9v9 brain16    3d869f74181d83f1 {"KO":3}
  v3.14 13v13 brain16  d908c26f416fc649 {"KO":3}
  v3.11 9v9 brain17    c95135f90335840a {"KO":3}
  v3.11 13v13 brain17  392a6bfad231e578 {"KO":3}
  v3.12 9v9 brain17    1ee8d82305ff05de {"KO":3}
  v3.12 13v13 brain17  8868b5f498d1bf95 {"KO":3}
  v3.13 9v9 brain17    405979bdff382c13 {"turn limit, more pull damage":1,"KO":2}
  v3.13 13v13 brain17  9432bb0ceeed0355 {"KO":3}
  v3.14 9v9 brain17    3d869f74181d83f1 {"KO":3}
  v3.14 13v13 brain17  d908c26f416fc649 {"KO":3}
  ```
  </details>
- **Baseline table (rule changes only):** Stage A, `weave-proof-screen`, default lineup mirrors, 200 games a line, same deals. v3.14 is played by Brain 16, v3.15 by Brain 17, so rule and brain move together (likely the weave, not isolated).
  - 9v9, v3.14 → v3.15: holder KO 91.5% → 92.0%; pull KO 0% → 0%; TKO 2.0% → 2.0%; tiebreak wins 5.5% → 3.5%; draws 1.0% → 2.5%; ended on turn limit 6.5% → 6.0%; games with a pull 0% → 0%; average turn 17.2 → 17.4.
  - 13v13, v3.14 → v3.15: holder KO 93.5% → 97.5%; pull KO 0.5% → 0%; TKO 2.0% → 0%; tiebreak wins 3.5% → 2.0%; draws 0.5% → 0.5%; ended on turn limit 4.0% → 2.5%; games with a pull 0.5% → 0%; average turn 17.7 → 16.4.
  - Every gap is under 4 points except 13v13 holder KO (+4.0, at the edge; 200 games).
- **Bot minimum (met / not met, with numbers):** **met** (Stage A, `weave-proof-screen`, the Light Cavalry's side, 200 games a line, v3.14 Brain 16 → v3.15 Brain 17 on the same deals).
  - Hits a firing against the default lineup: 9v9 1.47 → 2.50, 13v13 1.84 → 2.43. Against Cavalry only: 9v9 1.00 → 2.65, 13v13 1.00 → 2.44. Pass needs all four higher: yes.
  - Firings with a hit on the way on a Cavalry or Anti-Cavalry unit, against the default lineup: 9v9 71.7%, 13v13 64.3% (pass needs 25%).
  - Every lineup: hits a firing up (all foot 1.84 → 2.58 and 2.00 → 2.55; Heavy mix 1.79 → 2.64 and 1.48 → 2.55; Cavalry squad against all foot 1.80 → 2.39 and 2.36 → 2.76, 9v9 then 13v13). Firings up on 9 of 10 lineups (default 9v9 129 → 145, Cavalry only 9v9 93 → 176). Most hits on the way are from the side (9v9 default: 215 of 217).
  - Damage a firing up everywhere (9v9 default 10.2 → 16.7) but kills a firing down on 5 of 10 lineups (Cavalry only 9v9 0.51 → 0.19): F060-5.
- **Primer (lessons added or changed, or none):** none (5v5 and 7v7, foot only). Checked: no primer screen copies Breakaway's line; the `{special:LC}` token reads `abilities.js`.
- **Settings review (brain builds only):** Stage A, 400 games a line, v3.15, default lineups (share = wins incl. tiebreak + half draws). Lines marked * were confirmed in Stage B (below).
  - `cav.weaveTaps`: 0 is Brain 16 game for game (replay hashes above; 5v5 and 7v7 200/200 identical). 1 against 0 (Brain 17 against Brain 16): head to head 54.8% at 9v9* (1.9 SE), 53.3% at 13v13* (1.4 SE); bar 73.3% against 64.3% at 9v9* (+9.0), 65.1% against 65.6% at 13v13* (−0.5). **Has an effect** (9v9 bar); confirming.
  - `cav.breakGuess` (base 2): head to head against Brain 16 at 9v9 / 13v13: 1.5 53.5% / 51.0%; 2 54.8% / 53.3%; 2.5 59.4%* / 52.1%* (3.8 SE at 9v9); 3 53.3% / 47.5%. Bar 9v9 / 13v13: 1.5 67.9% / 62.3%; 2 73.3% / 65.1%; 2.5 73.5%* / 60.1%*; 3 70.9% / 64.0%. 1.5 and 3 change nothing beyond noise (no effect found at this size); 2.5 is the best at 9v9 and the worst on the 13v13 bar, so it goes to Stage B.
  - Missing settings: F060-5 (Brain 17 spreads damage over three units instead of finishing one; harder to prove).
- **Measurement 3 and #143's lineup screen** (`weave-lineups-screen`, v3.14 Brain 15 → v3.15 Brain 17, same deals; the riders' side's share): Measurement 3 (default lineup against HC → HM + LM, LC → LR + LA; 400 a line) 9v9 8.5% → 9.8%, 13v13 23.1% → 23.9%. Against all foot (200 a line): one rider 15.5% → 20.8% (9v9), 36.5% → 32.3% (13v13); the default lineup 7.3% → 12.5%, 23.0% → 22.3%; Cavalry only 0.5% → 1.5%, 0.5% → 1.5%. **The weave alone does not rescue Light Cavalry**: every gap is under the noise at this size except one rider and the default at 9v9 (+5, 200 games, not evidence yet). Riders still lose to all foot by a wide margin, so 055 is still needed.
- **5v5 and 7v7 identity:** 200 of 200 games identical in each (v3.15 Brain 17 against v3.14 Brain 16, same deals, `actions_hash`).
- **Bot speed:** slowest 13v13 side-turn in Stage A 6.5 s (all foot, v3.15 Brain 17; 6.5 s on v3.14 Brain 16), under the 10 s bar. Median positions per side-turn in the lab's games: 13v13 default 773 → 919 (+19%), all foot 773 → 843, Heavy mix 1,244 → 1,192, Cavalry only 1,244 → 1,093. Different games, so a session check timed both brains **on the same positions** (session run, script not in the repository): every side-turn of 30 v3.15 Brain 17 mirrors at 9v9 and 10 at 13v13 (default lineups, seeds from `tests/rng.js`), each played out by Brain 16 and by Brain 17 from the same position, order alternated. Median positions 355 against 355 at 9v9 (1,128 side-turns) and 863 against 863 at 13v13 (335); mean 807 against 798 and 1,657 against 1,645; worst 7,596 against 7,454 and 10,719 against 10,022 (Brain 16 first). The two brains scored exactly the same positions on 97% and 94% of side-turns (the weave only matters with Breakaway ready). **Brain 17 does no more work per position (median change 0%)**; the +19% in the lab's games comes from the games (likely, not isolated).
- **Stage B and the default** (1,000 games a line, fresh deals, v3.15, default lineups; share = wins incl. tiebreak + half draws):
  - Head to head against Brain 16: Brain 17 54.9% at 9v9 (+3.1 SE), 50.5% at 13v13 (+0.3 SE). Brain 17 with `breakGuess` 2.5: 60.2% at 9v9 (+6.4 SE) but **45.2% at 13v13 (−3.1 SE, a loss)**.
  - The bar: Brain 16 66.1% / 63.8% (9v9 / 13v13); Brain 17 71.6% / 64.8% (**+5.5** / +1.0); Brain 17 with `breakGuess` 2.5 74.9% / 66.1% (+8.8 / +2.3).
  - The rule, for Brain 17: no loss beyond 2 SE in any format (9v9 +3.1, 13v13 +0.3, 5v5 and 7v7 identical): yes. Slowest 13v13 side-turn under 10 s (6.5 s): yes. Median positions per side-turn up less than 10% on the same positions (0%): yes. Better than Brain 16 on the 9v9 or 13v13 bar by more than 4 points (+5.5 at 9v9): yes. **Brain 17 is the default.**
  - `breakGuess` 2.5 fails the rule (the 13v13 head-to-head loss), so Brain 17 keeps 2. Settings review: 2.5 has an effect, in opposite directions by format (no single value is best); kept at 2.
- **Release run** (lab run 50599187865, on 71869c8; only the Report and flags changed after it): Brain 17 against itself on v3.15, 1,000 games per format. All 91 release checks passed, including the replay hashes of every preset. Ended on the turn limit: 5v5 8.8%, 7v7 9.8%, 9v9 9.2%, 13v13 4.0%. The mirror's A/B split sits within noise in every format (+0.0, −1.2, +1.1, +0.6 standard errors). Tiebreak wins A/B: 22/24, 35/34, 44/28, 18/16; draws 42, 29, 20, 6. The replay-hash check took 4 h 08 min (3 h 12 min on the run before Brain 17 became the default; the limit is 5 h), likely the weave search, not isolated. It is posted on the pull request and filed under `results/` after the merge, when main plays the same games again.
- **Known gaps:** none found.
- **Flags closed / opened:** F060-6 opened (ASK: the replay-hash check is near its time limit). opened and closed in `flags/060.md`: F060-1 to F060-4 (the Editor, 19 Dec: keep all four as built). F060-4's tap state still needs adding to the v15 pictures (the design chat's). Opened: F060-5 (missing setting; the Editor, 20 Dec: leave Brain 17 as built, a later brain build adds the kill preference; stays OPEN).
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/186 (branch `claude/zealous-davinci-lx7ybr`). Lab results: Stage A and Stage B under `results/v4.09.00+060/` (`weave-proof-screen`, `weave-h2h-screen`, `weave-bar-screen`, `weave-lineups-screen`, `weave-h2h-confirm`, `weave-bar-confirm`). The same-position speed check was a session run.
