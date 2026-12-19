#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Checks for once a night (Brief 047-2), no network. Run: node sims/lab/test_night_once.js
   1. sims/lab/night_once.js: a first scheduled start runs, any later scheduled start that night stands down, a hand
      start always runs, a cancelled or pull request run doesn't count, and yesterday's run doesn't count.
   2. The status board: from 03:00 UTC with no run tonight, Results says "didn't start tonight" (not an old pass);
      not before 03:00, and not once a run has started.
   3. The workflows: night-checks has its backup lines and the `once` job; the full checks wait for it; the lab
      ignores a cancelled night.
   4. Brief 061: the night of 17 to 18 Dec (ET) replayed from its runs: a run that hit its time limit doesn't count, so
      the next start runs; a part that didn't finish doesn't count either; no start cancels another run; the night's
      tests run as parallel parts that together run exactly the night list. */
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
ok(/\n  parts:\n    name: night test parts\n    needs: once\n/.test(night) && /!cancelled\(\) && needs\.once\.outputs\.go != 'false'/.test(night) && /\n  full:\n    name: full checks \(\$\{\{ matrix\.part \}\}\)\n    needs: \[once, parts\]\n/.test(night),
  "night-checks: the full checks wait for the answer and run unless it says no (Brief 061: through the parts job)");
ok(/github\.event\.workflow_run\.conclusion != 'cancelled'/.test(wf("lab.yml")), "lab: a cancelled night starts nothing");

