#!/usr/bin/env node
// @test job=rules quick=yes release=yes night=no
/* Brief 036: a cancelled lab run files nothing, a push that changes nothing the lab plays doesn't cancel it, and the
 * status board warns before the lab's key expires. No network: the job results are simulated, the push decision is
 * tried on a scratch git repository, and merge.js runs on a scratch folder.
 * Run: node sims/lab/test_cancel.js */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const C = require("./cancel.js");
const B = require("../status/board.js");

const ROOT = path.join(__dirname, "..", "..");
let fails = 0;
const ok = (cond, name) => { console.log(`${cond ? "PASS" : "FAIL"}  ${name}`); if (!cond) fails++; };

// ---- 1. The merge rule (simulated job results) ----
const m = (o) => C.mergeDecision(Object.assign({ cancelled: false, play: "success", play2: "skipped", partsDone: 4 }, o));
ok(!m({ play: "cancelled", play2: "cancelled", partsDone: 0 }).file, "every part cancelled: files nothing, moves no order");
ok(!m({ play: "cancelled", play2: "skipped", partsDone: 0 }).file, "every part cancelled (one-wave run): files nothing");
ok(!m({ cancelled: true, play: "cancelled", partsDone: 3 }).file, "cancelled by a newer push with some parts finished: files nothing");
ok(!m({ cancelled: false, play: "cancelled", partsDone: 3 }).file, "parts cancelled, run flag missing: still files nothing");
ok(!m({ cancelled: true, play: "success", play2: "success", partsDone: 4 }).file, "cancelled during the merge itself: files nothing");
const failedPart = m({ play: "failure", partsDone: 3 });
ok(failedPart.file && /failed while playing/.test(failedPart.failed), "a failed (not cancelled) part: files the finished parts, marked Failed (as before)");
ok(!m({ play: "failure", partsDone: 0 }).file, "every part failed, none finished: files nothing (no order moved with 0 games)");
const done = m({ play: "success", play2: "success" });
ok(done.file && done.failed === "", "a finished run: files as before, not marked Failed");
ok(m({ play: "success", play2: "skipped" }).file && m({ play: "success", play2: "skipped" }).failed === "", "a one-wave finished run: files as before");
const cli = cp.execFileSync("node", [path.join(__dirname, "cancel.js"), "--merge", "--cancelled", "true", "--play", "cancelled", "--play2", "skipped", "--parts-done", "2"], { encoding: "utf8" });
ok(/^file=false$/m.test(cli) && /^why=.*nothing filed/m.test(cli), "the merge rule's command line prints file=false and why (for $GITHUB_OUTPUT)");

// ---- No path leads to an order in studies/done/ with 0 games (merge.js itself) ----
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lab036-"));
  const q = path.join(tmp, "queue"), parts = path.join(tmp, "parts"), doneDir = path.join(tmp, "done"), results = path.join(tmp, "results");
  fs.mkdirSync(q); fs.mkdirSync(parts);
  const src = path.join(__dirname, "test_orders", "odd-order.json"), order = path.join(q, "odd-order.json");
  fs.copyFileSync(src, order);
  fs.writeFileSync(path.join(parts, "part-0.jsonl"), "");   // a part that played nothing of this order
  const r = cp.spawnSync("node", [path.join(__dirname, "merge.js"), "--results", results, "--parts", parts, "--move", doneDir, "--failed", "cancelled", order], { encoding: "utf8" });
  ok(r.status === 0 && fs.existsSync(order) && !fs.existsSync(path.join(doneDir, "odd-order.json")), "merge.js: an order with 0 games stays in the queue, never moved to done");
  ok(!fs.existsSync(results) || !fs.readdirSync(results).some((d) => /_experiment_/.test(d)), "merge.js: and no run folder of 0 games is filed");
  fs.rmSync(tmp, { recursive: true, force: true });
}

// ---- 2. The push decision ----
const pd = (files, extra) => C.pushDecision(Object.assign({ action: "synchronize", before: "abc1234", beforeInBranch: true, files }, extra));
ok(!pd(["briefs/036-lab-cancel-fix.md"]).go, "push of the Report only: no cancel, no new run");
ok(!pd(["flags/036.md", "changelog/036.md", "README.md"]).go, "push of a flag row, a changelog and a .md: no cancel, no new run");
for (const f of ["board/engine.js", "studies/queue/x.json", "sims/lab/plan.js", "releases/036.json"]) ok(pd([f, "briefs/036-x.md"]).go, `push touching ${f}: cancel and replay`);
ok(pd(["briefs/x.md"], { beforeInBranch: false }).go, "force push (earlier commit no longer in the branch): cancel and replay");
ok(pd(["briefs/x.md"], { before: "0000000000000000000000000000000000000000" }).go, "push with no earlier commit: cancel and replay");
ok(pd(null).go, "changes that can't be read: cancel and replay");
ok(pd(["briefs/x.md"], { action: "opened" }).go && pd(["briefs/x.md"], { action: "reopened" }).go, "a new or reopened pull request: plans as before");

