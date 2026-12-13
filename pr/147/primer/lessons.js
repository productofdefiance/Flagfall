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
     hp: omit for full HP, or { normalHitFrom: "<role>" } for exactly one normal hit from that unit as placed (the same
     numbers the attack sheet shows: the breakdown, then the normal die), so that attack knocks it out.
   - setup.marks: named hexes (places, as above), e.g. the goal hex of a reach goal.
   - goal: { type: "reach", unit, mark } (that unit stands on that hex) or { type: "removed", unit } (that unit has left
     the field). A goal is never a number.
   - text.goal / text.why: the lesson card. Any number or name is a {token}, filled from the rule set the lesson runs on:
     {unit:HM} a class name, {stamina}, {command}, {heavyHexCost}, {heavyMoveCap}, {supportBonus}, {game:<key>},
     {card:<code>.<key>}. A token nothing fills fails the check.
   - done / missed: the two sheets' title and line.
   - mustFail (optional): a variant in which the goal must be impossible. without: roles left out of the set-up (their
     HP rules still read from the full set-up). */
(function (root) {
  const PRIMER = {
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
        text: { goal: "Move your {unit:HM} to the marked hex.", why: "Tap a hex it can reach, then tap it again to go." },
        done: { title: "Moved", line: "Your {unit:HM} stepped onto the marked hex. Each step costs Stamina, and every unit gets more next turn." },
        missed: { title: "Not there yet", line: "The turn ended before your {unit:HM} reached the marked hex." }
      },
      {
        id: "ch1.attack", chapter: "ch1", group: "rules", name: "Attack", subject: "Striking an enemy beside you.",
        teaches: ["move", "attack"],
        setup: {
          units: [
            { role: "you", side: "player", card: "HM", at: [] },
            { role: "dummy", side: "enemy", card: "HM", at: ["ahead"], hp: { normalHitFrom: "you" } }
          ]
        },
        goal: { type: "removed", unit: "dummy" },
        text: { goal: "Knock out the dummy: tap Attack.", why: "A unit at 0 HP leaves the field. Lessons use steady dice: every attack lands its normal result, boxed on the bar." },
        done: { title: "Knocked out", line: "Your {unit:HM}’s hit took the dummy’s last HP. A unit at 0 HP leaves the field." },
        missed: { title: "Still standing", line: "The turn ended with the dummy still on the field. Tap Attack to hit it." }
      },
      {
        id: "ch1.support", chapter: "ch1", group: "rules", name: "Support", subject: "Teaming up on one target.",
        teaches: ["move", "attack"],
        setup: {
          units: [
            { role: "you", side: "player", card: "HM", at: [] },
            { role: "friend", side: "player", card: "HM", at: ["aheadLeft"] },
            { role: "dummy", side: "enemy", card: "HM", at: ["ahead"], hp: { normalHitFrom: "you" } }
          ]
        },
        goal: { type: "removed", unit: "dummy" },
        text: { goal: "Knock out the dummy in one hit.", why: "Alone, your {unit:HM} can’t do it. Each friend beside the target adds to your hit, and one is already there." },
        done: { title: "Teamed up", line: "Your friend beside the dummy added to the hit, and one hit was enough." },
        missed: { title: "Still standing", line: "The turn ended with the dummy still on the field. Attack it while your friend is beside it." },
        mustFail: { without: ["friend"] }
      }
    ]
  };
  if (typeof module !== "undefined") module.exports = PRIMER; else root.GGLessons = PRIMER;
})(this);
