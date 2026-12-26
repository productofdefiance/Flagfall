/* Flagfall Arena — the learn-to-play primer's lessons (Brief 046). Data only: every lesson, in order, and the chapters
   they sit in. No lesson has code of its own anywhere: board/primer/primer.js builds, checks and solves any lesson from
   this file, and board/tests/test_primer.js fails the build if a rule change breaks one.

   How a lesson is written
   - id: stable, e.g. "ch1.move". Progress is kept by id, so lessons can be reordered without losing anyone's progress.
   - chapter, group (the heading it sits under in its chapter), name (the row title), subject (the row's grey line).
   - teaches: the actions that are live. Every other action button is dimmed and does nothing (display only).
     Names: move, attack, reach, brace, special, pull, swap, undo; at deployment, deploy and fill (Fill rest).
     Cancel, End unit and End turn are never dimmed, nor deployment's Take back and Ready.
   - start (optional, Brief 054): "deploy" opens the lesson on the real deployment screen. setup.squad (a squad rule,
     e.g. "heavy") gives each side the computer's Pick lineup under that rule, the same squad as Your first match; the
     player places theirs and taps Ready, the opponent deploys as the computer does. Such a lesson has no units, marks,
     opponent or mustFail, and its goal is deployed.
   - dice (optional, Brief 054): "real" turns steady dice off for that lesson: the attack sheet shows the bar with no box,
     as in a match. The check still plays it with steady dice (a real-dice lesson's goal must not depend on the roll).
   - turn (optional, Brief 054): "last" sets the match's turn to the format's turn limit before the first action, so the
     player's End turn, then the opponent's turn, ends the match at the limit. One turn only.
   - setup.units: who is on the field, by class (card code) and by place. A place is a list of steps from the anchor
     (the field's centre): ahead, behind, aheadLeft, aheadRight, behindLeft, behindRight. "Ahead" is toward the enemy
     end. side "player" is your side, "enemy" the dummy's. role names the unit for goals and HP. at: "ownFlag"
     (Brief 054) puts the unit on its own side's flag: it holds the flag, as in a match.
     hp: omit for full HP, or one of
       { normalHitFrom: "<role>", placing } exactly one normal hit from that unit (the same numbers the attack sheet
         shows: the breakdown, then the normal die), so that attack removes it. placing: { role: mark } reads that hit
         with those units moved to those marks first (where the lesson expects the attack to come from, or the hex the
         hit unit must hold);
       { mostThisTurn: true } the most damage the player's side can deal it this turn, found by the check's own search:
         only the best plan removes it (Brief 053);
       { specialFrom: "<role>", centre: "<role>", placing } what that unit's special does to it, fired at the centre
         unit after `placing`, read as the special sheet reads it (Brief 053).
   - setup.marks: named hexes. A place (as above) is one hex; { nextToFlag: "player" | "enemy" } is every hex next to
     that flag. The goal's mark is highlighted on the field for reach, hold and keepOut goals; other marks (for HP rules
     and where the opponent walks) are never shown.
   - needs (optional): the rule-set switches the lesson's idea relies on (e.g. "specials"). A lesson runs only on the
     newest preset; the check skips it, and says so, on an older rule set without them (F053-1).
   - goal: never a number. Decided at once, mid-turn:
       { type: "reach", unit, mark }      that unit stands on the mark's hex;
       { type: "removed", unit }          that unit is at 0 HP and removed; { units: [...] } every unit listed;
       { type: "flagDown", side: "enemy" } the opponent's flag has fallen (the lesson-done sheet replaces the match's end);
       { type: "deployed" }               the player tapped Ready with every unit placed (start "deploy" only; Brief 054);
       { type: "attacked", unit }         that unit has made one attack, any result (Brief 054).
     Decided when the opponent's turn ends (Brief 053):
       { type: "hold", unit, mark }       that unit is on the field and on the mark;
       { type: "keepOut", unit, mark }    that opponent unit stands on none of the mark's hexes;
       { type: "flagStands", side: "player" } the player's flag still stands.
     Decided when the match ends (Brief 054):
       { type: "win" }                    the player's side wins, by any ending; a draw or a loss is missed.
     decide: "firstAttack" ends the lesson at the player's first attack: the goal met then, done; not, missed with
     missed.afterAttack.
   - opponent (optional, Brief 053): what the opponent's units do when the player ends the turn. Absent: End turn ends the
     attempt. "act": each opponent unit, in set-up order, pulls the player's flag if it can; else attacks the player's
     unit with the lowest HP it can hit from where it stands (ties: set-up order); else stays. { walkTo: "<mark>" }:
     each moves to the hex it can reach this turn nearest any hex of that mark, never away, and does nothing else.
     "hold": its units stand (only for lessons of more than one turn, or on the last turn). Every opponent action goes through the engine.
     The card must say what the opponent will do whenever it acts.
   - turns (optional, default 1): the player's turns. End turn before the last passes to the player's next turn (Stamina
     and Command come back as in a match); End turn on the last ends the attempt.
   - text.goal / text.why: the lesson card. Any number or name is a {token}, filled from the rule set the lesson runs on:
     {unit:HM} a class name, {special:HM} that class's special (board/abilities.js), {stamina}, {command},
     {heavyHexCost}, {heavyMoveCap}, {supportBonus}, {game:<key>}, {card:<code>.<key>}; {dice} ("two dice" or "a die")
     and {deployRings} (the format's deploy distance from the flag) (Brief 054). A token nothing fills fails the check.
   - done: the lesson-done sheet's line (its title is always PRIMER.doneTitle, "Lesson complete").
   - missed: the missed sheet's title and line when the attempt ends without the goal; afterAttack: { title, line } when
     a decide-by-first-attack lesson's attack falls short; removed: { title, line } when a hold goal's unit was removed.
     {hpLeft} is the goal unit's HP at that moment; {dealt} the damage of its first attack (Brief 054).
   - mustFail (optional): a variant in which the goal must be impossible: without (roles left out of the set-up),
     withoutTeach (actions left out of teaches), command or stamina (that rule-set number changed, e.g. -1, for this
     lesson only). A variant keeps the full lesson's HP.

   How a lesson reads (the Editor, 14 Dec: rules for every chapter, not just chapter 1)
   - Nothing is written on the field: no labels over units ("Dummy") or hexes ("Go here"). The highlight is enough.
   - A unit is named by its class only once a lesson has taught classes (chapter 2, Read a unit). Before that it is
     "your unit", "your other unit" or "the opponent's unit".
   - The card's title is the goal in plain words. Its line says how to do it, the simplest way first (one more way at
     most), and at most one rule. No jargon a player hasn't met yet ("steady dice").
   - The done sheet is always titled "Lesson complete"; its line says what the player did and the rule it showed.
   - The missed line says what happened and what to do instead, and reacts to what the player did when it can
     (afterAttack, {hpLeft}).
   - Lessons stack: each set-up makes the player use what earlier lessons taught (move to attack, move to support).
   - Words match the game's own: a unit at 0 HP is "removed" (as the match log says); "KO" means a match won by
     knocking out the flag holder, so a lesson never says "knocked out" of a unit. Stamina, Command, HP as the game
     writes them. */
