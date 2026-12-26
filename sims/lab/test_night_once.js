#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Checks for once a night (Brief 047-2), no network. Run: node sims/lab/test_night_once.js
   1. sims/lab/night_once.js: a first scheduled start runs, any later scheduled start that night stands down, a hand
      start always runs, a cancelled or pull request run doesn't count, and yesterday's run doesn't count.
   2. The status board: nightMissedAfterHours after the window opened with no run tonight, Results says "didn't start tonight" (not an old pass);
      not before that, and not once a run has started.
   3. The workflows: night-checks has its backup lines and the `once` job; the full checks wait for it; the night
      starts the lab itself, once (Brief 070).
   4. Brief 061: the night of 17 to 18 Dec (ET) replayed from its runs: a run that hit its time limit doesn't count, so
      the next start runs; a part that didn't finish doesn't count either; no start cancels another run; the night's
      tests run as parallel parts that together run exactly the night list. */
"use strict";
const fs = require("fs"), path = require("path");
const NO = require("./night_once.js");
const B = require("../status/board.js");
const C = require("./capacity.js");
const { et, after } = require("./et_time.js");
let fails = 0, n = 0;
const ok = (c, m, extra) => { n++; console.log(`  ${c ? "ok" : "FAIL"}: ${m}${c || !extra ? "" : "  (" + extra + ")"}`); if (!c) fails++; };

// Tonight = the night of 15 Dec. Times are "so long after the window opened", whatever hour capacity.json says it opens.
const S = C.SETTINGS, OPEN = et("2026-12-15", S.nightStartHourET), at = after(OPEN), summer = after(et("2026-07-02", S.nightStartHourET));
const LATE = `${S.nightMissedAfterHours}:00`, JUST = `${S.nightMissedAfterHours - 1}:59`, OPENED = B.etTime(OPEN).replace(/^(\d+ \w+) \d{4},/, "$1,");
const run = (id, event, created, extra) => Object.assign({ id, event, head_branch: "main", created_at: created, status: "completed", conclusion: "success", run_started_at: created }, extra || {});
const yesterday = run(100, "schedule", at("-10:10"));          // last night's start, 13.8 hours late
const first = run(200, "schedule", at("0:21"), { status: "in_progress", conclusion: null });

ok(NO.nightStart(at("1:40")).toISOString() === OPEN && NO.nightStart(OPEN).toISOString() === OPEN && NO.nightStart(at("-0:01")).toISOString() === et("2026-12-14", S.nightStartHourET), "winter: tonight begins when the window opens, not a minute earlier");
ok(NO.nightStart(summer("1:40")).toISOString() === summer("0:00"), "summer: the same");
ok(NO.nightStart(at("13:49")).toISOString() === OPEN, "a start delayed for hours still belongs to the same night");
// Fixed cases: a window that crosses midnight and one that doesn't, and the two nights the clocks change.
const CROSS = { nightStartHourET: 19, nightEndHourET: 4 }, PLAIN = { nightStartHourET: 2, nightEndHourET: 10 };
const ns = (t, w) => NO.nightStart(t, w).toISOString();
ok(ns("2026-12-15T08:30:00Z", CROSS) === "2026-12-15T00:00:00.000Z" && ns("2026-07-02T01:40:00Z", CROSS) === "2026-07-01T23:00:00.000Z", "7 pm to 4 am: at 3:30 am, tonight began at 7 pm the evening before, winter and summer");
ok(ns("2026-12-15T07:00:00Z", PLAIN) === "2026-12-15T07:00:00.000Z" && ns("2026-12-15T06:59:00Z", PLAIN) === "2026-12-14T07:00:00.000Z" && ns("2026-07-02T06:00:00Z", PLAIN) === "2026-07-02T06:00:00.000Z", "2 am to 10 am: tonight begins at 2:00 am, winter and summer");
ok(ns("2027-03-14T12:00:00Z", PLAIN) === "2027-03-14T07:00:00.000Z" && ns("2027-03-15T05:59:00Z", PLAIN) === "2027-03-14T07:00:00.000Z", "the clocks go forward (no 2 am on 14 Mar 2027): that night begins at 3 am, and isn't taken for the night before");
ok(ns("2026-11-01T12:00:00Z", PLAIN) === "2026-11-01T07:00:00.000Z" && ns("2026-11-02T06:59:00Z", PLAIN) === "2026-11-01T07:00:00.000Z", "the clocks go back (1 Nov 2026): one night, from 2 am");

