# Brief 012 — Cavalry: Heavy and Light Cavalry, 9v9 and 13v13, the fort (rule set v3.11)

| | |
|---|---|
| Game version | **X** (a big new system; Cavalry is v4.00.00 unless another X merges first). Size only: the number is counted at merge (brief 031). Add `releases/012.json` with bump `X`, rules `v3.11`, brain as CLAUDE.md says, and `changelog/012.md` |
| Lane | Rules (also touches Units, UI, Bot and Lab) |
| Rule set | New preset **v3.11**, a copy of v3.10 (the newest on `main`) with four switches: `cavalry` (the cards, Vault, the spear ring, Trample, Pursuit, Charge, Breakaway, the mounted-unit rules, section 15's tiebreak), `fort` (section 12), `markWhereStands` (section 6) and `aimedReacts` (section 13). Every comparison in this brief is against v3.10. If the order changes, take the next free id and say so in the Report |
| Date | 19 Nov 2026; revised 1 to 4 Dec (version by size, Waits on, Screens on brief 039, three v4 checks, Brain 11); **rewritten 5 Dec 2026, revised again the same day after the red team's second look** (Project, `claude/redteam/2026-12-04_1630-ET_012-second-look/` and `…_1642-ET_012-second-look/`), after two red team reviews (Project, `claude/redteam/2026-12-04_0455-ET_012-design/` and `…_0514-ET_012-design/`) and the Editor's rulings, locked 5 Dec in the Game Laws (change log, 5 Dec); **final red team look** (Project, `claude/redteam/2026-12-05_0145-ET_012-final/` and `…_0159-ET_012-final/`) and the Editor's rulings on it, locked 5 Dec (change log, "5 Dec 2026 (final)"); no further red team round before the build |
| Goal | Heavy and Light Cavalry join the game with their traits, brace benefits and specials; 9v9 and 13v13 become playable; the fort, the rewritten Mark, the one-reactor rule, and Command for 9v9 and 13v13 go in (Game Laws 1.12, 2.1, 2.2, 2.7 (the 9v9 and 13v13 limits only), 2.9, 3.4, 3.8, 3.13, 4.2, 4.5, 4.6, 4.8, 4.9, 6.4, 6.5, 6.7, 6.9 to 6.12, 6.14 to 6.17) |
| Branch | Any branch your session may push to, started from `brief/012-cavalry` |
| Flags | F37 (set spear on a unit that leaves contact and comes back in one move): close it as **built in v3.9** (a move walks its route); keep a test that v3.9 on fires on leaving and coming back. Open new ones in `flags/012.md`. F20 keeps its double-knockout count (see Rules it touches) |
| Waits on | 011, 014, 017, 018, 025, 026, 028, 030, 031, 032, 033, 034, 035, 036, 038, 039, 040 |
| Order | **Bring main in first:** this branch is still based on main as of 19 Nov (main's `CLAUDE.md` and `tools/waits-on.js` are newer; the merge is clean). **Hold point:** after section 0, stop: paste its tests and the unchanged hashes in the Report and wait for the design chat's go before section 1. At the hold point, section 0's tests that need mounted cards (0.3, 0.5) run on a **test rule set** (v3.10 plus the two Cavalry cards as test cards, no Cavalry rules); they run again on v3.11 after section 2, and the Report shows both. 0.6's 9v9 and 13v13 hash lines are pasted with section 1's checks (v3.11 doesn't exist at the hold point). 039 (attack UI) is merged: build on it, no mid-build sync for it. 040 (fort flag, Brain 11) is merged: the bot this build teaches is **Brain 11**, `fortFlag` 400 (F040-2). **Build in this order:** section 0 (groundwork) first, tested on its own, then the hold point; then sections 1 to 15 (the engine, with section 0's screen facts); then the bot; then the measurements; Screens last |

## Context
Cavalry is the first new unit type since the board was built. Its cards were locked on 18 Nov (Unit Stats sheet, Test units rows 15–16). The Editor settled the gaps the Laws left on 19 Nov, and on 4 and 5 Dec, after two red team reviews of this brief, he locked twelve more rulings (Game Laws change log, 5 Dec) and nine decisions about this build (A to I below).

A second red team look (4 Dec) found no blockers; the Editor's answers to it are locked in the Game Laws (change log, "5 Dec 2026 (later)") and written in below.

A final look (5 Dec) found no blockers. The Editor's rulings on it are locked (change log, "5 Dec 2026 (final)") and written in below: Breakaway hits each enemy at most once and is aimed by his tap model (section 10); a Charge or Breakaway ride pays tackle like a move and shows it like a move; no Charge or Breakaway ends next to a flag holder's live spear; the spear limits only a rider that arrives and takes it.

Everything below is in the Game Laws. Where this brief and the Laws disagree, the Laws win: say so in the Report. If a case comes up that neither covers, raise an `ASK`; don't decide it.

**The Editor's decisions for this build (5 Dec):**
- **A.** No separate groundwork brief: the lab's lineups and squad rules, Random drawing only allowed cards, the 9v9 and 13v13 replay links and the keeper fixes are section 0 of this build, built and tested before any Cavalry rule.
- **B.** 5v5 and 7v7 stay foot only (Game Laws 2.1 unchanged). A 7v7 Cavalry playtest comes later, after Cavalry coaching (Roadmap).
- **C.** The bot's keeper in Cavalry squads (Bot minimum): the keeper pick is a brain setting, starting with the toughest foot unit; whatever kind of unit it is, the bot values it highly; the last foot unit is valued as that unit plus the flag; it joins attacks only when the flag isn't under threat (040's fort cost).
- **D.** Default zoom keeps 7v7's hex size on every format (Screens).
- **E.** Charge and Breakaway are built from the written description in Screens; the Editor judges them at the hands-on check; changes go in a small follow-up.
- **F.** Bot thinking time is measured with no pass mark during tuning; turns over 15 s listed; 30 s is the hard limit; the work cap stays at 10,000 positions (Bot minimum).
- **G.** `aimedReacts` is its own switch, measured on its own.
- **H.** Arc Hit on an empty centre (Game Laws 6.17, locked) is **not in this build**: it is its own small build, the first after this one (the Editor felt its absence in his games).
- **I.** Charge's and Breakaway's controls (sections 9 and 10) are built to be easy to adjust (widened to Charge, 5 Dec): the Editor judges them in real play and expects small adjustments after this build. So every number lives in the rule set, the aiming and tap logic sits in one small place in the code (the engine's legality and preview functions for each special, and one screen module), and the Report lists every judgement call, so each adjustment is a small follow-up, not a rebuild.

## Scope
In: section 0's groundwork; preset v3.11; the two Cavalry cards; Vault and the spear ring; Cavalry and zones; Trample; Pursuit and the Pursued status; set spear against Cavalry; Anti-Cavalry halving Cavalry Armor; Charge and Breakaway on 011's special system; the rewritten Mark; the fort; the one-reactor rule; mounted units never holding a flag; the last-foot-unit rule through 030's squad check; Cavalry only as a squad rule; 9v9 and 13v13 playable on 014's fields; Command for 9v9 and 13v13; screens; Brain 11 playing all of it; the measurements.

Out: any change to v3.10 or older presets; Cavalry at 5v5 or 7v7; Arc Hit on an empty centre (decision H); the 5v5 Command change (5v5 stays 10 and 6); Game Laws 2.7's tiebreak change (units lost still break a tie in v3.11: that change is its own build after this one); Pursuit at 10% or 0% (kept in reserve); set spear's fallback (double damage to Heavy Cavalry): measure only; icons for Charge or Breakaway (text only; Trample's swap and Pursuit's icons are 039's placeholders); horse archers or any other new unit; the zone layer (Ideas Log); a Command sweep at 9v9 and 13v13 (move-order tuning, after this build); the 13v13 lineups on the 9v9 field (the tripwire waits for Cavalry coaching).

## What to build

### 0. Groundwork (first; testable on today's cards and a test card list, before any Cavalry rule; then the hold point)
1. **Lab lineups and squad rules.** A lab matchup may name each side's lineup as a card list (`lineup_a`, `lineup_b`, checked by `squad.js`) and a squad rule (`squad`). Both go into the watch link and the game record, so every lab game replays on the board (`board_check.js` must pass). Where a rule set names default lineups for a size (v3.11's data: `lineups: { 9: [...], 13: [...] }`, section 3), the mixes `default`, `open` and `mixed` all read them, so the board's computer opponent, a lab order with no mix and the release run field the same squad; elsewhere `default` is `mixed`. A link plus `rules=v3.11` pins the exam; not in code, not in the brain. Test: for every new mix and squad rule, a lab row's link replays to the same game.
2. **Sim-only games replay too.** The watch link also carries rule switches turned off and numbers changed (as the lab's sim-only copies use them), so Measurement 1's "fort only" games and Measurement 4's equal-Command games open on the board. Today those rows read "not replayable"; after this, every lab row has a working link. From this build on, a board that meets a link field it doesn't know refuses the link and says so (boards already published drop unknown fields; they rely on the version warning).
3. **Random draws only the cards allowed** at that size and under that rule. With no mounted cards in a rule set the draw is exactly today's, so older presets replay. Test: no rider in a 5v5 or 7v7 draw on v3.11; the Random squad rule's Heavy Melee share at 5v5 and 7v7 within noise of v3.10 (today `legalise()` would swap each rider for Heavy Melee: 16% to 46%).
4. **9v9 and 13v13 replay links open** when the rule set has mounted cards (the same test `app.js` uses, `Squad.hasMounted`); `watch.js` `problem()` stops refusing them. With an older preset they stay refused.
5. **The keeper is never a mounted unit**, for every brain, on rule sets with mounted cards: `keeperOf` skips mounted cards, and with no foot unit left it returns none. The pick becomes a brain setting `keeperPick` with a numeric code (0 = the toughest foot unit, the starting value; other picks such as a Heavy Anti-Cavalry keeper or a Light Melee sweeper come later with bot styles). Older presets hash-identical. Test: on v3.11 no brain deploys or keeps a rider on its flag, in every lineup in this brief.
6. **Hash lines that play Cavalry.** `regress_engine.js` adds, for every preset with mounted cards, lines at 9v9 and 13v13 with the default lineups, played by `brain11` **named** (like `standard`, `kitB` today), 3 games each, as new lines so the old ones still compare and a later change of default brain can't move them. `brainhash.js` prints one line per preset and brain, so adding v3.11 doesn't change every existing line.
7. **Links and lab orders carry the new brain settings.** `watch.js` `brainFromSpec`, `bot.js` `GROUPS9` and `sims/brainhash.js` learn the new setting group for Cavalry knowledge and `keeperPick`; a test that a spec with each new setting replays.

**Built with sections 1 to 15, before the measurements (not part of the hold point):**
- **Screen facts come from the engine, in the engine phase** (not at Screens, where a missing fact would mean touching `engine.js` again, a new game key and another release run). The display-only event list and preview functions (039 §1.2) carry: a ride's route and the hexes counted; head-on; each hit on the way, with where the rider stood; Trample's swap hexes and damage; the hex where contact breaks and which rider pursues; a hex closed by a spear ring; a refused Charge line or Breakaway tap and why; where a warmed enemy rider can reach when tapped. Tested in `test_events.js`.

### 1. Preset v3.11
A copy of v3.10 with the four switches in the Rule set row. It becomes the newest preset. Every number lives in the rule set (`data.js`):
- **Command per format (2.9):** 5v5 and 7v7 stay `10` / `6`; `command9: 12`, `firstTurnCommand9: 7`; `command13: 16`, `firstTurnCommand13: 10`. Brief 035's `commandFor` reads them: add the keys, nothing else.
- **Turn limits (2.7):** `turnLimit9: 40`, `turnLimit13: 50` (035's `turnLimitFor`). 5v5 25 and 7v7 35 unchanged.
- **Deploy radius:** 3 at 9v9 and 13v13 (2.5).
- `trampleDamagePct: 25`, `pursuitDamagePct: 20`, `pursuitStamina: 1`, `cavArmorFactorVsAntiCav: 0.5`, `chargePerHex: 0.25`, `chargeMaxHexes: 3`, `chargeHeadOn: 0.5`, `breakawayMaxTargets: 3` (two ridden over plus the strike), and the default lineups (section 3).
- Minimum damage stays the rule set's `game.minDamage` (0.5, Laws 3.2) for every hit, special and reaction.

### 2. The cards (6.7, Unit Stats rows 15–16)
| | Heavy Cavalry (HC) | Light Cavalry (LC) |
|---|---|---|
| Icon | `heavyCav` ⏺ (already in `ICONS`) | `lightCav` ⊙ |
| UC | 2 | 2 |
| HP / Strength | 25 / 10 | 18 / 8 |
| Stamina / per hex / cap | 4 / 1 / 4 hexes | 4 / 0.5 / 6 hexes |
| Defence | Armor 3 | Dodge (room, 3.5) |
| Range | 1 (melee) | 1 (melee) |
| Trait | Vault | Vault |
| Marks | Yes, always | No; slips through enemy zones |
| Brace benefit | Trample | Pursuit |
| Class ability | (Heavy) | Evade (6.5) |
| Special | Charge | Breakaway |
| Mounted | Yes | Yes |

After a brace, Cavalry starts its next turn 1 Stamina down like every unit (4 → 3), through 013's modifier list. No accuracy penalty for Heavy Ranged against Cavalry.

### 3. Formats, lineups and squad rules (2.1, 2.2, 2.16, 4.8)
Brief 030 built the New game screen, the Lineup screen and one squad check (`board/squad.js`) that knows mounted units from the unit data. **Use them. Build no lineup screen, refusal or reason text of your own.**
- 9v9 and 13v13 become playable with v3.11 on 014's fields (Game settings enables them when the rule set has mounted units). **5v5 and 7v7 stay foot only** (2.1): Cavalry rows stay locked there (`Mounted units need 9v9 or 13v13`, F030-3).
- The two Cavalry cards go into the unit data as mounted, 2 UC.
- **Last foot unit (2.2, 4.8):** keep 030's check and wording (`Add one foot unit to hold your flag.`).
- **Cavalry only (2.16)** at 9v9 and 13v13: mounted units plus exactly one foot unit, both sides; proven on the real cards on every path (Lineup, Random, rematch, the watch link).
- **Random:** section 0.3; checked at every size and under every squad rule.
- **The computer's default lineups** (squad rule Open), in the rule set's data (0.1): 9v9 one HC, one LC, and HM, HA, HR, LR, LA (9 UC); 13v13 one HC, one LC, and HM, HM, HA, HA, HR, LR, LA, LM, LM (13 UC). 5v5 and 7v7 unchanged. Under any other squad rule the bot picks inside the rule through 030's mapping.
- The tiebreak's "fewer lost" (still in force in v3.11, see Out) counts UC (`beingsLost`), so a removed Cavalry unit counts 2. Confirm it in a test.

### 4. Mounted units and the flag (4.2, 4.6, 4.8)
- Cavalry never holds a flag: it can't deploy on its own flag hex, move onto it or swap onto it, and no rule ever moves it there (Trample never swaps a holder, section 7). Refusal reason: `Mounted units can't hold the flag`. Invariant: no mounted unit ever stands on a flag hex.
- Cavalry may pull an **empty** enemy flag from the goal zone, like any unit (4.6).
- No route crosses a flag hex, its own included (Vault never passes a flag, 4.9; Laws 2.11 lets foot routes cross their own empty flag: test that a rider's never does).
- Once every foot unit of a side is removed, that side can't hold its flag again (4.8). Add a test.

### 5. Vault and the spear ring (6.14, 6.15, 3.13, 1.12)
Cavalry may move over other units, friend or enemy, **except** Anti-Cavalry (HA, LA), Cavalry (either side) and a flag hex.
- A vaulted hex costs the same as an empty one (HC 1, LC 0.5) and counts as one hex toward the movement cap. A move must **end on an empty hex** it can afford in Stamina, cap and Command.
- **Contact is judged hex by hex along the route, hexes passed over with Vault included (1.12):** a unit **arrives** next to another the moment it reaches a hex next to it after one that wasn't; it **leaves** the moment it reaches a hex that isn't. Coming back doesn't undo either. Set spear (arriving) and Pursuit (leaving, section 8) both use this.
- **The spear ring (6.14):** a rider may not vault over an occupied hex that is next to an enemy braced Heavy Anti-Cavalry whose spear has **not yet fired**, wherever the rider starts, even next to the spearman. Occupied hexes outside that ring vault as usual. Once that spear has fired, its ring opens. So set spear only ever stops a rider on an empty hex, where the player sees it stand.
- **Set spear against Cavalry (6.15):** a rider that **arrives** on an empty hex next to a live spear takes 2 (not reduced by Dodge or Armor) and **stops there**. Moving along the ring while staying in contact never triggers it (a Light Cavalry already beside the spearman may slide to another hex of the ring freely). For the rest of the turn it may brace, warm up a special, or attack that spearman (a Light Cavalry may fire Breakaway at it as its strike); it may not move, swap, pull or attack anyone else. Evade is unchanged.
- **A spear fires once per brace (3.13):** one that fires in its own side's turn (on a Trample swap) stays spent until it braces again. A unit takes set spear damage once a turn: a rider that already took one and comes beside a second live spear takes no damage, isn't stopped, and that spear stays loaded (its ring stays closed). (The Editor has pinned this for a later look with the foot-unit tweaks; build it as written.)
- **Two live spears on one hex:** section 15's order picks which fires; the other stays loaded.
- **Leaving and coming back** in one move already takes the spear on v3.9 and later (routes). Keep a test (F37).
- **For Marks**, only the hex the rider comes to stand in counts (section 6). **Tackle** works as today (start hex to end hex), and for Charge and Breakaway rides too (start hex to where the ride really ends; sections 9, 10).
- **A spear and a Pursuit on the same step** (a hex that arrives next to a live spear and leaves a braced LC at once): the spear first (it acts before the unit can, 3.13), then Pursuit.
- **Which path:** a move names its destination; the engine takes the cheapest legal route (Stamina, cap, Command), then the one with fewer dangers, then a fixed default direction (Laws 2.11). No waypoints on moves. The move preview shows the route, the closed hexes, and where it stops and why. The bot names only destinations.
- Evade steps (LC) follow the same rules.

### 6. Mark, rewritten (3.8, behind `markWhereStands`)
Build Article 3.8 exactly as the Laws word it:
1. HM, HA and HC mark their six neighbouring hexes at all times; a braced HR does too. Light units never mark (Cover Fire's projected Mark aside, 3.14).
2. A unit **enters** an enemy zone when it comes to stand in a zone hex that turn by any means: moving, swapping, Evading, taking a hex after a kill, being swapped by Trample, or ending a special's ride there. A hex ridden over with Vault is never entered for Marks.
3. A unit that enters stops: for the rest of the turn it may attack, brace, pull or warm up a special, but not move or swap. Exceptions: Evade after an adjacent attack (6.5); a Charge stopped by a Mark strikes (section 9).
4. A unit that starts its turn in an enemy zone may step out and move freely, or shift 1 hex within the zone and stop; either way it stops again if it enters a zone hex later that turn. **An HC that starts in a zone and vaults to another hex of the same zone stops there** (6.14, 5 Dec): it counts as its one shift.
5. Light Cavalry slips through: enemy Marks never stop it (6.9).
6. A zone never blocks an attack.

**Foot identity check:** v3.11 with `cavalry`, `fort` and `aimedReacts` off must play v3.10's games exactly at 5v5 and 7v7 (a sim-only copy). It needs its own test, since `regress_engine.js` seeds by rule-set name: v3.10's seeds, 200 games per format with the default brain, 3 with each older brain. If any game differs, stop and raise an `ASK` with the example.

### 7. Trample (6.11, HC brace benefit)
When a braced HC is hit by an **adjacent melee attack** aimed at it (normal attack or special), on the **first such attack each enemy turn**:
- The hit lands first. If the HC is removed, nothing more: the attacker takes the hex as normal (3.6).
- If the HC survives, the attacker takes **25% of the HC's own Strength** (2.5), flat, no dice, not reduced by Armor or Dodge (3.4), and the two **swap hexes**. **If that damage removes the attacker, there is no swap.**
- **Both units arrive:** the swapped attacker counts as entering its new hex (set spear and Marks apply), and so does the HC (it can take a set spear at the attacker's old hex). Neither pays for the swap.
- **Trample never swaps a flag holder**, with the fort on or off (with the fort off, a holder that attacks a braced HC still takes Trample's damage); never onto or off a flag hex.
- **Only the unit an attack is aimed at can Trample** (section 13), whatever `aimedReacts` says: an HC in the side of an Arc Hit takes its hit with the shared brace reduction and nothing more, and keeps its Trample for the next attacker.
- A Light attacker may Evade afterwards, from its new hex, if it has the budget (6.5).
- Ranged shots and Reach attacks from 2 hexes never trigger it.

### 8. Pursuit (6.12, LC brace benefit)
The first enemy each turn to **leave contact** with a braced LC is **Pursued**:
- **Leaving is judged hex by hex (section 5, 1.12):** at the first hex it stands on or passes over (Vault included) that isn't next to the LC, during a move, a swap, an Evade, a Charge or a Breakaway alike. Coming back next to the LC later in the same move doesn't undo it. At that moment it takes **20% of the LC's own Strength** (1.6, so 1.5 on the half-point scale), flat, no dice, not reduced by Armor or Dodge. Hits it already landed stay; if Pursuit removes it, it does nothing more (its move or ride ends there).
- **Taking a hex after a kill counts as leaving.**
- **The fort (4.5): stepping onto or off its own flag never triggers Pursuit;** leaving contact anywhere else in the same move does. Examples: off the flag, next to a braced LC, back onto the flag: not Pursued; off the flag, next to the LC, then away to an ordinary hex: Pursued. Being swapped by Trample isn't leaving (6.12).
- **Leaving several braced LC:** it is Pursued once, by the LC section 15's order picks; the others keep their Pursuit for the next unit that leaves them. Leaving them one after another in one move: the first LC left Pursues (Pursuit strikes the moment contact breaks); the later one keeps its Pursuit (Laws 6.12).
- It starts its next turn **1 Stamina down**: a new entry in 013's modifier list. Standing rule: **source** an enemy LC; **effect** `pursued`; once per turn; **worst-case stack** brace tiredness −1 plus Pursued −1: a 3-Stamina foot unit starts on exactly 1 (the floor), Cavalry on 2. Second Wind cancels only the Light Ranged's own brace tiredness, never Pursued (3.14).
- Shown on the unit as status `Pursued` (−1 Stamina next turn) until its next turn starts.

### 9. Charge (HC special, 6.10, 6.17)
Built on 011's special system: warm up one turn (1 Stamina, gold ring), fire the next turn at the attack cost (1), no dice, multiplier on the finished hit.
- **The ride:** it starts from the hex the HC stands on and rides 0 to 3 hexes along one of the six straight lines (Vault allowed). **Marks and set spear stop it exactly as they stop any move:** at the first **empty** enemy zone hex on the line (a hex ridden over with Vault never counts), or on arriving next to a live spear. The HC may move normally **earlier in the turn**; only the ride counts toward the bonus.
- **Tackle (5 Dec):** a ride that leaves contact with an enemy Melee unit pays tackle exactly as a move does: its hex cost in Stamina and a hex of the cap, judged from the hex the ride starts in to the hex where it really ends. So a Heavy Cavalry next to an enemy Heavy or Light Melee rides at most 2 hexes (3 + 1 + the strike would be 5 Stamina). The lit end hexes and their multipliers count it; hexes it can't afford stay unlit; the Tackle badge shows on the unit it leaves (Screens).
- **The strike: any enemy next to the hex where the ride ends,** the player's choice, as after any move (a Mark never blocks an attack, 3.8). Stopped by a set spear: the spearman only (6.15). Only a rider that **arrives** and takes the spear is limited: an HC already next to the spearman when the ride starts, or one that already took a spear this turn, strikes any enemy next to `from`. **Never a flag holder:** a ride can't end next to a holder's live spear (1.16: the only strike would be the holder); that hex stays unlit, shorter rides on the same line stay legal, and the preview says why.
- **The action:** `{type: "special", uid, from, target}`. `from` is the hex where the ride **really** ends (the engine refuses a `from` beyond a stop, so the board and the bot can't disagree); `target` is any legal enemy next to `from`. There is no `marker` field: picking among several Marks no longer exists.
- **Multiplier:** 1 + 0.25 × hexes ridden (up to 3) + 0.5 if **head-on** (the target is the next hex along the same line, after at least one hex ridden). A Charge from a standing start (0 hexes) is ×1; **a Heavy Cavalry already stopped this turn (by a Mark or a spear) may still fire that way**, or not fire and warm up again later (an unfired warm-up lapses, 6.16). So ×1 to ×2.25; a full Charge (3 hexes and the strike) costs exactly 4 Stamina (from contact with an enemy Melee unit, tackle limits it to 2 hexes).
- Damage: the normal hit from `from` (Strength, Support, the target's Armor or Dodge, Brace and its benefits), no dice, × the multiplier, rounded to the half, at least the rule set's minimum (0.5).
- If the target survives, the HC stays on `from`; if it dies, the HC takes the hex (3.6; set spear on arriving applies).
- A braced HC target triggers Trample as normal.

### 10. Breakaway (LC special, 6.17; decision I: built to be adjusted after play)
Also on 011's system. **It plays as a move followed by an attack, committed as one action.**
- **The ride, tap by tap (the Editor's model, locked 5 Dec):** tap Breakaway and the rider's range shades, as for a move (it starts from the hex the LC stands on; the LC may move normally **earlier in the turn**). The player taps in order:
  - **Enemies.** Every enemy tapped is ridden over **except the last, which is the unit it strikes**; tapping another enemy turns the previous target into one ridden over. At most three enemy taps: up to two ridden over plus the strike (`breakawayMaxTargets`). Only an **enemy Melee or Ranged unit** can be ridden over, never one standing next to a live spear (its hex is in the ring). **Cavalry and Anti-Cavalry can only be the strike**, so tapping one ends the taps. A flag holder is never offered.
  - **Each enemy is hit at most once:** a unit already tapped can't be tapped again (it greys out), and the struck unit is never one ridden over.
  - **Empty hexes** are waypoints: they steer the path, and they never end the taps.
  - **Undo** steps back one tap.

  After each tap the shading shrinks to where the next tap can reach, **keeping back the strike's cost** and counting tackle. After each enemy tap the screen shows both where the rider would land if the player confirms now and the shading for a further tap.
- **The landing:** the game fills the path through the taps in order and lands the rider on a hex next to the target, chosen as any route is: the cheapest (Stamina, cap, Command), then the one with fewer dangers, then the fixed default direction (Laws 2.11). It is shown before the player confirms. A waypoint next to the target lands the rider there (it is the cheapest), so the player can always choose the landing. The path **never vaults an enemy that wasn't tapped** (so the hits are exactly the ones chosen); friendly units are vaulted freely.
- **A strike is always required (1.16):** the last tap is always the target. A target with no hex beside it where the rider can legally land isn't offered, and the preview says why. Striking from where it stands (no ride): tap an adjacent enemy first; the rider lands where it stands.
- **Tackle:** the ride pays tackle like a move (section 9), from the hex it starts in to the landing; the Tackle badge shows on the Melee unit it leaves, as in the move preview.
- **Spears (6.15):** a rider that **arrives** next to a live spear takes it and stops, so such a hex can only be the landing, and only when the target is that spearman: the filled path never passes an empty hex next to a live spear on the way; the game never picks such a landing for another target; a waypoint on one leaves the spearman as the only target. A rider **already next to the spearman** when the ride starts, or one that already took a spear this turn, is not limited: it slides along the ring freely and strikes any enemy it can reach. **A Breakaway never ends next to a flag holder's live spear** (the only strike would be the holder).
- **The action:** `{type: "special", uid, taps: [hexes in order], target}`: `taps` holds the waypoints and the enemies ridden over, in order; `target` is the last enemy tapped; the engine computes the landing from them in 2.11's fixed order, so the board, the bot and a replay always agree (refuse an action whose taps or target break a rule above). Saved matches, lab records and the watch link carry it; `actionsHash` includes it.
- **Hits:** each enemy ridden over takes ×1 as the rider passes: the normal adjacent hit on that unit, counted as if the rider stood on the last hex before it on the path that was empty when the ride began (a unit ridden over and removed a moment earlier doesn't make its hex count; its Dodge room and Support from there), no dice. **None of them reacts** (section 13, whatever `aimedReacts` says), and none loses its parry. A unit removed on the way doesn't stop the rider, and the rider never takes its hex. Then the struck unit takes ×1 (it may react: parry, Trample). Then Evade (6.5), except after killing the struck unit (the LC takes the hex and its turn ends, 3.6).
- **Pursuit** during the ride: section 8, hex by hex.
- The bot's own candidates are short (Bot minimum); the player's aren't limited.
- 1 to 3 times in total, the Editor's guide (6.16.2). What's left after the strike is the Evade budget (6.5).

### 11. Anti-Cavalry against Cavalry (3.4)
Both Anti-Cavalry units halve a Cavalry unit's Armor on their attacks (normal, Reach, Skewer, Javelin): HC's 3 counts as 1.5. Reactions are unaffected (they ignore Armor anyway).

### 12. The fort (4.5, behind `fort`)
No brace benefit works against a unit **entering its own flag hex, holding it, attacking from it or leaving it**. A braced enemy keeps only the shared brace reduction on hits it takes. So:
- no set spear on a unit stepping or swapping onto its own flag;
- against a holder's attacks from its flag: no parry, no Trample, Weave doesn't double Dodge, Fend doesn't remove Support;
- no Pursuit on a holder stepping off its flag.
- **A reaction that can't fire against a holder isn't used up** (5 Dec): the target keeps its parry or Trample for the next attacker that turn.
- Tackle and **every Mark** still apply, Cover Fire's included.

The previews say why a reaction doesn't fire (as a chip in 039's style, see Screens). This changes 5v5 and 7v7 play, so it's measured on its own (Measurement 1).

### 13. Only the aimed unit reacts (1.12, 6.16, behind `aimedReacts`)
When one attack hits several units (Arc Hit, Skewer, Breakaway, and any future multi-hit special), **only the unit it is aimed at can react against the attacker** (parry, Trample). Every unit hit keeps the brace effects that only reduce its own damage: the shared 2 less, Weave's doubled Dodge, Fend. **A hit on a unit that isn't the aimed one never uses up its parry or any other reaction** (today's engine spends the parry of every adjacent braced Heavy Melee a special hits: change that under the switch).
- **Arc Hit:** the aimed unit is the one in the centre; if it has no reaction ready, nobody reacts (the Editor, 5 Dec: aiming at an unbraced centre beside a braced Heavy Melee is a fair tactic).
- **Trample and Breakaway always follow this rule**, even in a copy with `aimedReacts` off: the switch only governs the foot specials, so their effect on the foot game can be measured.
- Older presets keep today's behaviour (any adjacent braced unit hit can parry, one parry per action). This changes 5v5 and 7v7 play (Arc Hit's side units no longer parry), so it has its own switch (decision G).

### 14. (Arc Hit on an empty centre: not in this build)
Locked in Game Laws 6.17 and built in its own brief, the first after this one (decision H). Nothing here.

### 15. Two reactions of the same kind (1.12)
When two reactions of the same kind could fire on one unit (two set spears, two Pursuits): the reacting unit with **more HP left** fires; if equal, the one with **higher base HP**; then the **lower unit number** (Heavy Anti-Cavalry 1 before 2); then the **order of the cards in the rule set**. It never ties. The others stay ready. **Under `cavalry` only:** older presets keep today's order (the first spearman in unit order fires), because this changes foot play where two spears could fire.

## Screens
**Look and layout come from 039's approved Cavalry frames** (brief 039 §9, Approved UI v10 frames 25 to 33, `briefs/img/039/v10-25.png` to `v10-33.png`) and its components and helpers (`chargeAim`, `breakawayAim`, `trampleAim`, `pursuitBadge`, `ride`, `trample`, `pursuit` in `fx.js`). Wire them to the engine's facts (section 0's screen facts). The normal Cavalry attack uses 039's lance line. Where a frame and this list disagree on look or wording, the frame wins; 039's conventions hold (no sentences while aiming: short chips and icon badges). Frames 27 and 28 show a ride over a Light Anti-Cavalry, which Vault forbids; they illustrate the look only. Every number shown comes from the engine. No new icons.

**Default zoom (decision D):**
- On a phone, **9v9 and 13v13** open with hexes at **7v7's default size** (about 54 px at 393 wide), so they keep HP numbers and the attack graphics at their approved size. 5v5 and 7v7 are unchanged (5v5 keeps brief 025's bigger hexes). Zooming all the way out shows the whole field (smaller hexes, icons only, as today, brief 018).
- The match opens on **your own half**; in hot-seat it moves to the side whose turn it is.
- **During the bot's turn the field pans to each attack before it plays**, so nothing happens off-screen. Two actions that 039 would play at once but can't both be in view play one after the other.
- Units off-screen show on brief 025's edge pill.
- `test_phone.js` adds 9v9 and 13v13 cases at 393 × 665.

**The three new interactions (decision E), each on an existing pattern:**
- **Charge:** tap Charge; the hexes where a ride can really end light up along the straight lines (a ride stops at the first empty enemy zone hex or on arriving next to a live spear, so hexes beyond a stop don't light; a hex next to a holder's live spear stays unlit; tackle is counted), each with its multiplier (`×1.75`); lines it can't fire stay unlit, with the reason on tap. Tap one; the enemies next to it light up as targets, head-on ones marked (`×2.25 head-on`); tap one, then confirm (017's two-tap confirm).
- **Breakaway:** tap Breakaway; the range shades as for a move. Tap enemies and empty hexes as section 10 says; the shading shrinks after each tap, the route draws with each ridden-over hit's damage, and the last enemy tapped shows as the strike with its damage and the landing hex beside it. Tap another enemy to ride over that one instead; Undo, a waypoint and the target again to move the landing; tapped units grey out. Then confirm (017's two-tap confirm); then the Evade step.
- **Tackle on rides:** both previews show 017's Tackle badge on the Melee unit the ride leaves, with its key line, and their lit or shaded hexes count its cost, exactly as the move preview does.
- **Closed hexes:** the move preview marks hexes closed by a spear ring, and where a rider will stop on a spear.

**What each screen must tell the player** (wording as chips in 039's style):
- **Tokens:** ⏺ and ⊙ from `ICONS`, drawn by the skin. A Cavalry token reads as one unit taking 2 UC.
- **Lineup and New game:** 030's screens (section 3).
- **Unit card:** Trait `Vault: rides over other units, never over Anti-Cavalry, Cavalry or a flag`. HC: `Mark`, brace `Trample`, special `Charge`. LC: `Slips through zones`, brace `Pursuit`, class `Evade`, special `Breakaway`. One line each, numbers from the rule set.
- **Status chip:** `Pursued` (−1 Stamina next turn), from the engine's state.
- **Move preview (Cavalry):** the route with vaulted hexes marked; closed hexes; where it stops and why (a Mark, a spear: −2); a Pursuit it will take.
- **Attack preview:** Trample (the damage and the swap hex, with 017's "where you'll stand" marker and any danger there); Anti-Cavalry's halved Armor; the fort and the one-reactor rule (why a reaction doesn't fire).
- **Charge and Breakaway previews:** as above, with exact damage (no dice).
- **Compound cases** (a ride stopped by a Mark or a spear, a Charge kill that takes the hex, Trample or parry answering a special, Trample that removes the attacker, a swap into a spear, Pursuit in the same move as a spear or a tackle) **play the existing pieces in Article 1.12's order, one beat each.** Raise an `ASK` only where that rule doesn't settle it.
- Desktop gets the same behaviour in its own layout. List every judgement call in the Report.

## Rules it touches
Each becomes a test on v3.11 where it applies.
- Vault: over friends and enemies; never over HA, LA, HC, LC or a flag; cost and cap per vaulted hex; can't end on an occupied hex; never crosses a flag hex, its own included.
- The spear ring: a rider can't vault an occupied hex next to a live spear, from anywhere, including from next to the spearman; the ring opens once the spear has fired; outside the ring vaulting is unchanged.
- Set spear (3.13, 6.15): fires on arriving (hex by hex), stops a rider on an empty hex; sliding along the ring in contact never triggers it; 2 not cut by Dodge or Armor; what a stopped rider may do (including an LC's Breakaway at the spearman); once per brace (a spear fired in its own side's turn stays spent); one spear per unit per turn (a second live spear after one taken: no damage, no stop, stays loaded); two live spears: section 15's order; the fort on stepping onto a flag; leaving and coming back fires on v3.9 and later (F37).
- Mark (3.8): HC stops on the first empty zone hex; LC never stopped; entering by swap, Evade, taking a hex, Trample swap; starting in a zone; the HC vault within a zone stops; warm-up allowed after stopping.
- Trample: first adjacent melee attack aimed at it per enemy turn; not ranged, not Reach; HC removed → attacker takes the hex; both units arrive (spear, Mark); damage removes the attacker → no swap; never swaps a holder (fort off: damage, no swap); LC attacker Evades after; side of an Arc Hit → no Trample and Trample not used up.
- A spear and a Pursuit on one step: the spear first, then Pursuit.
- Pursuit: hex by hex, at the first hex out of contact, in moves and rides; coming back doesn't undo it; hits landed stay; removed → nothing more; kill step counts; stepping onto or off its own flag doesn't, leaving elsewhere in the same move does; one Pursuit per unit (section 15's order), the others stay ready; left one after another, the first left Pursues; damage and −1 Stamina; floor; Second Wind doesn't cancel it; not on a Trample swap; not on a holder leaving its flag.
- Charge: `from` must be where the ride really ends (refused beyond a stop); bonus per hex up to 3; head-on needs a ridden hex; standing Charge ×1, also for an HC already stopped this turn; moved earlier, ride counted only; stopped by a Mark at the first empty zone hex (strike any adjacent enemy); stopped by a spear (the spearman only), but an HC already next to the spearman or one that already took a spear isn't limited; never a holder: a ride can't end next to a holder's live spear (that hex unlit, shorter ones legal); tackle from the start hex to where the ride ends (from contact with an enemy Melee unit at most 2 hexes); target survives / dies; braced HC target → Trample; no dice; rounding; minimum 0.5.
- Breakaway: every enemy tapped is ridden over except the last, which is struck; up to two ridden over, Melee and Ranged only, never one next to a live spear; Cavalry and Anti-Cavalry only as the strike (tapping one ends the taps); no unit tapped twice, the struck unit never one ridden over; empty hexes are waypoints; the landing is the 2.11 route's hex next to the target, and a waypoint next to the target lands there; a strike always required (a target with no legal landing isn't offered); Undo; striking from where it stands; friends free; the filled path never vaults an untapped enemy and never passes an empty hex next to a live spear; a landing next to a live spear only when the target is that spearman; a rider already beside the spearman, or one that already took a spear, not limited; never a landing next to a holder's live spear; tackle from the start hex to the landing; moved earlier allowed; ridden-over hits from the last hex empty as the ride began; no reactions and no parry used up by those ridden over; a kill on the way doesn't stop it; strike Cavalry and Anti-Cavalry allowed, never a holder; Evade after, not after a kill; Pursuit mid-ride.
- Anti-Cavalry halves Cavalry Armor on every attack type; reactions unchanged.
- Mounted: no deploying, moving, swapping or being swapped onto a flag; may pull an empty enemy flag; at least one foot unit in a lineup; a side with no foot unit can't hold its flag. **Pulls are proven by scripted tests** (Brain 11 rarely leaves a flag pullable, so bot games may show almost none).
- The fort: no parry, Trample, Weave or Fend against a holder's attacks; no spear stepping on; no Pursuit stepping off; unfired reactions not used up; tackle and every Mark unchanged; the shared 2 less still applies.
- One reactor: Arc Hit's side units, Skewer's second hit and Breakaway's ridden-over units never react and never lose their reaction; an unbraced Arc Hit centre means nobody reacts; each keeps its damage-reducing brace effects; Trample and Breakaway follow it with the switch off; older presets unchanged.
- Contact hex by hex: an LC sliding along a spear's ring from beside the spearman takes nothing; a unit that leaves a braced LC and comes back is still Pursued; off the flag, next to a braced LC, back onto the flag: not Pursued.
- The tiebreak (section 15), under `cavalry` only: steps 1 and 3 on v3.11's cards; steps 2 and 4 on a test card list (with v3.11's cards they can't differ: both spears are Heavy Anti-Cavalry, both Pursuits Light Cavalry); and on an older preset two braced spears still fire in today's order (the first spearman in unit order), a test that fails if the tiebreak leaks.
- Command and turn limits per format; the tiebreak counts a Cavalry unit as 2 lost.
- Double knockout (F20): count actions that leave both sides with a win condition over the bot-minimum games. Expected 0, and why (both red teams): every reaction needs a living unit on the reacting side, and no special or Cavalry reaction can bring a flag down. The count is a guard.
- The turn-1 design rule (014's test) passes with the Cavalry cards: LC reaches 7 (6 + 1), under the gaps of 10 and 12.

## Bot minimum
**Brain 11** (brief 040: Brain 10, that is Brain 8 plus the work cap, plus the fort flag) learns Cavalry. Put its Cavalry knowledge on **brain settings of its own** (not on the rule switch), so the comparison below can switch it off and the settings review can test it. On every older preset it and every other brain play exactly as before. Adding Cavalry play to Brain 11 needs no new brain number; changing any setting it uses on older presets does. If the build needs a new brain anyway, say why.

**What it must do:**
- Moves with Vault; reads the spear ring and avoids live spears unless the gain is worth the 2 and the stop; uses LC's slip through zones.
- Warms up Charge when a good line is likely open next turn and fires for the best multiplier; plans Breakaways over the softest enemies (Ranged, Light) within reach.
- **Keeps its candidate list short**, as part of teaching it, not tuning the cap: Cavalry's special candidates count against the work cap; Charge and Breakaway candidates are built **in the activation menu** (`activations5`), as warm-up-then-move already is (`plan5.warmMoves`, 4): from the rider's own hex and from its **best few move hexes**, a new brain setting starting at 4, never every hex in its move menu; at most **12 candidates per special per starting hex** (Breakaway: strike targets in reach, the cheapest taps through at most two soft enemies, the landing the engine picks plus one waypoint-chosen landing per target; Charge: the best end hexes and targets). That is about (1 + 4) × 12 = 60 per rider per plan, adjusted only if the thinking-time numbers say so. The planner's search itself is unchanged (it orders ready-made activations), so Brain 11 on older presets can't move. Report menu positions by unit type and milliseconds per position by format.
- Braces HC where enemy melee is likely to hit it (Trample) and LC where enemies will want to leave it (Pursuit); counts both when attacking or leaving braced Cavalry; counts the one-reactor rule when aiming multi-hit attacks.
- Counts enemy Cavalry reach (Vault, Charge lines, a warmed special) in its threat estimate.
- Knows the fort (keyed on `fort`, with its own 5v5 and 7v7 numbers: holder attacks on braced units, before and after).
- **The keeper (decision C):** the keeper is never a rider (0.5); the pick starts at the toughest foot unit (`keeperPick`); the bot values its keeper highly whatever kind of unit it is (in Cavalry only it is the one foot unit, which may be Light); the last foot unit is valued as that unit plus the flag; the keeper joins attacks only when the flag isn't under threat (040's fort cost).
- **Older brains** (a player can pick any) must finish v3.11 games at 9v9 and 13v13 with no illegal action (0.5 fixes their keeper; the night checks prove it).

**Proof, on v3.11** (400 seeded games per format unless said: balanced 9v9 and 13v13 with the default lineups, plus a Cavalry-heavy 9v9: HC, HC, LC + HM, HA, HR; both sides Brain 11):
- **It plays Cavalry better than without the knowledge (the bar):** Brain 11 against itself with its Cavalry settings off (riders played like foot units), default lineups, **1,000 games per format** (overnight), sides swapped half the time. **Pass:** the taught side's share of decisive games (not ended on the turn limit) is more than 2 standard errors above 50% in each format (about 53% at 1,000 decisive games); print the number of decisive games and the tiebreak wins apart. **Near miss:** if a format lands within 1 standard error under the line, run 1,000 more games there before calling it. In the Report, say beside the bar that it shows the taught bot beats one that plays riders as foot units, not that it plays Cavalry well (the rates carry that).
- **Rates, reported per game:** Charge fired in at least 1 of 4 HC appearances; average Charge multiplier at least ×1.5; under half of warm-ups lapsing unfired; at least 1.5 hits per Breakaway; braces made with an enemy in reach; vault moves; Trample and Pursuit counts (they also count the opponent's mistakes, so they report, not judge).
- **What holds the pull request in Draft:** only the bar above, an illegal action or an unfinished game, and a side-turn over 30 s. The rates are reported; one that misses raises an `ASK` with the numbers and example seeds, and doesn't hold the build.
- No illegal action; every game finishes.
- Per special: warmed, fired, lapsed, kills, average damage; Charge's share head-on and full.
- 040's `holder_sorties` (join, threatened, free) at 9v9 and 13v13; for games after a side lost its last foot unit, the flag damage taken and how those games ended; how often a side lost its keeper, by keeper type. Raise `ASK`s, don't tune here.

**Bot thinking time (decision F; a v4 check):** measured, **no pass mark during tuning**.
- Formats and squads: 9v9 and 13v13 with the default lineups, Foot only, Light only, Cavalry only and Random (200 games each); 7v7 from the release run.
- Report: median, 95th percentile, worst, the share of side-turns over 3 s, 10 s and 15 s, and how often the work cap bit and how far the search stepped down; whose turn the worst was.
- **Side-turns over 15 s:** the count, and the 20 slowest listed with seed, turn and a watch link; the worst is played again three times to confirm it.
- **30 s is the hard limit:** any side-turn over it keeps the pull request Draft and raises an `ASK` with those links. Don't cut the search to pass.
- **The work cap stays at 10,000 positions.** Its cost with Cavalry: Brain 11 against the same brain with `plan5.workCap` 0, balanced 13v13 and the Cavalry-heavy 9v9, **same seeds**, 200 games per side: report how many games differ at all and the win share among those (tiebreak wins apart).
- Give the Editor a watch link to the slowest 13v13 turn to time on his phone. If a watch link can't open at a given turn today, add a turn field (`t=`) so it can.

**Squad rules at the new formats:** 100 seeded set-ups per squad rule (Open, Light only, Heavy only, Foot only, Cavalry only, Random) at 9v9 and 13v13: the bot's lineup legal every time, every match played to its end; Cavalry only on its own line.

Settings review for the new settings.

**Two tiers of lab runs** (about two nights of lab time per full pass): after each change to the bot, rerun only the bar comparison and the thinking-time runs (during tuning a 200-game screen per format may stand in for the bar; the 1,000-game bar runs on a candidate final bot); everything else once, at the end, on the final bot.

## Measurements
On the lab (brief 008), Brain 11, overnight, same seeds on every rule set; 1,000 games per side unless said.

**Noise (replaces "8 points"):** with 1,000 games per column, two independent columns differ by noise up to about 5 points for a share near 50% (the first mover's share), 4 for a share near 20% (turn-limit games), 2 for a rate near 5% (holder KO). A head-to-head at 400 games is ±5 points around 50%. Same seeds narrow it. "Gap" means a difference in share (or wins minus losses, said so).

1. **What the foot game gained or lost**, at 5v5 and 7v7. The full baseline table (holder KO, pull KO, TKO, tiebreak win, draw, ended on the turn limit, games with a pull, average turn, first mover's share of decisive games) in three columns, each step one change: **v3.10 · v3.11 with only `fort` on · v3.11 (plus `aimedReacts`)** (the middle one a sim-only copy, replayable by section 0.2; Cavalry plays no part at these sizes). Also per game: reactions the fort blocked (parry, Weave, Fend, spear stepping on, Pursuit stepping off); side reactions `aimedReacts` removed; and how many games differ between the last two columns at all (bots rarely parry an Arc Hit, so this column may read as noise: `aimedReacts` is proven by scripted tests and the Editor's hands-on check, not by this table); holder KO rate.
2. **The Cavalry formats.** The same table at 9v9 and 13v13, plus first contact, the first mover's share, Light units removed per game, **the earliest KO turn and the first turn a flag is pulled** (an LC can reach an empty flag's goal zone on turn 2 at 9v9: the Editor tracks it), and a Cavalry-only reading.
3. **Is a Cavalry unit worth 2 UC?** Head to head at 9v9 and 13v13: the default lineup against the same lineup with the HC swapped for HM + LM and the LC for LR + LA. Sides swapped half the time. Win share. (All foot against Cavalry-heavy is the balance study after coaching.)
4. **First-turn Command** (the Editor's question, FD49-1): at 9v9 Command 12 and 13v13 Command 16, first-turn Command as this brief sets it (7, 10) against equal to full Command for both sides, 1,000 games each: the baseline table and the first mover's share. The Command sweep itself goes to move-order tuning.
5. **The watch-list** (Ideas Log, Cavalry):
   - LC reaching backline Ranged: attacks on Ranged per game, and on which turn;
   - HC landing behind a line: moves that end past an enemy Mark by vaulting;
   - set spear: riders hit per game, routes changed by spear rings, Breakaway targets refused by a spear, how often an HC ends its turn next to a braced HA (evidence for the fallback, the Editor's call);
   - Trample: swaps per game, swaps into a set spear, attackers removed by it;
   - Pursuit at 20%: units Pursued per game, damage, units removed, Stamina taken away (say plainly if 20% looks too strong);
   - pulls by Cavalry; sides that lost their last foot unit;
   - games where one side braced three or more Heavy Anti-Cavalry in one turn, and how they ended (the spear line as a counter to Cavalry);
   - specials fired per game by unit type, Charge and Breakaway next to the six foot specials.

## Housekeeping
- **The release run plays the new formats** (the Editor, 1 Dec): when the newest rule set has mounted cards, `sims/lab/plan.js` adds `9v9` and `13v13` matchups using the `default` mix (0.1), Brain 11 against itself, 1,000 games each, the same recipe every version. Report how long the release run took before and after, per part; each part must stay inside the play job's limit (about 350 minutes).
- `CLAUDE.md`, Game version history: add `v4.00.00 = Cavalry (brief 012)` once built.
- `releases/012.json` and `changelog/012.md`. No version number anywhere in the pull request.
- The design chat updates the Unit Stats sheet (rows 15–16) after merge.

## Must not change
- Every existing preset, v3.10 included, plays and replays identically (paste the hashes).
- Every brain plays every existing preset exactly as before.
- Saved matches from older rule sets load and replay.

## Checks before opening the pull request
- Every check in `README.md` passes; `regress_engine.js` hashes for every preset before v3.11 match main; the new 9v9 and 13v13 lines are pasted.
- The foot identity check (section 6).
- New `test_v311.js` in the checks.
- `test_invariants.js` covers v3.11 with legal 9v9 and 13v13 lineups (with `size`), Brain 11 in a share of the games, and these invariants: no two units on a hex; no unit stopped on an occupied hex; no mounted unit on a flag hex; no vault over a closed hex; no unit Pursued twice a turn; one Trample per action; a refused Charge line never offered; Stamina never below the floor at turn start; HP in half points.
- **The Stamina floor check fails when the stack before the floor goes under it** (today it reads Stamina after the floor, so it can't fail: a red team added −9 and it still passed); the Report prints the worst stack per card.
- The "no 'being' on screen" check covers the new text.
- `test_squad.js` covers the real Cavalry cards: every squad rule × every size × a short, full, over-cap, no-foot and forbidden-unit lineup, and Random.
- `watch.js` `actionsHash` includes the new action fields (`from`, `taps`), so two Breakaways with different taps never hash the same.
- **Night checks** hold Cavalry: invariants at 9v9 and 13v13 with Cavalry lineups (at least 20 games per format; print the count), each brain a player can pick 1 game per format with the squad rule rotating by brain, and Brain 11 under all six squad rules; report the night job's time in the pull request (its limit is 120 minutes).

## Three v4 checks before merge
This is the first X build, so it carries three checks no YY build does (the Editor, 27 Nov).
1. **Bot thinking time at 9v9 and 13v13** (Bot minimum): measured and reported; any side-turn over 30 s keeps the pull request Draft.
2. **A night of full checks on the pull request.** When the build is otherwise ready, add the label `full checks` and paste the result in the Report. A failure is fixed before the pull request leaves Draft.
3. **A red team review before merge.** Not yours to run: the Editor opens a red team chat on the pull request once it is out of Draft. Start the description, under "Before you merge:", with `Red team review, then the hands-on check`.

## The Editor's hands-on check
First, set-up: New game, 9v9, squad rule Cavalry only, pick your lineup: the foot rows lock once one foot unit is in, and Start match is refused with no foot unit. Random at 13v13: straight to deployment with a legal squad. Random at 7v7: no riders, an ordinary squad. A 5v5: the hexes are as big as before.

Then one 9v9 on the phone against the bot, with one HC and one LC. Check the hexes are the size you know from 7v7, and the field pans to each bot attack.
1. Try to move a rider onto your own flag: refused, with its reason.
2. Vault the HC over a friend; see a move stop on a zone hex.
3. Find a braced Heavy Anti-Cavalry with a unit beside it: the move preview shows that hex closed to vaulting. Step a rider onto an empty hex next to the spear: it takes 2 and stops. Then send a second unit in: the ring has opened.
4. With an LC already beside a braced spear, slide it to another hex next to the spear: no spear. Next turn, fire a Breakaway from beside it at a unit other than the spearman: allowed.
5. Warm up and fire a Charge down 3 hexes into a target head-on: the preview shows ×2.25. Charge along a line that crosses a Heavy enemy's zone: the ride stops at the first zone hex, and you choose who to strike there. Aim a Charge at a braced Heavy Anti-Cavalry holding its flag: the hex beside it stays unlit, shorter hexes on that line stay lit. With your HC next to an enemy Heavy Melee, see its Charge reach drop to 2 hexes, with the Tackle badge.
6. Warm up and fire a Breakaway: tap one enemy, a second, then a third as the target, watching the range shrink and the landing appear beside the last; Undo, tap a waypoint and the target again to move the landing; try to tap a unit you already rode over (it shouldn't be offered); strike; Evade. Note what feels wrong: Charge's and Breakaway's controls are expected to get small adjustments after this build.
7. Brace the HC next to an enemy and watch Trample swap them; brace the LC and see an enemy turn Pursued, and start its next turn 1 Stamina down.
8. Check a Heavy Anti-Cavalry's attack shows the HC's Armor halved (3 → 1.5).
9. Let the bot's riders come at you: its Charge, Trample and Pursuit on your units; tap a warmed enemy HC to see where it can reach.
10. Note the first turn your flag comes under real threat from a rider.

Then one 7v7:
- attack a braced Heavy Melee from your flag with your holder: no parry;
- step onto your flag past a braced spear: no spear;
- fire an Arc Hit at an unbraced enemy standing next to a braced Heavy Melee: both are hit and nobody parries (is that what you want?).

Then one Cavalry-only game at 9v9: what happens when your foot keeper falls.

Last: time the bot on the slowest 13v13 turn from the Report's watch link, and play a few turns of 13v13 as a game (token size, tapping, numbers).

## Report back
- Section 0's tests, before the Cavalry rules.
- The tables in Measurements 1 to 4, and the watch-list numbers.
- The bot-minimum comparison and rates, the thinking-time table with every turn over 15 s, the work cap's cost, and the squad-rule counts.
- The result of the night of full checks.
- The double-knockout count.
- Every judgement call on screens, and every place a frame and this brief disagreed.
- Any `ASK` raised for a case the Laws don't cover.

---

## Report
*Filled in by Claude Code.*

### Hold point: section 0 (groundwork), 5 Dec
Branch `claude/elegant-mccarthy-yu8hbr`, started from `brief/012-cavalry` with `main` merged in (clean); `waits-on --brief 012`: all 17 merged and in the branch. Pull request #111 (Draft). No Cavalry rule is built yet; v3.11 doesn't exist.

**The test rule set.** `test-cav`: v3.10 plus the two cards from section 2's table as test cards (HC 25/10, Armor 3, Stamina 4, cap 4, Mark; LC 18/8, Dodge, Stamina 4, 0.5 per hex, cap 6, Evade; both mounted, 2 UC), with **no trait, brace benefit or special** (so nothing of Vault, Trample, Pursuit, Charge or Breakaway plays), and section 3's default lineups. It lives only inside `board/tests/test_groundwork.js` (pushed into the test's own copy of the presets), never on the board. The same test re-runs on every preset with mounted cards, so after section 2 it runs on v3.11 too.

**What section 0 does (what a player or the lab will notice)**
- 0.1 A lab matchup can name each side's lineup (`lineup_a`, `lineup_b`) and a squad rule (`squad`); the watch link carries them (`ln=`, `ls=`, `squad=`), the game record has a `squad` column, and the lab's plan step refuses an illegal lineup before the run starts, with squad.js's own words. Where a rule set names default lineups (`lineups: { 9, 13 }`), the mixes `default`, `open` and `mixed` field them; elsewhere `default` is `mixed`. The lab's own default stays `mixed` (it reads the lineups too), so no older order's links change.
- 0.2 Sim-only games replay: switches turned off and numbers changed ride in the link (`off=`, `set=`); "not replayable" is gone from new rows. The rule-set copy moved from `play.js` into `watch.js` (`rulesFor`), so the lab and the board build it the same way. A link with a field the board doesn't know is refused and named (the board's own `fast` and `shots` still ride along).
- 0.3 Random draws only the cards allowed at that size; a draw at 9v9 or 13v13 with no foot unit is made legal the bot's way.
- 0.4 9v9 and 13v13 links open when the rule set has mounted cards (`watch.js` `playable()`, the same test as `app.js`); refused otherwise.
- 0.5 The keeper is never a mounted unit, for every brain (`keeperOf` skips mounted cards; with no foot unit there is none). New Brain 11 setting `cav.keeperPick` (0 = toughest foot unit, the only code so far; any other code reads as 0 until bot styles add picks).
- 0.6 `regress_engine.js` adds, for every preset with mounted cards, `<preset> 9v9 brain11` and `<preset> 13v13 brain11` lines (default lineups, 3 games each, Brain 11 named). None print yet (no preset has mounted cards; the newest is left out unless `all`). `sims/brainhash.js` now prints one line per brain and preset.
- 0.7 `watch.js` `brainFromSpec`, `bot.js` `GROUPS9` and `sims/brainhash.js` know the new `cav` group; a link with `brain11:keeperPick=0` replays.

**Section 0's tests (on the test rule set)** — `node tests/test_groundwork.js 1`: **111 checks, 0 failed** (13 s). Highlights:
- 0.1: default/open/mixed field the default lineup at 9v9 and 13v13; the board's opponent (Open) and a lab order with no mix field the same squad; v3.10's `default` = `mixed`. Lab-row links set up the same match for every mix (default, open, mixed, random, light, heavy) and squad rule (open, light, heavy, foot, cavalry, random) at 9v9 and 13v13, and for named lineups (the Cavalry-heavy 9v9); Cavalry only always legal with exactly one foot unit. Full games played and compared: 1 at quick (3 at release); set-ups compared for the rest (equal set-up = equal game). Four illegal lineups refused by the plan step (no foot unit, over cap, a rider at 7v7, two foot units under Cavalry only).
- 0.2: the link's rule set equals the copy the lab used to play, and plays the same game; bad switch, bad number and unknown field refused; an older link round-trips unchanged.
- 0.3: 3,200 draws per size: **no rider at 5v5 or 7v7**, and every 5v5 and 7v7 draw is **exactly v3.10's draw** for the same seed. Random squad rule's Heavy Melee share at 5v5 and 7v7: **16.9% on both** (9,600 slots), not 16% to 46%. Every 9v9 and 13v13 draw legal and full with a foot unit; riders do appear there.
- 0.4: 9v9 and 13v13 open on `test-cav`, stay refused on v3.10.
- 0.5: all 15 brains × 15 lineups (default 9v9 and 13v13, Cavalry-heavy 9v9, Cavalry only at both sizes, 10 Random draws) × both sides: **no keeper or deployed flag holder is ever a rider** (450 side set-ups). No foot unit: no keeper, flag left empty. In the played games, no rider ever stood on its own flag (a session check of 18 more 9v9 games with Brain 11, Brain 5 and Kit B, Open and Cavalry only: 0). Keeping riders off the flag in play becomes an engine rule in section 4.
- 0.6 (session run, scratch board = this board plus `test-cav` as a preset): `test-cav 9v9 brain11 45004b0efcd23430 {"KO":2,"turn limit, more pull damage":1}` and `test-cav 13v13 brain11 9ec5b5462e3923c3 {"KO":3}`, the same on a second run (about 50 s for both lines). v3.11's real lines come with section 1's checks.
- 0.7: `brain11:keeperPick=0` parses, a brain without the group refuses it, the link carries it and replays (a 9v9 game).
- Browser: `board_check.js 10`: 10 of 10 the same, now including 2 links with a named lineup and 2 sim-only links (a switch off, a number changed). 9v9 links in the browser wait for a preset with mounted cards (section 2).

**Unchanged hashes (session runs, base = this branch before section 0's code).**
- `regress_engine.js <board> 3` (every preset but the newest, as `checks` runs it): all 13 lines identical:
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
```
- `regress_engine.js <board> 1 all` (every preset including v3.10, every one of the 15 brains): **210 of 210 lines identical**. v3.10's:
```
v3.10 standard       30388e6e55c705db
v3.10 easy           516fb11d7551b7fa
v3.10 kitA           b41441c75f409b1d
v3.10 kitA2          24eb091288ea4d87
v3.10 kitC           cf4d4320203b103a
v3.10 kitB           d82e1a731a9d6573
v3.10 batchC         d82e1a731a9d6573
v3.10 kitD           a63b3a75ef9eef1d
v3.10 brain5         9292149d79ee1fc3
v3.10 brain6         9292149d79ee1fc3
v3.10 brain7         03101a0042de5d69
v3.10 brain8         7f7739a4f8f2a367
v3.10 brain9         7f7739a4f8f2a367
v3.10 brain10        7f7739a4f8f2a367
v3.10 brain11        6041d4c3e429954f
```
- `sims/brainhash.js` (every brain on every preset, 2 games per format): **195 of 195 lines identical**.

**Other checks run here:** every quick test in the rules, brains, invariants, slow and board jobs passes. Two brain-identity tests (`test_brain8.js`, `test_brain11.js`) now leave Brain 11's `cav` group aside when they check "Brain 11 is Brain 10 plus fortFlag"; nothing else in them changed.

**Beyond the brief (small):** the Opponent tab shows Brain 11's new Cavalry table (one line, `app.js`), so `keeperPick` can be edited like every other setting.

**Judgement calls at the hold point (no ASK needed, say if any is wrong):** the lab's default mix stays `mixed`, not `default` (same squads, older links unchanged); the test cards carry no trait, brace or special; keeperPick codes other than 0 play as 0 for now; a Random draw at 9v9/13v13 under squad rule Open is made legal too (the brief's "only the cards allowed" read as including the foot unit).

**Waiting on:** the design chat's go for section 1. (Given 5 Dec.)

### The full build (sections 1 to 15, the bot, the screens), 5 Dec
Branch `claude/elegant-mccarthy-yu8hbr`. Pull request #111 (Draft until the lab's numbers are in and read).

**The replay check (asked with the go):** 200 of main's v3.25.00 release games (`results/v3.25.00/2026-12-04_release_release-v3-25-00`, same seeds, 100 per format) played through this branch's lab path (`play.js`, `order.js`, `watch.js` `rulesFor`): **200 of 200 identical** in every column but timing, version and link. Run three times: after section 1, after the engine sections, and on the final engine and bot (5 Dec, before any measurement).

- **What's in:**
  - **Rules (v3.11, the last preset, so the new-game default):** sections 1 to 13 and 15 behind `cavalry`, `fort`, `markWhereStands` and `aimedReacts`, with the numbers in `data.js`. Section 14 not built (the brief). Rides (Charge, Breakaway) are one action each: the engine walks the ride on a scratch copy, so the preview, the legality and the real action always agree (decision I).
  - **The bot (Brain 11, same brain number):** a settings group `cav` read only when the rule set has `cavalry`: `taught` (1/0, the bar's switch), `keeperPick`, `rides`, `rideHexes` 4, `rideCands` 12, `chargeGuess` 2, `breakGuess` 2 (1.5 at first; tuned, see Bot minimum), `trampleBrace` 0.5, `pursuitBrace` 0.5, `lastFoot` 1. Charge and Breakaway candidates are built in `activations5` from the rider's hex and its best 4 move hexes, at most 12 per starting hex, scored by the engine's exact damage (about 180 positions per rider menu against about 110 per foot menu in a session sample). Brace values for Trample (enemy melee can reach the HC) and Pursuit (enemies next to the LC); the last foot unit valued as that unit plus the flag; a warmed enemy rider's Charge or Breakaway counted in the threat estimate. A bug found on the way: the planner rebuilt a ride without its end hex or taps at its later steps, so most planned Charges became standing ones; fixed (old actions have neither field, so older presets can't move).
  - **Screens:** Charge (lit end hexes with their multiplier; tap one, its targets light with ×N and head-on chips; then 017's confirm), Breakaway (tap enemies to ride over, the last is the strike; an empty hex is a waypoint; Undo takes back the last tap; the route, ridden-over discs and the landing from 039's `breakawayAim`), the Tackle badge on rides, Trample's aim (039's `trampleAim`) and key row, the Pursuit badge and chip in the move preview, vaulted units ringed on the route, spear-ring hexes closed to Vault, Anti-Cavalry's halved Armor (struck-through stat and key row), the fort's "No parry"/"No Trample" rows, the Pursued chip on the unit card, the Cavalry card lines (Vault, Slips through zones, Trample, Pursuit, Charge, Breakaway, Against Cavalry), a rider tapping its own flag gets the engine's reason. Decision D: 9v9 and 13v13 open at 7v7's hex size (54 px at 393 wide) on your own half; 13v13's 16 Command squares fit the top bar on one line. Riders are hidden from the 5v5 and 7v7 lineup rows (unless a kept lineup holds one).
  - **Lab:** a `cavalry` measure (every rate and watch-list count the brief names, per side, plus menu work by unit type); `plan.js` adds 9v9 and 13v13 (default mix, 1,000 games each, the default brain) to the release run when the newest rule set has mounted cards; job orders below.
- **Anything beyond the brief, and why:** the `cav.taught` switch (one setting for the bar instead of seven), the lineup screen hiding riders at 5v5/7v7 (a 5v5 list showed four locked rider rows), and the rider-on-own-flag reason pill (hands-on step 1 asks for "refused, with its reason").
- **Checks run and results (session runs on the final engine; bot changes after the hashes are counting only):**
  - `test_v311.js`: **165 checks, 0 failed** (149, plus 16 for F012-2's shrinking Breakaway reach) (every rule in sections 1 to 13 and 15, including F37 and the two-spear tiebreak; a fix in `specialPreview`'s parry that ignored `aimedReacts` came from `test_spengine.js`).
  - Foot identity (§6), 200 games per format with the default brain plus 3 with every other brain: **484 of 484 game pairs identical** (5v5 242/242, 7v7 242/242).
  - Invariants at the night count: 100 v3.11 games plus **33 at 9v9 and 25 at 13v13** with Cavalry lineups, plus the night section (every brain a player can pick, 1 game per Cavalry format with the squad rule rotating, and Brain 11 under all six squad rules: 42 games): **0 problems, 0 refused actions, 0 bot errors** (23,995 actions; 29 minutes on one session machine).
  - Stamina floor check now reads the stack before the floor and fails on a −9 probe; worst stack per card on v3.11: foot units 1, HC 2, LC 2 (floor holds).
  - Quick jobs: rules and brains **49 of 49**; board **8 of 8** (after updating `test_gamestart` for 9v9 now open on the newest rule set, and `test_hotseat` for decision D's 13v13 opening zoom); `test_phone` **77 of 77** (75, plus 2 for F012-2's shading) (new: 9v9 and 13v13 at 393 × 665, hexes at 7v7's size, both ride pickers fire what the sheet shows); `test_ui` 120 of 120 (the no-old-word check now plays a v3.11 9v9 game too); `test_events` 2,535 of 2,535.
  - `regress_engine.js <board>` (every preset but the newest, 20 games): **14 of 14 lines identical** to the board before section 0:
```
match3       ddf688a3163aa93b
v1           08e9585a14023c3b
v2           b31cd6031d13dc16
v3           d5fe2a214c035316
v3.1         174bdb87819c7562
v3.2         11397f5ba999c38e
v3.3         1aa4b2ac7b7420d3
v3.4         07f7183a62431a7e
v3.5         5fbacd83f814140a
v3.6         58b6d960f8b1894f
v3.7         3bf4cfd680095034
v3.8         1ee8d6ff90f6d44b
v3.9         989439bfafde78e9
v3.10        9cf1a4630697be16
```
  - `sims/brainhash.js` (every brain on every preset): **195 of 195 lines identical** to the board before section 0; 15 new v3.11 lines.
  - v3.11's new lines (3 games each):
```
v3.11                e15d49b1439a108e
v3.11 9v9 brain11    85ad3d7e7ec1c2ae
v3.11 13v13 brain11  dc21fd7ecece7997
```
- **Baseline table (rule changes only):** all lab numbers below are from GitHub's lab run on the tuned bot (`results/v3.25.00+012/`), Brain 11 against itself, same seeds per measurement; tiebreak wins apart.
  - **M1, the foot game (1,000 games each):** v3.10, v3.11 with only the fort, and v3.11 play **the same 1,000 games** at 5v5 and at 7v7 (0 of 1,000 differ). 5v5: holder KO 70.8%, pull KO 0%, TKO 1.6%, tiebreak wins 26.0% (139–121), draws 1.6%, ended on the turn limit 27.6%, games with a pull 0.2%, average turn 14.86, first mover 38.0% of decisive. 7v7: holder KO 80.8%, pull KO 0%, TKO 2.0%, tiebreak wins 16.1% (80–81), draws 1.1%, turn limit 17.2%, pulls 0.1%, average turn 17.10, first mover 50.7%. Reactions the fort blocked: 0; side reactions `aimedReacts` removed: 0. Why: the fort only acts when a holder attacks from its own flag, and Brain 11's holders never attacked a braced unit in these games (F012-6).
  - **M2, the Cavalry formats (1,000 each):** 9v9 default lineups: holder KO 87.4%, pull KO 0.3%, TKO 2.5%, tiebreak wins 9.4% (44–50), draws 0.4%, turn limit 9.8%, pulls 0.5%, average turn 16.55, first mover 43.7% of decisive. 13v13: holder KO 91.1%, pull KO 0.2%, TKO 0.9%, tiebreak 6.9% (35–34), draws 0.9%, turn limit 7.8%, pulls 0.3%, average turn 17.93, first mover 30.7%. Cavalry only (squad rule) 9v9: holder KO 88.3%, TKO 1.3%, tiebreak 9.9%, turn limit 10.4%, first mover 48.7%; 13v13: holder KO 98.3%, turn limit 1.6%, average turn 12.07, first mover 64.2%. First contact on turn 2.0 (Cavalry-only 13v13: 3.0). First unit removed: turn 2.3 on average at 9v9, 2.1 at 13v13, earliest turn 2 in every format. First flag pull: 5 games in 1,000 at 9v9 (earliest turn 9), 3 at 13v13 (turn 19); Cavalry only 2 (turn 6) and 0. Light units removed per game: not split by type in the measure (gap).
  - **M3, is a Cavalry unit worth 2 UC? (1,000 each, sides swapped):** the default lineup (HC and LC) took **48 of 960 decisive games (5.0%)** at 9v9 against the same lineup with HC → HM + LM and LC → LR + LA (tiebreak 20–18, 2 draws), and **125 of 959 (13.0%)** at 13v13 (tiebreak 16–20, 5 draws). By Brain 11's play two riders are worth far less than four foot units. Likely, not isolated (the bot's rider play is part of it): F012-4.
  - **M4, first-turn Command (1,000 each, same deals):** 9v9 with 7 on the first turn: first mover 46.4% of decisive (431–450; tiebreak 55–56; turn limit 11.9%); full 12: 50.7% (460–437; tiebreak 50–51; turn limit 10.3%). 13v13 with 10: 33.9% (486–469; tiebreak 18–23; turn limit 4.5%); full 16: 38.0% (477–467; tiebreak 26–22; turn limit 5.6%). The gaps (4.3 and 4.1 points) sit at the edge of the brief's 5-point noise: no ruling. The 13v13 first mover is behind either way (about 34 to 38%).
  - **M5, the watch-list (9v9 / 13v13 default lineups, per game):** LC attacks on Ranged 1.70 / 0.53; HC or LC moves that land past an enemy Mark by vaulting 0.64 / 2.57; riders hit by a set spear 0.006 / 0.007 (Cavalry only: 0.66 / 0.89); Trample swaps 0.034 / 0.043 (Cavalry only 0.14 / 0.36), 1 into a set spear in 4,000 games, no attacker removed by it; Pursuit 0.002 / 0.000 per game (3 Pursuits in 2,000 games, 3 damage, nobody removed: 20% does not look too strong; it barely happens); pulls by Cavalry 0 (2 in Cavalry only); a side lost its last foot unit in 81% / 70% of games and nearly always lost (9v9: 784 KO, 25 TKO, 2 won); three or more Heavy Anti-Cavalry braced in one turn: 0. Specials fired per game, both sides, at 9v9: Bullseye 1.42, Javelin 1.23, Arrow Storm 1.15, Charge 1.11, Breakaway 0.99 (Charge and Breakaway from the rates run: the specials measure doesn't count them); 13v13: Bullseye 1.65, Javelin 1.64, Pick Off 1.52, Charge 1.35, Arrow Storm 1.21, Breakaway 0.68, Arc Hit 0.23.
- **Bot minimum (met / not met, with numbers):** **9v9 passes, 13v13 misses (F012-3). The Editor's ruling, 6 Dec: ship it; the bar no longer holds the pull request, only soundness does (no illegal action, no unfinished game, no side-turn over 30 s, every check green, replay hashes unchanged), and all of that holds. Bot tuning and balance come in later rounds.** Bar (1,000 games per format, guesses 2, sides and move order swapped): **9v9 taught 53.5% of 886 decisive games (474–412), +2.08 SE: pass**; tiebreak wins 56–55 apart, 3 draws. **13v13 51.5% of 936 decisive (482–454), +0.92 SE: miss**; tiebreak 31–27, 6 draws. The line at 13v13 is 53.3%; the near-miss zone starts at 51.63%, so it misses that by 0.13 points. Follow-up `cavalry-bar-2` (lab, no bot change): **1,000 more 13v13 games 49.8%** of 935 decisive (466–469, −0.10 SE; tiebreak 30–32, 3 draws), so the 2,000 13v13 games together are **50.7%** of 1,871 decisive (948–923, +0.58 SE): at 13v13 the taught bot and the untaught one are level. **trampleBrace 0: 9v9 54.1%** of 898 (486–412, +2.47 SE; tiebreak 55–40, 7 draws), **13v13 50.05%** of 931 (466–465, +0.03 SE; tiebreak 27–31, 11 draws): it doesn't fix 13v13. Both go to the first Cavalry coaching brief with F012-7. Beside the bar: the untaught side never fires a ride (F012-1, accepted), so the bar shows the taught bot beats one that never uses its riders' specials, not that it plays Cavalry well (the rates carry that).
  - First screen (lab, 200 games per format, guesses 1.5): taught side **47.7%** of decisive 9v9 games (82–90; tiebreak wins 11–14 apart, 3 draws) and **51.3%** at 13v13 (96–91; tiebreak 6–6, 1 draw). Within noise: below the bar.
  - Session runs (9v9, 200 games each on the lab's seeds; these numbers are from this session, not GitHub). Rides off but warming kept: 39.6% (−2.8 SE), so warming costs about what a ride gives back. Last-foot value off: all 200 games identical (no effect found). Brace values off: 47.4%. Charge and Breakaway guesses: 1 → 46.7%, 1.25 → 45.3%, 1.5 → 47.7%, 2 → 55.7%, 2.5 → 49.4%, 3 → 43.5%; Charge 2 alone 44.6%, Breakaway 2 alone 52.0%. All but rides-off are within 2 SE of 50%: the curve is mostly noise.
  - Second seed set (9v9) and 13v13, guesses 2 against 1.5 (session): 9v9 49.4% against 45.9%; 13v13 54.7% against 51.3% (lab). Guess 2 was ahead in all three comparisons, pooled about 53% against 48%. Likely, not isolated; adopted as the default because it is the only setting with a consistent direction.
  - Rule probes on sim-only copies (evidence for the design chat, not changes): warm-up free (`game.warmupCost` 0) → 57.5% (+2.0 SE); both rides ×1.25 → 51.4%.
  - Thinking time on the tuned bot (`cavalry-thinking-time-2`, 2,000 games, lab machines): worst side-turn **10.8 s** (13v13 Light only; watch: https://productofdefiance.github.io/Flagfall/pr/111/?watch=8G86-XJ3J-MDAS&v=v3.25.00%2B012&rules=v3.11&format=s13&n=brain11&s=brain11&mixn=mixed&mixs=mixed&first=N&squad=light , turn 3). Median per format 25 to 298 ms, 95th percentile up to 4.4 s. 9v9: 0.12% of side-turns over 3 s, none over 10 s; 13v13: 2.46% over 3 s, 3 over 10 s, none over 15 s; nothing near 30 s. The work cap bit on 18 side-turns at 9v9 and 321 at 13v13.
  - Work cap's cost (`cavalry-workcap`, 400 games each, same deals): with the cap off, 5 of 400 13v13 games differ (192–179 against 191–180) and 0 of 400 Cavalry-heavy 9v9. Negligible.
  - No illegal action and no unfinished game in any of the 32,800 lab games (every run's checks pass); squad rules (session, `test_squad.js` at 100): 321 checks, 0 failures, 1,450 games all ended.
  - Rates (`cavalry-rates`, 400 games per format, both sides Brain 11; balanced 9v9 · 13v13 · Cavalry-heavy 9v9): Charge fired per HC appearance 0.55 · 0.67 · 0.53 (target 1 in 4: **met**); average Charge multiplier ×1.55 · ×1.63 · ×1.60 (×1.5: **met**); warm-ups lapsing: Charge 23% · 20% · 28%, Breakaway 33% · 31% · 47% (under half: **met**, heavy 9v9 close); hits per Breakaway 1.60 · 1.71 · **1.10** (1.5: **missed in the Cavalry-heavy 9v9**, F012-5); braces made with an enemy in reach 82% · 91% · 83% of braces (2.8 · 3.0 · 3.7 braces per game); vault moves per game 1.1 · 3.0 · 1.0; Trample 10 · 18 · 36 and Pursuit 2 · 0 · 0 in 400 games.
- **Settings review (brain builds only):** lab screen `cavalry-settings-screen`, each setting moved against the default Brain 11, 9v9 default lineups, 400 games on the same deals. Five variants played exactly the default's games, so that share (45.0%, 161–196) is this seed set's mirror; read every row against it (noise about ±5 points at 400 games).
  - **No effect found** (identical games to the default): `rideCands` 6 and 24, `pursuitBrace` 0 and 1, `lastFoot` 2; `lastFoot` 0 changed 2 results (45.5%). Session: `lastFoot` 0 played the bar's 200 games identically. Kept, not retired (they may matter in other lineups).
  - **Within noise:** `rideHexes` 2 (44.2%) and 8 (48.1%); `chargeGuess` 1.5 (45.0%, different games) and 2.5 (42.6%); `breakGuess` 1.5 (43.6%) and 2.5 (45.8%); `trampleBrace` 1 (47.2%).
  - **An effect:** `rides` 0, **39.0%** (6 points under the mirror: the rides are worth having); `trampleBrace` 0, **52.8%** (7.8 over: the Trample brace value may cost more than it gives). A screen, not a ruling: `cavalry-bar-2` checks it at 1,000 games per format.
  - **Missing settings (harder to prove than the list above):** a Breakaway warmed up lapses unfired about a third of the time (31 to 47% in the rates run), and warming without riding costs about 8 points (session: rides off 39.6%); no setting makes the warm-up depend on a ride actually being there next turn: F012-7.
- **Known gaps:** 13v13's bar (F012-3, shipped by the Editor's ruling); M2's Light units removed per game isn't split by type; the release run's time before and after: before, 2,000 games and about 45 minutes of bot time (wall 80 minutes with its checks); the 9v9 and 13v13 matchups add about 60 and 192 minutes of bot time (M2's numbers), about 25 more minutes per part over 10 parts; last night's lab parts took 94 to 187 minutes each, all inside the 350-minute limit.
- **Judgement calls (say if any is wrong):**
  - Ride hexes count toward the rider's movement cap; a ride where Pursuit removes the rider is legal and ends with no strike; Pursuit is checked before a ridden-over hit at the same step; a speared rider's limits follow section 5.
  - Charge targets in E.options list each target's best ride; the screen lets the player pick another end hex first.
  - A warmed enemy rider's reach for the threat estimate and the enemy preview comes from its movement (rides count toward the cap).
  - `parryPreview` returns nothing under the fort; the attack preview says "No parry" instead.
  - Breakaway shading (F012-2, fixed in this pull request as the chat asked): after each tap the field shades where the next tap can reach from the last tapped hex (the strike counts as one), with the Stamina, cap and Command left, the strike's cost kept back and tackle counted, by the same Vault and spear-ring rules as a move (engine `breakawayReach`, display only; `breakawayPlan` still decides each tap). Before the first tap it uses the same count from the rider's hex (the strike's cost kept back), so it can be a little smaller than the move area. Enemies still allowed as the strike stay ringed. Tests: `test_v311.js` (the reach shrinks from the last tap; tackle; the spear's ring; a tapped Anti-Cavalry ends it), `test_phone.js` (the shading is the engine's list and shrinks after a tap).
  - The bar's untaught side never fires a ride (F012-1, accepted by the chat): the bar compares riders that plan their rides against riders that never use their special.
  - `CLAUDE.md`'s `v4.00.00 = Cavalry (brief 012)` line: not added. `CLAUDE.md` has no Game version history section, and the brief's Housekeeping also says no version number anywhere in the pull request; the live site's version table carries it once merged. Say if you want the line anyway.
- **Flags closed / opened:** F012-1 (the bar's untaught side: accepted), F012-2 (Breakaway shading: fixed in this pull request), F012-3 (13v13 bar: shipped as is, no bot change in 012), F012-4 (Cavalry under 2 UC: balance study after coaching), F012-5 and F012-6 (accepted), F012-7 (warm-up without a ride: coaching brief), all opened and closed in `flags/012.md`; F37 closed in `FLAGS.md` (v3.9 and later already play the ruling; `test_v311.js` checks it). No `ASK` left open.
- **Pull request:** #111 (label `full checks` added 6 Dec, the night-length checks on this pull request).
