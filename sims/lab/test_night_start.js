#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Checks for the board's night start (Brief 047-3, F047-2-1), no network. Run: node sims/lab/test_night_start.js
   1. sims/lab/night_start.js decide(): inside the window with no run tonight → start; a queued, running, finished or
      failed run tonight → no; only a cancelled (or a pull request's, or yesterday's) run → start; outside the window
      (both edges, winter and summer time) → no; switch off → no; runs unreadable → no.
   2. A hand start counts for night_once.js, so a later scheduled start that night stands down.
   3. The command line: outside the window it asks GitHub nothing; inside it reads the runs through `gh` (a stand-in
      here) and writes start=true|false and one summary line. */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const NS = require("./night_start.js");
const NO = require("./night_once.js");
const C = require("./capacity.js");
let fails = 0, n = 0;
const ok = (c, m, extra) => { n++; console.log(`  ${c ? "ok" : "FAIL"}: ${m}${c || !extra ? "" : "  (" + extra + ")"}`); if (!c) fails++; };

const run = (id, event, created, extra) => Object.assign({ id, event, head_branch: "main", created_at: created, status: "completed", conclusion: "success" }, extra || {});
// Winter: the window of 14 Dec opens at 7 pm ET = 15 Dec 00:00 UTC.
const yesterday = run(100, "schedule", "2026-12-14T13:49:09Z");
const NOW = "2026-12-15T00:41:00Z";   // 7:41 pm ET, the board's hourly run
const start = (runs, now, S) => NS.decide(runs, now || NOW, S).start;

// 1. decide().
ok(C.SETTINGS.boardStartsNight === true, "capacity.json: boardStartsNight is on");
ok(start([yesterday]) === true, "in the window, no run tonight (yesterday's doesn't count): start");
ok(start([]) === true, "in the window, no runs at all: start");
ok(start([run(200, "schedule", "2026-12-15T00:21:00Z", { status: "queued", conclusion: null }), yesterday]) === false, "a queued run tonight: no");
ok(start([run(200, "schedule", "2026-12-15T00:21:00Z", { status: "in_progress", conclusion: null })]) === false, "a running run tonight: no");
ok(start([run(200, "schedule", "2026-12-15T00:21:00Z")]) === false, "a finished run tonight: no");
ok(start([run(200, "schedule", "2026-12-15T00:21:00Z", { conclusion: "failure" })]) === false, "a failed run tonight: no");
ok(start([run(200, "workflow_dispatch", "2026-12-15T00:05:00Z", { status: "queued", conclusion: null })]) === false, "a hand start tonight (the board's own, still queued): no second start");
ok(start([run(200, "schedule", "2026-12-15T00:21:00Z", { conclusion: "cancelled" }), yesterday]) === true, "only a cancelled run tonight: start");
ok(start([run(200, "pull_request", "2026-12-15T00:21:00Z", { head_branch: "claude/x" })]) === true, "only a pull request's night checks tonight: start");
ok(start(null) === false, "runs unreadable: no (the scheduled starts are still there)");
ok(start([], NOW, { boardStartsNight: false }) === false && /Switched off/.test(NS.decide([], NOW, { boardStartsNight: false }).why), "switch off: no, and it says so");
// The window's edges, winter (EST, UTC-5) and summer (EDT, UTC-4).
const edges = [
  ["2026-12-14T23:59:00Z", false, "winter 6:59 pm ET"], ["2026-12-15T00:00:00Z", true, "winter 7:00 pm ET"],
  ["2026-12-15T08:59:00Z", true, "winter 3:59 am ET"], ["2026-12-15T09:00:00Z", false, "winter 4:00 am ET"],
  ["2026-07-01T22:59:00Z", false, "summer 6:59 pm ET"], ["2026-07-01T23:00:00Z", true, "summer 7:00 pm ET"],
  ["2026-07-02T07:59:00Z", true, "summer 3:59 am ET"], ["2026-07-02T08:00:00Z", false, "summer 4:00 am ET"],
  ["2026-12-15T13:49:00Z", false, "8:49 am ET (the 14 Dec late start's hour)"], ["2026-12-15T17:00:00Z", false, "noon ET"]
];
for (const [t, want, name] of edges) ok(start([], t) === want, `${name}: ${want ? "start" : "no"}`);
ok(/Outside the night window/.test(NS.decide([], "2026-12-15T09:00:00Z").why), "outside the window it says why");
// A run that started before tonight's window (last night's, finishing late) doesn't count; one at 7:00 pm sharp does.
ok(start([run(150, "workflow_dispatch", "2026-12-14T23:59:00Z")]) === true && start([run(150, "workflow_dispatch", "2026-12-15T00:00:00Z")]) === false, "the same window start as night_once (7:00 pm ET counts, 6:59 pm doesn't)");
// 3:30 am ET: tonight began at 7 pm the evening before.
ok(start([run(150, "schedule", "2026-12-15T00:07:00Z")], "2026-12-15T08:30:00Z") === false && start([yesterday], "2026-12-15T08:30:00Z") === true, "after midnight, tonight still began at 7 pm the evening before");

