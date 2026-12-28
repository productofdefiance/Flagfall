/* Flagfall Arena — default brains for the computer opponent.
   A brain is a set of weights: how much the bot cares about each thing when it scores a move.
   Every weight is editable on the board's "Opponent" tab. This file is only the starting point. */
(function (root) {
  const STANDARD = {
    id: "standard",
    name: "Standard",
    note: "First version, 2026-11-16. Plays one action at a time and looks one action ahead.",
    weights: {
      unitBase: 6,        // value of having a unit on the field at all (so a kill is worth this plus its HP)
      keeperBase: 4,      // extra value of the Flagkeeper
      hp: 1,              // value per HP point on a unit
      pull: 2.5,          // value per point of damage on the enemy flagpole (and cost per point on ours)
      danger: 0.7,        // cost per point of damage the enemy could deal next turn (each enemy's best attack or pull)
      pressure: 0.4,      // value per point of damage we could deal on our next turn (the same sum, the other way)
      advance: 0.6,       // field units: value per hex closer to the enemy flag
      engage: 0.25,       // melee field units: value per hex closer to the nearest enemy
      spacing: 0.6,       // Ranged units: cost per hex away from their full range to the nearest enemy
      cohesion: 0.4,      // value per friend next to a unit (counts up to 2)
      keeperHome: 2.5,    // Flagkeeper: cost per hex beyond its leash from the flag
      defend: 1.2,        // Flagkeeper: cost per hex from the flag while enemies are near it
      braceCost: 0.6,     // cost of bracing (it starts next turn with less Stamina)
      endTurnBar: 0.25    // ends its turn when no action is worth more than this
    },
    settings: {
      keeperLeash: 2,             // hexes the Flagkeeper may stray from its flag
      commitKeeperWhenAhead: 2,   // drop the leash when this many units ahead
      lateTurns: 4,               // drop the leash this many turns before the limit when not ahead on pulls
      noise: 0,                   // random wobble added to every score; higher plays sloppier
      pauseMs: 700                // pause between its actions on the board
    }
  };
  const EASY = JSON.parse(JSON.stringify(STANDARD));
  EASY.id = "easy"; EASY.name = "Easy"; EASY.note = "Standard with a lot of random wobble: it often picks a worse move.";
  EASY.settings.noise = 4;

  /* Coaching kit v0, batch A (2026-11-16): Standard plus shared behaviours with Light and Heavy identities.
     A unit's behaviour = global value × its type multiplier × its class multiplier. */
  const KIT_A = JSON.parse(JSON.stringify(STANDARD));
  KIT_A.id = "kitA"; KIT_A.name = "Kit A (Light identity)";
  KIT_A.note = "Coaching kit v0 batch A: Light units keep 2 hexes off until they strike, value open hexes around them, and back off below 40% HP; Heavy units close in and hold.";
  KIT_A.behaviours = { engageDistance: 1, room: 0.6, retreatPoint: 0.3, together: 1 };
  KIT_A.typeMult = { melee: {}, ranged: {}, antiCav: {} };
  KIT_A.classMult = { light: { engageDistance: 2, room: 1, retreatPoint: 1.35, together: 0 }, heavy: { room: 0, retreatPoint: 0.5 } };

  const KIT_A2 = JSON.parse(JSON.stringify(KIT_A));
  KIT_A2.id = "kitA2"; KIT_A2.name = "Kit A2 (cautious Light)";
  KIT_A2.note = "Kit A plus caution: losses on Light units weigh 2.5 times as much, so Light units only strike when it's worth the exposure.";
  KIT_A2.behaviours.caution = 1;
  KIT_A2.classMult.light.caution = 2.5;
  KIT_A2.classMult.heavy.caution = 0.8;

  const KIT_C = JSON.parse(JSON.stringify(STANDARD));
  KIT_C.id = "kitC"; KIT_C.name = "Caution only (test)";
  KIT_C.note = "Standard plus caution alone, to check whether Kit A's other settings add anything.";
  KIT_C.behaviours = { caution: 1 }; KIT_C.typeMult = {}; KIT_C.classMult = { light: { caution: 2.5 }, heavy: { caution: 0.8 } };

  const KIT_B = JSON.parse(JSON.stringify(KIT_C));
  KIT_B.id = "kitB"; KIT_B.name = "Kit B (caution, bracing, teamwork)";
  KIT_B.note = "Coaching kit v0 batch B: caution (Light 2.5, Heavy 0.8), bracing habit, guarding weaker friends and the holder, seeking Support.";
  Object.assign(KIT_B.behaviours, { braceHabit: 1, guard: 1, seekSupport: 1 });

  /* Coaching kit v0, batch C (2026-11-16): Kit B plus a squad picker. Tested and left off: raid (siege value for
     units that could reach the enemy goal zone; lost 21% and 40% to Kit B) and urgency (late-game press or guard;
     neutral, 44% vs 48%). The squad is the measured gain: with Kit B on both sides, heavy squads beat the balanced
     lineup 83% at 7v7 and 88% at 5v5. */
  const KIT_C2 = JSON.parse(JSON.stringify(KIT_B));
  KIT_C2.id = "batchC"; KIT_C2.name = "Kit C (Kit B + heavy squad)";
  KIT_C2.note = "Coaching kit v0 batch C: Kit B's play with its own squad instead of the balanced lineup: 3 HM, 2 HA, 2 HR at 7v7; 2 HM, 2 HA, 1 HR at 5v5.";
  KIT_C2.squad = { 7: { HM: 3, HA: 2, HR: 2 }, 5: { HM: 2, HA: 2, HR: 1 } };

  /* Kit D (Brief 005, 2026-11-18): Kit B plus a turn planner (bot.js planAction). Each planner behaviour can be
     switched off here: focus (remove one enemy at a time), pickWeak (most value per point of damage), fort (two
     attackers in the goal zone, least valuable takes the parry), finish (pull an empty flag; rush a lone holder). */
  const KIT_D = JSON.parse(JSON.stringify(KIT_B));
  KIT_D.id = "kitD"; KIT_D.name = "Kit D (Kit B + turn planner)";
  KIT_D.note = "Plans its whole turn: gangs up on one enemy it can remove, picks off weak units first, cracks a held flag with two attackers, and rushes the flag when only the holder is left. Otherwise plays like Kit B.";
  // pickWeak is off: in testing (about 120 games per format against Kit B, two rounds) it made Kit D worse at 7v7
  // (67% of decisive games with it, 80% without). See Brief 005's Report. Switch it on here to try it.
  KIT_D.planner = { focus: 1, pickWeak: 0, fort: 1, finish: 1 };

  /* Brain 5 (Brief 006, 2026-11-18): plans its whole turn on one value model (bot.js value5 / planTurn5). Built on
     Kit D's ideas but none of its habits: no bracing habit, guard, cohesion or engage pull. Every choice comes from the
     model's weights below, editable on the Opponent screen. */
  const BRAIN_5 = JSON.parse(JSON.stringify(STANDARD));
  BRAIN_5.id = "brain5"; BRAIN_5.name = "Brain 5 (plans its turn)";
  BRAIN_5.note = "Plans its whole turn within its Command and Stamina and scores every plan the same way: what it gains, what it risks next turn, and what it leaves for next turn.";
  BRAIN_5.model = {
    unit: 6,          // value of a unit on the field (a removal is worth this plus its HP)
    hp: 1,            // value per HP, ours or theirs
    pull: 2.5,        // value per point of damage on the enemy flag (and cost on ours)
    risk: 0.7,        // how much it fears the damage the enemy can do back next turn
    pressure: 0.3,    // how much it values the damage it could do on its next turn
    stamina: 0.5,     // value per point of Stamina a unit will start next turn with (a brace costs 1 point)
    advance: 0.3,     // value per hex closer to the enemy flag (units other than the holder)
    home: 2.5,        // holder: cost per hex away from its own flag
    flagDanger: 20    // cost of leaving our empty flag where the enemy could finish it
  };
  BRAIN_5.plan5 = { beam: 3, perUnit: 5 };   // plans kept at each step; activations kept per unit
  // Brief 033: Brain 10's work cap, in positions scored per side-turn (chosen from the brief 033 timing runs: see its Report)
  const WORK_CAP_10 = 10000;
  const FORT_FLAG_11 = 400;   // Brief 040: Brain 11's price of a lost match (model.fortFlag). Screen (brain11-screen-h2): 25 and 50 don't hold the fix, 100 to 800 play identical games; 400 keeps a margin (F040-2)
  /* Specials (Brief 011, rule set v3.7 on): read only when the rule set has specials, so every older rule set plays as
     before. Starting values, not tuned (the brief: tune later). */
  Object.assign(BRAIN_5.model, {
    useSpecials: 1,     // 1 = warms up and fires specials, and counts the enemy's warmed-up ones; 0 = ignores specials
    special: 0.5,       // weight on a warmed-up special's likely extra damage next turn (over a normal hit)
    warmSlack: 1,       // hexes to spare when judging whether a target will be in reach next turn (the target moves too)
    warmCost: 1,        // value points a warm-up costs the plan (its Stamina and Command this turn)
    specialMargin: 0    // how much (in value points) firing must beat the unit's best other action by
  });
  BRAIN_5.plan5.warmMoves = 4;   // warm up then move: tried after this many of the unit's best moves

  /* Brain 6 (Brief 007, 2026-11-18): Brain 5 with tuned weights, the clock (the tiebreak standing, weighted more as the
     turn limit nears) and the cost of an attack that leaves no Evade step. Brain 5 stays as it was, so Brief 006's
     numbers stay comparable. */
  const BRAIN_6 = JSON.parse(JSON.stringify(BRAIN_5));
  BRAIN_6.id = "brain6"; BRAIN_6.name = "Brain 6 (knows the clock)";
  BRAIN_6.note = "Brain 5 that knows the turn limit: as the last turn nears it values winning the tiebreak (more flag damage, then fewer units lost), so the side behind pushes and the side ahead keeps its lead. Its 'Keep an Evade step' setting is off by default: switched on, Light units nearly always keep a step, but all-Light games freeze on the clock (Brief 007).";
  Object.assign(BRAIN_6.model, {
    clock: 20,        // value of being ahead on the tiebreak (and cost of being behind) on the last turn
    clockTurns: 5,    // how many turns before the limit the clock starts to count; it grows to full on the last turn
    evade: 0          // cost, per point of the target's expected hit back, of an adjacent attack that leaves no Evade step.
                      // Off by default (Brief 007): at 1, "no legal step" fell from 32% to 7%, but all-Light mirrors ended on
                      // the turn limit 91% (5v5) and 72% (7v7) of the time, against 52% and 40% for Brain 5. The Editor picks (F31).
  });

  /* Brain 7 (Brief 019, 2026-11-20): Brain 5 plus five behaviours about the lead, each behind its own switch in `lead`
     (1 = on, 0 = off). With all five off it plays exactly like Brain 5. Every behaviour is worked out from the board as
     it stands when the plan is made (start of the turn and after each roll); nothing is remembered between turns. */
  const BRAIN_7 = JSON.parse(JSON.stringify(BRAIN_5));
  BRAIN_7.id = "brain7"; BRAIN_7.name = "Brain 7 (keeps its lead)";
  BRAIN_7.note = "Brain 5 that knows when it is ahead on units: it likes even trades when ahead and avoids them when behind, doesn't throw a lead away on lone losing attacks, gathers its spare units and storms the enemy holder together, sends its own holder in when the enemy has only its holder and can't win the race, and regroups when behind while there is time.";
  BRAIN_7.lead = {
    lead: 1,          // B1 Know the lead: value material ratio (units other than the holder, by unit cap and HP left)
    care: 1,          // B2 No bad trades when ahead: a lone attack that likely loses the attacker scores low
    storm: 1,         // B3 Storm together: gather spare units in reach of the enemy goal zone, strike the holder together
    holderJoins: 1,   // B4 The holder joins the storm when the enemy has only its holder and the race check passes
    regroup: 1,       // B5 Regroup when behind, while there are enough turns left
    aheadAt: 1,       // "ahead" means a lead of at least this much material (unit cap × share of HP left)
    leadWeight: 20,   // B1: value of the lead ratio (ours − theirs) ÷ (ours + theirs)
    killChance: 0.5,  // B2: a kill this likely makes a lone attack fine
    aheadCaution: 1.5,// B2: fear of damage taken is multiplied by this when ahead
    stormLead: 1.5,   // B6: when ahead on material and on flag damage, storm only with at least this lead; below it, hold
    stormMin: 2,      // B3: strike the enemy holder when at least this many units can attack it this turn
    gather: 3,        // B3: value per point of flag damage our spare units could do next turn, while storming
    press: 2,         // B3: value per point of damage on the enemy holder's pool (holder HP + flag), while storming
    regroupSpare: 2,  // B5: regroup only if the turns left are at least the turns needed to gather and strike plus this
    together: 2       // B5: cost of each unit with no friend within 2 hexes, while regrouping
  };

  /* Brain 8 (Brief 022, 2026-11-20): Brain 5 plus four behaviours, each behind its own switch in `approach` (1 = on,
     0 = off): Brain 7's B4 (the holder joins the storm, with its race check) on its own, a safe approach (A1), respect for a
     warmed special (A2) and an opening tempo per move order (A3). With all four off it plays exactly like Brain 5. Every
     behaviour reads the board as it stands when the plan is made; nothing is remembered between turns. Brains 5, 6 and 7
     stay frozen. */
  const BRAIN_8 = JSON.parse(JSON.stringify(BRAIN_5));
  BRAIN_8.id = "brain8"; BRAIN_8.name = "Brain 8 (safe approach)";
  BRAIN_8.note = "Brain 5 that sends its holder in when the enemy has only its holder and can't win the race, with an opening tempo for going first and for going second. Its safe approach and its respect for warmed-up specials are switches, off by default: in testing they cost it wins against Brain 5.";
  BRAIN_8.approach = {
    holderJoins: 1,   // B4 The holder joins the storm when the enemy has only its holder and the race check passes (Brain 7's B4)
    safe: 0,          // A1 Safe approach: a unit left where an enemy strikes first counts that strike as already taken.
                      // Ships off: in the brief 022 screen it cost wins against Brain 5 (5v5, 200 games: 69 won, 109 lost)
    respect: 0,       // A2 Respect a warmed special: units in its reach next turn count its full damage.
                      // Ships off: it cost wins against Brain 5 (5v5: 64 won, 104 lost) and made warmed specials lapse far more
    tempo: 1,         // A3 Opening tempo: the two sliders below apply during the opening
    firstStrike: 1,   // A1: weight on the expected first-strike damage (and the unit, if it would be removed)
    warmedRespect: 1, // A2: weight on a warmed special's full damage (and the unit, if it would be removed)
    tempoFirst: 0,    // A3: opening tempo when it moves first, from -1 (sit back) through 0 (Brain 5) to +1 (shock attack)
    tempoSecond: 1    // A3: the same when it moves second. Ships at +1 (brief 022 confirm, 1,000 Brain 8 mirrors: 7v7 first mover
                      // 34.7% -> 43.7% of decisive games; 5v5 and stalls unchanged)
  };

  /* Brain 9 (Brief 020, 2026-11-23): Brain 8 as shipped plus victory values and a spent opening, each behind its own
     switch. With both switches off it plays exactly like Brain 8. Victory values are the bot's taste, not a scoring rule:
     a finish (full pull, holder KO or TKO) is worth more than a win on the clock, and near the turn limit every position
     is valued by how the game is likely to end. Nothing is remembered between turns. Brains 5 to 8 stay frozen. */
  const BRAIN_9 = JSON.parse(JSON.stringify(BRAIN_8));
  BRAIN_9.id = "brain9"; BRAIN_9.name = "Brain 9 (plays to finish)";
  BRAIN_9.note = "Brain 8 that values how a game ends: finishing the enemy is worth 3, winning on the clock 1, a draw 0, losing -1. Near the turn limit it presses to finish when the odds favour it and guards its flag when being finished would cost more than losing on the clock. Its 'Spend the opening Command' switch is off by default: switched on it spends spare first-turn Command, but in testing that cost it wins against Brain 8 (brief 020).";
  BRAIN_9.victory = {
    playToFinish: 1,  // 1 = victory values on; 0 = off (Brain 8's ±1e5 for any finished game, no end-of-game term)
    finish: 3,        // value of winning by full pull, holder KO or TKO
    clockWin: 1,      // value of winning at the turn limit on flag damage (Game Laws 2.7 a)
    draw: 0,          // value of a draw (and of "fewer units lost" at the limit, which the Laws now read as a draw)
    clockLoss: -1,    // value of losing at the turn limit
    finished: -1,     // value of losing by full pull, holder KO or TKO (the brief tests -1 against -2)
    endWeight: 20,    // value points per point of the ending's expected value, at full weight on the last turn
    endTurns: 5,      // turns before the limit that the end term starts to count; it grows evenly to full on the last turn
    guardBlocks: 1    // attackers each guard (a unit in or next to its own goal zone, other than the holder) is taken to tie up
  };
  BRAIN_9.spend = {
    spendOpening: 0,  // 1 = on its own first turn, spare Command is worth spending (advance or warm up); 0 = Brain 8's play.
                      // Ships off: in the brief 020 confirm (1,000 games, v3.9) it cost wins against Brain 8 (7v7 42.5% with it, 49.5%
                      // without) and gave Brain 9 mirrors' first mover 83% of decisive 7v7 games (46% without). Switch it on for move-order studies
    spareCommand: 0.4 // value points lost per point of first-turn Command left unspent (read from the board: Command left)
  };
  BRAIN_9.perFormat = { 5: {}, 7: {} };   // Brief 020 item 7 (F022-10): any setting may take its own value per format; none yet

  /* Brain 10 (Brief 033, 2026-12-02): Brain 8 as shipped with a work cap (plan5.workCap, F24): a ceiling on the positions
     it scores in one side-turn, counting every plan of that turn. Where the cap isn't reached it plays exactly like Brain 8.
     The cap counts work, never seconds, so the same position gives the same move on every device. Brains 5 to 9 keep no
     cap (0) and play as before. */
  const BRAIN_10 = JSON.parse(JSON.stringify(BRAIN_8));
  BRAIN_10.id = "brain10"; BRAIN_10.name = "Brain 10 (work cap)";
  BRAIN_10.note = "Brain 8 with a ceiling on how hard it thinks in one turn. It plays the same wherever the ceiling isn't reached.";
  BRAIN_10.plan5.workCap = WORK_CAP_10;   // positions per side-turn; 0 = no cap

  /* Brain 11 (Brief 040, 2026-12-04): Brain 10 plus a fort flag (model.fortFlag). Brain 10 charges an empty flag of ours
     at most flagDanger (20) however close the enemy is to finishing it, so a good attack outweighed losing the match and
     the holder stepped off its flag. Brain 11 prices our empty flag by the threat to it: nothing when no enemy could pull
     it next turn, model.pull per point the enemy could pull, and fortFlag (the price of a lost match) when the enemy could
     finish it. B4 (holder joins) is unchanged. fortFlag 0 is Brain 10. */
  const BRAIN_11 = JSON.parse(JSON.stringify(BRAIN_10));
  BRAIN_11.id = "brain11"; BRAIN_11.name = "Brain 11 (fort flag)";
  BRAIN_11.note = "Brain 10 that treats its flag like a fort: its holder attacks from the flag and steps out only when the enemy couldn't pull the flag down next turn.";
  BRAIN_11.model.fortFlag = FORT_FLAG_11;
  // Brief 041 (v3.12, Game Laws 6.17): Arc Hit on an empty centre or a friend's hex. 1: it lists every legal hex centre as
  // a firing candidate and counts the pairs a hex centre could catch when it values a warmed Arc Hit (its own and the
  // enemy's). 0: it aims only at enemies, as on v3.11. Read only on rule sets with arcEmptyCentre (no new brain number).
  BRAIN_11.model.arcEmpty = 1;
  /* Brief 043 (Cavalry tuning round): four settings added to Brain 11 at values that play exactly as before (no new brain
     number; sims/brainhash.js unchanged). arcPair (F041-1): the weight of a hex-centre pair in the Arc Hit estimate, split
     from a friend next to the target (0.5, as before). fortBrace and fortGuard (F040-3): fort defence, read only while our
     holder is on its flag and the enemy could finish its pool next turn; 0 = off. */
  Object.assign(BRAIN_11.model, { arcPair: 0.5, fortBrace: 0, fortGuard: 0 });
  /* Brief 012 (Cavalry): Brain 11's Cavalry knowledge has a settings group of its own (cav), so it can be switched off and
     reviewed. Read only on rule sets with mounted cards; on every older rule set Brain 11 plays as before. */
  BRAIN_11.cav = {
    taught: 1,        // 1: it uses everything below except keeperPick. 0: none of it (riders played like foot units): the bar's
                      // untaught side (Bot minimum). keeperPick applies either way (the keeper is never a rider, §0.5)
    keeperPick: 0,    // §0.5: who the bot keeps on its flag, as a code. 0 = the toughest foot unit (the only pick so far;
                      // a Heavy Anti-Cavalry keeper or a Light Melee sweeper come later with bot styles). Never a mounted unit
    rides: 1,         // 1: Charge and Breakaway candidates with their own ride (Charge's end hex, Breakaway's taps); 0: riders
                      // played like foot units (the standing Charge and the direct Breakaway the engine lands, as any special)
    rideHexes: 4,     // rides tried from the rider's own hex and from its best few move hexes, never every hex it could reach
    rideCands: 12,    // at most this many candidates per special per starting hex (the best by the engine's exact damage)
    chargeGuess: 2,   // the multiplier it expects from a warmed Charge next turn (its warm-up value and the threat of an enemy's)
    breakGuess: 2,    // the hits it expects from a warmed Breakaway next turn, in normal hits
    trampleBrace: 0.5,// value of a braced HC's Trample (in its damage) when enemy melee can reach it next turn
    pursuitBrace: 0.5,// value of a braced LC's Pursuit (in its damage) for each enemy next to it now
    lastFoot: 1,      // its last foot unit is valued as that unit plus the flag it alone can hold (and the enemy's the same)
    warmRide: 0       // Brief 043 (F012-7): a rider warms Charge or Breakaway only when its best ride next turn, from where it
                      // stands, is worth at least warmRide x its guess (chargeGuess, breakGuess). 0 = no check (Brain 11)
  };

  /* Brain 12 (Brief 043, 2026-12-12): Brain 11 with Stage A's winners, one value per setting for every format.
     arcPair 0 (F041-1): a hex-centre pair no longer counts in its Arc Hit estimate, so it stops holding Arc Hit warm for
     pairs that never form (5v5 turn-limit share 36.8% -> 28.3% on F041-1's seeds, 200 per side). trampleBrace 0: a braced
     Heavy Cavalry no longer counts its Trample as a reason to brace (9v9 head to head 55.8% of decisive games vs Brain 11,
     +2.2 SE; flat at 13v13). warmRide, fortBrace and fortGuard stay off: no value helped (Report, Brief 043). */
  const BRAIN_12 = JSON.parse(JSON.stringify(BRAIN_11));
  BRAIN_12.id = "brain12"; BRAIN_12.name = "Brain 12 (Cavalry tuning)";
  BRAIN_12.note = "Brain 11 tuned: it stops holding Arc Hit ready for pairs of enemies that never form, and its Heavy Cavalry braces less for Trample.";
  BRAIN_12.model.arcPair = 0;
  BRAIN_12.cav.trampleBrace = 0;

  /* Brain 13 (Brief 049, 2026-12-13): Brain 12 plus Brain 9's victory values exactly as shipped (Game Laws 2.7: a draw at
     the limit is worth 0, so a side ahead on units but level on the flag must press), an empty per-format block, and two
     holder settings from Game 4 (seed SWBG-YNVY-7PUT, turn 13), each 1 on, 0 off:
     fortPull: when our flag would be empty and an enemy can pull next turn, its best single pull (pull Strength plus the
       Support its friends can bring into our goal zone, on the top die) is read against what is left; if it reaches,
       the fort cost is fortFlag (Brain 11 summed average pulls only: 8 against 10 left in Game 4).
     loneHold: when the holder is its side's last unit and an enemy could pull our flag next turn, it leaves the flag only
       when the race check (every enemy unit's pulls, not only a lone holder's) says its attack brings the enemy flag down
       first. Not Brain 9's spend group (it cost wins in brief 020). With playToFinish, fortPull and loneHold all 0 it
       plays Brain 12. */
  const BRAIN_13 = JSON.parse(JSON.stringify(BRAIN_12));
  BRAIN_13.id = "brain13"; BRAIN_13.name = "Brain 13 (plays to finish)";
  BRAIN_13.note = "Brain 12 that values how a game ends (finish 3, win on the clock 1, draw 0, lose -1): near the turn limit it presses a lead that is only on units, since level on the flag is a draw. Its holder stays on a threatened flag: it reads the enemy's best single pull with Support, and a lone holder leaves only when its own attack wins the race.";
  BRAIN_13.victory = JSON.parse(JSON.stringify(BRAIN_9.victory));
  BRAIN_13.perFormat = { 5: {}, 7: {}, 9: {}, 13: {} };   // per-format values (F022-10): none yet; the 13v13 opening value goes here
  Object.assign(BRAIN_13.model, { fortPull: 1, loneHold: 1 });

  /* Brain 14 (Brief 050, 2026-12-15): Brain 13 (the default after Brief 049) plus one setting, model.holdEvade, read only
     on rule sets with bankEvade (v3.14). 0: an Evade is now or never, as Brain 13 plays it. 1 (ships on): a pending Evade
     is one more activation the plan may put after other units' attacks (so the waiting unit's Support counts), and it is
     planned again after a special as after a roll; before ending the turn it takes every held Evade that scores above
     staying, and ends the unit otherwise. 2 (lab only, an upper bound): every Evade is held until no other unit can act.
     On every rule set without bankEvade it plays Brain 13 game for game, whatever holdEvade says. */
  const BRAIN_14 = JSON.parse(JSON.stringify(BRAIN_13));
  BRAIN_14.id = "brain14"; BRAIN_14.name = "Brain 14 (banked Evade)";
  BRAIN_14.note = "Brain 13 that, where the rules let an Evade wait (v3.14), lets its Light units attack, give Support to the attacks that follow, and step away before the turn ends.";
  BRAIN_14.model.holdEvade = 1;

  /* Brain 15 (Brief 051, Riding): Brain 13 (the default on main when the build started; Brain 14 shipped but is not the
     default) plus three Cavalry settings, each read only when its side has a mounted unit, so 5v5 and 7v7 play Brain 13
     game for game. At the values below (the base values) it plays exactly as Brain 13; Stage A screens each one.
     warmFromRide (F043-3): a rider's warm-up is worth (1 - w) x its guess + w x its best ride next turn (from its own hex
     and its rideHexes best move hexes). pursuitSetup: a braced Light Cavalry with Pursuit ready is worth this x (Pursuit's
     damage + the Pursued Stamina loss) for each enemy next to it that could step away. riderCaution: a rider out alone (no
     friend next to it, no kill this turn) counts the hits it could take next turn this many times. Stage A picked
     riderCaution 1.5 and kept the other two at their base values (below). */
  const BRAIN_15 = JSON.parse(JSON.stringify(BRAIN_13));
  BRAIN_15.id = "brain15"; BRAIN_15.name = "Brain 15 (Riding)";
  BRAIN_15.note = "Brain 13 that keeps its riders out of reach when they would end a turn alone: a rider with no friend beside it and no kill counts the hits it could take next turn one and a half times.";
  // Stage A (17 Dec, 400 games a line, by the rule in the brief's Report): riderCaution 1.5 gained on all four readings
  // (head to head vs Brain 13 +1.5 at 9v9, +14.4 at 13v13; the bar +9.4 and +10.9); warmFromRide lost at every value
  // (9v9 head to head 38 to 41%) and pursuitSetup showed no effect at 0.5 and 1 and lost at 2, so both stay at 0.
  Object.assign(BRAIN_15.cav, { warmFromRide: 0, pursuitSetup: 0, riderCaution: 1.5 });

  /* Brain 16 (Brief 059, Evade holding): Brain 15 (the default after Brief 051) plus Brain 14's one setting,
     model.holdEvade, at the value Brain 14 ships (1). It rides as Brain 15 and, where the rules let an Evade wait (v3.14),
     holds Evades as Brain 14 does. No step is hard-coded (no "finish with a Heavy", no "the healthiest unit kills"): who
     strikes, in which order, and whether a waiting unit steps or stays is left to the plan search, as in Brain 14. With
     holdEvade 0 it plays Brain 15 game for game; on rule sets without bankEvade it plays Brain 15 at any value. */
  const BRAIN_16 = JSON.parse(JSON.stringify(BRAIN_15));
  BRAIN_16.id = "brain16"; BRAIN_16.name = "Brain 16 (Evade holding)";
  BRAIN_16.note = "Brain 15 that, where the rules let an Evade wait (v3.14), lets its Light units attack, give Support to the attacks that follow, and step away before the turn ends (Brain 14's Evade holding).";
  BRAIN_16.model.holdEvade = 1;

  /* Brain 17 (Brief 060, Breakaway weave): Brain 16 (the default when the build started) plus one setting, cav.weaveTaps,
     read only on rule sets with the weave (v3.15). 1: Breakaway's tap candidates are every enemy in reach of any type
     (an enemy hit from the side needs the rider only next to it), nearest first, at most 3 as before. 0: Brain 16's
     candidates (Ranged or Light foot units only), so it plays Brain 16 game for game on every preset. */
  const BRAIN_17 = JSON.parse(JSON.stringify(BRAIN_16));
  BRAIN_17.id = "brain17"; BRAIN_17.name = "Brain 17 (Breakaway weave)";
  BRAIN_17.note = "Brain 16 that, where Breakaway hits every enemy it passes (v3.15), plans its Breakaways through any enemy in reach, riders and spears included.";
  BRAIN_17.cav.weaveTaps = 1;
  // Brief 069 (rule set v3.18): what a braced Light Ranged with its Quick Draw ready is worth, times Quick Draw's damage x
  // model.hp, when bracing pays (bot.js quickDraw5, the Editor's three conditions, F069-2). 0 at 5v5. Read only where a card has Quick
  // Draw, so every rule set up to v3.17 plays game for game at any value.
  BRAIN_17.model.quickDrawBrace = 1.5;
  BRAIN_17.perFormat[5].quickDrawBrace = 0;

  /* Brain 18 (Brief 067): Brain 17 (its quickDrawBrace included) plus settings, each at the value that changes nothing, so
     as copied it plays Brain 17 game for game:
     approach.respectOnce: read with respect 1; each warm special charges one unit, and Charge and Breakaway use the guesses.
     approach.standoff, quietStart: after quietStart side-turns with no attack, special or pull, over the next 4, model.risk
       and warmedRespect fall to (1 - standoff) of their value. Never in the opening.
     model.killBonus: extra value for each enemy unit removed. model.fortSoon: fort defence looks two enemy turns ahead.
     model.holdEvade 3 (a new value of an old setting): hold an Evade only while a friend's attack could count its Support. */
  const BRAIN_18 = JSON.parse(JSON.stringify(BRAIN_17));
  BRAIN_18.id = "brain18"; BRAIN_18.name = "Brain 18 (stand-offs and finishing)";
  BRAIN_18.note = "Brain 17 with new settings for warm specials, stand-offs, finishing a unit and guarding its flag. All are off, so it plays as Brain 17 until the screens pick values.";
  Object.assign(BRAIN_18.model, { killBonus: 0, fortSoon: 0 });
  Object.assign(BRAIN_18.approach, { respectOnce: 0, standoff: 0, quietStart: 6 });

  const LABELS = {
    unitBase: ["Unit on the field", "Value of having a unit at all, so a kill is worth this plus the unit's HP."],
    keeperBase: ["Flagkeeper bonus", "Extra value of the Flagkeeper, on either side."],
    hp: ["Per HP", "Value per HP point on a unit; damage dealt is worth this per point."],
    pull: ["Per flag point", "Value per point pulled off the enemy flag, and cost per point off ours."],
    danger: ["Danger", "Cost per point of damage the enemy could deal next turn: each enemy's best attack or pull."],
    pressure: ["Pressure", "Value per point of damage it could deal on its next turn: its units' best attacks and pulls."],
    advance: ["Advance", "Field units: value per hex closer to the enemy flag."],
    engage: ["Engage", "Melee field units: value per hex closer to the nearest enemy."],
    spacing: ["Ranged spacing", "Ranged units: cost per hex away from full range to the nearest enemy."],
    cohesion: ["Stay together", "Value per friend next to a unit, counting up to 2."],
    keeperHome: ["Keeper leash", "Flagkeeper: cost per hex beyond its leash."],
    defend: ["Keeper defends", "Flagkeeper: cost per hex from its flag while enemies are within 2 of it."],
    braceCost: ["Brace cost", "Cost of bracing, for the lost Stamina next turn."],
    endTurnBar: ["End-turn bar", "It ends its turn when no action is worth more than this."],
    keeperLeash: ["Leash length (hexes)", "How far the Flagkeeper may stray from its flag before the leash cost starts."],
    commitKeeperWhenAhead: ["Commit keeper when ahead by", "Drop the leash when this many units ahead."],
    lateTurns: ["Late-game turns", "Drop the leash this many turns before the limit when not ahead on pulls."],
    noise: ["Sloppiness", "Random wobble added to every score. 0 always plays its best move."],
    pauseMs: ["Pause (ms)", "Pause between its actions on the board, so you can follow them."],
    // Brain 5's value model (Brief 006)
    "model.unit": ["Unit on the field", "Value of having a unit at all. Removing an enemy unit is worth this plus its HP; losing one of ours costs the same."],
    "model.hp": ["Per HP", "Value of each HP point, ours or theirs. Damage dealt and damage taken both count at this rate."],
    "model.pull": ["Per flag point", "Value of each point of damage on the enemy flag (from pulls or hits on its holder), and the cost of each point on ours."],
    "model.risk": ["Fear of damage taken", "How much it counts the damage the enemy can realistically do back next turn: their movement, range and Command; our Armor, Brace, Dodge room and Support. Higher plays safer."],
    "model.pressure": ["Value of threats", "How much it counts the damage it could do on its own next turn. Higher plays more forward."],
    "model.stamina": ["Next turn's Stamina", "Value of each point of Stamina a unit will start next turn with. Bracing costs 1 point (a braced unit starts with 2), so this is what a brace has to beat."],
    "model.advance": ["Advance", "Value of each hex closer to the enemy flag, for every unit except the one holding our flag."],
    "model.home": ["Holder stays home", "Cost of each hex our flag holder is away from our flag."],
    "model.arcEmpty": ["Arc Hit at a hex", "1: on rule sets that allow it, it may centre Arc Hit on an empty hex or a friend's hex to catch two enemies, and expects the enemy to. 0: Arc Hit aims only at enemies."],
    "model.arcPair": ["Arc Hit pair", "Weight of two enemies one hex-centred Arc Hit could catch together, when it values a warmed Arc Hit (its own and the enemy's). 0.5 = the same as a friend next to the target."],
    "model.fortBrace": ["Fort brace", "While our holder is on its flag and the enemy could finish it next turn: value of bracing it, times the HP the brace would save over the enemy's hits. 0 = off."],
    "model.fortGuard": ["Fort guard", "While our holder is on its flag and the enemy could finish it next turn: value of each friend within 2 hexes of it (up to 2), times the value per flag point. 0 = off."],
    "model.fortPull": ["Fort pull (1 on, 0 off)", "When our flag would be empty, it reads the enemy's best single pull next turn: pull Strength plus the Support its friends can bring into our goal zone, on the top die. If that could bring the flag down, leaving costs the Fort flag price. 0: only the sum of average pulls counts (Brain 12)."],
    "model.loneHold": ["Lone holder stays (1 on, 0 off)", "When the holder is its side's last unit and an enemy could pull our flag next turn, it leaves the flag only when the race check says its attack brings the enemy flag down before any enemy unit can bring ours down. 0: no such check (Brain 12)."],
    "model.killBonus": ["Finish a unit", "Extra value for each enemy unit it removes, by any attack, special or ride. Its own losses keep their price. Higher puts finishing a hurt enemy before spreading damage. 0 = off."],
    "model.fortSoon": ["Fort looks two turns ahead (1 on, 0 off)", "1: Fort brace and Fort guard count every enemy that could strike the holder within two of its turns. 0: only those that could strike next turn. Does nothing while both of those are 0."],
    "model.holdEvade": ["Hold an Evade (0, 1, 2, 3)", "On rule sets where an Evade waits until the end of the turn: 1 lets a Light unit that has attacked wait while other units attack (it still gives Support), then step away if that scores better than staying. 2 always waits until no other unit can act (a lab ceiling). 3: as 1, but only while a friend could still make an attack that counts its Support; otherwise it settles its step first. 0: it steps at once or not at all, as before."],
    "model.quickDrawBrace": ["Quick Draw worth", "On rule sets with Quick Draw (v3.18): a braced Light Ranged with its Quick Draw ready is worth this many times Quick Draw's damage when an enemy could hit it from 2 or 3 hexes next turn without removing it, no melee enemy could get next to it, and no enemy is in its own range. 0 = off (its value at 5v5)."],
    "model.fortFlag": ["Fort flag", "Fort flag: the price of leaving our flag where the enemy could pull it down next turn. 0 = Brain 10's old cost."],
    "model.flagDanger": ["Empty flag danger", "Cost of leaving our flag empty where enemy units could pull it down next turn."],
    "model.clock": ["Clock weight", "Value of being ahead on the tiebreak (more flag damage, then fewer units lost), and the cost of being behind, on the last turn. Earlier it counts for less, and nothing before the clock starts."],
    "model.clockTurns": ["Turns of clock pressure", "How many turns before the turn limit the clock starts to count. It grows evenly to the full Clock weight on the last turn. 0 turns the clock off."],
    "model.evade": ["Keep an Evade step", "Cost of an attack by a Light unit, next to its target, that leaves it no legal step to Evade: this many times the damage the target is expected to hit back with next turn. Higher keeps movement, Stamina and Command for the step."],
    // Brain 7 (Brief 019): the lead. The five behaviours are switches: 1 on, 0 off.
    "lead.lead": ["B1 Know the lead (1 on, 0 off)", "Counts material: each unit other than the holder is worth its unit cap times its share of HP left. Values the lead as (ours − theirs) ÷ (ours + theirs), so it likes even trades when ahead and avoids them when behind. B2 to B5 need this on."],
    "lead.care": ["B2 No bad trades when ahead (1 on, 0 off)", "When ahead, an attack that likely loses the attacker next turn scores low, unless a kill is likely or a friend can join it this turn or next."],
    "lead.storm": ["B3 Storm together (1 on, 0 off)", "While storming, values spare units standing where they can reach the enemy goal zone and attack next turn, and doesn't send one unit alone at the enemy holder when more could join next turn."],
    "lead.holderJoins": ["B4 Holder joins the storm (1 on, 0 off)", "When the enemy has only its holder, our holder may leave our flag to storm, but only if the enemy holder can't reach our flag and pull it down first."],
    "lead.regroup": ["B5 Regroup when behind (1 on, 0 off)", "When behind, values keeping units within 2 hexes of a friend and avoids lone losing attacks, while there are enough turns left to gather and come again. Late in the game it commits everything."],
    "lead.aheadAt": ["Ahead by", "It counts as ahead (or behind) when the material lead is at least this much. A full-HP unit of 1 unit cap is worth 1."],
    "lead.leadWeight": ["Lead weight", "Value of the lead ratio, (ours − theirs) ÷ (ours + theirs). Higher trades down harder when ahead."],
    "lead.killChance": ["Kill chance that justifies a lone attack", "When ahead, a lone attack that likely loses the attacker is still fine if it kills at least this often (0.5 = half the time)."],
    "lead.aheadCaution": ["Caution when ahead", "When ahead, its fear of damage taken is multiplied by this. 1 means no extra caution."],
    "lead.stormLead": ["Storm when ahead on both by", "When ahead on material and on flag damage, it storms only with a material lead of at least this; below it, it holds. Ahead on material but not on flag damage, it always storms."],
    "lead.stormMin": ["Strike together with", "It attacks the enemy holder when at least this many units can attack it this turn, or when waiting gains nothing."],
    "lead.gather": ["Gather weight", "While storming: value per point of flag damage its spare units could do next turn from the enemy goal zone."],
    "lead.press": ["Press the holder", "While storming: extra value of each point of damage on the enemy holder and its flag together. Without it, one hit on a braced holder scores about even (the parry back against the share that reaches the flag), so the storm gathers and then waits."],
    "lead.regroupSpare": ["Regroup spare turns", "It regroups only while the turns left are at least the turns needed to gather and strike plus this many."],
    "lead.together": ["Stay together when behind", "While regrouping: cost of each unit with no friend (other than the holder) within 2 hexes."],
    // Brain 8 (Brief 022): the approach. The four behaviours are switches: 1 on, 0 off.
    "approach.holderJoins": ["B4 Holder joins the storm (1 on, 0 off)", "When the enemy has only its holder, our holder may leave our flag to storm, but only if the enemy holder can't reach our flag and pull it down first. The same as Brain 7's B4, on its own."],
    "approach.safe": ["A1 Safe approach (1 on, 0 off)", "A unit that ends its turn where an enemy can strike it first next turn, without having struck this turn and with no friend able to hit that enemy back next turn, counts that first strike as already taken. Striking first, or with a friend covering, is still fine."],
    "approach.respect": ["A2 Respect a warmed special (1 on, 0 off)", "Units in reach of an enemy's warmed-up special next turn count its full damage (the multiplier, Arrow Storm ignoring Dodge, Arc Hit's extra targets), so stepping out, bracing where the brace saves the unit, or striking the warmed unit first wins when it beats staying."],
    "approach.respectOnce": ["One target per special (1 on, 0 off)", "Read when A2 is on. 1: each enemy warmed-up special counts only against the one unit in its reach it would cost most, and Charge and Breakaway count at the Cavalry guesses. 0: it counts against every unit in its reach."],
    "approach.standoff": ["Break a stand-off", "From 0 to 1. After a long stretch with no attack, special or pull by either side, how much of its fear of damage and of warmed specials it drops, evenly over 4 side-turns. The first attack brings it all back. Never before the first damage of the match. 0 = off."],
    "approach.quietStart": ["Quiet side-turns before that", "How many side-turns in a row without an attack, special or pull, both sides counted, before its fear starts to drop."],
    "approach.tempo": ["A3 Opening tempo (1 on, 0 off)", "Uses the two opening sliders below until the first damage of the match (any unit hurt or any flag pulled)."],
    "approach.firstStrike": ["First-strike weight", "A1: how much of the enemy's expected first strike (and the unit, if that strike would remove it) it counts as already taken. Higher keeps out of reach more."],
    "approach.warmedRespect": ["Warmed special weight", "A2: how much of a warmed special's full damage (and the unit, if it would be removed) it counts for each unit in its reach. Higher steps out or braces more."],
    "approach.tempoFirst": ["Opening tempo, moving first", "From -1 (sit back near its deploy area and let the enemy come) through 0 (as Brain 5) to +1 (close fast and strike first). Scales its advance and its first-strike caution during the opening."],
    "approach.tempoSecond": ["Opening tempo, moving second", "The same slider for when it moves second, like White and Black in chess."],
    // Brain 9 (Brief 020): victory values and the spent opening. Switches: 1 on, 0 off.
    "victory.playToFinish": ["Play to finish (1 on, 0 off)", "Values each way a game can end by the numbers below, and near the turn limit values every position by how the game is likely to end. Off, it plays like Brain 8."],
    "victory.finish": ["Finish (win by full pull, holder KO or TKO)", "Value of finishing the enemy."],
    "victory.clockWin": ["Win on the clock", "Value of winning at the turn limit on flag damage."],
    "victory.draw": ["Draw", "Value of a draw, including a turn-limit game level on flag damage (fewer units lost counts as a draw)."],
    "victory.clockLoss": ["Loss on the clock", "Value of losing at the turn limit on flag damage."],
    "victory.finished": ["Being finished", "Value of losing by full pull, holder KO or TKO. Below the clock loss, it guards its flag even when it is losing on the clock."],
    "victory.endWeight": ["Ending weight", "Value points per point of the likely ending's value, on the last turn. Higher presses (or guards) harder near the limit."],
    "victory.endTurns": ["Turns of ending pressure", "How many turns before the limit the likely ending starts to count. It grows evenly to full on the last turn."],
    "victory.guardBlocks": ["Attackers a guard ties up", "Each of its units in or next to its own goal zone (not the holder) is taken to stop this many enemy attackers reaching its flag next turn. The same for the enemy's guards."],
    "spend.spendOpening": ["Spend the opening Command (1 on, 0 off)", "On its own first turn, Command left unspent costs the value below, so it advances into shape or warms up instead of leaving Command unused. Walking into a warmed enemy special's reach still counts that special's full damage."],
    "spend.spareCommand": ["Unspent first-turn Command", "Value points lost per point of Command left unspent at the end of its first turn."],
    "model.useSpecials": ["Use specials", "1: warms up and fires specials (rule sets with specials only), and fears the enemy's warmed-up ones. 0: ignores specials."],
    "model.special": ["Warmed special's worth", "Weight on what a warmed-up special is likely to add next turn over a normal hit, at its best reachable target. Higher warms up more often."],
    "model.warmSlack": ["Warm-up reach slack", "Hexes to spare when it judges whether a target will be in reach of the special next turn. Higher warms up only when the target is already close."],
    "model.warmCost": ["Warm-up cost", "Value points a warm-up costs in a plan, for the Stamina and Command it spends this turn. Higher warms up only when the special is clearly coming."],
    "model.specialMargin": ["Special margin", "How many value points firing a special must beat the unit's other choices by. Higher saves specials for bigger moments (an unfired special lapses)."],
    "plan5.warmMoves": ["Warm-up moves tried", "Warm up, then move: tried after this many of the unit's best moves. More is slower."],
    "plan5.beam": ["Plans kept per step", "How many whole-turn plans it keeps while it builds them up, unit by unit. More is slower and looks wider."],
    "plan5.perUnit": ["Choices per unit", "How many of each unit's best activations (move, attack, brace, Evade) it combines into plans."],
    "cav.taught": ["Cavalry taught", "1: it uses its Cavalry knowledge (the settings below). 0: it plays riders like foot units (the keeper pick still applies)."],
    "cav.keeperPick": ["Keeper pick", "Who it keeps on its flag, as a code. 0: its toughest foot unit (the only pick so far). Never a mounted unit; with no foot unit left, none."],
    "cav.rides": ["Plan rides", "1: it plans Charge's end hex and Breakaway's taps. 0: it plays riders like foot units (standing Charge, direct Breakaway)."],
    "cav.rideHexes": ["Ride starts", "Rides are tried from the rider's own hex and from this many of its best move hexes."],
    "cav.rideCands": ["Rides per start", "At most this many Charge or Breakaway candidates per starting hex, the best by exact damage."],
    "cav.chargeGuess": ["Charge guess", "The multiplier it expects from a warmed Charge next turn, its own or an enemy's."],
    "cav.breakGuess": ["Breakaway guess", "The hits it expects from a warmed Breakaway next turn, in normal hits."],
    "cav.trampleBrace": ["Trample worth", "Share of Trample's damage (on v3.18, a share of the HP it has left) a braced Heavy Cavalry is worth while enemy melee can reach it."],
    "cav.pursuitBrace": ["Pursuit worth", "Share of Pursuit's damage a braced Light Cavalry is worth for each enemy next to it. On v3.18 Pursuit deals no damage, so this adds nothing there."],
    "cav.warmRide": ["Warm only for a ride", "A rider warms Charge or Breakaway only when its best ride next turn, from where it stands, is worth at least this times its guess. 0 = no check."],
    "cav.warmFromRide": ["Warm-up from the ride", "How much a rider's warm-up is worth from the best ride it could make next turn (from where it stands and its best few move hexes) rather than from the guess above: 0 = the guess alone, 1 = the ride alone (no ride next turn, no worth)."],
    "cav.pursuitSetup": ["Pursuit set-up", "A braced Light Cavalry with its Pursuit ready is worth this times Pursuit's damage (none on v3.18) and the Stamina it takes, for each enemy next to it that could step away from it (that enemy must choose: take the Pursuit or stay). 0 = off."],
    "cav.riderCaution": ["Lone rider caution", "The hits a rider could take next turn count this many times when it ends its turn with no friend next to it and no kill this turn. 1 = as any unit."],
    "cav.weaveTaps": ["Weave taps (1 on, 0 off)", "On rule sets where Breakaway hits every enemy it passes: 1 plans Breakaways through any enemy in reach, of any type. 0: only through Ranged or Light foot units, as before."],
    "cav.lastFoot": ["Last foot unit", "Its last foot unit counts as that unit plus the flag it alone can hold (the enemy's too)."],
    "plan5.workCap": ["Work cap", "The most positions it may weigh up in one turn, counting every plan of that turn. When a turn would need more, it searches narrower (fewer choices per unit, then fewer plans) and stops planning again once the cap is spent; every unit still acts. 0 means no cap. It counts work, not seconds, so every device plays the same move."]
  };

  // The brain a new match gives the computer side, and the one the release run plays against itself (Brief 031,
  // amendment 6, H4: moved here from app.js, so a screen change can't change the release exam).
  const DEFAULT_OPPONENT = "brain17";   // Brief 060 (Stage B passed the rule for the default; was brain16, Brief 059; brain15, Brief 051; brain13, Brief 049, F049-1; brain12, Brief 043; brain11, Brief 040)
  const api = { DEFAULT_OPPONENT, DEFAULT_BRAINS: { standard: STANDARD, easy: EASY, kitA: KIT_A, kitA2: KIT_A2, kitC: KIT_C, kitB: KIT_B, batchC: KIT_C2, kitD: KIT_D, brain5: BRAIN_5, brain6: BRAIN_6, brain7: BRAIN_7, brain8: BRAIN_8, brain9: BRAIN_9, brain10: BRAIN_10, brain11: BRAIN_11, brain12: BRAIN_12, brain13: BRAIN_13, brain14: BRAIN_14, brain15: BRAIN_15, brain16: BRAIN_16, brain17: BRAIN_17, brain18: BRAIN_18 }, BRAIN_LABELS: LABELS };
  if (typeof module !== "undefined") module.exports = api; else root.GGBrain = api;
})(this);