// 1. Once a night.
ok(NO.decide({ event: "schedule", runId: 200, runs: [yesterday, first], now: at("0:21:30") }).go === true, "the first scheduled start tonight runs (yesterday's run doesn't count)");
ok(NO.decide({ event: "schedule", runId: 300, runs: [yesterday, first, run(300, "schedule", at("1:40"))], now: at("1:40:30") }).go === false, "a backup start after it stands down");
ok(NO.decide({ event: "schedule", runId: 150, runs: [run(150, "schedule", at("0:39")), run(160, "schedule", at("0:39:01"))], now: at("0:39:30") }).go === true &&
   NO.decide({ event: "schedule", runId: 160, runs: [run(150, "schedule", at("0:39")), run(160, "schedule", at("0:39:01"))], now: at("0:39:30") }).go === false, "two starts at once: the earlier runs, the later stands down (never both)");
ok(NO.decide({ event: "schedule", runId: 120, runs: [run(120, "schedule", at("14:00")), run(110, "schedule", at("0:40"))], now: at("14:00:30") }).go === false, "a first line started late next morning stands down when a backup already ran");
ok(NO.decide({ event: "schedule", runId: 300, runs: [run(250, "workflow_dispatch", at("0:10")), run(300, "schedule", at("0:40"))], now: at("0:40:30") }).go === false, "a hand start after the window opened counts as tonight's");
ok(NO.decide({ event: "schedule", runId: 300, runs: [run(250, "workflow_dispatch", at("-0:10")), run(300, "schedule", at("0:40"))], now: at("0:40:30") }).go === true, "a hand start before the window opened doesn't");
ok(NO.decide({ event: "schedule", runId: 300, runs: [run(200, "schedule", at("0:10"), { conclusion: "cancelled" }), run(300, "schedule", at("0:40"))], now: at("0:40:30") }).go === true, "a cancelled run doesn't count");
ok(NO.decide({ event: "schedule", runId: 300, runs: [run(200, "pull_request", at("0:10")), run(300, "schedule", at("0:40"))], now: at("0:40:30") }).go === true, "a pull request's night checks don't count");
ok(NO.decide({ event: "schedule", runId: 300, runs: [run(200, "schedule", at("0:10"), { conclusion: "failure" }), run(300, "schedule", at("0:40"))], now: at("0:40:30") }).go === false, "a failed run tonight counts (it ran; its issue is open)");
ok(NO.decide({ event: "workflow_dispatch", runId: 400, runs: [first], now: at("1:00") }).go === true, "a hand start always runs, even after tonight's");
ok(NO.decide({ event: "schedule", runId: 300, runs: null, now: at("0:40:30") }).go === true, "if GitHub can't be read, it runs (better twice than never)");