// The command line, on a scratch git repository (a real push's commits, and a real force push).
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lab036git-"));
  const g = (...a) => cp.execFileSync("git", a, { cwd: tmp, encoding: "utf8" }).trim();
  g("init", "-q"); g("config", "user.email", "t@example.com"); g("config", "user.name", "t");
  const commit = (file, msg) => { fs.mkdirSync(path.dirname(path.join(tmp, file)), { recursive: true }); fs.writeFileSync(path.join(tmp, file), msg); g("add", "-A"); g("commit", "-q", "-m", msg); return g("rev-parse", "HEAD"); };
  const c0 = commit("studies/queue/x.json", "order");
  const c1 = commit("briefs/036-x.md", "report");
  const c2 = commit("flags/036.md", "flag");
  const c3 = commit("studies/queue/x.json", "order v2");
  const run = (before, after) => cp.execFileSync("node", [path.join(__dirname, "cancel.js"), "--push", "--action", "synchronize", "--before", before, "--after", after], { cwd: tmp, encoding: "utf8" });
  ok(/^go=false$/m.test(run(c0, c2)), "git: two .md commits pushed together leave the playing run alone");
  ok(/^go=true$/m.test(run(c2, c3)), "git: a push changing the job order cancels and replays");
  g("checkout", "-q", "-b", "rewritten", c0);
  const r1 = commit("briefs/036-x.md", "rewritten report");
  ok(/^go=true$/m.test(run(c2, r1)), "git: a force push (old head not in the new branch) cancels and replays");
  ok(/^go=true$/m.test(run("deadbeefdeadbeefdeadbeefdeadbeefdeadbeef", c3)), "git: an earlier commit that isn't there counts as changing everything");
  fs.rmSync(tmp, { recursive: true, force: true });
}

// ---- 2b. Brief 036-2 (F036-2): a skipped push still wakes job orders nothing is playing ----
{
  const skip = C.pushDecision({ action: "synchronize", before: "abc1234", beforeInBranch: true, files: ["briefs/x.md"] });
  const playing = C.pushDecision({ action: "synchronize", before: "abc1234", beforeInBranch: true, files: ["studies/queue/x.json"] });
  const w = (o) => C.wakeDecision(Object.assign({ push: skip, queued: ["studies/queue/x.json"], active: 0 }, o));
  ok(w({}).go && w({}).cancel === false, "036-2: .md push, an order waiting, no lab run playing: plays, cancels nothing");
  ok(!w({ active: 1 }).go, "036-2: .md push while a lab run plays or waits: still leaves it alone (036 unchanged)");
  ok(!w({ queued: [] }).go, "036-2: .md push, nothing waiting in the queue: starts nothing (036 unchanged)");
  ok(!w({ active: null }).go, "036-2: GitHub can't say whether a run is playing: doesn't start (no risk of playing the same orders twice)");
  ok(w({ push: playing, active: 3 }).go && w({ push: playing, active: 3 }).cancel, "036-2: a push that changes what the lab plays: cancels and replays, as in 036");
}
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lab0362-"));
  const g = (...a) => cp.execFileSync("git", a, { cwd: tmp, encoding: "utf8" }).trim();
  g("init", "-q"); g("config", "user.email", "t@example.com"); g("config", "user.name", "t");
  const commit = (file, body, msg) => { fs.mkdirSync(path.dirname(path.join(tmp, file)), { recursive: true }); fs.writeFileSync(path.join(tmp, file), body); g("add", "-A"); g("commit", "-q", "-m", msg); return g("rev-parse", "HEAD"); };
  const base = commit("README.md", "base", "base");
  const o = commit("studies/queue/x.json", "{}", "order");
  const r = commit("briefs/x.md", "report", "report");
  const run = (args) => cp.execFileSync("node", [path.join(__dirname, "cancel.js"), "--push", "--action", "synchronize", "--before", o, "--after", r, "--base", base].concat(args), { cwd: tmp, encoding: "utf8" });
  ok(/^go=true$/m.test(run(["--active", "0"])) && /^cancel=false$/m.test(run(["--active", "0"])), "036-2 git: the order never played (no run active): the Report push plays it, cancelling nothing");
  ok(/^go=false$/m.test(run(["--active", "1"])), "036-2 git: a run is playing it: the Report push leaves it alone");
  ok(/^go=false$/m.test(run(["--active", ""])), "036-2 git: GitHub's answer missing: doesn't start");
  fs.mkdirSync(path.join(tmp, "studies", "done")); g("mv", "studies/queue/x.json", "studies/done/x.json"); g("commit", "-q", "-m", "filed");
  const filed = g("rev-parse", "HEAD"), r2 = commit("briefs/x.md", "report 2", "report 2");
  const out = cp.execFileSync("node", [path.join(__dirname, "cancel.js"), "--push", "--action", "synchronize", "--before", filed, "--after", r2, "--base", base, "--active", "0"], { cwd: tmp, encoding: "utf8" });
  ok(/^go=false$/m.test(out), "036-2 git: the order was filed (moved to done): the Report push starts nothing");
  fs.rmSync(tmp, { recursive: true, force: true });
}

