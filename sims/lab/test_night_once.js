#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Checks for once a night (Brief 047-2), no network. Run: node sims/lab/test_night_once.js
   1. sims/lab/night_once.js: a first scheduled start runs, any later scheduled start that night stands down, a hand
      start always runs, a cancelled or pull request run doesn't count, and yesterday's run doesn't count.
   2. The status board: from 03:00 UTC with no run tonight, Results says "didn't start tonight" (not an old pass);
      not before 03:00, and not once a run has started.
   3. The workflows: night-checks has its backup lines and the `once` job; the full checks wait for it; the lab
      ignores a cancelled night. */
"use strict";
const fs = require("fs"), path = require("path");
const NO = require("./night_once.js");
const B = require("../status/board.js");
let fails = 0, n = 0;
const ok = (c, m, extra) => { n++; console.log(`  ${c ? "ok" : "FAIL"}: ${m}${c || !extra ? "" : "  (" + extra + ")"}`); if (!c) fails++; };

// Winter: the window opens 7 pm ET = 00:00 UTC. Tonight = the night of 14 Dec ET (15 Dec UTC).
const run = (id, event, created, extra) => Object.assign({ id, event, head_branch: "main", created_at: created, status: "completed", conclusion: "success", run_started_at: created }, extra || {});
const yesterday = run(100, "schedule", "2026-12-14T13:49:09Z");          // the 14 Dec 00:07 start, 13.7 hours late
const first = run(200, "schedule", "2026-12-15T00:21:00Z", { status: "in_progress", conclusion: null });

ok(NO.nightStart("2026-12-15T01:40:00Z").toISOString() === "2026-12-15T00:00:00.000Z", "winter: tonight's window opened at 00:00 UTC (7 pm ET)");
ok(NO.nightStart("2026-07-02T01:40:00Z").toISOString() === "2026-07-01T23:00:00.000Z", "summer: tonight's window opened at 23:00 UTC (7 pm ET)");
ok(NO.nightStart("2026-12-15T13:49:00Z").toISOString() === "2026-12-15T00:00:00.000Z", "a start delayed into the morning still belongs to last night's window");

// 1. Once a night.
ok(NO.decide({ event: "schedule", runId: 200, runs: [yesterday, first], now: "2026-12-15T00:21:30Z" }).go === true, "the first scheduled start tonight runs (yesterday's run doesn't count)");
ok(NO.decide({ event: "schedule", runId: 300, runs: [yesterday, first, run(300, "schedule", "2026-12-15T01:40:00Z")], now: "2026-12-15T01:40:30Z" }).go === false, "a backup start after it stands down");
ok(NO.decide({ event: "schedule", runId: 150, runs: [run(150, "schedule", "2026-12-15T00:39:00Z"), run(160, "schedule", "2026-12-15T00:39:01Z")], now: "2026-12-15T00:39:30Z" }).go === true &&
   NO.decide({ event: "schedule", runId: 160, runs: [run(150, "schedule", "2026-12-15T00:39:00Z"), run(160, "schedule", "2026-12-15T00:39:01Z")], now: "2026-12-15T00:39:30Z" }).go === false, "two starts at once: the earlier runs, the later stands down (never both)");
ok(NO.decide({ event: "schedule", runId: 120, runs: [run(120, "schedule", "2026-12-15T14:00:00Z"), run(110, "schedule", "2026-12-15T00:40:00Z")], now: "2026-12-15T14:00:30Z" }).go === false, "a first line started late next morning stands down when a backup already ran");
ok(NO.decide({ event: "schedule", runId: 300, runs: [run(250, "workflow_dispatch", "2026-12-15T00:10:00Z"), run(300, "schedule", "2026-12-15T00:40:00Z")], now: "2026-12-15T00:40:30Z" }).go === false, "a hand start after the window opened counts as tonight's");
ok(NO.decide({ event: "schedule", runId: 300, runs: [run(250, "workflow_dispatch", "2026-12-14T23:50:00Z"), run(300, "schedule", "2026-12-15T00:40:00Z")], now: "2026-12-15T00:40:30Z" }).go === true, "a hand start before the window opened doesn't");
ok(NO.decide({ event: "schedule", runId: 300, runs: [run(200, "schedule", "2026-12-15T00:10:00Z", { conclusion: "cancelled" }), run(300, "schedule", "2026-12-15T00:40:00Z")], now: "2026-12-15T00:40:30Z" }).go === true, "a cancelled run doesn't count");
ok(NO.decide({ event: "schedule", runId: 300, runs: [run(200, "pull_request", "2026-12-15T00:10:00Z"), run(300, "schedule", "2026-12-15T00:40:00Z")], now: "2026-12-15T00:40:30Z" }).go === true, "a pull request's night checks don't count");
ok(NO.decide({ event: "schedule", runId: 300, runs: [run(200, "schedule", "2026-12-15T00:10:00Z", { conclusion: "failure" }), run(300, "schedule", "2026-12-15T00:40:00Z")], now: "2026-12-15T00:40:30Z" }).go === false, "a failed run tonight counts (it ran; its issue is open)");
ok(NO.decide({ event: "workflow_dispatch", runId: 400, runs: [first], now: "2026-12-15T01:00:00Z" }).go === true, "a hand start always runs, even after tonight's");
ok(NO.decide({ event: "schedule", runId: 300, runs: null, now: "2026-12-15T00:40:30Z" }).go === true, "if GitHub can't be read, it runs (better twice than never)");

