#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Brief 044-3 guard: the status checks must not depend on which release run is filed next. Runs test_board.js (which
   runs test_page.js's checks too) and test_trends.js with one fake release run newer than anything filed (v9.99.00,
   fake_newer.js) and requires both to pass. On a main whose checks read "the newest run in results/" (before 044-3)
   they fail, as every release results pull request did (#148).
   Run: node sims/status/test_results_pin.js */
"use strict";
const path = require("path");
const { spawnSync } = require("child_process");

let fails = 0;
const check = (name, ok, extra) => { console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : "\n      " + extra}`); if (!ok) fails++; };
const HOOK = path.join(__dirname, "fake_newer.js"), TOP = path.join(__dirname, "..", "..");

// The fake is really there: through the hook, the newest release run is v9.99.00, dated 1 Jan 2099.
{
  require(HOOK);
  const TR = require("./trends.js");
  let history = [];
  try { history = require("../../tools/stamp-version.js").countAt(TOP, "HEAD", "HEAD").history; } catch (e) { history = []; }
  const t = TR.gather(TR.fileReader(TOP), history);
  const p = t.versions.find((x) => x.version === "v9.99.00");
  check("the fake newer release run is seen through trends.fileReader (latest v9.99.00, 1 Jan 2099, real numbers)", t.latest === "v9.99.00" && p && p.id === "2099-01-01_release_release-v9-99-00" && p.formats["5v5"] && p.formats["5v5"].turn_limit != null,
    `latest ${t.latest}`);
  const pinned = TR.gather(require("./pinned.js").statusReader(TOP), history);
  check("the pinned reader still sees v4.01.00 as the latest", pinned.latest === "v4.01.00", pinned.latest);
}

for (const f of ["test_board.js", "test_trends.js"]) {
  const r = spawnSync(process.execPath, ["-r", HOOK, path.join(__dirname, f)], { cwd: TOP, encoding: "utf8", maxBuffer: 64 << 20 });
  const failed = (String(r.stdout).match(/^FAIL .*$/gm) || []).slice(0, 5);
  check(`${f} passes with a newer release run filed`, r.status === 0, failed.join("\n      ") || String(r.stderr).slice(0, 400));
}

console.log(fails ? `\n${fails} check(s) failed` : "\nAll results-pin checks passed");
process.exit(fails ? 1 : 0);