// ---- The wiring in lab.yml ----
const lab = fs.readFileSync(path.join(ROOT, ".github", "workflows", "lab.yml"), "utf8");
ok(/cancel-in-progress: false/.test(lab) && !/cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}/.test(lab), "lab: GitHub no longer cancels a pull request's run at queue time");
ok(/format\('lab-pr-\{0\}-\{1\}', github\.event\.pull_request\.number, github\.run_id\)/.test(lab) && /\|\| 'lab-main'/.test(lab), "lab: each pull request run has its own group; main and hand starts share one queue, never cancelled");
ok(/  plan:\n    name: plan\n    needs: gate\n    if: needs\.gate\.outputs\.go == 'true'/.test(lab), "lab: the plan (and so every job) waits on the gate's decision");
ok(/cancel\.js --push --action "\$ACTION" --before "\$BEFORE" --after "\$AFTER"/.test(lab) && /BEFORE: \$\{\{ github\.event\.before \}\}/.test(lab), "lab: the gate decides from the push's own commits (before .. after)");
ok(/steps\.decide\.outputs\.go == 'true' && steps\.decide\.outputs\.cancel != 'false'/.test(lab), "036-2: a woken run never cancels (the cancel step needs cancel)");
ok(/--base "\$BASE" --active "\$active"/.test(lab) && /BASE: \$\{\{ github\.event\.pull_request\.base\.sha \}\}/.test(lab), "036-2: the gate passes the pull request's base and how many older lab runs are still going");
ok(/steps\.decide\.outputs\.go == 'true'[\s\S]{0,1400}actions\/runs\/\$id\/cancel/.test(lab), "lab: only a push that plays cancels the older runs");
ok(/cancel\.js --merge --cancelled "\$CANCELLED"/.test(lab) && /if: cancelled\(\)\n        run: echo "cancelled=true"/.test(lab), "lab: the merge job asks the merge rule, with the run's cancelled state");
const mergeJob = lab.slice(lab.indexOf("\n  merge:"));
for (const step of ["Merge", "Post the release summary on the pull request", "Deliver to the pull request", "Deliver to main", "Fail if the release checks failed"]) {
  const i = mergeJob.indexOf(`- name: ${step}\n`);
  const ifLine = (mergeJob.slice(i).split("\n")[1 + (step === "Merge" ? 1 : 0)] || "");
  ok(i >= 0 && /steps\.decide\.outputs\.file == 'true' && !cancelled\(\)/.test(ifLine), `lab: "${step}" runs only when the merge rule says file (and the run isn't cancelled)`);
}
ok(/if: always\(\) && needs\.plan\.outputs\.has_work == 'true'/.test(mergeJob), "lab: a run that isn't cancelled still merges as before");

// ---- 3. The board's key-expiry line ----
const day = (iso, d) => new Date(Date.parse(iso) + d * 864e5).toISOString();
const EXP = "2027-11-21";
ok(B.labKeyLine(EXP, day("2027-11-21T15:00:00Z", -31)) === null, "board: 31 days before: no line");
const soon = B.labKeyLine(EXP, day("2027-11-21T15:00:00Z", -30));
ok(soon && soon.text === "Lab key expires on 2027-11-21: renew it", "board: 30 days before: the warning");
ok(B.labKeyLine(EXP, "2027-11-21T23:00:00Z").state === "soon", "board: on the day: still the warning");
const gone = B.labKeyLine(EXP, "2027-11-22T01:00:00Z");
ok(gone && gone.text === "Lab key expired on 2027-11-21: results can't reach main", "board: after it: expired");
ok(B.labKeyLine("", "2027-11-22T01:00:00Z") === null && B.labKeyLine(null, "2027-11-22T01:00:00Z") === null, "board: no variable: no line");
const base = { now: "2027-11-01T12:00:00Z", main: { game: "v4.00.00" }, results: [], flags: [], briefs: [], prs: [], chats: [] };
const withKey = B.buildBoard(Object.assign({ labKeyExpires: EXP }, base));
ok(/! Lab key expires on 2027-11-21: renew it/.test(withKey.text) && withKey.view.labKey && withKey.view.labKey.state === "soon", "board: BOARD.md and the page's data both carry the line");
ok(!/Lab key/.test(B.buildBoard(base).text) && B.buildBoard(base).view.labKey === null, "board: no variable: neither BOARD.md nor the page shows it");
const PAGE = require("../status/page.js");
ok(/Lab key expires on 2027-11-21: renew it/.test(PAGE.renderApp(B.pageData(B.boardJson(withKey, {})), {})), "page: shows the line");
ok(/LAB_TOKEN_EXPIRES: \$\{\{ vars\.LAB_TOKEN_EXPIRES \}\}/.test(fs.readFileSync(path.join(ROOT, ".github", "workflows", "status-board.yml"), "utf8")), "status board workflow: reads the repository variable (not a secret)");

console.log(fails ? `\n${fails} check(s) FAILED` : "\nAll Brief 036 checks passed.");
process.exit(fails ? 1 : 0);
