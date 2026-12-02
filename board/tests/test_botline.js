// @test job=rules quick=yes release=yes night=no
// The bot's turn on the board (Brief 034, Approved UI v9): the step-count reader and the turn line's fill rule in ui.js,
// the "North is scheming" words, and a guard that the default brain's reasons still carry "(plan: N steps left)", so the
// line's fill can't silently go dead.
// node tests/test_botline.js
const path = require("path");
const U = require(path.join(__dirname, "..", "ui.js"));
const BR = require(path.join(__dirname, "..", "brain.js"));
const W = require(path.join(__dirname, "..", "watch.js"));
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };
const near = (a, b) => Math.abs(a - b) < 1e-9;
const R = (why, left) => `${why} (plan: ${left} step${left === 1 ? "" : "s"} left)`;

// The reader
ok(U.planLeft(R("N-HM moves to E5", 7)) === 7, "reads 7 steps left");
ok(U.planLeft(R("N-HM attacks S-LR", 1)) === 1, "reads 1 step left (singular)");
ok(U.planLeft("Plan done; ends its turn") === null, "no count: null");
ok(U.planLeft("Hit an error; ends its turn") === null && U.planLeft("Safety stop; ends its turn") === null && U.planLeft("") === null && U.planLeft(undefined) === null, "error, safety stop and empty reasons have no count");
ok(U.botReasonShown(R("N-HM moves to E5 to attack S-LR", 3)) === "N-HM moves to E5 to attack S-LR", "the step count leaves the reason on screen");
ok(U.botReasonShown(R("N-HM braces", 1)) === "N-HM braces", "singular step count stripped");
ok(U.botReasonShown("N-HM attacks S-LR") === "N-HM attacks S-LR", "a reason without a count is shown as it is");

// The fill: the 8-move turn in the pictures gives 12.5, 25, … 100%
{
  const moves = [];
  for (let p = 1; p <= 8; p++) {
    moves.push({ p, reason: R("x", 9 - p) });
    ok(near(U.turnFill(moves), p / 8), `8-move turn: after move ${p} the fill is ${(100 * p) / 8}% (got ${(100 * U.turnFill(moves)).toFixed(2)}%)`);
  }
  ok(near(U.turnFill([{ p: 1, reason: R("a", 8) }, { p: 2, reason: R("b", 7) }]), 0.25), "picture 02: 2 played, the second reported 7: 25%");
}
// A re-plan that grows the plan holds the fill; one that shrinks it jumps ahead
{
  const base = [{ p: 1, reason: R("a", 4) }, { p: 2, reason: R("b", 3) }];   // 1/4, 2/4 = 50%
  ok(near(U.turnFill(base), 0.5), "before the re-plan: 50%");
  const grown = base.concat([{ p: 3, reason: R("c", 6) }]);   // 3/8 = 37.5% < 50%: holds
  ok(near(U.turnFill(grown), 0.5), `a re-plan that grows the plan holds the fill (${U.turnFill(grown)})`);
  const caught = grown.concat([{ p: 4, reason: R("d", 5) }, { p: 5, reason: R("e", 4) }, { p: 6, reason: R("f", 3) }]);   // 4/8, 5/8, 6/8
  ok(near(U.turnFill(caught), 0.75), `play catches up and the fill moves on (${U.turnFill(caught)})`);
  const shrunk = base.concat([{ p: 3, reason: R("c", 1) }]);   // 3/3 = 100%: jumps ahead
  ok(near(U.turnFill(shrunk), 1), `a re-plan that shrinks the plan jumps ahead (${U.turnFill(shrunk)})`);
  const none = base.concat([{ p: 3, reason: "Hit an error; ends its turn" }]);
  ok(near(U.turnFill(none), 0.5), "a reason without a count changes nothing");
  ok(U.turnFill([]) === 0 && U.turnFill(null) === 0, "the turn starts at 0");
  ok(U.turnFill([{ p: 1, reason: R("a", 1) }]) === 1, "a one-step plan fills at once");
}

// The words
ok(Array.isArray(U.BOT_THINKING_WORDS) && U.BOT_THINKING_WORDS[0] === "scheming", "the word list starts with \"scheming\"");
ok(U.botThinking("North") === "North is scheming" && U.botThinking("South") === "South is scheming", "\"North is scheming\", sentence case");

// The default brain's reasons carry the step count (every action but the end of its turn)
{
  const id = BR.DEFAULT_OPPONENT;
  let acts = 0, counted = 0, bad = null;
  W.playOut({ seed: "BOTLINE-0001", rules: "v3.4", format: "blitz5", n: id, s: id, first: "N" }, { before(st, c) {
    if (!c || !c.action || c.action.type === "end") return;
    acts++;
    if (U.planLeft(c.reason) !== null) counted++; else if (!bad) bad = c.reason;
  } });
  ok(acts > 20 && counted === acts, `the default brain (${id}) reports "(plan: N steps left)" on every action: ${counted}/${acts}${bad ? `, e.g. "${bad}"` : ""}`);
}

console.log(`test_botline: ${n - fails}/${n} passed`);
process.exit(fails ? 1 : 0);