// 2. A hand start counts for night_once: the later scheduled starts stand down; the board's next run starts nothing.
const hand = run(500, "workflow_dispatch", "2026-12-15T00:05:00Z", { status: "in_progress", conclusion: null });
const sched = run(510, "schedule", "2026-12-15T00:21:00Z", { status: "in_progress", conclusion: null });
ok(NO.decide({ event: "schedule", runId: 510, runs: [hand, sched, yesterday], now: "2026-12-15T00:21:30Z" }).go === false, "night_once: the 00:07 scheduled start, arriving after the board's hand start, stands down");
ok(NO.decide({ event: "schedule", runId: 520, runs: [hand, run(510, "schedule", "2026-12-15T00:21:00Z", { conclusion: "cancelled" }), run(520, "schedule", "2026-12-15T00:40:00Z")], now: "2026-12-15T00:40:30Z" }).go === false, "night_once: a backup start stands down too");
ok(start([hand, run(510, "schedule", "2026-12-15T00:21:00Z", { conclusion: "cancelled" })], "2026-12-15T01:41:00Z") === false, "the board's next run that night starts nothing (at most one a night)");

// 3. The command line, with a stand-in gh.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "night-start-"));
const bin = path.join(tmp, "bin"); fs.mkdirSync(bin);
const log = path.join(tmp, "gh.log");
fs.writeFileSync(path.join(bin, "gh"), `#!/usr/bin/env bash\necho "$*" >> "$GH_LOG"\n[ "$STUB_FAIL" = 1 ] && exit 1\ncat "$STUB_RUNS"\n`, { mode: 0o755 });
const cli = (now, runs, fail) => {
  fs.writeFileSync(log, ""); const out = path.join(tmp, "out"), sum = path.join(tmp, "sum"), rf = path.join(tmp, "runs.json");
  fs.writeFileSync(out, ""); fs.writeFileSync(sum, ""); fs.writeFileSync(rf, JSON.stringify({ workflow_runs: runs || [] }));
  cp.execFileSync(process.execPath, [path.join(__dirname, "night_start.js"), "--now", now], { env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, GH_LOG: log, STUB_RUNS: rf, STUB_FAIL: fail ? "1" : "0", GITHUB_OUTPUT: out, GITHUB_STEP_SUMMARY: sum, GITHUB_REPOSITORY: "o/r" }, stdio: ["ignore", "pipe", "pipe"] });
  return { out: fs.readFileSync(out, "utf8"), sum: fs.readFileSync(sum, "utf8"), calls: fs.readFileSync(log, "utf8").split("\n").filter(Boolean) };
};
let r = cli("2026-12-15T17:00:00Z", []);
ok(r.out === "start=false\n" && r.calls.length === 0 && /^\*\*Night start:\*\* Outside the night window/.test(r.sum), "CLI at noon ET: start=false, GitHub not asked, one summary line", JSON.stringify(r));
r = cli(NOW, [yesterday]);
ok(r.out === "start=true\n" && r.calls.length === 1 && r.calls[0] === "api repos/o/r/actions/workflows/night-checks.yml/runs?branch=main&per_page=50" && r.sum.split("\n").filter(Boolean).length === 1, "CLI in the window, no run tonight: reads the runs once, start=true", JSON.stringify(r));
r = cli(NOW, [run(200, "schedule", "2026-12-15T00:21:00Z")]);
ok(r.out === "start=false\n" && /already started \(run 200, scheduled/.test(r.sum), "CLI with tonight's run: start=false and names the run", JSON.stringify(r));
r = cli(NOW, [], true);
ok(r.out === "start=false\n" && /Couldn't read/.test(r.sum), "CLI when GitHub can't be read: start=false", JSON.stringify(r));
fs.rmSync(tmp, { recursive: true, force: true });

console.log(fails ? `\n${fails} of ${n} checks failed` : `\n${n} checks, 0 failures`);
process.exit(fails ? 1 : 0);