// 4. Brief 061. The night of 17 Dec ET (window opened 00:00 UTC 18 Dec), from GitHub's runs of night-checks.yml.
{
  const T = (id, event, created, o) => run(id, event, created, o);
  const handEarly = T(50189964764, "workflow_dispatch", "2026-12-18T00:11:07Z", { conclusion: "cancelled" });   // the board's start: hit the 2-hour limit
  const longRun = (o) => T(50228778215, "schedule", "2026-12-18T04:59:54Z", o);                                 // the 00:07 line, 5 h late
  const playing = longRun({ status: "in_progress", conclusion: null });
  const timedOut = longRun({ conclusion: "cancelled" });                                                        // "exceeded the maximum execution time of 2h0m0s"
  const b1 = T(50235356752, "schedule", "2026-12-18T05:51:07Z"), b2 = T(50244956264, "schedule", "2026-12-18T07:03:39Z");
  ok(NO.decide({ event: "schedule", runId: 50228778215, runs: [handEarly, playing], now: "2026-12-18T05:00:05Z" }).go === true, "18 Dec: the 04:59 start runs (the board's 00:11 start had hit its limit: it doesn't count)");
  ok(NO.decide({ event: "schedule", runId: 50235356752, runs: [handEarly, playing, b1], now: "2026-12-18T05:51:13Z" }).go === false, "18 Dec: the 05:51 backup stands down while the 04:59 run is still playing");
  ok(NO.decide({ event: "schedule", runId: 50244956264, runs: [handEarly, playing, b1, b2], now: "2026-12-18T07:03:46Z" }).go === false, "18 Dec: the 07:03 backup also stands down: the run was still playing (it hit its limit 2 minutes later)");
  ok(NO.decide({ event: "schedule", runId: 50244956264, runs: [handEarly, timedOut, Object.assign({}, b1, { conclusion: "cancelled" }), b2], now: "2026-12-18T07:06:00Z" }).go === true, "a backup that starts after the run ended at its time limit runs (the timed-out run doesn't count)");
  const SS = require("./night_start.js");
  ok(SS.decide([handEarly, timedOut, Object.assign({}, b1, { conclusion: "cancelled" }), Object.assign({}, b2, { conclusion: "cancelled" })], "2026-12-18T07:30:00Z").start === true, "…and the board's night start starts them again inside the window");
  ok(NO.decide({ event: "schedule", runId: 300, runs: [run(200, "schedule", "2026-12-15T00:10:00Z", { conclusion: "timed_out" }), run(300, "schedule", "2026-12-15T00:40:00Z")], now: "2026-12-15T00:40:30Z" }).go === true, "a run that ended timed_out doesn't count");
  // The split form: the run ends failure (the filing job turns it red) while one part ended cancelled at its limit.
  const part = (name, conclusion) => ({ name: `full checks (${name})`, conclusion });
  const splitLate = run(200, "schedule", "2026-12-15T00:10:00Z", { conclusion: "failure", jobs: [{ name: "once a night", conclusion: "success" }, { name: "night test parts", conclusion: "success" }, part("rules", "success"), part("slow", "cancelled"), part("brains", "success"), { name: "file the night", conclusion: "failure" }] });
  ok(NO.unfinished(splitLate) && NO.decide({ event: "schedule", runId: 300, runs: [splitLate, run(300, "schedule", "2026-12-15T00:40:00Z")], now: "2026-12-15T00:40:30Z" }).go === true, "a run with a part that didn't finish doesn't count: the next backup runs");
  const splitFail = Object.assign({}, splitLate, { jobs: [part("rules", "failure"), part("slow", "success"), { name: "file the night", conclusion: "failure" }] });
  ok(!NO.unfinished(splitFail) && NO.decide({ event: "schedule", runId: 300, runs: [splitFail, run(300, "schedule", "2026-12-15T00:40:00Z")], now: "2026-12-15T00:40:30Z" }).go === false, "a run whose parts all finished and one failed counts (it ran; its issue is open)");
  ok(!NO.unfinished(playing) && NO.unfinished(timedOut), "a run still playing counts; one that ended cancelled doesn't");
  // readRuns: the jobs are fetched only for a failed run of the last day.
  const calls = [];
  const fake = (args) => { calls.push(args[1]); if (/\/jobs/.test(args[1])) return JSON.stringify({ jobs: [part("slow", "cancelled")] });
    return JSON.stringify({ workflow_runs: [run(1, "schedule", "2026-12-15T00:10:00Z", { conclusion: "failure" }), run(2, "schedule", "2026-12-14T00:10:00Z", { conclusion: "failure" }), run(3, "schedule", "2026-12-15T00:20:00Z")] }); };
  const rr = NO.readRuns("o/r", fake, "2026-12-15T01:00:00Z");
  ok(calls.length === 2 && calls[1] === "repos/o/r/actions/runs/1/jobs?per_page=100" && NO.unfinished(rr[0]) && rr[1].jobs === undefined && rr[2].jobs === undefined, "readRuns: one extra call, for tonight's failed run only, and its jobs are attached", calls.join(" | "));
  ok(NO.readRuns("o/r", () => { throw new Error("no network"); }) === null, "readRuns: GitHub unreadable → null (a scheduled start then runs)");

  // No start ends a run other than itself.
  const cancels = night.match(/gh run cancel[^\n]*/g) || [];
  ok(cancels.length === 1 && cancels[0] === 'gh run cancel "$GITHUB_RUN_ID" --repo "$GITHUB_REPOSITORY"' && !/cancel-in-progress:\s*true/.test(night) && !/^concurrency:/m.test(night), "night-checks: the only cancel is a start cancelling itself; no concurrency group can end a playing run");

  // The split: one part per job with night tests, each with its own limit, together exactly the night list.
  const RT = require("../../tools/run-tests.js");
  const parts = RT.parts("night"), all = RT.select("night").map((t) => t.file).sort();
  const union = [].concat(...parts.map((p) => RT.partTests("night", p).map((t) => t.file))).sort();
  ok(parts.length >= 2 && JSON.stringify(union) === JSON.stringify(all) && new Set(union).size === union.length, `the parts (${parts.join(", ")}) together run exactly the night list (${all.length} tests), each once`);
  ok(/node tools\/run-tests\.js --parts --level night/.test(night) && /part: \$\{\{ fromJSON\(needs\.parts\.outputs\.parts\) \}\}/.test(night) && /fail-fast: false/.test(night) &&
    /node tools\/run-tests\.js --level night --part "\$PART" --out \/tmp\/night/.test(night) && parts.includes("slow-1") && parts.includes("slow-2") && RT.partTests("night", "slow-2").length === 1, "night-checks: a matrix of the parts, each running its own list from run-tests.js; each slow test is a part of its own");
  const fullJob = night.slice(night.indexOf("\n  full:"), night.indexOf("\n  file:"));
  ok(/timeout-minutes: 120\n/.test(fullJob), "night-checks: each part keeps the 2-hour limit (not raised)");
  const fileJob = night.slice(night.indexOf("\n  file:"));
  ok(/needs: \[parts, full\]/.test(fileJob) && /if: \$\{\{ !cancelled\(\) && needs\.parts\.result == 'success' && github\.event_name != 'pull_request' \}\}/.test(fileJob) &&
    /if: steps\.parts\.outputs\.unfinished == ''\n/.test(fileJob) && /bash sims\/lab\/deliver\.sh main/.test(fileJob), "night-checks: the night is filed after every part, never on a pull request or a stood-down start, and not when a part didn't finish");
  // The "Did every part finish?" step, run for real in bash on fixture files.
  const yaml = require("../../tools/vendor/js-yaml.min.js");
  const step = yaml.load(night).jobs.file.steps.find((x) => x.name === "Did every part finish?");
  const os = require("os"), cp = require("child_process");
  const finished = (files) => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), "night-parts-")), out = path.join(d, "out");
    fs.writeFileSync(out, "");
    const script = step.run.replace(/\/tmp\/night\//g, d + "/");
    for (const [f, t] of Object.entries(files)) fs.writeFileSync(path.join(d, f), t);
    cp.execFileSync("bash", ["-c", script], { env: { ...process.env, PARTS: '["rules","slow","brains"]', GITHUB_OUTPUT: out }, stdio: ["ignore", "pipe", "pipe"] });
    const o = Object.fromEntries(fs.readFileSync(out, "utf8").split("\n").filter(Boolean).map((l) => l.split("=")));
    fs.rmSync(d, { recursive: true, force: true });
    return o;
  };
  let o = finished({ "finished-rules.txt": "success\n", "finished-slow.txt": "success\n", "finished-brains.txt": "success\n", "check-a.txt": "a=success\n" });
  ok(o.unfinished === "" && o.failed === "false", "every part finished and passed: nothing unfinished, nothing failed", JSON.stringify(o));
  o = finished({ "finished-rules.txt": "success\n", "finished-slow.txt": "cancelled\n", "check-a.txt": "a=success\n" });
  ok(o.unfinished === "slow brains" && o.failed === "false", "a part cancelled at its limit and a part with no marker: both named as not finished", JSON.stringify(o));
  o = finished({ "finished-rules.txt": "failure\n", "finished-slow.txt": "success\n", "finished-brains.txt": "success\n", "check-a.txt": "a=failure\n" });
  ok(o.unfinished === "" && o.failed === "true", "a part that finished with a failing check: failed, every part finished", JSON.stringify(o));
}

console.log(fails ? `\n${fails} of ${n} checks failed` : `\n${n} checks, 0 failures`);
process.exit(fails ? 1 : 0);
