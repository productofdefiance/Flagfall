/* Flagfall Arena — default rule set.
   Every number here can be edited on the board's "Unit data" and "Rules" screens.
   This file is only the starting point used when no saved rule set exists. */
(function (root) {
  const DEFAULT_RULESET = {
    id: "match3",
    name: "Match 3 rules",
    note: "Rules as played in match 3 (2026-11-16).",
    game: {
      command: 10,              // Command per turn
      firstTurnCommand: 6,      // the first player's first turn
      stamina: 3,               // Stamina per unit per turn
      attackCost: 1,            // Stamina and Command for an attack or a pull
      braceCost: 1,             // Stamina and Command to brace
      braceReduction: 1,        // damage taken off every hit on a braced unit
      staminaAfterBrace: 2,     // Stamina a braced unit starts its next turn with (v3.4 on: braceTiredness instead)
      staminaFloor: 1,          // no unit starts its turn below this, whatever stacks (Brief 013)
      supportBonus: 1,          // added when another attacker is adjacent to the target
      dodgeDivisor: 4,          // Dodge takes 1 off per this many points of incoming Strength
      reachPenalty: 1,          // Reach attacks do this much less
      tackleCost: 1,            // extra Stamina to leave contact with an enemy Melee unit
      keeperHomeReduction: 2,   // Flagkeeper at home takes this much less from every hit
      keeperPullReduction: 2,   // pulls on its flag do this much less while the keeper is home
      keeperCapPenalty: 1,      // the Flagkeeper's movement cap is this much lower
      goalZoneReduction: 1,     // any other defender in its own goal zone takes this much less
      minDamage: 1,             // every hit and pull does at least this
      poleHP: 15,               // flagpole HP
      turnLimit: 25,            // turns per player
      deployRadius: 3           // deploy within this many hexes of your own flag
    },
    switches: {
      tkoNeedsKeeper: true,           // TKO only when the Flagkeeper has fallen too
      defenderSupport: false,         // defenders get 1 less when a friend is adjacent (off since match 3)
      captureTriggersSpike: true,     // a capture counts as entering a hex (ruled in match 3)
      rangedHalfWhenAdjacent: true    // a Ranged unit with an enemy adjacent uses half Strength
    },
    // Unit cards. hexCost: Stamina per hex. cap: most hexes per turn.
    // stamina (optional): the card's own base Stamina; a card without one uses game.stamina (Brief 013).
    // zone: projects Zone of Control at all times.
    // trait: tackle | reach | ignoreArmor | none
    // icon: which unit-type symbol the token shows (the skin decides how it is drawn).
    // reload: cannot attack on a turn straight after one in which it attacked.
    // brace: what bracing adds on top of the shared reduction:
    //   parry | dodgeDouble | spike | zone | fullStamina | noSupport | none
    cards: {
      HM: { icon: "heavyMelee", name: "Heavy Melee",        hp: 12, str: 5, range: 1, armor: 2, dodge: false, hexCost: 1,   cap: 3, zone: true,  trait: "tackle",      brace: "parry",       reload: false, beings: 1 },
      LM: { icon: "lightMelee", name: "Light Melee",        hp: 8,  str: 4, range: 1, armor: 0, dodge: true,  hexCost: 0.5, cap: 4, zone: false, trait: "tackle",      brace: "dodgeDouble", reload: false, beings: 1 },
      HR: { icon: "heavyRanged", name: "Heavy Ranged",       hp: 8,  str: 5, range: 4, armor: 1, dodge: false, hexCost: 1,   cap: 3, zone: false, trait: "ignoreArmor", brace: "zone",        reload: true, beings: 1 },
      LR: { icon: "lightRanged", name: "Light Ranged",       hp: 6,  str: 3, range: 3, armor: 0, dodge: true,  hexCost: 0.5, cap: 4, zone: false, trait: "none",        brace: "fullStamina", reload: false, beings: 1 },
      HA: { icon: "heavyAntiCav", name: "Heavy Anti-Cavalry", hp: 11, str: 4, range: 1, armor: 2, dodge: false, hexCost: 1,   cap: 3, zone: true,  trait: "reach",       brace: "spike",       reload: false, beings: 1 },
      LA: { icon: "lightAntiCav", name: "Light Anti-Cavalry", hp: 8,  str: 3, range: 1, armor: 0, dodge: true,  hexCost: 0.5, cap: 4, zone: false, trait: "reach",       brace: "noSupport",        reload: false, beings: 1 }
    },
    spikeDamage: 2,  // a braced Heavy Anti-Cavalry's damage to the first enemy entering next to it
    parryDamage: 1,  // a braced Heavy Melee's damage to an adjacent attacker that hits it
    // Default lineup: one Flagkeeper (uses the HM card) and four others.
    lineup: [
      { id: "FK", card: "HM", fk: true },
      { id: "HM", card: "HM" },
      { id: "HA", card: "HA" },
      { id: "LM", card: "LM" },
      { id: "LR", card: "LR" }
    ]
  };

  /* Rule set v1 (the Editor, 2026-11-16 15:48): the bigger scale. Two graded dice, half points, room Dodge,
     Support per helper, parry as 20% of the attacker's Strength, goalie keeper (no damage reduction at home). */
  const V1 = {
    id: "v1",
    name: "v1 (2026-11-16 15:48)",
    note: "Bigger scale: HM 20/10/Armor 3, LR 12/7 benchmarks; two dice graded; half points; Dodge 5% per open hex, after the roll; Support +1 per helper; Brace 2; parry 20% of attacker Strength; set spear 2 to the first enemy; Reach -1; keeper is a goalie; flag 30 HP, keeper pull reduction 4.",
    game: {
      command: 10, firstTurnCommand: 6, stamina: 3, attackCost: 1, braceCost: 1,
      braceReduction: 2, staminaAfterBrace: 2, staminaFloor: 1, supportBonus: 1, dodgeDivisor: 4, dodgePerHex: 5,
      reachPenalty: 1, tackleCost: 1, keeperHomeReduction: 0, keeperPullReduction: 4, keeperCapPenalty: 1,
      goalZoneReduction: 0, minDamage: 1, poleHP: 30, turnLimit: 25, deployRadius: 3
    },
    switches: {
      tkoNeedsKeeper: true, defenderSupport: false, captureTriggersSpike: true, rangedHalfWhenAdjacent: true,
      dice2d6: true, halfPoints: true, dodgeRoom: true, supportPerUnit: true
    },
    cards: {
      HM: { icon: "heavyMelee", name: "Heavy Melee",        hp: 20, str: 10, range: 1, armor: 3, dodge: false, hexCost: 1,   cap: 3, zone: true,  trait: "tackle",      brace: "parry",       reload: false, beings: 1 },
      LM: { icon: "lightMelee", name: "Light Melee",        hp: 16, str: 9,  range: 1, armor: 0, dodge: true,  hexCost: 0.5, cap: 4, zone: false, trait: "tackle",      brace: "dodgeDouble", reload: false, beings: 1 },
      HR: { icon: "heavyRanged", name: "Heavy Ranged",      hp: 14, str: 9,  range: 4, armor: 2, dodge: false, hexCost: 1,   cap: 3, zone: false, trait: "ignoreArmor", brace: "zone",        reload: true,  beings: 1 },
      LR: { icon: "lightRanged", name: "Light Ranged",      hp: 12, str: 7,  range: 3, armor: 0, dodge: true,  hexCost: 0.5, cap: 4, zone: false, trait: "none",        brace: "fullStamina", reload: false, beings: 1 },
      HA: { icon: "heavyAntiCav", name: "Heavy Anti-Cavalry", hp: 18, str: 8, range: 1, armor: 3, dodge: false, hexCost: 1,   cap: 3, zone: true,  trait: "reach",       brace: "spike",       reload: false, beings: 1 },
      LA: { icon: "lightAntiCav", name: "Light Anti-Cavalry", hp: 15, str: 8, range: 1, armor: 0, dodge: true,  hexCost: 0.5, cap: 4, zone: false, trait: "reach",       brace: "noSupport",   reload: false, beings: 1 }
    },
    spikeDamage: 2, parryDamage: 2, parryPct: 20,
    lineup: [{ id: "FK", card: "HM", fk: true }, { id: "HM", card: "HM" }, { id: "HA", card: "HA" }, { id: "LM", card: "LM" }, { id: "LR", card: "LR" }]
  };
  /* Rule set v2 (the Editor, 2026-11-16 16:39): v1 with the flag at 25 HP. */
  const V2 = JSON.parse(JSON.stringify(V1));
  V2.id = "v2"; V2.name = "v2 (2026-11-16 16:39)";
  V2.note = "v1 with flag HP 25 (the Editor). Everything else as v1.";
  V2.game.poleHP = 25;
  /* Rule set v3 (the Editor, 2026-11-16 18:11): the flag is a fort.
     No designated Flagkeeper: any one friendly unit may hold its own flag hex (or none). A held flag pools the
     holder's HP with the flag's base 10; hits on the holder are shared in proportion so both fall together; the holder
     can only be attacked from the goal zone and keeps every ability; an empty flag is pulled at full Strength with
     pull Support. Zone of Control is a hard stop for a unit that enters it. TKO = every unit removed. */
  const V3 = JSON.parse(JSON.stringify(V2));
  V3.id = "v3"; V3.name = "v3 (2026-11-16 18:11)";
  V3.note = "Flag holder: no designated keeper; any unit may hold the flag (base 10 HP), HP pooled, hit only from the goal zone; pull Support; hard-stop Zone of Control. v2 numbers otherwise.";
  V3.game.poleHP = 10; V3.game.keeperPullReduction = 0; V3.game.keeperHomeReduction = 0; V3.game.keeperCapPenalty = 0;
  Object.assign(V3.switches, { flagHolder: true, noKeeper: true, pullSupport: true, zoneHardStop: true });
  V3.lineup = [{ id: "HM", card: "HM" }, { id: "HM2", card: "HM" }, { id: "HA", card: "HA" }, { id: "LM", card: "LM" }, { id: "LR", card: "LR" }];
  /* Rule set v3.1 (2026-11-16 22:45): v3 with three engine bugs fixed (red team E1–E3). No rule changes.
     E1: a flag holder that kills an adjacent enemy stays on its flag. E2: the flag-and-holder pool is one number and
     falls only at 0 (shares rounded only for display and when the holder leaves). E3: if both sides are finished in
     one action, the side that acted wins. */
  const V31 = JSON.parse(JSON.stringify(V3));
  V31.id = "v3.1"; V31.name = "v3.1 (2026-11-16 22:45)";
  V31.note = "v3 with bug fixes only: a holder that kills stays on its flag; the pool falls only at 0; a double knockout goes to the side that acted.";
  Object.assign(V31.switches, { holderHoldsHex: true, poolAsOne: true, simultaneousToActor: true });
  /* Rule set v3.2 (Brief 002, 2026-11-17): order of operations. v3.1 plus three rules ruled by the Editor on 17 Nov.
     A unit removed by a hit deals no parry; parry fires on the first attack only each enemy turn (Game Laws 6.3);
     a double knockout goes to the turn-limit tiebreaks instead of the side that acted. */
  const V32 = JSON.parse(JSON.stringify(V31));
  V32.id = "v3.2"; V32.name = "v3.2 (2026-11-17)";
  V32.note = "v3.1 plus: dead units don't parry; parry once per enemy turn; a double knockout goes to the tiebreaks.";
  Object.assign(V32.switches, { parryNeedsSurvivor: true, parryFirstOnly: true, doubleKoToTiebreak: true, simultaneousToActor: false });
  /* Rule set v3.3 (Brief 004, 2026-11-18): Evade and tackle at hex cost (Game Laws 6.5, 6.6), approved for playtest.
     A Light unit whose adjacent attack leaves the target standing may keep moving, each step further from it.
     Breaking tackle costs the leaving unit its own hex cost and uses a hex of its movement cap. */
  const V33 = JSON.parse(JSON.stringify(V32));
  V33.id = "v3.3"; V33.name = "v3.3 (2026-11-18)";
  V33.note = "v3.2 plus: Evade for Light units; tackle costs the leaving unit's hex cost.";
  Object.assign(V33.switches, { evade: true, tackleHexCost: true, tackleUsesCap: true });
  for (const code of ["LM", "LR", "LA"]) V33.cards[code].evade = true;   // the Light class
  /* Rule set v3.4 (Brief 005, 2026-11-18): v3.3 with a turn limit per format. The 25-turn limit was set for 5v5;
     7v7 gets 35 (a first guess, to measure how much of the stalling is the clock). */
  const V34 = JSON.parse(JSON.stringify(V33));
  V34.id = "v3.4"; V34.name = "v3.4 (2026-11-18)";
  V34.note = "v3.3 with a turn limit per format: 5v5 25 turns, 7v7 35 turns.";
  V34.switches.turnLimitByFormat = true;
  V34.game.turnLimit5 = 25; V34.game.turnLimit7 = 35;
  /* Brief 013 (no change in play): from v3.4 on, bracing is stored as a next-turn modifier, "brace tiredness"
     (Stamina it costs next turn), not as a fixed Stamina to start on. 3 − 1 = 2, as before. */
  delete V34.game.staminaAfterBrace; V34.game.braceTiredness = 1;
  /* Rule set v3.5 (Brief 010, Game Laws 6.13, approved for playtest 17 Nov): a little variety in normal rolls.
     Two dice totalling 4–5 take 10% off the hit, 9–10 add 10%; 2, 3, 6–8, 11 and 12 as v3.4. Average unchanged. */
  const V35 = JSON.parse(JSON.stringify(V34));
  V35.id = "v3.5"; V35.name = "v3.5 (2026-11-19)";
  V35.note = "v3.4 plus dice variety: a roll of 4–5 deals 10% less, 9–10 deals 10% more (average unchanged).";
  V35.switches.diceVariety = true;
  /* Rule set v3.6 (Brief 015, the flag rulings of 19 Nov, F8): v3.5 plus four engine rules from the Game Laws.
     A flag hex blocks Volley and Reach along a straight line (4.9); a pull is always full Strength (4.6); a pull counts
     as an attack for Reload (3.11); set spear hits a unit arriving next to it, at most once per unit per turn (3.13). */
  const V36 = JSON.parse(JSON.stringify(V35));
  V36.id = "v3.6"; V36.name = "v3.6 (2026-11-19)";
  V36.note = "v3.5 plus the flag rulings: a flag blocks Volley and Reach in a straight line; pulls at full Strength; a pull counts for Reload; set spear hits arrivals only, once per unit per turn.";
  Object.assign(V36.switches, { flagBlocksLine: true, pullFullStrength: true, pullCountsForReload: true, spearOnArrival: true });
  /* Rule set v3.7 (Brief 011, Game Laws 6.16 and 6.17, locked by the Editor 18–19 Nov): v3.6 plus specials. Each foot
     unit has one special attack a match: warm it up one turn (1 Stamina and Command, no attack, pull or brace that turn),
     fire it the next as that turn's attack, no dice. The sizes live here, not in the engine. */
  const V37 = JSON.parse(JSON.stringify(V36));
  V37.id = "v3.7"; V37.name = "v3.7 (2026-11-20)";
  V37.note = "v3.6 plus specials: every foot unit has one special a match; warm it up one turn, fire it the next, no dice.";
  V37.switches.specials = true;
  V37.game.warmupCost = 1;   // Stamina and Command to warm a special up
  Object.assign(V37.cards.HM, { special: "arcHit" }); Object.assign(V37.cards.LM, { special: "pickOff" });
  Object.assign(V37.cards.HR, { special: "bullseye" }); Object.assign(V37.cards.LR, { special: "arrowStorm" });
  Object.assign(V37.cards.HA, { special: "skewer" }); Object.assign(V37.cards.LA, { special: "javelin" });
  // Multipliers on the finished hit (after Armor, Brace and Dodge, before rounding). behindReach: false = Skewer's
  // second hit is a full hit, without Reach's −1 (Brief 011 reading of "a full hit"; FLAGS F38).
  V37.specials = {
    arcHit: { mult: 1 },
    pickOff: { mult: 2, lessPerFriend: 0.25, floor: 1 },
    bullseye: { mult: 1.5 },
    arrowStorm: { mult: 2 },
    skewer: { first: 1, behind: 1, behindReach: false },
    javelin: { mult: 2, minRange: 2, maxRange: 3 }
  };
  /* Rule set v3.8 (Brief 014, Game Laws 2.1, 2.4 and 2.5, locked by the Editor 19 Nov): v3.7 plus one field per
     format. 5v5 plays on its own 103-hex field (flags D3 and D15) and deploys within 2 hexes of its flag; 7v7 plays on
     the 147-hex field (flags E3 and E17), deploying within 3 as before. The fields are in fields.js. Nothing else changes. */
  const V38 = JSON.parse(JSON.stringify(V37));
  V38.id = "v3.8"; V38.name = "v3.8 (2026-11-20)";
  V38.note = "v3.7 plus one field per format: 5v5 on its own small field with a 2-hex deploy area, 7v7 on the rounded 147-hex field.";
  V38.switches.fields = true;
  V38.game.deployRadius5 = 2;   // 5v5 deploys within 2 hexes of its flag (Game Laws 2.5); other formats use deployRadius
  /* Rule set v3.9 (Brief 017, Game Laws 2.11, locked by the Editor 19 Nov): v3.8 plus routes. A move names only its
     destination; the engine picks the route (cheapest, then one that arrives, then fewer dangers, then toward the centre
     column, then toward its own flag) and the unit walks it: it stops where it enters an enemy Mark and takes set spear
     from any spear it arrives next to on the way. The move hexes offered are as before. Nothing else changes. */
  const V39 = JSON.parse(JSON.stringify(V38));
  V39.id = "v3.9"; V39.name = "v3.9 (2026-11-20)";
  V39.note = "v3.8 plus routes: a move walks the cheapest route to the hex you pick; it stops where it enters a Mark on the way and set spear can hit it on the way.";
  V39.switches.routeRule211 = true;
  /* Rule set v3.10 (Brief 028, Game Laws 6.17 and 3.2, locked by the Editor 23 Nov; F022-9): v3.9 with Arrow Storm
     1.5 times a normal shot (was 2), still ignoring Dodge, and minimum damage 0.5 (was 1): no hit, pull or special is
     rounded up to a whole point any more. Nothing else changes. */
  const V310 = JSON.parse(JSON.stringify(V39));
  V310.id = "v3.10"; V310.name = "v3.10 (2026-11-23)";
  V310.note = "v3.9 with Arrow Storm 1.5 times a normal shot (was 2), still ignoring Dodge, and minimum damage 0.5 (was 1)";
  V310.specials.arrowStorm.mult = 1.5;
  V310.game.minDamage = 0.5;
  /* Rule set v3.11 (Brief 012, Game Laws 1.12, 2.1, 2.2, 2.9, 3.4, 3.8, 3.13, 4.2, 4.5, 4.6, 4.8, 4.9, 6.4, 6.5, 6.7,
     6.9 to 6.12, 6.14 to 6.17; locked by the Editor 18 Nov to 5 Dec): v3.10 plus Cavalry. Four switches: `cavalry` (the two
     cards, Vault, the spear ring, Trample, Pursuit, Charge, Breakaway, the mounted-unit rules, two-reaction order),
     `fort` (no brace benefit against a unit entering, holding, attacking from or leaving its own flag), `markWhereStands`
     (Mark judged on the hexes a unit comes to stand in: a hex ridden over with Vault is never entered) and `aimedReacts`
     (only the unit an attack is aimed at can react). 9v9 and 13v13 become playable; 5v5 and 7v7 stay foot only. */
  const V311 = JSON.parse(JSON.stringify(V310));
  V311.id = "v3.11"; V311.name = "v3.11 (2026-12-05)";
  V311.note = "v3.10 plus Cavalry (Heavy and Light Cavalry at 9v9 and 13v13: Vault, Trample, Pursuit, Charge, Breakaway), the fort (no brace benefit against a holder or a unit stepping onto or off its own flag), Mark where a unit stands, and only the aimed unit reacts.";
  // Brief 012-2 (red team L7): `markWhereStands` does nothing on its own. Its rule (a hex ridden over with Vault is never
  // entered for Marks) lives in the engine under `cavalry`, so turning it off alone changes no game. Kept: retiring a
  // switch is the Editor's call.
  Object.assign(V311.switches, { cavalry: true, fort: true, markWhereStands: true, aimedReacts: true });
  Object.assign(V311.game, {
    command9: 12, firstTurnCommand9: 7, command13: 16, firstTurnCommand13: 10,   // Command per format (2.9); 5v5 and 7v7 stay 10 / 6
    turnLimit9: 40, turnLimit13: 50,                                             // turn limits (2.7); 5v5 25 and 7v7 35 unchanged
    deployRadius9: 3, deployRadius13: 3,                                         // deploy radius 3 at 9v9 and 13v13 (2.5)
    trampleDamagePct: 25,          // Trample: the attacker takes this % of the braced Heavy Cavalry's own Strength, flat (6.11)
    pursuitDamagePct: 20,          // Pursuit: the unit leaving takes this % of the braced Light Cavalry's own Strength, flat (6.12)
    pursuitStamina: 1,             // Pursued: it starts its next turn this much Stamina down (6.12)
    cavArmorFactorVsAntiCav: 0.5,  // Anti-Cavalry attacks count a Cavalry unit's Armor times this (3.4)
    chargePerHex: 0.25,            // Charge: +0.25 per hex ridden (6.17)
    chargeMaxHexes: 3,             // Charge: at most 3 hexes ridden count (and are allowed)
    chargeHeadOn: 0.5,             // Charge: +0.5 when the target is the next hex along the line, after at least one hex ridden
    breakawayMaxTargets: 3         // Breakaway: at most three enemy taps, two ridden over plus the strike (6.17)
  });
  // The two Cavalry cards (Unit Stats sheet, Test units rows 15–16, locked 18 Nov). mounted: a Cavalry unit (squad.js reads it).
  // vault: rides over other units (6.14). slips: enemy Marks never stop it (6.9). trample / pursuit: the brace benefits.
  V311.cards.HC = { icon: "heavyCav", name: "Heavy Cavalry", hp: 25, str: 10, range: 1, armor: 3, dodge: false, hexCost: 1, cap: 4, stamina: 4,
    zone: true, trait: "vault", brace: "trample", reload: false, beings: 2, mounted: true, special: "charge" };
  V311.cards.LC = { icon: "lightCav", name: "Light Cavalry", hp: 18, str: 8, range: 1, armor: 0, dodge: true, hexCost: 0.5, cap: 6, stamina: 4,
    zone: false, trait: "vault", brace: "pursuit", reload: false, beings: 2, mounted: true, slips: true, evade: true, special: "breakaway" };
  V311.specials.charge = { mult: 1 };      // the multiplier is worked out from the ride (game.chargePerHex, chargeHeadOn)
  V311.specials.breakaway = { mult: 1 };   // each hit is ×1 (6.17)
  // The computer's default lineups for the Cavalry formats (squad rule Open); 5v5 and 7v7 keep the balanced lineup.
  V311.lineups = {
    9: ["HC", "LC", "HM", "HA", "HR", "LR", "LA"],
    13: ["HC", "LC", "HM", "HM", "HA", "HA", "HR", "LR", "LA", "LM", "LM"]
  };
  /* Rule set v3.12 (Brief 041, Game Laws 6.17, locked 5 and 6 Dec): v3.11 plus one switch, `arcEmptyCentre`: Heavy Melee's
     Arc Hit may be centred on any hex next to it but a flag hex (an enemy, an empty hex or a friend, never hit) as long as
     an enemy is in the arc. With an empty or friendly centre, one enemy hit with a reaction ready reacts, by 1.12's order. */
  const V312 = JSON.parse(JSON.stringify(V311));
  V312.id = "v3.12"; V312.name = "v3.12 (2026-12-06)";
  V312.note = "v3.11 with Arc Hit aimable at an empty hex or a friend's hex next to the Heavy Melee, as long as an enemy is in the arc (the friend is never hit).";
  V312.switches.arcEmptyCentre = true;
  /* Rule set v3.13 (Brief 049, Game Laws 2.7 and 2.8, locked 19 Nov): v3.12 plus one switch, `limitFlagOnly`: at the turn
     limit (and in a double knockout) more damage to the enemy flag wins and level on the flag is a draw. Units lost no
     longer break a tie. */
  const V313 = JSON.parse(JSON.stringify(V312));
  V313.id = "v3.13"; V313.name = "v3.13 (2026-12-13)";
  V313.note = "v3.12 with the turn-limit order of Game Laws 2.7: more damage to the enemy flag wins; level on the flag is a draw (units lost no longer break a tie). A double knockout uses the same order.";
  V313.switches.limitFlagOnly = true;
  /* Rule set v3.14 (Brief 050, Game Laws 6.5 as amended 14 Dec; locked by the Editor 17 Dec, without the brake): v3.13 plus two
     switches. `bankEvade`: a pending Evade lasts until its side's turn ends; other units may act first, the Evade may be
     split into several moves, and it is lost if the attacked unit is removed. `evadeWaitSupport`: a unit waiting on its
     Evade gives Support (off is the brake: no Support while waiting). */
  const V314 = JSON.parse(JSON.stringify(V313));
  V314.id = "v3.14"; V314.name = "v3.14 (2026-12-17)";
  V314.note = "v3.13 with a banked Evade (6.5): a Light unit keeps its Evade until the end of its side's turn, may let other units act first and split the Evade into several moves, and still gives Support while it waits. The Evade is lost if the unit it attacked is removed.";
  V314.switches.bankEvade = true;
  V314.switches.evadeWaitSupport = true;
  /* Rule set v3.15 (Brief 060, Game Laws 6.17 Breakaway row with 1.12 and 6.12, locked by the Editor 18 Dec): v3.14 plus one
     switch, `breakawayWeave`: Breakaway may tap any enemy not on a flag hex, of any type. Each enemy tapped before the strike
     is hit on the way, ridden over (Vault, as a move) or from the side (from an empty hex of the path next to it), each hit
     from its own hex and never from the landing. No unit hit on the way reacts (no parry, Trample or Pursuit against the
     rider during the ride). Every number stays (at most 3 enemies, a normal hit each). */
  const V315 = JSON.parse(JSON.stringify(V314));
  V315.id = "v3.15"; V315.name = "v3.15 (2026-12-18)";
  V315.note = "v3.14 with the Breakaway weave (6.17): Light Cavalry's Breakaway hits every enemy it passes, of any type, riding over it or from the side, then strikes a last one. Each hit on the way comes from its own hex; none of them reacts.";
  V315.switches.breakawayWeave = true;

  /* Brief 055 (Cavalry lab): candidate rule sets, for the lab and the Editor's hands-on only. Not presets: they are kept
     out of PRESETS (D, with the Javelin left at x2, became v3.16). Since the lock they are off the Rules lists for new
     games, but their watch links, saved matches and lab orders still open and replay by id. Each is v3.15 plus
     the steps its letter names; every setting sits in the rule set (none of them is read on a preset without it, so
     every preset plays as before):
       game.riderUC          a mounted unit's unit cap (UC) instead of its card's count (Game Laws 1.10); 1.5 here
       specials.javelin.mult Javelin's multiplier (today 2); 1.5 from B
       cards.HC.hp           Heavy Cavalry HP (today 25); 28 in C and D, 30 in C+
       game.chargeRideCost   Stamina (and Command) per hex ridden by Charge, times the card's hex cost (today 1); 0.5 in D
       game.chargeMaxHexes   hexes a Charge may ride (today 3); 4 in D
       game.chargeCountHexes hexes the Charge multiplier counts (default chargeMaxHexes); 3 in D, so the peak stays x2.25
     A: riders at 1.5 UC, default lineups at 1.5 UC (each gains one foot unit). B: A + Javelin x1.5. C: B + Heavy Cavalry
     28 HP. C+: B + Heavy Cavalry 30 HP. D: C + Charge's ride. Version 0 is v3.15 itself. */
  const candidate = (base, letter, note, steps) => {
    const r = JSON.parse(JSON.stringify(base));
    r.id = `${base.id}-055${letter === "C+" ? "Cplus" : letter}`;
    r.name = `${base.id}-055${letter} candidate (Cavalry lab)`;
    r.note = `Candidate ${letter}, not locked (Brief 055): ${note}`;
    r.candidate = { brief: "055", letter, base: base.id };
    steps(r);
    return r;
  };
  const ridersAt15 = (r) => {
    r.game.riderUC = 1.5;
    // Each default lineup loses 1 UC when its two riders drop to 1.5, so each gains one foot unit (Brief 055, 2).
    r.lineups = { 9: V315.lineups[9].concat(["LM"]), 13: V315.lineups[13].concat(["HR"]) };
  };
  const javelin15 = (r) => { r.specials.javelin.mult = 1.5; };
  const C055A = candidate(V315, "A", "v3.15 with Heavy and Light Cavalry at 1.5 UC each; the default 9v9 lineup gains a Light Melee and the 13v13 one a Heavy Ranged.", ridersAt15);
  const C055B = candidate(V315, "B", "candidate A plus Javelin 1.5 times a normal hit (was 2).", (r) => { ridersAt15(r); javelin15(r); });
  const C055C = candidate(V315, "C", "candidate B plus Heavy Cavalry 28 HP (was 25).", (r) => { ridersAt15(r); javelin15(r); r.cards.HC.hp = 28; });
  const C055Cp = candidate(V315, "C+", "candidate B plus Heavy Cavalry 30 HP (was 25).", (r) => { ridersAt15(r); javelin15(r); r.cards.HC.hp = 30; });
  const C055D = candidate(V315, "D", "candidate C plus Charge's ride: half Stamina and Command a hex ridden, up to 4 hexes, the multiplier counting 3 (the peak stays x2.25).", (r) => {
    ridersAt15(r); javelin15(r); r.cards.HC.hp = 28;
    Object.assign(r.game, { chargeRideCost: 0.5, chargeMaxHexes: 4, chargeCountHexes: 3 });
  });
  const CANDIDATES = [C055A, C055B, C055C, C055Cp, C055D];

  /* Rule set v3.16 (Brief 055, the Editor's lock 25 Dec 2026, Game Laws 1.10, 6.16): v3.15 plus candidate D's settings with
     the Javelin left at x2. A rider counts 1.5 UC (game.riderUC); Heavy Cavalry 28 HP; Charge's ride costs half a move's
     Stamina and Command a hex (game.chargeRideCost 0.5), rides up to 4 hexes (game.chargeMaxHexes) and its multiplier counts
     3 of them (game.chargeCountHexes), so the peak stays x2.25. The default 9v9 lineup gains a Light Melee and the 13v13
     one a second Heavy Ranged (each lost 1 UC when its two riders dropped to 1.5). It is the newest preset (the new-game
     default). */
  const V316 = JSON.parse(JSON.stringify(V315));
  V316.id = "v3.16"; V316.name = "v3.16 (2026-12-25)";
  V316.note = "v3.15 with riders worth 1.5 UC each (1.10), Heavy Cavalry 28 HP and a cheaper, longer Charge (6.16): it rides up to 4 hexes at half a move's Stamina and Command a hex, its bonus counting up to 3 hexes. The default 9v9 squad gains a Light Melee and the 13v13 squad a second Heavy Ranged.";
  V316.game.riderUC = 1.5;
  V316.cards.HC.hp = 28;
  Object.assign(V316.game, { chargeRideCost: 0.5, chargeMaxHexes: 4, chargeCountHexes: 3 });
  V316.lineups = { 9: V315.lineups[9].concat(["LM"]), 13: V315.lineups[13].concat(["HR"]) };
  /* Rule set v3.17 (Brief 068, the Editor's lock 25 Dec 2026, Game Laws 6.17): v3.16 with one number changed: Skewer's
     hit on the enemy next to it is 1.5 times a normal hit (was 1). The one behind stays at a normal hit, without Reach's
     1 less. A number the engine already reads; the lineups are v3.16's (the Editor, 26 Dec). */
  const V317 = JSON.parse(JSON.stringify(V316));
  V317.id = "v3.17"; V317.name = "v3.17 (2026-12-26)";
  V317.note = "v3.16 with Skewer (6.17) at 1.5 times a normal hit on the enemy next to it (was a normal hit); the enemy behind that one still takes a normal hit.";
  V317.specials.skewer.first = 1.5;
  /* Rule set v3.18 (Brief 069, the Editor's lock 27 Dec 2026, Game Laws 3.8, 3.14, 5.2, 6.4, 6.11, 6.12): v3.17 with four
     brace benefits changed. Every number can be set by a lab order or a watch link, so each change can be switched off alone:
       game.hunkerReduction  Hunker Down (Heavy Ranged, was Cover Fire): taken off each hit in place of braceReduction
                             (off: braceReduction's own value; its Mark doesn't come back)
       game.quickDrawPct     Quick Draw (Light Ranged, was Second Wind): this % of its own Strength back at an enemy that hits
                             it from 2 hexes up to its own range (off: 0)
       game.trampleHpPct     Trample: this % of the HP the Heavy Cavalry has left after the hit, at least half a point (off: 0,
                             which goes back to trampleDamagePct of its Strength)
       game.pursuitDamagePct Pursuit's damage: none any more; the Stamina loss stays (v3.17: 20)
     and one switch, trampleAnyAdjacent: any attack from an adjacent hex sets Trample off, a Ranged unit's shot included. */
  const V318 = JSON.parse(JSON.stringify(V317));
  V318.id = "v3.18"; V318.name = "v3.18 (2026-12-27)";
  V318.note = "v3.17 with four brace benefits changed: Heavy Ranged takes 4 less from each hit (Hunker Down, was Cover Fire), Light Ranged shoots back at an enemy that hits it from 2 or 3 hexes (Quick Draw, was Second Wind), Trample deals 15% of the HP Heavy Cavalry has left and answers any attack from next to it, and Pursuit takes Stamina only.";
  V318.cards.HR.brace = "hunker"; V318.cards.LR.brace = "quickDraw";
  Object.assign(V318.game, { hunkerReduction: 4, quickDrawPct: 25, trampleHpPct: 15, pursuitDamagePct: 0 });
  V318.switches.trampleAnyAdjacent = true;
  const PRESETS = [V1, V2, V3, V31, V32, V33, V34, V35, V36, V37, V38, V39, V310, V311, V312, V313, V314, V315, V316, V317, V318];

  const TRAITS = { tackle: "Tackle", reach: "Reach", ignoreArmor: "Ignores Armor", vault: "Vault", none: "None" };
  const BRACES = { parry: "Parry", dodgeDouble: "Dodge doubles", spike: "Set spear", zone: "Projects Zone of Control", fullStamina: "Full Stamina next turn", noSupport: "No Support against it", trample: "Trample", pursuit: "Pursuit", hunker: "Hunker Down", quickDraw: "Quick Draw", none: "None" };

  // Unit-type symbols. Filled = Heavy, hollow = Light.
  const ICONS = {
    heavyMelee: "Heavy Melee ◼", lightMelee: "Light Melee ◻",
    heavyRanged: "Heavy Ranged ▲", lightRanged: "Light Ranged △",
    heavyCav: "Heavy Cavalry ⏺", lightCav: "Light Cavalry ⊙",
    heavyAntiCav: "Heavy Anti-Cavalry ◆", lightAntiCav: "Light Anti-Cavalry ◇"
  };
  // Used when a saved rule set predates icons.
  const DEFAULT_ICON_BY_CODE = { HM: "heavyMelee", LM: "lightMelee", HR: "heavyRanged", LR: "lightRanged", HC: "heavyCav", LC: "lightCav", HA: "heavyAntiCav", LA: "lightAntiCav" };

  const api = { DEFAULT_RULESET, PRESETS, CANDIDATES, TRAITS, BRACES, ICONS, DEFAULT_ICON_BY_CODE };
  if (typeof module !== "undefined") module.exports = api; else root.GGData = api;
})(this);