(function (root) {
  const PRIMER = {
    doneTitle: "Lesson complete",   // every lesson-done sheet (the Editor, 14 Dec)
    side: "S",        // the player's side: South, at the bottom of the field, as Approved UI v12 draws it (F046-1)
    size: 5,          // the 5v5 field
    anchor: "centre", // places are counted from the field's centre
    chapters: [
      { id: "ch1", n: 1, title: "The rules", blurb: "One idea at a time, in order. Ends with your first real match.",
        intro: "{count} lessons in order. Each keeps the earlier ones in play.", path: "set",
        groups: [{ id: "rules", title: "The rules" }, { id: "first", title: "Your first match" }],
        // Brief 054 §B: after the last lesson, a real match. Its row is done when that match ends, whatever the result.
        finale: { id: "ch1.first", title: "Then: a real match", line: "5v5 Heavy only, against the computer.", after: "ch1.ends",
          next: { title: "Your first match", line: "5v5, Heavy units only, against the computer." },
          sheet: { kicker: "Chapter 1 · Your first match", title: "A real match", line: "Everything from the lessons, against the computer. Nothing is dimmed and the dice are real.",
            rows: [["Format", "5v5"], ["Units", "Heavy only"], ["Opponent", "The computer"], ["Moves first", "The computer"], ["Your squad", "Picked for you; you place it"]] },
          // The computer moves first (the Editor, 18 Dec): the player's first turn then has full Command, so the
          // first-turn Command needs no explaining yet.
          match: { size: 5, squad: "heavy", first: "computer" } } },
      { id: "ch2", n: 2, title: "Unit types", blurb: "What Light, Ranged, Mounted units do differently. Start with Read a unit, then any path.", path: "free", hint: "Best after chapter 1", groups: [] },
      { id: "ch3", n: 3, title: "The units", blurb: "Each unit’s own brace and special. Any unit, any order.", path: "free", hint: "Best after chapter 2", groups: [] }
    ],
    lessons: [
      {
        id: "ch1.move", chapter: "ch1", group: "rules", name: "Move", subject: "Getting around the field.",
        teaches: ["move"],
        setup: {
          units: [
            { role: "you", side: "player", card: "HM", at: [] },
            { role: "dummy", side: "enemy", card: "HM", at: ["ahead", "ahead", "ahead", "ahead", "ahead"] }
          ],
          marks: { goal: ["ahead", "ahead"] }
        },
        goal: { type: "reach", unit: "you", mark: "goal" },
        text: { goal: "Move your unit to the highlighted hex.", why: "Tap your unit, then tap the highlighted hex twice. Or drag your unit there." },
        done: { line: "Your unit stepped onto the highlighted hex. Each step costs Stamina, and every unit gets more next turn." },
        missed: { title: "Not there yet", line: "The turn ended before your unit reached the highlighted hex." }
      },
      {
        id: "ch1.attack", chapter: "ch1", group: "rules", name: "Attack", subject: "Striking an enemy beside you.",
        teaches: ["move", "attack"],
        setup: {
          units: [
            { role: "you", side: "player", card: "HM", at: [] },
            { role: "dummy", side: "enemy", card: "HM", at: ["ahead", "ahead"], hp: { normalHitFrom: "you", placing: { you: "beside" } } }
          ],
          marks: { beside: ["ahead"] }
        },
        goal: { type: "removed", unit: "dummy" },
        text: { goal: "Attack the opponent’s unit.", why: "Move beside it and tap Attack. The boxed number on the bar is the damage you’ll deal; a unit at 0 HP is removed." },
        done: { line: "Your unit attacked the opponent’s unit and took it to 0 HP. A unit at 0 HP is removed." },
        missed: { title: "Still standing", line: "The turn ended with the opponent’s unit still on the field. Move beside it and tap Attack." }
      },
      {
        id: "ch1.support", chapter: "ch1", group: "rules", name: "Support", subject: "Teaming up on one target.",
        teaches: ["move", "attack"],
        setup: {
          units: [
            { role: "you", side: "player", card: "HM", at: [] },
            { role: "friend", side: "player", card: "HM", at: ["behindLeft", "behindLeft"] },
            { role: "dummy", side: "enemy", card: "HM", at: ["ahead"], hp: { normalHitFrom: "you", placing: { friend: "beside" } } }
          ],
          marks: { beside: ["aheadLeft"] }
        },
        goal: { type: "removed", unit: "dummy", decide: "firstAttack" },
        text: { goal: "Remove the opponent’s unit with one attack.", why: "One unit alone can’t do it. Move your other unit beside it first: each friend beside the target adds to the attack." },
        done: { line: "Your other unit beside the target added to the attack, and one attack was enough." },
        missed: { title: "Still standing", line: "The turn ended with the opponent’s unit still on the field. Move your other unit beside it, then attack.",
          afterAttack: { title: "One short", line: "Your attack left it on {hpLeft} HP. Move your other unit beside it first, then attack." } },
        mustFail: { without: ["friend"] }
      },
      {
        id: "ch1.stamina", chapter: "ch1", group: "rules", name: "Stamina", subject: "Each unit’s energy for the turn.",
        teaches: ["move", "attack"],
        setup: {
          units: [
            { role: "you", side: "player", card: "HM", at: [] },
            { role: "foe", side: "enemy", card: "HM", at: ["ahead", "ahead", "ahead"], hp: { normalHitFrom: "you", placing: { you: "beside" } } }
          ],
          marks: { beside: ["ahead", "ahead"] }
        },
        goal: { type: "removed", unit: "foe" },
        text: { goal: "Remove the opponent’s unit this turn.", why: "Your unit has {stamina} Stamina: each step costs {heavyHexCost} and an attack {game:attackCost}. Walk straight there." },
        done: { line: "Your unit spent all its Stamina on its steps and the attack. Every unit gets its Stamina back next turn." },
        missed: { title: "Out of Stamina", line: "Your unit had no Stamina left to attack. Walk straight to the opponent’s unit, then attack." },
        mustFail: { stamina: -1 }
      },
      {
        id: "ch1.command", chapter: "ch1", group: "rules", name: "Command", subject: "Your side’s orders for the turn.",
        teaches: ["move", "attack"], needs: ["supportPerUnit"],
        setup: {
          units: [
            { role: "foe", side: "enemy", card: "HM", at: ["ahead"], hp: { mostThisTurn: true } },
            { role: "you", side: "player", card: "HM", at: ["behind"] },
            { role: "second", side: "player", card: "HM", at: ["behind", "behind"] },
            { role: "third", side: "player", card: "HM", at: ["aheadLeft", "aheadLeft"] },
            { role: "fourth", side: "player", card: "HM", at: ["aheadRight", "aheadRight"] }
          ]
        },
        goal: { type: "removed", unit: "foe" },
        text: { goal: "Remove the opponent’s unit this turn.", why: "It takes an attack from all four of your units, and every step and attack spends your side’s {command} Command." },
        done: { line: "All four attacks landed on your side’s last Command. Every unit shares it, and it comes back in full each turn." },
        missed: { title: "Out of Command", line: "Your side’s Command ran out with the opponent’s unit still standing. Every step spends Command, even ones you didn’t need." },
        mustFail: { command: -1 }
      },
      {
        id: "ch1.brace", chapter: "ch1", group: "rules", name: "Brace", subject: "Defending against attacks.",
        teaches: ["move", "attack", "brace"],
        setup: {
          units: [
            { role: "you", side: "player", card: "HA", at: ["behind"], hp: { normalHitFrom: "foe", placing: { you: "hold" } } },
            { role: "foe", side: "enemy", card: "HM", at: ["ahead"] }
          ],
          marks: { hold: [] }
        },
        opponent: "act",
        goal: { type: "hold", unit: "you", mark: "hold" },
        text: { goal: "Keep your unit on the highlighted hex through the opponent’s turn.", why: "The opponent’s unit will attack it. Move there, then tap Brace: every hit on a braced unit loses {game:braceReduction}." },
        done: { line: "Your unit braced, took {game:braceReduction} less from the hit and held the hex. Bracing ends that unit’s turn." },
        missed: { title: "Not on the hex", line: "Your unit wasn’t on the highlighted hex when the opponent’s turn ended. Move there, then brace.",
          removed: { title: "Removed", line: "The opponent’s hit took your unit’s last HP. Move onto the hex, then tap Brace before you end the turn." } },
        mustFail: { withoutTeach: ["brace"] }
      },
      {
        id: "ch1.block", chapter: "ch1", group: "rules", name: "Block the way", subject: "Stopping enemies who step close.",
        teaches: ["move", "attack"],
        setup: {
          units: [
            { role: "you", side: "player", card: "HM", at: ["behind", "behind", "behind", "behind", "behindLeft", "behindLeft", "behindLeft"] },
            { role: "foe", side: "enemy", card: "HM", at: ["behind", "behind", "behind"] }
          ],
          marks: { flagSide: { nextToFlag: "player" } }
        },
        opponent: { walkTo: "flagSide" },
        goal: { type: "keepOut", unit: "foe", mark: "flagSide" },
        text: { goal: "Stop the opponent’s unit before it reaches your flag.", why: "On its turn it walks toward the highlighted hexes. An enemy that steps next to your unit must stop there." },
        done: { line: "Your unit blocked the way, and the opponent’s unit couldn’t reach your flag. An enemy has to stop when it steps next to your unit." },
        missed: { title: "It got through", line: "The opponent’s unit reached a hex next to your flag. Stand where its path passes next to your unit." },
        mustFail: { without: ["you"] }
      },
      {
        id: "ch1.special", chapter: "ch1", group: "rules", name: "Special attacks", subject: "Big moves that take a turn to warm up.",
        teaches: ["move", "attack", "special"], needs: ["specials"],
        turns: 2,
        setup: {
          units: [
            { role: "you", side: "player", card: "HM", at: ["behind", "behind"] },
            { role: "middle", side: "enemy", card: "HM", at: [], hp: { specialFrom: "you", centre: "middle", placing: { you: "from" } } },
            { role: "left", side: "enemy", card: "HM", at: ["behindLeft"], hp: { specialFrom: "you", centre: "middle", placing: { you: "from" } } },
            { role: "right", side: "enemy", card: "HM", at: ["behindRight"], hp: { specialFrom: "you", centre: "middle", placing: { you: "from" } } }
          ],
          marks: { from: ["behind"] }
        },
        opponent: "hold",
        goal: { type: "removed", units: ["middle", "left", "right"] },
        text: { goal: "Remove all three of the opponent’s units with one attack.", why: "Move next to them and tap {special:HM} to warm it up. Next turn it hits all three at once." },
        done: { line: "Your unit warmed up {special:HM}, then hit all three at once. A special always takes a turn to warm up." },
        missed: { title: "Not this time", line: "Warm up {special:HM} on your first turn, then fire it on the next." },
        mustFail: { withoutTeach: ["special"] }
      },
      {
        id: "ch1.flag", chapter: "ch1", group: "rules", name: "Take the flag", subject: "How you win.",
        teaches: ["move", "attack", "pull"], needs: ["fields"],
        setup: {
          units: [
            { role: "you", side: "player", card: "HM", at: ["ahead", "ahead", "ahead"] },
            { role: "foe", side: "enemy", card: "HM", at: ["ahead", "ahead", "aheadLeft", "aheadLeft", "aheadLeft"] }
          ]
        },
        goal: { type: "flagDown", side: "enemy" },
        text: { goal: "Bring down the opponent’s flag.", why: "Stand next to it and tap Pull. A pull hits the flag like an attack; at 0 HP the flag falls and its side loses." },
        done: { line: "Your unit pulled the opponent’s flag down. Bringing down the other side’s flag wins the match." },
        missed: { title: "Still standing", line: "The turn ended with the opponent’s flag still up. Walk next to it, then tap Pull." }
      },
      {
        id: "ch1.hold", chapter: "ch1", group: "rules", name: "Hold the flag", subject: "Keeping your flag standing.",
        teaches: ["move", "attack", "brace"], needs: ["fields", "flagHolder"],
        setup: {
          units: [
            { role: "you", side: "player", card: "HM", at: ["behind", "behind", "behind", "behindRight"] },
            { role: "foe", side: "enemy", card: "HM", at: ["behind", "behind", "behind", "behind", "behind", "behindLeft"] }
          ]
        },
        opponent: "act",
        goal: { type: "flagStands", side: "player" },
        text: { goal: "Keep your flag standing through the opponent’s turn.", why: "The opponent’s unit will pull it. Step onto your flag: a flag with your unit on it can’t be pulled." },
        done: { line: "With your unit on the flag, the opponent’s unit couldn’t pull and attacked instead. Your unit and the flag share every hit." },
        missed: { title: "Flag down", line: "The opponent’s unit pulled your flag down. Step onto your flag before you end your turn." },
        mustFail: { withoutTeach: ["move"] }
      },
      {
        id: "ch1.deploy", chapter: "ch1", group: "first", name: "Deploy", subject: "Setting up your squad.",
        teaches: ["deploy"],   // Fill rest is dimmed: the lesson is placing them yourself
        start: "deploy",
        setup: { squad: "heavy" },   // the same squad as Your first match
        goal: { type: "deployed" },
        text: { goal: "Place all your units, then tap Ready.", why: "They start within {deployRings} hexes of your flag. Tap a unit below, then a hex." },
        done: { line: "Your squad is on the field. Every match starts this way." },
        missed: { title: "Not placed", line: "Place every unit, then tap Ready." }   // never shown: the lesson can't end without Ready
      },
      {
        id: "ch1.dice", chapter: "ch1", group: "first", name: "Real dice", subject: "The luck in every hit.",
        teaches: ["move", "attack"],
        dice: "real",
        setup: {
          units: [
            { role: "you", side: "player", card: "HM", at: [] },
            { role: "foe", side: "enemy", card: "HM", at: ["ahead", "ahead"] }
          ]
        },
        goal: { type: "attacked", unit: "you" },
        text: { goal: "Attack the opponent’s unit.", why: "From now on {dice} decide each hit. The bar shows every result and how likely each is; the middle ones come most often." },
        done: { line: "The dice gave {dealt} damage this time. Every attack from here on rolls the dice." },
        missed: { title: "No attack", line: "The turn ended before your unit attacked. Move beside the opponent’s unit, then tap Attack." }
      },
      {
        id: "ch1.ends", chapter: "ch1", group: "first", name: "How a match ends", subject: "Every way a match finishes.",
        teaches: ["move", "attack"], needs: ["fields", "flagHolder", "limitFlagOnly"],
        turn: "last",
        setup: {
          units: [
            { role: "you", side: "player", card: "HM", at: ["ahead", "ahead", "ahead", "ahead"] },
            { role: "foe", side: "enemy", card: "HM", at: "ownFlag" }
          ]
        },
        opponent: "hold",
        goal: { type: "win" },
        text: { goal: "Win the match on its last turn.", why: "When this turn ends, the side that has done more damage to the other’s flag wins. Level is a draw." },
        done: { line: "You did more damage to the opponent’s flag, so you won at the turn limit. A match also ends when a flag falls, or when a side has no units left." },
        missed: { title: "A draw", line: "Neither flag was hurt, so the match ended level. Attack the unit on the opponent’s flag: hits on it are shared with the flag." },
        mustFail: { withoutTeach: ["attack"] }
      }
    ]
  };
  if (typeof module !== "undefined") module.exports = PRIMER; else root.GGLessons = PRIMER;
})(this);
