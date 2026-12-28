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
const { et, after } = require("./et_time.js");
let fails = 0, n = 0;
const ok = (c, m, extra) => { n++; console.log(`  ${c ? "ok" : "FAIL"}: ${m}${c || !extra ? "" : "  (" + extra + ")"}`); if (!c) fails++; };

const run = (id, event, created, extra) => Object.assign({ id, event, head_branch: "main", created_at: created, status: "completed", conclusion: "success" }, extra || {});
// Tonight = the night of 15 Dec; times are "so long after the window opened" (capacity.json says when).
const S = C.SETTINGS, at = after(et("2026-12-15", S.nightStartHourET));
const yesterday = run(100, "schedule", at("-10:10:51"));
const NOW = at("0:41");   // the board's hourly run
const start = (runs, now, S) => NS.decide(runs, now || NOW, S).start;

// 1. decide().
ok(C.SETTINGS.boardStartsNight === true, "capacity.json: boardStartsNight is on");
ok(start([yesterday]) === true, "in the window, no run tonight (yesterday's doesn't count): start");
ok(start([]) === true, "in the window, no runs at all: start");
ok(start([run(200, "schedule", at("0:21"), { status: "queued", conclusion: null }), yesterday]) === false, "a queued run tonight: no");
ok(start([run(200, "schedule", at("0:21"), { status: "in_progress", conclusion: null })]) === false, "a running run tonight: no");
ok(start([run(200, "schedule", at("0:21"))]) === false, "a finished run tonight: no");
ok(start([run(200, "schedule", at("0:21"), { conclusion: "failure" })]) === false, "a failed run tonight: no");
ok(start([run(200, "workflow_dispatch", at("0:05"), { status: "queued", conclusion: null })]) === false, "a hand start tonight (the board's own, still queued): no second start");
ok(start([run(200, "schedule", at("0:21"), { conclusion: "cancelled" }), yesterday]) === true, "only a cancelled run tonight: start");
ok(start([run(200, "pull_request", at("0:21"), { head_branch: "claude/x" })]) === true, "only a pull request's night checks tonight: start");
ok(start(null) === false, "runs unreadable: no (the scheduled starts are still there)");
ok(start([], NOW, { boardStartsNight: false }) === false && /Switched off/.test(NS.decide([], NOW, { boardStartsNight: false }).why), "switch off: no, and it says so");
// The window's edges, winter and summer: the window capacity.json has, and two fixed ones (crossing midnight or not).
const CROSS = { nightStartHourET: 19, nightEndHourET: 4 }, PLAIN = { nightStartHourET: 2, nightEndHourET: 10 };
for (const [w, name] of [[S, "today's window"], [CROSS, "7 pm to 4 am"], [PLAIN, "2 am to 10 am"]]) for (const day of ["2026-12-15", "2026-07-02"]) {
  const a = w.nightStartHourET, b = w.nightEndHourET;
  const got = [et(day, a, -1), et(day, a), et(day, b, -1), et(day, b)].map((t) => start([], t, w));
  ok(got.join() === "false,true,true,false", `${name}, ${day}: from ${a}:00 sharp until ${b}:00 ET, not a minute more`, got.join());
}
const edges = [
  ["2026-12-15T06:59:00Z", false, "winter 1:59 am ET"], ["2026-12-15T07:00:00Z", true, "winter 2:00 am ET"],
  ["2026-12-15T14:59:00Z", true, "winter 9:59 am ET"], ["2026-12-15T15:00:00Z", false, "winter 10:00 am ET"],
  ["2026-07-02T05:59:00Z", false, "summer 1:59 am ET"], ["2026-07-02T06:00:00Z", true, "summer 2:00 am ET"],
  ["2026-07-02T13:59:00Z", true, "summer 9:59 am ET"], ["2026-07-02T14:00:00Z", false, "summer 10:00 am ET"]
];
for (const [t, want, name] of edges) ok(start([], t, PLAIN) === want, `2 am to 10 am, ${name}: ${want ? "start" : "no"}`);
ok(/Outside the night window/.test(NS.decide([], at("-1:00")).why), "outside the window it says why");
// A run that started before tonight's window (last night's, finishing late) doesn't count; one at 7:00 pm sharp does.
ok(start([run(150, "workflow_dispatch", at("-0:01"))]) === true && start([run(150, "workflow_dispatch", at("0:00"))]) === false, "the same window start as night_once (the opening minute counts, the one before doesn't)");
const HALF = at(`${(S.nightEndHourET - S.nightStartHourET + 24) % 24 - 1}:30`);
ok(start([run(150, "schedule", at("0:07"))], HALF) === false && start([yesterday], HALF) === true, "half an hour before the window closes, tonight's start still counts and yesterday's doesn't");
ok(start([run(150, "schedule", "2026-12-15T00:07:00Z")], "2026-12-15T08:30:00Z", CROSS) === false && start([run(150, "schedule", "2026-12-14T13:49:00Z")], "2026-12-15T08:30:00Z", CROSS) === true, "a window that crosses midnight: at 3:30 am, tonight still began the evening before");

// 2. A hand start counts for night_once: the later scheduled starts stand down; the board's next run starts nothing.
const hand = run(500, "workflow_dispatch", at("0:05"), { status: "in_progress", conclusion: null });
const sched = run(510, "schedule", at("0:21"), { status: "in_progress", conclusion: null });
ok(NO.decide({ event: "schedule", runId: 510, runs: [hand, sched, yesterday], now: at("0:21:30") }).go === false, "night_once: the first scheduled start, arriving after the board's hand start, stands down");
ok(NO.decide({ event: "schedule", runId: 520, runs: [hand, run(510, "schedule", at("0:21"), { conclusion: "cancelled" }), run(520, "schedule", at("0:40"))], now: at("0:40:30") }).go === false, "night_once: a backup start stands down too");
ok(start([hand, run(510, "schedule", at("0:21"), { conclusion: "cancelled" })], at("1:41")) === false, "the board's next run that night starts nothing (at most one a night)");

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
let r = cli(at("-1:00"), []);
ok(r.out === "start=false\n" && r.calls.length === 0 && /^\*\*Night start:\*\* Outside the night window/.test(r.sum), "CLI an hour before the window: start=false, GitHub not asked, one summary line", JSON.stringify(r));
r = cli(NOW, [yesterday]);
ok(r.out === "start=true\n" && r.calls.length === 1 && r.calls[0] === "api repos/o/r/actions/workflows/night-checks.yml/runs?branch=main&per_page=50" && r.sum.split("\n").filter(Boolean).length === 1, "CLI in the window, no run tonight: reads the runs once, start=true", JSON.stringify(r));
r = cli(NOW, [run(200, "schedule", at("0:21"))]);
ok(r.out === "start=false\n" && /already started \(run 200, scheduled/.test(r.sum), "CLI with tonight's run: start=false and names the run", JSON.stringify(r));
r = cli(NOW, [], true);
ok(r.out === "start=false\n" && /Couldn't read/.test(r.sum), "CLI when GitHub can't be read: start=false", JSON.stringify(r));
fs.rmSync(tmp, { recursive: true, force: true });

console.log(fails ? `\n${fails} of ${n} checks failed` : `\n${n} checks, 0 failures`);
process.exit(fails ? 1 : 0);