// 2. The status board. Runs come newest first, as GitHub lists them.
const line = (runs, now) => { const f = B.nightlyFacts(runs, now); return f && f.conclusion === "missed" ? `Nightly checks: ${B.missedText(f.time)}` : f ? f.conclusion : "none"; };
ok(line([yesterday], at(LATE)) === `Nightly checks: didn't start tonight (window opened ${OPENED})`, "the deadline with no run tonight: the board says so", line([yesterday], at(LATE)));
ok(line([yesterday], at(JUST)) === "pass", "a minute before it: still the last result");
ok(line([first, yesterday], at(LATE)) === "pass", "the deadline with a run started tonight: no warning (the last result shows while it runs, as before)");
ok(line([run(500, "schedule", at("13:49")), yesterday], at("14:30")) === "pass", "a late start in the morning replaces the warning");
ok(line([run(200, "schedule", at("0:39"), { conclusion: "cancelled" }), yesterday], at("9:00")) === `Nightly checks: didn't start tonight (window opened ${OPENED})`, "a cancelled start doesn't count as tonight's run");
ok(line([run(600, "schedule", summer("0:07"))], summer(LATE)) === "pass" && /didn't start/.test(line([run(100, "schedule", summer("-23:53"))], summer(LATE))), "summer time: the same deadline");
ok(B.nightlyFacts([run(200, "schedule", at("0:39"), { conclusion: "cancelled" }), yesterday], at("1:00")).conclusion === "pass", "a backup that stood down never shows as the night's result");
const facts = { now: at("9:00"), main: {}, nightly: B.nightlyFacts([yesterday], at("9:00")), results: [], flags: [], briefs: [], prs: [], chats: [] };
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
const crons = [...night.matchAll(/- cron: "(\d+) (\d+) \* \* \*"/g)].map((m) => `${m[2].padStart(2, "0")}:${m[1].padStart(2, "0")}:00Z`);
ok(crons.length === 3 && ["2026-12-15", "2026-07-02"].every((d) => crons.every((c) => C.isNight(`${d}T${c}`, S)) && new Date(`${d}T${crons[0]}`) - NO.nightStart(`${d}T${crons[0]}`) < 2 * 3600e3) && [...crons].sort().join() === crons.join(),
  `night-checks: a first line and two backups (${crons.join(", ")}), all inside the window winter and summer, the first within 2 hours of its opening`);
ok(/\n  once:\n    name: once a night\n    if: github\.event_name == 'schedule'/.test(night) && /node sims\/lab\/night_once\.js --event "\$GITHUB_EVENT_NAME" --run "\$GITHUB_RUN_ID"/.test(night) && /gh run cancel "\$GITHUB_RUN_ID"/.test(night), "night-checks: only a scheduled start asks, and one that stands down cancels itself");
ok(/\n  parts:\n    name: night test parts\n    needs: once\n/.test(night) && /!cancelled\(\) && needs\.once\.outputs\.go != 'false'/.test(night) && /\n  full:\n    name: full checks \(\$\{\{ matrix\.part \}\}\)\n    needs: \[once, parts\]\n/.test(night),
  "night-checks: the full checks wait for the answer and run unless it says no (Brief 061: through the parts job)");
// Brief 070: the night starts the lab itself. Who may, and only once a night.
{
  const lab = (o) => NO.labStarted(Object.assign({ event: "schedule", actor: "someone", runId: 300, runs: [run(300, "schedule", at("2:40"))], now: at("3:20") }, o));
  const ran = (id, when, jobs, extra) => run(id, "workflow_dispatch", when, Object.assign({ conclusion: "failure", jobs }, extra));
  const started = [{ name: NO.LAB_JOB, conclusion: "success" }];
  ok(lab({}).lab && lab({ event: "workflow_dispatch", actor: NO.BOT }).lab, "the night's run starts the lab, on schedule or started by the board");
  ok(!lab({ runs: [ran(250, at("0:05"), started)] }).lab && !lab({ event: "workflow_dispatch", actor: NO.BOT, runs: [ran(250, at("0:05"), started)] }).lab, "a second run after one that hit its limit doesn't start the lab again");
  ok(lab({ runs: [ran(250, at("0:05"), [{ name: NO.LAB_JOB, conclusion: "failure" }])] }).lab && lab({ runs: [ran(250, at("0:05"), [])] }).lab, "...but it does when the earlier run's own start of the lab failed or never came");
  ok(lab({ runs: [ran(250, at("-9:00"), started)] }).lab, "last night's lab start doesn't count");
  ok(lab({ event: "workflow_dispatch", actor: "a person", runs: [ran(250, at("0:05"), started)] }).lab && lab({ runs: null }).lab, "a person's hand start always starts the lab, and so does a night GitHub can't be read");
  ok(new RegExp(`\\n  lab:\\n    name: ${NO.LAB_JOB}\\n`).test(night), "night-checks: the job has the name the question looks for");
}

// 4. Brief 061. The night of 17 Dec ET (window opened 00:00 UTC 18 Dec), from GitHub's runs of night-checks.yml,
// with that night's window (7 pm to 4 am ET).
{
  const T = (id, event, created, o) => run(id, event, created, o);
  const handEarly = T(50189964764, "workflow_dispatch", "2026-12-18T00:11:07Z", { conclusion: "cancelled" });   // the board's start: hit the 2-hour limit
  const longRun = (o) => T(50228778215, "schedule", "2026-12-18T04:59:54Z", o);                                 // the 00:07 line, 5 h late
  const playing = longRun({ status: "in_progress", conclusion: null });
  const timedOut = longRun({ conclusion: "cancelled" });                                                        // "exceeded the maximum execution time of 2h0m0s"
  const b1 = T(50235356752, "schedule", "2026-12-18T05:51:07Z"), b2 = T(50244956264, "schedule", "2026-12-18T07:03:39Z");
  ok(NO.decide({ event: "schedule", runId: 50228778215, runs: [handEarly, playing], now: "2026-12-18T05:00:05Z" }, CROSS).go === true, "18 Dec: the 04:59 start runs (the board's 00:11 start had hit its limit: it doesn't count)");
  ok(NO.decide({ event: "schedule", runId: 50235356752, runs: [handEarly, playing, b1], now: "2026-12-18T05:51:13Z" }, CROSS).go === false, "18 Dec: the 05:51 backup stands down while the 04:59 run is still playing");
  ok(NO.decide({ event: "schedule", runId: 50244956264, runs: [handEarly, playing, b1, b2], now: "2026-12-18T07:03:46Z" }, CROSS).go === false, "18 Dec: the 07:03 backup also stands down: the run was still playing (it hit its limit 2 minutes later)");
  ok(NO.decide({ event: "schedule", runId: 50244956264, runs: [handEarly, timedOut, Object.assign({}, b1, { conclusion: "cancelled" }), b2], now: "2026-12-18T07:06:00Z" }, CROSS).go === true, "a backup that starts after the run ended at its time limit runs (the timed-out run doesn't count)");
  const SS = require("./night_start.js");
  ok(SS.decide([handEarly, timedOut, Object.assign({}, b1, { conclusion: "cancelled" }), Object.assign({}, b2, { conclusion: "cancelled" })], "2026-12-18T07:30:00Z", CROSS).start === true, "…and the board's night start starts them again inside the window");
  ok(NO.decide({ event: "schedule", runId: 300, runs: [run(200, "schedule", at("0:10"), { conclusion: "timed_out" }), run(300, "schedule", at("0:40"))], now: at("0:40:30") }).go === true, "a run that ended timed_out doesn't count");
  // The split form: the run ends failure (the filing job turns it red) while one part ended cancelled at its limit.
  const part = (name, conclusion) => ({ name: `full checks (${name})`, conclusion });
  const splitLate = run(200, "schedule", at("0:10"), { conclusion: "failure", jobs: [{ name: "once a night", conclusion: "success" }, { name: "night test parts", conclusion: "success" }, part("rules", "success"), part("slow", "cancelled"), part("brains", "success"), { name: "file the night", conclusion: "failure" }] });
  ok(NO.unfinished(splitLate) && NO.decide({ event: "schedule", runId: 300, runs: [splitLate, run(300, "schedule", at("0:40"))], now: at("0:40:30") }).go === true, "a run with a part that didn't finish doesn't count: the next backup runs");
  const splitFail = Object.assign({}, splitLate, { jobs: [part("rules", "failure"), part("slow", "success"), { name: "file the night", conclusion: "failure" }] });
  ok(!NO.unfinished(splitFail) && NO.decide({ event: "schedule", runId: 300, runs: [splitFail, run(300, "schedule", at("0:40"))], now: at("0:40:30") }).go === false, "a run whose parts all finished and one failed counts (it ran; its issue is open)");
  ok(!NO.unfinished(playing) && NO.unfinished(timedOut), "a run still playing counts; one that ended cancelled doesn't");
  // readRuns: the jobs are fetched only for a failed run of the last day.
  const calls = [];
  const fake = (args) => { calls.push(args[1]); if (/\/jobs/.test(args[1])) return JSON.stringify({ jobs: [part("slow", "cancelled")] });
    return JSON.stringify({ workflow_runs: [run(1, "schedule", at("0:10"), { conclusion: "failure" }), run(2, "schedule", at("-23:50"), { conclusion: "failure" }), run(3, "schedule", at("0:20"))] }); };
  const rr = NO.readRuns("o/r", fake, at("1:00"));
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
