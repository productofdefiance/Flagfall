# Brief 041 — Arc Hit on an empty centre (rule set v3.12)

| | |
|---|---|
| Game version | **YY** (a new rule). Size only: the number is counted at merge. Add `releases/041.json` (`{ "brief": "041", "bump": "YY", "rules": "v3.12", "brain": null, "ui": null }`) and `changelog/041.md` |
| Lane | Rules (also touches Bot, UI and Lab) |
| Rule set | New preset **v3.12**, a copy of v3.11 (brief 012, the newest on `main` once it merges) with one switch, `arcEmptyCentre`. If another preset lands first, take the next free id and say so in the Report |
| Date | 6 Dec 2026 (chat FF Rules v3.25.00); amended the same day: a friend in the centre (Game Laws 6.17, locked 6 Dec) |
| Goal | Heavy Melee's Arc Hit may be aimed at any hex next to it except a flag hex (an enemy, an empty hex or a friend), as long as an enemy is in the arc, so one swing can hit two enemies the old aim couldn't reach together (Game Laws 6.17, locked 5 and 6 Dec) |
| Branch | Any branch your session may push to, started from `brief/041-arc-empty-centre` |
| Flags | None to close. Open new ones in `flags/041.md` |
| Waits on | 012 |
| Order | **Written while 012 (Cavalry, pull request #111) is in Draft; starts once 012 merges** (waits-on). Bring main in first: this branch was cut before 012, and v3.11 only exists after it. The first build after Cavalry (Roadmap, Order around Cavalry, item 0); the Editor wants it soon. No other rules build beside it (rule changes one at a time). The small Cavalry-only tuning round (item 0b) comes after it |

## Context
Split out of brief 012 (its decision H): the Editor felt the empty centre's absence in his own games and wants it right after Cavalry. Everything below is locked in the Game Laws. Where this brief and the Laws disagree, the Laws win: say so in the Report. A case neither covers is an `ASK`, not a decision.

- **6.17, Arc Hit (Heavy Melee):** pick an adjacent hex as the centre: an enemy, an empty hex or a hex with a friend on it (never a flag hex), as long as at least one enemy it can hit is in the arc; a friend in the centre is never hit. Every enemy in the arc (that hex and the hexes either side of it that touch the Heavy Melee) takes ×1; friends, empty hexes and the flag hex (held or empty) are skipped. **Who can react:** with an enemy in the centre, only that unit, and if it has no reaction ready nobody reacts (v3.11, unchanged); **with an empty centre or a friend in it, a side unit with a reaction ready, chosen by Article 1.12's order** (the Editor, 5 Dec; the friend centre locked 6 Dec).
- **1.12:** every hit lands first, then reactions. A removed unit can't strike back. A hit on a unit that reacts never uses up anyone else's reaction. The order: more HP left, then higher base HP, then lower unit number, then the order of the cards in the rule set.
- **6.16:** one special per unit per match; it counts as the unit's attack; Arc Hit never takes a hex, even after a kill; bracing works against it as against any attack.
- **4.9 / 6.16:** a special never targets a flag hex; the arc skips it, so a holder beside the centre is never hit. **4.5 (the fort):** no brace benefit works against a holder's attack from its own flag, and a reaction that can't fire isn't used up. **1.16:** an action the game knows will do nothing can't be chosen, and the preview says why.

**What it changes in play.** Every hex of an arc touches the Heavy Melee, so a new centre never reaches an enemy it couldn't already hit. What it adds is combinations: with the Heavy Melee's neighbours in a ring, enemies on two hexes with one hex between them (empty or holding a friend) can only be hit together by centring on that middle hex (aiming at either enemy puts the other outside the arc). It also changes who can react, as above. The friend centre is the only time a player aims at a hex holding their own unit: the screen must make clear the hex is aimed at, never the friend (Screens).

## Scope
In: preset v3.12; the empty and friendly centres as legal choices; their reaction rule; the action, its record and its replay; the engine's previews and events; the screens (aiming at an empty hex, the sheet, the drawing); Brain 11 using it; the measurements.

Out: any change to v3.11 or older presets; Arc Hit's ×1, its arc shape and the enemy-centre reaction rule (all unchanged); any other special; Cavalry tuning (item 0b); Game Laws 2.7's tiebreak change; new icons.

## What to build

### 1. Preset v3.12
A copy of v3.11 with `arcEmptyCentre: true`. Nothing else changes. It becomes the newest preset (the new-game default).

### 2. The new centres (6.17)
Under `arcEmptyCentre` (the switch keeps its name; it covers both new centres), a charged Heavy Melee may fire Arc Hit at a **centre hex** that is next to it and not a flag hex, and is
- **an enemy** (exactly as today), or
- **empty**, or **holding a friend**, provided **at least one enemy is in its arc**. The arc is `arcOf(attacker hex, centre)` (the centre plus the hexes next to both; flag hexes are never in it), so a holder beside the centre doesn't count. A friend in the centre (or anywhere in the arc) is never hit.

A hex with no enemy in its arc is never offered (1.16). Every enemy in the arc takes the same ×1 hit it would take today from the same Heavy Melee (Support, Armor, Dodge, the shared brace 2 less, Weave, Fend, no dice, half points, minimum 0.5). Cost, warm-up, firing turn, one per match: as any special (6.16). It never takes a hex.

### 3. Who reacts to an empty or friendly centre (1.12, 6.17)
- **Enemy centre:** unchanged from v3.11 (only the centre's unit; if it has none ready, nobody).
- **Empty centre or a friend in it** (both called a *hex centre* below): after every hit has landed, look at the enemies hit that have a reaction ready against this Heavy Melee. **At most one reacts:** the one 1.12's order picks, whatever its kind: **more HP left** (after its Arc Hit hit), then **higher base HP**, then **lower unit number**, then **card order in the rule set**. It never ties. Everyone else keeps their reaction.
- **A reaction ready** is the test the engine already applies to an aimed unit. Today only two reactions answer an attack: **parry** (a braced Heavy Melee that survives its hit and, under `parryFirstOnly`, hasn't parried this turn) and **Trample** (a braced Heavy Cavalry that survives its hit and hasn't Trampled this enemy turn; 6.11). A unit removed by its hit is never picked: the next in order is.
- **A picked Heavy Cavalry Tramples exactly as when it is aimed at** (6.11): 25% of its Strength, the swap, both units arrive (set spear, Marks), no swap if the damage removes the Heavy Melee, never swaps a holder.
- **The fort (4.5):** a holder's Arc Hit from its own flag meets no reaction, and none is used up.
- Damage-only brace effects apply to every unit hit, as today.
- This rule applies whenever `arcEmptyCentre` is on; it doesn't read `aimedReacts` (a sim-only copy with `aimedReacts` off changes only enemy-centred Arc Hits).

### 4. The action, its record and its replay
- A hex-centre Arc Hit (empty or friend) is `{ type: "special", uid, centre: "<hex>" }`, with **no** `target`. An Arc Hit at an enemy stays `{ type: "special", uid, target }`, so every existing record is unchanged.
- The engine refuses a `centre` action on a rule set without the switch, from a unit whose special isn't Arc Hit, with both `target` and `centre`, or at a centre that isn't next to the unit, has an enemy on it (that is a `target` action), is a flag hex or has no enemy in its arc. `apply()`'s "needs a second unit" check lets a valid `centre` action through.
- Saved matches, lab records and watch links carry it. `watch.js` `actionsHash` adds `centre:<hex>` to the row only when present (as 012 did for `from` and `taps`), so older actions hash as before.

### 5. One source of facts for the board and the bot
- `E.options(…).special` gains the legal hex centres (empty or friend), each with the same preview an enemy target gets (`specialPreview`): every hit exact, the arc, who reacts and how much, or why nobody does (the fort). `specialHits` and `specialPreview` take a centre.
- The display-only event for a fired Arc Hit carries the centre hex and the unit that reacted (or none), so 039's drawing and the match log work nothing out on screen. Tested in `test_events.js`.
- **Every reader of a special action's `target` handles a `centre`** (search for `action.target` and `a.target`): the board's sheet and action (`app.js` `spAction`, `spPick`), `ui.js` previews, the bot's action line in the unit bar (`bot.js`, today `fires … at ${t.id}`), the match log, `sims/lab/measures.js` (its specials measure skips any special with no target unit today: count empty centres too, in new columns, renaming nothing) and `watch.js`.

## Screens
Built on 039's attack UI and 026's special flow, **from this written description, with no design round** (as brief 012's decision E did for Charge and Breakaway): the Editor judges it at the hands-on check, and changes go in a small follow-up. Every number comes from the engine. No new icons, no sentences while aiming (039's conventions). List every judgement call in the Report.

- **Aiming.** With Arc Hit armed, enemies are ringed as today. **Each legal hex centre gets the same ring, dashed**, on the hex (round the friend's token when a friend stands there). Hovering it (desktop) or tapping it outlines its arc, as an enemy target's arc is outlined today, and opens the gold special sheet.
- **Tapping a friend while Arc Hit is armed** (the Editor's worry, 6 Dec: it is the only time a player aims at a hex holding their own unit): on a friend whose hex is a legal centre, the tap aims the swing; it does not select that unit. A friend whose hex isn't a legal centre still selects as today. To switch units, Cancel the special first (as the special row already works). The friend never appears as a target: no target ring of its own, no row on the sheet, no damage number.
- **An empty hex that isn't legal** gets no ring; tapping it shows a reason pill in 026's wording style (for example "No enemy in that arc"; a flag hex: the existing flag reason).
- **The sheet** is 026's gold sheet with no main target: Arc Hit named with its centre (never the friend's name as a target); one row per enemy hit, using the existing extra-target row (name, HP bar, damage capped at HP left), in arc order; the reaction chip (who parries or Tramples, and how much), or 039's chip saying why nobody can (the fort). Confirm as today (two taps).
- **Firing.** 039's gold blade swept round the Heavy Melee **through every unit hit and the centre hex**, so a swing that hits one side unit still reads as aimed at the centre; the floating numbers, then the reaction beat, as today. The bot's empty-centre swings play the same way, with the field panning to them as 012 does.
- **Words.** The unit card's special line on v3.12 says it hits every enemy in an arc round any hex next to it (multiplier from the rule set). The key gets one line for the dashed ring. Desktop gets the same behaviour in its own layout.
- `test_phone.js`: the aim and the sheet at 393 × 665.

## Rules it touches
Each becomes a test on v3.12 (new `test_v312.js`), with the older preset's behaviour checked where it applies.
- Centre choice: an enemy (unchanged); an empty adjacent hex or one holding a friend, with an enemy in its arc; refused: not adjacent, a flag hex, no enemy in its arc, a holder as the only enemy beside it, an enemy's hex sent as `centre`. The same refusals on v3.11 and older for every `centre` action.
- The arc: centre plus the two hexes next to both; friends skipped and never hit, the friend in the centre included; a flag hex never in it; enemies on two hexes with an empty or friendly hex between them both hit.
- Damage: a hex-centre hit on a unit equals the enemy-centred hit on the same unit from the same hex (Support, Armor, Dodge room, brace 2 less, Weave, Fend, rounding, minimum 0.5).
- Reactions with a hex centre (empty and friend, each tested): two braced Heavy Melee on the sides, the one with more HP left after its hit parries and the other keeps its parry (it parries the next attack that turn); equal HP left → higher base HP; then lower unit number; card order on a test card list (as 012 tested its steps 2 and 4); a braced Heavy Melee and a braced Heavy Cavalry on the two sides: the order picks one and the other keeps its reaction; a side unit removed by its hit never reacts and the next in order does; a parry already used this turn or a Trample already used this enemy turn is skipped; only one reaction ever fires.
- Trample from a side Heavy Cavalry: damage, swap, both arrive (set spear, Marks), no swap when the Heavy Melee is removed, never a holder.
- The fort: a holder Heavy Melee firing from its flag at a hex centre: nobody reacts, nobody's reaction is used up.
- Enemy centre on v3.12: identical to v3.11 (same position, same action, same result and same state hash on both).
- Never takes a hex after a kill; firing uses the special; warm-up lapses as today.
- The action: refusals in section 4; `actionsHash` differs for two Arc Hits with different centres and is unchanged for every older action.

## Bot minimum
**Brain 11** (the default) learns it. Put the knowledge on a brain setting of its own (for example `model.arcEmpty`, 1 on Brain 11), so a sim-only copy can switch it off and the settings review can test it. Empty centres only exist on v3.12, so every brain plays every older preset exactly as before (`sims/brainhash.js` unchanged). As in 012, adding this to Brain 11 needs no new brain number; changing a setting it uses on older presets would. If the build needs a new brain anyway, say why.

**What it must do:**
- **Fire:** its candidates include every legal hex centre the engine lists (at most 6 per firing Heavy Melee, with enemy targets), each played through the engine and scored like any special, so the reaction a swing would draw is counted. The work cap stays at 10,000 positions.
- **Warm up:** its estimate of what a warmed Arc Hit is worth next turn (`specMult` and `warmEdge` today count only friends next to the target) also counts two enemies that a hex centre (empty or friend) could catch together, on v3.12 only. The same estimate reads an enemy's warmed Arc Hit in its threat reading.
- Watch links and lab orders carry the new setting (`watch.js` `brainFromSpec`, `bot.js` groups, `sims/brainhash.js`), with a test that a spec with it replays.

**Proof, on v3.12** (Brain 11 mirrors; 400 seeded games per format, 200 per side, at 5v5, 7v7, 9v9 and 13v13 with the default lineups; a daytime screen, same seeds on v3.11):
- **Scripted** (in `test_v312.js`): two enemies next to a charged Heavy Melee with one empty hex between them, and no enemy-centred arc that hits both: Brain 11 fires the empty centre; the same with a friend on the middle hex. With `model.arcEmpty` 0 it does neither.
- **Counts per game, v3.11 beside v3.12:** Arc Hits warmed, fired and lapsed; fired at an empty centre and at a friend's hex (and the shares); enemies hit per Arc Hit; kills; reactions drawn (parry, Trample) by centre type.
- **With and without** (`model.arcEmpty` 1 against 0, same seeds, v3.12): how many games differ at all, and the win share among those, tiebreak wins apart. Reported, no pass mark.
- **Expect thin numbers:** Arc Hit is rare in bot play (012's runs: 0.23 fired per game at 13v13), so the scripted test carries the proof and the counts show it happens. If the bot never fires a hex centre in these 1,600 games, raise an `ASK` with a seed and turn where it should have; don't tune here.
- No illegal action; every game finishes.
- **Thinking time:** median and worst side-turn per format beside v3.11 on the same seeds. Any side-turn over 30 s keeps the pull request Draft.

## Measurements
- **Baseline table**, v3.11 against v3.12 on the same seeds, from the 400-game screen above, per format: holder KO, pull KO, TKO, tiebreak win, draw, ended on the turn limit, games with a pull, average turn, first mover's share of decisive games; plus how many games differ at all. At these sizes most of it will read as noise: say so beside the table.
- **The release run** (new rules, so it plays automatically: 5v5, 7v7, 9v9 and 13v13 as 012 set it up) is the 2,000-game exam. No overnight order is needed for this build.

## Must not change
- Every preset through v3.11 plays and replays identically (paste the hashes).
- Every brain plays every older preset exactly as before (`sims/brainhash.js` unchanged).
- Saved matches load and replay; an enemy-centred Arc Hit on v3.12 plays exactly as on v3.11.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes for every preset through v3.11 match main; new v3.12 lines at all four formats (as 012 added for v3.11), pasted.
- New `test_v312.js` in the checks (its `// @test` line).
- `test_invariants.js` covers v3.12: an offered hex centre is never refused; no friend ever takes damage from an Arc Hit; at most one reaction per Arc Hit; no Arc Hit takes a hex.
- `actionsHash` includes `centre`; the "no 'being' on screen" check covers the new text.
- Night checks cover v3.12.

## The Editor's hands-on check
A hot-seat 7v7 on v3.12 (quickest to set up), with a Heavy Melee:
1. Put two enemies next to your Heavy Melee with one empty hex between them. Warm up Arc Hit; next turn arm it: the empty hex has a dashed ring. Tap it: the arc is outlined and the sheet shows both hits. Fire: both take damage and the blade sweeps through the empty hex.
2. Tap an empty hex with no enemy in its arc: a reason, nothing fires.
3. With a braced Heavy Melee on one side of the empty centre: the sheet shows its parry and it parries. Aim at an unbraced enemy beside it instead: nobody parries.
4. Move one of your own units onto the middle hex and repeat step 1: tapping your unit aims the swing (it doesn't select it), the sheet shows only the two enemies, and your unit takes nothing. Tap a friend whose hex isn't a legal centre: it selects as usual.
5. Then a game against the bot as usual: watch for a hex-centre swing (rare).

## Report
*Filled in by Claude Code. Branch `claude/gracious-thompson-393vd6`, started from `brief/041-arc-empty-centre` with `main` merged in (012 merged: `waits-on` OK).*

- **What's in:**
  - **Rule set v3.12** (`data.js`): v3.11 plus `arcEmptyCentre`, the newest preset (new-game default). The id was free.
  - **Engine** (`engine.js`): `arcCentreWhy` (why a hex can't be a centre, in the order: no switch, not Arc Hit, off the field, not next to it, flag hex, an enemy's hex, no enemy in the arc), `arcCentres`, `arcCentrePreview` (the hits, the arc, who reacts or `fort`, played on a scratch copy after the hits), `doArcCentre`. Reactions to a hex centre: enemies hit with a parry or Trample ready (parry not used this turn; Trample not used this enemy turn; removed units out), one picked by 1.12's order (`reactSort`, split out of v3.11's `reactOrder` with no change to it), the others keep theirs; the fort blocks all and uses none. A picked Heavy Cavalry runs v3.11's own `trampleCheck`, so damage, swap, both arriving, no swap on a removal and never a holder are exactly as when aimed at. The enemy-centred path is untouched apart from a display-only note.
  - **Action:** `{ type: "special", uid, centre }`, no `target`; `apply()` refuses it on v3.11 and older, with both `target` and `centre`, from a non-Arc-Hit unit, and at any illegal hex (state unchanged). `watch.js actionsHash` adds `centre:<hex>` only when present.
  - **Facts for the board and the bot:** `E.options().special.centres` (one preview per legal hex centre, `target: null`, `centre`, `friend`, `react`, and `parry` in the old shape when the reaction is a parry); `specialHits` / `specialPreview` take a hex. The special's event carries `centre` and `reacted` (uid or null) on every Arc Hit under v3.12 (`test_events.js`).
  - **Brain 11** (`model.arcEmpty` 1, no new brain number): every legal hex centre is a firing candidate, played through the engine and scored as any special (at most 6 per Heavy Melee); its warmed-Arc-Hit estimate (`specMult`, `warmEdge`, the threat reading and Brain 8's A2) counts a pair a hex centre could catch (`arcPairs`), on v3.12 only. Brain 7's lone-attack check reads the first enemy hit as the target of a hex-centred swing. The bot's action line says `fires Arc Hit centred on E11`.
  - **Board:** see Screens below. **Lab:** the `specials` measure counts hex-centred Arc Hits (it skipped them) and adds `arc_<enemy|empty|friend>_<fired|hits|kills|parry|trample>`; `specialsafety` and `mindamage` read a centre too. Screen order `studies/queue/arc-empty-centre-screen.json`.
- **Anything beyond the brief, and why:**
  - One CSS rule: on the gold sheet a long attacker name ("Heavy Melee (Flagkeeper)") now gives way with an ellipsis. Without it, "ARC HIT AT E11" pushed "Sure hit" 33 px off a 393 px screen. Other sheets are unchanged unless they overflowed.
  - Older tests that assumed v3.11 is the newest preset or that Brain 11 differs from Brain 8/10 only by its fort flag (`test_brain8.js`, `test_brain11.js` twice, `test_v311.js`, `test_fields.js`, `test_squad.js`) now allow v3.12 and `model.arcEmpty`. No check was loosened beyond that.
- **Screens, judgement calls (built from the brief's text, no design round):**
  1. **Ring:** the target ring (red, same width), dashed `5 3`, drawn round the hex at token size, so on a friend it rings the friend's token; the chosen one thickens as an enemy target's does. Key line: "Dashed ring: <unit>'s Arc Hit can be aimed at that hex. Every enemy in its arc is hit; a unit of yours there is never hit."
  2. **Friend tap:** with Arc Hit armed, a friend on a ringed hex aims (the Heavy Melee stays selected); a friend elsewhere selects as before.
  3. **Empty hex tap:** any empty hex that isn't a legal centre shows the engine's reason in the dark pill (phone) or a toast (desktop) and keeps Arc Hit armed: "No enemy in that arc", "No special on a flag hex", "Not next to HM". Before, an empty-hex tap while armed cleared the selection; this changes only on v3.12 with Arc Hit armed.
  4. **One-choice shortcut:** the "one target: its sheet at once" shortcut now counts hex centres too, so a lone enemy with legal hex centres opens the ringed field instead of the sheet.
  5. **Sheet header:** "ARC HIT AT E11" (the hex, never the friend's name). Rows: the enemies hit, in arc order, with the existing row. Reaction: the parry or Trample mark on the reacting row, a red note naming who reacts ("Parry: Heavy Melee parries, you take 2" / "Trample: … tramples, you take 2.5 and move to F9"), or "No reaction: your Heavy Melee attacks from its own flag". The key's reaction row explains the 1.12 order. The face-off and key rows for Support, Armor and so on are the first enemy hit's (the sheet has no main target).
  6. **Blade:** 039's gold arc through the centre hex and every unit hit, in the aim and in the fired beat (`fx.js` adds the centre when no unit hit stands on it). The bot's swings play the same; the field pans as for any special (to the attacker).
  7. **Card and log:** v3.12's card line: "A normal hit on every enemy in a 3-hex arc around any hex next to it (an enemy, an empty hex or one of yours, never a flag hex). Your units in the arc are never hit." The match log shows "Arc Hit · E11" when the centre held no enemy.
- **Checks run and results (paste regression hashes):**
  - `test_v312.js` (new, `// @test job=rules quick=1 release=1`): 123 checks, 0 failures: every item of "Rules it touches" (empty and friend centres both, for every reaction check), the refusals on v3.11 and every older preset with specials, the scripted bot proof and the replaying watch link.
  - `test_invariants.js` covers v3.12: Brain 11 against itself at 7v7 and 9v9; before every action every offered hex centre is fired on a copy (none refused, its preview dealt exactly), and every Arc Hit (on copies and the bot's own) is checked: no friend loses HP, at most one reaction, no hex taken. 10-game run: pass (6 centres tried, 0 problems).
  - `test_events.js`, `test_phone.js` (87/87, 6 new: ring, aim, sheet, header fit, confirm, reason, friend selects), `test_ui`, `test_spflow`, `test_spengine`, `test_reasons`, `test_botline`, `test_replay`, `test_v311`: pass in the session. The full list runs in GitHub's `checks`.
  - Regression hashes: match3, v1, v2 and v3 to v3.11 (with v3.11's 9v9 and 13v13 Brain 11 lines): identical to `main`. Session run, 20 games per set, this branch against a copy of `main`, `diff` empty:
    ```
    match3  ddf688a3163aa93b   v3.4   07f7183a62431a7e   v3.9   989439bfafde78e9
    v1      08e9585a14023c3b   v3.5   5fbacd83f814140a   v3.10  9cf1a4630697be16
    v2      b31cd6031d13dc16   v3.6   58b6d960f8b1894f   v3.11  85fed824151b56b8
    v3      d5fe2a214c035316   v3.7   3bf4cfd680095034   v3.11 9v9 brain11    85ad3d7e7ec1c2ae
    v3.1    174bdb87819c7562   v3.8   1ee8d6ff90f6d44b   v3.11 13v13 brain11  dc21fd7ecece7997
    v3.2    11397f5ba999c38e
    v3.3    1aa4b2ac7b7420d3
    ```
    New v3.12 lines (the script skips the newest preset, so printed with a copy that hashes v3.12 only; 5v5 and 7v7 share one line, as for every preset): `v3.12 4fdf5101382ff173`, `v3.12 9v9 brain11 f0cdbe07971aba2b`, `v3.12 13v13 brain11 2b6e2cb3ce54e601`. GitHub's "version check and replay hashes" (its own game count) and the release run's hashes check also passed.
  - `sims/brainhash.js`, every brain on every preset: 210 lines (15 brains × 14 rule sets up to v3.11) identical to `main`; the only new lines are the 15 for v3.12 (session run).
- **Bot minimum (met / not met, with numbers):** **met.** Screen `results/v4.00.00+041/2026-12-11_screen_arc-empty-centre-screen` (Brain 11 mirrors, 400 games per format, v3.11 and v3.12 on the same seeds; 0 errors, 0 unfinished, no refused action).
  - Hex centres fired by the bot on v3.12, per 400 games: 5v5 4 (4 empty), 7v7 22 (empty), 9v9 2 (empty), 13v13 23 (22 empty, 1 on a friend). Share of all Arc Hits fired: 5%, 20%, 2 of 4, 17%. Each caught 2.0 enemies on average (1.95 at 13v13), against 1.1–1.5 for an enemy-centred swing.
  - Arc Hits warmed / fired / lapsed / kills, v3.11 → v3.12: 5v5 154/79/71/14 → 191/88/100/7; 7v7 183/65/81/30 → 237/108/86/43; 9v9 5/1/4/1 → 8/4/4/4; 13v13 220/104/70/47 → 276/137/89/52. Enemies hit per Arc Hit: 5v5 1.46 → 1.15, 7v7 1.37 → 1.56, 13v13 1.43 → 1.55.
  - Reactions drawn: 0 parries and 0 Tramples on any centre type, on both rule sets. The bot never fires an Arc Hit into a unit ready to react (`sp_braced_hits` is 0 on v3.11 too), so reactions to a hex centre are proven by `test_v312.js` and the invariants only.
  - With and without (`brain11` against `brain11:arcEmpty=0`, v3.12, same seeds): games differing from the mirror 80 / 94 / 4 / 111 of 400 (5/7/9/13). In those, the side with the setting on: KO/TKO wins 30–23, 39–33, 2–2, 49–55; tiebreak wins 6–20, 12–8, 0–0, 1–6; draws 1, 2, 0, 0. Overall 139 won, 147 lost, 3 drawn: no edge either way at this size. The 5v5 tiebreak split (6–20) is the one oddity; likely noise, not isolated.
  - Thinking time (median / worst side-turn, ms), v3.11 → v3.12: 5v5 8.9/698 → 8.2/359; 7v7 15.0/1270 → 13.7/1285; 9v9 28.7/1803 → 27.5/1812; 13v13 84.8/5310 → 84.8/5399. Nothing near 30 s.
- **Baseline table (rule changes only):** v3.11 against v3.12 on the same seeds, 400 games per format (default lineups), from the screen above:

  | Format | Rules | Holder KO | Pull KO | TKO | Tiebreak win | Draw | Turn limit | Games with a pull | Avg turn | First mover's share | Games differing |
  |---|---|---|---|---|---|---|---|---|---|---|---|
  | 5v5 | v3.11 | 67.2% | 0.0% | 1.8% | 29.5% | 1.5% | 31.0% | 0.2% | 15.32 | 37.3% | |
  | 5v5 | v3.12 | 61.2% | 0.0% | 2.0% | 35.0% | 1.8% | 36.8% | 0.2% | 16.29 | 39.9% | 116 |
  | 7v7 | v3.11 | 77.5% | 1.0% | 2.8% | 17.5% | 1.2% | 18.8% | 1.0% | 17.56 | 48.6% | |
  | 7v7 | v3.12 | 76.8% | 0.2% | 2.8% | 19.0% | 1.2% | 20.2% | 0.2% | 17.74 | 50.5% | 141 |
  | 9v9 | v3.11 | 87.5% | 0.2% | 2.2% | 9.8% | 0.2% | 10.0% | 0.2% | 16.37 | 46.7% | |
  | 9v9 | v3.12 | 87.5% | 0.2% | 2.2% | 9.8% | 0.2% | 10.0% | 0.2% | 16.38 | 46.7% | 5 |
  | 13v13 | v3.11 | 91.0% | 0.0% | 0.5% | 7.5% | 1.0% | 8.5% | 0.0% | 17.82 | 27.9% | |
  | 13v13 | v3.12 | 90.2% | 0.2% | 1.2% | 7.2% | 1.0% | 8.2% | 0.2% | 17.87 | 29.4% | 176 |

  7v7, 9v9 and 13v13 move by under 2 points: noise. **5v5 moves by about 6 points** (holder KO −6.0, turn limit +5.8), over the 4-point line. The release runs point the same way, on different seeds: after the sync with `main` (012-2's Cavalry fixes), v3.12's release run (v4.00.02+041, 1,000 games per format) against v3.11's latest (`results/v4.00.01/2026-12-11_release_release-v4-00-01`): 5v5 turn limit 26.9% → 33.6%, holder KO 70.8% → 64.0%; 7v7 15.5% → 15.8%, 9v9 11.1% → 9.4%, 13v13 7.7% → 6.3%. Before the sync the pair was 31.5% → 35.4% (v4.00.00 against v4.00.00+041). Two v3.11 runs 5 points apart show how much a release run moves between seed sets and between 012's builds, so the same-seed screen is the firmer number. Cause: Brain 11's use of the new option. A brain with `model.arcEmpty` 0 plays v3.12 exactly as v3.11 (the rule differs only by an action it never takes), so the whole gap is the bot firing or warming for hex centres. Which of the two drives it is likely the warm-up estimate (5v5 warms 37 more Arc Hits and lets 29 more lapse, but fires only 4 hex centres), not isolated. Raised as F041-1.

  Release runs (Brain 11 mirror on v3.12, 1,000 games per format, no errors, every game finished): v4.00.02+041 after the sync, turn limit 33.6% / 15.8% / 9.4% / 6.3%, all 63 checks passed; v4.00.00+041 before it, 35.4% / 15.7% / 11.8% / 5.6%. The first run's checks failed on `test_brain11.js` at 10 games: the "fortFlag 0 plays as Brain 10" check now reads v3.12, where Brain 11 also differs by `model.arcEmpty`. Fixed in the test (both settings off for that check), not in the bot.
- **Settings review (brain builds only):** `model.arcEmpty` (the only setting added; Brain 11's other settings are unchanged and play older presets exactly as before).
  - **Up/down/off:** it is an on/off switch; 0 is "off" (above values have no meaning). Off against on, same seeds: about 1 game in 5 plays differently at 5v5, 7v7 and 13v13 (1 in 100 at 9v9, where Arc Hit is nearly unused), with **no effect found** on results: 139 won, 147 lost and 3 drawn by the side with it on, a gap within the noise (F23). Kept: it is what the brief asked for, and the 5v5 shift above is visible only through it.
  - **Missing settings** (harder to prove than the list above): F041-1, how much a possible hex-centre pair counts in the warm-up estimate. Today it counts like a friend next to the target (`specMult`'s 0.5 per pair, at most 2), with no separate number to tune.
- **Known gaps:** - The bot never fires an Arc Hit (enemy or hex centre) into a unit ready to parry or Trample, so no reaction to a hex centre occurred in 4,800 screen games. The reaction rules are covered by `test_v312.js` and the invariants only.
  - Brain 7's lone-attack check reads a hex-centred swing as aimed at the first enemy it hits (no exact rule for "alone" without a target).
  - On v3.12 with Arc Hit armed, tapping an empty hex that is not a legal centre shows a reason and keeps the special armed. Before, it cleared the selection. Older rule sets are unchanged.
  - The 5v5 turn-limit rise (F041-1).
  - `test_v312.js` runs once per night only through the invariants test (`night=100`, which plays v3.12 hex centres); `test_v312.js` itself is `night=no`, as `test_v311.js` is.
- **Flags closed / opened:** none closed; opened F041-1 (ASK) in `flags/041.md`.
- **Pull request:** https://github.com/productofdefiance/Flagfall/pull/120

After merge, the design chat marks Game Laws 6.17's empty (and friendly) centre as built.