// 2. The status board. Runs come newest first, as GitHub lists them.
const line = (runs, now) => { const f = B.nightlyFacts(runs, now); return f && f.conclusion === "missed" ? `Nightly checks: ${B.missedText(f.time)}` : f ? f.conclusion : "none"; };
ok(line([yesterday], "2026-12-15T03:00:00Z") === "Nightly checks: didn't start tonight (window opened 14 Dec, 7:00 pm ET)", "03:00 UTC with no run tonight: the board says so", line([yesterday], "2026-12-15T03:00:00Z"));
ok(line([yesterday], "2026-12-15T02:59:00Z") === "pass", "02:59 UTC: still the last result");
ok(line([first, yesterday], "2026-12-15T03:00:00Z") === "pass", "03:00 UTC with a run started tonight: no warning (the last result shows while it runs, as before)");
ok(line([run(500, "schedule", "2026-12-15T13:49:00Z"), yesterday], "2026-12-15T14:30:00Z") === "pass", "a late start in the morning replaces the warning");
ok(line([run(200, "schedule", "2026-12-15T00:39:00Z", { conclusion: "cancelled" }), yesterday], "2026-12-15T09:00:00Z") === "Nightly checks: didn't start tonight (window opened 14 Dec, 7:00 pm ET)", "a cancelled start doesn't count as tonight's run");
ok(line([run(600, "schedule", "2026-07-02T00:07:00Z")], "2026-07-02T03:00:00Z") === "pass" && /didn't start/.test(line([run(100, "schedule", "2026-07-01T00:07:00Z")], "2026-07-02T03:00:00Z")), "summer time: the same 03:00 UTC deadline");
ok(B.nightlyFacts([run(200, "schedule", "2026-12-15T00:39:00Z", { conclusion: "cancelled" }), yesterday], "2026-12-15T01:00:00Z").conclusion === "pass", "a backup that stood down never shows as the night's result");
const facts = { now: "2026-12-15T09:00:00Z", main: {}, nightly: B.nightlyFacts([yesterday], "2026-12-15T09:00:00Z"), results: [], flags: [], briefs: [], prs: [], chats: [] };
let board = "";
try { board = B.buildBoard(facts).text || JSON.stringify(B.buildBoard(facts)); } catch (e) { board = String(e); }
ok(/Nightly checks: didn't start tonight/.test(board) && !/Nightly checks: pass/.test(board), "BOARD.md: the warning, not the old pass", board.slice(0, 200));
let pd = null;
try { const bd = B.buildBoard(facts); pd = B.pageData(B.boardJson(bd)); } catch (e) { pd = null; }
ok(pd && pd.nightly && pd.nightly.state === "missed" && /^Didn't start tonight/.test(pd.nightly.timeText), "the status page gets the missed state and its text", pd && JSON.stringify(pd.nightly));
const pageJs = fs.readFileSync(path.join(__dirname, "..", "status", "page.js"), "utf8");
ok(/n\.state === "missed" \? pill\("heads", "Heads up"/.test(pageJs), "the status page shows it with a Heads up pill");

// 3. The workflows.
const wf = (f) => fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", f), "utf8");
const night = wf("night-checks.yml");
ok(/- cron: "7 0 \* \* \*"\n\s+- cron: "37 0 \* \* \*".*\n\s+- cron: "37 1 \* \* \*"/.test(night), "night-checks: 00:07 first, backups at 00:37 and 01:37 UTC");
ok(/\n  once:\n    name: once a night\n    if: github\.event_name == 'schedule'/.test(night) && /node sims\/lab\/night_once\.js --event "\$GITHUB_EVENT_NAME" --run "\$GITHUB_RUN_ID"/.test(night) && /gh run cancel "\$GITHUB_RUN_ID"/.test(night), "night-checks: only a scheduled start asks, and one that stands down cancels itself");
ok(/\n  full:\n    name: full checks\n    needs: once\n/.test(night) && /!cancelled\(\) && needs\.once\.outputs\.go != 'false'/.test(night), "night-checks: the full checks wait for the answer and run unless it says no");
ok(/github\.event\.workflow_run\.conclusion != 'cancelled'/.test(wf("lab.yml")), "lab: a cancelled night starts nothing");

console.log(fails ? `\n${fails} of ${n} checks failed` : `\n${n} checks, 0 failures`);
process.exit(fails ? 1 : 0);
