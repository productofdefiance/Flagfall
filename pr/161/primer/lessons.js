/* Flagfall Arena — the learn-to-play primer's lessons (Brief 046). Data only: every lesson, in order, and the chapters
   they sit in. No lesson has code of its own anywhere: board/primer/primer.js builds, checks and solves any lesson from
   this file, and board/tests/test_primer.js fails the build if a rule change breaks one.

   How a lesson is written
   - id: stable, e.g. "ch1.move". Progress is kept by id, so lessons can be reordered without losing anyone's progress.
   - chapter, group (the heading it sits under in its chapter), name (the row title), subject (the row's grey line).
   - teaches: the actions that are live. Every other action button is dimmed and does nothing (display only).
     Names: move, attack, reach, brace, special, pull, swap, undo. Cancel, End unit and End turn are never dimmed.
   - setup.units: who is on the field, by class (card code) and by place. A place is a list of steps from the anchor
     (the field's centre): ahead, behind, aheadLeft, aheadRight, behindLeft, behindRight. "Ahead" is toward the enemy
     end. side "player" is your side, "enemy" the dummy's. role names the unit for goals and HP.
     hp: omit for full HP, or { normalHitFrom: "<role>" } for exactly one normal hit from that unit (the same numbers
     the attack sheet shows: the breakdown, then the normal die), so that attack removes it. placing: { role: mark }
     reads that hit with those units moved to those marks first (where the lesson expects them to attack from).
   - setup.marks: named hexes (places, as above). Only a reach goal's mark is drawn on the field (the highlighted hex);
     other marks are for HP rules and are never shown.
   - goal: { type: "reach", unit, mark } (that unit stands on that hex) or { type: "removed", unit } (that unit is at
     0 HP and removed). A goal is never a number. decide: "firstAttack" ends the lesson at the player's first attack:
     the goal met then, done; not, missed with missed.afterAttack.
   - text.goal / text.why: the lesson card. Any number or name is a {token}, filled from the rule set the lesson runs on:
     {unit:HM} a class name, {stamina}, {command}, {heavyHexCost}, {heavyMoveCap}, {supportBonus}, {game:<key>},
     {card:<code>.<key>}. A token nothing fills fails the check.
   - done: the lesson-done sheet's line (its title is always PRIMER.doneTitle, "Lesson complete").
   - missed: the missed sheet's title and line when the turn ends without the goal; afterAttack: { title, line } when a
     decide-by-first-attack lesson's attack falls short. {hpLeft} is the goal unit's HP at that moment.
   - mustFail (optional): a variant in which the goal must be impossible. without: roles left out of the set-up (their
     HP rules still read from the full set-up).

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
        finale: { title: "Then: a real match", line: "5v5 Heavy only, against the computer.", after: "ch1.ends" } },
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
      }
    ]
  };
  if (typeof module !== "undefined") module.exports = PRIMER; else root.GGLessons = PRIMER;
})(this);
