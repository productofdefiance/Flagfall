// @test job=rules quick=yes release=yes night=yes
// The tripwire (Brief 058): the one test that names the current default opponent and the newest preset. Every other
// test checks what a brain or a rule set is, by its id, and never which one is current, so a build that adds a rule set
// or changes the default touches only this file among the old tests. A change here must be one the Editor agreed.
// node tests/test_current.js
const { PRESETS } = require("../data.js"), BR = require("../brain.js");

// ---- Update these two lines when the Editor agrees a new default opponent or a new rule set (and say so in the Report)
const DEFAULT_OPPONENT = "brain17";   // Brief 060 (Stage B passed the rule for the default; was brain16, Brief 059; brain15, Brief 051)
const NEWEST_PRESET = "v3.17";        // Brief 068 (Skewer at 1.5 times, locked by the Editor 25 Dec; was v3.16, Brief 055; v3.15, Brief 060)

let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL:", m); } };

const def = BR.DEFAULT_OPPONENT, newest = PRESETS.length ? PRESETS[PRESETS.length - 1].id : null;
ok(def === DEFAULT_OPPONENT, `The default opponent changed to ${def} (this test expects ${DEFAULT_OPPONENT}). If the Editor agreed, update DEFAULT_OPPONENT in tests/test_current.js and say so in the Report.`);
ok(newest === NEWEST_PRESET, `The newest preset changed to ${newest} (this test expects ${NEWEST_PRESET}). If the Editor agreed, update NEWEST_PRESET in tests/test_current.js and say so in the Report.`);
// What a tripwire can't do without: the names it reads must exist
ok(!!BR.DEFAULT_BRAINS[def], `the default opponent ${def} is one of the brains`);
ok(PRESETS.filter((p) => p.id === newest).length === 1, `the newest preset ${newest} appears once in PRESETS`);

console.log(fails ? `${fails} of ${n} checks FAILED` : `All ${n} tripwire checks passed (default opponent ${def}, newest preset ${newest}).`);
process.exit(fails ? 1 : 0);
